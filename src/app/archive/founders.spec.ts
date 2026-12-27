import { GROUPS } from '../../testing/archive/views';
import { Group } from '../apis/archive-api';
import { foundersOf } from './founders';

/** One member per role. */
const groupWith = (...roles: (string | null)[]): Group => ({
  ...GROUPS.rich.group,
  members: roles.map((role, index) => ({
    player: `joueur-${index}`,
    roles: [{ season: 's4', role }],
    confidence: 'sûr',
  })),
});

describe('les fondateurs d’un groupe', () => {
  it('sont reconnus partout dans leur rôle', () => {
    const group = groupWith(
      'fondateur',
      'cofondateur et dirigeant',
      'prince, fondation',
      'Fondation, dieu suprême',
    );
    expect(foundersOf(group)).toHaveLength(4);
  });

  it('ne sont pas les autres membres', () => {
    expect(foundersOf(groupWith('dirigeant', 'refondation', null))).toEqual([]);
  });
});
