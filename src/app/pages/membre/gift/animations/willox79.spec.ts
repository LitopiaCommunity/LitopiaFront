import { poseAt } from '../../../../characters/animation/keyframes';
import type { Pose } from '../../../../characters/animation/pose';
import { StoryClock } from '../../../../characters/animation/story-clock';
import {
  itHoldsItsKeyPoses,
  itLeavesTimeToRead,
} from '../../../../../testing/story-rules';
import {
  CAUGHT,
  CLACK,
  DANCES,
  DOUBLE_TAKE,
  FIRST,
  FIRST_LANDS,
  OVERFLOW,
  SIGN_LANDS,
  STORY,
  TOSS,
} from './willox79';
import { INGOT, SIGNBOARD } from './willox79-props';

const { frames, props = [], seconds, timing } = STORY.animation;
const clock = new StoryClock(seconds, timing);
const beatOf = (name: string) =>
  clock.beats.find((beat) => beat.name === name)!;
/** One value for each image at 60 Hz, between two seconds of the screen. */
const valuesOf = (from: number, to: number, pick: (pose: Pose) => number) =>
  Array.from({ length: Math.floor((to - from) * 60) }, (_unused, image) =>
    pick(poseAt(frames, clock.at(from + image / 60).drawn)),
  );
const ingotsAt = (drawn: number) =>
  props.filter(
    ({ model, on, placeAt }) => model === INGOT && !on && placeAt(drawn),
  ).length;

describe('L’usine à faire de willox79', () => {
  itLeavesTimeToRead(STORY, {
    text: 'USINE À FAIRE',
    from: SIGN_LANDS + 0.18,
    until: DOUBLE_TAKE,
  });
  // Then the two letters too many are of another colour: he turns his back once one has seen them
  itLeavesTimeToRead(STORY, {
    text: 'AI',
    from: DOUBLE_TAKE + 0.14,
    until: beatOf('head-in-hands').from + 0.01,
  });
  itHoldsItsKeyPoses(STORY, [
    'eyes-the-lever',
    'so-proud',
    'reads-it',
    'oh-well',
    'offers',
  ]);

  it('garde ses coups vifs : le levier, le regard, la volte-face', () => {
    for (const [name, longest] of [
      ['pulls', 0.12],
      ['glances', 0.18],
      ['head-in-hands', 0.28],
    ] as const) {
      const { start, holdsFrom } = beatOf(name);
      expect(holdsFrom - start).toBeLessThanOrEqual(longest);
    }
  });

  it('attend le premier lingot plus de deux secondes et demie, sans rester planté là', () => {
    const start = beatOf('listens').start;
    const { end, holdsFrom } = beatOf('leans-in');
    const waiting = clock.screenAt(FIRST) - clock.screenAt(CLACK);
    expect(waiting).toBeGreaterThan(2.5);
    expect(end).toBeCloseTo(holdsFrom);
    // An ear to the machine, then to the chest, back at us, then bent over
    const looks = valuesOf(start, end, ({ turn, head }) => turn + head[1]);
    expect(Math.min(...looks.slice(10))).toBeLessThan(0.2);
    expect(Math.max(...looks)).toBeGreaterThan(1);
    expect(poseAt(frames, FIRST).bend).toBeGreaterThan(0.4);
    // At no time does he stay longer than a fifth of a second without moving
    const moves = valuesOf(start, end, ({ y, bend, head }) =>
      [y, bend, ...head].reduce((sum, value) => sum + value, 0),
    );
    let still = 0;
    let longest = 0;
    moves.slice(1).forEach((value, rank) => {
      still = Math.abs(value - moves[rank]) < 1e-4 ? still + 1 : 0;
      longest = Math.max(longest, still);
    });
    expect(longest / 60).toBeLessThan(0.2);
  });

  it('sort un seul lingot d’abord, et ne danse qu’une fois celui-ci rangé', () => {
    expect(ingotsAt(FIRST - 0.02)).toBe(0);
    expect(ingotsAt(FIRST + 0.1)).toBe(1);
    expect(ingotsAt(FIRST_LANDS + 0.02)).toBe(0);
    expect(beatOf('dances').from).toBeGreaterThan(FIRST_LANDS);
    expect(ingotsAt(OVERFLOW)).toBeGreaterThan(2);
  });

  it('montre sa joie, les pieds au sol et les poings en l’air, avant de danser', () => {
    const { start, end } = beatOf('rejoices');
    expect(end - start).toBeGreaterThanOrEqual(0.4);
    expect(beatOf('rejoices').until).toBe(DANCES);
    expect(Math.max(...valuesOf(start, end, ({ y }) => y))).toBeCloseTo(0);
    // His fists go down before they go up, and stay there long enough to be seen
    const bends = valuesOf(start, end, ({ bend }) => bend);
    expect(Math.max(...bends)).toBeGreaterThan(0.2);
    const cheering = valuesOf(start, end, ({ bend, rightArm }) =>
      bend < 0 && rightArm[1] < -2 ? 1 : 0,
    );
    expect(
      cheering.reduce((sum, value) => sum + value, 0) / 60,
    ).toBeGreaterThanOrEqual(0.15);
  });

  it('laisse voir le débordement avant que l’enseigne ne tombe', () => {
    const { from, until } = beatOf('too-much');
    const sign = props.find(({ model }) => model === SIGNBOARD)!;
    expect(sign.placeAt(until)).toBeNull();
    // He looks down at the ingots, then at us, and all of them have landed
    expect(poseAt(frames, from + 0.38).head[1]).toBeGreaterThan(0.5);
    expect(poseAt(frames, until).head[1]).toBeLessThan(0);
    expect(OVERFLOW + 0.58).toBeLessThan(until - 0.15);
  });

  it('dit non de tout son corps, trois fois', () => {
    const { start, end } = beatOf('oh-no');
    const leans = valuesOf(start, end, ({ lean }) => lean);
    const sides = leans
      .filter((lean) => Math.abs(lean) > 0.15)
      .map(Math.sign)
      .filter((side, rank, all) => side !== all[rank - 1]);
    expect(sides).toEqual([-1, 1, -1, 1]);
    // From one side to the other in a fifth of a second: a refusal, not a sway
    const steps = leans
      .slice(1)
      .map((lean, rank) => Math.abs(lean - leans[rank]));
    expect(Math.max(...steps)).toBeGreaterThan(0.035);
  });

  it('danse et fait voler les lingots à leur vitesse naturelle', () => {
    for (const name of ['dances', 'too-much', 'signboard']) {
      const { start, holdsFrom, from, until } = beatOf(name);
      expect(holdsFrom - start).toBeCloseTo(until - from);
    }
  });

  it('se tait avant de lire : plus rien ne tombe, et son sourire s’en va', () => {
    const { start, end } = beatOf('silence');
    expect(end - start).toBeGreaterThanOrEqual(0.3);
    expect(end - start).toBeLessThanOrEqual(0.5);
    const heights = valuesOf(start, end, ({ y }) => y);
    expect(Math.max(...heights)).toBeCloseTo(0);
    const sign = props.find(({ model }) => model === SIGNBOARD)!;
    expect(sign.placeAt(beatOf('silence').from)!.y).toBeCloseTo(
      sign.placeAt(DOUBLE_TAKE)!.y,
    );
  });

  it('entend le lingot, se ramasse, puis bondit pour l’attraper', () => {
    const heights = valuesOf(
      clock.screenAt(TOSS),
      clock.screenAt(CAUGHT),
      ({ y }) => y,
    );
    const bends = valuesOf(
      clock.screenAt(TOSS),
      clock.screenAt(CAUGHT),
      ({ bend }) => bend,
    );
    expect(Math.max(...bends)).toBeGreaterThan(0.45);
    expect(poseAt(frames, CAUGHT).y).toBe(7);
    // Off the ground at once: he never floats
    const leaves = bends.indexOf(Math.max(...bends));
    expect(heights[leaves + 3]).toBeGreaterThan(3);
  });

  it('ne tient rien en l’air', () => {
    for (const { end, holdsFrom, until } of clock.beats) {
      if (end > holdsFrom && until !== beatOf('reaches').until) {
        expect(poseAt(frames, until).y).toBeLessThan(1);
        expect(ingotsAt(until)).toBeLessThanOrEqual(3);
      }
    }
  });
});
