import {
  between,
  dateOf,
  dayAt,
  dayOf,
  flight,
  Frame,
  kept,
  MAX_SCALE,
  monthsOf,
  shownPeriod,
  ticksOver,
  viewOver,
  xOf,
  zoomedAt,
} from './time-view';

const WHOLE = { from: dayOf('2014-11-01'), to: dayOf('2026-12-31') };
const FRAME: Frame = { width: 1600, left: 0, right: 0 };

describe('la vue sur le temps', () => {
  it('va d’une date à un jour, et en revient', () => {
    expect(dateOf(dayOf('2020-06-28'))).toBe('2020-06-28');
    expect(dayOf('2020-03-01') - dayOf('2020-02-28')).toBe(2);
  });

  it('garde sous le pointeur le jour qui s’y trouve', () => {
    const view = viewOver(WHOLE, FRAME);
    const day = dayAt(700, view, FRAME);
    const closer = zoomedAt(view, 8, 700, WHOLE, FRAME);
    expect(xOf(day, closer, FRAME)).toBeCloseTo(700, 5);
  });

  it('ne sort jamais de l’histoire', () => {
    const view = kept({ from: 0, scale: 0.0001 }, WHOLE, FRAME);
    expect(shownPeriod(view, FRAME).from).toBe(WHOLE.from);
    expect(shownPeriod(view, FRAME).to).toBeCloseTo(WHOLE.to, 5);
    const close = zoomedAt(view, 1e9, 1600, WHOLE, FRAME);
    expect(close.scale).toBe(MAX_SCALE);
    expect(shownPeriod(close, FRAME).to).toBeCloseTo(WHOLE.to, 5);
  });

  it('laisse voir la fin de l’histoire à côté de la fiche', () => {
    const frame = { ...FRAME, left: 200, right: 400 };
    const view = kept({ from: 1e6, scale: 10 }, WHOLE, frame);
    expect(xOf(WHOLE.to, view, frame)).toBeCloseTo(1200, 5);
  });

  it('arrive exactement là où mène un vol, en prenant de la hauteur s’il va loin', () => {
    const from = { from: dayOf('2017-01-01'), scale: 20 };
    const near = { from: dayOf('2017-01-20'), scale: 40 };
    const far = { from: dayOf('2024-01-01'), scale: 20 };
    expect(between(from, near, 1)).toEqual(near);
    expect(flight(from, near, FRAME)(1)).toEqual(near);
    expect(flight(from, far, FRAME)(1)).toEqual(far);
    expect(flight(from, far, FRAME)(0).from).toBeCloseTo(from.from, 5);
    expect(flight(from, far, FRAME)(0.5).scale).toBeLessThan(5);
  });
});

describe('les repères de l’axe', () => {
  const labels = (from: string, to: string, scale: number) =>
    ticksOver({ from: dayOf(from), to: dayOf(to) }, scale, 100).map(
      ({ label }) => label,
    );

  it('passe des années aux mois, puis aux jours', () => {
    expect(labels('2019-06-01', '2022-06-01', 0.35)).toEqual([
      '2020',
      '2021',
      '2022',
    ]);
    expect(labels('2020-11-15', '2021-03-15', 4)).toEqual([
      'Décembre',
      '2021',
      'Février',
      'Mars',
    ]);
    expect(labels('2021-02-20', '2021-03-10', 20)).toEqual([
      '22 février',
      'Mars',
      '8 mars',
    ]);
    // February has no 29th, 30th nor 31st in 2021
    expect(labels('2021-02-27', '2021-03-02', 200)).toEqual([
      '27 février',
      '28 février',
      'Mars',
      '2 mars',
    ]);
  });

  it('saute des années quand la fenêtre est étroite', () => {
    expect(labels('2015-06-01', '2021-06-01', 0.08)).toEqual(['2016', '2020']);
  });

  it('donne tous les mois de l’histoire', () => {
    const months = monthsOf(WHOLE);
    expect(months.length).toBe(146);
    expect(dateOf(months[2])).toBe('2015-01-01');
  });
});
