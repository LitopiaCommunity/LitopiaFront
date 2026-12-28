import { poseAt } from '../../../../characters/animation/keyframes';
import type { Pose } from '../../../../characters/animation/pose';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { STORY } from './lechatonsouscoke';
import { topOfHead } from './lechatonsouscoke-beam';
import {
  FIRST_MISS,
  ON_HEAD,
  PRESSED_FOR,
  spotAt,
  SWATS,
  TURNS,
} from './lechatonsouscoke-chase';

const { frames, seconds, timing } = STORY.animation;
const clock = new StoryClock(seconds, timing);
const beatOf = (name: string) => clock.beats.find((one) => one.name === name)!;
const movingIn = (name: string) => beatOf(name).holdsFrom - beatOf(name).start;
const poseOn = (onScreen: number) => poseAt(frames, clock.at(onScreen).drawn);

/** Every image of a beat until it holds, at 60 Hz. */
const posesIn = (name: string) => {
  const { start, holdsFrom } = beatOf(name);
  return Array.from(
    { length: Math.floor((holdsFrom - start) * 60) },
    (_unused, image) => poseOn(start + image / 60),
  );
};

const LEG = 12;
/** Where a foot is, along the way that he looks. */
const footOf = ({ x, z, turn, ...pose }: Pose, leg: 'rightLeg' | 'leftLeg') =>
  x * Math.sin(turn) + z * Math.cos(turn) - Math.sin(pose[leg][0]) * LEG;

/** The passes after the light, in order: no two of them alike. */
const PASSES = ['bolts', 'dashes-back', 'swats', 'first-leap', 'second-leap'];

describe('Le phare de Lechatonsouscoke', () => {
  it('part en trombe dès qu’il a vu la lumière : ses pattes d’abord, lui ensuite', () => {
    expect(beatOf('bolts').start - beatOf('spots-it').end).toBeLessThan(0.5);
    const slips = posesIn('paws-slip');
    const legs = slips.map(({ rightLeg }) => rightLeg[0]);
    expect(Math.max(...legs) - Math.min(...legs)).toBeGreaterThan(1.5);
    const places = slips.map(({ x }) => x);
    expect(Math.max(...places) - Math.min(...places)).toBeLessThan(2);
  });

  it.each(['bolts', 'dashes-back'])('traverse à toute vitesse : %s', (name) => {
    const run = posesIn(name);
    const crossed = Math.abs(run[run.length - 1].x - run[0].x);
    expect(crossed / movingIn(name)).toBeGreaterThan(20);
  });

  it.each([
    ['bolts', -1],
    ['dashes-back', 1],
  ])('court après une lumière qui fuit devant lui : %s', (name, side) => {
    const { start, holdsFrom } = beatOf(name);
    const ahead = [0.1, 0.3, 0.5, 0.7].map((part) => {
      const at = start + (holdsFrom - start) * part;
      const [x] = spotAt(clock.at(at).drawn, at);
      return { light: x * side, lead: (x - poseOn(at).x) * side };
    });
    ahead.slice(1).forEach(({ light }, rank) => {
      expect(light - ahead[rank].light).toBeGreaterThan(1);
    });
    for (const { lead } of ahead) {
      expect(lead).toBeGreaterThan(12);
      expect(lead).toBeLessThan(22);
    }
  });

  it('ne s’arrête jamais tout à fait : la lumière flotte, même pendant une tenue', () => {
    const { holdsFrom, end } = beatOf('spots-it');
    const { drawn } = clock.at(holdsFrom);
    const [first, last] = [holdsFrom, end].map((at) => spotAt(drawn, at)[0]);
    expect(Math.abs(last - first)).toBeGreaterThan(0.3);
    expect(Math.abs(last - first)).toBeLessThan(2);
    expect(spotAt(ON_HEAD, 3)).toEqual(spotAt(ON_HEAD, 3.3));
  });

  it('dérape, puis fait demi-tour d’un coup sec', () => {
    const slide = posesIn('skids');
    expect(slide[0].x - slide[slide.length - 1].x).toBeGreaterThan(5.5);
    // His hindquarters overtake him
    expect(slide[slide.length - 1].turn - slide[0].turn).toBeGreaterThan(0.3);
    expect(movingIn('turns-round')).toBeLessThan(0.2);
    expect(poseOn(beatOf('turns-round').holdsFrom).turn).toBeGreaterThan(0.5);
  });

  it('la poursuit longtemps, sans que cela s’éternise', () => {
    const starts = PASSES.map((name) => beatOf(name).start);
    expect([...starts].sort((one, other) => one - other)).toEqual(starts);
    const { drawn } = clock.at(beatOf('tires').holdsFrom);
    expect(poseAt(frames, drawn).turn).toBeCloseTo(TURNS * 2 * Math.PI, 1);
    const pursuit = beatOf('tires').end - beatOf('drops').start;
    expect(pursuit).toBeGreaterThan(8);
    expect(pursuit).toBeLessThan(11);
  });

  it('n’attrape jamais la lumière : elle saute à chaque coup de patte', () => {
    const { start, holdsFrom, from, until } = beatOf('swats');
    const slower = (holdsFrom - start) / (until - from);
    // Long enough to see the paw on it
    expect(PRESSED_FOR * slower).toBeGreaterThan(0.06);
    for (const at of SWATS.slice(0, -1)) {
      const pressed = at + PRESSED_FOR;
      expect(spotAt(pressed)[0]).toBeCloseTo(spotAt(at, pressed)[0]);
      expect(poseAt(frames, pressed)).toEqual(poseAt(frames, at));
      const jump = spotAt(pressed + 0.05)[0] - spotAt(pressed)[0];
      expect(Math.abs(jump)).toBeGreaterThan(9);
    }
  });

  it('garde la lumière sur sa tête, même quand il vacille', () => {
    const top = topOfHead(poseAt([{ at: 0, pose: {} }], 0));
    expect(top).toEqual([0, expect.closeTo(32.7), 0]);
    const tilted = topOfHead(poseOn(beatOf('wobbles').holdsFrom));
    expect(tilted[1]).toBeLessThan(31);
  });

  itHoldsItsKeyPoses(STORY, [
    'ta-da',
    'spots-it',
    'comes-near',
    'got-it',
    'nothing',
    'not-there',
    'nor-there',
    'under-his-foot',
    'silence',
    'pats-it',
    'proud-again',
  ]);

  it('prend le temps de s’approcher à pas de loup, et de se dandiner', () => {
    const steps = beatOf('two-steps').end - beatOf('one-step').start;
    expect(steps).toBeGreaterThan(0.4);
    expect(steps).toBeLessThan(0.6);
    expect(movingIn('wiggles')).toBeGreaterThan(0.55);
  });

  it.each([
    ['one-step', 'rightLeg'],
    ['two-steps', 'leftLeg'],
  ] as const)('garde au sol le pied qui le porte : %s', (name, leg) => {
    const steps = posesIn(name);
    const feet = steps.map((pose) => footOf(pose, leg));
    expect(Math.max(...feet) - Math.min(...feet)).toBeLessThan(0.3);
    expect(steps[0].x - steps[steps.length - 1].x).toBeGreaterThan(1.5);
  });

  it('garde ses gestes vifs : la tape, les bonds, la tête qui se retourne', () => {
    for (const [name, longest] of [
      ['slaps-it', 0.13],
      ['spots-it', 0.16],
      ['first-leap', 0.28],
      ['second-leap', 0.33],
      ['behind-him', 0.18],
    ] as const) {
      expect(movingIn(name)).toBeLessThanOrEqual(longest);
    }
  });

  it.each(['first-leap', 'second-leap'])(
    'se ramasse, puis décolle dès la première image : %s',
    (name) => {
      const { start } = beatOf(name);
      expect(poseOn(start).bend).toBeGreaterThan(1.3);
      const climbs = posesIn(name).map(({ y }) => y);
      expect(climbs[1] - climbs[0]).toBeGreaterThan(1.5);
    },
  );

  it('croit la tenir : la lumière est déjà derrière lui', () => {
    const { holdsFrom } = beatOf('got-it');
    const { x } = poseOn(holdsFrom);
    expect(spotAt(FIRST_MISS - 0.03)[0]).toBeLessThan(x);
    expect(spotAt(clock.at(holdsFrom).drawn)[0]).toBeGreaterThan(x + 10);
  });

  it('la cherche partout, avec la lumière sur la tête', () => {
    const [left, right] = ['not-there', 'nor-there'].map(
      (name) => poseOn(beatOf(name).holdsFrom).head[1],
    );
    expect(clock.screenAt(ON_HEAD)).toBeLessThan(beatOf('not-there').start);
    expect(left * right).toBeLessThan(-0.5);
  });

  it('prend le temps de chercher, jusque sous son pied', () => {
    expect(beatOf('wobbles').end - beatOf('not-there').start).toBeGreaterThan(
      1.8,
    );
    const { rightLeg, leftLeg, head } = poseOn(
      beatOf('under-his-foot').holdsFrom,
    );
    expect(rightLeg[0]).toBeLessThan(leftLeg[0] - 0.7);
    expect(head[0]).toBeGreaterThan(0.2);
  });

  it('vacille sur un pied, sans rester figé', () => {
    const leans = posesIn('wobbles').map(({ lean }) => lean);
    expect(Math.max(...leans) - Math.min(...leans)).toBeGreaterThan(0.2);
    const { holdsFrom, end } = beatOf('under-his-foot');
    expect(end - holdsFrom).toBeLessThan(0.4);
  });

  it('a le temps d’avoir la tête qui tourne : trois balancements, de moins en moins amples', () => {
    expect(movingIn('dizzy')).toBeGreaterThan(0.75);
    const leans = posesIn('dizzy').map(({ lean }) => lean);
    const tops = leans.filter(
      (lean, image) =>
        Math.abs(lean) > 0.03 &&
        (lean - leans[image - 1]) * (leans[image + 1] - lean) < 0,
    );
    expect(tops.map(Math.sign)).toEqual([1, -1, 1]);
    expect(Math.abs(tops[2])).toBeLessThan(Math.abs(tops[1]) * 0.7);
  });

  it('s’écrase sur la lumière, sans s’y attarder', () => {
    const { holdsFrom, end } = beatOf('second-leap');
    expect(poseOn(holdsFrom).y).toBeCloseTo(0);
    expect(end - holdsFrom).toBeLessThanOrEqual(0.12);
  });

  it('relève le menton d’un coup sec, à la fin', () => {
    const [first, ...others] = posesIn('proud-again').map(
      ({ head }) => head[0],
    );
    expect(others[2] - first).toBeLessThan(-0.1);
    const { start, end } = beatOf('proud-again');
    expect(end - start).toBeLessThan(0.6);
  });

  it('laisse un silence avant de lever les yeux', () => {
    const { holdsFrom, end } = beatOf('silence');
    expect(end - holdsFrom).toBeGreaterThanOrEqual(0.3);
    expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
    expect(poseOn(holdsFrom).head[0]).toBeGreaterThan(-0.1);
    expect(poseOn(beatOf('looks-up').holdsFrom).head[0]).toBeLessThan(-0.4);
  });
});
