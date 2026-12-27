import { Component, computed, input, linkedSignal } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { FicheCardComponent } from '../fiche-card/fiche-card.component';
import { PictureCardComponent } from '../picture-card/picture-card.component';
import { injectUnfold } from '../unfold';

export interface FicheCardItem {
  fiche: FicheRef;
  /** Above the name: a type, a date, a distance. */
  detail: string;
}

const PER_ROW = 3;
const MAX_ROWS = 2;
/** Above this number of small cards, only the first ones are shown. */
const FOLD_FROM = 8;
const MAX_SMALL = 6;

/**
 * Fiches side by side: the first ones that have a picture in large cards, then the others in small
 * ones. A picture that the page already shows does not come back in large.
 */
@Component({
  selector: 'app-fiche-cards',
  imports: [FicheCardComponent, PictureCardComponent],
  templateUrl: './fiche-cards.component.html',
  styleUrl: './fiche-cards.component.scss',
})
export class FicheCardsComponent {
  readonly cards = input.required<readonly FicheCardItem[]>();
  /** The button that shows them all: « Voir les 54 lieux ». */
  readonly showAll = input('Tout voir');
  /** The thumbnail of the picture that opens the page. */
  readonly seen = input<string | null>();

  /** Two whole rows, or a single one: the last row is never left with one card. */
  readonly large = computed(() => {
    const pictured = this.cards().filter(
      ({ fiche }) => fiche.thumb && fiche.thumb !== this.seen(),
    );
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
