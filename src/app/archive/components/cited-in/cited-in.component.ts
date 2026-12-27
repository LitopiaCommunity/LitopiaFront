import { Component, computed, input } from '@angular/core';
import { FicheRef, FicheType } from '../../../apis/archive-api';
import { counted } from '../../french-text';
import { FICHE_TYPES_PLURAL } from '../../labels';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';

const TYPES: readonly FicheType[] = [
  'season',
  'event',
  'player',
  'group',
  'place',
  'world',
];
const MAX_SHOWN = 12;

/** The fiches whose texts name this one, by type. */
@Component({
  selector: 'app-cited-in',
  imports: [FicheLinkComponent],
  templateUrl: './cited-in.component.html',
  styleUrl: './cited-in.component.scss',
})
export class CitedInComponent {
  readonly fiches = input.required<readonly FicheRef[]>();

  readonly groups = computed(() =>
    TYPES.map((type) => {
      const fiches = this.fiches().filter((fiche) => fiche.type === type);
      return {
        type,
        title: FICHE_TYPES_PLURAL[type],
        shown: fiches.slice(0, MAX_SHOWN),
        others: fiches.slice(MAX_SHOWN),
      };
    }).filter(({ shown }) => shown.length > 0),
  );

  protected readonly counted = counted;
}
