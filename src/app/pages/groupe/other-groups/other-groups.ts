import { Group, GroupCard } from '../../../apis/archive-api';

/** One row. */
const MAX_GROUPS = 3;

/**
 * The groups that lived during the same seasons, without those that the page already names. The longer
 * they lived together, the closer; then those with a picture, then those that did the most.
 */
export function otherGroupsOf(
  group: Group,
  cards: readonly GroupCard[],
): GroupCard[] {
  const named = [group.id, ...group.relations.map(({ group: id }) => id)];
  const sharedSeasons = ({ seasons }: GroupCard) =>
    seasons.filter((season) => group.seasons.includes(season)).length;
  return cards
    .filter((card) => !named.includes(card.id) && sharedSeasons(card) > 0)
    .sort(
      (a, b) =>
        sharedSeasons(b) - sharedSeasons(a) ||
        Number(!!b.thumb) - Number(!!a.thumb) ||
        b.eventCount - a.eventCount,
    )
    .slice(0, MAX_GROUPS);
}
