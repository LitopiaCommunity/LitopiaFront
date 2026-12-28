import { TestBed } from '@angular/core/testing';
import { BrowserFullScreen } from './browser-full-screen.service';

describe('le plein écran du navigateur', () => {
  let screen: BrowserFullScreen;
  let current: Element | null;

  const change = (element: Element | null) => async () => {
    current = element;
    document.dispatchEvent(new Event('fullscreenchange'));
  };

  beforeEach(() => {
    current = null;
    Object.defineProperties(document, {
      fullscreenElement: { configurable: true, get: () => current },
      exitFullscreen: { configurable: true, value: vi.fn(change(null)) },
    });
    document.documentElement.requestFullscreen = vi.fn(
      change(document.documentElement),
    );
    screen = TestBed.inject(BrowserFullScreen);
  });

  afterEach(() => {
    Reflect.deleteProperty(document, 'fullscreenElement');
    Reflect.deleteProperty(document, 'exitFullscreen');
    Reflect.deleteProperty(document.documentElement, 'requestFullscreen');
  });

  it('s’allume et s’éteint par le même bouton', async () => {
    await screen.toggle();
    expect(screen.isOn()).toBe(true);
    await screen.toggle();
    expect(screen.isOn()).toBe(false);
  });

  it('suit le visiteur qui en sort par Échap', async () => {
    await screen.toggle();
    await change(null)();
    expect(screen.isOn()).toBe(false);
    screen.leave();
    expect(document.exitFullscreen).not.toHaveBeenCalled();
  });

  it('laisse la page telle quelle quand le navigateur refuse', async () => {
    vi.mocked(document.documentElement.requestFullscreen).mockRejectedValue(
      new TypeError('denied'),
    );
    await expect(screen.toggle()).resolves.toBeUndefined();
    expect(screen.isOn()).toBe(false);
  });
});
