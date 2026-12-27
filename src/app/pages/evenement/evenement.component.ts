import { Component, computed, inject } from '@angular/core';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GalleryComponent } from '../../archive/components/gallery/gallery.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { eventSentence } from '../../archive/fact-sentence';
import { eventSeo } from '../../archive/fiche-seo';
import { refsOf, refTable } from '../../archive/refs';
import { eventTrail } from '../../archive/trail';

/** The page of an event. First version: the text and the common parts only. */
@Component({
  selector: 'app-evenement',
  imports: [
    CitedInComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    RichTextComponent,
  ],
  templateUrl: './evenement.component.html',
})
export class EvenementComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectFichePage({
    load: (slug) => this.archive.getEventPage(slug),
    seo: eventSeo,
  });

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const refs = refTable(view.refs);
    return {
      ...view,
      table: refs,
      trail: eventTrail(view),
      sentence: eventSentence(view),
      citing: refsOf(view.citedBy, refs),
    };
  });
}
