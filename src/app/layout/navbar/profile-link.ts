import { PlayerCard } from '../../apis/archive-api';
import { User } from '../../auth/services/auth-user';
import { fichePath } from '../../archive/fiche-path';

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

/** Some APIs write the dashes, others do not. */
function bare(uuid: string): string {
  return uuid.replaceAll('-', '').toLowerCase();
}
