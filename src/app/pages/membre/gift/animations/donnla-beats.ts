import type {
  Beat,
  StoryTiming,
} from '../../../../characters/animation/story-clock';

interface Cue {
  /** How long it is drawn, which is also how long it lasts on the screen. */
  lasts: number;
  /** Then nothing moves but what breathes. */
  hold?: number;
}

/** The whole story, in order. Donnla, the raptor, the card and the ship all take their moments from here. */
const CUES = {
  // This is the one he is looking for
  'shows-the-card': { lasts: 0.3, hold: 0.6 },
  // The raptor comes out of the tower: the visitor sees him, Donnla does not
  reads: { lasts: 1.15 },
  // 1. In the tower: he goes down, his halo is late, the tip of his tail stays out
  'looks-at-the-tower': { lasts: 0.55, hold: 0.3 },
  'nobody-in-the-tower': { lasts: 0.75 },
  'is-it-really-him': { lasts: 0.5, hold: 0.3 },
  // The raptor is back where he was looking, and enjoys it
  'looks-on-the-right': { lasts: 0.5, hold: 0.25 },
  'nobody-on-the-right': { lasts: 0.48 },
  // 2. On the other side: he runs behind him, and takes the pose of the card
  'reads-again': { lasts: 1.35 },
  'looks-at-the-tower-again': { lasts: 0.45, hold: 0.45 },
  // 3. Behind his back, whatever the side he turns to
  'turns-to-the-right': { lasts: 0.6, hold: 0.3 },
  'whirls-to-the-left': { lasts: 0.42, hold: 0.2 },
  'whirls-to-the-right': { lasts: 0.38, hold: 0.2 },
  // 4. Over his shoulder: they read the card together
  'reads-with-him': { lasts: 1.5, hold: 0.4 },
  'over-one-shoulder': { lasts: 0.4, hold: 0.35 },
  'over-the-other': { lasts: 0.4, hold: 0.3 },
  'gives-up': { lasts: 0.55, hold: 0.25 },
  'tiptoes-away': { lasts: 1.3 },
  // The meeting: both of them freeze. Then only his head turns, and they look at each other, in silence
  'sees-him': { lasts: 0.42, hold: 0.45 },
  'eye-to-eye': { lasts: 0.3, hold: 0.45 },
  // The card, the raptor: faster and faster
  'card-1': { lasts: 0.32, hold: 0.38 },
  'raptor-1': { lasts: 0.3, hold: 0.38 },
  'card-2': { lasts: 0.24, hold: 0.24 },
  'raptor-2': { lasts: 0.22, hold: 0.24 },
  'card-3': { lasts: 0.17, hold: 0.12 },
  'raptor-3': { lasts: 0.17, hold: 0.12 },
  understands: { lasts: 0.2, hold: 0.5 },
  // The bang: the ship, its ray, the card that falls, the raptor that he becomes
  'the-ship-comes': { lasts: 1, hold: 0.3 },
  'the-ray-comes-down': { lasts: 0.35 },
  'the-card-falls': { lasts: 1.1 },
  changes: { lasts: 0.3 },
  'is-a-raptor': { lasts: 0.4, hold: 0.45 },
  'looks-at-his-claws': { lasts: 0.6, hold: 0.25 },
  'they-nod': { lasts: 1.05 },
  'roar-together': { lasts: 0.4, hold: 0.75 },
  leaves: { lasts: 0.6 },
} satisfies Record<string, Cue>;

export type BeatName = keyof typeof CUES;

const SPANS = new Map<string, { from: number; until: number }>();
const BEATS: Beat[] = [];
let end = 0;
for (const [name, cue] of Object.entries<Cue>(CUES)) {
  const from = end;
  end += cue.lasts;
  SPANS.set(name, { from, until: end });
  BEATS.push({ name, until: end, ...cue });
}

export const SECONDS = end;
export const TIMING: StoryTiming = { beats: BEATS };

/** A moment of a beat, in the seconds of the drawing: 0 is its start, 1 its end, before it holds. */
export function during(name: BeatName, part = 1): number {
  const { from, until } = SPANS.get(name)!;
  return from + part * (until - from);
}
