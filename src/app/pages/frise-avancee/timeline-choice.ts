import { TimelineEvent } from '../../apis/archive-api';
import {
  EventLinks,
  LinkedFiche,
  TimelineLinks,
} from '../../archive/timeline-links';
import { dateOf, dayOf, Period } from './time-view';

/** The value is the one of ?niveau= : one more step than the simple timeline. */
export const TIMELINE_LEVELS = [
  { value: 'essentiel', label: 'Essentiel', level: 1 },
  { value: 'detaille', label: 'Détaillé', level: 2 },
  { value: 'fourni', label: 'Fourni', level: 3 },
  { value: 'tout', label: 'Tout', level: 4 },
] as const;
export const ALL_LEVELS = 4;

/** What the address says. */
export interface AdvancedChoice {
  /** The last one to show. */
  level: number;
  /** The id of the only fiche whose events are shown. */
  subject: string | null;
  /** The id of the fiche that is open. */
  open: string | null;
  period: Period | null;
}

/** The names of the address, that « Previous » and a shared link read. */
export const PARAMS = {
  level: 'niveau',
  subject: 'avec',
  open: 'fiche',
  from: 'du',
  to: 'au',
} as const;

/** Anything that the site does not know, or no longer knows, is left out. */
export function advancedChoiceFrom(
  param: (name: string) => string | null,
): AdvancedChoice {
  return {
    level:
      TIMELINE_LEVELS.find(({ value }) => value === param(PARAMS.level))
        ?.level ?? ALL_LEVELS,
    subject: param(PARAMS.subject) || null,
    open: param(PARAMS.open) || null,
    period: periodFrom(param(PARAMS.from), param(PARAMS.to)),
  };
}

function periodFrom(from: string | null, to: string | null): Period | null {
  const isDate = (text: string | null) =>
    !!text && /^\d{4}-\d{2}-\d{2}$/.test(text) && !isNaN(dayOf(text));
  if (!isDate(from) || !isDate(to)) {
    return null;
  }
  const period = { from: dayOf(from!), to: dayOf(to!) };
  return period.to > period.from ? period : null;
}

/** Rounded to the day: a shared link shows the same thing, give or take a few pixels. */
export function periodParams({ from, to }: Period) {
  const start = Math.round(from);
  return {
    [PARAMS.from]: dateOf(start),
    [PARAMS.to]: dateOf(Math.max(start + 1, Math.round(to))),
  };
}

// ---------- who and where ----------

/** The links, arranged to be asked. */
export class LinkTable {
  readonly byId = new Map<string, { type: LinkType; fiche: LinkedFiche }>();

  constructor(readonly links: TimelineLinks) {
    const lists: [LinkType, LinkedFiche[]][] = [
      ['player', links.players],
      ['group', links.groups],
      ['place', links.places],
    ];
    for (const [type, fiches] of lists) {
      for (const fiche of fiches) {
        this.byId.set(fiche.id, { type, fiche });
      }
    }
  }

  of(event: Pick<TimelineEvent, 'id'>): EventLinks | undefined {
    return this.links.events[event.id];
  }

  /**
   * The events of a player, a group or a place, with those of what the place holds and of what holds it; for
   * an event, itself and the others of the same subject.
   */
  names(event: Pick<TimelineEvent, 'id'>, subject: string): boolean {
    const links = this.of(event);
    const linked = this.links.events[subject]?.related;
    if (
      event.id === subject ||
      linked?.includes(event.id) ||
      links?.related.includes(subject)
    ) {
      return true;
    }
    const found = this.byId.get(subject);
    if (!links || !found) {
      return false;
    }
    const { type, fiche } = found;
    switch (type) {
      case 'player':
        return links.players.some(
          (rank) => this.links.players[rank].id === subject,
        );
      case 'group':
        return links.groups.some(
          (rank) => this.links.groups[rank].id === subject,
        );
      case 'place':
        return links.places.some((rank) => {
          const place = this.links.places[rank];
          return (
            place.id === subject ||
            place.parent === subject ||
            place.id === fiche.parent
          );
        });
    }
  }
}

export type LinkType = 'player' | 'group' | 'place';
