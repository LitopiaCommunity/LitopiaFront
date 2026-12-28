import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  rxResource,
  takeUntilDestroyed,
  toSignal,
} from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  ArchivePubliqueService,
  TimelineEvent,
  TimelineSeason,
} from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { todayInFrance } from '../../archive/components/anecdote-card/anecdotes';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { ficheDate } from '../../archive/dates';
import { LIST_PATHS } from '../../archive/fiche-path';
import { counted, typeset } from '../../archive/french-text';
import { PictureKind } from '../../archive/timeline-links';
import { FooterComponent } from '../../layout/footer/footer.component';
import { PixelIconComponent } from '../../pixel/pixel-icon.component';
import { totalCounts } from '../frise/story-line';
import { TimeOverviewComponent } from './time-overview/time-overview.component';
import { bandsOf, silencesOf } from './time-stage/time-bands';
import { TimeStageComponent } from './time-stage/time-stage.component';
import { dayOf, Period } from './time-view';
import {
  advancedChoiceFrom,
  lanesBy,
  PARAMS,
  periodParams,
  PICTURE_CHOICES,
  ROW_KINDS,
  SENSITIVE_CHOICES,
  TIMELINE_LEVELS,
} from './timeline-choice';
import { byTime, dated, DatedEvent, Lane } from './timeline-layout';
import { TimelineLinksService } from './timeline-links.service';
import { TimelineSearchComponent } from './timeline-search/timeline-search.component';
import {
  findSubject,
  SheetSubject,
  subjectId,
} from './timeline-sheet/sheet-subject';
import { TimelineSheetComponent } from './timeline-sheet/timeline-sheet.component';

const TITLE = 'La frise avancée de Litopia';
const DESCRIPTION =
  'Toute l’histoire de Litopia sur un axe du temps, à zoomer, à filtrer et à ranger par groupe, par joueur ou par type de lieu.';

/** Under this width, the sheet comes over the time: see also the styles. */
const NARROW = '(max-width: 1000px)';
/** The width of the sheet, as in the styles. */
const SHEET_WIDTH = 440;
/** In days, before the first event and after today. */
const BEFORE = 60;
const AFTER = 45;
/** In milliseconds: the visitor has the time to read. */
const TOUR_STEP = 7000;
/** In milliseconds without moving, before the address says where. */
const PAUSE = 350;
/** Whether another fiche takes the place of the one before in the history. */
interface Move {
  replace: boolean;
}
const KEEP: Move = { replace: false };

/** The page of the server holds the events of the first two levels. */
const FIRST_LEVELS = 2;
/** In days, on each side of the events of a subject. */
const AROUND_SUBJECT = 30;

/**
 * The timeline of those who search: the time goes from left to right, across the whole page. It is zoomed,
 * dragged, sorted in rows and filtered; a click opens a fiche beside it. The address holds all of that. The
 * server only writes the page around it, the simple timeline says the same in words.
 */
@Component({
  selector: 'app-frise-avancee',
  imports: [
    FicheFallbackComponent,
    FooterComponent,
    PixelIconComponent,
    RouterLink,
    TimelineSearchComponent,
    TimelineSheetComponent,
    TimeOverviewComponent,
    TimeStageComponent,
  ],
  templateUrl: './frise-avancee.component.html',
  styleUrl: './frise-avancee.component.scss',
  host: {
    '(keydown)': 'onKey($event)',
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class FriseAvanceeComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly links = inject(TimelineLinksService);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly today = dayOf(todayInFrance());

  readonly page = injectListPage({
    load: () => this.archive.getTimelinePage(),
    // The simple timeline is the one to find
    seo: () => ({ title: TITLE, description: DESCRIPTION, noindex: true }),
  });
  readonly story = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const first = Math.min(
      ...view.events.map(({ sortDate }) => dayOf(sortDate)),
    );
    const whole = { from: first - BEFORE, to: this.today + AFTER };
    const counts = totalCounts(view.seasons);
    return {
      ...view,
      whole,
      bands: bandsOf(view.seasons, whole.to),
      silences: silencesOf(view.seasons),
      levels: TIMELINE_LEVELS.map(({ value, label, level }) => ({
        value,
        label,
        level,
        count: Object.entries(counts)
          .filter(([priority]) => Number(priority) <= level)
          .reduce((sum, [, count]) => sum + count, 0),
      })),
    };
  });

  /** The first page is the one of the server, whatever the address asks for. */
  readonly isReady = signal(false);
  protected readonly isNarrow = signal(false);
  /** On a phone, the choices are folded. */
  protected readonly areToolsOpen = signal(false);

  private readonly params = toSignal(inject(ActivatedRoute).queryParamMap, {
    requireSync: true,
  });
  readonly choice = computed(() =>
    advancedChoiceFrom(
      (name) => (this.isReady() ? this.params().get(name) : null),
      this.story()?.seasons ?? [],
    ),
  );

  private readonly stage = viewChild(TimeStageComponent);
  private readonly sheet = viewChild(TimelineSheetComponent);

  // ---------- the events ----------
  /** Season after season, all their events, as the visitor comes to them. */
  private readonly loaded = signal<
    ReadonlyMap<string, readonly TimelineEvent[]>
  >(new Map());
  private readonly asked = new Set<string>();
  private readonly failed = signal<ReadonlySet<string>>(new Set());
  private readonly waiting = signal(0);
  /** The time is at its first place: the visitor sees it, the rest of the archive can come. */
  private readonly hasRested = signal(false);
  /** The visitor went to the search: it finds the small stories too, whatever the level. */
  protected readonly hasSearched = signal(false);

  readonly events = computed(() => {
    const story = this.story();
    if (!story) {
      return [];
    }
    const loaded = this.loaded();
    return story.seasons
      .flatMap(
        ({ id }) =>
          loaded.get(id) ?? story.events.filter(({ season }) => season === id),
      )
      .map(dated)
      .sort(byTime);
  });
  protected readonly milestones = computed(() =>
    this.events().filter(({ event }) => event.level === 1),
  );
  private readonly linkTable = rxResource({
    params: () => (this.isReady() ? true : undefined),
    stream: () => this.links.load(),
  });
  protected readonly table = computed(() =>
    this.linkTable.hasValue() ? this.linkTable.value() : null,
  );

  /** What the filters leave. The season only dims the others. */
  protected readonly kept = computed(() => {
    const { pictures, sensitive, subject } = this.choice();
    const table = this.table();
    const seasons = this.story()?.seasons ?? [];
    if (!pictures && !sensitive && !subject) {
      return this.events();
    }
    const isSeason = seasons.some(({ id }) => id === subject);
    return this.events().filter(
      ({ event }) =>
        (!pictures || !!table?.hasPicture(event, pictures)) &&
        (!sensitive ||
          !!table?.isSensitive(event) === (sensitive === 'seuls')) &&
        (!subject ||
          (isSeason
            ? event.season === subject
            : event.id === subject || !!table?.names(event, subject))),
    );
  });
  /** Those that the visitor can reach, whatever the distance. */
  private readonly reachable = computed(() => {
    const { level } = this.choice();
    return this.kept().filter(({ event }) => event.level <= level);
  });
  protected readonly lanes = computed(() => {
    const { rows, subject } = this.choice();
    const table = this.table();
    return rows && table
      ? lanesBy(rows, this.reachable(), table, subject)
      : null;
  });

  /** « 41 groupes » */
  protected readonly lanesTitle = computed(() => {
    const count = this.lanes()?.length ?? 0;
    switch (this.choice().rows) {
      case 'groupe':
        return counted(count, 'groupe');
      case 'joueur':
        return counted(count, 'joueur');
      default:
        return counted(count, 'type de lieu', 'types de lieux');
    }
  });

  protected readonly pictureCounts = computed(() => {
    const table = this.table();
    return (event: TimelineEvent) => table?.of(event)?.pictureCount ?? 0;
  });
  protected readonly isSensitive = computed(() => {
    const table = this.table();
    return (event: TimelineEvent) => !!table?.isSensitive(event);
  });
  /** The picture that the filter asks for, rather than the best one of the event. */
  protected readonly thumbOf = computed(() => {
    const table = this.table();
    const { pictures } = this.choice();
    return (event: TimelineEvent) =>
      (pictures && table?.of(event)?.pictures[pictures as PictureKind]) ??
      event.thumb;
  });

  // ---------- the fiche beside the time ----------
  readonly open = computed(() => this.subjectOf(this.choice().open));
  protected readonly openEvent = computed(() => {
    const open = this.open();
    return open?.type === 'event' ? open.dated : null;
  });
  protected readonly subject = computed(() => {
    const { subject } = this.choice();
    const found = this.subjectOf(subject);
    return found && { id: subject, name: nameOf(found) };
  });
  protected readonly covered = computed(() =>
    this.open() && !this.isNarrow() ? SHEET_WIDTH : 0,
  );

  protected readonly status = computed(() => {
    if (this.failed().size > 0 || this.linkTable.error()) {
      return 'failed';
    }
    return this.waiting() > 0 || this.linkTable.isLoading() ? 'loading' : null;
  });
  /** For those who do not see the time. */
  protected readonly spoken = computed(() => {
    const event = this.openEvent();
    if (!event) {
      return `${counted(this.reachable().length, 'événement')} sur la frise`;
    }
    const rank = this.reachable().indexOf(event) + 1;
    const place = rank > 0 ? `, ${rank} sur ${this.reachable().length}` : '';
    return `${event.event.title}, ${ficheDate(event.event)}${place}`;
  });

  // ---------- the guided tour ----------
  readonly isTouring = signal(false);

  protected readonly title = 'Frise avancée';
  protected readonly simplePath = LIST_PATHS.timeline;
  protected readonly rowKinds = ROW_KINDS;
  protected readonly pictureChoices = PICTURE_CHOICES;
  protected readonly sensitiveChoices = SENSITIVE_CHOICES;
  protected readonly typeset = typeset;

  /** « du/au » as this page has last written them: another value comes from « Previous » or from a link. */
  private written: string | null = null;
  /** The address asks for a fiche without saying which period: the time comes to it, once it is known. */
  private isArriving = false;
  private pause: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    afterNextRender(() => {
      const narrow = window.matchMedia(NARROW);
      const follow = () => this.isNarrow.set(narrow.matches);
      follow();
      narrow.addEventListener('change', follow);
      this.destroyRef.onDestroy(() =>
        narrow.removeEventListener('change', follow),
      );
      this.isReady.set(true);
    });
    this.destroyRef.onDestroy(() => clearTimeout(this.pause));

    effect(() => this.loadWhatIsMissing());
    // An address that names a period: at first, then with « Previous »
    effect(() => {
      const stage = this.stage();
      if (!this.isReady() || !stage?.isReady()) {
        return;
      }
      const { period, open, subject } = this.choice();
      const asked = keyOf(period);
      untracked(() => {
        if (asked === this.written) {
          return;
        }
        const isFirst = this.written === null;
        this.written = asked;
        if (period) {
          stage.show(period);
        } else if (!isFirst) {
          stage.showWhole();
        } else {
          this.isArriving = !!(open || subject);
        }
      });
    });
    // An address without a period, but with a fiche: once the archive has answered
    effect(() => {
      const open = this.open();
      const subject = this.subject();
      const isThere = this.stage()?.isReady() && this.status() === null;
      if (isThere && this.isArriving && (open || subject)) {
        this.isArriving = false;
        untracked(() => (subject ? this.showKept() : this.bringTo(open!)));
      }
    });
    effect((onCleanup) => {
      if (this.isTouring()) {
        const timer = setInterval(() => {
          if (!this.router.currentNavigation()) {
            this.stepMilestone(1);
          }
        }, TOUR_STEP);
        onCleanup(() => clearInterval(timer));
      }
    });
  }

  // ---------- what the visitor chooses ----------

  protected choose(params: Record<string, string | null>) {
    void this.change(params, true);
  }

  protected chooseSeason(id: string | null) {
    this.choose({ [PARAMS.season]: id });
    const band = this.story()?.bands.find(({ season }) => season.id === id);
    if (band) {
      this.stage()?.show(withMargin(band, 0.04));
    }
  }

  /** The visitor moves the time himself: it no longer goes anywhere else. */
  protected takeOver() {
    this.isArriving = false;
  }

  protected openFiche(subject: SheetSubject, { replace }: Move = KEEP) {
    const id = subjectId(subject);
    if (id !== this.choice().open) {
      void this.change({ [PARAMS.open]: id }, replace);
    }
  }

  /** From the time itself: it only moves if the sheet hides the event. */
  protected pickEvent(event: TimelineEvent) {
    this.takeOver();
    this.isTouring.set(false);
    const found = this.events().find((one) => one.event.id === event.id)!;
    this.openFiche({ type: 'event', dated: found });
    this.afterSheet(() => this.stage()?.uncover(found));
    this.stage()?.focus();
  }

  protected pickSeason(id: string) {
    const season = this.story()?.seasons.find((one) => one.id === id);
    if (season) {
      this.openFiche({ type: 'season', season });
    }
  }

  protected pickLane({ id }: Lane) {
    const subject = this.subjectOf(id);
    if (subject) {
      this.openFiche(subject);
    }
  }

  /** From the sheet: the time comes to it. */
  protected follow(subject: SheetSubject, move: Move = KEEP) {
    this.openFiche(subject, move);
    this.afterSheet(() => this.bringTo(subject));
  }

  /** From the search: with only what is linked to it, unless it is an event. */
  protected find(subject: SheetSubject) {
    if (subject.type === 'event') {
      this.follow(subject);
      return;
    }
    const id = subjectId(subject);
    void this.change({ [PARAMS.open]: id, [PARAMS.subject]: id });
    this.afterSheet(() => this.showKept());
  }

  protected toggleAlone() {
    const { open, subject } = this.choice();
    const isAlone = open === subject;
    void this.change({ [PARAMS.subject]: isAlone ? null : open }).then(() => {
      if (!isAlone) {
        this.showKept();
      }
    });
  }

  protected close() {
    this.isTouring.set(false);
    void this.change({ [PARAMS.open]: null });
    this.stage()?.focus();
  }

  /** The event before or after the one that is open, or the middle of the window. */
  protected step(direction: -1 | 1) {
    this.stepAmong(this.reachable(), direction);
  }

  protected stepMilestone(direction: -1 | 1) {
    this.stepAmong(this.milestones(), direction);
  }

  protected toggleTour() {
    this.isTouring.update((isTouring) => !isTouring);
    if (this.isTouring()) {
      this.stepMilestone(1);
    }
  }

  /** A memory at random: those with a picture come out three times more. */
  protected surprise() {
    const { season } = this.choice();
    const drawn = this.reachable()
      .filter(({ event }) => !season || event.season === season)
      .flatMap((one) => (one.event.thumb ? [one, one, one] : [one]));
    const chosen = drawn[Math.floor(Math.random() * drawn.length)];
    if (chosen) {
      this.follow({ type: 'event', dated: chosen });
    }
  }

  protected retry() {
    if (this.linkTable.error()) {
      this.linkTable.reload();
    }
    this.failed().forEach((id) => this.asked.delete(id));
    this.failed.set(new Set());
  }

  /** From anywhere on the page, but not from what is over it: the menu, the viewer of the pictures. */
  protected onEscape(event: Event) {
    const target = event.target as Element;
    const isHere =
      target === this.element.ownerDocument.body ||
      this.element.contains(target);
    if (
      this.open() &&
      isHere &&
      !event.defaultPrevented &&
      !isUnfolded(target)
    ) {
      event.preventDefault();
      this.close();
    }
  }

  protected onKey(event: KeyboardEvent) {
    const target = event.target as Element;
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      // The choices above it have keys of their own
      !target.closest('.time')
    ) {
      return;
    }
    const isOnTime = target.matches('app-time-stage');
    const stage = this.stage();
    switch (event.key) {
      case 'ArrowRight':
        this.stepMilestone(1);
        break;
      case 'ArrowLeft':
        this.stepMilestone(-1);
        break;
      case '+':
        stage?.zoomIn();
        break;
      case '-':
        stage?.zoomOut();
        break;
      default:
        // In the sheet, they scroll it
        if (!isOnTime || !this.onTimeKey(event.key)) {
          return;
        }
    }
    event.preventDefault();
  }

  private onTimeKey(key: string): boolean {
    const stage = this.stage();
    switch (key) {
      case 'ArrowDown':
        this.step(1);
        return true;
      case 'ArrowUp':
        this.step(-1);
        return true;
      case 'PageDown':
        stage?.moveBy(0.8);
        return true;
      case 'PageUp':
        stage?.moveBy(-0.8);
        return true;
      case 'Home':
        stage?.showWhole();
        return true;
      case 'Enter':
        this.sheet()?.focus();
        return this.open() !== null;
      default:
        return false;
    }
  }

  protected onRest(period: Period) {
    this.hasRested.set(true);
    clearTimeout(this.pause);
    this.pause = setTimeout(() => this.writePeriod(period), PAUSE);
  }

  private writePeriod(period: Period) {
    // It would cancel it: the visitor may be on his way to another page, that is long to come
    if (this.router.currentNavigation()) {
      this.pause = setTimeout(() => this.writePeriod(period), PAUSE);
      return;
    }
    const whole = this.story()!.whole;
    const isWhole = period.to - period.from >= (whole.to - whole.from) * 0.995;
    const params = isWhole
      ? { [PARAMS.from]: null, [PARAMS.to]: null }
      : periodParams(period);
    const key = isWhole ? '' : Object.values(params).join('/');
    if (this.written !== null && key !== this.written) {
      this.written = key;
      void this.change(params, true);
    }
  }

  // ---------- inside ----------

  private stepAmong(events: readonly DatedEvent[], direction: -1 | 1) {
    if (events.length === 0) {
      return;
    }
    const open = this.openEvent();
    const { from, to } = this.stage()!.shown();
    const here = open ?? { day: (from + to) / 2, event: null };
    const isAfter = (one: DatedEvent) =>
      here.event
        ? byTime(one, { day: here.day, event: here.event }) > 0
        : one.day >= here.day;
    const isBefore = (one: DatedEvent) =>
      here.event
        ? byTime(one, { day: here.day, event: here.event }) < 0
        : one.day <= here.day;
    // At one end, the story starts again from the other one
    const next =
      direction > 0
        ? (events.find(isAfter) ?? events[0])
        : (events.filter(isBefore).at(-1) ?? events[events.length - 1]);
    // Step by step, « Previous » goes back to before the walk, not to each of its steps
    const replace = this.openEvent() !== null;
    this.follow({ type: 'event', dated: next }, { replace });
  }

  private bringTo(subject: SheetSubject) {
    const stage = this.stage();
    if (subject.type === 'event') {
      stage?.goTo(subject.dated);
    } else if (subject.type === 'season') {
      const band = this.story()?.bands.find(
        ({ season }) => season.id === subject.season.id,
      );
      if (band) {
        stage?.show(withMargin(band, 0.04));
      }
    }
  }

  /** From the first to the last event that the filters leave. */
  private showKept() {
    const events = this.kept();
    if (events.length > 0) {
      const period = { from: events[0].day, to: events[events.length - 1].day };
      const margin = Math.max(AROUND_SUBJECT, (period.to - period.from) * 0.08);
      this.stage()?.show({
        from: period.from - margin,
        to: period.to + margin,
      });
    }
  }

  /** Once the sheet has taken its room. */
  private afterSheet(act: () => void) {
    // The address first, then the sheet that it opens
    setTimeout(() => afterNextRender(act, { injector: this.injector }));
  }

  private subjectOf(id: string | null): SheetSubject | null {
    return id
      ? findSubject(
          id,
          this.events(),
          this.story()?.seasons ?? [],
          this.table(),
        )
      : null;
  }

  /** In the address, so that it can be shared, and that « Previous » undoes it. The page does not move. */
  private change(
    queryParams: Record<string, string | null>,
    replaceUrl = false,
  ) {
    return this.router.navigate([], {
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl,
      scroll: 'manual',
    });
  }

  /**
   * The events of the last levels, all at once: some of them are dated months before or after their season, so
   * that the seasons in sight are not enough. For a fiche that is not an event, its list needs them too.
   */
  private loadWhatIsMissing() {
    const story = this.story();
    const { level, open, subject } = this.choice();
    if (!this.isReady() || !story || !this.hasRested()) {
      return;
    }
    this.failed();
    const isEvent = (id: string | null) =>
      !id || this.subjectOf(id)?.type === 'event';
    if (
      level > FIRST_LEVELS ||
      this.hasSearched() ||
      !isEvent(open) ||
      !isEvent(subject)
    ) {
      const missing = story.seasons.filter(({ id }) => !this.asked.has(id));
      untracked(() => missing.forEach((season) => this.loadSeason(season)));
    }
  }

  private loadSeason({ id, slug }: TimelineSeason) {
    this.asked.add(id);
    this.waiting.update((count) => count + 1);
    this.archive
      .getSeasonTimeline(slug)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ events }) => {
          this.waiting.update((count) => count - 1);
          this.loaded.update((loaded) => new Map(loaded).set(id, events));
        },
        error: () => {
          this.waiting.update((count) => count - 1);
          this.failed.update((failed) => new Set(failed).add(id));
        },
      });
  }
}

/** A list of the browser is open: Escape closes it first. Not all of them can tell. */
function isUnfolded(target: Element): boolean {
  return (
    CSS.supports?.('selector(:open)') === true && target.matches('select:open')
  );
}

function keyOf(period: Period | null): string {
  return period ? Object.values(periodParams(period)).join('/') : '';
}

function withMargin({ from, to }: Period, part: number): Period {
  const margin = (to - from) * part;
  return { from: from - margin, to: to + margin };
}

function nameOf(subject: SheetSubject): string {
  switch (subject.type) {
    case 'event':
      return subject.dated.event.title;
    case 'season':
      return subject.season.shortName;
    default:
      return subject.fiche.name;
  }
}
