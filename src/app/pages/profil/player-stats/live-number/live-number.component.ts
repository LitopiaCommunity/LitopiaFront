import {
  Component,
  computed,
  effect,
  inject,
  input,
  NgZone,
  signal,
  untracked,
} from '@angular/core';

import { Measure } from '../stat-formats';

/** Shorter than the two seconds between two live values: the number is never late. */
const COUNT_UP_MS = 900;

/** A number that counts up to its new value. */
@Component({
  selector: 'app-live-number',
  standalone: true,
  template: `{{ measure().value }}
    @if (measure().unit) {
      <small>{{ measure().unit }}</small>
    }`,
})
export class LiveNumberComponent {
  readonly value = input.required<number>();
  readonly format = input.required<(value: number) => Measure>();

  private readonly zone = inject(NgZone);
  /** The number on its way to the value; null once arrived. */
  private readonly moving = signal<number | null>(null);
  private previous?: number;

  readonly measure = computed(() =>
    this.format()(this.moving() ?? this.value()),
  );

  constructor() {
    effect((onCleanup) => {
      const target = this.value();
      const start = untracked(this.moving) ?? this.previous;
      this.previous = target;
      if (start === undefined || start >= target || !this.canMove()) {
        this.moving.set(null);
        return;
      }
      const stop = this.countUp(start, target);
      onCleanup(stop);
    });
  }

  private countUp(start: number, target: number): () => void {
    const startedAt = performance.now();
    let frame = 0;
    const step = () => {
      const progress = Math.min(
        (performance.now() - startedAt) / COUNT_UP_MS,
        1,
      );
      if (progress === 1) {
        this.moving.set(null);
        return;
      }
      this.moving.set(start + (target - start) * progress);
      frame = requestAnimationFrame(step);
    };
    this.moving.set(start);
    this.zone.runOutsideAngular(() => (frame = requestAnimationFrame(step)));
    return () => cancelAnimationFrame(frame);
  }

  private canMove(): boolean {
    return (
      typeof requestAnimationFrame === 'function' &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }
}
