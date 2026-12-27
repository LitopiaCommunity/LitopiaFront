import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ArchivePubliqueService,
  PlaceSeason,
  WorldPage,
} from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { atlasPath, LIST_PATHS, worldPath } from '../../archive/fiche-path';
import { listSeo, worldTitle } from '../../archive/fiche-seo';
import { ofWorld } from '../../archive/labels';
import { WORLDS } from '../../archive/trail';
import { TITLE_SUFFIX } from '../../utils/seo.service';

/** The Atlas of a world: for now, what leads to its places. */
@Component({
  selector: 'app-atlas',
  imports: [FicheFallbackComponent, FicheLayoutComponent, RouterLink],
  templateUrl: './atlas.component.html',
})
export class AtlasComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectFichePage({
    load: (slug) => this.archive.getWorldPage(slug),
    seo: (view) => {
      const { title, crumb, lead } = atlasTexts(view);
      return listSeo(crumb, title + TITLE_SUFFIX, lead);
    },
  });

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const { title, crumb, lead } = atlasTexts(view);
    return {
      // The worlds of the archive are its seasons and its creative servers
      season: view.world.id as PlaceSeason,
      title,
      lead,
      trail: [WORLDS, crumb],
      placesTitle: worldTitle(view),
      placesPath: worldPath(view.world.id),
    };
  });

  protected readonly circlesPath = LIST_PATHS.circles;
}

function atlasTexts({ world }: WorldPage) {
  const title = `L’Atlas ${ofWorld(world.id, world.shortName)}`;
  return {
    title,
    crumb: { name: title, path: atlasPath(world.id) },
    lead: `Le monde ${ofWorld(world.id, world.shortName)}, avec ses bases, ses villes et ses chemins.`,
  };
}
