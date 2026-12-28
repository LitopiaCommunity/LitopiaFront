import { PlaceType } from '../../../apis/archive-api';

/** The colour of each letter of a drawing; a dot is transparent. */
export const PALETTE = {
  K: '#1f1712',
  B: '#fff6e3',
  G: '#c9ccd6',
  g: '#8d91a0',
  d: '#5a5e6c',
  J: '#ffe08a',
  O: '#f5b82e',
  o: '#b8791a',
  E: '#ef7d2a',
  R: '#e5484d',
  r: '#9c2530',
  P: '#ffa9a0',
  L: '#a8e06c',
  V: '#6cc24a',
  v: '#3d7d2c',
  Q: '#c4ffdf',
  Z: '#35d48a',
  z: '#138a5c',
  C: '#7cc8f0',
  c: '#3a86c8',
  T: '#c98f52',
  t: '#8f5a2e',
  u: '#5c3519',
} as const;

/**
 * One small object per type of place, drawn dot by dot for this site: fourteen dots at most, around which
 * the dark outline is added.
 */
export const PLACE_DRAWINGS: Record<PlaceType, string> = {
  // A house, its red roof and its lit window
  base: `
......RR...dd.
.....RPRR..gd.
....RPRRRR.gd.
...RPRRRRRRgd.
..RPRRRRRRRRr.
.RPRRRRRRRRRRr
RRRRRRRRRRRRrr
.TBBBBBBBBBBt.
.TBcccBBuuuBt.
.TBcJJBBuTuBt.
.TBcJJBBuTuBt.
.TBBBBBBuOuBt.
.TBBBBBBuTuBt.
vVVLVVVVVLVVVv`,
  // A castle and its banners
  ville: `
..RRR.....RRR.
..RRRR....RRRR
..u.......u...
G.G.G....G.G.G
GGGGG....GGGGG
GGGGg.OO.GGGGg
GuuGgGOOGGuuGg
GuuGgGGGGGuuGg
GGGGgGGGGGGGGg
GGGGGGuuGGGGGg
GgGGGuTTuGGgGg
GGGGGuTTuGGGGg
GGGgGuTTuGGGgg
ggggguTTuggggg`,
  // Two houses on the same grass
  village: `
...EE.........
..EJEE........
.EJEEEE..cc...
EJEEEEEEcCcc..
EEEEEEEcCcccc.
.BBBBBcCcccccc
.BcJBuccccccc.
.BcJBuBBBBBBB.
.BBBBuBuuBcJB.
.TTTTuBuuBcJB.
..vvvvBuuBBBB.
.vVVLVTuuTTTT.
vVVVVVVLVVVVVv
.vvvvvvvvvvvv.`,
  // An emerald: what everything is paid with
  shop: `
....QQQQZZ....
...QQZZZZZZ...
..QQZZZZZZzz..
..QZZQQZZZZz..
..QZQQZZZZZz..
..QZQZZZZZZz..
..QZZZZZZZZz..
..QZZZZZZZZz..
..ZZZZZZZZzz..
..ZZZZZZZZzz..
..ZZZZZZZzzz..
..zZZZZZzzzz..
...zzzzzzzz...
....zzzzzz....`,
  // A stall, its awning and its fruit
  'quartier-commercant': `
.RRBBRRBBRRBB.
.RRBBRRBBRRBB.
RRBBBRRBBBRRBB
RRBBBRRBBBRRBB
rrGGGrrGGGrrGG
.r..G.r..G.rG.
.t..........t.
.t.RR.EE.VV.t.
.tRPREJEVLVVt.
.TTTTTTTTTTTT.
.TtTTtTTtTTtT.
.TtTTtTTtTTtT.
.TtTTtTTtTTtT.
.tttttttttttt.`,
  // A temple and its golden sun
  monument: `
......BB......
....BBBBBB....
..BBBBOOBBBB..
BBBBBOJJOBBBBB
GGGGGGOOGGGGGG
.gggggggggggg.
.BBg.BBg..BBg.
.BGg.BGg..BGg.
.BGg.BGg..BGg.
.BGg.BGg..BGg.
.BGg.BGg..BGg.
.BBg.BBg..BBg.
BBBBBBBBBBBBBB
gGGGGGGGGGGGGg`,
  // A sheaf of wheat and its red ribbon
  ferme: `
......JO......
..JO.JJOo.JO..
.JJOoJOOoJJOo.
.JOOoJJOoJOOo.
.JJOoJOOoJJOo.
..JOoJJOoJOo..
...JOoOOoOo...
....OOooOo....
....RRPRRr....
....rRRRrr....
....VoOoVv....
...VVoOoVVv...
..VV.oOo.VVv..
..v..oOo...v..`,
  // A pickaxe
  infrastructure: `
...CCCCCC.....
..CBBCCCCc.TT.
...cccCCCCTTt.
......cCCTTt..
.......TTtCc..
......TTtCCCc.
.....TTt.cCCc.
....TTt..cCCc.
...TTt....CCc.
..TTt.....CBc.
.TTt......CBc.
TTt.......CCc.
Tt.........c..
..............`,
  // A compass
  spawn: `
....OOOOOO....
..OOJJJJJOoo..
.OJJBBBBBBOoo.
.OJBBBBBBRRBo.
OJBBBBBBRRRBBo
OJBBBBBRRRBBBo
OJBBBBRRRrBBBo
OJBBBcCCrBBBBo
OJBBcCCCBBBBBo
OOBBcCCBBBBBBo
.OBccCBBBBBBo.
.OOccBBBBBBoo.
..oooBBBBooo..
....oooooo....`,
  // Balloons: a party was held there
  'lieu-event': `
..RRRR........
.RPPRRR..cCC..
.RPRRRRrcCBCCc
.RRRRRRrCCBCCc
.RRRRRRrCCCCCc
..RRRRr.CCCCCc
...RRr..cCCCc.
....r.OOOOcc..
....BOJJOOOB..
....BOJOOOoB..
.....BOOOoB...
.....B.oo.B...
......BB.B....
.......BB.....`,
  // A tree
  naturel: `
.....LLLV.....
...LLLLVVVV...
..LLLVVVVVVv..
.LLVVVVLLVVVv.
.LVVVVLLVVVVv.
LVVVVVVVVVVVvv
LVVLLVVVVVVvvv
VVVLVVVVVVVVvv
.vVVVVuVVVvvv.
..vvvuTvuvvv..
.....uTuu.....
......Tu......
.....TTuu.....
.vVVTTTuuuVVv.`,
  // A chest and its golden lock
  autre: `
..............
.TTTTTTTTTTTT.
TTTTTTTTTTTTTt
TOTTTTTTTTTTOt
TTTTTTTTTTTTTt
TTTTTTOOTTTTTt
uuuuuuJOuuuuuu
tTTTTTOoTTTTTt
TTTTTToTTTTTTt
TTTTTTTTTTTTTt
TOTTTTTTTTTTOt
TTTTTTTTTTTTTt
tttttttttttttt
..............`,
};
