import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  ArchivePubliqueService,
  EventPage,
  PlaceSeason,
  TimelineSeason,
} from '../../../apis/archive-api';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import {
  GalleryComponent,
  galleryMedia,
} from '../../../archive/components/gallery/gallery.component';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { RichTextComponent } from '../../../archive/components/rich-text/rich-text.component';
import { ficheDate } from '../../../archive/dates';
import { fichePath } from '../../../archive/fiche-path';
import { counted, typeset } from '../../../archive/french-text';
import { placeType } from '../../../archive/labels';
import { RecentViews } from '../../../archive/recent-views.service';
import { refsOf, refTable } from '../../../archive/refs';
import { isFromScreen } from '../../../archive/screen-pictures';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { otherPlayersOf, playersOf } from '../../evenement/event-view';
import { LinkTable } from '../timeline-choice';
import { DatedEvent } from '../timeline-layout';
import {
  eventsOf,
  headOf,
  SheetSubject,
  subjectAt,
  subjectId,
} from './sheet-subject';

/** The paragraphs of a story before « Lire la suite ». */
const FIRST_PARAGRAPHS = 3;

/**
 * Beside the time: the fiche that the visitor has chosen, without leaving the page. The links to what the
 * timeline knows open here too; only « Ouvrir la fiche » leads elsewhere.
 */
@Component({
  selector: 'app-timeline-sheet',
  imports: [
    ArchiveImageComponent,
    BadgeComponent,
    GalleryComponent,
    NgTemplateOutlet,
    PlayerHeadComponent,
    RichTextComponent,
    RouterLink,
  ],
  templateUrl: './timeline-sheet.component.html',
  styleUrl: './timeline-sheet.component.scss',
  host: { '[style.--season-color]': 'head().color' },
})
export class TimelineSheetComponent {
  readonly subject = input.required<SheetSubject>();
  /** All those that are known, by time. */
  readonly events = input.required<readonly DatedEvent[]>();
  readonly seasons = input.required<readonly TimelineSeason[]>();
  readonly table = input<LinkTable | null>(null);
  /** The time only shows what is linked to it. */
  readonly isAlone = input(false);

  readonly picked = output<SheetSubject>();
  readonly closed = output<void>();
  readonly aloneToggled = output<void>();
  /** The event before (-1) or after (1) this one. */
  readonly stepped = output<-1 | 1>();

  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);
  private readonly scroller =
    viewChild.required<ElementRef<HTMLElement>>('scroller');
  private readonly heading =
    viewChild.required<ElementRef<HTMLElement>>('heading');

  private readonly linked = computed(() =>
    eventsOf(this.subject(), this.events(), this.table()),
  );
  protected readonly head = computed(() =>
    headOf(
      this.subject(),
      this.linked().length,
      (id) =>
        this.seasons().find((season) => season.id === id)?.shortName ?? '',
    ),
  );
  protected readonly player = computed(() => {
    const subject = this.subject();
    return subject.type === 'player' ? subject.fiche : null;
  });
  protected readonly tone = computed(() => {
    const { type } = this.subject();
    return type === 'season' ? 'neutral' : type;
  });
  protected readonly list = computed(() =>
    this.linked().map(({ event }) => ({
      event,
      date: ficheDate(event),
      color: SEASON_COLORS[event.season as PlaceSeason],
      path: fichePath('event', event.slug),
    })),
  );
  protected readonly listTitle = computed(() =>
    this.subject().type === 'season' ? 'Ses grands moments' : 'Ses événements',
  );
  /** How many of its events each season has. */
  protected readonly presence = computed(() => {
    if (this.subject().type === 'season') {
      return [];
    }
    const counts = this.seasons().map(({ id, shortName }) => ({
      id,
      name: shortName,
      color: SEASON_COLORS[id as PlaceSeason],
      count: this.linked().filter(({ event }) => event.season === id).length,
    }));
    const most = Math.max(...counts.map(({ count }) => count));
    return most === 0
      ? []
      : counts.map((one) => ({
          ...one,
          part: (100 * one.count) / most,
          label: `${one.name} : ${counted(one.count, 'événement')}`,
        }));
  });

  // ---------- what the fiche of an event adds ----------
  private readonly page = rxResource({
    params: () => {
      const subject = this.subject();
      return subject.type === 'event' ? subject.dated.event.slug : undefined;
    },
    stream: ({ params: slug }) =>
      this.recent.get(`event/${slug}`, () => this.archive.getEventPage(slug)),
  });
  protected readonly status = computed(() => {
    if (this.page.isLoading()) {
      return 'loading';
    }
    return this.page.error() ? 'failed' : null;
  });
  protected readonly details = computed(() =>
    this.page.hasValue() ? detailsOf(this.page.value()) : null,
  );
  /** The large picture at the top. One of a screen stays small, among those of the gallery. */
  protected readonly opening = computed(() => {
    const { thumb } = this.head();
    const media = this.details()?.media ?? [];
    return media.some((item) => item.thumb === thumb && isFromScreen(item))
      ? null
      : thumb;
  });
  /** Another story on the same subject, that the timeline knows. */
  protected readonly thread = computed(() =>
    (this.details()?.subjects ?? []).flatMap((id) => {
      const dated = this.events().find(({ event }) => event.id === id);
      return dated
        ? [
            {
              event: dated.event,
              date: ficheDate(dated.event),
              color: SEASON_COLORS[dated.event.season as PlaceSeason],
              path: fichePath('event', dated.event.slug),
            },
          ]
        : [];
    }),
  );

  protected readonly firstParagraphs = FIRST_PARAGRAPHS;
  protected readonly typeset = typeset;

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Before the links of the router hear it: they would leave the page
    const listener = (event: MouseEvent) => this.intercept(event);
    element.addEventListener('click', listener, { capture: true });
    inject(DestroyRef).onDestroy(() =>
      element.removeEventListener('click', listener, { capture: true }),
    );
    // Another fiche: from its top
    const id = computed(() => subjectId(this.subject()));
    effect(() => {
      id();
      untracked(() => (this.scroller().nativeElement.scrollTop = 0));
    });
  }

  /** For the keyboard, once the sheet has opened. */
  focus() {
    this.heading().nativeElement.focus({ preventScroll: true });
  }

  protected retry() {
    this.page.reload();
  }

  /** The next story of the same subject, as one pulls a thread. */
  protected followThread() {
    const [next] = this.thread();
    this.pick(next.path);
  }

  private intercept(event: MouseEvent) {
    const link = (event.target as Element).closest<HTMLAnchorElement>(
      'a[href]',
    );
    if (
      !link ||
      link.classList.contains('leave') ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }
    if (this.pick(link.getAttribute('href')!)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  private pick(path: string): boolean {
    const subject = subjectAt(
      path,
      this.events(),
      this.seasons(),
      this.table(),
    );
    if (subject) {
      this.picked.emit(subject);
    }
    return subject !== null;
  }
}

function detailsOf(view: EventPage) {
  const { event } = view;
  const refs = refTable(view.refs);
  return {
    refs,
    // Without a story, the summary above says it all
    story: event.story,
    players: playersOf(view, refs),
    others: otherPlayersOf(event),
    groups: refsOf(event.groups, refs),
    places: refsOf(event.places, refs).map((fiche) => ({
      fiche,
      path: fichePath('place', fiche.slug),
      detail: placeType(fiche.kind).label,
    })),
    media: galleryMedia(view.media),
    subjects: [
      ...new Set([
        ...(event.detailOf ? [event.detailOf] : []),
        ...event.details,
        ...event.related,
      ]),
    ],
  };
}
