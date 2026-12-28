import type { HiresSource } from '@litopiacommunity/bluemap-core';
import type { NetherRoof } from '../../apis/archive-api';
import type { ArchiveMap } from '../map-catalogue';
import { BIOMES, ROCK } from './roof-textures';

/**
 * Where the detailed tiles of a map come from, for what is to be seen of its roof. The map that opens is always
 * the usual one: the relief that is seen from afar is its own, not the slab of bedrock of the full map.
 */
export function hiresSourcesOf(
  { roof, season }: ArchiveMap,
  shown: NetherRoof | null,
): readonly HiresSource[] {
  if (!roof?.full) {
    return [];
  }
  const { full, minY, maxY } = roof;
  switch (shown) {
    case 'bati':
      return [
        // Its ground is whole: the full map has holes where the rock of the roof stood on it
        {},
        {
          mapId: full,
          minY,
          maxY,
          hiddenTextures: [...ROCK, ...(BIOMES[season] ?? [])],
        },
      ];
    case 'plein':
      return [{ mapId: full }];
    default:
      return [];
  }
}
