import { tempoIn } from './tempo';

describe('tempoIn', () => {
  it.each([
    ['', 1],
    ['?tempo=2', 2],
    ['?a=b&tempo=1.5', 1.5],
    ['?tempo=', 1],
    ['?tempo=0', 1],
    ['?tempo=-2', 1],
    ['?tempo=1000', 1],
    ['?tempo=vite', 1],
  ])('« %s » donne %d', (query, tempo) => {
    expect(tempoIn(query)).toBe(tempo);
  });
});
