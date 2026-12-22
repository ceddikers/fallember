// The Stranger, fight 2 (area 3 act 3's boss, plan 54 section 3), full party on the act's usual gear, auto-battle AI.
// node tools/strangerbal.js [N=20]   (SKILLS=0.4,0.6,0.8 ; SCALE=1,1 his health and strength ; LEVEL ; LOG=1 prints one fight's moves ; HITS=1 what each move takes unguarded)
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area3bal.js'), 'utf8').split('\r\n').join('\n'), cut = src.indexOf('for (const solo of');
const body = `
const SC = (process.env.SCALE || '1,1').split(',').map(Number), def0 = { name: 'Stranger', heroes: [Object.assign({ kind: 'hero', x: 232, y: FIGHT_Y }, dress(at('hero', LV)))], enemies: CW_PLACE_E.map(e => Object.assign({}, e)) };
for (const e of def0.enemies) if (e.kind === 'strangerII') { const K = KITS[e.kind]; e.hpMax = Math.round(K.hp * SC[0]);          // (only hpMax: withParty scales it, and the fight starts him full. Setting hp too began every test at 40% health, until 2026-12-22)
  e.stats = Object.assign({}, STATS0, K.stats); e.stats.str = Math.round(e.stats.str * SC[1]); e.stats.mag = Math.round(e.stats.mag * SC[1]); }
const def = withParty(def0, ON.map(k => dress(at(k, LV))), BENCH.map(k => dress(at(k, LV)))); def.act = 3; def.area = 3;
if (process.env.HITS) { for (const id of KITS.strangerII.moves) { const F = makeFight(def, { seed: 3, windows: 'normal' }), H = F.units.filter(u => u.side === 'hero'), h0 = H.map(u => u.hp), B = F.units.find(u => u.kind === 'strangerII'); B.mem.cwNext = null; KITS.strangerII.ai0 = KITS.strangerII.ai0 || KITS.strangerII.ai; KITS.strangerII.ai = () => id; for (const u of F.units) u.next = u === B ? 0 : 1e6; while (!F.over && F.t < 30 && !(F.act && F.act.actor === B && F.act.done)) { if (F.phase === 'act' && F.act && F.act.blows[F.act.bi] && F.act.actor === B) { const b = F.act.blows[F.act.bi]; if (F.t >= b.L + 0.3) F.press && 0; } F.step(); F.events.length = 0; } KITS.strangerII.ai = KITS.strangerII.ai0; console.log(id.padEnd(9), H.map((u, i) => u.kind + ' ' + Math.round(100 * (h0[i] - u.hp) / u.hpMax) + '%').join('  ')); } process.exit(0); }
for (const SKILL of SKILLS) {
  const n = { won: 0, lost: 0, long: 0, T: 0, hp: 0, knock: 0, raise: 0, M: {}, E: {} };
  const S0 = +(process.env.SEED0 || 0);          // (SEED0=10: seeds 11 on, so several can run side by side)
  for (let s = S0 + 1; s <= S0 + N; s++) {
    const F = makeFight(def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill: SKILL, auto: true });
    while (!F.over && F.t < 1500) { botStep(B); F.step(); for (const e of F.events) {
      if (e.type === 'act' && e.act.actor.kind === 'strangerII') { n.M[e.act.id] = (n.M[e.act.id] || 0) + 1; if (process.env.LOG && s === S0 + 1) console.log(F.t.toFixed(1), e.act.id, e.act.blows.map(b => (b.tgt || e.act.target).kind + ':' + (b.def.cwSw || b.def.cwTrick)).join(','), 'standing', cwStanding(F).join('/')); }
      if (/^cw(Asked|Answered|Shaken|Kept|Freed)$/.test(e.type) || (e.type === 'swap' && e.called)) n.E[e.type] = (n.E[e.type] || 0) + 1;
      if (e.type === 'cwKnocked') n.knock++; if (e.type === 'cwOpen') n.raise++; }
      F.events.length = 0; }
    if (F.over === 'won') { n.won++; const h = F.units.filter(u => u.side === 'hero'); n.hp += h.reduce((a, u) => a + Math.max(0, u.hp), 0) / h.reduce((a, u) => a + u.hpMax, 0); } else if (F.over) n.lost++; else n.long++; n.T += F.t;
  }
  const r = x => (x / N).toFixed(1); console.log('lv' + LV + ' ' + Math.round(SKILL * 100) + '%: won ' + n.won + '/' + N + ' (' + Math.round(100 * n.hp / Math.max(1, n.won)) + '% hp left) lost ' + n.lost + ' stuck ' + n.long + '  ' + (n.T / N / 60).toFixed(1) + ' min  knocked ' + r(n.knock) + '  stood up ' + r(n.raise) + '  moves ' + JSON.stringify(n.M) + '  tricks ' + JSON.stringify(n.E));
}
`;
const out = src.slice(0, cut) + body + '`, ctx);'; const Module = require('module'), m = new Module(path.join(__dirname, 'area3bal.js')); m.filename = path.join(__dirname, 'area3bal.js'); m.paths = module.paths; m._compile(out, m.filename);
