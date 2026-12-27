/**
 * « 196.1 GB » → « 196,1 Go », « ~ 8.1 GB » → « environ 8,1 Go ».
 * Null when nobody knows it any more: the archive then writes a « ? ».
 */
export function mapSize(size: string | null): string | null {
  if (!size || size.includes('?')) {
    return null;
  }
  return size
    .replace(/^~\s*/, 'environ ')
    .replace('.', ',')
    .replace(/\s*([KMGT])B$/, '\u00a0$1o');
}
