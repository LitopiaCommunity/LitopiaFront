import { itFollowsTheRules } from '../../../../testing/story-rules';
import { GOD_ACCOUNTS } from './god-list';
import { GOD_STORIES, loadGodStory } from './god-stories';

const NEW_GOD = '00000000-0000-4000-8000-000000000001';

describe.each([...Object.entries(GOD_ACCOUNTS), ['newGod', NEW_GOD]])(
  'L’histoire de %s',
  async (_, account) => itFollowsTheRules(await loadGodStory(account)),
);

describe('loadGodStory', () => {
  it('reconnaît un dieu à son compte Minecraft, avec ou sans tirets', async () => {
    const { APRIL_FOOL } = await import('./animations/april-fool');
    for (const account of [
      '99be58a87a22424dbd4e4cf691b8cc89',
      '99BE58A8-7A22-424D-BD4E-4CF691B8CC89',
    ]) {
      expect((await loadGodStory(account)).animation).toBe(APRIL_FOOL);
    }
  });

  it('fait saluer un nouveau dieu', async () => {
    const { animation } = await loadGodStory(NEW_GOD);
    expect(animation.caption).toBe('Un dieu de Litopia vous salue');
  });

  it('donne à chacun la sienne', async () => {
    const accounts = Object.values(GOD_ACCOUNTS);
    expect(Object.keys(GOD_STORIES).sort()).toEqual([...accounts].sort());
    const stories = await Promise.all(accounts.map(loadGodStory));
    const captions = stories.map(({ animation }) => animation.caption);
    expect(new Set(captions).size).toBe(accounts.length);
  });
});
