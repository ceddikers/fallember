// Area 5's fights (plan 76): every common fight, elite and boss of an act, full party on ordinary gear, auto-battle AI.
// ACT=13 node tools/seabal.js [N=20] [part of a fight's name]   ACT=13 (the open sea), 14 (the Raft) or 15 (the lighthouse). ROAD=1: that act's optional bosses instead.
//   FIND=1 looks for the scale each fight should have (see TARGET)
//   ACT=16, 17 or 18: area 6's acts (the fleet with company, the beach with footprints, the dunes with everybody up)
//   KIND=hester: that one enemy by itself, whatever act it belongs to (area 6's bosses, with ACT=15: what somebody has on at the end of area 5)
//   IN=1: whoever swaps in comes in with a hit (js/comein.js), as in area 6's third act. ALL=1: today's rules, with the health of all five counted, to compare
//   LAZY=1: swaps only when somebody is nearly down. EVERY=1: a hit on every swap (the game: every third turn)
//   FIVE=1: all five on the stage at once (js/fivestage.js), as in area 6's third act
//   (SKILLS, TWEAK, LEVEL, GEAR as in tools/area3bal.js)
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { console, Math, process, ART: new Proxy({}, { get: () => ({}) }), EVENTS: {}, D2R: Math.PI / 180 }; vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'acts', 'area2']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
ctx.N = +process.argv[2] || 20; ctx.ONLY = process.argv[3] || ''; ctx.SKILLS = (process.env.SKILLS || '0.4,0.6,0.8').split(',').map(Number);
ctx.TWEAK = process.env.TWEAK || ''; ctx.LEVEL = process.env.LEVEL || ''; ctx.GEARED = process.env.GEAR !== '0'; ctx.OLDGEAR = process.env.GEAR === 'old'; ctx.KINDLE = process.env.KINDLE === '1';          // KINDLE=1: the gauge is open, as after the first loss at the nest
{ const R = fs.readFileSync(path.join(root, 'js', 'run.js'), 'utf8'), i = R.indexOf('function placeEnemies'); vm.runInContext(R.slice(i, R.indexOf('const ENCOUNTERS', i)), ctx);
  const j = R.indexOf('const ENCOUNTERS'); if (process.env.COMMONS) { vm.runInContext(R.slice(j, R.indexOf('const NODE', j)).replace('const ', 'var '), ctx); vm.runInContext(fs.readFileSync(path.join(root, 'js', 'foes', 'acts-foes.js'), 'utf8'), ctx); } }
ctx.COMMONS = !!process.env.COMMONS;
ctx.SCALE = process.env.SCALE ? { hp: +process.env.SCALE.split(',')[0], str: +process.env.SCALE.split(',')[1] } : null;          // (SCALE=4,2.5: health and strength for every fight)
{ const G = fs.readFileSync(path.join(root, 'js', 'area3.js'), 'utf8'); vm.runInContext(G, ctx); for (const f of ['area4', 'area5', 'area5-gifts', 'fivestage', 'comein', 'area6']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx); }
ctx.ACT = +process.env.ACT || 13; ctx.FIND = process.env.FIND === '1'; ctx.ROAD = process.env.ROAD === '1'; ctx.ONEKIND = process.env.KIND || '';
vm.runInContext(`
if (TWEAK) eval(TWEAK);
const at = (kind, LV) => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp;
  for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; }
  return { kind, hp, hpMax: hp, stats: st }; };
const a2act = n => n.startsWith(ACTS[4].name) ? 1 : n.startsWith(ACTS[5].name) ? 2 : 3;

// duel 3 as the game sets it up (def.area 3), alone and with two on the stage beside him
// what somebody who has finished area 4 has on: its epic weapon, coat and charm at +2 (about 290 health and 44 strength), and a little better every act (GEAR=0 for bare stats, GEAR=old for area 4's own measure)
const A6 = ACT > 15, G5 = 0.92 + 0.08 * (ACT - 13),          // (A6: area 6, acts 16 to 18)
   WORN = OLDGEAR ? { hp: 140, str: 14, mag: 8, def: 14, res: 10, crit: 5 } : GEARED ? { hp: Math.round(290 * G5), str: Math.round(44 * G5), mag: Math.round(44 * G5), def: Math.round(24 * G5), res: Math.round(30 * G5), crit: 6, spd: 4 } : {}, dress = o => { for (const k in WORN) if (k === 'hp') { o.hp += WORN.hp; o.hpMax += WORN.hp; } else o.stats[k] = (o.stats[k] || 0) + WORN[k]; return o; };
const LV = +(LEVEL || (A6 ? lvPar(ACT - 15, 6) : lvPar(ACT - 12, 5))), ON = ['mage', 'duelist'], BENCH = ['archer', 'healer'];
// each fight as the act sets it up: its own scale, or the act's
const A = ACTS[ACT], rows = (ONEKIND ? [['boss', { name: KITS[ONEKIND].name, kinds: [ONEKIND], act: ACT }]] : ROAD ? [['boss', { name: 'Fair and Foul', kinds: ['fair', 'foul'], act: 13 }], ['boss', { name: 'The Model Maker', kinds: ['modeller'], act: 14 }], ['boss', { name: 'Odile', kinds: ['odile'], act: 14 }], ['boss', { name: 'Otto', kinds: ['otto'], act: 15 }], ['boss', { name: 'The Lodger', kinds: ['lodger'], act: 15 }]].filter(r => r[1].act === ACT && r[1].kinds.every(k => KITS[k])) : A.enc.early.map(e => ['early', e]).concat(A.enc.late.map(e => ['late', e]), A.enc.elite.map(e => ['elite', e]), A.enc.boss.map(e => ['boss', e]))).filter(r => r[1].kinds.every(k => KITS[k])).filter(r => !ONLY || r[1].name.includes(ONLY));
// (FIND=1) health until the fight is as long as it should be, strength until it hurts as much as it should: [seconds, share of the party's health left] for somebody who gets six presses in ten
const CAP = { early: 3.8 + 0.35 * (Math.min(ACT, 15) - 13), late: 2.9 + 0.25 * (ACT - 13), elite: 3.3 + 0.3 * (ACT - 13), boss: 2.6 };          // (no one blow should take much more than a third of anybody)
const TARGET = { early: [44, 0.80], late: [54, 0.70], elite: [105, 0.58], boss: [190, 0.42] };
const IN = process.env.IN === '1' || !!A.comeIn, ALL = IN || process.env.ALL === '1'; COMEIN.lazy = process.env.LAZY === '1'; COMEIN.every = +process.env.EVERY || COMEIN.every; COMEIN.hp = +process.env.INHP || COMEIN.hp;
const party5 = (d, on, bench) => (process.env.FIVE === '1' ? withFive(d, on.concat(bench)) : IN ? withComeIn(withParty(d, on, bench)) : withParty(d, on, bench));          // FIVE=1: all five on the stage (js/fivestage.js)
const setUp = (e, sc) => {
  const def0 = { name: e.name, heroes: [Object.assign({ kind: 'hero', x: 232, y: FIGHT_Y }, dress(at('hero', LV)))], enemies: placeEnemies(e.kinds) };
  for (const q of def0.enemies) { const K = KITS[q.kind]; q.hpMax = Math.round(K.hp * sc.hp); q.stats = Object.assign({}, STATS0, K.stats); q.stats.str = Math.round(q.stats.str * sc.str); }
  const def = party5(def0, ON.map(k => dress(at(k, LV))), BENCH.map(k => dress(at(k, LV)))); def.act = A6 ? ACT - 15 : ACT - 12; def.area = A6 ? 6 : 5; if (A6) { def.prints = !!A.prints; if (A.company) { def.company = ['admirals', 'pilot', 'whale', 'keeper', 'nell', 'brack', 'odile', 'otto']; def.companyAll = !!e.companyAll; } } return def;
};
const play = (def, SKILL, n, s0) => { let won = 0, hp = 0, T = 0, downs = 0; for (let s = 1; s <= n; s++) { const F = makeFight(def, { seed: s + s0, windows: 'normal' }), B = botMake(F, { seed: s + s0, skill: SKILL, auto: true }); while (!F.over && F.t < 1500) { botStep(B); F.step(); F.events.length = 0; } const h = F.units.filter(u => u.side === 'hero'); if (F.over === 'won') won++; hp += h.reduce((a, u) => a + Math.max(0, u.hp), 0) / h.reduce((a, u) => a + u.hpMax, 0); downs += h.filter(u => u.down).length; T += F.t; } return { won: won / n, hp: hp / n, t: T / n, downs: downs / n }; };
if (FIND) for (const [w, e] of rows) {
  const sc = Object.assign({}, e.scale || (w === 'boss' ? { hp: 1, str: 1 } : A.foeScale)), [t1, h1] = TARGET[w]; let r;
  for (let k = 0; k < 6; k++) { r = play(setUp(e, sc), 0.6, N, k * 50); const lost = Math.max(0.03, 1 - r.hp); sc.hp *= Math.min(1.7, Math.max(0.65, Math.pow(t1 / r.t, 0.8))); sc.str = Math.min(CAP[w], sc.str * Math.min(1.5, Math.max(0.7, Math.pow((1 - h1) / lost, 0.45) * Math.pow(r.t / t1, 0.3)))); }
  sc.hp = Math.round(sc.hp * 20) / 20; sc.str = Math.round(sc.str * 20) / 20; const L = [0.4, 0.6, 0.8].map(S => { const q = play(setUp(e, sc), S, N * 2, 900); return Math.round(S * 100) + '%: ' + Math.round(q.won * 100) + '% won, ' + Math.round(q.hp * 100) + '% hp, ' + q.downs.toFixed(1) + ' down, ' + Math.round(q.t) + ' s'; });
  console.log((w + ' ' + e.name).padEnd(44) + ' { hp: ' + sc.hp + ', str: ' + sc.str + ' }  ' + L.join(' | '));
}
else for (const [w, e] of rows) {
  const sc = SCALE || e.scale || (w === 'boss' ? { hp: 1, str: 1 } : A.foeScale), def0 = { name: e.name, heroes: [Object.assign({ kind: 'hero', x: 232, y: FIGHT_Y }, dress(at('hero', LV)))], enemies: placeEnemies(e.kinds) };
  for (const q of def0.enemies) { const K = KITS[q.kind]; q.hpMax = Math.round(K.hp * sc.hp); q.stats = Object.assign({}, STATS0, K.stats); q.stats.str = Math.round(q.stats.str * sc.str);          // (its strength only, as Run.fight does)
   }
  const def = party5(def0, ON.map(k => dress(at(k, LV))), BENCH.map(k => dress(at(k, LV)))); def.act = A6 ? ACT - 15 : ACT - 12; def.area = A6 ? 6 : 5; if (A6) { def.prints = !!A.prints; if (A.company) { def.company = ['admirals', 'pilot', 'whale', 'keeper', 'nell', 'brack', 'odile', 'otto']; def.companyAll = !!e.companyAll; } }
  if (process.env.HITS) {          // HITS=1: what each move takes off each fighter when nothing is pressed, as a share of their health
    for (const k of [...new Set(e.kinds)]) for (const id of Object.keys(MOVES).filter(i => MOVES[i].who === k)) {
      const F = makeFight(def, { seed: 3, windows: 'normal' }), H = F.units.filter(u => u.side === 'hero'), o = F.units.find(u => u.kind === k), h0 = H.map(u => u.hp); 
      for (const u of H) { u.hp = u.hpMax = 1e5; } fightStart(F, o, id, H[0]); let n = 0; while (F.act && F.act.id === id && n++ < 900) F.step();
      console.log('   ' + id.padEnd(10) + H.map((u, i) => u.kind + ' ' + (1e5 - u.hp) + ' of ' + h0[i] + ' (' + Math.round((1e5 - u.hp) / h0[i] * 100) + '%)').join('  '));
    }
  }
  let line = (w + ' ' + e.name).padEnd(38);
  for (const SKILL of SKILLS) {
    let won = 0, hp = 0, T = 0, eat = 0, got = 0, downs = 0, ins = 0, inD = 0, allD = 0;
    for (let s = 1; s <= N; s++) {
      const F = makeFight(def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill: SKILL, auto: true });
      while (!F.over && F.t < 1500) { botStep(B); F.step(); for (const v of F.events) { const T = v.type; if (T === 'flnBack') { if (v.how === 'foe') eat++; else got++; } if (T === 'act' && v.act.comeIn) ins++; if (T === 'land' && v.act.actor.side === 'hero') { allD += v.dmg || 0; if (v.act.comeIn) inD += v.dmg || 0; } } F.events.length = 0; }
      const h = F.units.concat(ALL ? F.bench : []).filter(u => u.side === 'hero'); if (F.over === 'won') won++; hp += h.reduce((a, u) => a + Math.max(0, u.hp), 0) / h.reduce((a, u) => a + u.hpMax, 0); downs += h.filter(u => u.down).length; T += F.t;
    }
    line += ' | ' + Math.round(SKILL * 100) + '%: ' + String(Math.round(100 * won / N)).padStart(3) + '% won, ' + String(Math.round(100 * hp / N)).padStart(2) + '% hp, ' + (downs / N).toFixed(1) + ' down, ' + Math.round(T / N) + ' s, embers ' + (got / N).toFixed(1) + ' caught ' + (eat / N).toFixed(1) + ' lost' + (IN ? ', run-ins ' + (ins / N).toFixed(1) + ' (' + Math.round(100 * inD / Math.max(1, allD)) + '% of the damage)' : '');
  }
  console.log(line);
}
`, ctx);
