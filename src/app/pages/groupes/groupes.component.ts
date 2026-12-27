import { Component, computed, inject, signal } from '@angular/core';
import { ArchivePubliqueService, GroupType } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { TypeFilterComponent } from '../../archive/components/type-filter/type-filter.component';
import { listSeo } from '../../archive/fiche-seo';
import { counted, formatNumber } from '../../archive/french-text';
import { refTable } from '../../archive/refs';
import { GROUPS } from '../../archive/trail';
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
