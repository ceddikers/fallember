'use strict';
// Levels (v0.41.0, docs/plan/done/13 section 2). The user, 2026-12-06: "I want moves to be earned, maybe after leveling up?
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
const LV_RISE = { hp: 30, str: 3, mag: 3, def: 2, res: 2, spd: 1, crit: 1 };          // (v0.61.0: with LV_GROWTH, the points a level on average)
const LV_UNIT = { hp: 10 };          // (v0.61.0) a step of a rise: HP in tens, the rest one point
// (v0.61.0) a stat's growth in steps a level, on average (hero STR: 60% x 3 = 1.8 steps)
const lvGrowPts = (kind, k) => (LV_GROWTH[kind] || LV_GROWTH.hero)[k] / 100 * LV_RISE[k] / (LV_UNIT[k] || 1);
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
// (2026-12-13) an area 2 enemy gives twice as much: a level costs twice as much there, and whole runs of it came to the
// dragon at level 10, where the fight is built for 13 (tools/autorun.html?area=2)
const LV_XP_AREA = { 1: 1, 2: 2 };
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
// (v0.86.1) The user: the wheel is "a little predictable and easy to get what you want". It always held the same order,
// started at the same slot and turned at one speed, so the +4 came round at the same moment every time. Now each spin
// shuffles the order, starts at a random slot, and speeds up: it starts at 1.3x the slot time and reaches 0.7x after
// LV_SPIN.ramp seconds, so waiting for a slow, sure look costs you.
const LV_SPIN = { slow: 1.3, fast: 0.7, ramp: 2.4 };
// a shuffled copy of a wheel, new for every spin
function lvShuffle(W) {
  const A = W.slice();
  for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; }
  return A;
}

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
    // joined with half the hero's STR and the healer with half the mage's MAG (the level check, docs/changelog.md#v0.56.0)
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
    const E = F.units.filter(u => u.side === 'enemy'), isE = u => typeof ELITE_KIND !== 'undefined' && ELITE_KIND[u.kind], standIn = fightKind === 'elite' && !E.some(isE);          // (v0.77.0) an elite stop of plain kinds: its first is the elite
    E.forEach((u, i) => { xp += fightKind === 'boss' && i === 0 ? LV_XP.boss : isE(u) || (standIn && i === 0) ? LV_XP.elite : LV_XP.normal; });
    xp *= LV_XP_AREA[(F.def && F.def.area) || 1] || 1;
    const out = {}, par = lvPar(F.def && F.def.act, F.def && F.def.area), k = kind => lvXpK(this.level(kind), par);
    for (const u of F.units) if (u.side === 'hero') out[u.kind] = Math.round(xp * k(u.kind));
    for (const u of F.bench || []) if (!out[u.kind]) out[u.kind] = Math.round(xp * LV_BENCH * k(u.kind));
    return out;
  },
  // One level for a fighter, rolled (r: 0..1 dice). Applied to the record at once; the bonus comes later (bonus()).
  // (v0.61.0) The user: "each stat has a chance to be rolled, with the stats that the character needs have a higher
  // chance, and then the amount is rolled (can you double check how fire emblem does it)". Fire Emblem rolls each stat
  // on its own against its growth; past 100% a growth gives a sure point and a chance at a second (+3 at most). Here:
  // each stat's growth, as points a level (lvGrowPts), is split into a chance to rise and an amount, +1 to +3 (HP in
  // tens): the bigger the growth, the likelier the rise and the bigger the amount, and the average is what it was. A
  // stat behind what this fighter usually has at this level grows a third more; one ahead, a fifth less.
  roll(kind, r) {
    const R = this.own(kind), G = LV_GROWTH[kind] || LV_GROWTH.hero, ups = {};
    for (const k of LV_STATS) {
      const u = LV_UNIT[k] || 1, have = R.gain[k] || 0, avg = lvAvgGain(kind, k, R.lv);
      const g = lvGrowPts(kind, k) * (R.lv > 1 ? (have < avg ? 1.35 : have > avg ? 0.8 : 1) : 1);
      const p = Math.min(0.9, g), q = (Math.min(3, Math.max(1, g / p)) - 1) / 2;
      if (r() < p) { const n = 1 + (r() < q ? 1 : 0) + (r() < q ? 1 : 0); ups[k] = n * u; }
    }
    // never fewer than two: the likeliest of those that didn't rise go up by one step
    const missed = LV_STATS.filter(k => !ups[k]).sort((a, b) => G[b] - G[a]);
    while (Object.keys(ups).length < 2 && missed.length) { const k = missed.shift(); ups[k] = LV_UNIT[k] || 1; }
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
    ['Level {n}. Keep moving.', 'Slow. Still counts.'],
    ["Better. I'll take it.", 'Level {n}. That one felt like something.'],
    ['...Okay. That was a good one.', "Don't tell anyone I smiled."],
    ['Every one of them. Write that down.', 'Level {n}, and nothing wasted. Huh.'],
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
// (v0.61.0) the user: "it shows the screen, THEN it shows the next level appear, and then ... it goes down the stat list ...
// and the stats that get the level up appear and get their + stats ... and THEN the wheel"
// (v0.61.0, second ask) "it zooms in on a character and as they play their level up animation, a 'level up!' appears above
// their head, then the right window appears stylishly, showing Level 6 -> and then the seven like appears in a fancy way".
// intro: the close-up (their XP bar fills over their head, LEVEL UP! bursts out of it in a column of light); every
// time after it is counted from the slab's arrival (s0)
const LV_T = { intro: 1.7, again: 1.25, bench: 1.0, xp: [0.2, 0.75], burst: 0.8, level: 0.6, ladder: 1.1, rise: 0.38, skip: 0.14, tier: 0.3 };
// (v0.61.1) the user: "give a bit more oomph to the level up animation and the new level number falling down". The new
// number falls (LV_FALL seconds, speeding up like a dropped thing), slams down squashed, bounces, throws sparks and knocks
// the slab; LEVEL UP! strikes out of a burst of rays, a ring and sparks, overshoots, settles, and a shine runs across it.
const LV_FALL = 0.2;
// sparks thrown out from (x, y): n of them, flying out and falling, gone after life seconds (the same every time: no randomness)
function lvSparks(x, y, q, n, life, cols, reach = 1) {
  if (q < 0 || q > life) return;
  const k = q / life;
  for (let i = 0; i < n; i++) {
    const a = TAU * i / n + 0.61 * i, v = (90 + ((i * 37) % 70)) * reach, up = i % 3 === 0 ? 40 : 0;
    const px = x + Math.cos(a) * v * q, py = y + (Math.sin(a) * v - up) * q + 160 * q * q, sz = k < 0.3 ? 3 : k < 0.7 ? 2 : 1;
    UI.g.save(); UI.g.globalAlpha *= 1 - k * k; uiBox(Math.round(px), Math.round(py), sz, sz, cols[i % cols.length]); UI.g.restore();
  }
}
// rays out from (x, y): thin wedges of light, turning slowly, reaching r
function lvRays(g, x, y, n, r, a, col, turn = 0) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const an = TAU * i / n + turn, w = i % 2 ? 0.05 : 0.09, rr = r * (i % 2 ? 0.7 : 1);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an - w) * rr, y + Math.sin(an - w) * rr); g.lineTo(x + Math.cos(an + w) * rr, y + Math.sin(an + w) * rr); g.closePath(); g.fill();
  }
  g.restore();
}
const LV_FACE = { hero: 'determined', mage: 'happy', duelist: 'smirk', archer: 'grin', healer: 'smile' };
const LevelShow = {
  on: false, q: [], i: 0, t0: 0, phase: '', sel: 0, done: null,
  start(q, done) { this.on = true; this.q = q; this.i = 0; this.done = done; this.begin(); },
  get E() { return this.q[this.i]; },
  begin() {
    const E = this.E;
    this.camFrom = typeof View !== 'undefined' && View.camNow ? Object.assign({}, View.camNow) : null;          // (v0.61.0: pan from wherever the camera is)
    this.t0 = App.wall; this.phase = 'show'; this.sel = Math.max(0, LV_STATS.indexOf(Object.keys(LV_GROWTH[E.kind]).sort((a, b) => LV_GROWTH[E.kind][b] - LV_GROWTH[E.kind][a])[0]));
    this.again = null; this.flash = null; this.line = LV_LINES[E.kind] ? LV_LINES[E.kind][E.tier][E.to % 2].replace('{n}', E.to) : '';
    this.ticked = 0; this.tiered = false; this.popped = false; this.burst = false; this.slabbed = false;
    // the close-up first (shorter for a second level of the same fighter, and for the bench); their victory as it starts
    const prev = this.i > 0 && this.q[this.i - 1].kind === E.kind;
    this.s0 = E.bench ? LV_T.bench : prev ? LV_T.again : LV_T.intro;
    if (!E.bench && !prev) this.again = App.wall;
    // the ladder: when the marker reaches each stat, and how long it stays
    let t = this.s0 + LV_T.ladder; this.rungs = LV_STATS.map(k => { const d = E.ups[k] ? LV_T.rise : LV_T.skip, R = { t, d }; t += d; return R; }); this.ladEnd = t;
  },
  rowsEnd() { return this.ladEnd; },
  tierAt() { return this.ladEnd + LV_T.tier; },
  // the slot under the marker now (the wheel turns at a steady speed from when it starts)
  // (v0.86.1) the wheel speeds up as it turns: pos counts slots passed (from a random start), d is the slot time now
  slot() {
    const d0 = LV_SLOT * ([0.9, 1, 1.25, 1.5][['strict', 'normal', 'generous', 'assist'].indexOf(Settings.windows)] || 1);
    const v0 = 1 / (d0 * LV_SPIN.slow), v1 = 1 / (d0 * LV_SPIN.fast), T = LV_SPIN.ramp, t = Math.max(0, App.wall - this.wheelT);
    const pos = (this.wheelOff || 0) + (t < T ? v0 * t + (v1 - v0) * t * t / (2 * T) : v0 * T + (v1 - v0) * T / 2 + v1 * (t - T));
    const v = t < T ? v0 + (v1 - v0) * t / T : v1;
    return { d: 1 / v, i: Math.floor(pos), pos };
  },
  key(code) {
    const up = code === 'ArrowUp' || code === 'KeyW', dn = code === 'ArrowDown' || code === 'KeyS', go = ACT_KEYS.has(code);
    const q = App.wall - this.t0;
    if (this.phase === 'show') { if (go) { if (q < this.tierAt() + 0.6) { this.t0 = App.wall - this.tierAt() - 0.6; } else this.toPick(); } return; }
    if (this.phase === 'pick') {
      if (up || dn) { this.sel = (this.sel + (dn ? 1 : LV_STATS.length - 1)) % LV_STATS.length; Sfx.play('ui'); }
      else if (go) { this.phase = 'wheel'; this.wheelT = App.wall; this.wheel = lvShuffle(lvWheel(this.E.kind, LV_STATS[this.sel])); this.wheelOff = Math.floor(Math.random() * this.wheel.length); Sfx.play('ui'); }
      return;
    }
    if (this.phase === 'wheel' && go) {
      // the press stops it: the slot under the marker, or (easier timing windows) the bright one just gone by
      const W = this.wheel || LV_WHEEL, top = Math.max(...W), S = this.slot(), at = S.i % W.length, prev = (S.i - 1 + W.length) % W.length;
      let n = W[at];
      const late = (S.pos - S.i) * S.d;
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
  statAt(x, y) { const G = this.geo(), i = Math.floor((y - (G.row(0) - 8)) / 16); return x >= G.x0 - 8 && x < G.x0 + G.W - 54 && i >= 0 && i < LV_STATS.length ? i : -1; },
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
    if (!this.burst && q >= (this.s0 === LV_T.intro ? LV_T.burst : 0.05)) { this.burst = true; Sfx.play('lvBright'); if (View.F) View.shake = { t0: View.F.t, amp: 3, len: 0.3 }; }          // (v0.61.1: a jolt as it strikes)
    if (!this.slabbed && q >= this.s0) { this.slabbed = true; Sfx.play('lvOpen'); }
    // (v0.61.0) the level lessons wait until the whole level has been seen
    if (q >= this.tierAt() + 0.7 && typeof Coach !== 'undefined') Coach.start('lvRoll');
    if (!this.popped && q >= this.s0 + LV_T.level + LV_FALL) { this.popped = true; Sfx.play('lvStop'); if (View.F) View.shake = { t0: View.F.t, amp: 2.5, len: 0.22, down: true }; }          // (v0.61.1: as the number lands)
    // a chime as the marker reaches each stat that rose, higher each time (a skipped one is quiet)
    while (this.ticked < LV_STATS.length && q >= this.rungs[this.ticked].t) { const k = LV_STATS[this.ticked]; if (E.ups[k]) Sfx.play('lvTick', 0, Object.keys(E.ups).indexOf(k) + 1); this.ticked++; }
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
    // (v0.61.0) a real close-up: in on them, centred, while LEVEL UP! plays; as the slab comes in they move left of the
    // middle to make room. From one fighter to the next (top of the party panel to the bottom) the camera pans across.
    const q = App.wall - this.t0, from = this.camFrom || c, k = smooth(clamp(q / 0.6, 0, 1)), sk = smooth(clamp((q - this.s0 + 0.1) / 0.45, 0, 1));
    const z = lerp(2.7, 2.15, sk), tx = v.x + lerp(0, 165 / z, sk);          // (after a win the camera stands wide, z 1)
    return { z: lerp(from.z, z, k), x: lerp(from.x, tx, k), y: lerp(from.y, v.y - 30, k) };
  },
  // their victory again, for a great or perfect level (View's victory poses ask): seconds into it, or null
  againOf(u) { return this.on && this.again !== null && this.E && u.kind === this.E.kind ? App.wall - this.again : null; },
  glow(out) {
    if (!this.on || !this.E || this.E.tier < 2) return;
    const v = this.vis(); if (!v || !this.tiered) return;
    const k = clamp((App.wall - this.t0 - this.tierAt()) / 0.4, 0, 1);
    out.push({ x: v.x, y: v.y - 22, r: this.E.tier >= 3 ? 70 : 48, col: this.E.tier >= 3 ? [255, 250, 230] : [255, 200, 110], a: (this.E.tier >= 3 ? 0.4 : 0.28) * k * (0.85 + 0.15 * Math.sin(App.wall * 4)) });
  },

  // (v0.61.0) the slab's parts, for drawing and for the lessons' spotlight: [x, y, w, h]
  geo() { const X = 300, Y = 18, W = 332, x0 = X + 26; return { X, Y, W, H: 324, x0, row: i => Y + 104 + i * 16 }; },
  rect(part) {
    const { X, Y, W, x0 } = this.geo();
    return { head: [X + 10, Y + 6, 230, 74], level: [X + 86, Y + 30, 140, 32], xp: [X + 86, Y + 58, 236, 20], stats: [X + 10, Y + 80, W - 20, 128],
      gain: [x0 - 6, Y + 80, 100, 128], bonus: [x0 + 202, Y + 80, 92, 128], tier: [X + 10, Y + 214, W - 20, 58],
      wheel: [X + 10, Y + 272, W - 20, 50], skill: [X - 8, Y - 16, W + 4, 18] }[part] || null;
  },
  draw() {
    if (!this.on) return;
    const g = UI.g, E = this.E, q = App.wall - this.t0, K = KITS[E.kind], show = this.phase === 'show', qs = show ? q - this.s0 : 9, open = easeOut(clamp(qs / 0.3, 0, 1));
    const v = this.vis(), at = v ? View.toUI(v.x, v.y - 24) : { x: 150, y: 210 };
    // the stage dims round them
    g.save();
    const grd = g.createRadialGradient(at.x, at.y, 30, at.x, at.y, 260);
    grd.addColorStop(0, 'rgba(5,4,10,0)'); grd.addColorStop(1, 'rgba(5,4,10,' + (0.72 * clamp(q / 0.5, 0, 1)).toFixed(3) + ')');
    g.fillStyle = grd; g.fillRect(0, 0, AW, AH);
    g.restore();
    // a bench member, who isn't on the stage: drawn big on the left, doing their victory
    if (!v) {
      const bk = clamp(q / 0.3, 0, 1);
      g.save(); g.globalAlpha = bk * 0.8; uiBox(0, 0, AW, AH, '#05040a'); g.restore();
      const S = this.benchS = this.benchS && this.benchS.kind === E.kind ? this.benchS : { kind: E.kind }, st = vicSprite(S, E.kind, q);
      g.save(); g.scale(3, 3); sprDraw(g, st, 46, 92, { alpha: bk }); g.restore();
      uiText('FROM THE BENCH', 138, 300, { color: HY.dim, align: 'center', track: 2 });
    }
    // the white flash of a perfect level, a softer gold one for good and great
    if (this.flash) { const f = clamp(1 - (App.wall - this.flash.t0) / (E.tier >= 3 ? 0.7 : 0.35), 0, 1); if (f > 0) { g.save(); g.globalAlpha = f * this.flash.a; uiBox(0, 0, AW, AH, E.tier >= 3 ? '#ffffff' : '#ffd890'); g.restore(); } }
    this.drawIntro(g, E, q, v);
    if (show && qs < 0) return;
    // (v0.61.0) the slab, in parts: who and their level, their experience; the stats; the word; the bonus. It slashes in
    // from the right: fast, its left edge white-hot for a moment, the sword trail running under it.
    const G0 = this.geo(), X = G0.X + Math.round((1 - open) * 150), Y = G0.Y, W = G0.W, x0 = G0.x0 + (X - G0.X);
    g.save(); g.globalAlpha *= clamp(qs / 0.12, 0, 1); r2Panel(g, X, Y, W, G0.H, { lean: 16, col: 'rgba(18,13,14,0.96)' }); g.restore();          // (plan 40: the kit's coal slab)
    if (show && qs < 0.45) { const hk = 1 - clamp(qs / 0.45, 0, 1); g.save(); g.globalAlpha *= hk; uiBox(X - 1, Y, 2, G0.H, '#fff6dc'); g.restore(); uiTrail(X - 8, Y + G0.H + 3, Math.round(W * 0.8), clamp(qs / 0.3, 0, 1)); }
    // who: their face, their name, the level (the new number pops in a beat after the slab is up)
    if (typeof TalkFaces !== 'undefined' && TalkFaces.has(E.kind)) uiPortrait(E.kind, LV_FACE[E.kind] || 'neutral', X + 16, Y + 8, 64);
    { const nw = uiTextW(K.name.toUpperCase(), { track: 2 }) + 30; blade(g, X + 82, Y + 9, nw, 15, 5, 5, steel); uiText(K.name.toUpperCase(), X + 94, Y + 20, { color: CREAM, track: 2 }); }
    uiText('LEVEL', X + 92, Y + 44, { color: HY.dim, track: 1 });
    // (v0.61.1) the new number drops from high up, speeding as it falls, slams down squashed, bounces once and settles;
    // the old one is knocked back and dims; sparks, two rings and rays go off where it lands
    const pq = show ? qs - LV_T.level : 9, lq = pq - LV_FALL, landed = lq >= 0;
    const knock = landed && lq < 0.25 ? Math.round(Math.sin(lq / 0.25 * Math.PI) * 4) : 0;
    lvNum(String(E.from), E.kind, 2, X + 136 - knock, Y + 50, { tone: landed ? 'dim' : undefined });
    uiText('>', X + 168, Y + 46, { color: pq > -0.25 ? HY.cream : HY.dim });
    if (pq > 0) {
      const nx = X + 196, base = Y + 54, fk = clamp(pq / LV_FALL, 0, 1);
      // squash on landing, then a little hop
      const sq = landed ? Math.max(0, 1 - lq / 0.12) : 0, hop = landed && lq > 0.08 && lq < 0.3 ? Math.round(Math.sin((lq - 0.08) / 0.22 * Math.PI) * 5) : 0;
      const ny = landed ? base - hop : base - Math.round((1 - fk * fk) * 80), sx = landed ? 1 + 0.4 * sq : 1.35 - 0.35 * fk, sy = landed ? 1 - 0.32 * sq : 1.35 - 0.35 * fk + 0.25 * (1 - fk);
      if (landed && lq < 0.6) lvRays(g, nx, base - 14, 10, 16 + easeOut(clamp(lq / 0.25, 0, 1)) * 34, (1 - lq / 0.6) * 0.5, '#ffe8a8', lq * 0.8);
      // while it falls, a fading trail of itself above
      if (!landed) for (let j = 2; j >= 1; j--) { g.save(); g.globalAlpha *= 0.22 / j; g.translate(nx, ny - j * 10 * (0.4 + fk)); g.scale(sx, sy); lvNum(String(E.to), E.kind, 3, -12, 0, {}); g.restore(); }
      g.save(); g.translate(nx, ny); g.scale(sx, sy); lvNum(String(E.to), E.kind, 3, -12, 0, { flash: landed && lq < 0.12 }); g.restore();
      if (landed && lq < 0.5) { const rk = lq / 0.5; g.save(); g.globalAlpha *= 1 - rk; uiRing(nx, base - 12, Math.round(8 + easeOut(rk) * 34), '#fff4c8'); if (rk > 0.15) uiRing(nx, base - 12, Math.round(6 + easeOut(rk - 0.15) * 22), '#ffc062'); g.restore(); }
      if (landed) lvSparks(nx, base - 10, lq, 16, 0.6, ['#fff4c8', '#ffe08c', '#ffc062'], 0.8);
    }
    // experience toward the next level
    const R = Levels.rec(E.kind), need = lvNeed(R.lv), xk = R.lv >= LV_MAX ? 1 : clamp(R.xp / need, 0, 1);
    uiText('XP', X + 92, Y + 70, { color: HY.dim, track: 1 });
    uiBox(X + 108, Y + 65, 96, 5, '#1a1016'); uiBox(X + 108, Y + 65, Math.round(96 * xk), 5, '#ffc062'); uiBox(X + 108, Y + 65, Math.round(96 * xk), 1, '#fff0c8');
    uiText(R.lv >= LV_MAX ? 'Highest level' : R.xp + ' / ' + need + ' to level ' + (R.lv + 1), X + 316, Y + 70, { color: HY.dim, align: 'right' });
    // the stats: a heading, then a rung each. The marker goes down them one at a time; where a stat rose, its +N slides
    // out of its name and fades in, and its number goes up; where it didn't, nothing, and the marker moves on.
    uiText('STATS', x0 - 8, Y + 90, { color: HY.hot[2], track: 2 });
    uiText(this.phase === 'show' ? '' : 'BONUS', x0 + 208, Y + 90, { color: HY.faint, track: 1 });
    const base = fighterWith(E.kind, []), Gr = LV_GROWTH[E.kind] || LV_GROWTH.hero;
    LV_STATS.forEach((k, i) => {
      const ry = G0.row(i), R1 = this.rungs[i], up = E.ups[k] || 0, b = E.bonus && E.bonus.k === k ? E.bonus.add : 0;
      const now = k === 'hp' ? base.hp : base.st[k], was = now - up - b, pc = k === 'crit' ? '%' : '';
      const here = show && q >= R1.t && q < R1.t + R1.d, past = !show || q >= R1.t;
      const s = !show ? 1 : clamp((q - R1.t) / 0.24, 0, 1), landed = up && s >= 1;
      const pick = (this.phase === 'pick' || this.phase === 'wheel') && this.sel === i;
      if (pick) r2Blade(g, x0 - 10, ry - 9, W - 42, 14, App.wall - (this.selT || 0), { lean: 4, tip: 4, mark: false });
      if (here) { slab(g, x0 - 10, ry - 9, W - 42, 14, 4, '#2a1c1a'); uiText('>', x0 - 17, ry, { color: HOT[1] }); }
      uiText(STAT_NAME[k], x0, ry, { color: pick ? HOT[0] : past && !up && show ? HY.faint : up && past ? HY.cream : HY.body });
      // the +N: out of the name, to the right, fading in
      if (up && past) { g.save(); g.globalAlpha *= s; uiText('+' + up, x0 + Math.round(easeOut(s) * 40), ry, { color: HY.gold, edge: 'line' }); g.restore(); }
      // the number: what it was, then (as the +N lands) what it is now, with a flash
      const shownNow = landed ? now - b : was, fl = landed && show && q < R1.t + 0.4;
      uiText(String(shownNow + (b && this.phase === 'land' ? b : 0)) + pc, x0 + 124, ry, { color: fl ? '#ffffff' : landed || b ? '#ffffff' : HY.dim, align: 'right', edge: landed ? 'line' : undefined });
      // the bonus column: what was won, or (while picking) the most it can give
      if (b) uiText('+' + b + ' BONUS', x0 + 208, ry, { color: E.bonus.n === Math.max(...(this.wheel || LV_WHEEL)) ? '#ffe08c' : HY.gold });
      else if (this.phase === 'pick') { const Wh = lvWheel(E.kind, k), top = lvBonusPts(k, Math.max(...Wh)); uiText('up to +' + top, x0 + 208, ry, { color: Wh === LV_WHEEL ? (pick ? '#ffe08c' : HY.gold) : HY.faint }); }
    });
    // the word, and what they say
    const tq = q - this.tierAt(), T = LV_TIER[E.tier];
    if (!show || tq > 0) {
      const s = show ? clamp(tq / 0.12, 0, 1) : 1, big = E.tier >= 2 && s < 1 ? 1 + (1 - s) * 0.6 : 1;
      const wy = Y + 246, hot = show && tq < 0.08;
      g.save(); g.translate(X + W / 2 + 6, wy); g.scale(big, big);
      uiText(T.word, 0, 0, { font: 'M', n: T.n, color: hot ? '#ffffff' : T.col, edge: 'line', align: 'center', track: 2, cut: E.tier >= 1 });
      g.restore();
      if (E.tier >= 3 && Math.floor(App.wall * 8) % 2 && show) uiText(T.word, X + W / 2 + 6, wy, { font: 'M', n: T.n, color: '#ffe08c', edge: 'line', align: 'center', track: 2 });
      if (this.line) { const n = show ? Math.floor(clamp((tq - 0.15) * 40, 0, this.line.length)) : this.line.length; uiWrap('"' + this.line.slice(0, n) + (n < this.line.length ? '' : '"'), X + 24, wy + 13, W - 46, { color: HY.body }); }
    }
    // the bonus: its own box under the rest
    if (!show) {
      uiSlab(X + 12, Y + 274, W - 24, 46, { lean: 8 });
      uiText('BONUS', X + 24, Y + 286, { color: HY.hot[2], track: 2 });
      if (this.phase === 'pick') uiText('Pick a stat with Up and Down, then press Space to spin.', X + 70, Y + 286, { color: HY.body });
      if (this.phase === 'wheel' || this.phase === 'land') this.drawWheel(X + W / 2 + 6, Y + 304);
    }
    if (this.phase === 'land') {
      const lq = App.wall - this.landT;
      E.learned.forEach((id, j) => { if (lq > 0.25 + j * 0.2) { uiSlab(X - 6, Y - 16 - j * 18, W, 16, { lean: 8 }); uiText('NEW SKILL: ' + MOVES[id].name.toUpperCase(), X + W / 2, Y - 5 - j * 18, { color: '#ffe08c', align: 'center', track: 1, edge: 'line' }); } });
      if (lq > 0.35) r2Keys([['SPACE', this.i < this.q.length - 1 ? 'next' : 'go on']], X + W - 14, Y + G0.H + 13);
    }
    if (this.phase === 'pick') r2Keys([['UP DOWN', 'pick a stat'], ['SPACE', 'spin']], X + W - 14, Y + G0.H + 13);
    if (show) r2Keys([['SPACE', 'skip']], X + W - 14, Y + G0.H + 13);
  },
  // (v0.61.0) the close-up: over their head a thin XP bar fills to the brim, then LEVEL UP! bursts out of it with a
  // column of light up through them; the word holds until the slab comes in, then lifts away and fades
  drawIntro(g, E, q, v) {
    if (this.phase !== 'show') return;
    const full = this.s0 === LV_T.intro, head = v ? View.toUI(v.x, v.y + (v.lift || 0) - 36) : { x: 138, y: 120 }, feet = v ? View.toUI(v.x, v.y) : { x: 138, y: 290 };
    if (full && q < LV_T.burst + 0.1) {
      const k = clamp((q - LV_T.xp[0]) / (LV_T.xp[1] - LV_T.xp[0]), 0, 1), w = 40, x = Math.round(head.x - w / 2), y = Math.round(head.y);
      g.save(); g.globalAlpha *= clamp(q / 0.15, 0, 1);
      uiBox(x - 1, y - 1, w + 2, 5, '#0a0607'); uiBox(x, y, Math.round(w * smooth(k)), 3, k >= 1 ? '#fff6dc' : '#ffc062');
      uiText('XP', x - 4, y + 4, { color: HY.dim, align: 'right' });
      g.restore();
    }
    const bq = q - (full ? LV_T.burst : 0.05);
    if (bq < 0) return;
    // the column of light: up from their feet, gone in under a second
    if (bq < 0.9) {
      const k = bq / 0.9, top = head.y - 60, hw = Math.round(10 + 10 * (1 - k));
      const gr = g.createLinearGradient(0, feet.y, 0, top);
      gr.addColorStop(0, 'rgba(255,224,140,' + (0.5 * (1 - k)).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,240,200,0)');
      g.save(); g.fillStyle = gr; g.fillRect(Math.round(feet.x - hw), Math.round(top), hw * 2, Math.round(feet.y - top)); g.restore();
    }
    // the word: struck in big over their head, settling, then away as the slab arrives
    const out = clamp((q - this.s0 - 0.1) / 0.4, 0, 1); if (out >= 1) return;
    // (v0.61.1) behind it: rays and a ring as it strikes, sparks thrown out
    const cy = head.y - 12, wk = 1 - out;
    if (bq < 0.9) lvRays(g, head.x, cy, 14, 22 + easeOut(clamp(bq / 0.35, 0, 1)) * 60, (1 - bq / 0.9) * 0.55 * wk, '#ffe8a8', bq * 0.6);
    if (bq > 0.02 && bq < 0.45) { const rk = (bq - 0.02) / 0.43; g.save(); g.globalAlpha *= (1 - rk) * wk; uiRing(head.x, cy, Math.round(10 + easeOut(rk) * 56), '#fff4c8'); if (rk > 0.2) uiRing(head.x, cy, Math.round(6 + easeOut(rk - 0.2) * 34), '#ffc062'); g.restore(); }
    lvSparks(head.x, cy, bq - 0.02, 22, 0.8, ['#fff4c8', '#ffe08c', '#ffc062', '#ff9a4a']);
    // the word: in huge, overshoots small, springs back a little big, settles
    const s0 = bq < 0.1 ? lerp(2.6, 0.86, easeOut(bq / 0.1)) : bq < 0.26 ? lerp(0.86, 1.1, smooth((bq - 0.1) / 0.16)) : lerp(1.1, 1, smooth(clamp((bq - 0.26) / 0.2, 0, 1))), s = s0 * 1.25, hot = bq < 0.09;          // (settles a quarter bigger than before)
    const O = { font: 'M', n: 2, color: hot ? '#ffffff' : '#ffe08c', edge: 'line', align: 'center', track: 2, cut: true }, ww = uiTextW('LEVEL UP!', O);
    g.save(); g.globalAlpha *= wk; g.translate(Math.round(head.x), Math.round(head.y - 6 - out * 18)); g.scale(s, s);
    uiText('LEVEL UP!', 0, 0, O);
    // a shine runs across it once it has settled
    const sh = (bq - 0.4) / 0.35;
    if (sh > 0 && sh < 1) { const sx = -ww / 2 - 10 + sh * (ww + 20); g.beginPath(); g.rect(Math.round(sx), -24, 7, 40); g.clip(); uiText('LEVEL UP!', 0, 0, Object.assign({}, O, { color: '#ffffff' })); }
    g.restore();
  },
  // the strip of numbers going by under the marker (each "+n" in the picked stat's own amount)
  drawWheel(cx, y) {
    const k = LV_STATS[this.sel], W = this.wheel || lvWheel(this.E.kind, k), top = Math.max(...W), S = this.slot(), L = W.length, stopped = this.phase === 'land';
    const pos = stopped ? this.stopI : S.pos, base = Math.floor(pos), frac = stopped ? 0 : pos - base;
    uiSlab(cx - 116, y - 13, 232, 20, { lean: 8 });
    for (let j = -3; j <= 3; j++) {
      const i = base + j, n = W[((i % L) + L) % L], px = Math.round(cx + (j - frac) * 30), bright = n === top, mid = j === 0;
      if (px < cx - 106 || px > cx + 106) continue;
      const lit = stopped && mid ? (Math.floor(App.wall * 10) % 2 ? '#ffffff' : '#ffe08c') : bright ? '#ffc062' : HY.dim;
      if (bright) uiBox(px - 13, y - 9, 26, 13, stopped && mid ? '#7a4a14' : '#3a2410');
      uiText('+' + lvBonusPts(k, n), px, y, { color: lit, align: 'center', edge: bright ? 'line' : undefined });
    }
    uiBox(cx - 1, y - 15, 3, 2, '#ffffff'); uiBox(cx, y - 13, 1, 2, '#ffffff'); uiBox(cx - 1, y + 5, 3, 2, '#ffffff');
    if (!stopped) uiText(STAT_NAME[k] + ': press Space as the bright number passes the marker', cx, y + 13, { color: HY.dim, align: 'center' });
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
