import { Component, computed, inject } from '@angular/core';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheLinkComponent } from '../../archive/components/fiche-link/fiche-link.component';
import { worldSentence } from '../../archive/fact-sentence';
import { worldSeo, worldTitle } from '../../archive/fiche-seo';
import { refDetail, refsOf, refTable } from '../../archive/refs';
import { worldTrail } from '../../archive/trail';

/** All the places of a season or of a creative server. First version: a plain list. */
@Component({
  selector: 'app-lieux-monde',
  imports: [FicheFallbackComponent, FicheLayoutComponent, FicheLinkComponent],
  templateUrl: './lieux-monde.component.html',
})
export class LieuxMondeComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectFichePage({
    load: (slug) => this.archive.getWorldPage(slug),
    seo: worldSeo,
  });

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = foundView(this.page());
    return (
      view && {
        title: worldTitle(view),
        trail: worldTrail(view),
        sentence: worldSentence(view),
        places: refsOf(view.places, refTable(view.refs)),
      }
    );
  });

  protected readonly refDetail = refDetail;
}
