import { PlayerCard } from '../../apis/archive-api';
import { User } from '../../auth/services/auth-user';
import { fichePath } from '../../archive/fiche-path';

const KEY = 'litopia-fiche-';

export interface MinecraftAccount {
  uuid: string;
  name: string;
}

/** Null for a visitor who has not linked his Minecraft account. */
export function minecraftAccount(user: Partial<User>): MinecraftAccount | null {
  // The API nests them; the older type of the site has them on the user
  const { minecraftUUID: uuid, minecraftNickname: name } =
    user.minecraftUser ?? user;
  return uuid && name ? { uuid, name } : null;
}

/** The page of a connected member: his fiche in the archive, or else the page of his name. */
export function profilePath(
  { uuid, name }: MinecraftAccount,
  players: readonly PlayerCard[],
): string {
  const card = players.find(({ mcUuids }) =>
    mcUuids.some((other) => bare(other) === bare(uuid)),
  );
  return fichePath('player', card?.slug ?? name);
}

/** The list of all the players weighs 44 KB: it is asked for once per visit, and not on every page. */
export function readProfile({ uuid }: MinecraftAccount): string | null {
  try {
    return sessionStorage.getItem(KEY + bare(uuid));
  } catch {
    // Some browsers refuse it
    return null;
  }
}

export function keepProfile({ uuid }: MinecraftAccount, path: string) {
  try {
    sessionStorage.setItem(KEY + bare(uuid), path);
  } catch {
    // It will be asked for again
  }
}

/** Some APIs write the dashes, others do not. */
function bare(uuid: string): string {
  return uuid.replaceAll('-', '').toLowerCase();
}
