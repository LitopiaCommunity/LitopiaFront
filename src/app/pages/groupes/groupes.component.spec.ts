import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS } from '../../../testing/archive/views';
import { GroupCards } from '../../apis/archive-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { refTable } from '../../archive/refs';
import { shelvesOf, typeChoices } from './group-list';

const { groups, refs } = LISTS.groups;

async function render(view: GroupCards, isWithoutFactions = false) {
  const harness = await RouterTestingHarness.create('/groupes');
  const http = TestBed.inject(HttpTestingController);
  const asked = (file: string) =>
    http.expectOne(({ url }) => url.endsWith(`/v1/pages/${file}.json`));
  asked('worlds').flush(LISTS.worlds);
  asked('groups').flush(view);
  asked('factions').flush(
    isWithoutFactions ? null : LISTS.factions,
    isWithoutFactions ? { status: 503, statusText: 'Unavailable' } : undefined,
  );
  harness.detectChanges();
  return { harness, page: harness.routeNativeElement! };
}

const CHARTS = [
  'Les groupes au fil des saisons',
  'Jeux d’alliances',
  'Qui était où',
];

const titles = (page: HTMLElement) =>
  [...page.querySelectorAll('app-fiche-section h2')].map((title) =>
    title.textContent?.trim(),
  );

describe('la liste des groupes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [provideRouter(ARCHIVE_ROUTES)],
    });
  });

  it('mène à toutes les fiches de groupe', async () => {
    const { page } = await render(LISTS.groups);
    const paths = [...page.querySelectorAll('app-group-card a')].map((link) =>
      link.getAttribute('href'),
    );

    expect(paths.sort()).toEqual(
      groups.map(({ slug }) => `/groupes/${slug}`).sort(),
    );
  });

  it('ne garde que les groupes du type choisi, sans rayon vide', async () => {
    const { harness, page } = await render(LISTS.groups);
    const nation = [
      ...page.querySelectorAll<HTMLButtonElement>('#liste button'),
    ].find((button) => button.textContent?.includes('Nation'))!;

    nation.click();
    harness.detectChanges();

    expect(nation.getAttribute('aria-pressed')).toBe('true');
    expect(page.querySelectorAll('app-group-card')).toHaveLength(
      groups.filter(({ type }) => type === 'nation').length,
    );
    expect(titles(page)).toEqual([
      ...CHARTS,
      'Tous les groupes',
      'Sur plusieurs saisons',
      'Saison 4',
      'Saison 7',
      'Saison 8',
    ]);
  });

  it('garde la liste quand la vie des groupes n’arrive pas', async () => {
    const { page } = await render(LISTS.groups, true);

    expect(titles(page)[0]).toBe('Tous les groupes');
    expect(page.querySelectorAll('app-group-card')).toHaveLength(groups.length);
    expect(
      page.querySelector(
        'app-group-arcs, app-who-was-where, app-group-network',
      ),
    ).toBeNull();
  });

  it('montre une seule petite carte', async () => {
    const zebicorps = groups.find(({ id }) => id === 'zebicorps')!;
    const { page } = await render({ groups: [zebicorps], refs });

    expect(titles(page)).toEqual([...CHARTS, 'Tous les groupes', 'Saison 4']);
    expect(page.querySelector('app-group-card img')).toBeNull();
    // Without any member, only the events are counted
    expect(page.querySelector('.counts')?.textContent?.trim()).toBe(
      '1\u00a0événement',
    );
  });
});

describe('le rangement des groupes', () => {
  it('commence par ceux qui ont duré, puis suit les saisons', () => {
    const shelves = shelvesOf(groups, refTable(refs));

    expect(shelves.map(({ anchor }) => anchor)).toEqual([
      'durables',
      's2',
      's4',
      's7',
      's8',
    ]);
    expect(shelves[0].pictured[0].id).toBe('likorp');
    expect(shelves[0].plain.every(({ thumb }) => !thumb)).toBe(true);
    for (const { groups: all, pictured, plain } of shelves) {
      expect(pictured.length + plain.length).toBe(all.length);
    }
    expect(shelves.flatMap((shelf) => shelf.groups)).toHaveLength(
      groups.length,
    );
  });

  it('compte les types, le plus fréquent d’abord', () => {
    const choices = typeChoices(groups);

    expect(choices[0].label).toBe('Corporations');
    expect(choices.map(({ label }) => label)).toContain('Autres');
    expect(choices.reduce((total, { count }) => total + count, 0)).toBe(
      groups.length,
    );
  });
});
