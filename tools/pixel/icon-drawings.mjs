// Small pictures drawn dot by dot. Most of them come from Litopia Elytra
// (apps/client/assets/icons/icon-drawings.ts), where they were drawn for Litopia.
// generate-pixel-art.mjs turns them into src/pixel/art/icons.png.

/** The colour of each letter; a dot is transparent. */
export const PALETTE = {
  K: "#1f1712",
  B: "#fff6e3",
  G: "#c9ccd6",
  g: "#8d91a0",
  d: "#5a5e6c",
  J: "#ffe08a",
  O: "#f5b82e",
  o: "#b8791a",
  R: "#e5484d",
  r: "#9c2530",
  P: "#ffa9a0",
  V: "#6cc24a",
  v: "#3d7d2c",
  L: "#a8e06c",
  C: "#7cc8f0",
  c: "#3a86c8",
  n: "#244a7c",
  T: "#c98f52",
  t: "#8f5a2e",
  u: "#5c3519",
  A: "#e8b48a",
  M: "#b98ae6",
  m: "#6b3fa0",
  E: "#ef7d2a",
  // Old parchment: lit, in the shade, its ink and its edges
  H: "#f7e6b8",
  h: "#dfbf83",
  w: "#a5783f",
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
  // It unfolds: three panels of old parchment, the one of the middle in the shade
  map: `
H.......wH....
HHH....hwHHH..
VVVH..hhwRHHH.
VLVHhhhhwHHHHH
HVVVhhhhwHRRRH
HVVVhhhhwRRRHH
HHHHvhhwwHHHHH
HwHHhhhhwHHHRH
HHwHhhhccCHHHH
HHHHhwhcwCHHHH
HHHHwhchwHCCCH
.HHHhhch..HHCC
...Hhch.....HH
....hh.......H`,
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
  warning: `
......OO......
......JO......
.....JJOO.....
.....JKKO.....
....JJKKOO....
....JOKKOO....
...JJOKKOOO...
...JOOKKOOo...
..JJOOKKOOOo..
..JOOOOOOOOo..
.JJOOOKKOOOoo.
.JOOOOKKOOOOo.
oooooooooooooo`,
  // The header, its menu, the home page and the search
  heart: `
..RRR...RRR..
.RPPRR.RRRRR.
RPBRRRRRRRRRr
RPRRRRRRRRRRr
RRRRRRRRRRRRr
RRRRRRRRRRRRr
.RRRRRRRRRRr.
..RRRRRRRRr..
...RRRRRRr...
....RRRRr....
.....RRr.....
......r......`,
  sun: `
......O......
.oO...O...Oo.
.O.........O.
....OJJJO....
...OJBBJJO...
...JBBJJJJ...
OO.JBJJJJO.OO
...JJJJJOO...
...OJJJOOO...
....OJOOo....
.O.........O.
.oO...O...Oo.
......O......`,
  moon: `
....JJJJ....
..JJBBB.....
.JBBBJ......
.JBBJ.......
JBBBJ.......
JBJBJ.......
JBBBJ.......
JBBBBJ....J.
.JBJBBJJJBJ.
.JBBBBBBBBJ.
..JJBBJBJJ..
....JJJJ....`,
  "day-night": `
....OOnn....
..OOJJccnn..
.OJJJJccccn.
.OJBBJcBccn.
OJBBJJcccccn
OJBJJJcccBcn
OJJJJJcccccn
OJJJJJcBcccn
.OJJJJccccn.
.OJJJJccBcn.
..OOJJccnn..
....OOnn....`,
  compass: `
....OOOO....
..OOBBBBoo..
.OBBBBBRRBo.
.OBBBBRRRBo.
OBBBBRRRRBBo
OBBBRrrRBBBo
OBBBCKKcBBBo
OBBCCCcBBBBo
.OBCCcBBBBo.
.OBcBBBBBBo.
..ooBBBBoo..
....oooo....`,
  scroll: `
.HHHHHHHHHw.
HwHHHHHHHHHw
HwHwwwwwHHHw
.wHHHHHHHHw.
..HwwwwwwHw.
..HHHHHHHHw.
..HwwwwwHHw.
..HHHHHHHHw.
..HwwwHRRHw.
..HHHHRPRRw.
.HHHHHRRRrHw
HhhhhhhRrhhw
.wwwwwwwwww.`,
  door: `
tttttttt.....
tTTTTTTt.....
tTuTTuTt.....
tTuTTuTt.L...
tTTTTTTt.VL..
tTTTTTTVVVVL.
tTTTTOTVVVVVL
tTTTTTTVVVVv.
tTuTTuTt.Vv..
tTuTTuTt.v...
tTuTTuTt.....
tTTTTTTt.....
tttttttt.....`,
  cross: `
PR......RR
RRR....RRR
.RRR..RRR.
..RRRRRR..
...RRRR...
...RRRR...
..RRRRRR..
.RRr..rRR.
RRr....rRR
rr......rr`,
  // An emerald, some gold, a diamond
  more: `
LV
Vv
..
..
..
JO
Oo
..
..
..
BC
Cc`,
  block: `
......VV......
....VVLLVV....
..VVLLVVVVVV..
VVLVVVVVLLVVVV
VvVVVVLVVVVVvv
TvvvVVVVVVvvtv
TTTvvVVVvvttut
TtTTTvvvttuttt
TTTTtTTttttttu
TTtTTTTtuttttt
TTTTTTTttttutt
..TTTtTttutt..
....TTTttt....
......Tt......`,
  circles: `
....CCCCCC....
..CCnnnnnnCC..
.CnnnnnnnnnnC.
.CnVVVnnnnnnC.
CnVLVVvnnOOnnC
CnVVVVvnOJOonC
CnVVVVvnOOOonC
CnnVVvnnnoonnC
CnnnnnRRnnnnnC
CnnnnRPRrnnnnC
.CnnnRRRrnnnC.
.CnnnnrrnnnnC.
..CCnnnnnnCC..
....CCCCCC....`,
  chat: `
.MMMMMMMMMMM.
MMMMMMMMMMMMm
MMMMMMMMMMMMm
MMBBMBBMBBMMm
MMBBMBBMBBMMm
MMMMMMMMMMMMm
MMMMMMMMMMMMm
.mMMMmmmmmmm.
..MMMm.......
..MMm........
..Mm.........`,
  gamepad: `
...GG....GG...
.GGGGGGGGGGGG.
GGKGGGGGGGRGGg
GKKKGGddGVGOGg
GGKGGGGGGGCGGg
GGGGGGGGGGGGGg
GGGGggggggGGGg
GGGg......GGGg
.gg........gg.`,
  // The settings of the maps
  settings: `
.....GGGG.....
.GG..GGGG..gg.
.GGGGGGGGGGgg.
..GGGGGGGGGg..
..GGGddddGGg..
GGGGd....dGggg
GGGGd....dGggg
GGGGd....dGggg
GGGGd....dgggg
..GGGddddggg..
..GGGGGGgggg..
.GGGGGggggggg.
.GG..gggg..gg.
.....gggg.....`,
  leaf: `
..........VVV.
.......VVVVVV.
.....VVLVVVVV.
...VVLLVVVLVv.
..VVLVVVVLVVv.
..VLVVVVLVVVv.
.VVVVVVLVVVv..
.VVVLVLVVVVv..
.VVVVLVVVVv...
.vVVLVVVVv....
..vLvVVvv.....
..Lvvvv.......
.t............
tt............`,
  gem: `
...CCCCCCCC...
..CBBCCCCCCc..
.CBBCCCCCCCcc.
CBBCCCCCCCCccc
CCCCCCCCCCcccc
cccccccccccccc
.CCCCCCCCcccc.
..CCCCCCCccc..
...CCCCCccc...
....CCCCcc....
.....CCcc.....
......Cc......`,
  // Two arrows that push the corners of the window
  enlarge: `
.......JJJJJ
........JJJO
.......OJJJO
......OJJOJO
.....OJJO.oo
............
JJ..JJO.....
JOJJJO......
JJJJO.......
JJJO........
OOOOo.......`,
  // The whole screen, whose corners are aimed at
  screen: `
GGGGGGGGGGGGGg
GnnnnnnnnnnnnG
GnCCCnnnnCCCnG
GnCnnnnnnnnCnG
GnCnnnnnnnnCnG
GnnnnnnnnnnnnG
GnCnnnnnnnnCnG
GnCnnnnnnnnCnG
GnCCCnnnnCCCnG
GnnnnnnnnnnnnG
gGGGGGGGGGGGGg
.....gggg.....
...dddddddd...`,
};
