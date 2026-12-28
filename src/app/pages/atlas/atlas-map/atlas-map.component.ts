import {
  afterNextRender,
  Component,
  ComponentRef,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  inputBinding,
  output,
  outputBinding,
  signal,
  untracked,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  AtlasPlace,
  Dimension,
  NetherRoof,
  PlaceView,
  Route,
  WorldMap,
} from '../../../apis/archive-api';
import { canLoadMuch } from '../../../archive/components/banner-image/wants-original';
import { LIST_PATHS } from '../../../archive/fiche-path';
import { BrowserFullScreen } from '../../../layout/browser-full-screen.service';
import { GestureHintComponent } from '../../../map/gesture-hint/gesture-hint.component';
import { FreezableMap, LiveMap } from '../../../map/live-map';
import { LIVE_WORLD, LiveWorld } from '../../../map/live-world';
import {
  ArchiveMap,
  findMap,
  hasNight,
  MapCatalogue,
  MapSource,
  roofChoices,
  roofShownOn,
} from '../../../map/map-catalogue';
import { LoadedMapEngine, MapEngine } from '../../../map/map-engine';
import { VisitorGesture } from '../../../map/visitor-gesture';
import { Motion } from '../../../motion/motion.service';
import { PixelIconComponent } from '../../../pixel/pixel-icon.component';
// Only their types: their code comes with the engine
import type { AtlasStageComponent, AtlasView } from './atlas-stage.component';
import { DrawnRoute, PlacePin } from './markers';
import type { Pursuit } from './player-markers';
import {
  inFreeRoom,
  HiddenRoom,
  MapPoint,
  MapRoom,
  poseOnPath,
  poseOver,
  withoutExpeditions,
} from './overview';

/**
 * `waiting`: a button opens the map, or the first gesture of the visitor on a computer, unless he asked for
 * less motion.
 * `unsupported`: this browser cannot draw it, or the maps are turned off.
 */
type AtlasMapState = 'waiting' | 'loading' | 'live' | 'failed' | 'unsupported';

/** The code that a map needs, and the maps that exist. */
interface Atlas {
  engine: LoadedMapEngine;
  parts: typeof import('./index');
  maps: readonly ArchiveMap[];
  /** The folder of these maps. */
  folder: string;
}

/** What the visitor has chosen: a place, or else a route, and what he wants to see of the roof. */
interface Wanted {
  place: AtlasPlace | null;
  route: Route | null;
  roof: NetherRoof | null;
}

/** The buttons of the roof, in the words of the players. */
const ROOF_LABELS: Record<
  NetherRoof,
  { label: string; title: string; tooFar: string | null }
> = {
  bati: {
    label: 'Constructions du toit',
    title: 'Les chemins et les bases creusés dans le toit, sans la roche',
    tooFar: 'Approchez-vous pour voir les constructions du toit',
  },
  plein: {
    label: 'Toit entier',
    title: 'Tous les blocs du toit, avec la roche et la bedrock',
    tooFar: 'Approchez-vous pour voir le toit',
  },
  masque: {
    label: 'Sans le toit',
    title: 'Rien du toit, pour voir l’intérieur du Nether',
    tooFar: null,
  },
};

/** A place that is on the map of this dimension. */
type PlacedPlace = AtlasPlace & { coord: NonNullable<AtlasPlace['coord']> };

const DIMENSIONS_IN_ORDER: readonly Dimension[] = [
  'overworld',
  'nether',
  'end',
  'aether',
];

/**
 * The frame of the map of a world: what is asked of it comes from the address of the page. The engine is only
 * downloaded once someone is there to look at it.
 */
@Component({
  selector: 'app-atlas-map',
  imports: [GestureHintComponent, PixelIconComponent, RouterLink],
  templateUrl: './atlas-map.component.html',
  styleUrl: './atlas-map.component.scss',
  host: {
    '[class]': 'state()',
    '[class.compact]': 'isCompact()',
    '[class.covered]': 'isCovered()',
  },
})
export class AtlasMapComponent implements FreezableMap {
  readonly world = input.required<WorldMap>();
  readonly dimension = input.required<Dimension>();
  /** All those of the world: the view of the whole does not change with the layers. */
  readonly places = input.required<readonly AtlasPlace[]>();
  /** Those whose layer is on. */
  readonly pins = input.required<readonly Omit<PlacePin, 'position'>[]>();
  readonly routes = input.required<readonly DrawnRoute[]>();
  readonly place = input<AtlasPlace | null>(null);
  readonly route = input<Route | null>(null);
  /** The choice of the visitor. Null: the one of the place, or else what was built in the roof. */
  readonly roof = input<NetherRoof | null>(null);
  /** The place that the visitor points at in the list. */
  readonly pointedPlace = input<string | null>(null);
  /** The player to go and see, on the live map. */
  readonly pursuit = input<Pursuit | null>(null);
  /** In pixels, what the panels hide on each side. */
  readonly hidden = input<HiddenRoom>({ left: 0, right: 0, bottom: 0 });

  /** It takes the whole window under the main navigation. */
  readonly isEnlarged = input(false);
  /** Enlarged on a small screen: its buttons go under the thumb. */
  readonly isCompact = input(false);
  /** A panel is over its buttons. */
  readonly isCovered = input(false);
  /** On a phone, the finger that scrolls the page would move the map: only once it is enlarged. */
  readonly isMovable = input(true);
  /** The visitor had it open just before, on another page or in another world. */
  readonly opensAtOnce = input(false);

  readonly enlargeAsked = output<void>();
  readonly reduceAsked = output<void>();
  /** Whether the visitor has asked for it, with its button: on a computer it can open by itself. */
  readonly opening = output<boolean>();
  readonly placeChosen = output<string>();
  readonly routeChosen = output<string>();
  readonly roofChosen = output<NetherRoof>();
  /** The visitor wants the whole world: nothing is chosen any more. */
  readonly overviewChosen = output<void>();
  /** The visitor looks for the settings of the maps: the page has them. */
  readonly settingsAsked = output<void>();
  /** Once the archive of the maps has said which ones exist. */
  readonly dimensionsKnown = output<Dimension[]>();

  private readonly engine = inject(MapEngine);
  private readonly catalogue = inject(MapCatalogue);
  protected readonly liveWorld = inject(LiveWorld);
  private readonly liveMap = inject(LiveMap);
  private readonly gesture = inject(VisitorGesture);
  private readonly motion = inject(Motion);
  protected readonly screen = inject(BrowserFullScreen);
  protected readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly frameButton =
    viewChild<ElementRef<HTMLElement>>('frameButton');
  private readonly container = viewChild.required('stage', {
    read: ViewContainerRef,
  });

  /** Its players are in it now: the server of the game draws it. */
  protected readonly isLive = computed(
    () => this.world().season === LIVE_WORLD.season,
  );
  private readonly source = computed<MapSource>(() =>
    this.isLive() ? this.liveWorld : this.catalogue,
  );

  private readonly currentState = signal<AtlasMapState | null>(null);
  /** Null on the server, and until the browser has said what it can do. */
  readonly state = this.currentState.asReadonly();
  protected readonly opensByItself = signal(false);
  private readonly atlas = signal<Atlas | null>(null);
  private readonly view = signal<AtlasView | null>(null);
  private readonly heights = signal<ReadonlyMap<string, number>>(new Map());

  private readonly map = computed(() => {
    const atlas = this.atlas();
    return (
      (atlas && findMap(atlas.maps, this.world().season, this.dimension())) ??
      null
    );
  });
  /** What is seen is mostly the relief, which is the one of the map without its roof. */
  private readonly isFarFromDetails = signal(false);
  protected readonly roofTooFar = computed(() => {
    const roof = this.view()?.roof;
    return this.isFarFromDetails() && roof ? ROOF_LABELS[roof].tooFar : null;
  });
  protected readonly roofButtons = computed(() => {
    const map = this.map();
    // What is there, not what was asked for: the full map may not be published
    const shown = this.view()?.roof;
    if (!map || !shown) {
      return [];
    }
    const choices = roofChoices(map);
    return choices.length > 1
      ? choices.map((roof) => ({
          roof,
          ...ROOF_LABELS[roof],
          isShown: roof === shown,
        }))
      : [];
  });

  private readonly placed = computed(() =>
    this.places().filter(
      (place): place is PlacedPlace =>
        place.coord?.dimension === this.dimension(),
    ),
  );
  private readonly placedPins = computed(() =>
    this.pins().flatMap((pin) => {
      const { id, coord } = pin.place;
      if (coord?.dimension !== this.dimension()) {
        return [];
      }
      const y = coord.y ?? this.heights().get(id) ?? USUAL_HEIGHT;
      return [
        { ...pin, position: { x: coord.x + 0.5, y: y + 1, z: coord.z + 0.5 } },
      ];
    }),
  );
  private readonly drawnRoutes = computed(() =>
    this.routes().filter(({ route }) => route.dimension === this.dimension()),
  );

  protected readonly circlesPath = LIST_PATHS.circles;
  protected readonly frameLabel = computed(() => {
    if (!this.isEnlarged()) {
      return 'Agrandir la carte';
    }
    // On a computer the word is written: its name starts with it
    return this.isCompact() ? 'Quitter le plein écran' : 'Réduire la carte';
  });
  protected readonly screenLabel = computed(() =>
    this.screen.isOn()
      ? 'Rendre l’écran au navigateur'
      : 'Remplir tout l’écran',
  );
  /** On a phone, the bars of the browser already go by themselves. */
  protected readonly canFillScreen = computed(
    () => this.isEnlarged() && !this.isCompact() && this.screen.isSupported(),
  );

  private stage?: ComponentRef<AtlasStageComponent>;
  /** Counts the openings and closings: what an old one was waiting for no longer matters. */
  private run = 0;
  /** Counts the wishes: the last one wins. */
  private wish = 0;
  /** What the map shows: the same world and dimension keep the camera, whatever is shown of the roof. */
  private shown: Pick<Wanted, 'place' | 'route'> & { world: string } =
    NOTHING_SHOWN;

  constructor() {
    afterNextRender(() => this.prepare());
    effect(() => {
      if (this.opensByItself() && this.gesture.hasHappened()) {
        untracked(() => {
          this.opening.emit(false);
          void this.open();
        });
      }
    });
    effect(() => {
      const atlas = this.atlas();
      if (atlas && atlas.folder !== this.source().folder) {
        // From a season to the world that is open, or back: another server, so another engine
        untracked(() => {
          this.remove();
          void this.open(true);
        });
      } else if (atlas) {
        const { season } = this.world();
        const known = atlas.maps.filter((map) => map.season === season);
        const dimensions = DIMENSIONS_IN_ORDER.filter((dimension) =>
          known.some((map) => map.dimension === dimension),
        );
        if (dimensions.length > 0) {
          this.dimensionsKnown.emit(dimensions);
        } else {
          // The page would have nothing left to show, not even a message
          untracked(this.source).forget();
          untracked(() => this.fail());
        }
      }
    });
    effect(() => {
      const atlas = this.atlas();
      const map = this.map();
      const wanted = {
        place: this.place(),
        route: this.route(),
        roof: this.roof(),
      };
      if (atlas && map) {
        untracked(() => void this.show(atlas, map, wanted));
      }
    });
    inject(DestroyRef).onDestroy(() => this.remove());
  }

  async open(isAgain = false): Promise<void> {
    if (!isAgain && (this.stage || this.currentState() === 'loading')) {
      return;
    }
    if (!this.engine.isSupported()) {
      // A player of the list can be chosen even then
      this.currentState.set('unsupported');
      return;
    }
    const run = ++this.run;
    const source = this.source();
    this.opensByItself.set(false);
    this.currentState.set('loading');
    try {
      await this.liveMap.take(this);
      const [engine, parts, maps] = await Promise.all([
        this.engine.load(),
        import('./index'),
        source.load(),
      ]);
      if (run === this.run) {
        this.atlas.set({ engine, parts, maps, folder: source.folder });
      }
    } catch (error) {
      if (run === this.run) {
        console.warn('Atlas not opened:', error);
        this.fail();
      }
    }
  }

  protected openHere() {
    this.opening.emit(true);
    void this.open();
  }

  /** On the button that enlarges it, or on the cross. */
  focus() {
    this.frameButton()?.nativeElement.focus({ preventScroll: true });
  }

  /** Another map opens. The page goes away soon: no still picture is kept. */
  async freeze(): Promise<void> {
    this.remove();
    this.currentState.set('waiting');
  }

  protected chooseRoof({ target }: Event) {
    this.roofChosen.emit((target as HTMLSelectElement).value as NetherRoof);
  }

  /** The whole world again. */
  protected showAll() {
    const atlas = this.atlas();
    const map = this.map();
    if (atlas && map) {
      this.shown = NOTHING_SHOWN;
      this.overviewChosen.emit();
      void this.show(atlas, map, {
        place: null,
        route: null,
        roof: this.roof(),
      });
    }
  }

  private prepare() {
    if (!this.engine.isSupported()) {
      this.currentState.set('unsupported');
      return;
    }
    this.currentState.set('waiting');
    if (this.opensAtOnce()) {
      void this.open();
    } else if (canLoadMuch() && this.motion.isAllowed()) {
      this.gesture.watch();
      this.opensByItself.set(true);
    }
  }

  private async show(atlas: Atlas, map: ArchiveMap, wanted: Wanted) {
    const wish = ++this.wish;
    const view = await this.findView(atlas, map, wanted);
    if (wish !== this.wish) {
      return;
    }
    this.shown = { world: map.name, place: wanted.place, route: wanted.route };
    this.view.set(view);
    this.stage ??= this.createStage(atlas);
    void this.readHeights(atlas, map);
  }

  private async findView(
    { engine, folder, maps, parts }: Atlas,
    map: ArchiveMap,
    { place, route, roof }: Wanted,
  ): Promise<AtlasView> {
    const setting = {
      folder,
      followsGround: map.dimension !== 'nether',
      hasNight: hasNight(map.dimension),
    };
    const room = this.room();
    if (!place && !route) {
      // The sheet is closing
      room.right = 0;
    }
    const isStaying = this.shown.world === map.name;
    const isSameChoice =
      isStaying && this.shown.place === place && this.shown.route === route;

    if (place?.coord && place.coord.dimension === map.dimension) {
      const scene = await engine.findScene(viewOf(place, this.world()), maps, {
        mapFolder: folder,
        type: place.type,
        isStill: true,
        roof,
      });
      if (scene) {
        const { mapId, roof, hiresSources, start } = scene;
        const view = { ...setting, mapId, roof, hiresSources };
        if (isSameChoice) {
          return { ...view, camera: null };
        }
        const camera =
          start.mode === 'free'
            ? start
            : parts.toEngineCamera(
                inFreeRoom(
                  {
                    ...start.position,
                    distance: start.distance,
                    angle: start.angle,
                    rotation: start.rotation,
                  },
                  room,
                ),
              );
        return { ...view, camera };
      }
    }

    const shownRoof = roofShownOn(map, roof);
    const paths = route?.segments.map(({ points }) =>
      points.map(([x, y, z]) => ({ x, y, z })),
    );
    let pose = null;
    if (paths && !isSameChoice) {
      // From where a whole route holds, nothing of what was built in the roof can be read
      pose =
        shownRoof === 'bati' && isInRoof(paths.flat(), map)
          ? poseOnPath(paths, room)
          : poseOver(paths.flat(), room);
    } else if (!isStaying) {
      pose = poseOver(this.pointsToShow(), room);
    }
    return {
      ...setting,
      mapId: map.id,
      roof: shownRoof,
      hiresSources: engine.hiresSourcesOf(map, shownRoof),
      camera: pose && parts.toEngineCamera(pose),
    };
  }

  /** What the view of a whole world has to show. */
  private pointsToShow(): MapPoint[] {
    const points: MapPoint[] = withoutExpeditions(
      this.placed().map(({ coord }) => coord),
    );
    // Few places of the world that is open are known yet: around its middle too
    return this.isLive()
      ? [...points, ...LIVE_VIEW.map((point) => ({ ...point, y: null }))]
      : points;
  }

  /** The pins of the places whose height nobody knows go on the ground. */
  private async readHeights({ folder, parts }: Atlas, map: ArchiveMap) {
    const lost = this.placed().filter(
      ({ id, coord }) => coord.y === null && !this.heights().has(id),
    );
    if (lost.length === 0 || map.dimension !== 'overworld') {
      return;
    }
    const groundAt = parts.groundOf(folder, map.id);
    const found = await Promise.all(
      lost.map(
        async ({ id, coord }) =>
          [id, (await groundAt(coord.x, coord.z)) ?? USUAL_HEIGHT] as const,
      ),
    );
    this.heights.update((heights) => new Map([...heights, ...found]));
  }

  private room(): MapRoom {
    const { width, height } = this.element.getBoundingClientRect();
    return { width, height, ...this.hidden() };
  }

  private createStage({ engine, parts }: Atlas) {
    return this.container().createComponent(parts.AtlasStageComponent, {
      environmentInjector: engine.injector,
      bindings: [
        inputBinding('view', this.view),
        inputBinding('pins', this.placedPins),
        inputBinding('routes', this.drawnRoutes),
        inputBinding('chosenPlace', () => this.place()?.id ?? null),
        inputBinding('chosenRoute', () => this.route()?.id ?? null),
        inputBinding('pointedPlace', this.pointedPlace),
        inputBinding('isLive', this.isLive),
        inputBinding('pursuit', this.pursuit),
        inputBinding('hidden', this.hidden),
        inputBinding('isMovable', this.isMovable),
        outputBinding<string>('placeChosen', (id) => this.placeChosen.emit(id)),
        outputBinding<string>('routeChosen', (id) => this.routeChosen.emit(id)),
        outputBinding<boolean>('farFromDetails', (isFar) =>
          this.isFarFromDetails.set(isFar),
        ),
        outputBinding('shown', () => this.currentState.set('live')),
        outputBinding('failed', () => this.fail()),
      ],
    });
  }

  private fail() {
    this.remove();
    this.currentState.set('failed');
  }

  private remove() {
    this.run++;
    this.wish++;
    this.stage?.destroy();
    this.stage = undefined;
    this.atlas.set(null);
    this.view.set(null);
    this.isFarFromDetails.set(false);
    this.shown = NOTHING_SHOWN;
    this.liveMap.release(this);
  }
}

const NOTHING_SHOWN = { world: '', place: null, route: null };

/** In blocks, the corners of what the live map shows first. */
const LIVE_VIEW = [
  { x: -600, z: -600 },
  { x: 600, z: 600 },
];

/** In the rock of the roof, or on top of it: a path often goes there, one block above. */
function isInRoof(points: readonly MapPoint[], { roof }: ArchiveMap): boolean {
  return roof !== null && points.some(({ y }) => y !== null && y >= roof.minY);
}

/** When neither the archive nor the map knows it. */
const USUAL_HEIGHT = 70;

/** The place as the scenes of the fiches want it. The Atlas only has its still view. */
function viewOf({ id, coord, view }: AtlasPlace, map: WorldMap): PlaceView {
  return {
    place: id,
    coord: coord!,
    camera: view && { ...view, depuis: 'S', orbite: true, plans: [] },
    map,
  };
}
