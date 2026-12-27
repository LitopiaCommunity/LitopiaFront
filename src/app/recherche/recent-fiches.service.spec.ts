import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { MemoryStorage } from '../../testing/app-testing.module';
import { RecentFiches } from './recent-fiches.service';

@Component({ selector: 'app-test-page', template: '' })
class TestPageComponent {}

describe('RecentFiches', () => {
  let router: Router;
  let recent: RecentFiches;
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: TestPageComponent }]),
        { provide: 'LOCALSTORAGE', useValue: storage },
      ],
    });
    router = TestBed.inject(Router);
    recent = TestBed.inject(RecentFiches);
    recent.record();
  });

  it('donne les dernières fiches, une fois chacune, sans la page ouverte', async () => {
    for (const url of [
      '/membre/dreidro',
      '/saisons/s4#histoire',
      '/membre/dreidro?x=1',
      '/groupes/likorp',
    ]) {
      await router.navigateByUrl(url);
    }
    expect(recent.paths()).toEqual(['/membre/dreidro', '/saisons/s4']);
  });

  it('ignore les pages qui ne sont pas des fiches', async () => {
    for (const url of ['/', '/membres', '/lieux', '/lieux/monde/s4', '/a']) {
      await router.navigateByUrl(url);
    }
    expect(recent.paths()).toEqual([]);
  });

  it('supporte une mémoire illisible ou refusée', async () => {
    storage.setItem('recent-fiches', '{oups');
    expect(recent.paths()).toEqual([]);

    vi.spyOn(storage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(await router.navigateByUrl('/membre/dreidro')).toBe(true);
  });
});
