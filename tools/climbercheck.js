// The Climber's rules, played out (plan 72, section 2): node tools/climbercheck.js [fights=40]   (LV=23 the party's level; SKILLS=0.6,0.8,0.95; TWEAK="KITS.climber.hp=30000"; ONE=clStrap only that move; OFF=1 from when the pack is off; HAS=hotSoles,nightLight with those cards; MORE=1 the moves and the cards; PARTY=Ash or three)
// Focus is never spent that they haven't got and never passes 8; a clean block gives none; two attacks a turn go into the pack for half and one with every press clean goes round;
// at three steps they're stuck and lose exactly one turn; hits land in the plan's rhythms, never two too close; nobody stays sunk after running at them; and no fight gets stuck.
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area2bal.js'), 'utf8'), line = src.split('\n').find(l => l.startsWith('for (const f of ['));
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx);
eval(line.slice(line.indexOf('for (')));          // (the same scripts area2bal.js loads)
ctx.N = +process.argv[2] || 40; ctx.LV = +(process.env.LV || 23); ctx.TWEAK = process.env.TWEAK || ''; ctx.SKILLS = (process.env.SKILLS || '0.6,0.8,0.95').split(',').map(Number); ctx.ONE = process.env.ONE || ''; ctx.OFF = process.env.OFF || ''; ctx.HAS = process.env.HAS || '';
vm.runInContext(`
if (TWEAK) eval(TWEAK);
const WORN = process.env.GEAR === '0' ? {} : { hp: 250, str: 24, mag: 17, def: 24, res: 19, crit: 6 };
const at = kind => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp; for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; } for (const k in WORN) { if (k === 'hp') hp += WORN.hp; else st[k] = (st[k] || 0) + WORN[k]; } for (const k in st) st[k] = Math.round(st[k]); return { kind, hp: Math.round(hp), hpMax: Math.round(hp), stats: st }; };
const bad = {}, no = (k, s) => { const B = bad[k] = bad[k] || { n: 0, ex: [] }; B.n++; if (B.ex.length < 3) B.ex.push(s); };
for (const [label, comp, bench] of [['Ash alone', [], []], ['three + bench', ['mage', 'duelist'], ['archer', 'healer']]]) { if (process.env.PARTY && !label.startsWith(process.env.PARTY)) continue; for (const skill of SKILLS) {
  const T = { won: 0, stuck: 0, t: 0, turns: 0, moves: {}, left: 0, foe: 0, foc: 0, pack: 0, round: 0, open: 0, mired: 0, hs: 0, min: 99, offT: 0, offN: 0, picks: {}, topple: 0, knock: 0, drop: 0, rise: 0, held: 0 };
  for (let s = 1; s <= N; s++) {
    const def = { name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'))], enemies: [{ kind: 'climber', x: 462, y: FIGHT_Y }, { kind: 'clpack', x: 462, y: FIGHT_Y }] }; if (ONE) { def.clTry = ONE; def.clF = 8; } if (OFF) { def.clOff = true; def.clHp = 0.33; } if (HAS) def.clHas = HAS.split(',');
    const F = makeFight(comp.length ? withParty(def, comp.map(at), bench.map(at)) : def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill, auto: true }), u = F.units.find(q => q.kind === 'climber');
    let foc = u.clF, blk = 0, stuckT = 0, lost = 0, next = null, tOff = 0, heroes = 0, mine = 0;
    while (!F.over && F.t < 1800) {
      if (ONE && u.clF < 4) u.clF = 8; botStep(B); F.step();
      for (const e of F.events) {
        if (e.type === 'act' && e.act.actor === u) {
          const a = e.act, L = a.blows; T.moves[a.id] = (T.moves[a.id] || 0) + 1; T.turns++; blk = 0; T.foc += u.clF;
          if (u.clF < 0 || u.clF > CL_FMAX) no('Focus stays between 0 and 8', s + ' ' + u.clF); if (u.clStuck && !a.move.clFree) no('stuck, they do nothing', a.id); if (!a.move.clFree && u.clB !== clBlocksOf(u)) no('the right number of blocks every turn', s + ' ' + a.id + ' ' + u.clB);
          L.forEach((b, i) => { if (i) { const g = b.L - L[i - 1].L; T.min = Math.min(T.min, g); if (g < 0.45 - 1e-3) no('two never land too close', a.id + ' ' + g.toFixed(2)); } if (b.open < a.t0 - 1e-6 || b.open > b.L) no('it can be blocked', a.id); if (!b.tgt || b.tgt.down) no('it is for somebody standing', a.id); });
          for (let i = 1; i < (a.move.lead || []).length; i++) if (a.move.lead[i][0] < a.move.lead[i - 1][0] - 1e-9) no('poses in order', a.id);
        }
        if (e.type === 'clFocus' && e.d < 0 && e.n < 0) no('never more than they have', s);
        if (e.type === 'land' && e.act.actor === u && e.blow.tgt && e.blow.struckU !== e.blow.tgt) no('it hits the one it was for', e.act.id);
        if (e.type === 'clBlocked') { T.pack++; if (u.clOff) no('no blocks with the pack off', s); if (++blk > 3 || blk > CL_BLOCKS && !clHas(u, 'thickSocks')) no('never more than two blocks', s); }
        if (e.type === 'actEnd' && e.act.actor.side === 'hero' && e.act.clSaw && !e.act.clPack && e.act.blows.some(b => b.dmg > 0)) T.round++;
        if (e.type === 'actEnd' && e.act.actor.side === 'hero' && !e.act.clSaw && !u.down) T.open++;
        if (e.type === 'clStuck') { T.mired++; stuckT = 1; lost = 0; } if (e.type === 'lost' && e.unit === u && stuckT) lost++; if (e.type === 'clOut' && e.unit === u) { if (stuckT && lost !== 1 && !u.dazes) no('stuck costs exactly one turn', s + ' ' + lost); stuckT = 0; }
        if (e.type === 'clSunk' && e.unit.side === 'hero') T.hs++;
        if (e.type === 'clCard' && e.id === 'earlyStart') u.chkEarly = 1; if (e.type === 'clCard') T.picks[e.id] = (T.picks[e.id] || 0) + 1; if (e.type === 'clToppled') T.topple++; if (e.type === 'clKnocked') T.knock++; if (e.type === 'clDropped') T.drop++; if (e.type === 'clFelled') T.rise++; if (e.type === 'clPackOff') { tOff = F.t; T.offN++; }
        if (e.type === 'clSunk' && e.unit === u && u.clOff) no('they do not sink with the pack off', s); if (e.type === 'clCard' && u.clC.length > 3) no('three cards at most', s);
        if (e.type === 'act' && u.clOff && !e.act.move.clFree && e.act.actor === u) { if (mine++ && !u.chkEarly) no('one thing after each turn of the party', s + ' ' + e.act.id); } if (e.type === 'actEnd' && e.act.actor.side === 'hero' && !e.act.free) { mine = 0; u.chkEarly = u.clEarly > 0 ? 1 : 0; heroes++; if (u.clOff && !u.down && !F.over) { const f = F.forecast(2); next = f[0]; } } else if (next && (next.down || !F.units.includes(next))) next = null; else if (e.type === 'act' && next) { if (e.act.actor !== next && !e.act.move.clFree) no('the turn strip is right', s + ' ' + e.act.actor.kind + ' for ' + next.kind); next = null; } else if (e.type === 'lost') next = null;
        if (e.type === 'turn' && e.unit.side === 'hero' && next && next !== e.unit) { no('the turn strip is right', s + ' ' + e.unit.kind + ' for ' + next.kind); next = null; }
      }
      F.events.length = 0;
    }
    if (tOff) T.offT += F.t - tOff; if (F.over && F.units.some(q => q.kind === 'clpack' && !q.down) && F.over === 'won') no('the pack goes when they do', s);
    if (!F.over) T.stuck++; if (F.over === 'won') { T.won++; const H = F.units.filter(q => q.side === 'hero'); T.left += H.reduce((n, h) => n + Math.max(0, h.hp), 0) / H.reduce((n, h) => n + h.hpMax, 0); } else T.foe += u.hp / u.hpMax; T.t += F.t;
  }
  if (T.stuck) no('no fight gets stuck', label + ' ' + T.stuck); const p = v => (v / N).toFixed(1);
  console.log(label.padEnd(14), Math.round(skill * 100) + '%', 'won', T.won + '/' + N, Math.round(T.t / N) + ' s', 'health left', Math.round(100 * T.left / Math.max(1, T.won)) + '%', 'theirs left', Math.round(100 * T.foe / Math.max(1, N - T.won)) + '%', '| their turns', p(T.turns), 'Focus', (T.foc / T.turns).toFixed(1), '| into the pack', p(T.pack), 'round it', p(T.round), 'no block', p(T.open), '| stuck', p(T.mired), 'party sunk', p(T.hs), 'closest', T.min.toFixed(2));
  if (process.env.MORE) console.log('    pack off in', T.offN, 'fights, for', Math.round(T.offT / Math.max(1, T.offN)) + ' s', '| cards', Object.entries(T.picks).map(e => e[0] + ' ' + e[1]).join(', ') || 'none', '| knocked off', p(T.knock), 'pack over', p(T.topple), 'item dropped', p(T.drop), 'got up again', p(T.rise));
  if (process.env.MORE) console.log('   ', Object.entries(T.moves).map(e => e[0] + ' ' + p(e[1])).join(', '));
} }
for (const k in bad) console.log('WRONG: ' + k + ' (' + bad[k].n + ') ' + bad[k].ex.join(' | ')); console.log(Object.keys(bad).length ? 'WRONG' : 'all right'); process.exitCode = Object.keys(bad).length ? 1 : 0;
`, ctx);
