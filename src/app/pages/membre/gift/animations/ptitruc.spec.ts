import { Euler, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import type { LimbAngles } from '../../../../characters/animation/pose';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { STORY } from './ptitruc';
import {
  FLAG_IN_HAND,
  FLAG_ON_MAP,
  FOOTPRINT,
  LITTLE_VISITOR,
  MAGNIFIED_EYELID,
} from './ptitruc-props';

const IMAGE = 1 / 60;

describe('La carte de Ptitruc', () => {
  itHoldsItsKeyPoses(STORY, [
    'a-footprint',
    'trail-ends-at-you',
    'examines-you',
    'eureka',
    'you',
    'on-the-map',
  ]);

  const { frames, props = [], seconds: drawnSeconds, timing } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const onScreen = (name: string) => beatOf(name).end - beatOf(name).start;
  const poseOnScreen = (seconds: number) =>
    poseAt(frames, clock.at(seconds).drawn);
  /** Every image of a beat, at 60 Hz. */
  const imagesOf = (name: string) => {
    const { start, end } = beatOf(name);
    const count = Math.floor((end - start) / IMAGE);
    return Array.from({ length: count }, (_, rank) => start + rank * IMAGE);
  };
  const placesOf = (model: unknown, seconds: number) =>
    props
      .filter((prop) => prop.model === model)
      .map(({ placeAt }) => placeAt(clock.at(seconds).drawn))
      .filter((place) => place !== null && place.size !== 0);

  /** The sole of a foot, on the stage. */
  function footAt(seconds: number, side: 'right' | 'left'): Vector3 {
    const { rightLeg, leftLeg, turn, x, y, z } = poseOnScreen(seconds);
    const reach = ([forward, sideways]: LimbAngles) =>
      Math.cos(forward) * Math.cos(sideways);
    const [forward, sideways] = side === 'right' ? rightLeg : leftLeg;
    return new Vector3(0, -12, 0)
      .applyEuler(new Euler(forward, 0, sideways))
      .add(
        new Vector3(
          side === 'right' ? -2 : 2,
          12 * Math.max(reach(rightLeg), reach(leftLeg)),
          0,
        ),
      )
      .applyEuler(new Euler(0, turn, 0))
      .add(new Vector3(x, y, z));
  }

  it('marche sans glisser : un pied reste où il est posé', () => {
    for (const name of ['tiptoes', 'one-more-step']) {
      for (const seconds of imagesOf(name)) {
        const slips = (['right', 'left'] as const).map((side) => {
          const before = footAt(seconds, side);
          const after = footAt(seconds + IMAGE, side);
          return Math.hypot(after.x - before.x, after.z - before.z);
        });
        expect(Math.min(...slips)).toBeLessThan(0.1);
      }
    }
  });

  it('prend le temps de marcher, de réfléchir et d’examiner', () => {
    // Two steps, without a noise
    expect(onScreen('tiptoes') / 2).toBeGreaterThan(0.4);
    expect(onScreen('looks-around')).toBeGreaterThan(0.9);
    expect(onScreen('whose-is-it')).toBeGreaterThan(2);
    expect(onScreen('examines-you')).toBeGreaterThan(1.2);
  });

  it('ne reste jamais planté pendant qu’il réfléchit', () => {
    const numbers = imagesOf('whose-is-it').map((seconds) => {
      const { leftArm, head, bend } = poseOnScreen(seconds);
      return [...leftArm, ...head, bend];
    });
    let still = 0;
    numbers.slice(1).forEach((pose, rank) => {
      const moves = pose.some(
        (value, part) => Math.abs(value - numbers[rank][part]) > 0.001,
      );
      still = moves ? 0 : still + 1;
      expect(still * IMAGE).toBeLessThan(0.1);
    });
  });

  it('va vite quand il agit : il fait volte-face, et plante le drapeau', () => {
    const lasting = (name: string) =>
      beatOf(name).holdsFrom - beatOf(name).start;
    expect(lasting('nose-to-nose')).toBeLessThan(0.3);
    expect(lasting('plants-it')).toBeLessThan(0.15);
    const { start } = beatOf('plants-it');
    expect(poseOnScreen(start).bend).toBeLessThan(-0.4);
  });

  it('se tait avant de comprendre, puis cligne deux fois de l’œil', () => {
    const { holdsFrom, end } = beatOf('examines-you');
    expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
    const shut = imagesOf('blinks').map(
      (seconds) => placesOf(MAGNIFIED_EYELID, seconds).length,
    );
    const blinks = shut.filter((is, rank) => is > (shut[rank - 1] ?? 0));
    expect(blinks).toHaveLength(2);
  });

  it('suit des traces qui mènent au visiteur', () => {
    const seen = ['a-footprint', 'tiptoes', 'trail-ends-at-you'].map(
      (name) => placesOf(FOOTPRINT, beatOf(name).end - IMAGE).length,
    );
    expect(seen).toEqual([1, 3, 6]);
    const last = placesOf(FOOTPRINT, beatOf('trail-ends-at-you').end - IMAGE);
    const depths = last.map((place) => place!.z);
    expect(Math.max(...depths)).toBe(depths[depths.length - 1]);
  });

  it('n’a qu’un drapeau, et n’y pose le visiteur qu’après l’avoir montré', () => {
    for (let seconds = 0; seconds < clock.seconds; seconds += IMAGE) {
      const flags = [FLAG_IN_HAND, FLAG_ON_MAP].flatMap((model) =>
        placesOf(model, seconds),
      );
      expect(flags.length).toBeLessThan(2);
    }
    expect(placesOf(LITTLE_VISITOR, beatOf('you').end - IMAGE)).toEqual([]);
    expect(placesOf(LITTLE_VISITOR, beatOf('on-the-map').end)).toHaveLength(1);
  });
});
