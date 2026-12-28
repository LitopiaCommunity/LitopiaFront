import {
  EventFigure,
  EventPage,
  FicheRef,
  GroupPage,
  Media,
  PlacePage,
  PlayerPage,
  SeasonMap,
  SeasonPage,
} from '../../../apis/archive-api';
import { galleryMedia } from '../../../archive/components/gallery/gallery.component';
import { tieRole } from '../../../archive/components/group-network/tie-words';
import { Fact } from '../../../archive/components/infobox/infobox.component';
import { relationsOf } from '../../../archive/components/relation-star/relations';
import { formatDate } from '../../../archive/dates';
import { capitalized, counted } from '../../../archive/french-text';
import {
  groupType,
  PLACE_VERSION_STATES,
  placeType,
  PLAYER_TIES,
} from '../../../archive/labels';
import {
  picturedFirst,
  refsOf,
  RefTable,
  refTable,
} from '../../../archive/refs';
import {
  otherPlayersOf,
  playersOf,
  recordsOf,
} from '../../evenement/event-view';
import { memberCards } from '../../groupe/group-members/group-members';
import { printed } from '../../groupe/group-text';
import { coordinateFacts } from '../../lieu/coordinate-facts';
import { playerGroups } from '../../membre/memberships';

/** A fiche of a list, with what it is for the one that is open. */
export interface LinkedItem {
  fiche: FicheRef;
  detail: string | null;
}

export interface LinkedList {
  /** The icon of its title. */
  icon: 'players' | 'groups' | 'places' | 'thread';
  title: string;
  items: LinkedItem[];
  /** Those that have no fiche. */
  others: string[];
}

/** What the view of a fiche adds to the timeline: the same shape for all the types. */
export interface SheetDetails {
  refs: RefTable;
  isSensitive: boolean;
  summary: string | null;
  /** How the site presented the season in its time. */
  quote: string | null;
  doctrine: string | null;
  facts: Fact[];
  map: { map: SeasonMap; mcVersion: string | null } | null;
  storyTitle: string;
  story: string | null;
  /** What the logs and the database say. */
  records: EventFigure[];
  /** The ids of the events that the archive chose for a season. */
  highlights: string[];
  lists: LinkedList[];
  media: Media[];
  mediaCount: number;
  /** The ids of the events on the same subject. */
  subjects: string[];
  /** A group: the steps of its life that are not events. */
  steps: { title: string; date: string; text: string }[];
}

const NOTHING = {
  isSensitive: false,
  summary: null,
  quote: null,
  doctrine: null,
  facts: [],
  map: null,
  storyTitle: 'Son récit',
  story: null,
  records: [],
  highlights: [],
  subjects: [],
  steps: [],
} satisfies Partial<SheetDetails>;

export function eventDetails(view: EventPage): SheetDetails {
  const { event } = view;
  const refs = refTable(view.refs);
  return {
    ...NOTHING,
    refs,
    isSensitive: !!event.sensitive,
    // Without a story, the summary above says it all
    story: event.story,
    records: recordsOf(event),
    lists: known(
      list(
        'players',
        'Joueurs',
        playersOf(view, refs).map(({ player, group }) => ({
          fiche: player,
          detail: group && group.name,
        })),
        otherPlayersOf(event),
      ),
      list('groups', 'Groupes', groupItems(event.groups, refs)),
      list('places', 'Lieux', placeItems(event.places, refs)),
      citedIn(view.citedBy, refs),
    ),
    ...picturesOf(view.media),
    subjects: [
      ...new Set([
        ...(event.detailOf ? [event.detailOf] : []),
        ...event.details,
        ...event.related,
      ]),
    ],
  };
}

export function seasonDetails(view: SeasonPage): SheetDetails {
  const { season } = view;
  const refs = refTable(view.refs);
  const { world, observed } = season;
  const spawn = world?.spawnPlace;
  return {
    ...NOTHING,
    refs,
    summary: season.summary,
    quote: season.description || null,
    facts: [
      { label: 'Sur Discord', text: observed && lived(observed) },
      { label: 'Spawn', fiches: spawn ? refsOf([spawn], refs) : [] },
      { label: 'Graine', text: world?.seed, copy: world?.seed },
    ],
    map: season.map && { map: season.map, mcVersion: season.mcVersion },
    storyTitle: 'Le récit de la saison',
    story: season.story,
    highlights: season.highlights,
    lists: known(
      list('players', 'Ils y étaient', plain(refsOf(view.players, refs))),
      list('groups', 'Groupes', groupItems(view.groups, refs)),
      list('places', 'Lieux', placeItems(view.mainPlaces, refs)),
      citedIn(view.citedBy, refs),
    ),
    ...picturesOf(view.media),
    mediaCount: view.mediaCount,
  };
}

export function groupDetails(view: GroupPage): SheetDetails {
  const { group } = view;
  const refs = refTable(view.refs);
  return {
    ...NOTHING,
    refs,
    isSensitive: !!group.sensitive,
    summary: group.summary,
    doctrine: group.doctrine && printed(group.doctrine),
    facts: [
      {
        label: group.seasons.length > 1 ? 'Saisons' : 'Saison',
        fiches: refsOf(group.seasons, refs),
      },
    ],
    storyTitle: 'Son histoire',
    story: group.description,
    lists: known(
      list(
        'players',
        'Membres',
        memberCards(group, refs).map(({ player, detail }) => ({
          fiche: player,
          detail,
        })),
      ),
      list('groups', 'Ses relations', tiedGroups(view, refs)),
      list('places', 'Lieux', placeItems(group.places, refs)),
      citedIn(view.citedBy, refs),
    ),
    ...picturesOf(view.media),
    // The others are events: the timeline has them
    steps: group.timeline
      .filter(({ event }) => !event)
      .map(({ title, text, date, precision, season }) => ({
        title: printed(title),
        text: printed(text),
        date: date
          ? formatDate(date, precision)
          : (refs.get(season)?.name ?? ''),
      })),
  };
}

export function playerDetails(view: PlayerPage): SheetDetails {
  const { player } = view;
  const refs = refTable(view.refs);
  const relations = relationsOf(view, refs);
  return {
    ...NOTHING,
    refs,
    summary: player.summary,
    storyTitle: 'Présentation',
    story: player.presentation,
    lists: known(
      list(
        'groups',
        'Groupes',
        playerGroups(view.groups, player.memberships, refs).map(
          ({ group, parts }) => ({
            fiche: group,
            detail:
              capitalized(parts.find(({ role }) => role)?.role ?? '') ||
              groupType(group.kind).label,
          }),
        ),
      ),
      list('players', 'Ses relations', [
        ...(relations?.people ?? []).map((one) => ({
          fiche: one.player,
          detail: PLAYER_TIES[one.type],
        })),
        ...(relations?.companions ?? []).map((one) => ({
          fiche: one.player,
          detail: `${counted(one.events, 'événement')} ensemble`,
        })),
      ]),
      list('places', 'Ses constructions', placeItems(view.built, refs)),
      list('places', 'Il y a vécu ou aidé', placeItems(view.lived, refs)),
      list('places', 'En créatif', placeItems(view.creative, refs)),
      citedIn(view.citedBy, refs),
    ),
    ...picturesOf(view.media),
    mediaCount: view.mediaCount,
  };
}

export function placeDetails(view: PlacePage): SheetDetails {
  const { place } = view;
  const refs = refTable(view.refs);
  return {
    ...NOTHING,
    refs,
    isSensitive: !!place.sensitive,
    facts: [
      { label: 'Monde', fiches: refsOf([place.season], refs) },
      ...coordinateFacts(place.coord),
      {
        label: 'Situé dans',
        fiches: place.parent ? refsOf([place.parent], refs) : [],
      },
    ],
    storyTitle: 'Description',
    story: place.description,
    lists: known(
      list('players', 'Bâtisseurs', plain(refsOf(place.owners, refs))),
      list(
        'players',
        'Habitants et contributeurs',
        plain(refsOf(place.contributors, refs)),
      ),
      list('groups', 'Groupes', groupItems(place.groups, refs)),
      list('places', 'À l’intérieur', placeItems(view.children, refs)),
      list(
        'places',
        'Ses autres versions',
        place.versions.flatMap(({ place: id, state }) =>
          refsOf([id], refs).map((fiche) => ({
            fiche,
            detail:
              [fiche.seasonName, state && PLACE_VERSION_STATES[state]]
                .filter(Boolean)
                .join(' · ') || null,
          })),
        ),
      ),
      citedIn(view.citedBy, refs),
    ),
    ...picturesOf(view.media),
  };
}

/** Each group once, even if it was an ally before it was a rival. */
function tiedGroups({ group, ties }: GroupPage, refs: RefTable): LinkedItem[] {
  const roles = new Map<string, string[]>();
  for (const tie of ties) {
    const other = tie.from === group.id ? tie.to : tie.from;
    roles.set(other, [...(roles.get(other) ?? []), tieRole(tie, other)]);
  }
  return refsOf([...roles.keys()], refs).map((fiche) => ({
    fiche,
    detail: capitalized([...new Set(roles.get(fiche.id))].join(', ')),
  }));
}

function list(
  icon: LinkedList['icon'],
  title: string,
  items: LinkedItem[],
  others: string[] = [],
): LinkedList {
  return { icon, title, items, others };
}

function known(...lists: LinkedList[]): LinkedList[] {
  return lists.filter(({ items, others }) => items.length + others.length > 0);
}

function plain(fiches: readonly FicheRef[]): LinkedItem[] {
  return fiches.map((fiche) => ({ fiche, detail: null }));
}

function groupItems(ids: readonly string[], refs: RefTable): LinkedItem[] {
  return refsOf(ids, refs).map((fiche) => ({
    fiche,
    detail: groupType(fiche.kind).label,
  }));
}

function placeItems(ids: readonly string[], refs: RefTable): LinkedItem[] {
  return picturedFirst(refsOf(ids, refs)).map((fiche) => ({
    fiche,
    detail: placeType(fiche.kind).label,
  }));
}

function citedIn(ids: readonly string[], refs: RefTable): LinkedList {
  return list('thread', 'Cité dans', plain(refsOf(ids, refs)));
}

function picturesOf(media: readonly Media[]) {
  const shown = galleryMedia(media);
  return { media: shown, mediaCount: shown.length };
}

/** « 27 juin 2020 → 10 juillet 2021 »: when the messages of the players start and stop. */
function lived({ start, end }: { start: string | null; end: string | null }) {
  const [from, to] = [start, end].map(
    (date) => date && formatDate(date, 'day'),
  );
  return from ? `${from} → ${to ?? 'en cours'}` : null;
}
