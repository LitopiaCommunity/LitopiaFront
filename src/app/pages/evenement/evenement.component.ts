import { Component, computed, inject } from '@angular/core';
import {
  ArchivePubliqueService,
  Event,
  EventPage,
  EventPriority,
} from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { FicheCardsComponent } from '../../archive/components/fiche-cards/fiche-cards.component';
import { FicheChipsComponent } from '../../archive/components/fiche-chips/fiche-chips.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GalleryComponent } from '../../archive/components/gallery/gallery.component';
import {
  Fact,
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { PreviousNextComponent } from '../../archive/components/previous-next/previous-next.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { ficheDate } from '../../archive/dates';
import { eventSentence } from '../../archive/fact-sentence';
import { eventSeo } from '../../archive/fiche-seo';
import { capitalized, formatNumber } from '../../archive/french-text';
import { RefTable, refsOf, refTable } from '../../archive/refs';
import { eventTrail } from '../../archive/trail';
import { EventPictureComponent } from './event-picture/event-picture.component';
import { EventPlayersComponent } from './event-players/event-players.component';
import {
  galleryOf,
  openingOf,
  otherPlayersOf,
  placesOf,
  playersOf,
  recordsOf,
  subjectsOf,
} from './event-view';

/**
 * The page of an event: what happened, in one sentence and one large picture, then its story, who
 * was there, where it was, and the events around it.
 */
@Component({
  selector: 'app-evenement',
  imports: [
    CitedInComponent,
    EventPictureComponent,
    EventPlayersComponent,
    FicheCardsComponent,
    FicheChipsComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    InfoboxComponent,
    PreviousNextComponent,
    RichTextComponent,
  ],
  templateUrl: './evenement.component.html',
  styleUrl: './evenement.component.scss',
})
export class EvenementComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectFichePage({
    load: (slug) => this.archive.getEventPage(slug),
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
    const groups = refsOf(event.groups, refs);
    return {
      ...view,
      table: refs,
      trail: eventTrail(view),
      isEssential: event.prio === EventPriority.NUMBER_1,
      date: capitalized(ficheDate(event)),
      sentence: eventSentence(view),
      facts: eventFacts(view, refs),
      opening,
      gallery: galleryOf(view.media, opening),
      records: recordsOf(event),
      players: playersOf(view, refs),
      otherPlayers: otherPlayersOf(event),
      // The infobox already names a single one
      groups: groups.length > 1 ? groups : [],
      places: placesOf(event, refs),
      subjects: subjectsOf(event, refs),
      citing: refsOf(view.citedBy, refs),
      previousRef: refsOf([view.previous ?? ''], refs)[0] ?? null,
      nextRef: refsOf([view.next ?? ''], refs)[0] ?? null,
    };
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
