import { SEASONS } from '../../testing/archive/views';
import { Media, MediaTag } from '../apis/archive-api';
import { largestFirst, sizeOf } from './screen-pictures';

const [model] = SEASONS.rich.media;
const tagged = (...tags: MediaTag[]): Media => ({ ...model, tags });

describe('les images d’écran', () => {
  it('sont les sites, les messages, les logos et ce qui n’est pas du jeu', () => {
    for (const tag of ['site-web', 'discord', 'logo', 'autre'] as const) {
      expect(sizeOf(tagged(tag, 'annotation'))).toBe('small');
    }
  });

  it('ne sont ni du Minecraft ni de la vie réelle, même avec un logo dessus', () => {
    expect(sizeOf(tagged('screenshot', 'logo'))).toBe('large');
    expect(sizeOf(tagged('gameplay', 'discord'))).toBe('large');
    expect(sizeOf(tagged('autre', 'shader'))).toBe('large');
    expect(sizeOf(tagged('irl', 'autre'))).toBe('large');
    expect(sizeOf(tagged('carte', 'annotation'))).toBe('large');
  });

  it('ne se devinent pas sans étiquette, et une vidéo n’en est pas une', () => {
    expect(sizeOf(tagged())).toBe('large');
    expect(sizeOf({ ...tagged('autre'), kind: 'video' })).toBe('large');
  });

  it('mettent en taille moyenne les bandes découpées dans le jeu : une ligne du chat', () => {
    const chat = tagged('gameplay');
    expect(sizeOf({ ...chat, ratio: 12 })).toBe('medium');
    expect(sizeOf({ ...chat, w: 900, h: 80 })).toBe('medium');
    expect(sizeOf({ ...chat, ratio: 4 })).toBe('large');
  });

  it('laissent en petit les bandes d’un site ou d’un chat, étiquetées ou non', () => {
    expect(sizeOf({ ...tagged('discord'), ratio: 12 })).toBe('small');
    expect(sizeOf({ ...tagged(), ratio: 12 })).toBe('small');
  });

  it('laissent en grand des vues côte à côte d’un bâtiment ou d’un paysage', () => {
    const views = { ...tagged('gameplay', 'nether', 'batiment'), ratio: 4.2 };
    expect(sizeOf(views)).toBe('large');
  });

  it('vont de la plus grande à la plus petite, sans changer leur ordre', () => {
    const media = [
      { ...tagged('discord'), id: 'a' },
      { ...tagged('gameplay'), ratio: 8, id: 'e' },
      { ...tagged('screenshot'), id: 'b' },
      { ...tagged('site-web'), id: 'c' },
      { ...tagged(), id: 'd' },
    ];
    expect(largestFirst(media).map(({ id }) => id)).toEqual([
      'b',
      'd',
      'e',
      'a',
      'c',
    ]);
  });
});
