import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { ATLASES, LISTS, PLACES } from '../../../testing/archive/views';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { MapEngine } from '../../map/map-engine';

/** In the views of the tests, a place that holds others, and one of them. */
const SET = LISTS.circles.places.find(({ parent }) => parent)!.parent!;

async function render(address = '/lieux/cercles') {
  const harness = await RouterTestingHarness.create(address);
  const http = TestBed.inject(HttpTestingController);
  http
    .expectOne(({ url }) => url.endsWith('/v1/pages/circles.json'))
    .flush(LISTS.circles);
  const settle = async () => {
    harness.detectChanges();
    await harness.fixture.whenStable();
    // The fiche of the chosen place
    http
      .match(({ url }) => url.includes('/v1/pages/places/'))
      .forEach((request) => request.flush(PLACES.rich));
    harness.detectChanges();
  };
  await settle();
  const page = harness.routeNativeElement!;
  return {
    http,
    page,
    settle,
    circle: (id: string) =>
      page.querySelector<SVGElement>(`[data-id="${id}"]`)!,
    /** As the keyboard does: no coordinates to aim with. */
    enter: async (id: string) => {
      page
        .querySelector(`[data-id="${id}"]`)!
        .dispatchEvent(
          new MouseEvent('click', { bubbles: true, cancelable: true }),
        );
      await settle();
    },
    button: (text: string) =>
      [...page.querySelectorAll('button')].find(
        (found) => found.textContent?.trim() === text,
      )!,
    title: () => page.querySelector('app-circle-panel h2')?.textContent?.trim(),
    address: () => TestBed.inject(Router).url,
  };
}

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('la page des cercles', () => {
  it('a un vrai lien par saison et par lieu', async () => {
    const { page, circle } = await render();

    expect(circle('s4').getAttribute('href')).toBe('/lieux/monde/s4');
    expect(circle(SET).getAttribute('href')).toBe(`/lieux/${SET}`);
    expect(page.querySelectorAll('[data-id^="s4-"]').length).toBe(
      LISTS.circles.places.filter(({ world }) => world === 's4').length,
    );
    // Only one of them stops Tab
    expect(page.querySelectorAll('[data-id][tabindex="0"]').length).toBe(1);
  });

  it('mène aux listes, et les nomme toutes', async () => {
    const { page } = await render();

    expect(page.querySelector('.actions a')!.getAttribute('href')).toBe(
      '/lieux',
    );
    const lists = [...page.querySelectorAll('.index h3 a')];
    expect(lists.map((link) => link.getAttribute('href'))).toContain(
      '/lieux/monde/s4',
    );
    expect(page.querySelector(`.index a[href="/lieux/${SET}"]`)).not.toBeNull();
  });

  it('entre dans une saison puis dans un lieu, et l’écrit dans l’adresse', async () => {
    const { enter, page, title, address } = await render();
    expect(title()).toBeUndefined();

    await enter('s4');
    expect(address()).toBe('/lieux/cercles?dans=s4');
    expect(title()).toBe('Litopia Saison 4');
    expect(page.querySelector('.actions a')!.getAttribute('href')).toBe(
      '/lieux/monde/s4',
    );

    await enter(SET);
    expect(address()).toBe(`/lieux/cercles?dans=${SET}`);
    expect(
      page.querySelector('app-circle-panel .links a')!.getAttribute('href'),
    ).toBe(`/lieux/${SET}`);
  });

  it('mène à l’Atlas, au même endroit', async () => {
    const { page, enter } = await render();
    const links = () =>
      [...page.querySelectorAll('app-circle-panel .links a')].map((link) =>
        link.getAttribute('href'),
      );
    await enter('s4');
    expect(links()).toContain('/carte/s4');
    await enter(SET);
    expect(links()).toContain(`/carte/s4?lieu=${SET}`);
    await enter('kraftopia');
    expect(links()).not.toContain('/carte/kraftopia');
  });

  it('remonte d’un cercle avec Échap', async () => {
    const { circle, settle, address } = await render(
      `/lieux/cercles?dans=${SET}`,
    );
    circle(SET).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    await settle();

    expect(address()).toBe('/lieux/cercles?dans=s4');
  });

  it('ne quitte jamais la page au clic, quel que soit le cercle', async () => {
    const { page, enter, title, address } = await render();
    const ids = [...page.querySelectorAll('[data-id]')].map((circle) =>
      circle.getAttribute('data-id')!,
    );
    const lost = 'kraftopia-cite-medievale';
    expect(ids).toContain(lost);

    for (const id of new Set(['s4', SET, lost, ...ids.slice(0, 40)])) {
      await enter(id);
      expect(address()).toBe(`/lieux/cercles?dans=${id}`);
      expect(title()).toBeTruthy();
    }
  });

  describe('quand les cercles dépassent de la fenêtre', () => {
    const scrolled = vi.fn();

    beforeEach(() => {
      scrolled.mockClear();
      // jsdom has neither sizes nor scrolling
      Element.prototype.scrollIntoView = scrolled;
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(0, 0, 100, window.innerHeight + 100),
      );
    });

    afterEach(() => {
      vi.restoreAllMocks();
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    });

    it('ne fait jamais défiler la page au choix d’un cercle', async () => {
      const { enter, title } = await render();
      await enter('s4');
      await enter(SET);

      expect(title()).toBeTruthy();
      expect(scrolled).not.toHaveBeenCalled();
    });

    it('ne la fait pas défiler non plus après une adresse inconnue', async () => {
      const { enter } = await render('/lieux/cercles?dans=nulle-part');
      await enter('s4');

      expect(scrolled).not.toHaveBeenCalled();
    });

    it('va une seule fois au cercle que nomme l’adresse', async () => {
      const { enter } = await render('/lieux/cercles?dans=s4');
      expect(scrolled).toHaveBeenCalledTimes(1);

      await enter(SET);
      expect(scrolled).toHaveBeenCalledTimes(1);
    });
  });

  it('choisit un cercle par son nom écrit dessus', async () => {
    const { page, settle, address } = await render();
    page
      .querySelector('[data-label="s4"]')!
      .dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }),
      );
    await settle();

    expect(address()).toBe('/lieux/cercles?dans=s4');
  });

  it('laisse Ctrl+clic ouvrir un onglet', async () => {
    const { circle, settle, address } = await render();
    const click = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      ctrlKey: true,
    });
    // jsdom would follow the link
    const stop = (event: Event) => {
      expect(event.defaultPrevented).toBe(false);
      event.preventDefault();
    };
    document.addEventListener('click', stop, { once: true });
    circle('s4').dispatchEvent(click);
    await settle();

    expect(address()).toBe('/lieux/cercles');
  });

  it('va d’un lieu à ce qu’il contient depuis le panneau, puis remonte', async () => {
    const { page, settle, address, title } = await render(
      '/lieux/cercles?dans=s4',
    );
    const follow = async (selector: string) => {
      const link = page.querySelector<HTMLElement>(selector)!;
      link.click();
      await settle();
      return link.getAttribute('href');
    };
    const path = await follow('app-circle-panel .tiles a');
    expect(address()).toBe(path!.replace('/lieux/', '/lieux/cercles?dans='));
    expect(title()).toBeTruthy();
    expect(document.activeElement?.tagName).toBe('H2');

    await follow('app-circle-panel .up');
    expect(address()).toBe('/lieux/cercles?dans=s4');
  });

  it('agrandit la fiche, qu’Échap ramène à sa place', async () => {
    const { page, settle } = await render('/lieux/cercles?dans=s4');
    const stage = page.querySelector('.stage')!;
    page.querySelector<HTMLElement>('.resize')!.click();
    await settle();
    expect(stage.classList).toContain('large');

    page
      .querySelector('app-circle-panel')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settle();
    expect(stage.classList).not.toContain('large');
  });

  it('montre toutes les saisons quand l’adresse ne nomme rien de connu', async () => {
    const { page, title } = await render('/lieux/cercles?dans=nulle-part');

    expect(title()).toBeUndefined();
    expect(page.querySelector('.guide')).not.toBeNull();
  });

  it('n’a les serveurs créatifs que si on les demande', async () => {
    const { page, button, http, settle, address } = await render();
    http.expectNone(({ url }) => url.endsWith('/worlds.json'));
    expect(button('Créatif').getAttribute('aria-pressed')).toBe('false');

    button('Créatif').click();
    await settle();
    http
      .expectOne(({ url }) => url.endsWith('/v1/pages/worlds.json'))
      .flush(LISTS.worlds);
    const creative = LISTS.worlds.filter(({ type }) => type === 'world');
    for (const world of creative) {
      http
        .expectOne(({ url }) => url.endsWith(`/atlas/${world.id}.json`))
        .flush({
          world,
          routes: [],
          places: ATLASES.rich.places.slice(0, 2).map((place) => ({
            ...place,
            id: `${world.id}-${place.id}`,
            parent: null,
          })),
        });
    }
    await settle();

    expect(address()).toBe('/lieux/cercles?creatif=1');
    expect(button('Créatif').getAttribute('aria-pressed')).toBe('true');
    expect(page.querySelectorAll('[data-id^="crea-"]').length).toBe(
      creative.length * 3,
    );
    // What the panel counts is what is drawn
    expect(page.querySelector('.figures')!.textContent).toMatch(
      new RegExp(`et ${creative.length}\\sserveurs créatifs`),
    );
    expect(
      Number(/\d+/.exec(page.querySelector('.figures strong')!.textContent!)),
    ).toBe(LISTS.circles.places.length + creative.length * 2);
  });

  it('sur un ordinateur, ne prend toute la fenêtre que si on le demande', async () => {
    const { page, settle, address } = await render('/lieux/cercles?dans=s4');
    const stage = page.querySelector('.stage')!;
    const press = (key: string) =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
      );
    expect(address()).toBe('/lieux/cercles?dans=s4');

    page.querySelector<HTMLElement>('.frame')!.click();
    await settle();
    expect(address()).toBe('/lieux/cercles?dans=s4&ecran=plein');
    expect(stage.classList).toContain('whole');
    expect(stage.classList).not.toContain('compact');
    expect(page.querySelector('app-circle-panel')).not.toBeNull();
    expect(page.querySelector('article')!.hasAttribute('inert')).toBe(true);

    // The chosen circle first
    press('Escape');
    await settle();
    expect(address()).toBe('/lieux/cercles?ecran=plein');
    press('Escape');
    await settle();
    expect(address()).toBe('/lieux/cercles');
    expect(page.querySelector('article')!.hasAttribute('inert')).toBe(false);
  });

  describe('sur un téléphone', () => {
    beforeEach(() => {
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query.includes('max-width: 1000px'),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }));
      vi.spyOn(TestBed.inject(MapEngine), 'isSupported').mockReturnValue(true);
      // « Précédent » reaches the router, as on the site
      TestBed.inject(Router).setUpLocationChangeListener();
    });

    afterEach(() => {
      vi.unstubAllGlobals();
      vi.restoreAllMocks();
    });

    const cardOf = (page: HTMLElement) => ({
      title: page.querySelector('app-circle-card h2')?.textContent?.trim(),
      links: [...page.querySelectorAll('app-circle-card a')].map((link) =>
        link.getAttribute('href'),
      ),
    });

    it('remplit les cercles du niveau, sans autre lien', async () => {
      const { page } = await render();
      expect(page.querySelectorAll('[data-id^="s4-"]').length).toBe(0);
      const decor = page.querySelectorAll('app-circle-nodes .decor');
      expect(decor.length).toBeGreaterThan(5);
      expect([...decor].some((circle) => circle.closest('a'))).toBe(false);
    });

    it('s’ouvre en grand, et remplace le panneau par une petite carte', async () => {
      const { page, enter, settle, address } = await render();
      await settle();
      expect(address()).toBe('/lieux/cercles?ecran=plein');
      expect(page.querySelector('.hint')).not.toBeNull();

      await enter('s4');
      await enter(SET);
      expect(address()).toBe(`/lieux/cercles?ecran=plein&dans=${SET}`);
      expect(page.querySelector('app-circle-panel')).toBeNull();
      expect(cardOf(page).title).toBeTruthy();
      expect(cardOf(page).links).toEqual([
        `/lieux/${SET}`,
        `/carte/s4?lieu=${SET}`,
      ]);

      const up = page.querySelector<HTMLElement>('nav .up')!;
      expect(up.getAttribute('aria-label')).toBe('Remonter à Saison 4');
      up.click();
      await settle();
      expect(address()).toBe('/lieux/cercles?ecran=plein&dans=s4');
      expect(cardOf(page).links[0]).toBe('/saisons/s4');
      up.click();
      await settle();
      expect(address()).toBe('/lieux/cercles?ecran=plein');
      expect(up.getAttribute('aria-disabled')).toBe('true');
    });

    it('rend la page par la croix ; un appui sur un cercle y rentre', async () => {
      const { page, enter, settle, address } = await render();
      await settle();
      await enter('s4');
      const map = page.querySelector('app-circle-map')!;
      expect(map.getAttribute('data-gestures')).toBe('circles');

      page.querySelector<HTMLElement>('.frame')!.click();
      await settle();
      expect(address()).toBe('/lieux/cercles?dans=s4');
      expect(map.getAttribute('data-gestures')).toBe('page');
      expect(cardOf(page).title).toBe('Litopia Saison 4');

      await enter(SET);
      expect(address()).toBe(`/lieux/cercles?dans=${SET}&ecran=plein`);
    });

    it('range les types de lieux derrière un bouton', async () => {
      const { page, button, settle } = await render();
      await settle();
      const types = page.querySelector<HTMLElement>('#circle-types')!;
      expect(types.hidden).toBe(true);
      button('Types').click();
      await settle();
      expect(types.hidden).toBe(false);

      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
      await settle();
      expect(types.hidden).toBe(true);
      expect(document.activeElement).toBe(button('Types'));
    });

    it('ouvre la vue 3D par-dessus, et revient aux mêmes cercles', async () => {
      const { page, enter, settle, address } = await render();
      await settle();
      await enter('s4');
      await enter(SET);
      // Its views come with its page
      await settle();
      const here = address();
      page.querySelector<HTMLElement>('app-circle-card .view')!.click();
      await settle();
      expect(address()).toBe(`${here}&vue=3d`);
      expect(
        page.querySelector('.in-3d app-place-map.immersed'),
      ).not.toBeNull();
      expect(page.querySelector('.circles')!.hasAttribute('inert')).toBe(true);
      expect(document.activeElement?.getAttribute('aria-label')).toBe(
        'Fermer la vue 3D',
      );

      page
        .querySelector<HTMLElement>('.in-3d [aria-label="Fermer la vue 3D"]')!
        .click();
      await vi.waitFor(() => expect(address()).toBe(here));
      await settle();
      expect(page.querySelector('.in-3d')).toBeNull();
      expect(document.activeElement).toBe(
        page.querySelector('app-circle-card .view'),
      );
    });
  });

  it('le dit quand les serveurs créatifs ne répondent pas', async () => {
    const { page, button, http, settle } = await render();
    button('Créatif').click();
    await settle();
    http
      .expectOne(({ url }) => url.endsWith('/v1/pages/worlds.json'))
      .flush(null, { status: 502, statusText: 'Bad Gateway' });
    await settle();

    expect(page.querySelector('.status')!.textContent).toContain(
      'ne répondent pas',
    );
  });
});
