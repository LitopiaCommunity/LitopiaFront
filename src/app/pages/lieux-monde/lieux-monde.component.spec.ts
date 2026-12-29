import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { WORLDS } from '../../../testing/archive/views';
import { WorldPage } from '../../apis/archive-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';

function flush(view: WorldPage) {
  TestBed.inject(HttpTestingController)
    .expectOne((request) => request.url.includes('/v1/pages/worlds/'))
    .flush(view);
}

async function render(view: WorldPage) {
  const harness = await RouterTestingHarness.create(
    `/lieux/monde/${view.world.id}`,
  );
  flush(view);
  harness.detectChanges();
  return { harness, page: harness.routeNativeElement! };
}

/** Sixty places, one out of three being a farm, and a village. */
function largeWorld(tree: WorldPage['tree'] = {}): WorldPage {
  const [model] = WORLDS.rich.refs;
  const refs = Array.from({ length: 60 }, (_, index) => ({
    ...model,
    id: `lieu-${index}`,
    slug: `lieu-${index}`,
    name: `Lieu ${index}`,
    kind: index === 1 ? 'village' : index % 3 === 0 ? 'ferme' : 'base',
  }));
  return { ...WORLDS.rich, refs, places: refs.map(({ id }) => id), tree };
}

/** A village with a district, and two bases with annexes. */
const TREE: WorldPage['tree'] = {
  'lieu-1': ['lieu-10', 'lieu-11'],
  'lieu-10': ['lieu-13'],
  'lieu-4': ['lieu-14', 'lieu-16'],
  'lieu-7': ['lieu-17'],
};

const cardCount = (page: HTMLElement) =>
  page.querySelectorAll('.cards li, .small-cards li').length;

const button = (page: HTMLElement, text: string) =>
  [...page.querySelectorAll('button')].find((found) =>
    found.textContent?.includes(text),
  )!;

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('les lieux d’un monde', () => {
  it('montre un petit monde sans filtre ni bouton', async () => {
    const { page } = await render(WORLDS.poor);

    expect(cardCount(page)).toBe(1);
    expect(page.querySelector('app-place-filters')).toBeNull();
    expect(page.querySelector('.next, details')).toBeNull();
    expect(page.querySelector('.season')!.getAttribute('href')).toBe(
      '/saisons/s1',
    );
  });

  it('mène à l’Atlas quand le monde a une carte', async () => {
    const { page } = await render({
      ...WORLDS.rich,
      world: {
        ...WORLDS.rich.world,
        map: { season: 'litopia-s2', terrainOnly: false },
      },
    });
    expect(page.querySelector('a[href="/carte/kraftopia"]')).not.toBeNull();
  });

  it('range par type un grand monde sans ensembles, et nomme tous les lieux', async () => {
    const { page } = await render(largeWorld());
    const titles = [...page.querySelectorAll('app-fiche-section h2')];

    // The village first, whatever its number
    expect(titles.map((title) => title.textContent)).toEqual([
      'Villages',
      'Bases',
      'Fermes',
    ]);
    expect(cardCount(page)).toBe(1 + 6 + 6);
    expect(page.querySelector('#type-village .next')).toBeNull();
    expect(page.querySelectorAll('app-place-forest li').length).toBe(60);
  });

  it('ouvre un type en entier, 24 lieux à la fois', async () => {
    const { harness, page } = await render(largeWorld());
    const scrollIntoView = vi.fn();
    page.querySelector('app-place-filters')!.scrollIntoView = scrollIntoView;

    button(page, 'Voir les 39').click();
    harness.detectChanges();
    expect(scrollIntoView).toHaveBeenCalled();
    expect(cardCount(page)).toBe(24);
    button(page, 'Voir 15 lieux de plus').click();
    harness.detectChanges();
    expect(cardCount(page)).toBe(39);
    expect(page.querySelector('.next')).toBeNull();
  });

  it('propose les autres types quand le nom cherché n’est pas dans celui-ci', async () => {
    const { harness, page } = await render(largeWorld());
    button(page, 'Fermes').click();
    const search = page.querySelector('input')!;
    search.value = 'lieu 10';
    search.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(cardCount(page)).toBe(0);

    button(page, 'Voir 1 résultat dans les autres types').click();
    harness.detectChanges();
    expect(cardCount(page)).toBe(1);
  });

  it('filtre par type puis par nom', async () => {
    const { harness, page } = await render(largeWorld());
    const status = () => page.querySelector('[role=status]')!.textContent;

    button(page, 'Fermes').click();
    harness.detectChanges();
    expect(cardCount(page)).toBe(20);
    expect(status()).toBe('20 lieux sur 60');

    const search = page.querySelector('input')!;
    search.value = 'introuvable';
    search.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(cardCount(page)).toBe(0);
    expect(status()).toBe('Aucun lieu trouvé');
  });

  it('retrouve ses choix au retour, mais pas dans un autre monde', async () => {
    const { harness, page } = await render(largeWorld());
    button(page, 'Fermes').click();
    harness.detectChanges();

    await harness.navigateByUrl('/lieux/monde/s1');
    flush(WORLDS.poor);
    harness.detectChanges();
    expect(cardCount(harness.routeNativeElement!)).toBe(1);

    await harness.navigateByUrl('/lieux/monde/kraftopia');
    flush(largeWorld());
    harness.detectChanges();
    expect(cardCount(harness.routeNativeElement!)).toBe(20);
  });

  it('sépare les ensembles des lieux isolés', async () => {
    const { harness, page } = await render(largeWorld(TREE));
    const titles = (selector: string) =>
      [...page.querySelectorAll(`${selector} app-place-set-card a`)].map(
        (link) => link.textContent,
      );

    // The village is kept apart from the bases, the largest set comes first
    expect(titles('#villes')).toEqual(['Lieu 1']);
    expect(titles('#ensembles')).toEqual(['Lieu 4', 'Lieu 7']);
    expect(page.querySelector('#villes .count')!.textContent).toContain('3');
    // 60 places, less three sets and the six that they hold
    expect(page.querySelector('#isoles app-badge')!.textContent).toBe('51');
    expect(cardCount(page)).toBe(12);

    button(page, 'Voir 24 lieux de plus').click();
    harness.detectChanges();
    expect(cardCount(page)).toBe(36);
  });

  it('cherche aussi dans les ensembles, et dit lequel', async () => {
    const { harness, page } = await render(largeWorld(TREE));
    const search = page.querySelector('input')!;
    search.value = 'lieu 13';
    search.dispatchEvent(new Event('input'));
    harness.detectChanges();

    expect(cardCount(page)).toBe(1);
    expect(page.querySelector('.results .detail')!.textContent).toBe(
      'Base · Lieu 10',
    );
    expect(page.querySelector('#villes, #isoles')).toBeNull();
  });

  it('déplie un ensemble jusqu’au dernier niveau, sans JavaScript', async () => {
    const { page } = await render(largeWorld(TREE));

    // The main set is open, the others wait for a click
    const main = page.querySelector<HTMLDetailsElement>('#villes .inside')!;
    expect(main.open).toBe(true);
    expect(
      [...page.querySelectorAll('#ensembles .inside')].map((found) =>
        found.hasAttribute('open'),
      ),
    ).toEqual([false, false]);
    // The district, open too, and what it holds
    const panel = page.querySelector('#villes .panel')!;
    const district = panel.querySelector<HTMLDetailsElement>('details')!;
    const inDistrict = district.nextElementSibling!;
    expect(district.open).toBe(true);
    expect(district.querySelector('strong')!.textContent).toBe('Lieu 10');
    expect(inDistrict.querySelector('.fiche')!.getAttribute('href')).toBe(
      '/lieux/lieu-10',
    );
    expect(inDistrict.querySelector('.alone a')!.getAttribute('href')).toBe(
      '/lieux/lieu-13',
    );
  });

  it('range tous les noms sous leur ensemble', async () => {
    const { page } = await render(largeWorld(TREE));

    expect(page.querySelectorAll('app-place-forest li').length).toBe(60);
    const inner = [...page.querySelectorAll('app-place-forest li li li a')];
    expect(inner.map((link) => link.textContent)).toEqual(['Lieu 13']);
  });

  it('ne propose pas de fiche pour un serveur créatif', async () => {
    const { world } = WORLDS.rich;
    const { page } = await render({
      ...WORLDS.rich,
      world: { ...world, id: 'crea-2019-2021', type: 'world' },
    });

    expect(page.querySelector('.season')).toBeNull();
  });

  it('mène à ses cercles', async () => {
    const { page } = await render(WORLDS.poor);

    expect(
      page.querySelector('a[href="/lieux/cercles?dans=s1"]'),
    ).not.toBeNull();
  });
});
