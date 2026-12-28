import {
  afterNextRender,
  DOCUMENT,
  inject,
  Injectable,
  Injector,
  signal,
} from '@angular/core';
import { BrowserFullScreen } from './browser-full-screen.service';

/** On <html>, in styles.scss. */
const HELD = 'page-held';
/** In pixels, the bar that has just gone: the header stays where it was. */
const SCROLLBAR = '--lost-scrollbar';

/**
 * Something takes the whole window under the main navigation, as the enlarged map: the page behind neither
 * scrolls nor takes the focus, and it is found again where it was. In a browser only.
 *
 * A page rather takes `injectWholeWindow` (whole-window.ts), that also has the address, the keys and the focus.
 */
@Injectable({ providedIn: 'root' })
export class FullView {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly screen = inject(BrowserFullScreen);
  private readonly held = signal(false);
  private scrolled = 0;

  readonly isOpen = this.held.asReadonly();

  open() {
    if (!this.held()) {
      const { classList, clientWidth, style } = this.document.documentElement;
      this.scrolled = window.scrollY;
      style.setProperty(SCROLLBAR, `${window.innerWidth - clientWidth}px`);
      classList.add(HELD);
      this.held.set(true);
    }
  }

  /** The page shows again, where it was. */
  close() {
    if (this.held()) {
      this.leave();
      const top = this.scrolled;
      // Once the page has its whole height again
      afterNextRender(() => window.scrollTo({ top, behavior: 'instant' }), {
        injector: this.injector,
      });
    }
  }

  /** The visitor goes to another page, that has its own place. */
  leave() {
    const { classList, style } = this.document.documentElement;
    classList.remove(HELD);
    style.removeProperty(SCROLLBAR);
    this.held.set(false);
    this.screen.leave();
  }
}
