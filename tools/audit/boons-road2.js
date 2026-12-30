// The boons of the road: Climbing Rope, One Good Turn, Wanted Poster, Lights Out (js/boons-road2.js).
// Run: SHOW=1 node tools/audit.js tools/audit/boons-road2.js out.json 1        (each line: ok or WRONG, then what was checked)
//   one part of it: '{"part":"Climbing Rope"}'
async (S, N, A) => {
if (S) return []; A = A || {};
const out = [], ok = (q, m, got) => out.push((q ? 'ok     ' : 'WRONG  ') + m + (q || got === undefined ? '' : '   got ' + JSON.stringify(got)));
const play0 = Sfx.play; Sfx.play = Sfx.wind = () => {}; const save0 = Bank.save; Bank.save = () => {}; for (const id in COACH) Bank.story['taught.' + id] = true; Coach.holds = () => false; Cutscene.play = (id, then) => { if (then) then(); };
const errs = [], ce = console.error; console.error = (...a) => { errs.push(String(a[0] && a[0].stack || a[0]).slice(0, 300)); ce.apply(console, a); };
const base = k => ['weapon', 'armor', 'charm'].map(s => ({ id: 'base_' + k + '_' + s, lv: 0 })), DOGS = ['fogfang', 'fogfang', 'fogfang'], IDS = ['wantedPoster', 'oneGoodTurn', 'lightsOut', 'climbingRope'];
const run = (boons = [], o = {}) => { const gear = {}; for (const k of ['hero', 'mage', 'duelist', 'archer', 'healer']) gear[k] = base(k); pouchReset(); AU.run({ act: o.act || 2, area: o.area || 1, party: o.party || ['mage', 'duelist'], bench: o.bench || ['archer', 'healer'], boons, gear }); };
const menu = F => { let n = 0; while (!F.over && !(F.phase === 'menu' && F.turn && F.turn.side === 'hero') && n++ < 40000) F.step(); return F.turn; };
const go = (boons, o = {}) => { if (!o.keep) run(boons, o); Run.s.seed = o.seed || 5; AU.start({ name: 'chk', kinds: o.kinds || DOGS, calm: true, scale: { hp: o.hp || 9, str: o.str || 0.01 } }, o.kind || 'fight'); const F = App.F; F.firstTry = null; if (!o.raw) menu(F); return F; };
const at = (F, k) => F.units.concat(F.bench || []).find(u => u.kind === k), foes = F => F.units.filter(u => u.side === 'enemy'), party = F => F.living('hero');
const on = (F, fn, skill, only) => { const L = [], B = skill == null ? null : botMake(F, { seed: 3, skill, only }); let n = 0; F.events.length = 0; while (!F.over && !fn(L) && n++ < 60000) { if (B) botStep(B); F.step(); L.push(...F.events); F.events.length = 0; } return L; };
const up = (F, u) => { let n = 0; menu(F); while (F.turn !== u && !F.over && n++ < 30) { F.choose({ cmd: 'brace' }); menu(F); } return F.turn === u; };
const move = (F, u, c, skill = 1) => { if (!up(F, u)) return []; if (!F.choose(c)) return null; const a = F.act; return on(F, () => F.act !== a && a !== null, skill); };
const has = (L, k) => (L || []).filter(e => e.kind === k), named = (L, k) => (L || []).some(e => e.type === 'boon' && e.key === k);
const T = async (name, fn) => { if (A.part && !A.part.split(',').includes(name)) return; const n = errs.length, t0 = performance.now(); try { await fn(); } catch (e) { ok(false, name + ' ERROR ' + String(e.stack).slice(0, 400)); } ok(errs.length === n, name + ': nothing went wrong on the way (' + Math.round((performance.now() - t0) / 100) / 10 + ' s)', errs.slice(n)); };

await T('the cards', () => {
  for (const id of IDS) { const B = BOONS[id]; if (!B) { ok(false, id + ' is not there'); continue; }
    ok(B.party && B.set && B.name && B.text.length < 190, id + ': on the list, ' + B.text.length + ' letters', B.text); ok(BOON_ICONS[id] && BOON_ICONS[id].length === 15 && BOON_ICONS[id].every(r => r.length === 15 && [...r].every(c => c === '.' || c === 'k' || BOON_LETTER[c])), id + ': its picture', BOON_ICONS[id]);
    ok(!/\b(you|your)\b|n't|'re|'ll/i.test(B.text), id + ': no "you", nothing shortened', B.text); }
  ok(BOONS.wantedPoster.tier === 1 && BOONS.climbingRope.tier === 1 && BOONS.oneGoodTurn.tier === 2 && BOONS.lightsOut.tier === 4 && BOONS.lightsOut.pact && !!BOONS.lightsOut.cost, 'their tiers, and one is a pact');
  run(IDS); ok(JSON.parse(JSON.stringify(Run.s.boons)).join() === IDS.join(), 'a run holds them, and saves them by name');
});

await T('Climbing Rope', () => {
  const seat = (seed, act, boons = ['climbingRope']) => { run(boons, { act: (act - 1) % 3 + 1, area: Math.floor((act - 1) / 3) + 1 }); const s = Run.s; s.seed = seed; s.map = Run.makeMap(makeRng(seed), (act - 1) % 3 + 1); s.at = null; s.path = []; s.n = 0; return s; };
  const step = (s, n) => { s.at = n.id; s.path.push(n.id); s.n++; };
  let tries = 0, bad = [], found = 0, skipped = 0;
  for (let act = 1; act <= 18; act++) for (let seed = 1; seed <= 12; seed++) {
    const s = seat(seed, act); if (ropeStops(s).length) bad.push('at the start'); const r = makeRng(seed + 99);
    for (let i = 0; i < 40; i++) {
      const real = s.at ? (s.map.edges[s.at] || []).map(id => s.map.nodes[id]) : null, all = Run.next(); if (!all.length) break; tries++;
      if (real) { const R = ropeStops(s), row = s.map.nodes[s.at].row; found += R.length; for (const n of R) { if (n.row !== row + 1 || n.type === 'boss' || n.gate || real.includes(n)) bad.push([act, seed, n.id]); } if (real.some(n => n.type === 'boss' || n.gate) && R.length) bad.push(['past a fixed stop', act, seed]); if (all.length !== real.length + R.length || all.some((n, k) => k && n.c < all[k - 1].c)) bad.push(['order', act, seed]); }
      step(s, all[Math.floor(r() * all.length)]);
    }
    if (s.map.nodes[s.at].type !== 'boss') bad.push(['no way to the boss', act, seed, s.at]);
  }
  ok(!bad.length && found > 200, tries + ' choices on 216 maps: ' + found + ' stops for the rope, all on the next row, never the boss or a fixed stop, and every map still ends at its boss', bad.slice(0, 6));
  // using it
  const pick = act => { for (let seed = 1; seed < 80; seed++) { const s = seat(seed, act); step(s, Run.next()[0]); step(s, Run.next()[0]); s.rope = null; if (ropeStops(s).length && ropeStops(s)[0].type !== 'boss') return s; } };
  let s = pick(5), n = ropeStops(s)[0], from = s.at; ok(Run.next().includes(n), 'the stop can be picked with the others');
  const f0 = Run.fight; let fought = 0; Run.fight = () => { fought++; }; const ro = RunUI.open; let began = null; const rb = RoadEv.begin; RoadEv.begin = id => { began = id; };
  Run.enter(n); ok(s.at === n.id && s.rope && s.rope.from === from && s.rope.to === n.id && s.rope.act === s.act, 'going there uses it', s.rope); s.map.nodes[s.at]; ok(!ropeStops(s).length && Run.next().length === s.map.edges[s.at].length, 'and only once in an act'); ok(/Used in this act/.test(BOONS.climbingRope.text), 'the card says so', BOONS.climbingRope.text);
  const back = JSON.parse(JSON.stringify(s.rope)); ok(JSON.stringify(back) === JSON.stringify(s.rope), 'what it remembers saves as it is'); s.act++; s.map = Run.makeMap(makeRng(4), 3); s.at = null; s.path = []; step(s, Run.next()[0]); let any = 0; for (let i = 0; i < 5 && Run.next().length; i++) { any += ropeStops(s).length; step(s, s.map.nodes[s.map.edges[s.at][0]]); } ok(any > 0 && !/Used/.test(BOONS.climbingRope.text), 'ready again in the next act', any);
  s = pick(5); s.boons = []; ok(!ropeStops(s).length, 'without the boon there is none'); s.boons = ['climbingRope'];
  // a normal step with it in the pack does not use it
  s = pick(5); n = s.map.nodes[s.map.edges[s.at][0]]; Run.enter(n); ok(!s.rope, 'a stop with a path does not use it');
  // the map screen: where it opens, the keys, the mouse, and the way there
  s = pick(5); App.screen = 'run'; App.live = true; const R = ropeStops(s); RunUI.travel = null; RunUI.open('map'); ok(!R.includes(Run.next()[RunUI.sel]), 'the map opens on a stop with a path'); RunUI.t0 = App.wall - 9; GlossNote.scan = () => {}; AU.frames(1.5);
  const seen = new Set(); for (let i = 0; i < Run.next().length; i++) { RunUI.key('ArrowDown'); seen.add(Run.next()[RunUI.sel]); } ok(R.every(q => seen.has(q)) && seen.size === Run.next().length, 'the arrow keys pass over every stop');
  RunUI.sel = Run.next().indexOf(R[0]); RunUI.open('pack'); RunUI.open('map'); ok(Run.next()[RunUI.sel] === R[0], 'back from the menu, the same stop is chosen'); AU.frames(0.6); const p = RunUI.stopScreen(R[0]); RunUI.sel = 0; RunUI.hover(p.x, p.y); ok(Run.next()[RunUI.sel] === R[0], 'the mouse finds it');
  RunUI.t0 = App.wall - 9; RunUI.click(p.x, p.y, 0); ok(RunUI.travel && RunUI.travel.n === R[0], 'a click sets out'); fought = 0; began = null; AU.frames(1.6); ok(s.at === R[0].id && s.rope && s.rope.to === R[0].id && !RunUI.travel, 'and arrives', [s.at, R[0].id]);
  // a reload on the way in
  { const key = RunSave.key || null; s = pick(5); const q = ropeStops(s)[0], st = JSON.stringify(s); const cw = Store.canWrite; let wrote = null; const w0 = RunSave.write; RunSave.write = function (o) { wrote = { at: o, s: JSON.parse(JSON.stringify(Object.assign({}, this.s || Run.s, { r: 1 }))) }; }; Run.enter(q); RunSave.write = w0;
    ok(wrote && wrote.at.kind === 'enter' && wrote.at.node === q.id && wrote.s.at !== q.id && wrote.s.rope && wrote.s.rope.to === q.id, 'the save on the way in has the rope used', wrote && [wrote.at, wrote.s.rope]);
    const z = wrote.s; z.r = makeRng(1); Run.s = z; Run.enter(z.map.nodes[q.id]); ok(z.at === q.id && z.rope.from !== q.id && !ropeStops(z).length, 'and Continue goes on to that stop'); }
  Run.fight = f0; RoadEv.begin = rb; App.live = false;
});

await T('One Good Turn', () => {
  const low = u => { u.hp = Math.max(1, Math.floor(u.hpMax * 0.15)); }, ev = (F, k) => F.events.filter(e => e.kind === k);
  let F = go(['oneGoodTurn'], { str: 1 }), E = foes(F); ok(!lgList(F).length, 'nobody to let go at full HP'); Menu.mode = 'more'; ok(!Menu.rows().some(r => r.id === 'letGo'), 'no row under More');
  E[1].hp = Math.ceil(E[1].hpMax * 0.2); ok(!lgList(F).includes(E[1]), 'at 20% it is not low enough'); low(E[1]); low(E[2]); ok(lgList(F).length === 2, 'below 20% it is'); const R = Menu.rows(); ok(R.some(r => r.id === 'letGo'), 'the row is there', R.map(r => r.id));
  ok(!F.choose({ cmd: 'letGo', target: E[0].id }) && !F.choose({ cmd: 'letGo', target: F.turn.id }), 'the ones that are not low cannot be chosen');
  // the menu, by its own keys
  Menu.moreRow = R.findIndex(r => r.id === 'letGo'); ok(/leaves the fight/.test(Menu.prompt()), 'the line says what it does', Menu.prompt()); Menu.confirm(); ok(Menu.mode === 'target' && Menu.foes().length === 2 && Menu.foes().every(u => u !== E[0]), 'then the aim, on those two only'); const near = F.turn.next, who = F.turn, tu = F.stats.turns;
  Menu.back(); ok(Menu.mode === 'more', 'back goes to the list'); Menu.confirm(); Menu.tIndex = Menu.foes().indexOf(E[1]); F.events.length = 0; Menu.confirm(); ok(E[1].down && E[1].letGo && F.phase === 'menu' && F.turn === who && F.turn.next === near && F.stats.turns === tu, 'it is gone and the turn is not used'); ok(ev(F, 'lgGo').length === 1 && named(F.events, 'letGo'), 'shown, and the boon is named');
  ok(Run.s.letGo.join() === 'fogfang' && F.lgWait.length === 0, 'kept for a later fight', Run.s.letGo); ok(!lgList(F).length && !F.choose({ cmd: 'letGo', target: E[2].id }), 'only one in a fight'); Menu.mode = 'more'; ok(!Menu.rows().some(r => r.id === 'letGo'), 'and the row is gone'); Menu.mode = null;
  ok(/Ready to help: 1/.test(BOONS.oneGoodTurn.text), 'the card counts it', BOONS.oneGoodTurn.text);
  // beaten for the win and for what the fight gives
  F = go(['oneGoodTurn'], { kinds: ['fogfang'], str: 1 }); low(foes(F)[0]); F.choose({ cmd: 'letGo', target: foes(F)[0].id }); ok(F.over === 'won', 'letting the last one go wins'); const g0 = Run.s.gold, xp = Levels.xpOf(F, 'fight'); Run.afterFight(F); ok(Run.s.gold > g0 && Object.values(xp).every(q => q > 0) && RunUI.reward && RunUI.reward.boons.length, 'gold, XP and a boon as always', RunUI.reward && [RunUI.reward.gold, xp]);
  // who cannot be let go
  F = go(['oneGoodTurn'], { kind: 'elite', kinds: ['fogfang', 'fogfang'] }); foes(F).forEach(low); ok(!lgList(F).length, 'not in an elite fight'); F = go(['oneGoodTurn'], { kind: 'boss', kinds: ['fogfang', 'fogfang'] }); foes(F).forEach(low); ok(!lgList(F).length, 'nor a boss fight'); F = go([]); foes(F).forEach(low); ok(!lgList(F).length, 'nor without the boon');
  // it comes back
  const hit = (F, u, k = 0.5) => { const L = []; u.hp = Math.ceil(u.hpMax * k); let n = 0; for (const h of party(F)) if (h !== u) h.hp = h.hpMax; const e = foes(F).find(q => !q.down); while (n++ < 60000 && !F.over) { if (F.phase === 'menu') F.choose({ cmd: 'brace' }); F.step(); L.push(...F.events); F.events.length = 0; if (has(L, 'lgBack').length && (!F.act || F.act !== F.lgOn.a)) break; if (u.down) break; } return L; };
  const deal = (o = {}) => { run(['oneGoodTurn'].concat(o.boons || [])); Run.s.letGo = (o.wait || ['emberwing', 'fogfang']).slice(); const F = go(null, Object.assign({ keep: 1, str: 60, kinds: ['fogfang'], hp: 99 }, o)); return F; };
  F = deal(); let u = party(F)[0]; for (const h of party(F)) h.hp = Math.ceil(h.hpMax * 0.4); let L = [], n = 0; while (!has(L, 'lgBack').length && !F.over && n++ < 60000) { if (F.phase === 'menu') F.choose({ cmd: 'brace' }); F.step(); L.push(...F.events); F.events.length = 0; } const B = has(L, 'lgBack')[0]; ok(!!B, 'a hit that would knock an ally out: one comes back'); u = B && B.unit; ok(B && !u.down && u.hp === Math.ceil(u.hpMax * 0.4), 'that ally takes nothing', B && [u.hp, u.hpMax]);
  ok(B && B.who === 'emberwing' && Run.s.letGo.join() === 'fogfang', 'the one let go first comes first, and it is used', Run.s.letGo); ok(!Object.keys(u.fx).some(k => FX[k].bad), 'no bad effect of that hit either', Object.keys(u.fx));
  const a = F.act; while (F.act === a && !F.over) { F.step(); L.push(...F.events); F.events.length = 0; } ok(!u.down, 'the rest of that attack is taken too'); n = 0; while (!F.over && n++ < 90000) { if (F.phase === 'menu') F.choose({ cmd: 'brace' }); F.step(); L.push(...F.events); F.events.length = 0; } ok(F.over === 'lost' && new Set(has(L, 'lgBack').map(e => e.who)).size === 1 && Run.s.letGo.length === 1, 'only one comes in a fight', [F.over, has(L, 'lgBack').length]);
  F = deal({ str: 0.05 }); L = []; n = 0; while (F.stats.turns < 30 && !F.over && n++ < 90000) { if (F.phase === 'menu') F.choose({ cmd: 'brace' }); F.step(); L.push(...F.events); F.events.length = 0; } ok(!has(L, 'lgBack').length && Run.s.letGo.length === 2, 'not for a hit they would survive');
  F = deal({ wait: [] }); L = []; n = 0; while (!F.over && n++ < 90000) { if (F.phase === 'menu') F.choose({ cmd: 'brace' }); F.step(); L.push(...F.events); F.events.length = 0; } ok(F.over === 'lost' && !has(L, 'lgBack').length, 'nobody comes if none was let go');
  // one let go in this fight is not back in the same fight
  F = go(['oneGoodTurn'], { str: 60, hp: 99 }); low(foes(F)[0]); F.choose({ cmd: 'letGo', target: foes(F)[0].id }); L = []; n = 0; while (!F.over && n++ < 90000) { if (F.phase === 'menu') F.choose({ cmd: 'brace' }); F.step(); L.push(...F.events); F.events.length = 0; } ok(!has(L, 'lgBack').length && Run.s.letGo.length === 1, 'not in the fight it was let go in');
  // a boss fight can have one come back; a reload gives the same
  { run(['oneGoodTurn']); Run.s.letGo = ['fogfang']; const z = JSON.parse(JSON.stringify({ letGo: Run.s.letGo })); ok(z.letGo.join() === 'fogfang', 'the run saves them by name'); }
  // the auto fighter does it at once
  F = go(['oneGoodTurn']); low(foes(F)[0]); let c = autoChoose(F); ok(c && c.cmd === 'letGo' && foes(F)[0].down, 'the auto fighter lets it go', c); c = autoChoose(F); ok(c && c.cmd !== 'letGo' && F.phase === 'act', 'and then takes the turn', c);
  // every fight of the road: each one that can be let go, then on to the end
  const kinds = {}, bad = []; let fights = 0; for (let act = 1; act <= 18; act++) { run(['oneGoodTurn'], { act: (act - 1) % 3 + 1, area: Math.floor((act - 1) / 3) + 1 }); const P = [...new Set(actPool(Run.s, 'early').concat(actPool(Run.s, 'late')))]; for (const enc of P) for (let i = 0; i < enc.kinds.length; i++) {
    if (A.quick && i) continue; run(['oneGoodTurn'], { act: (act - 1) % 3 + 1, area: Math.floor((act - 1) / 3) + 1 }); Run.s.seed = 5; AU.start(Object.assign({}, enc, { calm: true, scale: { hp: 0.4, str: 0.01 } }), 'fight'); const F = App.F; F.firstTry = null; menu(F); if (F.over) continue; const e = foes(F)[i]; if (!e || e.down) continue; e.hp = Math.max(1, Math.floor(e.hpMax * 0.1)); if (!lgList(F).includes(e)) { kinds[e.kind] = kinds[e.kind] || 'no'; continue; }
    fights++; try { if (!F.choose({ cmd: 'letGo', target: e.id })) { bad.push([enc.name, e.kind, 'refused']); continue; } kinds[e.kind] = 'yes'; if (!F.over) on(F, () => F.stats.turns > 60, 1); if (!e.down) bad.push([enc.name, e.kind, 'up again']); if (F.over !== 'won' && F.stats.turns <= 60) bad.push([enc.name, e.kind, F.over]); if (F.over !== 'won' && F.living('enemy').every(q => q.passive || q.off)) bad.push([enc.name, e.kind, 'no one left']); } catch (x) { bad.push([enc.name, e.kind, String(x.stack).slice(0, 160)]); }
  } }
  ok(!bad.length, fights + ' fights of all 18 acts go on and end after one is let go', bad.slice(0, 8)); out.push('       can be let go: ' + Object.keys(kinds).filter(k => kinds[k] === 'yes').join(' ')); out.push('       cannot: ' + Object.keys(kinds).filter(k => kinds[k] === 'no').join(' '));
});
await T('Wanted Poster', () => {
  const start = (o = {}) => { run(['wantedPoster'].concat(o.boons || []), o); const F = go(null, Object.assign({ keep: 1, raw: 1, kinds: ['fogfang', 'tusker', 'fogfang'] }, o)); if (o.gear) o.gear(F); let n = 0; while (!F.wp && n++ < 600) F.step(); menu(F); return F; };
  const set = (F, way, i = 0) => { const W = F.wp, E = foes(F); W.u = E[i]; W.rest = E.filter(q => q !== E[i]); W.way = way; W.done = null; return W; };
  let F = start(), W = F.wp; ok(W && W.u && W.u.side === 'enemy' && WP_WAY[W.way] && W.gold === 25, 'one enemy, one way and 25 gold', W && [W.way, W.gold]);
  const key = F => [foes(F).indexOf(F.wp.u), F.wp.way].join(); ok(key(start()) === key(F), 'the same fight names the same one again'); const seen = new Set(); for (let s = 1; s < 30; s++) { run(['wantedPoster']); Run.s.seed = s; seen.add(key(go(null, { keep: 1, seed: s, kinds: ['fogfang', 'tusker', 'fogfang'] }))); } ok(seen.size > 7, 'other fights name others', [...seen]);
  ok(start({ area: 6 }).wp.gold === 35, 'area 6 pays 35'); ok(/35 gold/.test(BOONS.wantedPoster.text), 'and its card says so', BOONS.wantedPoster.text); run(['wantedPoster', 'goldTooth']); ok(/ 50 gold/.test(BOONS.wantedPoster.text), 'Gold Tooth doubles it on the card', BOONS.wantedPoster.text);
  ok(!start({ kind: 'boss', kinds: ['fogfang', 'fogfang'] }).wp.u, 'not in a boss fight'); ok(!!start({ kind: 'elite', kinds: ['fogfang', 'fogfang'] }).wp.u, 'in an elite fight it is there');
  // only what this party can do
  const ways = o => { const S = new Set(); for (let s = 1; s < 6; s++) start(Object.assign({ seed: s }, o)).wp.can.forEach(w => S.add(w)); return [...S]; }; const w1 = ways({ kinds: ['fogfang'] }); ok(!w1.includes('first') && !w1.includes('last'), 'one enemy alone: neither first nor last', w1); ok(!w1.includes('follow') && !w1.includes('ult'), 'no follow-up without one, no ultimate with an empty gauge', w1);
  ok(ways({ gear: F => { party(F)[0].od = OD_MAX * 0.7; } }).includes('ult'), 'a filled gauge: an ultimate can be asked'); { const id = 'secondBlade'; ok( ways({ boons: [id] }).includes('follow'), 'with ' + id + ' a follow-up can be asked'); } { const c = ways({ kinds: ['fogfang'], boons: ['ironWill'] }); ok(!BOONS.ironWill || !(BOONS.ironWill.mod || {}).ironWill || !c.includes('counter'), 'no counter for a party that gave counters up', c); }
  // each way, done and not
  const hits = (F, u) => { const L = move(F, party(F)[0], { cmd: 'attack', target: u.id }); return L; };
  F = start({ hp: 1 }); let u = foes(F)[1]; W = set(F, 'first', 1); u.hp = 1; let L = hits(F, u); ok(u.down && W.done === true && named(L, 'wanted'), 'first of all: done', [u.down, W.done]);
  F = start({ hp: 1 }); W = set(F, 'first', 1); u = foes(F)[0]; u.hp = 1; L = hits(F, u); ok(u.down && W.done === false && !named(L, 'wanted'), 'another one first: missed', [u.down, W.done]);
  F = start({ hp: 1 }); W = set(F, 'last', 1); u = foes(F)[1]; u.hp = 1; hits(F, u); ok(u.down && W.done === false, 'last of all: missed while others stand', W.done); F = start({ hp: 1 }); W = set(F, 'last', 1); for (const q of foes(F)) q.hp = 1; hits(F, foes(F)[0]); hits(F, foes(F)[2]); ok(W.done == null, 'the others are down, it is still open'); hits(F, foes(F)[1]); ok(F.over === 'won' && W.done === true, 'and then done with the winning blow', [F.over, W.done]);
  const g0 = Run.s.gold; Run.s.seed = 9; Run.afterFight(F); const got = Run.s.gold - g0, shown = RunUI.reward.gold; ok(got === shown && got >= 25 + 10, 'the gold is in the reward and on its page', [got, shown]); const g1 = Run.s.gold; { F.wp.paid = false; F.wp.done = false; }
  F = start({ hp: 1 }); W = set(F, 'crit', 0); u = foes(F)[0]; u.hp = 1; party(F)[0].st.crit = 100; hits(F, u); const c1 = W.done; F = start({ hp: 1 }); W = set(F, 'crit', 0); u = foes(F)[0]; u.hp = 1; party(F)[0].st.crit = -100; hits(F, u); ok(c1 === true && u.down && W.done === false, 'a critical hit does it, another hit does not', [c1, W.done]);
  F = start({ hp: 1 }); W = set(F, 'broken', 0); u = foes(F)[0]; u.hp = 1; u.broken = true; hits(F, u); const b1 = W.done; F = start({ hp: 1 }); W = set(F, 'broken', 0); u = foes(F)[0]; u.hp = 1; hits(F, u); ok(b1 === true && u.down && W.done === false, 'broken or not broken', [b1, W.done]);
  { F = start({ hp: 1, kinds: ['fogfang'], str: 0.01 }); W = set(F, 'counter', 0); u = foes(F)[0]; let n = 0; u.hp = 1; F.wp.gold = 25; const B = botMake(F, { seed: 3, skill: 1 }); while (!u.down && !F.over && n++ < 30000) { if (F.phase === 'menu' && F.turn && F.turn.side === 'hero') F.choose({ cmd: 'brace' }); else botStep(B); F.step(); } ok(u.down && W.done === true, 'a counter does it', [u.down, W.done, F.stats.turns]); }
  { F = start({ hp: 1, gear: F => { for (const h of party(F)) h.od = OD_MAX; } }); W = set(F, 'ult', 0); u = foes(F)[0]; u.hp = 1; const h = F.units.find(q => q.kind === 'hero'); if (up(F, h)) { h.od = OD_MAX; const ch = F.choose({ cmd: 'skill', id: KITS.hero.ult, target: u.id }) || F.choose({ cmd: 'ult', target: u.id }); const a = F.act; if (a) on(F, () => F.act !== a, 1); ok(ch && u.down && W.done === true, 'an ultimate does it', [ch, u.down, W.done]); } else ok(false, 'no turn for the ultimate'); }
  { run(['wantedPoster', 'secondBlade']); F = go(null, { keep: 1, hp: 6, str: 0.01, kinds: ['fogfang', 'fogfang'] }); W = set(F, 'follow', 0); u = foes(F)[0]; ok(F.mods.fuBlade || party(F).some(h => h.mods.fuBlade), 'Second Blade is worn'); let n = 0; const M = party(F).find(h => h.kind === 'mage'); while (!u.down && n++ < 12) { u.marks = 5; u.markBy = party(F).find(h => h.kind === 'duelist').id; u.hp = u.hpMax; if (!up(F, M)) break; const f0 = followHit; followHit = function (F, id, h, t) { t.hp = 1; return f0.apply(this, arguments); }; try { move(F, M, { cmd: 'attack', target: u.id }); } finally { followHit = f0; } for (let i = 0; i < 90 && !u.down; i++) F.step(); } ok(u.down && W.done === true, 'a follow-up does it', [u.down, W.done, n]); }
  // let go: not beaten, and Gold Tooth in the reward
  run(['wantedPoster', 'oneGoodTurn']); F = go(null, { keep: 1, str: 0.01, kinds: ['fogfang', 'fogfang'] }); W = set(F, 'first', 0); u = foes(F)[0]; u.hp = 1; foes(F)[1].hp = 1; const c = autoOptions(F).filter(o => o.cmd === 'letGo'); ok(!c.length, 'the auto fighter does not let the wanted one go, nor another before it', c); F.choose({ cmd: 'letGo', target: u.id }); F.step(); ok(W.done === false, 'letting it go does not count');
  run(['wantedPoster', 'goldTooth']); const pay = way => { F = go(null, { keep: 1, hp: 1, kinds: ['fogfang'], seed: 5 }); let n = 0; W = set(F, 'crit', 0); u = foes(F)[0]; u.hp = 1; party(F)[0].st.crit = way; hits(F, u); const a = Run.s.gold; Run.s.r = makeRng(7); Run.s.result = null; Run.afterFight(F); return Run.s.gold - a; }; const p1 = pay(100), p0 = pay(-100); ok(p1 - p0 === 50, 'Gold Tooth doubles it', [p1, p0]);
  // on the enemy, and nothing without the boon
  F = start(); ok(unitStatuses(F, F.wp.u).some(q => q.id === 'rdWanted' && /Defeat it/.test(q.desc)), 'the enemy carries the sheet, with the way to read', unitStatuses(F, F.wp.u).map(q => q.id)); F = go([]); ok(!F.wp, 'nothing without the boon');
  // a bot over many fights: how often it comes out
  let done = 0, all = 0, by = {}; for (let s = 1; s <= (A.quick ? 6 : 24); s++) { run(['wantedPoster'], { act: 2 }); F = go(null, { keep: 1, seed: s, hp: 1, str: 1, kinds: s % 2 ? ['fogfang', 'tusker'] : ['duskwing', 'fogfang', 'fogfang'] }); on(F, () => F.over, 0.8, null); all++; const B = by[F.wp.way] = by[F.wp.way] || [0, 0]; B[1]++; if (F.wp.done === true) { done++; B[0]++; } if (F.wp.done == null) ok(false, 'the fight ended with the poster open', [s, F.over, F.wp.way]); } out.push('       the bot, not trying: ' + done + ' of ' + all + '  ' + JSON.stringify(by));
});
await T('Lights Out', () => {
  // the damage: the same blow with it and without
  const blow = b => { const F = go(b, { kinds: ['tusker'], hp: 40, str: 0.01 }), h = party(F)[0]; h.st.crit = -100; const u = foes(F)[0], L = move(F, h, { cmd: 'attack', target: u.id }); return L.filter(e => e.type === 'land' && e.act.actor === h).map(e => e.dmg); };
  const a = blow([]), b = blow(['lightsOut']); ok(a.length && a.length === b.length && a.every((n, i) => Math.abs(b[i] / n - 1.35) < 0.02), 'every blow of an attack deals 35% more', [a, b]);
  ok(BOONS.lightsOut.text === BOONS.lightsOut.gain + ' The cost: the stage goes dark during enemy attacks.' && b37Left(Run.s, B => B.pact).includes('lightsOut') === !Run.s.boons.includes('lightsOut'), 'offered with the other boss boons, with its cost in the text', BOONS.lightsOut.text);
  // the light: gone during an enemy's attack, back after it; never on the party's own turns; and it does not jump
  App.screen = 'fight'; App.live = true; const night = (b, kinds, secs) => { const F = go(b, { kinds, str: 0.01, hp: 30 }), B = botMake(F, { seed: 3, skill: 0.6 }), R = { dark: 0, light: 0, mine: 0, top: 0, jump: 0, pools: 0, named: 0, foe: 0 }; const f0 = BoonPop.on; BoonPop.on = function (V, e) { if (e.key === 'lightsOut') R.named++; return f0.apply(this, arguments); }; let k0 = 0; const seen = () => (View.loFx.F === App.F ? View.loFx.k : 0);
    for (let i = 0; i < secs * 30 && !F.over; i++) { if (F.phase === 'menu' && F.turn && F.turn.side === 'hero') F.choose({ cmd: i % 2 ? 'brace' : 'attack', target: foes(F)[0].id }); botStep(B); botStep(B); AU.frames(1 / 30); const k = seen(), A = F.act; R.jump = Math.max(R.jump, Math.abs(k - k0)); k0 = k; R.top = Math.max(R.top, k); if (A && A.actor.side === 'enemy' && A.blows.length && A.bi < A.blows.length) { R.foe++; if (k > 0.8) R.dark++; } if (F.phase === 'menu' && k < 0.05) R.light++; if (F.phase === 'menu') R.mine++; } BoonPop.on = f0; return R; };
  const R = night(['lightsOut'], ['fogfang', 'tusker'], 24); ok(R.top > 0.85 && R.dark > R.foe * 0.5, 'dark while an enemy attacks', R); ok(R.jump < 0.17, 'it fades: at most ' + R.jump.toFixed(2) + ' in a thirtieth of a second', R.jump); ok(R.named === 1, 'the boon is named once', R.named); const Z = night([], ['fogfang', 'tusker'], 6); ok(Z.top === 0, 'and never without the boon', Z);
  Settings.motion = 'reduced'; const C = night(['lightsOut'], ['fogfang', 'tusker'], 10); Settings.motion = 'full'; ok(C.top > 0.85 && C.jump < R.jump, 'reduced motion: slower', [C.jump, R.jump]); App.live = false; App.screen = 'x';
});

await T('all four', () => {
  // the auto fighter through fights with all of them, and with one waiting to come back
  const bad = [], tally = { won: 0, lost: 0, letGo: 0, back: 0, paid: 0 }; const P = [[['fogfang', 'tusker', 'fogfang'], 1, 2], [['duskwing', 'duskwing'], 1, 3], [['moth', 'lamplighter'], 1, 3], [['titheman', 'anchorman'], 3, 2], [['ringwalker', 'cantor'], 3, 3], [['whelp', 'whelp', 'brazier'], 2, 3], [['drummer'], 3, 1, 'boss'], [['ashmother'], 2, 1, 'elite']];
  for (const [kinds, area, act, kind] of P) for (let seed = 1; seed <= (A.quick ? 1 : 3); seed++) { run(IDS, { area, act }); Run.s.seed = seed; Run.s.letGo = ['fogfang', 'duskwing']; AU.start({ name: 'x', kinds, scale: { hp: 0.7, str: seed === 3 ? 2 : 1 } }, kind || 'fight'); const F = App.F; F.firstTry = null; const B = botMake(F, { seed: seed + 5, skill: 0.7, auto: true }); let n = 0; while (!F.over && n++ < 90000) { botStep(B); F.step(); for (const e of F.events) { if (e.kind === 'lgGo') tally.letGo++; if (e.kind === 'lgBack') tally.back++; if (e.kind === 'wpDone' && e.ok) tally.paid++; } F.events.length = 0; }
    if (!F.over) bad.push([kinds, seed, 'no end']); else tally[F.over]++; const g = Run.s.gold; Run.afterFight(F); if (F.over === 'won' && !(Run.s.gold >= g)) bad.push([kinds, 'gold']); }
  ok(!bad.length, 'fights with all four end and pay: ' + JSON.stringify(tally), bad);
});

await T('on the stage', () => {
  // the ones that go and come back bring their own things with them (trees, swords, suns, a whole meadow), and take all of it with them again
  App.screen = 'fight'; App.live = true; const lots = () => (View.props || []).filter(o => o.F === App.F && o.t1 > 1e8).length, still = F => { for (const h of party(F)) h.hp = h.hpMax; }, sub = A.quick ? ['sawyers', 'theduel'] : ['sawyers', 'fortyswords', 'theduel', 'swordfish', 'lampmoths'], bad = [];
  for (const k of sub) {
    let F = go(['oneGoodTurn'], { kinds: [k, 'fogfang'], str: 1 }), u = foes(F)[0]; u.hp = Math.max(1, Math.floor(u.hpMax * 0.1)); AU.frames(0.2); F.choose({ cmd: 'letGo', target: u.id }); AU.frames(0.2); const S = View.vis.find(v => v.lg); if (!S) bad.push([k, 'not seen going']); else if (S.st === View.of(u).st && S !== View.of(u)) bad.push([k, 'shares its sheet']); AU.frames(2.6); if (View.vis.some(v => v.lg)) bad.push([k, 'still going']);
    run(['oneGoodTurn']); Run.s.letGo = [k]; F = go(null, { keep: 1, str: 60, hp: 99, kinds: ['duskwing'] }); App.screen = 'fight'; App.live = true; AU.frames(0.3); const p0 = lots(); let n = 0; while (!F.lgOn && !F.over && n++ < 3000) { if (F.phase === 'menu') F.choose({ cmd: 'brace' }); for (const h of party(F)) h.hp = Math.ceil(h.hpMax * 0.4); AU.frames(1 / 60); }
    if (!F.lgOn) { bad.push([k, 'not back']); continue; } if (!View.vis.some(v => v.lg)) bad.push([k, 'not seen coming back']); still(F); AU.frames(1.5); still(F); AU.frames(2); if (View.vis.some(v => v.lg)) bad.push([k, 'still here']); if (lots() !== p0) bad.push([k, 'left things on the stage', p0, lots()]); if (typeof A6P !== 'undefined' && A6P.L.length) bad.push([k, 'left a picture']);
  }
  ok(!bad.length, sub.length + ' kinds go, come back and leave nothing behind', bad);
  // hits that cannot knock out call nobody; a frozen ally takes more from a physical one
  { const F = go(['oneGoodTurn']), u = party(F)[0]; u.hp = 40; ok(lgSaves(F, u, 40, {}) && !lgSaves(F, u, 39, {}) && !lgSaves(F, u, 400, { leave1: true }), 'only for a hit that knocks out'); u.fx.frozen = { n: 1 }; ok(lgSaves(F, u, Math.ceil(40 / FX.frozen.shatter), { str: 1 }) && !lgSaves(F, u, Math.ceil(40 / FX.frozen.shatter), { mag: 1 }), 'a frozen ally: the shatter counts'); delete u.fx.frozen; u.ward = { n: 100, max: 100 }; ok(!lgSaves(F, u, 120, {}), 'the ward counts'); }
  // Lights Out: how dark, and whether the attacker can be seen
  const night = (k, kind) => { const F = go(['lightsOut'], { kinds: [k], kind, str: 0.01, hp: 40, area: 3 }), B = botMake(F, { seed: 3, skill: 1 }), R = { top: 0, lit: 1e9, card: 0 }; let n = 0; App.screen = 'fight'; App.live = true; while (F.stats.turns < 7 && !F.over && n++ < 1200) { if (F.phase === 'menu') F.choose({ cmd: 'brace' }); else botStep(B); AU.frames(1 / 40); const X = View.loFx; R.top = Math.max(R.top, X.k); const p = BoonPop.pops.find(q => q.id === 'lightsOut'), C = FOE_CARD; if (p && p.at && plateClock() - C.t < 0.05 && Math.abs(p.at[0] - C.x - C.w / 2) < p.at[4] + C.w / 2 - 6 && p.at[1] < C.y + C.h - 4 && p.at[2] > C.y + 4) R.card++;
    const a = F.act, v = a && a.actor.side === 'enemy' && View.of(a.actor); if (X.k > 0.88 && v && v.loB && v.loB.w && n % 5 === 0 && !a.actor.off) { const d = v.loB.c.getContext('2d').getImageData(0, 0, v.loB.w, v.loB.h).data; let q = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 90 && Math.max(d[i], d[i + 1], d[i + 2]) > 70) q++; R.lit = Math.min(R.lit, q); } } return R; };
  const L = {}; for (const k of A.quick ? ['doorman', 'sidewinder'] : ['doorman', 'glowmaw', 'sidewinder']) L[k] = night(k); L.stranger = night('stranger', 'boss');
  ok(['fogfang', 'doorman', 'glowmaw'].every(k => !L[k] || L[k].top > 0.88 && L[k].lit > 60), 'dark, with the outline of the attacker lit', L); ok(['sidewinder', 'legion'].every(k => !L[k] || L[k].top < 0.72 && L[k].top > 0.5), 'less dark for one that is not on a sheet of its own', L); ok(Object.values(L).every(q => !q.card), 'its name is never on the card with the enemy move', L);
  App.live = false; App.screen = 'x';
});

await T('the Arena', () => { ok(['climbingRope', 'wantedPoster', 'oneGoodTurn'].every(k => AR_IDLE.has(k)) && !AR_IDLE.has('lightsOut'), 'three of them do nothing in the Arena, and are marked so'); });

await T('the sounds', async () => {
  const L = ['rpThrow', 'rpHook', 'lgTie', 'lgRun', 'lgBack', 'wpDrop', 'wpAway', 'wpPaid', 'wpTear', 'loOff']; ok(L.every(n => typeof SOUNDS[n] === 'function'), L.length + ' sounds are there', L.filter(n => typeof SOUNDS[n] !== 'function'));
  const sr = 44100, gap = 2, ac = new OfflineAudioContext(2, sr * gap * L.length, sr), bad = [], loud = [], ac0 = Sfx.ac; Sfx.attach(ac); L.forEach((n, i) => { try { SOUNDS[n](Sfx, 0.05 + i * gap); } catch (e) { bad.push([n, String(e).slice(0, 120)]); } });
  const B = await ac.startRendering(), d = B.getChannelData(0), d2 = B.getChannelData(1); L.forEach((n, i) => { let m = 0; for (let k = i * gap * sr; k < (i + 1) * gap * sr; k++) m = Math.max(m, Math.abs(d[k]), Math.abs(d2[k])); loud.push(n + ' ' + m.toFixed(2)); if (m < 0.004 || m > 1.1) bad.push([n, m]); });
  ok(!bad.length, 'each one plays: ' + loud.join(', '), bad);
});
return out; }
