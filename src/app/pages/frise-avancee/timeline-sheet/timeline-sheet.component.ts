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
import { map, Observable } from 'rxjs';
import {
  ArchivePubliqueService,
  PlaceSeason,
  TimelineSeason,
} from '../../../apis/archive-api';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { GalleryComponent } from '../../../archive/components/gallery/gallery.component';
import { InfoboxComponent } from '../../../archive/components/infobox/infobox.component';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { RichTextComponent } from '../../../archive/components/rich-text/rich-text.component';
import { ficheDate } from '../../../archive/dates';
import { fichePath } from '../../../archive/fiche-path';
import { counted, typeset } from '../../../archive/french-text';
import { RecentViews } from '../../../archive/recent-views.service';
import { sizeOf } from '../../../archive/screen-pictures';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { SeasonPages } from '../../../archive/season-pages.service';
import { SeasonMapComponent } from '../../saison/season-map/season-map.component';
import { LinkTable } from '../timeline-choice';
import { DatedEvent } from '../timeline-layout';
import { LinkedListComponent } from './linked-list/linked-list.component';
import {
  eventDetails,
  groupDetails,
  placeDetails,
  playerDetails,
  seasonDetails,
  SheetDetails,
} from './sheet-details';
import {
  eventsOf,
  headOf,
  SheetSubject,
  subjectAt,
  subjectId,
} from './sheet-subject';

/** The paragraphs of a story before « Lire la suite ». */
const FIRST_PARAGRAPHS = 3;
/** « Ouvrir la fiche » has the others. */
const MAX_PICTURES = 12;

interface Address {
  type: SheetSubject['type'];
  slug: string;
}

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
    InfoboxComponent,
    LinkedListComponent,
    NgTemplateOutlet,
    PlayerHeadComponent,
    RichTextComponent,
    RouterLink,
    SeasonMapComponent,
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
  private readonly seasonPages = inject(SeasonPages);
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
  /** The great moments that the archive chose for a season. */
  protected readonly highlights = computed(() =>
    this.rowsOf(this.details()?.highlights ?? []),
  );
  protected readonly list = computed(() => {
    const told = this.details()?.highlights ?? [];
    return this.linked()
      .filter(({ event }) => !told.includes(event.id))
      .map(toRow);
  });
  protected readonly listTitle = computed(() => {
    if (this.subject().type !== 'season') {
      return 'Ses événements';
    }
    return this.highlights().length > 0
      ? 'Ses autres grands moments'
      : 'Ses grands moments';
  });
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

  // ---------- what the fiche itself adds ----------
  /** The same one as long as the fiche is: the events that arrive do not ask for it again. */
  private readonly address = computed(() => addressOf(this.subject()), {
    equal: (one, other) => one.type === other.type && one.slug === other.slug,
  });
  private readonly page = rxResource({
    params: () => this.address(),
    stream: ({ params }) => this.load(params),
  });
  protected readonly status = computed(() => {
    if (this.page.isLoading()) {
      return 'loading';
    }
    return this.page.error() ? 'failed' : null;
  });
  protected readonly details = computed(() =>
    this.page.hasValue() ? this.page.value() : null,
  );
  protected readonly summary = computed(
    () => this.details()?.summary ?? this.head().summary,
  );
  /** The large picture at the top. A strip or one of a screen stays in the gallery. */
  protected readonly opening = computed(() => {
    const media = this.details()?.media ?? [];
    const known = this.head().thumb;
    if (known) {
      return media.some(
        (item) => item.thumb === known && sizeOf(item) !== 'large',
      )
        ? null
        : known;
    }
    // A photo of real life stays in the gallery
    const best = media.find(
      (item) =>
        item.kind === 'image' && !item.sensitive && sizeOf(item) === 'large',
    );
    return best?.thumb ?? null;
  });
  /** The gallery: without the picture that the sheet opens on, when it is the only one. */
  protected readonly gallery = computed(() => {
    const { media = [], mediaCount = 0 } = this.details() ?? {};
    return media.length > (this.opening() ? 1 : 0)
      ? {
          media: media.slice(0, MAX_PICTURES),
          total: mediaCount > MAX_PICTURES ? mediaCount : 0,
        }
      : null;
  });
  /** Another story on the same subject, that the timeline knows. */
  protected readonly thread = computed(() =>
    this.rowsOf(this.details()?.subjects ?? []),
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

  private rowsOf(ids: readonly string[]) {
    return ids.flatMap((id) => {
      const dated = this.events().find(({ event }) => event.id === id);
      return dated ? [toRow(dated)] : [];
    });
  }

  /** Under the keys of the pages: « Ouvrir la fiche » then finds its view at once. */
  private load({ type, slug }: Address): Observable<SheetDetails> {
    const { archive, recent } = this;
    const view = <View>(ask: () => Observable<View>) =>
      recent.get(`${type}/${slug}`, ask);
    switch (type) {
      case 'event':
        return view(() => archive.getEventPage(slug)).pipe(map(eventDetails));
      case 'season':
        return this.seasonPages.load(slug).pipe(map(seasonDetails));
      case 'group':
        return view(() => archive.getGroupPage(slug)).pipe(map(groupDetails));
      case 'player':
        return view(() => archive.getPlayerPage(slug)).pipe(map(playerDetails));
      case 'place':
        return view(() => archive.getPlacePage(slug)).pipe(map(placeDetails));
    }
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

function addressOf(subject: SheetSubject): Address {
  switch (subject.type) {
    case 'event':
      return { type: subject.type, slug: subject.dated.event.slug };
    case 'season':
      return { type: subject.type, slug: subject.season.slug };
    default:
      return { type: subject.type, slug: subject.fiche.slug };
  }
}

function toRow({ event }: DatedEvent) {
  return {
    event,
    date: ficheDate(event),
    color: SEASON_COLORS[event.season as PlaceSeason],
    path: fichePath('event', event.slug),
  };
}
