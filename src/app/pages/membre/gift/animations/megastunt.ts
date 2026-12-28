import { greeting } from '../../../../characters/animation/greeting';
import type { CharacterStory } from '../../../../characters/animation/story';

/** MegaStunt: his story is still to be written, he only says hello. */
export const STORY: CharacterStory = {
  animation: greeting('MegaStunt vous salue'),
  aura: 'glint',
};
