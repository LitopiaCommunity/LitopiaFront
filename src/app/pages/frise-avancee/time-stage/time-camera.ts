import { signal } from '@angular/core';
import {
  flight,
  Frame,
  kept,
  Period,
  shownPeriod,
  TimeView,
  viewOver,
  zoomedAt,
} from '../time-view';

/** In milliseconds: how fast the view goes to where the wheel sends it, and how fast a throw dies. */
const GLIDE = 70;
const THROW = 260;
/** In pixels per millisecond. */
const MIN_THROW = 0.25;
const STOPPED = 0.02;

/** The scale that the wheel asks for, and the point of the window that does not move. */
interface Glide {
  scale: number;
  x: number;
}

/**
 * Where the visitor looks: what the wheel, the hand and the buttons move. Without `isMoving`, everything is
 * at its place at once.
 */
export class TimeCamera {
  readonly view = signal<TimeView>({ from: 0, scale: 1 });
  /** Where the last movement has ended: the address says it. */
  readonly rest = signal<TimeView | null>(null);
  /** Neither a flight nor a throw is going on. */
  private movement = 0;
  private glide: Glide | null = null;
  /** Where a flight goes. */
  private goal: Period | null = null;
  private frame: Frame = { width: 1, left: 0, right: 0 };

  constructor(
    private readonly whole: () => Period,
    private readonly isMoving: () => boolean,
    private readonly slow: () => number,
  ) {}

  /** The window changes, or what covers it: the same days stay under the same pixels. */
  resize(frame: Frame) {
    const isFirst = this.rest() === null;
    const wasWhole = this.isWhole();
    const { left } = this.frame;
    const { from, scale } = this.view();
    this.frame = frame;
    if (isFirst) {
      this.jump(viewOver(this.whole(), frame));
    } else if (this.goal) {
      // The sheet opens or closes on the way
      this.show(this.goal);
    } else if (wasWhole) {
      this.show(this.whole());
    } else {
      this.jump({ from: from + (frame.left - left) / scale, scale });
    }
  }

  /** All the story is in sight. */
  isWhole(): boolean {
    const { from, to } = this.whole();
    const shown = shownPeriod(this.view(), this.frame);
    return shown.to - shown.from >= (to - from) * 0.999;
  }

  drag(dx: number) {
    this.stop();
    const { from, scale } = this.view();
    this.view.set(this.keep({ from: from - dx / scale, scale }));
    this.settle();
  }

  /** @returns false when it is already as close, or as far, as it can be */
  wheel(factor: number, x: number): boolean {
    const view = this.view();
    const wanted = this.glide?.scale ?? view.scale;
    const { scale } = this.keep({ ...view, scale: wanted * factor });
    if (scale === wanted) {
      return this.glide !== null;
    }
    if (!this.isMoving()) {
      this.zoom(factor, x);
      return true;
    }
    const isGoing = this.glide !== null;
    this.glide = { scale, x };
    if (!isGoing) {
      this.follow((elapsed) => {
        const { scale: target, x: still } = this.glide!;
        const now = this.view();
        const part = 1 - Math.exp(-elapsed / GLIDE);
        const isThere = Math.abs(Math.log(target / now.scale)) < 0.002;
        const next = isThere
          ? target
          : now.scale * (target / now.scale) ** part;
        this.view.set(this.zoomed(next / now.scale, still));
        return !isThere;
      });
      // follow() has stopped what was going on, this glide included
      this.glide = { scale, x };
    }
    return true;
  }

  zoom(factor: number, x: number) {
    this.stop();
    this.view.set(this.zoomed(factor, x));
    this.settle();
  }

  /** The hand lets the time go; too slow, or put down on it, it stops it. */
  throw(speed: number) {
    if (Math.abs(speed) < MIN_THROW || !this.isMoving()) {
      this.stop();
      this.settle();
      return;
    }
    let left = speed;
    this.follow((elapsed) => {
      const { from, scale } = this.view();
      this.view.set(
        this.keep({ from: from - (left * elapsed) / scale, scale }),
      );
      left *= Math.exp(-elapsed / THROW);
      return Math.abs(left) > STOPPED;
    });
  }

  /** Goes to a period, in one flight. */
  show(period: Period) {
    const to = this.keep(viewOver(period, this.frame));
    if (!this.isMoving()) {
      this.jump(to);
      return;
    }
    const at = flight(this.view(), to, this.frame);
    const duration = this.slow() || 1;
    let time = 0;
    this.follow((elapsed) => {
      time = Math.min(1, time + elapsed / duration);
      this.view.set(at(time));
      return time < 1;
    });
    this.goal = period;
  }

  jump(view: TimeView) {
    this.stop();
    this.view.set(this.keep(view));
    this.settle();
  }

  stop() {
    this.movement++;
    this.glide = null;
    this.goal = null;
  }

  private zoomed(factor: number, x: number): TimeView {
    return zoomedAt(this.view(), factor, x, this.whole(), this.frame);
  }

  private keep(view: TimeView): TimeView {
    return kept(view, this.whole(), this.frame);
  }

  private settle() {
    this.rest.set(this.view());
  }

  /** Moves at each frame, as long as `step` answers true and nothing else takes its place. */
  private follow(step: (elapsed: number) => boolean) {
    this.stop();
    const number = this.movement;
    let last: number | undefined;
    const next = (now: number) => {
      if (number !== this.movement) {
        return;
      }
      // A tab that comes back does not jump
      const elapsed = Math.min(64, now - (last ?? now - 16));
      last = now;
      if (step(elapsed)) {
        requestAnimationFrame(next);
      } else {
        this.stop();
        this.settle();
      }
    };
    requestAnimationFrame(next);
  }
}
