'use strict';
// (docs/plan/86-arena.md, section 7) What Iron and Light give, three pieces each. Same rules as js/arena-gear.js, which has the rest and loads right before this.
//  - Iron's three all count, like its fights: breaths, hits, turns.
//  - Light's three all get there later, like its fights: a hit five hits from now, water that comes down next turn, a light that's still on its way.
// To add one: its mods, a row in AG2_GIFTS, its rule, what it looks like, and what it says when it's pointed at. Names start with ag.
Object.assign(FIGHT_MODS, {
  agBreath: 0,        // Dragon Tooth: what one breath adds
  agFourth: 0,        // Engine Plate: which hit in a row does nothing
  agKey: 0,           // The Last Key: how much Focus the door gives
  agPane: 0,          // The Middle Pane: how many clean hits light all of it
  agWait: 0,          // Held Water: how much of a hit waits
  agSlow: 0,          // Slow Light: how much of the ultimate comes back
});
const AG_BREATHS = 3, AG_KEYS = 3, AG_STAR = 2;
const AG2_GIFTS = {
  // ---- Iron (after Glass)
  dragonTooth: { name: 'Dragon Tooth', slot: 'weapon', rar: 4, stat: { str: 50, crit: 9 }, embers: 420,
    fx: { agBreath: 0.14 }, text: "Each basic attack draws in a breath, up to 3. The next damaging skill uses all breaths for 14% more damage per breath.",
    fx5: { agBreath: 0.19 }, text5: "Each basic attack draws in a breath, up to 3. The next damaging skill uses all breaths for 19% more damage per breath." },
  enginePlate: { name: 'Engine Plate', slot: 'armor', rar: 4, stat: { hp: 420, def: 38, res: 10 }, embers: 420,
    fx: { agFourth: 4 }, text: "Every 4th hit that gets through the wearer's guard does nothing.",
    fx5: { agFourth: 3 }, text5: "Every 3rd hit that gets through the wearer's guard does nothing." },
  lastKey: { name: 'The Last Key', slot: 'charm', rar: 4, stat: { str: 22, mag: 22, spd: 3 }, embers: 420,
    fx: { agKey: 2 }, text: "Every 3rd turn the wearer takes, a door opens and gives them 2 Focus.",
    fx5: { agKey: 3 }, text5: "Every 3rd turn the wearer takes, a door opens and gives them 3 Focus." },
  // ---- Light (after Iron)
  middlePane: { name: 'The Middle Pane', slot: 'weapon', who: 'duelist', rar: 4, stat: { str: 51, crit: 9 }, embers: 460,
    fx: { agPane: 5 }, text: "Each CLEAN hit from Simon lights 1 pane. With all 5 lit, his next CLEAN hit deals double damage and the panes go dark.",
    fx5: { agPane: 4 }, text5: "Each CLEAN hit from Simon lights 1 pane. With all 4 lit, his next CLEAN hit deals double damage and the panes go dark." },
  heldWater: { name: 'Held Water', slot: 'armor', rar: 4, stat: { hp: 440, def: 36, res: 18 }, embers: 460,
    fx: { agWait: 0.35 }, text: "35% of the damage the wearer takes from each hit is held until their next turn. One CLEAN block before then removes all held damage.",
    fx5: { agWait: 0.5 }, text5: "50% of the damage the wearer takes from each hit is held until their next turn. One CLEAN block before then removes all held damage." },
  slowLight: { name: 'Slow Light', slot: 'charm', rar: 4, stat: { str: 24, mag: 24, cdmg: 8 }, embers: 460,
    fx: { agSlow: 0.25 }, text: "Two turns after the wearer's ultimate, its light lands and deals 25% of the ultimate's damage again.",
    fx5: { agSlow: 0.35 }, text5: "Two turns after the wearer's ultimate, its light lands and deals 35% of the ultimate's damage again." },
};
for (const id in AG2_GIFTS) {
  const G = Object.assign(AG2_GIFTS[id], { relic: true, own: 'THE ARENA' }); GEAR[id] = AG_GIFTS[id] = G;
  if (typeof NEW_WEAPONS !== 'undefined' && G.slot === 'weapon') NEW_WEAPONS[id] = G;
  if (typeof ITEMS !== 'undefined') ITEMS['relic_' + id] = { name: 'Relic: ' + G.name, rar: G.rar, kind: 'relic', gear: id };
}
Object.assign(ArenaGifts.LIST, { iron: ['dragonTooth', 'enginePlate', 'lastKey'], light: ['middlePane', 'heldWater', 'slowLight'] });
Object.assign(ArenaGifts.EMBERS, { iron: 1200, light: 1300 });

// ---------------------------------------------------------------- the rules
{
  const M = (u, k) => (u && u.side === 'hero' && u.mods && u.mods[k]) || 0, hurts = d => !!(d.str || d.mag) && !d.beat, nHits = m => (m.blows || []).filter(hurts).length;
  const isSkill = m => !!m.cost && !m.ult && !m.pair, isBasic = m => !m.cost && !m.ult && !m.pair && !m.ally && !m.agFavor && nHits(m) > 0;
  // Dragon Tooth: a skill spends the breaths as it starts, so every hit of it has them (a.agMore: js/arena-gear.js twBoost)
  const fs0 = fightStart; fightStart = function (F, u, id, t) {
    const r = fs0.apply(this, arguments), a = F.act, m = MOVES[id]; if (!a || a.id !== id || a.actor !== u || !M(u, 'agBreath') || !u.agAir || !isSkill(m) || m.ally || !nHits(m)) return r;
    a.agMore = (a.agMore || 0) + M(u, 'agBreath') * u.agAir; a.agOut = u.agAir; u.agAir = 0; fightEmit(F, 'agOut', { unit: u, n: a.agOut, act: a }); fightBoon(F, u, 'agBreath'); return r;
  };
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const r = fr0.apply(this, arguments), u = a.actor; if (u.side !== 'hero' || !a.done || a.counter) return r; const T = b.struckU || b.tgt || a.target;
    if (a.agOut && !a.agFlamed && T && T.side === 'enemy') { a.agFlamed = true; fightEmit(F, 'agFlame', { unit: T, from: u, n: a.agOut }); }
    if (M(u, 'agBreath') && isBasic(a.move) && !a.agIn && (u.agAir || 0) < AG_BREATHS) { a.agIn = true; u.agAir = (u.agAir || 0) + 1; fightEmit(F, 'agIn', { unit: u, n: u.agAir }); }
    return r;
  };
  // Engine Plate: only what gets through counts. (sidestep: no Slow or status of that one either)
  const cg0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    dmg = cg0.apply(this, arguments); const t = a.target, n = t && !t.down && a.actor.side === 'enemy' ? M(t, 'agFourth') : 0; if (!n || !(dmg > 0)) return dmg;
    t.agBeat = (t.agBeat || 0) + 1; if (t.agBeat < n) { fightEmit(F, 'agBeat', { unit: t, n: t.agBeat, of: n }); return dmg; }
    t.agBeat = 0; b.sidestep = true; b.agLess = dmg; fightEmit(F, 'agPlate', { unit: t, by: a.actor }); fightBoon(F, t, 'agFourth'); return 0;
  };
  // The Last Key: a moment of its own at the start of the turn
  TURN_STEPS.push((F, u, S) => {
    if (!M(u, 'agKey') || S.fr || u.skip) return; u.agTurn = (u.agTurn || 0) + 1; if (u.agTurn < AG_KEYS) return; u.agTurn = 0; const was = u.focus; fightGain(u, M(u, 'agKey')); fightEmit(F, 'agDoor', { unit: u, n: u.focus - was }); fightBoon(F, u, 'agKey');
  });
  const AG2_T = { agDoor: 0.85, agSpill: 0.75, agStarIn: 1.2 }, tt0 = turnFxTime; turnFxTime = function (type, d) { return AG2_T[type] || tt0.apply(this, arguments); };
  // The Middle Pane: with all of it lit, the next clean hit is the one. (b.agMid: that one)
  const own = (a, b) => a.actor.side === 'hero' && !a.counter && !(b.def.partner && a.partner) && hurts(b.def), litUp = u => M(u, 'agPane') > 0 && (u.agPn || 0) >= M(u, 'agPane');
  const tw0 = twBoost; twBoost = function (F, a, b, beat) { const k = tw0.apply(this, arguments); if (beat || !own(a, b) || b.grade !== 'clean' || !litUp(a.actor)) return k; b.agMid = true; return k * 2; };
  const fr1 = fightResolve; fightResolve = function (F, a, b) {
    const r = fr1.apply(this, arguments), T = b.struckU || b.tgt || a.target, u = a.actor;
    if (b.agMid) { b.agMid = false; u.agPn = 0; if (T && T.side === 'enemy') fightEmit(F, 'agMid', { unit: T, from: u, act: a }); fightBoon(F, u, 'agPane'); }
    else if (M(u, 'agPane') && own(a, b) && b.grade === 'clean' && T && T.side === 'enemy' && b.dmg > 0 && !litUp(u)) { u.agPn = (u.agPn || 0) + 1; fightEmit(F, 'agPaneUp', { unit: u, n: u.agPn, of: M(u, 'agPane') }); }
    // Held Water: one clean block, or a clean dodge, and it's gone
    if (u.side === 'enemy' && T && T.side === 'hero' && T.agWet > 0 && b.grade === 'clean' && !b.copyTook && !T.down) { const n = T.agWet; T.agWet = 0; fightEmit(F, 'agWash', { unit: T, n }); fightBoon(F, T, 'agWait'); }
    return r;
  };
  // ...and what gets through leaves some of itself overhead
  const cg1 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    dmg = cg1.apply(this, arguments); const t = a.target, k = t && !t.down && a.actor.side === 'enemy' ? M(t, 'agWait') : 0; if (!k || !(dmg > 1)) return dmg;
    const n = Math.min(dmg - 1, Math.round(dmg * k)); if (n < 1) return dmg; t.agWet = (t.agWet || 0) + n; b.agLess = (b.agLess || 0) + n; fightEmit(F, 'agHeld', { unit: t, n: t.agWet, by: a.actor }); return dmg - n;
  };
  const fh1 = fightHurt; fightHurt = function (F, u) { const r = fh1.apply(this, arguments); if (u.down) u.agWet = 0; return r; };
  TURN_STEPS.push((F, u) => {          // (it never takes the last of anybody)
    if (u.side !== 'hero' || !(u.agWet > 0)) return; const n = Math.min(u.agWet, u.hp - 1); u.agWet = 0; if (n < 1) return; fightHurt(F, u, n); fightEmit(F, 'agSpill', { unit: u, dmg: n });
  });
  // Slow Light: who the ultimate hurt, and how much. (a.agD: js/arena-gear.js)
  const ua1 = upActEnd; upActEnd = function (F) {
    const r = ua1.apply(this, arguments), a = F.lastAct; if (!a || !a.actor || a.agStarred || !a.move.ult || a.counter || !M(a.actor, 'agSlow') || !a.agD || !a.agD.size) return r;
    a.agStarred = true; a.actor.agStar = { D: [...a.agD], n: AG_STAR, el: a.move.el || null }; fightEmit(F, 'agStarUp', { unit: a.actor }); return r;
  };
  TURN_STEPS.push((F, u, S) => {
    const A = u.agStar; if (!A || u.side !== 'hero' || --A.n > 0) return; u.agStar = null; const L = F.living('enemy').filter(e => !e.off), hits = [];
    for (const [o, d] of A.D) { const to = o && !o.down && !o.off ? o : L.find(e => !e.down); if (!to) continue; const h = sigHit(F, to, d * M(u, 'agSlow')); hits.push({ unit: to, dmg: h.dmg, killed: h.killed }); } if (!hits.length) return;
    fightEmit(F, 'agStarIn', { unit: hits[0].unit, from: u, hits }); fightBoon(F, u, 'agSlow'); if (!F.over && !F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); }
  });
  // the numbers in the menu, and what auto-battle makes of it
  if (typeof foreseeDamage === 'function') { const fd0 = foreseeDamage; foreseeDamage = function (F, me, u, m) { const d = fd0.apply(this, arguments); return d > 0 && me && me.side === 'hero' && me.agAir && isSkill(m) ? d * (1 + M(me, 'agBreath') * me.agAir) : d; }; }
  if (typeof autoValue === 'function') { const av0 = autoValue; autoValue = function (F, u, id, cmd, t, ctx) {
    const v = av0.apply(this, arguments), m = MOVES[id]; if (!m || !(v > 0) || v >= 4000 || !M(u, 'agBreath') || m.ally || !t || t.side !== 'enemy') return v; const hit = Math.min(t.hp, autoDamage(F, u, m, t).dmg);
    if (isSkill(m) && u.agAir) return v + hit * M(u, 'agBreath') * u.agAir; if (isBasic(m) && (u.agAir || 0) < AG_BREATHS) return v + hit * M(u, 'agBreath') * 1.2; return v;
  }; }
  const fc0 = fightCounters; fightCounters = function (F) {
    const out = fc0.apply(this, arguments); for (const u of F.units) if (u.side === 'hero' && !u.down && u.mods) { const add = (key, n, max) => { if (u.mods[key]) out.push({ key, unit: u, n, max }); }; add('agBreath', u.agAir || 0, AG_BREATHS); add('agFourth', u.agBeat || 0, u.mods.agFourth); add('agKey', u.agTurn || 0, AG_KEYS); add('agPane', u.agPn || 0, u.mods.agPane); } return out;
  };
}

// ================================================================ what it all looks like
AgShow.air = AG_BREATHS;          // how many of the tooth's lights are on (out of a fight: all of them)
AgShow.panes = 5;                 // ...and of the panes in Simon's blade
if (typeof WEAPON_LOOKS !== 'undefined') {
  const TOOTH = ['#4a3c30', '#a89478', '#e4d8bc', '#fffdf2'], HIDE = ['#0c1c26', '#1c4454', '#34788a', '#7cc4cc'], AIR = ['#0c3868', '#2484dc', '#7ce0ff', '#ffffff'], COLD = ['#26303c', '#46566a', '#6c8096', '#a0b4c4'];
  // a dragon's tooth as long as his arm, bound at the root with a strip of the skin
  WEAPON_LOOKS.dragonTooth = { blade: { half: [[0, 2.0], [0.12, 2.9], [0.4, 3.0], [0.7, 2.2], [0.9, 1.1], [1, 0.1]], core: [0.02, 0.03] }, steel: TOOTH, guard: HIDE.slice(0, 3), grip: '#1c4454', soul: ['#2484dc', '#7ce0ff', '#ffffff'], x: ['agTooth'], glow: '#58c8ff' };
  const R = a => Looks.ramp(a), lk = Looks.key; Looks.key = function (kind) { const k = lk.call(this, kind); return k === 'dragonTooth' ? k + AgShow.air : k === 'middlePane' ? k + AgShow.panes : k; };
  if (typeof lookSwordX === 'function') { const sx = lookSwordX; lookSwordX = function (H, T, P) {
    sx(H, T, P); const X = P.lookX; if (!X || !X.includes('agTooth')) return; const dx = T.x - H.x, dy = T.y - H.y, L = Math.hypot(dx, dy) || 1; if (L <= 9) return; const ux = dx / L, uy = dy / L, at = (d, w = 0) => ({ x: H.x + ux * d - uy * w, y: H.y + uy * d + ux * w }), q = k => 1.8 + Math.max(1.5, L - 1.8) * k, S = R(TOOTH), D = R(HIDE);
    // it bends a bit toward the edge, and there are growth lines round the root
    prPart(); prPoly([at(q(0.62), 1.8), at(q(0.8), 2.4), at(q(1.02), 3.2), at(q(0.92), 0.2), at(q(0.7), -1.2)], S, 0.6); prLine(at(q(0.1), -2.2), at(q(0.86), -0.8), S.h, true); for (const k of [0.13, 0.2, 0.29]) prLine(at(q(k), -2.7), at(q(k + 0.03), 2.8), S.d, true);
    // three small holes in it that light up as it breathes in
    for (let i = 0; i < AG_BREATHS; i++) { const on = i < AgShow.air, c = at(q(0.4 + i * 0.16), 0.3), Q = R(on ? AIR : COLD); prPart(); prEll(c, on ? 1.5 : 1.2, on ? 1.5 : 1.2, Q, on ? 0.9 : 0.4); if (on) prDot(c, Q.h); }
    prPart(); for (const d of [-1.6, 0, 1.6]) prCap(at(d, -2.4), at(d + 0.8, 2.4), 0.9, 0.9, D, 0.6); prDot(at(0, -1.8), D.h); prPart(); prPoly([at(1.8, -2.6), at(3.4, -5), at(4.2, -2.4)], D, 0.7); prPart(); prPoly([at(1.8, 2.6), at(3.4, 5), at(4.2, 2.4)], D, 0.5);
  }; }
  // a feather out of her wing: a leaf of red glass as long as a rapier, in lead, with a round gold pane near the end. The panes light up from the hand to there
  WEAPON_LOOKS.middlePane = { len: 30, w: 1.6, blade: 'agglass', guard: 'agnone', steel: ['#54081c', '#c01c38', '#ff8c78', '#ffe4d4'], guardC: ['#5c2c04', '#b06c0c', '#f0a820', '#ffdc6c'], core: ['#5c2c04', '#f0a820', '#ffdc6c', '#fffce8'], x: ['agWindow'], glow: '#ff7868' };
  if (typeof lookRapier === 'function') { const lr = lookRapier; lookRapier = function (at, L) {
    const X = L.x || []; if (!X.includes('agWindow')) return lr(at, L); const G = R(L.guardC), Y = R(L.core), LIT = R(['#c01c38', '#ff5c50', '#ffa890', '#fff0e0']), DIM = R(['#3c0614', '#7c1028', '#b02c40', '#e07c78']), n = L.len, INK = '#0a0710', w = k => 0.7 + 2.9 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(k, 0, 1), 0.8)), 0.8);
    const K = [0.1, 0.27, 0.43, 0.58, 0.71, 0.84]; for (let i = 0; i < 5; i++) { const a = K[i], b = K[i + 1], C = i < AgShow.panes ? LIT : DIM; prPart(); prPoly([at(n * a, -w(a)), at(n * b, -w(b)), at(n * b, w(b)), at(n * a, w(a))], C, 0.6); }
    prPart(); prPoly([at(n * 0.84, -w(0.84)), at(n * 1.02, 0), at(n * 0.84, w(0.84))], AgShow.panes > 4 ? LIT : DIM, 0.6); prPart(); prEll(at(n * 0.78), 1.6, 1.6, Y, 0.9); prDot(at(n * 0.78, -0.4), Y.h);
    for (let i = 1; i < 5; i++) prLine(at(n * K[i], -w(K[i])), at(n * K[i] + 1.4, w(K[i])), INK, true); prLine(at(3), at(n * 0.71), INK, true);
    prPart(); prCap(at(1.6, -4.2), at(1.6, 4.2), 0.9, 0.9, G, 0.6); prPart(); prPoly([at(0.4, -1.6), at(3.6, 0), at(0.4, 1.6)], G, 0.7); prPart(); prCap(at(0.4), at(-4), 0.8, 0.8, G, 0.5); prPart(); prEll(at(-4.8), 1.3, 1.3, R(['#1844c0', '#3c88f8', '#90d0ff', '#f0fcff']), 0.8);
  }; }
}
if (typeof IT_ART !== 'undefined') {
  Object.assign(IT_ART, {
    agTooth: '..........w/.........wc/........wcc/.......wucD/......wcccD/.....wucccD/....wccccD./..dwucccD../.dbdcccD.../dbbdDD...../.dd........',
    agEngine: '.CC.....CC./CwcCCCCCccD/CwccdddcccD/.CcdrrrdcD./.CdrwyyrdD./.CdryyrrdD./.CcdrrrdcD./.CccdddccD./.dDcccccDd./dod.DDD.dod/.d.......d.',
    agLastKey: '..yyy....../.yo.oy...../.y...y...../.yo.oy...../..yyyo...../....yyo..../.....yyo.../......yyoyo/.......yyo./.......oyyo/........oo.',
  });
  Object.assign(IT_ART, {
    agFeather: '.........rr/.......rrcC/......rycCr/.....rcyDr./....rcDcr../...rcDCr.../.o.rDcr..../..oDcr...../.yoo......./.uy.o....../U.........o',
    agWater: '....www..../..wwccccD../.wcccccccD./.wcwwccccD./wcwccccccCD/wcccccccCCD/wccccccCCDD/.CccccCCCD./.CCcCCCCDD./..DCCCDDD../....DDD....',
    agSlowStar: '.....y...../.....y...../....ywy..../..r.ywy.u../...rywyu.../yyywwwwwyyy/...uywyr.../..u.ywy.r../....ywy..../.....y...../.....y.....',
  });
  Object.assign(IT_SPECIAL, { dragonTooth: 'agTooth', enginePlate: 'agEngine', lastKey: 'agLastKey', middlePane: 'agFeather', heldWater: 'agWater', slowLight: 'agSlowStar' });
  Object.assign(IT_PAL, { dragonTooth: ['#f0e6cc', '#c4b494', '#7c6a54'], enginePlate: ['#c4ccd8', '#7c8698', '#3c4454'], lastKey: ['#fff0b0', '#ecb040', '#8a5a1c'], middlePane: ['#ffb0a0', '#e83848', '#84142c'], heldWater: ['#9cf0ec', '#2ca4b4', '#0c4c64'], slowLight: ['#fff0b0', '#ffb830', '#8a5a1c'] });
}

// ================================================================ in the fight: what each of them does, seen
if (typeof View !== 'undefined' && typeof FX_KINDS !== 'undefined' && typeof Fx !== 'undefined') {
  const FXK = FX_KINDS, kind = (t, o) => Fx.kind(t, o), px = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  const topOf = v => v.y + Math.min(0, v.lift || 0) - (v.art.tall || 46), snd = (V, n, T, k) => Sfx.play(n, Math.max(0, T - V.F.t), k), lit = (V, x, y, r, col, a, t0, life) => V.lights.push({ x, y, r, col, a, t0, life }), word = (V, u, s, k, T) => V.num(u, null, 0, s, k, T);
  const AIR = ['#06162c', '#0c3c78', '#1c88e0', '#74dcff', '#ffffff'], IRON = ['#0c1018', '#2c3442', '#5a6678', '#98a6b8', '#e8f0f8'], BEAT = ['#0a2414', '#14683c', '#2cd87c', '#a0ffc8', '#ffffff'], GLD = ['#2c1808', '#8a5a1c', '#e0a038', '#ffe08c', '#ffffff'];
  const edge = (V, u) => { const v = V.of(u); try { return PartyFx.edgeAt(V, u); } catch (er) { return { g: { x: v.x + V.dirOf(u) * 8, y: v.y - 24 }, p: { x: v.x + V.dirOf(u) * 30, y: v.y - 26 } }; } }, along = (V, u, k) => { const E = edge(V, u); return { x: lerp(E.g.x, E.p.x, k), y: lerp(E.g.y, E.p.y, k) }; };
  // Dragon Tooth, in: air from all round it, pulled into the tooth in bent streaks
  FXK.agAirK = (q, e, u, dt) => { const o = e.at(); for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + e.seed, z = dt / 0.34 - 0.06 * i; if (z <= 0 || z >= 1) continue; const p = k => { const r = 40 * Math.pow(1 - k, 1.4), A = a + 1.5 * k; return [o.x + Math.cos(A) * r, o.y + Math.sin(A) * r * 0.8]; }, k1 = Math.min(1, z * 1.1), k0 = Math.max(0, k1 - 0.34), P = [0, 0.5, 1].map(k => p(lerp(k0, k1, k)).concat([0.4, 1.5, 1][Math.round(k * 2)])); bxStroke(q, P, AIR, 0, e.seed + i); } const f = clamp((dt - 0.3) / 0.22, 0, 1); if (dt > 0.28) for (let i = 0; i < 4; i++) { const A = i * TAU / 4 + 0.4, r = 3 + 6 * f; if (f < 1) px(q, o.x + Math.cos(A) * r - 1, o.y + Math.sin(A) * r - 1, 2, 2, f < 0.5 ? AIR[4] : AIR[3]); } };
  // ...and out: one long blue flame straight through whoever's hit, open in the middle so you can still see them
  const flame = (x, w, s, sd) => w * Math.pow(Math.sin(Math.PI * Math.min(1, x * 0.95 + 0.05)), 0.62) * (0.82 + 0.26 * hash2(Math.floor(x * 11 + s * 24), sd, 5));
  FXK.agFlameK = (q, e, u, dt) => {
    const L = (92 + 22 * e.n) * easeOut(clamp(dt / 0.12, 0, 1)), gone = clamp((dt - 0.2) / 0.3, 0, 1), W = 9 + 5 * e.n, x0 = e.x - e.dir * 46; for (let i = 0; i < L; i++) {
      const k = i / L, X = Math.round(x0 + e.dir * (i + 40 * gone * k)); for (const sd of [-1, 1]) { const h = flame(k, W, dt, sd > 0 ? 1 : 2), mid = 0.52 * h, y0 = e.y - 4 * k; for (let j = Math.floor(mid * (0.3 + 0.7 * gone)); j <= h; j++) { const v = j / h; if (hash2(X, j * sd, Math.floor(dt * 20)) < gone * 1.15 - 0.2 * (1 - k)) continue; fxPx(q, X, Math.round(y0 + sd * j), v > 0.93 ? AIR[0] : v > 0.8 ? AIR[1] : v > 0.62 ? AIR[2] : v > 0.5 ? AIR[3] : hash2(X, j, 7) > 0.5 ? AIR[3] : AIR[2]); } }
    }
  };
  // Engine Plate: a sheet of iron with a heart line on it slams up in front of them. (The beats before it: a short stretch of the line, one jump for each)
  const jump = k => (k < 0.3 ? 0 : k < 0.4 ? -3 : k < 0.5 ? 9 : k < 0.62 ? -6 : k < 0.7 ? 2 : 0);
  FXK.agBeatK = (q, e, u, dt) => { const x = e.v.x, y = topOf(e.v) - 9, n = e.of, W = n * 12; for (let i = 0; i < W * Math.min(1, dt / 0.2); i++) { const c = Math.floor(i / 12), z = (i % 12) / 12, on = c < e.n, h = on ? jump(z) * 0.6 : 0, h0 = i ? (Math.floor((i - 1) / 12) < e.n ? jump(((i - 1) % 12) / 12) * 0.6 : 0) : 0; if (hash2(i, 3, 5) < (u - 0.6) * 2.6) continue; const a = Math.min(h, h0), b = Math.max(h, h0); px(q, x - W / 2 + i, y - b, 1, b - a + 1, on ? BEAT[3] : BEAT[1]); px(q, x - W / 2 + i, y - a + 1, 1, 1, BEAT[0]); } };
  FXK.agPlateK = (q, e, u, dt) => {
    const k = bxPop(dt, 0.06), out = clamp((dt - 0.42) / 0.24, 0, 1), W = 24, H = 42, sh = dt < 0.2 ? Math.round(3 * Math.sin(dt * 90) * (1 - dt / 0.2)) : 0, x = Math.round(e.v.x + e.dir * 15 - W / 2 + sh), y = Math.round(e.v.y - H - 3 + (1 - Math.min(1, k)) * 14 + out * out * 40); if (out >= 1) return; q.save(); q.beginPath(); q.rect(x - 4, e.v.y - 80, W + 8, 81); q.clip();
    px(q, x - 1, y, W + 2, H, IRON[0]); px(q, x, y - 1, W, H + 2, IRON[0]); px(q, x, y, W, H, IRON[2]); px(q, x, y, W, 2, IRON[4]); px(q, x, y, 2, H, IRON[3]); px(q, x + W - 2, y, 2, H, IRON[1]); px(q, x, y + H - 2, W, 2, IRON[1]); px(q, x + 4, y + 13, W - 8, 16, '#04120a'); px(q, x + 4, y + 13, W - 8, 1, IRON[0]);
    for (const [i, j] of [[3, 4], [W - 5, 4], [3, H - 6], [W - 5, H - 6]]) { px(q, x + i, y + j, 2, 2, IRON[4]); px(q, x + i + 1, y + j + 1, 1, 1, IRON[0]); } for (let i = 0; i < W - 10; i++) { const z = i / (W - 10), a = jump(z) * 0.72, b = i ? jump((i - 1) / (W - 10)) * 0.72 : 0; px(q, x + 5 + i, y + 21 - Math.max(a, b), 1, Math.abs(a - b) + 1, dt < 0.14 ? BEAT[4] : BEAT[2]); } q.restore();
    if (dt < 0.2) for (let i = 0; i < 6; i++) { const A = (i - 2.5) * 0.42 + (e.dir < 0 ? Math.PI : 0), r = 8 + 90 * dt; fxLine(q, Math.round(x + W / 2 + Math.cos(A) * r), Math.round(y + 20 + Math.sin(A) * r), Math.round(x + W / 2 + Math.cos(A) * (r + 7)), Math.round(y + 20 + Math.sin(A) * (r + 7)), i & 1 ? IRON[4] : BEAT[3]); }
  };
  // The Last Key: a key as long as an arm turns in the air over them, and two small doors swing open on light
  FXK.agDoorK = (q, e, u, dt) => {
    const x = Math.round(e.v.x), y = Math.round(topOf(e.v) - 26), k = bxPop(dt, 0.1), op = easeOut(clamp((dt - 0.36) / 0.16, 0, 1)), out = clamp((dt - 0.72) / 0.2, 0, 1), W = Math.round(13 * k), H = Math.round(26 * k); if (out >= 1 || k <= 0) return; q.save(); q.globalAlpha *= 1 - out;
    if (op > 0) { for (let i = -W; i <= W; i++) for (let j = 0; j < H; j++) { const d = Math.abs(i) / W; if (bayer(x + i & 7, j & 7) < d * 0.5) continue; fxPx(q, x + i, y - H / 2 + j, d < 0.35 ? '#ffffff' : d < 0.75 ? GLD[3] : GLD[2]); } }
    for (const s of [-1, 1]) { const w = Math.max(2, Math.round(W * (1 - 0.8 * op))), X = s < 0 ? x - W : x + W - w + 1; px(q, X - 1, y - H / 2 - 1, w + 2, H + 2, IRON[0]); px(q, X, y - H / 2, w, H, op > 0.5 ? IRON[1] : IRON[2]); px(q, s < 0 ? X : X + w - 1, y - H / 2, 1, H, IRON[4]); if (op < 0.4) for (const j of [0.18, 0.56]) px(q, X + 2, y - H / 2 + H * j, w - 4, H * 0.26, IRON[1]); }
    if (dt < 0.4) { const tn = smooth(clamp((dt - 0.16) / 0.14, 0, 1)), h = Math.max(1, Math.round(5 * Math.abs(Math.cos(tn * Math.PI / 2))) + 1); px(q, x - 1, y - 1, 3, 3, GLD[0]); px(q, x, y, 16, 1, GLD[3]); px(q, x, y + 1, 16, 1, GLD[1]); px(q, x + 15, y - h, 6, h * 2 + 1, GLD[2]); px(q, x + 17, y - h + 2, 2, Math.max(1, h * 2 - 3), GLD[0]); px(q, x + 15, y - h, 6, 1, GLD[4]); }
    q.restore();
  };
  // The Middle Pane: the window over his head, one pane more; and the hit it was all for: a tall one opens behind whoever's hit, every color there is
  const WIN = ['#e83848', '#3c88f8', '#ffb830', '#38b868', '#a058e8'], WIN2 = ['#ffb0a0', '#b4e0ff', '#fff0b0', '#b0ffc8', '#e4c4ff'], LEAD = '#0a0710';
  const leaf = (q, x, y, a, L, w, c, c2) => { const C = Math.cos(a), S = Math.sin(a), P = [[0, 0], [0.22, 0.8], [0.5, 1], [0.8, 0.66], [1, 0], [0.8, -0.66], [0.5, -1], [0.22, -0.8]].map(([k, z]) => [Math.round(x + C * L * k - S * w * z), Math.round(y + S * L * k + C * w * z)]); q.beginPath(); P.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p[0], p[1])); q.closePath(); q.fillStyle = c; q.fill(); q.lineWidth = 2; q.strokeStyle = LEAD; q.stroke(); if (L > 14) { const u = (k, z) => [x + C * L * k - S * w * z, y + S * L * k + C * w * z], [a0, b0] = u(0.62, -0.2); px(q, a0 - 1, b0 - 1, 3, 3, c2); const [m0, m1] = u(0.12, 0), [n0, n1] = u(0.5, 0); fxLine(q, Math.round(m0), Math.round(m1), Math.round(n0), Math.round(n1), LEAD); } };
  FXK.agPaneK = (q, e, u, dt) => { const v = e.v, x = Math.round(v.x), y = Math.round(topOf(v) - 17), out = clamp((dt - 0.5) / 0.22, 0, 1); q.save(); q.globalAlpha *= 1 - out; for (let i = 0; i < e.of; i++) { const a = (-90 + (i - (e.of - 1) / 2) * 34) * D2R, on = i < e.n, pop = i === e.n - 1 ? 1 + 0.5 * Math.max(0, 1 - dt / 0.16) : 1; leaf(q, x + Math.cos(a) * 3, y + Math.sin(a) * 3, a, 12 * pop, 3.4 * pop, on ? (dt < 0.07 && i === e.n - 1 ? '#ffffff' : WIN[i % 5]) : '#2c2838', '#ffffff'); if (on) px(q, x + Math.cos(a) * 9 - 1, y + Math.sin(a) * 9 - 1, 2, 2, WIN2[i % 5]); } px(q, x - 2, y - 2, 4, 4, LEAD); px(q, x - 1, y - 1, 2, 2, e.n >= e.of ? '#fff0b0' : '#6c6478'); q.restore(); };
  FXK.agMidK = (q, e, u, dt) => { const o = bxPop(dt, 0.05), out = clamp((dt - 0.3) / 0.3, 0, 1); if (out >= 1) return; q.save(); q.globalAlpha *= 1 - out; for (let i = 0; i < 9; i++) { const a = (-90 + 40 * i) * D2R, d = 13 + 26 * out; leaf(q, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, a, (i ? 30 : 44) * o, 7.5 * o, dt < 0.05 ? '#ffffff' : WIN[i % 5], WIN2[i % 5]); } q.restore(); };
  // Held Water: what's waiting hangs over them, bigger with every hit. Then it's washed off to one side, or it all comes down
  const WAT = ['#062434', '#0c5468', '#2ca4b4', '#9cf0ec', '#ffffff'];
  const pool = (q, x, y, r, t) => { for (let j = -r; j <= r; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)) * 1.35, s = Math.round(1.4 * Math.sin(t * 5 + j * 0.6)); if (w < 1) continue; px(q, x - w + s, y + j, w * 2, 1, j > r * 0.45 ? WAT[1] : WAT[2]); px(q, x - w + s, y + j, 1, 1, WAT[0]); px(q, x + w + s - 1, y + j, 1, 1, WAT[0]); } px(q, x - r * 0.8, y - r * 0.45, Math.max(2, r * 0.7), 1, WAT[4]); px(q, x - r, y - r * 0.2, 2, 2, WAT[3]); for (let i = 0; i < 3; i++) { const z = (t * 0.9 + i / 3) % 1; px(q, x - r * 0.6 + i * r * 0.6, y + r * 0.6 + z * 12, 1, 2, z < 0.7 ? WAT[3] : WAT[2]); } };
  FXK.agWashK = (q, e, u, dt) => { const d = -e.dir; for (let i = 0; i < 26; i++) { const h = hash2(i, 3, 7), k = hash2(i, 5, 7), sp = 60 + 130 * h, x = e.x + d * sp * dt + (k - 0.5) * e.r, y = e.y - 50 * k * dt + 260 * dt * dt; if (y > e.y1 || h < u - 0.4) continue; const s = 1 + Math.round(2 * k); px(q, x, y, s + 1, s, WAT[k > 0.7 ? 4 : k > 0.35 ? 3 : 2]); } const w = 26 * easeOut(Math.min(1, dt / 0.2)); for (let i = 0; i < w; i++) { const z = i / w, h = 5 * (1 - z) * (1 - u); px(q, e.x + d * i, e.y - h - 7 * Math.sin(z * 2.4) * (1 - u), 1, h * 2 + 1, z > 0.8 ? WAT[4] : WAT[3]); } };
  FXK.agSpillK = (q, e, u, dt) => { const k = clamp(dt / 0.16, 0, 1), y0 = lerp(e.y, e.y1 - 6, k * k), W = e.r * 1.1 * (1 - clamp((dt - 0.3) / 0.3, 0, 1)); if (dt < 0.6) for (let j = Math.round(e.y + (dt > 0.16 ? (dt - 0.16) * 200 : 0)); j < y0 + 5; j++) { const s = 1.6 * Math.sin(j * 0.5 + dt * 30); px(q, e.x - W + s, j, W * 2, 1, WAT[2]); px(q, e.x - W + s, j, 2, 1, WAT[3]); px(q, e.x + W + s - 1, j, 1, 1, WAT[1]); if (hash2(j, Math.floor(dt * 30), 3) > 0.7) px(q, e.x + s - W * 0.4, j, 2, 1, WAT[4]); } if (dt > 0.14) for (let i = 0; i < 24; i++) { const z = dt - 0.14, h = hash2(i, 7, 9), a = Math.PI * hash2(i, 9, 9), x = e.x - Math.cos(a) * (40 + 70 * h) * z * 2, y = e.y1 - Math.sin(a) * 150 * z * (0.5 + h) + 330 * z * z; if (y < e.y1 + 2) px(q, x, y, 2, 1 + (h > 0.5 ? 1 : 0), WAT[h > 0.6 ? 4 : 3]); } };
  // Slow Light: a star goes up where the ultimate was, and stays. Two turns later its light gets here, down through a window nobody can see
  const star = (q, x, y, t, k = 1) => { const f = 1 + 0.25 * Math.sin(t * 7), L = Math.round(7 * k * f); for (let i = -L; i <= L; i++) { const z = 1 - Math.abs(i) / (L + 1), c = z > 0.7 ? '#ffffff' : z > 0.35 ? '#fff0b0' : '#ffb830'; px(q, x + i, y, 1, 1, c); px(q, x, y + i, 1, 1, c); if (Math.abs(i) < L * 0.5) { px(q, x + i, y + i, 1, 1, i < 0 ? WIN2[0] : WIN2[1]); px(q, x + i, y - i, 1, 1, i < 0 ? WIN2[1] : WIN2[0]); } } px(q, x - 1, y - 1, 3, 3, '#ffffff'); };
  FXK.agBeamK = (q, e, u, dt) => { const k = clamp(dt / 0.12, 0, 1), out = clamp((dt - 0.34) / 0.3, 0, 1), W = 40 * (1 - 0.5 * out), y1 = lerp(e.y0, e.y1, k); for (let y = Math.round(e.y0); y <= y1; y++) { const z = (y - e.y0) / (e.y1 - e.y0), x = lerp(e.x0, e.x1, z), w = lerp(5, W, z); for (let i = -w; i <= w; i++) { const s = (i + w) / (2 * w + 0.01), n = Math.min(4, Math.floor(s * 5)), g = (s * 5) % 1; if (bayer((x + i) & 7, y & 7) < 0.12 + out * 1.0 + (Math.abs(s - 0.5) > 0.46 ? 0.3 : 0)) continue; fxPx(q, Math.round(x + i), y, g < 0.12 ? LEAD : dt < 0.05 ? '#ffffff' : (y + n * 13) % 26 < 2 ? LEAD : g > 0.35 && g < 0.6 ? WIN2[n] : WIN[n]); } } };
  const wetR = (V, u) => clamp(4 + 13 * Math.sqrt((u.agWet || 0) / Math.max(1, u.hpMax)), 5, 16), starAt = (V, u) => { const v = V.of(u); return { x: Math.round(v.x + V.dirOf(u) * 20), y: Math.round(topOf(v) - 46) }; };
  const keep = (V, k, S) => { const L = V.agKeep || (V.agKeep = {}); if (L[k] && L[k].F === V.F && L[k].t1 > V.F.t) return L[k]; (V.props = V.props || []).push(S); return (L[k] = S); };
  const Do = {
    agPaneUp(V, e, T) { kind('agPaneK', { v: V.of(e.unit), n: e.n, of: e.of, t0: T, life: 0.72 }); snd(V, 'agPaneS', T, e.n); },
    agMid(V, e, T) { const c = SigFx.body(V, e.unit); kind('agMidK', { hitBehind: e.unit, x: c.x, y: c.y, t0: T, life: 0.62 }); lit(V, c.x, c.y, 80, [255, 170, 140], 0.45, T, 0.3); Fx.sparks({ x: c.x, y: c.y, dx: V.dirOf(e.from), dy: -0.4, n: 18, speed: 230, t0: T, tones: [WIN2[2], WIN[0], WIN[1]] }); snd(V, 'agMidS', T); word(V, e.unit, 'DOUBLE', 'word', T + 0.08); },
    agHeld(V, e, T) { const u = e.unit, F = V.F, v = V.of(u); let r = 0, tr = T; const S = keep(V, 'wet' + u.id, { F, t0: T + 0.05, t1: 1e9, y: () => v.y + 1, draw(q, t) { if (!(u.agWet > 0) || u.down || F.units.indexOf(u) < 0) { if (u.down || !(u.agWet > 0)) this.t1 = t; return; } const to = wetR(V, u); r += (to - r) * (1 - Math.exp(-9 * clamp(t - tr, 0, 1))); tr = t; pool(q, Math.round(v.x), Math.round(topOf(v) - 9 - r), Math.round(r), t); } }); void S; snd(V, 'agHeldS', T + 0.05); },
    agWash(V, e, T) { const v = V.of(e.unit), r = clamp(4 + 13 * Math.sqrt(e.n / Math.max(1, e.unit.hpMax)), 5, 16); kind('agWashK', { x: v.x, y: topOf(v) - 9 - r, y1: v.y + 2, r: r * 2, dir: V.dirOf(e.unit), t0: T, life: 0.7 }); snd(V, 'agWashS', T); word(V, e.unit, 'WASHED AWAY', 'word', T + 0.1); },
    agSpill(V, e, T) { const v = V.of(e.unit), r = clamp(4 + 13 * Math.sqrt(e.dmg / Math.max(1, e.unit.hpMax)), 5, 16); kind('agSpillK', { x: v.x, y: topOf(v) - 9 - r, y1: v.y + 2, r, t0: T, life: 0.8 }); snd(V, 'agSpillS', T); V.shake = { t0: T + 0.16, amp: 3, dir: 0, down: true, len: 0.2 }; V.num(e.unit, e.dmg, 0, '', 'taken', T + 0.16); },
    agStarUp(V, e, T) { const u = e.unit, F = V.F, S = keep(V, 'star' + u.id, { F, t0: T, t1: 1e9, y: () => 999, draw(q, t) { if (!u.agStar) { this.t1 = t; return; } if (F.units.indexOf(u) < 0 || F.act) return; const p = starAt(V, u), k = easeOut(clamp((t - T) / 0.5, 0, 1)); star(q, p.x, Math.round(p.y + 40 * (1 - k)), t, u.agStar.n > 1 ? 0.75 : 1.1); } }); void S; snd(V, 'agStarS', T); },
    agStarIn(V, e, T) { const L = e.hits.filter(h => V.of(h.unit)); L.forEach((h, i) => { const c = SigFx.body(V, h.unit), v = V.of(h.unit), at = T + 0.34 + i * 0.1; kind('agBeamK', { hitBehind: h.unit, x0: v.x - V.dirOf(e.from) * 120, y0: 0, x1: v.x, y1: v.y + 2, t0: at - 0.1, life: 0.72 }); lit(V, c.x, c.y, 100, [255, 224, 170], 0.5, at, 0.4); Fx.sparks({ x: c.x, y: c.y, dx: 0, dy: -1, n: 18, speed: 210, t0: at, tones: [WIN2[2], WIN[0], WIN[1]] }); SigFx.struck(V, h, at, e.from, 'taken', V.dirOf(e.from)); }); snd(V, 'agStarInS', T); V.shake = { t0: T + 0.34, amp: 5, dir: 0, down: true, len: 0.26 }; },
    agIn(V, e, T) { const u = e.unit; kind('agAirK', { at: () => along(V, u, 0.5), seed: e.n * 1.7, t0: T + 0.12, life: 0.56 }); const p = along(V, u, 0.5); lit(V, p.x, p.y, 44, [110, 210, 255], 0.35, T + 0.4, 0.3); snd(V, 'agInS', T + 0.12, e.n); },
    agOut(V, e, T) { const u = e.unit, p = along(V, u, 0.6); lit(V, p.x, p.y, 56, [110, 210, 255], 0.45, T + 0.05, 0.4); snd(V, 'agOutS', T + 0.05); word(V, u, 'DAMAGE +' + Math.round(100 * u.mods.agBreath * e.n) + '%', 'word', T + 0.1); },
    agFlame(V, e, T) { const c = SigFx.body(V, e.unit), d = V.dirOf(e.from); kind('agFlameK', { hitBehind: e.unit, x: c.x, y: c.y, dir: d, n: e.n, t0: T, life: 0.52 }); lit(V, c.x, c.y, 90, [110, 210, 255], 0.5, T, 0.3); Fx.sparks({ x: c.x, y: c.y, dx: d, dy: -0.2, n: 10 + 5 * e.n, speed: 230, t0: T, tones: [AIR[4], AIR[3], AIR[2]] }); snd(V, 'agFlameS', T); },
    agBeat(V, e, T) { kind('agBeatK', { v: V.of(e.unit), n: e.n, of: e.of, t0: T + 0.16, life: 0.9 }); snd(V, 'agBeatS', T + 0.16, e.n); },
    agPlate(V, e, T) { const v = V.of(e.unit), d = V.dirOf(e.unit); kind('agPlateK', { v, dir: d, t0: T - 0.03, life: 0.7 }); lit(V, v.x + d * 14, v.y - 24, 60, [120, 255, 190], 0.4, T, 0.25); Fx.sparks({ x: v.x + d * 24, y: v.y - 24, dx: d, dy: -0.4, n: 14, speed: 190, t0: T, tones: [IRON[4], IRON[3], BEAT[3]] }); snd(V, 'agPlateS', T); },
    agDoor(V, e, T) { const v = V.of(e.unit); kind('agDoorK', { v, t0: T, life: 0.95 }); lit(V, v.x, topOf(v) - 24, 60, [255, 226, 150], 0.45, T + 0.4, 0.45); snd(V, 'agDoorS', T); if (e.n > 0) word(V, e.unit, 'FOCUS +' + e.n, 'word', T + 0.44); },
  };
  const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (Do[e.type] && e.unit && this.of(e.unit)) { try { Do[e.type](this, e, e.t); } catch (er) { console.error('arena gear ' + e.type, er); } } return r; };
  // (how many of the lights are on follows the fight)
  const dr0 = View.draw; if (dr0) View.draw = function () { const F = this.F, h = F && F.units.find(u => u.kind === 'hero'); AgShow.air = h && h.mods && h.mods.agBreath ? h.agAir || 0 : AG_BREATHS; const w = F && F.units.find(u => u.kind === 'duelist'); AgShow.panes = w && w.mods && w.mods.agPane ? Math.round(5 * (w.agPn || 0) / w.mods.agPane) : 5; return dr0.apply(this, arguments); };
}

// ---------------------------------------------------------------- what's on them, as icons to point at
if (typeof STATUS_ART !== 'undefined') {
  const P = { k: '#0c1018', w: '#ffffff', l: '#d4dcea', s: '#8e9ab4', d: '#4e5870', y: '#ffe08c', o: '#e0a038', B: '#5a3420', u: '#7cdcff', U: '#1c88e0', g: '#2cd87c', G: '#a0ffc8', t: '#f0e6cc', T: '#b4a07c' }, S = (id, rows) => { STATUS_ART[id] = { pal: P, rows: rows.split('/') }; };
  S('agAired', '.....tw/....tuw/...tut./..tuTt./.dttT../dUdT.../.dd....'); S('agBeaten', 'lllllls/lkkkkks/lkkGkks/gggkGgg/lkkkGks/lkkkkks/sddddds'); S('agKeyed', '.yyy.../yo.oy../y...y../.yyyo../...yo../...yoo./...yo..');
  S('agPaned', '...r.../..rrr../.urrrg./uukkkgg/.ykwkp./..ypp../...y...'); STATUS_ART.agPaned.pal = Object.assign({}, P, { r: '#e83848', u: '#3c88f8', g: '#38b868', p: '#a058e8', y: '#ffb830' }); S('agWetted', '..www../.wuuuU./wuwuuUU/wuuuUUU/.UUUUU./..U.U../.u...U.'); S('agStarred', '...y.../...w.../.y.w.y./ywwwwwy/.y.w.y./...w.../...y...');
}
if (typeof unitStatuses === 'function') {
  const M = (u, k) => (u && u.side === 'hero' && u.mods && u.mods[k]) || 0, us0 = unitStatuses; unitStatuses = function (F, u) {
    const L = us0.apply(this, arguments); if (!F || !F.units || !u || u.down || u.side !== 'hero') return L; const add = (id, name, n, desc) => L.push({ id, icon: id, n, name, desc });
    if (u.agAir && M(u, 'agBreath')) add('agAired', 'Dragon Tooth', u.agAir, `The next damaging skill does ${Math.round(100 * M(u, 'agBreath') * u.agAir)}% more damage.`);
    if (u.agBeat && M(u, 'agFourth')) { const n = M(u, 'agFourth') - u.agBeat; add('agBeaten', 'Engine Plate', n, n > 1 ? `The ${n === 2 ? '2nd' : '3rd'} hit from now that gets through does nothing.` : 'The next hit that gets through does nothing.'); }
    if (M(u, 'agKey') && u.agTurn) { const n = AG_KEYS - u.agTurn; add('agKeyed', 'The Last Key', n, `${n > 1 ? 'In ' + n + ' turns' : 'Next turn'}, the door opens: ${M(u, 'agKey')} Focus.`); }
    if (M(u, 'agPane') && u.agPn) { const n = M(u, 'agPane') - u.agPn; add('agPaned', 'The Middle Pane', u.agPn, n > 0 ? `After ${n} more CLEAN ${n > 1 ? 'hits' : 'hit'}, the next CLEAN hit deals double damage.` : 'The next CLEAN hit deals double damage.'); }
    if (u.agWet > 0) add('agWetted', 'Held Water', u.agWet, `${u.agWet} held damage lands when ${KITS[u.kind].name}'s next turn starts. A CLEAN block before then removes it. Held damage always leaves at least 1 HP.`);
    if (u.agStar) add('agStarred', 'Slow Light', u.agStar.n, `The light of the ultimate lands ${u.agStar.n > 1 ? 'in ' + u.agStar.n + ' turns' : 'next turn'}.`);
    return L;
  };
}

// ================================================================ and what each of them sounds like
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  // a breath in, a bit higher each time; and all of it out again
  agInS(S, t, k = 1) { const f = 300 + 90 * k; S.noise(t, 0.36, { filter: 'bandpass', f0: f, f1: f * 5, q: 1.6, gain: 0.24, attack: 0.26 }); S.tone(t, 0.36, { type: 'sine', f0: f * 0.7, f1: f * 1.4, gain: 0.07, attack: 0.24 }); S.ring(t + 0.34, { f: f * 2, dur: 0.5, gain: 0.04, parts: [1, 2.02, 3.1], vary: 0.003 }); },
  agOutS(S, t) { S.tone(t, 0.4, { type: 'sawtooth', f0: 92, f1: 148, gain: 0.08, attack: 0.16 }); S.noise(t, 0.4, { filter: 'bandpass', f0: 500, f1: 1700, q: 1.2, gain: 0.16, attack: 0.2 }); },
  agFlameS(S, t) { S.burst(t, { dur: 0.05, f: 2600, q: 1, gain: 0.24 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 2400, f1: 260, q: 0.8, gain: 0.34, attack: 0.02 }); S.tone(t, 0.44, { type: 'sawtooth', f0: 150, f1: 58, gain: 0.1, attack: 0.01 }); S.thump(t, { f0: 140, f1: 40, dur: 0.26, gain: 0.36 }); },
  // one beat on a heart monitor; and the plate
  agBeatS(S, t, k = 1) { S.tone(t, 0.09, { type: 'triangle', f0: 880 + 60 * k, f1: 880 + 60 * k, gain: 0.09, attack: 0.003 }); S.thump(t, { f0: 84, f1: 50, dur: 0.12, gain: 0.2 }); },
  agPlateS(S, t) { S.burst(t, { dur: 0.05, f: 2900, q: 1.3, gain: 0.28 }); S.ring(t, { f: 392, dur: 0.8, gain: 0.11, parts: [1, 1.52, 2.7, 4.3, 5.9] }); S.thump(t, { f0: 150, f1: 44, dur: 0.24, gain: 0.44 }); S.tone(t + 0.02, 0.14, { type: 'triangle', f0: 1175, f1: 1175, gain: 0.07, attack: 0.003 }); },
  // a key in a lock, the lock, and a door
  agDoorS(S, t) { S.scrape(t + 0.05, { dur: 0.1, f0: 1800, f1: 2700, q: 5, gain: 0.1 }); S.burst(t + 0.24, { dur: 0.03, f: 2100, q: 2.6, gain: 0.26 }); S.thump(t + 0.25, { f0: 190, f1: 90, dur: 0.08, gain: 0.3 }); S.noise(t + 0.36, 0.3, { filter: 'lowpass', f0: 240, f1: 620, q: 0.8, gain: 0.2, attack: 0.1 }); [523, 659, 784].forEach((f, i) => S.ring(t + 0.4 + i * 0.05, { f, dur: 0.9, gain: 0.05, parts: [1, 2, 3.01], vary: 0.002, air: 0.7 })); },
  // a pane, each a step higher than the last; all of them at once, in pieces
  agPaneS(S, t, k = 1) { const f = 622.25 * Math.pow(2, [0, 2, 3, 5, 7][clamp(k - 1, 0, 4)] / 12); S.ring(t, { f: f * 2, dur: 0.5, gain: 0.08, parts: [1, 2.32, 4.25] }); S.tone(t, 0.18, { type: 'triangle', f0: f, f1: f, gain: 0.08, attack: 0.003 }); },
  agMidS(S, t) { S.burst(t, { dur: 0.03, f: 3600, q: 0.8, gain: 0.34 }); S.debris(t + 0.02, 12, 0.5, 5000, 2200, 0.12); [1, 1.5, 2, 3].forEach((m, i) => S.ring(t + 0.02 * i, { f: 622.25 * m, dur: 1, gain: 0.05, parts: [1, 2.32, 4.25] })); S.thump(t, { f0: 160, f1: 40, dur: 0.3, gain: 0.44 }); },
  // water going up, off to one side, and down
  agHeldS(S, t) { S.noise(t, 0.4, { filter: 'bandpass', f0: 300, f1: 1100, q: 1.4, gain: 0.2, attack: 0.24 }); S.tone(t + 0.1, 0.24, { type: 'sine', f0: 240, f1: 520, gain: 0.1, attack: 0.08 }); },
  agWashS(S, t) { S.noise(t, 0.6, { filter: 'bandpass', f0: 1800, f1: 500, q: 0.8, gain: 0.3, attack: 0.02 }); S.debris(t + 0.12, 12, 0.5, 2400, 900, 0.09); S.tone(t, 0.2, { type: 'sine', f0: 700, f1: 1100, gain: 0.06, attack: 0.02 }); },
  agSpillS(S, t) { S.noise(t, 0.2, { filter: 'bandpass', f0: 500, f1: 1200, q: 1, gain: 0.2, attack: 0.12 }); S.noise(t + 0.15, 0.6, { filter: 'lowpass', f0: 2200, f1: 300, gain: 0.4, attack: 0.006 }); S.thump(t + 0.16, { f0: 130, f1: 44, dur: 0.3, gain: 0.44 }); S.debris(t + 0.24, 10, 0.5, 2000, 800, 0.1); },
  // a star going up, and the light of it getting here
  agStarS(S, t) { S.tone(t, 0.7, { type: 'sine', f0: 620, f1: 1244, gain: 0.09, attack: 0.1 }); [0, 0.12, 0.26].forEach((d, i) => S.ring(t + 0.3 + d, { f: 1244.5 * [1, 1.5, 2][i], dur: 0.9, gain: 0.05, parts: [1, 2.32] })); },
  agStarInS(S, t) { S.noise(t, 0.34, { filter: 'highpass', f0: 1500, f1: 5200, gain: 0.12, attack: 0.3 }); S.tone(t, 0.34, { type: 'sine', f0: 311, f1: 622, gain: 0.1, attack: 0.28 }); S.thump(t + 0.34, { f0: 150, f1: 34, dur: 0.6, gain: 0.5 }); S.noise(t + 0.34, 0.9, { filter: 'lowpass', f0: 5000, f1: 240, gain: 0.26, attack: 0.004 }); [1, 1.19, 1.5, 2].forEach((m, i) => S.ring(t + 0.35 + 0.03 * i, { f: 622.25 * m, dur: 1.6, gain: 0.06, parts: [1, 2, 3.01] })); },
});
