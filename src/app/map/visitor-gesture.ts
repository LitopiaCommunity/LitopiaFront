import { inject, Injectable, NgZone, signal } from '@angular/core';

/** Not « scroll »: the browser also scrolls by itself, to an anchor or back to where the page was. */
const GESTURES = ['pointermove', 'pointerdown', 'wheel', 'keydown'] as const;

/** Whether someone is there: a robot opens the pages too, and must not download the maps. */
@Injectable({ providedIn: 'root' })
export class VisitorGesture {
  private readonly zone = inject(NgZone);
  private readonly happened = signal(false);
  private isWatching = false;

  /** True from the first gesture on. Nothing listens before someone reads it in a browser. */
  readonly hasHappened = this.happened.asReadonly();

  /** In a browser only. */
  watch() {
    if (this.isWatching) {
      return;
    }
    this.isWatching = true;
    const stop = new AbortController();
    const onGesture = (event: Event) => {
      if (event.isTrusted) {
        stop.abort();
        this.happened.set(true);
      }
    };
    this.zone.runOutsideAngular(() => {
      for (const gesture of GESTURES) {
        window.addEventListener(gesture, onGesture, {
          capture: true,
          passive: true,
          signal: stop.signal,
        });
      }
    });
  }
}
