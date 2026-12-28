import { LISTS } from '../../../testing/archive/views';
import {
  CircleLabel,
  circleLabels,
  Frame,
  picturedCircles,
  TextWidth,
} from './circle-labels';
import { circleTree, seasonsOf } from './circle-tree';
import { circleAround, viewOf } from './circle-view';

const textWidth: TextWidth = (text, fontSize) => text.length * fontSize * 0.6;
const { root, circles, byId } = circleTree(seasonsOf(LISTS.circles));

function labelsOn(id: string, frame: Frame): CircleLabel[] {
  const view = viewOf(byId.get(id)!);
  return circleLabels(
    circles,
    circleAround(root, view),
    view,
    frame,
    textWidth,
  );
}

/** Without the frame of the names: less than what the page really takes. */
function boxOf({ lines, fontSize, x, y }: CircleLabel) {
  const width = Math.max(...lines.map((line) => textWidth(line, fontSize)));
  const height = lines.length * fontSize;
  return [x - width / 2, x + width / 2, y - height / 2, y + height / 2];
}

describe('les noms sur les cercles', () => {
  it.each([
    ['', { width: 820, height: 560 }],
    ['', { width: 375, height: 375 }],
    ['s4', { width: 1250, height: 830 }],
    ['s4', { width: 375, height: 375 }],
    ['kraftopia', { width: 820, height: 560 }],
  ])('ne se recouvrent jamais (%s, %o)', (id, frame) => {
    const boxes = labelsOn(id, frame).map(boxOf);

    expect(boxes.length).toBeGreaterThan(0);
    boxes.forEach(([left, right, top, bottom], index) => {
      expect(left).toBeGreaterThanOrEqual(-frame.width / 2);
      expect(right).toBeLessThanOrEqual(frame.width / 2);
      for (const other of boxes.slice(index + 1)) {
        const isApart =
          left >= other[1] ||
          other[0] >= right ||
          top >= other[3] ||
          other[2] >= bottom;
        expect(isApart).toBe(true);
      }
    });
  });

  it('coupe un nom entre ses mots, et l’omet s’il ne tient pas', () => {
    const labels = labelsOn('kraftopia', { width: 820, height: 560 });
    const inside = labels.filter(({ kind }) => kind === 'inside');

    for (const { id, lines } of inside) {
      expect(lines.join(' ')).toBe(byId.get(id)!.name);
    }
    expect(
      labelsOn('kraftopia', { width: 90, height: 90 }).every(
        ({ kind }) => kind === 'world',
      ),
    ).toBe(true);
  });

  it('nomme sur deux lignes un ensemble trop étroit pour une seule', () => {
    const edges = [280, 330, 375, 450].flatMap((side) =>
      labelsOn('s4', { width: side, height: side }).filter(
        ({ kind }) => kind === 'edge',
      ),
    );

    expect(edges.some(({ lines }) => lines.length === 2)).toBe(true);
    for (const { id, lines } of edges) {
      expect(lines.length).toBeLessThanOrEqual(2);
      expect(lines.join(' ')).toBe(byId.get(id)!.name);
    }
  });

  it('ne montre les images qu’en approchant', () => {
    const frame = { width: 820, height: 560 };
    const kraftopia = viewOf(byId.get('kraftopia')!);

    expect(
      picturedCircles(circles, viewOf(byId.get('s4')!), {
        width: 100,
        height: 100,
      }),
    ).toEqual([]);
    expect(picturedCircles(circles, kraftopia, frame).length).toBeGreaterThan(
      5,
    );
  });
});
