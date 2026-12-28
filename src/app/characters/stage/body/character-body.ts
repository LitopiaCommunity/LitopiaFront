import {
  CanvasTexture,
  DoubleSide,
  Group,
  Mesh,
  MeshLambertMaterial,
} from 'three';
import { PropHolder } from '../../animation/story';
import { HeadAngles, LimbAngles, Pose } from '../../animation/pose';
import { SKIN_SIZE } from './skin-canvas';
import { skinBox } from './skin-box';
import { BodyPart, SkinModel, skinRegions } from './skin-regions';

/** From the feet, in pixels of the skin. */
const HIPS = 12;
/** From the hips. */
const NECK = 12;
/** From the neck. */
const HEAD = 8;
const SHOULDERS: Record<SkinModel, number> = { classic: 10, slim: 9.5 };
/** From the shoulder to the middle of the arm. */
const ARM_SHIFT: Record<SkinModel, number> = { classic: 1, slim: 0.5 };
/** The second layer is a quarter of a pixel wider on each side, the hat half a pixel. */
const LAYER_SWELL = 0.5;
const HAT_SWELL = 1;

/**
 * The character: boxes dressed with a skin, hung on joints that a pose turns. He stands on the origin and
 * looks towards +z; his left is on the side of +x.
 */
export class CharacterBody {
  /** At his feet. */
  readonly root = new Group();
  /** From the hips up: what is on it leans with the chest. */
  readonly chest = new Group();
  /** What he carries hangs there. */
  readonly holders: Readonly<Record<PropHolder, Group>>;
  private readonly hips = new Group();
  private readonly joints: Record<BodyPart, Group>;

  constructor(texture: CanvasTexture, model: SkinModel) {
    const { root, hips, chest } = this;
    root.add(hips);
    hips.add(chest);
    const joint = (parent: Group, x: number, y: number) => {
      const group = new Group();
      group.position.set(x, y, 0);
      parent.add(group);
      return group;
    };
    this.joints = {
      head: joint(chest, 0, NECK),
      torso: joint(chest, 0, 0),
      rightArm: joint(chest, -5, SHOULDERS[model]),
      leftArm: joint(chest, 5, SHOULDERS[model]),
      rightLeg: joint(hips, -2, 0),
      leftLeg: joint(hips, 2, 0),
    };
    this.joints.head.rotation.order = 'YXZ';
    this.dress(texture, model);
    this.holders = {
      'right-hand': joint(this.joints.rightArm, -ARM_SHIFT[model], -9),
      'left-hand': joint(this.joints.leftArm, ARM_SHIFT[model], -9),
      head: joint(this.joints.head, 0, HEAD),
      chest,
      waist: hips,
    };
  }

  take(pose: Pose) {
    const { root, hips, chest, joints } = this;
    turnLimb(joints.rightArm, pose.rightArm);
    turnLimb(joints.leftArm, pose.leftArm);
    turnLimb(joints.rightLeg, pose.rightLeg);
    turnLimb(joints.leftLeg, pose.leftLeg);
    turnHead(joints.head, pose.head);
    chest.rotation.x = pose.bend;
    // With his legs apart, he is not as high: the lowest foot stays on the ground
    hips.position.y =
      HIPS * Math.max(reach(pose.rightLeg), reach(pose.leftLeg));
    root.rotation.set(0, pose.turn, pose.lean, 'ZYX');
    root.position.set(pose.x, pose.y, pose.z);
    root.scale.setScalar(pose.size);
  }

  private dress(texture: CanvasTexture, model: SkinModel) {
    const skin = new MeshLambertMaterial({ map: texture });
    const layer = new MeshLambertMaterial({
      map: texture,
      alphaTest: 0.5,
      side: DoubleSide,
    });
    const places: Record<BodyPart, readonly [x: number, y: number]> = {
      head: [0, 4],
      torso: [0, 6],
      rightArm: [-ARM_SHIFT[model], -4],
      leftArm: [ARM_SHIFT[model], -4],
      rightLeg: [0, -6],
      leftLeg: [0, -6],
    };
    const size = [SKIN_SIZE, SKIN_SIZE] as const;
    const regions = skinRegions(model);
    for (const part of Object.keys(places) as BodyPart[]) {
      const swell = part === 'head' ? HAT_SWELL : LAYER_SWELL;
      const boxes = [
        new Mesh(skinBox(regions[part].skin, size), skin),
        new Mesh(skinBox(regions[part].layer, size, swell), layer),
      ];
      for (const box of boxes) {
        box.position.set(...places[part], 0);
        this.joints[part].add(box);
      }
    }
  }
}

function turnLimb(joint: Group, [forward, sideways]: LimbAngles) {
  joint.rotation.set(forward, 0, sideways);
}

function turnHead(joint: Group, [down, left, tilt]: HeadAngles) {
  joint.rotation.set(down, left, tilt);
}

/** What a leg keeps of its height. */
function reach([forward, sideways]: LimbAngles): number {
  return Math.cos(forward) * Math.cos(sideways);
}
