import { typeset } from '../../archive/french-text';

/** The reference of a Discord message, that some texts still hold: « (776503401809838090) ». */
const MESSAGE_IDS = /\s*\(\d{17,20}\)/g;

/** A text of the archive as it is printed. */
export function printed(text: string): string {
  return typeset(text.replace(MESSAGE_IDS, ''));
}
