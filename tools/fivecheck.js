// All five on the stage (js/fivestage.js): do the fights still work? Every enemy of an act fights the five with bots, and every blow is looked at:
// its time must be a real one, it must land on somebody, and the two behind may only be hit by a move that hits everyone, by one that can
// go over the front (MOVES[id].far), or while there's a gap in front.
// ACT=13 node tools/fivecheck.js [N=3] [part of a fight's name]     PART=1/3: only every third fight, from the first (run the parts side by side: a whole act takes a minute and a half)
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {}, D2R: Math.PI / 180 }; vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'acts', 'area2']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
ctx.N = +process.argv[2] || 3; ctx.ONLY = process.argv[3] || ''; ctx.ACT = +process.env.ACT || 13; ctx.PART = (process.env.PART || '1/1').split('/').map(Number);
{ const R = fs.readFileSync(path.join(root, 'js', 'run.js'), 'utf8'), i = R.indexOf('function placeEnemies'); vm.runInContext(R.slice(i, R.indexOf('const ENCOUNTERS', i)), ctx);
  const j = R.indexOf('const ENCOUNTERS'); if (process.env.COMMONS) { vm.runInContext(R.slice(j, R.indexOf('const NODE', j)).replace('const ', 'var '), ctx); vm.runInContext(fs.readFileSync(path.join(root, 'js', 'foes', 'acts-foes.js'), 'utf8'), ctx); } }
{ const G = fs.readFileSync(path.join(root, 'js', 'area3.js'), 'utf8'); vm.runInContext(G, ctx); for (const f of ['area4', 'area5', 'area5-gifts', 'fivestage']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx); }
vm.runInContext(`
const LV = lvPar(ACT - 12, 5), at = k => { const st = Object.assign({}, STATS0, KITS[k].stats); let hp = KITS[k].hp; for (const q of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(k, q, LV); if (q === 'hp') hp += g; else st[q] = (st[q] || 0) + g; }
  st.str += 44; st.mag += 44; st.def += 24; st.res += 30; hp += 290; return { kind: k, hp, hpMax: hp, stats: st }; };
let bad = 0, nth = 0;
for (const w of ['early', 'late', 'elite', 'boss']) for (const e of ACTS[ACT].enc[w]) {
  if (ONLY && !e.name.includes(ONLY) || nth++ % PART[1] !== PART[0] - 1) continue;
  const odd = {}, note = (id, s) => { const k = id + ' ' + s; odd[k] = (odd[k] || 0) + 1; }; let won = 0, T = 0, places = 0, back = 0, all = 0, err = '';
  for (let s = 1; s <= N; s++) {
    const sc = e.scale || ACTS[ACT].foeScale, def0 = { name: e.name, heroes: [Object.assign({ x: 232, y: FIGHT_Y }, at('hero'))], enemies: placeEnemies(e.kinds) };
    for (const q of def0.enemies) { const K = KITS[q.kind]; q.hpMax = Math.round(K.hp * sc.hp); q.stats = Object.assign({}, STATS0, K.stats); q.stats.str = Math.round(q.stats.str * sc.str); }
    const def = withFive(def0, ['mage', 'duelist', 'archer', 'healer'].map(at)); def.act = ACT - 12; def.area = 5;
    try {
      const F = makeFight(def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill: 0.6, auto: true }); let last = null, on = null, seen = new Set();
      while (!F.over && F.t < 900) {
        if (F.act !== last) { last = F.act; if (last && last.actor.side === 'enemy') { on = fiveFront(F, F.living('hero')).length < F.living('hero').length; seen = new Set(); last.fvN = F.living('hero').length;
          for (const b of last.blows) if (!isFinite(b.L)) note(last.id, 'a blow with no time'); if (!last.blows.length && !last.move.bare) note(last.id, 'no blows'); } }
        botStep(B); F.step(); for (const v of F.events) { if (v.type === 'places') places++; if (v.type === 'land' && v.act.actor.side === 'enemy') { const u = v.blow.struckU || v.act.target; if (u && u.side === 'hero') { all++; if (u.back) { back++; v.act.fvB = (v.act.fvB || new Set()).add(u.id); } (v.act.fvA = v.act.fvA || new Set()).add(u.id); } } }
        F.events.length = 0; const a = F.lastAct; if (a && a.fvB && !a.fvSeen) { a.fvSeen = true; if (on && a.fvA.size < a.fvN && !a.move.far) note(a.id, 'reached behind (' + a.fvA.size + ' of ' + a.fvN + ' hit)'); }
      }
      if (!F.over) note('fight', 'never ended'); if (F.over === 'won') won++; T += F.t;
    } catch (x) { err = x.stack.split('\\n').slice(0, 3).join(' '); }
  }
  const L = Object.entries(odd); if (L.length || err) bad++;
  console.log((w + ' ' + e.name).padEnd(46) + won + '/' + N + ' won, ' + Math.round(T / N) + ' s, ' + (places / N).toFixed(1) + ' changes of place, ' + Math.round(back / Math.max(1, all) * 100) + '% of blows behind' + (err ? '   BROKE: ' + err : '') + L.map(([k, n]) => '\\n      ' + k + ' x' + n).join(''));
}
console.log(bad ? bad + ' fights to look at' : 'all fine');
`, ctx);
