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
/** In pixels of a skin. */
const LEG = 12;
const HIP = 2;
const clock = new StoryClock(drawnSeconds, timing);
const beatOf = (name: string) => clock.beats.find((one) => one.name === name)!;
const lasting = (name: string) => beatOf(name).holdsFrom - beatOf(name).start;
const capHeightAt = (seconds: number) =>
  props.find(({ model }) => model === CAPTAIN_CAP)!.placeAt(seconds)!.y;

describe('Le vol du commandant Dreidro', () => {
  itHoldsItsKeyPoses({ animation: CAPTAIN, aura: 'cloud' }, [
    'captain',
    'understands',
    'stunned',
    'as-if-nothing',
  ]);

  it('prend le temps de vérifier ses ailes et de reculer', () => {
    expect(lasting('checks-the-wings')).toBeGreaterThan(1.2);
    expect(lasting('backs-up')).toBeGreaterThan(1.2);
  });

  it('recule à l’allure d’un marcheur : jamais plus de deux pas et demi par seconde', () => {
    const footChanges = frames.filter(
      ({ at, pose: { lean = 0 } }, rank) =>
        at > BACKS_UP &&
        at <= AT_THE_END &&
        Math.abs(lean) < 1e-6 &&
        Math.abs(frames[rank - 1].pose.lean ?? 0) > 1e-6,
    );
    expect(footChanges.length).toBeGreaterThan(1);
    expect(footChanges.length / lasting('backs-up')).toBeLessThan(2.5);
  });

  it('ne se fige pas une fois debout : il vérifie que personne n’a rien vu', () => {
    const { end } = beatOf('as-if-nothing');
    expect(end - beatOf('as-if-nothing').holdsFrom).toBeLessThanOrEqual(0.55);
    const { from, until } = beatOf('did-anyone-see');
    const glances = frames
      .filter(({ at }) => at > from && at < until)
      .map(({ pose: { head = [0, 0, 0] } }) => Math.abs(head[1]));
    expect(Math.max(...glances)).toBeGreaterThan(0.5);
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
    // On the ground: to the right of the screen, and towards the visitor
    const feetAt = (seconds: number) => {
      const { x, z, turn, rightLeg, leftLeg } = poseAt(frames, seconds);
      return [rightLeg, leftLeg].map(([forward, side], foot) => {
        const right =
          (foot === 0 ? -HIP : HIP) + LEG * Math.sin(side) * Math.cos(forward);
        const front = -LEG * Math.sin(forward);
        return [
          x + right * Math.cos(turn) + front * Math.sin(turn),
          z - right * Math.sin(turn) + front * Math.cos(turn),
        ];
      });
    };
    const image = 1 / 60;
    for (let at = BACKS_UP; at < AT_THE_END - image; at += image) {
      const later = feetAt(at + image);
      const slides = feetAt(at).map(([x, z], foot) =>
        Math.hypot(later[foot][0] - x, later[foot][1] - z),
      );
      expect(Math.min(...slides)).toBeLessThan(0.15);
    }
  });

  it('ne part pas trop loin derrière son socle : dans la rangée, il aurait l’air de voler', () => {
    const depths = frames
      .filter(({ at }) => at <= AT_THE_END)
      .map(({ pose: { z = 0 } }) => z);
    expect(Math.min(...depths)).toBeGreaterThan(-8);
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
