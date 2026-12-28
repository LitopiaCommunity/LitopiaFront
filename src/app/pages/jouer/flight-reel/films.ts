import { findCourse } from '../courses';
import { findElytraWorld } from '../../../elytra/elytra-worlds';

/** A flight of the autopilot of the game, taken in the game itself. */
export interface Film {
  /** Its course too. */
  id: string;
  /** What one flies over. */
  place: string;
  world: string;
  source: string;
  /** Its first picture. */
  picture: string;
}

const FLIGHTS = [
  { id: 's4-chomagetopia', place: 'Chômagetopia' },
  { id: 's4-dragon', place: 'La Montagne' },
  { id: 's8-cerisiers', place: 'Les cerisiers' },
  { id: 's4-nether', place: 'Le Nether' },
  { id: 'crea-2019-2021-geants', place: 'La ville des géants' },
];

export const FILMS: readonly Film[] = FLIGHTS.map(({ id, place }) => ({
  id,
  place,
  world: findElytraWorld(findCourse(id)?.world ?? null)?.name ?? '',
  source: `/assets/elytra/films/${id}.mp4`,
  picture: `/assets/elytra/films/${id}.webp`,
}));
