import { MappedWorldCard } from '../app/map/archive-views';
import { ArchiveFileLoader } from './archive-file-loader';

/** The worlds that the Atlas can show, for the sitemap: only the archive knows which ones have a map. */
export class AtlasWorldsLoader extends ArchiveFileLoader<
  MappedWorldCard[],
  string[]
> {
  constructor(archiveUrl: string, onChange: () => void) {
    super(`${archiveUrl}/pages/worlds.json`, atlasWorlds, onChange);
  }
}

/** Without the worlds whose map was lost: there, the Atlas would show none of what the players built. */
export function atlasWorlds(worlds: readonly MappedWorldCard[]): string[] {
  return worlds
    .filter(({ map }) => map && !map.terrainOnly)
    .map(({ id }) => id);
}
