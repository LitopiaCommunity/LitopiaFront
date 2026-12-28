import { poseAt } from '../../../../characters/animation/keyframes';
import type { PropModel } from '../../../../characters/animation/prop-model';
import { STORY } from './ixil';
import {
  FRIGHTENED,
  STONE_ARM,
  STONE_CHEST,
  STONE_HEAD,
  STONE_LEG,
} from './ixil-props';

const { frames, props = [], seconds } = STORY.animation;
const STATUE: readonly PropModel[] = [
  STONE_LEG,
  STONE_CHEST,
  STONE_ARM,
  STONE_HEAD,
];
const stones = props.filter(({ model }) => STATUE.includes(model));
const legs = props.filter(({ model }) => model === STONE_LEG);
const moments = Array.from(
  { length: Math.ceil(seconds * 60) },
  (_unused, image) => image / 60,
);
const piecesAt = (moment: number) =>
  stones.filter(({ placeAt }) => placeAt(moment) !== null).length;

describe('La gargouille d’Ixil_', () => {
  it('est toute de pierre quand le passant arrive', () => {
    expect(stones).toHaveLength(6);
    expect(piecesAt(0.35)).toBe(0);
    expect(piecesAt(1)).toBe(6);
  });

  it('perd toute sa pierre d’un coup, quand le passant prend peur', () => {
    const scared = props.find(({ model }) => model === FRIGHTENED)!;
    const breaks = moments.find(
      (moment) => moment > 1 && piecesAt(moment) < 6,
    )!;
    const after = moments.filter((moment) => moment >= breaks);
    expect(after.every((moment) => piecesAt(moment) === 0)).toBe(true);
    const flinches = moments.find((moment) => scared.placeAt(moment) !== null)!;
    expect(flinches).toBeGreaterThanOrEqual(breaks);
    expect(flinches - breaks).toBeLessThan(0.1);
  });

  it('a des jambes de pierre qui suivent les siennes', () => {
    for (const moment of moments.filter((one) => piecesAt(one) === 6)) {
      const { rightLeg, leftLeg } = poseAt(frames, moment);
      const angles = legs.map(({ placeAt }) => {
        const { roll, spin } = placeAt(moment)!;
        return [roll, spin];
      });
      expect(angles).toEqual([[...rightLeg], [...leftLeg]]);
    }
  });
});
