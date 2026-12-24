'use strict';
// THE STALLHOLDER (area 5 act 2, plan 77 number 9), its effects and sounds: her stall, the goods in the air, what's left of them, and who's got them now.
Object.assign(SOUNDS, {
  // her voice, without any words in it: two notes through the nose, up and then down, over a whole square
  stlCall(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; for (const [d, f0, f1, L] of [[0, 300, 420, 0.13], [0.16, 440, 330, 0.24]]) { S.tone(t + d, L, { type: 'sawtooth', f0: f0 * k, f1: f1 * k, gain: 0.05 * g, attack: 0.02 }); S.noise(t + d, L, { filter: 'bandpass', f0: 1100 * k, f1: 900 * k, q: 6, gain: 0.32 * g, attack: 0.02 }); S.noise(t + d, L, { filter: 'bandpass', f0: 2500 * k, f1: 2100 * k, q: 7, gain: 0.14 * g, attack: 0.02 }); } },
  stlToss(S, t, o = {}) { const k = o.k || 1; S.swish(t, { dur: 0.16 / k, f0: 420 * k, fp: 1500 * k, f1: 600 * k, q: 1.2, gain: 0.28 * (o.g || 1), peak: 0.4 }); },
  // a plate on its way: it whistles
  stlSpin(S, t, o = {}) { const L = o.L || 0.34; for (let i = 0; i < L * 22; i++) S.noise(t + i / 22, 0.05, { filter: 'bandpass', f0: 1500 + 30 * i, f1: 1900 + 30 * i, q: 4, gain: 0.13, attack: 0.02 }); },
  stlSmash(S, t, o = {}) { const k = o.k || 1, g = o.g || 1, n = o.n || 9; S.burst(t, { dur: 0.02, f: 2600 * k, q: 0.7, gain: 0.6 * g }); S.thump(t, { f0: 260 * k, f1: 90, dur: 0.1, gain: 0.4 * g }); for (let i = 0; i < n; i++) { const d = 0.004 + 0.028 * i * (0.6 + 0.7 * ((i * 7) % 5) / 5), f = (2100 + 420 * ((i * 5) % 7)) * k; S.ring(t + d, { f, partials: [[1, 1, 0.09], [1.52, 0.5, 0.05], [2.4, 0.3, 0.03]], gain: 0.1 * g * (1 - i / (n * 1.3)), attack: 0.001 }); S.burst(t + d, { dur: 0.008, f: f * 1.4, q: 4, gain: 0.16 * g * (1 - i / (n * 1.2)) }); } },
  stlSplat(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; S.burst(t, { dur: 0.03, f: 560 * k, q: 0.7, gain: 0.6 * g }); S.noise(t, 0.13, { filter: 'bandpass', f0: 1300 * k, f1: 300, q: 1, gain: 0.5 * g, attack: 0.001 }); S.thump(t, { f0: 170 * k, f1: 60, dur: 0.12, gain: 0.45 * g }); for (let i = 0; i < 3; i++) S.noise(t + 0.03 + i * 0.024, 0.026, { filter: 'bandpass', f0: 900 + 300 * i, f1: 500, q: 3, gain: 0.14 * g, attack: 0.004 }); },
  stlPop(S, t, o = {}) { const g = o.g || 1; S.tone(t, 0.07, { type: 'sine', f0: 320, f1: 880, gain: 0.3 * g, attack: 0.002 }); S.burst(t, { dur: 0.012, f: 1500, q: 1, gain: 0.3 * g }); for (let i = 0; i < 6; i++) S.tone(t + 0.05 + i * 0.03, 0.05, { type: 'sine', f0: 600 + 170 * ((i * 3) % 5), f1: 900 + 170 * ((i * 3) % 5), gain: 0.07 * g, attack: 0.004 }); },
  stlBang(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.04, f: 400, q: 0.5, gain: 0.8 * g }); S.thump(t, { f0: 150, f1: 32, dur: 0.42, gain: 0.95 * g }); S.noise(t, 0.4, { filter: 'lowpass', f0: 2600, f1: 160, gain: 0.6 * g, attack: 0.002 }); for (let i = 0; i < 7; i++) S.burst(t + 0.08 + i * 0.05, { dur: 0.012, f: 1700 + 300 * (i % 3), q: 3, gain: 0.1 * g * (1 - i / 8) }); },
  stlGot(S, t, o = {}) { S.burst(t, { dur: 0.02, f: 700, q: 0.8, gain: 0.45 }); S.thump(t, { f0: 200, f1: 100, dur: 0.07, gain: 0.35 }); if (o.china) S.ring(t + 0.01, { f: 1850, partials: [[1, 1, 0.3], [2.3, 0.4, 0.14]], gain: 0.1, attack: 0.002 }); },
  // a coin or two on the wood
  stlTill(S, t, o = {}) { const n = o.n || 2; for (let i = 0; i < n; i++) S.ring(t + i * 0.075, { f: 2300 + 420 * (i % 3), partials: [[1, 1, 0.24], [1.48, 0.6, 0.16], [2.76, 0.4, 0.08]], gain: 0.13, attack: 0.001 }); },
  stlSnap(S, t, o = {}) { const k = o.k || 1, g = o.g || 1; for (const d of [0, 0.022]) { S.burst(t + d, { dur: 0.018, f: (d ? 900 : 1500) * k, q: 1.4, gain: 0.6 * g }); S.pluck(t + d, { f: (d ? 190 : 260) * k, gain: 0.3 * g, dur: 0.12 }); } S.thump(t, { f0: 230 * k, f1: 70, dur: 0.16, gain: 0.55 * g }); S.ring(t + 0.03, { f: 1200 * k, partials: [[1, 1, 0.07], [2.1, 0.4, 0.04]], gain: 0.07 * g, attack: 0.001 }); },
  stlWhip(S, t, o = {}) { const g = o.g || 1; S.swish(t, { dur: 0.2, f0: 300, fp: 2400, f1: 700, q: 0.9, gain: 0.5 * g, peak: 0.7 }); S.burst(t + 0.15, { dur: 0.012, f: 2600, q: 0.8, gain: 0.4 * g }); },
  stlSlap(S, t, o = {}) { const g = o.g || 1; S.burst(t, { dur: 0.03, f: 620, q: 0.6, gain: 0.75 * g }); S.pluck(t, { f: 130, gain: 0.4 * g, dur: 0.2 }); S.thump(t, { f0: 190, f1: 44, dur: 0.3, gain: 0.8 * g }); S.noise(t, 0.12, { filter: 'lowpass', f0: 2600, f1: 400, gain: 0.4 * g, attack: 0.001 }); },
  stlPlink(S, t, o = {}) { const k = o.k || 1; S.ring(t, { f: 1500 * k, partials: [[1, 1, 0.16], [2.7, 0.4, 0.07]], gain: 0.12, attack: 0.001 }); S.burst(t, { dur: 0.01, f: 1200 * k, q: 2, gain: 0.2 }); S.thump(t, { f0: 200, f1: 120, dur: 0.05, gain: 0.2 }); },
  stlHeave(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 520, f1: 760, q: 5, gain: 0.3, attack: 0.1 }); S.tone(t, 0.3, { type: 'sawtooth', f0: 170, f1: 230, gain: 0.05, attack: 0.08 }); },
});

// ---------------------------------------------------------------- her stall. It stands where she stands, whoever's behind it
// what there is of it at second t: { op: how far open, cl: the cloth, up(i): how high thing i is over it, or null if it's not there }
function stlStallAt(v, t) {
  const F = View.F, a = F && F.act, flat = { op: 1, cl: 1, up: () => 0 }, fall = (s, T) => { const z = T - s; return s >= T ? -3 * Math.exp(-(s - T) * 16) * Math.abs(Math.sin((s - T) * 26)) : z > 0.42 ? null : -520 * z * z - 60 * z; };
  if (v.stlAr != null && t < v.stlAr + 3.2 && t >= v.stlAr) { const s = t - v.stlAr, up = s < 1.02 ? null : clamp((s - 1.04) / 0.12, 0, 1); return up == null ? null : { op: up, cl: s < 1.42 ? 0 : clamp((s - 1.42) / 0.16, 0, 1), up: i => { const T = 1.74 + 0.2 * i; return s < T ? null : fall(s, T); } }; }
  if (v.u.down && v.stlFl != null) { const s = v.stlFl; return { op: 1 - clamp((s - 1.36) / 0.14, 0, 1), cl: s < 1.06 ? 1 : 0, up: i => (s < 0.46 + 0.15 * i ? 0 : null) }; }
  if (a && a.actor === v.u && a.stlT) { const s = t - a.t0, S = a.stlT; if (s < S.up) return flat; if (s < S.off) return { op: 1, cl: 0, up: i => { const z = s - S.up - 0.02 * i; return z < 0 ? 0 : -900 * z + 260 * z * z; } }; if (s < S.on) return null; const w = s - S.on; return { op: clamp(w / 0.12, 0, 1), cl: w < 0.36 ? 0 : clamp((w - 0.36) / 0.16, 0, 1), up: i => fall(w, 0.72 + 0.2 * i) }; }
  return flat;
}
function stlStall(v) { sfkProp(v, 'stall', () => v.u.y + (View.F.act && View.F.act.actor.side === 'hero' ? -0.5 : 1.4), (q, t) => {
  const S = stlStallAt(v, t); if (!S) return; const x = v.u.x, y = v.u.y, g0 = q.globalAlpha, A = v.u.down ? v.alpha : 1; if (A <= 0) return; q.globalAlpha = g0 * A; q.fillStyle = 'rgba(8,8,24,0.3)'; q.fillRect(x - 58, y - 1, 49, 2); q.fillRect(x - 54, y + 1, 41, 1); rftPut(q, stlTable(Math.round(S.op * 5) / 5, Math.round(S.cl * 4) / 4), x - 66, y);
  STL_SET.forEach(([k, X, up], i) => { const d = S.up(i); if (d == null || y + d < -60) return; rftPut(q, stlSetPic(k), x - X, y + STL_TB.top - 2 - up + d); }); q.globalAlpha = g0;
}); }

// ---------------------------------------------------------------- the goods
const STL_CH = ['#5c7898', '#a4c0d4', '#ecf8fc', '#2454b8'], STL_BITS = { plate: STL_CH, vase: STL_CH, pot: ['#381c48', '#8c48a0', '#c87cd4', '#ffe0ff'], potion: ['#c83c64', '#ff88a0', '#ffd8e0', '#ffffff'], bomb: ['#1c2030', '#383f58', '#6c7894', '#ffb040'], fish: ['#5080a0', '#98c4d4', '#e8fcfc', '#ffffff'] };
// it's broken. Bits of it, in the air and then on the deck: corners, not dots
function stlBits(x, y, fy, t0, k, n, o = {}) { const C = STL_BITS[k], sd = Math.round(t0 * 11) % 83, pw = o.pw || 1; sfkStand(t0, 3.2, () => fy - 1, (q, s) => { for (let i = 0; i < n; i++) { const h = j => hash2(i, j, sd), vx = ((h(1) - 0.5) * 190 + (o.dir || 0) * 50) * pw, vy = -(60 + 130 * h(2)) * pw, gy = fy - 3 + 9 * h(3), T = (-vy + Math.sqrt(vy * vy + 2 * 520 * Math.max(4, gy - y))) / 520, z = Math.min(s, T), X = x + vx * z * (s > T ? 1 : 1) + (s > T ? vx * 0.12 * (1 - Math.exp(-(s - T) * 7)) : 0), Y = Math.min(gy, y + vy * z + 260 * z * z) - (s > T ? 7 * Math.exp(-(s - T) * 8) * Math.abs(Math.sin((s - T) * 15)) : 0); if (s > 2.3 + 0.8 * h(4)) continue; const w = 1 + Math.round(3 * h(5) * (o.big || 1)), r = s < T ? Math.floor(s * 18 + i) % 4 : i % 4, c = C[i % 3]; for (let j = 0; j < w; j++) { const L = w - j; if (r & 1) se5Px(q, X + j, Y - L + 1, c, 1, L); else se5Px(q, X - (r ? j : -j), Y - j, c, L, 1); } se5Px(q, X, Y, C[3]); } }); }
// where a thing on its way is, z 0..1 of the flight
const stlArc = (A, B, up, z) => ({ x: lerp(A.x, B.x, z), y: lerp(A.y, B.y, z) - 4 * up * z * (1 - z) });
const STL_ROT = { plate: 1500, pot: 620, potion: 520, bomb: 300, fish: 900 };
function stlFlight(V, a, Q) {
  const av = V.of(a.actor), T0 = a.t0, S = STL_ST[Q.k], left = Q.far || Q.k === 'plate' ? !Q.far : false, F = V.F; let A = null; const b = a.blows[Q.b], tv = V.of(b.tgt), B = () => ({ x: tv.u.x + 7, y: tv.u.y - (Q.k === 'fish' ? 28 : 24) });
  sfkStand(T0 + Q.gr, 9, () => (b.grade ? tv.u.y + (Q.hide ? -0.5 : 1.2) : Math.max(tv.u.y, av.u.y) + 1.6), (q, s, t) => {
    const w = t - T0 - Q.t0, L = b.L; if (Q.gone && t > Q.gone) return; if (w < 0) { const h = Q.k === 'bomb' ? { x: (av.stlR.x + av.stlL.x) / 2, y: (av.stlR.y + av.stlL.y) / 2 - 7 } : left ? av.stlL : av.stlR; if (!h) return; A = { x: h.x, y: h.y - (Q.k === 'bomb' ? 0 : 3) }; rftPut(q, stlThing(Q.k, Q.k === 'plate' ? 20 : 0), A.x, A.y); if (Q.k === 'bomb') stlFuse(q, A.x, A.y, t); return; }
    if (!A) { const h = av.stlR || av; A = { x: h.x, y: h.y }; } const e = B(), z = (t - T0 - Q.t0) / (L - T0 - Q.t0), rot = -(STL_ROT[Q.k] * w); let p;
    if (z <= 1 || !b.grade) { p = z <= 1 ? stlArc(A, e, S.up, z) : e; if (!Q.sk) { Q.sk = 1; a5Streak(t, L, () => Q.p, { w: Q.k === 'plate' ? 4.5 : 5.5, len: 0.19, T: { plate: A5_TR.china, vase: A5_TR.china, pot: A5_TR.fruit, potion: A5_TR.fruit, bomb: A5_TR.fire, fish: A5_TR.sea }[Q.k], y: () => Math.max(tv.u.y, av.u.y) + 1.5, k0: 0.14 }); } Q.p = p; for (let i = 1; i < 4 && z <= 1; i++) { const zz = z - i * 0.055; if (zz < 0) break; const o = stlArc(A, e, S.up, zz); for (let j = 0; j < 4; j++) if (hash2(j, i, 3) > 0.2 * i) se5Px(q, o.x + (j - 1.5) * 3, o.y + (hash2(j, 1, 8) - 0.5) * 9, STL_BITS[Q.k][3 - (i > 2 ? 1 : 0)], 3, 1); } rftPut(q, stlThing(Q.k, rot), p.x, p.y); if (Q.k === 'bomb') stlFuse(q, p.x, p.y - 4, t); return; }
    const y = t - L, g = b.key === 'dodge' ? 'dodge' : b.grade; if (Q.g0 == null) Q.g0 = STL_ROT[Q.k] * -(L - T0 - Q.t0);
    if (g === 'clean') {          // got it
      const hx = tv.x + 9, hy = tv.y + (tv.lift || 0) - 36, k = smooth(clamp(y / 0.14, 0, 1)), sp = Q.g0 * (1 - k), got = b.stlGot;
      if (got === 'back' && y > 0.22) { const uv = V.of(a.actor), n = clamp((y - 0.22) / (STL_BACK - 0.22), 0, 1); if (n >= 1) { Q.gone = t; return; } const o = stlArc({ x: hx, y: hy }, { x: uv.u.x - 6, y: uv.u.y - 36 }, Q.k === 'bomb' ? 34 : 22, n); rftPut(q, stlThing(Q.k, 700 * n), o.x, o.y); if (Q.k === 'bomb') stlFuse(q, o.x, o.y - 4, t); return; }
      if (got === 'net' && y > 0.2) { const N = V.vis.find(x => x.u.kind === 'netmender'), n = clamp((y - 0.2) / 0.5, 0, 1); if (n >= 1 || !N) { Q.gone = t; return; } const o = stlArc({ x: hx, y: hy }, { x: N.u.x - 20, y: N.u.y - 16 }, 46, n); rftPut(q, stlThing(Q.k, 500 * n), o.x, o.y); return; }
      if (y > 0.78) { Q.gone = t; return; } const dn = smooth(clamp((y - 0.5) / 0.26, 0, 1)); Q.hide = y > 0.52; const tp = got === 'focus' && y > 0.24 ? -50 * smooth(clamp((y - 0.24) / 0.14, 0, 1)) * (1 - dn) : 0; rftPut(q, stlThing(Q.k, sp + tp), lerp(lerp(e.x, hx, k), tv.x - 2, dn), lerp(lerp(e.y, hy, k), tv.y + (tv.lift || 0) - 14, dn)); return;
    }
    if (g === 'good') {          // off their guard and over the boards. Not broken
      if (Q.roll == null) Q.roll = [34, 21, -30, 48].find(d => !V.vis.some(o => o !== tv && o.u.side === 'hero' && !o.u.down && Math.abs(o.u.x - (e.x + d * 1.35)) < 24 && tv.u.y + 5 < o.u.y + 4 && tv.u.y + 5 > o.u.y - 58)) || 21; const fy = tv.u.y + 5, n = y / 0.42, X = e.x + Q.roll * Math.min(1.35, n), Y = n < 1 ? lerp(e.y, fy - 6, n) - 4 * 20 * n * (1 - n) : fy - 6 - 6 * Math.exp(-(n - 1) * 3) * Math.abs(Math.sin((n - 1) * 5)); if (y > 2.4) { Q.gone = t; return; } if (y > 2.1 && Math.floor(t * 20) & 1) return; rftPut(q, stlThing(Q.k, Q.g0 + 420 * Math.min(1.35, n)), X, Y); return;
    }
    if (g === 'dodge') { const n = y / 0.3, fy = tv.u.y + 2; if (n >= 1) { Q.gone = t; stlLand(V, Q.k, tv.u.x - 34, fy - 4, fy, t, true); return; } rftPut(q, stlThing(Q.k, Q.g0 - STL_ROT[Q.k] * y), e.x - 42 * n, lerp(e.y, fy - 6, n * n)); return; }
    Q.gone = t;
  });
}
const stlFuse = (q, x, y, t) => { const i = Math.floor(t * 24); for (let k = 0; k < 6; k++) { const a = hash2(k, i, 5) * TAU, r = 1 + 4 * hash2(i, k, 9); se5Px(q, x + 4 + Math.cos(a) * r, y - 11 + Math.sin(a) * r, k < 2 ? '#ffffff' : k < 4 ? '#ffe070' : '#ff8c20'); } };
// it's come down: what that looks and sounds like
function stlLand(V, k, x, y, fy, t, soft) {
  if (k === 'fish') { Sfx.play('stlSplat', 0, { g: soft ? 0.6 : 1 }); stlFlop(x, fy, t); return; } if (k === 'bomb') { Sfx.play('stlBang', 0, { g: soft ? 0.6 : 1 }); stlBoom(x, y, t, soft ? 0.8 : 1.1); stlBits(x, y, fy, t, k, 7, { pw: 1.3 }); V.shake = { t0: t, amp: soft ? 5 : 9, dir: 0, len: 0.26 }; V.lights.push({ x, y, r: 80, col: [255, 180, 90], a: 0.3, t0: t, life: 0.3 }); return; }
  Sfx.play(k === 'potion' ? 'stlPop' : 'stlSmash', 0, { k: k === 'pot' ? 0.8 : k === 'vase' ? 0.66 : 1.1, n: k === 'vase' ? 22 : 9, g: soft ? 0.6 : 1 }); stlBits(x, y, fy, t, k, k === 'vase' ? 34 : 13, { big: k === 'vase' ? 2.2 : 1.2, pw: k === 'vase' ? 1.15 : 0.9 });
  if (k === 'pot' || k === 'potion') sfkStand(t, 0.6, () => fy + 1, (q, s) => { const c = k === 'pot' ? ['#8c5018', '#d08c38', '#ffe0a0'] : ['#c83c64', '#ff88a0', '#ffe8f0']; for (let i = 0; i < 16; i++) { const h = j => hash2(i, j, 21), vx = (h(1) - 0.5) * 120, vy = -40 - 90 * h(2), X = x + vx * s, Y = y + vy * s + 260 * s * s; if (Y > fy + 3) { se5Px(q, X - 1, fy + 2 * h(4), c[0], 3, 1); continue; } se5Px(q, X, Y, c[1 + (i & 1)], 1 + (i % 3 ? 0 : 1), 2); } });
}
// a fish on a deck. Twice, and then it thinks about it
function stlFlop(x, fy, t0) { sfkStand(t0, 2.4, () => fy + 0.6, (q, s) => { if (s > 2.05 && Math.floor(s * 20) & 1) return; const hop = (a, L, h) => { const z = (s - a) / L; return z > 0 && z < 1 ? 4 * h * z * (1 - z) : 0; }, u = hop(0, 0.34, 20) + hop(0.42, 0.24, 9) + hop(0.82, 0.2, 6), w = s < 1.02 ? Math.floor(s * 14) & 1 ? 26 : -26 : 6; rftPut(q, stlThing('fish', w + (s < 0.34 ? -500 * s : 0)), x - 26 * Math.min(1, s / 0.66), fy + 4 - u); }); }
// a small round bang, open in the middle: eight petals of fire with a gap between each, and smoke that curls away
function stlBoom(x, y, t0, s = 1) { Fx.kind('stlBurst', { x, y, R: 34 * s, seed: 3, t0, life: 0.62 }); sfkStand(t0 + 0.06, 0.9, () => 9e3, (q, z) => { for (let i = 0; i < 7; i++) { const h = j => hash2(i, j, 33), k = z / (0.55 + 0.35 * h(1)); if (k > 1) continue; const a = i / 7 * TAU + h(2), r = (14 + 22 * (1 - Math.pow(1 - k, 3))) * s, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * 0.8 - 22 * k, R = (5 - 3.4 * k) * s; for (let m = 0; m < 14; m++) { const b = m / 14 * TAU * (1 - 0.5 * k) + i; se5Px(q, X + Math.cos(b) * R, Y + Math.sin(b) * R, m < 5 ? '#c0a89c' : m < 10 ? '#80685c' : '#4c3c3c', 2, 1); } } }); }

// ---------------------------------------------------------------- the shapes of it
const STL_FIRE = ['#6c1808', '#d84c10', '#ff9c28', '#ffe07c', '#ffffff'];
FX_KINDS.stlBurst = (q, e, u, dt) => { const T = e.T || STL_FIRE, o = bxPop(dt, 0.05), f = bxFade(u, 0.36), g = 1 - Math.exp(-dt * 9); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2 + 0.24 * hash2(i, 1, e.seed), l = e.R * (0.8 + 0.4 * hash2(i, 2, e.seed)), r0 = e.R * (0.24 + 0.3 * g), P = []; for (let j = 0; j <= 6; j++) { const k = j / 6, r = lerp(r0, r0 + l * o * 0.8, k), b = a + 0.3 * k * (i & 1 ? 1 : -1); P.push([e.x + Math.cos(b) * r, e.y + Math.sin(b) * r * 0.86, Math.max(0.5, e.R * 0.15 * Math.pow(Math.sin(Math.PI * clamp(0.12 + 0.86 * k, 0, 1)), 0.8) * (1 - 0.6 * u))]); } bxStroke(q, P, T, f, e.seed + i, 1); } };
// something with corners came apart here: long triangles, all away from the one place
FX_KINDS.stlChip = (q, e, u, dt) => { const T = e.T || GOO_WH, o = bxPop(dt, 0.045), f = bxFade(u, 0.4), g = 1 - Math.exp(-dt * 10), n = e.n || 7; for (let i = 0; i < n; i++) { const h = j => hash2(i, j, e.seed), a = (e.dir < 0 ? Math.PI : 0) + (i / (n - 1) - 0.5) * 4.2 + 0.3 * (h(1) - 0.5), r0 = e.R * (0.2 + 0.4 * g), l = e.R * (0.5 + 0.44 * h(2)) * o, c = Math.cos(a), s = Math.sin(a), w = e.R * (0.1 + 0.07 * h(3)) * (1 - 0.4 * u), P = [[e.x + c * r0, e.y + s * r0, 0.6], [e.x + c * (r0 + l * 0.3), e.y + s * (r0 + l * 0.3), w], [e.x + c * (r0 + l * 0.34), e.y + s * (r0 + l * 0.34), w * 0.95], [e.x + c * (r0 + l), e.y + s * (r0 + l), 0.5]]; bxStroke(q, P, i % 3 === 2 ? [T[0], T[0], T[1], T[1], T[2]] : T, f, e.seed + i, 1); } };
// two flat things met, and this was between them
FX_KINDS.stlClap = (q, e, u, dt) => { const T = e.T || GOO_WH, o = bxPop(dt, 0.045), f = bxFade(u, 0.4), g = 1 - Math.exp(-dt * 12), R = e.R; for (const s of [-1, 1]) { const x = e.x + s * R * (0.5 - 0.24 * o + 0.18 * g), P = []; for (let j = 0; j <= 8; j++) { const k = j / 8 * 2 - 1; P.push([x + s * R * 0.16 * k * k, e.y + k * R * 0.7, Math.max(0.5, R * 0.1 * (1 - k * k * 0.8) * (1 - 0.5 * u))]); } bxStroke(q, P, T, f, e.seed + s, 1); } for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { const a = s * Math.PI / 2 + i * 0.42, r0 = R * (0.74 + 0.24 * g), l = R * (i ? 0.34 : 0.5) * o * (1 - 0.6 * u); bxStroke(q, [[e.x + Math.cos(a) * r0, e.y + Math.sin(a) * r0, 2], [e.x + Math.cos(a) * (r0 + l), e.y + Math.sin(a) * (r0 + l), 0.5]], T, f, e.seed + 4 + i, 1); } };
if (typeof EnPaint !== 'undefined') for (const k of ['stlBurst', 'stlChip', 'stlClap']) FX_KINDS[k] = EnPaint.wrap(FX_KINDS[k]);

// ---------------------------------------------------------------- the moves
ART.stallholder.actFx = function (V, a, t, due, dir) {
  const X = clbDo(V, a, t, due, dir), { av, u, T0, play, shake, light, at } = X, S = a.sf, B = a.blows, id = a.id; if (!av || !S) return;
  const land = i => X.hit(i, (b, x, y, o, v) => { const k = b.def.stl; if (o) return; if (b.grade === 'clean') { play('stlGot', b.L, { china: k === 'plate' || k === 'pot' || k === 'vase' }); return; } if (b.grade === 'good') { play('stlGot', b.L); return; } stlLand(V, k, x - 4, y, v.u.y, t); shake(t, k === 'bomb' ? 9 : 4, 0.18); }, 24);
  if (a.stl) {
    if (id === 'stlGo') at('cl', T0 + 0.1, q => play('stlCall', q)); else at('cl', T0 + 0.2, q => play('stlCall', q, { k: 1.16 }));
    a.stl.forEach((Q, i) => { at('g' + i, T0 + Q.gr, () => stlFlight(V, a, Q)); at('t' + i, T0 + Q.t0 - 0.05, q => { play('stlToss', q, { k: Q.k === 'bomb' ? 0.6 : Q.k === 'plate' ? 1.5 : 1 }); if (Q.k === 'plate') play('stlSpin', q + 0.05, { L: STL_ST.plate.fl }); if (Q.k === 'bomb') shake(q + 0.05, 2, 0.1); }); }); B.forEach((b, i) => land(i)); return;
  }
  if (id === 'stlVase') {
    at('dk', T0 + 0.22, q => { play('stlSnap', q, { g: 0.4, k: 0.8 }); play('stlHeave', q + 0.2); }); at('up', T0 + 0.78, q => { play('stlPlink', q, { k: 0.6 }); shake(q, 2, 0.1); }); for (let z = S.t1, i = 0; z < S.T - 0.4; z += 0.46, i++) at('w' + i, T0 + z + 0.05, q => play('stlHeave', q)); at('th', T0 + S.T - 0.12, q => { play('stlToss', q, { k: 0.5, g: 1.6 }); play('stlCall', q - 0.1, { k: 1.3, g: 0.6 }); });
    X.hit(0, (b, x, y, o, v) => { const g = b.grade; if (o) { stlLand(V, 'vase', b.tgt.x - 4, b.tgt.y - 10, b.tgt.y + 2, t); shake(t, 6, 0.24); return; } if (g === 'clean') { play('stlGot', b.L, { china: 1 }); shake(t, 6, 0.2); stlKeep(V, v, t); } else if (g === 'good') { play('stlGot', b.L, { china: 1 }); play('stlHeave', b.L + 0.1); shake(t, 5, 0.18); } else { stlLand(V, 'vase', x - 2, y - 2, b.tgt.y, t); shake(t, 12, 0.32); V.punch = { t0: t, amp: 0.08, x, y }; light(x, y, 60, t, 0.24, 0.2, [220, 236, 255]); } }, 26); return;
  }
  if (id === 'stlFold') {
    at('wh', T0 + 0.38, q => play('stlWhip', q)); at('up', T0 + 0.52, q => { for (let i = 0; i < 4; i++) play('stlPlink', q + 0.02 * i, { k: 1.4 - 0.2 * i }); Fx.dust({ x: u.x - 34, y: u.y - 22, dir: 0, n: 5, t0: q }); }); at('of', T0 + 0.86, q => play('stlSnap', q, { g: 0.5, k: 0.8 })); at('cr', T0 + S.T1 - 0.62, q => play('stlCall', q, { k: 1.2, g: 0.8 }));
    X.pre(0, 0.1, 'w', (b, q) => play('stlToss', q, { k: 0.7, g: 1.2 })); X.pre(1, 0.1, 'w', (b, q) => play('stlToss', q, { k: 0.56, g: 1.4 }));
    X.hit(0, (b, x, y, o) => { play('stlSnap', b.L, { g: 1.3 }); shake(t, 8, 0.2); if (!o) Fx.dust({ x, y: b.tgt.y, dir: 0, n: 4, t0: t }); }, 26); X.hit(1, (b, x, y, o) => { play('stlSlap', b.L); shake(t, 11, 0.28); V.punch = { t0: t, amp: 0.06, x, y }; if (!o) light(x, y, 50, t, 0.2, 0.18, [255, 230, 190]); }, 26);
    if (B[1].grade) { const N = T0 + a.stlT.on; at('on', N, q => { play('stlSnap', q); Fx.dust({ x: u.x - 32, y: u.y + 1, dir: 0, n: 6, t0: q }); }); at('cb', N + 0.36, q => play('stlWhip', q, { g: 0.7 })); for (let i = 0; i < 4; i++) at('pk' + i, N + 0.72 + 0.2 * i, q => play('stlPlink', q, { k: 1 + 0.18 * i })); at('ta', N + 1.42, q => play('stlCall', q)); } return;
  }
  if (id === 'stlTix') { at('c0', T0 + 0.22, q => play('stlCall', q, { k: 1.2 })); at('c1', T0 + 0.8, q => play('stlCall', q, { k: 1.1 })); at('tl', T0 + 1.0, q => play('stlTill', q, { n: 5 })); }
};
// the big vase is somebody's now. Over their head for a moment, to be looked at, and then down on the boards behind them, where it stays
function stlKeep(V, v, t0) {
  const F = V.F, L = F.stlV || (F.stlV = []), n = L.length % 3, h = v.u, W = { t0, x: h.x - 36 - 9 * n, y: h.y - 6 + 2 * n }; L.push(W); (V.props = V.props || []).push({ F, t0, t1: 1e9, y: () => (F.t - t0 > 0.62 ? W.y : h.y + 1), draw: (q, t) => { const s = t - t0, k = smooth(clamp(s / 0.16, 0, 1)), d = clamp((s - 0.62) / 0.34, 0, 1), up = { x: h.x + 4, y: h.y - 62 }, a = { x: lerp(h.x + 14, up.x, k), y: lerp(h.y - 28, up.y, k) }, X = lerp(a.x, W.x, smooth(d)), Y = lerp(a.y, W.y - 23, d * d); if (d >= 1) { q.fillStyle = 'rgba(8,8,24,0.32)'; q.fillRect(Math.round(W.x) - 9, W.y - 1, 19, 2); } rftPut(q, stlBig(lerp(-84, 0, k)), X, Y - (d >= 1 && s < 1.2 ? 2 * Math.abs(Math.sin((s - 0.96) * 20)) * Math.exp(-(s - 0.96) * 14) : 0)); } }); Sfx.play('stlPlink', 0.96, { k: 0.5 }); Sfx.play('stlTill', 0.5, { n: 5 });
}
ART.stallholder.cineCam = function (V, a, t, c) {
  const S = a.sf, v = V.of(a.actor), u = a.actor; if (!S || !v) return null; const R = sfkRow(V.F); if (a.id === 'stlTix') return se5Bare(V, a, t, c, R.x0 - 40, u.x + 120, 1.6, { z: 1.2, up: 74 }); const b = a.blows[a.done ? a.blows.length - 1 : Math.min(a.bi, a.blows.length - 1)], h = b.tgt || a.target;
  if (a.stl) return se5Frame(V, a, t, c, Math.min(h.x, R.x0) - 66, u.x + 58, { z: 1.45, up: 76, y: FIGHT_Y, ease: 4, stay: 0.7 }); return se5Frame(V, a, t, c, h.x - 90, Math.max(h.x + 150, v.x + 56), { z: a.id === 'stlVase' ? 1.5 : 1.6, up: a.id === 'stlVase' ? 72 : 60, y: h.y - 4, ease: 5, stay: 0.8 });
};
{
  const s0 = ART.stallholder.state; ART.stallholder.state = function (v, p, t, a) {
    const r = s0.call(this, v, p, t, a); stlStall(v); if (a && a.id === 'stlFold' && v.alpha > 0 && a.blows.some(b => t > b.L - 0.12 && t < b.L + 0.1)) { const J = stlJoint(p, stlHand(p, false)); clbTrail(v, t, jgWorld(v, p, J.H), jgWorld(v, p, clbMix(J.H, J.B, 0.9))); } else if (v.clbTr) v.clbTr.length = 0; if (!v.u.down) v.stlFl = null; return r;
  };
  const NM = { pouch: 'POTION: IN THE POUCH', net: 'IN THE NET' };
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments); if (!e.type || !e.type.startsWith('stl') || !e.unit) return r; const V = this, u = e.unit, v = V.of(u), t = e.t != null ? e.t : V.F.t; if (!v) return r;
    if (e.type === 'stlCatch') { const w = e.got === 'gold' || e.got === 'vase' ? '+' + e.n + ' GOLD' : e.got === 'focus' ? '+1 FOCUS' : e.got === 'back' ? 'NO THANKS' : NM[e.got]; V.num(u, null, 0, w, e.got === 'net' ? 'slow' : 'heal', t + 0.3); if (e.got === 'gold') Sfx.play('stlTill', 0.55); if (e.got === 'pouch' || e.got === 'focus') Sfx.play('stlPop', 0.3, { g: 0.5 }); }
    if (e.type === 'stlBroke') { V.num(u, null, 0, '-' + e.n + ' GOLD', 'slow', t + 0.36); Sfx.play('stlTill', 0.4, { n: 1 }); }
    if (e.type === 'stlBack') { V.num(u, null, 0, String(e.dmg), 'hit', t); stlLand(V, e.k, u.x - 6, u.y - 36, u.y, t); v.hurtT = t; }
    if (e.type === 'stlGift') { V.num(u, null, 0, 'SHE LIKES THAT', 'heal', t + 0.7); Sfx.play('stlCall', 0.7, { k: 1.25 }); }
    if (e.type === 'stlTix') { V.num(u, null, 0, 'TICKETS SOLD', 'slow', t + 0.1); } return r;
  };
}
// a goose has been through here (js/foes/goose-fx.js asks). What comes off the table, and who it's for: a plate, a pot
function stlKnock(V, a, t, due, dir, X) {
  const P = a.gooPot, sv = V.vis.find(q => q.u.id === P.s), hv = V.vis.find(q => q.u.id === P.h), b = a.blows[1]; if (!sv || !hv || !b) return;
  X.at('stk', P.t0, q => { Sfx.play('stlSnap', 0, { g: 0.7 }); for (let i = 0; i < 4; i++) Sfx.play('stlPlink', 0.03 * i, { k: 1.4 - 0.2 * i }); sv.stlKn = q; V.shake = { t0: q, amp: 6, dir: 0, len: 0.2 };
    sfkStand(q, 3, () => (b.grade ? hv.u.y + 1.2 : hv.u.y + 60), (g, s, T) => { const z = (T - q) / (b.L - q), A = { x: sv.u.x - 32, y: sv.u.y - 32 }, E = { x: hv.u.x + 6, y: hv.u.y - 26 }; if (z <= 1 || !b.grade) { const o = stlArc(A, E, 74, Math.min(1, z)); rftPut(g, stlThing('pot', -900 * Math.min(1, z)), o.x, o.y); return; } const y = T - b.L; if (b.grade === 'clean' && y < 0.6) rftPut(g, stlThing('pot', 0), hv.u.x + 9, hv.u.y - 36 + 20 * smooth(clamp((y - 0.4) / 0.2, 0, 1))); }); stlBits(sv.u.x - 24, sv.u.y - 30, sv.u.y + 2, q, 'plate', 12, { dir: -1 }); });
  X.hit(1, (c, x, y, o, v) => { if (c.grade === 'clean') Sfx.play('stlGot', 0, { china: 1 }); else stlLand(V, 'pot', x - 4, y, v.u.y, t, o); }, 24);
}
if (typeof clbIcons === 'function') clbIcons(A => {
  A.stlBuy = { pal: { a: '#ecf8fc', b: '#2454b8', c: '#a4c0d4', d: '#ffd860' }, rows: ['.aaaaa.', 'abbbbba', 'ab.c.ba', 'a..c..a', 'ab..cba', '.abcba.', '..c.a..'] }; A.stlGift = { pal: { a: '#ff88a0', b: '#c83c64', c: '#ffffff', d: '#9c6030' }, rows: ['..ddd..', '..ccc..', '...c...', '..aaa..', '.acaab.', '.aaaab.', '..abb..'] };
  A.stlTix = { pal: { a: '#f8f0d8', b: '#e04838', c: '#a02028' }, rows: ['.......', 'aaaaaaa', 'abaaaba', '.abbba.', 'abaaaba', 'aaaaaaa', '.......'] };
});

// ---------------------------------------------------------------- how she comes, and how she goes
ARRIVE.stallholder = { len: 3.1, there: false, keys: [[0, 'cry', 0], [0.92, 'cry', 0], [1.02, 'sn', 0.14, 'in'], [1.24, 'sn', 0], [1.36, 'clB', 0.14], [1.5, 'clA', 0.12], [1.62, 'pkA', 0.12], [1.72, 'pkB', 0.1], [1.92, 'pkC', 0.12], [2.12, 'pkB', 0.12], [2.32, 'pkC', 0.12], [2.54, 'ta', 0.18], [2.94, 'ta', 0], [3.1, 'idle', 0.16]],
  at: (v, s) => { const T = View.F ? View.F.t : 0; if (v.stlAr == null || Math.abs(T - s - v.stlAr) > 0.2) v.stlAr = T - s; const k = clamp(s / 0.96, 0, 1); return { dx: 190 * (1 - k), dy: 0 }; },
  cues: [[0.1, () => Sfx.play('stlCall', 0)], [1.02, (V, v, t) => { Sfx.play('stlSnap', 0); V.shake = { t0: t, amp: 3, dir: 0, len: 0.14 }; Fx.dust({ x: v.u.x - 32, y: v.u.y + 1, dir: 0, n: 6, t0: t }); }], [1.34, () => Sfx.play('stlWhip', 0, { g: 0.8 })], ...[0, 1, 2, 3].map(i => [1.74 + 0.2 * i, () => Sfx.play('stlPlink', 0, { k: 1 + 0.18 * i })]), [2.54, () => Sfx.play('stlCall', 0, { k: 1.12 })]] };
{ const s1 = ART.stallholder.state; ART.stallholder.state = function (v, p, t, a) { const s = v.stlAr != null ? t - v.stlAr : 9; if (s >= 0 && s < 1.02) { p.tb = 1; p.wg = 1; p.wk = s * 2.6; if (s > 0.92) p.wg = 1 - (s - 0.92) * 10; } else if (s < 1.4) p.tb = 0; const r = s1.call(this, v, p, t, a); if (s >= 0 && s < 1.02) p.tb = 1; if (v.u.down) p.tb = 0; return r; }; }
// that's it for today
FALL.stallholder = { len: 3.4, lie: 0.3, at: (v, s) => { v.stlFl = s; return { dx: 0, dy: 0 }; }, keys: [[0, 'hurt', 0.05, 'out'], [0.24, 'hurt', 0], [0.42, 'grN', 0.16], [0.52, 'pkA', 0.1], [0.62, 'grF', 0.08], [0.72, 'pkA', 0.08], [0.82, 'grN', 0.08], [0.92, 'pkA', 0.08], [1.02, 'clA', 0.1], [1.14, 'clB', 0.08, 'in'], [1.3, 'grB', 0.14], [1.46, 'foB', 0.1, 'in'], [1.7, 'du', 0.18], [1.84, 'du2', 0.1], [1.98, 'du', 0.1], [2.3, 'sit', 0.26], [2.7, 'sit', 0], [2.9, 'sit2', 0.2], [3.4, 'sit2', 0]],
  cues: [[0.02, () => Sfx.play('stlCall', 0, { k: 0.8, g: 0.6 })], ...[0, 1, 2, 3].map(i => [0.46 + 0.15 * i, () => Sfx.play('stlPlink', 0, { k: 1.4 - 0.14 * i })]), [1.04, () => Sfx.play('stlWhip', 0, { g: 0.8 })], [1.38, (V, v, t) => { Sfx.play('stlSnap', 0); Fx.dust({ x: v.u.x - 32, y: v.u.y + 1, dir: 0, n: 5, t0: t }); }], [2.26, () => { Sfx.play('stlHeave', 0); Sfx.play('stlTill', 0.1, { n: 1 }); }]] };
