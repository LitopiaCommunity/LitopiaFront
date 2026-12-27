import { PlaceSeason, PlayerCard, PlayerCards } from '../../apis/archive-api';
import { UserEntity } from '../../apis/litopia-api';
import { TypeChoice } from '../../archive/components/type-filter/type-filter.component';
import { fichePath } from '../../archive/fiche-path';
import { simplified } from '../../archive/french-text';
import { refTable } from '../../archive/refs';
import { SEASON_COLORS } from '../../archive/season-colors';
import {
  bareUuid,
  getUserName,
  knownActivity,
  roleLabel,
} from '../../utils/user-default';

/** What the list shows of a member, whether the site, the archive or both know him. */
export interface MemberCard {
  name: string;
  /** Null: nothing leads to him, neither a fiche nor a Minecraft name. */
  path: string | null;
  mcUuid: string | null;
  /** Null: he has no account on the site. */
  role: UserEntity.RoleEnum | null;
  /** His latest group. */
  group: string | null;
  /** The ranks of his seasons, from the oldest one: shorter than their names. */
  seasons: readonly number[];
  acceptedAt: string | null;
  lastActivity: string | null;
  /** His other name, that a search also finds. */
  otherName: string | null;
}

/** In letters: a longer name is written smaller on a phone, rather than cut. */
export const LONG_NAME = 9;
/** The longest ones, up to 16 letters. */
export const VERY_LONG_NAME = 13;

export type SortType =
  'lastActivity' | 'arivalDate' | 'playerName' | 'playerRole';

/** In their order: a card only holds their ranks. */
export const SEASONS = Object.keys(SEASON_COLORS) as PlaceSeason[];

const ROLES: readonly (UserEntity.RoleEnum | null)[] = [
  'unique-god',
  'litogod',
  'active-litopien',
  'litopien',
  'pretopien',
  'candidate',
  'inactive-litopien',
  null,
];

/** The members of the site, then the players of the archive who have no account on it. */
export function memberCards(
  users: readonly UserEntity[],
  { players, refs }: PlayerCards,
): MemberCard[] {
  const table = refTable(refs);
  const playersByAccount = new Map(
    players.flatMap((player) =>
      player.mcUuids.map((mcUuid) => [bareUuid(mcUuid), player]),
    ),
  );
  const groupOf = ({ group }: PlayerCard) =>
    (group && table.get(group)?.name) || null;

  const members = users.map((user) => {
    const mcUuid = user.minecraftUser?.minecraftUUID;
    const player = mcUuid ? playersByAccount.get(bareUuid(mcUuid)) : undefined;
    return { user, player };
  });
  const known = new Set(members.map(({ player }) => player));
  const others = players.filter((player) => !known.has(player));

  return [
    ...members.map(({ user, player }) =>
      player
        ? {
            ...cardOfUser(user),
            ...cardOfPlayer(player, groupOf(player), user),
          }
        : cardOfUser(user),
    ),
    ...others.map((player) => ({
      ...cardOfPlayer(player, groupOf(player)),
      role: null,
      acceptedAt: null,
      lastActivity: null,
    })),
  ];
}

function cardOfUser(user: UserEntity): MemberCard {
  const minecraftName = user.minecraftUser?.minecraftNickname;
  return {
    name: getUserName(user),
    path: minecraftName ? fichePath('player', minecraftName) : null,
    mcUuid: user.minecraftUser?.minecraftUUID ?? null,
    role: user.role,
    group: null,
    seasons: [],
    acceptedAt: user.candidatureAcceptedAt || null,
    lastActivity: knownActivity(user.lastActivity),
    otherName: null,
  };
}

/** The archive has the last word on his name and his address: they are those of his page. */
function cardOfPlayer(
  player: PlayerCard,
  group: string | null,
  user?: UserEntity,
) {
  const minecraftName = user ? getUserName(user) : player.mcName;
  return {
    name: player.name,
    path: fichePath('player', player.slug),
    mcUuid: player.mcUuids[0] ?? null,
    group,
    seasons: player.seasons
      .map((id) => SEASONS.indexOf(id))
      .filter((rank) => rank >= 0),
    otherName: minecraftName === player.name ? null : minecraftName,
  };
}

/** What the visitor looks for. */
export interface MemberChoices {
  search: string;
  /** Null: all of them. */
  role: string | null;
  season: PlaceSeason | null;
}

/** Those who have no account on the site. */
const WITHOUT_ROLE = 'archive';

function roleOf({ role }: MemberCard): string {
  return role ?? WITHOUT_ROLE;
}

export function matching(
  cards: readonly MemberCard[],
  { search, role, season }: MemberChoices,
): MemberCard[] {
  const searched = simplified(search);
  const rank = season && SEASONS.indexOf(season);
  return cards.filter(
    (card) =>
      (role === null || roleOf(card) === role) &&
      (rank === null || card.seasons.includes(rank)) &&
      [card.name, card.otherName ?? ''].some((text) =>
        simplified(text).includes(searched),
      ),
  );
}

/** The roles that some of them have, in the order of the site. */
export function roleChoices(cards: readonly MemberCard[]): TypeChoice[] {
  return ROLES.map((role) => ({
    type: role ?? WITHOUT_ROLE,
    label: role ? `${roleLabel(role)}s`.replace(' ', 's ') : 'Sans compte',
    count: cards.filter((card) => card.role === role).length,
  })).filter(({ count }) => count > 0);
}

/** What is not known comes last; then the latest season, then the name decide. */
export function sorted(
  cards: readonly MemberCard[],
  sort: SortType,
): MemberCard[] {
  return [...cards].sort(
    (a, b) =>
      compare(a, b, sort) ||
      lastSeason(b) - lastSeason(a) ||
      a.name.localeCompare(b.name),
  );
}

function lastSeason({ seasons }: MemberCard): number {
  return Math.max(...seasons, -1);
}

function compare(a: MemberCard, b: MemberCard, sort: SortType): number {
  switch (sort) {
    case 'lastActivity':
      return (b.lastActivity ?? '').localeCompare(a.lastActivity ?? '');
    case 'arivalDate':
      return (b.acceptedAt ?? '').localeCompare(a.acceptedAt ?? '');
    case 'playerRole':
      return ROLES.indexOf(a.role) - ROLES.indexOf(b.role);
    case 'playerName':
      return a.name.localeCompare(b.name);
  }
}
