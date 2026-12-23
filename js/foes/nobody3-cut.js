'use strict';
// THE SECRET BOSS, FORM 3: THE LAST CUT, and this time he draws it (plan 51, sections 4 and 6). Blows: nobody3-moves.js (CUT).
// The whole of it is one angle: lcBlade says which way the blade points (0 at the party, 90 straight up, 180 away from them) and how much of it is out.
// The scenery is cut with them (lcSplit): everything above the line slides along it, and drops back when he shuts the blade.
{
  const P = NOB_POSES, o = { adv: 0, bo: 1 }, A = (...q) => Object.assign({}, NOB_BASE, { pk: 0, pl: 1, bo: 1 }, ...q, { adv: 0 }), b = { fl: 0 };
  for (const [n, k] of [['lcUp', 'gpUp'], ['lcHold', 'gpHold'], ['lcLow', 'gpLow'], ['lcRun', 'gpRun'], ['lcYank', 'gpYank'], ['lcNah', 'gpNah']]) P[n] = Object.assign({}, P[k], o);
  P.lcTurn = A({ pk: 1, ff: 1, fb: -1, lean: 0, tip: 8, cl: 0.25 }); P.lcTurnB = A(P.lcTurn, b);
  // stopped, with his back to you; his eyes; and his hand goes up for it
  P.lcStop = A(b, { pk: 1, ff: 4, fb: -4, rt: 0, tip: 12, ey: 0, cl: 0.1 }); P.lcSee = A(b, { pk: 1, ff: 4, fb: -4, rt: 2, tip: 14, ey: 2, cl: 0.1 }); P.lcDr = A(b, { rHx: -5, rHy: -45, rt: 22, hx: -2, drop: 7, ff: 11, fb: -11, tip: -8, ey: 2, cl: 0.4 });
  // round with it: out low behind him, up over the top of him, and down through the lot of you, both feet wide
  P.lcA = A(b, { rHx: 17, rHy: -33, rt: 26, hx: 4, drop: 6, ff: 14, fb: -9, tip: -8, ey: 2, cl: 1 }); P.lcB = A({ rHx: -2, rHy: -55, rt: -18, hx: -2, drop: 2, ff: 9, fb: -8, tip: 10, ey: 2, cl: 1.5 }); P.lcC = A({ rHx: 14, rHy: -46, rt: 8, hx: 4, drop: 5, ff: 15, fb: -12, tip: 0, ey: 2, cl: 1.7 });
  P.lcCut = A({ pl: 0, rHx: 20, rHy: -27, lHx: -14, lHy: -30, rt: 24, hx: 7, drop: 9, ff: 18, fb: -15, tip: -12, ey: 2, cl: 1.9 }); P.lcFol = A({ pl: 0, rHx: 20, rHy: -24, lHx: -15, lHy: -27, rt: 26, hx: 7, drop: 10, ff: 18, fb: -15, tip: -14, ey: 0, cl: 0.7 });
  // he looks down the edge of it; over his shoulder; click
  P.lcUp2 = A({ rHx: 11, rHy: -36, rt: -4, ff: 6, fb: -5, tip: -4, ey: 1, cl: 0.2 }); P.lcIn = A({ rHx: -4, rHy: -50, rt: -4, ff: 5, fb: -4, tip: 8, ey: 0, cl: 0.2 }); P.lcClick = A({ rHx: -6, rHy: -43, rt: 2, ff: 5, fb: -4, tip: 16, ey: 0, cl: 0.35 });
  P.lcStk = A({ pl: 0, rHx: 18, rHy: -28, lHx: 15, lHy: -25, rt: 4, hx: 3, drop: 6, ff: 15, fb: -12, tip: 4, ey: 2, sh: -1.5, cl: 0.8 });
}
// what comes out of the bar: long, straight, and hardly there
NobMetal.SH.blade = { L: 320, W: 7, at(s, w) { const a = Math.abs(w); if (s < 18) return a < 2.8 ? [((s + w * 0.9) % 5 + 5) % 5 < 1.2 ? 6 : w < -1 ? 9 : 8] : null; if (s < 21) return a < 4.6 ? [2] : null; const e = s > 296 ? 2.9 * (320 - s) / 24 : 2.9; return w > -e && w < 2.9 ? [w > 1.6 ? 5 : w > 0.6 ? 3 : 1, w < 0.4 && w > -1.8 ? [s * 0.03, w > -0.8 ? 2 : 1] : null] : null; } };
const LCUT_OUT = [0.1, 1.5];          // (after the cut: how long the blade hangs there before he lifts it, and when it is back in)
function lcS(a) {
  const N = a.nb; if (N.S0) return N.S0; const H = a.actor, d = View.dirOf(H), R = N.R, f = R.reduce((m, u) => d * (u.x - m) < 0 ? u.x : m, R[0].x), e = R.reduce((m, u) => d * (u.x - m) > 0 ? u.x : m, R[0].x), my = R.reduce((m, u) => m + u.y, 0) / R.length;
  const z = R[0]; return (N.S0 = { d, f, e, my, p: NobMetal.foot(H, 'bar'), A: { x: z.x - d * 31, y: z.y + 1, up: 0 }, B: { x: f - d * 98, y: my + 2, up: 0 }, C: { x: f - d * 76, y: my + 2, up: 0 }, L: Math.min(320, Math.abs(e - f) + 120) });
}
NOB_WAY.nobCut = function (a, T) {
  const S = lcS(a), G = CUT, H = a.actor, d = S.d, q = N3.how(a), m = N3.mix, h = { x: H.x, y: H.y, up: 0 }; let t = T - a.t0; if (q === 'early') t = Math.min(t, a.lastL - a.t0); const E = N3.end(a, t);
  if (q === 'cut') { const K = m(S.C, { x: S.C.x - d * 40, y: S.C.y, up: 0 }, easeOut(clamp((E - 0.6) / 0.4, 0, 1))); return m(K, h, smooth(clamp((E - 1.5) / 0.6, 0, 1))); } if (q === 'end') return m(S.C, h, smooth(clamp((E - 2.62) / 0.74, 0, 1)));
  if (q === 'early') return m(S.B, h, smooth(clamp((T - a.lastL - 0.4) / 1, 0, 1)));
  if (t < 2.5) return h; if (t < G.turn) return m(h, S.A, easeOut(clamp((t - 2.5) / 0.3, 0, 1))); if (t < G.pull + 0.04) return m(S.A, S.B, smooth(clamp((t - G.turn - 0.06) / 0.66, 0, 1))); return m(S.B, S.C, smooth(clamp((t - G.pull - 0.04) / 0.22, 0, 1)));
};
// the blade: the hand it is in, where it points, how long it is. null: it is only the bar on his back
function lcBlade(a, t) {
  const G = CUT, S = lcS(a), q = N3.how(a), E = N3.end(a, t), o = NOB_WAY.nobCut(a, a.t0 + t); if (q === 'early' || t < G.pull - 0.02) return null; const h = nmHand(a, t, { x: o.x, y: o.y - (o.up || 0) }), d = S.d, hc = { x: S.C.x + d * 20, y: S.C.y - 27 }, lay = Math.atan2(hc.y - (S.my - 25), Math.abs(S.e - hc.x)) / D2R;
  let an, k = 1; if (!q) { const z = clamp((t - G.pull) / (G.hit - G.pull), 0, 1), e = Math.pow(z, 1.5); an = lerp(-62, -360 + lay, e); k = 0.16 + 0.84 * smooth(clamp(z * 1.25, 0, 1)); }
  else if (q === 'cut') { if (E > 0.95) return null; an = lay + 3 + (E < 0.55 ? (Math.floor(t * 38) % 2 ? 1 : -1) * 1.2 * (1 - E / 0.55) : 0); k = 1 - smooth(clamp((E - 0.58) / 0.3, 0, 1)) * 0.84; if (E > 0.6) an += 70 * smooth(clamp((E - 0.6) / 0.3, 0, 1)); }
  else { if (E > LCUT_OUT[1] + 0.12) return null; const u = smooth(clamp((E - 0.86) / 0.26, 0, 1)), v = smooth(clamp((E - 1.3) / 0.2, 0, 1)); an = lay - 4 * easeOut(clamp(E / 0.1, 0, 1)); an = lerp(lerp(an, 96, u), 242, v); k = lerp(1, 0.5, u); k = lerp(k, 0.17, smooth(clamp((E - 1.3) / 0.3, 0, 1))); }
  const r = an * D2R, L = S.L * k; return { x: h.x, y: h.y, an, L, B: { x: h.x + d * Math.cos(r) * L, y: h.y - Math.sin(r) * L } };
}
NobMetal.AT.nobCut = function (a, t, u) {
  if (!a.nb) return { home: 9 }; const N = NobMetal, S = lcS(a), q = N3.how(a), E = N3.end(a, t), G = CUT, d = S.d, M = u.mem.metal, hm = q === 'cut' ? 1.95 : q === 'end' ? 3.2 : q === 'early' ? 1.4 : 1e9; if (q && E > hm) return { home: E - hm };
  const o = NOB_WAY.nobCut(a, a.t0 + t), C = lcBlade(a, t), front = C && (!q && t > G.pull + 0.1 || q) && C.an > -300 && C.an < -150; return { row: q && E < 0.86 || !q && t > G.hit - 0.1 ? Math.min(...a.nb.R.map(z => z.y), o.y) - 1.2 : front ? o.y + 1 : o.y - 1.2, draw(g, T) {
    // whatever it was goes back into the road, and the bar comes up out of it to his back
    if (t < 0.5) { const w = N.foot(u, M.k), s = t / 0.24; if (s < 1) N.standing(g, u, M.k, w.x, w.y, T, 1 - s * s); N.pool(g, w.x, w.y, 17 * Math.sin(Math.min(1, t / 0.46) * Math.PI) ** 0.6, T); }
    if (C) { if (q) { const v = View.of(u), r = View.recoilOf(v, View.F.t); const x = (r ? r.dx : 0) + v.x - o.x; C.x += x; C.B.x += x; } N3.stretch(g, C.L > 70 ? 'blade' : 'bar', C, C.B, T, 1, C.L > 70 ? undefined : 0); return; }
    // on his back: its top over the shoulder on the party's side
    const f = N3.end(a, t) >= 0 || t < G.turn + 0.02 ? d : -d, p = poseAt(actionKeys(a), ART.nobody.poses, ART.nobody.rest, a.t0 + t), l = (p.rt || 0) * 0.5, k = t < 0.5 ? smooth(clamp((t - 0.16) / 0.26, 0, 1)) : 1, w = N.foot(u, M.k), y0 = o.y - 27 + (p.drop || 0), x0 = o.x - f * 4 + f * (p.hx || 0) * 0.5; const ya = t > 2.78 && t < 3.4 ? 5 * smooth(clamp((t - 2.78) / 0.05, 0, 1)) + (Math.floor(t * 38) % 2) * 0.8 : 0;
    const sk = q && E > hm - 0.3 ? clamp((E - hm + 0.3) / 0.3, 0, 1) : 0, X = lerp(w.x, x0, k) + (sk ? (N.foot(u, M.k).x - x0) * smooth(sk) : 0), Y = lerp(w.y + 34, y0, k) - 16 * Math.sin(k * Math.PI) + (sk ? 62 * sk * sk - 18 * Math.sin(sk * Math.PI) : 0), an = -90 + f * (24 + l) + (1 - k) * f * 340 + ya * f; if (sk) N.pool(g, w.x, w.y, 16 * sk, T);
    N.draw(g, 'bar', X, Y, an, T, { s: 28 - ya, cut: 0, floor: k < 1 || sk ? w.y + 1 : undefined });
  } };
};

// ---------------------------------------------------------------- and you: your feet go out from under you, all of you the same way, and there you lie until the click
NOB_TOSS.nobCut = function (a, T, u) {
  const b = nmLast(a, u, T); if (!b) return null; const S = lcS(a), d = S.d, s = T - b.nobT, G = CUT; if (a.nobBrk) { const K = a.nobBrk.tgt === u || nobSafe(b); return s < 0.7 ? { x: d * (K ? 9 : 14) * easeOut(clamp(s / 0.12, 0, 1)) * (1 - smooth(clamp((s - 0.5) / 0.2, 0, 1))), up: 0, roll: 0, pose: nobSafe(b) ? 'guard' : 'hurt', w: 1 - smooth(clamp((s - 0.5) / 0.2, 0, 1)) } : null; }
  if (nobSafe(b)) return null; const D = 0.62, X = d * 30, k = s / D; if (k < 1) return { x: X * easeOut(k), up: nobArc(s, D, 0, u.down ? 0 : -14, 620), roll: -d * 270 * smooth(k), pose: 'hurt' }; if (u.down) return null;
  const z = s - D, c = s - G.shut, j = 4 * Math.max(0, Math.sin(Math.min(1, z / 0.18) * Math.PI)) + (c > 0 ? 17 * Math.max(0, Math.sin(Math.min(1, c / 0.3) * Math.PI)) : 0); if (c < 0.62) return { x: X, up: -14 + j, roll: -d * 270, pose: 'hurt' };
  const w = (c - 0.62) / 0.46; return w >= 1 ? null : { x: X * (1 - smooth(w)), up: -14 * (1 - w) + 20 * Math.sin(w * Math.PI), roll: -d * lerp(270, 360, smooth(Math.min(1, w * 1.4))), pose: w < 0.5 ? 'hurt' : null };
};
N3.move('nobCut', {
  cam(a, s, c) {
    const S = lcS(a), G = CUT, H = a.actor, d = S.d, e = a.lastL - a.t0, q = N3.how(a), K = [[0.4, 2.2, { x: H.x + d * 10, y: H.y - 30, z: 1.75 }], [2.5, 2.8, { x: S.A.x + d * 12, y: S.A.y - 30, z: 1.8 }], [4.3, 5.0, { x: S.B.x + d * 6, y: S.B.y - 30, z: 1.95 }], [5.08, 5.2, { x: S.B.x + d * 4, y: S.B.y - 36, z: 2.2 }], [G.pull + 0.02, G.hit, N3.WIDE]].filter(z => !a.done || z[0] < e);
    if (q === 'end') K.push([e + 0.9, e + 1.5, { x: lerp(AW / 2, S.C.x, 0.35), y: AH / 2 - 16, z: 1.14 }], [e + G.shut, e + G.shut + 0.12, N3.WIDE], [e + 2.5, e + 3.2, c]); else if (a.done) K.push([e + 0.8, e + 1.5, c]); return K;
  },
  act(a, d, Sp) { const G = CUT; Sp('nobWet'); Sp('nobCatch', 0.44); for (const [t, s] of [[0.3, 'nobCloth'], [0.55, 'nobGrip'], [0.7, 'nobRise'], [2.5, 'nobCloth'], [2.8, 'nobYank'], [G.nah + 0.16, 'nobYawn'], [4.98, 'lcHush'], [G.pull, 'nobLcDraw'], [G.pull + 0.1, 'tbWhirl']]) Sp(s, t); for (let t = 4.34; t < 4.9; t += 0.24) Sp('nobStep', t); Fx.kind('lcSweep', { a, t0: a.t0 + G.pull, life: 0.46, over: false }); Fx.kind('lcGust', { a, t0: a.t0 + 0.6, life: 2 }); },
  stop(a, d, Sp) { Sp('nmRing'); Sp('nmRing', 0.06); Sp('nobSkid', 0.6); Sp('nobWet', 1.7); },
  land(a, u, k, hit, d, Sp, e) {
    const S = lcS(a), N = a.nb; View.of(a.actor).kick = null; if (!N.f1) { N.f1 = 1; Sp('lcCut'); N3.shake(a.nobBrk ? 9 : 5, d, 0.25); if (!a.nobBrk) { const L = a.lastL; Fx.kind('lcSplit', { floor: true, a, d, t0: e.t, life: CUT.shut + 1.1 }); Sp('lcSlide', 0.14); Sp('nobCloth', 1.0); Sp('nobClick', CUT.shut); Sp('nobQuake', CUT.shut + 0.02); View.nmShake = [{ t: e.t + CUT.shut + 0.02, amp: 13 }]; for (let i = 0; i < 9; i++) N3.dust(30 + i * 72, FLOOR_TOP + 4, 6, CUT.shut + 0.02 + 0.015 * i); Sp('nobWet', 3.0); } }
    if (hit && !a.nobBrk) { Fx.kind('lcThrough', { hitBehind: u, x: u.x, y: u.y - 26, d, n: e.blow.i, t0: e.t, life: 0.5 }); N3.dust(u.x + d * 30, u.y, 6, 0.62); Sp('nobFlat', 0.62); N3.dust(u.x + d * 30, u.y, 8, CUT.shut + 0.3); }
  },
});
{ const on0 = View.on; View.on = function (e) { const r = on0.call(this, e), a = e.act; if (e.type === 'act' && a.id === 'nobCut') this.lcNah = a; return r; };
  const up0 = View.update; View.update = function (t) { const r = up0.call(this, t), a = this.lcNah; if (a) { if (!this.F || this.F.act !== a) this.lcNah = null; else if (t >= a.t0 + CUT.nah) { this.lcNah = null; this.num(a.actor, null, 0, 'NAH.', 'taken', t + 0.1, { by: a.actor }); } } return r; }; }
// The place behind everybody, as it stands this frame: Lens.g, not the layer effects are drawn on, which has none of it (2026-12-23: until now the cut only drew its line and
// nothing slid). pad: a copy of it. S, P: from the stage's own pixels to that one's. Null when there is no such picture (the tools that draw the effects by themselves)
function lcScene(e) { const g = Lens.g; if (!g) return null; const W = g.canvas.width, H = g.canvas.height; let p = e.pad; if (!p || p.width !== W || p.height !== H) { p = e.pad = document.createElement('canvas'); p.width = W; p.height = H; } const pg = p.getContext('2d'); pg.setTransform(1, 0, 0, 1, 0, 0); pg.globalCompositeOperation = 'copy'; pg.drawImage(g.canvas, 0, 0); return { g, pad: p, W, H, S: Lens.W / Lens.low.width, P: LPAD / APX * Lens.W / Lens.low.width }; }
Object.assign(FX_KINDS, {
  // the blade, going round: where it has just been. White at the edge of it, the colours behind that, and it thins out to nothing
  lcSweep(q, e, u, dt) {
    const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const t = N3.now(a), S = lcS(a), G = CUT, d = S.d, t1 = Math.min(t, G.hit), C = lcBlade(a, t1 - 0.0005 > G.hit ? G.hit : Math.min(t1, G.hit - 0.001)); if (!C || N3.how(a) === 'cut' && t > G.hit + 0.04) return; const fade = clamp((t - G.hit) / 0.16, 0, 1), P = lcBlade(a, Math.max(G.pull, t1 - 0.07 * (1 - fade))); if (!P || fade >= 1) return;
    const a0 = C.an, a1 = P.an, span = a1 - a0; if (span < 1) return; const L = C.L, n = Math.ceil(span / 0.5); for (let i = 0; i < n; i++) { const k = i / n, an = (a0 + span * k) * D2R, c = d * Math.cos(an), s = -Math.sin(an), r0 = L * (0.64 + 0.32 * k), l = lerp(L, P.L, k); for (let r = l; r > r0; r -= 2) { const z = (l - r) / (l - r0 + 1), x = Math.round(C.x + c * r), y = Math.round(C.y + s * r); if (z + k > 0.75 && (x + y) & 1 || z + k > 1.1 && (x & 1)) continue; q.fillStyle = z < 0.035 ? '#ffffff' : z < 0.1 ? nobOilC(Math.floor(k * 5 + t * 9)) : z < 0.14 ? '#9aa0ba' : '#0b0b14'; q.fillRect(x, y, 2, 2); } }
  },
  // the wind he makes of it, standing there: long strokes going round him and up
  lcGust(q, e, u, dt) { const a = e.a; if (View.F.act !== a) { e.life = 0; return; } const H = a.actor, w = Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.5) * (u > 0.85 ? (1 - u) / 0.15 : 1); for (let i = 0; i < 12; i++) { const h = k => hash2(i, 41, k), z = (dt * (0.8 + 0.5 * h(1)) + h(2)) % 1, y = H.y - 92 * z, r = (34 + 16 * h(3)) * (0.7 + 0.5 * z), p = dt * 4.4 + h(4) * TAU, n = 26 * w * Math.sin(z * Math.PI); for (let k = 0; k < n; k++) { const b = p + k * 0.045, s = Math.sin(b); if (s < -0.2 && Math.abs(Math.cos(b)) < 0.5) continue; q.fillStyle = k > n - 4 ? '#ffffff' : i % 4 === 1 ? nobOilC(i + Math.floor(dt * 6)) : '#8d88a8'; q.fillRect(Math.round(H.x + Math.cos(b) * r), Math.round(y + s * r * 0.26), k > n * 0.6 ? 2 : 1, 1); } } },
  // through them: one thin black line with the light in it, and it opens, and shuts
  lcThrough(q, e, u, dt) { const L = 64 * easeOut(clamp(dt / 0.06, 0, 1)), o = 9 * Math.sin(Math.min(1, dt / 0.42) * Math.PI), m = -0.1 * e.d; for (let x = -L; x <= L; x++) { const k = 1 - Math.abs(x) / 65, w = Math.max(0, o * k * k), X = Math.round(e.x + x), Y = Math.round(e.y + m * x); if (w < 0.4) continue; q.fillStyle = '#ffffff'; q.fillRect(X, Math.round(Y - w) - 1, 1, 1); q.fillRect(X, Math.round(Y + w), 1, 1); q.fillStyle = nobOilC(Math.floor((x + 70) / 11 + dt * 12)); q.fillRect(X, Math.round(Y - w), 1, Math.max(1, Math.round(w * 2))); if (w > 2.4) { q.fillStyle = '#0a0a13'; q.fillRect(X, Math.round(Y - w) + 2, 1, Math.max(1, Math.round(w * 2) - 4)); } } },
  // and the place behind them. Everything over the line goes along it a little way, and stays there until he shuts the blade
  lcSplit(q, e, u, dt) {
    const sh = CUT.shut, g = easeOut(clamp(dt / 0.1, 0, 1)), s = dt < sh ? 3 * g + 53 * smooth(clamp((dt - 0.14) / 1.3, 0, 1)) : 56 * (1 - clamp((dt - sh) / 0.06, 0, 1)), up = 9 * s / 56, d = e.d, m = -0.115 * d, Y = x => 177 + m * (x - AW / 2), f = dt < sh + 0.06 ? 1 : 1 - clamp((dt - sh - 0.06) / 0.7, 0, 1), W = q.canvas.width, H = q.canvas.height;
    const C = s > 0.6 ? lcScene(e) : null; if (C) { const g2 = C.g; g2.save(); g2.setTransform(C.S, 0, 0, C.S, C.P, C.P); g2.beginPath(); g2.moveTo(-200, -200); g2.lineTo(AW + 200, -200); g2.lineTo(AW + 200, Math.round(Y(AW + 200))); for (let x = AW + 200; x >= -200; x -= 4) { const y = Math.round(Y(x)); g2.lineTo(x, y); g2.lineTo(x - 4, y); } g2.closePath(); g2.clip(); g2.setTransform(1, 0, 0, 1, 0, 0); g2.fillStyle = '#05050a'; g2.fillRect(0, 0, C.W, C.H); g2.setTransform(C.S, 0, 0, C.S, C.P, C.P); g2.beginPath(); g2.moveTo(-200, -200); g2.lineTo(AW + 200, -200); g2.lineTo(AW + 200, Math.round(Y(AW + 200) - up)); for (let x = AW + 200; x >= -200; x -= 4) { const y = Math.round(Y(x) - up); g2.lineTo(x, y); g2.lineTo(x - 4, y); } g2.closePath(); g2.clip(); g2.setTransform(1, 0, 0, 1, 0, 0); g2.drawImage(C.pad, Math.round(d * s) * C.S, Math.round(m * d * s - up) * C.S); g2.restore(); }
    const L = (AW + 120) * g, x0 = d < 0 ? AW + 60 - L : -60, x1 = x0 + L, w = dt < sh ? 1 + 1.6 * smooth(clamp((dt - 0.12) / 1.2, 0, 1)) : 1; for (let x = Math.round(x0); x < x1; x++) { const y = Math.round(Y(x)); if (f < 1 && hash2(x >> 3, 5, 5) > f) continue; q.fillStyle = dt < 0.09 ? '#ffffff' : '#07060c'; q.fillRect(x, y - Math.round(w) + 1, 1, Math.round(w * 2)); if (dt >= 0.09) { q.fillStyle = ((x + Math.floor(dt * 60)) % 90 + 90) % 90 < 34 ? nobOilC(Math.floor((x + dt * 60) / 30)) : '#3a3850'; q.fillRect(x, y - Math.round(w), 1, 1); } }
  },
});
Object.assign(SOUNDS, {
  lcHush(S, t) { S.tone(t, 0.46, { type: 'sine', f0: 62, f1: 48, gain: 0.16, attack: 0.1 }); S.tone(t, 0.3, { type: 'triangle', f0: 2480, f1: 2470, gain: 0.018, attack: 0.002 }); },
  nobLcDraw(S, t) { S.swish(t, { dur: 0.34, f0: 1400, fp: 7200, f1: 3000, q: 1.6, gain: 0.34, peak: 0.6, pan: 0.2 }); S.tone(t, 0.5, { type: 'sawtooth', f0: 880, f1: 2640, gain: 0.02, attack: 0.04 }); S.tone(t + 0.02, 1.0, { type: 'sine', f0: 2093, f1: 2110, gain: 0.04, attack: 0.02 }); },
  lcCut(S, t) { S.burst(t, { dur: 0.05, f: 6200, f1: 2400, q: 1, gain: 0.5 }); S.swish(t, { dur: 0.22, f0: 5200, fp: 2400, f1: 400, q: 0.8, gain: 0.4, peak: 0.1, pan: -0.5 }); S.thump(t, { f0: 210, f1: 30, dur: 0.5, gain: 0.8 }); S.tone(t, 1.7, { type: 'sine', f0: 1568, f1: 1560, gain: 0.05, attack: 0.002 }); },
  lcSlide(S, t) { S.burst(t, { dur: 1.4, f: 180, f1: 90, type: 'lowpass', gain: 0.22 }); S.tone(t, 1.4, { type: 'sawtooth', f0: 44, f1: 38, gain: 0.05, attack: 0.2 }); },
});
