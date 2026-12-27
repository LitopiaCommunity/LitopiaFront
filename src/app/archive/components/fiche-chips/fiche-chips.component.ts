import { Component, input } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';

/** Only the names of the fiches, one after the other: for long lists that are not the main subject. */
@Component({
  selector: 'app-fiche-chips',
  imports: [FicheLinkComponent],
  template: `
    <ul>
      @for (fiche of fiches(); track fiche.id) {
        <li><app-fiche-link class="stretched" [fiche]="fiche" /></li>
      }
    </ul>
  `,
  styleUrl: './fiche-chips.component.scss',
})
export class FicheChipsComponent {
  readonly fiches = input.required<readonly FicheRef[]>();
}
