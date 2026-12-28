import { CAPE_AT_REST, capeBends, CapeState, moveCape } from './cape-motion';
import { GESTURE_EVERY, gestureAt, GESTURES, idlePose } from './idle';
import { alternate, poseAt, progress } from './keyframes';
import { cast, placeAt, seededRandom } from './particles';
import { AT_REST, blendPoses, complete, mirrored, turnBetween } from './pose';

describe('Les images clés', () => {
  const frames = [
    { at: 0, pose: {} },
    { at: 1, pose: { y: 10, rightArm: [-2, 0] as const } },
    { at: 2, pose: { turn: 4 * Math.PI }, ease: 'linear' as const },
  ];

  it('mêlent deux poses, et ce qu’une pose ne dit pas revient au repos', () => {
    expect(poseAt(frames, 0.5).y).toBeCloseTo(5);
    expect(poseAt(frames, 1).rightArm).toEqual([-2, 0]);
    expect(poseAt(frames, 1.5).y).toBeCloseTo(5);
    expect(poseAt(frames, 1.5).turn).toBeCloseTo(2 * Math.PI);
  });

  it('tiennent la première pose avant, et la dernière après', () => {
    expect(poseAt(frames, -1)).toEqual(AT_REST);
    expect(poseAt(frames, 9).turn).toBe(4 * Math.PI);
    expect(poseAt([], 1)).toEqual(AT_REST);
  });

  it('arrivent toujours où elles vont', () => {
    for (const ease of ['smooth', 'snap', 'drop', 'linear'] as const) {
      expect(progress(1, 1, 2, ease)).toBeCloseTo(0);
      expect(progress(2, 1, 2, ease)).toBeCloseTo(1);
    }
    expect(progress(1.7, 1, 2, 'snap')).toBeGreaterThan(1);
  });

  it('alternent des poses', () => {
    const steps = alternate([{ y: 1 }, { y: 2 }], {
      from: 1,
      step: 0.5,
      count: 3,
    });
    expect(steps.map(({ at, pose }) => [at, pose.y])).toEqual([
      [1, 1],
      [1.5, 2],
      [2, 1],
    ]);
  });
});

describe('Les poses', () => {
  it('ont un reflet', () => {
    const pose = complete({
      rightArm: [-1, -0.5],
      head: [0.1, 0.2, 0.3],
      turn: 1,
      x: 3,
    });
    expect(mirrored(pose).leftArm).toEqual([-1, 0.5]);
    expect(mirrored(pose).head).toEqual([0.1, -0.2, -0.3]);
    expect(mirrored(mirrored(pose))).toEqual(pose);
  });

  it('ne défont pas un tour complet pour revenir au repos', () => {
    const idle = { ...AT_REST, turn: -0.4 };
    const spun = { ...AT_REST, turn: 4 * Math.PI };
    expect(blendPoses(idle, spun, 0.5).turn).toBeCloseTo(-0.2);
    expect(turnBetween(3, -3)).toBeCloseTo(2 * Math.PI - 6);
  });
});

describe('Le repos', () => {
  const stance = (rank: number, hasCape = false) => ({
    rank,
    facing: -0.4,
    hasCape,
  });
  const gaze = { right: 0, down: 0 };

  it.each([1, 2, 3, 6, 7, 10])(
    'à %i dieux, ne fait bouger qu’un dieu à la fois, et chacun à son tour',
    (count) => {
      const ranks = Array.from(
        { length: count },
        (_, turn) => gestureAt((turn + 1.1) * GESTURE_EVERY, count)?.rank,
      );
      expect(new Set(ranks).size).toBe(count);
      expect(gestureAt(0.5, count)).toBeNull();
    },
  );

  it('décale leurs respirations', () => {
    const [first, second] = [0, 1].map((rank) =>
      idlePose(3, stance(rank), gaze, null),
    );
    expect(first.bend).not.toBeCloseTo(second.bend, 3);
  });

  it('ne tord pas le cou', () => {
    const { head } = idlePose(3, stance(0), { right: 3, down: 3 }, null);
    expect(Math.abs(head[1])).toBeLessThan(1.1);
    expect(Math.abs(head[0])).toBeLessThan(0.6);
  });

  it('commence et finit chaque geste sans à-coup', () => {
    for (let turn = 1; turn <= GESTURES.length * 3; turn++) {
      const still = idlePose(5, stance(0, true), gaze, null);
      const start = idlePose(5, stance(0, true), gaze, {
        rank: 0,
        turn,
        since: 0,
      });
      expect(start).toEqual(still);
    }
  });
});

describe('La cape', () => {
  const STILL = { forward: 0, up: 0, turning: 0, legBack: 0 };

  function after(seconds: number, motion: Partial<typeof STILL>): CapeState {
    let state = CAPE_AT_REST;
    for (let image = 0; image < seconds * 60; image++) {
      state = moveCape(state, { ...STILL, ...motion }, 1 / 60);
    }
    return state;
  }

  it('se soulève quand il court, tourne ou tombe', () => {
    for (const motion of [{ forward: 60 }, { turning: 8 }, { up: -60 }]) {
      expect(after(1, motion).lift).toBeGreaterThan(CAPE_AT_REST.lift + 0.3);
    }
  });

  it('retombe, puis se calme', () => {
    let state = after(1, { turning: 14 });
    for (let image = 0; image < 180; image++) {
      state = moveCape(state, STILL, 1 / 60);
    }
    expect(state.lift).toBeCloseTo(CAPE_AT_REST.lift, 2);
  });

  it('n’explose pas et ne traverse pas les jambes, même sur une image très lente', () => {
    let state = CAPE_AT_REST;
    for (const turning of [900, -900, 0, 500, 0, 0]) {
      state = moveCape(state, { ...STILL, turning, up: 400 }, 5);
      expect(state.lift).toBeGreaterThanOrEqual(0.08);
      expect(state.lift).toBeLessThanOrEqual(1.9);
      expect(Math.abs(state.sway)).toBeLessThanOrEqual(0.45);
      expect(capeBends(state, 1, 0)[0]).toBeGreaterThan(0);
    }
  });

  it('ondule au repos', () => {
    expect(capeBends(CAPE_AT_REST, 0, 0)).not.toEqual(
      capeBends(CAPE_AT_REST, 0.3, 0),
    );
  });
});

describe('Les particules', () => {
  const particles = cast(
    [{ at: 1, until: 2, kind: 'gold', count: 30, from: [0, 5, 0] }],
    seededRandom(3),
  );

  it('ne se voient que pendant leur vie', () => {
    expect(particles).toHaveLength(30);
    for (const particle of particles) {
      const { start, life } = particle;
      expect(start).toBeGreaterThanOrEqual(1);
      expect(start).toBeLessThanOrEqual(2);
      expect(placeAt(particle, start - 0.01)).toBeNull();
      expect(placeAt(particle, start + life + 0.001)).toBeNull();
      expect(placeAt(particle, start)?.size).toBe(particle.size);
      expect(placeAt(particle, start + life * 0.95)?.size).toBeLessThan(
        particle.size,
      );
    }
  });

  it('sont les mêmes pour la même graine', () => {
    const again = cast(
      [{ at: 1, until: 2, kind: 'gold', count: 30, from: [0, 5, 0] }],
      seededRandom(3),
    );
    expect(again).toEqual(particles);
  });
});
