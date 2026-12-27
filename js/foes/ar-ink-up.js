'use strict';
// THE INK MASTER, in the Arena: the page itself (docs/plan/88-arena-salt-glass-last.md 6.1). A sheet of paper on its way over, black paper, the picture that's still wet as something you can aim at, how she gets here and how it ends. Names start with ikp (IKP_).
//
//   ikpSheet(c)      a finished picture, got ready to be bent: { C its colors, G how much of it shows through from behind }
//   ikpPeel(q, H, o) the sheet H as it comes up off the ground, bent round an upright roll. o: c0 c1 where it leaves the ground at the top and at the bottom, r0 r1 how thick the roll is there, turn: it goes over like the page of a book (or else it's rolled up), end: the row its lower end stands on
const IKP_CREAM = ['#fffdf4', '#f5eedd', '#e4d9c4', '#cabda6', '#a79a87', '#7b7068', '#4d464b', '#2a2630'], IKP_BLACKP = '#191822', IKP_WHITEP = '#f3ecdd';
const IKP_BEND = { arc: new Float64Array(513), sh: new Float64Array(513), wob: new Float64Array(64 * 64), T: null, c: null, g: null, im: null, P: null };
function ikpBend() {
  const K = IKP_BEND; if (K.T) return K; for (let i = 0; i <= 512; i++) { const k = clamp(i / 256 - 1, -1, 1), a = Math.asin(k), l = Math.cos(a + 0.62); K.arc[i] = Math.PI - a; K.sh[i] = Math.abs(k) > 0.982 ? 7 : (l > 0 ? (1 - l) * 4.7 : 4.7 - l * 2.4) + (k > 0.86 ? 0 : 0.15); }
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) K.wob[y * 64 + x] = 0.62 * (flbNoise(x * 0.9, y * 0.16, 41) - 0.5) + (hash2(x, 3, 41) > 0.93 ? 0.55 : 0); K.T = new Uint32Array(IKP_CREAM.map(PK)); K.c = document.createElement('canvas'); K.c.width = AW + 16; K.c.height = AH + 16; K.g = K.c.getContext('2d'); K.im = new ImageData(AW + 16, AH + 16); K.P = new Uint32Array(K.im.data.buffer); return K;
}
function ikpSheet(cv, black) {
  const W = AW + 16, H = AH + 16, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = black ? IKP_BLACKP : IKP_WHITEP; g.fillRect(0, 0, W, H); g.drawImage(cv, 0, 0); const im = g.getImageData(0, 0, W, H), D = im.data, G0 = new Float32Array(W * H), G = new Uint8Array(W * H), C = new Uint32Array(new Uint8ClampedArray(D).buffer), p0 = black ? 24 : 236;
  for (let i = 0; i < W * H; i++) { const j = i * 4, l = D[j] * 0.3 + D[j + 1] * 0.59 + D[j + 2] * 0.11, r = D[j] - D[j + 2]; G0[i] = Math.min(1, Math.abs(l - p0) / 190 + (r > 90 ? 0.45 : 0)); }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; G[i] = Math.round(16 * (G0[i] * 0.3 + (G0[i - 1] + G0[i + 1] + G0[i - W] + G0[i + W]) * 0.175)); } return { C, G };
}
// (rows are in stage px. Everything in here is plain numbers: it's up to 60,000 px a frame)
function ikpPeelRow(P, C, G, arc, sh, wob, T, row, y, c, R, turn, dk) {
  const W = 656, xa = Math.max(-8, Math.ceil(turn ? c : c - R)), xb = Math.min(647, Math.floor(c + R)), o = row * W, wy = ((y + 8) >> 2 & 63) * 64;
  for (let x = xa; x <= xb; x++) {
    const j = ((x - c) / R * 256 + 256) | 0, u = c + R * arc[j]; let i = (u + 8) | 0; if (turn) { if (i > 655) { const v = c + R * (Math.PI - arc[j]), m = (v + 8) | 0; if (m > 655) continue; const q = C[o + m], d = 1 - 0.55 * (x - c) / R; P[o + x + 8] = (255 << 24 | (((q >> 16) & 255) * d) << 16 | (((q >> 8) & 255) * d) << 8 | ((q & 255) * d)) >>> 0; continue; } } else { while (i > 1310) i -= 1310; if (i > 655) i = 1311 - i; if (i < 0) i = -i; }
    let v = sh[j] + wob[wy + ((u * 0.5 | 0) & 63)] + G[o + i] * 0.105 + dk; if (turn && v > 6 && x > c + R - 2) v = 6; P[o + x + 8] = T[v < 0 ? 0 : v > 7 ? 7 : v | 0];
  }
  // a page that's gone over lies there with its back up, as far as it reaches
  if (turn) { const u0 = c + R * Math.PI; for (let x = Math.min(647, Math.ceil(c) - 1); x >= -8; x--) { const u = u0 + c - x, i = (u + 8) | 0; if (i > 655) break; const e = 655 - i; let v = 1.2 + wob[wy + ((u * 0.5 | 0) & 63)] + G[o + i] * 0.105; if (e < 2) v = 0; P[o + x + 8] = T[v < 0 ? 0 : v > 7 ? 7 : v | 0]; } }
}
function ikpPeel(q, H, o) {
  const K = ikpBend(), P = K.P, W = AW + 16, yb = o.end || 367; P.fill(0); for (let y = -8; y <= Math.min(367, yb); y++) { const z = clamp(y / 360, 0, 1.05), c = o.c0 + (o.c1 - o.c0) * z + (o.cb || 0) * 4 * z * (1 - z), R = Math.max(1, o.r0 + (o.r1 - o.r0) * z); if (c - R > 648 && !o.turn) continue; ikpPeelRow(P, H.C, H.G, K.arc, K.sh, K.wob, K.T, y + 8, y, c, R, o.turn ? 1 : 0, o.dk || 0); }
  // the end of the roll that's toward us: how it's wound
  if (o.end) { const z = o.end / 360, cx = o.c0 + (o.c1 - o.c0) * z, R = o.r0 + (o.r1 - o.r0) * z, ry = R * 0.42, n = Math.max(3, Math.round(R / 8)); for (let y = Math.floor(o.end - ry); y <= Math.min(367, Math.ceil(o.end + ry)); y++) for (let x = Math.max(-8, Math.floor(cx - R)); x <= Math.min(647, Math.ceil(cx + R)); x++) { const dx = (x - cx) / R, dy = (y - o.end) / ry, r = Math.sqrt(dx * dx + dy * dy); if (r > 1) continue; const a = Math.atan2(dy, dx) / 6.2832 + (o.rot || 0), l = r * n + a, f = l - Math.floor(l), e = dx * -0.5 + dy * -0.5; let v = r > 0.965 ? 7 : r < 0.13 ? 7 : f < 0.24 ? 5.4 - r : 2.1 - e * 2.6 + (f > 0.8 ? 0.9 : 0); v += o.dk || 0; P[(y + 8) * W + x + 8] = K.T[v < 0 ? 0 : v > 7 ? 7 : v | 0]; } }
  K.g.putImageData(K.im, 0, 0); q.drawImage(K.c, -8, -8);
}
// everything on one side of a slanting line from the top to the bottom of the stage
function ikpSide(q, f, right, col) { q.fillStyle = col; q.beginPath(); for (let y = -8; y <= 368; y += 8) q.lineTo(f(y), y); q.lineTo(right ? 656 : -16, 368); q.lineTo(right ? 656 : -16, -8); q.fill(); }
const ikpClipTo = (q, f, right) => { q.beginPath(); for (let y = -8; y <= 368; y += 8) q.lineTo(f(y), y); q.lineTo(right ? 656 : -16, 368); q.lineTo(right ? 656 : -16, -8); q.clip(); };
// a page with everything on it that's dry, in one picture. not: what isn't on it
function ikpWhole(field, not = []) { const P = FIELDS[field].parts, c = document.createElement('canvas'); c.width = AW + 16; c.height = AH + 16; const g = c.getContext('2d'); g.drawImage(P.base, 0, 0); for (const k in PAP_REST) if (!not.includes(k)) g.drawImage(P[k], 0, 0); return c; }
// ================================================================ BLACK PAPER: she takes the page by its edge and it goes over, with everybody under it
const ikpTurnAt = s => { const J = IKP_HALF, k = ikpK(s, J.lift, J.over), e = k * k * (1.6 - 0.6 * k), c = lerp(652, -330, e); return { k, c1: c - 12 * Math.sin(k * 3.1), c0: c + 120 * Math.sin(Math.PI * Math.min(1, k * 1.25)) * (1 - k * 0.6), r0: lerp(14, 62, smooth(Math.min(1, k * 2.4))), r1: lerp(10, 78, smooth(Math.min(1, k * 2.4))) }; };
IKW.page = () => (Stage.field === 'arpaper' ? 0 : 1);
{
  const cOf = O => y => { const z = clamp(y / 360, 0, 1); return O.c0 + (O.c1 - O.c0) * z; };
  IKW.turn = (q, field, S, s) => {
    const J = IKP_HALF; if (field !== 'arpaper' || !FIELDS.arpaperblack.parts) return false; if (!S.old) { const off = new Set(); if (S.was) for (const k of [S.was.w, S.was.r]) if (k) off.add(k); S.old = ikpWhole('arpaper', S.was && S.was.spoiled ? [S.was.w] : []); S.blk = ikpWhole('arpaperblack'); void off; } if (!S.sheet && s > 0.2) S.sheet = ikpSheet(S.old, false);
    q.drawImage(S.old, -8, -8); for (const h of IKW.holes) ikpTear(q, h[0], h[1], h[2], false); if (s < J.lift || !S.sheet) { IKW.dark = 0; return true; } const O = ikpTurnAt(s), f = cOf(O); IKW.dark = clamp((640 - O.c1) / 640, 0, 1); q.save(); ikpClipTo(q, f, true); q.fillStyle = IKP_BLACKP; q.fillRect(-16, -16, 680, 400); q.drawImage(S.blk, -8, -8); q.restore();
    for (const [w, a] of [[96, 0.16], [60, 0.2], [26, 0.26]]) { const e = f; q.save(); ikpClipTo(q, y => e(y) + 1, false); const edge = y => { const c = e(y), z = y / 360, R = O.r0 + (O.r1 - O.r0) * z; return Math.min(c, 2 * c + R * Math.PI - 648) - w * (0.8 + 0.4 * flbNoise(y * 0.03, 2, 7)); }; ikpSide(q, edge, true, `rgba(20,16,28,${a})`); q.restore(); } return true;
  };
  const front = IKW.fronts = IKW.fronts || []; front.push((q, t, F, u, v, a, S, s) => { if (!S || S.id !== 'turn' || !S.sheet || s < IKP_HALF.lift || s > IKP_HALF.over + 0.05) return; const O = ikpTurnAt(s); ikpPeel(q, S.sheet, Object.assign({ turn: true }, O)); });
}
// ================================================================ which page it is
function ikpWant(F, u, v, t) { const a = F.act && F.act.actor === u ? F.act : null, S = a && a.sf && a.sf.st; if (v.ikpCut) return 'arpapercut'; if (S && S.id === 'roll' && IKW.rollS && !u.down && F.over !== 'lost' && IKW.rollS(v, a, t) >= IKP_ULT.light + 0.22) { v.ikpCut = true; return 'arpapercut'; } if (!u.arHalf) return 'arpaper'; if (S && S.id === 'turn' && arS(v, a, t) < IKP_HALF.over) return Stage.field; return 'arpaperblack'; }
if (typeof View !== 'undefined') {
  const mine = F => (F ? ikpHer(F) : null), up0 = View.update; View.update = function (t) { const r = up0.apply(this, arguments), u = mine(this.F), v = u && this.of(u); if (v && /^arpaper/.test(Stage.field || '')) { const w = ikpWant(this.F, u, v, this.F.t); if (w !== Stage.field) { Stage.use(w); IKW.dark = 0; } } return r; };
  const rs0 = View.reset; View.reset = function () { const r = rs0.apply(this, arguments), u = mine(this.F); IKW.holes = []; IKW.rl = null; IKW.sil = 0; IKW.pale = 0; IKW.sp = IKW.hit = null; IKW.key = ''; IKW.field = ''; IKW.dark = 0; IKW.dnP = null; if (!u) return r; const v = this.of(u); sfkProp(v, '!ikpFront', () => 5e4, (q, t) => { const F = View.F, h = mine(F), w = h && View.of(h); if (!w) return; const { a, S, s } = ikpNow(F, h, w, F.t); for (const f of IKW.fronts) f(q, F.t, F, h, w, a, S, s); }); return r; };
  // ---------------------------------------------------------------- the picture that's still wet: where your blows on it land, and what they do to it
  const is = u => !!u && u.kind === 'arInkWet', c0 = View.contactAt; View.contactAt = function (a) { return is(a.target) ? { x: a.target.x - 3, y: a.target.y - (a.target.pickY || 30) } : c0.apply(this, arguments); };
  const on0 = View.on; View.on = function (e) {
    if (e.type === 'fxBlocked' && is(e.unit)) return;          // (paint can't burn or bleed, and nobody needs to be told on every hit)
    const r = on0.apply(this, arguments), F = this.F, u = mine(F); if (!u) return r; const T = e.t ?? F.t, A = IKW.aim;
    if (e.type === 'ikpWetHit') { const w = ikpWet(F), K = w && w.ikK; IKW.hit = { k: K, t: T }; if (w) { Sfx.play(SOUNDS.ikpWetS ? 'ikpWetS' : 'ikSplat', 0); for (let i = 0; i < 7; i++) Fx.kind('ikpFlyK', { x: w.x + 10 * (hash2(i, 1, T * 60 | 0) - 0.5), y: w.y - w.pickY, vx: 110 * (hash2(i, 2, T * 60 | 0) - 0.3), vy: -60 - 110 * hash2(i, 3, T * 60 | 0), r: 1.5 + 2.5 * hash2(i, 4, 7), fy: w.y + 8 * hash2(i, 5, 7), look: IKW.black ? 'white' : K === 'sun' ? 'sun' : 'ink', t0: T, life: 0.7 }); } }
    if (e.type === 'ikpSpoil') { const w = ikpWet(F); IKW.sp = { t: T + 0.1, i: 0, k: e.k, look: A && A.k === e.k ? A.look : 'ink' }; Sfx.play(SOUNDS.ikpRunS ? 'ikpRunS' : 'ikDrip', 0.1); if (w) this.num(w, w.x, w.y - w.pickY - 16, 'SPOILED', 'note', T + 0.12, {}); this.shake = { t0: T, amp: 3, dir: 0, len: 0.25 }; }
    if (e.type === 'ikpClean') Sfx.play('ikCloth', 0.1); return r;
  };
  // (it gets up on her turn, so the card says that's when it acts. It has no stagger)
  { const go = () => { const d0 = Menu.drawTarget; Menu.drawTarget = function (w, m, t) { const F = App.F, h = is(w) && ikpHer(F); if (!h) return d0.apply(this, arguments); const p0 = this.predict, f0 = F.forecast, g0 = w.stagMax; this.predict = (q, v) => { const o = w.off; w.off = false; try { return p0.call(this, q, w); } finally { w.off = o; } }; F.forecast = function () { return f0.apply(this, arguments).map(q => (q === h ? w : q)); }; w.stagMax = 0; try { return d0.call(this, w, m, t); } finally { this.predict = p0; F.forecast = f0; w.stagMax = g0; } }; }; if (typeof Menu !== 'undefined') go(); else if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (typeof Menu !== 'undefined') go(); }); }
  // its plate: the name of what it's going to be, and how much it takes to spoil it. A thick one has no bar, it shines instead
  const IKP_PL = { tiger: [344, 205], carp: [404, 300], crane: [262, 100], snake: [558, 280], sun: [196, 128] };
  const plate = t => {
    const F = App.F, u = F && ikpHer(F), w = F && ikpWet(F); if (!u || !w || u.down || F.over || F.act || !u.ikpP || typeof UI === 'undefined') return; const g = UI.g; for (const [k, red] of [[u.ikpP.w, false], [u.ikpP.r, true]]) { if (!k || (!red && u.ikpP.spoiled)) continue; const thick = red || u.ikpP.thick, A = IKP_PL[k], p = View.toUI(A[0], A[1]), n = IKP_NAME[k].toUpperCase().replace('UNFINISHED ', thick ? 'THICK ' : 'WET '), W = Math.max(uiTextW(n) + 14, 62), x = clamp(p.x - W / 2, 6, UW - W - 6), y = p.y; slab(g, x, y, W, thick ? 13 : 19, 5, red ? 'rgba(52,8,12,0.88)' : 'rgba(12,9,20,0.86)'); uiText(n, x + W / 2 - uiTextW(n) / 2, y + 9, { color: thick ? '#f2c860' : '#f4efe2' }); if (!thick) { const h = clamp(w.hp / w.hpMax, 0, 1); uiBox(x + 7, y + 12, W - 14, 3, '#3a3444'); uiBox(x + 7, y + 12, Math.round((W - 14) * h), 3, '#d8d2e4'); } void t; }
  };
  // (js/main.js comes later than this on the page)
  const late = f => { if (!f() && typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', f); };
  late(() => { if (typeof drawAimMarks !== 'function') return false; const m0 = drawAimMarks; drawAimMarks = function (t) { const r = m0.apply(this, arguments); plate(t); return r; }; return true; });
  late(() => { if (typeof MENU2 === 'undefined' || !MENU2.corners) return false; const m0 = MENU2.corners; MENU2.corners = function (u, w) { const v = is(u) && View.of(u); if (!v) return m0.apply(this, arguments); const s = { x: v.x, y: v.y, tag: v.tag }; v.x = u.x; v.y = u.y; v.tag = { x: u.x, y: u.y - (u.pickY || 30) * 1.9 - 12 }; try { return m0.apply(this, arguments); } finally { v.x = s.x; v.y = s.y; v.tag = s.tag; } }; return true; });
}
