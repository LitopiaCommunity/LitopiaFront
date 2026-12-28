import { SEASON_PARTS } from '../../../testing/archive/views';
import { MediaTag } from '../../apis/archive-api';
import { firstOf, pictureDate, UNDATED, wallMonths } from './months';
import { wallPictures } from './pictures';

const [model] = SEASON_PARTS.gallery.images;

/** Pictures of these days, 16:9 as most of them. */
function monthsOf(
  dates: readonly (string | null)[],
  tags: MediaTag[] = ['screenshot'],
) {
  return wallMonths(
    wallPictures(
      dates.map((date, index) => ({
        ...model,
        id: String(index),
        date,
        tags,
        ratio: 16 / 9,
      })),
      new Map(),
      '2021-07-10',
    ),
  );
}

const days = (month: string, count: number) =>
  Array.from({ length: count }, () => `${month}-02`);

describe('pictureDate', () => {
  it('garde la date des images envoyées juste après la saison', () => {
    expect(pictureDate('2021-08-20', '2021-07-10')).toBe('2021-08-20');
    expect(pictureDate('2026-04-12', null)).toBe('2026-04-12');
  });

  it('oublie celle des images déposées dans l’archive des années plus tard', () => {
    expect(pictureDate('2026-04-12', '2021-07-10')).toBeNull();
    expect(pictureDate(null, '2021-07-10')).toBeNull();
  });
});

describe('wallMonths', () => {
  it('range les images par mois, et celles sans date à la fin', () => {
    const months = monthsOf([
      null,
      '2020-08-15',
      '2020-07-20',
      '2026-04-12',
      '2020-07-01',
    ]);
    expect(months.map(({ id, label }) => [id, label])).toEqual([
      ['2020-07', 'Juillet 2020'],
      ['2020-08', 'Août 2020'],
      [UNDATED, 'Date inconnue'],
    ]);
    expect(months.map(({ first, count }) => [first, count])).toEqual([
      [0, 2],
      [2, 1],
      [3, 2],
    ]);
    expect(months[0].pictures.map(({ image }) => image.id)).toEqual(['4', '2']);
  });

  it('met les images d’écran après les autres', () => {
    const [month] = wallMonths([
      ...monthsOf(['2020-07-01'], ['discord'])[0].screens,
      ...monthsOf(['2020-07-02'])[0].pictures,
    ]);
    expect(month.pictures.length).toBe(1);
    expect(month.screens.length).toBe(1);
    expect(month.count).toBe(2);
  });

  it('met les bandes du jeu entre le mur et les images d’écran', () => {
    const strip = { ...model, tags: ['gameplay' as const], ratio: 12 };
    const [chat] = wallPictures([strip], new Map(), null);
    const [small] = monthsOf(['2020-07-01'], ['discord'])[0].screens;
    const [large] = monthsOf(['2020-07-02'])[0].pictures;
    const date = '2020-07-03';
    const all = [chat, small, large].map((one) => ({
      ...one,
      image: { ...one.image, date },
    }));
    const [month] = wallMonths(all);
    expect(month.strips.map(({ ratio }) => ratio)).toEqual([12]);
    // Out of the wall, that keeps its measures
    expect(month.pictures.map(({ share }) => share)).toEqual([1]);
    const shown = firstOf([month], 2)[0];
    expect(
      [shown.pictures, shown.strips, shown.screens].map((part) => part.length),
    ).toEqual([1, 1, 0]);
  });

  it('remplit toutes les rangées, sans image seule à la fin', () => {
    for (let count = 3; count <= 40; count++) {
      const [{ pictures }] = monthsOf(days('2020-07', count));
      const rows = pictures.reduce((sum, { share }) => sum + share, 0);
      expect(rows).toBeCloseTo(Math.round(rows), 6);
      expect(pictures.every(({ mates }) => mates > 0)).toBe(true);
    }
  });

  it('met côte à côte deux mois qui ont peu d’images', () => {
    const alone = (dates: string[]) =>
      monthsOf(dates).map(({ isAlone }) => isAlone);
    expect(alone(['2020-07-01', '2020-08-01'])).toEqual([false, false]);
    expect(alone(['2020-07-01', ...days('2020-08', 9)])).toEqual([true, false]);
  });
});

describe('firstOf', () => {
  it('coupe au milieu d’un mois, sans changer ses rangées ni son compte', () => {
    const months = monthsOf([...days('2020-07', 5), ...days('2020-08', 9)]);
    const [july, august, ...others] = firstOf(months, 8);
    expect(others).toEqual([]);
    expect(july).toEqual(months[0]);
    expect(august.pictures).toEqual(months[1].pictures.slice(0, 3));
    expect(august.count).toBe(9);
    expect(firstOf(months, 5).length).toBe(1);
  });
});
