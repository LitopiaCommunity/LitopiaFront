import { Picture } from '../apis/archive-api';
import {
  PictureFormat,
  PictureSource,
  sizedFiles,
} from '../utils/picture-content-delivery/picture-source';
import { injectArchiveFile } from './archive-file';

/** From this shape on, an image is a strip: a panorama, a line of text. */
const STRIP_RATIO = 3;

/** How the views describe an image: a Media, a Cover, a FicheRef, an EventCard… all have this shape. */
export interface ArchiveImage {
  /** Absent before the version 0.12.0; null for what is not an image. */
  readonly picture?: Picture | null;
  readonly thumb: string | null;
  /** The original. */
  readonly src?: string;
}

/** For a component: turns an image of the archive into what PictureContentDeliveryComponent shows. */
export function injectArchivePicture(): (
  image: ArchiveImage | null,
) => PictureSource | null {
  const archiveFile = injectArchiveFile();
  return (image) => image && archivePicture(image, archiveFile);
}

/**
 * The thumbnail is the spare file of the sizes, and the only file of an image that has none. The original
 * only serves without a thumbnail: it can weigh several megabytes. Null when there is nothing to show.
 */
export function archivePicture(
  { picture, thumb, src }: ArchiveImage,
  archiveFile: (path: string) => string,
): PictureSource | null {
  const file = thumb ?? src;
  const widths = picture?.widths.filter((width) => width <= picture.w) ?? [];
  if (picture && widths.length > 0) {
    return {
      ...sizedFiles(widths, (width, format) =>
        archiveFile(sizePath(picture, width, format)),
      ),
      width: picture.w,
      height: picture.h,
      spare: file ? archiveFile(file) : null,
    };
  }

  return file
    ? {
        src: archiveFile(file),
        srcsets: null,
        width: null,
        height: null,
        spare: null,
      }
    : null;
}

/**
 * `sizes` for an image that fills a frame of an ordinary shape, `frameSizes` wide. A strip is enlarged a lot
 * to fill its height, far wider than its frame: its largest file is needed, and is light.
 */
export function coveringSizes(
  { picture }: ArchiveImage,
  frameSizes: string,
): string {
  return picture && picture.w / picture.h > STRIP_RATIO
    ? `${picture.w}px`
    : frameSizes;
}

/** One of the sizes, for what cannot hold a <picture>: an SVG, a social network. */
export function sizePath(
  { path }: Picture,
  width: number,
  format: PictureFormat,
): string {
  return `${path}/${width}.${format}`;
}
