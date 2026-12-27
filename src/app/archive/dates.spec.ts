import {
  ficheDate,
  formatDate,
  machineDate,
  seasonPeriod,
  seasonYears,
  siteDate,
} from './dates';

describe('les dates de l’archive', () => {
  it('ne dit pas plus que ce que l’on sait', () => {
    expect(formatDate('2018-05-09', 'day')).toBe('9 mai 2018');
    expect(formatDate('2020-08-01', 'day')).toBe('1er août 2020');
    expect(formatDate('2017-08-01', 'month')).toBe('août 2017');
    expect(formatDate('2018-12-02', 'approx')).toBe('vers décembre 2018');
    expect(formatDate('2015-01-01', 'year')).toBe('2015');
  });

  it('préfère la date écrite dans la fiche', () => {
    const date = { date: '2020-07-25', datePrecision: 'approx' as const };
    expect(ficheDate({ ...date, dateLabel: 'Été 2020' })).toBe('Été 2020');
    expect(ficheDate({ ...date, dateLabel: null })).toBe('vers juillet 2020');
  });

  it('écrit une date inconnue et un événement de plusieurs jours', () => {
    const day = { datePrecision: 'day' as const, dateLabel: null };
    expect(
      ficheDate({ date: null, datePrecision: 'season', dateLabel: null }),
    ).toBe('Pendant la saison');
    expect(
      ficheDate({ ...day, date: '2018-04-02', endDate: '2018-04-12' }),
    ).toBe('2 au 12 avril 2018');
    expect(
      ficheDate({ ...day, date: '2019-04-29', endDate: '2019-05-01' }),
    ).toBe('29 avril au 1er mai 2019');
    expect(
      ficheDate({ ...day, date: '2020-12-30', endDate: '2021-01-02' }),
    ).toBe('30 décembre 2020 au 2 janvier 2021');
  });

  it('donne aux machines une date de la même précision', () => {
    expect(machineDate('2017-08-01', 'day')).toBe('2017-08-01');
    expect(machineDate('2017-08-01', 'month')).toBe('2017-08');
    expect(machineDate('2015-01-01', 'year')).toBe('2015');
    expect(machineDate('2018-12-02', 'approx')).toBeNull();
    expect(machineDate(null, 'season')).toBeNull();
  });

  it('écrit la période et les années d’une saison', () => {
    const s4 = {
      start: '2020-06-28',
      startPrecision: 'day' as const,
      end: '2021-07-10',
    };
    const s2 = {
      start: '2017-08-01',
      startPrecision: 'month' as const,
      end: '2018-07-23',
    };
    const s1 = {
      start: '2017-01-01',
      startPrecision: 'month' as const,
      end: '2017-08-01',
    };
    const ultime = {
      start: '2026-07-25',
      startPrecision: 'day' as const,
      end: null,
    };

    expect(seasonPeriod(s4)).toBe('du 28 juin 2020 au 10 juillet 2021');
    expect(seasonPeriod(s2)).toBe('d’août 2017 à juillet 2018');
    expect(seasonPeriod(ultime)).toBe('depuis le 25 juillet 2026');
    expect(seasonYears(s4)).toBe('2020-2021');
    expect(seasonYears(s1)).toBe('2017');
    expect(seasonYears(ultime)).toBe('depuis 2026');
  });

  it('écrit les dates du site à l’heure de Paris', () => {
    expect(siteDate('2024-06-25T22:30:00.000Z')).toBe('26 juin 2024');
    expect(siteDate('2017-05-01T10:00:00.000Z')).toBe('1er mai 2017');
  });
});
