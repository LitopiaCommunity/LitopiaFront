import type { CanvasTexture } from 'three';
import type { BodyMotion } from '../../animation/cape-motion';
import { type Pose, turnBetween } from '../../animation/pose';
import type { Outfit } from '../character-outfit';
import { pixelTexture } from '../pixel-texture';
import { Cape } from './cape';
import { CharacterBody } from './character-body';

/** A character in his outfit: his cape follows what his body does. */
export class DressedBody {
  readonly body: CharacterBody;
  private readonly cape: Cape | null = null;
  private readonly textures: CanvasTexture[];
  private last: Pose | null = null;

  /** `phase`: two capes side by side do not wave together. */
  constructor({ skin, model, cape }: Outfit, phase: number) {
    const texture = pixelTexture(skin);
    this.textures = [texture];
    this.body = new CharacterBody(texture, model);
    if (cape) {
      const capeTexture = pixelTexture(cape);
      this.textures.push(capeTexture);
      this.cape = new Cape(capeTexture, phase);
      this.body.chest.add(this.cape.root);
    }
  }

  stand(pose: Pose, seconds: number, elapsed: number) {
    this.body.take(pose);
    this.cape?.move(
      motionTo(pose, this.last ?? pose, elapsed),
      seconds,
      elapsed,
    );
    this.last = pose;
  }

  dispose() {
    for (const texture of this.textures) {
      texture.dispose();
    }
  }
}

/** Per second, whatever the screen is: some show 360 images in that time. */
function motionTo(pose: Pose, from: Pose, elapsed: number): BodyMotion {
  // At the first image, no time has gone by
  const perSecond = elapsed > 0 ? 1 / elapsed : 0;
  const right = (pose.x - from.x) * perSecond;
  const near = (pose.z - from.z) * perSecond;
  return {
    forward: right * Math.sin(pose.turn) + near * Math.cos(pose.turn),
    up: (pose.y - from.y) * perSecond,
    turning: turnBetween(from.turn, pose.turn) * perSecond,
    legBack: Math.max(pose.rightLeg[0], pose.leftLeg[0], 0),
  };
}
