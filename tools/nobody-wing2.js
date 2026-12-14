'use strict';
// THE SECRET BOSS's wing, round six (plan 51). The user: "a little bit more design like look up angeal from ff crisis core's wing or stuff like that".
// What was taken from looking (the feeling, not the design): a high arch, feathers in clear layers from fluff to long blades, tips that stand apart, a stray or two at the
// wrist, a second small wing under the first on the same side. Needs nobody-wing.js first (tones, blades, the pose in the air).
//  nvA · BIG AND SMALL, white.   nvB · a big BLACK one and a small WHITE one.   nvC · THE CURL: it comes over and down, round past his boots.   nvD · HELD UP high.
const nvAt = (T, u) => { let i = 0; while (i < T.length - 2 && u > T[i + 1][0]) i++; const k = smooth(clamp((u - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1)); return lerp(T[i][1], T[i + 1][1], k); };
// a broad feather: full tones, one dark edge where the next one lies over it, its end cut to a blunt point. sd how much of its root is in the shade of the row above
function nvFeather(q, d, l, w, b, t, o = {}) {
  if (l < 1.5) return; const n = Math.ceil(l * 1.7), hue = o.sh; let x = q.x, y = q.y; prPart(); prNoRim();
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = (d + b * u) * D2R, c0 = o.cut || 0.62, h = w * Math.min(1, 0.6 + u * 2) * (u > c0 ? Math.pow(Math.max(0, 1 - Math.pow((u - c0) / (1 - c0), 1.7)), 0.8) : 1);
    for (let k = -h; k <= h; k += 0.4) {
      const j = nrOff(x - Math.sin(a) * k, y + Math.cos(a) * k); if (j < 0 || j >= PR.col.length) continue; const v = k / Math.max(0.5, h);
      const sd = o.sd || 0, sh = u < sd ? (u > sd - 0.1 ? 1 : 2) : 0; let c = sh === 2 ? t[0] : sh ? t[1] : t[2]; if (!sh) { if (v > 0.5) c = t[0]; else if (v > 0.2) c = t[1]; else if (v < -0.4) c = t[3]; if (o.shaft && Math.abs(v + 0.1) < 0.15 && u < 0.8) c = t[1]; }
      if (hue !== undefined && v < -0.35 && u > 0.5) c = NR_HUE[Math.floor(hue % 6)][u > 0.72 ? 2 : 1]; PR.col[j] = c; PR.id[j] = PR.cur;
    }
    x += Math.cos(a) * l / n; y += Math.sin(a) * l / n;
  }
}
// W: arm (points from the shoulder), dir and len along it, n how many long ones, w how broad; z its size. Rows, back to front: long, middle, small, fluff
function nvWing(S, W, t, o = {}) {
  const z = o.z || 1, A = W.arm.map(([a, b]) => ({ x: S.x + a * z, y: S.y + b * z })), at = u => snPt(A, u), w = (W.w || 3) * Math.sqrt(z), tt = o.mix;
  const N = W.n || 11, put = (n, u0, u1, L, wd, sd, da, big, seed) => { for (let i = n - 1; i >= 0; i--) { const u = lerp(u0, u1, i / (n - 1)), r = hash2(i, seed, 7) - 0.5; nvFeather(at(u), nvAt(W.dir, u) + da + r * (big ? 2 : 5), nvAt(W.len, u) * z * L * (1 + r * 0.1), wd, W.bend || 0, t, { sd, shaft: big && wd > 2, sh: o.sh && big && u > 0.3 ? u * 3.4 + 2.6 : undefined }); } };
  put(N, 0.1, 1, 1, w, 0.62, 0, true, 1); put(N, 0.07, 0.95, 0.52, w * 0.9, 0.62, 4, false, 2); put(N + 2, 0.05, 0.94, 0.29, w * 0.72, 0.55, 8, false, 3); put(N + 3, 0.02, 0.93, 0.15, w * 0.6, 0, 12, false, 4);
  // two or three that will not lie flat, at the wrist
  if (z > 0.7) for (const [u, d, l] of W.stray || []) nvFeather(at(u), d, l, 1.5, 16, t, {});
  prPart(); prNoRim(); let a = at(0); for (let i = 1; i <= 40; i++) { const b = at(i / 40 * 0.97), r = 1.5 * z * (1 - i / 48); prCap(a, b, r, r, { d: t[1], m: t[2], l: t[2], h: t[3], sep: t[1] }); a = b; } a = saiOff(at(0.04), 0, -1.4 * z); for (let i = 2; i <= 38; i++) { const b = saiOff(at(i / 40), 0, -1.4 * z * (1 - i / 52)); prLine(a, b, t[3], true); a = b; }
}
const NV = {
  big: { arm: [[0, 0], [-7, -16], [-18, -29], [-32, -31], [-43, -22]], dir: [[0, 94], [0.4, 106], [0.68, 124], [1, 172]], len: [[0, 17], [0.4, 27], [0.68, 41], [0.86, 45], [1, 37]], bend: 6, stray: [[0.5, 214, 13], [0.62, 200, 12]], n: 12, w: 3 },
  small: { arm: [[0, 0], [-6, -5], [-13, -6], [-19, -1]], dir: [[0, 80], [0.5, 100], [1, 150]], len: [[0, 12], [0.5, 19], [0.8, 25], [1, 22]], bend: 6, n: 8, w: 2.4 },
  curl: { arm: [[0, 0], [-8, -20], [-24, -34], [-44, -32], [-56, -15]], dir: [[0, 94], [0.4, 100], [0.72, 108], [1, 134]], len: [[0, 16], [0.4, 28], [0.72, 46], [0.9, 54], [1, 48]], bend: -34, stray: [[0.52, 214, 14], [0.64, 200, 12]], n: 13, w: 3.2 },
  high: { arm: [[0, 0], [-9, -12], [-13, -28], [-18, -42], [-27, -50]], dir: [[0, 108], [0.4, 140], [0.72, 170], [1, 226]], len: [[0, 17], [0.4, 28], [0.72, 39], [0.88, 41], [1, 35]], bend: 8, stray: [[0.55, 268, 12], [0.66, 258, 11]], n: 13, w: 3 },
};
const nvLoose = (t, L) => { for (const [x, y, d, l] of L) nvFeather({ x, y }, d, l * 1.5, 1.5, 46, t, { cut: 0.4 }); };
const nvS = G => ({ x: G.sR.x + 2.4, y: G.sR.y + 1.6 }), nvLow = G => ({ x: G.sR.x + 1.4, y: G.sR.y + 7 });

nrLook('nvA', 'Big and small', NW_AIR, G => { nwUnder(() => { nwUnder(() => nvWing(nvLow(G), NV.small, NW_T.white)); const C = 0; nvWing(nvS(G), NV.big, NW_T.white); nvWing(nvLow(G), NV.small, NW_T.white); nvLoose(NW_T.white, [[-58, -20, 160, 8], [-34, -8, 30, 7]]); }); nwBlades([[0, 23, -68, 88], [1, 38, -60, 84], [2, 54, -52, 80]]); });
nrLook('nvB', 'Black over white', NW_AIR, G => { nwUnder(() => { nvWing(nvS(G), NV.big, NW_T.black, { sh: 1 }); nvWing(nvLow(G), NV.small, NW_T.white); nvLoose(NW_T.black, [[-60, -16, 160, 8]]); nvLoose(NW_T.white, [[-36, -6, 24, 7]]); }); nwBlades([[0, 23, -68, 88], [1, 38, -60, 84], [2, 54, -52, 80]]); });
nrLook('nvC', 'The curl', { ...NW_AIR, air: 18 }, G => { nwUnder(() => nvWing(nvS(G), NV.curl, NW_T.black, { sh: 1 })); nwBlades([[2, 14, -84, 4], [0, 22, -50, 0], [1, 14, -19, -4]]); });
nrLook('nvD', 'Held up', NW_AIR, G => { nwUnder(() => { nvWing(nvS(G), NV.high, NW_T.white); nvWing(nvLow(G), NV.small, NW_T.white); nvLoose(NW_T.white, [[-52, -22, 150, 8], [-26, -4, 20, 7]]); }); nwBlades([[0, 23, -68, 88], [1, 38, -60, 84], [2, 54, -52, 80]]); });
