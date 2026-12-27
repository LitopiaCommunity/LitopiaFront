/** « LICorp (Litopian ImproV Corporation) » → « LICorp »: a chart has little room. */
export function shortGroupName(name: string): string {
  return name.replace(/\s*\([^)]*\)$/, '') || name;
}
