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

  it('propose avif, webp et jpeg dans toutes les largeurs', () => {
    fixture.detectChanges();

    const sources = element.querySelectorAll('source');
    expect(sources.length).toBe(2);
    expect(sources[0].getAttribute('type')).toBe('image/avif');
    expect(sources[0].getAttribute('srcset')).toContain(
      'assets/images/compressed/spawn-256.avif 256w',
    );
    expect(sources[0].getAttribute('srcset')).toContain('spawn-2048.avif 2048w');

    const img = element.querySelector('img');
    expect(img?.getAttribute('src')).toBe(
      'assets/images/compressed/spawn-1024.jpeg',
    );
    expect(img?.getAttribute('loading')).toBe('lazy');
    expect(img?.getAttribute('alt')).toBe('Le spawn');
  });

  it('charge tout de suite les images plein écran', () => {
    fixture.componentRef.setInput('fullScreenImg', true);
    fixture.detectChanges();

    const img = element.querySelector('img');
    expect(img?.getAttribute('loading')).toBe('eager');
    expect(img?.getAttribute('sizes')).toContain('100vw');
  });
});
