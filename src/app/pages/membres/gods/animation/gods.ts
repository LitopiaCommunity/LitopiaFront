import { bareUuid } from '../../../../utils/user-default';
import { GOD_ACCOUNTS } from '../god-list';
import { APRIL_FOOL } from './animations/april-fool';
import { CAPTAIN } from './animations/captain';
import { DISCO } from './animations/disco';
import { FORTUNE_TELLING } from './animations/fortune-telling';
import { FROG_LAMPS } from './animations/frog-lamps';
import { GREETING } from './animations/greeting';
import { ICE_CUBES } from './animations/ice-cubes';
import { JUDGE } from './animations/judge';
import { MOUNTAIN } from './animations/mountain';
import { God } from './god-animation';

const GODS: Readonly<Record<string, God>> = {
  [GOD_ACCOUNTS.mrSolarius]: { animation: ICE_CUBES, aura: 'snow' },
  [GOD_ACCOUNTS.loffguerrier]: { animation: JUDGE, aura: 'glint' },
  [GOD_ACCOUNTS.kardi]: { animation: FORTUNE_TELLING, aura: 'rune' },
  [GOD_ACCOUNTS.kirova51]: { animation: MOUNTAIN, aura: 'snow' },
  [GOD_ACCOUNTS.mathemathique]: { animation: DISCO, aura: 'note' },
  [GOD_ACCOUNTS.jsepacoa]: { animation: FROG_LAMPS, aura: 'firefly' },
  [GOD_ACCOUNTS.mumix]: { animation: APRIL_FOOL, aura: 'glint' },
  [GOD_ACCOUNTS.dreidro]: { animation: CAPTAIN, aura: 'cloud' },
};

const NEW_GOD: God = { animation: GREETING, aura: 'glint' };

export function godOf(mcUuid: string): God {
  return GODS[bareUuid(mcUuid)] ?? NEW_GOD;
}
