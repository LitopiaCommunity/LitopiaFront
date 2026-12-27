import { Component, computed, inject, linkedSignal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  catchError,
  combineLatest,
  distinctUntilChanged,
  map,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { EventCard, FicheRef, Media, PlayerPage } from '../../apis/archive-api';
import { foundView, injectFichePage } from '../../archive/archive-page';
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
import { RichTextComponent } from '../../archive/components/rich-text/rich-text.component';
import { siteDate } from '../../archive/dates';
import { playerSentence } from '../../archive/fact-sentence';
import { playerSeo } from '../../archive/fiche-seo';
import { formatNumber } from '../../archive/french-text';
import { isShownAt, Level } from '../../archive/level';
import { refsOf, refTable } from '../../archive/refs';
import { playerTrail } from '../../archive/trail';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { injectPageStatus } from '../../utils/ssr-response';
import { roleLabel } from '../../utils/user-default';
import { BuildingsComponent } from './buildings/buildings.component';
import { picturedPlaces } from './buildings/pictured-places';
import { CandidatureComponent } from './candidature/candidature.component';
import { circleOf } from './circle';
import { CircleComponent } from './circle/circle.component';
import { greatMoments } from './great-moments';
import { GroupsComponent } from './groups/groups.component';
import { MemberBannerComponent } from './member-banner/member-banner.component';
import {
  candidatureSentence,
  MemberView,
  MemberViewService,
} from './member-view.service';
import { playerGroups } from './memberships';
import { mainSeason, playedSeasonRows, totalHours } from './played-seasons';
import { SeasonsComponent } from './seasons/seasons.component';
import { SiteProfile } from './site-profile.service';

/** Up to this number of events, they are all shown, without a choice of level. */
const FEW_EVENTS = 10;
/** When the timeline opens on all the events, it only shows the first ones. */
const MAX_FIRST_EVENTS = 12;
/** With fewer events, the candidature is what tells the most about a player: it comes first. */
const WELL_KNOWN_FROM = 3;

/**
 * The page of a player: his skin in front of one of his pictures, who he is, his seasons, his great
 * moments, the players around him, what he built, and the candidature with which he arrived.
 */
@Component({
  selector: 'app-membre',
  imports: [
    BuildingsComponent,
    CandidatureComponent,
    CircleComponent,
    CitedInComponent,
    EventListComponent,
    FicheFallbackComponent,
    FicheLayoutComponent,
    FicheSectionComponent,
    GalleryComponent,
    GroupsComponent,
    InfoboxComponent,
    LevelSwitchComponent,
    MemberBannerComponent,
    MomentListComponent,
    RichTextComponent,
    SeasonsComponent,
  ],
  templateUrl: './membre.component.html',
  styleUrl: './membre.component.scss',
})
export class MembreComponent {
  private readonly members = inject(MemberViewService);
  private readonly auth = inject(AuthenticationService);
  private readonly setPageStatus = injectPageStatus();

  readonly page = injectFichePage<MemberView>({
    load: (slug) =>
      this.members.load(slug).pipe(
        tap(({ isArchiveDown }) => {
          if (isArchiveDown) {
            this.setPageStatus(503);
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
  /** Once logged in, a member may read more: only his profile is asked again. */
  private readonly freshProfile = toSignal(
    combineLatest([toObservable(this.view), this.logged$]).pipe(
      switchMap(([view, logged]) =>
        view && logged
          ? this.members.loadProfile(view).pipe(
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
    return view && { ...view, ...ficheOf(view.page) };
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
      hasCandidature:
        !!profile && (!!profile.candidature || isPending(profile)),
    };
  });

  // Another player starts again with his own level
  readonly level = linkedSignal<Level>(
    () => this.fiche()?.firstLevel ?? 'detaille',
  );

  protected readonly formatNumber = formatNumber;
}

function ficheOf(page: PlayerPage) {
  const { player, events } = page;
  const refs = refTable(page.refs);
  const seasons = playedSeasonRows(player, refs);
  const moments = greatMoments(events);
  // Otherwise it would only repeat them
  const timeline = events.length > moments.length ? events : [];
  // « Détaillé » must show more than the moments: the timeline otherwise opens on « Tout »
  const isDetailUseful = events.some(
    (event) => isShownAt('detaille', event) && !moments.includes(event),
  );
  // A name alone is not worth a section: the infobox gives it
  const hasSeasonDetails = seasons.some(
    ({ hours, firstSeen }) => hours !== null || firstSeen !== null,
  );
  const places = {
    built: refsOf(page.built, refs),
    lived: refsOf(page.lived, refs),
    creative: refsOf(page.creative, refs),
  };
  const pictures = openingFirst(
    page.media,
    places.built.map(({ thumb }) => thumb),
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
    sentence: playerSentence(page),
    pictures,
    seasons,
    hasSeasonDetails,
    lonelySeasons: hasSeasonDetails ? [] : seasons.map(({ season }) => season),
    mainSeason: mainSeason(seasons),
    figures: playerFigures(page, {
      seasons: hasSeasonDetails ? seasons.length : 0,
      hours: totalHours(seasons),
      images: gallery.length > 0 ? page.mediaCount : 0,
      hasTimeline: timeline.length > 0,
    }),
    isWellKnown: events.length >= WELL_KNOWN_FROM,
    moments,
    timeline,
    hasLevels: events.length > FEW_EVENTS,
    levelCounts: countByLevel(events),
    firstLevel: isDetailUseful ? ('detaille' as const) : ('tout' as const),
    maxEvents: isDetailUseful ? Infinity : MAX_FIRST_EVENTS,
    circle: circleOf(player.links, refs),
    places,
    placeCount:
      places.built.length + places.lived.length + places.creative.length,
    groups: playerGroups(page.groups, player.memberships, refs),
    gallery,
    mediaCount: page.mediaCount,
    citing: refsOf(page.citedBy, refs),
  };
}

function playerFigures(
  page: PlayerPage,
  {
    seasons,
    hours,
    images,
    hasTimeline,
  }: { seasons: number; hours: number; images: number; hasTimeline: boolean },
): Figure[] {
  return [
    figure(seasons, 'saison', 'saisons'),
    figure(hours, 'heure de jeu', 'saisons', 'heures de jeu'),
    figure(
      page.events.length,
      'événement',
      hasTimeline ? 'chronologie' : 'moments',
    ),
    figure(page.built.length, 'lieu bâti', 'constructions', 'lieux bâtis'),
    figure(page.groups.length, 'groupe', 'groupes'),
    figure(images, 'image', 'galerie'),
  ].filter(({ count }) => count > 0);
}

function figure(
  count: number,
  singular: string,
  anchor: string,
  plural = singular + 's',
): Figure {
  return { count, label: count === 1 ? singular : plural, anchor };
}

function playerFacts(
  { player, mcName }: PlayerPage,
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

/** His candidature exists, but the site keeps it for the logged members. */
function isPending({ role }: SiteProfile): boolean {
  return role === 'candidate' || role === 'pre-accepted';
}

/** The images, the one that opens the page first: the best one of what he built, if there is one. */
function openingFirst(
  media: readonly Media[],
  buildings: readonly (string | null)[],
): Media[] {
  const images = media.filter(({ kind }) => kind === 'image');
  const opening = images.find(
    ({ thumb }) => thumb && buildings.includes(thumb),
  );
  return opening
    ? [opening, ...images.filter((image) => image !== opening)]
    : images;
}

/** The images, those that the page has not shown yet first; empty if it has shown them all. */
function galleryOf(
  media: readonly Media[],
  seen: readonly (string | null | undefined)[],
): Media[] {
  const isSeen = ({ thumb }: Media) => !!thumb && seen.includes(thumb);
  const unseen = media.filter((item) => !isSeen(item));
  return unseen.length > 0 ? [...unseen, ...media.filter(isSeen)] : [];
}

/** As the levelCounts of a season, that the view of a player does not have. */
function countByLevel(events: readonly EventCard[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const { level } of events) {
    counts[level] = (counts[level] ?? 0) + 1;
  }
  return counts;
}
