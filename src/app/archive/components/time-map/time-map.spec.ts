import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../../testing/app-testing.module';
import { progressIn, shortDate, timeStop } from './stops';
import { TimeMapComponent } from './time-map.component';

const TODAY = '2026-12-28';
const season = (id: string, start: string, end: string | null) => ({
  id,
  name: `Saison ${id}`,
  shortName: `Saison ${id.slice(1)}`,
  years: '2020-2021',
  start,
  end,
});

describe('la petite carte du temps', () => {
  it('place un jour dans sa saison', () => {
    const s4 = season('s4', '2020-01-01', '2020-12-31');
    expect(progressIn(s4, '2020-01-01', TODAY)).toBe(0);
    expect(progressIn(s4, '2020-07-01', TODAY)).toBeCloseTo(0.5, 1);
    // An event told a little after the end
    expect(progressIn(s4, '2021-02-01', TODAY)).toBe(1);
    expect(progressIn(s4, null, TODAY)).toBe(0);
    // Not over yet
    expect(
      progressIn(season('s9', '2026-12-18', null), '2026-12-23', TODAY),
    ).toBe(0.5);
  });

  it('adoucit la longueur des saisons', () => {
    const stop = (start: string, end: string) =>
      timeStop(season('s4', start, end), ['2020-06-01', null], TODAY);
    expect(stop('2020-01-01', '2020-04-10').size).toBe(10);
    expect(stop('2020-01-01', '2021-02-04').size).toBe(20);
    expect(stop('2020-01-01', '2020-12-31').marks.length).toBe(1);
    expect(stop('2020-01-01', '2020-12-31').label).toBe('S4');
  });

  it('écrit une date courte', () => {
    expect(shortDate('2020-07-05')).toBe('juil. 2020');
    expect(shortDate('2015-01-01', true)).toBe('2015');
  });

  it('dit où est le visiteur, et mène à chaque saison', () => {
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
    const fixture = TestBed.createComponent(TimeMapComponent);
    const stops = ['s4', 's5', 's6'].map((id) =>
      timeStop(season(id, '2020-01-01', '2021-01-01'), [], TODAY),
    );
    fixture.componentRef.setInput('stops', stops);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.cursor')!.classList).toContain('hidden');

    fixture.componentRef.setInput('position', {
      id: 's5',
      progress: 0.5,
      label: 'juil. 2020',
    });
    fixture.detectChanges();
    expect(element.querySelector('.cursor')!.textContent!.trim()).toBe(
      'juil. 2020',
    );
    const current = element.querySelectorAll('[aria-current]');
    expect(current.length).toBe(1);
    expect(current[0].getAttribute('href')).toMatch(/#s5$/);
    expect(current[0].getAttribute('aria-label')).toBe('Saison s5, 2020-2021');
    expect(element.querySelectorAll('.past').length).toBe(1);
  });
});
