import {
  booleanAttribute,
  Component,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';
import { injectUnfold } from '../unfold';

/** On a phone, above this number, only the first ones are shown. */
const FOLD_FROM = 12;
const MAX_ON_PHONE = 8;

/** Only the names of the fiches, one after the other: for long lists that are not the main subject. */
@Component({
  selector: 'app-fiche-chips',
  imports: [FicheLinkComponent],
  templateUrl: './fiche-chips.component.html',
  styleUrl: './fiche-chips.component.scss',
})
export class FicheChipsComponent {
  readonly fiches = input.required<readonly FicheRef[]>();
  /** The button that shows them all on a phone: « Voir les 32 groupes ». */
  readonly showAll = input('Tout voir');

  /** Folded on a computer too. */
  readonly short = input(false, { transform: booleanAttribute });

  // Another fiche starts again folded
  readonly expanded = linkedSignal({
    source: this.fiches,
    computation: () => false,
  });
  readonly isFolded = computed(
    () => !this.expanded() && this.fiches().length > FOLD_FROM,
  );

  protected readonly maxOnPhone = MAX_ON_PHONE;
  protected readonly unfold = injectUnfold();
}
