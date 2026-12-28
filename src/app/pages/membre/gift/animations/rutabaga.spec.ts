import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { driven, FACING, FLAT, STOP, STORY, VICTORY } from './rutabaga';
import { EYE, SPEED_LINE } from './rutabaga-props';

describe('Léon, l’escargot de Rutabaga', () => {
  itHoldsItsKeyPoses(STORY, [
    'me',
    'shows-leon',
    'so-proud',
    'sees-the-line',
    'revs-again',
    'face-to-face',
    'winners',
  ]);

  const { frames, seconds: drawnSeconds, timing, props } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const eyeAt = (seconds: number) =>
    props!.find(({ model }) => model === EYE)!.placeAt(seconds)!;

  it('va vite quand il bouge : le saut en selle, le cabrage, la retombée', () => {
    const lasting = (name: string) =>
      beatOf(name).holdsFrom - beatOf(name).start;
    expect(lasting('leaps-on')).toBeLessThan(0.4);
    expect(lasting('rears-up')).toBeLessThan(0.3);
    expect(lasting('falls-flat')).toBeLessThan(0.15);
  });

  it('laisse à la course le temps d’un escargot, sans jamais accélérer', () => {
    expect(clock.screenAt(STOP) - clock.screenAt(FLAT)).toBeGreaterThan(2.4);
    const steps = Array.from({ length: 20 }, (_unused, rank) => {
      const from = FLAT + ((STOP - FLAT) * rank) / 20;
      return driven(from + (STOP - FLAT) / 20) - driven(from);
    });
    steps.forEach((step) => expect(step).toBeCloseTo(steps[0]));
  });

  it('le cavalier s’agite sans répit pendant que Léon se traîne', () => {
    const bends = Array.from(
      { length: 60 * 2 },
      (_unused, image) => poseAt(frames, FLAT + 0.1 + image / 60).bend,
    );
    const turns = bends.filter(
      (bend, rank) =>
        rank > 0 &&
        rank < bends.length - 1 &&
        Math.sign(bend - bends[rank - 1]) !== Math.sign(bends[rank + 1] - bend),
    );
    expect(turns.length).toBeGreaterThan(20);
  });

  it('Léon prend le temps de fermer les yeux en pleine course', () => {
    const { from, until } = beatOf('bored');
    const shut = Array.from(
      { length: Math.round((until - from) * 60) },
      (_unused, image) => eyeAt(from + image / 60).shade,
    ).filter((shade) => shade === 2);
    expect(shut.length / 60).toBeGreaterThan(0.3);
  });

  it('Léon regarde d’abord le visiteur, assez longtemps pour qu’on le remarque', () => {
    const { from, until } = beatOf('bored');
    const facing = Array.from(
      { length: Math.round((until - from) * 60) },
      (_unused, image) => eyeAt(from + image / 60),
    );
    const closing = facing.findIndex(({ shade }) => shade !== 0);
    const seen = facing
      .slice(0, closing)
      .filter(({ turn }) => Math.abs(turn ?? 0) < 0.05);
    expect(seen.length / 60).toBeGreaterThan(0.3);
  });

  it('le cavalier se retourne pendant la course, et regarde derrière lui', () => {
    const facingAt = (seconds: number) => {
      const { turn, head } = poseAt(frames, seconds);
      return turn + head[1];
    };
    const { from } = beatOf('nobody-behind');
    expect(facingAt(FLAT + 0.4)).toBeGreaterThan(0.3);
    expect(facingAt(from + 0.4)).toBeLessThan(-0.9);
  });

  it('le vent tombe avant l’arrivée, et souffle même pendant une tenue', () => {
    const [wind] = props!.filter(({ model }) => model === SPEED_LINE);
    expect(wind.placeAt(STOP)).toBeNull();
    const held = beatOf('rears-up').until;
    expect(wind.placeAt(held, 5)!.x).not.toBeCloseTo(
      wind.placeAt(held, 5.1)!.x,
    );
  });

  it('à l’arrivée, il se penche pour chercher la ligne : jamais un plateau vide', () => {
    const [from, until] = [STOP, FACING].map((drawn) => clock.screenAt(drawn));
    const poses = Array.from(
      { length: Math.round((until - from) * 60) },
      (_unused, image) => poseAt(frames, clock.at(from + image / 60).drawn),
    );
    // In radians, from one image to the next: less than that is not seen
    const isStill = poses.map(({ bend, turn, head }, rank) => {
      const before = poses[Math.max(0, rank - 1)];
      return (
        Math.abs(bend - before.bend) < 0.003 &&
        Math.abs(turn + head[1] - before.turn - before.head[1]) < 0.003
      );
    });
    const longest = Math.max(
      ...isStill
        .map((still) => (still ? '1' : ' '))
        .join('')
        .split(' ')
        .map(({ length }) => length),
    );
    expect(longest / 60).toBeLessThan(0.25);
    // Towards the visitor: his face is seen, then he bends closer
    const [first, closer] = ['looks-down', 'looks-closer'].map((name) =>
      poseAt(frames, beatOf(name).until),
    );
    expect(Math.abs(first.turn + first.head[1])).toBeLessThan(1);
    expect(closer.bend - first.bend).toBeGreaterThan(0.2);
  });

  it('fête sa victoire sans ralentir', () => {
    const { start, holdsFrom } = beatOf('winners');
    expect(holdsFrom - start).toBeLessThan(0.7);
  });

  it('laisse un silence avant la fête : ils se regardent, Léon cligne', () => {
    const silence = clock.screenAt(VICTORY) - beatOf('face-to-face').holdsFrom;
    expect(silence).toBeGreaterThan(0.4);
    expect(silence).toBeLessThan(0.8);
    const { until } = beatOf('face-to-face');
    // Towards the rider, on the left of the screen
    expect(eyeAt(until).turn).toBeLessThan(-0.5);
    expect(eyeAt(until + 0.12).shade).toBe(2);
    expect(eyeAt(VICTORY).turn).toBeCloseTo(0);
  });
});
