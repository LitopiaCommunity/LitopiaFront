import {
  afterNextRender,
  DOCUMENT,
  inject,
  Injectable,
  Injector,
  signal,
} from '@angular/core';

/** On <html>, in styles.scss. */
const HELD = 'page-held';

/**
 * Something takes the whole window under the main navigation, as the enlarged map: the page behind neither
 * scrolls nor takes the focus, and it is found again where it was. In a browser only.
 */
@Injectable({ providedIn: 'root' })
export class FullView {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly held = signal(false);
  private scrolled = 0;

  readonly isOpen = this.held.asReadonly();

  open() {
    if (!this.held()) {
      this.scrolled = window.scrollY;
      this.document.documentElement.classList.add(HELD);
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
    this.document.documentElement.classList.remove(HELD);
    this.held.set(false);
  }
}
