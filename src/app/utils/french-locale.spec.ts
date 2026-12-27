import { DatePipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideFrenchLocale } from './french-locale';

describe('provideFrenchLocale', () => {
  it('écrit les mois en français', () => {
    TestBed.configureTestingModule({
      providers: [provideFrenchLocale(), DatePipe],
    });
    const date = TestBed.inject(DatePipe);

    expect(date.transform('2020-08-02', 'dd MMM yyyy')).toBe('02 août 2020');
    expect(date.transform('2020-02-02', 'd MMMM yyyy')).toBe('2 février 2020');
  });
});
