'use strict';
// THE SECRET BOSS, FORM 3: THE THIRD HEAL, as it is shown (plan 51, section 6). Rules: nobody3-moves.js (F.nobKneel, F.nobFake with three: true, nobMend).
//
// One knee. What he was holding goes down into the road. Nothing, for a while. Then his shoulders start, and it is a laugh. He gets up, looks at the state of
// you, and says the only thing he says. He strolls down the row; a bar drops in over each head as he gets there, with exactly what is left in it, and he touches the
// end of each one, and the red runs up to meet his finger. The last one he flicks, and the two on the bench go off with it. He goes home with his back to you,
// and his own bar falls in beside him, empty. He doesn't touch that one: it fills
// up by itself, once he has the wing (nobody4-turn.js).
// Times are seconds after the knee; A[i] is when he touches the i-th bar, H when he is home.
const NobYours = (function () {
  const T = { knee: 0.3, drop: 0.55, ha: [1.9, 2.55, 3.05, 3.3, 3.55, 3.8], up: 4.35, say: 4.75, bars: 6.0, go: 6.5, first: 7.45, gap: 1.2 }, OIL = ['#58e8b4', '#f080c8', '#6a8cf8'], oil = i => OIL[((Math.floor(i) % 3) + 3) % 3], R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const live = () => { const F = typeof View !== 'undefined' && View.F; return F && F.nobFake && F.nobFake.three && F.nobFake.L ? F.nobFake : null; }, boss = v => v.u.side === 'enemy' && v.art === ART.nobody;
  { const P = NOB_POSES, A = (...o) => Object.assign({}, NOB_BASE, { pk: 0, pl: 0, gl: 1, bo: 1 }, ...o, { adv: 0 }), b = { fl: 0 }, pk = { pk: 1, pl: 1 };
    P.nyHit = A({ rHx: 4, rHy: -20, lHx: 8, lHy: -18, rt: 20, hx: 2, drop: 5, ff: 8, fb: -7, tip: -18, ey: 1, cl: 0.9 }); P.nyKn = A({ rHx: 12, rHy: -5, lHx: 10, lHy: -16, rt: 26, hx: 1, drop: 11, ff: 10, fb: -9, tip: -26, ey: 1, cl: 0.1 }); P.nyHa = A(P.nyKn, { rt: 9, tip: 4, sh: -4, drop: 8.5, cl: 0.25 }); P.nyHaB = A(P.nyKn, { rHx: 9, rHy: -12, rt: -30, hx: 2, tip: 40, sh: -2, drop: 9, ey: 1, cl: 0.6 });
    P.nyUp = A({ rHx: -8, rHy: -21, lHx: 9, lHy: -21, rt: 0, tip: 4, ey: 2, cl: 0.25 }); P.nyNo = A(pk, { rt: -3, tip: 8, ey: 2, cl: 0.15 }); P.nyWk = A(P.walk, { bo: 1, tip: -2 }); P.nyWkB = A(P.back, { bo: 1 });
    P.nyRe = A({ pk: 1, gl: 0, lHx: 13, lHy: -44, rt: 2, tip: 10, ff: 6, fb: -5, ey: 1, cl: 0.15 }); P.nyTc = A(P.nyRe, { lHx: 22, lHy: -46, rt: 12, hx: 2, tip: 6, ff: 9, fb: -8, fby: 2 }); P.nyFl = A(P.nyTc, { lHx: 23, lHy: -44, rt: 18, hx: 4, ff: 12, fb: -10, drop: 1, tip: 2, ey: 2, cl: 1 });
    P.nyTn = A(pk, { ff: 1, fb: -1, lean: 0, tip: 8, cl: 0.25 }); P.nyTnB = A(P.nyTn, b); P.nySt = A(pk, b, { tip: 14, ff: 4, fb: -4, ey: 1, cl: 0.1 });
     }

  // what he does and where he goes, for the fighters there are
  function setUp(F, G) {
    const u = nobOf(F), d = View.dirOf(u), L = F.units.filter(h => h.side === 'hero').sort((p, q) => Math.abs(p.x - u.x) - Math.abs(q.x - u.x)), n = L.length, A = L.map((h, i) => T.first + T.gap * i), e = A[n - 1], K = [[0, 'nyHit', 0], [0.12, 'nyHit', 0.12, 'out'], [T.knee, 'nyKn', 0.16, 'in'], [T.ha[0], 'nyKn', 0]];
    for (const t of T.ha) K.push([t + 0.08, 'nyHa', 0.08, 'out'], [t + 0.24, 'nyKn', 0.14]); K.push([3.98, 'nyHaB', 0.16, 'out'], [T.up - 0.2, 'nyHaB', 0], [T.up + 0.2, 'nyUp', 0.36], [T.say - 0.05, 'nyUp', 0], [T.say + 0.3, 'nyNo', 0.3], [T.go, 'nyNo', 0], [T.go + 0.16, 'nyWk', 0.16]);
    A.forEach((t, i) => { const z = i === n - 1; K.push([t - 0.36, 'nyWk', 0], [t - 0.16, 'nyRe', 0.2], [t - 0.06, 'nyRe', 0], [t, z ? 'nyFl' : 'nyTc', 0.06, 'in'], [t + (z ? 0.4 : 0.3), z ? 'nyFl' : 'nyTc', 0]); if (!z) K.push([t + 0.48, 'nyWk', 0.16]); });
    const H = e + 2.1; K.push([e + 0.62, 'nyTn', 0.2], [e + 0.64, 'nyTnB', 0.02], [e + 0.8, 'nyWkB', 0.14], [H, 'nyWkB', 0], ...NobTurn.keys(H));
    const S = L.map(h => ({ x: h.x - d * 41, y: h.y + 2 })), home = { x: u.x, y: u.y }; G.W = [[T.go + 0.05, home], ...A.flatMap((t, i) => [[t - 0.22, S[i]], [t + (i === n - 1 ? 0.64 : 0.36), S[i]]]), [H, home]];
    G.K = K.map(k => ({ t: k[0], pose: k[1], in: k[2] || 0, ease: k[3] })); G.L = L; G.A = A; G.H = H; G.op = H + NobTurn.T.bar; G.end = H + NobTurn.T.end; G.d = d; G.lx = L.reduce((m, h) => m + h.x, 0) / n; G.hp = L.map(h => Math.max(0, h.hp) / h.hpMax); G.out = (F.bench || []).slice(0, 2); G.ohp = G.out.map(h => Math.max(0, h.hp) / h.hpMax); G.n = G.c = G.f = 0; G.metal = u.mem.metal && u.mem.metal.k; u.mem.metal = null;
    G.cues = [[0.02, 'nmRing'], [T.knee, 'nobLand'], [T.drop, 'nobWet'], [T.drop + 0.1, 'nmThud'], ...T.ha.map(t => [t, 'nyHa']), [3.86, 'nobHa'], [T.up, 'nobCloth'], ...A.map(t => [t - 0.64, 'nobBarIn']), [G.op - 0.5, 'nobBarIn'], ...NobTurn.cues(H)].sort((p, q) => p[0] - q[0]);
  }
  function step(F, G) {
    const u = nobOf(F), v = View.of(u), s = F.t - G.t0; if (!v) { nobForm4(F); return; } if (!G.L) { setUp(F, G); v.hit = v.nobDg = null; v.kick = null; Fx.kind('nySink', { hitBehind: u, G, u, t0: F.t, life: 1.6 }); Fx.kind('nyBars', { G, t0: F.t + T.bars, life: 30 }); }
    while (G.c < G.cues.length && s >= G.cues[G.c][0]) Sfx.play(G.cues[G.c++][1]); const puff = (x, y, n) => { for (const q of [1, -1]) Fx.dust({ x, y, dir: q, n, t0: F.t }); };
    if (s >= T.knee && G.f < 1) { G.f = 1; puff(u.x, u.y, 7); View.shake = { t0: F.t, amp: 3, down: true, len: 0.2 }; }
    const mend = h => { const r = nobMend(F, h); if (F.units.includes(h)) { const w = View.of(h); if (r.was) fightEmit(F, 'boonRise', { unit: h, heal: r.n }); else if (r.n > 0) View.num(h, null, 0, '+' + r.n, 'heal', F.t + 0.22); if (w) { w.hpLag = h.hp; if (r.was) { w.fallT = w.downSeen = null; w.rise = { t0: F.t + 0.1 }; } } Fx.kind('nyFull', { hitBehind: h, x: h.x, y: h.y, t0: F.t + 0.2, life: 0.8 }); puff(h.x, h.y, 5); } };
    while (G.n < G.A.length && s >= G.A[G.n]) { mend(G.L[G.n]); Sfx.play('nyTouch'); Sfx.play('nbBack', 0.02); if (G.n === G.A.length - 1) for (const h of G.out) mend(h); G.n++; }
    if (s >= G.H && !u.turn && G.f < 2) { G.f = 2; NobTurn.begin(u, F.t); } NobTurn.step(F);
    u.hp = Math.max(1, Math.round(u.hpMax * own(G, s))); v.hpLag = u.hp; if (s >= G.end) nobForm4(F);
  }
  const own = (G, s) => easeOut(clamp((s - G.op - 0.05) / 0.35, 0, 1));

  function where(v, t) { const G = live(); if (!G || !boss(v)) return null; const s = t - G.t0, W = G.W; if (s < W[0][0]) return null; let k = 0; while (k < W.length - 1 && s >= W[k + 1][0]) k++; const p = W[k], q = W[k + 1]; if (!q) return { x: p[1].x, y: p[1].y, up: 0 }; const z = clamp((s - p[0]) / (q[0] - p[0]), 0, 1), e = lerp(z, smooth(z), 0.6); return { x: lerp(p[1].x, q[1].x, e), y: Math.round(lerp(p[1].y, q[1].y, e)), up: 0 }; }
  function body(v, p, t) {
    const G = live(); if (!G) return; const s = t - G.t0, P = poseAt(G.K, NOB_POSES, 'nyHit', s); if (!G.p0) G.p0 = Object.assign({}, p); const w = smooth(clamp(s / 0.1, 0, 1)); for (const c in P) if (c in p) p[c] = typeof P[c] === 'number' && typeof G.p0[c] === 'number' && w < 1 && c !== 'fl' ? lerp(G.p0[c], P[c], w) : P[c]; p.adv = 0; p.roll = 0; p.ya = p.du = 0; p.bo = 1;
    if (s > T.knee && s < T.ha[0]) p.sh += 0.8 * Math.sin(s * 5); 
    // his steps: so far along the road, up and down it as well
    if (G.px != null) G.wd = (G.wd || 0) + Math.min(6, Math.hypot(v.x - G.px, v.y - G.py)); G.px = v.x; G.py = v.y; if (p.gt > 0.02) { nobWalk(p, G.wd || 0, p.gt); const n = Math.floor((G.wd || 0) / NOB_STEP + 0.5); if (n !== G.sn && p.gt > 0.5) { G.sn = n; Sfx.play('nobStep'); } }
  }
  function say(g, s, v) { const q = s - T.say - 0.1, n = Math.floor(q / 0.065), o = 1 - clamp((s - T.go - 0.3) / 0.25, 0, 1), W = 'No. Not like this.'; if (q < 0 || o <= 0) return; const p = View.toUI(v.x, v.y - 62), w = uiTextW(W, { font: 'M' }); g.save(); g.globalAlpha = o; uiText(W.slice(0, n < 3 ? n : Math.max(3, n - 7)), Math.round(p.x - w / 2), p.y, { font: 'M', n: 1, color: '#f4f2f6', edge: 'line' }); g.restore(); }
  // his own: it falls in, empty, and the black fills it
  const BW = 260, BX = AW / 2 - BW / 2, BY = 44;
  function bar(g, G, s, t) {
    const q = s - G.op + 0.66; if (q < 0) return; const away = clamp((s - G.op - 0.75) / 0.3, 0, 1), y = Math.round(BY + (q < 0.16 ? lerp(-74, 0, (q / 0.16) ** 2) : -7 * Math.exp(-9 * (q - 0.16)) * Math.abs(Math.sin((q - 0.16) * 18))) - 80 * away * away), f = own(G, s), z = s - G.op, x = BX + (z > 0.4 && z < 0.7 ? Math.round(5 * Math.exp(-12 * (z - 0.4)) * Math.cos((z - 0.4) * 60)) : 0), w = Math.round(BW * f);
    slab(g, x - 16, y - 15, BW + 34, 32, 9, 'rgba(14,10,11,0.94)'); R(g, HY.hot[3], x - 7, y - 15, BW + 22, 1); uiText('???', x, y - 6, { color: CREAM, edge: 'line', track: 1 }); R(g, '#0a0607', x - 1, y - 1, BW + 2, 9); R(g, '#1a1214', x, y, BW, 7); R(g, '#2a1e20', x, y, BW, 1);
    for (let i = 0; i < w; i++) { R(g, '#0d0d14', x + i, y, 1, 7); R(g, oil((i * 0.5 - t * 40) / 9), x + i, y + 3 + 2 * Math.sin(i * 0.22 - t * 12), 1, 2); R(g, oil((i * 0.5 - t * 40) / 9 + 1), x + i, y, 1, 1); if (w - i < 4 && f < 1) R(g, '#ffffff', x + i, y, 1, 7); }
  }
  function draw(t) { const G = live(); if (!G) return; const g = UI.g, s = t - G.t0, v = View.of(nobOf(View.F)); if (!v) return; bar(g, G, s, t); say(g, s, v); }
  // one of yours, over a head: what is really left in it, until he touches the end
  function yours(q, G, i, s, X, Y, hp, at, t, small) {
    const W = 48, a = s - at + (small ? 0.9 : 0.8); if (a < 0) return; const off = s - at - 0.85, y = Y - (a < 0.16 ? 150 * (1 - (a / 0.16) ** 2) : 4 * Math.exp(-9 * (a - 0.16)) * Math.abs(Math.sin((a - 0.16) * 18))) - (off > 0 ? 130 * off * off * 9 : 0); if (off > 0.7) return; const z = s - at, f = z < 0 ? hp : lerp(hp, 1, easeOut(clamp(z / 0.22, 0, 1))), w = Math.round(W * f), j = z > 0 && z < 0.4 ? Math.round(3 * Math.exp(-11 * z) * Math.cos(z * 60)) : 0, x = X - W / 2 + j;
    R(q, '#0a0607', x - 2, y - 2, W + 4, 9); R(q, '#e8563a', x - 2, y - 3, W + 4, 1); R(q, '#221719', x, y, W, 5); for (let k = 0; k < w; k++) { const wet = z >= 0 && z < 0.9 && k > hp * W && k > W * (z - 0.25) * 1.7; R(q, wet ? '#0d0d14' : '#d24a38', x + k, y, 1, 5); R(q, wet ? oil(k * 0.12 - t * 5) : '#f09a78', x + k, y + (wet ? 2 + Math.round(1.4 * Math.sin(k * 0.4 - t * 14)) : 0), 1, 1); } if (z >= 0 && z < 0.22) R(q, '#ffffff', x + w - 2, y - 1, 3, 7);
    if (z >= 0 && z < 0.16) { const r = 12 * (1 - z / 0.16); R(q, '#ffffff', x + W - r, y + 2, r * 2, 1); R(q, '#ffffff', x + W, y + 2 - r, 1, r * 2); }
  }
  Object.assign(FX_KINDS, {
    nyBars(q, e, u, dt, t) { const G = e.G; if (live() !== G) { e.life = 0; return; } const s = View.F.t - G.t0; G.L.forEach((h, i) => yours(q, G, i, s, h.x, h.y - 51, G.hp[i], G.A[i], View.F.t)); const z = G.L.reduce((m, h) => (h.x * -G.d < m.x * -G.d ? m : h)), far = G.d < 0 ? Math.min(...G.L.map(h => h.x)) - 62 : Math.max(...G.L.map(h => h.x)) + 62, e0 = G.A[G.A.length - 1], my = G.L[G.L.length - 1].y; G.out.forEach((h, i) => yours(q, G, G.L.length + i, s, far, my - 62 + 18 * i, G.ohp[i], e0 + 0.2 + 0.12 * i, View.F.t, true)); },
    // what he had in his hands all that time: it lets go of its shape, and goes
    nySink(q, e, u, dt, t) { const k = e.G.metal, s = dt - (T.drop - 0.3); if (!k) return; const w = NobMetal.foot(e.u, k), z = clamp(s / 0.5, 0, 1); NobMetal.pool(q, w.x, w.y, 20 * clamp(s / 0.12, 0, 1) * (1 - clamp((s - 0.7) / 0.4, 0, 1)), t); if (z < 1) NobMetal.standing(q, e.u, k, w.x + (s > 0 ? Math.sin(s * 40) * 0.7 : 0), w.y, t, 1 - z * z); },
    // up off the road round whoever it was: short upright strokes, quick, and gone
    nyFull(q, e, u, dt) { for (let i = 0; i < 16; i++) { const h = k => hash2(i, 52, k), a = i / 16 * TAU, z = dt * (1.1 + 0.5 * h(1)), x = e.x + Math.cos(a) * 17, y = e.y + Math.sin(a) * 5 - 58 * easeOut(clamp(z, 0, 1)), L = (8 + 12 * h(2)) * Math.sin(Math.min(1, u * 1.05) * Math.PI); for (let k = 0; k < L; k++) { q.fillStyle = k < 2 ? '#ffffff' : i % 2 ? '#f09a78' : nobOilC(i); q.fillRect(Math.round(x), Math.round(y + k), k < L * 0.4 ? 2 : 1, 1); } } },
  });
  if (typeof View !== 'undefined') {
    const s0 = ART.nobody.state; ART.nobody.state = function (v, p, t, a) { s0.call(this, v, p, t, a); body(v, p, t); };
    const k0 = ART.nobody.blurK; ART.nobody.blurK = function (v) { const z = k0 ? k0.apply(this, arguments) : 1, G = live(); return G && G.H && View.F.t - G.t0 > T.bars ? Math.min(z, 0.5) : z; };          // (everybody he does it to can be seen)
    const c0 = View.camTarget; View.camTarget = function (t) {
      const G = live(), c = c0.call(this, t); if (!G || Settings.motion === 'reduced') return c; const s = t - G.t0, u = nobOf(View.F), d = G.d, v = View.of(u), e = G.A[G.A.length - 1]; if (s < T.bars - 0.15) return { x: u.x + d * 6, y: u.y - 30, z: s < T.up - 0.2 ? 2.5 : 2.2 }; if (s < e + 0.9) return { x: lerp(G.lx, v.x, 0.35), y: u.y - 40, z: 1.5 }; return { x: u.x, y: u.y - 38, z: 1.5 };
    };
    const hook = () => { if (View.posHook && View.posHook.ny3) return; const h0 = View.posHook, h = function (v, t) { return (live() ? where(v, t) : null) || (h0 ? h0.call(this, v, t) : null); }; if (h0) for (const k in h0) h[k] = h0[k]; h.ny3 = true; View.posHook = h; };
    const r0 = View.reset; View.reset = function () { const r = r0.apply(this, arguments); hook(); return r; }; if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => setTimeout(hook, 0));
    const d0 = HeroFx.drawUI; HeroFx.drawUI = function (t) { const r = d0.apply(this, arguments); draw(t); return r; };
  }
  Object.assign(SOUNDS, {
    nyHa(S, t) { S.burst(t, { dur: 0.09, f: 620, f1: 380, q: 1.1, gain: 0.12 }); S.tone(t, 0.11, { type: 'triangle', f0: 178, f1: 128, gain: 0.09, attack: 0.012 }); },
    nyTouch(S, t) { S.tone(t, 0.6, { type: 'sine', f0: 1318, f1: 1312, gain: 0.07, attack: 0.002 }); S.tone(t + 0.2, 0.9, { type: 'sine', f0: 1976, f1: 1970, gain: 0.05, attack: 0.002 }); S.burst(t, { dur: 0.02, f: 3000, q: 4, gain: 0.2 }); },
    nwSee(S, t) { S.tone(t, 1.4, { type: 'sine', f0: 1568, f1: 1564, gain: 0.05, attack: 0.02 }); S.tone(t + 0.04, 1.6, { type: 'sine', f0: 2349, f1: 2344, gain: 0.03, attack: 0.1 }); },
    nwFill(S, t) { S.swish(t, { dur: 0.5, f0: 300, fp: 2200, f1: 900, q: 1.2, gain: 0.26, peak: 0.6 }); S.thump(t + 0.34, { f0: 90, f1: 40, dur: 0.3, gain: 0.5 }); },
    nwDrop(S, t) { S.thump(t, { f0: 70, f1: 24, dur: 0.9, gain: 0.5 }); S.swish(t + 0.1, { dur: 2.4, f0: 260, fp: 2600, f1: 1200, q: 0.5, gain: 0.36, peak: 0.7 }); },
  });
  return { step, T, live };
})();

