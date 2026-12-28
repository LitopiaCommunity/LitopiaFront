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
} from '@angular/core';
import {
  BluemapCamera,
  BluemapErrorEvent,
  BluemapMapComponent,
} from '@litopiacommunity/bluemap-angular';
import type { ColorValue } from '@litopiacommunity/bluemap-core';
import { Motion } from '../../../motion/motion.service';
import { isInWindow } from '../../in-window';
import { MapSettings } from '../../map-settings';
import { eyeOfCamera, flightOver, targetOf } from '../camera-path';
import { FrameRateComponent } from '../frame-rate/frame-rate.component';
import { listenToKeys } from '../map-keys';
import type { PlaceScene } from '../place-scene';
import { stageQuality } from '../stage-quality';

/**
 * In blocks. What is far hardly shows in a small view, and a relief of 1000 would weigh 8 MB more. With 500,
 * the engine 0.4.0 forgets the tiles of the relief on the north side: coarser ones stand in for them.
 */
const COMPUTER_VIEW = { relief: 500, details: 128, pixelRatio: 1.5 };
const PHONE_VIEW = { relief: 500, details: 96, pixelRatio: 1 };

/** In milliseconds: a map that receives nothing for this long is out of order. */
const PATIENCE = 10_000;
/** Then the map shows, even if tiles are still on their way: they arrive under the eyes of the visitor. */
const WAIT_FOR_TILES = 3_000;
const FLIGHT = 2_200;
/** In blocks: farther, the flight goes over the mountains, and takes longer. */
const FAR = 250;
const LONG_FLIGHT = 4_000;

/** How bright the void is, next to the sky. */
const FAR_LIGHT = 0.4;

/** Someone who explores looks at the ground in front of him, not at the sky. */
const EXPLORING = { distance: 40, highestAngle: 1.3 };

/** A place on its map: the camera moves as the archive says, until the visitor takes it. */
@Component({
  selector: 'app-place-stage',
  imports: [BluemapMapComponent, FrameRateComponent],
  templateUrl: './place-stage.component.html',
  styles: ':host { display: block; position: relative; height: 100%; }',
})
export class PlaceStageComponent {
  /** On the same map, the camera flies to the next one. */
  readonly scene = input.required<PlaceScene>();
  /** The visitor holds the camera. Once he lets it go, it comes back to the place. */
  readonly isExploring = input(false);

  /** Something hides the page: nothing is drawn until it goes. */
  readonly isResting = input(false);

  /** There is something to see: the first tiles are there. Again after each change of map. */
  readonly shown = output<void>();
  /** Nothing comes, or this device cannot draw it. The map is to be removed. */
  readonly failed = output<void>();

  private readonly motion = inject(Motion);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly map = viewChild.required(BluemapMapComponent);

  private readonly mapId = computed(() => this.scene().mapId);
  /** Where a map opens. A flight inside the same map is asked for in `moveTo`. */
  protected readonly opening = linkedSignal<PlaceScene, PlaceScene>({
    source: this.scene,
    computation: (scene, previous) =>
      previous?.value.mapId === scene.mapId ? previous.value : scene,
  });

  private readonly isReady = linkedSignal({
    source: this.mapId,
    computation: () => false,
  });
  private readonly hasWaited = linkedSignal({
    source: this.mapId,
    computation: () => false,
  });

  protected readonly settings = inject(MapSettings);
  protected readonly quality = computed(() =>
    stageQuality(
      this.settings.isPhone ? PHONE_VIEW : COMPUTER_VIEW,
      this.settings.quality(),
      this.settings.isPhone,
    ),
  );

  /**
   * The void of the maps is black: a line at the horizon, and a hole where the relief ends. This one looks
   * like a sea, far away. It never goes back to undefined: the engine would start again.
   */
  protected readonly voidColor = signal<ColorValue | undefined>(undefined);

  /** The camera is where the scene starts: true for a map that has just opened. */
  private isInPlace = false;
  /** Counts the movements: a flight that ends too late starts nothing. */
  private movement = 0;
  private stallTimer?: ReturnType<typeof setTimeout>;
  private tilesTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.movement++;
      clearTimeout(this.stallTimer);
      clearTimeout(this.tilesTimer);
    });
    effect(() => this.watchLoading());
    effect(() => {
      const scene = this.scene();
      const isExploring = this.isExploring();
      if (this.isReady()) {
        untracked(() => void this.moveTo(scene, isExploring));
      }
    });
  }

  /** What is on the screen now; null when there is nothing to keep, or out of the window. */
  async snapshot(timeout: number): Promise<string | null> {
    return this.isReady() && isInWindow(this.element) && !this.isResting()
      ? this.map().snapshot({ timeoutMs: timeout })
      : null;
  }

  protected onMapLoaded({ skyColor }: { skyColor: ColorValue }) {
    this.voidColor.set(farAway(skyColor));
    const mapId = this.mapId();
    clearTimeout(this.tilesTimer);
    this.tilesTimer = setTimeout(() => {
      // Another map may have taken its place, and has just begun to wait
      if (mapId === this.mapId()) {
        this.hasWaited.set(true);
      }
    }, WAIT_FOR_TILES);
  }

  protected onIdle({ loaded }: { loaded: number }) {
    if (loaded > 0) {
      this.show();
    } else if (!this.isReady()) {
      this.failed.emit();
    }
  }

  protected onError({ severity, kind }: BluemapErrorEvent) {
    // A tile that fails is asked for again, and leaves the others in place
    if (severity === 'error' && kind !== 'tile') {
      this.failed.emit();
    }
  }

  private show() {
    if (!this.isReady()) {
      clearTimeout(this.stallTimer);
      clearTimeout(this.tilesTimer);
      this.isInPlace = this.opening() === this.scene();
      this.isReady.set(true);
      this.shown.emit();
    }
  }

  /** Each sign of life of the map gives it more time. */
  private watchLoading() {
    this.mapId();
    if (this.isReady()) {
      return;
    }
    const map = this.map();
    map.status();
    map.loading();
    const loaded = map.tiles()?.loaded ?? 0;
    if (this.hasWaited() && loaded > 0) {
      untracked(() => this.show());
      return;
    }
    this.waitForNews();
  }

  private waitForNews() {
    clearTimeout(this.stallTimer);
    this.stallTimer = setTimeout(() => {
      // Out of sight, the engine rests: it is not late
      if (isInWindow(this.element) && !this.isResting()) {
        this.failed.emit();
      } else {
        this.waitForNews();
      }
    }, PATIENCE);
  }

  private async moveTo(scene: PlaceScene, isExploring: boolean) {
    const movement = ++this.movement;
    const map = this.map();
    listenToKeys(this.element, isExploring);
    if (isExploring) {
      this.isInPlace = false;
      map.stopDrive();
      const camera = map.getLiveCamera();
      if (camera?.mode === 'free') {
        await this.fly(explorable(camera));
      }
      return;
    }
    if (!this.isInPlace) {
      map.stopDrive();
      await this.fly(scene.start);
      if (movement !== this.movement) {
        return;
      }
    }
    // From now on, any other scene is a flight away
    this.isInPlace = false;
    if (scene.path && this.motion.isAllowed()) {
      map.drive(scene.path);
    }
  }

  private async fly(camera: BluemapCamera): Promise<void> {
    const map = this.map();
    const live = map.getLiveCamera();
    const isMoving = this.motion.isAllowed();
    if (isMoving && live && isFar(live, camera)) {
      await this.flyOver(live, camera);
      return;
    }
    await map.flyTo(camera, { durationMs: isMoving ? FLIGHT : 0 });
  }

  /** Never ends when another movement takes its place: that one has its own end. */
  private flyOver(from: BluemapCamera, to: BluemapCamera): Promise<void> {
    const map = this.map();
    const { movement } = this;
    const path = flightOver(from, to, LONG_FLIGHT);
    return new Promise((resolve) => {
      map.drive((elapsed) => {
        if (elapsed < LONG_FLIGHT) {
          return path(elapsed);
        }
        // Out of the frame that is being drawn
        queueMicrotask(() => {
          if (movement === this.movement) {
            void map.flyTo(to, { durationMs: 0 }).then(resolve);
          }
        });
        return null;
      });
    });
  }
}

/** Not the colour of the sky itself: under the water of the detailed tiles, the void would shine. */
function farAway({ r, g, b }: ColorValue): ColorValue {
  return { r: r * FAR_LIGHT, g: g * FAR_LIGHT, b: b * FAR_LIGHT };
}

function isFar(from: BluemapCamera, to: BluemapCamera): boolean {
  const start = eyeOfCamera(from);
  const end = eyeOfCamera(to);
  return Math.hypot(end.x - start.x, end.z - start.z) > FAR;
}

/** The free camera has no point to turn around: the one in front of it becomes that point. */
function explorable({
  position,
  rotation,
  angle,
}: BluemapCamera): BluemapCamera {
  const { distance, highestAngle } = EXPLORING;
  const lowered = Math.min(angle, highestAngle);
  return {
    mode: 'perspective',
    position: targetOf(position, distance, lowered, rotation),
    distance,
    angle: lowered,
    rotation,
  };
}
