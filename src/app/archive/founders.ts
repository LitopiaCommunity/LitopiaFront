import { Group } from '../apis/archive-api';

/** The ids of the members who founded the group: « fondateur », « fondation, dieu suprême »… */
export function foundersOf(group: Group): string[] {
  return group.members
    .filter(({ roles }) =>
      roles.some(({ role }) => role?.toLowerCase().startsWith('fondat')),
    )
    .map(({ player }) => player);
}
