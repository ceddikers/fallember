// What the Juggler gives, checked without drawing (plan 72, step 7): Good Catch, Keep It Up, Hands Full and the Long Throw.   node tools/juggiftcheck.js
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area2bal.js'), 'utf8'), line = src.split('\n').find(l => l.startsWith('for (const f of ['));
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx); eval(line.slice(line.indexOf('for (')));
vm.runInContext('var BOONS = {};', ctx); vm.runInContext(fs.readFileSync(path.join(root, 'js', 'juggler-gifts.js'), 'utf8'), ctx, { filename: 'juggler-gifts.js' });
vm.runInContext(`
const LV = 20, at = kind => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp; for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; } return { kind, hp, hpMax: hp, stats: st }; };
const mk = (mods, up = ['archer', 'duelist'], foe = ['sixshot']) => { const H = at('hero'), F = makeFight(withParty({ name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, H)], enemies: foe.map(k => ({ kind: k, x: 462, y: FIGHT_Y })) }, up.map(at), []), { seed: 5, windows: 'normal', mods }); F.pouch = { potion: 9 };
  for (const u of F.units) u.hp = u.hpMax = u.side === 'hero' ? 9e5 : 9e7; return F; };
let bad = 0; const ok = (q, m) => { if (!q) bad++; console.log((q ? '  ok     ' : '  WRONG  ') + m); }, seen = [];
const run = (F, until, press = true) => { const T = F.t + 90, B = F.tb = F.tb || botMake(F, { seed: 3, skill: 1, auto: true }); while (F.t < T && !F.over && !until()) { if (press && F.phase !== 'menu') botStep(B); F.step(); for (const e of F.events) seen.push(e); F.events.length = 0; } return until(); };
const foe = F => F.living('enemy')[0], menu = (F, press) => run(F, () => F.phase === 'menu', press), end = F => run(F, () => !F.act);
// play turns until it is u's, everyone else attacking
const turnOf = (F, u, press) => { for (let i = 0; i < 40; i++) { if (!menu(F, press)) return false; if (F.turn === u) return true; F.choose({ cmd: 'attack', target: foe(F).id }); end(F); } return false; };
const go = (F, u, id) => { u.focus = FOCUS_MAX; const r = F.choose(id === 'attack' ? { cmd: 'attack', target: foe(F).id } : { cmd: 'skill', move: id, target: foe(F).id }); return r ? F.act : null; };
const skills = k => KITS[k].skills.filter(id => { const m = MOVES[id]; return m.cost && !m.ult && !m.ally && !m.pair && (m.blows || []).some(b => (b.str || 0) + (b.mag || 0) > 0); });
{ // Good Catch
  const F = mk({ goodCatch: 0.15 }), h = F.units[0]; turnOf(F, h, true); const n = h.gcN || 0; let g = 0; for (let i = 0; i < 8 && (h.gcN || 0) < 1; i++) { F.choose({ cmd: 'attack', target: foe(F).id }); end(F); turnOf(F, h, true); }
  g = h.gcN; ok(g >= 1 && g <= 3, 'Good Catch: clean blocks count up, ' + g); const G = mk({ goodCatch: 0.15 }), q = G.units[0]; turnOf(G, q, true); q.gcN = 2; const a = go(G, q, 'attack'); ok(a.gcUp === 2 && q.gcN === 0, 'the next attack uses them'); const b = a.blows[0], k = twBoost(G, a, b); a.gcUp = 0; ok(Math.abs(k / twBoost(G, a, b) - 1.3) < 1e-6, 'two of them are 30% more: x' + (k / twBoost(G, a, b)).toFixed(2));
  const P = mk({ goodCatch: 0.15 }), z = P.units[0]; for (const u of P.units) u.gcN = 0; let hit = 0; for (let i = 0; i < 6; i++) { menu(P, false); P.choose({ cmd: 'attack', target: foe(P).id }); run(P, () => !P.act, false); } ok(P.units.every(u => !u.gcN), 'no press, no count');
}
{ // Keep It Up
  const F = mk({ keepUp: 0.05 }), got = [], S = [['hero', 0], ['duelist', 0], ['archer', 0], ['hero', 1], ['hero', 'attack'], ['duelist', 1], ['hero', 0], ['archer', 1]];
  for (const [k, i] of S) { const u = F.units.find(q => q.kind === k); if (!turnOf(F, u, true)) { got.push('?'); continue; } const id = i === 'attack' ? i : skills(k)[i], a = go(F, u, id); if (!a) { console.log('         refused', id); got.push('!'); continue; } got.push(Math.round((a.kuUp || 0) * 100)); end(F); }
  ok(got.join(' ') === '0 5 10 15 0 20 0 5', 'Keep It Up: each new skill is worth 5% more, a repeat starts it over: ' + got.join(' ')); F.kuIds = Array.from({ length: 12 }, (_, i) => 'x' + i); const u = F.units[0]; turnOf(F, u, true); const a = go(F, u, skills('hero')[0]); ok(Math.abs(a.kuUp - 0.4) < 1e-9, 'never past 40%');
}
{ // Hands Full
  const F = mk({ handsFull: 1 }), h = F.units[0]; turnOf(F, h, true); h.hp = 1000;
  const t = F.now, use = () => F.choose({ cmd: 'item', item: ITEM_ID(F), target: h.id }); let r = use(); ok(!!r && F.act && F.act.item, 'an item can be used: ' + (F.act && F.act.item)); end(F); menu(F, true); ok(F.turn === h && F.now - t < 0.01, 'Hands Full: it is still their turn'); r = use(); end(F); menu(F, true); ok(F.turn !== h || F.now - t > 0.01, 'the second one takes the turn');
  const G = mk({}), g = G.units[0]; turnOf(G, g, true); g.hp = 1000; const t1 = G.now; G.choose({ cmd: 'item', item: ITEM_ID(G), target: g.id }); end(G); menu(G, true); ok(G.turn !== g || G.now - t1 > 0.01, 'without it, an item takes the turn');
}
{ // The Long Throw
  const F = mk({}), u = F.units.find(q => q.kind === 'archer'), sk = skills('archer'); u.mods = Object.assign({}, F.mods, u.mods, { longThrow: 0.4 });
  for (let i = 0; i < 7; i++) { turnOf(F, u, true); go(F, u, 'attack'); end(F); } ok(u.ltN === 5, 'the Long Throw: clean attacks leave arrows up, never more than five: ' + u.ltN); turnOf(F, u, true); seen.length = 0; const was = foe(F).hp; go(F, u, sk[0]); end(F); const e = seen.find(q => q.type === 'sig' && q.id === 'longThrow');
  ok(e && e.hits.length === 5 && e.hits.every(h => h.dmg > 0), 'they all come down on her next skill (' + sk[0] + '): ' + (e && e.hits.map(h => h.dmg).join(' '))); const L = fightDamage(u, foe(F), { str: MOVES[kitBasic(u)].blows.reduce((n, b) => n + (b.str || 0), 0) }, null, 1, F.K), D = fightDamage(u, foe(F), { str: LT_LOOSE * 0.4 }, null, 1, F.K);
  ok(Math.abs(D / L - 0.4) < 0.02, 'each is 40% of her Loose: ' + D + ' of ' + L); ok(u.ltN <= 1, 'and they are gone: ' + u.ltN); turnOf(F, u, false); const n = u.ltN; F.choose({ cmd: 'attack', target: foe(F).id }); run(F, () => !F.act, false); ok(u.ltN === n, 'a missed press leaves none');
}
{ // whole fights with all of it, played by the auto-battle: nothing gets stuck
  let stuck = 0, C = {}, won = 0; for (let s = 1; s <= 12; s++) { const F = makeFight(withParty({ name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'))], enemies: [{ kind: 'sixshot', x: 462, y: FIGHT_Y }] }, ['archer', 'mage'].map(at), []), { seed: s, windows: 'normal', mods: { goodCatch: 0.15, keepUp: 0.05, handsFull: 1, longThrow: 0.4 } }), B = botMake(F, { seed: s, skill: 0.6, auto: true }); F.pouch = { potion: 3 }; for (const u of F.units) if (u.side === 'hero') u.hp *= 0.5;
    while (!F.over && F.t < 1500) { botStep(B); F.step(); for (const e of F.events) { if (e.type === 'boon') C[e.key] = (C[e.key] || 0) + 1; if (e.type === 'sig' && e.id === 'longThrow') C.arrows = (C.arrows || 0) + e.hits.length; } F.events.length = 0; } if (!F.over) stuck++; if (F.over === 'won') won++; }
  ok(!stuck, '12 whole fights, none stuck, won ' + won + ': ' + JSON.stringify(C));
}
function ITEM_ID(F) { return 'potion'; }
console.log(bad ? 'WRONG: ' + bad : 'all right'); process.exitCode = bad ? 1 : 0;
`, ctx);
