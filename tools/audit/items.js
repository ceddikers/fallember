// The items of every fight, and the boons and equipment that change them (docs/plan/106-items-every-fight.md).
// Run: node tools/audit.js tools/audit/items.js out.json 1        (each line: ok or WRONG, then what was checked)
async (S, N, A) => {
if (S) return [];
const out = [], ok = (q, m, got) => out.push((q ? 'ok     ' : 'WRONG  ') + m + (q || got === undefined ? '' : '   got ' + JSON.stringify(got)));
Sfx.play = Sfx.wind = () => {}; Bank.save = () => {}; Cutscene.play = (id, then) => { if (then) then(); }; RunUI.open = function (m) { this.mode = m; }; hunterJoins = (s, e) => e; qsRoll = (s, e) => e;
const ENC = { name: 'chk', kinds: ['fogfang', 'fogfang', 'fogfang'], calm: true, scale: { hp: 30, str: 0.01 } }, K4 = ['potion', 'draught', 'clear', 'ash'], base = k => ['weapon', 'armor', 'charm'].map(s => ({ id: 'base_' + k + '_' + s, lv: 0 }));
const run = (boons = [], wear = []) => { const gear = {}; for (const k of ['hero', 'mage', 'duelist', 'archer', 'healer']) gear[k] = base(k); for (const [k, id, lv = 0] of wear) gear[k][['weapon', 'armor', 'charm'].indexOf(GEAR[id].slot)] = { id, lv }; pouchReset(); return AU.run({ area: 3, act: 1, party: ['duelist', 'mage'], bench: ['archer', 'healer'], boons, gear }); };
const go = (o = {}) => { Run.s.seed = o.seed || 5; Run.s.hp = Run.s.hpMax; for (const p of Run.s.party) p.hp = p.hpMax; AU.start(ENC, 'fight'); const F = App.F; F.firstTry = null; menu(F); return F; };
// on to the next time one of the party can choose, answering nothing
const menu = F => { let n = 0; while (!F.over && !(F.phase === 'menu' && F.turn && F.turn.side === 'hero') && n++ < 40000) F.step(); return F.turn; };
const use = (F, item, t) => { const u = F.turn, ev = F.events.length = 0, r = F.choose({ cmd: 'item', item, target: t.id }); if (!r) return null; const L = []; let n = 0; const a = F.act; while (F.act === a && n++ < 4000) { F.step(); L.push(...F.events); F.events.length = 0; } return { u, L, land: (L.find(e => e.type === 'land' && e.item) || {}).item }; };
const at = (F, k) => F.units.find(u => u.kind === k), foes = F => F.units.filter(u => u.side === 'enemy'), P = F => fightPouch(F), counts = p => K4.map(k => p[k]).join('');
const T = async (name, fn) => { try { await fn(); } catch (e) { ok(false, name + ' ERROR ' + String(e.stack).slice(0, 300)); } };

await T('the flask at the start of a turn', () => {
  run(['empties'], [['hero', 'hipFlask']]); const F = go(), h = at(F, 'hero'); let n = 0; while (F.turn !== h && !F.over && n++ < 40) { F.choose({ cmd: 'brace' }); while (F.act && !F.over) F.step(); if (!F.over) menu(F); }
  F.choose({ cmd: 'brace' }); while (F.act && !F.over) F.step(); F.itemN = 1; h.hp = Math.ceil(h.hpMax * 0.31); fightAfflict(F, h, 'poison', { by: foes(F)[0] }); const n0 = P(F).potion;
  n = 0; while (!F.over && P(F).potion === n0 && n++ < 60) { for (const e of foes(F)) if (!e.down) e.hp = 1; if (F.phase === 'menu' && F.turn && F.turn.side === 'hero') F.choose({ cmd: 'brace' }); let k = 0; do F.step(); while (!F.over && P(F).potion === n0 && !(F.phase === 'menu' && F.turn && F.turn.side === 'hero') && k++ < 40000); }
  const act = !!F.act; for (let i = 0; i < 600 && !F.over; i++) F.step(); ok(P(F).potion === n0 - 1 && !foes(F).some(e => !e.down) && F.over === 'won', 'Hip Flask and Empties at the start of a turn: the last enemy falls and the fight is won', { potion: P(F).potion, was: n0, left: foes(F).filter(e => !e.down).length, over: F.over, act, phase: F.phase });
});
await T('two of each', () => {
  run(); let F = go(); ok(counts(P(F)) === '2222' && !P(F).honey, 'a fight starts with 2 of each', P(F)); at(F, 'hero').hp = 50; use(F, 'potion', at(F, 'hero')); ok(P(F).potion === 1, 'one Potion used: 1 left', P(F).potion);
  ok(counts(Bank.pouch) === '2222', 'the run still starts fights with 2', Bank.pouch); F = go(); ok(counts(P(F)) === '2222', 'the next fight has 2 again', P(F));
  RE.bottle('potion', 1); RE.bottle('honey', 1); F = go(); ok(P(F).potion === 3 && P(F).honey === 1, 'found on the road: one more in every fight', P(F)); for (let i = 0; i < 9; i++) RE.bottle('potion', 1); ok(Bank.pouch.potion === 5, 'the road adds up to 5', Bank.pouch.potion);
  RE.bottle('ash', -1); F = go(); ok(P(F).ash === 1, 'one given away: one less'); pouchReset(); ok(counts(Bank.pouch) === '2222' && !Bank.pouch.honey, 'a new run: 2 of each again');
});
await T('how many', () => {
  for (const [b, w, want] of [[['deepPockets'], [], '3333'], [['travelLight'], [], '1111'], [['deepPockets', 'travelLight'], [], '2222'], [[], [['mage', 'bandolier']], '3333'], [['deepPockets'], [['mage', 'bandolier']], '4444']]) { run(b, w); const F = go(); ok(counts(P(F)) === want, (b.concat(w.map(q => q[1])).join(' + ')) + ': ' + want, P(F)); }
  run(['deepPockets']); const F = go(); ok(!P(F).honey, 'Deep Pockets gives no Honey to a run without any');
});
await T('strength', () => {
  run(); let F = go(), h = at(F, 'hero'); h.hp = 1; const plain = use(F, 'potion', h).land.heal; ok(plain === Math.ceil(h.hpMax * 0.35), 'a Potion: 35%', plain);
  run(['lastDrop']); F = go(); h = at(F, 'hero'); h.hp = 1; const a = use(F, 'potion', h).land.heal; h.hp = 1; menu(F); const b = use(F, 'potion', h).land; ok(a === Math.ceil(h.hpMax * 0.35) && b.heal === Math.min(h.hpMax - 1, Math.ceil(h.hpMax * 0.7)) && b.last, 'Last Drop: the 2nd Potion is twice as strong', [a, b]);
  menu(F); use(F, 'clear', h); menu(F); for (const u of F.living('hero')) fightAfflict(F, u, 'weak', {}); use(F, 'clear', h); ok(F.living('hero').every(u => !fxHas(u, 'weak')), 'Last Drop: the last Clearwater cures all');
  run(['homeRecipe']); F = go(); h = at(F, 'hero'); h.hp = 1; use(F, 'potion', h); ok(F.recipe === 1, 'Home Recipe counts', F.recipe); F.recipe = 10; h.hp = 1; menu(F); const c = use(F, 'potion', h).land.heal; ok(c === Math.ceil(h.hpMax * 0.35 * 1.3), 'Home Recipe: 10 items, 30% stronger', c); F.recipe = 99; ok(Math.abs(itemRecipe(F) - 0.6) < 1e-9, 'Home Recipe: 60% at most');
  Run.s.recipe = 7; ok(/Now: \+21%/.test(BOONS.homeRecipe.text), 'Home Recipe says how far it is', BOONS.homeRecipe.text);
  run([], [['hero', 'medicineBag'], ['duelist', 'medicineBag'], ['mage', 'medicineBag']]); F = go(); h = at(F, 'hero'); h.hp = 1; const d = use(F, 'potion', h).land.heal; ok(d === Math.ceil(h.hpMax * 0.35 * 1.5), 'Medicine Bag: 50% stronger', d);
  menu(F); h.focus = 0; const f = use(F, 'draught', h).land.focus; ok(f === 5, 'Medicine Bag: a Focus Draught gives 5', f); ok(POUCH.potion.heal === 0.35 && POUCH.draught.focus === 3 && POUCH.ash.raise === 0.3, 'the items themselves are unchanged after');
});
await T('for others too', () => {
  run(['oneForMe@hero', 'oneForMe@duelist', 'oneForMe@mage']); let F = go(), u = F.turn, o = F.living('hero').find(q => q !== u); u.hp = o.hp = 10; use(F, 'potion', o); ok(u.hp > 100 && o.hp > 100, 'One for Me heals both', [u.hp, o.hp]);
  menu(F); u = F.turn; u.hp = 10; use(F, 'potion', u); ok(u.hp <= 10 + Math.ceil(u.hpMax * 0.35), 'One for Me: on themselves it works once', u.hp);
  menu(F); u = F.turn; o = F.living('hero').find(q => q !== u); o.hp = 0; o.down = true; u.hp = 10; use(F, 'ash', o); ok(!o.down && u.hp === 10 + Math.ceil(u.hpMax * 0.3), 'One for Me: Rising Ash heals the user', [o.down, u.hp]);
  run(['roomInBoat']); F = go(); for (const h of F.living('hero')) h.hp = 10; ok(Menu.targetScope() !== 'party', 'Room in the Boat: nothing aimed yet'); use(F, 'potion', F.turn); ok(F.living('hero').every(h => h.hp > 100), 'Room in the Boat: the first item works on all', F.living('hero').map(h => h.hp)); menu(F); for (const h of F.living('hero')) h.hp = 10; use(F, 'potion', F.turn); ok(F.living('hero').filter(h => h.hp > 100).length === 1, 'Room in the Boat: the second on one');
});
await T('no turn', () => {
  run(['openPouch']); let F = go(), u = F.turn; u.hp = 10; use(F, 'potion', u); menu(F); ok(F.turn === u, 'Open Pouch: still their turn', F.turn.kind); use(F, 'potion', u); menu(F); ok(F.turn !== u, 'Open Pouch: the 2nd item of the turn ends it', F.turn.kind);
  let n = 0; while (F.turn !== u && n++ < 20) { F.choose({ cmd: 'brace' }); menu(F); } ok(F.turn === u, 'their next turn comes'); u.hp = 10; use(F, 'clear', u); menu(F); ok(F.turn === u, 'Open Pouch: free again on the next turn', F.turn.kind);
  run([], [['hero', 'bandolier', 5], ['mage', 'bandolier', 5], ['duelist', 'bandolier', 5]]); F = go(); u = F.turn; u.hp = 10; use(F, 'potion', u); menu(F); ok(F.turn === u, 'Bandolier +5: the first item ends no turn'); use(F, 'potion', u); menu(F); ok(F.turn !== u, 'Bandolier +5: the second does');
  run(['openPouch', 'handsFull']); F = go(); u = F.turn; u.hp = 10; use(F, 'potion', u); menu(F); ok(F.turn === u && !u.hfUsed, 'Open Pouch goes before Hands Full'); use(F, 'potion', u); menu(F); ok(F.turn === u && u.hfUsed, 'then Hands Full'); use(F, 'clear', u); menu(F); ok(F.turn !== u, 'then the turn ends');
});
await T('on enemies', () => {
  run(); let F = go(); ok(!F.choose({ cmd: 'item', item: 'potion', target: foes(F)[0].id }), 'without Bad Medicine: not on an enemy');
  run(['badMedicine']); F = go(); let e = foes(F)[0], r;
  r = use(F, 'potion', e); ok(r && fxHas(e, 'poison'), 'Bad Medicine: Potion, Poison'); menu(F); const n0 = e.next; use(F, 'draught', e); ok(e.next > n0, 'Focus Draught: a turn later'); menu(F); fightAfflict(F, e, 'protect', {}); use(F, 'clear', e); ok(!fxHas(e, 'protect') && fxHas(e, 'vuln'), 'Clearwater: Protect gone, Vulnerable', Object.keys(e.fx)); menu(F); use(F, 'ash', e); ok(fxHas(e, 'burn') && fxHas(e, 'blind'), 'Rising Ash: Burn and Blind', Object.keys(e.fx));
  menu(F); Menu.mode = 'target'; Menu.pick = { from: 'items', item: 'potion', move: Object.assign({}, MOVES.useItem, { pouch: 'potion' }), choice: { cmd: 'item', item: 'potion' } }; const L = Menu.foes(); ok(L.some(u => u.side === 'enemy') && L.some(u => u.side === 'hero'), 'the menu aims at both'); for (const h of F.living('hero')) h.hp = h.hpMax; ok(L[Menu.itemFor('potion', L)].side === 'enemy', 'with everyone at full HP the aim starts on an enemy'); F.living('hero')[0].hp = 9; ok(L[Menu.itemFor('potion', L)] === F.living('hero')[0], 'with someone hurt it starts on them'); Menu.mode = null;
});
await T('auto and enemies', () => {
  run(['badMedicine']); const onFoe = F => autoOptions(F).filter(o => o.cmd === 'item' && F.units.find(u => u.id === o.target).side === 'enemy'), L = onFoe(go()); ok(L.length === 1 && L[0].item === 'clear', 'auto-battle can use an item on an enemy', L); run(); ok(!onFoe(go()).length, 'and does not without Bad Medicine');
});
await T('empties', () => {
  run(['empties']); const F = go(), u = F.turn; u.hp = 10; const h0 = foes(F).map(e => e.hp); use(F, 'potion', u); ok(foes(F).every((e, i) => e.hp === h0[i]), 'Empties: nothing after the first'); menu(F); const h1 = foes(F).map(e => e.hp), r = use(F, 'potion', u), D = foes(F).map((e, i) => h1[i] - e.hp); ok(D.every(d => d > 0) && foes(F).every(e => fxHas(e, 'vuln')), 'Empties: after the second, all enemies hurt and Vulnerable', D); ok(r.L.some(e => e.type === 'boonHit' && e.kind === 'itemEmpty'), 'Empties: shown'); out.push('       (each took ' + D.join(', ') + ')');
});
await T('gear', () => {
  run([], [['hero', 'medicCoat'], ['duelist', 'medicCoat'], ['mage', 'medicCoat']]); let F = go(), u = F.turn, o = F.living('hero').find(q => q !== u); o.hp = 0; o.down = true; use(F, 'ash', o); ok(o.hp === Math.round(o.hpMax * 0.6), 'Medic Coat: 60% HP', [o.hp, o.hpMax]); menu(F); ok(F.turn === o, 'Medic Coat: they act next', F.turn.kind);
  run([], [['hero', 'hipFlask']]); F = go(); const h = at(F, 'hero'); h.hp = Math.round(h.hpMax * 0.4); fightHurt(F, h, Math.round(h.hpMax * 0.2)); ok(P(F).potion === 1 && h.hp > h.hpMax * 0.5, 'Hip Flask: a Potion below 30%', [P(F).potion, h.hp, h.hpMax]); h.hp = Math.round(h.hpMax * 0.4); fightHurt(F, h, Math.round(h.hpMax * 0.2)); ok(P(F).potion === 1, 'Hip Flask: once a fight');
});
await T('saves', () => {
  const key = Bank.key, was = localStorage.getItem(key), kept = Bank.pouch, base = JSON.parse(JSON.stringify(Bank.data()));
  for (const [t, want, m] of [[{ pouch: { potion: 0, ash: 5 }, pouchEach: undefined }, '2222', 'a save from before: 2 of each'], [{ pouch: { potion: 4, draught: 2, clear: 2, ash: 1, honey: 1 }, pouchEach: 1 }, '4221', 'a save from now keeps what the road gave']]) { localStorage.setItem(key, JSON.stringify(Object.assign({}, base, t))); Bank.load(); ok(counts(Bank.pouch) === want, m, Bank.pouch); }
  if (was == null) localStorage.removeItem(key); else localStorage.setItem(key, was); Bank.pouch = kept;
});
// whole fights by the bot with everything at once: does it end, and are the items used
await T('bots', () => {
  const ALL = ['deepPockets', 'lastDrop', 'homeRecipe', 'badMedicine', 'empties', 'roomInBoat', 'openPouch', 'oneForMe@hero', 'oneForMe@mage', 'oneForMe@duelist']; let used = 0, won = 0, fired = {}; const n = 10, E = { name: 'x', kinds: ['fogfang', 'fogfang', 'fogfang'], scale: { hp: 8, str: 6 } };
  for (let i = 0; i < n; i++) { run(ALL, [['hero', 'hipFlask'], ['mage', 'medicineBag'], ['duelist', 'bandolier', 5], ['mage', 'medicCoat']]); const r = AU.fight(E, 'fight', i + 1, 0.5); won += r.won; for (const k in r.F.used || {}) used += r.F.used[k]; for (const k in r.fired) fired[k] = (fired[k] || 0) + r.fired[k]; }
  ok(used > 0, 'bot fights with everything: ' + won + ' of ' + n + ' won, ' + used + ' items used'); out.push('       fired ' + JSON.stringify(Object.fromEntries(Object.entries(fired).filter(([k]) => /item|flask|openPouch/.test(k)))));
});
return out; }
