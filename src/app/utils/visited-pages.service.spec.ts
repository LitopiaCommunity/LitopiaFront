import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { VisitedPages } from './visited-pages.service';

@Component({ selector: 'app-test-page', template: '' })
class TestPageComponent {}

describe('VisitedPages', () => {
  let router: Router;
  let pages: VisitedPages;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: TestPageComponent }]),
      ],
    });
    router = TestBed.inject(Router);
    pages = TestBed.inject(VisitedPages);
    router.initialNavigation();
    await router.navigateByUrl('/a');
  });

  /** Goes back, and waits for the page. */
  async function goBack(): Promise<string> {
    expect(pages.goBack()).toBe(true);
    await vi.waitFor(() => expect(router.currentNavigation()).toBeNull());
    await new Promise((resolve) => setTimeout(resolve));
    return router.url;
  }

  it('revient à la page précédente, par-dessus les ancres', async () => {
    await router.navigateByUrl('/b');
    await router.navigateByUrl('/b#histoire');
    await router.navigateByUrl('/b#galerie');

    expect(await goBack()).toBe('/a');
  });

  it('ne sort pas du site', async () => {
    const historyGo = vi.spyOn(TestBed.inject(Location), 'historyGo');
    const alone = TestBed.runInInjectionContext(() => new VisitedPages());

    expect(alone.goBack()).toBe(false);
    await router.navigateByUrl('/b');
    expect(alone.goBack()).toBe(false);
    expect(historyGo).not.toHaveBeenCalled();
  });
});
