import { ComponentFixture, TestBed } from '@angular/core/testing';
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
  tieSentence,
} from './relations';

const DREIDRO = PLAYERS.rich;
const REFS = refTable(DREIDRO.refs);

type Companions = { player: string; events: number }[];

function dreidro(links: PlayerLink[], companions?: Companions) {
  return relationsOf(
    { player: { ...DREIDRO.player, links }, companions },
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
    confidence: index === 0 ? 'approx' : 'sûr',
    mutual: true,
  }));
  return relationsOf({ player: { ...DREIDRO.player, links } }, refs)!;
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

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
  });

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
  const pressed = () =>
    [...element.querySelectorAll('[aria-pressed="true"]')].map((button) =>
      button.textContent?.replace(/\s+/g, ' ').trim(),
    );
  const faded = () =>
    [...element.querySelectorAll<HTMLElement>('li.faded')].map(
      ({ dataset }) => dataset['person'],
    );
  /** jsdom has no PointerEvent. Returns whether the link was followed. */
  const touch = (id: string) => {
    const link = head(id).querySelector('a')!;
    link.dispatchEvent(
      Object.assign(new MouseEvent('pointerdown', { bubbles: true }), {
        pointerType: 'touch',
      }),
    );
    // It stays on the page of the tests
    let isFollowed = false;
    link.addEventListener(
      'click',
      (event) => {
        isFollowed = true;
        event.preventDefault();
      },
      { once: true },
    );
    link.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    return isFollowed;
  };

  it('montre chaque personne en lien, et un trait par type de lien', () => {
    render(ALL);
    const links = [...element.querySelectorAll('.star li a')];
    expect(links.length).toBe(7);
    expect(links[0].getAttribute('href')).toMatch(/^\/membre\//);
    expect(links[0].getAttribute('aria-description')).toContain('Saison');
    expect(element.querySelectorAll('.lines.wide line').length).toBe(8);
    expect(element.querySelector('.others')).toBeNull();
    // The same links, with all their notes, for those who do not see the star
    expect(text('summary')).toBe('Lire ce qui les lie (8 liens)');
    expect(element.querySelectorAll('details li').length).toBe(7);
  });

  it('met en avant un type ou une saison, un seul à la fois', () => {
    render(crowd());
    expect(pressed()).toEqual(['Tous 12']);

    press('Rivaux');
    expect(pressed()).toEqual(['Rivaux 2']);
    expect(faded().length).toBe(10);

    press('Saison 6');
    expect(pressed()).toEqual(['Saison 6 2']);

    press('Amis');
    press('Tous');
    expect(pressed()).toEqual(['Tous 12']);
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

  it('dessine en pointillés un lien incertain', () => {
    render(crowd());
    expect(element.querySelectorAll('.lines.wide line.guess').length).toBe(1);
    expect(text('p.guess')).toBe('Lien probable');
    render(ALL);
    expect(element.querySelector('p.guess')).toBeNull();
  });

  it('dit ce qui les lie au premier appui du doigt, et suit le lien au second', () => {
    render(crowd());
    expect(touch('joueur-3')).toBe(false);
    expect(text('.touched')).toContain('La note de joueur-3');
    expect(head('joueur-3').classList).toContain('active');
    expect(touch('joueur-3')).toBe(true);

    press('Rivaux');
    expect(text('.touched')).toBe('');
  });

  it('montre des cartes pour une ou deux personnes', () => {
    render(dreidro(DREIDRO.player.links.slice(0, 1))!);
    expect(element.querySelector('app-star-graph, details')).toBeNull();
    expect(element.querySelectorAll('li').length).toBe(1);
    expect(text('app-tie-notes')).toContain('Saison');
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

  it('n’a rien à montrer sans lien ni événement partagé', () => {
    const nobody: PlayerPage = PLAYERS.poor;
    expect(relationsOf(nobody, refTable(nobody.refs))).toBeNull();
  });
});
