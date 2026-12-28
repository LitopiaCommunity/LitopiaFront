import type { PropBox, PropModel } from '../prop-model';

export const COLORS = {
  wood: 0x8a5a2f,
  darkWood: 0x5c3a1e,
  stone: 0x8b8b8f,
  darkStone: 0x6e6e73,
  iron: 0xd5d8dc,
  gold: 0xffc83d,
  redstone: 0xe5291f,
  diamond: 0x5fe0d8,
  emerald: 0x2fd060,
  grass: 0x6cae4a,
  earth: 0x7d5635,
  water: 0x3f8fd6,
  paper: 0xfaf6ea,
  coal: 0x1b1b1b,
} as const;

type Colors = PropBox['colors'];

export function cube(size: number, ...colors: Colors): PropModel {
  return [{ at: [0, 0, 0], size: [size, size, size], colors }];
}

/** As round as boxes can be. */
export function ball(size: number, ...colors: Colors): PropModel {
  const small = size * 0.75;
  const edge = (size - small) / 2;
  return [
    { at: [0, edge, 0], size: [size, small, small], colors },
    { at: [0, edge, 0], size: [small, small, size], colors },
    { at: [0, 0, 0], size: [small, size, small], colors },
  ];
}

/** A block of earth with its grass. */
export function grassBlock(size: number): PropModel {
  const top = size * 0.25;
  return [
    { at: [0, 0, 0], size: [size, size - top, size], colors: [COLORS.earth] },
    {
      at: [0, size - top, 0],
      size: [size + 0.3, top, size + 0.3],
      colors: [COLORS.grass],
    },
  ];
}

/** Gives light: the shadows do not touch it any more. */
export function lit(model: PropModel): PropModel {
  return model.map((box) => ({ ...box, isLit: true }));
}

/** To put several models together in one. */
export function moved(
  model: PropModel,
  [right, up, front]: readonly [number, number, number],
): PropModel {
  return model.map((box) => {
    const [x, y, z] = box.at;
    return { ...box, at: [x + right, y + up, z + front] };
  });
}

export function scaled(model: PropModel, factor: number): PropModel {
  return model.map((box) => {
    const [x, y, z] = box.at;
    const [width, height, depth] = box.size;
    return {
      ...box,
      at: [x * factor, y * factor, z * factor],
      size: [width * factor, height * factor, depth * factor],
    };
  });
}
