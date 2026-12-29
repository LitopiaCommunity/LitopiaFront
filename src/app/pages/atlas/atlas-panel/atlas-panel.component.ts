import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { AtlasPlace, Dimension, PlaceType } from '../../../apis/archive-api';
import { TypeChoice } from '../../../archive/components/type-filter/type-filter.component';
import { counted, typeset } from '../../../archive/french-text';
import { DIMENSIONS } from '../../../archive/labels';
import { RouteLayer } from '../atlas-routes';
import { AtlasTreeComponent } from '../atlas-tree/atlas-tree.component';
import {
  countPlaces,
  holdersIn,
  placeForest,
  PlaceNode,
  searchForest,
  wayUp,
} from '../atlas-tree/place-nodes';
import { PlaceIconComponent } from '../place-icon/place-icon.component';

interface Part {
  title: string;
  nodes: readonly PlaceNode[];
  /** Without what they hold. */
  count: number;
  isOpen: boolean;
}

/** What the visitor has opened and closed himself, by the id of the place. */
type Openings = ReadonlyMap<string, boolean>;

/** What is on the map: the dimension, the layers, and the places as a tree, that leads to each of them. */
@Component({
  selector: 'app-atlas-panel',
  imports: [AtlasTreeComponent, PlaceIconComponent],
  templateUrl: './atlas-panel.component.html',
  styleUrl: './atlas-panel.component.scss',
})
export class AtlasPanelComponent {
  /** All those of the world. */
  readonly places = input.required<readonly AtlasPlace[]>();
  /** Those that have a map; none for a world that has lost it. */
  readonly dimensions = input.required<readonly Dimension[]>();
  /** Null: all the places are listed together. */
  readonly current = input.required<Dimension | null>();
  /** The layers of the current dimension. */
  readonly types = input.required<readonly TypeChoice<PlaceType>[]>();
  readonly routeLayers = input.required<readonly RouteLayer[]>();
  readonly hiddenTypes = input.required<ReadonlySet<PlaceType>>();
  readonly hiddenRoutes = input.required<ReadonlySet<string>>();
  readonly chosenPlace = input<string | null>(null);
  /** Over the map of a phone: the keyboard leaves little room. */
  readonly isCompact = input(false);

  readonly dimensionChosen = output<Dimension>();
  readonly typeToggled = output<PlaceType>();
  readonly routesToggled = output<string>();
  readonly placeChosen = output<string>();
  /** The place that the visitor points at in the list; null when he leaves it. */
  readonly placePointed = output<string | null>();

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly search = signal('');
  protected readonly isSearching = computed(() => this.search().trim() !== '');
  /** A search goes through every dimension and layer: on a phone, what it finds takes their place. */
  protected readonly isOnlySearching = computed(
    () => this.isCompact() && this.isSearching(),
  );
  protected readonly showsLayers = computed(
    () =>
      this.types().length + this.routeLayers().length > 1 &&
      !this.isOnlySearching(),
  );

  protected readonly parts = computed((): Part[] => {
    const { main, others, lost } = placeForest(this.places(), {
      dimension: this.current(),
      hiddenTypes: this.hiddenTypes(),
    });
    return [
      { title: 'Grands lieux', nodes: main, isOpen: true },
      {
        title: main.length > 0 ? 'Autres lieux' : 'Lieux',
        nodes: others,
        isOpen: true,
      },
      { title: 'Position inconnue', nodes: lost, isOpen: false },
    ]
      .filter(({ nodes }) => nodes.length > 0)
      .map((part) => ({ ...part, count: part.nodes.length }));
  });

  /** In the whole world, whatever the dimension and the layers. Null: nothing is searched for. */
  protected readonly found = computed(() =>
    this.isSearching()
      ? searchForest(this.places(), this.search(), this.current())
      : null,
  );
  protected readonly foundCount = computed(() =>
    countPlaces(this.found() ?? []),
  );

  private readonly firstPlace = computed(
    () => this.parts().at(0)?.nodes.at(0)?.place.id,
  );
  /**
   * At first, the largest place is open: the visitor sees that the others hold something too. Then, wherever
   * a place was chosen, the list shows where it is, and what it holds.
   */
  private readonly openings = linkedSignal<readonly string[], Openings>({
    source: () => [
      this.firstPlace() ?? '',
      ...wayUp(this.chosenPlace(), this.places()).map(({ id }) => id),
    ],
    computation: ([first, ...way], previous) =>
      new Map([
        [first, true],
        ...(previous?.value ?? []),
        ...way.map((id) => [id, true] as const),
      ]),
  });
  /** A search opens everything that it finds. */
  private readonly closedInSearch = linkedSignal<string, ReadonlySet<string>>({
    source: this.search,
    computation: () => new Set(),
  });
  protected readonly isOpen = computed(() => {
    const openings = this.openings();
    const closed = this.closedInSearch();
    return this.isSearching()
      ? (id: string) => !closed.has(id)
      : (id: string) => openings.get(id) ?? false;
  });
  private readonly holders = computed(() =>
    this.parts().flatMap(({ nodes }) => holdersIn(nodes)),
  );
  protected readonly hasBranches = computed(() => this.holders().length > 1);
  protected readonly areAllOpen = computed(() =>
    this.holders().every((id) => this.openings().get(id)),
  );

  protected readonly names = DIMENSIONS;
  protected readonly counted = counted;
  protected readonly typeset = typeset;

  constructor() {
    afterRenderEffect(() => {
      const id = this.chosenPlace();
      if (id) {
        this.bringToSight(id);
      }
    });
    // Each search starts with its field, and with the first place that it finds
    afterRenderEffect(() => {
      const panel = this.element.closest('.panel');
      if (this.isOnlySearching() && this.search() && panel) {
        panel.scrollTop = 0;
      }
    });
  }

  protected toggle({ id, isOpen }: { id: string; isOpen: boolean }) {
    if (this.isSearching()) {
      this.closedInSearch.update(
        (closed) =>
          new Set(
            isOpen
              ? [...closed].filter((other) => other !== id)
              : [...closed, id],
          ),
      );
    } else {
      this.openings.update((openings) => new Map([...openings, [id, isOpen]]));
    }
  }

  protected toggleAll() {
    const isOpen = !this.areAllOpen();
    this.openings.set(new Map(this.holders().map((id) => [id, isOpen])));
  }

  /** Only the list moves, when it has its own scroll: scrollIntoView() would move the page too. */
  private bringToSight(id: string) {
    const line = this.element.querySelector(`[data-place="${CSS.escape(id)}"]`);
    // In a low window, the title stays above the list
    const frame = ['.panel', '.side']
      .map((selector) => this.element.closest(selector))
      .find((box) => box && hasOwnScroll(box));
    if (!line || !frame) {
      return;
    }
    const { top, bottom } = line.getBoundingClientRect();
    const room = frame.getBoundingClientRect();
    // With room for the first places that it holds
    if (top < room.top || bottom > room.bottom - room.height / 4) {
      frame.scrollTop += top - room.top - room.height / 3;
    }
  }
}

function hasOwnScroll(box: Element): boolean {
  return (
    getComputedStyle(box).overflowY === 'auto' &&
    box.scrollHeight > box.clientHeight
  );
}
