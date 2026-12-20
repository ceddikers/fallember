// The rival's duel 3 (plan 54): alone and together at the act's usual level, auto-battle AI, the same set-up as tools/area2bal.js.
// node tools/area3bal.js [N=60] [alone|together]   (SKILLS=0.4,0.6 ; TWEAK="RV3.hp=18000" ; LEVEL=15; GEAR=0 for no gear)
// Aim (plan 54): alone about 1 in 6 at 40%, half at 60%, 4 in 5 at 80%; about half of the losses at 40% by running out of bridge.
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'acts', 'area2']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
ctx.N = +process.argv[2] || 20; ctx.ONLY = process.argv[3] || ''; ctx.SKILLS = (process.env.SKILLS || '0.4,0.6,0.8').split(',').map(Number);
ctx.TWEAK = process.env.TWEAK || ''; ctx.LEVEL = process.env.LEVEL || ''; ctx.GEARED = process.env.GEAR !== '0'; ctx.KINDLE = process.env.KINDLE === '1';          // KINDLE=1: the gauge is open, as after the first loss at the nest
{ const R = fs.readFileSync(path.join(root, 'js', 'run.js'), 'utf8'), i = R.indexOf('function placeEnemies'); vm.runInContext(R.slice(i, R.indexOf('const ENCOUNTERS', i)), ctx);
  const j = R.indexOf('const ENCOUNTERS'); if (process.env.COMMONS) { vm.runInContext(R.slice(j, R.indexOf('const NODE', j)).replace('const ', 'var '), ctx); vm.runInContext(fs.readFileSync(path.join(root, 'js', 'foes', 'acts-foes.js'), 'utf8'), ctx); } }
ctx.COMMONS = !!process.env.COMMONS;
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
for (const solo of [true, false]) {
  if (ONLY && ONLY !== (solo ? 'alone' : 'together')) continue;
  const H = dress(at('hero', LV)), def0 = { name: 'The Rival, round three', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp: H.hp, hpMax: H.hp, stats: H.stats }], enemies: placeEnemies(['rival']) };
  const def = solo ? def0 : withParty(def0, ON.map(k => dress(at(k, LV))), BENCH.map(k => dress(at(k, LV))));
  def.act = 1; def.area = 3;
  for (const SKILL of SKILLS) {
    const n = { won: 0, ground: 0, health: 0, long: 0, T: 0, locks: 0, lockWon: 0, broke: 0, caught: 0, r: [0, 0, 0, 0], one: 0, tries: 0, save: 0, traps: 0, hp: 0, foe: 0 };
    for (let s = 1; s <= N; s++) {
      const F = makeFight(def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill: SKILL, auto: true });
      while (!F.over && F.t < 1500) {
        botStep(B); F.step();
        for (const e of F.events) { if ((q => e.type === q)('rv3lockEnd')) { n.locks++; if (e.won) n.lockWon++; } if ((q => e.type === q)('rv3trap')) n[e.how]++; if ((q => e.type === q)('rv3one')) { n.tries++; if (e.how === 'won') n.one++; } if ((q => e.type === q)('rv3save')) n.save++; }
        F.events.length = 0;
      }
      const R = F.rv3 || {}, r = F.units.find(u => u.kind === 'rival'), h = F.units.filter(u => u.side === 'hero');
      if (F.over === 'won') { n.won++; n.hp += h.reduce((a, u) => a + Math.max(0, u.hp), 0) / h.reduce((a, u) => a + u.hpMax, 0); } else { if (F.over !== 'lost') n.long++; else if (R.out) n.ground++; else n.health++; n.foe += r.hp / r.hpMax; }
      n.r[R.round || 0]++; n.traps += R.traps || 0; n.T += F.t;
    }
    const L = N - n.won;
    console.log((solo ? 'alone' : 'together').padEnd(9) + 'lv' + LV + '  ' + Math.round(SKILL * 100) + '%: won ' + n.won + '/' + N + ' (' + Math.round(100 * n.hp / Math.max(1, n.won)) + '% hp left)  lost: ground ' + n.ground + ', health ' + n.health + ', too long ' + n.long + ' (foe ' + Math.round(100 * n.foe / Math.max(1, L)) + '%)  ended in round 1/2/3: ' + n.r.slice(1).join('/')
      + '  locks ' + (n.locks / N).toFixed(1) + ' (won ' + Math.round(100 * n.lockWon / Math.max(1, n.locks)) + '%)  traps set ' + (n.traps / N).toFixed(1) + ' broke ' + (n.broke / N).toFixed(1) + ' caught ' + (n.caught / N).toFixed(1) + '  One Cut ' + n.one + '/' + n.tries + '  saves ' + n.save + '  ' + Math.round(n.T / N) + ' s');
  }
}
`, ctx);
