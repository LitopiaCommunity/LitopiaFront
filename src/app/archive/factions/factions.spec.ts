import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { GROUPS, LISTS } from '../../../testing/archive/views';
import { FactionsLoader } from './factions-loader.service';
import { FactionsView } from './factions-view';
import { groupInSentence, shortGroupName } from './group-name';
import { groupPageNetwork } from './group-page-network';
import { distinctTies } from './group-ties';

describe('les relations entre groupes', () => {
  it('ne garde que la filiale quand un groupe est aussi dit membre de l’autre', () => {
    const between = (one: string, other: string) =>
      distinctTies(LISTS.factions.ties).filter(({ from, to }) =>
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

  it('nomme tous les groupes de la fiche, une seule fois', () => {
    const { centre, groups, ties } = groupPageNetwork(GROUPS.rich);
    const named = groups.map(({ id }) => id);

    expect(named[0]).toBe(centre);
    expect(new Set(named).size).toBe(named.length);
    expect(ties.length).toBeGreaterThan(5);
    for (const { from, to } of ties) {
      expect(named).toContain(from);
      expect(named).toContain(to);
    }
  });
});

it('ne garde des groupes que ce que les vues dessinent', () => {
  TestBed.configureTestingModule({ imports: [AppTestingModule] });
  let view: FactionsView | undefined;
  TestBed.inject(FactionsLoader)
    .load()
    .subscribe((loaded) => (view = loaded));
  TestBed.inject(HttpTestingController)
    .expectOne(({ url }) => url.endsWith('/v1/pages/factions.json'))
    .flush(LISTS.factions);

  expect(view?.ties).toEqual(distinctTies(LISTS.factions.ties));
  // Neither the summaries nor the pictures: the page would carry them twice
  expect(Object.keys(view!.groups[0])).toEqual([
    'id',
    'slug',
    'name',
    'type',
    'seasons',
  ]);
  expect(view!.groups[0].seasons[0]).not.toHaveProperty('summary');
});

describe('le nom d’un groupe', () => {
  it('est court dans un dessin', () => {
    expect(shortGroupName('LICorp (Litopian ImproV Corporation)')).toBe(
      'LICorp',
    );
    expect(shortGroupName('Le Crew-Lag')).toBe('Le Crew-Lag');
  });

  it.each([
    ['LICorp (Litopian ImproV Corporation)', 'la LICorp'],
    ['Royaume de la Montagne', 'le Royaume de la Montagne'],
    ['Principauté de Xilidia', 'la Principauté de Xilidia'],
    ['Union Litopiste', 'l’Union Litopiste'],
    ['Le Crew-Lag', 'le Crew-Lag'],
    ['Les trois exilés', 'les trois exilés'],
    ['Litodieux', 'les Litodieux'],
    ['SuS Society', 'SuS Society'],
  ])('a son article dans une phrase : %s', (name, inSentence) => {
    expect(groupInSentence(name)).toBe(inSentence);
  });
});
