import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import {
  itHoldsItsKeyPoses,
  itLeavesTimeToRead,
} from '../../../../../testing/story-rules';
import {
  DRAWS,
  GOLDEN,
  IDEA,
  MERGES,
  STORY,
  WINDS_UP,
  WORD_LANDS,
} from './megastunt';
import { DASH, LETTERS, LIGHT_BULB, LINE_DASHES } from './megastunt-props';

const { props = [], bursts = [] } = STORY.animation;
const tracksOf = (wanted: unknown) =>
  props.filter(({ model }) => model === wanted);
const letters = LETTERS.flatMap(({ model }) => tracksOf(model));
const [bulb] = tracksOf(LIGHT_BULB);

describe('L’idée de MegaStunt', () => {
  itLeavesTimeToRead(STORY, {
    text: 'LITOPIA',
    from: WORD_LANDS,
    until: DRAWS,
  });
  // One has read it before he leaves the ground: the crouch counts, the word does not move
  itLeavesTimeToRead(STORY, { text: 'UTOPIA', from: GOLDEN, until: WINDS_UP });
  itHoldsItsKeyPoses(STORY, [
    'tilts-his-head',
    'almost-has-it',
    'gives-up',
    'idea',
    'steps-back',
    'utopia',
  ]);

  it('fait les cent pas sans se presser, et cherche avant de trouver', () => {
    const { frames, seconds, timing } = STORY.animation;
    const clock = new StoryClock(seconds, timing);
    const walks = clock.beats.filter(({ name }) => name?.startsWith('paces-'));
    expect(walks.length).toBe(2);
    for (const { from, until, start, end } of walks) {
      const { x: left } = poseAt(frames, from);
      const { x: right } = poseAt(frames, until);
      // In pixels of a skin per second: he used to run at 50
      expect(Math.abs(right - left) / (end - start)).toBeLessThan(12);
    }
    expect(clock.screenAt(IDEA)).toBeGreaterThan(8);
  });

  it('montre l’ampoule éteinte, puis l’allume d’un coup', () => {
    expect(bulb.placeAt(IDEA)?.size).toBeGreaterThan(0.9);
    expect(bulb.placeAt(IDEA)?.shade).toBe(0);
    expect(bulb.placeAt(IDEA + 0.03)?.shade).toBe(1);
    // It is held there while it is off: nothing may shine yet
    expect(bursts.every(({ at }) => at > IDEA)).toBe(true);
  });

  it('trace le trait de gauche à droite, de plus en plus vite', () => {
    const dashes = tracksOf(DASH);
    const drawnAfter = (seconds: number) =>
      dashes.filter(({ placeAt }) => placeAt(DRAWS + seconds) !== null).length;
    const [start, middle, end] = [0.05, 0.13, 0.26].map(drawnAfter);
    expect(middle - start).toBeGreaterThan(start);
    expect(end - middle).toBeGreaterThan(middle);
    expect(end).toBe(LINE_DASHES.length);
    expect(dashes[0].placeAt(DRAWS + 0.05)).not.toBeNull();
  });

  it('dore tout le mot avant qu’il saute', () => {
    const shades = (seconds: number) =>
      letters.map(({ placeAt }) => placeAt(seconds)?.shade);
    expect(shades(MERGES - 0.05)).toEqual(LETTERS.map(() => 0));
    expect(shades(GOLDEN)).toEqual(LETTERS.map(() => 1));
  });
});
