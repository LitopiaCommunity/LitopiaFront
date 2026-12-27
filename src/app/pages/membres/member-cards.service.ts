import { inject, Injectable } from '@angular/core';
import { catchError, combineLatest, map, Observable, of } from 'rxjs';
import { ArchivePubliqueService, PlayerCards } from '../../apis/archive-api';
import { UserEntity, UsersService } from '../../apis/litopia-api';
import { freshRequest } from '../../utils/fresh-request';
import { injectTransferred } from '../../utils/transferred';
import { MemberCard, memberCards } from './member-cards';

/** The roles of those who are, or were, on the server. */
const MEMBERS: UserEntity.RoleEnum[] = [
  'unique-god',
  'litogod',
  'active-litopien',
  'litopien',
  'pretopien',
  'inactive-litopien',
  'candidate',
];

export interface MemberList {
  cards: MemberCard[];
  /** The site or the archive did not answer: some members, or some links, are not the right ones. */
  isIncomplete: boolean;
}

@Injectable({ providedIn: 'root' })
export class MemberCardsService {
  private readonly users = inject(UsersService);
  private readonly archive = inject(ArchivePubliqueService);
  private readonly transferred = injectTransferred();

  /** The page only receives the cards: the answers hold all the candidatures. */
  load(): Observable<MemberList> {
    return this.transferred('members', () =>
      combineLatest([this.loadUsers(), this.loadPlayers()]).pipe(
        map(([users, players]) => ({
          cards: memberCards(users ?? [], players ?? { players: [], refs: [] }),
          isIncomplete: users === null || players === null,
        })),
      ),
    );
  }

  private loadUsers(): Observable<UserEntity[] | null> {
    return this.users
      .usersControllerGetUserByRoles(MEMBERS, 'body', false, freshRequest())
      .pipe(catchError(() => of(null)));
  }

  private loadPlayers(): Observable<PlayerCards | null> {
    return this.archive
      .getPlayerCards('body', false, freshRequest())
      .pipe(catchError(() => of(null)));
  }
}
