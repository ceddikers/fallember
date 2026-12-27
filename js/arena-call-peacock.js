'use strict';
// THE BLACK PEACOCK, CALLED (docs/plan/86-arena.md 7.1, Celestia's). A black feather comes down past her, the dark runs out over the floor from where it touches, and the bird's tail goes up behind the party right across the sky. Its eyes blink her five notes, each one you ring back opens a ring of them, and they fire in the rhythm she rang. Then the tail folds up, the big eye in the middle opens, and what it does to them turns into an eye as big as half the stage. Its lids shut, and it's over.
// The move is in js/arena-calls.js, what plays it in js/arena-call-kit.js, the painted parts in js/fields-arena-called.js, and the bird's body, the eyes, the beams and the sounds are its own (js/foes/ar-peacock*.js).
//
// A: when the last answer comes. Everything after it is counted from there, everything before the call from where the call begins (O.c), so more time to read moves all of it along.
const CPA = { feather: 0.62, land: 1.5, open: 1.4, step: 0.069, turn: 0.42, rise: 1.72, look: 2.2, fold: 2.75, fstep: 0.05, eye: 2.86, big: 4.02, suck: 5.1, last: 5.25, lids: 6.06, shut: 6.2, ope: 6.42, back: 7.12, bye: 7.1 };
const CPA_RINGS = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 20]], cpaRing = e => CPA_RINGS.findIndex(r => e.k >= r[0] && e.k <= r[1]);
const cpaMem = S => S.mem, cpaA = S => S.L[4], cpaVol = (S, i) => S.L[5 + i], cpaBig = (S, i) => S.L[10 + i], cpaEnd = S => S.L[13];
// what one answer was worth: 1 right, 0 not (yet)
const cpaGot = (S, i) => { const b = S.a.blows[i], g = b && b.grade; return g ? (g === 'clean' || g === 'good' ? 1 : 0) : S.mem.rang[i] === 1 ? 1 : 0; };
// ---------------------------------------------------------------- the tail
// each of its ten parts turns round the root of it: from lying down on our left up to its place, and at the end into one blade straight up behind the big eye
const cpaTh = (() => { const T = Array.from({ length: 10 }, () => []); for (const e of CPK.L.concat(CPK.X)) T[e.p].push(e.th); return T.map(L => L.reduce((p, q) => p + q, 0) / Math.max(1, L.length)); })();
function cpaPart(S, T, p) {
  const o = S.mem.o, A = cpaA(S), u = clamp((T - o - CPA.open - p * CPA.step) / CPA.turn, 0, 1), e = AR_EASE.over(u); if (u <= 0) return null; const j = Math.abs(p - 4.5) - 0.5, f = smooth(clamp((T - A - CPA.fold - (4 - j) * CPA.fstep) / 0.52, 0, 1)), a = lerp(-88 - cpaTh[p], 0, e) - cpaTh[p] * 0.965 * f;
  return { a, sy: lerp(0.5, 1, e) * lerp(1, 0.9, f), sx: lerp(0.34, 1, clamp(e, 0, 1)) * lerp(1, 0.3, f), th: cpaTh[p], still: u >= 1 && f <= 0, f };
}
const cpaTurned = (g, m) => { const [X, Y] = CPK.C; g.translate(X, Y); g.rotate((m.a + m.th) * D2R); g.scale(m.sx, m.sy); g.rotate(-m.th * D2R); g.translate(-X, -Y); };
const CPA_ORD = [5, 4, 6, 3, 7, 2, 8, 1, 9, 0];
let CPA_WHOLE = null; function cpaWhole(P) { if (CPA_WHOLE && CPA_WHOLE.P === P) return CPA_WHOLE.c; const c = document.createElement('canvas'); c.width = AW + 16; c.height = 260; const g = c.getContext('2d'); g.translate(8, 8); for (let r = 2; r >= 0; r--) for (const p of CPA_ORD) { const s = P.fan[p][r]; if (s) g.drawImage(s.c, s.x, s.y); } g.drawImage(P.root.c, P.root.x, P.root.y); CPA_WHOLE = { P, c }; return c; }
function cpaFan(g, T, S, P) {
  const L = Array.from({ length: 10 }, (_, p) => cpaPart(S, T, p)); if (L.every(m => m && m.still)) { g.drawImage(cpaWhole(P), -8, -8); return true; }
  if (!L.some(Boolean)) return false; const far = L.some(m => m && m.f > 0); for (let r = 2; r >= 0; r--) for (const p of far ? CPA_ORD.slice().reverse() : CPA_ORD) { const m = L[p], s = P.fan[p][r]; if (!m || !s) continue; g.save(); cpaTurned(g, m); g.drawImage(s.c, s.x, s.y); g.restore(); } g.drawImage(P.root.c, P.root.x, P.root.y); return true;
}
// where an eye of it is by now
function cpaEyeAt(S, T, e) { const m = cpaPart(S, T, e.p); if (!m) return null; if (m.still) return { x: e.x, y: e.y, w: e.w, a: e.th * D2R * 0.5 }; const b = m.th * D2R, X = e.x - CPK.C[0], Y = e.y - CPK.C[1], al = X * Math.sin(b) - Y * Math.cos(b), ac = X * Math.cos(b) + Y * Math.sin(b), d = b + m.a * D2R; return { x: CPK.C[0] + al * m.sy * Math.sin(d) + ac * m.sx * Math.cos(d), y: CPK.C[1] - al * m.sy * Math.cos(d) + ac * m.sx * Math.sin(d), w: e.w * lerp(1, m.sx, 0.7), a: (e.th + m.a) * D2R * 0.5 }; }
// ---------------------------------------------------------------- who fires, and at whom
// one volley: so many of the eyes of its ring, spread out over it, two or more for each enemy. All of them hit on the beat
function cpaPlan(S) {
  const M = S.mem, J = S.J, n = Math.max(1, J.n); M.vol = CPA_RINGS.map((_, i) => {
    const E = CPK.L.filter(e => cpaRing(e) === i && e.y < 214 && e.x > 6 && e.x < 634).sort((a, b) => a.th - b.th), want = Math.max(n * 2, Math.min(7, 4 + i)), out = [], V = cpaVol(S, i); for (let k = 0; k < want && E.length; k++) { const e = E[Math.min(E.length - 1, Math.floor((k + 0.5) / want * E.length))]; if (!out.some(q => q.e === e)) out.push({ e, i: k % n, t: V + [0, -0.03, 0.03, -0.015, 0.045, 0.015, 0.06][k % 7], h: i === 4 ? 5 : 4, k }); } return out;
  });
}
// where a beam goes: into the middle of whoever it's for, where they were as it hit, and on through them into the floor
function cpaLine(S, x0, y0, i, T) { const L = S.J.of(i), [x, y] = S.J.body(i, T), dy = y - y0, dx = x - x0, fy = L.u.y + 4, u = dy > 8 ? Math.min(3, (fy - y0) / dy) : 3; return { x, y, fx: x0 + dx * u, fy: y0 + dy * u, a: Math.atan2(dy, dx) }; }
// ---------------------------------------------------------------- the bird
const CPB = { x: 176, y: 244, sc: 1.06 }; let CPA_B = null, CPA_SIG = '';
const CPB_REST = Object.assign({}, PCK_REST, { x: CPB.x, y: CPB.y, sc: CPB.sc, th: 32, hh: 63, pt: 14, hf: 34, hu: 60, hy: 0, hp: -8, hk: 0.45, cr: 0.35, af: 9, as: 6, bf: -9, bs: -6, wo: 0.12, wu: -0.4 });
const CPB_K = {          // each: [T, numbers, how long it takes to get there, ease]. From the start (o), from the call, and from A
  o: [[0, { hh: 30, hf: 40, hu: -6, hp: -46, pt: -14, nb: 1.3, wo: 0, wu: 0 }, 0], [1.72, { hh: 52, hf: 20, hu: 40, hp: -20, pt: 24, nb: 1.5, hk: 1, cr: 0 }, 0.4, 'out'], [2.0, { hh: 63, hf: 40, hu: 48, hp: -34, hy: 18, pt: 14, nb: 1, hk: 0.5, cr: 0.6 }, 0.36, 'over'], [2.42, { hf: 36, hu: 61, hp: -6, hy: -20, cr: 0.3 }, 0.3]],
  a: [[0.3, { hh: 66, hu: 70, hf: 22, hp: 14, hy: -20, cr: 1, hk: 0.9, wo: 0.55, wu: -0.1 }, 0.4, 'out'], [0.66, { hh: 58, hf: 66, hu: 34, hp: -14, pt: -4, cr: 0, hk: 1.1, nb: 0.7, wo: 0.8, wu: 0.35 }, 0.14, 'in'], [2.5, { hf: 58, hu: 40 }, 0.5], [2.62, { hh: 60, hf: 20, hu: 50, hp: -20, pt: 14, nb: 1.4, wo: 0.1, wu: -0.4, hk: 0.6 }, 0.2, 'in'], [3.3, { hh: 46, hf: 34, hu: 18, hp: -10, pt: 2, hy: -14, cr: 0.1, wo: 0.3, wu: -0.7, hk: 0.8 }, 0.7], [4.02, { hh: 40, hf: 50, hu: 4, hp: -4, pt: -12, hy: -10, cr: 0.9, wo: 0.7, wu: 0.1, hk: 1.2 }, 0.14, 'in'], [6.2, { hh: 63, hf: 34, hu: 56, hp: -12, pt: 14, hy: 6, cr: 0.3, wo: 0.12, wu: -0.4, hk: 0.45, nb: 1 }, 0.01], [7.0, { hh: 54, hf: 50, hu: 10, hp: -52, hy: 22, pt: 0, cr: 0.1, nb: 1.1, hk: 0.2 }, 0.4]],
};
function cpaBird(S, T) {
  const o = S.mem.o, A = cpaA(S), P = Object.assign({}, CPB_REST); for (const [d, L] of [[o, CPB_K.o], [A, CPB_K.a]]) for (const [t, q, w, ez] of L) { const u = w > 0 ? clamp((T - d - t + w) / w, 0, 1) : T >= d + t ? 1 : 0; if (u <= 0) continue; const e = (AR_EASE[ez] || smooth)(u); for (const c in q) P[c] = lerp(P[c], q[c], e); }
  // it breathes, and every note goes through it
  P.hh += 0.7 * Math.sin(T * 1.9); P.wv = 3; P.wp = T * 0.7; for (let i = 0; i < 5; i++) { const z = T - S.L[i], d = T - S.mem.c[i]; if (z > 0 && z < 0.5 && cpaGot(S, i)) { const k = Math.exp(-z * 8); P.hh += 3 * k; P.hu += 5 * k; P.cr = Math.max(P.cr, 0.9 * k); } if (d > 0 && d < 0.4) P.hp += 5 * Math.exp(-d * 12); const v = T - cpaVol(S, i); if (v > 0 && v < 0.4) { const k = Math.exp(-v * 12); P.hf -= 7 * k; P.hu += 6 * k; } }
  if (T > A + CPA.big && T < A + CPA.last) P.hs += 0.9 * Math.sin(T * 80); const k = P.sc; P.ow = 1; P.ax = CPB.x - 9 * k; P.ay = CPB.y + 6 * PCK_KZ * k; P.bx = CPB.x + 9 * k; P.by = CPB.y - 6 * PCK_KZ * k; return P;
}
// how much of it is there: it comes out of the dark, and goes back into it
const cpaBirdK = (S, T) => { const A = cpaA(S); return clamp((T - S.mem.o - CPA.rise + 0.32) / 0.34, 0, 1) * (1 - clamp((T - A - CPA.bye) / 0.34, 0, 1)); };
// a picture thinned out pixel by pixel, 0 nothing .. 1 all of it
let CPA_T = null; const CPA_PAT = []; function cpaThin(q, k, x, y, w, h, f) {
  if (k >= 1) return f(q); if (k <= 0) return; if (!CPA_T) { CPA_T = document.createElement('canvas'); } const c = CPA_T; if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } const g = c.getContext('2d'), n = Math.round(k * 16); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, c.width, c.height); g.save(); g.translate(-x, -y); f(g); g.restore();
  if (!CPA_PAT[n]) { const p = document.createElement('canvas'); p.width = p.height = 4; const d = p.getContext('2d'); d.fillStyle = '#000'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if (bayer(i, j) < n / 16) d.fillRect(i, j, 1, 1); CPA_PAT[n] = g.createPattern(p, 'repeat'); } g.globalCompositeOperation = 'destination-in'; g.fillStyle = CPA_PAT[n]; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; q.drawImage(c, 0, 0, w, h, x, y, w, h);
}
function cpaDrawBird(q, T, S) {
  const k = cpaBirdK(S, T); if (k <= 0) return; const t2 = Math.floor(T * 24) / 24, P = cpaBird(S, t2), z = T - cpaA(S), lit = z > CPA.big && z < CPA.last ? 1.4 : 0.3 * S.mem.got, o = { flash: 0, v: -0.55 + lit * 0.8, lamp: 0.1 * S.mem.got, t: t2, no: {} }, sig = pckSig(P, o, PCK_SB);
  if (!CPA_B) CPA_B = arBuf(520, 380); if (sig !== CPA_SIG || S.mem.bs !== S) { CPA_SIG = sig; S.mem.bs = S; CPA_B.begin(P.x - 260, P.y - 270); pckBird(CPA_B, pckBones(P), o); CPA_B.end(); }
  cpaThin(q, k, 40, 60, 300, 220, g => { g.save(); g.beginPath(); g.rect(0, P.y - 2, AW, 90); g.clip(); g.globalAlpha *= 0.22; g.transform(1, 0, 0, -1, 0, 2 * P.y + 3); CPA_B.show(g); g.restore(); CPA_B.show(g); });
}
// ---------------------------------------------------------------- the dark
// where the feather touches, and how far the dark has run from there
const cpaDark = (S, T) => { const A = cpaA(S), o = S.mem.o; return { r: AR_EASE.out(clamp((T - o - CPA.land) / 0.62, 0, 1)) * 760, k: 1 - smooth(clamp((T - A - CPA.back) / 0.5, 0, 1)) }; };
// a hard beam that stays on, from the eye into them. h half as thick
const CPA_RAYS = {}; function cpaRayPic(h) {
  if (CPA_RAYS[h]) return CPA_RAYS[h]; const L = 736, W = 92, c = arPaint(L, 2 * h + 1, 0, h), B = PCK_BLUE; for (let i = 0; i < L; i++) { const al = Math.pow(Math.sin(Math.PI * ((i % W) + 0.5) / W), 0.7), e = 0.7 + 0.3 * al, in1 = 0.16 + 0.2 * al; for (let j = -h; j <= h; j++) { const a = Math.abs(j) / h, r = a / e; let v; if (a > e) { if (hash2(i >> 2, j, 41) > 0.34 + 0.4 * (1 - a)) continue; v = 1; } else if (r < 0.05 && h > 4) v = 0; else if (r < in1 * 0.62) v = 5; else if (r < in1) v = 4; else if (r < in1 + 0.13) v = 3; else if (r < 0.62) v = (i + Math.abs(j) * 3) % 23 < 5 ? 3 : 1; else if (r < 0.7) v = 0; else if (r < 0.86) v = 3; else v = r > 0.95 ? 4 : 2; c.put(i, j, B[v]); } }
  return (CPA_RAYS[h] = c.done());
}
function cpaRay(q, x0, y0, x1, y1, h, T, from = 0, to = 1) {
  const p = cpaRayPic(h), dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n0 = Math.round(L * from), n1 = Math.round(L * to), run = 91 - Math.floor(T * 1150) % 92, n = Math.min(640, n1 - n0); if (n <= 0) return; q.save(); q.translate(Math.round(x0), Math.round(y0)); q.rotate(a); q.imageSmoothingEnabled = false; q.drawImage(p, run, 0, n, 2 * h + 1, n0, -h, n, 2 * h + 1); q.restore();
}
// how thick it is by then
function cpaThick(S, T) { const z = T - cpaA(S), B = MOVES.callPeacock.at.big; if (z < CPA.big - 0.02 || z > CPA.last + 0.03) return 0; let h = 5 * clamp((z - CPA.big + 0.02) / 0.06, 0, 1); B.forEach((e, i) => { if (z >= e) h = [9, 13, 18][i] + 5 * Math.exp(-(z - e) * 13); }); return Math.max(1, Math.round(h + Math.sin(T * 70) * (h > 6 ? 1 : 0))); }
const cpaMid = S => { const L = []; S.J.each(i => L.push(S.J.body(i, cpaBig(S, 0)))); return L.length ? [L.reduce((p, q) => p + q[0], 0) / L.length, L.reduce((p, q) => p + q[1], 0) / L.length] : [452, 250]; };
// ---------------------------------------------------------------- one of its feathers coming down
const cpaPlume = (q, k, x, y, a) => { const P = ArCallKit.parts('arcpeacock'); if (P && P.plume) pckPlumeDraw(q, P.plume[k], x, y, a); };

ArCallKit.add('callPeacock', {
  who: 'healer', need: ['arcpeacock'], song: true, exit: 1.9, bars: 0.7,
  start(S) {
    const M = S.mem; M.c = S.a.call.map(c => c.t - S.t0); M.o = M.c[0] - MOVES.callPeacock.song.start; M.rang = []; M.got = 0; M.at = [Math.round(clamp(S.hero.x + 30, 180, 300)), Math.round(S.hero.y + 5)]; cpaPlan(S); M.big = cpaMid(S); M.ex = Math.round(clamp(M.big[0], 446, 484));
    // five of its eyes on a bow over the party blink the call
    const used = new Set(); M.five = [-62, -33, 6, 36, 64].map((th, i) => { let b = null, d = 1e9; for (const e of CPK.L) { if (used.has(e)) continue; const q = Math.abs(e.th - th) * 2.4 + Math.abs(e.r - (i === 2 ? 178 : 168)) + (e.y < 50 ? 60 : 0); if (q < d) { d = q; b = e; } } used.add(b); return b; });
    M.warm = [() => cpaWhole(ArCallKit.parts('arcpeacock')), ...[4, 5, 3, 2, 1].map(h => () => pckBeamPic(h)), ...Array.from({ length: 24 }, (_, i) => () => cpaRayPic(24 - i))]; M.hot = [];
  },
  foes(S, J) {
    const n = J.n, A = cpaA(S), W = [[466, 62, 14], [520, 96, 10], [438, 122, -14], [542, 74, 16], [484, 0, 0]]; J.each((i, L) => {
      const ox = (i - (n - 1) / 2) * (n > 3 ? 24 : 34), oy = (i % 2 ? -14 : 8) * (n > 1 ? 1 : 0); W.forEach((w, k) => J.go(i, cpaVol(S, k), k < 4 ? { x: w[0] + ox, up: Math.max(20, w[1] + oy), y: L.y, t: 0.13, ease: 'out', then: 'hang', spin: (k % 2 ? -1 : 1) * 70 } : { x: w[0] + ox, up: 0, y: L.y, t: 0.15, ease: 'in', then: 'bounce', spin: 60 }));
      // the big one lifts them and holds them in it, further out with every hit
      const b = cpaBig(S, 0), E = cpaEnd(S); J.carry(i, A + CPA.big + 0.06, T => { const o = CPA_HOLD.get(S) || new Map(); if (!CPA_HOLD.has(S)) CPA_HOLD.set(S, o); if (!o.has(i)) { const c = J.at(i, A + CPA.big + 0.05); o.set(i, { x: c.x, y: c.y, up: c.up }); } const c = o.get(i), g = smooth(clamp((T - A - CPA.big - 0.06) / 0.2, 0, 1)), h = clamp((T - b) / (E - b), 0, 1), k = L.w < 0.7 ? L.w * 0.3 : 1, tx = lerp(c.x, 470 + ox * 0.8 + 34 * h, 1), sh = T < E ? 1 : 0; return { x: lerp(c.x, tx, g * k) + sh * 1.6 * Math.sin(T * 90 + i), y: L.y, up: lerp(c.up, 46 + 26 * h + oy * 0.6, g * k) + sh * 1.2 * Math.cos(T * 76 + i * 2), roll: k < 1 ? -6 * g : -78 * g + 10 * Math.sin(T * 9 + i) }; });
      J.go(i, E + 0.02, { x: S.mem.ex + ox * 0.9, up: 76 + oy, y: L.y, t: 0.2, ease: 'out', then: 'hang', spin: 0 }); J.up(i, A + CPA.shut + 0.02, { t: 0.1, h: 60, dx: 20 + 8 * i, spin: 100 }); J.home(i, A + CPA.bye - 0.1, 0.42);
    });
  },
  end(S) { CPA_HOLD.delete(S); },
  tick(S, T) { const w = S.mem.warm; if (w.length && T > 0.05) w.shift()(); },
  rang(S, i, g, T) { S.mem.rang[i] = g === 'clean' || g === 'good' ? 1 : 0; if (S.mem.rang[i]) { S.mem.got++; Sfx.play('pckOpenS', 0, { k: i + 1, g: 1.1 }); } },
  land(S, e, T) { const i = e.blow.i; S.mem.hot.push({ i, T }); },
  // (from the lowest place she steps up a little, so the black bar with the notes doesn't cover her)
  pos(v, T, S) { const u = v.u; if (u !== S.a.actor || u.y < 312) return null; const k = smooth(clamp((T - 0.12) / 0.42, 0, 1)) * (1 - smooth(clamp((T - cpaA(S) - CPA.bye - 0.12) / 0.4, 0, 1))); return k > 0.001 ? { x: Math.round(u.x + 12 * k), y: Math.round(u.y - 20 * k), up: 0, flip: null } : null; },
  cam(S) { const h = S.hero, o = S.mem.o, A = cpaA(S), B = cpaEnd(S); return [[0, 320, 180, 1], [0.34, h.x + 26, h.y - 34, 1.85], [1.3 + o, h.x + 22, h.y - 30, 1.9], [2.12 + o, 304, 180, 1], [A - 1.6, 300, 178, 1.03], [A + 0.05, 286, 180, 1.12], [A + 0.6, 262, 178, 1.2], [A + 0.72, 330, 180, 1], [A + 2.5, 346, 182, 1.05], [A + 2.72, 320, 180, 1], [A + 3.5, 222, 146, 1.62], [A + 3.98, 218, 140, 1.72], [A + 4.08, 330, 180, 1.0], [B - 0.12, 344, 184, 1.06], [B + 0.02, 330, 180, 1], [B + 0.8, 372, 180, 1.12, 'cut'], [A + CPA.shut, h.x + 6, h.y - 40, 1.4], [A + CPA.bye + 0.1, h.x + 16, h.y - 36, 1.34], [S.len, 320, 180, 1]]; },
  dark(S) { const A = cpaA(S), o = S.mem.o; return [[0, 0], [0.5 + o, 0.72], [CPA.land + 0.3 + o, 0.95], [A + CPA.back, 0.95], [A + CPA.back + 0.55, 0]]; },
  // blue from behind, more with every ring that's open; and in front of the big eye they're only outlines
  lit(T, x, S) {
    const A = cpaA(S), o = S.mem.o, z = T - A, on = smooth(clamp((T - 0.3) / 0.6, 0, 1)) * (1 - smooth(clamp((z - CPA.back) / 0.7, 0, 1))); if (on <= 0) return null; const right = x > 330, g = S.mem.got / 5, e = T - cpaEnd(S), fire = z > CPA.v0 && z < CPA.big ? 0.2 : z > CPA.big && z < CPA.last ? 0.4 : 0; void o;
    if (right && e >= -0.02 && z < CPA.shut) return { shade: 1, rimL: 0, rimR: 0 }; return { shade: lerp(0.3, right ? 0.42 : 0.5 - 0.18 * g, on), rimL: (right ? 0.42 : 0.2 + 0.25 * g) * on + fire, rimR: 0.1 + (right ? 0 : 0.3 * g + fire) * on };
  },
  back(q, T, S) {
    const P = ArCallKit.parts('arcpeacock'); if (!P || !P.fan) return; const D = cpaDark(S, T), A = cpaA(S), z = T - A, M = S.mem, [mx, my] = CPK.M; if (D.r <= 0 || D.k <= 0) return; q.save(); q.imageSmoothingEnabled = false; if (z > CPA.shut) q.globalAlpha *= D.k;
    if (D.r < 750) { q.beginPath(); q.ellipse(M.at[0], M.at[1], D.r, D.r * 0.5, 0, 0, Math.PI * 2); q.clip(); } q.drawImage(P.glass, -8, CPK.hz); if (D.r < 750) { q.restore(); q.save(); q.imageSmoothingEnabled = false; q.globalAlpha *= clamp(D.r / 420, 0, 1); } q.drawImage(P.night, -8, -8);
    if (z < CPA.shut) {
      // in the glass, upside down, and then the tail itself
      q.save(); q.beginPath(); q.rect(-8, CPK.C[1] + 3, AW + 16, 140); q.clip(); q.globalAlpha *= 0.2; q.transform(1, 0, 0, -1, 0, 2 * CPK.C[1] + 6); cpaFan(q, T, S, P); q.restore();
      if (cpaFan(q, T, S, P)) { cpaEyes(q, T, S); const k = AR_EASE.over(clamp((T - M.o - CPA.open - 0.52) / 0.36, 0, 1)); if (k > 0.03) { q.save(); q.translate(mx, CPK.C[1]); q.scale(Math.min(1, k * 1.2), k); q.translate(-mx, -CPK.C[1]); q.drawImage(P.mid.c, P.mid.x, P.mid.y); q.restore(); cpaMidEye(q, T, S); } }
    }
    q.restore(); cpaBurst(q, T, S, P);
  },
  floor(q, T, S) { cpaMarks(q, T, S); },
  mid: [{ y: () => CPB.y, draw: cpaDrawBird }, { y: (T, S) => S.mem.at[1] + 1, draw(q, T, S) { cpaFirst(q, T, S); } }],
  front(q, T, S) { cpaShots(q, T, S); },
  over(q, T, S) { cpaLids(q, T, S); cpaFall(q, T, S); },
  snd(S) {
    const o = S.mem.o, A = cpaA(S), B = MOVES.callPeacock.at.big, L = [[0.58, () => Chimes.ring(62, 0)], [0.62, 'pckSwishS', { L: 0.5, g: 0.5 }], [CPA.land + o, 'pckClickS', { g: 1.4 }], [CPA.land + 0.02 + o, 'pckLampS'], [CPA.open + 0.1 + o, 'pckRattleS', { L: 0.9, up: 1, g: 0.9 }], [CPA.open + 0.12 + o, 'pckRiseS', { L: 0.8, g: 0.6 }], [1.8 + o, 'pckNeckS', { L: 0.36 }]];
    S.mem.c.forEach((c, i) => L.push([c, 'pckOpenS', { k: i, g: 0.7 }])); L.push([A + 0.16, 'pckRiseS', { L: 0.46, g: 0.9 }], [A + 0.2, 'pckSlitS', { L: 0.42, k: 5, g: 1.2 }], [A + 0.62, 'pckWingS', { g: 1.1 }]);
    for (let i = 0; i < 5; i++) { const V = cpaVol(S, i); L.push([V, s => { const g = cpaGot(s, i); Sfx.play('pckBeamS', 0, { d: 1.12 - 0.07 * i, g: g ? 1.15 : 0.5 }); if (g) Sfx.play('pckBurnS', 0.03); }]); }
    L.push([A + 2.55, 'pckShutS', { g: 1.35 }], [A + CPA.fold, 'pckRattleS', { L: 0.72, g: 0.9 }], [A + CPA.eye, 'pckLidsS', { L: 0.8 }], [A + CPA.eye + 0.1, 'pckOpenS', { k: 7, g: 1.4 }], [A + 3.5, 'pckSlitS', { L: 0.5, k: 7, g: 1.8 }]);
    B.forEach((e, i) => L.push([A + e, 'pckBeamS', { d: 0.8 - 0.06 * i, g: 1.3 }], [A + e + 0.03, 'pckBurnS'])); L.push([A + CPA.last, 'pckGateS', { g: 1.15 }], [A + CPA.last + 0.05, 'pckBreakS'], [A + CPA.lids, 'pckShutS', { g: 1.6 }], [A + CPA.shut - 0.02, 'pckLampS'], [A + 6.62, 'pckNeckS', { L: 0.4 }], [A + CPA.bye, 'pckSwishS', { L: 0.4, g: 0.6 }], [cpaEnd(S) + 1.7, () => Chimes.ring(74, 0)], [0.3, () => { if (typeof sfkHush === 'function') sfkHush(S.F, S.t0 + 0.3, S.t0 + cpaEnd(S) + 1.6, 0.16); }]); return L;
  },
  shakes(S) { const A = cpaA(S), L = [[CPA.land + S.mem.o, 3, 0.2], [A + 0.72, 4, 0.24]]; for (let i = 0; i < 5; i++) L.push([cpaVol(S, i), i === 4 ? 6.5 : 4, 0.2, i === 4 ? 0 : i % 2 ? -1 : 1]); for (let i = 0; i < 3; i++) L.push([cpaBig(S, i), 6 + 1.5 * i, 0.28, 1]); L.push([cpaEnd(S), 15, 0.7], [A + CPA.shut, 6, 0.3]); return L; },
  lights(S) { const A = cpaA(S), C = [120, 186, 255], L = []; for (let i = 0; i < 5; i++) L.push([cpaVol(S, i), 480, 220, 130, C, 0.4, 0.24]); for (let i = 0; i < 3; i++) L.push([cpaBig(S, i), 470, 230, 170, C, 0.5, 0.3]); L.push([cpaEnd(S), 452, 180, 260, C, 0.6, 0.5], [A + CPA.big, CPK.M[0], CPK.M[1], 90, C, 0.5, 0.4]); return L; },
  stops(S) { return [[cpaVol(S, 4), 0.05], [cpaBig(S, 0), 0.05], [cpaBig(S, 2), 0.06], [cpaEnd(S), 0.13]]; },
  neg(S) { return [[cpaEnd(S), 0.035]]; },
});
const CPA_HOLD = new Map(); CPA.v0 = 0.76;
// ---------------------------------------------------------------- its eyes
// what one of them does at T: null shut, or { open, slit, lx, ly, fl, k }
function cpaEyes(q, T, S) {
  const M = S.mem, A = cpaA(S), z = T - A, aim = [470, 236], calm = ArCallKit.calm(); if (T < M.c[0] - 0.05) return;
  // the call, on five of them
  M.five.forEach((e, i) => { const d = T - M.c[i]; if (d < 0 || d > 0.34) return; const op = d < 0.07 ? AR_EASE.over(d / 0.07) : 1 - smooth(clamp((d - 0.2) / 0.14, 0, 1)), w = e.w * 2.1; pckEyeDraw(q, e.x, e.y, w, e.th * D2R * 0.5, { k: 'lit', open: clamp(op, 0, 1), slit: 0.35, fl: d < 0.05 ? 1 : 0 }); if (d < 0.12) pckFlare(q, e.x, e.y, w * (1.2 - d * 5), 0.4); });
  if (T < S.L[0] - 0.12 || z > 2.72) return; const shut = z > 2.53 ? 1 - clamp((z - 2.53) / 0.08, 0, 1) : 1;
  for (const e of CPK.L) {
    const i = cpaRing(e), r = S.L[i], d = T - r - 0.1 * Math.abs(e.th) / 90 - 0.02 * (e.k % 2); if (d < 0) continue; const got = cpaGot(S, i), V = cpaVol(S, i) - T;
    if (!got) { if (S.a.blows[i].grade && hash2(e.id, 3, 7) > 0.86) { const op = 0.4 * Math.min(1, d / 0.2) * shut; if (op > 0.1) pckEyeDraw(q, e.x, e.y, Math.round(e.w), Math.round(e.th * D2R * 0.5 / 0.32) * 0.32, { k: 'dead' }); } continue; }
    const wide = smooth(clamp((z - 0.12) / 0.3, 0, 1)) * (1 - smooth(clamp((z - 0.62) / 0.12, 0, 1))), after = V < -0.12, near = clamp(1 - V / 0.4, 0, 1), op = AR_EASE.over(clamp(d / 0.16, 0, 1)) * shut * (after ? 0.62 : 1), sl = z < 0.62 ? lerp(0.45, 1, wide) : after ? 0.12 : lerp(0.3, 0.03, near), dx = aim[0] - e.x, dy = aim[1] - e.y, l = Math.hypot(dx, dy) || 1, jx = wide > 0.5 && !calm ? Math.round((hash2(e.id, Math.floor(T * 30), 9) - 0.5) * 1.9) : 0;
    // (few sizes and few tilts, and not all of them narrow in the same picture: every new picture has to be painted first)
    pckEyeDraw(q, e.x + jx, e.y, Math.round(e.w * 1.12 + 0.8 * wide), Math.round(e.th * D2R * 0.5 / 0.32) * 0.32, { k: 'lit', open: clamp(op, 0, 1), slit: clamp(sl + (hash2(e.id, 8, 8) - 0.5) * 0.13, 0, 1), lx: z > 0.5 ? dx / l : null, ly: dy / l, fl: d < 0.07 || (V < 0.05 && V > -0.1) ? 1 : 0, dim: after ? 1 : 0 });
  }
}
// the big one in the middle: shut till the tail has folded up, then slowly open, and it finds them
function cpaMidEye(q, T, S) {
  const z = T - cpaA(S), [x, y] = CPK.M; if (z < CPA.eye) return; const op = lerp(0, 0.34, smooth(clamp((z - CPA.eye) / 0.3, 0, 1))) + 0.66 * AR_EASE.over(clamp((z - CPA.eye - 0.42) / 0.2, 0, 1)), look = smooth(clamp((z - CPA.eye - 0.56) / 0.2, 0, 1)), sl = lerp(0.95, 0.04, smooth(clamp((z - 3.52) / 0.44, 0, 1))), fire = z > CPA.big - 0.04 && z < CPA.last, B = S.mem.big, dx = B[0] - x, dy = B[1] - y, l = Math.hypot(dx, dy) || 1, j = z > 3.6 && z < CPA.last ? Math.round(1.2 * Math.sin(T * 88)) : 0, cl = z > CPA.last ? 1 - smooth(clamp((z - CPA.last) / 0.3, 0, 1)) : 1;
  if (z < CPA.eye + 0.98 && z > CPA.eye + 0.4) S.mem.seen = true; pckEyeDraw(q, x + j, y, CPK.W, 0, { k: 'lit', open: clamp(op * cl, 0, 1), slit: sl, lx: look > 0.4 ? dx / l : null, ly: dy / l, fl: fire || (z > CPA.eye + 0.42 && z < CPA.eye + 0.5) ? 1 : 0 }); if (fire || (z > 3.9 && z < CPA.big)) pckFlare(q, x + j, y, (fire ? 46 : 24) + 5 * Math.sin(T * 60), Math.atan2(dy, dx));
}
// ---------------------------------------------------------------- the first feather, the shots, and what they leave
function cpaFirst(q, T, S) {
  const o = S.mem.o, [X, Y] = S.mem.at, u = (T - CPA.feather - 0) / (CPA.land + o - CPA.feather), z = T - o - CPA.land; if (u <= 0 || z > 0.5) return; if (u < 1) { const s = Math.sin(u * Math.PI * 3.1), h = 176 * (1 - u); cpaPlume(q, 1, X - 13 * s * (1 - u * 0.4), Y - h, 0.62 * Math.cos(u * Math.PI * 3.1) * (1 - 0.8 * u * u), 1); if (h < 60) callShadow(q, X, Y, h, 9); return; }
  // it stands on its quill for a moment, and goes down into its own dark
  const dn = clamp((z - 0.16) / 0.3, 0, 1); q.save(); q.beginPath(); q.rect(X - 60, Y - 120, 120, 121); q.clip(); cpaPlume(q, 1, X, Y + 74 * dn * dn, 0.06 * Math.exp(-z * 9) * Math.sin(z * 50), 1); q.restore();
}
function cpaShots(q, T, S) {
  const A = cpaA(S), J = S.J; S.mem.vol.forEach((L, i) => {
    const V = cpaVol(S, i); if (T < V - 0.4 || T > V + 0.5) return; const got = cpaGot(S, i); if (!got) { const s = L[Math.floor(L.length / 2)]; if (!s) return; const l = cpaLine(S, s.e.x, s.e.y, s.i, Math.min(T, V)), z = T - V; if (z > -0.04 && z < 0.16) { const n = Math.hypot(l.x - s.e.x, l.y - s.e.y), a = l.a; for (let k = 6; k < n; k += 1) { if (k % 7 > 4) continue; q.fillStyle = CPA_GC[z < 0.08 ? 5 : 3]; q.fillRect(Math.round(s.e.x + Math.cos(a) * k), Math.round(s.e.y + Math.sin(a) * k), 1, 1); } } return; }
    for (const s of L) { const z = T - s.t, l = cpaLine(S, s.e.x, s.e.y, s.i, Math.min(T, V)); if (z < 0 && z > -0.3 && i < 5) { if (s.k < J.n) pckSight(q, s.e.x, s.e.y, l.x, l.y, clamp(1 + z / 0.3, 0, 1), T, s.k); } pckBeam(q, s.e.x, s.e.y, l.x, l.y, z, s.h); }
    const z = T - V; if (z >= 0 && z < 0.16) J.each(k => { const [x, y] = J.body(k, V); cpaSlash(q, x, y, z / 0.16, 30, i * 0.7 + k); });
  });
  const h = cpaThick(S, T), z = T - A; if (h > 0) { const [x0, y0] = CPK.M, B = cpaTo(S, T), k0 = clamp((z - CPA.suck) / (CPA.last - CPA.suck), 0, 1), k1 = clamp((z - CPA.big + 0.02) / 0.07, 0, 1); if (k0 > 0.02) { const b = k0 * k0, L = [0.06, 0.13, 0.21]; L.forEach((e, i) => { const f = i ? b + L[i - 1] : b; if (f < k1) cpaRay(q, x0, y0, B[0], B[1], Math.max(1, Math.round(h * [0.25, 0.5, 0.78][i])), T, f, Math.min(k1, b + e)); }); if (b + L[2] < k1) cpaRay(q, x0, y0, B[0], B[1], h, T, b + L[2], k1); } else cpaRay(q, x0, y0, B[0], B[1], h, T, 0, k1); if (z > CPA.big + 0.05) { const r = h * 2.1 + 6 * Math.sin(T * 55); pckFlare(q, B[0], B[1], r, B[2]); } for (let i = 0; i < 3; i++) { const d = T - cpaBig(S, i); if (d >= 0 && d < 0.2) cpaSlash(q, B[0], B[1], d / 0.2, 48 + 14 * i, 0.5 + i * 1.1); } }
}
// where the big one ends: in the middle of them
const cpaTo = (S, T) => { let x = 0, y = 0, n = 0; S.J.each(i => { const b = S.J.body(i, T); x += b[0]; y += b[1]; n++; }); if (!n) return [452, 250, 0.6]; x /= n; y /= n; return [x, y, Math.atan2(y - CPK.M[1], x - CPK.M[0])]; };
// a hit: a slit that opens on them and shuts, one hard almond with the light at its edge
function cpaSlash(q, x, y, u, R, a) { const w = R * (0.7 + 0.6 * u), h = R * 0.36 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.15)), c = Math.cos(a), s = Math.sin(a), n = Math.ceil(w * 1.4); for (let i = -n; i <= n; i++) { const f = i / n, b = h * (1 - f * f); for (const g of [-1, 1]) for (let k = 0; k < 3; k++) { const X = f * w, Y = g * (b - k); if (k && b < k) continue; q.fillStyle = PCK_BC[k === 0 ? (Math.abs(f) < 0.5 ? 5 : 4) : k === 1 ? 3 : 2]; q.fillRect(Math.round(x + X * c - Y * s), Math.round(y + X * s + Y * c), 1, 1); } } }
// burned into the glass where each of them went in: white hot, then blue, then only a dull line
const CPA_GC = ['#12161e', '#1f262f', '#323c48', '#4c5967', '#73818d', '#a4b1ba'];
function cpaMarks(q, T, S) {
  const A = cpaA(S), k = 1 - smooth(clamp((T - A - CPA.back - 0.3) / 0.6, 0, 1)); if (T < cpaVol(S, 0) || k <= 0) return; const put = (l, z, h, sd) => { if (z < 0 || l.fy < CPK.hz + 6 || l.fx > 646 || l.fx < 0) return; const v = 4.8 * Math.exp(-z * 0.7) * k, n = Math.round((17 + 10 * hash2(sd, 1, 5)) * h * clamp(z / 0.06, 0, 1)), sl = clamp(Math.sin(l.a) * 0.42, -0.36, 0.36) * (Math.cos(l.a) < 0 ? -1 : 1), hw = 1.5 + 0.9 * h; if (k < 0.5 && hash2(sd, 2, 5) > k * 2) return; for (let i = -n; i <= n; i++) { const f = 1 - (i / n) * (i / n), w = Math.max(1, Math.round(hw * f)), X = Math.round(l.fx + i), Y = Math.round(l.fy + i * sl); q.fillStyle = '#02040a'; q.fillRect(X, Y - w, 1, 2 * w + 1); const e = Math.round(v * (0.5 + 0.5 * f)); if (e > 0 && f > 0.12) { q.fillStyle = PCK_BC[Math.min(5, e)]; q.fillRect(X, Y - w + 1, 1, Math.max(1, 2 * w - 1)); if (w > 1) { q.fillStyle = '#02040a'; q.fillRect(X, Y, 1, 1); } } } };
  S.mem.vol.forEach((L, i) => { if (!cpaGot(S, i)) return; const V = cpaVol(S, i); for (const s of L) put(cpaLine(S, s.e.x, s.e.y, s.i, V), T - V - 0.03, 1, s.k + i * 9); });
  for (let i = 0; i < 3; i++) { const V = cpaBig(S, i); if (T > V) { const B = cpaTo(S, V), dy = B[1] - CPK.M[1], u = dy > 8 ? Math.min(2, (300 - CPK.M[1]) / dy) : 1.4; put({ fx: CPK.M[0] + (B[0] - CPK.M[0]) * u, fy: 300 + 3 * i, a: B[2] }, T - V, 2.2 + 0.5 * i, 70 + i); } }
}
// ---------------------------------------------------------------- the last hit: all of the light turns into one eye behind them, they hang in the slit of it, and then its lids shut over everything
function cpaBurst(q, T, S, P) {
  const e = T - cpaEnd(S), z = T - cpaA(S); if (e < 0 || z > CPA.shut) return; const x = S.mem.ex, y = 182, j = ArCallKit.calm() ? 0 : Math.round(2.4 * Math.exp(-e * 5) * Math.sin(T * 90)), i = e < 0.05 ? 0 : e < 0.11 ? 1 : 2; q.save(); q.imageSmoothingEnabled = false; q.fillStyle = '#02040a'; q.fillRect(-8, -8, AW + 16, AH + 16); q.drawImage(P.eye[i], x - 196 + j, y - 134);
  // the slit: thin at first, and it opens round them
  const H = 88 * [0.3, 0.68, 1][i], W = 3 + 23 * smooth(clamp((e - 0.14) / 0.5, 0, 1)); for (let r = -Math.floor(H); r <= H; r++) { const f = Math.pow(Math.max(0, 1 - (r / H) * (r / H)), 0.8), w = Math.round(W * f); q.fillStyle = PCK_BC[5]; q.fillRect(x + j - w - 2, y + r, 2 * w + 5, 1); q.fillStyle = '#010206'; q.fillRect(x + j - w, y + r, 2 * w + 1, 1); } q.restore();
}
function cpaLids(q, T, S) {
  const z = T - cpaA(S), P = ArCallKit.parts('arcpeacock'); if (!P || !P.lid || z < CPA.lids || z > CPA.back) return; const u = z < CPA.shut ? Math.pow(clamp((z - CPA.lids) / (CPA.shut - CPA.lids), 0, 1), 2) : 1 - smooth(clamp((z - CPA.ope) / 0.44, 0, 1)); if (u <= 0) return;
  const C = ArCallKit.cam(S, T), H = 180 / Math.max(1, C.z), cy = Math.round(C.y), dx = Math.round(clamp(C.x - 320, -8, 8)), top = Math.round(lerp(cy - H - 34, cy + 7, u)), low = Math.round(lerp(cy + H + 34, cy - 7, u)); q.save(); q.imageSmoothingEnabled = false; q.drawImage(P.lid, dx - 8, top - 214); q.fillStyle = '#03050a'; q.fillRect(-60, top - 414, AW + 120, 201); q.fillRect(-60, low + 213, AW + 120, 201); q.translate(0, low); q.scale(1, -1); q.drawImage(P.lid, dx - 8, -214); q.restore();
}
// black feathers, afterwards
function cpaFall(q, T, S) { const z = T - cpaA(S) - CPA.shut - 0.3; if (z < 0) return; for (let i = 0; i < 9; i++) { const h = k => hash2(i, k, 77), s = z - 0.09 * i, y = -30 + s * (74 + 34 * h(1)) + 190 * h(2), x = 60 + 520 * h(3) + 16 * Math.sin(s * 2.6 + 6 * h(4)), end = 200 + 130 * h(5); if (s < 0) continue; const k = clamp((end - y) / 30, 0, 1) * clamp((S.len - T) / 0.5, 0, 1); if (k <= 0) continue; q.save(); q.globalAlpha *= k; cpaPlume(q, i % 2 ? 0 : 2, x, y, 1.1 * Math.sin(s * 2.6 + 6 * h(4) + 1.2) + (i % 3 - 1) * 0.5, i % 2 ? 0 : 2); q.restore(); } }
