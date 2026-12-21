import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  let service: SeoService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    service = TestBed.inject(SeoService);
  });

  it('donne son titre à l’onglet', () => {
    service.generateTags({ title: 'Litopia - Test', description: 'Une page' });
    expect(TestBed.inject(Title).getTitle()).toBe('Litopia - Test');
  });

  it('refuse un titre de plus de 65 caractères', () => {
    expect(() => service.generateTags({ title: 'x'.repeat(66) })).toThrowError(
      /65/,
    );
  });

  it('refuse une description de plus de 155 caractères', () => {
    expect(() =>
      service.generateTags({ title: 'Litopia', description: 'x'.repeat(156) }),
    ).toThrowError(/155/);
  });
});
