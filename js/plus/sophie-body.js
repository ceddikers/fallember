'use strict';
// SOPHIE'S BODY (2026-12-28, docs/plan/100-every-move-again-sophie.md). The user: "Her character model itself should do various things for each move, I'd
// prefer if she did more than just stand and chant if there's ever a chance". js/mage.js draws her from the front, standing or in a lunge. This adds what a
// turn, a leap or a kick needs: she can be turned all the way round (her back, her sides), her legs go where they're put, and her skirt opens as she spins.
// Her look is js/mage.js's: the same letters and colours, the same head, hair, sleeves and book. Nothing here is used unless a pose asks for it.
//
//   tn     how far she's turned, in degrees: 0 as always, 90 her other side, 225 her back, 360 round again. Arms, book, bow and hair all go round with her
//   flr    how far her skirt has opened, 0 .. 1
//   fRx, fRy, fRa   her near foot, from the ground under her, and how far it points down (0 flat, 90 on its toes). fLx, fLy, fLa: the far one
//   kR, kL          which way the knee goes: 1 forward, -1 back
//   legs   1: the legs are where the numbers above say, even if nothing else is different
//   eye    1: her eyes shut, happily
//   nob    1: no book (it's somewhere else)
//
// It's loaded before js/outfits.js, so her other clothes go on over all of it.
const SoBody = {
  LEG: { tn: 0, flr: 0, fRx: -4.5, fRy: 0, fRa: 0, fLx: 3, fLy: 0, fLa: 0, kR: 1, kL: 1, legs: 0, eye: 0, nob: 0, jy: 0, roll: 0, piv: 20, dz: 0 },
  val(p, k) { const v = p[k]; return v == null ? this.LEG[k] : v; },
  // does this pose need any of it?
  on(p) { const n = ((this.val(p, 'tn') % 360) + 360) % 360; return this.val(p, 'legs') > 0.5 || (n > 20 && n < 340) || this.val(p, 'flr') > 0.07; },
  // round the line through her middle: x to the side, z toward us
  rot(x, z, tn) { const a = tn * D2R, c = Math.cos(a), s = Math.sin(a); return { x: x * c - z * s, z: x * s + z * c }; },
  view(tn) { return Math.round((((tn % 360) + 360) % 360) / 45) % 8; },
};

// ---------------------------------------------------------------- her from the other sides, in js/mage.js's letters
MAGE.head.N = [
  '......2..3......',
  '....2233432.....',
  '...234444432....',
  '..23445554432...',
  '.2344555554432..',
  '.23445555554432.',
  '1234455555544321',
  '1234455445544321',
  '1233445445443321',
  '1233444444434321',
  '1223344334433221',
  '1223343443433221',
  '.12233433343321.',
  '.12233343334221.',
  '..122333433221..',
  '..12.233432.21..',
  '...1..2332..1...',
  '......2..2......',
];
MAGE.head.NE = [
  '......2...3.....',
  '....22332342....',
  '...2344444322...',
  '..2344555554432.',
  '.23445555555443.',
  '.23445555555554.',
  '1234455555555443',
  '1234455445554443',
  '123344544544443.',
  '12334444344434S.',
  '1223344334443SS.',
  '1223343333443bs.',
  '.122334333432as.',
  '.12233343333.a..',
  '..1223334332....',
  '..12.2334321....',
  '...1..23322.....',
  '......1..2......',
];
MAGE.torsoN = [
  '.....qtttq......',
  '...rtvvvvvtr....',
  '..rtvvvtvvvtrq..',
  '.qrtvvvtvvvtrrq.',
  '.gGrtvvtvvttrGg.',
  '..gGGGtttGGGGg..',
  '..qrtttrtttrrq..',
  '..qrttvrvttrq...',
  '..kKJJJJJJKKk...',
  '..kKKJJJJKKkk...',
];
MAGE.torsoE = [
  '......qtvg......',
  '....rtvvvgKg....',
  '...rtvvvvvgGt...',
  '...rtvvvvvvgt...',
  '...gGrvvvvtgG...',
  '....gGGGttGGg...',
  '....qrtvvttrq...',
  '....qrtvvtrq....',
  '....kKJJXJKk....',
  '....kKJJJJKk....',
];
SoBody.flip = rows => rows.map(r => (r + '................').slice(0, 16).split('').reverse().join(''));
// her eyes shut: two little lines, curved up
SoBody.shut = rows => {
  const e = rows.findIndex(r => r.includes('e')); if (e < 0) return rows;
  return rows.map((r, j) => {
    if (j === e) return r.replace(/e/g, 'e').replace(/i/g, 'e');
    if (j === e + 1) { const L = r.split(''), up = rows[e]; for (let i = 0; i < L.length; i++) if (L[i] === 'i') { L[i] = 'S'; if (L[i - 1] === 'S' || L[i - 1] === 's') L[i - 1] = 'e'; if (/[Sbs]/.test(L[i + 1] || '') && up[i + 1] !== '.') L[i + 1] = 'e'; } return L.join(''); }
    return r;
  });
};
SoBody.heads = {};
SoBody.head = function (n, eye) {
  const k = n + (eye ? 's' : ''); if (this.heads[k]) return this.heads[k];
  const base = { SE: 'SE', S: 'S', E: 'E', N: 'N', NE: 'NE', SW: 'SE', W: 'E', NW: 'NE' }[n]; let r = MAGE.head[base]; if (eye) r = this.shut(r); if (/W/.test(n)) r = this.flip(r); return (this.heads[k] = r);
};
SoBody.V8 = ['SE', 'S', 'SW', 'W', 'NW', 'N', 'NE', 'E'];
// where the front of her dress is as she turns: 0 toward us, + to the right (degrees). From the front she's a little toward the right, as she's drawn
SoBody.FRONT = [6, -2, -14, -72, -128, -182, -236, -290, -354];
SoBody.front = function (tn) { const n = (((tn % 360) + 360) % 360) / 45, i = Math.floor(n); return lerp(this.FRONT[i], this.FRONT[i + 1], n - i); };

// ---------------------------------------------------------------- where everything is
{
  const rig0 = mageRig;
  // eslint-disable-next-line no-global-assign
  mageRig = function (p) {
    if (!SoBody.on(p)) return rig0(p);
    const B = SoBody, v = k => B.val(p, k), tn = v('tn'), i = B.view(tn), turned = i !== 0;
    const drop = Math.round(p.drop), body = Math.max(-2, drop), c = Math.cos(tn * D2R), lean = Math.round(p.lean * c), R = (x, y, z, k) => { const r = B.rot(x, z, tn); return { x: r.x + lean * k, y: y + body + (r.z - z) * 0.1, z: r.z }; };
    const sR = R(-4, -19, 2.4, 0.8), sL = R(4, -21, -2.4, 0.8), hand = R(p.rHx, p.rHy, 4, 0.6), handL = R(p.lHx, p.lHy, -4, 0.6), elR = R(p.rEx, p.rEy, 4, 0.7), elL = R(p.lEx, p.lEy, -4, 0.7);
    const book = R(p.bx, p.by, p.sb > 0.5 ? -4 : 4, 0.6), r = (p.br || 0) * D2R * (c < 0 ? -1 : 1), ux = { x: Math.cos(r), y: Math.sin(r) }, uy = { x: -Math.sin(r), y: Math.cos(r) };
    const crystal = p.bo > 0.45 ? { x: book.x - uy.x * 5, y: book.y - uy.y * 5 } : book, view = turned ? B.V8[i] : ['SE', 'E', 'S'][clamp(Math.round(p.look), 0, 2)];
    const headX = -8 + lean + (/^E$/.test(view) ? 1 : /^W$/.test(view) ? -1 : 0), headY = -39 + body, t = R(-3.6, -36, -3.6, 1), s = R(-5, -14, -5, 0.2);
    if (!turned) { const T = MAGE.tie[view]; t.x = headX + T[0]; t.y = headY + T[1]; }
    // her legs: from the hip to where the foot is, the knee where the two bones meet
    const leg = (hx, z, fx, fy, fa, kb) => {
      const H = { x: hx + p.lean * 0.15, y: -11.5 + body }, a = 6.2, b = 6.8; let dx = fx - H.x, dy = Math.min(fy, 0) - 1.6 - H.y, d = Math.hypot(dx, dy) || 1; if (d > a + b - 0.1) { const k = (a + b - 0.1) / d; dx *= k; dy *= k; d = a + b - 0.1; }
      const m = clamp((a * a - b * b + d * d) / (2 * d), -a, a), h = Math.sqrt(Math.max(0, a * a - m * m)) * kb, F = { x: H.x + dx, y: H.y + dy }, K = { x: H.x + dx / d * m + dy / d * h, y: H.y + dy / d * m - dx / d * h }, q = fa * D2R, T = { x: F.x + Math.cos(q) * 2.9, y: F.y + 1 + Math.sin(q) * 2.6 };
      return [H, K, F, T].map(o => { const w = B.rot(o.x, z, tn); return { x: w.x, y: o.y + (w.z - z) * 0.1, z: w.z }; });
    };
    return { sit: false, drop, lunge: false, lean, Lh: 15, body, sR, sL, hand, handL, elR, elL, book, ux, uy, crystal, view, headX, headY, tieAt: { x: t.x, y: t.y }, sashAt: { x: s.x, y: s.y },
      x: true, tn, i, turned, tieZ: turned ? t.z : -3, sashZ: turned ? s.z : -3, legR: leg(-1.8, 2, v('fRx'), v('fRy'), v('fRa'), v('kR')), legL: leg(1.8, -2, v('fLx'), v('fLy'), v('fLa'), v('kL')) };
  };

  // ---------------------------------------------------------------- drawing her
  const A = ART.mage, draw0 = A.draw, cloth0 = A.cloth;
  // the skirt: a cone of cloth round her, its folds and its cream front going round with her. hem: how it hangs (o.kick leans it after a leg)
  const skirt = (G, p, ch) => {
    const f = clamp(SoBody.val(p, 'flr'), 0, 1), front = SoBody.front(G.tn) * D2R, wy = -13 + G.body, fall = clamp((G.body - 1) * 0.5, 0, 5), hy = Math.round(-6 + fall - 3.4 * f), w0 = 5, w1 = 8 + 7.5 * f, ry = 0.7 + 2.6 * f;
    // a knee that comes up takes the cloth with it
    const kn = [G.legR[1], G.legL[1]].map(k => ({ x: k.x, up: clamp((-5 + G.body * 0.5) - k.y, 0, 7) })), H = Math.max(3, hy - wy), cols = { c: ch.c, C: ch.C, d: ch.d, D: ch.D }, cx = G.lean * 0.12;
    prPart();
    for (let y = wy; y <= hy + Math.ceil(ry) + 2; y++) for (let x = Math.floor(cx - w1 - 5); x <= Math.ceil(cx + w1 + 5); x++) {
      let k = clamp((y - wy) / H, 0, 1), w = lerp(w0, w1, Math.pow(k, 0.85 - 0.3 * f)); let lift = 0; for (const q of kn) { const d = Math.abs(x - q.x); if (q.up > 0 && d < 6) lift = Math.max(lift, q.up * (1 - d / 6)); if (q.up > 1.5 && k > 0.2) { const s = Math.abs(q.x - cx) + 3 - w; if (s > 0 && Math.sign(x - cx) === Math.sign(q.x - cx)) w += s * Math.min(1, k * 1.6); } }
      const u = (x + 0.5 - cx) / w; if (Math.abs(u) >= 1) continue;
      const edge = hy + ry * Math.sqrt(1 - u * u) - lift * 0.75 + (f > 0.15 ? Math.sin((Math.asin(u) - front) * 5) * 0.9 * f : 0), row = Math.round(edge) - y; if (row < -1) continue;
      const th = Math.asin(u), al = Math.atan2(Math.sin(th - front), Math.cos(th - front)), pw = 0.36 + 0.05 * k, pan = Math.abs(al) < pw, rim = Math.abs(al) >= pw && Math.abs(al) < pw + 1.25 / Math.max(4, w);
      let c;
      if (row === -1) { const n = Math.sin(al * 13); c = n > 0.5 ? ch.v : n > -0.2 ? ch.t : n > -0.75 ? ch.r : ch.q; if (Math.abs(u) > 0.93) c = ch.q; }          // (the frill)
      else if (pan) c = al < -pw * 0.45 ? ch.r : al < pw * 0.5 ? ch.t : ch.v;
      else if (row === 0) c = u > 0.75 || Math.sin(al * 7) < -0.6 ? ch.g : ch.G;
      else if (rim) c = ch.g;
      else {
        const fo = Math.cos(al * 7 + k * 0.7), l = 0.5 * fo * (0.3 + 0.7 * k) - 0.62 * (u + 0.25) + 0.12; c = Math.abs(u) > 0.93 ? cols.c : l > 0.34 ? cols.D : l > -0.12 ? cols.d : l > -0.6 ? cols.C : cols.c;
      }
      prDot({ x: x + 0.1, y: y + 0.1 }, c);
    }
  };
  // a leg: cream stocking to the knee, a tall brown boot with a cream cuff
  const leg = (L, near, ch) => {
    const [H, K, F, T] = L, br = near ? { d: ch.o, m: ch.O, l: ch.Q, h: ch.Q, sep: ch.o } : { d: ch.o, m: ch.O, l: ch.O, h: ch.Q, sep: ch.o }, st = near ? { d: ch.r, m: ch.t, l: ch.v, h: ch.v, sep: ch.q } : { d: ch.q, m: ch.r, l: ch.t, h: ch.t, sep: ch.p };
    prPart(); prCap(H, K, 2.2, 1.8, st); const c = { x: lerp(K.x, F.x, 0.3), y: lerp(K.y, F.y, 0.3) };
    prPart(); prCap(c, F, 1.7, 1.55, br); prCap({ x: F.x, y: F.y + 0.5 }, T, 1.4, 1.05, br);
    prPart(); prCap(K, c, 1.8, 2.05, st); prDot({ x: c.x, y: c.y + 1 }, ch.g);
  };
  A.draw = function (p, st, o = {}) {
    if (!SoBody.on(p)) return SoBody.val(p, 'nob') > 0.5 || SoBody.val(p, 'eye') > 0.5 ? plain(this, p, st, o) : draw0.call(this, p, st, o);
    const ch = mageChars(), R = MAGE.R, G = mageRig(p), CL = o.cloth || clothRest(this.cloth(p, 0)), eye = SoBody.val(p, 'eye') > 0.5, nob = SoBody.val(p, 'nob') > 0.5, LB = lookBookR(R, Looks.of('mage'));
    prBegin(-64, -90, 64, 22);
    const arm = near => {
      const s = near ? G.sR : G.sL, e = near ? G.elR : G.elL, h = near ? G.hand : G.handL, lit = G.turned ? h.z >= s.z - 1 : near, W = lit ? R.sleeve : R.far, m = { x: lerp(e.x, h.x, 0.62), y: lerp(e.y, h.y, 0.62) + 0.8 };
      prPart(); prCap(s, e, 1.7, 1.6, W); prEll({ x: s.x, y: s.y - 0.3 }, 2.1, 1.8, W); const L = Math.hypot(h.x - e.x, h.y - e.y) || 1, ux = (h.x - e.x) / L, uy = (h.y - e.y) / L;
      prPart(); prEll({ x: m.x + ux * 0.6, y: m.y + uy * 0.6 }, 2.4, 2.4, R.cuff, 0.4); prPart(); prCap(e, { x: m.x - ux * 0.5, y: m.y - uy * 0.5 }, 1.7, 2.5, W); prPart(); prEll(h, 1.3, 1.2, lit ? R.hand : R.handF);
    };
    const tails = () => { prPart(); prRibbon(CL.sash, 1.2, 1.8, R.sash, { phase: 1.3 }); prPart(); prRibbon(CL.sash2, 1.1, 1.6, R.sash, { phase: 2.6 }); };
    const hair = () => { prPart(); prRibbon(CL.hair2, 2.6, 1.6, R.hair, { phase: 2.9 }); prPart(); prRibbon(CL.hair, 3.2, 2.0, R.tail, { phase: 0.6 }); prPart(); prRibbon(CL.ribbon, 1.4, 1.9, R.ribbon, { phase: 2.2 }); prPart(); prRibbon(CL.ribbon2, 1.2, 1.6, R.ribbon, { phase: 0.9 }); };
    const bow = () => {          // (the bow at her back: from behind both loops show, from the side one)
      const b = G.sashAt, w = G.turned ? Math.abs(Math.cos((G.tn - 45) * D2R)) : 0.55, s = Math.sign(b.x) || -1;
      if (w > 0.7) { for (const d of [-1, 1]) { prPart(); prEll({ x: b.x + d * 3.6, y: b.y - 1.4 }, 3.4, 2.4, R.sash); } } else { prPart(); prEll({ x: b.x + s * 2.6, y: b.y - 3.2 }, 3.3, 2.3, R.sash); prPart(); prEll({ x: b.x + s * 2.2, y: b.y + 1 }, 2.8, 2.1, R.sash); }
      prPart(); prEll({ x: b.x, y: b.y - 1 }, 1.4, 1.4, R.sash);
    };
    const armZ = near => (G.turned ? (near ? G.hand.z + G.elR.z : G.handL.z + G.elL.z) / 2 : near ? 5 : -5), bookZ = G.turned ? G.book.z : p.sb > 0.5 ? -4 : 4, back = G.tieZ < 0, sashBack = G.sashZ < 0.5;
    if (sashBack) tails(); for (const n of [false, true]) if (armZ(n) < 0) arm(n); if (bookZ < 0 && !nob && !o.noBlade) mageBook(G, p, LB); if (back) hair();
    // legs, skirt, body
    const legs = [[G.legL, false], [G.legR, true]].sort((a, b) => a[0][2].z - b[0][2].z); for (const [L, n] of legs) leg(L, n, ch); skirt(G, p, ch);
    const i = G.i, tor = i === 7 ? MAGE.torsoE : i === 3 ? (MAGE.torsoW = MAGE.torsoW || SoBody.flip(MAGE.torsoE)) : i > 3 && i < 7 ? MAGE.torsoN : i === 2 ? SoBody.flip(MAGE.torso) : MAGE.torso, sx = i === 4 ? -1 : 0;
    for (let j = 0; j < 10; j++) { prPart(); prArt([tor[j]], ch, -8 + sx + (j < 8 ? Math.round(G.lean * (1 - j / 9)) : 0), -23 + G.body + j); }
    if (sashBack) bow();
    const tip = Math.round(-p.tip * (Math.cos(G.tn * D2R) < -0.3 ? -1 : 1) / 8) * 8;
    if (!G.turned && p.fear > 0.5 && G.view === 'S') { prPart(); prArtRot(MAGE.head.Sfear, ch, G.headX, G.headY, tip, G.headX + 8, G.headY + 16); } else { prPart(); prArtRot(SoBody.head(G.view, eye), ch, G.headX, G.headY, tip, G.headX + 8, G.headY + 16); }
    if (!sashBack) { bow(); tails(); } if (!back) hair();
    // the rose by the tie of her hair
    const fx = { SE: [3.2, 1.6], E: [2.4, 1.8], S: [3.4, 1.6], SW: [12.8, 1.6], W: [13.6, 1.8], N: [6.2, 2.2], NE: [4.2, 2.0], NW: [11.8, 2.0] }[G.view], tt = tip * D2R, fc = { x: G.headX + 8 + (fx[0] - 8) * Math.cos(tt) - (fx[1] - 16) * Math.sin(tt), y: G.headY + 16 + (fx[0] - 8) * Math.sin(tt) + (fx[1] - 16) * Math.cos(tt) };
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - 0.4; prPart(); prEll({ x: fc.x + Math.cos(a) * 1.1, y: fc.y + Math.sin(a) * 1.0 }, 1.0, 0.9, R.rose); } prPart(); prDot({ x: fc.x, y: fc.y }, R.rose.h);
    if (bookZ >= 0 && !nob) mageBook(G, p, LB); for (const n of [false, true]) if (armZ(n) >= 0) arm(n);
    if (p.palm > 0.3 && armZ(false) > -6) { const h = G.handL; prDot({ x: h.x + 0.5, y: h.y - 1.5 }, p.palm > 0.75 ? R.crystal.h : R.crystal.l); if (p.palm > 0.75) prDot({ x: h.x + 1.5, y: h.y - 2.5 }, R.crystal.l); }
    sprKeep(st, true, o.tint, '#fff0e0');
  };
  // as she's always drawn, but without the book in her hands, or with her eyes shut
  const plain = (me, p, st, o) => {
    const b0 = mageBook, h0 = MAGE.head, eye = SoBody.val(p, 'eye') > 0.5; if (SoBody.val(p, 'nob') > 0.5) mageBook = () => {}; if (eye) MAGE.head = Object.assign({}, h0, { SE: SoBody.head('SE', true), E: SoBody.head('E', true), S: SoBody.head('S', true) });
    try { return draw0.call(me, p, st, o); } finally { mageBook = b0; MAGE.head = h0; }
  };
  // her hair and ribbons go round with her, and fly out as she spins
  A.cloth = function (p, t) {
    const C = cloth0.call(this, p, t); if (!SoBody.on(p)) return C; const G = mageRig(p), f = clamp(SoBody.val(p, 'flr'), 0, 1), s = clamp(G.tieAt.x - G.lean, -5, 5), b = clamp(G.sashAt.x, -7, 7);
    const D = (k, d, dr, fl) => { const c = C[k]; c.dir = 90 - d * (1 + 0.45 * f) + (G.turned ? 0 : (c.dir - 148) * 0.3); c.droop = Math.max(0, dr - fl * f); c.front = 60; c.bend = 62; };
    if (G.turned || f > 0.07) { D('hair', s * 11.6, 1, 0.8); D('hair2', s * 8, 1, 0.7); D('ribbon', s * 17, 0.42, 0.4); D('ribbon2', s * 14, 0.5, 0.45); for (const k of ['sash', 'sash2']) { const c = C[k]; c.dir = 90 - b * (3 + 9 * f); c.droop = Math.max(0, 0.25 - 0.2 * f); c.front = 60; c.at = { x: G.sashAt.x + (k === 'sash2' ? 2 : -1), y: G.sashAt.y + 1 }; } C.hair2.at = { x: G.tieAt.x, y: G.tieAt.y + 2 }; }
    else for (const k in C) C[k].front = Math.max(C[k].front || 0, 8);
    return C;
  };
}
