import {
  PARTICLE_DRAWINGS,
  ParticleDrawing,
  ParticleShape,
} from './particle-drawings';
import { mix } from './pose';

/** How the particles of one kind look and fly. Lengths in pixels of a skin, times in seconds. */
export interface ParticleKind {
  /** Known ones, or drawn for this kind. */
  shapes: readonly (ParticleShape | ParticleDrawing)[];
  colors: readonly number[];
  size: Range;
  life: Range;
  /** Upwards; negative: it falls from the start. */
  speed: Range;
  /** Around the vertical, in radians: at most π, that is in all directions. */
  spread: number;
  /** Negative: it rises. */
  gravity: number;
  /** How far it wanders from side to side. */
  wander?: number;
}

type Range = readonly [low: number, high: number];

const CONFETTI = [0xffcf4a, 0x7cc8f0, 0xff6f91, 0x8ee06a, 0xb98cff, 0xff9a3d];

export const PARTICLE_KINDS = {
  smoke: {
    shapes: ['smoke'],
    colors: [0x9a9a9a, 0x6f6f74, 0xc9c5c0],
    size: [6, 10],
    life: [0.6, 1.1],
    speed: [10, 20],
    spread: 0.5,
    gravity: -8,
    wander: 1.5,
  },
  sweat: {
    shapes: ['drop'],
    colors: [0x8fd6ff, 0x5cb8f5],
    size: [3, 4.5],
    life: [0.35, 0.55],
    speed: [30, 48],
    spread: 1.1,
    gravity: 130,
  },
  ice: {
    shapes: ['shard', 'flake'],
    colors: [0xdff6ff, 0x9fdcff, 0x5fb4f2],
    size: [4, 7],
    life: [0.5, 1],
    speed: [30, 62],
    spread: 1.3,
    gravity: 100,
  },
  flake: {
    shapes: ['flake'],
    colors: [0x8fd6ff, 0xc4e9ff, 0x5cb8f5],
    size: [4, 6],
    life: [1, 1.7],
    speed: [6, 26],
    spread: 1.4,
    gravity: 14,
    wander: 3,
  },
  snow: {
    shapes: ['flake'],
    colors: [0x8fd6ff, 0xc4e9ff, 0x5cb8f5],
    size: [4, 6],
    life: [1.5, 2],
    speed: [-32, -22],
    spread: 0.15,
    gravity: 0,
    wander: 3,
  },
  gold: {
    shapes: ['spark', 'shard'],
    colors: [0xffd34d, 0xffef9f, 0xf5a623],
    size: [4, 7],
    life: [0.4, 0.85],
    speed: [34, 70],
    spread: 1.3,
    gravity: 90,
  },
  glint: {
    shapes: ['spark'],
    colors: [0xffd34d, 0xfff2b0],
    size: [3, 5],
    life: [0.8, 1.4],
    speed: [7, 13],
    spread: 0.3,
    gravity: -3,
    wander: 1,
  },
  firefly: {
    shapes: ['bulb'],
    colors: [0xfff27a, 0xd8ff6b, 0xffd06b],
    size: [3, 5],
    life: [1, 1.7],
    speed: [8, 18],
    spread: 0.8,
    gravity: -4,
    wander: 5,
  },
  rune: {
    shapes: ['rune', 'swirl'],
    colors: [0xc86bff, 0x8b5cff, 0xff7af0],
    size: [4, 6],
    life: [0.7, 1.2],
    speed: [10, 24],
    spread: 1.4,
    gravity: -10,
    wander: 3,
  },
  flash: {
    shapes: ['spark', 'swirl', 'rune'],
    colors: [0xffffff, 0xf0a8ff, 0xb66bff],
    size: [5, 9],
    life: [0.35, 0.7],
    speed: [30, 75],
    spread: Math.PI,
    gravity: 0,
  },
  dust: {
    shapes: ['smoke', 'pebble'],
    colors: [0x8d8d8d, 0xb4b1aa, 0x6d6d70],
    size: [4, 7],
    life: [0.35, 0.7],
    speed: [18, 40],
    spread: 1.5,
    gravity: 60,
  },
  note: {
    shapes: ['note'],
    colors: CONFETTI,
    size: [5, 7],
    life: [0.7, 1.2],
    speed: [16, 30],
    spread: 0.9,
    gravity: -4,
    wander: 3,
  },
  fish: {
    shapes: ['fish'],
    colors: CONFETTI,
    size: [6, 9],
    life: [0.9, 1.5],
    speed: [40, 80],
    spread: 1.1,
    gravity: 75,
    wander: 2,
  },
  laugh: {
    shapes: ['ha'],
    colors: [0xff8a3d, 0xf5a623],
    size: [8, 9],
    life: [0.6, 0.8],
    speed: [14, 22],
    spread: 0.1,
    gravity: -5,
  },
  confetti: {
    shapes: ['pebble', 'shard', 'spark'],
    colors: CONFETTI,
    size: [3, 5],
    life: [0.7, 1.3],
    speed: [36, 74],
    spread: 1.1,
    gravity: 85,
    wander: 2,
  },
  cloud: {
    shapes: ['smoke'],
    colors: [0xffffff, 0xe3f1fa, 0xc3def0],
    size: [5, 9],
    life: [0.8, 1.5],
    speed: [3, 9],
    spread: 1.3,
    gravity: -2,
    wander: 3,
  },
  luggage: {
    shapes: ['bag'],
    colors: [0xc98445, 0xe5492f, 0x3f8fd6, 0x6cae4a],
    size: [7, 9],
    life: [0.9, 1.2],
    speed: [58, 84],
    spread: 0.8,
    gravity: 150,
  },
} satisfies Record<string, ParticleKind>;

export type ParticleKindName = keyof typeof PARTICLE_KINDS;

export function isFalling(kind: ParticleKindName | ParticleKind): boolean {
  return kindOf(kind).speed[0] < 0;
}

/** Particles that leave together, or one after the other until `until`. */
export interface Burst {
  at: number;
  until?: number;
  kind: ParticleKindName | ParticleKind;
  count: number;
  /** To the right of the screen, up, towards the visitor; from the feet of the character. */
  from: readonly [x: number, y: number, z: number];
  /** How wide the place where they appear is. */
  width?: number;
}

export interface Particle {
  start: number;
  life: number;
  position: readonly [x: number, y: number, z: number];
  velocity: readonly [x: number, y: number, z: number];
  gravity: number;
  wander: number;
  phase: number;
  size: number;
  drawing: ParticleDrawing;
  color: number;
}

export interface ParticlePlace {
  x: number;
  y: number;
  z: number;
  size: number;
}

/** The end of a life, when it shrinks instead of vanishing at once. */
const SHRINKING = 0.35;

/** All the particles of an animation, prepared at once: nothing is created while it plays. */
export function cast(
  bursts: readonly Burst[],
  random: () => number,
): Particle[] {
  return bursts.flatMap((burst) =>
    Array.from({ length: burst.count }, () => castOne(burst, random)),
  );
}

function castOne(burst: Burst, random: () => number): Particle {
  const kind = kindOf(burst.kind);
  const within = ([low, high]: Range) => mix(low, high, random());
  const pick = <Item>(items: readonly Item[]) =>
    items[Math.floor(random() * items.length)];
  const { at, until = at, from, width = 2 } = burst;
  const tilt = (random() * 2 - 1) * kind.spread;
  const around = random() * Math.PI;
  const speed = within(kind.speed);
  const outwards = Math.sin(tilt) * speed;
  // What leaves from behind the character does not come in front of him
  const side = from[2] < 0 ? -1 : 1;
  return {
    start: within([at, until]),
    life: within(kind.life),
    position: [
      from[0] + (random() - 0.5) * width,
      from[1] + (random() - 0.5) * Math.min(width, 4),
      from[2],
    ],
    // Mostly sideways: what comes straight at the visitor does not seem to move
    velocity: [
      outwards * Math.max(Math.abs(Math.cos(around)), 0.5),
      Math.cos(tilt) * speed,
      side * Math.abs(outwards * Math.sin(around)) * 0.5,
    ],
    gravity: kind.gravity,
    wander: kind.wander ?? 0,
    phase: random() * Math.PI * 2,
    size: within(kind.size),
    drawing: drawingOf(pick(kind.shapes)),
    color: pick(kind.colors),
  };
}

function kindOf(kind: ParticleKindName | ParticleKind): ParticleKind {
  return typeof kind === 'string' ? PARTICLE_KINDS[kind] : kind;
}

function drawingOf(shape: ParticleShape | ParticleDrawing): ParticleDrawing {
  return typeof shape === 'string' ? PARTICLE_DRAWINGS[shape] : shape;
}

/** Null before it leaves and after its life. */
export function placeAt(
  particle: Particle,
  seconds: number,
): ParticlePlace | null {
  const age = seconds - particle.start;
  if (age < 0 || age >= particle.life) {
    return null;
  }
  const { position, velocity, gravity, wander, phase, life, size } = particle;
  const sway = (Math.sin(age * 5 + phase) - Math.sin(phase)) * wander;
  const left = (life - age) / life;
  return {
    x: position[0] + velocity[0] * age + sway,
    y: position[1] + velocity[1] * age - (gravity / 2) * age * age,
    z: position[2] + velocity[2] * age,
    size: size * Math.min(1, left / SHRINKING),
  };
}

/** Always the same numbers for the same seed. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}
