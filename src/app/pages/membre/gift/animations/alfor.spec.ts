import {
  itHoldsItsKeyPoses,
  itLeavesTimeToRead,
} from '../../../../../testing/story-rules';
import { poseAt } from '../../../../characters/animation/keyframes';
import type { PropModel } from '../../../../characters/animation/prop-model';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { STORY } from './alfor';
import {
  CAUGHT,
  FIRST_VRM,
  FULL_THROTTLE,
  LATE_PEARL,
  SECOND_VRM,
} from './alfor-factory';
import { PEARL_BALL, RESIDENT, VRM, VRRM } from './alfor-props';

/** Between 751 and 1200 pixels wide, the window ends about there, in pixels of a skin. */
const EDGE_OF_WINDOW = 34;

const rightEdge = (model: PropModel) =>
  Math.max(...model.map(({ at, size }) => at[0] + size[0] / 2));

describe('Le cadeau d’Alfor', () => {
  it('garde les mots du moteur entiers dans une fenêtre étroite', () => {
    const { props = [], seconds } = STORY.animation;
    const words = props.filter(({ model }) => model === VRM || model === VRRM);
    expect(words.length).toBe(3);
    for (const { model, placeAt } of words) {
      for (let image = 0; image < seconds * 60; image++) {
        const { x = 0, size = 1 } = placeAt(image / 60) ?? { size: 0 };
        expect(size === 0 ? 0 : x + size * rightEdge(model)).toBeLessThan(
          EDGE_OF_WINDOW,
        );
      }
    }
  });

  // Out of the pipe, and not yet on their way out
  itLeavesTimeToRead(STORY, {
    text: 'VRM',
    from: FIRST_VRM + 0.16,
    until: FIRST_VRM + 0.74,
  });
  itLeavesTimeToRead(STORY, {
    text: 'VRM',
    from: SECOND_VRM + 0.16,
    until: SECOND_VRM + 0.74,
  });
  itLeavesTimeToRead(STORY, {
    text: 'VRRM',
    from: FULL_THROTTLE + 0.18,
    until: FULL_THROTTLE + 0.8,
  });
  itHoldsItsKeyPoses(STORY, [
    'watch-this',
    'ten-times-faster',
    'proud',
    'who-threw-that',
    'as-if-nothing',
  ]);

  const { frames, props = [], seconds: drawnSeconds, timing } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const onScreen = (seconds: number) => poseAt(frames, clock.at(seconds).drawn);

  /** Where a sole is, seen from above: 12 for the leg, 2 from the middle of the body. */
  const soleAt = (seconds: number, side: 'left' | 'right') => {
    const { x, z, turn, leftLeg, rightLeg } = onScreen(seconds);
    const [forward, sideways] = side === 'left' ? leftLeg : rightLeg;
    const across = (side === 'left' ? 2 : -2) + 12 * Math.sin(sideways);
    const ahead = -12 * Math.sin(forward) * Math.cos(sideways);
    return {
      x: x + across * Math.cos(turn) + ahead * Math.sin(turn),
      z: z - across * Math.sin(turn) + ahead * Math.cos(turn),
    };
  };

  it('marche jusqu’au guidon à une allure qu’on peut suivre, sans glisser', () => {
    const walk = beatOf('walks-to-it');
    const step = (walk.end - walk.start) / 3;
    expect(step).toBeGreaterThanOrEqual(0.36);
    // The right foot goes first: the other one stays, then the other way round
    const steps = [
      { from: walk.start, planted: 'left' },
      { from: walk.start + step, planted: 'right' },
      { from: walk.start + 2 * step, planted: 'left' },
      { from: beatOf('steps-up').start, planted: 'right' },
    ] as const;
    for (const { from, planted } of steps) {
      const laid = soleAt(from + 0.01, planted);
      for (let part = 0.05; part < 0.98; part += 0.05) {
        const { x, z } = soleAt(from + part * step, planted);
        expect(Math.hypot(x - laid.x, z - laid.z)).toBeLessThan(1);
      }
    }
  });

  it('se frotte les mains sur place, l’une montant quand l’autre descend', () => {
    const { start, end } = beatOf('rubs-his-hands');
    const gaps = Array.from({ length: 60 }, (_, image) => {
      const seconds = start + ((end - start) * image) / 60;
      const { rightArm, leftArm } = onScreen(seconds);
      return rightArm[0] - leftArm[0];
    });
    const crossings = gaps.filter(
      (gap, rank) => rank > 0 && gap > 0 !== gaps[rank - 1] > 0,
    );
    expect(crossings.length).toBeGreaterThanOrEqual(4);
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeGreaterThan(0.8);
    expect(soleAt(end - 0.01, 'left').x).toBeCloseTo(
      soleAt(start + 0.01, 'left').x,
    );
  });

  it('cherche dans le ciel assez longtemps, pendant que l’habitant le regarde', () => {
    const { start, end } = beatOf('searches-the-sky');
    expect(end - start).toBeGreaterThan(0.8);
    const { placeAt } = props.find(({ model }) => model === RESIDENT)!;
    const seenAt = (seconds: number) => placeAt(clock.at(seconds).drawn)!.y!;
    expect(seenAt(end - 0.02)).toBeCloseTo(seenAt(start + 0.1), 0);
    expect(onScreen(start + 0.3).head[1]).toBeLessThan(0);
    expect(onScreen(end - 0.02).head[1]).toBeGreaterThan(0.2);
  });

  it('prend son élan sans bouger, puis part à l’horizontale d’un coup', () => {
    const { holdsFrom, end } = beatOf('winds-up');
    expect(end - holdsFrom).toBeGreaterThanOrEqual(0.1);
    expect(onScreen(end - 0.01).lean).toBeCloseTo(0);
    expect(onScreen(end + 0.25).lean).toBeLessThan(-0.8);
  });

  it('ne laisse jamais la dernière perle immobile en l’air', () => {
    const { placeAt } = props
      .filter(({ model }) => model === PEARL_BALL)
      .at(-1)!;
    const pearlAt = (seconds: number) => placeAt(clock.at(seconds).drawn);
    for (
      let seconds = clock.screenAt(LATE_PEARL) + 0.02;
      (pearlAt(seconds)?.y ?? 0) > 0;
      seconds += 1 / 60
    ) {
      expect(pearlAt(seconds + 1 / 60)!.x).toBeLessThan(pearlAt(seconds)!.x!);
    }
  });

  it('fait tomber la dernière perle plus vite qu’elle ne monte', () => {
    const { placeAt } = props
      .filter(({ model }) => model === PEARL_BALL)
      .at(-1)!;
    const lands = clock.screenAt(beatOf('late-pearl').until);
    const fall =
      placeAt(clock.at(lands - 1 / 30).drawn)!.y! -
      placeAt(clock.at(lands - 1 / 60).drawn)!.y!;
    expect(fall).toBeGreaterThan(1.8);
  });

  it('ne trouve plus personne dans l’entonnoir quand il se retourne', () => {
    const { placeAt } = props.find(({ model }) => model === RESIDENT)!;
    const hidden = placeAt(CAUGHT)!.y!;
    expect(hidden).toBeLessThan(placeAt(CAUGHT - 0.12)!.y! - 5);
    const { start, holdsFrom } = beatOf('who-threw-that');
    const looks = Array.from(
      { length: Math.floor((holdsFrom - start) * 60) },
      (_, image) => start + image / 60,
    ).filter((seconds) => onScreen(seconds).head[1] > 0.6);
    expect(looks.length).toBeGreaterThan(5);
    for (const seconds of looks) {
      expect(placeAt(clock.at(seconds).drawn)!.y).toBeCloseTo(hidden);
    }
  });
});
