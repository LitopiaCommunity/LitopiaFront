import { Keyframe } from './keyframes';
import { Burst, ParticleKind, ParticleKindName } from './particles';
import { PropModel } from './prop-model';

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
  /** Null: it is not there. */
  placeAt: (seconds: number) => PropPlace | null;
}

/** What a character does when the visitor points at him. */
export interface CharacterAnimation {
  /** Shown under him: what in the archive this is about. */
  caption: string;
  seconds: number;
  frames: readonly Keyframe[];
  props?: readonly PropTrack[];
  bursts?: readonly Burst[];
  /** When the ground shakes: his neighbours jump. */
  shocks?: readonly number[];
  /** He comes a little closer while he plays. */
  zoom?: number;
}

/** What makes a character unlike the others: one file for each of them. */
export interface CharacterStory {
  animation: CharacterAnimation;
  /** What floats around him at rest. */
  aura: ParticleKindName | ParticleKind;
}
