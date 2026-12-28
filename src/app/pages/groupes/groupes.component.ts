import { Component, computed, inject, signal } from '@angular/core';
import { catchError, forkJoin, map, of } from 'rxjs';
import { ArchivePubliqueService, GroupType } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { ofTheDay } from '../../archive/components/anecdote-card/anecdotes';
import { GroupArcsComponent } from '../../archive/components/group-arcs/group-arcs.component';
import { GroupNetworkComponent } from '../../archive/components/group-network/group-network.component';
import { KeepExploringComponent } from '../../archive/components/keep-exploring/keep-exploring.component';
import { OpeningBannerComponent } from '../../archive/components/opening-banner/opening-banner.component';
import { TypeFilterComponent } from '../../archive/components/type-filter/type-filter.component';
import { WhoWasWhereComponent } from '../../archive/components/who-was-where/who-was-where.component';
import { FactionsLoader } from '../../archive/factions/factions-loader.service';
import { listSeo } from '../../archive/fiche-seo';
import { counted, formatNumber } from '../../archive/french-text';
import { groupRef, refTable } from '../../archive/refs';
import { SeasonCards } from '../../archive/season-cards.service';
import { GROUPS } from '../../archive/trail';
import { RevealDirective } from '../../motion/reveal.directive';
import { injectDoNotKeepPage } from '../../utils/ssr-response';
import { injectTransferred } from '../../utils/transferred';
import { GroupCardComponent } from './group-card/group-card.component';
import { shelvesOf, typeChoices } from './group-list';

const TITLE = 'Les groupes de Litopia';
const DESCRIPTION =
  'Corporations, nations, factions et confréries : tous les groupes de joueurs de Litopia, saison après saison.';

/**
 * All the groups: their life across the seasons, who was in them, their alliances, then their cards. Those that lasted come
 * first, then those of each season; they can be sorted out by type.
 */
@Component({
  selector: 'app-groupes',
  imports: [
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GroupArcsComponent,
    GroupCardComponent,
    GroupNetworkComponent,
    KeepExploringComponent,
    OpeningBannerComponent,
    RevealDirective,
    TypeFilterComponent,
    WhoWasWhereComponent,
  ],
  templateUrl: './groupes.component.html',
  styleUrl: './groupes.component.scss',
})
export class GroupesComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly factions = inject(FactionsLoader);
  private readonly seasonCards = inject(SeasonCards);
  private readonly transferred = injectTransferred();
  private readonly doNotKeepPage = injectDoNotKeepPage();

  readonly page = injectListPage({
    load: () =>
      forkJoin({
        cards: this.archive.getGroupCards(),
        factions: this.loadFactions(),
      }).pipe(map(({ cards, factions }) => ({ ...cards, factions }))),
    seo: () => listSeo(GROUPS, TITLE, DESCRIPTION),
  });
  readonly view = computed(() => foundView(this.page()));

  readonly groupOfTheDay = computed(() => {
    const pictured = this.view()?.groups.filter(({ thumb }) => thumb) ?? [];
    const group = ofTheDay(pictured);
    return group && groupRef(group);
  });

  /** Null: all the types. */
  readonly type = signal<GroupType | null>(null);
  readonly choices = computed(() => typeChoices(this.view()?.groups ?? []));
  readonly found = computed(() =>
    (this.view()?.groups ?? []).filter(
      ({ type }) => !this.type() || type === this.type(),
    ),
  );
  readonly shelves = computed(() =>
    shelvesOf(this.found(), refTable(this.view()?.refs ?? [])),
  );

  protected readonly seasons = this.seasonCards.all;
  protected readonly title = TITLE;
  protected readonly description = DESCRIPTION;
  protected readonly trail = [GROUPS];
  protected readonly counted = counted;
  protected readonly formatNumber = formatNumber;

  constructor() {
    this.seasonCards.load();
  }

  /** Null when they do not arrive: the cards of the groups do without the charts. */
  private loadFactions() {
    return this.transferred('factions', () => this.factions.load()).pipe(
      catchError(() => {
        this.doNotKeepPage();
        return of(null);
      }),
    );
  }
}
