import { PlaceType } from '../../apis/archive-api';

/** Twelve types would make twelve colours, that nobody could tell apart: they go by five. */
export type Family = 'homes' | 'trade' | 'works' | 'landmarks' | 'other';

export const FAMILIES: readonly { family: Family; label: string }[] = [
  { family: 'homes', label: 'Bases et villes' },
  { family: 'trade', label: 'Commerces' },
  { family: 'works', label: 'Fermes et machines' },
  { family: 'landmarks', label: 'Spawns et monuments' },
  { family: 'other', label: 'Nature et autres' },
];

const FAMILY_OF: Record<PlaceType, Family> = {
  base: 'homes',
  village: 'homes',
  ville: 'homes',
  shop: 'trade',
  'quartier-commercant': 'trade',
  ferme: 'works',
  infrastructure: 'works',
  spawn: 'landmarks',
  monument: 'landmarks',
  'lieu-event': 'landmarks',
  naturel: 'other',
  autre: 'other',
};

/** Null for a world, that has its own colour. */
export function familyOf(type: PlaceType | null): Family | null {
  return type && (FAMILY_OF[type] ?? 'other');
}
