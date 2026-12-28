import {
  type Keyframe,
  progress,
} from '../../../../characters/animation/keyframes';
import { type DrawnPose, mix } from '../../../../characters/animation/pose';

export const LEG = 12;
/** From the middle of the body to the middle of a leg. */
const HIP = 2;

export const STEPS = 4;
/** The way she looks and goes: across the screen, or else nobody would see her steps. */
export const CATWALK_TURN = 0.95;
export const END = { x: 1, z: 2 };
const LENGTH = 18.5;
export const START = {
  x: END.x - LENGTH * Math.sin(CATWALK_TURN),
  z: END.z - LENGTH * Math.cos(CATWALK_TURN),
};
/** She starts with her feet together: the first step is half as long. */
const STRIDE = LENGTH / (STEPS - 0.5);

/** How high the free leg is kicked, as models do: what makes a small step look like a big one. */
const KICK = 0.4;
/** The part of a step when the free foot is above its place: then it only comes down, it does not skate back. */
const ABOVE_ITS_PLACE = 0.7;
const KICKED = 0.64;
const SWAY = 0.15;
const SAMPLES = 12;

/** Her weight stays for a while on each foot, and goes fast from one to the other. */
const strut = (part: number) =>
  part - (0.5 * Math.sin(2 * Math.PI * part)) / (2 * Math.PI);

/**
 * One moment of the catwalk. The foot that carries her does not slide: its leg turns as much as she goes on. The other
 * one is kicked forward. Her hips and shoulders swing, and her head does not move at all: that is what is funny.
 */
export function strutting(step: number, part: number): DrawnPose {
  const going = strut(part);
  const swing = Math.sin(Math.PI * going);
  const isFirst = step === 0;
  const done = isFirst ? (going * STRIDE) / 2 : (step - 0.5 + going) * STRIDE;
  // From the hips to the foot that carries her: in front of her, then behind
  const ahead =
    (isFirst ? 0 : STRIDE / 2) - going * STRIDE * (isFirst ? 0.5 : 1);
  const carrying = -Math.asin(ahead / LEG);
  // From one place on the carpet to the next one, faster than she goes
  const flown = progress(part, 0, ABOVE_ITS_PLACE);
  const freeAhead = ahead + mix(isFirst ? 0 : -STRIDE, STRIDE, flown);
  const kick = KICK * Math.sin(Math.PI * Math.min(1, part / KICKED)) ** 2;
  const free = -Math.asin(freeAhead / LEG) - kick;
  const arms = mix(isFirst ? 0 : -1, 1, going) * 0.5;

  /** 1: she stands on her left leg, and her right one goes. */
  const side = step % 2 === 0 ? 1 : -1;
  // Half a step, half a swing: leaning more would drag her free foot on the carpet
  const lean = -SWAY * (isFirst ? 0.5 : 1) * side * swing;
  const right = side * HIP * Math.cos(CATWALK_TURN);
  const across = right + ahead * Math.sin(CATWALK_TURN);
  const lifted = LEG * (1 - Math.cos(carrying));
  return {
    x: mix(START.x, END.x, done / LENGTH),
    z: mix(START.z, END.z, done / LENGTH),
    // The sole that carries her is on the carpet
    y: -(across * Math.sin(lean) + lifted * Math.cos(lean)),
    turn: CATWALK_TURN,
    rightLeg: [side > 0 ? free : carrying, 0],
    leftLeg: [side > 0 ? carrying : free, 0],
    rightArm: [arms * side, -0.45],
    leftArm: [-arms * side, 0.45],
    bend: -0.1,
    lean,
    head: [-0.12, -0.6, lean],
  };
}

export function catwalk({
  from,
  to,
}: {
  from: number;
  to: number;
}): Keyframe[] {
  const count = STEPS * SAMPLES;
  return Array.from({ length: count }, (_, rank) => {
    const step = Math.floor(rank / SAMPLES);
    const part = (rank + 1) / SAMPLES - step;
    return {
      at: mix(from, to, (rank + 1) / count),
      pose: strutting(step, part),
      ease: 'linear',
    };
  });
}
