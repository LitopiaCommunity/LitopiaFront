import { Component, computed, effect, inject, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SeasonRibbonComponent } from '../../archive/components/season-ribbon/season-ribbon.component';
import { PageSeason, SeasonCards } from '../../archive/season-cards.service';
import { RuntimeConfigService } from '../../runtime-config.service';
import { injectCurrentUrl } from '../../utils/current-url';
import {
  CHRONICLES_TAB,
  isHomePage,
  placeInSite,
  seasonInAddress,
} from '../navigation';

/**
 * The second bar, under the header: the pages of the current tab, and for the chronicles the way to each
 * season. It stays out of the page, that changes under it: that is how its marker can slide.
 */
@Component({
  selector: 'app-section-nav',
  imports: [RouterLink, SeasonRibbonComponent],
  templateUrl: './section-nav.component.html',
  styleUrl: './section-nav.component.scss',
  host: { '[class.empty]': '!tab()' },
})
export class SectionNavComponent {
  private readonly seasonCards = inject(SeasonCards);
  private readonly pageSeason = inject(PageSeason);
  private readonly router = inject(Router);
  private readonly currentUrl = injectCurrentUrl();

  protected readonly blueMapUrl = inject(RuntimeConfigService).blueMapUrl;

  readonly place = computed(() => placeInSite(this.currentUrl()));
  /** Before the first navigation, the router says « / » for every page. */
  private readonly isAtHome = computed(
    () =>
      isHomePage(this.currentUrl()) &&
      this.router.lastSuccessfulNavigation() !== null,
  );
  /** The home page opens on the ten years too: nothing invites more to look around. */
  readonly tab = computed(() => {
    const tab = this.place()?.tab ?? (this.isAtHome() ? CHRONICLES_TAB : null);
    // The game is alone in its tab: a bar would only repeat its name
    return tab && (tab === CHRONICLES_TAB || tab.views.length > 1) ? tab : null;
  });
  readonly hasRibbon = computed(() => this.tab() === CHRONICLES_TAB);
  /** The address first: the marker leaves as soon as the visitor clicks. */
  readonly season = computed(
    () => seasonInAddress(this.currentUrl()) ?? this.pageSeason.current(),
  );
  /** The bar of the chronicles names their only page, that the ribbon follows. */
  readonly isOnStory = computed(() =>
    this.currentUrl().startsWith('/chroniques'),
  );

  readonly seasons = this.seasonCards.all;

  constructor() {
    const loadSeasons = () => {
      if (this.hasRibbon()) {
        untracked(() => this.seasonCards.load());
      }
    };
    // Now for the first page, so that it opens with them; then when the visitor gets there
    loadSeasons();
    effect(loadSeasons);
  }
}
