import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { worldPath } from '../../archive/fiche-path';
import { counted } from '../../archive/french-text';
import { listSeo } from '../../archive/fiche-seo';
import { WORLDS } from '../../archive/trail';

const TITLE = 'Les lieux de Litopia';
const DESCRIPTION =
  'Bases, villes, fermes et monuments : tous les lieux connus de Litopia, saison par saison, et ceux des serveurs créatifs.';

/** The seasons and the creative servers, each one leading to its places. First version: a plain list. */
@Component({
  selector: 'app-lieux',
  imports: [FicheFallbackComponent, FicheLayoutComponent, RouterLink],
  templateUrl: './lieux.component.html',
})
export class LieuxComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectListPage({
    load: () => this.archive.getWorldCards(),
    seo: () => listSeo(WORLDS, TITLE, DESCRIPTION),
  });
  readonly view = computed(() => foundView(this.page()));

  protected readonly worldPath = worldPath;
  protected readonly counted = counted;
  protected readonly title = TITLE;
  protected readonly description = DESCRIPTION;
  protected readonly trail = [WORLDS];
}
