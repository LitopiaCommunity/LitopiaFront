import { cardSpot, Edges, groupPins } from './pin-groups';

const pin = (id: string, x: number, y = 0, importance = 0) => ({
  id,
  x,
  y,
  importance,
});

describe('les groupes de lieux de l’Atlas', () => {
  it('réunit les lieux serrés sous le plus important, qui vient en premier', () => {
    const groups = groupPins([
      pin('ferme', 20),
      pin('ville', 40, 0, 60),
      pin('base', 60),
      pin('loin', 400),
    ]);
    expect([...groups]).toEqual([['ville', ['ville', 'base', 'ferme']]]);
  });

  it('laisse deux lieux côte à côte', () => {
    expect(groupPins([pin('a', 0), pin('b', 10)]).size).toBe(0);
  });

  it('ne compte chaque lieu qu’une fois, dans le groupe le plus proche', () => {
    const pins = [0, 10, 20, 90, 100, 110, 58].map((x) => pin(`p${x}`, x));
    const groups = groupPins([
      ...pins,
      pin('gauche', 5, 0, 9),
      pin('droite', 105, 0, 9),
    ]);
    const ids = [...groups.values()].flat();
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(9);
    expect(groups.get('droite')).toContain('p58');
  });

  it('ne dépend pas de l’ordre des repères', () => {
    const pins = [pin('a', 0), pin('b', 50), pin('c', 90), pin('d', 100)];
    expect(groupPins([...pins].reverse())).toEqual(groupPins(pins));
  });

  it('garde un lieu dans son groupe tant qu’il ne s’en éloigne pas vraiment', () => {
    const at = (x: number) => [pin('a', 0, 0, 9), pin('b', 5), pin('c', x)];
    const previous = groupPins(at(60));
    expect(previous.get('a')).toHaveLength(3);
    expect(groupPins(at(70)).size).toBe(0);
    expect(groupPins(at(70), previous)).toEqual(previous);
    expect(groupPins(at(85), previous).size).toBe(0);
  });
});

describe('la place du détail d’un groupe', () => {
  const FREE: Edges = { left: 376, right: 1280, top: 60, bottom: 600 };
  const numberAt = (x: number, y: number): Edges => ({
    left: x - 24,
    right: x + 24,
    top: y - 24,
    bottom: y + 24,
  });

  it('s’ouvre à droite du nombre, ou à gauche près du bord', () => {
    expect(cardSpot(numberAt(600, 200), FREE, 704)).toMatchObject({
      left: 636,
      top: 176,
    });
    const { left, width } = cardSpot(numberAt(1200, 200), FREE, 704);
    expect(left + width).toBe(1164);
  });

  it('monte depuis un nombre du bas, sans passer sous les boutons', () => {
    const spot = cardSpot(numberAt(600, 500), FREE, 704);
    expect(spot).toMatchObject({ bottom: 704 - 524, maxHeight: 524 - 72 });
    expect(spot).not.toHaveProperty('top');
  });

  it('se pose en bas d’un téléphone, sans cacher un nombre du haut', () => {
    const phone: Edges = { left: 0, right: 360, top: 60, bottom: 560 };
    expect(cardSpot(numberAt(30, 100), phone, 684)).toEqual({
      left: 12,
      width: 336,
      bottom: 684 - 548,
      maxHeight: 548 - 136,
    });
    expect(cardSpot(numberAt(340, 500), phone, 684).maxHeight).toBe(380);
    // Held sideways
    const low: Edges = { ...phone, bottom: 300 };
    expect(cardSpot(numberAt(180, 200), low, 684).maxHeight).toBe(216);
  });
});
