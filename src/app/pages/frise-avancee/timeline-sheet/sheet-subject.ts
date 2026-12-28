import {
  FicheType,
  PlaceSeason,
  TimelineEvent,
  TimelineSeason,
} from '../../../apis/archive-api';
import { ficheDate } from '../../../archive/dates';
import { FICHE_FOLDERS, fichePath } from '../../../archive/fiche-path';
import { counted } from '../../../archive/french-text';
import { groupType, placeType } from '../../../archive/labels';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { LinkedFiche } from '../../../archive/timeline-links';
import { seasonDates, seasonFigures } from '../../frise/story-line';
import { LinkTable, LinkType } from '../timeline-choice';
import { DatedEvent } from '../timeline-layout';

/** What the sheet can show beside the time. */
export type SheetSubject =
  | { type: 'event'; dated: DatedEvent }
  | { type: 'season'; season: TimelineSeason }
  | { type: LinkType; fiche: LinkedFiche };

export function subjectId(subject: SheetSubject): string {
  switch (subject.type) {
    case 'event':
      return subject.dated.event.id;
    case 'season':
      return subject.season.id;
    default:
      return subject.fiche.id;
  }
}

/** The fiche of this id: no two fiches of the archive have the same one, whatever their types. */
export function findSubject(
  id: string,
  events: readonly DatedEvent[],
  seasons: readonly TimelineSeason[],
  table: LinkTable | null,
): SheetSubject | null {
  const dated = events.find(({ event }) => event.id === id);
  if (dated) {
    return { type: 'event', dated };
  }
  const season = seasons.find((one) => one.id === id);
  if (season) {
    return { type: 'season', season };
  }
  return table?.byId.get(id) ?? null;
}

/** The fiche that a link of the sheet leads to, when the timeline can show it by itself. */
export function subjectAt(
  path: string,
  events: readonly DatedEvent[],
  seasons: readonly TimelineSeason[],
  table: LinkTable | null,
): SheetSubject | null {
  const lastSlash = path.lastIndexOf('/');
  const folder = path.slice(1, lastSlash);
  const slug = decodeURIComponent(path.slice(lastSlash + 1));
  const type = (Object.keys(FICHE_FOLDERS) as FicheType[]).find(
    (one) => FICHE_FOLDERS[one] === folder,
  );
  if (type === 'event') {
    const dated = events.find(({ event }) => event.slug === slug);
    return dated ? { type, dated } : null;
  }
  // The slug of the others is their id
  const found = findSubject(slug, [], seasons, table);
  return found?.type === type ? found : null;
}

/** What the sheet says before the archive answers. */
export interface SheetHead {
  kicker: string;
  title: string;
  detail: string;
  /** « 206 événements · 307 lieux · 95 joueurs » */
  figures: string | null;
  summary: string | null;
  thumb: string | null;
  color: string | null;
  path: string;
}

const LEVEL_NAMES = [
  'Essentiel',
  'Important',
  'Vie du serveur',
  'Petite histoire',
];

export function headOf(
  subject: SheetSubject,
  eventCount: number,
  seasonName: (id: string) => string,
): SheetHead {
  switch (subject.type) {
    case 'event': {
      const { event } = subject.dated;
      return {
        kicker: levelName(event),
        title: event.title,
        detail: `${ficheDate(event)} · ${seasonName(event.season)}`,
        figures: null,
        summary: event.summary,
        thumb: event.thumb,
        color: colorOf(event.season),
        path: fichePath('event', event.slug),
      };
    }
    case 'season': {
      const { season } = subject;
      return {
        kicker: season.mcVersion ? `Minecraft ${season.mcVersion}` : 'Saison',
        title: season.name,
        detail: seasonDates(season),
        figures: seasonFigures(season),
        summary: null,
        thumb: season.image?.thumb ?? null,
        color: colorOf(season.id),
        path: fichePath('season', season.slug),
      };
    }
    default: {
      const { type, fiche } = subject;
      return {
        kicker: kickerOf(type, fiche),
        title: fiche.name,
        detail: `${counted(eventCount, 'événement')} sur la frise`,
        figures: null,
        summary: null,
        thumb: null,
        color: null,
        path: fichePath(type, fiche.slug),
      };
    }
  }
}

function levelName({ level }: TimelineEvent): string {
  return LEVEL_NAMES[level - 1];
}

function kickerOf(type: LinkType, { kind }: LinkedFiche): string {
  switch (type) {
    case 'player':
      return 'Joueur';
    case 'group':
      return groupType(kind).label;
    case 'place':
      return placeType(kind).label;
  }
}

function colorOf(season: string): string {
  return SEASON_COLORS[season as PlaceSeason];
}

/** The events of a subject, by time: a season only tells its great and important ones. */
export function eventsOf(
  subject: SheetSubject,
  events: readonly DatedEvent[],
  table: LinkTable | null,
): DatedEvent[] {
  switch (subject.type) {
    case 'event':
      return [];
    case 'season':
      return events.filter(
        ({ event }) => event.season === subject.season.id && event.level <= 2,
      );
    default:
      return table
        ? events.filter(({ event }) => table.names(event, subject.fiche.id))
        : [];
  }
}
