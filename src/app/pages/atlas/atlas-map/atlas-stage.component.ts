import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  BluemapCamera,
  BluemapErrorEvent,
  BluemapMapComponent,
} from '@litopiacommunity/bluemap-angular';
import type { ColorValue, HiresSource } from '@litopiacommunity/bluemap-core';
import type { NetherRoof } from '../../../apis/archive-api';
import {
  injectArchiveFile,
  playerFaceFile,
} from '../../../archive/archive-file';
import {
  eyeOfCamera,
  flightInSight,
  toEngineCamera,
} from '../../../map/engine/camera-path';
import { FrameRateComponent } from '../../../map/frame-rate/frame-rate.component';
import {
  type LiveGroundHeight,
  liveGroundOf,
} from '../../../map/engine/ground';
import { listenToKeys } from '../../../map/engine/map-keys';
import { stageQuality } from '../../../map/engine/stage-quality';
import { MapSettings } from '../../../map/map-settings';
import { Motion } from '../../../motion/motion.service';
import { injectIsPageVisible } from '../../../utils/page-visible';
import { MAJOR, TOWN } from '../atlas-places';
import { knownType } from '../place-icon/place-icons';
import { moveMapFromPins } from './drags-on-pins';
import { roomFor, widthInDots } from './labels';
import {
  DrawnRoute,
  PIN_ICONS,
  pinMarker,
  PlacePin,
  routeMarkerId,
  routeMarkers,
  routeOfMarker,
} from './markers';
import { HiddenRoom, inFreeRoom, MapRoom, poseAround } from './overview';
import { PinGroupCardComponent } from './pin-group-card/pin-group-card.component';
import { CardSpot, cardSpot, groupPins } from './pin-groups';
import { PIN_MOTION, PinLook, PinMotion } from './pin-motion';
import { registerStripe, STRIPE, stripeEnds } from './pin-stripe';
import {
  playerMarker,
  playerMarkerId,
  playerOfMarker,
  Pursuit,
} from './player-markers';
import { onGround, pathAlongWith, PLAYER_VIEW } from './player-pursuit';

/** What the map is asked to show. A new object is a new wish, even for the same place. */
export interface AtlasView {
  /** Where its maps are. */
  folder: string;
  mapId: string;
  /** What it shows of the roof of the Nether. Null: it has none. */
  roof: NetherRoof | null;
  /** Where its detailed tiles come from, for that roof. They belong to `mapId`. */
  hiresSources: readonly HiresSource[];
  /** Null: from where the visitor is. */
  camera: BluemapCamera | null;
  /** Not in the Nether: its ground is its roof, and the camera would jump over it. */
  followsGround: boolean;
  /** Not in the Nether nor in the End: they would only be darker. */
  hasNight: boolean;
}

/**
 * In blocks. From afar, the map only has its relief; a larger one would weigh 20 MB more. The details of a
 * place would go on as far as the computer can draw them, for tens of megabytes: they stop here.
 */
const COMPUTER_VIEW = { relief: 1_000, details: 128, pixelRatio: 1.5 };
const PHONE_VIEW = { relief: 1_000, details: 96, pixelRatio: 1 };

/** In milliseconds: a map that receives nothing for this long is out of order. */
const PATIENCE = 15_000;
/** Then the map shows, even if tiles are still on their way. */
const WAIT_FOR_TILES = 2_500;
const FLIGHT = 1_800;
/** In blocks: farther, the flight goes over the mountains, and takes longer. */
const FAR = 400;
const LONG_FLIGHT = 3_200;

/** In blocks: from there on, the detailed tiles are a spot in the middle of the relief, then nothing at all. */
const FAR_FROM_DETAILS = 450;
/** In blocks: closer, all the pins are large. */
const NEAR = 700;
/** Closer still, the camera is in a room: the pins of the places behind the walls would fill it. */
const INSIDE = 25;
/** In pixels, as in the styles: the icon of a town, of another place, and of one that has no room. */
const PIN = { major: 60, sharpMajor: 50, side: 40, dot: 20, foot: 6 };
/** The same for the number of a group, from this many places on. */
const GROUP_SIDES = [
  { from: 100, side: 66 },
  { from: 0, side: 48 },
];
/** In pixels: the buttons at the top of the map. The card of a group stays under them. */
const BUTTONS = 60;
/** The zoom on a group is only offered when it brings the camera this much closer. */
const CLOSER = 0.85;
/** Above the feet of a player: his face in its frame, then with his name and the foot. */
const PLAYER = { face: 40, height: 78 };
/** As in the styles: a line in dots of the letters, then in pixels the plate around them and its room below. */
const LABEL = { line: 10, sides: 14, ends: 8, gap: 3, chosenGap: 12 };
/** What the visitor has chosen, or points at, always has its name. */
const CHOSEN = 1e6;
/** Then come the places that it holds: they show even when the camera is still far. */
const INSIDE_CHOSEN = 30;
const IMPORTANCE_OF_ROUTE = 10;

/** In milliseconds, between two positions of the players. */
const STEP_OF_PLAYERS = 1_000;
/** The group whose card is open. */
interface OpenGroup {
  pins: readonly PlacePin[];
  spot: CardSpot;
  /** Where the zoom leads. Null: it would not show more. */
  camera: BluemapCamera | null;
}

/** How bright the void is, next to the sky: the void of the maps is black. */
const FAR_LIGHT = 0.4;

/**
 * The live map of the Atlas, with its pins and its routes. It comes with the engine, by import(): only the
 * types of this file can be imported by the page.
 */
@Component({
  selector: 'app-atlas-stage',
  imports: [BluemapMapComponent, FrameRateComponent, PinGroupCardComponent],
  templateUrl: './atlas-stage.component.html',
  styleUrl: './atlas-stage.component.scss',
  // The pins are made by the engine, out of the reach of scoped styles
  encapsulation: ViewEncapsulation.None,
  host: {
    role: 'application',
    tabindex: '0',
    'aria-label':
      'Carte 3D : les flèches la déplacent. La liste des lieux mène aux mêmes endroits.',
    '(focus)': 'takeKeys(true)',
    '(blur)': 'takeKeys(false)',
    // The visitor takes the camera back
    '(pointerdown)': 'takeCamera()',
    '(wheel)': 'takeCamera()',
    '(keydown)': 'takeCamera()',
    '[style]': 'icons',
  },
})
export class AtlasStageComponent {
  readonly view = input.required<AtlasView>();
  readonly pins = input.required<readonly PlacePin[]>();
  readonly routes = input.required<readonly DrawnRoute[]>();
  readonly chosenPlace = input<string | null>(null);
  readonly chosenRoute = input<string | null>(null);
  readonly pointedPlace = input<string | null>(null);
  /** The players are asked for, and move. */
  readonly isLive = input(false);
  readonly pursuit = input<Pursuit | null>(null);
  /** In pixels, what the panels hide on each side: no name goes under them. */
  readonly hidden = input<HiddenRoom>({ left: 0, right: 0, bottom: 0 });

  /** Otherwise the page scrolls over it, as over a picture. */
  readonly isMovable = input(true);

  readonly placeChosen = output<string>();
  readonly routeChosen = output<string>();
  /** The first tiles are there. Again after each change of map. */
  readonly shown = output<void>();
  readonly failed = output<void>();
  /** Whether the camera is too far to see the detailed tiles. */
  readonly farFromDetails = output<boolean>();

  private readonly motion = inject(Motion);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly map = viewChild.required(BluemapMapComponent);

  protected readonly settings = inject(MapSettings);
  protected readonly quality = computed(() =>
    stageQuality(this.settings.isPhone ? PHONE_VIEW : COMPUTER_VIEW, {
      quality: this.settings.quality(),
      profile: this.settings.profile(),
      isPhone: this.settings.isPhone,
    }),
  );
  /** As in the styles: sharp screens, those of the phones, show smaller letters and smaller towns. */
  private readonly isSharp = window.matchMedia('(min-resolution: 2dppx)')
    .matches;
  /** In pixels, a dot of the letters. */
  private readonly dot = this.isSharp ? 1.5 : 2;
  private readonly majorSide = this.isSharp ? PIN.sharpMajor : PIN.major;
  protected readonly labelInterval = 200;
  protected readonly farthest = 8_000;
  /** It never goes back to undefined: the engine would start again. */
  protected readonly voidColor = signal<ColorValue | undefined>(undefined);

  /** Where a map opens. A flight inside the same map is asked for in `follow`. */
  protected readonly opening = linkedSignal<
    AtlasView,
    { mapId: string; camera: BluemapCamera | undefined; view: AtlasView }
  >({
    source: this.view,
    computation: (view, previous) =>
      previous?.value.mapId === view.mapId
        ? previous.value
        : {
            mapId: view.mapId,
            camera:
              view.camera ??
              (previous
                ? (this.map().getLiveCamera() ?? undefined)
                : undefined),
            view,
          },
  });

  protected readonly icons = PIN_ICONS;
  private readonly isPageVisible = injectIsPageVisible();
  /** Zero: a tab that nobody looks at leaves the server of the game alone. */
  protected readonly stepOfPlayers = computed(() =>
    this.isPageVisible() ? STEP_OF_PLAYERS : 0,
  );
  private readonly archiveFile = injectArchiveFile();
  /** Those of this dimension. */
  private readonly players = computed(() =>
    this.isLive()
      ? this.map()
          .players()
          .filter(({ foreign }) => !foreign)
      : [],
  );

  /** Not the players as the engine draws them: ours have their face, and only show in their own dimension. */
  protected readonly engineSets = computed(() =>
    this.isLive() ? [] : undefined,
  );

  /** Those whose layer has just been turned off: they stay for as long as it takes to see them go. */
  private readonly leaving = linkedSignal<
    readonly PlacePin[],
    readonly PlacePin[]
  >({
    source: this.pins,
    computation: (pins, previous) => {
      if (!previous || !this.motion.isAllowed()) {
        return [];
      }
      const ids = new Set(pins.map(({ place }) => place.id));
      return [...previous.source, ...previous.value].filter(
        ({ place }) => !ids.has(place.id),
      );
    },
  });
  private readonly leavingIds = computed(
    () => new Set(this.leaving().map(({ place }) => place.id)),
  );

  protected readonly markers = computed(() => [
    ...this.routes().flatMap((drawn) =>
      routeMarkers(drawn, drawn.route.id === this.chosenRoute()),
    ),
    ...[...this.pins(), ...this.leaving()].map(pinMarker),
    ...this.players().map((player) =>
      playerMarker(
        player,
        this.archiveFile(playerFaceFile(player.uuid)),
        this.motion.isAllowed() ? STEP_OF_PLAYERS : undefined,
      ),
    ),
  ]);
  private readonly importances = computed(
    () =>
      new Map([
        ...this.routes().map(({ route }): [string, number] => [
          routeMarkerId(route.id),
          IMPORTANCE_OF_ROUTE,
        ]),
        ...this.pins().map(({ place, importance }): [string, number] => [
          place.id,
          importance +
            (place.parent && place.parent === this.chosenPlace()
              ? INSIDE_CHOSEN
              : 0),
        ]),
      ]),
  );
  private readonly typesOfPlaces = computed(
    () =>
      new Map(
        this.pins().map(({ place }) => [place.id, knownType(place.type)]),
      ),
  );
  /** The marker that the visitor has chosen. */
  private readonly chosen = computed(() => {
    const route = this.chosenRoute();
    return route ? routeMarkerId(route) : this.chosenPlace();
  });

  /** The map has had its time: it shows with its first tile, without waiting for the others. */
  private readonly hasWaited = linkedSignal({
    source: () => this.opening().mapId,
    computation: () => false,
  });

  /** The ids of the places under each number, by the one that carries it. */
  private groups: ReadonlyMap<string, readonly string[]> = new Map();
  private readonly pinMotion = new PinMotion(this.motion);
  protected readonly openGroup = signal<OpenGroup | null>(null);
  protected readonly placesOfGroup = computed(
    () => this.openGroup()?.pins.map(({ place }) => place) ?? [],
  );
  protected readonly townOfGroup = computed(() => {
    const head = this.openGroup()?.pins[0];
    return head && head.importance >= MAJOR ? head.place.name : null;
  });

  /** The last wish that was granted: a player who moves is not a new one. */
  private readonly granted = signal<Pursuit | null>(null);
  /** The account of the player that the camera goes along with. */
  private readonly followed = signal<string | null>(null);
  /** The camera is moving with him. False while he is in another dimension, or gone. */
  private isAlongside = false;
  /**
   * The camera is where a player has led it, maybe high over the ground. The engine must not follow the ground
   * meanwhile: it would put the camera back on it at once.
   */
  protected readonly isHeld = signal(false);
  private groundAt: LiveGroundHeight | null = null;
  /** Measured when it changes, not at each frame. */
  private followingRoom: MapRoom = {
    width: 0,
    height: 0,
    left: 0,
    right: 0,
    bottom: 0,
  };
  /** The camera is being given back to the engine: a flight leaves after that. */
  private landing = Promise.resolve();
  /** The visitor has moved the camera since the last player was asked for. */
  private isCameraTaken = false;

  private isShown = false;
  /** Counts the flights: one that ends too late does not take the camera back. */
  private flight = 0;
  private hasOpened = false;
  private stallTimer?: ReturnType<typeof setTimeout>;
  private tilesTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    moveMapFromPins(this.element);
    registerStripe();
    // The window, or the map alone when it takes the whole screen of a phone
    const resize =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => this.keepInMiddle());
    resize?.observe(this.element);
    inject(DestroyRef).onDestroy(() => {
      resize?.disconnect();
      this.flight++;
      clearTimeout(this.stallTimer);
      clearTimeout(this.tilesTimer);
    });
    effect(() => {
      const view = this.view();
      untracked(() => this.follow(view));
    });
    effect(() => {
      const pursuit = this.pursuit();
      // Another dimension may have to open first
      const isThere = this.players().some(({ uuid }) => uuid === pursuit?.uuid);
      if (pursuit && isThere && pursuit !== this.granted()) {
        untracked(() => {
          this.granted.set(pursuit);
          this.flyToPlayer(pursuit.uuid);
        });
      }
    });
    effect(() => {
      const followed = this.followed();
      const isThere = this.players().some(({ uuid }) => uuid === followed);
      if (!isThere) {
        // A map that starts again has nobody either, and has lost its drive
        this.isAlongside = false;
      } else if (followed && !this.isAlongside) {
        // He was away, and is back
        untracked(() => this.flyToPlayer(followed));
      }
    });
    effect(() => {
      // The panels have made or taken room: he goes back to the middle of what is left
      this.hidden();
      untracked(() => this.keepInMiddle());
    });
    effect(() => {
      const loaded = this.map().tiles()?.loaded ?? 0;
      if (this.hasWaited() && loaded > 0) {
        untracked(() => this.show());
      }
    });
    effect(() => {
      // Its number has gone, or is elsewhere
      this.view();
      this.pins();
      this.hidden();
      untracked(() => this.openGroup.set(null));
    });
    effect((onCleanup) => {
      if (this.leaving().length > 0) {
        const timer = setTimeout(() => this.leaving.set([]), PIN_MOTION);
        onCleanup(() => clearTimeout(timer));
      }
    });
    effect(() => {
      // The engine has just put other pins
      this.map().markerTree();
      this.leaving();
      this.chosen();
      this.pointedPlace();
      this.hidden();
      requestAnimationFrame(() => this.placeLabels());
    });
  }

  protected takeKeys(isListening: boolean) {
    listenToKeys(this.element, isListening);
  }

  protected takeCamera() {
    this.isCameraTaken = true;
    this.openGroup.set(null);
    this.stopFollowing();
  }

  private keepInMiddle() {
    if (this.isAlongside) {
      this.followingRoom = this.room();
    }
  }

  protected onMapLoaded({ skyColor }: { skyColor: ColorValue }) {
    const { r, g, b } = skyColor;
    this.voidColor.set({
      r: r * FAR_LIGHT,
      g: g * FAR_LIGHT,
      b: b * FAR_LIGHT,
    });
    const { camera } = this.opening();
    if (this.hasOpened && camera) {
      // Back on a map with the camera of the last time: the engine sees no change, and goes to its start
      void this.map().flyTo(camera, { durationMs: 0 });
    }
    this.hasOpened = true;
    const { mapId } = this.opening();
    clearTimeout(this.tilesTimer);
    this.tilesTimer = setTimeout(() => {
      // Another map may have taken its place, and has just begun to wait
      if (mapId === this.opening().mapId) {
        this.hasWaited.set(true);
      }
    }, WAIT_FOR_TILES);
  }

  protected onIdle({ loaded }: { loaded: number }) {
    if (loaded > 0) {
      this.show();
    } else if (!this.isShown) {
      this.failed.emit();
    }
  }

  protected onError({ severity, kind }: BluemapErrorEvent) {
    // A tile that fails is asked for again, and leaves the others in place
    if (severity === 'error' && kind !== 'tile') {
      this.failed.emit();
    }
  }

  protected onMarkerClick({ markerId }: { markerId: string }) {
    const route = routeOfMarker(markerId);
    const player = playerOfMarker(markerId);
    if (player) {
      this.flyToPlayer(player);
    } else if (route) {
      this.routeChosen.emit(route);
    } else if (this.groups.has(markerId)) {
      this.showGroup(markerId);
    } else {
      this.placeChosen.emit(markerId);
    }
  }

  protected zoomOnGroup() {
    const camera = this.openGroup()?.camera;
    this.closeGroup();
    if (camera) {
      void this.fly(camera);
    }
  }

  protected closeGroup() {
    this.openGroup.set(null);
    // Its card had it: the arrows move the map again
    this.element.focus({ preventScroll: true });
  }

  private showGroup(head: string) {
    const live = this.map().getLiveCamera();
    const number = this.element.querySelector(
      `[data-marker="${CSS.escape(head)}"]`,
    );
    const byId = new Map(this.pins().map((pin) => [pin.place.id, pin]));
    const pins = this.groups.get(head)?.flatMap((id) => byId.get(id) ?? []);
    if (!live || !number || !pins) {
      return;
    }
    const map = this.element.getBoundingClientRect();
    const { left, right, top, bottom } = number.getBoundingClientRect();
    const hidden = this.hidden();
    const spot = cardSpot(
      {
        left: left - map.left,
        right: right - map.left,
        top: top - map.top,
        bottom: bottom - map.top,
      },
      {
        left: hidden.left,
        right: map.width - hidden.right,
        top: Math.max(BUTTONS, hidden.top ?? 0),
        bottom: map.height - hidden.bottom,
      },
      map.height,
    );
    const pose = poseAround(
      pins.map(({ position }) => position),
      live,
      this.room(),
    );
    const isCloser = pose.distance < live.distance * CLOSER;
    this.openGroup.set({
      pins,
      spot,
      camera: isCloser ? toEngineCamera(pose) : null,
    });
  }

  /**
   * Where the places are too close to each other, the most important one carries their number, and the others
   * wait under it. What the visitor has chosen keeps its own pin.
   *
   * From afar, only what matters has a large pin. A pin or a name that would cover a more important one waits
   * for the camera to come closer. Everything is read, then written.
   */
  protected placeLabels() {
    const camera = this.map().getLiveCamera();
    if (!camera) {
      return;
    }
    this.farFromDetails.emit(
      camera.mode !== 'free' && camera.distance >= FAR_FROM_DETAILS,
    );
    const chosen = this.chosen();
    const pointed = this.pointedPlace();
    const importances = this.importances();
    const isInside = camera.mode === 'free' || camera.distance < INSIDE;
    const isNear = camera.distance < NEAR && !isInside;

    const everything = [
      ...this.element.querySelectorAll<HTMLElement>('[data-marker]'),
    ].map((element) => {
      const id = element.dataset['marker'] ?? '';
      const { left, top, width, height } = element.getBoundingClientRect();
      const isLarge = element.classList.contains('large');
      // Behind the camera, the engine hides it: it is nowhere
      const isThere = width > 0;
      const isWanted = id === chosen || id === pointed;
      const importance = importances.get(id) ?? 0;
      return {
        id,
        element,
        isWanted,
        isThere,
        ownImportance: importance,
        importance: isWanted ? CHOSEN : importance,
        side: isWanted || importance >= TOWN ? this.majorSide : PIN.side,
        x: left + width / 2,
        // The place itself: the tip of a large pin, the middle of a small one
        ground: isLarge ? top + height + PIN.foot : top + height / 2,
      };
    });
    const leaving = this.leavingIds();
    const markers = everything.filter(({ id }) => !leaving.has(id));
    const players = [
      ...this.element.querySelectorAll<HTMLElement>('.atlas-player'),
    ].map((element, index) => {
      const { left, bottom, width } = element.getBoundingClientRect();
      const name = widthInDots([element.textContent ?? '']) * this.dot;
      return {
        id: playerMarkerId(String(index)),
        x: left + width / 2,
        y: bottom - PLAYER.height / 2,
        width: Math.max(PLAYER.face, name + LABEL.sides),
        height: PLAYER.height,
      };
    });

    const previousHeads = headsOf(this.groups);
    this.groups = isInside
      ? new Map()
      : groupPins(
          markers
            .filter(
              ({ id, isThere }) =>
                isThere && id !== chosen && !routeOfMarker(id),
            )
            .map(({ id, x, ground, ownImportance }) => ({
              id,
              x,
              y: ground,
              importance: ownImportance,
            })),
          this.groups,
        );
    const { groups } = this;
    const gathered = new Set(
      [...groups].flatMap(([head, ids]) =>
        ids.filter((id) => id !== head && id !== pointed),
      ),
    );
    const numbers = markers
      .filter(({ id }) => groups.has(id))
      .map(({ id, x, ground }) => {
        const side = sideOfGroup(groups.get(id)!.length);
        return { id, x, y: ground, width: side, height: side };
      });

    const large = markers
      .filter(
        ({ id, importance, isWanted }) =>
          !routeOfMarker(id) &&
          !groups.has(id) &&
          !gathered.has(id) &&
          (importance >= MAJOR || isNear) &&
          (!isInside || isWanted),
      )
      .map(({ ground, side, ...pin }) => ({
        ...pin,
        y: ground - PIN.foot - side / 2,
        width: side,
        height: side,
      }));
    const roomy = roomFor(large, [...players, ...numbers]);
    const pins = large.filter(({ id }) => roomy.has(id));

    const { left, right, top, bottom } = this.element.getBoundingClientRect();
    const hidden = this.hidden();
    const names = markers
      .filter(
        ({ id, importance }) =>
          // « Maison de Dreidro » is not the name of twenty places
          !gathered.has(id) && (!groups.has(id) || importance >= MAJOR),
      )
      .map(({ element, ground, side, ...name }) => {
        const lines = (element.textContent ?? '').split('\n');
        const height = lines.length * LABEL.line * this.dot + LABEL.ends;
        return {
          ...name,
          y:
            ground -
            height / 2 -
            (name.id === chosen ? LABEL.chosenGap : LABEL.gap) -
            this.heightOf(name.id, side, roomy.has(name.id)),
          width: widthInDots(lines) * this.dot + LABEL.sides,
          height,
        };
      })
      .filter(
        ({ x, y, width, height, isWanted }) =>
          y - height / 2 > top &&
          x - width / 2 > left + hidden.left &&
          x + width / 2 < right - hidden.right &&
          (!isInside || isWanted),
      );
    const named = roomFor(names, [...pins, ...numbers, ...players]);

    const heads = headsOf(groups);
    const places = new Map(everything.map((marker) => [marker.id, marker]));
    const homeOf = (id: string) => {
      const home = places.get(heads.get(id) ?? previousHeads.get(id) ?? id);
      return home && home.id !== id && home.isThere
        ? { x: home.x, y: home.ground }
        : null;
    };
    const startMotion = this.pinMotion.prepare(
      everything
        .filter(({ id, isThere }) => isThere && !routeOfMarker(id))
        .map(({ id, element, x, ground, side: largeSide }): PinLook => {
          const isShown = !gathered.has(id) && !leaving.has(id);
          const group = groups.get(id);
          const isLarge = roomy.has(id);
          const side = group
            ? sideOfGroup(group.length)
            : isLarge
              ? largeSide
              : PIN.dot;
          return {
            element,
            x,
            y: isLarge ? ground - PIN.foot - side / 2 : ground,
            side,
            isShown,
            home: homeOf(id),
            isInSight: x > left && x < right && ground > top && ground < bottom,
          };
        }),
    );

    for (const { element, id, side } of everything) {
      const isLarge = roomy.has(id);
      element.classList.toggle('large', isLarge);
      element.classList.toggle('major', isLarge && side === this.majorSide);
      element.classList.toggle('named', named.has(id));
      element.classList.toggle('chosen', id === chosen);
      element.classList.toggle('pointed', id === pointed);
      element.classList.toggle('gathered', gathered.has(id) || leaving.has(id));
      this.writeNumber(element, groups.get(id));
    }
    startMotion();
  }

  /** In pixels, how far a pin goes above its place. */
  private heightOf(id: string, side: number, isLarge: boolean): number {
    const group = this.groups.get(id);
    if (group) {
      return sideOfGroup(group.length) / 2;
    }
    return isLarge ? PIN.foot + side : PIN.dot / 2;
  }

  private writeNumber(element: HTMLElement, ids?: readonly string[]) {
    element.classList.toggle('group', !!ids);
    const icon = element.querySelector<HTMLElement>(':scope > i');
    if (!ids || !icon) {
      return;
    }
    const types = this.typesOfPlaces();
    const styles = stripeEnds(ids.map((id) => types.get(id) ?? 'autre'));
    icon.dataset['count'] = String(ids.length);
    element.style.setProperty('--group', `${sideOfGroup(ids.length)}px`);
    for (const [name, value] of Object.entries({ ...STRIPE, ...styles })) {
      icon.style.setProperty(name, value);
    }
  }

  private show() {
    if (!this.isShown) {
      clearTimeout(this.stallTimer);
      clearTimeout(this.tilesTimer);
      this.isShown = true;
      this.pinMotion.forget();
      this.shown.emit();
      this.placeLabels();
    }
  }

  private follow(view: AtlasView) {
    if (this.opening().view !== view && this.opening().mapId === view.mapId) {
      this.stopFollowing();
      if (view.camera) {
        void this.fly(view.camera);
      }
      return;
    }
    // Another map has another ground
    this.letGo();
    this.isShown = false;
    this.flight++;
    this.waitForTiles();
  }

  /** The camera goes to him, then goes along with him until the visitor takes it back. */
  private flyToPlayer(uuid: string) {
    const player = this.players().find((other) => other.uuid === uuid);
    if (player) {
      this.stopFollowing();
      this.isCameraTaken = false;
      const arrival = this.fly(
        toEngineCamera(
          inFreeRoom({ ...player.position, ...PLAYER_VIEW }, this.room()),
        ),
      );
      const { flight } = this;
      void arrival.then(() => {
        const isStillWanted = flight === this.flight && !this.isCameraTaken;
        if (isStillWanted && this.motion.isAllowed()) {
          this.goAlongWith(uuid);
        }
      });
    }
  }

  /** One drive for as long as he is there: at each frame, it reads where his marker is. */
  private goAlongWith(uuid: string) {
    const map = this.map();
    const start = map.getLiveCamera();
    if (!start) {
      return;
    }
    const markerId = playerMarkerId(uuid);
    const { folder, followsGround } = this.view();
    this.followingRoom = this.room();
    this.groundAt = followsGround
      ? liveGroundOf(folder, this.opening().mapId)
      : null;
    const path = pathAlongWith(
      {
        whereIsMarker: () => map.getMarkerPosition(markerId),
        room: () => this.followingRoom,
        groundAt: this.groundAt,
      },
      start,
    );
    this.followed.set(uuid);
    this.isHeld.set(true);
    this.isAlongside = map.drive((elapsed) => {
      const camera = path(elapsed);
      this.isAlongside = camera !== null;
      return camera;
    });
  }

  /** The picture does not move: the camera only looks at the ground again, for the engine to follow it. */
  private stopFollowing() {
    const { groundAt } = this;
    this.letGo();
    const camera = this.map().getLiveCamera();
    if (camera && groundAt) {
      this.landing = this.map().flyTo(onGround(camera, groundAt), {
        durationMs: 0,
      });
    }
  }

  /** Only stops this drive: a long flight is one too, and must reach its place. */
  private letGo() {
    if (this.isAlongside) {
      this.isAlongside = false;
      this.map().stopDrive();
    }
    this.followed.set(null);
    this.isHeld.set(false);
    this.groundAt = null;
  }

  private room(): MapRoom {
    const { width, height } = this.element.getBoundingClientRect();
    return { width, height, ...this.hidden() };
  }

  private waitForTiles() {
    clearTimeout(this.stallTimer);
    this.stallTimer = setTimeout(() => {
      if (document.hidden) {
        // It draws nothing: it is not late
        this.waitForTiles();
      } else if (!(this.map().tiles()?.loaded ?? 0)) {
        this.failed.emit();
      }
    }, PATIENCE);
  }

  /** Ends on arrival; never, for a flight that another one has replaced. */
  private async fly(camera: BluemapCamera): Promise<void> {
    const flight = ++this.flight;
    const map = this.map();
    await this.landing;
    if (flight !== this.flight) {
      return;
    }
    const live = map.getLiveCamera();
    const isMoving = this.motion.isAllowed();
    if (!live || !isMoving || !isFar(live, camera)) {
      map.stopDrive();
      await map.flyTo(camera, { durationMs: isMoving ? FLIGHT : 0 });
      return;
    }
    // Over the mountains, then in the pose of the place, that the visitor can turn around
    const path = flightInSight(live, camera, LONG_FLIGHT);
    await new Promise<void>((arrive) => {
      map.drive((elapsed) => {
        if (elapsed < LONG_FLIGHT) {
          return path(elapsed);
        }
        // Out of the frame that is being drawn
        queueMicrotask(() => {
          if (flight === this.flight) {
            void map.flyTo(camera, { durationMs: 0 }).then(() => {
              requestAnimationFrame(() => this.placeLabels());
              arrive();
            });
          }
        });
        return null;
      });
    });
  }
}

function isFar(from: BluemapCamera, to: BluemapCamera): boolean {
  const start = eyeOfCamera(from);
  const end = eyeOfCamera(to);
  return Math.hypot(end.x - start.x, end.z - start.z) > FAR;
}

function sideOfGroup(count: number): number {
  return GROUP_SIDES.find(({ from }) => count >= from)!.side;
}

/** The place that carries the number, for each of those under it. */
function headsOf(
  groups: ReadonlyMap<string, readonly string[]>,
): Map<string, string> {
  return new Map(
    [...groups].flatMap(([head, ids]) =>
      ids.map((id): [string, string] => [id, head]),
    ),
  );
}
