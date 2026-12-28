import { CanvasTexture, Group } from 'three';
import { BodyMotion } from '../animation/cape-motion';
import { CharacterAnimation, CharacterStory } from '../animation/story';
import { Gaze, gestureAt, idlePose } from '../animation/idle';
import { poseAt } from '../animation/keyframes';
import {
  cast,
  isFalling,
  Particle,
  seededRandom,
} from '../animation/particles';
import {
  blendPoses,
  clamp,
  mix,
  Pose,
  STATUE,
  turnBetween,
} from '../animation/pose';
import { Cape } from './body/cape';
import { CharacterBody } from './body/character-body';
import { Prop } from './body/prop';
import { Outfit } from './character-outfit';
import { ParticleLayer } from './particle-layer';
import { pixelTexture } from './pixel-texture';
import { Reach, reachOf, slideInto } from './reach';

/** From his picture to his life: the first image is the one that the visitor was looking at. */
const WAKING = 0.5;
const FADE_IN = 0.1;
const FADE_OUT = 0.28;
/** When another one is pointed at, he drops everything. */
const LEAVING = 0.25;
/** How fast his head and his size follow what they are asked, per second. */
const RESPONSIVENESS = 8;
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
  private readonly body: CharacterBody;
  private readonly cape: Cape | null;
  private readonly textures: CanvasTexture[];
  private readonly props: { prop: Prop; track: number }[] = [];
  private readonly aura: Particle[];
  private readonly random: () => number;

  private bornAt: number | null = null;
  /** Null: he is at rest. */
  private playingSince: number | null = null;
  /** Someone else plays now: he goes back to rest at once. */
  private leavingSince: number | null = null;
  private burst: Particle[] = [];
  private last: { pose: Pose; seconds: number } | null = null;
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
    { skin, model, cape }: Outfit,
    private readonly grain: CanvasTexture,
  ) {
    const texture = pixelTexture(skin);
    this.textures = [texture];
    this.body = new CharacterBody(texture, model);
    this.root.add(this.body.root);
    this.random = seededRandom(rank * 97 + 5);
    this.cape = cape && this.hang(cape);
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

  play(seconds: number) {
    this.playingSince = seconds;
    this.leavingSince = null;
    this.burst = cast(this.animation.bursts ?? [], this.random);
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
    return (this.animation.shocks ?? []).some(
      (at) => at <= since && at > since - elapsed,
    );
  }

  /** Returns true when his animation has just ended. */
  update(moment: RowMoment, gaze: Gaze): boolean {
    const { seconds, elapsed } = moment;
    this.bornAt ??= seconds;
    const since =
      this.playingSince === null ? null : seconds - this.playingSince;
    const staying = this.staying(seconds);
    const hasEnded =
      since !== null && (since >= this.animation.seconds || staying === 0);
    if (hasEnded) {
      this.playingSince = null;
      this.leavingSince = null;
    }
    this.follow(gaze, elapsed);
    const played = hasEnded ? null : since;
    this.stand(this.poseOf(moment, played), moment);
    this.putProps(played, staying);
    return hasEnded;
  }

  addParticles(layer: ParticleLayer, seconds: number) {
    const { position } = this.root;
    if (this.playingSince !== null) {
      const since = seconds - this.playingSince;
      const end = clamp((this.animation.seconds - since) / FADE_OUT, 0, 1);
      layer.add(this.burst, since, position, end * this.staying(seconds));
    } else {
      const since = seconds + this.rank * 1.3;
      layer.add(this.aura, since % AURA_SECONDS, position);
    }
  }

  dispose() {
    for (const texture of this.textures) {
      texture.dispose();
    }
  }

  private hang(picture: HTMLCanvasElement): Cape {
    const texture = pixelTexture(picture);
    const cape = new Cape(texture, this.rank * 1.9);
    this.textures.push(texture);
    this.body.chest.add(cape.root);
    return cape;
  }

  private buildProps() {
    this.animation.props?.forEach(({ model, on }, track) => {
      const prop = new Prop(model, this.grain);
      (on ? this.body.holders[on] : this.root).add(prop.root);
      this.props.push({ prop, track });
    });
  }

  /** Null: he uses nothing. */
  private putProps(played: number | null, staying: number) {
    for (const { prop, track } of this.props) {
      const place =
        played === null
          ? null
          : (this.animation.props?.[track].placeAt(played) ?? null);
      prop.put(place && { ...place, size: (place.size ?? 1) * staying });
    }
  }

  /** Leaves him in a pose of his animation: the image that follows puts him right. */
  private measure(): Reach {
    const { frames, seconds } = this.animation;
    return reachOf(this.root, seconds, (moment) => {
      this.body.take(poseAt(frames, moment));
      this.putProps(moment, 1);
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
  ): Pose {
    const stance = {
      rank: this.rank,
      facing: this.cape ? FACING_WITH_CAPE : FACING,
      hasCape: !!this.cape,
    };
    const rest = idlePose(seconds, stance, this.gaze, gesture);
    const awake = clamp((seconds - (this.bornAt ?? seconds)) / WAKING, 0, 1);
    const idle = blendPoses(STATUE, rest, awake);
    if (played === null) {
      const since = seconds - shockAt - (this.rank % 3) * 0.03;
      const hop = clamp(since / HOP_SECONDS, 0, 1);
      return { ...idle, y: idle.y + Math.sin(hop * Math.PI) * HOP_HEIGHT };
    }
    const weight = Math.min(
      1,
      played / FADE_IN,
      (this.animation.seconds - played) / FADE_OUT,
      this.staying(seconds),
    );
    return blendPoses(idle, poseAt(this.animation.frames, played), weight);
  }

  /** From 1, he is all in his animation, to 0, he has left it. */
  private staying(seconds: number): number {
    return this.leavingSince === null
      ? 1
      : clamp(1 - (seconds - this.leavingSince) / LEAVING, 0, 1);
  }

  private stand(pose: Pose, { seconds, elapsed }: RowMoment) {
    this.body.take(pose);
    this.cape?.move(this.motionTo(pose, elapsed), seconds, elapsed);
    this.last = { pose, seconds };
  }

  private motionTo(pose: Pose, elapsed: number): BodyMotion {
    const from = this.last?.pose ?? pose;
    const duration = Math.max(elapsed, 1 / 240);
    const right = (pose.x - from.x) / duration;
    const near = (pose.z - from.z) / duration;
    return {
      forward: right * Math.sin(pose.turn) + near * Math.cos(pose.turn),
      up: (pose.y - from.y) / duration,
      turning: turnBetween(from.turn, pose.turn) / duration,
      legBack: Math.max(pose.rightLeg[0], pose.leftLeg[0], 0),
    };
  }
}

/** How far in front of the others he is placed: zero at rest. */
export function depthOf(actor: CharacterActor): number {
  return actor.isPlaying ? FORWARD : 0;
}
