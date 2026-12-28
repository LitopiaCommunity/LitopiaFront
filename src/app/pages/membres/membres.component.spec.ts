import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController, TestRequest } from '@angular/common/http/testing';
import { MembresComponent, SortType } from './membres.component';
import { UserEntity } from '../../apis/litopia-api';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { FakeEventSource } from '../../../testing/fake-event-source';
import { onlinePlayers } from '../../../testing/game-data';

function member(
  discordNickname: string,
  role: UserEntity.RoleEnum,
  lastActivity: string,
  minecraftNickname?: string,
): UserEntity {
  return {
    discordID: discordNickname,
    discordNickname,
    discordAvatar: '',
    role,
    candidature: '',
    candidatureProposalAt: '2020-01-01',
    candidatureAcceptedAt: '2020-01-02',
    lastActivity,
    minecraftUser: minecraftNickname
      ? { minecraftNickname, minecraftUUID: 'uuid-' + minecraftNickname }
      : null,
  } as UserEntity;
}

describe('MembresComponent', () => {
  let fixture: ComponentFixture<MembresComponent>;
  let httpMock: HttpTestingController;
  let game: TestRequest;

  beforeEach(async () => {
    FakeEventSource.install();
    localStorage.removeItem('membersSearch');
    localStorage.removeItem('membersSort');

    await TestBed.configureTestingModule({
      imports: [AppTestingModule, MembresComponent],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MembresComponent);
    fixture.detectChanges();

    const requests = httpMock.match((req) =>
      req.url.endsWith('/api/users/by-roles'),
    );
    for (const request of requests) {
      const roles = request.request.params.getAll('userRoles') ?? [];
      if (roles.includes('litopien')) {
        request.flush([
          member('Alex', 'litopien', '2026-01-01', 'AlexMC'),
          member('Zoe', 'active-litopien', '2026-06-01'),
          member('Bob', 'candidate', '2025-01-01'),
        ]);
      } else {
        request.flush([]);
      }
    }
    game = httpMock.expectOne((req) =>
      req.url.endsWith('/api/game-server/players'),
    );
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
    vi.unstubAllGlobals();
    localStorage.removeItem('membersSearch');
    localStorage.removeItem('membersSort');
  });

  function displayedNames(): string[] {
    return Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.litopien__grid .user-name',
      ),
    ).map((name) => name.textContent?.trim() ?? '');
  }

  it('affiche les membres, du plus récemment actif au plus ancien', () => {
    expect(displayedNames()).toEqual(['Zoe', 'AlexMC', 'Bob']);
  });

  it('trie par nom Discord', () => {
    fixture.componentInstance.sortControl.setValue(SortType.PLAYER_NAME);
    fixture.detectChanges();
    expect(displayedNames()).toEqual(['AlexMC', 'Bob', 'Zoe']);
  });

  it('filtre sur le pseudo Minecraft à partir de trois lettres', () => {
    fixture.componentInstance.searchControl.setValue('ale');
    fixture.detectChanges();
    expect(displayedNames()).toEqual(['AlexMC']);

    fixture.componentInstance.searchControl.setValue('al');
    fixture.detectChanges();
    expect(displayedNames().length).toBe(3);
  });

  it('retient la recherche pour la prochaine visite', () => {
    fixture.componentInstance.searchControl.setValue('zoe');
    expect(localStorage.getItem('membersSearch')).toBe('zoe');
  });

  const inGame = () =>
    Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll(
        '.litopien__grid app-profil-card',
      ),
    )
      .filter((card) => card.querySelector('.user-online'))
      .map((card) => card.querySelector('.user-name')?.textContent?.trim());

  it('signale en direct les membres en jeu', () => {
    const players = onlinePlayers().players.map((player) => ({
      ...player,
      minecraftUUID: 'uuid-AlexMC',
    }));
    game.flush(onlinePlayers({ players }));
    fixture.detectChanges();
    expect(inGame()).toEqual(['AlexMC']);

    FakeEventSource.last.send('players', onlinePlayers({ online: 0, players: [] }));
    fixture.detectChanges();
    expect(inGame()).toEqual([]);
  });

  it('montre les membres même quand le serveur de jeu est inconnu', () => {
    game.flush(null, { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(displayedNames().length).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Impossible de savoir');
  });

  it('ferme le direct en quittant la page', () => {
    fixture.destroy();
    expect(FakeEventSource.stillOpen.length).toBe(0);
  });
});
