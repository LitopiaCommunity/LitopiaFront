import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, output, signal } from '@angular/core';
import { AtlasPlace, Dimension, PlaceType } from '../../../apis/archive-api';
import { TypeChoice } from '../../../archive/components/type-filter/type-filter.component';
import { counted, typeset } from '../../../archive/french-text';
import { DIMENSIONS } from '../../../archive/labels';
import { PlaceRow, placeRows, searchPlaces } from '../atlas-places';
import { RouteLayer } from '../atlas-routes';
import { PlaceIconComponent } from '../place-icon/place-icon.component';

interface Line extends PlaceRow {
  /** Where it is, for a place that a search has found. */
  detail?: string;
}

interface Part {
  title: string;
  rows: readonly Line[];
  /** Without what they hold. */
  count: number;
  isOpen: boolean;
}

/** What is on the map: the dimension, the layers, and the places as a list, that leads to each of them. */
@Component({
  selector: 'app-atlas-panel',
  imports: [NgTemplateOutlet, PlaceIconComponent],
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

  readonly dimensionChosen = output<Dimension>();
  readonly typeToggled = output<PlaceType>();
  readonly routesToggled = output<string>();
  readonly placeChosen = output<string>();

  protected readonly search = signal('');

  protected readonly parts = computed((): Part[] => {
    const dimension = this.current();
    const places = this.places();
    const here = dimension
      ? places.filter(({ coord }) => coord?.dimension === dimension)
      : places;
    const { main, others } = placeRows(
      here.filter(({ type }) => !this.hiddenTypes().has(type)),
    );
    const lost = dimension ? places.filter(({ coord }) => !coord) : [];
    return [
      { title: 'Grands lieux', rows: main, isOpen: true },
      {
        title: main.length > 0 ? 'Autres lieux' : 'Lieux',
        rows: others,
        isOpen: true,
      },
      {
        title: 'Position inconnue',
        rows: lost.map((place) => ({ place, depth: 0 })),
        isOpen: false,
      },
    ]
      .filter(({ rows }) => rows.length > 0)
      .map((part) => ({
        ...part,
        count: part.rows.filter(({ depth }) => depth === 0).length,
      }));
  });

  /** In the whole world, whatever the dimension and the layers. Null: nothing is searched for. */
  protected readonly found = computed<Line[] | null>(() => {
    const search = this.search();
    if (!search.trim()) {
      return null;
    }
    return searchPlaces(this.places(), search).map((place) => ({
      place,
      depth: 0,
      detail: this.detailOf(place),
    }));
  });

  protected readonly names = DIMENSIONS;
  protected readonly counted = counted;
  protected readonly typeset = typeset;

  /** Only when it is not where the map is. */
  private detailOf({ coord }: AtlasPlace): string {
    const dimension = this.current();
    if (!dimension || coord?.dimension === dimension) {
      return '';
    }
    return coord ? DIMENSIONS[coord.dimension] : 'Position inconnue';
  }
}
