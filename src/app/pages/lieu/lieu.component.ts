import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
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
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { CoverImageComponent } from '../../archive/components/cover-image/cover-image.component';
import { EventListComponent } from '../../archive/components/event-list/event-list.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheLinkComponent } from '../../archive/components/fiche-link/fiche-link.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GalleryComponent } from '../../archive/components/gallery/gallery.component';
import {
  Fact,
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { MomentListComponent } from '../../archive/components/moment-list/moment-list.component';
import { PlayerListComponent } from '../../archive/components/player-list/player-list.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { placeSentence } from '../../archive/fact-sentence';
import { worldPath } from '../../archive/fiche-path';
import { placeSeo } from '../../archive/fiche-seo';
import { counted, formatNumber } from '../../archive/french-text';
import {
  DIMENSIONS,
  ofWorld,
  PLACE_VERSION_STATES,
  placeType,
  ROUTE_KINDS,
} from '../../archive/labels';
import { RefTable, refsOf, refTable } from '../../archive/refs';
import { placeTrail, worldName } from '../../archive/trail';
import { RuntimeConfigService } from '../../runtime-config.service';
import { liveMapUrl } from './live-map';
import {
  PlaceCard,
  PlaceCardsComponent,
} from './place-cards/place-cards.component';

/** In pixels: a smaller picture is too blurred to open the page. It then stays on the side. */
const MIN_OPENING_WIDTH = 1280;
/** In letters: a longer description only shows its first paragraph. */
const LONG_DESCRIPTION = 900;
/** Up to this number of events, each one has its large picture. */
const MAX_MOMENTS = 3;
/** Beyond, the events that are shown before « Voir les autres événements ». */
const MAX_FIRST_EVENTS = 6;

/**
 * The page of a place: what it is, who built it and where, then its other versions, what it holds, what
 * happened there and what is around. Most places only have a few lines and a picture.
 */
@Component({
  selector: 'app-lieu',
  imports: [
    ArchiveImageComponent,
    CitedInComponent,
    CoverImageComponent,
    EventListComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheLinkComponent,
    FicheSectionComponent,
    GalleryComponent,
    InfoboxComponent,
    MomentListComponent,
    PlaceCardsComponent,
    PlayerListComponent,
    RichTextComponent,
    RouterLink,
  ],
  templateUrl: './lieu.component.html',
  styleUrl: './lieu.component.scss',
})
export class LieuComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly runtimeConfig = inject(RuntimeConfigService);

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
    const { place } = view;
    const refs = refTable(view.refs);
    const world = worldName(place.season, refs);
    const opening = view.media.find(({ kind }) => kind === 'image');
    const moments = momentsOf(view.events, opening);
    const versionCards = versionCardsOf(place, refs);
    return {
      ...view,
      table: refs,
      trail: placeTrail(view),
      sentence: placeSentence(view),
      type: placeType(place.type).label,
      world,
      ofWorld: ofWorld(place.season, world),
      hasCover: !!opening,
      isOpeningLarge: (opening?.w ?? 0) >= MIN_OPENING_WIDTH,
      foldAfter:
        (place.description?.length ?? 0) > LONG_DESCRIPTION ? 1 : Infinity,
      facts: placeFacts(place, refs),
      mapUrl: liveMapUrl(place, this.runtimeConfig.blueMapUrl),
      versionsTitle: versionsTitle(
        place.season,
        versionCards.map(({ fiche }) => fiche.season),
      ),
      versionCards,
      childCards: view.children.flatMap((id) => cardOf(id, refs)),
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
      gallery: galleryOf(view.media, [
        opening?.thumb,
        ...moments.map(({ thumb }) => thumb),
      ]),
      isNearby: view.neighbours.some(({ distance }) => distance !== null),
      neighbourCards: view.neighbours.flatMap(({ place: id, distance }) =>
        cardOf(id, refs, distance === null ? null : awayBy(distance)),
      ),
      citing: refsOf(view.citedBy, refs),
    };
  });

  protected readonly maxFirstEvents = MAX_FIRST_EVENTS;
  protected readonly formatNumber = formatNumber;
  protected readonly worldPath = worldPath;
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
    { label: 'Alias', text: place.aliases.join(', ') },
  ];
}

/** « Base · à 98 blocs ». Nothing for a fiche that the view does not name. */
function cardOf(
  id: string,
  refs: RefTable,
  detail: string | null = null,
): PlaceCard[] {
  return refsOf([id], refs).map((fiche) => ({
    fiche,
    detail: [placeType(fiche.kind).label, detail].filter(Boolean).join(' · '),
  }));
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
function versionCardsOf({ versions }: Place, refs: RefTable): PlaceCard[] {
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

/** What the page has not shown yet comes first. Empty if it has already shown everything. */
function galleryOf(
  media: readonly Media[],
  seen: readonly (string | null | undefined)[],
): Media[] {
  const isSeen = ({ thumb }: Media) => !!thumb && seen.includes(thumb);
  const unseen = media.filter((item) => !isSeen(item));
  return unseen.length > 0 ? [...unseen, ...media.filter(isSeen)] : [];
}
