'use strict';
// WHAT THE SMALL HOURS LEAVE BEHIND (docs/plan/82-area-5-acts-2-and-3.md, section 7; 2026-12-25). Loads after js/area5-gear.js and js/area5-gifts.js.
//   Brack (js/foes/brack*.js)   Pinch of Salt (brittle) for Simon: each hit deals more than the one before · the Cup for Celestia: her heals reach the bench
//   Nell                        nothing of her own. The Keeper gives Sophie the Crank, as before
//   Odile (js/theaterbarge.js)  the Black Glove: once a fight a friend's skill happens again, and three boons
//   Otto (js/blackpool.js)      the Hand Mirror: once a fight a big hit lands on the wearer's reflection, and three boons
// The Telescope and the Speaking Trumpet (the Two Admirals') still work for anyone who has them; nothing gives them any more.
Object.assign(FIGHT_MODS, {
  puppet5: 0,         // the Black Glove: this share of a friend's skill lands again, right after it, once a fight
  puppetN: 1,         // ...this many times a fight
  mirror5: 0,         // the Hand Mirror: a hit worth more than this share of the wearer's HP lands on their reflection
  mirrorN: 1,         // ...this many times a fight
  encore5: 0,         // Encore: after an ultimate, the next friend to attack deals this much more
  applause5: 0,       // Hold Your Applause: an attack on someone blocked CLEAN all the way through gives them this much Focus
  curtain5: 0,        // Curtain Up: this much more from everyone's first turn against an elite or a boss
  still5: 0,          // Still Water: this much more from a fighter nobody has hit since their last turn
  upside5: 0,         // The Other Way Up: this much more from a fighter under 30% HP
  pardon5: 0,         // I Do Beg Your Pardon: this much more to an enemy that has just attacked
});
const HRS_GIFTS = {
  brittle: { of: 'brack', name: 'Pinch of Salt', slot: 'weapon', who: 'duelist', rar: 4, relic: true, own: 'BRACK', stat: { str: 45, crit: 8 },
    fx: { longerYet: 0.1 }, text: 'Each hit of his attacks deals 10% more than the one before it.', fx5: { longerYet: 0.15 }, text5: 'Each hit of his attacks deals 15% more than the one before it.', embers: 380 },
  theCup: { of: 'brack', name: 'The Cup', slot: 'weapon', who: 'healer', rar: 4, relic: true, own: 'BRACK', stat: { mag: 46, res: 14, hp: 100 },
    fx: { toBench: 0.5 }, text: 'There\'s always some left in it. Her heals reach everyone on the bench for half as much.', fx5: { toBench: 0.8 }, text5: 'There\'s always some left in it. Her heals reach everyone on the bench for 80% as much.', embers: 380 },
  blackGlove: { of: 'odile', name: 'The Black Glove', slot: 'charm', rar: 5, relic: true, own: 'ODILE', stat: { str: 20, mag: 20, hp: 140 },
    fx: { puppet5: 0.5 }, text: 'Once each fight, the first skill a friend hits with happens again right after, at half strength.', fx5: { puppet5: 0.7, puppetN: 2 }, text5: 'Twice each fight, a skill a friend hits with happens again right after, at 70% strength.', embers: 700 },
  handMirror: { of: 'otto', name: 'The Hand Mirror', slot: 'charm', rar: 5, relic: true, own: 'OTTO', stat: { hp: 320, res: 26, def: 14 },
    fx: { mirror5: 0.33 }, text: "Once each fight, the first hit worth more than a third of the wearer's HP lands on their reflection instead.", fx5: { mirror5: 0.25, mirrorN: 2 }, text5: "Twice each fight, a hit worth more than a quarter of the wearer's HP lands on their reflection instead.", embers: 700 },
};
Object.assign(GEAR, HRS_GIFTS); if (typeof A5_GIVEN !== 'undefined') { Object.assign(A5_GIVEN, HRS_GIFTS); A5_GIVEN.theCrank.of = 'nell'; }
for (const id in HRS_GIFTS) { if (typeof NEW_WEAPONS !== 'undefined') NEW_WEAPONS[id] = HRS_GIFTS[id]; ITEMS['relic_' + id] = { name: 'Relic: ' + HRS_GIFTS[id].name, rar: HRS_GIFTS[id].rar, kind: 'relic', gear: id }; }
if (typeof A5_GIVES !== 'undefined') { A5_GIVES.brack = ['relic_brittle', 'relic_theCup']; A5_GIVES.nell = ['relic_theCrank']; }
if (typeof MOD_KIND !== 'undefined') Object.assign(MOD_KIND, { puppetN: 'max', mirrorN: 'max', mirror5: 'max' });
if (typeof A5_SECRET_BOONS !== 'undefined') { A5_SECRET_BOONS.odile = ['encore5', 'applause5', 'curtain5']; A5_SECRET_BOONS.otto = ['still5', 'upside5', 'pardon5']; }
if (typeof BOONS !== 'undefined') {
  const B = (own, name, text, mod) => ({ party: true, tier: 2, set: true, own, name, text, mod });
  Object.assign(BOONS, {
    encore5:   B('ODILE', 'Encore', 'After anyone uses an ultimate, the next friend to attack deals 50% more damage.', { encore5: 0.5 }),
    applause5: B('ODILE', 'Hold Your Applause', 'Block every hit of an attack CLEAN and that fighter gets 1 Focus.', { applause5: 1 }),
    curtain5:  B('ODILE', 'Curtain Up', "Everyone's first turn against an elite or a boss deals 40% more damage.", { curtain5: 0.4 }),
    still5:    B('OTTO', 'Still Water', "A fighter who hasn't been hit since their last turn deals 20% more damage.", { still5: 0.2 }),
    upside5:   B('OTTO', 'The Other Way Up', 'Fighters below 30% HP deal 35% more damage.', { upside5: 0.35 }),
    pardon5:   B('OTTO', 'I Do Beg Your Pardon', 'Enemies take 15% more damage until the next one of them attacks after they have.', { pardon5: 0.15 }),
  });
  BOONS.pardon5.text = 'The last enemy to attack takes 20% more damage.'; BOONS.pardon5.mod.pardon5 = 0.2;
}
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // a curtain, open, and a star in the gap
    encore5: ['ggggggggggggggg', 'rrRrrRrRrRrrRrr', 'rRrrRr...rRrrRr', 'rRrRr.....rRrRr', 'rRrRr..y..rRrRr', 'rRRr...y...rRRr', 'rRr..yyyyy..rRr', 'rRr...yyy...rRr', 'gg....y.y....gg', 'rRr..y...y..rRr', 'rRr.........rRr', 'rRrr.......rrRr', 'rRRr.......rRRr', 'bbbbbbbbbbbbbbb', 'BBBBBBBBBBBBBBB'],
    // two hands, nearly together
    applause5: ['...............', '..y....y....y..', '...y...y...y...', '...............', '....ww...ww....', '....wwn.nww....', '.ww.wwn.nww.ww.', '.wwnwwn.nwwnww.', '.wwwwwn.nwwwww.', '..wwwwn.nwwww..', '..wwwwn.nwwww..', '...wwwn.nwww...', '...rrr...rrr...', '...RRR...RRR...', '...............'],
    curtain5: ['ggggggggggggggg', 'rrRrrRrrrRrrRrr', 'rRrrRrrRrrRrrRr', 'rRrrRrrRrrRrrRr', 'rRrrRrrRrrRrrRr', 'rRrrRrrRrrRrrRr', 'rRrrRrrRrrRrrRr', 'gggggggGggggggg', '..y....y....y..', '..y....y....y..', '...............', '..yyy.yyy.yyy..', 'bbbbbbbbbbbbbbb', 'BBBBBBBBBBBBBBB', '...............'],
    // the moon, and the moon
    still5: ['.....yyyyy.....', '....yywwyyy....', '...yywwyyyyy...', '...yywyyyyyy...', '...yyyyyyyyy...', '....yyyyyyy....', '.....yyyyy.....', 'IIIIIIIIIIIIIII', '.....iiiii.....', '...iiiiiiiii...', '...............', '....iiiiiii....', '......iiiii....', '...............', '......iii......'],
    // somebody standing on nothing, the wrong way up
    upside5: ['iiiiiiiiiiiiiii', '.....n...n.....', '.....n...n.....', '.....nn.nn.....', '.....nnnnn.....', '...n.nnnnn.n...', '...nnnnnnnnn...', '.....nnynn.....', '......www......', '.....wwwww.....', '.....wwwww.....', '......nnn......', '...r.......r...', '....r.....r....', '...............'],
    // a letter, a bit wet
    pardon5: ['...............', '...............', '.wwwwwwwwwwwww.', '.wnwwwwwwwwwnw.', '.wwnwwwwwwwnww.', '.wwwnwwwwwnwww.', '.wwwwnwwwnwwww.', '.wwwwwnrnwwwww.', '.wwwwwrRrwwwww.', '.wwwwwwrwwwwww.', '.wwwwwwwwwwwww.', '.nnnnnnnnnnnnn.', '...i.....i..i..', '...I..i..I.....', '......I........'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
{
  const M = u => (u && u.mods) || {}, G = F => F.mods || {}, live = (F, s) => F.living(s).filter(u => !u.off), hits = a => !!a && !a.counter && !a.move.ally && a.blows.some(b => !b.def.beat && (b.def.str || b.def.mag)), big = F => F.units.some(u => u.side === 'enemy' && KITS[u.kind] && (KITS[u.kind].elite || KITS[u.kind].boss));
  const tb0 = twBoost; twBoost = function (F, a, b, beat) {
    let k = tb0(F, a, b, beat); const u = a.actor, T = b.struckU || a.target, m = G(F), d = b.def; if (beat || !(d.str || d.mag) || u.side === 'enemy') return k;
    if (m.encore5 && F.h5Enc && F.h5Enc !== u && !a.counter) { k *= 1 + m.encore5; a.h5Enc = true; fightBoonOnce(F, a, u, 'encore5'); }
    if (m.curtain5 && !a.counter && !u.h5Been && big(F)) { k *= 1 + m.curtain5; fightBoonOnce(F, a, u, 'curtain5'); }
    if (m.still5 && !a.counter && u.turnN > 1 && !u.h5Hit) { k *= 1 + m.still5; fightBoonOnce(F, a, u, 'still5'); }
    if (m.upside5 && u.hp < u.hpMax * 0.3) { k *= 1 + m.upside5; fightBoonOnce(F, a, u, 'upside5'); }
    if (m.pardon5 && T && F.h5Last === T) k *= 1 + m.pardon5; return k;
  };
  // ---- a big one, and there are two of them standing there
  const cg0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    const r = cg0.apply(this, arguments), T = a.target, m = M(T); if (!(r > 0) || a.actor.side !== 'enemy' || !T || T.side !== 'hero' || !m.mirror5 || (T.h5Mir || 0) >= (m.mirrorN || 1) || r <= T.hpMax * m.mirror5) return r;
    T.h5Mir = (T.h5Mir || 0) + 1; fightEmit(F, 'h5Mirror', { unit: T, n: r }); fightBoon(F, T, 'mirror5'); return 0;
  };
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) { if (u.side === 'hero' && dmg > 0 && F.act && F.act.actor.side === 'enemy') u.h5Hit = true; return fh0.apply(this, arguments); };
  const fr0 = fightResolve; fightResolve = function (F, a, b) { const r = fr0.apply(this, arguments), u = a.actor, T = a.target, d = b.def; if (u.side === 'enemy' && G(F).applause5 && T && T.side === 'hero' && (d.str || d.mag) && !d.beat) { const D = a.h5App = a.h5App || {}, q = D[T.id] = D[T.id] || { u: T, ok: true }; if (b.grade !== 'clean') q.ok = false; } if (u.side === 'hero' && b.dmg > 0 && hits(a) && T && T.side === 'enemy') { a.h5Dmg = (a.h5Dmg || 0) + b.dmg; a.h5To = b.struckU || T; } return r; };
  // ---- the glove: whoever wears it pulls, and the friend's skill goes in again (here, and not after the turn's end, so that it can win the fight)
  const ua0 = upActEnd; upActEnd = function (F) {
    ua0.apply(this, arguments); const a = F.lastAct, u = a && a.actor; if (!a || u.side !== 'hero') return;
    if (a.h5Dmg > 0 && a.move.cost && !a.move.ult && !a.free && !a.trDeal && !F.over) { const w = live(F, 'hero').find(h => h !== u && !h.down && M(h).puppet5 && (h.h5Pup || 0) < (M(h).puppetN || 1)); if (w) { const E = live(F, 'enemy').filter(e => !e.passive), T = a.h5To && !a.h5To.down && !a.h5To.off ? a.h5To : E[0]; if (T) { w.h5Pup = (w.h5Pup || 0) + 1; const n = Math.max(1, Math.round(a.h5Dmg * M(w).puppet5)); fightEmit(F, 'h5Puppet', { unit: T, from: w, by: u, n }); sigHit(F, T, n); F.followWait = Math.max(F.followWait || 0, 1.15); fightBoon(F, w, 'puppet5'); } } }
  };
  const ae0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a.actor, m = G(F), out = ae0.apply(this, arguments);
    if (u.side === 'enemy') { if (hits(a)) F.h5Last = u; if (a.h5App) for (const k in a.h5App) { const q = a.h5App[k]; if (q.ok && !q.u.down) { fightGain(q.u, m.applause5); fightBoon(F, q.u, 'applause5'); } } return out; }
    if (!a.free) { u.h5Been = true; u.h5Hit = false; } if (a.h5Enc) F.h5Enc = null; if (m.encore5 && a.move.ult) F.h5Enc = u;
    return out;
  };
}
// ---------------------------------------------------------------- what you see of it
if (typeof View !== 'undefined' && View.on && typeof FX_KINDS !== 'undefined') {
  const px = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  // red threads out of one hand into a friend, tight, and one long red cut across whoever they've just hit
  FX_KINDS.h5Pull = (q, e, u, dt) => { const k = clamp(dt / 0.16, 0, 1), out = 1 - clamp((dt - 0.6) / 0.25, 0, 1); if (out <= 0) return; q.save(); for (let i = 0; i < 5; i++) { const x1 = e.x1 - 10 + i * 5, y1 = e.y1 - 16 + (i * 7) % 24, sag = 26 * (1 - k); for (let j = 0; j <= 54; j++) { const v = j / 54; q.globalAlpha = out * (0.75 + 0.25 * Math.sin(v * 12 + i)); px(q, lerp(e.x0, x1, v), lerp(e.y0, y1, v) + Math.sin(v * Math.PI) * sag, 1, 1, (j + Math.floor(dt * 60)) % 19 < 3 ? '#ffffff' : '#e0384c'); } } q.restore(); };
  FX_KINDS.h5Cut = (q, e, u, dt) => { const k = clamp(dt / 0.07, 0, 1), out = 1 - clamp((dt - 0.16) / 0.3, 0, 1); if (out <= 0) return; q.save(); q.globalAlpha = out; const L = 74; for (let i = -L; i < lerp(-L, L, k); i++) { const v = i / L, w = 5.5 * Math.pow(1 - v * v, 1.4) * (0.4 + 0.6 * out); px(q, e.x + i, e.y - i * 0.55 - w, 1, w * 2 + 1, '#a01c30'); if (w > 1.4) px(q, e.x + i, e.y - i * 0.55 - w * 0.5, 1, w + 1, '#ffd0c8'); } q.restore(); };
  // a hand mirror as tall as they are, them in it, and it takes the hit
  FX_KINDS.h5Mir = (q, e, u, dt) => { const k = smooth(clamp(dt / 0.09, 0, 1)), br = clamp((dt - 0.16) / 0.7, 0, 1); q.save(); const X = e.x, Y = e.y - 24, W = 19 * k, H = 30; if (br <= 0) { for (let j = -H; j <= H; j++) { const w = W * Math.sqrt(Math.max(0, 1 - (j / H) ** 2)); px(q, X - w - 2, Y + j, w * 2 + 4, 1, '#0c1420'); px(q, X - w - 1, Y + j, w * 2 + 2, 1, '#c8a050'); px(q, X - w, Y + j, w * 2, 1, j < -8 ? '#b8dce8' : j < 10 ? '#7cb0c8' : '#4c809c'); if ((j + 40) % 17 < 5) px(q, X - w * 0.6, Y + j, w * 0.7, 1, '#f0fcff'); } } else for (let i = 0; i < 34; i++) { const h = j => hash2(i, j, 8201), a = h(1) * Math.PI * 2, r = (6 + 22 * h(2)) + br * (30 + 60 * h(3)), z = 2 + 5 * h(4) * (1 - br); q.globalAlpha = 1 - br; const x = X + Math.cos(a) * r * 0.8, y = Y + Math.sin(a) * r + 60 * br * br; for (let j = 0; j < z; j++) px(q, x - (z - j) / 2, y + j, z - j, 1, i % 4 ? '#7cb0c8' : '#f0fcff'); } q.restore(); };
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments), T = e.t, v = e.unit && this.of(e.unit);
    if (e.type === 'h5Puppet' && v) { const f = this.of(e.from), b = this.of(e.by); if (f && b) Fx.list.push({ type: 'h5Pull', x0: f.x + 8, y0: f.y - 26, x1: b.x, y1: b.y - 24, t0: T + 0.1, life: 0.9, front: true }); Fx.list.push({ type: 'h5Cut', x: v.x, y: v.y - Math.min(60, (KITS[e.unit.kind].pickY || 40) * 0.8), t0: T + 0.5, life: 0.5, front: true }); this.num(e.by, null, 0, 'AGAIN', 'haste', T + 0.2); this.num(e.unit, e.n, 0.52, null, null, T + 0.52); this.shake = { t0: T + 0.5, amp: 3, dir: 1, len: 0.22 }; Sfx.play('ting', 0.1); Sfx.play('edgHeavy', 0.5); }
    if (e.type === 'h5Mirror' && v) { Fx.list.push({ type: 'h5Mir', x: v.x + 14, y: v.y, t0: T, life: 0.95, front: true }); this.num(e.unit, null, 0, 'REFLECTION: -0', 'haste', T + 0.12); Sfx.play('ting', 0.02); Sfx.play('glass', 0.15); }
    return r;
  };
}
// ---------------------------------------------------------------- in the hand, and in the bags
if (typeof WEAPON_LOOKS !== 'undefined') {
  const SALT = ['#5c6c84', '#a4b8cc', '#e4eef6', '#ffffff'], BLK = ['#080c1a', '#1c2440', '#48587c', '#98acd0'], GOLD = ['#5c3c10', '#a87828', '#ecc054', '#fff0b0'], SEA = ['#0c3a5a', '#2a8ab8', '#8ae0f4', '#f0ffff'];
  Object.assign(WEAPON_LOOKS, {
    brittle: { len: 30, w: 1, blade: 'needle', guard: 'a5none', steel: SALT, guardC: BLK, core: SEA, x: ['h5salt'], glow: '#e8f4ff' },
    theCup: { wood: BLK, brass: GOLD, lamp: ['#1c6c94', '#5cc0e0', '#c8f4ff', '#ffffff'], cage: 'h5cup', crook: 'fork', bells: 0, glow: '#8ae0f4', aura: 'motes' },
  });
  const R = a => Looks.ramp(a);
  if (typeof lookRapier === 'function') { const lr = lookRapier; lookRapier = function (at, L) {
    if (!(L.x || []).includes('h5salt')) return lr(at, L); const S = R(L.steel), G = R(L.guardC), C = R(L.core), n = L.len, w = d => (d < 5 ? 1.9 : 2.5 - 1.3 * (d - 5) / (n - 5)) + 0.7 * Math.sin(d * 1.9) * (d < n - 4 ? 1 : 0);          // a long blade grown out of salt: no two edges of it the same, cracked across, and whole
    const A = [], B = []; for (let d = 1.5; d <= n; d += 2.4) { A.push(at(d, -w(d))); B.unshift(at(d, w(d + 0.8))); } prPart(); prPoly(A.concat([at(n + 1.6)], B), S, 0.55); prLine(at(3, -0.9), at(n - 2, -0.3), S.h, true); for (const [d, k] of [[7, 1], [12.4, -1], [17.6, 1], [22, -1]]) { prLine(at(d, -1.8 * k), at(d + 1.6, 0.2), S.d, true); prLine(at(d + 1.6, 0.2), at(d + 1, 1.8 * k), S.d, true); prDot(at(d + 0.6, -1.7), S.h); }
    prPart(); for (const [d, k] of [[0.6, -3], [0.9, 2.8], [2.4, -2.2]]) { prCap(at(0.8), at(d + 1.4, k), 1, 0.5, S, 0.6); } prPart(); prCap(at(0.4), at(-4.6), 0.95, 1.1, G, 0.6); for (const d of [-0.8, -2.2, -3.6]) prLine(at(d, -0.9), at(d - 0.7, 0.9), G.h, true); prDot(at(-5, 0), C.h);
  }; }
  if (typeof lookLantern === 'function') { const ll = lookLantern; lookLantern = function (G, Rr, p) {
    ll(G, Rr, p); const L = Looks.of('healer'); if (!L || L.cage !== 'h5cup') return; const B = R(L.brass), lit = R(L.lamp), g = clamp(p.glow, 0, 1), W = g > 0.2 ? lit : R(SEA), c = G.lamp, P = (x, y) => ({ x: c.x + x, y: c.y + y }), t = typeof App !== 'undefined' ? App.wall || 0 : 0;          // a small gold cup with no lid, and what's in it won't lie flat
    prPart(); prPoly([P(-4.4, -2.4), P(4.4, -2.4), P(3.4, 2), P(1.6, 3.6), P(-1.6, 3.6), P(-3.4, 2)], B, 0.5); prPart(); prCap(P(0, 3.6), P(0, 5.2), 0.7, 0.7, B, 0.6); prPart(); prCap(P(-2.2, 5.8), P(2.2, 5.8), 0.7, 0.7, B, 0.6); prPart(); prEll(P(0, -2.6), 4, 1.3, W, 0.4); prLine(P(-3, -0.6), P(-2.2, 1.8), B.h, true); prDot(P(2.4, 0.4), B.d); for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; if (u < 0.8) prDot(P(-2 + i * 2 + Math.sin(t * 3 + i), -3.6 - 5 * u * (0.5 + g)), u < 0.4 ? W.h : W.l); }
  }; }
}
if (typeof IT_ART !== 'undefined') {
  Object.assign(IT_ART, {
    h5salt: '.........ww/........wsw/.......wls./......wsw../.....wlw.../....wsl..../...wlw...../.dwsl....../..ddw....../.dd.d....../dd.........',
    h5cup: '....u...u../...u..w..../.CCCCCCCCC./CyuuwuuUUyC/CwyyyyyyyoC/.CwyyyyyoC./.CwyyyyyoC./..CyyyyoC../...CCyCC.../....CyC..../..CyyyyyC..',
    h5glove: '..C.CC.C.../.CcCccCcC../.CcCccCcC../.CcCccCcCC./.CcccccccwC/CCcccccccC./CcccccccC../.CccccccC../..CrrrrC.../..CcccccC../..CCCCCCC..',
    h5mirror: '...CCCCC.../..CyyyyyC../.CywwuuUyC./.CywuuUUyC./.CyuuUUUyC./.CyuUUUwyC./..CyyyyyC../...CCyCC.../....CyC..../....CyC..../....CCC....',
  });
  Object.assign(IT_SPECIAL, { brittle: 'h5salt', theCup: 'h5cup', blackGlove: 'h5glove', handMirror: 'h5mirror' });
  Object.assign(IT_PAL, { brittle: ['#6c809c', '#d8e8f4', '#48587c'], theCup: ['#8a5e14', '#f0c04a', '#5a3c0a'], blackGlove: ['#1c1c30', '#5c5c84', '#0c0c18'], handMirror: ['#8a5e14', '#f0c04a', '#5a3c0a'] });
}
