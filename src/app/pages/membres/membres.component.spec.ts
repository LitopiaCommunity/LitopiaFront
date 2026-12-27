import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { MembresComponent, SortType } from './membres.component';
import { UserEntity } from '../../apis/litopia-api';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { SSR_RESPONSE } from '../../utils/ssr-response';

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

  beforeEach(async () => {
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
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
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
});

describe('MembresComponent, quand l’API ne répond pas', () => {
  it('répond 503, pour qu’une liste vide ne passe pas pour la vraie', () => {
    const response = { status: vi.fn() };
    TestBed.configureTestingModule({
      imports: [AppTestingModule, MembresComponent],
      providers: [{ provide: SSR_RESPONSE, useValue: response }],
    });
    TestBed.createComponent(MembresComponent);

    TestBed.inject(HttpTestingController)
      .match((req) => req.url.endsWith('/api/users/by-roles'))
      .forEach((request) =>
        request.flush(null, { status: 502, statusText: 'Bad Gateway' }),
      );

    expect(response.status).toHaveBeenCalledWith(503);
  });
});
