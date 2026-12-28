import {
  afterNextRender,
  booleanAttribute,
  Component,
  ComponentRef,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  inputBinding,
  NgZone,
  output,
  outputBinding,
  signal,
  untracked,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { PlaceType, PlaceView } from '../../apis/archive-api';
import { ArchiveImageComponent } from '../../archive/components/archive-image/archive-image.component';
import { canLoadMuch } from '../../archive/components/banner-image/wants-original';
import { typeset } from '../../archive/french-text';
import { Motion } from '../../motion/motion.service';
import { OnScreen } from '../../motion/on-screen.service';
import { PixelIconComponent } from '../../pixel/pixel-icon.component';
// Only their types: their code comes with the engine
import type { PlaceStageComponent } from '../engine/place-stage/place-stage.component';
import type { PlaceScene } from '../engine/place-scene';
import { FrameRateComponent } from '../frame-rate/frame-rate.component';
import { GestureHintComponent } from '../gesture-hint/gesture-hint.component';
import { isInWindow } from '../in-window';
import { FreezableMap, LiveMap } from '../live-map';
import { MapCatalogue } from '../map-catalogue';
import { LoadedMapEngine, MapEngine } from '../map-engine';
import { MapSettings } from '../map-settings';
import { VisitorGesture } from '../visitor-gesture';

/**
 * When the map opens:
 * - `auto`: by itself on a computer, once the picture is in the window and its visitor has moved. Never when
 *   he saves his data or asked for less motion. On a phone, on the button;
 * - `now`: as soon as there is a place to show. For a page where the visitor has just chosen it;
 * - `click`: on the button only.
 *
 * With `auto` and `now`, each place opens once: after a failure or « Revenir à l’image », the picture stays
 * until the page shows another place.
 */
export type PlaceMapStart = 'auto' | 'now' | 'click';

export type PlaceMapState = 'picture' | 'loading' | 'live' | 'failed';

/** In milliseconds: someone who scrolls past the picture to go farther does not open its map. */
const LOOKING_TIME = 250;
/** The part of the picture that has to be in the window. */
const LOOKED_AT = 0.3;
/** In milliseconds: what the next map waits for the still picture of this one. */
const SNAPSHOT_TIME = 300;

/**
 * A place: its picture, then its 3D map in its stead. The picture is all there is on the server, without
 * JavaScript or WebGL, when the maps are turned off, and for a place without a map. It takes the width of
 * its parent, in 16/10: the page can give it another `aspect-ratio` or a height.
 *
 * Between its tags:
 * - `mapPoster`: its own picture, in the place of `poster`. Not inside an `@if`: even false, it counts as a
 *   picture, and `poster` does not come;
 * - `mapTool`: before its buttons, as soon as the map can open;
 * - `mapNote`: under the map once it is there, to say which world it shows.
 *
 * With `immersed`, it is what the visitor looks at, over the rest of a page: every gesture is for the map as
 * soon as it is there, and its cross asks the page to put it away (`closed`).
 */
@Component({
  selector: 'app-place-map',
  exportAs: 'appPlaceMap',
  imports: [
    ArchiveImageComponent,
    FrameRateComponent,
    GestureHintComponent,
    PixelIconComponent,
  ],
  templateUrl: './place-map.component.html',
  styleUrl: './place-map.component.scss',
  host: {
    role: 'group',
    '[attr.aria-label]': 'typeset(name())',
    '[class]': 'state()',
    '[class.exploring]': 'isExploring()',
    '[class.can-open]': 'canOpen()',
    '[class.banner]': 'banner()',
    '[class.immersed]': 'immersed()',
    // On the document: a click on the map leaves the focus nowhere
    '(document:keydown.escape)': 'isExploring.set(immersed() && isExploring())',
  },
})
export class PlaceMapComponent implements FreezableMap {
  /** The first one is shown. None: only the picture. Another one on the same map: the camera flies there. */
  readonly views = input.required<readonly PlaceView[]>();
  /** The name of the place. */
  readonly name = input.required<string>();
  /** « vignettes/… » or « medias/… ». Null: the colour of the season, and the name. */
  readonly poster = input<string | null>(null);
  /** Its name is already beside it: without a picture, there is only a drawing. */
  readonly unnamed = input(false, { transform: booleanAttribute });
  /** For the picture that opens a page. */
  readonly eager = input(false, { transform: booleanAttribute });
  /**
   * In the `ficheBanner` of a page: the layout gives its height, writes the title on it, and it keeps its
   * buttons beside that title.
   */
  readonly banner = input(false, { transform: booleanAttribute });
  readonly start = input<PlaceMapStart>('auto');
  /** Tells how far to stand from a place that nobody has framed. */
  readonly type = input<PlaceType>('autre');
  /** Prefers the still view of the place, if it has one, to a camera that moves. */
  readonly still = input(false, { transform: booleanAttribute });
  readonly immersed = input(false, { transform: booleanAttribute });
  /** The cross of an `immersed` one. */
  readonly closed = output();

  private readonly engine = inject(MapEngine);
  private readonly catalogue = inject(MapCatalogue);
  private readonly liveMap = inject(LiveMap);
  private readonly motion = inject(Motion);
  private readonly gesture = inject(VisitorGesture);
  private readonly onScreen = inject(OnScreen);
  private readonly zone = inject(NgZone);
  protected readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly container = viewChild.required('stage', {
    read: ViewContainerRef,
  });

  private readonly toggleButton =
    viewChild<ElementRef<HTMLButtonElement>>('toggleButton');
  private readonly closeButton =
    viewChild<ElementRef<HTMLButtonElement>>('closeButton');

  private readonly currentState = signal<PlaceMapState>('picture');
  readonly state = this.currentState.asReadonly();
  readonly view = computed(() => this.views().at(0) ?? null);
  private readonly canDraw = signal(false);
  /** Whether this browser can draw a map. Known once the picture is near the window. */
  readonly isSupported = this.canDraw.asReadonly();
  /** There is a map to open, and this browser can draw it. */
  readonly canOpen = computed(() => this.isSupported() && !!this.view());
  readonly isOpen = computed(() =>
    ['loading', 'live'].includes(this.currentState()),
  );
  readonly isExploring = signal(false);

  protected readonly isTerrainOnly = computed(
    () => !!this.view()?.map.terrainOnly,
  );
  /** The last thing that a map which had to go has shown. */
  protected readonly stillPicture = signal<string | null>(null);
  protected readonly settings = inject(MapSettings);
  protected readonly typeset = typeset;

  private readonly isLookedAt = signal(false);
  private readonly wantsAuto = signal(false);
  /** It opens by itself as soon as it has a place: the page can then go and get it. */
  readonly isAwaited = computed(
    () => this.wantsAuto() && this.isLookedAt() && this.gesture.hasHappened(),
  );
  /** Whether this place was already opened: it does not open again by itself. */
  private hasStarted = false;
  /** Its last picture is being taken, then its map goes. */
  private isFreezing = false;

  private readonly scene = signal<PlaceScene | null>(null);
  private stage?: ComponentRef<PlaceStageComponent>;
  /** Counts the openings and closings: what an old one was waiting for no longer matters. */
  private run = 0;

  constructor() {
    afterNextRender(() => this.prepare());
    effect(() => {
      const view = this.view();
      untracked(() => this.follow(view));
    });
    effect(() => {
      // Read here too: another place, even with the same map and the same settings, is another start
      if (this.view() && this.canOpen() && this.shouldStart()) {
        untracked(() => this.startByItself());
      }
    });
    effect(() => {
      // Again after each place: the camera is given back while it flies to the next one
      if (this.immersed() && this.state() === 'live' && this.view()) {
        this.isExploring.set(true);
      }
    });
    this.destroyRef.onDestroy(() => this.remove());
  }

  /** Shows the map in the place of the picture. Does nothing without a map, or if it is already there. */
  async open(): Promise<void> {
    const view = this.view();
    if (!this.canOpen() || !view || this.isOpen()) {
      return;
    }
    const run = ++this.run;
    this.hasStarted = true;
    this.currentState.set('loading');
    await this.liveMap.take(this);
    await this.show(view, run);
  }

  /** For a page whose own button has just opened the map, and is gone. An `immersed` one: on its cross. */
  focus() {
    const button = this.closeButton() ?? this.toggleButton();
    button?.nativeElement.focus({ preventScroll: true });
  }

  /** Back to the picture. The engine lets its memory go. */
  close() {
    this.remove();
    this.stillPicture.set(null);
    this.currentState.set('picture');
  }

  /**
   * Another map takes its place: this one leaves the last thing it has shown. Out of the window, the engine
   * draws nothing: the first picture then comes back, and the map too once it is seen again.
   */
  async freeze(): Promise<void> {
    const run = ++this.run;
    this.isFreezing = true;
    const picture = await this.lastPicture();
    if (run === this.run) {
      this.remove();
      this.stillPicture.set(picture);
      this.currentState.set('picture');
      this.hasStarted = this.isInSight();
    }
  }

  isInSight(): boolean {
    return isInWindow(this.element);
  }

  /** Null when the map has not shown anything yet, or cannot tell in time. */
  private async lastPicture(): Promise<string | null> {
    const picture = await this.stage?.instance
      .snapshot(SNAPSHOT_TIME)
      .catch(() => null);
    return picture ?? null;
  }

  protected toggle() {
    if (this.isOpen()) {
      this.close();
    } else {
      void this.open();
    }
  }

  protected toggleExploring() {
    this.isExploring.update((isExploring) => !isExploring);
  }

  /** Loads what the map needs, then puts it, or moves the one that is there. */
  private async show(view: PlaceView, run: number) {
    try {
      const [engine, maps] = await Promise.all([
        this.engine.load(),
        this.catalogue.load(),
      ]);
      const scene = await engine.findScene(view, maps, {
        mapFolder: this.catalogue.folder,
        type: this.type(),
        isStill: this.still(),
      });
      if (run !== this.run) {
        return;
      }
      if (!scene) {
        this.fail();
        return;
      }
      if (this.scene() && this.scene()?.mapId !== scene.mapId) {
        // The last thing seen of this world stays until the other one is there
        const picture = await this.lastPicture();
        if (run !== this.run) {
          return;
        }
        this.stillPicture.set(picture);
      }
      if (this.scene()?.mapId !== scene.mapId) {
        this.currentState.set('loading');
      }
      this.scene.set(scene);
      this.stage ??= this.createStage(engine);
    } catch (error) {
      if (run === this.run) {
        console.warn('3D map not opened:', error);
        this.fail();
      }
    }
  }

  private createStage({
    PlaceStageComponent: Stage,
    injector,
  }: LoadedMapEngine) {
    return this.container().createComponent(Stage, {
      environmentInjector: injector,
      bindings: [
        inputBinding('scene', this.scene),
        inputBinding('isExploring', this.isExploring),
        inputBinding('isResting', this.liveMap.isCovered),
        outputBinding('shown', () => {
          this.stillPicture.set(null);
          this.currentState.set('live');
        }),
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
    this.isFreezing = false;
    this.stage?.destroy();
    this.stage = undefined;
    this.scene.set(null);
    this.isExploring.set(false);
    this.liveMap.release(this);
  }

  /** The page now shows another place. */
  private follow(view: PlaceView | null) {
    this.isExploring.set(false);
    if (!view) {
      this.close();
    } else if (this.isOpen() && !this.isFreezing) {
      void this.show(view, ++this.run);
    } else {
      this.close();
      this.hasStarted = false;
    }
  }

  private shouldStart(): boolean {
    switch (this.start()) {
      case 'now':
        return true;
      case 'auto':
        return this.isAwaited();
      case 'click':
        return false;
    }
  }

  private startByItself() {
    // By themselves, the views of a page do not take the map from each other
    const hasRoom = this.start() === 'now' || this.liveMap.hasRoom();
    if (!this.hasStarted && hasRoom) {
      void this.open();
    }
  }

  private prepare() {
    this.destroyRef.onDestroy(
      this.onScreen.once(this.element, () =>
        this.canDraw.set(this.engine.isSupported()),
      ),
    );
    if (this.start() === 'auto' && canLoadMuch() && this.motion.isAllowed()) {
      this.wantsAuto.set(true);
      this.gesture.watch();
      this.watchLooks();
    }
  }

  private watchLooks() {
    // Old browsers: the button is enough
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        clearTimeout(timer);
        if ((entries.at(-1)?.intersectionRatio ?? 0) >= LOOKED_AT) {
          timer = setTimeout(() => this.isLookedAt.set(true), LOOKING_TIME);
        } else {
          this.isLookedAt.set(false);
        }
      },
      { threshold: LOOKED_AT },
    );
    this.zone.runOutsideAngular(() => observer.observe(this.element));
    this.destroyRef.onDestroy(() => {
      clearTimeout(timer);
      observer.disconnect();
    });
  }
}
