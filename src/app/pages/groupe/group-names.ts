import { Group } from '../../apis/archive-api';
import { simplified } from '../../archive/french-text';

const MAX_NAMES = 4;

/**
 * The other names of a group, without those that only change a capital or a space, those that its
 * name already holds, and the names of Discord channels (« tchat-alliance »).
 */
export function otherNames({ name, aliases }: Group): string[] {
  const known = [comparable(name)];
  const others: string[] = [];
  for (const alias of aliases) {
    const letters = comparable(alias);
    if (
      /[\p{Lu}\s]/u.test(alias) &&
      !known[0].includes(letters) &&
      !known.includes(letters)
    ) {
      known.push(letters);
      others.push(alias);
    }
  }
  return others.slice(0, MAX_NAMES);
}

function comparable(name: string): string {
  return simplified(name).replace(/[^\p{L}\p{N}]/gu, '');
}
