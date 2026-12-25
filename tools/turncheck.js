// Turn order check (v0.87.3): does the turn strip (F.forecast) say who acts next, every time? Plays every fight in
// FIGHTS with the auto-battle and, at each moment the strip is drawn (a hero's choice, an enemy's action, its last
// frame, the beat between turns), compares the forecast's next turn with the turn that really comes.
// Mismatches print with the events between; some are expected: someone falls mid-action, a push the preview here
// doesn't pass in (the menu does), the Rival's counters, the Stalker waking.
// node tools/turncheck.js [N=3 seeds] [only]          (only: part of a fight's name, or 1/4 for the first quarter of them: run the four at once)
// FIVE=1: all five on the stage at once (js/fivestage.js, plan 78)
const fs = require('fs'), vm = require('vm'), path = require('path'); const root = path.join(__dirname, '..');
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {}, D2R: Math.PI / 180 }; vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'acts', 'fivestage']) { try { vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx); } catch (e) { console.log('load', f, e.message); } }
ctx.N = +process.argv[2] || 3; ctx.ONLY = process.argv[3] || '';
vm.runInContext(`
const nextOf = (F, f) => { const acting = F.turn && f[0] === F.turn && (F.phase === 'menu' || (F.act && F.act.actor === F.turn)) || (f[0] && f[0].ember && F.act && F.act.ember); const q = acting ? f[1] : f[0]; return q && q.ember ? Object.getPrototypeOf(q) : q; };
const at = (kind, LV) => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp;
  for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; }
  return { kind, hp, hpMax: hp, stats: st }; };
const tally = {}, ex = {};
const SN = F => F.units.map(u => u.kind.slice(0,3)+u.id+':'+u.next.toFixed(2)+(u.haste?'h'+u.haste:'')+(u.slow?'s'+u.slow:'')+(u.down?'D':'')+(u.passive?'P':'')).join(' ');
const note = (k, s) => { tally[k] = (tally[k] || 0) + 1; (ex[k] = ex[k] || []).length < 6 && ex[k].push(s); };
const realNext = fightNextTurn; let turns = [];
fightNextTurn = function (F) { realNext(F); if (F.turn) turns.push(F.turn); };
let fights = 0;
for (const id of Object.keys(FIGHTS)) {
  if (/^\\d+\\/\\d+$/.test(ONLY) ? Object.keys(FIGHTS).indexOf(id) % ONLY.split('/')[1] !== ONLY.split('/')[0] - 1 : ONLY && !id.includes(ONLY)) continue;
  for (let s = 1; s <= N; s++) {
    let def; try { def = process.env.FIVE ? withFive(FIGHTS[id], ['mage', 'duelist', 'archer', 'healer'].map(k => at(k, 6))) : withParty(FIGHTS[id], [at('mage', 6), at('duelist', 6)], [at('archer', 6), at('healer', 6)]); } catch (e) { def = FIGHTS[id]; }
    let F, B; try { F = makeFight(def, { seed: s, windows: 'normal' }); B = botMake(F, { seed: s, skill: 0.7, auto: true }); } catch (e) { note('setup fail', id + ' ' + e.message); break; }
    fights++; turns = [];
    let pend = [];          // predictions waiting for the next turn: { who, why, tag, evs }
    let lastPhase = null, lastAct = null, preEnd = null;
    try {
    while (!F.over && F.t < 900) {
      botStep(B);
      const nT = turns.length;
      // just before a step: the strip's view
      if (F.phase === 'gap' && lastPhase !== 'gap' && F.turn) {
        const f = F.forecast(3); pend.push({ kind: 'gap: strip', who: nextOf(F, f), at: nT, t: F.now, id });
        const L = F.units.filter(u => !u.down && !u.passive).sort((a, b) => a.next - b.next || a.id - b.id); pend.push({ kind: 'gap: true order by next', who: L[0], at: nT, id, mv: '[' + SN(F) + ']', snap: 1 });
      }
      if (F.act && F.act !== lastAct && F.act.actor.side === 'hero') pend.push({ kind: 'preview at choice', who: nextOf(F, F.forecast(3)), at: nT, id, mv: F.act.move.name + ' [' + SN(F) + ']', snap: 1 });
      if (F.act && F.act !== lastAct && F.act.actor.side === 'enemy') pend.push({ kind: 'enemy action start', who: nextOf(F, F.forecast(3)), at: nT, id, mv: F.act.move.name + ' [' + SN(F) + ']', snap: 1 });
      lastAct = F.act; lastPhase = F.phase;
      const act = F.act, f2 = act ? nextOf(F, F.forecast(3)) : null, snap = act ? F.units.map(u => u.kind[0]+u.id+':'+u.next.toFixed(2)+(u.haste?'h'+u.haste:'')+(u.slow?'s'+u.slow:'')+(u.down?'D':'')).join(' ') + ' now ' + F.now.toFixed(2) : '';
      F.step();
      if (act && !F.act) pend.push({ kind: 'action end (last frame)', who: f2, at: nT, id, mv: act.move.name + ' {' + snap + ' || ' + F.units.map(u => u.kind[0]+u.id+':'+u.next.toFixed(2)+(u.down?'D':'')).join(' ') + (act.partner ? ' partner' : '') + (act.free ? ' free' : '') + '}' });
      for (const p of pend) for (const e of F.events) (p.evs = p.evs || new Set()).add(e.type + (e.tempo ? ':' + e.tempo.kind : '') + (e.type === 'lost' ? ':' + (e.why || 'broken') : ''));
      F.events.length = 0;
      if (turns.length > nT) {
        const real = turns[turns.length - 1];
        for (const p of pend) if (p.at === nT) { if (p.who !== real) note(p.kind, p.id + ' s' + s + ' ' + (p.mv || '') + ' predicted ' + (p.who && p.who.kind) + ' got ' + real.kind + (p.snap ? ' => [' + SN(F) + ']' : '') + ' evs[' + [...(p.evs || [])].filter(x => !/^(start|key|press|cue|blow|anim|land$|heal|fxTick|actEnd)/.test(x)).slice(0, 8).join(',') + ']'); else note('ok ' + p.kind, ''); }
        pend = pend.filter(p => p.at !== nT);
      }
    }
    } catch (e) { note('crash', id + ' ' + e.message.slice(0, 80)); }
  }
}
console.log('fights', fights);
for (const k of Object.keys(tally).sort()) { console.log(String(tally[k]).padStart(6), k); if (!k.startsWith('ok')) for (const s of ex[k]) console.log('         ', s); }
`, ctx);
