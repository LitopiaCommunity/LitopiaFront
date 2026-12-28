import { poseAt } from '../../../../characters/animation/keyframes';
import {
  cast,
  placeAt,
  seededRandom,
} from '../../../../characters/animation/particles';
import { ANSWERS_AGAIN, CRASH, HEAP_TOP, STORY } from './bidougame';

const { frames, props = [], bursts = [] } = STORY.animation;
/** From the feet to the hips. */
const LEGS = 12;
const START = CRASH + 0.01;
const END = ANSWERS_AGAIN - 0.01;

describe('Le plantage de Bidougame_', () => {
  it('fige la scène en plein saut', () => {
    expect(poseAt(frames, START)).toEqual(poseAt(frames, END));
    expect(poseAt(frames, START).y).toBeGreaterThan(10);
  });

  it('fige tout ce qui vole, sauf les trois points du panneau', () => {
    const moving = props.filter(({ placeAt: at }) => {
      return JSON.stringify(at(START)) !== JSON.stringify(at(END));
    });
    expect(moving).toHaveLength(3);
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
});
