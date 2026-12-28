import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { FicheRef, PlayerCard, PlayerCards } from '../../apis/archive-api';
import { UserEntity } from '../../apis/litopia-api';
import { SSR_RESPONSE } from '../../utils/ssr-response';
import { MembresComponent } from './membres.component';

function member(
  name: string,
  role: UserEntity.RoleEnum,
  lastActivity: string,
  minecraftUUID?: string,
): UserEntity {
  return {
    discordID: name,
    discordNickname: name,
    discordAvatar: '',
    role,
    candidature: '',
    candidatureProposalAt: '2020-01-01',
    candidatureAcceptedAt: '2020-01-02',
    lastActivity,
    minecraftUser: minecraftUUID
      ? { minecraftNickname: name, minecraftUUID }
      : null,
  };
}

const player = (
  slug: string,
  name: string,
  mcUuids: string[],
  group: string | null = null,
): PlayerCard => ({
  id: slug,
  slug,
  name,
  mcName: null,
  mcUuids,
  seasons: ['s4'],
  group,
});

const USERS = [
  member('ModKap', 'litopien', '2026-01-01', 'aa-1'),
  member('PEWI7', 'active-litopien', '2026-06-01', 'b2'),
  member('diabronda', 'candidate', '2012-12-12'),
  member('mumix_', 'litogod', '2026-01-01', 'c3'),
];
const PLAYERS: PlayerCards = {
  players: [
    player('modka', 'modka', ['a0', 'AA1'], 'likorp'),
    player('mumix', 'mumix_', ['c3']),
    player('torium', 'Torium', []),
  ],
  refs: [{ id: 'likorp', name: 'LICorp' } as FicheRef],
};

describe('MembresComponent', () => {
  let fixture: ComponentFixture<MembresComponent>;
  const response = { status: vi.fn() };

  beforeEach(() => {
    localStorage.clear();
    response.status.mockClear();
    TestBed.configureTestingModule({
      imports: [AppTestingModule, MembresComponent],
      providers: [{ provide: SSR_RESPONSE, useValue: response }],
    });
  });

  afterEach(() => localStorage.clear());

  function answer(address: string, body: object | null) {
    const request = TestBed.inject(HttpTestingController).expectOne((req) =>
      req.url.endsWith(address),
    );
    if (body) {
      request.flush(body);
    } else {
      request.flush(null, { status: 502, statusText: 'Bad Gateway' });
    }
  }

  function render(
    users: UserEntity[] | null = USERS,
    players: PlayerCards | null = PLAYERS,
  ) {
    fixture = TestBed.createComponent(MembresComponent);
    answer('/api/users/by-roles', users);
    answer('/v1/pages/players.json', players);
    fixture.detectChanges();
    // The saved search and sort only apply once the page is shown
    TestBed.tick();
    fixture.detectChanges();
  }

  const texts = (selector: string) =>
    [...(fixture.nativeElement as HTMLElement).querySelectorAll(selector)].map(
      (found) => found.textContent?.replace(/\s+/g, ' ').trim(),
    );
  const names = () => texts('.players .user-name');

  it('réunit les membres du site et les joueurs de l’archive', () => {
    render();

    // The latest activity first; what is not known comes last, the latest season first
    expect(names()).toEqual(['PEWI7', 'modka', 'Torium', 'diabronda']);
    expect(texts('.gods .user-name')).toEqual(['mumix_']);
    expect(texts('.group')).toEqual(['LICorp']);
    expect(response.status).not.toHaveBeenCalled();
  });

  it('garde sa place à un ancien dieu, sans changer son rôle', () => {
    const dreidro = member(
      'Dreidro',
      'inactive-litopien',
      '2026-01-01',
      '0d3c0aa5-cdef-42fc-8f1a-64cdd692ac7c',
    );
    render([dreidro, ...USERS]);
    expect(texts('.gods .user-name')).toEqual(['mumix_', 'Dreidro']);
    expect(texts('.gods .pedestal p')).toEqual(['Litodieu', 'Ancien Litodieu']);
    expect(names()).not.toContain('Dreidro');
  });

  it('mène directement à la page de chacun', () => {
    render();
    const links = (fixture.nativeElement as HTMLElement).querySelectorAll(
      'app-member-statue a, app-profil-card a',
    );
    // Nobody can find diabronda, who has neither a fiche nor a Minecraft account
    expect([...links].map((link) => link.getAttribute('href'))).toEqual([
      '/membre/mumix',
      '/membre/PEWI7',
      '/membre/modka',
      '/membre/torium',
    ]);
  });

  it('trie par nom', () => {
    render();
    fixture.componentInstance.sortControl.setValue('playerName');
    fixture.detectChanges();
    expect(names()).toEqual(['diabronda', 'modka', 'PEWI7', 'Torium']);
  });

  it('cherche aussi sous le pseudo du site, sans majuscules', () => {
    render();
    fixture.componentInstance.searchControl.setValue('modkap');
    fixture.detectChanges();
    expect(names()).toEqual(['modka']);

    fixture.componentInstance.searchControl.setValue('personne');
    fixture.detectChanges();
    expect(texts('[role=status]')).toEqual(['Personne ne correspond.']);
  });

  it('ne garde que le rôle et la saison choisis', () => {
    render();
    const page = fixture.nativeElement as HTMLElement;
    const roles = [...page.querySelectorAll('app-type-filter button')];
    expect(
      roles.map((button) => button.textContent?.replace(/\s+/g, ' ').trim()),
    ).toEqual([
      'Tous 4',
      'Litopiens actifs 1',
      'Litopiens 1',
      'Candidats 1',
      'Sans compte 1',
    ]);

    (roles[4] as HTMLElement).click();
    fixture.detectChanges();
    expect(names()).toEqual(['Torium']);

    fixture.componentInstance.role.set(null);
    fixture.componentInstance.seasonControl.setValue('s4');
    fixture.detectChanges();
    expect(names()).toEqual(['modka', 'Torium']);
    expect(texts('[role=status]')).toEqual(['2 joueurs']);
  });

  it('dit ce que chaque date veut dire', () => {
    render();
    expect(texts('.players .since')).toEqual([
      'Dernière connexion : 1er juin 2026',
      'Dernière connexion : 1er janvier 2026',
      '1 saison',
      'Arrivée : 2 janvier 2020',
    ]);
    fixture.componentInstance.sortControl.setValue('playerName');
    fixture.detectChanges();
    expect(texts('.players .since')).toContain('Arrivée : 2 janvier 2020');
    expect(texts('.players .since').join()).not.toContain('connexion');
  });

  it('retient la recherche et le tri pour la prochaine visite', () => {
    render();
    fixture.componentInstance.searchControl.setValue('o');
    fixture.componentInstance.sortControl.setValue('playerName');

    render();
    expect(names()).toEqual(['diabronda', 'modka', 'Torium']);
  });

  it.each<[string, UserEntity[] | null, PlayerCards | null, string[]]>([
    ['du site', null, PLAYERS, ['modka', 'mumix_', 'Torium']],
    ['de l’archive', USERS, null, ['PEWI7', 'ModKap', 'diabronda']],
    ['des deux', null, null, []],
  ])(
    'répond 503 pendant une panne %s, pour ne pas passer pour la vraie liste',
    (_, users, players, expected) => {
      render(users, players);
      expect(names()).toEqual(expected);
      expect(response.status).toHaveBeenCalledWith(503);
    },
  );
});
