import { ArchiveDirectory, DirectoryEntry } from './archive-directory';

function entry(fields: Partial<DirectoryEntry>): DirectoryEntry {
  return {
    type: 'player',
    id: 'alex',
    slug: 'alex',
    name: 'Alex',
    aliases: [],
    oldIds: [],
    season: null,
    kind: null,
    ...fields,
  };
}

describe('ArchiveDirectory', () => {
  it('ne confond pas deux fiches de types différents', () => {
    const player = entry({ type: 'player', id: 'noel', slug: 'noel' });
    const season = entry({ type: 'season', id: 'noel', slug: 'noel' });
    const directory = new ArchiveDirectory([player, season]);

    expect(directory.findById('season', 'noel')).toBe(season);
    expect(directory.findBySlug('player', 'noel')).toBe(player);
    expect(directory.findById('group', 'noel')).toBeUndefined();
  });

  it('préfère la fiche actuelle à une ancienne du même identifiant', () => {
    const merged = entry({ id: 'zoe', slug: 'zoe', name: 'Zoe', oldIds: ['alex'] });
    const current = entry({});
    const directory = new ArchiveDirectory([merged, current]);

    expect(directory.findById('player', 'alex')).toBe(current);
  });

  it('préfère le nom d’un joueur à l’alias d’un autre', () => {
    const other = entry({ id: 'zoe', slug: 'zoe', name: 'Zoe', aliases: ['ALEX'] });
    const alex = entry({});
    const directory = new ArchiveDirectory([other, alex]);

    expect(directory.findPlayerByName('aLeX')).toBe(alex);
  });
});
