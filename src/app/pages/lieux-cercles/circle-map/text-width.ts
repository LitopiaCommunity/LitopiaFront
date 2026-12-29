import { PIXEL_FONT_SIZE, TextWidth } from '../circle-labels';

/** Of a letter of Poppins, compared with its height: where nothing can measure it. */
const LETTER_WIDTH = 0.6;

const estimated: TextWidth = (text, fontSize) =>
  text.length * fontSize * LETTER_WIDTH;

/** Measures the names in a browser. On the server, an estimate that is rather too wide. */
export function textWidthIn(document: Document): TextWidth {
  const context = document.createElement('canvas').getContext?.('2d');
  if (!context) {
    return estimated;
  }
  const family = getComputedStyle(document.body).fontFamily;
  const known = new Map<string, number>();
  return (text, fontSize) => {
    const key = `${fontSize}/${text}`;
    let width = known.get(key);
    if (width === undefined) {
      context.font =
        fontSize === PIXEL_FONT_SIZE
          ? `${fontSize}px Litopixel, ${family}`
          : `600 ${fontSize}px ${family}`;
      ({ width } = context.measureText(text));
      known.set(key, width);
    }
    return width;
  };
}

export { estimated as estimatedTextWidth };
