import {
  AmbientLight,
  DirectionalLight,
  OrthographicCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three';
import { Gaze, gestureAt } from '../animation/idle';
import { CharacterStory } from '../animation/story';
import { disposeMeshes } from './body/dispose-meshes';
import { createGrain } from './body/prop';
import { depthOf, CharacterActor, RowMoment } from './character-actor';
import { loadOutfit, OutfitFiles } from './character-outfit';
import { ParticleLayer } from './particle-layer';

/** Where a character stands on the canvas, in pixels of the page: his picture. */
export interface CharacterPlace {
  /** The middle of the picture. */
  x: number;
  bottom: number;
  height: number;
  /** Without his picture, the sizes are those of his pedestal: they do not say how large he is. */
  hasPicture: boolean;
}

export interface StageSize {
  width: number;
  height: number;
}

/** What a row plays by itself, on the screens without a mouse. */
interface Tour {
  /** They open it in groups, one after the other: those who have not started yet. */
  opening: number[][];
  /** Then, whose turn it is. */
  next: number;
  at: number;
}

export interface StageSettings {
  /** On a phone: fewer images, and fewer pixels. */
  isSparing: boolean;
  /**
   * They stand in a row: the one at its end comes towards the middle while he plays, for nothing of his
   * story to be cut. Alone, one stays where he is: what crosses his story can leave the canvas.
   */
  isRow: boolean;
  /** While one of them plays, time goes that many times slower. By default, 1. */
  tempo?: number;
  /** He starts (with what it is about) or stops playing. */
  onPlay: (rank: number, caption: string | null) => void;
  /** The browser took the graphics back: the pictures must come back too. */
  onLost: () => void;
}

/** The angle of the pictures that the archive draws (en-relief.ts), and how high a character is in them. */
const DIVE = (24 * Math.PI) / 180;
const PICTURE_HEIGHT = 34.38;
/** From the bottom of the picture to the middle of the feet. */
const PICTURE_FEET = 2.1;
const FAR = 2000;

const MAX_PIXEL_RATIO = 2;
const SPARING_PIXEL_RATIO = 1.5;
const SPARING_INTERVAL = 1000 / 30;
/** A tab that was hidden must not make up for the lost time. */
const LONGEST_IMAGE = 0.1;
/** The mouse that only crosses the row starts nothing. */
const INTENT = 0.12;
/** While the mouse stays on him, he plays once more after a moment, then lets the visitor read. */
const AGAIN_AFTER = 3;
const TIMES = 2;
/** On a phone, between two animations. */
const TOUR_PAUSE = 1.6;
/** When none of them is in the window. */
const TOUR_RETRY = 0.5;
/** How far a pointer is, in pixels, for a head to turn by half a right angle. */
const POINTER_DISTANCE = 260;
/** Alone, he would never stop making gestures: he leaves their turns to the others that are not there. */
const COMPANY = 4;
const STRAIGHT_AHEAD: Gaze = { right: -0.15, down: 0 };

/** Characters that live on one canvas, over their pictures. Nothing here knows about Angular. */
export class CharacterStage {
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera();
  private readonly particles = new ParticleLayer();
  private readonly grain = createGrain();
  private readonly actors = new Map<number, CharacterActor>();
  private places: readonly CharacterPlace[] = [];
  private scale = 1;
  /** Of the canvas, in pixels of a skin. */
  private width = 0;

  private seconds = 0;
  private lastImage: number | null = null;
  private frame = 0;
  private isDisposed = false;
  private shockAt = -Infinity;
  private chosen: number | null = null;
  private chosenPlaysAt = Infinity;
  private timesLeft = 0;
  private pointer: { x: number; y: number } | null = null;
  private tour: Tour | null = null;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly settings: StageSettings,
    private readonly renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    }),
  ) {
    this.renderer.setClearColor(0x000000, 0);
    canvas.addEventListener('webglcontextlost', this.onLost);
    this.light();
    this.scene.add(this.particles.points);
  }

  /**
   * Dresses him and puts him on the stage. Fails without his skin. He does not wait for the guests of his story: they
   * are in plain colours until their skins are there.
   */
  async add(
    rank: number,
    story: CharacterStory,
    files: OutfitFiles,
    guestFiles: readonly OutfitFiles[] = [],
  ) {
    const guestOutfits = guestFiles.map((guest) =>
      loadOutfit(guest).catch(() => null),
    );
    const outfit = await loadOutfit(files);
    if (this.isDisposed) {
      return;
    }
    const actor = new CharacterActor(story, rank, outfit, this.grain);
    this.actors.set(rank, actor);
    this.scene.add(actor.root);
    this.place(rank, actor);
    guestOutfits.forEach((loading, guest) => {
      void loading.then((guestOutfit) => {
        if (guestOutfit && !this.isDisposed) {
          actor.dressGuest(guest, guestOutfit);
        }
      });
    });
  }

  resize({ width, height }: StageSize, places: readonly CharacterPlace[]) {
    const { isSparing } = this.settings;
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      isSparing ? SPARING_PIXEL_RATIO : MAX_PIXEL_RATIO,
    );
    this.places = places;
    const { height: pictureHeight } = places.find(
      ({ hasPicture }) => hasPicture,
    ) ?? { height: PICTURE_HEIGHT };
    this.scale = pictureHeight / PICTURE_HEIGHT;
    this.width = width / this.scale;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height);
    this.particles.resize(width * ratio, height * ratio, this.scale * ratio);
    this.look(this.width, height / this.scale);
    for (const [rank, actor] of this.actors) {
      this.place(rank, actor);
    }
    // Setting the size of a canvas clears it
    if (this.lastImage !== null) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  start() {
    if (this.frame === 0 && !this.isDisposed) {
      this.lastImage = null;
      this.frame = requestAnimationFrame(this.onFrame);
    }
  }

  /** Nothing is computed any more: the last image stays. */
  stop() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** The mouse or the keyboard is on this one, or on nobody: he then finishes what he started. */
  choose(rank: number | null) {
    if (rank !== this.chosen) {
      this.chosen = rank;
      this.chosenPlaysAt = this.seconds + INTENT;
      this.timesLeft = TIMES;
    }
  }

  /** The visitor asks for him: he plays once, at once. Not again if he is already playing. */
  perform(rank: number) {
    if (!this.actors.get(rank)?.isPlaying) {
      this.chosen = rank;
      this.chosenPlaysAt = this.seconds;
      this.timesLeft = 1;
    }
  }

  /**
   * For the screens without a mouse: every other one of the row, then those between them, so that the stories
   * of two neighbours do not overlap. Then each one in turn, in the order of the row.
   */
  playInGroupsThenInTurn() {
    const ranks = [...this.actors.keys()].sort((a, b) => a - b);
    const opening = [0, 1]
      .map((first) => ranks.filter((rank) => rank % 2 === first))
      .filter((group) => group.length > 0);
    this.tour = { opening, next: 0, at: this.seconds + 0.8 };
  }

  /** In the canvas; null: it left the window. */
  watch(pointer: { x: number; y: number } | null) {
    this.pointer = pointer;
  }

  dispose() {
    this.stop();
    this.isDisposed = true;
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    disposeMeshes(this.scene);
    for (const actor of this.actors.values()) {
      actor.dispose();
    }
    this.actors.clear();
    this.grain.dispose();
    this.particles.dispose();
    this.renderer.dispose();
    // Otherwise the context waits for the garbage collector, and a browser only has a few
    this.renderer.forceContextLoss();
  }

  private readonly onLost = () => {
    this.stop();
    this.settings.onLost();
  };

  private readonly onFrame = (now: number) => {
    this.frame = requestAnimationFrame(this.onFrame);
    const { isSparing } = this.settings;
    const elapsed = now - (this.lastImage ?? now);
    if (
      isSparing &&
      this.lastImage !== null &&
      elapsed < SPARING_INTERVAL - 4
    ) {
      return;
    }
    this.lastImage = now;
    this.move(Math.min(elapsed / 1000, LONGEST_IMAGE) / this.tempo());
    this.renderer.render(this.scene, this.camera);
  };

  /** Rest keeps its own pace: slowed down, it would only look sleepy. */
  private tempo(): number {
    return this.performer() === null ? 1 : (this.settings.tempo ?? 1);
  }

  private move(elapsed: number) {
    this.seconds += elapsed;
    this.startPlaying();
    const moment: RowMoment = {
      seconds: this.seconds,
      elapsed,
      gesture: gestureAt(this.seconds, Math.max(this.places.length, COMPANY)),
      shockAt: this.shockAt,
    };
    const performer = this.performer();
    this.particles.clear();
    for (const [rank, actor] of this.actors) {
      if (actor.shakes(moment)) {
        this.shockAt = this.seconds;
      }
      const wasLeaving = actor.isLeaving;
      if (actor.update(moment, this.gazeOf(rank, performer))) {
        this.finish(rank, actor, wasLeaving);
      }
      actor.addParticles(this.particles, this.seconds);
    }
    this.particles.update();
  }

  private startPlaying() {
    const { chosen, seconds } = this;
    if (
      chosen !== null &&
      this.timesLeft > 0 &&
      seconds >= this.chosenPlaysAt
    ) {
      const actor = this.actors.get(chosen);
      // Cut a moment ago, he first goes back to rest
      if (actor && !actor.isPlaying) {
        this.timesLeft--;
        this.chosenPlaysAt = Infinity;
        this.play(chosen, actor);
      }
    }
    if (this.tour && seconds >= this.tour.at) {
      if (this.tour.opening.length > 0) {
        this.openTour(this.tour);
      } else {
        this.continueTour(this.tour);
      }
    }
  }

  /**
   * One more of the group at each image: they seem to start together, and a phone does not stop to prepare
   * all their stories at once. Without a caption: there is only room for one.
   */
  private openTour(tour: Tour) {
    const [group] = tour.opening;
    const rank = group.shift()!;
    const actor = this.actors.get(rank);
    if (actor) {
      actor.play(this.seconds);
      this.place(rank, actor);
    }
    if (group.length === 0) {
      tour.opening.shift();
      // What follows comes when the last one of the group has finished
      tour.at = Infinity;
    }
  }

  /** The next one that the visitor can see: on a phone, the row is higher than the window. */
  private continueTour(tour: Tour) {
    const count = this.places.length;
    for (let step = 0; step < count; step++) {
      const rank = (tour.next + step) % count;
      const actor = this.actors.get(rank);
      if (actor && this.isInWindow(rank)) {
        tour.next = (rank + 1) % count;
        tour.at = Infinity;
        this.play(rank, actor);
        return;
      }
    }
    tour.at = this.seconds + TOUR_RETRY;
  }

  private isInWindow(rank: number): boolean {
    const { bottom, height } = this.places[rank];
    const feet = this.canvas.getBoundingClientRect().top + bottom;
    return feet - height >= hiddenByBars() && feet <= window.innerHeight;
  }

  /** One story at a time, once the groups have played. */
  private play(rank: number, actor: CharacterActor) {
    for (const other of this.actors.values()) {
      other.leave(this.seconds);
    }
    actor.play(this.seconds);
    this.place(rank, actor);
    this.settings.onPlay(rank, actor.animation.caption);
  }

  private finish(rank: number, actor: CharacterActor, wasCut: boolean) {
    this.place(rank, actor);
    this.settings.onPlay(rank, null);
    if (rank === this.chosen && !wasCut) {
      this.chosenPlaysAt = this.seconds + AGAIN_AFTER;
    }
    if (this.tour && !this.isAnyonePlaying()) {
      this.tour.at = this.seconds + TOUR_PAUSE;
    }
  }

  private isAnyonePlaying(): boolean {
    return [...this.actors.values()].some(({ isPlaying }) => isPlaying);
  }

  private performer(): number | null {
    for (const [rank, actor] of this.actors) {
      if (actor.isPlaying && !actor.isLeaving) {
        return rank;
      }
    }
    return null;
  }

  /** They watch the one who plays, or else the mouse. */
  private gazeOf(rank: number, performer: number | null): Gaze {
    const place = this.places[rank];
    const other = performer === null ? undefined : this.places[performer];
    if (performer !== rank && other && place) {
      return angles(other.x - place.x, other.bottom - place.bottom);
    }
    if (this.pointer && place) {
      const eyes = place.bottom - place.height * 0.8;
      return angles(this.pointer.x - place.x, this.pointer.y - eyes);
    }
    return STRAIGHT_AHEAD;
  }

  private place(rank: number, actor: CharacterActor) {
    const place = this.places[rank];
    if (place) {
      const feet = place.bottom - PICTURE_FEET * this.scale;
      const depth = depthOf(actor);
      actor.standAt(
        place.x / this.scale,
        // Seen from above, what is closer is also lower: he stays on his pedestal
        (depth * Math.sin(DIVE) - feet / this.scale) / Math.cos(DIVE),
        depth,
        this.settings.isRow ? this.width : null,
      );
    }
  }

  /** The top left corner of the canvas is the origin, and a unit is a pixel of a skin. */
  private look(width: number, height: number) {
    const { camera } = this;
    camera.left = 0;
    camera.right = width;
    camera.top = 0;
    camera.bottom = -height;
    camera.near = 0;
    camera.far = FAR;
    camera.rotation.x = -DIVE;
    camera.position
      .copy(new Vector3(0, Math.sin(DIVE), Math.cos(DIVE)))
      .multiplyScalar(FAR / 2);
    camera.updateProjectionMatrix();
  }

  /** The same light on each side of the boxes as in the pictures of the archive. */
  private light() {
    const sun = new DirectionalLight(0xffffff, 0.544 * Math.PI);
    sun.position.set(-0.127, 0.4, 0.3465);
    this.scene.add(sun, new AmbientLight(0xffffff, 0.6 * Math.PI));
  }
}

/** What the bars of the site cover at the top of the window: it is where a scroll stops (styles.scss). */
function hiddenByBars(): number {
  const { scrollPaddingTop } = getComputedStyle(document.documentElement);
  return parseInt(scrollPaddingTop) || 0;
}

function angles(right: number, down: number): Gaze {
  return {
    right: Math.atan2(right, POINTER_DISTANCE),
    down: Math.atan2(down, POINTER_DISTANCE),
  };
}
