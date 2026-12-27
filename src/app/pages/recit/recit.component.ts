import { Component, computed, inject } from '@angular/core';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { EventListComponent } from '../../archive/components/event-list/event-list.component';
import { FicheLinkComponent } from '../../archive/components/fiche-link/fiche-link.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { listSeo } from '../../archive/fiche-seo';
import { CHRONICLES } from '../../archive/trail';

const TITLE = 'Les chroniques de Litopia, saison par saison';
const DESCRIPTION =
  'Dix ans d’histoire du serveur Minecraft Litopia, de Kraftopia à l’Ultime Saison, racontés saison par saison.';

/** The story of the server, one chapter per season. First version: the summaries and the main events. */
@Component({
  selector: 'app-recit',
  imports: [
    FicheFallbackComponent,
    FicheLayoutComponent,
    EventListComponent,
    FicheLinkComponent,
    FicheSectionComponent,
  ],
  templateUrl: './recit.component.html',
})
export class RecitComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectListPage({
    load: () => this.archive.getChronicles(),
    seo: () => listSeo(CHRONICLES, TITLE, DESCRIPTION),
  });
  readonly view = computed(() => foundView(this.page()));

  protected readonly title = TITLE;
  protected readonly description = DESCRIPTION;
  protected readonly trail = [CHRONICLES];
}
