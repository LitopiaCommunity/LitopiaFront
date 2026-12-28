import { LETTERS, LINE_DASHES, MISSING_CUBES } from './megastunt-props';

const CUBE = 1.78;
const BRICK_HEIGHT = 2.2;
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
      lines[4 - Math.floor(y / BRICK_HEIGHT)][column] = '#';
    }
  }
  return lines.map((line) => line.join(''));
}

describe('Le mot devant lequel MegaStunt réfléchit', () => {
  it('se lit d’abord LITOPIA', () => {
    expect(read(LETTERS)).toEqual([
      '#   # ### ### ### # ###',
      '#   #  #  # # # # # # #',
      '#   #  #  # # ### # ###',
      '#   #  #  # # #   # # #',
      '##  #  #  ### #   # # #',
    ]);
  });

  it('commence par un U, une fois le L et le I reliés', () => {
    const word = read([...LETTERS, MISSING_CUBES]);
    expect(word.map((line) => line.slice(0, 6))).toEqual([
      '#   # ',
      '#   # ',
      '#   # ',
      '#   # ',
      '##### ',
    ]);
  });

  it('tient, sur un téléphone, entre le bord de l’écran et la plaque', () => {
    const sides = LETTERS.flatMap(({ x, model }) =>
      model.flatMap(({ at, size }) => [
        x + at[0] - size[0] / 2,
        x + at[0] + size[0] / 2,
      ]),
    );
    expect(Math.min(...sides)).toBeGreaterThan(-29.5);
    expect(Math.max(...sides)).toBeLessThan(14);
  });

  it('reçoit un trait qui va du coin du L au pied du I', () => {
    const [, i] = LETTERS;
    const last = LINE_DASHES[LINE_DASHES.length - 1];
    expect(Math.abs(LINE_DASHES[0] - LEFT)).toBeLessThan(CUBE / 2);
    expect(Math.abs(last - i.x)).toBeLessThan(CUBE / 2);
  });
});
