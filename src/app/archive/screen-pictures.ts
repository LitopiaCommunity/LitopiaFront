import { Media, MediaTag } from '../apis/archive-api';

/** What one finds on a computer: a site, a chat, a logo, a meme, the window of a program. */
const ON_SCREEN: readonly MediaTag[] = [
  MediaTag.SiteWeb,
  MediaTag.Discord,
  MediaTag.Logo,
  MediaTag.Autre,
];

/** Minecraft or real life: such a picture is never small, even if a logo or a chat is seen on it. */
const IN_A_WORLD: readonly MediaTag[] = [
  MediaTag.Screenshot,
  MediaTag.Gameplay,
  MediaTag.Carte,
  MediaTag.Irl,
  MediaTag.Shader,
  MediaTag.Overworld,
  MediaTag.Nether,
  MediaTag.End,
];

/** So long, it is only a strip cut out of the game or of a screen: a line of the chat, a row of an inventory… */
const STRIP_FROM = 4;
/** …unless it shows one of these: several views side by side. */
const LANDSCAPES: readonly MediaTag[] = [MediaTag.Batiment, MediaTag.Paysage];

/** Only some views of the archive give the ratio. */
type Picture = Pick<Media, 'kind' | 'tags' | 'w' | 'h'> & {
  ratio?: number | null;
};

/**
 * How large a gallery shows a picture. Large: a view of the game or of real life, and what nobody has tagged
 * yet. Medium: a strip cut out of the game. Small: what comes from a screen.
 */
export type PictureSize = 'large' | 'medium' | 'small';

export function sizeOf({ kind, tags, w, h, ratio }: Picture): PictureSize {
  const has = (group: readonly MediaTag[]) =>
    tags.some((tag) => group.includes(tag));
  if (kind !== 'image') {
    return 'large';
  }
  const isStrip =
    (ratio ?? (w && h ? w / h : 0)) > STRIP_FROM && !has(LANDSCAPES);
  if (has(IN_A_WORLD)) {
    return isStrip ? 'medium' : 'large';
  }
  return isStrip || has(ON_SCREEN) ? 'small' : 'large';
}

/** The same ones, in the same order, but the large ones first and the small ones last. */
export function largestFirst<Item extends Media>(
  media: readonly Item[],
): Item[] {
  const ofSize = (size: PictureSize) =>
    media.filter((item) => sizeOf(item) === size);
  return [...ofSize('large'), ...ofSize('medium'), ...ofSize('small')];
}
