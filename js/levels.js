'use strict';
// Levels (v0.41.0, docs/plan/13 section 2). The user, 2026-12-06: "I want moves to be earned, maybe after leveling up?
// And you can choose where stats go? or maybe fire emblem style leveling where you get a random assortment of stats
// leveled? so you can have great levels and mediocre levels? they'd obviously have some sort of special level up
// animation and zoom in and special text depending on how well their level rolled - or even do it superstar saga
// style?" Then: "lets get the whole leveling system built".
//
//  - Experience from every run fight won (more from elites and bosses). Those on the stage get all of it, the bench
//    half. It stays between runs, a fallen run's too.
//  - A level rolls each stat on its own against the fighter's growth (Fire Emblem): great levels and poor ones, but
//    never fewer than two stats up. Then the bonus (Superstar Saga): you pick a stat, a wheel of numbers spins, and a
//    press in time lands on the bright one.
//  - The show: the camera closes on them, their stats rise one by one, and how well it rolled sets the rest (a word,
//    a line in their voice, gold light, a white flash and their victory again for a perfect one).
//  - Moves are earned: each fighter starts with a small kit and learns the rest at set levels (LEARN). Second
//    ultimates come from bosses (or, later, blueprints).
// The numbers and rules load in tools/check.js; the show only draws in the page.

const LV_MAX = 40;
const LV_STATS = ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit'];
const LV_RISE = { hp: 30, str: 3, mag: 3, def: 2, res: 2, spd: 1, crit: 1 };
// each fighter's chance in a hundred for each stat to rise at a level (plan 13's table)
const LV_GROWTH = {
  hero:    { hp: 70, str: 60, mag: 25, def: 50, res: 25, spd: 40, crit: 20 },
  mage:    { hp: 50, str: 15, mag: 70, def: 25, res: 55, spd: 35, crit: 15 },
  duelist: { hp: 55, str: 55, mag: 15, def: 30, res: 30, spd: 65, crit: 40 },
  archer:  { hp: 55, str: 50, mag: 25, def: 30, res: 35, spd: 50, crit: 45 },
  healer:  { hp: 60, str: 20, mag: 60, def: 40, res: 60, spd: 30, crit: 10 },
};
// experience to the next level, and what an enemy gives
const lvNeed = lv => Math.round(90 + 35 * (lv - 1) + 4 * (lv - 1) * (lv - 1));
const LV_XP = { normal: 15, elite: 60, boss: 160 };
const LV_BENCH = 0.5;
// (v0.59.0) The usual level of each act (what its boss is built for; area n adds 6 a level for each area before it).
// The user: "fully develop the leveling system for balance". A fighter below it earns more experience (up to x2.5), so
// late joiners and the bench catch up; one more than a level above it earns less (down to a tenth), so a run done
// again and again can't outgrow the area. Without it, four full runs of area 1 made the hero level 13; with it, 10.
const LV_PAR = [3, 5, 7];
const lvPar = (act, area = 1) => 6 * (area - 1) + LV_PAR[Math.max(1, Math.min(3, act || 1)) - 1];
const lvXpK = (lv, par) => (lv < par ? Math.min(2.5, 1 + 0.35 * (par - lv)) : lv > par + 1 ? Math.max(0.1, 1 - 0.3 * (lv - par - 1)) : 1);
// The bonus wheel: each slot is the points it adds to the stat picked (HP: ten times that), the 4 the bright one.
// (v0.57.7) The user: "did not realize the bonus wheel had a +9 ... bonus +9 should be a +4 at most, and lots of 2s
// and 1s with some 3s". It used to be counted in rises (a STR rise is 3), so its bright 3 was +9 STR.
const LV_WHEEL = [2, 1, 2, 3, 1, 2, 4, 1, 2, 3];
const LV_BONUS_UNIT = { hp: 10 };          // (any other stat: one point a slot)
const lvBonusPts = (k, n) => n * (LV_BONUS_UNIT[k] || 1);
// (v0.56.0) the stat each one usually spins the wheel for, and the points it usually lands there (2.1 by chance;
// players aim for the bright 4)
const LV_MAIN = { hero: 'str', mage: 'mag', duelist: 'str', archer: 'str', healer: 'mag' }, LV_WHEEL_AVG = 2.4;
// (v0.56.0) The user: "nerf bonus wheel so that if a player is above average stats, the amount of stats on the bonus
// wheel become ... mostly +1": a stat already at or above what that fighter usually has at that level spins this
// wheel, all +1 but for one bright +2. (v0.57.7: "as they reach the average/above average stat range, they should get
// +2 as their special full of +1s": at the average now, not only above it.)
const LV_WHEEL_HIGH = [1, 1, 1, 1, 2, 1, 1, 1];
// what a fighter usually has gained in a stat by a level: their growth, and the wheel in their main stat
const lvAvgGain = (kind, k, lv) => { const G = LV_GROWTH[kind] || LV_GROWTH.hero; return Math.round(G[k] / 100 * (lv - 1)) * LV_RISE[k] + (k === LV_MAIN[kind] ? lvBonusPts(k, Math.round(LV_WHEEL_AVG * (lv - 1))) : 0); };
// the wheel for this fighter and stat now (E: the level being shown)
const lvWheel = (kind, k) => { const R = Levels.rec(kind); return R.lv > 1 && (R.gain[k] || 0) >= lvAvgGain(kind, k, R.lv) ? LV_WHEEL_HIGH : LV_WHEEL; };
const LV_SLOT = 0.11;          // seconds a slot is under the marker (wider with easier timing windows)

// When each move is learned: a level, or a story moment (a boss beaten). Moves not named here are known from the start.
const LEARN = {
  hero:    { cinderWheel: { lv: 3 }, heartfire: { lv: 5 }, searBrand: { lv: 8 }, twinEmbers: { story: 'beatShell', says: 'Beat the Shell Beast' } },
  mage:    { stoneWard: { lv: 2 }, tailwind: { lv: 4 }, stormLattice: { lv: 6 } },
  duelist: { rend: { lv: 2 }, expose: { lv: 4 }, feint: { lv: 6 }, estoc: { lv: 8 }, waltz: { lv: 10 } },
  archer:  { heartseeker: { lv: 3 }, arrowRain: { lv: 5 } },
  healer:  { blessing: { lv: 3 }, benediction: { lv: 5 }, dazzle: { lv: 7 } },
};

const Levels = {
  // A fighter's record: { lv, xp, gain: what levels have added to each stat }. Someone who joins later starts a level
  // under the hero, with what their growth would usually have given them by then.
  // (Until they first earn experience their record isn't kept, so they keep up with the hero while they wait.)
  rec(kind) {
    const B = typeof Bank !== 'undefined' ? Bank : null;
    if (B && B.lv && B.lv[kind]) return B.lv[kind];
    const L = kind === 'hero' || !B || !B.lv || !B.lv.hero ? 1 : Math.max(1, B.lv.hero.lv - 1), G = LV_GROWTH[kind] || LV_GROWTH.hero, gain = {};
    for (const k of LV_STATS) gain[k] = Math.round(G[k] / 100 * (L - 1)) * LV_RISE[k];
    // (v0.56.0) and what the bonus wheel would usually have given them, in their main stat: without it the archer
    // joined with half the hero's STR and the healer with half the mage's MAG (the level check, docs/playtest/v0.56.0.md)
    const main = LV_MAIN[kind];
    if (main) gain[main] += lvBonusPts(main, Math.round(LV_WHEEL_AVG * (L - 1)));
    return { lv: L, xp: 0, gain };
  },
  own(kind) { const B = Bank; B.lv = B.lv || {}; return B.lv[kind] || (B.lv[kind] = this.rec(kind)); },
  level(kind) { return this.rec(kind).lv; },
  gains(kind) { return this.rec(kind).gain; },
  // can this fighter use this move yet? (and, if not, what it waits for: 'Level 5' or the story's words)
  knows(kind, id) {
    const R = (LEARN[kind] || {})[id];
    if (!R) return true;
    if (R.lv) return this.level(kind) >= R.lv;
    if (R.story) return !!(typeof Bank !== 'undefined' && Bank.story && Bank.story[R.story]);
    return true;
  },
  waits(kind, id) { const R = (LEARN[kind] || {})[id]; return !R ? '' : R.lv ? 'Level ' + R.lv : R.story === 'beatShell' && !metKind('shellbeast') ? 'Later' : R.says || ''          /* (v0.56.0: no boss named before it is met) */; },
  // what learning this level brings (move ids)
  learnedAt(kind, lv) { const T = LEARN[kind] || {}; return Object.keys(T).filter(id => T[id].lv === lv); },

  // The experience a won fight gives each of its fighters: { kind: xp }.
  xpOf(F, fightKind) {
    let xp = 0;
    F.units.filter(u => u.side === 'enemy').forEach((u, i) => { xp += fightKind === 'boss' && i === 0 ? LV_XP.boss : typeof ELITE_KIND !== 'undefined' && ELITE_KIND[u.kind] ? LV_XP.elite : LV_XP.normal; });
    const out = {}, par = lvPar(F.def && F.def.act, F.def && F.def.area), k = kind => lvXpK(this.level(kind), par);
    for (const u of F.units) if (u.side === 'hero') out[u.kind] = Math.round(xp * k(u.kind));
    for (const u of F.bench || []) if (!out[u.kind]) out[u.kind] = Math.round(xp * LV_BENCH * k(u.kind));
    return out;
  },
  // One level for a fighter, rolled (r: 0..1 dice). Applied to the record at once; the bonus comes later (bonus()).
  roll(kind, r) {
    const R = this.own(kind), G = LV_GROWTH[kind] || LV_GROWTH.hero, ups = {};
    for (const k of LV_STATS) if (r() * 100 < G[k]) ups[k] = LV_RISE[k];
    // never fewer than two: the likeliest of those that didn't rise go up
    const missed = LV_STATS.filter(k => !ups[k]).sort((a, b) => G[b] - G[a]);
    while (Object.keys(ups).length < 2 && missed.length) { const k = missed.shift(); ups[k] = LV_RISE[k]; }
    const from = R.lv;
    R.lv++;
    for (const k in ups) R.gain[k] = (R.gain[k] || 0) + ups[k];
    const n = Object.keys(ups).length;
    return { kind, from, to: R.lv, ups, n, tier: n >= 7 ? 3 : n >= 6 ? 2 : n >= 4 ? 1 : 0, learned: this.learnedAt(kind, R.lv), bonus: null };
  },
  bonus(E, k, n) { const R = this.own(E.kind); E.bonus = { k, n, add: lvBonusPts(k, n) }; R.gain[k] = (R.gain[k] || 0) + E.bonus.add; if (typeof Bank !== 'undefined' && Bank.save) Bank.save(); },
  // A won fight's experience given out. Returns the levels gained, in order (each one shown by the show).
  award(F, fightKind, r = Math.random) {
    const got = this.lastXp = this.xpOf(F, fightKind), out = [];          // (v0.59.0: lastXp, said on the reward screen)
    const order = F.units.filter(u => u.side === 'hero').map(u => u.kind).concat((F.bench || []).map(u => u.kind));
    for (const kind of order) {
      if (!got[kind] || !LV_GROWTH[kind]) continue;
      const R = this.own(kind);
      R.xp += got[kind];
      while (R.lv < LV_MAX && R.xp >= lvNeed(R.lv)) { R.xp -= lvNeed(R.lv); const E = this.roll(kind, r); E.bench = !F.units.some(u => u.side === 'hero' && u.kind === kind); out.push(E); }
      if (R.lv >= LV_MAX) R.xp = 0;
    }
    if (typeof Bank !== 'undefined' && Bank.save) Bank.save();
    return out;
  },
  // what the levels add to a fighter's health and stats ({ hp, st })
  addTo(kind, hp, st) { const G = this.gains(kind); for (const k in G) if (k === 'hp') hp += G[k]; else st[k] = (st[k] || 0) + G[k]; return hp; },
};

// ---------------------------------------------------------------- what they say
// Two lines a tier, in each one's own voice (plan 12, section 8). {n}: the level reached.
const LV_LINES = {
  hero: [
    ['{n}. Keep moving.', 'Slow. Still counts.'],
    ["Better. I'll take it.", '{n}. That one felt like something.'],
    ['...Okay. That was a good one.', "Don't tell anyone I smiled."],
    ['Every one of them. Write that down.', '{n}, and nothing wasted. Huh.'],
  ],
  mage: [
    ['Okay, so, small steps. Small steps are still steps.', "That's... fine. I'm writing \"fine\"."],
    ["Okay, so that's actually good! New heading.", 'Oh, I felt that one. Did you feel that one?'],
    ["Okay, so I'm amazing now? Is that allowed? It's going in the book.", 'Wait, all of that from one fight? Hold on, I need a new page.'],
    ['Okay, so, everything went up. Everything. I need a bigger book.', "That's a perfect page. I'm framing it. Can you frame a page?"],
  ],
  duelist: [
    ["Small one. They can't all be pretty.", "Eh. I've had worse mornings. Most of them, actually."],
    ['There it is. Took me long enough.', "Nice. I'll pretend I planned that."],
    ["Yeah, I'm good. I also bled for that one, so.", 'Look at that. Only took me four falls this week.'],
    ["Clean sweep. First one in about three years. I'll allow myself one bow.", "Every stat. Don't clap, I'll get worse."],
  ],
  archer: [
    ['Enough.', 'Not much. Not nothing.'],
    ["Good. Don't make it a thing.", "That'll save an arrow or two."],
    ['Hm. Better than I needed.', "I'll be unbearable now. Quietly."],
    ['All of it. Nobody say anything.', 'Seven of seven. I counted twice.'],
  ],
  healer: [
    ["Little steps! Now sit, you've earned soup.", "That's still growing. Drink some water."],
    ['Look at you! Sit down before it goes to your head.', 'Ooh, nice. Everyone eat something to celebrate.'],
    ["That was wonderful! Nobody move, I'm making a fuss.", 'So strong! Sit. I mean it. Sit and be proud.'],
    ["Perfect! Oh, I'm going to cry. Somebody sit with me.", 'Everything! I knew it. I always know it.'],
  ],
};
const LV_TIER = [
  { word: 'LEVEL UP', col: '#fff3d6', n: 2 },
  { word: 'GOOD!', col: '#ffd27a', n: 3 },
  { word: 'GREAT!', col: '#ffc062', n: 3 },
  { word: 'PERFECT!', col: '#ffffff', n: 3 },
];

// ---------------------------------------------------------------- the show
// Played on the fight's own screen after its VICTORY, one level at a time. Times are the wall clock (App.wall).
const LV_T = { rows: 0.55, row: 0.17, tier: 0.35 };
const LevelShow = {
  on: false, q: [], i: 0, t0: 0, phase: '', sel: 0, done: null,
  start(q, done) { this.on = true; this.q = q; this.i = 0; this.done = done; this.begin(); },
  get E() { return this.q[this.i]; },
  begin() {
    const E = this.E;
    this.t0 = App.wall; this.phase = 'show'; this.sel = Math.max(0, LV_STATS.indexOf(Object.keys(LV_GROWTH[E.kind]).sort((a, b) => LV_GROWTH[E.kind][b] - LV_GROWTH[E.kind][a])[0]));
    this.again = null; this.flash = null; this.line = LV_LINES[E.kind] ? LV_LINES[E.kind][E.tier][E.to % 2].replace('{n}', E.to) : '';
    this.ticked = 0; this.tiered = false;
    Sfx.play('lvOpen');
    if (typeof Coach !== 'undefined') Coach.start('lvRoll');          // (v0.59.0) the first level-up teaches each part
  },
  rowsEnd() { return LV_T.rows + LV_STATS.length * LV_T.row; },
  tierAt() { return this.rowsEnd() + LV_T.tier; },
  // the slot under the marker now (the wheel turns at a steady speed from when it starts)
  slot() { const d = LV_SLOT * [0.9, 1, 1.25, 1.5][['strict', 'normal', 'generous', 'assist'].indexOf(Settings.windows)] || LV_SLOT; return { d, i: Math.floor((App.wall - this.wheelT) / d) }; },
  key(code) {
    const up = code === 'ArrowUp' || code === 'KeyW', dn = code === 'ArrowDown' || code === 'KeyS', go = ACT_KEYS.has(code);
    const q = App.wall - this.t0;
    if (this.phase === 'show') { if (go) { if (q < this.tierAt() + 0.6) { this.t0 = App.wall - this.tierAt() - 0.6; } else this.toPick(); } return; }
    if (this.phase === 'pick') {
      if (up || dn) { this.sel = (this.sel + (dn ? 1 : LV_STATS.length - 1)) % LV_STATS.length; Sfx.play('ui'); }
      else if (go) { this.phase = 'wheel'; this.wheelT = App.wall; this.wheel = lvWheel(this.E.kind, LV_STATS[this.sel]); Sfx.play('ui'); }
      return;
    }
    if (this.phase === 'wheel' && go) {
      // the press stops it: the slot under the marker, or (easier timing windows) the bright one just gone by
      const W = this.wheel || LV_WHEEL, top = Math.max(...W), S = this.slot(), at = S.i % W.length, prev = (S.i - 1 + W.length) % W.length;
      let n = W[at];
      const late = (App.wall - this.wheelT) - S.i * S.d;
      if (W[prev] === top && late < S.d * (Settings.windows === 'assist' ? 0.7 : Settings.windows === 'generous' ? 0.4 : 0)) n = top;
      this.stopI = S.i; Levels.bonus(this.E, LV_STATS[this.sel], n);
      this.phase = 'land'; this.landT = App.wall;
      if (this.E.learned.length && typeof Coach !== 'undefined') Coach.start('lvSkill');
      Sfx.play(n === top ? 'lvBright' : 'lvStop');
      return;
    }
    if (this.phase === 'land' && go && App.wall - this.landT > 0.35) this.next();
  },
  // (v0.56.0) the mouse: while picking, the cursor lights a stat and a click on it spins for it; any other click is Space
  statAt(x, y) { const X = 318, Y = 54, x0 = X + 30 - 8, i = Math.floor((y - (Y + 76 - 8)) / 15); return x >= x0 && x < x0 + 300 - 46 && i >= 0 && i < LV_STATS.length ? i : -1; },
  hover(x, y) { if (this.phase !== 'pick') return; const i = this.statAt(x, y); if (i >= 0 && i !== this.sel) { this.sel = i; Sfx.play('ui'); } },
  click(x, y, button) {
    if (button !== 0) return;
    if (this.phase === 'pick') { const i = this.statAt(x, y); if (i < 0) return; this.sel = i; }
    this.key('Space');
  },
  toPick() { this.phase = 'pick'; Sfx.play('ui'); if (typeof Coach !== 'undefined') Coach.start('lvBonus'); },
  next() {
    if (this.i < this.q.length - 1) { this.i++; this.begin(); return; }
    this.on = false; const d = this.done; this.done = null; if (d) d(this.q);
  },
  update() {
    if (!this.on) return;
    const held = typeof Coach !== 'undefined' && Coach.on; if (held && this.lastW) this.t0 += App.wall - this.lastW; this.lastW = App.wall; if (held) return;          // (v0.59.0) a lesson up: the show waits
    const E = this.E, q = App.wall - this.t0;
    if (this.phase !== 'show') return;
    // a chime as each stat that rose comes up, higher each time
    const shown = Math.floor((q - LV_T.rows) / LV_T.row) + 1;
    while (this.ticked < Math.min(shown, LV_STATS.length)) { const k = LV_STATS[this.ticked]; if (E.ups[k]) Sfx.play('lvTick', 0, Object.keys(E.ups).indexOf(k)); this.ticked++; }
    if (!this.tiered && q >= this.tierAt()) {
      this.tiered = true;
      Sfx.play(['lvPlain', 'lvGood', 'lvGreat', 'lvPerfect'][E.tier]);
      if (E.tier >= 2 && !E.bench) this.again = App.wall;
      if (E.tier >= 1) this.flash = { t0: App.wall, a: [0, 0.25, 0.45, 1][E.tier] };
      if (E.tier >= 1 && View.F) View.shake = { t0: View.F.t, amp: E.tier >= 3 ? 4 : E.tier * 1.2, len: 0.3 };
    }
    if (q > this.tierAt() + 1.6) this.toPick();
  },
  // the fighter on the stage (null for the bench)
  vis() { const F = View.F, E = this.E; if (!F || !E || E.bench) return null; const u = F.units.find(q => q.side === 'hero' && q.kind === E.kind); return u ? View.of(u) : null; },
  // the camera's hold on them (View.camera): in, and over to put them left of the middle
  cam(c) {
    if (!this.on) return null;
    const v = this.vis(); if (!v) return null;
    const k = smooth(clamp((App.wall - (this.i === 0 ? this.t0 : this.t0 - 0.5)) / 0.5, 0, 1)), z = 2.0;
    return { z: lerp(c.z, z, k), x: lerp(c.x, v.x + 62, k), y: lerp(c.y, v.y - 30, k) };
  },
  // their victory again, for a great or perfect level (View's victory poses ask): seconds into it, or null
  againOf(u) { return this.on && this.again !== null && this.E && u.kind === this.E.kind ? App.wall - this.again : null; },
  glow(out) {
    if (!this.on || !this.E || this.E.tier < 2) return;
    const v = this.vis(); if (!v || !this.tiered) return;
    const k = clamp((App.wall - this.t0 - this.tierAt()) / 0.4, 0, 1);
    out.push({ x: v.x, y: v.y - 22, r: this.E.tier >= 3 ? 70 : 48, col: this.E.tier >= 3 ? [255, 250, 230] : [255, 200, 110], a: (this.E.tier >= 3 ? 0.4 : 0.28) * k * (0.85 + 0.15 * Math.sin(App.wall * 4)) });
  },

  draw() {
    if (!this.on) return;
    const g = UI.g, E = this.E, q = App.wall - this.t0, K = KITS[E.kind], open = smooth(clamp(q / 0.35, 0, 1));
    const v = this.vis(), at = v ? View.toUI(v.x, v.y - 24) : { x: 150, y: 210 };
    // the stage dims round them
    g.save();
    const grd = g.createRadialGradient(at.x, at.y, 30, at.x, at.y, 260);
    grd.addColorStop(0, 'rgba(5,4,10,0)'); grd.addColorStop(1, 'rgba(5,4,10,' + (0.72 * open).toFixed(3) + ')');
    g.fillStyle = grd; g.fillRect(0, 0, AW, AH);
    g.restore();
    // a bench member, who isn't on the stage: drawn big on the left, doing their victory
    if (!v) {
      g.save(); g.globalAlpha = open * 0.8; uiBox(0, 0, AW, AH, '#05040a'); g.restore();
      const S = this.benchS = this.benchS && this.benchS.kind === E.kind ? this.benchS : { kind: E.kind }, st = vicSprite(S, E.kind, q);
      g.save(); g.scale(3, 3); sprDraw(g, st, 46, 92, { alpha: open }); g.restore();
      uiText('FROM THE BENCH', 138, 300, { color: HY.dim, align: 'center', track: 2 });
    }
    // the white flash of a perfect level, a softer gold one for good and great
    if (this.flash) { const f = clamp(1 - (App.wall - this.flash.t0) / (E.tier >= 3 ? 0.7 : 0.35), 0, 1); if (f > 0) { g.save(); g.globalAlpha = f * this.flash.a; uiBox(0, 0, AW, AH, E.tier >= 3 ? '#ffffff' : '#ffd890'); g.restore(); } }
    // the slab: who, the level, each stat
    const X = 318 + Math.round((1 - open) * 60), Y = 54, W = 300, x = X + 30;
    uiCut(X, Y, W, 262, { cut: 'left', lean: 16, fade: 4, embers: 3 });
    uiText(K.name.toUpperCase(), x, Y + 22, { color: HY.hot[2], track: 2 });
    uiText('LEVEL', x, Y + 46, { color: HY.dim, track: 1 });
    lvNum(String(E.from), E.kind, 2, x + 44, Y + 50, { tone: 'dim' });
    uiText('>', x + 76, Y + 46, { color: HY.dim });
    const pop = clamp((q - 0.25) / 0.2, 0, 1);
    if (pop > 0) lvNum(String(E.to), E.kind, 3, x + 92, Y + 52 - Math.round((1 - pop) * 6), { flash: pop < 1 });
    const base = fighterWith(E.kind, []);
    LV_STATS.forEach((k, i) => {
      const ry = Y + 76 + i * 15, show = q >= LV_T.rows + i * LV_T.row || this.phase !== 'show', up = E.ups[k] || 0, b = E.bonus && E.bonus.k === k ? E.bonus.add : 0;
      if (!show) return;
      const pick = (this.phase === 'pick' || this.phase === 'wheel') && this.sel === i;
      if (pick) { uiBox(x - 8, ry - 8, W - 46, 13, '#3a2418'); uiBox(x - 8, ry - 8, 2, 13, HY.hot[1]); }
      const now = k === 'hp' ? base.hp : base.st[k], was = now - up - b;
      uiText(STAT_NAME[k], x, ry, { color: up || b ? HY.cream : HY.faint });
      uiText(String(was) + (k === 'crit' ? '%' : ''), x + 96, ry, { color: HY.dim, align: 'right' });
      if (up || b) {
        const since = q - (LV_T.rows + i * LV_T.row), s = this.phase === 'show' ? clamp(since / 0.12, 0, 1) : 1;
        uiText('+' + (up + b), x + 124 - Math.round((1 - s) * 8), ry, { color: b && !up ? '#ffe08c' : HY.gold, edge: 'line' });
        uiText(String(now) + (k === 'crit' ? '%' : ''), x + 216, ry, { color: '#ffffff', align: 'right', edge: 'line' });
        if (b) uiText('BONUS', x + 230, ry, { color: E.bonus.n === Math.max(...(this.wheel || LV_WHEEL)) ? '#ffe08c' : HY.dim });
      } else uiText(String(now) + (k === 'crit' ? '%' : ''), x + 216, ry, { color: HY.faint, align: 'right' });
      // (v0.59.0) while picking: the most each stat's bonus can give (a stat behind for this level spins the big wheel)
      if (this.phase === 'pick' && !b) { const W = lvWheel(E.kind, k), top = lvBonusPts(k, Math.max(...W)); uiText('up to +' + top, x + 230, ry, { color: W === LV_WHEEL ? (pick ? '#ffe08c' : HY.gold) : HY.faint }); }
    });
    // the word, and what they say
    const tq = q - this.tierAt(), T = LV_TIER[E.tier];
    if (this.phase !== 'show' || tq > 0) {
      const s = this.phase === 'show' ? clamp(tq / 0.12, 0, 1) : 1, big = E.tier >= 2 && s < 1 ? 1 + (1 - s) * 0.6 : 1;
      const wy = Y + 210, hot = this.phase === 'show' && tq < 0.08;
      g.save(); g.translate(X + W / 2 + 6, wy); g.scale(big, big);
      uiText(T.word, 0, 0, { font: 'M', n: T.n, color: hot ? '#ffffff' : T.col, edge: 'line', align: 'center', track: 2, cut: E.tier >= 1 });
      g.restore();
      if (E.tier >= 3 && Math.floor(App.wall * 8) % 2 && this.phase === 'show') uiText(T.word, X + W / 2 + 6, wy, { font: 'M', n: T.n, color: '#ffe08c', edge: 'line', align: 'center', track: 2 });
      if (this.line) { const n = this.phase === 'show' ? Math.floor(clamp((tq - 0.15) * 40, 0, this.line.length)) : this.line.length; uiWrap('"' + this.line.slice(0, n) + (n < this.line.length ? '' : '"'), x - 4, wy + 18, W - 46, { color: HY.body }); }
    }
    // the bonus: pick a stat, then the wheel
    if (this.phase === 'pick') uiKeys([['UP/DOWN', 'pick a stat'], ['SPACE', 'spin for a bonus']], X + W / 2 + 6, Y + 278);
    if (this.phase === 'wheel' || this.phase === 'land') this.drawWheel(X + W / 2 + 6, Y + 276);
    if (this.phase === 'land') {
      const lq = App.wall - this.landT;
      E.learned.forEach((id, j) => { if (lq > 0.25 + j * 0.2) { uiSlab(X - 6, Y - 26 - j * 18, W, 16, { lean: 8 }); uiText('NEW SKILL: ' + MOVES[id].name.toUpperCase(), X + W / 2, Y - 15 - j * 18, { color: '#ffe08c', align: 'center', track: 1, edge: 'line' }); } });
      if (lq > 0.35) uiKeys([['SPACE', this.i < this.q.length - 1 ? 'next' : 'go on']], X + W / 2 + 6, Y + 302);
    }
    if (this.phase === 'show') uiKeys([['SPACE', 'skip']], X + W / 2 + 6, Y + 278);
  },
  // the strip of numbers going by under the marker (each "+n" in the picked stat's own amount)
  drawWheel(cx, y) {
    const k = LV_STATS[this.sel], W = this.wheel || lvWheel(this.E.kind, k), top = Math.max(...W), S = this.slot(), L = W.length, stopped = this.phase === 'land';
    const pos = stopped ? this.stopI : (App.wall - this.wheelT) / S.d, base = Math.floor(pos), frac = stopped ? 0 : pos - base;
    uiSlab(cx - 116, y - 13, 232, 20, { lean: 8 });
    for (let j = -3; j <= 3; j++) {
      const i = base + j, n = W[((i % L) + L) % L], px = Math.round(cx + (j - frac) * 30), bright = n === top, mid = j === 0;
      if (px < cx - 106 || px > cx + 106) continue;
      const lit = stopped && mid ? (Math.floor(App.wall * 10) % 2 ? '#ffffff' : '#ffe08c') : bright ? '#ffc062' : HY.dim;
      if (bright) uiBox(px - 13, y - 9, 26, 13, stopped && mid ? '#7a4a14' : '#3a2410');
      uiText('+' + lvBonusPts(k, n), px, y, { color: lit, align: 'center', edge: bright ? 'line' : undefined });
    }
    uiBox(cx - 1, y - 15, 3, 2, '#ffffff'); uiBox(cx, y - 13, 1, 2, '#ffffff'); uiBox(cx - 1, y + 5, 3, 2, '#ffffff');
    if (!stopped) uiText(STAT_NAME[k] + ': press as the bright number passes', cx, y + 20, { color: HY.dim, align: 'center' });
  },
};
// a number in a fighter's own lettering (js/nums.js), its foot at y
function lvNum(text, kind, n, x, y, o = {}) {
  const T = numArt(text, NUM_STYLE[kind] ? kind : 'plain', n, o);
  UI.g.drawImage(T.c, Math.round(x - T.pad), Math.round(y - T.base));
}

// After the show, in a run: what the levels added to health is added to their health on the road too.
function lvRunHp(q) {
  const s = Run.s; if (!s || s.result) return;
  for (const E of q || []) {
    const n = (E.ups.hp || 0) + (E.bonus && E.bonus.k === 'hp' ? E.bonus.add : 0); if (!n) continue;
    if (E.kind === 'hero') { s.hpMax += n; s.hp = Math.min(s.hpMax, s.hp + n); }
    else { const P = (s.party || []).find(p => p.kind === E.kind); if (P) { P.hpMax += n; P.hp = Math.min(P.hpMax, P.hp + n); } }
  }
}
