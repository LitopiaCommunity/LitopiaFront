import { ATLASES } from '../../../testing/archive/views';
import { landmarksOf } from './atlas-places';

const { places } = ATLASES.rich;

describe('les lieux de l’Atlas', () => {
  it('mettent en avant ceux qui comptent, avec une image', () => {
    const landmarks = landmarksOf(places, 3);
    expect(landmarks.map(({ id }) => id)).toContain('s4-spawn');
    expect(landmarks.every(({ thumb }) => thumb)).toBe(true);
    expect(landmarksOf([], 3)).toEqual([]);
  });
});
