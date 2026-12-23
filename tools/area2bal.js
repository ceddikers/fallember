// Area 2 balance (v0.77.0): a late fight, the elite and the boss of each area 2 act at its usual level (9, 11, 13), all
// five joined (two on the stage beside him, two on the bench), auto-battle AI. Pair moves aren't loaded here.
// node tools/area2bal.js [N=20] [only]   (SKILLS=0.4,0.6 to pick timing levels; TWEAK="KITS.roof.hp=4000" to try a value)
// COMMONS=1 (2026-12-13): instead, the fights the rows above leave out: area 1's common fights (with the party an act has) and area 2's early ones.
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {} }; vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'acts', 'area2']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
ctx.N = +process.argv[2] || 20; ctx.ONLY = process.argv[3] || ''; ctx.SKILLS = (process.env.SKILLS || '0.4,0.6,0.8').split(',').map(Number);
ctx.TWEAK = process.env.TWEAK || ''; ctx.KINDLE = process.env.KINDLE === '1';          // KINDLE=1: the gauge is open, as after the first loss at the nest
{ const R = fs.readFileSync(path.join(root, 'js', 'run.js'), 'utf8'), i = R.indexOf('function placeEnemies'); vm.runInContext(R.slice(i, R.indexOf('const ENCOUNTERS', i)), ctx);
  const j = R.indexOf('const ENCOUNTERS'); if (process.env.COMMONS) { vm.runInContext(R.slice(j, R.indexOf('const NODE', j)).replace('const ', 'var '), ctx); vm.runInContext(fs.readFileSync(path.join(root, 'js', 'foes', 'acts-foes.js'), 'utf8'), ctx); } }
ctx.COMMONS = !!process.env.COMMONS;
vm.runInContext(`
if (TWEAK) eval(TWEAK);
const at = (kind, LV) => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp;
  for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; }
  return { kind, hp, hpMax: hp, stats: st }; };
const a2act = n => n.startsWith(ACTS[4].name) ? 1 : n.startsWith(ACTS[5].name) ? 2 : 3;
// [name, act, kind of stop, encounter index]
const ROWS = [];
for (const a of [4, 5, 6]) { const E = ACTS[a].enc, LV = lvPar(a - 3, 2);
  E.late.forEach((e, i) => ROWS.push([ACTS[a].name + ': ' + e.name, LV, e, 'fight']));
  for (const e of E.elite) ROWS.push([ACTS[a].name + ': ' + e.name, LV, e, 'elite']);
  ROWS.push([ACTS[a].name + ': ' + E.boss[0].name, LV, E.boss[0], 'boss']); }
ROWS.push(['The Ash Flats: road boss, Six-Shot', lvPar(1, 2) + 1, { name: 'Six-Shot', kinds: ['sixshot'] }, 'elite']);          // (plan 44) built for a level over the act's usual
for (const P of [[1, 5, 7], [2, 3, 9], [6, 8, 1]]) ROWS.push(['The Ember Hills: road boss, the Collector ' + P.join(''), lvPar(3, 2), { name: 'The Collector', kinds: ['collector'], cqPicks: P }, 'elite']);          // (plan 45) built for two levels over
ROWS.push(['The Storm Ridge: road boss, the Shrouded Man', lvPar(2, 2) + 3, { name: 'The Shrouded Man', kinds: ['shroud'] }, 'elite']);          // (plan 48) built for three levels over
ROWS.push(['The Ash Flats: road boss, the Storm Drummer', lvPar(1, 2) + +(process.env.GNT_UP || 1), { name: 'The Storm Drummer', kinds: ['drummer'] }, 'elite']);          // (plan 66) a level over the act's usual, like Six-Shot
ROWS.push(['The Ash Flats: road boss, the Outrider', lvPar(1, 2) + +(process.env.OUT_UP || 2), { name: 'The Outrider', kinds: ['outrider', 'outhorse'] }, 'elite']);          // (plan 56) built for two levels over the act's usual
ROWS.push(['The Torn Edge: secret boss, the Magistrate', +(process.env.MJ_LV || 19), { name: 'The Magistrate', kinds: ['magistrate'] }, 'elite']);          // (plan 56) area 3 act 2, two levels over
ROWS.push(['Area 4, second act: secret boss, the Juggler', +(process.env.JG_LV || 26), { name: 'The Juggler', kinds: ['juggler'], scale: { hp: +(process.env.JG_HP || 1), str: +(process.env.JG_STR || 1) } }, 'elite']);          // (plan 72) js/square.js SQUARE_SCALE
ROWS.push(['Area 4, first act: secret boss, the Climber', +(process.env.CL_LV || 24), { name: 'The Climber', kinds: ['climber'], scale: { hp: +(process.env.CL_HP || 1), str: +(process.env.CL_STR || 1) } }, 'elite']);          // (plan 72) js/roomfortwo.js ROOM_SCALE
ROWS.push(['The Storm Ridge: road boss, the Moon Reaper', lvPar(2, 2) + +(process.env.MRP_UP || 3), { name: 'The Moon Reaper', kinds: ['reaper'] }, 'elite']);          // (plan 67) levels over as the Shrouded Man
ROWS.push(['The Ember Hills: road boss, the Saint', lvPar(3, 2) + +(process.env.SAI_UP || 2), { name: 'The Saint', kinds: ['saint'] }, 'elite']); if (typeof saiAutoOn === 'function') saiAutoOn();          // (plan 49) built for two levels over, like the Collector
ROWS.push(['The Ember Hills: road boss, the two as one', lvPar(3, 2) + +(process.env.ASO_UP || 3), { name: 'The Two as One', kinds: ['asone'] }, 'elite']); if (typeof asoAutoOn === 'function') asoAutoOn();          // (plan 50) whoever has beaten both of them is a level further on
ROWS.push(['The Road: secret boss, the Dealer', +(process.env.DL_LV || 5), { name: 'The Dealer', kinds: ['dealer'] }, 'elite', 1]);          // (plan 56) area 1 act 1, two levels over: Ash and Sophie
if (COMMONS) { ROWS.length = 0; for (const a of [1, 2, 3, 4, 5, 6]) { const E = ACTS[a].enc || ENCOUNTERS, ar = a > 3 ? 2 : 1, P = lvPar((a - 1) % 3 + 1, ar);
  for (const w of a > 3 ? ['early'] : ['early', 'late']) for (const e of E[w]) ROWS.push([ACTS[a].name + ' ' + w + ': ' + e.name, w === 'early' ? P - 1 : P, e, 'fight', a]); } }

for (const [name, LV, enc, kind, act] of ROWS) {
  const ON = act === 1 ? ['mage'] : ['mage', 'duelist'], BENCH = act && act < 3 ? [] : ['archer', 'healer'];
  if (ONLY && !name.toLowerCase().includes(ONLY.toLowerCase())) continue;
  const H = at('hero', LV);
  const sc = enc.scale || (kind === 'fight' && ACTS[act || 3 + a2act(name)].foeScale) || null;
  const foes = placeEnemies(enc.kinds).map(e => !sc ? e : Object.assign(e, { hpMax: Math.round(KITS[e.kind].hp * (sc.hp || 1)), stats: { str: Math.round(KITS[e.kind].stats.str * (sc.str || 1)) } }));
  const def0 = { name: enc.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp: H.hp, hpMax: H.hp, stats: H.stats }], enemies: foes };
  const def = enc.solo ? def0 : withParty(def0, ON.map(k => at(k, LV)), BENCH.map(k => at(k, LV)));
  def.act = act ? (act - 1) % 3 + 1 : a2act(name); def.area = act && act < 4 ? 1 : 2; if (enc.cqPicks) def.cqPicks = enc.cqPicks;
  const row = [];
  for (const SKILL of SKILLS) {
    let won = 0, T = 0, hpLeft = 0, foeLeft = 0;
    for (let s = 1; s <= N; s++) {
      const F = makeFight(def, { seed: s, windows: 'normal', kindle: KINDLE }), B = botMake(F, { seed: s, skill: SKILL, auto: true });
      while (!F.over && F.t < 1500) { botStep(B); F.step(); F.events.length = 0; }
      const hs = F.units.filter(u => u.side === 'hero'), es = F.units.filter(u => u.side === 'enemy' && KITS[u.kind] && (true));
      if (F.over === 'won') { won++; hpLeft += hs.reduce((a, u) => a + Math.max(0, u.hp), 0) / hs.reduce((a, u) => a + u.hpMax, 0); }
      else { foeLeft += es.reduce((n, e) => n + Math.max(0, e.hp), 0) / Math.max(1, es.reduce((n, e) => n + e.hpMax, 0)); }
      T += F.t;
    }
    row.push(Math.round(SKILL * 100) + '%: won ' + won + '/' + N + ' (' + Math.round(100 * hpLeft / Math.max(1, won)) + '% hp left' + (won < N ? ', foe ' + Math.round(100 * foeLeft / (N - won)) + '% on losses' : '') + ', ' + Math.round(T / N) + ' s)');
  }
  console.log(name.padEnd(30) + ' lv' + LV + '  ' + row.join('   '));
}
`, ctx);
