import { PlaceSeason } from '../apis/archive-api';

const CREATIVE = '#b9a6ff';

/**
 * One colour per season, always the same one. A background, never the colour of a text:
 * only a dark text can be read on them.
 */
export const SEASON_COLORS: Record<PlaceSeason, string> = {
  kraftopia: '#da8a62',
  s1: '#dab962',
  s2: '#ccda62',
  pirate: '#9dda62',
  oubliee: '#6dda62',
  noel: '#62da86',
  litorona: '#62dab5',
  s4: '#62d0da',
  bettermc: '#62a1da',
  s5: '#8390e6',
  s6: '#9c84e6',
  s7: '#bd7ae2',
  s8: '#da62d4',
  ultime: '#da62a5',
  'crea-2019-2021': CREATIVE,
  'crea-2021-2023': CREATIVE,
  'crea-2023-2026': CREATIVE,
};
