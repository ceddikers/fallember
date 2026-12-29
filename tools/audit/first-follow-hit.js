// node tools/audit.js tools/audit/first-follow-hit.js "" 1
// Optional {"shots":true} for the normal, bench and finishing hits.
async (S, N, A) => {
  if (!window.__errs || N !== 1 || Bank.runs || Bank.story.intro || RunSave.has()) throw Error('Needs one empty audit profile');
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const rows = [], heard = [], drawn = [], errors = [];
  const ac = new OfflineAudioContext(2, 44100, 44100);
  Sfx.attach(ac);
  const emit = Sfx.emit, portrait = uiPortrait, firstUI = FollowFx.firstUI;
  let inAccent = false;
  Sfx.emit = function (id, t) {
    if (id !== 'firstFollow') return;
    heard.push(App.F.t);
    return emit.call(this, id, t);
  };
  FollowFx.firstUI = function (t) {
    inAccent = true;
    try { return firstUI.call(this, t); } finally { inAccent = false; }
  };
  uiPortrait = function (kind, mood, x, y, size) {
    if (inAccent) drawn.push([kind, x]);
    return portrait.apply(this, arguments);
  };
  console.error = (...args) => errors.push(args.join(' '));
  Store.canWrite = true;

  function test(mode) {
    const bench = mode === 'bench', final = mode.endsWith('finale'), quiet = mode.startsWith('quiet'), repeat = mode === 'repeat';
    const eligible = !repeat && mode !== 'practice';
    if (!repeat) delete Bank.story.seenFirstFollow;
    const before = heard.length;
    drawn.length = 0;
    Settings.motion = quiet ? 'reduced' : 'full';
    Settings.sound = !quiet;
    AU.run({ area: 2, act: 1, lv: 30, party: ['duelist', 'mage'], bench: ['archer'], boons: ['doubleUp'] });
    RunSave.write({ kind: 'enter', node: '5,1' });
    const checkpoint = RunSave.read();
    const F = AU.start({ name: 'Training', kinds: ['tusker'], calm: true }, 'fight');
    const [ash, simon] = F.living('hero'), t = F.living('enemy')[0], tess = F.bench[0];
    if (mode === 'practice') App.runKind = null;
    F.firstTry = null; F.fuFirst = true;
    if (bench) { tess.mods.upVolley = 1.2; t.studied = true; }
    else simon.mods.upCut = 6;
    for (const u of F.units) u.next = u === ash ? 0.01 : 100;
    ash.focus = 10; t.hp = t.hpMax = 50000; t.stagMax = 1; t.st.eva = 0;
    View.reset(F); Fx.clear();
    const bot = botMake(F, { seed: 17, skill: 1, only: { cmd: 'attack' } });
    const dice = () => [F.rng, F.critRng, F.spreadRng, Run.s.r].map(r => r.state()).join(',');
    let attack, at, landed, shot = false, follows = 0, seenEarly = false;
    App.wall = 0;
    for (let i = 0; i < 1800; i++) {
      if (!attack && F.phase === 'menu') {
        check(F.choose({ cmd: 'skill', move: 'cinderWheel', target: t.id }), 'Skill refused');
        attack = F.act;
      }
      if (final && attack && F.act === attack && attack.done) t.hp = 1;
      if (F.act) botStep(bot);
      App.wall += STEP;
      App.uiT = App.wall;
      if (View.rate(F.t) > 0) F.step();
      if (F.over && !App.overAt) App.overAt = App.wall;
      for (const e of F.events) if (e.type === 'follow') {
        if (!follows++) at = e.t + e.at + FOLLOW[e.id].hit;
      }
      const state = at != null ? dice() : null;
      View.update(F.t);
      if (at == null) continue;
      check(dice() === state, 'Changed combat rolls');
      if (F.t < at) {
        if (!repeat) check(!Bank.story.seenFirstFollow && heard.length === before, mode + ' fired early');
        seenEarly = true;
        continue;
      }
      if (landed == null) {
        landed = App.wall;
        check(!!Bank.story.seenFirstFollow === (eligible || repeat), mode + ' flag');
        check(!eligible || FollowFx.first.wall === App.wall, mode + ' landing clock');
      }
      const age = App.wall - landed;
      const capture = quiet && final ? 0.14 : final ? 0.38 : 0.22;
      if (age < 0.01 || !shot && age >= capture || age >= 1.5) {
        const count = drawn.length;
        uikitFrameStart(); render(F.t); uikitFrameEnd();
        if (age >= 1.5) check(drawn.length === count, mode + ' portrait lingered');
        if (!shot && age >= capture) {
          if (A.shots) rows.push(AU.shot('first-follow-' + mode, 0, 0.75));
          shot = true;
        }
      }
      if (age >= 1.5) break;
    }
    check(seenEarly && shot && follows === (final ? 1 : 2), mode + ' expected real follow-ups');
    check(heard.length - before === Number(eligible && !quiet), mode + ' sound count');
    check((drawn.length > 0) === (eligible && !final), mode + ' portrait');
    if (bench) check(drawn.every(([kind]) => kind === 'archer') && FollowFx.first.bench, 'Wrong bench portrait');
    if (quiet && !final) check(new Set(drawn.map(r => r[1])).size === 1, 'Reduced motion slid');
    if (final) check(F.over === 'won' && FollowFx.frz && FollowFx.first.finale, 'Finishing hit lost its own effect');
    if (eligible) checkpoint.bank.story.seenFirstFollow = true;
    check(JSON.stringify(checkpoint) === JSON.stringify(RunSave.read()), mode + ' checkpoint');
    if (mode === 'first') {
      Bank.story = {};
      Bank.load();
      check(Bank.story.seenFirstFollow, 'Lost first hit on reload');
    }
  }
  for (const mode of ['practice', 'first', 'repeat', 'bench', 'quiet', 'finale', 'quiet-finale']) test(mode);
  check(!errors.length, errors[0]);
  const audio = await ac.startRendering();
  check(audio.getChannelData(0).some(x => Math.abs(x) > 0.001), 'Silent cue');
  return ['First follow-up timing, sound, portrait, bench, reduced motion, finale and save checks passed.', ...rows];
}
