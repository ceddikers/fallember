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
      lines: [{ text: 'There\'s a hole in the sky above our mountain. It\'s been there since before I was born, so honestly, I never thought it was that weird.' },
        { text: 'Embers fall out of it, and the monsters come down the mountain after them. You\'d think we would have moved by now.' },
        { text: 'Every year a few people go all the way up to try and close it. None of them have ever come back. Not one.' }] },
    { pic: 'intro-ember', desc: 'Close on his hands on the blade; a living ember glows in its guard, fire running along the steel.',
      lines: [{ text: 'His sword has a live ember in it. If he falls, it carries him home. He thinks that makes him lucky. I\'m not so sure.' },
        { who: 'hero', mood: 'determined', text: 'So I\'ll just go back up.' }] },
    { pic: 'intro-yard', desc: 'A walled training yard at dawn: an old sword master, arms folded; the young swordsman facing a stone training golem.',
      lines: [{ who: 'master', mood: 'sigh', text: 'Back up there? You can barely hold that sword straight.' },
        { who: 'master', mood: 'lesson', text: 'Go on. The golem\'s been bored all week.' },
        { who: 'hero', mood: 'half', text: 'Yes, master.' }] },
  ],
  shrine: [
    { pic: 'shrine', desc: 'A stone shrine on the cliff road at sunset; Duskwings dive at it; inside, a girl mage holds up an open spell book, frost bursting from its pages.',
      lines: [{ text: 'Someone\'s yelling inside the shrine, and there\'s Duskwings diving at the door.' },
        { who: 'mage', mood: 'determined', text: 'Stay back! I have a book and I know how to use it! Probably!' }] },
  ],
  shrineAfter: [
    { pic: 'shrine-together', desc: 'The swordsman and the girl mage back to back on the cliff road at sunset, his blade burning, her book open; the Duskwings scatter.',
      lines: [{ who: 'mage', mood: 'surprised', name: 'THE GIRL', text: 'Did you see the huge one? You got her right across the eye, and she just flew off!' },
        { who: 'hero', mood: 'neutral', text: 'I saw.' },
        { who: 'mage', mood: 'surprised', name: 'THE GIRL', text: 'Oh, um, thank you! Sorry, you\'re kind of in a hurry, huh? Where are you going?' },
        { who: 'hero', mood: 'neutral', text: 'Up the road. All the way to the top.' },
        { who: 'mage', mood: 'determined', name: 'THE GIRL', text: 'Wait, the top? Where the hole is? Okay, so... okay. You\'re probably gonna want someone who can do magic, then. I\'m Sophie.' },
        { who: 'hero', mood: 'half', text: '{hero}. Come on, then.' }] },
  ],
};

// (plan 41) the animated scenes, by id; each js/scene-*.js adds its own with Object.assign(ANIM_SCENES, {...})
var ANIM_SCENES = globalThis.ANIM_SCENES || {};

const Cutscene = {
  id: null, P: null, pi: 0, li: 0, pt0: 0, lt0: 0, then: null,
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
      const say = l => l.with && !here.has(l.with) ? null : !ROSTER.includes(l.who) || here.has(l.who) ? l : (l.alt || []).filter(k => here.has(k)).map(k => Object.assign({}, l, { who: k }))[0] || null;
      P = P.map(pn => Object.assign({}, pn, { lines: (pn.lines || []).map(say).filter(Boolean) }));
    }
    P = P.map(pn => (pn.lines ? Object.assign({}, pn, { lines: pn.lines.map(nameLine) }) : pn));          // (his name in them)
    this.id = id; this.P = P; this.pi = 0; this.li = 0; this.then = then || null;
    this.pt0 = this.lt0 = App.wall;
    if (App.screen !== 'cutscene') uiWipeStart();
    App.screen = 'cutscene';
  },
  // (plan 41) an animated scene (ANIM_SCENES, e.g. js/scene-duelist.js) played on the cutscene screen: it draws the
  // field and the people itself, and may end with the choice of the event it plays (then(i): the choice taken)
  anim: null,
  playAnim(id, E, then) {
    const A = typeof ANIM_SCENES !== 'undefined' && ANIM_SCENES[id];
    if (!A) { if (then) then(null); return false; }
    this.id = id; this.P = null; this.anim = A; this.then = null;
    A.start(typeof Run !== 'undefined' ? Run.s : null, E, i => { this.anim = null; if (then) then(i); });
    if (App.screen !== 'cutscene') uiWipeStart();
    App.screen = 'cutscene';
    return true;
  },
  line() { const p = this.P && this.P[this.pi]; return p && p.lines[this.li]; },
  typed() { const L = this.line(); return L ? Math.min(L.text.length, Math.floor((App.wall - this.lt0) * this.CPS)) : 0; },
  end() {
    const then = this.then;
    this.P = null; this.then = null;
    Sfx.play('ui');
    if (then) then(); else Town.open('street');
  },
  key(code) {
    if (this.anim) { this.anim.key(code); return; }
    if (!this.P) return;
    if (DODGE_KEYS.has(code)) { this.end(); return; }          // (2026-12-10: Shift skips; Escape is Options)
    if (!(ACT_KEYS.has(code) || code === 'Enter' || code === 'ArrowRight')) return;
    if (App.wall - this.lt0 < 0.15) return;
    const L = this.line();
    // the rest of the line at once, then the next line, then the next panel, then out
    if (L && this.typed() < L.text.length) { this.lt0 = App.wall - L.text.length / this.CPS - 0.01; return; }
    Sfx.play('uiMove');
    if (this.li + 1 < this.P[this.pi].lines.length) { this.li++; this.lt0 = App.wall; return; }
    if (this.pi + 1 < this.P.length) { this.pi++; this.li = 0; this.pt0 = this.lt0 = App.wall; return; }
    this.end();
  },
  draw(t) {
    const g = UI.g, p = this.P && this.P[this.pi];
    uiBox(0, 0, AW, AH, '#05040a');
    if (!p) return;
    const q = t - this.pt0, fade = clamp(q / 0.6, 0, 1), name = 'scene.cs.' + p.pic, BAR = 22;
    // (v0.34.0) the panel before stays under the new one as it fades up, so panels melt into each other
    if (this.pi > 0 && fade < 1) uiPic('scene.cs.' + this.P[this.pi - 1].pic, 0, 0);
    // the picture, fading up; a slow breath of light over it
    g.save(); g.globalAlpha = fade;
    if (!uiPic(name, 0, 0)) {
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
    const bar = Math.round(BAR * clamp((t - (this.pi ? 0 : this.pt0)) / 0.4, 0, 1));
    uiBox(0, 0, AW, bar, '#05040a'); uiBox(0, AH - bar, AW, bar, '#05040a');
    uiBox(0, bar, AW, 1, '#2a1416'); uiBox(0, AH - bar - 1, AW, 1, '#2a1416');
    // the line: a slab over the foot of the picture, the speaker's face at its left
    const L = this.line();
    // (v0.49.0) the ember's voice: no slab and no name, the words alone in warm light under the blade
    if (L && q > 0.35 && L.voice === 'ember') {
      const n = this.typed(), k = clamp((App.wall - this.lt0) / 0.5, 0, 1);
      g.save(); g.globalAlpha = 0.35 * k; uiBox(0, AH - BAR - 74, AW, 44, '#05040a'); g.restore();
      uiText(L.text.slice(0, n), AW / 2, AH - BAR - 48, { font: 'M', track: 1, color: '#ffc890', edge: 'line', align: 'center' });
    }
    else if (L && q > 0.35) {
      const face = L.who && TalkFaces.has(L.who), x = 48, w = AW - x - 48, top = AH - BAR - 78;
      if (face) uiTalkBust(L.who, L.mood, false, top);          // (2026-12-11: the cut-out stands on the box)
      uiSlab(24, top, AW - 48, 70, { lean: 12 });
      if (L.who) uiNameTag(L.name || L.tag || CUTSCENE_NAMES[L.who] || L.who.toUpperCase(), x, top + 14);
      const ink = L.voice === 'ember' ? '#ffc890' : L.who ? HY.cream : '#e8dcc4';          // (v0.49.0) the ember: no name, warm
      // typed so far, wrapped as the whole line will be (so words never jump from one row to the next)
      const rows = uiWrapLines(L.text, w, { color: HY.cream });
      let left = this.typed();
      rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + (L.who ? 30 : 22) + i * 12, { color: ink, edge: 'line' }); left -= r.length + 1; });
      // done: a small ember at the slab's corner, pulsing, to go on
      if (this.typed() >= L.text.length && Math.floor(t * 3) % 2) { uiBox(AW - 46, top + 58, 5, 3, HY.hot[2]); uiBox(AW - 45, top + 61, 3, 1, HY.hot[3]); }
    }
    uiKeys([['SPACE', 'next'], ['SHIFT', 'skip']], AW - 96, 14);
  },
};
