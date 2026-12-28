import { LISTS } from '../../../../testing/archive/views';
import { linkedGroups, neighbourhood } from './network';
import {
  Format,
  LaidGroup,
  NARROW,
  overlap,
  sizeOf,
  WEB,
  WIDE,
} from './geometry';
import { NetworkLayout, starLayout, webLayout } from './network-layout';

/** The pairs of groups whose names touch each other. */
function overlaps(
  groups: readonly LaidGroup[],
  layout: NetworkLayout,
  format: Format,
): string[] {
  const placed = groups.map((group, index) => {
    const { x, y } = layout.groups[index];
    return {
      size: sizeOf(group, format),
      spot: { x: (x / 100) * format.width, y },
    };
  });
  return placed.flatMap((one, i) =>
    placed
      .slice(i + 1)
      // Half a pixel, for the rounded percents
      .filter((other) =>
        overlap(one.size, one.spot, other.size, other.spot, -0.5),
      )
      .map((other) => `${one.size.id} / ${other.size.id}`),
  );
}

function isInside(layout: NetworkLayout, format: Format): boolean {
  const half = (format.nodeWidth / 2 / format.width) * 100;
  return layout.groups.every(
    ({ x, y }) =>
      x >= half - 0.1 && x <= 100.1 - half && y > 0 && y < layout.height,
  );
}

const LONG_NAME = 'Société Nationale des Chemins de l’Est';

describe('la place des groupes liés', () => {
  const FORMATS: [string, Format][] = [
    ['téléphone', NARROW],
    ['grand écran', WIDE],
  ];

  describe.each(FORMATS)('en étoile, sur %s', (_, format) => {
    it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])(
      'ne superpose rien autour d’un groupe qui a %i voisins',
      (count) => {
        const groups = Array.from({ length: count + 1 }, (_, index) => ({
          id: `g${index}`,
          name: LONG_NAME,
          detail: 'maison mère, prédécesseur',
        }));
        const lines = groups.slice(1).map(({ id }) => ({ from: 'g0', to: id }));
        const layout = starLayout(groups, lines, [], format);

        expect(overlaps(groups, layout, format)).toEqual([]);
        expect(isInside(layout, format)).toBe(true);
      },
    );

    it('place les événements sur les traits, hors des noms', () => {
      const groups = [
        { id: 'a', name: 'LICorp' },
        { id: 'b', name: 'Union Litopiste' },
        { id: 'c', name: 'Principauté de Xilidia' },
        { id: 'd', name: 'Litodieux' },
      ];
      const lines = groups.slice(1).map(({ id }) => ({ from: 'a', to: id }));
      const { dots, groups: places } = starLayout(
        groups,
        lines,
        [0, 9, 1, 0],
        format,
      );

      expect(dots.map(({ length }) => length > 0)).toEqual([
        false,
        true,
        true,
        false,
      ]);
      expect(dots[1].length).toBeLessThanOrEqual(3);
      for (const [index, group] of [1, 2].entries()) {
        for (const { x, y } of dots[index + 1]) {
          const part = (y - places[0].y) / (places[group].y - places[0].y);
          const along = places[0].x + (places[group].x - places[0].x) * part;
          expect(part).toBeGreaterThan(0);
          expect(part).toBeLessThan(1);
          expect(x).toBeCloseTo(along, 0);
        }
      }
    });
  });

  it('écarte les deux relations des mêmes groupes, dans un sens ou dans l’autre', () => {
    const { lines } = starLayout(
      [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
      ],
      [
        { from: 'a', to: 'b' },
        { from: 'b', to: 'a' },
      ],
      [],
      WIDE,
    );
    expect(lines[0].dy).toBe(-lines[1].dy);
    expect(Math.abs(lines[0].dy - lines[1].dy)).toBeGreaterThan(5);
  });

  it('tient les vraies alliances de chaque groupe', () => {
    for (const { id } of LISTS.factions.groups) {
      const groups = neighbourhood(id, LISTS.factions, [], null).map(
        ({ group, name }) => ({ id: group.id, name }),
      );
      const lines = LISTS.factions.ties.filter(
        ({ from, to }) => from === id || to === id,
      );
      for (const [, format] of FORMATS) {
        const layout = starLayout(groups, lines, [], format);
        expect(overlaps(groups, layout, format)).toEqual([]);
      }
    }
  });

  it('tient le réseau entier, toujours de la même façon', () => {
    const groups = linkedGroups(null, LISTS.factions).map(
      ({ group, name }) => ({
        id: group.id,
        name,
      }),
    );
    const layout = webLayout(groups, LISTS.factions.ties);

    expect(groups).toHaveLength(23);
    expect(overlaps(groups, layout, WEB)).toEqual([]);
    expect(isInside(layout, WEB)).toBe(true);
    expect(webLayout(groups, LISTS.factions.ties)).toEqual(layout);
  });

  it('tient le réseau de chaque saison', () => {
    const seasons = new Set(
      LISTS.factions.ties.flatMap(({ seasons }) => seasons),
    );
    for (const season of seasons) {
      const ties = LISTS.factions.ties.filter((tie) =>
        tie.seasons.includes(season),
      );
      const groups = linkedGroups(null, { ...LISTS.factions, ties }).map(
        ({ group, name }) => ({ id: group.id, name }),
      );
      expect(overlaps(groups, webLayout(groups, ties), WEB)).toEqual([]);
    }
  });
});
