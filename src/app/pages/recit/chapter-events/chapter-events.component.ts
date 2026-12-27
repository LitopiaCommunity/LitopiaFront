import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ArchivePubliqueService, Chapter } from '../../../apis/archive-api';
import { activityOf } from '../../../archive/components/activity-chart/activity';
import { ActivityChartComponent } from '../../../archive/components/activity-chart/activity-chart.component';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { EventListComponent } from '../../../archive/components/event-list/event-list.component';
import { undatedLast } from '../../../archive/timeline';
import { fichePath } from '../../../archive/fiche-path';
import { counted } from '../../../archive/french-text';
import { ofWorld } from '../../../archive/labels';
import { isShownAt, Level } from '../../../archive/level';

/** Beyond, the visitor asks for the others: season 4 has 200 of them. */
const MAX_EVENTS = 20;
/** The events are asked before the visitor reaches them. */
const NEAR = '0px 0px 800px 0px';
/**
 * In milliseconds, without scrolling. A chapter that only passes by, on the way to an anchor, asks for
 * nothing: its events would push the anchor further down.
 */
const PAUSE = 150;

/**
 * What a level adds to the great moments of a chapter, one line per event. The view of the story does
 * not hold them: they come from the one of the season, once the visitor is near.
 */
@Component({
  selector: 'app-chapter-events',
  imports: [
    ActivityChartComponent,
    BadgeComponent,
    EventListComponent,
    RouterLink,
  ],
  templateUrl: './chapter-events.component.html',
  styleUrl: './chapter-events.component.scss',
})
export class ChapterEventsComponent {
  readonly chapter = input.required<Chapter>();
  readonly level = input.required<Level>();
  /** How many events there are to show, known before they arrive. */
  readonly count = input.required<number>();

  private readonly archive = inject(ArchivePubliqueService);

  /** Stays false on the server, that only writes the essential. */
  private readonly near = signal(false);
  private readonly season = rxResource({
    params: () => (this.near() ? this.chapter().slug : undefined),
    stream: ({ params: slug }) => this.archive.getSeasonPage(slug),
  });

  readonly loading = this.season.isLoading;
  readonly events = computed(() => {
    // Without it, reading the value of a failed request throws
    if (!this.season.hasValue()) {
      return null;
    }
    return undatedLast(
      this.season
        .value()
        .events.filter(
          (event) =>
            isShownAt(this.level(), event) && !isShownAt('essentiel', event),
        ),
    );
  });
  /** The pulse of the season: its view is there already, the chart costs nothing more. */
  readonly months = computed(() =>
    this.season.hasValue() ? activityOf(this.season.value().events) : [],
  );
  /** The month chosen on the chart. Another level shows them all again. */
  readonly month = linkedSignal<Level, string | null>({
    source: this.level,
    computation: () => null,
  });
  readonly monthEvents = computed(
    () => this.months().find(({ id }) => id === this.month())?.events,
  );
  readonly path = computed(() => fichePath('season', this.chapter().slug));

  protected readonly maxEvents = MAX_EVENTS;
  protected readonly counted = counted;
  protected readonly ofWorld = ofWorld;

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      // The browser of the tests has none
      if (!('IntersectionObserver' in window)) {
        this.near.set(true);
        return;
      }
      destroyRef.onDestroy(onceNear(element, () => this.near.set(true)));
    });
  }
}

/** Calls back once the visitor pauses near the element. Returns what stops the watch. */
function onceNear(element: HTMLElement, callback: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const waitForPause = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      stop();
      callback();
    }, PAUSE);
  };
  const forget = () => {
    clearTimeout(timer);
    window.removeEventListener('scroll', waitForPause);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      forget();
      if (entries.at(-1)?.isIntersecting) {
        waitForPause();
        window.addEventListener('scroll', waitForPause, { passive: true });
      }
    },
    { rootMargin: NEAR },
  );
  const stop = () => {
    forget();
    observer.disconnect();
  };

  observer.observe(element);
  return stop;
}
