import { Component, computed, inject } from '@angular/core';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheLinkComponent } from '../../archive/components/fiche-link/fiche-link.component';
import { listSeo } from '../../archive/fiche-seo';
import { GROUPS } from '../../archive/trail';

const TITLE = 'Les groupes de Litopia';
const DESCRIPTION =
  'Corporations, nations, factions et confréries : tous les groupes de joueurs de Litopia, saison après saison.';

/** All the groups. First version: a plain list. */
@Component({
  selector: 'app-groupes',
  imports: [FicheFallbackComponent, FicheLayoutComponent, FicheLinkComponent],
  templateUrl: './groupes.component.html',
})
export class GroupesComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectListPage({
    load: () => this.archive.getGroupCards(),
    seo: () => listSeo(GROUPS, TITLE, DESCRIPTION),
  });
  readonly view = computed(() => foundView(this.page()));

  protected readonly title = TITLE;
  protected readonly description = DESCRIPTION;
  protected readonly trail = [GROUPS];
}
