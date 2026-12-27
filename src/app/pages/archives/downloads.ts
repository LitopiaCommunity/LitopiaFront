import { PlaceSeason } from '../../apis/archive-api';

/** The file of a world. Its picture, its dates and its version come from the archive. */
export interface Download {
  id: PlaceSeason;
  /** For the days when the archive does not answer. */
  name: string;
  /** « 16,6 Go »; null when nobody has the world any more. */
  size: string | null;
  /** Null: lost, or not online yet if its size is known. */
  url: string | null;
}

const CLOUD = 'https://cloud.louisvolat.fr/index.php/s/';

/** The latest one first. */
export const DOWNLOADS: readonly Download[] = [
  {
    id: 's8',
    name: 'Litopia Saison 8',
    size: '9,8 Go',
    url: CLOUD + 'kK6awi7dAHdPS3L',
  },
  { id: 's7', name: 'Litopia Saison 7', size: '8,1 Go', url: null },
  {
    id: 's6',
    name: 'Litopia Saison 6',
    size: '196,1 Go',
    url: CLOUD + 'kTRGkgY4wpoPSiz',
  },
  { id: 's5', name: 'Litopia Saison 5', size: null, url: null },
  {
    id: 'bettermc',
    name: 'Saison Better Minecraft',
    size: '3,9 Go',
    // The file is called LitopiaS5.zip, but it does hold the world of Better Minecraft
    url: CLOUD + 'Mg8YBg3yTXHtX6q',
  },
  {
    id: 's4',
    name: 'Litopia Saison 4',
    size: '16,6 Go',
    url: CLOUD + 'zjp75wjYHCmkXKY',
  },
  {
    id: 'litorona',
    name: 'Saison LitoronaVirus',
    size: '3,0 Go',
    url: CLOUD + 'QJ9q6gdr47emM33',
  },
  { id: 'noel', name: 'Saison de Noël', size: null, url: null },
  { id: 'oubliee', name: 'Saison Oubliée', size: null, url: null },
  {
    id: 'pirate',
    name: 'Litopia Saison Pirate',
    size: '5,4 Go',
    url: CLOUD + '2jSdma3PZbegBTm',
  },
  {
    id: 's2',
    name: 'Litopia Saison 2',
    size: '3,0 Go',
    url: CLOUD + 'jo3KXBisaRpsxRb',
  },
  { id: 's1', name: 'Litopia Saison 1', size: null, url: null },
  { id: 'kraftopia', name: 'Kraftopia', size: null, url: null },
  {
    id: 'crea-2023-2026',
    name: 'Litopia Créatif 2023-2026',
    size: '228 Mo',
    url: CLOUD + 'nReeWFy9Jf4nwce',
  },
  {
    id: 'crea-2021-2023',
    name: 'Litopia Créatif 2021-2023',
    size: '1,1 Go',
    url: CLOUD + 'X2opLCe8o9RtbQR',
  },
  {
    id: 'crea-2019-2021',
    name: 'Litopia Créatif 2019-2021',
    size: '526 Mo',
    url: CLOUD + 'mf54xB8cDkPaoCi',
  },
];

export function isCreative({ id }: Download): boolean {
  return id.startsWith('crea-');
}
