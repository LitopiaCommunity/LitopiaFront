import { poseAt } from '../../../../characters/animation/keyframes';
import { STORY } from './ialion';
import { BURP_LETTERS } from './ialion-burp-props';
import {
  STATUE,
  STATUE_HEAD,
  STATUE_JAW,
  SWOLLEN_BELLY,
  TONGUE_LOOP,
  TONGUE_RING,
} from './ialion-props';

const { frames, props = [], seconds } = STORY.animation;
const trackOf = (model: unknown) => props.find((prop) => prop.model === model)!;
const jawAt = (moment: number) => trackOf(STATUE_JAW).placeAt(moment)!.roll!;
const moments = Array.from(
  { length: Math.ceil(seconds * 60) },
  (_unused, image) => image / 60,
);
/** Swallowed, he is much smaller than anywhere else. */
const isInside = (moment: number) => poseAt(frames, moment).size < 0.21;
const inside = moments.filter(isInside);
const loop = moments.filter(
  (moment) => trackOf(TONGUE_LOOP).placeAt(moment) !== null,
);

const letters = BURP_LETTERS.map(trackOf);
const burping = moments.filter((moment) =>
  letters.every(({ placeAt }) => placeAt(moment) !== null),
);

describe('La statue d’Amogus d’ialion', () => {
  it('a l’air d’une simple statue tant qu’il ne lui tourne pas le dos', () => {
    const before = moments.filter((moment) => moment > 0.3 && moment < 0.7);
    expect(Math.max(...before.map(jawAt))).toBeCloseTo(0);
  });

  it('ouvre une énorme bouche pour l’attraper, puis pour le recracher', () => {
    expect(jawAt(loop[0])).toBeGreaterThan(1.4);
    expect(jawAt(inside[inside.length - 1] + 0.08)).toBeGreaterThan(1.4);
  });

  it('garde la bouche fermée, ou presque, tant qu’il est dedans et qu’elle ne rote pas', () => {
    const { x, z } = trackOf(STATUE).placeAt(inside[0])!;
    const quiet = inside
      .slice(4, -8)
      .filter((one) => one < burping[0] - 0.2 || one > burping[0] + 0.45);
    expect(quiet.length).toBeGreaterThan(45);
    for (const moment of quiet) {
      const pose = poseAt(frames, moment);
      expect(jawAt(moment)).toBeLessThan(0.3);
      expect(Math.abs(pose.x - x)).toBeLessThan(8);
      expect(Math.abs(pose.z - z)).toBeLessThan(6);
    }
  });

  it('gonfle, rote, savoure, et ne le recrache qu’ensuite', () => {
    const swollen = moments.filter(
      (moment) => trackOf(SWOLLEN_BELLY).placeAt(moment) !== null,
    );
    const last = burping[burping.length - 1];
    const spat = inside[inside.length - 1];
    expect(swollen[0]).toBeGreaterThan(inside[0] + 0.3);
    expect(Math.max(...swollen)).toBeLessThan(burping[0] + 0.1);
    expect(jawAt(burping[0])).toBeGreaterThan(0.6);
    expect(last - burping[0]).toBeGreaterThan(0.6);
    expect(jawAt(last)).toBeLessThan(0.3);
    expect(spat).toBeGreaterThan(last);
  });

  it('le tient par la taille, du bout de la langue', () => {
    const rings = props.filter(({ model }) => model === TONGUE_RING);
    const tip = rings[rings.length - 1];
    expect(loop.length).toBeGreaterThan(15);
    for (const moment of loop.filter((one) => one > loop[0] + 0.05)) {
      const waist = trackOf(TONGUE_LOOP).placeAt(moment)!;
      const end = tip.placeAt(moment)!;
      expect(end.x).toBeCloseTo(waist.x);
      expect(Math.abs(end.y - waist.y)).toBeLessThan(1);
      expect(end.z).toBeCloseTo(waist.z);
    }
  });

  it('garde la tête droite, à peine renversée quand elle mord', () => {
    const rolls = moments.map(
      (moment) => trackOf(STATUE_HEAD).placeAt(moment)!.roll!,
    );
    expect(Math.min(...rolls)).toBeGreaterThan(-0.6);
  });
});
