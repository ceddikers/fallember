'use strict';
// THE LAMP-TAIL's body (moves: lamptail-moves.js; effects: lamptail-fx.js). The look picked 2026-12-19 (C, the Glass Eel: tools/stair-beasts.js,
// docs/look/foes/area3act1/5-lamp-tail.png). One long spine carries everything: the glass body over it, the bones inside, the four wings, the lamp on
// the end. The spine is a mix of four shapes, so it's always one animal moving and never parts.
//
// Pose channels (x+ toward the party):
//   hov   how high it lies on the air      pit  the whole of it turned (plus: nose down)      bx  it shifted along
//   st    0 coiled as it waits .. 1 stretched out straight      sc  curled over its own head, tail up      wh  the tail through in front
//   wv    how much it swims as it goes      fl  facing the party      wl  its wings' reach      wa  its wings thrown forward (+) or swept back (-)
//   fa    how hard it beats them      jw  its jaw      tl  the lamp: 0 dark, 1 lit, above 1 blazing      hd  its head's own tilt
// and worked out as it goes (state()): ph (its swimming), wb (its wingbeat), rn (the lights running down it)

const LMTK = { pal: {}, ramps: { fin: ['#1c3c50', '#3c7c90', '#84d0d0', '#f0ffff'], finF: ['#142c3c', '#2c5c6c', '#5c9ca4', '#a8dce0'], bone: ['#3c6474', '#8cc0c8', '#d8f8f4', '#ffffff'], lamp: ['#e08020', '#ffc04c', '#ffe890', '#fffce8'], dark: ['#1c120c', '#3a281c', '#5c4430', '#a08060'], eye: ['#7a3808', '#ffa830', '#fff0b0', '#ffffff'] } };
const LMT_T = ['#0a1a24', '#143444', '#245868', '#408890', '#7cc8c8', '#dcfcf8'].map(PK), LMT_N = 30;
const LMT_BASE = { adv: 0, hov: 36, pit: 0, bx: 0, st: 0, sc: 0, wh: 0, wv: 1, fl: 1, wl: 1, wa: 0, fa: 1, jw: 0, tl: 1, hd: 0, ph: 0, wb: 0, rn: 0, rs: 1 };
const LMT_POSES = (function () {
  const b = (o, from = LMT_BASE) => Object.assign({}, from, o), P = { idle: b({}) }; P.home = P.idle;
  // ---- Dive. Up and back on its tail; the light runs down it; over the top, and down with everything behind it
  P.dvRise = b({ hov: 66, pit: -24, bx: -10, st: 0.3, fa: 1.8, wa: 0.3, wl: 1.1, hd: 12 });
  P.dvHang = b({ hov: 72, pit: -34, bx: -14, st: 0.18, fa: 0.4, wa: 0.6, wl: 1.18, tl: 1.5, hd: 26, jw: 0.2 }, P.dvRise);
  P.dvTip = b({ adv: 0.1, hov: 74, pit: 14, bx: -6, st: 0.6, wa: 0, tl: 1.5, hd: 8, fa: 0 }, P.dvRise);
  P.dvHit = b({ adv: 1, hov: 15, pit: 20, st: 1, wa: -1, wl: 0.8, fa: 0, jw: 1, tl: 1.5, hd: -8, wv: 0.5 });
  P.dvThru = b({ bx: 10, hov: 13, pit: 2, hd: 4, jw: 0.3 }, P.dvHit);
  P.dvClimb = b({ adv: 1, hov: 44, pit: -42, st: 0.6, wa: 0.5, wl: 1.12, fa: 1.6, bx: -8 });
  P.lmHome = b({ hov: 54, pit: 4, st: 0.7, fl: 0, fa: 1.4, wa: -0.2 });
  // ---- Pull Up. The same three, with the lamp dark
  for (const k of ['dvRise', 'dvHang', 'dvTip']) P[k + 'D'] = b({ tl: 0 }, P[k]);
  P.puStop = b({ adv: 0.86, hov: 30, pit: -46, st: 0.35, wh: 0.35, wa: 1.1, wl: 1.3, fa: 0.3, tl: 0, hd: 34, bx: -8 });
  P.puHang = b({ adv: 0.86, hov: 33, pit: -22, st: 0, wh: 0, wa: 0.5, wl: 1.15, fa: 1.8, tl: 0, hd: 14, bx: -6, jw: 0.35 });
  P.puCoil = b({ adv: 0.84, hov: 31, pit: -14, st: 0, wa: 0.2, fa: 0, bx: -14, jw: 1, hd: 6, tl: 0.6 }, P.puHang);
  P.puBite = b({ adv: 1, hov: 17, pit: 6, st: 0.75, wa: -0.6, fa: 0, bx: 2, jw: 0.1, hd: 4, tl: 1.2 });
  P.puBiteF = b({ bx: 6, hov: 16, pit: 10, jw: 0, hd: 12 }, P.puBite);
  // ---- Wing Clip. Down almost to the boards, past with a wing out, a tight turn behind, and through again
  P.clSet = b({ hov: 44, pit: -12, bx: -8, st: 0.2, wa: 0.3, fa: 1.5 });
  P.clLow = b({ hov: 13, pit: 10, bx: -12, st: 0.65, wa: -0.4, fa: 0.5, hd: -8 });
  P.clCut = b({ adv: 1, hov: 18, pit: -3, st: 1, wa: 0.15, wl: 1.4, fa: 0, hd: 0, wv: 0.6 });
  P.clPast = b({ adv: 1.32, hov: 28, pit: -14, wa: -0.3, wl: 1.1 }, P.clCut);
  P.clTurn = b({ adv: 1.5, hov: 48, pit: -34, st: 0.4, wa: 0.6, wl: 1.15, fa: 1.4 });
  P.clTurnB = b({ adv: 1.46, hov: 44, pit: 16, st: 0.7, wa: 0, fl: 0, fa: 0.6 });
  P.clBack = b({ adv: 1, bx: 4, hov: 19, pit: -2, st: 1, wa: 0.15, wl: 1.4, fl: 0, fa: 0, wv: 0.6 });
  P.clBackF = b({ adv: 0.66, hov: 28, pit: -12, wa: -0.3, wl: 1.1 }, P.clBack);
  // ---- Circle. High over them, and down tail first on each
  P.crUp = b({ adv: 0.25, hov: 70, pit: -12, st: 0.6, fa: 1.6, wa: 0 });
  P.crOver = b({ adv: 1, hov: 62, pit: 8, st: 0.5, sc: 0.35, fa: 0.8, wa: 0.4, hd: -10, tl: 1.2 });
  P.crDip = b({ adv: 1, hov: 24, pit: -8, st: 0, sc: 0, wh: 1, fa: 0, wa: 0.9, wl: 1.2, hd: 16, tl: 1.3 });
  P.crThru = b({ hov: 22, pit: -20, wh: 1.05 }, P.crDip);
  // ---- Lamp Out. In over you; curled like a scorpion with the light out; the lamp swung down on the end of all of it
  P.loCome = b({ adv: 1, hov: 40, pit: -8, st: 0.4, sc: 0.3, fa: 1.4, tl: 0.5 });
  P.loCurl = b({ adv: 1, hov: 34, pit: -4, sc: 1, bx: -8, fa: 1, wa: 0.3, tl: 0, hd: 8 });
  P.loCurlB = b({ hov: 42, pit: -26, sc: 1.1, bx: -16, wa: 0.8, wl: 1.2, fa: 0.3, jw: 0.5, hd: 20 }, P.loCurl);
  P.loWhip = b({ adv: 1, hov: 24, pit: 14, sc: 0, wh: 1.1, bx: -4, fa: 0, wa: -0.4, tl: 1.5, hd: -14 });
  P.loWhipF = b({ hov: 21, pit: 20, wh: 1.15, tl: 0 }, P.loWhip);
  P.loRest = b({ adv: 1, hov: 30, pit: -10, bx: -12, fa: 1.5, tl: 0, hd: 10 });
  // ---- aimed at, dazed, coming in, falling
  P.guard = b({ hov: 42, pit: -16, bx: -6, st: 0, sc: 0.25, wa: 0.7, wl: 1.12, hd: 16, jw: 0.4 });
  P.daze = b({ hov: 12, pit: 10, st: 0.15, fa: 0.3, wa: -0.6, wl: 0.85, tl: 0.35, hd: 20, jw: 0.3 });
  P.arFly = b({ hov: 84, pit: 12, st: 0.95, fa: 1, wa: -0.3 });
  P.arSwoop = b({ hov: 26, pit: 2, st: 1, fa: 0, wa: -0.7 });
  P.arRear = b({ hov: 52, pit: -38, st: 0.2, wa: 0.9, wl: 1.25, fa: 0.4, jw: 0.8, hd: 22, tl: 1.5 });
  P.flHit = b({ hov: 44, pit: -50, st: 0.3, wh: 0.3, wa: 1, fa: 0, jw: 1, tl: 1.4, hd: 20 });
  P.flDrop = b({ hov: 14, pit: 26, st: 0.4, wa: 1.2, wl: 0.9, fa: 0, tl: 0.3, hd: 10 });
  P.flLie = b({ hov: 4, pit: 0, st: 0.82, wa: -0.9, wl: 0.7, fa: 0, tl: 0, hd: 10, wv: 0.5 });
  return P;
})();

const LMT_SH = (function () {
  const along = (P, n) => { const Q = clbSmooth(clbP(P), 8), L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i].x - Q[i - 1].x, Q[i].y - Q[i - 1].y)); const T = L[L.length - 1]; let j = 1; return Array.from({ length: n }, (_, i) => { const d = i / (n - 1) * T; while (j < L.length - 1 && L[j] < d) j++; return clbMix(Q[j - 1], Q[j], (d - L[j - 1]) / (L[j] - L[j - 1] || 1)); }); };
  return { co: along([[27, -30], [12, -31], [-3, -22], [-3, -6], [12, 4], [23, 15], [17, 29], [-2, 34], [-22, 31], [-36, 20], [-38, 8]], LMT_N),
    st: along([[46, 0], [24, -2], [0, 1], [-26, -1], [-58, 0]], LMT_N), sc: along([[22, 12], [8, 16], [-10, 13], [-24, 2], [-27, -16], [-14, -31], [8, -35], [26, -28]], LMT_N),
    wh: along([[-2, -24], [-14, -18], [-18, -4], [-10, 9], [8, 14], [28, 11], [48, 4]], LMT_N) };
})();
// the bones for a pose: the spine (head first), how thick it is along the way, the head's frame, the wings, the lamp
function lmtRig(p) {
  const st = clamp(p.st, 0, 1), sc = Math.max(0, p.sc), wh = Math.max(0, p.wh), co = Math.max(0, 1 - st - sc - wh), sum = co + st + sc + wh, f = clbFrame({ x: p.bx, y: -p.hov - 10 }, p.pit), S = [];
  for (let i = 0; i < LMT_N; i++) { const k = i / (LMT_N - 1), q = { x: 0, y: 0 }; for (const [n, w] of [['co', co], ['st', st], ['sc', sc], ['wh', wh]]) if (w > 0) { q.x += LMT_SH[n][i].x * w / sum; q.y += LMT_SH[n][i].y * w / sum; } const a = p.wv * (2 + 4.5 * k) * (0.5 + 0.8 * st) * Math.sin(p.ph - k * 7) * Math.min(1, k * 4); S.push(f(q.x + a * (1 - st) * 0.6, q.y + a)); }
  for (const q of S) q.y = Math.min(q.y, -3);
  const r = S.map((_, i) => { const k = i / (LMT_N - 1); return 1.5 + 5.6 * Math.pow(1 - k, 0.7) * Math.min(1, 0.55 + k * 5); }), ha = p.pit + p.hd - 8 * (1 - st), h = castAt(S[0], ha), n = LMT_N - 1, e = S[n], b = S[n - 2], L = Math.hypot(e.x - b.x, e.y - b.y) || 1;
  const beat = 26 * p.wb, sw = clamp(st - p.wa, -0.6, 1.2), wing = [[6, lerp(-118, -165, sw) - beat, 28, 'finF'], [10, lerp(-164, -176, sw) - beat * 0.7, 21, 'finF'], [6, lerp(-62, -215, sw) + beat, 26, 'fin'], [15, lerp(-14, -205, sw) + beat * 0.7, 19, 'fin']];
  return { S, r, h, ha, wing, mouth: h(17, 2), lamp: { x: e.x + (e.x - b.x) / L * 5, y: Math.min(-5, e.y + (e.y - b.y) / L * 5) }, mid: S[10] };
}
ART.lamptail = {
  rest: 'idle', facing: 'left', poses: LMT_POSES, mass: 0.7, floats: true, hz: 60, hitY: 30, hitX: 6, front: 20, tall: 92, wide: 70, tagUp: 34, face: { x: 34, y: -77, size: 32 }, noSwing: true,
  shoulder: p => ({ x: -4, y: -p.hov - 18 }),
  hurt: (h, p) => ({ pit: p.pit - 20, hd: p.hd + 22, jw: 1, wa: p.wa + 0.8, wl: 1.2, st: p.st * 0.6, wv: 2, fa: 0.2 }),
  // Lying on the warm air: it rises and sinks with it, its coils slide round after each other, and now and then it turns its head to look at its own light
  idle(p, t, id, c) {
    const v = c && c.lmtV, M = clbMind(v, t, c, false), q = t + id * 1.9, K = ['hov', 'pit', 'bx', 'st', 'sc', 'wa', 'wl', 'hd', 'jw', 'fa', 'tl'], still = (1 - M.aim) * (1 - M.dz);
    p.hov += 4 * Math.sin(q * 1.3); p.bx += 3 * Math.sin(q * 0.8); p.pit += 4 * Math.sin(q * 1.3 + 1.2); p.hd += 5 * Math.sin(q * 0.9);
    const look = castBump(q % 10, 5, 7.4, 0.5, 0.5) * still; p.hd += 34 * look; p.sc += 0.22 * look; p.pit -= 8 * look; p.tl += 0.5 * look * Math.abs(Math.sin(q * 5)); p.jw += 0.5 * castBump(q % 10, 8, 8.6, 0.2, 0.2) * still;
    clbMixIn(p, LMT_POSES.guard, M.aim, K); if (M.dz > 0) { clbMixIn(p, LMT_POSES.daze, M.dz, K); p.pit += 10 * Math.sin(t * 2.1) * M.dz; p.hov += 3 * Math.sin(t * 1.4) * M.dz; p.tl += 0.3 * (hash2(Math.floor(t * 9), 1, 2) < 0.4 ? 1 : 0) * M.dz; }
  },
  state(v, p, t, a) {
    const S = v.lmtS || (v.lmtS = { t, ph: 0, wb: 0, rn: 0, x: v.x, tl: p.tl }), dt = clamp(t - S.t, 0, 0.1), far = Math.min(40, Math.abs(v.x - S.x)); S.t = t; S.x = v.x; const mine = a && a.actor === v.u;
    S.ph += dt * 3.2 + far * 0.06; S.wb += dt * (4 + 9 * clamp(p.fa - 0.5, 0, 1.5)); S.rn = (S.rn + dt * (mine && /^lmtDive$/.test(a.id) && t < a.blows[0].L ? 2.6 : 0.45)) % 1; S.tl += (p.tl - S.tl) * clamp(dt * 16, 0, 1);
    p.ph = Math.round(S.ph * 24) / 24; p.wb = Math.round(Math.sin(S.wb) * clamp(p.fa, 0, 1.4) * 16) / 16; p.rn = Math.round(S.rn * 60) / 60; p.tl = v.u.down ? Math.min(S.tl, p.tl) : S.tl;
    const G = v.lmtG = lmtRig(p), w = clbWorld(v), L = v.lmtTr || (v.lmtTr = []); v.lmtLamp = w(G.lamp); v.lmtMouth = w(G.mouth); v.lmtTip = w(castAt(G.S[G.wing[2][0]], G.wing[2][1])(G.wing[2][2] * p.wl)); v.lmtP = p;
    L.push({ t, p: v.lmtLamp, lit: p.tl }); while (L.length && (L[0].t < t - 0.5 || L[0].t > t)) L.shift(); { const r = w(G.S[G.wing[2][0]]), q = v.lmtTip; clbTrail(v, t, r && q ? { x: lerp(r.x, q.x, 0.72), y: lerp(r.y, q.y, 0.72) } : r, q); }          // (the outer quarter of the wing: from the root it was a green sheet over whoever was under it)
  },
  draw(p, st, o = {}) {
    castRamps(LMTK); const R = LMTK.R, G = lmtRig(p), S = G.S, n = S.length, lit = p.tl; prBegin(-84, -128 - Math.max(0, Math.round(p.hov - 60)), 84, 16);
    const wing = ([i, ang, l, W]) => { const b = S[i]; for (let k = 0; k < 7; k++) { const t = k / 6, u = castAt(b, ang + (t - 0.5) * 66 * (0.6 + 0.4 * p.wl)), L = l * p.wl * (0.62 + 0.42 * Math.sin((t * 0.75 + 0.2) * Math.PI)); prPart(); prNoRim(); prPoly([u(0, -1), u(L * 0.6, -2.4), u(L), u(L * 0.6, 2.2), u(0, 1)], R[W], 0.6); prLine(u(1), u(L - 1), R[W].h, true); } };
    wing(G.wing[0]); wing(G.wing[1]);
    // the lamp
    { const q = G.lamp, r = 5 + (lit > 1 ? 1.4 * (lit - 1) : 0), on = lit > 0.5; prPart(); prNoRim(); prEll(q, r, r * 1.08, on ? R.lamp : R.dark); if (on) { const H = { d: R.lamp.h, m: R.lamp.h, l: R.lamp.h, h: R.lamp.h, sep: R.lamp.l }; prEll(clbOff(q, 0, 0.4), r * 0.55, r * 0.6, H); for (let i = 0; i < 10; i++) { const u = castAt(q, i * 36 + 9 + p.rn * 360); clbSpeck(u(r + 2 + (i % 2) * 2 + 2 * Math.max(0, lit - 1)), R.lamp[i % 2 ? 'm' : 'l']); } } else { prDot(clbOff(q, -r * 0.4, -r * 0.4), R.dark.h); if (lit > 0.15) prDot(q, R.lamp.d); } }
    clbLimb(S, G.r, (x, y, l) => LMT_T[clamp(Math.round(l * 3.4 + (hash2(x, y, 5) < 0.07 ? 1 : 0)), 0, 5)]);
    for (let i = 2; i < n - 1; i++) { prLine(S[i], S[i + 1], R.bone.m, true); if (i % 2 === 0) { const b = S[i + 1], L = Math.hypot(b.x - S[i].x, b.y - S[i].y) || 1, nx = -(b.y - S[i].y) / L, ny = (b.x - S[i].x) / L, w = G.r[i] * 0.72; prLine(clbOff(S[i], nx * w, ny * w), clbOff(S[i], -nx * w, -ny * w), R.bone.d, true); } }
    if (lit > 0.4) for (let j = 0; j < 5; j++) { const k = 4 + ((j / 5 + p.rn) % 1) * (n - 6), i = Math.floor(k), q = clbMix(S[i], S[i + 1], k - i), w = lit > 1.1 ? 2 : 1.4; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.hypot(x, y) <= w) { const z = clbOff(q, x, y); prLine(z, z, R.lamp[Math.hypot(x, y) < 0.8 ? 'h' : 'l'], true); } }
    wing(G.wing[2]); wing(G.wing[3]);
    const h = G.h, j = castAt(h(2, 3), G.ha + 30 * p.jw); for (const s of [-1, 1]) { const q = clbCurve(h(10, s * 2), G.ha + 128 + 62 * p.st + s * 20 + 10 * Math.sin(p.ph), 9, 3, 0.5 * (1 - p.st), 12, s + p.ph); prPart(); prNoRim(); prChain(q, q.map((_, i) => 0.9 - i * 0.05), R.bone); }
    clbLimb([j(0), j(14, 1.6)], [2.4, 1.2], clbFur(LMT_T, 0, 9, 8)); clbLimb([h(-2), h(9, -1), h(18, 1)], [6.6, 5, 1.8], clbFur(LMT_T, 0, 8, 8)); clbTeeth(h(7, 2.8), h(18, 2.6), 7, 2.4, 1);
    prPart(); prNoRim(); prEll(h(5.5, -2.4), 2.7, 2.7, R.eye); prDot(h(6, -2.4), CLB_HOLE); prDot(h(6, -1.6), CLB_HOLE); prDot(h(4.6, -3.6), PK('#ffffff'));
    sprKeep(st, true, o.tint, '#d8fffc');
  },
};
smoothArt(ART.lamptail, { lag: { hd: 0.03, wa: 0.02 }, hold: { hov: 0.6 } });
ART.lamptail.glowOf = function (v, t, out) { const k = v.lmtP ? v.lmtP.tl : 0; if (!(v.alpha > 0) || k < 0.3 || !v.lmtLamp) return; out.push({ x: v.lmtLamp.x, y: v.lmtLamp.y, r: 26 + 16 * k, col: [255, 200, 110], a: 0.12 + 0.12 * k }); };
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.lamptail = { slant: 0.1, line: '#0a1a24', drop: '#143444', fill: ['#ffffff', '#dcfcf8', '#7cc8c8', '#408890', '#1c3c50'] };
{
  const ic0 = View.idleCtx;
  View.idleCtx = function (v) { const c = ic0.call(this, v); if (v.u.kind === 'lamptail') c.lmtV = v; return c; };
}
