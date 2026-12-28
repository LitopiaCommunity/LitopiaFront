import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { GroupType } from '../../../apis/archive-api';
import { RevealDirective } from '../../../motion/reveal.directive';
import { fichePath } from '../../fiche-path';
import { FactionGroup } from '../../factions/factions-view';
import { counted, typeset } from '../../french-text';
import { groupType } from '../../labels';
import { SeasonCard } from '../../season-cards.service';
import { SEASON_COLORS } from '../../season-colors';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';
import {
  countTypes,
  TypeFilterComponent,
} from '../type-filter/type-filter.component';
import { arcRows, busiestOf, filteredGroups } from './arcs';

/** A block that the mouse is on, and where to write about it. */
interface PointedBlock {
  name: string;
  label: string;
  x: number;
  y: number;
  /** How much of the bubble goes to the left of `x`, in percents: it never goes past the edges. */
  before: number;
}

/**
 * The life of the groups across the seasons: a row per group, a block per season when it lived, stronger
 * when more happened. A dotted line links the blocks of a group that came back. A row leads to its fiche.
 */
@Component({
  selector: 'app-group-arcs',
  imports: [
    FicheLinkComponent,
    RevealDirective,
    RouterLink,
    TypeFilterComponent,
  ],
  templateUrl: './group-arcs.component.html',
  styleUrl: './group-arcs.component.scss',
})
export class GroupArcsComponent {
  readonly groups = input.required<readonly FactionGroup[]>();
  /** All the seasons, in their order: the columns. */
  readonly seasons = input.required<readonly SeasonCard[]>();
  /** Only the groups that lived for several seasons. */
  readonly lasting = model(true);

  /** The groups that the choice of a type is about. */
  private readonly aged = computed(() =>
    filteredGroups(this.groups(), {
      type: null,
      // When none did, there would be nothing left, nor any way to get them back
      lasting: this.lasting() && this.lastingCount() > 0,
    }),
  );
  readonly choices = computed(() =>
    countTypes(
      this.aged().map(({ type }) => type),
      (type) => (type === 'autre' ? 'Autre' : groupType(type).label),
    ),
  );
  /** Null: all the types. The chosen one stays as long as there are groups of this type. */
  readonly type = linkedSignal<{ type: GroupType }[], GroupType | null>({
    source: this.choices,
    computation: (choices, previous) =>
      choices.find(({ type }) => type === previous?.value)?.type ?? null,
  });
  readonly total = computed(() => this.aged().length);
  readonly lastingCount = computed(
    () => filteredGroups(this.groups(), { type: null, lasting: true }).length,
  );

  readonly columns = computed(() =>
    this.seasons().map(({ id, slug, name, label }) => ({
      id,
      name,
      label,
      path: fichePath('season', slug),
      color: SEASON_COLORS[id],
    })),
  );
  private readonly busiest = computed(() => busiestOf(this.groups()));
  readonly rows = computed(() =>
    arcRows(
      filteredGroups(this.aged(), { type: this.type(), lasting: false }),
      this.seasons(),
      this.busiest(),
    ),
  );
  /** Whether the archive says how many events there were. */
  readonly hasCounts = computed(() =>
    this.groups().some(({ seasons }) =>
      seasons.some(({ eventCount }) => eventCount !== null),
    ),
  );
  readonly pointed = signal<PointedBlock | null>(null);

  protected readonly typeset = typeset;
  protected readonly counted = counted;
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const destroyRef = inject(DestroyRef);
    // Not in the template: each move of the mouse would check the whole page
    afterNextRender(() => {
      const move = (event: PointerEvent) => this.point(event);
      const leave = () => this.pointed.set(null);
      this.element.addEventListener('pointermove', move);
      this.element.addEventListener('pointerleave', leave);
      destroyRef.onDestroy(() => {
        this.element.removeEventListener('pointermove', move);
        this.element.removeEventListener('pointerleave', leave);
      });
    });
  }

  /** The link of the row covers its blocks: the abscissa of the mouse tells which one it is on. */
  private point({ target, clientX, pointerType }: PointerEvent) {
    const item =
      pointerType === 'mouse' && target instanceof Element
        ? target.closest<HTMLElement>('[data-row]')
        : null;
    const row = item && this.rows()[Number(item.dataset['row'])];
    const chart = item?.querySelector('svg')?.getBoundingClientRect();
    if (!row || !chart) {
      this.pointed.set(null);
      return;
    }
    const width = chart.width / this.columns().length;
    const index = Math.floor((clientX - chart.left) / width);
    const block = row.blocks.find((one) => one.index === index);
    if (!block) {
      this.pointed.set(null);
      return;
    }
    if (
      this.pointed()?.name === row.name &&
      this.pointed()?.label === block.label
    ) {
      return;
    }
    const frame = this.element.getBoundingClientRect();
    const x = chart.left - frame.left + (index + 0.5) * width;
    this.pointed.set({
      name: row.name,
      label: block.label,
      x,
      before: (x / frame.width) * 100,
      y: chart.top - frame.top,
    });
  }
}
