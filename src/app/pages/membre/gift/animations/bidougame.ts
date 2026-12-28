import { greeting } from '../../../../characters/animation/greeting';
import type { CharacterStory } from '../../../../characters/animation/story';

/** Bidougame_: his story is still to be written, he only says hello. */
export const STORY: CharacterStory = {
  animation: greeting('Bidougame_ vous salue'),
  aura: 'glint',
};
