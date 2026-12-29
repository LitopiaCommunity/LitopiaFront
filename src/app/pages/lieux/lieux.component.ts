import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchivePubliqueService, WorldCard } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { ArchiveImageComponent } from '../../archive/components/archive-image/archive-image.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { seasonYears } from '../../archive/dates';
import {
  atlasPath,
  FIRST_ATLAS_WORLD,
  LIST_PATHS,
  worldPath,
} from '../../archive/fiche-path';
import { listSeo } from '../../archive/fiche-seo';
import { capitalized, counted } from '../../archive/french-text';
import { SEASON_COLORS } from '../../archive/season-colors';
import { WORLDS } from '../../archive/trail';
import { UnfoldListDirective } from '../../motion/unfold-list.directive';
import { WorldBranchesComponent } from './world-branches/world-branches.component';

const TITLE = 'Les lieux de Litopia';
const DESCRIPTION =
  'Bases, villes, fermes et monuments : tous les lieux connus de Litopia, saison par saison, et ceux des serveurs créatifs.';

/** The seasons and the creative servers, each one leading to its places. */
@Component({
  selector: 'app-lieux',
  imports: [
    ArchiveImageComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    RouterLink,
    UnfoldListDirective,
    WorldBranchesComponent,
  ],
  templateUrl: './lieux.component.html',
  styleUrl: './lieux.component.scss',
})
export class LieuxComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectListPage({
    load: () => this.archive.getWorldCards(),
    seo: () => listSeo(WORLDS, TITLE, DESCRIPTION),
  });

  /** What the template shows, once the view has arrived. */
  readonly view = computed(() => {
    const worlds = foundView(this.page());
    return (
      worlds && {
        placeCount: worlds.reduce((sum, { placeCount }) => sum + placeCount, 0),
        parts: [
          {
            title: 'Les saisons',
            worlds: worlds.filter(({ type }) => type === 'season'),
          },
          {
            title: 'Les serveurs créatifs',
            worlds: worlds.filter(({ type }) => type === 'world'),
          },
        ].filter((part) => part.worlds.length > 0),
      }
    );
  });

  protected readonly atlasPath = atlasPath(FIRST_ATLAS_WORLD);
  protected readonly circlesPath = LIST_PATHS.circles;
  protected readonly worldPath = worldPath;
  protected readonly counted = counted;
  protected readonly colors: Record<string, string> = SEASON_COLORS;
  protected readonly title = TITLE;
  protected readonly description = DESCRIPTION;
  protected readonly trail = [WORLDS];

  /** « 2020-2021 · Minecraft 1.16.x ». The name of a creative server already gives its years. */
  protected detailOf({
    start,
    startPrecision,
    end,
    mcVersion,
  }: WorldCard): string {
    return [
      start &&
        startPrecision &&
        capitalized(seasonYears({ start, startPrecision, end })),
      mcVersion && `Minecraft ${mcVersion}`,
    ]
      .filter(Boolean)
      .join(' · ');
  }
}
