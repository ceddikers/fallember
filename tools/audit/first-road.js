// Run with tools/audit.js, one fresh profile per invocation. See plans 94, 96, 97 and 98. Set through:true to continue through the Abbey.
// Use the real menu clock (Auto off), the timing bot for presses and real campaign progression.
(async (S, N, A) => {
  if (N !== 1 || Bank.runs || Bank.story.intro || Run.s || !window.__errs) throw Error('Needs one empty profile');
  const result = { teamHelp: [], fights: [], tips: [], pauses: [], stops: [], choices: {}, errors: [] }, shots = [];
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  const emit = fightEmit;
  fightEmit = function (F, type, data) {
    if (current === F && type === 'follow') (row.follow ||= []).push(data.id);
    if (current === F && type === 'swap') (row.swaps ||= []).push(data.inn.kind);
    if (current === F && type === 'act') row.moves.push(data.act.id);
    return emit.apply(this, arguments);
  };
  const skill = A.skill ?? 0.86, seed = A.seed || 17;
  Math.random = makeRng(seed);
  let now = App.last = 1000, lastKey = 0, prev = '', since = 0, bot, current, row;
  const advance = ms => { frame(now += ms); };
  const press = () => { if (now - lastKey >= 450) { lastKey = now; key('Space'); } };
  const location = () => [App.screen, Run.s?.act, Run.s?.n, App.screen === 'run' ? RunUI.mode : (App.screen === 'cutscene' ? Cutscene.id : App.runKind)].join('/');
  const play = Coach.play, offer = Coach.offer;
  Coach.play = function (id) {
    const ok = play.apply(this, arguments);
    if (ok) result.pauses.push([location(), id, this.on.pages.length]);
    return ok;
  };
  Coach.offer = function (id) {
    const ok = offer.apply(this, arguments);
    if (ok) {
      result.tips.push([location(), id]);
      if (id === 'followUp' && !fuOpenIn(Run.s)) throw Error('Follow-up tip without a source');
      if (id === 'followUp' || id === 'swap') (result.teamHints ||= {})[id] = this.tip.hint;
    }
    return ok;
  };
  window.addEventListener('error', e => result.errors.push(e.message));
  const draw = render;
  render = t => {
    if (App.screen === 'fight' && Bank.story.seenFirstFollow && !result.firstHit) {
      const hit = FollowFx.first;
      result.firstHit = [location(), hit?.kind, hit?.name, hit?.bench];
    }
    if (A.shotFollow && !result.hitShot && App.screen === 'fight' && FollowFx.first?.wall != null &&
        App.wall - FollowFx.first.wall >= 0.24) {
      draw(t);
      result.hitShot = A.alternate ? 'warning-first-hit' : 'mist-first-hit';
      shots.push(AU.shot(result.hitShot, 0, 0.875));
      return;
    }
    if (A.draw && Tutorial.on() && Tutorial.L.phase === 'do' && App.F.phase !== 'gap') {
      const name = 'first-yard-' + Tutorial.L.i;
      if (!shots.some(s => s.shot === name)) {
        draw(t);
        if (t - Tutorial.L.t0 > 0.65) shots.push(AU.shot(name, 0, 0.5));
        return;
      }
    }
    const id = Coach.on?.id || Coach.tip?.id;
    if (A.draw && id && App.wall - (Coach.on || Coach.tip).t0 <= 0.7) return draw(t);
    if (A.draw && id && !shots.some(s => s.shot === 'first-' + id) && App.wall - (Coach.on || Coach.tip).t0 > 0.7) {
      draw(t); shots.push(AU.shot('first-' + id, 0, 0.5));
    }
    else { if (LevelShow.on) LevelShow.update(); Coach.draw(t); }
  };
  Sfx.play = Sfx.wind = Music.update = () => {};
  // The harness owns a temporary Chrome data directory. Use ordinary saves and Ultimate rules in that profile.
  Store.canWrite = true;
  App.auto = false;
  try {
    Title.start();
    for (let i = 0; i < 26000; i++) {
      const here = location();
      if (here !== prev) { prev = here; since = now; }
      if (now - since > 300000) break;
      if (App.screen === 'fight') {
        const F = App.F;
        if (current !== F) {
          current = F;
          const lose = A.loseRival && Run.s?.duel;
          bot = botMake(F, { seed: seed * 31 + result.fights.length, skill: lose ? 0 : skill, auto: true });
          const kinds = side => F.units.filter(u => u.side === side).map(u => u.kind);
          row = { where: here, name: F.def.name, party: kinds('hero'), foes: kinds('enemy'), moves: [], lv: Levels.level('hero') };
          result.fights.push(row);
        }
        if (A.openHelp && !result.help && Coach.tip?.id === 'duelist' && Coach.tipLive()) {
          key('KeyG');
          if (Coach.on?.id !== 'duelist') throw Error('Optional help did not open');
          result.help = Coach.on.id; key('Escape');
        }
        if (A.readTeam && Coach.tipLive() && ['swap', 'followUp'].includes(Coach.tip.id) && App.wall - Coach.tip.t0 >= 0.8) {
          const id = Coach.tip.id;
          key('KeyG');
          if (Coach.on?.id !== id) throw Error('Missed ' + id);
          result.teamHelp.push(id);
        }
        if (Coach.on || LevelShow.on || F.over) {
          if (F.over && !row.over) {
            row.over = F.over;
            row.hp = F.units.filter(u => u.side === 'hero').map(u => u.hp + '/' + u.hpMax);
            row.counters = F.stats.counters;
            row.seconds = Math.round(F.t);
            if (App.runKind === 'boss') {
              row.braces = row.moves.filter(id => id === 'brace').length;
              row.reserve = (F.bench || []).map(u => [u.kind, u.hp]);
            }
          }
          advance(180); press();
        } else if (F.script || App.runKind === 'lesson') {
          if (F.phase !== 'menu') botStep(bot);
          advance(17);
          if (F.phase !== 'act') press();
        } else {
          const first = result.fights.length === 2;
          const skipGuard = A.fall || (A.loseRival && Run.s?.duel) || (A.slowStart && first && !row.missedTwice);
          if (F.phase === 'menu') {
            if (!row.menuAt) row.menuAt = now;
            advance(180);
            if (F.phase === 'menu' && !Coach.on && now - row.menuAt > (A.draw || A.slowStart || A.readTeam ? 1300 : 280)) {
              if (A.swap && Run.s?.act === 3 && F.bench?.length && !result.entry && Menu.mode === 'main' && F.canSwap() && ciReady(F)) {
                const choose = test => {
                  const i = Menu.rows().findIndex(test);
                  if (i < 0) throw Error('No swap choice at ' + Menu.mode);
                  Menu.setRow(i); Menu.confirm();
                };
                choose(r => r.id === 'more');
                choose(r => r.id === 'swap');
                choose(r => r.u?.kind === A.swap);
                choose(r => r.id === 'out' && r.u !== F.turn && !r.u.down);
                result.entry = F.act?.id;
                if (F.act?.comeIn !== 'swap') throw Error('No entry attack');
              } else if (A.fall || A.slowStart && first) F.choose({ cmd: 'attack', target: F.living('enemy')[0].id });
              else botStep(bot);
            }
            if (F.roadHelp?.missed >= 2) row.missedTwice = true;
          } else {
            delete row.menuAt;
            const before = F.t;
            for (let j = 0; j < 12 && !F.over && F.phase !== 'menu'; j++) {
              if (!skipGuard || F.act?.actor.side === 'hero' && !A.fall) botStep(bot);
              F.step();
            }
            App.wall += F.t - before;
            advance(1);
          }
        }
        continue;
      }
      advance(220);
      if (App.screen === 'cutscene') {
        const sc = Cutscene.anim;
        if (sc?.phase === 'choose' && (sc === ShrineScene || sc === DuelistScene || sc === MineDoorScene)) {
          sc.sel = A.alternate ? 1 : 0;
          result.choices[Cutscene.id] = sc.sel;
        } else if (!A.story && now - since > 1600 && now - lastKey >= 450) {
          key('ShiftLeft'); lastKey = now; continue;
        }
      }
      if (result.fall && App.screen === 'town') {
        result.status = 'town'; result.runs = Bank.runs; result.embers = Bank.embers; break;
      }
      if (App.screen === 'town' && !Run.s && Bank.story.tutorial) {
        Town.open('gate'); Town.rows().find(r => r.go).act(); continue;
      }
      if (App.screen === 'run' && Run.s) {
        if (RunUI.mode === 'reward' && RunUI.reward?.boons?.length && !RunUI.reward.whoFor && !RunUI.reward.copyFor) {
          const rows = RunUI.rows(), follow = rows.findIndex(r => r.boon && fuSource(r.boon));
          if (follow >= 0 && !result.offer) result.offer = [location(), rows[follow].boon];
          if (!result.simonOffer && Run.s.act === 2 && Run.s.party.some(p => p.kind === 'duelist')) {
            result.simonOffer = { where: location(), after: result.fights.at(-1).name, owned: fuOpenIn(Run.s),
              cards: [...RunUI.reward.boons], pending: !!Bank.story.simonOfferPending };
          }
          if (follow >= 0 && A.takeFollow) RunUI.sel = follow;
          if (follow >= 0 && A.skipFollow) {
            const other = rows.findIndex(r => r.boon && !fuSource(r.boon));
            RunUI.sel = other >= 0 ? other : rows.findIndex(r => r.label === 'Take nothing');
            if (RunUI.sel < 0) throw Error('No way to decline a follow-up');
          }
        }
        if (RunUI.mode === 'reward' && !result.reward && RunUI.reward?.boons?.length) result.reward = RunUI.rule();
        if (RunUI.mode === 'over') {
          if (A.fall && Run.s.result === 'lost') {
            result.fall = Run.s.result;
            if (now - since > 2500) press();
            continue;
          }
          result.status = Run.s.result; break;
        }
        if (RunUI.mode === 'map' && !RunUI.travel) {
          if (Run.s.act === 3 && !A.through) { result.status = 'act3'; break; }
          const next = Run.next(), prefer = A.alternate ? ['rest', 'treasure', 'fight'] : ['fight', 'rest', 'treasure'];
          const ix = prefer.map(t => next.findIndex(n => n.type === t)).find(j => j >= 0) ?? 0;
          RunUI.sel = ix;
          if (result.stops.at(-1)?.[0] !== location()) result.stops.push([location(), next.map(n => n.type), ix]);
          if (now - since < 2600) continue;
        }
        if (RunUI.mode === 'shop') RunUI.sel = RunUI.hubOn() && !RunUI.sub ? RunUI.tiles().findIndex(q => q.id === 'leave') : RunUI.rows().length - 1;
        if (RunUI.mode === 'smith') RunUI.sel = RunUI.rows().length - 1;
        if (typeof CampSkills !== 'undefined' && CampSkills.on) { CampSkills.back(); continue; }
      }
      if (App.screen !== 'fight') press();
    }
  } catch (e) { result.errors.push(String(e.stack || e)); }
  result.end = [location(), Naming.open, Town.mode, Cutscene.id, Tutorial.L?.phase, App.F?.phase, App.F?.t, Menu.mode, Coach.on?.id, LevelShow.phase, RoadEv?.phase, RunUI.sel];
  result.lv = Object.fromEntries(Object.entries(Bank.lv || {}).map(([k,v]) => [k,v.lv]));
  result.taught = Object.keys(Bank.story).filter(k => k.startsWith('taught.'));
  result.duel = Bank.story.rival1;
  result.hasFollow = fuOpenIn(Run.s);
  // Treat campaign regressions as failed jobs. A new balance experiment can opt in to recording any outcome.
  const equal = (ok, reason) => { if (!ok) throw Error(reason + ' ' + JSON.stringify(result.end)); };
  equal(!result.errors.length, result.errors[0]);
  equal(Bank.story.tutorial && Bank.story.intro, 'Missed the opening');
  equal(result.status, 'Stalled');
  if (!A.observe) {
    equal(!result.pauses.some(p => p[1] !== result.help && !result.teamHelp.includes(p[1])), 'An unsolicited lesson opened');
    if (A.fall) {
      equal(result.status === 'town' && result.runs === 1, 'Did not return to town after defeat');
      equal(result.tips.length === 1 && result.tips[0][1] === 'grades', 'Expected one timing reminder');
    } else {
      const shrine = result.fights.find(f => f.name === 'At the shrine');
      equal(result.status === (A.through ? 'won' : 'act3'), 'Unexpected campaign outcome');
      const reward = result.simonOffer;
      equal(reward && !reward.pending && (reward.owned || reward.cards.some(fuSource)), 'Missed Simon offer');
      if (A.loseRival) equal(result.duel === 'lost', 'Expected a lost duel');
      if (A.through) {
        const atMine = result.fights.some(f => f.name === 'At the mine door');
        equal(atMine === !A.alternate, 'Wrong mine choice');
        for (const id of ['followUp', 'swap']) {
          const cues = result.tips.filter(t => t[1] === id);
          if (id === 'followUp' && !A.takeFollow && !cues.length) continue;
          equal(cues.length === 1 && (!A.readTeam || result.teamHelp.includes(id)), 'Missing or repeated ' + id);
          const fight = result.fights.find(f => f.where === cues[0][0]);
          equal(id === 'followUp' ? fight.party.length >= 2 && fight.name !== 'In the mist'
            : atMine ? fight.name === 'At the mine door' : fight.where.startsWith('fight/3/'), 'Mistimed ' + id);
        }
        if (A.swap) equal(result.entry === COMEIN.IDS[A.swap], 'Missed entry attack');
        const landed = result.fights.some(f => f.follow?.length);
        if (A.takeFollow) equal(landed, 'No follow-up landed');
        if (A.skipFollow && !result.hasFollow) equal(!landed && !coachTaught('followUp'), 'Follow-up after passing every source');
        equal(!!result.firstHit === landed, 'Missing or premature first-hit cue');
      }
      equal(shrine && shrine.party.includes('mage') === !A.alternate, 'Wrong shrine party');
      equal(result.fights.some(f => f.name === 'In the mist') === !A.alternate, 'Wrong Simon choice');
      for (const id of ['mage', 'duelist', 'map']) equal(result.tips.filter(t => t[1] === id).length === 1, 'Missing or repeated ' + id);
      equal(result.tips.every((t, i, a) => !a.slice(0, i).some(p => p[0] === t[0])), 'More than one prompt in a fight');
      equal(coachTaught('lvWheel') && coachTaught('lvRoll'), 'Lost the level reference');
      equal(!A.openHelp || result.help === 'duelist', 'Missed requested help');
    }
  }
  return [result, ...shots];
})
