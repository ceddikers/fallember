'use strict';
// THE OUTRIDER, AT FULL GALLOP: what the two of them do (docs/plan/87-arena-stone-fire-sky.md 2.1). Moves: ar-outrider-moves.js. Bodies: ar-outrider.js. The half, the gap, coming and going: ar-outrider-up.js. The place, painted: js/fields-arena-wagon.js.
//
// Everything's drawn here every frame, from far away to near: the country going past, her on the far side of the wagon, the wagon, her lance, whoever's on it, and then whatever's in front of them (galFront).
const GAL_BLU = ['#12286a', '#2058b8', '#3a86e4', '#9ad0ff', '#f4fbff'], GAL_FIR = ['#5c1608', '#b83c10', '#f07c1c', '#ffc250', '#fff2c0'], GAL_DST = ['#38221e', '#644234', '#94694e', '#c49870', '#ecd0a4'], GAL_STL = ['#24222c', '#56545e', '#96949c', '#dcd8d2', '#ffffff'], GAL_WUD = ['#1c1010', '#442a20', '#7a5236', '#b68454', '#ecc68c'];
if (typeof a6Need === 'function') a6Need('arOutrider', ['arwagon', 'arwagonfire']);
for (const f of ['arwagon', 'arwagonfire']) AR_BARE.add(f);
const galIs = () => /^arwagon/.test(Stage.field || '');
// ---------------------------------------------------------------- where the wagon is right now, for whoever's on it
AR_RIDE.push(() => { const v = galV(), R = v && galIs() ? v.gal : null; return R ? R.lift - R.by : 0; });
// ---------------------------------------------------------------- the two horses pulling it. Drawn once for each step, kept, and never more than one new one a frame
const GAL_TEAM = {}; let GAL_TB = null, GAL_TT = -1;
// (coming to a stop they're drawn as they are, and once they stand a few times a second: their tails still go)
const GAL_TST = [];
function galTeamStop(R, t, n, g, o) {
  const S = GAL_TST[n] || (GAL_TST[n] = { c: null, at: -9 }); if (!S.c) { S.c = document.createElement('canvas'); S.c.width = 210; S.c.height = 130; } if (S.at === t || (R.k <= 0 && t > S.at && t - S.at < 0.1 + 0.03 * n)) return S.c;
  S.at = t; const B = GAL_TB || (GAL_TB = arBuf(210, 130)), w = [0, 0, 0], c = S.c.getContext('2d'); w[g] = R.k; w[0] += 1 - R.k; c.clearRect(0, 0, 210, 130); B.begin(0, 0); galHorse(B, { x: 96, y: 122, ph: galMod(R.h + o, 1), w, V: R.V, t: t + n, rug: 0, late: 0, still: 1 - R.k }); B.end(c); return S.c;
}
function galTeam(q, R, t) {
  let g = 0; for (let i = 1; i < 3; i++) if (R.w[i] > R.w[g]) g = i; const T = GAL_TEAM[g] || (GAL_TEAM[g] = []); for (const [x, y, o, dk] of [[40, 322, 0.42, 1], [12, 334, 0, 0]]) {
    const i = Math.floor(galMod(R.h + o, 1) * 16) & 15; if (!T[i] && GAL_TT !== t) { GAL_TT = t; const B = GAL_TB || (GAL_TB = arBuf(210, 130)), w = [0, 0, 0], c = document.createElement('canvas'); w[g] = 1; c.width = 210; c.height = 130; B.begin(0, 0); galHorse(B, { x: 96, y: 122, ph: (i + 0.5) / 16, w, V: GAL_V[g + 1] / GAL_B[g + 1], t: i / 16 * GAL_B[g + 1], rug: 0, late: 0 }); B.end(c.getContext('2d')); T[i] = c; }
    let c = R.k < 1 ? galTeamStop(R, t, dk, g, o) : T[i]; for (let k = 1; !c && k < 16; k++) c = T[(i - k + 16) & 15] || T[(i + k) & 15]; if (!c) continue; q.fillStyle = 'rgba(8,3,8,0.42)'; q.beginPath(); q.ellipse(x + 4, y, 48, 4, 0, 0, TAU); q.fill(); const X = x - 96, Y = y - 122; q.drawImage(c, X, Y); if (dk) { q.globalAlpha = 0.34; q.globalCompositeOperation = 'source-over'; q.fillStyle = '#14080c'; q.globalAlpha = 1; } q.strokeStyle = '#1c1110'; q.lineWidth = 1; q.beginPath(); q.moveTo(x - 20, y - 50); q.lineTo(100, 300 + (dk ? -4 : 4)); q.stroke();
  }
}
// ---------------------------------------------------------------- dust. Every foot that comes down hard leaves some, and it goes back with the ground
// L: { D where the country was, x y where on the screen, k how big }
function galDustOn(v, t, x, y, k) { (v.galDs || (v.galDs = [])).push({ t, D: v.gal.D, x, y, k }); if (v.galDs.length > 26) v.galDs.shift(); }
function galDusts(q, v, t, y0, y1) { const L = v.galDs, R = v.gal; if (!L || !R) return; const A = FIELDS.arwagon.parts; for (const d of L) { const s = t - d.t, l = 0.62; if (s < 0 || s > l || d.y < y0 || d.y >= y1) continue; const c = A['du' + Math.min(7, Math.floor(s / l * 8))]; if (!c) continue; const x = d.x + (R.D - d.D) * galK(d.y) * 0.82, w = Math.round(96 * d.k), h = Math.round(34 * d.k); if (x > AW + 20) continue; if (d.k === 1) q.drawImage(c, Math.round(x) - 10, d.y - 33); else q.drawImage(c, Math.round(x) - 10, d.y - h + 1, w, h); } }
// what comes off her horse's feet, and off the back wheel. Once for every foot that lands
function galKick(v, P, R, t) {
  const S = v.galKk || (v.galKk = {}); if (R.k < 0.5 || P.air > 0.4 || P.up > 6 || v.alpha === 0 || P.gone > 0.5) { S.h = null; return; } const J = P.J; if (!J) return; let g = 1; for (let i = 2; i < 4; i++) if (R.w[i - 1] > R.w[g - 1]) g = i; const h0 = S.h; S.h = R.h; if (h0 == null || R.h - h0 > 0.4 || R.h <= h0) return;
  for (const n of ['nf', 'ff', 'nh', 'fh']) { const l = GAL_G[g].land[n], a = Math.floor(h0 - l), b = Math.floor(R.h - l); if (b > a && (g > 1 || n === 'nf') && (n[0] === 'n' || g > 2)) { const H = J.O.L[n].H; galDustOn(v, t, H[0], Math.round(P.gy) + (n[0] === 'n' ? 2 : -2), (n === 'nf' ? 0.86 : 0.62) * (g === 1 ? 0.5 : g === 2 ? 0.85 : 1)); } }
  if (R.V > 120) { const w = Math.floor(R.D / 74); if (S.w !== w) { S.w = w; galDustOn(v, t, 352, 343, 0.5 + 0.3 * hash2(w, 1, 93)); } }
}
// ---------------------------------------------------------------- all of it, from the back
const galSee = (R, t) => ({ gap: R.gap || null, D: R.D, sm: clamp((R.V * R.k - 70) / 330, 0, 1), t, late: Stage.field === 'arwagonfire' ? 1 : 0, cv: R.cv || 0, up: 28 * (R.cv || 0), cs: 1 + 28 * (R.cv || 0) / 151, out: R.out ?? null });
const galSeen = v => v.alpha !== 0 || v.fallT != null, GAL_BACK_ON = [];          // (what a scene puts behind the wagon: f(q, v, P, t, R))
const galShade = (q, x, y, w, k) => { if (k <= 0) return; q.fillStyle = `rgba(8,3,8,${(0.5 * k).toFixed(2)})`; q.beginPath(); q.ellipse(Math.round(x), Math.round(y), w, w * 0.085, 0, 0, TAU); q.fill(); };
function galStill(t) { return { D: t * 214, V: 214, k: 1, h: t / 0.7, w: [0, 1, 0], a: -t * 9, by: 0, jog: 0, late: 0, lift: 0, air: 0 }; }
function galBack(q, w) {
  const F = View.F, v = galV(), t = v && F ? F.t : w, A = FIELDS.arwagon.parts, own = FIELDS[Stage.field] && FIELDS[Stage.field].parts; if (!A || !A.bed || !own || !own.sky) return; const R = v ? galRun(v, t) : galStill(t), P = v ? galPose(v, t) : null, S = galSee(R, t), on = v && galSeen(v) && P.gone < 0.5, wl = R.wall ?? S.late;
  galCountry(q, own, S); if (S.gap) galCanyon(q, S); if (wl > 0) { const h = Math.round(72 * (1 - wl)), g = S.gap, k = galK(300); q.save(); if (g) { q.beginPath(); q.rect(GAL_VX + g[1] * k, 0, 9999, AH); q.rect(-9999, 0, 9999 + GAL_VX + g[0] * k, AH); q.clip(); } galFires(q, A['fb' + Math.floor(t * 11 + 4) % GALW.FN], galY(S, 303) - 72 + h, 140 + R.D * k, S, k); q.restore(); } if (P) galWhere(v, P, t, R);
  if (v) galDusts(q, v, t, 0, 311); if (on) { galKick(v, P, R, t); galShade(q, P.hx + 4, P.gy, 52, (1 - P.up / 90) * (1 - (R.air || 0))); } for (const f of GAL_BACK_ON) f(q, v, P, t, R); if (on && P.fr < 0.5) galBody(q, v, P, t); if (v) galDusts(q, v, t, 311, 336); galTeam(q, R, t);
  const by = R.by - R.lift; galWagon(q, { a: R.a, fast: R.V * R.k > 170, by, air: R.air, jog: R.jog, bare: P && P.sd > 0.02 }); if (P && P.sd > 0.02) galSide(q, v, P, t, R, by); if (v) galRopes(q, v, P, t, R, 0); if (on && P.fr < 0.5) galLanceDraw(q, v, P, t); galLamp(q, 0.1 + 0.24 * Math.sin(TAU * (R.h + 0.2)) * R.k + (R.sw || 0), by); if (v) galDusts(q, v, t, 336, 999);
}
FIELD_ANIM.arwagon = { back: galBack, tick() { const F = View.F, u = F && galOf(F); if (u && u.arHalf && !(F.act && F.act.id === 'galHalf') && FIELDS.arwagonfire.parts) Stage.use('arwagonfire'); } }; FIELD_ANIM.arwagonfire = { back: galBack };
const GAL_FRONT_ON = [];          // (and in front of everybody)
function galFront(q, v, t) {
  if (!galIs()) return; const R = galRun(v, t), P = galPose(v, t), on = galSeen(v) && P.gone < 0.5; galWhere(v, P, t, R); if (on && P.fr >= 0.5) { galBody(q, v, P, t); galLanceDraw(q, v, P, t); } else if (on && P.tp > 0.5) galTipDraw(q, P, P.tn); for (const f of GAL_FRONT_ON) f(q, v, P, t, R, 0); if (on && P.hid < 0.5) galFootDraw(q, v, P, t); for (const f of GAL_FRONT_ON) f(q, v, P, t, R, 1); galNear(q, galSee(R, t));
}
{
  const st = Object.assign({ lean: 0, tip: 0, drop: 0, bob: 0 }, EDG_STAND), P = edgPoser(st), POSES = { idle: P({}), guard: P({}), hurt: P({ lean: -4 }), daze: P({}) };
  a5Art('arOutrider', POSES, p => { void p; prBegin(-1, -1, 1, 1); }, { dark: true, hitY: 25, hitX: 0, smooth: { hold: {} }, state: (v, p, t) => { v.galKs = 0; void p; void t; }, art: { tall: 86, wide: 40, front: 66, mass: 2.4, camTall: 270, planted: true, blurK: () => 0, face: { x: 62, y: 74, size: 62 }, hurt: () => ({}) } });
  const dn = () => { const u = View.F && galOf(View.F); return u && u.galOn; }; for (const [n, up, on] of [['front', 66, 14], ['tall', 86, 50]]) Object.defineProperty(ART.arOutrider, n, { configurable: true, get: () => (dn() ? on : up) });
  const rs0 = View.reset; View.reset = function () { const r = rs0.apply(this, arguments), v = this.F && galV(); if (v) sfkProp(v, '!galFr', () => 5e4, (q, t) => galFront(q, v, t)); return r; };
  // (the marks for who's next go up with the wagon)
  const m0 = View.drawAimFloor; View.drawAimFloor = function (q, t) { const v = this.F && galIs() && galV(), y = v && v.gal ? (v.gal.lift || 0) - (v.gal.by || 0) : 0; if (!y) return m0.apply(this, arguments); q.save(); q.translate(0, -Math.round(y)); m0.call(this, q, t); q.restore(); };
  const c0 = View.contactAt; View.contactAt = function (a) { const u = a.target; if (u && a.actor && a.actor.kind === 'arOutrider') { const r = c0.apply(this, arguments), w = this.of(u); return w && w.lift ? Object.assign({}, r, { y: r.y + w.lift }) : r; } if (!u || u.kind !== 'arOutrider' || u.galOn) return c0.apply(this, arguments); const P = galPose(this.of(u), this.F.t); return { x: P.hx - 4, y: P.gy - P.up - 58 }; };
}
// the light it all gives off: the lantern, and what's burning along the road
ART.arOutrider.glowOf = (v, t, out) => { if (!galIs()) return; const R = galRun(v, t); const late = Stage.field === 'arwagonfire', sd = 1 - 0.8 * clamp((v.galP && v.galP.sd) || 0, 0, 1); out.push({ x: 344, y: 230 + R.by - R.lift, r: late ? 46 : 74, col: [255, 184, 96], a: (late ? 0.2 : 0.4) * sd }); if (late) for (const x of [30, 610]) out.push({ x, y: 292, r: 130, col: [255, 120, 40], a: (0.2 + 0.04 * Math.sin(t * 9 + x)) * galLit(R, x, 1) * (1 - 0.8 * (R.cv || 0)) }); const P = galPose(v, t); if (P.fir > 0.05 && P.tip) out.push({ x: P.tip[0], y: P.tip[1], r: 80 * P.fir, col: [255, 150, 60], a: 0.6 * Math.min(1, P.fir) }); };
// ---------------------------------------------------------------- the attacks: keys for the pose. T is when it lands, s one beat. She pulls the lance back one beat before, every time
const GAL_PULL = { gx: 7, gh: 2, ln: -9, hp: 1 }, GAL_PUSH = { gx: -19, gh: 13, ln: 13, hp: 3 }, galNo = (...L) => { const o = {}; for (const c of L) o[c] = null; return o; }, GAL_HOME = galNo('hx', 'gx', 'gh', 'ln', 'hp', 'tk', 'tx', 'ty', 'la', 'sl', 'pt', 'up', 'nk', 'nd', 'tp', 'lo');
Object.assign(GAL_KEYS, {
  // along the far side of the wagon, till the lance reaches, and in
  galLevel(a, M) {
    const K = [], { T, s, pre, who } = M, n = T.length; T.forEach((q, i) => {
      const w = who[i], X = w.x + 118, from = i ? T[i - 1] : pre, back = q - s, gap = back - from > 0.05, last = i === n - 1; if (gap) K.push([back, { hx: X + 6, tk: 1, tx: w.x + 34, ty: 250, gx: -10, gh: 9, ln: 4, hp: 2 }, back - from - (i ? 0.14 : 0)]);
      const p0 = gap ? back : from, pl = Object.assign({ hx: X + 17, tk: 1, tx: w.x + 62, ty: 246 }, GAL_PULL); K.push([Math.min(p0 + (gap ? 0.2 : 0.34), q - 0.12), pl, Math.min(gap ? 0.2 : 0.34, q - 0.12 - p0)], [q - 0.1, { hx: X + 20, tx: z => w.x + 65 + Math.sin(z * 90), gx: 9 }, Math.max(0.01, q - 0.12 - p0 - 0.2), 'lin']);
      const b = a.blows[i], L = arLands(b, { hx: X - 7, tx: w.x + 1, ty: 263 }, { hx: X - 13, tx: w.x - 13, ty: 264 }, last ? { hx: GAL_X + 6, tx: w.x + 190, ty: 214 } : { hx: X + 6, tx: w.x + 30, ty: 240 }, last ? 0.26 : 0.12); K.push([q - 0.09, { tp: 1 }, 0.01], [q, Object.assign({}, GAL_PUSH, L), 0.1, 'in2'], [q + 0.12, { tp: 0 }, 0.01]); });
    K.push([T[n - 1] + 0.75, GAL_HOME, 0.45]); return K;
  },
  // the point down in the burning grass, back over her shoulder, and off it
  galBrand(a, M) {
    const K = [], { T, s, pre } = M, n = T.length, dip = T[0] - s; K.push([Math.max(0.24, dip - 0.42), { hx: 432, la: 3.72, sl: 4, gx: 12, gh: 11, ln: -10, tk: 0 }, Math.max(0.24, dip - 0.42 - pre * 0.4)], [dip - 0.02, { la: z => 3.72 + 0.02 * Math.sin(z * 70), fir: 0.8, hx: 440 }, 0.38]);
    T.forEach((q, i) => { const from = i ? Math.max(T[i - 1], q - s) : dip, go = q - 0.34; K.push([Math.min(from + 0.2, go - 0.1), { la: 2.05, gx: 6, gh: -9, ln: -12, sl: -14, hx: 452, fir: 1 }, Math.min(0.2, go - 0.1 - from)], [go - 0.09, { la: z => 2.12 + 0.02 * Math.sin(z * 80) }, 0.05], [go + 0.03, { la: 0.16, gx: -20, gh: -3, ln: 16, sl: 8, hx: 442, fir: i < n - 1 ? 0.5 : 0 }, 0.12, 'in2'], [go + 0.16, { la: -0.1 }, 0.13, 'out']); });
    K.push([T[n - 1] + 0.1, { hx: 446 }, 0.2], [T[n - 1] + 0.7, Object.assign({ fir: 0 }, GAL_HOME), 0.5]); return K;
  },
  // down beside the back wheel, and through it
  galWheel(a, M) {
    const [T] = M.T, { s, pre } = M, W = GALW.wh[0], back = T - s, b = a.blows[0]; return [[Math.max(0.2, back), { hx: 484, ln: 44, hp: -3, gx: -6, gh: 17, tk: 1, tx: W[0] + 40, ty: 296, nk: 6 }, Math.max(0.18, back - pre)], [back + 0.22, { hx: 497, ln: 38, gx: 9, gh: 11, tx: W[0] + 74, ty: 290 }, 0.22], [T - 0.1, { hx: 500, tx: z => W[0] + 77 + Math.sin(z * 90) }, Math.max(0.02, s - 0.34), 'lin'],
      [T, { hx: 478, ln: 52, gx: -15, gh: 20, tx: W[0] - 2, ty: W[1] - 2 }, 0.1, 'in2'], [T + 0.16, { tx: W[0] - 8, ty: W[1] - 12, gh: 14 }, 0.12], [T + 0.32, { hx: 492, tx: W[0] + 60, ty: 262, ln: 10, gx: 2, gh: 4 }, 0.16, 'out'], [T + 0.8, GAL_HOME, 0.45]];
  },
  // up over the wagon one beat before. Its front feet come down on one of you, its back feet on the next, and it's over the side again
  galOver(a, M) {
    const [T0, T1] = M.T, { s, pre } = M, [A, C] = M.who, go = T0 - s, top = T0 - s * 0.45, K = [], b = a.blows[1], lift = { jp: 1, air: 1 }, x0 = A.x + 20, x1 = C.x - 21, dn = T1 + 0.4, out = z => (arClean(b) ? 1 : 0); void out;
    K.push([Math.max(0.12, go - 0.12), { hx: 442, pt: -5, up: -3, nk: -12, ln: 14, la: 0.75 }, Math.max(0.1, go - 0.12 - pre * 0.5)], [go + 0.02, { pt: 15, up: 6, nk: 10, ln: 20 }, 0.12], [go + 0.1, lift, 0.1], [top, { hx: lerp(442, x0, 0.62), up: 114, pt: 9, jf: 0, jh: 0, nk: 6, la: 0.5 }, Math.max(0.12, top - go - 0.04), 'out'], [top + 0.01, { fr: 1 }, 0.01]);
    K.push([T0 - 0.09, { hx: x0 + 8, up: 104, pt: -7, jf: 0.45, nk: -8 }, Math.max(0.05, T0 - 0.1 - top), 'in2'], [T0, { hx: x0, up: 56, pt: -13, jf: 1, jh: 0, nk: -16, ln: 30, la: 0.1 }, 0.09, 'in2'], [T0 + 0.1, { up: 68, pt: -9, jf: 0.8 }, 0.1, 'out'], [T1 - 0.1, { hx: lerp(x0, x1, 0.85), up: 98, pt: 15, jf: 0, jh: 0.2, nk: 8, ln: 4, la: 0.6 }, Math.max(0.1, T1 - T0 - 0.22)]);
    K.push([T1, { hx: x1, up: 58, pt: 16, jh: 1 }, 0.1, 'in2'], [T1 + 0.06, { up: 70 }, 0.06, 'out'], [T1 + 0.24, { hx: 398, up: 112, pt: 6, jh: 0, jf: 0.2, ln: 8 }, 0.17, 'out'], [T1 + 0.25, { fr: 0 }, 0.01], [dn, { hx: GAL_X + 4, up: 0, pt: -7, jf: 0.9, jh: 0.5, nk: -8 }, 0.15, 'in2'], [dn + 0.05, { jp: 0, air: 0 }, 0.08], [dn + 0.5, GAL_HOME, 0.42]); return K;
  },
  // round and round over her head, on you, and then she lets the horse fall back till there's no rope left
  galRope(a, M) {
    const [T0, T1] = M.T, { s, pre } = M, w = M.who[0], X = Math.min(446, w.x + 168), H = { mx: -3, my: -18 }; return [[Math.max(0.2, T0 - s - 0.1), Object.assign({ hx: X, lo: 0, ln: 4 }, H), Math.max(0.2, T0 - s - 0.1 - pre * 0.6)], [T0 - s + 0.16, { mx: 9, my: -15, ln: -9 }, 0.18], [T0 - 0.36, { mx: 11, my: -14, ln: -11 }, 0.1], [T0 - 0.22, { mx: -21, my: -3, ln: 20 }, 0.13, 'in2'], [T0, { mx: -20, my: 0, ln: 17 }, 0.15],
      [T0 + 0.18, { hx: X + 8, mx: -8, my: 8, ln: 0 }, 0.18], [T1 - 0.12, { hx: 486, mx: -14, my: 5, ln: -4, pt: 0 }, Math.max(0.1, T1 - T0 - 0.32), 'in2'], [T1, { hx: 506, mx: 8, my: 9, ln: -26, pt: 9, nk: 12 }, 0.12, 'in2'], [T1 + 0.2, { ln: -14, pt: 4 }, 0.16], [T1 + 0.55, Object.assign({ mx: null, my: null }, GAL_HOME), 0.34]];
  },
  // out of the scabbard, through you, and back the way she came
  galDraw(a, M) {
    const [T0, T1] = M.T, w = M.who[0], S = Object.assign({}, GAL_STAND), K = [[0.28, Object.assign(S, { sb: 0, mx: 3, my: 15, nx: -5, ny: 15, sa: -0.35, fh: 25, fl: 14 }), 0.26], [T0 - 0.14, { fx: GAL_ON + 7, fh: 20, fl: 27, ax: -15, bx: 15, mx: 6, my: 15, sa: z => -0.42 + 0.02 * Math.sin(z * 80) }, T0 - 0.44]];
    K.push([T0 - 0.05, { sb: 1 }, 0.05], [T0, { fx: w.x + 31, fh: 21, fl: 33, ax: -20, bx: 22, mx: -19, my: 5, nx: 12, ny: 8, sa: 0.06 }, 0.13, 'in2'], [T0 + 0.1, { fx: w.x - 32, mx: -4, my: 3, sa: 2.3, fl: 26 }, 0.1, 'lin'], [T0 + 0.22, { fx: w.x - 35, fh: 20, sa: 2.75, mx: 8, my: 7, fl: 16, ax: -18, bx: 14 }, 0.12, 'out']);
    K.push([T1 - 0.11, { fx: w.x - 38, fl: 10, sa: 2.9 }, Math.max(0.03, T1 - T0 - 0.34)], [T1, { fx: w.x + 27, fl: -8, fh: 24, mx: -17, my: 5, sa: -0.12, ax: -20, bx: 13 }, 0.11, 'in2'], [T1 + 0.14, { fx: GAL_ON - 3, fl: -4, sa: -1.25, mx: -10, my: 12, fh: 25 }, 0.14, 'out'], [T1 + 0.36, { fx: GAL_ON, fh: 24, fl: 12 }, 0.2]); return K.concat(galBackOn(T1));
  },
  // the side of it cut loose, and she's behind it. You see where the fire throws her shadow, and then you see the saber
  galCanvas(a, M) {
    const { T, who } = M, K = [[0.22, Object.assign({}, GAL_STAND, { fh: 29, mx: 4, my: -13, sa: 2.0, fl: -6 }), 0.2], [0.34, { mx: -18, my: -9, sa: 0.5, fl: 10 }, 0.1, 'in2'], [0.6, { sd: 1 }, 0.26, 'in2'], [0.5, { fx: GAL_ON - 2, fy: 268, fh: 22 }, 0.14, 'out'], [0.61, { hid: 1, fy: 280 }, 0.01]];
    T.forEach((q, i) => { const w = who[i], from = i ? T[i - 1] + 0.12 : 0.62, at = q - 0.35; K.push([Math.max(from + 0.05, at), { fx: w.x + 34, fh: 24, fl: 13, ax: -13, bx: 13, mx: -8, my: 4, sa: 0.5 }, Math.max(0.08, at - from), 'lin'], [q - 0.1, { mx: 12, my: 1, sa: 0.06, fl: -4, fh: 22 }, Math.min(0.24, Math.max(0.1, q - 0.1 - Math.max(from + 0.05, at)))], [q, { fx: w.x + 26, mx: -21, my: 4, sa: -0.16, fl: 22, ax: -18 }, 0.09, 'in2'], [q + 0.11, { mx: -20 }, 0.05]); });
    const e = T[T.length - 1]; K.push([e + 0.14, { hid: 0, sd: 0.999 }, 0.01], [e + 0.28, { fx: GAL_ON, fy: 288, fh: 24, fl: 10, mx: -13, my: 6, sa: 0.5, ax: -12, bx: 11 }, 0.15, 'out'], [e + 0.5, { sd: 0 }, 0.26]); K.sort((p, q) => p[0] - q[0]); return K.concat(galBackOn(e));
  },
  // the first thing she does: her lance on every post of it, on the beat
  galFirst(a, M) {
    const K = [], N = GAL_ONE.post; M.T.forEach((q, i) => { const p = GAL_POST[N[i]], s = i < GAL_ONE.n[0] ? GAL_B[1] : i < GAL_ONE.n[0] + GAL_ONE.n[1] ? GAL_B[2] : GAL_B[3], X = Math.min(500, p + 100); K.push([q - Math.min(0.24, s * 0.42), { hx: X + 4, tk: 1, tx: p + 25, ty: 172, gx: -4, gh: 2, ln: -3 }, Math.min(s * 0.55, i ? s * 0.5 : 0.5)], [q, { hx: X, tx: p + 2, ty: 207, gx: -13, gh: 3, ln: 7 }, 0.1, 'in2'], [q + 0.1, { tx: p + 12, ty: 193 }, 0.09, 'out']); });
    K.push([M.T[M.T.length - 1] + 0.8, GAL_HOME, 0.6]); return K;
  },
});
{ const r0 = galRest; galRest = function (t, v) { const P = r0(t, v); P.fir = 0; P.hid = 0; P.lit = 0; P.sd = 0; P.tn = 34; return P; }; }
// when her turn on the wagon's over: she whistles, the horse comes up, and she steps across onto it. e: when her last cut landed
function galBackOn(e) { const G = GAL_BACK; return [[e + G.call, { fx: GAL_ON + 3, fh: 29, fl: 0, ax: -9, bx: 9, mx: -8, my: -9, sa: 2.5, nod: -8, sb: 0, sd: 0 }, 0.26], [e + G.foot - 0.06, { hx: 436, nod: 0 }, 0.6], [e + G.foot, { fh: 23, fl: 12, mx: 4, my: 12 }, 0.2], [e + G.on, { rd: 1, hx: 444, fx: GAL_ON + 14 }, G.on - G.foot], [e + G.on + 0.2, { lo: 1 }, 0.26], [e + G.on + 0.45, GAL_HOME, 0.4]]; }
// ---------------------------------------------------------------- the side of the wagon let down, and what's behind it
function galSide(q, v, P, t, R, by) {
  const A = FIELDS.arwagon.parts, k = clamp(P.sd, 0, 1), y0 = GALW.top + 4 + by, h = Math.round(76 * k), x0 = 184, a = View.F.act, M = a && a.actor === v.u && a.sf ? a.sf.gal : null; q.save(); q.beginPath(); q.rect(x0 - 4, y0 - 2, 216, h + 3); q.clip(); q.drawImage(A.side, x0 - 3, y0 - 2);
  // (the fire's on the other side of it)
  q.fillStyle = 'rgba(26,8,12,0.62)'; q.fillRect(x0 - 3, y0, 212, 76); q.globalCompositeOperation = 'lighter'; const g = q.createLinearGradient(0, y0, 0, y0 + 76), f = 0.05 * Math.sin(t * 13) + 0.03 * Math.sin(t * 29); g.addColorStop(0, `rgba(110,34,10,${0.12 + f})`); g.addColorStop(1, `rgba(225,96,26,${0.27 + f})`); q.fillStyle = g; q.fillRect(x0 - 3, y0, 212, 76); q.globalCompositeOperation = 'source-over';
  if (P.hid >= 0.5 && v.alpha !== 0) { const J = galWhere(v, P, t, R), B = galBuf(2); B.begin(J.hip[0] - 100, J.hip[1] - 90); galHer(B, v, P, t, R, J, 0); for (let j = B.y0; j < B.y1; j++) for (let i = B.x0; i < B.x1; i++) { const n = j * B.W + i; if (B.P[n]) B.P[n] = GAL_SHD; } B.end(q); }
  if (M && M.id === 'galCanvas') M.T.forEach((T, i) => { const s = t - a.t0 - T; if (s < -0.03) return; const w = M.who[i], x = w.x + 13, y = 240 + by, o = Math.min(1, (s + 0.03) / 0.05); for (let j = -13; j <= 13; j++) { const e = 1 - Math.abs(j) / 13.5, n = Math.round(1 + 2.4 * e * o); q.fillStyle = e > 0.45 ? '#ffe9a0' : '#ff9a30'; q.fillRect(Math.round(x + j * 0.36 - n / 2), y + j, n, 1); q.fillStyle = '#3a1a12'; q.fillRect(Math.round(x + j * 0.36 - n / 2) - 1, y + j, 1, 1); } });
  q.restore(); q.drawImage(A.roll, 0, 0, A.roll.width, A.roll.height, 170, y0 + h - 14, A.roll.width, A.roll.height); if (k > 0.3) { q.fillStyle = 'rgba(20,8,8,0.6)'; q.fillRect(x0 - 2, y0 + h + 6, 210, 1); }
}
const GAL_SHD = PK('#2a1016');
// ---------------------------------------------------------------- rope
const galLine = (q, x0, y0, x1, y1, sag, o = {}) => { const n = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 3)); let px = 0, py = 0; for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + sag * 4 * k * (1 - k) + (o.wob || 0) * Math.sin(k * 9 + (o.t || 0) * 40) * Math.sin(Math.PI * k); if (i) { const m = Math.max(1, Math.ceil(Math.hypot(x - px, y - py))); for (let j = 0; j < m; j++) { const X = Math.round(lerp(px, x, j / m)), Y = Math.round(lerp(py, y, j / m)); q.fillStyle = '#1c0e0c'; q.fillRect(X, Y + 1, 2, 2); q.fillStyle = (i + (j >> 1)) & 1 ? '#fff0c4' : '#c8945c'; q.fillRect(X, Y, 1, 2); } } px = x; py = y; } };
const galLoop = (q, x, y, rx, ry, a, half) => { const n = Math.max(24, Math.round((rx + ry) * 2)); for (let i = 0; i < n; i++) { const g = i / n * TAU, c = Math.cos(g) * rx, s = Math.sin(g) * ry; if (half === 1 && s < 0) continue; if (half === -1 && s >= 0) continue; const X = Math.round(x + c * Math.cos(a) - s * Math.sin(a)), Y = Math.round(y + c * Math.sin(a) + s * Math.cos(a)); q.fillStyle = '#1c0e0c'; q.fillRect(X - 1, Y - 1, 4, 4); }  for (let i = 0; i < n; i++) { const g = i / n * TAU, c = Math.cos(g) * rx, s = Math.sin(g) * ry; if (half === 1 && s < 0) continue; if (half === -1 && s >= 0) continue; const X = Math.round(x + c * Math.cos(a) - s * Math.sin(a)), Y = Math.round(y + c * Math.sin(a) + s * Math.cos(a)); q.fillStyle = i & 1 ? '#fff0c4' : '#d8a868'; q.fillRect(X, Y, 2, 2); } };
// ly 0: behind whoever's on the wagon, 1: in front of them
function galRopes(q, v, P, t, R, ly) {
  const F = View.F, a = F.act && F.act.actor === v.u && F.act.sf && F.act.sf.gal && F.act.sf.gal.id === 'galRope' ? F.act : null, J = P.J; if (a && J) {
    const M = a.sf.gal, [T0, T1] = M.T, s = P.s, w = M.who[0], hv = View.of(w), hx = hv ? hv.x : w.x, hy = (hv ? hv.y + (hv.lift || 0) : 288) - 21, [ax, ay] = J.h1, go = T0 - 0.24, b1 = a.blows[1], off = b1.grade && !w.galTow ? clamp((t - b1.L) / 0.42, 0, 1) : 0;
    if (s < go) { const k = smooth(clamp((s - M.pre * 0.5 - 0.1) / 0.3, 0, 1)); if (k > 0 && ly === 1) { const g = s * 15, x = ax - 6 + 7 * Math.cos(g), y = ay - 22 + 3 * Math.sin(g); galLoop(q, x, y, 34 * k, 10 * k, 0.2 * Math.sin(g), 0); galLine(q, ax, ay, x + 32 * k * Math.cos(g * 1.1), y + 9 * k * Math.sin(g * 1.1), 1); } }
    else if (s < T0) { if (ly === 1) { const k = (s - go) / (T0 - go), x = lerp(ax - 6, hx, k), y = lerp(ay - 8, hy - 26, k) - 26 * Math.sin(Math.PI * k * 0.9) + 26 * k * k * k; galLoop(q, x, y, lerp(30, 15, k), lerp(11, 6, k), -0.5 * (1 - k), 0); galLine(q, ax, ay, x + lerp(28, 14, k), y, 10 * (1 - k)); } }
    else if (off < 1) { const tight = s >= T1 - 0.02, sg = tight ? 0 : 34 * Math.sin(Math.PI * clamp((s - T0) / (T1 - T0), 0, 1)) * 0.8 + 4; if (off > 0) { if (ly === 1) { const k = AR_EASE.out(off); galLine(q, ax, ay, lerp(hx + 12, ax - 14, k), lerp(hy, ay + 26, k), 26 * k, {}); } } else { galLoop(q, hx, hy, 11, 4, 0, ly ? 1 : -1); if (ly === 1) galLine(q, hx + 11, hy, ax, ay, sg, { wob: tight ? 3 * Math.exp(-(s - T1) * 6) : 0, t }); } }
  }
  if (ly === 1) for (const h of F.units) { const q0 = h.side === 'hero' ? View.of(h) : null; if (!q0 || !q0.galTw) continue; const p = galTowAt(q0, t); if (p && p.k > 0.02) { const x = p.x - 7, y = p.y - p.up - 24; galLine(q, 396, 291 + R.by, x, y, 7 * (1 - p.k) + 2 * Math.sin(t * 7), {}); } }
}
GAL_FRONT_ON.push((q, v, P, t, R, n) => { if (n === 1) galRopes(q, v, P, t, R, 1); });
// the saber, coming through the canvas and into whoever's in front of it
GAL_FRONT_ON.push((q, v, P, t, R, n) => {
  const a = View.F.act, M = a && a.actor === v.u && a.sf ? a.sf.gal : null; if (n !== 0 || !M || M.id !== 'galCanvas') return; const s = arS(v, a, t);
  M.T.forEach((T, i) => { const b = a.blows[i], held = b && !b.grade, z = b && b.grade ? t - b.L : s - T; if (z < -0.07 || (z > 0.17 && !held)) return; const k = z < 0 ? Math.pow(clamp((z + 0.07) / 0.07, 0, 1), 2) : z < 0.08 || held ? 1 : 1 - clamp((z - 0.08) / 0.09, 0, 1), w = M.who[i], x0 = w.x + 17, y0 = 243 + R.by, x1 = w.x - 27, y1 = 268 + R.by, L = Math.hypot(x1 - x0, y1 - y0), c = (x1 - x0) / L, u = (y1 - y0) / L; for (let d = -3; d < L * k; d += 0.7) { const W = 3.1 * Math.pow(clamp((L * k - d) / 20, 0, 1), 0.6); for (let j = -W; j <= W; j += 0.7) { q.fillStyle = Math.abs(j) > W - 0.9 ? '#141220' : j < 0 ? '#ffffff' : j < W * 0.45 ? '#c8ccd8' : '#7c8094'; q.fillRect(Math.round(x0 + c * d - u * j), Math.round(y0 + u * d + c * j), 1, 1); } } });
});
// whoever's being towed: over the end of the wagon and along the road on their heels, and back up the rope when their turn comes
function galTowAt(v, t) {
  const w = v.galTw; if (!w) return null; const s = t - w.t0, e = w.t1 != null ? (t - w.t1) / 0.5 : -1; if (e >= 1) { v.galTw = null; return null; } const X = 528 + 7 * Math.sin(t * 1.9) + 4 * Math.sin(t * 5.3), Y = 339; let k = clamp(s / 0.46, 0, 1), x = lerp(v.u.x, X, smooth(k)), y = lerp(v.u.y, Y, k * k), up = 30 * Math.sin(Math.PI * k) + (k === 1 ? Math.max(0, 2.4 * Math.sin(t * 17)) * (hash2(Math.floor(t * 6), 1, 97) > 0.6 ? 1 : 0) : 0);
  if (e >= 0) { const g = clamp(e, 0, 1); x = lerp(x, v.u.x, smooth(g)); y = lerp(y, v.u.y, smooth(g)); up = 40 * Math.sin(Math.PI * g); k = 1 - g; } return { x, y, up: Math.round(up), k, down: e < 0 && s > 0.46 };
}
{
  const hook = () => { const h0 = View.posHook; if (h0 && h0.gal) return; const h = function (v, t) { const p = v.galTw ? galTowAt(v, t) : null; if (p) return { x: p.x - (v.p ? this.hipsAlong(v, v.p, {}) : 0), y: p.y, up: p.up }; return h0 ? h0.call(this, v, t) : null; }; if (h0) for (const k in h0) h[k] = h0[k]; h.gal = true; View.posHook = h; }; hook(); if (typeof addEventListener === 'function') addEventListener('load', hook);
  const on = View.on; View.on = function (e) {
    if (e.type === 'galPace') return; if (e.type === 'galTow') { const v = this.of(e.unit); if (v) v.galTw = { t0: e.t }; Sfx.play('galDrag', 0.1); return; } if (e.type === 'galLoose') { const v = this.of(e.unit); if (v && v.galTw && v.galTw.t1 == null) v.galTw.t1 = e.t; return; }
    if (e.type === 'galOff') { const v = this.of(e.unit); if (v) { v.galP = null; if (!e.quick && e.why !== 'gap') { v.galOf = e.t; Sfx.play('galFall', 0); } } return; } if (e.type === 'galFaster') { const v = this.of(e.unit); if (v) { v.galUp = e.t; Sfx.play('galUp', 0, { p: e.p }); } return; }
    if (e.type === 'arShut' && e.unit && e.unit.kind === 'arOutrider' && e.unit.galOn) return; return on.apply(this, arguments);
  };
}
// pulled out of the saddle: over the end of the wagon, and down on one knee. The horse keeps going without her
GAL_MORE.push((v, P, t, a) => { if (v.galOf == null || a) return; const s = t - v.galOf; if (s < 0 || s > 1.1) { if (s > 1.1) v.galOf = null; return; } const k = clamp(s / 0.5, 0, 1); P.rd = Math.min(P.rd, 1 - k); if (s < 0.5) { P.fl = lerp(-30, P.fl, k); P.mx = lerp(-19, P.mx, k); P.my = lerp(-8, P.my, k); P.sb = 0; } else { P.fh -= 5 * Math.sin(Math.PI * clamp((s - 0.5) / 0.3, 0, 1)); P.sb = clamp((s - 0.7) / 0.2, 0, 1); } });
// the back wheel: all of it goes up in the air, with you on it, and comes down again
GAL_RUN.push((R, v, t) => { const a = View.F.act, M = a && a.actor === v.u && a.sf ? a.sf.gal : null; R.lift = 0; R.sw = 0; if (!M || M.id !== 'galWheel' || !a.blows[0]) return; const s = t - a.blows[0].L; if (s > 0 && s < 0.95) { const k = s / 0.42; R.lift = Math.round(k < 1 ? 15 * Math.sin(Math.PI * Math.pow(k, 0.8)) : k < 1.55 ? 4 * Math.sin(Math.PI * (k - 1) / 0.55) : 0); R.sw = 0.7 * Math.sin(s * 13) * Math.exp(-s * 2.4); } });
// ---------------------------------------------------------------- the fire on the point of her lance, and off it. Always one body with the wind in it
GAL_FRONT_ON.push((q, v, P, t, R, n) => {
  if (n !== 1 || !(P.fir > 0.04) || !P.tip || !P.J) return; const H = v.galTr || (v.galTr = []), k = Math.min(1, P.fir), [x, y] = P.tip, c = Math.cos(P.J.la), s = Math.sin(P.J.la), S = []; if (H.length && t <= H[H.length - 1][2]) H.length = 0; H.push([x, y, t]); while (H.length && t - H[0][2] > 0.1) H.shift();
  for (let i = 1; i < H.length; i++) if (H[i][2] - H[i - 1][2] < 0.045) { const g = 1 - (t - H[i][2]) / 0.1; S.push([H[i - 1][0], H[i - 1][1], 4 + 9 * g, H[i][0], H[i][1], 5 + 9 * g, (0.35 + 0.5 * g) * k]); }
  // (all of the head of it, and a good bit of the shaft)
  const L = 58 * k, at = d => [x + c * d, y + s * d]; for (let i = 0; i < 4; i++) { const p = at(i * L / 4 - 5), r = at((i + 1) * L / 4 - 5); S.push([p[0], p[1], (15 - 2.6 * i) * (0.4 + 0.6 * k), r[0], r[1], (15 - 2.6 * (i + 1)) * (0.4 + 0.6 * k), k * (1 - 0.16 * i)]); }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of S) { x0 = Math.min(x0, p[0], p[3]); x1 = Math.max(x1, p[0], p[3]); y0 = Math.min(y0, p[1], p[4]); y1 = Math.max(y1, p[1], p[4]); } bxBlaze(q, S, x0 - 26, y0 - 54, Math.min(230, x1 - x0 + 64), Math.min(210, y1 - y0 + 74), 26 * k, t, 7, { wind: 0.55 });
});
// what flies off it: a sheet of it, from where the point was, over in a low arc, and into you
function galThrow(v, t0, T, to, seed) {
  let A = null; sfkStand(t0, T - t0 + 0.05, 6e5, (q, s, t) => { const P = v.galP; if (!A) A = P && P.tip ? P.tip.slice() : [to.x + 90, 180]; const D = T - t0, at = z => { const k = clamp(z / D, 0, 1), e = Math.pow(k, 1.3); return [lerp(A[0], to.x + 1, e), lerp(A[1], to.y - 23, e) - 26 * Math.sin(Math.PI * e)]; }, S = [], [hx, hy] = at(s), [bx, by] = at(s - 0.02), G = Math.max(0.5, Math.hypot(hx - bx, hy - by)), c = (hx - bx) / G || -1, u = (hy - by) / G || 0, gr = clamp(s / 0.1, 0.35, 1), pt = j => { const r = Math.abs(j); return [hx - c * r * r * 34 * gr - u * j * 25 * gr, hy - u * r * r * 34 * gr + c * j * 25 * gr]; }; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    // (it's bent like a sickle, the sharp side first, and it leaves a bit of itself behind)
    const add = (a, r0, b, r1, h) => { S.push([a[0], a[1], r0, b[0], b[1], r1, h]); for (const p of [a, b]) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } }; for (let i = -3; i < 3; i++) add(pt(i / 3), 11 * (1 - Math.abs(i) / 3.6) + 1.5, pt((i + 1) / 3), 11 * (1 - Math.abs(i + 1) / 3.6) + 1.5, 1); for (let i = 0; i < 3; i++) add(at(s - 0.045 * (i + 1)), 7 - 2 * i, at(s - 0.045 * i), 9 - 2 * i, 0.62 - 0.14 * i); bxBlaze(q, S, x0 - 24, y0 - 44, x1 - x0 + 54, y1 - y0 + 62, 20, t, seed, { wind: 0.4 }); });
}
// ---------------------------------------------------------------- what an attack does where it lands, and what you hear of it
const galPlay = X => (n, T, o) => X.at('s' + n + Math.round((T - X.T0) * 1000), T, () => Sfx.play(n, 0, o));
const galBits = (x, y, T, n, o) => a6Toss(x, y, T, n, GAL_WUD, Object.assign({ a: -80, fan: 120, sp: 170, g: 520, w: 26, floor: 300, life: 0.7, hot: 3.6, len: 6, seed: Math.round(x + y) % 61 }, o));
ART.arOutrider.actFx = function (V, a, t, due, dir) {
  const M = a.sf && a.sf.gal; if (!M || !M.T) return; const X = clbDo(V, a, t, due, dir), S = galPlay(X), SW = (n, T, o) => X.at('w' + n, T, () => { if (!galStays(a.actor, M.id)) Sfx.play(n, 0, o); }), v = X.av, t0 = a.t0, T = M.T, s = M.s || 0.7, n = T.length, id = M.id, L = i => a.blows[i], tip = () => { const P = v.galP; return P && P.tip ? { x: P.tip[0], y: P.tip[1] } : null; };
  const streak = (i, w = 5) => X.at('k' + i, t0 + T[i] - 0.1, q => a5Streak(q, q + 0.15, tip, { w, len: 0.09, T: GAL_BLU, hot: 0.4 })), thrust = i => { S('galPull', t0 + T[i] - s, { k: 1 + 0.05 * i }); S('galLunge', t0 + T[i] - 0.11); streak(i); };
  if (M.up) { S('galWhistle', t0 + 0.02, { g: 0.8 }); S('galMount', t0 + 0.8); }
  if (id === 'galLevel') for (let i = 0; i < n; i++) { thrust(i); X.hit(i, (b, x, y, o) => X.shake(b.L, o ? 1.5 : 4 + i, 0.16)); }
  if (id === 'galOver') { S('galSnort', t0 + T[0] - s - 0.2); S('galLeap', t0 + T[0] - s); X.at('up', t0 + T[0] - s + 0.02, q => { galDustOn(v, q, 486, 314, 1.2); galDustOn(v, q, 462, 311, 1); }); for (let i = 0; i < 2; i++) X.hit(i, (b, x, y, o) => { V.shake = { t0: b.L, amp: o ? 4 : 7, dir: 0, len: 0.24, down: true }; galBits(b.tgt ? b.tgt.x : x, 286, b.L, o ? 8 : 15); }); X.at('dn', t0 + T[1] + 0.4 + Math.max(0, (L(1) && L(1).grade ? 0 : 0)), q => { galDustOn(v, q, 430, 314, 1.3); galDustOn(v, q, 470, 311, 1.1); Sfx.play('galStamp', 0, { g: 0.7, k: 0.9 }); V.shake = { t0: q, amp: 3, dir: 0, len: 0.2, down: true }; }); }
  if (id === 'galBrand') { S('galDragF', t0 + Math.max(0.1, T[0] - s - 0.4), { L: 0.5 }); for (let i = 0; i < n; i++) { S('galFlick', t0 + T[i] - 0.36); const w = M.who[i]; X.at('fl' + i, t0 + T[i] - 0.31, q => { if (X.live(i)) galThrow(v, q, t0 + T[i], w, 20 + i); }); X.hit(i, (b, x, y, o) => { X.shake(b.L, o ? 1.5 : 4, 0.16); X.light(x, y, 74, b.L, 0.5, 0.4); }); } }
  if (id === 'galRope') { S('galLoop', t0 + Math.max(0.15, T[0] - s - 0.35), { L: Math.min(1.1, s + 0.1) }); S('galLunge', t0 + T[0] - 0.24, { g: 0.7 }); S('galTight', t0 + T[0], { g: 0.7 }); S('galTight', t0 + T[1] - 0.03, { g: 1.2, k: 0.8 }); X.hit(0, (b, x, y, o) => X.shake(b.L, o ? 1 : 2.5, 0.12)); X.hit(1, (b, x, y, o) => X.shake(b.L, o ? 1.5 : 6, 0.2)); }
  if (id === 'galWheel') { thrust(0); X.hit(0, b => { const [x, y] = GALW.wh[0]; V.shake = { t0: b.L, amp: 9, dir: 0, len: 0.34, down: true }; Sfx.play('galSmash', 0); galBits(x, y, b.L, 26, { sp: 230, fan: 170, w: 34, floor: 342, y: 6e5, life: 0.9 }); galBits(x - 70, 290, b.L + 0.04, 12, { w: 150, sp: 120 }); galDustOn(v, b.L, 330, 344, 1.4); }); X.at('dn', t0 + T[0] + 0.42, q => { if (!L(0) || !L(0).grade) return; Sfx.play('galStamp', 0, { k: 0.7, g: 0.9 }); V.shake = { t0: q, amp: 5, dir: 0, len: 0.24, down: true }; for (const x of [140, 347]) galDustOn(v, q, x, 344, 1); }); }
  if (id === 'galDraw' || id === 'galCanvas') {
    const e = t0 + T[n - 1] + (a.tailLate || 0), e0 = t0 + T[n - 1], G = GAL_BACK; if (id === 'galDraw') { S('galSheath', t0 + 0.12); for (let i = 0; i < 2; i++) { S('galSlash', t0 + T[i] - 0.07, { k: 1 + 0.18 * i }); X.hit(i, (b, x, y, o) => X.shake(b.L, o ? 1.5 : 4 + 2 * i, 0.16)); } }
    else { S('galSlash', t0 + 0.24, { g: 0.7, k: 1.2 }); S('galDrop', t0 + 0.36); for (let i = 0; i < n; i++) { S('galSheath', t0 + T[i] - 0.33, { g: 0.5, k: 1.2 }); S('galRip', t0 + T[i] - 0.02); X.hit(i, (b, x, y, o) => X.shake(b.L, o ? 1.5 : 4, 0.14)); } S('galDrop', e0 + 0.26, { g: 0.6, k: 1.3 }); }
    SW('galWhistle', e + G.call); SW('galSnort', e + G.foot - 0.35, { g: 0.7 }); SW('galStep', e + G.foot, { g: 0.7 }); SW('galMount', e + G.on - 0.05);
  }
  if (id === 'galFirst') T.forEach((q, i) => { S('galKnock', t0 + q, { k: [1, 1.12, 1.26, 1.4, 1.58][GAL_ONE.post[i]] }); X.at('kn' + i, t0 + q, z => { v.galKn = z; galBits(GAL_POST[GAL_ONE.post[i]], 206, z, 5, { sp: 90, w: 4, life: 0.5, floor: 270, a: 180 }); }); });
  if (id === 'galHalf') { const H = GAL_HALF; S('galWind', t0 + 0.25); S('galFlap', t0 + 0.55, { g: 1.2 }); S('galSnort', t0 + 1.1); S('galRoar', t0 + H.see + 0.2, { L: 2.6, g: 1 }); X.at('turn', t0 + H.turn, () => { if (Stage.field !== 'arwagonfire') Stage.use('arwagonfire'); }); X.at('in', t0 + H.in - 0.25, q => { V.shake = { t0: q, amp: 5, dir: 0, len: 1.2 }; X.light(300, 220, 420, q, 0.34, 1.4, [255, 130, 50]); }); S('galLeap', t0 + H.her - 0.05); S('galStamp', t0 + H.her + 0.24); X.at('la', t0 + H.her + 0.24, q => { V.shake = { t0: q, amp: 6, dir: 0, len: 0.3, down: true }; galDustOn(v, q, 430, 314, 1.3); galDustOn(v, q, 476, 311, 1.2); }); }
  if (id === 'galUlt') {
    const e = t0 + M.edge, Z = t0 + T[5]; S('galWind', t0 + 0.7 + M.pre, { L: 3.6, g: 0.6 }); S('galFlap', e - 1.3, { g: 1.3 }); S('galSnort', e - 0.5); S('galLeap', e - 0.02, { g: 1.2 }); S('galVoid', e + 0.05, { L: 5.2 }); X.at('off', e, q => { V.shake = { t0: q, amp: 6, dir: 0, len: 0.3, down: true }; });
    for (let i = 0; i < 5; i++) { S('galPull', t0 + T[i] - 0.5, { k: 1 + 0.06 * i }); S('galLunge', t0 + T[i] - 0.11); streak(i, 6); X.hit(i, (b, x, y, o) => X.shake(b.L, o ? 1.5 : 4 + i * 0.6, 0.16)); } S('galPull', Z - 0.5, { k: 0.7, g: 1.4 }); S('galLunge', Z - 0.12, { g: 1.4, k: 0.8 }); streak(5, 8);
    S('galOut', Z + 0.16); S('galRoar', Z + 1.5, { L: 1.7, g: 0.75 }); X.at('hush', Z + 0.2, () => sfkHush(V.F, Z + 0.45, Z + 1.7, 0.4)); X.at('crash', Z, q => { Sfx.play('galCrash', 0); V.shake = { t0: q, amp: 13, dir: 0, len: 0.6, down: true }; for (const [x, y, k] of [[352, 345, 1.6], [134, 345, 1.6], [400, 315, 1.4], [330, 312, 1.4], [250, 346, 1.3], [470, 316, 1.2]]) galDustOn(v, q, x, y, k); galBits(262, 292, q, 24, { w: 190, sp: 190 }); }); S('galStamp', Z + 0.42, { g: 0.8 }); SW('galStep', t0 + GAL_GAP.on + M.pre + (a.tailLate || 0), { g: 1 });
  }
};
// ---------------------------------------------------------------- what's left where a hit lands. One big shape each, out of whatever hit you
{
  const D = e => (e.dir < 0 ? -1 : e.dir > 0 ? 1 : -1), plank = (q, x, y, a, L, W, f, seed) => { const c = Math.cos(a), s = Math.sin(a); for (let l = 0; l < L; l += 0.8) for (let w = -W; w <= W; w += 0.8) { const jag = L - 7 * hash2(Math.round((w + W) / 2.2), 2, seed); if (l > jag || (f > 0 && hash2(Math.round(l / 4), Math.round((w + 20) / 3), seed + 1) < f * 1.15)) continue; const ed = Math.min(W - Math.abs(w), l, jag - l), g = hash2(Math.round((w + W) / 1.7), 3, seed); fxPx(q, Math.round(x + c * l - s * w), Math.round(y + s * l + c * w), ed < 1 ? GAL_WUD[0] : w < -W * 0.45 ? GAL_WUD[4] : GAL_WUD[g > 0.66 ? 3 : g > 0.2 ? 2 : 1]); } };
  // the head of the lance gone right through, with the two tails of her flag whipping round it
  FX_KINDS.galPikeK = (q, e, u, dt) => { const o = bxPop(dt, 0.045), f = bxFade(u, 0.42), R = e.R, d = D(e), a = d < 0 ? Math.PI - 0.12 : 0.12, c = Math.cos(a), s = Math.sin(a); for (const w of [-1, 1]) { const L = []; for (let i = 0; i <= 18; i++) { const z = i / 18, al = R * (-1.15 + 1.75 * z * o), of = w * R * (0.06 + 0.4 * Math.sin(Math.PI * Math.pow(z, 0.8)) * o) + R * 0.05 * Math.sin(z * 9 + e.seed); L.push([e.x + c * al - s * of, e.y + s * al + c * of, Math.max(0.5, R * 0.13 * Math.sin(Math.PI * clamp(0.16 + z * 0.82, 0, 1)))]); } bxStroke(q, L, GAL_BLU, f, e.seed + w, 1); } bxShard(q, e.x - c * R * 0.62, e.y - s * R * 0.62, a, R * 1.85 * o, R * 0.17 * o, GAL_STL, f, e.seed); };
  // a horseshoe, stamped into the boards, and the boards coming up round it. Iron, not light: it would burn out white
  const GAL_IRN = ['#0e0a0d', '#231d23', '#3c353d', '#5a525b', '#7b727a', '#a0958f'];
  FX_KINDS.galShoeK = (q, e, u, dt) => { const o = bxPop(dt, 0.045), f = bxFade(u, 0.45), R = e.R, y = e.y + 20; for (const [a, l] of [[-2.7, 0.7], [-2.15, 0.95], [-1.57, 0.72], [-1.0, 1], [-0.42, 0.7]]) bxShard(q, e.x + Math.cos(a) * R * 0.6, y + Math.sin(a) * R * 0.2, a, R * l * o * (1 - 0.4 * u), R * 0.12 * o, GAL_WUD, f, e.seed + a * 5); const L = []; const at = g => [e.x + Math.cos(g) * R * 0.8 * (0.75 + 0.25 * o), y + Math.sin(g) * R * 0.36 * (0.75 + 0.25 * o)]; for (let i = 0; i <= 26; i++) { const g = 0.72 + i / 26 * (TAU - 1.44), z = Math.sin(Math.PI * i / 26); L.push(at(g).concat(R * (0.115 + 0.085 * z))); } bxStroke(q, L, GAL_IRN, f, e.seed, 1);
    // (the holes for the nails, and its two heels turned down)
    if (f < 0.55) for (const g of [1.25, 1.75, 2.3, TAU - 2.3, TAU - 1.75, TAU - 1.25]) { const [nx, ny] = at(g); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1]]) fxPx(q, Math.round(nx) - 1 + a, Math.round(ny) + b, '#0c080b'); } };
  // burning grass: one tongue of it, round under you and up at the front
  FX_KINDS.galBurnK = (q, e, u, dt) => { const o = bxPop(dt, 0.05), f = bxFade(u, 0.35), R = e.R, d = D(e), S = [], k = 1 - f; if (k < 0.04) return; for (let i = 0; i < 6; i++) { const g = z => { const a = -0.6 + z * 4.1 * o; return [e.x - d * Math.cos(a) * R * 0.78, e.y + 4 + Math.sin(a) * R * 0.5]; }, a = g(i / 6), b = g((i + 1) / 6), w = z => R * 0.27 * Math.sin(Math.PI * clamp(0.14 + z * 0.8, 0, 1)); S.push([a[0], a[1], w(i / 6), b[0], b[1], w((i + 1) / 6), k * (0.75 + 0.25 * i / 6)]); } bxBlaze(q, S, e.x - R * 1.3, e.y - R * 1.35, R * 2.6, R * 2.15, 22, dt + e.seed, e.seed, { wind: 0.3 }); };
  // rope: pulled tight round you, and then the end of it cracking away
  const ROPE = ['#2a160e', '#704828', '#b88450', '#e8c088', '#fff4d0'];
  FX_KINDS.galRopeK = (q, e, u, dt) => { const g = 1 - Math.exp(-dt * 16), f = bxFade(u, 0.5), R = e.R; for (const [y, k, s] of [[-9, 1, 0], [4, 0.86, 2]]) { const L = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * 5.5 + 0.5 + s; L.push([e.x + Math.cos(a) * R * k * (1.25 - 0.6 * g), e.y + y + Math.sin(a) * R * 0.32 * k, 2.6 + 1.4 * Math.sin(a * 3) * 0.4]); } bxStroke(q, L, ROPE, f, e.seed + s, 1); } };
  FX_KINDS.galYankK = (q, e, u, dt) => { const o = bxPop(dt, 0.04), f = bxFade(u, 0.4), R = e.R, d = -D(e); for (const w of [-1, 0, 1]) { const L = []; for (let i = 0; i <= 18; i++) { const z = i / 18; L.push([e.x + d * R * (-0.45 + 2 * z * o), e.y - R * 0.3 * z + w * R * 0.34 * Math.sin(z * 2.6) * o + R * 0.07 * Math.sin(z * 12 + w), Math.max(0.5, R * (w ? 0.06 : 0.12) * (1 - z * 0.75))]); } bxStroke(q, L, w ? ROPE : GAL_STL, f, e.seed + w, 1); } };
  // the floor of the wagon, coming up under you
  FX_KINDS.galPlankK = (q, e, u, dt) => { const o = bxPop(dt, 0.06), f = bxFade(u, 0.5), R = e.R, y = e.y + 22; for (const [a, l, x] of [[-2.12, 0.86, -0.34], [-1.02, 0.9, 0.36], [-1.6, 1.16, 0.02]]) plank(q, e.x + x * R, y - R * 0.22 * Math.sin(Math.PI * Math.min(1, u * 1.5)), a + 0.25 * u * (x || 0.2) * 3, R * l * o, R * 0.12, f, e.seed + x * 9); };
  // the saber: once through, flat, and the light on the edge of it
  FX_KINDS.galCutK = (q, e, u, dt) => { const o = bxPop(dt, 0.05), f = bxFade(u, 0.4), R = e.R, w = e.way || 1, L = []; for (let i = 0; i <= 24; i++) { const z = i / 24; if (z > o + 0.02) break; const g = z * 2 - 1; L.push([e.x + w * -g * R, e.y + (w > 0 ? 0.24 : -0.2) * R * g - R * 0.2 * (1 - g * g) * w, R * 0.3 * Math.pow(Math.sin(Math.PI * clamp(0.04 + z * 0.94, 0, 1)), 0.8)]); } hrBlade(q, L, ['#142050', '#3860a8', '#90b4e0', '#e4eef8', '#ffffff'], f, e.seed, { side: w }); };
  // a slit in the canvas with the fire behind it, and the two sides of it curling open
  FX_KINDS.galSlitK = (q, e, u, dt) => { const o = bxPop(dt, 0.05), f = bxFade(u, 0.45), R = e.R, C = ['#24140f', '#5a3828', '#94684a', '#cc9c6c', '#f0d4a4']; const ln = (x0, bow, w, T, s) => { const L = []; for (let i = 0; i <= 20; i++) { const z = i / 20, g = z * 2 - 1; L.push([e.x + x0 + g * R * 0.26 + bow * R * (1 - g * g) * o, e.y + g * R * o, Math.max(0.5, w * R * (1 - Math.abs(g)))]); } bxStroke(q, L, T, f, e.seed + s, 1); }; ln(0, 0, 0.15, GAL_FIR, 0); ln(0, 0.3, 0.13, C, 1); ln(0, -0.3, 0.13, C, 2); };
  // the whole length of the lance, across all of you
  FX_KINDS.galBarK = (q, e, u, dt) => { const o = bxPop(dt, 0.05), f = bxFade(u, 0.5), R = e.R, T = GAL_STL; for (const w of [-1, 1]) { const L = []; for (let i = 0; i <= 34; i++) { const z = i / 34; L.push([e.x + R * (1.05 - 2.1 * z * o), e.y + w * (5 + 15 * Math.sin(Math.PI * z)) * o + 4 * Math.sin(z * 15 + w + dt * 7), Math.max(0.5, 7.5 * Math.sin(Math.PI * clamp(0.08 + z * 0.9, 0, 1)))]); } bxStroke(q, L, GAL_BLU, f, e.seed + w, 1); } bxShard(q, e.x + R * 1.1, e.y - 1, Math.PI, R * 2.25 * o, 7, T, f, e.seed); };
  if (typeof EnPaint !== 'undefined') for (const k of ['galPikeK', 'galShoeK', 'galRopeK', 'galYankK', 'galPlankK', 'galCutK', 'galSlitK', 'galBarK']) FX_KINDS[k] = EnPaint.wrap(FX_KINDS[k]);
}
// the lantern swings when she knocks on a post
GAL_RUN.push((R, v, t) => { if (v.galKn != null && t >= v.galKn && t - v.galKn < 0.7) { const s = t - v.galKn; R.sw += 0.35 * Math.sin(s * 16) * Math.exp(-s * 5); } });
