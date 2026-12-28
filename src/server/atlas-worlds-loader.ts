import { WorldCard } from '../app/apis/archive-api';
import { LIVE_ATLAS_WORLD } from '../app/archive/fiche-path';
import { ArchiveFileLoader } from './archive-file-loader';

/** The worlds that the Atlas can show, for the sitemap: only the archive knows which ones have a map. */
export class AtlasWorldsLoader extends ArchiveFileLoader<
  WorldCard[],
  string[]
> {
  constructor(archiveUrl: string, onChange: () => void) {
    super(`${archiveUrl}/pages/worlds.json`, atlasWorlds, onChange);
  }
}

/**
 * Without the worlds whose map was lost: there, the Atlas would show none of what the players built. The
 * world that is open has no map in the archive: its own server draws it.
 */
export function atlasWorlds(worlds: readonly WorldCard[]): string[] {
  return worlds
    .filter(
      ({ id, map }) => id === LIVE_ATLAS_WORLD || (map && !map.terrainOnly),
    )
    .map(({ id }) => id);
}
