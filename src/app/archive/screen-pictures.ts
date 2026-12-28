import { Media, MediaTag } from '../apis/archive-api';

/** What one finds on a computer: a site, a chat, a logo, a meme, the window of a program. */
const ON_SCREEN: readonly MediaTag[] = [
  MediaTag.SiteWeb,
  MediaTag.Discord,
  MediaTag.Logo,
  MediaTag.Autre,
];

/** Minecraft or real life: such a picture stays large, even if a logo or a chat is seen on it. */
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

/** So long, it is only a strip cut out of a screen: a line of the chat, a row of an inventory… */
const STRIP_FROM = 4;
/** …unless it shows one of these: several views side by side. */
const LANDSCAPES: readonly MediaTag[] = [MediaTag.Batiment, MediaTag.Paysage];

/** Only some views of the archive give the ratio. */
type Picture = Pick<Media, 'kind' | 'tags' | 'w' | 'h'> & {
  ratio?: number | null;
};

/** A picture of a screen, that the galleries show small. One that nobody has tagged yet stays large. */
export function isFromScreen({ kind, tags, w, h, ratio }: Picture): boolean {
  const has = (group: readonly MediaTag[]) =>
    tags.some((tag) => group.includes(tag));
  const isStrip =
    (ratio ?? (w && h ? w / h : 0)) > STRIP_FROM && !has(LANDSCAPES);
  return kind === 'image' && (isStrip || (has(ON_SCREEN) && !has(IN_A_WORLD)));
}

/** The same ones, in the same order, but the pictures of a screen come after the others. */
export function screensLast<Item extends Media>(
  media: readonly Item[],
): Item[] {
  return [
    ...media.filter((item) => !isFromScreen(item)),
    ...media.filter((item) => isFromScreen(item)),
  ];
}
