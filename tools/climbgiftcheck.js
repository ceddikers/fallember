// What the Climber gives, checked without drawing (plan 72, step 7): Packed Lunch, Travel Light, what they borrow, and their cards for good.   node tools/climbgiftcheck.js
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area2bal.js'), 'utf8'), line = src.split('\n').find(l => l.startsWith('for (const f of ['));
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx); eval(line.slice(line.indexOf('for (')));
vm.runInContext('var BOONS = {}; const boonOf = e => BOONS[e];', ctx); vm.runInContext(fs.readFileSync(path.join(root, 'js', 'climber-gifts.js'), 'utf8'), ctx, { filename: 'climber-gifts.js' });
vm.runInContext(`
const LV = 18, at = kind => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp; for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; } return { kind, hp, hpMax: hp, stats: st }; };
const make = (mods, pouch, more, up = ['mage', 'duelist'], foe = ['sixshot'], seed = 5) => ((Bank.pouch = pouch), makeFight(Object.assign(withParty({ name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'))], enemies: foe.map(k => ({ kind: k, x: 462, y: FIGHT_Y })) }, up.map(at), []), more), { seed, windows: 'normal', mods }));
let bad = 0; const ok = (q, m) => { if (!q) bad++; console.log((q ? '  ok     ' : '  WRONG  ') + m); };
const play = (F, B, until) => { while (!F.over && F.t < 1500 && !(until && until())) { botStep(B); F.step(); if (F.onEv) for (const e of F.events) F.onEv(e); F.events.length = 0; } };
{ // Packed Lunch: once each, as the third turn starts
  const F = make({ packedLunch: 0.15 }, { potion: 9 }); for (const u of F.units) { u.hpMax = u.side === 'hero' ? 9000 : 9e7; u.hp = u.side === 'hero' ? 4000 : 9e7; } const B = botMake(F, { seed: 3, skill: 1, auto: true }), L = [];
  F.onEv = e => { if (e.type === 'fxTick' && e.heal === 1350) L.push([e.unit.kind, (e.unit.turnN || 0) + 1]); };
  play(F, B, () => L.length >= 3 && F.units.every(u => u.side !== 'hero' || (u.turnN || 0) >= 4) && F.t > 60);
  ok(L.length === 3 && L.every(q => q[1] === 3), 'Packed Lunch: each fighter eats once, on their third turn, 15% of max HP: ' + L.map(q => q.join(' ')).join(', '));
  const G = make({ packedLunch: 0.15 }, {}), u = G.units[0]; u.turnN = 2; u.hp = 10; const f = u.focus; G.turn = null; let n = 0; while (!u.plDone && n++ < 9000) { const b = G.tb = G.tb || botMake(G, { seed: 1, skill: 1, auto: true }); botStep(b); G.step(); G.events.length = 0; } ok(u.plDone, 'and it happens in a fight as played');
}
{ // Travel Light
  const spd = (P, m) => make(m, P).units.filter(u => u.side === 'hero').map(u => u.spd), a = spd({ potion: 9 }, {}), b = spd({ potion: 2, ash: 1 }, { travelLight: 0.12 }), c = spd({ potion: 5, ash: 2 }, { travelLight: 0.12 });
  ok(b.every((v, i) => v === Math.round(a[i] * 1.12)), 'Travel Light: 12% more Speed: ' + a + ' -> ' + b); ok(c.join() === b.join(), 'however many items'); Bank.pouch = Object.assign({}, POUCH_START); { const q = pouchFill(BOONS.travelLight.mod); ok(q.potion === 1 && q.ash === 1 && !q.honey, 'and a fight starts with 1 of each item'); }
}
{ // what they borrowed
  const v = k => { const F = make({}, { potion: 9 }, k ? { clLent: { id: 'x', name: 'Sharp Eye', k } } : {}, ['mage', 'duelist'], ['climber']), u = F.units.find(q => q.kind === 'climber'); return { hp: u.hpMax, str: u.st.str, F: u.clF, spd: u.spd }; }, z = v();
  ok(v('hit').str === Math.round(z.str * 1.1) && v('tough').hp === Math.round(z.hp * 1.1) && v('focus').F === z.F + 2 && v('quick').spd === Math.round(z.spd * 1.12), 'a borrowed boon: ' + JSON.stringify([z, v('hit'), v('tough'), v('focus'), v('quick')]));
  Object.assign(BOONS, { a: { text: 'Attacks give 1 more Focus.' }, b: { text: '15% more max HP.' }, c: { text: 'Attacks do 20% more damage.' }, d: { text: 'Your first turn comes sooner.' } }); ok(['a', 'b', 'c', 'd'].map(clLentKind).join() === 'focus,tough,hit,quick', 'its kind is read from what it says: ' + ['a', 'b', 'c', 'd'].map(clLentKind)); for (const k of 'abcd') delete BOONS[k];
}
{ // whole fights against them with cards for good, all ten too, and Early Start and Room to Grow among what's offered: nothing hangs on an empty choice
  const TEN = CL_CARD_IDS.filter(i => i !== 'earlyStart' && i !== 'roomToGrow'), R = []; ok(TEN.length === 10, 'ten cards can be kept for good');
  for (const [n, sk] of [[0, 0.8], [3, 0.8], [9, 0.9], [10, 0.7], [10, 0.95], [10, 1]]) { let won = 0, stuck = 0, half = 0; for (let s = 1; s <= +(process.env.N || 4); s++) { const F = make({ packedLunch: 0.15, travelLight: 0.12 }, { potion: 2 }, n ? { clHas: TEN.slice(0, n) } : {}, ['mage', 'duelist'], ['climber'], s), c = F.units.find(q => q.kind === 'climber'); c.hpMax = Math.round(c.hpMax * 0.6); c.hp = c.hpMax; play(F, botMake(F, { seed: s, skill: sk, auto: true }), () => { if (c.clOff) half = 1; return false; }); if (!F.over) stuck++; if (F.over === 'won') won++; } R.push(n + ' cards at ' + sk * 100 + '%: won ' + won + (stuck ? ', STUCK ' + stuck : '')); ok(!stuck, R[R.length - 1]); }
}
console.log(bad ? 'WRONG: ' + bad : 'all right'); process.exitCode = bad ? 1 : 0;
`, ctx);
