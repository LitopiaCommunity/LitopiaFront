import { isPlatformServer } from '@angular/common';
import {
  Component,
  computed,
  inject,
  linkedSignal,
  PLATFORM_ID,
} from '@angular/core';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import {
  ArchivePubliqueService,
  EventCard,
  FicheRef,
  GroupPage,
  Media,
} from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import {
  activityBySeason,
  activityOf,
} from '../../archive/components/activity-chart/activity';
import { ActivityChartComponent } from '../../archive/components/activity-chart/activity-chart.component';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { FicheCardComponent } from '../../archive/components/fiche-card/fiche-card.component';
import { FicheChipsComponent } from '../../archive/components/fiche-chips/fiche-chips.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GalleryComponent } from '../../archive/components/gallery/gallery.component';
import {
  Fact,
  Figure,
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { GroupNetworkComponent } from '../../archive/components/group-network/group-network.component';
import { LevelSwitchComponent } from '../../archive/components/level-switch/level-switch.component';
import { MomentListComponent } from '../../archive/components/moment-list/moment-list.component';
import { fillsWindow } from '../../archive/components/opening-banner/fills-window';
import { OpeningBannerComponent } from '../../archive/components/opening-banner/opening-banner.component';
import {
  galleryFanSize,
  PictureFanComponent,
} from '../../archive/components/picture-fan/picture-fan.component';
import { PictureCardComponent } from '../../archive/components/picture-card/picture-card.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { figure } from '../../archive/components/infobox/figure';
import { TerrainComponent } from '../../archive/components/terrain/terrain.component';
import { FactionsLoader } from '../../archive/factions/factions-loader.service';
import { groupPageNetwork } from '../../archive/factions/group-page-network';
import { groupSentence } from '../../archive/fact-sentence';
import { groupSeo } from '../../archive/fiche-seo';
import { foundersOf } from '../../archive/founders';
import { unseenFirst } from '../../archive/gallery-order';
import {
  counted,
  formatNumber,
  readingTime,
  typeset,
} from '../../archive/french-text';
import { groupType } from '../../archive/labels';
import { countAt, Level, levelCountsOf } from '../../archive/level';
import { RecentViews } from '../../archive/recent-views.service';
import { SeasonCards } from '../../archive/season-cards.service';
import { refDetail, RefTable, refsOf, refTable } from '../../archive/refs';
import { groupTrail } from '../../archive/trail';
import { RevealDirective } from '../../motion/reveal.directive';
import { freshRequest } from '../../utils/fresh-request';
import { injectTransferred } from '../../utils/transferred';
import { greatMoments } from '../../archive/great-moments';
import { MapEngine } from '../../map/map-engine';
import { PlaceMapCardsComponent } from '../../map/place-map/place-map-cards/place-map-cards.component';
import { chaptersOf } from './group-chapters/group-chapters';
import { GroupChaptersComponent } from './group-chapters/group-chapters.component';
import { memberCards } from './group-members/group-members';
import { GroupMembersComponent } from './group-members/group-members.component';
import { otherNames } from './group-names';
import { printed } from './group-text';
import { groupTimeline } from './group-timeline/group-timeline';
import { GroupTimelineComponent } from './group-timeline/group-timeline.component';
import {
  completed,
  lightened,
  withoutCardSizes,
} from '../../archive/light-view';
import { OtherGroupsComponent } from './other-groups/other-groups.component';

/** In characters: a longer text is folded after its first paragraph. */
const LONG_TEXT = 2800;
/** Up to this number of dates, they are all shown, without a choice of level. */
const FEW_STEPS = 10;
/** With fewer important dates than this, they say too little on their own. */
const FEW_DETAILS = 5;
/** Beyond this number of important dates, the timeline opens on the essential ones. */
const MANY_STEPS = 30;
/** When the timeline opens on everything, it only shows the first dates. */
const MAX_FIRST_STEPS = 12;
/** Without any important event, the first ones are told. */
const MAX_MINOR_MOMENTS = 3;
/** Up to this number, the places have large cards. */
const FEW_PLACES = 2;
/** Two rows of three. The others are only named. */
const MAX_PLACES = 6;
/** Up to this number, the members stand beside the presentation. */
const MAX_BESIDE_TEXT = 12;

/**
 * The page of a group: its picture, a few of its great moments, its life. The one of a group that lasted
 * is told season by season; the presentation of the others already tells their only season.
 */
@Component({
  selector: 'app-groupe',
  imports: [
    ActivityChartComponent,
    CitedInComponent,
    FicheCardComponent,
    FicheChipsComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    GroupChaptersComponent,
    GroupMembersComponent,
    GroupNetworkComponent,
    GroupTimelineComponent,
    InfoboxComponent,
    LevelSwitchComponent,
    MomentListComponent,
    OpeningBannerComponent,
    OtherGroupsComponent,
    PictureCardComponent,
    PictureFanComponent,
    PlaceMapCardsComponent,
    RevealDirective,
    RichTextComponent,
    TerrainComponent,
  ],
  templateUrl: './groupe.component.html',
  styleUrl: './groupe.component.scss',
})
export class GroupeComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);
  private readonly router = inject(Router);
  private readonly mapEngine = inject(MapEngine);
  private readonly isServer = isPlatformServer(inject(PLATFORM_ID));
  private readonly transferred = injectTransferred();
  private readonly factions = inject(FactionsLoader);
  private readonly seasonCards = inject(SeasonCards);

  readonly page = injectFichePage({
    load: (slug) =>
      this.recent.get(`group/${slug}`, () =>
        this.transferred(`group/${slug}`, () =>
          this.archive.getGroupPage(slug, 'body', false, freshRequest()).pipe(
            map(lightened),
            map((view) => (this.isServer ? withoutCardSizes(view) : view)),
          ),
        ).pipe(map(completed)),
      ),
    seo: groupSeo,
  });

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const { group } = view;
    const refs = refTable(view.refs);
    const onlySeason = group.seasons.length === 1 ? group.seasons[0] : null;
    const places = refsOf(group.places, refs);
    const opening = openingOf(view.media);
    const openingPlace = opening
      ? null
      : (places.find(({ thumb }) => thumb) ?? null);
    const openingThumb = opening?.thumb ?? openingPlace?.thumb ?? null;
    const moments = momentsOf(view.events, !onlySeason);
    const chapters = onlySeason
      ? []
      : chaptersOf(view, refs, [
          openingThumb,
          ...moments.map(({ thumb }) => thumb),
        ]);
    const hasFewPlaces = places.length <= FEW_PLACES;
    const steps = groupTimeline(view, refs);
    // Otherwise it would only repeat them
    const hasTimeline = steps.length > moments.length;
    const levelCounts = levelCountsOf(steps);
    // Nor would « Détaillé », or it would be almost empty: the timeline then opens on « Tout »
    const isDetailUseful =
      countAt('detaille', levelCounts) >= FEW_DETAILS &&
      steps.some(
        ({ level, event }) => level <= 2 && event && !moments.includes(event),
      );
    const hasLevels = hasTimeline && steps.length > FEW_STEPS;
    const onMap = this.mapEngine.isOn
      ? view.placeViews.filter(({ place }) => refs.has(place))
      : [];
    const isOnMap = ({ id }: FicheRef) =>
      onMap.some(({ place }) => place === id);
    const otherPlaces = places.filter((place) => !isOnMap(place));
    const orderedPlaces = placesInOrder(otherPlaces, [
      openingThumb,
      ...chapters.map(({ illustration }) => illustration?.thumb),
    ]);
    const members = memberCards(group, refs);
    return {
      ...view,
      onlySeason,
      table: refs,
      trail: groupTrail(view),
      sentence: groupSentence(view),
      type: groupType(group.type).label,
      doctrine: group.doctrine && printed(group.doctrine),
      isLong: (group.description?.length ?? 0) > LONG_TEXT,
      // The presentation of a single season does not say what it changed
      implications: onlySeason
        ? printed(group.bySeason[0]?.implications ?? '')
        : '',
      // Without the members beside it, a short text would leave half of the page empty
      isPair:
        !!group.description &&
        members.length > 0 &&
        members.length <= MAX_BESIDE_TEXT,
      opening,
      openingPlace,
      openingThumb,
      onlyPlace:
        places.length === 1
          ? onMap.length > 0
            ? places[0]
            : openingPlace
          : null,
      onMap,
      isFramed: opening ? !fillsWindow(opening) : !!openingPlace,
      // Without a picture of its own, the page has a lower opening
      banner: opening ? [opening] : [],
      // Never twice the same large picture
      largePictures: view.media.filter((media) => media !== opening),
      gallery: unseenFirst(view.media, [
        openingThumb,
        ...moments.map(({ thumb }) => thumb),
      ]),
      fanSize: galleryFanSize(view.media),
      chapters,
      momentsTitle: momentsTitleOf(moments),
      moments: hasFewPlaces ? withoutPicturesOf(places, moments) : moments,
      hasFewPlaces,
      steps: hasTimeline ? steps : [],
      // They have no fiche: only the timeline counts them
      ownStepCount: hasTimeline ? steps.length - view.events.length : 0,
      seasonBars: hasTimeline
        ? activityBySeason(view.events, refsOf(group.seasons, refs))
        : [],
      hasLevels,
      levelCounts,
      firstLevel: firstLevelOf(isDetailUseful, levelCounts),
      maxSteps: hasLevels ? maxStepsOf(isDetailUseful) : Infinity,
      members,
      network: groupPageNetwork(view),
      placeCount: places.length,
      mainPlaces: orderedPlaces.slice(0, MAX_PLACES),
      otherPlaces: orderedPlaces.slice(MAX_PLACES),
      figures: groupFigures(view, {
        memberCount: members.length,
        chapterCount: chapters.length,
        placeCount: places.length,
        eventAnchor: hasTimeline ? 'chronologie' : 'moments',
      }),
      facts: groupFacts(view, refs),
      citing: refsOf(view.citedBy, refs),
    };
  });

  /** At most one: a list, so that the page of another group is a new one. */
  readonly fiches = computed(() => {
    const fiche = this.fiche();
    return fiche ? [fiche] : [];
  });

  // Another group starts again with its own level
  readonly level = linkedSignal<Level>(
    () => this.fiche()?.firstLevel ?? 'detaille',
  );
  /** Only at first: a level that the visitor chooses shows all that it announces. */
  readonly maxShown = computed(() => {
    const fiche = this.fiche();
    return fiche?.firstLevel === this.level() ? fiche.maxSteps : Infinity;
  });

  /** The season chosen on the chart. Another level, or another group, shows them all again. */
  readonly season = linkedSignal<unknown, string | null>({
    source: () => [this.fiche(), this.level()],
    computation: () => null,
  });
  private readonly seasonBar = computed(() =>
    this.fiche()?.seasonBars.find(({ id }) => id === this.season()),
  );
  private readonly seasonEvents = computed(() => this.seasonBar()?.events);
  /** Of the chart of its months. The page of a single season already has its colour. */
  readonly seasonColor = computed(() => this.seasonBar()?.color);
  /** The months of the chosen season, or of the only one, when they are worth a chart. */
  readonly months = computed(() => {
    const fiche = this.fiche();
    return activityOf(
      this.seasonEvents() ?? (fiche?.onlySeason ? fiche.events : []),
    );
  });
  readonly month = linkedSignal<unknown, string | null>({
    source: () => [this.fiche(), this.level(), this.season()],
    computation: () => null,
  });
  /** Only what the chosen bar counts, whatever its level. */
  readonly chosenSteps = computed(() => {
    const events =
      this.months().find(({ id }) => id === this.month())?.events ??
      this.seasonEvents();
    const ids = new Set(events?.map(({ id }) => id));
    return events && this.fiche()?.steps.filter(({ id }) => ids.has(id));
  });

  protected readonly seasons = this.seasonCards.all;
  protected readonly loadAllTies = () => this.factions.load();
  protected readonly counted = counted;
  protected readonly formatNumber = formatNumber;
  protected readonly readingTime = readingTime;
  protected readonly typeset = typeset;
  protected readonly Infinity = Infinity;

  constructor() {
    this.seasonCards.load();
  }

  /** The one season of the group is already in its infobox. */
  protected placeDetail(place: FicheRef, onlySeason: string | null): string {
    return refDetail(onlySeason ? { ...place, seasonName: null } : place);
  }

  /** From a hill of the ground to its season, in the timeline. */
  protected showSeason(season: string) {
    this.season.set(season);
    void this.router.navigate([], {
      fragment: 'chronologie',
      queryParamsHandling: 'preserve',
    });
  }
}

function groupFigures(
  view: GroupPage,
  counts: {
    memberCount: number;
    chapterCount: number;
    placeCount: number;
    eventAnchor: string;
  },
): Figure[] {
  return [
    figure(counts.chapterCount, 'saison', 'saisons', 'saisons'),
    figure(counts.memberCount, 'membre', 'membres', 'membres'),
    figure(view.events.length, 'événement', 'événements', counts.eventAnchor),
    figure(counts.placeCount, 'lieu', 'lieux', 'lieux'),
  ].filter(({ count }) => count > 0);
}

function groupFacts({ group }: GroupPage, refs: RefTable): Fact[] {
  return [
    { label: 'Fondation', fiches: refsOf(foundersOf(group), refs) },
    {
      label: group.seasons.length > 1 ? 'Saisons' : 'Saison',
      fiches: refsOf(group.seasons, refs),
    },
    { label: 'Autres noms', text: otherNames(group).join(', ') },
  ];
}

/** The first picture that is large enough, or else the first one, that a frame then holds. */
function openingOf(media: readonly Media[]): Media | null {
  const images = media.filter(
    ({ kind, sensitive }) => kind === 'image' && !sensitive,
  );
  return images.find(fillsWindow) ?? images[0] ?? null;
}

/** Those with a picture first, beginning with what the page has not shown yet. */
function placesInOrder(
  places: readonly FicheRef[],
  seen: readonly (string | null | undefined)[],
): FicheRef[] {
  const pictured = places.filter(({ thumb }) => thumb);
  return [
    ...pictured.filter(({ thumb }) => !seen.includes(thumb)),
    ...pictured.filter(({ thumb }) => seen.includes(thumb)),
    ...places.filter(({ thumb }) => !thumb),
  ];
}

/** The large card of a place shows the same picture further down. */
function withoutPicturesOf(
  places: readonly FicheRef[],
  events: readonly EventCard[],
): EventCard[] {
  return events.map((event) =>
    places.some(({ thumb }) => thumb === event.thumb)
      ? { ...event, thumb: null }
      : event,
  );
}

function maxStepsOf(isDetailUseful: boolean): number {
  return isDetailUseful ? MANY_STEPS : MAX_FIRST_STEPS;
}

function firstLevelOf(
  isDetailUseful: boolean,
  levelCounts: Record<string, number>,
): Level {
  if (!isDetailUseful) {
    return 'tout';
  }
  return countAt('detaille', levelCounts) > MANY_STEPS &&
    countAt('essentiel', levelCounts) > 0
    ? 'essentiel'
    : 'detaille';
}

/** « Temps forts » is not for minor events. */
function momentsTitleOf(moments: readonly EventCard[]): string {
  const name = moments.some(({ level }) => level <= 2)
    ? ['Temps fort', 'Temps forts']
    : ['Événement', 'Événements'];
  return name[moments.length === 1 ? 0 : 1];
}

/** A group that lasted has too many of them: a few are chosen all along its life. */
function momentsOf(
  events: readonly EventCard[],
  hasLasted: boolean,
): EventCard[] {
  if (hasLasted) {
    return greatMoments(events);
  }
  const important = events.filter(({ level }) => level <= 2);
  return important.length > 0 ? important : events.slice(0, MAX_MINOR_MOMENTS);
}
