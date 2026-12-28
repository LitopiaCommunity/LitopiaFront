import type {
  PropBox,
  PropModel,
} from '../../../../characters/animation/prop-model';
import {
  lit,
  moved,
  scaled,
} from '../../../../characters/animation/toolbox/models';

const FRAME = 0xd3209e;
const LENS = 0xf0426a;
const SHINE = 0xffd3e2;
const CARPET = 0xcc3ba5;
const CARPET_EDGE = 0xf5b4d8;
const FUR = 0xe2601f;
const CREAM = 0xf3e8dc;
const DARK = 0x2e1708;

/** Half of the glasses: a heart in its frame, around the middle of the lens. */
function heartLens(x: number, shine: PropModel): PropModel {
  const frame: PropBox[] = [
    { at: [x - 1.7, 1.4, 0], size: [2.6, 1.4, 0.8], colors: [FRAME] },
    { at: [x + 1.7, 1.4, 0], size: [2.6, 1.4, 0.8], colors: [FRAME] },
    { at: [x, -0.8, 0], size: [6.4, 2.4, 0.8], colors: [FRAME] },
    { at: [x, -2, 0], size: [4.4, 1.3, 0.8], colors: [FRAME] },
    { at: [x, -3.2, 0], size: [2, 1.3, 0.8], colors: [FRAME] },
  ];
  const lens: PropBox[] = [
    { at: [x - 1.6, 1, 0.3], size: [1.5, 1, 0.8], colors: [LENS] },
    { at: [x + 1.6, 1, 0.3], size: [1.5, 1, 0.8], colors: [LENS] },
    { at: [x, -0.7, 0.3], size: [4.9, 1.8, 0.8], colors: [LENS] },
    { at: [x, -1.7, 0.3], size: [2.8, 1.1, 0.8], colors: [LENS] },
    { at: [x, -2.4, 0.3], size: [1, 0.8, 0.8], colors: [LENS] },
  ];
  return lit([...frame, ...lens, ...moved(shine, [x, 0, 0])]);
}

const SHINING: PropModel = [
  { at: [-1.5, 0.3, 0.6], size: [0.9, 0.9, 0.7], colors: [SHINE] },
  { at: [-0.7, -0.5, 0.6], size: [0.8, 0.8, 0.7], colors: [SHINE] },
];

function heartGlasses(shine: PropModel): PropModel {
  return [
    ...heartLens(-3.4, shine),
    ...heartLens(3.4, shine),
    { at: [0, 0.2, 0], size: [1.4, 0.9, 0.8], colors: [FRAME], isLit: true },
    { at: [-6, 0, -2.6], size: [0.6, 0.9, 5], colors: [FRAME] },
    { at: [6, 0, -2.6], size: [0.6, 0.9, 5], colors: [FRAME] },
  ];
}

/** The ones of her poster, too big for anybody. The origin is between the eyes. */
export const HEART_GLASSES: PropModel = heartGlasses(SHINING);

export const CARPET_STEP = 4.6;
/** One step of the catwalk, that goes on towards +z. */
export const CARPET_PIECE: PropModel = [
  { at: [0, 0, 0], size: [11, 0.8, CARPET_STEP], colors: [CARPET] },
  { at: [-6, 0, 0], size: [1.2, 1, CARPET_STEP], colors: [CARPET_EDGE] },
  { at: [6, 0, 0], size: [1.2, 1, CARPET_STEP], colors: [CARPET_EDGE] },
];

/** What is left to unroll: it turns around its middle. */
export const CARPET_ROLL: PropModel = [
  { at: [0, -2, 0], size: [13, 4, 2.6], colors: [CARPET] },
  { at: [0, -1.3, 0], size: [13, 2.6, 4], colors: [CARPET] },
  { at: [0, -1, 0], size: [13.4, 2, 2], colors: [CARPET_EDGE] },
];

/** The origin is at the bottom of its chin. */
function foxHead(eyes: PropModel): PropModel {
  return [
    { at: [0, 0.6, 0], size: [10, 6.8, 7], colors: [FUR] },
    { at: [-4, 0, 0.5], size: [3.6, 3, 6.6], colors: [CREAM] },
    { at: [4, 0, 0.5], size: [3.6, 3, 6.6], colors: [CREAM] },
    { at: [0, 0, 1], size: [5, 1.4, 6], colors: [CREAM] },
    { at: [0, 0.4, 4.4], size: [3.8, 2.4, 3], colors: [CREAM] },
    { at: [0, 1.9, 5.8], size: [1.6, 1.3, 1], colors: [DARK] },
    ...[-3.4, 3.4].flatMap((x): PropBox[] => [
      { at: [x, 7.2, -0.6], size: [3, 2, 2], colors: [FUR] },
      { at: [x, 9, -0.6], size: [1.8, 1.8, 1.8], colors: [DARK] },
      { at: [x, 7.3, 0.4], size: [1.4, 1.5, 0.5], colors: [CREAM] },
    ]),
    ...eyes,
  ];
}

const OPEN_EYES: PropModel = [-2.6, 2.6].flatMap((x): PropBox[] => [
  { at: [x, 3.6, 3.4], size: [1.5, 2, 0.6], colors: [DARK] },
  { at: [x - 0.3, 4.6, 3.7], size: [0.6, 0.7, 0.5], colors: [0xffffff] },
]);

/** Between the eyes of a fox, from the bottom of its chin. */
const ON_ITS_NOSE = 5;
/** Smaller than on her, still too big. */
export const FOX_GLASSES = 0.86;

/** Its glasses do not shine: one must see its eyes through them. */
const EYES_BEHIND_GLASSES: PropModel = [
  ...moved(scaled(heartGlasses([]), FOX_GLASSES), [0, ON_ITS_NOSE, 4.8]),
  ...lit([
    { at: [2.9, 4, 5.4], size: [1.6, 2, 0.6], colors: [DARK] },
    { at: [2.5, 5.1, 5.7], size: [0.7, 0.7, 0.5], colors: [0xffffff] },
  ]),
];
const OPEN_EYES_IN_GLASSES: PropModel = [
  ...EYES_BEHIND_GLASSES,
  ...lit([
    { at: [-2.9, 4, 5.4], size: [1.6, 2, 0.6], colors: [DARK] },
    { at: [-3.3, 5.1, 5.7], size: [0.7, 0.7, 0.5], colors: [0xffffff] },
  ]),
];
/** The wink of the poster. */
const WINKING_EYES: PropModel = [
  ...EYES_BEHIND_GLASSES,
  ...lit([
    { at: [-2.9, 5, 5.4], size: [2, 0.8, 0.7], colors: [DARK] },
    { at: [-4.2, 4.3, 5.4], size: [0.9, 0.9, 0.7], colors: [DARK] },
    { at: [-1.6, 4.3, 5.4], size: [0.9, 0.9, 0.7], colors: [DARK] },
  ]),
];

const FOX_TAIL: PropModel = [
  { at: [5, 1, -3], size: [5, 3.4, 3.4], colors: [FUR] },
  { at: [7.4, 3, -3], size: [3.8, 5, 3.6], colors: [FUR] },
  { at: [7.6, 7.6, -3], size: [2.8, 2.6, 2.8], colors: [CREAM] },
];

const LEFT_TAIL: PropModel = FOX_TAIL.map((box) => ({
  ...box,
  at: [-box.at[0], box.at[1], box.at[2]],
}));

const SITTING_CHIN = 7;
export const SITTING_FOX_EYES = SITTING_CHIN + ON_ITS_NOSE;
export const SITTING_FOX: PropModel = [
  { at: [0, 0, -1], size: [7, 5, 7], colors: [FUR] },
  { at: [0, 3, -0.4], size: [5.4, 5, 5], colors: [FUR] },
  { at: [0, 2.4, 1.4], size: [3.4, 5, 2.4], colors: [CREAM] },
  { at: [-1.7, 0, 2.6], size: [1.8, 4, 2], colors: [DARK] },
  { at: [1.7, 0, 2.6], size: [1.8, 4, 2], colors: [DARK] },
  ...FOX_TAIL,
  ...moved(foxHead(OPEN_EYES), [0, SITTING_CHIN, 0.6]),
];

/**
 * On its hind legs, one paw on the hip and the other one to the sky, as she does. `raised` is the side of the
 * screen of the raised paw: -1 on the left, 1 on the right.
 */
function modelFox(raised: 1 | -1, eyes: PropModel): PropModel {
  const hips = raised * -0.9;
  return [
    { at: [-1.7 + hips, 0, 0], size: [2, 4.6, 2.2], colors: [DARK] },
    { at: [1.7 + hips, 0, 1], size: [2, 4.6, 2.2], colors: [DARK] },
    { at: [hips, 4, 0], size: [6.2, 4, 4.8], colors: [FUR] },
    { at: [0, 7.6, 0], size: [5.4, 5, 4.4], colors: [FUR] },
    { at: [hips / 2, 5, 1.2], size: [3.2, 7.4, 3], colors: [CREAM] },
    // The paw to the sky
    { at: [raised * 4.2, 9.6, 0], size: [3.6, 2, 2.2], colors: [FUR] },
    { at: [raised * 6.8, 9.8, 0], size: [2, 4.4, 2.2], colors: [FUR] },
    { at: [raised * 6.8, 14, 0], size: [2.4, 6, 2.6], colors: [DARK] },
    // The one on the hip
    { at: [raised * -4.4, 9.6, 0], size: [3.8, 2, 2.2], colors: [FUR] },
    { at: [raised * -6.4, 6.6, 0], size: [2, 4.4, 2.2], colors: [DARK] },
    { at: [raised * -4.8, 5.6, 0.8], size: [2.6, 2, 2.4], colors: [DARK] },
    ...moved(raised > 0 ? LEFT_TAIL : FOX_TAIL, [hips, -0.6, 0]),
    ...moved(foxHead(eyes), [raised * -0.4, 12.4, 0.6]),
  ];
}

export const POSING_FOX: PropModel = modelFox(1, OPEN_EYES_IN_GLASSES);
export const WINKING_FOX: PropModel = modelFox(-1, WINKING_EYES);
