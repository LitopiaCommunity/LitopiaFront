import { during } from './donnla-beats';
import { raptorAt, raptorFrames, type RaptorStep } from './donnla-raptor';

/** Where Donnla looks for him. The raptor knows it: he is always somewhere else. */
export const SEARCHER_X = 7;
export const TOWER_X = -18.5;
export const TOWER_Z = -3;

/** In the tower, his tail straight up along the wall. */
const IN_THE_TOWER = { x: TOWER_X, z: TOWER_Z, turn: 0.95, tail: 1.45, wag: 0 };
const OUT_OF_THE_TOWER = {
  y: 5.5,
  crouch: 0,
  neck: 0.3,
  nose: 0.05,
  haloUp: 0,
  size: 1,
};
/** At the bottom, muzzle up. He makes himself small in the dark, or his head would stick out (made up). */
const HIDDEN = {
  y: 0,
  crouch: 1,
  neck: -0.5,
  nose: -1.35,
  jaw: 0,
  look: 0,
  tilt: 0,
  size: 0.5,
};
/** Beside him on the right, in full view. */
const ON_THE_RIGHT = { x: 25, y: 0, z: 1, turn: -0.4 };
const AS_ON_THE_CARD = { paw: 1, nose: -0.2, neck: 0.15, jaw: 0.35 };
const AT_REST = { paw: 0, nose: 0.05, neck: 0.35, jaw: 0.05 };
/** Behind the one who looks away: on each side of his back. */
const BEHIND = -13;
const BACK_LEFT = { x: SEARCHER_X - 12, z: -6, turn: 1.15, tail: 1.25 };
const BACK_RIGHT = { x: SEARCHER_X + 14, z: -6, turn: -1.15, tail: 0.9 };
/** Hanging on to his back, which hides him: only his head leans out, over a shoulder. */
const OVER_LEFT = {
  x: SEARCHER_X - 4,
  y: 13,
  z: -8,
  turn: -0.6,
  look: 0.85,
  neck: 1,
};
const OVER_RIGHT = { ...OVER_LEFT, x: SEARCHER_X + 5, turn: 0.6, look: -0.75 };
/** Between the tower and him, in front of everything. */
export const CAUGHT_AT = { x: -8, z: 8.5 };

const STEPS: readonly RaptorStep[] = [
  [0, { ...IN_THE_TOWER, ...HIDDEN, tail: 1.2, size: 0 }],
  [during('shows-the-card'), { size: 0.5 }],

  // The halo first, then his eyes, then all of his head
  [during('reads', 0.2), {}],
  [
    during('reads', 0.32),
    { ...OUT_OF_THE_TOWER, y: 1, crouch: 0.4, nose: -0.2 },
    'snap',
  ],
  [during('reads', 0.52), { look: 0.1 }],
  [during('reads', 0.64), OUT_OF_THE_TOWER, 'snap'],
  [during('reads', 0.78), { tilt: 0.3, look: 0.1 }, 'snap'],
  [during('reads', 1), {}],

  // 1. Down before Donnla has raised his eyes; his halo stays in the air, then follows him
  [during('looks-at-the-tower', 0.05), { y: 6.5, tilt: 0 }],
  [
    during('looks-at-the-tower', 0.26),
    { ...HIDDEN, haloUp: 19, tail: 1.2 },
    'drop',
  ],
  [during('looks-at-the-tower', 0.42), { haloUp: 19.5 }],
  [during('looks-at-the-tower', 0.6), { haloUp: 0 }, 'drop'],
  // The tip of his tail comes out, looks around, and goes down again
  [during('nobody-in-the-tower', 0.1), {}],
  [during('nobody-in-the-tower', 0.3), { tailUp: 12, tail: 1.5 }, 'snap'],
  [during('nobody-in-the-tower', 0.8), { wag: 0.25 }],
  [during('nobody-in-the-tower', 1), { tailUp: 0, tail: 1.2, wag: 0 }, 'drop'],

  // Nobody looks any more: there he is again
  [during('is-it-really-him', 0.75), {}],
  [during('is-it-really-him', 1), { ...OUT_OF_THE_TOWER, tail: 1.45 }, 'snap'],
  // He laughs behind his back
  [during('looks-on-the-right', 0.5), { nose: -0.05, jaw: 0.1 }],
  [during('looks-on-the-right', 1), { y: 7, nose: -0.35, jaw: 0.65 }, 'snap'],
  [during('nobody-on-the-right', 0.25), { nose: 0, y: 5.5, jaw: 0.3 }],
  [during('nobody-on-the-right', 0.5), { nose: -0.35, y: 7, jaw: 0.65 }],
  [during('nobody-on-the-right', 0.75), { nose: 0, y: 5.5, jaw: 0.3 }],
  [during('nobody-on-the-right', 1), { nose: 0.05, jaw: 0.05 }],

  // 2. Out of the tower in one leap, then behind Donnla, who reads
  [during('reads-again', 0.2), {}],
  [during('reads-again', 0.28), { y: 3, crouch: 0.5, turn: 1.45, neck: 0.5 }],
  [
    during('reads-again', 0.36),
    { x: -13, y: 20, z: -8, crouch: 0, turn: 1.57, tail: 0.2 },
    'linear',
  ],
  [during('reads-again', 0.45), { x: -5, y: 0, z: BEHIND }, 'drop'],
  [during('reads-again', 0.68), { x: 24, z: BEHIND + 4, neck: 0.6 }, 'linear'],
  [during('reads-again', 0.78), { ...ON_THE_RIGHT, neck: 0.35, wag: 0.2 }],
  [during('reads-again', 0.92), AS_ON_THE_CARD, 'snap'],
  // As still as a statue, then he looks at how it goes
  [during('looks-at-the-tower-again', 0.5), {}],
  [during('looks-at-the-tower-again', 1), { tilt: 0.25, look: -0.35 }],

  // 3. He keeps to his back
  [during('turns-to-the-right', 0.05), AT_REST],
  [
    during('turns-to-the-right', 0.25),
    { x: 16, z: BEHIND, turn: -1.57, look: 0, tilt: 0, neck: 0.6 },
    'linear',
  ],
  [
    during('turns-to-the-right', 0.55),
    { x: BACK_LEFT.x - 2, z: BEHIND + 2 },
    'linear',
  ],
  [during('turns-to-the-right', 0.75), { ...BACK_LEFT, neck: 0.35 }],
  [during('turns-to-the-right', 1), { tilt: 0.25, neck: 0.5 }, 'snap'],
  [during('whirls-to-the-left', 0.05), { tilt: 0, neck: 0.6 }],
  [
    during('whirls-to-the-left', 0.42),
    { x: SEARCHER_X + 6, z: BEHIND, turn: 1.57 },
    'linear',
  ],
  [during('whirls-to-the-left', 0.7), { ...BACK_RIGHT, turn: 1.2 }, 'linear'],
  [during('whirls-to-the-left', 1), { ...BACK_RIGHT, neck: 0.35 }],
  [during('whirls-to-the-right', 0.05), { neck: 0.6 }],
  [
    during('whirls-to-the-right', 0.42),
    { x: SEARCHER_X - 5, z: BEHIND, turn: -1.57 },
    'linear',
  ],
  [during('whirls-to-the-right', 0.7), { ...BACK_LEFT, turn: -1.2 }, 'linear'],
  [during('whirls-to-the-right', 1), { ...BACK_LEFT, neck: 0.35 }],

  // 4. Up on his back: what is he reading?
  [during('reads-with-him', 0.03), {}],
  [during('reads-with-him', 0.12), { x: SEARCHER_X - 8, z: BEHIND, turn: 0.6 }],
  [during('reads-with-him', 0.2), { crouch: 0.6 }],
  [
    during('reads-with-him', 0.34),
    { ...OVER_LEFT, crouch: 0, tail: -0.5, nose: 0.1 },
    'snap',
  ],
  [during('reads-with-him', 0.5), { nose: 0.35 }],
  [during('reads-with-him', 0.62), {}],
  // Their heads go to the same side together
  [
    during('reads-with-him', 0.76),
    { turn: -0.95, look: 1.2, tilt: -0.3, nose: 0.3 },
  ],
  [during('reads-with-him', 1), {}],
  // From one shoulder to the other, always the wrong one
  // His muzzle down and away: he goes round behind the head of Donnla, not through it
  [
    during('over-one-shoulder', 0.12),
    { x: SEARCHER_X - 5, z: -14, look: 0.6, tilt: 0, nose: 1 },
  ],
  [
    during('over-one-shoulder', 0.36),
    {
      x: SEARCHER_X,
      y: 5,
      z: -15,
      crouch: 0.4,
      turn: 0,
      look: 0,
      neck: 0.4,
      nose: 1.3,
    },
    'linear',
  ],
  [
    during('over-one-shoulder', 0.55),
    { x: SEARCHER_X + 6, z: -13, turn: 0.6, nose: 0.9 },
    'linear',
  ],
  [
    during('over-one-shoulder', 0.75),
    { ...OVER_RIGHT, crouch: 0, nose: 0.1 },
    'snap',
  ],
  [during('over-one-shoulder', 1), { tilt: 0.2 }],
  [
    during('over-the-other', 0.12),
    { x: SEARCHER_X + 6, z: -17, neck: 0.4, tilt: 0, nose: 1 },
  ],
  [
    during('over-the-other', 0.36),
    {
      x: SEARCHER_X - 9,
      y: 0,
      z: -14,
      crouch: 0.3,
      turn: 0,
      look: 0,
      neck: 0.35,
    },
    'drop',
  ],
  [
    during('over-the-other', 1),
    { crouch: 0, nose: 0.05, tail: 0.4, tilt: 0.25 },
  ],

  // He has won. On tiptoe, he goes home
  [during('gives-up', 0.5), { wag: 0.1 }],
  [
    during('gives-up', 1),
    { x: -1, z: -10, turn: -0.15, tilt: 0, neck: 0.1, nose: -0.05 },
  ],
  [during('tiptoes-away', 0.05), {}],
  [
    during('tiptoes-away', 0.3),
    { x: -4, z: 0, turn: -0.1, crouch: 0.15 },
    'linear',
  ],
  [
    during('tiptoes-away', 0.55),
    { x: -2, z: CAUGHT_AT.z, turn: -0.3 },
    'linear',
  ],
  [during('tiptoes-away', 0.72), { turn: -1.25, crouch: 0 }],
  [
    during('tiptoes-away', 1),
    { ...CAUGHT_AT, turn: -1.3, stride: 1, tail: 0.75 },
    'linear',
  ],
  // Too late: one foot in the air, he does not move any more
  [during('sees-him', 0.55), { wag: 0, nose: -0.1 }],
  [during('sees-him', 0.85), { neck: 0, haloUp: 3, jaw: 0.2 }, 'snap'],
  [during('sees-him', 1), {}],
  // Only his head turns, towards the one who has caught him
  [during('eye-to-eye', 1), { look: 2.1, nose: -0.2, haloUp: 1 }],

  // He puts his foot down, then does as on the card
  [during('card-1', 0.3), { haloUp: 0 }, 'drop'],
  [during('card-1', 1), { look: 1.5, turn: -0.95, jaw: 0.05, nose: -0.1 }],
  [during('raptor-1', 1), { tilt: 0.2 }],
  [
    during('card-2', 0.9),
    { stride: 0, turn: -0.2, look: 0.9, tilt: 0, tail: 1.4 },
  ],
  [during('raptor-2', 1), { jaw: 0.4 }],
  [during('card-3', 1), { ...AS_ON_THE_CARD, turn: 0.2, look: 0.5 }, 'snap'],
  [during('raptor-3', 1), { haloTilt: 0.15 }],
  [during('understands', 1), { haloTilt: 0, wag: 0.1 }],

  // His own have come for the new one
  [during('the-ship-comes', 0.35), { ...AT_REST, turn: 0.9, look: 0.2 }],
  [
    during('the-ship-comes', 0.7),
    { x: -14, turn: 0.6, tail: 1.45, nose: -0.75, neck: 0.1, jaw: 0.3 },
  ],
  [during('the-ray-comes-down', 0.5), { wag: 0.25 }],
  [during('the-card-falls', 0.1), { crouch: 0.3 }],
  [during('the-card-falls', 0.24), { crouch: 0, y: 4 }],
  [during('the-card-falls', 0.36), { y: 0, crouch: 0.3 }, 'drop'],
  [during('the-card-falls', 0.5), { crouch: 0, y: 4 }],
  [during('the-card-falls', 0.62), { y: 0, crouch: 0.3 }, 'drop'],
  [during('the-card-falls', 0.8), { crouch: 0, nose: -0.3 }],
  [during('changes', 0.6), { crouch: 0.5, nose: 0.1, turn: 0.35, look: 0.6 }],
  [during('is-a-raptor', 1), { crouch: 0, nose: 0, jaw: 0.4 }, 'snap'],
  [during('looks-at-his-claws', 1), { tilt: 0.25, jaw: 0.1, look: 0.2 }],
  // He nods, as raptors do; the new one answers, and he likes it
  [during('they-nod', 0.12), { tilt: 0, neck: 0, nose: -0.25, look: 0.5 }],
  [during('they-nod', 0.27), { neck: 1, nose: 0.45, crouch: 0.2 }, 'snap'],
  [during('they-nod', 0.45), { neck: 0.1, nose: -0.3, crouch: 0 }],
  [during('they-nod', 0.7), {}],
  [during('they-nod', 0.85), { tilt: 0.3, jaw: 0.4 }, 'snap'],
  [during('they-nod', 1), { tilt: 0, crouch: 0.3 }],
  [
    during('roar-together', 1),
    { neck: 0, nose: -0.5, jaw: 0.75, paw: 1, crouch: 0, turn: 0.45, look: 0 },
    'snap',
  ],
  // Home, in one leap
  [during('leaves', 0.15), { ...AT_REST, crouch: 0.5, turn: -0.6 }],
  [during('leaves', 0.4), { x: -15, y: 20, z: 0, crouch: 0 }, 'linear'],
  [
    during('leaves', 0.62),
    { x: TOWER_X, y: 0, z: TOWER_Z, crouch: 1, tail: 1.3, nose: -1.2 },
    'drop',
  ],
  [during('leaves', 0.9), { size: 0 }],
];

const FRAMES = raptorFrames(STEPS);

/** Where the raptor is, and how, at that second of the drawing. */
export const chasedAt = (seconds: number) => raptorAt(FRAMES, seconds);
