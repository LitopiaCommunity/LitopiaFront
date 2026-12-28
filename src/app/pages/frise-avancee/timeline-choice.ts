import { TimelineEvent, TimelineSeason } from '../../apis/archive-api';
import {
  EventLinks,
  LinkedFiche,
  PictureKind,
  TimelineLinks,
} from '../../archive/timeline-links';
import { placeType, placeTypePlural } from '../../archive/labels';
import { DatedEvent, Lane } from './timeline-layout';
import { dateOf, dayOf, Period } from './time-view';

/** What makes the rows. Null: all the events together. */
export type RowKind = 'groupe' | 'joueur' | 'lieu';

export const ROW_KINDS: readonly { kind: RowKind | null; label: string }[] = [
  { kind: null, label: 'Aucune' },
  { kind: 'groupe', label: 'Groupes' },
  { kind: 'joueur', label: 'Joueurs' },
  { kind: 'lieu', label: 'Types de lieux' },
];

/** The value is the one of ?niveau= : one more step than the simple timeline. */
export const TIMELINE_LEVELS = [
  { value: 'essentiel', label: 'Essentiel', level: 1 },
  { value: 'detaille', label: 'Détaillé', level: 2 },
  { value: 'fourni', label: 'Fourni', level: 3 },
  { value: 'tout', label: 'Tout', level: 4 },
] as const;
export const ALL_LEVELS = 4;

export type PictureChoice = 'toutes' | PictureKind;

interface PictureOption {
  value: PictureChoice;
  label: string;
}

/** The first two have no title of their own. */
export const PICTURE_CHOICES: readonly {
  title: string | null;
  options: readonly PictureOption[];
}[] = [
  {
    title: null,
    options: [
      { value: 'toutes', label: 'Avec des images' },
      { value: 'belle', label: 'Avec de belles images' },
    ],
  },
  {
    title: 'Qui montrent…',
    options: [
      { value: 'batiment', label: 'Des bâtiments' },
      { value: 'paysage', label: 'Des paysages' },
      { value: 'joueurs', label: 'Des joueurs' },
      { value: 'shader', label: 'Des shaders' },
      { value: 'carte', label: 'Des cartes' },
      { value: 'irl', label: 'La vie réelle' },
    ],
  },
  {
    title: 'Où, quand…',
    options: [
      { value: 'nether', label: 'Le Nether' },
      { value: 'end', label: 'L’End' },
      { value: 'interieur', label: 'Des intérieurs' },
      { value: 'nuit', label: 'La nuit' },
      { value: 'sunset', label: 'Un lever ou un coucher de soleil' },
    ],
  },
];

/** The subjects that the archive marks as sensitive: with the others, alone, or left out. */
export type SensitiveChoice = 'seuls' | 'sans';

export const SENSITIVE_CHOICES: readonly {
  value: SensitiveChoice;
  label: string;
}[] = [
  { value: 'seuls', label: 'Seuls' },
  { value: 'sans', label: 'Exclus' },
];

/** What the address says. */
export interface AdvancedChoice {
  rows: RowKind | null;
  /** The last one to show. */
  level: number;
  pictures: PictureChoice | null;
  sensitive: SensitiveChoice | null;
  /** The season that stays lit. */
  season: string | null;
  /** The id of the only fiche whose events are shown. */
  subject: string | null;
  /** The id of the fiche that is open. */
  open: string | null;
  period: Period | null;
}

/** The names of the address, that « Previous » and a shared link read. */
export const PARAMS = {
  rows: 'rangees',
  level: 'niveau',
  pictures: 'images',
  sensitive: 'sensibles',
  season: 'saison',
  subject: 'avec',
  open: 'fiche',
  from: 'du',
  to: 'au',
} as const;

/** Anything that the site does not know is left out. */
export function advancedChoiceFrom(
  param: (name: string) => string | null,
  seasons: readonly Pick<TimelineSeason, 'id'>[],
): AdvancedChoice {
  const pictures = param(PARAMS.pictures);
  return {
    rows:
      ROW_KINDS.find(({ kind }) => kind && kind === param(PARAMS.rows))?.kind ??
      null,
    level:
      TIMELINE_LEVELS.find(({ value }) => value === param(PARAMS.level))
        ?.level ?? ALL_LEVELS,
    pictures:
      PICTURE_CHOICES.flatMap(({ options }) => options).find(
        ({ value }) => value === pictures,
      )?.value ?? null,
    sensitive:
      SENSITIVE_CHOICES.find(({ value }) => value === param(PARAMS.sensitive))
        ?.value ?? null,
    season: seasons.find(({ id }) => id === param(PARAMS.season))?.id ?? null,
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

// ---------- who, where and with which pictures ----------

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

  isSensitive(event: Pick<TimelineEvent, 'id'>): boolean {
    return !!this.of(event)?.isSensitive;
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

  hasPicture(
    event: Pick<TimelineEvent, 'id'>,
    wanted: PictureChoice | null,
  ): boolean {
    if (!wanted) {
      return true;
    }
    const links = this.of(event);
    return (
      !!links &&
      (wanted === 'toutes' ? links.pictureCount > 0 : wanted in links.pictures)
    );
  }
}

export type LinkType = 'player' | 'group' | 'place';

/** The rows that the visitor asks for, the ones with the most events first; `first` before all of them. */
export function lanesBy(
  kind: RowKind,
  events: readonly DatedEvent[],
  table: LinkTable,
  first: string | null,
): Lane[] {
  const lanes = new Map<string, Lane>();
  for (const dated of events) {
    for (const { id, label } of rowsOf(dated.event, kind, table)) {
      const lane = lanes.get(id) ?? { id, label, events: [] };
      lanes.set(id, lane);
      lane.events.push(dated);
    }
  }
  return [...lanes.values()].sort(
    (one, other) =>
      Number(other.id === first) - Number(one.id === first) ||
      other.events.length - one.events.length ||
      one.label.localeCompare(other.label, 'fr'),
  );
}

function rowsOf(
  event: TimelineEvent,
  kind: RowKind,
  table: LinkTable,
): { id: string; label: string }[] {
  const links = table.of(event);
  if (!links) {
    return [];
  }
  const { players, groups, places } = table.links;
  switch (kind) {
    case 'joueur':
      return links.players.map((rank) => named(players[rank]));
    case 'groupe':
      return links.groups.map((rank) => named(groups[rank]));
    case 'lieu': {
      const types = new Set(links.places.map((rank) => places[rank].kind));
      return [...types].map((type) => ({
        id: type ?? 'autre',
        label: type ? placeTypePlural(type) : placeType(null).label,
      }));
    }
  }
}

function named({ id, name }: LinkedFiche) {
  return { id, label: name };
}
