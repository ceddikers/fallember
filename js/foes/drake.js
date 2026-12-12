'use strict';
// THE BROOD TAMER'S DRAKE, look B "the Hound" (the user's pick, 2026-12-12): half grown, lean, long in the neck and the leg,
// a furnace behind his ribs, an iron muzzle and a collar. His body and how he moves; his moves are in tamer-moves.js, the
// chain, effects and sounds in tamer-fx.js, and the one who holds the chain in tamer.js.
//
// A sculpted body (js/monsters-gc.js) on a flat skeleton, art pixels from his feet, x forward (drawn facing left), y down.
// Pose channels: adv jy (View's own: across to the enemy; up off the floor) | lean (nose down) crouch bx | neck head hyaw jaw
// | yaw (which way he faces: 18 toward the party, 198 away) | heat (the furnace) full (a held breath) | wing open | tail
// tailC | fn ff hn hf (near and far fore and hind paw, forward) fnL ffL hnL hfL (and up) | gal (how much of a gallop; the
// stride follows the ground covered) | cha chl (the broken chain: its angle from straight down, its length) | tk (his clock)

const DK_FIRE = ['#3a0c06', '#8a200c', '#dc4c14', '#ff8a2c', '#ffc860', '#fff2c4'].map(PK);
const DKB = {
  kit: { tilt: 0.5,
    pal: {
      hide: [['#050507', '#0d0d11', '#19181f', '#272530', '#3a3643', '#544e5e', '#766e80'], 'body', 3],
      belly: [['#0c0a0c', '#1a1618', '#2c2426', '#423638', '#5c4c4a', '#7c6862'], 'body', 3],
      horn: [['#0c0907', '#241c15', '#463a2c', '#74634c', '#a8967a', '#dccdae'], 'bone', 6],
      claw: [['#030202', '#0c0a09', '#1a1512', '#2e2620', '#4c4238'], 'iron'],
      veil: [['#0a0403', '#1a0906', '#2c110a', '#42190e', '#5c2413', '#7c3419'], 'veil', 1],
      iron: [['#060608', '#121216', '#22222a', '#3a3a44', '#606070', '#9a9aac'], 'iron', 6],
      fire: [['#4a1006', '#a02c0c', '#e8601c', '#ff9a38', '#ffd070', '#fff4cc'], 'fire', 9],
      maw: [['#5a1408', '#a8381a', '#e8682a', '#ffa850', '#ffd890'], 'fire', 9],
    },
    light: { eye: '#ffc24a', glow: '#ff7420' } },
  hip: [-27, -42], hipR: 10.5, mid: 9.5, sh: [16, -43], chestR: 14.5, hump: 6, leg: [24, 22], r: [6.4, 4, 3.2], nk: [23, -50], nkA: 40, nkL: 25, nkR: [8.5, 6], hs: 1.55, tail: [12, 6, 5.6], club: 5.5, snout: 1.45 };

// ---------------------------------------------------------------- the skeleton
// a gallop: the hind pair drives, the fore pair reaches, the spine folding and stretching between
function dkGal(p) {
  const g = p.gal || 0, O = [0, 0]; if (g < 0.02) return { fn: O, ff: O, hn: O, hf: O, lean: 0, y: 0, neck: 0 };
  const ph = (p.gait || 0) * Math.PI * 0.75, f = (q, r, h) => [Math.cos(q) * r * g, Math.max(0, Math.sin(q)) * h * g];
  return { fn: f(ph, 19, 12), ff: f(ph - 0.6, 19, 12), hn: f(ph + 2.5, 17, 10), hf: f(ph + 2, 17, 10), lean: Math.sin(ph - 0.3) * 6 * g, y: -Math.max(0, Math.sin(ph + 0.9)) * 5 * g, neck: -Math.sin(ph - 0.6) * 9 * g };
}
function dkRig(p) {
  const D = DKB, T = q => ({ x: -q.x, y: q.y }), gal = dkGal(p), lean = p.lean + gal.lean, a = lean * D2R, c = Math.cos(a), s = Math.sin(a), hx = D.hip[0], hy = D.hip[1];
  const B = (x, y) => { const dx = x - hx, dy = y - hy; return { x: p.bx + hx + dx * c - dy * s, y: hy + dx * s + dy * c + p.crouch + gal.y }; };
  const N0 = B(D.nk[0], D.nk[1]), na = (D.nkA + p.neck + gal.neck - lean * 0.6) * D2R, N1 = { x: N0.x + Math.cos(na) * D.nkL, y: N0.y - Math.sin(na) * D.nkL };
  const hw = (p.head - gal.neck * 0.6) * D2R, hc = Math.cos(hw), hs = Math.sin(hw), k = D.hs;
  const H = (x, y) => ({ x: N1.x + (x * hc + y * hs) * k, y: N1.y + (-x * hs + y * hc) * k });
  return { D, T, B, N0, N1, H, gal };
}
// places on him, from his feet as drawn (x left toward the party): turned the same way the sculptor turns him (scHead, scAt, M.Q):
// what his yaw brings toward the camera is also drawn lower (2026-12-12: it was not, and fire came out 9 px above his mouth).
// 'throat' is the back of the mouth: from it through 'mouth' is the way his breath goes
function dkSpot(p, name) {
  const R = dkRig(p), D = R.D, sn = D.snout, jo = clamp(p.jaw, 0, 1.3) * 0.62, jl = 5 + 7 * sn, hd = name === 'mouth' || name === 'throat';
  const q = hd ? (() => { const k = name === 'mouth' ? 0.82 : 0.1, u = R.H(3 + 6 * sn * k, 3), l = R.H(0.8 + Math.cos(jo) * jl * k, 3.4 + Math.sin(jo) * jl * k); return { x: (u.x + l.x) / 2, y: (u.y + l.y) / 2 }; })() : name === 'collar' ? { x: lerp(R.N0.x, R.N1.x, 0.4), y: lerp(R.N0.y, R.N1.y, 0.4) + D.nkR[0] * 0.9 }
    : name === 'back' ? R.B(-4, -D.mid - 47) : name === 'chest' ? R.B(D.sh[0] + 6, D.sh[1] + 4) : name === 'wing' ? R.B(2, -70) : name === 'club' ? dkTail(p, R)[D.tail[0]] : { x: 0, y: -40 };
  let X = -q.x, d = 0; if (hd) { const h = p.hyaw * D2R, n = -R.N1.x, rx = X - n; X = n + rx * Math.cos(h); d = -rx * Math.sin(h); }
  const y = p.yaw * D2R, c = Math.cos(y), s = Math.sin(y); return { x: X * c + d * s, y: q.y + (d * c - X * s) * 0.5 };
}
function dkTail(p, R) {
  const D = R.D, [tn, tL] = D.tail, tl = [R.B(D.hip[0] - D.hipR * 0.75, D.hip[1] - 1)];
  for (let i = 0; i < tn; i++) {
    const q = tl[i], a = Math.PI - 0.5 + p.lean * D2R * (1 - i / tn) + p.tail * D2R * (0.4 + i * 0.08) + p.tailC * (i - 3) * 0.12, n = { x: q.x + Math.cos(a) * tL, y: q.y + Math.sin(a) * tL };
    if (n.y > -3) n.y = -3; tl.push(n);
  }
  return tl;
}
// (a pixel set straight into the drawing, over whatever is there)
function dkFree(x, y, c, over) {
  const X = Math.floor(x - PR.ox), Y = Math.floor(y - PR.oy);
  if (X < 0 || Y < 0 || X >= PR.w || Y >= PR.h) return;
  const i = Y * PR.SW + X; if (PR.col[i] && !over) return; PR.col[i] = c; PR.id[i] = SMEAR;
}

function dkDraw(p, st, o) {
  const R = dkRig(p), { D, T, B, N0, N1, H } = R, hs = D.hs;
  scStart(st, D.kit, [-160, -190, 160, 20], Math.floor((p.tk || 0) * 12), p.yaw);
  const M = scM(), P = scPoint(T, 0.5), PH = scHead(T, 0.5, N1, p.hyaw), dir = (a, b) => M.norm(M.sub(b, a)), UP = { x: 0, y: 0, u: 1 };
  const heat = p.heat, br = 1 + 0.03 * Math.sin((p.tk || 0) * 2.2) + 0.05 * Math.max(0, heat - 0.6) + 0.1 * (p.full || 0);
  const foot = (w, t, d, n, r) => {          // a broad paw and its claws
    M.mass(P(w, d), P(t, d), r, r * 0.8, 'hide');
    const f = dir(P(w, d), P(t, d));
    for (let i = 0; i < n; i++) GC.M.horn(M.add(P({ x: t.x, y: t.y + 0.6 }, d + (i - (n - 1) / 2) * r * 0.62), f, r * 0.5), f, M.norm({ x: f.x, y: f.y, u: f.u - 0.9 }), r * 1.25, r * 0.3, 'claw', 3, 1.5);
  };
  const [r0, r1, r2] = D.r, [l1, l2] = D.leg;
  const fore = (d, dx, off, up) => {
    const sh = B(D.sh[0] + dx - 1, D.sh[1] + D.chestR * 0.5), g = { x: D.sh[0] + dx + 2 + off, y: -up }, tk = clamp(up / 14, 0, 1);
    const wr = { x: g.x - 1, y: g.y - r2 - 2.2 }, toe = { x: g.x + r2 * lerp(1.3, 0.5, tk), y: g.y - r2 * lerp(0.7, -0.4, tk) };
    const el = ewIK(sh, wr, l1 * 0.92, l2 * 0.92, -1), m = Math.hypot(wr.x - el.x, wr.y - el.y), q = Math.min(1, l2 * 0.95 / (m || 1));
    if (q < 1) { const dx0 = (wr.x - el.x) * (q - 1), dy0 = (wr.y - el.y) * (q - 1); wr.x += dx0; wr.y += dy0; toe.x += dx0; toe.y += dy0; }          // (a paw that can't reach the floor hangs from the leg)
    M.mass(P(sh, d * 0.85), P(el, d), r0, r1 * 1.05, 'hide'); M.mass(P(el, d), P(wr, d), r1, r2 * 0.85, 'hide');
    GC.M.horn(P(el, d), dir(P(wr, d), P(el, d)), M.norm({ x: 1, y: 0, u: 0.3 }), r1 * 1.5, r1 * 0.42, 'horn', 2, 1.3);
    foot(wr, toe, d, 3, r2);
  };
  const hind = (d, dx, off, up) => {
    const hp = B(D.hip[0] + dx, D.hip[1] + 2), g = { x: D.hip[0] + dx - 2 + off, y: -up }, tk = clamp(up / 14, 0, 1);
    const hk = { x: g.x - r2 * 1.3, y: g.y - r2 * 2.6 }, ball = { x: g.x + 1 - 2 * tk, y: g.y - r2 * lerp(0.9, 0.2, tk) }, kn = ewIK(hp, hk, l1 * 0.95, l2 * 0.9, 1), m = Math.hypot(hk.x - kn.x, hk.y - kn.y), q = Math.min(1, l2 * 0.95 / (m || 1));
    if (q < 1) { const dx0 = (hk.x - kn.x) * (q - 1), dy0 = (hk.y - kn.y) * (q - 1); hk.x += dx0; hk.y += dy0; ball.x += dx0; ball.y += dy0; }
    M.mass(P(hp, d * 0.85), P(kn, d), r0 * 1.35, r1 * 1.2, 'hide'); M.mass(P(kn, d), P(hk, d), r1 * 1.05, r2 * 0.8, 'hide'); M.mass(P(hk, d), P(ball, d), r2 * 0.85, r2 * 0.9, 'hide');
    foot(ball, { x: ball.x + r2 * lerp(1.4, 0.4, tk), y: ball.y + r2 * lerp(0.25, 1.2, tk) }, d, 3, r2);
  };
  const dz = D.hipR * 0.72, W = R.gal;
  hind(-dz, 3, p.hf + W.hf[0], p.hfL + W.hf[1]); fore(-dz, 4, p.ff + W.ff[0], p.ffL + W.ff[1]); hind(dz, 0, p.hn + W.hn[0], p.hnL + W.hn[1]); fore(dz, 0, p.fn + W.fn[0], p.fnL + W.fn[1]);

  // ---- the trunk: haunch, barrel, deep chest, the hump over the shoulders
  const hip = B(D.hip[0], D.hip[1]), sh = B(D.sh[0], D.sh[1]), mid = B((D.hip[0] + D.sh[0]) / 2, (D.hip[1] + D.sh[1]) / 2 - 3);
  M.ball(P(hip), D.hipR, 'hide'); M.mass(P(hip), P(mid), D.hipR * 0.96, D.mid * br, 'hide'); M.mass(P(mid), P(sh), D.mid * br, D.chestR * br, 'hide');
  M.ball(P(B(D.sh[0] - 4, D.sh[1] - D.chestR * 0.55)), D.hump, 'hide');
  // ---- the neck
  M.mass(P(N0), P(N1), D.nkR[0], D.nkR[1], 'hide');
  // ---- the furnace: fire behind his ribs. The hide bars it like a grate
  const F0 = B(D.sh[0] + 4, D.sh[1] + 4), fr = D.chestR * 0.8 * br, fd = D.chestR * 0.42;
  const fC = P(F0, fd);
  M.ball(fC, fr, heat > 0.15 ? 'fire' : 'belly', 0.2);
  {
    const ax = M.norm(dir(P(hip), P(sh))), out = M.norm(M.add(scDir({ x: -0.35, y: 0.9, u: 0 }), { x: 0, y: 0, u: 0.1 })), side = M.norm(M.cross(ax, out));
    const n = 4, w = fr * 1.04;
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
    const q = tl[i], a = Math.PI - 0.5 + p.lean * D2R * (1 - i / tn) + p.tail * D2R * (0.4 + i * 0.08) + p.tailC * (i - 3) * 0.12, n = { x: q.x + Math.cos(a) * tL, y: q.y + Math.sin(a) * tL };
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
  hornAt([-2, -3.6, 2.6], [[-7, -6, 3], [-13, -6.6, 3.2], [-18, -4.8, 3]], 1.7); hornAt([-3, 0.6, 4], [[-7, 1, 4.8], [-11, 2.4, 5]], 1.1);
  // ---- spines along the back
  const sp = [9, 11, 1.7];
  for (let i = 0; i < sp[0]; i++) {
    const k = i / (sp[0] - 1), x = lerp(D.sh[0] - 4, D.hip[0] - 4, k), y = lerp(D.sh[1] - D.chestR * 0.55 - D.hump * 0.85, D.hip[1] - D.hipR * 0.9, k) + Math.sin(k * Math.PI) * 2.5, a0 = P(B(x, y)), u = dir(a0, P(B(x - 4, y - 8))), len = sp[1] * (1 - Math.abs(k - 0.35) * 0.8);
    GC.M.horn(a0, u, dir(a0, P(B(x - 8, y - 2))), len, sp[2], 'horn', 3, 1.4);
  }
  // ---- wings: half grown. A nub and three fingers; folded along the back or thrown open
  for (const sd of [-1, 1]) {
    const op = p.open, W = 1, r = B(D.sh[0] - 9, D.sh[1] - D.chestR * 0.72), d = sd * D.chestR * 0.6, an = lerp(8, p.wing + 20, op) * D2R + p.lean * D2R * 0.6;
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
    for (let i = 0; i <= 20; i++) { const g = i / 20 * TAU, q = M.add(M.add(a, e1, Math.cos(g) * w), e2, Math.sin(g) * w); if (prev) M.mass(prev, q, 2.4, 2.4, 'iron', 1.6); prev = q; if (i % 3 === 0) { const v = M.norm(M.sub(q, a)); GC.M.horn(q, v, v, 4.5, 1.7, 'iron', 2, 1.6); } }
  }
  // ---- the muzzle: three iron bands round the snout (sprung open when he bites)
  for (const k of [0.34, 0.66, 0.97]) {
    const x = 2.4 + 6.8 * sn * k, rr = lerp(4.4, 3, k) * hs, lo = jaw(clamp((x - 0.8) / jl, 0, 1)), c = H(x, 1.4), q = []; const hi = H(x, -2.6);
    for (let i = 0; i <= 12; i++) { const g = i / 12 * Math.PI; q.push(PH({ x: lerp(hi.x, lo.x, (1 - Math.cos(g)) / 2), y: lerp(hi.y, lo.y + 3, (1 - Math.cos(g)) / 2) }, Math.sin(g) * rr)); }
    for (let i = 0; i < 12; i++) M.mass(q[i], q[i + 1], 1.1, 1.1, 'iron', 1.6);
  }
  M.flush();

  // ---- after: the plates' strokes, coals and licks in the furnace, seams, eyes, teeth, glow
  const tick = Math.floor((p.tk || 0) * 8), PL = D.kit.pal.hide[0].map(PK);
  for (let i = 0; i < 170; i++) {
    const k = hash2(i, 1, 81), rr = lerp(D.hipR, D.chestR, k) * (k > 0.2 && k < 0.7 ? 0.95 : 1), x = lerp(D.hip[0] - 8, D.sh[0] + 6, k), v = hash2(i, 2, 81) * 1.9 - 0.95, y = lerp(D.hip[1], D.sh[1], k) + v * rr, d = Math.sqrt(Math.max(0, 1 - v * v)) * rr;
    const hi = clamp(0.5 - v * 0.5, 0, 1); M.hair(P(B(x, y), d * 0.96), { x: 0.9, y: 0.1, u: -0.3 - (1 - hi) * 0.4 }, 3 + hash2(i, 4, 81) * 3.5, PL, 0.22 + hi * 0.55 + (hash2(i, 5, 81) - 0.5) * 0.2, 1, 0.02, 3);
  }
  for (let i = 0; i < 11; i++) {          // cracks in the hide round the furnace, running out from it
    const a = hash2(i, 3, 91) * TAU, r0 = fr * 1.05, n = 2 + Math.floor(hash2(i, 4, 91) * 2 + heat); let q = { x: F0.x + Math.cos(a) * r0, y: F0.y + Math.sin(a) * r0 }, g = a;
    for (let j = 0; j < n; j++) { g += (hash2(i, j, 93) - 0.5) * 1.5; const w = { x: q.x + Math.cos(g) * 3.4, y: q.y + Math.sin(g) * 3.4 }, dq = Math.max(2, D.chestR * 0.86); M.line(P(q, dq), P(w, dq), DK_FIRE[clamp(Math.round(1 + heat * 2.4 - j * 0.8 + (hash2(i, tick, 95) - 0.5)), 0, 4)], 2.6, true); q = w; }
  }
  M.glow(fC, fr * (1.3 + 0.7 * heat), 0.16 + 0.2 * heat, '#ff7a2a'); if (heat > 0.8) M.glow(fC, fr * 0.9, 0.22, '#ffd890');
  for (const d of [Math.cos((p.yaw + p.hyaw) * D2R) >= -0.1 ? 4.6 : -4.6]) { const q = M.Q(PH(H(3.4, -1.3), d * hs)), X = Math.round(q.x), Y = Math.round(q.y); for (const [a, b, c] of [[-3, -1, 0], [-2, -1, 0], [-1, -1, 0], [0, -1, 0], [1, -1, 0], [2, 0, 0], [-3, 0, 5], [-2, 0, 5], [-1, 0, 4], [0, 0, 3], [1, 0, 0], [-2, 1, 4], [-1, 1, 3], [0, 1, 0], [-3, 1, 0], [-2, 2, 0], [-1, 2, 0]]) dkFree(X + a, Y + b, c ? DK_FIRE[c] : D.kit.pal.hide[0].map(PK)[0], true); M.glow(PH(H(3.4, -1.3), d * hs), 7 + 3 * heat, 0.3, '#ffb050'); };
  const TO = PK('#d8c8a8');
  if (jo > 0.25) for (let i = 0; i < 6; i++) { const k = i / 5; M.dot(PH(H(3 + 6 * sn * k, 3.1), 2.6 * hs), TO); M.dot(PH(H(3 + 6 * sn * k, 3.7), 2.6 * hs), TO); if (i % 2) { M.dot(PH(jaw(0.35 + k * 0.6), 1.8 * hs), TO); const u = jaw(0.35 + k * 0.6); M.dot(PH({ x: u.x, y: u.y - 1 }, 1.8 * hs), TO); } }
  if (jo > 0.25) M.glow(PH(H(5, 3)), 12 * hs * jo, 0.18 + 0.14 * heat, '#ff8a3a');
  sprKeep(st, true, o.tint, '#ffc890');
}

// ---------------------------------------------------------------- how he stands and moves
const DK_IDLE = { adv: 0, jy: 0, lean: 5, bx: 5, crouch: 2, neck: -20, head: -12, hyaw: 6, yaw: 18, jaw: 0.12, heat: 0.55, full: 0, wing: 30, open: 0, tail: 50, tailC: 0.75,
  fn: 8, ff: 16, hn: -9, hf: 1, fnL: 0, ffL: 0, hnL: 0, hfL: 0, gal: 0, gait: 0, run: 0, cha: 0, chl: 1, tk: 0 };
const dkP = (o, from = DK_IDLE) => Object.assign({}, from, o);
const DK_POSES = (() => {
  const P = { idle: dkP({}) };
  const add = (name, from, o) => { P[name] = Object.assign({}, P[from], o); };
  // loose: a low prowl, the head slung under the shoulders, swinging
  add('loose', 'idle', { lean: 9, crouch: 6, bx: 0, neck: -38, head: 4, hyaw: 16, heat: 0.85, jaw: 0.28, open: 0.28, wing: 46, tail: 30, tailC: 0.5, fn: 13, ff: 4, hn: -4, hf: -14 });
  // her order: up off the pull of the chain, still, listening, the fire coming up
  add('hark', 'idle', { lean: -3, bx: -1, crouch: 0, neck: 18, head: 6, hyaw: -12, heat: 0.8, tail: 58, fn: 5, ff: 13 });
  // ---- Snap
  add('snCoil', 'idle', { lean: 10, crouch: 9, bx: -10, neck: -34, head: 2, hyaw: 4, jaw: 0.2, fn: 12, ff: 20, hn: -6, hf: 4, tail: 26, tailC: 0.3, heat: 0.85 });
  add('snRun', 'idle', { adv: 0.62, jy: 5, lean: 2, crouch: 0, bx: 6, neck: -36, head: -2, jaw: 0.5, gal: 0.7, fn: 14, ff: 18, hn: -14, hf: -10, tail: 22, tailC: 0, heat: 0.95, run: 1 });
  add('snOpen', 'idle', { adv: 0.94, jy: 3, lean: -5, bx: 8, neck: -10, head: 14, hyaw: 2, jaw: 1.25, open: 0.6, wing: 64, fn: 26, ff: 30, fnL: 10, ffL: 8, hn: -18, hf: -12, tail: 12, tailC: 0, heat: 1, run: 1 });
  add('snBite', 'idle', { adv: 1, lean: 12, crouch: 4, bx: 16, neck: -38, head: -8, hyaw: 6, jaw: 0.1, open: 0.8, wing: 40, fn: 28, ff: 34, hn: -18, hf: -10, tail: 34, tailC: 0, heat: 1 });
  add('snBiteF', 'snBite', { head: -14, hyaw: 24, neck: -30, bx: 13 });
  add('snHaul', 'idle', { adv: 0.8, jy: 4, lean: -24, crouch: 4, bx: -8, neck: 40, head: 34, hyaw: 4, jaw: 1, open: 0.9, wing: 70, fn: 18, ff: 24, fnL: 24, ffL: 18, hn: 2, hf: 10, tail: 40, tailC: 0, heat: 0.9 });
  add('snDrag', 'idle', { adv: 0.12, lean: 2, crouch: 6, bx: -4, neck: 8, head: -6, jaw: 0.4, fn: 22, ff: 28, hn: 4, hf: 12, tail: 40, heat: 0.7 });
  // ---- Furnace Breath
  add('fbDraw', 'idle', { lean: -9, bx: -7, crouch: 1, neck: 24, head: 12, hyaw: 0, jaw: 0.35, heat: 1, full: 0.4, open: 0.45, wing: 56, fn: 8, ff: 16, hn: -6, hf: 4 });
  add('fbFull', 'fbDraw', { lean: -15, bx: -10, neck: 34, head: 2, jaw: 0.12, heat: 1.35, full: 1, open: 0.7, wing: 66 });
  add('fbOut', 'idle', { lean: 8, bx: 11, crouch: 5, neck: -30, head: -6, hyaw: 0, jaw: 1.25, heat: 1.3, full: 0.2, open: 0.6, wing: 30, fn: 20, ff: 28, hn: -16, hf: -8, tail: 40, tailC: 0.4 });
  add('fbOutA', 'fbOut', { neck: -26, head: -4, hyaw: 8, full: 0.1 }); add('fbOutB', 'fbOut', { neck: -36, head: 0, hyaw: -8, full: 0 });
  add('fbSmoke', 'idle', { lean: 7, crouch: 5, neck: -34, head: -18, jaw: 0.55, heat: 0.25, fn: 14, ff: 22 });
  // ---- Tail Hammer: in, right round on his forepaws, the tail up over his own back, and down
  add('hmRun', 'idle', { adv: 0.8, lean: 2, neck: -22, head: -6, jaw: 0.3, gal: 1, tail: 46, tailC: 0.2, heat: 0.95, run: 1 });
  add('hmTurn', 'idle', { adv: 1, yaw: 120, lean: 8, crouch: 6, bx: 0, neck: -18, head: -6, hyaw: -20, fn: 8, ff: 14, hn: -6, hf: 6, hnL: 6, tail: 62, tailC: 0.5, open: 0.5, wing: 50, heat: 1 });
  add('hmUp', 'hmTurn', { yaw: 198, lean: 12, crouch: 6, hyaw: 40, neck: -4, hnL: 0, tail: 108, tailC: 0.9, open: 0.7, wing: 62 });
  add('hmTop', 'hmUp', { lean: 17, crouch: 3, bx: -5, tail: 122, tailC: 1.1, jaw: 0.5 });
  add('hmHit', 'hmUp', { lean: -9, crouch: 10, bx: -2, tail: -2, tailC: 0, neck: 12, head: 8, jaw: 0.9, open: 1, wing: 12, hn: -12, hf: 0 });
  add('hmHitF', 'hmHit', { crouch: 8, tail: 5, tailC: 0.1, open: 0.8, wing: 24 });
  add('hmLift', 'hmUp', { lean: 4, crouch: 3, tail: 46, tailC: 0.5, open: 0.3, jaw: 0.2 });
  add('hmBack', 'idle', { adv: 0.45, yaw: 110, lean: 3, neck: -8, gal: 0.6, tail: 46 });
  // ---- Wing Slam: up on his hind legs, the wings thrown open and beaten down
  add('wsCrouch', 'idle', { lean: 11, crouch: 11, bx: -4, neck: -24, head: 0, open: 0.35, wing: 20, fn: 12, ff: 18, hn: -4, hf: 6, tail: 26, heat: 0.95 });
  add('wsRear', 'idle', { lean: -50, crouch: 0, bx: 2, neck: -24, head: -14, jaw: 0.6, open: 1, wing: 88, fn: -4, ff: 2, fnL: 42, ffL: 36, hn: -4, hf: 8, tail: 6, tailC: 0, heat: 1.15 });
  add('wsDown', 'wsRear', { lean: -42, crouch: 4, bx: 6, neck: -30, head: -22, jaw: 1.1, wing: -22, fn: 2, ff: 8, fnL: 34, ffL: 28 });
  add('wsDownF', 'wsDown', { wing: -32, lean: -40, crouch: 5 });
  add('wsLand', 'idle', { lean: 8, crouch: 9, neck: -30, head: 2, jaw: 0.8, open: 0.8, wing: 10, fn: 16, ff: 24, tail: 34 });
  add('wsLandF', 'wsLand', { crouch: 6, open: 0.4, jaw: 0.4 });
  // ---- Hoop
  add('hpCoil', 'idle', { lean: 12, crouch: 11, bx: -12, neck: -30, head: 6, hyaw: 0, fn: 8, ff: 15, hn: -4, hf: 4, tail: 30, tailC: 0.4, heat: 0.9 });
  add('hpCoil2', 'hpCoil', { bx: -15, crouch: 12, tail: 44, hyaw: 4, jaw: 0.3 });
  add('hpRun', 'idle', { adv: 0.36, lean: 2, neck: -22, head: 0, gal: 1, tail: 24, tailC: 0, heat: 1, run: 1 });
  add('hpUp', 'idle', { adv: 0.56, jy: 44, lean: -16, bx: 4, neck: -14, head: 2, jaw: 0.4, fn: 28, ff: 34, fnL: 20, ffL: 16, hn: -26, hf: -20, hnL: 2, hfL: 4, open: 0.12, wing: 20, tail: -6, tailC: 0, heat: 1.1, run: 1 });
  add('hpOver', 'hpUp', { adv: 0.8, jy: 50, lean: 4, neck: -24, jaw: 0.8, hn: -34, hf: -28, hnL: 18, hfL: 14, open: 0.2, tail: 6 });
  add('hpDown', 'hpOver', { adv: 0.97, jy: 22, lean: 22, neck: -16, head: 8, jaw: 1.2, fn: 30, ff: 35, fnL: 4, ffL: 2, hnL: 22, hfL: 18, open: 0.8, wing: 60, tail: 26 });
  add('hpLand', 'idle', { adv: 1, lean: 14, crouch: 10, bx: 8, neck: -30, head: 0, jaw: 1.1, open: 1, wing: 30, fn: 26, ff: 32, hn: -4, hf: 6, tail: 40, tailC: 0, heat: 1.2 });
  add('hpLandF', 'hpLand', { crouch: 7, lean: 11, jaw: 0.5, hyaw: 18, open: 0.6 });
  add('hpBack', 'idle', { adv: 0.7, lean: -2, crouch: 2, neck: 4, head: 0, gal: 0.5, open: 0.2, heat: 0.8 }); add('hpBack2', 'hpBack', { adv: 0.12, neck: 8 });
  // ---- Burn It All: she is on him
  add('buLow', 'idle', { lean: 4, crouch: 12, bx: 0, neck: -20, head: 4, hyaw: -20, fn: 14, ff: 22, hn: -4, hf: 6, heat: 0.9 });
  add('buTake', 'buLow', { crouch: 16, neck: -4, jaw: 0.4 });
  add('buRear', 'idle', { lean: -42, bx: 2, neck: 6, head: 10, jaw: 1.2, open: 1, wing: 84, fn: -2, ff: 6, fnL: 38, ffL: 30, hn: -4, hf: 8, tail: 8, tailC: 0, heat: 1.35, full: 0.6 });
  add('buGo1', 'idle', { adv: 1, lean: 3, crouch: 1, bx: 4, neck: -16, head: 0, jaw: 0.4, gal: 1, open: 0.55, wing: 52, tail: 26, tailC: 0, heat: 1.1, run: 1 });
  add('buGo2', 'buGo1', { neck: -8, wing: 64 }); add('buGo3', 'buGo1', { gal: 0.5, neck: 4, head: 6, heat: 1.2 });
  add('buDraw', 'buGo3', { gal: 0.2, lean: -8, bx: -5, neck: 20, head: 8, jaw: 0.3, heat: 1.4, full: 1 });
  add('buFire', 'buGo3', { gal: 0, lean: 8, crouch: 5, bx: 10, neck: -30, head: -4, jaw: 1.25, heat: 1.35, fn: 18, ff: 26, hn: -14, hf: -6 });
  add('buFireB', 'buFire', { hyaw: -10, neck: -24 });
  add('buSquat', 'idle', { adv: 1, lean: -8, crouch: 14, bx: -4, neck: 8, head: 20, jaw: 0.3, open: 1, wing: 92, fn: 12, ff: 18, hn: 0, hf: 8, tail: 12, tailC: 0, heat: 1.3, full: 0.7 });
  add('buLeap', 'buSquat', { jy: 80, lean: -46, crouch: 0, neck: 0, wing: -24, fn: -2, ff: 4, fnL: 12, ffL: 8, hn: -14, hf: -8, hnL: 0, tail: -10 });
  add('buGone', 'buLeap', { jy: 300, wing: 70 });
  add('buHang', 'buGone', { jy: 300, lean: 26, neck: -24, jaw: 1, wing: 90, fn: 26, ff: 32, fnL: 4, ffL: 0, hnL: 24, hfL: 18 });
  add('buDive', 'buHang', { jy: 120, lean: 30, jaw: 1.2, wing: 100, heat: 1.4 });
  add('buLand', 'hpLand', { crouch: 14, lean: 16, wing: 8, heat: 1.4, jaw: 1.25 });
  add('buLandF', 'buLand', { crouch: 8, lean: 6, neck: -6, head: 8, wing: 56, jaw: 0.9 });
  add('buShake', 'idle', { adv: 1, lean: 2, crouch: 4, hyaw: 22, jaw: 0.3, open: 0.3, heat: 0.7 });
  add('buHome', 'idle', { adv: 0.1, lean: -2, neck: 2, gal: 0.6, heat: 0.6 });
  // ---- Growl
  add('grLook', 'hark', { neck: 26, hyaw: -40, yaw: 34, head: 0, heat: 0.7 });
  add('grSnarl', 'idle', { lean: 8, bx: 10, crouch: 4, neck: -26, head: 4, jaw: 0.7, heat: 0.95, hyaw: 10 }); add('grSnarl2', 'grSnarl', { hyaw: -10, jaw: 0.45, bx: 7 });
  // ---- Rampage
  add('rpPaw', 'loose', { lean: 12, crouch: 8, bx: -6, neck: -44, head: -10, hyaw: 4, jaw: 0.3, fn: 18, fnL: 7, ff: 14, heat: 1, open: 0.4 });
  add('rpPaw2', 'rpPaw', { fn: -8, fnL: 0, bx: -9 });
  add('rpGo', 'loose', { adv: 0.55, lean: 6, crouch: 2, bx: 6, neck: -44, head: -14, gal: 1, open: 0.5, wing: 40, tail: 22, tailC: 0, heat: 1.1, run: 1 }); add('rpGo2', 'rpGo', { adv: 0.96 });
  add('rpCockA', 'rpGo', { adv: 1, neck: -54, head: -24, hyaw: 34, gal: 0.4, bx: 2 }); add('rpHitA', 'rpGo', { adv: 1, bx: 18, lean: -8, neck: 8, head: 20, hyaw: -30, jaw: 0.8, gal: 0, fn: 24, ff: 30, hn: -18, hf: -10 });
  add('rpCockB', 'rpCockA', { hyaw: -34 }); add('rpHitB', 'rpHitA', { hyaw: 34, head: 14 });
  add('rpSkid', 'loose', { adv: 1, lean: -10, crouch: 8, bx: -6, neck: 10, fn: 26, ff: 32, hn: 6, hf: 14, jaw: 0.6, open: 0.6, wing: 60 }); add('rpHome', 'loose', { adv: 0.08, neck: -20, gal: 0.7 });
  // ---- Molten Spit
  add('spHack', 'loose', { lean: 10, crouch: 8, neck: -30, head: -26, jaw: 0.5, heat: 1.1, full: 0.6 }); add('spHack2', 'spHack', { crouch: 4, neck: -16, head: -4, jaw: 0.2, heat: 1.25, full: 1 });
  add('spFull', 'idle', { lean: -20, crouch: 6, bx: -8, neck: 36, head: 16, jaw: 0.1, heat: 1.45, full: 1, open: 0.7, wing: 70, fn: 10, ff: 16, hn: -2, hf: 8, tail: 24, tailC: 0.2 });
  add('spOut', 'idle', { lean: -1, crouch: 3, bx: 12, neck: 0, head: 36, jaw: 1.3, heat: 1.2, open: 0.8, wing: 20, fn: 18, ff: 26, hn: -14, hf: -6, tail: 34, tailC: 0.2 });
  add('spOutF', 'spOut', { bx: 8, neck: -2, jaw: 0.8, heat: 0.5 }); add('spWatch', 'loose', { neck: -10, head: 2, jaw: 0.4, heat: 0.4 }); add('spWipe', 'loose', { neck: -40, head: -20, hyaw: 34, jaw: 0.3, heat: 0.5 });
  // ---- Thrash: the broken chain, swung from the neck
  add('thShake', 'loose', { lean: 4, crouch: 5, neck: -20, hyaw: 40, jaw: 0.5, cha: -50, chl: 1.4 });
  add('thGo', 'loose', { adv: 0.8, lean: 2, neck: -26, gal: 1, cha: -80, chl: 1.8, run: 1 });
  add('thWindA', 'loose', { adv: 1, lean: -14, crouch: 4, bx: -6, neck: 20, head: 10, hyaw: -38, fnL: 8, jaw: 0.5, cha: -150, chl: 2.6, open: 0.6, wing: 60 });
  add('thHitA', 'loose', { adv: 1, lean: 8, crouch: 5, bx: 10, neck: -32, head: -8, hyaw: 30, jaw: 0.7, cha: 78, chl: 3.1, fn: 22, ff: 28, hn: -12, hf: -4, open: 0.6, wing: 30 });
  add('thWindB', 'thWindA', { hyaw: 40, lean: -6, cha: 165, neck: 16, bx: -2, fn: 18, ff: 23, fnL: 3, hn: -9, hf: -1 }); add('thHitB', 'thHitA', { hyaw: -26, cha: 66, neck: -38 });
  add('thWindC', 'thWindA', { lean: -30, crouch: 2, neck: 26, head: 24, hyaw: 0, fn: 15, ff: 21, fnL: 20, ffL: 15, hn: -9, hf: -1, cha: -190, chl: 3 }); add('thHitC', 'thHitA', { lean: 14, crouch: 10, hyaw: 4, neck: -38, head: -16, cha: 58, chl: 3.1 });
  add('thHitCF', 'thHitC', { crouch: 7, cha: 40, chl: 2.2, jaw: 1 }); add('thBack', 'loose', { adv: 0.9, neck: -10, hyaw: 16, jaw: 0.5, cha: -20, chl: 1.3 }); add('thHome', 'loose', { adv: 0.08, gal: 0.6, neck: -20, cha: -30 });
  // ---- Grand Finale: his neck down for her to take the chain; the run; round and round on the spot, leaning against her weight;
  // the throw; his fire sent straight up; and the roar (which way he faces while he turns, and his feet: tamer-fx.js)
  add('fnLow', 'loose', { lean: 8, crouch: 8, neck: -34, head: -4, hyaw: 40, jaw: 0.3, heat: 0.9 }); add('fnTug', 'loose', { lean: 12, crouch: 11, bx: -6, neck: -30, head: 2, hyaw: 4, jaw: 0.5, fn: 10, ff: 18, hn: -6, hf: 4, heat: 1.1 });
  add('fnGo', 'idle', { adv: 0.5, lean: 3, crouch: 2, bx: 6, neck: -28, head: 0, jaw: 0.6, gal: 1, open: 0.4, wing: 40, tail: 24, tailC: 0, heat: 1.15, run: 1 }); add('fnGo2', 'fnGo', { adv: 0.97, neck: -20 });
  add('fnSkid', 'idle', { adv: 1, lean: -6, crouch: 9, bx: -4, neck: 6, head: 2, jaw: 0.5, open: 0.5, wing: 56, fn: 18, ff: 24, hn: 2, hf: 10, tail: 30, heat: 1.15 });
  add('fnSpin', 'idle', { adv: 1, lean: -12, crouch: 7, bx: -3, neck: 10, head: 6, hyaw: 0, jaw: 0.5, open: 0.55, wing: 44, fn: 12, ff: 16, hn: -7, hf: 0, tail: 26, tailC: 0.1, heat: 1.2 }); add('fnSpinB', 'fnSpin', { lean: -16, crouch: 8, neck: 16, jaw: 0.8, heat: 1.3 });
  add('fnFling', 'idle', { adv: 1, lean: -26, crouch: 3, bx: 2, neck: 44, head: 30, jaw: 0.6, open: 0.8, wing: 70, fn: 6, ff: 12, fnL: 14, ffL: 10, hn: -6, hf: 4, tail: 12, tailC: 0, heat: 1.25 }); add('fnFlingF', 'fnFling', { lean: -18, neck: 34, head: 24, fnL: 4, ffL: 2, jaw: 0.3 });
  add('fnDraw', 'idle', { adv: 1, lean: -8, crouch: 9, bx: -6, neck: 12, head: 24, jaw: 0.4, heat: 1.45, full: 1, open: 0.8, wing: 74, fn: 12, ff: 18, hn: -4, hf: 6, tail: 24 });
  add('fnUp', 'idle', { adv: 1, lean: -44, crouch: 1, bx: 4, neck: 48, head: 46, jaw: 1.25, heat: 1.5, full: 0.4, open: 1, wing: 64, fn: 0, ff: 6, fnL: 34, ffL: 28, hn: -4, hf: 8, tail: 6, tailC: 0 }); add('fnUpB', 'fnUp', { lean: -47, neck: 52, wing: 44, fnL: 38, ffL: 24, full: 0.2 }); add('fnUpF', 'fnUp', { jaw: 0.4, heat: 0.8, full: 0, wing: 50 });
  add('fnDown', 'wsLand', { adv: 1, neck: 4, head: 14, jaw: 0.3, heat: 0.7 }); add('fnWatch', 'idle', { adv: 1, lean: -2, crouch: 4, neck: -4, head: 2, jaw: 0.4, open: 0.5, wing: 50, heat: 0.8, tail: 44 }); add('fnWatchB', 'fnWatch', { crouch: 7, neck: -12, hyaw: 12, jaw: 0.55 });
  add('fnRoar', 'idle', { adv: 1, lean: -18, bx: 8, neck: 22, head: 24, jaw: 1.25, heat: 1.35, full: 0.6, open: 0.9, wing: 72, fn: 12, ff: 20 }); add('fnProud', 'idle', { adv: 1, neck: 14, head: 4, hyaw: 24, heat: 0.6 }); add('fnHome', 'idle', { adv: 0.1, yaw: 18, neck: 0, gal: 0.6, heat: 0.6 });
  // ---- by the other's moves: her whip through his teeth; the ember caught
  add('fwTurn', 'idle', { yaw: 40, neck: 18, hyaw: 46, head: 8, jaw: 0.6, heat: 1.1, lean: -2, bx: -2 }); add('fwOpen', 'fwTurn', { jaw: 1.25, heat: 1.4, full: 0.7, neck: 24 }); add('fwBlow', 'fwTurn', { jaw: 0.9, neck: 10, heat: 0.8, hyaw: 30 });
  add('trLook', 'idle', { yaw: 160, neck: 10, head: 6, hyaw: 10, jaw: 0.2, tail: 40, tailC: 0.3, lean: 2, crouch: 4, heat: 0.6 }); add('trLook2', 'trLook', { crouch: 8, lean: 8, tail: 60, neck: 0, jaw: 0.3 });
  add('trUp', 'trLook', { lean: -20, crouch: 0, neck: 20, head: 16, jaw: 1.2, fnL: 18, ffL: 14, open: 0.5, wing: 70 }); add('trGulp', 'trLook', { neck: 22, head: 22, jaw: 0.08, heat: 1.2, full: 0.5 });
  // ---- in and out
  add('arDrag', 'idle', { lean: -6, crouch: 5, neck: 16, head: 10, hyaw: 30, jaw: 0.7, fn: 22, ff: 30, hn: 6, hf: 14, open: 0.5, wing: 50 }); add('arDrag2', 'arDrag', { hyaw: -24, jaw: 0.3, fn: 14, ff: 22, neck: 26, lean: -12, fnL: 8 });
  add('arRoar', 'idle', { lean: -12, bx: 8, neck: 6, head: 16, jaw: 1.25, heat: 1.35, full: 0.6, open: 0.9, wing: 72, fn: 12, ff: 20 });
  add('flReel', 'idle', { lean: -16, bx: -6, neck: 26, head: 26, jaw: 1, open: 0.8, wing: 60, fn: 14, ff: 22, fnL: 10, heat: 1 });
  add('flStep', 'idle', { lean: 6, crouch: 8, neck: -24, head: -20, jaw: 0.5, heat: 0.6, hyaw: -20, fn: 4, ff: 18, open: 0.3, tail: 12, tailC: 0.1 });
  add('flKnee', 'idle', { lean: 22, crouch: 14, neck: -34, head: -10, jaw: 0.3, heat: 0.35, fn: 24, ff: 30, tail: 6, tailC: 0 });
  add('down', 'idle', { lean: 4, crouch: 31, bx: 0, neck: -62, head: 20, hyaw: 24, jaw: 0.08, heat: 0.04, open: 0.16, wing: -10, fn: 24, ff: 34, hn: 8, hf: 16, tail: 4, tailC: 0.5 });
  return P;
})();

ART.drake = {
  rest: 'idle', facing: 'left', poses: DK_POSES, hz: 60, mass: 2.6, stride: 34, stepSfx: 'dkStep', stepShake: 0.7, noSwing: true, hitY: 42, hitX: 22, front: 40, wide: 110, tall: 92, face: { x: -54, y: -47, size: 38 },
  shoulder: p => { const m = dkSpot(p, p.yaw > 100 ? 'club' : 'mouth'); return { x: -m.x, y: m.y }; },
  // hit: he throws his head and snaps at the air
  hurt: (h, p) => ({ lean: p.lean - 8, neck: p.neck + 18, head: p.head + 12, jaw: 1.05, hyaw: p.hyaw + (h && h.dir < 0 ? 24 : -18), open: Math.max(p.open, 0.45), heat: Math.min(1.4, p.heat + 0.4) }),
  // Chained: he leans on the chain and pulls; a paw scrapes; he looks back over his shoulder at her, and away. Loose: the
  // low head swings from one of them to the next, and he shifts from foot to foot.
  idle(p, t, id, ctx) {
    const q = t, F = typeof View !== 'undefined' && View.F, loose = F && F.tmFree, chained = p0 => {
      const T = (q + id * 1.7) % 10, pull = castBump(T, 1.2, 3.4, 0.4, 0.5), look = castBump(T, 5, 7, 0.45, 0.45), sn = castBump(T, 8, 9.2, 0.25, 0.3), p = p0;
      p.bx += 5 * pull; p.lean += 4 * pull; p.crouch += 2 * pull; p.neck -= 6 * pull; p.fn += 9 * Math.sin(T * 4.5) * pull; p.fnL += 5 * Math.max(0, Math.cos(T * 4.5)) * pull; p.jaw += 0.25 * pull; p.heat += 0.15 * pull;
      p.neck += 34 * look; p.hyaw -= 50 * look; p.head += 4 * look; p.yaw += 12 * look; p.lean -= 5 * look;
      p.head -= 8 * sn * Math.abs(Math.sin(T * 9)); p.tail += 8 * Math.sin(q * 0.9); p.tailC += 0.12 * Math.sin(q * 0.9 - 0.7);
    };
    p.bx += 1.2 * Math.sin(q * 1.05); p.neck += 1.8 * Math.sin(q * 1.05 - 0.8); p.head += 1.5 * Math.sin(q * 1.05 - 1.4);          // (his weight shifting, the long neck after it, the head last)
    const since = loose && F.tmFreeT != null ? t - F.tmFreeT : 9, was = loose && since < 0.6 ? Object.assign({}, p) : null;          // (the chain just went: out of the one way of standing into the other)
    if (was) chained(was);
    if (loose) {
      const T = (q + id) % 7.5, s = castBump(T, 4.6, 6.2, 0.5, 0.5);
      p.hyaw += 26 * Math.sin(q * 0.85); p.neck += 4 * Math.sin(q * 0.85 + 1); p.bx += 3 * Math.sin(q * 0.85 + 0.6);
      p.fnL += 6 * Math.max(0, Math.sin(q * 1.7)); p.ffL += 6 * Math.max(0, -Math.sin(q * 1.7)); p.jaw += 0.12 * Math.max(0, Math.sin(q * 5)); p.tail += 10 * Math.sin(q * 1.1); p.tailC += 0.3 * Math.sin(q * 1.1 - 0.8);
      p.head += 18 * s; p.neck += 22 * s; p.jaw += 0.5 * s; p.heat += 0.4 * s; p.cha += 14 * Math.sin(q * 1.9);
    } else chained(p);
    if (was) { const k = smooth(since / 0.6); for (const c in was) if (typeof p[c] === 'number') p[c] = lerp(was[c], p[c], k); }
    if (ctx && ctx.aimed) { p.neck += 8; p.hyaw *= 0.3; p.jaw += 0.3; p.heat += 0.2; }
    if (typeof tmPartner === 'function') tmPartner(p, t, 'drake', ctx);
  },
  state(v, p, t) { p.tk = Math.floor(t * 12) / 12 % 97; },
  hitFx(v, t, dir, k, c) {
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.5, n: 4 + Math.round(4 * k), speed: 90, t0: t, tones: ['#fff0b8', '#ff8a2c', '#8a200c'] });
    Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.2, n: 4, speed: 55, t0: t, tones: ['#766e80', '#3a3643', '#19181f'] });
  },
  glowOf(v, t, out) {
    const p = v.p; if (!p || v.u.down) return; const s = v.flip ? -1 : 1, c = dkSpot(p, 'chest');
    out.push({ x: v.x + s * c.x, y: v.y + (v.lift || 0) + c.y, r: 46 + 34 * p.heat, col: [255, 130, 55], a: 0.1 + 0.16 * p.heat });
    if (p.jaw > 0.6) { const m = dkSpot(p, 'mouth'); out.push({ x: v.x + s * m.x, y: v.y + (v.lift || 0) + m.y, r: 26, col: [255, 160, 80], a: 0.2 * p.jaw }); }
  },
  draw(p, st, o = {}) { dkDraw(p, st, o); },
};
smoothArt(ART.drake, { lag: { tailC: 0.07, tail: 0.05, open: 0.03, wing: 0.02, hyaw: 0.04, jaw: 0.02, cha: 0.05 }, hold: { crouch: 1, head: 2, lean: 1 } });
if (typeof NUM_STYLE !== 'undefined') NUM_STYLE.drake = { slant: 0, line: '#0c0404', drop: '#4a1006', under: ['#ffe08a', '#ff9a38', '#e8540c', '#8a1c06'], fill: ['#fff4cc', '#ffc04a', '#ff7a20', '#c03c0c', '#5a1404'] };
