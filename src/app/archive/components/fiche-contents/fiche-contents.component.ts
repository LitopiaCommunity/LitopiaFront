import { Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { injectCurrentUrl } from '../../../utils/current-url';
import { seasonInAddress } from '../../../layout/navigation';
import { fichePath } from '../../fiche-path';
import { PageSeason, SeasonCard, SeasonCards } from '../../season-cards.service';
import { SEASON_COLORS } from '../../season-colors';
import { FicheSectionComponent } from '../fiche-section/fiche-section.component';
import { SeasonPreloadDirective } from '../season-preload.directive';
import { injectCurrentSection } from './current-section';

/** The table of contents of a fiche. It shows where the visitor is; on a phone, it is a folded bar. */
@Component({
  selector: 'app-fiche-contents',
  imports: [RouterLink, SeasonPreloadDirective],
  templateUrl: './fiche-contents.component.html',
  styleUrl: './fiche-contents.component.scss',
})
export class FicheContentsComponent {
  readonly sections = input.required<readonly FicheSectionComponent[]>();

  readonly current = injectCurrentSection(this.sections);
  /** Only matters on a phone. */
  readonly open = signal(false);

  private readonly seasons = inject(SeasonCards).all;
  private readonly pageSeason = inject(PageSeason).current;
  private readonly currentUrl = injectCurrentUrl();

  /** The season of the page, and its neighbours when the page is its own fiche. */
  readonly steps = computed(() => {
    const seasons = this.seasons();
    const index = seasons.findIndex(({ id }) => id === this.pageSeason());
    if (index < 0) {
      return null;
    }
    const season = seasons[index];
    const isHere = seasonInAddress(this.currentUrl()) !== null;
    return {
      season,
      isHere,
      color: SEASON_COLORS[season.id],
      previous: isHere ? seasons[index - 1] : undefined,
      next: isHere ? seasons[index + 1] : undefined,
    };
  });

  protected pathOf({ slug }: SeasonCard): string {
    return fichePath('season', slug);
  }
}
