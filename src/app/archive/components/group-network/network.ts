import {
  EventCard,
  GroupRelationType,
  PlaceSeason,
} from '../../../apis/archive-api';
import { GroupTie, NamedGroup } from '../../factions/factions-view';
import { shortGroupName } from '../../factions/group-names';
import { enumerate } from '../../french-text';
import { groupType } from '../../labels';
import { SeasonCard } from '../../season-cards.service';
import { TypeChoice } from '../type-filter/type-filter.component';
import { tieName, tieRank, tieVerb } from './tie-words';

/** All the groups that are linked to another one, and their ties. */
export interface WholeNetwork {
  groups: readonly NamedGroup[];
  ties: readonly GroupTie[];
}

/** A group of the drawing. */
export interface NetworkGroup {
  group: NamedGroup;
  name: string;
  /** Under its name: what it is for the group in the middle, or its type. */
  detail: string;
  /** The events it shares with the group in the middle, the most important first. */
  events: EventCard[];
}

/** A tie as a sentence: « LICorp · rival de · Union Litopiste ». */
export interface TieSentence {
  tie: GroupTie;
  /** With the short names. */
  from: NamedGroup;
  to: NamedGroup;
  verb: string;
  /** « S5 et Ultime » */
  seasons: string;
}

/** With only what is told of this season. */
export function tiesOfSeason(
  ties: readonly GroupTie[],
  season: PlaceSeason | null,
): GroupTie[] {
  return season
    ? ties
        .filter(({ seasons }) => seasons.includes(season))
        .map((tie) => ({
          ...tie,
          notes: tie.notes.filter(({ seasons }) => seasons.includes(season)),
        }))
    : [...ties];
}

/** The group in the middle, then those that are linked to it, the closest first. */
export function neighbourhood(
  centre: string,
  { groups, ties }: WholeNetwork,
  events: readonly EventCard[],
  season: PlaceSeason | null,
): NetworkGroup[] {
  const middle = groups.find(({ id }) => id === centre);
  if (!middle) {
    return [];
  }
  const cards = new Map(events.map((event) => [event.id, event]));
  const neighbours = groups
    .map((group) => ({
      group,
      types: typesBetween(centre, group.id, ties),
      shared: new Set(
        ties
          .filter((tie) => touches(tie, centre) && touches(tie, group.id))
          .flatMap((tie) => tie.events),
      ),
    }))
    .filter(({ group, types }) => group.id !== centre && types.length > 0)
    .sort(
      (a, b) =>
        tieRank(a.types[0]) - tieRank(b.types[0]) ||
        a.group.name.localeCompare(b.group.name, 'fr'),
    )
    .map(({ group, types, shared }) => ({
      group,
      name: drawnName(group),
      detail: types.map(tieName).join(', '),
      events: [...shared]
        .map((id) => cards.get(id))
        .filter((event) => event !== undefined)
        .filter((event) => !season || event.season === season),
    }));
  return [{ ...named(middle), events: [] }, ...neighbours];
}

/** Every group that is linked to another one, and the one in the middle of the page. */
export function linkedGroups(
  centre: string | null,
  { groups, ties }: WholeNetwork,
): NetworkGroup[] {
  const linked = new Set(ties.flatMap(({ from, to }) => [from, to]));
  return groups
    .filter(({ id }) => linked.has(id) || id === centre)
    .map((group) => ({ ...named(group), events: [] }));
}

function named(group: NamedGroup) {
  return {
    group,
    name: drawnName(group),
    detail: groupType(group.type).label,
  };
}

/** With the places where it can be cut: « Litopia|Community », but never before « © ». */
function drawnName({ name }: NamedGroup): string {
  return shortGroupName(name)
    .replace(/ (?=[©™])/g, '\u00a0')
    .replace(/(?<=\p{Ll}{3})(?=\p{Lu}\p{Ll})/gu, '\u200b');
}

function typesBetween(
  one: string,
  other: string,
  ties: readonly GroupTie[],
): GroupRelationType[] {
  const types = ties
    .filter((tie) => touches(tie, one) && touches(tie, other))
    .map(({ type }) => type);
  return [...new Set(types)].sort((a, b) => tieRank(a) - tieRank(b));
}

export function touches({ from, to }: GroupTie, group: string): boolean {
  return from === group || to === group;
}

/** The ties whose two groups are drawn. */
export function tiesBetween(
  groups: readonly NetworkGroup[],
  ties: readonly GroupTie[],
): GroupTie[] {
  const drawn = new Set(groups.map(({ group }) => group.id));
  return ties.filter(({ from, to }) => drawn.has(from) && drawn.has(to));
}

/** As sentences, the closest ties first. */
export function tieSentences(
  ties: readonly GroupTie[],
  groups: readonly NetworkGroup[],
  seasons: readonly SeasonCard[],
): TieSentence[] {
  const table = new Map(
    groups.map(({ group }) => [
      group.id,
      { ...group, name: shortGroupName(group.name) },
    ]),
  );
  return [...ties]
    .sort((a, b) => tieRank(a.type) - tieRank(b.type))
    .flatMap((tie) => {
      const from = table.get(tie.from);
      const to = table.get(tie.to);
      const names = seasons
        .filter(({ id }) => tie.seasons.includes(id))
        .map(({ label }) => label);
      return from && to
        ? [{ tie, from, to, verb: tieVerb(tie), seasons: enumerate(names) }]
        : [];
    });
}

/** How many groups these ties link, without the one in the middle. */
export function linkedCount(
  ties: readonly GroupTie[],
  centre: string | null,
): number {
  const linked = new Set(ties.flatMap(({ from, to }) => [from, to]));
  return centre && linked.has(centre) ? linked.size - 1 : linked.size;
}

/** The seasons when there were ties, with the number of groups. Empty when there is nothing to choose. */
export function tieSeasons(
  ties: readonly GroupTie[],
  seasons: readonly SeasonCard[],
  centre: string | null,
): TypeChoice<PlaceSeason>[] {
  const choices = seasons
    .map(({ id, label }) => ({
      type: id,
      label,
      count: linkedCount(tiesOfSeason(ties, id), centre),
    }))
    .filter(({ count }) => count > 0);
  return choices.length > 1 ? choices : [];
}
