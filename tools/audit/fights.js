// Campaign encounters in the real game. Areas 1-3 by default, areas:[1,2,3,4,5,6] for the whole road.
// ns overrides n per stage, e.g. ns:{boss:24,elite:10}. gifts:true equips prior boss gifts in areas 5 and 6.
// streaks:true records peak party turns and actions per seed. Include 'duel' in stages for the first Rival duel without the other elites.
// defenses:true records starting defenses, enemy moves, turns lost to Break, enemy-side streaks and the lowest HP fraction of any party member.
//   node tools/audit.js tools/audit/fights.js out.json 6 '{"areas":[1],"skills":[0.4,0.6,0.8],"n":24}'      then node tools/audit/fights-table.js out.json
// The party is set up as a run brings it there (SET below: level, gear, number of boons, bonds), the fight goes through Run.fight (or Run.duel), so scale,
// places, act rules, boons, gear, upgrades and the ultimate's own gauge are the game's. Played by the auto-battle AI with a set share of clean presses (botMake).
// A: areas, stages (early late elite boss opt), only (part of a name), skills, n, seed0, lv (added to the level), boons (times the usual number), gear (tier, in place of the usual),
//    fresh (true: full health and an empty gauge; otherwise the gauge starts between 0 and full, as a run carries it), tweak (code run before the fights, e.g. "KITS.dealer.hp = 9000"), front (only these two come along, nobody waiting: ['archer','healer']), cap (seconds before a fight counts as endless), hits (true: also the biggest unguarded blows)
async (S, N, A) => {
  A = Object.assign({ areas: [1, 2, 3], stages: ['early', 'late', 'elite', 'boss', 'opt'], only: '', skills: [0.4, 0.6, 0.8], n: 24, seed0: 0, lv: 0, boons: 1, gear: null, cap: 1500, tweak: '' }, A || {});
  // nothing here is saved for good (the browser's profile is thrown away), and a fight made while writing is off gets the old Focus-paid ultimates (F.odOn, js/engine.js)
  Store.canWrite = true; Sfx.play = Sfx.wind = () => {}; if (typeof Music !== 'undefined') for (const k of ['play', 'start', 'stop']) if (typeof Music[k] === 'function') Music[k] = () => {};
  Cutscene.play = (id, then) => { if (then) then(); }; if (Cutscene.playAnim) Cutscene.playAnim = (id, E, then) => { if (then) then(0); };
  Ember.start = then => then && then(); hunterJoins = (s, e) => e; if (typeof qsRoll === 'function') qsRoll = (s, e) => e; RunUI.open = function (m) { this.mode = m; };
  if (typeof NobRise !== 'undefined') NobRise.step = NobBoth.step = NobYours.step = null;          // (the scenes between his forms move as they are drawn; nothing is drawn here)
  Bank.save = () => {};
  if (A.tweak) (0, eval)(A.tweak);

  // what a run brings: [level, gear tier, boons (all), of them strong]. By area and act, at an early fight, a late one, the elite, the boss
  // (levels and boons as whole runs arrive: tools/audit/runs-drive.js, 2026-12-23. The fights are built for lvPar, 3 5 7 / 9 11 13 / 15 17 19: a first trip is there a level or two early. A.lv = 1 or 2 for a later one)
  const SET = {
    1: [[1, 0, 1, 0], [2, 0, 4, 1], [2, 0, 5, 1], [3, 0, 7, 2]], 2: [[4, 1, 8, 2], [4, 1, 10, 3], [4, 1, 10, 4], [5, 1, 12, 4]], 3: [[5, 1, 14, 5], [6, 1, 18, 7], [6, 1, 20, 8], [6, 1, 21, 9]],
    4: [[8, 2, 1, 0], [8, 2, 3, 1], [8, 2, 3, 1], [9, 2, 5, 2]], 5: [[9, 2, 6, 2], [9, 2, 8, 3], [9, 2, 8, 3], [10, 2, 11, 4]], 6: [[10, 2, 13, 5], [11, 2, 16, 6], [11, 2, 16, 6], [12, 2, 18, 7]],
    7: [[14, 3, 1, 0], [14, 3, 3, 2], [14, 3, 3, 2], [15, 3, 5, 3]], 8: [[15, 3, 6, 3], [15, 3, 8, 4], [15, 3, 8, 4], [16, 3, 10, 5]], 9: [[16, 3, 12, 6], [17, 3, 16, 8], [17, 3, 16, 8], [17, 3, 20, 10]],
  };
  // Late-game benchmarks, not estimates of what a first visit can afford.
  // Act par at the boss, one level lower on the opening road, boons carried between acts.
  for (let act = 10; act <= 18; act++) {
    const i = (act - 1) % 3, area = Math.ceil(act / 3);
    const gear = area - 1 + (A.gifts && area >= 5 ? 2 : 0);
    SET[act] = [[1, 3, 3, 4], [5, 8, 8, 10], [12, 15, 16, 18]][i].map((n, stage) =>
      [lvPar(i + 1, area) - (stage === 0 ? 1 : 0), gear, n, Math.round(n * 0.4)]);
  }
  if (A.set) for (const a in A.set) SET[a] = A.set[a];
  // the optional bosses: [name, kinds, act, level they come at (the level each was built for), more of the encounter, who comes]
  const OPT = [
    ['The Dealer', ['dealer'], 1, 5, { field: 'cliff' }], ['The Ink Master', ['inkmaster'], 2, 6, {}], ['Sable', ['sable'], 3, 9, {}], ['Six-Shot', ['sixshot'], 4, 10, {}], ['The Storm Drummer', ['drummer'], 4, 10, { field: 'steppe' }], ['The Outrider', ['outrider', 'outhorse'], 4, 11, {}],
    ['The Shrouded Man', ['shroud'], 5, 14, { field: 'ridgenight', calm: true }], ['The Moon Reaper', ['reaper'], 5, 13, { field: 'hillsnight' }], ['The Collector', ['collector'], 6, 15, {}], ['The Saint', ['saint'], 6, 15, { field: 'hillsnight', calm: true }], ['The Two as One', ['asone'], 6, 16, { field: 'hillsnight', calm: true }],
    ['The Magistrate', ['magistrate'], 8, 19, { field: 'hangcourt' }], ['Nobody (from form 1)', ['nobody'], 6, 16, { calm: true }],
  ];
  // Read the actual encounter and its scale, including solo duels. No event-specific choices or handicaps.
  for (const id of ['haru', 'climber', 'juggler', 'thread', 'fairfoul', 'modeller', 'odile', 'rival4', 'otto', 'lodger', 'fiveoclock', 'darklantern', 'lastchair']) {
    const road = ROAD_EVENTS[id], act = road?.act;
    if (!A.stages.includes('opt') || !SET[act] || !A.areas.includes(Math.ceil(act / 3))) continue;
    const e = road.choices?.find(c => c.fight)?.fight;
    if (e?.kinds) OPT.push([e.name, e.kinds, act, SET[act][2][0], e]);
  }
  const ALL = ['hero', 'mage', 'duelist', 'archer', 'healer'], cap1 = k => k[0].toUpperCase() + k.slice(1);
  // who is there: act 1 Sophie; act 2 Simon too; act 3 all five (they join at its second stop). An optional boss is only met by someone who has the act's people
  const WHO = a => (a === 1 ? ['mage'] : a === 2 ? ['mage', 'duelist'] : ['mage', 'duelist', 'archer', 'healer']);
  // gear: 0 the plain set everyone starts with, 1 one made piece each (common weapon) and a coat, 2 rare at +2 (what a save that has cleared area 1 has), 3 epic weapon and mail at +2
  const GEARS = [null,
    { hero: [['quillSabre', 1], ['boarhideCoat', 0], ['base_hero_charm', 0]], mage: [['mageTome', 1], ['featherCloak', 0], ['base_mage_charm', 0]], duelist: [['boarFoil', 1], ['boarhideCoat', 0], ['base_duelist_charm', 0]], archer: [['hideBow', 1], ['featherCloak', 0], ['base_archer_charm', 0]], healer: [['duskLantern', 1], ['featherCloak', 0], ['base_healer_charm', 0]] },
    { hero: [['ashenBlade', 2], ['bastionCoat', 2], ['frostBead', 2]], mage: [['runeGrimoire', 2], ['windrunner', 2], ['duskCharm', 2]], duelist: [['talonEstoc', 2], ['boarhideCoat', 2], ['tuskToken', 2]], archer: [['talonLongbow', 2], ['featherCloak', 2], ['tuskToken', 2]], healer: [['runeLantern', 2], ['boarhideCoat', 2], ['tuskToken', 2]] },
    { hero: [['herdersEdge', 2], ['ashCoat', 2], ['jackalEye', 1]], mage: [['glassFolio', 2], ['waxCoat', 1], ['clayMask', 0]], duelist: [['wirepoint', 2], ['bastionCoat', 2], ['duskCharm', 2]], archer: [['ramhornBow', 2], ['bastionCoat', 2], ['duskCharm', 2]], healer: [['stormLamp', 2], ['bastionCoat', 2], ['frostBead', 2]] }];
  // 4/5: full crafted sets +2. 6/7: untempered gifts and earlier +2 armor and charms.
  for (const [weapons, armor, charms] of [
    [['wreckblade', 'shipsLog', 'fishbone', 'driftBow', 'glassFloat'], ['oilskin', 'stewardJacket', 'diverSuit'], ['gullCharm', 'nightCandle', 'spyglass']],
    [['whalebone', 'deadReckoning', 'marlinspike', 'ribBow', 'deckLamp'], ['patchCoat', 'medalJacket', 'corkVest'], ['secondHat', 'tideTable', 'prism5']],
  ]) GEARS.push(Object.fromEntries(ALL.map((k, i) => [k, [weapons[i], armor[i % 3], charms[i % 3]].map(id => [id, 2])])));
  for (const [i, weapons] of [
    ['boathook', 'guestBook', 'carvingKnife', 'mooringBow', 'pilotLamp'],
    ['boathook', 'theCrank', 'brittle', 'ninthHarpoon', 'theCup'],
  ].entries()) GEARS.push(Object.fromEntries(ALL.map((k, j) =>
    [k, [[weapons[j], 0], i && !j ? ['oldDoor', 0] : GEARS[2][k][1], GEARS[2][k][2]]])));
  const rng = s => makeRng((s * 2654435761) >>> 0);

  // a save as it is on reaching this act, and a run in it
  function party(act, LV, tier, boons, strong, seed) {
    const area = Math.ceil(act / 3), who = WHO(act), B = Bank.story;
    Bank.gear = []; Bank.wornAll = { hero: { weapon: null, armor: null, charm: null } }; Bank.uid = 1; Bank.lv = {}; Bank.pouch = Object.assign({}, POUCH_START); Bank.items = {};
    for (const k in B) delete B[k];
    Object.assign(B, { intro: true, lessons86: true, metFx: { all: true }, campFirst: true, campNight: true, campActNight: true, ashFirst: true, nestGround: true, gateFive: true, gateTop: true, areaView3: true, abbeyMet: true, abbeyThanked: true, fiveBack: true, rival2Met: true, rival3Met: true, looked: { _gloss: true } });
    for (const id in COACH) B['taught.' + id] = true;
    for (const k of who) B['met' + cap1(k)] = true;
    if (act > 1) { B.beatShell = true; B.reach1 = Math.min(3, act); } if (act > 2) B.rival1 = 'won'; if (area > 1) { B.cleared1 = true; B.reach2 = Math.min(3, act - 3); B.bearerSword = true; B.metStranger = true; } if (area > 2) { B.cleared2 = true; B.reach3 = act - 6; }
    if (act >= 6) { B.kindle = true; B.nestWon = true; }          // (Kindle comes with the nest)
    Bank.arts = {};
    for (let j = 1; j < area; j++) B['cleared' + j] = true;
    if (area > 1) { B.bonds = { begun: 1 }; const pts = { 4: 2, 5: 6, 6: 11, 7: 16, 8: 21, 9: 25 }[act] || 30, F = ['hero', 'mage', 'duelist']; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) B.bonds[bondKey(F[i], F[j])] = pts; }
    baseGearGive();
    if (GEARS[tier]) for (const k of ['hero'].concat(who)) for (const [id, lv] of GEARS[tier][k]) { let p = Bank.gear.find(q => q.id === id && !Bank.wearer(q.uid) && !GEAR[id].base); if (GEAR[id].base) p = Bank.gear.find(q => q.id === id); if (!p) { p = { uid: Bank.uid++, id, lv }; Bank.gear.push(p); } Bank.wornOf(k)[GEAR[id].slot] = p.uid; }
    for (const k of ['hero'].concat(who)) { const gain = {}; const L = Math.max(1, act > 1 && k !== 'hero' && k !== 'mage' ? LV - 1 : LV); for (const s of LV_STATS) gain[s] = lvAvgGain(k, s, L); Bank.lv[k] = { lv: L, xp: 0, gain }; const r = rng(seed * 31 + ALL.indexOf(k)); for (const n of UP_LEVELS) if (n <= L) { const id = UPS[k][n][r() < 0.5 ? 0 : 1]; Ups.set(k, n, id); } }
    applyArts(); if (typeof hintsOff === 'function') hintsOff();
    App.area = area; App.pickAct = act; App.seed = seed; Bank.who = 'hero'; Run.start(seed);
    const s = Run.s; s.act = act;
    for (const kind of who) if (!s.party.some(p => p.kind === kind)) { const g = wornNowOf(kind), hp = fighterWith(kind, g).hp; s.party.push({ kind, hp, hpMax: hp, gear: g }); }
    s.party.sort((a, b) => ALL.indexOf(a.kind) - ALL.indexOf(b.kind)); if (A.front) s.party = s.party.filter(p => A.front.includes(p.kind)); s.at = Object.keys(s.map.nodes)[1]; s.path = [s.at, s.at]; s.n = 3 + seed % 11; s.gold = 60;
    // the boons it has picked up: each a choice out of what the game would have offered, strong ones as after an elite or in a chest
    const r = rng(seed * 77 + act); for (let i = 0; i < boons; i++) { const P = Run.pick(i < strong).filter(Boolean); if (P.length) Run.gain(P[Math.floor(r() * P.length)]); }
    for (const p of runParty(s)) p.set(p.hpMax);
    if (!A.fresh) { s.od = Math.floor(r() * OD_MAX * 0.99); for (const p of s.party) p.od = Math.floor(r() * OD_MAX * 0.99); }
    return s;
  }
  // the rows this tab does
  const ROWS = [];
  for (const act of Object.keys(SET).map(Number)) { if (!A.areas.includes(Math.ceil(act / 3))) continue; const E = ACTS[act].enc || ENCOUNTERS;
    if (A.acts && !A.acts.includes(act)) continue;
    ['early', 'late', 'elite', 'boss'].forEach((st, i) => { for (const e of E[st] || ENCOUNTERS[st]) {
      const duel = st === 'boss' && e.kinds.includes('rival');
      for (const solo of duel ? [true, false] : [false]) ROWS.push({ name: (act === 1 && st === 'boss' ? '' : '') + e.name + (duel ? solo ? ' (alone)' : ' (together)' : ''), act, st, e, set: SET[act][i], solo: duel ? solo : null }); } });
    if (act === 2) ROWS.push({ name: 'The Rival (duel 1, alone)', act, st: 'elite', e: { name: 'The Rival', kinds: ['rival'] }, set: [4, SET[2][0][1], SET[2][0][2], SET[2][0][3]], duel1: true });
    for (const [name, kinds, a, lv, more] of OPT) if (a === act) ROWS.push({ name, act, st: 'opt', e: Object.assign({ name, kinds }, more), set: [lv, SET[act][2][1], SET[act][2][2], SET[act][2][3]] }); }
  const want = ROWS.filter(R => (A.stages.includes(R.st) || (R.duel1 && A.stages.includes('duel'))) && (!A.only || [].concat(A.only).some(o => R.name.toLowerCase().includes(o.toLowerCase()))));
  const cells = []; want.forEach(R => A.skills.forEach(k => { for (let i = 0; i < (A.ns?.[R.st] ?? A.n); i++) cells.push([R, k, i]); }));
  // (dealt out by fight number, so every tab has some of each)
  const mine = cells.filter((c, i) => (i * 7 + Math.floor(i / N)) % N === S), out = {};
  for (const [R, skill, i] of mine) {
    const key = R.act + '|' + R.st + '|' + R.name + '|' + skill, seed = A.seed0 + i + 1, LV = (A.lvAt && A.lvAt[R.name]) || R.set[0] + A.lv;
    const O = out[key] = out[key] || { act: R.act, st: R.st, name: R.name, skill, lv: LV, gear: A.gear != null ? A.gear : R.set[1], boons: Math.round(R.set[2] * A.boons), won: [], t: [], turns: [], ht: [], hp: [], ko: [], hit: [], foe: [], one: [], big: {}, long: 0, err: [] };
    try {
      party(R.act, LV, O.gear, O.boons, Math.round(R.set[3] * A.boons), seed * 13 + R.act * 1000);
      const s = Run.s, e = Object.assign({}, R.e); if (R.st === 'opt' && R.e.kinds[0] === 'collector') { const P = COLLECT_EIGHT.slice(), q = rng(seed * 5); e.cqPicks = [0, 1, 2].map(() => P.splice(Math.floor(q() * P.length), 1)[0]); }
      s.rv2Met = s.rv3Met = s.s3Met = true; App.F = null; App.auto = true;
      if (R.duel1) Run.duel(e); else Run.fight(e, R.st === 'early' || R.st === 'late' ? 'fight' : R.st === 'opt' ? 'elite' : R.st);
      if (!App.F && R.solo != null) RunUI.event.choices[R.solo ? 0 : 1].act();
      const F = App.F; if (!F) { O.err.push('no fight'); continue; }
      const H0 = F.units.filter(u => u.side === 'hero').concat(F.bench || []), B = botMake(F, { seed: seed * 31 + 7, skill, auto: true }), down = new Set(); let big = 0, bigBy = '', heroTurns = 0, t0 = null, last = null;
      const peak = A.streaks && { seed, turns: 0, actions: 0, after: null, moves: [] };
      const enemies = A.defenses && F.units.filter(u => u.side === 'enemy');
      const defense = A.defenses && {
        seed, duel: !!R.duel1, low: 1, moves: [], phases: 0, enemyRun: 0,
        foes: enemies.map(u => ({ kind: u.kind, hp: u.hpMax, def: u.st.def, res: u.st.res, stagger: u.stagMax, acts: 0, lost: 0 }))
      };
      let consecutive = 0;
      let seen = null, after = null, regular = 0;
      const moves = [];
      while (!F.over && F.t < A.cap) {
        botStep(B); const hp = F.units.map(u => u.hp); F.step();
        // A multi-hit move counts once. A lost enemy turn leaves the streak intact.
        if ((peak || defense) && F.act && F.act !== seen) {
          seen = F.act;
          if (seen.actor.side === 'enemy') {
            after = seen.id; regular = 0; moves.length = 0;
            if (defense) {
              defense.moves.push(seen.id);
              const foe = defense.foes[enemies.indexOf(seen.actor)];
              if (foe) foe.acts++;
              if (seen.phaseOpener) defense.phases++;
              if (!seen.free) defense.enemyRun = Math.max(defense.enemyRun, ++consecutive);
            }
          } else if (peak) {
            moves.push(seen.id);
            if (!seen.free) regular++;
            peak.turns = Math.max(peak.turns, regular);
            if (moves.length > peak.actions) {
              peak.actions = moves.length; peak.after = after; peak.moves = moves.slice();
            }
          }
          if (seen.actor.side === 'hero') consecutive = 0;
        }
        if (defense) {
          for (const u of H0) defense.low = Math.min(defense.low, Math.max(0, u.hp) / u.hpMax);
          for (const v of F.events) if (v.type === 'lost' && !v.why) {
            const foe = defense.foes[enemies.indexOf(v.unit)];
            if (foe) foe.lost++;
          }
        }
        if (t0 == null && F.stats.turns) t0 = F.t; if (F.turn !== last || F.stats.turns !== O.tn) { if (F.stats.turns !== O.tn && F.turn && F.turn.side === 'hero') heroTurns++; O.tn = F.stats.turns; last = F.turn; }
        for (const v of F.events) if (v.type === 'land' && v.act.actor.side === 'enemy') { const u = v.blow.struckU || v.blow.tgt || v.act.target; if (u && u.side === 'hero' && v.dmg / u.hpMax > big) { big = v.dmg / u.hpMax; bigBy = v.act.id + ' on ' + u.kind + ' (' + v.grade + ')'; } const j = F.units.indexOf(u); if (u && u.side === 'hero' && v.dmg / u.hpMax >= 0.5) { const q = v.act.id + ' ' + v.grade; (O.big[q] = O.big[q] || []).push([u.kind, +(v.dmg / u.hpMax).toFixed(2), j >= 0 && hp[j] >= u.hpMax * 0.98 ? 1 : 0, i, v.dmg / u.hpMax >= 1.4 ? (Run.s.boons || []).map(b => b.id || b).join('+') + ' |fx ' + Object.keys(u.fx || {}).join('+') : '']); } if (u && u.side === 'hero' && j >= 0 && hp[j] >= u.hpMax * 0.98 && u.down) O.one.push(v.act.id + ' on ' + u.kind + ' (' + v.grade + ') ' + Math.round(100 * v.dmg / u.hpMax) + '%'); }
        F.events.length = 0; for (const u of F.units) if (u.side === 'hero' && u.down) down.add(u.kind);
        if (F.over) F.nobDone = true;
      }
      const won = F.over === 'won' ? 1 : 0, hs = [...new Set(F.units.filter(u => u.side === 'hero').concat(F.bench || []))], es = F.units.filter(u => u.side === 'enemy');
      if (peak) (O.streaks || (O.streaks = [])).push(peak);
      if (defense) {
        defense.low = +defense.low.toFixed(3);
        (O.defenses || (O.defenses = [])).push(defense);
      }
      if (!F.over) O.long++;
      O.won.push(won); O.t.push(+(F.t - (t0 || 0)).toFixed(1)); O.turns.push(F.stats.turns); O.ht.push(heroTurns); O.ko.push(down.size); O.hit.push([+big.toFixed(3), bigBy]);
      if (won) O.hp.push(+(hs.reduce((a, u) => a + Math.max(0, u.hp), 0) / hs.reduce((a, u) => a + u.hpMax, 0)).toFixed(3)); else { const b = es.find(u => KITS[u.kind].boss || KITS[u.kind].bossy) || es[0]; O.foe.push(+(Math.max(0, b.hp) / b.hpMax).toFixed(3)); }
    } catch (x) { O.err.push(String(x && x.stack || x).split('\n').slice(0, 3).join(' < ').slice(0, 300)); }
  }
  return Object.values(out);
}
