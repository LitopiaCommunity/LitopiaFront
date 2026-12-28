import type { DrawnPose } from '../pose';

/** Before a jump, or to pick something up. */
export const CROUCHED: DrawnPose = {
  bend: 0.5,
  rightLeg: [-0.7, -0.3],
  leftLeg: [-0.7, 0.3],
  rightArm: [0.8, -0.3],
  leftArm: [0.8, 0.3],
};

export const CHEERING: DrawnPose = {
  rightArm: [0, -2.35],
  leftArm: [0, 2.35],
  rightLeg: [0, -0.2],
  leftLeg: [0, 0.2],
  head: [-0.3, 0, 0],
  bend: -0.1,
};

/** One hand on the hip, chin up. */
export const PROUD: DrawnPose = {
  rightArm: [0.1, -0.25],
  leftArm: [0.3, 0.75],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  head: [-0.28, 0.1, 0],
  bend: -0.1,
};

/** Whatever is in his right hand, above his head. */
export const BRANDISHING: DrawnPose = {
  ...PROUD,
  rightArm: [-2.75, -0.15],
};

/** Both hands above his head, around what he carries there: at about [0, 33, 1]. */
export const LIFTING: DrawnPose = {
  rightArm: [-2.95, 0.12],
  leftArm: [-2.95, -0.12],
};

/** Both hands towards the visitor, with something in them: at about [0, 14, 13]. */
export const OFFERING: DrawnPose = {
  rightArm: [-1.4, 0.15],
  leftArm: [-1.4, -0.15],
  bend: 0.3,
  head: [-0.2, 0, 0],
};

export const LAUGHING: DrawnPose = {
  rightArm: [-0.75, 0.5],
  leftArm: [-0.75, -0.5],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  bend: 0.28,
  head: [-0.1, 0, 0.15],
};
