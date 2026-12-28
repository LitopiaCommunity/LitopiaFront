import { greeting } from '../../../../characters/animation/greeting';
import type { CharacterStory } from '../../../../characters/animation/story';

/** Era_Heathers: his story is still to be written, he only says hello. */
export const STORY: CharacterStory = {
  animation: greeting('Era_Heathers vous salue'),
  aura: 'glint',
};
