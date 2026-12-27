import { Component, computed, input } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { FicheCardsComponent } from '../../../archive/components/fiche-cards/fiche-cards.component';
import { PlaceSetCardComponent } from '../../../archive/components/place-set-card/place-set-card.component';
import { counted } from '../../../archive/french-text';
import { PlaceTree } from '../../../archive/place-tree';
import { RevealDirective } from '../../../motion/reveal.directive';
import { placesInside } from './places-inside';

/** What a spawn, a village or a large base holds: its districts, then its places by type. */
@Component({
  selector: 'app-place-inside',
  imports: [FicheCardsComponent, PlaceSetCardComponent, RevealDirective],
  template: `
    @if (inside().districts.length > 0) {
      <ul>
        @for (set of inside().districts; track set.place.id) {
          <li appReveal [revealOrder]="$index">
            <app-place-set-card [set]="set" [seen]="seen()" />
          </li>
        }
      </ul>
    }
    @for (group of inside().groups; track group.title) {
      @if (group.title; as title) {
        <h3>
          {{ title }} <span>{{ group.cards.length }}</span>
        </h3>
      }
      <app-fiche-cards
        appReveal
        [cards]="group.cards"
        [showAll]="'Voir les ' + counted(group.cards.length, 'lieu', 'lieux')"
        [seen]="seen()"
      />
    }
  `,
  styleUrl: './place-inside.component.scss',
})
export class PlaceInsideComponent {
  readonly places = input.required<readonly FicheRef[]>();
  readonly tree = input.required<PlaceTree>();
  /** The thumbnail of the picture that opens the page. */
  readonly seen = input<string | null>();

  readonly inside = computed(() => placesInside(this.places(), this.tree()));

  protected readonly counted = counted;
}
