// What Lord Haru gives, checked without drawing (plan 74, section 8): Petal by Petal, Good Posture, Long Afternoon and the Gate Sword.   node tools/harugiftcheck.js
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area2bal.js'), 'utf8'), line = src.split('\n').find(l => l.startsWith('for (const f of ['));
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx); eval(line.slice(line.indexOf('for (')));
vm.runInContext('var BOONS = {};', ctx);
// (the engine asks js/boons-any.js as an enemy's turn starts: only that part of it, the rest needs the whole game)
{ const S = fs.readFileSync(path.join(root, 'js', 'boons-any.js'), 'utf8').replace(/\r/g, ''), i = S.indexOf('function anyFoeTurn'); vm.runInContext(S.slice(i, S.indexOf('\n}\n', i) + 3), ctx); }
vm.runInContext(fs.readFileSync(path.join(root, 'js', 'haru-gifts.js'), 'utf8'), ctx, { filename: 'haru-gifts.js' });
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
// play with the presses of a careful player until an enemy move has been countered; what everybody was dealt on the way
const mkd = (mods, sw) => { const F = mk(mods); if (sw) { const h = F.units[0]; h.mods = Object.assign({}, F.mods, h.mods, sw); } return F; };
const play = (F, stop, act) => { for (let i = 0; i < 60; i++) { if (!menu(F, true)) return false; if (stop()) return true; act ? act(F.turn) : F.choose({ cmd: 'attack', target: foe(F).id }); end(F); } return false; };
const landed = () => seen.filter(e => e.type === 'land' && e.counter > 0);
{ // Petal by Petal
  const F = mkd({ petalByPetal: 0.12 }), e = foe(F); seen.length = 0; play(F, () => seen.some(q => q.type === 'sig' && q.id === 'hgOff'));
  const L = seen.filter(q => q.id === 'hgLeaf'), O = seen.find(q => q.id === 'hgOff'), c = landed()[0]; ok(L.length && O && c, 'clean blocks leave petals and a counter sets them off: ' + L.length + ' left, ' + (O && O.n) + ' went off');
  if (O && c) ok(Math.abs(O.dmg / (c.counter * 0.12 * O.n) - 1) < 0.01, 'each deals 12% of the counter: ' + O.dmg + ' for ' + O.n + ' on a counter of ' + c.counter);
  const G = mkd({ petalByPetal: 0.12 }); foe(G).hgN = 9; seen.length = 0; play(G, () => seen.some(q => q.id === 'hgOff')); ok(Math.max(...seen.filter(q => q.id === 'hgLeaf').map(q => q.n)) <= 10 && seen.find(q => q.id === 'hgOff').n === 10, 'never more than 10');
  const P = mkd({ petalByPetal: 0.12 }); for (let i = 0; i < 8; i++) { menu(P, false); P.choose({ cmd: 'attack', target: foe(P).id }); run(P, () => !P.act, false); } ok(!foe(P).hgN, 'no press, no petal');
}
const factor = (F, u, set) => { const w = F.hgWho; F.hgWho = new Set(); const a = upTeam(F, u); set(); const b = upTeam(F, u); F.hgWho = w; return b / a; };
{ // Good Posture
  const F = mkd({ goodPosture: 1 }), h = F.units[0]; turnOf(F, h, true); F.choose({ cmd: 'brace' }); ok(h.hgSat, 'a Brace sets it'); ok(Math.abs(factor(F, h, () => { h.hgSat = false; }) - 0.5) < 1e-9, 'it doubles the counter'); h.hgSat = true; F.hgWho = null; const a = upTeam(F, h); h.hgSat = false; ok(a === upTeam(F, h), 'and nothing else of theirs'); h.hgSat = true; end(F);
  for (const u of F.units) if (u.side === 'hero') u.hgSat = true; seen.length = 0; play(F, () => landed().length); const w = F.units.filter(u => u.side === 'hero' && !u.hgSat); ok(landed().length && w.length >= 1, 'only whoever countered has used it: ' + w.map(u => u.kind) + ' of 3');
}
{ // Long Afternoon
  const F = mkd({ longAfternoon: 0.05 }), h = F.units[0], got = []; for (const n of [1, 4, 5, 6, 12, 30]) { h.turnN = n; got.push(Math.round((upTeam(F, h) - 1) * 100)); } ok(got.join(' ') === '0 0 5 10 40 40', 'Long Afternoon on turns 1 4 5 6 12 30: ' + got.join(' ') + '%');
}
{ // the Gate Sword
  const F = mkd({}, { gateMul: 0.4, gatePetal: 0.3 }), h = F.units[0], d = F.units[1]; ok(Math.abs(factor(F, h, () => { h.mods.gateMul = 0; }) - 1 / 1.4) < 1e-9, 'his counters are 40% harder'); h.mods.gateMul = 0.4; ok(factor(F, d, () => { h.mods.gateMul = 9; }) === 1, "nobody else's are"); h.mods.gateMul = 0.4;
  seen.length = 0; play(F, () => seen.some(q => q.id === 'hgCut')); const S = seen.findIndex(q => q.id === 'hgStay'), C = seen.findIndex(q => q.id === 'hgCut'), c = landed().filter(q => seen.indexOf(q) <= S).pop(); ok(S >= 0 && C > S && c, 'petals stay, then cut on its next turn'); if (c && C > 0) console.log('         counter ' + c.counter + ', cut ' + seen[C].dmg + ' (' + Math.round(seen[C].dmg / c.counter * 100) + '%)');
  const G = mkd({}, { gateMul: 0.4, gatePetal: 0.3 }), e = foe(G); menu(G, true); e.hp = 5; e.hgCut = { by: 0, dmg: 50 }; for (let i = 0; i < 9 && !G.over; i++) { menu(G, true); if (G.over) break; G.choose({ cmd: 'brace' }); run(G, () => !G.act || G.over); } run(G, () => G.over); ok(G.over === 'won', 'and they can finish it: ' + G.over);
}
{ // whole fights with all of it, played by the auto-battle, beside the same fights without
  for (const [name, mods] of [['with none of it', {}], ['petals', { petalByPetal: 0.12 }], ['posture', { goodPosture: 1 }], ['afternoon', { longAfternoon: 0.05 }], ['riposte, to compare', { counterMul: 1.75 }], ['the sword', { gateMul: 0.4, gatePetal: 0.3 }], ['all', { petalByPetal: 0.12, goodPosture: 1, longAfternoon: 0.05, gateMul: 0.4, gatePetal: 0.3 }]]) {
    let stuck = 0, won = 0, turns = 0, C = {}; for (let s = 1; s <= 10; s++) { const F = makeFight(withParty({ name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'))], enemies: [{ kind: 'sixshot', x: 462, y: FIGHT_Y }] }, ['archer', 'mage'].map(at), []), { seed: s, windows: 'normal', mods }), B = botMake(F, { seed: s, skill: 0.85, auto: true });
      while (!F.over && F.t < 1500) { botStep(B); F.step(); for (const e of F.events) if (e.type === 'boon') C[e.key] = (C[e.key] || 0) + 1; F.events.length = 0; } if (!F.over) stuck++; if (F.over === 'won') won++; turns += F.stats.turns; }
    ok(!stuck, name.padEnd(20) + ' won ' + won + '/10 in ' + (turns / 10).toFixed(0) + ' turns ' + JSON.stringify(C)); }
}
console.log(bad ? 'WRONG: ' + bad : 'all right'); process.exitCode = bad ? 1 : 0;
`, ctx);
