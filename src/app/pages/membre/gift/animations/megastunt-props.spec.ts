import { LETTERS, RUBBED_CUBE } from './megastunt-props';

const CUBE = 1.72;
const LEFT = LETTERS[0].x + Math.min(...frontsOf(LETTERS[0]).map(([x]) => x));

type Letter = (typeof LETTERS)[number];

/** The white face of each cube, that is what the visitor reads. */
function frontsOf({ model }: Letter): [x: number, y: number][] {
  return model
    .filter(({ isLit }) => isLit)
    .map(({ at: [x, y] }): [number, number] => [x, y]);
}

/** What is written, from top to bottom, one sign for each cube. */
function read(letters: readonly Letter[]): string[] {
  const lines = Array.from({ length: 5 }, () => Array<string>(23).fill(' '));
  for (const letter of letters) {
    for (const [x, y] of frontsOf(letter)) {
      const column = Math.round((letter.x + x - LEFT) / CUBE);
      lines[4 - Math.floor(y / CUBE)][column] = '#';
    }
  }
  return lines.map((line) => line.join(''));
}

describe('Le mot que gomme MegaStunt', () => {
  it('commence par un U, tant que le cube est là', () => {
    const word = read([...LETTERS, RUBBED_CUBE]);
    expect(word.map((line) => line.slice(0, 6))).toEqual([
      '#   # ',
      '#   # ',
      '#   # ',
      '#   # ',
      '##### ',
    ]);
  });

  it('se lit LITOPIA, une fois le cube parti', () => {
    expect(read(LETTERS)).toEqual([
      '#   # ### ### ### # ###',
      '#   #  #  # # # # # # #',
      '#   #  #  # # ### # ###',
      '#   #  #  # # #   # # #',
      '### #  #  ### #   # # #',
    ]);
  });
});
