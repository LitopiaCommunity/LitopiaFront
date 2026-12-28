import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BLUEMAP_EMBED_FACTORY } from '@litopiacommunity/bluemap-angular';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { ATLASES, LISTS } from '../../../testing/archive/views';
import { fakeEmbedFactory } from '../../../testing/fake-map-embed';
import { AtlasPage } from '../../apis/archive-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { ArchiveMap, MapCatalogue } from '../../map/map-catalogue';
import { MapEngine } from '../../map/map-engine';
import { Motion } from '../../motion/motion.service';

const MAPS: ArchiveMap[] = [
  ['overworld', null],
  ['nether', { full: 'litopia_s4_nether_complet', minY: 90, maxY: 127 }],
  ['end', null],
].map(([dimension, roof]) => ({
  id: `litopia_s4_${dimension}`,
  name: `Saison 4 - ${dimension}`,
  season: 'litopia-s4',
  dimension: dimension as string,
  roof: roof as ArchiveMap['roof'],
}));

describe('l’Atlas', () => {
  let fake: ReturnType<typeof fakeEmbedFactory>;
  let harness: RouterTestingHarness;
  let page: HTMLElement;

  beforeEach(() => {
    fake = fakeEmbedFactory();
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [
        provideRouter(ARCHIVE_ROUTES),
        { provide: BLUEMAP_EMBED_FACTORY, useValue: fake.factory },
      ],
    });
    vi.spyOn(TestBed.inject(MapEngine), 'isSupported').mockReturnValue(true);
    vi.spyOn(TestBed.inject(Motion), 'isAllowed').mockReturnValue(false);
    vi.spyOn(TestBed.inject(MapCatalogue), 'load').mockResolvedValue(MAPS);
  });

  afterEach(() => vi.restoreAllMocks());

  async function render(address: string, view: AtlasPage = ATLASES.rich) {
    harness = await RouterTestingHarness.create(address);
    const http = TestBed.inject(HttpTestingController);
    http
      .expectOne(({ url }) =>
        url.endsWith(`/v1/pages/atlas/${view.world.id}.json`),
      )
      .flush(view);
    http
      .expectOne(({ url }) => url.endsWith('/v1/pages/worlds.json'))
      .flush(LISTS.worlds);
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    page = harness.routeNativeElement!;
  }

  async function settle() {
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  const address = () => TestBed.inject(Router).url;
  const button = (text: string, inside = '') =>
    [...page.querySelectorAll<HTMLElement>(`${inside} button`)].find((found) =>
      found.textContent?.includes(text),
    )!;
  const names = () =>
    [...page.querySelectorAll('app-atlas-panel .row')].map((row) =>
      row.textContent?.trim(),
    );

  async function openMap() {
    button('Ouvrir la carte 3D').click();
    return vi.waitFor(() => {
      harness.detectChanges();
      expect(fake.embeds).toHaveLength(1);
      const [embed] = fake.embeds;
      embed.emit('idle', { loaded: 12, failed: 0, pending: 0 });
      harness.detectChanges();
      expect(page.querySelector('app-atlas-map')!.classList).toContain('live');
      return embed;
    });
  }

  it('dit ce que l’on y trouve, sans demander la carte', async () => {
    await render('/carte/s4');
    expect(page.querySelector('h1')!.textContent).toBe(
      'L’Atlas de la saison 4',
    );
    expect(page.querySelector('header')!.textContent).toContain('18 lieux');
    expect(names()).toContain('Spawn de la Saison 4');
    expect(
      page.querySelector('.cards a[href="/lieux/s4-spawn"]'),
    ).not.toBeNull();
    expect(TestBed.inject(MapCatalogue).load).not.toHaveBeenCalled();
    expect(fake.embeds).toHaveLength(0);
  });

  it('propose les autres mondes, et mène aux cercles ceux dont la carte est perdue', async () => {
    await render('/carte/s4');
    const link = (name: string) =>
      page.querySelector(`app-world-bar a[title^="${name}"]`)!;
    expect(link('Saison 4').getAttribute('href')).toBe('/carte/s4');
    expect(link('Saison 4').getAttribute('aria-current')).toBe('page');
    expect(link('Saison 1').getAttribute('href')).toBe(
      '/lieux/cercles?dans=s1',
    );
    expect(link('Saison 1').getAttribute('title')).toContain('carte perdue');
  });

  it('ouvre la carte, et y vole vers le lieu choisi dans la liste', async () => {
    await render('/carte/s4');
    const embed = await openMap();
    expect(embed.mapId).toBe('litopia_s4_overworld');

    button('Spawn de la Saison 4', 'app-atlas-panel').click();
    await settle();
    expect(address()).toBe('/carte/s4?lieu=s4-spawn');
    const sheet = page.querySelector('app-place-sheet')!;
    expect(sheet.querySelector('h2')!.textContent).toBe('Spawn de la Saison 4');
    expect(sheet.querySelector('.fiche')!.getAttribute('href')).toBe(
      '/lieux/s4-spawn',
    );
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(embed.flyTo).toHaveBeenCalled();
    });

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settle();
    expect(address()).toBe('/carte/s4');
    expect(page.querySelector('app-place-sheet')).toBeNull();
  });

  it('montre le toit du Nether pour un lieu qui s’y trouve, ou à la demande', async () => {
    await render('/carte/s4?dimension=nether');
    const embed = await openMap();
    expect(embed.mapId).toBe('litopia_s4_nether');
    button('Hub du Nether', 'app-atlas-panel').click();
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(embed.mapId).toBe('litopia_s4_nether_complet');
    });
    expect(address()).toBe('/carte/s4?lieu=s4-hub-du-nether');

    button('Overworld').click();
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(embed.mapId).toBe('litopia_s4_overworld');
    });
    expect(address()).toBe('/carte/s4');
  });

  it('respecte le toit que l’adresse demande', async () => {
    await render('/carte/s4?dimension=nether&toit=plein');
    expect((await openMap()).mapId).toBe('litopia_s4_nether_complet');
  });

  it('cherche dans toutes les dimensions, et masque un type', async () => {
    await render('/carte/s4');
    const input = page.querySelector<HTMLInputElement>(
      'app-atlas-panel input',
    )!;
    input.value = 'hub';
    input.dispatchEvent(new Event('input'));
    harness.detectChanges();
    expect(names()).toHaveLength(2);
    expect(names()[0]).toMatch(/Hub du Nether\s+Nether/);

    input.value = '';
    input.dispatchEvent(new Event('input'));
    button('Villes').click();
    harness.detectChanges();
    expect(button('Villes').getAttribute('aria-pressed')).toBe('false');
    expect(names()).not.toContain('Principauté de Xilidia');
  });

  it('décrit un chemin et ce qu’il dessert', async () => {
    const [route] = ATLASES.rich.routes;
    await render(`/carte/s4?chemin=${route.id}`);
    const sheet = page.querySelector('app-place-sheet')!;
    expect(sheet.textContent).toContain('blocs');
    expect(button('Nether').getAttribute('aria-pressed')).toBe('true');
  });

  it('ignore une adresse qui nomme un lieu ou une dimension inconnus', async () => {
    await render('/carte/s4?lieu=disparu&dimension=lune&toit=ouvert');
    expect(page.querySelector('app-place-sheet')).toBeNull();
    expect(button('Overworld').getAttribute('aria-pressed')).toBe('true');
  });

  it('garde ses lieux quand la carte est perdue, et ne propose pas de l’ouvrir', async () => {
    await render('/carte/kraftopia', ATLASES.poor);
    expect(page.querySelector('app-atlas-map')).toBeNull();
    expect(page.querySelector('.lost a')!.getAttribute('href')).toBe(
      '/lieux/cercles?dans=kraftopia',
    );
    expect(names()).toHaveLength(11);
    page.querySelector<HTMLElement>('app-atlas-panel .row')!.click();
    await settle();
    expect(page.querySelector('app-place-sheet .fiche')).not.toBeNull();
  });

  it('sans WebGL, laisse la liste et les cercles', async () => {
    vi.mocked(TestBed.inject(MapEngine).isSupported).mockReturnValue(false);
    await render('/carte/s4');
    expect(button('Ouvrir la carte 3D')).toBeUndefined();
    expect(page.querySelector('.message a')!.getAttribute('href')).toBe(
      '/lieux/cercles',
    );
    expect(names().length).toBeGreaterThan(5);
  });

  it('laisse à la recherche la touche Échap qui la ferme', async () => {
    await render('/carte/s4?lieu=s4-spawn');
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
    });
    event.preventDefault();
    document.dispatchEvent(event);
    await settle();
    expect(address()).toBe('/carte/s4?lieu=s4-spawn');
  });

  it('garde un message quand l’archive des cartes n’a plus ce monde', async () => {
    await render('/carte/s4');
    vi.mocked(TestBed.inject(MapCatalogue).load).mockResolvedValue([]);
    button('Ouvrir la carte 3D').click();
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(button('Réessayer')).toBeDefined();
    });
    expect(page.querySelector('.message')!.textContent).toContain(
      'ne répond pas',
    );
    expect(button('Overworld')).toBeDefined();
  });

  it('ne montre pas une carte dont aucune tuile n’arrive', async () => {
    vi.useFakeTimers({
      shouldAdvanceTime: true,
      toFake: ['setTimeout', 'clearTimeout'],
    });
    try {
      await render('/carte/s4');
      button('Ouvrir la carte 3D').click();
      await vi.waitFor(() => {
        vi.advanceTimersByTime(1);
        harness.detectChanges();
        expect(fake.embeds).toHaveLength(1);
      });
      await settle();
      const map = page.querySelector('app-atlas-map')!;
      vi.advanceTimersByTime(8_000);
      harness.detectChanges();
      expect(map.classList).toContain('loading');

      vi.advanceTimersByTime(8_000);
      harness.detectChanges();
      expect(map.classList).toContain('failed');
      expect(button('Réessayer')).toBeDefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it('dit que la carte ne répond pas, et laisse réessayer', async () => {
    vi.spyOn(console, 'warn').mockReturnValue();
    await render('/carte/s4');
    const load = vi.mocked(TestBed.inject(MapCatalogue).load);
    load.mockRejectedValueOnce(new Error('502'));
    button('Ouvrir la carte 3D').click();
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(button('Réessayer')).toBeDefined();
    });
    button('Réessayer').click();
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(fake.embeds).toHaveLength(1);
    });
  });
});
