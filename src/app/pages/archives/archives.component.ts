import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, tap } from 'rxjs';
import {
  ArchivePubliqueService,
  FicheRef,
  PlaceSeason,
  WorldCard,
} from '../../apis/archive-api';
import { ofTheDay } from '../../archive/components/anecdote-card/anecdotes';
import { ArchiveImageComponent } from '../../archive/components/archive-image/archive-image.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { KeepExploringComponent } from '../../archive/components/keep-exploring/keep-exploring.component';
import { OpeningBannerComponent } from '../../archive/components/opening-banner/opening-banner.component';
import { seasonYears } from '../../archive/dates';
import { atlasPath, fichePath, worldPath } from '../../archive/fiche-path';
import { capitalized, counted, typeset } from '../../archive/french-text';
import { ofWorldOfLitopia } from '../../archive/labels';
import { SEASON_COLORS } from '../../archive/season-colors';
import { WORLDS } from '../../archive/trail';
import { RevealDirective } from '../../motion/reveal.directive';
import { PixelIconComponent } from '../../pixel/pixel-icon.component';
import { SeoService } from '../../utils/seo.service';
import { injectDoNotKeepPage } from '../../utils/ssr-response';
import { Download, DOWNLOADS, isCreative } from './downloads';

/** A download, with what the archive knows of its world. */
interface WorldFile extends Download {
  color: string;
  thumb: string | null;
  /** « 2020-2021 · Minecraft 1.16.x » */
  detail: string;
  /** « 307 lieux dans l’archive » */
  places: string;
  /** Its fiche, or the list of what was built on a creative server. */
  path: string;
  /** Null: its map cannot be visited. */
  atlas: string | null;
}

/**
 * The worlds to download: those of the seasons, then the creative servers. Those that nobody has any more
 * come last, together. The files stay there when the archive does not answer.
 */
@Component({
  selector: 'app-archives',
  imports: [
    ArchiveImageComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    KeepExploringComponent,
    OpeningBannerComponent,
    PixelIconComponent,
    RevealDirective,
    RouterLink,
  ],
  templateUrl: './archives.component.html',
  styleUrl: './archives.component.scss',
})
export class ArchivesComponent {
  private readonly doNotKeepPage = injectDoNotKeepPage();

  private readonly worlds = toSignal(
    inject(ArchivePubliqueService)
      .getWorldCards()
      .pipe(
        catchError(() => of([] as WorldCard[])),
        tap((worlds) => {
          if (worlds.length === 0) {
            this.doNotKeepPage();
          }
        }),
      ),
    { initialValue: [] },
  );

  private readonly files = computed(() => {
    const worlds = new Map(this.worlds().map((world) => [world.id, world]));
    return DOWNLOADS.map((download) =>
      fileOf(download, worlds.get(download.id)),
    );
  });
  private readonly known = computed(() =>
    this.files().filter(({ size }) => size !== null),
  );
  readonly parts = computed(() => [
    {
      anchor: 'survie',
      title: 'Les saisons',
      files: this.known().filter((file) => !isCreative(file)),
    },
    {
      anchor: 'creatif',
      title: 'Les serveurs créatifs',
      files: this.known().filter(isCreative),
    },
  ]);
  readonly lost = computed(() =>
    this.files().filter(({ size }) => size === null),
  );

  /** One of the seasons that can be downloaded, another one every day. */
  readonly worldOfTheDay = computed(() => {
    const online = DOWNLOADS.filter(({ url }) => url).map(({ id }) => id);
    const world = ofTheDay(
      this.worlds().filter(
        ({ id, type, image }) =>
          type === 'season' &&
          image?.thumb &&
          online.includes(id as PlaceSeason),
      ),
    );
    return world && seasonRef(world);
  });

  protected readonly title = 'Télécharger les mondes';
  protected readonly trail = [
    WORLDS,
    { name: 'Télécharger les mondes', path: '/archives' },
  ];
  protected readonly typeset = typeset;

  constructor() {
    const online = DOWNLOADS.filter(({ url }) => url);
    const creative = online.filter(isCreative).length;
    inject(SeoService).generateTags({
      title: 'Litopia - Archives & Téléchargements',
      description: `Téléchargez les cartes de Litopia : ${online.length - creative} saisons de survie et ${creative} mondes créatifs.`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Cartes des saisons de Litopia',
        itemListElement: online.map(({ id, name, url }, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'CreativeWork',
            name,
            description: `Le monde Minecraft ${ofWorldOfLitopia(id, name)}.`,
            url,
          },
        })),
      },
    });
  }
}

function fileOf(download: Download, world: WorldCard | undefined): WorldFile {
  const { id, name } = download;
  return {
    ...download,
    name: world?.name ?? name,
    color: SEASON_COLORS[id],
    thumb: world?.image?.thumb ?? null,
    detail: world ? detailOf(world) : '',
    places: world?.placeCount
      ? `${counted(world.placeCount, 'lieu', 'lieux')} à retrouver`
      : '',
    path: isCreative(download) ? worldPath(id) : fichePath('season', id),
    atlas: world?.map ? atlasPath(id) : null,
  };
}

/** The name of a creative server already gives its years. */
function detailOf({ start, startPrecision, end, mcVersion }: WorldCard) {
  return [
    start &&
      startPrecision &&
      capitalized(seasonYears({ start, startPrecision, end })),
    mcVersion && `Minecraft ${mcVersion}`,
  ]
    .filter(Boolean)
    .join(' · ');
}

function seasonRef({ id, slug, name, image }: WorldCard): FicheRef {
  return {
    type: 'season',
    id,
    slug,
    name,
    kind: null,
    season: id as PlaceSeason,
    seasonName: null,
    date: null,
    datePrecision: null,
    dateLabel: null,
    thumb: image?.thumb ?? null,
    picture: image?.picture ?? null,
    mcUuid: null,
    summary: null,
  };
}
