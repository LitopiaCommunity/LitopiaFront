import { Component, computed, inject, linkedSignal } from '@angular/core';
import {
  ArchivePubliqueService,
  EventCard,
  FicheRef,
  GroupPage,
  Media,
} from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { ArchiveImageComponent } from '../../archive/components/archive-image/archive-image.component';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { CoverImageComponent } from '../../archive/components/cover-image/cover-image.component';
import { FicheChipsComponent } from '../../archive/components/fiche-chips/fiche-chips.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheLinkComponent } from '../../archive/components/fiche-link/fiche-link.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GalleryComponent } from '../../archive/components/gallery/gallery.component';
import {
  Fact,
  Figure,
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { LevelSwitchComponent } from '../../archive/components/level-switch/level-switch.component';
import { MomentListComponent } from '../../archive/components/moment-list/moment-list.component';
import { PictureCardComponent } from '../../archive/components/picture-card/picture-card.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { figure } from '../../archive/components/infobox/figure';
import { groupSentence } from '../../archive/fact-sentence';
import { groupSeo } from '../../archive/fiche-seo';
import { foundersOf } from '../../archive/founders';
import { formatNumber, readingTime } from '../../archive/french-text';
import { groupType } from '../../archive/labels';
import { countAt, Level, levelCountsOf } from '../../archive/level';
import { refDetail, RefTable, refsOf, refTable } from '../../archive/refs';
import { groupTrail } from '../../archive/trail';
import { chaptersOf } from './group-chapters/group-chapters';
import { GroupChaptersComponent } from './group-chapters/group-chapters.component';
import { memberCards } from './group-members/group-members';
import { GroupMembersComponent } from './group-members/group-members.component';
import { otherNames } from './group-names';
import { relationLists } from './group-relations/group-relations';
import { GroupRelationsComponent } from './group-relations/group-relations.component';
import { printed } from './group-text';
import { groupTimeline } from './group-timeline/group-timeline';
import { GroupTimelineComponent } from './group-timeline/group-timeline.component';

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

/**
 * The page of a group. The life of a group that lasted is told season by season; one that lived for a
 * single season has its great moments instead, as its presentation already tells that season.
 */
@Component({
  selector: 'app-groupe',
  imports: [
    ArchiveImageComponent,
    CitedInComponent,
    CoverImageComponent,
    FicheChipsComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheLinkComponent,
    FicheSectionComponent,
    GalleryComponent,
    GroupChaptersComponent,
    GroupMembersComponent,
    GroupRelationsComponent,
    GroupTimelineComponent,
    InfoboxComponent,
    LevelSwitchComponent,
    MomentListComponent,
    PictureCardComponent,
    RichTextComponent,
  ],
  templateUrl: './groupe.component.html',
  styleUrl: './groupe.component.scss',
})
export class GroupeComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectFichePage({
    load: (slug) => this.archive.getGroupPage(slug),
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
    const hasImage = view.media.some(({ kind }) => kind === 'image');
    const openingPlace = hasImage ? null : openingPlaceOf(places);
    const openingThumb =
      openingPlace?.thumb ?? firstImageOf(view.media)?.thumb ?? null;
    const chapters = onlySeason ? [] : chaptersOf(view, refs, openingThumb);
    const moments = chapters.length > 0 ? [] : momentsOf(view.events);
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
    const orderedPlaces = placesInOrder(places, [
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
      hasImage,
      openingPlace,
      chapters,
      momentsTitle: momentsTitleOf(moments),
      moments: hasFewPlaces ? withoutPicturesOf(places, moments) : moments,
      hasFewPlaces,
      steps: hasTimeline ? steps : [],
      hasLevels,
      levelCounts,
      firstLevel: firstLevelOf(isDetailUseful, levelCounts),
      maxSteps: hasLevels ? maxStepsOf(isDetailUseful) : Infinity,
      members,
      relations: relationLists(group, refs),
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

  // Another group starts again with its own level
  readonly level = linkedSignal<Level>(
    () => this.fiche()?.firstLevel ?? 'detaille',
  );
  /** Only at first: a level that the visitor chooses shows all that it announces. */
  readonly maxShown = computed(() => {
    const fiche = this.fiche();
    return fiche?.firstLevel === this.level() ? fiche.maxSteps : Infinity;
  });

  protected readonly formatNumber = formatNumber;
  protected readonly readingTime = readingTime;
  protected readonly Infinity = Infinity;

  /** The one season of the group is already in its infobox. */
  protected placeDetail(place: FicheRef, onlySeason: string | null): string {
    return refDetail(onlySeason ? { ...place, seasonName: null } : place);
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

function firstImageOf(media: readonly Media[]): Media | undefined {
  return media.find(({ kind }) => kind === 'image');
}

/** Without any image of its own, a group opens on one of its places; its only one is shown further down. */
function openingPlaceOf(places: readonly FicheRef[]): FicheRef | null {
  const pictured = places.filter(({ thumb }) => thumb);
  return pictured.length > 1 ? pictured[0] : null;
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

/** « Grands moments » is not for minor events. */
function momentsTitleOf(moments: readonly EventCard[]): string {
  const name = moments.some(({ level }) => level <= 2)
    ? ['Grand moment', 'Grands moments']
    : ['Événement', 'Événements'];
  return name[moments.length === 1 ? 0 : 1];
}

function momentsOf(events: readonly EventCard[]): EventCard[] {
  const important = events.filter(({ level }) => level <= 2);
  return important.length > 0 ? important : events.slice(0, MAX_MINOR_MOMENTS);
}
