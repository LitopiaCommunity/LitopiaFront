import { LISTS } from '../../../testing/archive/views';
import { Chapter } from '../../apis/archive-api';
import {
  addedCount,
  chapterDates,
  chapterFigures,
  chapterNumber,
  isSeason,
  picturedMoments,
  levelFrom,
  SeasonChapter,
  totalCounts,
} from './story';

const { chapters } = LISTS.chronicles;
const chapterOf = (id: string) =>
  chapters.find((chapter) => chapter.id === id) as SeasonChapter;

describe('le récit', () => {
  it.each([
    ['tout', 'tout'],
    ['detaille', 'detaille'],
    ['essentiel', 'essentiel'],
    ['autre', 'essentiel'],
    [null, 'essentiel'],
  ])('lit le niveau « %s » de l’adresse', (param, level) => {
    expect(levelFrom(param)).toBe(level);
  });

  it('additionne les événements des chapitres', () => {
    expect(
      totalCounts([
        { levelCounts: { 1: 1, 2: 3 } },
        { levelCounts: { 1: 2, 4: 5 } },
      ] as unknown as Chapter[]),
    ).toEqual({ 1: 3, 2: 3, 4: 5 });
  });

  it('compte ce qu’un niveau ajoute à l’essentiel', () => {
    expect(addedCount('essentiel', chapterOf('s4'))).toBe(0);
    expect(addedCount('detaille', chapterOf('s4'))).toBe(17);
    expect(addedCount('tout', chapterOf('s4'))).toBe(200);
    expect(addedCount('detaille', chapterOf('kraftopia'))).toBe(0);
  });

  it('situe un chapitre', () => {
    expect(chapterNumber(chapterOf('s4'))).toBe('Chapitre 8 · 2020-2021');
    expect(chapterDates(chapterOf('s4'))).toBe(
      'Du 28 juin 2020 au 10 juillet 2021 · Minecraft 1.16.x',
    );
    expect(chapterDates({ ...chapterOf('ultime'), mcVersion: null })).toBe(
      'Depuis le 25 juillet 2026',
    );
  });

  it('tait les chiffres à zéro', () => {
    expect(chapterFigures(chapterOf('s4'))).toBe(
      '206\u00a0événements · 307\u00a0lieux · 95\u00a0joueurs',
    );
    expect(
      chapterFigures({ ...chapterOf('s1'), eventCount: 1, playerCount: 0 }),
    ).toBe('1\u00a0événement · 1\u00a0lieu');
  });

  it('ne montre pas deux fois l’image du chapitre', () => {
    const chapter = chapterOf('s4');
    expect(chapter.events[0].thumb).toBe(chapter.image!.thumb);
    expect(picturedMoments(chapter)).toEqual([
      chapter.events[1],
      chapter.events[3],
    ]);
    expect(picturedMoments(chapterOf('s5')).length).toBe(1);
    expect(picturedMoments({ ...chapter, events: [] })).toEqual([]);
  });

  it('ne raconte pas les serveurs créatifs, qui n’ont pas de dates', () => {
    expect(chapters.filter(isSeason).length).toBe(chapters.length);
    expect(isSeason({ ...chapters[0], type: 'world', start: null })).toBe(
      false,
    );
  });
});
