import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  NgZone,
  viewChild,
} from '@angular/core';
import { Motion } from '../../../../motion/motion.service';
import { lanternPaths } from './lantern-drawing';

/** In degrees, when the visitor scrolls fast. */
const MAX_TILT = 24;
/** In degrees for each pixel of a frame. */
const TILT = 0.7;
/** In milliseconds without scrolling before it hangs straight again. */
const REST = 90;

/** The lantern that goes down a timeline with the visitor, and swings as he scrolls. */
@Component({
  selector: 'app-lantern',
  templateUrl: './lantern.component.html',
  styleUrl: './lantern.component.scss',
  host: { 'aria-hidden': 'true' },
})
export class LanternComponent {
  protected readonly paths = lanternPaths();

  private readonly swing = viewChild.required<ElementRef<HTMLElement>>('swing');

  constructor() {
    const motion = inject(Motion);
    const zone = inject(NgZone);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (motion.isAllowed()) {
        destroyRef.onDestroy(
          zone.runOutsideAngular(() => swingOnScroll(this.swing())),
        );
      }
    });
  }
}

/** It leans against the way it goes, like what hangs from a chain. Returns what stops it. */
function swingOnScroll({ nativeElement }: ElementRef<HTMLElement>): () => void {
  let height = window.scrollY;
  let side = 1;
  let frame = 0;
  let rest: ReturnType<typeof setTimeout> | undefined;

  const lean = () => {
    frame = 0;
    const way = window.scrollY - height;
    height = window.scrollY;
    const tilt = Math.min(MAX_TILT, Math.abs(way) * TILT);
    nativeElement.style.transform = `rotate(${side * tilt}deg)`;
    clearTimeout(rest);
    rest = setTimeout(() => {
      nativeElement.style.transform = '';
      // The next time, it leaves on the other side
      side = -side;
    }, REST);
  };
  const onScroll = () => {
    frame ||= requestAnimationFrame(lean);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    window.removeEventListener('scroll', onScroll);
    cancelAnimationFrame(frame);
    clearTimeout(rest);
  };
}
