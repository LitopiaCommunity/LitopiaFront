import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BLUEMAP_EMBED_FACTORY } from '@litopiacommunity/bluemap-angular';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { ATLASES, LISTS } from '../../../testing/archive/views';
import {
  FakeMapEmbed,
  fakeEmbedFactory,
} from '../../../testing/fake-map-embed';
import { AtlasPage } from '../../apis/archive-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { ArchiveMap, MapCatalogue } from '../../map/map-catalogue';
import { MapEngine } from '../../map/map-engine';
import { RuntimeConfigService } from '../../runtime-config.service';
import { Motion } from '../../motion/motion.service';
import { AtlasMapComponent } from './atlas-map/atlas-map.component';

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

  beforeEach(setUp);

  function setUp() {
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
  }

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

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
    [...page.querySelectorAll('app-atlas-panel .row .name')].map((name) =>
      name.textContent?.trim(),
    );
  const line = (text: string) =>
    [...page.querySelectorAll<HTMLElement>('app-atlas-panel .row')].find(
      (found) => found.textContent?.includes(text),
    )!;

  const roofButtons = (selector = '') =>
    [...page.querySelectorAll(`.roof button${selector}`)].map(
      ({ textContent }) => textContent?.trim(),
    );
  const pressed = () => roofButtons('[aria-pressed="true"]');

  /** What the engine was asked for, in the words of the address. */
  const roofIn = ({ hiresSources = [] }: FakeMapEmbed) =>
    ['masque', 'plein', 'bati'][hiresSources.length];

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

    line('Spawn de la Saison 4').click();
    await settle();
    expect(address()).toBe('/carte/s4?lieu=s4-spawn');
    const sheet = page.querySelector('app-place-sheet')!;
    expect(sheet.querySelector('h2')!.textContent).toBe('Spawn de la Saison 4');
    expect(sheet.querySelector('h3')!.textContent).toMatch(
      /^\d+ lieux à l’intérieur/,
    );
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

  it('montre le toit du Nether pour un lieu qui s’y trouve, et l’oublie à la surface', async () => {
    await render('/carte/s4?lieu=s4-hub-du-nether');
    const embed = await openMap();
    expect(embed.mapId).toBe('litopia_s4_nether');
    expect(roofIn(embed)).toBe('bati');

    button('Overworld').click();
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(embed.mapId).toBe('litopia_s4_overworld');
    });
    expect(roofIn(embed)).toBe('masque');
    expect(roofButtons()).toEqual([]);
    expect(address()).toBe('/carte/s4');
  });

  it('se passe des constructions du toit que l’adresse demande, sans la carte entière', async () => {
    vi.mocked(TestBed.inject(MapCatalogue).load).mockResolvedValue(
      MAPS.map((map) => ({
        ...map,
        roof: map.roof && { ...map.roof, full: null },
      })),
    );
    await render('/carte/s4?dimension=nether&toit=bati');
    expect(roofIn(await openMap())).toBe('masque');
    expect(roofButtons()).toEqual([]);
  });

  describe('dans le Nether', () => {
    it.each(['bati', 'plein', 'masque'])(
      'respecte le toit que l’adresse demande (%s)',
      async (roof) => {
        await render(`/carte/s4?dimension=nether&toit=${roof}`);
        const embed = await openMap();
        expect(embed.mapId).toBe('litopia_s4_nether');
        expect(roofIn(embed)).toBe(roof);
      },
    );

    it('montre d’abord les constructions du toit, et change de toit sans changer de carte', async () => {
      await render('/carte/s4?dimension=nether');
      const embed = await openMap();
      expect(roofIn(embed)).toBe('bati');
      expect(roofButtons()).toEqual([
        'Constructions du toit',
        'Toit entier',
        'Sans le toit',
      ]);
      expect(pressed()).toEqual(['Constructions du toit']);

      for (const [label, roof] of [
        ['Sans le toit', 'masque'],
        ['Toit entier', 'plein'],
        ['Constructions du toit', 'bati'],
      ]) {
        button(label, '.roof').click();
        await vi.waitFor(() => {
          harness.detectChanges();
          expect(roofIn(embed)).toBe(roof);
        });
        expect(address()).toBe(`/carte/s4?dimension=nether&toit=${roof}`);
        expect(pressed()).toEqual([label]);
      }
      expect(embed.setMap).not.toHaveBeenCalled();
      expect(fake.embeds).toHaveLength(1);
    });

    it('propose les mêmes choix dans un menu, sur un téléphone', async () => {
      await render('/carte/s4?dimension=nether');
      await openMap();
      const menu = page.querySelector<HTMLSelectElement>('.roof-menu')!;
      expect([...menu.options].map(({ text }) => text.trim())).toEqual(
        roofButtons(),
      );
      expect(menu.value).toBe('bati');
      menu.value = 'masque';
      menu.dispatchEvent(new Event('change'));
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(pressed()).toEqual(['Sans le toit']);
      });
      expect(address()).toBe('/carte/s4?dimension=nether&toit=masque');
    });

    it('garde la caméra du visiteur quand il change le toit autour d’un lieu', async () => {
      await render('/carte/s4?lieu=s4-hub-du-nether');
      const embed = await openMap();
      const camera = {
        mode: 'perspective',
        position: { x: 12, y: 100, z: 34 },
        distance: 77,
        angle: 0.5,
        rotation: 1,
      } as const;
      await embed.flyTo(camera);
      button('Sans le toit').click();
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(roofIn(embed)).toBe('masque');
      });
      expect(embed.getLiveCamera()).toEqual(camera);
    });

    it('ouvre un lieu dans la roche quand l’adresse demande le toit entier', async () => {
      await render('/carte/s4?lieu=s4-porte-sud&toit=plein');
      const embed = await openMap();
      expect(roofIn(embed)).toBe('plein');
      expect(embed.getLiveCamera().distance).toBeLessThan(10);
    });

    it('suit le toit réglé pour un lieu, puis le choix du visiteur', async () => {
      const places = ATLASES.rich.places.map((place) =>
        place.id === 's4-hub-du-nether'
          ? { ...place, view: { ...place.view!, toit: 'plein' as const } }
          : place,
      );
      await render('/carte/s4?lieu=s4-hub-du-nether', {
        ...ATLASES.rich,
        places,
      });
      const embed = await openMap();
      expect(roofIn(embed)).toBe('plein');
      expect(pressed()).toEqual(['Toit entier']);

      button('Sans le toit').click();
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(roofIn(embed)).toBe('masque');
      });
      expect(pressed()).toEqual(['Sans le toit']);

      line('Hub du Nether').click();
      await settle();
      expect(address()).toBe('/carte/s4?lieu=s4-hub-du-nether&toit=masque');
    });

    it('invite à s’approcher quand la carte est trop loin pour montrer le toit', async () => {
      await render('/carte/s4?dimension=nether');
      const embed = await openMap();
      const hint = () => page.querySelector('.hint')!.textContent!.trim();
      const standAt = async (distance: number) => {
        await embed.flyTo({ distance });
        embed.emit('camera', { camera: embed.getLiveCamera() });
        harness.detectChanges();
      };
      await standAt(500);
      expect(hint()).toBe('Approchez-vous pour voir les constructions du toit');
      await standAt(400);
      expect(hint()).toBe('');

      await standAt(1_200);
      button('Toit entier').click();
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(hint()).toBe('Approchez-vous pour voir le toit');
      });
      button('Sans le toit').click();
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(hint()).toBe('');
      });
    });
  });

  it('cherche dans toutes les dimensions, et masque un type', async () => {
    await render('/carte/s4');
    const input = page.querySelector<HTMLInputElement>(
      'app-atlas-panel input',
    )!;
    input.value = 'hub';
    input.dispatchEvent(new Event('input'));
    harness.detectChanges();
    const found = page.querySelectorAll('app-atlas-panel .row:not(.context)');
    expect(found).toHaveLength(2);
    expect([...found].map(({ textContent }) => textContent).join()).toMatch(
      /Hub du Nether\s+Nether/,
    );

    input.value = '';
    input.dispatchEvent(new Event('input'));
    button('Villes').click();
    harness.detectChanges();
    expect(button('Villes').getAttribute('aria-pressed')).toBe('false');
    // It stays there for what it holds
    expect(line('Principauté de Xilidia').classList).toContain('context');
  });

  it('décrit un chemin et ce qu’il dessert', async () => {
    const [route] = ATLASES.rich.routes;
    await render(`/carte/s4?chemin=${route.id}`);
    const sheet = page.querySelector('app-place-sheet')!;
    expect(sheet.textContent).toContain('blocs');
    expect(button('Nether').getAttribute('aria-pressed')).toBe('true');
  });

  it('s’approche d’un chemin posé sur le toit du Nether comme d’un chemin creusé dedans', async () => {
    const [route] = ATLASES.rich.routes;
    const distances = [];
    for (const y of [70, 109, 129]) {
      const segments = [
        {
          ...route.segments[0],
          points: [
            [0, y, 0],
            [900, y, 0],
          ],
        },
      ];
      TestBed.resetTestingModule();
      setUp();
      await render(`/carte/s4?chemin=${route.id}`, {
        ...ATLASES.rich,
        routes: [{ ...route, segments }],
      });
      distances.push((await openMap()).getCamera().distance);
    }
    const [below, inside, onTop] = distances;
    expect(below).toBeGreaterThan(inside);
    expect(onTop).toBe(inside);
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

  describe('et ses paramètres graphiques', () => {
    const settings = () =>
      page.querySelector<HTMLElement>('app-atlas-settings')!;
    const tab = (name: string) => button(name, '[role="tablist"]');
    /** The last renderer settings that the map was given while it was open. */
    const rendererOf = (embed: FakeMapEmbed) =>
      vi
        .mocked(embed.session.patchConfig)
        .mock.calls.map(
          (call) =>
            (
              call as unknown as [
                { operations: { renderer?: object; environment?: object } },
              ]
            )[0].operations,
        )
        .reduce(
          (all, { renderer, environment }) => ({
            ...all,
            ...renderer,
            ...environment,
          }),
          {},
        );

    it('changent la carte ouverte, sans la recharger', async () => {
      await render('/carte/s4');
      const embed = await openMap();
      page.querySelector<HTMLElement>('app-atlas-map .settings')!.click();
      await settle();
      expect(tab('Paramètres').getAttribute('aria-selected')).toBe('true');
      expect(page.querySelector<HTMLElement>('app-atlas-panel')!.hidden).toBe(
        true,
      );

      button('Beau', 'app-atlas-settings').click();
      button('Nuit', 'app-atlas-settings').click();
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(rendererOf(embed)).toMatchObject({
          preset: 'quality',
          minHiresViewDistance: 200,
          maxHiresViewDistance: 200,
          superSampling: 2,
          dayNightMode: 'night',
        });
      });

      button('Rétablir', 'app-atlas-settings').click();
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(rendererOf(embed)).toMatchObject({
          preset: 'auto',
          minHiresViewDistance: 48,
          maxHiresViewDistance: 128,
          superSampling: 1,
          dayNightMode: 'day',
        });
      });
      expect(fake.embeds).toHaveLength(1);
      expect(embed.isDestroyed).toBe(false);
    });

    it('se règlent un par un, et disent où ils en sont', async () => {
      await render('/carte/s4');
      tab('Paramètres').click();
      await settle();
      const slider =
        settings().querySelector<HTMLInputElement>('#map-details')!;
      expect(slider.getAttribute('aria-valuetext')).toBe('128 blocs');
      slider.value = '0';
      slider.dispatchEvent(new Event('input'));
      await settle();
      expect(slider.getAttribute('aria-valuetext')).toBe('64 blocs');
      expect(
        settings().querySelectorAll('.profiles [aria-pressed="true"]'),
      ).toHaveLength(0);
    });

    it('sont à une flèche de la liste, au clavier', async () => {
      await render('/carte/s4');
      tab('Lieux').dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight' }),
      );
      await settle();
      expect(settings().hidden).toBe(false);
      expect(tab('Paramètres').tabIndex).toBe(0);
      expect(tab('Lieux').tabIndex).toBe(-1);
    });

    it('laissent le Nether sans nuit', async () => {
      await render('/carte/s4?dimension=nether');
      const embed = await openMap();
      tab('Paramètres').click();
      await settle();
      button('Beau', 'app-atlas-settings').click();
      button('Nuit', 'app-atlas-settings').click();
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(rendererOf(embed)).toMatchObject({ preset: 'quality' });
      });
      expect(rendererOf(embed)).not.toMatchObject({ dayNightMode: 'night' });
    });

    it('ramènent à la carte', async () => {
      await render('/carte/s4');
      await openMap();
      const gear = page.querySelector<HTMLElement>('app-atlas-map .settings')!;
      gear.click();
      await settle();
      const scroll = vi.fn();
      page.querySelector<HTMLElement>('.map')!.scrollIntoView = scroll;
      button('Voir la carte', 'app-atlas-settings').click();
      // Less motion, in these tests
      expect(scroll).toHaveBeenCalledWith({
        block: 'center',
        behavior: 'auto',
      });
      expect(document.activeElement).toBe(gear);
    });

    it('n’existent pas sans carte', async () => {
      vi.mocked(TestBed.inject(MapEngine).isSupported).mockReturnValue(false);
      await render('/carte/s4');
      expect(settings()).toBeNull();
      expect(page.querySelector('[role="tablist"]')).toBeNull();
    });
  });

  describe('du monde ouvert', () => {
    const SITE = 'https://live.example';
    const world: AtlasPage = {
      ...ATLASES.poor,
      routes: [],
      places: [],
      world: {
        ...ATLASES.poor.world,
        id: 'ultime',
        slug: 'ultime',
        shortName: 'Ultime Saison',
        end: null,
        map: null,
      },
    };

    beforeEach(() => {
      vi.spyOn(
        TestBed.inject(RuntimeConfigService),
        'blueMapUrl',
        'get',
      ).mockReturnValue(SITE);
    });

    const requests = () => TestBed.inject(HttpTestingController);

    it('ouvre la carte en direct, et vole vers un joueur en ligne', async () => {
      await render('/carte/ultime', world);
      requests()
        .expectOne(`${SITE}/settings.json`)
        .flush({ maps: ['litopias9', 'litopias9_the_nether'] });
      const players = await vi.waitFor(() =>
        requests().expectOne(`${SITE}/maps/litopias9/live/players.json`),
      );
      players.flush({ players: [{ uuid: 'a-b', name: 'Dreidro' }] });
      requests()
        .expectOne(`${SITE}/maps/litopias9_the_nether/live/players.json`)
        .flush({ players: [] });
      harness.detectChanges();
      const list = page.querySelector('app-online-players')!;
      expect(list.textContent).toContain('1 joueur en ligne');

      button('Dreidro').click();
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(fake.embeds).toHaveLength(1);
      });
      expect(fake.embeds[0].mapId).toBe('litopias9');
      expect(TestBed.inject(MapCatalogue).load).not.toHaveBeenCalled();
    });

    it('dit qui est en ligne sans ouvrir une carte éteinte', async () => {
      vi.mocked(TestBed.inject(MapEngine).isSupported).mockReturnValue(false);
      const load = vi.spyOn(TestBed.inject(MapEngine), 'load');
      await render('/carte/ultime', world);
      requests()
        .expectOne(`${SITE}/settings.json`)
        .flush({ maps: ['litopias9'] });
      const players = await vi.waitFor(() =>
        requests().expectOne(`${SITE}/maps/litopias9/live/players.json`),
      );
      players.flush({ players: [{ uuid: 'a-b', name: 'Dreidro' }] });
      harness.detectChanges();
      expect(page.querySelector('app-online-players')!.textContent).toContain(
        'Dreidro',
      );
      expect(button('Dreidro')).toBeUndefined();

      // Whatever asks for it, the map stays closed
      const map = harness.fixture.debugElement.query(
        By.directive(AtlasMapComponent),
      ).componentInstance as AtlasMapComponent;
      await map.open();
      expect(map.state()).toBe('unsupported');
      expect(load).not.toHaveBeenCalled();
    });

    it('passe d’une saison au monde ouvert sans recharger la page', async () => {
      await render('/carte/s4');
      await openMap();
      await harness.navigateByUrl('/carte/ultime');
      requests()
        .expectOne(({ url }) => url.endsWith('/v1/pages/atlas/ultime.json'))
        .flush(world);
      const settings = await vi.waitFor(() => {
        harness.detectChanges();
        return requests().expectOne(`${SITE}/settings.json`);
      });
      settings.flush({ maps: ['litopias9'] });
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(fake.embeds.at(-1)?.mapId).toBe('litopias9');
      });
      expect(fake.embeds[0].isDestroyed).toBe(true);
    });

    it('dit que le serveur ne répond pas, et mène à son site', async () => {
      vi.spyOn(console, 'warn').mockReturnValue();
      await render('/carte/ultime', world);
      requests()
        .expectOne(`${SITE}/settings.json`)
        .error(new ProgressEvent('error'));
      await settle();
      expect(
        page.querySelector('app-online-players')!.textContent!.trim(),
      ).toBe('');
      button('Ouvrir la carte en direct').click();
      const settings = await vi.waitFor(() =>
        requests().expectOne(`${SITE}/settings.json`),
      );
      settings.error(new ProgressEvent('error'));
      await vi.waitFor(() => {
        harness.detectChanges();
        expect(button('Réessayer')).toBeDefined();
      });
      expect(page.querySelector('.message a')!.getAttribute('href')).toBe(SITE);
    });
  });
});
