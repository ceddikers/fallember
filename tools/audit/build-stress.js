// node tools/audit.js tools/audit/build-stress.js builds.json 2 '{"n":8,"skill":0.6}'
// Matched isolated bosses. The five heroes start each trial with the same HP
// fraction, combat seed, input seed and gauge rolls. See profiles below.
// cases: [global act, lead level] pairs. n: seeds per case, seed0: skip this
// many seeds. Pair rows on act/lv/seed at one skill. Count wins separately
// and compare seconds only when both profiles win. left includes reserves.
// skill controls bot timing. It is not the fraction of all inputs that land.
// Assumes the same front three, no prior bonds or gifts and a fixed number
// of rewards. No route attrition, gear affordability or draft odds for the
// forced stacks are simulated. Use modes ["main","pursue"] for real offers.
async (S, N, A) => {
  if (!window.__errs) throw Error('Use disposable audit tabs');
  const heroes = ['hero', 'mage', 'duelist', 'archer', 'healer'];
  const rows = [], skill = A.skill ?? 0.60, hp = A.hp ?? 0.85;
  const cases = A.cases || [[3, 7], [6, 12], [9, 17], [12, 25], [15, 28], [17, 30], [18, 30], [18, 40]];
  const modes = A.modes || ['main', 'balanced', 'guard', 'speed', 'crit', 'follow', 'counter', 'ceiling', 'older'];
  const campaigns = [
    ['quillSabre mageTome boarFoil hideBow duskLantern', 'boarhideCoat featherCloak', null, 1],
    ['ashenBlade runeGrimoire talonEstoc talonLongbow runeLantern', 'bastionCoat windrunner boarhideCoat', 'frostBead duskCharm tuskToken', 2],
    ['herdersEdge glassFolio wirepoint ramhornBow stormLamp', 'ashCoat waxCoat bastionCoat', 'jackalEye clayMask duskCharm', 2],
    ['wreckblade shipsLog fishbone driftBow glassFloat', 'oilskin stewardJacket diverSuit', 'gullCharm nightCandle spyglass', 2],
    ['whalebone deadReckoning marlinspike ribBow deckLamp', 'patchCoat medalJacket corkVest', 'secondHat tideTable prism5', 2],
  ];
  // Areas 3 and 4 use the same pre-Harbour gear. Starting equipment is a
  // deliberately pessimistic sensitivity test only at the Abbey.
  function gear(area, mode) {
    const t = [0, 0, 1, 2, 2, 3, 4][area] - (mode === 'older' ? 1 : 0);
    if (t < 0) return {};
    const set = campaigns[t];
    return Object.fromEntries(heroes.map((kind, i) => [kind, ['weapon', 'armor', 'charm'].map((slot, j) => {
      const options = set[j]?.split(' ');
      const id = options ? options[i % options.length] : 'base_' + kind + '_' + slot;
      if (!GEAR[id] || GEAR[id].slot !== slot || !fitsWho(GEAR[id], kind)) throw Error('Invalid gear ' + id + ' on ' + kind);
      return { id, lv: !options || (!t && j > 0) ? 0 : mode === 'ceiling' ? 5 : set[3] };
    })]));
  }

  Store.canWrite = true;
  Bank.save = Sfx.play = Sfx.wind = () => {};
  Settings.windows = 'normal';
  Cutscene.play = (id, done) => done?.();
  Ember.start = done => done?.();
  hunterJoins = (s, e) => e;
  if (typeof qsRoll === 'function') qsRoll = (s, e) => e;
  RunUI.open = function (m) { this.mode = m; };
  Coach.holds = () => false;
  const original = Math.random;
  // Same position quantiles for each choice. Ordinary stops use real sector
  // widths. The ceiling profile always catches the highest available sector.
  const widths = [false, true].map(high => {
    const count = [];
    for (const w of lvStone(high, false)) count[w.n - 1] = (count[w.n - 1] || 0) + w.a1 - w.a0;
    return count;
  });
  function grow(k, level, seed, mode) {
    const r = makeRng(seed + 7), spin = makeRng(seed + 11), choice = makeRng(seed + 13);
    Bank.lv[k] = { lv: 1, xp: 0, gain: {} };
    function pay(E, stat, q) {
      const w = widths[+(lvWheel(k, stat) === LV_WHEEL_HIGH)];
      let j = 0;
      while (j < w.length - 1 && q >= w[j]) q -= w[j++];
      Levels.bonus(E, stat, mode === 'ceiling' ? w.length : j + 1);
    }
    for (let l = 2; l <= level; l++) {
      const e = Levels.roll(k, r), main = LV_MAIN[k];
      const plan = { balanced: [main, 'hp', 'spd', main], guard: ['hp', 'def', 'res'], speed: ['spd'], crit: ['crit'],
        follow: ['crit', main], ceiling: ['crit', 'spd'], counter: [main, 'hp'] }[mode] || [main];
      pay(e, plan[(l - 2) % plan.length], spin());
      const extra = spin();
      if (e.tier >= 3) { e.first = e.bonus; e.bonus = null; pay(e, 'hp', extra); }
      if (UP_LEVELS.includes(l)) Ups.set(k, l, UPS[k][l][choice() < 0.5 ? 0 : 1]);
    }
  }
  const follow = 'openShot@archer looseMagic@mage secondBlade@duelist fanFlames@hero pileOn doubleUp teamSpirit betterTogether chargeUp safeTogether'.split(' ');
  const counter = 'riposte@hero riposte@mage riposte@duelist copycat@hero copycat@duelist primer@hero stoneGuard@mage coverCall drumbeat rhythm'.split(' ');
  // Optional "pursue" mode keeps primary stat choices and takes follow-up
  // synergies only when offered, in list order. Compare with "main".
  function draft(s, n, mode, seed) {
    const r = makeRng(seed + 580), preferred = mode === 'follow' || mode === 'ceiling' ? follow : mode === 'counter' ? counter : [];
    // Deliberately stacked combinations assume ideal availability. Normal,
    // guard, speed, crit and older take one card from each actual offer.
    for (const e of preferred) {
      const b = boonOf(e), k = boonWho(e);
      if (!b || b.gone || b.keep || b.pact || b.change || !boonFor(boonId(e), k) || Run.owns(e) >= boonMaxOf(e)) throw Error('Invalid priority boon ' + e);
      Run.gain(e);
    }
    for (let i = s.boons.length; i < n; i++) {
      const cards = Run.pick(i % 5 < 2).filter(e => e && boonId(e) !== 'blueprint');
      let e = cards[Math.floor(r() * cards.length)];
      if (mode === 'pursue') {
        for (const want of follow) {
          if (cards.includes(want)) { e = want; break; }
          if (cards.includes(boonId(want) + '@any') && anyFree(s, boonId(want)).includes(boonWho(want))) { e = want; break; }
        }
      }
      if (!e) throw Error('Empty reward');
      if (boonWho(e) === 'any') {
        const targets = anyFree(s, boonId(e));
        e = boonId(e) + '@' + targets[Math.floor(r() * targets.length)];
      }
      Run.gain(e);
    }
  }
  function play(act, lv, seed, mode) {
    const area = Math.ceil(act / 3), step = (act - 1) % 3 + 1, B = Bank.story;
    Math.random = makeRng(seed + 103);
    for (const k in B) delete B[k];
    Object.assign(B, { intro: true, metFx: { all: true }, lessons86: true, beatShell: true, rival1: 'won', nestWon: area >= 2, kindle: area >= 2, bearerSword: area > 1, metStranger: area > 1 });
    for (let j = 1; j < area; j++) B['cleared' + j] = true;
    for (const id in COACH) B['taught.' + id] = true;
    Bank.pouch = { ...POUCH_START };
    const s = AU.run({ area, act: step, lv, gear: gear(area, mode), party: heroes.slice(1, 3), bench: heroes.slice(3) });
    for (const [i, k] of heroes.entries()) grow(k, lv - (i > 1 && lv <= 30 ? 1 : 0), seed * 10 + i * 51, mode);
    applyArts();
    s.seed = seed; s.r = makeRng(seed); s.n = 5;
    s.rv2Met = s.rv3Met = s.s3Met = true;
    const rings = makeRng(seed + 207);
    for (const p of [s, ...s.party]) {
      p.hp = p.hpMax = fighterWith(p.kind || 'hero', p.gear).hp;
      p.od = Math.floor(rings() * OD_MAX);
    }
    draft(s, step === 3 ? 18 : 10, mode, seed);
    for (const p of runParty(s)) p.set(Math.round(p.hpMax * hp));
    App.F = null; App.area = area; App.auto = true;
    const enc = ACTS[act].enc.boss[0];
    Run.fight({ ...enc }, 'boss');
    const F = App.F;
    if (!F?.odOn) throw Error('No live fight ' + enc.name);
    const bot = botMake(F, { seed: seed * 31 + 7, skill, auto: true });
    const members = [...F.living('hero'), ...(F.bench || [])], down = new Set();
    let turns = 0, foe = 0, last = null, followups = 0, followDmg = 0;
    while (!F.over && F.t < 1800) {
      botStep(bot); F.step();
      for (const e of F.events) if (e.type === 'follow') { followups++; followDmg += e.dmg || 0; }
      F.events.length = 0;
      for (const h of members) if (h.down) down.add(h.kind);
      if (F.act && F.act !== last) { last = F.act; if (last.actor.side === 'hero') turns++; else foe++; }
    }
    const left = members.reduce((n, h) => n + Math.max(0, h.hp), 0) / members.reduce((n, h) => n + h.hpMax, 0);
    if (!Number.isFinite(left) || !F.over) throw Error('Invalid or stalled fight ' + [act, lv, seed, mode]);
    rows.push({ act, lv, seed, skill, mode, boss: enc.name, won: +(F.over === 'won'), seconds: Math.round(F.t), turns, foe, down: down.size, left: +left.toFixed(3), followups, followDmg, boons: s.boons });
  }
  try {
    let job = 0;
    for (const [act, lv] of cases) for (let i = 0; i < (A.n || 4); i++) {
      if (job++ % N !== S) continue;
      for (const mode of modes) play(act, lv, act * 1000 + ((A.seed0 || 0) + i + 1) * 13, mode);
    }
  } finally { Math.random = original; }
  return rows;
}
