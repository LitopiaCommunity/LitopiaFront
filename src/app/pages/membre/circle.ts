import { FicheRef, PlayerLink, PlayerLinkType } from '../../apis/archive-api';
import { namesOf, RefTable } from '../../archive/refs';

export interface CircleLink {
  player: FicheRef;
  /** « Saison 4 · Better MC » */
  seasons: string;
  note: string | null;
  /** The archive only has a clue of it. */
  isGuess: boolean;
}

export interface CircleGroup {
  type: PlayerLinkType;
  links: CircleLink[];
}

const TYPES: readonly PlayerLinkType[] = [
  'amour',
  'famille',
  'ami',
  'coequipier',
  'rival',
  'ennemi',
];

/** The players around one of them, by type of link; the guesses last. */
export function circleOf(
  links: readonly PlayerLink[],
  refs: RefTable,
): CircleGroup[] {
  return TYPES.map((type) => ({
    type,
    links: links
      .filter((link) => link.type === type)
      .map((link) => toCircleLink(link, refs))
      .filter((link) => link !== null)
      .sort((a, b) => Number(a.isGuess) - Number(b.isGuess)),
  })).filter((group) => group.links.length > 0);
}

function toCircleLink(link: PlayerLink, refs: RefTable): CircleLink | null {
  const player = refs.get(link.player);
  return player
    ? {
        player,
        seasons: namesOf(link.seasons, refs).join(' · '),
        note: link.note,
        isGuess: link.confidence === 'approx',
      }
    : null;
}
