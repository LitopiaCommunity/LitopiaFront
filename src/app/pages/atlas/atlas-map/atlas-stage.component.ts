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
import type { ColorValue } from '@litopiacommunity/bluemap-core';
import {
  injectArchiveFile,
  playerFaceFile,
} from '../../../archive/archive-file';
import {
  eyeOfCamera,
  flightOver,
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
import { roomFor } from './labels';
import {
  DrawnRoute,
  PIN_ICONS,
  pinMarker,
  PlacePin,
  routeMarkerId,
  routeMarkers,
  routeOfMarker,
} from './markers';
import { HiddenRoom, inFreeRoom, MapRoom } from './overview';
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
  /** Null: from where the visitor is. */
  camera: BluemapCamera | null;
  /** Not in the Nether: its ground is its roof, and the camera would jump over it. */
  followsGround: boolean;
  /** Not in the Nether nor in the End: they would only be darker. */
  hasNight: boolean;
  /** What the previous map showed from the same camera: it stays under the pins until this one is there. */
  still: string | null;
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
/** What the next map waits for the last picture of this one. */
const SNAPSHOT_TIME = 300;
const FLIGHT = 1_800;
/** In blocks: farther, the flight goes over the mountains, and takes longer. */
const FAR = 400;
const LONG_FLIGHT = 3_200;

/** In blocks: from there on, the engine loads no detailed tile, only the relief. */
const ONLY_RELIEF = 1_000;
/** In blocks: closer, all the pins are large. */
const NEAR = 700;
/** Closer still, the camera is in a room: the pins of the places behind the walls would fill it. */
const INSIDE = 25;
/** In pixels, as in the styles: the icon of a town, of another place, and of one that has no room. */
const PIN = { major: 48, side: 32, dot: 16, foot: 6 };
/** Above the feet of a player: his face, his name and the foot. */
const PLAYER = { width: 110, height: 72 };
/** The labels are cut by the styles beyond the widest one. */
const LABEL = { widest: 230, perLetter: 6.8, sides: 16, height: 22 };
/** What the visitor has chosen, or points at, always has its name. */
const CHOSEN = 1e6;
/** Then come the places that it holds: they show even when the camera is still far. */
const INSIDE_CHOSEN = 30;
const IMPORTANCE_OF_ROUTE = 10;

/** In milliseconds, between two positions of the players. */
const STEP_OF_PLAYERS = 1_000;
/** How bright the void is, next to the sky: the void of the maps is black. */
const FAR_LIGHT = 0.4;

/**
 * The live map of the Atlas, with its pins and its routes. It comes with the engine, by import(): only the
 * types of this file can be imported by the page.
 */
@Component({
  selector: 'app-atlas-stage',
  imports: [BluemapMapComponent, FrameRateComponent],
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
    '(window:resize)': 'keepInMiddle()',
    '[style]': 'icons',
    '[class.holding]': '!!still()',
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

  readonly placeChosen = output<string>();
  readonly routeChosen = output<string>();
  /** The first tiles are there. Again after each change of map. */
  readonly shown = output<void>();
  readonly failed = output<void>();
  /** Whether the camera is too far for the detailed tiles. */
  readonly onlyRelief = output<boolean>();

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

  protected readonly still = linkedSignal(() => this.view().still);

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

  protected readonly markers = computed(() => [
    ...this.routes().flatMap((drawn) =>
      routeMarkers(drawn, drawn.route.id === this.chosenRoute()),
    ),
    ...this.pins().map(pinMarker),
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
    inject(DestroyRef).onDestroy(() => {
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
      // The engine has just put other pins
      this.map().markerTree();
      this.chosen();
      this.pointedPlace();
      this.hidden();
      requestAnimationFrame(() => this.placeLabels());
    });
  }

  /** What is on the screen, without its pins. Null when nothing is drawn, or not in time. */
  async snapshot(): Promise<string | null> {
    return this.isShown
      ? this.map().snapshot({ timeoutMs: SNAPSHOT_TIME })
      : this.still();
  }

  protected takeKeys(isListening: boolean) {
    listenToKeys(this.element, isListening);
  }

  protected takeCamera() {
    // It would not move with the camera
    this.still.set(null);
    this.isCameraTaken = true;
    this.stopFollowing();
  }

  protected keepInMiddle() {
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
    } else {
      this.placeChosen.emit(markerId);
    }
  }

  /**
   * From afar, only what matters has a large pin. A pin or a name that would cover a more important one waits
   * for the camera to come closer. Everything is read, then written.
   */
  protected placeLabels() {
    const camera = this.map().getLiveCamera();
    if (!camera) {
      return;
    }
    this.onlyRelief.emit(
      camera.mode !== 'free' && camera.distance >= ONLY_RELIEF,
    );
    const chosen = this.chosen();
    const pointed = this.pointedPlace();
    const importances = this.importances();
    const isInside = camera.mode === 'free' || camera.distance < INSIDE;
    const isNear = camera.distance < NEAR && !isInside;

    const markers = [
      ...this.element.querySelectorAll<HTMLElement>('[data-marker]'),
    ].map((element) => {
      const id = element.dataset['marker'] ?? '';
      const { left, top, width, height } = element.getBoundingClientRect();
      const isLarge = element.classList.contains('large');
      const isWanted = id === chosen || id === pointed;
      const importance = importances.get(id) ?? 0;
      return {
        id,
        element,
        isWanted,
        importance: isWanted ? CHOSEN : importance,
        side: isWanted || importance >= TOWN ? PIN.major : PIN.side,
        x: left + width / 2,
        // The place itself: the tip of a large pin, the middle of a small one
        ground: isLarge ? top + height + PIN.foot : top + height / 2,
      };
    });
    const players = [
      ...this.element.querySelectorAll<HTMLElement>('.atlas-player'),
    ].map((element, index) => {
      const { left, bottom, width } = element.getBoundingClientRect();
      return {
        id: playerMarkerId(String(index)),
        x: left + width / 2,
        y: bottom - PLAYER.height / 2,
        ...PLAYER,
      };
    });

    const large = markers
      .filter(
        ({ id, importance, isWanted }) =>
          !routeOfMarker(id) &&
          (importance >= MAJOR || isNear) &&
          (!isInside || isWanted),
      )
      .map(({ ground, side, ...pin }) => ({
        ...pin,
        y: ground - PIN.foot - side / 2,
        width: side,
        height: side,
      }));
    const roomy = roomFor(large, players);
    const pins = large.filter(({ id }) => roomy.has(id));

    const { left, right } = this.element.getBoundingClientRect();
    const hidden = this.hidden();
    const names = markers
      .map(({ element, ground, side, ...name }) => ({
        ...name,
        y:
          ground -
          LABEL.height / 2 -
          (roomy.has(name.id) ? PIN.foot + side : PIN.dot / 2),
        width: Math.min(
          LABEL.widest,
          (element.textContent?.length ?? 0) * LABEL.perLetter + LABEL.sides,
        ),
        height: LABEL.height,
      }))
      .filter(
        ({ x, width, isWanted }) =>
          x - width / 2 > left + hidden.left &&
          x + width / 2 < right - hidden.right &&
          (!isInside || isWanted),
      );
    const named = roomFor(names, [...pins, ...players]);

    for (const { element, id, side } of markers) {
      const isLarge = roomy.has(id);
      element.classList.toggle('large', isLarge);
      element.classList.toggle('major', isLarge && side === PIN.major);
      element.classList.toggle('named', named.has(id));
      element.classList.toggle('chosen', id === chosen);
      element.classList.toggle('pointed', id === pointed);
    }
  }

  private show() {
    if (!this.isShown) {
      clearTimeout(this.stallTimer);
      clearTimeout(this.tilesTimer);
      this.isShown = true;
      this.still.set(null);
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
    const path = flightOver(live, camera, LONG_FLIGHT);
    await new Promise<void>((arrive) => {
      map.drive((elapsed) => {
        if (elapsed < LONG_FLIGHT) {
          return path(elapsed);
        }
        // Out of the frame that is being drawn
        queueMicrotask(() => {
          if (flight === this.flight) {
            void map.flyTo(camera, { durationMs: 0 }).then(arrive);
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
