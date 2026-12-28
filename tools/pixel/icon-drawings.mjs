// Small pictures drawn dot by dot. Most of them come from Litopia Elytra
// (apps/client/assets/icons/icon-drawings.ts), where they were drawn for Litopia.
// generate-pixel-art.mjs turns them into src/pixel/art/icons.png.

/** The colour of each letter; a dot is transparent. */
export const PALETTE = {
  K: '#1f1712',
  B: '#fff6e3',
  G: '#c9ccd6',
  g: '#8d91a0',
  d: '#5a5e6c',
  J: '#ffe08a',
  O: '#f5b82e',
  o: '#b8791a',
  R: '#e5484d',
  r: '#9c2530',
  P: '#ffa9a0',
  V: '#6cc24a',
  v: '#3d7d2c',
  L: '#a8e06c',
  C: '#7cc8f0',
  c: '#3a86c8',
  n: '#244a7c',
  T: '#c98f52',
  t: '#8f5a2e',
  u: '#5c3519',
  A: '#e8b48a',
  M: '#b98ae6',
  m: '#6b3fa0',
  E: '#ef7d2a',
};

/** 14 dots wide at most: a dark outline is added around them, in a square of 16. */
export const DRAWINGS = {
  season: `
....CCCCCC....
..CCCVVVVCCC..
.CCVVVVVVCCCc.
.CVVVLVVCCCCc.
CCVVLVVVCCVVcc
CCCVVVVCCVVVVc
CCCCVVCCCVVVVc
CCCCCVVCCCVVcc
CCCCVVVVCCCVcc
CCCCVVVVCCCccc
.CCCCVVCCCccc.
.cCCCVCCCcccc.
..cccccccccc..
....cccccc....`,
  event: `
Tt..........
TtRRRRR.....
TtRRRRRRRR..
TtRRRRRRRRRR
TtRRRRRRRRR.
TtRRRRRRRR..
TtrrRRRRRRR.
Tt..rrrRRRRR
Tt.....rrrr.
Tt..........
Tt..........
Tt..........
Tt..........`,
  place: `
...R..........
..RRR....cc...
.RRRRR..cccc..
RRRRRRRcccccc.
.TTTTTcccccccc
.TCTuT.BBBBBB.
.TTTuT.BCBuuB.
.TTTuT.BBBuuB.
VVVVVVVVVVVVVV
vvvvvvvvvvvvvv`,
  world: `
......BB......
....BBBBBB....
..BBBBBBBBBB..
TTBBBBBBBBBBtt
TTTTBBBBBBtttt
TTTTTTBBtttttt
TTTTTTTttttttt
TTTTTTTttttttt
TTTTTTTttttttt
TTTTTTTttttttt
..TTTTTttttt..
....TTTttt....
......Tt......`,
  player: `
...uuuuuu...
..uuuuuuuu..
..uuAAAAuu..
..uAAAAAAu..
..AKAAAAKA..
..AAAAAAAA..
..AAArrAAA..
...AAAAAA...
.cccCAACccc.
cCCCCCCCCCCc
cCCCCCCCCCCc
cCcCCCCCCcCc
cCcCCCCCCcCc`,
  star: `
......JJ......
......JJ......
.....JOOo.....
.....JOOo.....
JJJJJJOOOooooo
JJOOOOOOOOOOoo
.JOOOOOOOOOOo.
..JOOOOOOOOo..
...JOOOOOOo...
...JOOOOOOo...
..JOOOOOOOOo..
..JOOOooOOOo..
.JOOoo..ooOOo.
.Joo......ooo.`,
  clock: `
....GGGG....
.....gg...g.
...gGGGGggg.
..GBBBBBBg..
.GBBBBBBBBg.
.GBBBRBBBBg.
GBBBBRBBBBBg
GBBBBRBBBBBg
GBBBBRRRBBBg
.GBBBBBBBBg.
.GBBBBBBBBg.
..GBBBBBBg..
...gggggg...`,
  quill: `
..........BB.
........BBBG.
......BBBGBG.
.....BBBGBBG.
....BBBGBBBG.
...BBBGBBBG..
...BBGBBBGG..
..BBGBBBGG...
..BGBBBGG....
..GBBGGG.....
.oGGGG.......
.o...........
o............`,
  lens: `
....GGGG.....
..GGCCCCGG...
.GCCBBCCCCG..
.GCBBCCCCCG..
GCCBCCCCCCCG.
GCCCCCCCCCCG.
GCCCCCCCCCCG.
.GCCCCCCCCG..
.GCCCCCCCCG..
..GGCCCCGGTT.
....GGGG.TTTt
..........Ttt
...........t.`,
  download: `
.....VV.....
.....VV.....
.....VV.....
.....VV.....
..VVVVVVVV..
...VVVVVV...
....VVVV....
GG...VV...GG
GG........GG
GG........GG
GGGGGGGGGGGG
gggggggggggg`,
  // Drawn for the site
  group: `
...uuuu.......
..uuuuuu......
..uAAAAu.oooo.
..AKAAKAoooooo
..AAAAAAoAAAAo
...AAAA.AKAAKA
..VVVVV.AAAAAA
.VVVVVVV.AAAA.
.VVvVVvVRRRRR.
.AVvVVvVRRRRRR
.AVvVVvrRrRRrR
..vvvvvrRrRRrA
.......rrrrrr.`,
  book: `
.RRRR....RRRR.
RBBBBR..RBBBBR
RBBBBBRRBBBBBR
RBggBBGGBBggBR
RBBBBBGGBBBBBR
RBgggBGGBgggBR
RBBBBBGGBBBBBR
RBggBBGGBBggBR
RBBBBBGGBBBBBR
RrrBBBGGBBBrrR
.rrrrrGGrrrrr.
......rr......`,
  map: `
TTTT.....TTTTT
TJJJTTTTTJJJJT
TJVVJJJJJJCCJT
TJVVVJJRJCCCJT
TJJVVVJJJCCJJT
TJJJVJJJJJCJJT
TJCCJJRJJJJJJT
TJCCCJJJVVJJJT
TJJCJJJVVVVJJT
TJJJJJJJVVJJJT
TtttJJJJJJtttT
....ttttttt...`,
  picture: `
TTTTTTTTTTTTTT
TttttttttttttT
TtCCCCCCCCCCtT
TtCCCCCCJJCCtT
TtCCBCCCJJCCtT
TtCCCCCCCCCCtT
TtCCgCCCCVCCtT
TtCgGgCCVVVCtT
TtggGggVVVVVtT
TtvvvvvvvvvvtT
TttttttttttttT
TTTTTTTTTTTTTT`,
  die: `
BBBBBBBBBBBBG
BBBBBBBBBBBBG
BBKKBBBBKKBBG
BBKKBBBBKKBBG
BBBBBBBBBBBBG
BBBBBKKBBBBBG
BBBBBKKBBBBBG
BBBBBBBBBBBBG
BBKKBBBBKKBBG
BBKKBBBBKKBBG
BBBBBBBBBBBBG
BBBBBBBBBBBBG
GGGGGGGGGGGGg`,
  arrow: `
.......r......
.......rR.....
.......rRR....
rrrrrrrrRRR...
RRRRRRRRRRRR..
RRRRRRRRRRRRR.
RRRRRRRRRRRR..
rrrrrrrrRRR...
.......rRR....
.......rR.....
.......r......`,
};
