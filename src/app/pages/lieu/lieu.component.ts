import { Component, computed, inject } from '@angular/core';
import { ArchivePubliqueService, PlacePage } from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { ArchiveImageComponent } from '../../archive/components/archive-image/archive-image.component';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { EventListComponent } from '../../archive/components/event-list/event-list.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GalleryComponent } from '../../archive/components/gallery/gallery.component';
import {
  Fact,
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { placeSentence } from '../../archive/fact-sentence';
import { placeSeo } from '../../archive/fiche-seo';
import { DIMENSIONS, PLACE_TYPES } from '../../archive/labels';
import { RefTable, refsOf, refTable } from '../../archive/refs';
import { placeTrail } from '../../archive/trail';

/** The page of a place. First version: the common parts only. */
@Component({
  selector: 'app-lieu',
  imports: [
    ArchiveImageComponent,
    CitedInComponent,
    EventListComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    InfoboxComponent,
    RichTextComponent,
  ],
  templateUrl: './lieu.component.html',
})
export class LieuComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectFichePage({
    load: (slug) => this.archive.getPlacePage(slug),
    seo: placeSeo,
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
      trail: placeTrail(view),
      sentence: placeSentence(view),
      type: PLACE_TYPES[view.place.type].label,
      image: mainImage(view),
      facts: placeFacts(view, refs),
      citing: refsOf(view.citedBy, refs),
    };
  });
}

/** The archive puts the best image first, and videos last. */
function mainImage({ place, media: [first] }: PlacePage): string | null {
  return place.vignette ?? (first?.kind === 'image' ? first.src : null);
}

function placeFacts({ place }: PlacePage, refs: RefTable): Fact[] {
  const { coord } = place;
  return [
    { label: 'Monde', fiches: refsOf([place.season], refs) },
    { label: 'Type', text: PLACE_TYPES[place.type].label },
    { label: 'Bâti par', fiches: refsOf(place.owners, refs) },
    {
      label: 'Coordonnées',
      text:
        coord &&
        `${DIMENSIONS[coord.dimension]} : ${coord.x}, ${coord.y ?? '?'}, ${coord.z}`,
      // Without a known height, ~ keeps the one of the player
      copy: coord && `/tp ${coord.x} ${coord.y ?? '~'} ${coord.z}`,
    },
  ];
}
