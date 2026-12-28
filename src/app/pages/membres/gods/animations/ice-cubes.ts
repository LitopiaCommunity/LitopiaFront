import { CharacterAnimation } from '../../../../characters/animation/story';
import {
  alternate,
  progress,
} from '../../../../characters/animation/keyframes';
import { clamp, DrawnPose, mix } from '../../../../characters/animation/pose';
import { MACHINE, ICE } from './ice-cubes-props';

const PANIC: DrawnPose = {
  turn: -0.6,
  rightArm: [-0.4, -2.5],
  leftArm: [-0.4, 1.3],
  rightLeg: [-0.6, -0.1],
  leftLeg: [0.3, 0.1],
  head: [0.1, -0.35, 0.18],
  y: 2.5,
};
const PANIC_AGAIN: DrawnPose = {
  turn: -0.35,
  rightArm: [-0.4, -1.3],
  leftArm: [-0.4, 2.5],
  rightLeg: [0.3, -0.1],
  leftLeg: [-0.6, 0.1],
  head: [0.1, 0.35, -0.18],
};
/** One whole turn later: he does not undo it. */
const TURNED = -1 - 2 * Math.PI;
const ICE_UP: DrawnPose = {
  turn: TURNED,
  rightArm: [-2.95, 0.12],
  leftArm: [-2.95, -0.12],
};
const SLAMMED: DrawnPose = {
  turn: TURNED,
  rightArm: [-1.45, 0.1],
  leftArm: [-1.45, -0.1],
  rightLeg: [-0.35, -0.2],
  leftLeg: [0.35, 0.2],
  bend: 0.45,
};
const VICTORY: DrawnPose = {
  turn: -2 * Math.PI + 0.15,
  rightArm: [-0.2, -2.65],
  leftArm: [0.25, 0.7],
  rightLeg: [0, -0.22],
  leftLeg: [0, 0.22],
  head: [-0.25, 0.1, 0],
};

const MACHINE_PLACE = { x: -13, y: 0, z: 0 };
const ICE_ON_IT = { x: -12.5, y: 15, z: 0 };
const SLAM = 1.95;

/**
 * On 26 June 2019, during a heat wave, the server stops at 110 °C. « vous inquiéter pas j'ai mis des glaçon
 * dans le serveur » : fiche j18.
 */
export const ICE_CUBES: CharacterAnimation = {
  caption: '« j’ai mis des glaçon dans le serveur », juin 2019',
  seconds: 3.7,
  frames: [
    { at: 0, pose: {} },
    {
      at: 0.14,
      pose: {
        turn: -0.5,
        y: 3,
        rightArm: [-0.5, -1.2],
        leftArm: [-0.5, 1.2],
        head: [-0.2, -0.4, 0],
      },
    },
    ...alternate([PANIC, PANIC_AGAIN], { from: 0.28, step: 0.13, count: 7 }),
    {
      at: 1.2,
      pose: {
        turn: 0,
        bend: 0.4,
        rightArm: [0.9, -0.4],
        leftArm: [0.9, 0.4],
        rightLeg: [-0.5, -0.2],
        leftLeg: [-0.5, 0.2],
      },
    },
    { at: 1.58, pose: { ...ICE_UP, y: 6 }, ease: 'linear' },
    { at: 1.7, pose: ICE_UP, ease: 'drop' },
    { at: 1.83, pose: { ...ICE_UP, bend: -0.25 } },
    { at: SLAM, pose: SLAMMED, ease: 'drop' },
    { at: 2.3, pose: SLAMMED },
    {
      at: 2.45,
      pose: {
        ...VICTORY,
        y: 0,
        bend: 0.3,
        rightArm: [0.8, -0.3],
        head: [0.2, 0, 0],
      },
    },
    { at: 2.65, pose: { ...VICTORY, y: 6 } },
    { at: 2.85, pose: VICTORY, ease: 'drop' },
    { at: 3.0, pose: { ...VICTORY, rightArm: [-0.2, -2.1], y: 1.5 } },
    { at: 3.15, pose: VICTORY },
    { at: 3.3, pose: { ...VICTORY, rightArm: [-0.2, -2.1], y: 1.5 } },
    { at: 3.45, pose: VICTORY },
    { at: 3.7, pose: VICTORY },
  ],
  props: [
    {
      model: MACHINE,
      placeAt: (seconds) => {
        const heat = progress(seconds, 0.2, 1) - progress(seconds, SLAM, 2.3);
        return {
          ...MACHINE_PLACE,
          x: MACHINE_PLACE.x + Math.sin(seconds * 75) * 0.5 * heat,
          turn: 0.35,
          size:
            progress(seconds, 0, 0.2, 'snap') - progress(seconds, 3.4, 3.65),
          shade: heat,
        };
      },
    },
    {
      model: ICE,
      placeAt: (seconds) => {
        if (seconds < 1.4) {
          return null;
        }
        const down = progress(seconds, 1.83, SLAM, 'drop');
        const jump = 5.5 * clamp(1 - Math.abs(seconds - 1.58) / 0.12, 0, 1);
        return {
          x: mix(-1, ICE_ON_IT.x, down),
          y: mix(33 + jump, ICE_ON_IT.y, down),
          z: mix(1, ICE_ON_IT.z, down),
          turn: 0.35,
          size:
            progress(seconds, 1.4, 1.55, 'snap') - progress(seconds, 3.4, 3.65),
        };
      },
    },
  ],
  bursts: [
    {
      at: 0.35,
      until: 1.9,
      kind: 'smoke',
      count: 22,
      from: [-13, 15, 0],
      width: 8,
    },
    {
      at: 0.3,
      until: 1.1,
      kind: 'sweat',
      count: 14,
      from: [0, 32, 4],
      width: 7,
    },
    { at: SLAM, kind: 'ice', count: 34, from: [-12.5, 17, 4], width: 8 },
    {
      at: 2.2,
      until: 3.2,
      kind: 'flake',
      count: 10,
      from: [-12.5, 20, 2],
      width: 10,
    },
  ],
  shocks: [SLAM],
};
