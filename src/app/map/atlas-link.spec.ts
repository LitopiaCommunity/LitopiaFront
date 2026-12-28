import { PlacePosition } from '../apis/archive-api';
import { atlasLinkTo } from './atlas-link';

const at = (dimension: PlacePosition['dimension']) => ({
  place: 's4-hub',
  coord: { x: 1, y: 2, z: 3, dimension },
});

describe('le lien vers l’Atlas', () => {
  it('ouvre le monde du lieu, sur ce lieu', () => {
    expect(atlasLinkTo(at('overworld'), 's4')).toEqual({
      path: '/carte/s4',
      query: { lieu: 's4-hub' },
    });
  });

  it('dit la dimension quand ce n’est pas la surface', () => {
    expect(atlasLinkTo(at('nether'), 's4').query).toEqual({
      lieu: 's4-hub',
      dimension: 'nether',
    });
  });
});
