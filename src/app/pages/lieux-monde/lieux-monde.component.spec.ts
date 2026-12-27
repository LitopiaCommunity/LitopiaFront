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

/** Sixty places, one out of three being a farm. */
function largeWorld(): WorldPage {
  const [model] = WORLDS.rich.refs;
  const refs = Array.from({ length: 60 }, (_, index) => ({
    ...model,
    id: `lieu-${index}`,
    slug: `lieu-${index}`,
    name: `Lieu ${index}`,
    kind: index % 3 === 0 ? 'ferme' : 'base',
  }));
  return { ...WORLDS.rich, refs, places: refs.map(({ id }) => id) };
}

const cardCount = (page: HTMLElement) =>
  page.querySelectorAll('.cards li').length;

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

  it('montre 24 lieux à la fois, et le nom de tous', async () => {
    const { harness, page } = await render(largeWorld());

    expect(cardCount(page)).toBe(24);
    expect(page.querySelectorAll('details li').length).toBe(60);
    button(page, 'Voir 24 lieux de plus').click();
    harness.detectChanges();
    expect(cardCount(page)).toBe(48);
    button(page, 'Voir 12 lieux de plus').click();
    harness.detectChanges();
    expect(cardCount(page)).toBe(60);
    expect(page.querySelector('.next')).toBeNull();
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

  it('ne propose pas de fiche pour un serveur créatif', async () => {
    const { world } = WORLDS.rich;
    const { page } = await render({
      ...WORLDS.rich,
      world: { ...world, id: 'crea-2019-2021', type: 'world' },
    });

    expect(page.querySelector('.season')).toBeNull();
  });
});
