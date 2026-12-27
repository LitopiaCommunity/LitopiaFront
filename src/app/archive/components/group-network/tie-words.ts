import { GroupRelationType } from '../../../apis/archive-api';
import { GroupTie } from '../../factions/factions-view';

interface TieWords {
  /** In the legend, and under the name of a neighbour. */
  name: string;
  /** Between the names of the two groups: « LICorp · filiale de · Royaume de la Montagne ». */
  between: string;
}

/** From the closest groups to the most hostile ones: the neighbours are in this order. */
export const TIE_WORDS: Record<GroupRelationType, TieWords> = {
  allie: { name: 'allié', between: 'allié de' },
  'membre-de': { name: 'membre', between: 'membre de' },
  filiale: { name: 'filiale', between: 'filiale de' },
  successeur: { name: 'succession', between: 'succède à' },
  scission: { name: 'scission', between: 'issu d’une scission de' },
  rival: { name: 'rival', between: 'rival de' },
  ennemi: { name: 'ennemi', between: 'ennemi de' },
};

const TIE_TYPES = Object.keys(TIE_WORDS) as GroupRelationType[];

/** A type added to the archive after the last generation of its client comes last, under its own name. */
export function tieRank(type: GroupRelationType): number {
  const rank = TIE_TYPES.indexOf(type);
  return rank < 0 ? TIE_TYPES.length : rank;
}

export function tieName(type: GroupRelationType): string {
  return TIE_WORDS[type]?.name ?? type;
}

/** What is written between the two names. When nobody knows which way it goes, the word says no more. */
export function tieVerb({ type, directed }: GroupTie): string {
  const goesBothWays =
    type === 'allie' || type === 'rival' || type === 'ennemi';
  return directed || goesBothWays
    ? (TIE_WORDS[type]?.between ?? type)
    : tieName(type);
}
