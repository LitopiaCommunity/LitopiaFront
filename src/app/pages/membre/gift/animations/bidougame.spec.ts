import { poseAt } from '../../../../characters/animation/keyframes';
import {
  cast,
  placeAt,
  seededRandom,
} from '../../../../characters/animation/particles';
import { ANSWERS_AGAIN, CRASH, STORY } from './bidougame';

const { frames, props = [], bursts = [] } = STORY.animation;
const START = CRASH + 0.01;
const END = ANSWERS_AGAIN - 0.01;

describe('Le plantage de Bidougame_', () => {
  it('fige le joueur en plein saut', () => {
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

  it('puis tout repart : il finit assis dans le wagonnet', () => {
    expect(poseAt(frames, ANSWERS_AGAIN + 0.5).x).toBeCloseTo(0);
  });
});
