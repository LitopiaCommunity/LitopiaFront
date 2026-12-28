import { CharacterAnimation } from '../../../../characters/animation/story';
import { Keyframe, progress } from '../../../../characters/animation/keyframes';
import { DrawnPose } from '../../../../characters/animation/pose';
import { MALLET, SOUNDING_BLOCK } from './judge-props';

/** From the side: the blow is easier to see. */
const TURN = -0.95;
/** Room for the block, on the edge of the pedestal. */
const ASIDE = 3;
const RAISED: DrawnPose = {
  turn: TURN,
  x: ASIDE,
  rightArm: [-2.75, -0.15],
  leftArm: [-0.2, 0.6],
  bend: -0.22,
  head: [-0.1, 0, 0],
};
const STRUCK: DrawnPose = {
  turn: TURN,
  x: ASIDE,
  rightArm: [-0.3, 0.1],
  leftArm: [0.5, 0.5],
  leftLeg: [0.3, 0.1],
  rightLeg: [-0.3, -0.1],
  bend: 0.45,
  head: [0.1, 0, 0],
};
const BOTH_HANDS: DrawnPose = {
  turn: TURN,
  x: ASIDE,
  rightArm: [-2.95, 0.05],
  leftArm: [-2.95, -0.2],
  bend: -0.35,
  head: [-0.25, 0, 0],
};
const PROUD: DrawnPose = {
  turn: 0.2,
  rightArm: [-2.35, -0.1],
  leftArm: [0.3, 0.75],
  rightLeg: [0, -0.16],
  leftLeg: [0, 0.16],
  head: [-0.28, 0.1, 0],
  bend: -0.1,
};

const STRIKES = [0.46, 0.92, 1.75];
const BLOCK = { x: -10.5, z: 0.5 };

/** The mallet falls, and all his body bounces. */
function strike(at: number): Keyframe[] {
  return [
    { at: at - 0.18, pose: RAISED },
    { at: at - 0.1, pose: RAISED },
    { at, pose: STRUCK, ease: 'drop' },
    { at: at + 0.08, pose: STRUCK },
    {
      at: at + 0.17,
      pose: { ...STRUCK, rightArm: [-0.6, 0.1], bend: 0.35, y: 1.5 },
    },
  ];
}

/** He signs « Juge de Litopia » on 22 December 2020, and opens its first trial: fiche c193. */
export const JUDGE: CharacterAnimation = {
  caption: '« Juge de Litopia » : le premier procès, 2020',
  seconds: 3.5,
  frames: [
    { at: 0, pose: {} },
    ...strike(STRIKES[0]),
    ...strike(STRIKES[1]),
    {
      at: 1.2,
      pose: {
        ...BOTH_HANDS,
        bend: 0.25,
        rightLeg: [-0.7, -0.35],
        leftLeg: [-0.7, 0.35],
        rightArm: [-1.6, 0],
        leftArm: [-1.6, 0],
      },
    },
    { at: 1.48, pose: { ...BOTH_HANDS, y: 9 } },
    { at: 1.6, pose: { ...BOTH_HANDS, y: 9.5 } },
    {
      at: STRIKES[2],
      pose: {
        ...STRUCK,
        leftArm: [-0.4, -0.3],
        bend: 0.6,
        rightLeg: [-0.5, -0.4],
        leftLeg: [-0.1, 0.4],
      },
      ease: 'drop',
    },
    { at: 1.87, pose: { ...STRUCK, leftArm: [-0.4, -0.3], bend: 0.5, y: 3 } },
    {
      at: 2.0,
      pose: { ...STRUCK, leftArm: [-0.4, -0.3], bend: 0.55 },
      ease: 'drop',
    },
    { at: 2.12, pose: { ...STRUCK, leftArm: [-0.4, -0.3], bend: 0.55 } },
    { at: 2.4, pose: PROUD, ease: 'snap' },
    { at: 2.75, pose: { ...PROUD, head: [-0.22, -0.45, 0] } },
    { at: 3.1, pose: { ...PROUD, head: [-0.22, 0.45, 0] } },
    { at: 3.5, pose: PROUD },
  ],
  props: [
    {
      model: MALLET,
      on: 'right-hand',
      placeAt: (seconds) => ({
        x: 0,
        y: 0,
        z: 0,
        size: progress(seconds, 0, 0.18, 'snap') - progress(seconds, 3.2, 3.45),
      }),
    },
    {
      model: SOUNDING_BLOCK,
      placeAt: (seconds) => {
        const last = Math.max(-1, ...STRIKES.filter((at) => at <= seconds));
        return {
          ...BLOCK,
          y: -Math.max(0, 0.12 - (seconds - last)) * 14,
          turn: TURN,
          size:
            progress(seconds, 0, 0.2, 'snap') - progress(seconds, 2.3, 2.55),
        };
      },
    },
  ],
  bursts: STRIKES.map((at, rank) => ({
    at,
    kind: 'gold' as const,
    count: rank === 2 ? 46 : 16,
    from: [BLOCK.x, 5, BLOCK.z + 3] as const,
    width: 8,
  })),
  shocks: [STRIKES[2]],
};
