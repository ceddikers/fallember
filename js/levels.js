'use strict';
// Levels (v0.41.0, docs/plan/done/13 section 2). The user, 2026-12-06: "I want moves to be earned, maybe after leveling up?
// And you can choose where stats go? or maybe fire emblem style leveling where you get a random assortment of stats
// leveled? so you can have great levels and mediocre levels? they'd obviously have some sort of special level up
// animation and zoom in and special text depending on how well their level rolled - or even do it superstar saga
// style?" Then: "lets get the whole leveling system built".
//
//  - Experience from every run fight won (more from elites and bosses). Anyone who took the field gets full credit.
//    Reserves earn half unless they're catching up. Experience stays between runs, even after a fall.
//  - A level rolls each stat on its own against the fighter's growth (Fire Emblem): great levels and poor ones, but
//    never fewer than two stats up. Then the bonus (Superstar Saga): you pick a stat, a wheel of numbers spins, and a
//    press in time lands on the bright one.
//  - The show: the camera closes on them, their stats rise one by one, and how well it rolled sets the rest (a word,
//    a line in their voice, gold light, a white flash and their victory again for a perfect one).
//  - Moves are earned: each fighter starts with a small kit and learns the rest at set levels (LEARN). Second
//    ultimates come from bosses (or, later, blueprints).
// The numbers and rules load in tools/check.js; the show only draws in the page.

const LV_MAX = 50;          // (plan 91, 2026-12-28: "I also want to increase the level cap to 50"; it was 30, plan 70)
const LV_ROAD = 30;          // the usual level of the last places there are: what the areas and the Arena are built for stops here, whatever the cap is
const LV_STATS = ['hp', 'str', 'mag', 'def', 'res', 'spd', 'crit'];
const LV_RISE = { hp: 30, str: 3, mag: 3, def: 2, res: 2, spd: 1, crit: 1 };          // (v0.61.0: with LV_GROWTH, the points a level on average)
const LV_UNIT = { hp: 10 };          // (v0.61.0) a step of a rise: HP in tens, the rest one point
// (v0.61.0) a stat's growth in steps a level, on average (hero STR: 60% x 3 = 1.8 steps)
const lvGrowPts = (kind, k) => (LV_GROWTH[kind] || LV_GROWTH.hero)[k] / 100 * LV_RISE[k] / (LV_UNIT[k] || 1);
// each fighter's chance in a hundred for each stat to rise at a level (plan 13's table)
const LV_GROWTH = {
  hero:    { hp: 70, str: 60, mag: 25, def: 50, res: 25, spd: 40, crit: 20 },
  mage:    { hp: 60, str: 0, mag: 70, def: 30, res: 55, spd: 35, crit: 15 },
  duelist: { hp: 60, str: 55, mag: 0, def: 40, res: 30, spd: 65, crit: 40 },
  archer:  { hp: 55, str: 50, mag: 25, def: 30, res: 35, spd: 50, crit: 45 },
  healer:  { hp: 70, str: 0, mag: 60, def: 50, res: 60, spd: 30, crit: 10 },
};
// (2026-12-22) The user: "remove magic from non magic users and remove str from non str users (some may use both so keep)".
// None of Simon's moves use MAG, and none of Sophie's or Celestia's use STR (their counters are MAG too). That stat no longer
// rises, isn't shown and can't be picked for the wheel; its growth went to HP and DEF. Ash and Tess use both.
const LV_OFF = { mage: 'str', duelist: 'mag', healer: 'str' };
const lvUses = (kind, k) => LV_OFF[kind] !== k;
const lvStats = kind => LV_STATS.filter(k => lvUses(kind, k));
// what a move's numbers grow with, for its card: 'STR', 'MAG', 'STR + MAG' (the bigger part first) or '' (a move no stat changes)
function scaleStat(m) {
  let s = 0, g = 0;
  for (const b of m.blows || []) { s += (b.str || 0) + (b.rend || 0); g += (b.mag || 0) + (b.heal || 0) + (b.ward || 0) + (b.healParty || 0) + (b.healAll || 0); }
  return s && g ? (s >= g ? 'STR + MAG' : 'MAG + STR') : s ? 'STR' : g ? 'MAG' : '';
}
// what each stat does, said under the stats while one is picked for the wheel ({n}: their name)
const LV_SAYS = {
  hp: '{n} can take more damage before falling.', str: "{n}'s attacks hit harder.", def: 'Physical attacks hurt {n} less.', res: 'Magic attacks hurt {n} less.',
  spd: "{n}'s turns come sooner.", crit: '{n} lands critical hits more often, and they hit harder.',
  hero: { mag: "{n}'s fire skills hit slightly harder." }, mage: { mag: "{n}'s spells hit harder, heal more and block more." },
  archer: { mag: "{n}'s Shell Ward blocks more, and a few shots hit harder." }, healer: { mag: "{n}'s songs heal more and hit harder." },
};
const lvSays = (kind, k) => ((LV_SAYS[kind] || {})[k] || LV_SAYS[k] || '').replace('{n}', KITS[kind].name);
// experience to the next level, and what an enemy gives
// (plan 91, 2026-12-28) From 30 on every level costs the same as 30 did, 4,469, so the way to 50 is 89,380 XP. A whole run of area 6 pays about
// 11,000 on the first clear and 13,200 on repeat clears (plan 93), so that's 7 or 8 runs. The Arena's last tournament pays 5,600, a bit more than a level.
// LV_LATE is what each level past 30 would cost on top of the one before it.
const LV_LATE = 0;
const lvNeed = lv => { const n = Math.min(lv, LV_ROAD) - 1; return Math.round(90 + 35 * n + 4 * n * n) + LV_LATE * Math.max(0, lv - LV_ROAD); };
// What enemies in the last places get for every level past 30: more health and strength, so a party of 50 still has a fight there. It's less than the
// party gains, so it does get easier. Measured with every upgrade picked (docs/plan/70, "The level cap"). Used by js/area6.js and Arena.scale.
const LV_CATCH = { hp: 0.02, str: 0.012 };
const lvCatch = (k, lv = Levels.level('hero')) => 1 + Math.max(0, lv - LV_ROAD) * LV_CATCH[k];
const LV_XP = { normal: 15, elite: 60, boss: 160 };
// (2026-12-13) an area 2 enemy gives twice as much: a level costs twice as much there, and whole runs of it came to the
// dragon at level 10, where the fight is built for 13 (tools/autorun.html?area=2)
// (2026-12-19) area 3 had no entry and gave area 1's amount. A level at 15-19 costs about twice one at 9-13, so twice area 2's;
// to be measured with whole runs once area 3 has its own foes (plan 52 step 11)
const LV_XP_AREA = { 1: 1, 2: 2, 3: 4 };
const LV_BENCH = 0.5;
const LV_BENCH_GAP = 3;
// (v0.59.0) The usual level of each act (what its boss is built for; area n adds 6 a level for each area before it).
// The user: "fully develop the leveling system for balance". A fighter below it earns more experience (up to x2.5), so
// late joiners and the bench catch up; one more than a level above it earns less (down to a tenth), so a run done
// again and again can't outgrow the area. Without it, four full runs of area 1 made the hero level 13; with it, 10.
const LV_PAR = [3, 5, 7];
const lvPar = (act, area = 1) => area > 4 ? Math.min(LV_ROAD, 25 + Math.max(1, Math.min(3, act || 1)) + 3 * (area - 5)) : 6 * (area - 1) + LV_PAR[Math.max(1, Math.min(3, act || 1)) - 1];          // (area 5, plan 76: 26, 27, 28; the top is 30)
// (plan 91) The last places, area 6 and the tournament built for its level, pay in full however high the level: there's nowhere further on to go.
const lvXpK = (lv, par) => (lv < par ? Math.min(2.5, 1 + 0.35 * (par - lv)) : lv > par + 1 && par < LV_ROAD - 1 ? Math.max(0.1, 1 - 0.3 * (lv - par - 1)) : 1);
// the same, said next to a place (js/town.js, js/area4.js, js/area5.js, js/area6.js)
const lvXpSay = (lv, par) => { const k = lvXpK(lv, par); return lv >= LV_MAX ? KITS.hero.name + ' is at the highest level.' : k >= 1 ? (lv > par + 1 ? 'Full XP, even past level ' + LV_ROAD + '.' : 'Full XP.') : k > 0.5 ? 'Less XP: level too high.' : 'Little XP: level far too high.'; };
// The bonus wheel: each slot is the points it adds to the stat picked (HP: ten times that), the 4 the bright one.
// (v0.57.7) The user: "did not realize the bonus wheel had a +9 ... bonus +9 should be a +4 at most, and lots of 2s
// and 1s with some 3s". It used to be counted in rises (a STR rise is 3), so its bright 3 was +9 STR.
const LV_WHEEL = [2, 1, 2, 3, 1, 2, 4, 1, 2, 3];
// (2026-12-22) DEF, RES and CRIT count for more: a point of each did so little that spinning for them won no more test
// fights than not spinning at all. CRIT also brings LV_BONUS_CDMG points of CRIT DMG for each number.
// Plan 93. New spins give equal amounts of chance and damage. Earlier bonuses are stored as points and stay earned.
const LV_BONUS_UNIT = { hp: 10, def: 3, res: 3, crit: 2 }, LV_BONUS_CDMG = 2;          // (any other stat: one point a slot)
const lvBonusPts = (k, n) => n * (LV_BONUS_UNIT[k] || 1);
const lvBonusLabel = (k, n) => '+' + lvBonusPts(k, n) + (k === 'crit' ? '% CRIT and +' + n * LV_BONUS_CDMG + '% CRIT DMG' : ' ' + STAT_NAME[k]);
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
// When each move is learned: a level, or a story moment (a boss beaten). Moves not named here are known from the start.
const LEARN = {
  hero:    { cinderWheel: { lv: 3 }, heartfire: { lv: 6, was: 5 }, searBrand: { lv: 9, was: 8 }, twinEmbers: { story: 'beatShell', says: 'Beat the Shell Beast' } },
  mage:    { stoneWard: { lv: 2 }, tailwind: { lv: 7, was: 4 }, stormLattice: { lv: 11, was: 6 } },
  duelist: { rend: { lv: 4, was: 2 }, expose: { lv: 8, was: 4 }, feint: { lv: 11, was: 6 }, estoc: { lv: 13, was: 8 }, waltz: { lv: 16, was: 10 } },
  archer:  { heartseeker: { lv: 6, was: 3 }, arrowRain: { lv: 9, was: 5 } },
  healer:  { blessing: { lv: 4, was: 3 }, benediction: { lv: 7, was: 5 }, dazzle: { lv: 9, was: 7 } },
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
  // Save only the previous unlocks a player had earned before the curve changed.
  migrateSkills() {
    const keep = Bank.story.earlySkills = {};
    for (const k in LEARN) {
      if (k !== 'hero' && !Bank.lv[k] && !Bank.arts[k] && !Bank.story['met' + k[0].toUpperCase() + k.slice(1)]) continue;
      const lv = this.level(k);
      for (const [id, r] of Object.entries(LEARN[k])) if (r.was <= lv && lv < r.lv) keep[id] = true;
    }
  },
  order(k) { return Object.keys(LEARN[k]).filter(id => LEARN[k][id].lv).sort((a, b) => LEARN[k][a].lv - LEARN[k][b].lv); },
  upcoming(k) { return this.order(k).find(id => !this.knows(k, id)); },
  // An introduction controls automatic placement only. Every earned move is usable in Skills.
  recruit(k) {
    const st = Bank.story;
    if (!LEARN[k] || k === 'hero' || st['met' + k[0].toUpperCase() + k.slice(1)] || Bank.lv[k] || Bank.arts[k]) return;
    this.own(k);
    const intros = st.skillIntros || (st.skillIntros = {});
    intros[k] = { wins: 0, next: 2, pending: this.order(k).filter(id => this.knows(k, id)) };
  },
  intro(k) { return typeof Bank !== 'undefined' && Bank.story && Bank.story.skillIntros && Bank.story.skillIntros[k]; },
  waiting(k, id) { const I = this.intro(k); return !!I && I.pending.includes(id); },
  introduce(k, won, out, start) {
    const I = this.intro(k);
    if (!I) return;
    for (const E of out.slice(start)) { I.pending.push(...E.learned); E.learned = []; }
    if (won) I.wins++;
    if (!won || I.wins < I.next) return;
    if (I.pending.length) {
      const id = I.pending.shift(), lv = this.level(k);
      // No extra stat roll or upgrade when the introduction falls between levels.
      const last = out.length > start && out[out.length - 1];
      if (last && last.to % 5) last.learned.push(id);
      else out.push({ kind: k, from: lv, to: lv, ups: {}, tier: 0, learned: [id], introOnly: true });
      I.next = I.wins + 3;
    }
    if (!I.pending.length && I.wins >= 5) delete Bank.story.skillIntros[k];
  },
  // can this fighter use this move yet? (and, if not, what it waits for: 'Level 5' or the story's words)
  knows(kind, id) {
    const R = (LEARN[kind] || {})[id];
    if (!R) return true;
    if (R.lv) return this.level(kind) >= R.lv || this.kept(id);
    if (R.story) return !!(typeof Bank !== 'undefined' && Bank.story && Bank.story[R.story]);
    return true;
  },
  waits(kind, id) { const R = (LEARN[kind] || {})[id]; return !R ? '' : R.lv ? 'Level ' + R.lv : R.story === 'beatShell' && !metKind('shellbeast') ? 'Later' : R.says || ''          /* (v0.56.0: no boss named before it is met) */; },
  kept(id) { return !!(typeof Bank !== 'undefined' && Bank.story && Bank.story.earlySkills && Bank.story.earlySkills[id]); },
  // what learning this level brings (move ids)
  learnedAt(kind, lv) { const T = LEARN[kind] || {}; return Object.keys(T).filter(id => T[id].lv === lv && !this.kept(id)); },

  // Swapping out (including a forced swap) sets fought for this battle only.
  // Compare with Ash before paying anyone. Act-based catch-up alone stops helping after level 30.
  benchShare(u) {
    return u.fought || this.level('hero') - this.level(u.kind) >= LV_BENCH_GAP ? 1 : LV_BENCH;
  },
  // The experience a won fight gives each of its fighters: { kind: xp }.
  xpOf(F, fightKind) {
    let xp = 0;
    const E = F.units.filter(u => u.side === 'enemy'), isE = u => typeof ELITE_KIND !== 'undefined' && ELITE_KIND[u.kind], standIn = fightKind === 'elite' && !E.some(isE);          // (v0.77.0) an elite stop of plain kinds: its first is the elite
    E.forEach((u, i) => { xp += fightKind === 'boss' && i === 0 ? LV_XP.boss : isE(u) || (standIn && i === 0) ? LV_XP.elite : LV_XP.normal; });
    // The finale takes about twice as long as either earlier boss. Pay a second
    // boss share on repeat clears only, before ordinary reserve/level adjustments.
    if (fightKind === 'boss' && F.def?.area === 6 && F.def.act === 3 && !F.def.arena && !F.def.duel &&
        E[0]?.kind === 'strangerlast' && typeof Bank !== 'undefined' && Bank.story?.cleared6) xp += LV_XP.boss;
    xp *= LV_XP_AREA[(F.def && F.def.area) || 1] || 1;
    const out = {}, par = lvPar(F.def && F.def.act, F.def && F.def.area), k = kind => lvXpK(this.level(kind), par);
    for (const u of F.units) if (u.side === 'hero') out[u.kind] = Math.round(xp * k(u.kind));
    for (const u of F.bench || []) if (out[u.kind] == null) out[u.kind] = Math.round(xp * this.benchShare(u) * k(u.kind));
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
    const S = lvStats(kind);
    for (const k of S) {
      const u = LV_UNIT[k] || 1, have = R.gain[k] || 0, avg = lvAvgGain(kind, k, R.lv);
      const g = lvGrowPts(kind, k) * (R.lv > 1 ? (have < avg ? 1.35 : have > avg ? 0.8 : 1) : 1);
      const p = Math.min(0.9, g), q = (Math.min(3, Math.max(1, g / p)) - 1) / 2;
      if (r() < p) { const n = 1 + (r() < q ? 1 : 0) + (r() < q ? 1 : 0); ups[k] = n * u; }
    }
    // never fewer than two: the likeliest of those that didn't rise go up by one step
    const missed = S.filter(k => !ups[k]).sort((a, b) => G[b] - G[a]);
    while (Object.keys(ups).length < 2 && missed.length) { const k = missed.shift(); ups[k] = LV_UNIT[k] || 1; }
    const from = R.lv;
    R.lv++;
    for (const k in ups) R.gain[k] = (R.gain[k] || 0) + ups[k];
    // (2026-12-22) How good a level it was goes by the points gained against what this fighter usually gains (HP in tens), not by
    // how many stats rose: that said GOOD! for two levels in three. GOOD about 1 in 3, GREAT about 1 in 6; PERFECT is every
    // stat, and by a lot (1 to 4 in 100: "Keep it rare").
    const n = Object.keys(ups).length, over = S.reduce((a, k) => a + (ups[k] || 0) / (LV_UNIT[k] || 1) - lvGrowPts(kind, k), 0);
    return { kind, from, to: R.lv, ups, n, tier: n >= S.length && over >= 2.4 ? 3 : over >= 2 ? 2 : over >= 0.8 ? 1 : 0, learned: this.learnedAt(kind, R.lv), bonus: null };
  },
  bonus(E, k, n) { const R = this.own(E.kind), cd = d => { R.gain.cdmg = (R.gain.cdmg || 0) + d * LV_BONUS_CDMG; }; if (E.bonus) { R.gain[E.bonus.k] -= E.bonus.add; if (E.bonus.k === 'crit') cd(-E.bonus.n); } E.bonus = { k, n, add: lvBonusPts(k, n) }; R.gain[k] = (R.gain[k] || 0) + E.bonus.add; if (k === 'crit') cd(n); if (typeof Bank !== 'undefined' && Bank.save) Bank.save(); },
  // A won fight's experience given out. Returns the levels gained, in order (each one shown by the show).
  award(F, fightKind, r = Math.random) {
    const got = this.lastXp = this.xpOf(F, fightKind), out = [];          // (v0.59.0: lastXp, said on the reward screen)
    const order = F.units.filter(u => u.side === 'hero').map(u => u.kind).concat((F.bench || []).map(u => u.kind));
    for (const kind of order) {
      if (!got[kind] || !LV_GROWTH[kind]) continue;
      const R = this.own(kind), start = out.length;
      R.xp += got[kind];
      while (R.lv < LV_MAX && R.xp >= lvNeed(R.lv)) { R.xp -= lvNeed(R.lv); const E = this.roll(kind, r); E.bench = !F.units.some(u => u.side === 'hero' && u.kind === kind); out.push(E); }
      if (R.lv >= LV_MAX) R.xp = 0;
      const played = F.units.some(u => u.side === 'hero' && u.kind === kind) || (F.bench || []).some(u => u.kind === kind && u.fought);
      this.introduce(kind, F.over === 'won' && played, out, start);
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
    ["Level {n}. Ready when you are.", "Felt a little easier that time."],
    ["Better. I'll take it.", 'Level {n}. That one felt like something.'],
    ["...I want to try that again.", "Did you see how far back it went?"],
    ["Did I get all of them? Let me see.", "Level {n}. Wish the old man could see this."],
  ],
  mage: [
    ["I think I felt it that time.", "Hmm. Let me check my figures again."],
    ["Look, I'm up to {n} already!", "Oh, I felt that one. Did you feel it too?"],
    ["Wait, stay there. I want to try something!", "All that from one fight? Let me write this down."],
    ["Every single one! Come look!", "I'm putting today's date on this page."],
  ],
  duelist: [
    ["Give me another go while I'm warm.", "I used to spend weeks getting that far."],
    ["There it is. Took me long enough.", "I think I've got the hang of it now."],
    ["That turn felt good. How'd it look from there?", "I got my foot right that time!"],
    ["A bow? Oh, if you insist.", "Did anybody see that? Please say yes."],
  ],
  archer: [
    ["Enough.", "A bit steadier."],
    ["Better. Here, let me try again.", "That'll save an arrow or two."],
    ["I could feel that in my shoulders.", "I want another shot at that last one."],
    ["All of them? Let me look.", "Seven of seven. I counted twice."],
  ],
  healer: [
    ["I had to work for that little bit.", "Oh, good. I thought I'd lost my touch."],
    ["That's better. I can catch my breath now.", "Level {n} already? I was a whole one out."],
    ["Listen to how long that note holds!", "I could go another round. Anyone else?"],
    ["I wish the choir could hear me now!", "All of them! Oh, give me a moment."],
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
const LV_T = { intro: 1.7, again: 1.25, bench: 1.0, xp: [0.2, 0.75], burst: 0.8, cut: 0.62, level: 0.78, ladder: 1.45, rise: 0.36, skip: 0.1, tier: 0.25, pick: 1.6 };
// Each fighter still gets the close-up, number drop and stat strikes. Bring the
// next choice in sooner once the first level has shown how the ladder works.
const LV_FOLLOW = { intro: 1.35, again: 0.95, bench: 0.9, ladder: 1.22, rise: 0.25, skip: 0.07, pick: 0.95 };
// (2026-12-13) The user: "revamp the levelup screen to fit this new ui theming ... make levels look even more satisfying".
// On the interface kit now (docs/ui-kit.md): the screen is cut open in the fighter's own colours with their victory
// picture, the old level number is cut in half (LV_T.cut) and the new one slams down in its place, a blade strikes
// through each stat that rose, a new skill gets a card of its own, and the bonus is a grindstone (LV_STONE).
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

// ---------------------------------------------------------------- the bonus wheel (2026-12-13)
// The user: "the spinner is too easy and i wanna fix that". It was a strip of equal slots that stopped the moment Space
// was pressed, so a good player got the +4 more than nine times in ten. Now it is a grindstone: Space sets a blade
// against it and it grinds to a stop in LV_STONE.stop seconds, crawling past its last few numbers, so the press has to
// come before the number. The +4 is a thin sliver with a +1 on each side; the 3s sit among 2s, wider and safer. By a
// model of a player (timing off by 0.03 s, the roll misjudged by a tenth): aiming for the +4 gets it about 3 times in
// 10 and pays 1.9 on average, aiming for a 3 pays 2.4, the same as LV_WHEEL_AVG.
// The user: "press to slow it down and then it moves forward a few spots and then stops? but its actually kinda rigged
// slightly? lol or no rigging?" Only this much: the roll is up to LV_STONE.give longer or shorter each time, either way
// alike, so it can't be learned to the pixel. It never looks at which number is coming.
const LV_STONE = { slow: 0.5, fast: 0.82, ramp: 2.6, stop: 1.8, give: 0.08, R: 92, cx: 476, cy: 216 };          // (slow, fast: turns a second)
const LV_WEDGE = { 2: 50, 3: 27, top: 16, two: 22 };          // degrees of each number; the 1s share what is left
const LV_EASY = { strict: [0.85, 1.12], normal: [1, 1], generous: [1.4, 0.85], assist: [2, 0.68] };          // the bright sliver's width, the speed
// Risk it (2026-12-13; the user: "Yes, build all three"): after a miss, keep the number or spin once more, and the second
// number counts even if it is lower. On that wheel the 1s are 0s, the 2s and 3s are thinner and it turns faster.
const LV_RISK = { 2: 38, 3: 22, top: 16, two: 40, speed: 1.15, at: 0.5 };          // (at: s after the stop the choice comes up)
function lvStone(high, risk) {
  const WD = risk ? LV_RISK : LV_WEDGE, ez = (LV_EASY[Settings.windows] || LV_EASY.normal)[0], L = [];
  const blocks = high ? [[1, 2, 1], [1], [1], [1], [1], [1]] : [[1, 4, 1], Math.random() < 0.5 ? [2, 3, 2] : [3, 2, 2], Math.random() < 0.5 ? [3, 2] : [2, 3], [1], [1]];
  const top = high ? 2 : 4, wide = n => (n === top ? (high ? WD.two : WD.top) * ez : WD[n]);
  if (!high) { blocks[1] = blocks[1].slice(); if (blocks[1].length + blocks[2].length > 5) blocks[2].pop(); }
  while (blocks.length) L.push(...blocks.splice(Math.floor(Math.random() * blocks.length), 1)[0]);
  const ones = L.filter(n => n === 1).length, left = 360 - L.reduce((a, n) => a + (n === 1 ? 0 : wide(n)), 0);
  let a = 0;
  return L.map(n => { const w = (n === 1 ? left / ones : wide(n)) / 360, s = { n: risk && n === 1 ? 0 : n, a0: a, a1: a + w, top: n === top }; a += w; return s; });
}
const lvFrac = x => ((x % 1) + 1) % 1;
const lvWedgeAt = (W, u) => { const f = lvFrac(u); for (let i = 0; i < W.length; i++) if (f < W[i].a1) return i; return W.length - 1; };
// the stone's drawing: every pixel's angle and distance once, then each frame each pixel looks up its wedge
// (2026-12-30: and once and for all which dots are the hub, the outline, the rim or the face, and on which side of the light, so a turn of the stone only
// asks which wedge is there. While it stands still it isn't painted again)
let lvStoneArt = null;
function lvStoneDraw(W, u, pulse, only = -1, risk = false) {
  const R = LV_STONE.R, D = R * 2 + 1, N = 2048;
  if (!lvStoneArt) {
    const [c, g] = mk(D, D), L = [[], [], [], [], [], []];          // ink, the hub's hot ring, the hub's two halves, the rim, the face
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
      const dx = x - R, dy = y - R, r = Math.fround(Math.hypot(dx, dy)), i = y * D + x; if (r > R) continue;
      L[r < 27 ? (r > 25.5 ? 0 : r > 23.5 ? 1 : y > R ? 3 : 2) : r > R - 6 ? (r > R - 1.2 ? 0 : 4) : r > R - 7 ? 0 : 5].push([i, Math.fround(lvFrac(Math.atan2(dx, -dy) / TAU)), r, r > R - 6 ? (r > R - 4 ? 4 : 0) | (r > R - 2.4 ? 0 : y < R ? 1 : 2) : (x + y) / (2 * D) + (bayer(x, y) - 0.5) * 0.35 < 0.5 ? 0 : 1]);
    }
    const at = L.map(l => Int32Array.from(l, q => q[0])), part = l => ({ ang: Float32Array.from(l, q => q[1]), rad: Float32Array.from(l, q => q[2]), side: Uint8Array.from(l, q => q[3]) });
    const img = g.createImageData(D, D); lvStoneArt = { c, g, at, rim: part(L[4]), face: part(L[5]), img, px: new Uint32Array(img.data.buffer), look: new Int16Array(N), key: null };
  }
  const key = [u, pulse, only, risk, HOT, W.map(s => s.n + ',' + s.a0 + ',' + s.a1 + ',' + s.top)].join('|'), A = lvStoneArt; if (A.key === key) return A.c; A.key = key;
  const px = A.px, C = s => packRGB(...cssRGB(s).slice(0, 3));
  const tone = { 0: ['#1a0d10', '#100709'], 1: ['#33282b', '#241b1e'], 2: ['#5c4844', '#433231'], 3: [HOT[3], HOT[4]] }, gold = [pulse ? HOT[0] : HOT[1], HOT[1]];
  const cols = W.map(s => (s.top ? gold : tone[s.n]).map(C)), ink = C(INK), rim = (risk ? [HOT[0], HOT[2], HOT[3]] : ['#8d7a74', '#4a3d3e', '#2a2022']).map(C), look = A.look, frac = u >= 0 ? x => { const f = x - Math.floor(x) + 1 - 1; return f < 1 ? f : 0; } : lvFrac;
  [ink, C(HOT[2]), C('#1a1315'), C('#120d0e')].forEach((c, k) => { const L = A.at[k]; for (let n = 0; n < L.length; n++) px[L[n]] = c; });
  for (let i = 0, k = 0; i < N; i++) { const f = (i + 0.5) / N; while (k < W.length - 1 && f >= W[k].a1) k++; look[i] = k; }
  const a0 = Float64Array.from(W, s => s.a0), a1 = Float64Array.from(W, s => s.a1), c0 = Uint32Array.from(cols, q => q[0]), c1 = Uint32Array.from(cols, q => q[1]);
  { const L = A.at[4], { ang, rad, side } = A.rim; for (let n = 0; n < L.length; n++) {
    const f = frac(ang[n] + u), k = look[Math.min(N - 1, Math.floor(f * N))], v = side[n], edge = Math.min(f - a0[k], a1[k] - f) * TAU * rad[n];
    px[L[n]] = edge < 1.6 ? (v & 4 ? rim[0] : ink) : W[k].top ? c0[k] : rim[v & 3];
  } }
  // lit from the top left, dithered; a wedge that has won is white
  if (only >= 0) c0[only] = c1[only] = pulse ? C('#ffffff') : c0[only];
  { const L = A.at[5], { ang, rad, side } = A.face; for (let n = 0; n < L.length; n++) {
    const f = frac(ang[n] + u), k = look[Math.min(N - 1, Math.floor(f * N))];
    px[L[n]] = Math.min(f - a0[k], a1[k] - f) * TAU * rad[n] < 0.8 ? ink : side[n] ? c1[k] : c0[k];
  } }
  A.g.putImageData(A.img, 0, 0);
  return A.c;
}

// A picture cut in two along a leaning line, the halves sliding apart and falling. (x, y): its top left; q: seconds since
function lvCutDraw(g, c, x, y, q, o = {}) {
  const w = c.width, h = c.height, k = clamp(q / (o.life || 0.5), 0, 1), a = o.lean === undefined ? 0.35 : o.lean, m = h / 2, e = w / 2 + 40;
  if (k >= 1) return;
  const part = (top, dx, dy, rot) => {
    g.save(); g.globalAlpha *= 1 - k * k; g.translate(Math.round(x + dx + w / 2), Math.round(y + dy + m)); if (uiMotion()) g.rotate(rot); g.translate(-w / 2, -m);
    const far = top ? -40 : h + 40;
    g.beginPath(); g.moveTo(-40, far); g.lineTo(w + 40, far); g.lineTo(w + 40, m - e * a); g.lineTo(-40, m + e * a); g.closePath(); g.clip(); g.drawImage(c, 0, 0); g.restore();
  };
  const f = (o.fall || 60) * k * k, s = (o.slide || 16) * easeOut(clamp(q / 0.2, 0, 1));
  part(true, s, -s * a + f * 0.6, 0.22 * k); part(false, -s, s * a + f, -0.18 * k);
}
// the cut itself: a white-hot line struck through (x, y), len each way, thin again as it goes
function lvSlash(g, x, y, len, q, lean = 0.35, d = 0.2) {
  if (q < 0 || q > d) return;
  const k = q / d, head = easeOut(clamp(q / (d * 0.35), 0, 1)), thick = 6 * (1 - k);
  for (let i = -len; i < -len + 2 * len * head; i++) {
    const e = 1 - Math.abs(i / len), t = Math.max(1, Math.round(thick * e)), yy = Math.round(y - i * lean - t / 2);
    g.fillStyle = k < 0.5 ? '#ffffff' : HOT[1]; g.fillRect(Math.round(x + i), yy, 1, t);
    if (thick * e > 2) { g.fillStyle = HOT[2]; g.fillRect(Math.round(x + i), yy + t, 1, 1); }
  }
}

const LevelShow = {
  on: false, q: [], i: 0, t0: 0, phase: '', sel: 0, done: null, parts: [], jolt: null,
  // (polish) five fighters levelling at once is half a minute. Pressing Shift plays the rest by itself: each spins for what they hit with, stops
  // the wheel at a fair moment and keeps the number. It still waits where there is something to choose for good (a new skill, an upgrade)
  hurry() {
    const P = this.phase, w = App.wall, d = clamp(w - (this.hurryW || w), 0, 0.05); this.hurryW = w; if (P === 'brake') { this.brakeT -= d * 2.5; return; } if (P === 'land') this.landT -= d * 1.5;
    if (P === 'show' && w - this.t0 >= 0.35) this.revealPick();
    else if (P === 'pick') { if (w - this.selT > 0.15) this.spin(); }
    else if (P === 'wheel') { if (!this.fastAt || this.fastAt < this.wheelT) this.fastAt = this.wheelT + 0.12 + Math.random() * 0.3; if (w > this.fastAt) this.brake(); }
    else if (P === 'risk') { this.riskSel = 0; this.riskTake(); }
    else if (P === 'land' && this.offers()) this.offer();
  },
  start(q, done) { this.fast = false; this.on = true; this.q = q; this.i = 0; this.done = done; this.begin(); },
  get E() { return this.q[this.i]; },
  get S() { return lvStats(this.E ? this.E.kind : 'hero'); },          // (2026-12-22) the stats this fighter uses: seven, or six
  begin() {
    const E = this.E;
    // award() has already applied the whole queue. Reveal only this level's gains.
    this.later = {};
    for (const next of this.q.slice(this.i + 1)) if (next.kind === E.kind) {
      for (const k in next.ups) this.later[k] = (this.later[k] || 0) + next.ups[k];
    }
    this.camFrom = typeof View !== 'undefined' && View.camNow ? Object.assign({}, View.camNow) : null;          // (v0.61.0: pan from wherever the camera is)
    this.t0 = App.wall; this.phase = 'show'; this.sel = Math.max(0, this.S.indexOf(LV_MAIN[E.kind]))          /* (2026-12-22: it starts on what they hit with) */;
    if (typeof Coach !== 'undefined') Coach.file('lvRoll');
    this.again = null; this.flash = null; this.line = LV_LINES[E.kind] ? LV_LINES[E.kind][E.tier][E.to % 2].replace('{n}', E.to) : '';
    this.ticked = 0; this.tiered = this.popped = this.burst = this.slabbed = this.cutDone = this.paid = false;
    this.parts = []; this.jolt = null; this.artHit = -9; this.selT = App.wall; this.wheel = null; this.skillI = -1;
    this.second = false; this.secT = -9;
    this.risked = this.kept = false; this.riskT = this.swapT = 0; this.had = 0; this.swap = null;
    this.upLv = !E.introOnly && typeof Ups !== 'undefined' && Ups.owed(E.kind, E.to).includes(E.to) ? E.to : 0; this.upT = this.upAt = 0; this.upSel = 0; this.upHas = null;          // (plan 70) this level's upgrade, still to pick
    // the close-up first (shorter for a second level of the same fighter, and for the bench); their victory as it starts
    const prev = this.i > 0 && this.q[this.i - 1].kind === E.kind, pace = this.i ? LV_FOLLOW : LV_T;
    this.s0 = E.bench ? pace.bench : prev ? pace.again : pace.intro;
    this.fullIntro = !E.bench && !prev;
    if (this.fullIntro) this.again = App.wall;
    // the ladder: when the strike reaches each stat, and how long it stays
    let t = this.s0 + pace.ladder; this.rungs = this.S.map(k => { const d = E.ups[k] ? pace.rise : pace.skip, R = { t, d }; t += d; return R; }); this.ladEnd = t;
    this.pickAt = this.tierAt() + pace.pick;
    if (E.introOnly) { this.again = null; this.onward(); }
  },
  rowsEnd() { return this.ladEnd; },
  tierAt() { return this.ladEnd + LV_T.tier; },
  shake(amp, len = 0.25) { this.jolt = { t0: App.wall, amp, len }; },
  sparks(x, y, n, o = {}) {
    if (!uiMotion()) n = Math.round(n / 3);
    for (let i = 0; i < n; i++) {
      const a = o.dir === undefined ? Math.random() * TAU : o.dir + (Math.random() - 0.5) * (o.spread || 1), v = (o.v || 130) * (0.35 + Math.random() * 0.9);
      this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), a: 0, l: (o.l || 0.6) * (0.5 + Math.random() * 0.7), big: i % 4 === 0 });
    }
  },
  stepParts() {
    const dt = clamp(App.wall - (this.partT || App.wall), 0, 0.05); this.partT = App.wall;
    for (const p of this.parts) { p.a += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.vx *= 1 - 1.6 * dt; }
    this.parts = this.parts.filter(p => p.a < p.l);
  },
  drawParts(g) {
    for (const p of this.parts) {
      const k = p.a / p.l, s = p.big && k < 0.5 ? 2 : 1;
      g.fillStyle = k < 0.2 ? '#ffffff' : k < 0.5 ? HOT[0] : k < 0.75 ? HOT[1] : HOT[2];
      for (let j = 0; j < (k < 0.6 ? 2 : 1); j++) g.fillRect(Math.round(p.x - p.vx * 0.012 * j), Math.round(p.y - p.vy * 0.012 * j), s, s);
    }
  },

  // ---- the wheel's turning: how far it has gone (in turns) and how fast, t seconds after it was set going
  turned(t) {
    const ez = (LV_EASY[Settings.windows] || LV_EASY.normal)[1] * this.speedK, v0 = LV_STONE.slow * ez, v1 = LV_STONE.fast * ez, T = LV_STONE.ramp;
    return t < T ? { d: v0 * t + (v1 - v0) * t * t / (2 * T), v: v0 + (v1 - v0) * t / T } : { d: v0 * T + (v1 - v0) * T / 2 + v1 * (t - T), v: v1 };
  },
  // where on the stone the blade is now
  wheelU() {
    if (this.phase === 'wheel') return this.off + this.dir * this.turned(App.wall - this.wheelT).d;
    const k = clamp((App.wall - this.brakeT) / LV_STONE.stop, 0, 1);
    return k >= 1 ? this.endU : this.pressU + (this.endU - this.pressU) * (1 - Math.pow(1 - k, 3));          // (the speed it had, falling away fast, then a long crawl)
  },
  spin(risk = false) {
    const k = this.S[this.sel];
    this.risked = risk; if (!risk) this.high = lvWheel(this.E.kind, k) === LV_WHEEL_HIGH;
    this.phase = 'wheel'; this.wheelT = App.wall; this.wheel = lvStone(this.high, risk);
    if (typeof Coach !== 'undefined') Coach.file('lvWheel');
    this.off = Math.random(); this.dir = Math.random() < 0.5 ? 1 : -1; this.speedK = (0.92 + Math.random() * 0.16) * (risk ? LV_RISK.speed : 1); this.wasAt = lvWedgeAt(this.wheel, this.off); this.pegT = -9;
    Sfx.play(risk ? 'lvRisk' : 'lvOpen'); if (risk) { this.flash = { t0: App.wall, a: 0.35 }; this.shake(3, 0.25); }
  },
  // Space: the blade goes to the stone, and where it will stop is settled now
  brake() {
    const M = this.turned(App.wall - this.wheelT); this.pressU = this.off + this.dir * M.d;
    let u = this.pressU + this.dir * M.v * LV_STONE.stop / 3 * (1 + (Math.random() * 2 - 1) * LV_STONE.give);
    const at = lvWedgeAt(this.wheel, u), s = this.wheel[at], f = lvFrac(u), m = 0.006;          // (never on the very line between two)
    u += f - s.a0 < m ? m - (f - s.a0) : s.a1 - f < m ? s.a1 - f - m : 0;
    this.endU = u; this.won = at; this.phase = 'brake'; this.brakeT = App.wall;
    Levels.bonus(this.E, this.S[this.sel], s.n);
    Sfx.play('lvGrind');
  },
  // after a miss on the first spin: keep it, or spin once more
  offers() { return this.phase === 'land' && !this.risked && !this.kept && !this.wheel[this.won].top; },
  offer() { this.phase = 'risk'; this.riskT = App.wall; this.riskSel = 0; this.had = this.wheel[this.won].n; Sfx.play('ui'); if (typeof Coach !== 'undefined') Coach.file('lvRisk'); },
  riskBoxes() { const cx = LV_STONE.cx; return [{ x: cx - 166, y: 295, w: 112, h: 24 }, { x: cx + 45, y: 295, w: 108, h: 24 }]; },
  riskTake() {
    if (this.riskSel) { this.spin(true); return; }
    this.kept = true; this.phase = 'land'; this.landT = App.wall - LV_RISK.at; Sfx.play('ui');
  },
  // the skills a new one may take the place of, two to a row, and 'Not now' under them
  swapBoxes() {
    const X = this.geo().X + 2, L = this.swap.list, rows = Math.ceil(L.length / 2);
    return L.map((id, i) => ({ id, x: X + (i % 2) * 154 - (i >> 1) * 2, y: 226 + (i >> 1) * 18, w: 148, h: 15 })).concat([{ id: null, x: X - rows * 2, y: 226 + rows * 18, w: 302, h: 15 }]);
  },
  swapTake() {
    const S = this.swap, out = S.list[S.sel];
    if (!out) { this.onward(); return; }
    const B = this.swapBoxes()[S.sel], id = this.E.learned[this.skillI];
    artsSwap(this.E.kind, out, id); S.out = out; this.swapT = App.wall;
    Sfx.play('lvCut'); Sfx.play('lvSlam', 0.22); this.shake(3, 0.3); this.artHit = App.wall + 0.2; this.sparks(B.x + B.w / 2, B.y + 8, 30, { v: 170 });
  },
  // (plan 70) the level's two upgrades, side by side
  upBoxes() { const X = this.geo().X - 16; return [0, 1].map(i => ({ x: X + i * 166, y: 138, w: 156, h: 180 })); },
  upTake() {
    const id = UPS[this.E.kind][this.upLv][this.upSel], B = this.upBoxes()[this.upSel];
    Ups.set(this.E.kind, this.upLv, id); this.upHas = id; this.upAt = App.wall;
    Sfx.play('lvCut'); Sfx.play('lvSlam', 0.08); Sfx.play('lvBright', 0.12); this.flash = { t0: App.wall, a: 0.45 }; this.shake(5, 0.35); this.artHit = App.wall; if (!this.E.bench) this.again = App.wall;
    this.sparks(B.x + B.w / 2, B.y + 60, 60, { v: 220, l: 0.9 });
  },
  boxAt(L, x, y) { return L.findIndex(b => x >= b.x - 3 && x < b.x + b.w + 3 && y >= b.y - 1 && y < b.y + b.h + 2); },
  land() {
    const s = this.wheel[this.won], L = LV_STONE;
    this.phase = 'land'; this.landT = App.wall; this.paid = false;
    if (s.top) {
      Sfx.play('lvCut'); Sfx.play(this.high ? 'lvBright' : 'lvJackpot', 0.04); this.flash = { t0: App.wall, a: this.high ? 0.35 : 0.8 }; this.shake(this.high ? 3 : 7, 0.4); this.artHit = App.wall;
      this.sparks(L.cx, L.cy, this.high ? 30 : 80, { v: 240, l: 0.9 }); if (!this.E.bench && !this.high) this.again = App.wall;
    } else if (!s.n) { Sfx.play('lvBust'); this.shake(5, 0.3); }
    else { if (this.risked && s.n > this.had) { Sfx.play('lvBright', 0.04); this.artHit = App.wall; this.sparks(L.cx, L.cy, 24, { v: 190 }); } Sfx.play('lvStop'); this.shake(1.5, 0.15); this.sparks(L.cx, L.cy - L.R, 10, { v: 110 }); }
  },
  key(code) {
    // up to now first (a page that isn't drawing, like the test bot's, has only its keys to move this on)
    const was = this.phase; this.update(); if (!this.on || this.phase !== was || (typeof Coach !== 'undefined' && Coach.on)) return;
    if (this.phase === 'skill') {
      const k = this.E.kind, id = this.E.learned[this.skillI], L = artsOf(k);
      if (!this.swap && (code === 'KeyK' || code === 'KeyE') && App.wall - this.skillT > 0.35) {
        const equipped = L.skills.includes(id) || L.ult === id;
        if (equipped === (code === 'KeyK')) artsToggle(k, id);
        return this.onward();
      }
    }
    if (DODGE_KEYS.has(code)) { if (this.q.length > 1 && !this.fast) { this.fast = true; Sfx.play('ui'); } return; }
    const up = code === 'ArrowUp' || code === 'KeyW', dn = code === 'ArrowDown' || code === 'KeyS', go = ACT_KEYS.has(code);
    if (this.phase === 'show') { if (go) this.revealPick(); return; }
    if (this.phase === 'pick') {
      if (up || dn) { do this.sel = (this.sel + (dn ? 1 : this.S.length - 1)) % this.S.length; while (this.locked(this.sel)); this.selT = App.wall; Sfx.play('uiMove'); }
      else if (go && App.wall - this.secT > 0.5 && App.wall - this.pickT > 0.15) this.spin();
      return;
    }
    if (this.phase === 'wheel') { if (go && App.wall - this.wheelT > 0.3) this.brake(); return; }
    if (this.phase === 'risk') {
      const lf = code === 'ArrowLeft' || code === 'KeyA', rt = code === 'ArrowRight' || code === 'KeyD';
      if (up || dn || lf || rt) { const n = lf ? 0 : rt ? 1 : 1 - this.riskSel; if (n !== this.riskSel) { this.riskSel = n; this.selT = App.wall; Sfx.play('uiMove'); } }
      else if (go && App.wall - this.riskT > 0.35) this.riskTake();
      return;
    }
    if (this.phase === 'skill' && this.swap) {
      const S = this.swap, n = S.list.length, lf = code === 'ArrowLeft' || code === 'KeyA', rt = code === 'ArrowRight' || code === 'KeyD';
      if (S.out) { if (go && App.wall - this.swapT > 0.5) this.onward(); return; }
      let i = S.sel;
      if (up) i = i === n ? n - 1 - ((n - 1) % 2) : i - 2 < 0 ? n : i - 2; else if (dn) i = i === n ? 0 : i + 2 < n ? i + 2 : i % 2 && i + 1 < n ? i + 1 : n;
      else if (lf && i < n && i % 2) i--; else if (rt && i < n && i % 2 === 0 && i + 1 < n) i++;
      if (i !== S.sel) { S.sel = i; this.selT = App.wall; Sfx.play('uiMove'); }
      else if (go && App.wall - this.skillT > 0.45) this.swapTake();
      return;
    }
    if (this.phase === 'up') {
      const lf = code === 'ArrowLeft' || code === 'KeyA', rt = code === 'ArrowRight' || code === 'KeyD';
      if (this.upHas) { if (go && App.wall - this.upAt > 0.5) this.onward(); return; }
      if (lf || rt) { const n = rt ? 1 : 0; if (n !== this.upSel) { this.upSel = n; this.selT = App.wall; Sfx.play('uiMove'); } }
      else if (go && App.wall - this.upT > 0.7 && App.wall - (this.upLock || 0) > 0.6) this.upTake();          // (upLock: the lesson was up, so the Space that closes it never picks)
      return;
    }
    if (go && this.offers()) { if (App.wall - this.landT > 0.2) this.offer(); return; }
    if (this.phase === 'land' && go) { const t = App.wall - this.landT; if (t > 1.12) this.onward(); else if (t > 0.3) this.landT = App.wall - 1.12; return; }
    if (this.phase === 'skill' && go && App.wall - this.skillT > 0.45) this.onward();
  },
  // skipped ahead: what would have sounded and shaken on the way is marked as done
  settle() { this.burst = this.slabbed = this.popped = this.cutDone = true; this.ticked = this.S.length; },
  // (v0.56.0) the mouse: while picking, the cursor lights a stat and a click on it spins for it; any other click is Space
  statAt(x, y) {
    const G = this.geo(), i = Math.floor((y - G.row(0) + 1) / G.step), left = G.X - i * 2;
    // The highlighted blade slides 12 pixels left. Keep its resting edge active too.
    return i >= 0 && i < G.n && x >= left - (i === this.sel ? 12 : 0) && x < left + G.W + 6 ? i : -1;
  },
  hover(x, y) {
    if (this.phase === 'risk') { const i = this.boxAt(this.riskBoxes(), x, y); if (i >= 0 && i !== this.riskSel) { this.riskSel = i; this.selT = App.wall; Sfx.play('uiMove'); } return; }
    if (this.phase === 'skill' && this.swap && !this.swap.out) { const i = this.boxAt(this.swapBoxes(), x, y); if (i >= 0 && i !== this.swap.sel) { this.swap.sel = i; this.selT = App.wall; Sfx.play('uiMove'); } return; }
    if (this.phase === 'up') { const i = this.upHas ? -1 : this.boxAt(this.upBoxes(), x, y); if (i >= 0 && i !== this.upSel) { this.upSel = i; this.selT = App.wall; Sfx.play('uiMove'); } return; }
    if (this.phase !== 'pick') return; const i = this.statAt(x, y); if (i >= 0 && i !== this.sel && !this.locked(i)) { this.sel = i; this.selT = App.wall; Sfx.play('uiMove'); }
  },
  click(x, y, button) {
    if (button !== 0) return;
    if (this.phase === 'skill' && !this.swap) {
      // Looking at the preview or its description must not accept the default.
      if (x >= 23 && x < 274 && y >= 283 && y < 309) this.key(x < 149 ? 'KeyE' : 'KeyK');
      return;
    }
    if (this.phase === 'risk') { const i = this.boxAt(this.riskBoxes(), x, y); if (i < 0) return; this.riskSel = i; }
    if (this.phase === 'skill' && this.swap && !this.swap.out) { const i = this.boxAt(this.swapBoxes(), x, y); if (i < 0) return; this.swap.sel = i; }
    if (this.phase === 'up' && !this.upHas) { const i = this.boxAt(this.upBoxes(), x, y); if (i < 0) return; this.upSel = i; }
    if (this.phase === 'pick') { const i = this.statAt(x, y); if (i < 0 || this.locked(i)) return; this.sel = i; }
    this.key('Space');
  },
  revealPick() {
    this.t0 = Math.min(this.t0, App.wall - this.tierAt() - 0.6);
    this.tiered = true;
    this.settle();
    this.toPick();
  },
  toPick() { this.phase = 'pick'; this.pickT = this.selT = App.wall; Sfx.play('ui'); if (typeof Coach !== 'undefined') Coach.file('lvBonus'); },
  // (2026-12-13) PERFECT pays out: a second spin, on another stat (the user: "Yes, build it"). The first one's bonus is
  // put by in E.first
  owed() { return this.E.tier >= 3 && !this.second && this.skillI < 0; },
  locked(i) { return !!this.E.first && this.E.first.k === this.S[i]; },
  toSecond() {
    const E = this.E, G = LV_GROWTH[E.kind];
    E.first = E.bonus; E.bonus = null; this.second = true; this.risked = this.kept = this.paid = false; this.had = 0;
    this.sel = this.S.indexOf(this.S.filter(k => k !== E.first.k).sort((a, b) => G[b] - G[a])[0]);
    this.phase = 'pick'; this.secT = this.selT = App.wall; this.artHit = App.wall; if (!E.bench) this.again = App.wall;
    this.flash = { t0: App.wall, a: 0.8 }; this.shake(6, 0.4); this.sparks(this.geo().X + 130, 266, 70, { v: 230, up: 40, l: 0.9 });
    Sfx.play('lvSlam'); Sfx.play('lvJackpot', 0.05);
  },
  // after the bonus: each skill this level taught, then the next level or out
  onward() {
    if (this.owed()) { this.toSecond(); return; }
    if (this.skillI < this.E.learned.length - 1) {
      this.skillI++; this.phase = 'skill'; this.skillT = App.wall;
      // (2026-12-13) no room for it: one they carry can go, here and now
      const id = this.E.learned[this.skillI], A = ARTS[this.E.kind], have = artsOf(this.E.kind).skills;
      this.swap = A && A.skills.includes(id) && artsKnown(this.E.kind, id) && have.length >= A.max && !have.includes(id) ? { list: have.slice(), sel: have.length, out: null } : null; this.flash = { t0: App.wall, a: 0.4 }; this.shake(3, 0.25); this.sparks(470, 146, 34, { v: 200, l: 0.8 });
      Sfx.play('lvCut'); Sfx.play('lvBright', 0.08); if (typeof Coach !== 'undefined') Coach.file('lvSkill');
      return;
    }
    // (plan 70) every 5 levels: one of two upgrades, theirs in every run
    if (this.upLv && !this.upHas) {
      this.phase = 'up'; this.upT = this.selT = App.wall; this.flash = { t0: App.wall, a: 0.4 }; this.shake(4, 0.3); this.sparks(470, 120, 40, { v: 210, l: 0.8 });
      if (typeof Coach !== 'undefined') Coach.file('lvUp');
      Sfx.play('lvCut'); Sfx.play('lvBright', 0.08);
      return;
    }
    this.phase = 'out'; this.outT = App.wall; Sfx.play('wipe');
  },
  next() {
    if (this.i < this.q.length - 1) { this.i++; this.begin(); return; }
    this.on = false; const d = this.done; this.done = null; if (d) d(this.q);
  },
  update() {
    if (!this.on) return;
    const held = typeof Coach !== 'undefined' && Coach.on;
    if (held && this.lastW) { const d = App.wall - this.lastW; for (const k of ['t0', 'wheelT', 'brakeT', 'landT', 'skillT', 'selT', 'outT', 'riskT', 'swapT', 'upT', 'upAt']) this[k] += d; }          // (v0.59.0) a lesson up: the show waits
    this.lastW = App.wall; if (held) { this.upLock = App.wall; return; }
    if (this.phase === 'show' && !uiMotion()) { this.revealPick(); return; }
    this.stepParts(); if (this.fast && this.phase !== 'out') this.hurry();
    const E = this.E, q = App.wall - this.t0, L = LV_STONE, G = this.geo();
    if (this.phase === 'out') { if (App.wall - this.outT > 0.24) this.next(); return; }
    if (this.phase === 'wheel' || this.phase === 'brake') {
      // a knock each time a wedge's peg passes the blade, and once the blade is on it, sparks off the stone
      const at = lvWedgeAt(this.wheel, this.wheelU());
      if (at !== this.wasAt) { this.wasAt = at; this.pegT = App.wall; Sfx.play('lvPeg', 0, this.wheel[at].n); }
      if (this.phase === 'brake') {
        const k = clamp((App.wall - this.brakeT) / L.stop, 0, 1);
        if (Math.random() < 1.1 - k) this.sparks(L.cx, L.cy - L.R + 2, k < 0.5 ? 4 : 2, { dir: this.dir > 0 ? Math.PI * 1.08 : -Math.PI * 0.08, spread: 0.7, v: 230 * (1 - k * 0.7), up: 20, l: 0.5 });
        if (k >= 1) this.land();
      }
      return;
    }
    // Only a committed choice can time out. Even with auto-spin, leave every
    // new skill on screen until the player has read it and chosen what to equip.
    if (this.phase === 'skill') {
      if (this.swap?.out && App.wall - this.swapT > (this.fast ? 0.6 : 1.1)) this.onward();
      return;
    }
    if (this.phase === 'up') {
      if (this.upHas) { if (App.wall - this.upAt > (this.fast ? 0.6 : 1.2)) this.onward(); }
      return;
    }
    if (this.phase === 'risk') return;
    if (this.phase === 'land') {
      if (this.offers()) { if (App.wall - this.landT >= LV_RISK.at) this.offer(); return; }
      // the bonus hits its stat
      if (!this.paid && E.bonus.n && App.wall - this.landT >= 0.92) {
        const n = E.bonus.n; this.paid = true; Sfx.play('lvSlam'); Sfx.play('lvTick', 0.03, 1 + n); this.shake(1 + n, 0.22); this.artHit = App.wall; this.sparks(G.X + 200, G.row(this.sel) + 8, 8 + n * 8, { v: 150 });
      }
      if (App.wall - this.landT > (this.fast ? 1.2 : 1.6)) this.onward();
      return;
    }
    if (this.phase !== 'show') return;
    if (!this.burst && q >= (this.fullIntro ? LV_T.burst : 0.05)) { this.burst = true; Sfx.play('lvBright'); if (View.F) View.shake = { t0: View.F.t, amp: 3, len: 0.3 }; this.shake(3, 0.2); }          // (v0.61.1: a jolt as it strikes)
    if (!this.slabbed && q >= this.s0) { this.slabbed = true; Sfx.play('wipe'); }
    if (!this.cutDone && q >= this.s0 + LV_T.cut) { this.cutDone = true; Sfx.play('lvCut'); }
    if (!this.popped && q >= this.s0 + LV_T.level + LV_FALL) { this.popped = true; Sfx.play('lvSlam'); this.shake(5, 0.3); this.artHit = App.wall; this.sparks(G.nx, 62, 40, { v: 190, up: 30 }); }          // (v0.61.1: as the number lands)
    // a hit as the strike reaches each stat that rose, a step higher each time (a skipped one is quiet)
    while (this.ticked < this.S.length && q >= this.rungs[this.ticked].t + 0.05) {
      const i = this.ticked++, k = this.S[i]; if (!E.ups[k]) continue;
      const n = E.ups[k] / (LV_UNIT[k] || 1); Sfx.play('lvTick', 0, Object.keys(E.ups).indexOf(k) + 1); Sfx.play('lvHit', 0, n);
      this.shake(0.6 + n * 0.7, 0.14); this.sparks(G.X + 128, G.row(i) + 8, 4 + n * 5, { v: 120 });
    }
    if (!this.tiered && q >= this.tierAt()) {
      this.tiered = true;
      Sfx.play(['lvPlain', 'lvGood', 'lvGreat', 'lvPerfect'][E.tier]);
      if (E.tier >= 2 && !E.bench) this.again = App.wall;
      if (E.tier >= 1) { this.flash = { t0: App.wall, a: [0, 0.2, 0.4, 0.9][E.tier] }; this.shake([0, 2, 4, 8][E.tier], 0.35); this.artHit = App.wall; }
      this.sparks(G.X + 110, 268, [0, 14, 34, 90][E.tier], { v: 120 + E.tier * 50, up: 40, l: 0.9 });
    }
    if (q > this.pickAt) this.toPick();
  },
  // the fighter on the stage (null for the bench)
  vis() { const F = View.F, E = this.E; if (!F || !E || E.bench) return null; const u = F.units.find(q => q.side === 'hero' && q.kind === E.kind); return u ? View.of(u) : null; },
  // the camera's hold on them (View.camera): in on them, centred, while LEVEL UP! plays
  cam(c) {
    if (!this.on) return null;
    const v = this.vis(); if (!v) return null;
    // (v0.61.0) From one fighter to the next (top of the party panel to the bottom) the camera pans across.
    const q = App.wall - this.t0, from = this.camFrom || c, k = smooth(clamp(q / 0.6, 0, 1));          // (after a win the camera stands wide, z 1)
    return { z: lerp(from.z, 2.7, k), x: lerp(from.x, v.x, k), y: lerp(from.y, v.y - 30, k) };
  },
  // their victory again, for a great or perfect level (View's victory poses ask): seconds into it, or null
  againOf(u) { return this.on && this.again !== null && this.E && u.kind === this.E.kind ? App.wall - this.again : null; },
  glow(out) {
    if (!this.on || !this.E || this.E.tier < 2) return;
    const v = this.vis(); if (!v || !this.tiered) return;
    const k = clamp((App.wall - this.t0 - this.tierAt()) / 0.4, 0, 1);
    out.push({ x: v.x, y: v.y - 22, r: this.E.tier >= 3 ? 70 : 48, col: this.E.tier >= 3 ? [255, 250, 230] : [255, 200, 110], a: (this.E.tier >= 3 ? 0.4 : 0.28) * k * (0.85 + 0.15 * Math.sin(App.wall * 4)) });
  },

  // where things are, for drawing, the mouse and the lessons' spotlight: rows start at (X, row(i)); nx: the level's middle
  geo() { const n = this.S.length, step = n < 7 ? 22 : 19; return { X: 312, W: 300, n, step, row: i => 108 + i * step, nx: 574, bx: 356 }; },
  rect(part) {
    const { X, W, n, row, nx, bx } = this.geo(), L = LV_STONE, h = row(n) - row(0);          // (the stats' and the word's are wide, so the lesson's box sits over or under them)
    return { head: [bx - 8, 6, 280, 92], level: [nx - 48, 8, 98, 88], xp: [bx - 8, 58, 170, 34], stats: [X - 44, row(0) - 4, W + 62, h + 6],
      gain: [X + 84, row(0) - 4, 60, h + 6], bonus: [X + 200, row(0) - 4, W - 194, h + 6], tier: [X - 44, 246, W + 62, 78],
      wheel: [L.cx - L.R - 10, L.cy - L.R - 24, L.R * 2 + 20, L.R * 2 + 34], skill: [X - 14, 94, W + 24, this.swap ? 230 : 176], risk: [L.cx + 41, 291, 119, 32], up: [X - 24, 128, 342, 196] }[part] || null;
  },

  // ---------------------------------------------------------------- drawing
  // A settled result leads into the next decision or the next fighter. It
  // doesn't need a button of its own.
  handoff(result) {
    const next = this.q[this.i + 1];
    const what = this.owed() ? 'Second spin' : this.skillI + 1 < this.E.learned.length ? 'New skill'
      : this.upLv && !this.upHas ? 'Upgrade' : next ? KITS[next.kind].name + (next.introOnly ? '   New skill' : '   Lv ' + next.to) : '';
    return [result + (what ? '      Next up   ' + what : ''), []];
  },
  foot() {
    const E = this.E, P = this.phase, k = this.S[this.sel], stat = STAT_NAME[k], name = KITS[E.kind].name;
    if (P === 'show') return ['', [['SPACE', 'skip']]];
    if (P === 'pick') {
      const info = k === 'crit'
        ? 'CRIT chance caps at ' + CRIT_CAP + '%, including +' + CRIT_CLEAN + '% on clean hits. Even at the cap, this spin adds up to +' + (lvWheel(E.kind, k) === LV_WHEEL_HIGH ? 2 : 4) * LV_BONUS_CDMG + '% CRIT DMG.'
        : lvSays(E.kind, k);
      return [info, [['UP DOWN', this.second ? 'another stat' : 'choose stat'], ['SPACE', 'spin for ' + stat]]];
    }
    if (P === 'wheel') return [this.risked ? 'Last spin for ' + stat + '. This result replaces the first, even on 0.' : 'Press early. The wheel keeps turning as it slows.', [['SPACE', 'brake']]];
    if (P === 'risk') {
      const prize = lvBonusLabel(k, this.had);
      return [this.riskSel ? 'A harder spin replaces ' + prize + '. The result can be 0.' : 'Keep ' + prize + ' for ' + name + ', or spin again on a harder wheel.', [['LEFT RIGHT', 'choose'], ['SPACE', this.riskSel ? 'spin again' : 'keep']]];
    }
    if (P === 'land' && !this.offers()) {
      const n = this.wheel[this.won].n;
      return this.handoff(n ? name + ' gained ' + lvBonusLabel(k, n) + '.' : 'No ' + stat + ' bonus. ' + name + ' keeps the regular level gains.');
    }
    if (P === 'up') {
      if (this.upHas) return this.handoff(name + '   ' + UPGRADES[this.upHas].name);
      return [name + ' keeps this upgrade across runs. Change it for free in town.', [['LEFT RIGHT', 'choose'], ['SPACE', 'take upgrade']]];
    }
    if (P === 'skill') {
      const M = MOVES[E.learned[this.skillI]];
      if (!this.swap) {
        const old = M.ult && MOVES[artsOf(E.kind).ult];
        const info = old && old !== M ? 'Equip ' + M.name + ' in place of ' + old.name + '. Both stay learned.' : 'Change skills later at a campfire or the Gate.';
        return [info, [['SPACE', M.ult ? 'keep current' : 'equip']]];
      }
      if (this.swap.out) return this.handoff(name + ' equipped ' + M.name + '.');
      const old = MOVES[this.swap.list[this.swap.sel]];
      return [old ? 'Replace ' + old.name + ' with ' + M.name + '. Both stay learned.' : 'Leave ' + M.name + ' unequipped for now.', [['ARROWS', 'choose'], ['SPACE', old ? 'swap' : 'keep skills']]];
    }
    return ['', []];
  },
  draw() {
    if (!this.on) return;
    const g = UI.g, J = this.jolt, jk = J ? 1 - clamp((App.wall - J.t0) / J.len, 0, 1) : 0;
    g.save();
    if (jk > 0 && uiMotion()) { const w = (App.wall - J.t0) * 70; g.translate(Math.round(Math.sin(w) * J.amp * jk), Math.round(Math.cos(w * 1.3) * J.amp * jk)); }
    withTheme(this.E.kind, () => this.drawAll(g));
    g.restore();
  },
  drawAll(g) {
    const E = this.E, P = this.phase, q = App.wall - this.t0, show = P === 'show', qs = show ? q - this.s0 : 9, out = P === 'out' ? clamp((App.wall - this.outT) / 0.22, 0, 1) : 0, v = this.vis();
    const at = v ? View.toUI(v.x, v.y - 24) : { x: 320, y: 210 };
    // the stage dims round them
    if (qs < 0.3) {
      g.save();
      const grd = g.createRadialGradient(at.x, at.y, 30, at.x, at.y, 260);
      grd.addColorStop(0, 'rgba(5,4,10,0)'); grd.addColorStop(1, 'rgba(5,4,10,' + (0.72 * clamp(q / 0.5, 0, 1)).toFixed(3) + ')');
      g.fillStyle = grd; g.fillRect(-12, -12, AW + 24, AH + 24); g.restore();
    }
    // a bench member, who isn't on the stage: drawn big in the middle, doing their victory
    if (!v && qs < 0.3) {
      const bk = clamp(q / 0.3, 0, 1);
      g.save(); g.globalAlpha *= bk * 0.8; uiBox(-12, -12, AW + 24, AH + 24, '#05040a'); g.restore();
      const S = this.benchS = this.benchS && this.benchS.kind === E.kind ? this.benchS : { kind: E.kind }, st = vicSprite(S, E.kind, q);
      g.save(); g.scale(3, 3); sprDraw(g, st, 107, 92, { alpha: bk }); g.restore();
      uiText('FROM THE BENCH', 320, 300, { color: HY.dim, align: 'center', track: 2 });
    }
    this.drawIntro(g, E, q, v);
    if (show && qs < 0) return;
    this.drawGround(g, E, qs, out);
    if (P !== 'skill') this.drawArt(g, E, qs, out);
    this.drawHead(g, E, qs, out);
    const lt = P === 'land' ? App.wall - this.landT : P === 'risk' ? LV_RISK.at : 0, cards = P === 'up' || (P === 'out' && !!this.upHas), taught = P === 'skill' || (P === 'out' && this.skillI >= 0 && !cards);
    // the stats: there until the wheel comes, and back once it has stopped
    const away = cards ? (P === 'up' && this.skillI < 0 ? ease(App.wall - this.upT, 0.18) : 1) : P === 'wheel' ? (this.risked ? 1 : ease(App.wall - this.wheelT, 0.18)) : P === 'brake' || P === 'risk' ? 1 : P === 'land' ? 1 - (uiMotion() ? back(lt - 0.62, 0.26, 1) : lt > 0.62 ? 1 : 0) : P === 'skill' ? ease(App.wall - this.skillT, 0.18) : taught ? 1 : 0;
    if (away < 1) { this.drawTier(g, E, q, show, away + out); this.drawRows(g, E, q, qs, away + out, lt); }
    if (P === 'wheel' || P === 'brake' || P === 'risk' || (P === 'land' && lt < 0.95)) this.drawStone(g, E, lt);
    if (P === 'risk') this.drawRisk(g);
    if (P === 'skill') SkillPreview.draw(g, E, App.wall - this.skillT);
    if (taught) this.drawSkill(g, E, P === 'skill' ? App.wall - this.skillT : 9, out);
    if (cards) this.drawUps(g, E, App.wall - this.upT, out);
    this.drawParts(g);
    // the flash of a great moment: white for a perfect level and the +4, their own light for the rest
    if (this.flash) {
      const big = this.flash.a > 0.6, f = clamp(1 - (App.wall - this.flash.t0) / (big ? 0.55 : 0.3), 0, 1);
      if (f > 0) { g.save(); g.globalAlpha *= f * f * this.flash.a * (uiMotion() ? 1 : 0.4); uiBox(-12, -12, AW + 24, AH + 24, big ? '#ffffff' : HOT[0]); g.restore(); }
    }
    const [info, keys] = this.foot();
    if (show && !this.fast && this.q.length - this.i > 1) keys.push(['SHIFT', 'auto-spin']);
    g.save(); g.translate(0, Math.round((1 - ease(qs, 0.2) + out) * 36)); g.fillStyle = COAL[0]; g.fillRect(-12, 346, AW + 24, 60);
    r2Foot(this.fast && !info ? 'Auto-spin stops for new skills and upgrades.' : info, keys); g.restore();
  },
  // the screen cut open along a leaning line: the stage goes dark under coal, with their own colour in a band behind them
  drawGround(g, E, qs, out) {
    const k = (uiMotion() ? ease(qs, 0.24) : 1) * (1 - ease(out, 1)), half = k * 560, mid = y => 320 - (y - 180) * 0.45;
    if (k <= 0) return;
    g.save(); g.beginPath(); g.moveTo(mid(-12) - half, -12); g.lineTo(mid(-12) + half, -12); g.lineTo(mid(AH + 12) + half, AH + 12); g.lineTo(mid(AH + 12) - half, AH + 12); g.closePath(); g.clip();
    g.fillStyle = 'rgba(10,7,9,0.9)'; g.fillRect(-12, -12, AW + 24, AH + 24);
    g.drawImage(this.band(E.kind), 0, -12);
    // the new level, huge and dim behind the stats
    const T = bigText(String(E.to), 18, '#191113', { outline: '#2c1c1e', shear: -0.1 });
    if (qs > LV_T.level + LV_FALL) drawT(g, T, 470 - T.tw / 2 + Math.sin(UIK.t * 0.5) * 6, 70);
    if (typeof G2 !== 'undefined' && G2.motes) G2.motes(THEMES[E.kind]);
    g.restore();
    // its two white-hot edges as it opens
    if (k < 1) for (let y = 0; y < AH; y++) { g.fillStyle = HOT[0]; g.fillRect(Math.round(mid(y) - half) - 3, y, 4, 1); g.fillRect(Math.round(mid(y) + half), y, 4, 1); }
  },
  bands: {},
  band(kind) {
    if (this.bands[kind]) return this.bands[kind];
    const [c, g] = mk(AW, AH + 24), w0 = 178;
    for (let j = 0; j < AH + 24; j++) {
      const x0 = 183 - j * 0.45;
      g.fillStyle = HOT[4]; g.fillRect(Math.round(x0), j, w0, 1);
      g.fillStyle = HOT[3]; for (let x = j & 1; x < 92; x += 2) if (bayer(x, j) < 0.62 * (1 - x / 92)) g.fillRect(Math.round(x0 + w0 - x - 1), j, 1, 1);
      g.fillStyle = HOT[1]; g.fillRect(Math.round(x0 + w0), j, 2, 1); g.fillStyle = HOT[3]; g.fillRect(Math.round(x0 - 3), j, 1, 1);
    }
    return (this.bands[kind] = c);
  },
  // the fighter's victory picture, struck brighter at each big moment
  drawArt(g, E, qs, out) {
    const nm = `full.${E.kind}.victory`, im = pic(nm, 2), k = uiMotion() ? back(qs - 0.06, 0.32, 1.2) : 1;
    if (!im || qs < 0.06) return;
    const hit = App.wall - this.artHit, hop = hit < 0.22 && uiMotion() ? Math.round(Math.sin(hit / 0.22 * Math.PI) * 7) : 0;
    // Keep the whole victory pose between the queue label and the controls.
    const scale = Math.min(1, 236 / im.height, 254 / im.width);
    const x = Math.round(142 - im.width * scale / 2 - (1 - k) * 260 - ease(out, 1) * 330);
    const y = Math.round(320 - im.height * scale - hop + Math.sin(UIK.t * 1.6) * 1.2);
    if (E.tier >= 2 && this.tiered) lvRays(g, 142, 190, 18, 240, (E.tier >= 3 ? 0.4 : 0.22) * (1 - out) * (this.phase === 'show' ? 1 : 0.6), HOT[1], UIK.t * 0.15);
    g.save(); g.translate(x, y); g.scale(scale, scale);
    posed(g, nm, 2, 0, 0, { side: 1, sway: Math.sin(UIK.t * 1.4) * 2 });
    if (hit < 0.16) { g.globalAlpha *= 0.75 * (1 - hit / 0.16); g.drawImage(pic(nm, 2, '#fff8e8'), 0, 0); }
    g.restore();
  },
  // who, and the level: the old number is cut in half, and the new one drops where it stood
  drawHead(g, E, qs, out) {
    const G = this.geo(), t = qs, k = uiMotion() ? back(t - 0.1, 0.28) : 1, go = ease(out, 1), dx = Math.round(-(1 - k) * 300 - go * 340), rx = Math.round((1 - k) * 340 + go * 360);
    if (t < 0.1) return;
    // their name on a blade, top left
    const T = bigText(KITS[E.kind].name.toUpperCase(), 3, CREAM, { outline: INK, ow: 2, shear: -0.06 });
    slab(g, dx - 4, 14, T.tw + 58, 42, 14, '#05040a', 14); blade(g, dx - 10, 10, T.tw + 58, 42, 14, 14, steel); drawT(g, T, dx + 18, 12);
    const tag = E.introOnly ? (MOVES[E.learned[0]]?.ult ? 'NEW ULTIMATE' : 'NEW SKILL') : E.bench ? 'FROM THE BENCH' : 'LEVEL UP';
    if (typeof turnMark === 'function') turnMark(E.kind, dx + 16, 58, HOT);
    uiText(tag + (this.q.length > 1 ? '   ' + (this.i + 1) + ' / ' + this.q.length : ''), dx + 32, 67, { color: HOT[1], track: 2, edge: 'line' });
    // the number, in their own lettering
    const cut = t - LV_T.cut, pq = t - LV_T.level, lq = pq - LV_FALL, landed = lq >= 0, cx = G.nx + rx, base = 88, sk = NUM_STYLE[E.kind] ? E.kind : 'plain';
    const put = (A, y) => g.drawImage(A.c, Math.round(cx - A.c.width / 2), Math.round(y - A.base));
    txt(g, 'LEVEL', G.bx + rx, 12, 3, CREAM, { outline: INK, ow: 2, shear: -0.05 });
    if (E.introOnly) { put(numArt(String(E.to), sk, 6), base); return; }
    const O = numArt(String(E.from), sk, 6);
    if (cut < 0) put(O, base);
    else if (cut < 0.55) lvCutDraw(g, O.c, cx - O.c.width / 2, base - O.base, cut, { life: 0.55, fall: 90, slide: 18 });
    if (pq > 0) {
      const fk = clamp(pq / LV_FALL, 0, 1), N = numArt(String(E.to), sk, 6, { flash: landed && lq < 0.09 }), y = base - (1 - fk * fk) * 130;
      if (landed && lq < 0.9) lvRays(g, cx, base - 34, 16, 40 + easeOut(clamp(lq / 0.25, 0, 1)) * 90, (1 - lq / 0.9) * 0.6, HOT[1], lq * 0.7);
      if (!landed) { for (let j = 3; j >= 1; j--) { g.save(); g.globalAlpha *= 0.25 / j; put(N, y - j * 16); g.restore(); } put(N, y); }
      else {
        // squashed as it lands, then one hop
        const sq = uiMotion() ? Math.max(0, 1 - lq / 0.12) : 0, hop = uiMotion() && lq > 0.1 && lq < 0.32 ? Math.round(Math.sin((lq - 0.1) / 0.22 * Math.PI) * 7) : 0;
        g.save(); g.translate(Math.round(cx), base - hop); g.scale(1 + 0.3 * sq, 1 - 0.28 * sq); g.drawImage(N.c, -Math.round(N.c.width / 2), -N.base); g.restore();
        if (lq < 0.45) { const rk = lq / 0.45; g.save(); g.globalAlpha *= 1 - rk; uiRing(cx, base - 34, Math.round(16 + easeOut(rk) * 70), HOT[0]); uiRing(cx, base - 34, Math.round(12 + easeOut(rk) * 46), HOT[2]); g.restore(); }
      }
    }
    lvSlash(g, cx, base - 32, 92, cut, 0.35, 0.24);
    // the experience toward the next level, pouring in after the number lands
    const R = Levels.rec(E.kind), need = lvNeed(E.to), max = E.to >= LV_MAX, more = R.lv > E.to, xk = max || more ? 1 : clamp(R.xp / need, 0, 1), xq = clamp((lq - 0.1) / 0.4, 0, 1), bx = G.bx + rx;
    uiText('XP', bx, 72, { color: HOT[1], track: 2 }); if (landed) uiText(max ? 'Highest level' : more ? 'Level ' + (E.to + 1) + ' earned' : need - R.xp + ' to level ' + (E.to + 1), bx + 152, 72, { color: HY.body, align: 'right' });
    slab(g, bx - 2, 77, 156, 9, 4, '#05040a'); slab(g, bx, 78, 152, 7, 3, '#2a1e20');
    const w = Math.round(152 * (landed ? xk * easeOut(xq) : 1)); if (w > 4) { slab(g, bx, 78, w, 7, 3, landed ? HOT[2] : HOT[0]); slab(g, bx + 2, 78, w - 2, 2, 1, landed ? HOT[1] : '#ffffff'); }
  },
  // the seven stats: coal rows; a blade strikes through each one that rose, and its number jumps
  drawRows(g, E, q, qs, away, lt) {
    const G = this.geo(), show = this.phase === 'show', base = fighterWith(E.kind, typeof Run !== 'undefined' && Run.s ? (E.kind === 'hero' ? Run.s.gear : ((Run.s.party || []).find(p => p.kind === E.kind) || {}).gear) || [] : []), picking = this.phase === 'pick';
    if (qs >= 0.3 && away <= 0) {
      for (const [label, offset] of [['STAT', 24], ['GAIN', 108], ['TOTAL', 178], ['BONUS', 246]]) {
        uiText(label, G.X + offset, 102, { align: 'center', color: picking && label === 'BONUS' ? HOT[1] : HY.dim, track: 1, edge: 'line' });
      }
    }
    this.S.forEach((k, i) => {
      const R1 = this.rungs[i], up = E.ups[k] || 0, got = E.first && E.first.k === k ? E.first : E.bonus && E.bonus.k === k ? E.bonus : null, b = got ? got.add : 0, n = up / (LV_UNIT[k] || 1), pc = k === 'crit' ? '%' : '';
      const now = (k === 'hp' ? base.hp : base.st[k]) - (this.later[k] || 0), mid = now - b, was = mid - up, a = show ? q - R1.t - 0.05 : 9, inK = uiMotion() ? back(qs - 0.3 - i * 0.045, 0.28) : 1;
      if (show && qs < 0.3 + i * 0.045) return;
      const on = picking && this.sel === i, rose = up > 0 && a >= 0, done = !show || q >= R1.t, kick = rose && a < 0.2 && uiMotion() ? Math.round(Math.sin(a / 0.2 * Math.PI) * -6 * n) : 0;
      const paidA = b ? (this.phase === 'land' && got !== E.first ? lt - 0.92 : 9) : -1, pays = paidA >= 0, pk = pays && paidA < 0.22 && uiMotion() ? Math.round(Math.sin(paidA / 0.22 * Math.PI) * -12) : 0;
      const x = Math.round(G.X - i * 2 + (1 - inK) * 330 + away * (340 + i * 14) + kick + pk - (on ? 12 * ease(App.wall - this.selT, 0.1) : 0)), y = G.row(i), w = G.W, h = 16;
      if (x > AW) return;
      if (on) r2Blade(g, x, y - 1, w + 6, h + 2, App.wall - this.selT, { lean: 6, tip: 8 });
      else if ((rose || pays) && !picking) { slab(g, x + 3, y + 3, w, h, 6, '#05040a'); blade(g, x, y, w, h, 6, 6, steel); }
      else { slab(g, x, y, w, h, 6, done && show ? '#130e10' : '#1c1416'); g.fillStyle = HOT[4]; g.fillRect(x + 6, y + 4, 2, h - 8); }
      // the strike through it: a white blade running along the row
      for (const s of [rose && show ? a : -1, pays ? paidA : -1]) if (s >= 0 && s < 0.2) {
        const hk = easeOut(clamp(s / 0.07, 0, 1)), tail = clamp((s - 0.05) / 0.15, 0, 1);
        slab(g, x + w * tail, y, Math.max(1, (w + 8) * (hk - tail)), h, 6, s < 0.1 ? '#ffffff' : HOT[0]);
      }
      const dim = done && !up && !on && !pays;
      txt(g, STAT_NAME[k], x + (on ? 22 : 16), y + 3, 1, on ? HOT[0] : dim ? '#8a7670' : CREAM, { outline: INK });
      // its number, rolling from what it was to what it is
      const r1 = rose ? Math.round(lerp(was, mid, clamp(a / 0.16, 0, 1))) : was, val = pays ? Math.round(lerp(mid, now, clamp(paidA / 0.2, 0, 1))) : r1;
      txt(g, val + pc, x + 196, y + 3, 1, (rose && a < 0.14) || (pays && paidA < 0.14) ? '#ffffff' : dim ? '#9a8680' : rose || pays ? HOT[0] : CREAM, { outline: INK, align: 'right' });
      // what it gained: dropped in big, settling into the row
      if (rose) { const sz = a < 0.05 ? 3 : a < 0.12 ? 2 : 1, T = bigText('+' + up, sz, n >= 3 ? '#ffffff' : n >= 2 ? HOT[0] : HOT[1], { outline: INK }); drawT(g, T, x + 112 - T.tw / 2, y + 9 - T.th / 2); }
      // the bonus: what it won, or the most it can
      if (picking && got) uiText('USED  +' + b + pc, x + 284, y + 12, { color: HY.dim, align: 'right' });
      else if (pays) { const sz = got === E.first ? 1 : paidA < 0.06 ? 4 : paidA < 0.13 ? 3 : 2, T = bigText('+' + b + pc, sz, got.n === (this.high ? 2 : 4) ? '#ffffff' : HOT[1], { outline: INK, ow: sz > 1 ? 2 : 1 }); drawT(g, T, x + 246 - T.tw / 2, y + 8 - T.th / 2); }
      else if (picking) { const high = lvWheel(E.kind, k) === LV_WHEEL_HIGH; uiText('up to +' + lvBonusPts(k, high ? 2 : 4) + pc, x + 284, y + 12, { color: on ? '#ffffff' : high ? HY.dim : HOT[1], align: 'right' }); }
    });
  },
  // how good a level it was, struck in under the stats, and what they say about it
  drawTier(g, E, q, show, out) {
    const sec = this.second && (this.phase === 'pick' || this.phase === 'wheel'), tq = show ? q - this.tierAt() : sec ? App.wall - this.secT : 9; if (tq < 0 || out >= 1) return;
    const G = this.geo(), n = E.tier ? 4 : 3, word = sec ? 'ONE MORE!' : E.tier ? LV_TIER[E.tier].word : E.n + ' STATS UP', w = lettersOf(word, FONT_E, 1).w * n, y = 250;
    const X = G.X - 8 + Math.round((1 - easeOut(clamp(tq / 0.12, 0, 1))) * 120 + out * 380);
    slab(g, X + 4, y + 8, w + 64, 30, 12, '#05040a', 12); slab(g, X, y + 4, w + 64, 30, 12, E.tier ? HOT[3] : '#2a1e20', 12); slab(g, X, y + 32, w + 54, 2, 0, HOT[1]);
    const blink = E.tier >= 3 && (show || (sec && tq < 1.2)) && Math.floor(App.wall * 9) % 2;
    popWord(g, word, X + 22, y - 3 + (E.tier ? 0 : 6), n, tq, blink ? HOT[1] : E.tier ? '#ffffff' : CREAM, HOT[0], { outline: INK });
    if (sec && tq < 0.9) lvRays(g, X + 130, y + 18, 18, 50 + easeOut(clamp(tq / 0.3, 0, 1)) * 150, (1 - tq / 0.9) * 0.5, HOT[1], tq * 0.6);
    if (!this.line || sec) return;
    const full = '"' + this.line + '"'; let left = show ? Math.floor(clamp((tq - 0.2) * 45, 0, full.length)) : full.length;
    uiWrapLines(full, 290).forEach((ln, i) => { if (left > 0) uiText(ln.slice(0, left), X + 6, y + 56 + i * 11, { color: CREAM, edge: 'line' }); left -= ln.length + 1; });
  },
  // the stone and the blade on it
  drawStone(g, E, lt) {
    const L = LV_STONE, k = this.S[this.sel], W = this.wheel, land = this.phase === 'land' || this.phase === 'risk', s = land ? W[this.won] : W[0], win = land && s.top;
    const inK = uiMotion() ? back(App.wall - this.wheelT - 0.04, 0.3, 1.1) : 1, u = this.wheelU(), drop = land && !win ? ease(lt - 0.5, 0.35) : 0;
    const cx = L.cx, cy = Math.round(L.cy + (1 - inK) * 300 + drop * 300), pulse = Math.floor(App.wall * (land ? 14 : 7)) % 2, art = lvStoneDraw(W, u, pulse, land ? this.won : -1, this.risked), x = cx - L.R, y = cy - L.R;
    if (win && lt > 0.12) lvCutDraw(g, art, x, y, lt - 0.12, { life: 0.7, fall: 150, slide: 22, lean: 0.4 });
    else {
      g.save(); g.globalAlpha *= 0.6; g.fillStyle = '#05040a'; g.beginPath(); g.arc(cx + 6, cy + 7, L.R, 0, TAU); g.fill(); g.restore();
      g.drawImage(art, x, y);
      // the numbers, upright, the bright one drawn last and biggest
      W.map((q2, i) => i).sort((a, b) => W[a].n - W[b].n).forEach(i => {
        const q2 = W[i], a = ((q2.a0 + q2.a1) / 2 - u) * TAU, hp = lvBonusPts(k, q2.n), sz = q2.top || (q2.n > 1 && hp < 10) ? 2 : 1, r = q2.top ? 68 : 62;
        const T = bigText(q2.n ? '+' + hp : '0', sz, q2.top ? '#ffffff' : q2.n === 3 ? HOT[0] : q2.n === 2 ? CREAM : q2.n ? '#a8948c' : '#b04a3c', { outline: INK, ow: sz });
        drawT(g, T, cx + Math.sin(a) * r - T.tw / 2, cy - Math.cos(a) * r - T.th / 2);
      });
      if (!land) txt(g, STAT_NAME[k], cx, cy - 5, 1, HOT[0], { outline: INK, align: 'center' });
    }
    if (win) lvSlash(g, cx, cy, 170, lt - 0.06, 0.4, 0.28);
    // the blade: it rides the pegs, and bites in once Space is pressed
    if (!win || lt < 0.1) {
      const peg = clamp(1 - (App.wall - this.pegT) / 0.09, 0, 1), bite = this.phase === 'brake' || land ? 5 : 0, px = Math.round(cx - this.dir * peg * 4), tip = cy - L.R + 5 + bite - Math.round(peg * 3);
      for (let j = 0; j < 27; j++) {
        const hw = j < 9 ? Math.ceil(j * 0.62) : 6, yy = tip - j;
        g.fillStyle = INK; g.fillRect(px - hw - 1, yy, hw * 2 + 3, 1);
        if (hw) { g.fillStyle = '#cfc0b6'; g.fillRect(px - hw, yy, hw, 1); g.fillStyle = '#6e5e5a'; g.fillRect(px + 1, yy, hw, 1); }
        g.fillStyle = j < 10 && bite ? '#ffffff' : HOT[j < 14 ? 1 : 2]; g.fillRect(px, yy, 1, 1);
      }
      g.fillStyle = INK; g.fillRect(px - 13, tip - 31, 27, 6); g.fillStyle = HOT[2]; g.fillRect(px - 12, tip - 30, 25, 4); g.fillStyle = HOT[1]; g.fillRect(px - 12, tip - 30, 25, 1);
    }
    // what it stopped on leaves the stone and goes to its stat
    if (land && lt < 0.93) {
      const fly = ease(lt - 0.6, 0.32), G = this.geo(), sz = win ? (lt < 0.18 ? 8 : fly > 0.5 ? 3 : 6) : lt < 0.06 ? 5 : fly > 0.5 ? 3 : 4, T = bigText(s.n ? '+' + lvBonusPts(k, s.n) : '0', sz, !s.n ? '#e0604a' : win && pulse ? HOT[1] : '#ffffff', { outline: INK, ow: 2 });
      // nothing: the number breaks where it stands
      if (!s.n) { if (lt < 0.3) drawT(g, T, cx - T.tw / 2, L.cy - T.th / 2); else lvCutDraw(g, T.c || T, cx - T.tw / 2, L.cy - T.th / 2, lt - 0.3, { life: 0.5, fall: 80 }); return; }
      if (win) lvRays(g, cx, L.cy, 18, 60 + easeOut(clamp(lt / 0.3, 0, 1)) * 190, (1 - lt / 0.95) * 0.75, HOT[1], lt * 0.5);
      const tx = lerp(cx, G.X + 246 - this.sel * 2, fly), ty = lerp(L.cy, G.row(this.sel) + 8, fly) - Math.sin(fly * Math.PI) * 26;
      drawT(g, T, tx - T.tw / 2, ty - T.th / 2);
    }
  },
  // keep the number, or risk it
  drawRisk(g) {
    const a = App.wall - this.riskT, k = this.S[this.sel], B = this.riskBoxes();
    ['KEEP +' + lvBonusPts(k, this.had), 'RISK IT'].forEach((s, i) => {
      const b = B[i], on = this.riskSel === i, kk = uiMotion() ? back(a - 0.02 - i * 0.06, 0.24) : 1, y = b.y + Math.round((1 - kk) * 60), sh = on && i && uiMotion() ? Math.round(Math.sin(App.wall * 46) * 0.8) : 0;
      slab(g, b.x + 3, y + 3, b.w, b.h, 8, '#05040a', 10);
      if (on) { blade(g, b.x - 2, y - 1, b.w + 4, b.h + 2, 8, 10, steel); slab(g, b.x - 2, y + b.h - 1, b.w - 6, 2, 0, HOT[1]); }
      else slab(g, b.x, y, b.w, b.h, 8, i ? HOT[4] : '#241a1d', 10);
      txt(g, s, b.x + b.w / 2 + sh, y + 5, 2, on ? '#ffffff' : i ? HOT[1] : '#b8a49c', { outline: INK, align: 'center' });
    });
  },
  // a skill this level taught: its name struck across, what it does under it
  drawSkill(g, E, a, out = 0) {
    const M = MOVES[E.learned[this.skillI]]; if (!M) return;
    if (this.swap) { this.drawSwap(g, M, a, out); return; }
    const G = this.geo(), k = uiMotion() ? back(a, 0.26) : 1, X = Math.round(G.X - 14 + (1 - k) * 340 + ease(out, 1) * 360), W = 320, nm = M.name.toUpperCase();
    let n = 4; while (n > 2 && lettersOf(nm, FONT_E, 1).w * n > W - 54) n--;
    uiText(M.ult ? 'NEW ULTIMATE' : 'NEW SKILL', X + 20, 116, { color: HOT[1], track: 3, edge: 'line' });
    slab(g, X + 5, 127, W, 48, 14, '#05040a', 16); blade(g, X, 122, W, 48, 14, 16, steel);
    if (a < 0.3) { g.save(); g.globalAlpha *= 1 - a / 0.3; slab(g, X, 122, W, 48, 14, '#ffffff', 16); g.restore(); }
    popWord(g, nm, X + 26, 122 + Math.round((48 - 12 * n) / 2), n, a - 0.1, '#ffffff', HOT[1], { outline: INK });
    const L = uiWrapLines(M.hint || '', W - 50), N = M.note ? uiWrapLines(M.note, W - 50) : [];
    // Leave the preview's combination tip its own strip below the card.
    const lines = L.length + N.length, compact = lines > 4, start = compact ? 206 : 210, step = compact ? 10 : 11;
    g.save(); g.globalAlpha *= ease(a - 0.12, 0.2); r2Panel(g, X + 6, 178, W - 14, start - 172 + lines * step, { lean: 10 });
    uiText(moveCostTag(M), X + 24, 195, { color: HOT[1], track: 1 }); if (scaleStat(M)) uiText('SCALES WITH ' + scaleStat(M), X + W - 28, 195, { color: HY.dim, track: 1, align: 'right' });
    let y = start; for (const [T, c] of [[L, CREAM], [N, HY.gold]]) for (const s of T) { uiText(s, X + 24, y, { color: c }); y += step; }
    g.restore();
  },
  // (plan 70) the level's upgrade: two cards, one of them to keep; the one left behind falls away
  drawUps(g, E, a, out) {
    const G = this.geo(), k = uiMotion() ? back(a, 0.26) : 1, dx = Math.round((1 - k) * 340 + ease(out, 1) * 380), X = G.X - 14 + dx, W = 320, has = this.upHas, q = App.wall - this.upAt;
    slab(g, X + 5, 103, W, 30, 9, '#05040a', 12); blade(g, X, 99, W, 30, 9, 12, steel);
    if (a < 0.3) { g.save(); g.globalAlpha *= 1 - a / 0.3; slab(g, X, 99, W, 30, 9, '#ffffff', 12); g.restore(); }
    popWord(g, has ? 'UPGRADE PICKED' : 'PICK AN UPGRADE', X + 20, 103, 2, has ? q : a - 0.1, '#ffffff', HOT[1], { outline: INK });
    uiText('LEVEL ' + this.upLv, X + W - 20, 118, { color: HOT[0], track: 1, align: 'right' });
    this.upBoxes().forEach((b, i) => {
      const id = UPS[E.kind][this.upLv][i], lit = this.upSel === i, kk = uiMotion() ? back(a - 0.12 - i * 0.08, 0.28) : 1, gone = has && !lit ? ease(q - 0.1, 0.35) : 0;
      if (gone >= 1) return;
      const y = b.y + Math.round((1 - kk) * 230 + gone * 60), x = b.x + dx + (has && lit ? Math.round((83 - i * 166) * (uiMotion() ? back(q - 0.3, 0.3) : 1)) : 0);          // (the one kept slides to the middle)
      g.save(); g.globalAlpha *= 1 - gone; upCard(g, id, x, y, b.w, b.h, { on: lit, age: App.wall - this.selT, mine: !!has && lit, style: UPS[E.kind].styles[i] });
      if (has && lit && q < 0.3) { g.globalAlpha *= 1 - q / 0.3; slab(g, x, y - 3, b.w, b.h, 8, '#ffffff'); }
      g.restore();
      if (has && !lit) lvSlash(g, b.x + dx + b.w / 2, y + 80, 150, q, 0.16, 0.26);
    });
  },
  // the same when their skills are full: the new one above, those they carry under it, and what the lit one does
  drawSwap(g, M, a, out) {
    const G = this.geo(), S = this.swap, k = uiMotion() ? back(a, 0.26) : 1, dx = Math.round((1 - k) * 340 + ease(out, 1) * 360), X = G.X - 14 + dx, W = 320, nm = M.name.toUpperCase(), n = lettersOf(nm, FONT_E, 1).w * 3 > W - 54 ? 2 : 3;
    uiText('NEW SKILL', X + 20, 103, { color: HOT[1], track: 3, edge: 'line' }); uiText((scaleStat(M) ? 'SCALES WITH ' + scaleStat(M) + '   ' : '') + moveCostTag(M), X + W - 8, 103, { color: HOT[1], track: 1, align: 'right', edge: 'line' });
    slab(g, X + 5, 111, W, 36, 11, '#05040a', 14); blade(g, X, 107, W, 36, 11, 14, steel);
    if (a < 0.3) { g.save(); g.globalAlpha *= 1 - a / 0.3; slab(g, X, 107, W, 36, 11, '#ffffff', 14); g.restore(); }
    popWord(g, nm, X + 24, 107 + Math.round((36 - 12 * n) / 2), n, a - 0.1, '#ffffff', HOT[1], { outline: INK });
    const L = uiWrapLines(M.hint || '', W - 40).map(s => [s, CREAM]).concat(M.note ? uiWrapLines(M.note, W - 40).map(s => [s, HY.gold]) : []);
    const step = L.length > 4 ? 10 : 11;
    g.save(); g.globalAlpha *= ease(a - 0.12, 0.2); r2Panel(g, X + 4, 149, W - 10, 10 + L.length * step, { lean: 8 });
    L.forEach(([s, c], i) => uiText(s, X + 20, 161 + i * step, { color: c })); g.restore();
    const sq = App.wall - this.swapT, done = !!S.out;
    uiText(done ? M.name + ' equipped. ' + MOVES[S.out].name + ' unequipped.' : KITS[this.E.kind].name + ' has no free slots. Choose a skill to replace.', X + 18, 221, { color: done ? HOT[0] : HOT[1], edge: 'line' });
    this.swapBoxes().forEach((b, i) => {
      const q = uiMotion() ? back(a - 0.2 - i * 0.04, 0.24) : 1, x = b.x + dx + Math.round((1 - q) * 330), on = !done && S.sel === i, gone = done && S.out === b.id, now = gone && sq > 0.22, m = now ? M : b.id && MOVES[b.id];
      if (done && !b.id) return;
      if (on) r2Blade(g, x - 2, b.y - 1, b.w + 4, b.h + 2, App.wall - this.selT, { lean: 5, tip: 6, mark: false });
      else if (now) { slab(g, x + 2, b.y + 2, b.w, b.h, 5, '#05040a'); blade(g, x, b.y, b.w, b.h, 5, 5, steel); }
      else { slab(g, x, b.y, b.w, b.h, 5, '#1c1416'); g.fillStyle = HOT[b.id ? 2 : 4]; g.fillRect(x + 5, b.y + 4, 2, b.h - 8); }
      const cost = m && moveCostTag(m), room = b.w - 26;
      const track = m && uiTextW(m.name) + uiTextW(cost, { track: 1 }) <= room ? 1 : 0;
      const label = m ? r2Fit(m.name, room - uiTextW(cost, { track })) : 'Keep current skills';
      uiText(label, x + 14, b.y + 11, { color: on || now ? '#ffffff' : CREAM });
      if (m) uiText(cost, x + b.w - 8, b.y + 11, { color: on || now ? HOT[0] : HY.dim, align: 'right', track });
      if (gone) { if (sq > 0.2 && sq < 0.38) { g.save(); g.globalAlpha *= 1 - (sq - 0.2) / 0.18; slab(g, x - 2, b.y - 1, b.w + 4, b.h + 2, 5, '#ffffff'); g.restore(); } lvSlash(g, x + b.w / 2, b.y + 8, 100, sq, 0.16, 0.26); }
    });
    // what the lit one does, so the two can be compared
    const at = done ? null : S.list[S.sel], by = this.swapBoxes()[S.list.length].y + 20;
    const say = done ? '' : at ? MOVES[at].hint || '' : 'Change skills later at a campfire or the Gate.';
    let compare = uiWrapLines(say, W - 24);
    if (compare.length > 2 && SkillPreview.tips[at]) compare = uiWrapLines(SkillPreview.tips[at], W - 24);
    g.save(); g.globalAlpha *= ease(a - 0.3, 0.2) * ease(App.wall - this.selT, 0.1); compare.forEach((s, i) => uiText(s, X + 18, by + 9 + i * 11, { color: HY.body, edge: 'line' })); g.restore();
  },
  // (v0.61.0) the close-up: over their head a thin XP bar fills to the brim, then LEVEL UP! bursts out of it with a
  // column of light up through them; the word holds until the screen is cut open
  drawIntro(g, E, q, v) {
    if (this.phase !== 'show' || q > this.s0 + 0.2) return;
    const full = this.fullIntro, head = v ? View.toUI(v.x, v.y + (v.lift || 0) - 36) : { x: 320, y: 120 }, feet = v ? View.toUI(v.x, v.y) : { x: 320, y: 290 };
    if (full && q < LV_T.burst + 0.1) {
      const k = clamp((q - LV_T.xp[0]) / (LV_T.xp[1] - LV_T.xp[0]), 0, 1), w = 84, x = Math.round(head.x - w / 2), y = Math.round(head.y - 4), fw = Math.round(w * smooth(k));
      g.save(); g.globalAlpha *= clamp(q / 0.15, 0, 1);
      slab(g, x - 2, y - 2, w + 4, 11, 4, '#05040a'); slab(g, x, y, w, 7, 3, '#2a1e20'); if (fw > 3) { slab(g, x, y, fw, 7, 3, k >= 1 ? '#ffffff' : HOT[2]); slab(g, x + 2, y, fw - 2, 2, 1, HOT[0]); }
      uiText('XP', x - 6, y + 7, { color: HOT[1], align: 'right', edge: 'line' });
      g.restore();
    }
    const bq = q - (full ? LV_T.burst : 0.05);
    if (bq < 0) return;
    // the column of light: up from their feet, gone in under a second
    if (bq < 0.9) {
      const k = bq / 0.9, hw = Math.round(8 + 34 * (1 - k) * easeOut(clamp(bq / 0.12, 0, 1))), c = cssRGB(HOT[1]), rgba = a => `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`, gr = g.createLinearGradient(0, feet.y, 0, 0);
      gr.addColorStop(0, rgba(0.6 * (1 - k))); gr.addColorStop(1, rgba(0));
      g.save(); g.fillStyle = gr; g.fillRect(Math.round(feet.x - hw), 0, hw * 2, Math.round(feet.y)); g.fillRect(Math.round(feet.x - hw * 0.45), 0, Math.round(hw * 0.9), Math.round(feet.y)); g.restore();
    }
    // the word: rays and rings as it strikes, each letter slamming in from big to its size
    const cy = Math.max(52, head.y - 34), n = 5, word = 'LEVEL UP!', J = lettersOf(word, FONT_E, 1), w = J.w * n, x0 = Math.round(clamp(head.x, w / 2 + 40, AW - w / 2 - 40) - w / 2);
    if (bq < 0.9) lvRays(g, head.x, cy, 18, 40 + easeOut(clamp(bq / 0.35, 0, 1)) * 170, (1 - bq / 0.9) * 0.5, HOT[1], bq * 0.5);
    if (bq > 0.02 && bq < 0.45) { const rk = (bq - 0.02) / 0.43; g.save(); g.globalAlpha *= 1 - rk; uiRing(head.x, cy, Math.round(20 + easeOut(rk) * 120), HOT[0]); uiRing(head.x, cy, Math.round(10 + easeOut(rk) * 76), HOT[2]); g.restore(); }
    lvSparks(head.x, cy, bq - 0.02, 34, 0.8, [HOT[0], HOT[1], HOT[2]], 1.7);
    const bw = Math.round((w + 70) * easeOut(clamp(bq / 0.12, 0, 1))), bx = Math.round(x0 + w / 2 - bw / 2);
    slab(g, bx + 4, cy - 12, bw, 34, 14, '#05040a', 12); slab(g, bx, cy - 16, bw, 34, 14, HOT[3], 12); slab(g, bx, cy + 16, bw, 2, 0, HOT[0]);
    const ch = word.replace(/ /g, ''), jag = [0, -3, 2, -2, 1, -1, 2, -3], sh = (bq - 0.5) / 0.35;
    J.out.forEach(([gl, gx], j) => {
      const a = bq - 0.03 - j * 0.03; if (a < 0) return;
      const sz = !uiMotion() ? n : a < 0.04 ? 9 : a < 0.08 ? 7 : n, lit = a < 0.09 || (sh > 0 && sh < 1 && Math.abs(sh * 9 - j) < 1), T = bigText(ch[j], sz, lit ? '#ffffff' : j % 2 ? HOT[1] : HOT[0], { outline: INK, ow: 2 });
      drawT(g, T, x0 + gx * n - (sz - n) * 3, cy - 29 + jag[j % 8] - (sz - n) * 5);
    });
  },
};

// the sounds of the cut, the number landing, a stat's hit (k: how much it rose), a peg of the wheel passing (n: its
// number), the blade grinding it to a stop, and the +4
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  lvCut(S, t) { S.swish(t, { dur: 0.16, f0: 1400, fp: 6200, f1: 1600, q: 1.4, gain: 0.2, peak: 0.3, pan: 0.7 }); S.ring(t + 0.04, { f: 3200, dur: 0.5, gain: 0.035, parts: [1, 2.76, 5.4] }); },
  lvSlam(S, t) { S.thump(t, { f0: 150, f1: 42, dur: 0.3, gain: 0.38 }); S.burst(t, { dur: 0.06, f: 1300, f1: 400, type: 'lowpass', gain: 0.2 }); S.ring(t, { f: 440, dur: 0.6, gain: 0.04, parts: [1, 2.76, 5.4] }); },
  lvHit(S, t, k = 1) { S.thump(t, { f0: 120 + k * 25, f1: 60, dur: 0.1 + k * 0.03, gain: 0.1 + k * 0.05 }); S.burst(t, { dur: 0.025, f: 3000 + k * 600, q: 2, gain: 0.05 + k * 0.025, air: 0 }); },
  lvPeg(S, t, n = 1) { S.burst(t, { dur: 0.012, f: 1500 + n * 500, q: 3, gain: 0.12, air: 0 }); if (n > 2) S.ring(t, { f: n > 3 ? 2637 : 1760, dur: 0.14, gain: n > 3 ? 0.035 : 0.02, parts: [1, 2.01] }); },
  // the harder wheel coming up, and a 0 on it
  lvRisk(S, t) { S.swish(t, { dur: 0.3, f0: 400, fp: 2600, f1: 900, q: 1.2, gain: 0.18, peak: 0.6, pan: 0.5 }); S.thump(t + 0.06, { f0: 90, f1: 38, dur: 0.4, gain: 0.3 }); S.ring(t + 0.06, { f: 330, dur: 0.7, gain: 0.04, parts: [1, 1.41, 2.76] }); },
  lvBust(S, t) { S.thump(t, { f0: 130, f1: 34, dur: 0.45, gain: 0.34 }); S.burst(t + 0.28, { dur: 0.09, f: 2400, f1: 700, type: 'lowpass', gain: 0.16 }); [0, -1, -6].forEach((n, i) => S.pluck(t + 0.05 + i * 0.13, { f: sfxNote(247, n), gain: 0.08, dur: 0.5 })); },
  lvGrind(S, t) { S.burst(t, { dur: 0.03, f: 2600, q: 2, gain: 0.16, air: 0 }); S.scrape(t, { dur: LV_STONE.stop, f0: 4200, f1: 1100, q: 5, gain: 0.1, flutter: 42, peak: 0.08 }); },
  lvJackpot(S, t) {
    S.thump(t, { f0: 110, f1: 40, dur: 0.5, gain: 0.35 });
    [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => S.pluck(t + 0.03 + i * 0.045, { f: sfxNote(659, n), gain: 0.07, dur: 0.6 }));
    [12, 16, 19].forEach(n => S.ring(t + 0.34, { f: sfxNote(659, n), dur: 1.1, gain: 0.03, parts: [1, 2.01, 3] }));
  },
});

// After the show, in a run: what the levels added to health is added to their health on the road too.
function lvRunHp(q) {
  const s = Run.s; if (!s || s.result) return;
  for (const E of q || []) {
    const n = (E.ups.hp || 0) + [E.first, E.bonus].reduce((a, b) => a + (b && b.k === 'hp' ? b.add : 0), 0); if (!n) continue;
    if (E.kind === 'hero') { s.hpMax += n; s.hp = Math.min(s.hpMax, s.hp + n); }
    else { const P = (s.party || []).find(p => p.kind === E.kind); if (P) { P.hpMax += n; P.hp = Math.min(P.hpMax, P.hp + n); } }
  }
}
