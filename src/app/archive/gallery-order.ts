import { Media } from '../apis/archive-api';

/** The images, the one that opens the page first. */
export function openingFirst(
  media: readonly Media[],
  opening: Media | undefined,
): Media[] {
  const images = media.filter(({ kind }) => kind === 'image');
  return opening
    ? [opening, ...images.filter((image) => image !== opening)]
    : images;
}

/** What the page has not shown yet comes first. `seen`: the thumbnails that it already shows. */
export function unseenFirst(
  media: readonly Media[],
  seen: readonly (string | null | undefined)[],
): Media[] {
  const isSeen = ({ thumb }: Media) => !!thumb && seen.includes(thumb);
  return [
    ...media.filter((item) => !isSeen(item)),
    ...media.filter((item) => isSeen(item)),
  ];
}

/** The same, but empty if the page has already shown everything: a gallery would only repeat it. */
export function galleryOf(
  media: readonly Media[],
  seen: readonly (string | null | undefined)[],
): Media[] {
  return media.every(({ thumb }) => !!thumb && seen.includes(thumb))
    ? []
    : unseenFirst(media, seen);
}
