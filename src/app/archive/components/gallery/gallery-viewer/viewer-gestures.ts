import {
  bounded,
  closerScale,
  isInside,
  Point,
  Size,
  WHOLE,
  Zoom,
  zoomedAt,
} from './zoom';

/** What the gestures ask from the viewer. */
export interface GestureTarget {
  /** The picture on the stage, shown whole. */
  pictureSize(): Size;
  canMove(): boolean;
  /** The band follows the finger, in pixels. Null: it goes back to its place. */
  drag(shift: number | null): void;
  move(step: 1 | -1): void;
  /** The picture is pulled down, in pixels. Null: it goes back to its place. */
  pull(shift: number | null): void;
  close(): void;
  zoomed(zoom: Zoom, isSmooth: boolean): void;
  /** A touch, that is not the start of another gesture. */
  tapped(): void;
}

/** In pixels: a hand is never quite still. */
const STILL = 6;
/** The part of the stage that a slow finger has to cross to turn the page. */
const ENOUGH = 0.18;
/** In pixels per millisecond: a flick turns it too. */
const FLICK = 0.35;
/** In pixels: what an enlarged picture is pulled beyond its edge to turn the page. */
const BEYOND = 90;
/** In pixels: how far down a finger pulls the picture to close the viewer. */
const PULLED = 110;
/** In milliseconds. */
const DOUBLE_TAP = 300;
const WHEEL_REST = 250;
/** In pixels, on a touchpad that is brushed sideways. */
const WHEEL_TURN = 60;

type Gesture = 'none' | 'turn' | 'pull' | 'pan' | 'pinch';

/**
 * The mouse, the fingers and the wheel on the stage of the viewer. Outside of Angular: a finger that moves
 * must not check the page under it.
 */
export class ViewerGestures {
  private zoom: Zoom = WHOLE;
  private readonly pointers = new Map<number, Point>();
  private gesture: Gesture = 'none';
  /** Where the gesture has started, and the zoom it had. */
  private start = { point: { x: 0, y: 0 }, spread: 0, zoom: WHOLE };
  private hasMoved = false;
  private last = { x: 0, time: 0, speed: 0 };
  private lastTap = { x: 0, y: 0, time: 0 };
  private tapTimer?: ReturnType<typeof setTimeout>;
  private wheel = { x: 0, time: 0, isDone: false };

  /** The stage grows when the buttons leave it: no empty band may stay under an enlarged picture. */
  private readonly resize = new ResizeObserver(() =>
    this.show(this.zoom, true),
  );

  constructor(
    private readonly stage: HTMLElement,
    private readonly target: GestureTarget,
  ) {
    stage.addEventListener('pointerdown', (event) => this.down(event));
    stage.addEventListener('pointermove', (event) => this.track(event));
    stage.addEventListener('pointerup', (event) => this.up(event));
    stage.addEventListener('pointercancel', () => this.cancel());
    stage.addEventListener('wheel', (event) => this.turnWheel(event), {
      passive: false,
    });
    this.resize.observe(stage);
  }

  /** The stage goes away, and what listens to it too. */
  stop() {
    clearTimeout(this.tapTimer);
    this.resize.disconnect();
  }

  /** For another picture. */
  reset() {
    this.zoom = WHOLE;
    this.target.zoomed(WHOLE, false);
  }

  /** From a button or a key: around the centre. */
  zoomBy(factor: number) {
    this.show(
      zoomedAt({ x: 0, y: 0 }, this.zoom, this.zoom.scale * factor),
      true,
    );
  }

  panBy(x: number, y: number) {
    this.show({ ...this.zoom, x: this.zoom.x + x, y: this.zoom.y + y }, true);
  }

  private show(zoom: Zoom, isSmooth: boolean) {
    this.zoom = bounded(zoom, this.target.pictureSize(), this.size());
    this.target.zoomed(this.zoom, isSmooth);
  }

  private size(): Size {
    return { width: this.stage.clientWidth, height: this.stage.clientHeight };
  }

  private pointOf({ clientX, clientY }: MouseEvent): Point {
    const { left, top, width, height } = this.stage.getBoundingClientRect();
    return { x: clientX - left - width / 2, y: clientY - top - height / 2 };
  }

  private down(event: PointerEvent) {
    // A video has its own controls
    if (event.button !== 0 || event.target instanceof HTMLVideoElement) {
      return;
    }
    this.pointers.set(event.pointerId, this.pointOf(event));
    this.stage.setPointerCapture(event.pointerId);
    if (this.pointers.size === 1) {
      this.gesture = 'none';
      this.hasMoved = false;
      this.last = { x: event.clientX, time: event.timeStamp, speed: 0 };
    } else {
      // What the first finger had begun is dropped
      this.target.drag(null);
      this.target.pull(null);
      this.gesture = 'pinch';
      this.hasMoved = true;
    }
    this.begin();
  }

  private begin() {
    this.start = { ...this.middle(), zoom: this.zoom };
  }

  /** Between the fingers. */
  private middle(): { point: Point; spread: number } {
    const [a, b = a] = [...this.pointers.values()];
    return {
      point: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      spread: Math.hypot(a.x - b.x, a.y - b.y),
    };
  }

  private track(event: PointerEvent) {
    if (!this.pointers.has(event.pointerId)) {
      return;
    }
    this.pointers.set(event.pointerId, this.pointOf(event));
    const { point, spread } = this.middle();
    const x = point.x - this.start.point.x;
    const y = point.y - this.start.point.y;
    this.measureSpeed(event);

    if (this.gesture === 'none' && Math.hypot(x, y) > STILL) {
      this.hasMoved = true;
      this.gesture = this.gestureOf(x, y, event.pointerType);
    }
    const { zoom } = this.start;
    switch (this.gesture) {
      case 'pinch': {
        const scale = (zoom.scale * spread) / Math.max(1, this.start.spread);
        const larger = zoomedAt(this.start.point, zoom, scale);
        this.show({ ...larger, x: larger.x + x, y: larger.y + y }, false);
        break;
      }
      case 'pan':
        this.show({ ...zoom, x: zoom.x + x, y: zoom.y + y }, false);
        break;
      case 'turn':
        this.target.drag(x);
        break;
      case 'pull':
        this.target.pull(Math.max(0, y));
        break;
    }
  }

  private gestureOf(x: number, y: number, pointerType: string): Gesture {
    if (this.zoom.scale > 1) {
      return 'pan';
    }
    if (Math.abs(x) >= Math.abs(y)) {
      return this.target.canMove() ? 'turn' : 'none';
    }
    return y > 0 && pointerType === 'touch' ? 'pull' : 'none';
  }

  private measureSpeed({ clientX, timeStamp }: PointerEvent) {
    const elapsed = timeStamp - this.last.time;
    if (elapsed > 0) {
      const speed = (clientX - this.last.x) / elapsed;
      this.last = {
        x: clientX,
        time: timeStamp,
        speed: 0.6 * speed + 0.4 * this.last.speed,
      };
    }
  }

  private up(event: PointerEvent) {
    if (!this.pointers.has(event.pointerId)) {
      return;
    }
    const { point } = this.middle();
    this.pointers.delete(event.pointerId);
    if (this.pointers.size > 0) {
      // The finger that stays moves the enlarged picture
      this.gesture = 'pan';
      this.begin();
      return;
    }
    const x = point.x - this.start.point.x;
    const y = point.y - this.start.point.y;
    const { gesture } = this;
    this.gesture = 'none';
    if (!this.hasMoved) {
      this.tap(event, point);
    } else if (gesture === 'turn') {
      this.endTurn(x, event.timeStamp);
    } else if (gesture === 'pull') {
      if (y > PULLED) {
        this.target.close();
      } else {
        this.target.pull(null);
      }
    } else if (gesture === 'pan' && event.pointerType === 'touch') {
      const beyond = this.start.zoom.x + x - this.zoom.x;
      if (Math.abs(beyond) > BEYOND && this.target.canMove()) {
        this.target.move(beyond < 0 ? 1 : -1);
      }
    }
  }

  private endTurn(x: number, time: number) {
    // A finger that has stopped before it goes up is not a flick
    const speed = time - this.last.time < 80 ? this.last.speed : 0;
    const isFlick = Math.abs(speed) > FLICK && speed * x > 0;
    this.target.drag(null);
    if (isFlick || Math.abs(x) > this.stage.clientWidth * ENOUGH) {
      this.target.move(x < 0 ? 1 : -1);
    }
  }

  private cancel() {
    this.pointers.clear();
    this.gesture = 'none';
    this.target.drag(null);
    this.target.pull(null);
  }

  private tap({ timeStamp, pointerType }: PointerEvent, point: Point) {
    clearTimeout(this.tapTimer);
    const { lastTap } = this;
    const isDouble =
      timeStamp - lastTap.time < DOUBLE_TAP &&
      Math.hypot(point.x - lastTap.x, point.y - lastTap.y) < 30;
    this.lastTap = { ...point, time: isDouble ? 0 : timeStamp };
    if (isDouble) {
      this.toggleZoom(point);
    } else if (pointerType === 'touch') {
      this.tapTimer = setTimeout(() => this.target.tapped(), DOUBLE_TAP);
    } else if (!isInside(point, this.zoom, this.target.pictureSize())) {
      this.target.close();
    }
  }

  private toggleZoom(point: Point) {
    const scale = closerScale(this.target.pictureSize(), this.size());
    this.show(
      this.zoom.scale > 1 ? WHOLE : zoomedAt(point, this.zoom, scale),
      true,
    );
  }

  private turnWheel(event: WheelEvent) {
    event.preventDefault();
    // Firefox counts in lines
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 33 : 1;
    const x = event.deltaX * unit;
    const y = event.deltaY * unit;
    if (event.timeStamp - this.wheel.time > WHEEL_REST) {
      this.wheel = { x: 0, time: 0, isDone: false };
    }
    this.wheel.time = event.timeStamp;
    if (Math.abs(x) > Math.abs(y)) {
      this.brush(x);
      return;
    }
    // Two fingers that pinch on a touchpad come as a wheel with Ctrl, in small steps
    const factor = Math.exp(
      -y * (event.ctrlKey && Math.abs(y) < 50 ? 0.01 : 0.0025),
    );
    this.show(
      zoomedAt(this.pointOf(event), this.zoom, this.zoom.scale * factor),
      Math.abs(y) >= 50,
    );
  }

  /** Sideways on a touchpad: one page at a time, however long it slides. */
  private brush(x: number) {
    if (this.zoom.scale > 1) {
      this.panBy(-x, 0);
      return;
    }
    this.wheel.x += x;
    if (
      !this.wheel.isDone &&
      Math.abs(this.wheel.x) > WHEEL_TURN &&
      this.target.canMove()
    ) {
      this.wheel.isDone = true;
      this.target.move(this.wheel.x > 0 ? 1 : -1);
    }
  }
}
