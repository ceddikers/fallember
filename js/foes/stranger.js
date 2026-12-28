'use strict';
// THE STRANGER, FIGHT 1 (area 1 act 3's boss): how he and his lamps are drawn, how they move, their effects and
// sounds. His moves, kit and fight rules are in js/foes/stranger-moves.js; plan 18 section 1.
//
// The kind man from the Drowned Court steps (js/stranger.js), at the head of the Lantern Abbey. Drawn the way the
// Bell Wardens are (js/foes/warden.js, the people of his house): a hand-drawn head in pixel letters, the rest in code
// so it poses freely, cloth trailing every move. But bigger than anyone in the party: about one and a half times the
// hero's height, and nearly twice it with the staff (the sprite guide: human bosses are big and heavy).
//  - Long grey hair down his back, a kind, lined face, pale gold eyes (his light).
//  - Robes in near-black layers: a long dark robe to the floor (his feet never show: he glides), a heavy mantle over
//    the shoulders, the house's white stole down the front with small bells at its ends, a rope belt.
//  - A tall crooked staff in his near hand with a paper lantern hanging from its hook. The lantern's pale gold is the
//    one colour that glows on him. Signature image: standing still in the middle of the hall, the lantern up, three
//    lamps hanging in the dark above him.
// His lamps (slamp) hang high over the floor on long cords from the dark: bigger paper lamps, the same pale gold.
//
// Pose channels (js/cast.js's, plus): sa the staff's angle from his near hand (degrees, 0 at the party, -90 up); sl
// the lantern's hang on its hook (90 straight down; the smoother lags it, its weight); lg the lantern's light (0..1);
// hb the hand bell shown in his far hand (0..1) and hba its angle; open his far hand open (1) or closed; hs the hem's
// lag (the smoother lags it); go, gait walking (gait set by the view).

const KSB = { hip: 34, sh: 19, headUp: 35, thigh: 15, shin: 16, arm: [15, 14], pal: {
  1: '#121218', 2: '#24242c', 3: '#4a4a56', 4: '#7e7e8a', 5: '#b8b8c2',
  a: '#6e4a3c', s: '#b0846c', S: '#dcb496', k: '#8a604e', b: '#6a6a74', e: '#140e0c', i: '#f0d27a', m: '#8a4e44',
} };
// the head, facing the party (x+): an old man's head. Grey hair combed straight back off a high forehead, the ear
// showing, a short grey beard round the jaw; the rest of his hair falls behind (drawn as cloth, CL.hair)
KSB.head = [
  '.......2233332......',
  '.....22345555432....',
  '....234444444432....',
  '...23333444444SS....',
  '...2444444443sSSS...',
  '..23333334443sSSSS..',
  '..244444443asSSSSSs.',
  '..23333343asSbbbSSbb',
  '..2444443asSSSeiSSei',
  '..233343asskSSSSSSSs',
  '..24443aakkSSSSSkSSs',
  '..2343aaksSSSSSSSkSs',
  '...243asS444444S4S..',
  '...234a4S44mmm44S...',
  '....23a44455544s....',
  '.....2a3444554......',
  '......2324444.......',
  '.......2344.........',
];
KSB.ramps = {
  robe: ['#0a0a0e', '#16161c', '#26262e', '#3a3a46'],
  robeF: ['#060609', '#0e0e13', '#1a1a22', '#2a2a34'],
  inner: ['#1a1a20', '#30303a', '#4a4a56', '#6a6a78'],
  mantle: ['#08080c', '#121218', '#202028', '#323240'],
  white: ['#6e6a78', '#a8a4b2', '#e4e0ec', '#ffffff'],
  gold: ['#4a3410', '#8a6420', '#d8b456', '#fff0b8'],
  skin: ['#6e4a3c', '#a87c64', '#d0a88a', '#f0d0b4'],
  skinF: ['#523428', '#8a624e', '#ae8a72', '#ccac94'],
  hair: ['#24242c', '#4a4a56', '#7e7e8a', '#b0b0ba'],
  wood: ['#120c08', '#261a10', '#3e2c1c', '#5c4430'],
  paper: ['#8a6a3a', '#d8b874', '#fff0c0', '#ffffff'],
  iron: ['#0e0e12', '#26262e', '#4a4a56', '#8a8a96'],
  bronze: ['#16241e', '#2e4a3c', '#4e7a60', '#8ec8a4'],
  rim: ['#3a2a10', '#7a5a1c', '#c89a3c', '#f4dc8c'],
  dark: ['#060608', '#0e100e', '#16201a', '#22302a'],
};
// his light: the pale gold of the lantern, from white to its shadow
const KS_GLOW = ['#ffffff', '#fff4cc', '#ffd98a', '#d8a040', '#6a4410'];
const KS_LIGHT = [255, 228, 160];
const KS_STAFF = { up: 56, down: 40 };          // the staff: how far it runs above and below his hand

// ---------------------------------------------------------------- the rig
function ksRig(p) {
  const q = Object.assign({}, p), go = clamp(p.go || 0, 0, 1);
  if (go > 0) {          // walking: slow long steps under the robe
    const ph = (p.gait || 0) * Math.PI, s = Math.sin(ph);
    q.ff = lerp(p.ff, 2 + 9 * s, go); q.fb = lerp(p.fb, -2 - 9 * s, go);
    q.drop = p.drop + go * (1 - Math.abs(Math.cos(ph))) * 1.1;
  }
  const G = castRig(KSB, q);
  G.p = q;
  G.elR = bwElbow(G.sR, G.hand, KSB.arm[0], KSB.arm[1]);
  G.elL = bwElbow(G.sL, G.handL, KSB.arm[0], KSB.arm[1]);
  G.trail = clamp(((p.hs == null ? p.lean : p.hs) - p.lean) * 1.6, -6, 6);
  // the staff along sa through his near hand; its crook at the top, curling toward the party
  const a = (p.sa == null ? -88 : p.sa) * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, n = { x: -u.y, y: u.x };
  G.su = u; G.sn = n;
  G.top = { x: G.hand.x + u.x * KS_STAFF.up, y: G.hand.y + u.y * KS_STAFF.up };
  G.butt = { x: G.hand.x - u.x * KS_STAFF.down, y: G.hand.y - u.y * KS_STAFF.down };
  // (the butt never goes into the floor: the staff rides up in his hand)
  if (G.butt.y > 0.5) { const k = (G.butt.y - 0.5) / Math.max(0.2, -u.y || 0.2); if (u.y < -0.2) { G.butt.y -= k * -u.y; G.butt.x -= k * u.x; G.top.y -= k * -u.y; G.top.x -= k * u.x; } }
  const C = (k, s) => ({ x: G.top.x + u.x * k + n.x * s, y: G.top.y + u.y * k + n.y * s });
  G.crook = [G.top, C(2.5, -1.5), C(4.5, -4.5), C(4, -7.5), C(1.8, -8.6)];
  // the lantern hangs from the crook's end on a short cord, at its own angle
  const la = (p.sl == null ? 90 : p.sl) * D2R, lu = { x: Math.cos(la), y: Math.sin(la) }, hook = G.crook[4];
  G.hook = hook; G.lu = lu;
  G.lamp = { x: hook.x + lu.x * 9, y: hook.y + lu.y * 9 };
  return G;
}
// where his lantern is, on the stage, from his place (he faces the party: drawn mirrored)
function ksLampAt(v) { const G = ksRig(v.p || KS_POSES.idle); return { x: v.x - G.lamp.x, y: v.y + (v.lift || 0) + G.lamp.y }; }
function ksHandAt(v) { const G = ksRig(v.p || KS_POSES.idle); return { x: v.x - G.handL.x, y: v.y + (v.lift || 0) + G.handL.y }; }

// ---------------------------------------------------------------- drawing
// the paper lantern at c, hanging along u: a wooden cap and foot, ribbed paper lit from inside by lg
function ksLantern(c, u, R, lg, big = 1, look) {
  if (look === 'B') return ksLanternB(c, u, R, lg, big);          // (plan 42 B4: his own round lantern)
  const n = { x: -u.y, y: u.x }, P = (k, s) => ({ x: c.x + u.x * k * big + n.x * s * big, y: c.y + u.y * k * big + n.y * s * big });
  prPart(); prCap(P(-6.4, 0), P(-5, 0), 2.6 * big, 2.8 * big, R.wood);
  prPart(); prEll(P(0, 0), 4.4 * big, 5.6 * big, lg > 0.3 ? R.paper : R.inner, 0.8);
  prPart(); prCap(P(5, 0), P(6.2, 0), 2.6 * big, 2.2 * big, R.wood);
  // its ribs, and the light inside (brightest low in the middle)
  for (const k of [-3, 0, 3]) prLine(P(k, -4.1 + Math.abs(k) * 0.25), P(k, 4.1 - Math.abs(k) * 0.25), R.paper.d, true);
  if (lg > 0.05) {
    const G = KS_GLOW.map(PK);
    prDot(P(0.5, 0), G[lg > 0.6 ? 0 : 1]); prDot(P(1.5, 0), G[1]); prDot(P(0.5, 1), G[lg > 0.6 ? 1 : 2]); prDot(P(-0.5, -1), G[2]);
    if (lg > 0.5) { prDot(P(1.5, 1), G[1]); prDot(P(-0.5, 1), G[2]); }
  }
  prPart(); prCap(P(6.6, 0), P(8.6, 0), 0.7, 0.5, R.gold);          // a tassel under it
}
function ksDrawA(p, st, o = {}) {
  const ch = castRamps(KSB), R = KSB.R, G = ksRig(p), CL = bwClothOf(ART.stranger, p, o);
  prBegin(-90, -136, 120, 14);
  const lg = clamp(p.lg == null ? 0.5 : p.lg, 0, 1);
  // ---- behind him: his long hair down his back, the far arm (and its bell), the back of the mantle
  prPart(); prRibbon(CL.hair, 2.6, 1.2, R.hair, { phase: 0.7 });
  bwSleeve(G.sL, G.elL, G.handL, R.robeF, R.skinF, null, 4);
  if ((p.hb || 0) > 0.5) {
    const a = (p.hba == null ? 90 : p.hba) * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, top = { x: G.handL.x + u.x * 3, y: G.handL.y + u.y * 3 };
    prPart(); prCap(G.handL, top, 0.9, 0.9, R.wood);
    bwBellShape(top, u, [[0, 1.8], [1.2, 2.8], [3, 3.4], [4.8, 4.2], [6, 4.6]], R.bronze, R.rim, R.dark, p.ring || 0);
  }
  // ---- the robe's skirt to the floor, its hem left behind as he moves; the inner robe in the front opening
  const hy = G.hipY - 2, hem = -1 - G.air, tr = G.trail, hl = Math.min(G.p.fb, -6) - 13 - tr, hr = Math.max(G.p.ff, 6) + 12 - tr * 0.6;
  prPart(); prPoly([{ x: -12, y: hy }, { x: 12, y: hy }, { x: hr, y: hem }, { x: hl, y: hem }], R.robe, 0.5);
  const fx = 3 + G.lean * 0.3;
  prPart(); prPoly([{ x: fx - 1, y: hy + 2 }, { x: fx + 3, y: hy + 2 }, { x: hr - 4, y: hem - 1 }, { x: hr - 11, y: hem - 1 }], R.inner, 0.4);
  for (let x = Math.ceil(hl) + 1; x < hr; x += 2) prDot({ x, y: hem }, R.gold.m);
  // ---- the body: a long chest, broad at the shoulders; the mantle over it
  const L = G.lean, sy = G.sR.y;
  prPart(); prCap({ x: 0, y: G.hipY - 1 }, { x: L * 0.8, y: sy + 5 }, 10.5, 11.5, R.robe);
  prPart(); prCap({ x: L * 0.5 + 3, y: G.hipY - 6 }, { x: L * 0.8 + 4, y: sy + 6 }, 3, 3.6, R.inner);
  // the mantle: a heavy short cape over both shoulders, falling to mid-chest, its edge in gold
  const mt = [{ x: G.sR.x - 9, y: sy - 0.5 }, { x: G.sR.x - 4, y: sy - 4 }, { x: G.sL.x + 4, y: sy - 4.5 }, { x: G.sL.x + 10, y: sy - 1 }, { x: G.sL.x + 13 + L * 0.2, y: sy + 16 }, { x: L * 0.6 + 2, y: sy + 21 }, { x: G.sR.x - 13, y: sy + 17 }];
  prPart(); prPoly(mt, R.mantle, 0.6);
  prLine(mt[4], mt[5], R.gold.m, true); prLine(mt[5], mt[6], R.gold.d, true);
  // the stole: two white bands from behind the neck down the front, gold at their ends, small bells hanging off them
  for (const [dx, w] of [[1.5, 1.6], [6, 1.6]]) {
    const a = { x: L * 0.8 + dx - 1, y: sy - 1 }, b = { x: L * 0.4 + dx + 1.5, y: G.hipY + 9 };
    prPart(); prCap(a, b, w, w + 0.2, R.white);
    prPart(); prCap({ x: b.x, y: b.y - 2 }, { x: b.x, y: b.y + 0.5 }, w + 0.3, w + 0.4, R.gold);
  }
  // the rope belt, and the bell strips hanging from it
  prPart(); prCap({ x: -10 + L * 0.1, y: G.hipY - 1 }, { x: 10.5 + L * 0.1, y: G.hipY - 1.5 }, 1.4, 1.4, R.gold);
  for (const k of ['strip1', 'strip2']) {
    const pts = CL[k];
    prPart(); prRibbon(pts, 1.1, 1.1, R.white, { phase: k === 'strip1' ? 0.2 : 1.1 });
    const e = pts[pts.length - 1];
    bwBellShape({ x: e.x, y: e.y }, { x: 0, y: 1 }, [[0, 1], [1, 1.6], [2.4, 2]], R.gold, R.rim, R.dark, 0);
  }
  // ---- the head: his hair falls behind it; the face with a little light on it from the lantern
  prPart(); prArtRot(KSB.head, ch, G.headX - 2, G.headY, Math.round((p.tip || 0) / 8) * 8, G.headX + 8, G.headY + 18);
  // ---- the staff, its crook and the lantern
  prPart(); prCap(G.butt, G.top, 1.3, 1.1, R.wood);
  for (let i = 0; i < G.crook.length - 1; i++) { prPart(); prCap(G.crook[i], G.crook[i + 1], 1.1, 1, R.wood); }
  prPart(); prCap({ x: G.top.x - G.su.x * 2, y: G.top.y - G.su.y * 2 }, { x: G.top.x - G.su.x * 4, y: G.top.y - G.su.y * 4 }, 1.6, 1.6, R.gold);          // a gold band below the crook
  prLine(G.hook, { x: G.hook.x + G.lu.x * 3, y: G.hook.y + G.lu.y * 3 }, R.gold.d, true);
  ksLantern({ x: G.hook.x + G.lu.x * 9.5, y: G.hook.y + G.lu.y * 9.5 }, G.lu, R, lg);
  // ---- the near arm in its wide sleeve, the hand round the staff
  bwSleeve(G.sR, G.elR, G.hand, R.robe, R.skin, R.gold, 4.2);
  // the far hand, open, held before him (a gesture): drawn over the robe
  if ((p.open || 0) > 0.5) { prPart(); prEll({ x: G.handL.x + 1, y: G.handL.y - 0.5 }, 1.8, 1.4, R.skinF); }
  st.sgLamp = G.lamp;
  sprKeep(st, true, o.tint, '#fff0c8');
}

// ---------------------------------------------------------------- his look B (2026-12-10, the user: "i want his model to
// look better too"; plan 42 B4, 2026-12-11, matched to the user's turnaround docs/look/art-round2/turnarounds/stranger.png,
// weapons-and-props/stranger.png and his talk sheet). The same rig, poses and size, robes still to the floor:
//  - lavender-grey hair swept back and tied up in a loose bun, strands at the nape; a kind, smiling face with short grey
//    stubble round the jaw (the long beard is gone), warm skin, dark eyes with a warm glint
//  - a grey-mauve robe in layers to his ankles, brown buckled boots showing under it; a darker plum inner robe in the
//    front opening with a cream collar crossed at the chest
//  - a cream shawl over the shoulders, bunched at the neck like a laid-back hood and hanging long behind, its edge a
//    band of gold embroidery; two cream panels with gold embroidery down the front; wide cream sleeves with gold-banded
//    cuffs, lined in mauve
//  - a dark plum sash with a knot and two tan ties hanging; a brass bracelet with a small bell on the far wrist
//  - a straight red-wood pole with a brass foot and a crossbar at the top; the lantern hangs from its end on a short
//    chain: a round amber paper lantern with red ribs, brass rings top and bottom, a red tassel under it. The hand bell
//    is brass on a red cord. The lantern's centre is where it always was (G.hook along G.lu), so his light sits on it.
KSB.ramps.over = ['#2e2636', '#4c4056', '#6c5e76', '#8e7e98'];
KSB.ramps.overF = ['#1e1826', '#322a3c', '#483e54', '#605470'];
KSB.ramps.plum = ['#18101c', '#2a1e30', '#3e3046', '#56465e'];
KSB.ramps.lining = ['#241a2c', '#3a2c44', '#54445e', '#6e5c7a'];
KSB.ramps.cream = ['#6a5a50', '#a49280', '#cfc0a6', '#ece0c6'];
KSB.ramps.creamF = ['#4a3e3a', '#76665c', '#9c8c7a', '#bcae98'];
KSB.ramps.emb = ['#5a3a10', '#a06a1c', '#d49a38', '#f4cc6c'];
KSB.ramps.sash = ['#1a1016', '#2e1c24', '#4a2e36', '#664450'];
KSB.ramps.tie = ['#5a4024', '#8e6a3e', '#c09a62', '#e4c48c'];
KSB.ramps.boot = ['#1a100c', '#34201a', '#54362a', '#76523c'];
KSB.ramps.hairB = ['#4c3e60', '#7e6c98', '#a492c2', '#d2c4ea'];
KSB.ramps.pole = ['#260e0c', '#4a1c16', '#6e2e22', '#934634'];
KSB.ramps.brass = ['#4a3410', '#8a6420', '#d0a448', '#fbe6a0'];
KSB.ramps.paperB = ['#a85a22', '#eea044', '#ffd27e', '#fff2c8'];
KSB.ramps.paperOff = ['#3a2418', '#5e3a24', '#84562e', '#a8763e'];
KSB.ramps.tassel = ['#4a0e14', '#7e1a22', '#b82e36', '#e2605e'];
KSB.ch = null;          // (the ramps are made again with the new ones)
// the head, facing the party (x+): hair swept back to the bun (drawn in code behind it), the ear,
// two dark eyes under soft brows, a smile, grey stubble along the jaw and chin
KSB.headB = [
  '.......2334432......',
  '.....23455554432....',
  '....2345445544532...',
  '...234334455445542..',
  '...2443445543sSSSS..',
  '..234434443sSSSSSS..',
  '..24433443asSSSSSSs.',
  '..23433433asSbbbSSbb',
  '..2443443asSSSeiSSei',
  '..234343asskSSSSSSSs',
  '..24343aakkSSSSSkSSs',
  '..2343aaksSSSSSSSkSs',
  '...243aSgSSSSSkSSk..',
  '...234agSgSSmmmSg...',
  '....23agGgSGgGgs....',
  '.....2agGgGgGg......',
  '......2aksSk........',
  '.......aksk.........',
];
KSB.palB = { 1: '#1e1828', 2: '#3a2e4c', 3: '#62507a', 4: '#9482b2', 5: '#c8b8e0',
  a: '#74463a', s: '#be8a6c', S: '#e6b894', k: '#9a6450', g: '#8e8494', G: '#c4bcc8', b: '#6a5a76', e: '#24161a', i: '#9a7048', m: '#8a463e' };
let KSB_CHB = null;
const ksRot = (P, c, a) => { if (!a) return P; const r = a * D2R, C = Math.cos(r), S = Math.sin(r), dx = P.x - c.x, dy = P.y - c.y; return { x: c.x + dx * C - dy * S, y: c.y + dx * S + dy * C }; };
// a wide sleeve: R the cloth, Rl its lining, band (a ramp) a cream band with gold stitches round the cuff
function ksSleeveB(s, e, h, R, Rl, H, Rg, r0, band) {
  prPart(); prCap(s, e, r0, r0 + 0.3, R);
  const d = { x: h.x - e.x, y: h.y - e.y }, L = Math.hypot(d.x, d.y) || 1, u = { x: d.x / L, y: d.y / L }, n = { x: -u.y, y: u.x };
  const cuff = { x: e.x + u.x * L * 0.78, y: e.y + u.y * L * 0.78 }, w0 = r0 + 0.3, w1 = r0 + 2.6, sag = 2.2;
  // the bell of the sleeve: wider at the cuff, its lower edge hanging (sag) below the arm
  const P = [{ x: e.x + n.x * w0, y: e.y + n.y * w0 }, { x: cuff.x + n.x * w1, y: cuff.y + n.y * w1 + sag }, { x: cuff.x - n.x * w1, y: cuff.y - n.y * w1 + sag * 0.4 }, { x: e.x - n.x * w0, y: e.y - n.y * w0 }];
  prPart(); prPoly(P, R, 0.5);
  // the band round the cuff: two lines of gold, stitches between them
  if (band) {
    const Lb = (o, c) => prLine({ x: P[1].x - u.x * o, y: P[1].y - u.y * o }, { x: P[2].x - u.x * o, y: P[2].y - u.y * o }, c, true);
    Lb(0.5, band.l); Lb(1.4, band.m); Lb(2.3, band.l); Lb(3.1, Rg.d);
    for (let k = 0.15; k < 1; k += 0.3) prDot({ x: lerp(P[1].x, P[2].x, k) - u.x * 1.4, y: lerp(P[1].y, P[2].y, k) - u.y * 1.4 }, Rg.m);
  }
  // the opening: the lining inside, a gold edge round it
  prPart(); prEll({ x: cuff.x + u.x * 0.6, y: cuff.y + u.y * 0.6 + sag * 0.6 }, Math.max(1.2, Math.abs(n.x) * w1 * 0.55 + 1), Math.max(1.2, Math.abs(n.y) * w1 * 0.9 + 1), Rl, 0.3);
  prLine(P[1], P[2], Rg.m, true);
  prPart(); prEll(h, 1.5, 1.4, H);
}
// the round paper lantern of look B (called through ksLantern, so the moves that take it off his pole still hide it)
function ksLanternB(c, u, R, lg, big = 1) {
  const n = { x: -u.y, y: u.x }, P = (k, s) => ({ x: c.x + u.x * k * big + n.x * s * big, y: c.y + u.y * k * big + n.y * s * big });
  prLine(P(-9.5, 0), P(-6.6, 0), R.brass.m);          // the chain from the pole's end
  prPart(); prCap(P(-6.3, 0), P(-5.2, 0), 2.1 * big, 2.5 * big, R.brass);
  prPart(); prEll(P(0, 0), 4.8 * big, 5 * big, lg > 0.3 ? R.paperB : R.paperOff, 0.8);
  // red ribs round the paper, and the light inside (brightest low in the middle)
  const rib = lg > 0.3 ? R.tassel.m : R.tassel.d;
  for (const k of [-2.4, 2.6]) { const w = Math.sqrt(Math.max(0, 1 - (k / 5) * (k / 5))) * 4.6; prLine(P(k, -w + 0.6), P(k, w - 0.6), rib, true); }
  if (lg > 0.05) {
    const G = KS_GLOW.map(PK);
    prDot(P(0.5, 0), G[lg > 0.6 ? 0 : 1]); prDot(P(0.5, -1), G[1]); prDot(P(0.5, 1), G[lg > 0.6 ? 1 : 2]); prDot(P(-0.5, 0), G[2]);
    if (lg > 0.5) { prDot(P(1.5, 0), G[1]); prDot(P(-0.5, 1), G[2]); prDot(P(-0.5, -1), G[2]); }
  }
  prPart(); prCap(P(5.1, 0), P(5.9, 0), 2.3 * big, 2 * big, R.brass);
  // a brass bead and the red tassel under it
  prPart(); prEll(P(7, 0), 0.9, 0.9, R.brass, 0.4);
  prPart(); prCap(P(7.6, 0), P(12, 0), 0.8, 1.5, R.tassel);
  prLine(P(8.5, 0), P(11.5, 0), R.tassel.d, true);
}
function ksDrawB(p, st, o = {}) {
  castRamps(KSB);
  const R = KSB.R, G = ksRig(p), CL = bwClothOf(ART.stranger, p, o);
  if (!KSB_CHB) { KSB_CHB = {}; for (const k in KSB.palB) KSB_CHB[k] = PK(KSB.palB[k]); }
  // (tall enough for the pole held high in the ultimate: its lantern was cut off at -140)
  prBegin(-90, -176, 120, 14);
  const lg = clamp(p.lg == null ? 0.5 : p.lg, 0, 1), L = G.lean, sy = G.sR.y, tip = Math.round((p.tip || 0) / 8) * 8;
  const piv = { x: G.headX + 8, y: G.headY + 18 }, HP = (x, y) => ksRot({ x: G.headX - 2 + x, y: G.headY + y }, piv, tip);
  // ---- behind him: loose strands at the nape, the far arm in its sleeve (bracelet, bell), the hood of the shawl
  prPart(); prRibbon(CL.hair.slice(0, 3), 2.2, 1, R.hairB, { phase: 0.7 });
  ksSleeveB(G.sL, G.elL, G.handL, R.overF, R.lining, R.skinF, R.emb, 3.4, R.creamF);
  { const w = { x: lerp(G.elL.x, G.handL.x, 0.86), y: lerp(G.elL.y, G.handL.y, 0.86) };
    prPart(); prEll(w, 1.4, 1.1, R.brass, 0.4);
    if ((p.hb || 0) <= 0.5) bwBellShape({ x: w.x, y: w.y + 1.6 }, { x: 0, y: 1 }, [[0, 0.7], [0.9, 1.1], [1.9, 1.5]], R.brass, R.brass, R.dark, 0); }
  if ((p.hb || 0) > 0.5) {
    const a = (p.hba == null ? 90 : p.hba) * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, top = { x: G.handL.x + u.x * 3, y: G.handL.y + u.y * 3 };
    prPart(); prCap(G.handL, top, 0.8, 0.8, R.tassel);
    bwBellShape(top, u, [[0, 1.8], [1.2, 2.8], [3, 3.4], [4.8, 4.2], [6, 4.6]], R.brass, R.rim, R.dark, p.ring || 0);
  }
  // ---- his boots, under the robe's hem (the back one in shadow)
  const hem = -4 - G.air;
  for (const [Lg, dk] of [[G.back, 1], [G.front, 0]]) {
    const F = Lg.F, B = R.boot;
    prPart(); prCap({ x: F.x - 0.3, y: F.y - 6 }, { x: F.x, y: F.y - 0.5 }, 1.8, 1.7, B);
    prPart(); prCap({ x: F.x - 0.6, y: F.y + 0.6 }, { x: F.x + 2.6, y: F.y + 0.8 }, 1.3, 1.1, B);
    prLine({ x: F.x - 1, y: F.y - 2 }, { x: F.x + 1, y: F.y - 2 }, dk ? R.brass.d : R.brass.m);
  }
  // ---- the robes: the grey-mauve over-robe to his ankles, its hem left behind as he moves
  const hy = G.hipY - 2, tr = G.trail, hl = Math.min(G.p.fb, -6) - 14 - tr, hr = Math.max(G.p.ff, 6) + 13 - tr * 0.6;
  prPart(); prPoly([{ x: -12, y: hy }, { x: 12, y: hy }, { x: hr, y: hem }, { x: hl, y: hem }], R.over, 0.55);
  // folds: creases fanning from the sash, swinging with the hem
  for (const [k, s] of [[0.12, 0.6], [0.3, 1], [0.5, 0.8], [0.7, 1]]) {
    const top = { x: lerp(-10, 6, k), y: hy + 3 }, bot = { x: lerp(hl + 3, hr - 16, k) - tr * 0.4, y: hem - 2 };
    prLine(top, bot, R.over.d, true); prLine({ x: top.x + 1, y: top.y + 2 }, { x: bot.x + 1, y: bot.y }, R.over.l, true);
    if (s > 0.9) prLine({ x: lerp(top.x, bot.x, 0.5), y: lerp(top.y, bot.y, 0.5) }, { x: bot.x - 1, y: bot.y }, R.over.d, true);
  }
  // the hem band: cream with gold stitches, a dark line above it
  for (let x = Math.ceil(hl) + 1; x < hr; x++) { prDot({ x, y: hem }, R.cream.m); prDot({ x, y: hem - 1 }, x % 3 ? R.cream.l : R.emb.m); prDot({ x, y: hem - 2 }, x % 3 === 1 ? R.emb.d : R.cream.m); prDot({ x, y: hem - 3 }, R.over.d); }
  // the darker inner robe in the front opening, widening to the floor, a cream edge on it
  const fx = 3 + L * 0.3, V = [{ x: fx - 1, y: hy + 2 }, { x: fx + 3, y: hy + 2 }, { x: hr - 2, y: hem - 4 }, { x: hr - 15, y: hem - 4 }];
  prPart(); prPoly(V, R.plum, 0.4);
  prLine({ x: lerp(V[0].x, V[3].x, 0.3) + 3, y: lerp(V[0].y, V[3].y, 0.3) }, { x: lerp(V[0].x, V[3].x, 0.95) + 5, y: V[3].y }, R.plum.l, true);
  prLine({ x: V[0].x - 1, y: V[0].y }, { x: V[3].x - 1, y: V[3].y }, R.cream.m); prLine({ x: V[0].x - 2, y: V[0].y }, { x: V[3].x - 2, y: V[3].y }, R.emb.d);
  prLine({ x: V[1].x + 1, y: V[1].y }, { x: V[2].x + 1, y: V[2].y }, R.cream.d);
  // ---- the shawl's long back, hanging over the robe behind him to his thighs, swinging behind as he moves
  const bk = [{ x: G.sR.x - 9, y: sy + 1 }, { x: G.sR.x + 4, y: sy - 1 }, { x: L * 0.3 - 2, y: G.hipY + 3 }, { x: -8 - tr * 0.8, y: G.hipY + 10 }, { x: -16 - tr, y: G.hipY + 7 }];
  prPart(); prPoly(bk, R.cream, 0.6);
  prLine(bk[2], bk[3], R.emb.m, true); prLine(bk[3], bk[4], R.emb.m, true);
  for (let k = 0.15; k < 1; k += 0.25) { const q = { x: lerp(bk[3].x, bk[4].x, k), y: lerp(bk[3].y, bk[4].y, k) - 2 }; prDot(q, R.emb.m); prDot({ x: q.x + 1, y: q.y - 1 }, R.emb.d); }
  prLine({ x: lerp(bk[0].x, bk[4].x, 0.5) + 3, y: lerp(bk[0].y, bk[4].y, 0.5) + 1 }, { x: lerp(bk[0].x, bk[4].x, 0.5) + 5, y: lerp(bk[0].y, bk[4].y, 0.5) + 8 }, R.cream.d, true);
  // ---- the body: a long chest, broad at the shoulders, in the over-robe; the inner robe and its crossed collar
  prPart(); prCap({ x: 0, y: G.hipY - 1 }, { x: L * 0.8, y: sy + 5 }, 11, 12, R.over);
  prPart(); prCap({ x: L * 0.5 + 3, y: G.hipY - 6 }, { x: L * 0.8 + 4, y: sy + 6 }, 3.2, 3.8, R.plum);
  prLine({ x: L * 0.8 + 1, y: sy + 1 }, { x: L * 0.6 + 5, y: sy + 11 }, R.cream.l); prLine({ x: L * 0.8 + 7, y: sy + 1 }, { x: L * 0.6 + 4, y: sy + 9 }, R.cream.m);
  // the shawl's hood, bunched behind his neck
  prPart(); prEll({ x: G.headX + L * 0.2, y: sy - 1 }, 5.5, 3.6, R.creamF, 0.7);
  prPart(); prEll({ x: G.headX - 2 + L * 0.2, y: sy + 1.5 }, 4.2, 3, R.cream, 0.7);
  prLine({ x: G.headX - 6 + L * 0.2, y: sy + 1 }, { x: G.headX + L * 0.2, y: sy + 3 }, R.cream.d, true);
  // the shawl over both shoulders to mid-chest, a band of gold embroidery along its edge
  const mt = [{ x: G.sR.x - 10, y: sy - 0.5 }, { x: G.sR.x - 4, y: sy - 4.5 }, { x: G.sL.x + 4, y: sy - 5 }, { x: G.sL.x + 11, y: sy - 1 }, { x: G.sL.x + 14 + L * 0.2, y: sy + 17 }, { x: L * 0.6 + 2, y: sy + 23 }, { x: G.sR.x - 14, y: sy + 18 }];
  prPart(); prPoly(mt, R.cream, 0.7);
  prLine({ x: mt[0].x + 1, y: mt[0].y }, { x: mt[1].x, y: mt[1].y + 1 }, R.cream.h, true); prLine({ x: mt[1].x, y: mt[1].y + 1 }, { x: mt[2].x, y: mt[2].y + 1 }, R.cream.h, true);
  const up = (a, b, k, d) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - d });
  prLine(mt[4], mt[5], R.emb.d, true); prLine(mt[5], mt[6], R.emb.d, true);
  prLine(up(mt[4], mt[5], 0, 3), up(mt[4], mt[5], 1, 3), R.emb.m, true); prLine(up(mt[5], mt[6], 0, 3), up(mt[5], mt[6], 1, 3), R.emb.m, true);
  for (let k = 0.08; k < 1; k += 0.14) { prDot(up(mt[4], mt[5], k, 1.5), R.emb.l); prDot(up(mt[5], mt[6], k, 1.5), k * 7 % 2 < 1 ? R.emb.m : R.emb.l); }
  // folds in the shawl, from the shoulder down
  for (const k of [0.35, 0.65]) prLine({ x: lerp(mt[1].x, mt[2].x, k), y: sy - 2 }, up(mt[5], mt[6], k, 4), R.cream.d, true);
  // the front panel: a cream band from the neck down the front edge, a row of gold embroidery down it
  for (const [dx, w, ph] of [[6, 2.2, 1]]) {
    const a = { x: L * 0.8 + dx - 1, y: sy - 1 }, b = { x: L * 0.4 + dx + 1.5, y: G.hipY + 18 };
    prPart(); prCap(a, b, w, w + 0.4, ph ? R.cream : R.creamF);
    for (let k = 0.12 + ph * 0.05; k < 0.96; k += 0.09) { const c = { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }; prDot(c, Math.round(k * 22) % 2 ? R.emb.m : R.emb.l); }
    prLine({ x: b.x - w, y: b.y + 1 }, { x: b.x + w, y: b.y + 1 }, R.emb.d, true);
  }
  // the sash: dark plum, knotted at the front, two tan ties hanging from the knot
  prPart(); prCap({ x: -11 + L * 0.1, y: G.hipY - 1 }, { x: 11 + L * 0.1, y: G.hipY - 1.5 }, 2.3, 2.3, R.sash);
  prLine({ x: -10 + L * 0.1, y: G.hipY - 2.5 }, { x: 10 + L * 0.1, y: G.hipY - 3 }, R.sash.l, true);
  for (const k of ['strip1', 'strip2']) { const pts = CL[k]; prPart(); prRibbon(pts, 1.4, 1.2, R.tie, { phase: k === 'strip1' ? 0.2 : 1.1 }); }
  prPart(); prEll({ x: 6 + L * 0.1, y: G.hipY - 1 }, 1.8, 1.8, R.tie, 0.4);
  // ---- the head: the face, then the bun tied on top at the back
  prPart(); prArtRot(KSB.headB, KSB_CHB, G.headX - 2, G.headY, tip, piv.x, piv.y);
  prPart(); prEll(HP(5, 0), 4.2, 3.2, R.hairB, 0.25);
  prPart(); prEll(HP(3, -2.5), 2.6, 2, R.hairB, 0.25);
  prLine(HP(2, -1), HP(7, -1), R.hairB.d, true); prLine(HP(3, -3), HP(5, -4), R.hairB.h, true); prDot(HP(6, 1), R.hairB.h);
  prLine(HP(4, 2), HP(6, 2), R.sash.m);          // (the tie)
  prLine(HP(0, -2), HP(-2, -1), R.hairB.l); prLine(HP(7, -3), HP(9, -4), R.hairB.m); prLine(HP(1, 1), HP(-1, 3), R.hairB.m);
  // ---- the pole: red wood, a brass foot, the crossbar at the top and its brass band; the lantern on its chain
  if ((p.ns || 0) < 0.5) {          // (ns: his staff is out of his hand, planted in the floor: js/foes/stranger3-stand-fx.js)
  prPart(); prCap(G.butt, { x: G.top.x + G.su.x * 3.5, y: G.top.y + G.su.y * 3.5 }, 1.4, 1.3, R.pole);
  prLine({ x: G.butt.x + G.sn.x, y: G.butt.y + G.sn.y }, { x: G.top.x + G.sn.x, y: G.top.y + G.sn.y }, R.pole.l, true);
  prPart(); prCap(G.butt, { x: G.butt.x + G.su.x * 3.5, y: G.butt.y + G.su.y * 3.5 }, 1.6, 1.6, R.brass);
  const Cb = (k, s) => ({ x: G.top.x + G.su.x * k + G.sn.x * s, y: G.top.y + G.su.y * k + G.sn.y * s });
  prPart(); prCap(Cb(1.8, 0.6), Cb(1.8, -9.6), 1.2, 1.2, R.pole);
  prLine(Cb(2.6, 0), Cb(2.6, -9.4), R.pole.l, true);
  prPart(); prCap(Cb(0.8, 0), Cb(2.8, 0), 1.7, 1.7, R.brass);
  ksLantern({ x: G.hook.x + G.lu.x * 10.5, y: G.hook.y + G.lu.y * 10.5 }, G.lu, R, lg, 1.18, 'B');
  }
  // ---- the near arm in its wide sleeve, the hand round the pole
  ksSleeveB(G.sR, G.elR, G.hand, R.over, R.lining, R.skin, R.emb, 3.6, R.cream);
  if ((p.open || 0) > 0.5) { prPart(); prEll({ x: G.handL.x + 1, y: G.handL.y - 0.5 }, 1.8, 1.4, R.skinF); }
  // (All Souls, js/foes/stranger2-fx.js) his own ember lighting him from inside: his seams, hem and shawl burn, and light
  // cracks run out over his chest
  const gw = p.vgGlow || 0;
  if (gw > 0.05) {
    const C1 = gw > 0.6 ? R.paper.h : R.paper.l, C2 = R.paper.l, fl = Math.floor((p.vgGlowT || 0) * 12) % 2;
    prLine({ x: V[0].x - 1, y: V[0].y }, { x: V[3].x - 1, y: V[3].y }, C1, true); prLine({ x: V[1].x + 1, y: V[1].y }, { x: V[2].x + 1, y: V[2].y }, C2, true);
    for (let x = Math.ceil(hl) + 1; x < hr; x++) if ((x + fl) % 2) prDot({ x, y: hem - 1 }, C2);
    prLine(mt[4], mt[5], C1); prLine(mt[5], mt[6], C2);
    const c0 = { x: L * 0.7 + 2, y: sy + 9 };
    for (const [dx, dy] of [[-7, -4], [-6, 5], [5, 6], [-3, 10]]) { const m = { x: c0.x + dx * 0.5 + 1, y: c0.y + dy * 0.5 - 1 }; prLine(c0, m, C1); prLine(m, { x: c0.x + dx, y: c0.y + dy }, C2); }
    prDot(c0, R.paper.h);
  }
  st.sgLamp = G.lamp;
  sprKeep(st, true, o.tint, '#fff0c8');
}
// (which look he is drawn in: KS_LOOK 'A' the first, 'B' the 2026-12-10 one)
var KS_LOOK = typeof KS_LOOK !== 'undefined' ? KS_LOOK : 'B';
function ksDraw(p, st, o) { return KS_LOOK === 'B' ? ksDrawB(p, st, o) : ksDrawA(p, st, o); }

// ---------------------------------------------------------------- his poses
// ks(near hand, staff angle, other channels): the staff in his near hand; the far hand at rest by the belt
const KS_BASE = Object.assign({}, CAST_BASE, { fl: 1, ff: 4, fb: -4, rEx: 0, rEy: -46, rHx: 9, rHy: -40, lEx: 0, lEy: -44, lHx: 2, lHy: -33, sa: -88, sl: 90, lg: 0.5, hb: 0, hba: 90, open: 0, ring: 0, hs: 0, go: 0, gait: 0 });
const ks = (hx, hy, sa, o = {}) => { const P = Object.assign({}, KS_BASE, { rHx: hx, rHy: hy, sa }, o); P.hs = P.lean; return P; };
const KS_POSES = (function () {
  const P = {
    idle: ks(9, -40, -88),
    home: ks(9, -40, -88),
    down: ks(9, -36, -84, { lean: 5, tip: 22, drop: 2, lHx: 6, lHy: -40, lg: 0.4 }),          // (he never falls: he bows)
    // ---- the glide in and back: no steps, the robe carries him; the lantern swings behind
    glide1: ks(10, -40, -84, { adv: 0.5, lean: 3, sl: 104 }),
    glide2: ks(10, -40, -86, { adv: 1, lean: 1, sl: 82 }),
    glideB: ks(9, -40, -90, { adv: 0.45, lean: -2, sl: 80 }),
    // ---- Lantern Arc: the staff up behind his shoulder, swept low through them, the lantern flung on after it
    arcUp: ks(-2, -58, -150, { adv: 1, lean: -4, tip: -6, drop: 1, lHx: 6, lHy: -44, sl: 120, ff: 7 }),
    arcCut: ks(15, -36, 8, { adv: 1, lean: 6, tip: 4, drop: 3, lHx: 8, lHy: -40, sl: 175, ff: 10, fb: -6 }),
    arcF: ks(13, -32, 26, { adv: 1, lean: 7, tip: 6, drop: 3, lHx: 6, lHy: -38, sl: 150, ff: 10, fb: -6 }),
    arcHold: ks(9, -34, 6, { adv: 1, lean: 5, tip: 4, drop: 3, lHx: 6, lHy: -38, sl: 210, ff: 10, fb: -6 }),
    arcLamp: ks(11, -34, 2, { adv: 1, lean: 6, tip: 6, drop: 3, lHx: 6, lHy: -38, sl: 352, ff: 10, fb: -6 }),
    arcLampF: ks(10, -36, -10, { adv: 1, lean: 4, tip: 4, drop: 2, lHx: 5, lHy: -37, sl: 60, ff: 9, fb: -5 }),
    arcBack: ks(9, -40, -70, { adv: 1, lean: 0, sl: 100 }),
    // ---- The Long Walk: the staff a walking stick; he lifts the lantern over them to see their face, then the crook down
    walk1: ks(11, -40, -80, { adv: 0.25, go: 1, lean: 2, sl: 96 }),
    walk2: ks(11, -40, -80, { adv: 0.7, go: 1, lean: 2, sl: 96 }),
    walk3: ks(10, -40, -84, { adv: 1, lean: 1, sl: 88 }),
    lwLift: ks(12, -52, -30, { adv: 1, lean: 3, tip: 8, lHx: 4, lHy: -36, sl: 90, lg: 0.8 }),
    lwHigh: ks(4, -66, -96, { adv: 1, lean: -2, tip: 4, drop: -1, lHx: 6, lHy: -50, sl: 100, lg: 0.7 }),
    lwTap: ks(17, -42, -14, { adv: 1, lean: 7, tip: 10, drop: 2, lHx: 10, lHy: -40, sl: 40, lg: 0.6, ff: 9 }),
    lwTapF: ks(16, -38, -8, { adv: 1, lean: 7, tip: 10, drop: 3, lHx: 10, lHy: -38, sl: 70, lg: 0.5, ff: 9 }),
    lwStand: ks(10, -40, -84, { adv: 1, lean: 0, tip: 2, sl: 96 }),
    // ---- Hand Bell: a small bell drawn from his sleeve, lifted, rung forward three times
    hbDraw: ks(9, -40, -88, { lHx: 6, lHy: -44, hb: 1, hba: 92, tip: 2 }),
    hbLift: ks(9, -40, -88, { lHx: 11, lHy: -56, lEx: 6, lEy: -50, hb: 1, hba: 84, tip: -2 }),
    hbBack: ks(9, -40, -88, { lHx: 7, lHy: -60, lEx: 2, lEy: -52, hb: 1, hba: 128, lean: -1, tip: -4 }),
    hbRing: ks(9, -40, -88, { lHx: 15, lHy: -54, lEx: 8, lEy: -50, hb: 1, hba: 38, lean: 2, tip: 2, ring: 1 }),
    hbRingF: ks(9, -40, -88, { lHx: 13, lHy: -52, lEx: 7, lEy: -49, hb: 1, hba: 68, lean: 1, ring: 0.6 }),
    hbBack2: ks(9, -40, -88, { lHx: 8, lHy: -62, lEx: 2, lEy: -54, hb: 1, hba: 134, lean: -1, tip: -5 }),
    hbRing2: ks(9, -40, -88, { lHx: 16, lHy: -56, lEx: 9, lEy: -51, hb: 1, hba: 30, lean: 2, tip: 2, ring: 1 }),
    hbHigh: ks(9, -40, -88, { lHx: 5, lHy: -72, lEx: 1, lEy: -60, hb: 1, hba: 142, lean: -3, tip: -10, sl: 94 }),
    hbRing3: ks(10, -40, -86, { lHx: 19, lHy: -58, lEx: 10, lEy: -52, hb: 1, hba: 18, lean: 4, tip: 6, ring: 1, sl: 84 }),
    hbAway: ks(9, -40, -88, { lHx: 4, lHy: -36, hb: 0, tip: 0 }),
    // ---- A Question: the lantern lowered, his head tipped kindly to one side, the open hand: "go on"
    askLook: ks(10, -36, -92, { tip: 10, lean: 2, lg: 0.4, sl: 92 }),
    askLean: ks(10, -36, -92, { tip: 14, lean: 4, lHx: 8, lHy: -40, lg: 0.35 }),
    askOpen: ks(10, -36, -92, { tip: 12, lean: 5, lHx: 15, lHy: -44, lEx: 6, lEy: -44, open: 1, lg: 0.35 }),
    askHand: ks(10, -36, -92, { tip: 8, lean: 6, lHx: 20, lHy: -47, lEx: 9, lEy: -46, open: 1, lg: 0.6 }),
    askHandF: ks(10, -36, -92, { tip: 8, lean: 4, lHx: 15, lHy: -44, lEx: 7, lEy: -45, open: 1, lg: 0.45 }),
    // ---- Banked Fire: the staff drawn close, his far hand up round the lantern, closing; the light goes down
    bkLift: ks(6, -46, -96, { lHx: 6, lHy: -64, lEx: 4, lEy: -56, tip: -10, lg: 0.8 }),
    bkCup: ks(6, -46, -96, { lHx: 2, lHy: -84, lEx: 4, lEy: -66, tip: -16, lean: -2, open: 1, lg: 0.9 }),
    bkCup2: ks(6, -46, -96, { lHx: 1, lHy: -86, lEx: 3, lEy: -67, tip: -16, lean: -2, open: 1, lg: 0.7 }),
    bkShut: ks(6, -46, -96, { lHx: 0, lHy: -87, lEx: 3, lEy: -67, tip: -12, lean: -1, open: 0, lg: 0.05 }),
    bkShutF: ks(6, -46, -96, { lHx: 0, lHy: -86, lEx: 3, lEy: -66, tip: -10, lean: 0, open: 0, lg: 0.05 }),
    bkOpen: ks(8, -42, -90, { lHx: 4, lHy: -40, tip: 0, lg: 0.5 }),
    // ---- Call by Name: he turns to them, an open hand raised, then the fingers curl in: "come"
    clTurn: ks(9, -40, -88, { tip: -4, lean: -1, lHx: 6, lHy: -46 }),
    clRaise: ks(9, -40, -88, { tip: -2, lHx: 11, lHy: -60, lEx: 6, lEy: -52, open: 1 }),
    clOpen: ks(9, -40, -88, { tip: 0, lean: 1, lHx: 15, lHy: -62, lEx: 8, lEy: -54, open: 1, lg: 0.6 }),
    clBeckon: ks(9, -40, -88, { tip: 2, lean: -2, lHx: 7, lHy: -57, lEx: 4, lEy: -50, open: 0, lg: 0.7 }),
    clBeckonF: ks(9, -40, -88, { tip: 2, lean: -1, lHx: 6, lHy: -54, lEx: 3, lEy: -49, open: 0 }),
    // ---- The Wrong Song: the staff held out before him, the lantern swinging under it like a metronome
    snBreath: ks(9, -40, -88, { lean: -2, tip: -10, drop: -1 }),
    snSing: ks(15, -42, -60, { lean: 0, tip: -6, lHx: 6, lHy: -44, sl: 90, lg: 0.7 }),
    snL: ks(15, -42, -60, { lean: 0, tip: -6, lHx: 6, lHy: -44, sl: 52, lg: 0.8 }),
    snR: ks(15, -42, -60, { lean: 0, tip: -4, lHx: 6, lHy: -44, sl: 128, lg: 0.8 }),
    snHold: ks(15, -42, -60, { lean: 1, tip: -8, lHx: 6, lHy: -44, sl: 88, lg: 0.8 }),
    snR2: ks(15, -42, -60, { lean: 2, tip: -2, lHx: 6, lHy: -44, sl: 134, lg: 0.9 }),
    snEnd: ks(12, -40, -76, { lean: 0, tip: 2, lHx: 4, lHy: -38, sl: 100, lg: 0.6 }),
    // ---- Relight: the lantern raised up to the dark, brighter
    rlRaise: ks(8, -58, -92, { tip: -10, lg: 0.9, lHx: 6, lHy: -50 }),
    rlHigh: ks(8, -68, -92, { tip: -16, lean: -2, lg: 1, lHx: 10, lHy: -62, open: 1 }),
    rlLower: ks(9, -44, -90, { tip: -4, lg: 0.6 }),
    // ---- The Great Bell: the staff lifted off the floor and brought down on it; then he watches the bell
    gbRaise: ks(7, -60, -90, { lean: -1, tip: -6, lHx: 7, lHy: -56, lEx: 4, lEy: -52 }),
    gbHigh: ks(6, -72, -90, { lean: -2, tip: -10, drop: -1, lHx: 7, lHy: -66, lEx: 4, lEy: -58 }),
    gbStrike: ks(9, -42, -90, { lean: 3, tip: 4, drop: 3, lHx: 8, lHy: -40, lEx: 4, lEy: -44, sl: 70 }),
    gbStrikeF: ks(9, -42, -90, { lean: 2, tip: 2, drop: 2, lHx: 7, lHy: -40, lEx: 4, lEy: -44, sl: 104 }),
    gbWatch: ks(9, -40, -88, { lean: -1, tip: -12, lHx: 4, lHy: -36, lg: 0.6 }),
    gbWatch2: ks(9, -40, -88, { lean: -2, tip: -14, lHx: 4, lHy: -36, lg: 0.65 }),
    gbLower: ks(9, -40, -88, { tip: 0 }),
    // ---- Lantern Fall: both hands up to the lamps, then the far one lets go of them, one by one
    lfRaise: ks(7, -60, -92, { tip: -12, lean: -1, lHx: 10, lHy: -62, lEx: 6, lEy: -54, open: 1, lg: 0.8 }),
    lfHigh: ks(5, -68, -92, { tip: -16, lean: -2, lHx: 13, lHy: -74, lEx: 8, lEy: -62, open: 1, lg: 0.9 }),
    lfLet: ks(5, -68, -92, { tip: -14, lean: -1, lHx: 17, lHy: -66, lEx: 9, lEy: -58, open: 1, lg: 0.9 }),
    lfLetF: ks(5, -68, -92, { tip: -12, lean: -1, lHx: 18, lHy: -62, lEx: 10, lEy: -56, open: 1, lg: 0.9 }),
    lfHigh2: ks(5, -68, -92, { tip: -14, lean: -2, lHx: 12, lHy: -72, lEx: 8, lEy: -61, open: 1, lg: 0.9 }),
    lfLet2: ks(5, -68, -92, { tip: -10, lean: 1, lHx: 20, lHy: -60, lEx: 11, lEy: -55, open: 1, lg: 1 }),
    lfLower: ks(9, -42, -88, { tip: 0, lg: 0.5 }),
    // ---- Gathered Light: the staff held out forward and up in both hands, the light gathered and loosed
    llLift: ks(13, -58, -62, { lean: 1, tip: -6, lHx: 9, lHy: -56, lEx: 4, lEy: -50, lg: 0.8 }),
    llHigh: ks(15, -68, -56, { lean: 0, tip: -10, lHx: 11, lHy: -64, lEx: 5, lEy: -56, lg: 1 }),
    llAim: ks(17, -62, -40, { lean: 3, tip: -4, lHx: 12, lHy: -60, lEx: 6, lEy: -54, lg: 1, sl: 70 }),
    llAim2: ks(17, -62, -40, { lean: 4, tip: -2, lHx: 12, lHy: -60, lEx: 6, lEy: -54, lg: 1, sl: 66, drop: 1 }),
    llLoose: ks(14, -60, -46, { lean: -3, tip: -6, drop: 2, lHx: 9, lHy: -58, lEx: 5, lEy: -52, lg: 0.25, sl: 120 }),
    llLooseF: ks(13, -58, -50, { lean: -2, tip: -4, drop: 1, lHx: 8, lHy: -56, lEx: 5, lEy: -51, lg: 0.2, sl: 100 }),
    llLower: ks(9, -42, -88, { lg: 0.4 }),
    // ---- the end: he lowers the lantern and bows, and turns to go
    bow: ks(9, -36, -84, { lean: 5, tip: 22, drop: 2, lHx: 6, lHy: -40, lg: 0.4 }),
  };
  return P;
})();

// ---------------------------------------------------------------- him
ART.stranger = {
  rest: 'idle', facing: 'left', poses: KS_POSES, mass: 2, stride: 26, stepSfx: 'sgStep',
  hitY: 44, hitX: 6, front: 6, wide: 30, tall: 76, face: { x: -6, y: -62 },
  shoulder: p => { const G = ksRig(p); return { x: G.lamp.x, y: G.lamp.y }; },
  crystal: p => { const G = ksRig(p); return { x: -G.lamp.x, y: G.lamp.y }; },          // (lights that follow him follow his lantern)
  // struck: the body rocked back a little, the head with it, the lantern swinging on
  hurt: (h, p) => ({ lean: p.lean - 3, tip: p.tip - 10, drop: p.drop + 1, sl: p.sl + 30, rHx: p.rHx - 2, lHx: p.lHx - 2, hs: p.hs + 2 }),
  // Standing by: slow breath, the lantern turning a little on its hook. Now and then he lifts it a hand's width to
  // look up at his lamps; once in a while he bows his head, as if listening.
  idle(p, t, id, c) {
    const q = castBreath(p, t, id), T = (t + id * 2.7) % 12.4;
    p.sl += 5 * Math.sin(q * 0.7);
    p.lg = clamp((p.lg == null ? 0.5 : p.lg) + 0.06 * Math.sin(q * 1.3), 0, 1);
    if (T > 2.4 && T < 5.4) { const k = castBump(T, 2.4, 5.4, 0.6, 0.7); p.rHy -= 8 * k; p.tip -= 12 * k; p.lg += 0.25 * k; }
    else if (T > 8.6 && T < 10.6) { const k = castBump(T, 8.6, 10.6, 0.5, 0.6); p.tip += 10 * k; p.lean += k; }
    if (c.aimed) { p.tip -= 4; p.lg = Math.max(p.lg, 0.7); }
  },
  state(v, p, t) {
    const u = v.u;
    // yielding: he lowers the lantern, bows, and walks away into the dark at the back of the hall
    // (he bows, and after a moment he is gone into the dark: the fall the view plays is his bow, then the fade)
    if (u.yielded) {
      if (v.sgYieldT == null) { v.sgYieldT = t; v.fallT = t + 1.0; if (typeof View !== 'undefined' && View.lights) ksSay(View, u, 'Thank you. That is enough.', t + 0.3, 2.2); }
      const k = t - v.sgYieldT, B = KS_POSES.bow;
      const kb = smooth(clamp(k / 0.8, 0, 1));
      for (const key of ['lean', 'tip', 'drop', 'rHy', 'lHx', 'lHy', 'lg']) p[key] = lerp(p[key], B[key], kb);
    }
    if (p.ring > 0.05 && !u.down) v.bwRing = p.ring;
  },
  hitFx(v, t, dir, k, c) { Fx.sparks({ x: c.x, y: c.y, dx: -dir, dy: -0.4, n: 4, speed: 60, t0: t, tones: ['#fff4cc', '#3a3a46', '#16161c'] }); },
  draw: ksDraw,
  cloth(p) {
    const G = ksRig(p), fwd = clamp(p.lean / 5, -1, 1);
    return {
      hair: bwMir({ at: { x: G.headX + 2, y: G.headY + 9 }, dir: 100 - 4 * fwd, n: 6, seg: 3.4, droop: 1, K: 14, Z: 0.5, bend: 20, wave: 0.6 + Math.abs(fwd), wf: 1.6 }),
      strip1: bwMir({ at: { x: -3 + G.lean * 0.1, y: G.hipY }, dir: 92, n: 4, seg: 3, droop: 1, K: 12, Z: 0.5, wave: 0.5, wf: 2 }),
      strip2: bwMir({ at: { x: 7 + G.lean * 0.1, y: G.hipY - 1 }, dir: 88, n: 3, seg: 3, droop: 1, K: 12, Z: 0.5, wave: 0.5, wf: 2.2 }),
    };
  },
};
smoothArt(ART.stranger, { lag: { sl: 0.12, hs: 0.1 }, hold: { lean: 1, tip: 2 } });

// ---------------------------------------------------------------- his lamps
// A big paper lamp high over the floor on a cord that runs up out of the light. Its point is on the floor; the lamp
// hangs KL_UP above it. Channels: sw its sway (degrees), lg its light, shine (Lull) its light poured down, pour
// (Mend) a thread of light let down to him, gone (Lantern Fall: it has dropped).
const KL_UP = 108;
const KL_BASE = { sw: 0, lg: 0.6, shine: 0, pour: 0, gone: 0, hov: KL_UP };
const kl = o => Object.assign({}, KL_BASE, o);
const KL_POSES = {
  idle: kl({}), home: kl({}), down: kl({ lg: 0, sw: 6 }),
  mBright: kl({ lg: 1, sw: -3 }), mPour: kl({ lg: 1, pour: 1, sw: 2 }),
  lBright: kl({ lg: 0.9, sw: -4 }), lTilt: kl({ lg: 1, sw: 14 }), lShine: kl({ lg: 1, sw: -8, shine: 1 }), lShineF: kl({ lg: 0.8, sw: -4, shine: 0.3 }),
};
ART.slamp = {
  rest: 'idle', hz: 60, facing: 'left', poses: KL_POSES, mass: 0.6, floats: true,
  hitY: KL_UP, hitX: 0, front: 4, wide: 14, tall: KL_UP + 12, face: { x: 0, y: -KL_UP - 4 }, tagUp: KL_UP - 30,
  hurt: (h, p) => ({ sw: p.sw + 18, lg: p.lg * 0.7 }),
  idle(p, t, id) { const q = Math.floor(t * 30) / 30 + id * 1.7; p.sw += 4 * Math.sin(q * 0.8); p.lg = clamp(p.lg + 0.08 * Math.sin(q * 2.1 + id), 0, 1); },
  state(v, p, t) {
    const u = v.u;
    // lit again (Relight): up out of the dark once more
    if (!u.down && v.fallT !== null) { v.fallT = null; v.alpha = 1; }
    // gone out (spent by Lantern Fall, or his yielding): it falls dark and fades
    if (u.down && v.fallT === null) v.fallT = t;
    if (v.sgGoneT != null && t >= v.sgGoneT) p.gone = 1;
  },
  draw(p, st, o = {}) {
    castRamps(KSB);
    const R = KSB.R;
    prBegin(-20, -KL_UP - 140, 20, 2);
    if (!p.gone) {
      const a = (90 + (p.sw || 0)) * D2R, u = { x: Math.cos(a), y: Math.sin(a) }, top = { x: 0, y: -KL_UP - 120 };
      const c = { x: top.x + u.x * 120, y: top.y + u.y * 120 };
      prLine(top, { x: c.x - u.x * 11, y: c.y - u.y * 11 }, R.iron.m, true);
      ksLantern(c, u, R, clamp(p.lg, 0, 1), 1.6);
    }
    sprKeep(st, true, o.tint, '#fff0c8');
  },
};
// where a lamp is on the stage
function klLampAt(v) { const p = v.p || KL_POSES.idle, a = (90 + (p.sw || 0)) * D2R; return { x: v.x + Math.cos(a) * 120, y: v.y - KL_UP - 120 + Math.sin(a) * 120 }; }
ART.slamp.crystal = p => { const a = (90 + (p.sw || 0)) * D2R; return { x: Math.cos(a) * 120, y: -KL_UP - 120 + Math.sin(a) * 120 }; };

// their light on the stage, every frame (view.js glows asks each art's glowOf)
ART.stranger.glowOf = function (v, t, out) {
  if (v.u.down && !v.u.yielded) return;
  const L = ksLampAt(v), lg = clamp(v.p && v.p.lg != null ? v.p.lg : 0.5, 0, 1);
  out.push({ x: L.x, y: L.y, r: 30 + 30 * lg, col: KS_LIGHT, a: 0.1 + 0.18 * lg });
  // warded: a faint gold haze round him while his lamps burn
  if (v.u.lampWard && v.u.lampWard < 1) out.push({ x: v.x, y: v.y - 36, r: 46, col: KS_LIGHT, a: 0.07 + 0.03 * Math.sin(t * 2.2) });
};
ART.slamp.glowOf = function (v, t, out) {
  if (v.u.down || (v.p && v.p.gone)) return;
  const L = klLampAt(v), lg = clamp(v.p ? v.p.lg : 0.6, 0, 1);
  out.push({ x: L.x, y: L.y, r: 40 + 34 * lg, col: KS_LIGHT, a: 0.12 + 0.2 * lg });
};

// ---------------------------------------------------------------- effects
const ksPx = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
// a ring of sound rolling from (x0, y0) to (x1, y1) over its life, arriving as life ends: arcs that grow as they go
function ksArcs(q, e, u, tones) {
  const k = easeIn(u), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k), r = 6 + 22 * k, dir = Math.sign(e.x1 - e.x0) || -1;
  for (let j = 0; j < 3; j++) {
    const rr = r - j * 5; if (rr < 2) continue;
    for (let a = -70; a <= 70; a += 3) { const A = a * D2R; ksPx(q, x + dir * Math.cos(A) * rr - dir * j * 4, y + Math.sin(A) * rr * 1.3, tones[Math.min(tones.length - 1, j + (Math.abs(a) > 45 ? 1 : 0))]); ksPx(q, x + dir * Math.cos(A) * (rr - 1) - dir * j * 4, y + Math.sin(A) * (rr - 1) * 1.3, tones[Math.min(tones.length - 1, j + 1)]); }
  }
}
FX_KINDS.sgWave = (q, e, u) => ksArcs(q, e, u, e.sour ? ['#ffffff', '#e8e0a0', '#a0a050', '#5a5a20'] : KS_GLOW);
function ksNoteGlow(q, x, y, T) { q.save(); q.globalAlpha = 0.25; q.fillStyle = T[1]; q.fillRect(Math.round(x) - 4, Math.round(y) - 6, 14, 12); q.restore(); }
// a note of his song: a small glowing mark floating from the lantern to them on a wavering path (the wrong one wobbles)
FX_KINDS.sgNote = (q, e, u, dt) => {
  const k = smooth(u), x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k) - Math.sin(k * Math.PI) * 18 + Math.sin(dt * (e.sour ? 22 : 9)) * (e.sour ? 3 : 1.5);
  const T = e.sour ? ['#ffffff', '#f0e890', '#9a9a40'] : KS_GLOW;
  // a note shape twice size: a round head, a stem and a flag
  const N = (i, j, c) => { q.fillStyle = c; q.fillRect(Math.round(x) + i * 2, Math.round(y) + j * 2, 2, 2); };
  N(0, 0, T[0]); N(1, 0, T[1]); N(0, 1, T[1]); N(1, 1, T[2]); N(-1, 0, T[2]); N(2, 0, T[2]); N(2, -1, T[2]); N(2, -2, T[2]); N(2, -3, T[1]); N(3, -3, T[1]); N(4, -2, T[2]);
  ksNoteGlow(q, x, y, T);
  for (let i = 1; i < 5; i++) { const kk = smooth(Math.max(0, u - i * 0.03)); ksPx(q, lerp(e.x0, e.x1, kk), lerp(e.y0, e.y1, kk) - Math.sin(kk * Math.PI) * 18, T[2]); }
};
// a thread of light from (x0, y0) to (x1, y1): it runs down to its end, glows, and thins away
FX_KINDS.sgThread = (q, e, u, dt) => {
  const reach = clamp(u / 0.35, 0, 1), fade = 1 - clamp((u - 0.7) / 0.3, 0, 1), n = Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0) / 2);
  for (let i = 0; i <= n * reach; i++) {
    const k = i / n, w = Math.sin(k * 9 + dt * 6) * 1.2;
    if (hash2(i, Math.floor(dt * 20), 7) > fade) continue;
    ksPx(q, lerp(e.x0, e.x1, k) + w, lerp(e.y0, e.y1, k), (i + Math.floor(dt * 30)) % 5 ? KS_GLOW[2] : KS_GLOW[0]);
  }
};
// the Lull: a soft cone of light poured down from a lamp onto one of them, a pool on the floor where it lands
FX_KINDS.sgCone = (q, e, u, dt) => {
  const k = smooth(clamp(u / 0.4, 0, 1)) * (1 - smooth(clamp((u - 0.8) / 0.2, 0, 1)));
  if (k <= 0.02) return;
  q.save(); q.globalAlpha = 0.28 * k;
  const H = e.y1 - e.y0;
  for (let j = 0; j <= H; j += 1) { const w = Math.round(2 + (e.w - 2) * (j / H)), x = Math.round(lerp(e.x0, e.x1, j / H)); q.fillStyle = j % 3 ? '#ffe8a8' : '#fff4d0'; q.fillRect(x - w, Math.round(e.y0 + j), w * 2 + 1, 1); }
  q.restore();
  for (let i = 0; i < 10; i++) { const ph = (dt * 0.6 + hash2(i, e.seed, 1)) % 1; ksPx(q, e.x1 + (hash2(i, e.seed, 2) - 0.5) * e.w * 1.6, lerp(e.y0, e.y1, ph), KS_GLOW[1]); }
};
// a pool of light growing on the floor where a lamp will land (Lantern Fall's warning: the shape of what hits)
FX_KINDS.sgPool = (q, e, u) => {
  const k = easeIn(u), rx = Math.round(4 + 18 * k), ry = Math.max(1, Math.round(rx * 0.3));
  q.save(); q.globalAlpha = 0.25 + 0.45 * k; q.fillStyle = k > 0.8 ? '#fff4cc' : '#ffd98a';
  for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); q.fillRect(e.x - w, e.y + j, w * 2 + 1, 1); }
  q.restore();
};
// the great bell: green bronze, as wide as a man is tall, on a chain from the dark; it moves through the points
// e.keys ([time, x] pairs) on a shallow arc, swinging, so it is over each of them as its blow lands
FX_KINDS.sgGreatBell = (q, e, u, dt, t) => {
  const K = e.keys;
  let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++;
  const [t0, x0] = K[i], [t1, x1] = K[i + 1], f = clamp((t - t0) / (t1 - t0), 0, 1);
  // Catmull-Rom through the keys: smooth, and through every one exactly
  const xm = K[Math.max(0, i - 1)][1], xp = K[Math.min(K.length - 1, i + 2)][1];
  const ff = f, x = 0.5 * ((2 * x0) + (-xm + x1) * ff + (2 * xm - 5 * x0 + 4 * x1 - xp) * ff * ff + (-xm + 3 * x0 - 3 * x1 + xp) * ff * ff * ff);
  const dx = x - e.px, y = e.floor - 30 + dx * dx * 0.0016, ang = Math.atan2(dx, e.floor - 30 - e.py) * 0.9;
  e.now = { x, y };
  const u2 = { x: Math.sin(ang), y: Math.cos(ang) }, n = { x: -u2.y, y: u2.x };
  // the chain from the dark above
  const crown = { x: x - u2.x * 26, y: y - u2.y * 26 };
  for (let s = 0; s < 1; s += 0.012) { const cx = lerp(e.px, crown.x, s), cy = lerp(e.py, crown.y, s); if (cy < -4) continue; q.fillStyle = Math.floor(s * 80) % 2 ? '#3a3a46' : '#8a8a96'; q.fillRect(Math.round(cx) - 1, Math.round(cy), 3, 2); }
  // the bell: a profile along u2 from its crown, lit from the upper left, its lip bright
  const prof = [[0, 6], [3, 9], [8, 11], [16, 12.5], [24, 15], [30, 18.5], [33, 20.5], [35, 21]];
  const B = ['#0e1a14', '#1e3428', '#2e4a3c', '#4e7a60', '#8ec8a4', '#d8f0e0'];
  for (let j = 0; j < prof.length - 1; j++) for (let kk = prof[j][0]; kk < prof[j + 1][0]; kk += 0.5) {
    const w = lerp(prof[j][1], prof[j + 1][1], (kk - prof[j][0]) / (prof[j + 1][0] - prof[j][0]));
    for (let s = -w; s <= w; s += 0.7) {
      const lit = -s / w, c = lit > 0.6 ? B[4] : lit > 0.2 ? B[3] : lit > -0.4 ? B[2] : B[1];
      ksPx(q, crown.x + u2.x * kk + n.x * s, crown.y + u2.y * kk + n.y * s, kk > 31 ? (lit > 0 ? '#c89a3c' : '#7a5a1c') : c);
    }
  }
  // its mouth, dark, and a gleam that runs along it as it swings
  for (let s = -20; s <= 20; s += 0.7) ksPx(q, crown.x + u2.x * 35.5 + n.x * s, crown.y + u2.y * 35.5 + n.y * s, '#060806');
  ksPx(q, crown.x + u2.x * 12 - n.x * 8, crown.y + u2.y * 12 - n.y * 8, B[5]);
};
// its shadow on the floor under it
FX_FLOOR.add && FX_FLOOR.add('sgBellShadow');
FX_KINDS.sgBellShadow = (q, e) => {
  const B = e.bell && e.bell.now; if (!B) return;
  const near = clamp(1 - (e.floor - 30 - B.y) / 140, 0, 1), rx = Math.round(10 + 16 * near), ry = Math.max(2, Math.round(rx * 0.25));
  q.save(); q.globalAlpha = 0.2 + 0.35 * near; q.fillStyle = '#0a0a10';
  for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(1 - (j / (ry + 0.5)) ** 2)); q.fillRect(Math.round(B.x) - w, e.floor + j, w * 2 + 1, 1); }
  q.restore();
};
// Gathered Light: the light drawn into the lantern (motes spiralling in, a shrinking ring), then a beam to them
FX_KINDS.sgGather = (q, e, u, dt) => {
  const r = Math.round(40 * (1 - easeOut(u)) + 3);
  for (let a = 0; a < 360; a += 8) { const A = (a + dt * 90) * D2R; ksPx(q, e.x + Math.cos(A) * r, e.y + Math.sin(A) * r * 0.9, a % 24 ? KS_GLOW[2] : KS_GLOW[0]); }
  for (let i = 0; i < 16; i++) { const ph = (dt * 0.9 + hash2(i, 3, 9)) % 1, A = hash2(i, 4, 9) * 6.28 + ph * 3, rr = (1 - ph) * 54; ksPx(q, e.x + Math.cos(A) * rr, e.y + Math.sin(A) * rr, KS_GLOW[ph > 0.7 ? 0 : 1]); }
};
FX_KINDS.sgBeam = (q, e, u) => {
  const w = Math.round(5 * (1 - u)) + 1, n = Math.ceil(Math.hypot(e.x1 - e.x0, e.y1 - e.y0)), nx = -(e.y1 - e.y0) / n, ny = (e.x1 - e.x0) / n;
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = lerp(e.x0, e.x1, k), y = lerp(e.y0, e.y1, k);
    for (let s = -w; s <= w; s++) ksPx(q, x + nx * s, y + ny * s, Math.abs(s) < w * 0.4 ? KS_GLOW[0] : Math.abs(s) < w * 0.8 ? KS_GLOW[1] : KS_GLOW[2]);
  }
};
// the mark on whoever the light is aimed at: a small ring of light round their middle, tightening
FX_KINDS.sgMark = (q, e, u) => {
  const r = Math.round(16 - 10 * easeIn(u));
  for (let a = 0; a < 360; a += 10) { const A = a * D2R; ksPx(q, e.x + Math.cos(A) * r, e.y + Math.sin(A) * r * 0.5, a % 30 ? KS_GLOW[2] : KS_GLOW[0]); }
};

// ---------------------------------------------------------------- set off as his moves play
// (the lines he says: over him, in his gold, for a while; main.js draws View.sayLines)
function ksSay(V, u, text, t0, life = 2.4) { V.sayLines = (V.sayLines || []).filter(s => s.t0 + s.life > t0 - 1 && s.t0 < t0 + 30); V.sayLines.push({ u, text, t0, life, color: '#ffe8b0' }); }
// what he asks each of them (A Question): something from their own story, kindly
const KS_ASK = {
  hero: 'Whose fire is that, really? I think you know.',
  mage: 'Who taught you to be this brave? Were they kind?',
  duelist: 'Who are you hiding from, behind the mask?',
  archer: 'When did you last sleep through the night?',
  healer: 'Do you still sing it the way we taught you?',
};
ART.stranger.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor), t0 = a.t0, id = a.id, bl = a.blows;
  const tvOf = b => V.of(b.tgt || a.target), mid = q => ({ x: q.x, y: q.y - 20 });
  const lamp = () => ksLampAt(av);
  if (id === 'sgArc') {
    if (bl[0] && due('s1', bl[0].L)) { Fx.dust({ x: tvOf(bl[0]).x + dir * 6, y: tvOf(bl[0]).y, dir, n: 4, t0: bl[0].L }); V.shake = { t0: bl[0].L, amp: 2 }; }
    if (bl[1] && due('s2', bl[1].L)) { const p = mid(tvOf(bl[1])); V.lights.push({ x: p.x, y: p.y, r: 40, col: KS_LIGHT, a: 0.35, t0: bl[1].L, life: 0.18 }); Fx.sparks({ x: p.x, y: p.y, dx: -dir, dy: -0.5, n: 6, speed: 50, t0: bl[1].L, tones: KS_GLOW }); }
  }
  if (id === 'sgWalk') {
    if (due('say', t0 + 2.4)) ksSay(V, a.actor, 'Sit down. Let me look at you.', t0 + 2.4, 1.6);
    if (bl[0] && due('tap', bl[0].L)) { const p = tvOf(bl[0]); V.shake = { t0: bl[0].L, amp: 4, down: true, len: 0.3 }; Fx.ring({ x: p.x, y: p.y + 1, r0: 4, r1: 36, life: 0.4, t0: bl[0].L, tones: KS_GLOW }); V.lights.push({ x: p.x, y: p.y - 30, r: 60, col: KS_LIGHT, a: 0.35, t0: bl[0].L, life: 0.22 }); }
  }
  if (id === 'sgBell' || id === 'sgSong') {
    bl.forEach((b, i) => {
      const go = b.L - (id === 'sgBell' ? 0.36 : 0.42);
      if (!due('w' + i, go)) return;
      const from = id === 'sgBell' ? ksHandAt(av) : lamp(), to = mid(tvOf(b)), sour = id === 'sgSong' && i === bl.length - 1;
      Fx.kind(id === 'sgBell' ? 'sgWave' : 'sgNote', { x0: from.x, y0: from.y, x1: to.x, y1: to.y, t0: go, life: b.L - go, sour });
      V.lights.push({ x: from.x, y: from.y, r: 26, col: KS_LIGHT, a: 0.25, t0: go, life: 0.2 });
    });
  }
  if (id === 'sgAsk') {
    if (due('say', t0 + 0.5)) ksSay(V, a.actor, KS_ASK[a.target.kind] || 'What are you climbing toward?', t0 + 0.5, 2.6);
    if (bl[0] && due('q', bl[0].L - 0.5)) Fx.kind('sgWave', { x0: av.x - dir * 14, y0: av.y - 46, x1: a.target.x, y1: a.target.y - 22, t0: bl[0].L - 0.5, life: 0.5 });
  }
  if (id === 'sgBank') {
    if (due('say', t0 + 0.4)) ksSay(V, a.actor, 'That fire is too heavy for you. Rest it.', t0 + 0.4, 2.2);
    const hv = V.of(a.target);
    if (bl[0] && due('dim', bl[0].L - 0.9)) Fx.kind('sgThread', { x0: lamp().x, y0: lamp().y, x1: hv.x, y1: hv.y - 22, t0: bl[0].L - 0.9, life: 1.1 });
    if (bl[0] && due('shut', bl[0].L)) { V.lights.push({ x: hv.x, y: hv.y - 22, r: 46, col: [120, 100, 80], a: 0.3, t0: bl[0].L, life: 0.3 }); Fx.dust({ x: hv.x, y: hv.y - 18, dir: 0, n: 5, t0: bl[0].L }); }
  }
  if (id === 'sgCall') {
    if (due('say', t0 + 0.5)) ksSay(V, a.actor, a.target.kind === 'hero' ? 'You. Stand still a moment.' : 'You. Come and rest a while.', t0 + 0.5, 2.0);
    if (bl[0] && due('pull', bl[0].L - 0.3)) Fx.kind('sgThread', { x0: ksHandAt(av).x, y0: ksHandAt(av).y, x1: a.target.x, y1: a.target.y - 22, t0: bl[0].L - 0.3, life: 0.7 });
  }
  if (id === 'sgSong' && due('say', t0 + 0.3)) ksSay(V, a.actor, 'I know this one. Sing it with me.', t0 + 0.3, 1.6);
  if (id === 'sgRelight') {
    if (due('up', t0 + 1.3)) {
      Sfx.play('sgRelight', t0 + 1.3 - t);
      for (const v of V.vis) if (v.u.kind === 'slamp' && v.u.down && !v.u.spent) { const L = klLampAt(v); Fx.kind('sgThread', { x0: lamp().x, y0: lamp().y, x1: L.x, y1: L.y, t0: t0 + 1.3, life: 1.0 }); }
      V.lights.push({ follow: av, r: 70, col: KS_LIGHT, a: 0.4, t0: t0 + 1.3, life: 0.9 });
    }
  }
  if (id === 'sgGreat') {
    // the floor struck, the chain heard in the dark, then the bell
    if (due('strike', t0 + 1.36)) { Sfx.play('sgStrike', t0 + 1.36 - t); V.shake = { t0: t0 + 1.36, amp: 3, down: true, len: 0.25 }; Fx.dust({ x: av.x - dir * 10, y: av.y, dir: -dir, n: 5, t0: t0 + 1.36 }); Fx.dust({ x: av.x + dir * 6, y: av.y, dir, n: 5, t0: t0 + 1.36 }); }
    if (due('chain', t0 + 1.7)) Sfx.play('sgChain', t0 + 1.7 - t);
    if (due('bell', t0 + 1.9)) {
      const floor = a.actor.y, W = 640, keys = [[t0 + 1.9, W + 80]];
      const passes = [0, 1, 2].map(p => bl.filter(b => b.def.pass === p));
      passes.forEach((P, pi) => {
        if (!P.length) return;
        const xs = P.map(b => tvOf(b).x), first = P[0].L, last = P[P.length - 1].L, goingLeft = pi % 2 === 0;
        keys.push([first - 0.45, goingLeft ? xs[0] + 110 : xs[0] - 110]);
        P.forEach((b, j) => keys.push([b.L, xs[j]]));
        keys.push([last + 0.4, goingLeft ? xs[xs.length - 1] - 120 : xs[xs.length - 1] + 120]);
      });
      const end = bl[bl.length - 1].L;
      keys.push([end + 1.0, -160]);
      const bell = { px: 300, py: -260, floor, keys, t0: t0 + 1.9, life: end + 1.0 - (t0 + 1.9) };
      Fx.kind('sgGreatBell', bell);
      Fx.kind('sgBellShadow', { bell, floor, t0: t0 + 1.9, life: bell.life });
    }
    bl.forEach((b, i) => {
      if (!due('h' + i, b.L)) return;
      const p = tvOf(b);
      if (b.def.slot === 0) Sfx.play('sgToll', b.L - t, b.def.pass);
      V.shake = { t0: b.L, amp: b.def.slot === 0 ? 4 : 2 };
      V.lights.push({ x: p.x, y: p.y - 24, r: 50, col: [160, 230, 190], a: 0.3, t0: b.L, life: 0.16 });
      Fx.sparks({ x: p.x, y: p.y - 22, dx: b.def.pass % 2 ? 1 : -1, dy: -0.3, n: 4, speed: 70, t0: b.L, tones: ['#d8f0e0', '#8ec8a4', '#2e4a3c'] });
    });
  }
  if (id === 'sgFall') {
    const lamps = V.vis.filter(v => v.u.kind === 'slamp');
    bl.forEach((b, i) => {
      const p = tvOf(b), dropT = b.L - 0.55, poolT = b.L - (i === 0 ? 1.4 : 0.9);
      if (due('pool' + i, poolT)) Fx.kind('sgPool', { x: p.x, y: p.y + 1, t0: poolT, life: b.L - poolT });
      if (due('drop' + i, dropT)) {
        // the lamp that falls: a living one from where it hangs (it is gone from its cord), else one let down from the dark
        const lv = lamps.filter(v => !v.u.down)[0] || null, from = lv ? klLampAt(lv) : { x: p.x + dir * 20, y: -20 };
        if (lv) { lv.sgGoneT = dropT; lv.u.sgDropping = true; }
        Fx.kind('sgDropFall', { x0: from.x, y0: from.y, x1: p.x, y1: p.y - 14, t0: dropT, life: 0.55 });
        Sfx.play('sgSnap', dropT - t);
      }
      if (due('burst' + i, b.L)) {
        V.shake = { t0: b.L, amp: 3, down: true, len: 0.25 };
        V.lights.push({ x: p.x, y: p.y - 16, r: 64, col: KS_LIGHT, a: 0.45, t0: b.L, life: 0.25 });
        Fx.ring({ x: p.x, y: p.y + 1, r0: 6, r1: 40, life: 0.4, t0: b.L, tones: KS_GLOW });
        Fx.kind('tongues', { x: p.x, y: p.y + 1, w: 12, ry: 3, n: 6, h: 22, life: 0.7, spread: 0.12, seed: 31 + i * 7, t0: b.L });
      }
    });
  }
  if (id === 'sgBeam') {
    const b = bl[0]; if (!b) return;
    const p = mid(tvOf(b));
    if (due('say', t0 + 0.6)) ksSay(V, a.actor, 'Forgive me. This part is going to hurt.', t0 + 0.6, 2.0);
    if (due('gather', t0 + 1.4)) { const L = lamp(); Fx.kind('sgGather', { x: L.x, y: L.y, t0: t0 + 1.4, life: b.L - (t0 + 1.4) }); V.lights.push({ follow: av, r: 80, col: KS_LIGHT, a: 0.4, t0: t0 + 1.4, life: b.L - (t0 + 1.4), grow: true }); }
    if (due('mark', b.L - 1.1)) Fx.kind('sgMark', { x: p.x, y: p.y + 4, t0: b.L - 1.1, life: 1.1 });
    if (due('beam', b.L - 0.04)) {
      const L = lamp();
      Fx.kind('sgBeam', { x0: L.x, y0: L.y, x1: p.x, y1: p.y, t0: b.L - 0.04, life: 0.3 });
      V.lights.push({ x: p.x, y: p.y, r: 90, col: [255, 250, 230], a: 0.6, t0: b.L, life: 0.3 });
      V.shake = { t0: b.L, amp: 5, len: 0.35 };
      Fx.ring({ x: p.x, y: p.y + 21, r0: 6, r1: 56, life: 0.5, t0: b.L, tones: KS_GLOW });
    }
  }
};
// a lamp falling, as an effect (drawn with the sprite helpers into its own little canvas each frame)
FX_KINDS.sgDropFall = (q, e, u) => {
  const k = easeIn(u), x = Math.round(lerp(e.x0, e.x1, k)), y = Math.round(lerp(e.y0, e.y1, k));
  // a falling lamp, drawn plainly in pixels: its body, ribs and cap, turning as it drops
  const tilt = Math.sin(u * 7) * (1 - u) * 0.6;
  for (let j = -9; j <= 9; j++) {
    const w = Math.round(7 * Math.sqrt(Math.max(0, 1 - (j / 9.5) ** 2)));
    for (let i = -w; i <= w; i++) {
      const xx = x + i + Math.round(j * tilt), yy = y + j, c = i < -w * 0.3 ? '#d8b874' : i < w * 0.4 ? '#fff0c0' : '#ffffff';
      ksPx(q, xx, yy, Math.abs(i) % 4 === 3 ? '#d8b874' : c);
    }
  }
  for (let i = -4; i <= 4; i++) { ksPx(q, x + i + Math.round(-10 * tilt), y - 10, '#3e2c1c'); ksPx(q, x + i + Math.round(10 * tilt), y + 10, '#3e2c1c'); }
  // its cord, flicking up behind it
  for (let s = 1; s < 14; s++) ksPx(q, x + Math.round(Math.sin(s * 0.6 + u * 8) * 2), y - 10 - s * 2, '#4a4a56');
};
// the lamps' own moves
ART.slamp.actFx = function (V, a, t, due) {
  const av = V.of(a.actor), L = klLampAt(av), t0 = a.t0;
  if (a.id === 'slMend') {
    const boss = V.vis.find(v => v.u.kind === 'stranger' && !v.u.down);
    if (boss && due('pour', t0 + 0.5)) { const B = ksLampAt(boss); Fx.kind('sgThread', { x0: L.x, y0: L.y + 10, x1: B.x, y1: B.y, t0: t0 + 0.5, life: 1.4 }); Sfx.play('sgMend', t0 + 0.5 - t); V.lights.push({ x: L.x, y: L.y, r: 60, col: KS_LIGHT, a: 0.35, t0: t0 + 0.5, life: 1.4 }); }
  }
  if (a.id === 'slLull') {
    const b = a.blows[0]; if (!b) return;
    const p = V.of(b.tgt || a.target);
    if (due('cone', b.L - 0.8)) Fx.kind('sgCone', { x0: L.x, y0: L.y + 12, x1: p.x, y1: p.y, w: 14, seed: a.actor.id, t0: b.L - 0.8, life: 1.3 });
    if (due('in', b.L)) V.lights.push({ x: p.x, y: p.y - 20, r: 44, col: KS_LIGHT, a: 0.4, t0: b.L, life: 0.4 });
  }
};

// ---------------------------------------------------------------- their voices: paper, bronze and a quiet man
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  sgStep(S, t) { S.burst(t, { dur: 0.05, f: 500, f1: 180, type: 'lowpass', gain: 0.05 }); },
  // the staff through the air: a long low swish; the lantern swung after it, its paper rattling
  sgSwish(S, t) { S.swish(t, { dur: 0.34, f0: 260, fp: 1300, f1: 500, q: 1.2, gain: 0.16, peak: 0.6, pan: 0.4 }); },
  sgLampSwing(S, t) {
    S.swish(t, { dur: 0.3, f0: 600, fp: 2400, f1: 900, q: 2, gain: 0.08, peak: 0.7, pan: 0.4 });
    S.noise(t + 0.24, 0.12, { filter: 'bandpass', f0: 3200, f1: 1800, q: 3, gain: 0.07, attack: 0.01 });
    S.ring(t + 0.3, { f: 880, dur: 0.6, gain: 0.04, parts: [1, 2.4, 3.8], vary: 0.01 });
  },
  // the long walk's end: the lantern lifted (a soft hum), the crook coming down
  sgHush(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 330, f1: 294, gain: 0.05, attack: 0.2 }); S.swish(t + 0.4, { dur: 0.24, f0: 300, fp: 1000, f1: 360, q: 1.1, gain: 0.16, peak: 0.7 }); S.thump(t + 0.62, { f0: 110, f1: 50, dur: 0.3, gain: 0.26 }); },
  // the hand bell: a bright small bronze ring; the last one bigger
  sgHand(S, t) { S.ring(t + 0.3, { f: 1568, dur: 1.2, gain: 0.07, parts: [1, 2.32, 3.9, 5.2], vary: 0.004, bend: 0.998 }); S.burst(t + 0.3, { dur: 0.02, f: 6000, type: 'highpass', gain: 0.05 }); },
  sgHandBig(S, t) { S.ring(t + 0.56, { f: 1318, dur: 1.8, gain: 0.1, parts: [1, 2.32, 3.9, 5.2], vary: 0.004, bend: 0.997 }); S.ring(t + 0.56, { f: 659, dur: 1.8, gain: 0.05, parts: [1, 2.01], vary: 0.004 }); S.burst(t + 0.56, { dur: 0.03, f: 5000, type: 'highpass', gain: 0.07 }); },
  // a question: one low held note, and a soft chime as it lands
  sgAsk(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 220, f1: 220, gain: 0.06, attack: 0.4 }); S.tone(t, 0.9, { type: 'sine', f0: 330, f1: 330, gain: 0.03, attack: 0.5 }); S.ring(t + 0.9, { f: 990, dur: 1.0, gain: 0.05, parts: [1, 2.76], vary: 0.004 }); },
  // banked fire: a breath drawn in, the light smothered
  sgBank(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 400, f1: 1800, q: 1.4, gain: 0.08, attack: 0.5 }); S.burst(t + 0.62, { dur: 0.25, f: 700, f1: 120, type: 'lowpass', gain: 0.16 }); S.tone(t + 0.62, 0.4, { type: 'sine', f0: 392, f1: 196, gain: 0.05 }); },
  sgCall(S, t) { S.tone(t, 0.5, { type: 'sine', f0: 262, f1: 294, gain: 0.05, attack: 0.2 }); S.ring(t + 0.52, { f: 1175, dur: 0.8, gain: 0.05, parts: [1, 2.4], vary: 0.004 }); },
  // his song: soft sung notes (a pure tone with a little air), the wrong one late and flat
  sgNote(S, t, n) { const f = [523, 587, 659, 698][((n || 0) % 4)]; S.tone(t + 0.3, 0.42, { type: 'triangle', f0: f, f1: f, gain: 0.06, attack: 0.05, air: 0.3 }); },
  sgNoteWrong(S, t) { S.tone(t + 0.42, 0.7, { type: 'triangle', f0: 740, f1: 700, gain: 0.07, attack: 0.04, air: 0.4 }); S.tone(t + 0.42, 0.7, { type: 'triangle', f0: 523, f1: 523, gain: 0.03, attack: 0.04 }); },
  sgRelight(S, t) { S.tone(t, 1.0, { type: 'sine', f0: 392, f1: 784, gain: 0.05, attack: 0.5 }); for (let i = 0; i < 3; i++) S.ring(t + 0.6 + i * 0.12, { f: 1568 + i * 196, dur: 0.6, gain: 0.03, parts: [1, 2.76], vary: 0.004 }); },
  sgMend(S, t) { S.tone(t, 1.2, { type: 'sine', f0: 523, f1: 659, gain: 0.04, attack: 0.5 }); S.ring(t + 1.1, { f: 2093, dur: 0.6, gain: 0.03, parts: [1, 2.76], vary: 0.004 }); },
  // the great bell: the staff on the floor, the chain in the dark, the rush of it coming, and its toll
  sgStrike(S, t) { S.burst(t, { dur: 0.03, f: 2400, type: 'highpass', gain: 0.12 }); S.thump(t, { f0: 120, f1: 50, dur: 0.35, gain: 0.3 }); S.ring(t, { f: 196, dur: 1.4, gain: 0.05, parts: [1, 2.01, 3.02], vary: 0.004 }); },
  sgChain(S, t) { for (let i = 0; i < 9; i++) S.burst(t + i * 0.06 + Math.random() * 0.02, { dur: 0.025, f: 3800 - i * 120, type: 'bandpass', gain: 0.06 }); },
  sgRush(S, t) { S.swish(t, { dur: 0.9, f0: 120, fp: 700, f1: 300, q: 0.9, gain: 0.2, peak: 0.9, pan: 0.6 }); S.noise(t + 0.4, 0.5, { filter: 'lowpass', f0: 300, f1: 900, q: 0.8, gain: 0.08, attack: 0.4 }); },
  sgToll(S, t, pass) {
    const f = [98, 92.5, 87.3][pass || 0];
    S.thump(t, { f0: 90, f1: 40, dur: 0.5, gain: 0.34 });
    S.ring(t, { f, dur: 3.2, gain: 0.16, parts: [1, 2.0, 2.4, 3.0, 4.2, 5.4], vary: 0.003, bend: 0.999 });
    S.ring(t, { f: f * 4, dur: 1.6, gain: 0.05, parts: [1, 1.5], vary: 0.004 });
    S.burst(t, { dur: 0.04, f: 3000, type: 'highpass', gain: 0.14 });
  },
  // the lamps: a cord snapping, the fall, the burst of pale fire
  sgSnap(S, t) { S.burst(t, { dur: 0.02, f: 4000, type: 'highpass', gain: 0.1 }); S.swish(t + 0.05, { dur: 0.5, f0: 400, fp: 1600, f1: 600, q: 1.4, gain: 0.07, peak: 0.95, pan: 0.3 }); },
  sgDrop(S, t) { S.burst(t + 0.8, { dur: 0.4, f: 2400, f1: 300, type: 'lowpass', gain: 0.22 }); S.fire && S.fire(t + 0.8, { dur: 0.6, gain: 0.12 }); S.thump(t + 0.8, { f0: 140, f1: 60, dur: 0.25, gain: 0.2 }); },
  // Gathered Light: the light drawn in (a rising chord), and loosed (a bright crack and a long ring)
  sgGather(S, t) {
    for (const [f, d] of [[392, 0], [494, 0.25], [587, 0.5], [784, 0.75]]) S.tone(t + d, 1.1 - d, { type: 'sine', f0: f, f1: f * 1.01, gain: 0.045, attack: 0.3 });
    S.burst(t + 1.1, { dur: 0.05, f: 5000, type: 'highpass', gain: 0.22 }); S.ring(t + 1.1, { f: 1568, dur: 1.6, gain: 0.08, parts: [1, 1.5, 2.76], vary: 0.004 }); S.thump(t + 1.1, { f0: 130, f1: 50, dur: 0.4, gain: 0.3 });
  },
  slLull(S, t) { S.tone(t, 0.9, { type: 'sine', f0: 659, f1: 523, gain: 0.045, attack: 0.4 }); S.tone(t, 0.9, { type: 'sine', f0: 330, f1: 262, gain: 0.03, attack: 0.5 }); },
});

// ---------------------------------------------------------------- his numbers
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.stranger = NUM_STYLE.stranger || NUM_STYLE.bwtall;

// ---------------------------------------------------------------- in the acts: act 3's boss, at the Abbey
// (the checking pages load this file without the run: the parts below wait for it)
if (typeof ACTS !== 'undefined') ACTS[3].enc.boss = [{ name: 'The Stranger', kinds: ['stranger', 'slamp', 'slamp', 'slamp'] }];
if (typeof placeEnemies === 'function') {
  const ksBasePlace = placeEnemies;
  // he stands in the middle of the hall with his lamps hung over the floor between (KS_PLACE, js/foes/stranger-moves.js)
  placeEnemies = function (kinds) { return kinds[0] === 'stranger' && kinds.length === KS_PLACE.length ? KS_PLACE.map(e => Object.assign({}, e)) : ksBasePlace(kinds); };
}
if (typeof DROPS_OF !== 'undefined' && DROPS_OF.golem) Object.assign(DROPS_OF, { stranger: DROPS_OF.golem });

// ---------------------------------------------------------------- his scenes (stand-in panels until the user's pictures)
// How he talks (plan 12 section 9, plan 14): polite from the first line to the last, longer lines than anyone, asks
// questions, says thank you, never lies.
if (typeof CUTSCENES !== 'undefined') Object.assign(CUTSCENES, {
  strangerAbbey: [
    { pic: 'abbey-hall', desc: 'The great hall of the Lantern Abbey at night: hundreds of small paper lamps hanging in the dark under a high roof, a huge green bronze bell up in the rafters. In the middle of the stone floor the tall man in grey stands with his crooked staff and its paper lantern; three big lamps hang above him. The swordsman, the mage, the masked fencer, the archer and the hooded healer come in through the doors.',
      lines: [
        { id: 'ice', who: 'stranger', mood: 'smile', text: "You made it. How was the ice on the way back?" },
        { id: 'held', who: 'hero', mood: 'half', text: 'It held. Just.' },
        { id: 'arm', who: 'mage', mood: 'surprised', with: 'healer', friends: { healer: 'look' }, cueWord: 'arm', text: "Celestia, that's him! He's the one who fixed my arm!" },
        { id: 'arm', who: 'mage', mood: 'happy', without: 'healer', text: "Look! My arm's all better." },
        { id: 'you', who: 'healer', mood: 'surprised', with: 'mage', text: 'Oh! You meant him?' },
        { id: 'seat', who: 'stranger', mood: 'smile', with: 'healer', text: 'Hello, Celestia. I still keep your seat for you.' },
        { id: 'window', who: 'archer', mood: 'neutral', with: 'healer', text: 'Second row. By the window.' },
        { id: 'faces', who: 'healer', mood: 'amused', with: 'archer', text: "You used to pull faces at me through it." },
        { id: 'started', who: 'archer', mood: 'grin', with: 'healer', text: "You started it.", friends: { mage: 'laugh' } },
        { id: 'lessons', who: 'mage', mood: 'happy', with: 'healer', text: "Is this where you learned to sing?" },
        { id: 'songs', who: 'healer', mood: 'smile', text: 'He taught me every song I know.' },
        { id: 'doors', who: 'healer', alt: ['hero'], mood: 'neutral', text: "Could you open the upper doors, please?", pre: 0.42, friends: { hero: 'look' }, cueWord: 'doors' },
        { id: 'no', who: 'stranger', mood: 'sad', text: "I was hoping you'd just come to see the swords.", pre: 0.55 },
        { id: 'bar', who: 'stranger', mood: 'sad', text: "No. I can't let you go up.", friends: { healer: 'recoil', mage: 'lean' } },
        { id: 'road', who: 'archer', mood: 'worried', alt: ['duelist', 'mage', 'healer', 'hero'], text: "What about the road? It'll be full of monsters again tomorrow." },
        { id: 'pray', who: 'stranger', mood: 'sad', text: "I know. I used to pray for someone to close the wound. I didn't know then what would happen to the embers." },
        { id: 'what', who: 'duelist', mood: 'neutral', alt: ['mage', 'healer', 'archer', 'hero'], text: 'What happens to them?' },
        { id: 'out', who: 'stranger', mood: 'lantern', text: "They go out.", hold: 0.45, friends: { hero: 'bow', mage: 'look' }, cueWord: 'out' },
        { id: 'night', who: 'stranger', mood: 'lantern', text: "Celestia, do you remember the night we heard somebody singing in here?", with: 'healer' },
        { id: 'pews', who: 'healer', mood: 'worried', text: "We looked under every pew." },
        { id: 'verse', who: 'stranger', mood: 'sad', friends: { healer: 'bow' }, cueWord: 'next', text: "It was coming from one of the swords. I sang a verse. Somebody sang the next one.", with: 'healer' },
        { id: 'verse', who: 'stranger', mood: 'lantern', text: "I heard somebody singing in one of these swords once. I sang a verse and they sang the next one.", without: 'healer' },
        { id: 'whose', who: 'hero', mood: 'worried', text: "Whose sword?" },
        { id: 'find', who: 'stranger', mood: 'sad', text: "I don't know. I took it up to the wound to find out. I can show you what I saw there." },
        { id: 'come', who: 'hero', mood: 'neutral', text: "Then come with us." },
        { id: 'back', who: 'stranger', mood: 'sad', text: "I've let people through those doors before. I had to go up and get their swords.", friends: { duelist: 'bow', archer: 'look' }, cueWord: 'swords' },
        { id: 'promise', who: 'stranger', mood: 'lantern', text: "If you get past me, I'll meet you at the wound and tell you everything. I promise." },
        { id: 'fight', who: 'healer', mood: 'worried', alt: ['hero'], text: 'I have to fight you?', pre: 0.5 },
        { id: 'sorry', who: 'stranger', mood: 'sad', with: 'healer', text: "I'm sorry, Celestia." },
        { id: 'sorry', who: 'stranger', mood: 'sad', without: 'healer', text: "I'm afraid so." },
      ] },
  ],
  strangerThanks: [
    { pic: 'abbey-after', desc: 'The Abbey hall, quieter: the three big lamps are dark, the great bell hangs still. The tall man in grey lowers his lantern and gives a small bow. The party stands breathing hard, weapons still up.',
      lines: [
        { id: 'strong', who: 'stranger', mood: 'thankful', text: "You're a good deal stronger than I hoped you would be." },
        { id: 'free', who: 'mage', mood: 'surprised', alt: ['duelist', 'archer', 'hero'], text: "Wait, that's it? You're just letting us go?" },
        { id: 'word', who: 'stranger', mood: 'smile', text: "I gave you my word, didn't I? I'll see you at the wound." },
        { id: 'talk', who: 'healer', mood: 'sad', text: "All those nights we sat up talking. You could've told me.", pre: 0.6 },
        { id: 'nearly', who: 'stranger', mood: 'sad', with: 'healer', text: "I very nearly did. Then I thought, what if she asks me to let her through?" },
        { id: 'never', who: 'stranger', mood: 'sad', with: 'healer', friends: { healer: 'bow' }, cueWord: 'no', text: "I'd never been able to say no to you." },
        { id: 'tonight', who: 'healer', mood: 'sad', text: 'You managed tonight.', pre: 0.36, hold: 0.65, friends: { archer: 'look' } },
        { id: 'if', who: 'hero', mood: 'determined', text: 'And if we get there and we still want to close it?', pre: 0.55 },
        { id: 'again', who: 'stranger', mood: 'sad', text: "Then I'll be standing in your way again." },
      ] },
  ],
});
// (2026-12-10) only who is on the run speaks in these two
// (2026-12-10) area 1's ending, after his thanks: the looking-back voice, the walk down, then the five at the fire in town.
// The user: "add more transition". Pictures not made yet show as stand-ins (prompts: docs/look/cutscenes/prompts.txt).
if (typeof CUTSCENES !== 'undefined') CUTSCENES.area1End = [
  // (2026-12-14) every picture here is one the game already has; the last moment is an animated scene (js/scene-vault.js)
  { pic: 'abbey-after', desc: 'The Abbey\'s hall, quiet: the Stranger bows to the party, one lantern in the blue dark.',
    lines: [{ text: "He bowed, thanked them, and walked off into the back of the Abbey like they'd come over for dinner." },
      { who: 'archer', with: 'healer', mood: 'worried', text: "Celestia? We're going." },
      { who: 'healer', with: 'archer', mood: 'sad', friends: { archer: 'soft' }, text: "I know. Could you come and sit with me a minute?" },
      { who: 'archer', with: 'healer', mood: 'neutral', text: 'By the window?' },
      { who: 'healer', with: 'archer', mood: 'smile', text: 'Yeah.' },
      { with: 'healer', who: 'archer', mood: 'neutral', text: "Go on ahead. We'll catch up." }] },
  { pic: 'title', desc: 'The five of them on the heights, seen from behind, looking out at the burning tear far off past the mountains.',
    lines: [{ text: 'From up there you could finally tell where the hole was, and it wasn\'t over our mountain at all. It was way out past it.' }] },
  { pic: 'area.road', desc: 'The mountain road at dusk, winding down past the shrine and the lake.',
    lines: [{ text: 'He looked back at that hole all the way down. I used to do that too.' },
      { text: 'From our roof it looked so close. I told him once I could be up there and back before supper.' }] },
  { pic: 'hearth', desc: 'Night at the Hearth in town: all five of them round the fire, with the smith and the master.',
    lines: [{ text: 'Well, he\'d made it back for supper. Just a few days late.' },
      { who: 'mage', mood: 'happy', friends: { hero: 'soft' }, text: 'Can we stay home a day? Just one. I want to show you the bit I wrote about the lake.' },
      { who: 'hero', with: 'mage', mood: 'neutral', text: "Yeah. I'd like that." },
      { who: 'healer', mood: 'tired', alt: ['duelist', 'archer'], text: 'Nobody\'s getting me up at dawn. I\'m sleeping in.' },
      { text: 'Later, when the others were asleep, his sword glowed on its own for a moment. Then it went dark again. He didn\'t tell anyone.' }] },
];
// (the paintings these two names stand for: the town's, the title's and area 1's own)
if (typeof PORTRAIT_ART !== 'undefined') for (const [k, v] of [['area.road', 'area.road'], ['title', 'scene.title'], ['hearth', 'scene.hearth']]) if (PORTRAIT_ART[v] && !PORTRAIT_ART['scene.cs.' + k]) PORTRAIT_ART['scene.cs.' + k] = PORTRAIT_ART[v];
if (typeof CUTSCENES !== 'undefined') for (const id of ['strangerAbbey', 'strangerThanks', 'area1End']) if (CUTSCENES[id]) CUTSCENES[id].partyOnly = true;
if (typeof Run !== 'undefined') {
  // the first time act 3's boss is reached: his scene, then the fight
  const ksBaseFight = Run.fight;
  Run.fight = function (enc, kind) {
    const s = this.s;
    if (kind === 'boss' && (s.act || 1) === 3 && enc.kinds[0] === 'stranger' && !Bank.story.abbeyMet && CUTSCENES.strangerAbbey) {
      Bank.story.abbeyMet = true; Bank.save();
      return Cutscene.play('strangerAbbey', () => ksBaseFight.call(this, enc, kind));
    }
    return ksBaseFight.call(this, enc, kind);
  };
  // when he yields (the fight won): his thanks, the first time, before the area is cleared
  const ksBaseAfter = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const s = this.s, him = F.units.find(u => u.kind === 'stranger');
    if (kind === 'boss' && F.over === 'won' && him && (s.act || 1) === 3 && !Bank.story.abbeyThanked && CUTSCENES.strangerThanks) {
      Bank.story.abbeyThanked = true; Bank.save();
      // (2026-12-10) then the area's ending: the walk down, and the fire in town (area1End), before the reward
      return Cutscene.play('strangerThanks', () => Cutscene.play('area1End', () => Cutscene.play('abbeyVault', () => ksBaseAfter.call(this, F, kind))));
    }
    return ksBaseAfter.call(this, F, kind);
  };
}
if (typeof CUTSCENE_NAMES !== 'undefined') CUTSCENE_NAMES.stranger = CUTSCENE_NAMES.stranger || 'THE STRANGER';
