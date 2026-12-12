// Area 1 balance: every elite and boss at its act's usual level, with the party a run brings there, auto-battle AI.
// node tools/area1bal.js [N=20] [only]   (SKILLS=0.4,0.6 to pick timing levels; TWEAK="KITS.roof.hp=4000" to try a value)
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math, process }; vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
ctx.N = +process.argv[2] || 20; ctx.ONLY = process.argv[3] || ''; ctx.SKILLS = (process.env.SKILLS || '0.4,0.6,0.8').split(',').map(Number);
ctx.TWEAK = process.env.TWEAK || '';
vm.runInContext(`
if (TWEAK) eval(TWEAK);
const at = (kind, LV) => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp;
  for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; }
  return { kind, hp, hpMax: hp, stats: st }; };
// [name, base fight, act level, party on stage, bench]
const ROWS = [
  ['Road Ogre (elite 1)', 'ogre', 3, ['mage'], []],
  ['Shell Beast (boss 1)', 'shell', 3, ['mage'], []],
  ['Rival (duel, act 2)', 'rival', 4, [], []],
  ['White Stag (elite 2)', 'stag', 5, ['mage', 'duelist'], []],
  ['Frozen Bearer (boss 2)', 'bearer', 5, ['mage', 'duelist'], []],
  ['Ink Master (road, act 2)', 'inkmaster', 6, ['mage', 'duelist'], []],          // (plan 44: met from row 4 of act 2; built for level 6)
  ['Thing on the Roof (elite 3)', 'roof', 7, ['mage', 'duelist'], []],
  ['Bell Wardens (elite 3)', 'warden', 7, ['mage', 'duelist'], []],
  ['Stranger (boss 3)', 'stranger2', 7, ['mage', 'duelist'], []],
  ['Stranger, five joined', 'stranger2', 7, ['archer', 'healer'], ['mage', 'duelist']],
];
for (const [name, id, LV, on, bench] of ROWS) {
  if (ONLY && !name.toLowerCase().includes(ONLY.toLowerCase())) continue;
  const base = FIGHTS[id], H = at('hero', LV);
  const def0 = Object.assign({}, base, { heroes: [Object.assign({}, base.heroes[0], { hp: H.hp, hpMax: H.hp, stats: H.stats })] });
  const def = on.length ? withParty(def0, on.map(k => at(k, LV)), bench.map(k => at(k, LV))) : def0;
  const row = [];
  for (const SKILL of SKILLS) {
    let won = 0, T = 0, hpLeft = 0, foeLeft = 0;
    for (let s = 1; s <= N; s++) {
      const F = makeFight(def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill: SKILL, auto: true });
      while (!F.over && F.t < 1500) { botStep(B); F.step(); F.events.length = 0; }
      const hs = F.units.filter(u => u.side === 'hero'), es = F.units.filter(u => u.side === 'enemy' && KITS[u.kind] && (KITS[u.kind].boss || u === F.units.find(q => q.side === 'enemy')));
      if (F.over === 'won') { won++; hpLeft += hs.reduce((a, u) => a + Math.max(0, u.hp), 0) / hs.reduce((a, u) => a + u.hpMax, 0); }
      else { const e = es[0]; if (e) foeLeft += Math.max(0, e.hp - (e.minHp || 0)) / Math.max(1, e.hpMax - (e.minHp || 0)); }
      T += F.t;
    }
    row.push(Math.round(SKILL * 100) + '%: won ' + won + '/' + N + ' (' + Math.round(100 * hpLeft / Math.max(1, won)) + '% hp left' + (won < N ? ', foe ' + Math.round(100 * foeLeft / (N - won)) + '% on losses' : '') + ', ' + Math.round(T / N) + ' s)');
  }
  console.log(name.padEnd(30) + ' lv' + LV + '  ' + row.join('   '));
}
`, ctx);
