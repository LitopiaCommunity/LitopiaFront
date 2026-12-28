import { ComponentFixture, TestBed } from '@angular/core/testing';
import { measureCount } from '../stat-formats';
import { LiveNumberComponent } from './live-number.component';

describe('LiveNumberComponent', () => {
  let fixture: ComponentFixture<LiveNumberComponent>;

  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function show(value: number) {
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();
  }

  function create(reducedMotion: boolean) {
    vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }));
    fixture = TestBed.createComponent(LiveNumberComponent);
    fixture.componentRef.setInput('format', measureCount);
    show(100);
  }

  function shown(): number {
    fixture.detectChanges();
    return Number((fixture.nativeElement as HTMLElement).textContent);
  }

  it('affiche la première valeur sans la faire monter', () => {
    create(false);
    expect(shown()).toBe(100);
  });

  it('monte jusqu’à la nouvelle valeur en moins d’une seconde', () => {
    create(false);
    show(200);
    vi.advanceTimersByTime(450);
    expect(shown()).toBeGreaterThan(100);
    expect(shown()).toBeLessThan(200);

    vi.advanceTimersByTime(550);
    expect(shown()).toBe(200);
  });

  it('change d’un coup quand le visiteur ne veut pas de mouvement', () => {
    create(true);
    show(200);
    expect(shown()).toBe(200);
  });
});
