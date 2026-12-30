// (v0.82.0) Each of the archer's lore moves in a real engine fight, the bot letting go on time: what each one does.
// node tools/loretest.js [skill=1]
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math, process }; vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'plus/archer-lore2', 'plus/archer-lore3']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
ctx.SKILL = +process.argv[2] || 1;
vm.runInContext(`
const T = { tetherShot: 'golem', burrowShot: 'golem', popFly: 'golem', mistVeil: 'tuskers', ghostHerd: 'pack', rimeCoffin: 'golem', snareLine: 'roof', knell: 'warden', keptLight: 'golem', stillSecond: 'golem', thunderhead: 'golem', ventShot: 'golem', rodArrow: 'golem', snatch: 'golem',
  deepWater: 'golem', sapling: 'golem', oilFire: 'golem', sideDoor: 'golem', allIveGot: 'golem', prismShot: 'tuskers', whatGoesUp: 'golem', ownShadow: 'golem' };
for (const id in T) {
  KITS.archer.lore = [id];
  const base = FIGHTS[T[id]], def = Object.assign({}, base, { heroes: [{ kind: 'archer', x: 222, y: FIGHT_Y - 20 }, { kind: 'hero', x: 264, y: FIGHT_Y + 14 }], enemies: base.enemies });
  const F = makeFight(def, { seed: 3, windows: 'normal' });
  const B = botMake(F, { seed: 3, skill: SKILL });
  let used = false, out = '', tgt = null, mine = null;
  const arch = F.units.find(u => u.kind === 'archer');
  while (!F.over && F.t < 60) {
    if (F.phase === 'menu' && F.turn === arch && !used) { arch.focus = 8; const m = MOVES[id]; tgt = m.ally ? (m.self ? arch : F.units.find(u => u.kind === 'hero')) : F.living('enemy')[0]; const r = F.choose({ cmd: 'lore', move: id, target: tgt.id }); if (!r) console.log('  refused', id); used = true; }
    else if (F.phase === 'menu' && F.turn && F.turn.side === 'hero') F.choose({ cmd: 'brace' });
    else botStep(B);
    F.step();
    if (F.act && F.act.id === id) mine = F.act;
    for (const e of F.events) if (e.type === 'land' && e.act.id === id) out += ' ' + (e.blow.grade || '?')[0] + (e.dmg || 0) + (e.splash && e.splash.length ? '+' + e.splash.map(s => s.dmg).join('+') : '');
    F.events.length = 0;
    if (mine && F.act !== mine) break;
  }
  const st = F.units.filter(u => u.side === 'enemy' || u === tgt).map(u => u.kind + '[' + Object.keys(u.fx || {}).join(',') + (u.slow ? ' slow' + u.slow : '') + (u.grounded ? ' ground' + u.grounded : '') + (u.veiled ? ' veiled' : '') + ']').join(' ');
  console.log(id.padEnd(12), 'cost', MOVES[id].cost, '|', out.trim(), '|', st);
}
`, ctx);
