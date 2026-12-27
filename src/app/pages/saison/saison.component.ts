import { Component, computed, inject, signal } from '@angular/core';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { EventListComponent } from '../../archive/components/event-list/event-list.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GalleryComponent } from '../../archive/components/gallery/gallery.component';
import { LevelSwitchComponent } from '../../archive/components/level-switch/level-switch.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { seasonSentence } from '../../archive/fact-sentence';
import { seasonSeo } from '../../archive/fiche-seo';
import { Level } from '../../archive/level';
import { refsOf, refTable } from '../../archive/refs';
import { seasonTrail } from '../../archive/trail';

/** The page of a season. First version: the text and the common parts only. */
@Component({
  selector: 'app-saison',
  imports: [
    CitedInComponent,
    EventListComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    LevelSwitchComponent,
    RichTextComponent,
  ],
  templateUrl: './saison.component.html',
})
export class SaisonComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectFichePage({
    load: (slug) => this.archive.getSeasonPage(slug),
    seo: seasonSeo,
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
      trail: seasonTrail(view),
      sentence: seasonSentence(view),
      citing: refsOf(view.citedBy, refs),
    };
  });

  readonly level = signal<Level>('detaille');
}
