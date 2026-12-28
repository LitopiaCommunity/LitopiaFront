import { SearchEntry } from '../apis/archive-api';
import searchIndex from '../../testing/archive/v1/search.json';
import { groupResults } from './search-groups';
import {
  drawEntry,
  isSearchable,
  search,
  SearchDocument,
  toDocument,
} from './search-ranking';

const DOCUMENTS = (searchIndex as SearchEntry[]).map(toDocument);

function idsFor(query: string, documents: SearchDocument[] = DOCUMENTS) {
  return search(documents, query).map(({ entry }) => entry.id);
}

function place(name: string, changes: Partial<SearchEntry> = {}): SearchEntry {
  return {
    type: 'place',
    id: `id-${name}`,
    slug: `id-${name}`,
    name,
    aliases: [],
    oldIds: [],
    season: 's4',
    seasonName: 'Saison 4',
    kind: 'monument',
    date: null,
    thumb: null,
    picture: null,
    weight: 10,
    ...changes,
  };
}

function namesFor(query: string, entries: SearchEntry[]) {
  return search(entries.map(toDocument), query).map(({ entry }) => entry.name);
}

describe('search', () => {
  it('trouve « maison dreidro » : une base est aussi une maison', () => {
    expect(idsFor('maison dreidro')).toEqual([
      's4-base-de-dreidro-et-itsvmade',
    ]);
    expect(idsFor('dreidro, maison de')).toEqual(idsFor('maison dreidro'));
  });

  it('trouve l’événement qui a absorbé c055', () => {
    expect(idsFor('c055')).toEqual(['c011']);
    expect(idsFor('C055')).toEqual(['c011']);
  });

  it('trouve un joueur par un ancien pseudo, et dit lequel', () => {
    const [found] = search(DOCUMENTS, 'pointeuse');
    expect(found.entry.name).toBe('Titis');
    expect(found.alias).toBe('pointeuse');
    expect(search(DOCUMENTS, 'Wehttam1024')[0]).toMatchObject({
      entry: { name: 'BushiMizo' },
      alias: 'Wehttam1024',
    });
  });

  it('ne parle pas des autres noms quand le nom suffit', () => {
    expect(search(DOCUMENTS, 'miette')[0]).toMatchObject({
      entry: { name: 'Miette_2_Pain' },
      alias: null,
    });
  });

  it('ne tient compte ni des accents, ni des capitales, ni de la ponctuation', () => {
    expect(idsFor('CATHEDRALE NOIRE')).toHaveLength(1);
    expect(idsFor('alexiis')).toEqual(['alexiis']);
    expect(idsFor('_Alexiis_')).toEqual(['alexiis']);
    expect(idsFor('noël')).toEqual(idsFor('noel'));
    expect(namesFor('coeur', [place('Cœur de la ville')])).toHaveLength(1);
  });

  it('range du plus exact au plus vague', () => {
    const names = [
      'Le grand phare',
      'Phare du port',
      'Phare',
      'Télépharemique',
      'Tour rouge',
    ];
    const entries = names.map((name) => place(name)).reverse();
    entries[0].aliases = ['Ancien phare du nord'];

    expect(namesFor('phare', entries)).toEqual([
      'Phare',
      'Phare du port',
      'Le grand phare',
      'Télépharemique',
      'Tour rouge',
    ]);
  });

  it('à égalité, commence par la fiche la plus riche', () => {
    const entries = [
      place('Phare nord', { weight: 5 }),
      place('Phare sud', { weight: 80 }),
    ];
    expect(namesFor('phare', entries)).toEqual(['Phare sud', 'Phare nord']);
  });

  it('précise avec la saison ou le type, sans donner toute la saison', () => {
    const entries = [
      place('Phare nord'),
      place('Phare sud', { season: 's8', seasonName: 'Saison 8' }),
    ];
    expect(namesFor('phare saison 8', entries)).toEqual(['Phare sud']);
    expect(namesFor('saison 8', entries)).toEqual([]);
    expect(namesFor('monument', entries)).toEqual([]);
  });

  it('trouve un type de lieu dans une saison, après les noms', () => {
    const entries = [
      place('Phare sud', { season: 's8', seasonName: 'Saison 8' }),
      place('Phare nord'),
      place('Le monument de la saison 4', { kind: 'autre' }),
    ];
    expect(namesFor('monument saison 4', entries)).toEqual([
      'Le monument de la saison 4',
      'Phare nord',
    ]);
  });

  it('commence par le joueur dont le mot est une partie du pseudo', () => {
    const player = { type: 'player', season: null, kind: null } as const;
    const entries = [
      place('Solarius passe la main', { type: 'event', weight: 100 }),
      place('MrSolarius', player),
      place('LeSolariusien', player),
    ];
    expect(namesFor('solarius', entries)).toEqual([
      'MrSolarius',
      'Solarius passe la main',
      'LeSolariusien',
    ]);
  });

  it('attend deux lettres', () => {
    expect(isSearchable(' d ')).toBe(false);
    expect(isSearchable('« »')).toBe(false);
    expect(idsFor('d')).toEqual([]);
    expect(isSearchable('dr')).toBe(true);
  });
});

describe('groupResults', () => {
  it('commence par le type de la meilleure réponse', () => {
    const groups = groupResults(search(DOCUMENTS, 'dreidro'));
    expect(groups.map(({ title }) => title)).toEqual([
      'Joueurs',
      'Lieux',
      'Lieux en créatif',
    ]);
  });

  it('garde le créatif à la fin, même pour un nom exact', () => {
    const entries = [
      place('Phare', { season: 'crea-2019-2021' }),
      place('Le grand phare'),
    ];
    const groups = groupResults(search(entries.map(toDocument), 'phare'));
    expect(groups.map(({ key }) => key)).toEqual(['place', 'creative']);
  });
});

describe('drawEntry', () => {
  const entries = [
    place('vide', { weight: 1 }),
    place('riche', { weight: 3 }),
    place('nulle', { weight: 0 }),
  ];

  it('favorise les fiches qui ont du contenu', () => {
    // 1 chance contre 9
    expect(drawEntry(entries, 0)?.name).toBe('vide');
    expect(drawEntry(entries, 0.09)?.name).toBe('vide');
    expect(drawEntry(entries, 0.11)?.name).toBe('riche');
    expect(drawEntry(entries, 0.999)?.name).toBe('riche');
  });

  it('ne tire rien d’une liste vide', () => {
    expect(drawEntry([], 0.5)).toBeUndefined();
  });
});
