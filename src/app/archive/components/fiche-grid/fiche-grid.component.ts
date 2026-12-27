import { Component, computed, input } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { counted } from '../../french-text';
import { FicheCardComponent } from '../fiche-card/fiche-card.component';

/** Small cards side by side. Beyond `max`, they are in the page but folded. */
@Component({
  selector: 'app-fiche-grid',
  imports: [FicheCardComponent],
  templateUrl: './fiche-grid.component.html',
  styleUrl: './fiche-grid.component.scss',
})
export class FicheGridComponent {
  readonly fiches = input.required<readonly FicheRef[]>();
  readonly max = input(12);

  readonly first = computed(() => this.fiches().slice(0, this.max()));
  readonly others = computed(() => this.fiches().slice(this.max()));

  protected readonly counted = counted;
}
