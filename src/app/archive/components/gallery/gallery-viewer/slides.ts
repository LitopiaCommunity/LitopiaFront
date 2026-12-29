/** A picture on the band that slides under the window. The positions go on after the last picture. */
export interface Slide {
  position: number;
  /** Its rank in the gallery. */
  index: number;
}

export interface Turn extends Slide {
  /** The one that is leaving: after a jump, it is not the neighbour. */
  from: Slide | null;
}

/** On each side. The second one is seen when one goes fast. */
const REACH = 2;

/** After the last one comes the first one. */
export function step(
  { position, index }: Turn,
  by: number,
  count: number,
): Turn {
  return {
    position: position + by,
    index: modulo(index + by, count),
    from: { position, index },
  };
}

/** Straight to a picture, that comes from the side where it is, or from the one that is asked for. */
export function jump(
  { position, index }: Turn,
  target: number,
  by = Math.sign(target - index),
): Turn {
  return {
    position: position + by,
    index: target,
    from: { position, index },
  };
}

export function slidesOf(
  { position, index, from }: Turn,
  count: number,
): Slide[] {
  if (count === 1) {
    return [{ position, index }];
  }
  return Array.from({ length: 2 * REACH + 1 }, (_, rank) => {
    const by = rank - REACH;
    return from?.position === position + by
      ? from
      : { position: position + by, index: modulo(index + by, count) };
  });
}

function modulo(value: number, count: number): number {
  return ((value % count) + count) % count;
}
