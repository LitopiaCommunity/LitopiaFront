import { CanvasTexture, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import type { Pose } from '../../../../characters/animation/pose';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { STORY } from './tanyuom';
import {
  CREEPER,
  CREEPER_BODY,
  CREEPER_FEET,
  CREEPER_OTHER_FEET,
  FORGE,
  SWORD,
} from './tanyuom-props';

const { frames, props = [], shocks = [], seconds, timing } = STORY.animation;
const clock = new StoryClock(seconds, timing);
const [firstBoom, secondBoom] = shocks;

const beatOf = (name: string) =>
  clock.beats.find((beat) => beat.name === name)!;
const poseOn = (onScreen: number) => poseAt(frames, clock.at(onScreen).drawn);
const valuesOf = (name: string, pick: (pose: Pose) => number) => {
  const { start, holdsFrom } = beatOf(name);
  return Array.from(
    { length: Math.floor((holdsFrom - start) * 60) + 1 },
    (_unused, image) => pick(poseOn(start + image / 60)),
  );
};
// The forge comes first, in the order of its parts
const forge = props.slice(0, FORGE.length);
const placesAt = (drawn: number) => forge.map(({ placeAt }) => placeAt(drawn)!);
const swords = props.filter(({ model }) => model === SWORD);

/** The real body of the site carries the sword: its middle, on the stage. */
const body = new CharacterBody(new CanvasTexture(null!), 'classic');
function swordAt(onScreen: number): Vector3 {
  const { drawn } = clock.at(onScreen);
  const [shown, ...others] = swords.flatMap(({ on, placeAt }) => {
    const place = placeAt(drawn, onScreen);
    return place ? [{ on, place }] : [];
  });
  expect(others).toHaveLength(0);
  const { x, y, z } = shown.place;
  if (!shown.on) {
    return new Vector3(x, y, z);
  }
  body.take(poseOn(onScreen));
  body.root.updateMatrixWorld(true);
  return body.holders[shown.on].localToWorld(new Vector3(x, y, z));
}
const creepers = props.filter(({ model }) => model === CREEPER);

describe('La forge deux fois soufflée de tanyuom', () => {
  itHoldsItsKeyPoses(STORY, [
    'behind-him',
    'takes-fright',
    'it-rains-planks',
    'looks-right',
    'good-as-new',
    'back-to-work',
    'glances',
    'looks-at-us',
    'second-boom',
    'brandishes',
    'satisfied',
    'third-one-comes',
    'hears-it',
    'not-three-times',
    'silence',
    'only-a-cloud',
    'victory',
  ]);

  it('garde ses coups vifs : le marteau, le sursaut, le pied par terre', () => {
    for (const [name, longest] of [
      ['last-strike', 0.17],
      ['takes-fright', 0.3],
      ['stamps', 0.26],
      ['puts-it-back', 0.3],
      ['stamps-again', 0.3],
      ['puts-it-back-again', 0.3],
      ['winds-up', 0.26],
      ['throws', 0.3],
      ['hits', 0.12],
    ] as const) {
      const { start, holdsFrom } = beatOf(name);
      expect(holdsFrom - start).toBeLessThanOrEqual(longest);
    }
  });

  it('retombe aussitôt soufflé : il ne flotte pas', () => {
    const { start, holdsFrom } = beatOf('first-boom');
    const heights = valuesOf('first-boom', ({ y }) => y);
    const high = heights.filter((y) => y > 8.5).length / 60;
    expect(high).toBeLessThan(0.2);
    expect(holdsFrom - start).toBeLessThan(0.5);
  });

  it('regarde brûler la mèche avant de se tourner vers nous', () => {
    const { start } = beatOf('glances');
    const { end } = beatOf('looks-at-us');
    const images = Array.from(
      { length: Math.floor((end - start) * 60) },
      (_unused, image) => poseOn(start + image / 60).head[1],
    );
    const watching = images.filter((turned) => turned < -0.5).length / 60;
    expect(watching).toBeGreaterThan(0.5);
  });

  it('se secoue sans que ses pieds glissent', () => {
    const { drawn } = clock.at(beatOf('shakes').holdsFrom);
    const { from } = beatOf('shakes');
    for (let moment = from; moment <= drawn; moment += 1 / 60) {
      const { leftLeg, rightLeg, x } = poseAt(frames, moment);
      const { leftLeg: left, rightLeg: right, x: at } = poseAt(frames, from);
      expect(leftLeg[0]).toBeCloseTo(left[0]);
      expect(rightLeg[0]).toBeCloseTo(right[0]);
      expect(x).toBeCloseTo(at);
    }
  });

  it('laisse voir chaque creeper au moins une seconde et demie', () => {
    creepers.forEach(({ placeAt }, rank) => {
      const seen = Array.from(
        { length: Math.ceil(clock.seconds * 60) },
        (_unused, image) => image / 60,
      ).filter((onScreen) => placeAt(clock.at(onScreen).drawn, onScreen));
      expect(seen.length / 60).toBeGreaterThan(1.5);
      expect(clock.at(seen[seen.length - 1]).drawn).toBeCloseTo(
        shocks[rank],
        1,
      );
    });
  });

  it('fait clignoter la mèche même pendant une tenue', () => {
    const [{ placeAt }] = creepers;
    const shades = [2, 2.1, 2.2].map(
      (onScreen) => placeAt(firstBoom - 0.4, onScreen)!.shade,
    );
    expect(new Set(shades).size).toBe(3);
  });

  it('saute en l’air la première fois, ne bouge pas la seconde', () => {
    expect(Math.max(...valuesOf('first-boom', ({ y }) => y))).toBeGreaterThan(
      8,
    );
    expect(Math.max(...valuesOf('second-boom', ({ y }) => y))).toBe(0);
    const places = valuesOf('second-boom', ({ x }) => x);
    expect(Math.max(...places) - Math.min(...places)).toBeCloseTo(0);
  });

  it.each([
    ['la première', firstBoom],
    ['la seconde', secondBoom],
  ])('retombe et ne bouge plus : %s explosion', (_which, boom) => {
    const lying = placesAt(boom + 1);
    expect(placesAt(boom + 1.1)).toEqual(lying);
    for (const { x, y } of lying) {
      expect(y).toBeLessThan(8);
      expect(Math.abs(x)).toBeLessThan(28);
    }
  });

  it.each(['good-as-new', 'satisfied', 'victory'])(
    'remet tout en place, un peu de travers : %s',
    (name) => {
      const { holdsFrom } = beatOf(name);
      placesAt(clock.at(holdsFrom).drawn).forEach(
        ({ x, y, spin = 0 }, rank) => {
          expect(x).toBeCloseTo(FORGE[rank].home[0]);
          expect(y).toBeCloseTo(FORGE[rank].home[1]);
          expect(Math.abs(spin)).toBeGreaterThan(0.05);
          expect(Math.abs(spin)).toBeLessThan(0.15);
        },
      );
    },
  );

  it('garde l’épée d’une seule traite : lancée en l’air, tenue, puis jetée', () => {
    const { start } = beatOf('last-strike');
    const { end } = beatOf('victory');
    // Drawn on every image, and never far from where it was: only his arm moves it that fast
    let last = swordAt(start + 0.11);
    for (let onScreen = start + 0.11; onScreen < end; onScreen += 1 / 240) {
      const place = swordAt(onScreen);
      expect(place.distanceTo(last)).toBeLessThan(5.5);
      last = place;
    }
  });

  describe('Le troisième creeper', () => {
    const third = props.find(({ model }) => model === CREEPER_BODY)!;
    const thirdAt = (onScreen: number) =>
      third.placeAt(clock.at(onScreen).drawn, onScreen);

    it('se laisse voir avant que tanyuom ne l’entende', () => {
      const { holdsFrom, end } = beatOf('third-one-comes');
      for (let onScreen = holdsFrom - 0.25; onScreen < end; onScreen += 0.05) {
        expect(thirdAt(onScreen)!.x).toBeLessThan(42);
        const { head, turn } = poseOn(onScreen);
        expect(head[1] + turn).toBeLessThan(0);
      }
    });

    it('ne sort jamais du cadre, tout entier dès sa première image', () => {
      const parts = props.filter(({ model }) =>
        [CREEPER_BODY, CREEPER_FEET, CREEPER_OTHER_FEET].includes(model),
      );
      const { start } = beatOf('third-one-comes');
      const { end } = beatOf('hits');
      for (let onScreen = start; onScreen < end; onScreen += 1 / 60) {
        for (const { model, placeAt } of parts) {
          const place = placeAt(clock.at(onScreen).drawn, onScreen);
          if (!place) {
            continue;
          }
          const { x, turn = 0, size = 1 } = place;
          const [cos, sin] = [Math.cos(turn), Math.abs(Math.sin(turn))];
          for (const { at, size: box } of model) {
            const middle = at[0] * cos + at[2] * Math.sin(turn);
            const half = (box[0] * cos + box[2] * sin) / 2;
            expect(x + size * (middle + half)).toBeLessThan(48);
          }
        }
      }
    });

    it('marche sans que ses pieds glissent', () => {
      const feet = props.filter(({ model }) =>
        [CREEPER_FEET, CREEPER_OTHER_FEET].includes(model),
      );
      const { start, holdsFrom } = beatOf('third-one-comes');
      for (let t = start + 0.05; t < holdsFrom - 1 / 60; t += 1 / 60) {
        const slides = feet.map(({ placeAt }) => {
          const now = placeAt(clock.at(t).drawn)!;
          const next = placeAt(clock.at(t + 1 / 60).drawn)!;
          return now.y === 0 && next.y === 0 ? Math.abs(next.x - now.x) : 1;
        });
        // One of the two is on the ground, except on the image where they change
        const isChanging = slides.every((slide) => slide === 1);
        expect(isChanging || Math.min(...slides) < 0.01).toBe(true);
      }
    });

    it('fait dire non à tanyuom, pour de bon', () => {
      const turned = valuesOf('not-three-times', ({ head }) => head[1]);
      expect(Math.min(...turned)).toBeLessThan(-0.35);
      expect(Math.max(...turned)).toBeGreaterThan(0.35);
    });

    it('laisse un silence avant le lancer', () => {
      const { holdsFrom, end } = beatOf('silence');
      expect(end - holdsFrom).toBeGreaterThanOrEqual(0.3);
      expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
    });

    it('est touché avant d’exploser : ni secousse, ni forge soufflée', () => {
      const { start, holdsFrom } = beatOf('hits');
      expect(thirdAt(start)).not.toBeNull();
      expect(swordAt(start).x + 10).toBeGreaterThan(thirdAt(start)!.x);
      expect(thirdAt(holdsFrom + 0.05)).toBeNull();
      expect(shocks).toHaveLength(2);
    });

    it('reçoit une épée qui file et qui tournoie', () => {
      const { holdsFrom: hit } = beatOf('throws');
      const flight = swords.find(({ on }) => !on)!;
      const from = flight.placeAt(clock.at(hit - 0.2).drawn)!;
      const to = flight.placeAt(clock.at(hit - 0.01).drawn)!;
      expect((to.x - from.x) / 0.19 / 60).toBeGreaterThan(2);
      expect(to.roll! - from.roll!).toBeGreaterThan(1.9 * Math.PI);
    });
  });
});
