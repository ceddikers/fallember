'use strict';
// THE COLD BLADES, drawn: the heron, its effects, sounds, entrance and fall (moves: coldblades-moves.js). The look picked 2026-12-19 (C, the Heron:
// docs/look/foes/area3act2/8-cold-blades.png): a bird made of nothing but old swords.
//
// Pose channels (x+ toward the party, from its feet):
//   bx by  the middle of its body     bt  its body turned (plus: nose down)     na nb  the near wing: which way its first and its last sword point
//   fa fb2  the far wing     ws  how far the wing is opened along its arm     hx hy ha  the beak     ll  its legs: 0 under it, 1 trailing, 2 one kicked out
//   li  the light down its sword     gone  0 all here .. 1 it has come apart (the effects have the swords)

const CBL_POSES = (function () {
  const b = edgPoser({ adv: 0, fl: 1, jy: 0, bx: 0, by: -42, bt: 0, na: 112, nb: 186, fa: 128, fb2: 196, ws: 0, hx: 18, hy: -76, ha: 22, ll: 0, li: 0.7, gone: 0, sw: 0, tm: 0, lean: 0, tip: 0, drop: 0, kx: 0, ky: 0 }), P = { idle: b({}) }; P.home = P.idle;
  P.cbCrouch = b({ adv: 0.06, by: -33, bt: 14, na: 130, nb: 200, hx: 14, hy: -58, ha: 34, ws: 0.2 });
  P.cbUp = b({ adv: 0.9, jy: 22, by: -42, bt: -22, na: -150, nb: -64, fa: -158, fb2: -84, ws: 1, hx: 30, hy: -64, ha: 10, ll: 1 });
  P.cbBeat = b({ adv: 1, jy: 0, by: -34, bt: 10, na: 26, nb: 96, fa: -150, fb2: -80, ws: 1, hx: 34, hy: -50, ha: 20, ll: 1 });          // (2026-12-22: the wings come down to where they stand; they beat the air over their heads)
  P.cbBeatF = b({ na: 60, nb: 130, jy: 3 }, P.cbBeat);
  P.cbUpB = b({ jy: 16, na: 70, nb: 140, fa: -134, fb2: -60 }, P.cbBeat);
  P.cbBeatB = b({ jy: 0, by: -30, na: 92, nb: 160, fa: 48, fb2: 116, bt: 14 }, P.cbBeat);
  P.cbBeatBF = b({ jy: 3, na: 100, nb: 170, fa: 62, fb2: 130 }, P.cbBeatB);
  P.cbDraw = b({ adv: 0.86, jy: 16, by: -44, bt: -26, na: -140, nb: -70, fa: -150, fb2: -90, ws: 1, hx: 2, hy: -82, ha: -8, ll: 1, li: 1 });
  P.cbStab = b({ adv: 1, jy: 0, by: -32, bt: 18, na: 196, nb: 156, fa: 200, fb2: 160, ws: 0.7, hx: 34, hy: -30, ha: 16, ll: 1, li: 1 });
  P.cbHop = b({ adv: 1, jy: 8, by: -42, bt: -8, na: 150, nb: 220, fa: 160, fb2: 226, ws: 0.8, hx: 14, hy: -72 });
  P.cbHome = b({ adv: 0.3, jy: 44, by: -42, bt: -10, na: -140, nb: -70, fa: -150, fb2: -86, ws: 1, hx: 26, hy: -62, ha: 8, ll: 1 });
  P.cbHopA = b({ adv: 0.8, jy: 22, by: -42, bt: -10, na: -150, nb: -80, fa: -158, fb2: -90, ws: 0.9, hx: 22, hy: -70, ll: 1 });
  P.cbLift = b({ adv: 1, by: -46, bt: -16, na: 160, nb: 232, fa: 170, fb2: 236, ws: 0.9, hx: 6, hy: -80, ha: 6, ll: 2, kx: 6, ky: -30 });
  P.cbKick = b({ adv: 1, by: -44, bt: -24, na: 140, nb: 214, fa: 150, fb2: 220, ws: 0.9, hx: -2, hy: -74, ha: -4, ll: 2, kx: 44, ky: -34 });
  P.cbKickF = b({ kx: 46, ky: -48, bt: -30 }, P.cbKick);
  P.cbOpen = b({ by: -46, bt: -14, na: -150, nb: -84, fa: -162, fb2: -100, ws: 1, hx: 14, hy: -80, ha: -14, li: 1 });
  P.cbSend = b({ by: -48, bt: -18, na: -126, nb: -66, fa: -140, fb2: -80, ws: 1, hx: 10, hy: -86, ha: -34, li: 1 });
  P.cbNod = b({ by: -42, hx: 20, hy: -68, ha: 34, bt: 0, na: -140, nb: -80 }, P.cbSend);
  P.cbBurst = b({ gone: 1 }, P.cbOpen);
  P.guard = b({ by: -38, bt: -6, na: 62, nb: 120, fa: 80, fb2: 140, ws: 0.3, hx: 10, hy: -70, ha: 16 });
  P.daze = b({ by: -28, bt: 20, na: 60, nb: 150, fa: 100, fb2: 190, ws: 0.6, hx: 24, hy: -26, ha: 66, li: 0 });
  P.arFly = b({ jy: 0, by: -46, bt: 6, na: -140, nb: -70, fa: -150, fb2: -84, ws: 1, hx: 34, hy: -58, ha: 6, ll: 1 }); P.arFly2 = b({ na: 40, nb: 112, fa: 30, fb2: 100 }, P.arFly);
  P.flHit = b({ by: -50, bt: -34, na: -100, nb: -20, fa: -170, fb2: -110, ws: 1, hx: -8, hy: -82, ha: -50, li: 0 });
  P.flGone = b({ gone: 1 }, P.flHit);
  return P;
})();
const EDG_RAMP_SW = (() => { const o = {}; for (const k in EDG_SW) o[k] = clbRamp(EDG_SW[k]); return o; })();
const cblBody = p => ({ x: p.bx, y: p.by });
edgArt('coldblades', CBL_POSES, p => {
  const R = EDG_RAMP_SW, b = cblBody(p), T = a => a + p.bt, at = (x, y) => castAt(b, p.bt)(x, y); prBegin(-84, Math.min(-120, Math.floor(b.y - 70)), 92, 14); if (p.gone > 0.5) return;
  const wing = (a0, a1, n, L, far) => { for (let i = n - 1; i >= 0; i--) { const k = i / (n - 1), o = p.ws, r = far ? 9 : 1, dx = lerp(-k * 17, k * Math.cos(lerp(a0, a1, 0.5) * D2R) * 18, o), dy = lerp(-8 - k * 13, -7 + k * Math.sin(lerp(a0, a1, 0.5) * D2R) * 18, o); edgSword(at(r + dx, dy), T(lerp(a0, a1, k) + 2.5 * Math.sin(p.tm * 0.25 + i)), L * (0.62 + k * 0.5) * (1 + 0.3 * o), 2.7, [0, 3, 1, 2, 0, 3][i], !far && i === 2 ? p.li : 0, R, far); } };
  wing(p.fa, p.fb2, 6, 34, 1);
  if (p.ll < 0.5) for (const [x, k] of [[4, 0], [-3, 1]]) { const h = at(x, 15), L = Math.max(8, -h.y - 2); edgSword(h, 90 + (k ? 8 : -4), L, 1.5, 3, 0, R, k); }
  else if (p.ll < 1.5) for (const y of [0, 5]) edgSword(at(-16, 4 + y), T(172), 26, 1.5, 3, 0, R, 1);
  else { const h = at(-3, 15); edgSword(h, 94, Math.max(8, -h.y - 2), 1.5, 3, 0, R, 1); const g = at(6, 10); edgSword(g, Math.atan2(p.ky - g.y, p.kx - g.x) / D2R, Math.hypot(p.kx - g.x, p.ky - g.y), 2, 3, 0, R); }
  for (const [a, L] of [[190, 26], [176, 30], [163, 24]]) edgSword(at(-9, 2), T(a), L, 2.5, 1, 0, R, 1);
  edgSword(at(-14, 4), T(p.ll > 0.5 ? -6 : -30), 34, 6, 0, 0, R); const h = { x: p.hx, y: p.hy }, n = at(10, -6), na = Math.atan2(h.y - n.y, h.x - n.x) / D2R; edgSword(n, na, Math.max(12, Math.hypot(h.x - n.x, h.y - n.y) - 4), 3, 2, 0, R);
  edgSword(h, p.ha, 30, 2.8, 0, Math.min(1, p.li + 0.1), R); edgSword(clbOff(h, -2, -2), p.ha + 186, 14, 1.4, 3, 0, R); clbSpeck(clbOff(h, 1, -1), EDG_LT[3], 1, true);
  wing(p.na, p.nb, 6, 36, 0);
}, {
  hitY: 46, rim: '#c8f0ff', smooth: { hold: { by: 0.6 }, lag: { na: 0.02, nb: 0.04, fa: 0.03, fb2: 0.05 } },
  art: { tall: 104, wide: 60, hitY: 46, hitX: 8, face: { x: 22, y: -72 }, shoulder: p => ({ x: 0, y: p.by }), stepSfx: 'cblStep', hurt: (h, p) => ({ bx: p.bx - 5, bt: p.bt - 14, hx: p.hx - 12, hy: p.hy + 3, ha: p.ha - 20, na: p.na - 24, nb: p.nb - 30 }) },
  // It stands like a bird at the edge of water: quite still, then its head goes round in one quick turn. The swords in its wings settle against each other
  live(p, q, still) { p.by += 1 * Math.sin(q * 1.6); p.hy += 1.4 * Math.sin(q * 1.6 - 0.4); p.na += 2 * Math.sin(q * 1.3); p.nb += 4 * Math.sin(q * 1.3 - 0.6); p.fa += 2 * Math.sin(q * 1.3 - 0.3); p.fb2 += 4 * Math.sin(q * 1.3 - 0.9); p.li = 0.55 + 0.4 * Math.sin(q * 1.1); const c = q % 7, h = Math.floor(c), j = [0, 0, -18, -18, 12, 12, 0][h], i = [0, 0, 0, -18, -18, 12, 12][h]; p.ha += lerp(i, j, smooth(clamp((c - h) / 0.1, 0, 1))) * still; const s = castBump(q % 11, 8.2, 9.9, 0.2, 0.3) * still; p.na = lerp(p.na, 100, s); p.nb = lerp(p.nb, 226, s); p.ws = lerp(p.ws, 0.6, s); p.by -= 3 * s; },
  state(v, p, t, a, w) { const b = cblBody(p), u = castAt({ x: p.hx, y: p.hy }, p.ha); v.cblC = w(b); v.cblBeak = w(u(30)); const beak = a && (a.id === 'cblFall' && a.bi >= 2); if (a && a.id === 'cblBoth') clbTrail(v, t, w({ x: p.kx - 6, y: p.ky + 4 }), w({ x: p.kx, y: p.ky })); else if (beak) clbTrail(v, t, w(u(8)), w(u(30))); else { const W = castAt(b, p.bt + lerp(a && a.bi === 1 ? p.fa : p.na, a && a.bi === 1 ? p.fb2 : p.nb, 0.6)); clbTrail(v, t, w(W(30)), w(W(54))); } },
});
NUM_STYLE.coldblades = { slant: -0.1, line: '#0a1420', drop: '#1c3448', fill: ['#ffffff', '#d8f8ff', '#8cc8e8', '#3c6480', '#1c3448'] };

// ---------------------------------------------------------------- effects
const CBL_T = ['#ffffff', '#d8f8ff', '#5cc4f8', '#1c6cb0'], CBL_K = [[0, 34, 3.6], [1, 30, 2.8], [3, 32, 2.4], [2, 30, 2.8], [4, 24, 2.6]];
const CBL_ST = {};
// one sword on the stage, its point at (x, y), pointing along an
function cblSword(q, x, y, an, kind = 0, lit = 1) { const A = Math.round(an / 6) * 6, k = kind % CBL_K.length, [K, L, w] = CBL_K[k], u = castAt({ x: 0, y: 0 }, A); clbStamp(q, CBL_ST[A + '_' + k] || (CBL_ST[A + '_' + k] = {}), 's', [-44, -44, 44, 44], () => edgSword(u(-L / 2 + 3), A, L, w, K, lit, EDG_RAMP_SW), x - Math.cos(A * D2R) * L * 0.5, y - Math.sin(A * D2R) * L * 0.5, { rim: '#c8f0ff' }); }
// lines behind one
const cblTail = (q, x, y, an, l, w = 1) => { const c = Math.cos(an * D2R), s = Math.sin(an * D2R); for (const j of [-3, 0, 3]) A1FX.ln(q, x - c * 30 - s * j, y - s * 30 + c * j, x - c * (30 + l) - s * j, y - s * (30 + l) + c * j, CBL_T[j ? 2 : 1], w, j ? 1 : 2); };
ART.coldblades.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, at } = X; if (!av) return; const id = a.id, B = a.blows;
  if (id === 'cblFall') { at('j', T0 + 0.38, T => { play('cblRattle', T); play('edgWind', T, { dur: 0.36 }); Fx.dust({ x: u.x, y: u.y, dir: -dir, n: 7, t0: T }); }); for (const i of [0, 1]) { edgStreak(X, i, 0.12, 0.3, CBL_T, { wide: 1.1 }); X.pre(i, 0.14, 's', (b, T) => play('edgSwish', T, { k: 1.5 - i * 0.2, dur: 0.16 })); edgLand(X, i, { snd: 'cblCut', snO: { k: 1 + i * 0.1 }, spray: CBL_T, amp: 2.4 }); } X.pre(2, 0.4, 'l', (b, T) => play('cblShine', T)); edgStreak(X, 2, 0.1, 0.34, CBL_T, { wide: 1 }); edgLand(X, 2, { snd: 'cblStab', spray: CBL_T, amp: 4.4, up: 0, then: (b, x, y) => edgDo(b.L, 0.3, (q, uu) => { const k = 1 - uu; A1FX.ln(q, x - dir * 8, y, x + dir * (12 + 74 * easeOut(uu)), y, CBL_T[0], k, 3 * k + 0.5); A1FX.ln(q, x, y - 2, x + dir * (8 + 60 * easeOut(uu)), y - 2, CBL_T[2], k, 1); A1FX.ln(q, x, y + 2, x + dir * (8 + 60 * easeOut(uu)), y + 2, CBL_T[2], k, 1); }) }); }
  if (id === 'cblPoint') { at('o', T0 + 0.5, T => { play('cblRattle', T); play('cblShine', T + 0.1); });
    B.forEach((b, i) => { const v = X.tv(b); if (!v) return; at('s' + i, T0 + 0.6 + i * 0.07, T => { const S = b.L - 0.14, top = v.u.y - 118, A = { x: (av.cblC || u).x - dir * (i * 7 - 8), y: (av.cblC || { y: u.y - 46 }).y - 22 }; edgDo(T, b.L - T + 0.9, (q, uu, dt, tt) => { const x1 = v.u.x + dir * 2, fl = v.u.y - 4; if (tt < S) { const k = smooth(clamp((tt - T) / 0.34, 0, 1)), turn = smooth(clamp((tt - T - 0.14) / 0.3, 0, 1)); cblSword(q, lerp(A.x, x1, k), lerp(A.y, top + 30, k) - 50 * Math.sin(k * Math.PI) + 2 * Math.sin(tt * 5 + i), lerp(-90, 90, turn) * 1, i); const g = clamp((tt - T - 0.4) / 0.2, 0, 1); for (let y = top + 36; y < fl; y += 6) if (hash2(y, Math.floor(tt * 14), 3) < 0.5 * g) A1FX.px(q, x1, y, CBL_T[2]); return; }
        const k = easeIn(clamp((tt - S) / 0.14, 0, 1)), y = lerp(top + 30, fl, k), o = clamp((tt - b.L - 0.5) / 0.4, 0, 1); if (o < 1) { if (k < 1 || tt < b.L + 0.08) cblTail(q, x1, y, 90, 30 + 40 * k); q.save(); if (o) { q.beginPath(); q.rect(x1 - 20, fl - 40, 40, 44 * (1 - o)); q.clip(); } cblSword(q, x1, y + (tt > b.L ? 5 : 0), 90, i, 0.99); q.restore(); } }); }); });
    B.forEach((b, i) => { X.pre(i, 0.15, 'w', (q, T) => play('edgSwish', T, { k: 1.7, dur: 0.16 })); edgLand(X, i, { snd: 'cblStab', snO: { k: 1 + i * 0.07 }, amp: 2.8, spray: CBL_T, any: (b, x, y, o, v) => { if (o) play('edgTap', b.L, { k: 1.5 }); Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 6, t0: b.L, life: 0.6, seed: i + 2 }); } }); }); }
  if (id === 'cblScatter') { const G = T0 + 0.64, v = X.tv(B[0]), N = 11, end = B[B.length - 1].L + 0.86;
    at('g', G - 0.02, T => { play('cblRattle', T, { k: 1.2 }); play('cblShine', T); const C = { x: (av.cblC || u).x, y: (av.cblC || { y: u.y - 46 }).y }; edgDo(T, end - T, (q, uu, dt, tt) => {
      for (let i = 0; i < N; i++) { const w = i % 3, L = (B[w] || B[0]).L, H = j => hash2(i, j, 5), S = L - 0.2, hover = { x: C.x - dir * (30 + 46 * H(1)), y: C.y - 46 + 92 * H(2) * 0.8 }, hit = { x: v.u.x, y: v.u.y - 14 - 30 * H(3) }, aim = Math.atan2(hit.y - hover.y, hit.x - hover.x), past = { x: hit.x + dir * (90 + 30 * H(5)), y: hit.y + (H(6) - 0.5) * 60 }, home = { x: C.x + (H(7) - 0.5) * 40, y: C.y + (H(8) - 0.5) * 50 }, B2 = end - 0.3 - 0.14 * H(9), d = aim / D2R;
        if (tt < S) { const k = easeOut(clamp((tt - T) / 0.3, 0, 1)); cblSword(q, lerp(C.x, hover.x, k), lerp(C.y, hover.y, k) + 1.5 * Math.sin(tt * 6 + i), lerp(i * 67, (dir > 0 ? 0 : 360) + d, smooth(clamp((tt - T) / 0.34, 0, 1))), i, 0.99); }
        else if (tt < L + 0.16) { const k = (tt - S) / 0.2, m = k < 1 ? k * k : k, x = k < 1 ? lerp(hover.x, hit.x, m) : lerp(hit.x, past.x, (k - 1) / 0.8), y = k < 1 ? lerp(hover.y, hit.y, m) : lerp(hit.y, past.y, (k - 1) / 0.8); cblTail(q, x, y, d, 46); cblSword(q, x, y, d, i, 0.99); }
        else { const k = smooth(clamp((tt - L - 0.16) / (B2 - L - 0.16 + 0.3), 0, 1)), an = k * Math.PI; cblSword(q, lerp(past.x, home.x, k), lerp(past.y, home.y, k) - (40 + 50 * H(10)) * Math.sin(an), lerp(d, d + (H(11) > 0.5 ? 360 : -360), k), i, 0.6); } } }); });
    B.forEach((b, i) => { X.pre(i, 0.2, 's', (q, T) => play('edgSwish', T, { k: 1.4 + i * 0.1, dur: 0.2 })); edgLand(X, i, { snd: 'cblCut', snO: { k: 1 + i * 0.08 }, spray: CBL_T, amp: 2.4 + i * 0.5 }); }); at('r', end - 0.06, T => play('cblRattle', T, { k: 0.9 })); }
  if (id === 'cblBoth') { at('j', T0 + 0.2, T => play('cblRattle', T)); edgStreak(X, 0, 0.16, 0.32, CBL_T, { wide: 1 }); X.pre(0, 0.16, 's', (b, T) => play('edgSwish', T, { k: 1.3 })); edgLand(X, 0, { snd: 'cblCut', spray: CBL_T, amp: 3 }); }
};
// the sword that hangs in front of whoever is covered
function cblCover(q, v, t) {
  const u = v.u, on = u.cblG > 0 && !u.down && v.alpha > 0; v.cblK = clamp((v.cblK || 0) + (on ? 1 : -1) * clamp(t - (v.cblT || t), 0, 0.1) / 0.24, 0, 1); v.cblT = t; if (v.cblK <= 0) return; const by = u.cblBy && View.of(u.cblBy), d = View.dirOf(u), k = smooth(v.cblK), hy = (ART[v.art] || ART[u.kind] || {}).hitY || 36, hit = v.cblHit != null ? clamp((t - v.cblHit) / 0.3, 0, 1) : 1;
  const E = { x: v.x + d * 27, y: v.y + (v.lift || 0) - hy + 16 + 2 * Math.sin(t * 1.8) }, A = by && by.cblC && by !== v ? by.cblC : { x: E.x - d * 20, y: E.y - 20 }, x = lerp(A.x, E.x, k) - d * 7 * (1 - hit) * 2, y = lerp(A.y, E.y, k) - 24 * Math.sin(Math.PI * k) * (on ? 1 : 0), an = 90 + (hit < 1 ? d * -50 * (1 - hit) : 4 * Math.sin(t * 1.3));
  cblSword(q, x, y, an, 0, 0.99); const r = (t * 0.7 + u.id) % 1; if (on && hit >= 1) { const ly = y - 30 * (1 - r); A1FX.px(q, x, ly, '#ffffff'); A1FX.px(q, x, ly - 1, CBL_T[2]); A1FX.px(q, x + 1, ly, CBL_T[1]); A1FX.px(q, x - 1, ly, CBL_T[1]); }
}
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), v = e.unit && this.of(e.unit); if (!v) return r;
  if (e.type === 'cblOn') { Sfx.play('cblShine'); cblKeep(this, e.t); } if (e.type === 'cblOff') Sfx.play('cblRattle', 0.1, { k: 1.3 });
  if (e.type === 'cblParry') { v.cblHit = e.t; Sfx.play('cblParry'); const d = this.dirOf(v.u), hy = (ART[v.art] || ART[v.u.kind] || {}).hitY || 36; Fx.spray({ x: v.u.x + d * 26, y: v.u.y - hy, ang: d > 0 ? 0 : 180, n: 10, speed: 190, t0: e.t, tones: CBL_T }); Fx.star({ x: v.u.x + d * 26, y: v.u.y - hy, t0: e.t, size: 8 }); } return r; }; }
// one long effect a fight draws them all (it outlives nothing: it ends with the fight's own clock)
FX_KINDS.cblCovers = (q, e, u, dt, t) => { if (!View.F || View.F !== e.F) return; for (const v of View.vis) if (v && v.u.side === 'enemy' && (v.u.cblG > 0 || v.cblK > 0)) cblCover(q, v, t); };
function cblKeep(V, t) { if (V.cblF === V.F && t >= V.cblAt && t < V.cblAt + 590) return; V.cblF = V.F; V.cblAt = t; Fx.kind('cblCovers', { F: V.F, t0: t, life: 600 }); }
ARRIVE.coldblades = { len: 2.2, keys: [[0, 'arFly', 0], [0.16, 'arFly2', 0.16, 'lin'], [0.36, 'arFly', 0.18, 'lin'], [0.52, 'arFly2', 0.16, 'lin'], [0.74, 'arFly', 0.2, 'lin'], [1.0, 'cbUp', 0.2], [1.3, 'cbCrouch', 0.24, 'in'], [1.7, 'cbOpen', 0.3], [2.16, 'idle', 0.42]], at(v, s) { const k = smooth(clamp(s / 1.28, 0, 1)); return { dx: Math.round(-View.dirOf(v.u) * 190 * (1 - k)), dy: -Math.round(90 * (1 - k) + 18 * Math.sin(k * Math.PI)) }; }, cues: [...[0.1, 0.46, 0.9].map(s => [s, () => { Sfx.play('edgWind', 0, { dur: 0.3 }); Sfx.play('cblRattle', 0, { k: 1.1 }); }]), [1.28, (V, v, t) => { Sfx.play('cblStep'); Sfx.play('cblStab'); for (const s of [1, -1]) Fx.dust({ x: v.u.x + s * 6, y: v.u.y, dir: s, n: 5, t0: t }); }], [1.6, () => Sfx.play('cblShine')]] };
// its fall: nothing holds them together any more, and they drop out of the air one by one and stand where they land
FALL.coldblades = { len: 3, lie: 0, keys: [[0, 'flHit', 0.1, 'out'], [0.46, 'flHit', 0], [0.5, 'flGone', 0.01], [3, 'flGone', 0]], cues: [[0.1, () => Sfx.play('cblRattle', 0, { k: 0.8 })], [0.48, (V, v, t) => { const C = v.cblC || { x: v.u.x, y: v.u.y - 46 }; Sfx.play('cblRattle'); edgDo(t, 2.4, (q, uu, dt) => { for (let i = 0; i < 13; i++) { const H = j => hash2(i, j, 8), x1 = v.u.x + (i - 6) * 11 + (H(1) - 0.5) * 8, y1 = v.u.y + (H(2) - 0.5) * 22, T = 0.34 + 0.5 * H(3), k = clamp(dt / T, 0, 1), o = clamp((uu - 0.7 - 0.2 * H(4)) / 0.1, 0, 1); if (o >= 1) continue; const an = lerp(H(5) * 360, 90 + (H(6) - 0.5) * 40, smooth(k)); q.save(); q.globalAlpha *= 1 - o; cblSword(q, lerp(C.x + (H(7) - 0.5) * 50, x1, k), lerp(C.y + (H(8) - 0.5) * 50, y1, k) - 60 * Math.sin(Math.PI * Math.min(1, k * 0.9 + 0.1)) * (1 - k), an, i, 0); q.restore(); } }); for (let i = 0; i < 8; i++) Sfx.play('cblStab', 0.34 + i * 0.07, { k: 0.8 + 0.05 * i, q: 0.4 }); }]] };
Object.assign(SOUNDS, {
  cblStep(S, t) { S.ring(t, { f: 1900, dur: 0.1, gain: 0.05, parts: [1, 2.7] }); S.burst(t, { dur: 0.01, f: 3000, q: 2, gain: 0.08 }); },
  cblRattle(S, t, o = {}) { const k = o.k || 1; for (let i = 0; i < 9; i++) S.ring(t + i * 0.028 * (0.7 + 0.6 * Math.random()), { f: (1500 + 1500 * Math.random()) * k, dur: 0.12, gain: 0.035, parts: [1, 2.76] }); },
  cblShine(S, t) { S.ring(t, { f: 2093, dur: 0.9, gain: 0.05, parts: [1, 1.5, 2.01] }); S.ring(t + 0.06, { f: 3136, dur: 0.7, gain: 0.03, parts: [1, 2] }); },
  cblCut(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.02, f: 3200 * k, q: 0.8, gain: 0.36 }); S.ring(t, { f: 1250 * k, dur: 0.35, gain: 0.09, parts: [1, 2.76, 5.4] }); S.thump(t, { f0: 210, f1: 70, dur: 0.1, gain: 0.3 }); },
  cblStab(S, t, o = {}) { const k = o.k || 1, g = o.q || 1; S.burst(t, { dur: 0.016, f: 2400 * k, q: 0.8, gain: 0.36 * g }); S.ring(t, { f: 880 * k, dur: 0.7, gain: 0.12 * g, parts: [1, 2.76, 5.4] }); S.thump(t, { f0: 190, f1: 56, dur: 0.12, gain: 0.4 * g }); },
  cblParry(S, t) { S.ring(t, { f: 1660, dur: 0.6, gain: 0.14, parts: [1, 2.76, 5.4] }); S.burst(t, { dur: 0.014, f: 4200, q: 0.8, gain: 0.34 }); },
});
clbIcons(A => { A.cblG = { pal: { a: '#ffffff', b: '#8cc8e8', c: '#3c6480', d: '#c0a050' }, rows: ['...d...', '..ddd..', '...a...', '...ab..', '...ab..', '...ab..', '...c...'] }; });
