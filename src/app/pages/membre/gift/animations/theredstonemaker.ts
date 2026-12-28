import { greeting } from '../../../../characters/animation/greeting';
import type { CharacterStory } from '../../../../characters/animation/story';

/** TheRedstoneMaker: his story is still to be written, he only says hello. */
export const STORY: CharacterStory = {
  animation: greeting('TheRedstoneMaker vous salue'),
  aura: 'glint',
};
