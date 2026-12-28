import type { CharacterStory } from '../../../characters/animation/story';
import { bareUuid } from '../../../utils/user-default';
import { GOD_ACCOUNTS } from './god-list';

type LoadStory = () => Promise<CharacterStory>;

/** Each one apart: a page only downloads the stories of those that it shows. */
export const GOD_STORIES: Readonly<Record<string, LoadStory>> = {
  [GOD_ACCOUNTS.mrSolarius]: async () => ({
    animation: (await import('./animations/ice-cubes')).ICE_CUBES,
    aura: 'snow',
  }),
  [GOD_ACCOUNTS.loffguerrier]: async () => ({
    animation: (await import('./animations/judge')).JUDGE,
    aura: 'glint',
  }),
  [GOD_ACCOUNTS.kardi]: async () => ({
    animation: (await import('./animations/fortune-telling')).FORTUNE_TELLING,
    aura: 'rune',
  }),
  [GOD_ACCOUNTS.kirova51]: async () => ({
    animation: (await import('./animations/mountain')).MOUNTAIN,
    aura: 'snow',
  }),
  [GOD_ACCOUNTS.mathemathique]: async () => ({
    animation: (await import('./animations/disco')).DISCO,
    aura: 'note',
  }),
  [GOD_ACCOUNTS.jsepacoa]: async () => ({
    animation: (await import('./animations/frog-lamps')).FROG_LAMPS,
    aura: 'firefly',
  }),
  [GOD_ACCOUNTS.mumix]: async () => ({
    animation: (await import('./animations/april-fool')).APRIL_FOOL,
    aura: 'glint',
  }),
  [GOD_ACCOUNTS.dreidro]: async () => ({
    animation: (await import('./animations/captain')).CAPTAIN,
    aura: 'cloud',
  }),
};

const newGod: LoadStory = async () => {
  const { greeting } = await import('../../../characters/animation/greeting');
  return {
    animation: greeting('Un dieu de Litopia vous salue'),
    aura: 'glint',
  };
};

/** By Minecraft account. A god whose story is not told here yet says hello. */
export function loadGodStory(mcUuid: string): Promise<CharacterStory> {
  return (GOD_STORIES[bareUuid(mcUuid)] ?? newGod)();
}
