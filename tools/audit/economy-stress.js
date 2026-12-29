// node tools/audit.js tools/audit/economy-stress.js economy.json 1 '{"n":40}'
// Repeat visits to all 18 acts. Assume every map fight is won with some damage.
// No bonus breaks, optional battles, story events or training. The two supply tests
// budget a healing potion every other fight or every fight, regardless of HP.
async (S, N, A) => {
  if (!window.__errs) throw Error('Use disposable audit tabs');
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const results = [];
  // Bank loads before RunSave resumes. Keep extra stock through both steps,
  // then lose the allowance on return home without deleting owned bottles.
  if (S === 0) {
    Store.canWrite = true;
    App.area = 5;
    const s = AU.run({ area: 5, act: 1, boons: ['roomInBoat'] });
    s.gold = 250; s.map = actMap(s); s.at = null;
    RunUI.mode = 'shop'; RunUI.shop = []; RunUI.sub = 'supplies';
    Bank.pouch = { potion: 5 };
    const potion = RunUI.rows().find(o => o.label === 'Bottle: ' + POUCH.potion.name);
    for (let i = 0; i < 3; i++) potion.act();
    check(pouchMax() === 7 && Bank.pouch.potion === 7 && s.gold === 250 - 2 * potion.price, 'Extra purchase slots');
    Bank.save(); RunSave.write({ kind: 'map' });
    Run.s = null; Bank.pouch = {}; RunSave.bankBack(); Bank.load(); RunSave.resume();
    check(pouchMax() === 7 && Bank.pouch.potion === 7, 'Extra slots after reload');
    Run.s.result = 'home'; Run.endRun();
    check(pouchMax() === 5, 'Temporary allowance after returning');
    Run.s = null; Bank.pouch = {}; Bank.load();
    RE.bottle('potion', 1);
    check(pouchMax() === 5 && Bank.pouch.potion === 7, 'Reward removed carried extras');
    AU.run({ area: 5, act: 1 });
    RE.bottle('potion', -3); RE.bottle('potion', 2);
    check(Bank.pouch.potion === 5, 'Next area normal cap');
    const fullPrice = boonPrice('tithe'), baseHeal = MEND.gold;
    Run.gain('purse'); Run.gain('goldTooth');
    RunUI.mode = 'shop'; RunUI.shop = ['tithe']; RunUI.sub = 'supplies';
    const shelf = RunUI.rawRows();
    const boon = shelf.find(o => o.boon === 'tithe');
    const heal = shelf.find(o => o.label?.startsWith('Heal '));
    const double = shelf.find(o => o.label === 'Bottle: ' + POUCH.potion.name);
    check(boon.price === Math.round(0.8 * fullPrice) && heal.price === 2 * baseHeal && double.price === potion.price * 2, 'Price modifiers');
    const next = Run.s;
    next.hp -= 1;
    RE.bottle('potion', -1);
    next.gold = 0; boon.act(); heal.act(); double.act();
    check(next.gold === 0 && !Run.owns('tithe') && next.hp < next.hpMax && Bank.pouch.potion === 4, 'Insufficient funds');
    next.gold = boon.price + heal.price + double.price;
    boon.act(); heal.act(); double.act();
    check(next.gold === 0 && Run.owns('tithe') && next.hp === next.hpMax && Bank.pouch.potion === 5, 'Modified shop payment');
  }
  Store.canWrite = false;
  Bank.save = () => {};  // the remaining trials use an in-memory bank
  RunUI.open = function (mode) { this.mode = mode; this.sel = 0; this.sub = null; };
  Sfx.play = Sfx.wind = () => {};
  Ember.start = cb => cb();
  Cutscene.play = (id, cb) => cb?.();
  ForgeShow.start = () => false;
  StopFX.start = () => false;
  let encounter;
  Run.fight = e => { encounter = e; };
  const ids = Object.keys(GEAR).filter(id => GEAR[id].needs && !GEAR[id].base && !GEAR[id].relic);
  // Find a payable 3-for-1 chain for all required ingredients, then
  // execute only the chosen recipe's trades via the game's actual Stall.
  const from = {};
  for (const id in ITEMS) {
    const to = tradeOf(id);
    if (to) (from[to] ||= []).push(id);
  }
  const plan = needs => {
    const inv = { ...Bank.items }, trades = [];
    const take = id => {
      if (inv[id] > 0) { inv[id]--; return true; }
      for (const src of from[id] || []) {
        const before = { ...inv }, n = trades.length;
        let i = 0;
        for (; i < TRADE_N; i++) if (!take(src)) break;
        if (i === TRADE_N) { trades.push(src); return true; }
        Object.assign(inv, before); trades.length = n;
      }
      return false;
    };
    const req = needs.flatMap(([id, n]) => Array(n).fill(id));
    for (const id of req) if (!take(id)) return null;
    return trades;
  };
  const base = { intro: true, metMage: true, metDuelist: true, metArcher: true, metHealer: true, beatShell: true, lessons86: true };
  for (let i = 1; i <= 6; i++) base['cleared' + i] = true;
  // Rebuild inventory for each policy. Keep the bank and pouch from area to area.
  for (let k = S; k < (A.n || 40); k += N) for (const demand of [2, 1]) {
    Object.assign(Bank, { story: JSON.parse(JSON.stringify(base)), gear: [], uid: 1, wornAll: {}, items: {}, prints: {}, embers: 0, seen: {}, runs: 0, elites: 0, wins: 0, homes: 0, pouch: { ...POUCH_START } });
    baseGearGive();
    for (let area = 1; area <= 6; area++) {
      App.area = area;
      const seed = 1009 * (k + 1) + area, route = makeRng(seed * 37);
      const s = AU.run({ area, act: 1, party: ['mage', 'duelist'], bench: ['archer', 'healer'], gear: Object.fromEntries(['hero', ...ROSTER].map(h => [h, wornNowOf(h)])) });
      Object.assign(s, { seed, r: makeRng(seed), n: 0, fights: 0, gold: 0 });
      const row = { area, seed, demand, shops: 0, affordable: 0, sold: 0, bought: 0, potions: 0, short: 0, consumed: 0, tempers: 0, trades: 0, materials: 0, shopGold: 0, potionGold: 0, smithGold: 0, mendGold: 0 };
      const opening = Bank.embers;
      const prints = Object.keys(Bank.prints).length, gear = Bank.gear.length;
      const spend = (item, sink) => {
        const was = s.gold; item.act();
        check(s.gold === was - item.price && s.gold >= 0, 'Shop ledger mismatch ' + sink + ' ' + area);
        row[sink] += item.price;
      };
      for (const act of [1, 2, 3]) {
        s.act = 3 * (area - 1) + act; s.at = null; s.path = []; s.map = actMap(s);
        for (let step = 0; step < 32; step++) {
          const nx = Run.next();
          if (!nx.length) break;
          const n = nx[Math.floor(route() * nx.length)];
          Run.reveal(n);
          const kind = n.type;
          if (['shop', 'treasure', 'smith', 'well'].includes(kind)) {
            Run.enter(n);
            if (kind === 'shop') {
              row.shops++;
              const offers = () => RunUI.rawRows().filter(o => o.boon && o.ok !== false);
              if (offers().some(o => o.price <= s.gold)) row.affordable++;
              const potion = RunUI.rawRows().find(o => o.label === 'Bottle: ' + POUCH.potion.name);
              if (potion) while ((Bank.pouch.potion || 0) < Math.min(pouchMax(), demand === 1 ? 5 : 3) && s.gold >= potion.price) {
                spend(potion, 'potionGold'); row.potions++;
              }
              const mend = RunUI.rawRows().find(o => o.label?.startsWith('Heal ') && o.price);
              if (mend && s.hp < s.hpMax && s.gold >= mend.price) spend(mend, 'mendGold');
              for (const o of offers().sort((a, b) => b.price - a.price)) {
                const item = offers().find(q => q.boon === o.boon);
                if (item && s.gold >= item.price) { spend(item, 'shopGold'); row.bought++; }
              }
              if (!offers().length) row.sold++;
            } else if (kind === 'treasure') {
              if (RunUI.reward?.boons?.length) Run.gain(RunUI.reward.boons[0]);
            } else if (kind === 'well') {
              RunUI.rows().find(o => o.label?.startsWith('Draw embers')).act();
            } else if (kind === 'smith') {
              const q = RunUI.rows().find(o => o.price && o.price <= s.gold);
              if (q) { spend(q, 'smithGold'); row.tempers++; }
            }
            continue;
          }
          if (!['fight', 'elite', 'boss'].includes(kind)) {
            s.at = n.id; s.n++; s.path.push(n.id);
            continue;
          }
          encounter = null;
          Run.enter(n);
          check(encounter, 'No fight ' + n.id);
          const heroes = [{ ...s, side: 'hero', kind: 'hero', hp: Math.max(1, s.hpMax - MEND.hp) }, ...s.party.map(p => ({ ...p, side: 'hero' }))];
          const enemies = encounter.kinds.map(kind => ({ side: 'enemy', kind, down: true }));
          if ((s.fights + 1) % demand === 0) {
            if (Bank.pouch.potion > 0) { RE.bottle('potion', -1); row.consumed++; }
            else row.short++;
          }
          const F = { over: 'won', units: heroes.concat(enemies), stats: { taken: MEND.hp }, def: { area, act }, bench: [], mods: {} };
          Run.afterFight(F, kind);
          if (kind === 'boss' && act === 3) break;
          if (RunUI.reward?.boons?.length) Run.gain(RunUI.reward.boons[0]);
          if (kind === 'boss') break;
        }
      }
      check(s.result === 'won', 'Incomplete area ' + area + ' ' + seed);
      row.newPrints = Object.keys(Bank.prints).length - prints;
      row.newGear = Bank.gear.length - gear;
      for (const [id, n] of Object.entries(s.pack)) if (!ITEMS[id].gear) row.materials += n;
      check(Bank.embers === s.embers + opening, 'Ember bank mismatch');
      row.embers = s.embers; row.left = s.gold; row.fights = s.fights;
      row.gold = row.shopGold + row.potionGold + row.smithGold + row.mendGold + s.gold;
      check(row.fights >= 3 && row.gold >= 0, 'Missing income');
      const ready = ids.filter(id => Bank.knows(id) && !Bank.gear.some(p => p.id === id) && GEAR[id].embers <= Bank.embers);
      const crafts = ready.map(id => [id, plan(GEAR[id].needs)]).filter(p => p[1]).sort((a, b) => GEAR[b[0]].rar - GEAR[a[0]].rar || a[1].length - b[1].length);
      row.canCraft = crafts.length;
      if (crafts.length) {
        const [id, steps] = crafts[0];
        for (const src of steps) { check(!Forge.trade(src), 'Trade ' + src); row.trades++; }
        check(!Forge.craft(id, false), 'Craft ' + id); row.made = id;
        const p = Bank.gear[Bank.gear.length - 1];
        const cost = temperCost(GEAR[id], p.lv), can = !Forge.short(cost.needs, cost.embers);
        row.temper = +!Forge.temper(p.uid);
        check(row.temper === +can && p.lv === row.temper, 'Temper mismatch');
      }
      check(Bank.embers >= 0 && Object.values(Bank.items).every(n => n >= 0), 'Overdraft');
      row.banked = Bank.embers;
      results.push(row);
    }
  }
  return results;
}
