import { Component, computed, input } from '@angular/core';
import { FicheCardComponent } from '../../../archive/components/fiche-card/fiche-card.component';
import { FicheChipsComponent } from '../../../archive/components/fiche-chips/fiche-chips.component';
import { PictureCardComponent } from '../../../archive/components/picture-card/picture-card.component';
import { EventCardItem } from '../event-view';

/** Two rows of three. */
const MAX_PICTURES = 6;
const MAX_SMALL = 6;

/**
 * Fiches with large pictures, then in small cards for those that have no picture, or one that the
 * page already shows. The last ones of a long list are only named.
 */
@Component({
  selector: 'app-event-cards',
  imports: [FicheCardComponent, FicheChipsComponent, PictureCardComponent],
  templateUrl: './event-cards.component.html',
  styleUrl: './event-cards.component.scss',
})
export class EventCardsComponent {
  readonly cards = input.required<readonly EventCardItem[]>();
  /** The thumbnail of the picture that opens the page. */
  readonly seen = input<string | null>();

  readonly pictured = computed(() =>
    this.cards()
      .filter(({ fiche }) => fiche.thumb && fiche.thumb !== this.seen())
      .slice(0, MAX_PICTURES),
  );
  private readonly others = computed(() =>
    this.cards().filter((card) => !this.pictured().includes(card)),
  );
  readonly small = computed(() => this.others().slice(0, MAX_SMALL));
  readonly named = computed(() =>
    this.others()
      .slice(MAX_SMALL)
      .map(({ fiche }) => fiche),
  );
}
