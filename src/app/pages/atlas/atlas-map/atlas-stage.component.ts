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
  BluemapRendering,
} from '@litopiacommunity/bluemap-angular';
import type { ColorValue } from '@litopiacommunity/bluemap-core';
import { eyeOfCamera, flightOver } from '../../../map/engine/camera-path';
import { listenToKeys } from '../../../map/engine/map-keys';
import { Motion } from '../../../motion/motion.service';
import { MAJOR } from '../atlas-places';
import { roomFor } from './labels';
import {
  DrawnRoute,
  pinMarker,
  PlacePin,
  routeMarkerId,
  routeMarkers,
  routeOfMarker,
} from './markers';
import type { HiddenRoom } from './overview';

/** What the map is asked to show. A new object is a new wish, even for the same place. */
export interface AtlasView {
  mapId: string;
  /** Null: from where the visitor is. */
  camera: BluemapCamera | null;
  /** Not in the Nether: its ground is its roof, and the camera would jump over it. */
  followsGround: boolean;
}

/**
 * In blocks. From afar, the map only has its relief; a larger one would weigh 20 MB more. The details of a
 * place would go on as far as the computer can draw them, for tens of megabytes: they stop here.
 */
const RELIEF = 1_000;
const DETAILS: BluemapRendering = { maxHiresViewDistance: 128 };
/** What a Galaxy S9+ can draw and keep, measured in LitopiaElytra. */
const PHONE_LIMITS: BluemapRendering = {
  maxHiresViewDistance: 96,
  hiresTriangleLimit: 1.8e6,
  hiresHeldTriangles: 3e6,
};

/** In milliseconds: a map that receives nothing for this long is out of order. */
const PATIENCE = 15_000;
/** Then the map shows, even if tiles are still on their way. */
const WAIT_FOR_TILES = 2_500;
const FLIGHT = 1_800;
/** In blocks: farther, the flight goes over the mountains, and takes longer. */
const FAR = 400;
const LONG_FLIGHT = 3_200;

/** In blocks: closer, all the pins are large. */
const NEAR = 700;
/** Closer still, the camera is in a room: the pins of the places behind the walls would fill it. */
const INSIDE = 25;
/** In pixels, as in the styles. */
const PIN = { side: 26, dot: 12, foot: 5 };
/** The labels are cut by the styles beyond the widest one. */
const LABEL = { widest: 230, perLetter: 6.8, sides: 16, height: 22 };
/** What the visitor has chosen always has its name. */
const CHOSEN = 1e6;
const IMPORTANCE_OF_ROUTE = 10;

/** How bright the void is, next to the sky: the void of the maps is black. */
const FAR_LIGHT = 0.4;

/**
 * The live map of the Atlas, with its pins and its routes. It comes with the engine, by import(): only the
 * types of this file can be imported by the page.
 */
@Component({
  selector: 'app-atlas-stage',
  imports: [BluemapMapComponent],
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
  },
})
export class AtlasStageComponent {
  readonly view = input.required<AtlasView>();
  readonly pins = input.required<readonly PlacePin[]>();
  readonly routes = input.required<readonly DrawnRoute[]>();
  readonly chosenPlace = input<string | null>(null);
  readonly chosenRoute = input<string | null>(null);
  /** In pixels, what the panels hide on each side: no name goes under them. */
  readonly hidden = input<HiddenRoom>({ left: 0, right: 0, bottom: 0 });

  readonly placeChosen = output<string>();
  readonly routeChosen = output<string>();
  /** The first tiles are there. Again after each change of map. */
  readonly shown = output<void>();
  readonly failed = output<void>();

  private readonly motion = inject(Motion);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly map = viewChild.required(BluemapMapComponent);

  protected readonly isPhone = window.matchMedia('(pointer: coarse)').matches;
  protected readonly rendering = this.isPhone ? PHONE_LIMITS : DETAILS;
  protected readonly relief = RELIEF;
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

  protected readonly markers = computed(() => [
    ...this.routes().flatMap((drawn) =>
      routeMarkers(drawn, drawn.route.id === this.chosenRoute()),
    ),
    ...this.pins().map(pinMarker),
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
          importance,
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
      const loaded = this.map().tiles()?.loaded ?? 0;
      if (this.hasWaited() && loaded > 0) {
        untracked(() => this.show());
      }
    });
    effect(() => {
      // The engine has just put other pins
      this.map().markerTree();
      this.chosen();
      this.hidden();
      requestAnimationFrame(() => this.placeLabels());
    });
  }

  protected takeKeys(isListening: boolean) {
    listenToKeys(this.element, isListening);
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
    if (route) {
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
    const chosen = this.chosen();
    const importances = this.importances();
    const isInside = camera.mode === 'free' || camera.distance < INSIDE;
    const isNear = camera.distance < NEAR && !isInside;

    const markers = [
      ...this.element.querySelectorAll<HTMLElement>('[data-marker]'),
    ].map((element) => {
      const id = element.dataset['marker'] ?? '';
      const { left, top, width, height } = element.getBoundingClientRect();
      const isLarge = element.classList.contains('large');
      return {
        id,
        element,
        importance: id === chosen ? CHOSEN : (importances.get(id) ?? 0),
        x: left + width / 2,
        // The place itself: the tip of a large pin, the middle of a dot
        ground: isLarge ? top + height + PIN.foot : top + height / 2,
      };
    });

    const large = markers
      .filter(
        ({ id, importance }) =>
          !routeOfMarker(id) &&
          (importance >= MAJOR || isNear) &&
          (!isInside || id === chosen),
      )
      .map(({ ground, ...pin }) => ({
        ...pin,
        y: ground - PIN.foot - PIN.side / 2,
        width: PIN.side,
        height: PIN.side,
      }));
    const roomy = roomFor(large);
    const pins = large.filter(({ id }) => roomy.has(id));

    const { left, right } = this.element.getBoundingClientRect();
    const hidden = this.hidden();
    const names = markers
      .map(({ element, ground, ...name }) => ({
        ...name,
        y:
          ground -
          LABEL.height / 2 -
          (roomy.has(name.id) ? PIN.foot + PIN.side : PIN.dot / 2),
        width: Math.min(
          LABEL.widest,
          (element.textContent?.length ?? 0) * LABEL.perLetter + LABEL.sides,
        ),
        height: LABEL.height,
      }))
      .filter(
        ({ id, x, width }) =>
          x - width / 2 > left + hidden.left &&
          x + width / 2 < right - hidden.right &&
          (!isInside || id === chosen),
      );
    const named = roomFor(names, pins);

    for (const { element, id } of markers) {
      element.classList.toggle('large', roomy.has(id));
      element.classList.toggle('named', named.has(id));
      element.classList.toggle('chosen', id === chosen);
    }
  }

  private show() {
    if (!this.isShown) {
      clearTimeout(this.stallTimer);
      clearTimeout(this.tilesTimer);
      this.isShown = true;
      this.shown.emit();
      this.placeLabels();
    }
  }

  private follow(view: AtlasView) {
    if (this.opening().view !== view && this.opening().mapId === view.mapId) {
      if (view.camera) {
        void this.fly(view.camera);
      }
      return;
    }
    this.isShown = false;
    this.flight++;
    this.waitForTiles();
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

  private async fly(camera: BluemapCamera): Promise<void> {
    const flight = ++this.flight;
    const map = this.map();
    const live = map.getLiveCamera();
    const isMoving = this.motion.isAllowed();
    if (!live || !isMoving || !isFar(live, camera)) {
      map.stopDrive();
      await map.flyTo(camera, { durationMs: isMoving ? FLIGHT : 0 });
      return;
    }
    // Over the mountains, then in the pose of the place, that the visitor can turn around
    const path = flightOver(live, camera, LONG_FLIGHT);
    map.drive((elapsed) => {
      if (elapsed < LONG_FLIGHT) {
        return path(elapsed);
      }
      // Out of the frame that is being drawn
      queueMicrotask(() => {
        if (flight === this.flight) {
          void map.flyTo(camera, { durationMs: 0 });
        }
      });
      return null;
    });
  }
}

function isFar(from: BluemapCamera, to: BluemapCamera): boolean {
  const start = eyeOfCamera(from);
  const end = eyeOfCamera(to);
  return Math.hypot(end.x - start.x, end.z - start.z) > FAR;
}
