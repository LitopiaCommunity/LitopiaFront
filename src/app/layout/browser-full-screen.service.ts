import { DOCUMENT, inject, Injectable, NgZone, signal } from '@angular/core';

/**
 * The browser gives the whole screen to the site, as with F11, without its tabs nor its address. The page keeps
 * its header and its menus: it is the whole document that grows. In a browser only.
 */
@Injectable({ providedIn: 'root' })
export class BrowserFullScreen {
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly on = signal(false);
  private isListening = false;

  /** Not with F11: the browser says nothing of it. */
  readonly isOn = this.on.asReadonly();

  /** An iPhone only has it for videos. */
  isSupported(): boolean {
    return !!this.document.fullscreenEnabled;
  }

  async toggle(): Promise<void> {
    this.listen();
    try {
      await (this.isFull()
        ? this.document.exitFullscreen()
        : this.document.documentElement.requestFullscreen());
    } catch {
      // The browser has refused: the page stays as it was
    }
  }

  /** The window comes back, if it is this service that has changed it. */
  leave() {
    if (this.on()) {
      void this.toggle();
    }
  }

  /** The visitor also leaves with Escape, that the page does not hear. */
  private listen() {
    if (!this.isListening) {
      this.isListening = true;
      this.document.addEventListener('fullscreenchange', () =>
        this.zone.run(() => this.on.set(this.isFull())),
      );
    }
  }

  private isFull(): boolean {
    return !!this.document.fullscreenElement;
  }
}
