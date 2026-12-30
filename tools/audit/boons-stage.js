// The boons that put something on the stage: Knocked Flying, Campfire, Bubble (js/boons-stage.js).
// Run: node tools/audit.js tools/audit/boons-stage.js out.json 1        (each line: ok or WRONG, then what was checked)
//   one part of it: '{"part":"Bubble"}'        (the cards, Knocked Flying, Campfire, Bubble, the bench, drawn fights, sounds)
//   pictures: SHOTS=<folder> SHOW=0 node tools/audit.js tools/audit/boons-stage.js out.json 1 '{"film":"throw"}'        (throw, chain, fire, heal, bubble, pop)
async (S, N, A) => {
if (S) return []; A = A || {};
const out = [], ok = (q, m, got) => out.push((q ? 'ok     ' : 'WRONG  ') + m + (q || got === undefined ? '' : '   got ' + JSON.stringify(got)));
const play0 = Sfx.play; Sfx.play = Sfx.wind = () => {}; Bank.save = () => {}; for (const id in COACH) Bank.story['taught.' + id] = true; Coach.holds = () => false; Cutscene.play = (id, then) => { if (then) then(); };
const errs = [], ce = console.error; console.error = (...a) => { errs.push(String(a[0] && a[0].stack || a[0]).slice(0, 300)); ce.apply(console, a); };
const base = k => ['weapon', 'armor', 'charm'].map(s => ({ id: 'base_' + k + '_' + s, lv: 0 })), DOGS = ['fogfang', 'fogfang', 'fogfang'];
const run = (boons = [], o = {}) => { const gear = {}; for (const k of ['hero', 'mage', 'duelist', 'archer', 'healer']) gear[k] = base(k); pouchReset(); AU.run({ act: o.act || 2, area: o.area || 1, party: o.party || ['mage', 'duelist'], bench: o.bench || ['archer', 'healer'], boons, gear }); };
const menu = F => { let n = 0; while (!F.over && !(F.phase === 'menu' && F.turn && F.turn.side === 'hero') && n++ < 40000) F.step(); return F.turn; };
const go = (boons, o = {}) => { run(boons, o); Run.s.seed = o.seed || 5; AU.start({ name: 'chk', kinds: o.kinds || DOGS, calm: true, scale: { hp: o.hp || 9, str: o.str || 0.01 } }, o.kind || 'fight'); const F = App.F; F.firstTry = null; menu(F); return F; };
const at = (F, k) => F.units.concat(F.bench || []).find(u => u.kind === k), foes = F => F.units.filter(u => u.side === 'enemy'), party = F => F.living('hero');
// on until fn says so, the bot pressing (skill null: nobody presses anything); what happened on the way
const on = (F, fn, skill, only) => { const L = [], B = skill == null ? null : botMake(F, { seed: 3, skill, only }); let n = 0; F.events.length = 0; while (!F.over && !fn(L) && n++ < 60000) { if (B) botStep(B); F.step(); L.push(...F.events); F.events.length = 0; } return L; };
const up = (F, u) => { let n = 0; menu(F); while (F.turn !== u && !F.over && n++ < 30) { F.choose({ cmd: 'brace' }); menu(F); } return F.turn === u; };
// one move of u's, start to end
const move = (F, u, c, skill = 1) => { if (!up(F, u)) return []; const r = F.choose(c); if (!r) return null; const a = F.act; return on(F, () => F.act !== a && a !== null, skill); };
// the next enemy attack: skill null, every hit is taken
const hit = (F, skill) => { let a = null; for (const u of F.units) if (u.side === 'enemy' && !u.down) u.next = F.now; menuOut(F); return on(F, () => { if (!a && F.act && F.act.actor.side === 'enemy') a = F.act; return a && F.act !== a; }, skill); };
const menuOut = F => { if (F.phase === 'menu' && F.turn && F.turn.side === 'hero') F.choose({ cmd: 'brace' }); };
const has = (L, k) => (L || []).filter(e => e.kind === k), named = (L, k) => (L || []).some(e => e.type === 'boon' && e.key === k);
const T = async (name, fn) => { if (A.part && !A.part.split(',').includes(name)) return; const n = errs.length, t0 = performance.now(); try { await fn(); } catch (e) { ok(false, name + ' ERROR ' + String(e.stack).slice(0, 400)); } ok(errs.length === n, name + ': nothing went wrong on the way (' + Math.round((performance.now() - t0) / 1000) + ' s)', errs.slice(n, n + 3)); };

// ---------------------------------------------------------------- pictures
if (A.film) {
  if (A.calm) Settings.motion = 'reduced'; let B = null; App.auto = false; const fr = s => { for (let i = 0; i < Math.round(s * 60); i++) { if (B) botStep(B); AU.frames(1 / 60); } }, until = (fn, m = 12) => { for (let i = 0; i < m * 60 && !fn(); i++) fr(1 / 60); };
  const film = (n, L) => { let t = 0; for (const q of L) { fr(q - t); t = q; out.push(AU.shot(n + '-' + String(Math.round(q * 100)).padStart(3, '0'), 0, A.sc || 0.7)); } }, live = (b, o) => { const F = go(b, o); App.live = true; App.auto = false; App.screen = 'fight'; until(() => F.phase === 'menu' && F.turn && F.turn.side === 'hero'); return F; };
  if (A.film === 'throw' || A.film === 'chain') { const F = live(['knockedFlying'], { kinds: A.kinds }), E = foes(F); E[0].hp = 1; if (A.film === 'chain') E[1].hp = 60; B = botMake(F, { seed: 3, skill: 1, only: { cmd: 'attack', target: E[0].id } }); until(() => E[0].down); film(A.film, [0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 1.1, 1.4, 1.8]); }
  if (A.film === 'fire') { const F = live(['campfireBoon']); for (const n of [1, 2, 3, 4, 5]) { cfOf(F).size = n; const Q = CfFx.of(View); Q.from = Q.to = n; Q.at = -9; fr(0.4); out.push(AU.shot('fire-' + n, 0, A.sc || 0.7)); } }
  if (A.film === 'heal') { const F = live(['campfireBoon']); cfOf(F).size = 4; const Q = CfFx.of(View); Q.from = Q.to = 4; Q.at = -9; F.units[0].hp = 90; turnMends(F, F.units[0]); film('heal', [0.1, 0.25, 0.4, 0.5, 0.6, 0.7, 0.85, 1.1]); }
  if (A.film === 'bubble') { const F = live(['bubble']), u = at(F, 'mage'); at(F, 'hero').hp = 90; u.focus = 9; until(() => F.turn === u || (F.phase === 'menu' && F.turn.side === 'hero' && F.turn !== u && F.choose({ cmd: 'brace' }), false)); B = botMake(F, { seed: 3, skill: 1, only: { cmd: 'skill', move: 'mend', target: u.id } }); until(() => party(F).some(h => h.bubble)); film('bubble', [0.1, 0.2, 0.3, 0.4, 0.5, 0.7, 1, 1.5]); }
  if (A.film === 'pop') { const F = live(['bubble']); for (const h of party(F)) h.bubble = { by: at(F, 'mage'), at: F.t - 1 }; B = botMake(F, { seed: 3, skill: 0 }); until(() => party(F).some(h => !h.bubble), 25); film('pop', [0.02, 0.08, 0.14, 0.2, 0.25, 0.32, 0.4, 0.55]); }
  return out;
}

await T('the cards', () => {
  for (const id of ['knockedFlying', 'campfireBoon', 'bubble']) { const B = boonOf(id); ok(B && B.tier === 2 && B.set && B.name && B.text.length < 170, id + ': on the list, ' + (B && B.text.length) + ' letters'); ok(BOON_ICONS[id] && BOON_ICONS[id].length === 15 && BOON_ICONS[id].every(r => r.length === 15 && [...r].every(c => c === '.' || BOON_LETTER[c])), id + ': a whole picture', BOON_ICONS[id]); }
  ok(BOONS.knockedFlying.party && BOONS.campfireBoon.party && BOONS.bubble.for === 'mage', 'two for the party, one for Sophie');
  run(['knockedFlying', 'campfireBoon', 'bubble']); ok(['knockedFlying', 'campfireBoon', 'bubble'].every(id => Run.s.boons.some(b => String(b).split('@')[0] === id)), 'a run holds them'); const q = JSON.parse(JSON.stringify(Run.s.boons)); ok(q.length === 3, 'and they save as plain names', q);
  const F = go(['knockedFlying', 'campfireBoon', 'bubble']); ok(['knockedFlying', 'campfire'].every(k => BoonPop.find(k, null)) && BoonPop.find('bubble', at(F, 'mage')), 'each name and picture is found when it works', ['knockedFlying', 'campfire', 'bubble'].map(k => !!BoonPop.find(k, at(F, 'mage'))));
});

await T('Knocked Flying', () => {
  let F = go(['knockedFlying']), [a, b, c] = foes(F), u; a.hp = 1; u = F.turn; const hp = b.hp + c.hp, nx = [b.next, c.next]; let L = move(F, u, { cmd: 'attack', target: a.id }), t = has(L, 'kfThrow')[0];
  ok(a.down && t && t.hops.length === 1, 'an attack that knocks one out throws it once', t && t.hops.length); const o = t.hops[0].unit; ok(t.hops[0].dmg === Math.round(a.hpMax * 0.25) && hp - b.hp - c.hp >= t.hops[0].dmg, 'into another, for 25% of its own max HP', [t.hops[0].dmg, a.hpMax]);
  ok(Math.abs((o.next - nx[o === b ? 0 : 1]) * o.spd / 100 - 0.3) < 0.02 && t.hops[0].tempo.n > 0.29, 'and that one waits 30% of a turn', [(o.next - nx[o === b ? 0 : 1]) * o.spd / 100, t.hops[0].tempo.n]); ok(named(L, 'knockedFlying'), 'its name is shown'); ok(L.find(e => e.kind === 'kfThrow').t + KF.wait + KF.fly < F.t, 'the move waits for the body', F.t);
  F = go(['knockedFlying']); [a, b, c] = foes(F); a.hp = 1; b.hp = c.hp = 50; L = move(F, F.turn, { cmd: 'attack', target: a.id }); t = has(L, 'kfThrow')[0]; ok(F.over === 'won' && t.hops.length === 2 && t.hops[1].from === t.hops[0].unit, 'it goes on from one to the next, and the last body wins the fight', [F.over, t.hops.length]);
  F = go([]); [a, b, c] = foes(F); a.hp = 1; L = move(F, F.turn, { cmd: 'attack', target: a.id }); ok(a.down && !has(L, 'kfThrow').length && b.hp === b.hpMax, 'without the boon nothing flies');
  F = go(['knockedFlying'], { kinds: ['fogfang', 'drummer'], area: 3, act: 1 }); [a, b] = foes(F); a.hp = 1; a.hpMax = 9e6; const h0 = b.hp; L = move(F, F.turn, { cmd: 'attack', target: a.id }); t = has(L, 'kfThrow')[0]; ok(t && t.hops[0].dmg === Math.round(b.hpMax * 0.06), 'a boss takes 6% of its own max HP at most', t && [t.hops[0].dmg, b.hpMax]); ok(!b.down, 'and stands');
  F = go(['knockedFlying'], { kinds: ['drummer', 'fogfang'], area: 3, act: 1 }); [a, b] = foes(F); a.hp = 1; a.phase = 9; L = move(F, F.turn, { cmd: 'attack', target: a.id }); ok(!has(L, 'kfThrow').length, 'a boss is not thrown');
  F = go(['knockedFlying']); [a, b, c] = foes(F); a.hp = 1; b.off = true; L = move(F, F.turn, { cmd: 'attack', target: a.id }); t = has(L, 'kfThrow')[0]; ok(t && t.hops[0].unit === c, 'one that cannot be aimed at is not hit', t && t.hops[0].unit.id); b.off = false;
  F = go(['knockedFlying']); [a, b, c] = foes(F); u = at(F, 'hero'); up(F, u); a.hp = 1; u.od = 100; F.odOn = true; L = F.choose({ cmd: 'ult', target: a.id }) ? on(F, () => F.phase === 'menu' || F.phase === 'gap', 1) : null; ok(L && a.down && !has(L, 'kfThrow').length, 'an ultimate throws nobody', L && [a.down, has(L, 'kfThrow').length]);
  // a body fells the one a move is on (Full Quiver: every arrow of it hits them all) while another stands: the archer is done, and is on time for the next turn
  F = go(['knockedFlying'], { party: ['archer', 'duelist'], bench: ['mage', 'healer'] }); [a, b, c] = foes(F); u = at(F, 'archer'); up(F, u); a.hp = 1e5; b.hp = 1; b.hpMax = 9e6; b.x = a.x + 1; b.y = a.y; F.choose({ cmd: 'attack', target: a.id }); { const act = F.act; act.quiver = true; L = on(F, () => F.act !== act, 1); const N = act.blows.filter(q => q.grade).length; ok(a.down && b.down && !c.down && N < act.blows.length, 'a body that knocks out the one a move is on ends the move', [a.down, b.down, c.down, N, act.blows.length]); ok(act.endT > 0 && F.t - act.endT < 0.6 && F.t - act.endT > -0.01, 'and it ends on time', F.t - act.endT); }
  // one blow that fells two at once
  F = go(['knockedFlying']); [a, b, c] = foes(F); u = at(F, 'mage'); up(F, u); u.focus = 9; a.hp = b.hp = 1; if (!KITS.mage.skills.includes('hailbloom')) KITS.mage.skills.push('hailbloom'); L = F.choose({ cmd: 'skill', move: 'hailbloom', target: a.id }) ? on(F, () => F.phase === 'menu' || F.phase === 'gap', 1) : []; const H = has(L, 'kfThrow'); ok(a.down && b.down && H.length === 1 && H[0].hops.length === 2 && H[0].hops.every(q => q.unit === c), 'one blow that knocks out two: both bodies fly into the last', H.map(e => e.hops.map(q => [q.from.id, q.unit.id])));
});

await T('Campfire', () => {
  let F = go(['campfireBoon']), u = F.turn, C = cfOf(F); ok(C.size === 2, 'it starts at size 2');
  let L = move(F, u, { cmd: 'attack', target: foes(F)[0].id }), n = L.filter(e => e.type === 'land' && e.grade === 'clean' && e.act.actor === u && e.blow.input !== 'auto').length; ok(has(L, 'cfFeed').length === n && n > 1, 'every CLEAN press feeds it', [has(L, 'cfFeed').length, n]); ok((C.size - 2) * 3 + C.n === n, 'a size for every 3', [C, n]);
  C.size = 3; C.n = 1; L = hit(F, null); const took = L.filter(e => e.type === 'land' && e.act.actor.side === 'enemy' && e.dmg > 0).length; ok(took > 0 && C.size === Math.max(1, 3 - took) && C.n === 1, 'an unblocked hit takes a size, and not the presses since the last one', [took, C]); for (let i = 0; i < 3; i++) hit(F, null); ok(C.size === 1, 'it never goes out', C.size);
  F = go(['campfireBoon']); C = cfOf(F); C.size = 2; L = hit(F, 1); const cl = L.filter(e => e.type === 'land' && e.act.actor.side === 'enemy' && e.grade === 'clean').length; ok(cl > 0 && has(L, 'cfFeed').length === cl && !has(L, 'cfHit').length, 'a CLEAN block feeds it and takes nothing', [cl, has(L, 'cfFeed').length]);
  menu(F); C.size = 5; C.n = 0; L = move(F, F.turn, { cmd: 'attack', target: foes(F)[0].id }); ok(C.size === 5 && C.n === 0, '5 is the most', C);
  for (const s of [1, 3, 5]) { F = go(['campfireBoon']); u = F.turn; C = cfOf(F); F.choose({ cmd: 'brace' }); const o = party(F).find(h => h !== u); for (const h of party(F)) h.hp = Math.round(h.hpMax / 2); C.size = s; const was = new Map(party(F).map(h => [h, h.hp])); for (const e of foes(F)) e.next += 99; F.events.length = 0; const w = menu(F); ok(w.hp - was.get(w) === Math.ceil(w.hpMax * 0.01 * s), 'size ' + s + ' heals ' + s + '% as a turn starts', [w.hp - was.get(w), w.hpMax]); const hl = F.events.find(e => e.kind === 'cfHeal'); ok(hl && F.t - hl.t > CMPF.heal + 0.2 && F.t - hl.t < 1.1, '  and the menu opens after it has reached them', hl && F.t - hl.t); ok(named(F.events, 'campfire'), '  with its name'); ok(party(F).filter(h => h !== w).every(h => h.hp === was.get(h)), 'only the one whose turn it is'); }
  F = go(['campfireBoon']); u = F.turn; F.choose({ cmd: 'brace' }); for (const h of party(F)) h.hp = h.hpMax; F.events.length = 0; L = on(F, () => F.phase === 'menu', null); ok(!has(L, 'cfHeal').length, 'nothing at full HP');
  F = go([]); move(F, F.turn, { cmd: 'attack', target: foes(F)[0].id }); ok(!F.cf, 'without the boon there is no fire');
  F = go(['campfireBoon']); View.F = F; const p0 = [CMPF.x, CMPF.y]; F.def.arRow = true; const p1 = [CMPF.x, CMPF.y]; F.def.arRow = false; ok(p0.join() === '291,237' && p1.join() === '236,270', 'it burns behind them, or between two of them where the party stands in a row', [p0, p1]);
});

await T('Bubble', () => {
  const calmDown = F => { for (const e of foes(F)) e.next += 99; };          // (the enemies wait)
  const cast = (F, id, skill, t) => { const u = at(F, 'mage'); if (!KITS.mage.skills.includes(id)) KITS.mage.skills.push(id); up(F, u); u.focus = 9; return move(F, u, { cmd: 'skill', move: id, target: t.id }, skill); };
  let F = go(['bubble']), h = at(F, 'hero'), s = at(F, 'mage'), d = at(F, 'duelist'); h.hp = Math.round(h.hpMax * 0.3); let L = cast(F, 'mend', 1, s); ok(h.bubble && !s.bubble && !d.bubble && has(L, 'bbMake').length === 1, 'Tidemend with every press CLEAN: round the one with the lowest HP', [!!h.bubble, !!s.bubble, !!d.bubble]); ok(named(L, 'bubble'), 'its name is shown');
  L = cast(F, 'riptide', 1, foes(F)[0]); ok(party(F).filter(q => q.bubble).length === 2, 'Riptide too, and one bubble for each', party(F).filter(q => q.bubble).length); L = []; for (let k = 0; k < 3; k++) { calmDown(F); L.push(...cast(F, 'mend', 1, s)); } ok(party(F).every(q => q.bubble) && has(L, 'bbMake').length <= 2, 'never two on one, and none once everyone has theirs', party(F).map(q => !!q.bubble));
  F = go(['bubble']); cast(F, 'mend', 0.2, at(F, 'mage')); ok(party(F).every(q => !q.bubble), 'not every press CLEAN: none'); F = go(['bubble']); cast(F, 'frostLance', 1, foes(F)[0]); ok(party(F).every(q => !q.bubble), 'a frost spell makes none'); F = go([]); cast(F, 'mend', 1, at(F, 'mage')); ok(party(F).every(q => !q.bubble), 'without the boon none');
  F = go(['bubble'], { str: 3 }); s = at(F, 'mage'); for (const q of party(F)) q.bubble = { by: s, at: F.t }; const hp = party(F).map(q => q.hp), e0 = foes(F).map(e => e.hp); L = hit(F, null); const P = has(L, 'bbPop'), K = L.filter(e => e.type === 'land' && e.act.actor.side === 'enemy');
  ok(P.length > 0 && K.filter(e => e.blow.bubble).every(e => e.dmg === 0), 'a hit on a bubble does nothing to them', K.map(e => e.dmg)); ok(P.every(e => !e.unit.bubble), 'and it is gone after that'); ok(new Set(P.map(e => e.unit)).size === P.length, 'one hit for each bubble');
  const f = P[0].foe, i = foes(F).indexOf(f), took = e0[i] - f.hp; ok(P[0].dmg > 0 && took >= P[0].dmg && P[0].dmg < fightDamage(s, f, { mag: 2 }, { el: 'water' }, 1, F.K), 'the burst hits the attacker a little', P[0].dmg); ok(P[0].tempo && Math.abs(P[0].tempo.n - 0.15) < 0.02, 'and its next turn is 15% later', P[0].tempo && P[0].tempo.n);
  F = go(['bubble'], { str: 3 }); s = at(F, 'mage'); for (const q of party(F)) q.bubble = { by: s, at: F.t }; L = hit(F, 1); ok(!has(L, 'bbPop').length && party(F).every(q => q.bubble), 'a CLEAN block or dodge leaves it whole', has(L, 'bbPop').length);
  // some blows lay their status, or call someone out, through a good block: not through a bubble
  F = go(['bubble'], { kinds: ['stranger'], kind: 'boss', area: 1, act: 3, str: 3 }); s = at(F, 'mage'); { const e = foes(F)[0]; for (const id of ['sgAsk', 'sgCall']) for (const on_ of [0, 1]) { h = at(F, 'hero'); h.hp = h.hpMax; h.fx = {}; h.bubble = on_ ? { by: s, at: F.t } : null; const D = MOVES[id].blows[0], bl = { def: D, i: 0, L: F.t, input: 'guard', grade: 'good', pressT: F.t, d: 0.09, key: 'guard', dmg: 0 }, ac = { id, move: MOVES[id], actor: e, target: h, blows: [bl], bi: 0, t0: F.t - 3 }; const old = F.act; F.act = ac; fightResolve(F, ac, bl); F.act = old; const got = id === 'sgAsk' ? !!(h.fx && h.fx.weak) : ac.callOut === h; ok(got === !on_, MOVES[id].name + (on_ ? ' on a bubble: nothing of it reaches them' : ' on a good block without one: it does'), [got, bl.grade, bl.dmg]); } }
  // it can be the end of the one that hit it, and of the fight
  F = go(['bubble'], { kinds: ['fogfang'], str: 3 }); s = at(F, 'mage'); for (const q of party(F)) q.bubble = { by: s, at: F.t }; foes(F)[0].hp = 5; L = hit(F, null); on(F, () => false, null); ok(F.over === 'won', 'a burst that knocks out the last enemy wins', F.over);
  F = go(['bubble']); h = at(F, 'duelist'); h.bubble = { by: at(F, 'mage'), at: F.t }; h.hp = 40; fightHurt(F, h, 99999); ok(h.down && !h.bubble, 'it goes when they fall');
  F = go(['bubble']); s = at(F, 'mage'); up(F, at(F, 'mage')); s.bubble = { by: s, at: F.t }; const inn = F.bench[0], r = fightSwap(F, s, inn); ok(r && s.bubble && !inn.bubble, 'it stays with whoever has it on the bench', [r, !!s.bubble, !!inn.bubble]); at(F, 'hero').bubble = { by: s, at: F.t }; L = []; for (let k = 0; k < 30 && at(F, 'hero').bubble && !F.over; k++) L = hit(F, null); ok(!at(F, 'hero').bubble && has(L, 'bbPop').length > 0, 'and one of hers still works while she is on the bench');
  F = go(['bubble']); s = at(F, 'mage'); up(F, s); s.focus = 9; const O = autoOptions(F), W = O.filter(o => o.move === 'mend'); for (const q of party(F)) q.bubble = { by: s, at: 0 }; const O2 = autoOptions(F).filter(o => o.move === 'mend'); ok(W.length && W[0].v > O2[0].v, 'the auto fighter wants a water spell more while someone has none', [W[0] && W[0].v, O2[0] && O2[0].v]);
});

// drawn once: someone in one goes to the bench, comes back, falls
await T('the bench', () => {
  const F = go(['bubble', 'campfireBoon']), s = at(F, 'mage'), h = at(F, 'hero'); App.live = true; App.auto = false; App.screen = 'fight'; for (const e of foes(F)) e.next += 99; for (const u of [s, h]) u.bubble = { by: s, at: F.t - 1 };
  const n = t => { AU.frames(t); let k = 0; const d0 = BbFx.draw; BbFx.draw = function () { k++; return d0.apply(this, arguments); }; AU.frames(1 / 60); BbFx.draw = d0; return k; }; ok(n(0.3) === 2, 'two bubbles, two drawn'); up(F, s); const inn = F.bench[0]; fightSwap(F, s, inn); ok(n(3) === 1, 'one on the bench is not drawn'); up(F, inn); F.swapLock = -1; ok(fightSwap(F, inn, s), 'she comes back'); ok(n(3) === 2 && View.props.filter(p => p.bb).length === 2, 'and hers is drawn once'); h.hp = 40; fightHurt(F, h, 99999); ok(n(0.3) === 1, 'gone with one who falls');
});

// whole fights, drawn, with all three and the bot of the auto battle: nothing breaks, and it ends
await T('drawn fights', () => {
  let fired = {}, won = 0; const L = [[DOGS, 1, 2, 0.6], [['tusker', 'tusker'], 1, 1, 0.3], [['moth', 'lamplighter'], 1, 3, 0.9], [['legion', 'longspear'], 6, 2, 0.6]];
  for (const calm of [0, 1]) { Settings.motion = calm ? 'reduced' : 'full'; for (const [kinds, area, act, skill] of calm ? L.slice(0, 1) : L) {
    const F = go(['knockedFlying', 'campfireBoon', 'bubble'], { kinds, area, act, hp: 0.5, str: 0.5, bench: [] }), B = botMake(F, { seed: 3 + act, skill, auto: true }); App.live = true; App.auto = false; App.screen = 'fight'; const e0 = BoonPop.event; BoonPop.event = function (V, e) { if (/^(kf|cf|bb)/.test(e.kind || '')) fired[e.kind] = (fired[e.kind] || 0) + 1; return e0.apply(this, arguments); };
    const t0 = performance.now(); while (!F.over && performance.now() - t0 < 8000) { for (let k = 0; k < 24 && !F.over; k++) { botStep(B); F.step(); } botStep(B); AU.frames(1 / 60); }          // (a picture now and then: every one would take minutes)
    if (F.over) AU.frames(1.2); BoonPop.event = e0; won += F.over === 'won'; out.push('       ' + kinds.join('+') + (calm ? ' (reduced motion)' : '') + ': ' + (F.over || 'still going') + ' after ' + F.t.toFixed(0) + ' s of fight'); } }
  Settings.motion = 'full'; ok(['kfThrow', 'cfFeed'].every(k => fired[k]), won + ' of 5 won, on the way ' + JSON.stringify(fired));
});

await T('sounds', async () => {
  const L = ['kfThrow', 'kfBody', 'kfDrop', 'cfFeed', 'cfGrow', 'cfShrink', 'cfHeal', 'bbMake', 'bbRound', 'bbPop', 'bbHit'], sr = 44100, gap = 2, ac = new OfflineAudioContext(2, sr * gap * L.length, sr); Sfx.attach(ac); L.forEach((n, i) => { try { SOUNDS[n](Sfx, 0.05 + i * gap); } catch (e) { ok(false, 'the sound ' + n, String(e)); } });
  const d = (await ac.startRendering()).getChannelData(0); L.forEach((n, i) => { let pk = 0; for (let k = i * gap * sr; k < (i + 1) * gap * sr; k++) pk = Math.max(pk, Math.abs(d[k])); ok(pk > 0.01 && pk < 1, 'the sound ' + n + ' plays, ' + pk.toFixed(2), pk); });
});
return out; }
