import {
  Component,
  PLATFORM_ID,
  provideZonelessChangeDetection,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { Motion } from './motion.service';
import { CountUpDirective } from './count-up.directive';
import { RevealDirective } from './reveal.directive';

@Component({
  imports: [CountUpDirective, RevealDirective],
  template: `<p appReveal>Un moment</p>
    <strong [appCountUp]="95">95</strong>`,
})
class PageComponent {}

/** The browser of the tests has neither animations nor observers. */
function fakeBrowser({ reduced = false, top = 5000 } = {}) {
  const animation = { pause: vi.fn(), play: vi.fn(), cancel: vi.fn() };
  const animate = vi.fn(() => animation);
  let see = () => undefined as void;
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private readonly targets: Element[] = [];
      constructor(callback: IntersectionObserverCallback) {
        see = () =>
          callback(
            this.targets.map(
              (target) =>
                ({ target, isIntersecting: true }) as IntersectionObserverEntry,
            ),
            this as unknown as IntersectionObserver,
          );
      }
      observe(target: Element) {
        this.targets.push(target);
      }
      unobserve = vi.fn();
    },
  );
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  Object.assign(Element.prototype, { animate });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    top,
  } as DOMRect);
  return { animate, animation, see: () => see() };
}

async function render() {
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection()],
  });
  const fixture = TestBed.createComponent(PageComponent);
  await fixture.whenStable();
  return fixture;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(Element.prototype, 'animate');
});

describe('ce qui arrive au défilement', () => {
  it('attend sous l’écran, puis se pose', async () => {
    const { animate, animation, see } = fakeBrowser();
    const fixture = await render();
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animation.pause).toHaveBeenCalled();
    expect(animation.play).not.toHaveBeenCalled();

    see();
    expect(animation.play).toHaveBeenCalledTimes(1);

    fixture.destroy();
    expect(animation.cancel).toHaveBeenCalled();
  });

  it('ne repart pas si la page l’a déjà posé', async () => {
    const { animation, see } = fakeBrowser();
    await render();
    Object.assign(animation, { playState: 'finished' });
    see();
    expect(animation.play).not.toHaveBeenCalled();
  });

  it('ne touche pas à ce qui est déjà à l’écran', async () => {
    const { animate } = fakeBrowser({ top: 100 });
    await render();
    expect(animate).not.toHaveBeenCalled();
  });

  it('ne bouge pas pour qui a demandé moins de mouvement', async () => {
    const { animate, see } = fakeBrowser({ reduced: true });
    const fixture = await render();
    see();
    expect(animate).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('strong').textContent).toBe(
      '95',
    );
  });
});

describe('un nombre qui se compte', () => {
  it('finit sur le vrai nombre', async () => {
    const { see } = fakeBrowser();
    document.documentElement.style.setProperty('--motion-slow', '.7s');
    const fixture = await render();
    const text = () =>
      fixture.nativeElement.querySelector('strong').textContent;
    // Ready before the page is painted: it never goes back
    expect(text()).toBe('57');

    let frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) =>
      frames.push(frame),
    );
    const next = (now: number) => {
      const waiting = frames;
      frames = [];
      waiting.forEach((frame) => frame(now));
    };
    see();
    next(0);
    expect(text()).toBe('57');
    next(350);
    expect(Number(text())).toBeGreaterThan(80);
    next(700);
    expect(text()).toBe('95');
    expect(frames).toEqual([]);

    const other = TestBed.createComponent(PageComponent);
    await other.whenStable();
    window.dispatchEvent(new Event('beforeprint'));
    expect(other.nativeElement.querySelector('strong').textContent).toBe('95');
    document.documentElement.style.removeProperty('--motion-slow');
  });
});

describe('un nombre au bord de l’écran', () => {
  it('se compte tout de suite, sans attendre le défilement', async () => {
    fakeBrowser({ top: 100 });
    const frames = vi.fn();
    vi.stubGlobal('requestAnimationFrame', frames);
    // Not the first page, that the server has already shown
    TestBed.configureTestingModule({
      providers: [
        {
          provide: Router,
          useValue: { lastSuccessfulNavigation: () => ({ id: 2 }) },
        },
      ],
    });
    await render();
    expect(frames).toHaveBeenCalled();
  });
});

describe('Motion', () => {
  it('est arrêté sur le serveur', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    expect(TestBed.inject(Motion).isAllowed()).toBe(false);
  });
});
