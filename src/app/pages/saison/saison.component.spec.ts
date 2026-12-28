import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS, SEASONS } from '../../../testing/archive/views';
import { SeasonPage } from '../../apis/archive-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { typeset } from '../../archive/french-text';
import { SeasonCards } from '../../archive/season-cards.service';

/** The page of a season, once its view has arrived. */
async function render(view: SeasonPage) {
  const harness = await RouterTestingHarness.create(
    `/saisons/${view.season.id}`,
  );
  TestBed.inject(HttpTestingController)
    .expectOne((request) => request.url.includes('/v1/pages/seasons/'))
    .flush(view);
  harness.detectChanges();
  return { harness, page: harness.routeNativeElement! };
}

const texts = (page: HTMLElement, selector: string) =>
  [...page.querySelectorAll(selector)].map((found) =>
    found.textContent?.replace(/\s+/g, ' ').trim(),
  );

const hrefs = (page: HTMLElement, selector: string) =>
  [...page.querySelectorAll(selector)].map((link) => link.getAttribute('href'));

/** A text of the archive, as `texts` reads it. */
const printed = (text: string) => typeset(text).replace(/\s+/g, ' ').trim();

const withMap = (map: SeasonPage['season']['map']): SeasonPage => ({
  ...SEASONS.poor,
  season: { ...SEASONS.poor.season, map },
});

beforeEach(() => {
  // The browser of the tests does not scroll
  Element.prototype.scrollIntoView = vi.fn();
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('la fiche d’une saison', () => {
  it('montre toute une saison riche', async () => {
    const { page } = await render(SEASONS.rich);

    expect(texts(page, 'h2')).toEqual([
      'Temps forts',
      'Histoire',
      'Chronologie',
      'Ils y étaient',
      'Lieux',
      'Galerie',
    ]);
    expect(texts(page, '.figures li')).toEqual([
      '95 joueurs',
      '206 événements dont 6 essentiels',
      '307 lieux',
      '32 groupes',
    ]);
    expect(texts(page, '.lead')).toEqual([
      printed(SEASONS.rich.season.summary!),
    ]);
    expect(texts(page, 'blockquote')).toEqual([
      SEASONS.rich.season.description,
    ]);
    expect(texts(page, 'app-badge')[0]).toBe('Chapitre 8 · 2020-2021');
    expect(texts(page, '.subtitle')).toEqual([
      'Du 28 juin 2020 au 10 juillet 2021 · Minecraft 1.16.x',
    ]);
    // The 6 essential events, and the 3 others that the archive chose
    expect(page.querySelectorAll('#moments li').length).toBe(9);
    expect(page.querySelectorAll('app-fiche-chips li').length).toBe(32);
    expect(page.querySelectorAll('.places li').length).toBe(6);
    expect(hrefs(page, '.all-places a')).toEqual([
      '/lieux/monde/s4',
      '/lieux/cercles?dans=s4',
      '/jouer?monde=s4#mondes',
    ]);
    expect(texts(page, 'app-next-chapter a')).toEqual([
      'LitoronaVirus',
      'Better MC',
    ]);
    expect(page.querySelectorAll('app-copy-button').length).toBe(1);
  });

  it('mène à l’Atlas quand sa carte existe encore', async () => {
    const { harness, page } = await render(SEASONS.rich);
    TestBed.inject(SeasonCards).load();
    TestBed.inject(HttpTestingController)
      .expectOne((request) => request.url.endsWith('/pages/worlds.json'))
      .flush(LISTS.worlds);
    harness.detectChanges();
    expect(hrefs(page, '.all-places a')).toContain('/carte/s4');
  });

  it('ouvre la chronologie sur Détaillé, et garde tous les événements dans la page', async () => {
    const { harness, page } = await render(SEASONS.rich);
    const counts = () => [
      page.querySelectorAll('app-timeline li').length,
      page.querySelectorAll('app-season-timeline details li').length,
    ];
    expect(texts(page, '[aria-pressed=true]')).toEqual(['Détaillé 23']);
    expect(counts()).toEqual([23, 183]);

    page.querySelector<HTMLButtonElement>('app-level-switch button')!.click();
    harness.detectChanges();
    expect(counts()).toEqual([6, 200]);
  });

  it('ne montre que les événements du mois choisi, de tous les niveaux', async () => {
    const { harness, page } = await render(SEASONS.rich);
    const shown = () => page.querySelectorAll('app-timeline li').length;
    page
      .querySelectorAll<HTMLButtonElement>(
        'app-activity-chart .column button',
      )[1]
      .click();
    harness.detectChanges();
    expect(shown()).toBe(41);
    expect(page.querySelector('app-season-timeline details')).toBeNull();

    page
      .querySelector<HTMLButtonElement>('app-activity-chart .legend button')!
      .click();
    harness.detectChanges();
    expect(shown()).toBe(23);
  });

  it('met sur la ligne tous les événements de la liste que l’on ouvre', async () => {
    const { harness, page } = await render(SEASONS.rich);
    const details = page.querySelector<HTMLDetailsElement>(
      'app-season-timeline details',
    )!;
    expect(texts(page, 'app-season-timeline summary')).toEqual([
      'Voir les 183 autres événements',
    ]);
    details.open = true;
    details.dispatchEvent(new Event('toggle'));
    harness.detectChanges();

    expect(page.querySelectorAll('app-timeline li').length).toBe(206);
    expect(page.querySelector('app-season-timeline details')).toBeNull();
    expect(texts(page, '[aria-pressed=true]')).toEqual(['Tout 206']);
    // The small events then get the summaries that the page did not hold
    TestBed.inject(HttpTestingController).expectOne((request) =>
      request.url.endsWith('/v1/pages/timeline/s4.json'),
    );
  });

  it('range les événements sous leur mois', async () => {
    const { page } = await render(SEASONS.rich);
    expect(texts(page, 'app-timeline h3').slice(0, 3)).toEqual([
      'Juin 2020',
      'Juillet 2020',
      'Août 2020',
    ]);
  });

  it('mène d’une colline du relief au mois de la chronologie', async () => {
    const { harness, page } = await render(SEASONS.rich);
    page.querySelectorAll<HTMLButtonElement>('app-terrain button')[1].click();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(texts(page, 'app-activity-chart [aria-pressed=true]').length).toBe(
      1,
    );
    expect(page.querySelectorAll('app-timeline li').length).toBe(41);
    expect(TestBed.inject(Router).url).toBe('/saisons/s4#chronologie');
  });

  it('présente les groupes illustrés avant les noms de tous', async () => {
    const { page } = await render(SEASONS.rich);
    expect(page.querySelectorAll('.groups app-picture-card').length).toBe(3);
  });

  it('se passe de graphique et d’anecdotes quand elle a peu d’événements', async () => {
    const { page } = await render({
      ...SEASONS.rich,
      events: SEASONS.rich.events.slice(0, 7),
    });
    expect(page.querySelector('app-activity-chart')).toBeNull();
    // The ground is still there, without anything to choose
    expect(page.querySelector('app-terrain path')).not.toBeNull();
    expect(page.querySelector('app-terrain button')).toBeNull();
    expect(page.querySelector('app-anecdote-card')).toBeNull();
  });

  it('sans histoire ni résumé, commence par la description', async () => {
    const { page } = await render(SEASONS.poor);

    expect(texts(page, '.lead')).toEqual([
      printed(SEASONS.poor.season.description),
    ]);
    expect(page.querySelector('blockquote')).toBeNull();
    expect(texts(page, 'h2')).toEqual([
      'Temps forts',
      'Chronologie',
      'Ils y étaient',
      'Lieux',
      'Galerie',
    ]);
  });

  it('écrit la description de la saison Oubliée telle quelle', async () => {
    const { page } = await render(SEASONS.oubliee);
    expect(page.querySelector('blockquote')!.textContent).toBe(
      SEASONS.oubliee.season.description,
    );
  });

  it('recommence sur Détaillé quand on passe à une autre saison', async () => {
    const { harness, page } = await render(SEASONS.rich);
    page.querySelector<HTMLButtonElement>('app-level-switch button')!.click();
    harness.detectChanges();
    expect(texts(page, '[aria-pressed=true]')).toEqual(['Essentiel 6']);

    await harness.navigateByUrl('/saisons/s8');
    TestBed.inject(HttpTestingController)
      .expectOne((request) => request.url.includes('/v1/pages/seasons/s8'))
      .flush(SEASONS.poor);
    harness.detectChanges();
    expect(texts(page, 'h1')).toEqual([SEASONS.poor.season.name]);
    // « Détaillé » would repeat the great moments
    expect(texts(page, '[aria-pressed=true]')).toEqual([
      `Tout ${SEASONS.poor.events.length}`,
    ]);
    expect(page.querySelectorAll('app-timeline li').length).toBe(12);
  });

  it('ne s’ouvre pas sur l’image d’un grand moment quand elle en a une autre', async () => {
    const { page } = await render(SEASONS.rich);
    const { media } = SEASONS.rich;
    const opening = page.querySelector('app-banner-image a')!;
    expect(opening.getAttribute('href')).toContain(media[1].src);
    // The gallery does not begin with it again
    const first = page.querySelector('app-gallery a')!.getAttribute('href');
    expect(first).not.toContain(media[1].src);
    // The fan has the first pictures, the grid the others
    const count = (list: string) => page.querySelectorAll(`${list} li`).length;
    expect(count('app-picture-fan')).toBe(7);
    expect(count('app-gallery')).toBe(media.length - 7);
  });

  it('garde l’image de la saison quand on ignore la taille des autres', async () => {
    const media = SEASONS.rich.media.map((image) => ({ ...image, w: null }));
    const { page } = await render({ ...SEASONS.rich, media });
    expect(
      page.querySelector('app-banner-image a')!.getAttribute('href'),
    ).toContain(media[0].src);
  });

  it('complète les grands moments quand il y en a trop peu', async () => {
    // One essential event, seven important ones
    const { page } = await render(SEASONS.poor);
    expect(page.querySelectorAll('#moments li').length).toBe(8);
    expect(texts(page, '#moments app-badge')).toEqual(['Essentiel']);
  });

  it('mène du nombre de groupes à leur liste', async () => {
    const { page } = await render(SEASONS.rich);
    const href = page
      .querySelector('.figures li:last-child a')!
      .getAttribute('href')!;
    expect(page.querySelector(href.slice(href.indexOf('#')))).not.toBeNull();
  });

  it('range à la fin ce qui n’a pas de date', async () => {
    const { harness, page } = await render(SEASONS.rich);
    page
      .querySelector<HTMLButtonElement>('app-level-switch button:last-child')!
      .click();
    harness.detectChanges();
    const dates = texts(page, 'app-timeline time');
    expect(dates.at(0)).toBe('28 juin 2020, 14 h');
    expect(dates.at(-1)).toBe('Pendant la saison');
  });

  it('n’a pas de chronologie quand elle répéterait les grands moments', async () => {
    const { season, events } = SEASONS.rich;
    const { page } = await render({
      ...SEASONS.rich,
      season: { ...season, highlights: events.slice(0, 3).map(({ id }) => id) },
      events: events.slice(0, 3),
    });
    expect(page.querySelectorAll('#moments li').length).toBe(3);
    expect(texts(page, 'h2')).not.toContain('Chronologie');
    expect(
      page.querySelector('.figures li:nth-child(2) a')!.getAttribute('href'),
    ).toMatch(/#moments$/);
  });

  it('ne propose pas de niveaux pour quelques événements', async () => {
    const { page } = await render({
      ...SEASONS.rich,
      season: { ...SEASONS.rich.season, highlights: [] },
      events: SEASONS.rich.events.slice(0, 7),
    });
    expect(page.querySelector('app-level-switch')).toBeNull();
    expect(page.querySelectorAll('app-timeline li').length).toBe(7);
  });
});

describe('la carte d’une saison', () => {
  it('se télécharge, avec son poids', async () => {
    const { page } = await render(SEASONS.rich);
    const link = page.querySelector('app-season-map a')!;
    expect(link.getAttribute('href')).toBe(
      SEASONS.rich.season.map!.downloadUrl,
    );
    expect(link.textContent).toMatch(/Télécharger la carte\s+16,6\sGo/);
  });

  it('est perdue quand l’archive écrit « ? » à la place de son poids', async () => {
    const { page } = await render(SEASONS.oubliee);
    expect(texts(page, 'app-season-map strong')).toEqual(['Carte perdue']);
    expect(page.querySelector('app-season-map a')).toBeNull();
  });

  it.each(['~ 8.1 GB', null])(
    'n’est pas encore disponible quand rien ne la dit perdue (%s)',
    async (size) => {
      const { page } = await render(
        withMap({ available: false, downloadUrl: null, size }),
      );
      expect(texts(page, 'app-season-map')).toEqual([
        'Carte pas encore disponible',
      ]);
    },
  );

  it('n’est pas évoquée quand on n’en sait rien', async () => {
    const { page } = await render(withMap(null));
    expect(page.querySelector('app-season-map')).toBeNull();
  });
});
