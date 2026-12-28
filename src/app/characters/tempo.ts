/** `?tempo=2` in the address: the stories last twice as long, to try a speed without building the site again. */
const PARAMETER = 'tempo';
const FASTEST = 0.1;
const SLOWEST = 20;

/** From the query of an address: 1, that changes nothing, unless it says otherwise. */
export function tempoIn(query: string): number {
  const asked = Number(new URLSearchParams(query).get(PARAMETER));
  return asked >= FASTEST && asked <= SLOWEST ? asked : 1;
}
