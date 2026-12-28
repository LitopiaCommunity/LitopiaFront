import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { AppTestingModule } from '../../../../../testing/app-testing.module';
import { Media } from '../../../../apis/archive-api';
import {
  GalleryViewerComponent,
  GalleryViewerData,
  LaterMedia,
} from './gallery-viewer.component';

function mediaOf(id: string, kind: Media['kind'] = 'image'): Media {
  return {
    id,
    kind,
    src: `medias/${id}`,
    thumb: kind === 'image' ? `vignettes/${id}` : null,
    picture: null,
    date: '2020-06-28',
    author: null,
    caption: `Le ${id}`,
    w: null,
    h: null,
    sensitive: false,
    tags: [],
    belle: false,
    tagged: true,
  };
}

const GALLERY = [
  mediaOf('spawn'),
  mediaOf('port'),
  mediaOf('film', 'video'),
  mediaOf('tour'),
];

describe('GalleryViewerComponent', () => {
  let fixture: ComponentFixture<GalleryViewerComponent>;
  const keys = new Subject<KeyboardEvent>();
  const close = vi.fn();

  beforeEach(() => {
    close.mockClear();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = () => undefined;
        disconnect = () => undefined;
      },
    );
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue();
    Element.prototype.scrollTo ??= () => undefined;
    Element.prototype.setPointerCapture ??= () => undefined;
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(1600);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(900);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 1600,
      height: 900,
    } as DOMRect);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  async function render(media = GALLERY, index = 0, later?: LaterMedia) {
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: { media, index, later } satisfies GalleryViewerData,
        },
        {
          provide: MatDialogRef,
          useValue: { close, keydownEvents: () => keys },
        },
      ],
    });
    fixture = TestBed.createComponent(GalleryViewerComponent);
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('annonce toutes les images, et attend celles qui arrivent', async () => {
    let arrive!: (media: Media[]) => void;
    const load = () => new Promise<Media[]>((resolve) => (arrive = resolve));
    await render(GALLERY, 3, { total: 6, load });
    expect(text('.count')).toBe('4 / 6');
    press('ArrowRight');
    expect(text('.count')).toBe('4 / 6');
    arrive([mediaOf('gare'), mediaOf('phare')]);
    await fixture.whenStable();
    press('ArrowRight');
    expect(text('.count')).toBe('5 / 6');
    expect(page().querySelectorAll('.band button').length).toBe(6);
  });

  it('garde les images qu’elle a quand les autres n’arrivent pas', async () => {
    await render(GALLERY, 0, {
      total: 6,
      load: () => Promise.reject(new Error('502')),
    });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(text('.count')).toBe('1 / 4');
  });

  const page = (): HTMLElement => fixture.nativeElement;
  const text = (selector: string) =>
    page().querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const stage = () => page().querySelector<HTMLElement>('.stage')!;
  const originals = () =>
    [...page().querySelectorAll<HTMLImageElement>('.original')].map(({ src }) =>
      src.split('/').at(-1),
    );
  const transform = () =>
    page().querySelector<HTMLElement>('.current .picture')!.style.transform;

  function press(key: string, options: KeyboardEventInit = {}) {
    keys.next(new KeyboardEvent('keydown', { key, ...options }));
    fixture.detectChanges();
  }

  let clock = 0;

  /** `after`: the milliseconds since the last event. */
  function point(type: string, x: number, y: number, after = 10) {
    clock += after;
    const event = new MouseEvent(type, { clientX: x, clientY: y });
    Object.assign(event, { pointerId: 1, pointerType: 'mouse' });
    Object.defineProperty(event, 'timeStamp', { value: clock });
    stage().dispatchEvent(event);
    fixture.detectChanges();
  }

  it('va d’une image à l’autre au clavier, et recommence au bout', async () => {
    await render();
    expect(text('.count')).toBe('1 / 4');
    expect(text('.caption')).toBe('Le spawn 28 juin 2020');
    press('ArrowLeft');
    expect(text('.count')).toBe('4 / 4');
    press('Home');
    press('ArrowRight');
    expect(text('.caption')).toContain('Le port');
    // Alt and the left arrow go back in the history
    press('ArrowLeft', { altKey: true });
    expect(text('.count')).toBe('2 / 4');
    press('End');
    expect(text('.count')).toBe('4 / 4');
  });

  it('ne charge les voisines qu’une fois l’image arrivée', async () => {
    await render();
    expect(originals()).toEqual(['spawn']);
    page().querySelector('.original')!.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(originals().sort()).toEqual(['port', 'spawn', 'tour']);
  });

  it('garde la vignette quand l’original manque, puis le dit sans elle', async () => {
    await render();
    page().querySelector('.original')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(page().querySelector('.current .thumb')).not.toBeNull();
    expect(page().querySelector('.loading')).toBeNull();
    page().querySelector('.current .thumb')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(text('.current')).toBe('Image indisponible');
  });

  it('mène à une image par sa vignette, seul arrêt du clavier', async () => {
    await render();
    const thumbs = () => [
      ...page().querySelectorAll<HTMLButtonElement>('.band button'),
    ];
    thumbs()[3].click();
    fixture.detectChanges();
    expect(text('.count')).toBe('4 / 4');
    expect(thumbs().map(({ tabIndex }) => tabIndex)).toEqual([-1, -1, -1, 0]);
    expect(thumbs()[3].getAttribute('aria-current')).toBe('true');
  });

  it('tourne la page quand on la glisse assez loin', async () => {
    await render();
    point('pointerdown', 800, 400);
    point('pointermove', 700, 400, 1_000);
    point('pointerup', 700, 400);
    expect(text('.count')).toBe('1 / 4');

    // As far, but thrown
    point('pointerdown', 800, 400);
    point('pointermove', 700, 400, 50);
    point('pointerup', 700, 400);
    expect(text('.count')).toBe('2 / 4');
    press('Home');

    point('pointerdown', 800, 400);
    point('pointermove', 300, 400);
    expect(stage().style.getPropertyValue('--drag')).toBe('-500px');
    point('pointerup', 300, 400);
    expect(stage().style.getPropertyValue('--drag')).toBe('0px');
    expect(text('.count')).toBe('2 / 4');
  });

  it('agrandit au clavier et au double clic, puis se laisse déplacer', async () => {
    await render();
    press('+');
    expect(transform()).toContain('scale(1.6)');
    press('ArrowRight', { shiftKey: true });
    expect(transform()).toContain('translate(-120px');
    press('0');
    expect(transform()).toBe('');

    for (let click = 0; click < 2; click++) {
      point('pointerdown', 800, 450);
      point('pointerup', 800, 450);
    }
    expect(transform()).toContain('scale(2.5)');
    point('pointerdown', 800, 450);
    point('pointermove', 700, 450);
    point('pointerup', 700, 450);
    expect(transform()).toContain('translate(-100px');
    // Another picture is shown whole
    press('ArrowRight');
    expect(text('.count')).toBe('2 / 4');
    expect(transform()).toBe('');
  });

  it('laisse ses flèches à une vidéo, qui n’a pas de zoom', async () => {
    await render(GALLERY, 2);
    const video = page().querySelector('video')!;
    expect(page().querySelector('[aria-label="Agrandir"]')).toBeNull();
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight' });
    Object.defineProperty(event, 'target', { value: video });
    keys.next(event);
    fixture.detectChanges();
    expect(text('.count')).toBe('3 / 4');
  });

  it('n’a ni flèches ni vignettes pour une seule image', async () => {
    await render([mediaOf('seule')]);
    expect(page().querySelector('.side, .band, .count')).toBeNull();
    press('ArrowRight');
    expect(text('.caption')).toContain('Le seule');
  });

  it('se ferme avec Échap', async () => {
    await render();
    press('Escape');
    await vi.waitFor(() => expect(close).toHaveBeenCalledOnce());
  });
});
