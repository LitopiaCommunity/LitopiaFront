import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';

/** The variables of _motion.scss, for the animations that a style cannot write. */
type MotionToken =
  | '--motion-fast'
  | '--motion-base'
  | '--motion-slow'
  | '--motion-step'
  | '--motion-distance';

/** Whether to move, and how. The styles hold the values: see _motion.scss. */
@Injectable({ providedIn: 'root' })
export class Motion {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  /** « 420ms », as written. */
  private readonly texts = new Map<string, string>();

  /** Never on the server, nor for a visitor who asked his system for less motion. */
  isAllowed(): boolean {
    return (
      this.isBrowser &&
      typeof Element.prototype.animate === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /** In milliseconds or in pixels. */
  value(token: MotionToken): number {
    const text = this.text(token);
    // A minified style can write « .42s »
    const isInSeconds = /[\d.]s$/.test(text);
    return (parseFloat(text) || 0) * (isInSeconds ? 1000 : 1);
  }

  easing(token: '--motion-ease' | '--motion-settle' | '--motion-slide'): string {
    return this.text(token) || 'ease-out';
  }

  private text(token: string): string {
    let text = this.texts.get(token);
    if (text === undefined) {
      text = getComputedStyle(document.documentElement)
        .getPropertyValue(token)
        .trim();
      this.texts.set(token, text);
    }
    return text;
  }
}
