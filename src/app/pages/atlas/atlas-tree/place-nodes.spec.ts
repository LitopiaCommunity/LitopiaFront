import { ATLASES } from '../../../../testing/archive/views';
import { AtlasPlace, PlaceType } from '../../../apis/archive-api';
import {
  countPlaces,
  highlighted,
  linesOf,
  placeForest,
  PlaceNode,
  searchForest,
  wayUp,
} from './place-nodes';

const { places } = ATLASES.rich;
const ALL: ReadonlySet<PlaceType> = new Set();

const place = (
  id: string,
  parent: string | null,
  dimension: 'overworld' | 'nether' | null = 'overworld',
  type: PlaceType = 'autre',
): AtlasPlace => ({
  id,
  name: id,
  type,
  parent,
  eventCount: 0,
  thumb: null,
  picture: null,
  coord: dimension && { x: 0, y: 64, z: 0, dimension },
  view: null,
});

/** « 2 s4-hell-s-place »: the level, then the place. */
const written = (nodes: readonly PlaceNode[]) =>
  linesOf(nodes, () => true).map(
    ({ node, level }) =>
      `${level} ${node.place.id}${node.isContext ? ' (contexte)' : ''}`,
  );

describe('l’arbre des lieux', () => {
  it('range chaque lieu sous celui qui le contient, à tous les niveaux', () => {
    const { main, others } = placeForest(places, {
      dimension: 'overworld',
      hiddenTypes: ALL,
    });
    expect(written(main).slice(0, 5)).toEqual([
      '1 s4-spawn',
      '2 s4-zone-commerciale',
      '3 s4-hell-s-place',
      '3 s4-forge-des-commeres',
      '2 s4-mairie-du-spawn',
    ]);
    expect(main[0].inside).toBe(5);
    expect(written(others)).toContain('1 s4-raptor-topia');
  });

  it('garde ce qu’un lieu contient ailleurs, et ce qui contient les lieux d’ici', () => {
    const world = [
      place('base', null),
      place('ferme', 'base', 'nether'),
      place('réserve', 'ferme', 'nether'),
      place('cave', 'base', null),
      place('perdu', null, null),
      place('ailleurs', null, 'nether'),
    ];
    const overworld = placeForest(world, {
      dimension: 'overworld',
      hiddenTypes: ALL,
    });
    expect(written(overworld.main)).toEqual([
      '1 base',
      '2 ferme',
      '3 réserve',
      '2 cave',
    ]);
    expect(overworld.main[0].children.map(({ detail }) => detail)).toEqual([
      'Nether',
      'Position inconnue',
    ]);
    expect(written(overworld.lost)).toEqual(['1 perdu']);

    const nether = placeForest(world, {
      dimension: 'nether',
      hiddenTypes: ALL,
    });
    expect(written([...nether.main, ...nether.others])).toEqual([
      '1 base (contexte)',
      '2 ferme',
      '3 réserve',
      '1 ailleurs',
    ]);
  });

  it('garde le chemin vers un lieu dont le parent est masqué', () => {
    const { main } = placeForest(
      [place('ville', null, 'overworld', 'ville'), place('ambassade', 'ville')],
      { dimension: 'overworld', hiddenTypes: new Set(['ville']) },
    );
    expect(written(main)).toEqual(['1 ville (contexte)', '2 ambassade']);
    expect(countPlaces(main)).toBe(1);
  });

  it('se cherche sans accent ni ordre, et garde les parents de ce qu’il trouve', () => {
    const found = searchForest(places, 'economique CENTRE', 'overworld');
    expect(written(found)).toEqual([
      '1 s4-spawn (contexte)',
      '2 s4-mairie-du-spawn (contexte)',
      '3 s4-centre-economique-de-la-tour-administrative',
    ]);
    expect(countPlaces(found)).toBe(1);
    expect(searchForest(places, 'rien de tel', null)).toEqual([]);
  });

  it('ne tourne pas en rond si deux lieux se contiennent', () => {
    const loop = [place('a', 'b'), place('b', 'a')];
    expect(wayUp('a', loop).map(({ id }) => id)).toEqual(['a', 'b']);
    expect(
      placeForest(loop, { dimension: null, hiddenTypes: ALL }).main,
    ).toEqual([]);
  });

  it('montre les mots trouvés, avec leurs accents', () => {
    expect(highlighted('Église de Xilidia', 'eglise xili')).toEqual([
      { text: 'Église', isFound: true },
      { text: ' de ', isFound: false },
      { text: 'Xili', isFound: true },
      { text: 'dia', isFound: false },
    ]);
  });
});
