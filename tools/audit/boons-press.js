// The boons played with the presses (js/boons-press.js): Don't Stop, Show Off, Standoff. Plan: docs/plan/106-items-every-fight.md.
// Run: node tools/audit.js tools/audit/boons-press.js out.json 1        (each line: ok or WRONG, then what was checked)
//   args {"part":"stop"}: only the parts whose name has that in it. {"hash":1}: bot fights without these boons, one line each, to compare two builds
async (S, N, A) => {
if (S) return [];
const out = [], ok = (q, m, got) => out.push((q ? 'ok     ' : 'WRONG  ') + m + (q || got === undefined ? '' : '   got ' + JSON.stringify(got)));
const play0 = Sfx.play; Sfx.play = Sfx.wind = () => {}; Bank.save = () => {}; Cutscene.play = (id, then) => { if (then) then(); }; RunUI.open = function (m) { this.mode = m; }; hunterJoins = (s, e) => e; qsRoll = (s, e) => e;
for (const id in COACH) Bank.story['taught.' + id] = true; Coach.holds = () => false;
const KINDS = ['hero', 'duelist', 'archer', 'mage', 'healer'], base = k => ['weapon', 'armor', 'charm'].map(s => ({ id: 'base_' + k + '_' + s, lv: 0 })), NAME = { hero: 'Ash', duelist: 'Simon', archer: 'Tess', mage: 'Sophie', healer: 'Celestia' };
const run = (boons = [], party = ['mage', 'duelist'], o = {}) => { const gear = {}; for (const k of KINDS) gear[k] = base(k); AU.run(Object.assign({ act: 2, area: 3, party, bench: o.bench || [], boons, gear }, o.run)); };
const ENC = (n = 3, hp = 30) => ({ name: 'chk', kinds: Array(n).fill('fogfang'), calm: true, scale: { hp, str: 0.01 } });
const go = (o = {}) => { Run.s.seed = o.seed || 5; Run.s.hp = Run.s.hpMax; for (const p of Run.s.party) p.hp = p.hpMax; AU.start(o.enc || ENC(), o.type || 'fight'); const F = App.F; F.firstTry = null; menu(F); return F; };
const menu = F => { let n = 0; while (!F.over && !(F.phase === 'menu' && F.turn && F.turn.side === 'hero') && n++ < 40000) F.step(); return F.turn; };
const turnOf = (F, kind) => { let n = 0; while (!F.over && menu(F).kind !== kind && n++ < 60) F.choose({ cmd: 'brace' }); F.turn.focus = 6; return F.turn; };
// answers the press that is up now, exactly on time (or off seconds away; null: not at all)
const answer = (F, off = () => 0) => {
  const a = F.act; if (F.phase !== 'act' || !a || a.actor.side !== 'hero' || a.done) return; const b = a.blows[a.bi]; if (!b || b === F.xpl || b.input === 'auto') return; F.xpl = b; const d = off(a, b); if (d == null) return;
  if (b.input === 'hold') { F.press('act', Math.max(b.open + 0.01, b.L - 0.7)); F.press('release', b.L + d); } else if (b.input === 'string') { let t = b.open + 0.05; for (const k of a.str.keys) { t += 0.1; F.press(k, t); } } else F.press(fightWants(b), b.L + d);
};
// plays from the choice to the end of that action. ds: the string that followed, ev: everything that happened
const act = (F, c, off, each) => {
  const u = F.turn; if (!F.choose(c)) return null; const main = F.act, R = { main, ds: null, ev: [], len: 0 }; let n = 0;
  while (!F.over && F.phase === 'act' && (F.act === main || F.act.ds) && n++ < 6000) { if (F.act.ds && !R.ds) { R.ds = F.act.ds; R.dsAct = F.act; R.at = F.t; } answer(F, off); if (each) each(F, R); F.step(); R.ev.push(...F.events); F.events.length = 0; }
  R.t = F.t; if (R.ds) R.len = F.t - R.at; R.u = u; return R;
};
const foe = F => F.living('enemy')[0], atk = F => ({ cmd: 'attack', target: foe(F).id }), team = k => (k === 'hero' ? ['mage', 'duelist'] : [k, k === 'mage' ? 'duelist' : 'mage']);
// every skill a fighter can ever learn (the lore too), all in the menu
const EVERY = k => [...new Set([...ARTS[k].skills, ...KITS[k].skills, ...(KITS[k].lore || []), ...(k === 'archer' ? Object.values(LORE).map(l => l.move) : [])])].filter(id => MOVES[id] && !MOVES[id].pair && !MOVES[id].ult), allOf = k => { const L = EVERY(k), lore = k === 'archer' ? Object.values(LORE).map(l => l.move) : []; KITS[k].skills = L.filter(id => !lore.includes(id)); if (lore.length) KITS[k].lore = lore; return lore; };
const T = async (name, fn) => { if (A.part && !name.includes(A.part)) return; try { await fn(); } catch (e) { ok(false, name + ' ERROR ' + String(e.stack).slice(0, 400)); } };

if (A.hash) {
  const H = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(16); };
  for (const [boons, party, enc, type] of [[[], ['mage', 'duelist'], ENC(3, 1), 'fight'], [['openPouch'], ['archer', 'healer'], ENC(2, 2), 'fight'], [[], ['healer', 'duelist'], { name: 'chk', kinds: ['shellbeast'], scale: { hp: 0.5, str: 0.5 } }, 'boss']]) for (const skill of [0.3, 0.8]) for (const seed of [3, 11]) {
    run(boons, party); let L = ''; Run.s.seed = seed; AU.start(enc, type); const F = App.F, B = botMake(F, { seed: seed * 31 + 7, skill, auto: true }); while (!F.over && F.t < 400) { botStep(B); F.step(); for (const e of F.events) L += e.type + (e.dmg || '') + F.t.toFixed(3); F.events.length = 0; }
    out.push([enc.kinds.join('+'), party.join('+'), skill, seed, F.over, F.t.toFixed(3), H(L), H(JSON.stringify(F.inputs)), F.units.map(u => u.hp + '/' + u.focus).join(' ')].join(' | '));
  }
  return out;
}

await T('texts', () => {
  for (const id of ['dontStop', 'showOff', 'standoff']) {
    const B = BOONS[id], I = BOON_ICONS[id]; ok(B && B.tier === 2 && B.set && B.name && B.text, id + ' is in the list, tier 2', B); if (!B) continue; ok(id === 'standoff' ? !!B.party : !!(B.any && ANY_BOONS[id]), id + (id === 'standoff' ? ' is for the party' : ' is for one fighter'));
    ok(!/\b(can't|don't|it's|you|your)\b/i.test(B.text) && B.text.length < 215, id + ': the text', [B.text.length, B.text]); ok(I && I.length === 15 && I.every(r => r.length === 15 && [...r].every(c => '. k'.includes(c) || BOON_LETTER[c])), id + ': the icon is 15 by 15 and every letter is known', I && I.map(r => r.length));
  }
});

// ---------------------------------------------------------------- Don't Stop
await T('stop: every fighter', () => {
  for (const k of KINDS) {
    run([], team(k)); let F = go(); turnOf(F, k); const p = act(F, atk(F)), hp0 = p.main.target.hp; run(['dontStop@' + k], team(k)); F = go(); const u = turnOf(F, k), t = foe(F), f0 = u.focus, R = act(F, atk(F));
    ok(!p.ds, NAME[k] + ' without it: no extra presses'); if (!R.ds) { ok(false, NAME[k] + ': extra presses follow a clean attack', R.main.blows.map(b => b.grade)); continue; }
    const hits = R.ev.filter(e => e.type === 'boonHit' && e.kind === 'dontStop'), one = Math.round(R.main.dealt * BOONS.dontStop.mod.dontStop);
    ok(R.ds.n === 12 && hits.length === 12, NAME[k] + ': 12 in a row, 12 hits', R.ds.n); ok(hits.every(e => Math.abs(e.dmg - one) <= 1), NAME[k] + ': each is 6% of the ' + R.main.dealt + ' the attack dealt', [one, hits.map(e => e.dmg)]);
    ok(t.hpMax - t.hp === R.main.dealt + hits.reduce((n, e) => n + e.dmg, 0), NAME[k] + ': all of it on the same enemy', [t.hpMax - t.hp, R.main.dealt]); ok(R.len < 4.4, NAME[k] + ': over in ' + (R.len * 0.85 ** -1).toFixed(1) + ' s', R.len);
    ok(u.focus === f0 + (p.u.focus - 6), NAME[k] + ': no extra Focus', [u.focus, p.u.focus]); ok(p.main.dealt === undefined, NAME[k] + ': nothing is counted without the boon'); ok(R.ev.filter(e => e.type === 'boon' && e.key === 'dontStop').length === 1, NAME[k] + ': named once');
  }
});
await T('stop: a miss ends it', () => {
  run(['dontStop@hero']); let F = go(), u = turnOf(F, 'hero'), hp = u.hp, R = act(F, atk(F), (a, b) => (a.ds && b.i === 4 ? null : 0)); ok(R.ds && R.ds.n === 4, 'no press on the 5th: 4 hits', R.ds && R.ds.n); ok(u.hp === hp && F.living('hero').length === 3, 'a miss costs nothing'); ok(menu(F) !== u, 'the turn is over, once', F.turn.kind);
  F = go(); turnOf(F, 'hero'); R = act(F, atk(F), (a, b) => (a.ds && b.i === 2 ? -0.2 : 0)); ok(R.ds.n === 2, 'a press far too soon ends it as well', R.ds.n);
  F = go(); turnOf(F, 'hero'); R = act(F, atk(F), (a, b) => (a.ds ? null : 0)); ok(R.ds && R.ds.n === 0 && R.len < 1.4, 'no press at all: over after ' + (R.len || 0).toFixed(1) + ' s', R.len);
  F = go(); turnOf(F, 'hero'); R = act(F, atk(F), (a, b) => (b.i === 1 ? 0.09 : 0)); ok(!R.ds, 'one GOOD in the attack: no extra presses', R.main.blows.map(b => b.grade));
});
await T('stop: hammering does not work', () => {
  for (const every of [0.05, 0.1, 0.15, 0.2]) { run(['dontStop@hero']); const F = go(); turnOf(F, 'hero'); let next = 0; const R = act(F, atk(F), (a, b) => (a.ds ? null : 0), (F, R) => { if (R.ds && F.act.ds && F.t >= next) { F.press('act', F.t); next = F.t + every; } }); ok(R.ds.n < 9, 'a press every ' + every + ' s: ' + R.ds.n + ' hits', R.ds.n); }
});
await T('stop: what it leaves alone', () => {
  for (const k of KINDS) for (const id of EVERY(k)) {
    const m = MOVES[id]; run(['dontStop@' + k], team(k)); const lore = allOf(k), F = go(), u = turnOf(F, k); u.focus = 8; u.chime = 6; const R = act(F, { cmd: lore.includes(id) ? 'lore' : 'skill', move: id, target: (m.ally ? u : foe(F)).id }); if (!R) { out.push('       ' + m.name + ': not possible here'); continue; }
    const P = fightPresses(R.main), all = P.length && P.every(b => b.grade === 'clean'), want = !m.ally && all && R.main.dealt > 0; ok(!!R.ds === !!want && (!R.ds || R.ds.n === 12), NAME[k] + ', ' + m.name + (m.ally ? ' (on an ally): none' : R.ds ? ': 12 hits of ' + R.ds.dmg + ' after ' + R.main.dealt : ': none (' + P.map(b => b.grade || '-').join(' ') + ')'), [R.ds && R.ds.n, P.map(b => b.grade), R.main.dealt]);
  }
  for (const k of KINDS) { run(['dontStop@' + k], team(k)); const F = go(), u = turnOf(F, k); u.focus = 8; if (F.odOn) u.od = 100; const R = act(F, { cmd: 'ult', target: foe(F).id }); ok(R && !R.ds, NAME[k] + ': none after the ultimate', !!R); }
  run(['dontStop@hero']); const F = go(), u = turnOf(F, 'hero'); u.hp = 9; const R = act(F, { cmd: 'item', item: 'potion', target: u.id }); ok(R && !R.ds, 'none after an item', !!R);
});
await T('stop: the target falls', () => {
  run(['dontStop@hero']); let F = go(); turnOf(F, 'hero'); let t = foe(F), R = act(F, atk(F), () => 0, (F, R) => { if (R.ds && !R.set) { R.set = 1; t.hp = Math.round(R.ds.dmg * 3.5); } }); ok(t.down && R.ds.n === 12, 'it falls on the 4th: the rest go on at another one', [t.down, R.ds.n]);
  ok(new Set(R.ev.filter(e => e.kind === 'dontStop').map(e => e.unit.id)).size === 2, 'the string has hit two enemies');
  run(['dontStop@hero']); F = go({ enc: ENC(1) }); turnOf(F, 'hero'); t = foe(F); R = act(F, atk(F), () => 0, (F, R) => { if (R.ds && !R.set) { R.set = 1; t.hp = Math.round(R.ds.dmg * 3.5); } }); ok(R.ds.n === 4 && F.over === 'won', 'the last enemy falls on the 4th: the fight is won', [R.ds.n, F.over, F.phase]);
  run(['dontStop@hero']); F = go({ enc: ENC(1) }); turnOf(F, 'hero'); foe(F).hp = 1; R = act(F, atk(F)); ok(!R.ds && F.over === 'won', 'the attack itself wins the fight: no extra presses', [!!R.ds, F.over]);
  run(['dontStop@hero']); F = go(); turnOf(F, 'hero'); t = foe(F); R = act(F, atk(F), () => 0, (F, R) => { if (R.ds && R.ds.n === 3) t.off = true; }); ok(R.ds.n === 12 && R.ev.filter(e => e.kind === 'dontStop' && e.unit === t).length === 3, 'an enemy that leaves the field is not hit on', R.ds.n);
  run(['dontStop@hero']); F = go(); const u = turnOf(F, 'hero'); R = act(F, atk(F), () => 0, (F, R) => { if (R.ds && R.ds.n === 3) { u.hp = 0; u.down = true; } }); ok(R.ds.n === 3, 'the fighter falls: it ends', R.ds.n);
});
await T('stop: worth', () => {
  const W = {}, len = {}; for (const b of [[], ['dontStop@hero', 'dontStop@mage', 'dontStop@duelist']]) for (const sk of [0.3, 0.6, 0.85]) { let t = 0, hp = 0, T2 = 0; for (let s = 1; s <= 6; s++) { run(b); const r = AU.fight({ name: 'chk', kinds: ['fogfang', 'fogfang', 'fogfang'], scale: { hp: 3, str: 0.6 } }, 'fight', s, sk); t += r.F.inputs.filter(q => q[1] === 'choose').length; hp += r.hp; T2 += r.t; } len[(b.length ? 'on ' : 'off ') + sk] = Math.round(T2 / 6); W[(b.length ? 'on ' : 'off ') + sk] = [t, +(hp / 6).toFixed(2)]; }
  out.push('       turns taken in 6 fights, HP left (bots at 30, 60, 85% clean, one boon on each of three): ' + JSON.stringify(W) + ', seconds each ' + JSON.stringify(len)); ok(W['on 0.85'][0] < W['off 0.85'][0], 'shorter fights with it for clean players');
});

// ---------------------------------------------------------------- Show Off
await T('show: every skill', () => {
  for (const k of KINDS) for (const id of EVERY(k)) {
    const m = MOVES[id]; run(['showOff@' + k], team(k)); const cmd = allOf(k).includes(id) ? 'lore' : 'skill', F = go(), u = turnOf(F, k); u.focus = 5; u.chime = 6; const c = { cmd, move: id, target: (m.ally ? u : foe(F)).id, show: true }, can = showCan(F, u, c);
    if (!can) { if (!m.ally) out.push('       ' + NAME[k] + ', ' + m.name + ': cannot be shown off'); else { const R = act(F, c); ok(!R || !R.main.show, NAME[k] + ', ' + m.name + ' (on an ally): cannot be shown off'); } continue; }
    const R = act(F, c); if (!R) { out.push('       ' + NAME[k] + ', ' + m.name + ': not possible here'); continue; }
    const P = fightPresses(R.main), all = P.length && P.every(b => b.grade === 'clean'), hit = R.ev.find(e => e.kind === 'showOff'), by = [...R.main.show.by.values()].reduce((a, b) => a + b, 0), extra = hit ? hit.hits.reduce((s, h) => s + h.dmg, 0) : 0;
    ok(all && hit && Math.abs(extra - by * 0.5) <= 3 && hit.focus === Math.min(R.main.focusSpent, hit.focus) && (hit.focus === R.main.focusSpent || u.focus === FOCUS_MAX), NAME[k] + ', ' + m.name + ': ' + by + ' and ' + extra + ' more, ' + (hit ? hit.focus : 0) + ' Focus back', [P.map(b => b.grade), extra, by, hit && hit.focus, R.main.focusSpent, u.focus]);
  }
});
await T('show: windows', () => {
  for (const [k, id] of [['hero', 'risingEmber'], ['duelist', KITS.duelist.skills[0]], ['archer', KITS.archer.skills[0]], ['mage', KITS.mage.skills[0]]]) { const w = []; for (const show of [false, true]) { run(['showOff@' + k], team(k)); const F = go(); turnOf(F, k); F.choose({ cmd: 'skill', move: id, target: foe(F).id, show }); const b = F.act.blows.find(q => q.input !== 'auto'); w.push(pressWin(F, F.act, b).clean); } ok(Math.abs(w[1] / w[0] - 0.5) < 0.01, NAME[k] + ', ' + MOVES[id].name + ': CLEAN within ' + w.map(x => Math.round(x * 1000)).join(' ms, shown off ') + ' ms', w); }
  run(['showOff@hero']); let F = go(), u = turnOf(F, 'hero'), f = F.win.clean * 0.7, R = act(F, { cmd: 'skill', move: 'risingEmber', target: foe(F).id }, () => f); ok(!R.main.show && fightPresses(R.main).every(b => b.grade === 'clean'), 'a press a little off is CLEAN without it', R.main.blows.map(b => b.grade));
  F = go(); u = turnOf(F, 'hero'); u.focus = 5; R = act(F, { cmd: 'skill', move: 'risingEmber', target: foe(F).id, show: true }, () => f); ok(!R.ev.some(e => e.kind === 'showOff') && R.ev.filter(e => e.kind === 'soDrop').length === 1 && u.focus <= 5, 'the same press shown off: not CLEAN, no bonus, no Focus back', [R.main.blows.map(b => b.grade), u.focus]);
  run([]); F = go(); turnOf(F, 'hero'); F.choose({ cmd: 'skill', move: 'risingEmber', target: foe(F).id, show: true }); ok(!F.act.show, 'without the boon it cannot be asked for');
  run(['showOff@hero']); F = go(); u = turnOf(F, 'hero'); ok(!showCan(F, u, atk(F)) && !showCan(F, u, { cmd: 'ult' }), 'not on the basic attack or the ultimate');
  run(['showOff@hero', 'dontStop@hero']); F = go(); turnOf(F, 'hero'); R = act(F, { cmd: 'skill', move: 'risingEmber', target: foe(F).id, show: true }); ok(R.ds && R.ds.n === 12 && R.ev.some(e => e.kind === 'showOff'), "with Don't Stop as well: both", [R.ds && R.ds.n]);
  run(['showOff@hero']); F = go({ enc: ENC(1) }); turnOf(F, 'hero'); foe(F).hp = 5; R = act(F, { cmd: 'skill', move: 'risingEmber', target: foe(F).id, show: true }); ok(F.over === 'won', 'the enemy falls on the way: the fight is won', F.over);
});
await T('show: the menu', () => {
  const F0 = () => { run(['showOff@hero']); const F = go(); turnOf(F, 'hero'); App.live = true; App.auto = false; App.screen = 'fight'; Menu.mode = 'target'; Menu.tIndex = 0; return F; }, pick = (id, cmd = 'skill') => { Menu.pick = { from: 'skills', move: MOVES[id], choice: cmd === 'skill' ? { cmd, move: id } : { cmd } }; Menu.mode = 'target'; };
  let F = F0(); pick('risingEmber'); AU.frames(0.3); ok(!!Menu.soR, 'the button is there'); ok(Menu.key('KeyQ') && Menu.pick.choice.show, 'Q turns it on'); ok(/half as wide/.test(Menu.prompt()), 'the line below says what it does', Menu.prompt()); Menu.key('KeyQ'); ok(!Menu.pick.choice.show, 'Q again turns it off'); AU.frames(0.1);
  { const t = foe(F), m = MOVES.risingEmber, d0 = Menu.predict(m, t); Menu.key('KeyQ'); const d1 = Menu.predict(m, t); ok(d0[0] > 0 && d1.every((v, i) => Math.abs(v - d0[i] * 1.5) <= 1), 'the damage on the card of the enemy counts it in', [d0, d1]); Menu.key('KeyQ'); ok(Menu.predict(m, t).join() === d0.join(), 'and no longer once it is off'); }
  const R = Menu.soR; Menu.click(R[0] + 5, R[1] + 5, 0); ok(Menu.pick.choice.show && Menu.mode === 'target', 'a click on it turns it on and attacks no one', Menu.mode); Menu.key('Space'); ok(F.act && F.act.show, 'Space: the skill is shown off', F.phase); ok(!F.act || Object.keys(F.act.show).length > 0, 'state on the action');
  F = F0(); pick(kitBasic(F.turn), 'attack'); AU.frames(0.2); ok(!Menu.soR && !(Menu.key('KeyQ') && Menu.pick && Menu.pick.choice.show), 'no button for the basic attack'); App.live = false; Menu.mode = null;
});

// ---------------------------------------------------------------- Standoff
// a fight up to its standoff, then one press this long after the flash (null: none), and on to the first turn
const stand = (off, o = {}) => {
  run(o.boons || ['standoff'], o.party || ['mage', 'duelist'], { run: o.run }); Run.s.seed = o.seed || 5; if (o.pre) o.pre(); AU.start(o.enc || ENC(), o.type || 'fight'); const F = App.F, R = { F, ev: [], n0: null }; let n = 0; if (o.set) o.set(F);
  const go = until => { while (!until() && n++ < 9000) { F.step(); R.ev.push(...F.events); F.events.length = 0; } }; go(() => (F.act && F.act.stand) || F.turn); R.a = F.act && F.act.stand ? F.act : null; if (!R.a) return R; R.t0 = F.t; R.n0 = F.units.map(u => u.next); const S = R.a.stand; R.wait = S.flash - R.a.t0;
  if (off != null) for (const q of [].concat(off)) F.press('act', S.flash + q); go(() => F.act !== R.a); R.len = F.t - R.t0; R.n1 = F.units.map(u => u.next); R.res = S.res; R.on = F.units.map(u => !!fxHas(u, 'vuln')); return R;
};
await T('standoff: the press', () => {
  let R = stand(0.25); const E = R.F.units.map((u, i) => (u.side === 'enemy' ? i : -1)).filter(i => i >= 0); ok(R.a && R.res === 'first', '0.25 s after the flash: in time', R.res);
  ok(E.every(i => Math.abs((R.n1[i] - R.n0[i]) / (100 / R.F.units[i].spd) - 0.4) < 0.005 && R.on[i]), 'every enemy: 40% of a turn later, and Vulnerable', E.map(i => [(R.n1[i] - R.n0[i]) / (100 / R.F.units[i].spd), R.on[i]])); ok(R.F.units.every((u, i) => u.side === 'enemy' || R.n1[i] === R.n0[i] && !R.on[i]), 'the party is unchanged'); ok(R.ev.some(e => e.type === 'boon' && e.key === 'standoff'), 'the boon is named');
  R = stand(-0.12); ok(R.res === 'early' && E.every(i => R.n1[i] < R.n0[i] && R.n1[i] >= R.F.now && !R.on[i]), 'too early: every enemy acts sooner', [R.res, R.n0, R.n1]); ok(!R.ev.some(e => e.type === 'boon' && e.key === 'standoff'), 'and the boon is not named');
  R = stand([-0.12, 0.2]); ok(R.res === 'early', 'only the first press counts', R.res); R = stand(0.6); ok(R.res === 'late' && R.n1.every((n, i) => n === R.n0[i]) && !R.on.some(Boolean), 'too late: nothing changes', R.res); R = stand(null); ok(R.res === 'late' && R.n1.every((n, i) => n === R.n0[i]), 'no press: nothing changes', R.res);
  for (const d of [0.1, 0.28]) { R = stand(null, { set: F => F.press('act', F.t + d) }); ok(R.res === 'late', 'a press left over from the way in (' + d + ' s) is not taken for one', R.res); } menu(R.F); ok(R.F.turn && R.F.turn.side === 'hero', 'the fight goes on');
  const W = []; for (let s = 1; s <= 40; s++) W.push(stand(null, { seed: s }).wait); ok(Math.max(...W) / 0.85 <= 1.5 && Math.min(...W) >= 0.6 && Math.max(...W) - Math.min(...W) > 0.4, 'the flash comes ' + (Math.min(...W) / 0.85).toFixed(2) + ' to ' + (Math.max(...W) / 0.85).toFixed(2) + ' s in, a different time every fight', [Math.min(...W), Math.max(...W)]);
  ok(stand(null, { seed: 9 }).wait === stand(null, { seed: 9 }).wait, 'the same fight again: the same time'); R = stand(0.25); ok(R.len < 2.2, 'all of it: ' + (R.len / 0.85).toFixed(1) + ' s', R.len);
  const V = {}; for (const w of ['strict', 'normal', 'generous', 'assist']) { const k0 = Settings.windows; Settings.windows = w; V[w] = Math.round(stand(null).a.stand.win / 0.85 * 1000); Settings.windows = k0; } ok(V.strict < V.normal && V.normal < V.generous && V.generous < V.assist && V.strict > 350, 'time to press, by the setting (ms): ' + JSON.stringify(V), V);
});
await T('standoff: when', () => {
  let R = stand(0.2); let n = 0; const F = R.F, B = botMake(F, { seed: 4, skill: 0.6, auto: true }); while (!F.over && F.t < 400) { botStep(B); F.step(); if (F.act && F.act.stand) n++; F.events.length = 0; } ok(!n && F.over, 'once a fight, never again in it', [n, F.over]); ok(!stand(0.2, { boons: [] }).a, 'not without the boon');
  ok(!stand(0.2, { enc: { name: 'x', kinds: ['rival'], scale: { hp: 1, str: 1 } } }).a, "not in the Rival's duels"); ok(!stand(0.2, { enc: { name: 'x', kinds: ['dealer'], scale: { hp: 1, str: 1 } }, type: 'boss' }).a, 'not when the enemy opens with a scene of its own'); ok(!!stand(0.2, { enc: { name: 'x', kinds: ['shellbeast'], scale: { hp: 1, str: 1 } }, type: 'boss' }).a, 'before a boss');
  R = stand(0.2, { pre: () => { Run.s.duel = true; } }); Run.s.duel = false; ok(!R.a, 'not in a duel of the story');
  const forms = Object.keys(KITS).filter(k => ART[KITS[k].art] && !['hero', 'mage', 'duelist', 'archer', 'healer'].includes(k)); let bad = [], on = 0; for (const k of forms) { try { const q = stand(0.2, { enc: { name: 'x', kinds: [k], calm: true, scale: { hp: 3, str: 0.01 } } }); if (q.a) on++; menu(q.F); if (!q.F.over && !(q.F.turn && q.F.turn.side === 'hero')) bad.push(k); } catch (e) { bad.push(k + ' ' + String(e).slice(0, 80)); } } ok(!bad.length, forms.length + ' enemies, one at a time: a standoff before ' + on + ' of them, and the fight goes on after each', bad);
  R = stand(0.2, { set: F => { F.living('enemy')[0].off = true; } }); ok(R.res === 'first' && R.n1.filter((n, i) => n !== R.n0[i]).length === 2, 'an enemy that is off the field is left out', R.n1 && R.n1.map((n, i) => n - R.n0[i]));
  R = stand(0.2, { set: F => { const h = F.units.find(u => u.kind === 'hero'); h.hp = 0; h.down = true; } }); ok(R.res === 'first' && R.a.actor.kind !== 'hero', 'Ash is down: another fighter gives the press', R.a && R.a.actor.kind);
});
await T('standoff: worth', () => {
  // the same 30 fights by the same bot (60%), and only the press of the standoff is different
  const W = {}; for (const [n, off] of [['no boon', 0], ['in time', 0.2], ['nothing', null], ['too early', -0.1]]) for (const kinds of [['fogfang', 'fogfang', 'fogfang'], ['golem']]) {
    let turns = 0, foes = 0, hp = 0, won = 0; for (let s = 1; s <= 30; s++) { run(n === 'no boon' ? [] : ['standoff']); Run.s.seed = s; AU.start({ name: 'chk', kinds, scale: { hp: 2, str: 1.4 } }, 'fight'); const F = App.F, B = botMake(F, { seed: s * 7 + 1, skill: 0.6, auto: true }); let done = n === 'no boon';
      while (!F.over && F.t < 600) { const a = F.act; if (a && a.stand) { if (!done) { done = true; if (off != null) F.press('act', a.stand.flash + off); } } else botStep(B); F.step(); for (const e of F.events) if (e.type === 'turn') e.unit && e.unit.side === 'enemy' ? foes++ : turns++; F.events.length = 0; }
      const H = F.units.filter(u => u.side === 'hero'); hp += H.reduce((a, u) => a + Math.max(0, u.hp) / u.hpMax, 0) / H.length; won += H.some(u => !u.down) ? 1 : 0; }
    W[n + ' x' + kinds.length] = [turns, foes, +(hp / 30).toFixed(3), won]; }
  out.push('       30 fights each, party turns, enemy turns, HP left, won: ' + JSON.stringify(W)); ok(W['in time x3'][2] > W['nothing x3'][2] && W['nothing x3'][2] > W['too early x3'][2], 'against three: in time is better than nothing, too early is worse');
});
await T('standoff: the screen', () => {
  run(['standoff']); AU.start(ENC(), 'fight'); let F = App.F; App.live = true; App.auto = false; App.screen = 'fight'; AU.frames(0.3); ok(F.act && F.act.stand && fightTakesPress(F), 'a click or a key is a press'); App.actHeld = true; ok(!fastForward(F), 'holding the button does not hurry it on'); App.actHeld = false; let n = 0; while (!F.act.stand.lit && n++ < 200) AU.frames(1 / 60); { const n0 = performance.now; performance.now = () => AU.now; try { gamePress('act', AU.now); } finally { performance.now = n0; } } AU.frames(0.05); ok(F.act.stand.res != null, "the game's own press reaches it", F.act.stand.res); AU.frames(2.5); ok(F.phase === 'menu', 'then the first turn', F.phase); App.live = false;
});

// where the effects are, and the words that come with them
await T('looks: on the enemy', () => {
  const show = (kinds, boons, type) => { run(boons); AU.start({ name: 'chk', kinds, calm: true, scale: { hp: 30, str: 0.01 } }, type || 'fight'); App.live = true; App.auto = false; App.screen = 'fight'; AU.frames(0.3); return App.F; };
  for (const k of ['shellbeast', 'tusker', 'fogfang', 'drake']) { const F = show([k], []), v = View.of(foe(F)), c = pressMid(View, v.u); for (const w of KINDS) { const X = DsFx.at(View, v.u, 1, w).x, edge = v.x - (v.art.hitX || 5); ok(X <= c.x && X >= edge && X - edge <= 26, k + ': the marks of ' + NAME[w] + ' are where the weapon meets it', [X, edge, c.x]); } }
  for (const k of Object.keys(KITS).filter(q => ART[KITS[q].art] && ART[KITS[q].art].floats && q !== 'hunter')) { show([k], []); AU.frames(0.5); const v = View.vis.find(q => q.u.kind === k), y = pressMid(View, v.u).y - v.y - (v.lift || 0), top = v.st.oy, low = top + v.st.h * (v.st.sc || 1); ok(y > top + 4 && y < low - 4, k + ' floats: a hit is on its body', [top, y, low].map(Math.round)); }
  const words = (kinds, off, type, set) => { const F = show(kinds, ['standoff'], type); let n = 0; while (!(F.act && F.act.stand) && n++ < 900) AU.frames(1 / 60); if (!F.act) return []; if (set) set(F); F.press('act', F.act.stand.flash + off); while (!F.act.stand.res && n++ < 1200) AU.frames(1 / 60); return View.nums.map(q => String(q.text != null ? q.text : q.s)); };
  let L = words(['fogfang'], 0.1); ok(L.includes('TURN PUSHED BACK'), 'in time: TURN PUSHED BACK', L); L = words(['shellbeast'], 0.1, 'boss'); ok(L.includes('PUSHED BACK A LITTLE'), 'a boss: PUSHED BACK A LITTLE', L); L = words(['fogfang'], 0.1, 'fight', F => { for (let i = 0; i < 12; i++) fightPush(F, foe(F), 1); }); ok(L.includes('PUSH LIMIT REACHED'), 'no more room: PUSH LIMIT REACHED', L); L = words(['fogfang'], -0.1); ok(L.includes('NEXT TURN SOONER'), 'too early: NEXT TURN SOONER', L);
  App.live = false;
});

// real key events and a controller's, with the keys moved elsewhere; and a run saved and read back
await T('keys and saves', () => {
  const k0 = Settings.keys, pad0 = App.padUsed, now0 = performance.now; performance.now = () => AU.now; const down = (code, pad) => { const e = new KeyboardEvent('keydown', { code, key: 'x' }); if (pad) { e.pad = true; e.controller = true; } window.dispatchEvent(e); window.dispatchEvent(Object.assign(new KeyboardEvent('keyup', { code, key: 'x' }), pad ? { pad: true } : {})); };
  try {
    for (const [what, keys, q, act, pad] of [['the usual keys', {}, 'KeyQ', 'Space', false], ['keys moved to T and J', { q: 'KeyT', act: 'KeyJ' }, 'KeyT', 'KeyJ', false], ['a controller', {}, 'KeyQ', 'Space', true]]) {
      Settings.keys = keys; App.padUsed = pad; run(['showOff@hero', 'standoff']); let F = go(); turnOf(F, 'hero'); App.live = true; App.auto = false; App.screen = 'fight'; Menu.pick = { from: 'skills', move: MOVES.risingEmber, choice: { cmd: 'skill', move: 'risingEmber' } }; Menu.mode = 'target'; Menu.tIndex = 0; AU.frames(0.2);
      down(q, pad); ok(Menu.pick.choice.show, what + ': ' + cueLetter('q') + ' turns Show Off on', Menu.pick.choice); App.live = false; Menu.mode = null;
      run(['standoff']); Run.s.seed = 2; AU.start(ENC(), 'fight'); F = App.F; App.live = true; App.auto = false; App.screen = 'fight'; let n = 0; while (!(F.act && F.act.stand && F.act.stand.lit) && n++ < 400) AU.frames(1 / 60); AU.frames(0.1); down(act, pad); AU.frames(0.05); ok(F.act && F.act.stand && F.act.stand.res === 'first', what + ': ' + cueLetter('act') + ' in time', F.act && F.act.stand); App.live = false;
    }
    Settings.keys = k0; App.padUsed = false; run(['standoff']); Run.s.seed = 2; AU.start(ENC(), 'fight'); let F = App.F, n = 0; App.live = true; App.auto = false; App.screen = 'fight'; while (!(F.act && F.act.stand && F.act.stand.lit) && n++ < 400) AU.frames(1 / 60); AU.frames(0.1); const c = document.querySelector('canvas'), b = c.getBoundingClientRect(), E = (t, X) => c.dispatchEvent(new (X || PointerEvent)(t, { bubbles: true, clientX: b.x + b.width / 2, clientY: b.y + b.height / 2, button: 0, buttons: 1 }));
    E('pointerdown'); E('mousedown', MouseEvent); AU.frames(0.05); E('pointerup'); E('mouseup', MouseEvent); ok(F.act.stand.res === 'first', 'a click in time', F.act.stand.res); App.live = false;
  } finally { Settings.keys = k0; App.padUsed = pad0; performance.now = now0; App.live = false; }
  run(['dontStop@hero', 'showOff@mage', 'standoff']); const s = JSON.parse(JSON.stringify(Run.s)); Run.s = s; const F = go(), h = F.units.find(u => u.kind === 'hero'), m = F.units.find(u => u.kind === 'mage'); ok(F.mods.standoff === 0.4 && modsOf(F, h).dontStop && modsOf(F, m).showOff && !modsOf(F, h).showOff, 'all three are still there after the run is written out and read back', [F.mods.standoff, modsOf(F, h).dontStop]);
});

// ---------------------------------------------------------------- all of it together
await T('sounds', async () => {
  const L = [['dsOpen'], ['dsHit', { who: 'hero', n: 3 }], ['dsHit', { who: 'duelist', n: 5 }], ['dsHit', { who: 'archer', n: 7 }], ['dsHit', { who: 'mage', n: 9 }], ['dsHit', { who: 'healer', n: 12 }], ['dsLast', 1], ['dsLast', 0.25], ['soOpen'], ['soTick'], ['soDrop'], ['soFly'], ['soHit'], ['sdHush'], ['sdFlash'], ['sdDraw'], ['sdHit', 0], ['sdHit', 4], ['sdEarly'], ['uiBack']];
  const gap = 2, sr = 44100, ac = new OfflineAudioContext(2, sr * gap * L.length, sr); Sfx.attach(ac); L.forEach(([n, arg], i) => { if (SOUNDS[n]) try { SOUNDS[n](Sfx, 0.05 + i * gap, arg); } catch (e) { ok(false, 'the sound ' + n, String(e)); } else ok(false, 'the sound ' + n + ' exists'); });
  const d = (await ac.startRendering()).getChannelData(0); L.forEach(([n, arg], i) => { let pk = 0; for (let k = i * gap * sr; k < (i + 1) * gap * sr; k += 3) pk = Math.max(pk, Math.abs(d[k])); ok(pk > 0.01 && pk < 1, 'the sound ' + n + (arg != null ? ' ' + JSON.stringify(arg) : '') + ' plays, peak ' + pk.toFixed(2), pk); });
});
await T('bots', () => {
  const all = ['dontStop@hero', 'dontStop@mage', 'showOff@duelist', 'standoff'].filter(id => BOONS[id.split('@')[0]]); let n = 0, long = 0; const fired = {};
  for (const [enc, type] of [[{ name: 'chk', kinds: ['fogfang', 'fogfang', 'fogfang'], scale: { hp: 1.5, str: 0.6 } }, 'fight'], [{ name: 'chk', kinds: ['shellbeast'], scale: { hp: 0.6, str: 0.5 } }, 'boss']]) for (const sk of [0, 0.5, 1]) for (let s = 1; s <= 2; s++) { run(all, ['mage', 'duelist'], { bench: ['archer', 'healer'] }); const r = AU.fight(enc, type, s, sk); n++; if (r.over === 'long') long++; for (const k in r.fired) fired[k] = (fired[k] || 0) + r.fired[k]; ok(!('showOff' in r.fired), 'the bot never shows off'); }
  ok(!long, n + ' whole fights played by bots at 0, 50 and 100%: every one ends', long); ok(fired.dontStop > 3 && fired.standoff > 3, "Don't Stop and Standoff fire in them", fired);
});
return out;
}
