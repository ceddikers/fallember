'use strict';
// SABLE, AND SABLE: MIDNIGHT, the big half of it (docs/plan/87-arena-stone-fire-sky.md 1.4). Loads after ar-sable-fx.js. Everything here only draws: the strokes, who gets cut on which of them and when all of it lands is in ar-sable-moves.js (CK_MID).
//
// The far clock comes near until it stands behind the whole stage. The number of every stroke lights up in the middle of it. The two of them stand on it as giants, and do what the two of them on the glass do: whoever's going to cut has her eyes light up half a second before the stroke. Every cut stays in the clock, and after twelve it comes apart along all of them. For the rest of the fight there's only its iron left with the lamp in it.
//   ckMid(v)            how far along that is: { on, s, k how near it is (0..1), n the last stroke, d seconds since it, brk when it was cut through, done }
//   CKQ                 the giants' poses (in the same words as hers) · ckGiantAt(i, s) which one of them has at s
//   ckGiant(p, cl, st, tone)   painting one: 0 the black coat with the white hair, 1 the white coat with the black hair
const CKN = { from: 1.75, near: 4.1, show: 4.0, k: 0.78, foot: 320, g: 6.2, wait: 0.9, eyes: 0.52 };
function ckMid(v) {
  const S = v.ckS, F = View.F, now = F.t, a = S.a, M = S.M, on = !!(a && M && M.id === 'midnight'), D = CK_MID; let Z = S.mid; if (!Z || Z.F !== F || (on && Z.a !== a)) Z = S.mid = { F, a: on ? a : null, k: 0, n: 0, d: 9, s: 0, t: now, brk: null, done: false };
  const dt = clamp(now - Z.t, 0, 0.1); Z.t = now; Z.on = on;
  if (on) { const s = Z.s = arS(v, a, S.t); Z.k = smooth(clamp((s - CKN.from) / (CKN.near - CKN.from), 0, 1)); Z.n = s >= D.bell ? clamp(Math.floor(s - D.bell) + 1, 0, 12) : 0; Z.d = Z.n ? s - ckStroke(Z.n) : 9; if (s >= D.all && Z.brk == null) Z.brk = now; }
  else if (Z.brk == null && Z.k > 0) Z.k = Math.max(0, Z.k - dt / 0.9);          // (it was over before twelve: it goes back to where it was)
  if (Z.brk != null && now > Z.brk + CKN.wait + 2.6) Z.done = true; return Z;
}
// ---------------------------------------------------------------- the giants
const CKQ = (() => {
  const P = {}, B = CKP.cross, add = (n, o) => (P[n] = Object.assign({}, B, { hx: 0, adv: 0, face: 0 }, o));
  add('rest', { lean: 0, drop: 0, tip: 2, rEx: 6, rEy: -17, rHx: 6.5, rHy: -13.5, wa: -119, lEx: -6, lEy: -17, lHx: -3.5, lHy: -13.5, wb: -61 });
  add('back', { lean: -5, drop: 3, tip: -10, rEx: -8, rEy: -26, rHx: -9, rHy: -33, wa: -152, lEx: 8, lEy: -21, lHx: 14, lHy: -21, wb: -12 });
  add('cut', { lean: 9, drop: 5, tip: 10, rEx: 9, rEy: -24, rHx: 16, rHy: -23, wa: 6, lEx: -8, lEy: -18, lHx: -13, lHy: -19, wb: -160 });
  add('on', { lean: 7, drop: 6, tip: 12, rEx: 9, rEy: -19, rHx: 13, rHy: -13, wa: 58, lEx: -8, lEy: -20, lHx: -13, lHy: -24, wb: -146 });
  add('past', { lean: 2, drop: 1, tip: 6, rEx: 4, rEy: -17, rHx: 6, rHy: -11, wa: 96, lEx: -4, lEy: -17, lHx: -6, lHy: -11, wb: 88 });
  return P;
})();
// (whose cuts: the same order as in ckTracks. One of them only walks past on the eleventh)
const CK_WHO = [[7, 10, 13, 15, 16], [6, 9, 12, 16]];
function ckGiantAt(i, s) {
  let p = CKQ.rest; const m = (q, k) => (k <= 0 ? p : k >= 1 ? q : poseMix(p, q, k)); if (i) { const T = CK_MID.bell + 10; if (s > T - 0.6 && s < T + 1) p = m(CKQ.past, smooth(clamp((s - T + 0.6) / 0.3, 0, 1)) * (1 - smooth(clamp((s - T - 0.45) / 0.3, 0, 1)))); }
  for (const T of CK_WHO[i]) { const last = T === CK_MID.all, g = last ? 0.72 : 0.55; if (s < T - g) break; p = m(CKQ.back, smooth(clamp((s - T + g) / (last ? 0.5 : 0.36), 0, 1))); if (s > T - 0.1) p = m(CKQ.cut, Math.pow(clamp((s - T + 0.1) / 0.1, 0, 1), 1.6)); if (s > T) p = m(CKQ.on, easeOut(clamp((s - T) / 0.22, 0, 1))); if (!last && s > T + 0.4) p = m(CKQ.rest, smooth(clamp((s - T - 0.4) / 0.34, 0, 1))); }
  return p;
}
const ckGiantX = x => CKB2.x + (x - 264) * CKN.k;
{
  const G = CKN.g, W = 520, H = 330, OX = 260, OY = 318;
  const TONE = [
    { base: '#070912', rim: '#86a6e4', dim: '#141c36', hair: '#b4c3e4', hairD: '#7282b2', hairL: '#e9f0ff', face: '#3d4874', faceL: '#6474ac', cuff: '#e8eefc', steel: '#0a0d18', edge: '#ffffff', back: '#4c5b88', line: '#c4d2f4' },
    { base: '#b3c2e2', rim: '#f2f6ff', dim: '#7486b8', hair: '#090c16', hairD: '#03040a', hairL: '#33446f', face: '#d9d4e2', faceL: '#ffffff', cuff: '#0a0c14', steel: '#c3d0ec', edge: '#f8faff', back: '#5a6c9c', line: '#0a0c14' } ];
  const cap = (a, b, ra, rb) => { const t = Math.atan2(b.y - a.y, b.x - a.x), P = []; for (let i = 0; i <= 7; i++) { const w = t + Math.PI / 2 + Math.PI * i / 7; P.push([a.x + Math.cos(w) * ra, a.y + Math.sin(w) * ra]); } for (let i = 0; i <= 7; i++) { const w = t - Math.PI / 2 + Math.PI * i / 7; P.push([b.x + Math.cos(w) * rb, b.y + Math.sin(w) * rb]); } return P; };
  const rib = (L, w) => { const A = [], B = []; for (let i = 0; i < L.length; i++) { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = w(i / (L.length - 1)), nx = -(b.y - a.y) / d * k, ny = (b.x - a.x) / d * k; A.push([L[i].x + nx, L[i].y + ny]); B.unshift([L[i].x - nx, L[i].y - ny]); } return A.concat(B); };
  const mov = (P, dx, dy) => P.map(([x, y]) => [x + dx, y + dy]);
  function ckGiantPaint(p, cl, st, tone) {
    const c = st.c || (st.c = document.createElement('canvas')); if (c.width !== W) { c.width = W; c.height = H; } const q = c.getContext('2d'); q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = false; const C = TONE[tone], R = saRig(p), px = P => P.map(([x, y]) => [OX + x * G, OY + y * G]), fill = (P, col) => ckPoly(q, px(P), col);
    // a part of her: lit along the side that's toward the lamp, dark along the other one
    const part = (P, base, lit, dark, k = 0.26) => { fill(mov(P, -k * 0.9, k * 0.5), dark); fill(mov(P, k, -k * 0.8), lit); fill(P, base); };
    const body = P => part(P, C.base, C.rim, C.dim), at = (h, ang) => { const a = ang * D2R, x = Math.cos(a), y = Math.sin(a); return (l, w) => [h.x + x * l - y * w, h.y + y * l + x * w]; };
    const sword = (h, ang, sc) => { const f = at(h, ang), B = SA_BLADE * sc; fill([f(-4.4, -0.55), f(1, -0.55), f(1, 0.55), f(-4.4, 0.55)], C.cuff); fill([f(1.4, -1.25), f(B * 0.84, -1.05), f(B, 0.15), f(B * 0.84, 1.15), f(1.4, 1.25)], C.back); fill([f(1.4, -0.95), f(B * 0.84, -0.8), f(B - 0.6, 0.15), f(B * 0.84, 0.8), f(1.4, 0.9)], C.steel); fill([f(1.4, 0.72), f(B * 0.84, 0.62), f(B, 0.15), f(B * 0.84, 1.15), f(1.4, 1.25)], C.edge); fill([f(3, -0.24), f(B * 0.66, -0.2), f(B * 0.66, 0), f(3, -0.02)], C.back); fill([f(0.8, -3), f(1.7, -3), f(1.7, 3), f(0.8, 3)], C.cuff); };
    const arm = (s, e, h) => { body(cap(s, e, 1.95, 1.45)); body(cap(e, h, 1.5, 1.1)); const a = Math.atan2(h.y - e.y, h.x - e.x), k = { x: h.x - Math.cos(a) * 1.9, y: h.y - Math.sin(a) * 1.9 }; fill(cap(k, { x: k.x + Math.cos(a) * 0.7, y: k.y + Math.sin(a) * 0.7 }, 1.42, 1.36), C.cuff); part(cap(h, { x: h.x + Math.cos(a) * 0.8, y: h.y + Math.sin(a) * 0.8 }, 1.12, 0.95), C.base, C.rim, C.dim, 0.18); };
    const sh = { x: (R.sR.x + R.sL.x) / 2, y: (R.sR.y + R.sL.y) / 2 }, hip = { x: 0, y: R.hipY }, sN = { x: sh.x - 4, y: sh.y + 1.6 }, sF = { x: sh.x + 3.8, y: sh.y + 1.2 }, TN = saTurn(R.hand, p.wa), TF = saTurn(R.handL, p.wb), back = Math.cos(TN.a * D2R) < -0.45 && R.hand.x < 0;
    // the arm that's farther off, and what's in it
    sword(R.handL, TF.a, TF.s); arm(sF, R.elL, R.handL);
    // the long part of her hair, and her coat's tails
    const hd = { x: sh.x + 0.9 + p.lean * 0.12, y: sh.y - 6.6 }, tip = (p.tip || 0) * 0.55 * D2R, ct = Math.cos(tip), sn = Math.sin(tip), hx = ([x, y]) => [hd.x + ct * x - sn * y, hd.y + sn * x + ct * y];
    if (cl) { const dx = hd.x - 3.4 - cl.hair0[0].x, dy = hd.y + 1.5 - cl.hair0[0].y; for (const i of [3, 2, 1, 0]) { const L = cl['hair' + i].map((o, j) => ({ x: o.x + dx - i * 0.5, y: o.y + dy + (i - 1) * 0.7 + j * 0.5 })); part(rib(L, u => (1.5 - i * 0.12) * Math.pow(1 - u, 0.7) + 0.06), i & 1 ? C.hairD : C.hair, C.hairL, C.hairD, 0.2); } for (const n of ['tail2', 'tail']) part(rib(cl[n], u => 2.6 + 2.2 * u), C.base, C.cuff, C.dim, 0.24); }
    if (back) sword(R.hand, TN.a, TN.s);
    // her coat, with its line down the front, a belt, and a collar that stands up
    body([[hip.x - 5.4, hip.y + 12], [hip.x - 3.2, hip.y - 1], [sh.x - 5, sh.y + 6], [sh.x - 6.1, sh.y + 1.8], [sh.x - 4.6, sh.y - 0.4], [sh.x - 1.8, sh.y - 1.6], [sh.x + 2, sh.y - 1.6], [sh.x + 4.8, sh.y - 0.4], [sh.x + 5.8, sh.y + 1.6], [sh.x + 4.6, sh.y + 6], [hip.x + 3, hip.y - 1], [hip.x + 5.6, hip.y + 12]]);
    fill([[sh.x + 1.5, sh.y], [sh.x + 2.1, sh.y], [hip.x + 1.3, hip.y], [hip.x + 2.4, hip.y + 12], [hip.x + 1.7, hip.y + 12], [hip.x + 0.8, hip.y]], C.line); fill([[hip.x - 3.3, hip.y - 1.6], [hip.x + 3.1, hip.y - 1.6], [hip.x + 3.3, hip.y - 0.4], [hip.x - 3.5, hip.y - 0.4]], C.cuff); fill([[sh.x - 5.2, sh.y + 4.2], [sh.x + 4.9, sh.y + 4.2], [sh.x + 4.8, sh.y + 4.7], [sh.x - 5.1, sh.y + 4.7]], C.line);
    // her head: the hair behind, a face in between, the locks in front of it
    part([[-4.6, 5.6], [-5.6, 1.6], [-5.2, -2.4], [-3.2, -5], [0.2, -5.9], [3, -4.9], [4.2, -2.6], [2, 1], [0, 4.6], [-1.4, 6.6], [-2.6, 4.8], [-3.8, 7.4]].map(hx), C.hair, C.hairL, C.hairD, 0.2);
    part([[0, -3], [3.5, -2.6], [3.8, -0.8], [4.6, 0.8], [3.9, 1.2], [3.8, 2.4], [2.6, 3.7], [0.6, 3.4], [-0.6, 1]].map(hx), C.face, C.faceL, C.face, 0.16); fill([[1.7, -0.35], [3.7, -0.75], [3.8, 0.05], [2, 0.5]].map(hx), tone ? '#0a0a14' : '#ffffff');
    part([[-5.2, -1.6], [-3, -4.8], [0.2, -5.9], [3.2, -4.8], [4.7, -2.4], [4.6, -0.5], [3.7, -1.9], [2.9, -0.2], [1.9, -1.8], [1.2, 1.4], [0.5, 4.4], [-0.5, 1.6], [-1.6, 5.6], [-2.6, 2.4], [-4.2, 5], [-5.4, 1.4]].map(hx), C.hair, C.hairL, C.hairD, 0.2); fill([[-4, -2], [-2.2, -4.1], [0.4, -4.9], [2.9, -3.9], [2, -3.5], [0.2, -4], [-1.7, -3.2], [-3.3, -0.9]].map(hx), C.hairL);
    body([[sh.x - 3.6, sh.y + 0.6], [sh.x - 3.4, sh.y - 3.4], [sh.x - 0.4, sh.y - 1.4], [sh.x + 0.6, sh.y + 1.4]]); body([[sh.x + 1.2, sh.y + 1], [sh.x + 1.6, sh.y - 1.6], [sh.x + 4, sh.y - 3.2], [sh.x + 3.8, sh.y + 0.6]]);
    if (!back) sword(R.hand, TN.a, TN.s); arm(sN, R.elR, R.hand); part(cap({ x: sN.x - 0.5, y: sN.y + 0.3 }, { x: sN.x + 0.6, y: sN.y - 0.1 }, 2.15, 1.95), C.base, C.rim, C.dim, 0.2); fill(cap({ x: sN.x - 1.7, y: sN.y - 1.2 }, { x: sN.x + 1.5, y: sN.y - 1.6 }, 0.26, 0.26), C.cuff);
    const E = hx([3, -0.2]); st.eye = [E[0] * G, E[1] * G]; st.ox = -OX; st.oy = -OY; return st;
  }
  globalThis.ckGiant = ckGiantPaint;
  // what's left in the air of one of their cuts: from where the blade began to where it is
  function sweep(q, S, i, s, tone, fl) {
    const w = S.w[i], tr = w.tr; if (!tr) return; for (const T of CK_WHO[i]) {
      const L = T === CK_MID.all ? 0.5 : 0.3; if (s < T - 0.1 || s > T + L) continue; const to = Math.min(s, T + 0.05), out = clamp((s - T - 0.05) / (L - 0.05), 0, 1), A = [], B = [], C = [], n = 18, dir = fl ? -1 : 1;
      for (let j = 0; j <= n; j++) { const tj = lerp(T - 0.1, to, j / n), p = ckGiantAt(i, tj), R = saRig(p), a = p.wa * D2R, X = ckGiantX(arAt(tr.X, 'x', tj, w.x)), at = l => [X + dir * (R.hand.x + Math.cos(a) * l) * G, CKN.foot + (R.hand.y + Math.sin(a) * l) * G], k = Math.sin(Math.PI * Math.min(1, 0.06 + 0.94 * j / n) * 0.62); A.push(at(SA_BLADE + 0.6)); B.unshift(at(SA_BLADE - (21 * k) * (1 - out) - 0.4)); C.unshift(at(SA_BLADE - (7.5 * k) * (1 - out * 0.85))); }
      const cut = P => (out > 0 ? P.slice(Math.round(out * n * 0.8)) : P), a = cut(A), nB = a.length, b = B.slice(0, nB), c = C.slice(0, nB); if (nB < 3) continue; const run = (P, col, m) => { for (let j = 1; j < P.length; j++) ckLine(q, ...P[j - 1], ...P[j], col, m); }; q.save(); q.globalAlpha = 0.5 * (1 - out); ckPoly(q, a.concat(b), tone ? '#05060d' : '#7fa8f4'); q.globalAlpha = 1 - out * out; ckPoly(q, a.concat(c), tone ? '#05060d' : '#dbe7ff'); if (tone) { q.globalAlpha = 1 - out; run(a, '#ffffff', 2); run(c, '#9cb9e6', 1); } else { q.globalAlpha = 1 - out; run(a, '#ffffff', 2); } q.restore();
    }
  }
  const big = [{}, {}], fake = [null, null];
  function giants(q, v, Z, t, e) {
    const S = v.ckS, s = Z.s; if (!S.w || !Z.on) return; const al = smooth(clamp((s - CKN.show) / 0.6, 0, 1)) * (e < 0 ? 1 : 1 - smooth(clamp((e - 0.55) / 0.45, 0, 1))); if (al <= 0.02) return; const sway = Math.sin(t * 1.7) * 1.2, L = [0, 1].map(i => { const w = S.w[i], T = CK_WHO[i].find(T => s > T - 0.62 && s < T + 0.45); return { i, w, busy: T != null, X: ckGiantX(w.px ?? w.x), tone: (S.over ? 1 : 0) ^ i }; }).sort((a, b) => a.busy - b.busy);
    for (const o of L) {
      const { i, w, X, tone } = o, p = Object.assign({}, ckGiantAt(i, s)); if (!o.busy) { p.rHy += sway * 0.35; p.lHy += sway * 0.3; p.tip += sway * 0.6; } if (S.over !== undefined) p.wh = tone; const B = fake[i] && fake[i].F === View.F ? fake[i] : (fake[i] = { F: View.F, art: ART.arSable, x: 0, y: 0, lift: 0, cl: null }); B.x = w.x; B.y = w.y; B.lift = 0; const cl = View.clothOf(B, p, t), key = tone + '|' + Object.values(p).map(n => Math.round(n * 5)).join() + '|' + (cl ? cl.key : '');
      if (big[i].key !== key) { big[i].key = key; ckGiantPaint(p, cl || clothRest(ART.sableGC.cloth(p, 0)), big[i], tone); } const st = big[i], fl = w.fl > 0.5; q.save(); q.globalAlpha = al; q.translate(Math.round(X), CKN.foot); if (fl) q.scale(-1, 1); q.drawImage(st.c, st.ox, st.oy); q.restore(); sweep(q, S, i, s, tone, fl);
      // her eyes, half a second before she comes
      for (const T of CK_WHO[i]) { const u = (s - T + CKN.eyes + 0.06) / 0.42; if (u <= 0 || u >= 1) continue; const r = Math.round(15 * Math.sin(Math.PI * Math.pow(u, 0.7))), ex = Math.round(X + (fl ? -1 : 1) * st.eye[0]), ey = Math.round(CKN.foot + st.eye[1]); q.fillStyle = '#ffd97a'; q.fillRect(ex - r, ey, 2 * r + 1, 1); q.fillRect(ex, ey - r, 1, 2 * r + 1); q.fillStyle = '#fff6d8'; const m = r >> 1; q.fillRect(ex - m, ey - 1, 2 * m + 1, 3); q.fillRect(ex - 1, ey - m, 3, 2 * m + 1); q.fillStyle = '#ffffff'; q.fillRect(ex - 2, ey - 2, 5, 5); }
    }
  }
  // ---------------------------------------------------------------- the clock itself
  const WORD = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'], WIDE = { I: 0.36, V: 0.8, X: 0.8 };
  function number(q, K, n, row, al, dy = 0) { if (al <= 0.02) return; const W = WORD[n], w = [...W].reduce((s, c) => s + WIDE[c], 0) * CKB2.LH; let x = CKB2.x - w / 2; q.save(); q.globalAlpha = al; for (const c of W) { const m = WIDE[c] * CKB2.LH; q.drawImage(K.letters, 'IVX'.indexOf(c) * CKB2.LW, row * (CKB2.LH + 8), CKB2.LW, CKB2.LH + 8, Math.round(x + m / 2 - CKB2.LW / 2), CKB2.y - 44 + dy, CKB2.LW, CKB2.LH + 8); x += m; } q.restore(); }
  // one of the cuts in it, coming in along itself
  function slit(q, a, off, u, dir, d) { const c = Math.cos(a * D2R), s = Math.sin(a * D2R), h = Math.sqrt(CKB2.R * CKB2.R - off * off), l0 = -h, l1 = lerp(-h, h, u), at = (l, w) => [CKB2.x + (c * l) * 1 - s * (off + w), CKB2.y + s * l + c * (off + w)], A = dir > 0 ? [l0, l1] : [-l0, -l1], hot = 1 - clamp(d / 0.5, 0, 1); if (hot > 0.3) { ckLine(q, ...at(A[0], -1), ...at(A[1], -1), '#cfe2ff', 1); ckLine(q, ...at(A[0], 1), ...at(A[1], 1), '#cfe2ff', 1); } ckLine(q, ...at(A[0], 1.5), ...at(A[1], 1.5), '#04060c'); ckLine(q, ...at(A[0], 0), ...at(A[1], 0), hot > 0 ? '#ffffff' : '#b9cff4', hot > 0.5 ? 2 : 1); }
  CKW.deep = (q, t, W) => {
    const v = ckV(), K = FIELDS.arclock.parts; if (!v || !v.ckS || !K || !K.dial) return; const Z = ckMid(v); if (Z.done) { q.drawImage(K.bare, CKB2.fx - 94, CKB2.fy - 94); return; } if (Z.k <= 0 && Z.brk == null) return;
    const now = View.F.t, e = Z.brk == null ? -1 : now - Z.brk, apart = e > CKN.wait ? e - CKN.wait : -1, k = Z.k, R = CKB2.R, sc = Math.pow(CKB2.fr / R, 1 - k), x = lerp(CKB2.fx, CKB2.x, k), y = lerp(CKB2.fy, CKB2.y, k), n = R + 3;
    // the works go dark behind it
    q.fillStyle = `rgba(3,5,13,${0.86 * Math.min(1, k * 1.6) * (apart < 0 ? 1 : 1 - smooth(clamp((apart - 1.2) / 1.2, 0, 1)))})`; q.fillRect(-20, -20, 700, 420); if (apart >= 0) { q.save(); q.globalAlpha = smooth(clamp((apart - 0.7) / 1.2, 0, 1)); q.drawImage(K.bare, CKB2.fx - 94, CKB2.fy - 94); q.restore(); }
    if (apart < 0) {
      q.save(); q.globalAlpha = Math.min(1, k * 7); q.imageSmoothingEnabled = sc < 0.995; q.drawImage(K.dial, x - n * sc, y - n * sc, 2 * n * sc, 2 * n * sc);
      if (W.lit) { const m = clamp(W.lit, 0, 12), al = q.globalAlpha * (W.litA ?? 1); if (m >= 12) { q.globalAlpha = al; q.drawImage(K.gold, x - n * sc, y - n * sc, 2 * n * sc, 2 * n * sc); } else for (let i = 1; i <= Math.ceil(m); i++) { const a0 = (i * 30 - 15 - 90) * D2R, a1 = (i * 30 + 15 - 90) * D2R; q.save(); q.globalAlpha = al * (i <= m ? 1 : m % 1); q.beginPath(); q.moveTo(x, y); q.arc(x, y, R * sc, a0, a1); q.closePath(); q.clip(); q.drawImage(K.gold, x - n * sc, y - n * sc, 2 * n * sc, 2 * n * sc); q.restore(); } }
      q.restore(); q.imageSmoothingEnabled = false;
      // a stroke: its light goes out over the glass, and its number's there
      if (Z.n) { const d = Z.d; if (d < 0.8) for (const [o, w, a] of [[0, 3, 0.8], [0.07, 1, 0.5]]) { const u = (d - o) / 0.72; if (u > 0 && u < 1) { const r = lerp(R * 0.37, R * 0.98, 1 - Math.pow(1 - u, 2)); ckRing(q, CKB2.x, CKB2.y, r, r, Z.n === 12 ? '#fff0be' : '#d2e2fa', a * (1 - u), w); } } const last = Z.n === 12, dy = d < 0.12 ? -Math.round(5 * (1 - d / 0.12)) : 0; if (last) { number(q, K, 12, 1, 1); number(q, K, 12, 0, 1 - smooth(clamp((d - 0.15) / 0.6, 0, 1))); } else { number(q, K, Z.n, 2, 1, dy); number(q, K, Z.n, 1, 1 - smooth(clamp((d - 0.3) / 0.65, 0, 1)), dy); number(q, K, Z.n, 0, 1 - clamp((d - 0.04) / 0.2, 0, 1), dy); } }
      // the cuts in it so far
      const C = Z.cut || (Z.cut = { c: Object.assign(document.createElement('canvas'), { width: 2 * n, height: 2 * n }), n: 0 }); CK_MID.on.forEach((m, i) => { const d = Z.s - ckStroke(m), o = [...CKB2.cuts[i], clamp((d + 0.03) / 0.08, 0, 1), i & 1 ? 1 : -1, d]; if (d > 0.6 && C.n === i) { const g = C.c.getContext('2d'); g.save(); g.translate(n - CKB2.x, n - CKB2.y); slit(g, ...o); g.restore(); C.n = i + 1; } if (d > -0.03 && i >= C.n) slit(q, ...o); }); if (C.n) q.drawImage(C.c, CKB2.x - n, CKB2.y - n); if (e >= 0) CKB2.last.forEach((c, i) => slit(q, ...c, clamp((e + 0.03) / 0.09, 0, 1), i ? 1 : -1, e * 0.5));
    } else {
      // it comes apart: first the pieces only slip, then the bottom ones go, and the rest after them
      K.list.forEach(([sx, sy, w, h, cx, cy], i) => { const r0 = hash2(i, 1, 616), r1 = hash2(i, 2, 616) - 0.5, wait = 0.1 + 0.55 * clamp((CKB2.R * 0.75 - cy) / (2 * CKB2.R), 0, 1) + 0.18 * r0, d = apart - wait, u = Math.max(0, d), slip = Math.min(1, apart / 0.14), X = CKB2.x + cx + (cx * 0.022 + r1 * 3) * slip + (cx * 0.28 + r1 * 30) * u, Y = CKB2.y + cy + 2 * r0 * slip + 330 * u * u; if (Y - h > 230) return; q.save(); q.translate(Math.round(X), Math.round(Y)); q.rotate(r1 * 1.5 * u); q.drawImage(K.bits, sx, sy, w, h, -Math.round(w / 2), -Math.round(h / 2), w, h); q.restore(); });
    }
    giants(q, v, Z, t, e);
  };
  // the floor's in the same light, everything else a bit darker
  const see0 = CKW.see; CKW.see = t => { const S = see0(t), v = ckV(), Z = v && v.ckS && v.ckS.mid; if (!S || !Z || Z.F !== View.F) return S; const e = Z.brk == null ? -1 : View.F.t - Z.brk - CKN.wait; S.night = Z.done ? 0 : Math.min(1, Z.k * 1.3) * (e < 0 ? 1 : 1 - smooth(clamp((e - 0.9) / 1.2, 0, 1))); if (S.night > 0) S.dark = Math.min(S.dark || 0, 0.42 * (1 - S.night)); if (Z.brk != null) S.split = null; return S; };
  // at twelve: for as long as a blink it's all the other way round, black for white. Then a long cut from each of them through everybody
  const A = FIELD_ANIM.arclock, glow0 = A.glow, front0 = A.front, midNow = () => { const v = ckV(), Z = v && v.ckS && v.ckS.mid; return Z && Z.F === View.F && Z.brk != null ? View.F.t - Z.brk : -1; };
  A.glow = function (g, t) { if (glow0) glow0.call(this, g, t); const e = midNow(); if (e >= 0 && e < 0.085 && Settings.motion !== 'reduced') { g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(-60, -60, 780, 500); g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(-60, -60, 780, 500); g.restore(); } };
  A.front = function (q, t) {
    if (front0) front0.call(this, q, t); const e = midNow(); if (e < 0.02 || e > 0.75) return; const o = e < 0.3 ? 1 : 1 - smooth(clamp((e - 0.3) / 0.4, 0, 1)); for (const [ang, tone] of [[-17, 0], [17, 1]]) { const a = ang * D2R, c = Math.cos(a), s = Math.sin(a), at = (l, w) => [262 + c * l - s * w, 262 + s * l + c * w], lens = (W) => { const P = [], Q = []; for (let i = 0; i <= 16; i++) { const l = i / 8 - 1, w = Math.pow(1 - l * l, 0.7) * W; P.push(at(l * 400, w)); Q.unshift(at(l * 400, -w)); } return P.concat(Q); }; ckPoly(q, lens(6.5 * o + 0.4), tone ? '#0a0c14' : '#ffffff'); if (o > 0.2) ckPoly(q, lens(4 * o), tone ? '#ffffff' : '#05060d'); }
  };
}
// ---------------------------------------------------------------- what it sounds like
Object.assign(SOUNDS, {
  // something as big as a cathedral coming nearer · one of the giants' swords · her eyes · all of it coming down
  ckNearer(S, t) { S.tone(t, 2.6, { type: 'sawtooth', f0: 34, f1: 58, gain: 0.1, attack: 1.9 }); S.noise(t, 2.5, { filter: 'lowpass', f0: 160, f1: 620, q: 0.8, gain: 0.3, attack: 2 }); S.tone(t + 0.3, 2.2, { type: 'sine', f0: 65, f1: 98, gain: 0.12, attack: 1.5 }); S.ring(t + 2.35, { f: 65, dur: 2.6, gain: 0.1, parts: [1, 2, 3, 4.2] }); S.thump(t + 2.35, { f0: 80, f1: 24, dur: 0.7, gain: 0.5 }); },
  ckGreat(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.swish(t, { dur: 0.34, f0: 90 * k, fp: 900 * k, f1: 160 * k, q: 0.7, gain: 0.62 * g, peak: 0.42 }); S.noise(t + 0.1, 0.5, { filter: 'lowpass', f0: 700 * k, f1: 70, gain: 0.26 * g, attack: 0.02 }); S.ring(t + 0.13, { f: 466 * k, dur: 1.1, gain: 0.04 * g, parts: [1, 2.76, 5.4] }); },
  ckEyes(S, t, o = {}) { const g = o.g || 1, k = o.k || 1; S.ring(t, { f: 1980 * k, dur: 0.5, gain: 0.055 * g, parts: [1, 1.5, 2.9] }); S.tone(t, 0.3, { type: 'sine', f0: 990 * k, f1: 1480 * k, gain: 0.03 * g, attack: 0.05 }); },
  ckApart(S, t) { S.thump(t, { f0: 90, f1: 22, dur: 1, gain: 0.6 }); S.noise(t, 1.9, { filter: 'lowpass', f0: 900, f1: 90, gain: 0.34, attack: 0.04 }); for (let i = 0; i < 26; i++) { const u = 1.9 * Math.pow(i / 26, 1.25); S.ring(t + 0.05 + u, { f: 640 + 290 * ((i * 7) % 13), dur: 0.3, gain: 0.028 * (1 - i / 34), parts: [1, 2.6, 4.1] }); if (i % 3 === 0) S.thump(t + 0.1 + u, { f0: 130 - 2 * i, f1: 36, dur: 0.3, gain: 0.22 }); } },
});
