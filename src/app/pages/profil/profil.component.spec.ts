import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { Meta } from '@angular/platform-browser';
import { of } from 'rxjs';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { FakeAuthenticationService } from '../../../testing/app-testing.module';
import { FakeEventSource } from '../../../testing/fake-event-source';
import {
  ALEX_UUID,
  guestPlayer,
  onlinePlayers,
  playerStats,
  STRANGER_UUID,
} from '../../../testing/game-data';
import { OnlinePlayersDto } from '../../apis/litopia-api';
import { SSR_RESPONSE } from '../../utils/ssr-response';
import { ProfilComponent } from './profil.component';

describe('ProfilComponent', () => {
  let fixture: ComponentFixture<ProfilComponent>;
  let http: HttpTestingController;
  let auth: FakeAuthenticationService;
  let pageStatus: number;

  beforeEach(async () => {
    FakeEventSource.install();
    auth = new FakeAuthenticationService();
    pageStatus = 200;
    await TestBed.configureTestingModule({
      imports: [ProfilComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: AuthenticationService, useValue: auth },
        { provide: 'WINDOWS', useValue: window },
        {
          provide: SSR_RESPONSE,
          useValue: { status: (code: number) => (pageStatus = code) },
        },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: 'Alex' })) },
        },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProfilComponent);
    fixture.detectChanges();
  });

  afterEach(() => vi.unstubAllGlobals());

  const answer = (body: object | null) => {
    http.expectOne((req) => req.url.endsWith('/api/users/by-nickname')).flush(body);
    fixture.detectChanges();
  };
  const playersRequest = () =>
    http.expectOne((req) => req.url.endsWith('/api/game-server/players'));
  const answerPlayers = (changes: Partial<OnlinePlayersDto> = {}) => {
    playersRequest().flush(onlinePlayers(changes));
    fixture.detectChanges();
  };
  const isNotFound = () =>
    (fixture.nativeElement as HTMLElement).querySelector('app-not-found') !== null;
  const content = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('dit qu’un pseudo inconnu n’existe pas', () => {
    answer(null);
    answerPlayers();
    expect(isNotFound()).toBe(true);
    expect(pageStatus).toBe(404);
  });

  describe('d’un invité', () => {
    const publish = (changes: Partial<OnlinePlayersDto>) => {
      FakeEventSource.opened[0].send('players', onlinePlayers(changes));
      fixture.detectChanges();
    };

    beforeEach(() => answer(null));

    it('montre ses statistiques en direct, sans candidature', () => {
      answerPlayers({ players: [guestPlayer({ minecraftNickname: 'ALEX' })] });
      const isHisStats = (url: string) => url.endsWith(`/${STRANGER_UUID}/stats`);
      http.expectOne((req) => isHisStats(req.url)).flush(playerStats());
      fixture.detectChanges();

      expect(content()).toContain('ALEX');
      expect(content()).toContain('Invité');
      expect(content()).toContain('Blocs cassés');
      expect(content()).not.toContain('Candidature');
      expect(pageStatus).toBe(200);
      const robots = TestBed.inject(Meta).getTag('name="robots"');
      expect(robots?.content).toBe('noindex');
    });

    it('le dit parti, puis reprend à son retour', () => {
      const players = [guestPlayer({ minecraftNickname: 'Alex' })];
      answerPlayers({ players });

      publish({ players: [] });
      expect(content()).toContain('Cet invité n’est plus en jeu');
      expect(content()).not.toContain('Statistiques');
      expect(FakeEventSource.stillOpen.length).toBe(1);

      publish({ players });
      expect(content()).not.toContain('n’est plus en jeu');
      expect(content()).toContain('Statistiques');
    });

    it('n’existe pas tant que la liste des joueurs est en erreur, puis se montre', () => {
      playersRequest().flush(null, { status: 500, statusText: 'Error' });
      fixture.detectChanges();
      expect(isNotFound()).toBe(true);

      publish({ players: [guestPlayer({ minecraftNickname: 'Alex' })] });
      expect(isNotFound()).toBe(false);
      expect(content()).toContain('Invité');
    });

    it('laisse la place au profil du membre s’il reçoit un compte', () => {
      answerPlayers({ players: [guestPlayer({ minecraftNickname: 'Alex' })] });

      publish({ players: [guestPlayer({ minecraftNickname: 'Alex', guest: false })] });
      answer({ discordNickname: 'Alex', role: 'candidate' });
      expect(content()).toContain('Candidature');
      expect(content()).not.toContain('Invité');
    });
  });

  it('annonce qu’une candidature en attente sera publique une fois acceptée', () => {
    answer({ discordNickname: 'Alex', role: 'candidate' });
    expect(content()).toContain('une fois acceptée');
  });

  it('redemande le profil après une connexion', () => {
    answer({ discordNickname: 'Alex', role: 'candidate' });

    auth.user.next({ logged: true });
    answer({ discordNickname: 'Alex', role: 'candidate', candidature: 'Bonjour' });

    expect(content()).not.toContain('une fois acceptée');
  });

  const minecraftUser = {
    minecraftUUID: ALEX_UUID,
    minecraftNickname: 'AlexMC',
  };
  const statsRequest = () =>
    http.expectOne((req) => req.url.endsWith(`/${ALEX_UUID}/stats`));

  it('montre les statistiques du joueur et suit ses parties', () => {
    answer({ discordNickname: 'Alex', role: 'litopien', minecraftUser });
    statsRequest().flush(playerStats());
    fixture.detectChanges();
    expect(content()).toContain('Blocs cassés');
    expect(FakeEventSource.last.url).toContain(`/${ALEX_UUID}/stats/stream`);

    fixture.destroy();
    expect(FakeEventSource.stillOpen.length).toBe(0);
  });

  it('ne relit pas les statistiques après une connexion', () => {
    const member = { discordNickname: 'Alex', role: 'litopien', minecraftUser };
    answer(member);
    statsRequest().flush(playerStats());

    auth.user.next({ logged: true });
    answer(member);
    http.expectNone((req) => req.url.endsWith('/stats'));
    expect(FakeEventSource.opened.length).toBe(1);
  });

  it('ne demande rien pour un membre sans compte Minecraft', () => {
    answer({ discordNickname: 'Alex', role: 'litopien', minecraftUser: null });
    http.expectNone((req) => req.url.endsWith('/stats'));
    expect(FakeEventSource.opened.length).toBe(0);
    expect(content()).toContain('Aucun compte Minecraft');
  });

  it('garde le profil quand les statistiques sont en erreur', () => {
    answer({ discordNickname: 'Alex', role: 'litopien', minecraftUser });
    statsRequest().flush(null, { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(content()).toContain('AlexMC');
    expect(content()).toContain('indisponibles pour le moment');
  });
});
