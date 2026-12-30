'use strict';
// AREA 6'S BOONS, AND THE TWO KEEPSAKES FROM ITS SECRET BOSSES (docs/plan/83-area-6-again.md section 11, docs/plan/78-area-6.md section 9; 2026-12-28).
// They come up in area 6 only (js/boons-ash.js hides them elsewhere), the ones about an act's own rule in that act only: company in the fleet, footprints on the beach.
//   Everybody Knows Somebody, All Together (act 16) · Well-Trodden, In Your Footsteps (act 17) · No Bench, Half a Step Behind, Nearly There, Up First, Nothing Twice
//   The Small Boat (Gunnar's, js/fiveoclock.js) · The False Bottom (the Smuggler's, js/darklantern.js)
// The rules are wrapped round the engine and run in Node too (tools/area6giftcheck.js); what they look like is at the end. Their company and footprint rules are in js/foes/{alongside,prints}-moves.js.
Object.assign(FIGHT_MODS, {
  twoCalls: 0,      // Everybody Knows Somebody: company can be called for once more
  allTogether: 0,   // All Together: whoever comes alongside, everyone gets this share of HP back
  trod: 0,          // Well-Trodden: this many more steps to a line of footprints (js/foes/prints-moves.js, ftpMax)
  inSteps: 0,       // In Your Footsteps: an ally's line counts as your own (ftpHeld)
  noBench: 0,       // No Bench: this much more while nobody's down
  halfStep: 0,      // Half a Step Behind: the bench gets this share of HP each time everyone's had a turn
  nearlyThere: 0,   // Nearly There: this much more for each fight won this act, up to A6_NEAR of them
  firstTwice: 0,    // Up First: the first of the party to act goes again
  nothingTwice: 0,  // Nothing Twice: this much more with a move that isn't the one from their last turn
  smallBoat: 0,     // The Small Boat: once a run, whoever's about to fall gets this share of HP
});
const A6_NEAR = 10;
if (typeof BOONS !== 'undefined') {
  const act = (...n) => () => typeof Run !== 'undefined' && !!Run.s && n.includes(Run.s.act);
  const B6 = {
    twoCalls:     { party: true, tier: 2, name: 'Everybody Knows Somebody', text: 'Call for company twice per fight, once from each boat.', mod: { twoCalls: 1 }, ashNeeds: act(16) },
    allTogether:  { party: true, tier: 1, name: 'All Together', text: 'When a boat comes alongside, everyone recovers 10% HP.', mod: { allTogether: 0.1 }, ashNeeds: act(16) },
    wellTrodden:  { party: true, tier: 1, name: 'Well-Trodden', text: 'Following their own footprints can bring a fighter\'s next turn up to 40% sooner.', mod: { trod: 2 }, ashNeeds: act(17) },
    inSteps:      { party: true, tier: 2, name: 'In Your Footsteps', text: "Fighters can follow each other's footprints as well as their own.", mod: { inSteps: 1 }, ashNeeds: act(17) },
    noBench:      { party: true, tier: 1, name: 'No Bench', text: 'While everyone is standing, the party deals 8% more damage.', mod: { noBench: 0.08 } },
    halfStep:     { party: true, tier: 1, name: 'Half a Step Behind', text: 'Each time every active ally has had a turn, the bench recovers 4% HP.', mod: { halfStep: 0.04 } },
    nearlyThere:  { party: true, tier: 1, name: 'Nearly There', text: "Each win this act adds 2% to the party's damage, up to 20%. Earlier wins this act count.", mod: { nearlyThere: 0.02 } },
    firstTwice:   { party: true, tier: 3, change: true, name: 'Up First', text: 'In each fight, the first fighter to act takes a second turn right away.', mod: { firstTwice: 1 } },
    nothingTwice: { party: true, tier: 2, name: 'Nothing Twice', text: 'A fighter who uses a different move than last turn deals 10% more damage.', mod: { nothingTwice: 0.1 } },
  };
  for (const id in B6) BOONS[id] = Object.assign({ area: 6, set: true }, B6[id]);
  const K6 = {
    kSmallBoat:   { name: 'The Small Boat', text: 'The first ally to fall this run gets back up with half their HP.', mod: { smallBoat: 0.5 } },
    kFalseBottom: { name: 'The False Bottom', text: 'When this run ends, its three best boons are saved. The next run starts with a choice of one of them.' },
  };
  for (const id in K6) BOONS[id] = Object.assign({ party: true, keep: true, set: true, tier: 2 }, K6[id]);
}

// ---------------------------------------------------------------- the rules
{
  const M = F => F.mods || {}, S = F => (!F.script && typeof Run !== 'undefined' && Run.s) || null, up = F => F.living('hero').filter(h => !h.off), party = F => F.units.concat(F.bench || []).filter(h => h.side === 'hero');
  const all = F => party(F).every(h => !h.down && h.hp > 0), hits = b => b && b.def && (b.def.str || b.def.mag);
  const mf0 = makeFight; makeFight = function (def, o) {
    const F = mf0.apply(this, arguments), s = S(F), m = M(F); F.a6Round = new Set(); F.a6Near = Math.min(A6_NEAR, o && o.a6Near != null ? o.a6Near : (s && s.a6Near && s.a6Near.act === s.act && s.a6Near.n) || 0);
    if (m.noBench && all(F)) fightBoon(F, null, 'noBench'); if (m.nearlyThere && F.a6Near) { fightBoon(F, null, 'nearlyThere'); fightEmit(F, 'a6Near', { k: m.nearlyThere * F.a6Near }); } return F;
  };
  const tb0 = twBoost; twBoost = function (F, a, b, beat) {
    let k = tb0.apply(this, arguments); const u = a.actor, m = M(F); if (beat || !u || u.side !== 'hero' || !hits(b)) return k;
    if (m.noBench && all(F)) k *= 1 + m.noBench; if (m.nearlyThere && F.a6Near) k *= 1 + m.nearlyThere * F.a6Near;
    if (m.nothingTwice && !a.counter && !a.free && u.a6Last && a.move && a.move.name !== u.a6Last) { k *= 1 + m.nothingTwice; fightBoonOnce(F, a, u, 'nothingTwice'); }
    return k;
  };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, r = ea0.apply(this, arguments), m = M(F); if (!u || u.side !== 'hero' || a.free || a.counter || a.comeIn || F.over) return r;
    if (a.move) u.a6Last = a.move.name;
    if (m.firstTwice && !F.a6First && !F.script) { F.a6First = true; if (!u.down && F.living('enemy').length) { u.next = F.now + 0.0004; fightBoon(F, u, 'firstTwice'); } }
    if (m.halfStep) { F.a6Round.add(u.id); if (up(F).every(h => F.a6Round.has(h.id))) { F.a6Round.clear(); const L = []; for (const h of F.bench || []) if (!h.down && h.hp > 0 && h.hp < h.hpMax) { const n = Math.min(h.hpMax - h.hp, Math.ceil(h.hpMax * m.halfStep)); h.hp += n; L.push({ unit: h, n }); } if (L.length) { fightBoon(F, null, 'halfStep'); fightEmit(F, 'a6Bench', { L }); } } }
    return r;
  };
  // company: whoever comes heals everyone; and a second boat, once the first one's gone home
  if (typeof alCome === 'function') {
    const ac0 = alCome; alCome = function (F) { const r = ac0.apply(this, arguments), k = M(F).allTogether; if (r && k) { F.alQ.push([F.t + 0.9, () => { fightBoon(F, null, 'allTogether'); for (const h of party(F)) if (!h.down && h.hp > 0) { const n = Math.min(h.hpMax - h.hp, Math.ceil(h.hpMax * k)); if (n > 0) { h.hp += n; if (F.units.includes(h)) fightEmit(F, 'heal', { unit: h, heal: n }); } } fightEmit(F, 'a6Aboard', {}); }]); F.alQ.sort((a, b) => a[0] - b[0]); } return r; };
    const cl0 = alCall; alCall = function (F, id) { const r = cl0.apply(this, arguments); if (r && M(F).twoCalls && !F.al.again && F.al.two.length > 1) { F.al.again = id; F.al.used = null; F.al.two = F.al.two.filter(q => q !== id); fightBoon(F, null, 'twoCalls'); } return r; };
  }
  // the small boat: once a run
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
    const k = M(F).smallBoat, s = S(F), w = u.ward ? u.ward.n : 0; if (!(k && u.side === 'hero' && !u.down && u.hp > 0 && dmg >= u.hp + w && !F.a6Boat && !(s && s.a6Boat) && !F.drill)) return fh0.apply(this, arguments);
    const r = fh0.call(this, F, u, Math.max(0, u.hp + w - 1)); F.a6Boat = true; if (s) s.a6Boat = true; const n = Math.max(1, Math.round(u.hpMax * k)) - u.hp; u.down = false; u.hp = Math.max(u.hp, Math.round(u.hpMax * k)); fightBoon(F, u, 'smallBoat'); fightEmit(F, 'a6Boat', { unit: u, n: Math.max(0, n) }); return r;
  };
}
// ---------------------------------------------------------------- over the run: the wins of this act, and what's under the boards
// which three are hidden: the best, and the newest of those. Nothing that only means something in one area, and no keepsakes
const a6Hide = s => [...new Set((s.boons || []).slice().reverse())].filter(e => { const B = boonOf(e); return B && !B.keep && !(B.area && B.ashNeeds) && !B.gone; }).map((e, i) => [e, i]).sort((a, b) => (boonOf(b[0]).tier || 1) - (boonOf(a[0]).tier || 1) || a[1] - b[1]).slice(0, 3).map(q => q[0]);
if (typeof Run !== 'undefined' && Run.afterFight && typeof RunUI !== 'undefined') {
  const af0 = Run.afterFight; Run.afterFight = function (F) { const s = this.s; if (s && F && F.over === 'won') { const N = s.a6Near && s.a6Near.act === s.act ? s.a6Near : (s.a6Near = { act: s.act, n: 0 }); N.n++; } return af0.apply(this, arguments); };
  const er0 = Run.endRun; Run.endRun = function () { const s = this.s, L = s && this.owns('kFalseBottom') ? a6Hide(s) : []; if (L.length) Bank.story.falseBottom = L; return er0.apply(this, arguments); };
  let due = null; const st0 = Run.start; Run.start = function () { due = Bank.story.falseBottom || null; const r = st0.apply(this, arguments); if (due && this.s) { this.s.a6Hid = due; due = null; } return r; };
  const op0 = RunUI.open; RunUI.open = function (mode) {
    const s = Run.s; if (mode === 'map' && s && !s.result && (due || s.a6Hid)) {
      const on = k => !k || k === 'hero' || (s.party || []).some(p => p.kind === k), L = (due || s.a6Hid).filter(e => BOONS[boonId(e)] && on(boonWho(e))); due = null; s.a6Hid = null; delete Bank.story.falseBottom;
      if (L.length) { this.reward = { gold: 0, boons: L, title: 'UNDER THE BOARDS', drops: [], embers: 0, plain: 'Choose one boon to bring back from the last run' }; op0.call(this, 'reward'); Sfx.play('a6Shut'); return; }
    }
    return op0.apply(this, arguments);
  };
}

// ---------------------------------------------------------------- their pictures
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // two boats, two lamps, one hand up between them
    twoCalls: ['.......c.......', '......ccc......', '......ccc......', '.y....ccc....y.', 'yyy...crc...yyy', '.y....rrr....y.', '.b....rrr....b.', '.b....RrR....b.', '.b...........b.', 'cbccccc.cccccbc', 'cbbbbbc.cbbbbbc', '.bBBBb...bBBBb.', '..bbb.....bbb..', 'ii...iiiii...ii', '.IIIII...IIIII.'],
    // five cups round one pot
    allTogether: ['.....w...w.....', '......w...w....', '.....w...w.....', '...............', '....sssssss....', '...sSSSSSSSs...', '..sssssssssss..', '..sSrrrrrrrSs..', 'ss.sSSSSSSSd.ss', '.s.sSSSSSSSd.s.', '...sSSSSSSSd...', '.n..ddddddd..n.', 'nnn...nnn...nnn', 'nrn...nrn...nrn', 'nnn...nnn...nnn'],
    // the same five steps, deeper each time
    wellTrodden: ['...........aa..', '..........aaaa.', '..........aaaa.', '...........aa..', '......nn...aa..', '.....nnnn......', '.....nNNn..aa..', '......nn.......', '.nn...nn.......', 'nNNn...........', 'nNNn..nn.......', '.nn............', '.nn............', '...............', '.nn............'],
    // small feet in big footprints
    inSteps: ['..aaaa.........', '.aaaaaa........', '.aarraa........', '.aarraa........', '.aarraa..aaaa..', '..aaaa..aaaaaa.', '..aaa...aarraa.', '..aaa...aarraa.', '..ara...aarraa.', '..aaa....aaaa..', '...a.....aaa...', '.........aaa...', '.........ara...', '.........aaa...', '..........a....'],
    // a bench, tipped up against the wall
    noBench: ['..........bb...', '.........cbb...', '........cbbB...', '.......cbbB....', '......cbbB.....', '..b..cbbB......', '...bcbbB..b....', '...cbbB..b.....', '..cbbBb.b......', '.cbbB..b.......', '.bbB....b......', '..b............', '...............', 'NNNNNNNNNNNNNNN', '...............'],
    // two pairs of boots, one half a step behind
    halfStep: ['...............', '........bbb....', '........bbb....', '........bbb....', '.vvv....bbb....', '.vvv....bbbb...', '.vvv....bbbbbb.', '.vvv....bbbbbbb', '.vvvv...BBBBBBB', '.vvvvvv........', '.vvvvvvv.......', '.XXXXXXX.......', '...............', 'nnnnnnnnnnnnnnn', '.N..N...N..N...'],
    // the light, a good deal closer than it was
    nearlyThere: ['.......y.......', '...y...y...y...', '....y.....y....', '......www......', 'yy...wyyyw...yy', '.....wyyyw.....', '....wwyyyww....', '...aaaaaaaaa...', '..aaaaaaaaaaa..', '.aaaAAaaaaaaaa.', 'aaaaaaaaAAaaaaa', 'iiiiiiiiiiiiiii', 'IIIiIIIiIIIiIII', 'iIIIiIIIiIIIiII', 'IIIIIIIIIIIIIII'],
    // a boot already on the stairs, and another
    firstTwice: ['.........rrr...', '....y....rrr...', '...yy....rrr...', '..yyy.y..rrr...', '...yy.yy.rrrr..', '....y.yyyrrrrr.', '......yy.RRRRR.', '......y.nnnnnnn', '.........NNNNNN', '.rrr....nNNNNNN', '.rrrrr..nNNNNNN', '.RRRRRnnnNNNNNN', 'nnnnnnnNNNNNNNN', 'NNNNNNNNNNNNNNN', '...............'],
    // a crossed-out one, and a new one
    nothingTwice: ['...s...........', '...s.......y...', '...s......yyy..', 'r..s..r..yygyy.', '.r.s.r....ygy..', '..rsr.....ygy..', '...r......ygy..', '..rsr.....ygy..', '.r.s.r....ygy..', 'r..s..r...ygy..', '.ggggg...bbbbb.', '...b.......b...', '...b.......b...', '...B.......B...', '...............'],
    // a toy boat with a string on it
    kSmallBoat: ['......w........', '......ww.......', '......www......', '......wwww.....', '......wwwww....', '......wwwwww...', '......b........', '......b........', 'rrrrrrrrrrrrrr.', '.rrrrrrrrrrrr.n', '.RrrrrrrrrrR.n.', '..RRRRRRRRR.n..', 'ii.iii.iii.n.ii', '.IIIIIIIIIIIII.', '...............'],
    // a chest with one drawer too many
    kFalseBottom: ['..ccccccccccc..', '.cbbbbbbbbbbbc.', '.bbbbbbbbbbbbb.', '.BBBBBggGBBBBB.', '.bbbbbgGgbbbbb.', '.bbbbbbgbbbbbb.', '.bbbbbbbbbbbbb.', '.BBBBBBBBBBBBB.', '...............', '.yy.yyyyyyy.yy.', 'cbbbbbbbbbbbbbc', 'cbvvvbrrrbmmmbc', 'cbvXvbrRrbmMmbc', 'cbbbbbbbbbbbbbc', '.BBBBBBBBBBBBB.'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}

// ---------------------------------------------------------------- what they look like in a fight
if (typeof View !== 'undefined' && typeof FX_KINDS !== 'undefined') {
  // the small boat: it comes up under them out of a ring of water, and sets them on their feet
  FX_KINDS.a6Skiff = (q, e, u, s) => {
    const v = e.v, up = smooth(clamp((s - 0.12) / 0.34, 0, 1)), go = smooth(clamp((s - 1.05) / 0.4, 0, 1)), y = v.y + 7 + 26 * (1 - up) + 24 * go + 1.5 * Math.sin(s * 7), x = v.x + 1, a = Math.min(clamp(s / 0.12, 0, 1), 1 - go); if (a <= 0) return;
    const R = (px, py, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(px), Math.round(py), w, h); };
    q.save(); q.beginPath(); q.rect(x - 80, v.y - 130, 160, 139); q.clip(); q.globalAlpha = a;
    // hull: a proper little rowing boat, 58 across, with a lit rim
    for (let j = 0; j < 13; j++) { const w = 58 - j * 1.4 - (j > 8 ? (j - 8) * 5 : 0), c = j < 2 ? '#ffe9b8' : j < 4 ? '#e85848' : j < 6 ? '#fff4e0' : j < 10 ? '#c83c38' : '#7a1c28'; R(x - w / 2 + (j < 5 ? 2 - j * 0.5 : 0), y - 10 + j, w, 1, c); } R(x - 31, y - 13, 7, 4, '#e85848'); R(x + 24, y - 14, 8, 5, '#e85848'); R(x + 30, y - 15, 3, 3, '#ffe9b8'); for (let j = -2; j < 3; j++) R(x + j * 11, y - 1, 1, 3, '#8a2430');
    q.restore();
    // the water it came up through
    for (let r = 0; r < 3; r++) { const k = (s - 0.08 - r * 0.1) / 0.6; if (k <= 0 || k >= 1) continue; q.save(); q.globalAlpha = (1 - k) * 0.9; const W = 20 + 44 * k, H = 5 + 9 * k; for (let i = 0; i < 30; i++) { const z = i / 30 * TAU; R(v.x + Math.cos(z) * W, v.y + 7 + Math.sin(z) * H, 3, r ? 1 : 2, r ? '#6cc0e0' : '#eafcff'); } q.restore(); }
    for (let i = 0; i < 22; i++) { const h = n => hash2(i, n, 7717), k = (s - 0.12 - h(1) * 0.1) / (0.5 + 0.2 * h(2)); if (k <= 0 || k >= 1) continue; R(v.x + (h(3) - 0.5) * 84 * (0.4 + 0.6 * k), v.y + 6 - Math.sin(k * Math.PI) * (18 + 44 * h(4)), 2, 3, i % 3 ? '#8ad4ee' : '#ffffff'); }
  };
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments), T = e.t; try {
      if (e.type === 'a6Boat') { const p = this.of(e.unit); Fx.list.push({ type: 'a6Skiff', t0: T, life: 1.5, v: p, front: true }); const Y = p.y - ((ART[artOf(e.unit.kind)] || {}).tall || 60) - 80; this.num(e.unit, p.x, Y, '+' + e.n, 'glow', T + 0.3); if (typeof Sfx !== 'undefined') { Sfx.play('a6Cork', 0.02); Sfx.play('splash', 0.1); Sfx.play('mend', 0.3); } }
      if (e.type === 'a6Near') this.num(null, 214, 150, 'DAMAGE +' + Math.round(e.k * 100) + '%', 'haste', T + 0.7);
      if (e.type === 'a6Bench') { this.num(null, 150, 196, 'BENCH +' + e.L.reduce((n, q) => n + q.n, 0), 'heal', T + 0.25); }
    } catch (err) { console.error(err); } return r;
  }; for (const k in on0) View.on[k] = on0[k];
}
