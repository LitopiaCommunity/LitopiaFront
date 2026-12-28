import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AnecdoteCardComponent } from '../../archive/components/anecdote-card/anecdote-card.component';
import { BannerImageComponent } from '../../archive/components/banner-image/banner-image.component';
import { KeepExploringComponent } from '../../archive/components/keep-exploring/keep-exploring.component';
import { TerrainComponent } from '../../archive/components/terrain/terrain.component';
import {
  fichePath,
  FIRST_ATLAS_WORLD,
  LIST_PATHS,
} from '../../archive/fiche-path';
import { formatNumber } from '../../archive/french-text';
import { ElytraTileComponent } from '../../elytra/elytra-tile/elytra-tile.component';
import { FooterComponent } from '../../layout/footer/footer.component';
import { CountUpDirective } from '../../motion/count-up.directive';
import { RevealDirective } from '../../motion/reveal.directive';
import { PixelIconName } from '../../pixel/icon-names';
import { PixelIconComponent } from '../../pixel/pixel-icon.component';
import { PictureContentDeliveryComponent } from '../../utils/picture-content-delivery/picture-content-delivery.component';
import { SeoService, SITE_URL } from '../../utils/seo.service';
import { coversOf, hillsOf } from '../recit/story';
import { HomeView, HomeViewService } from './home-view.service';
import { HomeWaysComponent } from './home-ways/home-ways.component';
import { SeasonCardComponent } from './season-card/season-card.component';

/**
 * The door of the archive: ten years at a glance, a story of the week, the three large views, then the seasons, each one with its
 * picture. Without the archive, the picture of the site and the ways to the other pages stay.
 */
@Component({
  selector: 'app-acceuil',
  imports: [
    AnecdoteCardComponent,
    BannerImageComponent,
    CountUpDirective,
    ElytraTileComponent,
    FooterComponent,
    HomeWaysComponent,
    KeepExploringComponent,
    PictureContentDeliveryComponent,
    PixelIconComponent,
    RevealDirective,
    RouterLink,
    SeasonCardComponent,
    TerrainComponent,
  ],
  templateUrl: './acceuil.component.html',
  styleUrl: './acceuil.component.scss',
})
export class AcceuilComponent {
  private readonly router = inject(Router);

  /** Undefined until the archive answers; null if it does not. */
  readonly view = toSignal(inject(HomeViewService).load());

  readonly home = computed(() => {
    const view = this.view();
    return view
      ? {
          ...view,
          covers: coversOf(view.seasons),
          hills: hillsOf(view.seasons),
          stories: view.seasons
            .flatMap(({ events }) => events)
            .filter(({ summary }) => summary),
          figures: figuresOf(view),
          atlasThumb:
            view.seasons.find(({ id }) => id === FIRST_ATLAS_WORLD)?.image
              ?.thumb ?? null,
        }
      : null;
  });

  protected readonly paths = LIST_PATHS;
  protected readonly formatNumber = formatNumber;

  constructor() {
    inject(SeoService).generateTags({
      title: 'Litopia, dix ans d’un serveur Minecraft',
      description:
        'L’archive de Litopia, serveur Minecraft privé francophone : quatorze saisons, leurs événements, leurs constructions, leurs joueurs, et les mondes à télécharger.',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            name: 'Litopia',
            url: SITE_URL,
            foundingDate: '2016',
            description: 'Communauté et serveur Minecraft privé francophone.',
            sameAs: [
              'https://discord.gg/DTtDnSqg7X',
              'https://github.com/LitopiaCommunity',
            ],
          },
          {
            '@type': 'WebSite',
            name: 'Litopia',
            url: SITE_URL,
            inLanguage: 'fr',
          },
        ],
      },
    });
  }

  /** From a hill of the ground to its season. */
  protected goTo(season: string) {
    void this.router.navigateByUrl(fichePath('season', season));
  }
}

interface HomeFigure {
  count: number;
  label: string;
  path: string;
  icon: PixelIconName;
}

function figuresOf({
  seasons,
  placeCount,
  playerCount,
}: HomeView): HomeFigure[] {
  const eventCount = seasons.reduce(
    (total, season) => total + season.eventCount,
    0,
  );
  return [
    {
      count: seasons.length,
      label: 'saisons',
      path: LIST_PATHS.chronicles,
      icon: 'season',
    },
    {
      count: eventCount,
      label: 'événements',
      path: LIST_PATHS.chronicles,
      icon: 'event',
    },
    {
      count: placeCount,
      label: 'lieux',
      path: LIST_PATHS.worlds,
      icon: 'place',
    },
    // The list also has members of the site that the archive does not know
    {
      count: playerCount,
      label: 'fiches de joueurs',
      path: LIST_PATHS.members,
      icon: 'player',
    },
  ];
}
