// node tools/audit.js tools/audit/simon-offer.js "" 1
// Stage wins and losses at the end of actual encounters. Save only in the audit's disposable profile.
async (S, N) => {
  if (N !== 1 || !window.__errs || Bank.runs || Bank.story.intro || RunSave.has()) throw Error('Needs one empty profile');
  const check = (ok, why) => { if (!ok) throw Error(why); };
  Store.canWrite = true;
  App.live = App.auto = false;
  Sfx.play = Sfx.wind = () => {};
  Cutscene.play = (id, next) => next?.();
  const pick = Run.pick, blade = 'secondBlade@duelist';
  let rolled, supplied = 0;
  Run.pick = function () {
    const cards = pick.apply(this, arguments);
    rolled = cards.slice();
    return cards;
  };
  function start(boons = []) {
    Bank.story = { intro: true, tutorial: true };
    RunUI.reward = null;
    return AU.run({ act: 2, lv: 4, party: ['mage'], boons });
  }
  function end(won, kind = 'fight') {
    const F = App.F;
    for (const u of F.living(won ? 'enemy' : 'hero')) { u.hp = 0; u.down = true; }
    F.over = won ? 'won' : 'lost'; F.phase = 'over';
    rolled = null;
    Run.afterFight(F, kind);
  }
  function resume(mode, pending) {
    const d = RunSave.read(), rng = Run.s.r.state();
    check(d?.at.kind === mode && !!d.bank.story.simonOfferPending === pending, 'Saved ' + mode + ' pending=' + pending);
    // A real reload starts with an empty bank. Loading on top of the old gear duplicates it.
    Bank.story = {}; Bank.gear = []; Bank.uid = 1; Bank.wornAll = {};
    Bank.load();
    check(RunSave.resume() && RunUI.mode === mode && Run.s.r.state() === rng && !!Bank.story.simonOfferPending === pending, 'Continue ' + mode);
  }
  function verify(expect, take = false) {
    const cards = RunUI.reward.boons, before = rolled.slice();
    if (expect && !before.some(fuSource)) {
      const i = before.findIndex(e => boonWho(e) === 'duelist');
      check(i >= 0, 'Expected Simon slot');
      before[i] = blade;
      supplied++;
    }
    check(cards.join() === before.join() && !Bank.story.simonOfferPending, 'Unexpected change to ' + rolled.join());
    resume('reward', false);
    check(RunUI.reward.boons.join() === cards.join(), 'Reward changed on Continue');
    if (cards.some(fuSource)) check(glossShown(GLOSS.followUp) && !coachTaught('followUp'), 'Reward unlocks only the reference');
    const count = Run.s.boons.length;
    const row = RunUI.rows().find(r => take ? r.boon && fuSource(r.boon) : r.label === 'Take nothing');
    check(row, 'Missing selection');
    row.act();
    check(RunUI.mode === 'map' && Run.s.boons.length === count + Number(take), 'Accept or decline');
    resume('map', false);
  }
  function next(kind) {
    Run.fight({ name: 'A Mire Stalker', kinds: ['stalker'] }, kind);
    end(true, kind);
  }
  for (const warning of [false, true]) for (const win of [false, true]) {
    EVENTS.duelistMeet.choices[+warning].act(start());
    check(Bank.story.simonOfferPending, 'First recruitment');
    if (warning) resume('map', true);
    else { end(true); verify(true); }
    EVENTS.rivalDuel.choices[0].act(Run.s);
    check(App.F.living('hero').length === 1, 'Solo duel');
    end(win);
    if (win) verify(warning, warning);
    else {
      check(!rolled, 'No boon for losing');
      resume('map', warning);
    }
    next(warning ? 'elite' : 'fight');
    verify(warning && !win);
    next('fight');
    verify(false);
  }
  check(supplied > 0, 'Did not exercise a missing source');
  // Losing the recruitment battle saves the meeting, so Simon returns through a different event.
  EVENTS.duelistMeet.choices[0].act(start());
  end(false);
  check(Bank.story.simonOfferPending && Bank.story.metDuelist, 'Lost recruitment');
  const retry = AU.run({ act: 2, lv: 4, party: ['mage'] });
  Bank.story.metDuelist = true;
  EVENTS.duelistBack.choices[0].act(retry);
  next('fight');
  verify(true);
  EVENTS.duelistMeet.choices[0].act(start(['looseMagic@mage']));
  end(true);
  verify(false);
  const s = start();
  EVENTS.duelistMeet.choices[1].act(s);
  Run.offer(3, true); Run.pick(false);
  check(Bank.story.simonOfferPending, 'Preview spent offer');
  const exact = (cards, expected, pending = false) => {
    Bank.story.simonOfferPending = true;
    const rng = s.r.state();
    fuSimonOffer(s, { boons: cards });
    check(cards.join() === expected.join() && !!Bank.story.simonOfferPending === pending && s.r.state() === rng, 'Protected slot or RNG');
  };
  for (const id of ['fanFlames@hero', 'looseMagic@mage', 'everyoneIn']) exact([id, 'riposte@duelist'], [id, 'riposte@duelist']);
  exact(['notYet'], ['notYet'], true);
  exact(['openHand'], ['openHand'], true);
  exact(['openHand', 'luckyCharm@any'], ['openHand', blade]);
  exact(['riposte@duelist', 'openHand'], [blade, 'openHand']);
  exact(['riposte@hero', 'luckyCharm@any'], [blade, 'luckyCharm@any']);
  s.boons = ['fanFlames@hero'];
  exact(['riposte@duelist', 'dressing'], ['riposte@duelist', 'dressing']);
  for (const extra of [false, true]) {
    s.boons = extra ? ['notYet', 'openHand'] : ['notYet'];
    let generic = 0;
    for (let i = 0; i < 80; i++) {
      const cards = Run.pick(i % 4 === 0), original = cards.slice();
      check(cards.length === 2 + Number(extra), 'Not Yet count');
      Bank.story.simonOfferPending = true;
      fuSimonOffer(s, { boons: cards });
      check(cards.length === original.length && cards.some(fuSource) && !Bank.story.simonOfferPending, 'Not Yet offer');
      if (original.some(fuSource)) check(cards.join() === original.join(), 'Duplicate source');
      for (const e of original) if (boonWho(e) === 'any') { generic++; check(cards.includes(e), 'Lost general boon'); }
    }
    check(generic > 0, 'General cards missing under Not Yet');
  }
  s.boons = [];
  Bank.lv.duelist.lv = 30;
  Ups.set('duelist', 30, 'cutIn');
  exact(['riposte@duelist', 'dressing'], ['riposte@duelist', 'dressing']);
  return ['Simon offer passed both invitations, duel results, retry, Continue, skip, existing sources and 160 capped rolls'];
}
