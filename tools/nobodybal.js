// The secret boss from start to end (plan 51, section 10): auto-battle, all four forms in a row, the party of five at act 3's level plus UP (3).
// node tools/nobodybal.js [N=40]   SKILLS=0.6,0.8,0.95   UP=3   FROM=nobody   TWEAK="KITS.nobody4.hp=90000"   GEAR=1.1 (stats and HP times this, for good gear and boons)
// It has no boons, so he looks harder here than he is: the true numbers come from auto-played runs (tools/autorun.html?area=2&nob=1&lv=16&nobody=fight), see plan 51 step 11.
// Says how many got past each form, how many times he was bored and left, and how long it took.
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = process.cwd();
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'acts', 'area2']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
{ const R = fs.readFileSync(path.join(root, 'js', 'run.js'), 'utf8'), i = R.indexOf('function placeEnemies'); vm.runInContext(R.slice(i, R.indexOf('const ENCOUNTERS', i)), ctx); }
Object.assign(ctx, { N: +process.argv[2] || 40, SKILLS: (process.env.SKILLS || '0.6,0.8,0.95').split(',').map(Number), TWEAK: process.env.TWEAK || '', UP: process.env.UP === undefined ? 3 : +process.env.UP, FROM: process.env.FROM || 'nobody', G: +process.env.GEAR || 1 });
vm.runInContext(`
if (TWEAK) eval(TWEAK);
const at = (kind, LV) => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp;
  for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; }
  for (const k in st) if (['str','mag','def','res'].includes(k)) st[k] = Math.round(st[k] * G); hp = Math.round(hp * G); return { kind, hp, hpMax: hp, stats: st }; };
const LV = lvPar(3, 2) + UP, H = at('hero', LV), FORM = { nobody: 1, nobody2: 2, nobody3: 3, nobody4: 4 };
const def = withParty({ name: '???', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp: H.hp, hpMax: H.hp, stats: H.stats }], enemies: placeEnemies([FROM]) }, ['mage', 'duelist'].map(k => at(k, LV)), ['archer', 'healer'].map(k => at(k, LV))); def.act = 3; def.area = 2;
console.log('level ' + LV + ', stats x' + G + ', HP of each form: ' + Object.keys(FORM).map(k => KITS[k].hp).join(' / '));
for (const SKILL of SKILLS) {
  const past = [0, 0, 0, 0], T = [0, 0, 0, 0, 0], left = [[], [], [], []]; let bored = 0, late = 0;
  for (let s = 1; s <= N; s++) {
    const F = makeFight(def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill: SKILL, auto: true }); let at = FORM[FROM], t0 = 0;
    while (!F.over && F.t < 4000) { botStep(B); F.step(); F.events.length = 0; const u = F.units.find(q => FORM[q.kind]); if (u && FORM[u.kind] > at) { past[at - 1]++; T[at] += F.t - t0; t0 = F.t; at = FORM[u.kind]; } }
    if (!F.over) late++; else if (F.over === 'won') { past[at - 1]++; T[at] += F.t - t0; if (at < 4) bored++; } else { const u = F.units.find(q => FORM[q.kind]); left[at - 1].push(u.hp / u.hpMax); }
  }
  console.log(Math.round(SKILL * 100) + '%  past form 1-4: ' + past.map(n => Math.round(100 * n / N) + '%').join(' / ') + '   bored ' + bored + '   too long ' + late + '   minutes each: ' + past.map((n, i) => n ? (T[i + 1] / n / 60).toFixed(1) : '-').join(' / ') + '   his HP when they lost: ' + left.map(L => L.length ? Math.round(100 * L.reduce((a, b) => a + b, 0) / L.length) + '%' : '-').join(' / '));
}
`, ctx);
