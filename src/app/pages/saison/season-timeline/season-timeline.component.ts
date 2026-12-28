import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ArchivePubliqueService, EventCard } from '../../../apis/archive-api';
import { ActiveMonth } from '../../../archive/components/activity-chart/activity';
import { ActivityChartComponent } from '../../../archive/components/activity-chart/activity-chart.component';
import { TimelineComponent } from '../../../archive/components/timeline/timeline.component';
import { fichePath } from '../../../archive/fiche-path';
import { typeset } from '../../../archive/french-text';
import { isShownAt, Level } from '../../../archive/level';
import { RecentViews } from '../../../archive/recent-views.service';

/**
 * The story of a season along the same line as the whole timeline: the pulse of its months, then its events,
 * month after month. Those that it does not show at first are named in a closed list, for the search engines
 * and for those who have no JavaScript; opening it puts them on the line.
 */
@Component({
  selector: 'app-season-timeline',
  imports: [ActivityChartComponent, RouterLink, TimelineComponent],
  templateUrl: './season-timeline.component.html',
  styleUrl: './season-timeline.component.scss',
})
export class SeasonTimelineComponent {
  readonly slug = input.required<string>();
  /** All of them, in the order to show them. */
  readonly events = input.required<readonly EventCard[]>();
  /** Empty: too few of them for a chart. */
  readonly months = input.required<readonly ActiveMonth[]>();
  readonly level = model.required<Level>();
  /** The id of the only month to show, whatever the level of its events. */
  readonly month = model.required<string | null>();
  /** How many it shows at first, whatever the level. */
  readonly max = input(Infinity);

  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);
  private readonly injector = inject(Injector);

  /** The visitor has opened the list of the others. Another season starts again closed. */
  private readonly isUnfolded = linkedSignal({
    source: this.slug,
    computation: () => false,
  });

  private readonly isWhole = computed(
    () => this.isUnfolded() || this.max() === Infinity,
  );

  private readonly chosen = computed(() => {
    const month = this.months().find(({ id }) => id === this.month());
    return (
      month?.events ??
      this.events()
        .filter((event) => isShownAt(this.level(), event))
        .slice(0, this.isWhole() ? Infinity : this.max())
    );
  });

  /**
   * The page of the server only holds the summaries of the main events: see light-view.ts. The others
   * come once the visitor wants more than what the page opens on, and so never on the server.
   */
  private readonly whole = rxResource({
    params: () =>
      this.month() || (this.level() === 'tout' && this.isWhole())
        ? this.slug()
        : undefined,
    stream: ({ params: slug }) =>
      this.recent.get(`timeline/${slug}`, () =>
        this.archive.getSeasonTimeline(slug),
      ),
  });
  readonly shown = computed(() => {
    if (!this.whole.hasValue()) {
      return this.chosen();
    }
    const summaries = new Map(
      this.whole.value().events.map(({ id, summary }) => [id, summary]),
    );
    return this.chosen().map((event) => ({
      ...event,
      summary: event.summary ?? summaries.get(event.id) ?? null,
    }));
  });

  readonly others = computed(() => {
    const chosen = new Set(this.chosen());
    return this.month()
      ? []
      : this.events().filter((event) => !chosen.has(event));
  });
  readonly othersTitle = computed(() =>
    this.others().length === 1
      ? 'Voir l’autre événement'
      : `Voir les ${this.others().length} autres événements`,
  );

  private readonly line = viewChild.required(TimelineComponent);
  private readonly details =
    viewChild<ElementRef<HTMLDetailsElement>>('details');

  constructor() {
    // The visitor may have opened it before the page was alive
    afterRenderEffect(() => {
      if (this.details()?.nativeElement.open) {
        this.unfold();
      }
    });
  }

  /** The events of the list go to their places on the line. */
  protected unfold() {
    const known = new Set(this.chosen().map(({ id }) => id));
    this.isUnfolded.set(true);
    this.level.set('tout');
    afterNextRender(() => this.line().goToFirstNew(known), {
      injector: this.injector,
    });
  }

  protected pathOf(event: EventCard): string {
    return fichePath('event', event.slug);
  }

  protected readonly typeset = typeset;
}
