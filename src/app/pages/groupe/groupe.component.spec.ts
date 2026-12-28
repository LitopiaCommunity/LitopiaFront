import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { GROUPS, LISTS } from '../../../testing/archive/views';
import { Group, GroupPage } from '../../apis/archive-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { refTable } from '../../archive/refs';
import { chaptersOf } from './group-chapters/group-chapters';
import { memberCards } from './group-members/group-members';
import { otherNames } from './group-names';
import { relationLists } from './group-relations/group-relations';
import { otherGroupsOf } from './other-groups/other-groups';
import { printed } from './group-text';
import { groupTimeline } from './group-timeline/group-timeline';

const { rich, poor } = GROUPS;
const richRefs = refTable(rich.refs);

/** The page of a group, once its view has arrived. */
async function render(view: GroupPage) {
  const harness = await RouterTestingHarness.create(
    `/groupes/${view.group.id}`,
  );
  TestBed.inject(HttpTestingController)
    .expectOne((request) => request.url.includes('/v1/pages/groups/'))
    .flush(view);
  harness.detectChanges();
  return { harness, page: harness.routeNativeElement! };
}

const texts = (page: HTMLElement, selector: string) =>
  [...page.querySelectorAll(selector)].map((found) =>
    found.textContent?.replace(/\s+/g, ' ').trim(),
  );

describe('la fiche d’un groupe', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [provideRouter(ARCHIVE_ROUTES)],
    });
  });

  it('raconte un groupe riche saison par saison', async () => {
    const { page } = await render(rich);

    expect(texts(page, 'h2')).toEqual([
      'Présentation',
      'Membres',
      'Temps forts',
      'Saison par saison',
      'Alliances et rivalités',
      'Chronologie',
      'Lieux',
      'Galerie',
      'Cité dans',
      'À la même époque',
    ]);
    expect(texts(page, '.figures li')).toEqual([
      '7 saisons',
      '5 membres',
      '37 événements',
      '31 lieux',
    ]);
    expect(texts(page, 'app-group-chapters h3')).toEqual([
      'Saison 4',
      'Better MC',
      'Saison 5',
      'Saison 6',
      'Saison 7',
      'Saison 8',
      'Ultime Saison',
    ]);
    expect(texts(page, 'app-group-chapters .members li')).toContain(
      'Kirova51, fondation',
    );
  });

  it('ne montre aucun bloc vide pour un groupe sans membre', async () => {
    const { page } = await render(poor);

    expect(texts(page, 'h2')).toEqual([
      'Présentation',
      'Temps fort',
      'Chronologie',
      'Lieux',
      'Cité dans',
      'À la même époque',
    ]);
    expect(texts(page, '.figures li')).toEqual(['1 événement', '1 lieu']);
    expect(page.querySelector('app-gallery, app-activity-chart')).toBeNull();
  });

  it('ne montre pas deux fois la même grande image', async () => {
    const { page } = await render({ ...poor, placeViews: [] });

    expect(page.querySelector('app-moment-list img')).toBeNull();
    // Its only place opens the page, and is small further down
    expect(texts(page, 'app-opening-banner .plaque')).toHaveLength(1);
    expect(page.querySelector('.places')).toBeNull();
    expect(page.querySelectorAll('#lieux app-fiche-card')).toHaveLength(1);
  });

  it('montre ses lieux marquants en 3D, et pas une seconde fois plus bas', async () => {
    const { page } = await render(rich);
    const [first, second] = rich.placeViews.map(({ place }) => place);
    const linksTo = (slug: string) =>
      page.querySelectorAll(`#lieux a[href="/lieux/${slug}"]`);

    expect(page.querySelectorAll('#lieux app-place-map')).toHaveLength(2);
    expect(linksTo(first)).toHaveLength(1);
    expect(linksTo(second)).toHaveLength(1);
    expect(page.querySelector('#lieux .atlas')!.getAttribute('href')).toBe(
      `/carte/s4?lieu=${first}`,
    );
  });

  it('garde sous un ciel de nuit un lieu dont l’image ouvre déjà la page', async () => {
    const { page } = await render(poor);

    expect(page.querySelector('#lieux app-place-map img')).toBeNull();
    expect(page.querySelector('#lieux .moon')).not.toBeNull();
    expect(page.querySelector('#lieux app-fiche-card')).toBeNull();
  });

  it('n’appelle pas « grand moment » un événement mineur', async () => {
    const { page } = await render({
      ...poor,
      events: poor.events.map((event) => ({ ...event, level: 3 })),
    });

    expect(texts(page, 'h2')).toContain('Événement');
  });

  it('garde tous les liens vers les événements et les lieux dans la page', async () => {
    const { page } = await render(rich);
    const paths = [...page.querySelectorAll('a')].map((link) =>
      link.getAttribute('href'),
    );

    for (const { slug } of rich.events) {
      expect(paths).toContain(`/evenements/${slug}`);
    }
    for (const place of rich.group.places) {
      expect(paths).toContain(`/lieux/${richRefs.get(place)!.slug}`);
    }
  });

  it('change de niveau dans la chronologie', async () => {
    const { harness, page } = await render(rich);
    const lines = () =>
      page.querySelectorAll('app-group-timeline > ol > li').length;
    const before = lines();
    const all = page.querySelectorAll('app-group-timeline li').length;

    [...page.querySelectorAll<HTMLButtonElement>('app-level-switch button')]
      .at(-1)!
      .click();
    harness.detectChanges();

    expect(before).toBe(rich.events.filter(({ level }) => level <= 2).length);
    expect(lines()).toBe(all);
  });
});

describe('l’activité d’un groupe', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [provideRouter(ARCHIVE_ROUTES)],
    });
  });

  it('montre une saison d’un clic sur sa barre, et la quitte', async () => {
    const { harness, page } = await render(rich);
    const lines = () =>
      page.querySelectorAll('app-group-timeline > ol > li').length;
    const before = lines();
    const bar = page.querySelector<HTMLButtonElement>(
      'app-activity-chart [aria-label^="Saison 5"]',
    )!;

    bar.click();
    harness.detectChanges();
    expect(lines()).toBe(
      rich.events.filter(({ season }) => season === 's5').length,
    );
    expect(
      page.querySelector<HTMLElement>('app-level-switch')!.style.visibility,
    ).toBe('hidden');

    page
      .querySelector<HTMLButtonElement>('app-activity-chart .legend button')!
      .click();
    harness.detectChanges();
    expect(lines()).toBe(before);
  });

  it('mène d’une colline à sa saison', async () => {
    const { harness, page } = await render(rich);
    const hills =
      page.querySelectorAll<HTMLButtonElement>('app-terrain button');
    expect(hills.length).toBe(rich.group.seasons.length);

    hills[2].click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(texts(page, 'app-activity-chart .legend strong')).toEqual([
      'Saison 5 : 9 événements, dont 3 essentiels',
    ]);
    expect(TestBed.inject(Router).url).toMatch(/#chronologie$/);
  });
});

describe('les autres groupes de son époque', () => {
  const cards = LISTS.groups.groups;

  it('ont vécu avec lui, et ne sont pas déjà dans ses relations', () => {
    const others = otherGroupsOf(rich.group, cards);
    const linked = rich.group.relations.map(({ group }) => group);

    expect(others).toHaveLength(3);
    for (const { id, seasons } of others) {
      expect(id).not.toBe(rich.group.id);
      expect(linked).not.toContain(id);
      expect(seasons.some((one) => rich.group.seasons.includes(one))).toBe(
        true,
      );
    }
  });

  it('laissent un lien vers la liste quand il n’y en a pas', () => {
    expect(otherGroupsOf({ ...rich.group, seasons: [] }, cards)).toEqual([]);
  });
});

describe('la chronologie d’un groupe', () => {
  const steps = groupTimeline(rich, richRefs);

  it('contient les événements absents de la timeline du groupe', () => {
    const told = rich.group.timeline.map(({ event }) => event);
    const untold = rich.events.filter(({ id }) => !told.includes(id));

    expect(untold.length).toBeGreaterThan(0);
    expect(steps.map(({ id }) => id)).toEqual(
      expect.arrayContaining(untold.map(({ id }) => id)),
    );
  });

  it('garde les étapes sans événement, avec leur texte', () => {
    const step = steps.find(({ title }) => title === '#LICorppower')!;

    expect(step.event).toBeNull();
    expect(step.text).toContain('remercie ses clients');
  });

  it('ne répète pas une étape du jour même de son événement', () => {
    expect(steps.map(({ title }) => title)).not.toContain(
      'Naissance de la LICorp',
    );
  });

  it('range tout par date', () => {
    expect(
      groupTimeline(poor, refTable(poor.refs)).map(({ date }) =>
        date.replace(/\s/g, ' '),
      ),
    ).toEqual(['18 juillet 2020', '3 janvier 2021']);
  });
});

describe('les saisons d’un groupe', () => {
  it('nomme les lieux d’une saison dont on ne sait rien d’autre', () => {
    const chapter = chaptersOf(rich, richRefs, []).find(
      ({ season }) => season.id === 'bettermc',
    )!;

    expect(chapter.summary).toBe('');
    expect(chapter.places.map(({ id }) => id)).toEqual([
      'bettermc-ferme-a-piglins',
    ]);
  });

  it('ne montre jamais deux fois la même image', () => {
    const opening = richRefs.get('s5-volcan')!.thumb;
    const thumbs = chaptersOf(rich, richRefs, [opening]).map(
      ({ illustration }) => illustration?.thumb,
    );

    expect(new Set(thumbs).size).toBe(thumbs.length);
    expect(thumbs).not.toContain(opening);
  });

  it('retire les numéros de messages Discord des textes', () => {
    const all = JSON.stringify(
      chaptersOf(rich, richRefs, []).map(({ context }) => context),
    );

    expect(all).not.toMatch(/\d{17,}/);
    expect(printed('soutient la LiKorp (930795905475567657).')).toBe(
      'soutient la LiKorp.',
    );
  });
});

describe('les relations d’un groupe', () => {
  const lists = relationLists(rich.group, richRefs);
  const namesIn = (type: string) =>
    lists
      .find((list) => list.type === type)
      ?.groups.map(({ group }) => group.id);

  it('fait une liste par nature, « ennemi » compris', () => {
    expect(lists.map(({ title }) => title)).toEqual([
      'Alliés',
      'Rivaux',
      'Ennemis',
      'Filiale',
      'Scission',
      'Membre de',
    ]);
    expect(namesIn('ennemi')).toEqual(['union-litopiste']);
  });

  it('réunit les épisodes d’une même alliance', () => {
    const xilidia = lists[0].groups.find(
      ({ group }) => group.id === 'xilidia',
    )!;

    expect(xilidia.seasons).toBe('Saison 5 et Ultime Saison');
    expect(xilidia.notes).toHaveLength(2);
  });

  it('ajoute celles que seul le détail d’une saison raconte', () => {
    expect(namesIn('allie')).toContain('sus-society');
    // The season 5 says « rival », the general list « ennemi »: only the latter is kept
    expect(
      lists[1].groups.find(({ group }) => group.id === 'union-litopiste')
        ?.seasons,
    ).toBe('Saison 6');
  });
});

describe('les membres et les noms d’un groupe', () => {
  it('donne à chaque membre son rôle principal', () => {
    expect(
      memberCards(rich.group, richRefs).map(({ detail }) => detail),
    ).toEqual([
      'Fondation · 6 saisons',
      'Cofondateur et dirigeant · 6 saisons',
      'Actionnaire · 2 saisons',
      'Recrue (industrialisation) · 1 saison',
      'Co-bâtisseur de Nouvelle Venise · 1 saison',
    ]);
  });

  it('ne garde que les autres noms qui apprennent quelque chose', () => {
    expect(otherNames(rich.group)).toEqual([
      'Likorp',
      'Likrote',
      'la Compagnie',
      'Neo-Likorp',
    ]);
    const elendil = {
      name: 'Alliance d’Elendil',
      aliases: ['Elendil', 'tchat-alliance'],
    } as Group;
    expect(otherNames(elendil)).toEqual([]);
  });
});
