import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { PlaceSeason, TimelineEvent } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../../archive/archive-file';
import { ImageErrorDirective } from '../../../archive/components/archive-image/image-error.directive';
import { ficheDate, formatDate } from '../../../archive/dates';
import { fichePath } from '../../../archive/fiche-path';
import { typeset } from '../../../archive/french-text';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { Motion } from '../../../motion/motion.service';
import {
  around,
  dateOf,
  dayAt,
  Frame,
  Period,
  shownPeriod,
  ticksOver,
  viewOver,
  xOf,
} from '../time-view';
import {
  Crowd,
  DatedEvent,
  detailAt,
  greatFirst,
  Lane,
  levelAt,
  place,
  Placed,
  placeLanes,
  placeMilestones,
} from '../timeline-layout';
import { EventPainter, paintedAt, Scene } from './event-painter';
import { listenToStage } from './stage-gestures';
import { Band, Silence } from './time-bands';
import { TimeCamera } from './time-camera';
import { estimatedWidths, widthsIn } from './title-width';

/** The room of a mark on the axis, in pixels. */
const TICK_GAP = 104;
/** What is drawn on each side of the window, so that a hand does not find a void. */
const BEYOND = 400;
/** In pixels: the marks that the visitor moves step by step. */
const ZOOM_STEP = 1.8;
/** For the names of the rows, on a computer and on a phone. */
const LANE_NAMES = { wide: 208, narrow: 104 };
const NARROW = 750;
/** In days, on each side of an event that the visitor comes to. */
const AROUND_EVENT = 50;
/** On each side of a silence. */
const AROUND_SILENCE = 45;
/** Of the body: below, the events hold nowhere. */
const MIN_BODY = 60;
/** Lines for the titles of the great moments: one more from this height on. */
const MILESTONE_LINES = 3;
const TALL = 560;
/** The box that follows the pointer. */
const TIP = { width: 272, height: 230 };

/** What the pointer is on. */
type Hovered =
  | { kind: 'event'; event: TimelineEvent }
  | { kind: 'band'; band: Band }
  | { kind: 'silence'; silence: Silence };

/**
 * The time from left to right, across the whole window: the seasons, the marks of the axis, the great
 * moments, then all the events, in rows or not. Only what is in sight is in the page.
 */
@Component({
  selector: 'app-time-stage',
  imports: [ImageErrorDirective],
  templateUrl: './time-stage.component.html',
  styleUrl: './time-stage.component.scss',
  host: {
    '[class.aiming]': 'isAiming()',
    '[style.--names.px]': 'frame().left',
    '[style.--milestone-lines]': 'milestoneLines()',
    '(click)': 'onClick($event)',
    '(auxclick)': 'onOtherClick($event)',
    '(pointermove)': 'onHover($event)',
    '(pointerleave)': 'leave()',
  },
})
export class TimeStageComponent {
  /** All the story, a little before its first event and a little after today. */
  readonly whole = input.required<Period>();
  readonly bands = input.required<readonly Band[]>();
  readonly silences = input.required<readonly Silence[]>();
  /** What the filters leave, by time. */
  readonly events = input.required<readonly DatedEvent[]>();
  /** All the great moments: those that the filters leave out stay there, pale. */
  readonly milestones = input.required<readonly DatedEvent[]>();
  /** Null: all the events together. */
  readonly lanes = input<readonly Lane[] | null>(null);
  /** Above the names of the rows. */
  readonly lanesTitle = input('');
  /** A click on the name of a row opens a sheet. */
  readonly areLanesFiches = input(true);
  /** Another one brings back to the first row. */
  readonly lanesKey = input('');
  readonly level = input.required<number>();
  /** The season that stays lit. */
  readonly season = input<string | null>(null);
  /** The event whose sheet is open. */
  readonly chosen = input<string | null>(null);
  /** What the sheet covers, in pixels. */
  readonly covered = input(0);
  readonly pictureCounts = input<(event: TimelineEvent) => number>(() => 0);
  /** The picture that the filter asks for, or the one of the event. */
  readonly thumbOf = input<(event: TimelineEvent) => string | null>(
    ({ thumb }) => thumb,
  );

  readonly isSensitive = input<(event: TimelineEvent) => boolean>(() => false);

  readonly eventPicked = output<TimelineEvent>();
  readonly seasonPicked = output<string>();
  readonly lanePicked = output<Lane>();
  /** Where the visitor has stopped. */
  readonly rested = output<Period>();

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly motion = inject(Motion);
  private readonly canvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly body =
    viewChild.required<ElementRef<HTMLElement>>('scroller');

  private readonly size = signal({ width: 0, height: 0, bodyHeight: 0 });
  protected readonly milestoneLines = computed(() =>
    this.size().height >= TALL ? MILESTONE_LINES + 1 : MILESTONE_LINES,
  );
  readonly frame = computed((): Frame => {
    const { width } = this.size();
    const names = width > NARROW ? LANE_NAMES.wide : LANE_NAMES.narrow;
    return {
      width,
      left: this.lanes() ? names : 0,
      right: this.covered(),
    };
  });
  private readonly camera = new TimeCamera(
    () => untracked(this.whole),
    () => this.motion.isAllowed(),
    () => this.motion.value('--motion-slow'),
  );
  readonly view = this.camera.view.asReadonly();
  readonly isReady = computed(() => this.camera.rest() !== null);

  /** The period in sight, sheet left out. */
  readonly shown = computed(() => shownPeriod(this.view(), this.frame()));
  private readonly scale = computed(() => this.view().scale);
  readonly detail = computed(() => detailAt(this.scale()));
  private readonly widths = signal(estimatedWidths);

  // ---------- what is placed in pixels of the window, at each movement ----------
  protected readonly shownBands = computed(() => {
    const { left, width } = this.frame();
    return this.bands().flatMap((band) => {
      const from = Math.max(left, this.x(band.from));
      const to = Math.min(width, this.x(band.to));
      const room = to - from;
      if (room <= 0) {
        return [];
      }
      const label = [band.name, band.short].find(
        (name) => name.length * 9 + 20 < room,
      );
      return [{ band, x: from, width: room, label: label ?? '' }];
    });
  });
  protected readonly shownSilences = computed(() => {
    const { left, width } = this.frame();
    return this.silences().flatMap((silence) => {
      const from = this.x(silence.from);
      const to = this.x(silence.to);
      return to < left || from > width
        ? []
        : [{ silence, x: from, width: to - from }];
    });
  });
  protected readonly ticks = computed(() => {
    const { width } = this.frame();
    const { from, scale } = this.view();
    const period = { from, to: from + width / scale };
    return ticksOver(period, scale, TICK_GAP).map((tick) => ({
      ...tick,
      x: this.x(tick.day),
    }));
  });

  // ---------- what only moves with the drawing ----------
  /** Where the drawing starts: it only changes when the window has gone half its width. */
  private readonly origin = computed(() => {
    const step = Math.max(200, this.frame().width / 2);
    const start = (this.view().from - this.whole().from) * this.scale();
    return Math.floor(start / step) * step;
  });
  protected readonly pan = computed(() => {
    const start = (this.view().from - this.whole().from) * this.scale();
    return this.frame().left + this.origin() - start;
  });
  private readonly drawn = computed(() => {
    const { width } = this.frame();
    const step = Math.max(200, width / 2);
    return {
      from: this.origin() - BEYOND,
      to: this.origin() + step + width + BEYOND,
    };
  });

  private painter: EventPainter | null = null;
  private nextPaint = 0;
  private readonly scrollTop = signal(0);
  /** In sight, when there are many rows: it only changes every few rows. */
  private readonly scrolled = signal(0);
  protected readonly placedLanes = computed(() =>
    placeLanes(this.lanes() ?? [], this.size().bodyHeight, this.detail()),
  );
  protected readonly bodyHeight = computed(() => {
    const last = this.placedLanes().at(-1);
    return last ? last.top + last.height : 0;
  });
  protected readonly shownLanes = computed(() => {
    const top = this.scrolled() - BEYOND;
    const bottom = this.scrolled() + this.size().bodyHeight + BEYOND;
    return this.placedLanes().filter(
      (lane) => lane.top + lane.height > top && lane.top < bottom,
    );
  });

  // Sorted once, not at each step of a zoom
  private readonly rankedEvents = computed(() => greatFirst(this.events()));
  private readonly rankedLanes = computed(
    () =>
      new Map(
        this.lanes()?.map(({ id, events }): [string, DatedEvent[]] => [
          id,
          greatFirst(events),
        ]),
      ),
  );
  private readonly placement = computed(() => {
    const scale = this.scale();
    const last = levelAt(scale, this.level());
    const chosen = this.chosen();
    const isShown = ({ event }: DatedEvent) =>
      event.level <= last || event.id === chosen;
    const start = this.whole().from;
    if (this.lanes()) {
      return this.shownLanes().map((lane) =>
        place(
          (this.rankedLanes().get(lane.id) ?? []).filter(isShown),
          scale,
          start,
          { name: lane.id, top: lane.top + 5, height: lane.height - 8 },
          this.widths().small,
          chosen,
        ),
      );
    }
    // From far away, the great moments are on their own line
    const events = this.rankedEvents().filter(
      (dated) =>
        isShown(dated) && (this.detail() === 'cards' || dated.event.level > 1),
    );
    const height = Math.max(MIN_BODY, this.size().bodyHeight - 20);
    return [
      place(
        events,
        scale,
        start,
        { name: '', top: 4, height },
        this.widths().small,
        chosen,
      ),
    ];
  });
  private readonly items = computed(() =>
    this.placement()
      .flatMap(({ items }) => items)
      .filter(({ x, width }) => this.isDrawn(x, width)),
  );
  private readonly crowds = computed(() =>
    this.placement()
      .flatMap(({ crowds }) => crowds)
      .filter(({ x }) => this.isDrawn(x, 40)),
  );
  protected readonly cards = computed(() =>
    this.detail() === 'cards'
      ? this.items().map((item) => this.toCard(item))
      : [],
  );
  protected readonly cardCrowds = computed(() =>
    this.detail() === 'cards'
      ? this.crowds().map((crowd) => ({
          ...crowd,
          x: Math.round(crowd.x - this.origin()),
        }))
      : [],
  );
  protected readonly shownMilestones = computed(() => {
    if (this.detail() === 'cards') {
      return [];
    }
    const kept = new Set(this.events().map(({ event }) => event.id));
    return placeMilestones(
      this.milestones(),
      this.scale(),
      this.whole(),
      this.milestoneLines(),
      this.widths().large,
    )
      .filter(({ x }) => this.isDrawn(x, 330))
      .map((milestone) => ({
        ...milestone,
        x: Math.round(milestone.x - this.origin()),
        color: colorOf(milestone.event),
        path: fichePath('event', milestone.event.slug),
        isPale:
          !kept.has(milestone.event.id) || this.isOutside(milestone.event),
      }));
  });

  // ---------- under the pointer ----------
  private readonly hovered = signal<Hovered | null>(null);
  /** Something that is drawn can be clicked there. */
  protected readonly isAiming = signal(false);
  protected readonly cursor = signal<{ x: number; y: number } | null>(null);
  protected readonly cursorDate = computed(() => {
    const cursor = this.cursor();
    return (
      cursor &&
      formatDate(
        dateOf(dayAt(cursor.x, this.view(), this.frame())),
        this.scale() > 1 ? 'day' : 'month',
      )
    );
  });
  protected readonly tip = computed(() => {
    const hovered = this.hovered();
    const cursor = this.cursor();
    if (!hovered || !cursor) {
      return null;
    }
    const { width } = this.frame();
    const height = this.element.clientHeight;
    const isLeft = cursor.x + TIP.width + 24 > width;
    const content = this.tipOf(hovered);
    const tall = content.thumb ? TIP.height : 130;
    return {
      ...content,
      x: isLeft ? Math.max(8, cursor.x - TIP.width - 14) : cursor.x + 16,
      y: Math.max(8, Math.min(cursor.y + 16, height - tall - 8)),
    };
  });

  protected readonly archiveFile = injectArchiveFile();
  protected readonly typeset = typeset;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.preparePainter();
      this.widths.set(widthsIn(this.document));
      // Its letters were measured in another font
      void this.document.fonts?.ready.then(() => {
        this.painter?.forgetTitles();
        this.widths.set(widthsIn(this.document));
      });
      this.measure();
      if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => this.measure());
        observer.observe(this.element);
        observer.observe(this.body().nativeElement);
        destroyRef.onDestroy(() => observer.disconnect());
      }
      destroyRef.onDestroy(
        listenToStage(this.element, {
          drag: (dx, dy) => {
            this.hovered.set(null);
            this.camera.drag(dx);
            this.body().nativeElement.scrollTop -= dy;
          },
          release: (speed) => this.camera.throw(speed),
          wheel: (factor, clientX) => {
            // What was under the pointer goes away
            this.hovered.set(null);
            return this.camera.wheel(factor, this.inside(clientX));
          },
          pinch: (factor, clientX) =>
            this.camera.zoom(factor, this.inside(clientX)),
        }),
      );
    });
    effect(() => {
      const frame = this.frame();
      if (frame.width > 0) {
        untracked(() => this.camera.resize(frame));
      }
    });
    effect(() => {
      const rest = this.camera.rest();
      if (rest) {
        this.rested.emit(shownPeriod(rest, untracked(this.frame)));
      }
    });
    // Other rows: from the first one. The same ones, with more events, stay where they are
    effect(() => {
      this.lanesKey();
      untracked(() => {
        this.body().nativeElement.scrollTop = 0;
      });
    });
    afterRenderEffect(() => this.paint());
    destroyRef.onDestroy(() => this.camera.stop());
  }

  // ---------- what the page asks for ----------

  zoomIn() {
    this.zoomBy(ZOOM_STEP);
  }

  zoomOut() {
    this.zoomBy(1 / ZOOM_STEP);
  }

  show(period: Period) {
    this.camera.show(period);
  }

  /** Without a flight: something under the hand asks for it. */
  showNow(period: Period) {
    this.camera.jump(viewOver(period, this.frame()));
  }

  showWhole() {
    this.show(this.whole());
  }

  /** Comes to an event, with a few weeks around it. */
  goTo({ day }: DatedEvent) {
    this.show(around(day, AROUND_EVENT));
  }

  /** Moves only as much as it takes: the sheet would hide the event that opens it. */
  uncover({ day }: DatedEvent) {
    const { from, to } = this.shown();
    const margin = Math.min((to - from) / 3, 260 / this.scale());
    if (day > to - margin || day < from) {
      const middle = day - (to - from) / 2;
      this.show({ from: middle, to: middle + to - from });
    }
  }

  /** By a part of the window: 1 goes to the next one. */
  moveBy(part: number) {
    const { from, to } = this.shown();
    const days = (to - from) * part;
    this.show({ from: from + days, to: to + days });
  }

  focus() {
    this.element.focus({ preventScroll: true });
  }

  // ---------- the pointer ----------

  protected onClick(event: MouseEvent) {
    const opensElsewhere = event.ctrlKey || event.metaKey || event.shiftKey;
    const link = (event.target as Element).closest<HTMLElement>('[data-event]');
    if (link && opensElsewhere) {
      return;
    }
    const painted = isOnButton(event) ? null : this.painted(event);
    if (painted && 'count' in painted) {
      this.showCrowd(painted);
      return;
    }
    const id = link?.dataset['event'] ?? painted?.event.id;
    const found = id && this.find(id);
    if (!found) {
      const silence = isOnButton(event) ? null : this.silenceAt(event);
      if (silence) {
        this.showSilence(silence);
      }
      return;
    }
    event.preventDefault();
    if (opensElsewhere) {
      openInTab(found.event);
      return;
    }
    this.hovered.set(null);
    this.eventPicked.emit(found.event);
  }

  /** The middle button on what is drawn, as on a link. */
  protected onOtherClick(event: MouseEvent) {
    const painted = this.painted(event);
    if (event.button === 1 && painted && 'event' in painted) {
      event.preventDefault();
      openInTab(painted.event);
    }
  }

  protected pickBand(event: MouseEvent, { season, from, to }: Band) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    this.hovered.set(null);
    const margin = (to - from) * 0.04;
    this.seasonPicked.emit(season.id);
    // Once the sheet has taken its room
    afterNextRender(() => this.show({ from: from - margin, to: to + margin }), {
      injector: this.injector,
    });
  }

  /** The rows are over it: only its days tell where it is. */
  private silenceAt({ clientX }: MouseEvent): Silence | undefined {
    const x = clientX - this.element.getBoundingClientRect().left;
    const day = dayAt(x, this.view(), this.frame());
    return x < this.frame().left
      ? undefined
      : this.silences().find(({ from, to }) => day >= from && day <= to);
  }

  protected showSilence({ from, to }: Silence) {
    this.show({ from: from - AROUND_SILENCE, to: to + AROUND_SILENCE });
  }

  /** Closer, until those that were under the others come out. */
  protected showCrowd({ day }: Crowd) {
    const { from, to } = this.shown();
    this.show(around(day, (to - from) / 6));
  }

  protected onHover(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || event.buttons > 0) {
      this.leave();
      return;
    }
    const { left, top } = this.element.getBoundingClientRect();
    const x = event.clientX - left;
    this.cursor.set(
      x > this.frame().left ? { x, y: event.clientY - top } : null,
    );
    const painted = isOnButton(event) ? null : this.painted(event);
    this.isAiming.set(painted !== null);
    this.hovered.set(
      painted && 'event' in painted
        ? { kind: 'event', event: painted.event }
        : this.under(event),
    );
  }

  protected leave() {
    this.isAiming.set(false);
    this.cursor.set(null);
    this.hovered.set(null);
  }

  protected onScroll({ scrollTop }: HTMLElement) {
    this.scrollTop.set(scrollTop);
    const step = 200;
    this.scrolled.set(Math.round(scrollTop / step) * step);
  }

  private under(event: MouseEvent): Hovered | null {
    const data = (event.target as Element).closest<HTMLElement>(
      '[data-event], [data-band]',
    )?.dataset;
    if (data?.['event']) {
      const found = this.find(data['event']);
      return found ? { kind: 'event', event: found.event } : null;
    }
    if (data?.['band']) {
      const band = this.bands().find(
        ({ season }) => season.id === data['band'],
      );
      return band ? { kind: 'band', band } : null;
    }
    const silence = this.silenceAt(event);
    return silence ? { kind: 'silence', silence } : null;
  }

  private tipOf(hovered: Hovered) {
    switch (hovered.kind) {
      case 'event': {
        const { event } = hovered;
        const band = this.bands().find(
          ({ season }) => season.id === event.season,
        );
        return {
          color: colorOf(event),
          title: event.title,
          detail: [
            ficheDate(event),
            band?.name,
            this.isSensitive()(event) && 'Sujet sensible',
          ]
            .filter(Boolean)
            .join(' · '),
          text: '',
          thumb: this.thumbOf()(event),
        };
      }
      case 'band': {
        const { season, color } = hovered.band;
        return {
          color,
          title: season.name,
          detail: [
            season.displayDate,
            season.mcVersion && `Minecraft ${season.mcVersion}`,
          ]
            .filter(Boolean)
            .join(' · '),
          text: 'Un clic plonge dans la saison.',
          thumb: season.image?.thumb ?? null,
        };
      }
      case 'silence': {
        const { title, dates, length, text } = hovered.silence;
        return {
          color: null,
          title,
          detail: `${dates} · ${length}`,
          text,
          thumb: null,
        };
      }
    }
  }

  // ---------- the drawing ----------

  private preparePainter() {
    const painter = new EventPainter(
      this.canvas().nativeElement,
      () => this.widths().small,
      () => this.motion.isAllowed(),
    );
    painter.readColors();
    this.painter = painter;
    // The visitor changes the theme
    const observer = new MutationObserver(() => {
      painter.readColors();
      this.paint();
    });
    observer.observe(this.document.documentElement, {
      attributeFilter: ['class'],
    });
    this.injector.get(DestroyRef).onDestroy(() => {
      observer.disconnect();
      cancelAnimationFrame(this.nextPaint);
    });
  }

  /** At each change of what it reads; then by itself, until the last block is at its place. */
  private paint() {
    const { width, left } = this.frame();
    const { bodyHeight } = this.size();
    const isDrawn = this.isReady() && this.detail() !== 'cards';
    const hovered = this.hovered();
    const scene: Scene = {
      items: isDrawn ? this.items() : [],
      crowds: isDrawn ? this.crowds() : [],
      left: this.origin() - this.pan() + left,
      top: this.scrollTop(),
      width: width - left,
      height: bodyHeight,
      chosen: this.chosen(),
      hovered: hovered?.kind === 'event' ? hovered.event.id : null,
      season: this.season(),
      isSensitive: this.isSensitive(),
    };
    cancelAnimationFrame(this.nextPaint);
    if (!this.painter || width === 0) {
      return;
    }
    const draw = (now: number) => {
      if (this.painter!.draw(scene, now)) {
        this.nextPaint = requestAnimationFrame(draw);
      }
    };
    draw(performance.now());
  }

  /** What is drawn under the pointer. */
  private painted(event: MouseEvent): Placed | Crowd | null {
    const { left, top } = this.body().nativeElement.getBoundingClientRect();
    const x = event.clientX - left;
    if (this.detail() === 'cards' || x < this.frame().left) {
      return null;
    }
    return paintedAt(
      x - this.pan() + this.origin(),
      event.clientY - top + this.scrollTop(),
      this.items(),
      this.crowds(),
    );
  }

  // ---------- inside ----------

  private x(day: number): number {
    return xOf(day, this.view(), this.frame());
  }

  private inside(clientX: number): number {
    const { left } = this.element.getBoundingClientRect();
    return Math.max(this.frame().left, clientX - left);
  }

  private zoomBy(factor: number) {
    const { from, to } = this.shown();
    const middle = (from + to) / 2;
    const half = (to - from) / 2 / factor;
    this.show({ from: middle - half, to: middle + half });
  }

  private measure() {
    const { clientWidth: width, clientHeight: height } = this.element;
    const bodyHeight = this.body().nativeElement.clientHeight;
    const known = this.size();
    if (
      width > 0 &&
      (width !== known.width ||
        height !== known.height ||
        bodyHeight !== known.bodyHeight)
    ) {
      this.size.set({ width, height, bodyHeight });
    }
  }

  private isDrawn(x: number, width: number): boolean {
    const { from, to } = this.drawn();
    return x + width > from && x < to;
  }

  private isOutside({ season }: TimelineEvent): boolean {
    return this.season() !== null && this.season() !== season;
  }

  private find(id: string): DatedEvent | undefined {
    const isIt = ({ event }: DatedEvent) => event.id === id;
    return this.events().find(isIt) ?? this.milestones().find(isIt);
  }

  private toCard(item: Placed) {
    const { event } = item;
    return {
      ...item,
      x: Math.round(item.x - this.origin()),
      color: colorOf(event),
      path: fichePath('event', event.slug),
      isPale: this.isOutside(event),
      thumb: this.thumbOf()(event),
      date: ficheDate(event),
      pictureCount: this.pictureCounts()(event),
      isSensitive: this.isSensitive()(event),
    };
  }
}

/** The seasons, the great moments and the names of the rows answer by themselves. */
function isOnButton({ target }: Event): boolean {
  return (target as Element).closest('a, button') !== null;
}

function openInTab({ slug }: TimelineEvent) {
  window.open(fichePath('event', slug), '_blank', 'noopener');
}

function colorOf({ season }: TimelineEvent): string {
  return SEASON_COLORS[season as PlaceSeason];
}
