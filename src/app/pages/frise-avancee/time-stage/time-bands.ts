import { PlaceSeason, TimelineSeason } from '../../../apis/archive-api';
import { shortLabel } from '../../../archive/season-cards.service';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { formatDate } from '../../../archive/dates';
import { counted } from '../../../archive/french-text';
import { ofWorld } from '../../../archive/labels';

import { Day, dayOf } from '../time-view';

/** A season, as a band behind its events. */
export interface Band {
  season: TimelineSeason;
  color: string;
  from: Day;
  to: Day;
  name: string;
  /** « S4 », where the name has no room. */
  short: string;
}

/** Between two seasons, nobody could play. */
export interface Silence {
  key: string;
  from: Day;
  to: Day;
  title: string;
  dates: string;
  length: string;
  text: string;
}

export function bandsOf(seasons: readonly TimelineSeason[], end: Day): Band[] {
  return seasons.flatMap((season) =>
    season.start
      ? [
          {
            season,
            color: SEASON_COLORS[season.id as PlaceSeason],
            from: dayOf(season.start),
            to: season.end ? dayOf(season.end) : end,
            name: season.shortName,
            short: shortLabel(season.shortName),
          },
        ]
      : [],
  );
}

/** What is known of a silence; the others only say their dates. */
const KNOWN_SILENCES: Partial<Record<string, Pick<Silence, 'title' | 'text'>>> =
  {
    'noel/litorona': {
      title: 'Serveur fermé',
      text: 'Le 7 février 2020, la carte est corrompue : toute la saison de Noël est perdue, entrepôt commun compris. Il n’y a plus de serveur pendant cinq semaines, jusqu’à la réouverture du 14 mars, pour le confinement.',
    },
  };
/** In days: less is only the time to open the next season. */
const MIN_SILENCE = 3;

export function silencesOf(seasons: readonly TimelineSeason[]): Silence[] {
  return seasons.flatMap((season, index) => {
    const next = seasons.at(index + 1);
    if (!next?.start || !season.end) {
      return [];
    }
    const from = dayOf(season.end);
    const to = dayOf(next.start);
    if (to - from < MIN_SILENCE) {
      return [];
    }
    const key = `${season.id}/${next.id}`;
    return [
      {
        key,
        from,
        to,
        ...(KNOWN_SILENCES[key] ?? {
          title: 'Pas de serveur',
          text: `Entre la fin ${ofWorld(season.id, season.shortName)} et l’ouverture ${ofWorld(next.id, next.shortName)}, l’archive n’a rien.`,
        }),
        dates: `${formatDate(season.end, 'day')} → ${formatDate(next.start, 'day')}`,
        length: lengthOf(to - from),
      },
    ];
  });
}

/** « 10 jours », « 5 semaines », « 4 mois » */
export function lengthOf(days: number): string {
  if (days < 14) {
    return counted(days, 'jour');
  }
  const weeks = Math.round(days / 7);
  return weeks < 9
    ? counted(weeks, 'semaine')
    : counted(Math.round(days / 30), 'mois', 'mois');
}
