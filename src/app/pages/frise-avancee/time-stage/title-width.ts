import { TextWidth, TextWidths } from '../timeline-layout';

/** The fonts of the drawing. The great moments are elements of the page: theirs is the one of its styles. */
export const FONTS: Record<keyof TextWidths, string> = {
  titles: '13px Poppins, sans-serif',
  dates: '15px Poppins, sans-serif',
  date: '12px Poppins, sans-serif',
  milestone: '16px Litopixel, Poppins, sans-serif',
};
/** The titles that count more are bold. */
export function bold(font: string): string {
  return `600 ${font}`;
}

/** Where nothing can measure them: rather too wide. */
export const estimatedWidths: TextWidths = {
  titles: (text) => text.length * 7.4,
  dates: (text) => text.length * 8.6,
  date: (text) => text.length * 6.6,
  milestone: (text) => text.length * 9,
};

/** Every title has the room of a bold one. */
export function widthsIn(document: Document): TextWidths {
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
    titles: measured(bold(FONTS.titles)),
    dates: measured(bold(FONTS.dates)),
    date: measured(FONTS.date),
    milestone: measured(FONTS.milestone),
  };
}
