import { CanvasTexture, Vector3 } from 'three';
import { poseAt } from '../../../../characters/animation/keyframes';
import type {
  PropPlace,
  PropTrack,
} from '../../../../characters/animation/story';
import { CharacterBody } from '../../../../characters/stage/body/character-body';
import { STORY } from './skizuno';
import { BOAT_GOES, CATCH, DANIEL, heldBy, PIERRICK } from './skizuno-guests';
import { GLASS } from './skizuno-props';

const { frames, props = [] } = STORY.animation;
const glasses = props.filter(({ model, on }) => model === GLASS && !on);

const TRAY_IS_THERE = 0.9;
const HALF_A_GLASS = 2;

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
  it('laisse la preuve dans les mains des invités : deux verres pour Daniel', () => {
    const moment = CATCH + 0.3;
    const hands = [
      heldBy(PIERRICK, moment),
      heldBy(DANIEL, moment),
      heldBy(DANIEL, moment, -1),
    ];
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
    let before = glassesAt(TRAY_IS_THERE, body);
    for (let at = TRAY_IS_THERE; at < BOAT_GOES; at += instant) {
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
