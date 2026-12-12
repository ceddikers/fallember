'use strict';
// First looks for the three new common enemies of area 1, act 2 (docs/plan/46-twelve-common-enemies.md, section 3). Not
// loaded by the game: tools/mistpine.html. Built on tools/roadboss-kit.js, like the road bosses' looks.
//  hoA · THE HUSH OWL: an owl that stands and walks, its wings folded round it to the floor like a judge's cloak.
//  enA · THE EEL-NETTER: waders, an oilskin hat, a wet net with cork floats, an eel spear, and an eel in the trap on her back.
//  syA · THE SAWYERS (tools/mistpine2-concept.js): two sisters and one pit saw, one enemy with two ends.
// k is at rest, k + 's' is in the middle of a move.

// everything drawn by f moved dx, dy pixels (the sculptor's origin is shifted the other way for a moment)
function mpAt(dx, dy, f) { PR.ox -= dx; PR.oy -= dy; f(); PR.ox += dx; PR.oy += dy; }
const mpLine = (P, c, only) => { for (let i = 0; i < P.length - 1; i++) prLine(P[i], P[i + 1], c, only); };

// ================================================================ THE HUSH OWL
const HO = { hip: 15, sh: 10, pal: {
  1: '#0a0706', 2: '#1b1310', 3: '#35261d', 4: '#584232', 5: '#8a6c50', 6: '#b99c78',
  q: '#5a4c40', p: '#8f7e6a', P: '#c2b296', W: '#ece0c4', o: '#7a3206', O: '#e87c10', Y: '#ffc63a', H: '#fff2b0', k: '#0a0504', b: '#17120f', B: '#6a5e54' },
ramps: {
  back: ['#100b09', '#2b1e17', '#4a3628', '#a3835f'], wing: ['#0b0807', '#1e1511', '#37281f', '#80654c'], quill: ['#070505', '#14100d', '#261c17', '#5d4938'], horn: ['#0b0807', '#241913', '#45311f', '#b08c60'],
  front: ['#4e3c2c', '#8a7054', '#b89c74', '#e2cda2'], disc: ['#7a6850', '#b09c7a', '#d6c6a2', '#fbf2d8'], dark: ['#030204', '#08060a', '#100c13', '#2a2028'], leg: ['#2a2018', '#57462f', '#8a7048', '#c4a66c'], claw: ['#050505', '#151316', '#35313a', '#7c7684'],
} };
// one feather from root a, at ang degrees (90 down), l long and w wide at its widest: a dark shaft, a lit edge, a rounded end
function hoFeather(a, ang, l, w, R, lit = 0, bar = 0) {
  const u = castAt(a, ang);
  prPart(); prPoly([u(0, -w * 0.45), u(l * 0.3, -w * 0.95), u(l * 0.75, -w * 0.95), u(l, -w * 0.15), u(l * 0.88, w * 0.8), u(l * 0.35, w * 0.95), u(0, w * 0.45)], R, 0.35);
  prLine(u(1), u(l * 0.75), R.d, true);
  // (a pale rim round the tip: what makes one feather read against the next)
  if (lit) { const T = [u(l * 0.62, -w * 0.9), u(l * 0.84, -w * 0.72), u(l * 0.97, -w * 0.1), u(l * 0.86, w * 0.62), u(l * 0.66, w * 0.8)]; mpLine(lit > 1 ? T : T.slice(0, 4), R.h, true); }
  if (bar) { prLine(u(l * 0.5, -w), u(l * 0.6, 0), bar, true); prLine(u(l * 0.6, 0), u(l * 0.5, w), bar, true); }
}
// the head: a wide soft ball, a pale disc, two eyes that can't move, a heavy brow that runs up into the horn feathers
function hoHead(c, R, o = {}) {
  for (const s of [-1, 1]) for (const [i, d, l] of [[0, 62, 11], [1, 50, 15.5], [2, 37, 12]]) hoFeather(rbOff(c, s * (6.5 + i * 1.5), -6.5 + i * 1.4), s > 0 ? -d : -180 + d, l, 2.3, R.horn, 1);
  prPart(); prEll(c, 14.5, 11.5, R.back); prStrokes(R.back, (x, y) => Math.atan2(y - c.y, x - c.x), { len: 5, wid: 1, seed: 6, clump: 0.16 });
  for (let i = 0; i < 9; i++) { const a = lerp(200, 340, i / 8) * D2R; hoFeather({ x: c.x + Math.cos(a) * 9, y: c.y + Math.sin(a) * 7 }, a / D2R, 4.4, 1.9, R.back, 1); }
  const f = rbOff(c, 1.5, 1.5);
  for (const s of [-1, 1]) { prPart(); prEll(rbOff(f, s * 5.2, 0.4), 6.6, 7.6, R.disc); prStrokes(R.disc, (x, y) => Math.atan2(y - f.y, x - f.x - s * 5), { len: 3, wid: 1, seed: 3 + s, clump: 0.1 }); }
  const [A, B, Y, H, K] = ['#8a3804', '#f08a14', '#ffd048', '#fff6c8', '#0a0504'].map(PK);
  for (const s of [-1, 1]) {
    const e = { x: Math.floor(f.x + s * 5.2) + 0.5, y: Math.floor(f.y) + 0.5 }; prPart(); prNoRim();
    for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const r = Math.hypot(x, y); if (r > 4.6) continue; const pu = Math.hypot(x - (o.look || 0), y); prDot(rbOff(e, x, y), r > 3.9 ? K : pu < 1.9 ? K : r > 3.2 ? A : r > 2.5 ? B : Y); }
    prDot(rbOff(e, -1, -2), H); prDot(rbOff(e, -2, -1), H);
  }
  prPart(); prPoly([rbOff(f, -1.3, -1.5), rbOff(f, 1.3, -1.5), rbOff(f, 1, 4), rbOff(f, 0, 7.4), rbOff(f, -1, 4)], R.claw, 0.6); prLine(rbOff(f, -0.6, -1), rbOff(f, -0.6, 4), R.claw.h, true);
  // the brow: two dark slabs that come down hard to the beak
  for (const s of [-1, 1]) { prPart(); prPoly([rbOff(f, s * 0.2, -1.4), rbOff(f, s * 3.4, -4.4), rbOff(f, s * 11.5, -7.4), rbOff(f, s * 11, -10), rbOff(f, s * 3.5, -8), rbOff(f, 0, -4.5)], R.wing, 0.4); prLine(rbOff(f, s * 1, -4.6), rbOff(f, s * 10.5, -9), R.horn.h, true); }
}
const hoFoot = (f, R) => { for (const [x, y] of [[-2.6, 1], [1.4, 1.6], [4.6, 1]]) { prPart(); prCap(f, rbOff(f, x, y), 1.3, 1.1, R.leg); prPart(); prCap(rbOff(f, x, y), rbOff(f, x + 2.4, y + 0.8), 0.8, 0.5, R.claw); prDot(rbOff(f, x + 0.4, y - 0.6), R.claw.h); } };
// a wing thrown open: s +1 toward the party, -1 behind. Feathers fanned from the wrist, black on the inside
function hoWing(S, s, R, k) {
  const el = rbOff(S, s * 13, -9 - 4 * k), wr = rbOff(S, s * 25, -19 - 6 * k), A = d => (s > 0 ? d : 180 - d), N = 15;
  const root = u => (u < 0.5 ? rbMix(wr, el, u * 2) : rbMix(el, S, (u - 0.5) * 2));
  for (let i = N; i >= 0; i--) { const u = i / N; hoFeather(root(u), A(lerp(-30, 96, Math.pow(u, 0.85))), lerp(35, 25, u) - (i % 2) * 1.6, 3.2, i % 2 ? R.quill : R.wing, 2); }
  for (let i = N; i >= 0; i--) { const u = i / N; hoFeather(rbOff(root(u), 0, -0.6), A(lerp(-38, 92, Math.pow(u, 0.85))), lerp(19, 14, u), 2.8, i % 3 ? R.dark : R.quill, 1); }
  prPart(); prChain([S, el, wr], [4.4, 3.6, 2.4], R.back); prStrokes(R.back, s * 0.4, { len: 6, wid: 1, seed: 4 });
  for (let i = 0; i < 9; i++) { const u = i / 8; hoFeather(rbOff(root(u), 0, -1.2), A(lerp(20, 88, u)), 7.5, 2.1, R.back, 1); }
}
rbLook('hoA', 'The Hush Owl', HO, { idle: {}, act: { drop: 1, pull: 1 } }, { tall: 66, hitY: 30, face: { x: 2, y: -56 }, idle(p, t) { p.drop = Math.sin(t * 2.2) > 0 ? 0 : 1; } }, (p, R, G, ch) => {
  const act = p.pull > 0.5, d = p.drop, Y = y => y + d, hx = act ? 3 : 1;
  hoFoot({ x: act ? -5 : -3.5, y: -2.4 }, R); hoFoot({ x: act ? 8 : 4.5, y: -1.8 }, R);
  if (act) {
    hoWing({ x: -7, y: Y(-43) }, -1, R, 1); hoWing({ x: 8, y: Y(-43) }, 1, R, 1);
    for (const x of [-4.5, 8]) { prPart(); prCap({ x: x * 0.6, y: Y(-16) }, { x, y: -3 }, 3.6, 1.5, R.front); prStrokes(R.front, 1.6, { len: 5, wid: 1, seed: 9 }); }
  }
  // the body: a long barrel, barred down the breast like a shirt front
  prPart(); prPoly([{ x: -8, y: Y(-46) }, { x: 9, y: Y(-46) }, { x: 12, y: Y(-34) }, { x: 10.5, y: Y(-18) }, { x: 6, y: Y(-8) }, { x: -5, y: Y(-8) }, { x: -10, y: Y(-18) }, { x: -11, y: Y(-34) }], R.front, 0.9);
  for (let j = 8; j >= 0; j--) { const y = -44 + j * 4.1, w = 10.5 - Math.abs(j - 3) * 0.7; for (let x = -w + (j % 2) * 1.7; x <= w + 0.5; x += 3.5) hoFeather({ x: x + 0.5, y: Y(y) }, 90 - x * 1.6, 6.4, 2.2, R.front, 0, (j + Math.round(x / 3.5)) & 1 ? R.back.m : 0); }
  if (!act) {
    // the cloak: both wings folded over the front and down to the floor, feather over feather from the hem up, parted a
    // hand's width down the middle so the barred breast shows
    const K = y => clamp((y + 47) / 45, 0, 1);
    const edge = (y, s) => { const k = K(y); return s < 0 ? lerp(-9, -19, Math.pow(k, 0.6)) - (k > 0.8 ? (k - 0.8) * 14 : 0) : lerp(10, 15.5, Math.pow(k, 0.55)); };
    const part = (y, s) => { const k = K(y), w = Math.sin(k * Math.PI); return s < 0 ? lerp(1, 0.5, k) - 4 * w * (1 - k * 0.5) : lerp(5, 4, k) + 2.5 * w; };
    for (const s of [-1, 1]) {
      const P = []; for (let y = -47; y <= -4; y += 4) P.push({ x: edge(y, s), y: Y(y) }); for (let y = -4; y >= -47; y -= 4) P.push({ x: part(y, s), y: Y(y) });
      prPart(); prPoly(P, R.quill, 0.8);
    }
    const rows = [[-17, 15.4, 2.9, 'quill', 0], [-23, 13.5, 2.7, 'wing', 1], [-29, 10.5, 2.7, 'wing', 1], [-34, 8.5, 2.6, 'back', 1], [-38.5, 7.5, 2.4, 'back', 1], [-42.5, 7, 2.1, 'back', 1], [-46, 6.4, 2, 'back', 1]];
    rows.forEach(([y, l, w, r, lit], j) => { for (const s of [-1, 1]) {
      const a = edge(y, s), b = part(y, s), n = Math.max(2, Math.round(Math.abs(b - a) / (w * 1.62)));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = lerp(a, b, k) + s * (j % 2 ? 0.8 : 0), long = l + (j === 0 ? hash2(i, s + 3, 8) * 2.6 - 1 : hash2(i, j, 6) * 1.6);
        hoFeather({ x, y: Y(y) }, 90 - s * lerp(13, 1, k), long, w, R[r], j > 4 ? 2 : 1);
      }
    } });
  }
  // a collar of small pale-edged feathers where the cloak closes
  for (let i = 0; i < 11; i++) { const k = i / 10; hoFeather({ x: lerp(-11, 12, k), y: Y(-47 + Math.sin(k * Math.PI) * 4) }, lerp(120, 62, k), 6.8, 2.2, R.horn, 2); }
  hoHead({ x: hx, y: Math.round(Y(-57)) }, R);
});

// ================================================================ THE EEL-NETTER
const EN = { hip: 21.5, sh: 11.5, thigh: 9.6, shin: 10, headUp: 29, pal: {
  1: '#07090a', 2: '#131a19', 3: '#24302c', 4: '#3c4d44', 5: '#62776a', 6: '#93a894', a: '#4a2c24', s: '#8a5c46', S: '#bd8a68', T: '#e2b48c', e: '#0a0706', h: '#0c0f14', H: '#232a36', j: '#3c4656',
  c: '#0a0f0f', C: '#16201f', d: '#263531', D: '#3e5249', n: '#5c5640', N: '#948a66', b: '#2a1a10', B: '#5c3c22' },
ramps: {
  oil: ['#080c0c', '#151f1d', '#273732', '#4c6357'], oilF: ['#050808', '#0f1615', '#1b2724', '#324239'], wader: ['#0a0c0b', '#1a1f1b', '#313a30', '#5b6750'], waderF: ['#060807', '#121612', '#222920', '#3b4535'],
  wood: ['#1e140e', '#42301f', '#6c5234', '#a08358'], iron: ['#101418', '#2c353d', '#566570', '#a8bac2'], net: ['#2c2a1e', '#57523a', '#8b8460', '#c8c096'], cork: ['#5e2c08', '#b4560f', '#f08a2a', '#ffc676'],
  lead: ['#14161c', '#343944', '#636b7a', '#a4aebc'], wick: ['#221508', '#4c3216', '#7e5a2c', '#b98f50'], eel: ['#06090c', '#132027', '#27424a', '#6f9c98'], skin: ['#4a2c24', '#8a5c46', '#bd8a68', '#e2b48c'], water: ['#1c3a44', '#3a6a76', '#78b0b4', '#d0f0ec'],
} };
EN.head = rbPad([
  '....111.............',
  '...13441............',
  '...1344411..........',
  '....13445411........',
  '....1334455511......',
  '....13334455541.....',
  '...1333344455541....',
  '...13333444445551...',
  '..1233334444444541..',
  '..12333333333344431.',
  '..1233322222222343..',
  '..123332hhhhhhh2241.',
  '..123332hhaasssa24..',
  '..123322haesSSea21..',
  '..122332hassSSSs2...',
  '..122332haaSSSTa1...',
  '..1222332hasSkk1....',
  '...122333haSSS2.....',
  '...1222333222221....',
  '....1122333332......',
], 20);
EN.torso = rbPad([
  '......dDDd......',
  '.....dDDDdDd....',
  '....dDCddDDDd...',
  '...cdDdnNdDDDc..',
  '...cCdnNnNdDDc..',
  '...cCdnNnNddDc..',
  '...cCddnNndDDc..',
  '...cCdddnddDc...',
  '....cCCddddDc...',
  '....cCdddDDDc...',
  '....bBBBBBBBb...',
  '....cCCddDDDc...',
  '...cCCdddDDDc...',
  '...cCCddDDDDc...',
]);
const enRope = (P, R, w = 0.7) => { prPart(); prNoRim(); prChain(P, P.map(() => w), R); };
const enCork = (p, R, r = 2) => { prPart(); prEll(p, r, r * 0.85, R.cork); prDot(rbOff(p, -0.7, -0.9), R.cork.h); prDot(rbOff(p, 0.6, 0.4), R.cork.d); };
const enLead = (p, R) => { prPart(); prEll(p, 1.3, 1.7, R.lead); prDot(rbOff(p, -0.5, -0.8), R.lead.h); };
// the eel spear: an ash pole, a socket, five flat blunt teeth spread like a hand
function enSpear(H, ang, f, b, R) {
  const u = castAt(H, ang);
  prPart(); prCap(u(-b), u(f), 1, 1.1, R.wood); for (let k = -b + 4; k < f; k += 7) prDot(u(k, -0.6), R.wood.h);
  prPart(); prCap(u(-b - 1), u(-b + 3), 1.2, 1.1, R.iron);
  for (const s of [-2, 2, -1, 1, 0]) {
    const r = u(f + 1, s * 0.5), m = u(f + 6, s * 3.5), t = u(f + 17 - Math.abs(s) * 1.5, s * 4.3);
    prPart(); prChain([r, m, t], [1, 1, 1.15], R.iron, 0.7); prLine(rbMix(m, t, 0.1), t, s <= 0 ? R.iron.h : R.iron.l, true);
  }
  prPart(); prCap(u(f - 2.5), u(f + 2.5), 1.6, 2.1, R.iron); prLine(u(f - 2, -1.4), u(f - 2, 1.4), R.iron.h, true);
}
// netting over the shape pts: strands both ways and a lit knot where they cross
function enMesh(pts, R, step, sx, sy) {
  const n = pts.length, xs = pts.map(q => q.x), ys = pts.map(q => q.y), [x0, y0, x1, y1] = prBox(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
  prPart(); prNoRim();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5 + PR.ox, py = y + 0.5 + PR.oy; let c = false;
    for (let i = 0, j = n - 1; i < n; j = i++) { const a = pts[i], b = pts[j]; if ((a.y > py) !== (b.y > py) && px < (b.x - a.x) * (py - a.y) / (b.y - a.y) + a.x) c = !c; }
    if (!c) continue;
    const u = ((Math.floor(px * sx + py * sy) % step) + step) % step, v = ((Math.floor(px * sx - py * sy) % step) + step) % step;
    if (u && v) continue;
    const i = y * PR.SW + x; PR.col[i] = !u && !v ? R.net.h : !u ? R.net.l : R.net.m; PR.id[i] = PR.cur;
  }
}
function enTrap(p, R, act) {
  // a long bottle of basketwork, its mouth up, the eel looking out of it
  const B = { x: p.x - 9, y: p.y - 7 }, u = castAt(B, act ? 118 : 102), E = act ? rbCurve(u(-2), -118, 9, 3.4, -0.1, 34, 0.4) : rbCurve(u(0), -82, 7, 2.9, -0.2, 34, 0.9);
  prPart(); prChain(E, E.map((q, i) => lerp(2.3, 1.8, i / E.length)), R.eel); mpLine(E.map(q => rbOff(q, -0.8, -0.6)), R.eel.h, true);
  const h = E[E.length - 1], n = E[E.length - 2], v = castAt(h, act ? Math.atan2(h.y - n.y, h.x - n.x) / D2R : 12);
  prPart(); prCap(v(-1), v(3.8), 2.1, 1.2, R.eel); prLine(v(0.5, -1), v(3.4, -0.8), R.eel.h, true); prDot(v(1, -0.8), R.cork.h); prLine(v(1.6, 1), v(4.4, 0.6), R.eel.d, true);
  prPart(); prPoly([u(0, -4.6), u(3, -3.4), u(10, -5.4), u(19, -4.8), u(25, -2.2), u(25, 2.2), u(19, 4.8), u(10, 5.4), u(3, 3.4), u(0, 4.6)], R.wick, 0.9);
  for (let k = 1; k < 25; k += 2) for (let s = -6; s <= 6; s++) if ((s + (k >> 1)) & 1) prLine(u(k, s), u(k + 1, s), R.wick.d, true); else prLine(u(k, s), u(k, s + 0.5), s < 0 ? R.wick.h : R.wick.l, true);
  for (const k of [0, 9, 20]) { prPart(); prCap(u(k, k ? -5 : -4.4), u(k, k ? 5 : 4.4), 0.9, 0.9, R.wood); }
}
rbLook('enA', 'The Eel-Netter', EN, {
  idle: { ff: 6, fb: -5, lean: -1, tip: 0, rEx: -8, rEy: -25, rHx: -10, rHy: -20, wa: -86, lEx: 8, lEy: -25, lHx: 12, lHy: -21 },
  act: { ff: 17, fb: -15, drop: 6, lean: 5, tip: -8, rEx: -8, rEy: -30, rHx: -15, rHy: -27, wa: -152, lEx: 10, lEy: -33, lHx: 17, lHy: -38 },
}, { tall: 58, hitY: 26, face: { x: 1, y: -42 } }, (p, R, G, ch) => {
  const act = p.drop > 2, y = G.hipY, sx = G.sR.x, sy = G.sR.y;
  enTrap({ x: sx, y: sy }, R, act);
  const arm = (s, e, h, W) => {
    prPart(); prCap(s, e, 2.5, 2.2, W); prPart(); prCap(e, h, 2.2, 1.7, W);
    prPart(); prCap(rbMix(e, h, 0.72), rbMix(e, h, 0.86), 2.1, 2.1, R.wader); prPart(); prEll(h, 1.6, 1.5, R.skin);
  };
  if (!act) arm(G.sL, G.elL, G.handL, R.oilF);
  // waders: baggy to the chest, creased at the knee, wet below it
  for (const [L, W] of [[G.back, R.waderF], [G.front, R.wader]]) {
    prPart(); prChain([L.H, L.K, L.F], [3.3, 2.9, 2.7], W); prStrokes(W, 1.2, { len: 5, wid: 1, seed: 8, clump: 0.2 });
    prLine(rbOff(L.K, -2.5, 1), rbOff(L.K, 2, 2), W.d, true); prLine(rbOff(L.K, -2, 3.4), rbOff(L.K, 2, 4), W.d, true);
    prLine(rbOff(L.F, -2.4, -4), rbOff(L.F, 2.6, -4.6), R.water.l, true); prLine(rbOff(L.F, -2.2, -2), rbOff(L.F, -1.8, 0), W.h, true);
    prPart(); prCap(rbOff(L.F, -1, 0.6), rbOff(L.F, 4, 0.8), 1.9, 1.6, W); prLine(rbOff(L.F, -2, 2), rbOff(L.F, 5, 2), W.d, true); prDot(rbOff(L.F, 3.4, -0.6), W.h);
  }
  // the coat's tails, hung with net: mesh over oilskin, floats and leads sewn along the hem
  const b = act ? -8 : 0, H = [{ x: -11 + b, y: y + 9 - (act ? 3 : 0) }, { x: -5 + b * 0.6, y: y + 11 - (act ? 2 : 0) }, { x: 0, y: y + 9 }, { x: 5, y: y + 10 }, { x: 9, y: y + 7 }], T = [{ x: -5, y: y - 3 }, { x: 6, y: y - 3 }, H[4], H[3], H[2], H[1], H[0]];
  prPart(); prPoly(T, R.oil, 0.7); prStrokes(R.oil, act ? 2.1 : 1.6, { len: 8, wid: 1, seed: 12, clump: 0.2 }); enMesh(T, R, 5, 0.8, 0.9);
  H.forEach((q, i) => (i % 2 ? enLead(rbOff(q, 0, 1.4), R) : enCork(rbOff(q, 0, 1), R, 1.8)));
  castTorso(EN, G, EN.torso, ch);
  const N = [-3, 0, 3, 6].map((x, i) => ({ x: G.lean * 0.8 + x - 1, y: sy + 3 + Math.sin((i + 0.5) / 4 * Math.PI) * 3.4 })); mpLine(N, R.net.d); for (const q of N) enCork(q, R, 1.3);          // (floats strung round her neck)
  prPart(); prArtRot(EN.head, ch, G.headX - 2, G.headY - 3, Math.round(p.tip / 8) * 8, G.headX + 8, G.headY + 16);
  if (!act) {
    // the net, wet and heavy, folded over the near shoulder and trailing behind her to the floor
    const P = [{ x: sx + 4, y: sy - 1 }, { x: sx + 5, y: sy + 5 }, { x: sx + 1, y: sy + 9 }, { x: sx - 2, y: sy + 17 }, { x: sx - 4, y: -8 }, { x: sx - 8, y: -2 }, { x: sx - 17, y: -1 }, { x: sx - 20, y: -4 }, { x: sx - 13, y: -8 }, { x: sx - 10, y: sy + 14 }, { x: sx - 8, y: sy + 4 }, { x: sx - 4, y: sy - 2 }];
    prPart(); prPoly(P, R.oilF, 0.8); enMesh(P, R, 4, 1, 0.8);
    for (const i of [2, 3, 4, 6, 7]) enCork(P[i], R, 1.9); for (const i of [9, 8, 10]) enLead(P[i], R);
    for (const [x, yy] of [[sx - 5, -5], [sx - 12, -4], [sx - 2, -12]]) rbSpeck({ x, y: yy }, R.water.h, 0, true);
    enSpear(G.hand, p.wa, 30, 19, R);
  } else {
    enSpear(G.hand, p.wa, 17, 22, R); arm(G.sL, G.elL, G.handL, R.oilF);
    // the cast: opened flat in the air like a plate, its near rim low, the lead line flung ahead of it
    const C = { x: 47, y: -56 }, rx = 35, ry = 17, wob = a => 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5), E = (a, k = 1) => { const x = Math.cos(a) * rx * k * wob(a); return { x: C.x + x, y: C.y + Math.sin(a) * ry * k * wob(a) - x * 0.2 }; };
    // (the mesh is laid out on the net itself, so its diamonds bunch at the middle and stretch toward the leads)
    const [x0, y0, x1, y1] = prBox(C.x - 42, C.y - 32, C.x + 42, C.y + 32); prPart(); prNoRim();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 + PR.ox - C.x, dy = (y + 0.5 + PR.oy - C.y + dx * 0.2) / ry, X = dx / rx, a = Math.atan2(dy, X), r = Math.hypot(X, dy) / wob(a); if (r > 1) continue;
      const g = Math.pow(r, 0.72) * 5.6, U = Math.cos(a + r * 0.25) * g, V = Math.sin(a + r * 0.25) * g, m = v => Math.abs(v - Math.round(v)), p1 = m((U + V) * 0.72), p2 = m((U - V) * 0.72), tw = 0.13 + 0.03 * Math.abs(dy);
      if (p1 > tw && p2 > tw) continue;
      const i = y * PR.SW + x; PR.col[i] = p1 <= tw && p2 <= tw ? R.net.h : dy < -0.15 ? (p1 <= tw ? R.net.m : R.net.d) : p1 <= tw ? R.net.l : R.net.m; PR.id[i] = SMEAR;          // (no outline: it would fill the holes)
    }
    const rim = []; for (let i = 0; i <= 48; i++) rim.push(E(i / 48 * Math.PI * 2)); enRope(rim, R.net, 0.7);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + 0.1, q = E(a, 1.03); if (i % 2) enCork(q, R, 1.8); else { const t = rbOff(q, 2.5, 5 + 3 * hash2(i, 1, 2)); enRope([q, t], R.net, 0.5); enLead(t, R); } }
    for (let i = 0; i < 30; i++) { const q = E(hash2(i, 1, 4) * 6.28, 1.12 + hash2(i, 2, 4) * 0.3); rbSpeck(rbOff(q, 0, hash2(i, 3, 4) * 9), hash2(i, 5, 4) < 0.5 ? R.water.h : R.water.l); }
    enRope([G.handL, rbMix(G.handL, E(Math.PI), 0.5), E(Math.PI)], R.net, 0.7);
  }
  arm(G.sR, G.elR, G.hand, R.oil);
});
