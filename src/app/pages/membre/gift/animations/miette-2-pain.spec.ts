import { CanvasTexture, Group, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import type { PropPlace } from '../../../../characters/animation/story';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import { STORY } from './miette-2-pain';
import { ARMOURS, BAR, BAR_STEPS, METALS } from './miette-2-pain-props';

const { frames, seconds, props = [] } = STORY.animation;

const tracksOf = (armour: number) => {
  const models = Object.values(ARMOURS[armour]);
  return props.filter(({ model }) => models.includes(model));
};
const piecesAt = (armour: number, moment: number) =>
  tracksOf(armour).flatMap(({ placeAt }) => placeAt(moment) ?? []);

/** Whole, still, and with nothing left of the others. */
const WHOLE = [1.2, 2.06, 3.3];

describe('Les trois armures de Miette', () => {
  it.each(WHOLE.map((moment, armour) => [armour, moment]))(
    'la numéro %i est complète à %f s',
    (armour, moment) => {
      const pieces = piecesAt(armour, moment);
      expect(pieces).toHaveLength(6);
      for (const { size } of pieces) {
        expect(size).toBeGreaterThanOrEqual(1);
        expect(size).toBeLessThan(1.1);
      }
    },
  );

  it('se chassent l’une l’autre, et laissent le costume à la fin', () => {
    expect(piecesAt(0, 0.05)).toHaveLength(0);
    expect(piecesAt(0, 2.6)).toHaveLength(0);
    expect(piecesAt(1, 3.2)).toHaveLength(0);
    expect(piecesAt(2, seconds - 0.1).every(({ size = 1 }) => size < 0.6)).toBe(
      true,
    );
  });

  it('suivent ses bras dans tous leurs gestes', () => {
    const body = new CharacterBody(
      new CanvasTexture(document.createElement('canvas')),
      'classic',
    );
    const arms = tracksOf(2).filter(({ model }) => model === ARMOURS[2].arm);
    const hands = [body.holders['right-hand'], body.holders['left-hand']];
    for (const moment of [2.8, 2.95, 3.16, 3.4, 3.7, 4]) {
      body.take(poseAt(frames, moment));
      arms.forEach((track, side) => {
        const wrist = wristOf(track.placeAt(moment)!, body.chest);
        const hand = hands[side].getWorldPosition(new Vector3());
        expect(wrist.distanceTo(hand)).toBeLessThan(0.01);
      });
    }
  });

  it('ont un reflet violet qui avance, sur un métal qui reste reconnaissable', () => {
    const [first, second] = [3.3, 3.4].map(
      (moment) => piecesAt(2, moment)[0].shade,
    );
    expect(first).not.toBeCloseTo(second ?? 0);
    Object.values(METALS).forEach((metal, armour) => {
      for (const { colors, isLit } of ARMOURS[armour].torso.filter(
        ({ colors }) => colors.length > 1,
      )) {
        const bare = colors.filter((color) => metal.includes(color));
        expect(isLit ?? false).toBe(false);
        expect(bare.length).toBeGreaterThan(colors.length / 2);
        expect(bare.length).toBeLessThan(colors.length);
      }
    });
  });
});

describe('Le niveau de Miette', () => {
  it('remplit sa barre jusqu’au niveau 700, puis la recommence', () => {
    const bar = props.find(({ model }) => model === BAR)!;
    const filled = (moment: number) => bar.placeAt(moment)?.shade ?? 0;
    expect(filled(0.05)).toBe(0);
    expect(filled(1.5)).toBeGreaterThan(filled(0.8));
    expect(filled(3.5)).toBe(BAR_STEPS);
    expect(filled(3.8)).toBeLessThan(1);
  });
});

/** Nine pixels under the shoulder, where the hand is. */
function wristOf(place: PropPlace, chest: Group): Vector3 {
  const { x, y, z, roll = 0, spin = 0 } = place;
  const piece = new Group();
  piece.rotation.order = 'YXZ';
  piece.position.set(x, y, z);
  piece.rotation.set(roll, 0, spin);
  chest.add(piece);
  chest.updateWorldMatrix(true, true);
  const wrist = piece.localToWorld(new Vector3(0, -9, 0));
  chest.remove(piece);
  return wrist;
}
