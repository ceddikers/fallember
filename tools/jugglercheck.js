// The Juggler's rule, played out (plan 72, section 3): node tools/jugglercheck.js [fights=40]   (LV=25 the party's level; SKILLS=0.6,0.8,0.95; TWEAK="KITS.juggler.hp=30000"; ONE=jgTop only that move)
// Every object takes exactly its own time from the hand to the fighter; two never land too close; a clean block takes one out of the air and
// nothing else in an attack does; every hit lands on the one it was thrown at; empty air dazes them; nobody is thrown at while they are up in the pattern; and no fight gets stuck.
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area2bal.js'), 'utf8'), line = src.split('\n').find(l => l.startsWith('for (const f of ['));
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx);
eval(line.slice(line.indexOf('for (')));          // (the same scripts area2bal.js loads)
ctx.N = +process.argv[2] || 40; ctx.LV = +(process.env.LV || 25); ctx.TWEAK = process.env.TWEAK || ''; ctx.SKILLS = (process.env.SKILLS || '0.6,0.8,0.95').split(',').map(Number); ctx.ONE = process.env.ONE || '';
vm.runInContext(`
if (TWEAK) eval(TWEAK);
const WORN = process.env.GEAR === '0' ? {} : { hp: 260, str: 26, mag: 18, def: 26, res: 20, crit: 6 };
const at = kind => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp; for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; } for (const k in WORN) if (k === 'hp') hp += WORN.hp; else st[k] = (st[k] || 0) + WORN[k]; return { kind, hp, hpMax: hp, stats: st }; };
const bad = {}, no = (k, s) => { const B = bad[k] = bad[k] || { n: 0, ex: [] }; B.n++; if (B.ex.length < 3) B.ex.push(s); };
for (const [label, comp, bench] of [['Ash alone', [], []], ['three + bench', ['mage', 'duelist'], ['archer', 'healer']]]) { if (process.env.PARTY && !label.startsWith(process.env.PARTY)) continue; for (const skill of SKILLS) {
  const T = { won: 0, stuck: 0, t: 0, turns: 0, caught: 0, drop: 0, gather: 0, hits: 0, up: [0, 0, 0, 0], moves: {}, left: 0, foe: 0, min: 99, kind: {}, ral: {}, kept: 0, smash: 0 };
  for (let s = 1; s <= N; s++) {
    const def = { name: 'x', heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'))], enemies: [{ kind: 'juggler', x: 462, y: FIGHT_Y }] };
    if (ONE) def.jgTry = ONE;
    const F = makeFight(comp.length ? withParty(def, comp.map(at), bench.map(at)) : def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill, auto: true }), u = F.units.find(q => q.kind === 'juggler');
    let was = null;
    while (!F.over && F.t < 1800) {
      botStep(B); F.step();
      for (const e of F.events) {
        if (e.type === 'act' && e.act.actor === u) {
          const a = e.act, n = jgThings(u).length; T.moves[a.id] = (T.moves[a.id] || 0) + 1; T.turns++; T.up[n >= 5 ? 3 : n >= 3 ? 2 : n ? 1 : 0]++; if (n > JG_MAX) no('never more than the most', s + ' ' + n); if (a.id === 'jgGather') T.gather++;
          a.blows.forEach((b, i) => {
            if (i) { const g = b.L - a.blows[i - 1].L, need = b.def.crash && a.blows[i - 1].def.crash ? 0 : b.def.jg2 || a.blows[i - 1].tgt === b.tgt ? JG_NEAR : JG_GAP; T.min = Math.min(T.min, g); if (g < need - 1e-3) no('two never land too close', a.id + ' ' + g.toFixed(2) + ' ' + a.blows[i - 1].def.jg + ' ' + b.def.jg); }
            if (b.jgO && JG_THING[b.def.jg]) { const K = JG_THING[b.def.jg], f = b.L - b.jgR; if (b.def.jg === 'brolly' ? f < K.fly - 1e-6 || f > K.fly + K.hang + 1e-6 : Math.abs(f - (b.jgHalf ? K.fly2 : K.fly)) > 1e-6) no('each kind keeps its own time', b.def.jg + ' ' + f); if (b.jgR < a.t0 - 1e-6) no('nothing leaves before the move starts', a.id + ' ' + (b.jgR - a.t0)); if (!b.jgO.out) no('marked as thrown', a.id); }
            if (b.tgt && b.tgt.jgUp && b.def.jg !== 'hero') no('nobody up there is thrown at', a.id);
            if (b.open < a.t0 - 1e-6 || b.open > b.L) no('it can be blocked', a.id);
          });
          for (let i = 1; i < (a.move.lead || []).length; i++) if (a.move.lead[i][0] < a.move.lead[i - 1][0]) no('poses in order', a.id);
          was = n;
        }
        if (e.type === 'jgLand') { const q = T.kind[e.o.k] = T.kind[e.o.k] || [0, 0]; q[e.how === 'caught' ? 0 : 1]++; if (e.how === 'caught') { T.caught++; if (u.jgAir.includes(e.o)) no('caught, it is out of the air', s); } }
        if (e.type === 'land' && e.act.actor === u && e.dmg > 0) T.hits += e.dmg;
        if (e.type === 'land' && e.act.actor === u && e.blow.tgt && e.blow.struckU !== e.blow.tgt) no('it hits the one it was thrown at', e.act.id + ' ' + e.blow.tgt.kind + ' ' + (e.blow.struckU && e.blow.struckU.kind));
        if (e.type === 'jgRal') { T.ral[e.how] = (T.ral[e.how] || 0) + 1; if (e.how === 'won' && u.jgAir.includes(e.o)) no('sent back for good, the ball is out of the air', s); if (e.how !== 'back' && e.how !== 'won' && F.act && F.act.blows.length > e.i + 1) no('it stops when one gets through', s); }
        if (e.type === 'jgKept') { T.kept++; if (!(e.unit.jgHeld || []).includes(e.o)) no('the plate is theirs', s); } if (e.type === 'jgSmash') T.smash++;
        if (e.type === 'jgDrop' || e.type === 'jgFall') T.drop++;
        if (e.type === 'actEnd' && !u.down) { for (const o of u.jgAir) if (o.out) no('all back up at the end', e.act.id); }
      }
      F.events.length = 0; if (F.phase === 'gap' && !u.down && !u.broken && !jgThings(u).length && !F.over) no('empty air dazes them', s + ' t' + F.t.toFixed(1));
      for (const h of F.units) if (h.jgUp && !u.jgAir.some(o => o.who === h.id) && !u.down && !h.down) no('up there means in the row', s);
    }
    if (!F.over) T.stuck++; if (F.over === 'won') { T.won++; const H = F.units.filter(q => q.side === 'hero'); T.left += H.reduce((n, h) => n + Math.max(0, h.hp), 0) / H.reduce((n, h) => n + h.hpMax, 0); } else T.foe += u.hp / u.hpMax; T.t += F.t;
  }
  if (T.stuck) no('stuck', label);
  const p = v => (v / N).toFixed(1);
  console.log(label.padEnd(14), Math.round(skill * 100) + '%', 'won', T.won + '/' + N, Math.round(T.t / N) + ' s', 'health left', Math.round(100 * T.left / Math.max(1, T.won)) + '%', 'boss left', Math.round(100 * T.foe / Math.max(1, N - T.won)) + '%', 'turns', p(T.turns), 'caught', p(T.caught), 'dazed', p(T.drop), 'air 0/1-2/3-4/5+', T.up.map(x => Math.round(100 * x / T.turns)).join('/'), 'closest', T.min.toFixed(2));
  if (process.env.MORE) console.log('   ', Object.entries(T.moves).map(e => e[0] + ' ' + p(e[1])).join(', '), '|', Object.entries(T.kind).map(e => e[0] + ' ' + Math.round(100 * e[1][0] / (e[1][0] + e[1][1])) + '%').join(' '), '| ball sent', JSON.stringify(T.ral), 'plates kept', T.kept, 'smashed', T.smash);
} }
for (const k in bad) console.log('WRONG: ' + k + ' (' + bad[k].n + ') ' + bad[k].ex.join(' | ')); console.log(Object.keys(bad).length ? 'WRONG' : 'all right'); process.exitCode = Object.keys(bad).length ? 1 : 0;
`, ctx);
