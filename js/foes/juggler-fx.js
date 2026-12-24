'use strict';
// THE JUGGLER's effects (plan 72, section 3): the pattern over their head that never stops, how each object flies, the catches and the throws
// back, the trunk, the ladder, the wheel's track, the rope of the second half, the dark, the people who come out to watch, the sounds.
// The rule: juggler-moves.js. The body and the pictures of the objects: juggler.js.

const JG_BEAT = 0.3, JG_DWELL = 0.75, JG_ROPE = 18, JG_STAND = 15;          // (a throw every beat; how long each stays in a hand, in beats; how high the rope of the second half is, and how high her feet are on it: it gives a little)
const jgVis = () => { const F = View.F, u = F && F.units && F.units.find(jgIs); return u ? View.of(u) : null; };
const jgLineNow = () => { const v = jgVis(); return v ? (v.jgLn || 0) * JG_STAND : 0; };
const jgPx = (q, x, y, c, a = 1, w = 1) => { q.globalAlpha = a; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), w, w); }, jgH = (a, b, c) => hash2(a, b, c);
const JG_HOT = ['#ffffff', '#ffd8cc', '#ff9a8c', '#f45c70', '#b02848'], jgCont = g => ({ x: g.x, y: g.y - 25 });
const jgKeep = w => (w.u.kind === 'hero' ? { x: -15, y: -17, d: -1 } : { x: 11, y: -24, d: 1 });          // (where a fighter holds what they've caught: Ash down low in his free hand, behind him, since in front it's right over his face)

// ---------------------------------------------------------------- the pattern
// the hands: up and in as they throw, down and out as they catch, one after the other
function jgHands(v, t) { const f = k => { const u = ((t / JG_BEAT - k) % 2 + 2) % 2 / 2 * Math.PI * 2; return { x: -2.2 * Math.cos(u), y: -3.4 * Math.cos(u) + 1.6 * Math.sin(u) }; }; const r = f(0), l = f(1); return { r, l: { x: -l.x, y: l.y } }; }
// where the two ends of the pattern are: by the hands, or by the feet when they're upside down; followed softly, so a flick doesn't shake it
function jgEnds(v, t) {
  const p = v.p || JG_POSES.idle, up = Math.cos((p.roll || 0) * D2R) < -0.3, c = p.bx > 0.5 ? { x: v.x, y: v.y + (v.lift || 0) - 33 - (p.lg || 0) - (p.lid || 0) * 9 } : up ? jgMix(v.jgFt[0], v.jgFt[1], 0.5) : jgWorld(v, Object.assign({}, p, { roll: 0 }), { x: (p.lean || 0) * 0.5, y: -31 - (p.air || 0) + (p.drop || 0) * 0.6 }), E = v.jgE; if (up) c.y -= 4;
  if (!E || t < E.t || t - E.t > 0.4) v.jgE = { t, x: c.x, y: c.y }; else { const k = 1 - Math.exp(-(t - E.t) * 16); E.x += (c.x - E.x) * k; E.y += (c.y - E.y) * k; E.t = t; }
  const w = up ? 9 : 16, d = p.fl > 0.5 ? -1 : 1; return { r: { x: v.jgE.x + d * w, y: v.jgE.y - 1 }, l: { x: v.jgE.x - d * w, y: v.jgE.y + 1 } };
}
const JG_TURNS = { ball: 0.5, knife: 2, torch: 2, plate: 0.5, feather: 0.3, iron: 0, chair: 1, brolly: 0.5 };
function jgSpot(E, i, n, t, kind) {          // object i of n: thrown from one hand, coming down in one (the other, with an odd number)
  const N = Math.max(3, n), b = t / JG_BEAT, m = Math.floor((b - i) / N) * N + i, e = b - m, fly = N - JG_DWELL, h0 = ((m % 2) + 2) % 2, h1 = (((m + N) % 2) + 2) % 2, A = h0 ? E.l : E.r, B = h1 ? E.l : E.r, u = Math.min(1, e / fly), top = 24 + 9.5 * N, out = h0 === h1 ? Math.sign(A.x - (E.l.x + E.r.x) / 2) * 11 * 4 * u * (1 - u) : 0;
  const lift = kind === 'hero' ? 40 : 0; return { x: lerp(A.x, B.x, u) + out, y: lerp(A.y, B.y, u) - lift - top * 4 * u * (1 - u), ang: (kind === 'knife' || kind === 'torch' ? -90 : kind === 'feather' ? -30 : 0) + 360 * u * (JG_TURNS[kind] || 0) * (A.x > B.x ? -1 : 1), u };
}
// what is up there, each with a record of where it is drawn: { x, y, ang } and, on its way somewhere, { from, t0, dur, arc }
const jgRec = (v, o) => { const M = v.jgO || (v.jgO = new Map()); let r = M.get(o.n); if (!r) M.set(o.n, r = { o }); r.o = o; return r; };
const jgPatterned = (v, t) => v.u.jgAir.filter(o => { const r = jgRec(v, o); return !(r.fly && t < r.fly.end) && !(r.away && t < r.away); });
function jgGo(v, o, from, t0, dur, arc, x = {}) { const r = jgRec(v, o); r.fly = null; r.away = null; r.go = Object.assign({ from: { x: from.x, y: from.y }, t0, dur, arc }, x); }

// ---------------------------------------------------------------- how each kind flies. k 0 as it leaves the hand, 1 as it gets there. Returns where, which way up
const jgBez = (a, b, c, d, k) => { const m = 1 - k, f = q => m * m * m * a[q] + 3 * m * m * k * b[q] + 3 * m * k * k * c[q] + k * k * k * d[q]; return { x: f('x'), y: f('y') }; };
const JG_FALLS = 0.3, JG_SNAP = 0.34;          // (the cannonball: the part of its time you can see it fall; the umbrella: from the snap to the hit)
function jgPath(e, k) {
  const s = Math.sign(e.x1 - e.x0) || -1, A = { x: e.x0, y: e.y0 }, B = { x: e.x1, y: e.y1 }, T = e.fly, t = k * T, sky = e.way === 'sky', dx = B.x - A.x, face = s > 0 ? 0 : 180; let x, y, ang = 0, f = 0;
  if (e.k === 'knife') { if (sky) { x = B.x - s * 96 * (1 - k); y = B.y - 210 * (1 - k); ang = Math.atan2(210, s * 96) / D2R; } else { x = A.x + dx * k; y = lerp(A.y, B.y, k) - 3 * Math.sin(Math.PI * k); ang = Math.atan2(B.y - A.y, dx) / D2R; } }
  else if (e.k === 'iron') { const kf = 1 - JG_FALLS / T; if (k > kf) { const u = (k - kf) / (1 - kf); x = B.x - s * 10 * (1 - u); y = lerp(-90, B.y - 4, Math.pow(u, 1.15)); } else if (sky || k > 0.24) return { x: B.x, y: -120, ang: 0, off: true }; else { const u = k / 0.24; x = A.x + s * 26 * u; y = lerp(A.y, -100, 1 - Math.pow(1 - u, 1.6)); } }
  else if (e.k === 'plate') { const S = sky ? { x: B.x - s * 20, y: -60 } : A, P = jgBez(S, sky ? { x: B.x + s * 60, y: 10 } : { x: B.x - s * 10, y: Math.min(A.y, B.y) - 86 }, { x: B.x + s * 190, y: B.y - 34 }, { x: B.x + s * 7, y: B.y - 2 }, k); x = P.x; y = P.y; ang = 12 * Math.sin(t * 6) + (k > 0.6 ? s * 14 : -s * 10); }
  else if (e.k === 'feather') { const up = sky ? 0 : 0.2, u = clamp((k - up) / (1 - up), 0, 1), top = B.y - (sky ? 200 : 104), rock = Math.sin(u * Math.PI * 5) * 30 * (1 - Math.pow(u, 3)), h = smooth(Math.min(1, k * (sky ? 9 : 2.1))); if (k < up) { const w = k / up; x = lerp(A.x, lerp(A.x, B.x, 0.45), w); y = lerp(A.y, top, 1 - (1 - w) * (1 - w)); } else { x = lerp(sky ? B.x : lerp(A.x, B.x, 0.45), B.x, sky ? 1 : smooth(Math.min(1, u * 1.5))) + rock; y = lerp(top, B.y, u) + Math.abs(Math.cos(u * Math.PI * 5)) * 6 * (1 - u); } ang = -10 + 34 * Math.cos(u * Math.PI * 5) * (1 - u * 0.4); void h; }
  else if (e.k === 'brolly') { const H = { x: B.x - s * 5, y: B.y - 84 }, up = 0.46, dn = T - JG_SNAP; if (t < up) { const u = 1 - Math.pow(1 - t / up, 2); x = lerp(sky ? H.x : A.x, H.x, u); y = lerp(sky ? -60 : A.y, H.y, u); f = sky ? 0 : 1; ang = sky ? 0 : lerp(s * 40, 0, u); } else if (t < dn) { const h = t - up; x = H.x + 5 * Math.sin(h * 2.6); y = H.y + 5 * h - 2 * Math.sin(h * 5); ang = 9 * Math.sin(h * 2.6); } else { const u = (t - dn) / JG_SNAP, h = dn - up, y0 = H.y + 5 * h; x = lerp(H.x + 5 * Math.sin(h * 2.6), B.x, u); y = u < 0.3 ? y0 - 7 * Math.sin(u / 0.3 * Math.PI / 2) : lerp(y0 - 7, B.y - 6, Math.pow((u - 0.3) / 0.7, 1.5)); ang = 180; f = 1; } }
  else if (e.k === 'chair') { const t1 = JG_THING.chair.fly, C = { x: B.x - s * 6, y: B.y - 6 }; if (t < t1 || T <= t1 + 0.01) { const u = Math.min(1, t / t1); if (sky) { x = C.x - s * 34 * (1 - u); y = lerp(-70, C.y, Math.pow(u, 1.4)); } else { x = lerp(A.x, C.x, u); y = lerp(A.y, C.y, u) - 4 * 58 * u * (1 - u); } ang = s * (-430 + 430 * u) + s * 24; } else { const u = (t - t1) / (T - t1); x = C.x + s * 4 * u; y = C.y - 15 * 4 * u * (1 - u) + 3 * u; ang = s * (24 + 190 * u); } }
  else if (e.k === 'trunk') { x = B.x - s * 26 * (1 - k); y = lerp(-110, B.y - 6, Math.pow(k, 1.7)); ang = s * (-360 + 360 * k); f = k > 0.94 ? 0 : 0.5 + 0.5 * Math.sin(t * 17); }
  else { const top = e.k === 'torch' ? 56 : 68; if (sky) { x = B.x - s * 38 * (1 - k); y = lerp(-70, B.y, Math.pow(k, 1.5)); } else { x = A.x + dx * k; y = lerp(A.y, B.y, k) - 4 * top * k * (1 - k); } ang = e.k === 'torch' ? face - s * 720 * (T - t) : s * 200 * t; }
  return { x, y, ang, f };
}
// one on its way to a fighter: bright, with a thin line behind it curved the way it went
FX_KINDS.jgFly = function (q, e, u, dt) {
  // (whoever it was thrown at has gone down with it still in the air: it bends across to the one who gets it instead)
  if (e.b && e.b.tgt && e.g && e.b.tgt !== e.g && dt < e.fly) { const B = jgCont(e.b.tgt), T = Math.max(0.04, Math.min(0.28, e.fly - dt)); e.mv = { t: dt, T, x0: e.x1, y0: e.y1, x: e.x1 + B.x - jgCont(e.g).x, y: e.y1 + B.y - jgCont(e.g).y }; e.g = e.b.tgt; } if (e.mv) { const w = smooth(clamp((dt - e.mv.t) / e.mv.T, 0, 1)); e.x1 = lerp(e.mv.x0, e.mv.x, w); e.y1 = lerp(e.mv.y0, e.mv.y, w); }
  const k = clamp(dt / e.fly, 0, 1), P = jgPath(e, k); let ox = 0, oy = 0; if (e.o0) { const w = Math.max(0, 1 - dt / 0.14); ox = e.o0.x * w; oy = e.o0.y * w; } if (e.gone && dt > e.gone) return;
  const n = e.k === 'feather' ? 4 : 13, st = (e.k === 'knife' ? 0.02 : 0.021) / e.fly, hot = e.k === 'torch' || e.k === 'iron';
  for (let i = n; i > 0; i--) { const a = jgPath(e, Math.max(0, k - i * st)), b = jgPath(e, Math.max(0, k - (i - 1) * st)); if (a.off || b.off) continue; const L = Math.hypot(b.x - a.x, b.y - a.y), z = i / n, c = Math.ceil(L); if (L < 0.4 || L > 60) continue; for (let j = 0; j < c; j++) { const x = lerp(a.x, b.x, j / c) + ox, y = lerp(a.y, b.y, j / c) + oy; if (jgH(Math.round(x), Math.round(y), 3) < z * z * 0.8) continue; const C = e.k === 'torch' ? ['#fffbe0', '#ffd860', '#ff8a28', '#c03818'] : e.k === 'iron' ? ['#c8d0e8', '#8088a8', '#50587a', '#34384e'] : JG_HOT; jgPx(q, x, y, C[Math.min(3, Math.floor(z * 4))], 1 - z * 0.8, z < 0.45 && hot ? 2 : 1); if (hot && z < 0.7) jgPx(q, x + 1, y + (jgH(i, j, 5) - 0.5) * 5, C[2], 0.6 - z * 0.5); } }
  if (P.off) return; jgShow(q, e.k, P.x + ox, P.y + oy, P.ang, { f: e.k === 'torch' ? Math.floor(dt * 14) % 2 : e.k === 'trunk' ? Math.round(clamp(P.f, 0, 1) * 3) / 3 : P.f });
  if (e.k === 'knife' && dt < 0.1) jgStar(q, P.x, P.y, 6 * (1 - dt / 0.1) + 1);
};
const jgStar = (q, x, y, r, c = '#ffffff') => { for (let i = -Math.round(r); i <= r; i++) { jgPx(q, x + i, y, c, 1 - Math.abs(i) / (r + 1)); jgPx(q, x, y + i, c, 1 - Math.abs(i) / (r + 1)); } };
FX_KINDS.jgGlint = function (q, e, u) { jgStar(q, e.x, e.y, 7 * Math.sin(Math.PI * u)); };
// knocked loose, or let go of: it drops, bounces once and rolls away
FX_KINDS.jgSpill = function (q, e, u, dt) {
  const g = 520, d = dt - (e.wait || 0); if (d < 0) { jgShow(q, e.k, e.x, e.y, e.ang || 0); return; } const land = (-e.vy + Math.sqrt(Math.max(0, e.vy * e.vy + 2 * g * (e.fy - e.y)))) / g, h2 = e.k === 'iron' ? 3 : e.k === 'feather' ? 0 : 13, T2 = e.k === 'feather' ? 0 : 0.34, r = d - land, x = e.x + e.vx * (Math.min(d, land) + Math.max(0, Math.min(r, 0.9)) * 0.55), y = r < 0 ? e.y + e.vy * d + g / 2 * d * d : r < T2 ? e.fy - 4 * h2 * (r / T2) * (1 - r / T2) : e.fy;
  if (e.k === 'plate' && r > 0) { for (let i = 0; i < 9; i++) { const vx = (jgH(i, e.seed, 1) - 0.5) * 120, vy = -40 - 70 * jgH(i, e.seed, 2), yy = Math.min(e.fy + 2, e.fy + vy * r + 210 * r * r); jgPx(q, x + vx * Math.min(r, 0.5), yy, i % 3 ? '#fbf2e2' : '#64acec', 1 - u, i % 2 ? 2 : 1); } return; }
  const flat = r > T2 && !['ball', 'iron', 'chair'].includes(e.k); jgShow(q, e.k, x, y - (flat ? 1 : e.k === 'chair' ? 7 : 4), flat ? (e.k === 'brolly' ? 80 : 0) : e.k === 'chair' && r > T2 ? 90 : (e.ang || 0) + (d < land + T2 ? d : land + T2 + (['ball', 'iron'].includes(e.k) ? Math.min(r, 0.9) : 0)) * e.vx * 9, { a: 1 - clamp((u - 0.82) / 0.18, 0, 1), f: e.k === 'brolly' ? 1 : 0 });
};
// where it hit: a few small shards out along the way it came, and the thing's own bits
FX_KINDS.jgKnock = function (q, e, u, dt) {
  const n = e.big ? 13 : 8, C = e.cols || JG_HOT; for (let i = 0; i < n; i++) { const a = e.ang + (jgH(i, e.seed, 1) - 0.5) * (e.wide || 2.2), v = (e.big ? 130 : 85) * (0.4 + jgH(i, e.seed, 2)), r0 = 5 + v * (1 - Math.pow(1 - u, 2)) * e.life * 0.8, L = (e.big ? 11 : 7) * (1 - u); for (let j = 0; j < L; j++) jgPx(q, e.x + Math.cos(a) * (r0 + j), e.y + Math.sin(a) * (r0 + j) * 0.85 + 60 * dt * dt, C[Math.min(C.length - 1, Math.floor(u * 3) + (i % 2))], 1 - u * 0.7, j < L * 0.4 ? 2 : 1); }
};
FX_KINDS.jgFlame = function (q, e, u, dt) { for (let i = 0; i < 16; i++) { const h = jgH(i, e.seed, 1), k = dt / e.life + h * 0.3; if (k > 1) continue; const x = e.x + (jgH(i, e.seed, 2) - 0.5) * 20 + Math.sin(dt * 9 + i) * 2, y = e.y + 8 - 40 * k * (0.5 + h); jgPx(q, x, y, ['#fffbe0', '#ffd860', '#ff8a28', '#c03818'][Math.min(3, Math.floor(k * 4))], 1 - k * 0.6, k < 0.4 ? 3 : k < 0.7 ? 2 : 1); } };
FX_KINDS.jgConfetti = function (q, e, u, dt) { for (let i = 0; i < (e.n || 40); i++) { const a = -Math.PI / 2 + (jgH(i, e.seed, 1) - 0.5) * (e.wide || 1.9), v = 90 + 130 * jgH(i, e.seed, 2), s = 1 - Math.exp(-dt * 3), x = e.x + Math.cos(a) * v * s * 0.5 + Math.sin(dt * 5 + i) * 3, y = Math.min(e.fy, e.y + Math.sin(a) * v * s * 0.5 + 34 * dt * dt * (0.6 + 0.6 * jgH(i, e.seed, 3))); jgPx(q, x, y, ['#f45c70', '#fbf2e4', '#f0c048', '#ffb4ac'][i % 4], 1 - clamp((u - 0.75) / 0.25, 0, 1), (i + Math.floor(dt * 9)) % 3 ? 2 : 1); } };
FX_KINDS.jgHands = function (q, e, u) { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + s * (0.5 + i * 0.22), r = 7 + 9 * u; jgPx(q, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.9, i % 2 ? '#ffffff' : '#ffeca8', 1 - u, 2); } };          // (a catch: short bright strokes round the hands)

// thrown back by a fighter: hard and straight, turning, the line behind it in white
FX_KINDS.jgToss = function (q, e, u, dt) {
  const P = k => ({ x: lerp(e.x0, e.x1, k), y: lerp(e.y0, e.y1, k) - e.up * 4 * k * (1 - k) }), k = clamp(u, 0, 1), c = P(k); for (let i = 12; i > 0; i--) { const a = P(Math.max(0, k - i * 0.05)), z = i / 12; for (const s of [-2, 0, 2]) if (jgH(i, s + 9, Math.round(dt * 60)) > z * 0.7) jgPx(q, a.x, a.y + s * (1 - z), z < 0.4 ? '#ffffff' : z < 0.7 ? '#ffeca8' : '#f0c048', 1 - z, z < 0.5 ? 2 : 1); }
  jgShow(q, e.k, c.x, c.y, e.k === 'knife' ? Math.atan2(e.y1 - e.y0, e.x1 - e.x0) / D2R : e.k === 'torch' ? dt * 1300 : dt * 900, { f: e.k === 'brolly' ? 1 : 0 });
};

// ---------------------------------------------------------------- where the body goes in each move
const jgHome = v => ({ x: v.u.x, y: v.u.y });
const jgPts = (K, s) => {          // (through points { t, x, y } at their times, smoothly)
  if (s <= K[0].t) return { x: K[0].x, y: K[0].y, vx: 0 }; const n = K.length; if (s >= K[n - 1].t) return { x: K[n - 1].x, y: K[n - 1].y, vx: 0 }; let i = 0; while (s > K[i + 1].t) i++;
  const tan = (j, c) => (j <= 0 || j >= n - 1 ? 0 : (K[j + 1][c] - K[j - 1][c]) / (K[j + 1].t - K[j - 1].t)), a = K[i], b = K[i + 1], h = b.t - a.t, u = (s - a.t) / h, f = c => { const m0 = tan(i, c) * h, m1 = tan(i + 1, c) * h; return (2 * u * u * u - 3 * u * u + 1) * a[c] + (u * u * u - 2 * u * u + u) * m0 + (-2 * u * u * u + 3 * u * u) * b[c] + (u * u * u - u * u) * m1; };
  const d = c => ((6 * u * u - 6 * u) * a[c] + (3 * u * u - 4 * u + 1) * tan(i, c) * h + (-6 * u * u + 6 * u) * b[c] + (3 * u * u - 2 * u) * tan(i + 1, c) * h) / h; return { x: f('x'), y: f('y'), vx: d('x') };
};
function jgRidePts(v, a) {
  if (a.jgRP) return a.jgRP; const H = a.blows.map(b => b.tgt || a.target), L = Math.min(...H.map(h => h.x)), R = Math.max(...H.map(h => h.x)), y = jgHome(v).y, s = b => b.L - a.t0, K = [{ t: JG_RIDE - 0.02, x: v.u.x, y }];
  a.blows.forEach((b, i) => { const h = H[i]; K.push({ t: s(b), x: h.x + (i % 2 ? -4 : 4), y: h.y + 1 }); const nx = H[i + 1], t1 = nx ? s(a.blows[i + 1]) : a.jgEnd; K.push({ t: lerp(s(b), t1, nx ? 0.5 : 0.34), x: i % 2 ? R + 56 : L - 54, y: nx ? (h.y + nx.y) / 2 + (i % 2 ? 14 : -12) : h.y + 20 }); });
  const m = Math.max(...H.map(h => h.y)) + 22; K.push({ t: lerp(s(a.blows[2]), a.jgEnd, 0.7), x: (L + v.u.x) / 2, y: m }, { t: a.jgEnd, x: v.u.x, y }); return (a.jgRP = K);
}
const JG_LL = 90, jgLadX = (v, a) => a.target0x != null ? a.target0x : (a.target0x = (a.blows[0].def.jg === 'ladder' ? a.blows[0].tgt : (a.blows.find(b => b.def.jg === 'ladder') || a.blows[0]).tgt).x);
const jgLadA = (a, s) => { const T = a.jgLd.T, d = 0.66, k = (s - (T - d)) / d; return s < JG_LAD.up ? lerp(-86, 0, smooth(clamp((s - 0.42) / (JG_LAD.up - 0.42), 0, 1))) : k <= 0 ? 1.6 * Math.sin(s * 9) : 74 * Math.pow(clamp(k, 0, 1), 2.5) + 1.6 * Math.sin(s * 9) * (1 - clamp(k, 0, 1)); };          // (degrees from straight up, toward the party)
const jgLadTop = (v, a, s) => { const A = jgLadA(a, s) * D2R, bx = jgLadX(v, a) + 84; return { x: bx - Math.sin(A) * JG_LL, up: Math.cos(A) * JG_LL, bx }; };
// { x, y: up off the floor, gy: down the field, fl }: where they are, s seconds into the move
function jgWhere(v, a, s, w) {
  const H = jgHome(v), id = a.id, hs = View.F.units.filter(u => u.side === 'hero' && !u.down), L = Math.min(...hs.map(h => h.x), 232), Yb = Math.max(...hs.map(h => h.y), H.y), hop = (k, x0, x1, h) => ({ x: lerp(x0, x1, k), up: 4 * h * k * (1 - k) });
  if (id === 'jgOver') {
    const X = Math.max(70, (a.jgX != null ? a.jgX : (a.jgX = L - 60))), T = JG_OVER; if (w > 0.44) { const k = clamp((w - 0.44) / 0.66, 0, 1), P = hop(k, X, H.x, 118); return { x: P.x, up: P.up, gy: 0, fl: w > 1.2 ? 1 : 0 }; }
    if (s < T.run) return null; const k = clamp((s - T.run) / (T.there - T.run), 0, 1), u = k < 0.5 ? 0.46 * smooth(k * 0.9 / 0.45 * 0.5) * 2 : 0.46 + 0.54 * (1 - Math.pow(1 - (k - 0.5) * 2, 1.35)); return { x: lerp(H.x, X, u), up: 0, gy: (Yb - H.y + 16) * Math.sin(Math.PI * Math.min(1, u * 1.02)), fl: s >= T.there ? 0 : 1 };
  }
  if (id === 'jgWheel') { const P = jgPts(jgRidePts(v, a), s); const f = Math.abs(P.vx) > 12 ? (P.vx < 0 ? 1 : 0) : v.jgWf == null ? 1 : v.jgWf; v.jgWf = s < JG_RIDE || s > a.jgEnd - 0.02 ? 1 : f; return { x: P.x + (s < JG_RIDE && s > 0.5 ? 5 * Math.sin((s - 0.5) * 12) : 0), up: 0, gy: P.y - H.y, fl: v.jgWf }; }
  if (id === 'jgLadder') {
    const T = a.jgLd.T, B = jgLadTop(v, a, s), tx = jgLadX(v, a), gy = a.blows.find(b => b.def.jg === 'ladder').tgt.y - H.y, J = T - 0.2, HT = T + JG_LAD.heel, LX = tx + 34;
    if (w > 0.8) { const k = clamp((w - 0.8) / 0.62, 0, 1), P = hop(k, LX, H.x, 74); return { x: P.x, up: P.up, gy: gy * (1 - k), fl: 1 }; }
    if (s < JG_LAD.run) { const k = smooth(clamp((s - 0.18) / (JG_LAD.up - 0.22), 0, 1)); return { x: lerp(H.x, B.bx + 9, k), up: 0, gy: gy * k, fl: 1 }; }
    if (s < JG_LAD.top) { const k = (s - JG_LAD.run) / (JG_LAD.top - JG_LAD.run); return { x: lerp(B.bx + 8, B.x, k), up: B.up * k, gy, fl: 1 }; } if (s < J) return { x: B.x, up: B.up, gy, fl: 1 };
    const P = jgLadTop(v, a, J); if (s < HT) { const k = (s - J) / (HT - J); return { x: lerp(P.x, tx + 15, k), up: lerp(P.up, 23, k) + 4 * 34 * k * (1 - k), gy, fl: 1 }; }
    const k = clamp((s - HT - 0.1) / 0.36, 0, 1); return { x: lerp(tx + 15, LX, k), up: 23 * (1 - k * k) + 10 * Math.sin(Math.PI * k), gy, fl: 1 };
  }
  if (id === 'jgBox') {
    const B = a.jgBx, T = B.T, g = B.g, TX = H.x + 45, X = g.x + 31, GY = g.y - H.y, ON = 19;
    if (w > 1.1) { const k = clamp((w - 1.1) / 0.32, 0, 1), P = hop(k, TX, H.x, 22); return { x: P.x, up: ON * (1 - k) + P.up, gy: 0, fl: 1 }; }          // (off the lid and home)
    if (w > 0.36) { const k = clamp((w - 0.36) / 0.72, 0, 1), e = 1 - Math.pow(1 - k, 2.2); return { x: lerp(X, TX, e), up: ON, gy: GY * (1 - e), fl: 1 }; }
    if (s < JG_BOX.hop) return null; if (s < JG_BOX.shut) { const P = hop((s - JG_BOX.hop) / (JG_BOX.shut - JG_BOX.hop), H.x, TX, 34); return { x: P.x, up: P.up, gy: 0, fl: 1 }; }
    if (s < T - JG_BOX.pop) { const C = jgCreep(a, s); return { x: lerp(TX, X, C.q) + C.off + (s > T - 0.24 ? 1.2 * Math.sin(s * 95) : 0), up: 0, gy: GY * C.q, fl: 1 }; }
    if (s < T) { const k = (s - T + JG_BOX.pop) / JG_BOX.pop; return { x: lerp(X, g.x + 23, k * k), up: lerp(6, 14, k), gy: GY, fl: 1 }; }
    const k = clamp((s - T - 0.06) / (JG_BOX.land - 0.06), 0, 1); return { x: lerp(g.x + 23, X, smooth(k)), up: lerp(14, ON, k) + 4 * 74 * k * (1 - k), gy: GY, fl: 1 };
  }
  if (id === 'jgHold') {
    const C = a.jgHd, g = C.g, GY = g.y - H.y, X = g.x + 24; if (s < 0.28) return null; if (w > 0.22) { const k = clamp((w - 0.22) / 0.66, 0, 1), P = hop(k, X + 2, H.x, 84); return { x: P.x, up: P.up, gy: GY * (1 - k), fl: 1 }; }
    if (s < 0.86) { const k = smooth((s - 0.28) / 0.58); return { x: lerp(H.x, X, k), up: 0, gy: GY * k, fl: 1 }; }
    const st = (t0, d) => smooth(clamp((s - t0) / d, 0, 1)), hit = (t, d) => Math.pow(clamp((s - t + d) / d, 0, 1), 2), far = C.T2 - C.T1 > 0.8 ? 20 : 9; let o = 17 * st(1.3, 0.24); o = lerp(o, -4, hit(C.T1, 0.12)); o = lerp(o, far, st(C.T1 + 0.12, 0.24)); o = lerp(o, 2, hit(C.T2, 0.13)); return { x: X + o, up: 0, gy: GY, fl: 1 };
  }
  if (id === 'jgHeads') {
    const L = a.blows, tm = b => b.L - a.t0, G = b => (b.tgt || a.target), S0 = H.x - 74, e = L[L.length - 1], U = JG_HD.up; if (w > 0.1) { const g = G(e), k = clamp((w - 0.1) / 0.7, 0, 1), P = hop(k, g.x, H.x, 66); return { x: P.x, up: U(g) * (1 - k) + P.up, gy: (g.y - H.y) * (1 - k), fl: 1 }; }
    if (s < JG_HD.run) return null; if (s < JG_HD.leap) { const k = (s - JG_HD.run) / (JG_HD.leap - JG_HD.run); return { x: lerp(H.x, S0, k * (0.4 + 0.6 * k)), up: 0, gy: 0, fl: 1 }; }
    let i = L.findIndex(b => tm(b) > s); if (i < 0) { const g = G(e); return { x: g.x, up: U(g), gy: g.y - H.y, fl: 1 }; } const B = L[i], A = i ? L[i - 1] : null, t0 = A ? tm(A) + 0.07 : JG_HD.leap, t1 = tm(B), k = clamp((s - t0) / (t1 - t0), 0, 1), a0 = A ? { x: G(A).x, u: U(G(A)), g: G(A).y - H.y } : { x: S0, u: 0, g: 0 }, b0 = { x: G(B).x, u: U(G(B)), g: G(B).y - H.y }, d = t1 - t0;
    return { x: lerp(a0.x, b0.x, k) + (A && G(A) === G(B) ? 7 * Math.sin(Math.PI * k) : 0), up: lerp(a0.u, b0.u, k) + 4 * (A ? 64 * d * d : 30) * k * (1 - k), gy: lerp(a0.g, b0.g, smooth(k)), fl: b0.x > a0.x + 4 ? 0 : 1 };
  }
  if (id === 'jgBounce') {          // (all of it measured from where she stands on the rope)
    const B = a.jgBn, g = B.g, GY = g.y - H.y, low = 4 - JG_STAND; if (w > 0.08) { const k = clamp((w - 0.08) / 0.72, 0, 1), P = hop(k, g.x + 3, H.x, 96); return { x: P.x, up: low * (1 - k) + P.up, gy: GY * (1 - k), fl: 1 }; }
    if (s < JG_BN.l0) return { x: H.x, up: -5 * smooth(clamp(s / 0.3, 0, 1)) * (1 - smooth(clamp((s - 0.32) / 0.1, 0, 1))), gy: 0, fl: 1 };
    for (let i = 0; i < B.q.length; i++) { const e = B.q[i], n = B.q[i + 1]; if (s < e.c) { const k = (s - e.l) / (e.c - e.l); return { x: H.x, up: 4 * e.h * k * (1 - k), gy: 0, fl: 1 }; } if (n && s < n.l) return { x: H.x, up: -(6 + 2 * i) * Math.sin(Math.PI * (s - e.c) / (n.l - e.c)), gy: 0, fl: 1 }; }
    if (s < B.S) { const k = 1 - Math.pow(1 - clamp((s - B.c) / JG_BN.pull, 0, 1), 2); return { x: H.x + (k > 0.95 ? 0.9 * Math.sin(s * 80) : 0), up: -(JG_STAND - 2) * k, gy: 0, fl: 1 }; }
    const q = s - B.S, T = B.T - B.S, k = smooth(clamp((q - 0.4) / (T - JG_BN.fall - 0.4), 0, 1)); if (q < T - JG_BN.fall) { const r = clamp(q / 0.42, 0, 1); return { x: lerp(H.x, g.x + 3, k), up: lerp(2 - JG_STAND, JG_BN.top, r * (1.5 - 0.5 * r)), gy: GY * k, fl: 1 }; }
    const u = clamp((q - T + JG_BN.fall) / JG_BN.fall, 0, 1); return { x: g.x + 3, up: lerp(JG_BN.top, low, Math.pow(u, 1.25)), gy: GY, fl: 1 };
  }
  if (id === 'jgVol') { const h = a.target, X = h.x + 21, gy = h.y - H.y, k = smooth(clamp((s - 1.02) / 0.5, 0, 1)) * (1 - smooth(clamp((s - 1.68) / 0.55, 0, 1))); return { x: lerp(H.x, X, k), up: 0, gy: gy * k, fl: 1 }; }
  if (id === 'jgHalf') { const k = clamp((s - 2.44) / 0.6, 0, 1); return k > 0 && k < 1 ? { x: H.x, up: 4 * 62 * k * (1 - k), gy: 0, fl: 1 } : null; }
  return null;
}
// how far along the floor the trunk has got (0 home, 1 in front of them), a few steps away again, and whether it is up on her feet just now
function jgCreep(a, s) {
  const B = a.jgBx; let q = 0, off = 0, lg = 0; for (const [t0, t1, a0, a1] of B.go) { if (s >= t0) q = lerp(a0, a1, clamp((s - t0) / (t1 - t0), 0, 1)); lg = Math.max(lg, clamp((s - t0 + 0.12) / 0.1, 0, 1) * clamp((t1 + 0.1 - s) / 0.08, 0, 1)); } for (const [t0, t1, a0, a1] of B.away) { if (s >= t0) off = lerp(a0, a1, clamp((s - t0) / (t1 - t0), 0, 1)); lg = Math.max(lg, clamp((s - t0 + 0.12) / 0.1, 0, 1) * clamp((t1 + 0.1 - s) / 0.08, 0, 1)); } return { q, off, lg };
}
const jgClock = (v, a, t) => { const T = View.dispTime ? View.dispTime(a, t) : t, L = a.lastL + (a.tailLate || 0); return { s: T - a.t0, w: a.done && (a.move.tail || []).length ? T - L : -1 }; };
ART.juggler.liftOf = function (p, v, t, a) {
  const C = jgClock(v, a, t), W = jgWhere(v, a, C.s, C.w); v.jgW = W; if (!W) return null; if (W.gy) p.dz = (p.dz || 0) - W.gy; if (W.fl != null && !(p.fl < 0.5 && W.fl === 1)) p.fl = W.fl; return { x: W.x - v.u.x, y: -W.up };
};
// a volunteer held by the wrist, and then on their way up
ART.juggler.carryOf = function (v, t, a) {
  if (a.id !== 'jgVol' || v.u.jgUp || v.u !== a.target) return null; const J = View.of(a.actor), C = jgClock(J, a, t), W = jgWhere(J, a, C.s, -1); if (C.s < 1.56 || C.s > 2.9 || !W) return null; const k = smooth(clamp((C.s - 1.56) / 0.14, 0, 1)); v.jgDz = W.gy + J.u.y - v.u.y; return { x: (W.x - 19 - v.u.x) * k, y: C.s < 2.25 ? -5 * Math.abs(Math.sin((C.s - 1.56) * 9)) : C.s > 2.74 ? 8 * (C.s - 2.74) : 0 };
};
// (juggler.js asks for this as each frame is drawn) the rope, running feet, the wheel turning
const JG_OFFROPE = ['jgOver', 'jgWheel', 'jgLadder', 'jgVol', 'jgUlt', 'jgBox', 'jgHold', 'jgHeads'], JG_LANDS = { jgOver: 0.88, jgLadder: 1.2, jgBox: 1.22, jgHold: 0.66, jgHeads: 0.58, jgUlt: 1.72 };          // (and from when, after the last hit, the jump home is coming down on it)
function jgState(v, p, t, a) {
  const u = v.u, m = u.mem || {}, F = View.F; if (m.half && v.jgRopeT == null && !(a && a.id === 'jgHalf')) v.jgRopeT = t - 9;
  const back = a && a.done && (t > a.endT - 0.35 || JG_LANDS[a.id] && jgClock(v, a, t).w > JG_LANDS[a.id]), on = !!(m.half && v.jgRopeT != null && t >= v.jgRopeT && !u.down && !u.broken && !(a && JG_OFFROPE.includes(a.id) && !back)), d = t - (v.jgLt == null ? t : v.jgLt), was = v.jgLn || 0; v.jgLt = t; v.jgLn = clamp(was + (on ? 1 : -1) * Math.max(0, Math.min(d, 0.1)) * 5, 0, 1); if (was > 0.5 !== v.jgLn > 0.5) v.jgTw = { t, amp: 4 };
  v.lift = (v.lift || 0) - JG_STAND * smooth(v.jgLn) - (v.jgLn > 0 && v.jgLn < 1 && !v.jgW ? 5 * Math.sin(Math.PI * v.jgLn) : 0);          // (stepping up onto it or down off it is a small hop)
  if (p.bx > 0.5) { const C = a && a.jgBx ? jgCreep(a, jgClock(v, a, t).s) : { lg: 0 }, D = v.jgD ? v.jgD.d / 7 * Math.PI : 0, J = jgHands(v, t); p.lg = 6 * C.lg; p.ff = 5 + 3 * Math.cos(D); p.fb = -5 - 3 * Math.cos(D); p.ffy = Math.max(0, Math.sin(D)) * 3 * C.lg; p.fby = Math.max(0, -Math.sin(D)) * 3 * C.lg; p.rHx = J.r.x; p.rHy = J.r.y - 2; p.lHx = J.l.x; p.lHy = J.l.y - 2; const n = Math.floor(v.jgD ? v.jgD.d / 7 : 0); if (C.lg > 0.5 && v.jgBs != null && v.jgBs !== n) Sfx.play('jgTip', 0, { i: n % 2 }); v.jgBs = n; } if (v.jgLn > 0.5 && !a) { p.ff = lerp(p.ff, 4, 0.7); p.fb = lerp(p.fb, -4, 0.7); }
  jgStage(v, t);
  // running: the feet follow the ground covered
  const D = v.jgD || (v.jgD = { x: v.x, y: v.y, d: 0 }), st = Math.hypot(v.x - D.x, v.y - D.y); D.d += st > 60 ? 0 : st; D.x = v.x; D.y = v.y;
  if (p.run > 0.02) { const w = Math.min(1, p.run) * (st > 0.05 ? 1 : 0.4), f = ph => { const q = ((ph % 1) + 1) % 1; return q < 0.45 ? { x: lerp(12, -13, q / 0.45), up: 0 } : { x: lerp(-13, 12, smooth((q - 0.45) / 0.55)), up: 11 * Math.sin(Math.PI * (q - 0.45) / 0.55) }; }, a1 = f(D.d / 46), b1 = f(D.d / 46 + 0.5), n = Math.floor(D.d / 23); p.ff = lerp(p.ff, a1.x, w); p.fb = lerp(p.fb, b1.x, w); p.ffy = a1.up * w; p.fby = b1.up * w; p.drop += w * 1.5 * Math.abs(Math.sin(D.d / 23 * Math.PI)); if (v.jgFn != null && v.jgFn !== n) { Sfx.play('jgPat', 0); Fx.dust({ x: v.x, y: v.y, dir: 1, n: 2, t0: t }); } v.jgFn = n; }
  if (p.wh > 0.5) { p.wr = Math.round(D.d / 10 / D2R / 6) * 6 % 360; const q = p.wr * D2R; const k = smooth(clamp((p.wh - 0.5) * 2, 0, 1)); p.ff = lerp(p.ff, 0.5 + Math.cos(q) * 4, k); p.fb = lerp(p.fb, 0.5 - Math.cos(q) * 4, k); p.ffy = lerp(p.ffy, -12 - Math.sin(q) * 4, k); p.fby = lerp(p.fby, -12 + Math.sin(q) * 4, k); }          // (the feet find the pedals, and go round with the wheel)
}

// ---------------------------------------------------------------- the stage: what stands about on it, and everything in the air
const JG_SEATS = [[-196, 0], [-170, 1], [-144, 2], [-118, 3], [-92, 4], [-66, 5], [-183, 6], [-157, 7], [-131, 8], [-105, 9], [-79, 10], [-53, 11]], JG_FOLK = [['#6a4a2c', '#2c3a5c', '#e0b088'], ['#f4f0e4', '#d8d0c0', '#c89870'], ['#f4f0e4', '#e8e0d0', '#8a5a3c'], ['#a04858', '#7a88a8', '#f0c8a8'], ['cat'], ['#3c5a48', '#5a4a3c', '#d8a880'], ['#c8a040', '#4a3c5c', '#7a4c30'], ['#8a8a98', '#6a3c3c', '#e8c0a0'], ['#2c2c3c', '#8a6a48', '#c89070'], ['#7a3c5c', '#3c5a6a', '#f0d0b0'], ['#c87848', '#38483c', '#a87048'], ['#5a6a9a', '#7a5a7a', '#e0b890']];
function jgFolkDraw(q, v, t) {
  const F = v.jgF || View.F, n = F.jgSeats || 0, y0 = v.u.y, clap = v.jgClap != null && t - v.jgClap < 1.6 && t >= v.jgClap; for (const [dx, i] of JG_SEATS) {
    const back = i < 6, x = v.u.x + dx - 34, y = y0 - (back ? 58 : 46), a = 1, B = (X, Y, w, h, c) => { q.globalAlpha = a; q.fillStyle = c; q.fillRect(Math.round(X), Math.round(Y), w, h); }; B(x - 5, y - 9, 10, 2, '#6a2838'); B(x - 5, y - 18, 1, 9, '#5a3a24'); B(x + 4, y - 18, 1, 9, '#5a3a24'); B(x - 5, y - 18, 10, 2, '#7a5030'); B(x - 5, y - 7, 1, 7, '#4a2c1c'); B(x + 4, y - 7, 1, 7, '#4a2c1c');
    if (i >= n) continue; const C = JG_FOLK[i], at = (v.jgSatT && v.jgSatT[i]) || -9, s = clamp((t - at) / 0.4, 0, 1), up = (1 - smooth(s)) * 7 + (clap ? Math.abs(Math.sin(t * 13 + i * 1.7)) * 1.6 : 0), Y = y - up;
    if (C[0] === 'cat') { B(x - 3, Y - 16, 6, 7, '#2a2430'); B(x - 3, Y - 20, 6, 5, '#2a2430'); B(x - 3, Y - 22, 2, 2, '#2a2430'); B(x + 1, Y - 22, 2, 2, '#2a2430'); B(x - 2, Y - 18, 1, 1, '#f0c048'); B(x + 1, Y - 18, 1, 1, '#f0c048'); B(x + 3, Y - 11 + Math.round(Math.sin(t * 2)), 3, 1, '#2a2430'); continue; }
    const D = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => Math.round(v * k); return 'rgb(' + f(n >> 16) + ',' + f((n >> 8 & 255) * 0.92) + ',' + f(n & 255) + ')'; }, hair = D(C[0], 0.62), hairL = D(C[0], 0.85), top = D(C[1], 0.66), topL = D(C[1], 0.86), topD = D(C[1], 0.44), sk = D(C[2], 0.84), skD = D(C[2], 0.62), leg = '#241c30', big = i % 3 === 1 ? 1 : 0, h = clap ? Math.floor(t * 9 + i) % 2 : 0;
    B(x - 3, y - 8, 7, 3, leg); B(x - 3, y - 5, 2, 5, leg); B(x + 2, y - 5, 2, 5, leg);          // (knees over the seat's edge, feet on the ground)
    B(x - 4 - big, Y - 17, 8 + big * 2, 9, top); B(x - 3 - big, Y - 18, 6 + big * 2, 1, topL); B(x + 1, Y - 17, 2, 6, topL); B(x - 4 - big, Y - 15, 1, 7, topD); B(x - 1, Y - 19, 3, 2, skD);
    B(x - 3, Y - 26, 7, 7, sk); B(x - 3, Y - 26, 1, 7, skD); B(x + 1, Y - 23, 1, 1, '#1a0c14'); B(x + 3, Y - 23, 1, 1, '#1a0c14'); B(x - 4, Y - 28, 8, 3, hair); B(x - 3, Y - 29, 6, 1, hair); B(x - 4, Y - 25, 2, i % 2 ? 6 : 3, hair); B(x, Y - 28, 3, 1, hairL);
    B(x - 4 - big, Y - 14, 2, 4, topD); if (clap) { B(x - 1 - h, Y - 14, 2, 2, sk); B(x + 2 + h, Y - 14, 2, 2, sk); } else { B(x - 1, Y - 10, 2, 2, sk); B(x + 2, Y - 10, 2, 2, sk); }
  } q.globalAlpha = 1;
}
const jgTrunkAt = v => ({ x: v.u.x + 45, y: v.u.y - 11 });
function jgRopeDraw(q, v, t) {          // the rope of the second half: two short trestles and a line pulled tight between them, giving under their feet
  if (v.jgRopeT == null || t < v.jgRopeT - 0.45 || v.fallT != null && t > v.fallT + 9) return; const k = smooth(clamp((t - v.jgRopeT + 0.45) / 0.4, 0, 1)), W = 64, y = v.u.y, h = JG_ROPE; for (const s of [-1, 1]) { const x = v.u.x + s * W * k; for (let i = 0; i < h + 3; i++) { jgPx(q, x - 3 - i * 0.22 + 2, y - h - 2 + i, '#94602c', 1, 2); jgPx(q, x + 3 + i * 0.22 - 2, y - h - 2 + i, '#5a321c', 1, 2); } jgPx(q, x - 2, y - h - 4, '#f45c70', 1, 5); }
  // (pulled to a point under her feet for as long as they are on it, however far down she takes it. Let go of, or when she's hit, it hums)
  const n = Math.round(W * 2 * k), ft = -(v.lift || 0), on = (v.jgLn || 0) > 0.5 && Math.abs(v.x - v.u.x) < W - 6 && ft < h - 1, dn = on ? h - ft : 0, c = clamp((v.x - v.u.x + W) / (W * 2), 0.1, 0.9), hum = (t0, amp) => (t0 == null || t < t0 ? 0 : amp * Math.cos((t - t0) * 34) * Math.exp(-(t - t0) * 4.5)), w = hum(v.jgRopeT, 4) + (v.jgTw ? hum(v.jgTw.t, v.jgTw.amp) : 0) + (v.hit ? hum(v.hit.t0, 2) : 0);
  let py = null; for (let i = 0; i <= n; i++) { const x = v.u.x - W * k + i, u = i / n, z = u < c ? u / c : (1 - u) / (1 - c), Y = Math.round(y - h + (on ? dn * Math.pow(z, 1.15) + w * 0.4 * Math.sin(u * Math.PI * 2) * (1 - z) : w * Math.sin(u * Math.PI))), y0 = py == null ? Y : Math.min(Y, py), y1 = py == null ? Y : Math.max(Y, py); for (let j = y0; j <= Math.max(y0, y1 - 1); j++) { jgPx(q, x, j, i % 6 < 4 ? '#fbf2e4' : '#e0c8b0', 1); jgPx(q, x, j + 1, '#8a6a68', 1); } py = Y; }
}
function jgTrunkDraw(q, v, t) {
  const A = v.jgBa, Q = A && A.F === View.F && t < A.end() ? jgClock(v, A.a, t) : null; if (Q && Q.s > JG_BOX.shut - 0.14) {
    const a = A.a, B = a.jgBx; if (Q.s < B.T - JG_BOX.pop && Q.s > JG_BOX.shut) return; const h = jgHome(v), W = Q.w > 0.36 ? jgWhere(v, a, Q.s, Math.min(Q.w, 1.09)) : null, x = Q.s < 1 ? h.x + 45 : W ? W.x : B.g.x + 31, y = Q.s < 1 ? h.y : h.y + (W ? W.gy : B.g.y - h.y), d = Q.s - B.T, f = Q.s < 1 || d < JG_BOX.land - 0.08 ? 1 : 0; jgShow(q, 'trunk', x, y - 11 + (d > JG_BOX.land - 0.02 && d < JG_BOX.land + 0.06 ? 1 : 0), 0, { f }); return;
  }
  const T = jgTrunkAt(v), k = v.jgTrT != null ? clamp((t - v.jgTrT) / 0.34, 0, 1) : 1, f = Math.round((k < 1 ? Math.sin(Math.PI * k) : 0) * 4) / 4; for (let i = -13; i <= 13; i++) jgPx(q, T.x + i, T.y + 11, '#05040a', 0.35); jgShow(q, 'trunk', T.x, T.y + (k < 0.3 ? 1 : 0), 0, { f }); }
function jgStage(v, t) {
  const F = View.F; if (v.jgStF === F && Fx.list.includes(v.jgSt)) return; v.jgStF = F; v.jgSt = Fx.kind('jgSky', { v, t0: t - 1, life: 1e7 }); if (F.jgProps) return; F.jgProps = true; const P = View.props = View.props || [], far = 1e7;
  P.push({ F, t0: -1, t1: far, y: () => v.u.y - 60, draw: (q, T) => jgFolkDraw(q, v, T) }, { F, t0: -1, t1: far, y: () => v.u.y - 2, draw: (q, T) => { jgTrunkDraw(q, v, T); jgRopeDraw(q, v, T); jgBoardDraw(q, v, T); jgTrackDraw(q, v, T); } }, { F, t0: -1, t1: far, y: () => 1e6, draw: (q, T) => { jgLadDraw(q, v, T); jgNightDraw(q, v, T); } });
}
// everything in the air, over everyone's heads: what is up in the pattern, what is on its way back to it, what the fighters are holding
FX_KINDS.jgSky = function (q, e, u0, dt) {
  const v = e.v, t = e.t0 + dt, F = View.F; if (!F || v.u !== F.units.find(jgIs) || !v.p || !v.jgFt || v.alpha <= 0) return; const E = jgEnds(v, t), L = jgPatterned(v, t), n = L.length, hid = v.fallT != null && t > v.fallT + 0.1;
  v.jgPos = v.jgPos || new Map(); const night = v.jgNt != null && t > v.jgNt;
  if (!hid && !(v.jgWait != null && t < v.jgWait)) L.forEach((o, i) => {
    const r = jgRec(v, o), S = jgSpot(E, i, n, t, o.k); let x = S.x, y = S.y, ang = S.ang;
    // (a new place in the pattern is come to softly, never jumped to)
    if (r.i !== i || r.nn !== n) { if (r.i != null && r.x != null && !r.go) { r.dx = r.x - S.x; r.dy = r.y - S.y; r.dt = t; } r.i = i; r.nn = n; } if (r.dt != null) { const w = 1 - smooth(clamp((t - r.dt) / 0.4, 0, 1)); x += r.dx * w; y += r.dy * w; if (w <= 0) r.dt = null; }
    if (r.go) { const G = r.go, k = (t - G.t0) / G.dur; if (k >= 1) r.go = null; else if (k < 0) { x = G.from.x; y = G.from.y; if (G.hide) return; } else { let f = G.from, k2 = k, arc = G.arc; if (G.floor) { const b = 0.3, Q = { x: G.from.x + G.floor * 26, y: G.fy }; if (k < b) { x = lerp(f.x, Q.x, k / b); y = lerp(f.y, Q.y, Math.pow(k / b, 1.6)); ang += k * 500; r.x = x; r.y = y; if (o.k !== 'hero') jgShow(q, o.k, x, y, ang, { f: o.k === 'torch' ? Math.floor(t * 14) % 2 : 0 }); return; } f = Q; k2 = (k - b) / (1 - b); } const w = smooth(k2); x = lerp(f.x, x, w); y = lerp(f.y, y, w) - arc * 4 * k2 * (1 - k2); ang += (1 - k2) * 420; } }
    r.x = x; r.y = y; r.ang = ang; if (o.k === 'hero') return;
    if (o.k === 'torch') for (let j = 0; j < 5; j++) { const z = j / 5, c = Math.cos(ang * D2R), s = Math.sin(ang * D2R); jgPx(q, x + c * 9 + (jgH(j, Math.floor(t * 20), 1) - 0.5) * 5, y + s * 9 - j * 2.6, ['#ffd860', '#ff8a28', '#c03818'][Math.min(2, Math.floor(z * 3))], 0.8 - z * 0.6); }
    jgShow(q, o.k, x, y, ang, { a: night && o.k !== 'torch' ? 0.35 : 0.92, f: o.k === 'torch' ? Math.floor(t * 14 + o.n) % 2 : o.k === 'brolly' ? 1 : 0 });
  });
  for (const w of View.vis) if (w && w.u.side === 'hero' && w.u.jgHeld && w.u.jgHeld.length && !w.u.down) w.u.jgHeld.forEach((o, j) => {
    const k = smooth(clamp((t - (o.gotT == null ? t - 1 : o.gotT)) / 0.2, 0, 1)), K = jgKeep(w), hx = w.x + K.x + j * 2 * K.d, hy = w.y + (w.lift || 0) + K.y - j * 13 + Math.sin(t * 2.4 + j) * 0.8, x = o.got ? lerp(o.got.x, hx, k) : hx, y = o.got ? lerp(o.got.y, hy, k) - 14 * Math.sin(Math.PI * k) : hy; jgShow(q, o.k, x, y, o.k === 'torch' || o.k === 'knife' ? -70 : o.k === 'chair' || o.k === 'brolly' ? 0 : 0, { f: o.k === 'torch' ? Math.floor(t * 14) % 2 : 0 });
  });
};

// ---------------------------------------------------------------- the board and its knives, the wheel's track, the ladder
function jgBoardDraw(q, v, t) {
  const B = v.jgBd; if (!B || B.F !== View.F || t < B.t0 || t > B.t1) return; const g = B.g, k = clamp((t - B.t0) / 0.42, 0, 1), x = lerp(v.u.x - 20, g.x - 15, 1 - Math.pow(1 - k, 2)), y = g.y - 2, fall = clamp((t - B.t1 + 0.5) / 0.5, 0, 1); jgShow(q, 'board', x, y, -Math.round((k < 1 ? Math.sin(k * 9) * 5 : 0) - fall * fall * 80), { a: 1 - clamp((fall - 0.7) / 0.3, 0, 1) });
  if (k < 1) for (let i = 0; i < 6; i++) jgPx(q, x + 12 + i * 5, y + jgH(i, Math.floor(t * 20), 1) * 3 - 1, '#cfc0b8', 0.6 - i * 0.1, 2);
  if (!fall) for (const s of B.st) if (t >= s.t) { const w = Math.sin((t - s.t) * 60) * 4 * Math.exp(-(t - s.t) * 7); jgShow(q, 'knife', x + 6, s.y, 180 + w); }
}
function jgTrackDraw(q, v, t) {          // the thin line the wheel leaves on the ground
  const a = v.jgWa; if (!a || a.F !== View.F || !a.act.jgRP) return; const s = View.dispTime(a.act, t) - a.act.t0; for (let i = 0; i < 150; i++) { const z = i / 150, x = s - z * 1.5; if (x < JG_RIDE || x > a.act.jgEnd) continue; const P = jgPts(a.act.jgRP, x), Q = jgPts(a.act.jgRP, x - 0.01), n = Math.max(1, Math.ceil(Math.abs(P.x - Q.x))); for (let j = 0; j < n; j++) jgPx(q, lerp(P.x, Q.x, j / n), lerp(P.y, Q.y, j / n) - 1, z < 0.15 ? '#ffd8cc' : z < 0.5 ? '#f45c70' : '#7a1c38', (1 - z) * 0.9); }
}
function jgLadDraw(q, v, t) {
  const L = v.jgLa; if (!L || L.F !== View.F || t > L.t1) return; const a = L.a, s = View.dispTime(a, t) - a.t0, T = a.jgLd.T; if (s < 0.2) return; const bx = jgLadX(v, a) + 84, gy = a.blows.length ? a.blows.find(b => b.def.jg === 'ladder').tgt.y : v.u.y, after = s - T, A = after > 0 ? 74 + Math.min(10, after * 40) - 5 * Math.sin(Math.min(1, after / 0.25) * Math.PI) : jgLadA(a, s);
  if (s < 0.42) { jgShow(q, 'ladder', v.x + 30, v.y - 26, 180, { f: JG_LL }); return; }          // (on the shoulder, on the way over)
  jgShow(q, 'ladder', bx, gy, -90 - A, { f: JG_LL, a: 1 - clamp((t - L.t1 + 0.35) / 0.35, 0, 1) });
  if (after > -0.36 && after <= 0) for (let i = 1; i < 5; i++) { const B = jgLadA(a, s - i * 0.02) * D2R; for (let r = 40; r < JG_LL; r += 3) if (jgH(r, i, Math.round(t * 60)) > 0.3 + i * 0.13) jgPx(q, bx - Math.sin(B) * r, gy - Math.cos(B) * r, r > 74 ? '#ffd8cc' : '#94602c', 0.7 - i * 0.13, r > 74 ? 2 : 1); }
}

// ---------------------------------------------------------------- the lights out: dark over everything, and round holes of light where the fire is
let JG_DK = null;
function jgNightDraw(q, v, t) {
  if (v.jgNt == null || v.jgNF !== View.F || t < v.jgNt) return; const F = View.F, k = clamp((t - v.jgNt) / 0.16, 0, 1) * (v.fallT != null && t > v.fallT + 1.2 ? Math.max(0, 1 - (t - v.fallT - 1.2) / 0.8) : 1); if (k <= 0) return; const X0 = -160, Y0 = -120, W = 480, H = 280; if (!JG_DK) { JG_DK = document.createElement('canvas'); JG_DK.width = W; JG_DK.height = H; }
  const g = JG_DK.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.globalAlpha = 0.86 * k; g.fillStyle = '#04030c'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => { const cx = (x - X0) / 2, cy = (y - Y0) / 2, R = r * 0.6, G = g.createRadialGradient(cx, cy, 0, cx, cy, R); for (const [f, b] of [[0, 1], [0.35, 0.86], [0.6, 0.5], [0.8, 0.18], [1, 0]]) G.addColorStop(f, 'rgba(0,0,0,' + (a * b).toFixed(3) + ')'); g.globalAlpha = 1; g.fillStyle = G; g.fillRect(cx - R, cy - R, R * 2, R * 2); }, fl = i => 1 + 0.06 * Math.sin(t * 17 + i * 2.1);
  for (const o of v.u.jgAir) { const r = v.jgO && v.jgO.get(o.n); if (o.k === 'torch' && r && r.x != null && !(r.fly && t < r.fly.end)) hole(r.x, r.y, 46 * fl(o.n), 0.8); } for (const e of Fx.list) if (e.jgF && t >= e.t0 && t < e.t0 + e.life && !(e.gone && t - e.t0 > e.gone)) { const P = jgPath(e, clamp((t - e.t0) / e.fly, 0, 1)); hole(P.x, P.y, (e.k === 'torch' ? 74 : 26) * fl(1), e.k === 'torch' ? 1 : 0.5); }
  for (const w of View.vis) if (w && w.u.side === 'hero' && !w.u.down) { hole(w.x, w.y - 24, 52, 0.55); for (const o of w.u.jgHeld || []) if (o.k === 'torch') hole(w.x + 10, w.y - 26, 60 * fl(3), 0.8); } if (v.hit && t - v.hit.t0 < 0.25 && t >= v.hit.t0 || v.u.broken || F.act && F.act.actor.side === 'hero') hole(v.x, v.y + (v.lift || 0) - 26, 58, 0.5);          // (a fighter's own blade lights them for a moment)
  q.globalAlpha = 1; q.imageSmoothingEnabled = false; q.drawImage(JG_DK, X0, Y0, W * 2, H * 2);
}

// ---------------------------------------------------------------- what goes with each move
const jgFlySfx = { ball: 'jgLob', knife: 'jgZip', plate: 'jgWhirr', chair: 'jgTumble' };
ART.juggler.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v || !v.jgR) return; const T0 = a.t0, id = a.id, play = (n, at, o) => Sfx.play(n, Math.max(0, at - t), o), live = b => !(a.done && b.i >= a.bi);
  a.blows.forEach(b => {
    if (!b.jgFly || b.jgHalf || b.def.jg === 'hero' || !live(b)) return; const R = b.jgR, k = b.def.jg; if (!due('fl' + (b.jgO ? b.jgO.n : 'x') + '|' + R.toFixed(2), R)) return; const sky = b.jgWay === 'sky', g = b.tgt || a.target, r = b.jgO && jgRec(v, b.jgO), hand = b.jgWay === 'feet' ? v.jgFt[r && r.i % 2 ? 1 : 0] : k === 'iron' || k === 'chair' ? jgMix(v.jgR, v.jgL, 0.5) : (a.blows.filter(q => q.jgR < R).length % 2 ? v.jgL : v.jgR), last = k === 'chair' && !sky ? a.blows.find(q => q.jgO === b.jgO && q.jgHalf) : b, B = jgCont(g), fly = (last || b).L - R, from = b.jgWay === 'back' ? 1 : -1;
    const e = Fx.kind('jgFly', { jgF: true, b: last || b, g, k, x0: sky ? B.x - from * 60 * (jgH(b.i, 7, 1) > 0.5 ? 1 : 1) : hand.x, y0: hand.y, x1: B.x - from * 5, y1: B.y + (k === 'ball' ? -3 : k === 'torch' ? 0 : 0), fly, way: b.jgWay, t0: R, life: fly + 0.12, o0: !sky && r && r.x != null ? { x: r.x - hand.x, y: r.y - hand.y } : null }); b.jgE = e; if (last) last.jgE = e; if (r) { r.fly = { end: (last || b).L + 0.13, e }; r.go = null; }
    if (!sky && b.jgWay !== 'feet') play('jgFlick', R); if (b.jgWay === 'feet') { play('jgKick', R); Fx.kind('jgHands', { x: hand.x, y: hand.y, t0: R, life: 0.2 }); } if (k === 'knife') { play('jgGlint', R - 0.05); } if (jgFlySfx[k]) play(jgFlySfx[k], R, { d: fly });
    if (k === 'torch') for (let s = 0; s < fly - 0.1; s += 0.25) play('jgFwoom', R + s); if (k === 'iron') play('jgWhistle', sky ? b.L - 1.5 : R + 0.35, { d: (sky ? 1.5 : fly - 0.35) }); if (k === 'brolly') { if (!sky) play('jgFwump', R + 0.4); play('jgSnap', b.L - JG_SNAP); } if (k === 'trunk') { play('jgWhistle', R + 0.1, { d: 1.35, low: true }); for (let i = 1; i < 6; i++) play('jgLid', R + i * 0.24); } if (k === 'plate') play('jgWhirr', b.L - 0.5, { d: 0.5, near: true });
  });
  if (a.done && a.endT < 1e8) for (const k of ['jgRb', 'jgSk', 'jgPl']) if (v[k] && v[k].a === a) v[k].life = Math.max(0.01, a.endT - v[k].t0);          // (what follows a whole move goes when the move does)
  if (id === 'jgTop') { if (due('hd', T0 + 0.36)) play('jgPat', T0 + 0.36); if (due('h2', T0 + 0.6)) { play('jgBells', T0 + 0.6); Fx.dust({ x: v.x, y: v.y, dir: 1, n: 5, t0: T0 + 0.6 }); } }
  if (id === 'jgOver') {
    a.jgOver.list.forEach((o, i) => { const at = T0 + a.jgOver.t[i]; if (!due('up' + i, at)) return; const X = Math.max(70, a.jgX != null ? a.jgX : Math.min(...V.F.units.filter(u => u.side === 'hero' && !u.down).map(h => h.x)) - 60), land = T0 + JG_OVER.there + 0.12 + i * 0.1; a.jgX = X; play('jgFlick', at); play('jgLob', at, { d: land - at }); const r = jgRec(v, o), from = { x: v.jgR.x, y: v.jgR.y }; r.fly = null; r.go = null; r.away = land; Fx.kind('jgHigh', { k: o.k, x0: from.x, y0: from.y, x1: X + 6 + i * 4, y1: v.u.y - 34, up: 132 + i * 14, t0: at, life: land - at }); r.x = null; });
    if (due('run', T0 + JG_OVER.run)) play('jgBells', T0 + JG_OVER.run); if (due('cw', T0 + JG_OVER.there - 0.45)) play('jgSwish', T0 + JG_OVER.there - 0.45); if (due('cl', T0 + JG_OVER.there)) { play('jgPat', T0 + JG_OVER.there); Fx.dust({ x: a.jgX || 170, y: v.y, dir: -1, n: 6, t0: T0 + JG_OVER.there }); }
    if (a.done && due('bk', a.lastL + 0.46)) play('jgSwish', a.lastL + 0.46); if (a.done && due('bl', a.lastL + 1.1)) { play('jgPat', a.lastL + 1.1); Fx.dust({ x: v.u.x, y: v.u.y, dir: -1, n: 6, t0: a.lastL + 1.1 }); }
  }
  if (id === 'jgKnife') {
    if (due('bd', T0 + 0.36)) { const L = a.blows[0].L; v.jgBd = { F: V.F, g: a.target, t0: T0 + 0.36, t1: L + 1.1, st: [] }; play('jgScrape', T0 + 0.36); play('jgKick', T0 + 0.36); play('jgWood', T0 + 0.76); }
    a.jgK.forEach((R, i) => { if (!due('k' + i, R)) return; const g = a.target, y = g.y + [-51, -9, -27][i], B = { x: g.x - (i < 2 ? 11 : 4), y }, h = i % 2 ? v.jgL : v.jgR; play('jgGlint', R - 0.05); play('jgZip', R); Fx.kind('jgFly', { jgF: true, k: 'knife', x0: h.x, y0: h.y, x1: B.x, y1: B.y, fly: 0.45, t0: R, life: 0.45 }); if (i < 2) { v.jgBd.st.push({ t: R + 0.45, y }); play('jgThunk', R + 0.45); Fx.kind('jgKnock', { x: g.x - 9, y, ang: 0, wide: 2.4, seed: i, cols: ['#d0984c', '#94602c', '#5a321c'], t0: R + 0.45, life: 0.24 }); } });
  }
  if (id === 'jgWheel') {
    v.jgWa = { F: V.F, act: a }; if (due('hp', T0 + 0.38)) play('jgSwish', T0 + 0.38); if (due('on', T0 + 0.52)) play('jgBells', T0 + 0.52); if (due('go', T0 + JG_RIDE)) play('jgRoll', T0 + JG_RIDE, { d: a.jgEnd - JG_RIDE });
    jgRidePts(v, a).slice(1, -2).forEach((P, i) => { if (i % 2 && due('tn' + i, T0 + P.t)) { play('jgSkid', T0 + P.t); Fx.sparks({ x: P.x, y: P.y - 1, dx: i % 4 === 1 ? -1 : 1, dy: -0.4, n: 7, speed: 90, t0: T0 + P.t, tones: ['#ffffff', '#ffd860', '#f45c70'] }); } });
  }
  if (id === 'jgLadder') {
    const T = T0 + a.jgLd.T; if (due('lg', T0 + 0.2)) { v.jgLa = { F: V.F, a, t1: T + 1.35 }; play('jgScrape', T0 + 0.2); } if (due('ls', T0 + JG_LAD.up)) { play('jgWood', T0 + JG_LAD.up); Fx.dust({ x: jgLadX(v, a) + 84, y: v.y, dir: 1, n: 4, t0: T0 + JG_LAD.up }); } for (let i = 0; i < 6; i++) if (due('st' + i, T0 + JG_LAD.run + i * 0.085)) play('jgRung', T0 + JG_LAD.run + i * 0.085, { i });
    if (due('cr', T - 0.66)) play('jgCreak', T - 0.66); if (due('jm', T - 0.2)) play('jgSwish', T - 0.2); if (due('hl', T + JG_LAD.heel - 0.14)) play('jgSwish', T + JG_LAD.heel - 0.14); if (a.done && due('bl', a.lastL + 1.42)) { play('jgPat', a.lastL + 1.42); Fx.dust({ x: v.u.x, y: v.u.y, dir: -1, n: 6, t0: a.lastL + 1.42 }); }
  }
  if (id === 'jgBox') {
    const B = a.jgBx, T = T0 + B.T, g = B.g; if (due('b0', T0 + 0.1)) { v.jgBa = { F: V.F, a, end: () => (a.done ? a.endT : 1e9) }; play('jgSwish', T0 + 0.14); } if (due('b1', T0 + 0.5)) { play('jgPat', T0 + 0.5); play('jgWood', T0 + 0.6); } for (const p of [2.5, 3.2]) if (p + 0.5 < B.T && (p < 3 || !B.away.length) && due('pk' + p, T0 + p + 0.05)) play('jgCreak', T0 + p + 0.05);
    for (let i = 0; i < 3; i++) if (due('rt' + i, T - 0.23 + i * 0.05)) play('jgLid', T - 0.23 + i * 0.05);
    if (due('pop', T - JG_BOX.pop)) { play('jgPopOut', T - JG_BOX.pop); Fx.kind('jgStream', { x: g.x + 31, y: g.y - 20, fy: g.y + 3, seed: 7, t0: T - JG_BOX.pop, life: 1.15 }); } if (due('la', T + JG_BOX.land)) { play('jgWood', T + JG_BOX.land); Fx.dust({ x: g.x + 31, y: g.y, dir: 1, n: 5, t0: T + JG_BOX.land }); } if (a.done && due('rd', a.lastL + 0.4)) { play('jgKick', a.lastL + 0.4); play('jgRoll', a.lastL + 0.42, { d: 0.7 }); Fx.dust({ x: g.x + 20, y: g.y, dir: -1, n: 7, t0: a.lastL + 0.42 }); } if (a.done && due('rh', a.lastL + 1.1)) play('jgSwish', a.lastL + 1.1);
  }
  if (id === 'jgRally') {
    if (due('rb', T0 + 0.02)) { const r = jgRec(v, a.jgRl.o); v.jgRb = Fx.kind('jgRlBall', { a, v, F: V.F, x0: r.x == null ? v.x - 12 : r.x, y0: r.y == null ? v.y - 90 : r.y, t0: T0 + 0.02, life: 60 }); r.fly = r.go = null; r.away = 1e9; } for (const x of [0.36, 0.7]) if (due('kn' + x, T0 + x)) play('jgPong', T0 + x, { i: -2 });
    a.jgRl.K.forEach((k, i) => { if (i < a.blows.length && !(a.done && i > a.bi - 1) && due('k' + i, T0 + k.t)) { const P = jgRlFrom(v, i); play('jgKick', T0 + k.t); play('jgPong', T0 + k.t, { i }); Fx.kind('jgHands', { x: P.x, y: P.y, t0: T0 + k.t, life: 0.2 }); if (i === 4) { play('jgZip', T0 + k.t); V.shake = { t0: T0 + k.t, amp: 2, len: 0.14 }; } } }); { const z = a.jgRl.K[4].t; if (a.blows.length > 4 && due('ju', T0 + z - 0.3)) play('jgSwish', T0 + z - 0.3); }
  }
  if (id === 'jgHold') {
    const C = a.jgHd, g = C.g; if (due('st', T0 + 0.04)) { v.jgSk = Fx.kind('jgStick', { a, v, t0: T0 + 0.04, life: 60 }); play('jgPop', T0 + 0.04); v.jgTrT = T0; } if (due('gv', T0 + 1.0)) play('jgPat', T0 + 1.0); if (due('sp', T0 + 1.3)) { play('jgFlick', T0 + 1.3); play('jgSpin', T0 + 1.32, { d: C.T2 - 1.1 }); }
    if (live(a.blows[0]) && due('s1', T0 + C.T1 - 0.1)) { play('jgSwish', T0 + C.T1 - 0.1); Fx.kind('jgCres', { x: g.x + 20, y: g.y - 5, rx: 27, ry: 8, a0: 0.35, a1: 3.5, t0: T0 + C.T1 - 0.07, life: 0.26 }); } if (a.blows[1] && live(a.blows[1]) && due('s2', T0 + C.T2 - 0.12)) { play('jgSwish', T0 + C.T2 - 0.12); Fx.kind('jgCres', { x: g.x + 25, y: g.y - 20, rx: 24, ry: 26, a0: 1.45, a1: 3.75, t0: T0 + C.T2 - 0.09, life: 0.3 }); }
    if (a.done && due('hm', a.lastL + 0.24)) play('jgSwish', a.lastL + 0.24);
  }
  if (id === 'jgHeads') { if (due('hl', T0 + 0.3)) { play('jgBells', T0 + 0.3); v.jgPl = Fx.kind('jgPathLine', { a, v, floor: true, len: 0.42, dash: true, t0: T0 + 0.3, life: 60 }); } if (due('lp', T0 + JG_HD.leap)) { play('jgSwish', T0 + JG_HD.leap); Fx.dust({ x: v.u.x - 74, y: v.u.y, dir: 1, n: 5, t0: T0 + JG_HD.leap }); } a.blows.forEach((b, i) => { const n = a.blows[i + 1]; if (n && live(n) && due('hp' + i, b.L + 0.12)) play('jgHop', b.L + 0.12, { d: n.L - b.L }); }); if (a.done && due('hm', a.lastL + 0.12)) play('jgHop', a.lastL + 0.12, { d: 1.1 }); }
  if (id === 'jgBounce') {
    const B = a.jgBn; if (due('pl', T0 + 0.1)) v.jgPl = Fx.kind('jgPathLine', { a, v, floor: true, len: 0.13, big: true, t0: T0 + B.S, life: 60 }); if (due('b', T0 + JG_BN.l0)) { play('jgBoing', T0 + JG_BN.l0, { i: 0 }); v.jgTw = { t: T0 + JG_BN.l0, amp: 5 }; } B.q.forEach((e, i) => { const n = B.q[i + 1]; if (n && due('c' + i, n.l)) { play('jgBoing', n.l + T0, { i: i + 1 }); v.jgTw = { t: T0 + n.l, amp: 6 + i }; } });
    if (due('dp', T0 + B.c)) play('jgStretch', T0 + B.c, { d: B.S - B.c }); if (due('go', T0 + B.S)) { play('jgBoing', T0 + B.S, { i: 5 }); play('jgSwish', T0 + B.S); v.jgTw = { t: T0 + B.S + 0.05, amp: 11 }; V.shake = { t0: T0 + B.S, amp: 3, len: 0.22 }; Fx.dust({ x: v.u.x, y: v.u.y, dir: 1, n: 7, t0: T0 + B.S }); Fx.dust({ x: v.u.x, y: v.u.y, dir: -1, n: 7, t0: T0 + B.S }); } if (due('fl', T0 + B.S + 0.45)) play('jgWhistle', T0 + B.S + 0.45, { d: B.T - B.S - 0.45, low: true });
    if (a.done && due('hm', a.lastL + 0.12)) play('jgHop', a.lastL + 0.12, { d: 1.1 }); if (a.done && due('bk', a.lastL + 0.82)) { play('jgTwang', a.lastL + 0.82); v.jgTw = { t: a.lastL + 0.82, amp: 6 }; }
  }
  if (id === 'jgTada') { if (due('t0', T0 + 0.32)) play('jgSwish', T0 + 0.32); if (due('t1', T0 + 0.74)) { play('jgTada', T0 + 0.74); Fx.kind('jgConfetti', { x: v.x, y: v.y - 30, fy: v.y + 6, n: 46, seed: 3, t0: T0 + 0.74, life: 2.2 }); if (V.F.jgSeats) { v.jgClap = T0 + 1.0; play('jgClaps', T0 + 1.0, { n: V.F.jgSeats }); } } }
  if (id === 'jgGather') [0.94, 1.24, 1.54].forEach((k, i) => { if (due('k' + i, T0 + k)) { play('jgKick', T0 + k); v.jgTrT = T0 + k; } });
  if (id === 'jgHalf') {
    if (due('sh', T0 + 0.4)) play('jgBells', T0 + 0.4); if (due('k', T0 + 1.5)) { play('jgKick', T0 + 1.5); play('jgBurst', T0 + 1.55); v.jgTrT = T0 + 1.5; const T = jgTrunkAt(v); for (let i = 0; i < 22; i++) Fx.kind('jgHigh', { k: JG_KINDS[(i * 5) % 8], x0: T.x, y0: T.y - 6, x1: T.x - 150 + 190 * jgH(i, 3, 1), y1: -90, up: 0, t0: T0 + 1.55 + i * 0.03, life: 0.55 + 0.2 * jgH(i, 3, 2) }); V.shake = { t0: T0 + 1.55, amp: 3, len: 0.4 }; }
    if (due('rp', T0 + 2.0)) { v.jgRopeT = T0 + 2.45; play('jgTwang', T0 + 2.42); } if (due('jp', T0 + 2.46)) play('jgSwish', T0 + 2.46); if (due('ld', T0 + 3.04)) { play('jgTwang', T0 + 3.04); play('jgBells', T0 + 3.04); } if (V.F.jgSeats && due('cl', T0 + 5.1)) { v.jgClap = T0 + 5.1; play('jgClaps', T0 + 5.1, { n: V.F.jgSeats }); }
  }
  if (id === 'jgDark' && due('cp', T0 + 1.42)) play('jgClapOne', T0 + 1.42);
  if (id === 'jgVol') { if (due('go', T0 + 1.02)) play('jgBells', T0 + 1.02); if (due('gr', T0 + 1.58)) play('jgPat', T0 + 1.58); if (due('up', T0 + 2.86)) { play('jgSwish', T0 + 2.86); play('jgFwump', T0 + 2.86); } }
};
// a thing on a long way of its own, not at anybody: over the party's heads, up out of the picture, a feather down
FX_KINDS.jgHigh = function (q, e, u, dt) {
  const k = clamp(u, 0, 1); if (e.slow) { const r = Math.sin(k * 16) * 20 * (1 - k * k); jgShow(q, e.k, lerp(e.x0, e.x1, k) + r, lerp(e.y0, e.y1, k) + 5 * Math.abs(Math.cos(k * 16)), -10 + 34 * Math.cos(k * 16) * (1 - k * 0.5)); return; }
  const P = z => ({ x: lerp(e.x0, e.x1, z), y: e.up ? lerp(e.y0, e.y1, z) - e.up * 4 * z * (1 - z) : lerp(e.y0, e.y1, 1 - Math.pow(1 - z, 1.5)) }), c = P(k); for (let i = 9; i > 0; i--) { const a = P(Math.max(0, k - i * 0.02)); jgPx(q, a.x, a.y, JG_HOT[Math.min(4, 1 + Math.floor(i / 3))], 0.8 - i * 0.08, i < 4 ? 2 : 1); } jgShow(q, e.k, c.x, c.y, dt * 620 * (e.x1 < e.x0 ? -1 : 1), { f: e.k === 'brolly' ? 1 : 0 });
};
// where she meets the ball each time (jgRally): the foot, the head, the turning foot, the foot, over her own head
const JG_RP = [[-20, -18], [-10, -47], [-20, -36], [-20, -18], [-15, -77]], jgRlFrom = (v, i) => ({ x: v.u.x + JG_RP[i][0], y: v.u.y + JG_RP[i][1] - jgLineNow() });
function jgRlAt(e, t) {          // the ball at a moment: up on her knee, over to them, back, and over again
  const a = e.a, v = e.v, R = a.jgRl, s = View.dispTime(a, t) - a.t0, g = R.g, C = { x: g.x + 7, y: g.y - 26 }, arc = (A, B, k, h) => ({ x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k) - 4 * h * k * (1 - k) }), N = { x: v.u.x - 10, y: v.u.y - 25 - jgLineNow() };
  if (e.won != null) { const k = clamp((t - e.won) / 0.4, 0, 1); return Object.assign(arc(C, { x: v.u.x - 4, y: v.u.y - 42 - jgLineNow() }, k, 8), { hot: 5, off: k >= 1 }); }
  if (s < 0.36) return Object.assign(arc({ x: e.x0, y: e.y0 }, N, Math.pow(clamp(s / 0.36, 0, 1), 1.5), 0), { hot: 0 }); if (s < 0.7) return Object.assign(arc(N, N, (s - 0.36) / 0.34, 24), { hot: 0 }); if (s < R.K[0].t) return Object.assign(arc(N, jgRlFrom(v, 0), (s - 0.7) / (R.K[0].t - 0.7), 13), { hot: 0 });
  for (let i = 0; i < R.K.length; i++) {
    const k = R.K[i], P = jgRlFrom(v, i), f = k.L - k.t; if (s < k.t) { const w = R.K[i - 1].L; if (!a.blows[i - 1] || a.blows[i - 1].at == null) return Object.assign({}, C, { hot: i - 1 }); const d = k.t - w; return Object.assign(arc(C, P, (s - w) / d, i === 4 ? 96 : Math.max(8, 120 * (d - 0.28))), { hot: i - 1 }); }
    if (s < k.L) return Object.assign(arc(P, C, (s - k.t) / f, i === 4 ? 0 : Math.max(4, 130 * (f - 0.4))), { hot: i });
  } return Object.assign({}, C, { hot: 4 });
}
FX_KINDS.jgRlBall = function (q, e, u, dt) {          // (the harder it's hit, the hotter the line behind it)
  const t = e.t0 + dt; if (e.gone != null && t >= e.gone || View.F !== e.F) return; const P = jgRlAt(e, t); if (P.off) return; const H = [['#ffd8cc', '#f45c70', '#b02848'], ['#ffe4c0', '#ff8a5c', '#d03c40'], ['#fff0b8', '#ffb040', '#e05a28'], ['#fffbe0', '#ffd048', '#f07a20'], ['#ffffff', '#ffe890', '#ff9a30'], ['#ffffff', '#ffeca8', '#f0c048']][P.hot], n = 9 + P.hot * 3;
  for (let i = n; i > 0; i--) { const A = jgRlAt(e, t - i * 0.011), B = jgRlAt(e, t - (i - 1) * 0.011), L = Math.hypot(B.x - A.x, B.y - A.y), z = i / n, w = (1 - z) * (1.4 + P.hot * 0.55); if (L < 0.5 || L > 50) continue; for (let j = 0; j < L; j++) for (let k = -Math.round(w); k <= w; k++) { const x = lerp(A.x, B.x, j / L), y = lerp(A.y, B.y, j / L), nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L; if (jgH(Math.round(x), Math.round(y) + k, 5) < z * z * 0.9) continue; jgPx(q, x + nx * k, y + ny * k, H[Math.min(2, Math.floor(z * 2.2 + Math.abs(k) / (w + 1)))], 1 - z * 0.75); } }
  jgShow(q, 'ball', P.x, P.y, dt * (420 + 160 * P.hot));
};
// a plate going round on the end of a stick: in her hand on the way over, in theirs after that. One kick that gets through and down it comes
FX_KINDS.jgStick = function (q, e, u, dt) {
  const a = e.a, v = e.v, t = e.t0 + dt, s = View.dispTime(a, t) - a.t0, g = View.of(a.jgHd.g); if (e.gone != null && t >= e.gone || !g || View.F.act !== a || !v.jgR) return; const k = smooth(clamp((s - 0.94) / 0.12, 0, 1)), A = { x: v.jgR.x, y: v.jgR.y + 2 }, B = { x: g.x + 12, y: g.y + (g.lift || 0) - 22 }, x = lerp(A.x, B.x, k), y = lerp(A.y, B.y, k), last = a.blows.reduce((n, b) => (b.at != null && b.at < t ? Math.max(n, b.at) : n), -9), wob = 2 + 6 * Math.exp(-(t - last) * 3.4) + (s > 1.3 ? 0 : 2), tx = x + wob * 0.55 * Math.sin(t * 7), ty = y - 25;
  for (let i = 0; i <= 25; i++) jgPx(q, lerp(x, tx, i / 25), lerp(y + 4, ty, i / 25), i % 5 ? '#d0984c' : '#94602c', 1); jgShow(q, 'plate', tx, ty - 1 - Math.abs(Math.sin(t * 16)) * 1.2, wob * 2.4 * Math.sin(t * 15)); if (s > 1.3) for (const d of [-1, 1]) for (let i = 0; i < 5; i++) if ((i + Math.floor(t * 24)) % 3) jgPx(q, tx + d * (11 + (i % 2)), ty - 3 + i, '#ffffff', 0.7 - i * 0.1); e.at = { x: tx, y: ty };
};
// a foot swung round: one tapering edge, thick where the foot is
FX_KINDS.jgCres = function (q, e, u) {
  const g = 1 - Math.pow(1 - clamp(u / 0.4, 0, 1), 2), from = clamp((u - 0.35) / 0.65, 0, 1), n = 80; for (let i = 0; i < n; i++) { const k = i / n; if (k > g || k < from) continue; const A = lerp(e.a0, e.a1, k), w = 1 + 4.5 * Math.pow(k, 1.6) * (1 - u * 0.6); for (let j = 0; j < w; j++) { const r = 1 - j / Math.max(e.rx, e.ry); jgPx(q, e.x + Math.cos(A) * e.rx * r, e.y + Math.sin(A) * e.ry * r, JG_HOT[Math.min(4, Math.floor(j * 0.8) + (k < 0.5 ? 1 : 0))], (1 - u * 0.5) * (0.35 + 0.65 * k), 1); } }
};
// the lid flies up and paper ribbons come out after her, curling as they fall
FX_KINDS.jgStream = function (q, e, u, dt) {
  for (let i = 0; i < 11; i++) { const h = k => jgH(i, e.seed, k), an = -Math.PI / 2 + (i - 5) * 0.19 + (h(1) - 0.5) * 0.2, sp = 150 + 90 * h(2), s = (1 - Math.exp(-dt * 4.2)) / 4.2, C = [['#ffb4ac', '#f45c70', '#b02848'], ['#ffffff', '#fbf2e4', '#cfc0b8'], ['#ffeca8', '#f0c048', '#b88828']][i % 3], a = 1 - clamp((u - 0.7) / 0.3, 0, 1); for (let j = 0; j < 22; j++) { const d = Math.max(0, dt - j * 0.012), S = (1 - Math.exp(-d * 4.2)) / 4.2, x = e.x + Math.cos(an) * sp * S * 0.8 + Math.sin(j * 0.55 + dt * 7 + i) * (1 + 2.4 * Math.min(1, dt * 2)), y = Math.min(e.fy + (i % 3), e.y + Math.sin(an) * sp * S + 46 * d * d + j * 0.9 * Math.min(1, dt * 2)); if (d <= 0) continue; jgPx(q, x, y, C[Math.floor(j * 0.55 + dt * 7 + i) % 3 === 0 ? 0 : j > 14 ? 2 : 1], a, 2); } void s; }
};
// the way she came through the air, behind her: stitches for the hops, solid for the big fall
FX_KINDS.jgPathLine = function (q, e, u, dt) {
  const a = e.a, v = e.v, t = e.t0 + dt, F = View.F; if (!F || F.act !== a) return; const C = jgClock(v, a, t), n = Math.round(e.len * 120), y0 = v.u.y - (e.big ? 24 + JG_STAND : 4), at = i => { const d = i / 120, w = C.w > d ? C.w - d : -1, W = jgWhere(v, a, C.s - d, w); return W && { x: W.x, y: y0 + W.gy - W.up }; };
  for (let i = n; i > 0; i--) { const A = at(i), B = at(i - 1), z = i / n; if (!A || !B || e.dash && Math.floor((C.s * 120 - i) / 4) % 2) continue; const L = Math.max(1, Math.hypot(B.x - A.x, B.y - A.y)); if (L > 60 || L < 0.35) continue; for (let j = 0; j < L; j++) { const x = lerp(A.x, B.x, j / L), y = lerp(A.y, B.y, j / L); if (e.big) for (const s of [-6, -3, 0, 3, 6]) { if (jgH(Math.round(x) + s, Math.floor(y / 5), 7) < z * (0.7 + Math.abs(s) * 0.05)) continue; jgPx(q, x + s, y, s ? JG_HOT[Math.min(4, 1 + Math.floor(z * 3))] : '#ffffff', (1 - z) * 0.9, s ? 1 : 2); } else jgPx(q, x, y, z < 0.3 ? '#ffeca8' : z < 0.65 ? '#f45c70' : '#b02848', 1 - z * 0.7, z < 0.5 ? 2 : 1); } }
};
// the camera: on the far side with them for Catch This; close for the bow and the empty hands
ART.juggler.cineCam = function (V, a, t, c) {
  if (typeof Settings !== 'undefined' && Settings.motion === 'reduced') return null; const s = t - a.t0, B = (x0, x1, i = 0.5, o = 0.5) => smooth(clamp((s - x0) / i, 0, 1)) * (1 - smooth(clamp((s - x1) / o, 0, 1))); let k = 0, x = a.actor.x, y = a.actor.y - 44, z = 1.3;
  if (a.id === 'jgHalf') { k = B(0.1, 1.2, 0.5, 0.3); z = 1.35; const k2 = B(5.4, 6.7, 0.5, 0.4); if (k2 > k) k = k2; } if (a.id === 'jgDark') { k = B(0.1, 1.5, 0.6, 1); z = 1.4; } if (a.id === 'jgTada') { k = B(0.3, 1.5, 0.5, 0.4); z = 1.2; }
  if (a.id === 'jgBox') { const v = V.of(a.actor); k = B(0.9, a.jgBx.T - 0.75, 0.9, 0.5); z = 1.35; x = (v.x + a.jgBx.g.x) / 2 + 10; y = a.jgBx.g.y - 34; } if (a.id === 'jgBounce') { k = B(a.jgBn.c - 0.2, a.jgBn.S - 0.03, 0.3, 0.14); z = 1.4; y += 14; } if (k <= 0) return null; return { z: lerp(c.z, Math.max(c.z, z), k), x: lerp(c.x, x, k), y: lerp(c.y, y, k) };
};

// ---------------------------------------------------------------- the party: up in the pattern, or turned round to look behind them
{
  const po0 = View.poseOf; View.poseOf = function (v, t) {
    const R = po0.apply(this, arguments), F = this.F; if (!F || !F.jgOn || !R || v.u.side !== 'hero') return R; const p = R.p, J = jgVis(), a = F.act; if (!J || !J.jgFt) return R;
    if (a && a.actor === J.u) for (const b of a.blows) if ((b.tgt || a.target) === v.u && (b.def.jg === 'plate' || b.jgWay === 'back')) { const from = b.def.jg === 'plate' && b.jgWay !== 'back' ? b.L - 0.62 : b.jgR + 0.05; if (t > from && t < b.L + 0.42 && !v.u.down && !(b.jgWay === 'back' && b.def.jg === 'plate')) p.fl = 1; }
    if (a && a.actor === J.u && a.id === 'jgHeads') for (const b of a.blows) if ((b.tgt || a.target) === v.u && t > b.L && t < b.L + 0.2) R.dy = (R.dy || 0) + 3 * Math.sin(Math.PI * (t - b.L) / 0.2);          // (her weight on top of them)
    if (a && a.actor === J.u && a.id === 'jgVol' && v.u === a.target && v.jgDz != null && !v.u.jgUp && t - a.t0 > 1.56) p.dz = (p.dz || 0) - v.jgDz * smooth(clamp((t - a.t0 - 1.56) / 0.14, 0, 1));
    if (a && a.actor === J.u && typeof juIs === 'function' && juIs(a) && juFlyPose(J, a, v, R, t)) return R;          // (Everything at Once: juggler-ult.js has them)
    const up = v.u.jgUp, mine = a && a.actor === v.u; let want = up && !mine ? 1 : 0, b = null; if (up && a && a.actor === J.u) { b = a.blows.find(q => q.def.jg === 'hero' && (q.tgt || a.target) === v.u); if (b && t > b.jgR) want = 0; }
    const d = t - (v.jgUt == null ? t : v.jgUt); v.jgUt = t; v.jgUk = b && t > b.jgR ? Math.min(v.jgUk || 0, 1 - Math.pow(clamp((t - b.jgR) / (b.L - b.jgR), 0, 1), 2)) : clamp((v.jgUk || 0) + (want ? 1 : -1) * clamp(d, 0, 0.1) * 3.2, 0, 1); if (v.jgUk <= 0.001) { v.jgUs = null; v.jgUf = { x: v.x, y: v.y + (v.lift || 0) }; return R; } const H = want && !b ? v.jgUf || v.u : v.u; if (!want) v.jgUf = null;
    const o = J.u.jgAir.find(q => q.k === 'hero' && q.who === v.u.id), r = o && J.jgO && J.jgO.get(o.n); if (r && r.x != null) v.jgUs = { x: r.x, y: r.y }; const S = v.jgUs || { x: J.x, y: J.y - 110 }, k = smooth(v.jgUk); R.dx = (R.dx || 0) + lerp(H.x, S.x, k) - v.u.x; R.dy = (R.dy || 0) + lerp(H.y, S.y + 22, k) - v.u.y - 40 * Math.sin(Math.PI * k); p.roll = Math.round(((t * 210) % 360) * (k > 0.98 ? 1 : k) / 12) * 12; p.piv = 24; return R;
  };
}

// ---------------------------------------------------------------- as each thing lands
const JG_BITS = { ball: ['#ffffff', '#ffc0b8', '#ff6478'], knife: ['#ffffff', '#c4d0e8', '#6c789c'], torch: ['#fffbe0', '#ffd860', '#ff8a28'], plate: ['#ffffff', '#fbf2e2', '#64acec'], feather: ['#ffffff', '#fbf2e2', '#cfc0b4'], iron: ['#ffffff', '#8088a8', '#34384e'], chair: ['#fbf2e2', '#d0984c', '#94602c'], brolly: ['#ffffff', '#ff6478', '#c02c50'], trunk: ['#fff0c0', '#f0c048', '#94602c'], ladder: ['#fff0d8', '#d0984c', '#94602c'], wheel: ['#ffffff', '#ffb4ac', '#f45c70'], heel: ['#ffffff', '#ffd8cc', '#f45c70'], knives: ['#ffffff', '#c4d0e8', '#6c789c'], hero: ['#ffffff', '#ffeca8', '#f0c048'],
  box: ['#ffffff', '#ffb4ac', '#f0c048'], rally: ['#ffffff', '#ffd860', '#ff6478'], sweep: ['#ffffff', '#ffd8cc', '#f45c70'], hkick: ['#ffffff', '#ffd8cc', '#f45c70'], heads: ['#ffffff', '#ffeca8', '#f45c70'], bounce: ['#ffffff', '#ffb4ac', '#b02848'] };
{
  const on0 = View.on; View.on = function (e) {
    const r = on0.call(this, e), F = this.F; if (!F || !F.jgOn) return r; const v = jgVis(); if (!v) return r; const t = e.t, u = v.u;
    if (e.type === 'land' && e.act && e.act.actor === u && e.blow) {
      const b = e.blow, g = b.struckU || e.act.target, k = b.def.jg, dodged = b.key === 'dodge' && b.grade !== 'miss', stop = b.grade === 'clean' || (b.grade === 'good' && !dodged), c = jgCont(g), from = b.jgWay === 'back' || (k === 'plate' && b.jgWay !== 'back') ? 1 : -1, ang = stop ? (from < 0 ? 0 : Math.PI) : from < 0 ? Math.PI : 0, big = ['iron', 'trunk', 'ladder', 'box', 'bounce'].includes(k) || k === 'rally' && b.def.jgN === 4, at = { x: k === 'heads' ? g.x : c.x - from * 5, y: k === 'ladder' ? g.y - 34 : k === 'heads' ? g.y - JG_HD.up(g) - 1 : k === 'bounce' ? g.y - 34 : k === 'sweep' ? g.y - 8 : c.y };
      if (!dodged) { Fx.kind('jgKnock', { x: at.x, y: at.y, ang: big ? -Math.PI / 2 : ang, wide: big ? 3 : 2, big, seed: b.i + 2, cols: JG_BITS[k], t0: t, life: big ? 0.36 : 0.26 }); Sfx.play({ ball: 'jgBonk', knife: 'jgCut', knives: 'jgCut', torch: 'jgBurn', plate: 'jgPlate', feather: 'jgPuff', iron: 'jgBoom', chair: 'jgWood', brolly: 'jgBonk', trunk: 'jgBoom', ladder: 'jgCrash', wheel: 'jgWheelHit', heel: 'jgKickHit', hero: 'jgPat', box: 'jgKickHit', rally: 'jgBonk', sweep: 'jgKickHit', hkick: 'jgKickHit', heads: 'jgStomp', bounce: 'jgBoom' }[k] || 'jgBonk', 0); }
      if (k === 'torch' && !stop && !dodged) Fx.kind('jgFlame', { x: c.x, y: g.y - 14, seed: b.i, t0: t, life: 0.7 }); if (big || k === 'wheel') this.shake = { t0: t, amp: big ? 5 : 2.4, dir: from, len: big ? 0.34 : 0.16 }; if (big) { this.punch = { t0: t, amp: 0.08, x: c.x, y: c.y }; for (const d of [1, -1]) Fx.dust({ x: g.x, y: g.y, dir: d, n: 6, t0: t }); }
      if (k === 'knives' && v.jgBd) { if (b.grade === 'miss' || dodged) v.jgBd.st.push({ t, y: c.y }); else Fx.kind('jgSpill', { k: 'knife', x: c.x + 6, y: c.y, vx: 40, vy: -150, ang: 180, fy: g.y + 2, seed: 1, t0: t, life: 1.4 }); }
      if (k === 'trunk') Fx.kind('jgSpill', { k: 'trunk', x: c.x + 4, y: c.y - 8, vx: 50, vy: -120, fy: g.y - 8, ang: 0, seed: 1, t0: t, life: 1.5 });
      if (b.jgE) b.jgE.gone = Math.max(0, t - b.jgE.t0); if (b.def.jgSky && b.jgO && !b.jgOver2) { const P = { x: at.x, y: at.y }, ho = b.jgHow; if (ho !== 'caught') Fx.kind('jgHigh', { k, x0: P.x, y0: P.y, x1: P.x + 60 + 60 * jgH(b.i, 2, 2), y1: -90, up: 0, t0: t + 0.02, life: 0.6 }); }
    }
    if (e.type === 'jgRal') { const B = v.jgRb; if (e.how === 'won') { if (B) B.won = t; Sfx.play('jgPong', 0, { i: 6 }); } else if (e.how !== 'back') { if (B) B.gone = t; const c = jgCont(e.unit), r = jgRec(v, e.o); r.away = null; jgGo(v, e.o, { x: c.x + 5, y: c.y }, t, e.how === 'by' ? 1.05 : 0.9, 60, e.how === 'by' ? { floor: -1, fy: e.unit.y - 2 } : {}); } else if (F.jgSeats && e.i > 1) { v.jgClap = t; Sfx.play('jgClaps', 0.05, { n: 3, short: true }); } }
    if (e.type === 'jgSmash' || e.type === 'jgKept') { const B = v.jgSk, P = B && B.at || { x: e.unit.x + 12, y: e.unit.y - 47 }; if (B) B.gone = t; if (e.type === 'jgKept') { e.o.got = P; e.o.gotT = t; Fx.kind('jgHands', { x: P.x, y: P.y, t0: t + 0.05, life: 0.3 }); Sfx.play('jgCatch', 0.05); this.num(e.unit, null, 0, 'KEPT IT', 'word', t + 0.15); } else { Fx.kind('jgSpill', { k: 'plate', x: P.x - 6, y: P.y, vx: -14, vy: -20, fy: e.unit.y - 42, ang: 20, seed: 4, t0: t, life: 0.8 }); Sfx.play('jgPlate', 0.12); if (e.dmg > 0) this.num(e.unit, null, 0, e.dmg, 'hurt', t + 0.16); } }
    if (e.type === 'jgLand' && !e.b.def.jgSky) {
      const c = jgCont(e.unit), P = { x: c.x + 5, y: c.y }; if (e.how === 'caught') { e.o.got = P; e.o.gotT = t; } else { const L = (F.act && F.act.actor === u ? 0 : 0); void L; const fl = e.how === 'floor' ? (e.b.jgWay === 'back' ? 1 : -1) : 0; jgGo(v, e.o, P, t, e.how === 'floor' ? 1.05 : 0.85, e.how === 'hit' ? 66 : 52, fl ? { floor: fl, fy: e.unit.y - 2 } : {}); }
    } else if (e.type === 'jgLand' && e.how === 'caught') { e.o.got = { x: jgCont(e.unit).x + 5, y: jgCont(e.unit).y }; e.o.gotT = t; }
    if (e.type === 'jgLand' && e.how === 'caught') { const c = jgCont(e.unit); Fx.kind('jgHands', { x: c.x + 8, y: c.y, t0: t + 0.03, life: 0.26 }); Sfx.play('jgCatch', 0.03); this.num(e.unit, null, 0, 'CAUGHT', 'word', t + 0.12); }
    if (e.type === 'jgGave') this.num(e.unit, null, 0, '+' + e.n + ' FOCUS', 'word', t + 0.3); if (e.type === 'jgTook') this.num(e.unit, null, 0, '-' + e.n + ' FOCUS', 'slow', t + 0.25);
    if (e.type === 'jgUp') { const T = jgTrunkAt(v); if (e.how === 'trunk') { v.jgTrT = t; Sfx.play('jgPop', 0); jgGo(v, e.o, { x: T.x, y: T.y - 8 }, t, 0.75, 46); } else if (e.how === 'sky') { jgGo(v, e.o, { x: v.x + (jgH(e.o.n, 1, 1) - 0.5) * 60, y: -70 }, t, 0.5, 0); Sfx.play('jgPop', 0.42); } }
    if (e.type === 'jgLoose' || e.type === 'jgFall') {
      const L = e.list || [e.o]; L.forEach((o, i) => { const q = v.jgO && v.jgO.get(o.n); if (!q || q.x == null) return; const w = e.list ? 0.05 + i * 0.09 : 0; Fx.kind('jgSpill', { k: o.k, x: q.x, y: q.y, ang: q.ang || 0, wait: w, vx: (jgH(o.n, 4, 1) - 0.5) * 110, vy: -50, fy: u.y + 4 + 8 * jgH(o.n, 4, 2), seed: o.n, t0: t, life: 2 }); const f = Math.sqrt(2 * Math.max(20, u.y - q.y) / 520) + w + 0.1; Sfx.play(o.k === 'plate' ? 'jgPlate' : o.k === 'iron' ? 'jgBoom' : o.k === 'chair' ? 'jgWood' : 'jgDropS', f); }); if (e.type === 'jgLoose') { this.num(u, v.x + 24, v.y - 62, 'DROPPED', 'word', t + 0.1); Sfx.play('jgOops', 0.05); }
    }
    if (e.type === 'jgDrop') { this.breaks(u, t + 0.05); Sfx.play('jgOops', 0); if (F.jgSeats) Sfx.play('jgGasp', 0.15); }
    if (e.type === 'jgAway') { for (const [n, q] of v.jgO || []) if (q.x != null && !q.gone) { q.gone = true; Fx.kind('jgHigh', { k: q.o.k === 'hero' ? 'ball' : q.o.k, x0: q.x, y0: q.y, x1: q.x, y1: -90, up: 0, t0: t, life: 0.5 }); void n; } }
    if (e.type === 'jgNight') { v.jgNt = t; v.jgNF = F; Sfx.play('jgDarkS', 0); if (F.jgSeats) Sfx.play('jgGasp', 0.2); }
    if (e.type === 'jgSat') { (v.jgSatT = v.jgSatT || {})[e.n - 1] = t; v.jgClap = t; Sfx.play('jgClaps', 0.1, { n: Math.min(3, e.n), short: true }); }
    if (e.type === 'jgThrown') { const h = this.of(e.unit); for (const q of e.list) { const B = { x: u.x - 2, y: u.y - 27 - jgLineNow() }, k = q.o.k; Fx.kind('jgToss', { k, x0: h.x + jgKeep(h).x + jgKeep(h).d, y0: h.y + (h.lift || 0) + jgKeep(h).y - 4, x1: B.x, y1: B.y, up: k === 'iron' ? 26 : 9, t0: q.at, life: q.hit - q.at }); Sfx.play(k === 'knife' ? 'jgZip' : 'jgThrow', q.at - t); q.o.got = null; } }
    if (e.type === 'jgVolley') e.list.forEach((q, i) => { const h = this.of(q.h), T = t + 0.02 + i * 0.03; if (!h) return; Fx.kind('jgToss', { k: q.o.k, x0: h.x + 12, y0: h.y - 28, x1: u.x - 2, y1: u.y - 27, up: 14 + i * 7, t0: t, life: 0.3 }); Sfx.play('jgThrow', T - t); });
    if (e.type === 'jgBack') { const late = F.act ? 0 : 0.3, T = t + late, c = { x: u.x - 3, y: u.y - 27 - jgLineNow() }, big = e.o.k === 'iron'; v.hit = { t0: T, amp: big ? 5 : 3, dir: 1, fl: 1 }; v.flashT = T; v.hurtT = T; Fx.kind('jgKnock', { x: c.x, y: c.y, ang: Math.PI, wide: 2.6, big, seed: e.o.n, cols: JG_BITS[e.o.k], t0: T, life: big ? 0.36 : 0.28 }); this.num(u, c.x, c.y, e.dmg, e.crit ? 'crit' : 'counter', T); Sfx.play(big ? 'jgBoom' : e.o.k === 'plate' ? 'jgPlate' : 'jgBonk', late); this.shake = { t0: T, amp: big ? 5 : 2.6, dir: 1, len: 0.2 }; if (e.o.k === 'torch') Fx.kind('jgFlame', { x: c.x, y: u.y - 14, seed: 5, t0: T, life: 0.7 }); if (e.o.k !== 'plate') Fx.kind('jgSpill', { k: e.o.k, x: c.x, y: c.y, vx: 60, vy: -130, fy: u.y + 4, ang: 0, seed: e.o.n, t0: T, life: 1.5 }); if (e.broke) this.breaks(u, T + 0.04); }
    if (e.type === 'jgLanded') { const h = this.of(e.unit); if (h) { Fx.dust({ x: e.unit.x, y: e.unit.y, dir: 1, n: 5, t0: t }); Fx.dust({ x: e.unit.x, y: e.unit.y, dir: -1, n: 5, t0: t }); Sfx.play('jgPat', 0); } } if (e.type === 'jgOnto') { this.num(e.unit, null, 0, e.dmg, 'hurt', t + 0.05); const h = this.of(e.unit); if (h) h.hurtT = t + 0.02; }
    if (e.type === 'actEnd' && e.act.actor === u && e.act.id === 'jgUlt') { v.jgWait = null; for (const o of u.jgAir) jgGo(v, o, { x: v.x + (jgH(o.n, 1, 1) - 0.5) * 80, y: -70 }, t, 0.6, 0); }
    return r;
  };
}

// ---------------------------------------------------------------- the row under their name: what comes next, in order
const JG_ICON = {
  ball: ['.........', '...ccc...', '..cCCCc..', '.cCwwCCc.', '.cCCCwwc.', '.cCCCCCc.', '..cCCCc..', '...ccc...', '.........'], knife: ['.......ss', '......sSs', '.....sSs.', '....sSs..', '.g.sSs...', '..gSs....', '..kg.....', '.kk.g....', 'kk.......'], torch: ['....y....', '...yYy...', '..oYYo...', '..oYYYo..', '...oYo...', '...kkk...', '....k....', '....k....', '....k....'], plate: ['.........', '..wwwww..', '.wWbbbWw.', 'wWbWWWbWw', 'wWbWWWbWw', '.wWbbbWw.', '..wwwww..', '.........', '.........'], feather: ['.......wW', '.....wWWw', '....wWWWw', '...wWWWw.', '..wWWWw..', '..wWWw...', '..wWw....', '.w.......', 'w........'],
  iron: ['.........', '...nnn...', '..nNNNn..', '.nNsNNNn.', '.nNNNNNn.', '.nNNNNNn.', '..nNNNn..', '...nnn...', '.........'], chair: ['.k.......', '.k.......', '.kkkk....', '.k..k....', '.k..k....', '.CCCCCC..', '.k....k..', '.k....k..', '.k....k..'], brolly: ['....g....', '...CCC...', '..CCwCC..', '.CCwCwCC.', 'CCCwCwCCC', 'C.C.k.C.C', '....k....', '....k.k..', '....kkk..'], hero: ['...ww....', '..wwww...', '..wwww...', '...ww....', '.wwwwww..', 'w.wwww.w.', '..wwww...', '..w..w...', '.ww..ww..'],
};
const JG_ICOL = { c: '#c02c50', C: '#ff6478', w: '#cfc0b4', W: '#fbf2e2', s: '#6c789c', S: '#e8f0ff', g: '#f0c048', k: '#94602c', y: '#ffd860', Y: '#fffbe0', o: '#ff8a28', b: '#4c84cc', n: '#1a1c2a', N: '#50587a' };
function jgIcon(k, x, y, a) { const I = JG_ICON[k], g = UI.g; g.globalAlpha = a; I.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') uiBox(x + i, y + j, 1, 1, c === 's' && k === 'iron' ? '#c4d0e8' : JG_ICOL[c]); })); g.globalAlpha = 1; }
KITS.juggler.bar2 = function (bx, by, BW, u, v, t) {
  if (u.down || !u.jgAir) return; const L = u.jgAir, x0 = bx + Math.round(BW * 0.6) + 6, a = View.F.act, mine = a && a.actor === u; L.forEach((o, i) => { const x = x0 + i * 12, y = by + 7, fly = mine && o.out, T = o.k === 'hero' ? null : JG_THING[o.k]; if (x > bx + BW + 14) return; uiBox(x - 1, y - 1, 11, 11, fly ? 'rgba(244,92,112,0.45)' : 'rgba(10,6,7,0.6)'); jgIcon(o.k, x, y, fly || !mine ? 1 : 0.7);
    Tips.add(x - 1, y - 1, 11, 11, T ? T.name : 'Volunteer', T ? 'It ' + T.say + '. Block it CLEAN to catch it.' + ({ knife: ' Thrown back, it often crits.', torch: ' Thrown back, it burns her.', plate: ' Thrown back, it fills more of the stagger bar.', feather: ' Caught, it gives 2 Focus.', iron: ' Thrown back, it hits very hard.', chair: ' Caught, it heals a little.', brolly: ' Caught, it shields against the next hit.' }[o.k] || '') : 'One of your fighters. They come down last in the next attack. Block it CLEAN to land well.', 'jgSome'); });
};

// ---------------------------------------------------------------- how they're found: in the middle of the show. A ball gets away, and lands on the back of the neck
ARRIVE.juggler = {
  len: 4, there: true, star: true, keys: [[0, 'eShow', 0], [1.0, 'eShow', 0], [1.2, 'eSee', 0.16, 'out'], [1.5, 'eSee', 0], [1.8, 'eNeck', 0.24, 'in'], [2.5, 'eNeck', 0], [2.95, 'tDa', 0.3], [3.5, 'tDa', 0], [4, 'idle', 0.45]],
  cues: [[0.05, (V, v, t) => { Sfx.play('jgBells', 0); v.jgArT = t; }], [1.15, () => Sfx.play('jgOops', 0)], [1.3, (V, v, t) => { const o = v.u.jgAir[0], r = o && v.jgO && v.jgO.get(o.n); if (!r || r.x == null) return; r.away = t + 1.75; Fx.kind('jgNeck', { v, k: o.k, x0: r.x, y0: r.y, t0: t, life: 1.75 }); r.x = null; }], [2.72, () => Sfx.play('jgPop', 0)], [2.95, () => Sfx.play('jgTada', 0, { soft: true })]],
};
FX_KINDS.jgNeck = function (q, e, u, dt) {          // (up, down onto the back of the neck, stays there, and is flicked back up)
  const v = e.v; if (!v.p) return; const G = castRig(JGB, v.p), N = jgWorld(v, v.p, jgHeadOn(v.p, G, -6, -5)), a = 0.5, b = 1.35; let x, y; if (dt < a) { const k = dt / a; x = lerp(e.x0, N.x, k); y = lerp(e.y0, N.y, k * k) - 20 * Math.sin(Math.PI * k); } else if (dt < b) { x = N.x + 1.5 * Math.sin((dt - a) * 14) * Math.exp(-(dt - a) * 3); y = N.y - 2; } else { const k = (dt - b) / (e.life - b); x = N.x; y = N.y - 70 * (1 - (1 - k) * (1 - k)); } jgShow(q, e.k, x, y, dt < a ? dt * 300 : 0);
};
// HOW THEY FALL: one gets away and they stare at it. Then everything else comes down round them, and they sit with their hands over their head
FALL.juggler = {
  len: 4.2, lie: 1.4, keys: [[0, 'hurt', 0.1, 'out'], [0.4, 'eSee', 0.26], [0.8, 'fMiss', 0.3], [1.5, 'fMiss', 0], [1.75, 'fHead', 0.22, 'in'], [2.6, 'fHead', 0], [3.0, 'down', 0.4], [4.2, 'down', 0]],
  cues: [[0.02, (V, v, t) => { const L = v.jgO ? [...v.jgO.values()].filter(r => r.x != null && r.o.k !== 'hero' && v.u.jgAir.includes(r.o)) : []; const base = L.length ? L : [0, 1, 2].map(i => ({ o: { k: ['ball', 'knife', 'chair'][i], n: i + 90 }, x: v.x - 10 + i * 12, y: v.y - 90 })); base.slice(0, 7).forEach((r, i) => { const w = i ? 1.45 + i * 0.11 : 0.05, d = i ? (i % 2 ? 1 : -1) * (24 + 12 * i) : -22; Fx.kind('jgSpill', { k: r.o.k, x: r.x, y: Math.min(r.y, v.y - 60) - (i ? 40 : 0), wait: i ? 0 : w, vx: 0, vy: 0, ang: r.ang || 0, fy: v.u.y + 3, seed: i, t0: i ? t + w - 0.02 : t, life: 2.6 }); void d; Sfx.play(r.o.k === 'plate' ? 'jgPlate' : r.o.k === 'iron' ? 'jgBoom' : 'jgDropS', w + 0.5); }); v.jgWait = 1e9; }], [1.7, (V, v, t) => { V.shake = { t0: t, amp: 3, len: 0.5 }; }], [3.3, () => Sfx.play('jgClapOne', 0)], [3.62, () => Sfx.play('jgClapOne', 0)], [3.9, (V, v, t) => { v.jgClap = t; Sfx.play('jgClaps', 0, { n: 12 }); }]],
};

Object.assign(SOUNDS, {
  jgFlick(S, t) { S.noise(t, 0.09, { filter: 'bandpass', f0: 1300, f1: 2600, q: 1.4, gain: 0.12, attack: 0.02 }); S.burst(t, { dur: 0.012, f: 1800, q: 2, gain: 0.08 }); },
  jgKick(S, t) { S.burst(t, { dur: 0.02, f: 900, q: 1.4, gain: 0.26 }); S.thump(t, { f0: 260, f1: 120, dur: 0.08, gain: 0.3 }); },
  jgPop(S, t) { S.tone(t, 0.09, { type: 'sine', f0: 380, f1: 820, gain: 0.12, attack: 0.004 }); S.burst(t, { dur: 0.012, f: 1500, q: 2, gain: 0.12 }); },
  jgLob(S, t, o = {}) { const d = Math.min(1, o.d || 0.9); S.tone(t, d, { type: 'sine', f0: 520, f1: 300, gain: 0.025, attack: d * 0.3 }); },
  jgZip(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 2600, f1: 5200, q: 3, gain: 0.14, attack: 0.18 }); },
  jgGlint(S, t) { S.tone(t, 0.26, { type: 'sine', f0: 3300, f1: 3260, gain: 0.05, attack: 0.002 }); S.tone(t, 0.18, { type: 'sine', f0: 4900, f1: 4880, gain: 0.025, attack: 0.002 }); },
  jgWhirr(S, t, o = {}) { const d = o.d || 1; for (let i = 0; i < d * 16; i++) S.noise(t + i / 16, 0.05, { filter: 'bandpass', f0: o.near ? 1500 + 60 * i : 900, f1: 1200, q: 3, gain: (o.near ? 0.05 + 0.015 * i : 0.035), attack: 0.02 }); },
  jgTumble(S, t) { for (let i = 0; i < 3; i++) S.burst(t + 0.2 + i * 0.26, { dur: 0.02, f: 620 - 60 * i, q: 3, gain: 0.05 }); },
  jgFwoom(S, t) { S.noise(t, 0.2, { filter: 'lowpass', f0: 700, f1: 260, gain: 0.13, attack: 0.07 }); },
  jgWhistle(S, t, o = {}) { const d = Math.max(0.3, o.d || 1.5), f = o.low ? 0.5 : 1; S.tone(t, d, { type: 'sine', f0: 2100 * f, f1: 420 * f, gain: 0.07, attack: d * 0.35 }); S.tone(t, d, { type: 'triangle', f0: 2110 * f, f1: 424 * f, gain: 0.018, attack: d * 0.35 }); },
  jgFwump(S, t) { S.noise(t, 0.16, { filter: 'lowpass', f0: 1100, f1: 260, gain: 0.3, attack: 0.012 }); S.thump(t, { f0: 150, f1: 80, dur: 0.1, gain: 0.25 }); },
  jgSnap(S, t) { S.burst(t, { dur: 0.02, f: 2400, q: 1.6, gain: 0.4 }); S.burst(t + 0.02, { dur: 0.03, f: 1100, q: 1.6, gain: 0.24 }); S.noise(t + 0.08, 0.24, { filter: 'bandpass', f0: 900, f1: 2200, q: 1.6, gain: 0.12, attack: 0.14 }); },
  jgLid(S, t) { S.burst(t, { dur: 0.03, f: 420, q: 2.4, gain: 0.16 }); },
  jgBonk(S, t) { S.thump(t, { f0: 330, f1: 130, dur: 0.12, gain: 0.5 }); S.burst(t, { dur: 0.02, f: 900, q: 1.4, gain: 0.26 }); },
  jgCut(S, t) { S.burst(t, { dur: 0.03, f: 3600, q: 1.4, gain: 0.34 }); S.noise(t, 0.12, { filter: 'highpass', f0: 3000, f1: 1600, gain: 0.2, attack: 0.002 }); S.thump(t, { f0: 200, f1: 80, dur: 0.1, gain: 0.3 }); },
  jgBurn(S, t) { S.noise(t, 0.4, { filter: 'lowpass', f0: 1600, f1: 300, gain: 0.34, attack: 0.006 }); S.thump(t, { f0: 190, f1: 70, dur: 0.14, gain: 0.36 }); },
  jgPlate(S, t) { S.burst(t, { dur: 0.03, f: 3000, q: 1, gain: 0.34 }); for (let i = 0; i < 6; i++) S.tone(t + i * 0.022, 0.12, { type: 'triangle', f0: 2300 + 430 * ((i * 3) % 5), f1: 2200, gain: 0.05, attack: 0.001 }); },
  jgPuff(S, t) { S.noise(t, 0.18, { filter: 'bandpass', f0: 2400, f1: 1200, q: 1, gain: 0.1, attack: 0.03 }); S.tone(t, 0.3, { type: 'sine', f0: 900, f1: 500, gain: 0.05, attack: 0.01 }); },
  jgBoom(S, t) { S.burst(t, { dur: 0.03, f: 1300, q: 1, gain: 0.4 }); S.thump(t, { f0: 150, f1: 32, dur: 0.42, gain: 0.95 }); S.noise(t, 0.26, { filter: 'lowpass', f0: 900, f1: 120, gain: 0.34, attack: 0.003 }); },
  jgWood(S, t) { S.burst(t, { dur: 0.026, f: 760, q: 2, gain: 0.36 }); S.thump(t, { f0: 230, f1: 110, dur: 0.09, gain: 0.34 }); S.burst(t + 0.06, { dur: 0.02, f: 540, q: 2.4, gain: 0.14 }); },
  jgCrash(S, t) { SOUNDS.jgBoom(S, t); for (let i = 0; i < 5; i++) S.burst(t + i * 0.035, { dur: 0.025, f: 900 - 90 * i, q: 2.4, gain: 0.26 - 0.04 * i }); },
  jgCreak(S, t) { for (let i = 0; i < 9; i++) S.tone(t + i * 0.05 * (1 - i * 0.03), 0.05, { type: 'sawtooth', f0: 150 + 16 * i, f1: 130 + 16 * i, gain: 0.035, attack: 0.01 }); },
  jgRung(S, t, o = {}) { S.burst(t, { dur: 0.018, f: 640 + 90 * (o.i || 0), q: 3, gain: 0.2 }); },
  jgScrape(S, t) { S.noise(t, 0.34, { filter: 'bandpass', f0: 500, f1: 900, q: 1.2, gain: 0.2, attack: 0.05 }); }, jgThunk(S, t) { S.burst(t, { dur: 0.016, f: 1700, q: 2, gain: 0.3 }); S.thump(t, { f0: 240, f1: 130, dur: 0.08, gain: 0.4 }); for (let i = 0; i < 6; i++) S.tone(t + i * 0.036, 0.034, { type: 'sine', f0: 210, f1: 205, gain: 0.05 - 0.007 * i, attack: 0.008 }); },
  jgRoll(S, t, o = {}) { const d = o.d || 2; S.noise(t, d, { filter: 'bandpass', f0: 420, f1: 620, q: 2, gain: 0.1, attack: 0.3 }); for (let i = 0; i < d * 11; i++) S.burst(t + i / 11, { dur: 0.01, f: 2100, q: 5, gain: 0.05 }); },
  jgSkid(S, t) { S.noise(t, 0.22, { filter: 'bandpass', f0: 2200, f1: 1200, q: 2, gain: 0.15, attack: 0.02 }); }, jgWheelHit(S, t) { S.thump(t, { f0: 210, f1: 70, dur: 0.16, gain: 0.55 }); S.burst(t, { dur: 0.03, f: 1500, q: 1.6, gain: 0.3 }); for (let i = 0; i < 4; i++) S.burst(t + 0.02 + i * 0.018, { dur: 0.01, f: 2600, q: 4, gain: 0.1 }); },
  jgKickHit(S, t) { S.thump(t, { f0: 260, f1: 70, dur: 0.16, gain: 0.6 }); S.burst(t, { dur: 0.026, f: 1200, q: 1.2, gain: 0.34 }); }, jgSwish(S, t) { S.noise(t, 0.26, { filter: 'bandpass', f0: 500, f1: 1900, q: 1, gain: 0.18, attack: 0.1 }); }, jgPat(S, t) { S.thump(t, { f0: 180, f1: 90, dur: 0.06, gain: 0.24 }); S.burst(t, { dur: 0.014, f: 900, q: 1.4, gain: 0.1 }); },
  jgBells(S, t) { for (let i = 0; i < 7; i++) S.tone(t + i * 0.035 + 0.01 * (i % 3), 0.2, { type: 'sine', f0: 3100 + 260 * ((i * 4) % 5), f1: 3000 + 260 * ((i * 4) % 5), gain: 0.022, attack: 0.001 }); },
  jgCatch(S, t) { S.burst(t, { dur: 0.02, f: 1100, q: 1.2, gain: 0.34 }); S.thump(t, { f0: 210, f1: 120, dur: 0.07, gain: 0.3 }); S.tone(t + 0.02, 0.22, { type: 'triangle', f0: 1046, f1: 1046, gain: 0.05, attack: 0.003 }); S.tone(t + 0.08, 0.26, { type: 'triangle', f0: 1568, f1: 1568, gain: 0.05, attack: 0.003 }); },
  jgThrow(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 700, f1: 2400, q: 1, gain: 0.24, attack: 0.08 }); }, jgDropS(S, t) { S.thump(t, { f0: 200, f1: 90, dur: 0.1, gain: 0.34 }); S.burst(t, { dur: 0.02, f: 1000, q: 1.6, gain: 0.2 }); S.burst(t + 0.2, { dur: 0.016, f: 900, q: 1.6, gain: 0.1 }); },
  jgTip(S, t, o = {}) { S.burst(t, { dur: 0.012, f: o.i ? 1150 : 900, q: 3, gain: 0.13 }); S.thump(t, { f0: 210, f1: 140, dur: 0.035, gain: 0.1 }); },
  jgPopOut(S, t) { S.burst(t, { dur: 0.03, f: 700, q: 1.2, gain: 0.4 }); S.tone(t, 0.16, { type: 'sine', f0: 240, f1: 980, gain: 0.16, attack: 0.004 }); S.noise(t + 0.03, 0.45, { filter: 'highpass', f0: 3000, f1: 5200, gain: 0.08, attack: 0.02 }); },
  jgPong(S, t, o = {}) { const i = o.i || 0, f = 392 * Math.pow(2, [0, 2, 4, 7, 12, 14, 16][Math.max(0, i)] / 12) * (i < 0 ? 0.75 : 1); S.tone(t, 0.16, { type: 'triangle', f0: f * 1.04, f1: f, gain: 0.09, attack: 0.002 }); S.tone(t, 0.1, { type: 'sine', f0: f * 2, f1: f * 2, gain: 0.03, attack: 0.002 }); },
  jgSpin(S, t, o = {}) { const d = o.d || 1.5; for (let i = 0; i < d * 13; i++) S.tone(t + i / 13, 0.09, { type: 'sine', f0: 1500 + 120 * Math.sin(i * 1.3), f1: 1470, gain: 0.018, attack: 0.02 }); },
  jgHop(S, t, o = {}) { const h = Math.min(1.2, o.d || 0.6); S.tone(t, 0.12 + 0.12 * h, { type: 'sine', f0: 300, f1: 420 + 420 * h, gain: 0.08, attack: 0.006 }); S.noise(t, 0.2, { filter: 'bandpass', f0: 600, f1: 1700, q: 1, gain: 0.08, attack: 0.06 }); },
  jgStomp(S, t) { S.thump(t, { f0: 300, f1: 90, dur: 0.11, gain: 0.5 }); S.burst(t, { dur: 0.02, f: 1000, q: 1.6, gain: 0.26 }); S.tone(t, 0.09, { type: 'triangle', f0: 520, f1: 330, gain: 0.05, attack: 0.002 }); },
  jgBoing(S, t, o = {}) { const i = o.i || 0, b = 120 + 26 * i, d = 0.34 + 0.06 * i; S.tone(t, d, { type: 'triangle', f0: b, f1: b * 2.6, gain: 0.13, attack: 0.004 }); for (let k = 0; k < 6; k++) S.tone(t + k * 0.05, 0.05, { type: 'sine', f0: b * (2 + (k % 2) * 0.5), f1: b * 2, gain: 0.05 - 0.006 * k, attack: 0.004 }); S.burst(t, { dur: 0.02, f: 500, q: 1.4, gain: 0.2 }); },
  jgStretch(S, t, o = {}) { const d = o.d || 0.5; S.tone(t, d, { type: 'sawtooth', f0: 90, f1: 62, gain: 0.04, attack: 0.05 }); for (let i = 0; i < 7; i++) S.burst(t + d * i / 7, { dur: 0.016, f: 420 - 30 * i, q: 5, gain: 0.12 }); },
  jgOops(S, t) { S.tone(t, 0.12, { type: 'triangle', f0: 620, f1: 540, gain: 0.07, attack: 0.004 }); S.tone(t + 0.12, 0.2, { type: 'triangle', f0: 466, f1: 350, gain: 0.07, attack: 0.004 }); },
  jgTada(S, t, o = {}) { const g = o.soft ? 0.5 : 1; for (const [d, L] of [[0, 0.09], [0.12, 0.7]]) for (const f of [523, 659, 784, 1046]) S.tone(t + d, L, { type: 'triangle', f0: f, f1: f, gain: 0.055 * g, attack: 0.006 }); S.noise(t + 0.12, 0.5, { filter: 'highpass', f0: 6000, f1: 4000, gain: 0.08 * g, attack: 0.004 }); },
  jgBurst(S, t) { S.thump(t, { f0: 170, f1: 60, dur: 0.26, gain: 0.6 }); S.noise(t, 0.5, { filter: 'bandpass', f0: 500, f1: 3000, q: 0.8, gain: 0.26, attack: 0.06 }); for (let i = 0; i < 9; i++) S.burst(t + i * 0.03, { dur: 0.016, f: 900 + 300 * ((i * 5) % 7), q: 2.4, gain: 0.12 }); },
  jgTwang(S, t) { S.tone(t, 0.6, { type: 'triangle', f0: 196, f1: 190, gain: 0.12, attack: 0.002 }); S.tone(t, 0.4, { type: 'sawtooth', f0: 392, f1: 380, gain: 0.03, attack: 0.002 }); }, jgClapOne(S, t) { S.burst(t, { dur: 0.03, f: 1300, q: 0.9, gain: 0.42 }); S.burst(t + 0.008, { dur: 0.04, f: 900, q: 0.9, gain: 0.2 }); },
  jgClaps(S, t, o = {}) { const n = o.n || 6, d = o.short ? 0.9 : 2; for (let i = 0; i < n * d * 6; i++) S.burst(t + d * ((i * 0.618) % 1), { dur: 0.018, f: 1000 + 700 * ((i * 0.37) % 1), q: 1, gain: 0.05 * (1 - 0.6 * ((i * 0.618) % 1)) }); }, jgGasp(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 700, f1: 1500, q: 1.6, gain: 0.07, attack: 0.2 }); },
  jgDarkS(S, t) { S.burst(t, { dur: 0.04, f: 700, q: 1, gain: 0.4 }); S.thump(t, { f0: 90, f1: 34, dur: 0.6, gain: 0.5 }); S.tone(t + 0.05, 1.6, { type: 'sine', f0: 110, f1: 104, gain: 0.07, attack: 0.3 }); },
});
