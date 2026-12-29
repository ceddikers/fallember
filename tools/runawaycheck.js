// The runaways of areas 2 to 6 and the charms made out of them (docs/plan/103-runaways.md), checked without drawing: every charm in a real fight, what a catch gives, what the smith knows before and after.
//   node tools/runawaycheck.js
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area2bal.js'), 'utf8'), line = src.split('\n').find(l => l.startsWith('for (const f of ['));
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx); eval(line.slice(line.indexOf('for (')));
vm.runInContext('if (typeof BOONS === "undefined") { var BOONS = {}; } if (typeof ITEMS === "undefined") { var ITEMS = {}; } if (typeof GEAR === "undefined") { var GEAR = {}; } var Bank = { seen: {}, aff: {}, story: {}, prints: {}, gear: [] }, Run = { s: null };', ctx);
// (what area2bal.js already reads isn't read twice)
for (const f of ['foresee.js', 'gear-trophies.js', 'area4-gear.js', 'area5-gear.js', 'area6-gear.js', 'area6-arms.js', 'runaways-gear.js'].filter(f => !line.includes("'" + f.slice(0, -3) + "'") && !line.includes("'" + f + "'") && fs.existsSync(path.join(root, 'js', f)))) try { vm.runInContext(fs.readFileSync(path.join(root, 'js', f), 'utf8'), ctx, { filename: f }); } catch (e) { if (!['foresee.js', 'gear-trophies.js'].includes(f)) { console.log('LOAD ' + f + ': ' + e.message); process.exitCode = 1; } }          // (those two stop at their drawing half: only the first half is needed)
// (items.js is read after quickscale-moves.js here, not before it as on the page, so the prize goes back on top)
{ const q = fs.readFileSync(path.join(root, 'js', 'foes', 'quickscale-moves.js'), 'utf8'), i = q.indexOf("if (typeof dropsFor === 'function') {"), j = q.indexOf('// Experience', i); vm.runInContext(q.slice(i, j), ctx); }
vm.runInContext(`
const LV = 30, at = kind => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp; for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; } return { kind, hp, hpMax: hp, stats: st }; };
const mk = (up = ['archer', 'mage'], foes = 2, kind = 'sixshot') => { const E = Array.from({ length: foes }, (_, i) => ({ kind, x: 440 + i * 45, y: FIGHT_Y }));
  const F = makeFight(withParty({ name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'))], enemies: E }, up.map(at), []), { seed: 5, windows: 'normal', mods: {} }); for (const u of F.units) u.hp = u.hpMax = u.side === 'hero' ? 9e5 : 9e7; return F; };
const give = (F, kind, mods) => { const u = F.units.find(q => q.kind === kind); u.mods = Object.assign({}, F.mods, u.mods, mods); return u; };
let bad = 0; const ok = (q, m) => { if (!q) bad++; console.log((q ? '  ok     ' : '  WRONG  ') + m); }, seen = [];
const run = (F, until) => { const T = F.t + 90, B = F.tb = F.tb || botMake(F, { seed: 3, skill: 1, auto: true }); while (F.t < T && !F.over && !until()) { if (F.phase !== 'menu') botStep(B); F.step(); for (const e of F.events) seen.push(e); F.events.length = 0; } return until(); };
const foe = F => F.living('enemy')[0], menu = F => run(F, () => F.phase === 'menu'), end = F => run(F, () => !F.act);
const go = (F, u, id, t) => { u.focus = FOCUS_MAX; const r = F.choose(id === 'attack' ? { cmd: 'attack', target: (t || foe(F)).id } : { cmd: 'skill', move: id, target: (t || foe(F)).id }); return F.act; };
const turnOf = (F, u, skip = 'attack') => { for (let i = 0; i < 60; i++) { if (!menu(F)) return false; if (F.turn === u) return true; if (skip === 'brace') F.choose({ cmd: 'brace' }); else F.choose({ cmd: 'attack', target: foe(F).id }); end(F); } return false; };
const X = v => 'x' + (+v).toFixed(3), near = (x, y, e = 1e-6) => Math.abs(x - y) < e, ev = t => seen.filter(e => e.type === t), pop = k => seen.filter(e => e.type === 'boon' && e.key === k).length;
KITS.mage.skills = [...new Set(KITS.mage.skills.concat(Object.keys(MOVES).filter(i => MOVES[i].who === 'mage' && !MOVES[i].ult && !MOVES[i].pair && MOVES[i].cost)))];
const place = L => (typeof placeEnemies === 'function' ? placeEnemies(L) : L.map((kind, i) => ({ kind, x: 440 + i * 50, y: FIGHT_Y })));
const wide = k => KITS[k].skills.find(id => MOVES[id].all && !MOVES[id].ally && !MOVES[id].ult && !MOVES[id].pair && MOVES[id].cost);

{ // the pieces
  let wrong = []; for (const id in RWG_MADE) { const G = RWG_MADE[id]; for (const k in Object.assign({}, G.fx, G.fx5)) if (!(k in FIGHT_MODS)) wrong.push(id + ' has no rule for ' + k); for (const [i] of G.needs) if (!ITEMS[i]) wrong.push(id + ' needs ' + i + ', which is no item'); if (!RW_KINDS[G.of] || RW_KINDS[G.of].part !== G.needs[0][0]) wrong.push(id + ' and ' + G.of + ' do not match'); }
  ok(!wrong.length, 'five charms, each with its rule and its materials ' + wrong.join('; ')); }
{ // what the smith knows, what a catch gives
  const r = makeRng(3), K = () => Object.keys(RWG_MADE).filter(id => GEAR[id].known); rosterOpen = () => true;
  ok(!K().length, 'the smith knows none of them before a catch'); const pools = [4, 7, 10, 13, 16].flatMap(act => { Run.s = { act, party: [], boons: [], pack: {} }; return ['normal', 'elite', 'boss'].flatMap(t => printPool(t, {})); }); ok(!pools.some(i => RWG_MADE[i]), 'and nobody drops a blueprint for one'); Run.s = null;
  for (const k in RW_KINDS) { const D = dropsFor(r, [{ kind: k }], 'fight', false, {}), E = dropsFor(r, [{ kind: k, fled: true }], 'fight', false, {}), id = Object.keys(RWG_MADE).find(i => RWG_MADE[i].of === k); Bank.seen[k] = { met: 1, felled: 0, drops: {} }; const a = GEAR[id].known; Bank.seen[k].felled = 1;
    if (process.argv[2]) console.log(k, JSON.stringify([D, E, a, GEAR[id].known, dropChance(k, RW_KINDS[k].part), QS_KINDS[k], ITEMS[RW_KINDS[k].part]]));
    ok(D.items.length === 1 && D.items[0][0] === RW_KINDS[k].part && D.items[0][1] === 1 && !E.items.length && !a && GEAR[id].known && dropChance(k, RW_KINDS[k].part) === 1, RW_KINDS[k].name + ' caught: ' + D.items.map(q => ITEMS[q[0]].name + ' ' + q[1]).join(', ') + ', ' + D.embers + ' embers. Got away: nothing. Then the smith can make the ' + GEAR[id].name); } }
{ // the Flint Anklet
  for (const n of [1, 2]) { const F = mk(['mage', 'archer'], 3), w = give(F, 'mage', { rwFlint: n }), id = wide('mage'); turnOf(F, w, 'brace'); for (const q of F.units) q.fx = {}; seen.length = 0; go(F, w, id); end(F); const L = ev('rwFlint'), b = F.units.filter(q => q.side === 'enemy').map(q => (q.fx && q.fx.burn && (q.fx.burn.k || 1)) || 0); ok(L.length === 1 && L[0].hits.length === 3 && b.every(q => q === n) && pop('rwFlint') === 1, 'Flint Anklet, ' + id + ' on three: Burn ' + b.join(', ')); }
  const F = mk(['mage'], 2), h = give(F, 'hero', { rwFlint: 1 }); turnOf(F, h); seen.length = 0; go(F, h, 'attack'); end(F); ok(!ev('rwFlint').length, 'a single hit leaves none'); }
{ // the Turncoat Collar
  const F = mk(['archer'], 1), h = give(F, 'hero', { rwCoat: 0.18 }), C = []; for (let i = 0; i < 4; i++) { turnOf(F, h); const a = go(F, h, 'attack'), b = a.blows.find(q => q.def.str), k1 = twBoost(F, a, b), c = h.rwCoat; h.mods.rwCoat = 0; const k0 = twBoost(F, a, b); h.mods.rwCoat = 0.18;
    const e = { actor: foe(F), target: h, move: {}, blows: [] }, n = cqGuarded(F, e, { def: { str: 1 } }, 1000, null); C.push(c + ' ' + X(k1 / k0) + ' takes ' + n); end(F); }
  ok(C.join() === 'brown x1.180 takes 1000,white x1.000 takes 820,brown x1.180 takes 1000,white x1.000 takes 820', 'Turncoat Collar: ' + C.join(', ')); }
{ // the Cuttlebone Brooch
  const F = mk(['archer', 'duelist'], 1), e = foe(F), K = KITS[e.kind], w0 = K.weak, r0 = K.resist; K.weak = ['frost']; K.resist = []; const L = [];
  for (const k of ['hero', 'archer', 'duelist']) { const u = give(F, k, { rwAnyHue: 1, rwHueMore: 0.25 }); turnOf(F, u); const m = MOVES[kitBasic(u)], f1 = foreseeDamage(F, u, e, m); u.mods.rwAnyHue = 0; const f0 = foreseeDamage(F, u, e, m), was = fightElement(e, m.blows.find(b => b.str || b.mag), m); u.mods.rwAnyHue = 1; const h0 = e.hp, a = go(F, u, 'attack'); end(F); const bl = a.blows.filter(b => b.def.str || b.def.mag); L.push(k + ' ' + [...new Set(bl.map(b => b.def.el))].join('/') + ' preview ' + X(f1 / f0)); if (!bl.every(b => b.def.el === 'frost') || !near(f1 / f0, 1.25 * ELEMENT.weak / was, 0.02)) ok(false, k + ' keeps ' + bl.map(b => b.def.el)); }
  ok(true, 'Cuttlebone Brooch, an enemy weak to frost: ' + L.join(', ')); K.weak = []; const h = F.units[0]; turnOf(F, h); const a = go(F, h, 'attack'); end(F); ok(!a.blows.some(b => b.rwHue), 'nothing it is weak to: nothing changes'); K.weak = ['frost']; const id = KITS.hero.skills.find(i => !MOVES[i].ally && !MOVES[i].all && MOVES[i].cost); turnOf(F, h); const s = go(F, h, id); end(F); ok(!s.blows.some(b => b.rwHue), 'a skill keeps its own element'); K.weak = w0; K.resist = r0; }
{ // the Storm Pin
  const F = mk(['archer'], 1), h = give(F, 'hero', { rwLee: 0.35 }); h.rwLee = true; const hit = () => cqGuarded(F, { actor: foe(F), target: h, move: {}, blows: [] }, { def: { str: 1 } }, 1000, null), L = [hit(), hit()]; turnOf(F, h); go(F, h, 'attack'); end(F); h.rwLee = h.rwLee === true; L.push(hit(), hit()); ok(L.join() === '650,1000,650,1000', 'Storm Pin: ' + L.join(', ') + ' (his turn is between the second and the third)');
  const G = makeFight(withParty({ name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'), { mods: { rwLee: 0.35 } })], enemies: [{ kind: 'sixshot', x: 440, y: FIGHT_Y }] }, [], []), { seed: 5, windows: 'normal', mods: {} }); ok(G.units[0].rwLee === true, 'it is ready as the fight starts'); }
{ // the Third Eye
  const F = mk(['archer', 'duelist'], 2), h = give(F, 'hero', { rwThird: 1, rwThirdMore: 0.3 }); F.rwEyed = true; for (const u of F.units) u.st.crit = 0; const [p, q] = F.living('enemy'), out = []; seen.length = 0;
  for (let i = 0; i < 4; i++) { turnOf(F, h); const n = Object.values(p.rwBy || {}).length, T = i === 2 ? q : p; const a = go(F, h, 'attack', T), k0 = pop('rwThird'); end(F); const bl = a.blows.filter(b => b.def.str || b.def.mag); out.push((T === q ? 'the other one' : 'theirs') + ': ' + bl.map(b => (b.crit ? 'crit' : '-')).join(' ') + (pop('rwThird') > k0 ? ' (Third Eye)' : '')); }
  ok(/^theirs: crit/.test(out[1]) && /Third Eye/.test(out[1]) && !/Third Eye/.test(out[2]) && /Third Eye/.test(out[3]), 'Third Eye: ' + out.join(', ')); }
{ // whole fights with all of them on
  let n = 0, err = ''; for (let s = 1; s <= 3; s++) { const F = makeFight(withParty({ name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'), { mods: { rwAnyHue: 1, rwCoat: 0.2 } })], enemies: place(['sixshot', 'inkmaster']) }, [Object.assign(at('mage'), { mods: { rwFlint: 2, rwLee: 0.5 } }), Object.assign(at('duelist'), { mods: { rwThird: 1, rwThirdMore: 0.3 } })], []), { seed: s, windows: 'normal', mods: {} }), B = botMake(F, { seed: s, skill: 0.7, auto: true }); try { while (!F.over && F.t < 240) { botStep(B); F.step(); F.events.length = 0; } n++; } catch (e) { err = e.message; } }
  ok(n === 3 && !err, n + ' whole fights on automatic ' + err); }
console.log(bad ? bad + ' wrong' : 'all right'); if (bad) process.exitCode = 1;
`, ctx);
