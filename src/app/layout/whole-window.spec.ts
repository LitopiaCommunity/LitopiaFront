import { Location } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { injectWholeWindow } from './whole-window';

const covered = signal(false);
const focus = vi.fn<() => void>();

@Component({ template: '<input type="search" />' })
class ViewPage {
  readonly wholeWindow = injectWholeWindow({
    name: 'view',
    focus,
    closeOnEscape: () => {
      const wasCovered = covered();
      covered.set(false);
      return wasCovered;
    },
  });
}

@Component({ template: '' })
class OtherPage {}

describe('la vue d’une page qui prend toute la fenêtre', () => {
  const root = document.documentElement;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    covered.set(false);
    focus.mockClear();
    vi.spyOn(window, 'scrollTo').mockReturnValue();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'view', component: ViewPage },
          { path: 'other', component: OtherPage },
        ]),
      ],
    });
    // « Précédent » reaches the router, as on the site
    TestBed.inject(Router).setUpLocationChangeListener();
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => vi.restoreAllMocks());

  async function visit(address: string) {
    return (await harness.navigateByUrl(address, ViewPage)).wholeWindow;
  }

  const address = () => TestBed.inject(Router).url;
  const becomes = (wanted: string) =>
    vi.waitFor(() => {
      harness.detectChanges();
      expect(address()).toBe(wanted);
    });
  const escape = (target: EventTarget = document) =>
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );

  it('retient la page, et la rend par la croix sans allonger l’historique', async () => {
    const view = await visit('/view');
    expect(view.query()).toBeNull();
    view.open();
    await becomes('/view?ecran=plein');
    expect(view.isOpen()).toBe(true);
    expect(view.query()).toEqual({ ecran: 'plein' });
    expect(root.classList).toContain('page-held');

    const back = vi.spyOn(TestBed.inject(Location), 'back');
    view.close();
    await becomes('/view');
    expect(back).toHaveBeenCalledTimes(1);
    expect(root.classList).not.toContain('page-held');
    expect(focus).toHaveBeenCalledTimes(2);
  });

  it('sort au premier « Précédent », et garde par la croix ce qui a été choisi', async () => {
    const view = await visit('/view');
    view.open();
    await becomes('/view?ecran=plein');
    view.navigate({ lieu: 'a' });
    await becomes('/view?ecran=plein&lieu=a');
    TestBed.inject(Location).back();
    await becomes('/view');

    view.navigate({ lieu: 'b', ...view.whole });
    await becomes('/view?lieu=b&ecran=plein');
    view.navigate({ lieu: 'c' });
    await becomes('/view?lieu=c&ecran=plein');
    view.close();
    await becomes('/view?lieu=c');
  });

  it('laisse « Précédent » retirer seul ce qui a sa propre étape', async () => {
    const view = await visit('/view');
    view.open();
    await becomes('/view?ecran=plein');
    view.navigate({ vue: '3d' }, { isStep: true });
    await becomes('/view?ecran=plein&vue=3d');
    TestBed.inject(Location).back();
    await becomes('/view?ecran=plein');
    TestBed.inject(Location).back();
    await becomes('/view');
  });

  it('retire une étape en revenant en arrière, seulement si la page l’a ajoutée', async () => {
    const back = vi.spyOn(TestBed.inject(Location), 'back');
    let view = await visit('/view?ecran=plein&vue=3d');
    view.closeStep({ vue: null });
    await becomes('/view?ecran=plein');
    expect(back).not.toHaveBeenCalled();

    view.navigate({ vue: '3d' }, { isStep: true });
    await becomes('/view?ecran=plein&vue=3d');
    // As after a reload: another page, that finds what the history has kept
    await harness.navigateByUrl('/other');
    TestBed.inject(Location).back();
    await becomes('/view?ecran=plein&vue=3d');
    view = (
      harness.fixture.debugElement.query(
        (node) => node.componentInstance instanceof ViewPage,
      ).componentInstance as ViewPage
    ).wholeWindow;
    back.mockClear();
    view.closeStep({ vue: null });
    await becomes('/view?ecran=plein');
    expect(back).toHaveBeenCalledTimes(1);
  });

  it('laisse Échap à ce qui couvre la vue, puis à la recherche', async () => {
    const view = await visit('/view?ecran=plein');
    harness.detectChanges();
    covered.set(true);
    escape();
    expect(covered()).toBe(false);

    const field = harness.routeNativeElement!.querySelector('input')!;
    field.value = 'spawn';
    escape(field);
    await harness.fixture.whenStable();
    expect(view.isOpen()).toBe(true);

    field.value = '';
    escape(field);
    await becomes('/view');
  });

  it('s’ouvre d’elle-même sans prendre le focus, sauf pour qui l’a déjà réduite', async () => {
    let view = await visit('/view');
    view.openByItself();
    await becomes('/view?ecran=plein');
    expect(focus).not.toHaveBeenCalled();
    view.close();
    await becomes('/view');

    await harness.navigateByUrl('/other');
    view = await visit('/view');
    view.openByItself();
    await harness.fixture.whenStable();
    expect(address()).toBe('/view');
    // Until he asks for it again
    view.open();
    await becomes('/view?ecran=plein');
  });

  it('se rouvre à la visite suivante après « Précédent », qui n’est pas un refus', async () => {
    let view = await visit('/view');
    view.openByItself();
    await becomes('/view?ecran=plein');
    TestBed.inject(Location).back();
    await becomes('/view');
    // Not in the page that he has just found again
    view.openByItself();
    await harness.fixture.whenStable();
    expect(address()).toBe('/view');

    await harness.navigateByUrl('/other');
    view = await visit('/view');
    view.openByItself();
    await becomes('/view?ecran=plein');
  });

  it('ne s’ouvre pas d’elle-même sous qui lit plus bas', async () => {
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(500);
    const view = await visit('/view');
    view.openByItself();
    await harness.fixture.whenStable();
    expect(address()).toBe('/view');
  });

  it('ne s’ouvre pas d’elle-même sur une page retrouvée par « Précédent »', async () => {
    await visit('/view');
    await harness.navigateByUrl('/other');
    TestBed.inject(Location).back();
    await becomes('/view');
    const page = harness.fixture.debugElement.query(
      (node) => node.componentInstance instanceof ViewPage,
    ).componentInstance as ViewPage;
    page.wholeWindow.openByItself();
    await harness.fixture.whenStable();
    expect(address()).toBe('/view');
  });

  it('laisse la page suivante défiler', async () => {
    await visit('/view?ecran=plein');
    harness.detectChanges();
    expect(root.classList).toContain('page-held');
    await harness.navigateByUrl('/other');
    expect(root.classList).not.toContain('page-held');
  });
});
