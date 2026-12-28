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

  it('marche jusqu’au guidon, le pied d’appui à sa place', () => {
    const { start, end } = beatOf('walks-to-it');
    expect(end - start).toBeGreaterThan(0.45);
    // His right foot, once it has made its step
    const rightFoot = (seconds: number) => {
      const { x, rightLeg, turn } = onScreen(seconds);
      return (
        x - 2 * Math.cos(turn) - 12 * Math.sin(rightLeg[0]) * Math.sin(turn)
      );
    };
    const planted = rightFoot(start + 0.2);
    for (let seconds = start + 0.2; seconds < end; seconds += 1 / 60) {
      expect(Math.abs(rightFoot(seconds) - planted)).toBeLessThan(1.2);
    }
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

  it('ne trouve plus personne dans l’entonnoir quand il se retourne', () => {
    const { placeAt } = props.find(({ model }) => model === RESIDENT)!;
    expect(placeAt(CAUGHT)!.y).toBeLessThan(placeAt(CAUGHT - 0.12)!.y! - 5);
    expect(poseAt(frames, CAUGHT).head[1]).toBeGreaterThan(0.8);
  });
});
