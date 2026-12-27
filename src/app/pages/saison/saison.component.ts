import { Component, computed, inject, linkedSignal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  EventCard,
  FicheRef,
  Media,
  Season,
  SeasonPage,
} from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { activityOf } from '../../archive/components/activity-chart/activity';
import { ActivityChartComponent } from '../../archive/components/activity-chart/activity-chart.component';
import { AnecdoteCardComponent } from '../../archive/components/anecdote-card/anecdote-card.component';
import { anecdotesOf } from '../../archive/components/anecdote-card/anecdotes';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { CoverImageComponent } from '../../archive/components/cover-image/cover-image.component';
import { EventListComponent } from '../../archive/components/event-list/event-list.component';
import { FicheChipsComponent } from '../../archive/components/fiche-chips/fiche-chips.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import {
  GalleryComponent,
  galleryMedia,
} from '../../archive/components/gallery/gallery.component';
import {
  Fact,
  Figure,
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { LevelSwitchComponent } from '../../archive/components/level-switch/level-switch.component';
import { MomentListComponent } from '../../archive/components/moment-list/moment-list.component';
import { NextChapterComponent } from '../../archive/components/next-chapter/next-chapter.component';
import { PictureCardComponent } from '../../archive/components/picture-card/picture-card.component';
import {
  MIN_FAN,
  PictureFanComponent,
} from '../../archive/components/picture-fan/picture-fan.component';
import { PlayerListComponent } from '../../archive/components/player-list/player-list.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { TerrainComponent } from '../../archive/components/terrain/terrain.component';
import { seasonPeriod, seasonYears } from '../../archive/dates';
import { seasonSentence } from '../../archive/fact-sentence';
import { worldPath } from '../../archive/fiche-path';
import { seasonSeo } from '../../archive/fiche-seo';
import {
  capitalized,
  counted,
  formatNumber,
  readingTime,
} from '../../archive/french-text';
import { ofWorld, placeType } from '../../archive/labels';
import { countAt, isShownAt, Level } from '../../archive/level';
import { refDetail, RefTable, refsOf, refTable } from '../../archive/refs';
import { SeasonPages } from '../../archive/season-pages.service';
import { seasonTrail } from '../../archive/trail';
import { RevealDirective } from '../../motion/reveal.directive';
import { SeasonMapComponent } from './season-map/season-map.component';

/** Up to this number of events, they are all shown, without a choice of level. */
const FEW_EVENTS = 10;
/** With fewer great moments than this, the important events are added to them. */
const FEW_MOMENTS = 3;
/** In pixels: a smaller picture is too blurred to open the page. */
const MIN_OPENING_WIDTH = 1280;
/** The archive gives the best pictures first: those after them are too particular to open the page. */
const OPENING_CHOICES = 4;
/** When the timeline opens on all the events, it only shows the first ones. */
const MAX_FIRST_EVENTS = 12;
/** Two rows of three. The others are on the page of the places of the season. */
const MAX_PLACES = 6;
/** The groups that have a picture, before the names of all of them. */
const MAX_GROUPS = 3;
/** The pictures that open the gallery, side by side. */
const MAX_FAN = 7;

/**
 * The page of a season, as a chapter: a large picture, the essential in one screen, the great
 * moments one by one, then the story, the timeline, who was there and what they built.
 */
@Component({
  selector: 'app-saison',
  imports: [
    ActivityChartComponent,
    AnecdoteCardComponent,
    CitedInComponent,
    CoverImageComponent,
    EventListComponent,
    FicheChipsComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    InfoboxComponent,
    LevelSwitchComponent,
    MomentListComponent,
    NextChapterComponent,
    PictureCardComponent,
    PictureFanComponent,
    PlayerListComponent,
    RevealDirective,
    RichTextComponent,
    RouterLink,
    SeasonMapComponent,
    TerrainComponent,
  ],
  templateUrl: './saison.component.html',
  styleUrl: './saison.component.scss',
})
export class SaisonComponent {
  private readonly seasons = inject(SeasonPages);
  private readonly router = inject(Router);

  readonly page = injectFichePage({
    load: (slug) => this.seasons.load(slug),
    seo: seasonSeo,
  });

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const refs = refTable(view.refs);
    const moments = momentsOf(view);
    // Otherwise it would only repeat them
    const hasTimeline = view.events.length > moments.length;
    // Nor would « Détaillé »: the timeline then opens on « Tout »
    const isDetailUseful = view.events.some(
      (event) => isShownAt('detaille', event) && !moments.includes(event),
    );
    const pictures = openingFirst(view.media, moments);
    const storyImage = storyImageOf(pictures, moments);
    const imageCount = galleryMedia(view.media).length;
    return {
      ...view,
      table: refs,
      trail: seasonTrail(view),
      chapter: `Chapitre ${view.season.order} · ${seasonYears(view.season)}`,
      subtitle: subtitleOf(view.season),
      sentence: seasonSentence(view),
      figures: seasonFigures(view, hasTimeline),
      facts: seasonFacts(view, refs),
      moments,
      pictures,
      storyImage,
      // Never twice the same large picture
      largePictures: pictures.slice(1),
      gallery: unseenFirst(view.media, [
        pictures[0]?.thumb,
        pictures[storyImage]?.thumb,
        ...moments.map(({ thumb }) => thumb),
      ]),
      fanSize: imageCount < MIN_FAN ? 0 : Math.min(MAX_FAN, imageCount),
      anecdotes: anecdotesOf(view.events, moments),
      months: hasTimeline ? activityOf(view.events) : [],
      timeline: hasTimeline ? undatedLast(view.events) : [],
      hasLevels: view.events.length > FEW_EVENTS,
      firstLevel: isDetailUseful ? ('detaille' as const) : ('tout' as const),
      maxEvents: isDetailUseful ? Infinity : MAX_FIRST_EVENTS,
      playerRefs: refsOf(view.players, refs),
      groupRefs: refsOf(view.groups, refs),
      mainGroups: refsOf(view.groups, refs)
        .filter(({ thumb }) => thumb)
        .slice(0, MAX_GROUPS),
      placeRefs: withImagesFirst(refsOf(view.mainPlaces, refs)).slice(
        0,
        MAX_PLACES,
      ),
      previousRef: refOf(view.previous, refs),
      nextRef: refOf(view.next, refs),
      citing: refsOf(view.citedBy, refs),
    };
  });

  /** At most one: a list, so that the page of another season is a new one. */
  readonly fiches = computed(() => {
    const fiche = this.fiche();
    return fiche ? [fiche] : [];
  });

  // Another season starts again with its own level
  readonly level = linkedSignal<Level>(
    () => this.fiche()?.firstLevel ?? 'detaille',
  );

  /** Only at first: a level that the visitor chooses shows all that it announces. */
  readonly maxShown = computed(() => {
    const fiche = this.fiche();
    return fiche?.firstLevel === this.level() ? fiche.maxEvents : Infinity;
  });

  /** The month chosen on the chart. Another level, or another season, shows them all again. */
  readonly month = linkedSignal<unknown, string | null>({
    source: () => [this.fiche(), this.level()],
    computation: () => null,
  });
  /** All its events, whatever their level: that is what its bar counts. */
  readonly monthEvents = computed(
    () => this.fiche()?.months.find(({ id }) => id === this.month())?.events,
  );

  protected readonly formatNumber = formatNumber;
  protected readonly readingTime = readingTime;
  protected readonly placeType = placeType;
  protected readonly refDetail = refDetail;
  protected readonly ofWorld = ofWorld;
  protected readonly worldPath = worldPath;

  /** From a hill of the ground to its month, in the timeline. */
  protected showMonth(month: string) {
    this.month.set(month);
    void this.router.navigate([], {
      fragment: 'chronologie',
      queryParamsHandling: 'preserve',
    });
  }
}

/** « Du 28 juin 2020 au 10 juillet 2021 · Minecraft 1.16.x » */
function subtitleOf(season: Season): string {
  const version = season.mcVersion && `Minecraft ${season.mcVersion}`;
  return [capitalized(seasonPeriod(season)), version]
    .filter(Boolean)
    .join(' · ');
}

function seasonFigures(view: SeasonPage, hasTimeline: boolean): Figure[] {
  return [
    figure(view.players.length, 'joueur', 'joueurs', 'joueurs'),
    {
      ...figure(
        view.events.length,
        'événement',
        'événements',
        hasTimeline ? 'chronologie' : 'moments',
      ),
      detail: `dont ${counted(countAt('essentiel', view.levelCounts), 'essentiel')}`,
    },
    figure(view.placeCount, 'lieu', 'lieux', 'lieux'),
    figure(view.groups.length, 'groupe', 'groupes', 'groupes'),
  ].filter(({ count }) => count > 0);
}

function figure(
  count: number,
  singular: string,
  plural: string,
  anchor: string,
): Figure {
  return { count, label: count === 1 ? singular : plural, anchor };
}

function seasonFacts({ season }: SeasonPage, refs: RefTable): Fact[] {
  const { world } = season;
  return [
    {
      label: 'Spawn',
      fiches: world?.spawnPlace ? refsOf([world.spawnPlace], refs) : [],
    },
    { label: 'Graine', text: world?.seed, copy: world?.seed },
  ];
}

/** The essential events, and those that the archive chose for this season. */
function momentsOf({ season, events }: SeasonPage): EventCard[] {
  const moments = events.filter(
    ({ id, level }) => level === 1 || season.highlights.includes(id),
  );
  return moments.length < FEW_MOMENTS
    ? events.filter((event) => moments.includes(event) || event.level === 2)
    : moments;
}

/**
 * The images, the one that opens the page first. When a great moment already shows the image of the
 * season, another of the best ones takes its place, if the archive knows that it is large enough.
 */
function openingFirst(
  media: readonly Media[],
  moments: readonly EventCard[],
): Media[] {
  const images = media.filter(({ kind }) => kind === 'image');
  const isInMoments = ({ thumb }: Media) =>
    moments.some((moment) => moment.thumb && moment.thumb === thumb);
  if (images.length === 0 || !isInMoments(images[0])) {
    return images;
  }
  const opening =
    images
      .slice(1, OPENING_CHOICES)
      .find(
        (image) => (image.w ?? 0) >= MIN_OPENING_WIDTH && !isInMoments(image),
      ) ?? images[0];
  return [opening, ...images.filter((image) => image !== opening)];
}

/** The index of a picture beside the story, that is not yet in the page; -1 without one. */
function storyImageOf(
  pictures: readonly Media[],
  moments: readonly EventCard[],
): number {
  const seen = moments.map(({ thumb }) => thumb);
  return pictures.findIndex(
    ({ thumb }, index) => index > 0 && !seen.includes(thumb),
  );
}

/** The gallery begins with what the page has not shown yet. */
function unseenFirst(
  media: readonly Media[],
  seen: readonly (string | null | undefined)[],
): Media[] {
  return [
    ...media.filter(({ thumb }) => !seen.includes(thumb)),
    ...media.filter(({ thumb }) => seen.includes(thumb)),
  ];
}

/** What only happened « Pendant la saison » does not come before its opening. */
function undatedLast(events: readonly EventCard[]): EventCard[] {
  return [
    ...events.filter(({ date }) => date),
    ...events.filter(({ date }) => !date),
  ];
}

function withImagesFirst(places: readonly FicheRef[]): FicheRef[] {
  return [
    ...places.filter(({ thumb }) => thumb),
    ...places.filter(({ thumb }) => !thumb),
  ];
}

function refOf(id: string | null, refs: RefTable) {
  return (id && refs.get(id)) || null;
}
