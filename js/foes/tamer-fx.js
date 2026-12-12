'use strict';
// THE BROOD TAMER AND HER DRAKE: the chain between them, what each does while the other acts, their effects, sounds,
// entrances and falls (moves: tamer-moves.js; bodies: tamer.js, drake.js).
//
// Two things are drawn out on the stage. Hers is the whip: a tail's bones on a cord, let out as long as it needs to be. It
// goes the way a real one does: a loop runs down it, the end comes round last, and cracks. His is the furnace: one body of
// fire (bzBlaze), and the ground he breaks. The chain hangs from her fist to his collar; snapped, his end of it swings.

const TM_BONE = ['#3a3026', '#74644e', '#b0a084', '#e2d6bc'], TM_IRON0 = ['#08080a', '#22222a', '#4a4a56', '#8a8a98'], TM_IRON = TM_IRON0, TM_EARTH = ['#120c0b', '#2a1e1a', '#4a3a32', '#7a6656'];
const TM_EARTHS = ['#b08a6a', '#7a5a46', '#4f3a30', '#33241f', '#1c1311'];
const TM_SMOKE = ['#8d8087', '#5d5159', '#3c333c', '#251f28', '#120e15'];
const tmVis = k => View.vis && View.vis.find(v => v.u.kind === k) || null;
// a place on her or him on the stage, as last drawn
function tmPt(v, name) { const p = v.p || v.art.poses[v.art.rest], q = v.u.kind === 'drake' ? dkSpot(p, name) : tmSpot(p, name); const o = { x: q.x, y: q.y }; if (v.u.kind === 'tamer' && p.roll) { const a = (p.fl > 0.5 ? -1 : 1) * p.roll * D2R, pv = p.piv || 20, c = Math.cos(a), s = Math.sin(a); o.x = q.x * c - (q.y + pv) * s; o.y = q.x * s + (q.y + pv) * c - pv; } return { x: v.x + o.x, y: v.y + (v.lift || 0) + o.y }; }          // (turned as she is drawn turned)
const tmTo = b => { const v = View.of(b.tgt || (View.F.act && View.F.act.target)); return v ? { x: v.x, y: v.u.y - 24 + Math.min(0, v.lift || 0), fy: v.u.y, v } : null; };

// ---------------------------------------------------------------- one line of whip or chain, in art pixels
// a string of bones along pts: dark under it, a knuckle every few pixels, thinner toward the end; fire: it burns
function tmBones(q, pts, o = {}) {
  const P = []; let run = 0, nx = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y); if (!d) continue;
    while (nx <= run + d) { const k = (nx - run) / d; P.push({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), n: { x: -(b.y - a.y) / d, y: (b.x - a.x) / d } }); nx += 1; }
    run += d;
  }
  if (o.fire) { const S = []; for (let i = Math.round(P.length * (o.from || 0)); i < P.length; i += 5) S.push([P[i].x, P[i].y, 3.6 + 1.2 * Math.sin(i * 0.4 + o.t * 20), 1.05]); bzBlaze(q, S, { t: o.t, seed: o.seed || 5, lick: 9 }); }
  for (let i = 0; i < P.length; i++) { const k = i / P.length, z = P[i], w = k < 0.7 ? 3 : 2; bzPx(q, z.x - 1, z.y - 1, w, w, TM_BONE[0]); }
  for (let i = 0; i < P.length; i++) {
    const k = i / P.length, z = P[i], hot = k > 0.9 || (o.fire && k > (o.from || 0));
    bzPx(q, z.x, z.y, 1, 1, hot ? (i % 3 ? '#ffc04a' : '#fff0b0') : i % 6 < 3 ? TM_BONE[1] : TM_BONE[2]);
    if (i % 6 === 2 && !hot) { const w = lerp(3, 1.4, k); for (let s = -w; s <= w; s++) bzPx(q, z.x + z.n.x * s, z.y + z.n.y * s, 1, 1, Math.abs(s) > w - 1 ? TM_BONE[1] : TM_BONE[3]); }
  }
}
// a chain of links along pts
const tmMix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(k, 0, 1))).toString(16).padStart(2, '0')).join('');
function tmLinks(q, pts, heat = 0) {          // (heat: how red hot)
  const TM_IRON = heat > 0.05 ? TM_IRON0.map((c, i) => tmMix(c, TM_HOT[i], heat)) : TM_IRON0; let run = 0, nx = 0, n = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y); if (!d) continue;
    while (nx <= run + d) {
      const k = (nx - run) / d, x = Math.round(lerp(a.x, b.x, k)), y = Math.round(lerp(a.y, b.y, k)), fl = Math.abs(b.x - a.x) > Math.abs(b.y - a.y);
      if (n++ % 2) { bzPx(q, x - (fl ? 2 : 1), y - (fl ? 1 : 2), fl ? 5 : 3, fl ? 3 : 5, TM_IRON[0]); bzPx(q, x - (fl ? 1 : 0), y - (fl ? 0 : 1), fl ? 3 : 1, fl ? 1 : 3, TM_IRON[2]); }
      else { bzPx(q, x - 2, y - 2, 5, 5, TM_IRON[0]); bzPx(q, x - 2, y - 1, 5, 3, TM_IRON[1]); bzPx(q, x - 1, y - 2, 3, 5, TM_IRON[1]); bzPx(q, x - 1, y - 1, 3, 1, TM_IRON[3]); bzPx(q, x - 2, y, 1, 1, TM_IRON[2]); bzPx(q, x, y, 1, 1, TM_IRON[0]); }
      nx += 4.2;
    }
    run += d;
  }
}
// Thrash: which way the broken chain points (degrees from straight down, 90 forward, 180 up), so that its end is on the one
// he is swinging it at as each blow lands: over the top, up from under, over the top again into the ground
function tmFlail(v, a, t) {
  const A = View.F.act; if (!A || A.id !== 'dkThrash' || A.actor !== v.u || !A.blows.length) return null; const B = A.blows, s = t - B[0].L, e = t - B[B.length - 1].L; if (s < -0.45 || e > 0.45) return null;
  let i = 0; while (i < B.length - 1 && t > (B[i].L + B[i + 1].L) / 2) i++; const c = tmTo(B[i]); if (!c) return null;
  const on = B.map((b, i) => { const c = tmTo(b) || { x: a.x - 40, y: a.y + 30 }; return Math.atan2(a.x - c.x, c.y - a.y) / D2R; }), K = [[B[0].L - 0.45, 20], [B[0].L - 0.2, 235]];
  B.forEach((b, i) => { const up = i === 1; if (i) K.push([b.L - 0.2, up ? -70 : 240]); K.push([b.L, on[i]], [b.L + 0.12, up ? on[i] + 75 : on[i] - 35]); }); K.push([B[B.length - 1].L + 0.45, 5]);
  const d = Math.hypot(c.x - a.x, c.y - a.y), near = castBump(t - B[i].L, -0.2, 0.06, 0.12, 0.2);
  return { len: lerp(30, clamp(d, 30, 84), near), at: T => { for (let j = 1; j < K.length; j++) if (T <= K[j][0]) { const k = clamp((T - K[j - 1][0]) / (K[j][0] - K[j - 1][0]), 0, 1), hit = B.some(b => b.L === K[j][0]); return lerp(K[j - 1][1], K[j][1], hit ? k * k : smooth(k)); } return K[K.length - 1][1]; } };
}
// The chain, behind him. Whole: from his collar to her fist, paying out as he goes, taut as a bar when she hauls him back.
// Snapped: what is left on his collar, dragging along the ground, or swung.
ART.drake.drawBack = function (q, v, t) {
  const F = View.F, T = tmVis('tamer'), p = v.p; if (!p || v.alpha <= 0.05) return;
  if (F.tmFree && fnChain(q, false, t)) return;          // (Grand Finale: she has the end of it)
  const a = tmPt(v, 'collar'), fy = v.y + 1;
  if (!F.tmFree && T && T.p && T.alpha > 0.5) {
    const b = tmPt(T, 'handL'), A = F.act || F.lastAct, s = A && A.id === 'dkSnap' && A.blows[0] ? t - A.blows[0].L : -9, taut = castBump(s, 0.2, 0.95, 0.1, 0.4);
    const D = Math.hypot(a.x - b.x, a.y - b.y), sag = lerp(3 + Math.min(26, 700 / Math.max(45, D)) + D * 0.02, 0, taut), pts = [];
    for (let i = 0; i <= 16; i++) {
      const k = i / 16, wob = taut > 0.05 ? Math.sin(k * 9 - t * 70) * 2.5 * taut * Math.sin(k * Math.PI) * (s < 0.6 ? 1 : 0.3) : Math.sin(t * 2.2 + k * 5) * 0.8;
      pts.push({ x: lerp(a.x, b.x, k), y: Math.min(lerp(fy, Math.max(fy - 20, T.y + 1), k), lerp(a.y, b.y, k) + sag * 4 * k * (1 - k) + wob) });
    }
    tmLinks(q, pts);
    tmLinks(q, [b, { x: b.x + 1, y: b.y + 5 }, { x: b.x + 3 + Math.sin(t * 2), y: b.y + 13 }]);
    return;
  }
  // (each link follows the one above it a moment late)
  let H = v.tmH; if (!H || !H.length || t < H[H.length - 1].t - 1e-6) H = v.tmH = [];
  H.push({ t, a: p.cha }); while (H.length > 2 && H[0].t < t - 0.4) H.shift();
  const dx = v.x - (v.tmX == null ? v.x : v.tmX); v.tmX = v.x; v.tmV = lerp(v.tmV || 0, clamp(dx * 2.4, -46, 46), 0.12);
  const at = s => { let i = H.length - 1; while (i > 0 && H[i].t > t - s) i--; return H[i].a; }, pts = [a], n = 8, L0 = 24 * p.chl / n * 1.15;
  let x = a.x, y = a.y;
  const sw = tmFlail(v, a, t);          // (Thrash: aimed)
  for (let i = 0; i < n; i++) { const L = sw ? sw.len / n : L0, an = (sw ? sw.at(t - i * 0.009) : at(i * 0.016) - v.tmV * (i / n)) * D2R; x -= Math.sin(an) * L; y += Math.cos(an) * L; if (y > fy + 2) { y = fy + 2; x += (v.tmV > 0 ? -1 : 1) * L * 0.4; } pts.push({ x, y }); }
  // (swung hard, its far end draws a smear behind it, round his collar)
  const E = v.tmE && v.tmE.length && t >= v.tmE[v.tmE.length - 1].t ? v.tmE : (v.tmE = []); E.push({ t, an: Math.atan2(y - a.y, x - a.x), r: Math.hypot(x - a.x, y - a.y) }); while (E.length > 2 && E[0].t < t - 0.09) E.shift();
  for (let i = 1; i < E.length; i++) {
    const p0 = E[i - 1], p1 = E[i]; let da = p1.an - p0.an; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; const d = Math.abs(da) * p1.r, w = i / E.length; if (d / Math.max(0.004, p1.t - p0.t) < 300) continue;
    for (let s = 0; s < d; s++) { const r = Math.ceil(6 * w), A = p0.an + da * s / d, R = lerp(p0.r, p1.r, s / d); bzPx(q, a.x + Math.cos(A) * R - r / 2, a.y + Math.sin(A) * R - r / 2, r, r, w > 0.7 ? '#d8d8e4' : w > 0.4 ? '#8a8a98' : '#4a4a56', 0.85); }
  }
  tmLinks(q, pts); bzPx(q, x - 4, y - 4, 9, 9, TM_IRON[0]); bzPx(q, x - 3, y - 3, 7, 7, TM_IRON[1]); bzPx(q, x - 3, y - 3, 4, 2, TM_IRON[3]); bzPx(q, x - 1, y - 1, 3, 3, TM_IRON[0]);          // (the last link, broken open)
};

// ================================================================ what each does while the other acts
// Pose tracks, seconds from the move's start ([t, pose, in, ease], as a move's own).
const tmCracks = n => [].concat(...TM_CRACK.slice(0, n).map((c, i) => [[c - 0.16, 'ckUp', i ? 0.1 : 0.14, 'out'], [c - 0.04, 'ckOut', 0.1, 'in']]));
const TM_PART = {
  dkSnap: { tamer: a => { const L = a.blows[0].L - a.t0; return tmCracks(1).concat([[0.5, 'ckOut', 0.1], [0.85, 'brace', 0.3], [L + 0.12, 'brace', 0.1], [L + 0.36, 'haul', 0.16, 'in'], [L + 0.6, 'haulB', 0.2], [L + 0.85, 'haul', 0.2], [L + 1.4, 'idle', 0.45]]); } },
  dkBreath: { tamer: () => tmCracks(2).concat([[0.85, 'ckOut', 0.1], [1.3, 'brace', 0.35], [2.9, 'brace', 0.1], [3.4, 'idle', 0.45]]) },
  dkHammer: { tamer: () => tmCracks(3).concat([[1.1, 'ckOut', 0.1], [1.5, 'brace', 0.35], [2.4, 'brace', 0.1], [2.56, 'brkF', 0.12, 'out'], [3.0, 'brace', 0.35], [3.8, 'idle', 0.5]]) },
  dkSlam: { tamer: () => [[0.16, 'whIn', 0.16, 'out'], [0.26, 'whOut', 0.08], [0.82, 'whOut', 0.1], [1.2, 'brace', 0.3], [2.9, 'brace', 0.1], [3.4, 'idle', 0.45]] },
  dkHoop: { tamer: a => { const L = a.blows[0].L - a.t0; return [[0.22, 'hoRun', 0.2], [0.72, 'hoRun', 0], [0.9, 'hoWhirl', 0.16], [1.06, 'hoWhirl2', 0.16], [1.22, 'hoWhirl', 0.16], [1.38, 'hoWhirl2', 0.16], [1.56, 'hoHold', 0.16, 'out'], [L, 'hoHold', 0.1], [L + 0.25, 'hoDone', 0.2, 'out'], [L + 0.75, 'hoDone', 0.1], [L + 0.95, 'hoHome', 0.2], [L + 1.5, 'hoHome', 0], [L + 1.85, 'idle', 0.3]]; } },
  dkBurn: { tamer: a => {
    const B = a.blows, land = B[B.length - 1].L - a.t0, K = [[0.2, 'rdRun', 0.2], [0.76, 'rdRun', 0], [0.92, 'rdHop', 0.14], [1.14, 'rdSit', 0.14, 'in'], [1.36, 'rdUp', 0.2, 'out'], [1.7, 'rdUp', 0.1]];
    for (const b of B) if (b.def.riderLash) { const L = b.L - a.t0; K.push([L - 0.34, 'rdUp', 0.2], [L - 0.15, 'rdThrow', 0.1, 'in'], [L + 0.05, 'rdThrow', 0.1], [L + 0.28, 'rdPull', 0.2]); }
    return K.concat([[land - 1.7, 'rdLow', 0.24], [land - 1.35, 'rdUp', 0.3], [land - 0.5, 'rdLow', 0.5], [land + 0.35, 'rdLow', 0.1], [land + 0.7, 'rdUp', 0.3], [land + 1.2, 'rdUp', 0.1], [land + 1.5, 'rdSit', 0.25], [land + 1.75, 'rdHop', 0.2], [land + 2.15, 'idle', 0.3]]);
  } },
  tmFire: { drake: () => [[0.36, 'fwTurn', 0.36], [0.5, 'fwOpen', 0.14], [0.95, 'fwOpen', 0.1], [1.2, 'fwBlow', 0.2], [1.75, 'idle', 0.5]] },
  tmTreat: { drake: () => [[0.5, 'trLook', 0.42], [0.95, 'trLook2', 0.3], [1.28, 'trUp', 0.2, 'out'], [1.34, 'trUp', 0.05], [1.52, 'trGulp', 0.16, 'out'], [1.95, 'trGulp', 0.1], [2.5, 'idle', 0.5]] },
  tmGoad: { drake: () => [[0.7, 'hark', 0.4], [1.75, 'hark', 0.1], [2.05, 'grSnarl', 0.3], [2.5, 'idle', 0.4]] },
};
const TM_BRK = { tamer: [[0.12, 'brk', 0.1, 'out'], [0.3, 'brk', 0.1], [0.7, 'brkF', 0.3], [1.1, 'brkF', 0.1], [1.7, 'loose', 0.5]], drake: [[0.16, 'flReel', 0.12, 'out'], [0.55, 'arRoar', 0.3], [1.35, 'arRoar', 0.1], [1.9, 'loose', 0.5]] };
const TM_MOURN = [[0.9, 'loose', 0.1], [1.5, 'trLook', 0.5], [1.95, 'trLook2', 0.4], [2.15, 'trLook', 0.16], [2.4, 'trLook2', 0.2], [3.1, 'trLook2', 0.1], [3.8, 'loose', 0.6]];          // (she has fallen: he turns round and noses her)
function tmTrack(p, keys, kind, s) {
  if (!keys.length) return; const A = ART[kind], end = keys[keys.length - 1][0]; if (s <= 0 || s >= end + 0.05) return;
  if (!keys.K) keys.K = keys.map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3] }));
  const st = View.F.tmFree ? 'loose' : 'idle', Q = poseAt(keys.K, A.poses, st, Math.min(s, end)), k = smooth(clamp(s / 0.12, 0, 1)) * (1 - smooth(clamp((s - end + 0.3) / 0.35, 0, 1)));
  for (const c in Q) if (c in p && c !== 'gait' && c !== 'tk' && c !== 'adv') p[c] = lerp(p[c], Q[c], k);
}
function tmPartner(p, t, kind, ctx) {
  const F = View.F; if (!F || !ctx || !ctx.u) return; const u = ctx.u;
  if (F.tmFree && F.tmFreeT != null) tmTrack(p, TM_BRK[kind], kind, t - F.tmFreeT);
  const a = F.act || F.lastAct, S = a && TM_PART[a.id];
  if (S && S[kind] && a.actor !== u && a.blows) { const C = a.tmK || (a.tmK = {}); if (!C[kind]) C[kind] = S[kind](a); tmTrack(p, C[kind], kind, t - a.t0); }
  if (kind === 'drake') { const T = tmVis('tamer'); if (T && T.fallT != null && T.u.down) tmTrack(p, TM_MOURN, kind, t - T.fallT); }
}
// Where she is during Hoop (run out to the ring's place and back) and Burn It All (up onto him, along, and off again):
// { x, y (depth), up }, or null where she stands
function tmHoopAt(a) { if (!a.tmHoop) { const D = a.actor, S = View.strikeAt(a); a.tmHoop = { x: lerp(D.x, S.x, 0.7), y: lerp(D.y, S.y, 0.7) }; } return a.tmHoop; }
function tmPlace(v, t) {
  const F = View.F, a = F.act || F.lastAct, D = tmVis('drake'); if (!a || !D || v.u.down || (a.id !== 'dkHoop' && a.id !== 'dkBurn') || !a.blows.length) return null;
  const s = t - a.t0, home = { x: v.u.x, y: v.u.y, up: 0 }, mix = (p, q, k, h = 0) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), up: lerp(p.up, q.up, k) + h * 4 * k * (1 - k) });
  if (a.id === 'dkHoop') {
    const L = a.blows[0].L - a.t0, H = tmHoopAt(a), S = { x: H.x + 14, y: H.y - 7, up: 0 }, go = smooth(clamp((s - 0.15) / 0.65, 0, 1)), back = smooth(clamp((s - L - 0.85) / 0.8, 0, 1));
    return go <= 0 || back >= 1 ? null : back > 0 ? mix(S, home, back) : mix(home, S, go);
  }
  const land = a.blows[a.blows.length - 1].L - a.t0, off = land + 1.6; if (s < 0.15 || s > off + 0.5) return null;
  const b = tmPt(D, 'back'), seat = { x: b.x + 3, y: D.y + 2, up: D.y + 2 - b.y - 18 }, S = { x: D.u.x + 34, y: D.u.y - 8, up: 0 };
  if (s < 0.76) return mix(home, S, smooth((s - 0.15) / 0.61));
  if (s < 1.14) return mix(S, seat, smooth((s - 0.76) / 0.38), 26);
  if (s < off) return seat;
  return mix(seat, home, smooth((s - off) / 0.5), 22);
}
{
  const po = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po.call(this, v, t);
    if (v.u.kind !== 'tamer' || !r || (this.F.act && this.F.act.actor === v.u)) return r;
    const q = tmPlace(v, t); if (!q) return r;
    r.p = Object.assign({}, r.p, { dz: v.u.y - q.y }); r.dx += Math.round(q.x - v.u.x); r.dy -= Math.round(q.up);
    const D = tmVis('drake'), a = this.F.act || this.F.lastAct; if (a.id === 'dkBurn' && D && D.p && t - a.t0 > 1.14 && q.up > 10) r.p.roll = -(D.p.lean || 0) * 0.45;
    return r;
  };
}

// She has one whip. While a lash is thrown out and drawn back, that lash is it, and the one in her pose isn't drawn; the lash
// comes back into the whip her pose holds, and the next one is thrown from wherever it is by then.
{
  const po = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po.call(this, v, t), l = v.u.kind === 'tamer' && tmNow(v, this.F.t); if (v.u.kind !== 'tamer' || !r) return r; v.tmWl = null; if (!l) return r;
    const now = this.F.t;          // (the fight's clock, which the lash runs on; a pose can be held behind it)
    if (now >= l.t0 + l.life - 0.04) return r;          // (they overlap for a moment, in the same place, so it never blinks)
    v.tmWl = r.p.wl || 0; r.p = Object.assign({}, r.p, { wl: 0 }); return r;
  };
}
// the lash that is her whip at time t: the last one begun (they are booked a moment before they begin)
function tmNow(v, t) { let b = null; for (const e of v.tmLs || []) if (e.t0 <= t + 0.001 && (!b || e.t0 >= b.t0)) b = e; return b; }
const TM_LN = 34;          // (points along a lash)
// the whip her pose holds, as points from her hand
function tmHeld(v) {
  const p = Object.assign({}, v.p, { wl: v.tmWl != null ? v.tmWl : v.p.wl }), s = p.fl > 0.5 ? -1 : 1, c = tmCurve(tmLine(tmRig(p), p)), out = [];
  for (let i = 0; i <= TM_LN; i++) { const k = i / TM_LN * (c.length - 1), j = Math.min(c.length - 2, Math.floor(k)), f = k - j; out.push({ x: s * (lerp(c[j].x, c[j + 1].x, f) - c[0].x), y: lerp(c[j].y, c[j + 1].y, f) - c[0].y }); }
  return out;
}
// n + 1 points evenly along a line
function tmEven(pts, n) {
  const D = [0]; for (let i = 1; i < pts.length; i++) D.push(D[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const all = D[D.length - 1], out = []; let j = 1; for (let i = 0; i <= n; i++) { const d = all * i / n; while (j < pts.length - 1 && D[j] < d) j++; const f = clamp((d - D[j - 1]) / ((D[j] - D[j - 1]) || 1), 0, 1); out.push({ x: lerp(pts[j - 1].x, pts[j].x, f), y: lerp(pts[j - 1].y, pts[j].y, f) }); }
  return out;
}
const tmThrow = (v, o) => { const e = Object.assign({ v }, o); e.key = e; v.tmLs = (v.tmLs || []).slice(-2).concat(e); Fx.kind('tmLash', e); };

// His breath goes where his mouth points, so while it burns his head is turned until his mouth points at the one it is for.
function dkFireAt(a, t) {
  if (!a || !a.blows || !a.blows.length) return null; const B = a.blows;
  if (a.id === 'dkBreath') return { s: B[0].L - 0.13, e: B[B.length - 1].L + 0.16, b: B[0] };
  if (a.id === 'dkBurn') for (const b of B) if (b.def.riderFire && t < b.L + 0.45) return { s: b.L - 0.1, e: b.L + 0.16, b };
  return null;
}
{
  const po = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po.call(this, v, t), a = this.F && this.F.act; if (v.u.kind !== 'drake' || !r || !a || a.actor !== v.u) return r;
    if (a.id === 'dkBurn' && r.p.jy > 1) r.dx += Math.round(r.p.jy * 0.26);          // (up and back, and down on a slant, jaws first, onto the one it is for)
    const f = dkFireAt(a, t), tv = f && this.of(f.b.tgt || a.target); if (!tv) return r;
    const w = smooth(clamp((t - f.s + 0.16) / 0.14, 0, 1)) * (1 - smooth(clamp((t - f.e) / 0.24, 0, 1))); if (w <= 0) return r;
    const S = a.move.ranged ? v.u : this.strikeAt(a), p = r.p = Object.assign({}, r.p), x = lerp(v.u.x, S.x, p.adv || 0) + r.dx, y = lerp(v.u.y, S.y, p.adv || 0) + r.dy, h0 = p.head;
    for (let i = 0; i < 3; i++) {
      const q = Object.assign({}, p, { jaw: 1.2 }), M = dkSpot(q, 'mouth'), T = dkSpot(q, 'throat'), want = Math.atan2(tv.u.y - 24 - y - M.y, x + M.x - tv.u.x), is = Math.atan2(M.y - T.y, T.x - M.x); p.head = clamp(p.head - (want - is) / D2R, h0 - 40, h0 + 40);
    }
    p.head = lerp(h0, p.head, w); return r;
  };
}

// ================================================================ effect kinds
// A long lash: e.from(), e.to() where her hand and its mark are now; it unrolls over e.D, cracks, and is drawn back.
FX_KINDS.tmLash = (q, e, u, dt, t) => {
  const V = e.v; if (tmNow(V, t) !== e.key) return;          // (thrown again since)
  if (!e.S) e.S = V.tmPts && t - V.tmPts.t < 0.08 && t >= V.tmPts.t ? V.tmPts.P : tmHeld(V);
  const H = e.from(), T = dt < e.D + 0.05 ? (e.T = e.to() || e.T) : e.T; if (!T) return;
  const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1, n = { x: dx / L, y: dy / L }, up = e.side || 1, m = { x: n.y * up * Math.sign(dx || 1), y: -Math.abs(n.x) * up }, pts = [];
  // (he stands between them: it goes up over his back and comes down on them, not through him)
  if (e.bow == null && View.F.act && View.F.act.id === 'dkBurn') e.bow = 12;          // (from his back: only over his neck)
  if (e.bow == null) { const D = tmVis('drake'), z = D && !D.u.down && H.x > D.x + 20 && T.x < D.x - 40 ? (H.x - D.x) / (H.x - T.x) : 0; e.bow = z ? clamp((lerp(H.y, T.y, z) - (D.y - 96)) / (4 * z * (1 - z)), 0, 84) : 0; }
  const at = (s, h) => ({ x: H.x + n.x * s + m.x * h, y: H.y + n.y * s + m.y * h - e.bow * 4 * clamp(s / L, 0, 1) * (1 - clamp(s / L, 0, 1)) });
  if (dt < e.D) {
    const k = easeOut(dt / e.D) * 0.35 + 0.65 * dt / e.D, d = L * (0.5 + 0.5 * k), r = lerp(e.bow > 5 && up < 0 ? 7 : 15, 3, k), tip = 2 * d - L;
    for (let i = 0; i <= 12; i++) pts.push(at(d * i / 12, Math.sin(i / 12 * Math.PI) * -4 * (1 - k)));
    for (let i = 1; i < 7; i++) { const an = -Math.PI / 2 + i / 7 * Math.PI; pts.push(at(d + Math.cos(an) * r, r + Math.sin(an) * r)); }
    for (let i = 0; i <= 12; i++) pts.push(at(lerp(d, tip, i / 12), 2 * r + Math.sin(i / 12 * 5 - dt * 30) * 3 * i / 12));
  } else {
    const w = clamp((dt - e.D) / (e.back || e.life - e.D), 0, 1), len = L, amp = 11 * easeOut(Math.min(1, w * 3)) * (1 - w * 0.5);
    for (let i = 0; i <= 26; i++) { const k = i / 26, z = at(len * k, Math.sin(k * 11 - dt * 24) * amp * k); pts.push({ x: z.x, y: Math.min(z.y + 26 * w * k * k, (T.fy || T.y + 24) + 1) }); }
  }
  let P = tmEven(pts, TM_LN).map(z => ({ x: z.x - H.x, y: z.y - H.y }));
  if (dt < e.D) { const g = clamp(dt / (e.D * 0.75), 0, 1); if (g < 1) P = P.map((z, i) => { const f = smooth(clamp(g * 1.5 - 0.5 * i / TM_LN, 0, 1)); return { x: lerp(e.S[i].x, z.x, f), y: lerp(e.S[i].y, z.y, f) }; }); }
  else { const w = clamp((dt - e.D) / (e.back || e.life - e.D), 0, 1), A = tmHeld(V); P = P.map((z, i) => { const f = smooth(clamp(w * 1.5 - 0.5 * i / TM_LN, 0, 1)); return { x: lerp(z.x, A[i].x, f), y: lerp(z.y, A[i].y, f) }; }); }          // (her hand first, the end of it last)
  V.tmPts = { t, P };
  tmBones(q, P.map(z => ({ x: H.x + z.x, y: H.y + z.y })), { fire: e.fire, t, seed: e.seed, from: e.fire ? 0.15 : 0 });
};
// the whip drawn through his teeth: taut from her hand past his mouth, and alight from his mouth back to her
FX_KINDS.tmFeed = (q, e, u, dt, t) => {
  const H = tmPt(e.v, 'hand'), M = tmPt(e.d, 'mouth'), k = clamp(dt / 0.14, 0, 1), pull = smooth(clamp((dt - 0.22) / 0.42, 0, 1)), ex = 46 * (1 - pull), s = Math.sign(M.x - H.x) || -1, pts = [];
  const N = { x: lerp(H.x, M.x, k), y: lerp(H.y, M.y, k) }, E = { x: N.x + s * ex * k, y: N.y + ex * 0.35 * k };
  for (let i = 0; i <= 14; i++) { const z = i / 14, w = Math.min(1, z / 0.75); pts.push(z < 0.75 ? { x: lerp(H.x, N.x, w), y: lerp(H.y, N.y, w) + Math.sin(w * Math.PI) * 5 * (1 - pull) + Math.sin(t * 60 + i) * pull * 0.8 } : { x: lerp(N.x, E.x, (z - 0.75) / 0.25), y: lerp(N.y, E.y, (z - 0.75) / 0.25) }); }
  tmBones(q, pts, { fire: dt > 0.2, from: 0.75 - 0.75 * pull, t, seed: 6 });
};
// the burning whip in her hand, between the lashes
FX_KINDS.tmLitWhip = (q, e, u, dt, t) => { const S = [], P = e.S; for (let i = 1; i < P.length; i++) for (let k = 0; k < 3; k++) S.push([lerp(P[i - 1][0], P[i][0], k / 3), lerp(P[i - 1][1], P[i][1], k / 3), 3.8, 1.05]); bzBlaze(q, S, { t, seed: 5, lick: 10 }); };
// a crack of the whip: a white star with long thin points, and the snap of air going out from it
FX_KINDS.tmPop = (q, e, u, dt) => {
  const k = clamp(dt / e.life, 0, 1), R = e.r || 13, C = k < 0.25 ? '#ffffff' : k < 0.55 ? '#fff0b0' : '#ffa030';
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + (e.turn || 0), l = R * (i % 2 ? 0.45 : 1) * (1 - k * 0.2); for (let s = R * k * 0.9; s < l; s++) { const w = s < l * 0.4 && k < 0.4 ? 2 : 1; bzPx(q, e.x + Math.cos(a) * s, e.y + Math.sin(a) * s, w, w, C); } }
  const r = R * (0.5 + 1.5 * easeOut(k)); for (let i = 0; i < r * 6; i++) { const a = i / (r * 6) * TAU; if (hash2(i >> 2, 3, e.sd || 1) < k * 1.3) continue; bzPx(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.8, 1, 1, k < 0.4 ? '#ffe9c0' : '#c8884a', 1 - k * 0.5); }
};
// her whistle: the sound of it, seen: thin arcs from her fingers to his ear
FX_KINDS.tmWhistle = (q, e, u, dt) => {
  const a0 = Math.atan2(e.y1 - e.y, e.x1 - e.x), D = Math.hypot(e.x1 - e.x, e.y1 - e.y);
  for (let i = 0; i < 6; i++) { const k = (dt - i * 0.085) / 0.42; if (k < 0 || k > 1) continue; const r = 8 + D * 0.85 * k, w = 0.2 + 0.12 * (1 - k); for (let s = -w; s <= w; s += 0.8 / r) bzPx(q, e.x + Math.cos(a0 + s) * r, e.y + Math.sin(a0 + s) * r * 0.9, 1, 1, k < 0.3 ? '#ffffff' : k < 0.7 ? '#e2d6bc' : '#8a7a62', 1 - k * 0.5); }
};
// the ring of fire. Whirled flat over her head; then swung upright into his way. near: the half in front of him
FX_KINDS.tmHoop = (q, e, u, dt, t) => {
  const T = e.t0 + dt, wh = clamp(dt / 0.3, 0, 1), st = smooth(clamp((T - e.up) / 0.26, 0, 1)), h = tmPt(e.v, 'hand'), die = clamp((T - e.end) / 0.35, 0, 1), S = [], N = 44, sp = t * 15;
  const c = { x: lerp(h.x, e.x, st), y: lerp(h.y - 12, e.y, st) }, rx = lerp(34 * wh, 15, st) * (1 + die * 0.5), ry = lerp(8 * wh, 44, st) * (1 + die * 0.4);
  for (let i = 0; i < N; i++) {
    const a = i / N * TAU + sp, far = lerp(Math.sin(a), -Math.cos(a), st) < 0, f = i / N; if (far !== !e.near || die > f * 0.6 + 0.3) continue;
    S.push([c.x + Math.cos(a) * rx, c.y + Math.sin(a) * ry, (3.2 + 1.6 * bzNoise(i / 3, t * 3, 4)) * wh * (1 - die * 0.6), 1.15 - 0.35 * (1 - f) - die * 0.5]);
  }
  bzBlaze(q, S, { t, seed: e.near ? 8 : 9, lick: 9 + 5 * st, cut: die * 0.6 });
  if (e.near && die < 0.1) { const b = { x: c.x, y: c.y + ry * lerp(-0.6, 1, st) }; tmBones(q, [h, { x: (h.x + b.x) / 2, y: (h.y + b.y) / 2 + 5 * st }, b], {}); }
};
FX_KINDS.tmHoopB = FX_KINDS.tmHoop;
// His breath: one stream from his mouth to the one it is for, thick and rolling, its white heart swelling with each pulse; it
// spreads over them and round them, and lets go of his mouth last. e.P: when the pulses land
FX_KINDS.dkJet = (q, e, u, dt, t) => {
  // (it starts between his teeth, wherever his head is now, sets out the way his mouth points, and bends to them)
  const M1 = tmPt(e.d, 'mouth'), M0 = tmPt(e.d, 'throat'), C = e.to(); if (!C) return; const ml = Math.hypot(M1.x - M0.x, M1.y - M0.y) || 1, M = { x: lerp(M0.x, M1.x, 0.6), y: lerp(M0.y, M1.y, 0.6) }, far = Math.hypot(C.x - M.x, C.y - M.y) * 0.4, Q = { x: M.x + (M1.x - M0.x) / ml * far, y: M.y + (M1.y - M0.y) / ml * far };
  const path = f => ({ x: (1 - f) * (1 - f) * M.x + 2 * f * (1 - f) * Q.x + f * f * C.x, y: (1 - f) * (1 - f) * M.y + 2 * f * (1 - f) * Q.y + f * f * C.y });
  const T = e.t0 + dt, head = clamp(dt / (e.H || 0.14), 0, 1), cut = clamp((dt - e.T1) / 0.22, 0, 1), S = [], N = [], R = e.r || 13, dx = C.x - M.x, dy = C.y - M.y, n = Math.max(8, Math.round(Math.abs(dx) / 7));
  let pl = 0; for (const L of e.P) pl = Math.max(pl, 1 - clamp(Math.abs(T - L) / 0.13, 0, 1));
  for (let i = 0; i <= n; i++) {
    const f = i / n; if (f > head || f < cut) continue; const g = Math.max(0, 1 - Math.abs(f - ((T * 3.6) % 1)) * 5);
    const z = path(f); (z.x - M.x) * Math.sign(dx) < 26 && f < 0.5 ? N.push([z.x, z.y, lerp(3, R, f) * (0.9 + 0.2 * bzNoise(f * 7 - t * 9, 2, e.seed)), 1.5]) : 0;
    S.push([z.x, z.y + Math.sin(f * 7 - t * 22) * 3 * f, lerp(3, R, Math.pow(f, 0.8)) * (0.86 + 0.3 * bzNoise(f * 7 - t * 9, 2, e.seed)) + 2.4 * g, 1.5 - 0.5 * f + 0.15 * g]);
  }
  if (head >= 1 && cut < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 3, r = (R + 5 * pl) * (0.8 + 0.4 * bzNoise(i, t * 5, e.seed)); S.push([C.x + Math.cos(a) * r + Math.sign(dx) * 5, C.y + Math.sin(a) * r * 0.95, R * 0.55 * (1 - cut * 0.5), 1.02 + 0.3 * pl - cut * 0.4]); }
  // (by his teeth it is a tight jet: it only starts to lick upward once it is clear of his nose)
  const clear = S.filter(b => (b[0] - M.x) * Math.sign(dx) > 16 || b[2] > 8);
  if (N.length) bzBlaze(q, N, { t, seed: e.seed, lick: 2.5, wind: -Math.sign(dx) * 0.6, cut: cut * 0.6 });
  if (clear.length) bzBlaze(q, clear, { t, seed: e.seed, lick: 11, wind: -Math.sign(dx) * 0.6, cut: cut * 0.6 });
};
// where his tail comes down: the ground split in a star, the splits lit from under, going dark
FX_KINDS.dkSplit = (q, e, u, dt) => {
  const go = easeOut(clamp(dt / 0.12, 0, 1)), cool = clamp(dt / e.life, 0, 1);
  for (let i = 0; i < 9; i++) {
    const z = j => hash2(i, j, e.seed), len = e.r * (0.6 + 0.7 * z(2)) * go; let a = i / 9 * TAU + (z(1) - 0.5) * 0.5, x = e.x, y = e.y;
    for (let s = 0; s < len; s++) {
      if (s % 7 < 1) a += (hash2(i, s, e.seed) - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a) * 0.42;
      const w = s < len * 0.3 ? 3 : s < len * 0.65 ? 2 : 1, h = 1 - s / len - cool * 1.25; bzPx(q, x - 1, y, w + 1, 2, '#0a0606', 1 - cool * cool);
      if (h > 0) bzPx(q, x, y, w > 1 ? 2 : 1, 1, h > 0.7 ? '#ffd070' : h > 0.4 ? '#ff7a20' : '#a0300c');
    }
  }
};
// and the ring it sends out: slabs of the road thrown up in turn and dropping back. e.K: [seconds, how far]
FX_KINDS.dkWave = (q, e, u, dt) => {
  const R = s => { for (let i = 1; i < e.K.length; i++) if (s <= e.K[i][0] || i === e.K.length - 1) { const a = e.K[i - 1], b = e.K[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); } return 0; };
  const r0 = R(dt), die = clamp((dt - e.life + 0.4) / 0.4, 0, 1);
  for (let j = 0; j < 3; j++) {
    const r = r0 - j * 8; if (r < 8) continue; const up = [1, 0.5, 0.18][j], n = Math.max(9, Math.round(r * 5 / 13));
    for (let i = 0; i < n; i++) {
      const a = (i + j * 0.5 + 0.3 * hash2(i, 2, e.seed)) / n * TAU, z = hash2(i, j, e.seed), x = Math.round(e.x + Math.cos(a) * r), y = Math.round(e.y + Math.sin(a) * r * 0.5), h = (3 + 8 * z) * up * (1 - die), w = Math.round(8 + 8 * hash2(i, 7, e.seed)), sl = (hash2(i, 11, e.seed) - 0.5) * 1.1; if (z < die) continue;
      for (let c = 0; c < w; c++) {          // one broken slab, tipped up by the wave going under it
        const top = Math.round(h + sl * (c - w / 2) * up); if (top < 1) continue; const X = x - (w >> 1) + c, cr = hash2(c >> 1, i, e.seed + 5);
        bzPx(q, X, y - top, 1, top + 1, cr < 0.16 ? TM_EARTH[0] : c > w * 0.7 ? TM_EARTH[0] : TM_EARTH[1]); bzPx(q, X, y - top, 1, 1, TM_EARTH[3]); if (top > 2) bzPx(q, X, y - top + 1, 1, 1, TM_EARTH[2]);
        if (j === 0 && cr > 0.3) bzPx(q, X, y + 1, 1, 1, cr > 0.7 ? '#ff9a38' : '#c8480c', 1 - die);
      }
    }
  }
};
// a soft body of smoke or ash round (cx, cy): balls [[x, y, r]] run together, pick() gives each pixel its tone (an index of T,
// or -1), drawn a run at a time. (vx, vy): which way its inside rolls
function tmField(q, cx, cy, S, dt, seed, pick, T, vx = 0, vy = 0, al = 1) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, r] of S) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
  x0 = Math.floor(x0); y0 = Math.floor(y0); const w = Math.ceil(x1) - x0 + 1, h = Math.ceil(y1) - y0 + 1, F = new Float32Array(w * h), N = new Float64Array(w), M = new Float64Array(w), sx = Math.round(vx * dt), CX = Math.round(cx), CY = Math.round(cy);
  for (const [bx, by, r] of S) if (r > 0) for (let y = Math.max(0, Math.floor(by - r) - y0); y < h && y + y0 <= by + r; y++) for (let x = Math.max(0, Math.floor(bx - r) - x0); x < w && x + x0 <= bx + r; x++) { const X = x + x0 - bx, Y = y + y0 - by, d2 = (X * X + Y * Y) / (r * r); if (d2 < 1) F[y * w + x] += 1 - Math.sqrt(d2); }
  q.globalAlpha = al;
  for (let y = 0; y < h; y++) {
    const Y = y + y0; bzNoiseRow(N, x0 + sx, w, 7.5, (Y + vy * dt) / 7.5, seed); bzNoiseRow(M, x0 + sx * 2, w, 2.5, (Y + vy * 2 * dt) / 2.5, seed + 9);
    let run = 0, c0 = -1; for (let x = 0; x <= w; x++) { const m = x < w ? F[y * w + x] : 0, c = m > 0 ? pick(x + x0, Y, m, N[x], M[x]) : -1; if (c !== c0) { if (c0 >= 0) { q.fillStyle = T[c0]; q.fillRect(CX + x0 + run, CY + Y, x - run, 1); } run = x; c0 = c; } }
  }
  q.globalAlpha = 1;
}
// a beat of his wings: edges of wind, hot ash carried in them, opening out as they go
FX_KINDS.dkGust = (q, e, u, dt) => {
  const k = dt / e.D, dx = e.x1 - e.x, dy = e.y1 - e.y, an = Math.atan2(dy, dx), cs = Math.cos(an), sn = Math.sin(an), put = (x, y, f, s, c, al) => bzPx(q, x + cs * f - sn * s, y + sn * f + cs * s, 1, 1, c, al);
  const f0 = Math.min(1.3, k), old = clamp((k - 1) / 1.2, 0, 1), R = lerp(18, 52, Math.min(1, k)), cx = e.x + dx * f0, cy = e.y + dy * f0, S = [], T = ['#f4d8b4', '#b48c70', '#7a5c4c', '#4e3a34', '#30231f'];
  for (let i = -5; i <= 5; i++) { const s = i / 5, b = 1 - s * s; S.push([R * 0.5 * b, s * R, lerp(4, 9, b)], [R * 0.5 * b - 10, s * R * 0.85, 9 * b + 3], [R * 0.4 * b - 24, s * R * 0.65, 11 * b + 2]); }
  const C = S.map(b => [cs * b[0] - sn * b[1], sn * b[0] + cs * b[1], b[2]]);
  tmField(q, cx, cy, C, dt, e.seed, (X, Y, m, n, n2) => {
    const x = cs * X + sn * Y, y = cs * Y - sn * X, h = m * 0.8 + n * 0.8 + n2 * 0.3 - 0.75 - old * 1.2 + x * 0.006; if (h <= 0) return -1;
    const s = y / R, edge = R * 0.5 * (1 - s * s) + 5 - x, l = clamp(edge / 34, 0, 1) + (n - 0.5) * 0.7 + (n2 - 0.5) * 0.25 + s * 0.15; return l < -0.06 ? 0 : l < 0.14 ? 1 : l < 0.4 ? 2 : l < 0.7 ? 3 : 4;
  }, T, sn * 90, -cs * 90);
  for (let i = 0; i < 12; i++) {          // the wind itself: long lines drawn out behind the edge
    const z = n => hash2(i, n, e.seed), f = k * (0.85 + 0.35 * z(1)) - 0.15 * z(2), past = clamp((f - 0.9) / 0.6, 0, 1); if (f < 0 || past >= 1) continue; const L = 16 + 26 * z(3), s0 = (i / 11 - 0.5) * 84 * Math.min(1, 0.4 + f);
    for (let l = 0; l < L; l++) if (l / L > past) put(e.x + dx * f, e.y + dy * f, -l, s0 + Math.sin(l * 0.12 + i) * 2.5, l < L * 0.3 ? '#ffe4c4' : '#a8846a', (1 - l / L) * 0.9);
  }
};
// his jaws shut on them: two rows of teeth of light, closing
FX_KINDS.dkJaws = (q, e, u, dt) => {
  const k = clamp(dt / 0.07, 0, 1), o = clamp((dt - 0.07) / (e.life - 0.07), 0, 1), gap = lerp(24, 0, easeIn(k)) + 3 * o, C = o < 0.25 ? '#ffffff' : o < 0.55 ? '#ffc860' : '#dc4c14';
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const x = e.x + e.dir * (i * 7 - 17), l = [7, 13, 10, 9, 8, 5][i] * (1 - o * 0.8), y0 = e.y + s * (gap + l * 0.5 + 1 - Math.abs(i - 2.5));
    for (let j = 0; j < l; j++) { const w = Math.max(1, Math.round((1 - j / l) * 4.5)); bzPx(q, x - w / 2 + (s > 0 ? 3 : 0), y0 + s * (l / 2 - (l - j)), w, 1, j < 2 ? '#ffa030' : C); }
  }
};
// slag: a fat drop of it, turning over, dripping fire
const dkLob = (e, s) => ({ x: lerp(e.x0, e.x1, s), y: lerp(e.y0, e.y1, s) - e.h * 4 * s * (1 - s) });
FX_KINDS.dkSlag = (q, e, u, dt, t) => {
  if (e.d && (dt < 0.04 || !e.out)) { e.out = true; const m = tmPt(e.d, 'mouth'); e.x0 = m.x; e.y0 = m.y; }          // (out of his mouth where it is as it leaves, not where his head was on the way)
  const s = clamp(dt / e.D, 0, 1), P = dkLob(e, s), S = [];
  for (let j = 0; j < 20; j++) { const g = s - j * 0.018; if (g < 0) break; const Q = dkLob(e, g); S.push([Q.x + Math.sin(j * 1.7) * j * 0.12, Q.y + j * 0.25, 8.5 * (1 - j / 23) * Math.min(1, 0.45 + dt / 0.09), 1.25 - j * 0.05]); }
  bzBlaze(q, S, { t, seed: e.seed, lick: 8 }); bzCoal(q, P.x, P.y, 6.4 * Math.min(1, 0.45 + dt / 0.09), 0.02, -dt * 11, 3); bzCoal(q, P.x + Math.cos(dt * 11) * 5, P.y + Math.sin(dt * 11) * 4, 3.4, 0.15, dt * 9, 8);
};
// he comes down out of the sky: the fire he brings with him, streaming up off his back
FX_KINDS.dkFall = (q, e, u, dt, t) => {
  const v = e.d, up = Math.max(0, -(v.lift || 0)); if (up < 6) return; const S = [], k = clamp(dt / 0.2, 0, 1);
  // (a bow of white heat under his chest and jaws, and the fire torn off him going up and away the way he came)
  const H = e.H || (e.H = []); H.push({ x: v.x, y: v.y + v.lift }); if (H.length > 2 && H[H.length - 1].y < H[H.length - 2].y) H.length = 1;
  const P = H[H.length - 1], O = H[Math.max(0, H.length - 12)]; let dx = P.x - O.x, dy = P.y - O.y; const L = Math.hypot(dx, dy) || 1; dx = L < 2 ? -0.35 : dx / L; dy = L < 2 ? 0.94 : dy / L;
  const cx = v.x - 12, cy = v.y + v.lift - 30;
  if (e.front) for (let i = -5; i <= 5; i++) { const a = i / 5 * 1.25, c = Math.cos(a), s = Math.sin(a); S.push([cx + (dx * c - dy * s) * 44, cy + (dy * c + dx * s) * 34, 9 - Math.abs(i) * 0.9, 1.35 - Math.abs(i) * 0.08]); }
  else for (let i = 0; i < 15; i++) for (const b of [-1, 0, 1]) S.push([cx - dx * i * 8 * k + b * (26 - i * 1.6) + Math.sin(i * 0.9 - t * 18 + b) * 3, cy - dy * (i * (b ? 8 : 11) * k - (b ? 12 : 20)), (22 - i * 1.1) * (0.85 + 0.3 * bzNoise(i, t * 6, 3 + b)), 1.0 - i * 0.035]);
  bzBlaze(q, S, { t, seed: e.front ? 14 : 13, lick: e.front ? 10 : 18 });
};
FX_KINDS.dkUnder = (q, e, u, dt) => { const k = clamp(dt / e.life, 0, 1); bzShade(q, e.x, e.y, 10 + 34 * k, 0.25 + 0.5 * k); };
// and what it does to the road: fire thrown up round him in one broad crown
FX_KINDS.dkBurst = (q, e, u, dt, t) => {
  // (its foot is a ring on the ground: tongues of unlike heights, leaning out, the far ones behind him)
  const k = clamp(dt / e.life, 0, 1), go = easeOut(clamp(dt / 0.16, 0, 1)), S = [], n = 17, up = Math.sin(Math.min(1, 0.22 + k * 1.1) * Math.PI);
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5 * hash2(i, 1, e.seed)) / n * TAU, c = Math.cos(a), w = hash2(i, 2, e.seed), r = e.r * (0.3 + 0.7 * go) * (0.82 + 0.3 * hash2(i, 3, e.seed)), x = e.x + c * r, y = e.y + Math.sin(a) * r * 0.3; if (Math.sin(a) < 0 !== !!e.far) continue;
    const h = e.h * (0.3 + 0.9 * w * w + 0.25 * bzNoise(t * 5, i, e.seed)) * up, lean = c * h * 0.42, live = clamp(1.25 - k * (1.15 + 0.5 * (1 - w)), 0, 1); if (live <= 0) continue;
    for (let j = 0; j <= 6; j++) { const g = j / 6; S.push([x + lean * g * g + Math.sin(t * 13 + i + j) * 2 * g, y - h * g, lerp(15, 4, g) * (0.45 + 0.55 * live), (1.25 - g * 0.45) * (0.55 + 0.45 * live)]); }
  }
  bzBlaze(q, S, { t, seed: e.seed, lick: 20, cut: k * k * 0.7 });
};
// smoke let go of slowly: one soft body, rising and coming apart
FX_KINDS.dkSmoke = (q, e, u, dt) => {
  const k = clamp(dt / e.life, 0, 1), R = e.r * (0.5 + 0.8 * easeOut(k)), cy = e.y - e.up * easeOut(k), T = ['#6e6068', '#4c424a', '#332b34', '#211b24'];
  const S = []; for (let i = 0; i < 6; i++) S.push([Math.sin(i * 2.4 + e.seed) * R * 0.4, (i / 5 - 0.6) * R * 1.4, R * (0.75 - 0.05 * i)]);
  tmField(q, e.x, cy, S, dt, e.seed, (x, y, m, n, n2) => { const h = m + (n - 0.5) * 1.3 + (n2 - 0.5) * 0.4 - k * 1.5 - 0.1; return h <= 0 ? -1 : clamp(Math.floor((1 - n) * 3 + y / R * 0.8 + n2 * 0.6), 0, 3); }, T, 0, 26, 0.75);
};
// the ground's dust kicked out flat to both sides as he leaves it: low, quick at first, thin in the middle, gone by the end
FX_KINDS.dkKick = (q, e, u, dt) => {
  const k = clamp(dt / e.life, 0, 1), go = 1 - Math.pow(1 - k, 3), W = e.w * go, T = ['#c49a78', '#94694f', '#6b4838', '#4a3028'], S = [];
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const f = 0.35 + i * 0.16, r = (9 - i * 0.9) * (0.5 + 0.8 * go); S.push([s * W * f, -r * 0.45 - Math.sin(f * 3) * 5 * go, r]); }
  tmField(q, e.x, e.y, S, dt, e.seed, (x, y, m, n, n2) => { const h = m + (n - 0.5) * 1.1 + (n2 - 0.5) * 0.5 - k * 1.5 - 0.06; return h <= 0 ? -1 : clamp(Math.floor((y + 16) / 7 + (n - 0.5) * 2 + n2 * 0.7), 0, 3); }, T, 0, 14, 0.8);
};
// links of it flying when the chain goes
FX_KINDS.tmShards = (q, e, u, dt) => {
  for (let i = 0; i < 13; i++) {
    const z = j => hash2(i, j, 41), vx = (z(1) - 0.5) * 210, up = 60 + 130 * z(2), g = 420, fy = e.fy + (z(3) - 0.5) * 16, t1 = (up + Math.sqrt(up * up + 2 * g * Math.max(1, fy - e.y))) / g, s = Math.min(dt, t1); if (dt > e.life - z(4) * 0.5) continue;
    const x = e.x + vx * s + (dt > t1 ? vx * 0.12 * (1 - Math.exp(-(dt - t1) * 6)) : 0), y = e.y - up * s + g * s * s / 2, a = dt < t1 ? Math.floor(dt * 18 + i) % 2 : i % 2;
    const w = a ? 9 : 6, h = a ? 6 : 9; bzPx(q, x - w / 2, y - h / 2, w, h, TM_IRON[0]); bzPx(q, x - w / 2 + 1, y - h / 2 + 1, w - 2, h - 2, TM_IRON[2]); bzPx(q, x - w / 2 + 1, y - h / 2 + 1, w - 2, 1, TM_IRON[3]); bzPx(q, x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4, '#1a0d0a'); for (const c of [0, 1]) for (const d of [0, 1]) bzPx(q, x - w / 2 + c * (w - 1), y - h / 2 + d * (h - 1), 1, 1, '#5a2a1a');
  }
};
FX_KINDS.dkFallB = FX_KINDS.dkFall; FX_KINDS.dkBurstB = FX_KINDS.dkBurst;
for (const k of ['tmHoopB', 'dkFallB', 'dkBurstB', 'dkSplit', 'dkWave', 'dkUnder', 'dkKick']) FX_FLOOR.add(k);

// ================================================================ his moves
function tmKit(V, a, t, dir) {
  const sd = k => Math.floor(a.t0 * 37 + k * 17) & 127;
  return { sd, live: i => !(a.done && i >= a.bi), play: (n, T, o) => Sfx.play(n, T - t, o),
    light: (x, y, r, t0, life, al = 0.4) => V.lights.push({ x, y, r, col: [255, 140, 60], a: al, t0, life }), shake: (t0, amp, len = 0.14, o) => { V.shake = Object.assign({ t0, amp, dir, len }, o); },
    scat: (x, y, fy, n, sp, t0, o) => Fx.kind('bzScatter', Object.assign({ x, y, fy, n, sp, dir, t0, life: 1.6, seed: sd(n + x) }, o)),
    blast: (x, y, R, t0, o) => Fx.kind('a2Blast', Object.assign({ floor: true, x, y, R, n: 8, t0, life: 0.7, seed: sd(1) % 3 + 1, T: TM_SMOKE, hot: 0.6 }, o)),
    sparks: (c, t0, n, o) => Fx.sparks(Object.assign({ x: c.x, y: c.y, dx: dir, dy: -0.3, n, speed: 160, t0, tones: BZ_HOT }, o)),
    thud: (x, y, t0) => { Fx.dust({ x, y, dir: 1, n: 5, t0 }); Fx.dust({ x, y, dir: -1, n: 5, t0 }); } };
}
// her order, at the very start of his move
function tmOrder(V, a, t, due, K) {
  const T = tmVis('tamer'), D = V.of(a.actor), T0 = a.t0, o = a.move.order; if (!T || !D || o == null) return;
  if (typeof o === 'number') for (let i = 0; i < o; i++) tmCrackAt(T, T0 + TM_CRACK[i], i, (k, T) => due(k + i, T), (n, T, p) => K.play(n, T, p));
  else if (o === 'whistle') { if (due('wh', T0 + 0.24)) { const m = tmPt(D, 'mouth'); K.play('tmWhistle', T0 + 0.24); Fx.kind('tmWhistle', { x: T.x - 8, y: T.y - 46, x1: m.x + 20, y1: m.y, t0: T0 + 0.26, life: 0.95 }); } }
  else if (o === 'ride') { if (due('ck', T0 + 0.1)) K.play('tmHup', T0 + 0.1); if (due('jp', T0 + 0.78)) { K.play('tmStep', T0 + 0.78); Fx.dust({ x: D.u.x + 34, y: D.u.y - 8, dir: 1, n: 5, t0: T0 + 0.78 }); } }
  if (due('hk', T0 + 0.35)) K.play('dkHuff', T0 + 0.35);
}
const tmLashTo = (b, o) => { const T = tmVis('tamer'); if (T) tmThrow(T, Object.assign({ from: () => tmPt(T, 'hand'), to: () => tmTo(b), side: 1 }, o)); };
// one crack of it in the air over his back, at C: the whip thrown out at nothing, and the star where the end goes off
function tmCrackAt(T, C, i, due, play) {
  const at = () => ({ x: T.x - 50 - i * 9, y: T.y - 84 - i * 8, fy: T.y });
  if (due('cs', C - 0.13)) { tmThrow(T, { from: () => tmPt(T, 'hand'), to: at, side: i % 2 ? -1 : 1, D: 0.13, t0: C - 0.13, life: 0.3 }); play('tmSwish', C - 0.13); }
  if (due('ck', C)) { const h = at(); play('tmCrack', C, { i }); Fx.kind('tmPop', { x: h.x, y: h.y, r: 17, t0: C, life: 0.3, turn: i * 0.5, sd: i }); View.lights.push({ x: h.x, y: h.y, r: 60, col: [255, 200, 130], a: 0.45, t0: C, life: 0.22 }); }
}

const DK_ACT = {
  dkSnap({ a, av, K, due, dir, B }) {
    const L = B[0].L, c = tmTo(B[0]), T0 = a.t0;
    if (due('go', T0 + 0.9)) { K.play('dkGrunt', T0 + 0.9); K.thud(av.u.x + 20, av.u.y, T0 + 0.9); }
    if (c && K.live(0) && due('bi', L - 0.06)) { K.play('dkBite', L); Fx.kind('dkJaws', { x: c.x, y: c.y, dir, t0: L - 0.06, life: 0.3 }); K.light(c.x, c.y, 60, L, 0.25); K.shake(L, 2.2); K.sparks(c, L, 10); }
    if (due('ha', L + 0.34)) { const q = tmPt(av, 'collar'); K.play('tmTaut', L + 0.34); K.shake(L + 0.36, 1.8, 0.16); K.sparks(q, L + 0.34, 9, { dx: 1, dy: -0.5, tones: ['#ffffff', '#ffe9c0', '#ffa030'] }); }
    if (due('dr', L + 0.5)) { K.play('dkDrag', L + 0.5); for (const d of [0, 0.15, 0.3]) Fx.dust({ x: av.x - 10 + d * 90, y: av.y, dir: -1, n: 5, t0: L + 0.5 + d }); }
  },
  dkBreath({ a, av, K, due, dir, B }) {
    const T0 = a.t0, s = B[0].L - 0.13, e = B[B.length - 1].L + 0.16, q = tmPt(av, 'mouth');
    if (due('in', T0 + 0.85)) K.play('dkDraw', T0 + 0.85, { dur: 0.75 });
    if (due('jet', s)) { K.play('dkRoarFire', s, { dur: e - s }); Fx.kind('dkJet', { d: av, to: () => tmTo(B[0]), P: B.map(b => b.L), t0: s, T1: e - s, life: e - s + 0.35, r: 14, seed: K.sd(2) }); K.light(q.x - 60, q.y, 150, s, e - s + 0.5, 0.5); K.shake(s, 1, e - s); }
    B.forEach((b, i) => {
      const c = tmTo(b); if (!c || !K.live(i) || !due('p' + i, b.L)) return;
      K.play('dkPulse', b.L, { i }); K.shake(b.L, 1.1 + i * 0.35, 0.16); K.sparks(c, b.L, 8); K.light(c.x, c.y, 70 + 10 * i, b.L, 0.25, 0.35);
      if (i === B.length - 1) { K.blast(c.x, c.fy, 26, b.L, { sq: 0.5 }); Fx.kind('bzSkirt', { x: c.x, y: c.fy + 2, w: 18, t0: b.L, life: 0.6, seed: K.sd(5) }); }
    });
    if (due('sm', e + 0.35)) { K.play('dkHuff', e + 0.35); Fx.kind('dkSmoke', { x: q.x - 4, y: q.y - 4, r: 13, up: 22, t0: e + 0.35, life: 1.1, seed: 2 }); }
  },
  dkHammer({ a, av, K, due, B }) {
    const L = B[0].L, c = tmTo(B[0]), T0 = a.t0;
    if (due('tu', T0 + 1.4)) { K.play('dkTurn', T0 + 1.4); Fx.dust({ x: av.x, y: av.y, dir: 1, n: 6, t0: T0 + 1.45 }); }
    if (due('up', T0 + 1.75)) K.play('dkCreak', T0 + 1.75);
    if (due('sw', L - 0.12)) K.play('dkWhoosh', L - 0.12);
    if (c && K.live(0) && due('hi', L)) {
      K.play('dkSlam', L); K.shake(L, 5, 0.4, { down: true, dir: 0 }); Fx.kind('dkSplit', { x: c.x, y: c.fy + 1, r: 42, t0: L, life: 2.4, seed: K.sd(3) }); K.blast(c.x, c.fy + 1, 38, L, { sq: 0.5, n: 12, hot: 0.2 }); K.light(c.x, c.fy - 10, 110, L, 0.5, 0.45);
      const W = [[0, 6]];
      for (const b of B.slice(1)) { const q = tmTo(b), r = q ? Math.hypot(q.x - c.x, (q.fy - c.fy) * 2) : 0; if (r > W[W.length - 1][1] + 3) W.push([b.L - L, r]); }
      if (W.length < 2) W.push([0.45, 80]); const z = W[W.length - 1]; W.push([z[0] + 0.5, z[1] + 60]);
      Fx.kind('dkWave', { x: c.x, y: c.fy + 2, K: W, t0: L + 0.02, life: z[0] + 0.5, seed: K.sd(4) });
    }
    B.slice(1).forEach((b, i) => { const q = tmTo(b); if (q && K.live(i + 1) && due('r' + i, b.L)) { K.play('dkRing', b.L, { i }); K.thud(q.x, q.fy, b.L); K.blast(q.x, q.fy + 1, 18, b.L, { sq: 0.6, hot: 0 }); K.shake(b.L, 1.4); } });
  },
  dkSlam({ a, av, K, due, dir, B }) {
    if (due('re', a.t0 + 1.3)) K.play('dkCreak', a.t0 + 1.3);
    B.forEach((b, i) => {
      const L = b.L, c = tmTo(b); if (!c) return;
      if (due('be' + i, L - 0.15)) { const q = tmPt(av, 'chest'); K.play('dkBeat', L - 0.15, { i }); Fx.kind('dkGust', { x: q.x - 22, y: q.y - 8, x1: c.x, y1: c.y, D: 0.15, t0: L - 0.15, life: 0.34, seed: K.sd(i + 3) }); K.thud(av.x, av.y, L - 0.12); }
      if (K.live(i) && due('la' + i, L)) { K.play('dkGustHit', L, { i }); K.blast(c.x - dir * 4, c.y + 8, 26, L, { n: 9, a0: dir < 0 ? -240 : -60, a1: dir < 0 ? -120 : 60, hot: 0.15 }); K.thud(c.x, c.fy, L); K.shake(L, 1.6 + i * 0.4, 0.18); }
    });
    const E = B[B.length - 1].L + 0.42; if (due('dn', E)) { K.play('dkStep', E); K.thud(av.x - 24, av.y, E); K.shake(E, 1.8); }
  },
  dkHoop({ a, av, K, due, dir, B }) {
    const L = B[0].L, c = tmTo(B[0]), T = tmVis('tamer'), H = tmHoopAt(a), T0 = a.t0;
    if (T && due('ri', T0 + 0.8)) { const o = { v: T, x: H.x, y: H.y - 92, up: T0 + 1.42, end: L - 0.12, t0: T0 + 0.8, life: L - T0 - 0.8 + 0.3 }; Fx.kind('tmHoopB', Object.assign({}, o)); Fx.kind('tmHoop', Object.assign({ near: true }, o)); K.play('tmWhirl', T0 + 0.8, { dur: 0.7 }); }
    if (due('st', T0 + 1.6)) { K.play('tmRing', T0 + 1.6); K.light(H.x, H.y - 70, 90, T0 + 1.5, 0.9, 0.4); }
    if (due('ru', T0 + 1.5)) { K.play('dkGrunt', T0 + 1.5); K.thud(av.u.x + 14, av.u.y, T0 + 1.52); }
    if (due('th', L - 0.28)) { K.play('dkThrough', L - 0.28); K.light(H.x, H.y - 88, 120, L - 0.28, 0.4, 0.5); K.sparks({ x: H.x, y: H.y - 88 }, L - 0.28, 16, { dy: -0.1, speed: 190 }); }
    if (c && K.live(0) && due('la', L)) { K.play('dkSlam', L, { soft: true }); Fx.kind('bzCrown', { x: c.x, y: c.fy, r: 34, t0: L, life: 0.6, seed: K.sd(3) }); K.blast(c.x, c.fy + 1, 34, L, { sq: 0.55, n: 11, hot: 0.9 }); Fx.kind('dkSplit', { x: c.x, y: c.fy + 1, r: 20, t0: L, life: 1.6, seed: 5 }); K.light(c.x, c.y, 110, L, 0.45, 0.55); K.shake(L, 3.6, 0.3); K.scat(c.x, c.y, c.fy + 2, 7, 95, L, { dir: 0 }); }
  },
  dkBurn({ a, av, K, due, dir, B }) {
    const E = B[B.length - 1], c1 = tmTo(E), T0 = a.t0, U = E.L - 1.68;
    if (due('ro', T0 + 1.39)) { const q = tmPt(av, 'mouth'); K.play('dkRoar', T0 + 1.34); K.shake(T0 + 1.36, 2, 0.5); Fx.kind('bzBelch', { x: q.x, y: q.y, reach: 40, fall: -34, r: 11, len: 0.3, dir, t0: T0 + 1.39, life: 0.4, seed: 3 }); K.light(q.x, q.y, 120, T0 + 1.36, 0.5, 0.5); }
    B.forEach((b, i) => {
      const c = tmTo(b), L = b.L; if (!c) return;
      if (b.def.riderLash) {
        if (due('ls' + i, L - 0.15)) { tmLashTo(b, { D: 0.15, t0: L - 0.15, life: 0.4, side: i % 4 ? -1 : 1 }); K.play('tmSwish', L - 0.15); }
        if (K.live(i) && due('lh' + i, L)) { K.play('tmLashHit', L, { i }); Fx.kind('tmPop', { x: c.x, y: c.y - 4, r: 14, t0: L, life: 0.26, sd: i }); K.shake(L, 1.2); }
      }
      if (b.def.riderFire) {
        if (due('fi' + i, L - 0.1)) { Fx.kind('dkJet', { d: av, to: () => tmTo(b), P: [L], H: 0.1, t0: L - 0.1, T1: 0.26, life: 0.55, r: 15, seed: K.sd(i) }); K.play('bzBelch', L - 0.1); K.light(c.x, c.y, 120, L - 0.05, 0.45, 0.55); }
        if (K.live(i) && due('fh' + i, L)) { K.play('dkPulse', L, { i: 1 }); Fx.kind('bzSkirt', { x: c.x, y: c.fy + 2, w: 19, t0: L, life: 0.8, seed: K.sd(i + 4) }); K.shake(L, 1.8, 0.18); K.sparks(c, L, 9); }
      }
    });
    if (due('lp', U)) { K.play('dkBeat', U, { i: 2 }); K.play('dkGrunt', U); K.thud(av.x, av.y, U); Fx.kind('dkKick', { x: av.x, y: av.y + 2, w: 74, t0: U, life: 0.75, seed: 5 }); K.shake(U, 2.2, 0.2); }
    if (c1 && due('sh', E.L - 1)) { Fx.kind('dkUnder', { x: c1.x, y: c1.fy, t0: E.L - 1, life: 1 }); K.play('dkFall', E.L - 0.9); }
    if (due('fa', E.L - 0.5)) { Fx.kind('dkFallB', { d: av, t0: E.L - 0.5, life: 0.5 }); Fx.kind('dkFall', { front: true, d: av, t0: E.L - 0.5, life: 0.5 }); }
    if (c1 && K.live(B.length - 1) && due('la', E.L)) {
      K.play('dkSlam', E.L); K.play('bzGoUp', E.L); K.play('dkRoarFire', E.L, { dur: 0.5 }); K.shake(E.L, 7, 0.5, { down: true, dir: 0 });
      { const o = { x: c1.x + 8, y: c1.fy + 3, r: 74, h: 92, t0: E.L, life: 1.2, seed: K.sd(9) }; Fx.kind('dkBurst', Object.assign({}, o)); Fx.kind('dkBurstB', Object.assign({ far: true }, o)); } Fx.kind('dkSplit', { x: c1.x, y: c1.fy + 1, r: 58, t0: E.L, life: 3, seed: K.sd(7) }); Fx.kind('dkWave', { x: c1.x, y: c1.fy + 2, K: [[0, 8], [0.6, 120]], t0: E.L + 0.02, life: 0.62, seed: 4 });
      K.blast(c1.x, c1.fy + 1, 54, E.L, { sq: 0.5, n: 14, hot: 1 }); K.light(c1.x, c1.fy - 20, 200, E.L, 0.9, 0.7); K.scat(c1.x, c1.y, c1.fy + 2, 14, 150, E.L, { dir: 0, r: 2.8 });
    }
  },
  dkGrowl({ a, K, due }) { if (due('g', a.t0 + 0.6)) K.play('dkGrowl', a.t0 + 0.6); },
  dkRampage({ a, av, K, due, dir, B }) {
    const T0 = a.t0;
    for (const s of [0.45, 0.95]) if (due('p' + s, T0 + s)) { K.play('dkDrag', T0 + s); Fx.dust({ x: av.x - 14, y: av.y, dir: 1, n: 6, t0: T0 + s + 0.12 }); }
    if (due('go', T0 + 1.05)) { K.play('dkRoar', T0 + 1.05, { short: true }); K.thud(av.x + 18, av.y, T0 + 1.1); }
    B.forEach((b, i) => {
      const c = tmTo(b), L = b.L; if (!c || !K.live(i) || !due('h' + i, L)) return;
      K.play('dkHorn', L, { i }); Fx.burst({ x: c.x, y: c.y, r: 17, t0: L, tones: ['#ffffff', '#ffe9c0', '#d8a06a', '#9a6a48', '#5a3a2c', '#2a1a16'] }); Fx.slash({ x: c.x + 8, y: c.y + 4, a0: i % 2 ? 95 : -50, a1: i % 2 ? -50 : 95, dir, r: 30, w: 6, t0: L - 0.05, life: 0.24, tones: ['#ffffff', '#e2d6bc', '#74644e'] }); K.thud(c.x, c.fy, L); K.shake(L, 2.4 + i * 0.5, 0.2);
      K.blast(c.x + 4, c.fy, 24 + 5 * i, L, { sq: 0.85, n: 9, hot: 0.35, T: TM_EARTHS }); K.scat(c.x, c.y + 6, c.fy + 2, 4, 90, L, { r: 2.2, seed: K.sd(i) });
    });
  },
  dkSpit({ a, av, K, due, B }) {
    const L = B[0].L, R = L - 0.55, c = tmTo(B[0]), T0 = a.t0;
    for (const s of [0.35, 0.75]) if (due('k' + s, T0 + s)) K.play('dkHack', T0 + s);
    if (c && due('ou', R)) { const q = tmPt(av, 'mouth'); K.play('dkSpit', R); Fx.kind('dkSlag', { d: av, x0: q.x, y0: q.y, x1: c.x, y1: c.y + 8, h: 52, D: L - R, hit: L, t0: R, life: L - R, seed: K.sd(2) }); Fx.kind('bzLoadShade', { x0: q.x, x1: c.x, y: c.fy + 1, D: L - R, t0: R, life: L - R }); K.light(q.x, q.y, 60, R, 0.3); }
    if (c && K.live(0) && due('la', L)) { K.play('bzLand', L); K.play('dkSizzle', L + 0.05); Fx.kind('bzCrown', { x: c.x, y: c.fy, r: 32, t0: L, life: 0.65, seed: K.sd(3) }); K.blast(c.x, c.y + 6, 26, L, { hot: 1, n: 9 }); K.scat(c.x, c.y, c.fy + 2, 8, 80, L, { dir: 0, r: 2.8 }); K.light(c.x, c.y, 96, L, 0.4, 0.5); K.shake(L, 2.2, 0.2); }
  },
  dkThrash({ a, K, due, dir, B }) {
    if (due('sk', a.t0 + 0.3)) K.play('tmLinks', a.t0 + 0.3);
    B.forEach((b, i) => {
      const c = tmTo(b), L = b.L, dn = i === 2; if (!c) return;
      if (due('w' + i, L - 0.16)) { K.play('dkWhoosh', L - 0.16, { light: true }); K.play('tmLinks', L - 0.14); }
      if (!K.live(i) || !due('h' + i, L)) return;
      K.play('tmIronHit', L, { i }); Fx.slash({ x: c.x + 16, y: c.y + 6, a0: i === 1 ? 110 : -40, a1: i === 1 ? -50 : 100, dir, r: 38, w: 5, t0: L - 0.08, life: 0.24, tones: ['#ffffff', '#b8b8c8', '#4a4a56'] }); Fx.spray({ x: c.x, y: c.y, ang: dir < 0 ? 160 : 20, n: 14, speed: 230, t0: L, tones: ['#ffffff', '#ffe9c0', '#ffa030', '#8a3a1c'] }); Fx.kind('tmPop', { x: c.x, y: c.y, r: 11, t0: L, life: 0.2 }); K.shake(L, dn ? 2.8 : 1.7);
      if (dn) { K.thud(c.x, c.fy, L); K.blast(c.x, c.fy, 22, L, { sq: 0.55, hot: 0 }); }
    });
  },
};
ART.drake.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return; const K = tmKit(V, a, t, dir);
  tmOrder(V, a, t, due, K);
  if (DK_ACT[a.id] && (a.blows.length || a.id === 'dkGrowl')) DK_ACT[a.id]({ a, av, K, due, dir, t, B: a.blows });
};

// ================================================================ her moves
ART.tamer.actFx = function (V, a, t, due, dir) {
  const av = V.of(a.actor); if (!av) return; const id = a.id, T0 = a.t0, K = tmKit(V, a, t, dir), B = a.blows, D = tmVis('drake');
  const lash = (b, i, D0, o) => {
    const c = tmTo(b), L = b.L; if (!c) return; const fire = o && o.fire;
    if (due('sw' + i, L - D0)) { K.play(fire ? 'tmFireSwish' : 'tmSwish', L - D0); tmLashTo(b, Object.assign({ D: D0, t0: L - D0, life: Math.max(D0 + 0.3, B[i + 1] ? B[i + 1].L - L + 0.04 : 0), back: id === 'tmDance' && i === 3 ? 0.2 : 0.3, side: i % 2 ? -1 : 1, seed: K.sd(i) }, o)); }
    if (!K.live(i) || !due('hi' + i, L)) return;
    K.play('tmLashHit', L, { i }); Fx.kind('tmPop', { x: c.x, y: c.y - 2, r: 15, t0: L, life: 0.28, turn: i * 0.4, sd: i }); Fx.cut({ x: c.x, y: c.y, ang: i % 2 ? -32 : 28, len: 26, t0: L }); K.light(c.x, c.y, 52, L, 0.2, 0.35); K.shake(L, 1.3, 0.12);
    if (fire) { Fx.kind('bzRend', { x: c.x, y: c.y, an: (i % 2 ? 1 : -1) * 0.6, t0: L, life: 0.42, seed: K.sd(i + 2) }); Fx.kind('bzSkirt', { x: c.x, y: c.fy + 2, w: 16, t0: L + 0.03, life: 0.55, seed: K.sd(i + 5) }); K.light(c.x, c.y, 84, L, 0.35, 0.45); }
  };
  if (id === 'tmLash') { if (due('wi', T0 + 0.4)) K.play('tmLinks', T0 + 0.4, { bone: true }); B.forEach((b, i) => lash(b, i, i ? 0.12 : 0.22)); }
  if (id === 'tmFire') {
    if (D && !D.u.down && due('fe', T0 + 0.44)) { K.play('tmSwish', T0 + 0.44); Fx.kind('tmFeed', { v: av, d: D, t0: T0 + 0.44, life: 0.62 }); K.play('tmCatch', T0 + 0.66); const m = tmPt(D, 'mouth'); K.light(m.x, m.y, 80, T0 + 0.64, 0.6, 0.5); }
    if (due('li', T0 + 1.05)) K.play('tmFireSwish', T0 + 1.05);
    if (av.p && av.p.wl > 0.2 && (av.p.lit > 0.5 || (t > T0 + 1.02 && B[0] && t < B[0].L))) { const z = Math.floor(t * 30); if (a.tmLitN !== z) { a.tmLitN = z; const s = av.p.fl > 0.5 ? -1 : 1; Fx.kind('tmLitWhip', { S: tmLine(tmRig(av.p), av.p).map(k => [av.x + s * k.x, av.y + k.y]), t0: t, life: 0.05 }); } }
    B.forEach((b, i) => lash(b, i, 0.14, { fire: true }));
  }
  if (id === 'tmGoad' && B[0]) {
    const L = B[0].L, c = tmTo(B[0]); if (due('dr', T0 + 0.25)) K.play('tmDraw', T0 + 0.25); if (due('sw', L - 0.12)) K.play('tmSwish', L - 0.12);
    if (c && K.live(0) && due('hk', L)) { K.play('tmHook', L); K.sparks({ x: c.x + 4, y: c.y - 10 }, L, 7, { dx: 1, dy: -0.6, speed: 100, tones: ['#ffffff', '#ffe9c0', '#ffa030'] }); Fx.star({ x: c.x + 3, y: c.y - 12, t0: L, size: 6 }); K.shake(L, 1.3); }
    if (due('pt', L + 0.6)) K.play('tmHup', L + 0.6);
  }
  if (id === 'tmTreat') {
    if (due('re', T0 + 0.5)) K.play('bzPick', T0 + 0.5);
    if (D && a.feedTo && due('to', T0 + 0.97)) { const R = T0 + 0.97, C = T0 + BZ_CATCH, p = tmPt(av, 'hand'), m = tmPt(D, 'mouth'); K.play('bzToss', R); Fx.kind('bzLobbed', { x0: p.x, y0: p.y, x1: m.x, y1: m.y, to: () => tmPt(D, 'mouth'), h: 22, D: C - R, t0: R, life: C - R, dir: Math.sign(m.x - p.x) || 1, seed: 3 }); }
  }
  if (id === 'tmDance') {
    [0.3, 0.6].forEach((s, i) => { if (due('st' + i, T0 + s)) K.play('tmStep', T0 + s); });
    B.forEach((b, i) => lash(b, i, i === 4 ? 0.11 : 0.1, i === 4 ? { side: 1 } : null));
    if (B[4] && due('ld', B[4].L + 0.08)) { const L = B[4].L + 0.08; K.thud(av.x, av.y, L); K.shake(L, 2, 0.18); } if (B[4] && due('bo', B[4].L + 0.5)) K.play('tmHup', B[4].L + 0.5, { soft: true });
  }
};

// ---------------------------------------------------------------- Burn It All: the fall slow, the camera in on it
{
  const last = a => a && a.id === 'dkBurn' && a.blows[a.blows.length - 1];
  ART.drake.cineCam = function (V, a, t, c) {
    const B = last(a); if (!B || Settings.motion === 'reduced') return null; const tv = V.of(B.tgt || a.target); if (!tv) return null;
    const k = smooth(clamp((t - B.L + 0.9) / 0.5, 0, 1)) * (1 - smooth(clamp((t - B.L - 0.55) / 0.6, 0, 1))); if (k <= 0) return null;
    return { x: lerp(c.x, tv.x + 20, k), y: lerp(c.y, tv.u.y - 46, k), z: lerp(c.z, Math.max(c.z, 1.45), k) };
  };
  ART.drake.cineDark = function (V, a, t) { const B = last(a); return B ? 0.42 * smooth(clamp((t - B.L + 1.1) / 0.5, 0, 1)) * (1 - smooth(clamp((t - B.L) / 0.15, 0, 1))) : 0; };
  const r0 = View.rate0;
  View.rate0 = function (t) {
    const r = r0.call(this, t), B = last(this.F && this.F.act); if (!B || Settings.motion === 'reduced') return r;
    const s0 = B.L - 0.36, s1 = B.L + 0.04; if (t < s0 || t >= s1 + 0.12) return r;
    return r * (t < s0 + 0.08 ? lerp(1, 0.32, (t - s0) / 0.08) : t < s1 ? 0.32 : lerp(0.32, 1, (t - s1) / 0.12));
  };
}

// ================================================================ GRAND FINALE (2026-12-12, the user: "can we get a cool finishing
// move/special move?"): times in FN (tamer-moves.js). Where she is on the end of the chain is worked out from who each time round is for, so
// that the end of the whip goes through them as the blow lands. The whip is drawn here from start to finish: out flat behind her,
// on fire, with the ring of flame it leaves; then a column of his fire caught on it; then the dragon.
const fnOf = F => { const a = F && (F.act || F.lastAct); return a && a.id === 'dkFinale' && a.blows.length > 3 ? a : null; };
const fnDives = a => a.blows.filter(b => b.def.wyrm), fnGround = a => fnDives(a).slice(-1)[0] || a.blows[3], fnCrashL = a => a.blows[a.blows.length - 1].L - a.t0;          // (the dragon's bites, the one that takes it into the ground, and the crash)
const FN_RY = 0.36;                        // how flat the circle lies on the ground
// a smooth line through [[t, v]…], never turning back where the points don't
function fnLine(K, t) {
  const n = K.length; if (t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1];
  let i = 1; while (t > K[i][0]) i++;
  const d = j => (j < 1 || j >= n ? null : (K[j][1] - K[j - 1][1]) / (K[j][0] - K[j - 1][0])), m = j => { const a = d(j), b = d(j + 1); return a == null ? b * 0.5 : b == null ? a : a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[i][0] - K[i - 1][0], s = (t - K[i - 1][0]) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * K[i - 1][1] + (s3 - 2 * s2 + s) * h * m(i - 1) + (3 * s2 - 2 * s3) * K[i][1] + (s3 - s2) * h * m(i);
}
// the swing: an(s) which way the whip's end is (degrees: 0 behind him, 90 toward us, 180 at the party), out(s) how far
function fnSwing(a) {
  if (a.fnS) return a.fnS; const P = View.strikeAt(a), L = a.blows.slice(0, 3), A = [[FN.swing, 0]], O = [[FN.swing, 110]];
  L.forEach((b, i) => {
    const h = b.tgt || a.target, dx = h.x - P.x, dy = (h.y - P.y) / FN_RY; let an = Math.atan2(dy, dx) / D2R; if (an < 0) an += 360; const s = b.L - a.t0;
    A.push([s, an + 360 * i]); O.push([s - 0.12, Math.hypot(dx, dy)], [s + 0.1, Math.hypot(dx, dy)], [s + 0.38, 150]);
  });
  const E = A[3]; A.push([FN.rel + 0.1, E[1] + 168]); return (a.fnS = { P, an: s => fnLine(A, s), out: s => fnLine(O, s), end: E[1] + 168 });
}
const FN_LEAD = 0.13;                      // how far ahead of the whip's end she is
// her hand on the chain at s: { x, y (depth), up, an }
function fnHand(a, s) {
  const S = fnSwing(a), an = S.an(s + FN_LEAD), c = Math.cos(an * D2R), n = Math.sin(an * D2R), r = lerp(84, 100, smooth(clamp((s - FN.swing) / 2.4, 0, 1)));
  return { x: S.P.x + c * r, y: S.P.y + n * r * FN_RY, up: 84 - 10 * c - 6 * n, an, c, n };
}
const fnApex = a => { const S = fnSwing(a); return { x: S.P.x - 34, y: S.P.y + 4, up: 132 }; };
const FN_PIV = 68;                         // (her hand on the chain, above her feet: what she swings round)
// Where she is all through it, from her feet: { x, y, up, roll, fl }
function fnPlace(a, v, t) {
  const s = t - a.t0, D = tmVis('drake'), home = { x: v.u.x, y: v.u.y, up: 0 }, mix = (p, q, k, h = 0) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), up: lerp(p.up, q.up, k) + h * 4 * k * (1 - k) });
  const G = { x: D.u.x + 12, y: D.u.y + 13, up: 0 }, A = fnApex(a), last = a.blows[a.blows.length - 1].L - a.t0, S = fnSwing(a), at = H => { const r = -H.c * 74 - H.n * 30; return { x: H.x, y: H.y, up: H.up - FN_PIV, roll: r, fl: H.n > 0 ? 1 : 0 }; };
  if (s < 0.1 || s > last + 2.5) return null;
  if (s < FN.grab) return mix(home, G, smooth((s - 0.1) / (FN.grab - 0.1)));
  if (s < FN.go) return G;
  // (pulled off her feet behind him as he runs, and that becomes the swing)
  if (s < FN.swing) { const k = (s - FN.go) / (FN.swing - FN.go), H = fnHand(a, FN.swing), dx = H.x - S.P.x, z = at(H), q = { x: D.x + lerp(G.x - D.u.x, dx, smooth(k)), y: lerp(G.y, z.y, smooth(k)), up: lerp(0, z.up, smooth(clamp(k * 1.3, 0, 1))) }; return Object.assign(q, { roll: z.roll * smooth(clamp(k * 1.6, 0, 1)), fl: k > 0.9 ? z.fl : 1 }); }
  if (s < FN.rel) return at(fnHand(a, s));
  const R = a.fnR || (a.fnR = at(fnHand(a, FN.rel))), fly = FN.top - FN.rel;
  if (s < FN.top) { const k = (s - FN.rel) / fly, q = mix(R, A, easeOut(k), 10); const turn = R.roll < 0 ? R.roll : R.roll - 360; q.roll = lerp(turn, 0, smooth(Math.min(1, k * 1.15))); q.fl = k > 0.35 ? 1 : R.fl; return q; }
  const hov = Math.sin((s - FN.top) * 2.6) * 3, fall = last - 0.15;
  const gr = fnGround(a).L - a.t0, off = smooth(clamp((s - gr) / 0.6, 0, 1)) * 104, wait = 8 * smooth(clamp((s - gr - 0.5) / 0.9, 0, 1));
  if (s < fall) return Object.assign({}, A, { x: A.x + off, up: wait + A.up + hov * smooth(clamp((s - FN.top) / 0.4, 0, 1)) - 26 * smooth(clamp((s - FN.down) / 0.4, 0, 1)) });
  const B = { x: S.P.x + 34, y: S.P.y + 16, up: 0 }, T = Object.assign({}, A, { x: A.x + 104, up: 8 + A.up - 26 + Math.sin((fall - FN.top) * 2.6) * 3 });
  if (s < last + 0.4) return mix(T, B, (k => k)(smooth((s - fall) / 0.55)), 6);
  return s < last + 1.75 ? B : mix(B, home, smooth((s - last - 1.75) / 0.75));
}
TM_PART.dkFinale = { tamer: a => {
  const e = a.blows[a.blows.length - 1].L - a.t0, K = [[0.18, 'rdRun', 0.16], [0.52, 'rdRun', 0], [FN.grab, 'fnGrab', 0.18], [FN.go - 0.04, 'fnHold', 0.16], [FN.go + 0.18, 'fnHang', 0.2, 'out'], [1.9, 'fnHang2', 0.6], [2.6, 'fnHang', 0.6], [3.3, 'fnHang2', 0.6], [FN.rel, 'fnHang', 0.6], [FN.rel + 0.24, 'fnAir', 0.22, 'out'], [FN.top, 'fnAir', 0.1], [FN.fire[0] + 0.1, 'fnCatch', 0.16, 'out'], [FN.fire[1] - 0.2, 'fnCatch', 0.1], [FN.down - 0.24, 'fnRound', 0.26], [FN.down - 0.04, 'fnRound', 0.1], [FN.down + 0.12, 'fnBring', 0.14, 'in']];
  fnDives(a).forEach((b, i) => { const s = b.L - a.t0; if (i) K.push([s - 0.26, 'fnSteer', 0.22], [s - 0.02, 'fnBring', 0.18, 'in']); });
  K.push([e - 1.4, 'fnSteer', 0.3], [e - 0.75, 'fnRound', 0.5], [e - 0.24, 'fnRound', 0.2], [e - 0.02, 'fnBring', 0.18, 'in']);
  return K.concat([[e + 0.34, 'fnLand', 0.3], [e + 0.5, 'fnLand', 0.1], [e + 0.85, 'fnStand', 0.3, 'out'], [e + 1.15, 'fnStand', 0.1], [e + 1.45, 'fnBow', 0.28], [e + 1.7, 'fnBow', 0.1], [e + 1.95, 'dnHome', 0.24], [e + 2.4, 'dnHome', 0], [e + 2.75, 'idle', 0.3]]);
} };
{
  const po = View.poseOf;
  View.poseOf = function (v, t) {
    const r = po.call(this, v, t), a = (v.u.kind === 'tamer' || v.u.kind === 'drake') && fnOf(this.F); if (!a || !r || v.u.down) return r; const D = tmVis('drake'); if (!D) return r;
    const s = t - a.t0;
    if (v.u.kind === 'tamer') {
      const q = fnPlace(a, v, t); if (!q) return r; const p = r.p = Object.assign({}, r.p, { dz: v.u.y - q.y }); r.dx += Math.round(q.x - v.u.x); r.dy -= Math.round(q.up);
      if (s > FN.go + 0.15 && s < a.blows[a.blows.length - 1].L - a.t0 + 0.1) p.wl = 0;          // (one whip: the burning one, drawn on the stage)
      if (q.fl != null) p.fl = q.fl; if (q.roll) { p.roll = (p.fl > 0.5 ? -1 : 1) * q.roll; p.piv = FN_PIV; }
      return r;
    }
    if (a.actor !== v.u || s < FN.swing - 0.06 || s > FN.rel + 0.75) return r;
    // he turns with her weight, his head a little ahead of it, and steps round; then comes back to face them
    const S = fnSwing(a), p = r.p = Object.assign({}, r.p), th = S.an(Math.min(s, FN.rel) + FN_LEAD), yaw = 180 - th - lerp(162, 34, smooth(clamp(th / 200, 0, 1))), e = smooth(clamp((s - FN.rel) / 0.55, 0, 1)), to = 18 - 360 * Math.round((18 - yaw) / 360 + 0.3);
    const y = lerp(yaw, to, e), st = y * D2R * 2.2, w = 1 - e; p.yaw = ((y % 360) + 540) % 360 - 180; p.fnL += Math.max(0, Math.sin(st)) * 7 * w; p.ffL += Math.max(0, Math.sin(st + 1.6)) * 6 * w; p.hnL += Math.max(0, Math.sin(st + 3.1)) * 6 * w; p.hfL += Math.max(0, Math.sin(st + 4.6)) * 5 * w;
    return r;
  };
}
// the chain, red hot from his collar to her hand, let go of at the throw and dropping back to him
const TM_HOT = ['#3a0c06', '#c8400c', '#ff9a30', '#fff0b0'];
function fnChain(q, front, t) {
  const a = fnOf(View.F), D = tmVis('drake'), T = tmVis('tamer'); if (!a || !D || !T || !T.p) return false; const s = t - a.t0; if (s < FN.grab - 0.06 || s > FN.rel + 0.5) return false;
  const c = tmPt(D, 'collar'), h = tmPt(T, 'handL'), near = s < FN.go || T.y >= D.y; if (near !== front && s < FN.rel) return true;
  const k = s < FN.go ? 1 : 0, off = clamp((s - FN.rel) / 0.5, 0, 1), pts = [], heat = smooth(clamp((s - FN.grab) / 0.7, 0, 1)) * (1 - off);
  if (off > 0) { if (front) return true; const e = a.fnC || h, b = { x: c.x + 10, y: D.y }; h.x = lerp(e.x, b.x, off); h.y = lerp(e.y, b.y, off * off); } else a.fnC = { x: h.x, y: h.y };
  for (let i = 0; i <= 14; i++) { const z = i / 14; pts.push({ x: lerp(c.x, h.x, z), y: Math.min(Math.max(c.y, h.y, D.y), lerp(c.y, h.y, z) + (k * 10 + 24 * off) * 4 * z * (1 - z) + Math.sin(z * 9 - t * 60) * 1.4 * Math.sin(z * Math.PI) * (1 - k)) }); }
  tmLinks(q, pts, heat); return true;
}
FX_KINDS.fnChain = (q, e, u, dt, t) => { fnChain(q, true, t); };
// the whip's end at s, on the stage, and how near us
function fnTip(a, s) { const S = fnSwing(a), an = S.an(s) * D2R, o = S.out(s), L = a.blows.slice(0, 3); let hit = 0; for (const b of L) hit = Math.max(hit, castBump(s - (b.L - a.t0), -0.16, 0.06, 0.14, 0.2)); return { x: S.P.x + Math.cos(an) * o, y: S.P.y + Math.sin(an) * o * FN_RY - lerp(50 - 8 * Math.sin(an), 26, hit), gx: S.P.x + Math.cos(an) * o, gy: S.P.y + Math.sin(an) * o * FN_RY, n: Math.sin(an) }; }
// the wheel: the whip itself from her hand, and the flame its end leaves hanging in the air the way it came. near: the half toward us
FX_KINDS.fnWheel = (q, e, u, dt, t) => {
  const a = e.a, s = Math.min(t - a.t0, FN.rel + 0.02), out = clamp((t - a.t0 - FN.rel) / 0.3, 0, 1), S = [], T = tmVis('tamer'), s0 = FN.swing - 0.1, on = smooth(clamp((s - 1.25) / 0.5, 0, 1)); if (!T) return;
  const w = fnSwing(a), sp = Math.abs(w.an(s) - w.an(s - 0.05)) / 18 || 1, back = clamp(0.62 / sp * 0.75, 0.2, 0.7), n = 44;          // (as long a tail however fast)
  for (let i = 0; i < n; i++) { const f = i / n, g = s - f * back; if (g < s0 || f < out) continue; const z = fnTip(a, g); if (z.n >= 0 !== !!e.near) continue; S.push([z.x, z.y - f * 7, lerp(9.5, 3.5, f) * (0.8 + 0.4 * bzNoise(g * 60, 2, 5)) * on, (1.12 - 0.62 * f) * (1 - out * 0.6)]); }
  if (S.length) bzBlaze(q, S, { big: true, t, seed: 21, lick: 12, cut: out * 0.5 });
  if (e.near && T.y >= w.P.y) fnLashed(q, a, T, t);
};
// (the whip from her hand: while she is behind him it is drawn with her, so that it never trails a frame behind)
function fnLashed(q, a, T, t) {
  const s = t - a.t0; if (s < 1.1 || s > FN.rel) return; const h = tmPt(T, 'hand'), z = fnTip(a, s), m = fnTip(a, s + FN_LEAD * 0.55), pts = [];
  for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push({ x: (1 - k) * (1 - k) * h.x + 2 * k * (1 - k) * m.x + k * k * z.x, y: (1 - k) * (1 - k) * h.y + 2 * k * (1 - k) * (m.y - 4) + k * k * z.y }); }
  tmBones(q, pts, { fire: true, from: 0.3, t, seed: 9 });
}
ART.tamer.drawBack = function (q, v, t) { const a = fnOf(View.F); if (a && !v.u.down && v.y < fnSwing(a).P.y) fnLashed(q, a, v, t); };
FX_KINDS.fnWheelB = FX_KINDS.fnWheel;
// and the line it burns round him on the ground, cooling
FX_KINDS.fnRing = (q, e, u, dt, t) => {
  const a = e.a, now = t - a.t0, s1 = Math.min(now, FN.rel), die = clamp((now - FN.rel - 0.9) / 1.6, 0, 1); let px = null;
  for (let s = 1.75; s < s1; s += 0.008) {
    const z = fnTip(a, s), old = now - s, h = clamp(1.15 - old / 1.7, 0, 1); if (px && Math.hypot(z.gx - px.gx, z.gy - px.gy) < 3) continue; px = z; const r = hash2(Math.round(z.gx), Math.round(z.gy), 3); if (r < die) continue;
    bzPx(q, z.gx - 5, z.gy - 1, 10, 4, '#0a0606', 0.6 * (1 - die)); if (h > 0.05) { bzPx(q, z.gx - 4, z.gy, 8, 2, h > 0.6 ? '#dc4c14' : '#6a1a08', 0.9); if (h > 0.4 && r > 0.2) bzPx(q, z.gx - 2, z.gy, 5, 1, h > 0.75 ? '#ffd070' : '#ff8a2c'); }
  }
};
// his fire going up to her, and round the whip in her hand as it catches
FX_KINDS.fnCatchFire = (q, e, u, dt, t) => {
  const T = tmVis('tamer'); if (!T) return; const h = tmPt(T, 'hand'), k = smooth(clamp(dt / 0.5, 0, 1)), die = clamp((dt - e.life + 0.18) / 0.18, 0, 1), S = [];
  for (let i = 0; i < 26; i++) { const f = i / 26, r = (10 + 36 * k) * (0.45 + 0.55 * f), an = -t * 13 + f * 7.4; S.push([h.x + 4 + Math.cos(an) * r, h.y + 6 + Math.sin(an) * r * 0.9, (4 + 5 * k) * (1 - f * 0.5), 1.15 - f * 0.4]); }
  bzBlaze(q, S, { t, seed: 31, lick: 13, cut: die * 0.8 });
};

// ---- the dragon of fire, on the end of her whip
// where its head goes: round over her, down, through each of them, up and over onto the next: [[seconds, x, y]…]
function fnPath(a) {
  if (a.fnP) return a.fnP; const A = fnApex(a), T0 = a.t0, hx = A.x - 14, hy = A.y - A.up - 52, W = fnDives(a), K = [[FN.fire[1] - 0.2, hx, hy], [FN.fire[1] - 0.02, hx + 40, hy + 6], [FN.fire[1] + 0.14, hx + 44, hy - 26], [FN.fire[1] + 0.3, hx, hy - 42], [FN.down - 0.02, hx - 48, hy - 18], [FN.down + 0.14, hx - 26, hy + 24]];
  W.forEach((b, i) => {
    const h = b.tgt || a.target, x = h.x, y = h.y - 22, s = b.L - T0, n = W[i + 1], last = !n;
    if (!i) K.push([s - 0.16, x + 46, y - 66]); else if (last) K.push([s - 0.13, x + 16, y - 78]); else K.push([s - 0.13, x + 34, y - 62]);
    K.push([s, x, last ? y + 12 : y]); if (last) return;
    const N = n.tgt || a.target, top = W[i + 2] ? 108 : 128; K.push([s + 0.12, x - 50, y - 8], [s + 0.25, x - 70, y - 62], [s + 0.38, lerp(x, N.x, 0.5) - 14, Math.min(y, N.y) - top]);
  });
  return (a.fnP = { X: K.map(k => [k[0], k[1]]), Y: K.map(k => [k[0], k[2]]), s0: K[0][0], end: K[K.length - 1][0] });
}
// (through the points without stopping at any)
function fnThru(K, s) {
  const n = K.length; if (s <= K[0][0]) return K[0][1]; if (s >= K[n - 1][0]) return K[n - 1][1]; let i = 1; while (s > K[i][0]) i++;
  const m = j => { const a = K[Math.max(0, j - 1)], b = K[Math.min(n - 1, j + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); }, h = K[i][0] - K[i - 1][0], k = (s - K[i - 1][0]) / h, k2 = k * k, k3 = k2 * k;
  return (2 * k3 - 3 * k2 + 1) * K[i - 1][1] + (k3 - 2 * k2 + k) * h * m(i - 1) + (3 * k2 - 2 * k3) * K[i][1] + (k3 - k2) * h * m(i);
}
const FN_UP = [[-13, -4], [-10, -10], [-3, -12], [5, -11], [8, -7], [16, -6], [22, -8], [28, -5], [31, 1], [28, 2], [12, 1], [4, 4], [-8, 5]], FN_LOW = [[-8, 1], [8, 1], [22, -1], [24, 2], [10, 7], [-7, 7]], FN_HORN = [[-2, -11], [-12, -17], [-24, -18], [-37, -12], [-25, -13], [-13, -10], [-9, -7]], FN_FIN = [[-9, -5], [-19, -8], [-31, -5], [-20, -3], [-11, 0], [-21, 3], [-26, 9], [-15, 6], [-7, 5]];
const fnIn = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
// its head: (x, y) the back of the skull, dir (cs, sn) the way it goes, z its size, jaw how far open
function fnHead(q, x, y, cs, sn, z, jaw, t, al = 1) {
  const f = cs < 0 ? -1 : 1, jc = Math.cos(jaw), js = Math.sin(jaw), R = Math.ceil(42 * z), P = [['#ffe9a0', '#ffbe4a', '#f58020'], ['#ffb040', '#ee7018', '#b83c0c']], W = 2 * R + 1, G = new Array(W * W);
  for (let Y = -R; Y <= R; Y++) for (let X = -R; X <= R; X++) {
    const u = (X * cs + Y * sn) / z, w = (Y * cs - X * sn) * f / z; if (u < -39 || u > 33 || w < -24 || w > 30) continue;
    const lu = (u + 6) * jc + (w - 2) * js - 6, lw = (w - 2) * jc - (u + 6) * js + 2, up = fnIn(FN_UP, u, w), lo = !up && fnIn(FN_LOW, lu, lw), ho = !up && !lo && (fnIn(FN_HORN, u, w) || fnIn(FN_FIN, u, w)); let c = null;
    if (up) { const e = w + 13 - Math.max(0, u - 4) * 0.3; c = P[0][e < 6 ? 0 : e < 12 ? 1 : 2]; if (Math.hypot(u - 6, (w + 5) * 1.5) < 3.1) c = Math.hypot(u - 6.6, w + 5) < 1.1 ? '#ffffff' : '#4a0e04'; else if (Math.hypot(u - 24, w + 4) < 1.3) c = '#8a200c'; if (w > -0.4 && u > 8 && u < 27 && (u % 5 + 5) % 5 < 2) c = '#ffffff'; }
    else if (lo) { c = P[1][lw < 2.4 ? 0 : lw < 4.6 ? 1 : 2]; if (lw < 1.2 && u > 6 && (lu % 5 + 5) % 5 < 2) c = '#ffffff'; }
    else if (ho) c = P[1][w < -14 ? 1 : 0];
    else if (u > -6 && u < 20 && w > 0 && lw < 1.5 && lu > -6) c = '#6a1406';          // (the inside of its mouth)
    if (c && (al >= 1 || bzNoise((x + X) / 5, (y + Y) / 7, 8) * 0.8 + hash2(X, Y, 2) * 0.2 < al)) G[(Y + R) * W + X + R] = c;          // (al: how much of it has not burnt away)
  }
  // (a dark line round it, so it stands off its own fire; drawn a run at a time)
  q.globalAlpha = 1; const x0 = Math.round(x) - R, y0 = Math.round(y) - R;
  for (let j = 1; j < W - 1; j++) { let run = 0, c0 = null; for (let i = 1; i < W; i++) { const o = j * W + i, c = i === W - 1 ? null : G[o] || (G[o - 1] || G[o + 1] || G[o - W] || G[o + W] ? '#8e240a' : null); if (c !== c0) { if (c0) { q.fillStyle = c0; q.fillRect(x0 + run, y0 + j, i - run, 1); } run = i; c0 = c; } } }
  q.globalAlpha = 1;
}
FX_KINDS.fnWyrm = (q, e, u, dt, t) => {
  const a = e.a, P = fnPath(a), s = t - a.t0, at = g => ({ x: fnThru(P.X, g), y: fnThru(P.Y, g) }), T = tmVis('tamer'), first = a.blows[3].L - a.t0, S = [], big = smooth(clamp((s - P.s0) / 0.55, 0, 1)), gone = clamp((s - P.end) / 0.3, 0, 1);
  // (its body is where its head has been; until it reaches the first of them the end of it is still her whip)
  const len = 0.62, tail = Math.max(P.s0, s - lerp(len, 0.05, gone)), hd = Math.min(s, P.end), n = 64, B = []; if (gone >= 1) return;
  for (let i = 0; i <= n; i++) { const f = i / n, g = lerp(hd, tail, f); B.push(at(g)); }
  for (let i = 0; i <= n; i++) { const f = i / n, b = B[i], j = B[Math.min(n, i + 1)], L = Math.hypot(b.x - j.x, b.y - j.y) || 1, wv = Math.sin(f * 11 - t * 15) * 5 * f, r = (f < 0.12 ? lerp(10, 15, f / 0.12) : lerp(15, 3.5, (f - 0.12) / 0.88)) * lerp(0.45, 1, big), px = -(b.y - j.y) / L, py = (b.x - j.x) / L; S.push([b.x + px * wv, b.y + py * wv, r, 0.86 - 0.26 * f]); if (i % 4 === 2) for (const d of [-1, 1]) S.push([b.x + px * (wv + d * r * 1.05) , b.y + py * (wv + d * r * 1.05), r * 0.42, 0.8 - 0.3 * f]); }
  if (s < first + 0.1 && T) { const h = tmPt(T, 'hand'), z = B[n], y0 = B[n - 8], L = Math.hypot(z.x - y0.x, z.y - y0.y) || 1, far = Math.hypot(h.x - z.x, h.y - z.y), m = { x: z.x + (z.x - y0.x) / L * far * 0.6, y: z.y + (z.y - y0.y) / L * far * 0.6 }, k = 1 - smooth(clamp((s - FN.down - 0.02) / 0.16, 0, 1));
    for (let i = 0; i < 22 * k; i++) { const f = i / 22, g = 1 - f; S.push([g * g * z.x + 2 * g * f * m.x + f * f * h.x, g * g * z.y + 2 * g * f * m.y + f * f * h.y, lerp(4, 3, f), 1 - 0.1 * f]); } }          // (the whip carries on the way the tail was going, bends round into her hand, and burns back to the tail as it dives)
  bzBlaze(q, S, { big: true, t, seed: 41, lick: 15 });
  const h0 = B[0], h1 = B[5], l = Math.hypot(h0.x - h1.x, h0.y - h1.y); if (l < 0.5) return; const cs = (h0.x - h1.x) / l, sn = (h0.y - h1.y) / l; let bite = 0; for (const b of fnDives(a)) bite = Math.max(bite, castBump(t - b.L, -0.3, 0, 0.2, 0.12));
  if (gone < 0.2) fnHead(q, h0.x - cs * 6, h0.y - sn * 6, cs, sn, lerp(0.55, 1.12, big), 0.2 + 0.4 * bite + 0.06 * Math.sin(t * 14), t);
};
// and where it goes into the ground it stands up again, for one moment, the whole of it: neck, head, and wings the width of the field
// a wing's skin of fire: the shape P, red where it is thin, brighter in slow bands, eaten away from inside as it burns off
const FN_SKIN = ['#5a1206', '#8e240a', '#c23c0e', '#ea6418', '#ff9030'];
function fnSkin(q, P, t, cut, seed) {
  let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const p of P) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); } x0 = Math.floor(x0); const w = Math.ceil(x1) - x0 + 1; if (w < 3) return; const N = new Float64Array(w), M = new Float64Array(w); q.globalAlpha = 0.88;
  for (let y = Math.floor(y0); y <= y1; y++) {
    const X = []; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i].y > y !== P[j].y > y) X.push((P[j].x - P[i].x) * (y - P[i].y) / (P[j].y - P[i].y) + P[i].x); X.sort((a, b) => a - b); if (X.length < 2) continue;
    bzNoiseRow(N, x0, w, 9, (y + t * 46) / 13, seed); bzNoiseRow(M, x0, w, 3, (y + t * 70) / 5, seed + 4);
    for (let k = 0; k + 1 < X.length; k += 2) { let run = 0, c0 = -1; const a = Math.round(X[k]), b = Math.round(X[k + 1]); for (let x = a; x <= b; x++) { const i = clamp(x - x0, 0, w - 1), v = N[i] * 0.8 + M[i] * 0.4 - cut * 1.3, c = x < b && v > 0.08 ? clamp(Math.floor((v - 0.15) * 5), 0, 4) : -1; if (c !== c0) { if (c0 >= 0) { q.fillStyle = FN_SKIN[c0]; q.fillRect(run, y, x - run, 1); } run = x; c0 = c; } } }
  }
  q.globalAlpha = 1;
}
// (2026-12-12, the user: "the dragon at the very end gives me a vibe it'd do something so give it a sort of climax") It stands up,
// roars, rears back with its wings right up over it while all the fire there is runs into it, holds there, and breaks over them
// like a wave. e.K: seconds from the ground to the crash; (e.px, e.py): the middle of the party
FX_KINDS.fnRise = (q, e, u, dt, t) => {
  const C = e.K, up = easeOut(clamp(dt / 0.26, 0, 1)), op = easeOut(clamp((dt - 0.06) / 0.3, 0, 1)), g = smooth(clamp((dt - 0.6) / (C - 1.0), 0, 1)), f = Math.pow(clamp((dt - C + 0.27) / 0.27, 0, 1), 2), cut = clamp((dt - C) / 0.3, 0, 1), S = [], x = e.x, y = e.y, hum = g * (1 - f) * Math.sin(t * 46) * 1.2;
  const big = 1 + 0.16 * g, N = k => {
    const sx = x + (16 * Math.sin(k * 4.4) - 10 * k * k) * (1 - 0.3 * g) + 30 * g * Math.sin(k * 2.6) + 3 * Math.sin(t * 6 + k * 5) * k + hum, sy = y - (6 + 118 * k) * up * (1 + 0.34 * g), w = Math.sin(k * Math.PI * 0.94), fx = lerp(x + 12, e.px - 8, k), fy = lerp(y - 6, e.py - 2, k) - 84 * w;
    return { x: lerp(sx, fx, f), y: lerp(sy, fy, f) };
  };
  for (let i = 0; i <= 18; i++) { const k = i / 18, b = N(k); S.push([b.x, b.y, lerp(19, 11, k) * (0.6 + 0.4 * up) * (1 + 0.1 * g), 0.84 - 0.06 * k + 0.1 * g]); if (i % 2) S.push([b.x + lerp(19, 11, k) * big, b.y - 4, 6 * up, 0.7]); }
  const R = N(lerp(0.5, 0.4, g)); if (g > 0) S.push([R.x, R.y + 6, 15 * g, 0.9 + 0.45 * g]);          // (the fire it has drawn in, white in its chest)
  const A0 = 0.62 + 0.5 * g * (1 - f) - 0.95 * f, A1 = 1.22 + 0.3 * g * (1 - f) - 2.0 * f, A2 = 0.5 * g * (1 - f) - 1.0 * f, len = 1 + 0.14 * g;
  for (const d of [-1, 1]) {
    const r = { x: R.x + d * 7, y: R.y + 4 }, el = { x: r.x + d * Math.cos(A0) * 44 * op * len, y: r.y - Math.sin(A0) * 44 * op * len }, wr = { x: el.x + d * Math.cos(A1) * 46 * op * len, y: el.y - Math.sin(A1) * 46 * op * len };
    const low = z => (f > 0 ? { x: z.x, y: Math.min(z.y, y + 10) } : z), G = [[0.1, 74], [-0.42, 84], [-0.92, 80], [-1.42, 70]].map(([a, l]) => low({ x: wr.x + d * Math.cos(a + A2) * l * op * len, y: wr.y - Math.sin(a + A2) * l * op * len })), ray = (p, z, r0, r1, h, m = 8) => { for (let i = 0; i <= m; i++) { const k = i / m; S.push([lerp(p.x, z.x, k), lerp(p.y, z.y, k) + Math.sin(k * Math.PI) * -3, lerp(r0, r1, k), h - 0.12 * k + 0.08 * g]); } };
    const H = G.concat([{ x: r.x + d * 5, y: r.y + 34 * op }]), O = [r, el, wr];          // (the skin between its fingers: a thinner, darker fire, scooped between one tip and the next)
    H.forEach((z, i) => { O.push(z); const n = H[i + 1]; if (n) for (const w of [0.25, 0.5, 0.75]) { const pl = Math.sin(w * Math.PI) * 0.24; O.push({ x: lerp(lerp(z.x, n.x, w), wr.x, pl), y: lerp(lerp(z.y, n.y, w), wr.y, pl) }); } });
    fnSkin(q, O, t, cut, d + 2); ray(r, el, 8, 6.5, 0.88, 12); ray(el, wr, 6.5, 5.5, 0.88, 12); G.forEach(z => ray(wr, z, 4.6, 2.4, 0.85, 20)); ray(wr, { x: wr.x + d * 4, y: wr.y - 15 * op * (1 - f) }, 4, 1.5, 0.95, 6);
  }
  if (dt < 1.05) for (let i = 0; i < 19; i++) { const z = hash2(i, 1, e.seed), c = (i / 18 * 2 - 1), k = dt / 1.75; S.push([x + c * 58 * up, y + 2 - (10 + 26 * z) * Math.sin(Math.min(1, k * 1.8) * Math.PI), 11 * (1 - k * 1.4), 0.75 - k * 0.4]); }
  bzBlaze(q, S, { big: true, t, seed: 51, lick: 11 + 5 * g, cut });
  // (its head: a roar as it comes up, thrown back with its mouth shut as it draws the fire in, and down on them with it wide open)
  const h = N(1), n = N(0.9), roar = castBump(dt, 0.12, 0.55, 0.14, 0.25), ha = Math.atan2(h.y - n.y, h.x - n.x), st = lerp(Math.min(ha, -1.2), -4.09, 0.85 * op), aim = f > 0 ? lerp(-3.72, -4.6, Math.min(1, f * 1.6)) : lerp(st, -3.72, smooth(g));
  if (cut < 0.7) fnHead(q, h.x + 4, h.y - 3, Math.cos(aim), Math.sin(aim), 1.55 * (0.5 + 0.5 * up) * (1 + 0.1 * g), 0.14 + 0.36 * roar + 0.5 * Math.min(1, f * 3), t, 1 - cut * 1.4);
};
// the fire running into it: long sparks off the whole field, bending in to its chest, more and faster until it has them all
FX_KINDS.fnGather = (q, e, u, dt) => {
  const n = 130; for (let i = 0; i < n; i++) {
    const z = j => hash2(i, j, e.seed), go = z(1) * (e.life - 0.42) * (0.55 + 0.45 * Math.sqrt(z(5))), T = lerp(0.62, 0.36, go / e.life), k = (dt - go) / T; if (k < 0 || k > 1) continue;
    const an = z(2) * TAU, far = 130 + 190 * z(3), x0 = e.x + Math.cos(an) * far, y0 = Math.min(e.fy + 34, e.y + Math.sin(an) * far * 0.62), at = p => { const m = p * p * (0.4 + 0.6 * p), w = Math.sin(m * Math.PI) * (z(4) - 0.35) * 70; return { x: lerp(x0, e.x, m) - Math.sin(an) * w, y: lerp(y0, e.y, m) + Math.cos(an) * w * 0.6 }; };
    const a = at(k), b = at(Math.max(0, k - 0.1)), L = Math.max(2, Math.hypot(a.x - b.x, a.y - b.y)), c = k < 0.25 ? '#a0300c' : k < 0.55 ? '#f06a18' : k < 0.8 ? '#ffb040' : '#fff0b0';
    for (let s = 0; s < L; s++) bzPx(q, lerp(a.x, b.x, s / L), lerp(a.y, b.y, s / L), s < L * 0.4 ? 2 : 1, s < L * 0.4 ? 2 : 1, s < L * 0.25 ? c : s < L * 0.6 ? '#f06a18' : '#a0300c');
  }
};
// the crash: it breaks. A column where it came down, and the wave of fire rolling out from it over the floor, back one behind, near one in front
const fnWaveR = dt => 46 + 180 * easeOut(clamp(dt / 0.6, 0, 1));
function fnBreak(q, e, dt, t, near) {
  const S = [], k = clamp(dt / e.life, 0, 1), R = fnWaveR(dt), n = 46, die = clamp((k - 0.45) / 0.55, 0, 1);
  for (let i = 0; i <= n; i++) {
    const an = (near ? 0 : Math.PI) + i / n * Math.PI, z = hash2(i, near ? 1 : 2, e.seed), s = Math.sin(an), x = e.x + Math.cos(an) * R, y = e.y + s * R * 0.3, H = (26 + 26 * z) * Math.sin(Math.min(1, dt / 0.16) * Math.PI / 2) * (1 - die) * (near ? 0.55 : 1) * lerp(0.6, 1, clamp(dt / 0.25, 0, 1));
    for (let j = 0; j < 4; j++) { const f = j / 3; S.push([x - Math.cos(an) * 9 * f, y - H * f, lerp(12, 5, f) * (1 - 0.55 * die), (near ? 0.8 : 0.86) - 0.34 * f - 0.2 * die]); }
  }
  if (!near && dt < 0.6) { const c = clamp(dt / 0.6, 0, 1), H = 168 * easeOut(clamp(dt / 0.16, 0, 1)); for (let i = 0; i <= 16; i++) { const f = i / 16; S.push([e.x + Math.sin(f * 7 - t * 16) * 5 * f, e.y - H * f, lerp(30, 12, f) * (1 - c * 0.75), 1.08 - 0.3 * f - 0.55 * c]); } }
  bzBlaze(q, S, { big: true, t, seed: near ? 61 : 67, lick: 13, cut: Math.pow(die, 1.5) });
}
FX_KINDS.fnBreak = (q, e, u, dt, t) => fnBreak(q, e, dt, t, true); FX_KINDS.fnBreakB = (q, e, u, dt, t) => fnBreak(q, e, dt, t, false);
// what is left of it: its shape, wings out, burnt into the ground, red hot and then black; and the embers of it coming down like snow
let fnBrandMap = null;
function fnBrandMake() {
  const W = 260, H = 76, G = new Uint8Array(W * H), line = (P, r) => { for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], L = Math.hypot(x1 - x0, y1 - y0); for (let s = 0; s <= L; s++) { const x = lerp(x0, x1, s / L), y = lerp(y0, y1, s / L); for (let Y = -r; Y <= r; Y++) for (let X = -r * 2; X <= r * 2; X++) if (X * X / 4 + Y * Y <= r * r) { const a = Math.round(x + X), b = Math.round(y + Y); if (a >= 0 && b >= 0 && a < W && b < H) G[b * W + a] = 2; } } } };
  for (const d of [-1, 1]) {
    const X = v => 130 + d * v, tips = [[124, 12], [118, 34], [92, 50], [58, 56]], P = [[X(8), 30]].concat([[X(52), 12]]); tips.forEach((p, i) => { P.push([X(p[0]), p[1]]); const n = tips[i + 1]; if (n) P.push([X((p[0] + n[0]) / 2 - 12), (p[1] + n[1]) / 2 - 6]); }); P.push([X(8), 46]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!G[y * W + x] && fnIn(P, x, y)) G[y * W + x] = 1;
    line([[X(6), 32], [X(52), 12]], 2); for (const p of tips) line([[X(52), 12], [X(p[0]), p[1]]], 1);
  }
  line([[130, 24], [131, 46]], 4); line([[131, 46], [136, 54]], 2); line([[130, 26], [124, 14], [108, 8]], 3); line([[108, 7], [90, 11]], 3); line([[92, 13], [84, 15]], 2); line([[106, 5], [122, 1]], 1); line([[108, 8], [126, 5]], 1);
  return (fnBrandMap = { W, H, G });
}
FX_KINDS.fnBrand = (q, e, u, dt) => {
  const M = fnBrandMap || fnBrandMake(), k = dt / e.life, gone = clamp((k - 0.6) / 0.4, 0, 1), x0 = Math.round(e.x) - 130, y0 = Math.round(e.y) - 36, grow = fnWaveR(dt) / 150;
  for (let y = 0; y < M.H; y++) { let run = 0, c0 = null; for (let x = 0; x <= M.W; x++) {
    const v = x < M.W ? M.G[y * M.W + x] : 0; let c = null;
    if (v && Math.hypot((x - 130) / 130, (y - 36) / 38) < grow) { const z = bzNoise(x / 6, y / 3, e.seed), h = (v > 1 ? 1.25 : 0.72) + 0.4 * z - k * 2.3; if (hash2(x, y, 4) * 0.5 + z * 0.5 >= gone) c = h > 1.0 ? '#ffd070' : h > 0.7 ? '#ff8a2c' : h > 0.42 ? '#c8400c' : h > 0.15 ? '#5a1608' : v > 1 || z > 0.3 ? '#0e0707' : '#1c0e0a'; }
    if (c !== c0) { if (c0) bzPx(q, x0 + run, y0 + y, x - run, 1, c0); run = x; c0 = c; }
  } }
};
FX_KINDS.fnSnow = (q, e, u, dt, t) => {
  for (let i = 0; i < 90; i++) {
    const z = j => hash2(i, j, e.seed), T = 1.3 + 1.5 * z(1), k = dt / T; if (k > 1) continue; const x = e.x + (z(2) - 0.5) * 420 * easeOut(Math.min(1, dt / 0.5)) + Math.sin(t * (1.5 + z(3)) + i) * 6, top = 40 + 130 * z(4), y = e.y - top * easeOut(clamp(dt / 0.35, 0, 1)) + Math.pow(Math.max(0, dt - 0.3), 1.3) * 46, h = 1 - k - 0.15 * Math.sin(t * 13 + i); if (y > e.y + 34 * z(5)) continue;
    const w = z(6) > 0.7 && k < 0.6 ? 2 : 1; bzPx(q, x, y, w, w, h > 0.72 ? '#fff0b0' : h > 0.5 ? '#ffb040' : h > 0.25 ? '#e8580e' : '#6a1a08');
  }
};
for (const k of ['fnBreakB', 'fnBrand']) FX_FLOOR.add(k);
for (const k of ['fnWheelB', 'fnRing', 'fnCatchFire']) FX_FLOOR.add(k);

DK_ACT.dkFinale = function ({ a, av, K, due, dir, B }) {
  const T = tmVis('tamer'), T0 = a.t0, S = fnSwing(a), W = fnDives(a), E = fnGround(a), Z = B.filter(b => b.def.crash); if (!T) return; const D = fnApex(a), at = s => T0 + s;
  if (due('hu', at(0.12))) { K.play('tmHup', at(0.12)); K.play('tmStep', at(0.3)); }
  if (due('gr', at(FN.grab))) { K.play('tmLinks', at(FN.grab)); K.play('tmTaut', at(FN.go - 0.05)); Fx.kind('fnChain', { t0: at(FN.grab - 0.06), life: FN.rel - FN.grab + 0.08 }); const c = tmPt(av, 'collar'); K.sparks(c, at(FN.go), 10, { dx: 1, tones: ['#ffffff', '#ffe9c0', '#ffa030'] }); }
  if (due('ro', at(FN.go))) { K.play('dkRoar', at(FN.go), { short: true }); K.thud(av.u.x + 18, av.u.y, at(FN.go + 0.04)); }
  if (due('wh', at(1.2))) { K.play('tmCatch', at(1.25)); for (const n of [false, true]) Fx.kind(n ? 'fnWheel' : 'fnWheelB', { a, near: n, t0: at(1.1), life: FN.rel - 0.8 }); Fx.kind('fnRing', { a, t0: at(1.7), life: FN.rel + 2.5 - 1.7 }); }
  if (due('sk', at(1.5))) { K.play('dkDrag', at(1.48)); Fx.dust({ x: S.P.x - 20, y: S.P.y, dir: -1, n: 8, t0: at(1.5) }); }
  const C = [T0 + 1.7].concat(B.slice(0, 3).map(b => b.L)); C.forEach((L, i) => { if (due('w' + i, L - 0.3)) K.play('fnWhir', L - 0.3, { i, dur: 0.5 }); });
  for (let i = 0; i < 9; i++) { const s = 1.8 + i * 0.28; if (due('du' + i, at(s))) { Fx.dust({ x: S.P.x + (i % 2 ? 22 : -22), y: S.P.y + 2, dir: i % 2 ? 1 : -1, n: 4, t0: at(s) }); K.play('dkStep', at(s)); } }
  B.slice(0, 3).forEach((b, i) => {
    const c = tmTo(b), L = b.L; if (!c || !K.live(i) || !due('h' + i, L)) return;
    K.play('tmLashHit', L, { i }); K.play('dkPulse', L, { i }); Fx.kind('bzRend', { x: c.x, y: c.y, an: -0.12 + 0.2 * (i % 2), t0: L, life: 0.42, seed: K.sd(i + 2) }); Fx.kind('tmPop', { x: c.x, y: c.y - 2, r: 15 + 2 * i, t0: L, life: 0.28, turn: i * 0.4, sd: i }); Fx.kind('bzSkirt', { x: c.x, y: c.fy + 2, w: 17, t0: L + 0.02, life: 0.6, seed: K.sd(i + 5) }); K.light(c.x, c.y, 90 + 12 * i, L, 0.4, 0.5); K.shake(L, 1.7 + i * 0.5, 0.18); K.sparks(c, L, 10, { dx: 0.2, dy: -1 });
  });
  // the throw, and his fire going up after her
  if (due('th', at(FN.rel - 0.12))) { K.play('dkWhoosh', at(FN.rel - 0.1)); K.play('dkGrunt', at(FN.rel - 0.06)); K.play('tmHup', at(FN.rel + 0.1)); K.play('tmLinks', at(FN.rel + 0.3)); K.shake(at(FN.rel), 2, 0.2); const c = tmPt(av, 'collar'); K.sparks(c, at(FN.rel), 14, { dx: 0.3, dy: -1, tones: ['#ffffff', '#ffe9c0', '#ffa030'] }); }
  if (due('dr', at(FN.fire[0] - 0.5))) K.play('dkDraw', at(FN.fire[0] - 0.5), { dur: 0.45 });
  if (due('fi', at(FN.fire[0]))) {
    const s = at(FN.fire[0]), len = FN.fire[1] - FN.fire[0]; K.play('dkRoarFire', s, { dur: len }); K.play('tmCatch', s + 0.12); K.shake(s, 1.8, len); Fx.kind('dkJet', { d: av, to: () => { const h = tmPt(T, 'hand'); return { x: h.x, y: h.y + 6 }; }, P: [s + 0.2, s + 0.45], H: 0.12, t0: s, T1: len, life: len + 0.3, r: 12, seed: K.sd(2) });
    Fx.kind('fnCatchFire', { t0: s + 0.1, life: len + 0.22 }); K.light(D.x, D.y - D.up - 40, 200, s, 1.5, 0.32); K.light(av.x - 20, av.y - 80, 110, s, len + 0.2, 0.28);
  }
  if (due('wy', at(FN.fire[1] - 0.2))) { const s = at(FN.fire[1] - 0.2); fnPath(a); Fx.kind('fnWyrm', { a, t0: s, life: E.L - s + 0.3 }); K.play('fnWyrmCry', s + 0.1); }
  if (due('do', at(FN.down))) { K.play('tmFireSwish', at(FN.down)); K.play('dkFall', at(FN.down)); K.play('tmHup', at(FN.down + 0.04)); }
  W.forEach((b, i) => {
    const c = tmTo(b), L = b.L; if (!c) return; if (i && due('v' + i, L - 0.3)) K.play('fnWhir', L - 0.3, { i: 2 + i, dur: 0.4 });
    if (b === E || !K.live(3 + i) || !due('b' + i, L)) return;
    K.play('dkBite', L); K.play('dkThrough', L); Fx.kind('dkJaws', { x: c.x, y: c.y, dir, t0: L - 0.06, life: 0.3 }); Fx.kind('bzCrown', { x: c.x, y: c.fy, r: 28, t0: L, life: 0.55, seed: K.sd(i + 8) }); K.light(c.x, c.y, 130, L, 0.45, 0.55); K.shake(L, 3, 0.24); K.sparks(c, L, 14, { dy: -0.8, speed: 190 });
  });
  const G = E.L, c = tmTo(E), L = B[B.length - 1].L;
  // into the ground, and up out of it
  if (c && K.live(B.indexOf(E)) && due('end', G)) {
    const hs = View.F.living('hero').map(h => View.of(h)).filter(Boolean), n = Math.max(1, hs.length), m = a.fnM = { x: hs.reduce((s, v) => s + v.u.x, 0) / n, y: hs.reduce((s, v) => s + v.u.y, 0) / n }; if (!hs.length) { m.x = c.x; m.y = c.fy; } a.fnC = { x: c.x, y: c.fy };
    K.play('dkSlam', G); K.play('fnWyrmCry', G + 0.06, { big: true }); K.play('dkRoarFire', G, { dur: 0.7 }); K.shake(G, 4.5, 0.4, { down: true, dir: 0 });
    Fx.kind('fnRise', { x: c.x, y: c.fy + 2, px: m.x, py: m.y, K: L - G, t0: G, life: L - G + 0.3, seed: K.sd(4) }); Fx.kind('dkSplit', { x: c.x, y: c.fy + 1, r: 44, t0: G, life: 2.4, seed: K.sd(7) }); Fx.kind('dkWave', { x: c.x, y: c.fy + 2, K: [[0, 8], [0.6, 96]], t0: G + 0.02, life: 0.62, seed: 4 });
    K.light(c.x, c.fy - 60, 190, G, 1.1, 0.26); K.scat(c.x, c.y, c.fy + 2, 10, 140, G, { dir: 0, r: 2.4 });
  }
  // everything that burns goes into it; a breath; and it breaks over them
  if (a.fnC && due('ga', G + 0.5)) { const d = L - 0.36 - G - 0.5; K.play('fnGather', G + 0.5, { dur: d }); Fx.kind('fnGather', { x: a.fnC.x + 10, y: a.fnC.y - 76, fy: a.fnC.y, t0: G + 0.5, life: d, seed: K.sd(6) }); K.play('dkDraw', G + 0.7, { dur: 0.7 }); View.lights.push({ x: a.fnC.x + 10, y: a.fnC.y - 76, r: 170, col: [255, 170, 80], a: 0.34, t0: G + 0.7, life: L - G - 0.75, grow: true }); }
  if (a.fnC && due('fa', L - 0.3)) { K.play('fnWhir', L - 0.32, { i: 4, dur: 0.34 }); K.play('dkWhoosh', L - 0.28); K.play('tmFireSwish', L - 0.22); }
  if (Z.length && a.fnM && K.live(B.indexOf(Z[0])) && due('cr', L)) {
    const m = a.fnM; K.play('fnCrash', L); K.play('dkSlam', L); K.play('dkRoarFire', L, { dur: 1.1 }); K.shake(L, 11, 0.8, { down: true, dir: 0 });
    for (const k of ['fnBreak', 'fnBreakB']) Fx.kind(k, { x: m.x, y: m.y + 2, t0: L, life: 1.15, seed: K.sd(9) });
    Fx.kind('fnBrand', { x: m.x, y: m.y + 4, t0: L, life: 4.2, seed: K.sd(3) }); Fx.kind('fnSnow', { x: m.x, y: m.y, t0: L + 0.1, life: 2.9, seed: K.sd(5) }); Fx.kind('dkWave', { x: m.x, y: m.y + 2, K: [[0, 20], [0.75, 226]], t0: L + 0.02, life: 0.78, seed: 9 });
    K.light(m.x, m.y - 50, 330, L, 0.9, 0.6); K.scat(m.x, m.y - 16, m.y + 4, 22, 210, L, { dir: 0, r: 3 });
  }
  Z.forEach((b, i) => { const p = tmTo(b); if (p && a.fnM && b.grade && due('cz' + i, L)) { Fx.kind('bzRend', { x: p.x, y: p.y, an: -1.2 + 0.5 * i, t0: L, life: 0.42, seed: K.sd(i + 12) }); Fx.kind('bzCrown', { x: p.x, y: p.fy, r: 24, t0: L + 0.05, life: 0.7, seed: K.sd(i + 14) }); K.sparks(p, L, 14, { dy: -1, speed: 210 }); } });
  if (due('ld', L + 0.4)) { K.play('tmStep', L + 0.4); K.thud(S.P.x + 34, S.P.y + 16, L + 0.4); } if (due('rr', L + 0.75)) K.play('dkRoar', L + 0.8); if (due('bo', L + 1.4)) K.play('tmHup', L + 1.4, { soft: true });
};
// how much the lens leaves the top of the picture sharp, 0..1 (js/lens.js): she is up there from the throw until she lands
function fnClearK() {
  const F = View.F, a = F && F === App.F && F.act && fnOf(F); if (!a) return 0; const s = F.t - a.t0, L = a.blows[a.blows.length - 1].L - a.t0;
  return smooth(clamp((s - FN.swing) / 0.5, 0, 1)) * (1 - smooth(clamp((s - L - 0.8) / 0.6, 0, 1)));
}
// their names and health step aside from the run until the dragon has burnt off, so nothing is drawn over it (js/main.js)
ART.tamer.noTag = ART.drake.noTag = (v, t) => { const a = !v.u.down && fnOf(View.F); return !!a && a === View.F.act && t > a.t0 + FN.go && t < a.blows[a.blows.length - 1].L + 1.2; };
// the camera: on the swing; out and up with her; down with the dragon; in on the last of it, slowed
{
  const cam = ART.drake.cineCam, dark = ART.drake.cineDark, r0 = View.rate0, win = (s, a, b, i, o) => smooth(clamp((s - a) / i, 0, 1)) * (1 - smooth(clamp((s - b) / o, 0, 1)));
  ART.drake.cineCam = function (V, a, t, c) {
    if (a.id !== 'dkFinale' || a.blows.length < 4) return cam.call(this, V, a, t, c); if (Settings.motion === 'reduced') return null;
    const S = fnSwing(a), s = t - a.t0, e = a.blows[a.blows.length - 1], L = e.L - a.t0, A = fnApex(a), k = win(s, 0.9, L + 1.35, 0.6, 0.8); if (k <= 0) return null;
    let x = S.P.x - 50, y = S.P.y - 52, z = 1.18; const to = (X, Y, Z, w) => { x = lerp(x, X, w); y = lerp(y, Y, w); z = lerp(z, Z, w); };
    to(A.x - 6, 120, 1.06, smooth(clamp((s - FN.rel) / 0.6, 0, 1))); to(A.x + 2, A.y - A.up - 26, 1.5, win(s, FN.fire[0] - 0.05, FN.down - 0.25, 0.4, 0.4)); to(S.P.x - 100, S.P.y - 80, 1.12, smooth(clamp((s - FN.down) / 0.5, 0, 1)));
    const E = fnGround(a), g = E.L - a.t0, h = E.tgt || a.target, M = a.fnM || h, b = s - L;
    to(h.x + 14, h.y - 84, 1.24, smooth(clamp((s - g + 0.35) / 0.5, 0, 1))); to(h.x + 16, h.y - 98, 1.27, smooth(clamp((s - g - 0.6) / (L - g - 0.9), 0, 1)));          // (on it as it stands, closing slowly while it gathers; thrown back out by the crash)
    to(M.x + 34, M.y - 62, 1.1, smooth(clamp((b + 0.2) / 0.34, 0, 1)));
    return { x: lerp(c.x, x, k), y: lerp(c.y, y, k), z: lerp(c.z, z, k) };
  };
  ART.drake.cineDark = function (V, a, t) { if (a.id !== 'dkFinale' || a.blows.length < 4) return dark.call(this, V, a, t); const s = t - a.t0, L = a.blows[a.blows.length - 1].L - a.t0; const g = fnGround(a).L - a.t0; return 0.28 * win(s, 1.3, FN.rel, 0.6, 0.5) + 0.5 * win(s, FN.rel, L, 0.5, 0.1) + 0.2 * win(s, g + 0.5, L, 0.7, 0.06) + 0.34 * win(s, L + 0.3, L + 0.8, 0.3, 0.9); };          // (darker and darker while it gathers, gone in the light of the crash)
  View.rate0 = function (t) {
    const r = r0.call(this, t), a = this.F && this.F.act; if (!a || a.id !== 'dkFinale' || a.blows.length < 4 || Settings.motion === 'reduced') return r; const s = t - a.t0, L = a.blows[a.blows.length - 1].L - a.t0;
    return r * Math.min(lerp(1, 0.6, win(s, FN.top - 0.2, FN.top + 0.02, 0.1, 0.1)), lerp(1, 0.4, win(s, L + 0.2, L + 0.4, 0.06, 0.25)), lerp(1, 0.6, win(s, L - 0.78, L - 0.6, 0.1, 0.1)));
  };
}
Object.assign(SOUNDS, {
  // all the fire there is, running in: rising, quicker and quicker, and then nothing
  fnGather(S, t, o = {}) { const d = o.dur || 1; S.tone(t, d, { type: 'sawtooth', f0: 48, f1: 170, gain: 0.1, attack: d * 0.8 }); S.tone(t, d, { type: 'sine', f0: 190, f1: 760, gain: 0.05, attack: d * 0.85 }); S.noise(t, d, { filter: 'bandpass', f0: 260, f1: 3400, gain: 0.2, attack: d * 0.9 }); for (let i = 0; i < 12; i++) S.ring(t + d * (1 - Math.pow(1 - i / 12, 1.8)) * 0.96, { f: 700 + i * 120, dur: 0.06, gain: 0.018, parts: [1, 2.4] }); },
  fnCrash(S, t) { S.tone(t, 1.5, { type: 'sine', f0: 92, f1: 24, gain: 0.5, attack: 0.004 }); S.tone(t, 0.5, { type: 'triangle', f0: 190, f1: 40, gain: 0.3, attack: 0.003 }); S.noise(t, 0.9, { filter: 'lowpass', f0: 5200, f1: 180, gain: 0.5, attack: 0.004 }); S.fire(t + 0.05, { dur: 2.1, f0: 900, fp: 3600, f1: 260, gain: 0.34, attack: 0.04, hold: 0.5, lick: 7 }); },
  fnWhir(S, t, o = {}) { const i = o.i || 0, d = o.dur || 0.5; S.swish(t, { dur: d, f0: 180 + 30 * i, fp: 900 + 220 * i, f1: 260, q: 0.8, gain: 0.2 + 0.02 * i, peak: 0.6 }); S.fire(t, { dur: d + 0.2, f0: 260, fp: 1900 + 250 * i, f1: 400, gain: 0.16, attack: 0.08 }); for (let j = 0; j < 4; j++) S.ring(t + d * 0.3 + j * 0.03, { f: 1400 + j * 170, dur: 0.07, gain: 0.02, parts: [1, 2.7] }); },
  fnWyrmCry(S, t, o = {}) { const g = o.big ? 1 : 0.6, d = o.big ? 1.6 : 0.9; S.tone(t, d, { type: 'sawtooth', f0: 130, f1: 64, gain: 0.15 * g, attack: 0.08 }); S.tone(t, d * 0.9, { type: 'sawtooth', f0: 196, f1: 88, gain: 0.1 * g, attack: 0.07 }); S.tone(t, d * 0.8, { type: 'square', f0: 620, f1: 250, gain: 0.035 * g, attack: 0.06 }); S.noise(t, d, { filter: 'bandpass', f0: 1700, f1: 420, gain: 0.2 * g, attack: 0.06 }); S.fire(t, { dur: d + 0.4, f0: 420, fp: 3000, f1: 380, gain: 0.26 * g, attack: 0.05, hold: d * 0.5, lick: 9 }); },
});

// ---------------------------------------------------------------- the rule shown: the chain going, the hook taking
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e);
    if (e.type === 'tmBreak') {
      const D = tmVis('drake'), T = tmVis('tamer'), t = e.t; if (!D || !T) return r;
      const a = tmPt(D, 'collar'), b = tmPt(T, 'handL'), x = (a.x + b.x) / 2, y = Math.max(a.y, b.y) - 4;
      Sfx.play('tmSnap', 0); Sfx.play('dkRoar', 0.35); Fx.kind('tmShards', { x, y, fy: D.u.y, t0: t, life: 2.2 }); Fx.kind('tmPop', { x, y, r: 26, t0: t, life: 0.34 }); Fx.spray({ x, y, ang: 90, spread: 2.6, n: 22, speed: 240, t0: t, tones: ['#ffffff', '#ffe9c0', '#ffa030', '#8a3a1c'] });
      this.lights.push({ x, y, r: 110, col: [255, 210, 150], a: 0.55, t0: t, life: 0.4 }); this.shake = { t0: t, amp: 3.4, dir: 1, len: 0.3 };
      this.num(D.u.down ? T.u : D.u, null, 0, 'THE CHAIN SNAPS', 'weak', t + 0.1);
    }
    if (e.type === 'tmMark' && !e.spent) this.num(e.unit, null, 0, 'HOOKED', 'weak', e.t + 0.3);
    return r;
  };
}

// ================================================================ in and out
// She drives him on from behind: three cracks, three lurches against the chain. Then he roars at them, and she takes a bow.
const TM_IN = [0.55, 1.05, 1.5];
ARRIVE.drake = {
  len: 3.1, keys: [[0, 'arDrag', 0], [0.45, 'arDrag2', 0.35], [0.7, 'arDrag', 0.2, 'out'], [0.95, 'arDrag2', 0.2], [1.2, 'arDrag', 0.2, 'out'], [1.42, 'arDrag2', 0.18], [1.65, 'arDrag', 0.2, 'out'], [2.0, 'fbDraw', 0.3], [2.25, 'arRoar', 0.18, 'in'], [2.65, 'arRoar', 0.1], [3.1, 'idle', 0.42]],
  at(v, s) { const k = TM_IN.reduce((n, c) => n + easeOut(clamp((s - c) / 0.34, 0, 1)) * 0.27, 0.19 * clamp(s / 0.5, 0, 1)); return { dx: LIFE.edge(v, 95) * (1 - Math.min(1, k)) }; },
  cues: TM_IN.map(c => [c + 0.02, (V, v, t) => { Sfx.play('dkStep'); Sfx.play('dkDrag'); Fx.dust({ x: v.x + 20, y: v.u.y, dir: 1, n: 6, t0: t }); V.shake = { t0: t, amp: 1.2, dir: -1, len: 0.12 }; }]).concat([[2.18, (V, v, t) => {
    const x = v.x - 62, y = v.u.y - 70; Sfx.play('dkRoar'); V.shake = { t0: t, amp: 2.4, dir: -1, len: 0.5 }; Fx.kind('bzBelch', { x, y, reach: 44, fall: -10, r: 10, len: 0.25, dir: -1, t0: t + 0.08, life: 0.7, seed: 4 }); V.lights.push({ x, y, r: 100, col: [255, 140, 60], a: 0.5, t0: t, life: 0.6 });
  }]]),
};
{
  const O = -0.24;          // (she starts 0.24 s after him: main.js)
  ARRIVE.tamer = {
    len: 3.1, keys: [[0, 'arWalk', 0]].concat(...TM_IN.map(c => [[c + O - 0.16, 'ckUp', 0.12, 'out'], [c + O - 0.04, 'ckOut', 0.1, 'in'], [c + O + 0.2, 'arWalk', 0.14]]), [[1.75, 'idle', 0.2], [2.2, 'arBow', 0.35, 'out'], [2.6, 'arBow', 0.1], [3.1, 'idle', 0.4]]),
    at(v, s) { return { dx: LIFE.edge(v, 40) * (1 - smooth(clamp(s / 1.6, 0, 1))) }; },
    cues: [].concat(...TM_IN.map((c, i) => [[c + O - 0.13, (V, v, t) => tmCrackAt(v, t + 0.13, i, k => k === 'cs', (n, T, p) => Sfx.play(n, T - t, p))], [c + O, (V, v, t) => tmCrackAt(v, t, i, k => k === 'ck', (n, T, p) => Sfx.play(n, T - t, p))]])),
  };
}
// She staggers as if it were an act, sits down hard, and the whip runs out of her hand along the ground.
FALL.tamer = {
  len: 2.7, lie: 1.5, keys: [[0.14, 'flStag', 0.12, 'out'], [0.3, 'flStag', 0.1], [0.62, 'flStep', 0.28], [1.0, 'flSit', 0.26, 'in'], [1.5, 'flSit', 0.1], [1.9, 'flSet', 0.35], [2.7, 'down', 0.6]],
  cues: [[0.1, () => Sfx.play('tmHup', 0, { hurt: true })], [0.98, (V, v, t) => { Sfx.play('tmSit'); for (const d of [-1, 1]) Fx.dust({ x: v.u.x, y: v.u.y, dir: d, n: 5, t0: t }); V.shake = { t0: t, amp: 1, dir: 1, len: 0.1 }; }], [1.75, () => Sfx.play('tmLinks', 0, { bone: true })]],
};
// He reels, his knees go, his head comes down last; the furnace sinks and goes out, and the smoke of it comes up.
FALL.drake = {
  len: 2.7, lie: 0.9, keys: [[0.16, 'flReel', 0.14, 'out'], [0.34, 'flReel', 0.1], [0.75, 'flStep', 0.34], [1.2, 'flKnee', 0.36, 'in'], [1.7, 'down', 0.42, 'in'], [2.7, 'down', 0.1]],
  cues: [[0.05, () => Sfx.play('dkRoar', 0, { low: true })], [1.18, (V, v, t) => { Sfx.play('dkStep'); V.shake = { t0: t, amp: 2, dir: 1, len: 0.14 }; Fx.dust({ x: v.u.x - 24, y: v.u.y, dir: -1, n: 6, t0: t }); }],
    [1.68, (V, v, t) => { Sfx.play('dkSlam', 0, { soft: true }); V.shake = { t0: t, amp: 3.4, dir: 0, down: true, len: 0.24 }; for (const x of [-40, 0, 30]) for (const d of [-1, 1]) Fx.dust({ x: v.u.x + x, y: v.u.y, dir: d, n: 5, t0: t }); }],
    [2.0, (V, v, t) => { Sfx.play('dkSigh'); Fx.kind('dkSmoke', { x: v.u.x - 34, y: v.u.y - 24, r: 24, up: 46, t0: t, life: 2, seed: 7 }); }]],
};

// ================================================================ sounds: the whip's crack, bones and iron, a big chest and a furnace
Object.assign(SOUNDS, {
  tmCrack(S, t, o = {}) { const k = 1 + 0.07 * (o.i || 0); S.swish(t, { dur: 0.05, f0: 900, fp: 5200, f1: 3000, q: 1, gain: 0.1, peak: 0.8 }); S.burst(t + 0.03, { dur: 0.018, f: 4200 * k, q: 0.7, gain: 0.5 }); S.burst(t + 0.034, { dur: 0.06, f: 1700 * k, q: 0.8, gain: 0.28 }); S.noise(t + 0.05, 0.22, { filter: 'bandpass', f0: 2400 * k, f1: 900, gain: 0.05, attack: 0.004 }); },
  tmSwish(S, t) { S.swish(t, { dur: 0.24, f0: 400, fp: 2600, f1: 1200, q: 1.1, gain: 0.14, peak: 0.75 }); for (let i = 0; i < 5; i++) S.burst(t + 0.02 + i * 0.03, { dur: 0.01, f: 2200 + i * 260, q: 5, gain: 0.03 }); },
  tmFireSwish(S, t) { S.swish(t, { dur: 0.26, f0: 300, fp: 1900, f1: 700, q: 0.8, gain: 0.14, peak: 0.7 }); S.fire(t, { dur: 0.5, f0: 300, fp: 2200, f1: 400, gain: 0.14, attack: 0.04 }); },
  tmLashHit(S, t, o = {}) { const k = 1 - 0.05 * (o.i || 0); S.burst(t, { dur: 0.016, f: 3800 * k, q: 0.7, gain: 0.42 }); S.burst(t + 0.005, { dur: 0.07, f: 1500 * k, q: 0.9, gain: 0.26 }); S.thump(t, { f0: 240, f1: 90, dur: 0.09, gain: 0.16 }); },
  tmLinks(S, t, o = {}) { for (let i = 0; i < 7; i++) S.ring(t + i * 0.035 + (i % 2) * 0.01, { f: (o.bone ? 900 : 1500) + ((i * 37) % 5) * 180, dur: o.bone ? 0.05 : 0.12, gain: 0.035, parts: o.bone ? [1, 2.1] : [1, 2.7, 4.2] }); },
  tmCatch(S, t) { S.fire(t, { dur: 0.7, f0: 260, fp: 2800, f1: 500, gain: 0.24, attack: 0.03, peak: 0.25, lick: 9 }); S.scrape(t, { dur: 0.3, f0: 1600, f1: 2600, q: 4, gain: 0.06, flutter: 60 }); },
  tmWhistle(S, t) { S.tone(t, 0.16, { type: 'sine', f0: 1500, f1: 2300, gain: 0.1, attack: 0.02 }); S.tone(t + 0.14, 0.5, { type: 'sine', f0: 2300, f1: 2350, gain: 0.11, attack: 0.01 }); S.tone(t + 0.6, 0.16, { type: 'sine', f0: 2350, f1: 1700, gain: 0.08, attack: 0.005 }); S.noise(t, 0.7, { filter: 'bandpass', f0: 2300, f1: 2300, gain: 0.02, attack: 0.03 }); },
  tmWhirl(S, t, o = {}) { for (let i = 0; i < 5; i++) S.swish(t + i * 0.14, { dur: 0.16, f0: 300, fp: 900 + i * 180, f1: 400, q: 1, gain: 0.08 + i * 0.012, peak: 0.5 }); S.fire(t, { dur: (o.dur || 0.7) + 0.5, f0: 240, fp: 1700, f1: 700, gain: 0.14, attack: 0.2 }); },
  tmRing(S, t) { S.fire(t, { dur: 0.7, f0: 400, fp: 1900, f1: 600, gain: 0.18, attack: 0.03, lick: 7 }); S.ring(t, { f: 520, dur: 0.5, gain: 0.04, parts: [1, 1.5, 2.7] }); },
  tmHup(S, t, o = {}) { const g = o.soft ? 0.05 : 0.09, f = o.hurt ? 420 : 340; S.tone(t, 0.09, { type: 'sawtooth', f0: f, f1: f * (o.hurt ? 0.7 : 1.5), gain: g, attack: 0.01 }); S.tone(t, 0.1, { type: 'triangle', f0: f * 2, f1: f * 2.6, gain: g * 0.6, attack: 0.01 }); S.noise(t, 0.08, { filter: 'highpass', f0: 2200, f1: 3400, gain: 0.02, attack: 0.01 }); },
  tmStep(S, t) { S.thump(t, { f0: 150, f1: 70, dur: 0.07, gain: 0.1 }); S.debris(t, 3, 0.06, 1400, 2800, 0.02); },
  tmSit(S, t) { S.thump(t, { f0: 130, f1: 50, dur: 0.16, gain: 0.22 }); S.debris(t + 0.02, 6, 0.16, 1000, 2400, 0.04); },
  tmDraw(S, t) { S.scrape(t, { dur: 0.2, f0: 700, f1: 1900, q: 4, gain: 0.07, flutter: 30 }); },
  tmHook(S, t) { S.ring(t, { f: 980, dur: 0.35, gain: 0.12, parts: [1, 2.4, 3.8] }); S.burst(t, { dur: 0.02, f: 2600, q: 1, gain: 0.22 }); S.thump(t + 0.12, { f0: 180, f1: 70, dur: 0.12, gain: 0.18 }); },
  tmTaut(S, t) { S.ring(t, { f: 190, dur: 0.7, gain: 0.14, parts: [1, 2.1, 3.3, 5.2] }); S.burst(t, { dur: 0.03, f: 2200, q: 1, gain: 0.25 }); for (let i = 0; i < 6; i++) S.ring(t + i * 0.03, { f: 1300 + i * 140, dur: 0.08, gain: 0.04, parts: [1, 2.7] }); },
  tmSnap(S, t) { S.burst(t, { dur: 0.03, f: 3200, q: 0.7, gain: 0.5 }); S.ring(t, { f: 640, dur: 1.1, gain: 0.2, parts: [1, 2.3, 3.7, 5.9] }); S.thump(t, { f0: 200, f1: 50, dur: 0.22, gain: 0.35 }); for (let i = 0; i < 9; i++) S.ring(t + 0.25 + i * 0.07, { f: 1500 + ((i * 53) % 7) * 160, dur: 0.14, gain: 0.04, parts: [1, 2.7, 4.2] }); },
  tmIronHit(S, t, o = {}) { S.burst(t, { dur: 0.03, f: 2000, q: 0.9, gain: 0.3 }); S.ring(t, { f: 420 - 40 * (o.i || 0), dur: 0.4, gain: 0.12, parts: [1, 2.3, 3.9, 5.1] }); S.thump(t, { f0: 170, f1: 55, dur: 0.16, gain: 0.26 }); },
  dkStep(S, t) { S.thump(t, { f0: 88, f1: 38, dur: 0.17, gain: 0.24 }); S.debris(t + 0.01, 5, 0.1, 900, 2200, 0.035); },
  dkDrag(S, t) { S.scrape(t, { dur: 0.35, f0: 500, f1: 900, q: 2, gain: 0.1, flutter: 35 }); S.noise(t, 0.35, { filter: 'lowpass', f0: 900, f1: 300, gain: 0.06, attack: 0.03 }); },
  dkHuff(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 500, f1: 260, gain: 0.1, attack: 0.05 }); S.tone(t, 0.3, { type: 'sawtooth', f0: 74, f1: 60, gain: 0.04, attack: 0.05 }); },
  dkSigh(S, t) { S.noise(t, 1.2, { filter: 'bandpass', f0: 420, f1: 140, gain: 0.12, attack: 0.15 }); S.tone(t, 1.0, { type: 'sawtooth', f0: 62, f1: 40, gain: 0.04, attack: 0.1 }); },
  dkGrunt(S, t) { S.tone(t, 0.2, { type: 'sawtooth', f0: 110, f1: 66, gain: 0.12, attack: 0.01 }); S.noise(t, 0.16, { filter: 'bandpass', f0: 700, f1: 300, gain: 0.1, attack: 0.01 }); },
  dkGrowl(S, t) { for (let i = 0; i < 12; i++) S.tone(t + i * 0.07, 0.07, { type: 'sawtooth', f0: 64 + (i % 3) * 5, f1: 56, gain: 0.07 * Math.sin((i + 1) / 13 * Math.PI), attack: 0.01 }); S.noise(t, 0.8, { filter: 'bandpass', f0: 300, f1: 240, gain: 0.06, attack: 0.2 }); },
  dkRoar(S, t, o = {}) { const d = o.short ? 0.6 : 1.1, k = o.low ? 0.75 : 1; S.tone(t, d, { type: 'sawtooth', f0: 92 * k, f1: 58 * k, gain: 0.16, attack: 0.06 }); S.tone(t, d * 0.9, { type: 'sawtooth', f0: 139 * k, f1: 80 * k, gain: 0.09, attack: 0.05 }); S.tone(t, d * 0.7, { type: 'square', f0: 370 * k, f1: 190 * k, gain: 0.03, attack: 0.05 }); S.noise(t, d, { filter: 'bandpass', f0: 1100 * k, f1: 380 * k, gain: 0.2, attack: 0.05 }); },
  dkBite(S, t) { S.burst(t, { dur: 0.025, f: 1700, q: 1.2, gain: 0.4 }); S.thump(t, { f0: 210, f1: 58, dur: 0.18, gain: 0.36 }); S.burst(t + 0.02, { dur: 0.06, f: 700, q: 1, gain: 0.2 }); },
  dkDraw(S, t, o = {}) { S.swell(t, o.dur || 0.7, { f0: 120, f1: 900, gain: 0.2 }); S.tone(t, o.dur || 0.7, { type: 'sawtooth', f0: 46, f1: 92, gain: 0.06, attack: 0.3 }); },
  dkRoarFire(S, t, o = {}) { const d = o.dur || 1; S.thump(t, { f0: 150, f1: 40, dur: 0.3, gain: 0.3 }); S.fire(t, { dur: d + 0.5, f0: 420, fp: 2600, f1: 420, gain: 0.34, attack: 0.04, hold: d * 0.8, lick: 10 }); S.noise(t, d + 0.1, { filter: 'lowpass', f0: 600, f1: 420, gain: 0.16, attack: 0.04 }); S.tone(t, d, { type: 'sawtooth', f0: 70, f1: 60, gain: 0.06, attack: 0.04 }); },
  dkPulse(S, t, o = {}) { S.thump(t, { f0: 150, f1: 48, dur: 0.2, gain: 0.24 + 0.04 * (o.i || 0) }); S.fire(t, { dur: 0.35, f0: 500, fp: 3000, f1: 500, gain: 0.16, attack: 0.01, peak: 0.1 }); },
  dkTurn(S, t) { S.swish(t, { dur: 0.5, f0: 130, fp: 520, f1: 200, q: 0.8, gain: 0.16, peak: 0.6 }); S.scrape(t + 0.1, { dur: 0.3, f0: 500, f1: 800, q: 2, gain: 0.07, flutter: 30 }); },
  dkCreak(S, t) { S.scrape(t, { dur: 0.4, f0: 240, f1: 420, q: 6, gain: 0.07, flutter: 18 }); S.swell(t, 0.5, { f0: 100, f1: 420, gain: 0.08 }); },
  dkWhoosh(S, t, o = {}) { S.swish(t, { dur: o.light ? 0.2 : 0.26, f0: 160, fp: o.light ? 1100 : 760, f1: 240, q: 0.8, gain: o.light ? 0.16 : 0.26, peak: 0.75 }); },
  dkSlam(S, t, o = {}) { const g = o.soft ? 0.6 : 1; S.thump(t, { f0: 130, f1: 26, dur: 0.55, gain: 0.55 * g }); S.burst(t, { dur: 0.05, f: 900, q: 0.8, gain: 0.35 * g }); S.noise(t, 0.6, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.26 * g, attack: 0.005 }); S.debris(t + 0.04, 22, 0.6, 500, 2600, 0.08 * g); },
  dkRing(S, t) { S.thump(t, { f0: 120, f1: 44, dur: 0.22, gain: 0.26 }); S.debris(t, 12, 0.3, 700, 2600, 0.06); },
  dkBeat(S, t, o = {}) { S.swish(t, { dur: 0.32, f0: 110, fp: 620 + 60 * (o.i || 0), f1: 170, q: 0.7, gain: 0.3, peak: 0.4 }); S.thump(t + 0.04, { f0: 100, f1: 40, dur: 0.2, gain: 0.22 }); },
  dkGustHit(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 1300, f1: 400, gain: 0.2, attack: 0.008 }); S.thump(t, { f0: 140, f1: 56, dur: 0.16, gain: 0.22 }); S.debris(t + 0.03, 9, 0.3, 1200, 3200, 0.04); },
  dkThrough(S, t) { S.swish(t, { dur: 0.36, f0: 240, fp: 1500, f1: 400, q: 0.8, gain: 0.2, peak: 0.4 }); S.fire(t, { dur: 0.6, f0: 500, fp: 2800, f1: 400, gain: 0.22, attack: 0.02 }); },
  dkFall(S, t) { S.tone(t, 0.95, { type: 'sine', f0: 520, f1: 90, gain: 0.06, attack: 0.25 }); S.swell(t, 0.9, { f0: 200, f1: 1600, gain: 0.2 }); },
  dkHorn(S, t, o = {}) { S.thump(t, { f0: 190, f1: 48, dur: 0.24, gain: 0.4 }); S.burst(t, { dur: 0.035, f: 1300 + 120 * (o.i || 0), q: 1, gain: 0.3 }); S.debris(t + 0.02, 7, 0.2, 900, 2600, 0.05); },
  dkHack(S, t) { S.tone(t, 0.16, { type: 'sawtooth', f0: 96, f1: 70, gain: 0.09, attack: 0.01 }); S.burst(t, { dur: 0.08, f: 520, q: 1.4, gain: 0.16 }); S.fire(t + 0.05, { dur: 0.2, f0: 260, fp: 700, f1: 300, gain: 0.06, attack: 0.03 }); },
  dkSpit(S, t) { S.burst(t, { dur: 0.07, f: 640, q: 1, gain: 0.26 }); S.swish(t, { dur: 0.4, f0: 260, fp: 900, f1: 300, q: 0.9, gain: 0.14, peak: 0.3 }); S.fire(t, { dur: 0.6, f0: 300, fp: 1500, f1: 500, gain: 0.12, attack: 0.03 }); },
  dkSizzle(S, t) { S.noise(t, 0.9, { filter: 'highpass', f0: 4200, f1: 6000, gain: 0.04, attack: 0.02 }); },
});
