// node tools/audit.js tools/audit/route-stress.js out.json 1 '{"n":100}'
// Matched replay seeds, all party members recruited. Win mandatory map encounters,
// count optional opportunities separately and omit purchases, special bonuses,
// clean clears and optional fight payouts. Test the choice engine independently.
async (S, N, A) => {
  if (S) return [];
  const count = A?.n || 10, out = [];
  Bank.save = Sfx.play = Sfx.wind = () => {};
  RunUI.open = mode => { RunUI.mode = mode; };
  RoadEv.play = function (lines, phase) { this.go(phase); };
  const fresh = (area, act) => AU.run({ area, act, party: ['mage', 'duelist'], bench: ['archer', 'healer'] });
  const policies = {
    random: null,
    combat: { elite: 5, fight: 2, unknown: 0.5 },
    recovery: { rest: 4, shop: 2, well: 1, elite: -3, fight: -1 },
    events: { event: 4, unknown: 2, moon: 4 },
  };
  // Look ahead only at visible icons. Ties and the neutral policy roll at the fork.
  function choose(s, weights, roll) {
    const choices = Run.next();
    if (!choices.length) throw Error('No path on act ' + s.act + ', seed ' + s.seed);
    if (!weights) return choices[Math.floor(roll() * choices.length)];
    const memo = {};
    function score(n) {
      const next = s.map.edges[n.id] || [];
      return memo[n.id] ??= (weights[n.type] || 0) +
        (next.length ? Math.max(...next.map(id => score(s.map.nodes[id]))) : 0);
    }
    const best = Math.max(...choices.map(score)), ties = choices.filter(n => score(n) === best);
    return ties[Math.floor(roll() * ties.length)];
  }

  for (let area = 1; area <= 6; area++) for (const [policy, weights] of Object.entries(policies)) {
    const sum = { area, policy, runs: count, fights: 0, elite: 0, boss: 0, ambush: 0, xp: 0, embers: 0,
      boons: 0, gold: 0, rest: 0, well: 0, shop: 0, smith: 0, treasure: 0, roads: 0, optional: 0 };
    for (let i = 0; i < count; i++) {
      Bank.story = { sableMet: true, faced: Object.fromEntries(Object.keys(SECRET).map(id => [id, { won: 1 }])) };
      for (let a = 1; a <= 6; a++) Bank.story['cleared' + a] = true;
      const s = fresh(area, 1);
      s.n = s.fights = 0;
      for (let act = 1; act <= 3; act++) {
        s.act = (area - 1) * 3 + act;
        s.seed = 93563 * i + s.act * 71 + 5;
        s.r = makeRng(s.seed);
        const roll = makeRng(s.seed * 7);
        s.map = actMap(s);
        s.path = [];
        s.at = null;
        while (s.path.length < mapRows(s.map)) {
          const n = choose(s, weights, roll);
          Run.reveal(n);
          if (['fight', 'elite', 'boss'].includes(n.type)) {
            s.at = n.id;
            s.path.push(n.id);
            s.n++;
            // Mirror the Run.enter draw without triggering one-time cutscenes.
            const early = n.row <= Math.floor((mapRows(s.map) - 2) / 3);
            const pool = actPool(s, n.type === 'fight' ? early ? 'early' : 'late' : n.type);
            const unvisited = n.type === 'elite' ? pool.filter(e => !(s.elitesMet || []).includes(e.name)) : [];
            const from = unvisited.length ? unvisited : pool;
            const enc = n.enc || from[Math.floor(s.r() * from.length)];
            if (n.type === 'elite') (s.elitesMet ||= []).push(enc.name);
            const foes = enc.kinds.map(kind => ({ kind, side: 'enemy' }));
            const units = [{ kind: 'hero', side: 'hero' }, ...foes];
            const F = { def: { area, act }, units };
            const dr = makeRng((s.seed * 977 + s.n * 31) >>> 0);
            const D = dropsFor(dr, foes, n.type, false, Run.have());
            Run.stow(Object.fromEntries(D.items), D.embers);
            sum.xp += Levels.xpOf(F, n.type).hero;
            sum.embers += D.embers;
            sum.fights++;
            s.fights++;
            if (n.type !== 'fight') sum[n.type]++;
            if (n.ambush) sum.ambush++;
            if (n.type === 'boss' && act === 3) continue;
            sum.boons++;
            s.gold += Math.round((n.type !== 'fight' ? 30 + Math.floor(s.r() * 9) :
              10 + Math.floor(s.r() * 7)) * (n.ambush ? 1.5 : 1));
            continue;
          }
          s.at = n.id;
          s.path.push(n.id);
          s.n++;
          if ((n.type === 'event' && n.road) || n.type === 'moon') {
            const id = n.type === 'moon' ? 'twonight' : n.event || roadPick(s);
            if (n.secret) (s.roadMet ||= []).push(id);
            const ev = ROAD_EVENTS[id];
            if (ev) {
              sum.roads++;
              if (ev.choices?.some(c => c.fight || c.win?.fight || c.lose?.fight)) sum.optional++;
            } else n.type = 'treasure';
          }
          if (n.type === 'treasure') {
            s.gold += 22 + Math.floor(s.r() * 8);
            sum.boons++;
          }
          if (['shop', 'rest', 'well', 'smith', 'treasure'].includes(n.type)) sum[n.type]++;
        }
        if (s.map.nodes[s.at].type !== 'boss') throw Error('No boss on act ' + s.act + ', seed ' + s.seed);
      }
      sum.gold += s.gold;
    }
    out.push(sum);
  }

  // Execute direct choices through their actual rows. Include zero funds, normal,
  // one slot remaining and all rewards capped. Mixed rewards can still be taken.
  Bank.story = {};
  const paid = new Set(['soup.0', 'looseGold.2', 'rodTrader.1', 'appleTin.0',
    'watchtower.0', 'watchtower.1', 'sap.2', 'oldMiner.1', 'muleFloat.1',
    'kite.1', 'spilledBasket.0', 'swordGround.1', 'emberRows.1']);
  const checked = new Set(), matrix = { attempts: 0, locked: 0, transactions: 0, errors: [] };
  const total = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
  RunUI.no = () => {};
  for (const [id, e] of Object.entries(ROAD_EVENTS)) {
    if (e.scene) continue;
    for (const [i, c] of e.choices.entries()) {
      if (!c.fx || c.game || c.fight || c.odds) continue;
      for (const mode of ['empty', 'middle', 'near', 'full']) {
        const key = id + '.' + i, z = e.act || e.acts?.[0] || ((e.area || 1) * 3 - 1);
        const s = fresh(Math.ceil(z / 3), (z - 1) % 3 + 1);
        s.seed = 102;
        s.r = makeRng(s.seed);
        s.map = actMap(s);
        s.at = Object.keys(s.map.nodes)[0];
        s.path = [s.at];
        s.n = 4;
        s.gold = mode === 'empty' ? 0 : 160;
        const cap = pouchMax(), all = [s, ...s.party];
        Bank.pouch = Object.fromEntries(Object.keys(POUCH).map(k =>
          [k, mode === 'full' ? cap : mode === 'near' ? cap - 1 : mode === 'empty' ? 0 : 1]));
        for (const p of all) {
          p.od = mode === 'full' ? OD_MAX : 0;
          p.hp = mode === 'full' ? p.hpMax : Math.round(p.hpMax * 0.6);
        }
        const snap = () => JSON.stringify([s.gold, all.map(p => [p.hp, p.od]), Bank.pouch, s.nextFx, s.pack, s.boons]);
        Object.assign(RoadEv, { E: e, id, phase: 'choose', out: null });
        const rows = RoadEv.rows(), row = rows[i];
        const fail = what => matrix.errors.push({ key, mode, what });
        matrix.attempts++;
        if (rows.every(r => r.dim)) fail('no available choice');
        if (paid.has(key)) {
          checked.add(key);
          const cost = { 'muleFloat.1': 30, 'soup.0': 20, 'looseGold.2': 10, 'rodTrader.1': 20, 'appleTin.0': 20 }[key] || 0;
          const blocked = mode === 'full' || (mode === 'near' && key === 'muleFloat.1') || s.gold < cost;
          if (!!row.dim !== blocked) fail('wrong lock');
          if (blocked && !row.lockedReason) fail('missing reason');
        }
        if (row.dim) {
          const before = snap();
          row.act();
          if (before !== snap() || RoadEv.phase !== 'choose') fail('locked choice settled');
          matrix.locked++;
          continue;
        }
        const before = { gold: s.gold, bottles: total(Bank.pouch), hp: s.hp };
        row.act();
        matrix.transactions++;
        if (Object.keys(s.pack || {}).some(k => !ITEMS[k])) fail('invalid drop');
        if (key === 'kite.0' && !Run.owns('kKiteString')) fail('missing Kite String');
        if (id === 'watchtower' && i < 2) {
          const guard = i === 0 ? s : s.party.find(p => p.kind === 'duelist');
          const hp = Math.round(guard.hpMax * 0.6) - Math.round(guard.hpMax * 0.2);
          if (guard.hp !== hp) fail('wrong watch cost: ' + guard.hp + ' vs ' + hp);
          if (all.some(p => p !== guard && p.hp !== Math.round(p.hpMax * 0.6) + Math.round(p.hpMax * 0.25))) fail('watch healing');
        }
        if (key === 'muleFloat.1' && (s.gold !== before.gold - 30 || total(Bank.pouch) !== before.bottles + 2)) fail('bad Honey purchase');
        if (['sap.2', 'oldMiner.1'].includes(key) && total(Bank.pouch) !== before.bottles + 1) fail('missing item');
        if (['soup.0', 'looseGold.2', 'rodTrader.1', 'appleTin.0'].includes(key) && s.hp <= before.hp) fail('no healing');
        if (['kite.1', 'spilledBasket.0', 'swordGround.1', 'emberRows.1'].includes(key) && s.od !== OD_MAX) fail('no ultimate');
      }
    }
  }
  // Force a failed gamble and sample the center of every targeting interval.
  for (let target = 0; target < 5; target++) {
    const storm = fresh(2, 2);
    let rolls = 0;
    storm.r = () => rolls++ ? (target + 0.5) / 5 : 0.9;
    Object.assign(RoadEv, { E: ROAD_EVENTS.rods, id: 'rods', phase: 'choose', out: null });
    RoadEv.rows()[0].act();
    for (const [i, p] of [storm, ...storm.party].entries()) {
      if (p.hpMax - p.hp !== (i === target ? RE.cost(storm, 50) : 0)) throw Error('Rod struck wrong fighter ' + target);
    }
  }
  // Pairs seen without a fight between stops on seeds 77866 and 838885.
  for (const [act, pair, expected] of [[2, [['toll', 0], ['armWrestle', 2]], 1], [3, [['oldMiner', 1], ['lampOil', 0]], 0]]) {
    const road = fresh(1, act);
    Bank.pouch.potion = 0;
    road.gold = 90;
    for (const [id, i] of pair) {
      Object.assign(RoadEv, { E: ROAD_EVENTS[id], id, phase: 'choose', out: null });
      RoadEv.rows()[i].act();
    }
    const def = Run.dress({ heroes: [{ kind: 'hero' }], bench: [{ kind: 'mage' }] });
    for (const p of [...def.heroes, ...def.bench]) if ((p.mods.startFocus || 0) !== expected) throw Error('Focus total on act ' + act);
    if (road.nextFx) throw Error('Road effect persisted beyond the next fight');
    RE.next(road, 'mage', { startFocus: -FOCUS_MAX * 2 });
    RE.next(road, 'mage', { startFocus: 2 });
    if (road.nextFx.mage.startFocus !== -FOCUS_MAX * 2) throw Error('Lost no-Focus penalty');
  }

  // Take the optional miner fight and resolve its reward alongside normal spoils.
  const miner = fresh(1, 3);
  const c = ROAD_EVENTS.oldMiner.choices[0];
  Object.assign(RoadEv, { E: ROAD_EVENTS.oldMiner, id: 'oldMiner', phase: 'choose', out: null });
  let fight;
  Run.fight = e => { fight = e; };
  RoadEv.rows()[0].act();
  if (fight !== c.fight || !miner.roadAfter) throw Error('Miner fight did not start');
  RunUI.reward = { gold: 14 };
  miner.gold = 14;
  if (!RoadEv.afterFight(miner) || RoadEv.afterFight(miner)) throw Error('Miner bonus should settle once');
  if (RunUI.reward.gold !== 54 || miner.gold !== 54 || total(miner.pack) !== 2) throw Error('Miner payout mismatch');

  // The selected row can outlive a change in capacity or party state.
  const s = fresh(3, 2);
  s.gold = 30;
  RoadEv.E = ROAD_EVENTS.muleFloat;
  RoadEv.phase = 'choose';
  Bank.pouch.honey = pouchMax() - 2;
  const purchase = RoadEv.rows()[1];
  if (purchase.dim) throw Error('Exactly two slots available');
  Bank.pouch.honey++;
  purchase.act();
  if (s.gold !== 30 || Bank.pouch.honey !== pouchMax() - 1 || RoadEv.phase !== 'choose') throw Error('Stale Honey purchase');
  RoadEv.E = ROAD_EVENTS.watchtower;
  s.hp--;
  if (!RoadEv.rows()[0].dim || RoadEv.rows()[1].dim) throw Error('Only the guard needs healing');
  RoadEv.E = ROAD_EVENTS.emberRows;
  s.od = OD_MAX;
  for (const p of s.party) p.od = OD_MAX;
  s.party.at(-1).od--;
  if (!RoadEv.rows()[1].dim) throw Error('Only a reserve needs an ultimate');
  s.party[0].od--;
  if (RoadEv.rows()[1].dim) throw Error('Active party member needs an ultimate');
  for (const key of paid) if (!checked.has(key)) throw Error('Missing paid choice ' + key);
  if (matrix.errors.length) throw Error(JSON.stringify(matrix.errors.slice(0, 12)));
  out.push(matrix);
  return out;
}
