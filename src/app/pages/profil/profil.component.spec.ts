import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { of } from 'rxjs';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { FakeAuthenticationService } from '../../../testing/app-testing.module';
import { FakeEventSource } from '../../../testing/fake-event-source';
import { ALEX_UUID, playerStats } from '../../../testing/game-data';
import { ProfilComponent } from './profil.component';

describe('ProfilComponent', () => {
  let fixture: ComponentFixture<ProfilComponent>;
  let http: HttpTestingController;
  let auth: FakeAuthenticationService;

  beforeEach(async () => {
    FakeEventSource.install();
    auth = new FakeAuthenticationService();
    await TestBed.configureTestingModule({
      imports: [ProfilComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: AuthenticationService, useValue: auth },
        { provide: 'WINDOWS', useValue: window },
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
  const content = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('dit qu’un pseudo inconnu n’existe pas', () => {
    answer(null);
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('app-not-found'),
    ).not.toBeNull();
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
