import { poseAt } from '../../../../characters/animation/keyframes';
import {
  cast,
  placeAt,
  seededRandom,
} from '../../../../characters/animation/particles';
import { StoryClock } from '../../../../characters/animation/story-clock';
import {
  itHoldsItsKeyPoses,
  itLeavesTimeToRead,
} from '../../../../../testing/story-rules';
import {
  ANSWERS_AGAIN,
  CRASH,
  FIRST_POP,
  FOUNTAIN,
  HEAP_TOP,
  LAST_DOT,
  STORY,
} from './bidougame';
import { PANEL } from './bidougame-props';

const {
  frames,
  props = [],
  bursts = [],
  seconds: drawnSeconds,
  timing,
} = STORY.animation;
const clock = new StoryClock(drawnSeconds, timing);
const beatOf = (name: string) => clock.beats.find((one) => one.name === name)!;
/** From the feet to the hips. */
const LEGS = 12;
const HIP = 2;

/** How far to the right of the screen a foot is, in pixels of a skin. */
function footAt(leg: 'rightLeg' | 'leftLeg', drawn: number): number {
  const { x, turn, [leg]: angles } = poseAt(frames, drawn);
  const [forward, sideways] = angles;
  const aside = (leg === 'leftLeg' ? HIP : -HIP) + LEGS * Math.sin(sideways);
  const ahead = -LEGS * Math.cos(sideways) * Math.sin(forward);
  return x + aside * Math.cos(turn) + ahead * Math.sin(turn);
}

/** How far it goes between two moments of the drawing. */
function slideOf(leg: 'rightLeg' | 'leftLeg', from: number, until: number) {
  const places = Array.from({ length: 61 }, (_unused, rank) =>
    footAt(leg, from + ((until - from) * rank) / 60),
  );
  return Math.max(...places) - Math.min(...places);
}
const START = CRASH + 0.01;
const END = ANSWERS_AGAIN - 0.01;

describe('Le plantage de Bidougame_', () => {
  it('fige la scène en plein saut', () => {
    expect(poseAt(frames, START)).toEqual(poseAt(frames, END));
    expect(poseAt(frames, START).y).toBeGreaterThan(10);
  });

  it('fige tout ce qui vole : seuls le panneau et ses trois points s’allument', () => {
    const moving = props.filter(({ placeAt: at }) => {
      return JSON.stringify(at(START)) !== JSON.stringify(at(END));
    });
    expect(moving).toHaveLength(4);
    expect(moving.every(({ placeAt: at }) => at(START) === null)).toBe(true);
  });

  it('ne laisse aucune particule en l’air : elles, rien ne les arrête', () => {
    const particles = cast(bursts, seededRandom(1));
    for (const seconds of [START, END]) {
      expect(particles.filter((one) => placeAt(one, seconds))).toEqual([]);
    }
  });

  it('puis tout repart : la chute finit assise dans le wagonnet, sur le tas', () => {
    const seated = ANSWERS_AGAIN + 0.5;
    const { x, y, rightLeg, leftLeg } = poseAt(frames, seated);
    const minecart = props[0].placeAt(seated)!;
    expect(minecart.x).toBeCloseTo(x);
    expect(minecart.y).toBeCloseTo(HEAP_TOP);
    // The feet are lower than the bottom of the minecart, the legs hidden in it
    expect(y).toBeLessThan(minecart.y);
    expect(y + LEGS).toBeGreaterThan(minecart.y);
    expect([rightLeg, leftLeg]).toEqual([
      [0, 0],
      [0, 0],
    ]);
  });

  itLeavesTimeToRead(STORY, {
    text: '...',
    from: LAST_DOT,
    until: ANSWERS_AGAIN,
  });
  itHoldsItsKeyPoses(STORY, [
    'what-was-that',
    'was-it-you',
    'looks-closer',
    'is-it-over',
    'deadpan',
    'triumph',
  ]);

  it('ne tient jamais un rail en l’air avant le plantage : il le trahirait', () => {
    const held = clock.beats.filter(
      ({ end, holdsFrom, until }) => end > holdsFrom && until < CRASH,
    );
    expect(held.length).toBeGreaterThan(0);
    for (const { until } of held) {
      const moving = props.filter(
        ({ placeAt: at }) =>
          JSON.stringify(at(until)) !== JSON.stringify(at(until + 0.01)),
      );
      expect(moving).toEqual([]);
    }
  });

  it('va voir d’un vrai pas, puis hésite avant le second', () => {
    const first = beatOf('goes-to-see');
    const second = beatOf('one-more-step');
    for (const { start, holdsFrom } of [first, second]) {
      expect(holdsFrom - start).toBeGreaterThanOrEqual(0.45);
    }
    expect(first.end - first.holdsFrom).toBeGreaterThanOrEqual(0.1);
    const from = poseAt(frames, first.from).x;
    const to = poseAt(frames, second.until).x;
    expect(from - to).toBeGreaterThan(6);
    expect(poseAt(frames, FOUNTAIN - 0.02).x).toBeCloseTo(to);
  });

  it('ne fait pas glisser un pied posé, du demi-tour au second pas', () => {
    const { from } = beatOf('turns-to-it');
    const firstStep = beatOf('goes-to-see');
    const secondStep = beatOf('one-more-step');
    // The left foot carries her until the first step is done, then the right one
    expect(slideOf('leftLeg', from, firstStep.until)).toBeLessThan(0.3);
    expect(slideOf('rightLeg', from, firstStep.from)).toBeLessThan(0.3);
    expect(slideOf('rightLeg', secondStep.from, secondStep.until)).toBeLessThan(
      0.3,
    );
  });

  it('rit vite : une fête ne se ralentit pas', () => {
    const { start, holdsFrom, from, until } = beatOf('laughs');
    const swings = frames.filter(({ at }) => at > from && at <= until).length;
    expect((holdsFrom - start) / swings).toBeLessThanOrEqual(0.12);
  });

  it('a le temps de chercher d’où vient le rail, avant que le wagonnet recommence', () => {
    const wondering = beatOf('was-it-you').end - beatOf('what-was-that').start;
    expect(wondering).toBeGreaterThan(1.5);
    // Two looks at the sky, one on each side, that are laid there
    const { start, end } = beatOf('from-the-sky');
    const looks = Array.from(
      { length: Math.floor((end - start) * 60) },
      (_unused, image) => clock.at(start + image / 60).drawn,
    ).map((drawn) => poseAt(frames, drawn).head);
    const lookingUp = looks.filter(([nod]) => nod < -0.45);
    for (const side of [1, -1]) {
      const images = lookingUp.filter(([, turn]) => turn * side > 0.3).length;
      expect(images / 60).toBeGreaterThanOrEqual(0.28);
    }
  });

  it('se tait avant de jaillir, puis la jette en arrière d’un coup', () => {
    const { holdsFrom, end } = beatOf('looks-closer');
    expect(end - holdsFrom).toBeLessThanOrEqual(0.5);
    const bendAt = (seconds: number) =>
      poseAt(frames, clock.at(seconds).drawn).bend;
    expect(bendAt(end)).toBeGreaterThan(0.6);
    expect(bendAt(end + 0.1)).toBeLessThan(0);
  });

  it('fige tout avant de dire pourquoi', () => {
    const panel = props.find(({ model }) => model === PANEL)!;
    expect(panel.placeAt(CRASH + 0.15)).toBeNull();
    expect(panel.placeAt(CRASH + 0.25)).not.toBeNull();
  });

  it('montre l’idée tôt : le premier rail sort avant deux secondes et demie', () => {
    expect(clock.screenAt(FIRST_POP)).toBeLessThan(2.5);
  });
});
