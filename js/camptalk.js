'use strict';
// CAMP TALK (v0.45.0): what is said at a rest's campfire in area 1. The story plan (docs/plan/12-story.md):
// "In area 1, a camp is simple. It has a short set scene for the story, and each member has one remark about what
// just happened (one or two sentences, read or skipped as the player likes)." No bonds yet: those start at area 2's
// first campfire.
//
//  - A set scene plays once, the first time its moment comes: the first rest with the mage at the fire is
//    "the first night" (js/campnight.js). Space goes to the next line, Shift skips it.
//  - After that the rest has a Talk choice: everyone at the fire says one thing about the run so far (who they
//    fought, how hurt they are, gold, falls). It costs nothing and doesn't end the rest.
//
// Lines follow docs/plan/14-writing-style.md: the hero short and counting, the mage asking, naming monsters and
// writing everything down.

// ---------------------------------------------------------------- the remarks
// c (what the run has been, from CampTalk.context): each member's list in the order they would rather say them;
// the first that fits and hasn't been said this run is said
const NUM_WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const numWord = n => (n < NUM_WORD.length ? NUM_WORD[n] : String(n));
const capWord = w => w.charAt(0).toUpperCase() + w.slice(1);

const CAMP_REMARKS = {
  mage: [
    { id: 'm-mask', mood: 'neutral', when: c => c.act > 3 && c.felled('ashwalker') >= 1, text: 'I said hi to one of the masked ones today. It just kept looking at {hero}\'s sword.' },
    { id: 'm-whelp', mood: 'flustered', when: c => c.felled('whelp') >= 1, text: 'Is it bad that I think the little dragons are cute? One of them sneezed on me.' },
    { id: 'm-sleeve', mood: 'flustered', when: c => c.mageLow, text: 'I\'m fine. I froze my own sleeve again, that\'s all.' },
    { id: 'm-face', mood: 'pout', when: c => c.heroLow, text: 'You\'ve been really quiet. Are you actually okay?' },
    { id: 'm-pip', mood: 'worried', when: c => c.night && c.felled('duskwing') >= 2, text: 'Pip\'s family keeps finding us. Do they follow us on purpose?' },
    { id: 'm-tusk', mood: 'determined', when: c => c.felled('tusker') >= 1, text: "I tried stepping aside just before a Tusker hit me. It went straight past. Did you know they couldn't turn?" },
    { id: 'm-golem', mood: 'surprised', when: c => c.felled('golem') >= 1, text: 'Did you see the crack down the stone one\'s back? We should hit it there next time.' },
    { id: 'm-gold', mood: 'happy', when: c => c.gold >= 60, text: 'Is this a lot of gold? I don\'t actually know what a sword costs.' },
    { id: 'm-book', mood: 'happy', when: c => c.boons >= 4, text: "I need another book soon. Here, look how much of this one is just the five of us." },
    { id: 'm-map', mood: 'neutral', when: c => c.falls >= 1, text: 'We\'ve been up this road before, right? I started drawing a map just in case.' },
    { id: 'm-fog', mood: 'pout', when: c => c.act >= 2 && c.act <= 3 && Bank.story.metStranger && !Bank.story.abbeyMet, text: 'The lantern guy was right about the fog. I really should have asked his name.' },          // (v0.50.0)
    { id: 'm-wound', mood: 'worried', when: () => true, text: 'Do you think the wound is more like a door, or a hole? I keep changing my mind.' },
    { id: 'm-first', mood: 'determined', when: () => true, text: 'Can I go first tomorrow? Just once. I want to see what it\'s like.' },
  ],
  // (v0.49.0) the others, once they've joined. One or two sentences about what just happened. No bonds: those
  // start at area 2's first campfire.
  duelist: [
    { id: 'd-ram', mood: 'flustered', when: c => c.felled('ram') >= 1, text: 'So a sheep knocked me over today. I\'m telling you before Tess does.' },
    { id: 'd-low', mood: 'flustered', when: c => c.low('duelist'), text: 'Yeah, that one got me. Fair enough, I was showing off.' },
    { id: 'd-herolow', mood: 'neutral', when: c => c.heroLow, text: 'You took a lot of hits today, man. I\'ll go in first tomorrow.' },
    { id: 'd-act', mood: 'bow', when: c => c.between && c.size <= 3, text: 'That was mostly you two, honestly. I\'ll pull my weight next time.' },
    { id: 'd-wing', mood: 'smirk', when: c => c.felled('duskwing') >= 3, text: 'Those birds dip a wing right before they dive. Watch for it.' },
    { id: 'd-tusk', mood: 'laughing', when: c => c.felled('tusker') >= 1, text: 'Tuskers can\'t turn. I couldn\'t either, my first year.' },
    { id: 'd-golem', mood: 'bored', when: c => c.felled('golem') >= 1, text: 'I hit that golem like nine times. My wrist still hurts.' },
    { id: 'd-gold', mood: 'sly', when: c => c.gold >= 60, text: 'That\'s a lot of gold. The smith in town is gonna love us.' },
    { id: 'd-ash', mood: 'bored', when: c => c.act > 3, text: 'I can\'t get the ash out of this coat. I\'ve kind of given up.' },
    { id: 'd-race', mood: 'smirk', when: c => c.falls >= 1, text: 'This road again? Fine. Race you to the top.' },
    { id: 'd-spin', mood: 'smirk', when: () => true, text: 'I\'m trying the double spin tomorrow. Don\'t watch the first try.' },
    { id: 'd-good', mood: 'neutral', when: () => true, text: 'Yeah, I\'m good. My feet hurt, but I\'m good.' },
  ],
  archer: [
    { id: 'a-left', mood: 'neutral', when: c => c.heroLow, text: 'You keep getting hit on your left side.' },
    { id: 'a-low', mood: 'sulking', when: c => c.low('archer'), text: 'It\'s just a scratch. Stop looking at it.' },
    { id: 'a-eat', mood: 'neutral', when: c => c.low('mage'), text: 'Your hands are shaking. Go eat something.' },
    { id: 'a-pip', mood: 'neutral', when: c => c.felled('duskwing') >= 2, text: 'You have to stop naming them.' },
    { id: 'a-tusk', mood: 'determined', when: c => c.felled('tusker') >= 2, text: 'With tuskers you go for the eyes.' },
    { id: 'a-gold', mood: 'neutral', when: c => c.gold >= 60, text: 'Don\'t spend it all at once.' },
    { id: 'a-loud', mood: 'grin', when: c => c.size >= 5 && c.act <= 3, text: 'Five of us now. We\'re way too loud.' },
    { id: 'a-birds', mood: 'neutral', when: c => c.act === 4, text: 'There\'s no birds out here. I keep looking.' },
    { id: 'a-wet', mood: 'sulking', when: c => c.act === 5, text: 'My bowstring\'s wet. Everything\'s wet.' },
    { id: 'a-watch', mood: 'neutral', when: () => true, text: 'Go to sleep. I\'ll take first watch.' },
  ],
  healer: [
    { id: 'l-herolow', mood: 'stern', when: c => c.heroLow, text: 'You, sit down. Let me see that.' },
    { id: 'l-low', mood: 'stern', when: c => c.anyLow, text: "That ringing in your ears ought to fade soon. I had to ring the bell right by your head." },
    { id: 'l-tusk', mood: 'amused', when: c => c.felled('tusker') >= 2, text: "I can still see Tess in that tunnel, telling me she had it all under control. Five arrows!" },
    { id: 'l-road', mood: 'teasing', when: c => c.falls >= 2, text: "I used to come down this way with the choir. We always argued about who got to carry the lantern." },
    { id: 'l-ash', mood: 'stern', when: c => c.act === 4 || c.act === 6, text: 'Shake your blankets out before you lie down. It\'s all ash.' },
    { id: 'l-soup', mood: 'smile', when: () => true, text: "Could you taste this? I've been standing over the pot so long I can't tell if I salted it." },
    { id: 'l-sing', mood: 'smile', when: () => true, text: "You know the low part by now. Come on, I'll start you off." },
  ],
  hero: [
    { id: 'h-fine', mood: 'determined', when: c => c.heroLow, text: 'I\'m fine. Which way are we going?' },
    { id: 'h-sleeve', mood: 'half', when: c => c.mageLow, text: 'Hey, your sleeve\'s frozen.' },
    { id: 'h-falls', mood: 'determined', when: c => c.falls >= 2, text: c => capWord(numWord(c.falls)) + ' falls. I\'m not doing that again.' },
    { id: 'h-fights', mood: 'half', when: c => c.fights >= 4, text: c => capWord(numWord(c.fights)) + ' fights today. I\'m so tired.' },
    { id: 'h-tusk', mood: 'determined', when: c => c.felled('tusker') >= 2, text: 'Tuskers turn really slow. Just go left.' },
    { id: 'h-gold', mood: 'smirk', when: c => c.gold >= 60, text: 'This gold is getting heavy.' },
    { id: 'h-boots', mood: 'half', when: c => c.act === 6, text: 'The ground\'s so hot my boots are sticking to it.' },
    { id: 'h-soup', mood: 'half', when: c => c.night, text: '...Is there more soup?' },
    { id: 'h-sleep', mood: 'neutral', when: () => true, text: 'Get some sleep. We go up in the morning.' },
  ],
};

// ---------------------------------------------------------------- the camp between acts (v0.49.0)
// A short set scene the first time each camp comes (plan 12: "a short set scene for the story"), then remarks on
// Talk like any rest. Each scene needs everyone it names to be at the fire; Bank.story['campAct' + n] once seen.
const CAMP_SCENES = {
  // after the Shell Beast: the hero and the mage
  1: { needs: ['mage'], lines: [
    { who: 'mage', mood: 'worried', text: 'The shell grew back. Will it do that every time?' },
    { who: 'hero', mood: 'neutral', text: 'Probably.' },
    { who: 'mage', mood: 'determined', text: 'Then I\'ll just break it every time. I freeze it, then you hit the soft part.' },
    { who: 'hero', mood: 'half', text: 'You did most of that one, you know.' },
    { who: 'mage', mood: 'surprised', text: '...Thank you.' },
    { who: 'hero', mood: 'neutral', text: '...' },
    { who: 'mage', mood: 'neutral', text: "He said to stay close in the fog. How bad does it get past the Court?" },
    { who: 'hero', mood: 'neutral', text: "Bad enough I lost the road last time." },
    { who: 'mage', mood: 'pout', text: "I could mark the turns in my book if you tell me where you went wrong." },
    { who: 'hero', mood: 'neutral', text: "I'll show you in the morning. Get some sleep." },
    { who: 'mage', mood: 'neutral', text: 'Okay. Wake me up for second watch.' },
  ] },
  // after act 2's boss: the duelist's first night at their fire
  2: { needs: ['mage', 'duelist'], lines: [
    { who: 'duelist', mood: 'smirk', text: "You keep rubbing the hilt. Did you hurt your hand?" },
    { who: 'hero', mood: 'neutral', text: "I'm all right. I was checking the ember." },
    { who: 'mage', mood: 'worried', text: "It's still warm, isn't it?" },
    { who: 'hero', mood: 'neutral', text: "Yeah. Put your hand here." },
    { who: 'mage', mood: 'surprised', text: "Oh. Even through the glove." },
    { who: 'duelist', mood: 'neutral', text: "Can I have a turn? I went through the ice up to my wrist back there." },
    { who: 'hero', mood: 'half', text: "Here. I saw you go down. Thought you'd cut yourself." },
    { who: 'duelist', mood: 'neutral', text: "My back foot went out from under me. How'd you keep yours from slipping?" },
    { who: 'hero', mood: 'half', text: "Turned it out a bit. I thought you'd be good on ice." },
    { who: 'duelist', mood: 'sly', text: "I am, usually. Took me two winters and a broken nose to get there." },
    { who: 'mage', mood: 'surprised', text: 'Is that why the mask?' },
    { who: 'duelist', mood: 'neutral', text: 'No.' },
    { who: 'mage', mood: 'neutral', text: 'Then why?' },
    { who: 'duelist', mood: 'bow', text: 'Ask me again when you know me better.' },
    { who: 'hero', mood: 'neutral', text: "Simon, give me your bowl. I'll get you some while it's hot." },
  ] },
};

// (2026-12-14) the first fire with Tess and Celestia at it (area 1's third act): who they are, why they were at the
// mine, why Simon is going up, and that Celestia grew up at the Abbey. They used to join without a word about it, and
// then Celestia knew the Stranger at the Abbey's door and nobody had said why.
const PAIR_NIGHT = [
  { who: 'healer', mood: 'stern', text: 'Okay, everybody sit down. Who\'s hurt?' },
  { who: 'duelist', mood: 'flustered', text: 'I\'m good. My arm\'s just a little...' },
  { who: 'healer', mood: 'stern', text: 'Give me the arm.' },
  { who: 'mage', mood: 'neutral', text: "Tess, how'd you two end up down in that mine?" },
  { who: 'archer', mood: 'neutral', text: "My village is just below it. The Tuskers came out of there and wrecked it." },
  { who: 'healer', mood: 'worried', text: 'So she went in after them. By herself.' },
  { who: 'archer', mood: 'sulking', text: 'I had it.' },
  { who: 'healer', mood: 'teasing', text: 'You had five arrows.' },
  { who: 'duelist', mood: 'neutral', text: "How much of the village is still standing?" },
  { who: 'archer', mood: 'neutral', text: "From up here it looks all right. You can't see the side they came in on." },
  { who: 'duelist', mood: 'neutral', text: "Yeah. The front of our theater was still standing after the fire. Even the posters were up." },
  { who: 'archer', mood: 'neutral', text: "An ember?" },
  { who: 'duelist', mood: 'neutral', text: "Right through the roof. I was out front selling tickets." },
  { who: 'archer', mood: 'neutral', text: "Is that why you're going up there?" },
  { who: 'duelist', mood: 'neutral', text: "Yeah. I want to put the roof back on someday." },
  { who: 'archer', mood: 'determined', text: "You've got room for two more, then?" },
  { who: 'hero', mood: 'half', text: "Yeah. Do you know the way up from here?" },
  { who: 'healer', mood: 'smile', text: "Through the Abbey, if you'll let me lead. I grew up there." },
  { who: 'mage', mood: 'surprised', text: "Do you know the man who fixed my arm? He said he was from there. Carries a lantern?", when: () => Bank.story.metStranger },
  { who: 'healer', mood: 'amused', text: 'Everybody up there has a lantern.', when: () => Bank.story.metStranger },
  { who: 'archer', mood: 'neutral', text: "We can get an early start. I'll take first watch." },
  { who: 'healer', mood: 'worried', text: "Tess, you were up all last night. Simon, how's that arm?" },
  { who: 'duelist', mood: 'neutral', text: "Better. I'll take the first one. Who do I wake up?" },
  { who: 'hero', mood: 'neutral', text: "Me. I'll be right here." },
];

const CampTalk = {
  on: false, kind: null, sc: null, t0: 0, lines: [], i: 0, lt0: 0,
  NAMES: castTags(),
  ORDER: ['mage', 'duelist', 'archer', 'healer'],          // who speaks first at Talk; the hero answers last
  get CPS() { return 40 * textK(); },          // (v0.56.0: times the Text speed option)

  // ---- at a rest
  // the scene this rest plays first, if one is due
  sceneFor(s) {
    const mage = (s.party || []).some(p => p.kind === 'mage');
    // (v0.66.0) area 2's first campfire with all five: bonds begin (js/area2.js)
    if ((s.act || 1) > 3 && !Bank.story.campFirst && typeof CampScene !== 'undefined' && CampScene.setup && ['mage', 'duelist', 'archer', 'healer'].every(k => this.here(s, k))) return CampScene;
    if (mage && !Bank.story.campNight && (s.act || 1) <= 3) return CampNight;          // (area 1's first night stays in area 1)
    return null;
  },
  here(s, k) { return k === 'hero' || (s.party || []).some(p => p.kind === k); },
  // (v0.49.0) the camp between acts: its scene, if it hasn't been seen and everyone in it is here
  actScene(s) {
    if (!s.actCamp) return null;
    const n = (s.act || 2) - 1, S = CAMP_SCENES[n];
    if (!S || Bank.story['campAct' + n] || !S.needs.every(k => this.here(s, k))) return null;
    return n;
  },
  arrive(s) {
    const sc = this.sceneFor(s);
    if (sc) { this.on = true; this.kind = 'scene'; this.sc = sc; sc.setup(); this.t0 = App.wall; return; }
    const n = this.actScene(s);
    if (n) this.say(CAMP_SCENES[n].lines.map(L => Object.assign({}, L)), n);
    else if (s.act === 3 && !s.actCamp && !Bank.story.campActPair && !Bank.story.abbeyMet && this.ORDER.every(k => this.here(s, k))) this.say(PAIR_NIGHT.filter(L => !L.when || L.when()).map(L => Object.assign({}, L)), 'Pair');
  },
  // lines over the camp, one box at a time (a remark, or a scene between acts: script, its number)
  say(lines, script) {
    lines = lines.map(nameLine); this.lines = lines; this.script = script || null;
    if (!lines.length) return;
    this.on = true; this.kind = 'talk'; this.i = 0; this.lt0 = App.wall;
  },
  clock() { return App.wall - this.t0; },
  // the Talk row of a rest: there when someone is at the fire to talk to, once a rest
  canTalk(s) { return this.ORDER.some(k => this.here(s, k)) && s.talked !== (s.actCamp ? 'camp' + s.act : s.at); },

  // what the run has been
  context(s) {
    const P = s.party || [], low = k => P.some(p => p.kind === k && p.hp < p.hpMax * 0.4);
    return {
      runs: Bank.runs, falls: Bank.runs - Bank.wins, fights: s.fights, gold: s.gold, boons: s.boons.length,
      heroLow: s.hp < s.hpMax * 0.4, mageLow: low('mage'), low, anyLow: s.hp < s.hpMax * 0.4 || P.some(p => p.hp < p.hpMax * 0.4),
      felled: k => (s.seen[k] && s.seen[k].felled) || 0, night: !!Bank.story.campNight,
      act: s.act || 1, between: !!s.actCamp, size: 1 + P.length,
    };
  },
  pick(s, who, c) {
    const said = s.campSaid = s.campSaid || {}, L = CAMP_REMARKS[who].filter(r => r.when(c));
    const r = L.find(r => !said[r.id]) || L[0];
    if (!r) return null;
    said[r.id] = true;
    return { who, mood: r.mood, text: typeof r.text === 'function' ? r.text(c) : r.text };
  },
  talk() {
    const s = Run.s, c = this.context(s);
    // (v0.49.0) everyone who has joined says one thing, in the order they joined; he answers last
    s.talked = s.actCamp ? 'camp' + s.act : s.at;
    this.say(this.ORDER.concat('hero').filter(k => this.here(s, k)).map(k => this.pick(s, k, c)).filter(Boolean));
  },

  // ---- keys
  key(code) {
    if (DODGE_KEYS.has(code)) { Sfx.play('uiBack'); this.end(); return true; }
    if (!ACT_KEYS.has(code)) return true;
    if (this.kind === 'scene') {
      // finish the line typing out; or on to the next line; past the last, done
      const sc = this.sc, t = this.clock(), N = sc.lineAt(t);
      let to = null;
      if (N && N.n < N.L.text.length) to = sc.S[N.i] + sc.C[N.i][N.L.text.length - 1] + 0.05;
      else { const nx = sc.S.find(x => x > t + 0.05); to = nx !== undefined ? nx : sc.len; }
      this.t0 = App.wall - to;
      Sfx.play('ui');
      return true;
    }
    const L = this.lines[this.i], typed = Math.floor((App.wall - this.lt0) * this.CPS);
    if (L && typed < L.text.length) this.lt0 = App.wall - L.text.length / this.CPS;
    else if (++this.i >= this.lines.length) this.end();
    else this.lt0 = App.wall;
    Sfx.play('ui');
    return true;
  },
  end() {
    if (this.kind === 'scene') {
      const sc = this.sc; Bank.story[(sc && sc.flag) || 'campNight'] = true; if (sc && sc.done) sc.done(); Bank.save(); uiWipeStart();
      // (v0.49.0) the camp between acts has its own scene still to come
      const n = Run.s && this.actScene(Run.s);
      if (n) { this.sc = null; this.say(CAMP_SCENES[n].lines.map(L => Object.assign({}, L)), n); RunUI.t0 = App.wall; return; }
    }
    if (this.script) { Bank.story['campAct' + this.script] = true; Bank.save(); this.script = null; }
    this.on = false; this.kind = null; this.sc = null;
    RunUI.t0 = App.wall;
  },

  // ---- drawing
  // the scene (it draws its own bars and line); when it is over, the rest's camp under its menu again
  drawScene(ctx) {
    const t = this.clock();
    if (t >= this.sc.len) { this.end(); Camp.draw(ctx, App.wall); return; }
    this.sc.draw(ctx, t);
    uiBegin();
    uiText('Space: next  ·  Shift: skip', AW - 10, AH - 8, { color: HY.dim, align: 'right' });
    uiEnd(ctx);
  },
  // a remark: the slab with the talk face, on the side of the fire they sit on
  drawTalk() {
    const L = this.lines[this.i]; if (!L) return;
    const seat = Camp.SEATS[L.who], g = UI.g, top = AH - 92, right = seat ? seat.x > 320 : L.who !== 'hero', n = Math.floor((App.wall - this.lt0) * this.CPS);
    if (TalkFaces.has(L.who)) uiTalkBust(L.who, L.mood, right, top);          // (2026-12-11: the cut-out stands on the box)
    uiSlab(24, top, AW - 48, 66, { lean: 12 });
    const x = 56, w = AW - 56 - 64;
    uiNameTag(this.NAMES[L.who] || L.who.toUpperCase(), x, top + 14);
    const rows = uiWrapLines(L.text, w, { color: HY.cream });
    let left = n;
    rows.forEach((r, i) => { if (left <= 0) return; uiText(r.slice(0, left), x, top + 30 + i * 12, { color: HY.cream, edge: 'line' }); left -= r.length + 1; });
    uiText(this.script ? 'Space: next  ·  Shift: skip' : 'Space: next  ·  Shift: done', AW - 10, AH - 8, { color: HY.dim, align: 'right' });
    g.globalAlpha = 1;
  },
  // who is talking now (the camp has them look up)
  speaker() { return this.on && this.kind === 'talk' && this.lines[this.i] ? this.lines[this.i].who : null; },
};
