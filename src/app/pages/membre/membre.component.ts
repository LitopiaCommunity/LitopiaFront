import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  inject,
  linkedSignal,
  PLATFORM_ID,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  catchError,
  combineLatest,
  distinctUntilChanged,
  map,
  of,
  startWith,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { FicheRef, Media } from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { AnecdoteCardComponent } from '../../archive/components/anecdote-card/anecdote-card.component';
import { anecdotesOf } from '../../archive/components/anecdote-card/anecdotes';
import { CitedInComponent } from '../../archive/components/cited-in/cited-in.component';
import { EventListComponent } from '../../archive/components/event-list/event-list.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheLayoutComponent } from '../../archive/components/fiche-layout/fiche-layout.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { GalleryComponent } from '../../archive/components/gallery/gallery.component';
import {
  Fact,
  Figure,
  InfoboxComponent,
} from '../../archive/components/infobox/infobox.component';
import { LevelSwitchComponent } from '../../archive/components/level-switch/level-switch.component';
import { MomentListComponent } from '../../archive/components/moment-list/moment-list.component';
import { RelationStarComponent } from '../../archive/components/relation-star/relation-star.component';
import { relationsOf } from '../../archive/components/relation-star/relations';
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { figure } from '../../archive/components/infobox/figure';
import { siteDate } from '../../archive/dates';
import { hasPlayerFacts, playerSentence } from '../../archive/fact-sentence';
import { playerSeo } from '../../archive/fiche-seo';
import { galleryOf, openingFirst } from '../../archive/gallery-order';
import { formatNumber } from '../../archive/french-text';
import { countAt, Level, levelCountsOf } from '../../archive/level';
import { refsOf, refTable } from '../../archive/refs';
import { timelineOpening } from '../../archive/timeline';
import { playerTrail } from '../../archive/trail';
import { AuthenticationService } from '../../auth/services/authentication.service';
import {
  injectDoNotKeepPage,
  injectPageStatus,
} from '../../utils/ssr-response';
import { roleLabel } from '../../utils/user-default';
import { BuildingsComponent } from './buildings/buildings.component';
import { picturedPlaces } from './buildings/pictured-places';
import { CandidatureComponent } from './candidature/candidature.component';
import { greatMoments } from '../../archive/great-moments';
import { GroupsComponent } from './groups/groups.component';
import { HeadlineComponent } from './headline/headline.component';
import { HighlightsComponent } from './highlights/highlights.component';
import { MemberBannerComponent } from './member-banner/member-banner.component';
import {
  candidatureSentence,
  MemberPage,
  MemberView,
  MemberViewService,
} from './member-view.service';
import { playerGroups } from './memberships';
import {
  hasDetails,
  hasSeasonChart,
  mainSeason,
  playedSeasonRows,
  totalHours,
} from './played-seasons';
import { SeasonChartComponent } from './season-chart/season-chart.component';
import { SeasonsComponent } from './seasons/seasons.component';
import { isWaiting, SiteProfile } from './site-profile.service';
import { recordYear, tenureOf } from './tenure';

/** With fewer events, the candidature comes first. */
const WELL_KNOWN_FROM = 3;

/**
 * The page of a player: his skin in front of one of his pictures, his numbers, who he is, his seasons, his great
 * moments, the players around him, what he built, and the candidature with which he arrived.
 */
@Component({
  selector: 'app-membre',
  imports: [
    AnecdoteCardComponent,
    BuildingsComponent,
    CandidatureComponent,
    CitedInComponent,
    EventListComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    GroupsComponent,
    HeadlineComponent,
    HighlightsComponent,
    InfoboxComponent,
    LevelSwitchComponent,
    MemberBannerComponent,
    MomentListComponent,
    RelationStarComponent,
    RichTextComponent,
    SeasonChartComponent,
    SeasonsComponent,
  ],
  templateUrl: './membre.component.html',
  styleUrl: './membre.component.scss',
})
export class MembreComponent {
  private readonly members = inject(MemberViewService);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthenticationService);
  private readonly setPageStatus = injectPageStatus();
  private readonly doNotKeepPage = injectDoNotKeepPage();
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly page = injectFichePage<MemberView>({
    load: (slug) =>
      this.members.load(slug).pipe(
        tap(({ isArchiveDown, isProfileDown }) => {
          if (isArchiveDown) {
            this.setPageStatus(503);
          }
          if (isProfileDown) {
            this.doNotKeepPage();
          }
        }),
      ),
    seo: ({ page, isArchiveDown }) => ({
      ...playerSeo(page),
      noindex: isArchiveDown,
    }),
  });

  private readonly view = computed(() => foundView(this.page()));
  private readonly logged$ = this.auth.currentUserObs.pipe(
    map(({ logged }) => !!logged),
    distinctUntilChanged(),
  );
  /**
   * The profile is asked again in the browser when the site did not answer the first time, and for a logged
   * member, who may read a candidature that still waits.
   */
  private readonly freshProfile = toSignal(
    combineLatest([toObservable(this.view), this.logged$]).pipe(
      switchMap(([view, logged]) =>
        view && this.isBrowser && canLearnMore(view, logged)
          ? this.members.loadProfile(view, logged).pipe(
              catchError(() => of(null)),
              map((profile) => ({ view, profile })),
            )
          : of(null),
      ),
    ),
  );
  /** The profile already shown stays while the new one arrives, or if it does not. */
  private readonly profile = computed(() => {
    const fresh = this.freshProfile();
    const view = this.view();
    return (fresh?.view === view && fresh?.profile) || (view?.profile ?? null);
  });

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = this.view();
    return view && { ...view, ...ficheOf(view) };
  });

  /** At most one: a list, so that the page of another player is a new one. */
  readonly fiches = computed(() => {
    const fiche = this.fiche();
    return fiche ? [fiche] : [];
  });

  /** Apart: a new profile must not close what the visitor has unfolded. */
  readonly siteFiche = computed(() => {
    const profile = this.profile();
    const fiche = this.fiche();
    const subtitle = profile && candidatureSentence(profile);
    return {
      profile,
      role: roleLabel(profile?.role ?? fiche?.player.role) ?? 'Joueur',
      // Without a fiche, it is already the summary of the page
      subtitle: (fiche?.hasFiche && subtitle) || undefined,
      facts: fiche ? playerFacts(fiche.page, profile, fiche.lonelySeasons) : [],
      hasCandidature: !!profile?.hasCandidature,
      // When the archive knows little about him, his own words are what tells the most
      opensOnCandidature: !!profile?.candidature && !fiche?.isWellKnown,
    };
  });

  // Another player starts again with his own level
  readonly level = linkedSignal<Level>(
    () => this.fiche()?.firstLevel ?? 'detaille',
  );
  /** Only at first: a level that the visitor chooses shows all that it announces. */
  readonly maxShown = computed(() => {
    const fiche = this.fiche();
    return fiche?.firstLevel === this.level() ? fiche.maxEvents : Infinity;
  });

  private readonly wantedEvents = new Subject<string>();
  /** Of a player who has hundreds of events: all of them, once the visitor wants to read them. */
  private readonly allEvents = toSignal(
    this.wantedEvents.pipe(
      switchMap((slug) =>
        this.members.loadEvents(slug).pipe(
          map((events) => ({ slug, events })),
          catchError(() => of(null)),
          startWith({ slug, events: null }),
        ),
      ),
    ),
    { initialValue: null },
  );
  /** The chronology, as far as the page has it. */
  readonly chronology = computed(() => {
    const fiche = this.fiche();
    const all = this.allEvents();
    const isWanted = !!all && all.slug === fiche?.player.id;
    return isWanted && all.events
      ? { events: all.events, missing: 0, isLoading: false }
      : {
          events: fiche?.timeline ?? [],
          missing: fiche?.missingEvents ?? 0,
          isLoading: isWanted,
        };
  });

  protected readonly formatNumber = formatNumber;

  protected loadMissingEvents() {
    const { missing, isLoading } = this.chronology();
    const slug = this.fiche()?.player.id;
    if (slug && missing > 0 && !isLoading) {
      this.wantedEvents.next(slug);
    }
  }

  protected chooseLevel(level: Level) {
    this.level.set(level);
    if (level === 'tout') {
      this.loadMissingEvents();
    }
  }

  /** In the timeline, that then only keeps them. */
  protected showEssentials() {
    this.level.set('essentiel');
    void this.router.navigate([], {
      fragment: 'chronologie',
      queryParamsHandling: 'preserve',
    });
  }
}

function canLearnMore(
  { profile, isProfileDown }: MemberView,
  logged: boolean,
): boolean {
  return isProfileDown || (logged && !!profile && isWaiting(profile.role));
}

function ficheOf({ page, timeline: events }: MemberView) {
  const { player, events: traces } = page;
  const refs = refTable(page.refs);
  const seasons = playedSeasonRows(player, refs, traces);
  const moments = greatMoments(events);
  const opening = timelineOpening(events, moments);
  // A name alone is not worth a section: the infobox gives it
  const hasChart = hasSeasonChart(seasons);
  const hasSeasonSection = hasChart || seasons.some(hasDetails);
  const levelCounts = levelCountsOf(traces);
  const essentialCount = countAt('essentiel', levelCounts);
  const places = {
    built: refsOf(page.built, refs),
    lived: refsOf(page.lived, refs),
    creative: refsOf(page.creative, refs),
  };
  const pictures = openingFirst(
    page.media,
    openingOf(page.media, places.built),
  );
  const gallery = galleryOf(page.media, [
    pictures[0]?.thumb,
    ...moments.map(({ thumb }) => thumb),
    ...picturedPlaces(places.built).map(({ thumb }) => thumb),
  ]);
  return {
    player,
    table: refs,
    trail: playerTrail(page),
    sentence: hasPlayerFacts(page) ? playerSentence(page) : undefined,
    pictures,
    seasons,
    hasSeasonSection,
    hasSeasonChart: hasChart,
    record: recordYear(traces),
    lonelySeasons: hasSeasonSection ? [] : seasons.map(({ season }) => season),
    mainSeason: mainSeason(seasons),
    tenure: tenureOf(player, traces),
    essentialCount,
    figures: playerFigures(page, {
      highlights: page.highlights.eventIds.length,
      seasons: hasSeasonSection ? seasons.length : 0,
      hours: totalHours(seasons),
      images: gallery.length > 0 ? page.mediaCount : 0,
      hasTimeline: opening.timeline.length > 0,
    }),
    isWellKnown: traces.length >= WELL_KNOWN_FROM,
    moments,
    anecdotes: anecdotesOf(events, moments),
    ...opening,
    missingEvents: traces.length - events.length,
    highlightCount: page.highlights.eventIds.length,
    allHighlightCount: page.highlights.total,
    levelCounts,
    relations: relationsOf(page, refs),
    places,
    hasPlaces: page.built.length + page.lived.length + page.creative.length > 0,
    groups: playerGroups(page.groups, player.memberships, refs),
    gallery,
    mediaCount: page.mediaCount,
    citing: refsOf(page.citedBy, refs),
  };
}

/** His numbers, without the zeros. */
function playerFigures(
  { events, built, lived, groups }: MemberPage,
  known: {
    highlights: number;
    seasons: number;
    hours: number;
    images: number;
    hasTimeline: boolean;
  },
): Figure[] {
  return [
    figure(
      events.length,
      'événement',
      'événements',
      known.hasTimeline ? 'chronologie' : 'moments',
    ),
    figure(known.seasons, 'saison', 'saisons', 'saisons'),
    figure(known.highlights, 'temps fort', 'temps forts', 'moments'),
    figure(built.length + lived.length, 'lieu', 'lieux', 'constructions'),
    figure(groups.length, 'groupe', 'groupes', 'groupes'),
    figure(known.images, 'image', 'images', 'galerie'),
    figure(known.hours, 'heure de jeu', 'heures de jeu', 'saisons'),
  ].filter(({ count }) => count > 0);
}

function playerFacts(
  { player, mcName }: MemberPage,
  profile: SiteProfile | null,
  seasons: readonly FicheRef[],
): Fact[] {
  const minecraftName = mcName ?? profile?.name;
  const accounts = player.accounts
    .map((account) => account.mcName)
    .filter((name) => name !== null);
  const facts: Fact[] = [
    { label: seasons.length > 1 ? 'Saisons' : 'Saison', fiches: seasons },
    {
      // Otherwise it is already one of his seasons
      label: 'Accepté pour',
      fiches:
        player.seasons.length === 0 && profile?.acceptedSeason
          ? [profile.acceptedSeason]
          : [],
    },
    {
      label: 'Pseudo Minecraft',
      text: minecraftName === player.name ? null : minecraftName,
    },
    {
      label: accounts.length > 1 ? 'Autres comptes' : 'Autre compte',
      text: accounts.join(', '),
    },
    {
      label: 'Dernière connexion',
      text: profile?.lastActivity && siteDate(profile.lastActivity),
    },
  ];
  return facts.filter(({ text, fiches }) => text || fiches?.length);
}

/** The best picture of what he built, if there is one, opens the page. */
function openingOf(
  media: readonly Media[],
  built: readonly FicheRef[],
): Media | undefined {
  return media.find(
    (image) =>
      image.kind === 'image' &&
      image.thumb &&
      built.some(({ thumb }) => thumb === image.thumb),
  );
}
