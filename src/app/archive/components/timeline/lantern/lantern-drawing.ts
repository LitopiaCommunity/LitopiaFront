/** Dot by dot, drawn for this site; a dot is transparent. */
const DRAWING = `
.....kk.....
....kggk....
....k..k....
....kggk....
..kkkkkkkk..
.kggGGGGggk.
kgGGGGGGGGgk
kkkkkkkkkkkk
kdFYYYYYYFdk
kgFYWWWWYFgk
kgFYWWWWYFgk
kdFFYWWYFFdk
kgEFYYYYFEgk
kgEEFFFFEEgk
kdEEEEEEEEdk
kkkkkkkkkkkk
kgGGGGGGGGgk
.kkkkkkkkkk.`;

/** The iron first, then the flame: the styles put this one out. */
const COLOURS: Record<string, { fill: string; isFlame?: boolean }> = {
  k: { fill: '#1f1712' },
  g: { fill: '#8d91a0' },
  G: { fill: '#c9ccd6' },
  d: { fill: '#5a5e6c' },
  E: { fill: '#ef7d2a', isFlame: true },
  F: { fill: '#f5b82e', isFlame: true },
  Y: { fill: '#ffe08a', isFlame: true },
  W: { fill: '#fff6e3', isFlame: true },
};

export interface LanternPath {
  fill: string;
  isFlame: boolean;
  d: string;
}

/** A path for each colour, in dots: 12 wide, 18 high. Its dots that touch each other are drawn at once. */
export function lanternPaths(): LanternPath[] {
  const rows = DRAWING.trim().split('\n');
  return Object.entries(COLOURS).map(([letter, { fill, isFlame = false }]) => ({
    fill,
    isFlame,
    d: rows
      .flatMap((row, y) =>
        [...row.matchAll(new RegExp(`${letter}+`, 'g'))].map(
          ({ index, 0: { length } }) =>
            `M${index} ${y}h${length}v1h-${length}z`,
        ),
      )
      .join(''),
  }));
}
