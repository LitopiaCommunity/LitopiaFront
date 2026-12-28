import { PlayerLinkType, SeasonId } from '../../apis/archive-api';
import {
  Tie,
  TIE_TYPES,
} from '../../archive/components/relation-star/relations';
import { simplified } from '../../archive/french-text';
import { Network, NetworkPlayer, NetworkTie, Someone } from './network-view';

/** What the visitor puts forward. Null: all of them. */
export interface NetworkChoice {
  type: PlayerLinkType | null;
  season: SeasonId | null;
  /** By its id. */
  group: string | null;
}

export const EVERYTHING: NetworkChoice = {
  type: null,
  season: null,
  group: null,
};

/** Someone that a player is linked to, and by what. */
export interface Neighbour {
  rank: number;
  ties: readonly NetworkTie[];
  /** Of the strongest tie. */
  type: PlayerLinkType;
}

/** Of a group, in the chosen season or in any of them. */
export function isMember(
  { groupBySeason }: NetworkPlayer,
  { group, season }: NetworkChoice,
): boolean {
  return (
    group !== null &&
    (season
      ? groupBySeason[season] === group
      : Object.values(groupBySeason).includes(group))
  );
}

/** The ties that the choice keeps. For a group: all those of its members, with anybody. */
export function chosenTies(
  { players, ties }: Network,
  choice: NetworkChoice,
): NetworkTie[] {
  return ties.filter(
    ({ type, seasons, from, to }) =>
      (!choice.type || type === choice.type) &&
      (!choice.season || seasons.includes(choice.season)) &&
      (!choice.group ||
        isMember(players[from], choice) ||
        isMember(players[to], choice)),
  );
}

/** How many ties each type would keep, with the other choices as they are. */
export function typeCounts(network: Network, choice: NetworkChoice) {
  const ties = chosenTies(network, { ...choice, type: null });
  const known = new Set(network.ties.map(({ type }) => type));
  return TIE_TYPES.filter((type) => known.has(type)).map((type) => ({
    type,
    count: ties.filter((tie) => tie.type === type).length,
  }));
}

/** The same for a season. */
export function seasonCount(
  network: Network,
  choice: NetworkChoice,
  season: SeasonId,
): number {
  return chosenTies(network, { ...choice, season }).length;
}

/** Those that these ties link to a player: the ones with the most ties and events in common first. */
export function neighboursOf(
  rank: number,
  ties: readonly NetworkTie[],
): Neighbour[] {
  const byRank = new Map<number, NetworkTie[]>();
  for (const tie of ties) {
    if (tie.from === rank || tie.to === rank) {
      const other = tie.from === rank ? tie.to : tie.from;
      byRank.set(other, [...(byRank.get(other) ?? []), tie]);
    }
  }
  return [...byRank]
    .map(([other, shared]) => {
      const sorted = shared.sort(
        (a, b) => TIE_TYPES.indexOf(a.type) - TIE_TYPES.indexOf(b.type),
      );
      return { rank: other, ties: sorted, type: sorted[0].type };
    })
    .sort(
      (a, b) =>
        b.ties[0].events - a.ties[0].events ||
        b.ties.length - a.ties.length ||
        a.rank - b.rank,
    );
}

/** For `app-tie-notes`: what the fiche of `rank` would say, one line by note. */
export function toldTies(
  { players, seasonNames }: Network,
  rank: number,
  ties: readonly NetworkTie[],
): Tie[] {
  return ties.flatMap(({ type, seasons, confidence, notes }) => {
    const told =
      notes.length > 0 ? notes : [{ text: null, seasons, teller: null }];
    return told.map(({ text, seasons: ofNote, teller }) => {
      const lived = ofNote.length > 0 ? ofNote : seasons;
      return {
        type,
        seasonIds: lived,
        seasonNames: lived.map((id) => seasonNames[id] ?? id),
        note: text,
        confidence,
        toldBy:
          teller !== null && teller !== rank ? players[teller].name : null,
      };
    });
  });
}

/** Those whose name starts with what is typed, then those that hold it. */
export function searched<Found extends Someone>(
  players: readonly Found[],
  text: string,
  max: number,
): Found[] {
  const typed = simplified(text);
  if (!typed) {
    return [];
  }
  const placeOf = ({ name }: Someone) =>
    // « _Alexiis_ » is found by « alexiis »
    simplified(name).replace(/^_+/, '').indexOf(typed);
  return players
    .filter((player) => placeOf(player) >= 0)
    .sort((a, b) => Math.sign(placeOf(a)) - Math.sign(placeOf(b)))
    .slice(0, max);
}
