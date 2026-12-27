import { UserEntity } from '../apis/litopia-api';

const ROLES: Record<UserEntity.RoleEnum, string | null> = {
  ghost: null,
  candidate: 'Candidat',
  'pre-accepted': 'Candidat pré-accepté',
  pretopien: 'Prétopien',
  litopien: 'Litopien',
  'active-litopien': 'Litopien actif',
  'inactive-litopien': 'Litopien inactif',
  // Nobody is pointed at
  ban: null,
  refuse: null,
  litogod: 'Litodieu',
  'unique-god': 'Unique Dieu',
};

/** The role of a member, in French; null if there is nothing to say about it. */
export function roleLabel(role: string | null | undefined): string | null {
  return ROLES[role as UserEntity.RoleEnum] ?? null;
}

export function getUserName(user: UserEntity): string {
  return user.minecraftUser?.minecraftNickname || user.discordNickname;
}

/** The head of a Minecraft player, seen in 3D. */
export function playerHead(mcUuid: string): string {
  return `https://mc-heads.net/head/${mcUuid}/left`;
}

/** The whole Minecraft skin of a player, seen in 3D. */
export function playerSkin(mcUuid: string): string {
  return `https://api.mineatar.io/body/full/${mcUuid}?scale=16`;
}

/** An account, however it is written: LitopiaBack and the archive do not both put hyphens. */
export function sameAccount(mcUuid: string, other: string): boolean {
  return bareUuid(mcUuid) === bareUuid(other);
}

export function bareUuid(mcUuid: string): string {
  return mcUuid.replaceAll('-', '').toLowerCase();
}

/**
 * The last activity of a member; null if it is not known. LitopiaBack writes a day of 2012, before
 * Litopia, for those it never saw.
 */
export function knownActivity(lastActivity: string | null): string | null {
  return lastActivity && lastActivity >= '2015' ? lastActivity : null;
}
