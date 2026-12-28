import { greeting } from '../../../../characters/animation/greeting';
import type { CharacterStory } from '../../../../characters/animation/story';

/** Shaevelgo: his story is still to be written, he only says hello. */
export const STORY: CharacterStory = {
  animation: greeting('Shaevelgo vous salue'),
  aura: 'glint',
};
