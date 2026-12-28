import { Keyframe, progress } from '../keyframes';
import { complete, DrawnPose, LimbAngles, mix, mixPoses } from '../pose';
import { arc } from './timing';

/** In pixels of a skin: how long a leg is, and how far each one is from the middle of the body. */
const LEG = 12;
const HIP = 2;
/** Enough of them for a planted foot to stay where it is between two keyframes. */
const IMAGES = 8;

export interface Footfall {
  /** Where the foot lands, to the right of the screen. */
  x: number;
  /** How he holds the rest of his body by then. */
  pose: DrawnPose;
}

/**
 * A slow walk that one has the time to watch: the foot on the ground never slides, the legs follow from the distance.
 * Both feet start together on the first footfall; two footfalls at the same place bring them together again. The right
 * foot goes first, unless it says otherwise.
 */
export function plantedWalk(
  footfalls: readonly Footfall[],
  {
    from,
    step,
    first = 'right',
  }: { from: number; step: number; first?: 'left' | 'right' },
): Keyframe[] {
  const placeOf = (rank: number) => footfalls[Math.max(0, rank)].x;
  return footfalls.slice(1).flatMap(({ pose }, before) => {
    const lands = placeOf(before + 1);
    const planted = placeOf(before);
    const lifted = placeOf(before - 1);
    return images((part) => {
      const x = mix(
        (lifted + planted) / 2,
        (planted + lands) / 2,
        // Each step is laid down: he is a little slower when he changes foot
        mix(part, progress(part, 0, 1), 0.5),
      );
      const held = mixPoses(
        complete(footfalls[before].pose),
        complete(pose),
        progress(part, 0, 1),
      );
      const moving = mix(lifted, lands, progress(part, 0.05, 0.85));
      const legs = [
        legTowards(planted - x, held.turn),
        legTowards(moving - x, held.turn),
      ];
      const [leftLeg, rightLeg] =
        (before % 2 === 0) === (first === 'right') ? legs : legs.reverse();
      return {
        at: from + (before + part) * step,
        pose: { ...held, x, leftLeg, rightLeg },
        ease: 'linear',
      };
    });
  });
}

/** He turns round on one foot, then on the other: he comes back to the same depth. */
export function pivot(
  start: DrawnPose,
  end: DrawnPose,
  { from, to }: { from: number; to: number },
): Keyframe[] {
  const { x = 0, turn: first = 0 } = start;
  const { turn: last = 0 } = end;
  const middle = Math.asin((Math.sin(first) + Math.sin(last)) / 2);
  const side = last > first ? -1 : 1;
  const half = (to - from) / 2;
  const onOneFoot = (
    foot: number,
    { rank, turns, at }: { rank: number; turns: [number, number]; at: Spot },
  ): Keyframe[] =>
    images((part) => {
      const turn = mix(...turns, progress(part, 0, 1));
      const lift: LimbAngles = [-0.32 * arc(part, 0, 1), 0];
      return {
        at: from + (rank + part) * half,
        pose: {
          ...mixPoses(
            complete(start),
            complete(end),
            progress(rank + part, 0, 2),
          ),
          x: at.x + foot * (Math.cos(turns[0]) - Math.cos(turn)),
          z: at.z - foot * (Math.sin(turns[0]) - Math.sin(turn)),
          turn,
          rightLeg: foot > 0 ? lift : [0, 0],
          leftLeg: foot > 0 ? [0, 0] : lift,
        },
        ease: 'linear',
      };
    });
  const begun = onOneFoot(side * HIP, {
    rank: 0,
    turns: [first, middle],
    at: { x, z: 0 },
  });
  const { x: halfX = 0, z: halfZ = 0 } = begun[begun.length - 1].pose;
  return [
    ...begun,
    ...onOneFoot(-side * HIP, {
      rank: 1,
      turns: [middle, last],
      at: { x: halfX, z: halfZ },
    }),
  ];
}

interface Spot {
  x: number;
  z: number;
}

/** What brings the foot that far to the right of the screen, whatever the side he looks to. */
function legTowards(distance: number, turn: number): LimbAngles {
  const sideways = Math.asin((distance * Math.cos(turn)) / LEG);
  const forward = Math.asin(
    (distance * Math.sin(turn)) / (LEG * Math.cos(sideways)),
  );
  return [-forward, sideways];
}

function images(imageAt: (part: number) => Keyframe): Keyframe[] {
  return Array.from({ length: IMAGES }, (_, rank) =>
    imageAt((rank + 1) / IMAGES),
  );
}
