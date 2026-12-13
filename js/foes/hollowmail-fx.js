'use strict';
// THE HOLLOW MAIL'S EFFECTS, SOUNDS, ENTRANCE AND FALL (moves: hollowmail-moves.js; body: hollowmail.js).
//
// What's its own: smoke as one thick body with a torn edge, iron ringing on stone, and one pale light: the half of the sword that
// isn't there any more, which only comes back for the Last Order.

const HMF_IRON = ['#ffffff', '#e8e2ea', '#a89cb4', '#5c5068'], HMF_PALE = ['#ffffff', '#f4ecff', '#c8b8d8', '#6c6178'], HMF_HOT = ['#ffe08a', '#ff8a24', '#c23a08', '#5a1404'], HMF_SMK = ['#6c6178', '#463d50', '#2a2432'], HMF_LIT = ['#a094a8', '#6c6178', '#463d50'], HMF_MID = ['#857a92', '#584e66', '#332b3d'], HMF_STEAM = ['#f0ecf4', '#c4bccc', '#8c8494'];

// ---------------------------------------------------------------- where things are
const hmlAt = (v, q) => ({ x: v.x + View.dirOf(v.u) * q.x, y: v.y + (v.lift || 0) + q.y });
const hmlPt = (v, pick) => (v.hmlG ? hmlAt(v, pick(v.hmlG)) : { x: v.x, y: v.y - 50 });

// ---------------------------------------------------------------- the pieces
// a puff of smoke off something: one body, rolling outward as it thins
FX_KINDS.hmlPuff = (q, e, u, dt) => { const k = easeOut(u); krCloud(q, e.x + (e.dx || 0) * k, e.y + (e.dy || 0) * k, e.r * (0.55 + 0.75 * k), smooth(clamp(u * 1.3 - 0.3, 0, 1)) * 0.98, e.T || HMF_SMK, e.seed, dt); };
// the sheet of light a blade leaves: everywhere it has been between A(t) and B(t), new white, old going to smoke
FX_KINDS.hmlSweep = (q, e, u, dt, t) => {
  const H = e.h || (e.h = []), K = e.hold || 0.2, s = t >= e.s0 && t <= e.s1 ? e.P(t) : null; if (s && (!H.length || H[H.length - 1].t < t)) H.push({ a: s.a, b: s.b, t }); while (H.length && t - H[0].t > K) H.shift(); const T = e.T || HMF_IRON;
  for (let i = 1; i < H.length; i++) {
    const A = H[i - 1], B = H[i], d = Math.max(Math.hypot(B.b.x - A.b.x, B.b.y - A.b.y), Math.hypot(B.a.x - A.a.x, B.a.y - A.a.y)), n = clamp(Math.ceil(d / 1.6), 1, 90);
    for (let j = 0; j < n; j++) { const z = j / n, k = 1 - clamp((t - lerp(A.t, B.t, z)) / K, 0, 1); if (k < 0.04) continue; const ax = lerp(A.a.x, B.a.x, z), ay = lerp(A.a.y, B.a.y, z), bx = lerp(A.b.x, B.b.x, z), by = lerp(A.b.y, B.b.y, z), L = Math.hypot(bx - ax, by - ay); for (let m = L * (1 - Math.pow(k, 0.7)); m < L; m += 1.7) { const w = m / L, g = w * 0.55 + k * 0.6; if (k < 0.45 && hash2(Math.round(m), j, i & 31) > k * 1.8) continue; q.fillStyle = T[g > 0.98 ? 0 : g > 0.78 ? 1 : g > 0.55 ? 2 : 3]; q.fillRect(Math.round(lerp(ax, bx, w)), Math.round(lerp(ay, by, w)), 2, 2); } }
  }
};
// smoke left behind something that flies: one long torn body of it, thin and going at the far end
FX_KINDS.hmlWake = (q, e, u, dt, t) => { const H = e.H || (e.H = []), p = e.P(t); if (p) { const l = H[H.length - 1], n = l ? Math.floor(Math.hypot(p.x - l.x, p.y - l.y) / (e.r * 0.4)) : 1; for (let i = 1; i <= n; i++) H.push(l ? { x: lerp(l.x, p.x, i / n), y: lerp(l.y, p.y, i / n), t: lerp(l.t, t, i / n) } : { x: p.x, y: p.y, t }); } while (H.length && t - H[0].t > e.hold) H.shift(); H.forEach((h, i) => { const k = 1 - (t - h.t) / e.hold; krCloud(q, h.x + 3 * Math.sin(h.x * 0.2), h.y + 5 * (1 - k), e.r * (0.3 + 0.7 * k), smooth(clamp(0.9 - k * 1.6, 0, 1)), HMF_MID, (Math.round(h.x / 7) & 15) + 2, t); }); };
// iron on somebody: a flat bright flash of its edge at angle an, and teeth of it going out
FX_KINDS.hmlClang = (q, e, u, dt) => {
  const k = easeOut(u), b = smooth(u), c = Math.cos(e.an * D2R), s = Math.sin(e.an * D2R), L = e.r * 2.6; for (let j = 0; j <= L; j++) { const z = j / L, w = e.r * 0.34 * Math.pow(Math.sin(Math.PI * z), 0.8) * (1 - b); if (w < 0.5 || Math.abs(z - 0.5) * 2 < b * 0.6 && hash2(j, 2, e.seed) > 0.5) continue; const r = (z - 0.5) * L; q.fillStyle = w > 3 ? '#ffffff' : HMF_IRON[1]; for (let i = -w; i <= w; i++) q.fillRect(Math.round(e.x + c * r - s * i), Math.round(e.y + s * r + c * i), 1, 1); }
  for (let i = 0; i < 11; i++) { const an = (i + 0.7 * hash2(i, 2, e.seed)) / 11 * 360, r0 = e.r * (0.35 + 1.15 * k), l = e.r * (0.35 + 0.6 * hash2(i, 1, e.seed)) * (1 - u); if (l < 2) continue; A1FX.shard(q, e.x + Math.cos(an * D2R) * r0, e.y + Math.sin(an * D2R) * r0 * 0.75, an, l, 2.4 * (1 - u) + 0.5, i % 3 ? HMF_IRON : HMF_HOT); }
};
// one proper cut: a single clean line right through, that stays a moment, then comes apart
FX_KINDS.hmlCut = (q, e, u, dt) => {
  const g = easeOut(clamp(dt / 0.07, 0, 1)), o = smooth(clamp((dt - 0.16) / (e.life - 0.16), 0, 1)), c = Math.cos(e.an * D2R), s = Math.sin(e.an * D2R), L = e.L; for (let j = 0; j < L * g; j++) { const z = j / L, w = (3.4 - 2.2 * clamp(dt / 0.12, 0, 1)) * Math.pow(Math.sin(Math.PI * z), 0.5) * (1 - o * 0.7); if (o > 0 && hash2(j >> 1, 5, e.seed) < o * 1.15) continue; const r = (z - 0.5) * L, d = o * 7 * (hash2(j >> 2, 7, e.seed) - 0.5); for (let i = -Math.ceil(w); i <= w; i++) { q.fillStyle = Math.abs(i) < w * 0.5 ? '#ffffff' : HMF_PALE[2]; q.fillRect(Math.round(e.x + c * r - s * (i + d)), Math.round(e.y + s * r + c * (i + d)), 1, 1); } }
};
// a glint on the point of it, staying on the point
FX_KINDS.hmlGlint = (q, e, u) => { const p = e.P(), r = e.r * Math.sin(Math.PI * Math.pow(u, 0.6)); for (let a = 0; a < 4; a++) for (let j = 0; j < r; j++) { const c = a * Math.PI / 2 + 0.5 * u, w = j < r * 0.3 ? 2 : 1; q.fillStyle = j < r * 0.6 ? '#ffffff' : HMF_PALE[2]; q.fillRect(Math.round(p.x + Math.cos(c) * j), Math.round(p.y + Math.sin(c) * j), w, w); } };
// smoke drawn in: a few long threads of it out of the air, into P(t)
FX_KINDS.hmlDraw = (q, e, u, dt, t) => {
  const c = e.P(t); if (!c) return; for (let i = 0; i < e.n; i++) { const a = hash2(i, 1, e.seed) * TAU, R = e.R * (0.6 + 0.5 * hash2(i, 2, e.seed)), z = (dt / 0.62 + hash2(i, 3, e.seed)) % 1, al = clamp(u * 6, 0, 1) * clamp((1 - u) * 5, 0, 1); for (let j = 0; j < 15; j++) { const k = z - j * 0.026; if (k < 0 || k > 1) continue; const r = R * Math.pow(1 - k, 1.5), an = a + 1.5 * k, w = j < 5 ? 2 : 1; q.globalAlpha = al * Math.min(1, k * 4) * (1 - j / 17); q.fillStyle = j < 2 ? HMF_PALE[1] : j < 7 ? HMF_PALE[2] : HMF_LIT[1]; q.fillRect(Math.round(c.x + Math.cos(an) * r), Math.round(c.y + Math.sin(an) * r * 0.75), w, w); } } q.globalAlpha = 1;
};
// the ground broken under something heavy: cracks out flat, still hot down in them
FX_KINDS.hmlCrack = (q, e, u, dt) => { const g = easeOut(clamp(dt / 0.1, 0, 1)), end = clamp(u * 3 - 2, 0, 1), hot = 1 - clamp(dt / 1.1, 0, 1); for (let i = 0; i < 7; i++) { let a = (i + 0.6 * hash2(i, 1, e.seed)) / 7 * TAU, x = e.x, y = e.y; const L = e.r * (0.6 + 0.6 * hash2(i, 2, e.seed)) * g; for (let j = 0; j < L; j++) { a += (hash2(j >> 2, i, e.seed) - 0.5) * 0.35; x += Math.cos(a); y += Math.sin(a) * 0.36; if (hash2(j, i, 9) < end) continue; q.fillStyle = hot > 0.55 && j < L * 0.6 ? '#ff8a24' : hot > 0.2 && j < L * 0.45 ? '#8a2c08' : '#100a0c'; q.fillRect(Math.round(x), Math.round(y), j < L * 0.4 ? 2 : 1, 1); } } };

// ---------------------------------------------------------------- pieces of it off it: in the air, on the floor, on somebody else
const HMF_BITS = {};
function hmlBit(k) {
  if (HMF_BITS[k]) return HMF_BITS[k]; const st = HMF_BITS[k] = {}; castRamps(HML); const R = HML.R, o = { x: 0, y: 0 }; prBegin(-46, -46, 56, 46);
  if (k === 'helm') hmlHelm(o, 0, R, 0, 0, 1); else if (k === 'helmE') hmlHelm(o, 0, R, 0.6, 0, 1); else if (k === 'leg') hmlGreave({ x: 0, y: 8 }, 0, R.plate, 12, R); else if (k === 'chest') hmlChest(o, 0, R, 0.1);
  else { hmlPlate(HML_FORE, { x: -11, y: 0 }, 0, R.plate, 52, 0.3); hmlSword(o, 0, R); hmlFist(o, 0, R, R.plate); }
  sprKeep(st, true, null, '#ffc8a0'); return st;
}
function hmlStamp(q, k, x, y, an, flip, al = 1, sc = 1) { if (al <= 0.02) return; const st = hmlBit(k); q.save(); q.globalAlpha = al; q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y)); q.scale(flip * sc, sc); q.rotate(Math.round(an / 7.5) * 7.5 * D2R); q.drawImage(st.c, 0, 0, st.w, st.h, st.ox, st.oy, st.w, st.h); q.restore(); }
const hmlProp = (V, o) => { const P = Object.assign({ F: V.F, t1: 1e9 }, o); (V.props || (V.props = [])).push(P); return P; };

// The helm bowled: out of the hand, along the floor, up into the first of them, and off each onto the next. Laid down once, when it
// leaves the hand. [time, x, y, how high it goes on the way there]
function hmlRoll(v, a, T0) {
  const A = hmlPt(v, G => G.helm), dir = View.dirOf(v.u), at = b => { const h = View.of(b.tgt || a.target); return { x: h.u.x - dir * 7, y: h.u.y - 26, g: h.u.y }; }, B = a.blows.map(b => Object.assign({ L: b.L }, at(b))), S = []; let p = { x: A.x, y: A.y, t: T0 };
  B.forEach((b, i) => {
    if (!i) { const m = { x: lerp(p.x, b.x, 0.3), y: lerp(v.u.y, b.g, 0.3) - 9, t: lerp(p.t, b.L, 0.3) }, n = { x: lerp(p.x, b.x, 0.8), y: lerp(v.u.y, b.g, 0.8) - 9, t: lerp(p.t, b.L, 0.78) }; S.push([p, m, 0], [m, n, 0], [n, b, 2]); }
    else { const s = B[i - 1]; S.push([s, b, 40]); } p = b;
  });
  for (const z of S) z[0].t = z[0].t == null ? z[0].L : z[0].t, z[1].t = z[1].t == null ? z[1].L : z[1].t; return { S, T0, B, end: B[B.length - 1] };
}
function hmlRollAt(R, t) { for (const [a, b, h] of R.S) if (t <= b.t) { const k = clamp((t - a.t) / (b.t - a.t), 0, 1); return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - 4 * h * k * (1 - k) }; } return { x: R.end.x, y: R.end.y }; }

// A piece knocked off: thrown from where it was, down to the floor in front of it, and there until it's fetched
function hmlFly(V, v, k, T) {
  const u = v.u, dir = V.dirOf(u), g = v.hmlG, R = v.hmlRollP && k === 'helm' ? v.hmlRollP.end : null, A = R ? { x: R.x, y: R.y } : g ? hmlAt(v, k === 'arm' ? g.hand : k === 'leg' ? g.A.at : g.helm) : { x: v.x, y: v.y - 50 };
  const L = v.hmlLie = { x: u.x + dir * (62 + 12 * hash2(Math.floor(T * 7) & 31, 1, 3)), y: u.y + 5, h: k === 'arm' ? 33 : k === 'helm' ? 10 : 8 }, B = { x: L.x, y: L.y - L.h }, D = R ? 0.72 : 0.6, a1 = k === 'arm' ? 84 : k === 'helm' ? 24 : 80, spin = k === 'arm' ? 720 : 540;
  v.hmlPiece = hmlProp(V, { k, t0: T, y: () => L.y, draw(q, t) {
    const al = u.down ? (v.alpha == null ? 1 : v.alpha) : 1, a = V.F.act, mine = a && a.actor === u && a.move.fetch, s = t - T; let x, y, an = a1;
    if (mine && t >= a.t0 + 0.8 && v.hmlG) { const G = v.hmlG, H = hmlAt(v, v.hmlP.tl > 0 || k !== 'arm' ? G.handL : G.hand), z = smooth(clamp((t - a.t0 - 0.84) / 0.3, 0, 1)); x = H.x; y = H.y; an = lerp(a1, k === 'arm' ? 78 : 12, z); }
    else if (s < D) { const z = s / D; x = lerp(A.x, B.x, z); y = lerp(A.y, B.y, z) - 4 * (R ? 46 : 34) * z * (1 - z); an = a1 - spin * (1 - z); }
    else { const w = Math.exp(-(s - D) * 7) * Math.sin((s - D) * 34); x = B.x; y = B.y - (k === 'arm' ? 0 : 5 * Math.abs(w)); an = a1 + (k === 'arm' ? 9 : 16) * w; }
    hmlStamp(q, k, x, y, an, dir, al);
  } });
  Sfx.play('hmfKnock', 0, { k }); v.hmlLand = T + D; V.num(u, null, 0, 'PIECE OFF', 'weak', T + 0.12); Fx.sparks({ x: A.x, y: A.y, dx: -dir, dy: -1, n: 14, speed: 190, t0: T, tones: HMF_HOT }); Fx.star({ x: A.x, y: A.y, t0: T, size: 9 });
}

// where the helm and the breastplate go on somebody else: [head, its tip, chest, its tip, how big]
function hmlFit(V, u) {
  const v = V.of(u); if (!v) return null; const dir = V.dirOf(u), y = v.y + (v.lift || 0);
  if (u.kind === 'whelp' && v.p && typeof ewRig === 'function') {
    const p = v.p, R = ewRig(p), s = (q, d = 0) => { const z = ewScreen(R.T, q, d, p.yaw || 0), f = v.flip ? -1 : 1; return { x: v.x + z.x * f, y: y + z.y }; }, h = s(R.H(1.5, -2)), n = s(R.H(9, 0)), c = s(R.B(5, -18.5)), b = s(R.B(-4, -18.5)), f = Math.sign(n.x - h.x) || dir;
    return { f, h, ha: clamp(Math.atan2(n.y - h.y, Math.abs(n.x - h.x)) / D2R, -60, 60), c, ca: 90 + Math.atan2(c.y - b.y, Math.abs(c.x - b.x)) / D2R, k: 1, kc: 0.8 };
  }
  const A = v.art, F = A.face || { x: 0, y: -50 }; return { f: dir, h: { x: v.x + dir * Math.abs(F.x) * 0.6, y: y + F.y }, ha: 8, c: { x: v.x, y: y + F.y * 0.6 }, ca: 0, k: 1, kc: 0.9 };
}
// dressed in it
function hmlDress(V, u) {
  const v = V.of(u); if (!v || v.hmlWorn) return; const W = v.hmlWorn = { t0: V.F.t, off: {} };
  for (const k of ['chest', 'helm']) hmlProp(V, { k, t0: V.F.t, y: () => v.y + 0.6, draw(q, t) {
    const T = W.off[k], z = hmlFit(V, u); if (!z) return; const al = v.alpha == null ? 1 : v.alpha, on = clamp((t - W.t0) / 0.3, 0, 1), P = k === 'helm' ? z.h : z.c, an = k === 'helm' ? z.ha : z.ca;
    if (T == null) { const bump = Math.exp(-Math.max(0, t - W.t0 - 0.3) * 8) * Math.sin(Math.max(0, t - W.t0 - 0.3) * 30) * 10; hmlStamp(q, k, P.x, P.y - 20 * (1 - easeOut(on)), an + bump - 40 * (1 - on), z.f, al * on, k === 'helm' ? z.k : z.kc); W[k] = { x: P.x, y: P.y, an, f: z.f, s: k === 'helm' ? z.k : z.kc }; return; }
    const A = W[k] || { x: P.x, y: P.y, an, f: z.f, s: 1 }, s = t - T, D = 0.55, gy = u.y + 6, k2 = clamp(s / D, 0, 1), e = clamp((s - 1.6) / 0.6, 0, 1); if (e >= 1) return; hmlStamp(q, k, A.x - A.f * 34 * k2, lerp(A.y, gy - 8, k2 * k2) - 60 * k2 * (1 - k2), A.an - 400 * k2, A.f, 1 - e, A.s);
  } });
}

// ---------------------------------------------------------------- its moves
ART.hmail.actFx = function (V, a, t, due, dir) {
  const v = V.of(a.actor); if (!v) return;
  const id = a.id, T0 = a.t0, u = a.actor, live = i => !(a.done && i >= a.bi), play = (n, T, o) => Sfx.play(n, Math.max(0, T - t), o), shake = (t0, amp, len = 0.14, d = 0) => { V.shake = { t0, amp, dir: d, len }; }, light = (x, y, r, T, A, life, col = [255, 150, 80]) => V.lights.push({ x, y, r, col, a: A, t0: T, life });
  const tv = b => V.of(b.tgt || a.target), sd = i => (Math.floor(T0 * 17) + i) & 63;
  const puffs = (x, y, T, n, r, o = {}) => { for (let i = 0; i < n; i++) { const H = j => hash2(i, j, sd(3)), w = n > 1 ? i / (n - 1) * 2 - 1 : 0; Fx.kind('hmlPuff', { x: x + w * r * 0.4, y: y - r * 0.3 * H(1), dx: w * r * (o.wide || 1.3) + (o.dx || 0), dy: (o.dy == null ? -r * 0.7 : o.dy) * (0.5 + H(2)), r: r * (0.42 + 0.25 * H(3)), t0: T + 0.02 * H(4), life: (o.life || 0.75) * (0.8 + 0.4 * H(5)), seed: sd(i + 5), T: o.T, floor: o.floor }); } };
  const sweep = (t0, t1, r0, o = {}) => Fx.kind('hmlSweep', Object.assign({ P: () => { const G = v.hmlG; if (!G || v.hmlP.lost === 'arm') return null; const c = castAt(G.hand, G.wa); return { a: hmlAt(v, c(r0)), b: hmlAt(v, G.tip) }; }, s0: t0, s1: t1, t0, life: t1 - t0 + 0.4 }, o));

  if (id === 'hmailArm' && a.blows[0]) {
    const b = a.blows[0], L = b.L, h = tv(b), J = () => hmlPt(v, G => G.J);
    if (due('un', T0 + 0.3)) { play('hmfStrap', T0 + 0.3); const p = J(); puffs(p.x, p.y, T0 + 0.32, 4, 11, { T: HMF_LIT }); Fx.sparks({ x: p.x, y: p.y, dx: -dir, dy: -0.6, n: 7, speed: 100, t0: T0 + 0.32, tones: HMF_HOT }); }
    if (due('up', T0 + 0.66)) play('hmfDrag', T0 + 0.66);
    if (due('go', L - 0.4)) { play('hmfReach', L - 0.4); const p = J(); puffs(p.x, p.y - 8, L - 0.38, 5, 13); }
    if (due('sw', L - 0.26)) { sweep(L - 0.26, L + 0.06, 9, { hold: 0.2 }); play('hmfSwing', L - 0.22, { big: 1 }); }
    if (h && live(0) && due('h0', L)) {
      const x = h.u.x - dir * 4, y = h.u.y - 30; play('hmfGong', L); Fx.kind('hmlClang', { x, y, r: 24, an: dir > 0 ? 62 : 118, t0: L, life: 0.36, seed: sd(1) }); Fx.star({ x, y, t0: L, size: 13 }); Fx.sparks({ x, y, dx: dir, dy: -0.4, n: 18, speed: 220, t0: L, tones: HMF_HOT }); puffs(x - dir * 8, y + 4, L + 0.02, 6, 17, { T: HMF_LIT }); Fx.kind('hmlCrack', { x: h.u.x, y: h.u.y + 3, r: 24, t0: L + 0.03, life: 5, floor: true, seed: sd(2) }); light(x, y, 120, L, 0.5, 0.35); shake(L, 5, 0.28, dir);
    }
    if (a.done && due('rl', a.lastL + 0.42)) play('hmfReel', a.lastL + 0.42);
    if (a.done && due('sn', a.lastL + 1.12)) { const T = a.lastL + 1.12, p = J(); play('hmfSnap', T); Fx.sparks({ x: p.x, y: p.y, dx: -dir, dy: -0.8, n: 9, speed: 130, t0: T, tones: HMF_HOT }); puffs(p.x, p.y, T, 3, 10); }
  }
  if (id === 'hmailMarch') {
    const S = V.strikeAt(a), B = a.blows; if (due('st', T0 + 0.22)) { play('hmfStrap', T0 + 0.22, { lo: 1 }); puffs(u.x, u.y - 22, T0 + 0.3, 5, 13); }
    [0, 1].forEach(i => { const b = B[i], h = b && tv(b); if (!h) return; if (due('ks' + i, b.L - 0.1)) play('hmfSwing', b.L - 0.1, { hi: 1 });
      if (live(i) && due('h' + i, b.L)) { const x = h.u.x - dir * 6, y = h.u.y - 14 - 8 * i; play('hmfKick', b.L, { i }); Fx.kind('hmlClang', { x, y, r: 13 + 3 * i, an: dir > 0 ? -60 : 240, t0: b.L, life: 0.26, seed: sd(i) }); Fx.star({ x, y, t0: b.L, size: 8 + i }); Fx.sparks({ x, y, dx: dir, dy: -0.5, n: 10, speed: 160, t0: b.L, tones: HMF_HOT }); puffs(x, y + 4, b.L, 3, 9); shake(b.L, 2.4 + i, 0.15, dir); } });
    const c = B[2], h = c && tv(c); if (c) {
      const L = c.L; if (due('ft', L - 1.18)) { const z = S; play('hmfStep', L - 1.18, { big: 1 }); Fx.dust({ x: z.x + dir * 24, y: z.y, dir, n: 4, t0: L - 1.18 }); shake(L - 1.18, 1.6); }
      if (due('rs', L - 0.88)) { play('hmfRise', L - 0.88); Fx.kind('hmlWake', { P: s => (v.hmlG && s < L ? hmlPt(v, G => ({ x: G.chest.at.x - 6, y: G.chest.at.y + 18 })) : null), t0: L - 0.84, life: 1.7, r: 15, hold: 0.5 }); }
      if (due('dr', L - 0.16)) { play('hmfSwing', L - 0.16, { big: 1, lo: 1 }); sweep(L - 0.16, L + 0.04, 6, { hold: 0.16 }); for (const s of [-1, 1]) Fx.kind('hmlSweep', { P: () => { const G = v.hmlG; return G ? { a: hmlAt(v, G.f(s * 13, -70)), b: hmlAt(v, G.f(s * 15, -38)) } : null; }, s0: L - 0.16, s1: L, t0: L - 0.16, life: 0.34, hold: 0.15, T: HMF_LIT.concat(HMF_SMK[2]) }); }
      if (h && live(2) && due('h2', L)) { const x = h.u.x - dir * 4, y = h.u.y - 24; play('hmfCrash', L); Fx.kind('hmlClang', { x, y, r: 27, an: dir > 0 ? 70 : 110, t0: L, life: 0.36, seed: sd(4) }); Fx.star({ x, y, t0: L, size: 13 }); Fx.kind('hmlCrack', { x: lerp(h.u.x, S.x, 0.4), y: h.u.y + 2, r: 46, t0: L, life: 6, floor: true, seed: sd(6) }); Fx.sparks({ x, y: y + 8, dx: 0, dy: -1, n: 20, speed: 230, t0: L, tones: HMF_HOT }); puffs(S.x, h.u.y - 2, L + 0.02, 9, 22, { wide: 3.2, dy: -8, life: 1, T: HMF_LIT }); light(x, y, 150, L, 0.55, 0.45); shake(L, 7, 0.36); }
    }
  }
  if (id === 'hmailHelm' && a.blows.length) {
    const E = a.blows[a.blows.length - 1]; if (due('tw', T0 + 0.42)) { play('hmfStrap', T0 + 0.42, { lo: 1 }); const p = hmlPt(v, G => G.N); puffs(p.x, p.y - 8, T0 + 0.46, 4, 11); } if (due('vi', T0 + 1.02)) play('hmfVisor', T0 + 1.02);
    if (due('go', T0 + 1.64)) {
      const R = v.hmlRollP = hmlRoll(v, a, T0 + 1.64); play('hmfBowl', T0 + 1.64, { d: R.B[0].L - T0 - 1.64 }); Fx.dust({ x: v.x + dir * 30, y: u.y, dir, n: 6, t0: T0 + 1.64 }); shake(T0 + 1.66, 2);
      // it, its two eyes drawn out behind it, and what's left of the smoke that was in it
      const at = s => { if (s <= E.L) return Object.assign(hmlRollAt(R, s), { an: (s - R.T0) * 900 }); if (!v.hmlG) return null; const z = clamp((s - E.L) / 0.64, 0, 1), H = hmlPt(v, G => ({ x: G.handL.x + 3, y: G.handL.y - 8 })); return { x: lerp(R.end.x, H.x, z), y: lerp(R.end.y, H.y, z) - 4 * 42 * z * (1 - z), an: (E.L - R.T0) * 900 - z * 900 }; };
      const on = () => !!(v.hmlP && v.hmlP.nh && !(u.hmLost && u.hmLost.k === 'helm' && V.F.t >= u.hmLost.at + 0.02) && V.F.act === a), pos = s => (on() ? at(s) : null);
      hmlProp(V, { t0: R.T0, t1: E.L + 0.66, y: () => 1e6, draw(q, s) {
        const p = pos(s); if (!p) return; const back = (d, f) => { let l = null; for (let z = 0; z <= d; z += 0.006) { const b = s - z < R.T0 ? null : at(s - z); if (!b) break; if (l && Math.hypot(b.x - l.x, b.y - l.y) < 2) continue; l = b; f(b, 1 - z / d); } };
        const W = []; back(0.3, (b, k) => { if (!W.length || Math.hypot(b.x - W[W.length - 1].x, b.y - W[W.length - 1].y) > 4) W.push({ x: b.x, y: b.y, k }); }); for (let i = W.length - 1; i > 1; i--) { const b = W[i]; krCloud(q, b.x, b.y + 1, 2 + 6 * b.k, smooth(clamp(0.95 - b.k * 1.5, 0, 1)), HMF_MID, (Math.round(b.x / 6) & 15) + 2, s); }
        hmlStamp(q, 'helm', p.x, p.y, p.an, dir); for (const o of [-1, 1]) back(0.16, (b, k) => { const w = k > 0.6 ? 2 : 1; q.fillStyle = HMF_HOT[k > 0.85 ? 0 : k > 0.45 ? 1 : 2]; q.fillRect(Math.round(b.x - 1), Math.round(b.y + 2.5 * o - 1), w + 1, w); });
      } });
    }
    a.blows.forEach((b, i) => { const h = tv(b); if (!h) return; if (live(i) && due('h' + i, b.L)) { const x = h.u.x - dir * 6, y = h.u.y - 27; play('hmfBell', b.L, { i }); Fx.kind('hmlClang', { x, y, r: 17 + 2 * i, an: [64, 110, 88][i % 3], t0: b.L, life: 0.32, seed: sd(i) }); Fx.star({ x, y, t0: b.L, size: 10 + i }); Fx.sparks({ x, y, dx: dir, dy: -0.7, n: 12, speed: 180, t0: b.L, tones: HMF_HOT }); puffs(x, y, b.L, 3, 10); light(x, y, 80, b.L, 0.4, 0.25); shake(b.L, 2.8 + 0.7 * i, 0.17, dir); } });
    if (a.done && !(u.hmLost && u.hmLost.k === 'helm')) { const L = a.lastL; if (due('ct', L + 0.64)) { const p = hmlPt(v, G => G.handL); play('hmfSnap', L + 0.64, { hi: 1 }); Fx.sparks({ x: p.x, y: p.y, dx: -dir, dy: -0.4, n: 7, speed: 110, t0: L + 0.64, tones: HMF_HOT }); } if (due('rr', L + 0.7)) play('hmfRollUp', L + 0.7); if (due('nd', L + 1.02)) { const p = hmlPt(v, G => G.N); play('hmfSnap', L + 1.02); puffs(p.x, p.y, L + 1.02, 3, 9); } }
  }
  if (id === 'hmailOrder') {
    const b = a.blows[0], C = () => hmlPt(v, G => G.coal); if (due('kn', T0 + 0.4)) { play('hmfKneel', T0 + 0.4); Fx.dust({ x: u.x - dir * 14, y: u.y, dir: -dir, n: 4, t0: T0 + 0.4 }); const p = hmlPt(v, G => G.tip); Fx.kind('hmlCrack', { x: p.x, y: u.y + 1, r: 11, t0: T0 + 0.4, life: 4, floor: true, seed: sd(2) }); shake(T0 + 0.4, 1.8); }
    if (due('in', T0 + 0.62)) { play('hmfBreath', T0 + 0.62); Fx.kind('hmlDraw', { P: () => C(), n: 13, R: 74, t0: T0 + 0.62, life: 0.78, seed: sd(1) }); const p = C(); light(p.x, p.y, 70, T0 + 0.8, 0.24, 0.9, [255, 130, 50]); }
    if (due('mn', T0 + 1.22)) play('hmfHeart', T0 + 1.22);
    if (due('bl', T0 + 1.7)) { play('hmfBlade', T0 + 1.7); const p = hmlAt(v, hmlRig(HML_POSES.hlStand).mid); light(p.x, p.y, 80, T0 + 1.74, 0.32, 0.6, [220, 205, 255]); }
    if (due('gl', T0 + 1.92)) { Fx.kind('hmlGlint', { P: () => hmlPt(v, G => G.tip), t0: T0 + 1.92, life: 0.3, r: 13 }); }
    if (b) {
      const L = b.L, h = tv(b); if (due('lf', L - 0.32)) play('hmfSwing', L - 0.3, { lo: 1 }); if (due('sw', L - 0.17)) { sweep(L - 0.17, L + 0.1, 14, { hold: 0.26, T: HMF_PALE }); play('hmfSwing', L - 0.12, { big: 1, hi: 1 }); }
      if (h && live(0) && due('h0', L)) { const x = h.u.x, y = h.u.y - 30; play('hmfCut', L); Fx.kind('hmlCut', { x, y, an: dir > 0 ? 52 : 128, L: 190, t0: L, life: 0.62, seed: sd(1) }); Fx.star({ x, y, t0: L, size: 14 }); Fx.sparks({ x, y, dx: dir, dy: 0.4, n: 16, speed: 230, t0: L, tones: HMF_PALE }); puffs(x, y + 8, L + 0.16, 5, 15, { T: HMF_LIT }); light(x, y, 170, L, 0.6, 0.45, [225, 210, 255]); shake(L, 5.5, 0.3, dir); }
      if (a.done && due('sa', a.lastL + 1.08)) play('hmfSnap', a.lastL + 1.08, { hi: 1, soft: 1 });
      if (a.done && due('ls', a.lastL + 1.5)) { const T = a.lastL + 1.5, p = C(); play('hmfLoose', T); puffs(p.x, p.y + 6, T + 0.06, 6, 13, { T: HMF_LIT, wide: 3.2, life: 0.8 }); }
    }
  }
  if (id === 'hmailFetch') { if (due('rc', T0 + 0.3)) play('hmfReach', T0 + 0.34, { soft: 1 }); if (due('gb', T0 + 0.82)) { play('hmfSnap', T0 + 0.82, { hi: 1, soft: 1 }); const z = v.hmlLie; if (z) puffs(z.x, z.y - 6, T0 + 0.82, 3, 8); } if (due('rl', T0 + 0.86)) play('hmfReel', T0 + 0.86); }
};

// ---------------------------------------------------------------- the smoke between two of them
// Out of the heap it comes with the helm on the front of it and the breastplate behind, goes over to whoever is left, and goes round and
// round them until it's put on, or put out. V.hmlGhost: { to, t0, from, at, end, how }
function hmlGhostAt(V, S, t) {
  const s = t - S.t0, v = V.of(S.to), z = hmlFit(V, S.to), T = v ? { x: v.x, y: (z ? z.h.y : v.y - 50) - 30 } : S.from, U = { x: S.from.x, y: S.from.y - 64 }; if (s < 0.6) { const k = smooth(s / 0.6); return { x: S.from.x + 7 * Math.sin(k * 5), y: lerp(S.from.y, U.y, k) }; }
  const k = smooth(clamp((s - 0.6) / 1.0, 0, 1)), q = (s - 0.6) * 2.1, r = 8 + 14 * k; return { x: lerp(U.x, T.x, k) + r * Math.sin(q), y: lerp(U.y, T.y, k) - 22 * Math.sin(Math.PI * k) + r * 0.36 * Math.cos(q) };
}
// (worked out from the clock, so its tail is where its head was)
function hmlGhostNow(V, S, t) {
  if (S.end == null || t < S.end) return hmlGhostAt(V, S, t); const en = clamp((t - S.end) / 0.5, 0, 1), A = S.at;
  if (S.how === 'wear') { const z = hmlFit(V, S.to), k = smooth(en); return z ? { x: lerp(A.x, z.h.x, k), y: lerp(A.y, z.h.y, k) } : A; } return { x: A.x - 10 * en, y: A.y - 24 * en };
}
FX_KINDS.hmlGhost = (q, e, u, dt, t) => {
  const V = View, S = e.S, en = S.end == null ? 0 : clamp((t - S.end) / 0.5, 0, 1); if (en >= 1) return; const out = S.how && S.how !== 'wear', p = hmlGhostNow(V, S, t), grow = smooth(clamp((t - S.t0) / 0.4, 0, 1)) * (out ? 1 : 1 - en); if (S.end == null) S.at = p;
  for (let i = 9; i >= 0; i--) { const s = t - i * 0.075; if (s < S.t0) continue; const z = hmlGhostNow(V, S, s), k = 1 - i / 10, r = (4 + 10.5 * k) * grow; if (r > 2) krCloud(q, z.x + Math.sin(i * 1.7 + t * 3) * 2.5, z.y + 5 + i * 0.8, r, out ? en : 0, S.how === 'water' ? HMF_STEAM : HMF_MID, (i & 7) + 3, t); }
  if (out) return; const c = hmlGhostNow(V, S, Math.max(S.t0, t - 0.36)), b = hmlGhostNow(V, S, Math.max(S.t0, t - 0.1)), d = p.x - b.x; S.f = S.f || V.dirOf(S.to); if (Math.abs(d) > 2.5) S.f = Math.sign(d);
  const g = v => v ? { h: hmlPt(v, G => G.helm), c: hmlPt(v, G => G.chest.at) } : { h: p, c }; if (!S.lay) S.lay = g(S.v); const k = smooth(clamp((t - S.t0) / 0.5, 0, 1)), kc = smooth(clamp((t - S.t0 - 0.12) / 0.6, 0, 1)), al = S.how ? 1 - en : 1;          // (both from where they lay in the heap)
  if (S.how !== 'wear' || en < 0.6) { hmlStamp(q, 'chest', lerp(S.lay.c.x, c.x, kc), lerp(S.lay.c.y, c.y + 13, kc), 14 * Math.sin(t * 2.6) * kc, S.f, al, 1 - 0.2 * kc); hmlStamp(q, 'helmE', lerp(S.lay.h.x, p.x, k), lerp(S.lay.h.y, p.y, k), (8 + 9 * Math.sin(t * 3.1)) * k, S.f, al); }
};
function hmlUp(V, x, y, T, dir) { for (let i = 0; i < 15; i++) { const H = j => hash2(i, j, 5), k = i / 14; Fx.kind('hmlPuff', { x: x + (H(1) - 0.5) * 18, y: y - 6, dx: -dir * (40 + 70 * k) + 20 * (H(2) - 0.5), dy: -62 - 66 * k, r: 13 - 5 * k, t0: T + 0.07 * i, life: 1.25 + 0.5 * H(3), seed: i + 3, T: i % 3 ? HMF_SMK : HMF_LIT }); } }

// ---------------------------------------------------------------- what happens outside its own moves
{
  const on0 = View.on;
  View.on = function (e) {
    const r = on0.call(this, e), u = e.unit, T = e.t, v = u && this.of(u); if (!v || !String(e.type).startsWith('hmail')) return r; const d = this.dirOf(u);
    const burst = (x, y, n, R, tones) => { for (let i = 0; i < n; i++) Fx.kind('hmlPuff', { x, y, dx: R * 1.7 * Math.cos(i / n * TAU), dy: R * 1.1 * Math.sin(i / n * TAU) - 8, r: R * 0.6, t0: T, life: 0.8, seed: i + 7, T: tones }); };
    if (e.type === 'hmailSmoke') {
      const w = this.of(e.from), f = w ? Math.max(T, (w.fallShownT || w.fallT || T) + 1.5) : T, S = { to: u, from: w ? { x: w.u.x - 2, y: w.u.y - 16 } : { x: v.x, y: v.y - 60 }, t0: f, at: null, v: w && !e.again ? w : null }; if (e.again && this.hmlGhost && this.hmlGhost.at) S.from = { x: this.hmlGhost.at.x, y: this.hmlGhost.at.y }; if (w) w.hmlTook = f;
      if (this.hmlGhost && this.hmlGhost.end == null) { this.hmlGhost.end = -9; } this.hmlGhost = S; Fx.kind('hmlGhost', { S, t0: f, life: 1e6 }); Sfx.play('hmfGhost', Math.max(0, f - this.F.t)); this.num(u, null, 0, 'SMOKE COMING', 'weak', f + 1.2);
    }
    if (e.type === 'hmailOut' && this.hmlGhost && this.hmlGhost.end == null) {
      const S = this.hmlGhost, p = S.at || S.from; S.at = p; S.end = T; S.how = e.how; if (e.how !== 'gone') { Sfx.play(e.how === 'water' ? 'hmfDouse' : 'hmfBlown', 0); burst(p.x, p.y, 8, 17, e.how === 'water' ? HMF_STEAM : HMF_LIT); Fx.star({ x: p.x, y: p.y, t0: T, size: 9 }); this.num(u, null, 0, 'SMOKE OUT', 'weak', T + 0.05); }
      // what it was carrying comes down
      for (const [k, o] of [['helm', -1], ['chest', 1]]) hmlProp(this, { t0: T, t1: T + 2.4, y: () => u.y + 4, draw(q, t) { const s = t - T, z = clamp(s / 0.5, 0, 1), x = p.x + o * 22 * z, y = lerp(p.y, u.y - 6, z * z); hmlStamp(q, k, x, y, o * 300 * z, View.dirOf(u), 1 - clamp((s - 1.7) / 0.6, 0, 1), k === 'helm' ? 1 : 0.8); } }); Sfx.play('hmfSnap', 0.5);
    }
    if (e.type === 'hmailWear') { const S = this.hmlGhost; if (S && S.end == null) { S.at = S.at || S.from; S.end = T; S.how = 'wear'; } v.hmlWorn = null; const at = T + 0.3; v.hmlWear = at; Sfx.play('hmfWear', 0.3); this.num(u, null, 0, 'ARMORED', 'weak', at + 0.2); }
    if (e.type === 'hmailPiece' && v.hmlWorn) { const W = v.hmlWorn, k = e.left > 0 ? 'helm' : 'chest', at = e.how === 'block' ? T + 0.15 : T; if (W.off[k] == null) W.off[k] = at; const P = W[k] || { x: v.x, y: v.y - 40 }; Sfx.play('hmfKnock', at - T, { k }); Fx.star({ x: P.x, y: P.y, t0: at, size: 9 }); Fx.sparks({ x: P.x, y: P.y, dx: -d, dy: -1, n: 12, speed: 170, t0: at, tones: HMF_HOT }); burst(P.x, P.y, 4, 10, HMF_LIT); this.num(u, null, 0, 'PIECE OFF', 'weak', at + 0.1); }
    if (e.type === 'hmailBack') { const P = v.hmlPiece; if (P) P.t1 = T; v.hmlPiece = null; v.hmlLie = null; v.hmlRollP = null; const G = v.hmlG; if (G) { const p = hmlAt(v, e.k === 'arm' ? G.J : e.k === 'leg' ? G.A.up : G.N); Sfx.play('hmfSnap', 0); Fx.star({ x: p.x, y: p.y, t0: T, size: 7 }); Fx.sparks({ x: p.x, y: p.y, dx: 0, dy: -1, n: 10, speed: 140, t0: T, tones: HMF_HOT }); burst(p.x, p.y, 4, 9); } }
    return r;
  };
  const up0 = View.update;
  View.update = function (t) {
    const r = up0.call(this, t); if (!this.F) return r;
    for (const u of this.F.units) {
      const v = this.of(u); if (!v) continue;
      if (v.hmlWear && t >= v.hmlWear) { v.hmlWear = 0; hmlDress(this, u); const z = hmlFit(this, u); if (z) { for (let i = 0; i < 6; i++) Fx.kind('hmlPuff', { x: z.c.x, y: z.c.y, dx: 26 * Math.cos(i * 1.05), dy: 18 * Math.sin(i * 1.05) - 8, r: 10, t0: t, life: 0.7, seed: i + 2 }); Fx.sparks({ x: z.h.x, y: z.h.y, dx: 0, dy: -1, n: 10, speed: 130, t0: t + 0.1, tones: HMF_HOT }); } this.shake = { t0: t + 0.1, amp: 2.4, dir: 0, len: 0.18 }; }
      if (u.kind === 'whelp' && v.hmlWorn && u.down) for (const k of ['helm', 'chest']) if (v.hmlWorn.off[k] == null) v.hmlWorn.off[k] = t + (k === 'helm' ? 0.1 : 0.3);
      if (u.kind !== 'hollowmail' || !v.hmlG) continue;
      const L = u.hmLost; if (L && !v.hmlPiece && t >= L.at + 0.02 && !u.down) hmlFly(this, v, L.k, t);
      if (v.hmlLand && t >= v.hmlLand) { v.hmlLand = 0; const z = v.hmlLie; if (z) { Sfx.play('hmfDropped', 0); Fx.dust({ x: z.x, y: z.y, dir: 1, n: 3, t0: t }); Fx.dust({ x: z.x, y: z.y, dir: -1, n: 3, t0: t }); Fx.sparks({ x: z.x, y: z.y - 2, dx: 0, dy: -1, n: 6, speed: 90, t0: t, tones: HMF_HOT }); } }
      // every step: a clank, a little dust, and what the smoke leaves there
      const p = v.hmlP, G = v.hmlG, H = v.hmlFt || (v.hmlFt = { A: 0, B: 0 }); if (!u.down && p.go > 0.4) for (const k of ['A', 'B']) { const h = k === 'A' ? p.Ay : p.By; if (H[k] > 3 && h <= 1) { H[k] = 0; const f = hmlAt(v, G[k].at); Sfx.play('hmfStep', 0, { i: k === 'A' ? 0 : 1 }); Fx.dust({ x: f.x, y: f.y, dir: this.dirOf(u), n: 2, t0: t }); Fx.kind('hmlPuff', { x: f.x, y: f.y - 14, dx: -this.dirOf(u) * 9, dy: -9, r: 5.5, t0: t, life: 0.5, seed: Math.floor(t * 9) & 31 }); } H[k] = Math.max(H[k], h); } else H.A = H.B = 0;
      // the helm, when it's drifted and is put back; the visor dropping
      const C = (t + u.id * 2.3) % 6.4, idle = !(this.F.act && this.F.act.actor === u) && !u.down && !(L && L.k === 'helm'); if (idle && v.hmlC < 3.62 && C >= 3.62) Sfx.play('hmfSnap', 0, { hi: 1, soft: 1 }); v.hmlC = C; const ai = idle && v.hmlAim && v.hmlAim.k > 0.5; if (ai && !v.hmlVz) Sfx.play('hmfVisor', 0); v.hmlVz = ai;
    }
    return r;
  };
  // in a heap, the helm and the breastplate go with the smoke, if it has somebody to take them to
  const st0 = ART.hmail.state; ART.hmail.state = function (v, p, t, a) { st0.call(this, v, p, t, a); if (v.hmlTook != null && t >= v.hmlTook) { p.nh = 1; p.nc = 1; } };
}

// ---------------------------------------------------------------- its entrance and its fall
// Scrap on the ground. Smoke comes down the hill, finds it, and picks it up a piece at a time, the feet first. One of them is on the
// wrong way round. It looks down at that, and puts it right.
ARRIVE.hollowmail = {
  len: 3.5, keys: [[0, 'hlScrap', 0], [0.75, 'hlScrap', 0], [1.95, 'hlBuilt', 1.2, 'lin'], [2.1, 'hlBuilt', 0], [2.35, 'hlSees', 0.22], [2.6, 'hlSees', 0], [2.85, 'hlRight', 0.22], [3.02, 'hlStampd', 0.12, 'in'], [3.45, 'idle', 0.35]],
  at(v, s) { return { dx: 0, dy: 0, alpha: smooth(clamp(s / 0.25, 0, 1)) }; },
  cues: [
    [0.0, (V, v, t) => { Sfx.play('hmfSmoke'); const d = -V.dirOf(v.u); for (let i = 0; i < 26; i++) { const H = j => hash2(i, j, 8), k = i / 25; Fx.kind('hmlPuff', { x: v.u.x + d * (120 - 20 * H(1)), y: v.u.y - 54 + 30 * H(2), dx: -d * (112 + 16 * H(3)), dy: 34 - 22 * H(4), r: 9 + 8 * H(5), t0: t + 0.75 * k, life: 1.05, seed: i + 2, T: HMF_MID }); } }],
    ...[0.86, 1.02, 1.16, 1.3, 1.46, 1.6, 1.82].map((s, i) => [s, () => Sfx.play('hmfSnap', 0, { hi: i & 1, soft: 1, i })]),
    [1.9, (V, v, t) => { const p = hmlPt(v, G => G.N); for (let i = 0; i < 5; i++) Fx.kind('hmlPuff', { x: p.x, y: p.y, dx: (i - 2) * 11, dy: -20 - 5 * i, r: 9, t0: t, life: 0.8, seed: i + 4 }); Fx.sparks({ x: p.x, y: p.y, dx: 0, dy: -1, n: 9, speed: 120, t0: t, tones: HMF_HOT }); }],
    [2.28, () => Sfx.play('hmfVisor')], [2.7, () => Sfx.play('hmfStrap', 0, { lo: 1 })], [3.02, (V, v, t) => { Sfx.play('hmfStep', 0, { big: 1 }); Fx.dust({ x: v.u.x + V.dirOf(v.u) * 10, y: v.u.y, dir: V.dirOf(v.u), n: 5, t0: t }); V.shake = { t0: t, amp: 1.8, dir: 0, len: 0.14 }; }]],
};
// It comes to pieces, the helm last. Then the smoke goes looking for somebody, or, with nobody left, up the hill.
FALL.hollowmail = {
  len: 2.7, lie: 0.2, keys: [[0, 'hlStruck', 0.1, 'out'], [0.28, 'hlStruck', 0], [0.55, 'hlSway', 0.24], [0.64, 'hlSway', 0], [1.4, 'hlHeap', 0.76, 'lin'], [2.1, 'hlHeapD', 0.4], [2.7, 'hlHeapD', 0]],
  cues: [[0.0, (V, v, t) => { const p = hmlPt(v, G => G.coal); Sfx.play('hmfLoose', 0); for (let i = 0; i < 6; i++) Fx.kind('hmlPuff', { x: p.x, y: p.y, dx: 30 * Math.cos(i * 1.05), dy: 22 * Math.sin(i * 1.05) - 10, r: 11, t0: t, life: 0.8, seed: i + 3, T: HMF_LIT }); }],
    ...[[0.85, 0], [0.94, 1], [1.08, 2], [1.18, 1]].map(([s, i]) => [s, (V, v, t) => { Sfx.play('hmfDropped', 0, { i }); Fx.dust({ x: v.u.x + (i - 1) * 18, y: v.u.y, dir: i - 1 || 1, n: 4, t0: t }); V.shake = { t0: t, amp: 1.5 + 0.5 * i, dir: 0, len: 0.12 }; }]),
    [1.39, (V, v, t) => { Sfx.play('hmfBell', 0, { i: 0, soft: 1 }); if (!(V.F.hmSmoke && V.F.hmSmoke.from === v.u)) { const hm = V.F.units.some(o => o !== v.u && o.side === v.u.side && !o.down); if (!hm || v.hmlTook == null) hmlUp(V, v.u.x, v.u.y, t + 0.1, V.dirOf(v.u)); Sfx.play('hmfSmoke', 0.1); } }], [1.9, () => Sfx.play('hmfSnap', 0, { soft: 1, hi: 1 })]],
};
{
  const P = ART.hmail.poses, O = (o, f) => Object.assign({}, f, o), I = P.idle;
  P.hlScrap = O({ fa: 1, fr: 1, sm: 0, co: 0, vi: 0, fb: -1 }, I); P.hlBuilt = O({ fa: 0, fr: 1, sm: 1, co: 0.6, fb: -1, by: 4, vi: 0.2, ha: 4 }, I); P.hlSees = O({ tor: 16, hx: 5, ha: 52, vi: 0.8, rHx: 34, lHx: 18, lHy: 12 }, P.hlBuilt); P.hlRight = O({ fb: 1, Ay: 9, Ar: -10, ha: 46 }, P.hlSees); P.hlStampd = O({ Ay: 0, Ar: 0, by: -3, hy: 3, ha: 26, tor: 6 }, P.hlRight);
}

// ---------------------------------------------------------------- sounds: iron on iron, iron on rock, and something breathing in it
Object.assign(SOUNDS, {
  hmfStep(S, t, o = {}) { const k = o.i ? 0.9 : 1, g = o.big ? 1.6 : 1; S.thump(t, { f0: 140 * k, f1: 48, dur: 0.1, gain: 0.26 * g }); S.burst(t, { dur: 0.025, f: 1500 * k, q: 1.6, gain: 0.13 * g }); for (const f of [640, 1130]) S.tone(t + 0.004, 0.12, { type: 'triangle', f0: f * k, f1: f * k * 0.97, gain: 0.032 * g, attack: 0.001 }); },
  hmfStrap(S, t, o = {}) { const k = o.lo ? 0.75 : 1; for (let i = 0; i < 3; i++) S.burst(t + i * 0.05, { dur: 0.02, f: (1500 - 260 * i) * k, q: 2.6, gain: 0.14 }); S.tone(t + 0.1, 0.22, { type: 'triangle', f0: 520 * k, f1: 470 * k, gain: 0.07, attack: 0.002 }); S.noise(t + 0.08, 0.36, { filter: 'lowpass', f0: 800, f1: 260, gain: 0.12, attack: 0.04 }); },
  hmfDrag(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 260, f1: 760, q: 1.4, gain: 0.13, attack: 0.3 }); for (let i = 0; i < 4; i++) S.tone(t + i * 0.13, 0.07, { type: 'triangle', f0: 700 + 90 * i, f1: 690 + 90 * i, gain: 0.022, attack: 0.002 }); },
  hmfReach(S, t, o = {}) { const g = o.soft ? 0.5 : 1; S.noise(t, 0.36, { filter: 'bandpass', f0: 220, f1: 1100, q: 0.9, gain: 0.26 * g, attack: 0.2 }); S.tone(t, 0.36, { type: 'sawtooth', f0: 58, f1: 96, gain: 0.07 * g, attack: 0.14 }); },
  hmfSwing(S, t, o = {}) { const k = o.hi ? 1.5 : o.lo ? 0.7 : 1; S.swish(t, { dur: o.big ? 0.28 : 0.16, f0: 280 * k, fp: 1700 * k, f1: 420 * k, q: 1.1, gain: o.big ? 0.3 : 0.17, peak: 0.7 }); if (o.big) S.tone(t + 0.05, 0.22, { type: 'triangle', f0: 1200 * k, f1: 2100 * k, gain: 0.025, attack: 0.08 }); },
  hmfGong(S, t) { S.thump(t, { f0: 190, f1: 30, dur: 0.4, gain: 0.62 }); S.burst(t, { dur: 0.04, f: 1900, q: 0.7, gain: 0.36 }); for (const [f, g, d] of [[262, 0.12, 0.9], [417, 0.08, 0.7], [693, 0.06, 0.5], [1180, 0.05, 0.34]]) S.tone(t, d, { type: 'triangle', f0: f, f1: f * 0.988, gain: g, attack: 0.002 }); S.debris(t + 0.05, 9, 0.4, 600, 2000, 0.05); },
  hmfReel(S, t) { S.noise(t, 0.5, { filter: 'bandpass', f0: 900, f1: 280, q: 1, gain: 0.16, attack: 0.1 }); for (let i = 0; i < 6; i++) S.burst(t + 0.03 + i * 0.06, { dur: 0.02, f: 900 + 120 * i, q: 2.4, gain: 0.07 }); },
  hmfSnap(S, t, o = {}) { const k = (o.hi ? 1.35 : 1) * (1 + 0.04 * (o.i || 0)), g = o.soft ? 0.5 : 1; S.burst(t, { dur: 0.03, f: 1400 * k, q: 1.2, gain: 0.28 * g }); S.thump(t, { f0: 210 * k, f1: 80, dur: 0.1, gain: 0.3 * g }); for (const f of [560, 990, 1570]) S.tone(t, 0.18, { type: 'triangle', f0: f * k, f1: f * k * 0.98, gain: 0.04 * g, attack: 0.001 }); },
  hmfKick(S, t, o = {}) { const k = 1 + 0.1 * (o.i || 0); S.thump(t, { f0: 220 * k, f1: 56, dur: 0.18, gain: 0.48 }); S.burst(t, { dur: 0.03, f: 1300 * k, q: 0.9, gain: 0.3 }); for (const f of [480, 870]) S.tone(t, 0.18, { type: 'triangle', f0: f * k, f1: f * k * 0.97, gain: 0.06, attack: 0.001 }); },
  hmfRise(S, t) { S.noise(t, 0.66, { filter: 'lowpass', f0: 260, f1: 1500, gain: 0.26, attack: 0.5 }); S.tone(t, 0.6, { type: 'sawtooth', f0: 52, f1: 120, gain: 0.08, attack: 0.3 }); for (let i = 0; i < 7; i++) S.burst(t + i * 0.07, { dur: 0.02, f: 1100 + 140 * i, q: 2.6, gain: 0.05 }); },
  hmfCrash(S, t) { S.thump(t, { f0: 170, f1: 24, dur: 0.55, gain: 0.72 }); S.burst(t, { dur: 0.06, f: 900, q: 0.5, gain: 0.42 }); for (let i = 0; i < 7; i++) { const s = t + [0, 0.02, 0.05, 0.09, 0.14, 0.22, 0.31][i]; S.burst(s, { dur: 0.025, f: 1200 + 260 * (i * 5 % 7), q: 1.4, gain: 0.18 - 0.02 * i }); S.tone(s, 0.2, { type: 'triangle', f0: 420 + 130 * (i * 3 % 7), f1: 410 + 126 * (i * 3 % 7), gain: 0.04, attack: 0.001 }); } S.noise(t + 0.02, 0.6, { filter: 'lowpass', f0: 1500, f1: 200, gain: 0.26, attack: 0.01 }); },
  hmfVisor(S, t) { S.noise(t, 0.07, { filter: 'bandpass', f0: 1600, f1: 2200, q: 3, gain: 0.08, attack: 0.01 }); S.burst(t + 0.07, { dur: 0.02, f: 1900, q: 1.8, gain: 0.2 }); S.tone(t + 0.07, 0.12, { type: 'triangle', f0: 1240, f1: 1210, gain: 0.04, attack: 0.001 }); },
  hmfBowl(S, t, o = {}) { const d = o.d || 0.4; S.swish(t - 0.02, { dur: 0.16, f0: 240, fp: 900, f1: 400, q: 1.1, gain: 0.2, peak: 0.5 }); S.noise(t + 0.08, d - 0.06, { filter: 'bandpass', f0: 420, f1: 640, q: 1.2, gain: 0.2, attack: 0.04 }); for (let i = 0; i < 6; i++) S.ring(t + 0.1 + (d - 0.12) * i / 6, { f: 620 + 60 * (i % 2), dur: 0.06, gain: 0.07 }); },
  hmfBell(S, t, o = {}) { const k = [1, 1.122, 1.26][o.i || 0], g = o.soft ? 0.4 : 1; S.thump(t, { f0: 230, f1: 60, dur: 0.18, gain: 0.46 * g }); S.burst(t, { dur: 0.025, f: 2100, q: 1, gain: 0.26 * g }); for (const [f, w, d] of [[392, 0.12, 0.8], [787, 0.07, 0.6], [1175, 0.06, 0.45], [2010, 0.035, 0.3]]) S.tone(t, d, { type: 'triangle', f0: f * k, f1: f * k * 0.994, gain: w * g, attack: 0.001 }); },
  hmfRollUp(S, t) { for (let i = 0; i < 6; i++) { S.burst(t + i * 0.05, { dur: 0.018, f: 1000 + 90 * i, q: 2.4, gain: 0.1 }); S.tone(t + i * 0.05, 0.05, { type: 'triangle', f0: 620 + 40 * i, f1: 610 + 40 * i, gain: 0.03, attack: 0.001 }); } },
  hmfKneel(S, t) { S.thump(t, { f0: 150, f1: 38, dur: 0.26, gain: 0.42 }); S.burst(t, { dur: 0.03, f: 1200, q: 1.2, gain: 0.2 }); S.tone(t + 0.01, 0.9, { type: 'triangle', f0: 196, f1: 194, gain: 0.08, attack: 0.003 }); S.tone(t + 0.01, 0.6, { type: 'triangle', f0: 587, f1: 583, gain: 0.03, attack: 0.003 }); },
  hmfBreath(S, t) { S.noise(t, 0.8, { filter: 'bandpass', f0: 380, f1: 1300, q: 1.1, gain: 0.16, attack: 0.6 }); S.tone(t, 0.8, { type: 'triangle', f0: 98, f1: 147, gain: 0.07, attack: 0.5 }); },
  hmfHeart(S, t) { for (const s of [0, 0.15]) S.thump(t + s, { f0: 84, f1: 40, dur: 0.16, gain: s ? 0.34 : 0.46 }); for (const f of [147, 220, 294]) S.tone(t, 0.9, { type: 'triangle', f0: f, f1: f, gain: 0.03, attack: 0.25 }); },
  hmfBlade(S, t) { for (let i = 0; i < 5; i++) S.tone(t + i * 0.045, 0.5 - i * 0.05, { type: 'triangle', f0: [587, 880, 1175, 1760, 2349][i], f1: [587, 880, 1175, 1760, 2349][i], gain: 0.035, attack: 0.02 }); S.noise(t, 0.4, { filter: 'highpass', f0: 4200, f1: 7200, gain: 0.05, attack: 0.16 }); },
  hmfCut(S, t) { S.burst(t, { dur: 0.03, f: 3200, q: 0.8, gain: 0.36 }); S.swish(t, { dur: 0.16, f0: 3600, fp: 2400, f1: 700, q: 1, gain: 0.26, peak: 0.1 }); S.thump(t + 0.01, { f0: 160, f1: 30, dur: 0.4, gain: 0.56 }); for (const [f, g] of [[1175, 0.07], [1760, 0.05], [2637, 0.035]]) S.tone(t, 0.9, { type: 'triangle', f0: f, f1: f * 0.998, gain: g, attack: 0.001 }); S.noise(t + 0.16, 0.5, { filter: 'lowpass', f0: 900, f1: 200, gain: 0.14, attack: 0.04 }); },
  hmfLoose(S, t) { S.noise(t, 0.6, { filter: 'lowpass', f0: 900, f1: 220, gain: 0.2, attack: 0.03 }); for (let i = 0; i < 6; i++) { const s = t + 0.02 + i * 0.045; S.burst(s, { dur: 0.02, f: 900 + 230 * (i * 3 % 5), q: 2, gain: 0.12 }); S.tone(s, 0.1, { type: 'triangle', f0: 480 + 120 * (i * 2 % 5), f1: 470 + 118 * (i * 2 % 5), gain: 0.03, attack: 0.001 }); } },
  hmfKnock(S, t) { S.burst(t, { dur: 0.03, f: 2300, q: 0.9, gain: 0.3 }); for (const f of [930, 1480, 2210]) S.tone(t, 0.34, { type: 'triangle', f0: f, f1: f * 0.99, gain: 0.05, attack: 0.001 }); for (let i = 0; i < 4; i++) S.swish(t + 0.06 + i * 0.11, { dur: 0.1, f0: 500, fp: 1300, f1: 500, q: 1.6, gain: 0.07, peak: 0.5 }); },
  hmfDropped(S, t, o = {}) { const k = 1 + 0.12 * ((o.i || 0) - 1); S.thump(t, { f0: 170 * k, f1: 50, dur: 0.14, gain: 0.34 }); for (const s of [0, 0.11, 0.18]) { S.burst(t + s, { dur: 0.02, f: 1300 * k, q: 1.6, gain: 0.2 - s * 0.8 }); S.tone(t + s, 0.14, { type: 'triangle', f0: 640 * k, f1: 620 * k, gain: 0.05 - s * 0.2, attack: 0.001 }); } },
  hmfGhost(S, t) { S.noise(t, 1.7, { filter: 'bandpass', f0: 300, f1: 760, q: 1.4, gain: 0.16, attack: 0.5 }); for (const [f, g] of [[110, 0.07], [165, 0.035]]) S.tone(t, 1.6, { type: 'sawtooth', f0: f, f1: f * 1.12, gain: g * 0.6, attack: 0.5 }); },
  hmfWear(S, t) { for (const s of [0, 0.13]) { S.thump(t + s, { f0: 200, f1: 70, dur: 0.14, gain: 0.36 }); S.burst(t + s, { dur: 0.03, f: 1500 - 900 * s, q: 1.2, gain: 0.26 }); for (const f of [520, 910]) S.tone(t + s, 0.26, { type: 'triangle', f0: f * (1 + s), f1: f * (1 + s) * 0.98, gain: 0.05, attack: 0.001 }); } S.noise(t, 0.5, { filter: 'lowpass', f0: 700, f1: 200, gain: 0.16, attack: 0.02 }); },
  hmfDouse(S, t) { S.noise(t, 0.8, { filter: 'highpass', f0: 2600, f1: 6200, gain: 0.2, attack: 0.02 }); S.noise(t, 0.4, { filter: 'lowpass', f0: 1200, f1: 260, gain: 0.2, attack: 0.02 }); },
  hmfBlown(S, t) { S.swish(t, { dur: 0.4, f0: 500, fp: 1500, f1: 240, q: 0.8, gain: 0.3, peak: 0.2 }); S.thump(t, { f0: 150, f1: 50, dur: 0.2, gain: 0.3 }); },
  hmfSmoke(S, t) { S.noise(t, 1.7, { filter: 'lowpass', f0: 240, f1: 720, gain: 0.13, attack: 0.7 }); },
});
