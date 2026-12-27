import { Component, computed, inject } from '@angular/core';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { EventListComponent } from '../../archive/components/event-list/event-list.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GalleryComponent } from '../../archive/components/gallery/gallery.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { playerSentence } from '../../archive/fact-sentence';
import { playerSeo } from '../../archive/fiche-seo';
import { refsOf, refTable } from '../../archive/refs';
import { playerTrail } from '../../archive/trail';

/** The page of a player. First version: the text and the common parts only. */
@Component({
  selector: 'app-membre',
  imports: [
    CitedInComponent,
    EventListComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    RichTextComponent,
  ],
  templateUrl: './membre.component.html',
})
export class MembreComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectFichePage({
    load: (slug) => this.archive.getPlayerPage(slug),
    seo: playerSeo,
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
      trail: playerTrail(view),
      sentence: playerSentence(view),
      citing: refsOf(view.citedBy, refs),
    };
  });
}
