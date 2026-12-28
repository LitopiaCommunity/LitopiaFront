import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Confidence, PlayerLinkType } from '../../../apis/archive-api';
import { fichePath } from '../../fiche-path';
import { counted } from '../../french-text';
import { PLAYER_LINKS, PLAYER_TIES } from '../../labels';
import { Motion } from '../../../motion/motion.service';
import { PixelIconComponent } from '../../../pixel/pixel-icon.component';
import { FichePreviewDirective } from '../fiche-preview/fiche-preview.directive';
import { PlayerHeadComponent } from '../player-head/player-head.component';
import {
  closestFirst,
  doubtOf,
  matches,
  RelatedPlayer,
  RelationFilter,
  Relations,
  seasonsOf,
  TIE_TYPES,
  tieMatches,
  tiesByType,
  tieSentence,
  TypedTies,
} from './relations';
import { MAX_NARROW, narrowBox, wideBox } from './star-boxes';
import { StarEntranceDirective } from './star-entrance.directive';
import { StarBox, starLayout, StarNode } from './star-layout';
import { TieIconComponent } from './tie-icon.component';
import { TieNotesComponent } from './tie-notes.component';

/** From this number of people, a season says something that the whole star does not. */
const SEASONS_FROM = 6;
/** In pixels, between the lines of two links of the same person. */
const LINE_GAP = 5;
/** In pixels, between a touched head and the note that would cover it. */
const NOTE_GAP = 12;

/** One line by type of link between the player and someone. */
interface StarLine extends TypedTies {
  person: string;
  /** Of an SVG path, so that the styles can move it with its head. */
  path: string;
}

/** A season of the links, and how many people it has. */
interface SeasonChoice {
  id: string;
  name: string;
  count: number;
}

/** The star in one of its two shapes. */
interface Star {
  viewBox: string;
  height: number;
  maxWidth: number;
  maxLabel: number;
  /** From 1000 px. */
  roomyLabel: number;
  nodes: ReadonlyMap<string, StarNode>;
  lines: readonly StarLine[];
}

/**
 * A player in the middle of those he is linked to: a sector by type of link, the closest ones inside when
 * they are many. The heads are links, only the lines are drawn. The server writes the two shapes of the
 * star, for a wide and for a narrow page, and the styles choose: nothing is measured, nothing jumps.
 */
@Component({
  selector: 'app-star-graph',
  imports: [
    FichePreviewDirective,
    PixelIconComponent,
    PlayerHeadComponent,
    RouterLink,
    StarEntranceDirective,
    TieIconComponent,
    TieNotesComponent,
  ],
  templateUrl: './star-graph.component.html',
  styleUrl: './star-graph.component.scss',
})
export class StarGraphComponent {
  readonly relations = input.required<Relations>();
  /** The visitor wants to read about those that a narrow star leaves out. */
  readonly showAll = output<void>();

  protected readonly people = computed(() => this.relations().people);

  /** One at a time: together, a type and a season would often leave nobody. */
  protected readonly filter = linkedSignal<Relations, RelationFilter | null>({
    source: this.relations,
    computation: () => null,
  });
  /** Under the mouse, or at the keyboard. */
  protected readonly pointed = signal<string | null>(null);
  /** Under a finger: the first touch tells what links them, the second one follows the link. */
  protected readonly touched = linkedSignal<unknown, string | null>({
    source: () => [this.relations(), this.filter()],
    computation: () => null,
  });
  protected readonly active = computed(() => this.pointed() ?? this.touched());
  protected readonly touchedPerson = computed(() =>
    this.people().find(({ player }) => player.id === this.touched()),
  );

  protected readonly types = computed(() =>
    TIE_TYPES.map((type) => {
      const { length: count } = this.people().filter((person) =>
        matches(person, { type }),
      );
      const label = (count < 2 ? PLAYER_TIES : PLAYER_LINKS)[type];
      return { type, label, count };
    }).filter(({ count }) => count > 0),
  );
  protected readonly seasons = computed<SeasonChoice[]>(() => {
    const people = this.people();
    const seasons = seasonsOf(people);
    if (people.length < SEASONS_FROM || seasons.length < 2) {
      return [];
    }
    const names = new Map(
      people.flatMap(({ ties }) =>
        ties.flatMap((tie) =>
          tie.seasonIds.map((id, index) => [id, tie.seasonNames[index]]),
        ),
      ),
    );
    return seasons.map((season) => ({
      id: season,
      name: names.get(season) ?? season,
      count: people.filter((person) => matches(person, { season })).length,
    }));
  });
  /** What the dashes and the dots of the lines mean, if there are any. */
  protected readonly doubts = computed(() =>
    (['probable', 'approx'] satisfies Confidence[])
      .filter((level) =>
        this.wide().lines.some(({ confidence }) => confidence === level),
      )
      .map((confidence) => ({ confidence, label: doubtOf(confidence) })),
  );

  /** Else the size of the heads tells the seasons. */
  protected readonly countsEvents = computed(() =>
    this.people().some(({ sharedEvents }) => sharedEvents !== null),
  );

  protected readonly wide = computed(() => this.starOf(this.people(), wideBox));
  /** Those that the filter keeps come first: on a phone too, it shows them. */
  protected readonly narrow = computed(() => {
    const filter = this.filter();
    const people = this.people();
    const kept = new Set(
      [...people]
        .sort(
          (a, b) =>
            Number(matches(b, filter)) - Number(matches(a, filter)) ||
            closestFirst(a, b),
        )
        .slice(0, MAX_NARROW),
    );
    return this.starOf(
      people.filter((person) => kept.has(person)),
      narrowBox,
    );
  });
  protected readonly leftOut = computed(
    () => this.people().length - this.narrow().nodes.size,
  );
  protected readonly nodes = computed(() =>
    this.people().map((person) => {
      const wide = this.wide().nodes.get(person.player.id)!;
      const narrow = this.narrow().nodes.get(person.player.id);
      return {
        person,
        path: this.pathOf(person),
        sentence: tieSentence(person),
        ties: tiesByType(person),
        style: {
          '--type': `var(--litopia-tie-${person.type})`,
          ...placeOf('wide', wide),
          ...(narrow && placeOf('narrow', narrow)),
        },
        wide,
        narrow,
      };
    }),
  );

  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly note = viewChild.required<ElementRef<HTMLElement>>('note');
  private readonly motion = inject(Motion);
  /** The next click comes from a finger. */
  private isTouch = false;

  constructor() {
    afterNextRender(() => {
      // Before the link itself hears the click
      this.list().nativeElement.addEventListener(
        'click',
        (event) => this.onClick(event),
        { capture: true },
      );
    });
    afterRenderEffect({
      earlyRead: () => (this.touched() ? this.hiddenByNote() : 0),
      write: (hidden) => {
        if (hidden() > 0) {
          const behavior = this.motion.isAllowed() ? 'smooth' : 'instant';
          window.scrollBy({ top: hidden(), behavior });
        }
      },
    });
  }

  protected toggleType(type: PlayerLinkType) {
    this.filter.set(this.filter()?.type === type ? null : { type });
  }

  /** Empty: all of them. */
  protected chooseSeason(season: string) {
    this.filter.set(season ? { season } : null);
  }

  protected pathOf({ player }: RelatedPlayer): string {
    return fichePath('player', player.slug);
  }

  protected isFaded(person: RelatedPlayer): boolean {
    return !matches(person, this.filter());
  }

  protected isLineFaded({ person, ties }: StarLine): boolean {
    const active = this.active();
    return active
      ? person !== active
      : !ties.some((tie) => tieMatches(tie, this.filter()));
  }

  /** Not every browser says, in a click, that it comes from a finger. */
  protected onPointerDown({ pointerType }: PointerEvent) {
    this.isTouch = pointerType === 'touch';
  }

  private onClick(event: MouseEvent) {
    const id = (event.target as Element).closest('li')?.dataset['person'];
    // Without `detail`, the click comes from a keyboard: some tablets have one
    const isTouch = this.isTouch && event.detail > 0;
    this.isTouch = false;
    if (isTouch && id && id !== this.touched()) {
      event.preventDefault();
      event.stopPropagation();
      this.touched.set(id);
    }
  }

  /** The note stays at the bottom of the window: how far to scroll for the touched head to leave it. */
  private hiddenByNote(): number {
    const head = this.list().nativeElement.querySelector('li.active');
    const note = this.note().nativeElement.firstElementChild;
    return head && note
      ? head.getBoundingClientRect().bottom +
          NOTE_GAP -
          note.getBoundingClientRect().top
      : 0;
  }

  private starOf(
    people: readonly RelatedPlayer[],
    boxOf: (count: number, name: string) => StarBox,
  ): Star {
    const box = boxOf(people.length, this.relations().player.name);
    const nodes = starLayout(
      people.map(({ player, type, closeness }) => ({
        id: player.id,
        name: player.name,
        type,
        closeness,
      })),
      TIE_TYPES,
      box,
    );
    const nodeOf = new Map(nodes.map((node) => [node.id, node]));
    const [width] = box.widths;
    return {
      viewBox: `0 0 ${width} ${box.height}`,
      height: box.height,
      maxWidth: Math.max(...box.widths),
      maxLabel: box.maxLabel,
      roomyLabel: box.roomyLabel ?? box.maxLabel,
      nodes: nodeOf,
      lines: people.flatMap((person) =>
        linesTo(person, nodeOf.get(person.player.id)!, width, box.height),
      ),
    };
  }

  protected readonly counted = counted;
}

/** Side by side, from the middle of the star to the middle of a head. */
function linesTo(
  person: RelatedPlayer,
  node: StarNode,
  width: number,
  height: number,
): StarLine[] {
  const middleX = width / 2;
  const middleY = height / 2;
  const x = (node.x / 100) * width;
  const y = (node.y / 100) * height;
  const length = Math.hypot(x - middleX, y - middleY);
  const byType = tiesByType(person);
  return byType.map((ties, index) => {
    const shift = (index - (byType.length - 1) / 2) * LINE_GAP;
    const shiftX = (-(y - middleY) / length) * shift;
    const shiftY = ((x - middleX) / length) * shift;
    const point = (fromX: number, fromY: number) =>
      `${Math.round(fromX + shiftX)} ${Math.round(fromY + shiftY)}`;
    return {
      ...ties,
      person: person.player.id,
      path: `M${point(middleX, middleY)}L${point(x, y)}`,
    };
  });
}

/** The styles take one place or the other. */
function placeOf(shape: 'wide' | 'narrow', { x, y, size }: StarNode) {
  return {
    [`--${shape}-x`]: `${x}%`,
    [`--${shape}-y`]: `${y}%`,
    [`--${shape}-size`]: `${size}px`,
  };
}
