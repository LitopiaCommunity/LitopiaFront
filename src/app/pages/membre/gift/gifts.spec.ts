import {
  itFollowsTheRules,
  itsPropsFitInTheBanner,
} from '../../../../testing/story-rules';
import { GOD_ACCOUNTS } from '../../membres/gods/god-list';
import { GIFTED_ACCOUNTS, isGifted } from './gifted-players';
import { GIFTS, loadGift } from './gifts';

describe.each(Object.entries(GIFTED_ACCOUNTS))(
  'Le cadeau de %s',
  async (_, account) => {
    const story = await loadGift(account);
    itFollowsTheRules(story);
    itsPropsFitInTheBanner(story);
  },
);

describe('Les cadeaux', () => {
  it('vont aux trente joueurs les plus présents, dont les huit dieux', () => {
    const accounts = [
      ...Object.values(GOD_ACCOUNTS),
      ...Object.values(GIFTED_ACCOUNTS),
    ];
    expect(new Set(accounts).size).toBe(30);
    expect(accounts.every(isGifted)).toBe(true);
    expect(Object.keys(GIFTS).sort()).toEqual([...accounts].sort());
  });

  it('se reconnaissent au compte Minecraft, avec ou sans tirets', async () => {
    const account = 'D6BAB89C-9F41-4145-A576-F9061CBDB4F8';
    expect(isGifted(account)).toBe(true);
    const { STORY } = await import('./animations/gingersong');
    expect(await loadGift(account)).toBe(STORY);
  });

  it('font jouer à un dieu ce qu’il joue dans sa rangée', async () => {
    const { ICE_CUBES } =
      await import('../../membres/gods/animations/ice-cubes');
    const { animation } = await loadGift(GOD_ACCOUNTS.mrSolarius);
    expect(animation).toBe(ICE_CUBES);
  });

  it('sont tous différents', async () => {
    const stories = await Promise.all(Object.keys(GIFTS).map(loadGift));
    const captions = stories.map(({ animation }) => animation.caption);
    expect(new Set(captions).size).toBe(30);
  });

  it('ne vont pas aux autres', async () => {
    const someone = '00000000-0000-4000-8000-000000000001';
    expect(isGifted(someone)).toBe(false);
    expect(isGifted(null)).toBe(false);
    await expect(loadGift(someone)).rejects.toThrow();
  });
});
