import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  let service: SeoService;
  let meta: Meta;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    service = TestBed.inject(SeoService);
    meta = TestBed.inject(Meta);
  });

  it('donne son titre à l’onglet', () => {
    service.generateTags({ title: 'Litopia - Test', description: 'Une page' });
    expect(TestBed.inject(Title).getTitle()).toBe('Litopia - Test');
  });

  it('raccourcit un titre et une description trop longs', () => {
    service.generateTags({
      title: 'x'.repeat(90),
      description: 'y'.repeat(300),
    });

    expect(TestBed.inject(Title).getTitle().length).toBe(65);
    expect(meta.getTag('name="description"')?.content.length).toBe(155);
  });

  it('remplace les balises d’une page à l’autre', () => {
    service.generateTags({ title: 'Un', description: 'premier' });
    service.generateTags({ title: 'Deux', description: 'second' });

    expect(meta.getTags('name="description"').length).toBe(1);
    expect(meta.getTags('property="og:title"').length).toBe(1);
    expect(meta.getTag('property="og:title"')?.content).toBe('Deux');
  });

  it('écarte des moteurs une page introuvable', () => {
    service.generateTags({ title: 'Introuvable', noindex: true });
    expect(meta.getTag('name="robots"')?.content).toBe('noindex');
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();

    service.generateTags({ title: 'Trouvée' });
    expect(meta.getTag('name="robots"')).toBeNull();
    expect(document.querySelector('link[rel="canonical"]')).not.toBeNull();
  });
});
