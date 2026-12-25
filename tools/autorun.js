'use strict';
// Full runs on autopilot, as fast as the machine allows (tools/autorun.html?skill=0.6&n=33&tag=a).
// Each page load plays one whole run of area 1 from an empty save (nothing is read or written: Store.canWrite is false
// and the save keys are never touched), records it under localStorage['autorun.<tag>'], and reloads until n are done.
// The game's own frame loop is off (autorun.html stubs requestAnimationFrame before the game loads); this calls frame()
// itself on a made-up clock: fights are stepped one fight step at a time with the press bot (auto-battle choices, a set
// share of clean presses, as tools/area1bal.js), never drawn; the screens between them get 0.24 s a frame and Space.
// Read the results with autorunReport() in the console, or tools/autorun-report.js.
(() => {
  const Q = new URLSearchParams(location.search);
  const SKILL = +(Q.get('skill') || 0.6), N = +(Q.get('n') || 33), TAG = Q.get('tag') || String(SKILL), KEY = 'autorun.' + TAG;
  // Optional test fixture: explicitly jump to an act in this harness only.
  // A normal run (including a retry) uses the same Act 1 start as the Gate.
  const from = Number(Q.get('from') || (Q.has('nob') ? 2 : 1));
  if (from === 2 || from === 3) {
    const first = actStart;
    actStart = () => first() + from - 1;
  }
  const store = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const done = store();
  window.autorunReport = () => store();
  if (done.length >= N) { document.title = 'AUTORUN DONE ' + TAG + ' ' + done.length; if (Q.get('dump')) { const p = document.createElement('pre'); p.id = 'runs'; p.textContent = JSON.stringify(done); document.body.appendChild(p); } return; }
  const idx = Q.has('idx') ? +Q.get('idx') + done.length : done.length, SEED = 1000 * Math.round(SKILL * 100) + idx + 1;

  Store.canWrite = false;
  Settings.music = false; Settings.sound = false; if ('sfxVol' in Settings) Settings.sfxVol = 0;
  // fights are never drawn; the game's own clock never runs
  render = () => {};
  fastForward = () => false;
  // (plan 51) the secret boss's scenes between his forms move as they are drawn, and nothing is drawn here: straight on to the next form
  if (typeof NobRise !== 'undefined') { NobRise.step = NobBoth.step = NobYours.step = null; const fu = fightUpdate; fightUpdate = function (F) { if (F.over) F.nobDone = true; return fu(F); }; }
  let now = 1000;
  const R = window.AUTORUN_NOW = { tag: TAG, skill: SKILL, i: idx, seed: SEED, fights: [], errs: [], stuck: [], t0: Date.now() };
  window.addEventListener('error', e => R.errs.push(String(e.message) + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  // (plan 36) a view error must not end a run that is never drawn: note it once and go on
  const vOn = View.on; View.on = function (e) { try { return vOn.call(this, e); } catch (err) { const m = 'view: ' + err.message + ' @' + String(err.stack).split('\n').slice(1, 3).map(q => q.replace(/^.*\/js\//, '').replace(/[()]/g, '')).join(' < ') + (e.act && e.act.actor ? ' ' + e.act.id + ' by ' + e.act.actor.kind : '') + ' on ' + e.type + (e.unit ? ' ' + e.unit.kind + '#' + e.unit.id + '/' + (App.F ? App.F.units.length : '?') + ' ' + (App.F && App.F.def ? App.F.def.name : '') : ''); if (!R.errs.includes(m)) R.errs.push(m); } };
  let state = '', since = 0, lastKey = 0, BF = null, B = null, fightAt = 0, ended = false;

  // &turns=1 records moves that actually start, separately from skipped turns.
  // Group by actor so a summon or escort can't hide a boss that never acted.
  const counts = new WeakMap();
  if (Q.has('turns')) {
    const emit = fightEmit;
    fightEmit = function (F, type, data) {
      const u = type === 'act' ? data.act.actor : type === 'lost' ? data.unit : null;
      if (u && F === App.F && Run.s) {
        if (!counts.has(F)) counts.set(F, { boons: Run.s.boons.slice(), actors: {} });
        const actors = counts.get(F).actors, id = u.side + '/' + u.kind + '/' + u.id;
        const row = actors[id] || (actors[id] = { moves: 0, lost: 0 });
        if (type === 'act') row.moves++; else row.lost++;
      }
      return emit.apply(this, arguments);
    };
  }
  const CAMP = window.AUTORUN_CAMP || null;          // (&area=2: tools/autorun-area2.js, several runs to a record)
  function finish(why) {
    if (ended) return;
    if (CAMP && CAMP.again(R, why) && !why) return;
    ended = true;
    const s = Run.s || {};
    R.result = why || s.result || '?'; R.act = s.act || 1; R.n = s.n; R.wall = Math.round((Date.now() - R.t0) / 1000);
    R.lv = Object.fromEntries(Object.entries(Bank.lv || {}).map(([k, v]) => [k, v.lv]));
    R.party = (s.party || []).map(p => p.kind); R.newStops = Object.assign({ start: s.startTook }, s.newStops || {}); R.boons = (s.boons || []).length; R.anyGot = (s.boons || []).filter(e => BOONS[boonId(e)] && BOONS[boonId(e)].any); R.gold = s.gold;
    const all = store(); all.push(R); localStorage.setItem(KEY, JSON.stringify(all));
    if (Q.get('say')) { console.log('RUN ' + JSON.stringify(R)); return; }          // (&say=1: one run, told in the console)
    document.title = 'autorun ' + TAG + ' ' + all.length + '/' + N;
    setTimeout(() => location.reload(), 50);
  }

  function step() {
    const st = App.screen + '|' + (App.screen === 'run' ? RunUI.mode : '') + (App.screen === 'fight' && App.F ? (App.F.over || '') : '');
    if (st !== state) { state = st; since = now; if (st === 'run|shop' && Run.s) (R.shops = R.shops || []).push(Run.s.act + ':' + Run.s.gold); }          // (plan 36) the gold each shop is reached with
    const stuck = now - since;
    // (plan 72) &road=juggler&upto=1: the run is over once that stop is behind them
    if (Q.get('upto') && R[Q.get('road')] && App.screen === 'run' && RunUI.mode === 'map' && Run.s && Run.s.n >= 4) { R.kept = { story: Bank.story[Q.get('road')], boons: Run.s.boons.slice(), drops: Object.keys(Run.s.loot || {}), gear: Bank.gear.map(q => q.id).slice(-4), items: Object.keys(Bank.items).filter(k => /relic|heartstone/.test(k)) }; finish('upto'); return; }
    if (App.screen === 'fight' && App.F) {
      const F = App.F;
      if (BF !== F) { BF = F; B = botMake(F, { seed: SEED * 31 + R.fights.length, skill: SKILL, auto: true }); App.auto = true; fightAt = F.t; }
      if ((typeof Coach !== 'undefined' && Coach.on) || (typeof LevelShow !== 'undefined' && LevelShow.on) || (Tutorial.course && Tutorial.on && Tutorial.on())) {
        if (now - lastKey > 300) { key('Space'); lastKey = now; }
      }
      if (!F.over) {
        // a lesson, a scripted fight or a panel waiting: the game's own frame (it holds the clock where it should)
        const held = F.script || App.runKind === 'lesson' || (Tutorial.on && Tutorial.on()) || Tutorial.course || App.hold || (typeof Coach !== 'undefined' && Coach.on) || (typeof LevelShow !== 'undefined' && LevelShow.on);
        if (held) {
          if (F.phase !== 'menu' || !F.script) botStep(B);
          now += 17; frame(now);
          if (now - lastKey > 900 && F.phase !== 'act') { key('Space'); lastKey = now; }
          if (now - since > 900000) { R.stuck.push('held fight: ' + (F.def && F.def.name)); finish('stuck'); }
          return;
        }
        for (let i = 0; i < (+Q.get('fine') || 240) && !F.over; i++) { botStep(B); F.step(); }
        if (F.t > 1800 && !F.over) { if (Q.get('halt')) return; R.stuck.push('fight too long: ' + (F.def && F.def.name)); finish('stuck'); return; }
        now += 1; frame(now);
        return;
      }
      if (!F.logged) {
        F.logged = 1;
        R.fights.push({ name: F.def && F.def.name, turns: counts.get(F), kind: App.runKind, over: F.over, t: Math.round(F.t - fightAt), lv: Levels.level('hero'), duel: F.def && F.def.name === 'The Rival, round two' ? R.duel : undefined, act: (Run.s && Run.s.act) || 1, sis: F.sisUsed ? 1 : undefined,
          hp: F.units.filter(u => u.side === 'hero').map(u => Math.max(0, u.hp) + '/' + u.hpMax).join(' '),
          foe: F.units.filter(u => u.side === 'enemy').map(u => Math.round(100 * Math.max(0, u.hp) / u.hpMax)).join(' ') });
      }
      now += 240; frame(now);
      if (now - lastKey > 900) { key('Space'); lastKey = now; }
      return;
    }
    now += 240; frame(now);
    if (App.screen === 'run' && RunUI.mode === 'over') { finish(); if (!CAMP || ended) return; }
    if (App.screen === 'town' && Run.s && Run.s.result) { finish(); if (!CAMP || ended) return; if (stuck > 1500) { CAMP.start(SEED); since = now; } return; }
    if (App.screen === 'town' && !Run.s && stuck > 1500 && !R.started) { R.started = 1; if (CAMP) { CAMP.start(SEED); return; } Bank.who = 'hero'; App.seed = SEED; Run.start(SEED); return; }
    if (stuck > 600000) { R.stuck.push(state + (typeof RoadEv !== 'undefined' && RoadEv.id ? ' ' + RoadEv.id + ':' + RoadEv.phase + (RoadEv.E && RoadEv.E.scene && RoadEv.scene() ? ':' + RoadEv.scene().phase + ':' + RoadEv.scene().sel : '') : '')); finish('stuck'); return; }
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
    // the rival's second duel: alone the first time, with the party once that is lost (&rival=alone|together: always)
    if (App.screen === 'run' && RunUI.mode === 'event') {
      const i = RunUI.rows().findIndex(r => r.label === 'Fight him together'), w = Q.get('rival'), lost = R.fights.some(f => f.name === 'The Rival, round two' && f.over === 'lost');
      if (i >= 0) { RunUI.sel = (w ? w === 'together' : lost) ? i : 0; R.duel = RunUI.sel ? 'together' : 'alone'; }
    }
    // at a shop: the first boon that can be paid for, a Heal when hurt, then out (it used to ask for one it couldn't pay for, for ever)
    if (App.screen === 'run' && RunUI.mode === 'shop' && Run.s) {
      const s = Run.s, rows = RunUI.rows(), can = r => r.boon && r.ok !== false && r.price <= s.gold, want = RunUI.shop.some(id => Run.owns(id) < boonMaxOf(id) && boonPrice(id) <= s.gold);
      const fr = [s.hp / s.hpMax, ...(s.party || []).map(q => q.hp / q.hpMax)], hurt = fr.reduce((x, y) => x + y, 0) / fr.length < 0.7 && s.gold >= MEND.gold;
      const at = f => rows.findIndex(f), heal = at(r => /^Heal /.test(r.label || ''));
      let i = hurt && heal >= 0 ? heal : at(can); if (i < 0) i = at(r => r.label === 'Back');
      if (RunUI.hubOn && RunUI.hubOn() && !RunUI.sub) i = RunUI.tiles().findIndex(q => q.id === (hurt ? 'supplies' : want ? 'boons' : 'leave'));
      if (i >= 0) RunUI.sel = i;
    }
    // (v0.84.0) at a Smith: temper the first piece if there's gold for it, else leave; at a Well, drink when hurt
    // (2026-12-15) a general boon on offer: the bot takes it, for the first fighter who can hold it (js/boons-any.js)
    if (App.screen === 'run' && RunUI.mode === 'reward' && Run.s && RunUI.reward && !RunUI.reward.whoFor && !RunUI.reward.anyBot) { const i = RunUI.rows().findIndex(r => r.boon && boonWho(r.boon) === 'any'); if (i >= 0) { RunUI.reward.anyBot = true; RunUI.sel = i; } }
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
      // (plan 56 step 20) the three of plan 56: fight by default, or &dealer=hand|walk, &outrider=race|walk, &magistrate=pay|walk
      else if (RoadEv.id === 'dealer' || RoadEv.id === 'outrider' || RoadEv.id === 'magistrate' || RoadEv.id === 'juggler' || RoadEv.id === 'climber' || RoadEv.id === 'haru') { let w = Q.get(RoadEv.id) || 'fight'; if (RoadEv.id === 'climber') w = SC.phase2 ? (w === 'walk' ? 'pass2' : w) : /2$/.test(w) ? 'walk' : w; let i = SC.CHOICES.findIndex(c => c.go === w); if (i < 0 || SC.CHOICES[i].dim) i = 0; SC.sel = i; R[RoadEv.id] = SC.CHOICES[i].go; }
      else if (her) SC.sel = Q.get('painter') ? (Q.get('painter') === 'fight' ? 1 : 0) : avg >= 6 ? 1 : 0; else SC.sel = Q.get('sable') === '1' || avg >= 8 ? 0 : 1;
      if (him || RoadEv.id === 'dealer' || RoadEv.id === 'outrider' || RoadEv.id === 'magistrate' || RoadEv.id === 'juggler' || RoadEv.id === 'climber' || RoadEv.id === 'haru' || RoadEv.id === 'collector' || RoadEv.id === 'nightman' || RoadEv.id === 'saintnight' || RoadEv.id === 'twonight' || RoadEv.id === 'nobody') { /* said above */ } else if (her) R.painter = SC.sel ? 'asked' : 'stood'; else if (!R.sable) R.sable = avg >= 8 ? 'fought' : 'went round';
    }
    // (plan 56 step 20) the candles on the random maps: once they have been shown, light them in order
    if (App.screen === 'run' && typeof RoadEv !== 'undefined' && RoadEv.phase === 'game' && RoadEv.game && RoadEv.game.seq && !RoadEv.game.end) { const G = RoadEv.game; if (App.wall - G.t0 > G.seq.length * 0.55 + 0.5) RoadEv.gameKey(keyOf(RoadEv.KEYS[G.seq[G.at]])); }
    // (plan 72) her lesson moves as it is drawn, and nothing is drawn here
    if (App.screen === 'run' && RunUI.mode === 'event' && typeof RoadEv !== 'undefined' && RoadEv.id === 'juggler' && RoadEv.phase === 'scene' && RoadEv.scene().phase === 'game' && RoadEv.scene().G) { const SC = RoadEv.scene(); const t = SC.clock(); SC.P.hero = SC.place('hero', t); SC.herNow(t); SC.runGame(t); }
    // (2026-12-13) a campfire's skills page: out of it again, back to Rest or Sleep
    if (App.screen === 'run' && typeof CampSkills !== 'undefined' && CampSkills.on) { CampSkills.back(); RunUI.sel = 0; }
    if (now - lastKey > 900) {
      if (stuck > 20000 && stuck < 21000) R.stuck.push('slow: ' + state);
      key(stuck > 15000 && ((stuck / 900) | 0) % 3 === 0 ? 'ArrowDown' : 'Space'); lastKey = now;
    }
  }

  // run in slices, scheduled through a message channel (a hidden tab throttles timers, not messages)
  const ch = new MessageChannel();
  ch.port1.onmessage = () => {
    const t0 = performance.now();
    try { while (!ended && performance.now() - t0 < 40) step(); } catch (e) { R.errs.push('driver: ' + e.message + ' | ' + String(e.stack || '').split(String.fromCharCode(10)).slice(1, 6).map(l => l.trim()).join(' < ')); finish('error'); }
    if (!ended) ch.port2.postMessage(0);
  };
  window.addEventListener('load', () => { App.last = now; setTimeout(() => ch.port2.postMessage(0), 0); });
})();
