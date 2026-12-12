'use strict';
// THE SHADE (stand-in name; the user names him): an optional boss, a humanoid of darkness with two swords, met through
// a road event if the party chooses to fight. Plan 21 (docs/plan/done/21-the-shade.md). FIRST LOOK DRAFTS for approval:
// three looks on the real stage beside the hero, not loaded by the game. tools/shade.html stands them up.
// Drawn like the rival (js/foes/rival.js, js/cast.js): head and coat in pixel letters, limbs, cloth and both blades in
// code so he poses freely. Dark body, one accent each (the duelist owns violet, so none of these use it):
//  A · THE ASHEN TWIN: ash-white hair, a long black coat with white seams, black blades edged in white, black fire.
//  B · THE WOUND-TOUCHED: an old ember-bearer gone dark: black plate cracked with the sky wound's red, red-cored glass blades.
//  C · THE ECLIPSE: hooded, a black mask with a thin gold ring for eyes, a ragged cloak; blades with a gold eclipse rim.
//
//   1-5 hair   a s S skin   e i eye and its glow   c C d D coat   w W trim   b B belt   r R X accent   m M mask   g G gold

const SD_PAD = rows => rows.map(r => (r + '................').slice(0, 16));

const SD_LOOKS = {
  shA: { name: 'The Ashen Twin', pal: {
      1: '#121218', 2: '#34343e', 3: '#6a6a78', 4: '#b4b4c2', 5: '#f0f0f8',
      a: '#4a4250', s: '#8a7e8c', S: '#b8acb8', e: '#06060a', i: '#ffffff',
      c: '#050508', C: '#101016', d: '#1e1e28', D: '#32323e', w: '#7e7e8e', W: '#e6e6f2', b: '#0a0a0e', B: '#24242c' },
    head: [
      '.....11111......',
      '...112333211....',
      '..12344444321...',
      '.1234455544321..',
      '.12345555444321.',
      '1234455444443321',
      '1234454444444421',
      '12344444SSS4S43.',
      '2344344SSSSSSS3.',
      '1344a4sS4SSSSS..',
      '2343a3sS4SSeiS..',
      '1343a3sSSSSSSS..',
      '2433.asSSSSSS...',
      '1342..asSSSS....',
      '.243...asSa.....',
      '..21....aa......'],
    torso: [
      '.....cWdDWc.....',
      '....cCWddWDc....',
      '...cCdDWWDDdc...',
      '..cCdDDdWDDdCc..',
      '..cCdDDdWDDdCc..',
      '..cCdbDdWdDdCc..',
      '..cCdDbWWbDdCc..',
      '...cCdDbWdbDc...',
      '...cCdDdbbDdc...',
      '...cCdDdWDDdc...',
      '....cCdDWdCc....',
      '....bBbWWbBb....',
      '....bBbBWbBb....',
      '...cCdDdWDdCc...',
      '..cCdDDdWDDdCc..',
      '..cCdDc.WDDdCc..'],
    ramps: { coat: ['#050508', '#101016', '#1e1e28', '#32323e'], coatF: ['#030305', '#09090d', '#14141c', '#22222c'],
      trim: ['#4a4a58', '#8a8a9a', '#c8c8d6', '#f4f4fc'], leg: ['#060608', '#121218', '#20202a', '#30303c'], legF: ['#040406', '#0c0c10', '#16161e', '#22222a'],
      boot: ['#030304', '#0e0e12', '#1c1c24', '#2e2e38'], glove: ['#040406', '#121218', '#24242e', '#3a3a46'],
      hair: ['#24242c', '#5a5a68', '#a4a4b2', '#ececf6'], blade: ['#020203', '#0c0c10', '#1a1a22', '#2a2a34'] },
    blade: { len: 27, curve: 0, w: 1.8, edge: ['#ffffff', '#d8d8e8'], core: null, guard: 'trim', smoke: true },
    hairTail: true },

  shB: { name: 'The Wound-Touched', pal: {
      1: '#060508', 2: '#141018', 3: '#262030', 4: '#3e3448', 5: '#5a4e66',
      a: '#5a4a52', s: '#9e8a90', S: '#cab6b8', e: '#1a0204', i: '#ff4a3a',
      c: '#07060a', C: '#16141c', d: '#2a2632', D: '#443e50', w: '#3a0a10', W: '#c41e2a', r: '#6a0e14', R: '#e0302a', X: '#ffb08a',
      b: '#0c0a0e', B: '#2a2430' },
    head: [
      '.....1111.......',
      '...11222211.....',
      '..1223333221....',
      '.122334443221...',
      '.12234444332211.',
      '1223344433332211',
      '12233343S3333321',
      '1223333SSSS3S32.',
      '2233233SSSSSSS2.',
      '1233a3sSSSSSSS..',
      '2232a2sSSSSeiS..',
      '1232a2sSSRSSRS..',
      '2322.asSSSSSS...',
      '1231..asSSSS....',
      '.232...asSa.....',
      '..21....aa......'],
    torso: [
      '....cCDDDDCc....',
      '...cDDdRdDDDc...',
      '..cDDdCdXdCdDc..',
      '.cDDdCddRddCdDc.',
      '.cDdCcdDdDdcCdc.',
      '..cdCdRddDdCdc..',
      '..cCdDdRXdDdCc..',
      '...cCdDdRdDdc...',
      '...cCdDddRDdc...',
      '...cCdDdDdRdc...',
      '....cCdDdDCc....',
      '....bBbRRbBb....',
      '....bBbXRbBb....',
      '...cCdDdDDdCc...',
      '..cCdRDdDDDdCc..',
      '..cCdDc.DDRdCc..'],
    ramps: { coat: ['#07060a', '#16141c', '#2a2632', '#443e50'], coatF: ['#040306', '#0e0c12', '#1c1a22', '#2e2a36'],
      trim: ['#3a0a10', '#8a1418', '#d0302a', '#ff8a6a'], leg: ['#060508', '#141218', '#24202a', '#36303e'], legF: ['#040306', '#0c0a10', '#18141c', '#26222c'],
      boot: ['#050408', '#16141c', '#2a2632', '#443e50'], glove: ['#07060a', '#1c1a22', '#34303e', '#4e4858'],
      hair: ['#060508', '#141018', '#2a2232', '#463a52'], blade: ['#050306', '#140a10', '#2a121a', '#40202a'] },
    blade: { len: 26, curve: 0.18, w: 2.1, edge: ['#ff8a6a', '#c41e2a'], core: ['#ffffff', '#ffb08a', '#ff4a3a', '#a01018'], guard: 'trim', smoke: false },
    hairTail: true, cracks: true },

  shC: { name: 'The Eclipse', pal: {
      1: '#060406', 2: '#120c10', 3: '#22181c', 4: '#36282c', 5: '#4c3a3c',
      m: '#0a0a0e', M: '#1c1c24', g: '#8a6418', G: '#f0c450', e: '#000000', i: '#fff0b0',
      c: '#060406', C: '#140e10', d: '#261c1e', D: '#3c2e2e', w: '#5a4012', W: '#e0b040', b: '#0a0606', B: '#241a1a' },
    head: [
      '......1111......',
      '....11222211....',
      '...1223333221...',
      '..122334443321..',
      '.12234444443321.',
      '.1223444444432..',
      '1223344MMMMM4321',
      '122334MMMMMMM42.',
      '12234MMMMMMMMM2.',
      '1224MMMMMMMMMM..',
      '1223MMMgGiGiGg..',
      '1223MMMMMMMMMM..',
      '1232.MMMMMMMM...',
      '12321.MMMMMM....',
      '.12321.3MM3.....',
      '..12321.........'],
    torso: [
      '..1234433221....',
      '.122CdDDDdC21...',
      '.12CdDWGWDdC21..',
      '12CdDDdGdDDdC21.',
      '12CdDDdDdDDdC21.',
      '12cCdDdDdDdCc21.',
      '12cCdDdDdDdCc21.',
      '.2cCdDdDdDdCc2..',
      '.2.cCdDdDdDc.2..',
      '...cCdDdDDdc....',
      '....cCdDdCc.....',
      '....bBbGWbBb....',
      '....bBbWGbBb....',
      '...cCdDdDDdCc...',
      '..cCdDDdDDDdCc..',
      '..cCdDc.DDDdCc..'],
    ramps: { coat: ['#060406', '#140e10', '#261c1e', '#3c2e2e'], coatF: ['#040203', '#0c0809', '#181012', '#261c1e'],
      trim: ['#5a4012', '#9a7020', '#e0b040', '#fff0b0'], leg: ['#060404', '#120c0c', '#20181a', '#302426'], legF: ['#040303', '#0c0808', '#161012', '#221a1c'],
      boot: ['#040303', '#100c0c', '#1e1818', '#302828'], glove: ['#060404', '#141010', '#262020', '#3a3030'],
      hair: ['#060406', '#120c10', '#22181c', '#36282c'], blade: ['#000000', '#08080a', '#121216', '#1e1e24'] },
    blade: { len: 28, curve: 0.08, w: 1.9, edge: ['#fff0b0', '#e0b040'], core: null, guard: 'trim', smoke: false, eclipse: true },
    cloak: true },
};
for (const L of Object.values(SD_LOOKS)) { L.head = SD_PAD(L.head); L.torso = SD_PAD(L.torso); L.hip = 15.8; L.sh = 11.0; L.thigh = 6.8; L.shin = 7.0; L.headUp = 28.8; }

// poses (rival's numbers: the arms lifted 2 px for the higher shoulders). wb is the far blade's angle.
const SD_POSES = castPoses({
  // low and wide: the near blade level at the party, the far one swept back behind him
  idle: { fl: 1, ff: 10, fb: -9, drop: 4, lean: 3, tip: 6, rEx: 4, rEy: -17, rHx: 10, rHy: -18, wa: 8, lEx: -6, lEy: -15, lHx: -9, lHy: -12, wb: 168 },
  // the cross: tall, both blades crossed in an X in front of his face
  cross: { fl: 1, ff: 5, fb: -5, drop: 0, lean: 0, tip: -4, rEx: 5, rEy: -20, rHx: 7, rHy: -25, wa: -128, lEx: 6, lEy: -20, lHx: 8, lHy: -24, wb: -52 },
  // the drawn-out stand: upright, both blades hanging point-down at his sides, smoke off them
  hang: { fl: 1, ff: 4, fb: -4, drop: 0, lean: -1, tip: 4, rEx: 1, rEy: -16, rHx: 3, rHy: -11, wa: 100, lEx: -2, lEy: -16, lHx: -4, lHy: -11, wb: 96 },
});
for (const n in SD_POSES) SD_POSES[n].fl = 1;

function sdRig(L, p) {
  const q = Object.assign({}, p, { rEy: p.rEy - 2, rHy: p.rHy - 2, lEy: p.lEy - 2, lHy: p.lHy - 2 });
  return castRig(L, q);
}
// a blade from the hand at ang: a long edge, slightly curved for B and C, the edge in the look's light,
// a core for B, a gold rim for C, a thin guard
function sdBlade(H, ang, L, R, far) {
  const B = L.blade, len = B.len, n = 14, pts = [];
  for (let j = 0; j <= n; j++) {
    const k = j / n, a = (ang - B.curve * 60 * k * k) * D2R;
    pts.push({ x: H.x + Math.cos(a) * len * k, y: H.y + Math.sin(a) * len * k });
  }
  const Rb = R.blade, E = L.blade.edge.map(PK), core = B.core && B.core.map(PK);
  // the flat
  for (let j = 1; j <= n; j++) {
    const k = j / n, w = B.w * (k < 0.85 ? 1 : 1 - (k - 0.85) / 0.15 * 0.85);
    prPart(); prCap(pts[j - 1], pts[j], w, w, Rb);
  }
  // the edge line on the cutting side, and the core
  for (let j = 2; j <= n; j++) {
    const a = pts[j - 1], b = pts[j], dx = b.x - a.x, dy = b.y - a.y, u = Math.hypot(dx, dy) || 1;
    const ox = -dy / u * (B.w - 0.6), oy = dx / u * (B.w - 0.6);
    prPart(); prLine({ x: a.x + ox, y: a.y + oy }, { x: b.x + ox, y: b.y + oy }, far ? E[1] : E[0]);
    if (core && j < n) { prPart(); prLine(a, b, core[Math.min(3, Math.floor(j / n * 4))]); }
    if (B.eclipse && j > n * 0.55) { prPart(); prLine({ x: a.x - ox, y: a.y - oy }, { x: b.x - ox, y: b.y - oy }, E[1]); }
  }
  prDot(pts[n], E[0]);
  // the guard and grip
  const at = castAt(H, ang);
  prPart(); prCap(at(-4), at(0.8), 0.8, 0.8, R.glove);
  prPart(); prCap(at(1.4, -2.6), at(1.4, 2.6), 0.8, 0.8, R[B.guard]);
  if (B.eclipse) { prPart(); prEll(at(1.4), 1.6, 1.6, R.trim); prDot(at(1.4), PK('#000000')); }
  return pts;
}

for (const [id, L] of Object.entries(SD_LOOKS)) {
  ART[id] = {
    rest: 'idle', mirror: true, poses: SD_POSES, face: { x: 1, y: -33 }, hitY: 23, hitX: 5, tall: 48,
    shoulder: p => sdRig(L, p).sR,
    hurt: () => ({}),
    idle(p, t, id2) { castBreath(p, t, id2); },
    draw(p, st, o = {}) {
      const ch = castRamps(L), R = L.R, G = sdRig(L, p), t = App.wall || 0;
      prBegin(-80, -120, 90, 16);
      const nk = { x: G.headX + 4, y: G.headY + 13 };
      // behind: the hair down his back (A, B), or the ragged cloak (C)
      if (L.hairTail) for (const i of [2, 1, 0]) {
        const pts = []; for (let j = 0; j < 6; j++) pts.push({ x: nk.x - 1 - i * 1.2 - j * 1.6, y: nk.y + i * 0.6 + j * 2.3 + Math.sin(t * 2 + j * 0.8 + i) * 0.5 });
        prPart(); prChain(pts, [2.2 - i * 0.3, 2 - i * 0.3, 1.8 - i * 0.2, 1.4, 1, 0.6], R.hair, 0.7);
      }
      if (L.cloak) {
        const pts = []; for (let j = 0; j < 8; j++) pts.push({ x: G.sR.x - 3 - j * 1.6, y: G.sR.y + j * 3.4 + Math.sin(t * 1.6 + j) * 0.8 });
        prPart(); prChain(pts, [4, 5, 5.5, 6, 6, 5.5, 4.5, 3], R.coatF, 0.6);
      }
      // the coat tails
      const tail = (dx, Rr) => { const pts = []; for (let j = 0; j < 6; j++) pts.push({ x: -3 + dx - j * 1.4, y: G.hipY + 1 + j * 2.4 + Math.sin(t * 2.4 + j + dx) * 0.4 }); prPart(); prChain(pts, [2.6, 2.8, 3, 3, 2.6, 2], Rr, 0.6); };
      tail(-1, R.coatF);
      // the far arm and its blade, behind the body
      sdBlade(G.handL, p.wb, L, R, true);
      castArm(G.sL, G.elL, G.handL, R.coatF, R.glove);
      castLeg(G.back, R.legF, R.boot); castLeg(G.front, R.leg, R.boot);
      tail(1, R.coat);
      castTorso(L, G, L.torso, ch);
      castHead(L, G, L.head, ch, p.tip);
      // the near blade, then the near arm over its grip
      sdBlade(G.hand, p.wa, L, R, false);
      castArm(G.sR, G.elR, G.hand, R.coat, R.glove, 1.7);
      prPart(); prEll({ x: G.sR.x, y: G.sR.y + 0.6 }, 2.8, 2.2, R.coat); prPart(); prCap({ x: G.sR.x - 2, y: G.sR.y - 0.6 }, { x: G.sR.x + 2, y: G.sR.y - 0.6 }, 0.5, 0.5, R.trim);
      sprKeep(st, true, o.tint, '#e8e8f4');
      // black fire off A's blades: smoke wisps that rise and thin (drawn as dots over the sprite in its own frame)
    },
  };
  KITS[id] = { name: L.name, art: id, hp: 4000, stats: { str: 60, def: 24, res: 24, spd: 30 }, stagger: 60, moves: [] };
}
