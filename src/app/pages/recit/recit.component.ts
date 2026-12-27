import {
  afterNextRender,
  Component,
  computed,
  DOCUMENT,
  inject,
  viewChildren,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { KeepExploringComponent } from '../../archive/components/keep-exploring/keep-exploring.component';
import { LevelSwitchComponent } from '../../archive/components/level-switch/level-switch.component';
import { TerrainComponent } from '../../archive/components/terrain/terrain.component';
import { listSeo } from '../../archive/fiche-seo';
import { counted } from '../../archive/french-text';
import { countAt, Level } from '../../archive/level';
import { CHRONICLES } from '../../archive/trail';
import { ChapterComponent } from './chapter/chapter.component';
import { SeasonNavComponent } from './season-nav/season-nav.component';
import { coversOf, hillsOf, isSeason, levelFrom, totalCounts } from './story';

const TITLE = 'Les chroniques de Litopia, saison par saison';
const DESCRIPTION =
  'Dix ans d’histoire du serveur Minecraft Litopia, de Kraftopia à l’Ultime Saison, racontés saison par saison.';
const LEAD = 'Dix ans de constructions, de fêtes et de procès sur Litopia.';

/**
 * The story of the server: one chapter per season, with its large picture and its great moments. The
 * server only writes the essential; the other levels are asked chapter by chapter, in the browser.
 */
@Component({
  selector: 'app-recit',
  imports: [
    ChapterComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    KeepExploringComponent,
    LevelSwitchComponent,
    SeasonNavComponent,
    TerrainComponent,
  ],
  templateUrl: './recit.component.html',
  styleUrl: './recit.component.scss',
})
export class RecitComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly page = injectListPage({
    load: () => this.archive.getChronicles(),
    seo: () => listSeo(CHRONICLES, TITLE, DESCRIPTION),
  });

  /** What the template shows, once the view has arrived. */
  readonly story = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const chapters = view.chapters.filter(isSeason);
    const levelCounts = totalCounts(chapters);
    const essentials = countAt('essentiel', levelCounts);
    return {
      chapters,
      covers: coversOf(chapters),
      hills: hillsOf(chapters),
      levelCounts,
      subtitle: [
        counted(chapters.length, 'saison'),
        counted(essentials, 'moment essentiel', 'moments essentiels'),
      ].join(' · '),
    };
  });

  readonly level = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => levelFrom(params.get('niveau'))),
    ),
    { initialValue: 'essentiel' as Level },
  );

  readonly chapterElements = viewChildren(ChapterComponent);

  protected readonly title = TITLE;
  protected readonly lead = LEAD;
  protected readonly trail = [CHRONICLES];

  constructor() {
    const document = inject(DOCUMENT);

    // The page of the server is the essential one. What another level adds to it has moved the chapter
    // that the address names: the browser is on its way to where it was.
    afterNextRender(() => {
      const { fragment } = this.route.snapshot;
      if (fragment && this.level() !== 'essentiel') {
        document
          .getElementById(fragment)
          ?.scrollIntoView({ behavior: 'instant' });
      }
    });
  }

  /** From a hill of the ground to its season. */
  protected goTo(season: string) {
    void this.router.navigate([], {
      fragment: season,
      queryParamsHandling: 'preserve',
    });
  }

  /** In the address, so that it can be shared. The page does not move. */
  protected show(level: Level) {
    void this.router.navigate([], {
      queryParams: { niveau: level === 'essentiel' ? null : level },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      scroll: 'manual',
    });
  }
}
