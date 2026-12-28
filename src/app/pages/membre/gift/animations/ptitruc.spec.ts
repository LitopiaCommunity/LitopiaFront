import { CanvasTexture, Euler, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import type { LimbAngles } from '../../../../characters/animation/pose';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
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

  const body = new CharacterBody(
    new CanvasTexture(document.createElement('canvas')),
    'classic',
  );
  /** The middle of his face and the hand on his chin, on the stage. */
  function seenAt(seconds: number) {
    body.take(poseOnScreen(seconds));
    body.root.updateMatrixWorld(true);
    return {
      face: body.holders.head.localToWorld(new Vector3(0, -4, 4)),
      hand: body.holders['left-hand'].localToWorld(new Vector3()),
    };
  }

  /** The sole of a foot, on the stage. */
  function footAt(seconds: number, side: 'right' | 'left'): Vector3 {
    const { rightLeg, leftLeg, turn, x, y, z, size } = poseOnScreen(seconds);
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
      .multiplyScalar(size)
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
    expect(onScreen('whose-is-it')).toBeGreaterThan(2.5);
    expect(onScreen('examines-you')).toBeGreaterThan(1.2);
  });

  it('ne reste jamais planté pendant qu’il réfléchit : cela se voit', () => {
    const window = Math.round(0.4 / IMAGE);
    const places = imagesOf('whose-is-it').map(seenAt);
    const moves = places
      .slice(1)
      .map(({ face, hand }, rank) =>
        Math.max(
          face.distanceTo(places[rank].face),
          hand.distanceTo(places[rank].hand),
        ),
      );
    for (let from = 0; from + window <= moves.length; from++) {
      const travelled = moves
        .slice(from, from + window)
        .reduce((sum, one) => sum + one, 0);
      expect(travelled).toBeGreaterThan(0.5);
    }
  });

  it('cherche en bas de la carte, puis en haut', () => {
    const heights = imagesOf('whose-is-it').map(
      (seconds) => seenAt(seconds).face.y,
    );
    const highest = heights.indexOf(Math.max(...heights));
    const before = heights.slice(Math.round(0.6 / IMAGE), highest);
    expect(heights[highest] - Math.min(...before)).toBeGreaterThan(3);
  });

  it('se ramasse sur place avant de sauter, et encaisse en retombant', () => {
    const { start, holdsFrom } = beatOf('eureka');
    const images = imagesOf('eureka').filter((seconds) => seconds < holdsFrom);
    const isUp = (seconds: number) => poseOnScreen(seconds).y > 0;
    const takeOff = images.find(isUp)!;
    const landing = images.find((one) => one > takeOff && !isUp(one))!;
    expect(takeOff - start).toBeGreaterThan(0.14);

    const heightAt = (seconds: number) => seenAt(seconds).face.y;
    const crouched = Math.min(
      ...images.filter((one) => one < takeOff).map(heightAt),
    );
    expect(heightAt(start) - crouched).toBeGreaterThan(3);
    const absorbed = Math.min(
      ...images.filter((one) => one >= landing).map(heightAt),
    );
    expect(heightAt(holdsFrom) - absorbed).toBeGreaterThan(2);

    for (const [from, to] of [
      [start, takeOff - IMAGE],
      [landing, holdsFrom],
    ]) {
      for (const seconds of images.filter((one) => one >= from && one < to)) {
        expect(
          footAt(seconds, 'right').distanceTo(footAt(from, 'right')),
        ).toBeLessThan(0.3);
      }
    }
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
