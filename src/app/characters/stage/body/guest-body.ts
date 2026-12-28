import { Group } from 'three';
import type { Pose } from '../../animation/pose';
import type { GuestColors } from '../../animation/story';
import { type Outfit, plainOutfit } from '../character-outfit';
import { disposeMeshes } from './dispose-meshes';
import { DressedBody } from './dressed-body';

/** Someone else in a story: in plain colours, until his own skin is there. */
export class GuestBody {
  readonly root = new Group();
  private dressed: DressedBody;
  /** His own outfit, that came while the visitor was looking at him. */
  private next: Outfit | null = null;

  constructor(
    colors: GuestColors,
    private readonly phase: number,
  ) {
    this.root.visible = false;
    this.dressed = this.dress(plainOutfit(colors));
  }

  /** He never changes in front of the visitor. */
  wear(outfit: Outfit) {
    this.next = outfit;
    this.change();
  }

  /** Null: he is not there. */
  stand(pose: Pose | null, seconds: number, elapsed: number) {
    this.root.visible = pose !== null;
    this.change();
    if (pose) {
      this.dressed.stand(pose, seconds, elapsed);
    }
  }

  dispose() {
    disposeMeshes(this.root);
    this.dressed.dispose();
  }

  private change() {
    if (this.next && !this.root.visible) {
      this.dispose();
      this.root.clear();
      this.dressed = this.dress(this.next);
      this.next = null;
    }
  }

  private dress(outfit: Outfit): DressedBody {
    const dressed = new DressedBody(outfit, this.phase);
    this.root.add(dressed.body.root);
    return dressed;
  }
}
