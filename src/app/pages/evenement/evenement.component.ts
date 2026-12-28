import { Component, computed, inject } from '@angular/core';
import {
  ArchivePubliqueService,
  Event,
  EventPage,
  EventPriority,
} from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { CoverImageComponent } from '../../archive/components/cover-image/cover-image.component';
import { FicheCardsComponent } from '../../archive/components/fiche-cards/fiche-cards.component';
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
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { MomentListComponent } from '../../archive/components/moment-list/moment-list.component';
import { fillsWindow } from '../../archive/components/opening-banner/fills-window';
import { OpeningBannerComponent } from '../../archive/components/opening-banner/opening-banner.component';
import {
  fanSizeOf,
  PictureFanComponent,
} from '../../archive/components/picture-fan/picture-fan.component';
import { PreviousNextComponent } from '../../archive/components/previous-next/previous-next.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { ficheDate } from '../../archive/dates';
import { eventSentence } from '../../archive/fact-sentence';
import { eventSeo } from '../../archive/fiche-seo';
import { capitalized, formatNumber } from '../../archive/french-text';
import { openingFirst } from '../../archive/gallery-order';
import { RecentViews } from '../../archive/recent-views.service';
import { RefTable, refsOf, refTable } from '../../archive/refs';
import { eventTrail } from '../../archive/trail';
import { RevealDirective } from '../../motion/reveal.directive';
import { MapEngine } from '../../map/map-engine';
import { PlaceMapCardsComponent } from '../../map/place-map/place-map-cards/place-map-cards.component';
import { EventPlayersComponent } from './event-players/event-players.component';
import {
  openingOf,
  otherPlayersOf,
  placesOf,
  playersOf,
  recordsOf,
  sceneOf,
  storyImageOf,
  subjectsOf,
  withoutShown,
} from './event-view';

/** Up to this number, the players stand beside the story: they are not much higher than it. */
const MAX_BESIDE_STORY = 16;

/**
 * The page of an event: what happened, in one sentence under one large picture, then its story, who
 * was there, where it was, and the events around it.
 */
@Component({
  selector: 'app-evenement',
  imports: [
    CitedInComponent,
    CoverImageComponent,
    EventPlayersComponent,
    FicheCardsComponent,
    FicheChipsComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    InfoboxComponent,
    MomentListComponent,
    OpeningBannerComponent,
    PictureFanComponent,
    PlaceMapCardsComponent,
    PreviousNextComponent,
    RevealDirective,
    RichTextComponent,
  ],
  templateUrl: './evenement.component.html',
  styleUrl: './evenement.component.scss',
})
export class EvenementComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);
  private readonly mapEngine = inject(MapEngine);

  readonly page = injectFichePage({
    load: (slug) =>
      this.recent.get(`event/${slug}`, () => this.archive.getEventPage(slug)),
    seo: eventSeo,
  });

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const { event } = view;
    const refs = refTable(view.refs);
    const opening = openingOf(view.media);
    const places = refsOf(event.places, refs);
    const scene = opening ? null : sceneOf(places);
    const openingThumb = opening?.thumb ?? scene?.thumb ?? null;
    const images = openingFirst(view.media, opening);
    const storyImage = event.story ? storyImageOf(images) : -1;
    const records = recordsOf(event);
    const gallery = withoutShown(view.media, [opening, images[storyImage]]);
    const imageCount = galleryMedia(gallery).length;
    const groups = refsOf(event.groups, refs);
    const onMap = this.mapEngine.isOn
      ? view.placeViews.filter(({ place }) => refs.has(place))
      : [];
    return {
      ...view,
      table: refs,
      trail: eventTrail(view),
      isEssential: event.prio === EventPriority.NUMBER_1,
      date: capitalized(ficheDate(event)),
      sentence: eventSentence(view),
      facts: eventFacts(view, refs),
      // Without a picture beside it, the story would leave half of the page empty
      isPair:
        !!event.story &&
        storyImage < 0 &&
        records.length === 0 &&
        event.players.length > 0 &&
        event.players.length <= MAX_BESIDE_STORY,
      opening,
      openingThumb,
      scene,
      isFramed: opening ? !fillsWindow(opening) : !!scene,
      // Without a picture of its own, the page has a lower opening
      banner: opening ? [opening] : [],
      images,
      storyImage,
      gallery,
      fanSize: fanSizeOf(imageCount),
      records,
      players: playersOf(view, refs),
      otherPlayers: otherPlayersOf(event),
      // The infobox already names a single one
      groups: groups.length > 1 ? groups : [],
      onMap,
      // Without the one that the map shows
      places: placesOf(
        places.filter(({ id }) => !onMap.some(({ place }) => place === id)),
      ),
      placeCount: places.length,
      subjects: subjectsOf(event, refs, openingThumb),
      citing: refsOf(view.citedBy, refs),
      previousRef: refsOf([view.previous ?? ''], refs)[0] ?? null,
      nextRef: refsOf([view.next ?? ''], refs)[0] ?? null,
    };
  });

  /** At most one: a list, so that the page of another event is a new one. */
  readonly fiches = computed(() => {
    const fiche = this.fiche();
    return fiche ? [fiche] : [];
  });

  protected readonly formatNumber = formatNumber;
}

/** « 21 h 33 », unless the date says it already: « 28 juin 2020, 14 h ». */
function hourOf({ time, dateLabel, endDate }: Event): string | null {
  const isInDate = /\d h/.test(dateLabel ?? '');
  return time && !isInDate && !endDate ? time.replace(':', ' h ') : null;
}

function eventFacts({ event }: EventPage, refs: RefTable): Fact[] {
  return [
    { label: 'Date', text: capitalized(ficheDate(event)) },
    { label: 'Heure', text: hourOf(event) },
    { label: 'Saison', fiches: refsOf([event.season], refs) },
    {
      label: event.groups.length > 1 ? 'Groupe principal' : 'Groupe',
      fiches: refsOf(event.groups.slice(0, 1), refs),
    },
    {
      label: 'Fait partie de',
      fiches: refsOf([event.detailOf ?? ''], refs),
    },
  ];
}
