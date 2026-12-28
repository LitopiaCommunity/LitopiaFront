import type { CharacterStory } from '../../../characters/animation/story';
import { bareUuid } from '../../../utils/user-default';
import { GOD_STORIES } from '../../membres/gods/god-stories';
import { GIFTED_ACCOUNTS } from './gifted-players';

type StoryModule = Promise<{ STORY: CharacterStory }>;
type GiftedAccount = (typeof GIFTED_ACCOUNTS)[keyof typeof GIFTED_ACCOUNTS];

/** One file for each player: his page only downloads his own. */
const PLAYER_STORIES: Readonly<Record<GiftedAccount, () => StoryModule>> = {
  [GIFTED_ACCOUNTS.gingerSong]: () => import('./animations/gingersong'),
  [GIFTED_ACCOUNTS.miette2Pain]: () => import('./animations/miette-2-pain'),
  [GIFTED_ACCOUNTS.ixil]: () => import('./animations/ixil'),
  [GIFTED_ACCOUNTS.willox79]: () => import('./animations/willox79'),
  [GIFTED_ACCOUNTS.luanyu]: () => import('./animations/luanyu'),
  [GIFTED_ACCOUNTS.leChatonSousCoke]: () =>
    import('./animations/lechatonsouscoke'),
  [GIFTED_ACCOUNTS.rehArk]: () => import('./animations/rehark'),
  [GIFTED_ACCOUNTS.theRedstoneMaker]: () =>
    import('./animations/theredstonemaker'),
  [GIFTED_ACCOUNTS.bidougame]: () => import('./animations/bidougame'),
  [GIFTED_ACCOUNTS.ialion]: () => import('./animations/ialion'),
  [GIFTED_ACCOUNTS.ptitruc]: () => import('./animations/ptitruc'),
  [GIFTED_ACCOUNTS.alfor]: () => import('./animations/alfor'),
  [GIFTED_ACCOUNTS.megaStunt]: () => import('./animations/megastunt'),
  [GIFTED_ACCOUNTS.skizuno]: () => import('./animations/skizuno'),
  [GIFTED_ACCOUNTS.xevilior]: () => import('./animations/xevilior'),
  [GIFTED_ACCOUNTS.barbanice]: () => import('./animations/barbanice'),
  [GIFTED_ACCOUNTS.eraHeathers]: () => import('./animations/era-heathers'),
  [GIFTED_ACCOUNTS.eadenn]: () => import('./animations/eadenn'),
  [GIFTED_ACCOUNTS.rutabaga]: () => import('./animations/rutabaga'),
  [GIFTED_ACCOUNTS.tanyuom]: () => import('./animations/tanyuom'),
  [GIFTED_ACCOUNTS.donnla]: () => import('./animations/donnla'),
  [GIFTED_ACCOUNTS.shaevelgo]: () => import('./animations/shaevelgo'),
};

/** The gods play on their page what they play in their row. */
export const GIFTS: Readonly<Record<string, () => Promise<CharacterStory>>> = {
  ...GOD_STORIES,
  ...Object.fromEntries(
    Object.entries(PLAYER_STORIES).map(([account, load]) => [
      account,
      () => load().then(({ STORY }) => STORY),
    ]),
  ),
};

/** By Minecraft account. Fails for a player without a gift. */
export async function loadGift(mcUuid: string): Promise<CharacterStory> {
  const load = GIFTS[bareUuid(mcUuid)];
  if (!load) {
    throw new Error(`No gift for ${mcUuid}.`);
  }
  return load();
}
