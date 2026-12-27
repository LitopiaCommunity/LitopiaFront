import { Component, computed, input, linkedSignal } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { FicheCardComponent } from '../../../archive/components/fiche-card/fiche-card.component';
import { PictureCardComponent } from '../../../archive/components/picture-card/picture-card.component';
import { injectUnfold } from '../../../archive/components/unfold';

export interface PlaceCard {
  fiche: FicheRef;
  /** Above the name: a type, a distance. */
  detail: string;
}

const PER_ROW = 3;
const MAX_ROWS = 2;
/** Above this number of small cards, only the first ones are shown. */
const FOLD_FROM = 8;
const MAX_SMALL = 6;

/** Places side by side: the first ones that have a picture in large cards, then the others in small ones. */
@Component({
  selector: 'app-place-cards',
  imports: [FicheCardComponent, PictureCardComponent],
  templateUrl: './place-cards.component.html',
  styleUrl: './place-cards.component.scss',
})
export class PlaceCardsComponent {
  readonly cards = input.required<readonly PlaceCard[]>();

  /** Two whole rows, or a single one: the last row is never left with one card. */
  readonly large = computed(() => {
    const pictured = this.cards().filter(({ fiche }) => fiche.thumb);
    const isTwoRows = pictured.length >= PER_ROW * MAX_ROWS;
    return pictured.slice(0, isTwoRows ? PER_ROW * MAX_ROWS : PER_ROW);
  });
  readonly small = computed(() =>
    this.cards().filter((card) => !this.large().includes(card)),
  );

  // Another fiche starts again folded
  readonly expanded = linkedSignal({
    source: this.cards,
    computation: () => false,
  });
  readonly isFolded = computed(
    () => !this.expanded() && this.small().length > FOLD_FROM,
  );

  protected readonly maxSmall = MAX_SMALL;
  protected readonly unfold = injectUnfold();
}
