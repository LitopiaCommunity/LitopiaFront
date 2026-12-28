import type { PropModel } from '../prop-model';
import { progress } from '../keyframes';
import { mix } from '../pose';
import type { PropHolder, PropPlace, PropTrack } from '../story';
import { arc, sizeBetween } from './timing';

/** From the feet of the character: to the right of the screen, up, towards the visitor. */
export type Point = readonly [x: number, y: number, z: number];

/** When a prop is there, in seconds. */
interface Shown {
  from: number;
  to: number;
}

/** Next to him, and it stays there. `place` also says how it is turned, and its size. */
export function standing(
  model: PropModel,
  { from, to }: Shown,
  place: PropPlace,
): PropTrack {
  return {
    model,
    placeAt: (seconds) => ({
      ...place,
      size: (place.size ?? 1) * sizeBetween(seconds, from, to),
    }),
  };
}

/** In a hand, on the head…: it follows him. In a hand, +z goes on from the fist, away from him. */
export function carried(
  model: PropModel,
  on: PropHolder,
  shown: Shown,
  place: PropPlace = { x: 0, y: 0, z: 0 },
): PropTrack {
  return { ...standing(model, shown, place), on };
}

/** Flies from one point to another, then stays there until `gone`. */
export function thrown(
  model: PropModel,
  flight: {
    from: Point;
    to: Point;
    leaves: number;
    lands: number;
    /** When it disappears. */
    gone: number;
    /** Above the straight line between the two points. */
    height?: number;
    /** Whole turns in the air, head over heels. */
    turns?: number;
    size?: number;
  },
): PropTrack {
  const { from, to, leaves, lands, gone, height = 10 } = flight;
  const { turns = 0, size = 1 } = flight;
  return {
    model,
    placeAt: (seconds) => {
      const part = progress(seconds, leaves, lands, 'linear');
      return {
        x: mix(from[0], to[0], part),
        y: mix(from[1], to[1], part) + arc(seconds, leaves, lands) * height,
        z: mix(from[2], to[2], part),
        roll: part * turns * 2 * Math.PI,
        size: size * sizeBetween(seconds, leaves - 0.1, gone),
      };
    },
  };
}
