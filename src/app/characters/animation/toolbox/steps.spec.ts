import { type Keyframe, poseAt } from '../keyframes';
import type { Pose } from '../pose';
import { pivot, plantedWalk } from './steps';

const STEP = 0.5;
const WALKING = { turn: 1.1, bend: 0.1 };
const PLACES = [0, 6, 12, 12];

/** Where the soles are on the screen: his right one, then his left one. */
function feetOf({ x, z, turn, rightLeg, leftLeg }: Pose) {
  return [
    { hip: -2, leg: rightLeg },
    { hip: 2, leg: leftLeg },
  ].map(({ hip, leg: [forward, sideways] }) => {
    const across = hip + 12 * Math.sin(sideways);
    const ahead = -12 * Math.cos(sideways) * Math.sin(forward);
    return {
      x: x + across * Math.cos(turn) + ahead * Math.sin(turn),
      z: z - across * Math.sin(turn) + ahead * Math.cos(turn),
    };
  });
}

/** How far the foot that stays on the ground slides, at most, between two seconds. */
function slideOf(frames: Keyframe[], from: number, to: number): number {
  const soles = Array.from({ length: 31 }, (_, rank) =>
    feetOf(poseAt(frames, from + ((to - from) * rank) / 30 - 1e-6)),
  );
  const slides = [0, 1].map((foot) =>
    Math.max(
      ...soles.map((feet) =>
        Math.hypot(
          feet[foot].x - soles[0][foot].x,
          feet[foot].z - soles[0][foot].z,
        ),
      ),
    ),
  );
  return Math.min(...slides);
}

describe('Les pas posés', () => {
  const walk: Keyframe[] = [
    { at: 0, pose: {} },
    { at: 1, pose: WALKING },
    ...plantedWalk(
      PLACES.map((x) => ({ x, pose: WALKING })),
      { from: 1, step: STEP },
    ),
  ];

  it.each([0, 1, 2])('ne glissent pas : pas %i', (rank) => {
    const from = 1 + rank * STEP + 1e-5;
    expect(slideOf(walk, from, from + STEP)).toBeLessThan(0.1);
  });

  it('partent du pied demandé', () => {
    const footfalls = PLACES.map((x) => ({ x, pose: WALKING }));
    const liftedFirst = (first?: 'left' | 'right') => {
      const start = { at: 0, pose: { ...WALKING, x: 0 } };
      const steps = plantedWalk(footfalls, { from: 0, step: STEP, first });
      const [right, left] = feetOf(poseAt([start, ...steps], STEP - 1e-6));
      return right.x > left.x ? 'right' : 'left';
    };
    expect(liftedFirst()).toBe('right');
    expect(liftedFirst('left')).toBe('left');
  });

  it('mènent jusqu’au bout, les pieds joints', () => {
    const { x, rightLeg, leftLeg } = poseAt(walk, 1 + 3 * STEP);
    expect(x).toBeCloseTo(12);
    [...rightLeg, ...leftLeg].forEach((angle) => expect(angle).toBeCloseTo(0));
  });

  it.each([
    [-0.5, 1.1],
    [1.1, -0.45],
  ])('font demi-tour sur un pied, puis sur l’autre : de %d à %d', (a, b) => {
    const turning: Keyframe[] = [
      { at: 0, pose: {} },
      { at: 1, pose: { x: 3, turn: a } },
      ...pivot({ x: 3, turn: a }, { turn: b }, { from: 1, to: 2 }),
    ];
    expect(slideOf(turning, 1.0001, 1.5)).toBeLessThan(0.1);
    expect(slideOf(turning, 1.5001, 2)).toBeLessThan(0.1);
    expect(poseAt(turning, 2).turn).toBeCloseTo(b);
    expect(poseAt(turning, 2).z).toBeCloseTo(0);
  });
});
