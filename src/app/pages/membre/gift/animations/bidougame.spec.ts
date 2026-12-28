import { poseAt } from '../../../../characters/animation/keyframes';
import {
  cast,
  placeAt,
  seededRandom,
} from '../../../../characters/animation/particles';
import { StoryClock } from '../../../../characters/animation/story-clock';
import {
  itHoldsItsKeyPoses,
  itLeavesTimeToRead,
} from '../../../../../testing/story-rules';
import {
  ANSWERS_AGAIN,
  CRASH,
  FIRST_POP,
  FOUNTAIN,
  HEAP_TOP,
  STORY,
} from './bidougame';
import { PANEL } from './bidougame-props';

const {
  frames,
  props = [],
  bursts = [],
  seconds: drawnSeconds,
  timing,
} = STORY.animation;
const clock = new StoryClock(drawnSeconds, timing);
const beatOf = (name: string) => clock.beats.find((one) => one.name === name)!;
/** From the feet to the hips. */
const LEGS = 12;
const START = CRASH + 0.01;
const END = ANSWERS_AGAIN - 0.01;

describe('Le plantage de Bidougame_', () => {
  it('fige la scène en plein saut', () => {
    expect(poseAt(frames, START)).toEqual(poseAt(frames, END));
    expect(poseAt(frames, START).y).toBeGreaterThan(10);
  });

  it('fige tout ce qui vole : seuls le panneau et ses trois points s’allument', () => {
    const moving = props.filter(({ placeAt: at }) => {
      return JSON.stringify(at(START)) !== JSON.stringify(at(END));
    });
    expect(moving).toHaveLength(4);
    expect(moving.every(({ placeAt: at }) => at(START) === null)).toBe(true);
  });

  it('ne laisse aucune particule en l’air : elles, rien ne les arrête', () => {
    const particles = cast(bursts, seededRandom(1));
    for (const seconds of [START, END]) {
      expect(particles.filter((one) => placeAt(one, seconds))).toEqual([]);
    }
  });

  it('puis tout repart : la chute finit assise dans le wagonnet, sur le tas', () => {
    const seated = ANSWERS_AGAIN + 0.5;
    const { x, y, rightLeg, leftLeg } = poseAt(frames, seated);
    const minecart = props[0].placeAt(seated)!;
    expect(minecart.x).toBeCloseTo(x);
    expect(minecart.y).toBeCloseTo(HEAP_TOP);
    // The feet are lower than the bottom of the minecart, the legs hidden in it
    expect(y).toBeLessThan(minecart.y);
    expect(y + LEGS).toBeGreaterThan(minecart.y);
    expect([rightLeg, leftLeg]).toEqual([
      [0, 0],
      [0, 0],
    ]);
  });

  itLeavesTimeToRead(STORY, {
    text: '...',
    from: CRASH + 0.22,
    until: ANSWERS_AGAIN,
  });
  itHoldsItsKeyPoses(STORY, [
    'what-was-that',
    'was-it-you',
    'looks-closer',
    'is-it-over',
    'deadpan',
    'triumph',
  ]);

  it('ne tient jamais un rail en l’air avant le plantage : il le trahirait', () => {
    const held = clock.beats.filter(
      ({ end, holdsFrom, until }) => end > holdsFrom && until < CRASH,
    );
    expect(held.length).toBeGreaterThan(0);
    for (const { until } of held) {
      const moving = props.filter(
        ({ placeAt: at }) =>
          JSON.stringify(at(until)) !== JSON.stringify(at(until + 0.01)),
      );
      expect(moving).toEqual([]);
    }
  });

  it('va voir d’un vrai pas : sans se presser, et sans glisser ensuite', () => {
    const { start, holdsFrom } = beatOf('goes-to-see');
    expect(holdsFrom - start).toBeGreaterThanOrEqual(0.8);
    const from = poseAt(frames, clock.at(start).drawn).x;
    const to = poseAt(frames, clock.at(holdsFrom).drawn).x;
    expect(from - to).toBeGreaterThan(4);
    expect(poseAt(frames, FOUNTAIN - 0.02).x).toBeCloseTo(to);
  });

  it('a le temps de chercher d’où vient le rail, avant que le wagonnet recommence', () => {
    const wondering = beatOf('was-it-you').end - beatOf('what-was-that').start;
    expect(wondering).toBeGreaterThan(1.5);
    const { head } = poseAt(frames, beatOf('from-the-sky').until);
    expect(head[0]).toBeLessThan(-0.5);
  });

  it('se tait avant de jaillir, puis la jette en arrière d’un coup', () => {
    const { holdsFrom, end } = beatOf('looks-closer');
    expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
    const bendAt = (seconds: number) =>
      poseAt(frames, clock.at(seconds).drawn).bend;
    expect(bendAt(end)).toBeGreaterThan(0.6);
    expect(bendAt(end + 0.1)).toBeLessThan(0);
  });

  it('fige tout avant de dire pourquoi', () => {
    const panel = props.find(({ model }) => model === PANEL)!;
    expect(panel.placeAt(CRASH + 0.15)).toBeNull();
    expect(panel.placeAt(CRASH + 0.25)).not.toBeNull();
  });

  it('montre l’idée tôt : le premier rail sort avant deux secondes et demie', () => {
    expect(clock.screenAt(FIRST_POP)).toBeLessThan(2.5);
  });
});
