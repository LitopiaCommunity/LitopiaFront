import {
  Event,
  Media,
  MediaTag,
  PlayerCards,
  SearchEntry,
} from '../apis/archive-api';
import { PlaceTree } from './place-tree';

/**
 * Who, where and with which pictures each event happened: what the views of the timeline leave out, and that
 * its rows and its filters need. The server makes it from the public files of the archive, so that the
 * browser does not read their four megabytes.
 */

/** Where server.ts answers with it. */
export const TIMELINE_LINKS_PATH = '/frise/liens.json';

/** What the pictures of an event can show. */
export const PICTURE_KINDS = [
  'belle',
  'batiment',
  'paysage',
  'joueurs',
  'shader',
  'carte',
  'irl',
  'nether',
  'end',
  'interieur',
  'nuit',
  'sunset',
] as const;
export type PictureKind = (typeof PICTURE_KINDS)[number];

/** A player, a group or a place that an event names. */
export interface LinkedFiche {
  id: string;
  slug: string;
  name: string;
  /** The type of a place or of a group. */
  kind: string | null;
  /** A player: his head. */
  mcUuid?: string;
  /** A place: the one that holds it. */
  parent?: string;
}

/** The numbers are ranks in the lists of the same name. */
export interface EventLinks {
  players: number[];
  groups: number[];
  places: number[];
  /** The other stories of the same subject, by their id. */
  related: string[];
  pictureCount: number;
  /** The archive marks it as a sensitive subject. */
  isSensitive?: true;
  /** For each kind that its pictures show, the best one. Null: not to be shown out of its gallery. */
  pictures: Partial<Record<PictureKind, string | null>>;
}

export interface TimelineLinks {
  players: LinkedFiche[];
  groups: LinkedFiche[];
  places: LinkedFiche[];
  events: Record<string, EventLinks>;
}

export type LinkedEvent = Pick<
  Event,
  | 'id'
  | 'season'
  | 'players'
  | 'groups'
  | 'places'
  | 'media'
  | 'related'
  | 'details'
  | 'detailOf'
  | 'sensitive'
>;
export type LinkedPicture = Pick<
  Media,
  'id' | 'kind' | 'src' | 'thumb' | 'tags' | 'belle' | 'tagged' | 'sensitive'
>;
export type NamedFiche = Pick<
  SearchEntry,
  'type' | 'id' | 'slug' | 'name' | 'kind'
>;

export interface LinkSources {
  events: readonly LinkedEvent[];
  pictures: ReadonlyMap<string, LinkedPicture>;
  fiches: readonly NamedFiche[];
  players: PlayerCards['players'];
  /** Which place holds which, in every season. */
  trees: readonly PlaceTree[];
}

export function timelineLinks(sources: LinkSources): TimelineLinks {
  const players = new Ranks(named(sources.fiches, 'player'));
  const groups = new Ranks(named(sources.fiches, 'group'));
  const places = new Ranks(named(sources.fiches, 'place'));
  const events = Object.fromEntries(
    sources.events.map((event) => [
      event.id,
      {
        players: players.of(event.players),
        groups: groups.of(event.groups),
        places: places.of(event.places),
        related: relatedTo(event),
        ...(event.sensitive && { isSensitive: true }),
        ...picturesOf(event, sources.pictures),
      } satisfies EventLinks,
    ]),
  );

  const uuids = new Map(
    sources.players.map(({ id, mcUuids }) => [id, mcUuids.at(0)]),
  );
  const parents = new Map(
    sources.trees.flatMap((tree) =>
      Object.entries(tree).flatMap(([parent, children]) =>
        children.map((child): [string, string] => [child, parent]),
      ),
    ),
  );
  return {
    players: players.used.map((player) => ({
      ...player,
      mcUuid: uuids.get(player.id),
    })),
    groups: groups.used,
    places: places.used.map((place) => ({
      ...place,
      parent: parents.get(place.id),
    })),
    events,
  };
}

function relatedTo({ detailOf, details, related }: LinkedEvent): string[] {
  return [
    ...new Set([...(detailOf ? [detailOf] : []), ...details, ...related]),
  ];
}

/** Gives a rank to each fiche that an event names, in the order in which they come. */
class Ranks {
  readonly used: LinkedFiche[] = [];
  private readonly ranks = new Map<string, number>();

  constructor(private readonly known: ReadonlyMap<string, LinkedFiche>) {}

  /** An id without a public fiche is left out. */
  of(ids: readonly string[]): number[] {
    return [...new Set(ids)].flatMap((id) => {
      const known = this.known.get(id);
      const rank = this.ranks.get(id);
      if (!known || rank !== undefined) {
        return rank ?? [];
      }
      this.ranks.set(id, this.used.length);
      return this.used.push(known) - 1;
    });
  }
}

function named(
  fiches: readonly NamedFiche[],
  wanted: NamedFiche['type'],
): Map<string, LinkedFiche> {
  return new Map(
    fiches
      .filter(({ type }) => type === wanted)
      .map(({ id, slug, name, kind }) => [id, { id, slug, name, kind }]),
  );
}

function picturesOf(
  event: LinkedEvent,
  known: ReadonlyMap<string, LinkedPicture>,
): Pick<EventLinks, 'pictureCount' | 'pictures'> {
  const shown = event.media
    .map((id) => known.get(id))
    .filter((picture) => picture?.kind === 'image')
    .filter((picture) => picture !== undefined)
    .sort((one, other) => rank(other) - rank(one));
  const pictures: EventLinks['pictures'] = {};
  for (const kind of PICTURE_KINDS) {
    const matching = shown.filter((picture) => shows(picture, kind));
    if (matching.length > 0) {
      // A photo of real life stays in the gallery of its event
      const best = matching.find(({ sensitive }) => !sensitive);
      pictures[kind] = best && kind !== 'irl' ? (best.thumb ?? best.src) : null;
    }
  }
  return { pictureCount: shown.length, pictures };
}

function shows(picture: LinkedPicture, kind: PictureKind): boolean {
  const has = (tag: MediaTag) => picture.tags.includes(tag);
  switch (kind) {
    case 'belle':
      return (
        picture.belle ||
        (picture.tagged && has('screenshot') && !has('annotation'))
      );
    case 'sunset':
      return has('sunset') || has('sunrise');
    default:
      return has(kind);
  }
}

/** The most beautiful first, then the captures of the game, and last what somebody has drawn on. */
function rank({ belle, tags }: LinkedPicture): number {
  return (
    (belle ? 4 : 0) +
    (tags.includes('screenshot') ? 2 : 0) -
    (tags.includes('annotation') ? 1 : 0)
  );
}
