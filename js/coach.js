'use strict';
// (v0.59.0) Short lessons the first time something new comes up. The user: "when a new party member is introduced
// the tutorial should explain how they play so you dont need to explain it in the skill description", and "make the
// leveling system have a tutorial too to explain each part".
// (v0.61.0) The user: "Attack / Skills / Items (whatever else) / Ultimate (all of these explained in the tutorial,
// gravecaller style (for all tutorials) where they can do a grey out and highlight what the player needs to look at so
// it can be explained)", "'clean' vs 'perfect' needs to be defined and his tutorial when hes introduced needs to really
// hammer home how his kit works", and "the level up screen as a whole can be reworked and build the tutorial around the
// rework". So a page can point at something (at): the screen goes dark round it, a gold frame marks it, and the slab
// sits beside it. A page can carry a small picture (pic) of the timing bars.
//  - The command menu and the timing grades: at the first menu of any fight (the Yard's first lesson too).
//  - A party member's lesson: at their first turn (the menu open, so it can point at their skills and gauges). With
//    Auto on there is no menu, so it plays between turns instead (the fight is held: engine.js asks Coach.holds).
//  - The level lessons play over the first level-up, pointing at each part of the slab (LevelShow.rect).
// Each plays once (Bank.story['taught.' + id]). The glossary keeps every page to read again (How to play).
// Plain words (docs/plan/14-writing-style.md): short, direct, one idea a page.
//
// A page: a string, or { say, at, pic, need }. at: 'menuBox', 'menu:<command id>', 'party:<kind>' (their row of the
// party panel), 'gauge:<kind>' (the diamonds under their health), 'lv:<part>'. pic: 'grades' or 'sweep'. need(): the
// page is left out when it says false (a command that isn't there).

const COACH = {
  // the command menu, at the first menu of all
  menu: { who: 'master', face: 'lesson', title: 'THE COMMANDS', pages: [
    { say: 'On your turn, this menu opens. Arrow keys move, Space picks, Esc goes back. You can click it too.', at: 'menuBox' },
    { say: 'ATTACK: their basic move. It costs nothing, so you can always use it.', at: 'menu:attack' },
    { say: 'SKILLS: their special moves. Most cost Focus, the small embers under their health.', at: 'menu:skills' },
    { say: 'ITEMS: use something from the pouch on anyone in the party. The number is how many are left.', at: 'menu:items' },
    { say: 'MORE: Swap in someone from the bench, Brace to take less damage, or Analyze an enemy. Analyze is free.', at: 'menu:more' },
    { say: 'The bottom row is their ULTIMATE, their strongest move. It costs no Focus. It is ready when the ring by their health is full.', at: 'menu:ult', need: () => !!Menu.cellOf('ult') },
  ] },
  // the timing grades, right after
  grades: { who: 'master', face: 'lesson', title: 'TIMING', pages: [
    { say: 'Every attack asks for a press. Press Space as each hit lands. Each press gets a grade.', pic: 'grades' },
    { say: 'CLEAN: right on time. The most damage, and it earns Focus. GOOD: a little early or late. Normal damage.', pic: 'grades' },
    { say: 'MISS: far off, or the wrong key. Half damage. The hit still happens.', pic: 'grades' },
    { say: 'Enemies attack too. Press Space as each of their hits lands to block. A CLEAN block takes no damage. GOOD takes half.', pic: 'grades' },
    { say: 'Block every hit of an attack CLEAN and you hit back right away. That is a counter.', pic: 'grades' },
    { say: 'Each skill says how to press it: PRESS, CAST, SWEEP, HOLD, SONG or KEYS. Each new fighter shows you theirs.', at: 'menu:skills' },
  ] },
  // (v0.62.0) the first time an ultimate is ready
  ultReady: { who: 'master', face: 'eyeopen', title: 'ULTIMATE', pages: [
    { say: 'Their ultimate is READY. It costs no Focus. It has its own gauge instead.', at: 'menu:ult' },
    { say: 'This ring is the gauge. When it is full, the ultimate can be used. Using it empties the ring.', at: 'ring:turn' },
    { say: 'Each fighter fills it in their own way. The ring keeps its charge from fight to fight on a run.', at: 'ring:turn' },
    'At the Gate, under Ultimate charge, you can see how each one fills it. They learn more ways by fighting.',
  ] },
  mage: { who: 'mage', face: 'happy', title: 'HOW SHE FIGHTS', pages: [
    { say: 'Her skills say CAST. Keys like Q, W, E and R show up around her book. Press each key when its rune flares.', at: 'menu:skills' },
    { say: 'Each key gets a grade, like a cut: CLEAN, GOOD or MISS. Better timing makes a stronger spell.', pic: 'grades' },
    { say: 'A wrong key makes the spell weaker, but it still goes off. Keep pressing.', pic: 'grades' },
    { say: 'Cast with every key in time and she keeps an Echo of that element. Echoes are the diamonds under her health. She holds up to 4.', at: 'gauge:mage' },
    { say: 'Some spells use an Echo to get stronger. Wisp Bolts leaves a water Echo. Frost Lance uses it to push the enemy\'s next turn back.', at: 'gauge:mage' },
    { say: 'Each spell\'s card says what Echo it leaves and what it uses. Read it before you cast.', at: 'menu:skills' },
  ] },
  duelist: { who: 'duelist', face: 'smirk', title: 'HOW HE FIGHTS', pages: [
    'His plan has three steps. Build Marks on an enemy. Get it to 5 Marks. Then spend them all at once with a finisher.',
    { say: 'Most of his cuts say SWEEP. A needle runs across a bar. Press Q while the needle is inside the middle band.', pic: 'sweep' },
    { say: 'Inside the band is CLEAN. A CLEAN cut puts a Mark on the enemy. Each move\'s card says which cuts leave one.', pic: 'sweep' },
    { say: 'The tiny gold zone in the very middle is PERFECT. A PERFECT cut puts on a golden Mark. It counts as 2.', pic: 'sweep' },
    { say: 'Outside the band is GOOD or MISS. The cut still hits, but it leaves no Mark.', pic: 'sweep' },
    'Marks show under the enemy\'s health, up to 5. Each Mark makes the enemy worse at dodging.',
    { say: 'His finishers (Coup, Rend, Expose) say KEYS. A row of keys shows up over him. Press them in order before the bar runs out.', at: 'menu:skills' },
    'A finisher uses up every Mark on that enemy. More Marks make a bigger finisher. Golden Marks hit even harder.',
    'At 5 Marks he takes off his mask. For a few turns his crits hit much harder, but he can\'t make new Marks.',
    'So: SWEEP cuts build Marks. Aim for the middle. At 5 Marks, use a finisher. Then start again.',
  ] },
  archer: { who: 'archer', face: 'grin', title: 'HOW SHE FIGHTS', pages: [
    { say: 'Her shots say HOLD. Hold Space while she draws. Let go when the arrowhead flares.', at: 'menu:skills' },
    'If the bar has a bright notch, let go right on it. Letting go too late is a MISS.',
    { say: 'CLEAN releases build Steady: the diamonds under her health. More Steady means more damage.', at: 'gauge:archer' },
    { say: 'A shot at full Steady is always a critical hit. Then Steady starts over. A MISS loses all of it.', at: 'gauge:archer' },
    'Study: a CLEAN shot marks an enemy. If it uses its special move while she is in the fight, she learns that move after you win.',
  ] },
  healer: { who: 'healer', face: 'smile', title: 'HOW SHE FIGHTS', pages: [
    { say: 'Her skills say SONG. Her bell plays a short rhythm first. Then press Space in the same rhythm, from memory.', at: 'menu:skills' },
    { say: 'CLEAN answers build Resonance: the diamonds under her health. More Resonance means bigger heals.', at: 'gauge:healer' },
    { say: 'Keep her on the field when the party is hurt. You can bring her in from the bench with Swap, under More.', at: 'menu:more' },
  ] },
  // (v0.70.4) bonds, at the first fight after they begin (area 2's first campfire)
  // (v0.77.0, plan 27) the first time one of the party has Burn 2 in area 2
  burn: { who: 'mage', face: 'worried', title: 'BURN', pages: [
    'Burn stacks up to 3. Each one hurts more at the start of their turn.',
    'Swap them out to the bench. They come back with no Burn.',
  ] },
  bonds: { who: 'mage', face: 'happy', title: 'BONDS', pages: [
    'Every pair in the party has a bond. It grows when those two fight together and go through events together.',
    'A won fight with both of them on the field gives 1 bond point. An elite gives 2. A boss gives 3. Every event gives 1 to each pair in the party.',
    'Points raise the rank of a bond, from 1 to 5. Each rank gives both of them a boost while they are on the field together.',
    'Rank 1: both start fights with 1 more Focus. Rank 2: their ultimate rings fill 10% faster. Rank 3: 2 more Focus. Rank 4: 20% faster.',
    'A fighter with more than one bond on the field uses their best one. The boosts do not add up.',
    'Ranks 1, 3 and 5 each open a bond talk at a rest. The talk at rank 5 teaches the two of them a PAIR MOVE: one big attack done together.',
    'On the map, the pips next to each name show their bond rank with the hero.',
  ] },
  // the first level-up, in three parts, each pointing at its piece of the slab
  lvRoll: { who: 'master', face: 'lesson', title: 'LEVELS', pages: [
    { say: 'Winning a fight gives experience (XP). Fighters on the field get all of it. The bench gets half. You keep it even if the run ends.', at: 'lv:xp' },
    { say: 'Fill the bar and they reach the next level.', at: 'lv:level' },
    { say: 'Each level, every stat gets its own roll. A stat that wins its roll goes up by 1 to 3. The rest stay the same.', at: 'lv:stats' },
    { say: 'Each fighter grows best in their own stats. At least two stats always go up.', at: 'lv:gain' },
    { say: 'The more stats go up, the better the level: GOOD, GREAT, or PERFECT when all seven rise.', at: 'lv:tier' },
    'Each act has a usual level. Fighters below it earn extra XP to catch up. Fighters well above it earn less.',
  ] },
  lvBonus: { who: 'master', face: 'lesson', title: 'THE BONUS', pages: [
    { say: 'Now pick one stat for a bonus. Next to each stat it says "up to +" a number. That is the most it can get.', at: 'lv:bonus' },
    { say: 'Then a wheel of numbers slides past a marker. Most of them are small. Only one is bright, and the bright one is that "up to" number.', at: 'lv:wheel' },
    { say: 'Press Space as the bright number passes the marker to get it. Miss, and you get the number under the marker instead.', at: 'lv:wheel' },
    { say: 'A stat that is behind for this level has a +4 as its bright number. A stat that is already where it should be has a +2. HP gets ten times as much.', at: 'lv:bonus' },
    'Use the bonus to fix a weak stat, or to push the one you care about.',
  ] },
  lvSkill: { who: 'master', face: 'impressed', title: 'NEW SKILL', pages: [
    { say: 'Some levels teach a new skill. It is in their Skills menu from the next fight. The Gate in town shows when each skill is learned.', at: 'lv:skill' },
  ] },
};
const COACH_FACE = { mage: 'mage', duelist: 'duelist', archer: 'archer', healer: 'healer', master: 'master' };
const coachTaught = id => !!(typeof Bank !== 'undefined' && Bank.story && Bank.story['taught.' + id]);
// the grade words, in their colours, as the lessons say them
const COACH_TINT = ELEM_TINT.concat([[/\b(?:CLEAN|GOOD|MISS|PERFECT)\b/g, w => ({ CLEAN: '#ffe08c', GOOD: '#ffb060', MISS: '#ff7a6a', PERFECT: '#fff4c8' })[w]]]);

// Where a page points: [x, y, w, h] in UI pixels, or null when that thing isn't on the screen.
function coachRect(at) {
  if (!at) return null;
  const [k, p] = at.split(':');
  if (k === 'menuBox') { if (Menu.mode !== 'main') return null; const b = Menu.box(); return [b.x, b.y, b.w, b.h]; }
  if (k === 'menu') return Menu.cellOf(p);
  if (k === 'lv') return typeof LevelShow !== 'undefined' && LevelShow.on ? LevelShow.rect(p) : null;
  if (k === 'party' || k === 'gauge' || k === 'ring') {
    const F = App.F; if (!F) return null;
    const want = p === 'turn' && F.turn ? F.turn.kind : p;
    const hs = F.units.filter(q => q.side === 'hero'), i = hs.findIndex(u => u.kind === want); if (i < 0) return null;
    const y = AH - 36 - PARTY_ROW * (hs.length - 1 - i);
    const u = hs[i], n = u.echoMax || u.steadyMax || u.chimeMax || 4;          // (the diamonds: centred on y + 12, 9 apart from x 100)
    if (k === 'ring') return [153, y - 5, 15, 15];          // (v0.62.0) the ultimate's gauge (main.js odRing)
    return k === 'party' ? [4, y - 9, 150, 24] : [96, y + 8, (n - 1) * 9 + 9, 9];
  }
  return null;
}

const Coach = {
  on: null,          // { id, i, t0, f0, pages }
  // start a lesson now (if it has not been taught)
  start(id) {
    if (this.on || !COACH[id] || coachTaught(id)) return false;
    const pages = COACH[id].pages.map(p => (typeof p === 'string' ? { say: p } : p)).filter(p => !p.need || p.need());
    this.on = { id, i: 0, t0: App.wall, f0: App.wall, pages }; Sfx.play('uiMove'); return true;
  },
  // the fight waits while a lesson is up (and, with Auto on, for a member's lesson that is due)
  holds(F) { return typeof App !== 'undefined' && F === App.F && (!!this.on || (!!App.auto && !!this.due(F))); },
  // a member standing in this fight who has not been taught
  due(F) { if (!F || F.over || App.runKind === 'lesson') return null; const u = F.units.find(q => q.side === 'hero' && !q.down && COACH[q.kind] && !coachTaught(q.kind)); return u ? u.kind : null; },
  // each frame of a fight: the menu and timing first, then each member at their first turn
  update(F) {
    if (this.on || !F || F.over || (F.intro && F.t < F.intro.end + 0.6)) return;
    const T = F.turn;
    if (this.quiet) { if (F.phase === 'menu') return; this.quiet = false; }          // (v0.83.0) after Esc, no next lesson until this menu closes
    if (!App.auto && F.phase === 'menu' && Menu.mode === 'main' && T && T.side === 'hero') {
      if (this.start('menu') || this.start('grades')) return;
      if (F.odOn && KITS[T.kind].ult && T.od >= OD_MAX && this.start('ultReady')) return;          // (v0.62.0)
      if (Bank.story.bonds && typeof Run !== 'undefined' && Run.s && (Run.s.act || 1) > 3 && App.runKind !== 'lesson' && this.start('bonds')) return;          // (v0.70.4)
      if (typeof Run !== 'undefined' && Run.s && (Run.s.act || 1) > 3 && App.runKind !== 'lesson' && (F.bench || []).length && F.units.some(q => q.side === 'hero' && q.fx && q.fx.burn && q.fx.burn.k >= 2) && this.start('burn')) return;          // (v0.77.0)
      if (App.runKind !== 'lesson' && T.kind !== 'hero') this.start(T.kind);
      return;
    }
    if (App.auto && F.phase === 'gap') { const k = this.due(F); if (k) this.start(k); }
  },
  page() { return this.on.pages[this.on.i]; },
  typed() { return Math.min(this.page().say.length, Math.floor((App.wall - this.on.t0) * 60 * textK())); },
  // Space (or a click) reads on; Escape skips the rest. Every other key waits.
  key(code) {
    if (!this.on) return false;
    const go = ACT_KEYS.has(code) || code === 'Enter';
    if (code === 'Escape') { this.finish(); this.quiet = true; Sfx.play('uiBack'); return true; }
    if (!go) return true;
    if (this.typed() < this.page().say.length) { this.on.t0 = App.wall - 99; return true; }
    if (this.on.i < this.on.pages.length - 1) { this.on.i++; this.on.t0 = App.wall; Sfx.play('ui'); }
    else { this.finish(); Sfx.play('ui'); }
    return true;
  },
  finish() { Bank.story['taught.' + this.on.id] = true; Bank.save(); this.on = null; },
  // the dark round the spotlight: four boxes, leaving the window clear
  sheet(x, y, w, h, a) {
    const g = UI.g, c = '#05040a';
    g.save(); g.globalAlpha *= a;
    uiBox(0, 0, AW, Math.max(0, y), c); uiBox(0, y + h, AW, Math.max(0, AH - y - h), c);
    uiBox(0, y, Math.max(0, x), h, c); uiBox(x + w, y, Math.max(0, AW - x - w), h, c);
    g.restore();
  },
  // the window's gold frame: a thin line, and corners that breathe
  frame(x, y, w, h, t) {
    const g = UI.g, c = HY.gold, hot = '#fff4c8', s = 5 + Math.round((Math.sin(t * 4) + 1) * 1.5);
    g.save(); g.globalAlpha *= 0.55;
    uiBox(x, y - 1, w, 1, c); uiBox(x, y + h, w, 1, c); uiBox(x - 1, y, 1, h, c); uiBox(x + w, y, 1, h, c);
    g.restore();
    // the corners: an L at each, pointing in
    uiBox(x - 2, y - 2, s, 2, hot); uiBox(x - 2, y - 2, 2, s, hot);
    uiBox(x + w - s + 2, y - 2, s, 2, hot); uiBox(x + w, y - 2, 2, s, hot);
    uiBox(x - 2, y + h, s, 2, hot); uiBox(x - 2, y + h - s + 2, 2, s, hot);
    uiBox(x + w - s + 2, y + h, s, 2, hot); uiBox(x + w, y + h - s + 2, 2, s, hot);
  },
  // the slab: their face, the title, the page typing out, a picture, the page count and the keys
  draw(t) {
    if (!this.on) return;
    const g = UI.g, C = COACH[this.on.id], P = this.page(), lv = typeof LevelShow !== 'undefined' && LevelShow.on;
    const R = coachRect(P.at), w = 320, h = P.pic ? 136 : 92, fade = clamp((App.wall - this.on.f0) / 0.2, 0, 1);
    g.save(); g.globalAlpha *= fade;
    if (R) { const pad = 3, rx = R[0] - pad, ry = R[1] - pad, rw = R[2] + pad * 2, rh = R[3] + pad * 2; this.sheet(rx, ry, rw, rh, 0.78); this.frame(rx, ry, rw, rh, t); }
    else { g.globalAlpha *= lv ? 0.45 : 0.6; uiBox(0, 0, AW, AH, '#05040a'); }
    g.restore();
    // the slab beside the window: across from it, or over or under it when the window is wide
    let x, y;
    if (R) {
      const cx = R[0] + R[2] / 2, cy = R[1] + R[3] / 2;
      if (R[2] > AW * 0.55) { x = AW / 2 - w / 2; y = cy > AH / 2 ? R[1] - h - 22 : R[1] + R[3] + 12; }
      else { x = cx > AW / 2 ? R[0] - w - 18 : R[0] + R[2] + 18; y = cy - h / 2; }
      x = Math.round(clamp(x, 6, AW - w - 6)); y = Math.round(clamp(y, 30, AH - h - 22));
    } else if (lv) { x = 6; y = 60; }
    else { x = AW / 2 - w / 2 + 10; y = P.pic ? 88 : 112; }
    const tx = x + 80;
    uiSlab(x, y, w, h, { lean: 10 });
    uiPortrait(COACH_FACE[C.who] || C.who, C.face, x + 8, y + 8, 64);
    const name = C.who === 'master' ? 'THE MASTER' : KITS[C.who].name.toUpperCase();
    uiText(C.title, tx, y + 14, { color: HY.hot[2], track: 1 });
    uiText(name + '  ' + (this.on.i + 1) + '/' + this.on.pages.length, x + w - 16, y + 14, { color: HY.dim, align: 'right' });
    const rows = uiWrapLines(P.say, w - 96, { color: HY.cream });
    let left = this.typed();
    rows.slice(0, 5).forEach((r, i) => { if (left <= 0) return; uiTextTint(r.slice(0, left), tx, y + 28 + i * 11, { color: HY.cream, edge: 'line' }, COACH_TINT); left -= r.length + 1; });
    if (P.pic) this.pic(P.pic, x + 24, y + 86, w - 48, t);
    if (this.typed() >= P.say.length) uiKeys([['SPACE', this.on.i < this.on.pages.length - 1 ? 'next' : 'got it'], ['ESC', 'skip'], ['G', 'glossary']], x + w / 2 + 10, y + h + 12);
  },
  // (v0.61.0) the timing bars, drawn small: a needle sweeps across and the zone it is in lights up
  pic(kind, x, y, w, t) {
    const sweep = kind === 'sweep';
    // zones, left to right: [share of the bar, grade]
    const Z = sweep ? [[0.24, 'MISS'], [0.17, 'GOOD'], [0.18, 'CLEAN'], [0.17, 'GOOD'], [0.24, 'MISS']] : [[0.22, 'MISS'], [0.18, 'GOOD'], [0.2, 'CLEAN'], [0.18, 'GOOD'], [0.22, 'MISS']];
    const COL = { MISS: ['#3a1a22', '#ff7a6a'], GOOD: ['#5a3414', '#ffb060'], CLEAN: ['#7a6020', '#ffe08c'] };
    const by = y + 12, bh = 7, nx = x + Math.round(w * (0.5 + 0.48 * Math.sin(t * 1.7))), gold = sweep ? [x + Math.round(w / 2) - 2, 5] : null;
    const inGold = !!gold && nx >= gold[0] && nx < gold[0] + gold[1];
    uiBox(x - 1, by - 1, w + 2, bh + 2, '#0a0607');
    let at = x;
    Z.forEach(([s, grade], i) => {
      const zw = i === Z.length - 1 ? x + w - at : Math.round(w * s), here = !inGold && nx >= at && nx < at + zw;
      uiBox(at, by, zw, bh, here ? COL[grade][1] : COL[grade][0]);
      uiText(grade, at + zw / 2, by + bh + 11, { color: here ? COL[grade][1] : HY.dim, align: 'center' });
      at += zw;
    });
    if (gold) {
      uiBox(gold[0], by, gold[1], bh, inGold ? '#ffffff' : '#ffd27a');
      uiBox(gold[0] + 2, by - 4, 1, 3, '#ffd27a');
      uiText('PERFECT', gold[0] + 2, by - 6, { color: inGold ? '#ffffff' : '#ffd27a', align: 'center', edge: 'line' });
      // what each leaves: a Mark for clean, a golden one (worth 2) for perfect
      uiText('CLEAN = 1 Mark     PERFECT = golden Mark (counts as 2)', x + w / 2, by + bh + 23, { color: HY.body, align: 'center' });
    } else uiText('MISS: half damage    GOOD: normal    CLEAN: x1.5 damage + Focus', x + w / 2, by + bh + 23, { color: HY.body, align: 'center' });
    // the needle
    uiBox(nx, by - 3, 1, bh + 6, '#ffffff'); uiBox(nx - 1, by - 3, 3, 1, '#ffffff');
  },
};
