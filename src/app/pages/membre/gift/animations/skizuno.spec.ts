import { CanvasTexture, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import type {
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import { itHoldsItsKeyPoses } from '../../../../../testing/story-rules';
import { StoryClock } from '../../../../characters/animation/story-clock';
import { ARRIVES, DENIED, PRESENTS, STEP, STORY, WALKS } from './skizuno';
import {
  afloat,
  BOAT_GOES,
  CATCH,
  DANIEL,
  heldBy,
  HIDES,
  PIERRICK,
  TOAST,
} from './skizuno-guests';
import { GLASS } from './skizuno-props';

const { frames, props = [], seconds: drawnSeconds, timing } = STORY.animation;
const clock = new StoryClock(drawnSeconds, timing);
const beatOf = (name: string) =>
  clock.beats.find((beat) => beat.name === name)!;
const glasses = props.filter(({ model, on }) => model === GLASS && !on);

const HALF_A_GLASS = 2;
/** In pixels of a skin from one image to the next: less than that looks still. */
const SEEN = 0.06;
const LONGEST_FREEZE = 0.4;

/** The top of his head and his two hands, on the stage. */
function headAndHandsAt(moment: number, body: CharacterBody): Vector3[] {
  body.take(poseAt(frames, moment));
  body.root.updateMatrixWorld(true);
  const { head, 'right-hand': right, 'left-hand': left } = body.holders;
  return [
    head.localToWorld(new Vector3(0, 8, 0)),
    right.localToWorld(new Vector3()),
    left.localToWorld(new Vector3()),
  ];
}

/** Where the three glasses really are on the stage, always in the same order: the one in his hand follows his body. */
function glassesAt(moment: number, body: CharacterBody): PropPlace[] {
  body.take(poseAt(frames, moment));
  body.root.updateMatrixWorld(true);
  const onStage = ({ on, placeAt }: PropTrack) => {
    const place = placeAt(moment);
    if (!place || !on) {
      return place;
    }
    const { x, y, z } = body.holders[on].localToWorld(
      new Vector3(place.x, place.y, place.z),
    );
    return { ...place, x, y, z };
  };
  return props
    .filter(({ model }) => model === GLASS)
    .map(onStage)
    .filter((place) => place !== null);
}

const distance = (from: PropPlace, to: PropPlace) =>
  Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z);

describe('L’apéro de Pierrick et Daniel', () => {
  itHoldsItsKeyPoses(STORY, ['presents', 'caught', 'has-an-idea']);

  it('le surprend d’un coup, puis le laisse chercher une issue', () => {
    const { start, holdsFrom } = beatOf('caught');
    expect(holdsFrom - start).toBeLessThan(0.2);
    const thinking = beatOf('gets-rid-of-it').start - holdsFrom;
    expect(thinking).toBeGreaterThan(1.8);
    expect(thinking).toBeLessThan(3.4);
  });

  it('demande deux fois du menton à ses invités', () => {
    const { from, until } = beatOf('asks-them');
    const isChinUp = Array.from(
      { length: Math.round((until - from) * 60) },
      (_, image) => poseAt(frames, from + image / 60).head[0] < -0.1,
    );
    const nods = isChinUp.filter((up, rank) => up && !isChinUp[rank - 1]);
    expect(nods).toHaveLength(2);
  });

  it('ne se fige jamais hors d’une tenue voulue', () => {
    const body = new CharacterBody(new CanvasTexture(), 'classic');
    let still = 0;
    let before: Vector3[] | null = null;
    for (let image = 0; image < clock.seconds * 60; image++) {
      const { drawn, beat } = clock.at(image / 60);
      const now = headAndHandsAt(drawn, body);
      const moved = Math.max(
        ...now.map((point, rank) => point.distanceTo(before?.[rank] ?? point)),
      );
      const isHeld = image / 60 >= beat.holdsFrom && beat.end > beat.holdsFrom;
      still = isHeld || moved >= SEEN ? 0 : still + 1;
      expect(still / 60, `${beat.name}, ${drawn.toFixed(2)} s`).toBeLessThan(
        LONGEST_FREEZE,
      );
      before = now;
    }
  });

  it('les laisse trinquer dans son dos avant qu’il se retourne, puis se tait avant de hausser les épaules', () => {
    expect(clock.screenAt(DENIED) - clock.screenAt(TOAST)).toBeGreaterThan(
      0.15,
    );
    const { start, end } = beatOf('silence');
    expect(end - start).toBeGreaterThanOrEqual(0.3);
    expect(end - start).toBeLessThanOrEqual(0.7);
  });

  it('lance son verre d’une seule courbe : il monte, puis il tombe', () => {
    const [, , { placeAt }] = glasses;
    const images = Math.floor((CATCH - HIDES) * 60);
    // Without the swell, which is not his doing
    const heights = Array.from(
      { length: images },
      (_, image) => placeAt(HIDES + image / 60, 0)!.y,
    );
    const climbs = heights
      .slice(1)
      .map((height, rank) => height - heights[rank]);
    climbs
      .slice(1)
      .forEach((climb, rank) => expect(climb).toBeLessThan(climbs[rank]));
  });

  it('flâne sans que le pied posé glisse', () => {
    const [left, right] = [2, -2].map((hip) => (seconds: number) => {
      const { x, turn, leftLeg, rightLeg } = poseAt(frames, seconds);
      const [forward, sideways] = hip > 0 ? leftLeg : rightLeg;
      const ahead = -12 * Math.cos(sideways) * Math.sin(forward);
      return (
        x +
        (hip + 12 * Math.sin(sideways)) * Math.cos(turn) +
        ahead * Math.sin(turn)
      );
    });
    for (let step = 0; step < 3; step++) {
      const planted = step % 2 === 0 ? left : right;
      const from = WALKS + step * STEP;
      for (let image = 1; image < STEP * 60; image++) {
        const slid = planted(from + image / 60) - planted(from);
        expect(Math.abs(slid)).toBeLessThan(0.5);
      }
    }
  });

  it('finit au milieu, au repos, sans que rien le tire en arrière', () => {
    const last = poseAt(frames, drawnSeconds);
    expect(last.x).toBeCloseTo(0);
    expect(last.z).toBeCloseTo(0);
    for (let at = WALKS; at < ARRIVES; at += 1 / 60) {
      const now = poseAt(frames, at).x;
      expect(poseAt(frames, at + 1 / 60).x).toBeGreaterThanOrEqual(now - 0.01);
    }
  });

  it('laisse la preuve dans les mains des invités : deux verres pour Daniel', () => {
    const moment = CATCH + 0.3;
    const hands = [
      heldBy(PIERRICK, moment),
      heldBy(DANIEL, moment),
      heldBy(DANIEL, moment, -1),
    ].map((place) => afloat(place, moment));
    expect(glasses).toHaveLength(hands.length);
    glasses.forEach(({ placeAt }, rank) => {
      const place = placeAt(moment) as PropPlace;
      expect(distance(place, hands[rank])).toBeCloseTo(0);
    });
  });

  it('ne fait jamais sauter un verre, même quand il quitte le plateau ou la main', () => {
    const body = new CharacterBody(new CanvasTexture(), 'classic');
    // Too short for any gesture: what moves in it has jumped
    const instant = 1 / 1000;
    let before = glassesAt(PRESENTS, body);
    for (let at = PRESENTS; at < BOAT_GOES; at += instant) {
      const now = glassesAt(at, body);
      expect(now).toHaveLength(3);
      now.forEach((glass, rank) => {
        const jump = distance(before[rank], glass);
        expect(jump, `à ${at.toFixed(3)} s`).toBeLessThan(HALF_A_GLASS);
      });
      before = now;
    }
  });
});
