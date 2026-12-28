import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subscription } from 'rxjs';
import { EventCard, GroupTie, SeasonId } from '../../../apis/archive-api';
import { NamedGroup } from '../../factions/factions-view';
import { pairOf } from '../../factions/group-ties';
import { counted, typeset } from '../../french-text';
import { eventRef } from '../../refs';
import { SeasonCard } from '../../season-cards.service';
import { SEASON_COLORS } from '../../season-colors';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';
import { TypeFilterComponent } from '../type-filter/type-filter.component';
import { NARROW, WEB, WIDE } from './geometry';
import {
  linkedCount,
  linkedGroups,
  neighbourhood,
  NetworkGroup,
  tiesBetween,
  tieSeasons,
  TieSentence,
  tieSentences,
  tiesOfSeason,
  touches,
  WholeNetwork,
} from './network';
import { NetworkLayout, starLayout, webLayout } from './network-layout';
import { tieName, tieRank } from './tie-words';

/** Around the group of the page, or all the groups. */
type Mode = 'neighbours' | 'whole';

/** What the visitor points at: a group, or what links two of them. */
type Pointed = { group: string } | { pair: string };

/** Under the drawing, there is room for these. The list below has them all. */
const MAX_SENTENCES = 3;
/** In the list, for each neighbour. */
const MAX_EVENTS = 3;

/**
 * The alliances of a group: it is in the middle, its allies, its rivals and its branches around it, with
 * the events they share on the lines. Or all the groups that are linked, without a `centre` or when the
 * visitor asks for them. Everything is drawn by the server, once for phones and once for wider screens;
 * the same ties are in a list under it.
 */
@Component({
  selector: 'app-group-network',
  imports: [FicheLinkComponent, NgTemplateOutlet, TypeFilterComponent],
  templateUrl: './group-network.component.html',
  styleUrl: './group-network.component.scss',
  host: { '(click)': 'pin($event)' },
})
export class GroupNetworkComponent {
  /** The id of the group in the middle. Null: all the groups, without any choice. */
  readonly centre = input<string | null>(null);
  /** At least those that the ties name, and the one in the middle. */
  readonly groups = input.required<readonly NamedGroup[]>();
  readonly ties = input.required<readonly GroupTie[]>();
  /** The events of the group in the middle: the ties only give the ids of those it shares. */
  readonly events = input<readonly EventCard[]>([]);
  /** All the seasons, in their order. */
  readonly seasons = input.required<readonly SeasonCard[]>();
  /** Where to find all the groups, when the visitor asks for them. Without it, there is no choice. */
  readonly loadWhole = input<(() => Observable<WholeNetwork>) | null>(null);

  // The page of another group starts again around it
  readonly mode = linkedSignal<Mode>(() =>
    this.centre() ? 'neighbours' : 'whole',
  );
  readonly season = linkedSignal<string | null, SeasonId | null>({
    source: this.centre,
    computation: () => null,
  });
  readonly pointed = linkedSignal<unknown, Pointed | null>({
    source: () => [this.centre(), this.mode(), this.season()],
    computation: () => null,
  });
  /** Once a line has been touched, what it tells stays in sight, wherever the drawing is. */
  readonly isPinned = linkedSignal<unknown, boolean>({
    source: () => [this.centre(), this.mode(), this.season()],
    computation: () => false,
  });
  private readonly whole = signal<WholeNetwork | null>(null);
  /** Once the visitor has chosen something: the groups then glide to their new places. */
  readonly isGliding = signal(false);
  /** The page of another group neither waits for the answer nor tells that it failed. */
  readonly loading = linkedSignal<string | null, 'no' | 'pending' | 'failed'>({
    source: this.centre,
    computation: () => 'no',
  });

  private readonly network = computed<WholeNetwork>(() => {
    const given = { groups: this.groups(), ties: this.ties() };
    return this.centre() && this.mode() === 'whole'
      ? (this.whole() ?? given)
      : given;
  });
  /** What the choice of a season is about: around the group, or everywhere. */
  private readonly allTies = computed(() => {
    const centre = this.centre();
    const { ties } = this.network();
    return centre && this.mode() === 'neighbours'
      ? ties.filter((tie) => touches(tie, centre))
      : ties;
  });
  readonly seasonChoices = computed(() =>
    tieSeasons(this.allTies(), this.seasons(), this.centre()),
  );
  readonly linkedCount = computed(() =>
    linkedCount(this.allTies(), this.centre()),
  );

  readonly drawn = computed(() => {
    const centre = this.centre();
    const network = {
      groups: this.network().groups,
      ties: tiesOfSeason(this.allTies(), this.season()),
    };
    const isStar = !!centre && this.mode() === 'neighbours';
    const groups = isStar
      ? neighbourhood(centre, network, this.events(), this.season())
      : linkedGroups(centre, network);
    const ties = tiesBetween(groups, network.ties);
    if (ties.length === 0) {
      return null;
    }
    const named = groups.map(({ group, name, detail }) => ({
      id: group.id,
      name,
      detail,
    }));
    const [narrow, wide] = isStar
      ? [NARROW, WIDE].map((format) =>
          starLayout(
            named,
            ties,
            groups.map(({ events }) => events.length),
            format,
          ),
        )
      : Array<NetworkLayout>(2).fill(webLayout(named, ties));
    return {
      /** Under this width, names would overlap. */
      minWidth: (isStar ? NARROW : WEB).width,
      /** On a phone, it is wider than the screen. */
      canSlide: !isStar,
      narrow,
      wide,
      groups: groups.map((one, index) => ({
        ...one,
        isCentre: one.group.id === centre,
        narrow: narrow.groups[index],
        wide: wide.groups[index],
      })),
      lines: ties.map((tie, index) => ({
        tie,
        pair: pairOf(tie),
        /** Another drawing has new lines. */
        key: `${this.mode()} ${this.season()} ${pairOf(tie)} ${tie.type}`,
        /** Among all the groups, those of the one of the page are put forward. */
        isBehind: !isStar && !!centre && !touches(tie, centre),
        narrow: narrow.lines[index],
        wide: wide.lines[index],
      })),
      events: groups.flatMap(({ events, group }, index) => {
        // The same events in both sizes, even if one has more room
        const places = [narrow, wide].map(({ dots }) => dots[index] ?? []);
        const count = Math.min(...places.map(({ length }) => length));
        return events.slice(0, count).map((event, rank) => ({
          key: `${group.id} ${event.id}`,
          fiche: eventRef(event),
          color: SEASON_COLORS[event.season],
          narrow: places[0][rank],
          wide: places[1][rank],
        }));
      }),
      sentences: tieSentences(ties, groups, this.seasons(), centre),
      neighbours: groups.filter(({ events }) => events.length > 0),
      legend: [...new Set(ties.map(({ type }) => type))]
        .sort((a, b) => tieRank(a) - tieRank(b))
        .map((type) => ({ type, name: tieName(type) })),
    };
  });

  /** What there is to read about what the visitor points at; at first, about the closest groups. */
  readonly story = computed(() => {
    const drawn = this.drawn();
    if (!drawn) {
      return null;
    }
    const pointed =
      this.pointed() ??
      firstPair(drawn.sentences, drawn.neighbours, this.centre());
    const sentences = drawn.sentences.filter(({ tie }) =>
      isPointed(tie, pointed),
    );
    const neighbour = drawn.neighbours.find(({ group }) =>
      'group' in pointed
        ? group.id === pointed.group
        : sentences.some(({ tie }) => touches(tie, group.id)),
    );
    return {
      sentences: sentences
        .slice(0, MAX_SENTENCES)
        // Between two groups, there is room for both versions
        .map((sentence) => ({
          ...sentence,
          notes:
            sentences.length > 1 ? sentence.notes.slice(0, 1) : sentence.notes,
        })),
      others: Math.max(0, sentences.length - MAX_SENTENCES),
      common: neighbour
        ? counted(
            neighbour.events.length,
            'événement en commun',
            'événements en commun',
          )
        : '',
    };
  });

  protected readonly typeset = typeset;
  protected readonly counted = counted;
  protected readonly eventRef = eventRef;
  protected readonly maxEvents = MAX_EVENTS;
  private request: Subscription | null = null;
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly frame = viewChild<ElementRef<HTMLElement>>('frame');

  protected asFiche({ slug, name }: NamedGroup) {
    return { type: 'group' as const, slug, name };
  }

  protected isFaded(tie: GroupTie): boolean {
    const pointed = this.pointed();
    return !!pointed && !isPointed(tie, pointed);
  }

  protected point({ target }: Event) {
    const element = target instanceof Element ? target : null;
    const group = element?.closest<HTMLElement>('[data-group]')?.dataset;
    const pair = element?.closest<SVGElement>('[data-pair]')?.dataset;
    if (group?.['group']) {
      this.pointed.set({ group: group['group'] });
    } else if (pair?.['pair']) {
      this.pointed.set({ pair: pair['pair'] });
    }
  }

  /** A click, and not the first touch: a finger that only scrolls the page passes over the lines too. */
  protected pin(event: Event) {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('.canvas')) {
      this.point(event);
      this.isPinned.set(!!target.closest('[data-pair]'));
    }
  }

  /** A finger that lifts leaves the drawing too: what it touched stays to be read. */
  protected leave({ pointerType }: PointerEvent) {
    if (pointerType === 'mouse') {
      this.pointed.set(null);
    }
  }

  protected show(mode: Mode) {
    const load = this.loadWhole();
    if (mode === 'neighbours' || this.whole() || !load) {
      this.loading.set('no');
      this.showNow(mode);
      return;
    }
    if (this.loading() === 'pending') {
      return;
    }
    this.loading.set('pending');
    this.request?.unsubscribe();
    this.request = load()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (whole) => {
          // The neighbours are better than an empty drawing
          if (whole.ties.length === 0) {
            this.fail();
            return;
          }
          this.whole.set(whole);
          if (this.loading() === 'pending') {
            this.loading.set('no');
            this.showNow('whole');
          }
        },
        error: () => this.fail(),
      });
  }

  /** Only told to those who still wait. */
  private fail() {
    if (this.loading() === 'pending') {
      this.loading.set('failed');
    }
  }

  protected chooseSeason(season: SeasonId | null) {
    this.isGliding.set(true);
    this.season.set(season);
    afterNextRender(() => this.showCentre(), { injector: this.injector });
  }

  /** When the drawing is wider than the screen. Only the drawing moves, and not the page. */
  private showCentre() {
    const frame = this.frame()?.nativeElement;
    const place = this.drawn()?.groups.find(({ isCentre }) => isCentre)?.wide;
    if (frame && place) {
      frame.scrollLeft =
        (frame.scrollWidth * place.x) / 100 - frame.clientWidth / 2;
    }
  }

  /** The chosen season stays, if there is something to show in it. */
  private showNow(mode: Mode) {
    this.isGliding.set(true);
    this.mode.set(mode);
    if (!this.seasonChoices().some(({ type }) => type === this.season())) {
      this.season.set(null);
    }
    afterNextRender(() => this.showCentre(), { injector: this.injector });
  }
}

/** The group that shares the most events with the one in the middle, or its first tie. */
function firstPair(
  sentences: readonly TieSentence[],
  neighbours: readonly NetworkGroup[],
  centre: string | null,
): Pointed {
  const [closest] = [...neighbours].sort(
    (a, b) => b.events.length - a.events.length,
  );
  if (closest) {
    return { group: closest.group.id };
  }
  const own = sentences.find(({ tie }) => centre && touches(tie, centre));
  return { pair: pairOf((own ?? sentences[0]).tie) };
}

function isPointed(tie: GroupTie, pointed: Pointed): boolean {
  return 'group' in pointed
    ? touches(tie, pointed.group)
    : pairOf(tie) === pointed.pair;
}
