import {
  afterRenderEffect,
  Component,
  computed,
  inject,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { Router } from '@angular/router';
import { ArchivePubliqueService, PlaceSeason } from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { ofTheDay } from '../../archive/components/anecdote-card/anecdotes';
import { injectCurrentSection } from '../../archive/components/fiche-contents/current-section';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import {
  injectGalleryOpener,
  injectGalleryViewer,
} from '../../archive/components/gallery/open-gallery';
import { KeepExploringComponent } from '../../archive/components/keep-exploring/keep-exploring.component';
import { TerrainComponent } from '../../archive/components/terrain/terrain.component';
import { TimeMapComponent } from '../../archive/components/time-map/time-map.component';
import {
  TimePosition,
  TimeStop,
} from '../../archive/components/time-map/stops';
import { listSeo } from '../../archive/fiche-seo';
import { counted, formatNumber } from '../../archive/french-text';
import { refTable } from '../../archive/refs';
import { shortLabel } from '../../archive/season-cards.service';
import { SEASON_COLORS } from '../../archive/season-colors';
import { CHRONICLES, GALLERY } from '../../archive/trail';
import { GalleryChapterComponent } from './gallery-chapter/gallery-chapter.component';
import { AskedPicture, PictureAddress } from './picture-address';
import { wallPictures } from './pictures';
import { WallMemory, WallState } from './wall-memory';

const TITLE = 'La galerie de Litopia';
const DESCRIPTION =
  'Toutes les images du serveur Minecraft Litopia, saison par saison : constructions, paysages, fêtes et captures d’époque.';

/** All the pictures of all the seasons. The page holds the best ones, the others come season by season. */
@Component({
  selector: 'app-galerie',
  imports: [
    FicheFallbackComponent,
    FicheLayoutComponent,
    GalleryChapterComponent,
    KeepExploringComponent,
    TerrainComponent,
    TimeMapComponent,
  ],
  templateUrl: './galerie.component.html',
  styleUrl: './galerie.component.scss',
  providers: [PictureAddress, WallMemory],
})
export class GalerieComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly router = inject(Router);

  readonly page = injectListPage({
    load: () => this.archive.getGalleryPage(),
    seo: () => listSeo(GALLERY, TITLE, DESCRIPTION),
  });

  /** What the template shows, once the view has arrived. */
  readonly gallery = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const seasons = view.seasons.filter(({ images }) => images.length > 0);
    // The large ones only: the page opens on one of them, another one every day
    const covers = seasons.flatMap(({ images }) =>
      images
        .filter(({ belle, ratio }) => belle && (ratio ?? 0) > 1.5)
        .slice(0, 1),
    );
    const opening = ofTheDay(covers);
    const refs = refTable(view.refs);
    return {
      seasons,
      refs,
      covers: opening
        ? [opening, ...covers.filter((cover) => cover !== opening)]
        : [],
      hills: seasons.map(({ id, shortName, imageCount }) => ({
        id,
        label: shortName,
        events: { length: imageCount },
        color: SEASON_COLORS[id as PlaceSeason],
      })),
      best: seasons.flatMap(({ images }) =>
        wallPictures(images, refs, null).map(({ image }) => image),
      ),
      lead: `${formatNumber(view.imageCount)} images prises par les joueurs, de Kraftopia à l’Ultime Saison.`,
      subtitle: `${formatNumber(view.imageCount)} images · ${counted(seasons.length, 'saison')}`,
    };
  });

  /** The same small map as the timeline; a season is as long as its pictures are many. */
  readonly stops = computed((): TimeStop[] =>
    (this.gallery()?.seasons ?? []).map(
      ({ id, name, shortName, imageCount }) => ({
        id,
        name: `${name}, ${counted(imageCount, 'image')}`,
        label: shortLabel(shortName),
        color: SEASON_COLORS[id as PlaceSeason],
        size: Math.round(Math.sqrt(imageCount)),
        marks: [],
      }),
    ),
  );
  private readonly chapters = viewChildren(GalleryChapterComponent);
  private readonly current = injectCurrentSection(this.chapters);
  private readonly currentMonth = injectCurrentSection(
    computed(() => this.chapters().flatMap((chapter) => chapter.monthViews())),
  );
  readonly position = computed((): TimePosition | null => {
    const season = this.current()?.season();
    if (!season) {
      return null;
    }
    const view = this.currentMonth();
    const month = view?.season().id === season.id ? view.month() : null;
    const isCounted = !!month && view!.isCounted();
    return {
      id: season.id,
      // Along the season, once all its pictures are counted
      progress: isCounted
        ? (month.first + month.count / 2) / season.imageCount
        : 0.5,
      label: '',
    };
  });

  protected readonly title = TITLE;
  protected readonly trail = [CHRONICLES, GALLERY];
  private readonly address = inject(PictureAddress);
  private readonly open = injectGalleryOpener();
  private readonly show = injectGalleryViewer();

  private readonly memory = inject(WallMemory);
  /** The wall is as the visitor left it, if he comes back. */
  private readonly isRebuilt = signal(!this.memory.kept);

  constructor() {
    this.memory.keepOnLeave(() => this.unfoldedPortions());
    afterRenderEffect(() => {
      const { kept } = this.memory;
      const chapters = this.chapters();
      if (kept && !this.isRebuilt() && chapters.length > 0) {
        this.rebuild(kept, chapters);
      }
    });

    // The visitor comes back from a fiche that he had opened from the viewer, or follows a link to a picture
    afterRenderEffect(() => {
      const asked = this.address.asked();
      const chapters = this.chapters();
      if (asked && this.isRebuilt() && chapters.length > 0) {
        untracked(() => this.showAgain(asked, chapters));
      }
    });
  }

  /** One of the best ones, chosen by the die. */
  protected surprise(event: MouseEvent) {
    const best = this.gallery()?.best ?? [];
    void this.open(event, best, Math.floor(Math.random() * best.length), {
      lucky: best,
      follower: this.address.followerOf(null),
    });
  }

  private unfoldedPortions(): WallState['portions'] {
    return Object.fromEntries(
      this.chapters()
        .filter((chapter) => chapter.isUnfolded())
        .map((chapter) => [chapter.season().id, chapter.portions()]),
    );
  }

  /** Called again until all the seasons are there: only then has the page its height. */
  private rebuild(
    { portions, top }: WallState,
    chapters: readonly GalleryChapterComponent[],
  ) {
    for (const chapter of chapters) {
      chapter.rebuild(portions[chapter.season().id] ?? 0);
    }
    if (chapters.every((chapter) => chapter.isSettled())) {
      window.scrollTo({ top, behavior: 'instant' });
      this.isRebuilt.set(true);
    }
  }

  private showAgain(
    { id, season }: AskedPicture,
    chapters: readonly GalleryChapterComponent[],
  ) {
    if (this.address.isShown) {
      return;
    }
    if (season) {
      const chapter = chapters.find((shown) => shown.season().id === season);
      if (chapter) {
        chapter.showPicture(id);
      } else {
        this.address.forget();
      }
      return;
    }
    const best = this.gallery()?.best ?? [];
    const index = best.findIndex((image) => image.id === id);
    if (index < 0) {
      this.address.forget();
      return;
    }
    void this.show(() => null, best, index, {
      lucky: best,
      follower: this.address.followerOf(null),
    });
  }

  /** From a hill of the ground to its season. */
  protected goTo(season: string) {
    void this.router.navigate([], { fragment: season });
  }
}
