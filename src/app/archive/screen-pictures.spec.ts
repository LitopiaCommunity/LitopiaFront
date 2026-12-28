import { SEASONS } from '../../testing/archive/views';
import { Media, MediaTag } from '../apis/archive-api';
import { isFromScreen, screensLast } from './screen-pictures';

const [model] = SEASONS.rich.media;
const tagged = (...tags: MediaTag[]): Media => ({ ...model, tags });

describe('les images d’écran', () => {
  it('sont les sites, les messages, les logos et ce qui n’est pas du jeu', () => {
    for (const tag of ['site-web', 'discord', 'logo', 'autre'] as const) {
      expect(isFromScreen(tagged(tag, 'annotation'))).toBe(true);
    }
  });

  it('ne sont ni du Minecraft ni de la vie réelle, même avec un logo dessus', () => {
    expect(isFromScreen(tagged('screenshot', 'logo'))).toBe(false);
    expect(isFromScreen(tagged('gameplay', 'discord'))).toBe(false);
    expect(isFromScreen(tagged('autre', 'shader'))).toBe(false);
    expect(isFromScreen(tagged('irl', 'autre'))).toBe(false);
    expect(isFromScreen(tagged('carte', 'annotation'))).toBe(false);
  });

  it('ne se devinent pas sans étiquette, et une vidéo n’en est pas une', () => {
    expect(isFromScreen(tagged())).toBe(false);
    expect(isFromScreen({ ...tagged('autre'), kind: 'video' })).toBe(false);
  });

  it('sont aussi les bandes découpées dans le jeu : une ligne du chat', () => {
    const chat = tagged('gameplay');
    expect(isFromScreen({ ...chat, ratio: 12 })).toBe(true);
    expect(isFromScreen({ ...chat, w: 900, h: 80 })).toBe(true);
    expect(isFromScreen({ ...chat, ratio: 1.78 })).toBe(false);
  });

  it('ne sont pas des vues côte à côte d’un bâtiment ou d’un paysage', () => {
    const views = { ...tagged('gameplay', 'nether', 'batiment'), ratio: 4.2 };
    expect(isFromScreen(views)).toBe(false);
  });

  it('viennent après les autres, sans changer leur ordre', () => {
    const media = [
      { ...tagged('discord'), id: 'a' },
      { ...tagged('screenshot'), id: 'b' },
      { ...tagged('site-web'), id: 'c' },
      { ...tagged(), id: 'd' },
    ];
    expect(screensLast(media).map(({ id }) => id)).toEqual([
      'b',
      'd',
      'a',
      'c',
    ]);
  });
});
