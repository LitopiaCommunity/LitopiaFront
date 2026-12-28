import {
  Component,
  computed,
  ElementRef,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AtlasPlace, Route, WorldMap } from '../../../apis/archive-api';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { fichePath } from '../../../archive/fiche-path';
import {
  capitalized,
  counted,
  enumerate,
  plainText,
  typeset,
} from '../../../archive/french-text';
import { DIMENSIONS, placeType, ROUTE_KINDS } from '../../../archive/labels';
import { PixelIconComponent } from '../../../pixel/pixel-icon.component';
import { childrenOf } from '../atlas-places';
import { wayUp } from '../atlas-tree/place-nodes';
import { PlaceIconComponent } from '../place-icon/place-icon.component';

/** What the visitor has chosen on the map or in the list: a place, or else a route. */
@Component({
  selector: 'app-place-sheet',
  imports: [
    ArchiveImageComponent,
    PixelIconComponent,
    PlaceIconComponent,
    RouterLink,
  ],
  templateUrl: './place-sheet.component.html',
  styleUrl: './place-sheet.component.scss',
  host: { '[class.compact]': 'isSmall()', '[class.foldable]': 'isFoldable()' },
})
export class PlaceSheetComponent {
  readonly place = input<AtlasPlace | null>(null);
  readonly route = input<Route | null>(null);
  /** All those of the world. */
  readonly places = input.required<readonly AtlasPlace[]>();
  /** The map of the world; null if it is lost. */
  readonly map = input.required<WorldMap | null>();

  /** Over the enlarged map of a phone: only its name, and the way to its fiche. */
  readonly isCompact = input(false);
  /** Beside the map of a computer: its button leaves as little of it. */
  readonly isFoldable = input(false);
  readonly isFolded = model(false);
  protected readonly isSmall = computed(
    () => this.isCompact() || (this.isFoldable() && this.isFolded()),
  );

  /** The id of another place. */
  readonly chosen = output<string>();
  readonly closed = output<void>();

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  readonly title = computed(
    () => this.place()?.name ?? this.route()?.name ?? '',
  );
  /** What holds it, the largest one first. */
  readonly holders = computed(() =>
    wayUp(this.place()?.parent ?? null, this.places()).reverse(),
  );
  /** What it holds, with what these hold: those that hold the most first. */
  readonly children = computed(() => {
    const places = this.places();
    const children = childrenOf(places);
    const insideOf = (id: string): number =>
      (children.get(id) ?? []).reduce(
        (sum, child) => sum + 1 + insideOf(child.id),
        0,
      );
    return (children.get(this.place()?.id ?? '') ?? [])
      .map((place) => ({ place, inside: insideOf(place.id) }))
      .sort((a, b) => b.inside - a.inside);
  });
  /** « 79 lieux à l’intérieur, dont 39 directement » */
  readonly insideTitle = computed(() => {
    const children = this.children();
    const total = children.reduce((sum, { inside }) => sum + 1 + inside, 0);
    const title = `${counted(total, 'lieu', 'lieux')} à l’intérieur`;
    return total > children.length
      ? `${title}, dont ${children.length} directement`
      : title;
  });
  readonly served = computed(() => {
    const ids = this.route()?.places ?? [];
    return ids.flatMap(
      (id) => this.places().find((place) => place.id === id) ?? [],
    );
  });
  /** « Overworld · x −4 525, z −915 » */
  readonly where = computed(() => {
    const coord = this.place()?.coord;
    return coord
      ? `${DIMENSIONS[coord.dimension]} · x ${coord.x}, z ${coord.z}`
      : null;
  });
  /** Why the map does not show it. */
  readonly missing = computed(() => {
    const place = this.place();
    const map = this.map();
    if (!place || !map) {
      return null;
    }
    if (!place.coord) {
      return 'Personne ne sait plus où il se trouvait.';
    }
    // Only the spawn was built before the season
    return map.terrainOnly && place.type !== 'spawn'
      ? 'La carte date d’avant sa construction.'
      : null;
  });

  protected readonly fichePath = fichePath;
  protected readonly counted = counted;
  protected readonly plainText = plainText;
  protected readonly typeset = typeset;

  /** For someone who has just chosen from the list. */
  focus() {
    this.heading()?.nativeElement.focus({ preventScroll: true });
  }

  protected typeOf({ type }: AtlasPlace): string {
    return placeType(type).label;
  }

  protected kindsOf({ kinds }: Route): string {
    return capitalized(
      enumerate(kinds.map((kind) => ROUTE_KINDS[kind].toLowerCase())),
    );
  }
}
