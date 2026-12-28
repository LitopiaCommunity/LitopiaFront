import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { TieIconComponent } from '../../../archive/components/relation-star/tie-icon.component';
import { fichePath } from '../../../archive/fiche-path';
import { counted, typeset } from '../../../archive/french-text';
import { PLAYER_TIES } from '../../../archive/labels';
import { Motion } from '../../../motion/motion.service';
import { listenToGestures } from '../../lieux-cercles/circle-gestures';
import {
  between,
  Direction,
  Frame,
  headAt,
  headGrowth,
  headTowards,
  inDrawing,
  isUpright,
  lineAt,
  moved,
  onScreen,
  View,
  viewAround,
  WHOLE,
  zoomed,
} from '../network-camera';
import { neighboursOf } from '../network-choice';
import { placeNames } from '../network-names';
import { DRAWING, Network, NetworkTie } from '../network-view';

/** On the server: only decides which names are written before the browser knows its size. */
const FIRST_FRAME: Frame = { width: 840, height: 590 };
/** For each press on + or −. */
const ZOOM_STEP = 1.6;
/** In pixels: how close to a line the mouse points at it, and to a head a finger does. */
const LINE_REACH = 7;
const FINGER_REACH = 24;
/** In the unit of the drawing, between the lines of two ties of the same players. */
const LINE_GAP = 4.5;
/** In milliseconds: the hand has stopped. */
const SETTLE_TIME = 130;
/** In pixels. */
const TIP = { width: 260, height: 130 };

const ARROWS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/** What the mouse is on. */
type Pointed = { head: number } | { line: NetworkTie; x: number; y: number };

/**
 * All the players who are linked, and their ties. The server writes it whole; the styles fit it in its
 * frame, upright on a phone. In the browser one moves in it with the mouse, two fingers or the arrows. Each
 * head is a link to a fiche; a simple click tells the page who was chosen instead.
 */
@Component({
  selector: 'app-network-graph',
  imports: [PlayerHeadComponent, TieIconComponent],
  templateUrl: './network-graph.component.html',
  styleUrl: './network-graph.component.scss',
  host: {
    role: 'group',
    'aria-label': 'Les joueurs et leurs liens',
    '[class.ready]': 'isReady()',
    '[class.isolating]': 'active() !== null || pair() !== null',
    '(click)': 'onClick($event)',
    '(pointermove)': 'onHover($event)',
    '(pointerleave)': 'pointed.set(null)',
    '(focusin)': 'onFocus($event)',
    '(focusout)': 'focused.set(null)',
    '(keydown)': 'onKey($event)',
  },
})
export class NetworkGraphComponent {
  readonly network = input.required<Network>();
  /** Those that the choices of the visitor keep. */
  readonly ties = input.required<readonly NetworkTie[]>();
  /** The members of the group that he has chosen, by their ranks. */
  readonly members = input<ReadonlySet<number>>(new Set());
  /** By his rank. */
  readonly chosen = input<number | null>(null);

  /** In pixels: what goes over the bottom of the frame once someone is chosen. */
  readonly covered = input(0);

  /** Null: nobody any more. */
  readonly picked = output<{ rank: number | null; isFromKeyboard: boolean }>();

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly motion = inject(Motion);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly isReady = signal(false);
  private readonly frame = signal<Frame>(FIRST_FRAME);
  /** Changes at each frame of a flight: `draw` writes it, and the template never reads it. */
  private readonly view = signal<View>(WHOLE);
  /** Where the last flight ends, or where the hand has stopped: the names are for there. */
  private readonly restView = signal<View>(WHOLE);
  private flightNumber = 0;
  /** The zoom that the styles have. */
  private laidZoom = 1;
  private isPhone = false;
  private settling: ReturnType<typeof setTimeout> | undefined;

  protected readonly pointed = signal<Pointed | null>(null);
  protected readonly focused = signal<number | null>(null);
  /** The one whose friends are put forward. */
  protected readonly active = computed(() => {
    const pointed = this.pointed();
    return pointed && 'head' in pointed
      ? pointed.head
      : pointed
        ? null
        : (this.focused() ?? this.chosen());
  });
  /** The tie under the mouse. */
  protected readonly pair = computed(() => {
    const pointed = this.pointed();
    return pointed && 'line' in pointed ? pointed.line : null;
  });

  private readonly shown = computed(() => new Set(this.ties()));
  /** Those who still have a tie, once the visitor has chosen. */
  private readonly present = computed(
    () => new Set(this.ties().flatMap(({ from, to }) => [from, to])),
  );
  /** The friends of the active one, and the colour of what links them. */
  private readonly friends = computed(() => {
    const active = this.active();
    const pair = this.pair();
    if (pair) {
      return new Map([
        [pair.from, pair.type],
        [pair.to, pair.type],
      ]);
    }
    return new Map(
      active === null
        ? []
        : neighboursOf(active, this.ties()).map(({ rank, type }) => [
            rank,
            type,
          ]),
    );
  });

  protected readonly lines = computed(() => {
    const { players, ties } = this.network();
    const shared = new Map<string, NetworkTie[]>();
    for (const tie of ties) {
      const key = pairKey(tie);
      shared.set(key, [...(shared.get(key) ?? []), tie]);
    }
    return ties.map((tie, index) => {
      const [from, to] = [players[tie.from], players[tie.to]];
      const siblings = shared.get(pairKey(tie))!;
      const shift =
        (siblings.indexOf(tie) - (siblings.length - 1) / 2) * LINE_GAP;
      const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
      const dx = (-(to.y - from.y) / length) * shift;
      const dy = ((to.x - from.x) / length) * shift;
      const point = ({ x, y }: { x: number; y: number }) =>
        `${Math.round(x + dx)} ${Math.round(y + dy)}`;
      return {
        index,
        tie,
        start: point(from),
        end: point(to),
        path: `M${point(from)}L${point(to)}`,
        // The square root: a hundred events in common must not hide what is under
        width: Math.round((1.4 + Math.sqrt(tie.events) * 0.45) * 10) / 10,
      };
    });
  });
  protected readonly heads = computed(() =>
    this.network().players.map((player, rank) => ({
      rank,
      player,
      path: fichePath('player', player.slug),
      label: `${player.name}, ${counted(player.known, 'joueur lié', 'joueurs liés')}`,
    })),
  );
  /** What runs along the lines of the chosen one, from him to his friends. */
  protected readonly pulses = computed(() => {
    const chosen = this.chosen();
    const shown = this.shown();
    return chosen === null || !this.isReady()
      ? []
      : this.lines()
          .filter(
            ({ tie }) =>
              shown.has(tie) && (tie.from === chosen || tie.to === chosen),
          )
          .map(({ index, tie, start, end }) => ({
            key: `${chosen} ${index}`,
            path: tie.from === chosen ? `M${start}L${end}` : `M${end}L${start}`,
          }));
  });

  protected readonly names = computed(() => {
    const active = this.active();
    const friends = this.friends();
    const sure = new Set([
      ...(active === null ? [] : [active]),
      ...friends.keys(),
    ]);
    const present = this.present();
    // They come with the most linked first
    const others =
      sure.size > 0
        ? []
        : this.network()
            .players.map((_, rank) => rank)
            .filter((rank) => present.has(rank));
    return placeNames(
      this.network().players,
      [...sure, ...others],
      sure,
      this.restView(),
      this.frame(),
    );
  });

  protected readonly tip = computed(() => {
    const pointed = this.pointed();
    if (!pointed || !('line' in pointed)) {
      return null;
    }
    const { line, x, y } = pointed;
    const { players } = this.network();
    const { width, height } = this.frame();
    const between = this.ties().filter((tie) => pairKey(tie) === pairKey(line));
    return {
      names: [players[line.from].name, players[line.to].name],
      ties: between.map(({ type }) => ({ type, label: PLAYER_TIES[type] })),
      note: line.notes[0]?.text ?? '',
      events: line.events,
      left: Math.min(width - TIP.width, Math.max(0, x - TIP.width / 2)),
      top: y + TIP.height + 24 > height ? null : y + 18,
      bottom: height - y + 14,
    };
  });

  /** The only one that Tab reaches; the arrows go on from there. */
  private readonly lastFocused = linkedSignal<number | null, number>({
    source: this.chosen,
    computation: (chosen) => chosen ?? 0,
  });
  protected readonly tabStop = computed(() => {
    const last = this.lastFocused();
    const present = this.present();
    return present.has(last) ? last : ([...present][0] ?? 0);
  });

  protected readonly viewBox = `0 0 ${DRAWING.width} ${DRAWING.height}`;
  private readonly layer = viewChild.required<ElementRef<HTMLElement>>('layer');
  protected readonly typeset = typeset;
  protected readonly counted = counted;

  constructor() {
    effect(() => {
      const chosen = this.chosen();
      this.covered();
      if (!this.isReady()) {
        return;
      }
      untracked(() => {
        if (chosen === null) {
          this.flyTo(WHOLE);
        } else {
          this.show(chosen);
        }
      });
    });
    afterNextRender(() => this.prepare());
    this.destroyRef.onDestroy(() => {
      this.flightNumber++;
      this.stopSettling();
    });
  }

  /** Puts someone in the middle, with those he is linked to around him. */
  show(rank: number) {
    const { players } = this.network();
    const friends = neighboursOf(rank, this.ties()).map(
      (friend) => players[friend.rank],
    );
    this.flyTo(
      viewAround(players[rank], friends, this.frame(), this.covered()),
    );
  }

  showAll() {
    this.flyTo(WHOLE);
  }

  zoomIn() {
    this.zoomBy(ZOOM_STEP);
  }

  zoomOut() {
    this.zoomBy(1 / ZOOM_STEP);
  }

  /** The keyboard goes on from someone. */
  focusOn(rank: number) {
    this.element
      .querySelector<HTMLElement>(`[data-rank="${rank}"]`)
      ?.focus({ preventScroll: true });
  }

  protected isLineShown(tie: NetworkTie): boolean {
    return this.shown().has(tie);
  }

  protected isLineLit(tie: NetworkTie): boolean {
    const active = this.active();
    const pair = this.pair();
    return pair
      ? pairKey(pair) === pairKey(tie)
      : tie.from === active || tie.to === active;
  }

  protected isPresent(rank: number): boolean {
    return this.present().has(rank) || rank === this.chosen();
  }

  protected isLit(rank: number): boolean {
    return rank === this.active() || this.friends().has(rank);
  }

  protected colorOf(rank: number): string | null {
    const type = this.friends().get(rank);
    return type && rank !== this.active() ? `var(--litopia-tie-${type})` : null;
  }

  protected onClick(event: MouseEvent) {
    const under = this.rankOf(event);
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    const isFromKeyboard = event.detail === 0;
    const rank = under ?? this.nearest(event);
    this.pointed.set(null);
    if (rank !== null || this.chosen() !== null) {
      this.picked.emit({ rank, isFromKeyboard });
    }
  }

  protected onHover(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || event.buttons > 0) {
      this.pointed.set(null);
      return;
    }
    const head = this.rankOf(event);
    if (head !== null) {
      this.pointed.set({ head });
      return;
    }
    const { x, y } = this.pointOf(event);
    const { width, height } = this.frame();
    const line = lineAt(
      { x: x - width / 2, y: y - height / 2 },
      this.ties(),
      this.network().players,
      this.view(),
      this.frame(),
      LINE_REACH,
    );
    this.pointed.set(line === null ? null : { line: this.ties()[line], x, y });
  }

  protected onFocus(event: FocusEvent) {
    const rank = this.rankOf(event);
    if (rank !== null) {
      this.lastFocused.set(rank);
      const isFromKeyboard = (event.target as Element).matches(
        ':focus-visible',
      );
      this.focused.set(isFromKeyboard ? rank : null);
    }
  }

  protected onKey(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const direction = ARROWS[event.key];
    const rank = this.rankOf(event);
    if (direction && rank !== null) {
      this.goTowards(direction, rank);
    } else if (event.key === 'Escape' && this.chosen() !== null) {
      this.picked.emit({ rank: null, isFromKeyboard: true });
    } else if (event.key === '+') {
      this.zoomIn();
    } else if (event.key === '-') {
      this.zoomOut();
    } else {
      return;
    }
    event.preventDefault();
  }

  private goTowards(direction: Direction, from: number) {
    const { players } = this.network();
    const next = headTowards(
      direction,
      from,
      players,
      this.present(),
      this.frame(),
    );
    if (next === null) {
      return;
    }
    const { x, y } = onScreen(players[next], this.restView(), this.frame());
    const { width, height } = this.frame();
    if (Math.abs(x) > width / 2 - 30 || Math.abs(y) > height / 2 - 30) {
      this.flyTo({ ...this.restView(), ...spotOf(players[next]) });
    }
    this.focusOn(next);
  }

  private prepare() {
    this.isReady.set(true);
    this.isPhone = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = this.element;
      if (width && height) {
        this.frame.set({ width, height });
        this.draw(this.view());
      }
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(this.element);
      this.destroyRef.onDestroy(() => observer.disconnect());
    }
    this.destroyRef.onDestroy(
      listenToGestures(this.element, {
        move: (dx, dy) => this.follow(moved(this.view(), dx, dy, this.frame())),
        zoom: (factor, clientX, clientY) => {
          const view = this.view();
          const { left, top, width, height } =
            this.element.getBoundingClientRect();
          const around = inDrawing(
            { x: clientX - left - width / 2, y: clientY - top - height / 2 },
            view,
            this.frame(),
          );
          const next = zoomed(view, factor, around);
          this.follow(next);
          return next.zoom !== view.zoom;
        },
      }),
    );
  }

  private zoomBy(factor: number) {
    // From where a flight is going, when the button is pressed several times
    const view = this.settling ? this.view() : this.restView();
    this.flyTo(zoomed(view, factor, view));
  }

  /** Under the hand: the names wait for it to stop. */
  private follow(view: View) {
    this.flightNumber++;
    this.draw(view, true);
    clearTimeout(this.settling);
    this.settling = setTimeout(() => this.jumpTo(view), SETTLE_TIME);
  }

  private jumpTo(view: View) {
    this.flightNumber++;
    this.stopSettling();
    this.draw(view);
    this.restView.set(view);
  }

  private stopSettling() {
    clearTimeout(this.settling);
    this.settling = undefined;
  }

  /**
   * Out of the template, that would check each head again. While it moves on a phone, the drawing is only
   * stretched: laying out a hundred heads at each frame would be too much for it.
   */
  private draw(view: View, isMoving = false) {
    this.view.set(view);
    const { style } = this.layer().nativeElement;
    if (!isMoving || !this.isPhone) {
      this.laidZoom = view.zoom;
      style.setProperty('--zoom', `${view.zoom}`);
      style.setProperty('--grow', `${headGrowth(view.zoom)}`);
    }
    const x = (-100 * view.x) / DRAWING.width;
    const y = (-100 * view.y) / DRAWING.height;
    const [across, down] = isUpright(this.frame()) ? [y, x] : [x, y];
    const stretch = view.zoom / this.laidZoom;
    style.transform = `scale(${stretch}) translate(${across}%, ${down}%)`;
  }

  private flyTo(to: View) {
    if (!this.motion.isAllowed()) {
      this.jumpTo(to);
      return;
    }
    const from = this.view();
    if (from.x === to.x && from.y === to.y && from.zoom === to.zoom) {
      return;
    }
    this.stopSettling();
    const number = ++this.flightNumber;
    const duration = this.motion.value('--motion-base') * 1.3 || 1;
    this.restView.set(to);
    let start: number | undefined;
    const step = (now: number) => {
      if (number !== this.flightNumber) {
        return;
      }
      start ??= now;
      const time = Math.min(1, (now - start) / duration);
      this.draw(time < 1 ? between(from, to, time) : to, time < 1);
      if (time < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }

  private rankOf({ target }: Event): number | null {
    const rank = (target as Element)
      .closest?.('[data-rank]')
      ?.getAttribute('data-rank');
    return rank ? Number(rank) : null;
  }

  /** From the corner of the frame. */
  private pointOf({ clientX, clientY }: MouseEvent) {
    const { left, top } = this.element.getBoundingClientRect();
    return { x: clientX - left, y: clientY - top };
  }

  /** Beside the heads: the one that a finger meant, or the closest end of the line under the mouse. */
  private nearest(event: MouseEvent): number | null {
    const { x, y } = this.pointOf(event);
    const { width, height } = this.frame();
    const point = { x: x - width / 2, y: y - height / 2 };
    const { players } = this.network();
    const line = this.pair();
    return headAt(
      point,
      players,
      line ? [line.from, line.to] : this.present(),
      this.view(),
      this.frame(),
      line ? Infinity : FINGER_REACH,
    );
  }
}

function spotOf({ x, y }: { x: number; y: number }) {
  return { x, y };
}

/** The same for all the ties of two players. */
function pairKey({ from, to }: NetworkTie): string {
  return `${Math.min(from, to)} ${Math.max(from, to)}`;
}
