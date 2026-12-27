import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  NgZone,
} from '@angular/core';
import { Router } from '@angular/router';
import { Motion } from './motion.service';
import { OnScreen } from './on-screen.service';

/** It does not start from zero: the number keeps its length, and is almost right at once. */
const START = 0.6;

/**
 * A number that finishes counting when it comes into the window. Its element holds the real number, and
 * nothing else: it is there without JavaScript, and nobody reads « 0 joueurs ».
 */
@Directive({ selector: '[appCountUp]', host: { class: 'tabular-numbers' } })
export class CountUpDirective {
  readonly appCountUp = input.required<number>();
  readonly countFormat = input<(value: number) => string>(String);

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(Motion);
  private readonly onScreen = inject(OnScreen);
  private readonly router = inject(Router);
  private readonly zone = inject(NgZone);
  private stop: () => void = () => undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
    afterNextRender({
      read: () => {
        if (this.motion.isAllowed() && !this.isAlreadyRead()) {
          this.stop = this.onScreen.once(this.element, () => this.count());
        }
      },
    });
  }

  /** The server has already shown it: it would go back before the eyes of the visitor. */
  private isAlreadyRead(): boolean {
    const isFirstPage = (this.router.lastSuccessfulNavigation()?.id ?? 1) <= 1;
    return (
      isFirstPage &&
      this.element.getBoundingClientRect().top < window.innerHeight
    );
  }

  private count() {
    const end = this.appCountUp();
    const text = this.element.firstChild;
    if (!(text instanceof Text)) {
      return;
    }
    const duration = Math.max(1, this.motion.value('--motion-slow'));
    let first: number | undefined;
    let frame = 0;
    const step = (now: number) => {
      first ??= now;
      const progress = Math.min(1, (now - first) / duration);
      const eased = 1 - (1 - progress) ** 3;
      text.data = this.countFormat()(
        Math.round(end * (START + (1 - START) * eased)),
      );
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    };
    this.zone.runOutsideAngular(() => {
      frame = requestAnimationFrame(step);
    });
    this.stop = () => cancelAnimationFrame(frame);
  }
}
