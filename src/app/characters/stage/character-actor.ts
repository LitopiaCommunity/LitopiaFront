import { CanvasTexture, Group } from 'three';
import { CharacterAnimation, CharacterStory } from '../animation/story';
import { Gaze, gestureAt, idlePose } from '../animation/idle';
import { poseAt } from '../animation/keyframes';
import {
  cast,
  isFalling,
  Particle,
  seededRandom,
} from '../animation/particles';
import { blendPoses, clamp, mix, Pose, STATUE } from '../animation/pose';
import { StoryClock, StoryMoment } from '../animation/story-clock';
import { DressedBody } from './body/dressed-body';
import { GuestBody } from './body/guest-body';
import { Prop } from './body/prop';
import { Outfit } from './character-outfit';
import { ParticleLayer } from './particle-layer';
import { Reach, reachOf, slideInto } from './reach';

/** From his picture to his life: the first image is the one that the visitor was looking at. */
const WAKING = 0.5;
const FADE_IN = 0.1;
const FADE_OUT = 0.28;
/** When another one is pointed at, he drops everything. */
const LEAVING = 0.25;
/** How fast his head and his size follow what they are asked, per second. */
const RESPONSIVENESS = 8;
/** While his drawing is held, his chest and his head still move: otherwise, he would be a photograph. */
const BREATH_SPEED = 4;
const BREATH = 0.03;
const ZOOM = 1.14;
/** Between what he uses and the edge of the canvas: their shadow. */
const EDGE = 1;
/** In front of his neighbours while he plays. */
const FORWARD = 26;
const HOP_SECONDS = 0.32;
const HOP_HEIGHT = 3.5;
/** The particles of his aura start again after that many seconds. */
const AURA_SECONDS = 9;
const AURA_COUNT = 9;

/** Behind him, and wide enough to be seen on both sides. */
const AURA_DEPTH = -5;
const AURA_WIDTH = 34;
const AURA_HEIGHT = 6;
/** What falls comes from above his head. */
const FALLING_AURA_HEIGHT = 40;

/** With a cape, he shows more of his side; the others look at the visitor. */
const FACING_WITH_CAPE = -0.75;
const FACING = -0.4;

/** What happens to the whole row at one image. */
export interface RowMoment {
  seconds: number;
  elapsed: number;
  gesture: ReturnType<typeof gestureAt>;
  /** When the ground last shook. */
  shockAt: number;
}

/** One character on the stage: his body, what he uses, and what he is doing. */
export class CharacterActor {
  /** On his pedestal. */
  readonly root = new Group();
  private readonly dressed: DressedBody;
  private readonly hasCape: boolean;
  /** Those of his story, in the same order: only there while he plays. */
  private readonly guests: readonly GuestBody[];
  private readonly props: { prop: Prop; track: number }[] = [];
  private readonly aura: Particle[];
  private readonly clock: StoryClock;
  /** On the screen, from the start of his story. */
  private readonly shocks: readonly number[];
  private readonly random: () => number;

  private bornAt: number | null = null;
  /** Null: he is at rest. */
  private playingSince: number | null = null;
  /** Someone else plays now: he goes back to rest at once. */
  private leavingSince: number | null = null;
  private burst: Particle[] = [];
  private gaze: Gaze = { right: -0.4, down: 0 };
  private zoom = 1;
  /** The middle of his pedestal, and how far the canvas goes: null when he never moves away from it. */
  private home: { x: number; width: number | null } = { x: 0, width: null };
  /** At the end of a line, he comes towards the middle while he plays: nothing of his story is cut. */
  private slide = 0;
  /** Measured the first time he plays. */
  private reach: Reach | null = null;

  constructor(
    private readonly story: CharacterStory,
    private readonly rank: number,
    outfit: Outfit,
    private readonly grain: CanvasTexture,
  ) {
    this.dressed = new DressedBody(outfit, rank * 1.9);
    this.hasCape = !!outfit.cape;
    const { seconds, timing, shocks = [] } = story.animation;
    this.clock = new StoryClock(seconds, timing);
    this.shocks = shocks.map((at) => this.clock.screenAt(at));
    this.guests = (story.animation.guests ?? []).map(
      ({ colors }, place) => new GuestBody(colors, rank * 1.9 + place + 1),
    );
    this.root.add(
      this.dressed.body.root,
      ...this.guests.map(({ root }) => root),
    );
    this.random = seededRandom(rank * 97 + 5);
    this.aura = cast(
      [
        {
          at: 0,
          until: AURA_SECONDS - 1.8,
          kind: story.aura,
          count: AURA_COUNT,
          from: [
            0,
            isFalling(story.aura) ? FALLING_AURA_HEIGHT : AURA_HEIGHT,
            AURA_DEPTH,
          ],
          width: AURA_WIDTH,
        },
      ],
      this.random,
    );
  }

  get isPlaying(): boolean {
    return this.playingSince !== null;
  }

  get isLeaving(): boolean {
    return this.leavingSince !== null;
  }

  get animation(): CharacterAnimation {
    return this.story.animation;
  }

  /** On his pedestal, in a canvas of that width; null: he stays there while he plays, even if it is cut. */
  standAt(x: number, y: number, z: number, width: number | null) {
    this.home = { x, width };
    this.root.position.set(x + this.slide, y, z);
  }

  /** The skin of a guest is there: he wears it as soon as nobody sees him. */
  dressGuest(guest: number, outfit: Outfit) {
    this.guests[guest]?.wear(outfit);
  }

  play(seconds: number) {
    this.playingSince = seconds;
    this.leavingSince = null;
    // They leave with the drawing, then fly on their own: a drop falls at its speed, whatever the timing is
    this.burst = cast(this.animation.bursts ?? [], this.random).map(
      (particle) => ({
        ...particle,
        start: this.clock.screenAt(particle.start),
      }),
    );
    if (this.props.length === 0) {
      this.buildProps();
    }
    if (this.home.width !== null) {
      this.reach ??= this.measure();
    }
  }

  /** Stops before the end, with what he uses. */
  leave(seconds: number) {
    if (this.isPlaying) {
      this.leavingSince ??= seconds;
    }
  }

  /** Whether the ground shook since the image before. */
  shakes({ seconds, elapsed }: RowMoment): boolean {
    if (this.isLeaving) {
      return false;
    }
    const since = seconds - (this.playingSince ?? Infinity);
    return this.shocks.some((at) => at <= since && at > since - elapsed);
  }

  /** Returns true when his animation has just ended. */
  update(moment: RowMoment, gaze: Gaze): boolean {
    const { seconds, elapsed } = moment;
    this.bornAt ??= seconds;
    const since =
      this.playingSince === null ? null : seconds - this.playingSince;
    const staying = this.staying(seconds);
    const hasEnded =
      since !== null && (since >= this.clock.seconds || staying === 0);
    if (hasEnded) {
      this.playingSince = null;
      this.leavingSince = null;
    }
    this.follow(gaze, elapsed);
    const played = hasEnded ? null : since;
    const told = played === null ? null : this.clock.at(played);
    this.dressed.stand(this.poseOf(moment, played, told), seconds, elapsed);
    this.placeGuests(moment, played, told);
    this.putProps(told?.drawn ?? null, played ?? 0, staying);
    return hasEnded;
  }

  addParticles(layer: ParticleLayer, seconds: number) {
    const { position } = this.root;
    if (this.playingSince !== null) {
      const since = seconds - this.playingSince;
      const end = clamp((this.clock.seconds - since) / FADE_OUT, 0, 1);
      layer.add(this.burst, since, position, end * this.staying(seconds));
    } else {
      const since = seconds + this.rank * 1.3;
      layer.add(this.aura, since % AURA_SECONDS, position);
    }
  }

  dispose() {
    for (const dressed of [this.dressed, ...this.guests]) {
      dressed.dispose();
    }
  }

  private buildProps() {
    this.animation.props?.forEach(({ model, on }, track) => {
      const prop = new Prop(model, this.grain);
      (on ? this.dressed.body.holders[on] : this.root).add(prop.root);
      this.props.push({ prop, track });
    });
  }

  /** Null: he uses nothing. */
  private putProps(drawn: number | null, played: number, staying: number) {
    for (const { prop, track } of this.props) {
      const place =
        drawn === null
          ? null
          : (this.animation.props?.[track].placeAt(drawn, played) ?? null);
      prop.put(place && { ...place, size: (place.size ?? 1) * staying });
    }
  }

  /** Leaves him in a pose of his animation: the image that follows puts him right. */
  private measure(): Reach {
    const { frames, seconds } = this.animation;
    return reachOf(this.root, seconds, (moment) => {
      this.dressed.body.take(poseAt(frames, moment));
      this.putProps(moment, this.clock.screenAt(moment), 1);
    });
  }

  private follow(gaze: Gaze, elapsed: number) {
    const part = 1 - Math.exp(-elapsed * RESPONSIVENESS);
    this.gaze = {
      right: mix(this.gaze.right, gaze.right, part),
      down: mix(this.gaze.down, gaze.down, part),
    };
    const isPerforming = this.isPlaying && !this.isLeaving;
    const zoom = isPerforming ? (this.animation.zoom ?? ZOOM) : 1;
    this.zoom = mix(this.zoom, zoom, part);
    this.root.scale.setScalar(this.zoom);
    this.slide = mix(this.slide, isPerforming ? this.slideFor(zoom) : 0, part);
    this.root.position.x = this.home.x + this.slide;
  }

  private slideFor(zoom: number): number {
    const { x, width } = this.home;
    if (!this.reach || width === null) {
      return 0;
    }
    const { left, right } = this.reach;
    return slideInto(width, x, {
      left: left * zoom + EDGE,
      right: right * zoom + EDGE,
    });
  }

  private poseOf(
    { seconds, gesture, shockAt }: RowMoment,
    played: number | null,
    told: StoryMoment | null,
  ): Pose {
    const stance = {
      rank: this.rank,
      facing: this.hasCape ? FACING_WITH_CAPE : FACING,
      hasCape: this.hasCape,
    };
    const rest = idlePose(seconds, stance, this.gaze, gesture);
    const awake = clamp((seconds - (this.bornAt ?? seconds)) / WAKING, 0, 1);
    const idle = blendPoses(STATUE, rest, awake);
    if (played === null || told === null) {
      const since = seconds - shockAt - (this.rank % 3) * 0.03;
      const hop = clamp(since / HOP_SECONDS, 0, 1);
      return { ...idle, y: idle.y + Math.sin(hop * Math.PI) * HOP_HEIGHT };
    }
    const weight = Math.min(
      1,
      played / FADE_IN,
      (this.clock.seconds - played) / FADE_OUT,
      this.staying(seconds),
    );
    const pose = poseAt(this.animation.frames, told.drawn);
    return blendPoses(idle, breathing(pose, played, told), weight);
  }

  /** From 1, he is all in his animation, to 0, he has left it. */
  private staying(seconds: number): number {
    return this.leavingSince === null
      ? 1
      : clamp(1 - (seconds - this.leavingSince) / LEAVING, 0, 1);
  }

  private placeGuests(
    { seconds, elapsed }: RowMoment,
    played: number | null,
    told: StoryMoment | null,
  ) {
    this.guests.forEach((guest, rank) => {
      const pose =
        played === null || told === null
          ? null
          : (this.animation.guests?.[rank].poseAt(told.drawn, played) ?? null);
      const size = (pose?.size ?? 0) * this.staying(seconds);
      const isThere = pose !== null && size > 0.01;
      guest.stand(isThere ? { ...pose, size } : null, seconds, elapsed);
    });
  }
}

/** Only while the drawing is held: the rest of the time, it says everything. */
function breathing(
  pose: Pose,
  seconds: number,
  { stillness }: StoryMoment,
): Pose {
  if (stillness === 0) {
    return pose;
  }
  const breath = Math.sin(seconds * BREATH_SPEED) * BREATH * stillness;
  const [down, left, tilt] = pose.head;
  return {
    ...pose,
    bend: pose.bend + breath,
    head: [down - breath, left, tilt],
  };
}

/** How far in front of the others he is placed: zero at rest. */
export function depthOf(actor: CharacterActor): number {
  return actor.isPlaying ? FORWARD : 0;
}
