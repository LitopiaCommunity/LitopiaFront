import type { ArchiveMap } from '../map-catalogue';
import { hiresSourcesOf } from './roof-sources';
import { BIOMES, ROCK } from './roof-textures';

const NETHER: ArchiveMap = {
  id: 'litopia_s6_nether',
  name: 'Litopia Saison 6 - Nether',
  season: 'litopia-s6',
  dimension: 'nether',
  roof: { full: 'litopia_s6_nether_complet', minY: 154, maxY: 191 },
};
const hiddenIn = (season: string) =>
  hiresSourcesOf({ ...NETHER, season }, 'bati')[1].hiddenTextures ?? [];

describe('d’où viennent les tuiles du toit du Nether', () => {
  it('ajoute à la carte ordinaire la tranche du toit, sans sa roche', () => {
    const [ground, roof, ...others] = hiresSourcesOf(NETHER, 'bati');
    expect(ground).toEqual({});
    expect(roof).toMatchObject({
      mapId: 'litopia_s6_nether_complet',
      minY: 154,
      maxY: 191,
    });
    expect(roof.hiddenTextures).toContain('minecraft:block/netherrack');
    expect(roof.hiddenTextures).toContain('minecraft:block/bedrock');
    expect(others).toEqual([]);
  });

  it('prend toute la carte entière avec la roche, et rien d’elle sans le toit', () => {
    expect(hiresSourcesOf(NETHER, 'plein')).toEqual([
      { mapId: 'litopia_s6_nether_complet' },
    ]);
    expect(hiresSourcesOf(NETHER, 'masque')).toEqual([]);
    expect(hiresSourcesOf({ ...NETHER, roof: null }, null)).toEqual([]);
  });

  it('se passe d’une carte entière qui n’est pas publiée', () => {
    const roof = { ...NETHER.roof!, full: null };
    expect(hiresSourcesOf({ ...NETHER, roof }, 'bati')).toEqual([]);
  });

  it('ne cache les biomes d’un mod que dans sa saison', () => {
    // Smooth quartz: a biome of Better MC, a building of season 6
    const quartz = 'minecraft:block/quartz_block_bottom';
    expect(hiddenIn('litopia-bettermc')).toContain(quartz);
    expect(hiddenIn('litopia-s6')).not.toContain(quartz);
  });

  it('nomme chaque texture en entier, et une seule fois', () => {
    const names = [...ROCK, ...Object.values(BIOMES).flatMap((list) => list!)];
    expect(new Set(names).size).toBe(names.length);
    for (const name of names) {
      expect(name).toMatch(/^[a-z]+:blocks?\/[a-z0-9_]+$/);
    }
  });
});
