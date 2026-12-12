'use strict';
// Three looks for the Ash Mother, an elite of area 2's act 1 (plan 25, 2.4; 2026-12-12). Not loaded by the game:
// tools/ashmother.html stands one look at a time beside the hero. Needs js/foes/whelp.js (ewIK) loaded first.
//
// She is the small jackals' mother, the size of a horse, and there is never just one of her. All three: a near-black body,
// one ear torn half away, ash that never settles, one accent (her ember eyes). Each has a character of its own:
//  A · THE WIDOW: all leg and neck, thin as a rake, walking on stilts of soot with her head under her shoulders. Her mane
//      is a plume of ash that stands off her whole spine like smoke off a fire. Patient. She follows you for days.
//  B · THE LAUGHING QUEEN: built like a hyena: a great sloped shoulder, a short strong back end, a jaw that cracks bones.
//      A collar of burnt quills, coals still lit between them, and she is always grinning.
//  C · THREE TAILS: long, low and quick, a pale mask of ash on her face, and three tails. Two of them are her copies: she
//      sheds a tail and it stands up and is her. So what she has left behind her says how many of her are out.
// Copies (cp): the same body in plain ash, dark eyes, both ears whole, no shadow, coming apart at the back.

const AM_EMB = ['#4a1006', '#b8380e', '#ff7a1e', '#ffc050', '#fff2c8'].map(PK);
const amKit = (hide, low, ash, cp) => ({ tilt: 0.5,
  pal: {
    hide: [hide, 'body', 1], low: [low, 'body', 1], ash: [ash, 'veil', 1],
    bone: [['#2a241e', '#5e5446', '#9a8e78', '#cdc2a8', '#f0e8d4'], 'bone'],
    claw: [cp ? ['#1c1a1c', '#302e30', '#484648', '#605e60'] : ['#030203', '#0c0a0b', '#1b1719', '#322c2e', '#544a4a'], 'iron'],
    skin: [cp ? ['#1c1a1c', '#2c2a2c', '#3e3c3e'] : ['#1a0908', '#36130f', '#5c231a', '#84382a'], 'body', 5],
    maw: [cp ? ['#0c0b0c', '#1a181a', '#2a282a'] : ['#2a0606', '#5c120a', '#9a2c12', '#d85a20'], cp ? 'body' : 'fire', 9],
    fire: [['#4a1006', '#a02c0c', '#e8601c', '#ff9a38', '#ffd070', '#fff4cc'], 'fire', 9],
    nose: [['#020203', '#08070a', '#131116', '#262229'], 'iron'],
  },
  light: { eye: '#ffd070', glow: '#ff6a1c' } });
const AM_ASHBODY = ['#17161a', '#262529', '#38363a', '#4d4a4c', '#656160', '#807b77', '#9c9690'];
const AM = {
  A: { hide: ['#030304', '#09090c', '#131217', '#201e26', '#322f3a', '#4c4854', '#706b76'], low: ['#020203', '#060608', '#0d0c10', '#17161b', '#26242b'], ash: ['#242226', '#3a373a', '#575250', '#7a736c', '#a09888', '#c8c0ac'],
    hip: [-25, -60], hipR: 8.6, mid: [-4, -63, 6.4], sh: [18, -59], chestR: 12.4, hump: 6.5, fl: [24, 31], hl: [25, 24, 18], r: [5.6, 3, 1.9, 2.8], nk: [25, -64], nkA: 10, nkL: 26, nkR: [7.4, 4.6], hs: 1.5, mz: 1.5, ear: 1.5, dz: 6 },
  B: { hide: ['#050404', '#0e0b0b', '#1b1615', '#2b2320', '#41352f', '#5f4e44', '#857062'], low: ['#030202', '#0a0808', '#151110', '#241d1a', '#382e28'], ash: ['#1e1b1b', '#332e2c', '#4e4641', '#70655a', '#988a78', '#c2b49c'],
    hip: [-27, -39], hipR: 12.5, mid: [-5, -46, 12.5], sh: [16, -53], chestR: 18.5, hump: 13, fl: [24, 27], hl: [18, 18, 12], r: [8.2, 5, 3.6, 4.6], nk: [26, -61], nkA: 12, nkL: 17, nkR: [12.5, 9.6], hs: 1.95, mz: 0.98, ear: 1.0, dz: 9.5 },
  C: { hide: ['#040405', '#0b0b0f', '#16151b', '#24222b', '#363240', '#504a5a', '#746c7c'], low: ['#020203', '#08070a', '#121015', '#1e1c22', '#302c34'], ash: ['#2c2a2e', '#474448', '#68635f', '#8e867c', '#b6ad9c', '#dcd4c0'],
    hip: [-27, -46], hipR: 9.6, mid: [-5, -46, 7.6], sh: [18, -44], chestR: 12.2, hump: 5.5, fl: [20, 25], hl: [20, 20, 14], r: [5.8, 3.2, 2.3, 3.2], nk: [25, -49], nkA: 28, nkL: 22, nkR: [7.8, 5], hs: 1.6, mz: 1.32, ear: 1.3, dz: 6.5 },
};
for (const L in AM) { const D = AM[L]; D.kit = amKit(D.hide, D.low, D.ash, 0); D.ck = amKit(AM_ASHBODY, AM_ASHBODY.slice(0, 5), D.ash, 1); D.ashS = D.ash.map(PK); D.hairS = D.hide.map(PK); D.cpS = AM_ASHBODY.map(PK); }

// lean (nose down) crouch bx | neck head hyaw jaw yaw | ear (back) | fn ff hn hf paws forward, and L: up | tail tailC | mane (how far it stands) lit (her eyes flare)
const AM_BASE = { lean: 0, crouch: 0, bx: 0, neck: 0, head: 0, hyaw: 0, yaw: 24, jaw: 0.12, ear: 0.1, fn: 0, ff: 0, hn: 0, hf: 0, fnL: 0, ffL: 0, hnL: 0, hfL: 0, tail: 0, tailC: 0, mane: 1, lit: 0.3, cp: 0, tails: 3, wind: 0, q: 0 };
const amP = o => Object.assign({}, AM_BASE, o);

function amRig(L, p) {
  const D = AM[L], T = q => ({ x: -q.x, y: q.y }), a = p.lean * D2R, c = Math.cos(a), s = Math.sin(a), hx = D.hip[0], hy = D.hip[1];
  const B = (x, y) => { const dx = x - hx, dy = y - hy; return { x: p.bx + hx + dx * c - dy * s, y: hy + dx * s + dy * c + p.crouch }; };
  const N0 = B(D.nk[0], D.nk[1]), na = (D.nkA + p.neck - p.lean * 0.6) * D2R, N1 = { x: N0.x + Math.cos(na) * D.nkL, y: N0.y - Math.sin(na) * D.nkL };
  const hw = p.head * D2R, hc = Math.cos(hw), hs = Math.sin(hw), k = D.hs;
  const H = (x, y) => ({ x: N1.x + (x * hc + y * hs) * k, y: N1.y + (-x * hs + y * hc) * k });
  return { D, T, B, N0, N1, H, na };
}
// a tapering curl from q: start angle a (degrees, 0 forward, 90 up), n steps of l, each turned by t degrees more
const amCurl = (q, a, n, l, t) => { const o = [q]; for (let i = 0; i < n; i++) { const r = (a + t * i) * D2R, b = o[i]; o.push({ x: b.x + Math.cos(r) * l, y: b.y - Math.sin(r) * l }); } return o; };

// the same with a wave running down it: bends one way, then back
const amWave = (q, a, n, l, t, w, ph) => { const o = [q]; for (let i = 0; i < n; i++) { const r = (a + t * i + (i > n * 0.62 ? -t * 2.1 * (i - n * 0.62) : 0) + Math.sin(i * 0.75 - ph) * w * (i / n)) * D2R, b = o[i]; o.push({ x: b.x + Math.cos(r) * l, y: b.y - Math.sin(r) * l }); } return o; };
{ const was = sprShadow; sprShadow = (g, st, ...a) => { if (!st || !st.noSh) was(g, st, ...a); }; }          // (a copy has no shadow)

function amDraw(L, p, st, o) {
  const R = amRig(L, p), { D, T, B, N0, N1, H } = R, hs = D.hs, kit = p.cp ? D.ck : D.kit, cp = p.cp, q0 = p.q;
  scStart(st, kit, [-140, -170, 150, 16], Math.floor(q0 * 12), p.yaw);
  const M = scM(), P = scPoint(T, 0.5), PH = scHead(T, 0.5, N1, p.hyaw), dir = (a, b) => M.norm(M.sub(b, a));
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
  const dz = D.dz; hind(-dz, 4, p.hf, p.hfL); fore(-dz, 4, p.ff, p.ffL); hind(dz, 0, p.hn, p.hnL); fore(dz, 0, p.fn, p.fnL);

  // ---- the trunk: haunch, a waist tucked right up, the deep narrow chest, the point of the shoulders
  const hip = B(D.hip[0], D.hip[1]), mid = B(D.mid[0], D.mid[1]), sh = B(D.sh[0], D.sh[1]);
  M.ball(P(hip), D.hipR, hide); M.mass(P(hip), P(mid), D.hipR * 0.92, D.mid[2] * br, hide); M.mass(P(mid), P(sh), D.mid[2] * br, D.chestR * br, hide);
  M.mass(P(B(D.sh[0] - 5, D.sh[1] - D.chestR * 0.42)), P(B(D.sh[0] + 3, D.sh[1] - D.chestR * 0.35)), D.hump, D.hump * 0.85, hide);
  M.mass(P(N0), P(N1), D.nkR[0], D.nkR[1], hide);

  // ---- the tail, or tails: long plumes of ash, lit at the very end
  const plume = (c, d, w, hot) => { for (let i = 0; i < c.length - 1; i++) { const k = i / (c.length - 1), e = (i + 1) / (c.length - 1), r = x => w * (0.35 + Math.sin(Math.min(1, x * 1.15) * Math.PI * 0.86) * 0.85) * (x > 0.96 ? 0.3 : 1); M.mass(P(c[i], d), P(c[i + 1], d), r(k), r(e), k < 0.22 && !cp ? hide : 'ash', 0.8); } if (hot && !cp) M.ball(P(c[c.length - 1], d), w * 0.4, 'fire', 0.3); return c; };
  const tr = B(D.hip[0] - D.hipR * 0.8, D.hip[1] - D.hipR * 0.3), sw = i => Math.sin(q0 * 1.6 - i) * 5, tails = [];
  if (L === 'A') tails.push([plume(amCurl(tr, 206 + p.tail + sw(0), 9, 5.6, -5 + p.tailC), 0, 4.2, 0), 0]);
  if (L === 'B') tails.push([plume(amCurl(tr, 232 + p.tail + sw(0), 5, 4.6, -6 + p.tailC), 0, 4.2, 0), 0]);
  if (L === 'C') { const n = cp ? 1 : p.tails; for (let i = 0; i < n; i++) { const j = n === 1 ? 1 : i, d = (j - 1) * -5; tails.push([plume(amWave(tr, [222, 186, 150][j] + p.tail + sw(j * 1.3), 13, 6, [-13.5, -10.5, -9][j] + p.tailC, [9, 8, 7][j], q0 * 1.4 + j * 1.9), d, 5.8, 1), d]); } }

  // ---- B's collar of burnt quills, coals between them
  const quills = [];
  if (L === 'B') for (let i = 0; i < 30; i++) {
    const row = i % 3, k = Math.floor(i / 3) / 9, a = lerp(-1.75, 1.35, k) + row * 0.08, c = { x: lerp(N0.x, N1.x, 0.12 + row * 0.24) - 2, y: lerp(N0.y, N1.y, 0.12 + row * 0.24) }, rr = D.nkR[0] * (1.02 - row * 0.1);
    const root = { x: c.x - Math.sin(R.na) * 0 - 2, y: c.y - Math.cos(a) * rr }, d = Math.sin(a) * rr, out = { x: 0.95 + 0.2 * row * -1, y: Math.sin(a) * 0.9, u: Math.cos(a) * 0.9 * (0.5 + p.mane * 0.6) + 0.12 }, u = M.norm(scDir(out));
    const l = (15 + hash2(i, 3, 9) * 10) * (0.65 + 0.4 * p.mane), rt = P(root, d); M.horn(rt, u, M.norm(M.add(u, { x: 0, y: 0, u: -0.35 })), l, 2.7, 'claw', 3, 1.3); if (!cp && i % 2) M.ball(M.add(rt, u, 2), 2.2, 'fire', 0.3); quills.push([rt, u, l]);
  }

  // ---- the head: a long jackal's wedge; the brows; the torn ear is the near one
  const mz = D.mz, jl = 11.4 * mz;
  M.ball(PH(H(0, 0)), 4.2 * hs, hide); M.mass(PH(H(0.4, 1.6)), PH(H(4.8, 2.6)), 3.5 * hs, 2.2 * hs, hide);
  M.mass(PH(H(3, 0.1)), PH(H(jl, 1.9)), 2.3 * hs, 1.1 * hs, L === 'C' ? 'ash' : hide); M.ball(PH(H(jl + 0.6, 1.5)), 1.15 * hs, 'nose');
  for (const s of [-1, 1]) M.mass(PH(H(1.6, -2.3), s * 2 * hs), PH(H(5.4, -0.6), s * 1.5 * hs), 1.05 * hs, 0.7 * hs, L === 'C' ? 'ash' : hide, 1.3);
  if (L === 'C') M.mass(PH(H(1.2, -1.4), 1.6 * hs), PH(H(3.4, -0.6), 1.3 * hs), 3 * hs, 2.2 * hs, 'ash');
  const jo = clamp(p.jaw, 0, 1.3), ja = jo * 0.66, J = k => H(1.8 + Math.cos(ja) * (jl - 2.2) * k, 3.6 + Math.sin(ja) * (jl - 2.2) * k);
  M.mass(PH(J(0)), PH(J(0.96)), 1.75 * hs, 0.85 * hs, 'low');
  if (jo > 0.15) M.poly([H(2.6, 2.8), H(jl - 1, 2.8), J(0.92), J(0.1)].map(q => PH(q, -0.6)), 'maw', { self: true, b: [0.75, 0.3, 0.3, 0.75] });
  const ear = (d, torn) => {
    const e = clamp(p.ear, 0, 1.2), k = D.ear, b1 = H(1.4, -3), b2 = H(-4.6, -0.4), tip = H(-2.4 - e * 8, (-13.5 + e * 7.5) * k), m1 = H(0.9 - e * 4.6, (-8.4 + e * 4) * k), m2 = H(-5 - e * 4, (-7 + e * 4.4) * k);
    const mix = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
    if (!torn) { M.poly([b1, m1, tip, m2, b2].map(q => PH(q, d)), hide, { b: [0.05, 0.04, 0.12, 0, -0.04], edge: 0.1 }); M.poly([mix(b1, b2, 0.22), mix(m1, m2, 0.26), mix(tip, b1, 0.16), mix(m1, m2, 0.74), mix(b1, b2, 0.7)].map(q => PH(q, d + 0.8)), 'skin', { b: 0.02 }); return; }
    const t1 = mix(m1, tip, 0.1), n1 = mix(mix(b1, b2, 0.5), mix(m1, m2, 0.5), 0.45), t2 = mix(m2, tip, 0.02);          // (a bite out of it, down to the middle)
    M.poly([b1, m1, t1, n1, b2].map(q => PH(q, d)), hide, { b: [0.05, 0.05, 0.12, 0, -0.04], edge: 0.1 }); M.poly([n1, t2, m2, b2].map(q => PH(q, d)), hide, { b: [0, 0.1, 0.02, -0.04], edge: 0.1 });
    M.poly([mix(b1, b2, 0.24), mix(b1, t1, 0.75), mix(n1, b2, 0.15), mix(b1, b2, 0.7)].map(q => PH(q, d + 0.8)), 'skin', { b: 0.02 });
  };
  ear(-2.7 * hs, 0); ear(2.5 * hs, !cp);
  M.flush();

  // ================ strokes
  const coat = cp ? D.cpS : D.hairS, ash = D.ashS, rim = Math.sin(q0 * 3) * 0.1;
  // the coat: laid back along the barrel, ragged under the belly and down the chest
  for (let i = 0; i < 110; i++) { const x = D.hip[0] - 6 + hash2(i, 1, 31) * (D.sh[0] - D.hip[0] + 14), k = clamp((x - D.hip[0]) / (D.sh[0] - D.hip[0]), 0, 1), w = lerp(D.hipR, D.chestR, k) * (1 - 0.35 * Math.sin(k * Math.PI)), y = lerp(D.hip[1], D.sh[1], k) + (hash2(i, 2, 31) - 0.55) * w * 1.5;
    M.hair(P(B(x, y), w * (0.5 + 0.5 * hash2(i, 3, 31))), { x: 0.9, y: 0.2, u: -0.3 - hash2(i, 6, 31) * 0.4 }, 3 + hash2(i, 4, 31) * 5, coat, 0.25 + hash2(i, 5, 31) * 0.6, 1, 0.02, 2.5); }
  for (let i = 0; i < 26; i++) { const k = i / 25, x = lerp(D.mid[0] - 8, D.sh[0] + 10, k), y = lerp(D.mid[1] + D.mid[2] * 0.7, D.sh[1] + D.chestR * 0.75, Math.min(1, k * 1.3)); M.hair(P(B(x, y), 2 + hash2(i, 1, 37) * 4), { x: 0.5, y: 0.2, u: -1 }, 3 + hash2(i, 2, 37) * 5, coat, 0.2 + hash2(i, 3, 37) * 0.4, 1, 0.03, 2.5); }
  for (let i = 0; i < 26; i++) { const k = hash2(i, 1, 34), c = { x: lerp(N1.x, N0.x, k), y: lerp(N1.y, N0.y, k) + lerp(D.nkR[1], D.nkR[0], k) * 0.6 }; M.hair(P(c, 2 + hash2(i, 2, 34) * 4), { x: 0.4, y: 0.2, u: -1 }, 3 + hash2(i, 3, 34) * 6, L === 'C' ? ash : coat, 0.25 + hash2(i, 4, 34) * 0.5, 1, 0.04, 2.5); }
  // the elbows and hocks feathered
  // the mane: A all the way down her spine, standing off her like smoke; C a short ruff; B ash between the quills
  const stand = p.mane, spine = k => k < 0.36 ? { x: lerp(N1.x, N0.x, k / 0.36) - 2, y: lerp(N1.y, N0.y, k / 0.36) - lerp(D.nkR[1], D.nkR[0], k / 0.36) * 0.75 } : (() => { const j = (k - 0.36) / 0.64, b = B(lerp(D.sh[0] + 2, D.hip[0] - 4, j), lerp(D.sh[1] - D.chestR * 0.8, D.hip[1] - D.hipR * 0.75, j) + Math.sin(j * Math.PI) * 4); return b; })();
  const nM = L === 'A' ? 190 : L === 'C' ? 60 : 36, span = L === 'A' ? 1 : L === 'C' ? 0.52 : 0.5;
  for (let i = 0; i < nM; i++) {
    const k = (i + hash2(i, 1, 41)) / nM * span, r = spine(k), big = L === 'A' ? 10 + 17 * Math.sin(Math.min(1, k * 1.2 + 0.15) * Math.PI) : 6 + 7 * Math.sin(k / span * Math.PI), wv = Math.sin(q0 * 2.2 - k * 9 + i % 3) * 0.28;
    const v = { x: 0.75 + wv + p.wind * 0.6, y: 0, u: 0.95 * stand + 0.12 + hash2(i, 2, 41) * 0.35 };
    M.hair(P(r, (hash2(i, 3, 41) - 0.5) * 6), v, big * (0.55 + 0.6 * hash2(i, 4, 41)) * (0.6 + 0.4 * stand), ash, 0.2 + hash2(i, 5, 41) * 0.75, i % 3 ? 1 : 2, 0.035, 3);
  }
  // the plumes' own strokes
  for (const [c, d] of tails) for (let i = 0; i < c.length * (L === 'C' ? 11 : 7); i++) { const f = hash2(i, 1, 51) * (c.length - 1.02), a = Math.floor(f), b = { x: lerp(c[a].x, c[a + 1].x, f - a), y: lerp(c[a].y, c[a + 1].y, f - a) }, tx = c[a + 1].x - c[a].x, ty = c[a + 1].y - c[a].y, l = Math.hypot(tx, ty) || 1, side = (hash2(i, 2, 51) - 0.5) * 2, w = (L === 'C' ? 5.4 : 3.4) * Math.sin(Math.min(1, f / (c.length - 1) + 0.12) * Math.PI * 0.9);
    M.hair(P({ x: b.x - ty / l * side * w, y: b.y + tx / l * side * w }, d + 3), { x: -(tx / l) * 1 + ty / l * side * -0.5, y: 0, u: -ty / l - tx / l * side * 0.5 }, 4 + hash2(i, 3, 51) * 6, f < 2 && !cp ? coat : ash, 0.2 + hash2(i, 4, 51) * 0.75, 1, 0, 4); }
  // legs: soot strokes; teeth; the eyes
  const tooth = PK(cp ? '#8a857e' : '#f0e8d4');
  if (jo > 0.1 || L === 'B') for (let i = 0; i < 6; i++) { const x = lerp(4.4, jl - 1, i / 5), big = i === 4 || (L === 'B' && i % 2 === 0); M.line(PH(H(x, 2.7), 1.5 * hs), PH(H(x + 0.2, big ? 4.9 : 3.8), 1.5 * hs), tooth, 4); if (i < 5 && jo > 0.2) M.line(PH(J(0.2 + i * 0.16), 1.3 * hs), PH({ x: J(0.2 + i * 0.16).x, y: J(0.2 + i * 0.16).y - (i === 4 ? 2.8 : 1.6) }, 1.3 * hs), tooth, 4); }
  if (!cp) {
    M.line(PH(H(3, -0.7), 3.6 * hs), PH(H(5.2, -0.1), 3.2 * hs), AM_EMB[3], 6); M.line(PH(H(3.6, -0.9), 3.6 * hs), PH(H(4.6, -0.5), 3.4 * hs), AM_EMB[4], 6);
    for (const u of [-0.45, 0.45]) M.line(PH(H(3.3, -0.6 + u), 3.6 * hs), PH(H(5, -0.2 + u), 3.3 * hs), AM_EMB[2], 6);
    M.line(PH(H(3.5, -0.75), 3.7 * hs), PH(H(4.8, -0.3), 3.5 * hs), AM_EMB[4], 7); M.glow(PH(H(4, -0.5), 3.6 * hs), 7 + 4 * p.lit, 0.6 + 0.3 * p.lit, '#ff6a1c');
    // the light of it runs back from the corner of the eye
    for (let i = 0; i < 5; i++) M.dot(PH(H(2.4 - i * 0.7, -1 - i * 0.35), 3.6 * hs), AM_EMB[Math.max(0, 3 - i)], 5);
  } else M.line(PH(H(3, -0.7), 3.6 * hs), PH(H(4.8, -0.1), 3.2 * hs), PK('#0a0a0c'), 6);
  // embers: in A's plume, B's collar, C's tail ends
  if (!cp) for (let i = 0; i < 16; i++) { const t = (q0 * 0.5 + hash2(i, 1, 61)) % 1; let r; if (L === 'C') { const c = tails[i % tails.length]; r = P(c[0][c[0].length - 1 - (i % 3)], c[1] + 4); } else if (L === 'B') { const z = quills[(i * 7) % quills.length]; r = M.add(z[0], z[1], 3); } else r = P(spine(hash2(i, 2, 61)), 2); M.dot(M.add(r, M.norm(scDir({ x: 0.7, y: 0, u: 1 })), t * (L === 'A' ? 26 : 10)), AM_EMB[t < 0.3 ? 3 : t < 0.65 ? 2 : 1], 8); }
  // a copy comes apart at the back: holes, and flakes coming away
  if (cp) for (let Y = 0; Y < PR.h; Y++) for (let X = 0; X < PR.w; X++) { const i = Y * PR.SW + X; if (!PR.col[i]) continue; const wx = X + PR.ox, f = clamp((wx - 4) / 62, 0, 1); if (hash2(X >> 1, Y >> 1, 71) < f * 0.62) PR.col[i] = 0; }
  sprKeep(st, true, o.tint, cp ? '#b8b0a8' : '#ffc890');
}

const AM_POSES = {
  A: { idle: { lean: 2, neck: -34, head: -12, hyaw: 10, yaw: 20, fn: -7, ff: 12, hn: -9, hf: 11, tail: 4, mane: 1.1 },
    howl: { lean: -9, neck: 48, head: 58, yaw: 14, jaw: 0.85, ear: 0.9, fn: 2, ff: 8, hn: -8, hf: 4, mane: 1.5, lit: 1, tail: 24 },
    lunge: { lean: 8, crouch: 14, bx: 10, neck: -24, head: 2, yaw: 6, jaw: 1.1, ear: 1, fn: 30, fnL: 9, ff: 22, ffL: 3, hn: -24, hf: -14, mane: 0.55, wind: 1.4, lit: 1, tail: -34 } },
  B: { idle: { lean: -2, neck: -14, head: -8, hyaw: 14, yaw: 22, jaw: 0.3, fn: -5, ff: 10, hn: -7, hf: 9, mane: 0.95 },
    howl: { lean: -8, neck: 30, head: 46, yaw: 16, jaw: 1.2, ear: 0.8, fn: 4, ff: 12, hn: -3, hf: 6, mane: 1.35, lit: 1, tail: 30 },
    lunge: { lean: 9, crouch: 5, bx: 10, neck: -18, head: 4, yaw: 8, jaw: 1.25, ear: 1, fn: 24, fnL: 10, ff: 18, hn: -18, hf: -10, mane: 1, wind: 1, lit: 1, tail: -30 } },
  C: { idle: { lean: 2, crouch: 1, neck: -20, head: -8, hyaw: 12, yaw: 20, fn: -6, ff: 11, hn: -9, hf: 11, mane: 0.7 },
    howl: { lean: -8, neck: 42, head: 54, yaw: 14, jaw: 0.9, ear: 0.9, fn: 2, ff: 8, hn: -6, hf: 5, mane: 1.3, lit: 1, tail: -8, tailC: 1 },
    lunge: { lean: 7, crouch: 10, bx: 10, neck: -26, head: 2, yaw: 6, jaw: 1.1, ear: 1, fn: 28, fnL: 9, ff: 20, ffL: 3, hn: -24, hf: -14, mane: 0.4, wind: 1.2, lit: 1, tail: 18, tailC: 2.5, tails: 1 } },
};
for (const L of ['A', 'B', 'C']) for (const n of ['', '1', '2']) {
  const poses = {}; for (const k in AM_POSES[L]) poses[k] = amP(Object.assign({}, AM_POSES[L][k], n ? { cp: 1 } : {}));
  if (n) poses.lunge = amP(Object.assign({}, AM_POSES[L][n === '1' ? 'idle' : 'lunge'], { cp: 1 }, n === '1' ? { neck: -10, yaw: 34 } : { yaw: 12, fnL: 2, crouch: 4, neck: -8 }));
  ART['am' + L + n] = { rest: 'idle', facing: 'left', poses, stride: 26, mass: 2, hitY: 46, hitX: 20, front: 40, wide: 100, tall: 90, face: { x: -44, y: -60 }, noShadow: !!n,
    shoulder: () => ({ x: -20, y: -50 }), hurt: () => ({}), idle(p, t) { p.q = Math.floor(t * 12) / 12 + (n ? +n * 0.7 : 0); },
    glowOf(v, t, out) { if (n || !v.p) return; const R = amRig(L, v.p), q = R.H(6, 0); out.push({ x: v.x - q.x, y: v.y + q.y, r: 26 + 20 * v.p.lit, col: [255, 120, 50], a: 0.14 + 0.12 * v.p.lit }); },
    draw(p, st, o = {}) { st.noSh = !!n; amDraw(L, p, st, o); } };
  KITS['am' + L + n] = { name: 'Ash Mother', art: 'am' + L + n, hp: 5800, stats: { str: 60, mag: 50, def: 14, res: 18, spd: 28 }, stagger: 40, moves: [] };
}
