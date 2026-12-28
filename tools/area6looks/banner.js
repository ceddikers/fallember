'use strict';
// THE BANNER (act 1, elite). A knight on a small black boat with a flag so big it's got its own weather. NO WIND: it covers the sky. Names start with bnr.
{
  const R = { ar: a5R(['#0e1424', '#2c3650', '#5c6882', '#98a4b6', '#d4dce4', '#ffffff']), arF: a5R(['#0a0e1a', '#1c243a', '#3a455e', '#64708a', '#98a4b4']), sc: a5R(['#05060c', '#0e101c', '#1c2032', '#32384e', '#5c6484']), bk: a5R(['#04050b', '#0c0e1a', '#1a1e30', '#303850', '#5c688c']), pl: a5R(['#1c0410', '#54081c', '#98142c', '#d8344c', '#ff8c94']), gd: a5R(['#3c2410', '#8c5c20', '#d8a040', '#ffe494', '#fffce8']), po: a5R(['#04050b', '#10121e', '#242a40', '#54608c', '#b0bce0']) };
  const plate = (a, b, r0, r1, Q = R.ar, amb = 0.14) => a5Mass([['c', a, b, r0, r1]], Q, { grain: 0, soft: 0, amb });
  const PO = { x: 34, y: -62 }, PA = -58; // where the pole goes through her hands, and how it leans
  const paint = () => {
    const G = a5eRig({ hx: -9, hy: -44, cx: -21, cy: -64, cl: -24, ff: 24, fb: -30, tip: 18, rx: 12, ry: -60, lx: 23, ly: -78, er: 1, el: 1 }, { sw: 8.6, sy: -10, ua: 18.4, fa: 18, th: 25, ca: 25, hw: 3, nk: -14, hd: -8 }), { C, h, hd } = G, H = (x, y) => ({ x: hd.x + x, y: hd.y + y }), pole = castAt(clbMix(G.hR, G.hL, 0.5), Math.atan2(G.hL.y - G.hR.y, G.hL.x - G.hR.x) / D2R);
    // the plume, blood red, blown straight back
    a5Mass([['p', a5Sp([H(-3, -14), H(-12, -19), H(-28, -17), [...Object.values(H(-50, -9)), 1], H(-30, -8), [...Object.values(H(-42, 0)), 1], H(-20, -5), H(-7, -8)], 6), 4, 0.7]], R.pl, { dir: 0.1, len: 12, wid: 1.05, grain: 0.42, amb: 0.14 });
    // a black half-cape
    a5Mass([['p', a5Sp([C(-4, -12), C(-13, -8), h(-22, -10), h(-36, -2), [-66, -30, 1], [-54, -23, 1], [-56, -14, 1], h(-26, 14), h(-14, 8), C(-7, 6)], 6), 6, 0.7]], R.bk, { dir: 2.3, len: 13, wid: 1.6, grain: 0.24, amb: 0.08, folds: [{ p: [C(-8, -6), h(-20, 0), [-56, -24]], w: 3.4, d: 0.34 }] });
    // the far arm and leg
    plate(G.sL, clbMix(G.sL, G.eL, 0.9), 3.4, 2.8, R.arF, 0.06); plate(clbMix(G.eL, G.hL, 0.1), G.hL, 3.2, 2.4, R.arF, 0.08);
    const leg = (s, k, a, far) => { const Q = far ? R.arF : R.ar, H0 = h(s, 0); prPart(); prCap(H0, k, 3.6, 3, R.bk); prPart(); prCap(k, a, 3, 2.2, R.bk); plate(clbMix(H0, k, 0.16), clbMix(H0, k, 0.8), 4.8, 3.9, Q, far ? 0.04 : 0.12); plate(clbMix(k, a, 0.16), clbMix(k, a, 0.94), 3.7, 2.6, Q, far ? 0.06 : 0.16); plate(k, clbOff(k, 1.4, -0.6), 3.2, 2.4, Q, far ? 0.1 : 0.24); const f = clbFrame(a, s > 0 ? -6 : 14); a5Mass([['p', a5Sp([f(-3.4, -3), f(1.4, -3.4), f(6, 0.4), [f(12, 3.8).x, f(12, 3.8).y, 1], f(2, 4.2), f(-4, 4)], 4), 3, 0.8]], Q, { grain: 0, soft: 0, amb: far ? 0.06 : 0.16 }); };
    leg(3, G.kF, G.aF, true); leg(-3, G.kB, G.aB, false);
    // the body: narrow at the waist, plates over black
    prPart(); prCap(h(0, -2), C(0, -4), 5, 6, R.bk); a5Mass([['p', a5Sp([C(-1, -13.4), C(-8.8, -9), C(-8.4, -1), C(-4.4, 6), C(4, 6), C(9.4, -1), C(9, -9), C(4, -13)], 6), 7, 0.95]], R.ar, { grain: 0, amb: 0.12, folds: [{ p: [C(3, -13), C(4.4, -3), C(1, 6)], w: 2.4, d: 0.36 }, { p: [C(-8, 0), C(0, 1.6), C(9, 0)], w: 1.8, d: 0.26 }] });
    // what she wears over it: black, split up the front, gold along the hem
    a5Mass([['p', a5Sp([h(8, -7), h(10, 4), [...Object.values(h(17, 24)), 1], [...Object.values(h(9, 27)), 1], h(3, 10), h(0, 14), [...Object.values(h(-9, 31)), 1], [...Object.values(h(-24, 27)), 1], [...Object.values(h(-30, 20)), 1], h(-17, 6), h(-9, -7)], 6), 5, 0.8]], R.sc, { dir: 1.8, len: 12, wid: 1.7, grain: 0.2, amb: 0.1, folds: [{ p: [h(-4, -4), h(-9, 12), h(-20, 27)], w: 3, d: 0.36 }, { p: [h(2, -4), h(1, 8), h(-6, 26)], w: 2.6, d: 0.3 }, { p: [h(6, -4), h(9, 10), h(13, 24)], w: 2.4, d: 0.28 }] }); a5Ln([h(17, 23), h(9, 26)], R.gd.t[3], false); a5Ln([h(-9, 30), h(-24, 26), h(-30, 19)], R.gd.t[2], false);
    prPart(); prCap(h(-8, -6), h(8, -6), 1.7, 1.7, R.bk); prPart(); prCap(h(3, -6), h(5, -6), 1.8, 1.8, R.gd);
    // the pole
    prPart(); prNoRim(); prCap(pole(-46), pole(66), 1.7, 1.5, R.po); for (const k of [-46, -20, 24, 60]) { prPart(); prNoRim(); prCap(pole(k, -1.6), pole(k, 1.6), 1.6, 1.6, R.gd); }
    a5Palm(G.hL, PA, R.bk, 0.9); a5Grip(G.hL, PA, R.bk, 0.9);
    // the helmet: up to a point behind, out to a point in front, and one slit with something bright in it
    a5Mass([['p', a5Sp([H(-7, 4), H(5, 7), C(7, -9), C(-9, -9)], 5), 4, 0.9]], R.arF, { grain: 0.5, len: 2, wid: 1.4, soft: 0, amb: 0.1 }); a5Mass([['p', a5Sp([[...Object.values(H(-4.6, -15)), 1], H(-9.4, -6), H(-9.6, 3), H(-6, 8.6), H(1, 9), H(5.4, 2), H(5, -6), H(0, -11.4)], 6), 7, 1]], R.ar, { grain: 0, amb: 0.12, folds: [{ p: [H(-4, -14), H(-2.4, -6), H(-3, 7)], w: 2.2, d: 0.2 }] }); a5Mass([['p', a5Sp([H(0, -7), H(6.6, -5), [...Object.values(H(16.6, 3.6)), 1], H(8, 7.6), H(0, 9)], 6), 5, 1]], R.ar, { grain: 0, amb: 0.18, folds: [{ p: [H(1, 0), H(8, 1), H(16, 3.4)], w: 2.2, d: 0.3 }] });
    prPart(); prNoRim(); prPoly([H(0.6, -4.8), H(9.4, -2.4), H(9.4, -0.8), H(0.6, -2.8)], a5R(['#020306', '#04050c', '#0a0c16']), 0); prLine(H(4, -3.4), H(7.4, -2.6), PK('#ffdc84')); for (const [x, y] of [[5, 3.4], [7.4, 4], [9.8, 4.4], [6, 5.8], [8.4, 6]]) a5Dot(H(x, y).x, H(x, y).y, R.bk.t[0]); a5Ln([H(-9, -4), H(-2, -5.6), H(1, -7)], R.gd.t[2]);
    plate(clbOff(G.sL, 1, 0), clbOff(G.sL, 3, 2), 4, 3.4, R.arF, 0.14);
    // the near arm
    prPart(); prCap(G.sR, G.eR, 2.8, 2.6, R.bk); plate(clbMix(G.sR, G.eR, 0.3), clbMix(G.sR, G.eR, 0.92), 3.5, 3); plate(clbMix(G.eR, G.hR, 0.08), clbMix(G.eR, G.hR, 0.92), 3.5, 2.6, R.ar, 0.18); plate(clbOff(G.sR, 0, 2), clbOff(G.sR, 2, 6), 3.6, 3, R.ar, 0.14); a5Mass([['p', a5Sp([clbOff(G.sR, -6, 1), clbOff(G.sR, -3, -5), clbOff(G.sR, 3, -4.4), clbOff(G.sR, 5, 1), [G.sR.x - 1, G.sR.y + 4.6, 1]], 5), 4, 1]], R.ar, { grain: 0, soft: 0, amb: 0.2 }); a5Palm(G.hR, PA, R.bk, 0.95); a5Grip(G.hR, PA, R.bk, 0.95); G.tip = pole(64); bnrTip = pole(64); bnrLow = pole(28);
  };
  let bnrTip, bnrLow; const fig = () => a6Fig([-76, -130, 66, 10], paint, { act: 1, lit: { dim: 0.12, wash: 0.1 } });
  A6.banner = { act: 1, tier: 'elite', name: 'The Banner', fig, finish: { bloom: 0.8, vig: 0.3 }, draw(S) {
    const g = S.g, X = 306, Y = 184, f = fig(), T0 = { x: X - bnrTip.x, y: Y + bnrTip.y }, T1 = { x: X - bnrLow.x, y: Y + bnrLow.y };
    a6Sea(g, { light: 1.25, rough: 1, boats: 50, sx: 368 });
    // her boat
    a6Poly(g, a5Sp([[246, 166, 1], [262, 178], [300, 183], [350, 182], [386, 170, 1], [380, 188], [360, 200], [290, 201], [262, 190]], 6).map(q => [q.x, q.y]), (x, y, u, v) => ['#04050c', '#0a0b16', '#151524', '#2a2438'][clamp(Math.floor(2.6 - 2.8 * v + 1.4 * (flbNoise(x / 12, y / 1.6, 5) - 0.5) + (v < 0.14 ? 1 : 0)), 0, 3)]); for (let x = 262; x < 384; x++) { const y = x < 300 ? 178 + (x - 262) * 0.13 : x < 350 ? 183 - (x - 300) * 0.02 : 182 - Math.pow((x - 350) / 34, 1.6) * 11; a6Px(g, x, y - 1, x > 330 ? '#e0985c' : '#6c5468'); } a6Bits(g, 70, (i, h) => ({ x: 250 + 138 * h(1), y: 198 + 7 * h(2), c: h(3) > 0.6 ? '#e0b088' : h(3) > 0.3 ? '#5c6ca0' : '#0c1430', w: 3 + 12 * h(4) }), 5);
    a6Deck(g, { x: 150, y: 182, lamp: 0 });
    // the flag. It starts at the pole, and it's all of the sky by the time it gets to you. t: 0 along its top edge, 1 along its bottom
    const L0 = T0.x + 2, yt = x => T0.y - Math.pow((L0 - x) / 74, 1.2) * 74, ys = x => { const d = L0 - x; return T1.y + 4 + d * 0.3 + 15 * Math.sin(d / 30) * Math.min(1, d / 50) + 7 * Math.sin(d / 11 + 1) * Math.min(1, d / 90); }, yb = x => { const k = Math.min(1, (L0 - x) / 120); return ys(x) + 9 * (flbNoise(x / 9, 4, 11) - 0.5) * k + (hash2(x >> 2, 3, 11) > 0.84 ? -15 * hash2(x >> 2, 5, 11) * k : 0) + (hash2(x >> 1, 6, 11) > 0.8 ? 7 * hash2(x >> 1, 7, 11) * k : 0); };
    const hgt = (t, d) => { const w = d / 52, wp = 0.42 * flbNoise(d / 46, t * 3, 12) + 0.16 * flbNoise(d / 17, t * 7, 13); return Math.sin(TAU * (t * 2.6 + wp * 1.5 + w * 0.22)) * 0.62 + Math.sin(TAU * (t * 5.3 - w * 0.31 + wp * 2.2)) * 0.34 + Math.sin(TAU * (t * 9.7 + w * 0.55 + wp * 3)) * 0.14; };
    const TN = a6R(['#010207', '#04050e', '#090b18', '#111527', '#1e243e', '#38406a', '#6c6c98', '#d89464', '#ffd898', '#fffce8']), im = a6Img((x, y) => {
      const d = L0 - x; if (d < 0) return 0; const a = yt(x), b = yb(x); if (y < a || y > b) return 0; const a1 = Math.max(a, -60), t = (y - a1) / (ys(x) - a1), e = 0.012, z0 = hgt(t, d), sl = (hgt(t + e, d) - hgt(t - e, d)) / (2 * e) * 0.03, sx = (hgt(t, d + 2) - hgt(t, d - 2)) * 0.5, near = Math.exp(-d / 135); if (b - y < 5 && flbNoise(x / 4, y / 3, 14) > 0.62) return 0; if (d > 60 && flbNoise(x / 10, y / 7, 15) > 0.875 && b - y < 46) return 0;
      let v = 2.3 + 1.5 * z0 + 2.2 * sl - 3.4 * sx + (hash2(x + y >> 1, x - y >> 2, 16) - 0.5) * 0.8; const rim = sl * 1.2 - sx * 3.4 + z0 * 0.4; v += near * 3.8 * Math.max(0, rim) + 1.2 * near; if (b - y < 2.2) v += 1.2 + 4 * near; else if (b - y < 7) v += 0.8 + 1.4 * near;
      // one long stroke of white down the whole of it, torn by the folds
      const c = 0.34 + 0.13 * Math.sin(d / 60 + 0.6) + 0.03 * z0, wd = 0.17 * Math.min(1, d / 70) * (0.7 + 0.5 * Math.sin(clamp((d - 26) / 250, 0, 1) * Math.PI)), q = Math.abs(t - c) / wd; if (d > 30 && q < 1 && flbNoise(d / 26, t * 34, 17) > 0.2 + 0.62 * Math.pow(q, 2) + 0.24 * clamp((d - 170) / 110, 0, 1)) return a6Pick(a6R(['#1c2238', '#3c4460', '#6c7490', '#a0a6b8', '#ccd0d8', '#fff0d8']), 1.7 + 1.5 * z0 + 1.6 * sl - 2.2 * sx + 1.3 * near, x, y); return a6Pick(TN, v, x, y);
    });
    // everything under it goes dark
    { g.fillStyle = '#03050f'; for (let x = 0; x < L0; x++) { const k = clamp((L0 - x - 6) / 170, 0, 1); for (let n = 0; n < 5; n++) { g.globalAlpha = 0.2 * k; const y = Math.round(yb(x) - 5); g.fillRect(x, y, 1, 26 + n * 34); } } g.globalAlpha = 1; } g.drawImage(im, 0, 0);
    // threads and rags coming off it
    a6Bits(g, 150, (i, h) => { const x = 250 * h(1), y = yb(x) + 26 * Math.pow(h(2), 1.8) - 2; return { x, y, c: h(3) > 0.75 ? '#5c6490' : '#05060f', w: 1 + 5 * h(4), h: 1 + (h(5) > 0.7 ? 1 : 0) }; }, 19);
    a6Mirror(g, f, X, Y + 16, { a: 0.24, len: 0.3 }); a6Put(g, f, X, Y); a6Glow(g, T0.x, T0.y, 16, '#ffd890', 0.35);
    a6Put(g, a6Rim(a6Hero('heroGC', 'guard'), '#ffcc98', 1, 0, { w: 2, dim: 0.42 }), 72, 212, { right: true });
  } };
}
