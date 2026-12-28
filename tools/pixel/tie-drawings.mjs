// The types of links between two players, drawn dot by dot for Litopia. generate-tie-icons.mjs turns them
// into src/pixel/art/tie-icons.png.

/** The colour of each letter; a dot is transparent. */
export const PALETTE = {
  K: "#1f1712",
  B: "#fff6e3",
  G: "#c9ccd6",
  g: "#8d91a0",
  J: "#ffe08a",
  O: "#f5b82e",
  o: "#b8791a",
  R: "#ff4a4f",
  T: "#c98f52",
  t: "#8f5a2e",
  L: "#b4ef7c",
  V: "#6cc24a",
  v: "#3d7d2c",
  P: "#ff9fb0",
  I: "#c4f0ff",
  C: "#5fb4ff",
  c: "#2c6fc4",
  M: "#b98ae6",
  m: "#7a4cc0",
  F: "#ffc4e2",
  H: "#ff6fb5",
  h: "#c93f88",
};

/**
 * Ten dots wide at most, and few details: each dot takes two pixels, and the whole stays readable at the
 * size of a word. A dark outline is added around them. In the order of tie-icon.component.scss.
 */
export const DRAWINGS = {
  // A heart
  amour: `
.HHH..HHh.
HFFHHHHHHh
HFHHHHHHHh
HHHHHHHHhh
HHHHHHHHhh
.HHHHHHhh.
..HHHHhh..
...HHhh...
....hh....`,
  // A house, its window lit
  famille: `
....MM....
...MMMm...
..MMMMMm..
.MMMMMMMm.
MMMMMMMMmm
.BBBBBBBG.
.BJOBBttG.
.BOOBBttG.
.BBBBBtOG.
.BBBBBttG.`,
  // A small block that smiles
  ami: `
LLLLLLLLLV
LVVVVVVVVv
LVKKVVKKVv
LVKBVVKBVv
LVVVVVVVVv
LPKVVVVKPv
LVKBBBBKVv
LVVKKKKVVv
LVVVVVVVVv
Vvvvvvvvvv`,
  // A pickaxe
  coequipier: `
..CCCCC...
.IIIICCCc.
......TCCc
.....TtCCc
....Tt.ICc
...Tt..ICc
..Tt...ICc
.Tt....IC.
Tt......c.
t.........`,
  // Two crossed swords
  rival: `
BB......BB
BGG....GGB
.BGG..GGB.
..BGGGGB..
...BGGB...
O..GBBG..O
OOGG..GGOO
.OO....OO.
TtOO..OOTt
tt......tt`,
  // A skull, its eyes red
  ennemi: `
..BBBBBB..
.BBBBBBBG.
BBBBBBBBBG
BKKKBBKKKG
BKRKBBKRKG
BKKKBBKKKG
BBBBKKBBBG
.BBBBBBBG.
..BKBKBG..
..BKBKBG..`,
};
