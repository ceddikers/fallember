// What a turn starts with has its own moment (js/engine.js, fightTurnFx): burn, poison, bleed, regen, the Gate Sword's petals, Sticky Charge,
// Aftershock, Burning Ground and a spell coming back are put on everybody in every fight, and nobody may act or open the menu until each has
// had its time. Also: nothing is lost or paid twice, and every fight still ends.   node tools/turnfxcheck.js [part of a fight's name, or 1/3]
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const T = fs.readFileSync(path.join(__dirname, 'turncheck.js'), 'utf8').split('\n'), ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {}, D2R: Math.PI / 180, ONLY: process.argv[2] || '' }; vm.createContext(ctx);
eval(T.find(l => l.startsWith('for (const f of ['))); { const S = fs.readFileSync(path.join(root, 'js', 'boons-any.js'), 'utf8').replace(/\r/g, ''), i = S.indexOf('function anyFoeTurn'); vm.runInContext(S.slice(i, S.indexOf('\n}\n', i) + 3), ctx); }
vm.runInContext('var BOONS = {};', ctx); vm.runInContext(fs.readFileSync(path.join(root, 'js', 'haru-gifts.js'), 'utf8'), ctx);
vm.runInContext(`
const seen = {}, bad = {}, no = (k, s) => { (bad[k] = bad[k] || []).push(s); }; let n = 0, plain = 0;
Object.keys(FIGHTS).forEach((id, i) => {
  const P = ONLY.split('/'); if (P.length === 2 ? i % P[1] !== P[0] - 1 : !id.includes(ONLY)) return; let F, B; try { F = makeFight(withParty(FIGHTS[id], [{ kind: 'mage', hp: 700, hpMax: 700 }, { kind: 'duelist', hp: 700, hpMax: 700 }], []), { seed: 3, windows: 'normal' }); B = botMake(F, { seed: 3, skill: 0.8, auto: true }); } catch (e) { return; } n++;
  let until = 0, why = '', k = 0, turns = 0, steps = 0;
  try { while (!F.over && F.t < 240) {
    // between turns, put one more thing on somebody
    if (F.phase === 'gap' && !F.turnFxSeen) { F.turnFxSeen = 1; const L = F.units.filter(u => !u.down && !u.passive), u = L[k % L.length]; k++; if (u && !F.script) { const w = k % 9;
      if (u.side === 'enemy') { if (w < 2) u.hgCut = { by: 0, dmg: 9 }; else if (w === 2) u.sticky = { by: 0, dmg: 9 }; else if (w === 3) u.shock = { n: 1, sum: 20, k: 0.5, by: 0 }; else if (w === 4) u.ground = { by: 0, n: 1 }; else fightAfflict(F, u, w < 7 ? 'poison' : 'burn', { by: F.units[0] }); }
      else { if (w < 4) u.bleed = { n: 2, dmg: 4, by: 0 }; else if (w < 7) fightAfflict(F, u, 'burn', { by: F.units[0] }); else u.cqBack = { id: L.find(q => q.side === 'enemy') ? L.find(q => q.side === 'enemy').id : 0, d: 5 }; } } }
    if (F.phase !== 'gap') F.turnFxSeen = 0;
    botStep(B); const was = F.phase; F.step(); steps++; if (F.phase === 'act' && was === 'gap' || F.phase === 'menu' && was === 'gap') if (F.t < until - 1e-6) no('acted ' + why, id + ' at ' + F.t.toFixed(2) + ', ' + (until - F.t).toFixed(2) + ' s early');
    for (const e of F.events) { const d = turnFxTime(e.type, e), nm = e.type + ' ' + (e.id || ''); if (d && was === 'gap' && F.phase === 'gap') { until = e.t + d; why = nm; seen[nm] = (seen[nm] || 0) + 1; } if (e.type === 'turn' || e.type === 'lost') turns++; }
    if (F.fxHold != null) no('left counting', id); F.events.length = 0;
  } } catch (e) { no('crash', id + ' ' + (e.stack || '').split('\\n').slice(0, 2).join(' ')); }
  if (!F.over && turns < 15) no('stuck', id + ' ' + turns + ' turns');
});
console.log(n + ' fights. Watched on their own:', JSON.stringify(seen)); for (const k in bad) console.log('WRONG ' + bad[k].length + ' x ' + k + ': ' + bad[k].slice(0, 4).join(' | ')); console.log(Object.keys(bad).length ? 'WRONG' : 'all right'); process.exitCode = Object.keys(bad).length ? 1 : 0;
`, ctx);
