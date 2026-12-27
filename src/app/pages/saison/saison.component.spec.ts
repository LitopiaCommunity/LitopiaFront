import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { SEASONS } from '../../../testing/archive/views';
import { SeasonPage } from '../../apis/archive-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';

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

const withMap = (map: SeasonPage['season']['map']): SeasonPage => ({
  ...SEASONS.poor,
  season: { ...SEASONS.poor.season, map },
});

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('la fiche d’une saison', () => {
  it('montre toute une saison riche', async () => {
    const { page } = await render(SEASONS.rich);

    expect(texts(page, 'h2')).toEqual([
      'Histoire',
      'Temps forts',
      'Chronologie',
      'Ils y étaient',
      'Groupes',
      'Lieux',
      'Galerie',
    ]);
    expect(texts(page, '.figures li')).toEqual([
      '95 joueurs',
      '206 événements',
      '307 lieux',
      '32 groupes',
    ]);
    expect(texts(page, '.lead')).toEqual([SEASONS.rich.season.summary!.trim()]);
    expect(texts(page, 'blockquote')).toEqual([
      SEASONS.rich.season.description,
    ]);
    expect(texts(page, '#temps-forts li').length).toBe(8);
    expect(page.querySelector('.all-places')!.getAttribute('href')).toBe(
      '/lieux/monde/s4',
    );
    expect(texts(page, 'app-previous-next a')).toEqual([
      'LitoronaVirus',
      'Better MC',
    ]);
    expect(texts(page, 'app-copy-button button')).toEqual(['Copier']);
  });

  it('ouvre la chronologie sur Détaillé, et garde tous les événements dans la page', async () => {
    const { harness, page } = await render(SEASONS.rich);
    const counts = () => [
      page.querySelectorAll('.timeline li').length,
      page.querySelectorAll('app-event-list details li').length,
    ];
    expect(texts(page, '[aria-pressed=true]')).toEqual(['Détaillé 23']);
    expect(counts()).toEqual([23, 183]);

    page.querySelector<HTMLButtonElement>('app-level-switch button')!.click();
    harness.detectChanges();
    expect(counts()).toEqual([6, 200]);
  });

  it('sans histoire ni résumé, commence par la description', async () => {
    const { page } = await render(SEASONS.poor);

    expect(texts(page, '.lead')).toEqual([
      SEASONS.poor.season.description.trim(),
    ]);
    expect(page.querySelector('blockquote')).toBeNull();
    expect(texts(page, 'h2')).toEqual([
      'Chronologie',
      'Ils y étaient',
      'Groupes',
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

  it('ne propose pas de niveaux pour quelques événements', async () => {
    const { page } = await render({
      ...SEASONS.rich,
      events: SEASONS.rich.events.slice(0, 7),
    });
    expect(page.querySelector('app-level-switch')).toBeNull();
    expect(page.querySelectorAll('.timeline li').length).toBe(7);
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

  it('est perdue quand son poids est inconnu', async () => {
    const { page } = await render(SEASONS.oubliee);
    expect(texts(page, 'app-season-map strong')).toEqual(['Carte perdue']);
    expect(page.querySelector('app-season-map a')).toBeNull();
  });

  it('n’est pas encore disponible quand son poids est connu', async () => {
    const { page } = await render(
      withMap({ available: false, downloadUrl: null, size: '~ 8.1 GB' }),
    );
    expect(texts(page, 'app-season-map')).toEqual([
      'Carte pas encore disponible',
    ]);
  });

  it('n’est pas évoquée quand on n’en sait rien', async () => {
    const { page } = await render(withMap(null));
    expect(page.querySelector('app-season-map')).toBeNull();
  });
});
