import { Media } from '../../../apis/archive-api';

/** In pixels: a smaller picture would be blurred across the window. */
const MIN_WIDTH = 1280;
/** A picture that is higher than this would lose its top and its bottom. */
const MIN_RATIO = 1.3;

/**
 * Whether a picture can open a page across the whole window. The archive often does not know its size: a
 * screenshot is then trusted, but neither a logo, nor a map, nor a picture of a conversation.
 */
export function fillsWindow({ tags, w, h }: Media): boolean {
  const isLarge = (w ?? MIN_WIDTH) >= MIN_WIDTH;
  const isWide = !w || !h || w / h >= MIN_RATIO;
  return tags.includes('screenshot') && isLarge && isWide;
}
