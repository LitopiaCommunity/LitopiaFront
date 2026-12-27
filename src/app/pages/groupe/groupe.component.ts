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
import { groupSentence } from '../../archive/fact-sentence';
import { groupSeo } from '../../archive/fiche-seo';
import { GROUP_TYPES } from '../../archive/labels';
import { refsOf, refTable } from '../../archive/refs';
import { groupTrail } from '../../archive/trail';

/** The page of a group. First version: the text and the common parts only. */
@Component({
  selector: 'app-groupe',
  imports: [
    CitedInComponent,
    EventListComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    RichTextComponent,
  ],
  templateUrl: './groupe.component.html',
})
export class GroupeComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectFichePage({
    load: (slug) => this.archive.getGroupPage(slug),
    seo: groupSeo,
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
      trail: groupTrail(view),
      sentence: groupSentence(view),
      type: GROUP_TYPES[view.group.type].label,
      citing: refsOf(view.citedBy, refs),
    };
  });
}
