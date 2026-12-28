import { CirclesPage } from '../app/apis/archive-api';
import { NO_TREE, PlaceTree, placeTrees } from '../app/archive/place-tree';
import { ArchiveFileLoader } from './archive-file-loader';

/**
 * Which place holds which, in each world. The view of the circles tells it for all of
 * them: the server reads it once, and gives each page the little that it needs. Not for the creative servers,
 * where no place holds another.
 */
export class PlaceTreesLoader extends ArchiveFileLoader<
  CirclesPage,
  Map<string, PlaceTree>
> {
  constructor(archiveUrl: string, onChange: () => void) {
    super(
      `${archiveUrl}/pages/circles.json`,
      ({ places }) => placeTrees(places),
      onChange,
    );
  }

  /** Empty for a world where no place holds another; undefined if the archive has never answered. */
  async treeOf(world: string): Promise<PlaceTree | undefined> {
    const trees = await this.get();
    return trees && (trees.get(world) ?? NO_TREE);
  }
}
