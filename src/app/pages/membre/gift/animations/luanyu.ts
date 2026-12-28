import { greeting } from '../../../../characters/animation/greeting';
import type { CharacterStory } from '../../../../characters/animation/story';

/** Luanyu: his story is still to be written, he only says hello. */
export const STORY: CharacterStory = {
  animation: greeting('Luanyu vous salue'),
  aura: 'glint',
};
