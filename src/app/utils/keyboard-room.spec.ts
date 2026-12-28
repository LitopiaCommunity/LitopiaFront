import { signal } from '@angular/core';
import { followKeyboard } from './keyboard-room';

describe('la place que prend le clavier d’un téléphone', () => {
  afterEach(() => vi.unstubAllGlobals());

  function phone() {
    const viewport = Object.assign(new EventTarget(), {
      height: 846,
      offsetTop: 0,
      scale: 1,
    });
    vi.stubGlobal('visualViewport', viewport);
    vi.stubGlobal('innerHeight', 846);
    return (change: Partial<typeof viewport>) => {
      Object.assign(viewport, change);
      viewport.dispatchEvent(new Event('resize'));
    };
  }

  it('suit le clavier qui s’ouvre et se ferme', () => {
    const change = phone();
    const room = signal(0);
    const stop = followKeyboard(room);
    change({ height: 546 });
    expect(room()).toBe(300);
    change({ height: 846 });
    expect(room()).toBe(0);
    stop();
    change({ height: 546 });
    expect(room()).toBe(0);
  });

  it('ne prend pour un clavier ni la barre d’adresse ni une page agrandie', () => {
    const change = phone();
    const room = signal(0);
    followKeyboard(room);
    change({ height: 790 });
    expect(room()).toBe(0);
    change({ height: 423, scale: 2 });
    expect(room()).toBe(0);
  });

  it('se passe d’un navigateur qui ne le dit pas', () => {
    vi.stubGlobal('visualViewport', undefined);
    expect(() => followKeyboard(signal(0))()).not.toThrow();
  });
});
