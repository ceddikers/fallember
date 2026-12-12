'use strict';
// THE SAWYERS (docs/plan/46-twelve-common-enemies.md, 3.3): two sisters and one pit saw, one enemy with two ends. A first
// look, not loaded by the game: tools/mistpine.html. Needs roadboss-kit.js and mistpine-concept.js (mpAt) first.
const SY_R = {
  shirt: ['#151a24', '#28303f', '#424d60', '#6c7a8e'], shirtF: ['#0e1219', '#1b212d', '#2e3645', '#4a5668'], wool: ['#140f12', '#281f24', '#42343a', '#6a555a'], woolF: ['#0d0a0c', '#1a1418', '#2c2227', '#463840'],
  skin: ['#5a3022', '#a0664a', '#d09670', '#f2c69c'], skinF: ['#42231a', '#784936', '#a87254', '#d09a74'], red: ['#4c0a0c', '#9c1a18', '#d8382a', '#ff7a58'], hair: ['#1a0c08', '#6e3618', '#a85a26', '#dc8c44'],
  steel: ['#1c242c', '#4d5d6a', '#8fa3ae', '#eaf6f8'], wood: ['#24160e', '#553722', '#8c6440', '#c89c68'], boot: ['#0c0908', '#1e1612', '#382a20', '#5e4836'], chip: ['#8a6430', '#c89c54', '#ecca88', '#fff0c4'],
};
const SY_PAL = { 1: '#1a0c08', 2: '#3c1c10', 3: '#6e3618', 4: '#a85a26', 5: '#dc8c44', a: '#5a3022', s: '#a0664a', S: '#d09670', T: '#f2c69c', e: '#140a08', k: '#7c3a2c', r: '#4c0a0c', R: '#9c1a18', q: '#d8382a', Q: '#ff7a58',
  c: '#151a24', C: '#28303f', d: '#424d60', D: '#6c7a8e', b: '#24140c', B: '#4c2e1a', l: '#7c5230', L: '#b5834e', w: '#140f12', W: '#42343a' };
// the broad one: low, wide, her sleeves rolled over arms like logs
const SYB = { hip: 14, sh: 9.6, thigh: 6.2, shin: 6.4, headUp: 26, pal: SY_PAL, ramps: SY_R };
SYB.head = rbPad([
  '.....rrrrr......',
  '...rrRqqqRrr....',
  '..rRqqQQqqqRr...',
  '.rRqqQqqqqqqR...',
  '.rRqqqqqqqqqqr..',
  'rrRRRRRRRRRRRr..',
  'r123TSSSSSST1...',
  '.1sSSeeSSSeeS...',
  '.1sSTSeSSTSeS...',
  '..aSSSSSTTSSs...',
  '..aSSSSSSkSs...',
  '..1asSkkkSSsa...',
  '...aasSSSSsa....',
  '....aaasssa.....']);
SYB.torso = rbPad([
  '......aSSSTa........',
  '...cCdDSSSTDDdc.....',
  '..cCdDDLSSLDDDdc....',
  '.cCdDDDLllLDDDDdc...',
  '.cCdDDDlLLlDDDDdc...',
  'cCddDDllLLllDDDddc..',
  'cCddDDlLLLLlDDDddc..',
  'cCddDllLLLLllDDddc..',
  '.cCddllLLLLllDddc...',
  '.cCddlLLLLLLlDddc...',
  '.cCCdlLLLLLLlddcc...',
  '..bbbbbbbbbbbbbbb...',
  '..wBllLLLLLLllBw....',
  '..wBllLLLLLLllBw....'], 20);
// the thin one: all elbows and neck, a plait down her back
const SYT = { hip: 19.5, sh: 12.6, thigh: 8.6, shin: 9, headUp: 31, pal: SY_PAL, ramps: SY_R };
SYT.head = rbPad([
  '....rrrrr.......',
  '..rrRqqqRrr.....',
  '.rRqqQQqqqRr....',
  '.rRqQqqqqqqR....',
  'rrRqqqqqqqqqr...',
  'r.RRRRRRRRRRr...',
  '..24TSSSSST4....',
  '.124seeSSSee....',
  '.14.sSeSSTSe1...',
  '.14.sSSSSTSS....',
  '..4.asSSSSSs....',
  '....aSSSkkSa....',
  '.....asSSSs.....',
  '......aSSa......',
  '......aSSa......',
  '......aSSa......']);
SYT.torso = rbPad([
  '......aSTa......',
  '....cCLSLDdc....',
  '...cCdLlLDDdc...',
  '...cCdlLlDDdc...',
  '...cCdlLlDDc....',
  '....cdlLLlDc....',
  '....cdlLLlDc....',
  '....cdlLLlDc....',
  '....cdlLLldc....',
  '....cClLLldc....',
  '....cClLLldc....',
  '....cdlLLldc....',
  '....bbbbbbbb....',
  '....wBlLLlBw....',
  '....wBlLLlBw....']);
// the pit saw along P (a bent line of points): a tall blade, deep teeth, a bar of light where the steel bends
function sySaw(P, R, glint) {
  const n = P.length, N = P.map((q, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l }; });
  const up = P.map((q, i) => rbOff(q, -N[i].x * 3.2, -N[i].y * 3.2)), lo = P.map((q, i) => { const w = 2 + 2.2 * Math.sin(i / (n - 1) * Math.PI); return rbOff(q, N[i].x * w, N[i].y * w); });
  prPart(); for (let i = 0; i < n - 1; i++) prPoly([up[i], up[i + 1], lo[i + 1], lo[i]], R.steel, 0.35);
  for (let i = 0; i < n - 1; i++) {
    const m = Math.max(1, Math.round(Math.hypot(lo[i + 1].x - lo[i].x, lo[i + 1].y - lo[i].y) / 3));
    for (let j = 0; j < m; j++) { const a = rbMix(lo[i], lo[i + 1], j / m), b = rbMix(lo[i], lo[i + 1], (j + 0.75) / m), t = rbOff(rbMix(a, b, 0.5), N[i].x * 2.6, N[i].y * 2.6); prLine(a, t, R.steel.m); prLine(b, t, R.steel.l); prDot(t, R.steel.h); }
  }
  for (let i = 0; i < n - 1; i++) {
    const g = Math.abs(i / (n - 2) - glint);
    for (let s = 0; s < 5; s++) prLine(rbMix(up[i], lo[i], s / 4.2), rbMix(up[i + 1], lo[i + 1], s / 4.2), g < 0.1 ? (s < 3 ? R.steel.h : R.steel.l) : g < 0.22 ? (s < 2 ? R.steel.h : R.steel.l) : s === 0 ? R.steel.h : s < 3 ? R.steel.l : R.steel.m, true);
  }
  // (an upright handle at each end)
  for (const i of [0, n - 1]) { const q = P[i], v = N[i]; prPart(); prCap(rbOff(q, v.x * 5, v.y * 5), rbOff(q, -v.x * 8, -v.y * 8), 1.4, 1.4, R.wood); prDot(rbOff(q, -v.x * 7, -v.y * 7), R.wood.h); prPart(); prCap(rbOff(q, -v.x * 1.5, -v.y * 1.5), rbOff(q, v.x * 1.5, v.y * 1.5), 1.9, 1.9, R.steel); }
}
function syArm(s, e, h, R, r, far) {
  const K = far ? R.skinF : R.skin, W = far ? R.shirtF : R.shirt;
  prPart(); prCap(s, rbMix(s, e, 0.8), r + 0.5, r + 0.4, W); prPart(); prCap(rbMix(s, e, 0.62), rbMix(s, e, 0.86), r + 0.9, r + 0.9, W);
  prPart(); prCap(rbMix(s, e, 0.85), e, r, r, K); prPart(); prCap(e, h, r + 0.2, r - 0.5, K); prPart(); prEll(h, r * 0.85, r * 0.8, K);
}
function syLegs(G, R, r) {
  for (const [L, W] of [[G.back, R.woolF], [G.front, R.wool]]) {
    const m = rbMix(L.K, L.F, 0.45);
    prPart(); prCap(L.H, L.K, r, r * 0.9, W); prPart(); prCap(L.K, m, r * 0.9, r * 0.85, W); prPart(); prCap(m, L.F, r * 0.78, r * 0.74, R.boot);
    prPart(); prCap(rbOff(m, -r * 0.5, 0), rbOff(m, r * 0.5, 0.2), 1, 1, R.boot); prLine(rbOff(m, -r * 0.6, -0.6), rbOff(m, r * 0.6, -0.4), R.boot.h, true);
    prPart(); prCap(rbOff(L.F, -1, 0.8), rbOff(L.F, r + 1.4, 1), 1.6, 1.4, R.boot); prDot(rbOff(L.F, r + 0.4, -0.2), R.boot.h);
  }
}
function syBody(C, G, R, ch, p, tw, part = 0) {          // (part 1: the body alone; 2: the head alone, so a saw can go between)
  const n = C.torso.length;
  if (part !== 2) C.torso.forEach((row, j) => { prPart(); prArt([row], ch, -tw + Math.round(G.lean * (1 - j / (n - 2))), Math.round(G.hipY) - (n - 2) + j); });
  if (part === 1) return;
  for (const d of [p.kt, p.kt + 26]) { prPart(); prNoRim(); prChain(rbCurve(rbOnHead(G, p.tip, 1, 5), d, 4, 2.2, 0.4), [1.3, 1.2, 0.9, 0.5], R.red); }          // (the kerchief's knot, its two tails behind)
  rbHead(G, C.head, ch, p.tip);
}
const syPlait = (G, tip, d, droop, wave, R) => { prPart(); prChain(rbCurve(rbOnHead(G, tip, 2, 8), d, 8, 3, droop, wave, 1), [1.5, 1.8, 1.8, 1.7, 1.6, 1.4, 1.5, 0.7], R.hair); };
const syPose = o => Object.assign({}, CAST_BASE, { kt: 160 }, o);
rbLook('syA', 'The Sawyers', { pal: SY_PAL, ramps: SY_R }, { idle: {}, act: { pull: 1 } }, { tall: 60, hitY: 26, face: { x: 12, y: -36 } }, (p, R, G0, ch) => {
  if (p.pull < 0.5) {
    // the saw over both their shoulders, sagging between: the broad one in front, the thin one behind
    const B = syPose({ ff: 7, fb: -5, rEx: -10, rEy: -19, rHx: -4, rHy: -26, lEx: 9, lEy: -18, lHx: 12, lHy: -12 }), T = syPose({ ff: 4, fb: -6, lean: -1, rEx: -10, rEy: -25, rHx: -5, rHy: -20, lEx: 7, lEy: -28, lHx: 5, lHy: -36 });
    const gB = castRig(SYB, B), gT = castRig(SYT, T), xB = 17, xT = -15, S = [];
    mpAt(xT, 0, () => { syArm(gT.sL, gT.elL, gT.handL, R, 1.7, true); syLegs(gT, R, 2.4); syBody(SYT, gT, R, ch, T, 8, 1); });
    mpAt(xB, 0, () => { syArm(gB.sL, gB.elL, gB.handL, R, 2.9, true); syLegs(gB, R, 3.3); syBody(SYB, gB, R, ch, B, 9, 1); });
    for (let i = 0; i <= 16; i++) { const k = i / 16, x = lerp(-38, 42, k); S.push({ x, y: lerp(-32.5, -22.5, smooth(clamp((x + 14) / 34, 0, 1))) + 1.6 * Math.sin(k * Math.PI * 2) + (k < 0.14 ? (0.14 - k) * 34 : 0) + (k > 0.86 ? (k - 0.86) * 30 : 0) }); }
    sySaw(S, R, 0.46);
    mpAt(xT, 0, () => { syPlait(gT, 0, 118, 0.8, 0, R); syBody(SYT, gT, R, ch, T, 8, 2); }); mpAt(xB, 0, () => syBody(SYB, gB, R, ch, B, 9, 2));
    mpAt(xT, 0, () => syArm(gT.sR, gT.elR, gT.hand, R, 1.8, false));
    mpAt(xB, 0, () => syArm(gB.sR, gB.elR, gB.hand, R, 3, false));
    return;
  }
  // Springboard: the broad one's whole weight on the bent saw, the thin one thrown off the end of it, boots first
  const B = syPose({ ff: 9, fb: -9, drop: 4, lean: 3, tip: 0, rEx: -2, rEy: -13, rHx: 11, rHy: -10, lEx: 9, lEy: -14, lHx: 16, lHy: -10, kt: 200 }), T = syPose({ ff: 17, fb: 12, ffy: 15, fby: 8, lean: -7, tip: -8, rEx: -13, rEy: -27, rHx: -19, rHy: -34, lEx: 2, lEy: -30, lHx: 5, lHy: -40, kt: 190 });
  const gB = castRig(SYB, B), gT = castRig(SYT, T), xB = -26, xT = 34, yT = -44, S = [];
  for (let i = 0; i <= 18; i++) { const k = i / 18; S.push({ x: lerp(-14, 34, Math.sin(k * 1.35) / Math.sin(1.35)), y: -13 + 11 * Math.sin(Math.min(1, k * 1.9) * Math.PI / 2) - 34 * Math.pow(Math.max(0, k - 0.34) / 0.66, 1.9) }); }
  mpAt(xB, 0, () => { syLegs(gB, R, 3.3); syBody(SYB, gB, R, ch, B, 9, 1); });
  sySaw(S, R, 0.62);
  mpAt(xB, 0, () => { syArm(gB.sL, gB.elL, gB.handL, R, 2.9, true); syArm(gB.sR, gB.elR, gB.hand, R, 3, false); syBody(SYB, gB, R, ch, B, 9, 2); });
  mpAt(xT, yT, () => { syArm(gT.sL, gT.elL, gT.handL, R, 1.7, true); syLegs(gT, R, 2.4); syPlait(gT, T.tip, 172, 0.2, 20, R); syBody(SYT, gT, R, ch, T, 8); syArm(gT.sR, gT.elR, gT.hand, R, 1.8, false); });
  // sawdust shaken off the blade
  for (let i = 0; i < 34; i++) { const q = S[Math.floor(hash2(i, 1, 9) * 17)]; rbSpeck({ x: q.x + (hash2(i, 2, 9) - 0.5) * 14, y: Math.min(-1, q.y + 5 + hash2(i, 3, 9) * 10) }, [R.chip.m, R.chip.l, R.chip.h][i % 3], i % 5 === 0 ? 1 : 0); }
});
