import { FicheRef, GalleryImage } from '../../apis/archive-api';
import { refsOf, RefTable } from '../../archive/refs';
import { isFromScreen } from '../../archive/screen-pictures';
import { pictureDate } from './months';

/** A picture, as the wall shows it. */
export interface WallPicture {
  /** Without its date, when it is only the one of the archive. */
  image: GalleryImage;
  /** What it says: its caption, or what it shows. */
  alt: string;
  /** The fiche that shows it: an event, a place, a group, or else the season. */
  source: FicheRef | null;
  /** Its width when its height is 1. On the wall, within what a row can hold. */
  ratio: number;
  /** A site, a chat, a meme…: shown small. */
  isFromScreen: boolean;
}

/** A very long or a very narrow picture is cut a little: it would take a whole row, or be a thread. */
const MIN_RATIO = 0.6;
const MAX_RATIO = 3;
/** Without a known size, the one of most screens. */
const USUAL_RATIO = 16 / 9;

export function wallPictures(
  images: readonly GalleryImage[],
  refs: RefTable,
  seasonEnd: string | null,
): WallPicture[] {
  return images.map((image) => {
    const source = refsOf(image.sources, refs).at(0) ?? null;
    const isSmall = isFromScreen(image);
    const ratio = image.ratio ?? USUAL_RATIO;
    return {
      image: { ...image, date: pictureDate(image.date, seasonEnd) },
      alt: image.caption ?? source?.name ?? 'Image sans légende',
      source,
      // The shelf of the small ones has its own limits
      ratio: isSmall ? ratio : Math.min(MAX_RATIO, Math.max(MIN_RATIO, ratio)),
      isFromScreen: isSmall,
    };
  });
}
