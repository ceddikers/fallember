'use strict';
// THE PENDULUM (act 1). One of the Minutes, three meters of it, hanging from nothing by one hand, with a round black blade where its feet are. Each swing takes a half circle out of the sea and the sky, and it stays open a while. Names start with pnd.
{
  const A = 40, LB = 150, RB = 28, OUT = LB + RB, F = clbFrame({ x: 0, y: 0 }, A), BLK = a5R(['#010205', '#05070f', '#0b0f1e', '#161c32', '#2c3654', '#54648c']), EDGE = ['#1c2440', '#4c5c88', '#98acd0', '#e4f0ff', '#ffffff'].map(PK), SASH = a5R(['#04040a', '#0c0a16', '#1a1428', '#302440', '#584868']);
  const paint = () => {
    const f = F, H = f(0, 76), S = f(1, 44), u = castAt(H, Math.atan2(S.y - H.y, S.x - H.x) / D2R), t = Math.hypot(S.x - H.x, S.y - H.y), sw = 9.4, w = 1;
    // a strip of black cloth off its hips, blown straight back the way it came
    a5Mass([['p', a5Sp([f(-2, 74), f(14, 76), f(34, 68), f(58, 70), [f(80, 60).x, f(80, 60).y, 1], [f(72, 72).x, f(72, 72).y, 1], f(52, 82), f(30, 80), f(10, 86), f(-2, 84)], 6), 5, 0.7]], SASH, { dir: (A - 6) * D2R, len: 13, wid: 1.4, grain: 0.32, amb: 0.08, folds: [{ p: [f(2, 78), f(30, 74), f(70, 64)], w: 3, d: 0.3 }] });
    // the arm it hangs by, on the far side; the one it doesn't, thrown out behind it
    mntArm(f(4, 47), f(2.4, 24), f(0, 2), 1, true); mntGrip(f(0, 1.4), A + 4, 1.06);
    // the blade: a black round of iron, thin and bright where it's sharp, and where it's going
    { const c = f(0, LB), R0 = RB; prPart(); prNoRim(); prEll(c, R0, R0, BLK); for (let y = -R0; y <= R0; y++) for (let x = -R0; x <= R0; x++) { const r = Math.hypot(x, y); if (r > R0 - 0.2) continue; const a = Math.atan2(y, x), lead = Math.max(0, Math.cos(a - (180 + A) * D2R)), low = Math.max(0, Math.cos(a - (90 + A) * D2R)), n = hash2(Math.floor(a * 26), Math.floor(r / 2), 5); let k; if (r > R0 - 5) { k = (r - (R0 - 5)) / 5 * (1.2 + 3.4 * Math.max(lead, low * 0.8)) + (n - 0.5) * 1.1; if (r > R0 - 1.6) k += 1.6 * Math.max(lead, low); prDot({ x: c.x + x, y: c.y + y }, EDGE[clamp(Math.floor(k), 0, 4)]); } else { const s = 0.5 + 0.5 * Math.cos(a * 1 - 1.9) - r / R0 * 0.3 + (hash2(Math.floor(r * 0.8), Math.floor(a * 9), 8) - 0.5) * 0.5; prDot({ x: c.x + x, y: c.y + y }, BLK.t[clamp(Math.floor(1 + 2.4 * s), 0, 4)]); if (Math.abs(r - 17) < 0.7 && hash2(Math.floor(a * 8), 1, 2) > 0.3 || (r > 14 && r < 20 && Math.abs(((a / TAU * 12 + 12.5) % 1) - 0.5) < 0.05)) prDot({ x: c.x + x, y: c.y + y }, MNT.gd.t[r < 17 ? 2 : 3]); } } prPart(); prEll(c, 5, 5, MNT.gd); prPart(); prEll(c, 2.4, 2.4, MNT.bk); for (const s of [-1, 1]) { prPart(); prNoRim(); prCap(f(s * 4, LB - RB - 9), f(s * 3, LB - RB + 3), 1.2, 1.4, MNT.gd); } prPart(); prNoRim(); prCap(f(-4, LB - RB - 9), f(4, LB - RB - 9), 1.4, 1.4, MNT.gd); }
    // legs, together, and its feet hooked in the ring
    for (const [s, far] of [[1, 1], [-1, 0]]) { const R = far ? MNT.plF : MNT.pl, h = f(s * 3.2, 78), k = f(s * 2.8 - 2.4, 97), a = f(s * 2.4, 114); mntBall(h, 2.5); mntBone(h, k, 4, 2.6, R, far ? 0.08 : 0.16); mntBall(k, 2.2); mntBone(k, a, 3.4, 1.6, R, far ? 0.1 : 0.2); prPart(); prPoly([f(s * 2.4 - 1.8, 112), f(s * 2.4 + 1.8, 112), f(s * 2 + 0.4, 121), f(s * 2 - 3, 123)], R, 0.5); }
    // the body
    prPart(); prCap(u(1), u(t * 0.5), 2.2, 2.4, MNT.bk); prPart(); prCap(S, f(-3, 38), 2, 1.8, MNT.bk);
    a5Mass([['p', a5Sp([u(t + 0.6, -sw + 1), u(t - 5, -sw * 1.02), u(t * 0.6, -sw * 0.78), u(t * 0.3, -sw * 0.46), u(t * 0.3, sw * 0.5), u(t * 0.6, sw * 0.96), u(t - 6, sw * 1.12), u(t + 0.4, sw * 0.6)], 5), 6, 0.9]], MNT.pl, { grain: 0, amb: 0.14, folds: [{ p: [u(t - 1, 0.6), u(t * 0.6, 1.6), u(t * 0.32, 0.6)], w: 2, d: 0.34 }] }); a5Ln([u(t * 0.62, -sw * 0.8), u(t * 0.52, 1), u(t * 0.62, sw * 0.9)], MNT.pl.t[1]); a5Mass([['c', u(1.5, -3.4), u(1.5, 3.4), 3.6, 3.4], ['c', u(-2, 0), u(1, 0), 3, 4]], MNT.pl, { grain: 0, soft: 0, amb: 0.14 });
    // the face, turned down at you
    mntFace(f(-8, 34), A - 16, 12.4, { sx: -1 });
    { const s = f(-6, 49), e = f(15, 57), h = f(31, 44); mntBall(s, 3); mntArm(s, e, h, 1, false); a5Mass([['c', clbOff(s, -0.6, -0.6), clbOff(s, 0.4, 0.6), 4, 3.8]], MNT.pl, { grain: 0, soft: 0, amb: 0.2 }); for (const [d, l] of [[-34, 8], [-14, 10], [4, 10], [22, 8]]) { const q = castAt(h, Math.atan2(h.y - e.y, h.x - e.x) / D2R + d); prPart(); prCap(q(1), q(l), 1.1, 0.7, MNT.bk); } mntBall(h, 2.2); }
  };
  const fig = () => a6Fig([-130, -14, 88, 152], paint, { act: 1, lit: { front: true, dim: 0.1, wash: 0.1 } });
  A6.pendulum = { act: 1, tier: 'common', name: 'The Pendulum', fig, finish: { bloom: 0.8 }, draw(S) {
    const g = S.g, PX = 262, PY = 16, bx = PX - LB * Math.sin(A * D2R), by = PY + LB * Math.cos(A * D2R);
    a6Sea(g, { light: 1, rough: 0.7, boats: 40 }); a6Ship(g, 346, 163, 0.92, { rim: '#ffb070', sail: ['#0c0c20', '#181830', '#2c2440', '#54344c'], hull: ['#06060f', '#0c0c1c', '#16142a', '#2a2038'] }); a6Deck(g, { x: 236, y: 170 });
    // what it's cut: from up on the right, down through both boats, round to here. Thin where it's shutting again
    const ang = (x, y) => Math.atan2(x - PX, y - PY) / D2R, W = k => 1.5 + 45 * Math.pow(k, 1.2), im = a6Img((x, y) => {
      const r = Math.hypot(x - PX, y - PY), a = ang(x, y), k = (82 - a) / (82 + A); if (k < 0 || k > 1) return 0; const w = W(k), n = (flbNoise(a * 0.9, 3, 61) - 0.5) * 2.4 * (0.3 + k), o = OUT + n * 0.5, i0 = OUT - w + n; if (r > o || r < i0) return 0; const d1 = o - r, d2 = r - i0, hot = 0.25 + 0.75 * Math.pow(k, 1.6);
      if (d1 < 0.6 + 1.7 * hot) return PK(d1 < 1.1 ? (hot > 0.55 ? '#ffffff' : '#c8d4f0') : hot > 0.5 ? '#ffdc98' : '#6c7cb0'); if (d2 < 0.5 + 0.9 * hot) return PK(hot > 0.6 ? '#ffe8b8' : '#8c98c8');
      if (y > 90) { const L = 5 + 40 * hash2(x >> 1, 3, 62) * (0.4 + 0.6 * k), c = hash2(x, 4, 62); if (c > 0.28 && d2 < L) return a6Pick(a6R(['#040818', '#0c1c40', '#1c3c6c', '#4870a0', '#a0c4dc', '#f0f8ff']), 4.4 - 4.2 * d2 / L + 1.3 * (hash2(x, y >> 2, 63) - 0.5), x, y); if (d1 < 7 * hash2(x >> 1, 9, 62) + 2) return a6Pick(a6R(['#050a1c', '#10244a', '#2c5080', '#80a4c8']), 2.8 - d1 * 0.3, x, y); }
      return PK(hash2(x >> 2, y >> 3, 64) > 0.985 ? '#141c3c' : d2 > w * 0.5 ? '#01020a' : '#03050f');
    }); g.drawImage(im, 0, 0);
    // the blade's own streak, close behind it
    { const T = ['#0c1228', '#34406c', '#8c9cc8', '#e8f0ff', '#ffffff'], arc = (r, a0, a1, w) => { const L = []; for (let i = 0; i <= 26; i++) { const a = lerp(a0, a1, i / 26) * D2R; L.push([PX - r * Math.sin(a), PY + r * Math.cos(a), w * Math.pow(i / 26, 1.2)]); } return L; }; hrBlade(g, arc(OUT + 1, -48, A - 2, 15), T, 0.12, 3, { side: -1, bits: 26 }); for (const [r, w, s] of [[OUT - 14, 2.6, 5], [OUT - 27, 2, 6], [OUT - 38, 1.8, 7]]) hrStroke(g, arc(r, -14 + s * 2, A - 12, w), T, 0.25, s); }
    // boards, splinters and sea, thrown the way it went
    a6Bits(g, 230, (i, h) => { const a = (-30 + 78 * Math.pow(h(1), 0.7)) * D2R, r = OUT + 1 + 34 * Math.pow(h(2), 2.2) * (0.4 + h(1)), wood = h(3) > 0.62 && a > 0.1, x = PX - r * Math.sin(a), y = PY + r * Math.cos(a); return { x, y, c: wood ? (h(4) > 0.5 ? '#8c6844' : '#3c2c2c') : h(4) > 0.7 ? '#ffffff' : h(4) > 0.3 ? '#a4c0e0' : '#4c6ca0', w: wood ? 2 + 7 * h(5) : 1 + 2 * h(5), h: wood ? 1 + 2 * h(6) : 1 }; }, 21);
    { const L = []; for (let i = 0; i < 9; i++) { const a = lerp(26, -34, i / 8), r = OUT; L.push([PX - r * Math.sin(a * D2R), 0, 0, 0]); } for (const [x, w, h, l] of [[196, 14, 26, -9], [214, 12, 18, -5], [240, 16, 15, -4], [276, 18, 12, 0], [312, 16, 9, 3]]) hrSpray(g, [[x, w, h, l, 0.35]], PY + Math.sqrt(OUT * OUT - Math.pow(x - PX, 2)) + 2, ['#1c3460', '#3c6494', '#80a8cc', '#d0e4f4', '#ffffff'], { seed: x }); }
    // where it's holding on
    a6Glow(g, PX, PY, 26, '#ffd890', 0.5); for (const [a, l] of [[-64, 15], [24, 11], [118, 13], [190, 17], [-20, 7]]) { const u = castAt({ x: PX, y: PY }, a); let p = u(1.5); for (let i = 1; i < 5; i++) { const q = u(l * i / 4, (hash2(a + 90, i, 6) - 0.5) * 5); a6Ln(g, p.x, p.y, q.x, q.y, i < 3 ? '#fff4d0' : '#c08c58'); p = q; } }
    a6Put(g, fig(), PX, PY, { right: true }); a6Glow(g, bx - 18, by + 14, 34, '#ffe8c0', 0.36);
    a6Put(g, a6Rim(a6Hero('heroGC', 'guard'), '#fff0d0', 1, -0.6, { w: 3, dim: 0.3 }), 66, 208, { right: true });
  } };
}
