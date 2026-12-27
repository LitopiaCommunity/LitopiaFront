import {
  EVENTS,
  GROUPS,
  PLACES,
  PLAYERS,
  SEASONS,
  WORLDS,
} from '../../testing/archive/views';
import { SeasonPage } from '../apis/archive-api';
import {
  eventData,
  groupData,
  placeData,
  playerData,
  seasonData,
  worldData,
} from './structured-data';

type Node = Record<string, unknown>;

const SUMMARY = { description: 'Une description' };

function nodesOf(data: object): Node[] {
  return (data as { '@graph': Node[] })['@graph'];
}

describe('les données structurées', () => {
  it('donnent à chaque fiche son type et son fil d’Ariane', () => {
    const types = [
      seasonData(SEASONS.rich, SUMMARY),
      eventData(EVENTS.rich, SUMMARY),
      placeData(PLACES.rich, SUMMARY),
      groupData(GROUPS.rich, SUMMARY),
      playerData(PLAYERS.rich, SUMMARY),
      worldData(WORLDS.rich, SUMMARY),
    ].map((data) => nodesOf(data).map((node) => node['@type']));

    expect(types).toEqual([
      ['CreativeWorkSeason', 'BreadcrumbList'],
      ['Article', 'BreadcrumbList'],
      ['Article', 'BreadcrumbList'],
      ['Organization', 'BreadcrumbList'],
      ['ProfilePage', 'BreadcrumbList'],
      ['CollectionPage', 'BreadcrumbList'],
    ]);
  });

  it('mènent de la liste à la fiche', () => {
    const [, breadcrumbs] = nodesOf(placeData(PLACES.rich, SUMMARY));
    const items = breadcrumbs['itemListElement'] as Node[];
    expect(
      items.map(({ position, name, item }) => [position, name, item]),
    ).toEqual([
      [1, 'Lieux', 'https://litopia.fr/lieux'],
      [2, 'Saison 4', 'https://litopia.fr/lieux/monde/s4'],
      [
        3,
        'Base de Dreidro et Itsvmade',
        'https://litopia.fr/lieux/s4-base-de-dreidro-et-itsvmade',
      ],
    ]);
  });

  it('ne datent pas une saison plus précisément que la page', () => {
    const datesOf = (view: SeasonPage) => {
      const [season] = nodesOf(seasonData(view, SUMMARY));
      return [season['startDate'], season['endDate']];
    };
    const kraftopia = {
      ...SEASONS.rich.season,
      start: '2014-01-01',
      startPrecision: 'year' as const,
      end: '2017-01-01',
    };
    expect(datesOf(SEASONS.rich)).toEqual(['2020-06-28', '2021-07-10']);
    expect(datesOf({ ...SEASONS.rich, season: kraftopia })).toEqual([
      '2014',
      '2017-01',
    ]);
  });

  it('ne donnent pas ce qui est inconnu', () => {
    const [group] = nodesOf(groupData(GROUPS.poor, SUMMARY));
    expect(Object.keys(group)).toEqual(['@type', 'url', 'description', 'name']);
  });
});
