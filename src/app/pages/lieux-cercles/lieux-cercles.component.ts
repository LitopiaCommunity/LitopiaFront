import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { LIST_PATHS, worldPath } from '../../archive/fiche-path';
import { listSeo } from '../../archive/fiche-seo';
import { counted } from '../../archive/french-text';
import { WORLDS } from '../../archive/trail';

const TITLE = 'Les lieux de Litopia, en cercles';
const DESCRIPTION =
  'Chaque saison de Litopia, les villes et les bases qu’elle contient, et ce que l’on trouve dans chacune.';
const CIRCLES = { name: 'Cercles', path: LIST_PATHS.circles };

/** The places inside each other. For now, their seasons only. */
@Component({
  selector: 'app-lieux-cercles',
  imports: [FicheFallbackComponent, FicheLayoutComponent, RouterLink],
  templateUrl: './lieux-cercles.component.html',
})
export class LieuxCerclesComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectListPage({
    load: () => this.archive.getWorldCards(),
    seo: () => listSeo(CIRCLES, TITLE, DESCRIPTION),
  });
  readonly seasons = computed(() =>
    foundView(this.page())?.filter(({ type }) => type === 'season'),
  );

  protected readonly title = TITLE;
  protected readonly description = DESCRIPTION;
  protected readonly trail = [WORLDS, CIRCLES];
  protected readonly worldPath = worldPath;
  protected readonly counted = counted;
}
