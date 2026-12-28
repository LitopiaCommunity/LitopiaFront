import { afterNextRender, Signal, signal } from '@angular/core';

/** A computer. Phones and tablets, even held sideways, keep the thumbnail. */
const COMPUTER = '(min-width: 751px) and (hover: hover) and (pointer: fine)';

/**
 * Whether a large picture can load its original file, of several megabytes, over its thumbnail of
 * 420 px: only on a computer, and not for a visitor who saves his data. Only known in the browser:
 * the server never writes the address of the original.
 */
export function injectWantsOriginal(): Signal<boolean> {
  const wantsOriginal = signal(false);
  afterNextRender(() => wantsOriginal.set(canLoadMuch()));
  return wantsOriginal.asReadonly();
}

/** In a browser only: a computer, whose visitor does not save his data. */
export function canLoadMuch(): boolean {
  return isComputer() && !savesData(navigator);
}

/** In a browser only. */
export function isComputer(): boolean {
  return window.matchMedia(COMPUTER).matches;
}

/** Only some browsers tell it. */
function savesData(
  browser: Navigator & { connection?: { saveData?: boolean } },
) {
  return !!browser.connection?.saveData;
}
