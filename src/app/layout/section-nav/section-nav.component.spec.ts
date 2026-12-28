import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS } from '../../../testing/archive/views';
import { PageSeason } from '../../archive/season-cards.service';
import { NotFoundComponent } from '../../pages/not-found/not-found.component';
import { SectionNavComponent } from './section-nav.component';

async function render(url: string) {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter([{ path: '**', component: NotFoundComponent }])],
  });
  const fixture = TestBed.createComponent(SectionNavComponent);
  const goTo = async (address: string) => {
    await TestBed.inject(Router).navigateByUrl(address);
    fixture.detectChanges();
  };
  await goTo(url);
  return {
    fixture,
    goTo,
    element: fixture.nativeElement as HTMLElement,
    http: TestBed.inject(HttpTestingController),
  };
}

const current = (element: HTMLElement) =>
  [...element.querySelectorAll('[aria-current]')].map((link) =>
    link.textContent?.trim(),
  );

describe('la seconde barre', () => {
  it('montre les pages de l’onglet', async () => {
    const { element, http } = await render('/groupes/likorp');
    expect(
      [...element.querySelectorAll('a')].map((a) => a.getAttribute('href')),
    ).toEqual(['/membres', '/groupes', '/reseau']);
    expect(current(element)).toEqual(['Groupes']);
    http.expectNone((request) => request.url.includes('worlds'));
  });

  it('disparaît là où aucun onglet n’est allumé', async () => {
    const { element } = await render('/reglement');
    expect(element.classList).toContain('empty');
    expect(element.children.length).toBe(0);
  });

  it('disparaît quand l’onglet n’a qu’une page', async () => {
    const { element } = await render('/jouer');
    expect(element.classList).toContain('empty');
  });

  it('ne se montre pas sur l’accueil, et revient en le quittant', async () => {
    const { goTo, element, http } = await render('/');
    expect(element.classList).toContain('empty');
    expect(element.children.length).toBe(0);
    http.expectNone((request) => request.url.includes('worlds'));

    await goTo('/membres');
    expect(element.classList).not.toContain('empty');
    await goTo('/');
    expect(element.classList).toContain('empty');
  });

  it('mène à chacune des 14 saisons, et suit celle de la page', async () => {
    const { fixture, goTo, element, http } = await render('/saisons/s4');
    const worlds = (request: { url: string }) =>
      request.url.endsWith('/pages/worlds.json');
    http.expectOne(worlds).flush(LISTS.worlds);
    fixture.detectChanges();

    const links = element.querySelectorAll('app-season-ribbon a');
    expect(links.length).toBe(14);
    expect(links[13].getAttribute('href')).toBe('/saisons/ultime');
    expect(current(element)).toEqual(['S4']);

    await goTo('/chroniques/recit');
    expect(current(element)).toEqual(['Récit']);
    http.expectNone(worlds);

    // The address of an event does not tell its season: the page does
    await goTo('/evenements/c011');
    TestBed.inject(PageSeason).set('s2');
    fixture.detectChanges();
    expect(current(element)).toEqual(['S2']);
  });

  it('reste utile quand l’archive ne répond pas, et redemande plus tard', async () => {
    const { fixture, goTo, element, http } = await render('/saisons/s4');
    const worlds = (request: { url: string }) =>
      request.url.endsWith('/pages/worlds.json');
    http.expectOne(worlds).error(new ProgressEvent('error'));
    fixture.detectChanges();
    expect(element.querySelectorAll('app-season-ribbon a').length).toBe(0);
    expect(element.querySelector('a')!.textContent).toContain('Récit');

    await goTo('/membres');
    await goTo('/saisons/s8');
    http.expectOne(worlds);
  });
});
