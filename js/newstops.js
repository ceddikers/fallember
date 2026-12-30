'use strict';
// (2026-12-15) Three new kinds of map stop, for more variety (the user picked them from four):
//   the Shrine: give up some max HP, or gold, for a strong boon;
//   the Burning elite: one elite on each map burns. It is stronger, and pays double gold and a relic;
//   the Travelling trader: a cart with a relic, crafting materials and a strong boon, for gold.
// They are dealt onto the made maps like the other kinds (MAP_SIZE in js/run.js). The hand-set maps keep their own stops.

RUN_STOP.altar = { k: 'SHRINE', say: 'Give up something to get a strong boon.', col: '#ff7a9a' };
RUN_STOP.trader = { k: 'TRADER', say: 'A cart with rare things for sale.', col: '#8ad0a0' };
RUN_STOP.burn = { k: 'BURNING ELITE', say: 'A stronger elite. A win gives double gold and a relic.', col: '#ff8a2a' };
RUN_LEGEND.splice(RUN_LEGEND.indexOf('shop') + 1, 0, 'trader');
RUN_LEGEND.splice(RUN_LEGEND.indexOf('smith') + 1, 0, 'altar');
// (a burning elite isn't in the legend: the legend would run into the key bar; its card says what it is)

// how many of each an average road passes, taken from the fights (whatever isn't dealt is a fight)
for (const a in MAP_SIZE) Object.assign(MAP_SIZE[a].kinds, { altar: 0.3, trader: 0.3 });

// ---------------------------------------------------------------- the icons (the map's own set: 20 x 20, lit from the top left)
Object.assign(MAP_DRAW, {
  // a stone stand with a flame floating over it
  altar(P) {
    const F = [[9, 0, 2], [8, 1, 4], [8, 2, 4], [7, 3, 6], [6, 4, 8], [6, 5, 8], [6, 6, 8], [6, 7, 8], [7, 8, 6], [8, 9, 4]];
    for (const [x, y, w] of F) P.box(x, y, w, 1, '#c8305a');
    for (const [x, y, w] of [[9, 2, 2], [8, 3, 4], [7, 4, 5], [7, 5, 5], [7, 6, 5], [8, 7, 4], [9, 8, 2]]) P.box(x, y, w, 1, '#ff6a8a');
    for (const [x, y, w] of [[9, 4, 2], [8, 5, 3], [8, 6, 3], [9, 7, 1]]) P.box(x, y, w, 1, '#ffd0dc');
    P.px(4, 3, '#ff6a8a'); P.px(15, 5, '#ff6a8a'); P.px(14, 1, '#ffd0dc');
    P.box(3, 11, 14, 2, '#8c8488'); P.box(3, 11, 14, 1, '#e6e0dc'); P.box(3, 12, 1, 1, '#b0a8ac');
    P.box(6, 13, 8, 4, '#6a6270'); P.box(6, 13, 2, 4, '#9a929a'); P.box(12, 13, 2, 4, '#4a4452'); P.box(6, 13, 8, 1, '#3a3442');
    P.box(4, 17, 12, 2, '#78707a'); P.box(4, 17, 12, 1, '#b0a8ac'); P.box(14, 17, 2, 2, '#544c58');
  },
  // a covered cart, a lantern hung at its front
  trader(P) {
    P.disc(9.5, 9, 7, '#9a8460'); P.disc(9, 8.4, 6.4, '#d8c49a'); P.disc(7.4, 6.6, 3, '#f4e6c4');
    for (const x of [6, 10, 14]) P.box(x, 3, 1, 8, '#b09a70');
    P.box(1, 10, 18, 5, '#7a4a26'); P.box(1, 10, 18, 1, '#d09a5c'); P.box(1, 11, 17, 1, '#a8693a'); P.box(1, 13, 18, 1, '#5a3418');
    for (const x of [5, 10, 15]) P.box(x, 11, 1, 3, '#5a3418');
    for (const cx of [5, 14]) { P.disc(cx, 16.5, 3, '#3a2214'); P.disc(cx, 16.5, 2, '#a87040'); P.disc(cx, 16.5, 0.8, '#3a2214'); P.px(cx - 1, 15, '#e0a468'); }
    P.px(18, 7, '#6a4a2a'); P.px(18, 8, '#6a4a2a'); P.box(17, 9, 3, 2, '#ffd45a'); P.px(17, 9, '#fff2b0');
  },
  // the elite's horned skull, in a fire
  burn(P) {
    const H = [[9, 0, 2], [8, 1, 4], [3, 2, 2], [7, 2, 6], [15, 2, 2], [2, 3, 4], [6, 3, 8], [14, 3, 4], [2, 4, 16], [1, 5, 18], [1, 6, 18], [1, 7, 18], [1, 8, 18], [1, 9, 18], [2, 10, 16], [2, 11, 16], [3, 12, 14], [4, 13, 12]];
    for (const [x, y, w] of H) P.box(x, y, w, 1, '#e8501c');
    for (const [x, y, w] of H.slice(4)) if (w > 6) P.box(x + 2, y, w - 4, 1, '#ff9a34');
    for (const [x, y, w] of [[9, 1, 2], [8, 2, 4], [7, 3, 6], [3, 4, 2], [15, 4, 2]]) P.box(x, y, w, 1, '#ffd45a');
    MAP_DRAW.elite(P);
    P.box(6, 9, 2, 2, '#ffd45a'); P.box(12, 9, 2, 2, '#ffd45a'); P.px(6, 9, '#fff6cc'); P.px(12, 9, '#fff6cc');
  },
});

// ---------------------------------------------------------------- the Burning elite
// One elite on a made map, from the second third of the road on, burns. It is the same fight, made stronger.
const BURN = { hp: 1.35, str: 1.2, relic: true };
{
  const make0 = Run.makeMap;
  Run.makeMap = function (r, act) {
    const M = make0.call(this, r, act), last = M.rows - 2;
    const L = Object.values(M.nodes).filter(n => n.type === 'elite' && n.row >= Math.round(last / 3));
    if (L.length) L[Math.floor(r() * L.length)].burn = true;
    return M;
  };
  const shown0 = RunUI.shownType;
  RunUI.shownType = function (n) { const t = shown0.call(this, n); return t === 'elite' && n.burn ? 'burn' : t; };
  const fight0 = Run.fight;
  Run.fight = function (enc, kind) {
    const n = this.s && this.s.at && this.node(this.s.at);
    if (kind === 'elite' && n && n.burn && enc) {
      const c = this.s.newStops = this.s.newStops || {}; c.burn = (c.burn || 0) + 1;
      const sc = enc.scale || {}, hp = this.s.act === 13 ? 1.20 : BURN.hp; // Area 5, Act 1 (Open Sea)
      enc = Object.assign({}, enc, { scale: { hp: (sc.hp || 1) * hp, str: (sc.str || 1) * BURN.str } });
    }
    return fight0.call(this, enc, kind);
  };
  const after0 = Run.afterFight;
  Run.afterFight = function (F, kind) {
    const s = this.s, n = s && s.at && this.node(s.at), R0 = RunUI.reward;
    after0.call(this, F, kind);
    const R = RunUI.reward;
    if (!(kind === 'elite' && n && n.burn && F && F.over === 'won' && R && R !== R0 && !n.burnPaid)) return;
    n.burnPaid = true; const c = s.newStops = s.newStops || {}; c.burnWon = (c.burnWon || 0) + 1;
    s.gold += R.gold || 0; R.gold = (R.gold || 0) * 2;
    const dr = makeRng((s.seed * 3301 + s.n * 59) >>> 0), id = BURN.relic ? relicPick(dr(), this.have()) : null, got = {};
    if (id) got['relic_' + id] = 1; else got[ESSENCES[Math.floor(dr() * ESSENCES.length)]] = 2;
    this.stow(got, 0);
    R.drops = (R.drops || []).concat(itemList(got));
    R.title = 'BURNING ELITE DEFEATED';
  };
}

// ---------------------------------------------------------------- the Shrine
const ALTAR = { hp: 0.1, gold: 50 };
function altarPick(title) {
  Run.kind37 = null;          // (so the pick is a strong one, not the pact pick after an act's boss)
  RunUI.reward = { gold: 0, boons: Run.pick(true), title, drops: [], embers: 0, plain: 'Choose a boon' };
  RunUI.open('reward'); Sfx.play('flare');
}
function altarEvent(s) {
  const C = [{ label: 'Give blood', sub: `Everyone loses ${Math.round(ALTAR.hp * 100)}% of their max HP for this run. Pick a strong boon`, act: s => {
    for (const p of runParty(s)) { const cut = Math.max(1, Math.round(p.hpMax * ALTAR.hp)); p.grow(-cut); p.set(p.hp > 0 ? Math.max(1, p.hp - cut) : 0); }          // (never below 1 from this)
    ShrineView.give(false, () => altarPick('THE SHRINE'));
  } }];
  if (s.gold >= ALTAR.gold) C.push({ label: 'Leave gold', sub: `Pay ${ALTAR.gold} gold. Pick a strong boon`, act: s => { s.gold -= ALTAR.gold; Sfx.play('coin'); ShrineView.give(true, () => altarPick('THE SHRINE')); } });
  C.push({ label: 'Walk on', sub: 'Leave it alone', act: () => RunUI.open('map') });
  return { title: 'A SHRINE', altar: true, lines: ['A stone shrine by the road. A flame burns on top with nothing to feed it.', 'Travelers leave something here, and the flame gives something back.'], choices: C };
}

// ---------------------------------------------------------------- the Travelling trader
// Three things, each once: a relic (a finished piece of gear to keep), two crafting materials, and a strong boon
const TRADER = { relic: 90, mats: 30, boon: 70 };
function traderWares(s) {
  const r = makeRng((s.seed * 7177 + s.n * 43) >>> 0), W = [], id = relicPick(r(), Run.have());
  if (id && ITEMS['relic_' + id]) W.push({ id: 'relic', price: TRADER.relic, item: 'relic_' + id, label: ITEMS['relic_' + id].name.replace(/^Relic: /, ''), sub: (GEAR[id].who ? 'For ' + KITS[GEAR[id].who].name + '. ' : 'For anyone. ') + gearText(GEAR[id]) });
  const E = typeof areaOf === 'function' && areaOf(s) >= 2 ? ESSENCES.concat(['emberShard', 'stormGlass']).filter(q => ITEMS[q]) : ESSENCES, m = E[Math.floor(r() * E.length)];
  W.push({ id: 'mats', price: TRADER.mats, item: m, n: 2, label: ITEMS[m].name + ' x2', sub: 'Materials for the Forge' });
  W.push({ id: 'boon', price: TRADER.boon, label: 'A strong boon', sub: 'Pick one of three. Ends the stop' });
  return W;
}
function traderEvent(s) {
  const T = s.trader || (s.trader = { at: s.at, wares: traderWares(s) });
  const C = T.wares.filter(w => !w.sold).map(w => ({ label: w.label, sub: w.sub, art: w.item, cost: w.price, ware: w, act: s => {
    if (s.gold < w.price) return RunUI.no('Not enough gold');
    s.gold -= w.price; w.sold = true; Sfx.play('coin');
    if (w.item) { Run.stow({ [w.item]: w.n || 1 }, 0); const go = () => { RunUI.event = traderEvent(s); RunUI.open('event'); }; if (typeof StopFX === 'undefined' || !StopFX.start({ kind: 'got', id: w.item, n: w.n || 1 }, go)) go(); return; }
    s.trader = null; RunUI.reward = { gold: 0, boons: Run.offer(3, true), title: 'THE TRADER', drops: [], embers: 0, plain: 'Choose a boon' }; RunUI.open('reward');
  } }));
  C.push({ label: 'Leave', sub: 'Go on down the road', act: () => { s.trader = null; RunUI.open('map'); } });
  return { title: 'A TRADER', trader: true, lines: [`A cart by the road, a lantern lit on the front. You have ${s.gold} gold.`], choices: C };
}

// ---------------------------------------------------------------- arriving
{
  const enter0 = Run.enter;
  Run.enter = function (n) {
    if (n.type !== 'altar' && n.type !== 'trader') return enter0.call(this, n);
    const s = this.s, c = s.newStops = s.newStops || {}; c[n.type] = (c[n.type] || 0) + 1;          // (counted, for the bot runs' report)
    s.at = n.id; s.path.push(n.id); s.n++;
    if (n.type === 'altar') { uiStopCard('SHRINE', 'A flame on a stone'); RunUI.event = altarEvent(s); }
    else { s.trader = null; uiStopCard('TRADER', 'A cart by the road'); RunUI.event = traderEvent(s); }
    RunUI.open('event');
  };
}
