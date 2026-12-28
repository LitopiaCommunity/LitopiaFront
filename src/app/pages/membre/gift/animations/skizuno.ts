import { greeting } from '../../../../characters/animation/greeting';
import type { CharacterStory } from '../../../../characters/animation/story';

/** Skizuno: his story is still to be written, he only says hello. */
export const STORY: CharacterStory = {
  animation: greeting('Skizuno vous salue'),
  aura: 'glint',
};
