// node tools/audit.js tools/audit/attrition.js runs.json 2 '{"n":4}'
// Three acts per area, carrying XP, health, OD, gear and draft choices.
// See docs/plan/101-campaign-stress.md for the controls and exclusions.
async (S, N, A) => {
  if (!window.__errs) throw Error('Use the audit runner with a disposable profile');
  Store.canWrite = true; // Enables normal Overdrive rules.
  Bank.save = Sfx.play = Sfx.wind = () => {};
  Cutscene.play = (id, next) => next?.();
  Cutscene.playAnim = (id, ev, next) => next?.(0);
  Ember.start = Ember.fall = next => next?.();
  hunterJoins = qsRoll = (s, enc) => enc;
  RunUI.open = function (mode) { this.mode = mode; };
  introSnap = () => null;
  introStart = Stage.use = Run.endRun = CampTalk.arrive = () => {};
  // No draw loop to advance the interludes between forms.
  NobRise.step = NobBoth.step = NobYours.step = null;

  const result = [], ALL = ['hero', 'mage', 'duelist', 'archer', 'healer'];
  const rng = s => makeRng((s * 2654435761) >>> 0);
  // Equipment matches tools/audit/fights.js. The last two sets model
  // untempered story gifts with older armor and charms.
  const sets = [null,
    [
      [['quillSabre', 1], ['boarhideCoat', 0], ['base_hero_charm', 0]],
      [['mageTome', 1], ['featherCloak', 0], ['base_mage_charm', 0]],
      [['boarFoil', 1], ['boarhideCoat', 0], ['base_duelist_charm', 0]],
      [['hideBow', 1], ['featherCloak', 0], ['base_archer_charm', 0]],
      [['duskLantern', 1], ['featherCloak', 0], ['base_healer_charm', 0]],
    ],
    [
      [['ashenBlade', 2], ['bastionCoat', 2], ['frostBead', 2]],
      [['runeGrimoire', 2], ['windrunner', 2], ['duskCharm', 2]],
      [['talonEstoc', 2], ['boarhideCoat', 2], ['tuskToken', 2]],
      [['talonLongbow', 2], ['featherCloak', 2], ['tuskToken', 2]],
      [['runeLantern', 2], ['boarhideCoat', 2], ['tuskToken', 2]],
    ],
    [
      [['herdersEdge', 2], ['ashCoat', 2], ['jackalEye', 1]],
      [['glassFolio', 2], ['waxCoat', 1], ['clayMask', 0]],
      [['wirepoint', 2], ['bastionCoat', 2], ['duskCharm', 2]],
      [['ramhornBow', 2], ['bastionCoat', 2], ['duskCharm', 2]],
      [['stormLamp', 2], ['bastionCoat', 2], ['frostBead', 2]],
    ],
    [
      [['wreckblade', 2], ['oilskin', 2], ['gullCharm', 2]],
      [['shipsLog', 2], ['stewardJacket', 2], ['nightCandle', 2]],
      [['fishbone', 2], ['diverSuit', 2], ['spyglass', 2]],
      [['driftBow', 2], ['oilskin', 2], ['gullCharm', 2]],
      [['glassFloat', 2], ['stewardJacket', 2], ['nightCandle', 2]],
    ],
    [
      [['whalebone', 2], ['patchCoat', 2], ['secondHat', 2]],
      [['deadReckoning', 2], ['medalJacket', 2], ['tideTable', 2]],
      [['marlinspike', 2], ['corkVest', 2], ['prism5', 2]],
      [['ribBow', 2], ['patchCoat', 2], ['secondHat', 2]],
      [['deckLamp', 2], ['medalJacket', 2], ['tideTable', 2]],
    ],
    [
      [['boathook', 0], ['bastionCoat', 2], ['frostBead', 2]],
      [['guestBook', 0], ['windrunner', 2], ['duskCharm', 2]],
      [['carvingKnife', 0], ['boarhideCoat', 2], ['tuskToken', 2]],
      [['mooringBow', 0], ['featherCloak', 2], ['tuskToken', 2]],
      [['pilotLamp', 0], ['boarhideCoat', 2], ['tuskToken', 2]],
    ],
    [
      [['boathook', 0], ['oldDoor', 0], ['frostBead', 2]],
      [['theCrank', 0], ['windrunner', 2], ['duskCharm', 2]],
      [['brittle', 0], ['boarhideCoat', 2], ['tuskToken', 2]],
      [['ninthHarpoon', 0], ['featherCloak', 2], ['tuskToken', 2]],
      [['theCup', 0], ['boarhideCoat', 2], ['tuskToken', 2]],
    ],
  ];
  function start(area, level, tier, seed) {
    const act = 3 * area - 2, members = area === 1 ? ALL.slice(0, 2) : ALL;
    const B = Bank.story;
    Bank.gear = []; Bank.uid = 1; Bank.wornAll = { hero: { weapon: null, armor: null, charm: null } };
    Bank.lv = {}; Bank.arts = {}; Bank.pouch = { ...POUCH_START }; Bank.items = {};
    for (const k in B) delete B[k];
    Object.assign(B, {
      intro: true, lessons86: true, metFx: { all: true }, campFirst: true, campNight: true,
      campActNight: true, ashFirst: true, nestGround: true, gateFive: true, gateTop: true,
      areaView3: true, abbeyMet: true, abbeyThanked: true, fiveBack: true, rival2Met: true,
      rival3Met: true, looked: { _gloss: true }
    });
    for (const id in COACH) B['taught.' + id] = true;
    for (const k of members.slice(1)) B['met' + k[0].toUpperCase() + k.slice(1)] = true;
    for (let i = 1; i < area; i++) B['cleared' + i] = true;
    if (area > 1) {
      Object.assign(B, { beatShell: true, reach1: 3, rival1: 'won', reach2: 1, bearerSword: true, metStranger: true });
      B.bonds = { begun: 1 };
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) {
        B.bonds[bondKey(ALL[i], ALL[j])] = area === 2 ? 2 : area === 3 ? 16 : 30;
      }
    }
    if (area > 2) Object.assign(B, { reach2: 3, reach3: Math.min(3, act - 6), kindle: true, nestWon: true });
    baseGearGive();
    for (const [i, k] of members.entries()) {
      for (const [id, lv] of sets[tier]?.[i] || []) {
        let p = Bank.gear.find(q => q.id === id && (GEAR[id].base || !Bank.wearer(q.uid)));
        if (!p) { p = { uid: Bank.uid++, id, lv }; Bank.gear.push(p); }
        Bank.wornOf(k)[GEAR[id].slot] = p.uid;
      }
      const lv = Math.max(1, i < 2 ? level : level - 1), gain = {};
      for (const stat of LV_STATS) gain[stat] = lvAvgGain(k, stat, lv);
      Bank.lv[k] = { lv, xp: 0, gain };
      const roll = rng(seed * 31 + i);
      for (const n of UP_LEVELS) if (n <= lv) Ups.set(k, n, UPS[k][n][roll() < 0.5 ? 0 : 1]);
    }
    applyArts();
    if (typeof hintsOff === 'function') hintsOff();
    App.area = area; App.pickAct = act; App.seed = seed; Bank.who = 'hero';
    Run.start(seed);
    const s = Run.s;
    if (s.act !== act) throw Error('Bad starting act ' + s.act);
    s.party.sort((a, b) => ALL.indexOf(a.kind) - ALL.indexOf(b.kind));
    return s;
  }
  function journey(area, seed, skill, mode, gear, retry = null) {
    Math.random = rng(seed + 103);
    if (!['carry', 'refill', 'save'].includes(mode)) throw Error('Unknown mode ' + mode);
    const first = 3 * area - 2, last = first + 2;
    const route = rng(seed + 101), pick = rng(seed + 71), spin = rng(seed + 29);
    const lv = [0, 1, 7, 12, 18, 23, 28][area] + (A.offset || 0);
    const s = start(area, lv, gear, seed);
    const log = { area, seed, skill, mode, gear, stops: [], fights: [], spent: 0, shopGold: 0, rests: 0, used: 0, status: 'lost' };
    const pct = list => Math.round(100 * list.reduce((n, p) => n + Math.max(0, p.hp), 0) / list.reduce((n, p) => n + p.hpMax, 0));
    function recover(share) {
      for (const p of runParty(s)) p.set(Math.min(p.hpMax, p.hp + Math.round(p.hpMax * share)));
    }
    function reward() {
      const opts = (RunUI.reward?.boons || []).filter(Boolean);
      if (!opts.length) return;
      const id = opts[Math.floor(pick() * opts.length)];
      if (boonWho(id) !== 'any') return Run.gain(id);
      const k = anyWho(s).find(k => !anyBlocked(s, boonId(id), k));
      if (!k) return;
      const b = boonId(id) === 'blueprint' ? bpCands(s, k)[0] : boonId(id);
      if (b) Run.gain(b + '@' + k);
    }
    function stop(n) {
      // Keep optional stories separate from tests of guaranteed costs on the road.
      if (!['treasure', 'shop', 'smith'].includes(n.type)) {
        s.at = n.id; s.path.push(n.id); s.n++;
        if (n.type === 'rest') { recover(restShare(s, REST_HEAL + (s.restMore || 0))); log.rests++; }
        if (n.type === 'well') recover(WELL_HEAL);
        if (/^duelist(Back|Meet)$/.test(n.event)) Run.join('duelist');
        if (/^pair(Back|Meet)$/.test(n.event)) { Run.join('archer'); Run.join('healer'); }
        return;
      }
      Run.enter(n);
      if (n.type === 'treasure') return reward();
      if (mode === 'save') return;
      const gold = s.gold;
      if (n.type === 'smith') {
        const o = RunUI.smith.find(o => smithCost(o.p) <= s.gold);
        if (o) { s.gold -= smithCost(o.p); Run.temper(o.kind, o.p); }
      } else if (A.shop) {
        // The hub has no selected tile. Look through its complete stock.
        const rows = RunUI.rawRows();
        const mend = rows.find(r => r.label?.startsWith('Heal ') && r.price);
        if (!mend) throw Error('Missing shop services');
        if (pct(runParty(s)) < 80 && mend && mend.price <= s.gold) mend.act();
        const buy = rows.find(r => r.boon && r.ok !== false && r.price <= s.gold);
        if (buy) buy.act();
        log.shopGold += gold - s.gold;
      }
      log.spent += gold - s.gold;
    }
    for (let act = first; act <= last; act++) {
      if (s.act !== act) throw Error('Unexpected act ' + s.act);
      if (act > first) { recover(1); s.campNext = false; }
      while (s.path.length < mapRows(s.map)) {
        const nodes = Run.next(), n = nodes[Math.floor(route() * nodes.length)];
        Run.reveal(n);
        log.stops.push([act, n.id, n.type, n.event]);
        if (!['fight', 'boss', 'elite'].includes(n.type)) { stop(n); continue; }
        const replay = retry && log.fights.length === retry.fights.length - 1;
        if (mode === 'refill' || replay) recover(1);
        App.F = null; App.auto = true; Store.canWrite = true;
        s.s3Met = s.rv2Met = s.rv3Met = true;
        RunUI.reward = null;
        Run.enter(n);
        // The second and third duels offer a solo relic gamble or a party fight.
        if (!App.F && (s.rv2Duel || s.rv3Duel) && RunUI.mode === 'event') RunUI.event.choices[1].act();
        const F = App.F;
        if (!F || !F.odOn) throw Error('No live fight ' + [act, n.id, n.type, !!App.F, Store.canWrite, App.screen, RunUI.mode, s.at, s.path.length]);
        const bot = botMake(F, { seed: seed * 13 + s.n * 37, skill, auto: true });
        const hero = () => F.units.filter(u => u.side === 'hero'), party = () => hero().concat(F.bench || []);
        const row = {
          act, kind: n.type, name: F.def.name, lv: Levels.level('hero'), boons: s.boons.length,
          hp: pct(party()), front: pct(hero()), gold: s.gold, team: party().map(u => u.kind)
        };
        if ((mode === 'refill' || replay) && row.hp !== 100) throw Error('Bad refill before ' + row.name);
        if (replay) {
          const lost = retry.fights.at(-1);
          if (JSON.stringify(log.fights) !== JSON.stringify(retry.fights.slice(0, -1)) ||
              lost.name !== row.name || lost.act !== act || lost.boons !== row.boons || lost.lv !== row.lv) {
            throw Error('Retry diverged ' + [area, seed, skill, row.name]);
          }
        }
        log.fights.push(row);
        const count = () => Object.values(fightPouch(F) || {}).reduce((x, n) => x + n, 0);
        const bottles = count();
        for (let frame = 0; !F.over && frame < 1800 / STEP; frame++) {
          botStep(bot); F.step(); F.events.length = 0;
        }
        if (!F.over) throw Error('Timed out ' + [area, seed, skill, mode, F.def.name, F.act?.id]);
        Object.assign(row, {
          win: F.over === 'won', t: Math.round(F.t), after: pct(party()),
          down: party().filter(h => h.down).length, used: bottles - count()
        });
        log.used += row.used;
        if (replay) return row;
        if (retry && !row.win) throw Error('Unexpected earlier loss on retry');
        if (!row.win) return log;
        const q = Levels.award(F, n.type, makeRng((s.seed * 733 + s.n * 97 + 5) >>> 0));
        for (const L of q) {
          const bonus = k => {
            const point = spin(), sectors = lvStone(lvWheel(L.kind, k) === LV_WHEEL_HIGH, false);
            Levels.bonus(L, k, sectors.find(w => w.a1 > point).n);
          };
          bonus(LV_MAIN[L.kind]);
          if (L.tier >= 3) { L.first = L.bonus; L.bonus = null; bonus('hp'); }
          if (UP_LEVELS.includes(L.to)) Ups.set(L.kind, L.to, UPS[L.kind][L.to][spin() < 0.5 ? 0 : 1]);
        }
        if (q.length) applyArts();
        if (act === last && n.type === 'boss') { log.status = 'won'; log.end = Levels.level('hero'); return log; }
        Run.afterFight(F, n.type);
        lvRunHp(q);
        reward();
        if (n.type === 'boss') break;
      }
    }
    throw Error('Did not reach the final boss');
  }
  const original = Math.random;
  let j = 0;
  for (let i = 0; i < (A.n || 2); i++) for (const area of A.areas || [1, 2, 3, 4, 5, 6]) {
    if (j++ % N !== S) continue;
    const gear = A.gear ?? (area >= 5 && !A.crafted ? area + 1 : area - 1);
    for (const skill of A.skills || [0.4, 0.65]) for (const mode of A.modes || ['carry', 'refill']) {
      const seed = (i + 1 + (A.seed0 || 0)) * 797 + 987;
      const run = journey(area, seed, skill, mode, gear);
      // Regular refills can change later drafts and encounters. Repeat the same
      // road up to a loss and top up only that fight to isolate carried HP.
      if (A.retry && mode === 'carry' && run.status === 'lost' && run.fights.at(-1).hp < 100) {
        run.retry = journey(area, seed, skill, mode, gear, run);
      }
      result.push(run);
    }
  }
  Math.random = original;
  return result;
}
