'use strict';
// Three looks for act 3's elite, the Brood Tamer and her drake (plan 25, 2.3; 2026-12-12). Not loaded by the game:
// tools/tamer.html stands one pair at a time beside the hero. Needs js/foes/brazier.js (bzRot, bzScales) and
// js/foes/whelp.js (ewIK) loaded first.
//
// Each look is a pair made for each other, and stands its own way on the stage:
//  A · THE RINGMASTER AND THE BULL: a tall hat, a swallow-tailed coat of scales, the goad carried like a cane. The drake
//      is built like a bull: a hump of shoulder, curled horns, its head slung low. He stands over her from behind.
//  B · THE BONE HOOD AND THE HOUND: a dragon's skull worn as a hood, a mane of hair out of the back of it, a whip made of
//      a tail's bones. The drake is lean and long in the neck and leg, an iron muzzle on him. He strains ahead at the end of
//      the chain; she leans back against it.
//  C · THE ACROBAT AND THE BEAR: a braid to her knees, a high ruff, a belt of hooks. The drake sits up on his haunches
//      like a dancing bear, forepaws hanging, so his whole belly is the furnace.
// All: dark bodies, one accent each (the tip of her whip; his chest). Poses: idle, order (she cracks the whip, his chest
// fills), strike (he goes at them).

// (the person rig the concept pages share, from tools/storm-concept.js)
const ST_R = {};
const stRamps = (pal, o) => Object.assign({ ramps: ST_R, pal }, o);
function stFree(x, y, c, over) {
  const X = Math.floor(x - PR.ox), Y = Math.floor(y - PR.oy);
  if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return;
  const i = Y * PR.SW + X;
  if (PR.col[i] && !over) return;
  PR.col[i] = c; PR.id[i] = SMEAR;
}
function stRig(C, p) {
  const G = castRig(C, p);
  const ar = C.arm || [C.thigh * 0.95, C.thigh * 0.95];
  G.elR = bwElbow(G.sR, G.hand, ar[0], ar[1]); G.elL = bwElbow(G.sL, G.handL, ar[0], ar[1]);
  G.rod = castAt(G.hand, p.ra);
  return G;
}
const stP = o => Object.assign({}, CAST_BASE, { fl: 1, ra: -90, rb: 10, rt: 30, call: 0 }, o);

Object.assign(ST_R, {
  tmScale: ['#0a080b', '#1c161b', '#33282e', '#665058'],
  tmLeath: ['#0b0706', '#1f1411', '#38241c', '#5e4030'],
  tmBoot: ['#060506', '#121013', '#221e22', '#48404a'],
  tmSkin: ['#4e3026', '#8c5a44', '#c08a68', '#e8bc96'],
  tmBone: ['#3a3026', '#74644e', '#b0a084', '#e2d6bc'],
  tmIron: ['#08080a', '#17171c', '#2e2e36', '#62626e'],
  tmHair: ['#0d0506', '#260c0c', '#471613', '#7a2c20'],
  tmWhip: ['#0c0808', '#2a1a14', '#54382a', '#8a6448'],
  tmHot: ['#8a1c06', '#e8540c', '#ffa030', '#fff0b8'],
  tmRuff: ['#2e2622', '#6a5c50', '#a69682', '#d8cab4'],
});

// ================================================================ the drakes
// Art pixels from the feet, x forward (drawn facing left), y down. One sculptor, three skeletons (D).
const DK_FIRE = ['#3a0c06', '#8a200c', '#dc4c14', '#ff8a2c', '#ffc860', '#fff2c4'].map(PK);
const dkPal = (hide, belly) => ({
  tilt: 0.5,
  pal: {
    hide: [hide, 'body', 3],
    belly: [belly, 'body', 3],
    horn: [['#0c0907', '#241c15', '#463a2c', '#74634c', '#a8967a', '#dccdae'], 'bone', 6],
    claw: [['#030202', '#0c0a09', '#1a1512', '#2e2620', '#4c4238'], 'iron'],
    veil: [['#0a0403', '#1a0906', '#2c110a', '#42190e', '#5c2413', '#7c3419'], 'veil', 1],
    iron: [['#060608', '#121216', '#22222a', '#3a3a44', '#606070', '#9a9aac'], 'iron', 6],
    fire: [['#4a1006', '#a02c0c', '#e8601c', '#ff9a38', '#ffd070', '#fff4cc'], 'fire', 9],
    maw: [['#5a1408', '#a8381a', '#e8682a', '#ffa850', '#ffd890'], 'fire', 9],
  },
  light: { eye: '#ffc24a', glow: '#ff7420' },
});
const DK = {
  A: { kit: dkPal(['#050404', '#0f0b0a', '#1c1512', '#2c201b', '#403028', '#5a4538', '#7c6250'], ['#0e0a08', '#1e1510', '#33241a', '#4a3624', '#664c32', '#866842']),
    hip: [-25, -33], hipR: 14, mid: 15.5, sh: [17, -40], chestR: 19, hump: 12, leg: [19, 18], r: [8.5, 5.6, 4.6], nk: [27, -46], nkA: 22, nkL: 19, nkR: [12, 10.5], hs: 2.05, tail: [10, 6.2, 8.5], club: 8, snout: 0.9 },
  B: { kit: dkPal(['#050507', '#0d0d11', '#19181f', '#272530', '#3a3643', '#544e5e', '#766e80'], ['#0c0a0c', '#1a1618', '#2c2426', '#423638', '#5c4c4a', '#7c6862']),
    hip: [-27, -42], hipR: 10.5, mid: 9.5, sh: [16, -43], chestR: 14.5, hump: 6, leg: [24, 22], r: [6.4, 4, 3.2], nk: [23, -50], nkA: 40, nkL: 25, nkR: [8.5, 6], hs: 1.55, tail: [12, 6, 5.6], club: 5.5, snout: 1.45 },
  C: { kit: dkPal(['#040405', '#0b0b0c', '#151415', '#221f20', '#34302f', '#4e4744', '#746a62'], ['#100e0c', '#24201c', '#3e3730', '#5a5044', '#7a6c5a', '#9c8c74']),
    hip: [-18, -24], hipR: 18, mid: 18.5, sh: [17, -27], chestR: 17, hump: 8, leg: [16, 15], r: [8, 5.6, 5], nk: [25, -30], nkA: 74, nkL: 12, nkR: [11, 10], hs: 1.95, tail: [11, 6.2, 7.5], club: 6, snout: 0.72 },
};
const DK_BASE = { lean: 0, crouch: 0, bx: 0, neck: 0, head: 0, hyaw: 0, yaw: 24, jaw: 0.12, heat: 0.55, wing: 30, open: 0, tail: 0, tailC: 0.2, fn: 0, ff: 0, hn: 0, hf: 0, paws: 0, pull: 0, beat: 0 };
const dkP = o => Object.assign({}, DK_BASE, o);

function dkRig(L, p) {
  const D = DK[L], T = q => ({ x: -q.x, y: q.y }), a = p.lean * D2R, c = Math.cos(a), s = Math.sin(a), hx = D.hip[0], hy = D.hip[1];
  const B = (x, y) => { const dx = x - hx, dy = y - hy; return { x: p.bx + hx + dx * c - dy * s, y: hy + dx * s + dy * c + p.crouch }; };
  const N0 = B(D.nk[0], D.nk[1]), na = (D.nkA + p.neck - p.lean * (L === 'C' ? 0 : 0.6)) * D2R, N1 = { x: N0.x + Math.cos(na) * D.nkL, y: N0.y - Math.sin(na) * D.nkL };
  const hw = p.head * D2R, hc = Math.cos(hw), hs = Math.sin(hw), k = D.hs;
  const H = (x, y) => ({ x: N1.x + (x * hc + y * hs) * k, y: N1.y + (-x * hs + y * hc) * k });
  return { D, T, B, N0, N1, H };
}
// where his collar is (art pixels from his feet, as drawn)
function dkCollar(L, p) { const R = dkRig(L, p), q = { x: lerp(R.N0.x, R.N1.x, 0.4), y: lerp(R.N0.y, R.N1.y, 0.4) + R.D.nkR[0] * 0.9 }; return { x: -q.x, y: q.y }; }

function dkDraw(L, p, st, o) {
  const R = dkRig(L, p), { D, T, B, N0, N1, H } = R, hs = D.hs;
  scStart(st, D.kit, [-150, -170, 150, 18], Math.floor((p.beat || 0) * 12), p.yaw);
  const M = scM(), P = scPoint(T, 0.5), PH = scHead(T, 0.5, N1, p.hyaw), dir = (a, b) => M.norm(M.sub(b, a)), UP = { x: 0, y: 0, u: 1 };
  const heat = p.heat, sit = L === 'C', br = 1 + 0.03 * Math.sin((p.beat || 0) * 2.2) + 0.05 * Math.max(0, heat - 0.6);
  const foot = (w, t, d, n, r) => {          // a broad paw and its claws
    M.mass(P(w, d), P(t, d), r, r * 0.8, 'hide');
    const f = dir(P(w, d), P(t, d));
    for (let i = 0; i < n; i++) GC.M.horn(M.add(P({ x: t.x, y: t.y + 0.6 }, d + (i - (n - 1) / 2) * r * 0.62), f, r * 0.5), f, M.norm({ x: f.x, y: f.y, u: f.u - 0.9 }), r * 1.25, r * 0.3, 'claw', 3, 1.5);
  };
  const [r0, r1, r2] = D.r, [l1, l2] = D.leg;
  const fore = (d, dx, off) => {
    const sh = B(D.sh[0] + dx - 1, D.sh[1] + D.chestR * 0.5), g = { x: D.sh[0] + dx + 2 + off, y: 0 };
    let wr, toe;
    if (sit) { const h = p.paws * (d > 0 ? 1 : 0.8); wr = { x: sh.x + lerp(13, 25, h), y: sh.y + lerp(17, -10, h) }; toe = { x: wr.x + lerp(3, 7, h), y: wr.y + lerp(6, -3, h) }; }
    else { wr = { x: g.x - 1, y: -r2 - 2.2 }; toe = { x: g.x + r2 * 1.3, y: -r2 * 0.7 }; }
    const el = ewIK(sh, wr, l1 * 0.92, l2 * 0.92, -1);
    M.mass(P(sh, d * 0.85), P(el, d), r0, r1 * 1.05, 'hide'); M.mass(P(el, d), P(wr, d), r1, r2 * 0.85, 'hide');
    GC.M.horn(P(el, d), dir(P(wr, d), P(el, d)), M.norm({ x: 1, y: 0, u: 0.3 }), r1 * 1.5, r1 * 0.42, 'horn', 2, 1.3);
    foot(wr, toe, d, 3, r2);
  };
  const hind = (d, dx, off) => {
    const hp = B(D.hip[0] + dx, D.hip[1] + 2);
    if (sit) {          // (sat on his haunches: the thigh forward along the floor, the foot out in front)
      const k = { x: hp.x + 17, y: -11 }, h = { x: hp.x + 8, y: -4 }, t = { x: hp.x + 25, y: -3.4 };
      M.mass(P(hp, d * 0.9), P(k, d * 1.35), 13, 9, 'hide'); M.mass(P(k, d * 1.35), P(h, d * 1.35), 7, 5, 'hide'); foot(h, t, d * 1.4, 3, 5.4); return;
    }
    const g = { x: D.hip[0] + dx - 2 + off, y: 0 }, hk = { x: g.x - r2 * 1.3, y: -r2 * 2.6 }, ball = { x: g.x + 1, y: -r2 * 0.9 }, kn = ewIK(hp, hk, l1 * 0.95, l2 * 0.9, 1);
    M.mass(P(hp, d * 0.85), P(kn, d), r0 * 1.35, r1 * 1.2, 'hide'); M.mass(P(kn, d), P(hk, d), r1 * 1.05, r2 * 0.8, 'hide'); M.mass(P(hk, d), P(ball, d), r2 * 0.85, r2 * 0.9, 'hide');
    foot(ball, { x: ball.x + r2 * 1.4, y: -r2 * 0.65 }, d, 3, r2);
  };
  const dz = D.hipR * 0.72;
  hind(-dz, 3, p.hf); fore(-dz, 4, p.ff); hind(dz, 0, p.hn); fore(dz, 0, p.fn);

  // ---- the trunk: haunch, barrel, deep chest, the hump over the shoulders
  const hip = B(D.hip[0], D.hip[1]), sh = B(D.sh[0], D.sh[1]), mid = B((D.hip[0] + D.sh[0]) / 2, (D.hip[1] + D.sh[1]) / 2 + (L === 'B' ? -3 : 1));
  M.ball(P(hip), D.hipR, 'hide'); M.mass(P(hip), P(mid), D.hipR * 0.96, D.mid * br, 'hide'); M.mass(P(mid), P(sh), D.mid * br, D.chestR * br, 'hide');
  M.ball(P(B(D.sh[0] - 4, D.sh[1] - D.chestR * 0.55)), D.hump, 'hide');
  // ---- the neck
  M.mass(P(N0), P(N1), D.nkR[0], D.nkR[1], 'hide');
  // ---- the furnace: fire behind his ribs. The hide bars it like a grate
  const F0 = sit ? B((D.hip[0] + D.sh[0]) / 2 + 2, (D.hip[1] + D.sh[1]) / 2 + 9)   : B(D.sh[0] + (L === 'A' ? -2 : 4), D.sh[1] + (L === 'A' ? 5 : 4)), fr = (sit ? 15.5 : D.chestR * 0.8) * br, fd = sit ? 8 : D.chestR * 0.42;
  const fC = P(F0, fd);
  M.ball(fC, fr, 'fire', 0.2);
  {
    const ax = M.norm(dir(P(hip), P(sh))), out = M.norm(M.add(scDir({ x: -0.35, y: 0.9, u: 0 }), { x: 0, y: 0, u: 0.1 })), side = M.norm(M.cross(ax, out));
    const n = sit ? 5 : 4, w = fr * 1.04;
    for (let i = 0; i < n; i++) {          // the ribs: each a bow laid over the fire
      const h = ((i + 0.5) / n * 2 - 1) * 0.86, rr = Math.sqrt(1 - h * h) * w; let prev = null;
      for (let j = 0; j <= 8; j++) {
        const t = (j / 8 - 0.5) * Math.PI * 1.1, q = M.add(M.add(M.add(fC, ax, h * w), side, Math.sin(t) * rr), out, Math.cos(t) * rr);
        if (prev) M.mass(prev, q, fr * 0.125, fr * 0.125, 'hide', 1.4); prev = q;
      }
    }
    let prev = null;          // the breastbone down the middle of them
    for (let j = 0; j <= 8; j++) { const t = (j / 8 - 0.5) * Math.PI * 0.95, q = M.add(M.add(M.add(fC, ax, Math.sin(t) * w), out, Math.cos(t) * w * 1.03), side, 0); if (prev) M.mass(prev, q, fr * 0.15, fr * 0.15, 'hide', 1.4); prev = q; }
  }
  // ---- the tail, and the club of it
  const tl = [B(D.hip[0] - D.hipR * 0.75, D.hip[1] - 1)], [tn, tL, tr] = D.tail;
  for (let i = 0; i < tn; i++) {
    const q = tl[i], a = Math.PI - 0.5 + p.lean * D2R * (sit ? 0.25 : 1) * (1 - i / tn) + p.tail * D2R * (0.4 + i * 0.08) + p.tailC * (i - 3) * 0.12, n = { x: q.x + Math.cos(a) * tL, y: q.y + Math.sin(a) * tL };
    if (n.y > -3) n.y = -3; tl.push(n);
  }
  const tR = i => lerp(tr, 2, Math.pow(i / tn, 0.8));
  for (let i = 0; i < tn; i++) M.mass(P(tl[i], -1), P(tl[i + 1], -1), tR(i), tR(i + 1), 'hide');
  { const e = P(tl[tn], -1), f = dir(P(tl[tn - 1], -1), e); M.ball(M.add(e, f, D.club * 0.6), D.club, 'horn'); for (let i = 0; i < 7; i++) { const g = i / 7 * TAU, v = M.norm({ x: f.x * 0.4 + Math.cos(g) * 0.8, y: Math.sin(g * 2) * 0.5, u: Math.sin(g) * 0.9 + 0.1 }); GC.M.horn(M.add(M.add(e, f, D.club * 0.6), v, D.club * 0.7), v, f, D.club * 0.95, D.club * 0.3, 'horn', 2, 1.3); } }

  // ---- the head: skull, snout, brow, the dropping jaw
  const sn = D.snout, jo = clamp(p.jaw, 0, 1.3), ja = jo * 0.62, jl = 5 + 7 * sn, jaw = k => H(0.8 + Math.cos(ja) * jl * k, 3.4 + Math.sin(ja) * jl * k);
  M.ball(PH(H(0, -0.6)), 5.8 * hs, 'hide');
  M.mass(PH(H(2.6, 0.4)), PH(H(3 + 6.4 * sn, 1.5)), 4.3 * hs, 2.9 * hs, 'hide'); M.ball(PH(H(3.4 + 6.6 * sn, 0.9)), 2.5 * hs, 'hide');
  for (const sd of [-1, 1]) M.mass(PH(H(-0.8, -4.4), sd * 2.4 * hs), PH(H(4.8, -2.6), sd * 1.7 * hs), 2.1 * hs, 1.1 * hs, 'horn');
  M.mass(PH(jaw(0)), PH(jaw(0.55)), 2.7 * hs, 2 * hs, 'hide'); M.mass(PH(jaw(0.55)), PH(jaw(1)), 2 * hs, 1.5 * hs, 'hide');
  if (jo > 0.2) M.poly([H(2.4, 2.8), H(3 + 6.2 * sn, 3), jaw(0.92), jaw(0.12)].map(q => PH(q, -0.6)), 'maw', { self: true, b: [0.95, 0.45, 0.4, 0.9] });
  const hornAt = (a, pts, r) => { for (const sd of [-1, 1]) { let q = PH(H(a[0], a[1]), sd * a[2] * hs); pts.forEach((v, i) => { const n = PH(H(v[0], v[1]), sd * v[2] * hs); M.mass(q, n, r * hs * (1 - i / pts.length), Math.max(0.6, r * hs * (1 - (i + 1) / pts.length)), 'horn', 1.4); q = n; }); } };
  if (L === 'A') hornAt([-1.5, -4, 3.4], [[-4, -6.6, 7], [-7.6, -5.6, 10.5], [-8.8, -1.4, 13], [-6.4, 2.6, 14], [-2.6, 3, 14], [-0.6, 0.2, 13.6], [-2.6, -1.8, 13]], 3);          // (curled right round, like a ram's)
  if (L === 'B') { hornAt([-2, -3.6, 2.6], [[-7, -6, 3], [-13, -6.6, 3.2], [-18, -4.8, 3]], 1.7); hornAt([-3, 0.6, 4], [[-7, 1, 4.8], [-11, 2.4, 5]], 1.1); }
  if (L === 'C') { hornAt([-0.5, -5, 2.2], [[-2, -9, 3], [-1, -12.5, 3.6]], 1.6); hornAt([-3, -3.4, 4.2], [[-6, -6.4, 6], [-7, -9.6, 7]], 1.5); hornAt([-3.6, 0.4, 5], [[-6.4, -0.6, 7.6], [-8.4, -2.6, 9.2]], 1.3); }          // (a crown of them)
  // ---- spines along the back
  const sp = L === 'A' ? [5, 5, 2.4] : L === 'B' ? [9, 11, 1.7] : [6, 6, 2.2];
  for (let i = 0; i < sp[0]; i++) {
    const k = i / (sp[0] - 1), x = lerp(D.sh[0] - 4, D.hip[0] - 4, k), y = lerp(D.sh[1] - D.chestR * 0.55 - D.hump * 0.85, D.hip[1] - D.hipR * 0.9, k) + (L === 'B' ? Math.sin(k * Math.PI) * 2.5 : 1), a0 = P(B(x, y)), u = dir(a0, P(B(x - 4, y - 8))), len = sp[1] * (1 - Math.abs(k - 0.35) * 0.8);
    GC.M.horn(a0, u, dir(a0, P(B(x - 8, y - 2))), len, sp[2], 'horn', 3, 1.4);
  }
  // ---- wings: half grown. A nub and three fingers; folded along the back or thrown open
  if (L !== 'A' || p.open > 0.05) for (const sd of [-1, 1]) {
    const op = p.open, W = L === 'A' ? 0.8 : 1, r = B(D.sh[0] - 9, D.sh[1] - D.chestR * 0.72), d = sd * D.chestR * 0.6, an = lerp(sit ? -18 : 8, p.wing + 20, op) * D2R + p.lean * D2R * 0.6 * (sit ? -1 : 1);
    const v = (a, l) => ({ x: -Math.cos(a) * l, y: -Math.sin(a) * l }), ad = (q, w) => ({ x: q.x + w.x, y: q.y + w.y });
    const E = ad(r, v(an + 0.35 + 0.5 * op, 15 * W)), Wr = ad(E, v(an - 0.15 + 0.6 * op, 15 * W)), fs = [0, 0.55, 1.1].map((q, i) => ad(Wr, v(an - 0.35 + 0.4 * op - q * lerp(0.18, 1, op), (26 - i * 3) * W * lerp(0.75, 1, op)))), fl = B(D.hip[0] + 8, D.hip[1] - D.mid * 0.6), dd = d * lerp(1, 1.5, op);
    const md = (a, b, t, k) => ({ x: lerp(lerp(a.x, b.x, t), Wr.x, k), y: lerp(lerp(a.y, b.y, t), Wr.y, k) });
    for (let i = 0; i < 2; i++) M.poly([Wr, fs[i], md(fs[i], fs[i + 1], 0.35, 0.16), md(fs[i], fs[i + 1], 0.65, 0.2), fs[i + 1]].map(q => P(q, dd)), 'veil', { b: [0.1, -0.02, 0.02, -0.06, -0.02] });
    M.poly([E, Wr, fs[2], md(fs[2], fl, 0.4, 0.14), md(fs[2], fl, 0.7, 0.1), fl, r].map((q, i) => P(q, i > 4 ? d : dd)), 'veil', { b: [0.08, 0.06, -0.03, 0.02, -0.05, 0, 0.03] });
    M.mass(P(r, d), P(E, dd), 3.6, 2.8, 'hide'); M.mass(P(E, dd), P(Wr, dd), 2.8, 2, 'hide'); for (const f of fs) M.mass(P(Wr, dd), P(f, dd), 1.3, 0.6, 'horn');
    GC.M.horn(P(Wr, dd), M.norm({ x: 0.2, y: 0, u: 1 }), M.norm({ x: -1, y: 0, u: 0.2 }), 6, 1.5, 'claw', 3, 1.5);
  }
  // ---- the collar: a band of iron, its studs, the ring the chain hangs from
  {
    const a = P({ x: lerp(N0.x, N1.x, 0.4), y: lerp(N0.y, N1.y, 0.4) }), ax = dir(P(N0), P(N1)), e1 = M.norm(M.cross(ax, { x: 0, y: 1, u: 0.01 })), e2 = M.cross(ax, e1), w = lerp(D.nkR[0], D.nkR[1], 0.4) * 1.07; let prev = null;
    for (let i = 0; i <= 20; i++) { const g = i / 20 * TAU, q = M.add(M.add(a, e1, Math.cos(g) * w), e2, Math.sin(g) * w); if (prev) M.mass(prev, q, 2.4, 2.4, 'iron', 1.6); prev = q; if (i % 3 === 0) { const v = M.norm(M.sub(q, a)); GC.M.horn(q, v, v, L === 'A' ? 7 : 4.5, 1.7, 'iron', 2, 1.6); } }
  }
  // ---- B's muzzle: three iron bands round the snout (sprung open when he bites)
  if (L === 'B') for (const k of [0.34, 0.66, 0.97]) {
    const x = 2.4 + 6.8 * sn * k, rr = lerp(4.4, 3, k) * hs, lo = jaw(clamp((x - 0.8) / jl, 0, 1)), c = H(x, 1.4), q = []; const hi = H(x, -2.6);
    for (let i = 0; i <= 12; i++) { const g = i / 12 * Math.PI; q.push(PH({ x: lerp(hi.x, lo.x, (1 - Math.cos(g)) / 2), y: lerp(hi.y, lo.y + 3, (1 - Math.cos(g)) / 2) }, Math.sin(g) * rr)); }
    for (let i = 0; i < 12; i++) M.mass(q[i], q[i + 1], 1.1, 1.1, 'iron', 1.6);
  }
  M.flush();

  // ---- after: the plates' strokes, coals and licks in the furnace, seams, eyes, teeth, glow
  const tick = Math.floor((p.beat || 0) * 8), PL = D.kit.pal.hide[0].map(PK);
  for (let i = 0; i < 170; i++) {
    const k = hash2(i, 1, 81), rr = lerp(D.hipR, D.chestR, k) * (k > 0.2 && k < 0.7 ? 0.95 : 1), x = lerp(D.hip[0] - 8, D.sh[0] + 6, k), v = hash2(i, 2, 81) * 1.9 - 0.95, y = lerp(D.hip[1], D.sh[1], k) + v * rr, d = Math.sqrt(Math.max(0, 1 - v * v)) * rr;
    const hi = clamp(0.5 - v * 0.5, 0, 1); M.hair(P(B(x, y), d * 0.96), { x: 0.9, y: 0.1, u: -0.3 - (1 - hi) * 0.4 }, 3 + hash2(i, 4, 81) * 3.5, PL, 0.22 + hi * 0.55 + (hash2(i, 5, 81) - 0.5) * 0.2, 1, 0.02, 3);
  }
  for (let i = 0; i < 11; i++) {          // cracks in the hide round the furnace, running out from it
    const a = hash2(i, 3, 91) * TAU, r0 = fr * 1.05, n = 2 + Math.floor(hash2(i, 4, 91) * 2 + heat); let q = { x: F0.x + Math.cos(a) * r0, y: F0.y + Math.sin(a) * r0 }, g = a;
    for (let j = 0; j < n; j++) { g += (hash2(i, j, 93) - 0.5) * 1.5; const w = { x: q.x + Math.cos(g) * 3.4, y: q.y + Math.sin(g) * 3.4 }, dq = Math.max(2, D.chestR * 0.86); M.line(P(q, dq), P(w, dq), DK_FIRE[clamp(Math.round(1 + heat * 2.4 - j * 0.8 + (hash2(i, tick, 95) - 0.5)), 0, 4)], 2.6, true); q = w; }
  }
  M.glow(fC, fr * (1.3 + 0.7 * heat), 0.16 + 0.2 * heat, '#ff7a2a'); if (heat > 0.8) M.glow(fC, fr * 0.9, 0.22, '#ffd890');
  for (const [d, e] of [[4.6, 2.8], [-4.6, 1.6]]) if (d > 0) { const q = M.Q(PH(H(3.4, -1.3), d * hs)), X = Math.round(q.x), Y = Math.round(q.y); for (const [a, b, c] of [[-3, -1, 0], [-2, -1, 0], [-1, -1, 0], [0, -1, 0], [1, -1, 0], [2, 0, 0], [-3, 0, 5], [-2, 0, 5], [-1, 0, 4], [0, 0, 3], [1, 0, 0], [-2, 1, 4], [-1, 1, 3], [0, 1, 0], [-3, 1, 0], [-2, 2, 0], [-1, 2, 0]]) stFree(X + a, Y + b, c ? DK_FIRE[c] : D.kit.pal.hide[0].map(PK)[0], true); M.glow(PH(H(3.4, -1.3), d * hs), 7 + 3 * heat, 0.3, '#ffb050'); };
  const TO = PK('#d8c8a8');
  if (jo > 0.25) for (let i = 0; i < 6; i++) { const k = i / 5; M.dot(PH(H(3 + 6 * sn * k, 3.1), 2.6 * hs), TO); M.dot(PH(H(3 + 6 * sn * k, 3.7), 2.6 * hs), TO); if (i % 2) { M.dot(PH(jaw(0.35 + k * 0.6), 1.8 * hs), TO); const u = jaw(0.35 + k * 0.6); M.dot(PH({ x: u.x, y: u.y - 1 }, 1.8 * hs), TO); } }
  if (jo > 0.25) M.glow(PH(H(5, 3)), 12 * hs * jo, 0.18 + 0.14 * heat, '#ff8a3a');
  // ---- the chain, from his collar to her hand (p.to: where that is from his feet, as drawn)
  if (p.toY) tmChain(dkCollar(L, p), { x: p.toX, y: p.toY }, p.sag ?? 14, ST_PACK());
  sprKeep(st, true, o.tint, '#ffc890');
}
let stPack = null;
const ST_PACK = () => (stPack = stPack || (() => { const c = { ramps: ST_R, pal: {} }; castRamps(c); return c.R; })());
// a chain of big links hanging between two points
function tmChain(a, b, sag, R) {
  const L = Math.hypot(b.x - a.x, b.y - a.y) + sag * 0.8, n = Math.max(3, Math.round(L / 5)), q = k => ({ x: lerp(a.x, b.x, k), y: Math.min(-1.5, lerp(a.y, b.y, k) + sag * 4 * k * (1 - k)) });
  for (let i = 0; i < n; i++) {
    const u = q(i / n), v = q((i + 1) / n); prPart(); prNoRim();
    if (i % 2) { prCap(u, v, 1.2, 1.2, R.tmIron); prLine(u, v, R.tmIron.h, true); }
    else { const m = { x: (u.x + v.x) / 2, y: (u.y + v.y) / 2 }; prEll(m, 3.1, 2.4, R.tmIron); prDot(m, R.tmIron.d); prDot({ x: m.x + 1, y: m.y }, R.tmIron.d); prDot({ x: m.x - 1, y: m.y - 2 }, R.tmIron.h); }
  }
}

// ================================================================ the tamers (facing +x, drawn mirrored toward the party)
const tmPal = { h: '#0d0506', H: '#260c0c', J: '#471613', K: '#7a2c20', s: '#8c5a44', S: '#c08a68', T: '#e8bc96', k: '#5a3628', e: '#120808', i: '#ffb050', l: '#8a2a22', w: '#e8dcc4', b: '#3a3026', B: '#74644e', N: '#b0a084', M: '#e2d6bc', c: '#0a080b', C: '#1c161b', D: '#33282e', r: '#6a5c50', R: '#a69682' };
const tmKit = o => stRamps(tmPal, o);
// A: hair pinned up under the hat, a painted stroke down one eye, the corner of a smile
const TMA = tmKit({ hip: 27, sh: 14.5, headUp: 34, thigh: 13.5, shin: 13.5, arm: [11.5, 11.5] });
TMA.head = [
  '................', '................', '................',
  '....hhhhhhh.....',
  '...hHHJHHHHh....',
  '..hHJHJHHsSSs...',
  '..hHHJHhSSSSTs..',
  '..hJHHhkeesSeT..',
  '..hHJHhSeiSSiT..',
  '..hHHhsSSlSSSTT.',
  '...hHhsSSlSSSTs.',
  '...hhksSSSllls..',
  '....hkkSSSSSs...',
  '.....wwkkkks....',
  '....wwwwwww.....',
  '................',
];
// B: the skull's upper jaw down over the brow, its teeth round her face; hair out behind
const TMB = tmKit({ hip: 26, sh: 14, headUp: 33, thigh: 13, shin: 13, arm: [12, 12] });
TMB.head = [
  '................', '................',
  '....bBBBBb......',
  '...bBNNNNNBb....',
  '..bBNNMMMNNNBb..',
  '..bNNMMNNNMMNNBb',
  '..bBNNbeebNNMMNb',
  '..hbBNbeibNNNNbB',
  '..hJbBNbbNwbNwb.',
  '..hHJbwksSkwSk..',
  '..hJHhskeSSeT...',
  '..hHJhsSiSSiT...',
  '..hHHhsSSSSSTs..',
  '...hHhksSSlls...',
  '....hhkkSSSs....',
  '......hkkk......',
];
// C: hair scraped back into the braid, a scar through the near eye, a thin hard face
const TMC = tmKit({ hip: 26, sh: 14, headUp: 34, thigh: 13.5, shin: 13.5, arm: [12, 12] });
TMC.head = [
  '................',
  '.....hhhhh......',
  '...hhJJKJJhh....',
  '..hJJKKJJKJJh...',
  '.hJKJJHJJHJsSs..',
  '.hJJHHJHHsSSSTs.',
  '.hHJHHHhSSSSTTT.',
  '..hHJHhkeeSSeeT.',
  '..hHHHhsSiSSiST.',
  '...hHhsSTSSSSTTs',
  '...hhksSTSSSSTs.',
  '....hksSSSllls..',
  '.....kkSSSSSs...',
  '......kkkks.....',
  '................', '................',
];

// (a pose holds numbers only, the view blends them: wi is which line the whip lies in, TM_WHIP)
const TM_WHIP = [], tmLine = p => TM_WHIP[Math.round(p.wi)];
const tmP = o => { const { whip, ...q } = o; TM_WHIP.push(whip); return stP(Object.assign({ ff: 7, fb: -7, wi: TM_WHIP.length - 1, pop: 0, ga: 88, gb: 30, gt: 26 }, q)); };
// a smooth line through points
function tmCurve(q, n = 10) {
  const out = [], g = i => q[clamp(i, 0, q.length - 1)];
  for (let i = 0; i < q.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); out.push({ x: f(0), y: f(1) }); }
  const l = q[q.length - 1]; out.push({ x: l[0], y: l[1] }); return out;
}
// the whip from her hand: pts past the hand. bones: B's, a string of vertebrae. Its last stretch glows.
function tmWhip(G, p, R, bones) {
  const W = tmLine(p); if (!W) return; const h = G.hand, c = tmCurve([[h.x, h.y]].concat(W.map(v => [h.x + v[0], h.y + v[1]]))), n = c.length, hotAt = n * (p.pop ? 0.62 : 0.8);
  prPart(); prCap({ x: h.x - (c[4].x - h.x) * 0.9, y: h.y - (c[4].y - h.y) * 0.9 }, c[2], 1.7, 1.5, R.tmLeath);
  for (let i = 1; i < n; i++) { const k = i / n, r = lerp(1.5, 0.5, k), hot = i > hotAt; if (i % 4 === 1 || hot) { prPart(); prNoRim(); } prCap(c[i - 1], c[i], r, r, hot ? R.tmHot : bones ? R.tmBone : R.tmWhip); if (bones && i % 3 === 0 && !hot) { const a = Math.atan2(c[i].y - c[i - 1].y, c[i].x - c[i - 1].x) + Math.PI / 2, w = lerp(3.4, 1.4, k); prPart(); prNoRim(); prCap({ x: c[i].x - Math.cos(a) * w, y: c[i].y - Math.sin(a) * w }, { x: c[i].x + Math.cos(a) * w, y: c[i].y + Math.sin(a) * w }, 0.9, 0.9, R.tmBone); } }
  const e = c[n - 1];
  if (p.pop) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, l = (i % 2 ? 5 : 11) * p.pop; for (let s = 2; s < l; s++) stFree(e.x + Math.cos(a) * s, e.y + Math.sin(a) * s, s < l * 0.5 ? R.tmHot.h : R.tmHot.l, true); }
  prPart(); prNoRim(); prEll(e, 1.5, 1.5, R.tmHot);
}
function tmGoad(at, a, b, R) {          // the goad: a long haft, an iron spike, and the hook beside it
  prPart(); prCap(at(a), at(b), 1.1, 1.1, R.tmLeath); for (const k of [0.2, 0.75]) { prPart(); prCap(at(lerp(a, b, k)), at(lerp(a, b, k) + 2), 1.5, 1.5, R.tmIron); }
  prPart(); prCap(at(b), at(b + 9), 1.3, 0.5, R.tmIron); prPart(); prChain([at(b + 1), at(b + 4, 4), at(b + 1, 7.5), at(b - 4, 7)], [1.2, 1.2, 1, 0.5], R.tmIron); prLine(at(b), at(b + 7), R.tmIron.h, true);
}
const tmLeg = (L, R, r = 2.9) => {          // a close trouser, a tall boot with straps, a heel
  prPart(); prCap(L.H, L.K, r + 0.4, r - 0.5, R.tmLeath); prPart(); prCap({ x: lerp(L.H.x, L.K.x, 0.72), y: lerp(L.H.y, L.K.y, 0.72) }, L.K, r, r - 0.2, R.tmBoot); prPart(); prCap(L.K, L.F, r - 0.3, 1.7, R.tmBoot);
  prPart(); prCap({ x: L.F.x - 1.4, y: L.F.y + 1 }, { x: L.F.x + 4.2, y: L.F.y + 1.3 }, 1.5, 0.9, R.tmBoot);
  for (const k of [0.25, 0.55]) prLine({ x: lerp(L.K.x, L.F.x, k) - 2, y: lerp(L.K.y, L.F.y, k) }, { x: lerp(L.K.x, L.F.x, k) + 2, y: lerp(L.K.y, L.F.y, k) }, R.tmBoot.h, true);
};
// the body: ribs, a drawn-in waist, hips
function tmTrunk(G, R, M0) {
  const ux = G.lean, y = G.hipY, t = G.sR.y - 1, w = { x: ux * 0.5, y: lerp(y, t, 0.35) };
  prPart(); prPoly([{ x: -5.4, y: y + 3 }, { x: w.x - 3.6, y: w.y }, { x: ux - 6.2, y: t + 3 }, { x: ux - 5, y: t - 1 }, { x: ux + 4.6, y: t - 1 }, { x: ux + 6.2, y: t + 4 }, { x: ux + 5.4, y: t + 7 }, { x: w.x + 3.6, y: w.y }, { x: 5.2, y: y + 3 }], M0, 0.8); return w;
}
function tmArm(s, e, h, R, up, lo, r = 2.3) { prPart(); prCap(s, e, r + 0.3, r - 0.2, up); prPart(); prCap(e, h, r, r - 0.5, lo); prPart(); prEll(h, 1.9, 1.8, R.tmLeath); }
const tmGlow = C => function (v, t, out) { const p = v.p; if (!p || !tmLine(p)) return; const G = stRig(C, p), e = tmLine(p)[tmLine(p).length - 1], s = v.flip ? -1 : 1; out.push({ x: v.x + s * (G.hand.x + e[0]), y: v.y + G.hand.y + e[1], r: p.pop ? 46 : 16, col: [255, 170, 90], a: p.pop ? 0.5 : 0.3 }); };
const tmBase = { shoulder: p => ({ x: p.rHx, y: p.rHy }), hurt: (h, p) => ({ lean: p.lean - 4, tip: p.tip - 10 }), idle(p, t, id) { castBreath(p, t, id); } };
const tmHand = (C, p) => { const h = stRig(C, p).handL; return h; };

// ---------------------------------------------------------------- A
ART.tmA = Object.assign({ rest: 'idle', facing: 'left', mass: 1, stride: 20, hitY: 32, hitX: 6, front: 5, tall: 76, face: { x: 4, y: -48 }, glowOf: tmGlow(TMA),
  poses: {
    idle: tmP({ ff: 8, fb: -4, lean: -1, tip: -4, rHx: 12, rHy: -27, lHx: -14, lHy: -31, ga: 90, gb: -2, gt: 26, whip: [[6, 8], [10, 19], [3, 25], [-5, 24], [2, 25.5], [16, 26], [26, 25]] }),
    order: tmP({ ff: 13, fb: -9, drop: 3, lean: -3, tip: -2, rHx: 17, rHy: -55, lHx: -17, lHy: -36, ga: 128, gt: 24, pop: 1, whip: [[-9, -10], [-4, -27], [14, -32], [32, -24], [43, -8]] }),
    strike: tmP({ ff: 16, fb: -12, drop: 6, lean: 6, tip: 4, rHx: 24, rHy: -40, lHx: -12, lHy: -50, ga: -120, gt: 24, whip: [[12, 4], [24, 14], [38, 20], [52, 30], [66, 36]] }),
  },
  draw(p, st, o = {}) {
    const ch = castRamps(TMA), R = TMA.R, G = stRig(TMA, p), ux = G.lean, y = G.hipY; prBegin(-100, -130, 130, 12);
    tmGoad(castAt(G.handL, p.ga), -p.gb, p.gt, R);
    tmArm(G.sL, G.elL, G.handL, R, R.tmScale, R.tmScale);
    // the coat's two tails, split, swinging out behind to the calf
    for (const [dx, w, l] of [[-3, 7, 27], [1, 6, 23]]) { prPart(); prPoly([{ x: dx - 4, y: y - 4 }, { x: dx + 5, y: y - 2 }, { x: dx - 1, y: y + l * 0.55 }, { x: dx - 10 - G.lean * 0.6, y: y + l }, { x: dx - 9 - w * 0.4, y: y + l * 0.5 }], R.tmScale, 0.8); bzScales(R.tmScale, 5, 4, 4 + dx); }
    tmLeg(G.back, R); tmLeg(G.front, R);
    const w = tmTrunk(G, R, R.tmScale); bzScales(R.tmScale, 5, 4, 6);
    prPart(); prPoly([{ x: ux + 1, y: G.sR.y }, { x: ux + 5, y: G.sR.y + 1 }, { x: w.x + 3.4, y: w.y }, { x: w.x + 1, y: w.y }], R.tmRuff, 0.5); for (let i = 0; i < 3; i++) prDot({ x: lerp(ux + 4, w.x + 2.6, (i + 1) / 4), y: lerp(G.sR.y + 2, w.y, (i + 1) / 4) }, R.tmIron.d);
    prPart(); prCap({ x: w.x - 4, y: w.y + 3 }, { x: w.x + 4.4, y: w.y + 3.4 }, 1.5, 1.5, R.tmLeath); prDot({ x: w.x + 3, y: w.y + 3 }, R.tmBone.h);
    for (const s of [G.sL, G.sR]) { prPart(); prEll({ x: s.x - 0.6, y: s.y - 0.6 }, 4.2, 2.4, R.tmScale); for (let i = 0; i < 4; i++) prLine({ x: s.x - 4 + i * 2.2, y: s.y + 1 }, { x: s.x - 4.4 + i * 2.2, y: s.y + 4 }, R.tmBone.m, true); }
    castHead(TMA, G, TMA.head, ch, p.tip);
    { // the hat: tall, a little crushed, leaning back
      const b = { x: G.headX + 7.4, y: G.headY + 5 }, a = p.tip - 8, r = (x, q) => bzRot({ x: b.x, y: b.y }, a, x, q);
      prPart(); prPoly([r(-4.6, -1), r(-5.6, -9), r(-4.4, -13), r(-5.4, -17.5), r(5.6, -18.5), r(4.6, -12), r(5, -7), r(4.6, -1)], R.tmScale, 0.75); bzScales(R.tmScale, 4, 4, 9);
      prPart(); prPoly([r(-4.8, -1), r(-5.3, -4.6), r(4.9, -4.6), r(4.8, -1)], R.tmHair, 0.6); prPart(); prCap(r(-8.6, 0.4), r(8.8, 0.2), 1.3, 1.2, R.tmScale); prLine(r(-8, -0.6), r(8, -0.8), R.tmScale.h, true);
      prPart(); prNoRim(); prCap(r(-3, -4), r(-6, -15), 0.9, 0.5, R.tmBone); // (a fang tucked in the band)
    }
    tmWhip(G, p, R); tmArm(G.sR, G.elR, G.hand, R, R.tmScale, R.tmScale); prPart(); prCap({ x: lerp(G.elR.x, G.hand.x, 0.75), y: lerp(G.elR.y, G.hand.y, 0.75) }, { x: lerp(G.elR.x, G.hand.x, 0.85), y: lerp(G.elR.y, G.hand.y, 0.85) }, 2.4, 2.4, R.tmRuff);
    sprKeep(st, true, o.tint, '#ffc890');
  } }, tmBase);

// ---------------------------------------------------------------- B
ART.tmB = Object.assign({ rest: 'idle', facing: 'left', mass: 1, stride: 20, hitY: 32, hitX: 6, front: 5, tall: 72, face: { x: 4, y: -46 }, glowOf: tmGlow(TMB),
  poses: {
    idle: tmP({ ff: 11, fb: -10, drop: 4, lean: -6, tip: 0, rHx: -15, rHy: -25, lHx: 17, lHy: -34, whip: [[-8, 8], [-13, 18], [-6, 22], [8, 21.5], [2, 23], [-16, 23], [-26, 22]] }),
    order: tmP({ ff: 14, fb: -13, drop: 7, lean: -8, tip: -8, rHx: -4, rHy: -56, lHx: 18, lHy: -34, pop: 1, whip: [[-14, -6], [-18, -20], [-2, -32], [20, -32], [40, -22]] }),
    strike: tmP({ ff: 18, fb: -13, drop: 9, lean: 5, tip: 8, rHx: -18, rHy: -42, lHx: 24, lHy: -36, whip: [[-10, 0], [-22, 8], [-30, 20], [-42, 26], [-54, 20]] }),
  },
  draw(p, st, o = {}) {
    const ch = castRamps(TMB), R = TMB.R, G = stRig(TMB, p), ux = G.lean, y = G.hipY; prBegin(-110, -130, 120, 12);
    tmGoad(castAt({ x: ux - 2, y: G.sR.y + 8 }, -122), -30, 34, R);
    tmWhip(G, p, R, true);
    // the hair: a mane out from under the skull, down her back
    { const a = { x: G.headX + 3, y: G.headY + 8 }; for (let i = 0; i < 7; i++) { const k = i / 6; prPart(); prNoRim(); prChain([{ x: a.x + k * 2, y: a.y + k * 3 }, { x: a.x - 6 + k * 4, y: a.y + 8 + k * 4 }, { x: a.x - 9 + k * 5 + G.lean * 0.4, y: a.y + 19 + k * 5 }, { x: a.x - 15 + k * 8 + G.lean, y: a.y + 27 + hash2(i, 1, 3) * 8 }], [2.6, 2.6, 1.9, 0.6], R.tmHair); } }
    tmArm(G.sL, G.elL, G.handL, R, R.tmSkin, R.tmLeath, 2.1);
    tmLeg(G.back, R); tmLeg(G.front, R);
    // a skirt of big loose scales, torn off at different lengths
    for (let i = 0; i < 6; i++) { const k = i / 5, x = lerp(-6, 6, k), l = 10 + hash2(i, 2, 7) * 8; prPart(); prPoly([{ x: x - 3, y: y - 2 }, { x: x + 3, y: y - 2 }, { x: x * 1.5 + 2.4 - G.lean * 0.3, y: y + l - 3 }, { x: x * 1.5 - G.lean * 0.4, y: y + l + 1 }, { x: x * 1.5 - 3, y: y + l - 4 }], R.tmScale, 0.9); }
    const w = tmTrunk(G, R, R.tmLeath);
    for (let i = 0; i < 3; i++) prLine({ x: lerp(ux + 1, w.x, i / 2) - 4, y: lerp(G.sR.y + 4, w.y, i / 2) }, { x: lerp(ux + 1, w.x, i / 2) + 4, y: lerp(G.sR.y + 4, w.y, i / 2) + 1 }, R.tmLeath.h, true);
    for (let i = 0; i < 3; i++) { prPart(); prCap({ x: -5 + i * 4, y: y - 1 }, { x: -5.6 + i * 4, y: y + 4 }, 1.2, 0.5, R.tmBone); }          // (teeth on the belt)
    { prPart(); prEll({ x: G.sR.x - 1, y: G.sR.y }, 5.2, 4, R.tmScale); bzScales(R.tmScale, 4, 3, 5); for (const k of [-1, 1]) { prPart(); prCap({ x: G.sR.x - 1 + k * 2, y: G.sR.y - 3 }, { x: G.sR.x - 4 + k * 2, y: G.sR.y - 9 }, 1.4, 0.4, R.tmBone); } }
    castHead(TMB, G, TMB.head, ch, p.tip);
    { const b = { x: G.headX + 5, y: G.headY + 4 }, r = (x, q) => bzRot(b, p.tip, x, q); for (const [q, w0] of [[[[0, 0], [-6, -4], [-12, -5], [-17, -2]], 1.8], [[[3, -1], [-1, -7], [-7, -11], [-13, -11]], 1.9]]) { prPart(); prChain(q.map(v => r(v[0], v[1])), [w0, w0 - 0.2, w0 - 0.7, 0.5], R.tmBone); } }
    tmArm(G.sR, G.elR, G.hand, R, R.tmSkin, R.tmLeath, 2.1); for (const k of [0.25, 0.5, 0.75]) { const q = { x: lerp(G.elR.x, G.hand.x, k), y: lerp(G.elR.y, G.hand.y, k) }; prLine({ x: q.x - 2, y: q.y - 1 }, { x: q.x + 2, y: q.y + 1 }, R.tmLeath.d, true); }
    sprKeep(st, true, o.tint, '#ffc890');
  } }, tmBase);

// ---------------------------------------------------------------- C
ART.tmC = Object.assign({ rest: 'idle', facing: 'left', mass: 1, stride: 20, hitY: 32, hitX: 6, front: 5, tall: 72, face: { x: 4, y: -48 }, glowOf: tmGlow(TMC),
  poses: {
    idle: tmP({ ff: 3, fb: -3, fby: 0, lean: 0, tip: -4, rHx: 17, rHy: -33, lHx: -12, lHy: -28, whip: [[4, 9], [11, 12], [13, 3], [6, 0], [2, 9], [10, 15], [15, 6], [9, 2], [6, 14], [8, 26], [20, 31]] }),
    order: tmP({ ff: 12, fb: -5, fby: 0, ffy: 14, lean: -4, tip: -12, rHx: 6, rHy: -60, lHx: -17, lHy: -44, pop: 1, whip: [[10, -9], [2, -20], [-12, -14], [-4, -2], [18, -8], [38, -18], [50, -6]] }),
    strike: tmP({ ff: 17, fb: -15, drop: 8, lean: 4, tip: 0, rHx: 22, rHy: -50, lHx: -18, lHy: -46, whip: [[10, -10], [26, -10], [38, 4], [52, 12], [68, 8]] }),
  },
  draw(p, st, o = {}) {
    const ch = castRamps(TMC), R = TMC.R, G = stRig(TMC, p), ux = G.lean, y = G.hipY; prBegin(-110, -140, 130, 12);
    // the braid, from the crown to her knees, an iron hook tied into its end
    { const a = { x: G.headX + 3, y: G.headY + 5 }, s = p.pop ? 1 : 0, c = tmCurve([[a.x, a.y], [a.x - 7, a.y + 2], [a.x - 9 - s * 5, a.y + 14 - s * 5], [a.x - 8 - s * 12, a.y + 28 - s * 10], [a.x - 11 - s * 14, a.y + 42 - s * 8]], 5); c.forEach((q, i) => { prPart(); prNoRim(); prEll({ x: q.x + (i % 2 ? 0.8 : -0.8), y: q.y }, 2.7 - i * 0.07, 2.2, R.tmHair); }); const e = c[c.length - 1]; prPart(); prChain([e, { x: e.x, y: e.y + 5 }, { x: e.x - 3, y: e.y + 7 }, { x: e.x - 5, y: e.y + 4 }], [1, 1.1, 1, 0.5], R.tmIron); }
    tmArm(G.sL, G.elL, G.handL, R, R.tmScale, R.tmBoot, 2.1);
    tmLeg(G.back, R, 2.7); tmLeg(G.front, R, 2.7);
    // diamonds cut into the near leg
    for (const k of [0.2, 0.55]) { const q = { x: lerp(G.front.H.x, G.front.K.x, k), y: lerp(G.front.H.y, G.front.K.y, k) }; prPart(); prNoRim(); prPoly([{ x: q.x, y: q.y - 2.6 }, { x: q.x + 1.9, y: q.y }, { x: q.x, y: q.y + 2.6 }, { x: q.x - 1.9, y: q.y }], R.tmRuff, 0.3); }
    const w = tmTrunk(G, R, R.tmScale); bzScales(R.tmScale, 4, 3, 7);
    prPart(); prCap({ x: -5, y: y - 1 }, { x: 5.4, y: y }, 1.6, 1.6, R.tmLeath); for (let i = 0; i < 4; i++) { const x = -5 + i * 3.4; prPart(); prNoRim(); prChain([{ x, y: y + 1 }, { x, y: y + 5 }, { x: x + 2, y: y + 6.6 }, { x: x + 2.8, y: y + 4.6 }], [0.7, 0.8, 0.7, 0.4], R.tmIron); }
    { prPart(); prCap({ x: G.sR.x - 1, y: G.sR.y + 1 }, { x: G.sR.x - 6, y: G.sR.y - 4 }, 2.4, 1, R.tmLeath); prPart(); prCap({ x: G.sL.x + 1, y: G.sL.y + 1 }, { x: G.sL.x + 4, y: G.sL.y - 3 }, 2, 1, R.tmLeath); }
    castHead(TMC, G, TMC.head, ch, p.tip);
    { const c = { x: ux + 0.6, y: G.sR.y - 2.4 }; for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, q = { x: c.x + Math.cos(a) * 9.5, y: c.y + 1.6 * Math.abs(Math.sin(a)) + (i % 2) * 1.6 }; prPart(); prNoRim(); prEll(q, 2.1, 2.9, R.tmRuff); } }          // (the ruff)
    tmWhip(G, p, R); tmArm(G.sR, G.elR, G.hand, R, R.tmScale, R.tmBoot, 2.1);
    sprKeep(st, true, o.tint, '#ffc890');
  } }, tmBase);

// ================================================================ the drakes' poses. gap: her feet from his, as drawn (+ is
// behind him), so the chain runs to her hand
const DK_POSES = {
  A: { gap: -108,
    idle: dkP({ neck: -14, head: -4, hyaw: 12, fn: 3, ff: 7, hn: -3, hf: 5, tail: 4, sag: 12 }),
    order: dkP({ lean: -7, bx: -4, neck: 10, head: 10, hyaw: 4, yaw: 16, jaw: 0.5, heat: 1.05, open: 0.7, wing: 60, fn: 5, ff: 11, hn: -5, hf: 5, tail: -14, sag: 8 }),
    strike: dkP({ lean: 9, bx: 12, crouch: 5, neck: -26, head: -12, yaw: 8, jaw: 1.1, heat: 1.1, open: 1, wing: 78, fn: 20, ff: 12, hn: -12, hf: -2, tail: 22, sag: 4 }) },
  B: { gap: 118,
    idle: dkP({ lean: 5, bx: 5, crouch: 2, neck: -20, head: -12, hyaw: 6, yaw: 18, fn: 8, ff: 16, hn: -9, hf: 1, tail: 50, tailC: 0.75, sag: 3 }),
    order: dkP({ lean: -4, neck: 14, head: 4, yaw: 16, hyaw: -4, jaw: 0.35, heat: 1.05, open: 0.6, wing: 50, fn: 4, ff: 12, hn: -8, hf: 3, tail: 56, tailC: 1, sag: 14 }),
    strike: dkP({ lean: 5, bx: 12, crouch: 3, neck: -34, head: -4, yaw: 8, jaw: 1.15, heat: 1, open: 0.85, wing: 66, fn: 24, ff: 30, hn: -16, hf: -6, tail: 62, tailC: 0.5, sag: -2 }) },
  C: { gap: -100,
    idle: dkP({ lean: -62, neck: -34, head: -6, hyaw: 10, yaw: 30, tail: 4, open: 0, paws: 0.35, sag: 20 }),
    order: dkP({ lean: -70, neck: -22, head: 14, yaw: 24, jaw: 0.8, heat: 1.1, open: 0.8, wing: 50, paws: 0.7, tail: -2, sag: 12 }),
    strike: dkP({ lean: -44, bx: 8, neck: -48, head: -16, yaw: 20, jaw: 1.15, heat: 1.1, open: 1, wing: 78, paws: 1, tail: 10, sag: 10 }) },
};
for (const L of ['A', 'B', 'C']) {
  const P0 = DK_POSES[L], C = { A: TMA, B: TMB, C: TMC }[L], poses = {};
  for (const n of ['idle', 'order', 'strike']) { const tp = ART['tm' + L].poses[n], h = tmHand(C, tp); poses[n] = Object.assign(P0[n], { toX: P0.gap - h.x, toY: h.y }); }
  ART['dk' + L] = { rest: 'idle', facing: 'left', poses, stride: 26, mass: 2.6, hitY: 46, hitX: 20, front: 40, wide: 110, tall: 92, face: { x: -44, y: -60 },
    shoulder: () => ({ x: -20, y: -50 }), hurt: (h, p) => ({ lean: p.lean - 8, neck: p.neck + 16, jaw: 0.9 }),
    idle(p, t) { p.beat = Math.floor(t * 12) / 12; },
    glowOf(v, t, out) { const p = v.p; if (!p) return; const R = dkRig(L, p), D = R.D, q = L === 'C' ? R.B(2, -16) : R.B(D.sh[0] + 6, D.sh[1] + 4); out.push({ x: v.x - q.x, y: v.y + q.y, r: 50 + 40 * p.heat, col: [255, 130, 55], a: 0.16 + 0.16 * p.heat }); },
    draw(p, st, o = {}) { dkDraw(L, p, st, o); } };
  KITS['dk' + L] = { name: 'Drake', art: 'dk' + L, hp: 5200, stats: { str: 64, mag: 60, def: 26, res: 16, spd: 20 }, stagger: 50, moves: [] };
  KITS['tm' + L] = { name: 'Brood Tamer', art: 'tm' + L, hp: 2800, stats: { str: 46, mag: 60, def: 14, res: 18, spd: 28 }, stagger: 30, moves: [] };
}
