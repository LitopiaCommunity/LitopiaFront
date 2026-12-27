import { FicheRef, WorldCard } from '../../apis/archive-api';

/** Shortly before an opening, the players are accepted for the season to come. */
const DAYS_BEFORE_OPENING = 7;
/** Nobody applied to it on this site. */
const BEFORE_LITOPIA = 'kraftopia';
const DAY = 24 * 60 * 60 * 1000;

export type LinkedSeason = Pick<FicheRef, 'type' | 'id' | 'slug' | 'name'>;

/** The season for which a member was accepted; null between two seasons. */
export function acceptedSeason(
  acceptedAt: string,
  worlds: readonly WorldCard[],
): LinkedSeason | null {
  const accepted = Date.parse(acceptedAt);
  const seasons = worlds.filter(
    ({ type, id, start }) =>
      type === 'season' && start && id !== BEFORE_LITOPIA,
  );
  const isOpeningSoon = ({ start }: WorldCard) => {
    const wait = Date.parse(start!) - accepted;
    return wait > 0 && wait <= DAYS_BEFORE_OPENING * DAY;
  };
  const isOpen = ({ start, end }: WorldCard) =>
    Date.parse(start!) <= accepted && (!end || accepted < Date.parse(end));

  const season = seasons.find(isOpeningSoon) ?? seasons.find(isOpen);
  return (
    (season && {
      type: 'season',
      id: season.id,
      slug: season.slug,
      name: season.shortName,
    }) ??
    null
  );
}
