import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import {
  ArchivePubliqueService,
  EventCard,
  TimelineSeason,
} from '../../apis/archive-api';
import { foundView, injectListPage } from '../../archive/archive-page';
import { todayInFrance } from '../../archive/components/anecdote-card/anecdotes';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { KeepExploringComponent } from '../../archive/components/keep-exploring/keep-exploring.component';
import { LevelSwitchComponent } from '../../archive/components/level-switch/level-switch.component';
import { TerrainComponent } from '../../archive/components/terrain/terrain.component';
import {
  progressIn,
  shortDate,
  TimePosition,
  timeStop,
} from '../../archive/components/time-map/stops';
import { TimeMapComponent } from '../../archive/components/time-map/time-map.component';
import { listSeo } from '../../archive/fiche-seo';
import { ADVANCED_TIMELINE_PATH } from '../../archive/fiche-path';
import { capitalized, counted, typeset } from '../../archive/french-text';
import { theWorld } from '../../archive/labels';
import { CHRONICLES, TIMELINE } from '../../archive/trail';
import { PixelIconComponent } from '../../pixel/pixel-icon.component';
import { FriseSeasonComponent } from './frise-season/frise-season.component';
import {
  choiceFrom,
  coversOf,
  essentialCount,
  FIRST_LEVEL,
  hillsOf,
  isChosen,
  KINDS,
  totalCounts,
  yearsOf,
} from './story-line';

const TITLE = 'La frise chronologique de Litopia';
const DESCRIPTION =
  'Toute l’histoire du serveur Minecraft Litopia sur une frise : ses saisons, ses grands moments et ses petites histoires, de Kraftopia à l’Ultime Saison.';
const LEAD =
  'Plus de dix ans d’histoire, du premier serveur à l’Ultime Saison. En descendant, la lanterne éclaire les événements un par un.';
const FURTHER_TITLE = 'Pour aller plus loin';
const FURTHER =
  'La frise avancée pose toute l’histoire sur une seule ligne du temps : elle se zoome des années jusqu’aux jours, et retrouve les événements d’un joueur, d’un groupe ou d’un lieu.';

/** What the visitor chooses in the address. Null: what the page opens on. */
interface Choice extends Params {
  niveau?: string | null;
  type?: string | null;
  saison?: string | null;
}

/** The whole story along one line, from the first server to today. */
@Component({
  selector: 'app-frise',
  imports: [
    FicheFallbackComponent,
    FicheLayoutComponent,
    FriseSeasonComponent,
    KeepExploringComponent,
    LevelSwitchComponent,
    PixelIconComponent,
    RouterLink,
    TerrainComponent,
    TimeMapComponent,
  ],
  templateUrl: './frise.component.html',
  styleUrl: './frise.component.scss',
})
export class FriseComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly today = todayInFrance();

  readonly page = injectListPage({
    load: () => this.archive.getTimelinePage(),
    seo: () => listSeo(TIMELINE, TITLE, DESCRIPTION),
  });

  /** What the template shows, once the view has arrived. */
  readonly story = computed(() => {
    const view = foundView(this.page());
    if (!view) {
      return null;
    }
    const { seasons, events } = view;
    return {
      seasons,
      events,
      covers: coversOf(seasons),
      hills: hillsOf(seasons),
      levelCounts: totalCounts(seasons),
      subtitle: [
        counted(seasons.length, 'saison'),
        counted(
          essentialCount(seasons),
          'moment essentiel',
          'moments essentiels',
        ),
      ].join(' · '),
    };
  });

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  readonly choice = computed(() =>
    choiceFrom((name) => this.params().get(name), this.story()?.seasons ?? []),
  );

  /** The seasons that have something to show. At « Tout », the page does not hold all their events yet. */
  readonly parts = computed(() => {
    const story = this.story();
    if (!story) {
      return [];
    }
    const { level, kind, season: only } = this.choice();
    return story.seasons
      .map((season, index) => ({
        season,
        previous: only ? undefined : story.seasons[index - 1],
        events: story.events.filter((event) => event.season === season.id),
      }))
      .filter(
        ({ season, events }) =>
          (!only || season.id === only) &&
          (level === 'tout' ||
            events.some((event) => isChosen(event, level, kind))),
      );
  });

  /** Those that turned out to have nothing of the chosen kind: they hide themselves. */
  private readonly emptySeasons = signal<ReadonlySet<string>>(new Set());
  private readonly shownParts = computed(() =>
    this.parts().filter(({ season }) => !this.emptySeasons().has(season.id)),
  );
  readonly isNothingFound = computed(() => this.shownParts().length === 0);

  readonly stops = computed(() =>
    this.shownParts().map(({ season, events }) =>
      timeStop(
        { ...season, years: yearsOf(season) },
        events.filter(({ level }) => level === 1).map(({ date }) => date),
        this.today,
      ),
    ),
  );

  /** The last event that the lantern has lit in each season. */
  private readonly lit = signal<ReadonlyMap<string, EventCard>>(new Map());
  readonly position = computed((): TimePosition | null => {
    const lit = this.lit();
    const part = this.parts()
      .filter(({ season }) => lit.has(season.id))
      .at(-1);
    const event = part && lit.get(part.season.id);
    if (!event) {
      return null;
    }
    // Without a date, it only happened during the season: the end of the line
    return {
      id: part.season.id,
      progress: event.date
        ? progressIn(part.season, event.date, this.today)
        : 1,
      label: event.date
        ? capitalized(shortDate(event.date, event.datePrecision === 'year'))
        : 'Un jour…',
    };
  });

  /** The story goes on under its last season, unless the visitor has left it out. */
  readonly isWhole = computed(() => {
    const last = this.story()?.seasons.at(-1);
    return !!last && !last.end && this.shownParts().at(-1)?.season === last;
  });
  readonly lastSeason = computed(() => {
    const last = this.story()?.seasons.at(-1);
    return last ? capitalized(theWorld(last.id, last.shortName)) : '';
  });

  protected readonly title = TITLE;
  protected readonly lead = LEAD;
  protected readonly furtherTitle = typeset(FURTHER_TITLE);
  protected readonly further = typeset(FURTHER);
  protected readonly trail = [CHRONICLES, TIMELINE];
  protected readonly advancedPath = ADVANCED_TIMELINE_PATH;
  protected readonly kinds = KINDS;
  protected readonly firstLevel = FIRST_LEVEL;

  protected markEmpty({ id }: TimelineSeason, isEmpty: boolean) {
    this.emptySeasons.update((ids) =>
      isEmpty
        ? new Set([...ids, id])
        : new Set([...ids].filter((other) => other !== id)),
    );
  }

  protected reach(season: TimelineSeason, event: EventCard | null) {
    this.lit.update((lit) => {
      const next = new Map(lit);
      if (event) {
        next.set(season.id, event);
      } else {
        next.delete(season.id);
      }
      return next;
    });
  }

  /** From a hill of the ground to its season. */
  protected goTo(season: string) {
    void this.router.navigate([], {
      fragment: season,
      queryParamsHandling: 'preserve',
    });
  }

  /** In the address, so that it can be shared. The page does not move. */
  protected choose(choice: Choice) {
    void this.router.navigate([], {
      queryParams: choice,
      queryParamsHandling: 'merge',
      replaceUrl: true,
      scroll: 'manual',
    });
  }
}
