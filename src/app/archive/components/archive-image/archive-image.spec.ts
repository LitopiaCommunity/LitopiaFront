import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  bootstrapApplication,
  BootstrapContext,
} from '@angular/platform-browser';
import {
  provideServerRendering,
  renderApplication,
} from '@angular/platform-server';
import { ArchiveConfiguration } from '../../../apis/archive-api';
import { ArchiveImage } from '../../archive-picture';
import { ArchiveImageComponent } from './archive-image.component';

const IMAGE: ArchiveImage = {
  picture: {
    path: 'images/m1',
    w: 1920,
    h: 1080,
    widths: [256, 512, 1024, 1600, 1920],
  },
  thumb: 'vignettes/m1.webp',
};
const CONFIGURATION = {
  provide: ArchiveConfiguration,
  useValue: new ArchiveConfiguration({ basePath: '/api/archive' }),
};

@Component({
  selector: 'app-root',
  imports: [ArchiveImageComponent],
  template: `<app-archive-image
    [image]="image"
    alt="Le port"
    sizes="(max-width: 750px) 100vw, 320px"
    [eager]="true"
  />`,
})
class ServerPageComponent {
  protected readonly image = IMAGE;
}

/**
 * To draw a page, the server of Angular puts its own `HTMLElement`, `Event`… in the place of those of the
 * browser, and leaves them there. The other test files run in the same place: they need the first ones back.
 */
function rememberDomTypes(): () => void {
  const scope = globalThis as unknown as Record<string, unknown>;
  const typeNames = () =>
    Object.getOwnPropertyNames(scope).filter((name) => /^[A-Z]/.test(name));
  const types = new Map(typeNames().map((name) => [name, scope[name]]));
  return () => {
    for (const name of typeNames()) {
      if (!types.has(name)) {
        delete scope[name];
      } else if (!Object.is(scope[name], types.get(name))) {
        scope[name] = types.get(name);
      }
    }
  };
}

describe('ArchiveImageComponent, avec les tailles de l’archive', () => {
  it('passe de la meilleure taille à la vignette, puis au bandeau', () => {
    TestBed.configureTestingModule({ providers: [CONFIGURATION] });
    const fixture = TestBed.createComponent(ArchiveImageComponent);
    fixture.componentRef.setInput('image', IMAGE);
    fixture.componentRef.setInput('sizes', '171px');
    fixture.componentRef.setInput('fallback', 'Base');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const image = () => element.querySelector('img');

    expect(element.querySelectorAll('source').length).toBe(2);
    expect(image()!.getAttribute('sizes')).toBe('171px');

    image()!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(image()!.getAttribute('src')).toBe('/api/archive/vignettes/m1.webp');

    image()!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(image()).toBeNull();
    expect(element.querySelector('.banner')!.textContent?.trim()).toBe('Base');
  });

  it('écrit tout dans la page du serveur : le navigateur choisit sans attendre Angular', async () => {
    onTestFinished(rememberDomTypes());
    const html = await renderApplication(
      (context: BootstrapContext) =>
        bootstrapApplication(
          ServerPageComponent,
          {
            providers: [
              provideServerRendering(),
              provideZonelessChangeDetection(),
              CONFIGURATION,
            ],
          },
          context,
        ),
      { document: '<app-root></app-root>', url: '/' },
    );
    const page = new DOMParser().parseFromString(html, 'text/html');

    const [avif, webp] = page.querySelectorAll('picture > source');
    expect(avif.getAttribute('srcset')).toBe(
      [256, 512, 1024, 1600, 1920]
        .map((width) => `/api/archive/images/m1/${width}.avif ${width}w`)
        .join(', '),
    );
    expect(avif.getAttribute('sizes')).toBe('(max-width: 750px) 100vw, 320px');
    expect(webp.getAttribute('type')).toBe('image/webp');

    const image = page.querySelector('picture > img')!;
    const attributes = Object.fromEntries(
      [...image.attributes].map(({ name, value }) => [name, value]),
    );
    expect(attributes).toMatchObject({
      src: '/api/archive/images/m1/1024.jpeg',
      alt: 'Le port',
      width: '1920',
      height: '1080',
      loading: 'eager',
      fetchpriority: 'high',
    });
  });

  it('rend au navigateur ses types après une page du serveur', () => {
    expect(document.createElement('canvas')).toBeInstanceOf(HTMLCanvasElement);
  });
});
