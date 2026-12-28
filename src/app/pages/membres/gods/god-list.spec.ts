import { MemberCard } from '../member-cards';
import { GOD_ACCOUNTS, godsAmong, godTitle } from './god-list';

const card = (
  name: string,
  mcUuid: string | null,
  role: MemberCard['role'] = 'litogod',
): MemberCard => ({
  name,
  path: null,
  mcUuid,
  role,
  group: null,
  seasons: [],
  acceptedAt: null,
  lastActivity: null,
  otherName: null,
});
const namesOf = (cards: readonly MemberCard[]) => cards.map(({ name }) => name);

const DREIDRO = card(
  'Dreidro',
  // As LitopiaBack writes it
  '0d3c0aa5-cdef-42fc-8f1a-64cdd692ac7c',
  'inactive-litopien',
);
/** In the order of nothing. */
const CARDS = [
  DREIDRO,
  card('mumix_', GOD_ACCOUNTS.mumix),
  card('Jsepacoa', GOD_ACCOUNTS.jsepacoa),
  card('someone', 'aa', 'litopien'),
  card('Kirova51', GOD_ACCOUNTS.kirova51),
  card('loffguerrier', GOD_ACCOUNTS.loffguerrier, 'unique-god'),
  card('Kardi_', GOD_ACCOUNTS.kardi),
  card('mathemathique', GOD_ACCOUNTS.mathemathique),
  card('MrSolarius', GOD_ACCOUNTS.mrSolarius, 'unique-god'),
];
const IN_ORDER = [
  'MrSolarius',
  'loffguerrier',
  'Kardi_',
  'Kirova51',
  'mathemathique',
  'Jsepacoa',
  'mumix_',
  'Dreidro',
];

describe('godsAmong', () => {
  it('range les dieux dans l’ordre voulu, l’ancien à la fin', () => {
    expect(namesOf(godsAmong(CARDS))).toEqual(IN_ORDER);
  });

  it('place un nouveau dieu après les actifs, avant l’ancien', () => {
    const cards = [card('Zeus', 'cc'), ...CARDS, card('Hermes', null)];
    expect(namesOf(godsAmong(cards))).toEqual([
      ...IN_ORDER.slice(0, -1),
      'Hermes',
      'Zeus',
      'Dreidro',
    ]);
  });

  it('ne laisse pas l’ancien seul quand le site ne répond pas', () => {
    expect(godsAmong([{ ...DREIDRO, role: null }])).toEqual([]);
  });
});

describe('godTitle', () => {
  it('dit le rôle de chacun, et celui que l’ancien avait', () => {
    expect(godTitle(card('a', 'aa', 'unique-god'))).toBe('Dieu unique');
    expect(godTitle(card('b', 'bb'))).toBe('Litodieu');
    expect(godTitle(DREIDRO)).toBe('Ancien Litodieu');
    expect(godTitle({ ...DREIDRO, role: null })).toBe('Ancien Litodieu');
    expect(godTitle({ ...DREIDRO, role: 'litogod' })).toBe('Litodieu');
  });
});
