import { Component, input } from '@angular/core';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { FicheRef, SeasonId } from '../../../apis/archive-api';
import { Chapter } from './group-chapters';

/** The life of a group, one card per season, each with the colour of its season. */
@Component({
  selector: 'app-group-chapters',
  imports: [ArchiveImageComponent, FicheLinkComponent, PlayerHeadComponent],
  templateUrl: './group-chapters.component.html',
  styleUrl: './group-chapters.component.scss',
})
export class GroupChaptersComponent {
  readonly chapters = input.required<readonly Chapter[]>();

  protected colorOf({ id }: FicheRef): string {
    return SEASON_COLORS[id as SeasonId];
  }
}
