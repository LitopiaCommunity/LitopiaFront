import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of, Observable, Subject, throwError } from 'rxjs';
import { LOAD_FROM_SERVER } from '../utils/load-from-server';
import { SSR_RESPONSE } from '../utils/ssr-response';
import { FicheChange, injectFichePage, injectListPage } from './archive-page';

interface View {
  name: string;
}

let load: (slug: string) => Observable<View>;
const failure = (status: number) => () =>
  throwError(() => new HttpErrorResponse({ status }));

@Component({ selector: 'app-test-fiche', template: '{{ page().status }}' })
class TestFicheComponent {
  readonly page = injectFichePage<View>({
    load: (slug) => load(slug),
    seo: (view) => ({ title: view.name.trim() }),
  });
}

@Component({ selector: 'app-test-list', template: '{{ page().status }}' })
class TestListComponent {
  readonly page = injectListPage<View>({
    load: () => load(''),
    seo: (view) => ({ title: view.name }),
  });
}

describe('une page de l’archive', () => {
  const response = { status: vi.fn() };
  const loadFromServer = vi.fn();

  beforeEach(() => {
    response.status.mockClear();
    loadFromServer.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'fiche/:slug', component: TestFicheComponent },
          { path: 'liste', component: TestListComponent },
        ]),
        { provide: SSR_RESPONSE, useValue: response },
        { provide: LOAD_FROM_SERVER, useValue: loadFromServer },
      ],
    });
  });

  const text = (harness: RouterTestingHarness) =>
    harness.routeNativeElement?.textContent;

  it('montre la vue et écrit ses balises', async () => {
    load = (slug) => of({ name: `Fiche ${slug}` });
    const harness = await RouterTestingHarness.create('/fiche/dreidro');

    expect(text(harness)).toBe('found');
    expect(TestBed.inject(Title).getTitle()).toBe('Fiche dreidro');
    expect(response.status).not.toHaveBeenCalled();
  });

  it('attend la vue, puis change avec l’adresse', async () => {
    const answers = new Map([
      ['a', new Subject<View>()],
      ['b', new Subject<View>()],
    ]);
    load = (slug) => answers.get(slug)!;
    const harness = await RouterTestingHarness.create('/fiche/a');
    expect(text(harness)).toBe('loading');

    answers.get('a')!.next({ name: 'A' });
    harness.detectChanges();
    expect(text(harness)).toBe('found');

    // The first fiche stays, dimmed, until the second one is there
    const change = TestBed.inject(FicheChange);
    expect(change.isReplacing()).toBe(false);
    await harness.navigateByUrl('/fiche/b');
    expect(text(harness)).toBe('found');
    expect(change.isPending()).toBe(true);

    answers.get('b')!.next({ name: 'B' });
    expect(change.isPending()).toBe(false);
    expect(change.isReplacing()).toBe(true);
    expect(TestBed.inject(Title).getTitle()).toBe('B');
  });

  it('dit qu’elle charge quand la fiche suivante se fait attendre', async () => {
    load = (slug) => (slug === 'a' ? of({ name: 'A' }) : new Subject<View>());
    const harness = await RouterTestingHarness.create('/fiche/a');
    vi.useFakeTimers();
    try {
      await harness.navigateByUrl('/fiche/b');
      vi.advanceTimersByTime(1400);
      harness.detectChanges();
      expect(text(harness)).toBe('found');
      vi.advanceTimersByTime(200);
      harness.detectChanges();
      expect(text(harness)).toBe('loading');
    } finally {
      vi.useRealTimers();
    }
  });

  it('n’attend plus rien quand le visiteur part ailleurs', async () => {
    load = (slug) => (slug === 'a' ? of({ name: 'A' }) : new Subject<View>());
    const harness = await RouterTestingHarness.create('/fiche/a');
    await harness.navigateByUrl('/fiche/b');
    load = () => of({ name: 'Liste' });
    await harness.navigateByUrl('/liste');
    expect(TestBed.inject(FicheChange).isPending()).toBe(false);
  });

  it('dit qu’une fiche n’existe pas, sans la redemander au serveur', async () => {
    load = failure(404);
    const harness = await RouterTestingHarness.create('/fiche/inconnue');

    expect(text(harness)).toBe('missing');
    expect(loadFromServer).not.toHaveBeenCalled();
  });

  it('redemande au serveur la fiche d’un lien interne périmé, une seule fois', async () => {
    load = () => of({ name: 'A' });
    const harness = await RouterTestingHarness.create('/fiche/a');
    load = failure(404);
    await harness.navigateByUrl('/fiche/c011-ancien-titre');

    expect(loadFromServer).toHaveBeenCalledExactlyOnceWith(
      '/fiche/c011-ancien-titre',
    );
    expect(text(harness)).toBe('loading');
  });

  it('ne prend pas une panne pour une absence', async () => {
    const harness = await RouterTestingHarness.create();
    for (const status of [0, 500, 503]) {
      load = failure(status);
      await harness.navigateByUrl(`/fiche/panne-${status}`);
      expect(text(harness)).toBe('error');
    }
    expect(response.status).toHaveBeenCalledWith(503);
    expect(TestBed.inject(Meta).getTag('name="robots"')?.content).toBe(
      'noindex',
    );
  });

  it('traite comme une panne une vue qu’elle ne sait pas lire, et l’écrit dans le journal', async () => {
    const log = vi.spyOn(console, 'error').mockReturnValue();
    load = () => of({} as View);
    const harness = await RouterTestingHarness.create('/fiche/incomplete');

    expect(text(harness)).toBe('error');
    expect(response.status).toHaveBeenCalledWith(503);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it('ne lit pas l’archive pour une adresse qui sortirait des fiches', async () => {
    const loadView = vi.fn(() => of({ name: 'index' }));
    load = loadView;
    const harness = await RouterTestingHarness.create(
      '/fiche/..%2F..%2Findex',
    );

    expect(text(harness)).toBe('missing');
    expect(loadView).not.toHaveBeenCalled();
  });

  it('traite une liste absente comme une panne', async () => {
    load = failure(404);
    const harness = await RouterTestingHarness.create('/liste');

    expect(text(harness)).toBe('error');
    expect(response.status).toHaveBeenCalledWith(503);
  });
});
