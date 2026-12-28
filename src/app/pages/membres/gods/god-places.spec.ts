import { placesIn } from './god-places';

describe('placesIn', () => {
  /** The browser of the tests lays nothing out: these are the boxes of the elements. */
  function box(
    tag: string,
    [left, top, width, height]: readonly [number, number, number, number],
    parent: HTMLElement,
  ) {
    const element = document.createElement(tag);
    parent.append(element);
    const sizes = {
      offsetLeft: left,
      offsetTop: top,
      offsetWidth: width,
      offsetHeight: height,
      offsetParent: parent,
    };
    for (const [name, value] of Object.entries(sizes)) {
      Object.defineProperty(element, name, { value });
    }
    return element;
  }

  it('mesure les statues, et ne prend pas la petite tête de repli pour l’une d’elles', () => {
    const row = document.createElement('div');
    const canvas = box('div', [-12, -120, 400, 400], row);
    const missing = box('li', [0, 0, 150, 240], row);
    box('img', [40, 90, 72, 72], missing);
    const pedestal = box('li', [166, 0, 150, 240], row);
    box('img', [30, 4, 88, 176], pedestal).className = 'statue';

    expect(placesIn(row, canvas)).toEqual([
      { x: 87, bottom: 360, height: 240, hasPicture: false },
      { x: 252, bottom: 300, height: 176, hasPicture: true },
    ]);
  });
});
