import {
  afterNextRender,
  afterRenderEffect,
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
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  ArchivePubliqueService,
  EventCard,
  EventKind,
  PlaceSeason,
  TimelineEvent,
  TimelineSeason,
} from '../../../apis/archive-api';
import { BannerImageComponent } from '../../../archive/components/banner-image/banner-image.component';
import { TimelineComponent } from '../../../archive/components/timeline/timeline.component';
import { fichePath } from '../../../archive/fiche-path';
import { typeset } from '../../../archive/french-text';
import { ofWorld } from '../../../archive/labels';
import { Level } from '../../../archive/level';
import { RecentViews } from '../../../archive/recent-views.service';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { undatedLast } from '../../../archive/timeline';
import { onceNear } from '../../../utils/once-near';
import { coverMedia } from '../../recit/story';
import {
  isChosen,
  seasonDates,
  seasonFigures,
  silenceBefore,
} from '../story-line';

/**
 * A season of the timeline. Its name stays at the top of the window as long as its events pass under it.
 * The page only holds the main events: the others come when the visitor asks for them, or gets near them.
 */
@Component({
  selector: 'app-frise-season',
  imports: [BannerImageComponent, RouterLink, TimelineComponent],
  templateUrl: './frise-season.component.html',
  styleUrl: './frise-season.component.scss',
  host: {
    '[style.--season-color]': 'color()',
    '[style.display]': "isEmpty() ? 'none' : null",
  },
})
export class FriseSeasonComponent {
  readonly season = input.required<TimelineSeason>();
  readonly previous = input<TimelineSeason>();
  /** Those of the page: the first two levels. */
  readonly mainEvents = input.required<readonly TimelineEvent[]>();
  readonly level = input.required<Level>();
  readonly kind = input<EventKind | null>(null);
  readonly reached = output<EventCard | null>();
  /** Whether it has nothing to show after all. */
  readonly emptyChange = output<boolean>();

  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);

  /** Stays false on the server, that only writes the main events. */
  private readonly isNear = signal(false);
  private readonly line = viewChild.required(TimelineComponent);
  /** What the visitor saw when he asked for the others, until they are there. */
  private readonly known = linkedSignal<Level, ReadonlySet<string> | null>({
    source: this.level,
    computation: () => null,
  });
  /** The visitor has asked for all the events of this season: until he chooses another level. */
  private readonly isUnfolded = linkedSignal({
    source: this.level,
    computation: () => false,
  });
  private readonly wantsAll = computed(
    () => this.level() === 'tout' || this.isUnfolded(),
  );

  private readonly timeline = rxResource({
    params: () =>
      this.wantsAll() && this.isNear() ? this.season().slug : undefined,
    stream: ({ params: slug }) =>
      this.recent.get(`timeline/${slug}`, () =>
        this.archive.getSeasonTimeline(slug),
      ),
  });
  /** Without them, the main events stay: reading the value of a failed request would throw. */
  private readonly all = computed(() =>
    this.wantsAll() && this.timeline.hasValue()
      ? this.timeline.value().events
      : null,
  );

  readonly events = computed(() =>
    undatedLast(
      (this.all() ?? this.mainEvents()).filter((event) =>
        isChosen(event, this.isUnfolded() ? 'tout' : this.level(), this.kind()),
      ),
    ),
  );
  readonly status = computed(() => {
    if (this.timeline.isLoading()) {
      return 'loading';
    }
    return this.timeline.error() ? 'failed' : null;
  });
  /** Once all its events are there: none is of the kind that the visitor wants. */
  readonly isEmpty = computed(
    () => this.all() !== null && this.events().length === 0,
  );
  /** Nobody knows yet whether it has some: its events come when the visitor gets near them. */
  protected readonly isUnknown = computed(
    () => this.all() === null && this.events().length === 0,
  );
  /** How many the visitor can still ask for. Unknown for a single kind, until they are all there. */
  readonly missing = computed(() =>
    this.all() || this.level() === 'tout' || this.kind()
      ? 0
      : this.season().eventCount - this.events().length,
  );

  protected readonly missingTitle = computed(() =>
    this.missing() === 1
      ? 'Voir l’autre événement'
      : `Voir les ${this.missing()} autres événements`,
  );

  readonly cover = computed(() => {
    const { id, image } = this.season();
    return image && [coverMedia(id, image)];
  });
  readonly color = computed(
    () => SEASON_COLORS[this.season().id as PlaceSeason],
  );
  readonly path = computed(() => fichePath('season', this.season().slug));
  readonly dates = computed(() => seasonDates(this.season()));
  readonly figures = computed(() => seasonFigures(this.season()));
  readonly silence = computed(() =>
    silenceBefore(this.season(), this.previous()),
  );

  protected readonly ofWorld = ofWorld;
  protected readonly typeset = typeset;

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() =>
      destroyRef.onDestroy(onceNear(element, () => this.isNear.set(true))),
    );
    effect(() => this.emptyChange.emit(this.isEmpty()));
    afterRenderEffect(() => {
      const known = this.known();
      if (known && this.all()) {
        this.line().goToFirstNew(known);
        this.known.set(null);
      }
    });
  }

  /**
   * The link leads to the page of the season, for those who have no JavaScript or want another tab. Not a
   * routerLink, that would follow it here too.
   */
  protected unfold(event: MouseEvent) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) {
      return;
    }
    event.preventDefault();
    this.known.set(new Set(this.events().map(({ id }) => id)));
    this.isUnfolded.set(true);
    // A visitor who gets there has no need to come near
    this.isNear.set(true);
  }

  protected retry() {
    this.timeline.reload();
  }
}
