import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS, SEASONS } from '../../../testing/archive/views';
import { Chronicles } from '../../apis/archive-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';

const { chronicles } = LISTS;

const chapterOf = (id: string) =>
  chronicles.chapters.find((chapter) => chapter.id === id)!;

/** The story reduced to some of its chapters. */
const storyOf = (...chapters: Chronicles['chapters']): Chronicles => ({
  ...chronicles,
  chapters,
});

/** Once the navigations and the answers are over. What they add then asks for its own events. */
async function settle({ fixture }: RouterTestingHarness) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  fixture.detectChanges();
}

async function render(view: Chronicles, address = '/chroniques/recit') {
  const harness = await RouterTestingHarness.create(address);
  TestBed.inject(HttpTestingController)
    .expectOne((request) => request.url.endsWith('/v1/pages/chronicles.json'))
    .flush(view);
  await settle(harness);
  return { harness, page: harness.routeNativeElement! };
}

const texts = (page: HTMLElement, selector: string) =>
  [...page.querySelectorAll(selector)].map((found) =>
    found.textContent?.replace(/\s+/g, ' ').trim(),
  );

/** What the chapters ask for once they are near. The tests have no window to scroll: all of them. */
function seasonRequests(): TestRequest[] {
  return TestBed.inject(HttpTestingController).match((request) =>
    request.url.includes('/v1/pages/seasons/'),
  );
}

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('la page du récit', () => {
  it('raconte les 14 saisons, avec leurs seuls moments essentiels', async () => {
    const { page } = await render(chronicles);

    expect(page.querySelectorAll('app-chapter').length).toBe(14);
    expect(texts(page, '.subtitle')).toEqual([
      '14 saisons · 33 moments essentiels',
    ]);
    expect(texts(page, '[aria-pressed=true]')).toEqual(['Essentiel 33']);
    expect(page.querySelectorAll('.moments li').length).toBe(33);
    expect(page.querySelector('app-chapter-events')).toBeNull();
    expect(seasonRequests()).toEqual([]);
  });

  it('mène à chaque chapitre, sans changer de niveau', async () => {
    const { page } = await render(
      chronicles,
      '/chroniques/recit?niveau=detaille',
    );
    const links = [...page.querySelectorAll('app-season-nav a')];
    expect(links.length).toBe(14);
    expect(links[7].getAttribute('href')).toBe(
      '/chroniques/recit?niveau=detaille#s4',
    );
    expect(page.querySelector('section#s4')).not.toBeNull();
  });

  it('dessine dix ans de collines, qui mènent chacune à sa saison', async () => {
    const { harness, page } = await render(chronicles);
    const hills =
      page.querySelectorAll<HTMLButtonElement>('app-terrain button');

    expect(hills.length).toBe(14);
    expect(hills[7].textContent).toContain('Saison 4 : 206 événements');
    // One of the pictures of the seasons, another one every day
    expect(
      page.querySelectorAll('.opening.banner app-banner-image').length,
    ).toBe(1);

    hills[7].click();
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe('/chroniques/recit#s4');
  });

  it('propose la suite en bas de la page', async () => {
    const { page } = await render(storyOf(chapterOf('s4')));
    const ways = [...page.querySelectorAll('app-keep-exploring a')];
    expect(ways.map((way) => way.getAttribute('href'))).toEqual([
      '/lieux',
      '/groupes',
      '/membres',
    ]);
  });

  it('ouvre un chapitre sur son image, et mène à la fiche de la saison', async () => {
    const { page } = await render(storyOf(chapterOf('s4')));

    expect(texts(page, 'app-chapter h2')).toEqual(['Litopia Saison 4']);
    expect(texts(page, '.opening app-badge')).toEqual([
      'Chapitre 8 · 2020-2021',
    ]);
    expect(
      page
        .querySelector('app-chapter app-banner-image a')!
        .getAttribute('href'),
    ).toContain(chapterOf('s4').image!.src);
    const more = page.querySelector('.more a')!;
    expect(more.textContent).toContain('Ouvrir la fiche de la saison 4');
    expect(more.getAttribute('href')).toBe('/saisons/s4');
  });

  it('met les moments à côté du résumé, avec une ou deux images', async () => {
    const { page } = await render(storyOf(chapterOf('s4')));

    expect(texts(page, '.moments h3')).toEqual(['Moments essentiels']);
    expect(page.querySelectorAll('.moments li a').length).toBe(6);
    expect(page.querySelectorAll('.columns img').length).toBe(2);
    expect(
      page.querySelector('.columns img')!.getAttribute('src'),
    ).not.toContain(chapterOf('s4').image!.thumb);
  });

  it('ne charge d’avance que l’image du premier chapitre', async () => {
    const { page } = await render(chronicles);
    const loading = [
      ...page.querySelectorAll('app-chapter app-banner-image'),
    ].map((banner) => banner.querySelector('img')!.getAttribute('loading'));
    expect(loading).toEqual([null, ...Array(13).fill('lazy')]);
  });

  it('raconte une saison pauvre sans rien laisser de vide', async () => {
    const poor = {
      ...chapterOf('s8'),
      image: null,
      summary: null,
      events: [],
      levelCounts: {},
    };
    const { page } = await render(
      storyOf(poor),
      '/chroniques/recit?niveau=tout',
    );

    expect(texts(page, 'app-chapter h2').length).toBe(1);
    expect(page.querySelector('.cover .lead')!.textContent).toContain(
      poor.description.slice(0, 20),
    );
    expect(page.querySelector('app-chapter app-banner-image')).toBeNull();
    expect(page.querySelector('.moments, figure')).toBeNull();
    expect(page.querySelector('app-chapter-events')).toBeNull();
  });
});

describe('les niveaux du récit', () => {
  it('ajoutent les événements suivants sous les moments', async () => {
    const { harness, page } = await render(storyOf(chapterOf('s4')));
    const buttons = page.querySelectorAll<HTMLButtonElement>(
      'app-level-switch button',
    );

    buttons[1].click();
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe(
      '/chroniques/recit?niveau=detaille',
    );
    expect(texts(page, 'app-chapter-events h3')).toEqual([
      'Et aussi 17 événements',
    ]);
    seasonRequests()[0].flush(SEASONS.rich);
    await settle(harness);
    expect(page.querySelectorAll('.timeline li').length).toBe(17);
    // A month of the chart shows all its events, whatever their level
    const july = page.querySelector<HTMLButtonElement>(
      'app-chapter-events [aria-label^="Juillet 2020"]',
    )!;
    july.click();
    harness.detectChanges();
    expect(page.querySelectorAll('.timeline li').length).toBe(41);
    july.click();
    harness.detectChanges();
    expect(page.querySelector('app-chapter-events details')).toBeNull();

    // The same view holds the other level
    buttons[2].click();
    await settle(harness);
    expect(seasonRequests()).toEqual([]);
    expect(page.querySelectorAll('.timeline li').length).toBe(20);
    expect(texts(page, 'app-chapter-events summary')).toEqual([
      'Voir les 180 autres événements',
    ]);

    buttons[0].click();
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe('/chroniques/recit');
    expect(page.querySelector('app-chapter-events')).toBeNull();
  });

  it('mènent à la fiche de la saison quand l’archive ne répond pas', async () => {
    const { harness, page } = await render(
      storyOf(chapterOf('s4')),
      '/chroniques/recit?niveau=detaille',
    );
    seasonRequests()[0].flush(null, { status: 503, statusText: 'En panne' });
    await settle(harness);
    expect(
      page.querySelector('app-chapter-events a')!.getAttribute('href'),
    ).toBe('/saisons/s4');
  });
});
