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
  private frame = 0;
  private stop: () => void = () => undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
    afterNextRender({
      earlyRead: () => {
        const isInWindow =
          this.motion.isAllowed() &&
          this.element.getBoundingClientRect().top < window.innerHeight;
        return {
          isCounting:
            this.motion.isAllowed() && !(isInWindow && this.isFirstPage()),
          isInWindow,
        };
      },
      write: ({ isCounting, isInWindow }) => {
        if (isCounting) {
          this.prepare(isInWindow);
        }
      },
    });
  }

  /** The server has already shown it: it would go back before the eyes of the visitor. */
  private isFirstPage(): boolean {
    return (this.router.lastSuccessfulNavigation()?.id ?? 1) <= 1;
  }

  /**
   * Before the page is painted: nobody sees the real number go back. In the window, even at its very
   * edge, it counts at once: a number that waits there would be read, and it is not the real one.
   */
  private prepare(isInWindow: boolean) {
    const text = this.element.firstChild;
    if (!(text instanceof Text)) {
      return;
    }
    const number = text.data;
    text.data = this.textAt(0);
    let forget: () => void = () => undefined;
    if (isInWindow) {
      this.count(text);
    } else {
      forget = this.onScreen.once(this.element, () => this.count(text));
    }
    // A printed page shows the real numbers
    const finish = () => {
      this.stop();
      text.data = number;
    };
    window.addEventListener('beforeprint', finish, { once: true });
    this.stop = () => {
      forget();
      cancelAnimationFrame(this.frame);
      window.removeEventListener('beforeprint', finish);
    };
  }

  private textAt(progress: number): string {
    const eased = 1 - (1 - progress) ** 3;
    return this.countFormat()(
      Math.round(this.appCountUp() * (START + (1 - START) * eased)),
    );
  }

  private count(text: Text) {
    const duration = Math.max(1, this.motion.value('--motion-slow'));
    let first: number | undefined;
    const step = (now: number) => {
      first ??= now;
      const progress = Math.min(1, (now - first) / duration);
      text.data = this.textAt(progress);
      if (progress < 1) {
        this.frame = requestAnimationFrame(step);
      }
    };
    this.zone.runOutsideAngular(() => {
      this.frame = requestAnimationFrame(step);
    });
  }
}
