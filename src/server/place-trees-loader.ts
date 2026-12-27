import { Place } from '../app/apis/archive-api';
import { NO_TREE, PlaceTree, placeTrees } from '../app/archive/place-tree';
import { ArchiveFileLoader } from './archive-file-loader';

/**
 * Which place holds which, in each world. Only places.json tells it for all of them, and it weighs
 * 1.8 MB: the server reads it once, and gives the pages the few kilobytes that they need.
 */
export class PlaceTreesLoader extends ArchiveFileLoader<
  Place[],
  Map<string, PlaceTree>
> {
  constructor(archiveUrl: string, onChange: () => void) {
    super(`${archiveUrl}/places.json`, placeTrees, onChange);
  }

  /** Empty for a world where no place holds another; undefined if the archive has never answered. */
  async treeOf(world: string): Promise<PlaceTree | undefined> {
    const trees = await this.get();
    return trees && (trees.get(world) ?? NO_TREE);
  }
}
