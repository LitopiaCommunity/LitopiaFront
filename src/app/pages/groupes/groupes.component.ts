import { Component, computed, inject, signal } from '@angular/core';
import { ArchivePubliqueService, GroupType } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { ofTheDay } from '../../archive/components/anecdote-card/anecdotes';
import { KeepExploringComponent } from '../../archive/components/keep-exploring/keep-exploring.component';
import { OpeningBannerComponent } from '../../archive/components/opening-banner/opening-banner.component';
import { TypeFilterComponent } from '../../archive/components/type-filter/type-filter.component';
import { listSeo } from '../../archive/fiche-seo';
import { counted, formatNumber } from '../../archive/french-text';
import { groupRef, refTable } from '../../archive/refs';
import { GROUPS } from '../../archive/trail';
import { RevealDirective } from '../../motion/reveal.directive';
import { GroupCardComponent } from './group-card/group-card.component';
import { shelvesOf, typeChoices } from './group-list';

const TITLE = 'Les groupes de Litopia';
const DESCRIPTION =
  'Corporations, nations, factions et confréries : tous les groupes de joueurs de Litopia, saison après saison.';

/** All the groups: those that lasted, then those of each season. They can be sorted out by type. */
@Component({
  selector: 'app-groupes',
  imports: [
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GroupCardComponent,
    KeepExploringComponent,
    OpeningBannerComponent,
    RevealDirective,
    TypeFilterComponent,
  ],
  templateUrl: './groupes.component.html',
  styleUrl: './groupes.component.scss',
})
export class GroupesComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectListPage({
    load: () => this.archive.getGroupCards(),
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

  protected readonly title = TITLE;
  protected readonly description = DESCRIPTION;
  protected readonly trail = [GROUPS];
  protected readonly counted = counted;
  protected readonly formatNumber = formatNumber;
}
