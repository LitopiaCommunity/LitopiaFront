import { bareUuid, roleLabel } from '../../../utils/user-default';
import type { MemberCard } from '../member-cards';

/** By Minecraft account: a god can change his name, or lose his fiche. */
export const GOD_ACCOUNTS = {
  mrSolarius: '3f94e55aa73a4efcad66a5d17c6e5789',
  loffguerrier: 'c7387598366a4ad0b45a16ff8ad40fbd',
  kardi: 'bac30637fc6946c1a90c3d72003fb185',
  kirova51: '3d22cdc495534ec2bd742eb61f8a958d',
  mathemathique: '79ae3b88bf3e481984cef1c08ec70e30',
  jsepacoa: '7de7232788b64c7e9f36c35293c14a3f',
  mumix: '99be58a87a22424dbd4e4cf691b8cc89',
  dreidro: '0d3c0aa5cdef42fc8f1a64cdd692ac7c',
} as const;

/** The order of the row: the founder, the cofounder, then the others. */
const IN_OFFICE: readonly string[] = [
  GOD_ACCOUNTS.mrSolarius,
  GOD_ACCOUNTS.loffguerrier,
  GOD_ACCOUNTS.kardi,
  GOD_ACCOUNTS.kirova51,
  GOD_ACCOUNTS.mathemathique,
  GOD_ACCOUNTS.jsepacoa,
  GOD_ACCOUNTS.mumix,
];
/** They no longer run the server, whatever their role is now: they close the row. */
const FORMER: readonly string[] = [GOD_ACCOUNTS.dreidro];

/**
 * Those of the row, in its order; a new god stands between those we know and the former ones. Without
 * anyone in office, the site did not answer: the former gods do not stand there alone.
 */
export function godsAmong(cards: readonly MemberCard[]): MemberCard[] {
  if (!cards.some(isInOffice)) {
    return [];
  }
  return cards
    .filter((card) => isInOffice(card) || isFormer(card))
    .sort((a, b) => rankOf(a) - rankOf(b) || a.name.localeCompare(b.name));
}

/** What is written under his name. */
export function godTitle(card: MemberCard): string | null {
  return isInOffice(card) || !isFormer(card)
    ? roleLabel(card.role)
    : 'Ancien Litodieu';
}

function isInOffice({ role }: MemberCard): boolean {
  return role === 'unique-god' || role === 'litogod';
}

function isFormer(card: MemberCard): boolean {
  return FORMER.includes(accountOf(card));
}

function rankOf(card: MemberCard): number {
  const account = accountOf(card);
  const former = FORMER.indexOf(account);
  if (former >= 0) {
    return IN_OFFICE.length + 1 + former;
  }
  const known = IN_OFFICE.indexOf(account);
  return known >= 0 ? known : IN_OFFICE.length;
}

function accountOf({ mcUuid }: MemberCard): string {
  return bareUuid(mcUuid ?? '');
}
