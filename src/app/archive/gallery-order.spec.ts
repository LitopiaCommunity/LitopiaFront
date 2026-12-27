import { SEASONS } from '../../testing/archive/views';
import { Media } from '../apis/archive-api';
import { galleryOf, unseenFirst } from './gallery-order';

const [model] = SEASONS.rich.media;
const image = (id: string, thumb: string | null): Media => ({
  ...model,
  id,
  thumb,
});

describe('l’ordre d’une galerie', () => {
  const a = image('a', 'a.webp');
  const b = image('b', 'b.webp');
  const video = image('video', null);

  it('commence par ce que la page n’a pas encore montré', () => {
    expect(unseenFirst([a, b], ['a.webp', null])).toEqual([b, a]);
    expect(galleryOf([a, b], ['a.webp'])).toEqual([b, a]);
  });

  it('ne prend pas un média sans vignette pour un média déjà vu', () => {
    expect(galleryOf([video], [null])).toEqual([video]);
  });

  it('disparaît quand la page a déjà tout montré', () => {
    expect(galleryOf([a, b], ['a.webp', 'b.webp'])).toEqual([]);
    expect(galleryOf([], [])).toEqual([]);
  });
});
