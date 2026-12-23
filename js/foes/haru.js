'use strict';
// LORD HARU's body (plan 74, step 2; look C, the Long Watch): a straw hat with petals on it, a faded blue robe over dark wide trousers, three
// plates of armour on the near shoulder, and Late Spring, a slim curved sword. He keeps completely still: what moves is his hair, his sleeves
// and hem, and the petals. No mouth. Uses juggler.js's small drawing helpers (jgAt, jgChain, jgWorld). The look sheet: tools/blossom-concept.js.
//
// More to a pose than the usual:  sw 0 the sword at home, 1 in the near hand (wa its angle), 2 across his knees   op px the thumb has pushed it out   sa which way the handle points
//   ht the hat's tilt, hy px it's lifted   lt the letter: 1 open, 2 folded, 3 folded again   cup 1 in the near hand, 2 in two halves   pe a petal, at (pex, pey)
//   sy how the hem and sleeves hang, px   rip tears in his robe, 0 to 6 (v.u.hrRips)   s0.. his hair

const HR_HAIR = ['#141018', '#2a2230', '#44384a', '#6c5c70', '#b4a0b4'];
const HRB = { hip: 22, sh: 12, thigh: 10.4, shin: 11, headUp: 31.6,
  pal: { s: '#d8a494', S: '#fbe0cc', T: '#fff4e8', a: '#7a4c50', e: '#1a0c14', w: '#ffffff', i: '#8a2450', W: '#f0eef8', J: '#bcb8d0', c: '#1c2a40', C: '#36506c', d: '#5c809c', D: '#94b8c8', 1: HR_HAIR[0], 2: HR_HAIR[1], 3: HR_HAIR[2], 4: HR_HAIR[3], 5: HR_HAIR[4] },
  ramps: { hair: HR_HAIR.slice(0, 4), skin: ['#7a4c50', '#d8a494', '#fbe0cc', '#fff4e8'], skinF: ['#5c383c', '#a87c70', '#c8a898', '#e0c4b4'], rose: ['#6a1840', '#b83c70', '#ec7ca4', '#ffd4e0'], steel: ['#3a4464', '#8494b8', '#d4def2', '#ffffff'], hilt: ['#0e0c18', '#262236', '#4a4460', '#8a84a4'], saya: ['#0c0810', '#22141f', '#48283c', '#94607c'],
    gold: ['#5a3c14', '#a87c34', '#e4bc60', '#fff0b8'], white: ['#8480a0', '#bcb8d0', '#f0eef8', '#ffffff'], ink: ['#0a0812', '#1a1626', '#2e283e', '#524a68'], inkF: ['#07060d', '#12101b', '#201c2c', '#3a344a'], blue: ['#1c2a40', '#36506c', '#5c809c', '#94b8c8'], blueF: ['#142030', '#283c52', '#446078', '#6c8ca0'],
    straw: ['#4a3018', '#8c6430', '#c89c54', '#f0d490'], iron: ['#10141e', '#283040', '#4a566a', '#90a0b4'], boot: ['#0c0a12', '#201c2a', '#3a3448', '#5c5470'], clay: ['#2c3c40', '#587074', '#98b4b0', '#dcece4'], wood: ['#1c1014', '#402830', '#6c4848', '#a07468'] } };
const HR_HEAD = ['.....33444333.....', '...3344455444333..', '..334455543444433.', '..344554334444443.', '.3344543333444443.', '.3445433334434443.', '..333444S34SS43...', '..33344SSS4SSS3...', '..3334SSSSSSSSS...', '..3334SSSSSSSSS...', '..333SSeeeSSSee...', '..33sSSwiiSSSwi...', '..33sSSSSSSSSSSS..', '..3.sSSSSSSSSSS...', '...3.asSSSSSSs....', '......asSSSSs.....', '.......sSSs.......', '.......sSSs.......'];          // (turned toward the party: the near eye whole, the far one narrow at the edge of his face)
const HR_HEADC = HR_HEAD.map((r, i) => (i === 10 ? '..333SSSSSSSSSS...' : i === 11 ? '..33sSSeeeSSSee...' : r));          // (eyes shut)
const HR_DARK = H => H.map((r, i) => (i < 13 ? r.replace(/[2345]/g, c => c - 1) : r)), HR_HEADN = HR_DARK(HR_HEAD), HR_HEADNC = HR_DARK(HR_HEADC);          // (with his hat off, out of its shade: black)
HRB.torso = ['....1JWSSWJ1....', '...12JWSSWJ21...', '..1223JWSWJ321..', '..12334WWJ3321..', '..12334WJ33321..', '..123344333321..', '...1233433321...', '...JWWJWWJWWJ...', '...JWWWWWWWWJ...', '...JJJJJJJJJJ...', '...cCdDDDDdCc...', '...cCdDDDDdCc...', '...cCdDDDDdCc...', '...cCdDDDDdCc...'].map(r => r.replace(/[1234]/g, c => ({ 1: 'c', 2: 'C', 3: 'd', 4: 'D' })[c]));

// ---------------------------------------------------------------- poses
const HR_BASE = { fl: 1, face: 0, roll: 0, piv: 27, sw: 0, wa: 0, op: 0, sa: -20, ht: 0, hy: 0, lt: 0, cup: 0, pe: 0, pex: 0, pey: 0, sy: 0, rip: 0, shut: 0, gl: 0, bl: 38, nh: 0, ns: 0 };          // (bl: how long the blade is, 0 only the handle; nh 1 his hat's gone, ns 1 he has no sword at all)
const HR_POSES = (function () {
  const P = {}, A = (n, o) => { P[n] = o; }, W = (n, o) => Object.assign({}, P[n], o), AR = (a, b, c, d, e, f, g, h) => ({ rEx: a, rEy: b, rHx: c, rHy: d, lEx: e, lEy: f, lHx: g, lHy: h });
  const HOME = AR(-5, -26, 5, -25, 8, -25, 9, -17);          // (the near hand on the scabbard, the thumb by the guard)
  A('idle', Object.assign({ ff: 5, fb: -5 }, HOME)); P.home = P.idle; A('ready', W('idle', { op: 3, tip: 6 })); A('hover', W('idle', {}));
  A('guard', Object.assign({ ff: 10, fb: -9, drop: 5, lean: 3, tip: 6, op: 3 }, HOME)); A('parry', W('guard', {}));
  A('hurt', Object.assign({ ff: 3, fb: -13, drop: 3, lean: -7, tip: -14, ht: -10, hy: 1, shut: 1 }, AR(-9, -27, 1, -26, 8, -31, 16, -34)));
  A('dazed', Object.assign({ ff: 9, fb: -8, drop: 7, lean: 7, tip: 18, ht: 6, shut: 1, sa: -58 }, AR(-2, -22, 8, -24, 8, -24, 12, -16)));
  // putting his hat straight with two fingers
  A('brim', W('idle', { fb: -8, lEx: 12, lEy: -34, lHx: 14, lHy: -45, tip: 6 }));
  // on the bench: the letter, folded twice, up the sleeve; the tea
  const S = { ff: 13, fb: 7, drop: 11 };
  A('read', Object.assign({}, S, { lean: 1, tip: 10, lt: 1 }, AR(3, -26, 11, -32, 9, -26, 17, -33))); A('fold1', W('read', { lt: 2, rHx: 12, rHy: -30, lHx: 16, lHy: -31 })); A('fold2', W('read', { lt: 3, rHx: 13, rHy: -29, lHx: 15, lHy: -29 }));
  A('tuck', Object.assign({}, S, { lean: 1, tip: 6, lt: 0 }, AR(1, -25, 9, -27, 9, -25, 14, -26)));
  A('rchA', Object.assign({}, S, { lean: -1, tip: 2 }, AR(-8, -27, -14, -24, 8, -25, 12, -24))); A('cupUp', Object.assign({}, S, { cup: 1, tip: 4 }, AR(0, -26, 10, -29, 8, -25, 12, -24))); A('sip', Object.assign({}, S, { cup: 1, lean: -2, tip: -12, shut: 1 }, AR(5, -30, 9, -40, 8, -25, 12, -24)));
  A('rise', Object.assign({ ff: 10, fb: 1, drop: 7, lean: 9, tip: 8 }, HOME));
  A('wkA', Object.assign({ ff: 10, fb: -9, drop: 1, lean: 2 }, HOME)); A('wkB', Object.assign({ ff: 1, ffy: 2, fb: -1, lean: 2 }, HOME));
  A('tick', W('idle', { op: 4, tip: 8, ff: 7, fb: -7, drop: 2, gl: 1 })); A('tick2', W('tick', { tip: -2, gl: 0 }));
  // the last time he puts it away
  const HL = { lEx: 10, lEy: -24, lHx: 8, lHy: -24 };
  A('up', Object.assign({ ff: 6, fb: -6, tip: 0, sw: 1, wa: -64, rEx: 8, rEy: -25, rHx: 17, rHy: -30 }, HL)); A('put', W('up', { wa: 148, rEx: 12, rEy: -31, rHx: 30, rHy: -36, tip: 0 })); A('miss', W('up', { wa: 137, rEx: 9, rEy: -29, rHx: 17, rHy: -28, tip: 0 }));
  A('look', W('miss', { tip: 22, lean: 3, ht: 0 })); A('bkA', W('up', { wa: 60, tip: 14, rEx: 0, rEy: -23, rHx: 8, rHy: -19, ff: 9, fb: -7 })); A('bkB', W('bkA', { ff: 0, fb: -1, fby: 2 }));
  A('sit', Object.assign({}, S, { sw: 2, lean: -1, tip: 4 }, AR(-2, -25, 8, -24, 8, -25, 13, -24))); A('sitR', Object.assign({}, S, { sw: 2, lean: -1, tip: 2 }, AR(-8, -27, -14, -24, 8, -25, 13, -24))); A('sitC', Object.assign({}, S, { sw: 2, cup: 1, tip: 2 }, AR(0, -26, 10, -32, 8, -25, 13, -24)));
  A('half', Object.assign({}, S, { sw: 2, cup: 2, tip: 14, lean: 1 }, AR(0, -26, 9, -31, 8, -26, 17, -31))); A('half2', W('half', { tip: -6, lean: -1 }));
  for (const n in P) P[n] = Object.assign({}, CAST_BASE, HR_BASE, P[n]); return P;
})();

// ---------------------------------------------------------------- his things
function hrPetal(p, R, i, over = true) { const D = (x, y, c) => { const X = Math.floor(p.x - PR.ox) + x, Y = Math.floor(p.y - PR.oy) + y; if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return; const j = Y * PR.SW + X; if (PR.col[j] && !over) return; PR.col[j] = R.rose[c]; PR.id[j] = SMEAR; }; i = ((i % 4) + 4) % 4; D(0, 0, 'l'); D(1, i > 1 ? 1 : 0, 'h'); if (i !== 1) D(0, 1, 'm'); if (i === 3) D(1, 0, 'l'); if (i === 2) D(2, 1, 'm'); }
function hrSword(c, ang, L, R, s = 1) {          // (Late Spring: s is which side its edge is)
  const at = jgAx(c, ang), bow = u => -s * Math.sin(u * Math.PI * 0.5) * u * L * 0.07; prPart(); prCap(at(-9), at(3), 1.2, 1.2, R.hilt); for (let k = -8; k < 3; k += 3) prDot(at(k), R.hilt.h);
  const A = [], B = []; for (let i = 0; i <= 10; i++) { const u = i / 10; A.push(at(4 + u * L, bow(u) - s * 0.9)); B.unshift(at(4 + u * (L - 2), bow(u) + s * (u > 0.92 ? 0 : 1.1))); }
  if (L > 4) { prPart(); prPoly(A.concat(B), R.steel, 0.3); for (let i = 0; i < 10; i++) prLine(at(4 + i / 10 * L, bow(i / 10) + s * 0.4), at(4 + (i + 1) / 10 * L, bow((i + 1) / 10) + s * 0.2), R.steel.h, true); } prPart(); prCap(at(3.6, -2.4), at(3.6, 2.4), 0.8, 0.8, R.gold);
}
function hrHome(a, ang, op, full, R) {          // (the scabbard, and the sword in it when it's home)
  const at = jgAx(a, ang), P = []; for (let i = 0; i <= 8; i++) P.push(at(-i / 8 * 31, -Math.sin(i / 8 * 1.57) * i / 8 * 3)); prPart(); prChain(P, P.map(() => 1.5), R.saya); prLine(P[1], P[6], R.saya.h, true); prPart(); prNoRim(); prCap(at(-6, -1.4), at(-6, 1.4), 0.8, 0.8, R.rose);
  if (!full) return at; if (op > 0.5) { prPart(); prNoRim(); prCap(at(0), at(op), 1, 1, R.steel); for (let k = 0; k <= op; k++) prDot(at(k), R.steel.h); } prPart(); prCap(at(op + 2), at(op + 11), 1.3, 1.2, R.hilt); for (let k = 3; k < 11; k += 3) prDot(at(op + k), R.hilt.h); prPart(); prCap(at(op + 1, -2.6), at(op + 1, 2.6), 0.9, 0.9, R.gold); return at;
}
function hrLegs(G, R, sy) {
  const h = { x: (G.front.H.x + G.back.H.x) / 2, y: G.hipY - 2 }, w = 4.8;
  for (const [L, n, s] of [[G.back, 'inkF', -1], [G.front, 'ink', 1]]) { const k = L.K, f = L.F; prPart(); prCap(jgAt(f, -0.4, 0), jgAt(f, 3.6, 0.6), 1.3, 1, R.boot); prPart(); prPoly([jgAt(h, -4.4, 0), jgAt(h, 4.4, 0), jgAt(k, 3.8, 0), jgAt(f, w + sy * 0.3, 0.2), jgAt(f, sy * 0.4, 1), jgAt(f, -w + sy * 0.5, 0.2), jgAt(k, -3.8, 0)], R[n], 0.7); for (const q of [-0.5, 0.05, 0.55]) jgFold(jgAt(h, q * 5 + s, 3), jgAt(f, q * w + sy * 0.4, 0), R[n][q > 0.3 ? 'l' : 'd']); }
}
function hrSleeve(s, e, h, R, r, len, sy) {
  prPart(); prCap(s, e, 2.8, 2.9, R[r]); const m = jgMix(e, h, 0.88);
  prPart(); prPoly([jgAt(e, -1.4, -2.4), jgAt(m, 0, -2.2), jgAt(m, 1, 2), jgAt(m, 0.6 + sy, len), jgAt(jgMix(e, m, 0.35), -2.4 + sy * 1.2, len + 0.8), jgAt(e, -2.6 + sy * 0.4, 2)], R[r], 0.8); jgFold(e, jgAt(jgMix(e, m, 0.5), sy, len - 1), R[r].d);
}
function hrHat(p, G, R) {
  const c = jgHeadOn(p, G, 0, -13 - p.hy), a = (Math.round(p.tip / 8) * 8 + Math.round(p.ht / 4) * 4) * D2R, u = (x, y) => { y += 10; return { x: c.x + x * Math.cos(a) - y * Math.sin(a), y: c.y + x * Math.sin(a) + y * Math.cos(a) }; }, H = [u(-18, -9.5), u(-9, -14.5), u(-1, -21), u(1.5, -21), u(9, -14.5), u(18, -9.5), u(8, -8), u(-8, -8)];
  prPart(); prPoly(H, R.straw, 0.8); for (const x of [-14, -8, -3, 2, 7, 13]) jgFold(u(0, -20), u(x, -8.6), R.straw[x > 0 ? 'l' : 'm']); prLine(H[0], H[7], R.straw.d, true); prLine(H[7], H[6], R.straw.d, true); prLine(H[6], H[5], R.straw.d, true); for (const [x, y] of [[-12, -13], [6, -15], [12, -12], [-4, -18]]) hrPetal(u(x, y), R, Math.abs(x));
}
function hrCup(q, R, k = 0) {          // (k: 0 whole, -1 or 1 one half of it, cut clean)
  const x0 = k > 0 ? 0 : -3, x1 = k < 0 ? 0 : 3; prPart(); prPoly([jgAt(q, x0, -2.6), jgAt(q, x1, -2.6), jgAt(q, x1 * 0.95, 0.4), jgAt(q, x1 * 0.45, 2.4), jgAt(q, x0 * 0.45, 2.4), jgAt(q, x0 * 0.95, 0.4)], R.clay, 0.8); jgFold(jgAt(q, x0, -2.6), jgAt(q, x1, -2.6), R.clay.h); if (k) jgFold(jgAt(q, k > 0 ? 0.2 : -0.6, -2), jgAt(q, k > 0 ? 0.2 : -0.6, 2), R.white.h);
}
// the bench he keeps the gate from, and the cup on it. Kept as pictures
const HR_PICS = {};
function hrPic(n) {
  if (HR_PICS[n]) return HR_PICS[n]; castRamps(HRB); const R = HRB.R; prBegin(-40, -40, 40, 8);
  if (n === 'bench') { for (const x of [-13, 13]) { prPart(); prPoly([{ x: x - 2, y: -9 }, { x: x + 2, y: -9 }, { x: x + 2.6, y: 0 }, { x: x - 2.6, y: 0 }], R.wood); } prPart(); prPoly([{ x: -17, y: -12 }, { x: 18, y: -12 }, { x: 18, y: -8.8 }, { x: -17, y: -8.8 }], R.wood, 0.3); prLine({ x: -18, y: -12 }, { x: 18, y: -12 }, R.wood.h, true); for (const x of [-9, 3, 12]) prLine({ x, y: -10 }, { x: x + 5, y: -10 }, R.wood.m, true); } else hrCup({ x: 0, y: -3 }, R);
  prOutline(); const c = document.createElement('canvas'); c.width = PR.w; c.height = PR.h; const g = c.getContext('2d'), I = g.createImageData(PR.w, PR.h), D = new Uint32Array(I.data.buffer); for (let y = 0; y < PR.h; y++) for (let x = 0; x < PR.w; x++) D[y * PR.w + x] = PR.col[y * PR.SW + x]; g.putImageData(I, 0, 0); return (HR_PICS[n] = { c, ox: PR.ox, oy: PR.oy });
}
const HR_BX = 24, hrBench = v => { const V = View, F = V.F; if (v.hrProp === F) return; v.hrProp = F; const u = v.u; (V.props = V.props || []).push({ F, t0: 0, t1: 1e9, y: () => u.y - 1, draw(q) { q.imageSmoothingEnabled = false; const x = Math.round(u.x + HR_BX), y = Math.round(u.y - 1), B = hrPic('bench'); q.globalAlpha = 0.35; q.fillStyle = '#05060c'; q.fillRect(x - 19, y, 38, 2); q.globalAlpha = 1; q.drawImage(B.c, x + B.ox, y + B.oy); if (!v.hrCupOut) { const C = hrPic('cup'); q.drawImage(C.c, x + 13 + C.ox, y - 11 + C.oy); } } }); };

// ---------------------------------------------------------------- him
const HR_SN = 7, HR_SL = 3.4, hrNape = (p, G) => jgHeadOn(p, G, -5, -5), hrRun = (s, a, d) => smooth(clamp((s - a) / d, 0, 1));
ART.haru = {
  rest: 'idle', mirror: true, wonPose: 'idle', poses: HR_POSES, hz: 60, face: { x: 1, y: -41 }, hitX: 4, hitY: 27, front: 5, tall: 66, mass: 1.1, stride: 0,
  shoulder: p => castRig(HRB, p).sR, hurt: (h, p) => { const H = HR_POSES.hurt, o = {}; for (const c of ['lean', 'tip', 'ff', 'fb', 'drop', 'ht', 'hy', 'lEx', 'lEy', 'lHx', 'lHy', 'rEx']) o[c] = H[c]; return p.drop > 9 ? { lean: p.lean - 5, tip: p.tip - 10 } : o; },
  idle(p, t, id) {
    // still. One slow breath, and now and then a petal lands on his shoulder and he takes it off with two fingers
    if (Math.floor((t + id) * 10) % 40 < 20) { p.rEy += 0; } else { p.tip += 0; p.lHy += 1; }
    const q = (t + id * 2) % 12, sx = -7, sy = -38; if (q < 1.6 || q > 8.2) return; p.pe = 1 + Math.floor(q * 5) % 4;
    if (q < 4) { const k = (q - 1.6) / 2.4; p.pex = sx + 26 * (1 - k) * Math.cos(k * 5) + 6 * (1 - k); p.pey = sy - 34 * (1 - k); return; }
    p.pe = 1; p.pex = sx; p.pey = sy; if (q < 5.2) return;
    const up = smooth(clamp((q - 5.2) / 0.5, 0, 1)), out = smooth(clamp((q - 6) / 0.5, 0, 1)), back = smooth(clamp((q - 7.1) / 0.5, 0, 1)), M = (a, b, c, d) => lerp(lerp(lerp(a, b, up), c, out), d, back);
    p.lEx = M(p.lEx, 8, 12, p.lEx); p.lEy = M(p.lEy, -31, -30, p.lEy); p.lHx = M(p.lHx, -4, 20, p.lHx); p.lHy = M(p.lHy, -38, -36, p.lHy); p.tip -= 10 * up * (1 - out); p.tip += 4 * out * (1 - back); p.lf = up > 0.02 && back < 0.98 ? 1 : 0;
    if (q > 5.75) { p.pex = p.lHx + 2; p.pey = p.lHy - 2; } if (q > 7) { const k = q - 7; p.pe = 1 + Math.floor(q * 6) % 4; p.pex = 22 + 16 * k + 3 * Math.sin(k * 7); p.pey = -38 + 22 * k * k; }
  },
  state(v, p, t, a) {
    hrBench(v); const u = v.u, dt = clamp(t - (v.hrT == null ? t : v.hrT), 0, 0.1); v.hrT = t; v.hrCupOut = p.cup > 0.5 || v.hrSplit === View.F; if (p.cup > 1.5) v.hrSplit = View.F;
    const busy = a || u.down || u.broken || (v.react && t >= v.react.t0), arr = View.F.arrive && View.F.arrive[u.id] != null && t < View.F.arrive[u.id] + ARRIVE.haru.len;
    if (u.broken && !u.down && !a) { for (const c of ['ff', 'fb', 'drop', 'lean', 'tip', 'ht', 'sa', 'shut', 'rEx', 'rEy', 'rHx', 'rHy', 'lEx', 'lEy', 'lHx', 'lHy']) p[c] = HR_POSES.dazed[c]; p.lean += 1.6 * Math.sin(t * 1.9); p.tip += 4 * Math.sin(t * 1.9 - 0.5); p.pe = 0; }
    // hit: a moment later he puts his hat straight. Aimed at: his thumb goes to the guard and pushes, and a line of light shows
    if (v.hit && v.hit.t0 <= t && v.hrHit !== v.hit.t0) { v.hrHit = v.hit.t0; v.hrHitF = View.F; }
    if (!busy && !arr && v.hrHitF === View.F) { const s = t - v.hrHit - 0.5; if (s > 0 && s < 1.1) { const k = smooth(clamp(s / 0.22, 0, 1)) * (1 - smooth(clamp((s - 0.75) / 0.3, 0, 1))), B = HR_POSES.brim; for (const c of ['lEx', 'lEy', 'lHx', 'lHy', 'tip', 'fb']) p[c] = lerp(p[c], B[c], k); p.ht = s < 0.42 ? -8 : 0; p.lf = 1; p.pe = 0; } else if (s <= 0) p.ht = Math.min(p.ht, -8); }
    const aim = !busy && !arr && ((typeof Menu !== 'undefined' && Menu.mode === 'target' && Menu.targetId() === u.id) || v.hrAimTest); v.hrAim = clamp((v.hrAim || 0) + (aim ? dt / 0.12 : -dt / 0.25), 0, 1); if (v.hrAim > 0) { const k = smooth(v.hrAim); p.op = Math.max(p.op, 4 * k); p.tip += 7 * k; p.drop += 1.4 * k; p.ff += 2 * k; p.fb -= 2 * k; if (aim) { v.hrAimT = (v.hrAimT || 0) + dt; p.gl = v.hrAimT < 0.3 ? 1 : 0; } } if (!aim) v.hrAimT = 0;
    // the hem and the sleeves: a weight on a string, and a little wind
    let S = v.hrW; if (!S || t < S.t || t - S.t > 0.5) S = v.hrW = { t, x: v.x, a: 0, da: 0, vx: 0 }; const n = Math.min(30, Math.floor((t - S.t) * 60 + 1e-6)); if (n) { const vx = (v.x - S.x) / n, ax = (vx - S.vx) / n, m = p.fl > 0.5 ? 1 : -1; for (let i = 0; i < n; i++) { S.da += -0.05 * S.a - 0.16 * S.da + 0.9 * ax * m + 0.06 * vx * m; S.a = clamp(S.a + S.da, -9, 9); } S.x = v.x; S.vx = vx; S.t += n / 60; }
    p.sy += Math.round(S.a + 0.8 * Math.sin(t * 1.3) + 0.5 * Math.sin(t * 2.9)); p.rip = u.hrRips || 0;
    const G = castRig(HRB, p); v.hrHand = jgWorld(v, p, G.hand); jgAngles(v, p, jgChain(v, 'hrTail', jgWorld(v, p, hrNape(p, G)), HR_SN, HR_SL, t, { drag: 0.92, g: 0.11, wind: 0.045 }), 's', HR_SN);
  },
  draw(p, st, o = {}) {
    const ch = castRamps(HRB), R = HRB.R, G = castRig(HRB, p), h = { x: G.lean * 0.3, y: G.hipY - 2 }, sy = Math.round(p.sy), low = p.drop > 9, held = p.sw > 0.5 && p.sw < 1.5; prBegin(-150, -150, 150, 40);
    { const S = jgStrand(hrNape(p, G), p, 's', HR_SN, HR_SL); prPart(); prRibbon(S, 3, 1, R.hair, { phase: 0.4 }); jgFold(S[1], S[4], PK(HR_HAIR[3])); prPart(); prNoRim(); prCap(jgAt(S[1], -1.2, 0), jgAt(S[1], 1.2, 0.4), 0.7, 0.7, R.rose); }
    const farArm = () => { castArm(G.sL, G.elL, G.handL, R.blueF, R.skinF, 1.6); hrSleeve(G.sL, G.elL, G.handL, R, 'blueF', 9, sy); prPart(); prNoRim(); prEll(jgAt(G.handL, 1, 0), 1.7, 1.6, R.skinF); }; if (!p.lf) farArm();
    hrLegs(G, R, sy); castTorso(HRB, G, HRB.torso, ch);
    { const fx = low ? G.front.K.x - 1 : 8, P = low ? [[-4.6, 0], [4.6, 0], [fx, 1], [fx + 1, 7], [3, 6], [-3, 5], [-7, 4]] : [[-4.6, 0], [4.6, 0], [8, 9], [9 + sy * 0.7, 15], [4 + sy * 0.8, 14], [1 + sy, 17], [-4 + sy, 15], [-7 + sy * 1.2, 18], [-11 + sy * 1.2, 15], [-8, 8]], Q = P.map(([x, y]) => jgAt(h, x, y)); prPart(); prPoly(Q, R.blue, 0.8); jgFold(jgAt(h, 2, 1), Q[low ? 4 : 3], R.blue.d); jgFold(jgAt(h, -2, 1), Q[Q.length - 2], R.blue.d); }
    // the tears: one for every time you got him clean, with pink in it
    const RP = [[-5, 7, 3, 4], [4, 6, 2, 5], [-2, -9, 4, 2], [-7, 11, 4, 2], [1, 10, 2, 3], [3, -6, -3, 3]]; for (let i = 0; i < Math.min(6, p.rip); i++) { const [x, y, a, b] = RP[i], c = jgAt(h, x, y), e = jgAt(c, a, b); for (let k = 0; k <= 8; k++) { const q = jgMix(c, e, k / 8); hrPetalDot(q, R.rose.m); if (k > 1 && k < 7) hrPetalDot(jgAt(q, 1, 0), R.rose.h); } }
    prPart(); prNoRim(); prCap(jgAt(h, -5, 0), jgAt(h, 5, 0), 1.3, 1.3, R.white);
    const m = jgAt(h, 7, -1), club = p.sh > 0.5, at = club ? hrHome(jgAx(G.hand, p.wa)(9), p.wa + 180, 0, true, R) : hrHome(m, p.sa, p.op, p.sw < 0.5 && p.ns < 0.5, R); if (p.sw > 1.5) hrSword(jgAt(h, 14, 0), 184, 38, R, -1); if (held && !club && p.ns < 0.5) hrSword(G.hand, p.wa, Math.round(p.bl), R, p.wa > 90 ? -1 : 1);
    if (p.gl > 0.5) { const q = at(p.op * 0.5); for (let k = 0; k <= 5; k++) for (const [x, y] of [[k, 0], [-k, 0], [0, k], [0, -k]]) if (k < 4 || !x) hrPetalDot(jgAt(q, x, y), k > 3 ? R.rose.h : R.steel.h); }
    const nearArm = () => { hrSleeve(G.sR, G.elR, G.hand, R, 'blue', low ? 7 : 10, sy); prPart(); prNoRim(); prEll(jgAt(G.hand, 0.6, 0), 1.9, 1.7, R.skin); }; if (p.lt > 0.5) hrLetter(p, G, R); nearArm();
    { const c = jgAt(G.sR, -2, 0); for (let i = 2; i >= 0; i--) { const y = i * 2.7 - 2, w = i * 0.9; prPart(); prPoly([jgAt(c, -3.2 - w, y + 1), jgAt(c, -1, y - 0.8), jgAt(c, 2.4, y + 0.2), jgAt(c, 2.6, y + 2.8), jgAt(c, -4.4 - w, y + 4)], R.iron, 0.8); if (i === 2) prLine(jgAt(c, -4.2 - w, y + 3.4), jgAt(c, 2, y + 2.4), R.rose.m, true); } }
    prPart(); prArtRot(p.nh > 0.5 ? (p.shut > 0.5 ? HR_HEADNC : HR_HEADN) : p.shut > 0.5 ? HR_HEADC : HR_HEAD, ch, G.headX, G.headY - 2, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16); if (p.nh < 0.5) hrHat(p, G, R);
    if (p.cup > 1.5) { hrCup(jgAt(G.hand, 2, -2), R, -1); hrCup(jgAt(G.handL, 2, -2), R, 1); } else if (p.cup > 0.5) { hrCup(jgAt(G.hand, 2, -2), R); prPart(); prNoRim(); prEll(jgAt(G.hand, 0.4, 0.4), 1.6, 1.4, R.skin); }
    if (p.lf) farArm(); if (p.pe > 0.5) hrPetal({ x: p.pex + G.lean * 0.6, y: p.pey + G.drop - G.air }, R, Math.round(p.pe) - 1); sprKeep(st, true, o.tint, '#ffe4d8');
  },
};
function hrPetalDot(q, c) { const x = Math.floor(q.x - PR.ox), y = Math.floor(q.y - PR.oy); if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) return; const j = y * PR.SW + x; PR.col[j] = c; PR.id[j] = SMEAR; }
function hrLetter(p, G, R) { const n = Math.round(p.lt), q = jgAt(jgMix(G.hand, G.handL, 0.5), 1, -3), w = n === 1 ? 6 : 4.4, H = n === 1 ? 7 : n === 2 ? 3.6 : 1.8; prPart(); prPoly([jgAt(q, -w, -H + 0.8), jgAt(q, w, -H - 0.8), jgAt(q, w, H - 0.8), jgAt(q, -w, H + 0.8)], R.white, 0.3); if (n === 1) for (const x of [-4, -1.5, 1, 3.5]) jgFold(jgAt(q, x, -4.6), jgAt(q, x, x === 3.5 ? 0 : 3.6), R.hilt.m); }

// ---------------------------------------------------------------- how he's found: a letter, the last of his tea, and then you
ARRIVE.haru = { len: 5.7, there: true, star: true,
  keys: [[0, 'read', 0], [0.9, 'read', 0], [1.12, 'fold1', 0.16], [1.3, 'fold1', 0], [1.46, 'fold2', 0.14], [1.64, 'fold2', 0], [1.86, 'tuck', 0.2], [2.0, 'tuck', 0], [2.24, 'rchA', 0.22], [2.32, 'cupUp', 0.02], [2.6, 'sip', 0.26], [3.05, 'sip', 0], [3.3, 'cupUp', 0.2], [3.48, 'rchA', 0.16], [3.72, 'rise', 0.22, 'in'], [3.94, 'wkA', 0.2], [4.12, 'wkB', 0.18], [4.32, 'wkA', 0.2], [4.56, 'idle', 0.22], [4.8, 'idle', 0], [4.88, 'tick', 0.08, 'in'], [5.2, 'tick', 0], [5.4, 'tick2', 0.16], [5.7, 'idle', 0.3]],
  at: (v, s) => ({ dx: (HR_BX - 3) * (1 - hrRun(s, 3.6, 0.94)) }),
  cues: [[1.0, () => Sfx.play('hrPaper', 0)], [1.36, () => Sfx.play('hrPaper', 0, { i: 1 })], [1.76, () => Sfx.play('hrCloth', 0)], [2.62, () => Sfx.play('hrSip', 0)], [3.44, () => Sfx.play('hrCup', 0)], [3.66, () => Sfx.play('hrCloth', 0)], [3.94, () => Sfx.play('hrStep', 0)], [4.32, () => Sfx.play('hrStep', 0, { i: 1 })], [4.86, () => Sfx.play('hrTick', 0)]] };
// HOW HE FALLS: he goes to put the sword away and misses. He looks at it. He sits down and picks up his tea, and the cup comes apart in two
FALL.haru = { len: 7.0, lie: 0.6,
  keys: [[0, 'hurt', 0.1, 'out'], [0.4, 'hurt', 0], [0.75, 'up', 0.3], [1.15, 'up', 0], [1.5, 'put', 0.3], [1.66, 'put', 0], [1.86, 'miss', 0.18, 'in'], [2.1, 'miss', 0], [2.3, 'look', 0.18], [3.1, 'look', 0], [3.32, 'bkA', 0.2], [3.5, 'bkB', 0.18], [3.68, 'bkA', 0.18], [3.95, 'sit', 0.24, 'in'], [4.25, 'sit', 0], [4.5, 'sitR', 0.22], [4.56, 'sitC', 0.02], [4.9, 'sitC', 0.3], [5.3, 'sitC', 0], [5.36, 'half', 0.06, 'out'], [6.3, 'half', 0], [6.6, 'half2', 0.26], [7.0, 'half2', 0]],
  at: (v, s) => ({ dx: (HR_BX - 3) * hrRun(s, 3.15, 0.75) }),
  cues: [[1.84, () => Sfx.play('hrMiss', 0)], [3.3, () => Sfx.play('hrStep', 0)], [3.66, () => Sfx.play('hrStep', 0, { i: 1 })], [3.9, (V, v, t) => { Sfx.play('hrCloth', 0); Fx.dust({ x: v.u.x + HR_BX, y: v.u.y, dir: 1, n: 3, t0: t }); }], [5.3, () => Sfx.play('hrSplit', 0)]] };

Object.assign(SOUNDS, {
  hrPaper(S, t, o = {}) { S.noise(t, 0.09, { filter: 'highpass', f0: 2600 + 500 * (o.i || 0), f1: 5200, gain: 0.1, attack: 0.02 }); S.burst(t + 0.07, { dur: 0.012, f: 3200, q: 2, gain: 0.08 }); },
  hrCloth(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 700, f1: 1500, q: 0.9, gain: 0.12, attack: 0.07 }); }, hrSip(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 1500, f1: 2800, q: 3, gain: 0.06, attack: 0.1 }); },
  hrCup(S, t) { S.burst(t, { dur: 0.014, f: 1700, q: 5, gain: 0.2 }); S.tone(t, 0.12, { type: 'sine', f0: 1480, f1: 1460, gain: 0.05, attack: 0.001 }); }, hrStep(S, t, o = {}) { S.thump(t, { f0: 130, f1: 64, dur: 0.07, gain: 0.2 }); S.burst(t + 0.01, { dur: 0.02, f: o.i ? 1300 : 1100, q: 1.2, gain: 0.06 }); },
  hrTick(S, t) { S.burst(t, { dur: 0.008, f: 4200, q: 6, gain: 0.3 }); S.tone(t, 0.5, { type: 'sine', f0: 3140, f1: 3136, gain: 0.04, attack: 0.001 }); S.tone(t, 0.3, { type: 'triangle', f0: 2093, f1: 2090, gain: 0.03, attack: 0.001 }); },
  hrMiss(S, t) { S.noise(t, 0.14, { filter: 'bandpass', f0: 2400, f1: 4200, q: 4, gain: 0.12, attack: 0.03 }); S.burst(t + 0.02, { dur: 0.012, f: 900, q: 2, gain: 0.12 }); },
  hrSplit(S, t) { S.burst(t, { dur: 0.01, f: 3000, q: 6, gain: 0.26 }); S.tone(t, 0.22, { type: 'sine', f0: 1960, f1: 1940, gain: 0.06, attack: 0.001 }); S.tone(t + 0.05, 0.16, { type: 'sine', f0: 1310, f1: 1300, gain: 0.04, attack: 0.001 }); },
});
