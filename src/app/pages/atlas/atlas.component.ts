import { isPlatformServer, Location } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  PLATFORM_ID,
  signal,
  untracked,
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
import { FullView } from '../../layout/full-view.service';
import { LIVE_WORLD, OnlinePlayer } from '../../map/live-world';
import { Motion } from '../../motion/motion.service';
import { RevealDirective } from '../../motion/reveal.directive';
import { PixelIconName } from '../../pixel/icon-names';
import { PixelIconComponent } from '../../pixel/pixel-icon.component';
import { freshRequest } from '../../utils/fresh-request';
import { followKeyboard } from '../../utils/keyboard-room';
import { injectDoNotKeepPage } from '../../utils/ssr-response';
import { injectTransferred } from '../../utils/transferred';
import { AtlasDockComponent } from './atlas-dock/atlas-dock.component';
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
/** A finger, that scrolls the page. */
const TOUCH = '(pointer: coarse)';
/** In pixels, with their margins: what the panels of atlas.component.scss hide of the map. */
const PANEL_ROOM = 376;
const SHEET_ROOM = 344;
const BAR_ROOM = 104;
/** On a phone, the sheet is over the bottom of the map. */
const LOW_SHEET_ROOM = 240;
/** A phone held sideways: what the enlarged map holds goes side by side. */
const LOW = '(orientation: landscape) and (max-height: 500px)';
/** Over the map that takes the whole phone: its two rows of buttons, then the small card of a place. */
const DOCK_ROOM = 124;
const LOW_DOCK_ROOM = 68;
const CARD_ROOM = 122;
const CARD_WIDTH = 344;

/** In the address, for the map that takes the whole window. */
const ENLARGED = { ecran: 'plein' };
/** Kept with the page in the history. */
interface EnlargedState {
  /** The address before the map took the window: « Précédent » leads there. */
  reduced?: string;
}

type PanelTab = 'places' | 'settings';
/** What opens the panel over the map of a phone, and has the focus again after it. */
const PANEL_OPENERS: Record<PanelTab, string> = {
  places: 'app-atlas-dock [aria-controls="atlas-panel"]',
  settings: 'app-atlas-map .settings',
};
const TABS: readonly { id: PanelTab; name: string; icon: PixelIconName }[] = [
  { id: 'places', name: 'Lieux', icon: 'place' },
  { id: 'settings', name: 'Paramètres', icon: 'settings' },
];

const ROOFS: readonly (string | null)[] = Object.values(NetherRoof);

/**
 * A world as the players left it: its 3D map, the pins of its places and its routes. What is chosen is in
 * the address (?dimension=&lieu=&chemin=&toit=): it can be shared, and « Précédent » goes back to it.
 *
 * The map can take the whole window under the main navigation (?ecran=plein). On a phone it always does, once
 * opened: in the middle of the page, a finger cannot both scroll and move the map. Until « Précédent » or the
 * cross, all that is chosen there replaces the address: the first « Précédent » leaves the whole window.
 */
@Component({
  selector: 'app-atlas',
  imports: [
    AtlasDockComponent,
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
  private readonly location = inject(Location);
  private readonly fullView = inject(FullView);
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
    isEnlarged: this.params()?.get('ecran') === ENLARGED.ecran,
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
  private readonly isLow = signal(false);
  protected readonly isTouch = signal(false);
  /** Not without a map: there is nothing to enlarge. */
  readonly isEnlarged = computed(
    () =>
      this.asked().isEnlarged && this.fiche()?.map !== null && !this.isMapOff(),
  );
  /** On a phone, the enlarged map only keeps what is needed: the rest comes over it when it is asked for. */
  readonly isCompact = computed(() => this.isEnlarged() && this.isNarrow());
  /** The list and the settings, over the map of a phone. */
  readonly isDrawerOpen = signal(false);
  protected readonly isCovered = computed(
    () => this.isCompact() && this.isDrawerOpen(),
  );
  /** In pixels, what the keyboard of a phone hides at the bottom of the window. */
  protected readonly keyboard = signal(0);
  /** Once one is chosen, its map shows whole. */
  readonly areWorldsOpen = linkedSignal<string | undefined, boolean>({
    source: () => this.fiche()?.world.id,
    computation: () => false,
  });
  /** Someone who comes from another site has not asked for the megabytes of the map yet. */
  protected readonly wasOpen: WritableSignal<boolean>;
  protected readonly enlargedQuery = ENLARGED;

  readonly hidden = computed(() => {
    const hasSheet = !!(this.place() || this.route());
    if (this.isCompact()) {
      return this.isLow()
        ? { left: hasSheet ? CARD_WIDTH : 0, right: 0, bottom: LOW_DOCK_ROOM }
        : {
            left: 0,
            right: 0,
            bottom: DOCK_ROOM + (hasSheet ? CARD_ROOM : 0),
          };
    }
    return this.isNarrow()
      ? { left: 0, right: 0, bottom: hasSheet ? LOW_SHEET_ROOM : 0 }
      : {
          left: PANEL_ROOM,
          right: hasSheet ? SHEET_ROOM : 0,
          bottom: BAR_ROOM,
        };
  });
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
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly dock = viewChild(AtlasDockComponent);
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
  /** The tab that the panel of a phone was opened on: the visitor may have changed it since. */
  private openedTab: PanelTab = 'places';
  /** What had the focus before the sheet took it. */
  private opener: HTMLElement | null = null;

  constructor() {
    // Read now: during the first navigation of the site, there is none before
    this.wasOpen = signal(!!this.router.lastSuccessfulNavigation());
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
    const follow = (media: string, matches: WritableSignal<boolean>) => {
      const query = window.matchMedia(media);
      const update = () => matches.set(query.matches);
      update();
      query.addEventListener('change', update);
      destroyRef.onDestroy(() => query.removeEventListener('change', update));
    };
    afterNextRender(() => {
      follow(NARROW, this.isNarrow);
      follow(LOW, this.isLow);
      follow(TOUCH, this.isTouch);
      // Above the list, on a phone: it would push the rest of the page far away
      this.isPanelOpen.set(!this.isNarrow());
      destroyRef.onDestroy(followKeyboard(this.keyboard));
    });
    if (!this.isServer) {
      let isKnown = false;
      effect(() => {
        const isEnlarged = this.isEnlarged();
        untracked(() => (isEnlarged ? this.coverPage() : this.uncoverPage()));
        // Not when the page arrives: nobody has pressed the button
        if (isKnown) {
          afterNextRender(() => this.map()?.focus(), {
            injector: this.injector,
          });
        }
        isKnown = true;
      });
      let shownWorld: string | undefined;
      effect(() => {
        const world = this.whole() ? this.fiche()?.world.id : undefined;
        if (world && world !== shownWorld) {
          shownWorld = world;
          untracked(() => this.recoverFocus());
        }
      });
      destroyRef.onDestroy(() => this.fullView.leave());
    }
    // Its title only exists once it is drawn
    afterRenderEffect(() => {
      const sheet = this.sheet();
      const hasChosen = this.place() ?? this.route();
      if (sheet && hasChosen && this.opener) {
        sheet.focus();
        this.showFrame('nearest');
      }
    });
  }

  /** The map takes the whole window: a step in the history, that « Précédent » undoes. */
  protected enlarge() {
    if (!this.asked().isEnlarged) {
      this.go(ENLARGED);
    }
  }

  /** The cross. What was chosen meanwhile stays chosen. */
  protected reduce() {
    if (this.reducedAddress() === this.addressWith({ ecran: null })) {
      // Nothing else has changed: the same page twice in the history would take two « Précédent » to leave
      this.location.back();
    } else {
      this.go({ ecran: null });
    }
  }

  protected onOpening() {
    this.wasOpen.set(true);
    if (this.isTouch() && !this.isMapOff()) {
      this.enlarge();
    }
  }

  protected toggleDrawer() {
    if (this.isDrawerOpen()) {
      this.closeDrawer();
    } else {
      this.openDrawer('places');
      this.focusIn('#atlas-panel .close');
    }
  }

  protected closeDrawer() {
    this.isDrawerOpen.set(false);
    this.focusIn(PANEL_OPENERS[this.openedTab], { preventScroll: true });
  }

  protected toggleWorlds() {
    this.isDrawerOpen.set(false);
    this.areWorldsOpen.update((areOpen) => !areOpen);
  }

  private openDrawer(tab: PanelTab) {
    if (tab !== this.chosenTab()) {
      // Hidden, it does not scroll
      afterNextRender(() => this.panel()?.nativeElement.scrollTo({ top: 0 }), {
        injector: this.injector,
      });
    }
    this.areWorldsOpen.set(false);
    this.chosenTab.set(tab);
    this.openedTab = tab;
    this.isDrawerOpen.set(true);
  }

  private closeWhatCovers() {
    this.isDrawerOpen.set(false);
    this.areWorldsOpen.set(false);
  }

  private coverPage() {
    this.closeWhatCovers();
    this.fullView.open();
  }

  private uncoverPage() {
    this.closeWhatCovers();
    if (this.isNarrow() && !this.isPanelOpen()) {
      // The button of the folded panel announces the places
      this.chosenTab.set('places');
    }
    this.fullView.close();
  }

  /** On a phone, the list is far under the map. Enlarged, it is always in sight. */
  private showFrame(block: ScrollLogicalPosition, behavior?: ScrollBehavior) {
    if (!this.isEnlarged()) {
      this.mapFrame()?.nativeElement.scrollIntoView({ block, behavior });
    }
  }

  protected choosePlace(id: string) {
    this.rememberOpener();
    this.closeWhatCovers();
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
    if (this.isCovered()) {
      this.closeDrawer();
    }
    this.pursuit.set({ uuid });
    this.wasOpen.set(true);
    void this.map()?.open();
    this.go({
      dimension: dimension === this.dimensions()[0] ? null : dimension,
      lieu: null,
      chemin: null,
      ...(this.isTouch() ? ENLARGED : {}),
    });
    this.showFrame('nearest');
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

  /** From the map: its panel can be closed, or far under it on a narrow window. */
  protected showSettings() {
    if (this.isCompact()) {
      this.openDrawer('settings');
    } else {
      this.isPanelOpen.set(true);
      this.chosenTab.set('settings');
    }
    this.focusTab();
  }

  /** The way back: the focus goes where `showSettings` took it from. */
  protected showMap() {
    this.showFrame('center', this.motion.isAllowed() ? 'smooth' : 'auto');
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
    this.focusIn('[role="tab"][aria-selected="true"]');
  }

  /** Once it is drawn. */
  private focusIn(selector: string, options?: FocusOptions) {
    afterNextRender(
      () => this.element.querySelector<HTMLElement>(selector)?.focus(options),
      { injector: this.injector },
    );
  }

  /**
   * In the whole window, the world that the visitor has just left took the focus away with its buttons, as did
   * the fiche he comes back from: a screen reader would start again from the top of the site.
   */
  private recoverFocus() {
    if (!this.isEnlarged() || !this.wasOpen()) {
      return;
    }
    afterNextRender(
      () => {
        const { activeElement, body } = document;
        // The browser takes it away from what has just been hidden, but only later
        const isInSight = activeElement?.checkVisibility?.({
          visibilityProperty: true,
        });
        if (activeElement !== body && isInSight !== false) {
          return;
        }
        const sheet = this.sheet();
        if (sheet) {
          sheet.focus();
        } else {
          this.map()?.focus();
        }
      },
      { injector: this.injector },
    );
  }

  /** The search, or a menu, that closes over the page keeps the key for itself. */
  protected onEscape(event: Event) {
    if (event.defaultPrevented) {
      return;
    }
    if (this.isDrawerOpen()) {
      this.closeDrawer();
    } else if (this.areWorldsOpen()) {
      this.areWorldsOpen.set(false);
    } else if (this.place() || this.route()) {
      this.close();
    } else if (this.isEnlarged()) {
      this.reduce();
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
    if (this.isCompact()) {
      this.dock()?.focus();
    } else {
      this.opener?.focus({ preventScroll: true });
    }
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
    const wasEnlarged = this.asked().isEnlarged;
    const isEnlarging = !!queryParams['ecran'] && !wasEnlarged;
    void this.router.navigate([], {
      relativeTo: this.route$,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: replaceUrl || wasEnlarged,
      state: {
        reduced: isEnlarging ? this.addressWith({}) : this.reducedAddress(),
      } satisfies EnlargedState,
      scroll: 'manual',
    });
  }

  private reducedAddress(): string | undefined {
    return (this.location.getState() as EnlargedState | null)?.reduced;
  }

  /** The address of this page, once these are changed. */
  private addressWith(queryParams: Params): string {
    return this.router
      .createUrlTree([], {
        relativeTo: this.route$,
        queryParams,
        queryParamsHandling: 'merge',
      })
      .toString();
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
