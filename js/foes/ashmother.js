'use strict';
// THE ASH MOTHER, look C "Three Tails" (the user's pick, 2026-12-12): her body and her copies', and how they stand, take a
// hit and move. Her moves are in ashmother-moves.js; effects, sounds, entrance and fall in ashmother-fx.js.
//
// Long, low and quick: near black, a pale mask of ash on her face, the near ear torn half away, ember eyes, and three long
// plumes of ash behind her. A copy is the same body in plain ash: dark eyes, both ears, one tail, no shadow, coming apart
// at the back.
//
// A sculpted body (js/monsters-gc.js) on a flat skeleton, art pixels from her feet, x forward (drawn facing left), y down.
// Pose channels: adv jy (View's own) | lean (nose down) crouch bx | neck head hyaw jaw ear (laid back) | yaw (which way she
// faces: 20 toward the party, 200 away) | fn ff hn hf (near and far fore and hind paw, forward) and L: up | gal (how much of
// a gallop; gait follows the ground covered) | tail tailC fan (the tails' angle, curl and spread) t0 t2 (how much of each
// outer tail there is) | mane (how far it stands) wind | lit (her eyes) | shk (the shake, nose to tail) | ash (come apart)
// snow (ash settled on her) | q (her clock)

const AM_EMB = ['#4a1006', '#b8380e', '#ff7a1e', '#ffc050', '#fff2c8'].map(PK);
const AM_GREY = ['#17161a', '#262529', '#38363a', '#4d4a4c', '#656160', '#807b77', '#9c9690'], AM_ASHR = ['#2c2a2e', '#474448', '#68635f', '#8e867c', '#b6ad9c', '#dcd4c0'];
const amKitOf = (hide, low, cp) => ({ tilt: 0.5,
  pal: {
    hide: [hide, 'body', 1], low: [low, 'body', 1], ash: [AM_ASHR, 'veil', 1],
    claw: [cp ? ['#1c1a1c', '#302e30', '#484648', '#605e60'] : ['#030203', '#0c0a0b', '#1b1719', '#322c2e', '#544a4a'], 'iron'],
    skin: [cp ? ['#1c1a1c', '#2c2a2c', '#3e3c3e'] : ['#1a0908', '#36130f', '#5c231a', '#84382a'], 'body', 5],
    maw: [cp ? ['#0c0b0c', '#1a181a', '#2a282a'] : ['#2a0606', '#5c120a', '#9a2c12', '#d85a20'], cp ? 'body' : 'fire', 9],
    fire: [['#4a1006', '#a02c0c', '#e8601c', '#ff9a38', '#ffd070', '#fff4cc'], 'fire', 9],
    nose: [['#020203', '#08070a', '#131116', '#262229'], 'iron'],
  },
  light: { eye: '#ffd070', glow: '#ff6a1c' } });
const AMB = { hide: ['#040405', '#0b0b0f', '#16151b', '#24222b', '#363240', '#504a5a', '#746c7c'], low: ['#020203', '#08070a', '#121015', '#1e1c22', '#302c34'],
  hip: [-27, -46], hipR: 9.6, mid: [-5, -46, 7.6], sh: [18, -44], chestR: 12.2, hump: 5.5, fl: [20, 25], hl: [20, 20, 14], r: [5.8, 3.2, 2.3, 3.2], nk: [25, -49], nkA: 28, nkL: 22, nkR: [7.8, 5], hs: 1.6, mz: 1.32, ear: 1.3, dz: 6.5 };
AMB.kit = amKitOf(AMB.hide, AMB.low, 0); AMB.ck = amKitOf(AM_GREY, AM_GREY.slice(0, 5), 1);
AMB.hairS = AMB.hide.map(PK); AMB.cpS = AM_GREY.map(PK); AMB.ashS = AM_ASHR.map(PK);

// ---------------------------------------------------------------- the skeleton
// a gallop: the hind pair drives, the fore pair reaches, the spine folding and stretching between
function amGal(p) {
  const g = p.gal || 0, O = [0, 0]; if (g < 0.02) return { fn: O, ff: O, hn: O, hf: O, lean: 0, y: 0, neck: 0, tail: 0 };
  const ph = (p.gait || 0) * Math.PI * 0.75, f = (q, r, h) => [Math.cos(q) * r * g, Math.max(0, Math.sin(q)) * h * g];
  return { fn: f(ph, 22, 13), ff: f(ph - 0.6, 22, 13), hn: f(ph + 2.5, 20, 11), hf: f(ph + 2, 20, 11), lean: Math.sin(ph - 0.3) * 6 * g, y: -Math.max(0, Math.sin(ph + 0.9)) * 6 * g, neck: -Math.sin(ph - 0.6) * 9 * g, tail: Math.sin(ph - 1.2) * 11 * g };
}
function amRig(p) {
  const D = AMB, T = q => ({ x: -q.x, y: q.y }), gal = amGal(p), shk = p.shk || 0, w = p.q * 40, lean = p.lean + gal.lean + 2 * shk * Math.sin(w - 1), a = lean * D2R, c = Math.cos(a), s = Math.sin(a), hx = D.hip[0], hy = D.hip[1];
  const B = (x, y) => { const dx = x - hx, dy = y - hy; return { x: p.bx + hx + dx * c - dy * s, y: hy + dx * s + dy * c + p.crouch + gal.y }; };
  const N0 = B(D.nk[0], D.nk[1]), na = (D.nkA + p.neck + gal.neck - lean * 0.6) * D2R, N1 = { x: N0.x + Math.cos(na) * D.nkL, y: N0.y - Math.sin(na) * D.nkL };
  const hw = (p.head - gal.neck * 0.6) * D2R, hc = Math.cos(hw), hs = Math.sin(hw), k = D.hs;
  const H = (x, y) => ({ x: N1.x + (x * hc + y * hs) * k, y: N1.y + (-x * hs + y * hc) * k });
  return { D, T, B, N0, N1, H, na, gal, hyaw: p.hyaw + 30 * shk * Math.sin(w), yaw: p.yaw + 9 * shk * Math.sin(w - 1.4) };
}
const amRump = R => R.B(AMB.hip[0] - AMB.hipR * 0.8, AMB.hip[1] - AMB.hipR * 0.3);
// a tail: from the rump out, a wave running down it; k how much of it there is
function amTail(p, R, j, k) {
  const w = p.q * 1.4 + j * 1.9, sh = (p.shk || 0) * 16, n = 13, l = 6 * (0.3 + 0.7 * k), a = [222, 186, 150][j] + (j - 1) * -(p.fan || 0) + p.tail + R.gal.tail + Math.sin(p.q * 1.6 - j * 1.3) * 5 + sh * Math.sin(p.q * 40 - 3 - j), t = [-13.5, -10.5, -9][j] + p.tailC, o = [amRump(R)];
  const wr = clamp(p.wrap || 0, 0, 1), a1 = lerp(a, [176, 184, 166][j], wr), t1 = lerp(t, [-31, -27, -35][j], wr), back = 2.1 * (1 - wr);          // (p.wrap: laid up over her back, round to her nose)
  for (let i = 0; i < n; i++) { const r = (Math.max(a1 + t1 * i, lerp(-400, -8 - j * 5, wr)) + (i > n * 0.62 ? -t1 * back * (i - n * 0.62) : 0) + Math.sin(i * 0.75 - w) * [9, 8, 7][j] * (i / n)) * D2R, b = o[i], y = b.y - Math.sin(r) * l; o.push({ x: b.x + Math.cos(r) * l, y: Math.min(-2, y) }); }
  return o;
}
// places on her, from her feet as drawn (x left toward the party), turned as the sculptor turns her (as dkSpot, drake.js)
function amSpot(p, name) {
  const R = amRig(p), D = R.D, hd = name === 'mouth' || name === 'eye' || name === 'nose', jl = 11.4 * D.mz;
  const q = name === 'mouth' ? R.H(jl * 0.8, 3.4) : name === 'nose' ? R.H(jl, 1.8) : name === 'eye' ? R.H(4.2, -0.5) : name === 'rump' ? amRump(R) : name === 'tail0' ? amTail(p, R, 0, 1)[8] : name === 'tail2' ? amTail(p, R, 2, 1)[8] : name === 'back' ? R.B(-4, -56) : name === 'chest' ? R.B(D.sh[0] + 4, D.sh[1]) : { x: 0, y: -40 };
  let X = -q.x, d = name === 'eye' ? 3.6 * D.hs : 0; if (hd) { const h = R.hyaw * D2R, n = -R.N1.x, rx = X - n, d0 = d; X = n + rx * Math.cos(h) + d0 * Math.sin(h); d = -rx * Math.sin(h) + d0 * Math.cos(h); }
  const y = R.yaw * D2R, c = Math.cos(y), s = Math.sin(y); return { x: X * c + d * s, y: q.y + (d * c - X * s) * 0.5 };
}

// ---------------------------------------------------------------- the drawing
function amDraw(p, st, o, cp) {
  if (p.ash >= 2) { st.c = null; st.w = 0; return; }
  const R = amRig(p), { D, T, B, N0, N1, H, gal } = R, hs = D.hs, q0 = p.q, shk = p.shk || 0;
  st.noSh = cp || p.ash > 0.6;          // (a copy has no shadow)
  scStart(st, cp ? D.ck : D.kit, [-150, -175, 160, 22], Math.floor(q0 * 12), R.yaw);
  const M = scM(), P = scPoint(T, 0.5), PH = scHead(T, 0.5, N1, R.hyaw), dir = (a, b) => M.norm(M.sub(b, a));
  const br = 1 + 0.03 * Math.sin(q0 * 2.4), [r0, r1, r2, r3] = D.r, hide = 'hide';
  const paw = (w, t, d) => {
    M.mass(P(w, d), P(t, d), r3 * 0.9, r3, 'low'); const f = dir(P(w, d), P(t, d));
    for (let i = -1; i <= 1; i++) { const a = P({ x: t.x + 0.6, y: t.y + r3 * 0.3 }, d + i * r3 * 0.6); M.ball(a, r3 * 0.52, 'low'); M.horn(a, f, M.norm({ x: f.x, y: f.y, u: f.u - 0.8 }), r3 * 1.35, r3 * 0.26, 'claw', 3, 1.5); }
  };
  const fore = (d, dx, off, up) => {
    const sh = B(D.sh[0] + dx + 1, D.sh[1] + D.chestR * 0.45), g = { x: D.sh[0] + dx + 1 + off, y: -up }, wr = { x: g.x - 1 - up * 0.35 + Math.max(0, off) * -0.22, y: g.y - D.fl[1] * 0.36 }, el = ewIK(sh, wr, D.fl[0], D.fl[1] * 0.66, -1);
    M.mass(P(B(D.sh[0] + dx - 4, D.sh[1] - D.chestR * 0.5), d * 0.7), P(sh, d), r0 * 1.05, r0, hide);
    M.mass(P(sh, d), P(el, d), r0, r1 * 1.15, hide); M.mass(P(el, d), P(wr, d), r1, r2, 'low'); M.ball(P(wr, d), r2 * 1.2, 'low');
    M.mass(P(wr, d), P({ x: g.x + 0.5, y: g.y - r3 * 0.9 }, d), r2 * 0.95, r2 * 1.1, 'low'); paw({ x: g.x + 0.5, y: g.y - r3 * 0.9 }, { x: g.x + r3 * 1.5, y: g.y - r3 * 0.75 }, d);
  };
  const hind = (d, dx, off, up) => {
    const hp = B(D.hip[0] + dx, D.hip[1] + 2), g = { x: D.hip[0] + dx - 3 + off, y: -up }, hk = { x: g.x - D.hl[2] * 0.42, y: g.y - D.hl[2] }, kn = ewIK(hp, hk, D.hl[0], D.hl[1], 1);
    M.mass(P(hp, d * 0.85), P(kn, d), r0 * 1.5, r1 * 1.35, hide); M.mass(P(kn, d), P(hk, d), r1 * 1.15, r2, 'low'); M.ball(P(hk, d), r2 * 1.15, 'low');
    M.mass(P(hk, d), P({ x: g.x, y: g.y - r3 * 0.9 }, d), r2 * 0.9, r2 * 1.05, 'low'); paw({ x: g.x, y: g.y - r3 * 0.9 }, { x: g.x + r3 * 1.4, y: g.y - r3 * 0.75 }, d);
  };
  const dz = D.dz, g1 = 1 - clamp(p.gal, 0, 1) * 0.8;
  hind(-dz, 4, p.hf * g1 + gal.hf[0], p.hfL + gal.hf[1]); fore(-dz, 4, p.ff * g1 + gal.ff[0], p.ffL + gal.ff[1]); hind(dz, 0, p.hn * g1 + gal.hn[0], p.hnL + gal.hn[1]); fore(dz, 0, p.fn * g1 + gal.fn[0], p.fnL + gal.fn[1]);

  // ---- the trunk: haunch, a waist tucked right up, the deep narrow chest, the point of the shoulders
  const hip = B(D.hip[0], D.hip[1]), mid = B(D.mid[0], D.mid[1]), sh = B(D.sh[0], D.sh[1]);
  M.ball(P(hip), D.hipR, hide); M.mass(P(hip), P(mid), D.hipR * 0.92, D.mid[2] * br, hide); M.mass(P(mid), P(sh), D.mid[2] * br, D.chestR * br, hide);
  M.mass(P(B(D.sh[0] - 5, D.sh[1] - D.chestR * 0.42)), P(B(D.sh[0] + 3, D.sh[1] - D.chestR * 0.35)), D.hump, D.hump * 0.85, hide);
  M.mass(P(N0), P(N1), D.nkR[0], D.nkR[1], hide);

  // ---- the tails: long plumes of ash, lit at the very end
  const tails = [];
  for (const [j, k] of cp ? [[1, 1]] : [[0, p.t0], [1, 1], [2, p.t2]]) {
    if (k < 0.06) continue; const c = amTail(p, R, j, k), d = (j - 1) * -5, w = 5.8 * (0.35 + 0.65 * k);
    for (let i = 0; i < c.length - 1; i++) { const a = i / (c.length - 1), e = (i + 1) / (c.length - 1), r = x => w * (0.35 + Math.sin(Math.min(1, x * 1.15) * Math.PI * 0.86) * 0.85) * (x > 0.96 ? 0.3 : 1); M.mass(P(c[i], d), P(c[i + 1], d), r(a), r(e), a < 0.22 && !cp ? hide : 'ash', 0.8); }
    if (!cp) M.ball(P(c[c.length - 1], d), w * 0.4, 'fire', 0.3); tails.push([c, d, k]);
  }

  // ---- the head: a long jackal's wedge, masked in ash; the torn ear is the near one
  const mz = D.mz, jl = 11.4 * mz;
  M.ball(PH(H(0, 0)), 4.2 * hs, hide); M.mass(PH(H(0.4, 1.6)), PH(H(4.8, 2.6)), 3.5 * hs, 2.2 * hs, hide);
  M.mass(PH(H(3, 0.1)), PH(H(jl, 1.9)), 2.3 * hs, 1.1 * hs, 'ash'); M.ball(PH(H(jl + 0.6, 1.5)), 1.15 * hs, 'nose');
  for (const s of [-1, 1]) M.mass(PH(H(1.6, -2.3), s * 2 * hs), PH(H(5.4, -0.6), s * 1.5 * hs), 1.05 * hs, 0.7 * hs, 'ash', 1.3);
  for (const s of [-1, 1]) M.mass(PH(H(1.2, -1.4), s * 1.6 * hs), PH(H(3.4, -0.6), s * 1.3 * hs), 3 * hs, 2.2 * hs, 'ash');
  const jo = clamp(p.jaw, 0, 1.3), ja = jo * 0.66, J = k => H(1.8 + Math.cos(ja) * (jl - 2.2) * k, 3.6 + Math.sin(ja) * (jl - 2.2) * k);
  M.mass(PH(J(0)), PH(J(0.96)), 1.75 * hs, 0.85 * hs, 'low');
  if (jo > 0.15) M.poly([H(2.6, 2.8), H(jl - 1, 2.8), J(0.92), J(0.1)].map(q => PH(q, -0.6)), 'maw', { self: true, b: [0.75, 0.3, 0.3, 0.75] });
  const ear = (d, torn) => {
    const e = clamp(p.ear, 0, 1.2) + shk * 0.5 * Math.sin(q0 * 40 + 1 + d), k = D.ear, b1 = H(1.4, -3), b2 = H(-4.6, -0.4), tip = H(-2.4 - e * 8, (-13.5 + e * 7.5) * k), m1 = H(0.9 - e * 4.6, (-8.4 + e * 4) * k), m2 = H(-5 - e * 4, (-7 + e * 4.4) * k);
    const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
    if (!torn) { M.poly([b1, m1, tip, m2, b2].map(q => PH(q, d)), hide, { b: [0.05, 0.04, 0.12, 0, -0.04], edge: 0.1 }); M.poly([mix(b1, b2, 0.22), mix(m1, m2, 0.26), mix(tip, b1, 0.16), mix(m1, m2, 0.74), mix(b1, b2, 0.7)].map(q => PH(q, d + 0.8)), 'skin', { b: 0.02 }); return; }
    const t1 = mix(m1, tip, 0.1), n1 = mix(mix(b1, b2, 0.5), mix(m1, m2, 0.5), 0.45), t2 = mix(m2, tip, 0.02);          // (a bite out of it, down to the middle)
    M.poly([b1, m1, t1, n1, b2].map(q => PH(q, d)), hide, { b: [0.05, 0.05, 0.12, 0, -0.04], edge: 0.1 }); M.poly([n1, t2, m2, b2].map(q => PH(q, d)), hide, { b: [0, 0.1, 0.02, -0.04], edge: 0.1 });
    M.poly([mix(b1, b2, 0.24), mix(b1, t1, 0.75), mix(n1, b2, 0.15), mix(b1, b2, 0.7)].map(q => PH(q, d + 0.8)), 'skin', { b: 0.02 });
  };
  ear(-2.7 * hs, 0); ear(2.5 * hs, !cp);
  M.flush();

  // ================ strokes
  const coat = cp ? D.cpS : D.hairS, ash = D.ashS;
  for (let i = 0; i < 110; i++) { const x = D.hip[0] - 6 + hash2(i, 1, 31) * (D.sh[0] - D.hip[0] + 14), k = clamp((x - D.hip[0]) / (D.sh[0] - D.hip[0]), 0, 1), w = lerp(D.hipR, D.chestR, k) * (1 - 0.35 * Math.sin(k * Math.PI)), y = lerp(D.hip[1], D.sh[1], k) + (hash2(i, 2, 31) - 0.55) * w * 1.5;
    M.hair(P(B(x, y), w * (0.5 + 0.5 * hash2(i, 3, 31))), { x: 0.9, y: 0.2, u: -0.3 - hash2(i, 6, 31) * 0.4 }, 3 + hash2(i, 4, 31) * 5, coat, 0.25 + hash2(i, 5, 31) * 0.6, 1, 0.02, 2.5); }
  for (let i = 0; i < 26; i++) { const k = i / 25, x = lerp(D.mid[0] - 8, D.sh[0] + 10, k), y = lerp(D.mid[1] + D.mid[2] * 0.7, D.sh[1] + D.chestR * 0.75, Math.min(1, k * 1.3)); M.hair(P(B(x, y), 2 + hash2(i, 1, 37) * 4), { x: 0.5, y: 0.2, u: -1 }, 3 + hash2(i, 2, 37) * 5, coat, 0.2 + hash2(i, 3, 37) * 0.4, 1, 0.03, 2.5); }
  for (let i = 0; i < 26; i++) { const k = hash2(i, 1, 34), c = { x: lerp(N1.x, N0.x, k), y: lerp(N1.y, N0.y, k) + lerp(D.nkR[1], D.nkR[0], k) * 0.6 }; M.hair(P(c, 2 + hash2(i, 2, 34) * 4), { x: 0.4, y: 0.2, u: -1 }, 3 + hash2(i, 3, 34) * 6, ash, 0.25 + hash2(i, 4, 34) * 0.5, 1, 0.04, 2.5); }
  // the mane: a short ruff of ash at rest; raised, it runs all the way down her back and stands off her like smoke
  const up = clamp((p.mane - 0.75) / 0.9, 0, 1.2), span = 0.52 + 0.4 * Math.min(1, up), nM = Math.round(60 + 90 * Math.min(1, up));
  const spine = k => { if (k < 0.36) return { x: lerp(N1.x, N0.x, k / 0.36) - 2, y: lerp(N1.y, N0.y, k / 0.36) - lerp(D.nkR[1], D.nkR[0], k / 0.36) * 0.75 }; const j = (k - 0.36) / 0.64; return B(lerp(D.sh[0] + 2, D.hip[0] - 4, j), lerp(D.sh[1] - D.chestR * 0.8, D.hip[1] - D.hipR * 0.75, j) + Math.sin(j * Math.PI) * 4); };
  for (let i = 0; i < nM; i++) {
    const k = hash2(i, 1, 41) * span, r = spine(k), big = (6 + 7 * Math.sin(k / span * Math.PI)) * (1 + 1.1 * up), wv = Math.sin(q0 * (2.2 + 5 * up) - k * 9 + i % 3) * (0.28 - 0.1 * up);
    M.hair(P(r, (hash2(i, 3, 41) - 0.5) * 6), { x: 0.75 - 0.5 * up + wv + p.wind * 0.6, y: 0, u: 0.95 * p.mane + 0.12 + hash2(i, 2, 41) * 0.35 }, big * (0.55 + 0.6 * hash2(i, 4, 41)) * (0.6 + 0.4 * p.mane), ash, 0.2 + hash2(i, 5, 41) * 0.75, i % 3 ? 1 : 2, 0.035, 3);
  }
  // the plumes' own strokes
  for (const [c, d, kk] of tails) for (let i = 0; i < c.length * 11; i++) { const f = hash2(i, 1, 51) * (c.length - 1.02), a = Math.floor(f), b = { x: lerp(c[a].x, c[a + 1].x, f - a), y: lerp(c[a].y, c[a + 1].y, f - a) }, tx = c[a + 1].x - c[a].x, ty = c[a + 1].y - c[a].y, l = Math.hypot(tx, ty) || 1, side = (hash2(i, 2, 51) - 0.5) * 2, w = 5.4 * (0.35 + 0.65 * kk) * Math.sin(Math.min(1, f / (c.length - 1) + 0.12) * Math.PI * 0.9);
    M.hair(P({ x: b.x - ty / l * side * w, y: b.y + tx / l * side * w }, d + 3), { x: -(tx / l) * 1 + ty / l * side * -0.5, y: 0, u: -ty / l - tx / l * side * 0.5 }, (4 + hash2(i, 3, 51) * 6) * (0.4 + 0.6 * kk), f < 2 && !cp ? coat : ash, 0.2 + hash2(i, 4, 51) * 0.75, 1, 0, 4); }
  // teeth; the eyes
  const tooth = PK(cp ? '#8a857e' : '#f0e8d4');
  if (jo > 0.1) for (const s of [-1.5, 1.5]) for (let i = 0; i < 6; i++) { const x = lerp(4.4, jl - 1, i / 5), big = i === 4; M.line(PH(H(x, 2.7), s * hs), PH(H(x + 0.2, big ? 4.9 : 3.8), s * hs), tooth, 4); if (i < 5 && jo > 0.2) M.line(PH(J(0.2 + i * 0.16), s * 0.87 * hs), PH({ x: J(0.2 + i * 0.16).x, y: J(0.2 + i * 0.16).y - (i === 4 ? 2.8 : 1.6) }, s * 0.87 * hs), tooth, 4); }
  const lid = clamp(p.lit, 0, 2);
  for (const s of [1, -1]) {
    if (!cp && lid > 0.04) {
      const e = s * 3.6 * hs, hot = lid > 0.15;
      M.line(PH(H(3, -0.7), e), PH(H(5.2, -0.1), e * 0.9), AM_EMB[hot ? 3 : 1], 6); if (!hot) continue; M.line(PH(H(3.6, -0.9), e), PH(H(4.6, -0.5), e * 0.95), AM_EMB[4], 6);
      for (const u of [-0.45, 0.45]) M.line(PH(H(3.3, -0.6 + u), e), PH(H(5, -0.2 + u), e * 0.92), AM_EMB[2], 6);
      M.line(PH(H(3.5, -0.75), e * 1.02), PH(H(4.8, -0.3), e * 0.97), AM_EMB[4], 7); if (s > 0) M.glow(PH(H(4, -0.5), e), 7 + 4 * lid, Math.min(0.95, 0.6 + 0.3 * lid), '#ff6a1c');
      for (let i = 0; i < 5; i++) M.dot(PH(H(2.4 - i * 0.7, -1 - i * 0.35), e), AM_EMB[Math.max(0, 3 - i)], 5);          // (the light of it runs back from the corner)
    } else if (cp && p.dim > 0.5) { M.line(PH(H(3, -0.7), s * 3.6 * hs), PH(H(4.8, -0.1), s * 3.2 * hs), AM_EMB[1], 6); M.dot(PH(H(3.8, -0.5), s * 3.6 * hs), AM_EMB[2], 7);          // (from half health: a little of her light in them)
    } else M.line(PH(H(3, -0.7), s * 3.6 * hs), PH(H(4.8, -0.1), s * 3.2 * hs), PK('#0a0a0c'), 6);
  }
  if (!cp) for (let i = 0; i < 16; i++) { const t = (q0 * 0.5 + hash2(i, 1, 61)) % 1, c = tails[i % tails.length], r = P(c[0][c[0].length - 1 - (i % 3)], c[1] + 4); M.dot(M.add(r, M.norm(scDir({ x: 0.7, y: 0, u: 1 })), t * 10), AM_EMB[t < 0.3 ? 3 : t < 0.65 ? 2 : 1], 8); }

  // ================ the ash of her
  // a copy comes apart at the back; and either of them comes together out of ash, from the feet up, or goes back to it
  const gone = p.ash || 0, snow = p.snow || 0;
  if (cp || gone > 0.01) for (let Y = 0; Y < PR.h; Y++) for (let X = 0; X < PR.w; X++) {
    const i = Y * PR.SW + X; if (!PR.col[i]) continue; const n = hash2(X >> 1, Y >> 1, 71), hi = clamp(-(Y + PR.oy) / 92, 0, 1);
    if (cp) { const f = clamp(((X + PR.ox) * (Math.cos(R.yaw * D2R) < 0 ? -1 : 1) - 4) / 62, 0, 1); if (n < f * 0.62) { PR.col[i] = 0; continue; } }
    if (gone > 0.01) { const k = gone * 1.75 - 0.75 * (1 - hi); if (n < k) PR.col[i] = 0; else if (n < k + 0.16) PR.col[i] = cp ? ash[4] : AM_EMB[n > k + 0.08 ? 2 : 3]; }
  }
  if (snow > 0.01) for (let X = 0; X < PR.w; X++) { let n = Math.round(snow * (9 + 9 * hash2(X >> 1, 3, 77) + 4 * Math.sin(X * 0.3))); for (let Y = 0; Y < PR.h && n > 0; Y++) { const i = Y * PR.SW + X; if (!PR.col[i]) continue; PR.col[i] = ash[n < 3 ? 2 : n < 6 ? 3 : (X + Y) % 5 ? 4 : 5]; n--; } }
  sprKeep(st, true, o.tint, cp ? '#b8b0a8' : '#ffc890');
}
{ const was = sprShadow; sprShadow = function (g, st, ...a) { if (!st || !st.noSh) return was(g, st, ...a); }; }

// ---------------------------------------------------------------- how she stands and moves
const AM_IDLE = { adv: 0, wrap: 0, jy: 0, lean: 2, crouch: 1, bx: 0, neck: -20, head: -8, hyaw: 12, yaw: 20, jaw: 0.12, ear: 0.1, fn: -6, ff: 11, hn: -9, hf: 11, fnL: 0, ffL: 0, hnL: 0, hfL: 0,
  gal: 0, gait: 0, run: 0, tail: 0, tailC: 0, fan: 0, t0: 1, t2: 1, mane: 0.7, wind: 0, lit: 0.35, shk: 0, ash: 0, snow: 0, dim: 0, q: 0 };
const AM_POSES = (() => {
  const P = { idle: Object.assign({}, AM_IDLE) }, add = (n, from, o) => { P[n] = Object.assign({}, P[from], o); };
  // the slow low walk and the run
  add('trot', 'idle', { lean: 3, crouch: 2, neck: -26, head: -6, hyaw: 0, gal: 0.62, ear: 0.4, tail: 12, mane: 0.75, run: 0.5 });
  add('run', 'idle', { lean: 4, crouch: 3, bx: 3, neck: -30, head: 2, hyaw: 0, gal: 1, jaw: 0.25, ear: 1, tail: 22, tailC: 3.5, fan: -18, mane: 0.5, wind: 1, lit: 0.8, run: 1 });
  // ---- Split
  add('spLow', 'idle', { lean: 4, crouch: 8, neck: -34, head: -12, hyaw: 0, fn: -2, ff: 14, hn: -13, hf: 4, ear: 0.7, tail: -14, mane: 0.9, lit: 0.6 });
  add('spShake', 'spLow', { crouch: 6, neck: -24, head: -4, shk: 1, mane: 1.1, tail: 6, fan: 8, jaw: 0.3 });
  add('spFlare', 'idle', { lean: -7, crouch: 0, bx: -3, neck: 18, head: 18, hyaw: 0, jaw: 0.6, ear: 0.8, fn: 2, ff: 12, mane: 1.5, lit: 1.2, tail: 20, fan: 26 });
  add('spFlareF', 'spFlare', { lean: 0, crouch: 3, neck: -12, head: 4, jaw: 0.2, mane: 1, tail: 8, fan: 6 });
  // ---- Three Fangs
  add('coil', 'idle', { lean: 7, crouch: 12, bx: -10, neck: -32, head: 6, hyaw: 0, yaw: 12, jaw: 0.35, ear: 1, fn: -2, ff: 10, hn: -2, hf: 8, tail: 24, tailC: 1.5, mane: 1, lit: 1 });
  add('coilB', 'coil', { crouch: 14, bx: -13, tail: 34 });
  add('open', 'run', { jy: 10, lean: -2, crouch: 0, bx: 8, neck: -38, head: 2, yaw: 10, jaw: 1.25, gal: 0, fn: 30, ff: 34, fnL: 12, ffL: 9, hn: -24, hf: -18, hnL: 3, hfL: 5, lit: 1.3 });
  add('bite', 'open', { jy: 5, lean: 14, bx: 13, neck: -64, head: -22, jaw: 0.12, fn: 26, ff: 30, fnL: 5, ffL: 4, hn: -28, hf: -24, hnL: 10, hfL: 12, tail: 30, lit: 1.5 });
  add('biteF', 'bite', { jy: 2, lean: 12, crouch: 5, neck: -56, head: -20, hyaw: 24, jaw: 0.2, fn: 20, ff: 26, fnL: 0, ffL: 0, hn: -8, hf: -2, hnL: 6, hfL: 4 });
  add('skid', 'idle', { lean: -7, crouch: 10, bx: -7, neck: -4, head: 2, hyaw: -10, jaw: 0.4, ear: 0.6, fn: 18, ff: 25, hn: 4, hf: 12, tail: 26, fan: 14, mane: 1, wind: -0.6, lit: 1 });
  add('homeRun', 'run', { gal: 0.9, neck: -22, jaw: 0.15, lit: 0.6, mane: 0.6, wind: 0.8 });
  // ---- Pyre Howl
  add('hwLow', 'idle', { lean: 6, crouch: 6, neck: -42, head: -24, hyaw: 0, yaw: 24, jaw: 0.05, ear: 0.6, fn: -3, ff: 12, mane: 0.6, lit: 0.5, tail: -16 });
  add('hwDraw', 'hwLow', { lean: -2, crouch: 4, bx: -3, neck: -18, head: -6, jaw: 0.25, mane: 1.1, lit: 0.9, tail: -2 });
  add('howl', 'idle', { lean: -9, bx: 2, crouch: 0, neck: 46, head: 58, hyaw: 0, yaw: 22, jaw: 0.8, ear: 1, fn: 2, ff: 9, hn: -7, hf: 5, mane: 1.45, lit: 1.1, tail: 14, tailC: 1, fan: 16 });
  add('howlD', 'howl', { lean: -4, crouch: 4, neck: 30, head: 46, jaw: 0.4, mane: 1.15, tail: 4, fan: 6 });
  add('howlH', 'howl', { lean: -13, neck: 54, head: 64, jaw: 1.15, mane: 1.75, lit: 1.4, tail: 26, fan: 26 });
  add('hwOff', 'idle', { lean: 2, crouch: 3, neck: -6, head: 2, jaw: 0.45, mane: 0.9 });
  // ---- Ember Eyes
  add('stLow', 'idle', { lean: 8, crouch: 9, bx: -2, neck: -34, head: -6, hyaw: 0, yaw: 14, ear: 0.9, fn: 2, ff: 17, hn: -12, hf: 5, mane: 0.9, lit: 0.9, tail: 4 });
  add('stFix', 'stLow', { crouch: 10, bx: 2, neck: -30, head: 0, jaw: 0.02, ear: 1.05, mane: 1.2, lit: 1.5, tail: 12 });
  add('stBurn', 'stFix', { bx: 6, crouch: 8, neck: -24, jaw: 0.45, mane: 1.45, lit: 2, tail: 20, fan: 10 });
  add('stBurnB', 'stBurn', { bx: 4, jaw: 0.3, mane: 1.3, fan: 4 });
  add('stOff', 'idle', { lean: 3, crouch: 5, neck: -30, head: -22, hyaw: 10, jaw: 0.3, ear: 0.4, lit: 0.12, mane: 0.6 });
  // ---- Ash Burial and Coal Rain: turned right round, digging like a dog; the kick; a look back over her shoulder
  add('dgTurn', 'idle', { lean: 6, crouch: 6, neck: -40, head: -18, hyaw: 0, yaw: 204, ear: 0.8, fn: 4, ff: 18, hn: -16, hf: 6, mane: 0.9, lit: 0.7, tail: -18, fan: 14 });
  add('dgA', 'dgTurn', { lean: 13, crouch: 9, neck: -54, head: -26, jaw: 0.3, fn: 24, ff: -8, fnL: 9, hn: -19, hf: 9, tail: 16, mane: 1.1 });
  add('dgB', 'dgTurn', { lean: 11, crouch: 10, neck: -50, head: -20, jaw: 0.3, fn: -8, ff: 26, ffL: 9, hn: -17, hf: 7, tail: 8, mane: 1.1 });
  add('dgKick', 'dgTurn', { lean: 15, crouch: 12, bx: 5, neck: -46, head: -10, fn: 14, ff: 24, hn: 12, hf: 22, jaw: 0.5, tail: 34, fan: 20, mane: 1.3, lit: 1 });
  add('dgKickF', 'dgTurn', { lean: 19, crouch: 1, bx: 9, neck: -50, head: -6, fn: 12, ff: 24, hn: -36, hf: -26, hnL: 14, hfL: 9, jaw: 0.7, tail: 44, fan: 26, mane: 1.4, lit: 1.1 });
  add('dgLook', 'dgTurn', { lean: -2, crouch: 3, neck: 4, head: 6, hyaw: -62, jaw: 0.5, ear: 0.2, mane: 0.9, lit: 1.1, tail: 8 });
  // ---- Circle Hunt and the pack: low and flat out; the snap at their legs as she goes by
  add('ringRun', 'run', { crouch: 5, lean: 6, neck: -38, head: 6, tail: 14, mane: 0.6, lit: 1 });
  add('snapOpen', 'ringRun', { gal: 0.5, crouch: 8, lean: 9, neck: -46, head: 0, hyaw: 26, jaw: 1.15 });
  add('snap', 'snapOpen', { crouch: 9, lean: 13, bx: 7, neck: -58, head: -16, hyaw: -24, jaw: 0.08, tail: 30, lit: 1.5 });
  // ---- Fire Triangle: her tails trailed in the embers; the bark
  add('drag', 'run', { crouch: 6, lean: 1, neck: -20, head: 4, tail: 8, tailC: 10.5, fan: -34, jaw: 0.3, mane: 1, lit: 1.2 });
  add('corner', 'idle', { lean: 3, crouch: 7, neck: -34, head: 4, hyaw: 0, jaw: 0.3, ear: 0.8, mane: 1, lit: 1.1, tail: 6 });
  add('barkUp', 'corner', { lean: -5, crouch: 5, neck: -6, head: 12, jaw: 0.2, mane: 1.2 });
  add('bark', 'corner', { lean: 6, crouch: 3, bx: 7, neck: -10, head: 12, jaw: 1.2, mane: 1.7, lit: 1.7, tail: 30, fan: 22 });
  // ---- The Whole Pack: off the ground, all four legs out; jaws first; down
  add('lpCoil', 'coilB', { crouch: 17, neck: -22, jaw: 0.5, lit: 1.5 });
  add('lpUp', 'open', { jy: 0, lean: -16, neck: -8, head: 0, jaw: 0.7, fn: 24, ff: 30, fnL: 18, ffL: 14, hn: -34, hf: -28, tail: 18, mane: 1.2, lit: 1.6 });
  add('lpOver', 'open', { jy: 0, lean: 10, neck: -28, head: -2, jaw: 1.3, fn: 32, ff: 38, fnL: 12, ffL: 10, hn: -26, hf: -18, hnL: 16, hfL: 18, tail: 34, fan: 22, mane: 1.6, lit: 2 });
  add('lpLand', 'bite', { jy: 0, lean: 13, crouch: 13, bx: 5, neck: -50, head: -18, fn: 22, ff: 30, fnL: 0, ffL: 0, hn: -4, hf: 4, hnL: 0, hfL: 0, tail: 40, fan: 30, mane: 1.8, lit: 2 });
  // ---- Lights Out: breathing it all in, and her mouth shut on it; sitting in what is left, licking her chops
  add('inA', 'howl', { lean: -8, crouch: 1, neck: 6, head: -4, hyaw: 0, jaw: 1.35, mane: 1.9, lit: 1.8, ear: 0.6, tail: 30, fan: 26 });
  add('inB', 'inA', { lean: 4, crouch: 7, neck: -22, head: -14, jaw: 0, mane: 0.4, lit: 2, ear: 0.2, tail: 4, fan: 6 });
  add('dkSit', 'idle', { lean: -44, crouch: 33, bx: 6, neck: -16, head: -10, hyaw: 10, yaw: 26, fn: -22, ff: -14, hn: 20, hf: 28, tail: 6, tailC: 8, ear: 0, jaw: 0.04, mane: 0.4, lit: 0.8 });
  add('dkLick', 'dkSit', { head: 8, jaw: 0.42, hyaw: 22, neck: -12 });
  // ---- what each copy does with itself, standing by
  add('ciSit', 'idle', { lean: -44, crouch: 33, bx: 6, neck: -14, head: -6, hyaw: 8, yaw: 26, fn: -22, ff: -14, hn: 20, hf: 28, tail: 4, tailC: 10, ear: 0 });
  add('ciScr', 'ciSit', { lean: -38, neck: -50, head: -46, hyaw: 30, ear: 0.7, jaw: 0.3, hn: 30, hnL: 40 });
  add('ciSniff', 'idle', { lean: 8, crouch: 5, neck: -62, head: -20, hyaw: 0, ear: 0.5, fn: -2, ff: 16, tail: 10 });
  add('ciBow', 'idle', { lean: 21, crouch: 2, bx: -5, neck: -22, head: 4, hyaw: 0, jaw: 0.8, ear: 0.7, fn: 25, ff: 32, hn: -7, hf: 5, tail: 34, tailC: 1, fan: 8 });
  add('ciTall', 'idle', { lean: -4, crouch: -1, neck: 12, head: -8, hyaw: 0, ear: -0.1, fn: -3, ff: 8, tail: 10 });
  // ---- hurt, in and out
  add('hurtA', 'idle', { lean: -8, crouch: 5, bx: -9, neck: 4, head: 14, hyaw: -18, jaw: 1.05, ear: 1.1, fn: 10, ff: 20, fnL: 6, hn: 2, hf: 14, mane: 1.5, lit: 1.3, tail: 16, fan: 18 });
  add('lie', 'idle', { lean: -4, crouch: 33, bx: 0, neck: -58, head: 12, hyaw: 26, jaw: 0.04, ear: 0.7, fn: 14, ff: 24, hn: 30, hf: 38, tail: -10, tailC: 5, fan: -6, mane: 0.35, lit: 0, wrap: 1 });
  add('ciLie', 'lie', { neck: -34, head: -14, hyaw: 10, ear: 0.15, wrap: 0.75 });
  add('lieB', 'lie', { neck: -60, head: 16, hyaw: 40 });
  add('rise1', 'lie', { lean: -10, crouch: 17, neck: -30, head: -14, hyaw: 10, fn: 8, ff: 18, hn: 6, hf: 18, mane: 0.6, lit: 0.1, tail: -20, tailC: 2, wrap: 0.45 });
  add('rise2', 'idle', { lean: -2, crouch: 3, neck: -26, head: -24, hyaw: 0, mane: 0.9, lit: 0.15 });
  add('glare', 'idle', { lean: 5, crouch: 4, neck: -16, head: 0, hyaw: 0, yaw: 14, jaw: 0.35, mane: 1.25, lit: 1.5, ear: 0.3, fan: 14, tail: 8 });
  add('weary', 'idle', { lean: 5, crouch: 6, neck: -36, head: -20, hyaw: 0, jaw: 0.25, ear: 0.9, mane: 0.4, lit: 0.4, tail: -22, fan: -10, gal: 0.35 });
  return P;
})();

// points along her neck and back, from her head to her hips, as drawn (her burning mane: ashmother-fx.js)
function amSpine(p, n = 9) {
  const R = amRig(p), y = R.yaw * D2R, c = Math.cos(y), s = Math.sin(y), o = [];
  for (let i = 0; i < n; i++) { const f = i / (n - 1), q = f < 0.4 ? { x: lerp(R.N1.x, R.N0.x, f / 0.4), y: lerp(R.N1.y, R.N0.y, f / 0.4) - 7 } : (b => ({ x: -b.x, y: b.y }))(R.B(lerp(AMB.sh[0] + 4, AMB.hip[0] + 8, (f - 0.4) / 0.6), lerp(AMB.sh[1] - 13, AMB.hip[1] - 9, (f - 0.4) / 0.6)));
    const X = f < 0.4 ? -q.x : q.x; o.push({ x: X * c, y: q.y - X * s * 0.5, f }); }
  return o;
}
const amCopiesV = () => View.vis ? View.vis.filter(v => v.u.kind === 'amcopy') : [];
// how much of the tail that became this copy she has: gone as it stands up, back as its ash comes home
function amTailLeft(c, t) {
  if (c.amT == null) return 1;
  if (c.amFell != null && c.down) return smooth(clamp((t - c.amFell - 0.5) / 0.7, 0, 1));
  return c.down ? 1 : 1 - smooth(clamp((t - c.amT + 0.12) / 0.3, 0, 1));
}
// her idle: a slow sway, an ear turning to a sound, a look round, a yawn. A copy does what she does a beat later
function amIdle(p, t, id, ctx, cp) {
  const u = cp && View.vis[id] ? View.vis[id].u : null, i = u ? u.amTail + 1 : 0, T = t - (cp ? 0.45 + 0.35 * (i - 1) : 0), C = ((T % 11) + 11) % 11, yawn = castBump(C, 2.2, 3.7, 0.55, 0.35), look = castBump(C, 5.4, 7.2, 0.4, 0.5), shift = castBump(C, 8.2, 9.6, 0.4, 0.5);
  p.bx += 1.4 * Math.sin(T * 0.95); p.neck += 2.2 * Math.sin(T * 0.95 - 0.8); p.head += 1.8 * Math.sin(T * 0.95 - 1.4); p.crouch += 0.8 * Math.sin(T * 1.9); p.tail += 4 * Math.sin(T * 0.7); p.fan += 4 * Math.sin(T * 0.9 + 1);
  p.neck += 20 * yawn; p.head += 26 * yawn; p.jaw += 1.1 * yawn; p.ear += 0.85 * yawn; p.lean -= 4 * yawn; p.lit *= 1 - 0.75 * yawn; p.hyaw -= 8 * yawn;          // (eyes nearly shut)
  p.hyaw -= 40 * look; p.neck += 8 * look; p.ear -= 0.1 * look;
  p.fnL += 6 * Math.sin(Math.PI * clamp((C - 8.2) / 0.5, 0, 1)); p.fn += 7 * shift; p.hn += 5 * shift; p.bx += 3 * shift;
  p.ear += 0.35 * castBump((T * 1.3) % 4.7, 1, 1.25, 0.08, 0.12);
  if (ctx && ctx.aimed) { p.neck += 8; p.hyaw *= 0.3; p.ear = Math.min(p.ear, 0.15); p.mane += 0.35; p.jaw += 0.15; p.lit += 0.35; }
}
// (2026-12-12, the user: "maybe the clones could have different animations while they're idle?") One of them sits and scratches,
// one follows a smell and digs at it, one lies down, one keeps watch and snaps at the ash. Aimed at, they all stand up and look
function amCopyIdle(p, t, i, ctx) {
  const P = AM_POSES, to = (n, k) => { if (k > 0) { const m = poseMix(p, P[n], k); for (const c in p) p[c] = m[c]; } }, T = t + i * 3.1, cyc = L => ((T % L) + L) % L, w = Math.sin;
  p.bx += 1.2 * w(T * 0.9); p.crouch += 0.8 * w(T * 1.9); p.tail += 4 * w(T * 0.7 + i); p.fan += 4 * w(T * 0.9);
  if (ctx && ctx.aimed) { p.neck += 8; p.hyaw *= 0.3; p.mane += 0.3; p.jaw += 0.15; return; }
  if (i === 0) {
    const C = cyc(13), sit = castBump(C, 1, 11.4, 0.7, 0.6), scr = castBump(C, 3, 5.4, 0.4, 0.35), look = castBump(C, 7, 9.2, 0.35, 0.5);
    to('ciSit', sit); to('ciScr', scr); if (scr > 0.5) { p.hn += 7 * w(T * 34); p.hnL += 6 * w(T * 34 + 1); p.head += 3 * w(T * 34 + 2); }
    p.hyaw += 44 * look * w(C * 1.9); p.neck += 9 * look;
  } else if (i === 1) {
    const C = cyc(14), sn = castBump(C, 0.8, 9, 0.7, 0.45), dig = castBump(C, 5.2, 7.4, 0.3, 0.3), bow = castBump(C, 10, 12.6, 0.6, 0.6);
    to('ciSniff', sn); p.hyaw += 26 * sn * (1 - dig) * w(C * 1.7); p.head += 4 * sn * Math.max(0, w(C * 13)); p.bx += 4 * sn * w(C * 0.9);
    if (dig > 0) { const d = w(C * 15); p.fn += dig * (12 + 14 * d); p.fnL += dig * 9 * Math.max(0, Math.cos(C * 15)); p.lean += 3 * dig; p.head -= 4 * dig * d; p.tail += 10 * dig; }
    to('ciBow', bow); p.jaw += 0.3 * bow * Math.max(0, w((C - 10) * 1.3)); p.tail += 9 * bow * w(C * 11);
  } else if (i === 2) {
    const C = cyc(16), lie = castBump(C, 1, 14, 0.9, 0.7), up = castBump(C, 5, 8.6, 0.5, 0.7), ear = castBump(C, 10.5, 11.1, 0.08, 0.2);
    to('ciLie', lie); p.neck += lie * (-20 * (1 - up) + 14 * up); p.head += lie * (22 * (1 - up) - 4 * up); p.hyaw += lie * up * 34 * w((C - 5) * 1.5); p.ear += 0.6 * ear; p.tail += lie * 5 * w(T * 1.6);
  } else {
    const C = cyc(11), up = castBump(C, 0.6, 10, 0.6, 0.5), s1 = castBump(C, 4.1, 4.65, 0.18, 0.2), s2 = castBump(C, 5.3, 5.85, 0.18, 0.2), sn = s1 + s2;
    to('ciTall', up); p.hyaw += up * (1 - sn) * 46 * w(C * 0.85); p.neck += 24 * sn; p.head += 30 * sn; p.jaw = Math.max(p.jaw, 1.1 * w(Math.PI * clamp(sn, 0, 1))); p.lean -= 4 * sn; p.ear += 0.5 * castBump(C, 7.5, 7.8, 0.08, 0.14);
  }
}
// on the body each frame: the clock, how much tail is left, the stride by the ground covered, and which way she faces from
// the way she is going (on a run of her own: ashmother-fx.js amPosAt sets v.amOn)
function amState(v, p, t, cp) {
  if (cp && v.u.down && v.u.amFell == null) { for (const c in AM_IDLE) p[c] = AM_IDLE[c]; p.ash = 2; return; }          // (a copy that isn't there yet)
  if (cp && v.u.down && v.amGone != null) { if (v.amP) for (const c in v.amP) p[c] = v.amP[c]; const k = (t - v.amGone) / 0.26; p.ash = k >= 1 ? 2 : Math.max(p.ash || 0, smooth(clamp(k, 0, 1))); if (k >= 1) return; }          // (or one that has burst)
  if (cp && View.F.amFive) p.dim = 1; if (v.amHide) p.ash = Math.max(p.ash || 0, v.amHide);
  p.q = Math.floor(t * 30) / 30 % 1000 + (cp ? 0.7 * (v.u.amTail + 1) : 0);
  if (!cp) { for (const c of amCopiesV()) { const k = amTailLeft(c.u, t); if (c.u.amTail === 0) p.t0 = Math.min(p.t0, k); else if (c.u.amTail === 1) p.t2 = Math.min(p.t2, k); } } else if (v.u.amT != null && !v.u.down) p.ash = Math.max(p.ash, 1 - smooth(clamp((t - v.u.amT) / 0.5, 0, 1)));
  let G = v.amG; const y = v.y; if (!G || t < G.t - 1e-6 || t - G.t > 0.3) G = v.amG = { t, x: v.x, y, d: 0, vx: 0, vy: 0, yaw: p.yaw, w: 0 };
  const dt = t - G.t; if (dt > 1e-6) { const dx = v.x - G.x, dy = y - G.y, k = 1 - Math.exp(-dt * 22); G.d += Math.hypot(dx, dy * 1.4) * (v.amOn === 2 && dx > 0 ? -1 : 1); G.vx += (dx / dt - G.vx) * k; G.vy += (dy / dt - G.vy) * k; G.x = v.x; G.y = y; }
  const on = !!v.amOn && !v.u.down, sp = Math.hypot(G.vx, G.vy * 2), circ = v.amOn === 2;          // (2: circling, her face to the party all the way)
  const want = v.amOn === 3 ? v.amFace : circ ? 20 + clamp(G.vx * 0.22 + G.vy * 0.5, -34, 46) : on && sp > 34 ? Math.atan2(G.vy * 2.4, -G.vx) / D2R + 12 : p.yaw;
  if (on || G.w) { const d = ((want - G.yaw) % 360 + 540) % 360 - 180; G.yaw += clamp(d * (1 - Math.exp(-dt * 15)), -dt * 1150, dt * 1150); G.w = on || Math.abs(d) > 1.5 ? 1 : 0; if (G.w) p.yaw = G.yaw; else G.yaw = p.yaw; } else G.yaw = p.yaw;
  if (on || p.gal > 0.02) p.gait = Math.round(G.d / 26 * 32) / 32;
  G.t = t;
  // struck, she snarls, her mane up
  const h = v.hit; if (h && !cp && !v.u.down && !(View.F.act && View.F.act.actor === v.u) && t >= h.t0 && t - h.t0 < 0.8) { const s = t - h.t0, k = smooth(clamp((s + 0.02) / 0.09, 0, 1)) * (1 - smooth(clamp((s - 0.35) / 0.45, 0, 1))); p.mane = Math.max(p.mane, 1.5 * k); p.lit = Math.max(p.lit, 1.4 * k); p.jaw = Math.max(p.jaw, 0.8 * k); }
}
const amArt = cp => ({
  rest: 'idle', facing: 'left', hz: 60, stride: 26, stepSfx: 'amStep', mass: 2, hitY: 46, hitX: 18, front: 42, wide: 104, tall: 92, face: { x: -42, y: -62, size: 36 },
  poses: cp ? Object.fromEntries(Object.entries(AM_POSES).map(([k, P]) => [k, Object.assign({}, P, { mane: P.mane * 0.85 })])) : AM_POSES,
  shoulder: p => { const m = amSpot(p, 'mouth'); return { x: -m.x, y: m.y }; },
  hurt: (h, p) => { const H = AM_POSES.hurtA, o = {}; for (const c of ['lean', 'crouch', 'bx', 'neck', 'head', 'hyaw', 'jaw', 'ear', 'fnL', 'fn', 'fan']) o[c] = H[c]; if (h && h.dir < 0) o.hyaw = 20; return o; },
  idle(p, t, id, ctx) { if (cp) amCopyIdle(p, t, View.vis[id] ? View.vis[id].u.amTail : 0, ctx); else amIdle(p, t, id, ctx, cp); },
  state(v, p, t) { amState(v, p, t, cp); },
  hitFx(v, t, dir, k, c) {
    if (cp) return;
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: 4 + Math.round(4 * k), speed: 90, t0: t, tones: ['#fff0b8', '#ff8a2c', '#8a200c'] });
    Fx.kind('a2Flakes', { x: c.x, y: c.y, w: 12, h: 10, n: 8, dir, fy: v.u.y + 2, t0: t, life: 0.9, seed: Math.floor(t * 31) & 63 });
  },
  glowOf(v, t, out) {
    const p = v.p; if (cp || !p || v.u.down || p.ash > 0.5) return; const s = v.flip ? -1 : 1, e = amSpot(p, 'eye');
    out.push({ x: v.x + s * e.x, y: v.y + (v.lift || 0) + e.y, r: 24 + 20 * p.lit, col: [255, 120, 50], a: 0.12 + 0.12 * Math.min(1.6, p.lit) });
  },
  draw(p, st, o = {}) { amDraw(p, st, o, cp); },
});
ART.ashmother = amArt(false); ART.amcopy = amArt(true);
for (const k of ['ashmother', 'amcopy']) smoothArt(ART[k], { lag: { tail: 0.06, tailC: 0.07, fan: 0.06, mane: 0.03, ear: 0.03, wind: 0.04, hyaw: 0.03 }, hold: { crouch: 1, head: 2, lean: 1 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.ashmother = NUM_STYLE.amcopy = { slant: -0.14, line: '#0c0a0c', drop: '#2c1a14', under: ['#ffe08a', '#ff9a38', '#c8480c', '#5a1a08'], fill: ['#f4eee4', '#d4ccc0', '#a8a098', '#6a6460', '#34302e'] };
