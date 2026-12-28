import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import {
  AT_THE_END,
  BACKS_UP,
  CAP_LANDS,
  CAPTAIN,
  CRASH,
  FALLS,
  propellerTurns,
  PROPELLER_STOPS,
  UNDERSTANDS,
} from './captain';
import { CAPTAIN_CAP } from './captain-props';

const { frames, seconds: drawnSeconds, timing, props = [] } = CAPTAIN;
const clock = new StoryClock(drawnSeconds, timing);
const beatOf = (name: string) => clock.beats.find((one) => one.name === name)!;
const lasting = (name: string) => beatOf(name).holdsFrom - beatOf(name).start;
const capHeightAt = (seconds: number) =>
  props.find(({ model }) => model === CAPTAIN_CAP)!.placeAt(seconds)!.y;

describe('Le vol du commandant Dreidro', () => {
  itHoldsItsKeyPoses({ animation: CAPTAIN, aura: 'cloud' }, [
    'captain',
    'engine-stops',
    'understands',
    'stunned',
    'as-if-nothing',
  ]);

  it('prend le temps de vérifier ses ailes et de reculer', () => {
    expect(lasting('checks-the-wings')).toBeGreaterThan(1.2);
    expect(lasting('backs-up')).toBeGreaterThan(1.2);
  });

  it('va vite quand il court et quand il tombe', () => {
    expect(lasting('runs')).toBeLessThan(0.75);
    expect(lasting('falls')).toBeLessThan(0.2);
  });

  it('laisse un silence avant la chute, une fois l’hélice arrêtée', () => {
    const { holdsFrom, end } = beatOf('understands');
    expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
    expect(PROPELLER_STOPS).toBeLessThan(UNDERSTANDS);
    expect(propellerTurns(FALLS)).toBe(propellerTurns(PROPELLER_STOPS));
    expect(poseAt(frames, UNDERSTANDS).y).toBeGreaterThan(8);
  });

  it('recule sans glisser : un pied reste toujours où il est', () => {
    const feetAt = (seconds: number) => {
      const { x, turn, rightLeg, leftLeg } = poseAt(frames, seconds);
      return [rightLeg, leftLeg].map(
        ([forward]) => x - Math.sin(turn) * 12 * Math.sin(forward),
      );
    };
    const image = 1 / 60;
    // He first turns on his feet, during the first step
    for (let at = BACKS_UP + 0.3; at < AT_THE_END - image; at += image) {
      const later = feetAt(at + image);
      const slides = feetAt(at).map((x, foot) => Math.abs(later[foot] - x));
      expect(Math.min(...slides)).toBeLessThan(0.15);
    }
  });

  it('reste au-dessus de son socle : dernier de la rangée, il touche le bord d’un téléphone', () => {
    const places = frames.map(({ pose: { x = 0 } }) => x);
    expect(Math.max(...places)).toBeLessThan(7);
    expect(Math.min(...places)).toBeGreaterThan(-13);
  });

  it('perd sa casquette en tombant, et elle revient la dernière', () => {
    expect(capHeightAt(FALLS)).toBeCloseTo(0);
    expect(capHeightAt(CRASH)).toBeGreaterThan(12);
    expect(capHeightAt(CAP_LANDS)).toBeCloseTo(0);
    expect(
      clock.screenAt(CAP_LANDS) - clock.screenAt(CRASH),
    ).toBeGreaterThanOrEqual(0.8);
  });
});
