import { poseAt } from '../../../../characters/animation/keyframes';
import type { PropModel } from '../../../../characters/animation/prop-model';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { STORY } from './ixil';
import {
  ARRIVES,
  BACK_TURNED,
  BOO,
  DOORSTEP,
  ADMIRES,
  FACES_IT,
  FAR,
  HAS_SEEN_ENOUGH,
  passerByAt,
  SHIVERS,
  STEPS,
  STOPS,
} from './ixil-passer-by';
import {
  FRIGHTENED,
  LEG_LENGTH,
  LIVING_EYES,
  PASSER_BY_LEG,
  STONE_ARM,
  STONE_CHEST,
  STONE_HEAD,
  STONE_LEG,
} from './ixil-props';

const { frames, props = [], seconds, timing } = STORY.animation;
const clock = new StoryClock(seconds, timing);
const lengthOf = (name: string) => {
  const { start, end } = clock.beats.find((beat) => beat.name === name)!;
  return end - start;
};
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
    expect(piecesAt(0.6)).toBe(0);
    expect(piecesAt(ARRIVES - 0.2)).toBe(6);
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

  itHoldsItsKeyPoses(STORY, ['someone-comes', 'runs-away', 'back-to-work']);

  it('ne bouge pas d’un cheveu tant qu’il est une statue', () => {
    const still = JSON.stringify(poseAt(frames, ARRIVES));
    for (const [from, to] of [
      [ARRIVES, BACK_TURNED],
      [FACES_IT, BOO - 0.06],
    ]) {
      for (const moment of moments.filter((one) => one > from && one < to)) {
        expect(JSON.stringify(poseAt(frames, moment))).toBe(still);
        // Held, he would breathe
        expect(clock.at(clock.screenAt(moment)).stillness).toBe(0);
      }
    }
  });

  it('laisse le passant marcher : ses pieds ne glissent pas', () => {
    expect(lengthOf('walks-by') / STEPS).toBeGreaterThanOrEqual(0.4);
    const feet = props.filter(({ model }) => PASSER_BY_LEG.includes(model));
    const footAt = (rank: number, moment: number) => {
      const { x, roll = 0, turn = 0 } = feet[rank].placeAt(moment)!;
      return x - LEG_LENGTH * Math.sin(roll) * Math.sin(turn);
    };
    const walking = moments.filter(
      (one) => one > ARRIVES + 0.06 && one < STOPS - 1 / 60,
    );
    const slips = walking.map((moment) =>
      Math.min(
        ...feet.map((_foot, rank) =>
          Math.abs(footAt(rank, moment + 1 / 60) - footAt(rank, moment)),
        ),
      ),
    );
    const pace = (FAR - DOORSTEP) / (STOPS - ARRIVES) / 60;
    // Only when he changes feet, between two images
    expect(slips.filter((slip) => slip > pace / 5).length).toBeLessThan(5);
  });

  it('laisse au passant le temps d’admirer la statue', () => {
    expect(lengthOf('nice-statue')).toBeGreaterThanOrEqual(1);
    const admiring = moments
      .filter((one) => one > ADMIRES && one < HAS_SEEN_ENOUGH)
      .map(passerByAt);
    const range = (values: readonly number[]) =>
      Math.max(...values) - Math.min(...values);
    // Not his head alone: his body turns, and he steps back
    expect(range(admiring.map(({ look }) => look))).toBeGreaterThan(0.9);
    expect(range(admiring.map(({ turn }) => turn))).toBeGreaterThan(0.35);
    expect(range(admiring.map(({ x }) => x))).toBeGreaterThan(1);
  });

  it('fait frissonner le passant, puis le laisse un instant immobile', () => {
    const shuddering = moments.filter(
      (one) => passerByAt(one).shudder[0] !== 0,
    );
    expect(shuddering.length / 60).toBeGreaterThan(0.12);
    expect(shuddering[0]).toBeGreaterThanOrEqual(SHIVERS);
    expect(
      clock.beats.find(({ name }) => name === 'shivers')!.end,
    ).toBeGreaterThan(clock.screenAt(shuddering.at(-1)!) + 0.05);
  });

  it('ne se laisse surprendre que dans le dos du passant', () => {
    const eyes = props.find(({ model }) => model === LIVING_EYES)!;
    const alive = moments.filter(
      (one) => eyes.placeAt(one) !== null && one < FACES_IT,
    );
    expect(alive.length / 60).toBeGreaterThan(0.8);
    for (const moment of alive) {
      expect(passerByAt(moment).turn).toBeGreaterThan(-0.5);
    }
  });

  it('se tait avant de bondir, puis bondit d’un coup', () => {
    expect(lengthOf('silence')).toBeGreaterThanOrEqual(0.3);
    expect(lengthOf('silence')).toBeLessThanOrEqual(0.5);
    expect(lengthOf('eyes-again')).toBeLessThan(0.2);
    const { y, bend } = poseAt(frames, BOO + 0.08);
    expect(y - poseAt(frames, BOO - 0.06).y).toBeGreaterThan(4);
    expect(bend).toBeGreaterThan(1);
  });
});
