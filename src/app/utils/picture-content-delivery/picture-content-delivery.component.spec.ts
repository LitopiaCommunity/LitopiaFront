import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PictureContentDeliveryComponent } from './picture-content-delivery.component';
import { PictureSource, sizedFiles } from './picture-source';

const SOURCE: PictureSource = {
  ...sizedFiles(
    [256, 512, 1024, 1366],
    (width, format) => `/a/${width}.${format}`,
  ),
  width: 1366,
  height: 768,
  spare: '/a.webp',
};

describe('PictureContentDeliveryComponent', () => {
  let fixture: ComponentFixture<PictureContentDeliveryComponent>;
  let element: HTMLElement;

  function show(inputs: Record<string, unknown>) {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  const image = () => element.querySelector('img')!;
  const attributes = (tag: Element, ...names: string[]) =>
    names.map((name) => tag.getAttribute(name));

  beforeEach(() => {
    fixture = TestBed.createComponent(PictureContentDeliveryComponent);
    fixture.componentRef.setInput('alt', 'Le spawn');
    element = fixture.nativeElement;
  });

  describe('avec une image du site', () => {
    it('propose avif, webp et jpeg dans toutes les largeurs', () => {
      show({ name: 'spawn' });

      const file = 'assets/images/compressed/spawn';
      const srcset = (format: string) =>
        [256, 512, 1024, 1920, 2048]
          .map((width) => `${file}-${width}.${format} ${width}w`)
          .join(', ');
      const sources = [...element.querySelectorAll('source')];
      expect(
        sources.map((source) => attributes(source, 'type', 'srcset')),
      ).toEqual([
        ['image/avif', srcset('avif')],
        ['image/webp', srcset('webp')],
      ]);
      expect(attributes(image(), 'srcset', 'src', 'alt')).toEqual([
        srcset('jpeg'),
        `${file}-1024.jpeg`,
        'Le spawn',
      ]);
      expect(attributes(image(), 'loading', 'fetchpriority')).toEqual([
        'lazy',
        null,
      ]);
      // Its size is not known
      expect(attributes(image(), 'width', 'height')).toEqual([null, null]);
    });

    it('charge tout de suite les images plein écran', () => {
      show({ name: 'spawn', fullScreenImg: true });

      expect(attributes(image(), 'loading', 'fetchpriority')).toEqual([
        'eager',
        'high',
      ]);
      for (const tag of element.querySelectorAll('source, img')) {
        expect(tag.getAttribute('sizes')).toBe('max(100vw, 140vh)');
      }
    });
  });

  describe('avec une autre image', () => {
    it('garde sa place, dans la taille demandée', () => {
      show({ picture: SOURCE, sizes: '320px', priority: true });

      expect(element.querySelector('source')!.getAttribute('srcset')).toBe(
        '/a/256.avif 256w, /a/512.avif 512w, /a/1024.avif 1024w, /a/1366.avif 1366w',
      );
      expect(attributes(image(), 'src', 'width', 'height')).toEqual([
        '/a/1024.jpeg',
        '1366',
        '768',
      ]);
      expect(attributes(image(), 'loading', 'fetchpriority')).toEqual([
        'eager',
        'high',
      ]);
      for (const tag of element.querySelectorAll('source, img')) {
        expect(tag.getAttribute('sizes')).toBe('320px');
      }
    });

    it('n’écrit ni srcset ni sizes pour un seul fichier', () => {
      show({ picture: { ...SOURCE, src: '/a.webp', srcsets: null } });

      expect(element.querySelector('source')).toBeNull();
      expect(attributes(image(), 'src', 'srcset', 'sizes')).toEqual([
        '/a.webp',
        null,
        null,
      ]);
    });

    it('montre celle du site quand il n’y en a pas, ou rien', () => {
      show({ picture: null });
      expect(element.querySelector('img')).toBeNull();

      show({ name: 'spawn' });
      expect(image().getAttribute('src')).toContain('spawn-1024.jpeg');
    });

    it('prend le fichier de secours, et ne se dit perdue qu’après lui', () => {
      const failed = vi.fn();
      fixture.componentInstance.failed.subscribe(failed);
      show({ picture: SOURCE });

      image().dispatchEvent(new Event('error'));
      fixture.detectChanges();
      expect(element.querySelector('source')).toBeNull();
      expect(attributes(image(), 'src', 'srcset', 'width')).toEqual([
        '/a.webp',
        null,
        '1366',
      ]);
      expect(failed).not.toHaveBeenCalled();

      image().dispatchEvent(new Event('error'));
      expect(failed).toHaveBeenCalledOnce();

      // Another picture starts again with all its sizes
      show({ picture: { ...SOURCE } });
      expect(element.querySelector('source')).not.toBeNull();
    });

    it('dit quand elle est chargée', () => {
      const loaded = vi.fn();
      fixture.componentInstance.loaded.subscribe(loaded);
      show({ picture: SOURCE });

      image().dispatchEvent(new Event('load'));
      expect(loaded).toHaveBeenCalledExactlyOnceWith(image());
    });
  });
});

describe('sizedFiles', () => {
  const fallbackOf = (...widths: number[]) =>
    sizedFiles(widths, (width, format) => `${width}.${format}`).src;

  it('prend 1024 pour un ancien navigateur, ou la plus grande largeur', () => {
    expect(fallbackOf(256, 512, 1024, 1600)).toBe('1024.jpeg');
    expect(fallbackOf(256, 512, 700)).toBe('700.jpeg');
    expect(fallbackOf(200)).toBe('200.jpeg');
  });
});
