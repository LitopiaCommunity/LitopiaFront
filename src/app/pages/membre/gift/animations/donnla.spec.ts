import { poseAt } from '../../../../characters/animation/keyframes';
import { StoryClock } from '../../../../characters/animation/story-clock';
import {
  itFollowsTheRules,
  itHoldsItsKeyPoses,
  itsPropsFitInTheBanner,
} from '../../../../../testing/story-rules';
import { CARD_LANDS, CARD_LEAVES, STORY } from './donnla';
import { type BeatName, during } from './donnla-beats';
import { chasedAt, SEARCHER_X, TOWER_X } from './donnla-chase';
import { CARD, HEAD, RAPTOR_LEG, TOWER_HEIGHT } from './donnla-props';
import { FLASH, SHIP } from './donnla-ship';

describe('Donnla cherche le raptor', () => {
  itFollowsTheRules(STORY);
  itsPropsFitInTheBanner(STORY);
  itHoldsItsKeyPoses(STORY, [
    'shows-the-card',
    'looks-at-the-tower',
    'looks-at-the-tower-again',
    'turns-to-the-right',
    'reads-with-him',
    'over-one-shoulder',
    'sees-him',
    'eye-to-eye',
    'card-1',
    'raptor-1',
    'understands',
    'is-a-raptor',
    'roar-together',
  ]);

  const { frames, props, seconds: drawnSeconds, timing } = STORY.animation;
  const clock = new StoryClock(drawnSeconds, timing);
  const beatOf = (name: BeatName) =>
    clock.beats.find((one) => one.name === name)!;
  const placesOf = (model: typeof CARD) =>
    props!.filter((prop) => prop.model === model).map(({ placeAt }) => placeAt);

  /** Where his eyes go: 0 towards the visitor, positive to the right of the screen. */
  const gazeAt = (seconds: number) => {
    const { turn, head } = poseAt(frames, seconds);
    return turn + head[1];
  };
  /** From his eyes to the raptor, whatever the side. */
  const awayFromHisEyes = (seconds: number) => {
    const { x, z } = poseAt(frames, seconds);
    const { pose } = chasedAt(seconds);
    const angle = Math.atan2(pose.x - x, pose.z - z) - gazeAt(seconds);
    return Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle)));
  };
  const isDownInTheTower = (seconds: number) => {
    const { pose } = chasedAt(seconds);
    return Math.abs(pose.x - TOWER_X) < 1 && pose.y < 1 && pose.size < 0.6;
  };

  it('ne voit jamais le raptor avant la rencontre', () => {
    const until = during('tiptoes-away');
    for (let seconds = during('reads'); seconds < until; seconds += 1 / 120) {
      if (!isDownInTheTower(seconds)) {
        expect(awayFromHisEyes(seconds)).toBeGreaterThan(0.8);
      }
    }
  });

  it('tourne la tête sans jamais sauter d’un côté à l’autre', () => {
    const until = clock.screenAt(during('understands'));
    for (let image = 1; image < until * 60; image++) {
      const [before, after] = [image - 1, image].map((one) =>
        gazeAt(clock.at(one / 60).drawn),
      );
      expect(Math.abs(after - before)).toBeLessThan(0.35);
    }
  });

  it('regarde pourtant là où il était juste avant', () => {
    const tower = Math.atan2(TOWER_X - SEARCHER_X, -3);
    for (const name of [
      'looks-at-the-tower',
      'looks-at-the-tower-again',
    ] as const) {
      expect(Math.abs(gazeAt(during(name)) - tower)).toBeLessThan(0.5);
    }
    expect(gazeAt(during('turns-to-the-right'))).toBeGreaterThan(1.2);
  });

  it('tombe nez à nez avec lui', () => {
    expect(awayFromHisEyes(during('sees-him'))).toBeLessThan(0.25);
    expect(awayFromHisEyes(during('eye-to-eye'))).toBeLessThan(0.25);
    // Two silences: both freeze, then only the head of the raptor turns to him
    const held = (['sees-him', 'eye-to-eye'] as const).map((name) => {
      const { holdsFrom, end } = beatOf(name);
      return end - holdsFrom;
    });
    expect(held[0] + held[1]).toBeGreaterThanOrEqual(0.8);
    const [caught, looking] = (['sees-him', 'eye-to-eye'] as const).map(
      (name) => chasedAt(during(name)).pose,
    );
    expect(looking.turn).toBe(caught.turn);
    expect(looking.turn + looking.look).toBeGreaterThan(0.6);
  });

  it('pose ses deux pattes au sol dès que le raptor s’arrête', () => {
    const legs = placesOf(RAPTOR_LEG);
    const swings = (seconds: number) =>
      legs.map((legAt) => Math.abs(legAt(seconds)!.roll ?? 0));
    const holds = clock.beats.filter(({ end, holdsFrom }) => end > holdsFrom);
    for (const { until } of holds) {
      if (chasedAt(until).pose.stride === 0) {
        expect(Math.max(...swings(until))).toBeLessThan(0.09);
      }
    }
    // But he does run
    expect(Math.max(...swings(during('reads-again', 0.6)))).toBeGreaterThan(
      0.3,
    );
    // And he is caught with one foot in the air
    expect(Math.max(...swings(during('eye-to-eye')))).toBeGreaterThan(0.5);
  });

  it('cache le corps du raptor derrière Donnla quand il lit par-dessus son épaule', () => {
    for (const name of ['reads-with-him', 'over-one-shoulder'] as const) {
      const { x, y, z } = chasedAt(during(name)).pose;
      expect(Math.abs(x - poseAt(frames, during(name)).x)).toBeLessThan(5);
      expect(y).toBeGreaterThanOrEqual(12);
      expect(z).toBeLessThan(-5);
    }
  });

  it('compare six fois, de plus en plus vite', () => {
    const looks = [
      'card-1',
      'raptor-1',
      'card-2',
      'raptor-2',
      'card-3',
      'raptor-3',
    ] as const;
    looks.forEach((name, rank) => {
      const away = awayFromHisEyes(during(name));
      if (name.startsWith('card')) {
        expect(away).toBeGreaterThan(1);
      } else {
        expect(away).toBeLessThan(0.25);
      }
      if (rank > 1) {
        const lasting = (one: BeatName) => beatOf(one).end - beatOf(one).start;
        expect(lasting(name)).toBeLessThan(lasting(looks[rank - 2]));
      }
    });
  });

  it('garde la carte dans la main jusqu’au rayon, puis la perd', () => {
    const [cardAt] = placesOf(CARD);
    for (let seconds = 0.3; seconds < CARD_LEAVES; seconds += 0.05) {
      const { x, y } = cardAt(seconds)!;
      expect(cardAt(seconds)!.size).toBeGreaterThan(0.85);
      expect(Math.abs(x - SEARCHER_X)).toBeLessThan(18);
      expect(y).toBeGreaterThan(12);
    }
    expect(cardAt(CARD_LANDS)!.y).toBeLessThan(1);
    expect(CARD_LANDS).toBeLessThan(FLASH.from);
    expect(cardAt(during('roar-together'))).toEqual(cardAt(CARD_LANDS));
  });

  it('comprend, puis le vaisseau arrive, puis seulement il change', () => {
    const [shipAt] = placesOf(SHIP);
    // The second one is the head that he takes
    const mask = placesOf(HEAD)[1];
    expect(shipAt(during('understands') - 0.01)).toBeNull();
    expect(shipAt(during('the-ship-comes'))!.x).toBeCloseTo(SEARCHER_X);
    expect(mask(FLASH.to - 0.01)?.size).toBe(0);
    expect(mask(FLASH.to)?.size).toBeGreaterThan(1);
  });

  it('laisse le raptor aller vite : jamais plus d’une demi-seconde pour se cacher', () => {
    const down = during('looks-at-the-tower', 0.26);
    expect(isDownInTheTower(down)).toBe(true);
    expect(
      clock.screenAt(down) - beatOf('looks-at-the-tower').start,
    ).toBeLessThan(0.2);
    expect(chasedAt(during('reads')).pose.y).toBeGreaterThan(4);
    expect(TOWER_HEIGHT).toBeGreaterThan(12);
  });

  it('ne se laisse pas glisser quand il se retourne : un pied reste au sol', () => {
    for (const name of [
      'turns-to-the-right',
      'whirls-to-the-left',
      'whirls-to-the-right',
    ] as const) {
      const { rightLeg, leftLeg, y } = poseAt(frames, during(name, 0.7));
      expect(y).toBe(0);
      expect(Math.min(...[rightLeg, leftLeg].map(([a]) => Math.abs(a)))).toBe(
        0,
      );
    }
  });
});
