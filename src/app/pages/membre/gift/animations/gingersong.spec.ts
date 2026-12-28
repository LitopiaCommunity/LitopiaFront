import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { STORY } from './gingersong';
import { footOf, fromHead } from './gingersong-places';
import { BLACK_CAT, CREAM_HEAD, FOAM, GREY_CAT } from './gingersong-props';

describe('La Ronronnerie de GingerSong', () => {
  itHoldsItsKeyPoses(STORY, [
    'at-your-service',
    'who-is-that',
    'eye-to-eye',
    'squashed',
    'phew',
    'something-stirs',
    'did-you-see',
    'peers',
    'catpucchino',
  ]);

  const { frames, props, seconds: drawnSeconds, timing } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: string) =>
    clock.beats.find((one) => one.name === name)!;
  const lasting = (name: string) => beatOf(name).holdsFrom - beatOf(name).start;
  const poseOnScreen = (seconds: number) =>
    poseAt(frames, clock.at(seconds).drawn);
  const headMoves = (seconds: number) => {
    const [from, to] = [seconds, seconds + 1 / 60].map((at) =>
      fromHead(poseOnScreen(at), [0, 4, 0]),
    );
    return Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  };
  const track = (model: object) =>
    props!.find((one) => one.model === model && !one.on)!;

  it('va vite quand ça bouge : la pirouette, les sauts et les chocs', () => {
    expect(lasting('pirouette')).toBeLessThan(0.6);
    expect(lasting('leaps')).toBeLessThan(0.35);
    expect(lasting('thump')).toBeLessThan(0.15);
    expect(lasting('falls')).toBeLessThan(0.25);
    expect(lasting('squashed')).toBeLessThan(0.15);
    expect(lasting('pops-out')).toBeLessThan(0.2);
  });

  it('prend son élan à l’envers avant de tourner', () => {
    const { start, holdsFrom, end } = beatOf('winds-up');
    expect(poseOnScreen(holdsFrom).turn).toBeLessThan(
      poseOnScreen(start).turn - 0.3,
    );
    const firstImage = poseOnScreen(end + 1 / 60).turn - poseOnScreen(end).turn;
    expect(firstImage).toBeGreaterThan(0.1);
  });

  it('regarde le chat gris, qui la regarde', () => {
    const { until } = beatOf('eye-to-eye');
    expect(poseAt(frames, until).head[1]).toBeGreaterThan(0.6);
    const sitting = props!.find(
      ({ model, on }) => model === GREY_CAT.sitting && on === 'chest',
    )!;
    const { from } = beatOf('eye-to-eye');
    expect(sitting.placeAt(until)!.turn).toBeLessThan(-0.5);
    expect(sitting.placeAt(from)!.turn).toBeCloseTo(0);
  });

  it('se penche vers la tasse avant que le chat n’en sorte', () => {
    const { from, until } = beatOf('peers');
    expect(poseAt(frames, until).lean).toBeGreaterThan(
      poseAt(frames, from).lean + 0.05,
    );
  });

  it('prend le visiteur à témoin pendant que la mousse se soulève', () => {
    const { from, until } = beatOf('did-you-see');
    // Towards the cup, then away from it
    expect(poseAt(frames, from).head[1]).toBeLessThan(-0.5);
    expect(poseAt(frames, until).head[1]).toBeGreaterThan(0);
    const { placeAt } = track(FOAM);
    expect(placeAt(until)!.y).toBeGreaterThan(placeAt(from)!.y + 0.5);
  });

  it('laisse un silence avant la chute du chat noir, sans le montrer', () => {
    const { start, end } = beatOf('silence');
    expect(end - start).toBeGreaterThanOrEqual(0.3);
    expect(end - start).toBeLessThanOrEqual(0.5);
    const { placeAt } = track(BLACK_CAT.leaping);
    expect(placeAt(clock.at(end - 0.01).drawn)).toBeNull();
    expect(placeAt(clock.at(end + 0.01).drawn)).not.toBeNull();
  });

  it('laisse le temps de voir le chat gris se préparer, le derrière qui frétille', () => {
    const { start, end } = beatOf('eyed-by-a-cat');
    expect(end - start).toBeGreaterThanOrEqual(0.6);
    const { placeAt } = track(GREY_CAT.sitting);
    const turns = [0.02, 0.08, 0.14].map(
      (before) => placeAt(clock.at(end - before).drawn, end - before)!.turn!,
    );
    expect(Math.max(...turns) - Math.min(...turns)).toBeGreaterThan(0.1);
  });

  it('fait trembler la mousse pendant toute la tenue, chat caché', () => {
    const { holdsFrom, end, until } = beatOf('peers');
    const foam = track(FOAM);
    const spins = Array.from(
      { length: Math.floor((end - holdsFrom) * 60) },
      (_unused, image) => foam.placeAt(until, holdsFrom + image / 60)!.spin!,
    );
    expect(Math.max(...spins) - Math.min(...spins)).toBeGreaterThan(0.1);
    const { placeAt } = track(CREAM_HEAD);
    const rises = placeAt(beatOf('pops-out').until)!.y - placeAt(until)!.y;
    expect(rises).toBeGreaterThan(4);
  });

  it('saute d’un pied sur l’autre quand elle chancelle, sans glisser', () => {
    for (const name of ['tips-over', 'tips-back']) {
      const { start, holdsFrom } = beatOf(name);
      const heights = Array.from(
        { length: Math.round((holdsFrom - start) * 60) },
        (_unused, image) => poseOnScreen(start + image / 60).y,
      );
      expect(Math.max(...heights)).toBeGreaterThan(1.5);
      expect(poseOnScreen(holdsFrom).y).toBeCloseTo(0);
    }
  });

  it('se rattrape et sert d’un petit pas : aucun pied ne glisse au sol', () => {
    for (const name of ['steadies', 'phew', 'serves']) {
      const { start, end } = beatOf(name);
      for (let at = start; at < end - 1 / 60; at += 1 / 60) {
        const [before, after] = [poseOnScreen(at), poseOnScreen(at + 1 / 60)];
        for (const side of ['right', 'left'] as const) {
          const [a, b] = [footOf(before, side), footOf(after, side)];
          if (Math.max(a[1], b[1]) < 0.25) {
            expect(Math.abs(b[0] - a[0])).toBeLessThan(0.3);
          }
        }
      }
    }
  });

  it('ne reste jamais figée entre le rattrapage et le « ouf »', () => {
    const { start } = beatOf('steadies');
    const { holdsFrom } = beatOf('phew');
    let still = 0;
    let longest = 0;
    for (let at = start; at < holdsFrom; at += 1 / 60) {
      still = headMoves(at) < 0.12 ? still + 1 : 0;
      longest = Math.max(longest, still);
    }
    expect(longest).toBeLessThanOrEqual(4);
  });

  it('inspire avant de souffler', () => {
    const { start, holdsFrom } = beatOf('phew');
    const bends = Array.from(
      { length: Math.round((holdsFrom - start) * 60) },
      (_unused, image) => poseOnScreen(start + image / 60).bend,
    );
    expect(Math.min(...bends)).toBeLessThan(poseOnScreen(start).bend - 0.05);
    expect(poseOnScreen(holdsFrom).bend).toBeGreaterThan(0.1);
  });

  it('recule d’un coup quand le chat sort de la tasse', () => {
    const { start } = beatOf('pops-out');
    const fastest = Math.max(
      ...[0, 1, 2].map((image) => headMoves(start + image / 60)),
    );
    expect(fastest).toBeGreaterThan(2.5);
  });
});
