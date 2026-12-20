// The Magistrate's laws, checked without drawing (plan 56, step 15). node tools/lawcheck.js [fights=40]
// 1. Whole fights with the auto-battle: he never breaks his own law, every law a fighter breaks is answered at once by the Sentence on
//    them, no fight gets stuck. 2. For each law that can be broken: break it on purpose and block the Sentence clean (the law is struck
//    for good), then miss it (Held: the next turn is lost). 3. The menu's word (mjAgainst) and what the fight does always agree.
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(__dirname, 'area2bal.js'), 'utf8'), head = src.slice(0, src.indexOf('vm.runInContext(`'));
const ctx0 = { require, process, console, __dirname, module: {} }; ctx0.OUT = null;
process.argv[3] = '';
vm.runInNewContext(head + '\nOUT = ctx;', ctx0); const ctx = ctx0.OUT; ctx.N = +process.argv[2] || 40;
vm.runInContext(`
const at = (kind, LV) => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp;
  for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; } return { kind, hp, hpMax: hp, stats: st }; };
const H = at('hero', 19), def = (o = {}) => Object.assign(withParty({ name: 'x', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp: H.hp, hpMax: H.hp, stats: H.stats }], enemies: [{ kind: 'magistrate', x: 452, y: FIGHT_Y }] }, ['mage', 'duelist'].map(k => at(k, 19)), ['archer', 'healer'].map(k => at(k, 19))), o);
let bad = 0; const no = (...m) => { bad++; console.log('  WRONG: ' + m.join(' ')); }, C = {}, up = k => { C[k] = (C[k] || 0) + 1; };
// why a sentence did not come, seen at the moment it was due
let why = ''; { const n0 = fightNextTurn; fightNextTurn = function (F) { const D = F.mjDue, u = mjOf(F); if (D) why = !u ? 'he is down' : F.mjObj ? 'objection' : mjWrit(F, 'pardon') || mjWrit(F, 'rest') ? 'written off' : u.broken ? 'dazed' : u.skip ? 'losing a turn' : fxHelpless(u) ? 'helpless' : D.u.down ? 'breaker down' : !F.units.includes(D.u) ? 'breaker left' : 'NO REASON'; return n0(F); }; }
// ---- 1
const wb0 = mjWritBest; let RND = 0; mjWritBest = function (F) { return RND ? F.mjPick.ids[(RND++ * 7 + 3) % F.mjPick.ids.length] : wb0(F); };          // (half the fights write any law, not the best one)
for (let s = 1; s <= N; s++) {
  RND = s % 2 ? 1 + s : 0;
  const F = makeFight(def(), { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill: 0.4 + 0.2 * (s % 3), auto: true }); let due = null, cur = [], prev = [], last = null, pick = 0;
  while (!F.over && F.t < 1500) {
    botStep(B); F.step();
    for (const e of F.events) {
      if (e.type === 'mjLaw') { if (!e.i) { prev = cur; cur = []; } cur.push(e.law); if (prev.includes(e.law)) no('the same law twice running', e.law, 's' + s); if (F.mjStruck.includes(e.law)) no('a struck law came back', e.law); up('law ' + e.law); up(F.mjLaws.length + ' laws up'); }
      if (e.type === 'mjWrit') { up('wrote ' + e.writ); cur = []; } if (e.type === 'recover' && mjIs(e.unit)) no('he was dazed', s);
      if (e.type === 'mjCracked') up('cracked'); if (e.type === 'mjHeld') up('held'); if (e.type === 'mjEye') up('eye'); if (e.type === 'mjBook') up('book out'); if (e.type === 'lost' && e.why === 'held') up('lost to Held');
      if (e.type === 'act' && mjIs(e.act.actor)) { const id = e.act.id; up(id); if (e.act.mjSigh) up('sighed');
        if (id !== 'mjLaw' && id !== 'mjSentence' && id !== 'mjObject' && id !== 'mjRuling') for (const W of F.mjLaws) { const h = MJ_LAWS[W.id].him; if (h && !h.includes(id)) no('he broke', W.id, 'with', id, 's' + s, F.t.toFixed(1), JSON.stringify(mjOf(F).fx), 'sigh', F.lastAct && F.lastAct.mjSigh, F.lastAct && F.lastAct.id, F.lastAct && F.lastAct.mjLaw, F.lastAct.then && F.lastAct.then.id); if (W.id === 'twice' && last === id) no('he repeated', id); } if (!['mjLaw', 'mjSentence', 'mjObject', 'mjRuling'].includes(id)) last = id;
        if (id === 'mjSentence') { if (!due || due.u !== e.act.target) no('a sentence for no one', s); due = null; } }
      if (e.type === 'act' && e.act.actor.side === 'hero' && due) { if (!['objection', 'written off', 'dazed', 'losing a turn', 'helpless', 'breaker down', 'he is down'].includes(why)) no('no sentence came for', due.law, 'seed', s, due.u.kind, 'on', F.units.includes(due.u), 'act', e.act.id, 'by', e.act.actor.kind, 'free', !!e.act.free, 'last', F.lastAct && F.lastAct.id, '| why:', why); due = null; }
    }
    if (F.mjDue) { due = F.mjDue; } F.events.length = 0;
  }
  if (!F.over) no('stuck, seed', s, F.phase, F.act && F.act.id); up(F.over);
}
console.log(Object.keys(C).sort().map(k => k + ' ' + C[k]).join(' · '));
// ---- 2
const run = (F, until, press) => { const T = F.t + 60; while (F.t < T && !F.over && !until()) { const a = F.act; if (a && !a.done) { const b = a.blows[a.bi]; if (b && !b.grade && b.input !== 'auto') { const mine = a.actor.side === 'hero', k = fightWants(b); if ((mine || press) && k !== 'string' && b.input !== 'hold' && F.t + 1 / 60 >= b.L && !b.pd) { b.pd = 1; F.press(k, b.L); } } } F.step(); } return F.t < T; };
const ready = F => () => F.phase === 'menu', menuOf = (F, kind) => { for (let i = 0; i < 40; i++) { if (!run(F, ready(F), true)) return false; if (F.turn.kind === kind && F.mjLaws.length) return true; const u = F.turn; F.choose({ cmd: 'brace' }); } return false; };
const TRY = { mend: ['mage', F => ({ cmd: 'item', item: 'potion', target: F.turn.id })], plain: ['hero', F => ({ cmd: 'skill', move: 'quickSlash', target: mjOf(F).id })], wait: ['hero', F => ({ cmd: 'skill', move: 'quickSlash', target: mjOf(F).id })], voice: ['hero', F => ({ cmd: 'attack', target: mjOf(F).id })], twice: ['hero', F => ({ cmd: 'attack', target: mjOf(F).id })], stay: ['hero', null] };
for (const id in TRY) for (const clean of [true, false]) {
  const F = makeFight(def({ mjForce: id }), { seed: 5, windows: 'normal' }), [who, pick] = TRY[id]; F.pouch = { potion: 3 }; mjOf(F).hpMax = mjOf(F).hp = 9e5;
  if (!menuOf(F, who)) { no(id, 'never got a turn'); continue; }
  for (const u of F.units) if (u.side === 'hero') { u.focus = FOCUS_MAX; u.hp = Math.round(u.hpMax * 0.98); }
  if (id === 'voice') F.mjVoice = 2; if (id === 'twice') F.turn.mem.mjLast = kitBasic(F.turn);
  let who1 = F.turn, ok, was = F.turn;
  if (id === 'stay') { const out = F.units.find(u => u.kind === 'duelist'), inn = F.bench[0]; who1 = inn; ok = F.swap(out, inn); }
  else { const c = pick(F), q = c.item ? { item: c.item } : { id: c.cmd === 'attack' ? kitBasic(F.turn) : c.move, m: MOVES[c.cmd === 'attack' ? kitBasic(F.turn) : c.move] }, w = mjAgainst(F, F.turn, q); if (w !== id) no(id, 'the menu does not know', JSON.stringify(q.id || q.item), w); ok = F.choose(c); }
  if (!ok) { no(id, 'refused'); continue; }
  if (!run(F, () => F.act && F.act.id === 'mjSentence', true)) { no(id, 'no sentence'); continue; }
  if (F.act.target !== who1) no(id, 'the wrong one was sentenced'); const X0 = who1.x, hp0 = who1.hp, n0 = mjOf(F).next; run(F, () => !F.act, clean);
  run(F, () => F.t > (F.lastAct.endT || 0) + 0.9 || F.phase === 'menu' && !(F.mjSlides || []).length, true); if (!who1.down && Math.abs(who1.x - X0) > 0.6) no(id, 'left out of place', who1.x, X0); if (clean !== F.mjStruck.includes(id)) no(id, clean ? 'not struck' : 'struck'); if (clean === !!who1.mjHeld) no(id, 'Held is wrong'); if (mjOf(F).next !== n0) no(id, 'his own turn moved');
  if (id === 'stay') { run(F, ready(F), true); if (F.turn !== was) no('the turn was not given back'); }
  let lost = false; if (!clean && !who1.down) { const E = []; run(F, () => { for (const e of F.events) if (e.type === 'lost' && e.unit === who1) lost = true; F.events.length = 0; if (F.phase === 'menu') F.choose({ cmd: 'brace' }); return lost; }, true); if (!lost) no(id, 'the turn was not lost'); }
  console.log((id + (clean ? ' clean' : ' missed')).padEnd(14), clean ? 'struck: ' + F.mjStruck : 'dmg ' + (hp0 - who1.hp) + ' of ' + who1.hpMax + ', turn lost: ' + lost);
}
// ---- 3: each law the party can write does what it says, for as long as it says
for (const id of MJ_WRIT_IDS) {
  const F = makeFight(def({ mjForce: 'voice' }), { seed: 11, windows: 'normal' }), u = mjOf(F); u.hpMax = u.hp = 9e5; for (const h of F.units) if (h.side === 'hero') h.hp = h.hpMax = 9e5;
  if (!menuOf(F, 'hero')) { no(id, 'never got a turn'); continue; }
  const hit = (a, b) => { MJ_NOW = F; return fightDamage(a, b, { str: 1 }, MOVES.mjOrder, 1); }, H = F.turn, d0 = hit(u, H), t0 = hit(H, u);
  u.stag = u.stagMax; u.broken = true; u.skip = true; F.choose({ cmd: 'brace' }); if (!run(F, () => F.mjPick, true)) { no(id, 'no pick'); continue; }
  if (u.broken || u.skip || u.stag) no(id, 'still dazed'); if (F.choose({ cmd: 'attack', target: u.id })) no(id, 'the pick can be skipped'); F.mjPick.ids = [id, 'x', 'y']; if (!F.choose({ cmd: 'mjWrit', id })) { no(id, 'refused'); continue; }
  const num = x => (x && x.dmg != null ? x.dmg : x), r = (a, b) => num(a) / num(b); if (id === 'half' && Math.abs(r(hit(u, H), d0) - 0.5) > 0.03) no('half is', r(hit(u, H), d0)); if (id === 'double' && Math.abs(r(hit(H, u), t0) - 2) > 0.06) no('double is', r(hit(H, u), t0));
  if (id === 'pardon' || id === 'rest') { F.mjVoice = 2; if (mjAgainst(F, F.living('hero')[0], { id: 'heroChain', m: MOVES.heroChain })) no(id, 'the menu still says it is against the law'); }
  if ((id === 'rest' || id === 'nolaw') && F.mjLaws.length) no(id, 'his laws stayed up');
  F.events.length = 0; let turns = 0, lost = 0, laws = 0, sent = 0; const gone = []; for (let k = 0; k < 60 * 400 && turns < 4 && !F.over; k++) { if (F.phase === 'menu' && !F.mjPick) { if (turns < 2 && F.mjVoice == null) F.mjVoice = 99; F.choose({ cmd: 'attack', target: u.id }) || F.choose({ cmd: 'brace' }); u.stag = 0; } F.step(); for (const e of F.events) { if (e.type === 'lost' && e.unit === u) { lost++; turns++; } if (e.type === 'act' && e.act.actor === u) { if (e.act.id === 'mjSentence') { if (F.mjWrits.length && id === 'pardon') sent++; } else if (e.act.id !== 'mjLaw') turns++; } if (e.type === 'mjLaw' && turns === 0) laws++; } if (!F.mjWrits.length && !gone.length) gone.push(turns); F.events.length = 0; }
  if (turns < 4) no(id, 'the fight stopped', F.phase); if ((id === 'rest') !== (lost === 1)) no(id, 'lost turns', lost); if (id === 'nolaw' && laws) no('nolaw: a law went up'); if (sent) no('pardon: a sentence came'); if (id !== 'rest' && gone[0] !== MJ_WRITS[id].n) no(id, 'lasted', gone[0], 'of his turns'); if (F.mjWrits.length) no(id, 'never ended');
  console.log(('wrote ' + id).padEnd(14), id === 'rest' ? 'his turns lost: ' + lost : 'lasted his turns: ' + gone[0]);
}
// ---- 4
// every rhythm of every move: its poses in order, its blows at least half a second apart, no two rhythms alike, never the same one twice running
for (const id of Object.keys(MJ_BEATS)) { const T = new Set();
  for (let i = 0; i < MJ_BEATS[id].length; i++) { const F = makeFight(def(), { seed: 5, windows: 'normal' }), u = mjOf(F); F.mjBeat = i; fightStart(F, u, id, F.living('hero')[0]); const a = F.act, K = a.move.lead.map(k => k[0]).concat(...a.blows.map(b => b.def.keys.map(k => b.L - a.t0 + k[0])));
    for (let j = 1; j < K.length; j++) if (K[j] < K[j - 1] - 1e-6) no(id, 'rhythm', i, 'poses out of order', K[j - 1].toFixed(2), K[j].toFixed(2));
    a.blows.forEach((b, j) => { if (j && b.L - a.blows[j - 1].L < 0.5) no(id, 'rhythm', i, 'blows too close'); if (!(b.open < b.L)) no(id, 'rhythm', i, 'press never opens'); }); T.add(a.blows.map(b => (b.L - a.t0).toFixed(2)).join(' ')); }
  if (T.size < MJ_BEATS[id].length) no(id, 'two rhythms alike'); console.log(id.padEnd(14), [...T].join('  |  '));
  const F = makeFight(def(), { seed: 9, windows: 'normal' }), a = { actor: mjOf(F), id }; let w = -1; for (let k = 0; k < 60; k++) { mjBeat(F, a); const n = a.actor.mem.mjBt[id]; if (n === w) no(id, 'the same rhythm twice running'); w = n; } }
console.log(bad ? bad + ' wrong' : 'all right');
process.exitCode = bad ? 1 : 0;
`, ctx);
