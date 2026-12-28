'use strict';
// THE SECRET BOSS'S FIVE WEAPONS (plan 51, section 8; step 9). Form 4's prize: the fighter who lands the last hit gets theirs, and the game calls it "the
// weapon" and never says there are five. All black metal with the shine moving in it, old cloth round the grip, white along the edge that catches the light;
// each has an outline nobody else's weapon has. They are named the way he talks.
// Their looks first (drawn, then shown to the user); what they do in a fight comes after. Loads after weapons-ash.js; touches nothing at load.
const NOB_WEAPONS = {
  nobHero:    { name: 'One More', slot: 'weapon', rar: 5, relic: true, sable: true, nobody: true, stat: { str: 40, crit: 8, spd: 2 },
    fx: { nobAgain: 1 }, text: 'Time every press CLEAN on a skill to repeat the last hit.', fx5: { nobAgain: 1 }, text5: 'Time every press CLEAN on a skill to repeat the last hit.', embers: 420 },
  nobMage:    { name: 'Read It Again', slot: 'weapon', who: 'mage', rar: 5, relic: true, sable: true, nobody: true, stat: { mag: 42, res: 8 },
    fx: { nobTwice: 1 }, text: "Time every key CLEAN on an attack spell to repeat it at the start of Sophie's next turn.", fx5: { nobTwice: 1 }, text5: "Time every key CLEAN on an attack spell to repeat it at the start of Sophie's next turn.", embers: 420 },
  nobDuelist: { name: 'Keep the Change', slot: 'weapon', who: 'duelist', rar: 5, relic: true, sable: true, nobody: true, stat: { str: 38, crit: 8, spd: 3 },
    fx: { nobChange: 0.5 }, text: 'Time every press CLEAN on a finisher to restore half the Marks Simon spent, rounded up.', fx5: { nobChange: 0.5 }, text5: 'Time every press CLEAN on a finisher to restore half the Marks Simon spent, rounded up.', embers: 420 },
  nobArcher:  { name: 'Return to Sender', slot: 'weapon', who: 'archer', rar: 5, relic: true, sable: true, nobody: true, stat: { str: 38, crit: 10 },
    fx: { nobBack: 1 }, text: "Time every press CLEAN on an attack and Tess's last arrow hits again on its way back.", fx5: { nobBack: 1 }, text5: "Time every press CLEAN on an attack and Tess's last arrow hits again on its way back.", embers: 420 },
  nobHealer:  { name: 'Go On, Then', slot: 'weapon', who: 'healer', rar: 5, relic: true, sable: true, nobody: true, stat: { mag: 36, hp: 120, res: 8 },
    fx: { nobGo: 1 }, text: "Time every note CLEAN and Celestia's target acts next. Party songs pick the ally with the longest wait.", fx5: { nobGo: 1 }, text5: "Time every note CLEAN and Celestia's target acts next. Party songs pick the ally with the longest wait.", embers: 420 },
};
if (typeof GEAR !== 'undefined') Object.assign(GEAR, NOB_WEAPONS);
// the shine: the same colours as on his metal, and they move
const NOB_SHINE = ['#2fae92', '#58e8b4', '#58b8f4', '#6a8cf8', '#a070ea', '#e070c8', '#ff9ad0', '#a070ea', '#6a8cf8', '#58b8f4'];
const nobShine = i => { const t = typeof App !== 'undefined' && App.F ? App.F.t : 0, n = NOB_SHINE.length; return NOB_SHINE[((Math.floor(i - t * 5) % n) + n) % n]; };
const NW_INK = ['#050509', '#12121c', '#2c2e42', '#f4f6ff'], NOB_EDGE = ['#12121c', '#4a4e6a', '#a8aec8', '#ffffff'], NOB_CLOTH = ['#3a342f', '#746a5e', '#b8ac98', '#e8dfcc'];
if (typeof WEAPON_LOOKS !== 'undefined') Object.assign(WEAPON_LOOKS, {
  // a black slab with a long gap cut right through it, its end sliced off at a slant; no guard at all, just cloth
  nobHero: { blade: { half: [[0, 1.4, 1.4], [0.04, 3.0, 3.0], [0.78, 3.4, 3.4], [0.9, 3.5, 1.8], [1, 3.3, -2.4]], core: [0.1, 0.12] },
    steel: ['#050509', '#12121c', '#4a4e6a', '#f4f6ff'], guard: ['#12121c', '#1f202e', '#464a62'], grip: '#b8ac98', soul: ['#22609c', '#58b8f4', '#e0f4ff'], x: ['nobSlab'] },
  // a tall black book with an eye on the cover. It is shut until she casts
  nobMage: { cover: NW_INK, trim: NOB_EDGE, corners: 'none', emblem: 'none', crystal: ['#3c3c9c', '#6a8cf8', '#c0dcff', '#ffffff'], page: ['#9aa0ba', '#c8ccdc', '#f4f6ff', '#ffffff'], inkLight: true, shape: 'tall', w: 0.95, h: 1.32, x: ['nobEye'] },
  // two black needles that meet at the point, and half a ring for a guard
  nobDuelist: { len: 29, w: 0.5, blade: 'nobTwin', guard: 'nobMoon', steel: NW_INK, guardC: NOB_EDGE, ribbon: NOB_CLOTH, x: ['nobNeedles'] },
  // a black bow with a blade down the front of each limb. The string is the shine
  nobArcher: { wood: NW_INK, tips: NOB_EDGE, grip: NOB_CLOTH, len: 14, bend: 3.2, x: ['nobLimbs'] },
  // a black staff that ends in a big broken ring, the lamp hanging in the middle of it with a white light inside
  nobHealer: { wood: NW_INK, brass: NOB_EDGE, lamp: ['#6a8cf8', '#c0dcff', '#f4f6ff', '#ffffff'], cage: 'nobBox', crook: 'nobRing', bells: 0 },
});
// one pixel of a colour (the pen takes packed colours, Looks.ramp's are packed already); and one pixel of nothing, to see through
const nwDot = (p, c) => prDot(p, typeof c === 'number' ? c : PK(c)), nwLine = (a, b, c) => prLine(a, b, typeof c === 'number' ? c : PK(c));
const nwHole = p => { const x = Math.floor(p.x - PR.ox), y = Math.floor(p.y - PR.oy); if (x < 0 || y < 0 || x >= PR.w || y >= PR.h) return; const i = y * PR.SW + x; if (PR.id[i] !== SMEAR) { PR.col[i] = 0; PR.id[i] = 0; } };
if (typeof lookSwordX === 'function') {
  const f0 = lookSwordX;
  lookSwordX = function (H, T, P) {
    f0(H, T, P); if (!P.lookX || !P.lookX.includes('nobSlab')) return;
    const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return;
    const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), s = uy > 0 || (uy === 0 && ux < 0) ? 1 : -1, up = ux >= 0 ? -1 : 1;          // (up: the side of it that faces the sky)
    prPart();
    // the gap: dark right through, the shine running down both sides of it
    for (let d = 6; d < L * 0.8; d += 0.5) { nwHole(at(d, 0)); }
    for (let d = 5; d < L * 0.84; d += 0.5) { nwDot(at(d, 1.3), nobShine(d * 0.55)); if (d < 5.6 || d > L * 0.84 - 0.6) nwDot(at(d, 0), nobShine(d * 0.55)); }
    for (let d = 3; d < L * 0.9; d += 0.5) nwDot(at(d, 2.9 * up), d % 7 < 5 ? '#f4f6ff' : '#9aa0ba');
    // cloth round the grip, and an end of it hanging loose
    const e = at(-2.4, 0.6); prPart(); prCap(e, { x: e.x - 1.2, y: e.y + 3.2 }, 0.6, 0.5, Looks.ramp(NOB_CLOTH)); prCap({ x: e.x - 1.2, y: e.y + 3.2 }, { x: e.x - 2.8, y: e.y + 5.0 }, 0.5, 0.3, Looks.ramp(NOB_CLOTH));
  };
}
if (typeof lookRapier === 'function') {
  const f0 = lookRapier;
  lookRapier = function (at, L) {
    if (!(L.x || []).includes('nobNeedles')) return f0(at, L);
    const K = Looks.ramp(NW_INK), E = Looks.ramp(NOB_EDGE), C = Looks.ramp(NOB_CLOTH), n = L.len, wd = k => 1.75 * Math.sin(Math.PI * Math.min(1, 0.22 + k * 0.78)) ** 0.8;
    prPart();
    for (const s of [-1, 1]) { let a = at(1.5, s * wd(0)); for (let i = 1; i <= 8; i++) { const k = i / 8, b = at(1.5 + (n - 1.5) * k, s * wd(k) * (k === 1 ? 0 : 1)); prCap(a, b, 0.55, 0.5, K, 0.6); a = b; } }
    for (let d = 3; d < n - 1; d += 0.5) { const k = (d - 1.5) / (n - 1.5); nwDot(at(d, wd(k)), nobShine(d * 0.5)); nwDot(at(d, -wd(k)), d % 6 < 4.5 ? '#f4f6ff' : '#9aa0ba'); }
    nwDot(at(n), E.h); nwDot(at(n + 0.8), E.h);
    // half a ring over the hand
    prPart(); let a = null; for (let i = 0; i <= 8; i++) { const q = -1.75 + i * 3.5 / 8, b = at(1.8 - 4.6 * (1 - Math.cos(q)) * 0.7, Math.sin(q) * 5.0); if (a) prCap(a, b, 0.65, 0.65, K, 0.6); a = b; }
    for (let i = 0; i <= 14; i++) { const q = -1.75 + i * 3.5 / 14; nwDot(at(1.8 - 4.6 * (1 - Math.cos(q)) * 0.7, Math.sin(q) * 5.0), i < 9 ? E.h : nobShine(i)); }
    prPart(); const pm = at(-2); prCap(pm, { x: pm.x - 0.8, y: pm.y + 3.2 }, 0.6, 0.5, C); prCap({ x: pm.x - 0.8, y: pm.y + 3.2 }, { x: pm.x - 2.2, y: pm.y + 4.8 }, 0.5, 0.3, C);
  };
}
if (typeof lookBookX === 'function') {
  const f0 = lookBookX;
  lookBookX = function (at, R, L, w, h, lit, open) {
    f0(at, R, L, w, h, lit, open); if (!(L.x || []).includes('nobEye')) return;
    prPart();
    if (open) { for (const s of [-1, 1]) { for (let b = -h; b <= h; b += 0.4) { nwDot(at(s * w, b), '#12121c'); nwDot(at(s * (w - 0.9), b), '#12121c'); } for (let a = 0.4; a <= w; a += 0.4) nwDot(at(s * a, h + 0.2 + 1.2 * (1 - a / w)), nobShine(s * a * 0.9)); } return; }
    for (let b = -h; b <= h; b += 0.5) nwDot(at(w, b), b % 2 < 1 ? '#f4f6ff' : '#9aa0ba'); for (let a = -w; a <= w; a += 0.5) nwDot(at(a, -h), '#9aa0ba');
    // the eye: a white line when it is shut, with the colours under it
    for (let a = -1.8; a <= 2.2; a += 0.5) { nwDot(at(a, 0.2 + 0.7 * (1 - (a / 2) ** 2)), '#f4f6ff'); nwDot(at(a, -0.9 + (a / 2.2) ** 2), nobShine(a + 2)); if (lit) nwDot(at(a, -0.2), nobShine(a * 1.4)); }
    if (lit) { nwDot(at(0.2, -0.2), '#ffffff'); nwDot(at(0.2, 0.4), '#ffffff'); }
  };
}
if (typeof lookBow === 'function') {
  const f0 = lookBow;
  lookBow = function (G, B, R, p) {
    f0(G, B, R, p); const L = Looks.of('archer'); if (!L || !(L.x || []).includes('nobLimbs')) return;
    const add = (a, ...vs) => vs.reduce((o, [v, k]) => ({ x: o.x + v.x * k, y: o.y + v.y * k }), a), mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) }), u = B.u, g = G.handL, K = Looks.ramp(NW_INK), nk = p.wk > 0.5 || B.pull > 0.05 ? B.nockAt : null;
    let i = 0; const line = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 1.6); for (let k = 0; k <= n; k++) nwDot(mid(a, b, k / n), nobShine(i++ * 0.45)); };
    prPart(); if (nk) { line(B.tipA, nk); line(nk, B.tipB); } else line(B.tipA, B.tipB);
    for (const [m, tip, sd] of [[B.midA, B.tipA, -1], [B.midB, B.tipB, 1]]) {
      const d = { x: B.n.x * sd, y: B.n.y * sd }, b0 = add(g, [d, 1.8], [u, 0.6]), far = add(tip, [d, 4.2], [u, 1.6]), belly = add(m, [u, 3.4], [d, 0.6]);
      prPart(); prPoly([b0, belly, far, add(tip, [u, -0.4]), add(m, [u, -0.6])], K, 0.4);
      const e = (a, b, c) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 1.6); for (let k = 0; k <= n; k++) nwDot(mid(a, b, k / n), c(k)); };
      e(b0, belly, k => (k % 6 < 5 ? '#f4f6ff' : '#9aa0ba')); e(belly, far, k => (k % 6 < 5 ? '#f4f6ff' : '#9aa0ba'));
      e(mid(g, m, 0.5), m, k => nobShine(k * 0.5 + 3)); e(m, mid(tip, far, 0.3), k => nobShine(k * 0.5 + 5));
    }
    prPart(); prEll(g, 1.4, 1.4, Looks.ramp(NOB_CLOTH), 0.5);
  };
}
if (typeof lookLantern === 'function') {
  const f0 = lookLantern;
  lookLantern = function (G, R, p) {
    const L = Looks.of('healer'); if (!L || L.crook !== 'nobRing') return f0(G, R, p);
    const K = Looks.ramp(NW_INK), E = Looks.ramp(NOB_EDGE), C = Looks.ramp(NOB_CLOTH), g = clamp(p.glow, 0, 1), top = G.top, Lp = G.lamp, r = 6.2, c = { x: top.x + 4.6, y: top.y - 3.6 };
    prPart(); prCap(G.butt, top, 1.0, 1.0, K); { const a = G.butt, n = 40; for (let i = 2; i <= n; i++) { const q = i / n; nwDot({ x: lerp(a.x, top.x, q), y: lerp(a.y, top.y, q) }, q > 0.45 && q < 0.66 ? (i % 2 ? C.l : C.m) : nobShine(i * 0.5)); } }
    // the ring, broken where it hangs over the lamp
    prPart(); let a = null; for (let i = 0; i <= 16; i++) { const q = 2.5 + i * 4.9 / 16, b = { x: c.x + Math.cos(q) * r, y: c.y + Math.sin(q) * r }; if (a) prCap(a, b, 1.15 - i * 0.035, 1.15 - i * 0.035, K, 0.6); a = b; }
    for (let i = 0; i <= 44; i++) { const q = 2.5 + i * 4.9 / 44; nwDot({ x: c.x + Math.cos(q) * (r + 0.6), y: c.y + Math.sin(q) * (r + 0.6) }, q > 3.1 && q < 5.4 ? E.h : nobShine(i * 0.5)); }
    // the lamp: a black box with a white light in it
    const hk = { x: Lp.x, y: Math.min(Lp.y - 3.4, c.y - r + 1) }; nwLine(hk, { x: Lp.x, y: Lp.y - 3 }, E.l);
    prPart(); prPoly([{ x: Lp.x - 3.6, y: Lp.y - 1.6 }, { x: Lp.x, y: Lp.y - 4.4 }, { x: Lp.x + 3.6, y: Lp.y - 1.6 }, { x: Lp.x + 2.9, y: Lp.y + 4 }, { x: Lp.x - 2.9, y: Lp.y + 4 }], K, 0.2);
    for (let y = -1; y <= 3; y++) for (let x = -1; x <= 1; x++) nwDot({ x: Lp.x + x, y: Lp.y + y }, y === -1 || y === 3 || x ? (g > 0.25 ? '#f4f6ff' : '#9aa0ba') : '#ffffff');
    for (let x = -3; x <= 3; x += 0.5) nwDot({ x: Lp.x + x, y: Lp.y - 4.2 + Math.abs(x) * 0.8 }, x < 1 ? E.h : nobShine(x + 3)); for (let x = -2; x <= 2; x++) nwDot({ x: Lp.x + x, y: Lp.y + 4 }, nobShine(x + 2));
  };
}
