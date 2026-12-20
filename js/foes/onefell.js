'use strict';
// THE ONE WHO FELL, drawn: its body, effects, sounds, entrance and fall (moves: onefell-moves.js). The look picked 2026-12-20 (A, the Pale Fire:
// docs/look/foes/area3act3/2-one-who-fell.png): Ash to the hair, burning white and blue. Only the sword and the scarf are still red.
//
// It has no poses and no rig of its own: it IS ART.heroGC's (js/hero-gc.js), stepped the same way and then painted over, so any change to how Ash
// moves is in it too. It always carries the sword Ash started with. oflC: 0..1 how far its blade has gone dark (the cut it's going to leave out).

const OF_T = L => L.map(PK), OF_PALE = OF_T(['#101a4c', '#2c50a4', '#5c94e0', '#9ccef8', '#dcf4ff', '#ffffff']), OF_RED = OF_T(['#5c0c10', '#b02018', '#f05020', '#ff9c38', '#ffe08c', '#fffbe0']), OF_DARK = OF_T(['#0a0a14', '#1c1c30', '#34344e', '#50506c', '#7c7c98', '#a8a8c0']);
const OF_P = ['#ffffff', '#dcf4ff', '#9ccef8', '#5c94e0', '#2c50a4'], OF_R = ['#fffbe0', '#ffe08c', '#ff9c38', '#f05020', '#b02018'];
const ofLum = c => ((c & 255) * 0.35 + ((c >> 8) & 255) * 0.5 + ((c >> 16) & 255) * 0.15) / 255, ofTone = (T, b, x, y) => T[clamp(Math.floor(b * T.length + (hash2(x, y, 2) - 0.5) * 0.35), 0, T.length - 1)];
// a tongue of fire on the sprite, licking
const ofFire = (p, w, h, T, s, lean, tm) => { for (let y = -2; y < h * 1.2; y++) { const u = Math.max(0, y / h), half = w * (u < 0.2 ? 0.85 + u * 0.75 : Math.pow(Math.max(0, 1.12 - u), 0.9) * 1.06), m = lean * u * u + Math.sin(y * 0.25 + s - tm * 0.9) * 1.6 * u; for (let x = -w * 1.3 - 3; x <= w * 1.3 + 3; x++) { const t = 1.12 - Math.abs(x - m) / Math.max(1, half) * 0.9 - u * 0.6 + (clbNz(x / 4 + s * 7 + 50, y / 6 + 50 - tm * 0.35, s) - 0.5) * (0.35 + u); if (t > 0.24) clbSpeck(clbOff(p, x, -y), T[t > 0.95 ? 4 : t > 0.75 ? 3 : t > 0.54 ? 2 : t > 0.36 ? 1 : 0], 0, false); } } };
// the scarf, only fire now: from the neck back
const ofScarf = (a, dir, n, s, tm) => { const C = clbCurve(a, dir, n, 4.2, -0.12, 20, s + tm * 0.16); for (let i = C.length - 1; i >= 0; i--) { const k = i / C.length, w = (2.4 + 4 * Math.sin(Math.PI * Math.min(1, k + 0.15))) * (1 - k * 0.45); for (let y = -w - 2; y <= w + 1; y++) for (let x = -3; x <= 3; x++) { const t = 1.15 - Math.abs(y) / (w + 0.5) * 0.75 - k * 0.6 + (clbNz((C[i].x + x) / 3 + 60 + tm * 0.5, (C[i].y + y) / 3 + 60, s) - 0.5) * (0.3 + k); if (t > 0.2) clbSpeck(clbOff(C[i], x, y), OF_RED[clamp(Math.floor(t * 5), 1, 5)]); } } };
// his poses, turned round to face the party
const OF_SP = {}, OF_POSES = (() => {          // looked up as they're used, not copied: some of his poses are added by files that load later (js/anim62-ash.js)
  const Q = GCH.poses, P = {}, from = {}, get = k => { if (k[0] === '_') return Q[k]; const q = Q[k] || (k === 'daze' && (Q.hurt || Q.kneel)); if (!q) return undefined; if (from[k] !== q) { from[k] = q; P[k] = Object.assign({}, q, { fl: 1 - (q.fl || 0) }); } return P[k]; };
  return new Proxy(P, { get: (o, k) => (typeof k === 'string' ? get(k) : o[k]), has: (o, k) => k in Q, ownKeys: () => Object.keys(Q).filter(k => k[0] !== '_'), getOwnPropertyDescriptor: (o, k) => (Q[k] ? { value: get(k), enumerable: true, configurable: true, writable: true } : undefined) });
})();
ART.onefell = {
  rest: 'idle', facing: 'left', poses: OF_POSES, hz: 60, stroke: ART.heroGC.stroke, face: { x: 4, y: -24, size: 30 }, hitY: 21, hitX: 4, front: 8, tall: 50, wide: 34, mass: 1, stride: 26, stepSfx: 'edgStep', noSwing: true, ghosts: true, ghostTint: '#9ccef8',
  edge: p => ART.heroGC.geom(p).edge, shoulder: p => ART.heroGC.shoulder(p),
  // (it's drawn facing its own +x and turned round on the stage, so its rig walks the other way: the cloth and hair still trail behind)
  live(v, p, t, act, action) { const d = v.flip ? -1 : 1, W = v.oflRig && v.oflRig.d === d ? v.oflRig : (v.oflRig = { d }); W.x = v.x * d; const L = ART.heroGC.live.call(ART.heroGC, W, p, t, act, action ? { move: { who: 'hero' } } : null); const k = Math.floor(t * 14); return { J: L.J, f: L.f, key: L.key + '|' + k + '|' + Math.round((p.oflC || 0) * 4) }; },
  idle(p, t, id, c) {
    ART.heroGC.idle(p, t, id, Object.assign({}, c, { braced: false })); const v = c && c.edgV, u = v && v.u, M = clbMind(v, t, c, !!(u && u.oflDue)), K = GCH.ch;
    clbMixIn(p, GCH.poses.kneel, M.want, K); clbMixIn(p, GCH.poses.guard, M.aim, K); if (M.dz > 0) { clbMixIn(p, GCH.poses.kneel, M.dz * 0.7, K); p.leanF += 0.1 * Math.sin(t * 1.5) * M.dz; }
  },
  hurt(h, p) { const H = GCH.poses.hurt, r = {}; for (const c of GCH.ch) if (c in p) r[c] = lerp(p[c], H[c], 0.8); return r; },
  state(v, p, t, a) {
    const W = clbWorld(v), E = this.edge(p), S = v.oflSkip; p.oflC = S && t < S + 0.2 ? smooth(clamp((t - S + 0.42) / 0.16, 0, 1)) : 0; p.oflT = Math.floor(t * 14); p.oflA = a && a.actor === v.u ? 1 : 0; p.oflK = v.u.oflDue || v.u.down ? 0.35 : 1;
    clbTrail(v, t, W(E[0]), W(E[E.length - 1])); v.oflTip = W(E[E.length - 1]);
  },
  draw(p, st, o = {}) {
    const J = o.live ? o.live.J : gcSolve(p), f = o.live ? o.live.f : gcFrameInfo(p, J, 0, p.stOn > 0.5, {}); GC.hunterFrame(OF_SP, J, GCH.pal, f, {});
    const d = new Uint32Array(OF_SP.g.getImageData(0, 0, OF_SP.w, OF_SP.h).data.buffer), up = Math.round((p.air || 0) * 0.8), tm = p.oflT || 0, dark = p.oflC || 0, go = p.oflA || 0, f1 = p.oflK == null ? 1 : p.oflK; prBegin(-95, -165, 95, 20);
    let hx = 0, hy = 0, n = 0, top = 1e9; for (let y = 0; y < OF_SP.h; y += 2) for (let x = 0; x < OF_SP.w; x += 2) { const c = d[y * OF_SP.w + x]; if (!(c >>> 24)) continue; const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255; if (Math.max(r, g, b) - Math.min(r, g, b) < 34 && r > 140) { hx += x; hy += y; n++; } if (y < top) top = y; }
    const H = n ? { x: hx / n + OF_SP.ox, y: hy / n + OF_SP.oy - up } : { x: 0, y: -31 - up }, neck = { x: H.x - 4, y: H.y + 9 };
    ofScarf(neck, go ? 188 : 202, go ? 11 : 8, 2, tm);
    for (const [x, y, w, h, s] of [[-7, 8, 5, 22, 1], [3, 3, 5, 18, 4], [-10, 18, 4.4, 13, 2]]) ofFire({ x: H.x + x, y: H.y + y }, w * (0.5 + f1 * 0.5), h * f1 * (go ? 1.15 : 1), WND_PK.pale, s, go ? -11 : -5, tm);
    prPart(); for (let y = 0; y < OF_SP.h; y++) for (let x = 0; x < OF_SP.w; x++) {
      const c = d[y * OF_SP.w + x]; if (!(c >>> 24)) continue; const X = x + OF_SP.ox, Y = y + OF_SP.oy, r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255, red = (r - Math.max(g, b)) / 255 > 0.17, l = ofLum(c), qx = X - PR.ox, qy = Y - up - PR.oy; if (qx < 0 || qy < 0 || qx >= PR.w || qy >= PR.h) continue;
      const i = qy * PR.SW + qx, T = red ? (dark > 0.1 && hash2(X, Y, 5) < dark * 1.2 ? OF_DARK : OF_RED) : OF_PALE; PR.col[i] = ofTone(T, red ? l * 1.25 + 0.06 : l * (0.6 + 0.4 * f1), X, Y); PR.id[i] = PR.cur;
    }
    wndMotes({ x: H.x - 4, y: H.y + 14 }, Math.round(12 * f1), 46, 48, WND_PK.pale, 4, tm); sprKeep(st, true, o.tint, '#e8f8ff');
  },
};
EDG_KINDS.add('onefell');
NUM_STYLE.onefell = { slant: 0.12, line: '#101a4c', drop: '#2c50a4', fill: ['#ffffff', '#ffffff', '#dcf4ff', '#9ccef8', '#5c94e0'] };

// ---------------------------------------------------------------- effects: his own moves, in the wrong colour
// a pillar of pale fire out of the floor
const ofPillar = (x, y, T0, h = 70, n = 5) => edgDo(T0, 0.6, (q, u, dt, t) => { const k = easeOut(clamp(u / 0.2, 0, 1)) * (1 - smooth(clamp((u - 0.45) / 0.55, 0, 1))); for (let i = 0; i < n; i++) wndFlameS(q, x + (i - (n - 1) / 2) * 12, y + (i % 2) * 3, 7 * k + 1, h * k * (0.45 + 0.55 * hash2(i, 1, 3)), t, i * 1.7, OF_P, 0.9); });
// fire running along the floor, a tongue at a time. P: the way, by time
const ofRun = (P, t0, t1, T = OF_P, h = 26) => edgDo(t0, t1 - t0 + 0.4, (q, u, dt, t) => { for (let i = 0; i < 40; i++) { const z = t0 + i * 0.018, g = t - z; if (z > t1 || g < 0 || g > 0.36) continue; const p = P(z); wndFlameS(q, p.x, p.y + (hash2(i, 1, 4) - 0.5) * 10, 4.5, h * Math.sin(g / 0.36 * Math.PI) * (0.6 + 0.6 * hash2(i, 2, 4)), t, i, T, 1); } });
ART.onefell.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, at } = X; if (!av) return; const id = a.id, B = wndBlows(a), from = a.move.oflFrom, blue = [140, 190, 255];
  if (from) {
    X.run(8, 0.5); if (a.oflSkip) { const s = a.oflSkip.at; av.oflSkip = s; at('sk', s - 0.4, T => { play('oflOut', T); const c = av.oflTip || { x: av.x, y: av.y - 24 }; Fx.kind('wndRing', { x: c.x, y: c.y, r0: 22, r: 4, T: OF_P.slice(2).concat('#101a4c'), t0: T, life: 0.3 }); }); } else if (av.oflSkip && av.oflSkip < T0) av.oflSkip = null;
    B.forEach((b, i) => {
      const last = i === B.length - 1, fire = from !== 'heroChain' && from !== 'quickSlash'; X.pre(i, 0.16, 's', (q, T) => play('oflCut', T, { k: 1 + 0.06 * i })); edgStreak(X, i, 0.15, 0.3, OF_P, { wide: 0.95, hold: 0.16 });
      edgLand(X, i, { snd: last && fire ? 'oflFire' : 'oflHit', snO: { k: 1 + 0.05 * i }, amp: last ? 3.6 : 2, spray: OF_P, then: (b, x, y, v) => {
        edgDo(b.L, 0.22, (q, k) => { const A = (i % 2 ? -0.5 : 0.6) * dir, l = 34 * easeOut(Math.min(1, k * 3)), w = 1 - k; A1FX.ln(q, x - Math.cos(A) * l, y - Math.sin(A) * l, x + Math.cos(A) * l, y + Math.sin(A) * l, OF_P[2], w, 3); A1FX.ln(q, x - Math.cos(A) * l, y - Math.sin(A) * l, x + Math.cos(A) * l, y + Math.sin(A) * l, OF_P[0], w, 1); }); X.light(v.u.x, v.u.y - 18, 60, b.L, 0.34, 0.26, blue);
        if (from === 'risingEmber' && last) ofPillar(v.u.x, v.u.y, b.L, 74, 5); if (from === 'risingEmber' && !i) ofPillar(v.u.x, v.u.y, b.L, 46, 2);
        if (from === 'cinderWheel') edgDo(b.L - 0.02, 0.5, (q, k, dt, tt) => { const R = 12 + 46 * easeOut(k); for (let j = 0; j < 16; j++) { const an = j / 16 * TAU + i + k * 3 * (i ? -1 : 1); wndFlameS(q, v.u.x + Math.cos(an) * R, v.u.y + Math.sin(an) * R * 0.3, 4 * (1 - k) + 1, 18 * (1 - k), tt, j, OF_P, 1); } });
        if (from === 'searBrand' && last) edgDo(b.L, 0.7, (q, k, dt, tt) => { const l = 20 * easeOut(Math.min(1, k * 5)), w = 1 - smooth(clamp((k - 0.5) * 2, 0, 1)); for (const s of [1, -1]) { A1FX.ln(q, x - l * s, y - l, x + l * s, y + l, OF_P[3], w, 5); A1FX.ln(q, x - l * s, y - l, x + l * s, y + l, OF_P[0], w, 2); } });
        if (from === 'blazingRush' || (from === 'heroChain' && last)) ofRun(wndWay([[b.L, v.u.x - dir * 6, v.u.y], [b.L + 0.24, v.u.x + dir * 64, v.u.y]]), b.L, b.L + 0.24, OF_P, last ? 30 : 18);
      } });
    });
    if (from === 'heartfire') X.pre(0, 0.03, 'p', (b, T, v) => v && edgDo(T, 0.5, (q, k, dt, tt) => { const h = easeOut(clamp(k / 0.25, 0, 1)), e = smooth(clamp((k - 0.3) / 0.7, 0, 1)), A = v.u.x - dir * 30, l = 170; for (let j = -5; j <= 5; j++) { const s = 1 - Math.abs(j) / 6, x0 = A + dir * l * e, x1 = A + dir * l * h * (0.5 + 0.5 * s); if ((x1 - x0) * dir > 0) A1FX.ln(q, x0, v.u.y - 22 + j * (1 + Math.sin(tt * 40 + j) * 0.1), x1, v.u.y - 22 + j * 0.5, OF_P[Math.min(4, Math.abs(j) >> 0)], 1, 1); } }));
  }
  if (id === 'oflFirst') {
    at('d', T0 + 0.7, T => { play('oflKnee', T); Fx.dust({ x: u.x, y: u.y, dir: 1, n: 4, t0: T }); }); at('g', T0 + 1.2, T => { play('oflUp', T); edgDo(T, 0.4, (q, k) => { for (let i = 0; i < 18; i++) { const an = hash2(i, 1, 6) * TAU, r = 60 * (1 - easeIn(clamp(k * 1.2 - hash2(i, 2, 6) * 0.2, 0, 1))); if (r < 4) continue; const x = av.x + Math.cos(an) * r, y = av.y - 20 + Math.sin(an) * r * 0.7; A1FX.ln(q, x, y, x + Math.cos(an) * 9, y + Math.sin(an) * 6, OF_P[i % 3], 1, i % 3 ? 1 : 2); } }); });
    edgStreak(X, 0, 0.2, 0.4, OF_P, { wide: 1, hold: 0.2 }); edgLand(X, 0, { snd: 'oflFire', amp: 8, spray: OF_P, then: (b, x, y, v) => { ofPillar(v.u.x, v.u.y, b.L, 100, 4); Fx.kind('wndRing', { x: v.u.x, y: v.u.y, r0: 8, r: 80, sq: 0.28, T: OF_P, t0: b.L, life: 0.5 }); Fx.kind('edgLumps', { x: v.u.x, y: v.u.y, n: 14, sp: 190, t0: b.L, life: 0.8 }); X.light(v.u.x, v.u.y - 20, 120, b.L, 0.6, 0.5, blue); } });
  }
  if (id === 'oflHome') {
    // the embers he's dropped: from behind the party, through each of them, to his open hand
    at('c', T0 + 0.6, T => { play('oflCall', T); const L = B.map(b => X.tv(b)).filter(Boolean); edgDo(T, B[B.length - 1].L + 0.45 - T, (q, k, dt, tt) => { for (let i = 0; i < 18 * B.length; i++) { const j = i % B.length, b = B[j], v = L[j]; if (!v || !b) continue; const o = (hash2(i, 1, 7) - 0.5) * 0.12, A = { x: v.u.x - dir * -(90 + 60 * hash2(i, 2, 7)), y: v.u.y - 60 * hash2(i, 3, 7) }, M = { x: v.u.x, y: v.u.y - 12 - 22 * hash2(i, 4, 7) }, E = { x: av.x + dir * 12, y: av.y - 40 }, t1 = b.L + o; const at2 = z => z < t1 ? { x: lerp(A.x, M.x, easeIn(clamp(1 - (t1 - z) / 0.75, 0, 1))), y: lerp(A.y, M.y, clamp(1 - (t1 - z) / 0.75, 0, 1)) + 5 * Math.sin(z * 5 + i) * clamp((t1 - z) * 3, 0, 1) } : { x: lerp(M.x, E.x, clamp((z - t1) / 0.4, 0, 1)), y: lerp(M.y, E.y, clamp((z - t1) / 0.4, 0, 1)) - 60 * ((z - t1) / 0.4) * (1 - (z - t1) / 0.4) * (hash2(i, 5, 7) - 0.3) }; if (tt > t1 + 0.4) continue; const p = at2(tt), p0 = at2(tt - 0.05), R = i % 4 ? OF_R : OF_P; A1FX.ln(q, p0.x, p0.y, p.x, p.y, R[2], 1, i % 5 ? 1 : 2); q.fillStyle = R[0]; q.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2); } }); });
    B.forEach((b, i) => edgLand(X, i, { snd: 'oflHit', snO: { k: 1.2 + 0.1 * i }, amp: 2, spray: OF_R })); at('e', B[B.length - 1].L + 0.4, T => { Fx.kind('wndRing', { x: av.x, y: av.y - 24, r0: 30, r: 5, T: OF_R, t0: T, life: 0.3 }); Fx.star({ x: av.x + dir * 10, y: av.y - 40, t0: T, size: 8 }); });
  }
  if (id === 'oflNot') {
    const b0 = B[0]; at('k', T0 + 0.1, T => { play('oflUp', T, { dur: 1.6 }); edgDo(T, b0.L - T, (q, k, dt, tt) => { for (const i of [0, 1, 2, 5, 6, 7]) wndFlameS(q, av.x + (i - 3.5) * 11, av.y + (i % 2) * 4 - 2, 2 + 3 * k, (14 + 60 * k * k) * (0.6 + 0.5 * hash2(i, 1, 3)), tt, i, OF_P, 0.9); }); });
    X.pre(0, 0.1, 'w', (b, T) => {
      play('oflFire', T, { k: 0.7 }); V.shake = { t0: T, amp: 8, dir, len: 0.5 }; X.light(av.x, av.y - 26, 120, T, 0.35, 0.5, blue); ofPillar(av.x, av.y, T, 120, 5); const P = wndWay([[T, av.x + dir * 12, av.y], ...B.map(b => { const v = X.tv(b); return [b.L, v.u.x, v.u.y]; })]), t1 = B[B.length - 1].L; ofRun(P, T, t1, OF_P, 60);
      for (const k of [0, 0.07, 0.15]) Fx.kind('wndRing', { x: av.x, y: av.y, r0: 12, r: 230 - k * 400, sq: 0.3, T: OF_P, t0: T + k, life: 0.7 });
    }); B.forEach((b, i) => edgLand(X, i, { snd: 'oflHit', amp: 3.4, spray: OF_P, big: true, then: (b, x, y, v) => ofPillar(v.u.x, v.u.y, b.L, 60, 3) }));
  }
};
{ const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments), v = e.unit && this.of(e.unit); if (e.type === 'oflKnee' && v) { Sfx.play('oflKnee', 0); this.num(v.u, null, 0, 'NOT YET', 'slow', e.t + 0.25); Fx.kind('wndBurst', { x: v.u.x, y: v.u.y - 18, fy: v.u.y, T: OF_P, n: 20, sp: 170, t0: e.t, life: 0.6, seed: 4 }); } return r; }; }
// a little pale fire on the floor, and then it's him, getting up
ARRIVE.onefell = { len: 2.3, keys: [[0, 'kneel', 0], [1.0, 'kneel', 0], [1.5, 'ready', 0.46], [1.8, 'ready', 0], [2.26, 'idle', 0.4]], at() { return { dx: 0, dy: 0 }; }, cues: [[0.02, (V, v, t) => { Sfx.play('oflUp', 0, { dur: 1 }); edgDo(t, 1.5, (q, k, dt, tt) => { const f = Math.sin(Math.min(1, k * 1.1) * Math.PI); for (let i = 0; i < 9; i++) wndFlameS(q, v.u.x + (i - 4) * 7, v.u.y + (i % 2) * 3, 3 + 5 * f, 70 * f * (0.5 + 0.5 * hash2(i, 1, 3)), tt, i, OF_P, 1); }); }]] };
// down on one knee, as always. This time that is all
FALL.onefell = { len: 2.9, lie: 0.5, keys: [[0, 'hurt', 0.1, 'out'], [0.5, 'hurt', 0], [1.0, 'kneel', 0.46, 'in'], [2.9, 'kneel', 0]], cues: [[0.96, (V, v, t) => { Sfx.play('oflKnee', 0); Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 5, t0: t }); }], [1.7, (V, v, t) => { Sfx.play('oflCall', 0, { g: 0.7 }); edgDo(t, 2.2, (q, k) => { for (let i = 0; i < 46; i++) { const z = k * 1.5 - hash2(i, 1, 8) * 0.5; if (z < 0 || z > 1) continue; const x = v.u.x + (hash2(i, 2, 8) - 0.5) * 30 + Math.sin(z * 6 + i) * 8 * z + View.dirOf(v.u) * 60 * z * z, y = v.u.y - hash2(i, 3, 8) * 36 - 90 * z; q.globalAlpha = 1 - z * z; q.fillStyle = (i % 3 ? OF_P : OF_R)[z < 0.5 ? 0 : 2]; q.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2); } q.globalAlpha = 1; }); }]] };
Object.assign(SOUNDS, {
  oflCut(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.2, f0: 500 * k, fp: 2300 * k, f1: 800 * k, q: 1.2, gain: 0.24, peak: 0.6 }); S.noise(t + 0.03, 0.26, { filter: 'bandpass', f0: 900, f1: 400, q: 0.8, gain: 0.12, attack: 0.04 }); },
  oflHit(S, t, o = {}) { const k = o.k || 1; S.burst(t, { dur: 0.02, f: 2200 * k, q: 1, gain: 0.3 }); S.thump(t, { f0: 190 * k, f1: 60, dur: 0.12, gain: 0.4 }); S.ring(t, { f: 880 * k, dur: 0.4, gain: 0.07, parts: [1, 2.01, 3.4] }); },
  oflFire(S, t, o = {}) { const k = o.k || 1; S.thump(t, { f0: 120 * k, f1: 34, dur: 0.4, gain: 0.6 }); S.noise(t, 0.7, { filter: 'lowpass', f0: 2600, f1: 260, q: 0.6, gain: 0.4, attack: 0.01 }); S.noise(t + 0.05, 0.6, { filter: 'bandpass', f0: 1600, f1: 500, q: 0.8, gain: 0.18, attack: 0.05 }); },
  oflKnee(S, t) { S.thump(t, { f0: 150, f1: 50, dur: 0.16, gain: 0.4 }); S.ring(t + 0.03, { f: 1240, dur: 0.5, gain: 0.09, parts: [1, 2.76, 5.4] }); },
  oflUp(S, t, o = {}) { const d = o.dur || 0.5; S.noise(t, d, { filter: 'bandpass', f0: 260, f1: 1500, q: 0.9, gain: 0.26, attack: d * 0.7 }); },
  oflCall(S, t, o = {}) { const g = o.g || 1; for (const [i, f] of [587, 698, 880, 1175].entries()) S.ring(t + i * 0.13, { f, dur: 1, gain: 0.07 * g, parts: [1, 2, 3.01] }); },
  oflOut(S, t) { S.noise(t, 0.24, { filter: 'bandpass', f0: 1800, f1: 300, q: 1, gain: 0.2, attack: 0.005 }); },
});
clbIcons(A => { A.oflHim = { pal: { a: '#ffffff', b: '#9ccef8', c: '#5c94e0', r: '#f05020', y: '#ffc050' }, rows: ['.aaaa..', 'abaaba.', 'abbbba.', '.cbbc..', 'rrryrr.', '.ccccrr', '.cc.c.r'] }; A.oflUp = { pal: { a: '#ffffff', b: '#9ccef8', c: '#5c94e0' }, rows: ['...a...', '..aba..', '.abbba.', 'aabbbaa', '..cbc..', '..cbc..', '..ccc..'] }; });
