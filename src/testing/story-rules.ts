import { Euler, Vector3 } from 'three';
import { poseAt } from '../app/characters/animation/keyframes';
import { cast, seededRandom } from '../app/characters/animation/particles';
import { AT_REST, Pose } from '../app/characters/animation/pose';
import { StoryClock } from '../app/characters/animation/story-clock';
import type {
  CharacterStory,
  PropPlace,
  PropTrack,
} from '../app/characters/animation/story';

/** What the canvas has above a head, in pixels of a skin (god-row.component.scss). */
const ROOM_ABOVE = 19;
/** What the banner of a player always has on his right (member-banner.component.scss). */
const ROOM_ON_THE_RIGHT = 45;

/** The eye first finds a text, then reads it: 20 signs per second, without hurrying. */
const FINDING = 0.4;
const SIGNS_PER_SECOND = 20;
/** 5 images at 60 Hz: what is not longer is not seen. */
const SHORTEST = 5 / 60;
/** Less than that, a pose goes by instead of being held. */
const SHORTEST_KEY_POSE = 0.25;
/** The visitor points at him: something must happen before he wonders. */
const LATEST_ANSWER = 0.3;

const readingTime = (text: string) => FINDING + text.length / SIGNS_PER_SECOND;

const clockOf = ({ animation: { seconds, timing } }: CharacterStory) =>
  new StoryClock(seconds, timing);

const numbersOf = (pose: Pose) => Object.values(pose).flat() as number[];

/** What every animation must respect, whoever plays it. */
export function itFollowsTheRules(story: CharacterStory) {
  const { animation, aura } = story;
  const clock = clockOf(story);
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

  it('répond tout de suite au visiteur', () => {
    expect(clock.screenAt(frames[1].at)).toBeLessThanOrEqual(LATEST_ANSWER);
  });

  it('laisse le temps de lire son étiquette', () => {
    expect(clock.seconds).toBeGreaterThanOrEqual(readingTime(caption));
  });

  it('a des temps forts qui se suivent, et que l’œil peut voir', () => {
    const { beats = [], tempo = 1 } = animation.timing ?? {};
    expect(tempo).toBeGreaterThan(0);
    expect(new Set(beats.map(({ name }) => name)).size).toBe(beats.length);
    for (const { from, until, start, holdsFrom } of clock.beats) {
      expect(until).toBeGreaterThan(from);
      expect(until).toBeLessThanOrEqual(seconds);
      expect(holdsFrom - start).toBeGreaterThan(SHORTEST);
    }
    for (const { hold } of beats.filter((beat) => beat.hold !== undefined)) {
      expect(hold! * tempo).toBeGreaterThan(SHORTEST);
    }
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

/** Something is written in the scene between two seconds of the drawing: on the screen, one has the time to read it. */
export function itLeavesTimeToRead(
  story: CharacterStory,
  { text, from, until }: { text: string; from: number; until: number },
) {
  it(`laisse le temps de lire « ${text} »`, () => {
    const clock = clockOf(story);
    expect(clock.screenAt(until) - clock.screenAt(from)).toBeGreaterThanOrEqual(
      readingTime(text),
    );
  });
}

/** The poses that make the story: each one is the end of a beat, and stays there. */
export function itHoldsItsKeyPoses(
  story: CharacterStory,
  names: readonly string[],
) {
  it.each(names)('tient la pose : %s', (name) => {
    const beat = clockOf(story).beats.find((one) => one.name === name);
    expect(beat).toBeDefined();
    expect(beat!.end - beat!.holdsFrom).toBeGreaterThanOrEqual(
      SHORTEST_KEY_POSE,
    );
  });
}

/** What stands next to a player on his own page: a screen must never cut it. What passes by can leave. */
export function itsPropsFitInTheBanner({ animation }: CharacterStory) {
  it('garde ses accessoires dans le bandeau, à droite', () => {
    const { props = [], seconds, zoom = 1.14 } = animation;
    for (const { model, placeAt } of props.filter(({ on }) => !on)) {
      for (let image = 1; image < seconds * 60; image++) {
        const place = placeAt(image / 60);
        if (place && place.x === placeAt((image - 1) / 60)?.x) {
          expect(rightOf(model, place) * zoom).toBeLessThanOrEqual(
            ROOM_ON_THE_RIGHT,
          );
        }
      }
    }
  });
}

/** The farthest corner of its boxes, turned as on the stage. */
function rightOf(
  model: PropTrack['model'],
  { x, turn = 0, roll = 0, spin = 0, size: scale = 1 }: PropPlace,
): number {
  const angles = new Euler(roll, turn, spin, 'YXZ');
  const corners = model.flatMap(({ at, size: [width, height, depth] }) =>
    [-0.5, 0.5].flatMap((right) =>
      [0, 1].flatMap((up) =>
        [-0.5, 0.5].map((front) =>
          new Vector3(
            at[0] + right * width,
            at[1] + up * height,
            at[2] + front * depth,
          ).applyEuler(angles),
        ),
      ),
    ),
  );
  return x + scale * Math.max(...corners.map((corner) => corner.x));
}
