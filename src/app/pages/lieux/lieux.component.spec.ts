import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS, WORLDS } from '../../../testing/archive/views';
import { WorldCard } from '../../apis/archive-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';

let harness: RouterTestingHarness;

async function settle() {
  harness.detectChanges();
  await harness.fixture.whenStable();
  harness.detectChanges();
}

async function render(worlds: WorldCard[]): Promise<HTMLElement> {
  harness = await RouterTestingHarness.create('/lieux');
  TestBed.inject(HttpTestingController)
    .expectOne((request) => request.url.endsWith('/v1/pages/worlds.json'))
    .flush(worlds);
  harness.detectChanges();
  return harness.routeNativeElement!;
}

const texts = (page: HTMLElement, selector: string) =>
  [...page.querySelectorAll(selector)].map((found) =>
    found.textContent?.replace(/\s+/g, ' ').trim(),
  );

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('les mondes et leurs lieux', () => {
  it('sépare les 14 saisons des 3 serveurs créatifs', async () => {
    const page = await render(LISTS.worlds);

    expect(texts(page, 'h2')).toEqual(['Les saisons', 'Les serveurs créatifs']);
    expect(
      [...page.querySelectorAll('section')].map(
        (part) => part.querySelectorAll('.world').length,
      ),
    ).toEqual([14, 3]);
    expect(
      page.querySelector('a[href="/lieux/monde/s4"]')!.textContent,
    ).toContain('Saison 4');
    expect(texts(page, '.detail')).toContain('2020-2021 · Minecraft 1.16.x');
    expect(texts(page, '.detail')).toContain('Minecraft 1.17');
    expect(texts(page, '.count')).toContain('1 lieu');
  });

  it('mène aux mêmes lieux, en cercles', async () => {
    const page = await render(LISTS.worlds);

    expect(page.querySelector('a[href="/lieux/cercles"]')).not.toBeNull();
  });

  it('déplie les lieux d’un monde, demandés seulement alors', async () => {
    const page = await render(LISTS.worlds);
    const http = TestBed.inject(HttpTestingController);
    await settle();
    const branches = page.querySelector('app-world-branches:has(details)')!;
    const details = branches.querySelector('details')!;
    const isAsked = ({ url }: { url: string }) =>
      url.includes('/v1/pages/worlds/');
    http.expectNone(isAsked);

    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    const [first, second, third] = WORLDS.rich.places;
    http.expectOne(isAsked).flush({
      ...WORLDS.rich,
      places: [first, second, third],
      tree: { [first]: [second], [second]: [third] },
    });
    await settle();

    // Three levels, one in the other
    expect(branches.querySelectorAll('.sets .sets .alone a').length).toBe(1);
  });

  it('le dit quand les lieux d’un monde ne viennent pas', async () => {
    const page = await render(LISTS.worlds);
    await settle();
    const branches = page.querySelector('app-world-branches:has(details)')!;
    const details = branches.querySelector('details')!;
    (details as HTMLDetailsElement).open = true;
    details.dispatchEvent(new Event('toggle'));
    TestBed.inject(HttpTestingController)
      .expectOne(({ url }) => url.includes('/v1/pages/worlds/'))
      .flush(null, { status: 503, statusText: 'Down' });
    await settle();

    expect(branches.querySelector('[role=status] a')).not.toBeNull();
  });

  it('n’a pas de partie vide', async () => {
    const page = await render(
      LISTS.worlds.filter(({ type }) => type === 'season'),
    );

    expect(texts(page, 'h2')).toEqual(['Les saisons']);
  });
});
