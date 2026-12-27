import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { FACTIONS, GROUPS, LISTS } from '../../../testing/archive/views';
import { Group, GroupRelation, PlayerCards } from '../../apis/archive-api';
import { FactionsLoader } from './factions-loader.service';
import { FactionsView } from './factions-view';
import { shortGroupName } from './short-group-name';
import { groupPageNetwork } from './group-page-network';
import { distinctTies, tiesOf } from './group-ties';

function fiche(
  id: string,
  relations: Partial<GroupRelation>[],
  bySeason: object[] = [],
): Group {
  return { id, relations, bySeason } as unknown as Group;
}

const PLAYERS: PlayerCards = {
  players: [
    {
      id: 'kardi',
      slug: 'kardi',
      name: 'Kardi_',
      mcName: null,
      mcUuids: ['uuid'],
      seasons: ['s4'],
      group: 'likorp',
    },
  ],
  refs: [],
};

describe('les relations entre groupes', () => {
  it('ne dit qu’une fois ce que les deux fiches racontent', () => {
    const ties = tiesOf([
      fiche('a', [
        { group: 'b', type: 'allie', seasons: ['s4'], note: 'Oui.' },
      ]),
      fiche('b', [
        { group: 'a', type: 'allie', seasons: ['s5'], note: 'Non.' },
      ]),
    ]);
    expect(ties).toEqual([
      {
        from: 'a',
        to: 'b',
        type: 'allie',
        directed: false,
        seasons: ['s4', 's5'],
        notes: [{ text: 'Oui.', seasons: ['s4'], toldBy: ['a'] }],
        events: [],
      },
    ]);
  });

  it('trouve laquelle des deux est la filiale', () => {
    const [branch, ...others] = tiesOf([
      fiche('mere', [
        { group: 'fille', type: 'filiale', seasons: ['s8'], note: null },
      ]),
      fiche(
        'fille',
        [],
        [
          {
            season: 's8',
            relations: [{ group: 'mere', type: 'membre-de', note: null }],
          },
        ],
      ),
    ]);
    expect(branch).toMatchObject({ from: 'fille', to: 'mere', directed: true });
    expect(others).toEqual([]);
  });

  it('ne garde que la filiale quand un groupe est aussi dit membre de l’autre', () => {
    const between = (one: string, other: string) =>
      distinctTies(FACTIONS.ties).filter(({ from, to }) =>
        [from, to].every((id) => [one, other].includes(id)),
      );
    const [branch, ...others] = between('likorp', 'royaume-de-la-montagne');
    expect(others).toEqual([]);
    expect(branch).toMatchObject({
      type: 'filiale',
      from: 'likorp',
      to: 'royaume-de-la-montagne',
      directed: true,
    });
    expect(branch.notes.flatMap(({ toldBy }) => toldBy).sort()).toEqual([
      'likorp',
      'royaume-de-la-montagne',
    ]);
    expect(between('culte-du-prince', 'xilidia')).toHaveLength(1);
  });

  it('n’invente pas de sens quand rien ne le dit', () => {
    const [tie] = tiesOf([
      fiche('a', [
        { group: 'b', type: 'filiale', seasons: ['s8'], note: null },
      ]),
    ]);
    expect(tie.directed).toBe(false);
  });

  it('se tire de la fiche d’aujourd’hui, sans les événements en commun', () => {
    const network = groupPageNetwork(GROUPS.rich);
    const named = network.groups.map(({ id }) => id);

    expect(network.ties.length).toBeGreaterThan(5);
    for (const { from, to } of network.ties) {
      expect(named).toContain(from);
      expect(named).toContain(to);
    }
  });

  it('préfère ce que l’archive prépare', () => {
    const ties = FACTIONS.ties.slice(0, 1);
    expect(groupPageNetwork({ ...GROUPS.rich, ties }).ties).toEqual(ties);
  });
});

describe('les données des groupes', () => {
  function load() {
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
    const http = TestBed.inject(HttpTestingController);
    const seen: { view?: FactionsView; hasFailed?: boolean } = {};
    TestBed.inject(FactionsLoader)
      .load()
      .subscribe({
        next: (view) => (seen.view = view),
        error: () => (seen.hasFailed = true),
      });
    const factions = http.expectOne(({ url }) => url.endsWith('factions.json'));
    return { http, factions, seen };
  }

  it('viennent de leur vue', () => {
    const { factions, seen } = load();
    factions.flush(FACTIONS);
    expect(seen.view?.ties).toEqual(distinctTies(FACTIONS.ties));
    // Neither the summaries nor the pictures: the page would carry them twice
    expect(Object.keys(seen.view!)).toEqual(['groups', 'players', 'ties']);
    expect(seen.view?.groups[0]).not.toHaveProperty('summary');
  });

  it('se contentent des listes tant que la vue n’existe pas', () => {
    const { http, factions, seen } = load();
    factions.flush(null, { status: 404, statusText: 'Not Found' });
    http
      .expectOne(({ url }) => url.endsWith('groups.json'))
      .flush(LISTS.groups);
    http.expectOne(({ url }) => url.endsWith('players.json')).flush(PLAYERS);

    expect(seen.view?.groups).toHaveLength(LISTS.groups.groups.length);
    expect(seen.view?.groups[0].seasons[0].eventCount).toBeNull();
    expect(seen.view?.players[0]).toMatchObject({
      mcUuid: 'uuid',
      mainGroup: 'likorp',
      groupBySeason: null,
    });
  });

  it('ne cachent pas une panne de l’archive', () => {
    const { http, factions, seen } = load();
    factions.flush(null, { status: 503, statusText: 'Unavailable' });
    http.expectNone(({ url }) => url.endsWith('groups.json'));
    expect(seen.hasFailed).toBe(true);
  });
});

it('raccourcit le nom d’un groupe', () => {
  expect(shortGroupName('LICorp (Litopian ImproV Corporation)')).toBe('LICorp');
  expect(shortGroupName('Le Crew-Lag')).toBe('Le Crew-Lag');
});
