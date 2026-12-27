import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef } from '../../../apis/archive-api';
import { fichePath } from '../../../archive/fiche-path';
import { formatNumber, typeset } from '../../../archive/french-text';
import { insideOf, PlaceTree } from '../../../archive/place-tree';
import { RefTable, refsOf } from '../../../archive/refs';
import { PlaceForest } from '../place-forest';

/** A set, with its districts and what they hold, or a place that stands alone. */
interface Branch {
  place: FicheRef;
  count: number;
  branches: Branch[];
}

/** The name of every place of a world, each one under the place that holds it. */
@Component({
  selector: 'app-place-forest',
  imports: [NgTemplateOutlet, RouterLink],
  templateUrl: './place-forest.component.html',
  styleUrl: './place-forest.component.scss',
})
export class PlaceForestComponent {
  readonly forest = input.required<PlaceForest>();
  readonly tree = input.required<PlaceTree>();
  readonly refs = input.required<RefTable>();

  readonly sets = computed(() => {
    const { towns, otherSets } = this.forest();
    return [...towns, ...otherSets].map(({ place }) => this.branchOf(place));
  });
  readonly alone = computed(() => byName(this.forest().alone));

  protected readonly fichePath = fichePath;
  protected readonly formatNumber = formatNumber;
  protected readonly typeset = typeset;

  private branchOf(place: FicheRef, above: readonly string[] = []): Branch {
    const path = [...above, place.id];
    const children = refsOf(this.tree()[place.id] ?? [], this.refs()).filter(
      // A place that would hold itself does not turn for ever
      ({ id }) => !path.includes(id),
    );
    return {
      place,
      count: insideOf(place.id, this.tree()).length,
      branches: byName(children).map((child) => this.branchOf(child, path)),
    };
  }
}

function byName(places: readonly FicheRef[]): FicheRef[] {
  return [...places].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}
