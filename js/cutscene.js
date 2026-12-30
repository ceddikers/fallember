'use strict';
// Cutscenes (v0.19.0, docs/plan/done/08). The user: "maybe a cutscene? with a pixel art piece i can generate,
// can be displayed when meeting her?" A cutscene is a few panels, each one of the user's generated
// pictures (scene.cs.NAME, from docs/look/cutscenes/ by tools/mkcutscenes.py into js/cutscenes-data.js)
// shown full screen between black bars, with one to three lines each under it, each line with the talk face
// of whoever says it (js/portraits.js), or none for the narrator. The text types out; Space (or a click)
// shows the rest of it, then goes on; Escape skips the whole cutscene. A picture not made yet is a dark
// stand-in with its name and what it is to show, so every cutscene can be played before its art exists.
//
// A line: { who, mood, text, name } (who: a row of the talk faces; name: what to call them, if not
// CUTSCENE_NAMES[who]). A panel: { pic, desc, lines }.

const CUTSCENE_NAMES = castTags({ master: 'THE SPARRING MASTER' });
// (the lines are a first draft: the story is the user's, docs/plan/done/08 section 1)
const CUTSCENES = {
  intro: [
    { pic: 'intro-wound', desc: 'Endless mountains at dusk; far above the highest peak, a burning tear in the sky. A lone swordsman looks up at it.',
      lines: [{ text: 'We used to sit up on the roof and watch the embers fall out of that hole in the sky. I had to hang on to the back of his shirt.' },
        { text: 'He\'d lean way out to see where they landed. As soon as we heard the monsters coming down the mountain, we\'d run inside.' },
        { text: 'Every year somebody went up there to try and close it. I never saw any of them come home.' }] },
    { pic: 'intro-ember', desc: 'Close on his hands on the blade; a living ember glows in its guard, fire running along the steel.',
      lines: [{ text: 'The first time he tried, the old man went after him. This time he gave him a sword with a live ember. If he fell, it\'d bring him home.' },
        { who: 'hero', mood: 'determined', text: 'Wait. Then I can just go back up. As many times as it takes.' }] },
    { pic: 'intro-yard', desc: 'A walled training yard at dawn: an old sword master, arms folded; the young swordsman facing a stone training golem.',
      lines: [{ who: 'master', mood: 'sigh', text: 'Could you hold it the right way round first?' },
        { who: 'master', mood: 'lesson', text: 'Go on. The golem\'s been bored all week.' },
        { who: 'hero', mood: 'half', text: 'Yes, master.' }] },
  ],
  shrine: [
    { pic: 'shrine', desc: 'A stone shrine on the cliff road at sunset; Duskwings dive at it; inside, a girl mage holds up an open spell book, frost bursting from its pages.',
      lines: [{ text: 'Someone\'s yelling inside the shrine, and there\'s Duskwings diving at the door.' },
        { who: 'mage', mood: 'determined', friends: { hero: 'recoil' }, text: "One at a time! I can't aim at both of you!" }] },
  ],
  shrineAfter: [
    { pic: 'shrine-together', desc: 'The swordsman and the girl mage back to back on the cliff road at sunset, his blade burning, her book open; the Duskwings scatter.',
      lines: [{ who: 'mage', mood: 'surprised', name: 'THE GIRL', friends: { hero: 'look' }, cueWord: "eye", text: 'Did you see the huge one? You got her right across the eye, and she just flew off!' },
        { who: 'hero', mood: 'neutral', text: '...I saw.' },
        { who: 'mage', mood: 'surprised', name: 'THE GIRL', text: 'Oh. Right. Thanks for helping me! Where are you headed?' },
        { who: 'hero', mood: 'neutral', text: 'Up the road. All the way to the top.' },
        { who: 'mage', mood: 'surprised', name: 'THE GIRL', text: "You mean up to the hole?" },
        { who: 'hero', mood: 'neutral', text: "Yeah." },
        { who: 'mage', mood: 'happy', name: 'THE GIRL', text: "Can I come? I've been trying to draw it for weeks. The clouds keep getting in the way.", friends: { hero: 'tilt' }, cueWord: 'draw' },
        { who: 'hero', mood: 'surprised', text: "You came all this way on your own?" },
        { who: 'mage', mood: 'neutral', name: 'THE GIRL', text: "Well, I can do magic. Usually I hit what I'm aiming at." },
        { who: 'hero', mood: 'deadpan', text: "You got the wall.", friends: { mage: 'duck' }, cueWord: 'wall' },
        { who: 'mage', mood: 'flustered', name: 'THE GIRL', text: "There was one on it!" },
        { who: 'hero', mood: 'half', text: "And on the steps?", friends: { mage: 'recoil' }, cueWord: 'steps' },
        { who: 'mage', mood: 'worried', name: 'THE GIRL', text: "Oh no. Did you fall?" },
        { who: 'hero', mood: 'half', text: "No. My boot's stuck.", friends: { mage: 'bow' }, cueWord: 'boot' },
        { who: 'mage', mood: 'determined', name: 'THE GIRL', text: "Don't pull! Here, let me.", friends: { hero: 'look' }, cueWord: 'Here' },
        { who: 'mage', mood: 'happy', text: "There. I'm Sophie, by the way." },
        { who: 'hero', mood: 'half', text: "{hero}. Come on, I'll show you a good spot." },
        { who: 'mage', mood: 'happy', friends: { hero: 'look' }, cueWord: 'Wait', text: "For drawing? Wait up!" }] },
  ],
};

// (plan 41) the animated scenes, by id; each js/scene-*.js adds its own with Object.assign(ANIM_SCENES, {...})
var ANIM_SCENES = globalThis.ANIM_SCENES || {};

const Cutscene = {
  id: null, P: null, pi: 0, li: 0, pt0: 0, lt0: 0, then: null,
  // A scene can finish from inside draw(), and the next one can start in
  // that very callback. Retire the old controls before handing off.
  enter(id) {
    const from = App.screen;
    this.id = id; this.nextTap = 0;
    this.P = this.anim = this.then = null;
    uiClearTargets();
    App.actHeld = App.fieldHeld = false;
    if (from !== 'cutscene' && !this.leaving) {
      if (from === 'fight' || from === 'run') uiSettleStart(FADE);
      else uiWipeStart();
    }
    App.screen = 'cutscene';
    if (typeof RunSave !== 'undefined' && RunSave.endingRun) RunSave.chapter(id);
  },
  finish(then, i) {
    const scene = this.anim;
    this.P = this.anim = this.then = null;
    this.skit = this.skitPage = null;
    uiClearTargets();
    App.actHeld = App.fieldHeld = false;
    // Some story continuations briefly set App.screen to 'run' on their
    // way to a fight, another scene, or the rewards.
    const prev = this.leaving;
    this.leaving = { faded: !!scene && scene.tc >= scene.out };
    try { if (then) then(i); else Town.open('street'); }
    finally { this.leaving = prev; }
  },
  get CPS() { return 42 * textK(); },          // letters a second as a line types out (v0.56.0: times the Text speed option)
  play(id, then) {
    // (plan 41, 2026-12-11) an animated scene with the same id plays instead of the pictures (ANIM_SCENES: js/scene-*.js)
    if (ANIM_SCENES[id] && !this.pictures) return void this.playAnim(id, null, () => { if (then) then(); });
    let P = CUTSCENES[id];
    if (!P) { if (then) then(); return; }
    // (2026-12-10) a scene marked partyOnly drops the lines of party members who aren't on this run
    if (P.partyOnly && typeof Run !== 'undefined' && Run.s && typeof ROSTER !== 'undefined') {
      const here = new Set(['hero'].concat((Run.s.party || []).map(p => p.kind), (Run.s.bench || []).map(p => p.kind || p)));
      // (alt: who else can say it, in order, when the speaker isn't here)
      // (with: a line only said when that member is here: "Hello, Celestia.")
      const say = l => (l.with && !here.has(l.with)) || (l.without && here.has(l.without)) ? null : !ROSTER.includes(l.who) || here.has(l.who) ? l : (l.alt || []).filter(k => here.has(k)).map(k => Object.assign({}, l, { who: k }))[0] || null;
      P = P.map(pn => Object.assign({}, pn, { lines: (pn.lines || []).map(say).filter(Boolean) }));
    }
    P = P.map(pn => (pn.lines ? Object.assign({}, pn, { lines: pn.lines.map(nameLine) }) : pn));          // (his name in them)
    this.enter(id);
    this.P = P; this.pi = 0; this.li = 0; this.revealed = false; this.then = then || null;
    this.skit = this.skitPage = null;
    this.pt0 = this.lt0 = App.wall;
  },
  // (plan 41) an animated scene (ANIM_SCENES, e.g. js/scene-duelist.js) played on the cutscene screen: it draws the
  // field and the people itself, and may end with the choice of the event it plays (then(i): the choice taken)
  anim: null,
  playAnim(id, E, then) {
    const A = typeof ANIM_SCENES !== 'undefined' && ANIM_SCENES[id];
    if (!A) { if (then) then(null); return false; }
    this.enter(id);
    this.anim = A;
    const done = this.then = i => {
      // A scene selector may substitute a cast-specific animation at start.
      if (this.then === done) this.finish(then, i);
    };
    A.start(typeof Run !== 'undefined' ? Run.s : null, E, done);
    return true;
  },
  line() { const p = this.P && this.P[this.pi]; return p && p.lines[this.li]; },
  typed() { const L = this.line(); return L ? (this.revealed ? L.text.length : Math.min(L.text.length, Math.floor((App.wall - this.lt0) * this.CPS))) : 0; },
  end() {
    if (!this.P) return;
    Sfx.play('ui');
    this.finish(this.then);
  },
  key(code) {
    if (this.anim) { this.anim.key(code); return; }
    if (!this.P) return;
    if (DODGE_KEYS.has(code)) { this.end(); return; }          // (2026-12-10: Shift skips; Escape is Options)
    if (!(ACT_KEYS.has(code) || code === 'Enter' || code === 'ArrowRight')) return;
    if (App.wall - this.lt0 < 0.15 || App.wall < this.nextTap) return;
    const L = this.line();
    // the rest of the line at once, then the next line, then the next panel, then out
    if (L && this.typed() < L.text.length) { this.revealed = true; this.revealAt = App.wall; this.nextTap = App.wall + 0.12; return; }
    // Let the painting settle briefly after the dissolve. In a run of
    // single-line panels, chaining two fades left no clear view between.
    if (uiMotion() && this.li === 0 && App.wall - this.pt0 < 0.84) return;
    if (this.skit?.line === L && L && uiMotion() && App.wall - this.lt0 < 0.4) return;
    if (this.skit && Skit.holding(this.skit, L, this.li + 1 >= this.P[this.pi].lines.length, App.wall)) return;
    this.revealed = false;
    Sfx.play('uiMove');
    if (this.li + 1 < this.P[this.pi].lines.length) { this.li++; this.lt0 = App.wall; return; }
    if (this.pi + 1 < this.P.length) { this.pi++; this.li = 0; this.pt0 = this.lt0 = App.wall; return; }
    this.end();
  },
  draw(t) {
    const g = UI.g, p = this.P && this.P[this.pi];
    uiBox(0, 0, AW, AH, '#05040a');
    if (!p) return;
    const q = uiMotion() ? t - this.pt0 : 1, fade = smooth(q / 0.6), name = 'scene.cs.' + p.pic, BAR = 22;
    // (v0.34.0) the panel before stays under the new one as it fades up, so panels melt into each other
    if (this.pi > 0 && fade < 1) uiPic('scene.cs.' + this.P[this.pi - 1].pic, 0, 0);
    // the picture, fading up; a slow breath of light over it
    g.save(); g.globalAlpha = fade;
    const painted = uiPic(name, 0, 0), field = p.field || (p.rv2 && 'duelring');
    if (!painted && field && typeof Stage !== 'undefined' && typeof FIELDS !== 'undefined' && FIELDS[field]) {
      if (!Stage.cache[field]) Stage.warmOne(field);
      g.drawImage(Stage.cache[field].bg, -Stage.M, -Stage.M);
      uiBox(0, 0, AW, AH, 'rgba(8,4,15,0.33)');
    } else if (!painted) {
      // a stand-in until the user's picture is made: dark, with what it will show
      for (let y = 0; y < AH; y += 4) uiBox(0, y, AW, 4, y < AH * 0.55 ? '#140c16' : '#0c0810');
      uiText('[ ' + p.pic + ' ]', AW / 2, 120, { color: HY.dim, align: 'center', track: 2 });
      uiWrap(p.desc, 150, 140, 340, { color: HY.faint });
    }
    g.globalAlpha = fade * (0.04 + 0.03 * Math.sin(q * 0.8));
    uiBox(0, BAR, AW, 120, '#ffb070');
    // (v0.49.0) p.dim: darker, for the ember's voice in the dark; its light breathes slowly
    if (p.dim) { g.globalAlpha = p.dim * (0.92 + 0.08 * Math.sin(q * 1.3)); uiBox(0, 0, AW, AH, '#05040a'); }
    g.restore();
    // the bars, closing in
    const bar = Math.round(BAR * (this.pi ? 1 : clamp(q / 0.4, 0, 1)));
    uiBox(0, 0, AW, bar, '#05040a'); uiBox(0, AH - bar, AW, bar, '#05040a');
    uiBox(0, bar, AW, 1, '#2a1416'); uiBox(0, AH - bar - 1, AW, 1, '#2a1416');
    // the line: a slab over the foot of the picture, the speaker's face at its left
    const L = this.line();
    // (v0.49.0) the ember's voice: no slab and no name, the words alone in warm light under the blade
    if (L && q > 0.35 && L.voice === 'ember') {
      const n = this.typed(), k = clamp((App.wall - this.lt0) / 0.5, 0, 1);
      const style = { font: 'M', track: 1, color: '#ffc890', edge: 'line' };
      const rows = uiWrapLines(L.text, AW - 80, style);
      const y = AH - BAR - 48 - (rows.length - 1) * 17;
      g.save(); g.globalAlpha = 0.35 * k; uiBox(0, y - 26, AW, 44 + (rows.length - 1) * 17, '#05040a'); g.restore();
      let left = n;
      for (let j = 0; j < rows.length && left > 0; j++) {
        uiText(rows[j].slice(0, left), Math.round((AW - uiTextW(rows[j], style)) / 2), y + j * 17, style);
        left -= rows[j].length + 1;
      }
    }
    else if (L && q > 0.35) {
      if (typeof Skit !== 'undefined' && this.skitPage !== p) {
        this.skitPage = p;
        this.skit = this.id.startsWith('bond:') ? null : Skit.make(p.lines);
      }
      if (this.skit && L.who) {
        Skit.draw(this.skit, this, L, this.typed(), L.text, L.name || L.tag || CUTSCENE_NAMES[L.who] || L.who.toUpperCase());
        return;
      }
      const face = L.who && TalkFaces.has(L.who), x = 48, w = AW - x - 52;
      const rows = uiWrapLines(L.text, w, { color: HY.cream });
      const h = Math.max(70, (L.who ? 30 : 22) + (rows.length - 1) * 12 + 12), top = AH - BAR - 8 - h;
      const prev = p.lines[this.li - 1];
      const mix = !prev ? smooth((q - 0.35) / 0.16) : prev.who === L.who && prev.mood === L.mood ? 1 : smooth((t - this.lt0) / 0.15);
      if (mix < 1 && prev?.who && TalkFaces.has(prev.who)) uiTalkBust(prev.who, prev.mood, false, top, { alpha: 1 - mix });
      else if (mix < 1 && prev?.who) p.guestPortrait?.(prev, top, 1 - mix);
      if (face) uiTalkBust(L.who, L.mood, false, top, { alpha: mix, n: this.typed(), text: L.text });
      else if (L.who) p.guestPortrait?.(L, top, mix, false, this.typed());
      uiListener(this, L, this.typed(), L.text.length, true, top, 24, AW - 24);
      uiSlab(24, top, AW - 48, h, { lean: 12 });
      if (L.who) uiNameTag(L.name || L.tag || CUTSCENE_NAMES[L.who] || L.who.toUpperCase(), x, top + 14);
      const ink = L.voice === 'ember' ? '#ffc890' : L.who ? HY.cream : '#e8dcc4';          // (v0.49.0) the ember: no name, warm
      // typed so far, wrapped as the whole line will be (so words never jump from one row to the next)
      let left = this.typed();
      rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + (L.who ? 30 : 22) + i * 12, { color: ink, edge: 'line' }); left -= r.length + 1; });
      // done: a small ember at the slab's corner, pulsing, to go on
      if (this.typed() >= L.text.length && Math.floor(t * 3) % 2) { uiBox(AW - 46, top + h - 12, 5, 3, HY.hot[2]); uiBox(AW - 45, top + h - 9, 3, 1, HY.hot[3]); }
    }
    uiKeys([['SPACE', 'next'], ['SHIFT', 'skip']], AW - 12, 14, 'right');
  },
};
