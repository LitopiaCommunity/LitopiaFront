import { poseAt } from '../../../../characters/animation/keyframes';
import type { Pose } from '../../../../characters/animation/pose';
import { StoryClock } from '../../../../characters/animation/story-clock';
import {
  itHoldsItsKeyPoses,
  itLeavesTimeToRead,
} from '../../../../../testing/story-rules';
import { STORY } from './ialion';
import { BURP_LETTERS, PUFFS } from './ialion-burp-props';
import {
  LICKING_TONGUE,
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

const clock = new StoryClock(seconds, STORY.animation.timing);
const beatOf = (name: string) =>
  clock.beats.find((beat) => beat.name === name)!;
/** What the eye follows, at a second of the screen: the middle of his body. */
function middleAt(onScreen: number) {
  const { x, y, z, lean, size } = poseAt(frames, clock.at(onScreen).drawn);
  return [
    x - Math.sin(lean) * 16 * size,
    y + Math.cos(lean) * 16 * size,
    z,
  ] as const;
}
/** How far he goes from one image to the next, at 60 Hz. */
const stepsBetween = (from: number, to: number) =>
  Array.from({ length: Math.floor((to - from) * 60) }, (_unused, image) => {
    const before = middleAt(from + image / 60);
    const after = middleAt(from + (image + 1) / 60);
    return Math.hypot(...after.map((value, rank) => value - before[rank]));
  });

const valuesOf = (from: number, to: number, pick: (pose: Pose) => number) =>
  Array.from({ length: Math.floor((to - from) * 60) }, (_unused, image) =>
    pick(poseAt(frames, clock.at(from + image / 60).drawn)),
  );

/** From black, 0, to white, 1. */
function lightnessOf(color: number): number {
  const [red, green, blue] = [color >> 16, (color >> 8) & 255, color & 255];
  return (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
}

describe('La statue d’Amogus d’ialion', () => {
  itLeavesTimeToRead(STORY, {
    text: 'BURP',
    from: burping[0],
    until: burping[burping.length - 1],
  });
  itHoldsItsKeyPoses(STORY, [
    'who-me',
    'gapes',
    'takes-fright',
    'gulp',
    'looks-left',
    'shuts',
    'it-was-you',
  ]);

  it('garde ses coups vifs : la langue, la gorge, le rot, le recrachat', () => {
    for (const [name, longest] of [
      ['lash', 0.12],
      ['yanked-in', 0.2],
      ['gulp', 0.22],
      ['burp', 0.28],
      ['spat-out', 0.3],
    ] as const) {
      const { start, holdsFrom } = beatOf(name);
      expect(holdsFrom - start).toBeLessThanOrEqual(longest);
    }
  });

  it('le recrache comme un boulet, sans jamais flotter', () => {
    const { start, holdsFrom } = beatOf('spat-out');
    // Where he is the closest to the visitor, above the lower teeth
    const thrown = frames.filter(
      ({ at }) => clock.screenAt(at) > start && clock.screenAt(at) < holdsFrom,
    );
    const nearest = Math.max(...thrown.map(({ pose }) => pose.z ?? 0));
    const outOfTheMouth = thrown.find(({ pose }) => pose.z === nearest)!.at;
    const steps = stepsBetween(clock.screenAt(outOfTheMouth), holdsFrom);
    expect(steps.length).toBeGreaterThan(4);
    expect(steps[0]).toBeGreaterThan(6);
    expect(Math.min(...steps)).toBeGreaterThan(2.5);
  });

  it('tombe un peu trop loin, puis revient à sa place', () => {
    const [fallen] = middleAt(beatOf('spat-out').holdsFrom);
    const [settled] = middleAt(beatOf('slides').holdsFrom);
    expect(fallen).toBeLessThan(settled - 1.5);
  });

  it('sursaute en voyant la bouche, puis tire deux fois sur la langue', () => {
    const { start, holdsFrom } = beatOf('takes-fright');
    const heights = valuesOf(start, holdsFrom, ({ y }) => y);
    expect(Math.max(...heights)).toBeGreaterThan(2);
    expect(poseAt(frames, clock.at(holdsFrom).drawn).y).toBeCloseTo(0);

    const pulling = beatOf('pulls-away');
    const leans = valuesOf(pulling.start, pulling.end, ({ lean }) => lean);
    const pulls = leans.filter(
      (lean, rank) =>
        lean > 0.2 &&
        lean >= (leans[rank - 1] ?? 0) &&
        lean > (leans[rank + 1] ?? 0),
    );
    expect(pulls).toHaveLength(2);
  });

  it('se ramasse avant d’ouvrir la bouche, de roter et de cracher', () => {
    const sizeAt = (moment: number) => trackOf(STATUE).placeAt(moment)!.size!;
    for (const [calm, drawnIn] of [
      [0.7, 0.8],
      [2.6, 2.66],
      [3.55, 3.63],
    ]) {
      expect(sizeAt(drawnIn)).toBeLessThan(sizeAt(calm) - 0.03);
    }
  });

  it('tremble encore quand le dessin est tenu, juste avant le rot', () => {
    const places = [5, 5.02, 5.04].map(
      (onScreen) => trackOf(STATUE).placeAt(2.66, onScreen)!.x,
    );
    expect(new Set(places).size).toBe(3);
  });

  it('tremble de plus en plus fort en se retenant', () => {
    const { start, holdsFrom } = beatOf('about-to-burst');
    const shakeBetween = (from: number, to: number) => {
      const places = Array.from({ length: 40 }, (_unused, rank) => {
        const onScreen = from + (rank / 39) * (to - from);
        return trackOf(STATUE).placeAt(clock.at(onScreen).drawn, onScreen)!.x;
      });
      return Math.max(...places) - Math.min(...places);
    };
    expect(shakeBetween(holdsFrom - 0.1, holdsFrom)).toBeGreaterThan(
      1.8 * shakeBetween(start, start + 0.1),
    );
  });

  it('a l’air d’une simple statue tant qu’il ne lui tourne pas le dos', () => {
    const before = moments.filter((moment) => moment > 0.3 && moment < 0.64);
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

  it('tremble en rotant, se lèche les babines une fois calmée, puis garde un instant la bouche fermée', () => {
    const licking = moments.filter(
      (moment) => trackOf(LICKING_TONGUE).placeAt(moment) !== null,
    );
    const spat = inside[inside.length - 1];
    const placesBetween = (from: number, to: number) =>
      new Set(
        moments
          .filter((moment) => moment > from && moment < to)
          .map((moment) => trackOf(STATUE).placeAt(moment)!.x.toFixed(3)),
      );
    expect(placesBetween(burping[0], burping[0] + 0.25).size).toBeGreaterThan(
      8,
    );
    expect(placesBetween(licking[0], spat).size).toBe(1);
    expect(licking[0]).toBeGreaterThan(burping[0] + 0.3);
    const pause = moments.filter(
      (moment) =>
        moment > licking[licking.length - 1] + 0.03 && moment < spat - 0.09,
    );
    expect(pause.length).toBeGreaterThan(4);
    expect(Math.max(...pause.map(jawAt))).toBeLessThan(0.05);
  });

  it('souffle son nuage de la bouche, vers la gauche', () => {
    const puffs = props.filter(({ model }) => PUFFS.includes(model));
    expect(puffs.length).toBeGreaterThan(3);
    for (const { placeAt } of puffs) {
      const places = moments.map(placeAt).filter((place) => place !== null);
      expect(Math.abs(places[0].y - 25)).toBeLessThan(6);
      expect(places[places.length - 1].x).toBeLessThan(places[0].x);
    }
  });

  it('le cache dans la pierre jusqu’à ce qu’elle le recrache', () => {
    const hidden = moments.filter(
      (moment) => moment > burping[0] - 0.2 && moment < burping[0] + 0.8,
    );
    for (const moment of hidden) {
      const { size, y } = poseAt(frames, moment);
      expect(size).toBeLessThan(0.05);
      expect(y).toBeLessThan(9);
    }
  });

  it('est en pierre très sombre, ventre gonflé compris', () => {
    const stones = [STATUE, STATUE_JAW, STATUE_HEAD, SWOLLEN_BELLY]
      .flat()
      .filter(({ size, isLit }) => !isLit && Math.min(...size) > 5);
    expect(stones.length).toBeGreaterThan(10);
    for (const { colors } of stones) {
      expect(Math.max(...colors.map(lightnessOf))).toBeLessThan(0.28);
    }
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
