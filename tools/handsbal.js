// The giant's hands (area 3 act 2's boss, plan 54 section 2), full party on the act's usual gear, auto-battle AI.
// node tools/handsbal.js [N=20]   (SKILLS=0.4,0.6,0.8 ; SCALE=2.1,1.6 health and strength ; LEVEL ; LOG=1 prints one fight's moves ; HITS=1 what each move takes unguarded)
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area3bal.js'), 'utf8').split('\r\n').join('\n'), cut = src.indexOf('for (const solo of');
const body = `
const SC = (process.env.SCALE || '1,1').split(',').map(Number), def0 = { name: 'Hands', heroes: [Object.assign({ kind: 'hero', x: 232, y: FIGHT_Y }, dress(at('hero', LV)))], enemies: [{ kind: 'handR', x: 486, y: FIGHT_Y }, { kind: 'handL', x: 470, y: FIGHT_Y - 162 }] };
for (const e of def0.enemies) { const K = KITS[e.kind]; e.hp = e.hpMax = Math.round(K.hp * SC[0]); e.stats = Object.assign({}, STATS0, K.stats); e.stats.str = Math.round(e.stats.str * SC[1]); e.stats.mag = Math.round(e.stats.mag * SC[1]); }
const def = withParty(def0, ON.map(k => dress(at(k, LV))), BENCH.map(k => dress(at(k, LV)))); def.act = 1; def.area = 3;
if (process.env.HITS) { for (const id of Object.keys(MOVES).filter(i => /^hnd/.test(i) && MOVES[i].blows.length)) { const F = makeFight(def, { seed: 3, windows: 'normal' }), H = F.units.filter(u => u.side === 'hero'), h0 = H.map(u => u.hp); for (const u of H) u.hp = u.hpMax = 1e6; F.phase = 'gap'; fightStart(F, hndOf(F, MOVES[id].who), id, H[0]); let n = 0; while (F.act && F.act.id === id && n++ < 2000) F.step(); console.log(id.padEnd(10) + H.map((u, i) => u.kind + ' ' + Math.round((1e6 - u.hp) / h0[i] * 100) + '%').join('  ')); } }
for (const SKILL of SKILLS) {
  const n = { won: 0, lost: 0, long: 0, T: 0, turns: 0, hp: 0, burst: 0, done: 0, cov: 0, took: 0, up: 0, crash: 0, M: {}, first: { handR: 0, handL: 0 }, stuck: '' };
  for (let s = 1; s <= N; s++) {
    const F = makeFight(def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill: SKILL, auto: true }); let first = null;
    while (!F.over && F.t < 1500) { botStep(B); F.step(); for (const e of F.events) {
      if (e.type === 'act' && hndIs(e.act.actor)) { n.M[e.act.id] = (n.M[e.act.id] || 0) + 1; if (process.env.LOG && s === 1) console.log(F.t.toFixed(1), e.act.id, hndIs(e.act.target) ? '' : e.act.blows.map(b => (b.tgt || e.act.target).kind).join(','), F.units.filter(hndIs).map(u => Math.round(100 * u.hp / u.hpMax) + '%').join(' ')); }
      if (e.type === 'hndOpen') { if (e.how === 'burst') n.burst++; if (e.how === 'done') n.done++; } if (e.type === 'hndCover') n.cov++; if (e.type === 'hndTook') n.took++; if (e.type === 'hndUp') n.up++; }
      F.events.length = 0; if (!first) { const d = F.units.find(u => hndIs(u) && u.down); if (d) { first = d.kind; n.first[first]++; } } }
    if (F.over === 'won') { n.won++; const h = F.units.filter(u => u.side === 'hero'); n.hp += h.reduce((a, u) => a + Math.max(0, u.hp), 0) / h.reduce((a, u) => a + u.hpMax, 0); } else if (F.over) n.lost++; else n.long++; n.T += F.t; n.turns += F.stats.turns;
  }
  const r = x => (x / N).toFixed(1); console.log('lv' + LV + ' ' + Math.round(SKILL * 100) + '%: won ' + n.won + '/' + N + ' (' + Math.round(100 * n.hp / Math.max(1, n.won)) + '% hp left) lost ' + n.lost + ' stuck ' + n.long + '  ' + (n.T / N / 60).toFixed(1) + ' min, ' + r(n.turns) + ' turns  fist burst ' + r(n.burst) + ' crushed ' + r(n.done) + '  covers ' + r(n.cov) + ' (hits taken ' + r(n.took) + ')  lifted ' + r(n.up) + '  first down R ' + n.first.handR + ' L ' + n.first.handL + '  |  ' + Object.entries(n.M).map(([k, v]) => k.slice(3) + ' ' + r(v)).join(', '));
}
`;
const out = src.slice(0, cut) + body + '`, ctx);'; const Module = require('module'), m = new Module(path.join(__dirname, 'area3bal.js')); m.filename = path.join(__dirname, 'area3bal.js'); m.paths = module.paths; m._compile(out, m.filename);
