import { Component, computed, input } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { FICHE_TYPES } from '../../labels';
import { refDetail } from '../../refs';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';
import { PlayerHeadComponent } from '../player-head/player-head.component';

/** A fiche in a grid: its picture, its name, and what tells it apart. */
@Component({
  selector: 'app-fiche-card',
  imports: [ArchiveImageComponent, FicheLinkComponent, PlayerHeadComponent],
  templateUrl: './fiche-card.component.html',
  styleUrl: './fiche-card.component.scss',
})
export class FicheCardComponent {
  readonly fiche = input.required<FicheRef>();
  /** Replaces the detail, for example with the role of a player. */
  readonly detail = input<string>();

  readonly shownDetail = computed(
    () => this.detail() ?? refDetail(this.fiche()),
  );
  readonly typeLabel = computed(() => FICHE_TYPES[this.fiche().type]);
}
