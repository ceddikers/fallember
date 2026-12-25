'use strict';
// THE WHALER (area 5 act 1's boss, plan 77 section 2), drawn. His moves and his rule: whaler-moves.js. Effects and sounds: whaler-fx.js. The whale: whale.js.
// Every name starts with whl. The look was picked from tools/area5looks/whaler.js: fifty, broad, a waxed blue coat with its collar up to his eyes, a wide hat tied on with string,
// bare feet, an old cabin door with a brass window in it, a harpoon as tall as he is with nine years of ribbon round its neck.
//
// Pose words (pixels from the middle of the floor under him, x+ toward the party; angles in degrees, 0 at the party, -90 up):
//   dx dy da   the door: where its middle is and how far its nose is down     hx hy  his hips      cx cy cl   the middle of his chest, and its lean
//   ff fb      his feet, along the door from its middle      ffu fbu  how far each heel is up      nx ny  his head's place off his chest's top     tip  its nod
//   rx ry  his near hand      lx ly  his far hand      er el  which way his elbows bend
//   hp    the harpoon is in his near hand      wa hk  which way it points, and how far along it his hand is (0 the middle)      two  the far hand is on it too, lk along it
//   pl    it's standing in the door behind him instead      old  it's one of the whale's old ones
//   co    a coil of line in his far hand      wind  how hard coat, hair and ribbons are blown back      hat  pulled down
//   dr    on the door (0: bare feet on whatever he's standing on)      wv  the wave under it: 0 a swell, 1 it stands up behind him and curls      sit  his knees are in front
const WHL = {
  coat: a5R(['#050a18', '#0a1630', '#10264a', '#173a68', '#24588e', '#4c92c8', '#bfe6fa']), coatF: a5R(['#040814', '#08122a', '#0f2244', '#183a66', '#2a5a8c', '#4c86b4']),
  lining: a5R(['#2a1008', '#5c2a10', '#944c1c', '#c87c34', '#ecb468']), fleece: a5R(['#4c3a30', '#84684c', '#bc9c70', '#e8d0a0', '#fff4d4']),
  hat: a5R(['#0e080c', '#22161a', '#3c2826', '#604238', '#8c6650', '#c49c74']), hair: a5R(['#1e1c26', '#46434e', '#77747c', '#b0aeb0', '#eae6e0']),
  skin: a5R(['#3c1a14', '#74402a', '#a86440', '#d08c5c', '#f0b884', '#ffe0b4']), pants: a5R(['#0c0a12', '#1c1820', '#322a32', '#504448', '#7c6c68']),
  wood: a5R(['#1a0c08', '#381c10', '#5c321a', '#884e28', '#b87a40', '#e8b470']), ash: a5R(['#2a1810', '#5a3820', '#8c6034', '#c09054', '#ecc888']), brass: a5R(['#3a2006', '#7c4c10', '#bc8024', '#f0bc4c', '#fff4bc']),
  steel: a5R(['#0c1220', '#22324a', '#446080', '#7ca0bc', '#c4e0ec', '#ffffff']), rust: a5R(['#1c0c0a', '#4c2418', '#844428', '#b87048', '#e4b088', '#ffe4c4']), glass: a5R(['#04101c', '#0a2434', '#144458', '#2c7888', '#8cdcd8']), rope: a5R(['#38200e', '#78501f', '#b88840', '#e8c480', '#fff0c4']), bone: a5R(['#6c5848', '#b0987c', '#e4d4b4', '#fffcec']),
  rib: [['#4c0814', '#a01828', '#e43c3c', '#ff8c70', '#ffd4b8'], ['#5c4838', '#a88c6c', '#e4cca0', '#fff4d4', '#ffffff'], ['#5c3008', '#b06818', '#f0a834', '#ffdc7c', '#fff8cc'], ['#5c1830', '#b04860', '#f08898', '#ffc4c4', '#fff0ec'], ['#7c1420', '#c43038', '#f8685c', '#ffb498', '#ffe8d8']].map(a5R),
};
const WHL_OFF = 12;          // (off the door he stands this much lower)
const WHL_POSES = {}; {
  const I = Object.assign({}, EDG_STAND, { dx: -9, dy: -15, da: -5, hx: -4, hy: -55, cx: -6, cy: -73, cl: -6, ff: 28, fb: -15, ffu: 0, fbu: 0, nx: 3, ny: -9, tip: 0, rx: -34, ry: -70, lx: 21, ly: -58, er: -1, el: 1, hp: 1, wa: -97, hk: 7, two: 0, lk: 24, pl: 0, old: 0, co: 1, wind: 1, hat: 0, dr: 1, wv: 0, sit: 0, lean: 0, drop: 0 });
  const P = WHL_POSES, W = (n, o, f = I) => (P[n] = Object.assign({}, f, o)), F = { dr: 0, da: 0, dx: 0 };
  W('idle', {}); W('guard', { hx: -7, hy: -48, cx: -9, cy: -66, cl: -3, ff: 31, fb: -25, tip: 4, rx: -20, ry: -58, lx: 14, ly: -66, wa: -16, hk: -14, two: 1, lk: 22, co: 0, er: 1 });
  W('hurt', { cl: -24, cx: -15, cy: -71, hx: -9, hy: -52, tip: -16, rx: -38, ry: -66, wa: -128, ff: 34, ffu: 6, lx: 18, ly: -88, co: 0, wind: 0.4, da: -12 }); W('daze', { hx: -8, hy: -37, cx: 0, cy: -54, cl: 18, tip: 20, ff: 26, fb: -20, rx: 26, ry: -64, wa: -88, hk: 0, er: 1, lx: 10, ly: -34, co: 0, wind: 0.6, da: 0 });
  // ---- the story's
  W('talk', { cl: 1, cx: -4, tip: 3, lx: 29, ly: -67, co: 0 }); W('shout', { cl: -13, cx: -9, tip: -14, hy: -54, rx: -26, ry: -100, wa: -66, lx: 34, ly: -84, co: 0, ff: 33, ffu: 3, wind: 1.3 });
  W('sit', { hx: -14, hy: -26, cx: -8, cy: -44, cl: 12, ff: 25, fb: 15, tip: 9, nx: 4, rx: 15, ry: -34, lx: 21, ly: -36, er: 1, el: 1, hp: 0, co: 0, sit: 1, da: 0, wind: 0.4 }); W('sitU', { cl: 2, cx: -11, cy: -46, tip: -10, rx: 12, ry: -31, lx: 18, ly: -33 }, P.sit); W('sitL', { tip: 15, cl: 15, rx: 9, ry: -29, lx: 20, ly: -30, hp: 1, wa: -4, hk: -4, co: 0 }, P.sit);
  // ---- Morning Throw: set, roll the shoulder, back, further back, gone, and all the way through
  W('thS', { hx: -6, hy: -50, cl: -2, cx: -8, cy: -69, ff: 34, fb: -26, rx: -26, ry: -60, wa: -46, lx: 26, ly: -64, tip: 2 }); W('thR', { rx: -34, ry: -78, wa: -28, cl: -12, cx: -11, lx: 28, ly: -72, hk: 2 }, P.thS);
  W('thA', { hx: -11, hy: -50, cx: -14, cy: -69, cl: -18, ff: 37, ffu: 4, fb: -27, rx: -34, ry: -103, wa: 3, hk: 4, er: 1, lx: 33, ly: -78, co: 0, wind: 1.2, da: -9 }); W('thB', { hx: -15, cx: -20, cy: -67, cl: -26, ffu: 9, rx: -36, ry: -102, wa: 1, lx: 28, ly: -86, wv: 0.6, da: -13, wind: 1.4 }, P.thA);
  W('thC', { dx: -10, dy: -19, da: 7, hx: 5, hy: -53, cx: 17, cy: -69, cl: 27, ff: 30, fb: -24, fbu: 5, nx: 4, ny: -7, tip: 6, rx: 45, ry: -76, lx: -17, ly: -62, er: 1, el: -1, hp: 0, co: 0, wind: 1.7, wv: 1 }); W('thD', { cl: 38, cx: 20, cy: -62, hx: 4, hy: -48, rx: 34, ry: -34, lx: -26, ly: -76, fbu: 9, wv: 0.75 }, P.thC);
  W('reA', { cl: -13, cx: -13, cy: -70, hx: -8, hy: -50, ff: 35, fb: -24, rx: 27, ry: -66, lx: 36, ly: -68, er: 1, hp: 0, co: 0, tip: 2 }); W('reB', { cl: -23, cx: -18, rx: 4, ry: -58, lx: 38, ly: -70 }, P.reA); W('reC', { cl: -4, cx: -6, rx: 34, ry: -92, lx: 20, ly: -60, tip: -8 }, P.reA);
  // ---- the flick over their heads (Give It Back), and catching it past somebody's ear
  W('gbA', { cl: 12, cx: 0, hy: -48, cy: -66, rx: -24, ry: -46, wa: 18, lx: 26, ly: -74, co: 0, ff: 34 }); W('gbB', { cl: -16, cx: -4, hy: -56, rx: 28, ry: -104, hp: 0, co: 0, lx: -20, ly: -64, el: -1, tip: -14 });
  W('gbR', { hy: -44, hx: -4, cx: 8, cy: -60, cl: 26, ff: 30, fb: -28, rx: 38, ry: -58, er: 1, lx: -22, ly: -58, el: -1, hp: 0, co: 0, wind: 2, wv: 0.7, da: 6 }); W('gbK', { cl: 16, cx: 6, rx: 40, ry: -62, hp: 1, wa: 176, hk: -4, wind: 1.8 }, P.gbR); W('gbW', { cl: -22, cx: -13, cy: -66, hx: -10, hy: -47, rx: -26, ry: -86, wa: -160, hk: -10, lx: 26, ly: -78, wind: 1.3, el: 1 }, P.gbR); W('gbC', { cl: 30, cx: 13, cy: -62, hy: -45, rx: 37, ry: -60, wa: 26, hk: -10, lx: -20, ly: -70, wind: 1.6, wv: 0.4 }, P.gbR);
  // ---- Door to Door: low on the wave, the turn, the cut as he goes by
  W('rdA', { dy: -21, da: 8, hx: -6, hy: -48, cx: 5, cy: -63, cl: 24, tip: -8, ff: 30, fb: -26, rx: -30, ry: -62, wa: 172, hk: -10, er: 1, lx: 28, ly: -72, co: 0, wind: 2, wv: 0.85 }); W('rdB', { rx: -36, ry: -74, wa: 196, cl: 12, cx: 0, hx: -9, da: 2 }, P.rdA);
  W('rdC', { rx: 36, ry: -56, wa: 24, hk: -14, cl: 33, cx: 13, cy: -60, lx: -26, ly: -72, el: -1 }, P.rdA); W('rdF', { rx: 20, ry: -86, wa: -58, cl: 10, cx: 4, lx: -16, ly: -60, el: -1 }, P.rdC); W('rdT', { dy: -24, da: -20, hx: -10, hy: -52, cx: -24, cy: -63, cl: -42, tip: -4, rx: -48, ry: -52, wa: 150, hk: -4, lx: 14, ly: -84, wv: 1, wind: 1.6, ff: 34, fb: -20 }, P.rdA);
  // ---- Short Rope: a loop round and round over his hat, away it goes, and then his whole back
  W('rpA', { pl: 1, hp: 0, rx: 4, ry: -108, er: 1, cl: -6, lx: 24, ly: -62, tip: -4 }); W('rpA2', { rx: -16, ry: -104, cl: -11 }, P.rpA); W('rpB', { rx: -36, ry: -96, cl: -21, cx: -15, hx: -10, ffu: 5, ff: 35, lx: 30, ly: -72 }, P.rpA); W('rpC', { rx: 44, ry: -74, cl: 23, cx: 12, cy: -68, hx: 2, hy: -51, fb: -26, fbu: 5, lx: -14, ly: -60, el: -1, co: 0, wind: 1.4 }, P.rpA);
  W('rpH', { rx: 20, ry: -58, lx: 33, ly: -62, er: 1, cl: -22, cx: -15, cy: -66, hx: -11, hy: -46, ff: 36, fb: -20, co: 0, da: -8 }, P.rpA); W('rpH2', { rx: -6, ry: -52, lx: 12, ly: -58, cl: -38, cx: -23, cy: -62, hx: -13, hy: -43, da: -14, tip: 6 }, P.rpH); W('rpS', { hy: -45, hx: -9, cx: -5, cy: -62, cl: 10, rx: -16, ry: -50, lx: -6, ly: -48, co: 0, wind: 1.9, wv: 0.8, da: 4, tip: 8 }, P.rpA); W('rpK', { hx: 7, hy: -47, cx: 24, cy: -60, cl: 42, tip: 16, rx: 6, ry: -44, lx: 14, ly: -42, fb: -26, fbu: 8, wv: 0.9, da: 8 }, P.rpS);
  // ---- Flensing, off the door: low, high, the butt of it, and round
  const D = (n, o, f) => W(n, Object.assign({ two: 1, co: 0, wind: 1.2 }, F, o), f); D('fnR', { two: 0, hx: 0, hy: -53, cx: 6, cy: -70, cl: 20, rx: -18, ry: -56, wa: 168, hk: -8, er: 1, lx: 24, ly: -62, wind: 1.9 }); D('f1a', { hx: -8, hy: -45, cx: -8, cy: -62, cl: -5, ff: 26, fb: -20, rx: -30, ry: -50, wa: 153, hk: -10, lk: 14 }); D('f1c', { hx: 4, hy: -43, cx: 11, cy: -59, cl: 24, ff: 32, fb: -22, fbu: 4, rx: 27, ry: -44, wa: 16, hk: -12, lk: 14, er: 1 }); D('f1f', { rx: 22, ry: -78, wa: -46, cl: 6, cx: 6, hy: -47, cy: -64 }, P.f1c);
  D('f2a', { hx: -6, hy: -55, cx: -10, cy: -73, cl: -17, ff: 24, ffu: 5, fb: -16, rx: -16, ry: -102, wa: -136, hk: -10, lk: 16, er: 1 }); D('f2c', { hx: 3, hy: -46, cx: 12, cy: -62, cl: 27, ff: 31, fb: -22, fbu: 6, rx: 30, ry: -66, wa: 36, hk: -12, lk: 16, er: 1 }); D('f2f', { rx: 26, ry: -58, wa: 47, hk: 4, cl: 32, cy: -60 }, P.f2c);
  D('f3a', { hx: -9, hy: -47, cx: -9, cy: -64, cl: -10, ff: 27, fb: -20, rx: -14, ry: -62, wa: 178, hk: 12, lk: -14, er: 1 }); D('f3c', { hx: 4, hy: -46, cx: 11, cy: -62, cl: 22, ff: 33, fb: -21, fbu: 5, rx: 31, ry: -56, wa: 168, hk: 12, lk: -16, er: 1 }); D('f4a', { hx: -7, hy: -43, cx: -8, cy: -60, cl: 8, ff: 22, fb: -24, rx: -32, ry: -58, wa: 164, hk: -12, lk: 12, wind: 1.9 }); D('f4b', { hy: -48, cx: 0, cy: -65, cl: 4, rx: 24, ry: -66, wa: -8, hk: -14, wind: 2 }, P.f4a); D('f4c', { hx: 6, hy: -42, cx: 15, cy: -58, cl: 32, ff: 36, fb: -27, fbu: 7, rx: 34, ry: -56, wa: 20, hk: -14, lk: 14, er: 1, wind: 2 }); D('f4f', { rx: 6, ry: -46, wa: 157, hk: -12, cl: 36, cx: 14 }, P.f4c);
  // ---- Mind the Boom: up on his toes for the knot, down with it, and under
  W('bmA', { pl: 1, hp: 0, hy: -58, cl: -8, cy: -76, tip: -14, rx: 16, ry: -112, er: 1, lx: 24, ly: -100, el: -1, co: 0, fbu: 5 }); W('bmB', { pl: 1, hp: 0, hy: -43, hx: -8, cx: -4, cy: -60, cl: 14, rx: 6, ry: -34, er: 1, lx: 14, ly: -42, co: 0, ff: 32, fb: -24 }); W('bmD', { hy: -33, hx: -8, cx: 0, cy: -47, cl: 30, tip: 26, rx: 24, ry: -30, lx: 4, ly: -62, co: 0, hat: 0.6 }, P.bmB);
  // ---- There She Blows, and out of the stars: up over his head with both hands, and down
  W('blA', { hy: -54, hx: -5, cx: -10, cy: -72, cl: -20, ff: 32, ffu: 5, rx: -8, ry: -108, wa: -148, hk: -12, two: 1, lk: 16, er: 1, co: 0, wind: 1.6, da: -14, tip: 2 }); W('blB', { cl: -28, cx: -14, rx: -20, ry: -104, wa: -166, da: -20, ffu: 9 }, P.blA); W('blC', { hx: 3, hy: -44, cx: 13, cy: -59, cl: 34, rx: 31, ry: -56, wa: 42, hk: -12, two: 1, lk: 16, er: 1, co: 0, fbu: 7, fb: -25, da: 12, wind: 1.7, wv: 0.5 }); W('blD', { rx: 25, ry: -44, wa: 41, hk: 0, cl: 38, cy: -57, hy: -42 }, P.blC);
  // ---- Watching: it's looking at somebody else
  W('wtA', { cl: 4, cx: -4, tip: -7, lx: 14, ly: -48, wind: 0.7, hy: -54 }); W('wtB', { cl: 11, cx: -2, cy: -71, tip: 12, lx: 14, ly: -50 }, P.wtA); W('wtH', { cl: 7, cx: -3, tip: 13, lx: 15, ly: -93, el: -1, co: 0, hat: 1, wind: 0.8 }); W('wtC', { cl: -3, tip: 7, hat: 1, rx: -26, ry: -62, wa: -72, hy: -50, ff: 32, fb: -22, wind: 1.3, co: 0, lx: 20, ly: -56 });
  // ---- hanging on to a line that something else is pulling
  W('slA', { cl: -10, cx: -9, rx: 24, ry: -92, er: 1, hp: 0, pl: 1, co: 0, lx: 33, ly: -76, tip: -8 }); W('slB', { hx: -12, hy: -44, cx: -22, cy: -60, cl: -36, ff: 37, fb: -18, rx: -2, ry: -50, lx: 14, ly: -54, tip: 4, da: -14 }, P.slA);
  // ---- up on its back. Running (the legs do that themselves), pulling an old one out, and down the side of it sitting down
  D('run', { two: 0, hx: 0, hy: -53, cx: 6, cy: -70, cl: 20, rx: -20, ry: -58, wa: -24, hk: -2, er: 1, lx: 22, ly: -64, wind: 1.9 }); D('runE', { hp: 0, rx: 22, ry: -60, lx: -18, ly: -60, el: -1 }, P.run); D('opA', { two: 0, hp: 0, hx: 2, hy: -45, cx: 10, cy: -60, cl: 27, rx: 27, ry: -44, er: 1, lx: -20, ly: -58, el: -1, wind: 1.7 }); D('opB', { two: 0, hp: 1, old: 1, hx: -5, hy: -54, cx: -9, cy: -72, cl: -13, rx: -6, ry: -106, wa: -62, hk: 2, er: 1, lx: 26, ly: -70, wind: 1.5 });
  D('otB', { two: 0, hp: 1, old: 1, hx: -10, hy: -51, cx: -18, cy: -68, cl: -26, ff: 34, ffu: 9, fb: -22, rx: -36, ry: -101, wa: 5, hk: 4, er: 1, lx: 29, ly: -82, wind: 1.4 }); D('otC', { two: 0, hp: 0, hx: 6, hy: -50, cx: 17, cy: -67, cl: 30, ff: 32, fb: -22, fbu: 9, rx: 45, ry: -68, er: 1, lx: -20, ly: -64, el: -1, wind: 1.8 });
  D('sdA', { two: 0, hx: -10, hy: -26, cx: -17, cy: -44, cl: -14, ff: 34, fb: 24, ffu: 7, fbu: 3, rx: -38, ry: -64, wa: -140, hk: -6, lx: 6, ly: -74, el: -1, sit: 1, wind: 2.2, tip: -4 }); D('sdC', { hx: -4, hy: -30, cx: -17, cy: -44, cl: -32, ff: 46, fb: 40, ffu: 13, fbu: 8, rx: -46, ry: -58, lx: -8, ly: -82, tip: 4 }, P.sdA); D('sdE', { two: 0, hx: -2, hy: -40, cx: 4, cy: -55, cl: 20, ff: 26, fb: -16, rx: -24, ry: -70, wa: -120, lx: 26, ly: -52, wind: 1.4 });
  D('jpA', { two: 0, hy: -57, cy: -75, cl: -4, ff: 14, fb: -14, ffu: 14, fbu: 18, rx: -36, ry: -86, wa: -70, lx: 28, ly: -92, el: -1, wind: 0.6 }); D('ldA', { two: 0, hx: -2, hy: -36, cx: 4, cy: -51, cl: 22, ff: 24, fb: -20, rx: -28, ry: -64, wa: -104, lx: 24, ly: -44, wind: 0.8 }); D('mine', { two: 0, hy: -53, cx: 2, cl: 8, rx: 36, ry: -76, wa: -6, hk: -6, er: 1, lx: -18, ly: -56, el: -1, ff: 30, fb: -20, wind: 1.7, tip: -4 }); D('mineB', { two: 0, cl: -16, cx: -10, hx: -6, rx: -30, ry: -104, wa: -70, lx: 30, ly: -88, er: 1, ff: 28, fb: -18, tip: -13, wind: 1.5 });
  // ---- THE BIG ONE: the last coil, his ankle, one step backwards; down its spine, throwing without looking
  // THE BIG ONE, first: he knocks for it. Up, down on the end of it, and he has a listen
  W('knA', { hy: -57, cy: -75, cl: -11, cx: -10, rx: -31, ry: -100, wa: -96, hk: 4, ff: 30, ffu: 6, lx: 25, ly: -70, co: 0, tip: -6, wind: 1.3 }); W('knB', { hx: -7, hy: -44, cx: -4, cy: -61, cl: 9, rx: -31, ry: -66, wa: -92, hk: 7, ff: 32, fb: -20, lx: 16, ly: -50, co: 0, tip: 12, wind: 1.7, da: 3 }); W('knL', { cl: 7, cx: -3, tip: 15, lx: 19, ly: -90, el: -1, co: 0, hat: 0.4, wind: 0.8, rx: -32, ry: -71, wa: -95 });
  W('knC', { hy: -59, hx: -8, cx: -15, cy: -76, cl: -20, rx: -27, ry: -112, wa: -99, hk: 2, ff: 33, ffu: 11, fb: -20, lx: 32, ly: -88, co: 0, tip: -12, wind: 1.7, da: -8 }); W('knD', { hx: -9, hy: -35, cx: -3, cy: -51, cl: 17, rx: -30, ry: -64, wa: -90, hk: 9, ff: 36, fb: -25, lx: 22, ly: -40, co: 0, tip: 18, wind: 2, da: 7 });
  W('ulL', { tip: 17, cl: 8, cx: -3, lx: 25, ly: -66, pl: 1, hp: 0, rx: 8, ry: -52, er: 1, wind: 0.4 }); W('ulK', { hx: -6, hy: -33, cx: 9, cy: -47, cl: 40, tip: 18, rx: 27, ry: -26, lx: 34, ly: -25, er: 1, co: 0, pl: 1, hp: 0, wind: 0.4, ff: 30, fb: -22 }); W('ulU', { cl: -4, cx: -6, tip: -6, rx: -30, ry: -70, lx: 17, ly: -92, el: -1, co: 0, hat: 0.5, wind: 0.5 }); W('ulB', { cl: -30, cx: -16, cy: -73, hx: -8, hy: -56, tip: 8, ffu: 12, ff: 30, rx: -40, ry: -78, wa: -110, lx: 32, ly: -86, co: 0, wind: 0.4, dr: 0, da: 0 });
  D('urA', { two: 0, old: 1, hp: 1, hx: 0, hy: -52, cx: 5, cy: -69, cl: 14, rx: 27, ry: -84, wa: -148, hk: 0, er: 1, lx: -24, ly: -62, el: -1, wind: 2.2, tip: -6 }); D('urC', { hp: 0, rx: -46, ry: -66, er: -1, lx: 26, ly: -64, el: 1, cl: -6, cx: 0 }, P.urA);
  // ---- between his turns: his toes over the front of the door; a hand on its back
  W('toes', { ff: 42, ffu: 1, fb: 2, hx: 6, hy: -53, cx: 0, cy: -72, cl: -12, tip: 15, lx: 28, ly: -70, da: 4 }); W('sea', { hx: -7, cl: 9, cx: -3, cy: -70, tip: 16, lx: 18, ly: -46, hy: -52 }); D('pat', { two: 0, hx: -6, hy: -31, cx: 4, cy: -46, cl: 30, ff: 26, fb: -22, fbu: 6, rx: -26, ry: -62, wa: -97, hk: 7, lx: 27, ly: -9, tip: 14, wind: 0.7 });
}
const WHL_FACE = a5Pal({ h: '#1e1c26', H: '#46434e', J: '#8c8890', N: '#c8c4c4', a: '#5a2c1c', s: '#a05c3a', S: '#d08c5c', T: '#f4c08c', k: '#120a0e', w: '#f4ecdc', i: '#6cd0e8', b: '#b06844' });
const WHL_ROWS = ['hHHaaaaaaaaaaaa..', 'hHJHaasssssssssa.', 'HJHhasJJsssssJJs.', 'HJHhassNNJsJNNss.', 'hHhhasSkkkSkkkSss', 'hHhaasSSikSSikSSs', 'hHhaassbSSSTbSSTs', '.hhaasSbbSSTbbSTs', '.hhaaSSSSSTTTSSs.', '..haasSbSSSTTSbs.', '..aaassSSbSSSbSs.', '...aasssSSSSSss..'];
const WHL_CURL = [[-120, 9], [-104, 0], [-96, -20], [-86, -44], [-70, -62], [-50, -67], [-37, -58], [-34, -49], [-45, -53], [-55, -47], [-59, -34], [-52, -20], [-36, -12], [-8, -9], [30, -7], [60, 0], [74, 9]], WHL_FLAT = [[-84, 9], [-79, 4], [-74, 1], [-68, -2], [-63, -4], [-57, -6], [-50, -7.5], [-42, -9], [-36, -9.6], [-30, -10], [-22, -11], [-10, -12], [6, -13], [38, -14], [52, -9], [66, 1], [80, 9]];

function whlRig(p) {
  const d = p.drop || 0, on = p.dr > 0.5, G = { D: clbFrame({ x: p.dx, y: p.dy }, p.da), C: clbFrame({ x: p.cx, y: p.cy + d }, p.cl + (p.lean || 0)), H: { x: p.hx, y: p.hy + d } }; let { ff, fb, ffu, fbu } = p;
  // running: his feet go round by themselves
  if (!on && p.wg > 0.05 && !(p.sit > 0.5)) { const a = p.wk * TAU, g = p.wg; ff = lerp(ff, 21 * Math.cos(a), g); fb = lerp(fb, -21 * Math.cos(a), g); ffu = lerp(ffu, 15 * Math.max(0, -Math.sin(a)), g); fbu = lerp(fbu, 15 * Math.max(0, Math.sin(a)), g); G.H.y += 2.4 * Math.abs(Math.cos(a)) * g; }
  G.fF = G.D(ff, -2.5); G.fB = G.D(fb, -4.5); G.fF.y -= ffu; G.fB.y -= fbu; G.uF = ffu; G.uB = fbu;          // (the ankles)
  const L = (h, f, s) => a5Ik(h, { x: f.x, y: f.y - 2.6 }, 19.2, 19, s); [G.kF, G.aF] = L({ x: G.H.x + 3.5, y: G.H.y + 1 }, G.fF, -1); [G.kB, G.aB] = L({ x: G.H.x - 3, y: G.H.y + 1 }, G.fB, -1); G.fF = { x: G.aF.x, y: G.aF.y + 2.6 }; G.fB = { x: G.aB.x, y: G.aB.y + 2.6 };
  G.sR = G.C(-12, -7.5); G.sL = G.C(11, -8.5); [G.eR, G.hR] = a5Ik(G.sR, [p.rx, p.ry + d], 15.5, 15, p.er > 0 ? 1 : -1); G.pl = p.pl > 0.5; G.held = p.hp > 0.5 && !G.pl;
  G.w = G.pl ? castAt(on ? G.D(-37, -52) : { x: -37, y: -67 }, -94) : castAt(G.hR, p.wa); G.K = G.pl ? k => k : k => k - p.hk;
  { const t = G.held && p.two > 0.5 ? G.w(G.K(p.lk)) : { x: p.lx, y: p.ly + d }; [G.eL, G.hL] = a5Ik(G.sL, [t.x, t.y], 15, 14.6, p.el > 0 ? 1 : -1); }
  G.n = G.C(1.5, -14); G.hd = { x: G.n.x + p.nx, y: G.n.y + p.ny }; return G;          // (the middle of his face)
}
function whlDoor(p, G) {
  const R = WHL, q = (x, y) => G.D(x, y), A = q(-47, 4), B = q(39, 4), C = q(47, -7), E = q(-38, -7), a = p.da * D2R;
  a5Mass([['p', [B, C, q(47, -2), q(39, 9.5)], 3, 0.3]], R.wood, { grain: 0.1, dir: 1.6, amb: 0.02 });
  a5Mass([['p', [A, E, C, B], 2.4, 0.3]], R.wood, { dir: a, len: 26, wid: 1.3, grain: 0.26, amb: 0.26, seed: 6, at: q(0, 0) });
  // its two panels, sunk; the rail between them; a round window in brass
  for (const [x0, x1] of [[-39, -9], [18, 35]]) { const f = (x, y) => q(x + (4 - y) * 0.75, y), P = [f(x0, 1.6), f(x1, 1.6), f(x1, -4.8), f(x0, -4.8)]; a5Ln([P[3], P[2]], R.wood.t[0], false); a5Ln([P[0], P[3]], R.wood.t[0], false); a5Ln([P[0], P[1]], R.wood.t[5], false); a5Ln([P[1], P[2]], R.wood.t[4], false); a5Ln([clbOff(P[3], 1, 1), clbOff(P[2], -1, 1)], R.wood.t[1], false); }
  { const c = q(6, -1.6); prPart(); prEll(c, 9.6, 4.6, R.brass); a5Mass([['p', a5Sp([[c.x - 6.4, c.y], [c.x, c.y - 2.7], [c.x + 6.4, c.y], [c.x, c.y + 2.7]], 5), 2, 0.4]], R.glass, { grain: 0, amb: 0.1 }); a5Ln([[c.x - 3, c.y - 1], [c.x + 1, c.y - 2]], R.glass.t[4], false); }
  a5Mass([['p', [A, B, q(39, 9.5), q(-47, 9.5)], 3, 0.35]], R.wood, { dir: a, len: 30, wid: 1.2, grain: 0.3, amb: 0.02, gain: 0.5, seed: 9, at: q(0, 0) }); a5Ln([A, B], R.wood.t[4], false);
  for (const x of [-34, 26]) { prPart(); prCap(q(x - 3, 6), q(x + 3, 6), 1.2, 1.2, R.brass); }
  prPart(); prCap(q(-18, 2.6), q(-18, 6.6), 1.3, 1.6, R.steel); prPart(); prEll(q(-18, 1.6), 2, 1.6, R.brass); return q(43, 1);          // (the ring in its nose)
}
function whlWave(p, G, front) {
  const D = G.D, k = clamp(p.wv, 0, 1), big = k > 0.45, T = A5SEA;
  if (!front) {
    const P = a5Sp(WHL_FLAT.map((q, i) => { const c = WHL_CURL[i], h = [q[0] + (c[0] - q[0]) * k, q[1] + (c[1] - q[1]) * k]; if (!i || i === 16 || (i === 7 && k > 0.4)) h.push(1); return h; }), 5), m = v => v.map(([x, y]) => [lerp(x * 0.7, x, k), y * Math.max(0.2, k)]);
    a5Mass([['p', P, 13, 0.62]], T, { soft: 0, dir: big ? (x, y) => (x < -30 ? Math.atan2(y + 38, x + 38) + Math.PI / 2 : 0.05) : -0.08, len: 20, wid: 1.5, grain: 0.32, amb: 0.08, gain: 0.5, seed: 5 + (p.tm % 3), folds: big ? [{ p: m([[-90, 4], [-80, -26], [-64, -47], [-46, -57]]), w: 5, d: 0.3, end: 0.2 }, { p: m([[-76, 6], [-69, -20], [-58, -44]]), w: 5, d: 0.26, end: 0.3 }] : [{ p: [[-78, 5], [-40, -3], [10, -5], [50, -3]], w: 4, d: 0.22, end: 0 }] });
    if (big) { const at = i => { const q = WHL_FLAT[i], c = WHL_CURL[i]; return [lerp(q[0], c[0], k), lerp(q[1], c[1], k)]; }; a5Foam([at(3), at(4), at(5), at(6), at(7)], A5FOAM, { r: 3.5 * k, gap: 0.06, seed: 4 + p.tm % 4 }); a5Spray({ x: at(5)[0], y: at(5)[1] + 4 }, 44, 70 * k, 34 * k, 5 + p.tm % 5); }
    return;
  }
  // the water in front of the door: it breaks along its near edge and where the nose cuts it
  const a = D(-50, 9), b = D(-10, 11), c = D(30, 10), e = D(46, 7), s = p.tm % 4;
  a5Mass([['p', a5Sp([[a.x - 22, 11, 1], [a.x - 8, a.y + 3], [a.x + 8, a.y + 1], [b.x, b.y + 1.5], [c.x, c.y + 1], [e.x + 4, e.y + 2], [e.x + 18, e.y + 9], [e.x + 30, 11, 1]], 5), 9, 0.6]], T, { soft: 0, dir: 0.03, len: 17, wid: 1.3, grain: 0.34, amb: 0.1, gain: 0.5, seed: 12 + s });
  a5Foam([[a.x - 7, a.y + 3], [a.x + 12, a.y + 1.6], [b.x, b.y + 1.6], [c.x, c.y + 1]], A5FOAM, { r: 1.9, gap: 0.26, seed: 3 + s }); a5Foam([[c.x - 2, c.y + 1], [e.x, e.y], [e.x + 10, e.y + 1], [e.x + 19, e.y + 8]], A5FOAM, { r: 2.9 + 0.8 * k, gap: 0.08, seed: 7 + s }); a5Spray({ x: e.x + 8, y: e.y }, 18 + Math.round(18 * k), 34, 16 + 12 * k, 6 + s);
}
// the rope that goes from the door's nose down to the whale, tight, with the water jumping where it goes in
function whlTow(p, N) { const e = { x: N.x + 31, y: 1 }; a5Rope([N, [N.x + 11, N.y + 4], [N.x + 22, lerp(N.y, 1, 0.62)], e], 1.1, WHL.rope); prPart(); prCap(clbOff(N, -1.5, -1.5), clbOff(N, 1.5, 2), 1.8, 1.8, WHL.rope); prPart(); prEll(clbOff(N, -0.5, 0), 1, 1, WHL.brass); a5Spray({ x: e.x + 1, y: 1 }, 12, 14, 9, 3 + (p.tm % 3)); }
// the harpoon and its ribbons, about a frame w with K (how far along). part 1: what streams behind; part 2: the thing itself. o.old: one of the whale's
function whlHarpoon(w, K, ang, part, o = {}) {
  const R = WHL, k0 = K(-44), k1 = K(27), W = o.wind ?? 1, tm = o.tm || 0, old = o.old, iron = old ? R.rust : R.steel;
  if (part === 1) {
    const L0 = old ? [[31, o.c || 0, 24, 1.8, 1.4]] : [[33, 2, 25, 1.7, 2.5], [36, 0, 37, 2.1, 0], [31, 1, 31, 1.8, 1.4], [27, 4, 40, 1.9, 3.6], [23, 3, 24, 1.6, 4.6]];
    L0.forEach(([k, c, L, wd, ph], i) => { const a = w(K(k)), n = 5, P = [a], dir = ((o.back ?? 174) - (i - 2) * (o.fan ?? 11)) * D2R; for (let j = 1; j <= n; j++) { const u = j / n, wv = Math.sin(ph + u * 5.2 - tm * 0.9) * (1.6 + 4.4 * u / Math.max(1, W)); P.push({ x: a.x + Math.cos(dir) * L * u * (0.9 + 0.3 * W) - Math.sin(dir) * wv, y: a.y + Math.sin(dir) * L * u - Math.cos(dir) * wv + 5 * u * u / W }); } a5Ribbon(P, wd, R.rib[c], { twist: 5.5, ph, W: u => 1 - 0.35 * u }); }); return;
  }
  a5Mass([['c', w(k0), w(k1), 1.5, 1.7]], R.ash, { soft: 0, dir: ang * D2R, len: 12, wid: 1, grain: 0.3, amb: old ? 0.08 : 0.22, at: w(0), seed: 3 }); prPart(); prCap(w(k0 - 1), w(k0 + 4), 1.8, 1.7, iron); prPart(); prCap(w(k0 + 1, -2), w(k0 + 1, 2), 0.9, 0.9, R.brass);
  // the iron: a long neck, two small shoulders and a leaf with a rib down the middle
  a5Mass([['c', w(K(24)), w(K(41)), 2.2, 1.5]], iron, { soft: 0, grain: 0, amb: 0.12 }); const e = K(39), leaf = [[0, 0.6], [2, 3.6], [6, 6.0], [11, 6.4], [17, 5.0], [23, 2.9], [29, 0]], up = leaf.map(([k, s]) => w(e + k, -s)), dn = leaf.slice(0, -1).reverse().map(([k, s]) => w(e + k, s)), at = w(e + 12), nx = w(e + 12, -1), lit = (nx.x - at.x) * A5L.x + (nx.y - at.y) * A5L.y > 0 ? -1 : 1;
  a5Mass([['p', a5Sp(up.concat(dn).map((q, i) => (i === 6 ? [q.x, q.y, 1] : q)), 5), 4, 0.7]], iron, { grain: old ? 0.3 : 0, soft: 0, amb: 0.16, gain: 0.4, tone: (x, y) => { const s = ((x + 0.5 - at.x) * (nx.x - at.x) + (y + 0.5 - at.y) * (nx.y - at.y)) * -lit; return s > 0.4 ? -0.2 : s > -1 ? 0.1 : 0.32; } }); a5Ln([w(e + 1), w(e + 26)], iron.t[1], false); a5Ln([w(e + 3, lit), w(e + 25, lit * 0.6)], iron.t[5], false); for (const s of [-1, 1]) { prPart(); prCap(w(e - 1, s * 1), w(e - 4.5, s * 4.6), 1.1, 0.6, iron); }
  // nine years of ribbon, wound round and round the neck (one year of it, on an old one)
  (old ? [o.c || 0, o.c || 0, o.c || 0] : [0, 1, 2, 0, 3, 1, 4, 2, 0]).forEach((c, i) => { const k = K((old ? 28 : 21) + i * 1.9), bulge = (old ? 1.8 : 2.9) + 0.8 * Math.sin(i * 1.7); a5Mass([['c', w(k + 0.6, -bulge), w(k - 0.6, bulge), 1.25, 1.25]], R.rib[c], { grain: 0, soft: 0, amb: 0.26 }); }); const kn = w(K(29), 3.4); prPart(); prEll(kn, 2, 1.7, R.rib[old ? o.c || 0 : 0]);
}
function whlHat(p, G) {
  const f = clbFrame({ x: G.hd.x + p.hat, y: G.hd.y + 3.6 * p.hat }, p.tip - 3 + 5 * p.hat), R = WHL.hat, b = f(0, 0);
  a5Mass([['p', a5Sp([f(-9.5, -7), f(-10.5, -13), f(-7.5, -19), f(-1, -20), f(3, -18.4), f(7.5, -19.4), f(11.4, -14), f(11.6, -7)], 5), 8, 0.9]], R, { soft: 0, dir: 1.35, len: 9, wid: 1.4, grain: 0.18, seed: 4, at: b, folds: [{ p: [f(1.5, -19), f(1.8, -14), f(-1, -10)], w: 4, d: 0.34 }] });
  a5Mass([['c', f(-10, -8.6), f(11.6, -8.6), 1.5, 1.5]], WHL.rope, { soft: 0, grain: 0.2, amb: 0.1, dir: 0.6, len: 3, wid: 1 }); { prPart(); prNoRim(); prCap(f(6.4, -9.6), f(8.4, -7.2), 0.9, 0.9, WHL.rope); }
  const w = 1.2 * p.wind;
  a5Mass([['p', a5Sp([f(-25 - w, -8 - w * 1.6), f(-15, -8.4), f(0, -8.8), f(13, -8.4), f(23, -4.2), f(25, -1.6), f(19, -1.4), f(9, -3.2), f(-4, -3.4), f(-15, -4), f(-23 - w, -5.6 - w)], 5), 4, 0.62]], R, { soft: 0, dir: 0.05, len: 13, wid: 1.2, grain: 0.22, amb: 0.17, seed: 8, at: b, folds: [{ p: [f(-19, -6.8), f(-4, -5.6), f(12, -5.6)], w: 2.2, d: 0.16, end: 0 }] });
}
function whlPaint(p) {
  const G = whlRig(p), R = WHL, C = G.C, H = G.H, W = p.wind, on = p.dr > 0.5, h = (x, y) => ({ x: H.x + x, y: H.y + y }), sw = Math.sin(p.tm * 0.7) * 1.5, st = p.sit > 0.5; prBegin(-122, -174, 122, 26); let nose = null, ang = G.pl ? -94 : p.wa, hw = { wind: W, tm: p.tm, old: p.old > 0.5 && !G.pl, back: G.held && Math.cos(ang * D2R) > 0.6 ? 178 : 172, fan: W > 1.5 ? 6 : 12 };
  if (on) { whlWave(p, G, false); nose = whlDoor(p, G); }
  if (G.held || G.pl) whlHarpoon(G.w, G.K, ang, 1, hw); if (G.pl) whlHarpoon(G.w, G.K, ang, 2, hw);
  // the far side of the coat: what it is lined with
  { const L = [h(-8, -6), h(8, -5), h(10 - 1.5 * W, 8), [h(5 - 5 * W, 26).x, h(5 - 5 * W, 26).y, 1], h(-5 - 7 * W, 26 - W), [h(-12 - 12 * W, 20 - 3 * W).x, h(-12 - 12 * W, 20 - 3 * W).y, 1], h(-14, 4)]; a5Mass([['p', a5Sp(L, 5), 6, 0.6]], R.coatF, { soft: 0, dir: 1.9, len: 14, wid: 1.8, grain: 0.2, amb: 0.02, gain: 0.5, at: H }); a5Mass([['p', a5Sp([h(8, -4), h(10 - 1.5 * W, 8), [h(5 - 5 * W, 26).x, h(5 - 5 * W, 26).y, 1], h(6 - 1.8 * W, 12), h(5, 0)], 5), 2, 0.5]], R.lining, { soft: 0, dir: 1.8, len: 6, grain: 0.2, amb: 0.1 }); }
  const arm = (s, e, hd, M, f) => { a5Mass([['c', s, e, 6.6, 6.0], ['c', e, clbMix(e, hd, 0.8), 6.0, 5.4]], M, { soft: f ? 0 : 1, dir: Math.atan2(e.y - s.y, e.x - s.x), len: 8, wid: 1.8, grain: 0.14, amb: f ? 0.1 : 0.11, at: s, seed: f ? 3 : 7, folds: [{ p: [clbOff(clbMix(s, e, 0.75), -5, -2), clbMix(s, e, 0.95), clbOff(e, 5, 1)], w: 3, d: 0.26, sp: false }, { p: [clbOff(clbMix(s, e, 0.35), -5, 0), clbOff(clbMix(s, e, 0.62), 3, 1)], w: 3, d: 0.22, sp: false }] }); const u = castAt(clbMix(e, hd, 0.74), Math.atan2(hd.y - e.y, hd.x - e.x) / D2R); a5Mass([['c', u(0, -4.2), u(0, 4.2), 2.6, 2.6]], f ? R.coatF : R.coat, { soft: 0, grain: 0.1, amb: 0.26 }); a5Mass([['c', u(3.4, -3.4), u(3.4, 3.4), 1.3, 1.3]], R.fleece, { soft: 0, grain: 0.3, len: 2, wid: 1, amb: 0.2 }); };
  arm(G.sL, G.eL, G.hL, R.coatF, true); const both = G.held && p.two > 0.5; if (!both && !(p.co > 0.5)) a5Hand(G.hL, Math.atan2(G.hL.y - G.eL.y, G.hL.x - G.eL.x) / D2R, R.skin, 0.95);
  // his legs: rolled trousers, bare shins, bare feet
  const legs = () => { for (const [hp, k, a, f, u, far] of [[h(3.5, 1), G.kF, G.aF, G.fF, G.uF, 1], [h(-3, 1), G.kB, G.aB, G.fB, G.uB, 0]]) {
    const m = clbMix(k, a, 0.34), c = clbMix(k, a, 0.42), g = Math.atan2(a.y - k.y, a.x - k.x), n = castAt(c, g / D2R), run = !on && p.wg > 0.4; a5Limb(k, clbMix(k, a, 0.5), a, 3.7, 3.7, 2.1, R.skin, { soft: 0, grain: 0.1, amb: far ? 0.12 : 0.2 }); a5Foot(f, R.skin, 0.98, (on ? p.da : 0) + (far && !run ? (u > 5 ? -u * 2.6 : u * 2) : u * 5)); a5Limb(hp, k, m, 6.2, 5.0, 4.7, R.pants, { soft: 0, amb: far ? 0.1 : 0.2, seed: far ? 2 : 5, folds: [{ p: [clbOff(k, -4, -3), clbOff(k, 1, 0), clbOff(k, 4, 3)], w: 3, d: 0.28 }] }); a5Mass([['c', n(0, -3.8), n(0, 3.8), 2, 2]], R.pants, { soft: 0, grain: 0.2, amb: 0.36, dir: g + 1.57, len: 4 });
  } }; if (!st) legs();
  // the coat: the chest and the near skirt in one, blown back off his legs
  const hem = st ? h(-24 - 6 * W, 11) : h(-20 - 14 * W, 25 - 8 * W + sw), hem2 = st ? h(-6, 13) : h(-3 - 7 * W, 27 - 1.5 * W), sk = st ? [h(-14, 0), h(-19, 6), [hem.x, hem.y, 1], h(-15, 12), [hem2.x, hem2.y, 1], h(1, 7)] : [h(-14, 0), h(-17 - 5 * W, 11 - 2 * W), [hem.x, hem.y, 1], h(-14 - 8 * W, 24 - 3 * W), [hem2.x, hem2.y, 1], h(1 - 1.5 * W, 14)];
  a5Mass([['p', a5Sp([C(-9, -13), C(-17, -9), C(-19, 0), C(-16.5, 9), ...sk, h(5, 3), C(16.5, 12), C(18.5, 2), C(16, -8), C(9, -13)], 5), 10, 0.86]], R.coat, {
    dir: (x, y) => (y > H.y - 2 ? Math.atan2(18, -10 - 9 * W) : 1.5 + (x - p.cx) * 0.012), len: 13, wid: 2.1, grain: 0.17, amb: 0.09, gain: 0.6, at: H, seed: 2,
    folds: st ? [{ p: [C(4, -11), C(6.4, 0), C(5, 12)], w: 3.4, d: 0.34, end: 0.2 }, { p: [C(-17, 3), C(-8, 8), C(1, 8)], w: 4, d: 0.26 }] : [{ p: [C(4, -11), C(6.4, 0), C(5, 12), h(1, 14), h(-4 - 5 * W, 26)], w: 3.4, d: 0.34, end: 0.2 }, { p: [h(-7, 1), h(-12 - 4 * W, 12), h(-18 - 10 * W, 23 - 5 * W)], w: 5, d: 0.36, end: 0.3 }, { p: [h(-13, -1), h(-18 - 4 * W, 9 - W), h(-20 - 11 * W, 18 - 6 * W)], w: 4, d: 0.28, end: 0.4 }, { p: [C(-17, 3), C(-8, 8), C(1, 8)], w: 4, d: 0.26 }, { p: [C(16, 1), C(11, 6), C(7, 6)], w: 3.4, d: 0.24 }] });
  if (!st) { a5Mass([['p', a5Sp([[hem.x, hem.y, 1], h(-14 - 8 * W, 24.4 - 3 * W), [hem2.x, hem2.y, 1], h(-6 - 7 * W, 29 - 1.8 * W), h(-15 - 8 * W, 27.6 - 3.4 * W)], 5), 3, 0.5]], R.lining, { soft: 0, dir: 0.2, len: 5, grain: 0.2, amb: 0.16 }); prPart(); a5Ln([[hem.x + 1.5, hem.y - 0.5], h(-14 - 8 * W, 22.6 - 3 * W), [hem2.x - 1, hem2.y - 1.4]], R.coat.t[5]); }
  // toggles of whalebone, the rope he wears for a belt with its two ends flying
  for (const y of [-5, 1.5, 8]) { const q = C(8.6 + y * 0.02, y); a5Ln([clbOff(q, -4.5, -0.6), clbOff(q, 4, 0.4)], R.coat.t[0], false); prPart(); prCap(clbOff(q, -2.2, -0.9), clbOff(q, 1.8, 0.8), 1.0, 0.9, R.bone); }
  { const a = h(-15.5, -4.5), b = h(-3, -0.6), c = h(9, -3.4); a5Rope([a, b, c], 1.7, R.rope, 3.4); if (!st) { const k = h(6, -2); a5Rope([k, h(1 - 3 * W, 6), h(-3 - 7 * W, 10 + sw), h(-7 - 10 * W, 9)], 1, R.rope); a5Rope([k, h(3 - 2 * W, 9), h(-2 - 5 * W, 17)], 1, R.rope); prPart(); prEll(k, 2.7, 2.3, R.rope); prDot(k, R.rope.t[0]); } }
  if (st) legs();
  // the collar's inside, his hair blowing out behind, his face, the collar's front up to his eyes, the string, the hat
  const lean = p.cl + (p.lean || 0), N = clbFrame(G.hd, lean * 0.4 + p.tip * 0.4), hd = G.hd;
  a5Mass([['p', a5Sp([N(-14, 12), N(-15.5, 1), N(-12, -5), N(-2, -6), N(9, -5), N(14, 0), N(12, 12)], 5), 6, 0.5]], R.fleece, { soft: 0, dir: 1.5, len: 4, wid: 1.6, grain: 0.36, amb: 0.02, gain: 0.46, seed: 3, at: hd });
  for (const [x, y, L, a, s] of [[-7, -3, 17, 176, 1], [-7, 0, 14, 166, 2], [-6, 3, 11, 152, 3], [-8, -5, 12, 188, 4]]) { const o = N(x, y), P = [o]; for (let j = 1; j <= 4; j++) { const u = j / 4, g = (a + 16 * Math.sin(u * 3 + s + p.tm * 0.8)) * D2R; P.push({ x: o.x + Math.cos(g) * L * u * (0.7 + 0.3 * W), y: o.y + Math.sin(g) * L * u * 0.8 + 2 * u }); } a5Ribbon(P, 2.3, R.hair, { W: u => 1 - 0.8 * u, end: 0, ph: s }); }
  a5Map(WHL_ROWS, WHL_FACE, hd.x, hd.y, 9, 5, p.tip);
  a5Mass([['p', a5Sp([N(-15, 14), N(-16.5, 4), [N(-15.5, -2).x, N(-15.5, -2).y, 1], N(-8, 3.8), N(2, 5.6), N(8, 4.2), [N(14.5, -1).x, N(14.5, -1).y, 1], N(15.5, 6), N(12, 14.5), N(0, 16)], 5), 6, 0.8]], R.coat, { soft: 0, dir: 1.5, len: 8, wid: 1.8, grain: 0.16, amb: 0.12, gain: 0.62, seed: 5, at: hd, folds: [{ p: [N(4.5, 7.6), N(5.4, 11), N(4, 16)], w: 3.4, d: 0.36, end: 0.2 }, { p: [N(-13, 1), N(-8, 8), N(0, 13)], w: 3.6, d: 0.28 }] });
  a5Ln([N(-14.4, -1), N(-8, 4.4), N(2, 6.2), N(8, 4.8), N(13.6, -0.2)], R.coat.t[5]);
  { const kn = N(3.4, 14); prPart(); prNoRim(); for (const q of [N(-11, -4), N(12, -4)]) prLine(q, kn, R.bone.t[2]); prLine(kn, clbOff(kn, -3 - W, 5), R.bone.t[2]); prLine(kn, clbOff(kn, 1 - W, 6), R.bone.t[1]); prPart(); prEll(kn, 1.4, 1.2, R.bone); }
  whlHat(p, G);
  // in his far hand, the line, coiled; the near arm and the harpoon in its fist
  if (p.co > 0.5 && !both) { const c = G.hL; for (let i = 0; i < 3; i++) a5Rope(Array.from({ length: 11 }, (_, k) => { const a = k / 10 * TAU - 1.57; return [c.x + 0.6 + (i - 1) * 1.7 + Math.cos(a) * (6 - i * 0.9), c.y + 9.5 + i * 0.8 + Math.sin(a) * (10 - i * 0.6)]; }), 0.95, R.rope); if (nose) a5Rope([[c.x + 2, c.y + 15], [c.x + 8, c.y + 22], [c.x + 16, c.y + 24], [nose.x - 2, nose.y - 1]], 0.85, R.rope); a5Palm(c, 90, R.skin, 0.98, -1); a5Grip(c, 90, R.skin, 0.98, -1, 1); }
  arm(G.sR, G.eR, G.hR, R.coat, false);
  if (G.held) { a5Palm(G.hR, p.wa, R.skin, 1.08, -1); whlHarpoon(G.w, G.K, p.wa, 2, hw); a5Grip(G.hR, p.wa, R.skin, 1.08, -1, 1); if (both) { a5Palm(G.hL, p.wa, R.skin, 0.9, 1); a5Grip(G.hL, p.wa, R.skin, 0.98, -1, 1); } } else a5Hand(G.hR, Math.atan2(G.hR.y - G.eR.y, G.hR.x - G.eR.x) / D2R, R.skin, 1.08);
  if (on) { whlWave(p, G, true); whlTow(p, nose); a5Dissolve(1, 11, 5); } else PR.oy += WHL_OFF;
}

// the door without him
function whlDoorFly(ang) { const p = Object.assign({}, WHL_POSES.idle, { tm: 0, da: ang }), G = whlRig(p); whlDoor(p, G); a5Dissolve(1, 11, 5); a5Light(); }
function whlDoorOnly(tm) { const p = Object.assign({}, WHL_POSES.idle, { tm, da: 1 + 2 * Math.sin(tm * 1.57) }), G = whlRig(p); whlWave(p, G, false); const n = whlDoor(p, G); whlWave(p, G, true); whlTow(p, n); a5Dissolve(1, 11, 5); a5Light(); }
const WHL_MIX = (p, P, k) => { if (k <= 0) return; for (const n in P) if (typeof P[n] === 'number' && typeof p[n] === 'number' && !['tm', 'fl', 'wk', 'wg', 'hid', 'roll', 'piv', 'dr'].includes(n)) p[n] = lerp(p[n], P[n], k); }, whlBump = (s, a, b, c, d) => smooth(clamp((s - a) / (b - a), 0, 1)) * (1 - smooth(clamp((s - c) / (d - c), 0, 1)));
// is he on it, z seconds into what he's doing
function whlAboard(u, a, z) {
  const S = a && a.sf; if (!S) return !u.whlUp; const w = z - ((a.lastL || a.t0) - a.t0); if (a.id === 'whlMine') return z < S.off; if (a.id === 'whlCut') return !u.whlUp && (z < S.off || (a.done && w > 0.5 + 0.66 * 0.92)); if (a.id === 'whlBig') return S.up && z < 0.86 ? false : z < S.off + 0.02 || z >= S.up2 + 0.12; return !u.whlUp;
}
a5Art('whaler', WHL_POSES, whlPaint, { rim: '#bcdcff', piv: 62, hitY: 62, stride: 46, smooth: { hold: { wa: 0.5, tip: 0.8 } },
  // he rides it: up and down on the swell with his knees doing the work. Now and then his toes go over the front, or he has a look at the water
  live(p, q, k, v) {
    const on = !(v && v.whlOff), s = Math.sin(q * 1.3), c = Math.sin(q * 1.3 - 0.8);
    if (on) { const z = q % 13; WHL_MIX(p, WHL_POSES.toes, whlBump(z, 3.6, 4.3, 6.6, 7.2) * k); WHL_MIX(p, WHL_POSES.sea, whlBump(z, 9, 9.6, 11.4, 12) * k); p.dy += 2 * s * k; p.da += 2.8 * c * k; for (const n of ['hy', 'cy', 'ry', 'ly']) p[n] += 1.5 * s * k; p.hx -= 1.4 * c * k; p.cx += 0.8 * c * k; p.cl -= 2 * c * k; p.wa -= 2.4 * c * k; }
    else { const z = q % 11; WHL_MIX(p, WHL_POSES.pat, whlBump(z, 6, 6.5, 8.2, 8.7) * k); if (z > 6.5 && z < 8.2) p.ly += 5 * Math.max(0, Math.sin((z - 6.5) * 11)) * -k; p.hy += 1.2 * s * k; p.cy += 1.3 * s * k; p.ry += 1.2 * s * k; p.ly += 1.2 * s * k; p.cl += 1.4 * c * k; if (z < 4.6) p.ffu += 5 * Math.max(0, Math.sin(z * 6.8)) * k; }
  },
  state(v, p, t, a) {
    const F = View.F, u = v.u, S = a && a.sf; let z = 0; if (v.whlF !== F) { v.whlF = F; v.whlOff = !!u.whlUp; v.whlTc = -9; v.whlDoor = null; v.whlFl = null; v.whlDone = {}; } if (S) { const C = jgClock(v, a, t); z = C.w >= 0 && a.done ? a.lastL - a.t0 + C.w : C.s; } v.whlZ = z; v.stir = null; v.whlSz = S ? z : null;
    const on = u.down ? !v.whlOff : whlAboard(u, a, z); if (on === v.whlOff) { v.whlOff = !on; v.whlTc = t; v.whlDoor = on ? null : { x: u.x, y: u.y, t0: t, how: a ? a.id : '', a }; } const off = !on, since = t - v.whlTc; p.dr = on ? 1 : 0;
    if (off) { p.da = 0; p.dx = 0; p.dy = -15; if (since < 0.2) v.lift = (v.lift || 0) - WHL_OFF * (1 - since / 0.2); } else if (since < 0.14) v.lift = (v.lift || 0) + WHL_OFF * (1 - since / 0.14);
    // where his harpoon is: in his hand, in the air, or left standing
    let gone = false; const w = S && a.done ? z - (a.lastL - a.t0) : -1; if (S) { if (a.id === 'whlMorning') gone = z >= S.go && w < 1.26; if (a.id === 'whlBack') gone = z >= S.go && z < S.ca; } const own = S && (a.id === 'whlOld' || (off && ['whlRope', 'whlSlack'].includes(a.id))) && !(a.id === 'whlOld' ? z < 0.24 || w > 1.42 : z < 0.14 || w > 1.2);
    if (gone) { p.hp = 0; p.two = 0; } else if (S && ['whlMorning', 'whlBack'].includes(a.id) && z > 0.1) p.hp = 1; if (off && p.pl > 0.5) { p.pl = 0; p.hp = 0; } if (own && !(p.old > 0.5)) p.hp = 0; v.whlPole = own ? { x: u.x + 26, y: u.y - 1 } : null;
    if (S && a.id === 'whlBig') {
      if ((z >= S.hid[0] && z < S.hid[1]) || (z >= S.hid2[0] && z < S.hid2[1]) || (z >= S.hid3[0] && z < S.hid3[1])) p.hid = 1; if (z >= S.on2 && z < S.up2 + 0.14) { const q = whlOvHim(z - S.b2); p.roll = clamp(q.a / D2R, -44, 44); p.piv = 2; p.wg = Math.max(p.wg, 1); } if (z > S.off + 0.24 && z < S.b + 0.6) v.clipY = osRail(clamp(v.x, 0, 640)) - 1; if (z > S.off && z < S.last) v.shK = 0;
      if (z >= S.hid[1] && z < S.gone + 0.1) { const q = whlSpine(S.b, z, whlRun(S.b, z)); p.roll = clamp(q.a / D2R, -34, 40); p.piv = 2; p.wg = Math.max(p.wg, 1); p.wk = z * 3.1; v.sfW = true; } else if (z >= S.gone && z < S.hid2[0]) p.roll = -40 * (z - S.gone) / 0.36;
    }
    if (S && S.blow && z > S.blow.t0 && z < S.blow.t2) v.shK = 0; if (S && a.id === 'whlSlide' && z > S.sit && w < 0.42) { p.wg = 0; const y = p.fl; void y; p.roll = -14 * clamp((z - S.sit) / 0.12, 0, 1) * (1 - clamp((z - S.sit) / 0.7, 0, 1)); p.piv = 10; }
    if (v.whlAr != null && F.arrive && t < (F.arrive[u.id] ?? -9) + ARRIVE.whaler.len) { p.fl = v.whlAr > 0.84 && v.whlAr < 1.86 ? 0 : 1; if (v.whlAr < 1.9) v.shK = 0.4; }
    if (v.whlFx) v.whlFx(v, p, t, a, z);
    // his hands and the ends of what's in them, on the stage
    const G = whlRig(p), o = on ? 0 : WHL_OFF, W = q => jgWorld(v, p, { x: q.x, y: q.y + o }); v.whlH = W(G.hR); v.whlHL = W(G.hL); if (G.held) { v.whlT0 = W(G.w(G.K(34))); v.whlT1 = W(G.w(G.K(69))); v.whlB0 = W(G.w(G.K(-20))); v.whlB1 = W(G.w(G.K(-45))); } v.whlHd = W(G.hd); v.whlNs = W(G.D(43, 1));
  },
  art: { tall: 126, wide: 96, front: 30, mass: 2.6, camTall: 132, face: { x: -2, y: -96, size: 46 }, hitX: 2, hurt: (h, p) => ({ cl: p.cl - 15, cx: p.cx - 7, hx: p.hx - 4, tip: p.tip - 13, ffu: p.ffu + 5, ry: p.ry - 4, wa: p.wa - 14, ly: p.ly - 12, da: p.da - 6 }) } });
