import { FicheRef } from '../../../apis/archive-api';

/** Two rows of three. */
const MAX_PICTURES = 6;

/** The places of a player that are shown with their picture. */
export function picturedPlaces(built: readonly FicheRef[]): FicheRef[] {
  return built.filter(({ thumb }) => thumb).slice(0, MAX_PICTURES);
}
