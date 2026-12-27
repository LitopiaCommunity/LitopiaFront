import {
  Chapter,
  Cover,
  EventCard,
  Media,
  PlaceSeason,
  SeasonStartPrecision,
} from '../../apis/archive-api';
import { seasonPeriod, seasonYears } from '../../archive/dates';
import { capitalized, counted } from '../../archive/french-text';
import { ofTheDay } from '../../archive/components/anecdote-card/anecdotes';
import { Hill } from '../../archive/components/terrain/terrain.component';
import { countAt, Level, LEVELS } from '../../archive/level';
import { SEASON_COLORS } from '../../archive/season-colors';

/** A chapter about a season, that always has a beginning. A creative server has none. */
export interface SeasonChapter extends Chapter {
  start: string;
  startPrecision: SeasonStartPrecision;
}

export function isSeason(chapter: Chapter): chapter is SeasonChapter {
  return (
    chapter.type === 'season' && !!chapter.start && !!chapter.startPrecision
  );
}

/** From ?niveau= in the address. Anything else than a level is the first one. */
export function levelFrom(param: string | null): Level {
  return LEVELS.find(({ level }) => level === param)?.level ?? 'essentiel';
}

/** The number of events of each priority, in the whole story. */
export function totalCounts(
  chapters: readonly Chapter[],
): Record<string, number> {
  const total: Record<string, number> = {};
  for (const { levelCounts } of chapters) {
    for (const [priority, count] of Object.entries(levelCounts)) {
      total[priority] = (total[priority] ?? 0) + count;
    }
  }
  return total;
}

/** How many events this level adds to the essential ones, that the chapter already tells. */
export function addedCount(level: Level, { levelCounts }: Chapter): number {
  return countAt(level, levelCounts) - countAt('essentiel', levelCounts);
}

/** « Chapitre 8 · 2020-2021 » */
export function chapterNumber(chapter: SeasonChapter): string {
  return `Chapitre ${chapter.order} · ${seasonYears(chapter)}`;
}

/** « Du 28 juin 2020 au 10 juillet 2021 · Minecraft 1.16.x » */
export function chapterDates(chapter: SeasonChapter): string {
  const version = chapter.mcVersion && `Minecraft ${chapter.mcVersion}`;
  return [capitalized(seasonPeriod(chapter)), version]
    .filter(Boolean)
    .join(' · ');
}

/** « 206 événements · 307 lieux · 95 joueurs », without what is at zero. */
export function chapterFigures(chapter: Chapter): string {
  const figures: [number, string, string][] = [
    [chapter.eventCount, 'événement', 'événements'],
    [chapter.placeCount, 'lieu', 'lieux'],
    [chapter.playerCount, 'joueur', 'joueurs'],
  ];
  return figures
    .filter(([count]) => count > 0)
    .map((figure) => counted(...figure).replace(' ', '\u00a0'))
    .join(' · ');
}

/** The picture of each season. The one of another season opens the page every day. */
export function coversOf(chapters: readonly SeasonChapter[]): Media[] {
  const covers = chapters.flatMap(({ id, image }) =>
    image ? [coverMedia(id, image)] : [],
  );
  const opening = ofTheDay(covers);
  return opening
    ? [opening, ...covers.filter((cover) => cover !== opening)]
    : [];
}

/** The ground under it: ten years, a hill per season, as high as what the archive tells of it. */
export function hillsOf(chapters: readonly SeasonChapter[]): Hill[] {
  return chapters.map(({ id, shortName, eventCount }) => ({
    id,
    label: shortName,
    events: { length: eventCount },
    color: SEASON_COLORS[id as PlaceSeason],
  }));
}

/** Above this number of moments, their list leaves room for a second picture. */
const MANY_MOMENTS = 4;

/** The moments whose pictures go with the summary, without the one that the chapter opens on. */
export function picturedMoments({ events, image }: Chapter): EventCard[] {
  return events
    .filter(({ thumb }) => thumb && thumb !== image?.thumb)
    .slice(0, events.length > MANY_MOMENTS ? 2 : 1);
}

/** The image of a chapter, as the banner and the viewer want it. */
export function coverMedia(id: string, cover: Cover): Media {
  return {
    ...cover,
    id,
    kind: 'image',
    date: null,
    author: null,
    sensitive: false,
    tags: [],
    belle: false,
    tagged: false,
  };
}
