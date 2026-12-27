import { Component, computed, inject, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ArchivePubliqueService,
  FicheRef,
  SeasonPage,
} from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { CoverImageComponent } from '../../archive/components/cover-image/cover-image.component';
import { EventListComponent } from '../../archive/components/event-list/event-list.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheGridComponent } from '../../archive/components/fiche-grid/fiche-grid.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GalleryComponent } from '../../archive/components/gallery/gallery.component';
import {
  Fact,
  Figure,
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { LevelSwitchComponent } from '../../archive/components/level-switch/level-switch.component';
import { PictureCardComponent } from '../../archive/components/picture-card/picture-card.component';
import { PlayerListComponent } from '../../archive/components/player-list/player-list.component';
import { PreviousNextComponent } from '../../archive/components/previous-next/previous-next.component';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { ficheDate, seasonPeriod } from '../../archive/dates';
import { seasonSentence } from '../../archive/fact-sentence';
import { worldPath } from '../../archive/fiche-path';
import { seasonSeo } from '../../archive/fiche-seo';
import { capitalized, counted } from '../../archive/french-text';
import { ofWorld, placeType } from '../../archive/labels';
import { countAt, Level } from '../../archive/level';
import { RefTable, refsOf, refTable } from '../../archive/refs';
import { seasonTrail } from '../../archive/trail';
import { SeasonMapComponent } from './season-map/season-map.component';

/** Up to this number of events, they are all shown, without a choice of level. */
const FEW_EVENTS = 10;

/** The page of a season: its story, what happened, who was there and what they built. */
@Component({
  selector: 'app-saison',
  imports: [
    CitedInComponent,
    CoverImageComponent,
    EventListComponent,
    FicheFallbackComponent,
    FicheGridComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    InfoboxComponent,
    LevelSwitchComponent,
    PictureCardComponent,
    PlayerListComponent,
    PreviousNextComponent,
    RichTextComponent,
    RouterLink,
    SeasonMapComponent,
  ],
  templateUrl: './saison.component.html',
  styleUrl: './saison.component.scss',
})
export class SaisonComponent {
  private readonly archive = inject(ArchivePubliqueService);

  readonly page = injectFichePage({
    load: (slug) => this.archive.getSeasonPage(slug),
    seo: seasonSeo,
  });

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const refs = refTable(view.refs);
    return {
      ...view,
      table: refs,
      trail: seasonTrail(view),
      sentence: seasonSentence(view),
      figures: seasonFigures(view),
      facts: seasonFacts(view, refs),
      highlights: highlightsOf(view),
      hasLevels: view.events.length > FEW_EVENTS,
      playerRefs: refsOf(view.players, refs),
      groupRefs: refsOf(view.groups, refs),
      placeRefs: withImagesFirst(refsOf(view.mainPlaces, refs)),
      previousRef: refOf(view.previous, refs),
      nextRef: refOf(view.next, refs),
      citing: refsOf(view.citedBy, refs),
    };
  });

  // Another season starts again with its own level
  readonly level = linkedSignal<unknown, Level>({
    source: () => this.fiche()?.season.id,
    computation: () => 'detaille',
  });

  protected readonly ficheDate = ficheDate;
  protected readonly placeType = placeType;
  protected readonly ofWorld = ofWorld;
  protected readonly worldPath = worldPath;
}

function seasonFigures(view: SeasonPage): Figure[] {
  return [
    figure(view.players.length, 'joueur', 'joueurs', 'joueurs'),
    {
      ...figure(view.events.length, 'événement', 'événements', 'chronologie'),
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
  const { mcVersion, world } = season;
  return [
    { label: 'Dates', text: capitalized(seasonPeriod(season)) },
    { label: 'Version', text: mcVersion && `Minecraft ${mcVersion}` },
    {
      label: 'Spawn',
      fiches: world?.spawnPlace ? refsOf([world.spawnPlace], refs) : [],
    },
    { label: 'Graine', text: world?.seed, copy: world?.seed },
  ];
}

/** None when they are all the events of the season: the timeline already says the same. */
function highlightsOf({ season, events }: SeasonPage) {
  if (season.highlights.length === events.length) {
    return [];
  }
  return season.highlights
    .map((id) => events.find((event) => event.id === id))
    .filter((event) => event !== undefined);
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
