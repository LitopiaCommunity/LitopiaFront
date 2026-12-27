import { of, Subject, throwError } from 'rxjs';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { FACTIONS, GROUPS, LISTS } from '../../../testing/archive/views';
import { FactionPlayer, GroupTie } from '../factions/factions-view';
import { seasonCards } from '../season-cards.service';
import { arcRows, busiestOf, filteredGroups } from './group-arcs/arcs';
import { GroupArcsComponent } from './group-arcs/group-arcs.component';
import { GroupNetworkComponent } from './group-network/group-network.component';
import { neighbourhood, WholeNetwork } from './group-network/network';
import { WhoWasWhereComponent } from './who-was-where/who-was-where.component';
import { playersOf, seasonChoices } from './who-was-where/who';

const SEASONS = seasonCards(LISTS.worlds);
const { groups, players, ties } = FACTIONS;

function render<T>(component: Type<T>, inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  fixture.detectChanges();
  return { fixture, element: fixture.nativeElement as HTMLElement };
}

const clean = (text: string | null | undefined) =>
  text
    ?.replace(/\u200b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const texts = (element: Element, selector: string) =>
  [...element.querySelectorAll(selector)].map((one) => clean(one.textContent));
const buttonOf = (element: Element, text: string) =>
  [...element.querySelectorAll('button')].find((button) =>
    button.textContent?.includes(text),
  )!;

beforeEach(() => {
  TestBed.configureTestingModule({ imports: [AppTestingModule] });
});

describe('les groupes au fil des saisons', () => {
  const rows = arcRows(groups, SEASONS, busiestOf(groups));
  const rowOf = (id: string) => rows.find(({ group }) => group.id === id)!;

  it('range les groupes par époque, puis par durée', () => {
    expect(rows).toHaveLength(41);
    expect(rows.slice(0, 4).map(({ name }) => name)).toEqual([
      'Litodieux',
      'Les trois exilés',
      'Union Litopiste',
      'LICorp',
    ]);
  });

  it('dit le nombre d’événements de chaque saison', () => {
    expect(rowOf('team-tardis').description).toBe(
      'La saison 4 : 1 événement et La saison Better MC : aucun événement',
    );
    const [busiest] = rowOf('litodieux').blocks.filter(
      ({ count }) => count === '32',
    );
    expect(busiest.strength).toBe(100);
  });

  it('relie les époques d’un groupe qui est revenu', () => {
    // After Christmas, and until the season 5
    expect(rowOf('union-litopiste').gaps).toEqual([{ from: 6, to: 9 }]);
    expect(rowOf('likorp').gaps).toEqual([]);
  });

  it('ne donne pas de chiffre que l’archive ne connaît pas', () => {
    const [row] = arcRows(
      [
        {
          ...groups[0],
          seasons: [{ season: 's4', eventCount: null }],
        },
      ],
      SEASONS,
      1,
    );
    expect(row.blocks[0]).toMatchObject({ count: '', label: 'La saison 4' });
  });

  it('mène à la fiche de chaque groupe, et filtre', () => {
    const { fixture, element } = render(GroupArcsComponent, {
      groups,
      seasons: SEASONS,
    });
    const links = () =>
      [...element.querySelectorAll('.rows a')].map((link) =>
        link.getAttribute('href'),
      );

    // First, those that lasted
    expect(links()).toHaveLength(9);
    expect(links()).toContain('/groupes/likorp');
    expect(element.querySelectorAll('.seasons a')).toHaveLength(14);

    element.querySelector<HTMLInputElement>('input')!.click();
    fixture.detectChanges();
    expect(links()).toHaveLength(41);

    buttonOf(element, 'Culte').click();
    fixture.detectChanges();
    expect(texts(element, '.rows .type')).toEqual(['Culte', 'Culte']);

    // No cult lasted: the choice goes back to all the types, and never to an empty chart
    element.querySelector<HTMLInputElement>('input')!.click();
    fixture.detectChanges();
    expect(links()).toHaveLength(9);
  });

  it('garde les mêmes couleurs quand un filtre retire des groupes', () => {
    const lasting = filteredGroups(groups, { type: 'nation', lasting: true });
    const [xilidia] = arcRows(lasting, SEASONS, busiestOf(groups));
    expect(xilidia.blocks).toEqual(rowOf('xilidia').blocks);
  });
});

describe('qui était où', () => {
  const nameAndGroup = (list: ReturnType<typeof playersOf>, id: string) =>
    list.find(({ player }) => player.id === id)?.groupName;

  it('donne le groupe le plus suivi, ou celui de la saison', () => {
    expect(nameAndGroup(playersOf(players, groups, null), 'mrsolarius')).toBe(
      "Alliance d'Elendil",
    );
    expect(nameAndGroup(playersOf(players, groups, 's5'), 'mrsolarius')).toBe(
      'Union Litopiste',
    );
  });

  it('commence par ceux qui ont un groupe', () => {
    const tags = playersOf(players, groups, 's4').map(({ group }) => !!group);
    expect(tags).toEqual([...tags].sort((a, b) => Number(b) - Number(a)));
    expect(tags).toContain(false);
  });

  it('ne propose pas de saison quand l’archive ne dit rien des époques', () => {
    const unknown: FactionPlayer[] = players.map((player) => ({
      ...player,
      groupBySeason: null,
    }));
    expect(seasonChoices(unknown, SEASONS)).toEqual([]);
    expect(seasonChoices(players, SEASONS)).toHaveLength(14);
  });

  it('montre une saison, puis tous ses joueurs', () => {
    const { fixture, element } = render(WhoWasWhereComponent, {
      players,
      groups,
      seasons: SEASONS,
    });
    expect(element.querySelectorAll('.players > li')).toHaveLength(
      players.length,
    );
    expect(element.querySelectorAll('.folded')).toHaveLength(
      players.length - 48,
    );

    buttonOf(element, 'S4').click();
    fixture.detectChanges();
    expect(clean(element.querySelector('.sentence span')?.textContent)).toMatch(
      /^95 joueurs pendant la saison 4, dont \d+ dans un groupe\.$/,
    );

    buttonOf(element, 'Voir les 95 joueurs').click();
    fixture.detectChanges();
    expect(element.querySelector('.folded')).toBeNull();
    expect(
      element.querySelector('a[href="/membre/kardi"]')?.closest('li')
        ?.textContent,
    ).toContain('LICorp');
  });
});

describe('les alliances d’un groupe', () => {
  const { events } = GROUPS.rich;
  const inputs = {
    centre: 'likorp',
    groups,
    ties,
    events,
    seasons: SEASONS,
  };
  const names = (element: Element) =>
    texts(element, '.groups a, .groups strong');

  it('met le groupe au centre et ses voisins autour, les plus proches d’abord', () => {
    const around = neighbourhood('likorp', { groups, ties }, [], null);
    expect(around.map(({ group, detail }) => [group.id, detail])).toEqual([
      ['likorp', 'Corporation'],
      ['litodieux', 'allié, rival'],
      ['xilidia', 'allié'],
      ['sus-society', 'allié'],
      ['royaume-de-la-montagne', 'membre, filiale'],
      ['confrerie-de-la-patoune', 'filiale'],
      ['village-de-kirova', 'scission'],
      ['union-litopiste', 'rival, ennemi'],
    ]);
  });

  it('dessine de vrais liens, et redit tout dans une liste', () => {
    const { element } = render(GroupNetworkComponent, inputs);

    expect(names(element)).toHaveLength(8);
    expect(
      element.querySelector('.groups a[href="/groupes/likorp"]'),
    ).toBeNull();
    expect(
      element.querySelector('.groups a[href="/groupes/xilidia"]'),
    ).not.toBeNull();
    expect(
      element.querySelectorAll(
        `.events a[href="/evenements/${events[0].slug}"]`,
      ),
    ).toHaveLength(1);
    expect(element.querySelectorAll('.list > [data-type]')).toHaveLength(10);
    expect(texts(element, '.list .names')).toContain(
      'LICorp · membre de · Royaume de la Montagne S4',
    );
    // Without a way to load them, there is no choice
    expect(element.querySelector('.modes')).toBeNull();
  });

  it('ne garde que les relations de la saison choisie', () => {
    const { fixture, element } = render(GroupNetworkComponent, inputs);
    buttonOf(element, 'S5').click();
    fixture.detectChanges();

    expect(names(element)).toEqual([
      'LICorp',
      'Principauté de Xilidia',
      'Litodieux',
      'Union Litopiste',
    ]);
  });

  it('raconte ce que l’on désigne', () => {
    const { fixture, element } = render(GroupNetworkComponent, inputs);
    // Before that, the groups that share the most events
    expect(clean(element.querySelector('.story')?.textContent)).toMatch(
      /Union Litopiste.*\d événements en commun/,
    );

    element
      .querySelector('[data-group="village-de-kirova"]')!
      .dispatchEvent(new Event('focusin', { bubbles: true }));
    fixture.detectChanges();

    expect(clean(element.querySelector('.story')?.textContent)).toContain(
      'Village de Kirova · issu d’une scission de · LICorp',
    );
    expect(
      element.querySelector('g:not(.faded)')?.getAttribute('data-type'),
    ).toBe('scission');
  });

  it('charge tout le réseau à la demande, une seule fois', () => {
    const answer = new Subject<WholeNetwork>();
    const loadWhole = vi.fn(() => answer);
    const { fixture, element } = render(GroupNetworkComponent, {
      ...inputs,
      loadWhole,
    });
    const whole = buttonOf(element, 'Tout le réseau');
    whole.click();
    whole.click();
    fixture.detectChanges();
    // The neighbours stay until the others are there
    expect(names(element)).toHaveLength(8);

    answer.next({ groups, ties });
    fixture.detectChanges();
    expect(names(element)).toHaveLength(23);
    expect(element.querySelector('.centre')?.textContent).toContain('LICorp');

    buttonOf(element, 'Voisinage').click();
    buttonOf(element, 'Tout le réseau').click();
    expect(loadWhole).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['ne répond pas', throwError(() => new Error('panne'))],
    ['est vide', of({ groups, ties: [] })],
  ])('garde le voisinage quand le réseau %s', (_, answer) => {
    const { fixture, element } = render(GroupNetworkComponent, {
      ...inputs,
      loadWhole: () => answer,
    });
    buttonOf(element, 'Tout le réseau').click();
    fixture.detectChanges();

    expect(names(element)).toHaveLength(8);
    expect(element.querySelector('.state')?.textContent).toContain(
      'n’est pas disponible',
    );
  });

  it('montre tous les groupes liés quand aucun n’est au centre', () => {
    const { element } = render(GroupNetworkComponent, {
      groups,
      ties,
      seasons: SEASONS,
      loadWhole: () => of({ groups, ties }),
    });
    expect(names(element)).toHaveLength(23);
    expect(element.querySelector('.modes')).toBeNull();
  });

  it('ne rend rien sans relation', () => {
    const { element } = render(GroupNetworkComponent, {
      ...inputs,
      ties: [] as GroupTie[],
    });
    expect(clean(element.textContent)).toBe('');
  });
});
