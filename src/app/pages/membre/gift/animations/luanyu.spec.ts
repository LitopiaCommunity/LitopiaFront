import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { poseAt } from '../../../../characters/animation/keyframes';
import type { Pose } from '../../../../characters/animation/pose';
import { StoryClock } from '../../../../characters/animation/story-clock';
import {
  CRASHED,
  CRASHES,
  FLAT,
  LAUGHS,
  ROOF_ON,
  SHUT,
  STORY,
  STOREYS_OUT,
} from './luanyu';
import { fallOf, HEAP, TOPPLES } from './luanyu-collapse';
import { ROOF, SHOP_HEIGHT, STOREY, STOREY_HEIGHT } from './luanyu-props';

const { frames, props = [], bursts = [], seconds, timing } = STORY.animation;
const clock = new StoryClock(seconds, timing);
const beatOf = (name: string) =>
  clock.beats.find((beat) => beat.name === name)!;
const drawnPoseAt = (onScreen: number) =>
  poseAt(frames, clock.at(onScreen).drawn);
const anglesOf = ({
  x,
  y,
  turn,
  bend,
  lean,
  head,
  rightArm,
  leftArm,
  rightLeg,
  leftLeg,
}: Pose) => [
  x,
  y,
  turn,
  bend,
  lean,
  ...head,
  ...rightArm,
  ...leftArm,
  ...rightLeg,
  ...leftLeg,
];
/** How long nothing of him moves at all, at worst, between two seconds of the screen. */
function longestFreeze(from: number, to: number): number {
  let [longest, still] = [0, 0];
  for (let at = from; at + 1 / 60 <= to; at += 1 / 60) {
    const [before, after] = [at, at + 1 / 60].map((moment) =>
      anglesOf(drawnPoseAt(moment)),
    );
    const isStill = before.every(
      (angle, rank) => Math.abs(angle - after[rank]) < 0.004,
    );
    still = isStill ? still + 1 / 60 : 0;
    longest = Math.max(longest, still);
  }
  return longest;
}
const storeys = props.filter(({ model }) => model === STOREY);
const roof = props.find(({ model }) => model === ROOF)!;

describe('Le grate-ciel de Luanyu', () => {
  itHoldsItsKeyPoses(STORY, [
    'lifts-the-book',
    'just-as-planned',
    'one-more-floor',
    'lights-up',
    'someone-is-watching',
    'voila',
    'it-holds',
    'looks-at-us',
    'flat-out',
    'nothing-happened',
  ]);

  it('garde ses coups vifs : le livre claqué, la tour qui tombe, sa chute', () => {
    for (const [name, longest] of [
      ['slams-it', 0.2],
      ['tower-falls', 1],
      ['falls-too', 0.45],
    ] as const) {
      const { start, holdsFrom } = beatOf(name);
      expect(holdsFrom - start).toBeLessThanOrEqual(longest);
    }
  });

  it('pousse de plus en plus vite, un étage après l’autre', () => {
    const waits = STOREYS_OUT.slice(1).map(
      (at, rank) => clock.screenAt(at) - clock.screenAt(STOREYS_OUT[rank]),
    );
    waits.slice(1).forEach((wait, rank) => {
      expect(wait).toBeLessThan(waits[rank]);
    });
    // The first one leaves him the time to wonder, the last ones do not
    expect(waits[0]).toBeGreaterThan(0.8);
    expect(waits[waits.length - 1]).toBeLessThan(0.25);
  });

  it('ne le fait sursauter qu’une fois l’étage sorti', () => {
    for (const at of STOREYS_OUT) {
      expect(poseAt(frames, at).y).toBeCloseTo(0);
      expect(poseAt(frames, at + 0.08).y).toBeGreaterThan(2);
    }
  });

  it('le laisse se demander d’où sort l’étage, sans se figer', () => {
    const { start, end } = beatOf('where-from');
    expect(end - start).toBeGreaterThanOrEqual(1.1);
    expect(longestFreeze(start, end)).toBeLessThanOrEqual(0.12);
    // His head goes from one side to the other
    expect(drawnPoseAt(start).head[2]).toBeGreaterThan(0.1);
    expect(drawnPoseAt(end - 0.05).head[2]).toBeLessThan(-0.1);
  });

  it('prend le visiteur à témoin, puis se penche avant l’étage suivant', () => {
    const { start, end } = beatOf('where-from');
    const isFacing = (at: number) => {
      const { turn, head } = drawnPoseAt(at);
      return Math.abs(turn + head[1]) < 0.15;
    };
    let faces = 0;
    for (let at = start; at < end; at += 1 / 60) {
      faces += isFacing(at) ? 1 / 60 : 0;
    }
    expect(faces).toBeGreaterThanOrEqual(0.25);
    expect(isFacing(end - 0.12)).toBe(false);
  });

  it('doute de tout son corps', () => {
    const doubt = beatOf('did-it-move');
    expect(longestFreeze(doubt.start, doubt.end)).toBeLessThanOrEqual(0.12);
  });

  it('lève un pied pour se tourner vers le visiteur', () => {
    const { start, holdsFrom } = beatOf('someone-is-watching');
    const halfway = drawnPoseAt((start + holdsFrom) / 2);
    expect(halfway.y).toBeGreaterThan(1);
    expect(halfway.rightLeg[0]).toBeLessThan(-0.3);
    expect(drawnPoseAt(holdsFrom).y).toBeCloseTo(0);
  });

  it('sort le premier étage pendant qu’il regarde le visiteur', () => {
    const { turn, head } = poseAt(frames, STOREYS_OUT[0]);
    expect(Math.abs(turn + head[1])).toBeLessThan(0.2);
  });

  it('allume les étages du bas vers le haut, et il les suit des yeux', () => {
    const shadesAt = (moment: number) =>
      storeys.map(({ placeAt }) => placeAt(moment)!.shade!);
    expect(Math.max(...shadesAt(ROOF_ON))).toBe(0);
    const halfway = shadesAt(ROOF_ON + 0.42);
    expect(halfway[0]).toBe(1);
    expect(halfway[halfway.length - 1]).toBe(0);
    const { holdsFrom } = beatOf('lights-up');
    expect(drawnPoseAt(holdsFrom).head[0]).toBeLessThan(
      poseAt(frames, ROOF_ON + 0.2).head[0] - 0.7,
    );
    expect(roof.placeAt(clock.at(holdsFrom).drawn)!.shade).toBe(1);
  });

  it('penche sous sa main et y reste, puis laisse un silence avant de tomber', () => {
    const { holdsFrom } = beatOf('it-holds');
    const spin = roof.placeAt(clock.at(holdsFrom).drawn)!.spin!;
    expect(spin).toBeLessThan(-0.08);
    expect(spin).toBeGreaterThan(-0.2);
    const silence = clock.screenAt(TOPPLES) - holdsFrom;
    expect(silence).toBeGreaterThanOrEqual(0.3);
    expect(silence).toBeLessThanOrEqual(0.5);
  });

  it('s’écroule pour de bon : chaque étage reste entier et en vue, jusqu’au sol', () => {
    const pieces = [...storeys, roof];
    const { end } = beatOf('flat-out');
    for (let at = clock.screenAt(TOPPLES); at < end; at += 1 / 60) {
      for (const { placeAt } of pieces) {
        expect(placeAt(clock.at(at).drawn)!.size ?? 1).toBe(1);
      }
    }
    for (const { placeAt } of pieces) {
      const [stood, lies] = [TOPPLES, CRASHED + 0.5].map((moment) =>
        placeAt(moment)!,
      );
      expect(lies.y).toBeLessThan(stood.y - 5);
      expect(lies.x).toBeGreaterThan(stood.x + 8);
    }
  });

  it('entasse la tour de bas en haut : le toit se pose en dernier', () => {
    const landings = HEAP.map(
      (rest, rank) =>
        fallOf({ rank, at: [0, SHOP_HEIGHT + rank * STOREY_HEIGHT, 0], rest })
          .lands,
    );
    expect(Math.max(...landings)).toBe(landings[landings.length - 1]);
    // What lies on another one comes after it
    expect(landings[2]).toBeGreaterThan(landings[0]);
    expect(landings[3]).toBeGreaterThan(landings[1]);
    expect(landings[4]).toBeGreaterThan(landings[2]);
  });

  it('ne saute pas quand un étage se détache', () => {
    for (const { placeAt } of [...storeys, roof]) {
      for (let at = TOPPLES; at < CRASHED; at += 1 / 60) {
        const [before, after] = [at, at + 1 / 60].map((moment) =>
          placeAt(moment)!,
        );
        expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeLessThan(
          5,
        );
      }
    }
  });

  it('garde l’élan de la tour : aucun étage ne freine d’un coup avant de toucher le sol', () => {
    const step = 1 / 60;
    const rows = [...storeys, roof];
    rows.forEach(({ placeAt }, rank) => {
      const { lands } = fallOf({
        rank,
        at: [0, SHOP_HEIGHT + rank * STOREY_HEIGHT, 0],
        rest: HEAP[rank],
      });
      const speeds: number[] = [];
      for (let at = TOPPLES; at + step < lands; at += step) {
        speeds.push((placeAt(at + step)!.x - placeAt(at)!.x) / step);
      }
      speeds.slice(1).forEach((speed, frame) => {
        // Slower than that, nobody sees it brake
        if (speeds[frame] > 30) {
          expect(speed).toBeGreaterThan((speeds[frame] * 2) / 3);
        }
      });
    });
  });

  it('couche le toit dans le sens de sa chute, sans jamais le redresser', () => {
    let lowest = 0;
    for (let at = TOPPLES; at < CRASHED; at += 1 / 60) {
      const { spin = 0 } = roof.placeAt(at)!;
      expect(spin).toBeLessThan(lowest + 0.02);
      lowest = Math.min(lowest, spin);
    }
    expect(roof.placeAt(CRASHED + 0.5)!.spin).toBeLessThan(-1.2);
  });

  it('se retient avant de tomber, et se relève sans coupe', () => {
    const { start } = beatOf('falls-too');
    expect(drawnPoseAt(start + 0.08).lean).toBeGreaterThan(
      drawnPoseAt(start - 0.05).lean + 0.05,
    );
    const { start: claps } = beatOf('nothing-happened');
    for (let at = claps; at < claps + 0.4; at += 1 / 60) {
      const turned = drawnPoseAt(at + 1 / 60).lean - drawnPoseAt(at).lean;
      expect(Math.abs(turned)).toBeLessThan(0.2);
    }
  });

  it('la laisse appuyée sur le vide, un petit délai, puis tombe à son tour', () => {
    const gone = clock.screenAt(CRASHED);
    const { end } = beatOf('looks-at-us');
    expect(end - gone).toBeGreaterThanOrEqual(0.6);
    expect(end - gone).toBeLessThanOrEqual(1.3);
    for (let at = clock.screenAt(CRASHES); at < end; at += 1 / 60) {
      expect(drawnPoseAt(at).lean).toBeLessThan(-0.3);
      expect(drawnPoseAt(at).x).toBeCloseTo(-9);
    }
    const { turn, head } = drawnPoseAt(end - 0.1);
    expect(Math.abs(turn + head[1])).toBeLessThan(0.2);
    expect(poseAt(frames, FLAT).lean).toBeLessThan(-1.4);
  });

  it('ferme le livre une fois tout rangé, puis rit', () => {
    for (const { placeAt } of [...storeys, roof]) {
      expect(placeAt(SHUT - 0.02)!.size).toBeCloseTo(0);
    }
    const laughs = bursts.filter(({ kind }) => kind === 'laugh');
    expect(laughs.length).toBeGreaterThanOrEqual(3);
    for (const { at } of laughs) {
      expect(at).toBeGreaterThan(LAUGHS);
    }
  });

  it('ne glisse jamais sur ses pieds : il fait un pas, ou il saute', () => {
    let slid = 0;
    for (let at = 0; at < clock.screenAt(SHUT); at += 1 / 60) {
      const [before, after] = [at, at + 1 / 60].map(drawnPoseAt);
      if (before.y < 0.05 && after.y < 0.05) {
        slid += Math.abs(after.x - before.x);
      }
    }
    expect(slid).toBeLessThan(1);
  });
});
