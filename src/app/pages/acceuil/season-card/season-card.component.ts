import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { SeasonPreloadDirective } from '../../../archive/components/season-preload.directive';
import { fichePath } from '../../../archive/fiche-path';
import { typeset } from '../../../archive/french-text';
import { SEASON_COLORS } from '../../../archive/season-colors';
import {
  chapterFigures,
  chapterNumber,
  SeasonChapter,
} from '../../recit/story';

/** A season in the list of the home page: its picture, its years, what it was. The whole card leads to it. */
@Component({
  selector: 'app-home-season-card',
  imports: [ArchiveImageComponent, RouterLink, SeasonPreloadDirective],
  templateUrl: './season-card.component.html',
  styleUrl: './season-card.component.scss',
  host: { '[style.--season-color]': 'color()' },
})
export class SeasonCardComponent {
  readonly season = input.required<SeasonChapter>();

  readonly color = computed(
    () => SEASON_COLORS[this.season().id as keyof typeof SEASON_COLORS],
  );
  readonly path = computed(() => fichePath('season', this.season().slug));
  readonly number = computed(() => chapterNumber(this.season()));
  readonly figures = computed(() => chapterFigures(this.season()));

  protected readonly typeset = typeset;
}
