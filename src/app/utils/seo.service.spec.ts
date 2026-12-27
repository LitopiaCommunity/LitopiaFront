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

  it('coupe entre deux mots, et retire d’abord le nom du site', () => {
    const name =
      'Prototype de couloir du Nether de Dreidro (Créatif 2019-2021)';
    service.generateTags({
      title: `${name} – Litopia`,
      description: 'Une belle maison. '.repeat(20),
    });

    expect(TestBed.inject(Title).getTitle()).toBe(name);
    const description = meta.getTag('name="description"')?.content;
    expect(description?.length).toBeLessThanOrEqual(155);
    expect(description).toMatch(/ (Une|belle|maison)…$/);
  });

  it('dit de quelle sorte est la page, et décrit son image', () => {
    service.generateTags({
      title: 'Un',
      type: 'article',
      image: 'https://litopia.fr/a.png',
      imageAlt: 'Le spawn',
    });
    expect(meta.getTag('property="og:type"')?.content).toBe('article');
    expect(meta.getTag('property="og:image:alt"')?.content).toBe('Le spawn');

    service.generateTags({ title: 'Deux' });
    expect(meta.getTag('property="og:type"')?.content).toBe('website');
    expect(meta.getTag('property="og:image:alt"')).toBeNull();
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
