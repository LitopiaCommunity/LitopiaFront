import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import type { MockInstance } from 'vitest';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { PLAYERS } from '../../../../testing/archive/views';
import { FicheRef, PlayerLink, PlayerPage } from '../../../apis/archive-api';
import { refTable } from '../../refs';
import { RelationStarComponent } from './relation-star.component';
import {
  matches,
  Relations,
  relationsOf,
  seasonsOf,
  tiesByType,
  tieSentence,
} from './relations';

const DREIDRO = PLAYERS.rich;
const REFS = refTable(DREIDRO.refs);

type Companions = { player: string; events: number }[];

function dreidro(
  links: PlayerLink[],
  companions: Companions = [],
  receivedLinks: PlayerLink[] = [],
) {
  return relationsOf(
    { player: { ...DREIDRO.player, links }, companions, receivedLinks },
    REFS,
  );
}

const ALL = dreidro(DREIDRO.player.links)!;
const names = ({ people }: Relations) =>
  people.map(({ player }) => player.name);

/** Twelve players, all invented, linked to Dreidro. */
function crowd(): Relations {
  const ids = Array.from({ length: 12 }, (_, index) => `joueur-${index}`);
  const player = REFS.get('mumix')!;
  const refs = refTable([
    ...DREIDRO.refs,
    ...ids.map((id): FicheRef => ({ ...player, id, slug: id, name: id })),
  ]);
  const links = ids.map((id, index): PlayerLink => ({
    player: id,
    // The rivals are the farthest ones
    type: index < 10 ? 'ami' : 'rival',
    seasons: index < 10 ? ['s4', 's5'] : ['s6'],
    note: `La note de ${id}`,
    confidence: (['probable', 'approx'] as const)[index] ?? 'sûr',
    mutual: true,
  }));
  return relationsOf(
    {
      player: { ...DREIDRO.player, links },
      companions: [],
      receivedLinks: [],
    },
    refs,
  )!;
}

describe('les relations d’un joueur', () => {
  it('réunissent tous les liens d’une même personne', () => {
    expect(DREIDRO.player.links.length).toBe(8);
    expect(ALL.people.length).toBe(7);
    const itsvmade = ALL.people.find(({ player }) => player.id === 'itsvmade')!;
    expect(itsvmade.ties.map(({ type }) => type)).toEqual([
      'ami',
      'coequipier',
    ]);
    expect(itsvmade.type).toBe('ami');
    expect(tieSentence(itsvmade)).toMatch(/^Ami et coéquipier, Saison 4/);
  });

  it('ne dépendent pas de l’ordre de l’archive', () => {
    const reversed = dreidro([...DREIDRO.player.links].reverse())!;
    expect(names(reversed)).toEqual(names(ALL));
  });

  it('laissent de côté un type de lien que le site ne connaît pas encore', () => {
    const [first, ...others] = DREIDRO.player.links;
    const unknown = { ...first, type: 'voisin' as PlayerLink['type'] };
    expect(names(dreidro([unknown, ...others])!)).toEqual(
      names(dreidro(others)!),
    );
    expect(dreidro([unknown])).toBeNull();
  });

  it('mesurent la proximité aux événements partagés, sinon aux saisons', () => {
    const [first] = ALL.people;
    expect(first.sharedEvents).toBeNull();

    const last = ALL.people.at(-1)!.player.id;
    const { people } = dreidro(DREIDRO.player.links, [
      { player: last, events: 200 },
    ])!;
    const closest = people.find(({ player }) => player.id === last)!;
    expect(closest).toMatchObject({ sharedEvents: 200, closeness: 1 });
    expect(people.filter(({ closeness }) => closeness === 1)).toContain(
      closest,
    );
  });

  it('laissent de côté un joueur sans fiche', () => {
    const [link] = DREIDRO.player.links;
    expect(dreidro([{ ...link, player: 'inconnu' }])).toBeNull();
  });

  it('comptent aussi les liens que seule l’autre fiche raconte', () => {
    const [first, second] = DREIDRO.player.links;
    const { people } = dreidro([first], [], [second])!;
    const toldBy = people.map(({ player, ties }) => [
      player.id,
      ties[0].toldBy,
    ]);
    expect(toldBy).toContainEqual([first.player, null]);
    expect(toldBy).toContainEqual([
      second.player,
      REFS.get(second.player)!.name,
    ]);
  });

  it('gardent les saisons dans l’ordre du temps', () => {
    expect(seasonsOf(ALL.people)).toEqual([
      's4',
      'bettermc',
      's5',
      's6',
      's7',
      's8',
    ]);
    expect(matches(ALL.people[0], null)).toBe(true);
  });
});

describe('le graphe des relations', () => {
  let fixture: ComponentFixture<RelationStarComponent>;
  let element: HTMLElement;
  let navigate: MockInstance<Router['navigateByUrl']>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
    navigate = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);
    // jsdom does not scroll
    vi.spyOn(window, 'scrollBy').mockImplementation(() => undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  function render(relations: Relations) {
    fixture = TestBed.createComponent(RelationStarComponent);
    fixture.componentRef.setInput('relations', relations);
    fixture.detectChanges();
    element = fixture.nativeElement;
  }

  const text = (selector: string) =>
    element.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const head = (id: string) =>
    element.querySelector<HTMLElement>(`[data-person="${id}"]`)!;
  const press = (label: string) => {
    [...element.querySelectorAll('button')]
      .find((button) => button.textContent?.trim().startsWith(label))!
      .click();
    fixture.detectChanges();
  };
  const choose = (season: string) => {
    const select = element.querySelector('select')!;
    select.value = season;
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  };
  const pressed = () =>
    [...element.querySelectorAll('[aria-pressed="true"]')].map((button) =>
      button.textContent?.replace(/\s+/g, ' ').trim(),
    );
  const faded = () =>
    [...element.querySelectorAll<HTMLElement>('li.faded')].map(
      ({ dataset }) => dataset['person'],
    );
  /** jsdom has no PointerEvent. */
  const putFinger = (id: string) => {
    head(id)
      .querySelector('a')!
      .dispatchEvent(
        Object.assign(new MouseEvent('pointerdown', { bubbles: true }), {
          pointerType: 'touch',
        }),
      );
  };
  /** By default, with the keyboard: no `detail`. Returns whether the link was followed. */
  const follow = (id: string, detail = 0) => {
    navigate.mockClear();
    head(id)
      .querySelector('a')!
      .dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, detail }),
      );
    fixture.detectChanges();
    return navigate.mock.calls.length > 0;
  };
  const touch = (id: string) => {
    putFinger(id);
    return follow(id, 1);
  };

  it('montre chaque personne en lien, et un trait par type de lien', () => {
    render(ALL);
    const links = [...element.querySelectorAll('.star li a')];
    expect(links.length).toBe(7);
    expect(links[0].getAttribute('href')).toMatch(/^\/membre\//);
    expect(links[0].getAttribute('aria-description')).toContain('Saison');
    expect(element.querySelectorAll('.lines.wide path').length).toBe(8);
    expect(element.querySelector('.others')).toBeNull();
    // The same links, with all their notes, for those who do not see the star
    expect(text('summary')).toBe('Lire ce qui les lie (8 liens)');
    expect(element.querySelectorAll('details li').length).toBe(7);
  });

  it('met en avant un type ou une saison, un seul à la fois', () => {
    render(crowd());
    const season = element.querySelector('select')!;
    expect([...season.options].map(({ text }) => text)).toEqual([
      'Toutes les saisons',
      'Saison 4 (10)',
      'Saison 5 (10)',
      'Saison 6 (2)',
    ]);

    press('Rivaux');
    expect(pressed()).toEqual(['Rivaux 2']);
    expect(faded().length).toBe(10);

    choose('s6');
    expect(pressed()).toEqual([]);
    expect(faded().length).toBe(10);

    press('Amis');
    expect(season.value).toBe('');
    expect(faded().length).toBe(2);

    choose('s4');
    choose('');
    expect(faded()).toEqual([]);
  });

  it('garde huit têtes sur un écran étroit, d’abord celles du filtre', () => {
    render(crowd());
    expect(element.querySelectorAll('li.left-out').length).toBe(4);
    expect(text('.others')).toBe('et 4 autres');
    expect(head('joueur-11').classList).toContain('left-out');

    press('Rivaux');
    expect(head('joueur-11').classList).not.toContain('left-out');

    element.querySelector('details')!.scrollIntoView = vi.fn();
    press('et 4 autres');
    expect(element.querySelector('details')!.open).toBe(true);
  });

  it('ne donne pas pour sûr un lien probable ou incertain', () => {
    render(crowd());
    const lines = [...element.querySelectorAll('.lines.wide path')].map(
      (line) => line.getAttribute('data-confidence'),
    );
    expect(lines.filter((level) => level === 'probable').length).toBe(1);
    expect(lines.filter((level) => level === 'approx').length).toBe(1);
    expect(lines.filter((level) => level === 'sûr').length).toBe(10);
    expect(
      [...element.querySelectorAll('.legend p')].map(
        ({ textContent }) => textContent,
      ),
    ).toEqual(['Lien probable', 'Lien incertain']);

    const badges = [...element.querySelectorAll('details app-badge')];
    expect(badges.map(({ textContent }) => textContent)).toEqual([
      'Lien probable',
      'Lien incertain',
    ]);
    expect(
      head('joueur-0').querySelector('a')!.getAttribute('aria-description'),
    ).toBe('Ami (lien probable), Saison 4 · Saison 5');
  });

  it('retient le plus sûr de plusieurs liens du même type', () => {
    const [link] = DREIDRO.player.links;
    const { people } = dreidro([
      { ...link, confidence: 'approx' },
      { ...link, confidence: 'probable' },
    ])!;
    expect(tiesByType(people[0])).toMatchObject([{ confidence: 'probable' }]);
  });

  it('dit ce qui les lie au premier appui du doigt, et suit le lien au second', () => {
    render(crowd());
    expect(touch('joueur-3')).toBe(false);
    expect(text('.touched')).toContain('La note de joueur-3');
    expect(head('joueur-3').classList).toContain('active');
    expect(touch('joueur-3')).toBe(true);

    element.querySelector<HTMLElement>('[aria-label="Fermer"]')!.click();
    fixture.detectChanges();
    expect(text('.touched')).toBe('');

    touch('joueur-3');
    press('Rivaux');
    expect(text('.touched')).toBe('');
  });

  it('découvre la tête touchée quand la note la cache', () => {
    render(crowd());
    const rectangle = Element.prototype.getBoundingClientRect;
    const place = (top: number, bottom: number) => () =>
      new DOMRect(0, top, 0, bottom - top);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: Element) {
        return this.matches('li')
          ? place(500, 540)()
          : this.matches('.touched > div')
            ? place(450, 600)()
            : rectangle.call(this);
      },
    );
    touch('joueur-3');
    TestBed.tick();
    expect(window.scrollBy).toHaveBeenCalledWith(
      expect.objectContaining({ top: 102 }),
    );
  });

  it('suit toujours le lien au clavier, même après un appui du doigt', () => {
    render(crowd());
    expect(touch('joueur-3')).toBe(false);
    expect(follow('joueur-4')).toBe(true);
    // A finger that slides over a head does not click
    putFinger('joueur-5');
    expect(follow('joueur-5')).toBe(true);
    expect(text('.touched')).toContain('La note de joueur-3');
  });

  it('montre des cartes pour une ou deux personnes', () => {
    render(dreidro(DREIDRO.player.links.slice(0, 1))!);
    expect(element.querySelector('app-star-graph, details')).toBeNull();
    expect(element.querySelectorAll('li').length).toBe(1);
    expect(text('app-tie-notes')).toContain('Saison');
  });

  it('dit qui raconte un lien écrit du point de vue de l’autre', () => {
    const [link] = DREIDRO.player.links;
    const received = { ...link, note: 'Lui fait connaître Litopia.' };
    render(dreidro([], [], [received])!);
    expect(text('app-tie-notes')).toContain(
      `Selon ${REFS.get(link.player)!.name} : Lui fait connaître Litopia.`,
    );
  });

  it('nomme ceux qu’il a le plus croisés quand il n’a aucun lien', () => {
    const companions = ['mumix', 'inconnu', 'itsvmade'].map(
      (player, index) => ({ player, events: 1 + index * 4 }),
    );
    render(dreidro([], companions)!);
    expect(text('p')).toBe('A partagé le plus d’événements avec :');
    expect(
      [...element.querySelectorAll('li span')].map(
        ({ textContent }) => textContent,
      ),
    ).toEqual(['9 événements', '1 événement']);
  });

  it('mène au réseau de tous les joueurs, centré sur lui', () => {
    render(ALL);
    expect(element.querySelector('.network')!.getAttribute('href')).toBe(
      '/reseau?joueur=dreidro',
    );
  });

  it('n’a rien à montrer sans lien ni événement partagé', () => {
    const nobody: PlayerPage = PLAYERS.poor;
    expect(relationsOf(nobody, refTable(nobody.refs))).toBeNull();
  });
});
