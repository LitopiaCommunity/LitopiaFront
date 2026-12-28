import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { UserEntity, UsersService } from '../../apis/litopia-api';
import { freshRequest } from '../../utils/fresh-request';
import {
  getUserName,
  knownActivity,
  sameAccount,
} from '../../utils/user-default';
import { acceptedSeason, LinkedSeason } from './accepted-season';
import { withoutContacts } from './candidature/candidature-html';

/** What LitopiaBack knows about a member, without his Discord account. */
export interface SiteProfile {
  /** His Minecraft name. */
  name: string;
  mcUuid: string | null;
  role: UserEntity.RoleEnum;
  /** Markdown, as he wrote it, without the means to reach him. Null when he has none that can be read: see publicProfile(). */
  candidature: string | null;
  /** He wrote one, whether or not this visitor can read it. */
  hasCandidature: boolean;
  proposedAt: string | null;
  acceptedAt: string | null;
  acceptedSeason: LinkedSeason | null;
  lastActivity: string | null;
}

/** The members, as the site knows them. */
@Injectable({ providedIn: 'root' })
export class SiteProfileService {
  private readonly users = inject(UsersService);
  private readonly archive = inject(ArchivePubliqueService);

  /** By his exact name; null if nobody has it. */
  find(name: string): Observable<SiteProfile | null> {
    return this.users
      .usersControllerGetUserByNickname(name, 'body', false, freshRequest())
      .pipe(switchMap((user) => (user ? this.toProfile(user) : of(null))));
  }

  /** The first of these names that belongs to one of these accounts: a name can change hands. */
  findOwner(
    [name, ...others]: readonly string[],
    mcUuids: readonly string[],
  ): Observable<SiteProfile | null> {
    if (name === undefined) {
      return of(null);
    }
    return this.find(name).pipe(
      switchMap((profile) =>
        isOneOf(profile?.mcUuid, mcUuids)
          ? of(profile)
          : this.findOwner(others, mcUuids),
      ),
    );
  }

  private toProfile(user: UserEntity): Observable<SiteProfile> {
    const { candidatureAcceptedAt: acceptedAt } = user;
    const candidature = withoutContacts(user.candidature?.trim() ?? '') || null;
    const profile: SiteProfile = {
      name: getUserName(user),
      mcUuid: user.minecraftUser?.minecraftUUID ?? null,
      role: user.role,
      candidature,
      hasCandidature: candidature !== null || isWaiting(user.role),
      proposedAt: user.candidatureProposalAt || null,
      acceptedAt: acceptedAt || null,
      acceptedSeason: null,
      lastActivity: knownActivity(user.lastActivity),
    };
    return acceptedAt
      ? this.archive.getWorldCards('body', false, freshRequest()).pipe(
          map((worlds) => ({
            ...profile,
            acceptedSeason: acceptedSeason(acceptedAt, worlds),
          })),
          // The date alone is enough
          catchError(() => of(profile)),
        )
      : of(profile);
  }
}

/** The profile for everyone: an accepted candidature is public, one that still waits is not. */
export function publicProfile(profile: SiteProfile): SiteProfile {
  return isWaiting(profile.role) ? { ...profile, candidature: null } : profile;
}

/** Until it is accepted, LitopiaBack only gives the candidature to its author and to the accepted players. */
export function isWaiting(role: UserEntity.RoleEnum): boolean {
  return role === 'candidate' || role === 'pre-accepted';
}

function isOneOf(
  mcUuid: string | null | undefined,
  mcUuids: readonly string[],
): boolean {
  return !!mcUuid && mcUuids.some((other) => sameAccount(mcUuid, other));
}
