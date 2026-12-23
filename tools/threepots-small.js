'use strict';
// THREE POTS, the plain cards at work (2026-12-23). The user: "can we add some like smaller/less grand animations to the base cards too just so everything feels like it does something".
// So a plain card does its work with a small move too: it leans over and nips, throws a coal, sends a drop of light. Half the size and half the time of a special card's (threepots-legend.js,
// threepots-deeds.js), quiet, and it never leaves its place for long: a special card has to stay special.
//
//   WORK     one entry a card. Which of its works it has (cut, give, pull, self, sign, burn, reel) and which KIND of small move that is (threepots-deeds.js: nip, dart, toss, sip, flex, tug).
//            of: how each of them looks, drawn from the time alone, with the same names as there (under, over, item, land, hit). s: its sound
//            sign is for what changes no number: the Moth's light, the Ogre's stakes, the Rockjaw's chip. still: the card itself does not move for it
//   touch()  a plain card has landed: a little of its suit. go(): a plain Leaf is on its way to another pot
//   lights() where a Lantern Moth's light waits for your next card. It is there for as long as it waits
//   hold()   what a plain card does while you point at it or carry it: a few specks of its suit
// With reduced motion only the waiting light is left, and it does not move.
const TPSmall = (() => {
  const U = TPUI, F = TPFeel, LG = TPLegend, D = TPDeed, B = LG._, { CW, CH } = U, { DEFS } = TP, { suitsOf } = TP.parts, PI = Math.PI, TAU = PI * 2, { sin, cos, abs, floor, min, max, hypot, atan2 } = Math;
  const { C, h1, out, inn, c01, seg, px, al, full, poly, lined, disc, slash, ring, star, flames, bolt, crack, puff, burst, wing, fist, blade, spear, line, path, turn, coin, chip, plate, rise, fall } = B;
  const both = f => { for (const m of [-1, 1]) f(m); }, is = (id, s) => suitsOf(id).includes(s);

  // ================================================================ a few small brushes
  // two rows of teeth. o: how far open
  function fangs(x, y, w, o, K) { for (const m of [-1, 1]) for (let i = 0; i < 5; i++) { const f = (i - 2) / 2, l = m < 0 ? [12, 6, 7, 6, 12][i] : [6, 10, 5, 10, 6][i], X = x + f * w, Y = y + m * (8 + 12 * o - abs(f) * abs(f) * 3); lined([[X - w * 0.24, Y], [X + w * 0.24, Y], [X - f * 1.5, Y - m * l]], K[3], K[0]); poly([[X - w * 0.24, Y], [X, Y], [X - f * 1.5, Y - m * l]], K[4]); } }
  // a leaf, turning
  const leaf = (x, y, a, l, K = C.wind) => { lined(turn([[-l, 0], [-l * 0.2, -l * 0.55], [l, 0], [-l * 0.2, l * 0.55]], x, y, a), K[2], K[0]); line(x - cos(a) * l * 0.6, y - sin(a) * l * 0.6, x + cos(a) * l * 0.6, y + sin(a) * l * 0.6, K[3]); };
  // a speck of light with a short tail
  const mote = (x, y, a, K, r = 2.4, n = 4) => { for (let i = n; i > 0; i--) px(x - cos(a) * i * 4 - 1, y - sin(a) * i * 4 - 1, K[max(2, 5 - i)], i < 3 ? 3 : 2); disc(x, y, r + 2, K[0]); disc(x, y, r + 1, K[2]); disc(x, y, r, K[4]); };
  const coal = (x, y, a, p) => { for (let i = 3; i > 0; i--) px(x - cos(a) * i * 4 - 1, y - sin(a) * i * 4 - 1 - (floor(p * 20 + i) % 2), C.fire[4 - i], 2); disc(x, y, 4, C.fire[0]); disc(x, y, 3.2, C.fire[1]); disc(x - 0.5, y - 0.5, 2.2, C.fire[3]); px(x - 1, y - 1, C.fire[4]); };
  const lit = (x, y, u, k = 1, s = 1) => { const e = k * (u < 0.5 ? 1 : 1 - inn((u - 0.5) * 2)); if (e > 0.12) flames([[x - 6 * k, y, 11 * e, 7, s + 1], [x + 6 * k, y, 10 * e, 7, s + 5], [x, y + 1, 17 * e, 9, s + 9]], u, C.fire); };
  const rock = (x, y, a, r) => { lined(turn([[-r, -r * 0.3], [-r * 0.3, -r * 0.7], [r * 0.7, -r * 0.5], [r, r * 0.2], [r * 0.3, r * 0.7], [-r * 0.8, r * 0.5]], x, y, a), C.stone[2], C.stone[0]); poly(turn([[-r, -r * 0.3], [-r * 0.3, -r * 0.7], [r * 0.7, -r * 0.5], [0, -r * 0.1]], x, y, a), C.stone[3]); };
  const pile = X => ({ x: X.L.px(X.r.p) + X.L.pw / 2 - 18, y: X.L.mid - 4, s: 0.5 });          // (where the chips of its pot lie)
  const mine = (X, suit) => X.G.pots.flatMap(P => (P.open && !P.sealed ? P.sides[X.pl].filter(c => c !== X.me && is(c.id, suit)).map(c => ({ uid: c.uid })) : []));
  // a band of light round the foot of a card, going out from it
  const halo = (x, y, r0, r1, u, K) => { if (u >= 0.8) return; const r = lerp(r0, r1, out(u / 0.8)), c = u < 0.3 ? 4 : u < 0.55 ? 3 : 2, w = u < 0.3 ? 3 : u < 0.55 ? 2 : 1; let was = null; for (let i = 0; i <= 18; i++) { const a = i / 18 * PI, P = [x + cos(a) * r, y + sin(a) * r * 0.3]; if (was) line(...was, ...P, K[c], w); was = P; } };
  const gild = (h, u) => { halo(h.x, h.y + h.h * 0.36, h.w * 0.3, h.w * 0.5 + 5, u, C.gold); burst(h.x, h.y - h.h * 0.3, 5, u, C.gold, { v: 20, a: -PI / 2, sp: 2.2, w: 24, g: 24, s: h.i }); };

  // ================================================================ the cards
  // h: the place it works on. u: 0 to 1 from the moment it gets there. A: the whole piece of work, s seconds in. q: where the card is. src(X): what it works on, if the rules do not say it
  const WORK = {
    // ---------------------------------------------- Blades: each has its own way to cut
    b1: { cut: 'nip', of: { cut: { reach: 0.5, far: 48, s: 'claw', under(A, s, q) { const o = out(seg(s, 0.01, 0.08)) * (1 - inn(seg(s, A.last + 0.05, A.bd))); if (o > 0.08) both(m => wing(q.x + m * CW * q.s * 0.4, q.y - 4, 26 * o, m, 0.75 + 0.25 * sin(s * 34), C.violet, 4)); },          // (a short swoop)
      hit(h, u) { const n = h.n > 2 ? 3 : 2; for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * 9; spear(h.x + 9 + k, h.y - 14, h.x - 9 + k, h.y + 14, 3, (u - i * 0.07) * 1.2, C.violet); } } } } },
    b2: { cut: 'nip', pull: 'sip', of: { cut: { reach: 0.36, s: 'bite', over(A, s) { const h = A.T[0]; if (s > h.t - 0.08 && s < h.t + 0.13) fangs(h.x, h.y, 13, s < h.t ? 1 - inn((s - h.t + 0.08) / 0.08) : 0, C.bone); }, hit(h, u) { burst(h.x, h.y, 7, u, C.fire, { v: 28, g: 60 }); } },          // (a snap)
      pull: { s: 'howl', src: X => X.ally.filter(c => is(c.id, 'blade')).map(c => ({ uid: c.uid })), item(x, y, a, p) { mote(x, y, a, C.fire, 1.6, 5); }, land(h, u) { star(h.x, h.y, 9, u * 1.8, C.fire); } } } },          // (one for each of its pack)
    b3: { cut: 'dart', burn: 'dart', of: { cut: { s: 'flame', item(x, y, a, p, h) { flames([[x, y + 5, 13, 8, h.i + 2]], p, C.fire); }, hit(h, u) { lit(h.x, h.y + 10, u, 1, h.i); } },          // (a little fire out of his lantern, then one on the chips)
      burn: { s: 'flame', src: X => [{ at: pile(X) }], item(x, y, a, p) { flames([[x, y + 5, 11, 7, 4]], p, C.fire); }, hit(h, u) { lit(h.x, h.y + 6, u, 0.9, 3); if (u > 0.3) puff(h.x + 1, h.y - 6 - u * 9, 5, u, C.ash, 2); } } } },
    b4: { cut: 'nip', of: { cut: { reach: 0.5, far: 52, s: 'peck', over(A, s, q) { const h = A.T[0], k = inn(seg(s, h.t - 0.07, h.t)) - inn(seg(s, h.t + 0.05, h.t + 0.15)); if (k < 0.05) return; const a = atan2(h.y - q.y, h.x - q.x), r = CH * q.s * 0.36, l = (hypot(h.x - q.x, h.y - q.y) - r + 4) * k, x = q.x + cos(a) * r, y = q.y + sin(a) * r; lined(turn([[0, -6], [l * 0.5, -4], [l, 0], [l * 0.5, 2], [0, 6]], x, y, a), C.steel[1], C.steel[0]); poly(turn([[0, -6], [l * 0.5, -4], [l, 0], [0, -2]], x, y, a), C.steel[3]); line(x, y, x + cos(a) * l * 0.8, y + sin(a) * l * 0.8, C.steel[0]); },          // (one stab of a long beak)
      hit(h, u) { star(h.x, h.y, 11, u * 1.9, C.bone, 0.4); burst(h.x, h.y, 5, u, C.water, { v: 26 }); } } } },
    bCold: { cut: 'dart', of: { cut: { s: 'steel', item(x, y, a, p, h) { blade(x + cos(a) * 9, y + sin(a) * 9, a, 23, C.steel, h.i % 3); }, hit(h, u) { const a = atan2(h.dy, h.dx); spear(h.x - cos(a) * 15, h.y - sin(a) * 15, h.x + cos(a) * 15, h.y + sin(a) * 15, 3, u * 1.3, C.steel); star(h.x, h.y, 10, u * 2, C.steel, a); } } } },          // (one of its swords, and one more each time you play a Blade)
    bPick: { cut: 'dart', pull: 'sip', of: { cut: { s: 'coal', item(x, y, a, p) { coal(x, y, a, p); }, hit(h, u) { burst(h.x, h.y, 10, u, C.fire, { v: 32, g: 70 }); star(h.x, h.y, 8, u * 2.2, C.fire); } },          // (a hot coal at them, and one back out of what was cut before)
      pull: { s: 'coal', src: X => { const L1 = X.foe.filter(c => (X.lost[c.uid] || c).cut > 0); return L1.length ? [{ uid: L1.reduce((x, y) => (X.lost[y.uid].cut > X.lost[x.uid].cut ? y : x)).uid }] : []; }, item(x, y, a, p) { coal(x, y, a, p); }, land(h, u) { star(h.x, h.y, 11, u * 1.7, C.fire); burst(h.x, h.y, 6, u, C.fire, { v: 22 }); } } } },

    // ---------------------------------------------- Cups: something small goes to each of your cards
    c1: { give: 'toss', sign: 'toss', of: { give: { s: 'plip', item(x, y, a) { mote(x, y, a, C.gold, 2.2); }, land: gild },
      sign: { still: true, s: 'plip', src: X => { const n = X.P.sides[X.pl].length; if (X.a.t !== 'play' || n >= X.L.n) return []; const [x, y] = seat(X.L, X.r.p, X.pl, n); soon[X.r.p * 2 + X.pl] = Proto.t + X.t + 0.18; return [{ at: { x, y, s: 1 } }]; }, item(x, y, a) { mote(x, y, a, C.gold, 2.6, 6); }, hit(h, u) { star(h.x, h.y, 12, u * 1.6, C.gold); } } } },          // (its light goes to where your next card will lie, and waits there)
    c2: { give: 'toss', sign: 'toss', of: { give: { s: 'grain', item(x, y, a, p, h) { for (let i = 0; i < 4; i++) { const w = p * 9 + i * 1.6; px(x + cos(w) * 5 - 1, y + sin(w) * 4 - 1, C.straw[0], 5); px(x + cos(w) * 5, y + sin(w) * 4, C.straw[3 + i % 2], 3); } }, land: gild },
      sign: { still: true, s: 'ching', life: 0.4, src: X => (X.a.t === 'play' ? [{ uid: X.me.uid }] : []), over(A, s) { const p = s / 0.42; if (p < 1) coin(A.hx, A.hy - CH * A.z * 0.42 - sin(p * PI) * 19, 4, p * 14); }, hit() {} } } },          // (a coin tossed up: one more if you win here)
    c3: { give: 'toss', of: { give: { s: 'mend', life: 0.44, item(x, y, a, p) { mote(x, y, a, C.gold, 1.6, 4); leaf(x, y - 1, p * 8, 5.5, C.straw); },          // (a cut on a card is drawn shut)
      land(h, u) { if (h.n < 2) { gild(h, u); return; } const k = 1 - out(c01(u / 0.55)), P = []; for (let i = 0; i <= 6; i++) { const f = i / 6 - 0.5; P.push([h.x + f * 32, h.y - f * 24 + (i % 2 ? 3 : -3)]); } if (u < 0.9) { path(P, C.gold[1], 4); path(P, C.gold[u < 0.5 ? 4 : 3], 2); for (const i of [1, 3, 5]) if (u > i * 0.07) { const [x, y] = P[i]; line(x - 4, y - 5, x + 4, y + 5, C.gold[4], 1); } } if (k > 0.1) both(m => px(h.x + m * 16 * k, h.y - m * 12 * k, C.gold[4], 3)); burst(h.x, h.y, 6, u, C.gold, { v: 24, a: -PI / 2, sp: 2.6, w: 26, g: 10 }); } } } },
    c4: { give: 'toss', sign: 'flex', of: { give: { s: 'grain', item(x, y, a, p, h) { puff(x, y, 5, 0.1 + p * 0.3, C.bone, h.i); }, land(h, u) { puff(h.x - 6, h.y + 8, 7, u, C.bone, h.i); puff(h.x + 7, h.y + 5, 6, u, C.bone, h.i + 3); gild(h, u); } },
      sign: { still: true, s: 'mill', life: 0.5, src: X => (X.a.t === 'play' ? [{ uid: X.me.uid }] : []), hit() {}, over(A, s) { const e = out(c01(s / 0.08)) * (1 - inn(seg(s, 0.46, 0.58))), r = 14 * e, x = A.hx, y = A.hy + 5; if (r < 3) return; disc(x, y + 2, r + 1, C.stone[0]); disc(x, y + 2, r, C.stone[1]); disc(x, y, r + 1, C.stone[0]); disc(x, y, r, C.stone[2]); disc(x - 1, y - 1, r * 0.86, C.stone[3]); disc(x, y, r * 0.8, C.stone[2]); for (let i = 0; i < 8; i++) { const w = i / 8 * TAU + out(c01(s / 0.5)) * 3.4; line(x + cos(w) * r * 0.34, y + sin(w) * r * 0.34, x + cos(w + 0.35) * r * 0.86, y + sin(w + 0.35) * r * 0.86, C.stone[i % 2 ? 1 : 0], 1); } disc(x, y, r * 0.24, C.stone[0]); } } } },          // (the stone turns once: it wins the ties here)
    cLamp: { give: 'toss', pull: 'sip', of: { give: { s: 'plip', item(x, y, a) { mote(x, y, a, C.gold, 2.2, 5); }, land: gild },
      pull: { s: 'lamp', src: X => mine(X, 'cup'), item(x, y, a) { mote(x, y, a, C.gold, 2.2, 5); }, land(h, u) { star(h.x, h.y, 10, u * 1.8, C.gold); } } } },          // (a light from each of your other Cups)
    cFire: { give: 'toss', of: { give: { s: 'coal', item(x, y, a, p, h) { if (h.n > 1) flames([[x, y + 5, 14, 9, h.i + 3]], p, C.fire); else coal(x, y, a, p); }, land(h, u) { if (h.n > 1) lit(h.x, h.y + h.h / 2 - 2, u, 1.2, h.i); else gild(h, u); } } } },          // (a flame for the small ones, a coal for the rest)

    // ---------------------------------------------- Leaves: as they come down in another pot
    l2: { self: 'flex', of: { self: { s: 'gust', life: 0.44, hit(h, u) { for (let i = 0; i < 3; i++) { const v = u - i * 0.13; if (v > 0) halo(h.x, h.y + h.h * (0.42 - v * 0.75), h.w * 0.42, h.w * 0.5 + 9, v, C.wind); } } } } },          // (the wind gets under it)
    l3: { cut: 'nip', of: { cut: { reach: 0.62, far: 58, s: 'hoof', under(A, s, q) { const h = A.T[0]; for (let i = 0; i < 4; i++) { const u = seg(s, 0.06 + i * 0.02, 0.3 + i * 0.03), k = (i % 2 ? 1 : -1) * 9; if (u > 0 && u < 1) puff(A.hx + h.dx * i * 9 - h.dy * k, A.hy + h.dy * i * 9 + h.dx * k + CH * 0.2, 7 - i, u, C.ash, i); } },          // (head down, a short run, and up with the tusks)
      hit(h, u) { const d = h.dy < 0 ? 1 : -1; both(m => slash(h.x + m * 5, h.y + d * 4, 15, m > 0 ? 0.9 * d : PI - 0.9 * d, m > 0 ? -1.3 * d : PI + 1.3 * d, 5, u * 1.1, C.bone)); star(h.x, h.y, 13, u * 2, C.bone, 0.3); } } } },
    l4: { reel: 'tug', of: { reel: { s: 'fog', over(A, s) { const h = A.T[0], u = s / 0.42; for (let i = 0; i < 5; i++) puff(h.x - 4 + (i - 2) * 5, h.y + 5 + (i % 2) * 5, 6, 0.1 + u * 0.9, C.moon, i); if (s > h.t - 0.1 && s < h.t + 0.12) fangs(h.x - 1, h.y, 7, s < h.t ? (h.t - s) * 7 : 0, C.bone); }, hit() {} } } },          // (teeth out of the fog where it came from: they have a chip)
    l5x: { self: 'flex', of: { self: { s: 'hatch', life: 0.56, under(A, s, q) { const o = out(seg(s, 0.03, 0.14)) * (1 - inn(seg(s, A.bd - 0.08, A.bd))); if (o > 0.08) both(m => wing(q.x + m * CW * q.s * 0.4, q.y - 4, 30 * o, m, 0.8 + 0.2 * sin(s * 26), [C.fire[0], C.fire[1], C.fire[2], C.fire[3], C.gold[3]], 4)); }, hit(h, u) { const e = u < 0.4 ? 1 : 1 - (u - 0.4) / 0.6, L = []; for (let i = 0; i < 5; i++) L.push([h.x + (i - 2) * 9, h.y + h.h / 2 + 2, (13 + h1(i, 2) * 10) * e, 9, i + 3]); if (e > 0.1) flames(L, u, C.fire); burst(h.x, h.y, 12, u, C.fire, { v: 44, g: 60 }); } } } },          // (out of its shell, and its wings open)
    lToad: { give: 'toss', leaps: true, of: { give: { s: 'splash', arc: 'hop', item(x, y, a, p) { disc(x, y, 4, C.fire[0]); disc(x, y, 3, C.fire[2]); disc(x - 0.5, y - 1, 1.6, C.fire[4]); px(x - cos(a) * 6, y - sin(a) * 6, C.fire[2], 2); }, land(h, u) { both(m => slash(h.x + m * 9, h.y + h.h * 0.3, 9, -PI / 2, m > 0 ? 0.5 : -PI - 0.5, 3, u * 1.2, C.fire)); burst(h.x, h.y + h.h * 0.3, 8, u, C.fire, { v: 32, a: -PI / 2, sp: 2.2, g: 60, s: h.i }); } } } },          // (it lands with a splash, and the others are warmed)
    lRam: { self: 'flex', answers: true, of: { self: { s: 'bolt', life: 0.4, hit(h, u) { const T = floor(u * 9), y = h.y - h.h * 0.42; if (u < 0.75 && T % 3 !== 2) { bolt(h.x - 15, y + 3, h.x + 15, y + 3, T, C.storm, 1, false); both(m => bolt(h.x + m * 15, y + 3, h.x + m * 25, y - 9, T + m + 4, C.storm, 1, false)); } star(h.x, y, 10, u * 2, C.storm); } } } },          // (another Leaf runs: a spark between its horns)

    // ---------------------------------------------- Stones: heavy, and slow to stir
    s3: { sign: 'toss', of: { sign: { s: 'shell', life: 0.62, src: X => { const L1 = X.ally.filter(c => !is(c.id, 'stone')); return L1.length ? [{ uid: L1.reduce((x, y) => (y.v > x.v ? y : x)).uid }] : []; }, item(x, y, a, p) { plate(x, y, 5, p * 4, 0); },          // (half a shell to each side of the one it guards)
      hit(h, u) { const e = u < 0.18 ? 1 - out(u / 0.18) : u > 0.75 ? (u - 0.75) * 2 : 0, rx = h.w * 0.5 + 3 + e * 12, ry = h.h * 0.5 + 2; if (u > 0.92) return; both(m => { for (const [d, c, w] of [[1, C.stone[0], 5], [0, C.stone[2], 3], [-1, C.stone[3], 1]]) { let was = null; for (let i = -5; i <= 5; i++) { const a = i / 5 * 1.15, P = [h.x + m * (cos(a) * rx + d), h.y + sin(a) * ry]; if (was) line(...was, ...P, c, w); was = P; } } for (const i of [-2, 0, 2]) { const a = i / 5 * 1.15; px(h.x + m * cos(a) * rx - 1, h.y + sin(a) * ry - 1, C.fire[u < 0.5 ? 3 : 2], 3); } }); } } } },
    s4: { sign: 'flex', of: { sign: { s: 'iron', life: 0.75, src: X => (X.a.t === 'play' ? [{ uid: X.me.uid }] : []), hit(h, u, A) { const b = A.box; if (!b) return; const n = 6; for (let i = 0; i < n; i++) { const e = out(c01((u - i * 0.025) / 0.14)) * (1 - inn(seg(u, 0.72 + i * 0.02, 0.95))), l = 13 * e; if (l < 1.5) continue; both(m => { const x = b.x + (m < 0 ? 3 : b.w - 3), y = b.y + b.h * (i + 0.8) / (n + 0.3) + 5; lined([[x - 3, y], [x, y - l], [x + 3, y]], C.steel[1], C.steel[0]); poly([[x - 3, y], [x, y - l], [x - 0.5, y]], C.steel[3]); }); } } } } },          // (stakes along both sides of the pot: no Leaf comes in or out)
    s5: { self: 'flex', answers: true, of: { self: { s: 'fist', over(A, s, q) { const h = A.T[0], k = s < h.t ? inn(s / h.t) : 1 - out(seg(s, h.t, h.t + 0.1)) * 0.35, gone = seg(s, h.t + 0.18, h.t + 0.28); if (gone >= 1) return; both(m => fist(q.x + m * (33 - 24 * k + gone * 8), q.y - 5, 0.5, -m, C.stone, 1)); }, hit(h, u) { star(h.x, h.y - 5, 14, u * 2, C.fire); burst(h.x, h.y - 5, 8, u, C.stone, { v: 32, g: 80 }); } } } },          // (they cut a friend of its: fist into fist)
    s6: { sign: 'sip', of: { sign: { s: 'chew', src: X => [{ at: { x: X.cx, y: X.pl ? X.L.ty - 8 : X.L.ty + X.L.th + 8, s: 0.5 } }], item(x, y) { chip(x, y, 2, 4.5); }, over(A, s, q) { const h = A.T[0]; if (s > h.t - 0.13 && s < h.t + 0.17) fangs(q.x, q.y + 6, 12, s < h.t ? 0.6 - 0.6 * inn(seg(s, h.t - 0.05, h.t)) : 0.2 * abs(sin((s - h.t) * 40)), C.steel); }, land(h, u) { burst(h.x, h.y + 3, 9, u, C.gold, { v: 30, g: 90 }); } } } },          // (the chip never gets to the pot)
    sCairn: { pull: 'sip', of: { pull: { s: 'rock', src: X => mine(X, 'stone'), item(x, y, a, p) { rock(x, y, p * 7, 6); }, land(h, u) { puff(h.x - 5, h.y + 4, 7, u, C.stone, h.i); burst(h.x, h.y, 5, u, C.stone, { v: 26, g: 70, s: h.i }); } } } },          // (a stone from each of the others)
    sMail: { self: 'flex', answers: true, of: { self: { s: 'steam', life: 0.56, hit(h, u) { for (let i = 0; i < 4; i++) puff(h.x + (i - 1.5) * 9 + sin(u * 6 + i) * 3, h.y - h.h * 0.3 - u * (16 + h1(i, 2) * 10), 7, c01(u * 1.05 - i * 0.03), C.moon, i); both(m => star(h.x + m * 6, h.y - h.h * 0.14, 7, u * 1.7, C.moon)); } } } },          // (three here: the armour fills)
  };

  // ================================================================ where the Moth's light waits
  const soon = {}, kept = {}, seat = (L, p, w, n) => { const q = L.slot(p, w, n, n + 1), z = L.zOf(n + 1); return [q[0] + CW * z / 2, q[1] + CH * z / 2]; };
  const glow = (x, y, t) => { const b = F.calm ? 0 : Math.round(sin(t * 2.6) * 2), k = F.calm ? 0 : floor(t * 5); al(0.25); disc(x, y + b, 11 + (k % 4 === 0 ? 1 : 0), C.gold[3]); al(0.5); disc(x, y + b, 7, C.gold[3]); full(); disc(x, y + b, 3.6, C.gold[2]); disc(x, y + b, 2.6, C.gold[4]); if (F.calm) return; for (let i = 0; i < 3; i++) { const a = t * 1.7 + i * TAU / 3; px(x + cos(a) * 13, y + b + sin(a) * 6, C.gold[3 + i % 2], i ? 1 : 2); } };
  function lights(G, L) { const t = Proto.t; B.use(UI.g); for (let p = 0; p < 3; p++) for (let w = 0; w < 2; w++) { const P = G.pots[p], k = p * 2 + w, K = kept[k], n = P.sides[w].length; if (K && t < K.t) { glow(K.x, K.y, t); continue; } if (!P.beacon || !P.beacon[w] || !P.open || P.sealed || G.over || n >= L.n || t < (soon[k] || 0)) continue; glow(...seat(L, p, w, n), t); } }
  // a card is played to where the light waits: it is there until the card has landed on it, d seconds from now
  function take(L, p, w, n, d) { const [x, y] = seat(L, p, w, n); kept[p * 2 + w] = { t: Proto.t + d, x, y }; F.later(d, () => { on.push({ k: 'took', t0: Proto.t, d: 0.36, x, y }); F.say('tpWee', 'lamp'); }); }

  // ================================================================ landing, and going
  let on = [], going = [];
  // b: the card. A little of its suit, and no more
  function touch(id, b) { if (F.calm) return; const suit = DEFS[id].suit; if (!LAND[suit]) return; on.push({ k: suit, t0: Proto.t, d: suit === 'stone' ? 0.46 : 0.36, x: Math.round(b.tx == null ? b.x : b.tx), y: Math.round(b.ty == null ? b.y : b.ty), w: CW * (b.tz || b.s), h: CH * (b.tz || b.s), n: DEFS[id].val }); F.say('tpTouch', suit); }
  const go = uid => { if (!F.calm) going.push({ uid, P: [], t0: Proto.t }); };
  const LAND = {
    blade(q, u, L) { if (L) { star(q.x + q.w / 2 - 3, q.y - q.h / 2 + 4, 9, u * 1.7, C.steel, 0.2); return; } both(m => { spear(q.x + m * (q.w / 2 - 3), q.y + q.h / 2 - 7, q.x + m * (q.w / 2 + 14), q.y + q.h / 2 + 3, 3, u * 1.2, C.fire); spear(q.x + m * (q.w / 2 - 3), q.y - q.h / 2 + 12, q.x + m * (q.w / 2 + 10), q.y - q.h / 2 + 5, 2, (u - 0.06) * 1.2, C.fire); }); },          // (sparks off its edges)
    cup(q, u, L) { if (!L) { halo(q.x, q.y + q.h / 2 - 5, q.w * 0.4, q.w * 0.5 + 9, u, C.gold); return; } for (let i = 0; i < 6; i++) { const l = 0.7 + h1(i, 3) * 0.3, p = u / l; if (p >= 1) continue; const f = (i - 2.5) / 2.5; px(q.x + f * q.w * (0.36 + p * 0.2), q.y - q.h / 2 + 3 - sin(p * PI) * (8 + h1(i, 5) * 9), C.gold[p < 0.5 ? 4 : 3], i % 2 ? 2 : 3); } },          // (it spills a drop or two)
    leaf(q, u, L) { if (!L) return; both(m => slash(q.x, q.y + 6, q.w * 0.5 + 11, m > 0 ? 1.1 : PI - 1.1, m > 0 ? -0.8 : PI + 0.8, 4, u * 1.15, C.wind, 0.9)); for (let i = 0; i < 4; i++) { const m = i % 2 ? 1 : -1, p = out(u), l = 4 + h1(i, 2) * 2; if (u < 0.85) leaf(q.x + m * (q.w / 2 + 2 + p * (12 + i * 3)), q.y + (h1(i, 4) - 0.4) * q.h * 0.8 - sin(p * PI) * 7, u * 7 * m + i, l * (1 - u * 0.4)); } },          // (the air it brought with it)
    stone(q, u, L) { if (!L) { both(m => crack(q.x + m * (q.w / 2 - 3), q.y + q.h / 2 - 5, 15 + q.n, 3, m + 5 + q.n, u, C.stone)); return; } for (let i = 0; i < 5; i++) { const m = i % 2 ? 1 : -1, p = u / (0.6 + h1(i, 2) * 0.35); if (p >= 1) continue; rock(q.x + m * (q.w / 2 + 1 + p * (8 + h1(i, 3) * 13)), q.y + q.h / 2 - 4 - sin(p * PI) * (7 + h1(i, 4) * 10), p * 6 * m + i, 2.4 + h1(i, 5) * 1.4); } },          // (the table gives a little)
    took(q, u, L) { if (L) { star(q.x, q.y, 17, u * 1.6, C.gold); ring(q.x, q.y, 30, 5, u * 1.2, C.gold, 0.95); } },
  };
  // L 0: on the cloth, under every card. L 1: over the cards that lie there
  function draw(L) {
    const t = Proto.t; if (!L) on = on.filter(q => t - q.t0 < q.d); if (F.calm || !(on.length || going.length)) return; const g = UI.g; B.use(g); g.save();
    try {
      for (const q of on) LAND[q.k](q, (t - q.t0) / q.d, L);
      if (L) { for (const w of going) { const b = F.of(w.uid); w.up = !w.down && b && b.fly && !b.fly.path; w.down = !w.up; if (w.up) w.P.push([b.x, b.y - (b.h || 0), t]); w.P = w.P.filter(p => t - p[2] < 0.16); const n = w.P.length; for (const k of [-13, 0, 13]) for (let i = 1; i < n; i++) { const [x0, y0] = w.P[i - 1], [x1, y1, a] = w.P[i], l = hypot(x1 - x0, y1 - y0) || 1, v = 1 - (t - a) / 0.16; if (l > 0.5) line(x0 - (y1 - y0) / l * k, y0 + (x1 - x0) / l * k, x1 - (y1 - y0) / l * k, y1 + (x1 - x0) / l * k, C.wind[v > 0.6 ? 3 : v > 0.3 ? 2 : 1], k ? 1 : v > 0.5 ? 3 : 2); } if (n > 3) for (const f of [0.15, 0.45]) { const [x, y] = w.P[floor(n * f)]; leaf(x + sin(t * 22 + f * 9) * 12, y + cos(t * 17 + f * 20) * 12, t * 14 + f * 8, 4.5); } } going = going.filter(w => w.up || w.P.length); }          // (a Leaf on its way: the wind behind it)
    } finally { g.restore(); }
  }
  const clear = () => { on = []; going = []; for (const o of [soon, kept]) for (const k in o) delete o[k]; };

  // ================================================================ pointed at, or carried
  // q: as in threepots-legend.js hold(). L 0 is behind the card, L 1 over it
  const HOLD = {
    blade(q, L) { if (!L) { rise(q, 5, C.fire, { side: true, v: 0.8 }); return; } const p = (q.t * 0.55) % 1; if (p < 0.34) star(q.x + q.w / 2 - 2, q.y - q.h / 2 + 4 + p * q.h * 2.2, 7 * q.a, 0.1 + p * 1.6, C.steel, 0.2); },
    cup(q, L) { if (!L) rise(q, 6, C.gold, { v: 0.5, wide: 1.2, sway: 3 }); },
    leaf(q, L) { fall(q, 2, (x, y, p, i) => { if ((L === 1) === (i % 2 > 0)) leaf(x, y, q.t * 2.4 + i * 2, 3.6 * q.a); }, { v: 0.5, sway: 8, wide: 1.4 }); },
    stone(q, L) { if (L) return; for (let i = 0; i < 4; i++) { const m = i % 2 ? 1 : -1; rock(q.x + m * (q.w / 2 + 4 + (i > 1 ? 2 : 0)), q.y + q.h * (i > 1 ? 0.12 : 0.38) - 3 + sin(q.t * 2 + i * 1.7) * 3, sin(q.t + i) * 0.5, (2.2 + h1(i, 3) * 1.4) * q.a); } },
  };
  // the card's number is never covered
  function hold(id, q, L) { const f = HOLD[DEFS[id].suit]; if (!f || F.calm) return; const g = UI.g, k = 17.5 * q.w / CW, x = q.x - q.w / 2, y = q.y - q.h / 2; B.use(g); g.save(); if (L) { g.beginPath(); g.rect(x - 400, y - 400, 1200, 1200); g.rect(x - 3, y - 3, k + 3, k + 3); g.clip('evenodd'); } try { f(q, L); } finally { g.restore(); } }

  // ================================================================ the sounds: short, and well under a special card's
  const WEE = {
    claw(S, t) { for (let i = 0; i < 2; i++) S.swish(t + i * 0.035, { dur: 0.07, f0: 4600, fp: 3200, f1: 1300, q: 1.6, gain: 0.07, peak: 0.15, pan: 0 }); },
    bite(S, t) { S.burst(t, { dur: 0.02, f: 1500, q: 1.6, gain: 0.14, air: 0 }); S.thump(t, { f0: 210, f1: 110, dur: 0.05, gain: 0.09 }); },
    howl(S, t) { S.tone(t, 0.22, { type: 'triangle', f0: 330, f1: 440, gain: 0.03, attack: 0.05 }); },
    flame(S, t) { S.swish(t, { dur: 0.24, f0: 400, fp: 1300, f1: 350, q: 0.8, gain: 0.08, peak: 0.2, pan: 0 }); for (let i = 0; i < 2; i++) S.burst(t + 0.05 + i * 0.06, { dur: 0.01, f: 2100 + i * 600, q: 1.5, gain: 0.05, air: 0 }); },
    coal(S, t) { S.burst(t, { dur: 0.025, f: 900, q: 1.2, gain: 0.1, air: 0 }); for (let i = 0; i < 3; i++) S.burst(t + 0.02 + i * 0.03, { dur: 0.008, f: 2400 + (i * 733) % 1200, q: 2, gain: 0.05, air: 0 }); },
    peck(S, t) { S.burst(t, { dur: 0.014, f: 2300, q: 2.2, gain: 0.18, air: 0 }); S.thump(t, { f0: 320, f1: 180, dur: 0.035, gain: 0.08 }); },
    steel(S, t) { S.ring(t, { f: 1860, dur: 0.24, gain: 0.02, parts: [1, 2.76], vary: 0.02 }); S.burst(t, { dur: 0.012, f: 4200, q: 1.4, gain: 0.08, air: 0 }); },
    plip(S, t) { S.tone(t, 0.09, { type: 'sine', f0: 880, f1: 1320, gain: 0.04, attack: 0.004 }); },
    grain(S, t) { for (let i = 0; i < 3; i++) S.burst(t + i * 0.022, { dur: 0.009, f: 3200 + i * 300, q: 1.8, gain: 0.045, air: 0 }); },
    ching(S, t) { S.tone(t, 0.09, { type: 'triangle', f0: 2100, f1: 2040, gain: 0.03, attack: 0.001 }); S.tone(t + 0.3, 0.08, { type: 'triangle', f0: 2500, f1: 2400, gain: 0.035, attack: 0.001 }); },
    mend(S, t) { [0, 4, 7].forEach((n, i) => S.pluck(t + i * 0.04, { f: 659 * Math.pow(2, n / 12), gain: 0.03, dur: 0.24 })); },
    mill(S, t) { S.burst(t, { dur: 0.4, f: 240, q: 1.1, gain: 0.09, air: 0 }); S.thump(t, { f0: 95, f1: 60, dur: 0.2, gain: 0.09 }); },
    lamp(S, t) { S.ring(t, { f: 1318, dur: 0.34, gain: 0.02, parts: [1, 2], vary: 0.004 }); },
    gust(S, t) { S.swish(t, { dur: 0.34, f0: 600, fp: 2300, f1: 800, q: 1.1, gain: 0.1, peak: 0.35, pan: 0.15 }); },
    hoof(S, t) { S.thump(t, { f0: 150, f1: 60, dur: 0.12, gain: 0.2 }); S.burst(t, { dur: 0.03, f: 700, q: 0.9, gain: 0.13, air: 0.1 }); },
    fog(S, t) { S.swish(t, { dur: 0.3, f0: 1400, fp: 600, f1: 300, q: 0.9, gain: 0.08, peak: 0.2, pan: 0 }); },
    hatch(S, t) { S.burst(t, { dur: 0.03, f: 1900, q: 1.3, gain: 0.13, air: 0.1 }); S.swish(t + 0.02, { dur: 0.4, f0: 320, fp: 1500, f1: 300, q: 0.7, gain: 0.14, peak: 0.25, pan: 0 }); },
    splash(S, t) { S.burst(t, { dur: 0.05, f: 800, q: 0.9, gain: 0.09, air: 0.1 }); S.tone(t + 0.02, 0.07, { type: 'sine', f0: 420, f1: 760, gain: 0.045, attack: 0.004 }); },
    bolt(S, t) { for (let i = 0; i < 3; i++) S.burst(t + i * 0.04, { dur: 0.018, f: 4200 - i * 600, q: 0.9, gain: 0.09, air: 0.2 }); },
    shell(S, t) { S.burst(t, { dur: 0.02, f: 760, q: 2, gain: 0.15, air: 0 }); S.burst(t + 0.05, { dur: 0.02, f: 620, q: 2, gain: 0.13, air: 0 }); },
    iron(S, t) { for (let i = 0; i < 4; i++) S.burst(t + i * 0.022, { dur: 0.016, f: 1500 - i * 110, q: 2.2, gain: 0.08, air: 0 }); S.ring(t + 0.04, { f: 620, dur: 0.3, gain: 0.016, parts: [1, 2.76], vary: 0.01 }); },
    fist(S, t) { S.thump(t, { f0: 170, f1: 64, dur: 0.1, gain: 0.22 }); S.burst(t, { dur: 0.03, f: 520, q: 1.2, gain: 0.16, air: 0.1 }); },
    chew(S, t) { for (const [d, k] of [[0, 1], [0.08, 0.6], [0.15, 0.5]]) S.burst(t + d, { dur: 0.03, f: 560 + d * 900, q: 1.7, gain: 0.17 * k, air: 0 }); },
    rock(S, t) { S.thump(t, { f0: 200, f1: 120, dur: 0.05, gain: 0.12 }); S.burst(t, { dur: 0.018, f: 640, q: 1.8, gain: 0.12, air: 0 }); },
    steam(S, t) { S.swish(t, { dur: 0.4, f0: 2600, fp: 3600, f1: 1800, q: 0.7, gain: 0.05, peak: 0.2, pan: 0 }); S.ring(t, { f: 392, dur: 0.4, gain: 0.016, parts: [1, 2.76], vary: 0.006 }); },
  }, MINE = {
    tpWee(S, t, k) { if (WEE[k]) WEE[k](S, t); },
    // (it leans over, or throws)
    tpNip(S, t, hit = 0.13) { S.swish(t + max(0, hit - 0.09), { dur: 0.1, f0: 900, fp: 2600, f1: 1300, q: 1.1, gain: 0.06, peak: 0.7, pan: 0 }); },
    // (over the sound of the card itself: what it is made of)
    tpTouch(S, t, suit) { if (suit === 'blade') { S.burst(t + 0.01, { dur: 0.012, f: 4600, q: 1.6, gain: 0.05, air: 0 }); S.ring(t + 0.01, { f: 2350, dur: 0.12, gain: 0.009, parts: [1, 2.76], vary: 0.02 }); } else if (suit === 'cup') S.ring(t + 0.01, { f: 1175, dur: 0.24, gain: 0.014, parts: [1, 2.02], vary: 0.01 }); else if (suit === 'leaf') S.swish(t, { dur: 0.18, f0: 1100, fp: 2700, f1: 1500, q: 1, gain: 0.05, peak: 0.3, pan: 0 }); else if (suit === 'stone') { S.thump(t, { f0: 105, f1: 50, dur: 0.14, gain: 0.12 }); S.burst(t + 0.05, { dur: 0.02, f: 500, q: 1.6, gain: 0.05, air: 0 }); } },
  };
  if (typeof SOUNDS !== 'undefined') for (const k in MINE) if (!SOUNDS[k]) SOUNDS[k] = MINE[k];

  return { WORK, touch, go, draw, lights, take, hold, clear };
})();
window.TPSmall = TPSmall;
