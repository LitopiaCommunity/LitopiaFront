import { bareUuid } from '../../../../utils/user-default';
import { APRIL_FOOL } from './animations/april-fool';
import { DISCO } from './animations/disco';
import { FORTUNE_TELLING } from './animations/fortune-telling';
import { FROG_LAMPS } from './animations/frog-lamps';
import { GREETING } from './animations/greeting';
import { ICE_CUBES } from './animations/ice-cubes';
import { JUDGE } from './animations/judge';
import { MOUNTAIN } from './animations/mountain';
import { God } from './god-animation';

/** By Minecraft account: a god can change his name, or lose his fiche. */
const GODS: Readonly<Record<string, God>> = {
  // MrSolarius
  '3f94e55aa73a4efcad66a5d17c6e5789': { animation: ICE_CUBES, aura: 'flake' },
  // loffguerrier
  c7387598366a4ad0b45a16ff8ad40fbd: { animation: JUDGE, aura: 'glint' },
  // Jsepacoa
  '7de7232788b64c7e9f36c35293c14a3f': {
    animation: FROG_LAMPS,
    aura: 'firefly',
  },
  // Kardi_
  bac30637fc6946c1a90c3d72003fb185: {
    animation: FORTUNE_TELLING,
    aura: 'rune',
  },
  // Kirova51
  '3d22cdc495534ec2bd742eb61f8a958d': { animation: MOUNTAIN, aura: 'flake' },
  // mathemathique
  '79ae3b88bf3e481984cef1c08ec70e30': { animation: DISCO, aura: 'note' },
  // mumix_
  '99be58a87a22424dbd4e4cf691b8cc89': { animation: APRIL_FOOL, aura: 'glint' },
};

const NEW_GOD: God = { animation: GREETING, aura: 'glint' };

export function godOf(mcUuid: string): God {
  return GODS[bareUuid(mcUuid)] ?? NEW_GOD;
}
