import { FicheRef, GalleryImage } from '../../apis/archive-api';
import { formatDate } from '../../archive/dates';
import { refsOf, RefTable } from '../../archive/refs';

/** A picture, as the wall shows it. */
export interface WallPicture {
  image: GalleryImage;
  /** What it says: its caption, or what it shows. */
  alt: string;
  /** « 28 juin 2020 » */
  date: string | null;
  /** The fiche that shows it: an event, a place, a group, or else the season. */
  source: FicheRef | null;
  /** Its width when its height is 1, within what a row can hold. */
  ratio: number;
}

/** A very long or a very narrow picture is cut a little: it would take a whole row, or be a thread. */
const MIN_RATIO = 0.6;
const MAX_RATIO = 3;
/** Without a known size, the one of most screens. */
const USUAL_RATIO = 16 / 9;

export function wallPictures(
  images: readonly GalleryImage[],
  refs: RefTable,
): WallPicture[] {
  return images.map((image) => {
    const source = refsOf(image.sources, refs).at(0) ?? null;
    return {
      image,
      alt: image.caption ?? source?.name ?? 'Image sans légende',
      date: image.date && formatDate(image.date, 'day'),
      source,
      ratio: Math.min(
        MAX_RATIO,
        Math.max(MIN_RATIO, image.ratio ?? USUAL_RATIO),
      ),
    };
  });
}
