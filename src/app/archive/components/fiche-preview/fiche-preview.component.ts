import { Component, computed, input } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { typeset } from '../../french-text';
import { FICHE_TYPES } from '../../labels';
import { refDetail } from '../../refs';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { BadgeComponent, BadgeTone } from '../badge/badge.component';
import { PlayerHeadComponent } from '../player-head/player-head.component';
import { Tie } from '../relation-star/relations';
import { TieNotesComponent } from '../relation-star/tie-notes.component';

/** What the link names in aria-describedby: there is only one preview at a time. */
export const PREVIEW_ID = 'fiche-preview';

/** The small card that tells what is behind a link. FichePreviewService opens it. */
@Component({
  selector: 'app-fiche-preview',
  imports: [
    ArchiveImageComponent,
    BadgeComponent,
    PlayerHeadComponent,
    TieNotesComponent,
  ],
  templateUrl: './fiche-preview.component.html',
  styleUrl: './fiche-preview.component.scss',
  host: { role: 'tooltip', id: PREVIEW_ID },
})
export class FichePreviewComponent {
  readonly fiche = input.required<FicheRef>();
  /** For a player seen from the fiche of another one: what links them. */
  readonly ties = input<readonly Tie[]>([]);

  readonly typeLabel = computed(() => FICHE_TYPES[this.fiche().type]);
  readonly tone = computed<BadgeTone>(() => {
    const { type } = this.fiche();
    return type === 'season' || type === 'world' ? 'neutral' : type;
  });
  /** Nothing when it would only repeat the type. */
  readonly detail = computed(() => {
    const detail = refDetail(this.fiche());
    return detail === this.typeLabel() ? '' : detail;
  });

  protected readonly typeset = typeset;
}
