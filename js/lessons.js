'use strict';
// The master's lessons (v0.20.0, docs/plan/done/08 section 3). The user: "Need a tutorial ... him learning the
// way of the blade. A tutorial fight explaining the hero's systems for combat". A sparring fight in the
// Yard against the Sparring Golem, the hero alone. The master teaches one thing at a time: the fight is held
// between turns while he speaks (a slab at the top, with his face), goes on once you've read it, and the
// lesson ends when you've done what he asked (v0.56.0: tried until passed; see LESSON_TRIES_FIRST). While a lesson wants the
// hero to act, the hero gets every turn; while it wants the golem to swing, the golem gets them, with the
// attack the lesson is about. Neither can fall until the last lesson (minHp).
// (v0.20.1) The user: "maybe don't make it required, but you get rewards for doing each of the tutorials? of
// course the first one is required but the rest can be done if they so want the rewards". So the lessons
// come in courses (LESSON_COURSES): the first, cutting and blocking, plays after the intro and can't be
// skipped; the others are in the Yard, each with a reward the first time every lesson in it is passed (not
// let go). Escape leaves an optional course.
//
// The lessons are plain data, and makeLessons(F) is the fight's script (engine.js: hold, next, move), so
// tools/check.js can play them through with the bot.

// A lesson: say (his line), mood, goal (the reminder while you do it), turn ('hero', 'golem' or null: as
// the turn clock says), move (the golem's attack on its turns), setup(F, L) (run as the lesson starts, once his line is read), and judge(F, e): 'done',
// 'fail' or nothing, for each event of the fight (and e = null once a frame). again: his line after a miss. turns: no tries, but let go after this many turns.
const LESSONS = [
  { id: 'cuts', mood: 'lesson', turn: 'hero',
    say: 'Choose Attack. Three cuts. Tap Space as each one lands.',
    goal: 'Press Space on each cut. CLEAN earns Focus.',
    again: 'Keep your eyes on the blade. Try again.',
    judge: (F, e) => e && e.type === 'actEnd' && e.act.actor.side === 'hero' && e.act.id === KITS.hero.basic
      ? (!e.act.cut && e.act.blows.every(b => b.grade === 'clean' || b.grade === 'good') ? 'done' : 'fail') : null },
  { id: 'block', mood: 'lesson', turn: 'golem', move: 'slam',
    say: 'His turn. Wait till that fist gets to you, then tap Space.',
    goal: 'Press Space at impact. CLEAN stops all damage.',
    again: 'You flinched. Wait for it.',
    judge: (F, e) => e && e.type === 'actEnd' && e.act.actor.side === 'enemy'
      ? (e.act.blows.every(b => b.key === 'act' && (b.grade === 'clean' || b.grade === 'good')) ? 'done' : 'fail') : null },
  { id: 'counter', mood: 'lesson', turn: 'golem', move: 'barrage',
    say: 'Block all three cleanly and you get a counter. Watch the hammer. That last swing comes late.',
    goal: 'Get CLEAN on all 3 blocks to counter.',
    again: 'Closer to the hit this time. Again.',
    judge: (F, e) => e && e.type === 'actEnd' && e.act.actor.side === 'enemy'
      ? (e.act.blows.every(b => b.key === 'act' && b.grade === 'clean') ? 'done' : 'fail') : null },
  { id: 'dodge', mood: 'neutral', turn: 'golem', move: 'pound',
    say: 'See that wave? Tap Shift to dodge it. You avoid the damage, but you get no counter.',
    goal: 'Press Shift as the wave arrives.',
    again: 'Shift, as the wave reaches you.',
    judge: (F, e) => e && e.type === 'actEnd' && e.act.actor.side === 'enemy'
      ? (e.act.blows.every(b => b.key === 'dodge' && (b.grade === 'clean' || b.grade === 'good')) ? 'done' : 'fail') : null },
  { id: 'focus', mood: 'lesson', turn: 'hero',
    say: 'See those dots under your HP? That\'s Focus. Clean hits and blocks fill it. Try spending some on Quick Slash.',
    goal: 'Choose Skills, then Quick Slash.',
    again: 'A skill. Skills, then Quick Slash.',
    setup: F => { const h = lessonHero(F); h.focus = Math.max(h.focus, F.costOf(MOVES.quickSlash)); },
    judge: (F, e) => e && e.type === 'actEnd' && e.act.actor.side === 'hero' ? (e.act.move.cost && !e.act.move.ult ? 'done' : 'fail') : null },
  { id: 'heat', mood: 'eyeopen', turn: null,
    say: 'Feel the hilt getting warm? Clean hits and blocks build Heat. It makes your cuts stronger. Get hit and it cools.',
    goal: 'Fill 2 Heat embers with CLEAN cuts and blocks.', turns: 8,
    judge: F => (lessonHero(F).heat >= 4 ? 'done' : null) },
  { id: 'break', mood: 'lesson', turn: null,
    say: 'Fill the stagger bar under his HP and he\'ll lose a turn. Hit him while he\'s down. It hurts more.',
    goal: 'Fill the golem\'s stagger bar to break him.', turns: 10,
    judge: F => (lessonFoe(F).broken ? 'done' : null) },
  { id: 'finish', mood: 'eyeopen', turn: null,
    say: 'Now finish it.',
    goal: 'Defeat the golem.',
    setup: F => { lessonFoe(F).minHp = 0; },
    judge: F => (F.over === 'won' ? 'done' : null) },
];
const LESSON_PRAISE = ['Good.', 'Better.', 'Like that. Every time.', 'Hm. Not bad.', 'Good. Remember it.', 'Remember that on the road.', 'Good.'];
const LESSON_LETGO = 'Close enough. The road will teach you the rest.';
// (v0.56.0) The user: "the yard lessons should not advance until the player succeeds or exits, cause then they just gotta
// restart anyway". A lesson is never let go: a miss is tried again until it is passed, and Escape leaves. Only the first
// course, the one after the intro that can't be left, still lets a lesson go, and only after LESSON_TRIES_FIRST misses,
// so no one is held there for good.
const LESSON_TRIES_FIRST = 6, LESSON_PRAISE_T = 1.3;
const lessonHero = F => F.units.find(u => u.side === 'hero');
const lessonFoe = F => F.units.find(u => u.side === 'enemy');
const lessonById = id => LESSONS.find(l => l.id === id);

// The courses. required: plays after the intro, can't be left. reward: given the first time every lesson in it
// is passed (Bank.story['lesson.' + id] remembers it). hp: the golem's health (it can't drop below a quarter
// of it until a 'finish' lesson). end: his last word, with the reward.
const LESSON_COURSES = [
  { id: 'basics', name: 'The first lesson', required: true, lessons: ['cuts', 'block'], hp: 1500,
    teaches: 'Attack timing and blocking.' },
  { id: 'counter', name: 'The counter', lessons: ['counter', 'dodge'], hp: 1500,
    teaches: 'Blocking every hit clean for a counter, and dodging.',
    reward: { embers: 15, items: { runedStone: 2 } }, end: 'That\'s the answer. Make them pay for every string.' },
  { id: 'focus', name: 'Focus and Heat', lessons: ['focus', 'heat'], hp: 1500,
    teaches: 'Spending Focus on a skill, and building Heat.',
    reward: { embers: 15, items: { emberShard: 1 } }, end: 'Feel the blade? Keep it that warm.' },
  { id: 'break', name: 'Breaking', lessons: ['break', 'finish'], hp: 900,
    teaches: 'Filling the stagger bar to break the enemy, then defeating it.',
    reward: { embers: 25, items: { ironBand: 1 } }, end: 'Broken, then finished. That\'s the whole of it.' },
];
const lessonCourse = id => LESSON_COURSES.find(c => c.id === id);
const courseLearned = c => !!Bank.story['lesson.' + c.id];
const lessonFight = c => ({ name: c.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }],
  enemies: [{ kind: 'golem', name: 'Sparring Golem', x: 452, y: FIGHT_Y, hpMax: c.hp, stats: { str: 34 } }] });

// A course's state, and the fight's script. L.phase: 'say' (his line is up and the fight held until you've
// read it), 'do' (the fight goes on), 'good' (his praise, a moment, held), 'end' (the course is over: held).
// L.clean: every lesson passed, none let go.
function makeLessons(F, course) {
  const list = course.lessons.map(lessonById);
  const L = { i: -1, phase: 'say', tries: 0, line: '', mood: 'neutral', t0: 0, goal: '', note: null, n: list.length, clean: true, log: [] };
  lessonHero(F).minHp = 1; const foe = lessonFoe(F); foe.minHp = Math.ceil(foe.hpMax * 0.25);
  const cur = () => list[L.i];
  L.begin = i => {
    L.i = i; L.tries = 0; L.turnsSeen = 0; L.note = null;
    const s = cur(); L.phase = 'say'; L.line = s.say; L.mood = s.mood; L.goal = s.goal; L.t0 = F.t;
  };
  // (setup runs once his line is read: the fight is held by then, so nothing already under way is changed by it)
  L.ack = () => { if (L.phase === 'say') { L.phase = 'do'; L.t0 = F.t; if (cur().setup) cur().setup(F, L); L.judge(null); } };
  const pass = letGo => {
    L.log.push({ i: L.i, letGo, tries: L.tries + (letGo ? 0 : 1), t: F.t });
    if (letGo) L.clean = false;
    const last = L.i === list.length - 1;
    L.line = letGo ? LESSON_LETGO : LESSON_PRAISE[(L.i + course.lessons.length) % LESSON_PRAISE.length]; L.mood = letGo ? 'sigh' : 'impressed'; L.t0 = F.t;
    if (!last) { L.phase = 'good'; return; }
    L.phase = 'end';
    if (course.end && L.clean) L.line = course.end;
  };
  // what the fight did: a lesson passed or missed
  L.judge = e => {
    if (L.phase !== 'do') return;
    const r = cur().judge(F, e);
    // (turns: a lesson with no tries, let go after this many turns of the fight)
    // (v0.56.0: no more letting go after a number of turns or tries, but in the first course)
    if (!r && e && e.type === 'actEnd' && cur().turns && course.required && ++L.turnsSeen >= cur().turns * 2) { pass(true); return; }
    if (r === 'done') pass(false);
    else if (r === 'fail' && ++L.tries >= LESSON_TRIES_FIRST && course.required) pass(true);
    else if (r === 'fail') {
      L.line = cur().again || L.line; L.mood = 'sigh'; L.note = F.t;
      // Only give timing advice for a press we actually saw on the required move.
      if (cur().id === 'cuts' || cur().id === 'block') {
        const i = e.act.blows.findIndex(b => b.grade === 'miss' || b.grade === 'wrong');
        const b = e.act.blows[i], cut = cur().id === 'cuts';
        if (b && b.grade === 'miss' && Number.isFinite(b.d) && b.d !== 0) {
          const which = cut ? ['First cut', 'Second cut', 'Third cut'][i] : 'Block';
          L.line = which + (b.d < 0 ? ' was early. Wait for contact.' : ' was late. Press a little sooner.');
        } else if (!cut) L.line = 'Watch his fist as it comes down.';
      }
    }
  };
  L.tick = () => { if (L.phase === 'good' && F.t >= L.t0 + LESSON_PRAISE_T) L.begin(L.i + 1); L.judge(null); };
  // the script (engine.js)
  L.hold = () => L.phase !== 'do';
  L.next = () => { const s = L.phase === 'do' && cur(); return s && s.turn ? (s.turn === 'hero' ? lessonHero(F) : lessonFoe(F)) : null; };
  L.move = (F, u) => { const s = L.phase === 'do' && cur(); return s && s.turn === 'golem' && s.move ? s.move : null; };
  L.begin(0);
  return L;
}

// The lessons in the game: the fight, the slab, the keys, the reward.
const Tutorial = {
  L: null, course: null, from: 'street', first: false, paid: null,
  // from: where it goes after ('street' after the intro; 'yard' when started there)
  start(id, from) {
    const c = this.course = lessonCourse(id);
    this.from = from || 'street'; this.first = c.required && !Bank.story.tutorial; this.paid = null;
    const def = FIGHTS.lesson = lessonFight(c); App.fight = 'lesson'; App.runKind = 'lesson'; App.overAt = 0;
    beginFight(def, 7, {});
    App.F.pouch = pouchFill(App.F.mods);
    this.L = App.F.script = makeLessons(App.F, c);
    this.shown = -1; this.said = null; this.lt0 = App.wall;
  },
  leavable() { return !!this.course && (!this.course.required || this.from === 'yard'); },          // (v0.56.0)
  on() { return App.runKind === 'lesson' && this.L && App.F && App.F.script === this.L; },
  // each frame, before the view takes the fight's events
  update(F) {
    if (!this.on()) return;
    for (const e of F.events) this.L.judge(e);
    this.L.tick();
    if (F.t < this.speakAt(F)) { this.lt0 = App.wall; return; }          // (v0.34.0) his words wait for the way in, and a breath after it
    const L = this.L, key = L.i + ':' + L.phase + ':' + L.line;
    if (key !== this.shown) { const said = L.i + ':' + L.line, read = said === this.said && L.phase === 'do'; this.said = said; this.shown = key; if (!read) this.lt0 = App.wall;          // (2026-12-23: read already, it typed itself out all over again as the fight went on)
      if (L.phase !== 'do' || L.note) Sfx.play('uiMove'); }
    // the course is over: the reward, the first time every lesson in it was passed
    if (L.phase === 'end' && !this.paid) {
      const c = this.course, R = c.reward;
      this.paid = { got: !!(R && L.clean && !courseLearned(c)), clean: L.clean };
      if (L.clean) Bank.story['lesson.' + c.id] = true;
      if (c.required) { Bank.story.tutorial = true; delete Bank.story.firstLessonPending; }
      if (this.paid.got) { Bank.embers += R.embers || 0; for (const k in R.items || {}) Bank.add(k, R.items[k]); Sfx.play('ui'); }
      Bank.save();
    }
  },
  // (v0.34.0) when he starts to speak: about a second after the way into the fight has settled
  speakAt(F) { return F.intro ? F.intro.end + 1 : 0; },
  words() { return keyWords(this.L.line); },
  typed() { return Math.min(this.words().length, Math.floor((App.wall - this.lt0) * 46 * textK())); },
  // Space reads on (only while the fight is held: otherwise it's a press in the fight); at the end, Space
  // leaves. Escape leaves an optional course.
  key(code) {
    if (!this.on()) return false;
    if (code === 'Escape') return false;          // (2026-12-10) Escape is always Options: a course is stopped there (Stop the lesson)          // (v0.56.0: the first course can be left when it is replayed in the Yard)
    const L = this.L, F = App.F, go = ACT_KEYS.has(code) || code === 'Enter';
    if (go && F.t < this.speakAt(F)) return true;          // (v0.34.0) a key held over from the cutscene skips nothing
    if (!go || F.phase !== 'gap' && !F.over) return false;
    if (L.phase === 'say' || (L.phase === 'end' && !F.over)) {
      if (this.typed() < this.words().length) this.lt0 = App.wall - 99;
      else if (L.phase === 'say') { L.ack(); Sfx.play('ui'); }
      else this.done();
      return true;
    }
    return false;
  },
  // out of the Yard: after the first lesson, the master's word (and the street); otherwise back where it began
  done() {
    const first = this.first && this.L.phase === 'end', from = this.from;
    this.L = null; this.course = null; App.runKind = null;          // (v0.57.1: the course too, or holding Space never sped up a fight again)
    const out = () => Town.open(from === 'yard' ? 'yard' : 'street', from === 'yard');
    if (first) Cutscene.play('lessonsDone', out); else out();
  },
  // During play the goal stays above the menu. Only a held lesson gets the full speech panel.
  draw(t) {
    if (!this.on()) return;
    const L = this.L, F = App.F, x = 8, y = 44, w = 312, h = 76, tx = x + 80, held = F.phase === 'gap' && L.phase === 'say';
    const c = this.course, end = L.phase === 'end', s0 = this.speakAt(F) - 0.3, hide = !F.intro ? 0 : !uiMotion() ? (F.t < s0 ? 1 : 0) : 1 - easeOut((F.t - s0) / 0.3);
    if (hide >= 1) return;
    if (L.phase === 'do') {
      const goal = keyWords(L.goal), retry = L.tries ? keyWords(L.line) : '';
      const room = Menu.mode && Menu.cardAt >= App.wall - 0.1 ? Menu.cardTop - 5 : 110;
      const tall = retry && room >= 90, h = tall ? 46 : 40, y = Math.min(44, room - h);
      if (y < 22) {
        uiSlab(10, 21, uiTextW(goal) + 24, 16, { lean: 5 });
        uiText(goal, 20, 32, { color: HY.gold });
      } else {
        uiSlab(12, y, 300, h, { lean: 8 });
        uiPortrait('master', L.mood, 20, y + (h - 32) / 2, 32);
        uiNameTag('THE MASTER', 64, y + 13);
        uiText(c.name.toUpperCase() + '   ' + (L.i + 1) + '/' + L.n, 300, y + 12, { color: HY.dim, align: 'right' });
        if (tall) uiText(retry, 64, y + 26, { color: HY.cream });
        uiText(goal, 64, y + h - 7, { color: HY.gold });
      }
      return;
    }
    UI.g.save(); UI.g.translate(-Math.round(hide * (x + w + 20)), 0);
    this.drawSlab(t, L, F, x, y, w, h, tx, held, c, end);
    UI.g.restore();
  },
  drawSlab(t, L, F, x, y, w, h, tx, held, c, end) {
    uiSlab(x, y, w, h, { lean: 10 });
    uiPortrait('master', L.mood, x + 8, y + 6, 64);
    uiNameTag('THE MASTER', tx, y + 13);
    uiText(c.name.toUpperCase() + '  ' + Math.min(L.i + 1, L.n) + '/' + L.n, x + w - 18, y + 13, { color: HY.dim, align: 'right' });
    const rows = uiWrapLines(this.words(), w - 100, { color: HY.cream });
    let left = this.typed();
    rows.slice(0, 3).forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), tx, y + 26 + i * 11, { color: HY.cream, edge: 'line' }); left -= r.length + 1; });
    // the end: the reward, or why there's none
    if (end && this.paid) {
      const R = c.reward, P = this.paid;
      const what = R ? [R.embers ? R.embers + ' embers' : ''].concat(Object.keys(R.items || {}).map(k => (R.items[k] > 1 ? R.items[k] + ' ' : '') + ITEMS[k].name)).filter(Boolean).join(', ') : '';
      const words = !R ? (P.clean ? 'Learned.' : 'Done.') : P.got ? 'Reward: ' + what : P.clean ? 'Learned. The reward was already given.' : 'No reward: every lesson must be passed.';
      uiText(words, tx, y + h - 8, { color: P.got ? HY.gold : HY.dim, edge: 'line' });
    }
    const typedAll = this.typed() >= this.words().length;
    if ((held || (end && !F.over && F.phase === 'gap')) && typedAll) uiKeys([['SPACE', end ? 'leave' : 'next']].concat(this.leavable() ? [['ESC', 'stop the lesson']] : []), x + w / 2 + 10, y + h + 12);
  },
};

if (typeof CUTSCENES !== 'undefined') CUTSCENES.lessonsDone = [
  { pic: 'intro-yard', desc: 'A walled training yard at dawn: an old sword master, arms folded; the young swordsman facing a stone training golem.',
    lines: [{ who: 'master', mood: 'impressed', text: "Good. Off you go." },
      { who: 'hero', mood: 'half', text: "You're letting me go?" },
      { who: 'master', mood: 'lesson', text: "I saw your bag by the gate." },
      { who: 'master', mood: 'neutral', text: "If it gets dark before you reach the shrine, turn round." },
      { who: 'hero', mood: 'worried', text: "You won't come after me this time?" },
      { who: 'master', mood: 'lesson', text: 'No. If you fall, the ember will bring you home.' },
      { who: 'master', mood: 'neutral', text: "Come back to the Yard tomorrow, would you? We still have to fix that backhand." },
      { who: 'hero', mood: 'half', text: 'I\'ll be here.' }] },
];
