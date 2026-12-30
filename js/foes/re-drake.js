'use strict';
// AREAS 1 TO 3, AGAIN: the Brood Tamer and the Chained Drake (area 2, act 3's elite; docs/plan/90-areas-1-to-3-again.md). Loaded last.
// A hound the size of a bull that's been on a chain for a long time. On the chain he's all tension: every rush ends with a jerk at his neck, his head is thrown round and his feet run on
// without it. Loose he's suddenly quick and sloppy, too big for his own speed, and he doesn't look at her any more.
// His fire is a furnace's: his ribs are the bars of a grate and light up from the back to the front, and what comes out comes through the bars of the muzzle, in strands with dark between them.
// Then the chain, black iron, that goes taut and sings; the big wings, which push the ash of the field in front of them; and her whip, made of bones, that leaves a rip in the air.
const REDK_F = ['#1a0808', '#54140a', '#a8320e', '#ee6a1c', '#ffb044', '#ffe6a4'], REDK_A = ['#1a1211', '#3a2a27', '#614a44', '#8f746a', '#bda093'];
for (const k of ['dkSnap', 'dkHammer', 'dkSlam', 'dkRampage', 'dkThrash', 'tmLash', 'tmDance', 'tmGoad']) FOE_SHAPES[k] = () => {};

// ---------------------------------------------------------------- his body: the same animal with a lit back, darker legs on the far side, pale horn, and red light through the wings
{
  const P = DKB.kit.pal; Object.assign(P, {
    back: [['#131017', '#27212c', '#403744', '#5f5262', '#857486', '#ae9aaa', '#d6c4cc'], 'body', 3],
    hide: [['#0a090d', '#15131a', '#25222b', '#393340', '#52495a', '#72667a', '#988a9e'], 'body', 3],
    dark: [['#050507', '#0b0a0f', '#14121a', '#1f1c26', '#2d2836', '#40394a'], 'body', 3],
    horn: [['#2e231a', '#5e4d3a', '#947f5e', '#c2ab82', '#e4cfa2', '#f8eac6'], 'bone', 6],
    claw: [['#1a1614', '#3c342d', '#6b5e4e', '#a08e74', '#cdb996'], 'bone', 6],
    veil: [['#1c0607', '#3a0d0c', '#631a11', '#92301a', '#c24c22', '#e87c34'], 'veil', 1],
    iron: [['#08080c', '#1a1a22', '#32323e', '#525266', '#80809a', '#c0c0d6'], 'iron', 6],
  });
}

dkDraw = function (p, st, o) {
  const R = dkRig(p), { D, T, B, N0, N1, H } = R, hs = D.hs;
  scStart(st, D.kit, [-160, -190, 160, 20], Math.floor((p.tk || 0) * 12), p.yaw);
  const M = scM(), P = scPoint(T, 0.5), PH = scHead(T, 0.5, N1, p.hyaw), dir = (a, b) => M.norm(M.sub(b, a)), UP = { x: 0, y: 0, u: 1 };
  const heat = p.heat, br = 1 + 0.03 * Math.sin((p.tk || 0) * 2.2) + 0.05 * Math.max(0, heat - 0.6) + 0.1 * (p.full || 0);
  let H0 = 'dark';          // (the far pair of legs first, a clear step darker)
  const foot = (w, t, d, n, r) => {          // a broad paw and its claws
    M.mass(P(w, d), P(t, d), r, r * 0.8, H0);
    const f = dir(P(w, d), P(t, d));
    for (let i = 0; i < n; i++) GC.M.horn(M.add(P({ x: t.x, y: t.y + 0.6 }, d + (i - (n - 1) / 2) * r * 0.62), f, r * 0.5), f, M.norm({ x: f.x, y: f.y, u: f.u - 0.9 }), r * 1.25, r * 0.3, 'claw', 3, 1.5);
  };
  const [r0, r1, r2] = D.r, [l1, l2] = D.leg;
  const fore = (d, dx, off, up) => {
    const sh = B(D.sh[0] + dx - 1, D.sh[1] + D.chestR * 0.5), g = { x: D.sh[0] + dx + 2 + off, y: -up }, tk = clamp(up / 14, 0, 1);
    const wr = { x: g.x - 1, y: g.y - r2 - 2.2 }, toe = { x: g.x + r2 * lerp(1.3, 0.5, tk), y: g.y - r2 * lerp(0.7, -0.4, tk) };
    const el = ewIK(sh, wr, l1 * 0.92, l2 * 0.92, -1), m = Math.hypot(wr.x - el.x, wr.y - el.y), q = Math.min(1, l2 * 0.95 / (m || 1));
    if (q < 1) { const dx0 = (wr.x - el.x) * (q - 1), dy0 = (wr.y - el.y) * (q - 1); wr.x += dx0; wr.y += dy0; toe.x += dx0; toe.y += dy0; }          // (a paw that can't reach the floor hangs from the leg)
    M.mass(P(sh, d * 0.85), P(el, d), r0, r1 * 1.05, H0); M.mass(P(el, d), P(wr, d), r1, r2 * 0.85, H0);
    GC.M.horn(P(el, d), dir(P(wr, d), P(el, d)), M.norm({ x: 1, y: 0, u: 0.3 }), r1 * 1.5, r1 * 0.42, 'horn', 2, 1.3);
    foot(wr, toe, d, 3, r2);
  };
  const hind = (d, dx, off, up) => {
    const hp = B(D.hip[0] + dx, D.hip[1] + 2), g = { x: D.hip[0] + dx - 2 + off, y: -up }, tk = clamp(up / 14, 0, 1);
    const hk = { x: g.x - r2 * 1.3, y: g.y - r2 * 2.6 }, ball = { x: g.x + 1 - 2 * tk, y: g.y - r2 * lerp(0.9, 0.2, tk) }, kn = ewIK(hp, hk, l1 * 0.95, l2 * 0.9, 1), m = Math.hypot(hk.x - kn.x, hk.y - kn.y), q = Math.min(1, l2 * 0.95 / (m || 1));
    if (q < 1) { const dx0 = (hk.x - kn.x) * (q - 1), dy0 = (hk.y - kn.y) * (q - 1); hk.x += dx0; hk.y += dy0; ball.x += dx0; ball.y += dy0; }
    M.mass(P(hp, d * 0.85), P(kn, d), r0 * 1.35, r1 * 1.2, H0); M.mass(P(kn, d), P(hk, d), r1 * 1.05, r2 * 0.8, H0); M.mass(P(hk, d), P(ball, d), r2 * 0.85, r2 * 0.9, H0);
    foot(ball, { x: ball.x + r2 * lerp(1.4, 0.4, tk), y: ball.y + r2 * lerp(0.25, 1.2, tk) }, d, 3, r2);
  };
  const dz = D.hipR * 0.72, W = R.gal;
  hind(-dz, 3, p.hf + W.hf[0], p.hfL + W.hf[1]); fore(-dz, 4, p.ff + W.ff[0], p.ffL + W.ff[1]); H0 = 'hide'; hind(dz, 0, p.hn + W.hn[0], p.hnL + W.hn[1]); fore(dz, 0, p.fn + W.fn[0], p.fnL + W.fn[1]);

  // ---- the trunk: haunch, barrel, deep chest, the hump over the shoulders
  const hip = B(D.hip[0], D.hip[1]), sh = B(D.sh[0], D.sh[1]), mid = B((D.hip[0] + D.sh[0]) / 2, (D.hip[1] + D.sh[1]) / 2 - 3);
  M.ball(P(hip), D.hipR, 'hide'); M.mass(P(hip), P(mid), D.hipR * 0.96, D.mid * br, 'hide'); M.mass(P(mid), P(sh), D.mid * br, D.chestR * br, 'hide');
  M.ball(P(B(D.sh[0] - 4, D.sh[1] - D.chestR * 0.55)), D.hump, 'hide');
  // (a lit back laid over it: the spine, the hump and the thigh)
  M.mass(P(B(D.sh[0] - 1, D.sh[1] - D.chestR * 0.62), 0.6), P(B(-4, D.sh[1] - D.mid * 0.62), 0.6), 6.6, 4.6, 'back'); M.mass(P(B(-4, D.sh[1] - D.mid * 0.62), 0.6), P(B(D.hip[0] - 3, D.hip[1] - D.hipR * 0.62), 0.6), 4.6, 5, 'back'); M.ball(P(B(D.hip[0] + 1, D.hip[1] - 2), D.hipR * 0.5), D.hipR * 0.62, 'back');
  // ---- the neck
  M.mass(P(N0), P(N1), D.nkR[0], D.nkR[1], 'hide'); M.mass(P({ x: N0.x - 3.4, y: N0.y - 2.6 }, 0.6), P({ x: N1.x - 2.6, y: N1.y - 2 }, 0.6), D.nkR[0] * 0.72, D.nkR[1] * 0.74, 'back');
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
  for (let i = 0; i < tn; i++) M.mass(P(tl[i], -1), P(tl[i + 1], -1), tR(i), tR(i + 1), i < tn * 0.7 ? 'back' : 'hide');
  { const e = P(tl[tn], -1), f = dir(P(tl[tn - 1], -1), e); M.ball(M.add(e, f, D.club * 0.6), D.club, 'horn'); for (let i = 0; i < 7; i++) { const g = i / 7 * TAU, v = M.norm({ x: f.x * 0.4 + Math.cos(g) * 0.8, y: Math.sin(g * 2) * 0.5, u: Math.sin(g) * 0.9 + 0.1 }); GC.M.horn(M.add(M.add(e, f, D.club * 0.6), v, D.club * 0.7), v, f, D.club * 0.95, D.club * 0.3, 'horn', 2, 1.3); } }

  // ---- the head: skull, snout, brow, the dropping jaw
  const sn = D.snout, jo = clamp((p.jaw - 0.1) * 1.05, 0, 1.3), ja = jo * 0.62, jl = 5 + 7 * sn, jaw = k => H(0.8 + Math.cos(ja) * jl * k, 3.4 + Math.sin(ja) * jl * k);
  M.ball(PH(H(0, -0.6)), 5.8 * hs, 'hide'); M.mass(PH(H(-1.4, -2.4), 0.4), PH(H(3.6, -1.4), 0.4), 4.6 * hs, 3.4 * hs, 'back');
  M.mass(PH(H(2.6, 0.4)), PH(H(3 + 6.4 * sn, 1.5)), 4.3 * hs, 2.9 * hs, 'back'); M.ball(PH(H(3.4 + 6.6 * sn, 0.9)), 2.5 * hs, 'back');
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
  const tick = Math.floor((p.tk || 0) * 8), PL = D.kit.pal.back[0].map(PK);
  for (let i = 0; i < 170; i++) {
    const k = hash2(i, 1, 81), rr = lerp(D.hipR, D.chestR, k) * (k > 0.2 && k < 0.7 ? 0.95 : 1), x = lerp(D.hip[0] - 8, D.sh[0] + 6, k), v = hash2(i, 2, 81) * 1.9 - 0.95, y = lerp(D.hip[1], D.sh[1], k) + v * rr, d = Math.sqrt(Math.max(0, 1 - v * v)) * rr;
    const hi = clamp(0.5 - v * 0.5, 0, 1); M.hair(P(B(x, y), d * 0.96), { x: 0.9, y: 0.1, u: -0.3 - (1 - hi) * 0.4 }, 3 + hash2(i, 4, 81) * 3.5, PL, 0.1 + hi * 0.68 + (hash2(i, 5, 81) - 0.5) * 0.2, 1, 0.02, 3);
  }
  for (let i = 0; i < 11; i++) {          // cracks in the hide round the furnace, running out from it
    const a = hash2(i, 3, 91) * TAU, r0 = fr * 1.05, n = 2 + Math.floor(hash2(i, 4, 91) * 2 + heat); let q = { x: F0.x + Math.cos(a) * r0, y: F0.y + Math.sin(a) * r0 }, g = a;
    for (let j = 0; j < n; j++) { g += (hash2(i, j, 93) - 0.5) * 1.5; const w = { x: q.x + Math.cos(g) * 3.4, y: q.y + Math.sin(g) * 3.4 }, dq = Math.max(2, D.chestR * 0.86); M.line(P(q, dq), P(w, dq), DK_FIRE[clamp(Math.round(1 + heat * 2.4 - j * 0.8 + (hash2(i, tick, 95) - 0.5)), 0, 4)], 2.6, true); q = w; }
  }
  if (heat > 0.6) { const ax = M.norm(dir(P(hip), P(sh))); for (let i = 0; i < 5; i++) { const w = clamp((heat - 0.62 - i * 0.13) / 0.16, 0, 1); if (w > 0) M.glow(M.add(fC, ax, (i / 4 * 2 - 1) * fr * 0.85), 5.5, 0.34 * w, i < 3 ? '#ff9a3a' : '#ffd078'); } }          // (the grate lights bar by bar, from the back to the front)
  M.glow(fC, fr * (1.3 + 0.7 * heat), 0.16 + 0.2 * heat, '#ff7a2a'); if (heat > 0.8) M.glow(fC, fr * 0.9, 0.22, '#ffd890');
  for (const d of [Math.cos((p.yaw + p.hyaw) * D2R) >= -0.1 ? 4.6 : -4.6]) { const q = M.Q(PH(H(3.4, -1.3), d * hs)), X = Math.round(q.x), Y = Math.round(q.y); for (const [a, b, c] of [[-3, -1, 0], [-2, -1, 0], [-1, -1, 0], [0, -1, 0], [1, -1, 0], [2, 0, 0], [-3, 0, 5], [-2, 0, 5], [-1, 0, 4], [0, 0, 3], [1, 0, 0], [-2, 1, 4], [-1, 1, 3], [0, 1, 0], [-3, 1, 0], [-2, 2, 0], [-1, 2, 0]]) dkFree(X + a, Y + b, c ? DK_FIRE[c] : D.kit.pal.hide[0].map(PK)[0], true); M.glow(PH(H(3.4, -1.3), d * hs), 7 + 3 * heat, 0.34, '#ffc850'); }
  { const LT = D.kit.pal.back[0].map(PK); for (let i = 0; i < 22; i++) { const k = i / 21, x = lerp(D.sh[0] + 1, D.hip[0] - 5, k), y = lerp(D.sh[1] - D.chestR * 0.62 - 6.4, D.hip[1] - D.hipR * 0.62 - 4.8, k) + Math.sin(k * Math.PI) * 2.2, x1 = x - 2, y1 = y + 0.1; if (hash2(i, 3, 71) > 0.14) M.line(P(B(x, y), 1), P(B(x1, y1), 1), LT[k < 0.6 ? 6 : 5], 3, true); } M.line(PH(H(3, -4.4), 2 * hs), PH(H(2.6 + 6.4 * sn, -1.7), 1.6 * hs), LT[6], 3, true); }          // (a light edge along the spine and down the nose)
  if (jo > 0.25) M.glow(PH(H(5, 3)), 12 * hs * jo, 0.18 + 0.14 * heat, '#ff8a3a');
  sprKeep(st, true, o.tint, '#ffc890');
};

// ---------------------------------------------------------------- his poses
{
  const set = (re, o) => { for (const n of ['drake', 'drakeGC']) if (ART[n] && ART[n].poses) for (const k in ART[n].poses) if (re.test(k)) Object.assign(ART[n].poses[k], o); };
  // Snap: his own jump goes on past the end of the chain; it takes him by the neck in the air, his hindquarters swing past him, and he comes down sideways, still facing them
  set(/^snHaul/, { adv: 0.86, jy: 11, lean: -22, crouch: 2, bx: -5, neck: 54, head: 46, hyaw: -26, yaw: -40, fn: 27, ff: 31, fnL: 24, ffL: 20, hn: 18, hf: 24, hnL: 9, hfL: 13, tail: 4, tailC: -0.3 });
  set(/^snDrag/, { lean: -4, crouch: 9, bx: -3, neck: 4, head: 2, hyaw: 40, yaw: -26, fn: 26, ff: 32, hn: 13, hf: 19 });
  // Breath: front legs planted wide, the neck drawn back over the shoulders; every pulse pushes his chest down
  set(/^fbFull/, { crouch: 5, neck: 44, head: -4, fn: 21, ff: 30, hn: -15, hf: -9 }); set(/^fbOutA/, { crouch: 9, bx: 7, fn: 23, ff: 31 }); set(/^fbOutB/, { crouch: 6, bx: 11, fn: 23, ff: 31 });
  // Hammer: the blow goes through the whole spine, and the front feet leave the ground
  set(/^hmHit/, { lean: -15, fnL: 11, ffL: 8, neck: 20 }); set(/^hmTop/, { neck: -14, head: 10 });
  // Wing Slam: the wings go over his head and come down in front of him till their tips are on the ground
  set(/^wsRear/, { wing: 104, neck: -14 }); set(/^wsDown/, { wing: 182, open: 1, bx: 9 }); set(/^wsDownF/, { wing: 214, lean: -36, crouch: 7, bx: 11 });
  // Rampage: the shoulder; round on his hind legs and the hip; the third one with the whole of his side
  set(/^rpHitA/, { bx: 20, lean: 5, crouch: 5, neck: -34, head: 12, hyaw: -66, yaw: 42 }); set(/^rpCockB/, { yaw: 84, hyaw: 26, lean: -16, crouch: 4, fnL: 13, ffL: 15, gal: 0.25, neck: -20 }); set(/^rpHitB/, { yaw: 154, lean: -6, crouch: 7, bx: -6, hyaw: 58, neck: 2, fnL: 7, hn: 11, hf: 17, tail: 4 });
  set(/^rpSkid/, { yaw: 58, crouch: 11, lean: -6, hyaw: -40 });
  // Thrash: the neck wrung round to his own side, the chain straight out behind; the last time he gets up on his hind legs
  set(/^thWindA/, { neck: -8, head: -4, hyaw: -92, lean: -4, crouch: 8, bx: -9 }); set(/^thWindB/, { neck: -12, head: -14, hyaw: 74, crouch: 8, bx: -5 }); set(/^thWindC/, { lean: -46, crouch: 1, neck: 14, head: 12, fnL: 36, ffL: 30, wing: 80, open: 0.9 }); set(/^thHitC/, { crouch: 13, lean: 17, bx: 14 });
  // nobody tells him anything: he looks back along the chain to where she stands, and the light in his ribs goes down
  set(/^grLook/, { neck: 14, head: -10, hyaw: -84, yaw: 38, crouch: 5, lean: 5, heat: 0.6 }); set(/^grSnarl$/, { heat: 0.8, jaw: 0.3 }); set(/^grSnarl2/, { heat: 0.35, jaw: 0.1, neck: -42, head: -12, crouch: 7 });
  // Burn It All: up where they can be seen
  set(/^buGone/, { jy: 176 }); set(/^buHang/, { jy: 170 }); set(/^buDive/, { jy: 84 }); set(/^buLand/, { crouch: 11 });
}
rePoses(['drake', 'drakeGC'], DK_IDLE, {
  reDkGo: { adv: 1.03, lean: 6, crouch: 2, bx: 22, neck: -26, head: -6, hyaw: 10, jaw: 0.1, open: 0.7, wing: 34, fn: 30, ff: 34, hn: -22, hf: -14, tail: 24, tailC: 0, heat: 1, run: 1 },
  reDkTurn: { adv: 1, yaw: 112, lean: -4, crouch: 7, bx: 0, neck: -26, head: -4, hyaw: 40, gal: 0.5, open: 0.5, wing: 50, tail: 20, heat: 1.1, jaw: 0.2, cha: 40 },
  reDkCock: { adv: 1, yaw: 100, lean: -8, crouch: 9, bx: -8, neck: -34, head: -6, hyaw: -44, fn: 10, ff: 16, hn: -8, hf: 4, open: 0.6, wing: 60, tail: 26, heat: 1.1, jaw: 0.3 },
  reDkSide: { adv: 1, yaw: 74, lean: 2, crouch: 14, bx: 12, neck: -30, head: 2, hyaw: -58, fn: 26, ff: 32, hn: -20, hf: -13, open: 0.95, wing: 72, tail: 8, tailC: -0.4, heat: 1.15, jaw: 0.5 },
});
if (MOVES.dkSnap) {
  MOVES.dkSnap.tail = [[0.26, 'reDkGo', 0.12, 'out'], [0.37, 'snHaul', 0.09, 'in'], [0.58, 'snDrag', 0.2, 'out'], [0.92, 'snDrag', 0.3, 'out'], [1.35, 'idle', 0.42, 'out']].map(k => { if (k[1] === 'snDrag' && ART.drake.poses.snDrag63lo) k[1] = 'snDrag63lo'; return k; });
  const B = MOVES.dkRampage.blows; if (B[1]) { const q = B[1].keys.find(k => k[0] > 0); if (q) q[1] = 'reDkTurn'; } if (B[2]) B[2].keys = [[-0.13, 'reDkCock', 0.13], [0, 'reDkSide', 0.12, 'in'], [0.22, 'reDkSide', 0.2, 'out']];
  Object.assign(MOVES.dkSnap, { camTall: 178 }); MOVES.dkSlam.camTall = 196; MOVES.dkHammer.camTall = 190; MOVES.dkBurn.camTall = 236; MOVES.dkRampage.camTall = 190; MOVES.dkThrash.camTall = 172; MOVES.dkSpit.camTall = 186; MOVES.dkBreath.camTall = 172;
}

// ---------------------------------------------------------------- his fire: strands, as the bars of the muzzle divide it, that twist into one rope on the way. Dark between them
// path(f) -> [x, y]; f0..f1: the part of it that's there; o: { n strands, R: f => how far apart, r: f => how thick, tw: turns, spin, t, sd, hot: f => 0..1, bar: how long it stays divided }
function reDkRope(q, path, f0, f1, o) {
  if (f1 <= f0) return; const n = o.n || 5, a = path(f0), b = path((f0 + f1) / 2), c = path(f1), len = Math.hypot(a[0] - b[0], a[1] - b[1]) + Math.hypot(b[0] - c[0], b[1] - c[1]), N = Math.max(4, Math.ceil(len * 1.15)), tw = (o.tw == null ? 1.6 : o.tw) * TAU, S = [];
  for (let k = 0; k <= N; k++) { const f = lerp(f0, f1, k / N), p = path(f), p2 = path(Math.min(1, f + 0.012)), p1 = path(Math.max(0, f - 0.012)), dx = p2[0] - p1[0], dy = p2[1] - p1[1], L = Math.hypot(dx, dy) || 1; S.push([f, p[0], p[1], -dy / L, dx / L]); }
  for (const front of [false, true]) for (let i = 0; i < n; i++) for (const [f, x, y, nx, ny] of S) {
    const an = f * tw - o.t * (o.spin || 13) + i * TAU / n, tight = smooth(clamp((f - (o.bar || 0.1) * 0.4) / (o.bar || 0.1), 0, 1)), dep = lerp((i % 2 ? 0.4 : -0.4), Math.sin(an), tight); if (dep >= 0 !== front) continue;
    const off = lerp((i - (n - 1) / 2) * 2.7, Math.cos(an) * o.R(f), tight), n1 = A2FX.vn(f * len * 0.06 - o.t * 11, i * 3.7, o.sd || 1), end = clamp((f1 - f) / 0.12, 0, 1), beg = f0 > 0.01 ? clamp((f - f0) / 0.16, 0, 1) : 1, r = o.r(f) * (0.62 + 0.72 * n1) * Math.pow(end, 0.7) * beg; if (r < 0.7 || (n1 < 0.24 && end * beg < 0.6)) continue;
    const h = (o.hot ? o.hot(f) : 1) * 4.7 + (n1 - 0.5) * 1.6 + (front ? 0.2 : -1.5), R = Math.ceil(r); for (let j = -R; j <= R; j++) { const z = Math.abs(j) / r; if (z > 1) continue; fxPx(q, Math.round(x + nx * (off + j)), Math.round(y + ny * (off + j)), REDK_F[clamp(Math.round(z > 0.78 ? Math.min(1, h - 2.6) : h - z * 2.6), 0, 5)]); }
  }
}
// from between his teeth to the one it's for; and what goes on past them, further with each pulse      { d: him, to, P: when it lands, H, T1, past: false: up to them, true: behind them, an: which way it goes on, len }
FX_KINDS.reDkJet = EnPaint.wrap((q, e, u, dt, t) => {
  const M1 = tmPt(e.d, 'mouth'), M0 = tmPt(e.d, 'throat'), C = e.to(); if (!C) return; const ml = Math.hypot(M1.x - M0.x, M1.y - M0.y) || 1, A = [M1.x, M1.y], far = Math.hypot(C.x - A[0], C.y - A[1]) * 0.42, Q = [A[0] + (M1.x - M0.x) / ml * far, A[1] + (M1.y - M0.y) / ml * far], Y = C.y + 5, T = e.t0 + dt, D = Math.sign(C.x - A[0]) || -1;
  const go = clamp(dt / (e.H || 0.13), 0, 1), cut = clamp((dt - e.T1) / 0.16, 0, 1); let pl = 0, reach = 0; e.P.forEach((L, i) => { pl = Math.max(pl, 1 - clamp(Math.abs(T - L) / 0.12, 0, 1)); reach = Math.max(reach, easeOut(clamp((T - L) / 0.1, 0, 1)) * (0.52 + 0.48 * (i + 1) / e.P.length)); });
  if (!e.past) return reDkRope(q, f => [(1 - f) * (1 - f) * A[0] + 2 * f * (1 - f) * Q[0] + f * f * C.x, (1 - f) * (1 - f) * A[1] + 2 * f * (1 - f) * Q[1] + f * f * Y], cut, go, { t, sd: e.seed, bar: 0.2, R: f => 1.5 + (4.6 + 2.2 * pl) * Math.pow(f, 0.6), r: f => 2.1 + (1.5 + 0.9 * pl) * f, hot: f => 1.06 - 0.12 * f + 0.1 * pl });
  const off = clamp((dt - e.T1 - 0.04) / 0.26, 0, 1); if (reach <= 0) return; const len = (e.len || 104) * (0.94 + 0.12 * pl), an = e.an == null ? 0.16 : e.an, X2 = C.x + D * Math.cos(an) * len, Y2 = Math.min(C.fy + 4, Y + Math.sin(an) * len);
  reDkRope(q, f => [lerp(C.x, X2, f), lerp(Y, Y2, f) + (e.an == null ? 9 * f * f : 0) - 5 * Math.sin(f * Math.PI)], off, Math.max(0.04, reach), { t, sd: (e.seed || 1) + 7, tw: 1.3, bar: 0.01, R: f => 4.5 + 5.5 * f * f + 2 * pl, r: f => 5.6 - 2 * f + 1.4 * pl, hot: f => 1 - 0.5 * f - 0.4 * off });
});
// a rope of it on any way, thrown once      { A, M, C: points, n, R: [from, to], r: [from, to], go, hold, die, tw, hot }
FX_KINDS.reDkRope = EnPaint.wrap((q, e, u, dt, t) => { const f1 = easeOut(clamp((dt + 0.02) / e.go, 0, 1)), f0 = smooth(clamp((dt - e.hold) / e.die, 0, 1)), b = clamp((dt - e.hold) / e.die, 0, 1); reDkRope(q, f => [(1 - f) * (1 - f) * e.A[0] + 2 * f * (1 - f) * e.M[0] + f * f * e.C[0], (1 - f) * (1 - f) * e.A[1] + 2 * f * (1 - f) * e.M[1] + f * f * e.C[1]], f0, f1, { n: e.n, t, sd: e.seed, tw: e.tw, spin: e.spin, bar: 0.04, R: f => lerp(e.R[0], e.R[1], f), r: f => lerp(e.r[0], e.r[1], f) * (1 - 0.4 * b), hot: f => (e.hot || 1) * (1 - 0.35 * f - 0.4 * b) }); });
// what it burns into the ground: the strands of it, side by side      { x, y, dir, len, n, life }
FX_FLOOR.add('reDkStripes');
FX_KINDS.reDkStripes = (q, e, u, dt) => { const n = e.n || 5, go = easeOut(clamp(dt / 0.12, 0, 1)), gone = bxFade(u, 0.7), sd = (e.seed || 1) + 31; for (let i = 0; i < n; i++) { const L = e.len * (0.72 + 0.28 * hash2(i, 1, sd)); for (let k = 0; k < L * go; k++) { const f = k / L, x = Math.round(e.x + e.dir * k), y = Math.round(e.y + (i - (n - 1) / 2) * lerp(2.2, 4, f) + Math.sin(k * 0.07 + i * 2) * 2.2), z = hash2(x, y, sd); if (z < gone || (f > 0.75 && z < (f - 0.75) * 3)) continue; const nz = A2FX.vn(k * 0.07, i * 2.3, sd); if (nz < 0.3) continue; const h = (2.4 + 3 * nz) * (1 - clamp(dt / (0.7 + 0.9 * nz), 0, 1)) - f * 1.4; q.fillStyle = h > 0.8 ? REDK_F[clamp(Math.round(h), 1, 5)] : '#120b0b'; q.fillRect(x, y, 1, 2); } } };

// ---------------------------------------------------------------- the ground
const reDkDust = o => Fx.kind('reSpray', { x: o.x, y: o.y + 1, dir: o.dir || 1, w: 12, h: 13, lean: 18, n: 8 + (o.n || 4), t0: o.t0, life: 0.55, seed: Math.round((o.t0 || 0) * 31) % 90 });
// one long crack that runs from where the club went in to the next of them, and on      { P: [[time, x, y]...], life }
FX_FLOOR.add('reDkCrack');
FX_KINDS.reDkCrack = (q, e, u, dt, t) => {
  const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 41, gone = bxFade(u, 0.8); if (!e.L) { e.L = []; for (let i = 1; i < e.P.length; i++) { const a = e.P[i - 1], b = e.P[i], d = Math.hypot(b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(d / 9)); for (let k = i > 1 ? 1 : 0; k <= n; k++) { const f = k / n, j = k && k < n ? (hash2(k, i, sd) - 0.5) * 15 : 0; e.L.push([lerp(a[0], b[0], f * f * 0.6 + f * 0.4), lerp(a[1], b[1], f) - (b[2] - a[2]) / d * j, lerp(a[2], b[2], f) + (b[1] - a[1]) / d * j * 0.6]); } } }
  for (let i = 1; i < e.L.length; i++) { const a = e.L[i - 1], b = e.L[i]; if (t < a[0]) break; const k1 = clamp((t - a[0]) / Math.max(0.001, b[0] - a[0]), 0, 1), d = Math.hypot(b[1] - a[1], b[2] - a[2]), age = t - a[0]; for (let s = 0; s <= d * k1; s += 0.7) { const f = s / d, x = Math.round(lerp(a[1], b[1], f)), y = Math.round(lerp(a[2], b[2], f)), w = 2 + Math.round(2.4 * A2FX.vn(i * 0.7 + f, 1, sd)); if (hash2(x, y, sd) < gone) continue; q.fillStyle = T[3]; q.fillRect(x - 1, y - 1, w + 1, 1); q.fillStyle = '#0d0808'; q.fillRect(x - 1, y, w + 1, w); const h = 5 * (1 - clamp(age / (1.1 + 0.9 * hash2(i, 5, sd)), 0, 1)); if (h > 0.8 && w > 2) { q.fillStyle = REDK_F[clamp(Math.round(h), 1, 5)]; q.fillRect(x, y + w - 2, w - 1, 1); } } }
  for (let i = 2; i < e.L.length - 1; i += 2) { const p = e.L[i]; if (t < p[0] + 0.02) continue; let x = p[1], y = p[2]; const s = hash2(i, 9, sd) < 0.5 ? -1 : 1, m = 7 + 8 * hash2(i, 8, sd); for (let k = 0; k < m * clamp((t - p[0]) / 0.1, 0, 1); k++) { x += 0.8 + 0.4 * hash2(i, k, sd); y += s * (0.35 + 0.5 * hash2(i, k, sd + 1)); if (hash2(Math.round(x), Math.round(y), sd) < gone) continue; q.fillStyle = '#0d0808'; q.fillRect(Math.round(x), Math.round(y), 2, 1); } }
};
// a slab of the field that tips up at the end of it, as thick as a doorstep      { x, y: its hinge, dir: which way it lies, L: how long, W: how deep, a: how far up (degrees), keep, life }
FX_KINDS.reDkSlab = EnPaint.wrap((q, e, u, dt) => {
  const T = e.T || (e.T = RE_G()), sd = (e.seed || 1) + 51, up = clamp((dt + 0.01) / 0.09, 0, 1), dn = easeIn(clamp((dt - (e.keep || 0.4)) / 0.2, 0, 1)), an = (e.a || 58) * D2R * (easeOut(up) + 0.12 * Math.sin(dt * 34) * Math.exp(-dt * 11)) * (1 - dn), gone = clamp((u - 0.75) / 0.25, 0, 1), c = Math.cos(an) * e.dir, s = Math.sin(an), W = e.W || 13, th = 5; if (an < 0.02) return;
  // its underside and the fire that shows where it was, then its thick near edge, then the face of it
  for (let k = 0; k < e.L; k++) { const f = k / e.L, rag = f > 0.86 ? (hash2(Math.floor(k / 3), 4, sd) < 0.4 ? 1 : 0) : 0; if (rag) continue; const x = e.x + c * k, y = e.y - s * k;
    if (k < e.L * 0.7) { const g = 3.6 * (1 - clamp(dt / 0.9, 0, 1)) - f * 3 + hash2(k, 2, sd); if (g > 0.8) fxPx(q, Math.round(e.x + e.dir * k), Math.round(e.y + 1), REDK_F[clamp(Math.round(g), 1, 5)]); }
    for (let w = 0; w < W; w++) { const X = Math.round(x - w * 0.55 * e.dir), Y = Math.round(y - w * 0.5); if (hash2(X, Y, sd) < gone) continue; const n = A2FX.vn(k * 0.16, w * 0.3, sd), cr = Math.abs(A2FX.vn(k * 0.09, w * 0.16, sd + 2) - 0.5) < 0.035; fxPx(q, X, Y, cr ? '#140d0c' : w > W - 2 || f > 0.94 ? T[4] || T[3] : T[clamp(Math.round(1.7 + (n - 0.5) * 2.2 + f * 0.8), 1, 3)]); }
    for (let j = 0; j < th; j++) { const X = Math.round(x - s * j * 0.4 * e.dir), Y = Math.round(y + Math.max(0.4, Math.abs(Math.cos(an))) * j + 1); if (hash2(X, Y, sd) < gone) continue; fxPx(q, X, Y, j === 0 ? T[3] : j < 3 ? '#2a1c19' : '#120b0b'); }
  }
});
// the ash of the field standing up in front of a wingbeat: one leaning sheet, seen from its edge, that goes over them and on      { x0, y0, x1, y1, h, hit, lip }
FX_KINDS.reDkSheet = EnPaint.wrap((q, e, u, dt) => {
  const run = e.hit - e.t0, s = dt / run, past = clamp((dt - run) / 0.4, 0, 1), D = e.x1 - e.x0, dir = Math.sign(D) || -1, X = s < 1 ? lerp(e.x0, e.x1, Math.pow(s, 0.85)) : e.x1 + dir * 66 * easeOut(past), Y = lerp(e.y0, e.y1, Math.min(1, s)) + 3, H = e.h * Math.min(1, 0.35 + s * 0.65) * (e.lip ? 0.36 : 1) * (1 + 0.15 * past), W = 50 + 16 * past, sd = (e.seed || 1) + 61; if (past >= 1) return;
  for (let j = 0; j < H; j++) { const g = j / H, front = X + dir * (g * H * 0.62 + 5 * Math.sin(g * 5 - dt * 16) * g), th = W * (1 - g * 0.55) * (0.62 + 0.6 * A2FX.vn(g * 5 + dt * 6, 2, sd)); for (let k = 0; k < th; k++) { const f = k / th, x = Math.round(front - dir * k), y = Math.round(Y - j), n = A2FX.vn((k + g * H * 0.5) * 0.09 - dt * 9, (j * 0.35 - k * 0.12), sd + 1), n2 = hash2(x, y, sd); if (n < 0.13 + past * 0.75 + f * f * 0.42 + Math.max(0, g - 0.72) * 0.9 || (f > 0.72 && n2 < (f - 0.72) * 2.6)) continue; if (j < 3 && k < 16 && n2 < 0.5 - past) { fxPx(q, x, y, REDK_F[k < 5 ? 4 : 3]); continue; } const l = (k < 2 ? 3.6 : 2.3) - f * 1.9 + (n - 0.5) * 2.6 + g * 0.5; fxPx(q, x, y, REDK_A[clamp(Math.round(l), 0, 4)]); } }
});
// where his claws went: lines side by side along a way, hot in the bottom for a while      { P: [[time, x, y]...], n, gap, life }
FX_FLOOR.add('reDkMarks');
// his chain, pressed into the road where it came down: link after link, still red hot at the rims, and the square of the block at the end     { P: [x0, y0, x1, y1], n, block: 1 }
FX_KINDS.reDkLinks = (q, e, u, dt) => {
  const T = e.T5 || (e.T5 = RE_G()), [x0, y0, x1, y1] = e.P, n = e.n || 6, gone = bxFade(u, 0.7), hot = clamp(1 - dt / 1.1, 0, 1), H = hot > 0.7 ? '#ffd07a' : hot > 0.4 ? '#f08a2c' : hot > 0.12 ? '#9c3a18' : T[3], sd = (e.seed || 1) + 12;
  for (let i = 0; i < n; i++) { const f = i / (n - 1), x = Math.round(lerp(x0, x1, f)), y = Math.round(lerp(y0, y1, f) + 2.5 * Math.sin(f * 5 + sd)), end = e.block && i === n - 1; if (dt < 0.012 * i || hash2(i, 1, sd) < gone) continue;
    if (end) { q.fillStyle = '#0c090c'; q.fillRect(x - 7, y - 4, 15, 8); q.fillStyle = T[1]; q.fillRect(x - 7, y - 4, 15, 2); q.fillStyle = H; q.fillRect(x - 7, y + 4, 15, 1); q.fillRect(x - 8, y - 3, 1, 7); q.fillRect(x + 8, y - 3, 1, 7); continue; }
    if (i & 1) { q.fillStyle = '#0c090c'; q.fillRect(x - 4, y - 1, 9, 2); q.fillStyle = H; q.fillRect(x - 4, y + 1, 9, 1); } else { q.fillStyle = '#0c090c'; q.fillRect(x - 5, y - 3, 11, 1); q.fillRect(x - 6, y - 2, 2, 4); q.fillRect(x + 5, y - 2, 2, 4); q.fillRect(x - 5, y + 2, 11, 1); q.fillStyle = H; q.fillRect(x - 5, y + 3, 11, 1); q.fillRect(x - 4, y - 2, 9, 1); } }
};
FX_KINDS.reDkMarks = (q, e, u, dt, t) => { const T = e.T || (e.T = RE_G()), n = e.n || 3, sd = (e.seed || 1) + 71, gone = bxFade(u, 0.75), P = e.P; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (t < a[0]) break; const o = P[i - 2] || a, c = P[i + 1] || b, k1 = clamp((t - a[0]) / Math.max(0.001, b[0] - a[0]), 0, 1), d = Math.hypot(b[1] - a[1], b[2] - a[2]), N = Math.ceil(d); for (let k = 0; k < N * k1; k++) { const f = k / N, f2 = f * f, f3 = f2 * f, cr = m => 0.5 * (2 * a[m] + (b[m] - o[m]) * f + (2 * o[m] - 5 * a[m] + 4 * b[m] - c[m]) * f2 + (3 * a[m] - o[m] - 3 * b[m] + c[m]) * f3), x = cr(1), y = cr(2), age = t - lerp(a[0], b[0], f); for (let j = 0; j < n; j++) { if (A2FX.vn(k * 0.05 + i * 3, j * 5, sd) < 0.26) continue; const X = Math.round(x + (j - (n - 1) / 2) * 1.6), Y = Math.round(y + (j - (n - 1) / 2) * (e.gap || 4)); if (hash2(X, Y, sd) < gone) continue; q.fillStyle = T[3]; q.fillRect(X, Y - 1, 1, 1); q.fillStyle = '#110a0a'; q.fillRect(X, Y, 1, 2); const h = 4.6 * (1 - clamp(age / (0.7 + 0.8 * hash2(k >> 2, j, sd)), 0, 1)) - 0.6; if (h > 0.8) { q.fillStyle = REDK_F[clamp(Math.round(h), 1, 5)]; q.fillRect(X, Y + 1, 1, 1); } } } } };
// the chain going taut: it throws a straight line of dust off the ground, all along it at once      { x0, y0, x1, y1, life }
FX_KINDS.reDkLine = EnPaint.wrap((q, e, u, dt) => { const T = e.T || (e.T = RE_G()), D = Math.abs(e.x1 - e.x0), n = Math.round(D * 1.3); for (let i = 0; i < n; i++) { const h = j => hash2(i, j, 83), f = h(1), s = dt - 0.03 * h(2), vy = 40 + 90 * h(3) * Math.sin(Math.PI * clamp(f * 0.9 + 0.05, 0, 1)), z = vy * s - 190 * s * s, L = Math.max(1, Math.round((3 + 5 * h(4)) * (1 - u))); if (s < 0 || z < -1) continue; const x = Math.round(lerp(e.x0, e.x1, f) + (h(5) - 0.5) * 10 * s), y = Math.round(lerp(e.y0, e.y1, f) - z); for (let k = 0; k < L; k++) fxPx(q, x, y + k, T[k === 0 ? 3 : 2]); } });
// it's dark for as long as a breath, when the chain goes
FX_FLOOR.add('reDkHush');
FX_KINDS.reDkHush = (q, e, u) => { const a0 = q.globalAlpha, k = Math.min(1, u / 0.12) * (1 - smooth(clamp((u - 0.55) / 0.45, 0, 1))); q.globalAlpha = 0.62 * k; q.fillStyle = '#060305'; q.fillRect(-60, -160, 780, 560); q.globalAlpha = a0; };

// ---------------------------------------------------------------- slag: one heavy lump, a dark crust with bright cracks
function reDkSlagAt(q, B, sd, dt, cool) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const b of B) { x0 = Math.min(x0, b[0] - b[2] * 1.4); x1 = Math.max(x1, b[0] + b[2] * 1.4); y0 = Math.min(y0, b[1] - b[3] * 1.4); y1 = Math.max(y1, b[1] + b[3] * 1.4); }
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { let f = 0, up = 0, bx = 0, by = 0; for (const b of B) { const X = (x - b[0]) / (b[2] * 1.4), Y = (y - b[1]) / (b[3] * 1.4), d = X * X + Y * Y; if (d < 1) { const g = (1 - d) * (1 - d); f += g; up += g * -Y; bx += g * b[0]; by += g * b[1]; } } if (f < 0.2) continue; up /= f; bx /= f; by /= f;
    const u = (x - bx) * 0.2 + 50, w = (y - by) * 0.24 + 50, c = Math.min(Math.abs(A2FX.vn(u, w, sd) - 0.5), Math.abs(A2FX.vn(u * 0.8 + 9, w * 0.8, sd + 4) - 0.5) * 1.3), hot = 1 - cool; let v; if (f < 0.27) v = '#0f0808'; else if (c < 0.05 + 0.07 * hot) { const h = (c < 0.03 ? 5.2 : 3.7) * hot + 0.3 - up * 0.9; v = h > 0.8 ? REDK_F[clamp(Math.round(h), 1, 5)] : '#0f0808'; } else v = ['#1d1211', '#30201c', '#4d352d', '#745448'][clamp(Math.round(1 + up * 3 + (hash2(x, y, sd) - 0.5) * 0.9), 0, 3)]; fxPx(q, x, y, v); }
}
FX_KINDS.reDkLump = EnPaint.wrap((q, e, u, dt) => { const s = clamp(dt / e.D, 0, 1), at = k => [lerp(e.x0, e.x1, k), lerp(e.y0, e.y1, k) - e.h * 4 * k * (1 - k)], a = at(s), b = at(Math.max(0, s - 0.07)), c = at(Math.max(0, s - 0.15)), sag = 2.4 * Math.sin(dt * 15), z = Math.min(1, 0.5 + dt / 0.12); if (s >= 1) return; e.x = a[0]; e.y = a[1]; reDkSlagAt(q, [[c[0], c[1] + 3, 4.4 * z, 3.8 * z], [b[0], b[1] + 2, 7.5 * z, 6.4 * z], [a[0], a[1], (10.5 + sag) * z, (9.4 - sag * 0.6) * z], [a[0] + 3, a[1] + 6 + sag, 5.5 * z, 5 * z]], 5, dt, 0.12 + 0.3 * s); });
// it breaks on one side of them, hangs down there, and slides off onto the ground, where it lies in one heap      { tgt, dir, life }
FX_KINDS.reDkHang = EnPaint.wrap((q, e, u, dt) => { const v = View.of(e.tgt); if (!v) return; const X = e.tgt.x + e.dir * 9, Y = e.tgt.y, s = easeIn(clamp((dt - 0.06) / 0.46, 0, 1)), B = []; for (let i = 0; i < 6; i++) { const f = i / 5, y0 = -34 + f * 24, y = lerp(y0, -2, s * (1.15 - 0.15 * f)); B.push([X + e.dir * (i % 2 ? 4 : 0) + e.dir * 8 * s * f + e.dir * 5 * Math.min(1, dt / 0.06), Y + Math.min(-2, y), (i === 0 ? 7 : 6 + 2 * f) * (1 - 0.2 * s) * Math.min(1, 0.55 + dt / 0.08), (7.4 - f) * (1 - 0.45 * s)]); } if (dt < 0.6) reDkSlagAt(q, B, 9, dt, 0.1 + 0.4 * dt); });
FX_FLOOR.add('reDkHeap');
FX_KINDS.reDkHeap = EnPaint.wrap((q, e, u, dt) => { const g = easeOut(clamp(dt / 0.4, 0, 1)), k = 1 - clamp((u - 0.8) / 0.2, 0, 1); reDkSlagAt(q, [[e.x - e.dir * 7, e.y - 1, 12 * g, 4.6 * g * k], [e.x + e.dir * 6, e.y - 3, 14 * g, 6.6 * g * k], [e.x + e.dir * 20, e.y, 10 * g, 4 * g * k], [e.x + e.dir * 3, e.y + 2, 17 * g, 4 * g * k]], 9, dt, clamp(dt / 2.6, 0, 0.9)); });

// ================================================================ her whip
// thick by her hand, a knuckle of bone every few pixels, thin as a finger at the end; where it burns, it burns from the joints
tmBones = function (q, pts, o = {}) {
  const P = []; let run = 0, nx = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y); if (!d) continue; while (nx <= run + d) { const k = (nx - run) / d; P.push({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), n: { x: -(b.y - a.y) / d, y: (b.x - a.x) / d } }); nx += 1; } run += d; }
  const N = P.length, B0 = ['#241b14', '#7a6a53', '#bfae8c', '#efe4c6'], from = o.from || 0; if (o.fire) { const S = []; for (let i = Math.round(N * from); i < N; i += 5) S.push([P[i].x, P[i].y, 3.4 + 1.4 * Math.sin(i * 0.4 + o.t * 20), 1.02]); bzBlaze(q, S, { t: o.t, seed: o.seed || 5, lick: 9 }); }
  const wd = k => lerp(2.5, 0.9, Math.pow(k, 0.7)); for (let i = 0; i < N; i++) { const w = Math.ceil(wd(i / N)) + 1; bzPx(q, P[i].x - w / 2 - 0.5, P[i].y - w / 2 - 0.5, w + 1, w + 1, B0[0]); }
  for (let i = 0; i < N; i++) { const k = i / N, z = P[i], w = wd(k), j = i % 7, kn = j === 2 || j === 3, hot = o.fire && k > from, r = kn ? w + 0.9 : w * 0.6; for (let s = -r; s <= r; s += 0.8) bzPx(q, z.x + z.n.x * s, z.y + z.n.y * s, 1, 1, hot ? (kn ? '#ffe6a4' : j === 6 ? '#54140a' : '#ffb044') : kn ? (s < 0 ? B0[3] : B0[2]) : j === 6 ? B0[0] : s < 0 ? B0[2] : B0[1]); }
};
// a crack of it: the air split along a short ragged line, dark inside, pale at the edges, and shut again      { x, y, an, len, w, life }
FX_KINDS.reTmSplit = EnPaint.wrap((q, e, u, dt) => { const sd = (e.seed || 1) + 7, op = Math.min(1, 0.4 + dt / 0.035) * Math.pow(1 - clamp((dt - 0.05) / (e.life - 0.05), 0, 1), 1.3), L = e.len / 2, c = Math.cos(e.an), s = Math.sin(e.an), W = e.w || 5; for (let k = -L; k <= L; k += 0.6) { const f = Math.abs(k) / L, bend = 2.6 * Math.sin(k * 0.21 + sd) + (hash2(Math.round(k / 5), 2, sd) - 0.5) * 3, w = W * op * Math.pow(1 - f, 0.62) * (0.55 + 0.9 * hash2(Math.round(k / 3), 1, sd)); if (w < 0.35) continue; for (let j = -w - 1.4; j <= w + 1.4; j += 0.7) { const a = Math.abs(j), x = e.x + c * k - s * (j + bend), y = e.y + s * k + c * (j + bend); fxPx(q, Math.round(x), Math.round(y), a > w + 0.6 ? '#9a7f5e' : a > w - 0.4 ? '#f6ead0' : '#140c0d'); } } });
FX_KINDS.tmPop = (q, e, u, dt) => { if (!e.reS) e.reS = { x: e.x, y: e.y, an: 0.5 - (e.turn || 0) * 2.1 - (e.sd || 0) * 0.7, len: (e.r || 13) * 2.5, w: (e.r || 13) * 0.27, life: Math.max(0.2, e.life), seed: (e.sd || 0) + 3, t0: e.t0 }; FX_KINDS.reTmSplit(q, e.reS, u, dt); };
// the fire that was on it comes a moment later, round them from behind: a band of flame at the hip that licks up off itself      { tgt, dir, back: the half behind them, life }
FX_KINDS.reTmWrap = EnPaint.wrap((q, e, u, dt) => {
  const X = e.tgt.x, Y = e.tgt.y - 13, sd = (e.seed || 1) + 13, f1 = easeOut(clamp(dt / 0.17, 0, 1)), f0 = smooth(clamp((dt - 0.2) / 0.28, 0, 1)), N = 120; for (let i = 0; i <= N; i++) { const f = i / N; if (f > f1 || f < f0) continue; const an = -0.35 + f * 5.3, bh = Math.sin(an) > 0; if (bh !== !!e.back) continue; const x = X - e.dir * Math.cos(an) * 21, y = Y - Math.sin(an) * 7 + f * 4, n = A2FX.vn(f * 13 - dt * 12, 2, sd), h = (bh ? 21 : 9) * (0.45 + 0.9 * n) * Math.sin(Math.PI * clamp((f - f0) / Math.max(0.05, f1 - f0), 0.06, 0.94)); for (let j = -2; j < h; j++) { const g = j / h, xx = Math.round(x + Math.sin(j * 0.3 - dt * 16 + f * 9) * 1.6 * g); fxPx(q, xx, Math.round(y - j), REDK_F[clamp(Math.round(4.7 - Math.max(0, g) * 4.4 + (n - 0.5) * 1.6 - (j === -2 ? 3 : 0)), 0, 5)]); } } });
// and drips of it on the ground, in a dotted line      { x0, y0, x1, y1, life }
FX_FLOOR.add('reTmDrip');
FX_KINDS.reTmDrip = (q, e, u, dt) => { const D = Math.abs(e.x1 - e.x0), n = Math.round(D / 9); for (let i = 0; i <= n; i++) { const h = j => hash2(i, j, (e.seed || 1) + 5), s = dt - 0.05 - 0.12 * h(1), x = Math.round(lerp(e.x0, e.x1, i / n) + (h(2) - 0.5) * 4), y = Math.round(lerp(e.y0, e.y1, i / n) + (h(3) - 0.5) * 5), w = 2 + Math.round(2 * h(4)); if (s < 0 || h(5) < bxFade(u, 0.7)) continue; q.fillStyle = '#120b0b'; q.fillRect(x - 1, y, w + 2, 2); const v = 4.8 * (1 - clamp(s / (0.7 + 0.9 * h(6)), 0, 1)); if (v > 0.9) { q.fillStyle = REDK_F[clamp(Math.round(v), 1, 5)]; q.fillRect(x, y, w, 1); if (v > 2.4) for (let j = 1; j < 2 + v; j++) { q.fillStyle = REDK_F[clamp(Math.round(v - j * 0.7), 1, 5)]; q.fillRect(x + Math.round(Math.sin(dt * 13 + i + j)), y - j, 1, 1); } } } };

// ---------------------------------------------------------------- what each of his moves leaves
const REDK_HIT = {
  dkSnap({ K, B, av, dir, a }) {
    const L = B[0].L; K.hit(0, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; if (!out) [[-30, -26, 78, -30, 3], [-20, -14, 98, -4, 4], [-14, -12, 56, 2, 3]].forEach(([y0, ym, xe, ye, n], i) => Fx.kind('reDkRope', { A: [X + dir * 2, Y + y0], M: [X + dir * xe * 0.5, Y + ym - 6], C: [X + dir * xe, Y + ye], n, R: [1.5, 5], r: [3.2, 1.2], go: 0.09, hold: 0.1, die: 0.2, tw: 0.8, t0: b.L + i * 0.018, life: 0.36, seed: i * 5 + 3, hitBehind: v.u })); K.light(X, Y - 20, 40, b.L, 0.18, 0.22, [255, 140, 60]);
      for (const [dx, dy] of [[27, 2]]) Fx.kind('reDkMarks', { P: [[b.L + 0.02, X - dir * dx, Y + dy], [b.L + 0.12, X - dir * (dx - 7), Y + dy], [b.L + 0.34, X - dir * (dx + 12), Y + dy + 1], [b.L + 0.5, X - dir * (dx + 52), Y + dy + 2]], n: 3, gap: 2.6, t0: b.L, life: 3.6, seed: dx }); });
    K.once('tl', L + 0.36, T => { const t2 = tmVis('tamer'), c = tmPt(av, 'collar'); if (!t2) return; Fx.kind('reDkLine', { x0: c.x, y0: av.y + 2, x1: t2.x - 12, y1: t2.y + 1, t0: T, life: 0.5 }); K.jolt('tj', T, 2.6, { dir: 1, len: 0.18 }); }); K.once('ld', L + 0.56, T => { reDkDust({ x: av.x - 20, y: av.y, dir: -1, n: 9, t0: T }); K.play('dkStep', T); });
  },
  dkBreath({ K, B, av, dir }) { const v = K.tv(B[0]); if (!v) return; const X = v.u.x, Y = v.u.y;
    K.once('br', B[0].L - 0.15, T => { reDkDust({ x: av.x + 8, y: av.y, dir: 1, n: 6, t0: T }); }); B.forEach((b0, i) => K.hit(i, b => { if (i === B.length - 1) { Fx.kind('reDkStripes', { x: X + dir * 8, y: Y + 3, dir, len: 128, t0: b.L, life: 4.4, seed: 3 }); K.spray('bs', b.L, X + dir * 10, Y + 3, { w: 12, h: 18, lean: 44, n: 18, T: REDK_A }); } K.jolt('bj' + i, b.L, 1 + i * 0.45, { dir, len: 0.13 }); })); },
  dkHammer({ K, B, dir }) {
    const v = K.tv(B[0]); if (!v) return; const X = v.u.x, Y = v.u.y; K.hit(0, b => { K.brk('hb', b.L, X, Y + 2, 50, { life: 4 }); K.spray('h1', b.L, X + dir * 12, Y + 4, { w: 24, h: 46, lean: 26, n: 38 }); K.spray('h2', b.L, X - dir * 12, Y + 4, { dir: -dir, w: 20, h: 30, lean: 30, n: 24 }); K.jolt('hj', b.L, 5.6, { down: true, len: 0.4 }); });
    if (B.length > 1 && K.live(0)) K.once('cr', B[0].L, T => { const P = [[T + 0.02, X, Y + 3]]; for (const b of B.slice(1)) { const w = K.tv(b); if (w) P.push([b.L, w.u.x + (w.u.x > P[P.length - 1][1] ? -6 : 6), w.u.y + 3]); } if (P.length > 1) Fx.kind('reDkCrack', { P, t0: T, life: 5.2, seed: 5 }); });
    B.slice(1).forEach((b0, i) => K.hit(i + 1, (b, x, y, out, w) => { const s = w.u.x > (K.tv(B[i]) || w).u.x ? 1 : -1; Fx.kind('reDkSlab', { x: w.u.x - s * 15, y: w.u.y + 1, dir: s, L: 40, W: 15, a: 56, keep: 0.42, t0: b.L - 0.01, life: 0.78, seed: i + 4, hitBehind: w.u }); K.spray('hs' + i, b.L, w.u.x + s * 8, w.u.y + 3, { dir: s, w: 14, h: 28, lean: 18, n: 20 }); K.jolt('hk' + i, b.L, 2.6, { down: true, len: 0.2 }); }));
  },
  dkSlam({ K, B, av, a, dir }) {
    B.forEach((b, i) => { const v = K.tv(b); if (!v || !K.live(i)) return; const t0 = b.L - 0.2, o = { x0: av.x + dir * 44, y0: a.actor.y - 2, x1: v.u.x, y1: v.u.y, hit: b.L, t0, seed: i * 7 + 2, h: 38 + 15 * i, life: 0.62 }; K.once('ws' + i, t0, T => { Fx.kind('reWhSwept', Object.assign({}, o, { bow: [6, -7, 4][i] || 3, life: 3.8 })); Fx.kind('reDkSheet', Object.assign({ hitBehind: v.u }, o)); Fx.kind('reDkSheet', Object.assign({ lip: 1 }, o)); K.spray('wt' + i, b.L - 0.12, av.x + dir * 36, av.y + 2, { w: 22, h: 24 + 6 * i, lean: 40, n: 22, T: REDK_A }); }); K.hit(i, (b2, x, y, out, w) => { K.spray('wh' + i, b2.L, w.u.x + dir * 10, w.u.y - 3, { w: 12, h: 30 + 10 * i, lean: 54, n: 16, T: REDK_A, life: 0.6, hitBehind: w.u }); K.jolt('wj' + i, b2.L, 1.8 + i * 0.6, { dir, len: 0.18 }); }); });
    const E = B[B.length - 1].L + 0.42; K.once('wl', E, T => { K.spray('w1', T, av.x + dir * 34, av.y + 2, { w: 24, h: 26, lean: 30, n: 26 }); K.jolt('we', T, 3.4, { down: true, len: 0.22 }); });
  },
  dkHoop({ K, B, dir }) { K.hit(0, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; K.brk('ob', b.L, X, Y + 2, 44, { life: 3.6 }); for (const [n, up, len, d] of [[7, 104, 128, 0], [4, 56, 82, 0.05]]) Fx.kind('reDkRope', { A: [X - dir * 40, Y - 26], M: [X + dir * 14, Y - up * 1.36], C: [X + dir * len, Y + 1], n, R: [5, 10], r: [7.4, 4.6], go: 0.24, hold: 0.2, die: 0.34, tw: 0.8, spin: 9, t0: b.L + d, life: 0.62, seed: n * 3, hitBehind: v.u }); Fx.kind('reDkStripes', { x: X + dir * 34, y: Y + 3, dir, len: 96, n: 6, t0: b.L + 0.24, life: 4, seed: 8 }); K.spray('os', b.L, X - dir * 6, Y + 4, { dir: -dir, w: 24, h: 26, lean: 28, n: 26 }); K.spray('ot', b.L + 0.22, X + dir * 96, Y + 2, { w: 14, h: 22, lean: 30, n: 20, T: REDK_A }); K.jolt('oj', b.L, 4.8, { down: true, len: 0.32 }); K.light(X + dir * 20, Y - 50, 80, b.L, 0.4, 0.3, [255, 140, 60]); }); },
  dkBurn({ K, B, dir, av }) {
    const ang = i => [0.95, -0.8, 1.2][i % 3], lash = B.filter(b => b.def.riderLash), E = B[B.length - 1]; lash.forEach((b0, i) => K.hit(B.indexOf(b0), (b, x, y, out, v) => { Fx.kind('reTmSplit', { x: v.u.x + dir * 19, y: v.u.y - 21, an: dir * ang(i), len: 60, w: 6, t0: b.L, life: TM_FIRE_GAP + 0.06, seed: i * 4 + 2, hitBehind: v.u }); }));
    if (E.def.riderLand) K.hit(B.length - 1, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; K.brk('eb', b.L, X, Y + 2, 84, { life: 5 }); K.jolt('ej', b.L, 7.4, { down: true, len: 0.5 });
      for (const [s, len, h, d] of [[dir, 196, 30, 0], [-dir, 112, 22, 0.02]]) { for (const [dy, n, z] of [[-9, 5, 1], [7, 3, 0.7]]) Fx.kind('reDkRope', { A: [X + s * 14, Y + dy], M: [X + s * len * 0.4, Y + dy - h * z], C: [X + s * len, Y + dy + 1], n, R: [6 * z, 9 * z], r: [5 * z, 3.4 * z], go: 0.26, hold: 0.24, die: 0.42, tw: 1.6, spin: 10, t0: b.L + d, life: 0.8, seed: Math.round(len + dy), ...(dy < 0 ? { hitBehind: v.u } : {}) }); Fx.kind('reDkStripes', { x: X + s * 20, y: Y + 3, dir: s, len: len - 10, n: 6, t0: b.L + 0.05, life: 5, seed: 4 + s }); Fx.kind('reDkSlab', { x: X + s * len * 0.62, y: Y + 2, dir: s, L: 34, W: 16, a: 50, keep: 0.4, t0: b.L + 0.15, life: 0.8, seed: 12 + s, hitBehind: v.u }); K.spray('es' + s, b.L + 0.2, X + s * len * 0.86, Y + 3, { dir: s, w: 20, h: 34, lean: 34, n: 26 }); }
      Fx.kind('rePebbles', { B: [b.L], x: X, y: Y + 10, w: 380, h: 70, n: 44, amp: 13, t0: b.L, life: 1.9, seed: 6 }); K.light(X, Y - 10, 90, b.L, 0.4, 0.34, [255, 140, 60]); });
    K.once('up', E.L - 1.6, T => { reDkDust({ x: av.x - 24, y: av.y, dir: -1, n: 14, t0: T }); reDkDust({ x: av.x + 24, y: av.y, dir: 1, n: 14, t0: T }); });
  },
  dkRampage({ K, B, dir, av, a }) {
    if (B.length && K.live(0)) K.once('rm', B[0].L - 0.3, T => { const v0 = K.tv(B[0]); if (!v0) return; const P = [[T, v0.u.x - dir * 84, v0.u.y - 3]]; B.forEach((b, i) => { const w = K.tv(b); if (w) P.push([b.L, w.u.x - dir * 22, w.u.y + 3], [b.L + 0.16, w.u.x - dir * (i % 2 ? 40 : 12), w.u.y + 8]); }); for (const [dx, k] of [[0, 1], [26, 0]]) Fx.kind('reDkMarks', { P: P.map(p => [p[0] + (k ? 0 : 0.03), p[1] - dir * dx, p[2] - (k ? 0 : 5)]), n: 3, gap: 3, t0: T, life: 5.2, seed: dx + 3 }); });
    B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y, s = i % 2 ? -dir : dir, h = [38, 50, 64][i] || 50; [0, 1, 2].forEach(j => K.spray('r' + i + j, b.L + j * 0.03, X + s * (2 + j * 15), Y + 5 - j * 2, { dir: s, w: 20, h: h * (1 - j * 0.16), lean: h * 0.9, n: 30, T: j === 1 ? REDK_A : undefined, life: 0.8 })); Fx.kind('reDkSheet', { x0: X - s * 26, y0: Y + 3, x1: X + s * 12, y1: Y + 1, h: h * 0.9, hit: b.L + 0.05, t0: b.L - 0.03, life: 0.56, seed: i * 5 + 4, hitBehind: v.u }); K.jolt('rj' + i, b.L, 2.8 + i * 0.8, { dir: s, len: 0.22 }); }));
  },
  dkSpit({ K, B, dir }) { K.hit(0, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; if (!out) Fx.kind('reDkHang', { tgt: v.u, dir, t0: b.L, life: 0.62, hitBehind: v.u }); Fx.kind('reDkHeap', { x: X + dir * 21, y: Y + 1, dir, t0: b.L + (out ? 0.05 : 0.34), life: 4.4 }); reWhThrow({ x: X + dir * 3, y: Y - 26, fy: Y + 4, L: [[dir * 150, -90, 4.4], [dir * 210, -50, 4.8, 0.01], [dir * 250, -14, 3.6, 0.02], [dir * 60, -150, 3.4]], t0: b.L, seed: 6, hitBehind: v.u }); K.jolt('sj', b.L, 2.8, { dir, len: 0.2 }); K.light(X, Y - 20, 46, b.L, 0.3, 0.24, [255, 130, 50]); }); },
  dkThrash({ K, B, dir, av }) { B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y; Fx.sparks({ x: x + dir * 4, y, dx: dir, dy: i === 1 ? -0.9 : 0.2, n: 6, speed: 170, t0: b.L, tones: ['#c0c0d6', '#80809a', '#32323e'] }); if (i < 2) { const s = i ? -1 : 1; Fx.kind('reDkLinks', { P: [X - dir * 26 * s, Y + (i ? 5 : 1), X + dir * 30 * s, Y + (i ? 1 : 6)], n: 7, block: 1, x: X, y: Y, t0: b.L, life: 3.6, seed: i + 2, floor: true }); K.furrow('tf' + i, b.L, [[b.L, X - dir * 28 * s, Y + (i ? 6 : 2), 1.5], [b.L + 0.04, X + dir * 30 * s, Y + (i ? 2 : 7), 3]]); [0, 1].forEach(j => K.spray('t' + i + j, b.L + 0.02 * j, X + dir * (4 + 18 * j) * s, Y + 3, { dir: dir * s, w: 20, h: (i ? 42 : 34) - 8 * j, lean: 30, n: 24, hitBehind: v.u })); K.jolt('tj' + i, b.L, 3 + 0.6 * i, { dir: dir * s, len: 0.18 }); return; }
    K.furrow('tg', b.L, [[b.L, X - dir * 26, Y + 3, 1.4], [b.L + 0.02, X, Y + 4, 3.4], [b.L + 0.04, X + dir * 24, Y + 4, 2.6], [b.L + 0.3, X + dir * 25, Y + 4, 1]]); K.spray('t2', b.L, X + dir * 6, Y + 4, { w: 30, h: 34, lean: 20, n: 34 }); K.spray('t3', b.L, X - dir * 16, Y + 4, { dir: -dir, w: 18, h: 20, lean: 20, n: 16 }); K.jolt('tk', b.L, 3.8, { down: true, len: 0.26 }); })); },
  dkGrowl() {},
};
{
  const A = ART.drake, act0 = A.actFx, no = () => null, DROP = new Set(['dkJaws', 'dkWave', 'dkGust', 'dkBurst', 'dkBurstB', 'dkFall', 'dkFallB', 'dkKick', 'dkSplit', 'dkSlag', 'a2Blast', 'bzSkirt', 'bzRend', 'bzCrown', 'bzScatter']);
  // (runs a move's old picture with everything that's been replaced taken out of it)
  const old = (fn, self, args, V, own) => { const k0 = Fx.kind, keep = ['dust', 'burst', 'slash', 'spray', 'star', 'cut', 'ring'], F0 = {}, nL = V.lights.length; for (const k of keep) { F0[k] = [Object.prototype.hasOwnProperty.call(Fx, k), Fx[k]]; Fx[k] = k === 'dust' ? reDkDust : no; } Fx.kind = function (k, o) { const r = own(k, o); return r === undefined ? k0.call(Fx, k, o) : r; }; try { fn.apply(self, args); } finally { Fx.kind = k0; for (const k of keep) if (F0[k][0]) Fx[k] = F0[k][1]; else delete Fx[k]; } for (let i = nL; i < V.lights.length; i++) V.lights[i].a = Math.min(V.lights[i].a, 0.26); };
  A.actFx = function (V, a, t, due, dir) {
    const id = a.id, B = a.blows || [], av = V.of(a.actor); if (!av) return act0.apply(this, arguments);
    if (id === 'dkFinale') { const k0 = Fx.kind; Fx.kind = function (k, o) { return k === 'dkJaws' ? null : k0.call(Fx, k, o); }; try { act0.apply(this, arguments); } finally { Fx.kind = k0; } return; }
    old(act0, this, arguments, V, (k, o) => { if (DROP.has(k)) { if (k === 'dkSlag') return Fx.kind('reDkLump', { x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1 - 8, h: o.h, D: o.D, t0: o.t0, life: o.life }); return null; }
      if (k !== 'dkJet') return undefined; const i = B.findIndex(b => b.L === o.P[0]), v = V.of((B[i] || {}).tgt || a.target), ride = id === 'dkBurn', an = ride ? [0.42, -0.2, 0.6][(B[i].def.riderFire - 1) % 3] : null; Fx.kind('reDkJet', Object.assign({}, o, { life: o.T1 + 0.18 })); if (v) Fx.kind('reDkJet', Object.assign({}, o, { past: true, an, len: ride ? 84 : 126, life: o.T1 + 0.36, hitBehind: v.u })); return null; });
    if (!B.length || !REDK_HIT[id]) return; REDK_HIT[id]({ K: reDo(V, a, t, due, dir), V, a, t, B, av, dir });
  };
  // ---- the chain on his collar when it's broken: every link of it in the picture, in front of him while he swings it
  const fl0 = tmFlail; tmFlail = function (v, a, t) { const r = fl0(v, a, t); if (r) { const A = View.F.act, near = Math.max(...A.blows.map(b => castBump(t - b.L, -0.2, 0.08, 0.14, 0.2))); r.len = Math.max(r.len, lerp(54, r.len + 16, near)); } return r; };
  const swing = v => { const a = View.F && View.F.act; return a && a.id === 'dkThrash' && a.actor === v.u && View.F.tmFree; }, db0 = A.drawBack;
  const pale = { '#d8d8e4': '#3a3a46', '#8a8a98': '#2a2a34', '#4a4a56': '#1c1c24' };          // (nothing is drawn behind it: the links are enough)
  const dark = (q, fn) => { const p = Object.create(q, { fillRect: { value: (x, y, w, h) => { if (q.globalAlpha >= 0.9) q.fillRect(x, y, w, h); } }, fillStyle: { get: () => q.fillStyle, set: c => { q.fillStyle = q.globalAlpha < 0.9 && pale[c] || c; } }, globalAlpha: { get: () => q.globalAlpha, set: a => { q.globalAlpha = a; } } }); fn(p); };
  A.drawBack = function (q, v, t) { if (swing(v)) return; return db0.call(this, q, v, t); }; const do0 = A.drawOver; A.drawOver = function (q, v, t) { if (do0) do0.call(this, q, v, t); if (swing(v)) dark(q, p => db0.call(this, p, v, t)); };
  // ---- standing by: once in a while he lies down on his front legs, and gets up when the chain moves. Struck: he snaps at where it came from, and the chain stops him
  const id0 = A.idle, st0 = A.state, hf0 = A.hitFx; A.idle = function (p, t, id, c) { id0.call(this, p, t, id, c); const F = View.F; if (F && F.tmFree) return; const T = (t + id * 3.1 + 6) % 19, k = castBump(T, 11.6, 15.4, 0.9, 0.35); if (k > 0) { p.lean += 15 * k; p.crouch += 9 * k; p.fn += 13 * k; p.ff += 11 * k; p.neck += 8 * k; p.head -= 6 * k; p.hyaw = lerp(p.hyaw, 14, k); p.heat -= 0.2 * k; } };
  A.hitFx = function (v, t, dir, k, c) { hf0.call(this, v, t, dir, k, c); v.reDk = { t, d: dir, k: 0.6 + 0.5 * k }; };
  A.state = function (v, p, t, a) { if (st0) st0.call(this, v, p, t, a); const h = v.reDk, s = h ? t - h.t : 9; if (!h || s < 0 || s > 0.62 || v.u.down) return; const free = View.F && View.F.tmFree, go = easeOut(clamp((s - 0.05) / 0.09, 0, 1)) * (1 - clamp((s - 0.15) / 0.05, 0, 1)), jk = smooth(clamp((s - 0.15) / 0.06, 0, 1)) * (1 - smooth(clamp((s - 0.24) / 0.38, 0, 1))); p.bx = (p.bx || 0) + (17 * go - (free ? 3 : 10) * jk) * h.k; p.neck += (-30 * go + (free ? 6 : 26) * jk) * h.k; p.head += 20 * jk * h.k; p.crouch += 3 * go; p.fn += 8 * go; p.yaw -= (free ? 0 : 16) * jk; v.x += h.d * 6 * h.k * jk; };
  // ---- the last fight on her chain: what burns round him is a track in the ground that glows and dies, not a drawn ring
  FX_KINDS.fnRing = (q, e, u, dt, t) => { const a = e.a, now = t - a.t0, s1 = Math.min(now, FN.rel), T = e.T || (e.T = RE_G()), die = clamp((now - FN.rel - 0.9) / 1.6, 0, 1); let px = null; for (let s = 1.75; s < s1; s += 0.008) { const z = fnTip(a, s), n = A2FX.vn(z.gx * 0.06, z.gy * 0.12, 5); if (px && Math.hypot(z.gx - px.gx, z.gy - px.gy) < 1.6) continue; px = z; if (n < 0.34) continue; const w = 1 + Math.round(3 * (n - 0.3)), h = 4.8 * clamp(1.05 - (now - s) / 1.2, 0, 1) - (n < 0.45 ? 1.4 : 0), x = Math.round(z.gx + (hash2(Math.round(z.gx), 1, 3) - 0.5) * 3), y = Math.round(z.gy + (n - 0.5) * 8); if (hash2(x, y, 3) < die) continue; bzPx(q, x - 2, y - 1, 5, 1, T[3]); bzPx(q, x - 2, y, 5, w + 1, '#110a0a'); if (h > 0.9) bzPx(q, x - 1, y + w - 1, 3, 1, REDK_F[clamp(Math.round(h), 1, 5)]); } };
  // ---- Burn It All: up with them before they come down
  const cam0 = A.cineCam; A.cineCam = function (V, a, t, c) { const r = cam0.call(this, V, a, t, c), B = a.id === 'dkBurn' && a.blows[a.blows.length - 1]; if (!B || !B.def.riderLand || Settings.motion === 'reduced') return r; const s = t - B.L, k = smooth(clamp((s + 1.5) / 0.4, 0, 1)) * (1 - smooth(clamp((s + 0.62) / 0.42, 0, 1))), v = V.of(a.actor), o = r || c; if (k <= 0 || !v) return r; return { x: lerp(o.x, v.x + 4, k), y: lerp(o.y, v.y + (v.lift || 0) - 26, k), z: lerp(o.z, 1.32, k) }; };
  const on0 = View.on; View.on = function (e) { const r = on0.call(this, e); if (e.type === 'tmBreak' && this.F && this.F === (typeof App !== 'undefined' ? App.F : this.F)) Fx.kind('reDkHush', { x: 320, y: 200, t0: e.t, life: 0.75, floor: true }); return r; };

  // ================================================================ hers
  const M = ART.tamer, m0 = M.actFx, TDROP = new Set(['bzRend', 'bzSkirt', 'a2Blast', 'bzScatter', 'tmPop']), DANCE = [-0.75, 0.42, 1.25, -0.1, 1.5];
  M.actFx = function (V, a, t, due, dir) {
    const id = a.id, B = a.blows || [], av = V.of(a.actor); if (!av) return m0.apply(this, arguments); old(m0, this, arguments, V, k => TDROP.has(k) ? null : undefined); if (!B.length) return; const K = reDo(V, a, t, due, dir);
    if (id === 'tmLash' || id === 'tmFire' || id === 'tmDance') B.forEach((b0, i) => K.hit(i, (b, x, y, out, v) => { const X = v.u.x, Y = v.u.y, an = id === 'tmDance' ? DANCE[i] : id === 'tmFire' ? [0.35, -0.55, 1][i % 3] : i ? -0.42 : 0.3;
      Fx.kind('reTmSplit', { x: X + dir * 6, y: Y - 21, an: dir * an, len: id === 'tmDance' ? [40, 40, 44, 60, 66][i] : 58, w: i > 2 ? 6 : 4.6, t0: b.L, life: 0.24, seed: i * 5 + 1, hitBehind: v.u });
      if (id === 'tmLash') K.furrow('lg' + i, b.L + 0.03, [[b.L + 0.03, X - dir * 6, Y + (i ? 5 : 2), 0.8], [b.L + 0.07, X + dir * 16, Y + (i ? 3 : 4), 2], [b.L + 0.1, X + dir * 38, Y + (i ? 0 : 6), 0.7]], { life: 3 }), K.spray('ls' + i, b.L + 0.04, X + dir * 14, Y + 4, { w: 12, h: 18, lean: 24, n: 14 });
      if (id === 'tmFire' && !out) { for (const back of [true, false]) Fx.kind('reTmWrap', { tgt: v.u, dir, back, t0: b.L + 0.05, life: 0.5, seed: i * 3 + 2, ...(back ? { hitBehind: v.u } : {}) }); K.light(X, Y - 18, 44, b.L + 0.06, 0.3, 0.24, [255, 140, 60]); Fx.kind('reTmDrip', { x0: X + dir * 20, y0: Y + 4, x1: lerp(X, av.x, 0.62), y1: lerp(Y, av.y, 0.62) + 3, t0: b.L + 0.04, life: 3, seed: i + 4 }); }
      if (id === 'tmDance') { K.spray('ds' + i, b.L + 0.02, X + (i % 2 ? -dir : dir) * 9, Y + 3, { dir: i % 2 ? -dir : dir, w: 9, h: i > 2 ? 26 : 13, lean: 18, n: i > 2 ? 18 : 9 }); if (i === 4) K.furrow('dg', b.L + 0.02, [[b.L + 0.02, X - dir * 26, Y + 5, 1], [b.L + 0.05, X, Y + 5, 2.6], [b.L + 0.08, X + dir * 28, Y + 5, 1]], { life: 3 }); } }));
    if (id === 'tmGoad') K.hit(0, (b, x, y, out, v) => { if (out || b.sidestep || b.grade === 'clean' || b.grade === 'good') return; const X = v.u.x, Y = v.u.y; for (const [dx, dy] of [[-4, 2], [5, -1]]) K.furrow('gd' + dx, b.L + 0.16, [[b.L + 0.16, X + dx + dir * 9, Y + dy, 0.7], [b.L + 0.3, X + dx, Y + dy, 1.7], [b.L + 0.42, X + dx - dir * 8, Y + dy, 0.8]], { life: 3 }); K.spray('gs', b.L + 0.18, X - dir * 8, Y + 3, { dir: -dir, w: 10, h: 13, lean: 16, n: 12 }); });
  };
  Object.assign(TMK.ramps, { tmBone: ['#4a3d2e', '#94815f', '#d2bf96', '#fbf1d6'], tmLeath: ['#0d0807', '#2a1a14', '#50342a', '#8a6248'], tmScale: ['#0c0a0e', '#241d25', '#443741', '#87717a'] }); Object.assign(TMK.pal, { B: '#8c7a5c', N: '#cdbb94', M: '#fbf1d6' }); delete TMK.ch;
  for (const S of [ARRIVE.drake, ARRIVE.tamer, FALL.drake, FALL.tamer]) if (S && S.cues) S.cues = S.cues.map(([s, f]) => [s, (V, v, t) => { const h = Object.prototype.hasOwnProperty.call(Fx, 'dust'), d = Fx.dust; Fx.dust = reDkDust; try { return f(V, v, t); } finally { if (h) Fx.dust = d; else delete Fx.dust; } }]);
  if (ART.drakeGC) for (const k of ['draw', 'actFx', 'idle', 'state', 'hitFx', 'drawBack', 'drawOver', 'cineCam']) ART.drakeGC[k] = A[k]; if (ART.tamerGC) ART.tamerGC.actFx = M.actFx;
}
