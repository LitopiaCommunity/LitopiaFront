import { APRIL_FOOL } from './animations/april-fool';
import { DISCO } from './animations/disco';
import { FORTUNE_TELLING } from './animations/fortune-telling';
import { FROG_LAMPS } from './animations/frog-lamps';
import { GREETING } from './animations/greeting';
import { ICE_CUBES } from './animations/ice-cubes';
import { JUDGE } from './animations/judge';
import { MOUNTAIN } from './animations/mountain';
import { GodAnimation } from './god-animation';
import { godOf } from './gods';
import { poseAt } from './keyframes';
import { cast, seededRandom } from './particles';
import { AT_REST, Pose } from './pose';

const ANIMATIONS: Record<string, GodAnimation> = {
  APRIL_FOOL,
  DISCO,
  FORTUNE_TELLING,
  FROG_LAMPS,
  GREETING,
  ICE_CUBES,
  JUDGE,
  MOUNTAIN,
};
/** What the canvas has above a head, in pixels of a skin (god-row.component.scss). */
const ROOM_ABOVE = 19;

const numbersOf = (pose: Pose) => Object.values(pose).flat() as number[];

describe.each(Object.entries(ANIMATIONS))('L’animation %s', (_, animation) => {
  const { frames, seconds, props = [], bursts = [], shocks = [] } = animation;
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
});

describe('godOf', () => {
  it('reconnaît un dieu à son compte Minecraft, avec ou sans tirets', () => {
    expect(godOf('99be58a87a22424dbd4e4cf691b8cc89').animation).toBe(
      APRIL_FOOL,
    );
    expect(godOf('99BE58A8-7A22-424D-BD4E-4CF691B8CC89').animation).toBe(
      APRIL_FOOL,
    );
  });

  it('fait saluer un nouveau dieu', () => {
    expect(godOf('00000000-0000-4000-8000-000000000001').animation).toBe(
      GREETING,
    );
  });

  it('donne à chacun la sienne', () => {
    const known = [
      '3f94e55aa73a4efcad66a5d17c6e5789',
      'c7387598366a4ad0b45a16ff8ad40fbd',
      '7de7232788b64c7e9f36c35293c14a3f',
      'bac30637fc6946c1a90c3d72003fb185',
      '3d22cdc495534ec2bd742eb61f8a958d',
      '79ae3b88bf3e481984cef1c08ec70e30',
      '99be58a87a22424dbd4e4cf691b8cc89',
    ].map((uuid) => godOf(uuid).animation);
    expect(new Set([...known, GREETING]).size).toBe(8);
  });
});
