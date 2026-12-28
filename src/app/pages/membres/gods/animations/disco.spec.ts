import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import type { CharacterStory } from '../../../../characters/animation/story';
import { DANCES, DISCO } from './disco';
import { DANCE_FLOOR, DANCING_PIGMAN } from './disco-props';

const STORY: CharacterStory = { animation: DISCO, aura: 'note' };
const { frames, props = [], bursts = [], seconds, timing } = DISCO;
const clock = new StoryClock(seconds, timing);
const beatOf = (name: string) =>
  clock.beats.find((beat) => beat.name === name)!;
const trackOf = (wanted: unknown) =>
  props.find(({ model }) => model === wanted)!;
const pigmanAt = (onScreen: number) =>
  trackOf(DANCING_PIGMAN).placeAt(clock.at(onScreen).drawn, onScreen)!;

describe('Le « disco pigman » de mathemathique', () => {
  itHoldsItsKeyPoses(STORY, [
    'leans-over',
    'wonders',
    'tilts-the-other-way',
    'asks',
    'taps-his-chin',
    'here-he-goes',
    'strikes-the-pose',
    'it-still-turns',
    'shrugs',
  ]);

  it('sursaute après avoir vu le cochon-zombie, et retombe avant de tenir la pose', () => {
    const { holdsFrom, end, until } = beatOf('starts-back');
    const images = Array.from({ length: 19 }, (_unused, image) => image / 60);
    const poseOn = (onScreen: number) =>
      poseAt(frames, clock.at(onScreen).drawn);
    const isStill = (onScreen: number) => poseOn(onScreen).lean === 0;
    const moves = images.find((onScreen) => !isStill(onScreen))!;
    expect(pigmanAt(moves).size).toBeGreaterThan(0.95);
    const highest = Math.max(...images.map((onScreen) => poseOn(onScreen).y));
    expect(highest).toBeGreaterThan(1.5);
    expect(poseAt(frames, until).y).toBeLessThan(1);
    expect(holdsFrom).toBeLessThan(0.3);
    expect(end - holdsFrom).toBeGreaterThan(0.1);
  });

  it('relève la tête quand l’idée lui vient, avant de la hocher', () => {
    const studies = poseAt(frames, beatOf('studies-it').until);
    const gets = poseAt(frames, beatOf('taps-his-chin').until);
    expect(gets.head[0]).toBeLessThan(studies.head[0] - 0.15);
    expect(gets.bend).toBeLessThan(studies.bend - 0.1);
  });

  it('n’allume la piste qu’une fois l’idée venue, après un silence', () => {
    expect(trackOf(DANCE_FLOOR).placeAt(DANCES)?.size).toBeCloseTo(0);
    expect(trackOf(DANCE_FLOOR).placeAt(DANCES + 0.15)?.size).toBeCloseTo(1);
    const { start, end, from, until } = beatOf('here-he-goes');
    expect(end - start).toBeGreaterThan(0.45);
    expect(
      bursts.every(({ at, until: last = at }) => last <= from || at > until),
    ).toBe(true);
  });

  it('le laisse réfléchir, puis hocher la tête, avant de danser', () => {
    const thinks = beatOf('nods-along').start - beatOf('wonders').start;
    expect(thinks).toBeGreaterThan(2.5);
    expect(beatOf('dances').start).toBeGreaterThan(thinks + 1.5);
  });

  it('garde la danse à la vitesse de sa musique', () => {
    for (const name of ['nods-along', 'dances', 'spins']) {
      const { start, holdsFrom, end, from, until } = beatOf(name);
      expect(holdsFrom - start).toBeCloseTo(until - from);
      expect(end).toBeCloseTo(holdsFrom);
    }
  });

  it('fait tourner le cochon-zombie sans jamais s’arrêter, même quand lui s’arrête', () => {
    for (let image = 1; image < clock.seconds * 60; image++) {
      expect(pigmanAt(image / 60).turn).toBeGreaterThan(
        pigmanAt((image - 1) / 60).turn!,
      );
    }
  });

  it('pose le cochon-zombie au sol à chaque tenue', () => {
    const held = clock.beats.filter(({ holdsFrom, end }) => end > holdsFrom);
    for (const { holdsFrom } of held) {
      const { y } = pigmanAt(holdsFrom);
      expect(Math.min(Math.abs(y), Math.abs(y - 1))).toBeLessThan(0.01);
    }
  });

  it('regarde le cochon-zombie qui tourne encore, puis le visiteur', () => {
    const [pose, look, shrug] = [
      'strikes-the-pose',
      'it-still-turns',
      'shrugs',
    ].map((name) => poseAt(frames, beatOf(name).until).head[1]);
    expect(pose).toBeLessThan(-0.4);
    expect(look).toBeGreaterThan(0.5);
    expect(Math.abs(shrug)).toBeLessThan(0.1);
  });
});
