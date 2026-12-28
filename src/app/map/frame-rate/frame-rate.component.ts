import { Component, DestroyRef, inject, NgZone, signal } from '@angular/core';

/** In milliseconds, between two numbers. */
const STEP = 1_000;

/**
 * How many pictures per second the browser follows, in a corner of a map. The engine only measures its own
 * while the camera moves, and draws fewer of them when nothing does: this number says if the device keeps up.
 */
@Component({
  selector: 'app-frame-rate',
  template: `@if (rate(); as rate) {
    <span title="Images par seconde">{{ rate }} i/s</span>
  }`,
  styleUrl: './frame-rate.component.scss',
})
export class FrameRateComponent {
  protected readonly rate = signal<number | null>(null);

  constructor() {
    let frame = 0;
    let count = 0;
    let start: number | null = null;
    const onFrame = (now: number) => {
      start ??= now;
      const elapsed = now - start;
      if (elapsed > 2 * STEP) {
        // The page was hidden
        count = 0;
        start = now;
      } else if (elapsed >= STEP) {
        this.rate.set(Math.round((count * 1_000) / elapsed));
        count = 0;
        start = now;
      }
      count++;
      frame = requestAnimationFrame(onFrame);
    };
    inject(NgZone).runOutsideAngular(() => {
      frame = requestAnimationFrame(onFrame);
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(frame));
  }
}
