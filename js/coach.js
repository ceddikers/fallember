'use strict';
// (v0.59.0) Short lessons the first time something new comes up. The user: "when a new party member is introduced
// the tutorial should explain how they play so you dont need to explain it in the skill description", and "make the
// leveling system have a tutorial too to explain each part".
//  - A party member's lesson plays at the start of the first fight they stand in (the fight is held between turns
//    until it is read: engine.js asks Coach.holds).
//  - The level lessons play over the first level-up: what experience and the rolls are, then the bonus, then a new skill.
// Each plays once (Bank.story['taught.' + id]). The glossary keeps every page to read again (How to play).
// Plain words (docs/plan/14-writing-style.md): short, direct, one idea a page.

const COACH = {
  mage: { who: 'mage', face: 'happy', title: 'HOW SHE FIGHTS', pages: [
    'Her skills say CAST. When she casts, keys like Q, W, E and R show up around her book. Press each key when its frame closes on it.',
    'Better timing makes a stronger spell. A wrong key makes it weaker, but the spell still goes off.',
    'Cast with no key missed and she keeps an Echo of that element (the diamonds under her health). Some spells use an Echo to get stronger.',
    'For example: Wisp Bolts leaves a water Echo. Frost Lance then uses that water Echo to make the enemy wait longer for its next turn. Her move cards say what each spell leaves and uses.',
    'Once you know a spell, try it from memory. Hold Shift when you press Space to cast. The keys stay hidden: press them in the same order and rhythm. It is 25% stronger.',
  ] },
  duelist: { who: 'duelist', face: 'smirk', title: 'HOW HE FIGHTS', pages: [
    'His plan: build Marks on an enemy, get it to 5, then spend them all at once with a finisher.',
    'His cuts say SWEEP. A needle crosses a bar. Press Q as it passes the middle mark.',
    'Each cut puts Marks on the enemy, up to 5. Hit the small gold zone in the very middle for a golden Mark. It counts as 2.',
    'Marks make the enemy worse at dodging. His finishers (Coup, Rend, Expose) use up every Mark. More Marks, bigger finisher.',
    'Some finishers show a row of keys. Press them in order before the bar runs out.',
    'When an enemy has all 5 Marks, he takes off his mask. His crits hit much harder, but he can\'t make new Marks until it goes back on.',
  ] },
  archer: { who: 'archer', face: 'grin', title: 'HOW SHE FIGHTS', pages: [
    'Her shots say HOLD. Hold Space while she draws. Let go when the arrowhead flares. If the bar has a bright notch, let go right on it.',
    'Clean releases build Steady. More Steady means more damage. A shot at full Steady is always a critical hit, then Steady starts over. A miss loses all of it.',
    'Study: a clean shot marks an enemy. If it uses its special move while she is in the fight, she learns that move after you win.',
  ] },
  healer: { who: 'healer', face: 'smile', title: 'HOW SHE FIGHTS', pages: [
    'Her skills say SONG. Her bell plays a short rhythm first. Then press Space in the same rhythm, from memory.',
    'Clean answers build Resonance. More Resonance means bigger heals.',
    'Keep her on the field when the party is hurt. You can swap her in from the bench with Swap.',
  ] },
  // the first level-up, in three parts
  lvRoll: { who: 'master', face: 'lesson', title: 'LEVELS', pages: [
    'Winning a fight gives experience (XP). Fighters on the field get all of it. The bench gets half. You keep it even if the run ends.',
    'Each level, every stat has its own chance to go up. Each fighter grows best in their own stats. At least two stats always go up.',
    'The more stats go up, the better the level: GOOD, GREAT, or PERFECT when all seven rise.',
    'Each act has a usual level. Fighters below it earn extra XP to catch up. Fighters well above it earn less.',
  ] },
  lvBonus: { who: 'master', face: 'lesson', title: 'THE BONUS', pages: [
    'Now pick one stat for a bonus. Then numbers slide past. Press Space as the bright one passes to get the most.',
    'A stat that is behind for this level can get up to +4. A stat that is already where it should be only gets +1 or +2. The list shows which is which.',
    'Use the bonus to fix a weak stat, or to push the one you care about.',
  ] },
  lvSkill: { who: 'master', face: 'impressed', title: 'NEW SKILL', pages: [
    'Some levels teach a new skill. It is in their Skills menu from the next fight. The Gate in town shows when each skill is learned.',
  ] },
};
const COACH_FACE = { mage: 'mage', duelist: 'duelist', archer: 'archer', healer: 'healer', master: 'master' };
const coachTaught = id => !!(typeof Bank !== 'undefined' && Bank.story && Bank.story['taught.' + id]);

const Coach = {
  on: null,          // { id, i, t0 }
  // start a lesson now (if it has not been taught)
  start(id) { if (this.on || !COACH[id] || coachTaught(id)) return false; this.on = { id, i: 0, t0: App.wall }; Sfx.play('uiMove'); return true; },
  // the fight waits while a lesson is up
  // (and waits for one that is due, so the first turn never starts before it)
  holds(F) { return typeof App !== 'undefined' && F === App.F && (!!this.on || !!this.due(F)); },
  // a member standing in this fight who has not been taught
  due(F) { if (!F || F.over || App.runKind === 'lesson') return null; const u = F.units.find(q => q.side === 'hero' && !q.down && COACH[q.kind] && !coachTaught(q.kind)); return u ? u.kind : null; },
  // each frame of a fight: their lesson, once the way in is over
  update(F) {
    if (this.on || F.phase !== 'gap' || (F.intro && F.t < F.intro.end + 0.6)) return;
    const k = this.due(F); if (k) this.start(k);
  },
  typed() { const L = this.page(); return Math.min(L.length, Math.floor((App.wall - this.on.t0) * 60 * textK())); },
  page() { return COACH[this.on.id].pages[this.on.i]; },
  // Space (or a click) reads on; Escape skips the rest. Every other key waits.
  key(code) {
    if (!this.on) return false;
    const go = ACT_KEYS.has(code) || code === 'Enter';
    if (code === 'Escape') { this.finish(); Sfx.play('uiBack'); return true; }
    if (!go) return true;
    if (this.typed() < this.page().length) { this.on.t0 = App.wall - 99; return true; }
    if (this.on.i < COACH[this.on.id].pages.length - 1) { this.on.i++; this.on.t0 = App.wall; Sfx.play('ui'); }
    else { this.finish(); Sfx.play('ui'); }
    return true;
  },
  finish() { Bank.story['taught.' + this.on.id] = true; Bank.save(); this.on = null; },
  // the slab: their face, the title, the page typing out, the page count and the keys
  draw(t) {
    if (!this.on) return;
    const lv = typeof LevelShow !== 'undefined' && LevelShow.on, C = COACH[this.on.id], x = lv ? 6 : 150, y = lv ? 60 : 112, w = lv ? 300 : 340, h = 92, tx = x + 80, g = UI.g;          // (over a level-up: on the left, clear of its slab)
    if (!lv) { g.save(); g.globalAlpha *= 0.55; uiBox(0, 0, AW, AH, '#05040a'); g.restore(); }
    uiSlab(x, y, w, h, { lean: 10 });
    uiPortrait(COACH_FACE[C.who] || C.who, C.face, x + 8, y + 8, 64);
    const name = C.who === 'master' ? 'THE MASTER' : KITS[C.who].name.toUpperCase();
    uiText(C.title, tx, y + 14, { color: HY.hot[2], track: 1 });
    uiText(name + '  ' + (this.on.i + 1) + '/' + C.pages.length, x + w - 16, y + 14, { color: HY.dim, align: 'right' });
    const rows = uiWrapLines(this.page(), w - 96, { color: HY.cream });
    let left = this.typed();
    rows.slice(0, 5).forEach((r, i) => { if (left <= 0) return; uiTextTint(r.slice(0, left), tx, y + 28 + i * 11, { color: HY.cream, edge: 'line' }); left -= r.length + 1; });
    if (this.typed() >= this.page().length) uiKeys([['SPACE', this.on.i < C.pages.length - 1 ? 'next' : 'got it'], ['ESC', 'skip'], ['G', 'glossary']], x + w / 2 + 10, y + h + 12);
  },
};
