import { LISTS } from '../../../../testing/archive/views';
import { Circle, circleTree, isLost, seasonsOf } from '../circle-tree';
import { CircleState, Color, dotOf, lookOf, Palette } from './circle-look';

const { circles, byId } = circleTree(seasonsOf(LISTS.circles));
const PALETTE: Palette = {
  ground: [10, 10, 10],
  card: [30, 30, 40],
  edge: [0, 0, 0],
  text: [255, 255, 255],
  families: {
    homes: [210, 142, 5],
    trade: [226, 77, 139],
    works: [11, 143, 90],
    landmarks: [51, 140, 237],
    other: [138, 146, 156],
  },
};
const CALM: CircleState = {
  isHovered: false,
  isChosen: false,
  isFocused: false,
  isDimmed: false,
};
const look = (circle: Circle, size: number, state = CALM) =>
  lookOf(circle, size, PALETTE, state);
const isLeaf = ({ children }: Circle) => children.length === 0;
const found = circles.find((circle) => isLeaf(circle) && !isLost(circle))!;
const lost = circles.find((circle) => isLeaf(circle) && isLost(circle))!;

describe('l’apparence d’un cercle', () => {
  it('écrit une couleur comme le navigateur la garde', () => {
    expect(dotOf([1, 2, 3] as Color)).toBe(0xff030201);
  });

  it('donne à une saison un fond plus clair que le creux où elle est posée', () => {
    const { floor } = look(byId.get('s4')!, 200);

    expect(floor & 255).toBeGreaterThan(PALETTE.ground[0]);
  });

  it('garde les pointillés pour un lieu perdu', () => {
    expect(look(lost, 30).dash).not.toBeNull();
    expect(look(found, 30).dash).toBeNull();
  });

  it('entoure le cercle choisi de la couleur du texte', () => {
    const white = dotOf(PALETTE.text);

    for (const circle of [byId.get('s4')!, found, lost]) {
      expect(look(circle, 60).bands[0]?.lit).not.toBe(white);
      const chosen = look(circle, 60, { ...CALM, isChosen: true });
      expect(chosen.bands[0].lit).toBe(white);
      expect(chosen.dash).toBeNull();
    }
  });

  it('change un cercle sous la souris ou d’un autre type', () => {
    const { floor } = look(found, 30);

    expect(look(found, 30, { ...CALM, isHovered: true }).floor).not.toBe(floor);
    expect(look(found, 30, { ...CALM, isDimmed: true }).floor).not.toBe(floor);
  });
});
