import { Component, PLATFORM_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BLUEMAP_EMBED_FACTORY } from '@litopiacommunity/bluemap-angular';
import { PlaceView } from '../../apis/archive-api';
import { By } from '@angular/platform-browser';
import { AppTestingModule } from '../../../testing/app-testing.module';
import {
  fakeEmbedFactory,
  FakeMapEmbed,
} from '../../../testing/fake-map-embed';
import { Motion } from '../../motion/motion.service';
import { MapCatalogue } from '../map-catalogue';
import { MapEngine } from '../map-engine';
import { MapSettings } from '../map-settings';
import { VisitorGesture } from '../visitor-gesture';
import { PlaceMapComponent, PlaceMapStart } from './place-map.component';

function viewOf(place: string, season = 'litopia-s4', x = 0): PlaceView {
  return {
    place,
    coord: { x, y: 64, z: 0, dimension: 'overworld' },
    camera: {
      x,
      y: 64,
      z: 0,
      distance: 50,
      rotation: 0,
      angle: 1,
      dimension: 'overworld',
      depuis: 'S',
      orbite: true,
      plans: [],
    },
    map: { season, terrainOnly: false },
  };
}

@Component({
  imports: [PlaceMapComponent],
  template: `
    <app-place-map
      [views]="views()"
      name="La base"
      poster="medias/base.jpg"
      [start]="start()"
      [immersed]="immersed()"
      (closed)="closed()"
    />
    <app-place-map [views]="[other]" name="Le spawn">
      <a mapPoster href="/image">Voir l’image</a>
    </app-place-map>
  `,
})
class PageComponent {
  readonly views = signal([viewOf('base')]);
  readonly start = signal<PlaceMapStart>('auto');
  readonly immersed = signal(false);
  readonly closed = vi.fn();
  readonly other = viewOf('spawn');
}

describe('PlaceMapComponent', () => {
  let fake: ReturnType<typeof fakeEmbedFactory>;
  let fixture: ComponentFixture<PageComponent>;
  let isSupported: boolean;

  beforeEach(() => {
    isSupported = true;
    fake = fakeEmbedFactory();
    vi.spyOn(console, 'warn').mockReturnValue();
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [{ provide: BLUEMAP_EMBED_FACTORY, useValue: fake.factory }],
    });
    vi.spyOn(TestBed.inject(MapEngine), 'isSupported').mockImplementation(
      () => isSupported,
    );
    vi.spyOn(TestBed.inject(Motion), 'isAllowed').mockReturnValue(true);
    // A phone
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: false,
    } as MediaQueryList);
    scrollTo(0);
    vi.spyOn(TestBed.inject(MapCatalogue), 'load').mockResolvedValue(
      ['litopia-s2', 'litopia-s4'].map((season) => ({
        id: `${season}-overworld`,
        name: season,
        season,
        dimension: 'overworld',
        roof: null,
      })),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  /** Puts the maps at this height in the window. */
  function scrollTo(top: number) {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      top,
      bottom: top + 400,
    } as DOMRect);
  }

  async function render() {
    fixture = TestBed.createComponent(PageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    // The button only comes in a browser that can draw the map
    fixture.detectChanges();
  }

  const map = (index = 0): HTMLElement =>
    fixture.nativeElement.querySelectorAll('app-place-map')[index];
  /** What is written on it, or its name when it only has an icon. */
  const labelOf = (button: HTMLElement) =>
    button.textContent?.trim() || button.ariaLabel;
  const labels = (index = 0) =>
    [...map(index).querySelectorAll('button')].map(labelOf);
  const stateIs = (state: string, index = 0) =>
    vi.waitFor(() => {
      fixture.detectChanges();
      expect(map(index).classList).toContain(state);
    });

  function click(label: string, index = 0) {
    [...map(index).querySelectorAll('button')]
      .find((button) => labelOf(button) === label)
      ?.click();
    fixture.detectChanges();
  }

  /** The nth map that was created since the start of the test. */
  const embedAt = (rank: number) =>
    vi.waitFor(() => {
      fixture.detectChanges();
      expect(fake.embeds).toHaveLength(rank + 1);
      return fake.embeds[rank];
    });

  /** Opens a map, up to its first tiles. */
  async function open(index = 0) {
    const count = fake.embeds.length;
    click('Voir en 3D', index);
    await stateIs('loading', index);
    return firstTiles(await embedAt(count), index);
  }

  async function firstTiles(embed: FakeMapEmbed, index = 0) {
    await vi.waitFor(() => {
      embed.emit('idle', { loaded: 12, failed: 0, pending: 0 });
      fixture.detectChanges();
      expect(map(index).classList).toContain('live');
    });
    return embed;
  }

  it('montre l’image, et ne demande rien avant le clic', async () => {
    await render();
    expect(map().querySelector('img')?.src).toContain('medias/base.jpg');
    expect(labels()).toEqual(['Voir en 3D']);
    expect(TestBed.inject(MapCatalogue).load).not.toHaveBeenCalled();
    expect(fake.embeds).toHaveLength(0);
  });

  it('passe à la 3D, se laisse explorer, puis rend la mémoire', async () => {
    await render();
    const embed = await open();
    expect(embed.mapId).toBe('litopia-s4-overworld');
    expect(embed.isInteractive).toBe(false);
    await vi.waitFor(() => expect(embed.drive).toHaveBeenCalledTimes(1));

    click('Explorer la carte');
    await vi.waitFor(() => expect(embed.isInteractive).toBe(true));
    expect(embed.stopDrive).toHaveBeenCalled();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(embed.drive).toHaveBeenCalledTimes(2);
    });
    expect(embed.isInteractive).toBe(false);

    click('Revenir à l’image');
    expect(labels()).toEqual(['Voir en 3D']);
    await vi.waitFor(() => expect(embed.isDestroyed).toBe(true));
  });

  it('se commande par une boussole et une croix, à la même place que « Voir en 3D »', async () => {
    await render();
    const toggle = map().querySelector('button');
    toggle?.focus();
    await open();
    expect(labels()).toEqual(['Explorer la carte', 'Revenir à l’image']);
    // The keyboard does not lose its place
    expect(document.activeElement).toBe(toggle);
    const icons = [...map().querySelectorAll('button app-pixel-icon')];
    expect(icons).toHaveLength(2);
  });

  it('devant la page, donne tous les gestes à la carte, et une croix pour la ranger', async () => {
    await render();
    fixture.componentInstance.immersed.set(true);
    fixture.detectChanges();
    expect(labels()).toEqual(['Voir en 3D', 'Fermer la vue 3D']);

    const embed = await open();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(embed.isInteractive).toBe(true);
    });
    expect(labels()).toEqual(['Fermer la vue 3D']);
    // The page puts it away
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(map().classList).toContain('exploring');

    click('Fermer la vue 3D');
    expect(fixture.componentInstance.closed).toHaveBeenCalledTimes(1);
  });

  it('dit les gestes à chaque exploration, jusqu’au premier déplacement', async () => {
    const hint = (index = 0) =>
      map(index).querySelector('app-gesture-hint')?.textContent?.trim() ?? '';
    /** The fake engine draws nothing. */
    const drag = (index = 0) => {
      const canvas = document.createElement('canvas');
      map(index).querySelector('.stage')?.append(canvas);
      for (const [type, clientX] of [
        ['pointerdown', 10],
        ['pointermove', 60],
      ] as const) {
        canvas.dispatchEvent(
          new PointerEvent(type, { clientX, bubbles: true }),
        );
      }
      fixture.detectChanges();
    };

    await render();
    await open();
    expect(hint()).toBe('');
    drag();

    click('Explorer la carte');
    expect(hint()).toContain('déplace la carte');
    drag();
    expect(hint()).toBe('');

    // The camera given back, then taken again
    click('Explorer la carte');
    click('Explorer la carte');
    expect(hint()).toContain('déplace la carte');
    drag();

    // Back to the picture, then in the map again
    click('Revenir à l’image');
    await open();
    expect(hint()).toBe('');
    click('Explorer la carte');
    expect(hint()).toContain('déplace la carte');
    drag();

    // On another view
    await open(1);
    click('Explorer la carte', 1);
    expect(hint(1)).toContain('déplace la carte');
  });

  it('ne laisse vivre qu’une carte sur un téléphone : l’autre garde une image', async () => {
    await render();
    const first = await open(0);
    await open(1);
    await vi.waitFor(() => expect(first.isDestroyed).toBe(true));
    expect(labels(0)).toEqual(['Voir en 3D']);
    expect(map(0).querySelector('.still')).not.toBeNull();
  });

  it('hors de la fenêtre, rend la main sans attendre de photo', async () => {
    await render();
    const first = await open(0);
    scrollTo(-1_000);
    await open(1);
    expect(first.snapshot).not.toHaveBeenCalled();
    expect(first.isDestroyed).toBe(true);
    expect(map(0).querySelector('.still')).toBeNull();
  });

  it('vole vers un autre lieu du même monde, et change de carte sinon', async () => {
    await render();
    const embed = await open();

    fixture.componentInstance.views.set([viewOf('ferme', 'litopia-s4', 100)]);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(embed.flyTo).toHaveBeenCalled();
    });
    expect(embed.flyTo.mock.calls[0][0].position?.x).toBe(100);
    expect(map().classList).toContain('live');

    // Far away, the camera is led over the mountains
    const drives = embed.drive.mock.calls.length;
    fixture.componentInstance.views.set([viewOf('port', 'litopia-s4', 5000)]);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(embed.drive.mock.calls.length).toBeGreaterThan(drives);
    });
    expect(embed.flyTo).toHaveBeenCalledTimes(1);

    fixture.componentInstance.views.set([viewOf('tour', 'litopia-s2')]);
    fixture.detectChanges();
    await stateIs('loading');
    await vi.waitFor(() => expect(embed.mapId).toBe('litopia-s2-overworld'));
    expect(fake.embeds).toHaveLength(1);
    // What the first world has shown last, until the other one is there
    expect(map().querySelector('.still')).not.toBeNull();
    await firstTiles(embed);
    expect(map().querySelector('.still')).toBeNull();
  });

  it('revient à l’image quand rien n’arrive', async () => {
    await render();
    click('Voir en 3D');
    const embed = await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fake.embeds).toHaveLength(1);
      return fake.embeds[0];
    });
    await vi.waitFor(() => {
      embed.emit('idle', { loaded: 0, failed: 8, pending: 0 });
      fixture.detectChanges();
      expect(map().classList).toContain('failed');
    });
    expect(map().textContent).toContain('La carte 3D ne répond pas');
    expect(labels()).toEqual(['Voir en 3D']);
    expect(embed.isDestroyed).toBe(true);
  });

  it('suit les paramètres graphiques choisis dans l’Atlas, même ouverte', async () => {
    const settings = TestBed.inject(MapSettings);
    settings.chooseProfile('light');
    await render();
    const embed = await open();
    const { details } = settings.quality()!;
    expect(embed.options).toMatchObject({
      hiresViewDistance: details,
      // Not the one of the Atlas: this view needs less
      lowresViewDistance: 500,
    });

    settings.showFrameRate(true);
    fixture.detectChanges();
    expect(map().querySelector('app-frame-rate')).not.toBeNull();
    settings.reset();
    fixture.detectChanges();
    expect(map().querySelector('app-frame-rate')).toBeNull();
    expect(fake.embeds).toHaveLength(1);
  });

  it('met hors d’atteinte ce que la 3D recouvre', async () => {
    await render();
    const poster = map(1).querySelector('.poster');
    expect(poster?.textContent).toContain('Voir l’image');
    expect(poster?.hasAttribute('inert')).toBe(false);

    await open(1);
    expect(poster?.hasAttribute('inert')).toBe(true);
    click('Revenir à l’image', 1);
    expect(poster?.hasAttribute('inert')).toBe(false);
  });

  it('remplace le noir du vide par un bleu, plus sombre que le ciel', async () => {
    await render();
    const embed = await open();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(embed.session.patchConfig).toHaveBeenCalledWith({
        source: 'host',
        operations: {
          environment: { voidColor: expect.objectContaining({ b: 0.4 }) },
        },
      });
    });
  });

  it('ne garde qu’une carte, même si le lieu change pendant sa dernière photo', async () => {
    await render();
    const first = await open(0);
    let give!: (picture: string) => void;
    first.snapshot.mockReturnValue(new Promise((resolve) => (give = resolve)));
    click('Voir en 3D', 1);
    await vi.waitFor(() => expect(first.snapshot).toHaveBeenCalled());
    fixture.componentInstance.views.set([viewOf('ferme')]);
    fixture.detectChanges();
    give('data:image/jpeg;base64,');

    await firstTiles(await embedAt(1), 1);
    await vi.waitFor(() => expect(first.isDestroyed).toBe(true));
    expect(map(0).classList).toContain('picture');
    expect(map(0).querySelector('.still')).toBeNull();
  });

  it('laisse la place à l’autre carte même si sa photo échoue', async () => {
    await render();
    const first = await open(0);
    first.snapshot.mockRejectedValue(new Error('context lost'));
    await open(1);
    expect(first.isDestroyed).toBe(true);
  });

  describe('quand le visiteur vient de choisir le lieu', () => {
    beforeEach(async () => {
      await render();
      fixture.componentInstance.start.set('now');
      fixture.detectChanges();
      await stateIs('loading');
    });

    it('s’ouvre de nouveau pour le lieu suivant, après une panne', async () => {
      const embed = await embedAt(0);
      await vi.waitFor(() => {
        embed.emit('idle', { loaded: 0, failed: 3, pending: 0 });
        fixture.detectChanges();
        expect(map().classList).toContain('failed');
      });
      fixture.componentInstance.views.set([viewOf('ferme')]);
      await stateIs('loading');
      await firstTiles(await embedAt(1));
    });

    it('laisse l’image à qui l’a demandée, jusqu’au lieu suivant', async () => {
      await firstTiles(await embedAt(0));
      click('Revenir à l’image');
      await fixture.whenStable();
      expect(map().classList).toContain('picture');

      fixture.componentInstance.views.set([viewOf('ferme')]);
      await stateIs('loading');
    });
  });

  describe('d’elle-même', () => {
    const hasMoved = signal(false);
    let look: (isIntersecting: boolean) => void;

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      hasMoved.set(false);
      const gesture = TestBed.inject(VisitorGesture);
      vi.spyOn(gesture, 'watch').mockReturnValue();
      vi.spyOn(gesture, 'hasHappened').mockImplementation(() => hasMoved());
      vi.stubGlobal('matchMedia', (query: string) => ({
        // A computer
        matches: query.includes('min-width') || query.includes('fine'),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      }));
      const callbacks: IntersectionObserverCallback[] = [];
      vi.stubGlobal(
        'IntersectionObserver',
        class {
          constructor(callback: IntersectionObserverCallback) {
            callbacks.push(callback);
          }
          observe = () => undefined;
          unobserve = () => undefined;
          disconnect = () => undefined;
        },
      );
      look = (isIntersecting) =>
        callbacks.forEach((callback) =>
          callback(
            [...fixture.nativeElement.querySelectorAll('app-place-map')].map(
              (target) =>
                ({
                  target,
                  isIntersecting,
                  intersectionRatio: isIntersecting ? 1 : 0,
                }) as never,
            ),
            null as never,
          ),
        );
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    });

    async function renderAuto(views = [viewOf('base')]) {
      fixture = TestBed.createComponent(PageComponent);
      fixture.componentInstance.views.set(views);
      fixture.detectChanges();
      look(true);
      fixture.detectChanges();
    }

    it('attend un instant de regard, puis un vrai geste', async () => {
      await renderAuto();
      hasMoved.set(true);
      vi.advanceTimersByTime(200);
      fixture.detectChanges();
      expect(map().classList).toContain('picture');
      vi.advanceTimersByTime(100);
      fixture.detectChanges();
      expect(map().classList).toContain('loading');
    });

    it('laisse tourner toutes les vues de la page', async () => {
      hasMoved.set(true);
      await renderAuto();
      vi.advanceTimersByTime(300);
      fixture.detectChanges();
      await embedAt(1);
      await firstTiles(fake.embeds[0], 0);
      await firstTiles(fake.embeds[1], 1);
      expect(fake.embeds.some(({ isDestroyed }) => isDestroyed)).toBe(false);
    });

    it('rouvre, une fois revue, celle qui a cédé sa place sans être vue', async () => {
      hasMoved.set(true);
      await renderAuto();
      vi.advanceTimersByTime(300);
      fixture.detectChanges();
      await firstTiles(await embedAt(1).then(() => fake.embeds[0]));

      look(false);
      scrollTo(-1_000);
      const page = fixture.debugElement.query(By.directive(PlaceMapComponent));
      await (page.componentInstance as PlaceMapComponent).freeze();
      fixture.detectChanges();
      expect(map().classList).toContain('picture');

      scrollTo(0);
      look(true);
      vi.advanceTimersByTime(300);
      fixture.detectChanges();
      expect(map().classList).toContain('loading');
    });

    it('ne part pas sans geste', async () => {
      await renderAuto();
      vi.advanceTimersByTime(5_000);
      fixture.detectChanges();
      expect(map().classList).toContain('picture');
      hasMoved.set(true);
      fixture.detectChanges();
      expect(map().classList).toContain('loading');
    });

    it('ne part pas en mouvement réduit', async () => {
      hasMoved.set(true);
      vi.mocked(TestBed.inject(Motion).isAllowed).mockReturnValue(false);
      await renderAuto();
      vi.advanceTimersByTime(2_000);
      fixture.detectChanges();
      expect(map().classList).toContain('picture');
      expect(labels()).toEqual(['Voir en 3D']);
    });
  });

  it('n’a pas de bouton sans WebGL ni sans carte', async () => {
    isSupported = false;
    await render();
    expect(labels()).toEqual([]);

    isSupported = true;
    await render();
    fixture.componentInstance.views.set([]);
    fixture.detectChanges();
    expect(labels()).toEqual([]);
  });
});

describe('MapEngine', () => {
  it('n’existe pas sur le serveur', () => {
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    expect(TestBed.inject(MapEngine).isSupported()).toBe(false);
  });
});
