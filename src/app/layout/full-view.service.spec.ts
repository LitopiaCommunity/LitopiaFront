import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FullView } from './full-view.service';

describe('une vue qui prend toute la fenêtre', () => {
  const root = document.documentElement;
  let view: FullView;
  let scrollTo: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    view = TestBed.inject(FullView);
    scrollTo = vi.spyOn(window, 'scrollTo').mockReturnValue();
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(320);
  });

  afterEach(() => {
    view.leave();
    vi.restoreAllMocks();
  });

  it('retient la page, puis la rend où elle était', () => {
    view.open();
    expect(root.classList).toContain('page-held');
    expect(view.isOpen()).toBe(true);

    view.close();
    TestBed.inject(ApplicationRef).tick();
    expect(root.classList).not.toContain('page-held');
    expect(view.isOpen()).toBe(false);
    expect(scrollTo).toHaveBeenCalledWith({ top: 320, behavior: 'instant' });
  });

  it('laisse la page suivante choisir sa place', () => {
    view.open();
    view.leave();
    view.close();
    TestBed.inject(ApplicationRef).tick();
    expect(root.classList).not.toContain('page-held');
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
