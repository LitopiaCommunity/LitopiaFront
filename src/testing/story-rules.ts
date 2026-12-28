import { poseAt } from '../app/characters/animation/keyframes';
import { cast, seededRandom } from '../app/characters/animation/particles';
import { AT_REST, Pose } from '../app/characters/animation/pose';
import type { CharacterStory } from '../app/characters/animation/story';

/** What the canvas has above a head, in pixels of a skin (god-row.component.scss). */
const ROOM_ABOVE = 19;

const numbersOf = (pose: Pose) => Object.values(pose).flat() as number[];

/** What every animation must respect, whoever plays it. */
export function itFollowsTheRules({ animation, aura }: CharacterStory) {
  const {
    caption,
    frames,
    seconds,
    props = [],
    bursts = [],
    shocks = [],
  } = animation;
  const moments = Array.from(
    { length: Math.ceil(seconds * 60) },
    (_unused, image) => image / 60,
  );

  it('part du repos, et ses images clés se suivent', () => {
    const rest = numbersOf(AT_REST);
    numbersOf(poseAt(frames, 0)).forEach((value, rank) => {
      expect(value).toBeCloseTo(rest[rank]);
    });
    frames.slice(1).forEach(({ at }, rank) => {
      expect(at).toBeGreaterThan(frames[rank].at);
    });
    expect(frames[frames.length - 1].at).toBeLessThanOrEqual(seconds);
  });

  it('est vive, sans traîner', () => {
    expect(frames[1].at).toBeLessThanOrEqual(0.3);
    expect(seconds).toBeGreaterThan(2.5);
    expect(seconds).toBeLessThan(4.6);
  });

  it('reste au-dessus du socle et dans le cadre', () => {
    for (const moment of moments) {
      const pose = poseAt(frames, moment);
      expect(numbersOf(pose).every(Number.isFinite)).toBe(true);
      expect(pose.y).toBeGreaterThan(-1);
      expect(pose.y * (animation.zoom ?? 1.14)).toBeLessThan(ROOM_ABOVE);
      expect(Math.abs(pose.x)).toBeLessThan(16);
    }
  });

  it('range ses accessoires avant la fin', () => {
    for (const { placeAt } of props) {
      for (const moment of moments) {
        const place = placeAt(moment);
        expect(
          place === null || Object.values(place).every(Number.isFinite),
        ).toBe(true);
      }
      expect(placeAt(seconds)?.size ?? 0).toBeCloseTo(0);
    }
  });

  it('lance ses particules et secoue le sol pendant qu’elle joue', () => {
    for (const { at, until = at } of bursts) {
      expect(until).toBeGreaterThanOrEqual(at);
      expect(until).toBeLessThan(seconds);
    }
    expect(shocks.every((at) => at < seconds)).toBe(true);
    expect(cast(bursts, seededRandom(1)).length).toBeLessThanOrEqual(120);
  });

  it('dit en quelques mots de quoi il s’agit', () => {
    expect(caption.length).toBeGreaterThan(5);
    expect(caption.length).toBeLessThanOrEqual(55);
    expect(caption).not.toContain("'");
  });

  it('a de quoi flotter autour de lui au repos', () => {
    const burst = { at: 0, kind: aura, count: 3, from: [0, 0, 0] as const };
    const drawings = [burst, ...bursts].flatMap((one) =>
      cast([one], seededRandom(1)).map(({ drawing }) => drawing),
    );
    for (const drawing of drawings) {
      expect(drawing.join('\n')).toMatch(/^([.1-4]{8}\n){7}[.1-4]{8}$/);
    }
  });
}
