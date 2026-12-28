import { booleanAttribute, Component, computed, input } from '@angular/core';
import { PlaceType } from '../../../apis/archive-api';
import { counted, enumerate, formatNumber, typeset } from '../../french-text';
import { placeType } from '../../labels';
import { PlaceSet } from '../../place-tree';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { BadgeComponent } from '../badge/badge.component';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';

const MAX_NAMES = 3;
const TILES = 4;
const TILES_WHEN_LARGE = 8;

/**
 * A place that holds others, as the first card of a pile: its picture, then small ones and a few names
 * of what is inside. A click opens the fiche of the place, that shows them all.
 */
@Component({
  selector: 'app-place-set-card',
  imports: [ArchiveImageComponent, BadgeComponent, FicheLinkComponent],
  templateUrl: './place-set-card.component.html',
  styleUrl: './place-set-card.component.scss',
  host: { '[class.large]': 'large()' },
})
export class PlaceSetCardComponent {
  readonly set = input.required<PlaceSet>();
  /** For the main one of a world: over the whole width, with more pictures. */
  readonly large = input(false, { transform: booleanAttribute });
  /** The thumbnail that the page already shows in large. */
  readonly seen = input<string | null>();

  /** The pictures of what is inside, each one once. */
  private readonly insideThumbs = computed(() => {
    const thumbs = this.set().members.flatMap(({ thumb }) => thumb ?? []);
    return [...new Set(thumbs)];
  });
  /** Its own picture, or one of what it holds. */
  readonly cover = computed(() => {
    const { thumb } = this.set().place;
    const isNew = thumb && thumb !== this.seen();
    return isNew ? thumb : (this.insideThumbs()[0] ?? thumb);
  });
  readonly tiles = computed(() =>
    this.insideThumbs()
      .filter((thumb) => thumb !== this.cover())
      .slice(0, this.large() ? TILES_WHEN_LARGE : TILES),
  );

  readonly placeType = computed(() => this.set().place.kind as PlaceType);
  readonly type = computed(() => placeType(this.placeType()).label);
  readonly count = computed(() => formatNumber(this.set().count));
  /** « Mairie, Phare du spawn, Zone de jeux du spawn et 76 autres » */
  readonly names = computed(() => {
    const { members, count } = this.set();
    const names = members.slice(0, MAX_NAMES).map(({ name }) => name);
    if (names.length === 0) {
      return '';
    }
    const others = count - names.length;
    return typeset(
      others > 0
        ? `${names.join(', ')} et ${counted(others, 'autre')}`
        : enumerate(names),
    );
  });
}
