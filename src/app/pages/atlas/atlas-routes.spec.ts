import { ATLASES } from '../../../testing/archive/views';
import { Route } from '../../apis/archive-api';
import { linesOf, middleOf, routeLayers } from './atlas-routes';

const [model] = ATLASES.rich.routes;

function route(change: Partial<Route>): Route {
  return { ...model, network: null, ...change };
}

describe('les chemins de l’Atlas', () => {
  it('se rangent par réseau quand l’archive en connaît, sinon par revêtement', () => {
    const byNetwork = routeLayers([
      route({ network: 'Anciens chemins' }),
      route({ network: 'Réseau du hub' }),
      route({ network: 'Réseau du hub' }),
      route({}),
    ]);
    expect(
      byNetwork.map(({ label, routes }) => [label, routes.length]),
    ).toEqual([
      ['Réseau du hub', 2],
      ['Anciens chemins', 1],
      ['Autres routes', 1],
    ]);
    expect(new Set(byNetwork.map(({ color }) => color)).size).toBe(3);

    const byKind = routeLayers([
      route({ kind: 'rail' }),
      route({ kind: 'glace' }),
    ]);
    expect(byKind.map(({ label }) => label)).toEqual([
      'Voies ferrées',
      'Routes de glace',
    ]);
    expect(routeLayers([])).toEqual([]);
  });

  it('coupent en pointillés ce qui n’est pas sûr', () => {
    const points = [
      [0, 64, 0],
      [100, 64, 0],
    ];
    const [sure, ...dashes] = linesOf(
      route({
        segments: [
          { kind: 'trace', type: 'chemin', points },
          { kind: 'suppose', type: 'chemin', points },
        ],
      }),
    );
    expect(sure).toMatchObject({ isSure: true, points });
    expect(dashes.length).toBeGreaterThan(5);
    expect(dashes.every(({ isSure }) => !isSure)).toBe(true);
    expect(dashes.at(-1)!.points[1][0]).toBeLessThanOrEqual(100);
  });

  it('n’ont pas des milliers de tirets, même au bout du monde', () => {
    const lines = linesOf(
      route({
        segments: [
          {
            kind: 'suppose',
            type: 'chemin',
            points: [
              [0, 64, 0],
              [0, 64, 1_000_000],
            ],
          },
        ],
      }),
    );
    expect(lines.length).toBeLessThanOrEqual(61);
  });

  it('portent leur nom au milieu de leur longueur', () => {
    const segments: Route['segments'] = [
      {
        kind: 'trace',
        type: 'chemin',
        points: [
          [0, 60, 0],
          [10, 60, 0],
          [10, 80, 30],
        ],
      },
    ];
    expect(middleOf(route({ segments }))[0]).toBe(10);
    expect(middleOf(route({ segments }))[2]).toBeCloseTo(10);
  });
});
