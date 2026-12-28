import { PlaceSeason, WorldCard } from '../../../apis/archive-api';
import { shortLabel } from '../../../archive/season-cards.service';
import { isBeingPlayed } from '../atlas-summary';

/** A world, in the bar where the visitor picks one. */
export interface WorldSlot {
  id: PlaceSeason;
  name: string;
  /** Under its picture, in a few letters. */
  label: string;
  thumb: string | null;
  /** `lost`: nobody has its map any more. `live`: its players are still in it. */
  state: 'mapped' | 'lost' | 'live';
}

/** The seasons in their order, then the creative servers. */
export function worldSlots(worlds: readonly WorldCard[]): WorldSlot[] {
  return [...worlds]
    .sort(
      (a, b) =>
        Number(a.type !== 'season') - Number(b.type !== 'season') ||
        a.order - b.order,
    )
    .map((world) => ({
      id: world.id as PlaceSeason,
      name: world.shortName,
      label: slotLabel(world.shortName),
      thumb: world.image?.thumb ?? null,
      state: world.map ? 'mapped' : isBeingPlayed(world) ? 'live' : 'lost',
    }));
}

/** « S4 », « Noël », « Créa 19 » */
function slotLabel(name: string): string {
  return shortLabel(name).replace(/^Créatif \d\d(\d\d)-\d{4}$/, 'Créa $1');
}
