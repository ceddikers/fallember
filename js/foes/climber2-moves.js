'use strict';
// THE CLIMBER, the second half (docs/plan/72-the-far-secret-bosses.md, sections 2.2 to 2.5): what's in the pack, the cards you pick for them,
// and what they're like once the pack comes off. The first half: climber-moves.js. How all of this looks: climber2-fx.js.
//
// THE POUCH (u.clBag): a potion, two bottle bombs, a feather. Getting one out takes a turn with an arm in the pack (clDig; u.clArm is what they've
// got hold of) and no blocks. A heavy hit in the meantime and they drop it. The feather gets them up once.
// THE CARDS (u.clC): at 66% and at 33% they sit down and are dealt three of what you usually are, and YOU pick (F.clPick, the command clCard).
// THE PACK OFF (u.clOff), after the second card:
//   They have no turns of their own. They do one thing after each of the party's. No blocks, and the ground holds them.
//   The pack (the unit clpack) can be hit. A heavy hit knocks a card's charm off it, and that card stops. Hit enough, it falls over: every charm
//   stops, and they need two of the party's turns to stand it up again, wide open.
//
//   clDig      Rummage            0  an arm in the pack
//   clBomb     Bottle Bomb        a bottle: shaken, off the knee, off the head, at you. Burn
//   clDrink    Drink Up           a potion: 12% of their health
//   clFeet     Light Feet         0  one hit at whoever just moved. A kick, a cut in passing, a heel, or a slide
//   clRound    Round the Houses   3  once round everybody, four cuts on the way and one as they stop
//   clOver     Over and Under     2  up the side of the pack and over, heel first, and the pack comes along the ground
//   clBackIn   Back in a Minute   0  under the pack, heaving

const CL_OPEN = 1.5, CL_POTION = 0.12, CL_FED = 0.06, CL_FEATHER = 0.12, CL_STUB = 0.08, CL_AT = [0.66, 0.33], CL_FAR = 1e5, CL_BOOK = 0.3;
const CL_ITEM = { bomb: 'clBomb', potion: 'clDrink' }, CL_PKX = 64;          // (CL_PKX: how far behind them the pack stands)
const clPkOf = F => (F && F.units.find(u => u.kind === 'clpack')) || null, clPkUp = F => { const k = clPkOf(F); return !!k && !k.off && !k.down && !k.clFell; };

// ---------------------------------------------------------------- the cards. at: which of the two picks it can come up in (1, 2)
const CL_CARDS = {
  hotSoles: { name: 'Hot Soles', at: 3, text: 'Their running attacks set you on fire if you don\'t block CLEAN or dodge.' },
  longStraps: { name: 'Long Straps', at: 1, text: 'Strap hits a second fighter right after the first.' },
  earlyStart: { name: 'Early Start', at: 3, text: 'They take the next two turns, one after the other. That is all it does.' },
  thickSocks: { name: 'Thick Socks', at: 1, text: 'They can block three attacks a turn with the pack, not two.' },
  looseCoins: { name: 'Loose Coins', at: 3, text: 'Each block of yours that isn\'t CLEAN costs you 1 Focus.' },
  bigBreakfast: { name: 'Big Breakfast', at: 3, text: 'Their potion heals twice as much, and Tea Break heals them too.' },
  extraBounce: { name: 'Extra Bounce', at: 1, text: 'Carry Me drops them on you a fourth time.' },
  stubborn: { name: 'Stubborn', at: 3, text: 'The first time they should fall, they stay on their feet instead.' },
  nightLight: { name: 'Night Light', at: 3, text: 'The first hit of each of their attacks can\'t be dodged. You can still block it.' },
  badInfluence: { name: 'Bad Influence', at: 3, text: 'Each time you use an item, they use one too. Theirs costs them nothing.' },
  heavyReading: { name: 'Heavy Reading', at: 3, text: 'Any hit from the pack pushes your next turn back, unless you block CLEAN or dodge.' },
  roomToGrow: { name: 'Room to Grow', at: 1, text: 'Nothing happens this time. Next time, they get two.' },
};
const CL_CARD_IDS = Object.keys(CL_CARDS);
function clCanGet(F, u, id) {
  const C = CL_CARDS[id], n = (u.clStage || 0) + 1; if (!(C.at & n) || u.clC.includes(id)) return false;
  if (id === 'longStraps') return F.units.filter(q => q.side === 'hero').length > 1;
  return id !== 'bigBreakfast' || n < 2 || u.clBag.potion > 0;          // (with the pack off there's no more tea)
}
function clDealCards(F, u) { const L = CL_CARD_IDS.filter(id => clCanGet(F, u, id)), D = F.clDeal ? F.clDeal.filter(id => L.includes(id)) : [], ids = D.slice(0, 3); while (ids.length < 3) { const M = L.filter(id => !ids.includes(id)); if (!M.length) break; ids.push(M[Math.floor(F.rng() * M.length)]); } return ids; }
function clTake(F, id) {
  const u = clOf(F), P = F.clPick; if (!u || !P || !P.ids.includes(id)) return false; u.clC.push(id); u.clGot = id; fightEmit(F, 'clCard', { unit: u, id, ids: P.ids.slice() });
  if (id === 'roomToGrow') u.clGrow = true; if (id === 'earlyStart') u.clEarly = 2;
  if (P.left > 1) { u.clGrow = false; const rest = P.ids.filter(q => q !== id), M = CL_CARD_IDS.filter(q => clCanGet(F, u, q) && !rest.includes(q)); if (M.length) rest.push(M[Math.floor(F.rng() * M.length)]); if (rest.length) F.clPick = { ids: rest, left: P.left - 1, t0: F.t }; if (rest.length) return true; }          // (they already have the rest: js/roomfortwo.js, their cards for good)
  F.clPick = null; u.clStage = (u.clStage || 0) + 1; clMin(F, u); F.phase = 'gap'; F.gapT = F.t + CL_READ; return true;
}
const CL_READ = 2.1;          // (they read it, and it goes on the pack)

// ---------------------------------------------------------------- the pouch
const clBagWant = (F, u) => (u.clOff && !clPkUp(F) ? '' : u.clBag.potion > 0 && u.hp < u.hpMax * 0.6 ? 'potion' : u.clBag.bomb > 0 ? 'bomb' : '');
function clHeal(F, u, k) { const n = Math.min(u.hpMax - u.hp, Math.round(u.hpMax * k)); if (n > 0 && !u.down) { u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); } return n; }
function clDropIt(F, u) { if (!u.clArm) return; const it = u.clArm; u.clArm = ''; u.clBag[it] = Math.max(0, u.clBag[it] - 1); fightEmit(F, 'clDropped', { unit: u, item: it }); }
// they can't go under 1 while there's something left to get them up: Stubborn, or a feather they can reach
const clRiser = (F, u) => (clHas(u, 'stubborn') && !u.clStood ? 'stubborn' : u.clBag.feather > 0 && (!u.clOff || clPkUp(F)) ? 'feather' : '');
function clMin(F, u) { if (!u.down) u.minHp = clRiser(F, u) || u.clFelled ? 1 : 0; }

// ---------------------------------------------------------------- the pack on its own
function clOffNow(F, u, quiet) { const k = clPkOf(F); u.clOff = true; u.clB = 0; u.clS = 0; u.clStuck = false; u.clTea = false; if (u.skip === 1) u.skip = false; u.next = CL_FAR; if (k) { k.off = false; k.clFell = false; k.hp = k.hpMax; k.x = u.x + CL_PKX; k.y = u.y - 3; } if (!quiet) fightEmit(F, 'clPackOff', { unit: u }); clMin(F, u); }
function clKnock(F, u) { const L = u.clC.filter(id => clHas(u, id) && id !== 'roomToGrow' && id !== 'earlyStart'), id = L[L.length - 1]; if (!id) return; u.clLost.push(id); fightEmit(F, 'clKnocked', { unit: clPkOf(F), id }); clMin(F, u); }
function clTopple(F, u, k) { k.clFell = true; k.off = true; k.hp = 1; u.clLost = u.clC.slice(); if (u.clArm) clDropIt(F, u); u.clWait = 0; fightEmit(F, 'clToppled', { unit: k }); clMin(F, u); }
function clStood(F, u) { const k = clPkOf(F); u.clLift = false; if (!k) return; k.clFell = false; k.off = false; k.hpMax = Math.round(k.hpMax * 1.15); k.hp = k.hpMax; u.clLost = []; clMin(F, u); fightEmit(F, 'clPackUp', { unit: k }); }
// after a turn of the party's: theirs, unless they're made to wait. Slow: every other one
function clAfter(F, h) { const u = clOf(F); if (!u || !u.clOff) return; F.clLast = h; u.next = CL_FAR; if (u.clWait > 0) { u.clWait--; return; } if (u.slow > 0 && (u.clSl = !u.clSl)) return; u.clGo = true; clSoon(F, u); }
const clSoon = (F, u) => { let m = Infinity; for (const c of F.units) if (c !== u && !c.down && !c.passive && c.next < m) m = c.next; u.next = (isFinite(m) ? m : F.now) - 1e-4; };

// ---------------------------------------------------------------- when each of them lands
const CL_BT2 = {
  clBomb: [{ T: 1.3 }, { T: 1.75, twice: true }], clFeet: [0.6, 0.8, 1.05],
  clRound: [[0.9, 1.4, 1.9, 2.4, 3.3], [0.9, 1.4, 2.2, 2.7, 3.2], [0.9, 1.7, 2.2, 2.7, 3.6]], clOver: [{ heel: 1.2, pack: 1.75 }, { pack: 1.2, heel: 1.9 }, { heel: 1.55, pack: 2.05 }],
};
const CL_BB = { fly: 0.46 };          // (off their head, and this long to you)
function clBombPlan(F, a) {
  const g = clOnly(a), B = jgBeat(F, a, CL_BT2.clBomb), T = B.T, H = T - CL_BB.fly, h1 = B.twice ? H - 0.44 : H, k = h1 - 0.3; a.clM = { g, T, H, h1, k, twice: !!B.twice };
  const K = [[0.12, 'bbS', 0.12], [k - 0.16, 'bbS', 0], [k - 0.04, 'bbK0', 0.1], [k + 0.04, 'bbK', 0.08, 'in'], [k + 0.16, 'bbW', 0.12]]; if (B.twice) K.push([h1 - 0.03, 'bbH0', 0.1], [h1 + 0.02, 'bbU', 0.05, 'in'], [h1 + 0.2, 'bbW', 0.16]); K.push([H - 0.1, 'bbH0', 0.12], [H - 0.02, 'bbH0', 0], [H + 0.03, 'bbH', 0.05, 'in'], [H + 0.22, 'bbE', 0.16]);
  jgLead(a, K); jgSet(F, a, [clHit(F, a, T, { cl: 'bomb', wt: 7, mag: 1.15, str: 0, big: true }, g)]);
}
const CL_FT = ['kick', 'pass', 'heel', 'slide'], CL_FTX = { kick: 33, pass: 20, heel: 31, slide: 25 };          // (how each of them does it, and how far off they are as it lands)
function clFeetPlan(F, a) {
  const u = a.actor, g = clOnly(a), T = jgBeat(F, a, CL_BT2.clFeet), m = u.mem, w = m.clFt; let i = F.clFeetTry != null ? F.clFeetTry : Math.floor(F.rng() * (w == null ? 4 : 3)); if (F.clFeetTry == null && w != null && i >= w) i++; m.clFt = i; const how = CL_FT[i], P = 'f' + how[0];          // (never the same one twice running)
  a.clF = { g, T, how }; const K = [[0.1, 'rnL', 0.1], [T - 0.26, 'rnL', 0], [T - 0.13, P + 'A', 0.12], [T - 0.06, P + 'A', 0], [T, P + 'B', 0.06, 'in'], [T + 0.08, P + 'B', 0]];
  jgLead(a, K); a.move = Object.assign({}, a.move, { tail: [[0.12, P + 'B', 0], [0.26, P + 'C', 0.12], ...clHome2('clFeet')] }); jgSet(F, a, [clHit(F, a, T, { cl: 'f' + how, wt: how === 'heel' ? 5 : 4, str: how === 'heel' ? 0.5 : 0.44 }, g)]);
}
// once round everybody: where they are at each hit is on a ring round the party, pulled in to whoever is nearest there
function clRoundPlan(F, a) {
  const B = jgBeat(F, a, CL_BT2.clRound), L = F.living('hero'), C = { x: L.reduce((n, h) => n + h.x, 0) / L.length, y: L.reduce((n, h) => n + h.y, 0) / L.length }, rx = Math.max(...L.map(h => Math.abs(h.x - C.x))) + 44, ry = Math.max(...L.map(h => Math.abs(h.y - C.y))) + 13, dir = F.rng() < 0.5 ? 1 : -1, W = [], S = [];
  [42, 134, 222, 314].forEach(d => { const A = d * Math.PI / 180, q = { x: C.x + rx * Math.cos(A), y: C.y + dir * ry * Math.sin(A) }, D = h => Math.hypot(h.x - q.x, (h.y - q.y) * 1.5) + (W[W.length - 1] === h && W[W.length - 2] === h ? 40 : 0), g = L.slice().sort((m, n) => D(m) - D(n))[0]; W.push(g); S.push({ x: clamp(q.x, g.x - 32, g.x + 32), y: clamp(q.y, g.y - 9, g.y + 11) }); });
  const g = L[Math.floor(F.rng() * L.length)]; W.push(g); S.push({ x: g.x + 37, y: g.y + 2 });
  a.clR = { B, W, S, C, rx, ry, dir }; const K = [[0.14, 'rnL', 0.12]]; for (let i = 0; i < 4; i++) K.push([B[i] - 0.13, i % 2 ? 'rdB0' : 'rdA0', 0.1], [B[i], i % 2 ? 'rdB' : 'rdA', 0.08, 'in'], [B[i] + 0.12, i % 2 ? 'rdB' : 'rdA', 0], [B[i] + 0.24, 'rnL', 0.12]);
  const st = B[3] + 0.36; K.push([st, 'skd', 0.1], [B[4] - 0.12, 'skd', 0], [B[4], 'cHi', 0.09, 'in'], [B[4] + 0.1, 'cHi2', 0.1]); a.clR.stop = st;
  jgLead(a, K.filter((k, i) => !i || k[0] > 0)); jgSet(F, a, B.map((T, i) => clHit(F, a, T, i < 4 ? { cl: 'lap', wt: 4, str: 0.42, lap: i } : { cl: 'brake', wt: 7, str: 0.85 }, W[i])));
}
const CL_OV = { up: 0.34, top: 0.58, ride: 0.5 };          // (running up it from; off the top of it at; or on top of it, and it's moving)
function clOverPlan(F, a) {
  const B = jgBeat(F, a, CL_BT2.clOver), W = jgWho(F, a, 2), first = B.heel < B.pack, gh = W[0], gp = W[1] === W[0] && F.living('hero').length > 1 ? F.living('hero').find(h => h !== gh) : W[1]; a.clO = { heel: B.heel, pack: B.pack, first, gh, gp };
  const K = first ? [[0.1, 'rnL', 0.08], [CL_OV.up, 'ovU', 0.08], [CL_OV.top - 0.04, 'ovU2', 0.1], [CL_OV.top + 0.14, 'ovT', 0.14], [B.heel - 0.2, 'ovT', 0], [B.heel - 0.06, 'ovA', 0.12], [B.heel, 'ovB', 0.06, 'in'], [B.heel + 0.14, 'ovB', 0], [B.heel + 0.3, 'ovC', 0.14]]
    : [[0.1, 'rnL', 0.08], [0.3, 'ovJ', 0.12], [CL_OV.ride, 'ovR', 0.12], [B.pack, 'ovR', 0], [B.pack + 0.12, 'ovT', 0.12], [B.heel - 0.2, 'ovT', 0], [B.heel - 0.06, 'ovA', 0.12], [B.heel, 'ovB', 0.06, 'in'], [B.heel + 0.14, 'ovB', 0]];
  jgLead(a, K); jgSet(F, a, [clHit(F, a, B.heel, { cl: 'over', wt: 10, str: 1.15, big: true }, gh), clHit(F, a, B.pack, { cl: 'under', wt: 7, str: 0.8 }, gp)]);
}
// home again without the pack: quick, and a hop to finish
Object.assign(CL_GO, { clFeet: { at: 0.3, dur: 0.46 }, clRound: { at: 0.36, dur: 0.56 }, clOver: { at: 0.34, dur: 1.3 } });
const clHome2 = id => { const G = CL_GO[id], e = G.at + G.dur; return [[G.at + 0.1, 'rnB', 0.1], [e - 0.1, 'rnB', 0], [e + 0.04, 'free2', 0.12], [e + 0.24, 'free', 0.18]]; }, clEnd2 = id => CL_GO[id].at + CL_GO[id].dur + 0.26;
const clRisePlan = (F, a) => { const how = a.clBy = clRiser(F, a.actor) || 'feather'; jgLead(a, how === 'stubborn' ? [[0.1, 'stbA', 0.1], [0.7, 'stbA', 0], [0.9, 'stbB', 0.18], [1.3, 'stbB', 0], [1.5, 'stbC', 0.16, 'out'], [1.9, 'stbC', 0], [2.1, 'free0', 0.2]] : [[0.1, 'down', 0.1], [1.2, 'down', 0], [1.5, 'ftA', 0.24], [1.8, 'ftA', 0], [2.0, 'free0', 0.18, 'out'], [2.2, 'free0', 0]]); };

Object.assign(MOVES, {
  clDig: { name: 'Rummage', who: 'climber', hint: 'They get an item out of the pack. A heavy hit makes them drop it', ranged: true, bare: true, blows: [], delay: 0.8, lead: [[0.2, 'rmA', 0.18], [0.5, 'rmB', 0.2], [0.62, 'rmB', 0], [0.76, 'rmC', 0.12], [0.9, 'rmB', 0.12], [1.04, 'rmC', 0.12], [1.2, 'rmB', 0.14]], tail: [], end: 1.35 },
  clBomb: { name: 'Bottle Bomb', who: 'climber', ranged: true, delay: 1, kind: 'cast', prep: clBombPlan, lead: [], blows: clPlain({ cl: 'bomb', wt: 7, mag: 1.15, str: 0 }), tail: [[0.3, 'bbE', 0], [0.56, 'bbL', 0.2], [0.8, 'bbL', 0], [1.05, 'idle', 0.24]], end: 1.1 },
  clDrink: { name: 'Drink Up', who: 'climber', hint: 'Heals them for 12% of their health', ranged: true, bare: true, blows: [], delay: 0.9, lead: [[0.24, 'dkA', 0.22], [0.42, 'dkA', 0], [0.66, 'dkB', 0.2], [1.4, 'dkB', 0], [1.62, 'dkC', 0.18], [1.8, 'dkC2', 0.14], [2.0, 'dkD', 0.18], [2.5, 'dkD', 0], [2.75, 'idle', 0.24]], tail: [], end: 2.8 },
  clCards: { name: 'Pick a Card', who: 'climber', clFree: true, noName: true, ranged: true, bare: true, blows: [], delay: 1, lead: [[0.24, 'pkH', 0.2, 'out'], [0.62, 'pkH', 0], [0.82, 'teA', 0.2], [1.02, 'teB', 0.14, 'in'], [1.24, 'wait', 0.2], [1.4, 'wait', 0]], tail: [], end: 1.42 },
  clDrop: { name: 'Pack Off', who: 'climber', clFree: true, ranged: true, bare: true, blows: [], delay: 1, lead: [[0.26, 'ofA', 0.22], [0.56, 'ofA', 0], [0.7, 'ofB', 0.1], [0.86, 'ofB', 0], [0.98, 'ofC', 0.12, 'in'], [1.3, 'ofC', 0], [1.62, 'ofD', 0.26], [2.0, 'ofD', 0], [2.16, 'hopA', 0.12], [2.3, 'hopB', 0.1, 'out'], [2.46, 'hopA', 0.1, 'in'], [2.6, 'hopB', 0.1, 'out'], [2.76, 'hopA', 0.1, 'in'], [2.96, 'free', 0.18]], tail: [], end: 3.1 },
  clRise: { name: 'Up Again', who: 'climber', clFree: true, noName: true, ranged: true, bare: true, blows: [], delay: 1, prep: clRisePlan, lead: [], tail: [], end: 2.4 },
  clFeet: { name: 'Light Feet', who: 'climber', ranged: true, delay: 0.7, prep: clFeetPlan, aimAt: F => (F.clLast && !F.clLast.down && F.living('hero').includes(F.clLast) ? F.clLast : null), lead: [], blows: clPlain({ cl: 'fkick', wt: 4, str: 0.46 }), tail: clHome2('clFeet'), end: clEnd2('clFeet') },
  clRound: { name: 'Round the Houses', who: 'climber', clCost: 3, ranged: true, spread: 'row', delay: 1, prep: clRoundPlan, lead: [], blows: clPlain({ cl: 'brake', wt: 7, str: 0.85 }), tail: [[0.2, 'cHi2', 0], ...clHome2('clRound')], end: clEnd2('clRound') },
  clOver: { name: 'Over and Under', who: 'climber', clCost: 2, ranged: true, spread: 'row', delay: 1, prep: clOverPlan, lead: [], blows: clPlain({ cl: 'over', wt: 10, str: 1.15, big: true }), tail: [[0.14, 'ovC', 0.12], [0.34, 'ovC', 0], [0.5, 'rnB', 0.12], [0.62, 'drg', 0.14], [1.22, 'drg', 0], [1.34, 'drg2', 0.1], [1.52, 'drg3', 0.16, 'in'], [1.66, 'free0', 0.12], [1.86, 'free', 0.18]], end: 1.9 },
  clBackIn: { name: 'Back in a Minute', who: 'climber', hint: 'They stand the pack back up. They take 50% more damage until it is up', ranged: true, bare: true, blows: [], delay: 1, lead: [[0.12, 'pkO', 0.12], [0.34, 'rnB', 0.12], [0.56, 'hvA', 0.16], [0.8, 'hvB', 0.2], [1.1, 'hvB', 0]], tail: [], end: 1.15 },
  clBackUp: { name: 'Back in a Minute', who: 'climber', noName: true, ranged: true, bare: true, blows: [], delay: 1, lead: [[0.12, 'hvA', 0.12], [0.34, 'hvC', 0.14, 'in'], [0.5, 'hvD', 0.14], [0.72, 'hvE', 0.16], [0.96, 'hvE', 0], [1.2, 'free2', 0.16], [1.44, 'free', 0.2]], tail: [], end: 1.5 },
});
KITS.climber.moves.push('clDig', 'clBomb', 'clDrink', 'clFeet', 'clRound', 'clOver', 'clBackIn');

// ---------------------------------------------------------------- their mind with the pack off
function clAi2(F, u) {
  const m = u.mem, n = u.clF, out = id => { m.prev = m.last; m.last = id; m.n = (m.n || 0) + 1; return id; }, pack = clPkUp(F), k = clPkOf(F);
  if (u.clLift) return out('clBackUp'); if (k && k.clFell) return out('clBackIn'); if (F.clCopy) { const c = F.clCopy; F.clCopy = ''; u.clFreeItem = true; return out(CL_ITEM[c]); } if (u.clArm) return out(CL_ITEM[u.clArm]); if (F.clTry) return out(F.clTry);
  const W = { clFeet: 3 + (n < 2 ? 2 : 0), clRound: n >= 3 && m.last !== 'clRound' ? 4.5 + 0.8 * (n - 3) : 0, clOver: n >= 2 && pack && m.last !== 'clOver' ? 1.6 : 0, clDig: pack && clBagWant(F, u) && m.last !== 'clDig' && m.last === 'clFeet' ? 0.42 : 0 };
  let r = F.rng() * Object.values(W).reduce((s, w) => s + w, 0); for (const id in W) { r -= W[id]; if (r < 0) return out(id); } return out('clFeet');
}

// ---------------------------------------------------------------- round the engine
function clDue(F, u) {          // (what they stop for before anybody's next turn)
  if (u.clFelled) return 'clRise'; if (u.broken || fxHelpless(u)) return ''; const n = u.clStage || 0;
  if (n < 2 && u.hp <= u.hpMax * CL_AT[n] && (!F.clTry || F.clDeal)) return 'clCards'; if (n >= 2 && !u.clOff) return 'clDrop';
  if (F.clCopy && !u.clOff) return 'copy'; return '';
}
{
  const mf0 = makeFight;
  makeFight = function (def, o) {
    const F = mf0(def, o), u = F.units.find(clIs), k = clPkOf(F); if (!u) return F; clAutoOn();
    Object.assign(u, { clBag: Object.assign({ potion: 1, bomb: 2, feather: 1 }, def.clBag), clArm: def.clArm || '', clC: (def.clHas || []).slice(), clLost: [], clStage: def.clStage || 0, clOff: false, clWait: 0 }); F.clDeal = def.clDeal || null; if (def.clFeetTry != null) F.clFeetTry = def.clFeetTry;
    if (k) { k.off = true; k.minHp = 1; k.hp = k.hpMax; k.x = u.x + CL_PKX; } if (def.clHp) u.hp = Math.round(u.hpMax * def.clHp); if (def.clOff) { u.clStage = 2; clOffNow(F, u, true); } clMin(F, u); if (def.clFell && k) { k.hp = 1; clTopple(F, u, k); }
    const ch = F.choose, sw = F.swap, fc = F.forecast;
    F.choose = c => { if (!F.clPick) return c && c.cmd === 'clCard' ? false : ch(c); if (!c || c.cmd !== 'clCard' || !F.clPick.ids.includes(c.id)) return false; F.inputs.push([F.t, 'clCard', c.id]); return clTake(F, c.id); };
    F.swap = (p, q) => (F.clPick ? false : sw(p, q));
    // the turn strip: with the pack off, they come after each of the party's
    F.forecast = function (n = 8, ...A) {
      if (!u.clOff || u.down) return fc(n, ...A); const was = u.passive; u.passive = true; const L = fc(n, ...A); u.passive = was; const out = []; let w = u.clWait || 0, sl = u.clSl, slow = u.slow || 0;
      if (u.clGo || (F.act && F.act.actor === u)) out.push(u); for (const h of L) { out.push(h); if (h.side !== 'hero') continue; if (w > 0) w--; else if (slow > 0 && (sl = !sl)) continue; else { out.push(u); if (slow > 0) slow--; } } return out.slice(0, n);
    };
    return F;
  };
  const nt0 = fightNextTurn;
  fightNextTurn = function (F) {
    const u = F.clOn && F.units.find(clIs); if (!u || u.down || F.over) return nt0(F); const id = clDue(F, u), H = F.living('hero');
    if (id) {
      let mv = id; if (id === 'copy') { mv = CL_ITEM[F.clCopy]; F.clCopy = ''; u.clFreeItem = true; } if (id === 'clRise') { u.broken = false; u.stag = 0; u.skip = false; u.clStuck = false; u.clS = 0; u.fx = {}; }
      if (id === 'clCards') { u.clTea = false; u.clArm = ''; } F.turn = u; fightStart(F, u, mv, F.clLast && H.includes(F.clLast) ? F.clLast : H[0]); F.act.free = F.act.hasted = true; return;
    }
    if (u.clEarly > 0 && !u.broken && !fxHelpless(u)) { u.clEarly--; clSoon(F, u); } if (u.clOff && u.clGo && u.next < CL_FAR) clSoon(F, u); u.clGo = false; return nt0(F);
  };
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) { return fd0(from, to, d, m, clIs(to) && (to.clLift || to.clArm && !to.clOff) ? (mul == null ? 1 : mul) * (to.clLift ? CL_OPEN : 1) : mul, K); };
  const fh0 = fightHurt;
  fightHurt = function (F, u, n) {
    const was = u.hp, r = fh0(F, u, n); if (!F.clOn) return r;
    if (clIs(u)) { if (!u.down && u.hp <= 1 && was > 1 && u.minHp) { u.clFelled = true; clDropIt(F, u); fightEmit(F, 'clFelled', { unit: u, by: clRiser(F, u) }); } if (u.down) { const k = clPkOf(F); if (k && !k.down) { k.down = true; k.hp = 0; } F.clPick = null; } }
    else if (u.kind === 'clpack' && !u.off && !u.down && u.hp <= 1) { const c = clOf(F); if (c) clTopple(F, c, u); }
    return r;
  };
  const fp0 = fightPush;
  fightPush = function (F, u, p, kind) {          // (no clock to push back: they miss a go instead, one in three at most)
    if (!F.clOn || !clIs(u) || !u.clOff) return fp0(F, u, p, kind); if (u.clHeld > 0 || p < 0.12) return { unit: u, kind: kind || 'push', n: 0, less: true, capped: true }; u.clHeld = 2; u.clWait = (u.clWait || 0) + 1; return { unit: u, kind: kind || 'push', n: p, less: false, capped: false };
  };
  const up0 = fightUpdate;
  fightUpdate = function (F) {
    const a = F.act; if (a && F.clOn && clIs(a.actor) && !a.actor.down) {
      const u = a.actor, s = F.t - a.t0;
      if (a.id === 'clDig' && !a.clGot && s >= 0.62) { a.clGot = true; u.clArm = clBagWant(F, u) || 'bomb'; fightEmit(F, 'clArm', { unit: u, item: u.clArm }); }
      if (a.id === 'clDrink' && !a.clGulp && s >= 1.3) { a.clGulp = true; clHeal(F, u, CL_POTION * (clHas(u, 'bigBreakfast') ? 2 : 1)); }
      if (a.id === 'clDrop' && !u.clOff && s >= CL_DP.land) clOffNow(F, u);
      if (a.id === 'clBackUp' && !a.clSet && s >= 0.36) { a.clSet = true; clStood(F, u); }
      if (a.id === 'clRise' && !a.clRose && s >= (a.clBy === 'stubborn' ? 1.0 : 1.15)) { a.clRose = true; u.clFelled = false; if (a.clBy === 'stubborn') u.clStood = true; else u.clBag.feather = 0; clMin(F, u); clHeal(F, u, a.clBy === 'stubborn' ? CL_STUB : CL_FEATHER); }
    }
    return up0(F);
  };
  const fs0 = fightStart;
  fightStart = function (F, actor, id, target) {
    if (F.clOn && clIs(actor) && (id === 'clBomb' || id === 'clDrink')) { const it = id === 'clBomb' ? 'bomb' : 'potion'; if (actor.clFreeItem) actor.clFreeItem = false; else { actor.clBag[it] = Math.max(0, actor.clBag[it] - 1); actor.clArm = ''; } }
    return fs0.call(this, F, actor, id, target);
  };
  const en0 = fightEndAction;
  fightEndAction = function (F) {
    const a = F.act, w = a.actor, it = a.item; en0(F); if (!F.clOn || F.over) return; const u = clOf(F); if (!u) return;
    if (w.side === 'hero') { if (a.move === MOVES.useItem && clHas(u, 'badInfluence') && !u.clFelled) F.clCopy = it && (POUCH[it].heal || POUCH[it].raise) ? 'potion' : 'bomb'; if (!a.free) clAfter(F, w); return; }
    if (w !== u) return; if (u.clOff) { u.next = CL_FAR; if (u.clHeld > 0 && !a.free) u.clHeld--; } if (a.id === 'clBackIn') { u.clLift = true; u.clWait = 1; }
    if (a.id === 'clCards') { F.clPick = { ids: clDealCards(F, u), left: u.clGrow ? 2 : 1, t0: F.t }; const H = F.living('hero'); F.turn = F.clLast && H.includes(F.clLast) ? F.clLast : H[0]; F.phase = 'menu'; if (!F.clPick.ids.length) { F.clPick = null; u.clStage++; F.phase = 'gap'; } }
  };
  const em0 = fightEmit;
  fightEmit = function (F, type, data) {
    const r = em0(F, type, data); if (!F.clOn) return r; const u = F.units.find(clIs); if (!u) return r;
    if (type === 'lost' && data.unit) { if (data.unit.side === 'hero') clAfter(F, data.unit); else if (data.unit === u && u.clOff) u.next = CL_FAR; }
    if (type === 'land' && data && data.act.actor.side === 'hero' && data.dmg > 0 && data.blow.def && (data.blow.def.wt || 0) >= CL_HEAVY && data.grade !== 'miss') { const t = data.blow.struckU || data.act.target; if (t === u && u.clArm && !data.act.clPack) clDropIt(F, u); if (t && t.kind === 'clpack' && !t.off && !data.act.clKn) { data.act.clKn = true; clKnock(F, u); } }
    if (type === 'land' && data && data.broke === u) { clDropIt(F, u); if (u.clOff) { u.clWait = Math.max(u.clWait || 0, F.living('hero').length - 1); u.clLift = false; } }
    return r;
  };
  // Night Light: the first hit of each can't be dodged
  const pr0 = fightPress;
  fightPress = function (F, p) { const a = F.act, b = a && F.clOn && clIs(a.actor) && a.blows[a.bi], was = b && b.grade; const r = pr0(F, p); if (b && !was && b.grade && b.key === 'dodge' && b.i === 0 && clHas(a.actor, 'nightLight')) { b.grade = 'wrong'; b.clLit = true; fightEmit(F, 'clLit', { unit: a.target, by: a.actor }); } return r; };
  // what the cards do as a hit lands
  const RUNS = ['low', 'high', 'round', 'strap', 'back', 'hand', 'kick', 'pack', 'fkick', 'fpass', 'fheel', 'fslide', 'lap', 'brake', 'over', 'under'], PACKS = ['strap', 'back', 'pack', 'under'], ol0 = KITS.climber.onLand;
  KITS.climber.onLand = function (F, a, b, r) {
    ol0(F, a, b, r); const u = a.actor, t = a.target, k = b.def.cl, clean = r.g === 'clean' && b.key === 'act', dodged = b.key === 'dodge' && r.inTime, safe = clean || dodged || b.sidestep; if (t.down) return;
    if (k === 'bomb' && !safe) fightAfflict(F, t, 'burn', { by: u, n: 3 }); if (clHas(u, 'hotSoles') && !safe && RUNS.includes(k)) fightAfflict(F, t, 'burn', { by: u, n: 2 });
    if (clHas(u, 'looseCoins') && b.key === 'act' && r.inTime && !clean && t.focus > 0) { t.focus--; fightEmit(F, 'clCoin', { unit: t }); }
    if (clHas(u, 'heavyReading') && !safe && PACKS.includes(k)) { const q = fightPush(F, t, CL_BOOK); fightEmit(F, 'clShoved', { unit: t, n: q.n }); }
  };
}
const CL_DP = { click: 0.62, slip: 0.7, land: 1.0 };          // PACK OFF: the buckle; it starts to go; it's down

// ---------------------------------------------------------------- which card the auto-battle gives them, and when it goes for the pack
function clCardBest(F) {
  const u = clOf(F), H = F.living('hero'), v = { roomToGrow: 2.6, badInfluence: 2.8, longStraps: 1.9, extraBounce: 2.1, thickSocks: 1.6, looseCoins: 1.8, hotSoles: 1.2, heavyReading: 1.7, nightLight: 2.7, bigBreakfast: u.clBag.potion > 0 ? 1.5 : 2.2, earlyStart: Math.min(...H.map(h => h.hp / h.hpMax)) > 0.5 ? 2.4 : 0.8, stubborn: 1 };
  return F.clPick.ids.slice().sort((a, b) => v[b] - v[a])[0];
}
let clAutoDone = false;
function clAutoOn() {
  if (clAutoDone || typeof autoChoose !== 'function') return; clAutoDone = true; const pick = F => { const c = { cmd: 'clCard', id: clCardBest(F) }; return F.choose(c) ? c : null; };
  const ac = autoChoose; autoChoose = function (F) { return F.clPick ? pick(F) : ac(F); }; const bc = botChoose; botChoose = function (B) { return B.F.clPick ? !!pick(B.F) : bc(B); };
}
const CL_WANTS = { pack: 0.9 };          // (what emptying the pack's bar is worth, in the damage one good hit does: climbercheck.js)
if (typeof clbAuto === 'function') { const a0 = clbAuto; clbAuto = function (F, u, id, m, t) { const v = a0(F, u, id, m, t); if (!t || t.kind !== 'clpack' || m.ally) return v; const c = clOf(F), d = autoDamage(F, u, m, t).dmg; return v - d + (c && !c.broken ? CL_WANTS.pack * t.hpMax * Math.min(1, d / Math.max(1, t.hp)) * (d >= t.hp ? 1.5 : 0.7) : 0); }; }

// ---------------------------------------------------------------- icons and notes
if (typeof clbStatuses === 'function') { const s0 = clbStatuses; clbStatuses = function (F, u, add) { s0(F, u, add); if (!F.clOn || u.down) return; if (clIs(u)) { if (u.clOff && !u.clLift) add('clLight'); if (u.clLift) add('clLift'); if (u.clArm) add('clArm'); if (!u.clOff) for (const id of u.clC || []) add('clc_' + id); } else if (u.kind === 'clpack' && !u.off) { add('clPk'); const c = clOf(F); if (c) for (const id of c.clC) if (clHas(c, id)) add('clc_' + id); } }; }
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'clLight', name: 'Pack Off', icon: 'clLight', short: 'Does one thing after each of your turns. Can\'t block.', full: 'Without the pack, the Climber has no turns of their own. They do one thing after each turn of yours. They can\'t block and they don\'t sink. If a move pushes them back, they miss a go.' },
  { id: 'clLift', name: 'Busy', icon: 'clLift', short: 'Standing the pack up. Takes 50% more damage.', full: 'The Climber is under the pack, trying to stand it up. They take 50% more damage and do nothing else until it is up.' },
  { id: 'clArm', name: 'Rummaging', icon: 'clArm', short: 'Getting an item out. Can\'t block. A heavy hit makes them drop it.', full: 'The Climber has an arm in the pack. They can\'t block. Next turn they use whatever they find, unless a heavy hit makes them drop it first.' },
  { id: 'clPk', name: 'The Pack', icon: 'clGuard', short: 'A heavy hit knocks a card off it. Empty its bar and it falls over.', full: 'Hitting the pack doesn\'t hurt the Climber. A heavy hit knocks off one of the cards you gave them, and that card stops working. Empty the bar and the pack falls over: every card stops, and they spend two of your turns standing it up.' },
  ...CL_CARD_IDS.map(id => ({ id: 'clc_' + id, name: CL_CARDS[id].name, icon: 'clc_' + id, short: CL_CARDS[id].text, full: CL_CARDS[id].text })),
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
const clIcons2 = () => {
  const pal = { r: '#e85060', R: '#a02838', o: '#ff9a3a', y: '#ffd27a', b: '#8a5c34', B: '#d8a468', k: '#2c1a12', g: '#8cec4c', G: '#3c9c30', w: '#f4f2ec', s: '#8a8494', l: '#c8c4d4', u: '#68b0f0', U: '#2c68b0' };
  const I = {
    clLight: ['...ww..', '...ww..', '..gg...', '.gggg..', '..g.g..', '.g...g.', 'g.....g'], clLift: ['bbbbbbb', 'bBBBBBb', 'bbbbbbb', 'w..w..w', '...g...', '..ggg..', '..g.g..'], clArm: ['..uu...', '..uu...', '..ww...', '.bwwbb.', 'bBwwBBb', 'bBBBBBb', '.bbbbb.'],
    clc_hotSoles: ['..bb...', '..bb...', '..bbb..', '..bbbb.', '.kkkkk.', 'o.o.o.o', '.y.y.y.'], clc_longStraps: ['BB.....', '.BB....', '..BB...', '...BB..', '....BB.', '...yyyy', '...y..y'], clc_earlyStart: ['rr...rr', '.rrrrr.', '.rwkwr.', '.rwkkr.', '.rwwwr.', '.rrrrr.', 'r.....r'],
    clc_thickSocks: ['.www...', '.rrr...', '.rrr...', '.rrr...', '.rrrrr.', '.rrrrww', '.wwwww.'], clc_looseCoins: ['..yyy..', '.yooy..', '.yoyy..', '..yyy..', '...yyy.', '..yoyy.', '..yyy..'], clc_bigBreakfast: ['.......', '.wwww..', 'wwyyww.', 'wwyyww.', '.wwww..', 'ssssss.', '.ssss.s'],
    clc_extraBounce: ['...g...', '..ggg..', '...g...', '.g...g.', 'g.g.g.g', '...g...', 'kkkkkkk'], clc_stubborn: ['.......', '.BB....', 'BwBB...', '.BwwB..', '..BwwB.', '...BBwB', '....BB.'], clc_nightLight: ['..sss..', '.s...s.', '.sssss.', '.syyys.', '.sywys.', '.syyys.', '.sssss.'],
    clc_badInfluence: ['.......', '.wwwww.', 'wwgGgww', 'wwGkGww', 'wwgGgww', '.wwwww.', '.......'], clc_heavyReading: ['.UUUUU.', '.UuuuU.', '.UuyuU.', '.UuuuU.', '.UuuuU.', '.Uwwww.', '.UUUUU.'], clc_roomToGrow: ['...g...', '.g.g.g.', '..ggg..', '...G...', '.rrrrr.', '..rRr..', '..rrr..'],
  }; for (const id in I) STATUS_ART[id] = { pal, rows: I[id] };
};
if (typeof STATUS_ART !== 'undefined') clIcons2(); else if (typeof addEventListener === 'function') addEventListener('load', clIcons2);

// ---------------------------------------------------------------- test fights
{
  const D = FIGHTS.climber, T = { Cards: { clHp: 0.655 }, Drop: { clHp: 0.325, clStage: 1 }, Off: { clHp: 0.33, clOff: true, clF: 4, clHas: ['hotSoles', 'nightLight'] }, Bomb: { clArm: 'bomb', clTry: 'clWalk' }, Drink: { clArm: 'potion', clTry: 'clWalk', clHp: 0.7 }, Dig: { clTry: 'clDig' },
    Feet: { clOff: true, clTry: 'clFeet', clHp: 0.3 }, Round: { clOff: true, clTry: 'clRound', clHp: 0.3 }, Over: { clOff: true, clTry: 'clOver', clHp: 0.3 }, BackIn: { clOff: true, clHp: 0.3, clFell: true, clHas: ['hotSoles'] }, Rise: { clHp: 0.004, clStage: 2, clOff: true }, Stub: { clHp: 0.004, clStage: 2, clOff: true, clHas: ['stubborn'] }, All: { clHas: CL_CARD_IDS.slice(), clStage: 1 },
    LongStraps: { clTry: 'clStrap', clHas: ['longStraps'] }, Bounce: { clTry: 'clCarry', clHas: ['extraBounce'] }, End: { clHp: 0.004, clStage: 2, clOff: true, clBag: { potion: 0, bomb: 0, feather: 0 } } };
  for (const id in T) FIGHTS['climber' + id] = Object.assign({}, D, { clF: 8 }, T[id]);
  if (typeof withParty === 'function') for (const id of ['Cards', 'Drop', 'Off', 'Feet', 'Round', 'Over', 'BackIn', 'LongStraps', 'Bounce', 'Walk', 'Strap', 'Back', 'Leap', 'Carry']) FIGHTS['climber' + id + 'Act'] = withParty(FIGHTS['climber' + id], [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
}
