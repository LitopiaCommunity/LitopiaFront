import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PictureContentDeliveryComponent } from './picture-content-delivery.component';

describe('PictureContentDeliveryComponent', () => {
  let fixture: ComponentFixture<PictureContentDeliveryComponent>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PictureContentDeliveryComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PictureContentDeliveryComponent);
    fixture.componentRef.setInput('name', 'spawn');
    fixture.componentRef.setInput('alt', 'Le spawn');
    element = fixture.nativeElement as HTMLElement;
  });

  it('propose avif, webp et jpeg pour chaque taille d’écran, avec un PNG de secours', () => {
    fixture.detectChanges();

    const sources = element.querySelectorAll('source');
    expect(sources.length).toBe(3 * 4);
    expect(sources[0].getAttribute('type')).toBe('image/avif');
    expect(sources[0].getAttribute('srcset')).toBe(
      'assets/images/compressed/spawn-256.avif',
    );

    const img = element.querySelector('img');
    expect(img?.getAttribute('src')).toBe('/assets/images/spawn.png');
    expect(img?.getAttribute('alt')).toBe('Le spawn');
  });

  it('prend la taille au-dessus pour les images plein écran', () => {
    fixture.componentRef.setInput('fullScreenImg', true);
    fixture.detectChanges();

    expect(element.querySelector('source')?.getAttribute('srcset')).toBe(
      'assets/images/compressed/spawn-512.avif',
    );
  });
});
