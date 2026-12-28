import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { Motion } from './motion.service';
import { OnScreen } from './on-screen.service';

/** Where it comes from; `grow` rises from its own bottom, like the bar of a chart. */
export type RevealFrom = '' | 'below' | 'left' | 'right' | 'grow';

/** Beyond this rank in a series, they all arrive together: nobody waits. */
const MAX_ORDER = 24;

/**
 * An element that is put down when the visitor scrolls to it, once. What is already in the window does not
 * move, and everything stays visible without JavaScript or with reduced motion: the element is only
 * hidden here, below the window, just before it arrives.
 */
@Directive({ selector: '[appReveal]' })
export class RevealDirective {
  readonly appReveal = input<RevealFrom>('');
  /** Its rank among those that arrive together. */
  readonly revealOrder = input(0);

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(Motion);
  private readonly onScreen = inject(OnScreen);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // All the places are read before anything moves: in turn, each one would lay out the page again
    afterNextRender({
      earlyRead: () => this.motion.isAllowed() && this.isBelowWindow(),
      write: (isBelow) => {
        if (isBelow) {
          this.prepare();
        }
      },
    });
  }

  private prepare() {
    const { motion, element } = this;
    const isGrowing = this.appReveal() === 'grow';
    const animation = element.animate(
      [
        {
          opacity: isGrowing ? 1 : 0,
          transform: this.start(motion.value('--motion-distance')),
        },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: motion.value('--motion-base'),
        delay:
          Math.min(this.revealOrder(), MAX_ORDER) *
          motion.value('--motion-step'),
        easing: motion.easing('--motion-settle'),
        // Not after its end: a transform that stays would hold the fixed elements inside it
        fill: 'backwards',
      },
    );
    animation.pause();

    const stop = this.onScreen.once(element, () => {
      // Another part of the page may have put it down before
      if (animation.playState !== 'finished') {
        animation.play();
      }
    });
    const finish = () => animation.cancel();
    // A printed page shows everything
    window.addEventListener('beforeprint', finish, { once: true });
    this.destroyRef.onDestroy(() => {
      stop();
      finish();
      window.removeEventListener('beforeprint', finish);
    });
  }

  /** False for what is folded: it has no place yet. */
  private isBelowWindow(): boolean {
    return this.element.getBoundingClientRect().top > window.innerHeight;
  }

  private start(distance: number): string {
    switch (this.appReveal()) {
      case 'left':
        return `translateX(${-distance}px)`;
      case 'right':
        return `translateX(${distance}px)`;
      case 'grow':
        return 'scaleY(0)';
      default:
        return `translateY(${distance}px)`;
    }
  }
}
