import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { map, Observable, of, switchMap } from 'rxjs';
import {
  ArchivePubliqueService,
  EventCard,
  FicheRef,
  Media,
  Place,
  PlacePage,
} from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { ArchiveImageComponent } from '../../archive/components/archive-image/archive-image.component';
import { BannerImageComponent } from '../../archive/components/banner-image/banner-image.component';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { CoverImageComponent } from '../../archive/components/cover-image/cover-image.component';
import { EventListComponent } from '../../archive/components/event-list/event-list.component';
import {
  FicheCardItem,
  FicheCardsComponent,
} from '../../archive/components/fiche-cards/fiche-cards.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheLinkComponent } from '../../archive/components/fiche-link/fiche-link.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import {
  GalleryComponent,
  galleryMedia,
} from '../../archive/components/gallery/gallery.component';
import {
  Fact,
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { MomentListComponent } from '../../archive/components/moment-list/moment-list.component';
import {
  fanSizeOf,
  PictureFanComponent,
} from '../../archive/components/picture-fan/picture-fan.component';
import { PlayerListComponent } from '../../archive/components/player-list/player-list.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { placeSentence } from '../../archive/fact-sentence';
import { galleryOf } from '../../archive/gallery-order';
import {
  fichePath,
  LIST_PATHS,
  LIVE_ATLAS_WORLD,
  worldPath,
} from '../../archive/fiche-path';
import { placeSeo } from '../../archive/fiche-seo';
import { counted, formatNumber } from '../../archive/french-text';
import {
  DIMENSIONS,
  ofWorld,
  PLACE_VERSION_STATES,
  placeType,
  ROUTE_KINDS,
} from '../../archive/labels';
import { insideOf, NO_TREE, PlaceTree } from '../../archive/place-tree';
import { PlaceTrees } from '../../archive/place-trees.service';
import { RefTable, refsOf, refTable } from '../../archive/refs';
import { placeTrail, worldName } from '../../archive/trail';
import { RevealDirective } from '../../motion/reveal.directive';
import { RuntimeConfigService } from '../../runtime-config.service';
import { AtlasLink, atlasLinkTo } from '../../map/atlas-link';
import { PartOfComponent } from './part-of/part-of.component';
import { PlaceOpeningComponent } from './place-opening/place-opening.component';
import { sightsOf } from './place-opening/place-sights';
import { PlaceInsideComponent } from './place-inside/place-inside.component';

/** In pixels: a smaller picture is too blurred to open the page. It then stays on the side. */
const MIN_OPENING_WIDTH = 1280;
/** In letters: a longer description only shows its first paragraph. */
const LONG_DESCRIPTION = 900;
/** Up to this number of events, each one has its large picture. */
const MAX_MOMENTS = 3;
/** Beyond, the events that are shown before « Voir les autres événements ». */
const MAX_FIRST_EVENTS = 6;

/** The view of the archive, and which place holds which around this one. */
interface PlaceWithTree extends PlacePage {
  tree: PlaceTree;
}

/**
 * The page of a place: the place itself in 3D, when there is a map of its world, what it is, who built it and where, the spawn or the village that it belongs to,
 * what it holds, then its other versions, what happened there and what is around. Most places only have a few lines and a picture.
 */
@Component({
  selector: 'app-lieu',
  imports: [
    ArchiveImageComponent,
    BannerImageComponent,
    CitedInComponent,
    CoverImageComponent,
    EventListComponent,
    FicheCardsComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheLinkComponent,
    FicheSectionComponent,
    GalleryComponent,
    InfoboxComponent,
    MomentListComponent,
    PartOfComponent,
    PictureFanComponent,
    PlaceInsideComponent,
    PlaceOpeningComponent,
    PlayerListComponent,
    RevealDirective,
    RichTextComponent,
    RouterLink,
  ],
  templateUrl: './lieu.component.html',
  styleUrl: './lieu.component.scss',
})
export class LieuComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly placeTrees = inject(PlaceTrees);
  private readonly runtimeConfig = inject(RuntimeConfigService);

  readonly page = injectFichePage({
    load: (slug) =>
      this.archive
        .getPlacePage(slug)
        .pipe(switchMap((view) => this.withTree(view))),
    seo: placeSeo,
  });

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const { place } = view;
    const refs = refTable(view.refs);
    const world = worldName(place.season, refs);
    const opening = view.media.find(({ kind }) => kind === 'image');
    const moments = momentsOf(view.events, opening);
    const versionCards = versionCardsOf(place, refs);
    const siblings = (place.parent && view.tree[place.parent]) || [];
    const parent = (place.parent && refs.get(place.parent)) || null;
    const isSibling = (id: string) => siblings.includes(id);
    // The page already shows what is inside
    const inside = insideOf(place.id, view.tree);
    const isAround = (id: string) => !isSibling(id) && !inside.includes(id);
    const gallery = galleryOf(view.media, [
      opening?.thumb,
      ...moments.map(({ thumb }) => thumb),
    ]);
    const imageCount = galleryMedia(gallery).length;
    const isOpeningLarge = (opening?.w ?? 0) >= MIN_OPENING_WIDTH;
    const sights = this.runtimeConfig.isMap3dOn ? sightsOf(view, refs) : [];
    return {
      ...view,
      table: refs,
      trail: placeTrail(view),
      sentence: placeSentence(view),
      type: placeType(place.type).label,
      world,
      ofWorld: ofWorld(place.season, world),
      hasCover: !!opening,
      isOpeningLarge,
      sights,
      // On a map, the page opens on it, even without a large picture
      banner: bannerOf(view.media, isOpeningLarge, sights.length > 0),
      foldAfter:
        (place.description?.length ?? 0) > LONG_DESCRIPTION ? 1 : Infinity,
      facts: placeFacts(place, refs),
      atlas: atlasLinkOf(view),
      isLive: place.season === LIVE_ATLAS_WORLD,
      versionsTitle: versionsTitle(
        place.season,
        versionCards.map(({ fiche }) => fiche.season),
      ),
      versionCards,
      openingThumb: opening?.thumb,
      parent,
      siblingCount: Math.max(0, siblings.length - 1),
      siblingCards: cardsAround(view, refs, isSibling),
      childRefs: refsOf(view.children, refs),
      roads: roadsOf(view, refs),
      ownerRefs: refsOf(place.owners, refs),
      // Alone, the owners are already in the infobox
      inhabitantRefs: refsOf(place.contributors, refs),
      moments,
      otherEvents: view.events.filter(
        ({ id }) => !moments.some((moment) => moment.id === id),
      ),
      eventSeasons: view.events.some(({ season }) => season !== place.season)
        ? refs
        : undefined,
      gallery,
      fanSize: fanSizeOf(imageCount),
      isNearby: view.neighbours.some(
        ({ place: id, distance }) => distance !== null && isAround(id),
      ),
      neighbourCards: cardsAround(view, refs, isAround),
      citing: refsOf(view.citedBy, refs),
    };
  });

  protected readonly maxFirstEvents = MAX_FIRST_EVENTS;
  protected readonly formatNumber = formatNumber;
  protected readonly fichePath = fichePath;
  protected readonly worldPath = worldPath;
  protected readonly circlesPath = LIST_PATHS.circles;

  /** A place on its own needs no tree: nothing more is asked for it. */
  private withTree(view: PlacePage): Observable<PlaceWithTree> {
    const { place, children } = view;
    const tree$ =
      place.parent || children.length > 0
        ? this.placeTrees.around(place)
        : of(NO_TREE);
    return tree$.pipe(map((tree) => ({ ...view, tree })));
  }
}

/** An empty one is a banner without a picture; none, and the title is above the text. */
function bannerOf(
  media: readonly Media[],
  isLarge: boolean,
  isOnMap: boolean,
): readonly Media[] | undefined {
  if (isLarge) {
    return media;
  }
  return isOnMap ? [] : undefined;
}

/** Only for a place that is on the map of its own world, and a map with its constructions. */
function atlasLinkOf({ place, placeViews }: PlacePage): AtlasLink | null {
  // The archive has no map of the world that is open, but the Atlas shows it
  if (place.season === LIVE_ATLAS_WORLD) {
    const { id, coord } = place;
    return coord && atlasLinkTo({ place: id, coord }, place.season);
  }
  const own = placeViews.find((view) => view.place === place.id);
  return own && !own.map.terrainOnly ? atlasLinkTo(own, place.season) : null;
}

function placeFacts(place: Place, refs: RefTable): Fact[] {
  const { coord } = place;
  return [
    { label: 'Monde', fiches: refsOf([place.season], refs) },
    {
      label: place.type === 'naturel' ? 'Lié à' : 'Bâti par',
      fiches: refsOf(place.owners, refs),
    },
    {
      label: 'Coordonnées',
      text: coord && [coord.x, coord.y ?? '?', coord.z].join(' / '),
      // Without a known height, ~ keeps the one of the player
      copy: coord && `/tp ${coord.x} ${coord.y ?? '~'} ${coord.z}`,
    },
    // Almost all of them are in the Overworld
    {
      label: 'Dimension',
      text:
        coord && coord.dimension !== 'overworld'
          ? DIMENSIONS[coord.dimension]
          : null,
    },
    {
      label: 'Situé dans',
      fiches: place.parent ? refsOf([place.parent], refs) : [],
    },
    {
      label: place.groups.length > 1 ? 'Groupes' : 'Groupe',
      fiches: refsOf(place.groups, refs),
    },
    { label: 'Type', text: placeType(place.type).label },
    {
      label: place.aliases.length > 1 ? 'Autres noms' : 'Autre nom',
      text: place.aliases.join(', '),
    },
  ];
}

/** « Base · à 98 blocs », for the neighbours that `isKept` keeps. */
function cardsAround(
  { neighbours }: PlacePage,
  refs: RefTable,
  isKept: (id: string) => boolean,
): FicheCardItem[] {
  return neighbours
    .filter(({ place }) => isKept(place))
    .flatMap(({ place, distance }) =>
      refsOf([place], refs).map((fiche) => ({
        fiche,
        detail: [
          placeType(fiche.kind).label,
          distance !== null && awayBy(distance),
        ]
          .filter(Boolean)
          .join(' · '),
      })),
    );
}

/** « Sa version en créatif » for a place of a season, « Sa version en survie » for a creative one. */
function versionsTitle(
  season: string,
  otherSeasons: readonly (string | null)[],
): string {
  const isCreative = (world: string | null) => !!world?.startsWith('crea-');
  if (!isCreative(season)) {
    return otherSeasons.length > 1
      ? 'Ses versions en créatif'
      : 'Sa version en créatif';
  }
  return otherSeasons.some(isCreative)
    ? 'Ses autres versions'
    : 'Sa version en survie';
}

/** « Créatif 2019-2021 · identique »: the world of a version matters more than its type. */
function versionCardsOf({ versions }: Place, refs: RefTable): FicheCardItem[] {
  return versions.flatMap(({ place, state, confidence }) =>
    refsOf([place], refs).map((fiche) => ({
      fiche,
      detail: [
        fiche.seasonName,
        state && PLACE_VERSION_STATES[state].toLowerCase(),
        confidence !== 'sûr' && 'rapprochement probable',
      ]
        .filter(Boolean)
        .join(' · '),
    })),
  );
}

/** « à 98 blocs », never cut at the end of a line. */
function awayBy(distance: number): string {
  return `à ${counted(distance, 'bloc')}`.replace(/ /g, '\u00a0');
}

interface Road {
  id: string;
  name: string;
  /** « Route de glace · Nether · 449 blocs » */
  detail: string;
  destinations: FicheRef[];
}

function roadsOf({ routes, place }: PlacePage, refs: RefTable): Road[] {
  return routes.map((route) => ({
    id: route.id,
    name: route.name,
    detail: [
      ROUTE_KINDS[route.kind],
      DIMENSIONS[route.dimension],
      counted(Math.round(route.length), 'bloc'),
    ].join(' · '),
    destinations: refsOf(
      route.places.filter((id) => id !== place.id),
      refs,
      // Some roads are also places, that would lead to themselves
    ).filter(({ name }) => name !== route.name),
  }));
}

/**
 * The events told with a large picture: all of them when they are few, otherwise the most important.
 * The picture that opens the page is not shown twice.
 */
function momentsOf(
  events: readonly EventCard[],
  opening: Media | undefined,
): EventCard[] {
  const moments =
    events.length <= MAX_MOMENTS
      ? events
      : events.filter(({ level }) => level <= 2).slice(0, MAX_MOMENTS);
  return moments.map((event) =>
    event.thumb && event.thumb === opening?.thumb
      ? { ...event, thumb: null }
      : event,
  );
}
