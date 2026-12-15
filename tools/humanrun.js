'use strict';
// The whole game played start to end by tools/humanbot.js (a bot that presses like a person: only from what shows on
// screen, with human timing, learning each move as it sees it). tools/humanrun.html?who=average&runs=40&seed=1
// From an empty save it plays run after run in one page (levels, unlocks and the bot's memory of every move carry over),
// moves on to area 2 once area 1 is cleared, and stops when area 2 is cleared or after `runs` runs. Nothing is saved.
// The menu, boons, map and shops are the autopilot's (tools/autorun.js), as before. Progress: window.HR (JSON-able);
// node tools/humanrun-drive.js drives it in headless Chrome and writes the results.
// (2026-12-12) &fight=inkmaster&lv=6&party=mage,duelist&bench=&runs=20 : only that fight, over and over (the bot learns it as it
// goes; &fresh=1: it forgets between fights). With the driver: HR_EXTRA='&fight=inkmaster&lv=6&party=mage,duelist'.
(() => {
  const Q = new URLSearchParams(location.search);
  const WHO = Q.get('who') || 'average', SKILL = HUMAN[WHO].skill, MAXR = +(Q.get('runs') || 40), TAG = WHO;
  const HR = window.HR = { who: WHO, runs: [], tally: {}, done: false, t0: Date.now() }, MEM = {};
  humanWatch();
  if (Q.get('tweak')) (0, eval)(Q.get('tweak'));          // (2026-12-12) try other numbers: &tweak=KITS.sixshot.hp=9000
  let SEED = 1000 * (+(Q.get('seed') || 1));

  Store.canWrite = false;
  Settings.music = false; Settings.sound = false; if ('sfxVol' in Settings) Settings.sfxVol = 0;
  // fights are never drawn; the game's own clock never runs
  render = () => {};
  fastForward = () => false;
  let now = 1000;
  let R = { tag: TAG, i: 0, seed: SEED, fights: [], errs: [], stuck: [], t0: Date.now() };
  window.addEventListener('error', e => R.errs.length < 20 && R.errs.push(String(e.message) + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  // (plan 36) a view error must not end a run that is never drawn: note it once and go on
  const vOn = View.on; View.on = function (e) { try { return vOn.call(this, e); } catch (err) { const m = 'view: ' + err.message + ' on ' + e.type + (e.unit ? ' ' + e.unit.kind + '#' + e.unit.id + '/' + (App.F ? App.F.units.length : '?') + ' ' + (App.F && App.F.def ? App.F.def.name : '') : ''); if (!R.errs.includes(m)) R.errs.push(m); } };
  let lastS = null, state = '', since = 0, lastKey = 0, BF = null, B = null, fightAt = 0, ended = false;

  function finish(why) {
    if (ended || (Run.s && Run.s === lastS && why !== 'stuck')) return; ended = true; lastS = Run.s;
    const s = Run.s || {};
    R.result = why || s.result || '?'; R.act = s.act || 1; R.wall = Math.round((Date.now() - R.t0) / 1000);
    R.lv = Object.fromEntries(Object.entries(Bank.lv || {}).map(([k, v]) => [k, v.lv]));
    R.party = (s.party || []).map(p => p.kind); R.boons = (s.boons || []).length; R.gold = s.gold;
    R.cleared = Object.assign({}, Bank.story); delete R.cleared.seen;
    HR.runs.push(R);
    document.title = 'humanrun ' + WHO + ' run ' + HR.runs.length + ' act ' + R.act + ' ' + R.result;
    if ((Bank.story.cleared1 && Bank.story.cleared2) || HR.runs.length >= MAXR || why === 'stuck') { HR.done = true; HR.end = why === 'stuck' ? 'stuck' : Bank.story.cleared2 ? 'game cleared' : 'out of runs'; return; }
    // the next run: back in town, then set out again
    setTimeout(() => { SEED++; R = { tag: TAG, i: HR.runs.length, seed: SEED, fights: [], errs: [], stuck: [], t0: Date.now() }; ended = false; state = ''; since = now; BF = null; }, 0);
  }

  function step() {
    const st = App.screen + '|' + (App.screen === 'run' ? RunUI.mode : '') + (App.screen === 'fight' && App.F ? (App.F.over || '') : '');
    if (st !== state) { state = st; since = now; if (st === 'run|shop' && Run.s) (R.shops = R.shops || []).push(Run.s.act + ':' + Run.s.gold); }          // (plan 36) the gold each shop is reached with
    const stuck = now - since;
    if (App.screen === 'fight' && App.F) {
      const F = App.F;
      if (BF !== F) { BF = F; B = humanMake(F, WHO, MEM, SEED * 31 + R.fights.length); App.auto = true; fightAt = F.t; }
      if ((typeof Coach !== 'undefined' && Coach.on) || (typeof LevelShow !== 'undefined' && LevelShow.on) || (Tutorial.course && Tutorial.on && Tutorial.on())) {
        if (now - lastKey > 300) { key('Space'); lastKey = now; }
      }
      if (!F.over) {
        // a lesson, a scripted fight or a panel waiting: the game's own frame (it holds the clock where it should)
        const held = F.script || App.runKind === 'lesson' || (Tutorial.on && Tutorial.on()) || Tutorial.course || App.hold || (typeof Coach !== 'undefined' && Coach.on) || (typeof LevelShow !== 'undefined' && LevelShow.on);
        if (held) {
          if (F.phase !== 'menu' || !F.script) humanStep(B);
          now += 17; frame(now);
          if (now - lastKey > 900 && F.phase !== 'act') { key('Space'); lastKey = now; }
          if (now - since > 900000) { R.stuck.push('held fight: ' + (F.def && F.def.name)); finish('stuck'); }
          return;
        }
        for (let i = 0; i < 240 && !F.over; i++) {
          humanStep(B); F.step();
          // the view keeps each fighter's pose (v.p) as it draws; nothing is drawn here, so give it one (a monster's effects read it)
          if (!(F.n % 6)) for (const v of View.vis) if (v) try { v.p = View.poseOf(v, F.t).p; } catch (e) {}
          View.update(F.t);
        }
        if (F.t > 1800 && !F.over) { R.stuck.push('fight too long: ' + (F.def && F.def.name)); finish('stuck'); return; }
        now += 1; frame(now);
        return;
      }
      if (!F.logged) {
        F.logged = 1;
        const T0 = {}; humanTally(B, T0);
        for (const k in T0) { const T = HR.tally[k] = HR.tally[k] || { side: T0[k].side, n: 0, clean: 0, good: 0, miss: 0, reacted: 0, lapse: 0, off: 0, offN: 0, lead: 0, cues: {} }; for (const f of ['n', 'clean', 'good', 'miss', 'reacted', 'lapse', 'off', 'offN', 'lead']) T[f] += T0[k][f]; for (const c in T0[k].cues) T.cues[c] = (T.cues[c] || 0) + T0[k].cues[c]; }
        R.fights.push({ name: F.def && F.def.name, over: F.over, t: Math.round(F.t - fightAt), act: (Run.s && Run.s.act) || 1,
          hp: F.units.filter(u => u.side === 'hero').map(u => Math.max(0, u.hp) + '/' + u.hpMax).join(' '),
          foe: F.units.filter(u => u.side === 'enemy').map(u => Math.round(100 * Math.max(0, u.hp) / u.hpMax)).join(' '), kinds: F.units.filter(u => u.side === 'enemy').map(u => u.kind).join(' '),
          presses: F.stats.clean + '/' + F.stats.good + '/' + (F.stats.miss + F.stats.wrong) });
      }
      now += 240; frame(now);
      if (now - lastKey > 900) { key('Space'); lastKey = now; }
      return;
    }
    now += 240; frame(now);
    if (App.screen === 'run' && RunUI.mode === 'over' && Run.s !== lastS) { finish(); return; }
    if (App.screen === 'town' && Run.s && Run.s.result && Run.s !== lastS) { finish(); return; }
    if (App.screen === 'town' && (!Run.s || Run.s.result) && stuck > 1500 && !R.started && !ended) { R.started = 1; Bank.who = 'hero'; App.seed = SEED; App.area = Bank.story.cleared1 ? 2 : 1; Run.start(SEED); return; }
    if (stuck > 600000) { R.stuck.push(state); finish('stuck'); return; }
    // the map: choose a stop as a careful player would (&route=first: always the first, as the autopilot did before)
    if (App.screen === 'run' && RunUI.mode === 'map' && Q.get('route') !== 'first' && Run.s) {
      const nx = Run.next(), s = Run.s;
      const fr = [s.hp / s.hpMax, ...(s.party || []).map(p => p.hp / p.hpMax)], frac = fr.reduce((a, b) => a + b, 0) / fr.length;
      // (2026-12-12) &roads=9: road events before anything else
      const score = n => ({ rest: frac < 0.75 ? 3 : 0.5, shop: frac < 0.6 ? 2.5 : 1, treasure: 1.5, event: +(Q.get('roads') || 1), fight: 1.2, boss: 1, elite: frac > 0.75 ? 1.3 : frac > 0.5 ? 0.6 : 0.1, well: frac < 0.6 ? 2.6 : 1.1, smith: 1.1, unknown: 1.15, altar: frac > 0.7 ? 1.2 : 0.4, trader: s.gold >= 70 ? 1.25 : 0.6 })[n.type] ?? 1;          // (v0.84.0: wells, smiths, Unknowns)
      const sc = n => score(n) * (n.burn ? (frac > 0.85 ? 0.9 : 0.3) : 1);          // (2026-12-15) a burning elite only when fresh (js/newstops.js)
      if (nx.length > 1) { let b = 0; nx.forEach((n, i) => { if (sc(n) > sc(nx[b])) b = i; }); RunUI.sel = b; }
    }
    // (2026-12-15) a Shrine: gold if there's enough, blood when healthy, else walk on; a Trader: the first thing it can pay
    // for, then leave (js/newstops.js)
    if (App.screen === 'run' && RunUI.mode === 'event' && RunUI.event && (RunUI.event.altar || RunUI.event.trader) && Run.s) {
      const s = Run.s, rows = RunUI.rows(), fr = [s.hp / s.hpMax, ...(s.party || []).map(p => p.hp / p.hpMax)], frac = fr.reduce((a, b) => a + b, 0) / fr.length, at = f => rows.findIndex(f);
      let i = RunUI.event.altar ? at(r => r.label === 'Leave gold') : at((r, k) => RunUI.event.choices[k].ware && s.gold >= RunUI.event.choices[k].ware.price);
      if (i < 0 && RunUI.event.altar && frac > 0.8) i = at(r => r.label === 'Give blood');
      if (i < 0) i = rows.length - 1;
      RunUI.sel = i;
    }
    // a stop with tiles (js/stophub.js): after a look round, leave (Back from a list, then the Leave tile); the old
    // ArrowDown/Space nudging went back into the same list for ever once nothing there could be bought
    if (App.screen === 'run' && RunUI.mode === 'shop' && RunUI.hubOn && RunUI.hubOn() && stuck > 4000) {
      if (RunUI.sub) { if (now - lastKey > 900) { RunUI.subBack(); lastKey = now; } return; }
      const T = RunUI.tiles(), li = T.findIndex(q => q.id === 'leave'); if (li >= 0) RunUI.sel = li;
    }
    // the rival's second duel: alone (the default, the first choice) or &rv2=together
    if (App.screen === 'run' && RunUI.mode === 'event' && RunUI.event && RunUI.event.title === 'THE DUELLING GROUND') { RunUI.sel = Q.get('rv2') === 'together' ? 1 : 0; if (!R.rv2) R.rv2 = RunUI.sel ? 'together' : 'alone'; }
    // (v0.84.0) at a Smith: temper the first piece if there's gold for it, else leave; at a Well, drink when hurt
    if (App.screen === 'run' && RunUI.mode === 'smith' && Run.s) { const rows = RunUI.rows(); RunUI.sel = rows[0] && rows[0].price && Run.s.gold >= rows[0].price ? 0 : rows.length - 1; }
    if (App.screen === 'run' && RunUI.mode === 'well' && Run.s) { const rows = RunUI.rows(), s = Run.s, fr = [s.hp / s.hpMax, ...(s.party || []).map(p => p.hp / p.hpMax)], frac = fr.reduce((a, b) => a + b, 0) / fr.length; RunUI.sel = frac < 0.7 ? rows.findIndex(r => /^Drink/.test(r.label)) : 0; }
    // (plan 44) Six-Shot's five cups: hold, and let go about at the mark, as far off it as this player's presses are
    if (App.screen === 'run' && RunUI.mode === 'event' && typeof Fence !== 'undefined' && RoadEv.phase === 'scene' && RoadEv.scene() === Fence && Fence.phase === 'cups') {
      for (let k = 0; k < 7200 && Fence.phase === 'cups' && Fence.game.st !== 'over'; k++) {          // (its own small steps: nothing is drawn here, and the scene is played by its drawing)
        App.wall += 1 / 60; Fence.step();
        const G = Fence.game, q = G.shots[G.n], t = Fence.clock();
        if (G.st === 'wait' && t > G.at + 0.5) padSend('keydown', 'Space');
        else if (G.st === 'draw') { if (q.bot == null) q.bot = (Math.random() + Math.random() + Math.random() - 1.5) * 0.27 * (1 - SKILL); if (t >= q.a + q.D + q.bot) padSend('keyup', 'Space'); }
        R.cups = G.hits;
      }
    }
    // (plan 48) his one blow as they walk by: pressed as the last piece shuts (&miss=1: not at all)
    if (App.screen === 'run' && RunUI.mode === 'event' && typeof RoadEv !== 'undefined' && RoadEv.id === 'nightman' && RoadEv.phase === 'scene' && RoadEv.scene().phase === 'blade' && !Q.get('miss')) { const SC = RoadEv.scene(); if (SC.clock() >= SC.T.c[4] - 0.01) SC.key('Space'); }
    // (plan 49) staying awake while her moon rocks: pressed each time it passes the middle (&miss=1: not at all)
    if (App.screen === 'run' && RunUI.mode === 'event' && typeof RoadEv !== 'undefined' && RoadEv.id === 'saintnight' && RoadEv.phase === 'scene' && RoadEv.scene().phase === 'rest' && !Q.get('miss')) { const SC = RoadEv.scene(), i = SC.got.length; if (i < SC.T.p.length && SC.clock() >= SC.T.p[i] - 0.01) SC.key('Space'); }
    // (plan 45) the Collector's eight weapons laid out: &picks=1,5,7, or any three
    if (App.screen === 'run' && RunUI.mode === 'event' && typeof RoadEv !== 'undefined' && RoadEv.phase === 'scene' && RoadEv.id === 'collector' && RoadEv.scene().phase === 'pick') {
      const SC = RoadEv.scene(), n = SC.got.length;
      if (n < 3) { SC.botPick = SC.botPick || (Q.get('picks') ? Q.get('picks').split(',').map(Number) : COLLECT_EIGHT.slice().sort(() => Math.random() - 0.5).slice(0, 3)); SC.row = 0; SC.sel = COLLECT_EIGHT.indexOf(SC.botPick[n]); } else { SC.row = 1; R.collectorPicks = SC.got.slice(); SC.botPick = null; }
    }
    // Sable at the crossroads ("Best at level 9"): a careful player walks round unless the party is near her level
    // (&sable=1: always fight her, as the autopilot did before)
    // (v0.65.0: her choice is in the crossroads scene now)
    if (App.screen === 'run' && RunUI.mode === 'event' && typeof RoadEv !== 'undefined' && RoadEv.phase === 'scene' && RoadEv.scene() && RoadEv.scene().phase === 'choose') {
      const SC = RoadEv.scene(), her = RoadEv.id === 'painter';          // (plan 44: or the Painter, built for level 6; &painter=fight|stand)
      const lvs = Object.values(Bank.lv || {}).map(v => v.lv), avg = lvs.length ? lvs.reduce((a, b) => a + b, 0) / lvs.length : 1;
      const him = RoadEv.id === 'gunman';          // (plan 44: or Six-Shot, built for level 10; &gunman=fight|cups|walk)
      if (him) { const w = Q.get('gunman') || (avg >= 9 ? 'fight' : Run.s.gold >= CUP.bet ? 'cups' : 'walk'); SC.sel = ['fight', 'cups', 'walk'].indexOf(w); if (SC.CHOICES[SC.sel].dim) SC.sel = 2; R.gunman = SC.CHOICES[SC.sel].go; }
      else if (RoadEv.id === 'nightman') { const w = Q.get('night') || (avg >= 14 ? 'fight' : 'walk'); SC.sel = Math.max(0, SC.CHOICES.findIndex(c => c.go === w)); R.nightman = SC.CHOICES[SC.sel].go; }          // (plan 48: built for level 14; &night=fight|walk|back)
      else if (RoadEv.id === 'saintnight') { const w = Q.get('saint') || (avg >= 14 ? 'fight' : 'rest'); SC.sel = Math.max(0, SC.CHOICES.findIndex(c => c.go === w)); R.saintnight = SC.CHOICES[SC.sel].go; }          // (plan 49: built for level 15; &saint=fight|rest|back)
      else if (RoadEv.id === 'nobody') { const w = Q.get('nobody') || (avg >= 16 ? 'fight' : 'back'); SC.sel = Math.max(0, SC.CHOICES.findIndex(c => c.go === w)); R.nobody = SC.CHOICES[SC.sel].go; }          // (plan 51: &nobody=fight|food|back|hands)
      else if (RoadEv.id === 'twonight') { const w = Q.get('two') || (avg >= 15 ? 'fight' : 'back'); SC.sel = Math.max(0, SC.CHOICES.findIndex(c => c.go === w)); R.twonight = SC.CHOICES[SC.sel].go; }          // (plan 50: built for level 16; &two=fight|back)
      else if (RoadEv.id === 'collector') { const w = Q.get('toll') || (avg >= 13 ? 'fight' : 'pay'); SC.sel = Math.max(0, SC.CHOICES.findIndex(c => c.go === w)); R.collector = SC.CHOICES[SC.sel].go; }          // (plan 45: built for level 15; &toll=fight|pay|wood)
      else if (her) SC.sel = Q.get('painter') ? (Q.get('painter') === 'fight' ? 1 : 0) : avg >= 6 ? 1 : 0; else SC.sel = Q.get('sable') === '1' || avg >= 8 ? 0 : 1;
      if (him || RoadEv.id === 'collector' || RoadEv.id === 'nightman' || RoadEv.id === 'saintnight' || RoadEv.id === 'twonight' || RoadEv.id === 'nobody') { /* said above */ } else if (her) R.painter = SC.sel ? 'asked' : 'stood'; else if (!R.sable) R.sable = avg >= 8 ? 'fought' : 'went round';
    }
    if (now - lastKey > 900) {
      if (stuck > 20000 && stuck < 21000) R.stuck.push('slow: ' + state);
      key(stuck > 15000 && ((stuck / 900) | 0) % 3 === 0 ? 'ArrowDown' : 'Space'); lastKey = now;
    }
  }

  // one fight over and over, at a level, with no gear or boons (as tools/area1bal.js has it)
  const DRILL = Q.get('fight'); let dn = 0, DF = null;
  function drill() {
    if (!DF || DF.drilled) {
      if (dn >= MAXR) { HR.done = true; HR.end = 'drill over'; return; }
      const LV = +(Q.get('lv') || 6), L = k => (Q.get(k) || '').split(',').filter(Boolean), base = FIGHTS[DRILL];
      const at = kind => { const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp;
        for (const k of ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; } return { kind, hp, hpMax: hp, stats: st }; };
      const H = at('hero'), d0 = Object.assign({}, base, { heroes: [Object.assign({}, base.heroes[0], { hp: H.hp, hpMax: H.hp, stats: H.stats })] });
      dn++; if (Q.get('fresh') === '1') for (const k in MEM) delete MEM[k];
      App.fight = DRILL; App.runKind = null; FIGHTS.drill = L('party').length ? withParty(d0, L('party').map(at), L('bench').map(at)) : d0;
      if (typeof Coach !== 'undefined') { Coach.update = () => {}; Coach.holds = () => false; }
      Store.canWrite = true; beginFight(FIGHTS.drill, SEED + dn, {}); Store.canWrite = false;          // (its ultimates on their own gauge, as in the game: engine.js F.odOn)
      App.F.intro = null; App.F.gapT = 0.3; App.auto = true;
      DF = App.F; B = humanMake(DF, WHO, MEM, SEED * 31 + dn);
    }
    const F = DF;
    for (let i = 0; i < 240 && !F.over && F.t < 1500; i++) {
      humanStep(B); F.step();
      if (!(F.n % 6)) for (const v of View.vis) if (v) try { v.p = View.poseOf(v, F.t).p; } catch (e) {}
      View.update(F.t);
    }
    if (!F.over && F.t < 1500) return;
    F.drilled = true; const T0 = {}; humanTally(B, T0);
    for (const k in T0) { const T = HR.tally[k] = HR.tally[k] || { side: T0[k].side, n: 0, clean: 0, good: 0, miss: 0, reacted: 0, lapse: 0, off: 0, offN: 0, lead: 0, cues: {} }; for (const f of ['n', 'clean', 'good', 'miss', 'reacted', 'lapse', 'off', 'offN', 'lead']) T[f] += T0[k][f]; for (const c in T0[k].cues) T.cues[c] = (T.cues[c] || 0) + T0[k].cues[c]; }
    const s = F.stats; HR.runs.push({ i: dn, act: 0, result: F.over || 'long', t: Math.round(F.t), errs: R.errs.splice(0), stuck: [], presses: s.clean + '/' + s.good + '/' + (s.miss + s.wrong),
      fights: [], foe: F.units.filter(u => u.side === 'enemy').map(u => Math.round(100 * Math.max(0, u.hp) / u.hpMax)).join(' ') });
  }

  // run in slices, scheduled through a message channel (a hidden tab throttles timers, not messages)
  const ch = new MessageChannel();
  ch.port1.onmessage = () => {
    const t0 = performance.now();
    try { while (!HR.done && performance.now() - t0 < 40) (DRILL ? drill : step)(); } catch (e) { R.errs.push('driver: ' + e.message + ' | ' + String(e.stack || '').split(String.fromCharCode(10)).slice(1, 6).map(l => l.trim()).join(' < ')); finish('error'); }
    if (!HR.done) ch.port2.postMessage(0);
  };
  window.addEventListener('load', () => { App.last = now; setTimeout(() => ch.port2.postMessage(0), 0); });
})();
