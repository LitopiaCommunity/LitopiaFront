/** A world where one flies: it still exists, and the game has courses in it. */
export interface ElytraWorld {
  /** The one of the archive, and of the game. */
  id: string;
  name: string;
  years: string;
  dimensions: readonly ElytraDimension[];
}

export type ElytraDimension = 'overworld' | 'nether' | 'end' | 'aether';

/** In the order of the years, then the creative servers (packages/shared/src/seasons.ts in the game). */
export const ELYTRA_WORLDS: readonly ElytraWorld[] = [
  world('s2', 'Saison 2', '2017', 'overworld', 'nether'),
  world('pirate', 'Saison Pirate', '2018', 'overworld', 'nether'),
  world('s4', 'Saison 4', '2020', 'overworld', 'nether', 'end'),
  world('bettermc', 'Better MC', '2021', 'overworld', 'end', 'aether'),
  world('s6', 'Saison 6', '2022', 'overworld', 'nether'),
  world('s7', 'Saison 7', '2023', 'overworld'),
  world('s8', 'Saison 8', '2024', 'overworld', 'nether', 'end'),
  world('crea-2019-2021', 'Créatif 2019', '2019 – 2021', 'overworld'),
  world('crea-2021-2023', 'Créatif 2021', '2021 – 2023', 'overworld'),
  world('crea-2023-2026', 'Créatif 2023', '2023 – 2026', 'overworld'),
];

export function findElytraWorld(id: string | null): ElytraWorld | undefined {
  return ELYTRA_WORLDS.find((found) => found.id === id);
}

function world(
  id: string,
  name: string,
  years: string,
  ...dimensions: ElytraDimension[]
): ElytraWorld {
  return { id, name, years, dimensions };
}
