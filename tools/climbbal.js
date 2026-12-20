// The common fights of area 3 act 1 (plan 54), full party on ordinary gear, auto-battle AI.
// node tools/climbbal.js [N=20] [part of a fight's name]   (SKILLS, TWEAK, LEVEL, GEAR as in tools/area3bal.js)
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'acts', 'area2']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
ctx.N = +process.argv[2] || 20; ctx.ONLY = process.argv[3] || ''; ctx.SKILLS = (process.env.SKILLS || '0.4,0.6,0.8').split(',').map(Number);
ctx.TWEAK = process.env.TWEAK || ''; ctx.LEVEL = process.env.LEVEL || ''; ctx.GEARED = process.env.GEAR !== '0'; ctx.KINDLE = process.env.KINDLE === '1';          // KINDLE=1: the gauge is open, as after the first loss at the nest
{ const R = fs.readFileSync(path.join(root, 'js', 'run.js'), 'utf8'), i = R.indexOf('function placeEnemies'); vm.runInContext(R.slice(i, R.indexOf('const ENCOUNTERS', i)), ctx);
  const j = R.indexOf('const ENCOUNTERS'); if (process.env.COMMONS) { vm.runInContext(R.slice(j, R.indexOf('const NODE', j)).replace('const ', 'var '), ctx); vm.runInContext(fs.readFileSync(path.join(root, 'js', 'foes', 'acts-foes.js'), 'utf8'), ctx); } }
ctx.COMMONS = !!process.env.COMMONS;
ctx.SCALE = process.env.SCALE ? { hp: +process.env.SCALE.split(',')[0], str: +process.env.SCALE.split(',')[1] } : null;          // (SCALE=4,2.5: health and strength for every fight)
{ const G = fs.readFileSync(path.join(root, 'js', 'area3.js'), 'utf8'); vm.runInContext(G, ctx); }
vm.runInContext(`
if (TWEAK) eval(TWEAK);
const at = (kind, LV) => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp;
  for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; }
  return { kind, hp, hpMax: hp, stats: st }; };
const a2act = n => n.startsWith(ACTS[4].name) ? 1 : n.startsWith(ACTS[5].name) ? 2 : 3;

// duel 3 as the game sets it up (def.area 3), alone and with two on the stage beside him
// ordinary gear for the act, worn by everyone: a rare blade, mail and charm's worth (GEAR=0 for bare stats)
const WORN = GEARED ? { hp: 140, str: 14, mag: 8, def: 14, res: 10, crit: 5 } : {}, dress = o => { for (const k in WORN) if (k === 'hp') { o.hp += WORN.hp; o.hpMax += WORN.hp; } else o.stats[k] = (o.stats[k] || 0) + WORN[k]; return o; };
const LV = +(LEVEL || lvPar(1, 3)), ON = ['mage', 'duelist'], BENCH = ['archer', 'healer'];
// each fight as the act sets it up: its own scale, or the act's
const A = ACTS[7], rows = A.enc.early.map(e => ['early', e]).concat(A.enc.late.map(e => ['late', e]), A.enc.elite.map(e => ['elite', e])).filter(r => !ONLY || r[1].name.includes(ONLY));
for (const [w, e] of rows) {
  const sc = SCALE || e.scale || A.foeScale, def0 = { name: e.name, heroes: [Object.assign({ kind: 'hero', x: 232, y: FIGHT_Y }, dress(at('hero', LV)))], enemies: placeEnemies(e.kinds) };
  for (const q of def0.enemies) { const K = KITS[q.kind]; q.hpMax = Math.round(K.hp * sc.hp); q.stats = Object.assign({}, STATS0, K.stats); q.stats.str = Math.round(q.stats.str * sc.str);          // (its strength only, as Run.fight does)
   }
  const def = withParty(def0, ON.map(k => dress(at(k, LV))), BENCH.map(k => dress(at(k, LV)))); def.act = 1; def.area = 3;
  if (process.env.HITS) {          // HITS=1: what each move takes off each fighter when nothing is pressed, as a share of their health
    for (const k of [...new Set(e.kinds)]) for (const id of Object.keys(MOVES).filter(i => MOVES[i].who === k)) {
      const F = makeFight(def, { seed: 3, windows: 'normal' }), H = F.units.filter(u => u.side === 'hero'), o = F.units.find(u => u.kind === k), h0 = H.map(u => u.hp); if (k === 'cinderpicker') o.pan = 2; else o.lit = 3; if (k === 'beadcounter') o.beads = 10; if (k === 'glutton') o.fed = 6;
      for (const u of H) { u.hp = u.hpMax = 1e5; } fightStart(F, o, id, H[0]); let n = 0; while (F.act && F.act.id === id && n++ < 900) F.step();
      console.log('   ' + id.padEnd(10) + H.map((u, i) => u.kind + ' ' + (1e5 - u.hp) + ' of ' + h0[i] + ' (' + Math.round((1e5 - u.hp) / h0[i] * 100) + '%)').join('  '));
    }
  }
  let line = (w + ' ' + e.name).padEnd(38);
  for (const SKILL of SKILLS) {
    let won = 0, hp = 0, T = 0, eat = 0, got = 0, downs = 0;
    for (let s = 1; s <= N; s++) {
      const F = makeFight(def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill: SKILL, auto: true });
      while (!F.over && F.t < 1500) { botStep(B); F.step(); for (const v of F.events) { const T = v.type; if (T === 'emfTake') { if (v.how === 'foe') eat++; else got++; } } F.events.length = 0; }
      const h = F.units.filter(u => u.side === 'hero'); if (F.over === 'won') won++; hp += h.reduce((a, u) => a + Math.max(0, u.hp), 0) / h.reduce((a, u) => a + u.hpMax, 0); downs += h.filter(u => u.down).length; T += F.t;
    }
    line += ' | ' + Math.round(SKILL * 100) + '%: ' + String(Math.round(100 * won / N)).padStart(3) + '% won, ' + String(Math.round(100 * hp / N)).padStart(2) + '% hp, ' + (downs / N).toFixed(1) + ' down, ' + Math.round(T / N) + ' s, embers ' + (got / N).toFixed(1) + ' caught ' + (eat / N).toFixed(1) + ' lost';
  }
  console.log(line);
}
`, ctx);
