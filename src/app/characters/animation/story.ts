import { Keyframe } from './keyframes';
import { Burst, ParticleKind, ParticleKindName } from './particles';
import { Pose } from './pose';
import { PropModel } from './prop-model';
import { StoryTiming } from './story-clock';

/** What a prop moves with, instead of standing next to him. */
export type PropHolder =
  'right-hand' | 'left-hand' | 'head' | 'chest' | 'waist';

/** Where a prop is: from the feet of the character, or from what holds it. Lengths in pixels of a skin. */
export interface PropPlace {
  x: number;
  y: number;
  z: number;
  turn?: number;
  /** Around the axis that goes to the right of the screen. */
  roll?: number;
  /** Around the axis that comes out of its front. */
  spin?: number;
  size?: number;
  /** Which of its colours it shows: 0.5 is halfway between the first two. */
  shade?: number;
}

export interface PropTrack {
  model: PropModel;
  on?: PropHolder;
  /**
   * Null: it is not there. `onScreen` also runs while the drawing is held, or stretched: for what never stops, a
   * flame or a swirl.
   */
  placeAt: (seconds: number, onScreen?: number) => PropPlace | null;
}

/** Another player of the archive who takes part in a story, in his own skin and cape. */
export interface Guest {
  mcUuid: string;
  /** What he is drawn with when his skin cannot be loaded. */
  colors: GuestColors;
  /** Around the feet of the one who plays; null: he is not there. `onScreen`: as for a prop. */
  poseAt: (seconds: number, onScreen?: number) => Pose | null;
}

export interface GuestColors {
  skin: number;
  hair: number;
  clothes: number;
}

/** What a character does when the visitor points at him. */
export interface CharacterAnimation {
  /** Shown under him: what in the archive this is about. */
  caption: string;
  /** How long the drawing is. On the screen, it is as long as its timing says. */
  seconds: number;
  frames: readonly Keyframe[];
  props?: readonly PropTrack[];
  guests?: readonly Guest[];
  bursts?: readonly Burst[];
  /** When the ground shakes: his neighbours jump. */
  shocks?: readonly number[];
  /** He comes a little closer while he plays. */
  zoom?: number;
  /** Without it, the drawing goes at its own speed. */
  timing?: StoryTiming;
}

/** What makes a character unlike the others: one file for each of them. */
export interface CharacterStory {
  animation: CharacterAnimation;
  /** What floats around him at rest. */
  aura: ParticleKindName | ParticleKind;
}
