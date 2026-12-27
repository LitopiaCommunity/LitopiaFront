import { Component, computed, input, linkedSignal } from '@angular/core';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { injectUnfold } from '../../../archive/components/unfold';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { FicheRef, SeasonId } from '../../../apis/archive-api';
import { RevealDirective } from '../../../motion/reveal.directive';
import { Chapter } from './group-chapters';

/** On a phone, above this number, only the first seasons are shown. */
const FOLD_FROM = 4;
const MAX_ON_PHONE = 3;

/** The life of a group, one card per season, each with the colour of its season. */
@Component({
  selector: 'app-group-chapters',
  imports: [
    ArchiveImageComponent,
    FicheLinkComponent,
    PlayerHeadComponent,
    RevealDirective,
  ],
  templateUrl: './group-chapters.component.html',
  styleUrl: './group-chapters.component.scss',
})
export class GroupChaptersComponent {
  readonly chapters = input.required<readonly Chapter[]>();

  // Another group starts again folded
  readonly expanded = linkedSignal({
    source: this.chapters,
    computation: () => false,
  });
  readonly isFolded = computed(
    () => !this.expanded() && this.chapters().length > FOLD_FROM,
  );

  protected readonly maxOnPhone = MAX_ON_PHONE;
  protected readonly unfold = injectUnfold();

  protected colorOf({ id }: FicheRef): string {
    return SEASON_COLORS[id as SeasonId];
  }
}
