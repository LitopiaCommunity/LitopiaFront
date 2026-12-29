import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
} from '@angular/core';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { counted, typeset } from '../../../archive/french-text';
import { placeType } from '../../../archive/labels';
import { Motion } from '../../../motion/motion.service';
import { Family, familyOf } from '../circle-family';
import { GestureOwner, listenToGestures } from '../circle-gestures';
import {
  circleLabels,
  Frame,
  onScreen,
  picturedCircles,
  PIXEL_FONT_SIZE,
  sideOf,
  TextWidth,
} from '../circle-labels';
import { CircleCanvasComponent } from '../circle-canvas/circle-canvas.component';
import { ringOf } from '../circle-canvas/circle-look';
import { discOf, DOT, inside } from '../circle-canvas/dot-disc';
import {
  CircleNodesComponent,
  CirclePicture,
} from '../circle-nodes/circle-nodes.component';
import { Circle, CircleTree } from '../circle-tree';
import {
  aimedAt,
  circleAround,
  closestTo,
  Direction,
  flight,
  moved,
  neighbour,
  reframed,
  View,
  viewOf,
  zoomed,
} from '../circle-view';
import { estimatedTextWidth, textWidthIn } from './text-width';

/** On the server: only decides which names are written before the browser knows its size. */
const FIRST_FRAME: Frame = { width: 640, height: 640 };
/** In pixels: a smaller circle is not what the visitor aims at. */
const AIMED_RADIUS = 14;
/** In pixels: how far beside a circle a finger still means it. */
const FINGER_REACH = 18;
/** For each press on + or −. */
const ZOOM_STEP = 1.5;
/** In pixels, with its picture. */
const TIP = { width: 200, height: 190 };

const ARROWS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/**
 * The circles, and how one moves among them: a click, the wheel, the mouse or the finger that drags, two
 * fingers, the arrows. Each circle is a link to its page; a simple click tells the page which one was chosen instead.
 */
@Component({
  selector: 'app-circle-map',
  imports: [ArchiveImageComponent, CircleCanvasComponent, CircleNodesComponent],
  templateUrl: './circle-map.component.html',
  styleUrl: './circle-map.component.scss',
  host: {
    role: 'group',
    'aria-label': 'Les lieux, en cercles',
    '[class.flying]': 'isFlying()',
    '[attr.data-gestures]': 'gestures()',
    '(click)': 'onClick($event)',
    '(pointermove)': 'onHover($event)',
    '(pointerleave)': 'hovered.set(null)',
    '(focusin)': 'onFocus($event)',
    '(focusout)': 'focused.set(null)',
    '(keydown)': 'onKey($event)',
  },
})
export class CircleMapComponent {
  readonly tree = input.required<CircleTree>();
  /** The circle to look at. */
  readonly focus = input.required<Circle>();
  readonly chosen = input<Circle | null>(null);
  readonly family = input<Family | null>(null);
  /** For a phone: what the circles of the level hold is not drawn. */
  readonly oneLevel = input(false);
  readonly gestures = input<GestureOwner>('shared');

  readonly picked = output<Circle>();
  /** What the visitor looks at, even when he has moved by himself. */
  readonly aroundChange = output<Circle>();

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly motion = inject(Motion);

  /** The server draws the circles that hold others; the browser adds the hundreds that are left. */
  private readonly isReady = signal(false);
  protected readonly frame = signal<Frame>(FIRST_FRAME);
  /** The canvas shows the circles: the links only have to be there. */
  protected readonly isPainted = signal(false);
  private readonly textWidth = signal<TextWidth>(estimatedTextWidth);
  readonly view = signal<View>({ x: 0, y: 0, width: 1 });
  /** Where the last flight ends, or where the hand has stopped: names and pictures are for there. */
  private readonly restView = signal<View>({ x: 0, y: 0, width: 1 });
  protected readonly isFlying = signal(false);
  private flightNumber = 0;

  private readonly around = computed(() =>
    circleAround(this.tree().root, this.restView()),
  );
  /** For a phone, the level follows the fingers: what they come close to can be touched. */
  private readonly level = computed(() =>
    this.oneLevel() ? this.around() : this.focus(),
  );
  protected readonly drawn = computed(() => {
    const { circles } = this.tree();
    if (!this.isReady()) {
      return circles.filter(({ children }) => children.length > 0);
    }
    const { depth } = this.level();
    return this.oneLevel()
      ? circles.filter((circle) => circle.depth <= depth + 1)
      : circles;
  });
  /** For a phone: what is deeper than the level, without any name nor link, so that no circle looks empty. */
  protected readonly decor = computed(() =>
    this.isReady() && this.oneLevel()
      ? leavesUnder(this.level()).filter(
          ({ depth }) => depth > this.level().depth + 1,
        )
      : [],
  );
  protected readonly labels = computed(() => {
    const side = sideOf(this.frame());
    return circleLabels(
      this.drawn(),
      this.around(),
      this.restView(),
      this.frame(),
      this.textWidth(),
    ).map((label) => ({
      ...label,
      text: label.lines.join('\n'),
      // In parts of the square, that has another size on the page of the server
      left: 50 + (100 * label.x) / side,
      top: 50 + (100 * label.y) / side,
    }));
  });
  /** Cut dot by dot, in the ring that the canvas paints around them. */
  protected readonly pictures = computed((): CirclePicture[] => {
    if (!this.isReady()) {
      return [];
    }
    const [view, frame] = [this.restView(), this.frame()];
    const scale = sideOf(frame) / view.width / DOT;
    return picturedCircles(this.drawn(), view, frame).map((circle) => {
      const disc = discOf(circle, scale);
      const { left, top, size } = inside(disc, ringOf(disc.size));
      return {
        id: circle.id,
        thumb: circle.place!.thumb!,
        family: familyOf(circle.type),
        x: left / scale,
        y: top / scale,
        width: size / scale,
        dots: size,
      };
    });
  });

  /** The one that Tab reaches: the last one that had the focus, or the first one of the level. */
  private readonly lastFocused = linkedSignal<Circle, Circle | null>({
    source: this.level,
    computation: () => null,
  });
  protected readonly active = computed(() =>
    this.isReady()
      ? (this.lastFocused() ??
        this.level().children.at(0) ??
        this.tree().circles[0])
      : null,
  );
  protected readonly hovered = signal<Circle | null>(null);
  protected readonly focused = signal<Circle | null>(null);
  protected readonly tip = computed(() => {
    const circle = this.hovered() ?? this.focused();
    return circle && !this.isFlying() ? this.tipOf(circle) : null;
  });

  protected readonly pixelFontSize = PIXEL_FONT_SIZE;
  protected readonly typeset = typeset;

  constructor() {
    let tree: CircleTree | undefined;
    effect(() => {
      const view = viewOf(this.focus());
      const isSameTree = tree === this.tree();
      tree = this.tree();
      untracked(() => (isSameTree ? this.flyTo(view) : this.jumpTo(view)));
    });
    effect(() => this.aroundChange.emit(this.around()));
    afterNextRender(() => this.prepare());
    inject(DestroyRef).onDestroy(() => this.flightNumber++);
  }

  /** Comes back to a circle, after the visitor has moved by himself. */
  show(circle: Circle) {
    this.flyTo(viewOf(circle));
  }

  zoomIn() {
    this.zoomBy(ZOOM_STEP);
  }

  zoomOut() {
    this.zoomBy(1 / ZOOM_STEP);
  }

  protected onClick(event: MouseEvent) {
    const named = this.namedBy(event);
    const under = named ?? this.circleOf(event);
    const opensElsewhere = event.ctrlKey || event.metaKey || event.shiftKey;
    if (under && !named && opensElsewhere) {
      return;
    }
    event.preventDefault();
    this.hovered.set(null);
    // From the keyboard, the circle that has the focus is the one that is meant
    const isFromKeyboard = event.detail === 0;
    const isAimed = !named && !isFromKeyboard;
    const circle =
      (isAimed && this.besideFinger(event, under)) ||
      (isAimed && under ? this.aimed(under) : under);
    if (circle) {
      this.picked.emit(circle);
      if (isFromKeyboard && circle.children.length > 0) {
        this.focusOn(circle.children[0]);
      }
    } else if (this.around().parent) {
      // Beside the circles: one step back
      this.picked.emit(this.around().parent ?? this.tree().root);
    }
  }

  protected onHover(event: PointerEvent) {
    const under = event.pointerType === 'mouse' ? this.circleOf(event) : null;
    const circle = under && this.aimed(under);
    this.hovered.set(circle === this.around() ? null : circle);
  }

  protected onFocus(event: FocusEvent) {
    const circle = this.circleOf(event);
    if (circle) {
      this.lastFocused.set(circle);
      const isFromKeyboard = (event.target as Element).matches(
        ':focus-visible',
      );
      this.focused.set(isFromKeyboard ? circle : null);
    }
  }

  protected onKey(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const direction = ARROWS[event.key];
    const circle = this.circleOf(event);
    if (direction && circle) {
      const next = neighbour(circle, direction);
      if (next) {
        this.focusOn(next);
      }
    } else if (event.key === 'Escape' && this.focus().parent) {
      const left = this.focus();
      this.picked.emit(left.parent ?? this.tree().root);
      this.focusOn(left);
    } else if (event.key === '+') {
      this.zoomIn();
    } else if (event.key === '-') {
      this.zoomOut();
    } else {
      return;
    }
    event.preventDefault();
  }

  private prepare() {
    this.textWidth.set(textWidthIn(this.document));
    this.isReady.set(true);
    // Its names were measured in another font
    void this.document.fonts?.ready.then(() =>
      this.textWidth.set(textWidthIn(this.document)),
    );

    const destroyRef = this.injector.get(DestroyRef);
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = this.element;
      if (width && height) {
        this.changeFrame({ width, height });
      }
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(this.element);
      destroyRef.onDestroy(() => observer.disconnect());
    }
    destroyRef.onDestroy(
      listenToGestures(
        this.element,
        {
          move: (dx, dy) => {
            const scale = this.view().width / sideOf(this.frame());
            this.jumpTo(moved(this.view(), -dx * scale, -dy * scale));
          },
          zoom: (factor, clientX, clientY) =>
            this.zoomAround(factor, clientX, clientY),
        },
        this.gestures,
      ),
    );
  }

  /** What comes over the circles, or beside them, comes with a flight: it starts from what the visitor sees. */
  private changeFrame(frame: Frame) {
    const former = this.frame();
    this.frame.set(frame);
    if (this.isFlying()) {
      this.view.update((view) =>
        reframed(
          view,
          (frame.width - former.width) / 2,
          (frame.height - former.height) / 2,
          sideOf(former),
          sideOf(frame),
        ),
      );
      this.flyTo(this.restView());
    }
  }

  private zoomAround(
    factor: number,
    clientX: number,
    clientY: number,
  ): boolean {
    const view = this.view();
    const { point } = this.pointAt(clientX, clientY);
    const next = zoomed(view, factor, point, this.smallest());
    this.jumpTo(next);
    return next.width !== view.width;
  }

  /** In the unit of the circles; `scale`: of a pixel. */
  private pointAt(clientX: number, clientY: number) {
    const { left, top, width, height } = this.element.getBoundingClientRect();
    const view = this.view();
    const scale = view.width / Math.min(width, height);
    const point = {
      x: view.x + (clientX - left - width / 2) * scale,
      y: view.y + (clientY - top - height / 2) * scale,
    };
    return { point, scale };
  }

  /** A finger is larger than many circles: just beside one, it does not mean the circle that holds them. */
  private besideFinger(event: MouseEvent, under: Circle | null): Circle | null {
    const isFinger = (event as PointerEvent).pointerType === 'touch';
    if (!isFinger || (under && under !== this.around())) {
      return null;
    }
    const { point, scale } = this.pointAt(event.clientX, event.clientY);
    return closestTo(this.around().children, point, FINGER_REACH * scale);
  }

  private zoomBy(factor: number) {
    // From where a flight is going, when the button is pressed several times
    const view = this.restView();
    this.flyTo(zoomed(view, factor, view, this.smallest()));
  }

  private readonly smallest = computed(() =>
    Math.min(...this.tree().circles.map(({ r }) => r)),
  );

  private jumpTo(view: View) {
    this.flightNumber++;
    this.isFlying.set(false);
    this.view.set(view);
    this.restView.set(view);
  }

  private flyTo(to: View) {
    const from = this.view();
    if (!this.isReady() || !this.motion.isAllowed()) {
      this.jumpTo(to);
      return;
    }
    if (from.x === to.x && from.y === to.y && from.width === to.width) {
      return;
    }
    const number = ++this.flightNumber;
    const at = flight(from, to);
    const duration = this.motion.value('--motion-slow') || 1;
    this.isFlying.set(true);
    this.restView.set(to);
    let start: number | undefined;
    const step = (now: number) => {
      if (number !== this.flightNumber) {
        return;
      }
      start ??= now;
      const time = Math.min(1, (now - start) / duration);
      this.view.set(at(eased(time)));
      if (time < 1) {
        requestAnimationFrame(step);
      } else {
        this.isFlying.set(false);
      }
    };
    requestAnimationFrame(step);
  }

  private aimed(circle: Circle): Circle {
    const isLarge = (other: Circle) =>
      onScreen(other, this.view(), this.frame()).r >= AIMED_RADIUS;
    return aimedAt(circle, this.around(), isLarge);
  }

  /** The circle whose name is under the pointer. */
  private namedBy({ target }: Event): Circle | null {
    const id = (target as Element)
      .closest?.('[data-label]')
      ?.getAttribute('data-label');
    return (id && this.tree().byId.get(id)) || null;
  }

  private circleOf({ target }: Event): Circle | null {
    const id = (target as Element)
      .closest?.('[data-id]')
      ?.getAttribute('data-id');
    return (id && this.tree().byId.get(id)) || null;
  }

  /** Once it is drawn: on a phone, a level is only there when it is looked at. */
  private focusOn({ id }: Circle) {
    afterNextRender(
      () =>
        this.element
          .querySelector<SVGElement>(`[data-id="${CSS.escape(id)}"]`)
          ?.focus({ preventScroll: true }),
      { injector: this.injector },
    );
  }

  private tipOf(circle: Circle) {
    const { width, height } = this.frame();
    const { x, y, r } = onScreen(circle, this.view(), this.frame());
    const { kind, name, type, place, world, children, placeCount } = circle;
    const top = height / 2 + y - r;
    const isAbove = top > TIP.height;
    const half = TIP.width / 2;
    return {
      name,
      thumb: place?.thumb ?? world?.image?.thumb ?? null,
      detail: [
        kind === 'place' && placeType(type).label,
        children.length > 0 && counted(placeCount, 'lieu', 'lieux'),
        place && place.eventCount > 0 && counted(place.eventCount, 'événement'),
      ]
        .filter(Boolean)
        .join(' · '),
      isAbove,
      left: Math.max(half, Math.min(width - half, width / 2 + x)),
      top: isAbove
        ? top - 8
        : Math.min(height - TIP.height, height / 2 + y + r + 8),
    };
  }
}

function leavesUnder({ children }: Circle): Circle[] {
  return children.flatMap((circle) =>
    circle.children.length > 0 ? leavesUnder(circle) : [circle],
  );
}

function eased(time: number): number {
  return time < 0.5 ? 4 * time ** 3 : 1 - (2 - 2 * time) ** 3 / 2;
}
