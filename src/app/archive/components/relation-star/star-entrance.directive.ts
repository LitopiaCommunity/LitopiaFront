import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
} from '@angular/core';
import { Motion } from '../../../motion/motion.service';
import { OnScreen } from '../../../motion/on-screen.service';

/** Where a head comes from: the middle of the star, seen from its own place. In pixels. */
interface Departure {
  head: Element;
  x: number;
  y: number;
}

/** Part of the way to the middle: from further, the heads would hide the player on their way. */
const DISTANCE = 0.55;

/**
 * The star opens when the visitor scrolls to it, once: the heads leave the middle one after the other,
 * then the lines join them. Like RevealDirective, it does not touch a star that is already in the window,
 * and all is in its place without JavaScript or with reduced motion.
 */
@Directive({ selector: '[appStarEntrance]' })
export class StarEntranceDirective {
  private readonly star =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(Motion);
  private readonly onScreen = inject(OnScreen);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender({
      earlyRead: () => (this.motion.isAllowed() ? this.departures() : []),
      write: (departures) => {
        if (departures.length > 0) {
          this.prepare(departures);
        }
      },
    });
  }

  /** None when the star is already in the window, or folded. */
  private departures(): Departure[] {
    const star = this.star.getBoundingClientRect();
    if (star.top <= window.innerHeight) {
      return [];
    }
    const middleX = star.left + star.width / 2;
    const middleY = star.top + star.height / 2;
    return [...this.star.querySelectorAll('li')]
      .map((head) => ({ head, place: head.getBoundingClientRect() }))
      .filter(({ place }) => place.width > 0)
      .map(({ head, place }) => ({
        head,
        x: (middleX - place.left - place.width / 2) * DISTANCE,
        y: (middleY - place.top - place.height / 2) * DISTANCE,
      }));
  }

  private prepare(departures: readonly Departure[]) {
    const { motion } = this;
    const duration = motion.value('--motion-base');
    // Twenty heads do not take twice the time of ten
    const step = Math.min(
      motion.value('--motion-step'),
      duration / departures.length,
    );
    const animations = departures.map(({ head, x, y }, index) =>
      head.animate(
        [
          { opacity: 0, transform: `translate(${x}px, ${y}px) scale(0.6)` },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration,
          delay: index * step,
          easing: motion.easing('--motion-settle'),
          fill: 'backwards',
        },
      ),
    );
    for (const lines of this.star.querySelectorAll('svg.lines')) {
      animations.push(
        lines.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration,
          delay: duration,
          fill: 'backwards',
        }),
      );
    }
    animations.forEach((animation) => animation.pause());

    const stop = this.onScreen.once(this.star, () =>
      animations.forEach((animation) => animation.play()),
    );
    const finish = () => animations.forEach((animation) => animation.cancel());
    // A printed page shows everything
    window.addEventListener('beforeprint', finish, { once: true });
    this.destroyRef.onDestroy(() => {
      stop();
      finish();
      window.removeEventListener('beforeprint', finish);
    });
  }
}
