import { isPlatformServer } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  PLATFORM_ID,
  signal,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { catchError, map, Observable, of, switchMap, tap } from 'rxjs';
import {
  ArchivePubliqueService,
  AtlasPage,
  Dimension,
  NetherRoof,
  PlaceSeason,
  PlaceType,
} from '../../apis/archive-api';
import { injectArchiveFile } from '../../archive/archive-file';
import { foundView, injectFichePage } from '../../archive/archive-page';
import { BadgeComponent } from '../../archive/components/badge/badge.component';
import { FicheFallbackComponent } from '../../archive/components/fiche-fallback/fiche-fallback.component';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { PictureCardComponent } from '../../archive/components/picture-card/picture-card.component';
import { countTypes } from '../../archive/components/type-filter/type-filter.component';
import { FlyOverLinkComponent } from '../../elytra/fly-over-link/fly-over-link.component';
import { fichePath, LIST_PATHS, worldPath } from '../../archive/fiche-path';
import { counted, typeset } from '../../archive/french-text';
import { ofWorld, placeType, placeTypePlural } from '../../archive/labels';
import { RecentViews } from '../../archive/recent-views.service';
import { SEASON_COLORS } from '../../archive/season-colors';
import { FooterComponent } from '../../layout/footer/footer.component';
import { LIVE_WORLD, OnlinePlayer } from '../../map/live-world';
import { Motion } from '../../motion/motion.service';
import { RevealDirective } from '../../motion/reveal.directive';
import { PixelIconName } from '../../pixel/icon-names';
import { PixelIconComponent } from '../../pixel/pixel-icon.component';
import { freshRequest } from '../../utils/fresh-request';
import { injectDoNotKeepPage } from '../../utils/ssr-response';
import { injectTransferred } from '../../utils/transferred';
import { AtlasMapComponent } from './atlas-map/atlas-map.component';
import type { Pursuit } from './atlas-map/player-markers';
import { AtlasPanelComponent } from './atlas-panel/atlas-panel.component';
import { AtlasSettingsComponent } from './atlas-settings/atlas-settings.component';
import { childrenOf, importanceOf } from './atlas-places';
import { routeLayers } from './atlas-routes';
import {
  atlasLead,
  atlasSeo,
  atlasTitle,
  AtlasView,
  isBeingPlayed,
  landmarksTitle,
  storyTitle,
  summaryOf,
  Whole,
} from './atlas-summary';
import { OnlinePlayersComponent } from './online-players/online-players.component';
import { PlaceSheetComponent } from './place-sheet/place-sheet.component';
import { WorldBarComponent } from './world-bar/world-bar.component';
import { WorldSlot, worldSlots } from './world-bar/world-slots';

const NARROW = '(max-width: 1000px)';
/** In pixels, with their margins: what the panels of atlas.component.scss hide of the map. */
const PANEL_ROOM = 376;
const SHEET_ROOM = 344;
const BAR_ROOM = 104;
/** On a phone, the sheet is over the bottom of the map. */
const LOW_SHEET_ROOM = 240;

type PanelTab = 'places' | 'settings';
const TABS: readonly { id: PanelTab; name: string; icon: PixelIconName }[] = [
  { id: 'places', name: 'Lieux', icon: 'place' },
  { id: 'settings', name: 'Paramètres', icon: 'settings' },
];

const ROOFS: readonly (string | null)[] = Object.values(NetherRoof);

/**
 * A world as the players left it: its 3D map, the pins of its places and its routes. What is chosen is in
 * the address (?dimension=&lieu=&chemin=&toit=): it can be shared, and « Précédent » goes back to it.
 */
@Component({
  selector: 'app-atlas',
  imports: [
    AtlasMapComponent,
    AtlasPanelComponent,
    AtlasSettingsComponent,
    BadgeComponent,
    FicheFallbackComponent,
    FicheSectionComponent,
    FlyOverLinkComponent,
    FooterComponent,
    OnlinePlayersComponent,
    PictureCardComponent,
    PixelIconComponent,
    PlaceSheetComponent,
    RevealDirective,
    RouterLink,
    WorldBarComponent,
  ],
  templateUrl: './atlas.component.html',
  styleUrl: './atlas.component.scss',
  host: {
    '[style.--season-color]': 'seasonColor()',
    '(document:keydown.escape)': 'onEscape($event)',
  },
})
export class AtlasComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);
  private readonly route$ = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly motion = inject(Motion);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly isServer = isPlatformServer(inject(PLATFORM_ID));
  private readonly transferred = injectTransferred();

  readonly page = injectFichePage<AtlasView>({
    load: (slug) =>
      this.transferred(`atlas/${slug}`, () =>
        this.load(slug).pipe(
          map((view) => ({
            ...summaryOf(view),
            // The page would weigh twice as much
            whole: this.isServer ? null : view,
          })),
        ),
      ),
    seo: atlasSeo,
  });
  private readonly view = computed(() => foundView(this.page()));

  /** What the template shows, once the view has arrived. */
  readonly fiche = computed(() => {
    const view = this.view();
    if (!view) {
      return null;
    }
    const { world } = view;
    const isSeason = world.type === 'season';
    const isLive = isBeingPlayed(world);
    return {
      world,
      // The archive has none yet for the world that is open: its server draws it
      map: isLive ? LIVE_WORLD : world.map,
      title: atlasTitle(world),
      lead: atlasLead(view),
      isLive,
      landmarksTitle: landmarksTitle(world),
      landmarks: view.landmarks.map(({ id, name, type, thumb }) => ({
        type: 'place' as const,
        slug: id,
        name,
        thumb,
        detail: placeType(type).label,
      })),
      placesPath: worldPath(world.id),
      placesTitle: `Les lieux ${ofWorld(world.id, world.shortName)}`,
      // A creative server has no fiche of its own
      seasonPath: isSeason ? fichePath('season', world.id) : null,
      seasonTitle: storyTitle(world),
    };
  });
  readonly seasonColor = computed(() => {
    const id = this.fiche()?.world.id;
    return id && SEASON_COLORS[id as PlaceSeason];
  });

  /** The first page only holds a summary: its places are asked for by the browser. */
  private readonly late = toSignal(
    toObservable(
      computed(() => {
        const view = this.view();
        return view && !view.whole && !this.isServer ? view.world.id : null;
      }),
    ).pipe(
      switchMap((id): Observable<Whole | 'missing' | null> =>
        id
          ? this.load(id).pipe(catchError(() => of('missing' as const)))
          : of(null),
      ),
    ),
    { initialValue: null },
  );
  readonly isWholeMissing = computed(() => this.late() === 'missing');
  readonly whole = computed<Whole | null>(() => {
    const late = this.late();
    return this.view()?.whole ?? (late === 'missing' ? null : late);
  });

  private readonly params = toSignal(this.route$.queryParamMap);
  private readonly asked = computed(() => ({
    dimension: this.params()?.get('dimension') ?? null,
    place: this.params()?.get('lieu') ?? null,
    route: this.params()?.get('chemin') ?? null,
    roof: this.params()?.get('toit') ?? null,
  }));
  /** An address can name a place that has gone, or that is in another world: nothing is chosen then. */
  readonly place = computed(
    () =>
      this.whole()?.places.find(({ id }) => id === this.asked().place) ?? null,
  );
  readonly route = computed(
    () =>
      this.whole()?.routes.find(
        ({ id }) => !this.place() && id === this.asked().route,
      ) ?? null,
  );
  readonly roof = computed(() => {
    const { roof } = this.asked();
    return ROOFS.includes(roof) ? (roof as NetherRoof) : null;
  });

  /** What the archive of the maps has. Until it has answered: where there are places. */
  readonly mapDimensions = linkedSignal<string | undefined, Dimension[] | null>(
    {
      source: () => this.fiche()?.world.id,
      computation: () => null,
    },
  );
  readonly dimensions = computed<Dimension[]>(() => {
    if (!this.fiche()?.map) {
      return [];
    }
    const known = new Set(
      this.whole()?.places.flatMap(({ coord }) => coord?.dimension ?? []),
    );
    return (
      this.mapDimensions() ??
      (['overworld', 'nether', 'end', 'aether'] as const).filter(
        (dimension) => dimension === 'overworld' || known.has(dimension),
      )
    );
  });
  readonly dimension = computed<Dimension | null>(() => {
    const dimensions = this.dimensions();
    const wanted = [
      this.place()?.coord?.dimension,
      this.route()?.dimension,
      this.asked().dimension,
    ].find((dimension) => dimensions.includes(dimension as Dimension));
    return (wanted as Dimension) ?? dimensions.at(0) ?? null;
  });

  /** Another world starts with all its layers. */
  readonly hiddenTypes = linkedSignal<
    string | undefined,
    ReadonlySet<PlaceType>
  >({ source: () => this.fiche()?.world.id, computation: () => new Set() });
  readonly hiddenRoutes = linkedSignal<string | undefined, ReadonlySet<string>>(
    { source: () => this.fiche()?.world.id, computation: () => new Set() },
  );
  private readonly here = computed(() => {
    const dimension = this.dimension();
    const places = this.whole()?.places ?? [];
    return dimension
      ? places.filter(({ coord }) => coord?.dimension === dimension)
      : places;
  });
  readonly types = computed(() =>
    countTypes(
      this.here().map(({ type }) => type),
      placeTypePlural,
    ),
  );
  readonly routeLayers = computed(() =>
    routeLayers(
      (this.whole()?.routes ?? []).filter(
        ({ dimension }) => dimension === this.dimension(),
      ),
    ),
  );
  readonly pins = computed(() => {
    const children = childrenOf(this.whole()?.places ?? []);
    const chosen = this.place();
    return this.here()
      .filter(
        (place) => place === chosen || !this.hiddenTypes().has(place.type),
      )
      .map((place) => ({
        place,
        importance: importanceOf(place, children),
      }));
  });
  readonly routes = computed(() =>
    this.routeLayers()
      .filter(({ id }) => !this.hiddenRoutes().has(id))
      .flatMap(({ routes, color }) =>
        routes.map((route) => ({ route, color })),
      ),
  );

  /** Under the mouse in the list: its pin answers on the map. */
  readonly pointedPlace = signal<string | null>(null);
  /** The player that the visitor wants to see. Not in the address: he will have moved. */
  readonly pursuit = signal<Pursuit | null>(null);

  readonly isPanelOpen = signal(true);
  private readonly isNarrow = signal(false);
  readonly hidden = computed(() =>
    this.isNarrow()
      ? {
          left: 0,
          right: 0,
          bottom: this.place() || this.route() ? LOW_SHEET_ROOM : 0,
        }
      : {
          left: PANEL_ROOM,
          right: this.place() || this.route() ? SHEET_ROOM : 0,
          bottom: BAR_ROOM,
        },
  );
  protected readonly foldLabel = computed(() => {
    const isOnSettings = this.currentTab() === 'settings';
    if (this.isPanelOpen()) {
      return isOnSettings ? 'Replier les paramètres' : 'Replier la liste';
    }
    return isOnSettings
      ? 'Voir les paramètres'
      : `Voir la liste (${counted(this.here().length, 'lieu', 'lieux')})`;
  });

  /** Without them, the page goes on. */
  readonly slots: () => readonly WorldSlot[];

  protected readonly archiveFile = injectArchiveFile();
  protected readonly typeset = typeset;
  protected readonly circlesPath = LIST_PATHS.circles;

  private readonly sheet = viewChild(PlaceSheetComponent);
  private readonly map = viewChild(AtlasMapComponent);
  private readonly mapFrame = viewChild<ElementRef<HTMLElement>>('mapFrame');
  /** Turned off, or too much for this browser: nobody can be shown on it. */
  protected readonly isMapOff = computed(
    () => this.map()?.state() === 'unsupported',
  );
  protected readonly tabs = TABS;
  protected readonly chosenTab = signal<PanelTab>('places');
  /** Without a map, there is nothing to set. */
  protected readonly hasSettings = computed(
    () => !!this.fiche()?.map && !this.isMapOff(),
  );
  protected readonly currentTab = computed(() =>
    this.hasSettings() ? this.chosenTab() : 'places',
  );
  /** What had the focus before the sheet took it. */
  private opener: HTMLElement | null = null;

  constructor() {
    const doNotKeepPage = injectDoNotKeepPage();
    this.slots = toSignal(
      this.transferred('atlas-worlds', () =>
        this.archive
          .getWorldCards('body', false, freshRequest())
          .pipe(map(worldSlots)),
      ).pipe(
        catchError(() => of([])),
        tap((slots) => {
          if (slots.length === 0) {
            doNotKeepPage();
          }
        }),
      ),
      { initialValue: [] },
    );

    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const query = window.matchMedia(NARROW);
      const follow = () => this.isNarrow.set(query.matches);
      follow();
      // Above the list, on a phone: it would push the rest of the page far away
      this.isPanelOpen.set(!query.matches);
      query.addEventListener('change', follow);
      destroyRef.onDestroy(() => query.removeEventListener('change', follow));
    });
    // Its title only exists once it is drawn
    afterRenderEffect(() => {
      const sheet = this.sheet();
      const hasChosen = this.place() ?? this.route();
      if (sheet && hasChosen && this.opener) {
        sheet.focus();
        // On a phone, the list is far under the map
        this.mapFrame()?.nativeElement.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  protected choosePlace(id: string) {
    this.rememberOpener();
    const isSamePlace = id === this.place()?.id;
    this.go({
      lieu: id,
      chemin: null,
      dimension: null,
      // Another place starts with the roof that shows it best
      ...(isSamePlace ? {} : { toit: null }),
    });
  }

  protected chooseRoute(id: string) {
    this.rememberOpener();
    this.go({ chemin: id, lieu: null, dimension: null });
  }

  protected choosePlayer({ uuid, dimension }: OnlinePlayer) {
    this.pursuit.set({ uuid });
    void this.map()?.open();
    this.go({
      dimension: dimension === this.dimensions()[0] ? null : dimension,
      lieu: null,
      chemin: null,
    });
    this.mapFrame()?.nativeElement.scrollIntoView({ block: 'nearest' });
  }

  protected chooseDimension(dimension: Dimension) {
    this.go({
      dimension: dimension === this.dimensions()[0] ? null : dimension,
      lieu: null,
      chemin: null,
      toit: null,
    });
  }

  protected chooseRoof(roof: NetherRoof) {
    this.go({ toit: roof }, true);
  }

  /** From the map: its panel can be closed, or far under it on a phone. */
  protected showSettings() {
    this.isPanelOpen.set(true);
    this.chosenTab.set('settings');
    this.focusTab();
  }

  /** The way back: the focus goes where `showSettings` took it from. */
  protected showMap() {
    this.mapFrame()?.nativeElement.scrollIntoView({
      block: 'center',
      behavior: this.motion.isAllowed() ? 'smooth' : 'auto',
    });
    this.element
      .querySelector<HTMLElement>('app-atlas-map .settings')
      ?.focus({ preventScroll: true });
  }

  /** The arrows go from one tab to the other. */
  protected onTabKey(event: KeyboardEvent) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      this.chosenTab.update((tab) =>
        tab === 'places' ? 'settings' : 'places',
      );
      this.focusTab();
    }
  }

  private focusTab() {
    afterNextRender(
      () =>
        this.element
          .querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
          ?.focus(),
      { injector: this.injector },
    );
  }

  /** The search, or a menu, that closes over the page keeps the key for itself. */
  protected onEscape(event: Event) {
    if (!event.defaultPrevented) {
      this.close();
    }
  }

  /** The camera stays where it is. A roof that was only shown for this place goes. */
  protected close() {
    const dimension = this.dimension();
    if (!this.place() && !this.route()) {
      return;
    }
    this.go({
      lieu: null,
      chemin: null,
      dimension: dimension === this.dimensions()[0] ? null : dimension,
    });
    this.opener?.focus({ preventScroll: true });
    this.opener = null;
  }

  protected toggle<Id>(hidden: WritableSignal<ReadonlySet<Id>>, id: Id) {
    hidden.update((ids) => {
      const next = new Set(ids);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  }

  private go(queryParams: Params, replaceUrl = false) {
    void this.router.navigate([], {
      relativeTo: this.route$,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl,
      scroll: 'manual',
    });
  }

  private rememberOpener() {
    const { activeElement } = document;
    if (
      activeElement instanceof HTMLElement &&
      activeElement.closest('app-atlas-panel, app-atlas-map')
    ) {
      this.opener = activeElement;
    }
  }

  private load(id: string): Observable<AtlasPage> {
    return this.recent.get(`atlas/${id}`, () =>
      this.archive.getAtlasPage(id, 'body', false, freshRequest()),
    );
  }
}
