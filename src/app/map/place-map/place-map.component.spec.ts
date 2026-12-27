import { Component, PLATFORM_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BLUEMAP_EMBED_FACTORY } from '@litopiacommunity/bluemap-angular';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { fakeEmbedFactory } from '../../../testing/fake-map-embed';
import { Motion } from '../../motion/motion.service';
import { PlaceView } from '../archive-views';
import { MapCatalogue } from '../map-catalogue';
import { MapEngine } from '../map-engine';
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
    />
    <app-place-map [views]="[other]" name="Le spawn" />
  `,
})
class PageComponent {
  readonly views = signal([viewOf('base')]);
  readonly start = signal<PlaceMapStart>('click');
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

  afterEach(() => vi.restoreAllMocks());

  async function render() {
    fixture = TestBed.createComponent(PageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    // The button only comes in a browser that can draw the map
    fixture.detectChanges();
  }

  const map = (index = 0): HTMLElement =>
    fixture.nativeElement.querySelectorAll('app-place-map')[index];
  const labels = (index = 0) =>
    [...map(index).querySelectorAll('button')].map((button) =>
      button.textContent?.trim(),
    );
  const stateIs = (state: string, index = 0) =>
    vi.waitFor(() => {
      fixture.detectChanges();
      expect(map(index).classList).toContain(state);
    });

  function click(label: string, index = 0) {
    [...map(index).querySelectorAll('button')]
      .find((button) => button.textContent?.trim() === label)
      ?.click();
    fixture.detectChanges();
  }

  /** Opens a map, up to its first tiles. */
  async function open(index = 0) {
    const count = fake.embeds.length;
    click('Voir en 3D', index);
    await stateIs('loading', index);
    const embed = await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fake.embeds).toHaveLength(count + 1);
      return fake.embeds[count];
    });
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

    click('Explorer');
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

  it('ne laisse vivre qu’une carte : l’autre garde une image', async () => {
    await render();
    const first = await open(0);
    await open(1);
    await vi.waitFor(() => expect(first.isDestroyed).toBe(true));
    expect(labels(0)).toEqual(['Voir en 3D']);
    expect(map(0).querySelector('.still')).not.toBeNull();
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

  it('s’ouvre tout de suite quand le visiteur vient de choisir le lieu', async () => {
    await render();
    fixture.componentInstance.start.set('now');
    fixture.detectChanges();
    await stateIs('loading');
  });

  it('n’a pas de bouton sans WebGL ni sans carte', async () => {
    isSupported = false;
    await render();
    expect(labels()).toEqual([]);

    isSupported = true;
    await render();
    fixture.componentInstance.views.set([{ ...viewOf('base'), map: null }]);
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
