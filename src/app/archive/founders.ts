import { Group } from '../apis/archive-api';

/** « fondateur », « cofondateur et dirigeant », « prince, fondation »… */
const FOUNDER = /(^|, )(co)?fondat/i;

/** The ids of the members who founded the group. */
export function foundersOf(group: Group): string[] {
  return group.members
    .filter(({ roles }) => roles.some(({ role }) => FOUNDER.test(role ?? '')))
    .map(({ player }) => player);
}
