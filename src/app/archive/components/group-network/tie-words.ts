import { GroupRelationType, GroupTie } from '../../../apis/archive-api';

interface TieWords {
  /** In the legend. */
  name: string;
  /** What the one that the tie starts from is for the other: « LICorp, filiale ». By default, `name`. */
  from?: string;
  /** What the one that it goes to is for the first: « Royaume de la Montagne, maison mère ». */
  to?: string;
  /** Between the names of the two groups: « LICorp · filiale de · Royaume de la Montagne ». */
  between: string;
}

/** From the closest groups to the most hostile ones: the neighbours are in this order. */
export const TIE_WORDS: Record<GroupRelationType, TieWords> = {
  allie: { name: 'allié', between: 'allié de' },
  'membre-de': {
    name: 'membre',
    to: 'l’a pour membre',
    between: 'membre de',
  },
  filiale: { name: 'filiale', to: 'maison mère', between: 'filiale de' },
  successeur: {
    name: 'succession',
    from: 'successeur',
    to: 'prédécesseur',
    between: 'succède à',
  },
  scission: {
    name: 'scission',
    to: 'groupe d’origine',
    between: 'issu d’une scission de',
  },
  rival: { name: 'rival', between: 'rival de' },
  ennemi: { name: 'ennemi', between: 'ennemi de' },
};

/** The quarrels. */
export const HOSTILE: readonly GroupRelationType[] = ['rival', 'ennemi'];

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
export function tieVerb(tie: GroupTie): string {
  return tie.directed || goesBothWays(tie)
    ? (TIE_WORDS[tie.type]?.between ?? tie.type)
    : tieName(tie.type);
}

/** What one of the two groups is for the other: « filiale » on one side, « maison mère » on the other. */
export function tieRole(tie: GroupTie, group: string): string {
  const name = tieName(tie.type);
  if (goesBothWays(tie)) {
    return name;
  }
  if (!tie.directed) {
    return `lié (${name})`;
  }
  const words = TIE_WORDS[tie.type];
  return (tie.from === group ? words?.from : words?.to) ?? name;
}

function goesBothWays({ type }: GroupTie): boolean {
  return type === 'allie' || HOSTILE.includes(type);
}
