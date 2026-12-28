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
  r: "#c42a35",
  T: "#c98f52",
  t: "#8f5a2e",
  L: "#b4ef7c",
  V: "#6cc24a",
  v: "#3d7d2c",
  S: "#ffd0a0",
  I: "#c4f0ff",
  C: "#5fb4ff",
  c: "#2c6fc4",
  M: "#b98ae6",
  m: "#7a4cc0",
  F: "#ffc4e2",
  H: "#ff6fb5",
  h: "#c93f88",
};

/** What can stand for friendship. Never a face: next to a head, at this size, it looks like a monster. */
const FRIENDSHIP = {
  // The flower that the iron golems give
  poppy: `
...RRRR...
.RRRRRRRR.
RRRROORRRr
RRRROoRRRr
.RRRRRRRr.
..rrRRrr..
.V..Vv..V.
.LV.Vv.VL.
..VVVvVV..
....Vv....`,
  // Two players, hand in hand
  players: `
.ttt..OOO.
.tSS..SSO.
.SSS..SSS.
VVVV..CCCC
VVVVSSCCCC
SVVv..CCCS
.VVv..CCc.
.ttt..ttt.
.t.t..t.t.`,
  // A cookie broken in two, to share
  cookie: `
......JT..
.JTT...TT.
JTTTT..TTT
TTKTT.TTKT
TTTT..TTTT
TKTTT..TTT
TTTT..TKTt
tTKTT..Tt.
.tTT..tt..
..tt......`,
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
  // To change it: another drawing of FRIENDSHIP, then generate-tie-icons.mjs
  ami: FRIENDSHIP.poppy,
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
