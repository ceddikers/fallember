'use strict';
// WHAT LORD HARU GIVES (docs/plan/74-the-blossom-lord.md, section 8; 2026-12-24). How he is met: js/uppergate.js, js/scene-gate.js.
//   Petal by Petal, Good Posture, Long Afternoon   his boons, one to pick each time he is beaten.
//   The Gate Sword                                 a sword for Ash, the first time: the one inside the bar across his gate.
// The rules run in node too. (The plan's Long Afternoon counted rounds. Nobody can see a round in this game, so it counts each fighter's own turns.)

Object.assign(FIGHT_MODS, {
  petalByPetal: 0,    // Petal by Petal: each clean block leaves a petal on that enemy, up to HG_TOP; the next counter sets them all off, each for this much of the counter's damage
  goodPosture: 0,     // Good Posture: after a Brace, that fighter's next counter deals this much more
  longAfternoon: 0,   // Long Afternoon: from a fighter's HG_FROM-th turn on, this much more damage a turn, up to HG_MOST
  gateMul: 0,         // the Gate Sword: his counters deal this much more...
  gatePetal: 0,       // ...and leave petals that deal this much of that again as the enemy's next turn starts
});
const HG_TOP = 10, HG_FROM = 5, HG_MOST = 0.4;
const HARU_BOONS = ['petalByPetal', 'goodPosture', 'longAfternoon'];
if (typeof BOONS !== 'undefined') Object.assign(BOONS, {
  petalByPetal:  { party: true, tier: 2, set: true, own: 'LORD HARU', name: 'Petal by Petal', text: "Each clean block leaves a petal on that enemy, up to 10. The next counter sets them all off, and each one deals 12% of the counter's damage.", mod: { petalByPetal: 0.12 } },
  goodPosture:   { party: true, tier: 2, set: true, own: 'LORD HARU', name: 'Good Posture', text: "After a fighter uses Brace, their next counter deals double damage.", mod: { goodPosture: 1 } },
  longAfternoon: { party: true, tier: 2, set: true, own: 'LORD HARU', name: 'Long Afternoon', text: "From their 5th turn in a fight on, each fighter deals 5% more damage every turn, up to 40%.", mod: { longAfternoon: 0.05 } },
});
if (typeof BOON_ICONS !== 'undefined') {
  // (cherry pink: none of the others is)
  BOON_RAMPS.rose = ['#3a0e28', '#8a2c5a', '#d85c90', '#f490b4', '#ffdce8']; Object.assign(BOON_LETTER, { h: ['rose', 3], H: ['rose', 2], q: ['rose', 1], z: ['rose', 4] });
  const I = {
    // a cherry flower with one petal off it, on its way down
    petalByPetal: ['.....z.h.......', '....zzhhh......', '....zhhhh......', '.zzhhhhhzzhh...', '.zhhhhhHzhhh...', 'zhhhhqyqhhhHH..', '.hhhHygyhhHH...', '..hHHqyqhHH....', '..zhhhh........', '..hhhhH........', '..hhhH.....zhh.', '....HH....zhhhh', '..........hhhhH', '..........hhhHH', '...........hH..'],
    // somebody sitting up very straight on a cushion
    goodPosture: ['......kkk......', '.....kkkkk.....', '.....knnnk.....', '......nnn......', '......nnn......', '....zhhwhhH....', '...zhhhwhhhH...', '...hhHhwhHhH...', '...hhHhhhHhH...', '...hhqgggqhH...', '...nn.hhh.nn...', '..zhhhhhhhhhH..', '.zhhhhhhhhhhhH.', '.rrrrrrrrrrrrr.', '..RRRRRRRRRRR..'],
    // a low sun, and a cup of tea in front of it
    longAfternoon: ['.......y.......', '..y....y....y..', '...y.......y...', '.....aaaaa.....', '....aayyyaa....', '.y.aayyyyyaa.y.', '...aayyyyyaa...', 'yy.aaayyyaaa.yy', '...aaaaaaaaa...', 'AAAAAAAAAAAAAAA', '...wwwwwwwww...', '...wmmmmmmmS...', '...hhhhhhhhH...', '....wsssssS....', '.....wsssS.....'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'petalByPetal', name: 'Petals', icon: 'petalByPetal', short: 'The next counter sets them all off.', full: "Comes from the Petal by Petal boon. Each clean block leaves a petal on that enemy, up to 10. The next counter sets them all off, and each one deals 12% of the counter's damage." },
  { id: 'goodPosture', name: 'Good Posture', icon: 'goodPosture', short: 'Their next counter deals double damage.', full: 'Comes from the Good Posture boon. After a fighter uses Brace, their next counter deals double damage. It stays until they counter.' },
  { id: 'longAfternoon', name: 'Long Afternoon', icon: 'longAfternoon', short: '5% more damage for each one.', full: 'Comes from the Long Afternoon boon. From their 5th turn in a fight on, each fighter deals 5% more damage every turn, up to 40%.' },
  { id: 'gateSword', name: 'Gate Sword Petals', icon: 'gateSword', short: 'They cut it when its next turn starts.', full: "Comes from Ash's sword, the Gate Sword. His counters leave petals on the enemy. When its next turn starts, they cut it for part of the counter's damage." },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof STATUS_ART !== 'undefined') {
  const K = { z: '#ffdce8', h: '#f490b4', H: '#d85c90', q: '#8a2c5a', y: '#ffe08c', g: '#eeb642', k: '#2a2034', n: '#f2d8c0', a: '#f2aa3a', w: '#f6f1e6', s: '#b8c4dc' };
  STATUS_ART.petalByPetal = { pal: K, rows: ['..zhh..', '..zhH..', 'zzhyhhH', 'zhyyyhH', '.hhyhH.', '.zh.hH.', '.hH.HH.'] };
  STATUS_ART.goodPosture = { pal: K, rows: ['..kkk..', '..nnn..', '.zhwhH.', '.hhwhH.', '.hqgqH.', 'zhhhhhH', 'qqqqqqq'] };
  STATUS_ART.longAfternoon = { pal: K, rows: ['y..y..y', '..aaa..', '.ayyya.', '.ayyya.', 'qqqqqqq', '.wwwww.', '..sss..'] };
  STATUS_ART.gateSword = { pal: K, rows: ['......w', '.zh..w.', '.hH.ws.', '...ws..', '..ws.zh', 'g.s..hH', 'qg.....'] };
}
const hgLong = (F, u) => Math.min(Math.round(HG_MOST / (F.mods.longAfternoon || 1)), Math.max(0, (u.turnN || 0) - HG_FROM + 1));          // (how many turns of the long afternoon they have had)
if (typeof giftStatuses === 'function') {
  const gs0 = giftStatuses;
  giftStatuses = function (F, u, add) {
    gs0(F, u, add); if (u.down) return; if (u.side === 'enemy') { if (u.hgN) add('petalByPetal', u.hgN); if (u.hgCut) add('gateSword'); return; }
    if (u.hgSat) add('goodPosture'); if (F.mods.longAfternoon && hgLong(F, u)) add('longAfternoon', hgLong(F, u));
  };
}

// ---------------------------------------------------------------- the rules
{
  // who counters, while an enemy's blow is being worked out (F.hgWho): each one's counter goes through upTeam once
  const rs0 = fightResolve; fightResolve = function (F, a, b) {
    const foe = a.actor && a.actor.side === 'enemy', was = F.hgWho; F.hgWho = foe ? new Set() : null; const out = rs0.apply(this, arguments); F.hgWho = was; return out;
  };
  const ut0 = upTeam; upTeam = function (F, u) {
    let k = ut0(F, u); if (u.side !== 'hero') return k;
    if (F.mods.longAfternoon) k *= 1 + F.mods.longAfternoon * hgLong(F, u);
    if (F.hgWho) { F.hgWho.add(u); if (u.hgSat && F.mods.goodPosture) k *= 1 + F.mods.goodPosture; k *= 1 + (modsOf(F, u).gateMul || 0); }
    return k;
  };
  const br0 = fightBrace; fightBrace = function (F, u) { const out = br0.apply(this, arguments); if (F.mods.goodPosture && !u.hgSat) { u.hgSat = true; fightBoon(F, u, 'goodPosture'); } return out; };
  const sa0 = sigAfter; sigAfter = function (F, a, b, c) {
    sa0(F, a, b, c); const foe = a.actor, t = b.tgt || a.target; if (c.attacking || !foe || foe.side !== 'enemy' || !t || t.side !== 'hero') return;
    const M = F.mods, W = c.counter > 0 && F.hgWho ? [...F.hgWho] : [];
    if (foe.down) { foe.hgN = 0; foe.hgCut = null; }
    if (M.petalByPetal && c.g === 'clean' && b.key === 'act' && !foe.down && (foe.hgN || 0) < HG_TOP) { foe.hgN = (foe.hgN || 0) + 1; F.sigQ.push({ id: 'hgLeaf', act: a, blow: b, from: t, unit: foe, n: foe.hgN }); }
    if (!W.length) return;
    for (const u of W) if (u.hgSat && M.goodPosture) { u.hgSat = false; fightBoon(F, u, 'goodPosture'); }
    if (foe.hgN && !foe.down) { const n = foe.hgN; foe.hgN = 0; F.sigQ.push(Object.assign({ id: 'hgOff', act: a, blow: b, from: t, unit: foe, n }, sigHit(F, foe, c.counter * M.petalByPetal * n))); fightBoon(F, t, 'petalByPetal'); }
    const s = W.find(u => modsOf(F, u).gatePetal); if (s && !foe.down) { foe.hgCut = { by: s.id, dmg: c.counter / W.length * modsOf(F, s).gatePetal }; F.sigQ.push({ id: 'hgStay', act: a, blow: b, from: s, unit: foe }); }
  };
  if (typeof anyFoeTurn === 'function') { const ft0 = anyFoeTurn; anyFoeTurn = function (F, u) {
    const S = u.hgCut; if (S && !u.down && !u.off) { u.hgCut = null; fightEmit(F, 'sig', Object.assign({ id: 'hgCut', unit: u, from: F.units.concat(F.bench || []).find(q => q.id === S.by) || null }, sigHit(F, u, S.dmg))); }
    return ft0.apply(this, arguments);
  }; }
}
// the auto-battle: with Good Posture, a Brace is worth part of the counter it doubles
if (typeof dlBraceV === 'function') { const bv0 = dlBraceV; dlBraceV = function (F, u) {
  const v = bv0(F, u), foe = F.living('enemy')[0], K = KITS[u.kind]; if (!F.mods.goodPosture || u.hgSat || !foe) return v;
  return Math.max(v, 0.4 * fightDamage(u, foe, K.counterMag ? { mag: K.counterMag } : { str: K.counter || 1 }, null, F.mods.goodPosture, F.K));
}; }

// ---------------------------------------------------------------- THE GATE SWORD: far longer than he is used to, thin, and bent like a branch
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.gateSword = NEW_WEAPONS.gateSword = { name: 'The Gate Sword', slot: 'weapon', rar: 4, relic: true, own: 'LORD HARU', stat: { str: 28, crit: 5 },
    fx: { gateMul: 0.4, gatePetal: 0.3 }, text: "His counters deal 40% more damage and leave petals on the enemy. When its next turn starts, they cut it for 30% of the counter's damage.",
    fx5: { gateMul: 0.6, gatePetal: 0.45 }, text5: "His counters deal 60% more damage and leave petals on the enemy. When its next turn starts, they cut it for 45% of the counter's damage.", embers: 200 };
  if (typeof IT_ART !== 'undefined') { IT_ART.gatesword = '...........w/..........w./.........wl./........wl../.......wl.../......wl..../.....wl...../.y..wl....../..ywl......./..Dy......../.CD.y......./CD..........'; IT_SPECIAL.gateSword = 'gatesword'; IT_PAL.gateSword = ['#8a2c5a', '#f490b4', '#ffdce8']; }
  ITEMS.relic_gateSword = { name: 'Relic: The Gate Sword', rar: 4, kind: 'relic', gear: 'gateSword' };
}
const GS_LONG = 1.62;          // (how much longer than his other swords)
const gsWorn = () => typeof Looks !== 'undefined' && Looks.id('hero') === 'gateSword';
if (typeof WEAPON_LOOKS !== 'undefined') WEAPON_LOOKS.gateSword = { blade: { half: [[0, 0.5], [0.5, 0.5], [0.95, 0.4], [1, 0.1]], core: [0.04, 0.2] }, steel: ['#3a4260', '#8492b8', '#ccd8f0', '#ffffff'], guard: ['#4e3208', '#a0701c', '#dca83c'], grip: '#5a1c3c', soul: ['#8492b8', '#ffdce8', '#ffffff'], x: ['hrGate'] };
if (typeof lookSwordX === 'function') {
  const sx = lookSwordX;
  lookSwordX = function (H, T, P) {
    sx(H, T, P); if (!P.lookX || !P.lookX.includes('hrGate')) return;
    const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return;
    const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), S = P.gsS = P.gsS || Looks.ramp(['#3a4260', '#8492b8', '#ccd8f0', '#ffffff']), G = P.gsG = P.gsG || Looks.ramp(['#4e3208', '#a0701c', '#e4b44a', '#fff0b4']), C = P.gsC = P.gsC || Looks.ramp(['#3a1028', '#7a2850', '#c0507e', '#ffb8d0']);
    const B = L * GS_LONG - 2.4, n = 14, bow = u => -0.17 * B * u * u, mid = (u, w = 0) => at(2.4 + B * u, bow(u) + w), E = [], K = [];
    // the blade: one even width the whole way, then the point cut off at a slant on the edge side
    for (let i = 0; i <= n; i++) { const u = i / n; E.push(mid(u, u > 0.94 ? 1.15 * (1 - u) / 0.06 : 1.15)); K.unshift(mid(u, -0.85)); }
    prPart(); prPoly(E.concat(K), S, 0); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; prLine(mid(a, -0.5), mid(b, -0.5), S.l, true); prLine(mid(a, 0.5), mid(b, b > 0.94 ? 0 : 0.5), i % 5 === 3 ? PK('#ffc4d8') : S.h, true); } prDot(mid(0.99, -0.4), S.h);
    // a long grip for two hands, bound crosswise, a round gold guard and a gold cap
    prPart(); prCap(at(-7.4), at(1), 0.95, 0.95, C); for (let d = -6.4; d < 0.6; d += 2) { prDot(at(d), C.h); prDot(at(d + 1), C.d); }
    prPart(); prCap(at(1.7, -2.5), at(1.7, 2.5), 0.85, 0.85, G); prDot(at(1.7, -2.4), G.h); prPart(); prEll(at(-7.8), 1, 1, G); prDot(at(-8), G.h);
    // the cord it hung by, still on it
    const c = at(-7.4); prPart(); prChain([c, { x: c.x - 1, y: c.y + 3.4 }, { x: c.x - 0.4, y: c.y + 6.6 }], [0.7, 0.6, 0.5], C); prDot({ x: c.x - 0.4, y: c.y + 6.8 }, C.h);
  };
}
// his cuts reach as far as it does: the sweep, the fire along it and where it hits all go by this edge
if (typeof ART !== 'undefined' && ART.heroGC && ART.heroGC.edge) {
  const ed0 = ART.heroGC.edge; ART.heroGC.edge = function (p) { const E = ed0.apply(this, arguments); if (!gsWorn() || !E || E.length < 2) return E; const A = E[0], Z = E[E.length - 1]; return E.map((q, i) => (i ? { x: A.x + (q.x - A.x) * (1 + (GS_LONG - 1) * 1.15), y: A.y + (q.y - A.y) * (1 + (GS_LONG - 1) * 1.15) } : q)); };
}

// ---------------------------------------------------------------- what is seen
if (typeof View !== 'undefined' && typeof SigFx !== 'undefined' && typeof hrPet === 'function') {
  // (2026-12-24, the user: "more elegant, like actual sakura petals flowing around them like falling/blowing around in a tasteful way")
  // One petal: round, with the nick in its tip, paler at the tip than where it grew. an: which way it points; f: how far it has
  // turned over (1 flat to us, 0 on its edge, under 0 its darker back). Drawn once for each of these and kept.
  const TONE = [['#fffafb', '#ffe6ee', '#fbc6d8', '#ee9dba', '#c8668f'], ['#fdeaf0', '#f8cbdb', '#eda6c0', '#d67fa2', '#a64c78'], ['#dcb2c6', '#c592ae', '#a87294', '#8a567a', '#66395c']], KEPT = new Map();
  const petalArt = (an, f, sz, tone) => {
    const A = ((Math.round(an / (TAU / 16)) % 16) + 16) % 16, W = Math.max(-3, Math.min(3, Math.round(f * 3))), key = A + W * 16 + sz * 200 + tone * 4000; let c = KEPT.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 13; const g = c.getContext('2d'), a = A * TAU / 16, C = Math.cos(a), S = Math.sin(a), L = [2.5, 3.3, 4.3][sz], w = Math.max(0.55, L * 0.72 * Math.abs(W) / 3), T = TONE[Math.min(2, tone + (W < 0 ? 1 : 0))];
    for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) {
      const dx = x - 6, dy = y - 6, u = (dx * C + dy * S) / L, v = (-dx * S + dy * C) / w; if (u < -1.05 || u > 1) continue;
      const half = u > 0.15 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.15) / 0.9, 2))) : Math.pow(clamp((u + 1.1) / 1.25, 0, 1), 0.8); if (Math.abs(v) > half || sz && Math.abs(W) > 1 && u > 0.68 && Math.abs(v) < (u - 0.68) * 1.1) continue;
      g.fillStyle = T[clamp(Math.round(2.1 - u * 1.7 + v * 0.7), 0, 4)]; g.fillRect(x, y, 1, 1);
    }
    KEPT.set(key, c); return c;
  };
  const petal = (q, x, y, an, f, sz, tone, al) => { if (al <= 0.03) return; q.globalAlpha = Math.min(1, al); q.drawImage(petalArt(an, f, sz, tone), Math.round(x) - 6, Math.round(y) - 6); };
  // how petal i lies as it goes along (dx, dy): it leans with the air, and rolls over slowly in its own time
  const lie = (q, x, y, i, t, dx, dy, sz, tone, al) => petal(q, x, y, Math.atan2(dy, dx) + 0.9 * Math.sin(t * 1.7 + i * 2.4), Math.cos(t * (2.1 + (i % 3) * 0.5) + i * 1.7), sz, tone, al);
  // every one of these is drawn twice: what is behind them first (hgBack, under the fighters), then what is in front
  let BACK = false; const both = k => { const f = FX_KINDS[k]; FX_KINDS[k] = function () { f.apply(this, arguments); arguments[0].globalAlpha = 1; }; FX_KINDS[k + 'Back'] = function () { BACK = true; try { f.apply(this, arguments); } finally { BACK = false; arguments[0].globalAlpha = 1; } }; if (typeof FX_FLOOR !== 'undefined') FX_FLOOR.add(k + 'Back'); };
  const put = (k, o) => { const S = Fx.kind(k, o), B = Fx.kind(k + 'Back', o); S.pair = B; return S; }, side = near => near !== BACK;

  // Petals waiting on them. They come down round them as if the tree were overhead: each on its own slow turn, in at the top, out at the feet, then in again
  const FALL = { top: -40, foot: 23, T: 5.2 };
  const waitAt = (c, i, t) => { const k = ((t / FALL.T + i * 0.382) % 1 + 1) % 1, a = t * (0.85 + 0.12 * (i % 3)) + i * 2.4 + 1.1 * Math.sin(k * 5 + i), r = 25 + 6 * Math.sin(i * 1.9 + t * 0.6); return { x: c.x + Math.cos(a) * r, y: c.y + lerp(FALL.top, FALL.foot, k) + Math.sin(a) * 6 + 2.5 * Math.sin(t * 2.3 + i), dx: -Math.sin(a), dy: 0.55 + 0.3 * Math.sin(t * 2.3 + i), near: Math.sin(a) > -0.1, al: Math.min(1, k / 0.08, (1 - k) / 0.1) }; };
  FX_KINDS.hgRing = function (q, e, u, dt) {
    const E = e.of || e; if (e.v.u.down || E.gone && e.t0 + dt > E.gone) return; const t = e.t0 + dt, c = SigFx.body(View, e.v.u);
    for (let i = 0; i < e.n; i++) {
      const T = e.at[i] || 0; if (t < T) continue; const P = waitAt(c, i, t), k = smooth(clamp((t - T) / 0.7, 0, 1)), A = e.from[i] || P; if (!side(k < 1 || P.near)) continue;
      lie(q, lerp(A.x, P.x, k), lerp(A.y, P.y, k) - 18 * Math.sin(Math.PI * k), i, t, P.dx, P.dy, P.near ? 2 : 1, P.near ? i % 2 : 1, k < 1 ? 1 : P.al);
    }
  };
  // The breeze: a loose stream of them that winds up round them from the ground and draws in close. from 0 to e.cut; the ones that waited join it
  FX_KINDS.hgStream = function (q, e, u, dt) {
    const c = SigFx.body(View, e.u), t = e.t0 + dt, end = e.cut, out = clamp((dt - end) / 0.12, 0, 1); if (out >= 1) return;
    for (let i = 0; i < e.n; i++) {
      const h = b => jgH(i, 7, b), t0 = 0.5 * h(1) * end, k = clamp((dt - t0) / (end - t0), 0, 1); if (k <= 0) continue; const m = k * k * (3 - 2 * k);
      const a = 2.2 + i * 0.21 + m * 8.2, r = lerp(46 + 16 * h(2), 15 + 10 * h(3), m), up = lerp(24 + 4 * h(4), -30 + 44 * h(5), Math.pow(k, 1.3)); let x = c.x + Math.cos(a) * r - 26 * (1 - m) * (1 - k), y = c.y + up + Math.sin(a) * r * 0.26 + 2 * Math.sin(t * 5 + i);
      if (i < e.had) { const W = waitAt(c, i, t), j = smooth(clamp(dt / (end * 0.55), 0, 1)); x = lerp(W.x, x, j); y = lerp(W.y, y, j); } const near = Math.sin(a) > -0.15; if (!side(near)) continue;
      lie(q, x, y, i, t * (1 + m), -Math.sin(a), 0.26 * Math.cos(a) - 0.35, near ? (h(6) > 0.35 ? 2 : 1) : 1, near ? (h(7) > 0.6 ? 1 : 0) : 1, Math.min(1, k * 6) * (1 - out));
    }
  };
  // One clean cut: long, thin, a little bent; there at once, and it closes from where it began. an: its slant; L: half its length; w: how thick at the middle
  const slice = (q, x, y, an, L, w, s, hold) => {
    const o = 1 - Math.pow(1 - clamp(s / 0.06, 0, 1), 2), c = smooth(clamp((s - hold) / 0.3, 0, 1)), C = Math.cos(an), S = Math.sin(an); if (s < 0 || c >= 1) return;
    for (let d = -L; d <= L; d += 0.8) { const z = (d + L) / (2 * L); if (z > o || z < c) continue; const f = Math.pow(Math.sin(Math.PI * z), 1.2) * (1 - 0.6 * c), b = -L * 0.12 * (1 - Math.pow(d / L, 2)), X = x + C * d - S * b, Y = y + S * d + C * b, W = w * f; for (let j = -Math.ceil(W); j <= Math.ceil(W) + 1; j++) { const e = Math.abs(j) / (W + 0.01); if (j && e > 1.25) continue; q.fillStyle = e < 0.5 ? '#ffffff' : e < 0.9 ? '#ffe0ea' : '#f2a0be'; q.fillRect(Math.round(X - S * j), Math.round(Y + C * j), 1, 1); } }
  };
  FX_KINDS.hgSlice = function (q, e, u, dt) { const c = SigFx.body(View, e.u); for (const [T, an, L, w, ox, oy] of e.L) slice(q, c.x + ox, c.y + oy, an, L, w, dt - T, e.hold); q.globalAlpha = 1; };
  // Let go: blown off along e.ang, then nothing holds them, and they come down rocking from side to side. The ones that reach the ground lie there a moment
  FX_KINDS.hgDrift = function (q, e, u, dt) {
    if (e.u && !e.at) { const c = SigFx.body(View, e.u); e.at = true; e.x = c.x; e.y = c.y; }
    for (let i = 0; i < e.n; i++) {
      const h = b => jgH(i, e.seed2 || 1, b), z = (h(1) - 0.5) * 2, a = e.ang + z * e.wide / 2, sp = e.sp * (0.3 + 0.9 * h(2)), g = (1 - Math.exp(-dt * 3.4)) / 3.4, fall = 15 + 13 * h(3), w = 2.2 + h(4), ph = h(5) * TAU, sw = Math.min(1, dt * 1.6) * (5 + 5 * h(6)), sx = Math.sin(dt * w + ph) - Math.sin(ph) * (1 - Math.min(1, dt));
      const x0 = e.x + z * (e.span || 6) * Math.cos(e.slant || 0), y0 = e.y + z * (e.span || 6) * Math.sin(e.slant || 0), fy = e.fy + 7 * (h(7) - 0.4), y1 = y0 + Math.sin(a) * sp * g + fall * dt - 2.5 * Math.abs(sx), lay = y1 >= fy, x = x0 + Math.cos(a) * sp * g + sw * sx + (e.wind || 12) * dt * h(8), near = h(9) > 0.4; if (!side(near)) continue;
      const al = clamp((1 - u) / 0.28 - 0.5 * h(10), 0, 1); if (lay) petal(q, e.x + (x - e.x) * 0.98, fy, ph, 0.55, near ? 1 : 0, 1, al); else petal(q, x, y1, 0.5 * Math.PI + 1.1 * Math.cos(dt * w + ph) + (1 - Math.min(1, dt * 1.5)) * (a - 1.57), Math.cos(dt * w * 0.9 + ph * 2), near ? (h(11) > 0.4 ? 2 : 1) : 1, near ? (h(12) > 0.6 ? 1 : 0) : 1, al);
    }
  };
  for (const k of ['hgRing', 'hgStream', 'hgDrift']) both(k);
  const ringOf = (V, u, key) => { const v = V.vis.find(q => q.u === u); if (!v) return null; let S = v[key]; if (!S || !Fx.list.includes(S) || S.gone) { S = v[key] = put('hgRing', { v, n: 0, at: [], from: [], t0: V.F.t - 0.01, life: 1e7 }); S.pair.of = S; } return S; };
  const count = (S, n) => { S.n = S.pair.n = n; }, shut = (S, T) => { if (S) { S.gone = T; S.life = S.pair.life = T - S.t0 + 0.05; } };
  // struck by petals: the number has no CLEAN or GOOD on it (nobody pressed anything for it), and stands where they are by then
  const hurt = (V, e, T) => { const n = V.nums.length; SigFx.struck(V, e, T, e.from, 'taken', 1); for (const N of V.nums.slice(n)) N.from = null; };
  const on0 = SigFx.on; SigFx.on = function (V, e) {
    if (!/^hg[A-Z]/.test(e.id)) return on0.apply(this, arguments);
    const t = e.t, c = this.body(V, e.unit), d = T => Math.max(0, T - V.F.t), sd = Math.round(t * 97) & 1023, H = t + SLOW.hit;          // (H: when the counter reaches them)
    const v = V.vis.find(q => q.u === e.unit), fy = e.unit.y + 3;
    if (e.id === 'hgLeaf') { const S = ringOf(V, e.unit, 'hgRing'), h = V.of(e.from); if (!S) return; count(S, e.n); S.at[e.n - 1] = t; S.from[e.n - 1] = h ? { x: h.x + 12, y: h.y - 26 } : c; Sfx.play('whoosh', 0.02); return; }
    if (e.id === 'hgOff') {
      // a thin cut for each petal, every one at its own slant, and the last is the longest; then they are let go
      const step = Math.min(0.06, 0.42 / e.n), T = H + 0.17, end = T + step * (e.n - 1) + 0.05, L = []; for (let i = 0; i < e.n; i++) { const last = i === e.n - 1; L.push([i * step, last ? -0.42 : (i % 2 ? 0.55 : -0.75) + 0.7 * (jgH(i, sd, 5) - 0.5), last ? 50 : 20 + 7 * jgH(i, sd, 2), last ? 3 : 1.7, last ? 0 : 26 * Math.sin(i * 2.4), last ? 0 : 18 * Math.cos(i * 2.4)]); }
      shut(v && v.hgRing, T); Fx.kind('hgSlice', { u: e.unit, L, hold: 0.05, t0: T, life: step * e.n + 0.5 }); put('hgDrift', { u: e.unit, n: 8 + 2 * e.n, ang: -0.5, wide: 3.2, sp: 150, seed2: sd, fy, t0: end - 0.04, life: 2.1 });
      if (v) V.lights.push({ follow: v, r: 60, col: [255, 190, 215], a: 0.22, t0: end, life: 0.3 }); for (let i = 0; i < e.n; i += 2) Sfx.play('hrSwing', d(T + i * step), { i }); Sfx.play('hrCutS', d(end)); hurt(V, e, end); return;
    }
    if (e.id === 'hgStay') { const S = ringOf(V, e.unit, 'hgLow'); if (!S) return; count(S, 7); for (let i = 0; i < 7; i++) { S.at[i] = H + 0.1 + i * 0.06; S.from[i] = null; } return; }
    if (e.id === 'hgCut') {
      // its own moment, before the enemy does anything (TURN_FX_T.cut in js/engine.js): the breeze, a breath, one cut, and they come down
      const cut = 0.86, T = t + cut + 0.1; shut(v && v.hgLow, t); put('hgStream', { u: e.unit, n: 34, had: 7, cut, t0: t, life: cut + 0.15 });
      Fx.kind('hgSlice', { u: e.unit, L: [[0, -0.42, 62, 3.4, 0, 0]], hold: 0.16, t0: T, life: 0.6 }); put('hgDrift', { u: e.unit, n: 30, ang: -0.42, wide: 1.1, sp: 130, span: 40, slant: -0.42, seed2: sd, fy, t0: T + 0.03, life: 2.3 });
      if (v) V.lights.push({ follow: v, r: 64, col: [255, 190, 215], a: 0.22, t0: T, life: 0.35 }); Sfx.play('whoosh', 0.05); Sfx.play('hrSwing', d(T - 0.06)); Sfx.play('hrCutS', d(T)); hurt(V, e, T);
    }
  };
  // a few petals off every hit of his with it
  if (typeof HeroFx !== 'undefined') { const l0 = HeroFx.land; HeroFx.land = function (V, e) {
    l0.apply(this, arguments); const a = e.act, b = e.blow; if (!gsWorn() || !a || a.actor.kind !== 'hero' || a.move.pair || !b || b.def.ally || e.evaded || !(e.dmg > 0) || !a.target || a.target.side !== 'enemy') return;
    const c = V.contactAt(a), big = (b.def.wt || 5) >= 8; put('hgDrift', { x: c.x, y: c.y, n: big ? 11 : 6, ang: -0.5, wide: 1.6, sp: big ? 150 : 110, seed2: (Math.round(e.t * 97) & 1023) + b.i, fy: a.target.y + 3, t0: e.t, life: 1.5 });
  }; }
}
