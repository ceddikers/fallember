// The rules of the eight study moves from areas 3 to 6 (js/plus/archer-lore3.js), and whether each teacher really uses the move Tess has to see. No browser.
// node tools/lore-far-test.js [how many fights per teacher=6]
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'loretest.js'), 'utf8'), ctx = { console, Math, process }; vm.createContext(ctx);
const list = src.match(/for \(const f of (\[[\s\S]*?\])\) vm\.runInContext|for \(const f of (\[.*\])\)/); const files = eval(list[1] || list[2]);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'), ctx, { filename: f });
ctx.TIMES = +process.argv[2] || 6;
vm.runInContext(`
let bad = 0; const ok = (c, what, more = '') => { if (!c) bad++; console.log((c ? 'ok    ' : 'WRONG ') + what + (more ? '  ' + more : '')); };
const fight = (foes, seed = 3) => { const base = FIGHTS[foes] || FIGHTS.golem, def = Object.assign({}, base, { heroes: [{ kind: 'archer', x: 222, y: FIGHT_Y - 20 }, { kind: 'hero', x: 264, y: FIGHT_Y + 14 }], enemies: base.enemies }); return makeFight(def, { seed, windows: 'normal' }); };
// Tess does id (focus: what she has), everybody else waits, till stop() says so. Gives the events
const go = (F, id, o = {}) => {
  KITS.archer.lore = [id]; const B = botMake(F, { seed: 3, skill: o.skill == null ? 1 : o.skill }), arch = F.units.find(u => u.kind === 'archer'), ev = []; let n = 0, t0 = F.t;
  while (!F.over && F.t - t0 < 90) {
    if (F.phase === 'menu' && F.turn === arch && n < (o.times || 1)) { arch.focus = o.focus == null ? 8 : o.focus; const m = MOVES[id], t = m.ally ? arch : (o.target || F.living('enemy')[0]); if (!F.choose({ cmd: 'lore', move: id, target: t.id })) { ok(false, id + ' can be used'); break; } n++; }
    else if (F.phase === 'menu' && F.turn && F.turn.side === 'hero') { if (o.wait) o.wait(F); F.choose({ cmd: 'brace' }); } else botStep(B);
    for (const u of F.units) if (u.side === 'hero' && !o.hurt) u.hp = u.hpMax; F.step(); for (const e of F.events) ev.push(Object.assign({ at: F.t }, e)); F.events.length = 0; if (o.stop && o.stop(F, ev, n)) break;
  }
  return ev;
};
const done = (id, n = 1) => { let was = null, k = 0; return F => { const on = F.act && F.act.id === id ? F.act : null; if (was && !on) k++; was = on; return k >= n; }; };
const lands = (ev, id) => ev.filter(e => e.type === 'land' && e.act.id === id && e.dmg), sum = L => L.reduce((s, e) => s + e.dmg, 0);
{ const F = fight('golem'), g = F.living('enemy')[0]; g.hp = g.hpMax = 1e6; g.stagMax = 1e9; const A = []; for (let i = 0; i < 6; i++) { const a = F.units[0], d = fightDamage(a, g, MOVES.deepWater.blows[1], MOVES.deepWater, 1, F.K); A.push(d); go(F, 'deepWater', { stop: done('deepWater') }); } ok(A.every((d, i) => Math.abs(d / A[0] - (1 + 0.25 * Math.min(4, i))) < 0.02), 'Deep Water: +25% each time, up to double', A.join(' ')); ok(g.deep === 4, 'Deep Water: stops counting at four', String(g.deep)); }
{ const F = fight('golem'), g = F.living('enemy')[0]; g.hp = g.hpMax = 1e6; go(F, 'deepWater', { skill: 0, stop: done('deepWater') }); console.log('      (a bot that misses: grade gives deep ' + (g.deep || 0) + ')'); }
{ const F = fight('golem'); go(F, 'sapling', { stop: done('sapling') }); ok(F.living('hero').every(h => h.fx && h.fx.regen), 'Sapling: Regen for everyone', F.living('hero').map(h => h.kind + ' ' + (h.fx.regen || {}).n).join(', ')); }
{ const F = fight('golem'), g = F.living('enemy')[0]; g.hp = g.hpMax = 1e6; go(F, 'oilFire', { stop: done('oilFire') }); ok(g.fx.burn && g.fx.burn.k === 3, 'Oil and Fire: three stacks', JSON.stringify(g.fx.burn && { n: g.fx.burn.n, k: g.fx.burn.k })); }
{ const F = fight('golem'), g = F.living('enemy')[0]; g.hp = g.hpMax = 1e6; go(F, 'sideDoor', { stop: done('sideDoor') }); ok(g.fx.confused, 'Side Door: Confused'); }
{ const id = Object.keys(FIGHTS).find(k => FIGHTS[k].enemies && FIGHTS[k].enemies.length === 1 && (KITS[FIGHTS[k].enemies[0].kind] || {}).boss), F = fight(id), g = F.living('enemy')[0]; g.hp = g.hpMax = 1e6; const n0 = g.next, ev = go(F, 'sideDoor', { stop: done('sideDoor') }); ok(!(g.fx || {}).confused, 'Side Door: a boss (' + g.kind + ') is not Confused'); ok(ev.some(e => e.type === 'land' && e.act.id === 'sideDoor' && (e.push || e.tempo)), 'Side Door: it loses time instead', JSON.stringify(ev.filter(e => e.type === 'land' && e.act.id === 'sideDoor').map(e => [e.blow.grade, e.push, e.tempo && e.tempo.kind]).pop())); }
for (const f of [2, 5, 8]) { const F = fight('golem'), g = F.living('enemy')[0]; g.hp = g.hpMax = 1e6; const ev = go(F, 'allIveGot', { focus: f, stop: done('allIveGot') }), L = lands(ev, 'allIveGot'); ok(L.length === f && F.units[0].focus <= 1, "All I've Got: " + f + ' Focus, ' + L.length + ' arrows, ' + sum(L) + ' in all', 'left: ' + F.units[0].focus); }
{ const F = fight('golem'); F.units[0].focus = 5; const m = MOVES.allIveGot, g = F.living('enemy')[0], a = autoDamage(F, F.units[0], m, g); ok(a.blows === 5 && m.blows.length === 8, "All I've Got: auto-battle counts five arrows at 5 Focus", String(a.blows)); }
{ const F = fight('tuskers'); for (const g of F.living('enemy')) g.hp = g.hpMax = 1e6; const L = lands(go(F, 'prismShot', { stop: done('prismShot') }), 'prismShot'); ok(L.length === 4 && L.every(e => e.splash && e.splash.length === F.living('enemy').length - 1), 'Prism Shot: four elements, everyone', L.map(e => e.blow.def.el).join(' ')); }
for (const [k, skill] of [['clean', 1], ['late', 0]]) { const F = fight('golem'), g = F.living('enemy')[0]; g.hp = g.hpMax = 1e6; const ev = go(F, 'whatGoesUp', { skill, stop: (F, ev) => ev.some(e => e.type === 'upLand') }), s = ev.find(e => e.type === 'upSet'), l = ev.find(e => e.type === 'upLand'), i = ev.indexOf(l), nx = ev.slice(0, i).filter(e => e.type === 'turn' && e.unit === g && e.at > s.at).length; ok(s && l && l.unit === g && !g.upThere && !nx, 'What Goes Up (' + k + '): lands as its next turn starts', l && l.hits.map(h => h.dmg).join(' + ')); }
{ const F = fight('tuskers'), [g, o] = F.living('enemy'); o.hp = o.hpMax = 1e6; const ev = go(F, 'whatGoesUp', { target: g, wait: F => { if (!g.down && g.upThere) { g.hp = 0; g.down = true; } }, stop: (F, ev) => ev.some(e => e.type === 'upLand') }), l = ev.find(e => e.type === 'upLand'); ok(l && l.unit !== g, 'What Goes Up: whoever it was for is gone, so somebody else gets it', l && l.unit.kind); }
{ const F = fight('golem'), g = F.living('enemy')[0]; g.hp = 5; go(F, 'whatGoesUp'); ok(F.over === 'won', 'What Goes Up: it can end the fight', String(F.over)); }
{ const F = fight('golem'), g = F.living('enemy')[0], a = F.units[0], d = k => { g.st = Object.assign({}, g.st, { str: a.st.str * k, mag: 1 }); return fightDamage(a, g, MOVES.ownShadow.blows[1], MOVES.ownShadow, 1, F.K); }; const L = [0.5, 1, 1.5, 2, 4].map(d); ok(Math.abs(L[2] / L[1] - 1.5) < 0.02 && Math.abs(L[4] / L[1] - 2) < 0.02 && L[0] === L[1], "Own Shadow: goes by the enemy's Strength, from hers up to double", L.join(' ')); }
// the teachers: studied, with Tess there, a whole fight. Does she get to see it?
for (const k of ['diver', 'swordplanter', 'oilman', 'nightclerk', 'tickman', 'iris', 'lastarcher', 'shades']) {
  let seen = 0, turns = []; for (let s = 1; s <= TIMES; s++) { const F = makeFight(Object.assign({}, FIGHTS.golem, { heroes: [{ kind: 'archer', x: 222, y: FIGHT_Y - 20 }, { kind: 'hero', x: 264, y: FIGHT_Y + 14 }], enemies: [{ kind: k, x: 440, y: FIGHT_Y }] }), { seed: s * 7, windows: 'normal' }), g = F.living('enemy')[0]; if (!g) { console.log(k, 'no such'); break; } g.studied = true; g.hp = g.hpMax *= 8; const B = botMake(F, { seed: s, skill: 1 }); let n = 0;
    while (!F.over && F.t < 240 && !(F.lore || {})[k]) { for (const h of F.living('hero')) h.hp = h.hpMax; if (g.hp < g.hpMax * 0.5) g.hp = Math.round(g.hpMax * 0.7); botStep(B); F.step(); for (const e of F.events) if (e.type === 'turn' && e.unit === g) n++; if (F.act && F.act.actor === g && F.act !== g._a) { g._a = F.act; (g._m = g._m || []).push(F.act.id); } F.events.length = 0; } if (process.argv[3]) console.log('      ', k, s, F.over || '', F.t.toFixed(0) + ' s', (g._m || []).join(' ')); if ((F.lore || {})[k] === LORE[k].move) { seen++; turns.push(n); } }
  ok(seen === TIMES, KITS[k].name + ' shows her ' + MOVES[LORE[k].from].name + ' → ' + MOVES[LORE[k].move].name, 'in ' + seen + ' of ' + TIMES + ' fights, by its turn ' + turns.join(' '));
}
console.log(bad ? bad + ' WRONG' : 'all right');
`, ctx);
