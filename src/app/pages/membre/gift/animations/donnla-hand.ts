import type { Pose } from '../../../../characters/animation/pose';
import type { Point } from '../../../../characters/animation/toolbox/tracks';

/** Lengths of the body, from one joint to the next (character-body.ts). */
const LEG = 12;
const SHOULDER = { aside: 5, up: 10 };
const FIST = { aside: 1, down: 9 };

/**
 * Where his left fist is: for what he holds there without following how it turns. Neither `lean` nor `size`
 * counts.
 */
export function leftHandOf(pose: Pose): Point {
  const { bend, turn, x, y, z } = pose;
  const [forward, sideways] = pose.leftArm;
  const hips =
    LEG *
    Math.max(
      ...[pose.leftLeg, pose.rightLeg].map(
        ([ahead, apart]) => Math.cos(ahead) * Math.cos(apart),
      ),
    );
  const aside =
    SHOULDER.aside +
    FIST.aside * Math.cos(sideways) +
    FIST.down * Math.sin(sideways);
  const along =
    FIST.aside * Math.sin(sideways) - FIST.down * Math.cos(sideways);
  const up = SHOULDER.up + along * Math.cos(forward);
  const front = along * Math.sin(forward);
  const ahead = up * Math.sin(bend) + front * Math.cos(bend);
  return [
    x + aside * Math.cos(turn) + ahead * Math.sin(turn),
    y + hips + up * Math.cos(bend) - front * Math.sin(bend),
    z - aside * Math.sin(turn) + ahead * Math.cos(turn),
  ];
}
