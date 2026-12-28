import { bareUuid } from '../../../utils/user-default';
import { GOD_ACCOUNTS } from '../../membres/gods/god-list';

/** After the gods, the twenty-two players with the most events and places in the archive, by Minecraft account. */
export const GIFTED_ACCOUNTS = {
  gingerSong: 'd6bab89c9f414145a576f9061cbdb4f8',
  miette2Pain: 'a2bb13911ad14c958b5f907418684dbe',
  ixil: 'c38bb9ba677f4988990f6295ef3fe797',
  willox79: '8cf362b5144d4007a76767325ffe7af5',
  luanyu: 'e2f2d26239a84281a33a52c41476a2b6',
  leChatonSousCoke: 'ff6016e61ceb4f99b437a55653b46c38',
  rehArk: 'e80bd04d302b4e2f8968e5b53b94c73c',
  // The account that has his name and his skin today: he played Season 4 with another one
  theRedstoneMaker: '6ea8ec6fd90e421f86db52fe86a5a04b',
  bidougame: '2bbb1db7beea478f831d43f61798b1cd',
  ialion: '1d46ef0529e147f0a3f3f59574b73096',
  ptitruc: '57cecfe689044c4e8beb609c316f588d',
  alfor: 'f1e5d84fe71b44e5a569ee58830d2b13',
  megaStunt: '03df3c19b9664f078209ce30176ec73d',
  skizuno: '811bd869b06d4fbaa61cbeb64097d9ed',
  xevilior: '0d851e3efff64c34a9b3ba0e22ea7552',
  barbanice: 'acbb4896cd29445586df2cee10ff16dd',
  eraHeathers: 'bec0164281ae4ff88c6be0c4b70a44ec',
  eadenn: '4591478d837a4c7388fa43bc62e0c5e1',
  rutabaga: 'f063339874c14cf8bbf384c4b922b302',
  tanyuom: 'ed524503e621432b89b7b490d992096e',
  donnla: 'cf88c3925dbb4548bd0228e786134063',
  shaevelgo: '30c27f1795744f0aa877a94e7988b3a3',
} as const;

const EVERYONE: ReadonlySet<string> = new Set([
  ...Object.values(GOD_ACCOUNTS),
  ...Object.values(GIFTED_ACCOUNTS),
]);

/** Whether he has a story to play on his page: see gifts.ts. */
export function isGifted(mcUuid: string | null): boolean {
  return EVERYONE.has(bareUuid(mcUuid ?? ''));
}
