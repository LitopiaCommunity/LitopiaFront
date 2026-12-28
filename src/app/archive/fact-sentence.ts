import {
  EventPage,
  GroupPage,
  PlacePage,
  PlaceNeighbour,
  PlayerPage,
  Season,
  SeasonPage,
  WorldPage,
} from '../apis/archive-api';
import { ficheDate, seasonPeriod } from './dates';
import { foundersOf } from './founders';
import {
  capitalized,
  counted,
  enumerate,
  formatNumber,
  quoted,
} from './french-text';
import {
  groupType,
  IN_DIMENSION,
  ofWorldOfLitopia,
  placeType,
  theWorld,
} from './labels';
import { namesOf, RefTable, refsOf, refTable } from './refs';
import { tellsWorld, worldName } from './trail';

/**
 * The first sentence of each fiche, made of the only facts that are known. It is what search
 * engines quote, and what tells almost empty fiches apart.
 */

const MAX_NAMES = 3;
/** In blocks: further than that, the distance is given. */
const NEARBY = 500;

export function seasonSentence(view: SeasonPage): string {
  const { season } = view;
  const counts = present([
    view.players.length > 0 && counted(view.players.length, 'joueur'),
    view.events.length > 0 && counted(view.events.length, 'événement'),
    view.placeCount > 0 && counted(view.placeCount, 'lieu', 'lieux'),
  ]);
  const start = sentence(`${seasonStart(season)} ${seasonPeriod(season)}`, [
    season.mcVersion && `en version ${season.mcVersion}`,
  ]);
  // Only what is still known: Kraftopia had more than the 2 players that have a fiche
  return counts.length > 0
    ? `${start} L’archive garde la trace de ${enumerate(counts)}.`
    : start;
}

/** « La saison 4 du serveur Minecraft Litopia s’est jouée », before its dates */
function seasonStart({ id, shortName, end }: Season): string {
  if (id === 'kraftopia') {
    return 'Kraftopia est le serveur Minecraft d’avant Litopia, joué';
  }
  const verb = end ? 's’est jouée' : 'se joue';
  return `${capitalized(theWorld(id, shortName))} du serveur Minecraft Litopia ${verb}`;
}

export function eventSentence(view: EventPage): string {
  const { event } = view;
  const refs = refTable(view.refs);
  const players = namesOf(event.players, refs);
  const [place] = refsOf(event.places, refs);
  return sentence(
    `${quoted(event.title)} est un événement ${ofWorldOfLitopia(event.season, worldName(event.season, refs))} (${ficheDate(event)})`,
    [
      players.length > 0 && `avec ${enumerate(players, MAX_NAMES)}`,
      place && `à ${quoted(place.name)}`,
    ],
  );
}

export function placeSentence(view: PlacePage): string {
  const { place } = view;
  const refs = refTable(view.refs);
  const type = placeType(place.type);
  const owners = namesOf(place.owners, refs);
  const built = type.feminine ? 'bâtie par' : 'bâti par';
  const parent = place.parent && refs.get(place.parent);
  const world = worldName(place.season, refs);
  const where = tellsWorld(place.name, world)
    ? 'de Litopia'
    : ofWorldOfLitopia(place.season, world);
  return sentence(`${place.name} est ${type.withArticle} ${where}`, [
    owners.length > 0 &&
      `${place.type === 'naturel' ? 'lié à' : built} ${enumerate(owners, MAX_NAMES)}`,
    parent && `à l’intérieur de ${quoted(parent.name)}`,
    place.coord &&
      `${IN_DIMENSION[place.coord.dimension]} en x ${place.coord.x}, z ${place.coord.z}`,
    neighbourhood(view.neighbours, refs),
  ]);
}

export function groupSentence(view: GroupPage): string {
  const { group } = view;
  const refs = refTable(view.refs);
  const type = groupType(group.type);
  const seasons = namesOf(group.seasons, refs);
  const founders = namesOf(foundersOf(group), refs);
  return sentence(`${group.name} est ${type.withArticle} de Litopia`, [
    founders.length > 0 &&
      `${type.feminine ? 'fondée' : 'fondé'} par ${enumerate(founders, MAX_NAMES)}`,
    seasons.length > 0 &&
      `${type.feminine ? 'active' : 'actif'} pendant ${counted(seasons.length, 'saison')} (${enumerate(seasons)})`,
    group.members.length > 0 &&
      `avec ${counted(group.members.length, 'membre')}`,
  ]);
}

/** Of the events, only their number: a page can do without all their titles. */
export type PlayerFacts = Omit<PlayerPage, 'events'> & {
  events: readonly unknown[];
};

/** Whether the sentence of a player says more than his name. */
export function hasPlayerFacts({
  player,
  events,
  built,
  groups,
}: PlayerFacts): boolean {
  return [player.seasons, events, built, groups].some(
    (known) => known.length > 0,
  );
}

export function playerSentence(view: PlayerFacts): string {
  const { player } = view;
  const refs = refTable(view.refs);
  const seasons = namesOf(player.seasons, refs);
  const groups = namesOf(view.groups, refs);
  return sentence(`${player.name} est un joueur de Litopia`, [
    seasons.length > 0 &&
      `avec ${counted(seasons.length, 'saison')} (${enumerate(seasons)})`,
    view.events.length > 0 && counted(view.events.length, 'événement'),
    view.built.length > 0 &&
      counted(view.built.length, 'lieu bâti', 'lieux bâtis'),
    groups.length > 0 &&
      `${groups.length === 1 ? 'dans le groupe' : 'dans les groupes'} ${enumerate(groups, MAX_NAMES)}`,
  ]);
}

export function worldSentence({ world, places }: WorldPage): string {
  const ofWorld = ofWorldOfLitopia(world.id, world.shortName);
  if (places.length === 0) {
    return `On ne connaît plus aucun lieu ${ofWorld}.`;
  }
  const facts = present([
    world.mcVersion && `Minecraft ${world.mcVersion}`,
    world.playerCount > 0 && counted(world.playerCount, 'joueur'),
  ]);
  const details = facts.length > 0 ? ` (${facts.join(', ')})` : '';
  return `Tous les lieux connus ${ofWorld}${details} : ${counted(places.length, 'fiche')}.`;
}

/** « près de « Camp de Sekori » », or the distance of the closest place if none is near. */
function neighbourhood(
  neighbours: readonly PlaceNeighbour[],
  refs: RefTable,
): string | null {
  const located = neighbours.filter(({ distance }) => distance !== null);
  const near = located.filter(({ distance }) => distance! <= NEARBY);
  if (near.length > 0) {
    const names = namesOf(
      near.slice(0, 2).map(({ place }) => place),
      refs,
    );
    return `près de ${names.map(quoted).join(' et de ')}`;
  }
  const [closest] = located;
  const ref = closest && refs.get(closest.place);
  return ref
    ? `à ${formatNumber(closest.distance!)} blocs de ${quoted(ref.name)}`
    : null;
}

function sentence(
  start: string,
  facts: readonly (string | false | null | undefined)[],
): string {
  return [start, ...present(facts)].join(', ') + '.';
}

function present(
  facts: readonly (string | false | null | undefined)[],
): string[] {
  return facts.filter((fact): fact is string => !!fact);
}
