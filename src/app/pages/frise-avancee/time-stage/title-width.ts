import { TextWidth } from '../timeline-layout';

/** The width of the titles: of the events, in Poppins, and of the great moments, in Litopixel. */
export interface TitleWidths {
  small: TextWidth;
  large: TextWidth;
}

/** Where nothing can measure them: rather too wide. */
export const estimatedWidths: TitleWidths = {
  small: (text) => text.length * 7.4,
  large: (text) => text.length * 9,
};

/** The fonts are the ones of the styles of the stage. */
export function widthsIn(document: Document): TitleWidths {
  const context = document.createElement('canvas').getContext?.('2d');
  if (!context) {
    return estimatedWidths;
  }
  const measured = (font: string): TextWidth => {
    const known = new Map<string, number>();
    return (text) => {
      let width = known.get(text);
      if (width === undefined) {
        context.font = font;
        ({ width } = context.measureText(text));
        known.set(text, width);
      }
      return width;
    };
  };
  return {
    small: measured('600 13px Poppins, sans-serif'),
    large: measured('16px Litopixel, Poppins, sans-serif'),
  };
}
