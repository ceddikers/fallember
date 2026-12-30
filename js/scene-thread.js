'use strict';
// A LOOSE THREAD (plan 72, section 4.6; 2026-12-24): how the Tailor is met. Built on the crossroads scene (js/crossroads.js). What each way through it gives,
// and the way in off the map: js/loosethread.js. Their body: js/foes/tailor.js. The place: js/fields-workroom.js.
//   - the party climbs in through a slit in the air, into a workshop with no walls. Every cloth on the rails is somewhere. Somebody is sewing, and doesn't look up;
//   - they look up once: at his sister, and at the colour of her. She stands behind Ash the whole time, which isn't like her;
//   - LET THEM SEE TO IT: arms out, please. The scarf is perfect, and they've written his numbers down;
//   - ASK ABOUT THE SKY: the fight. They go on sewing until the end of it (ARRIVE.tailor takes it from there);
//   - LEAVE: "Would you close it behind you?" Nobody can. They sigh, and come and do it;
//   - met before: how it went last time. If there has been a fight, their notebook lies open on the table and can be read: every fight, the pieces they took, a tick
//     by the ones where it was none, the best time.
const TH_SLIT = [112, 238, 104];          // (its middle, and how tall)
const TH_AT = { stop: { hero: [356, 287], sister: [334, 277], mage: [292, 303], duelist: [262, 268], archer: [228, 289], healer: [198, 301] }, them: [482, 270] };
const TH_BOOK = ['hero', 'mage', 'duelist', 'archer', 'healer'];          // (the order they are written down in)
const TH_ORDER = ['mage', 'archer', 'duelist', 'hero', 'sister', 'healer'];          // (the order they climb in)

// writing on paper: the game's small letters without the shadow under them
const thInkC = new Map();
function thInk(s, x, y, color, track = 0) {
  const T = textArt(String(nameIn(s)), FONTS.S, 1, track, color), k = s + color + track; let c = thInkC.get(k);
  if (!c) { c = document.createElement('canvas'); c.width = T.c.width; c.height = T.c.height; const q = c.getContext('2d'); q.drawImage(T.c, 0, 0); const D = q.getImageData(0, 0, c.width, c.height), d = D.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 255) d[i + 3] = 0; q.putImageData(D, 0, 0); thInkC.set(k, c); }
  UI.g.drawImage(c, Math.round(x) + T.x, Math.round(y) + T.y);
}

const LooseThread = Object.create(Crossroads, Object.getOwnPropertyDescriptors({
  NAMES: castTags({ tailor: 'THE TAILOR', sister: 'HIS SISTER' }),
  FIRST: [
    { id: 'in', who: 'mage', mood: 'surprised', text: "There's a room in here!" },
    { id: 'walls', who: 'archer', mood: 'neutral', text: 'No walls.' },
    { id: 'sea', who: 'duelist', mood: 'surprised', friends: { hero: 'look' }, cueWord: "sea", text: "That's the sea. Somebody's hung up the sea." },
    { id: 'wet', who: 'mage', mood: 'happy', text: "Here, feel my sleeve. It's wet!" },
    { id: 'touch', who: 'tailor', friends: { mage: 'duck' }, text: "Please don't touch the stock.", pre: 0.3 },
    { id: 'sorry', who: 'mage', mood: 'flustered', text: 'Sorry.' },
    { id: 'loose', who: 'tailor', friends: { hero: 'look' }, text: 'The young man at the front has a thread loose.' },
    { id: 'me', who: 'hero', mood: 'neutral', text: 'Me?' },
    { id: 'scarf', who: 'tailor', friends: { archer: 'lean' }, cueWord: "scarf", text: "The scarf. Left end. It's been going for about a month." },
    { id: 'has', who: 'hero', mood: 'surprised', text: '...It has, actually.', pre: 0.5 },
    { id: 'work', who: 'healer', mood: 'neutral', text: 'Do you work here?' },
    { id: 'make', who: 'tailor', text: 'I make clothes. I ran out of cloth some time ago, so I use other things.' },
    { id: 'tues', who: 'mage', mood: 'neutral', text: 'This one says Tuesday.' },
    { id: 'using', who: 'tailor', text: 'Nobody was using it.' },
    { id: 'skirt', who: 'archer', mood: 'worried', friends: { hero: 'look' }, text: '{hero}. Look at the skirt.', pre: 0.2 },
    { id: 'piece', who: 'hero', mood: 'worried', text: "That's the piece that's missing.", pre: 0.6 },
    { id: 'col', who: 'tailor', text: 'What a lovely colour she is.', pre: 0.9 },
    { id: 'like', who: 'sister', text: "I don't like them." },
    { id: 'can', who: 'tailor', text: 'What can I do for you?', pre: 0.4 },
  ],
  again(P) {
    const L = [{ id: 'fog', who: 'tailor', text: "You're letting the fog in." }];
    if (P.how === 'won') L.push({ id: 'still', who: 'mage', mood: 'surprised', text: "They're still sewing that up!" }, { id: 'bad', who: 'tailor', text: 'You cut very badly.' }, { id: 'sry', who: 'hero', mood: 'embarrassed', text: 'Sorry.' });
    else if (P.how === 'lost') L.push({ id: 'well', who: 'tailor', text: "You've mended well. Who did the stitches?" }, { id: 'idid', who: 'healer', mood: 'neutral', text: 'Me.' }, { id: 'even', who: 'tailor', text: 'Small. Even. Very good.' }, { id: 'thx', who: 'healer', mood: 'embarrassed', text: '...Thank you?' });
    else if (P.how === 'mended') L.push({ id: 'held', who: 'tailor', text: 'The scarf has held.' }, { id: 'yes', who: 'hero', mood: 'half', text: 'It has, yeah.' }, { id: 'eat', who: 'tailor', text: "You're forty round the chest now. You've been eating." });
    else L.push({ id: 'shut', who: 'tailor', text: "And you still can't close it." }, { id: 'btn', who: 'duelist', mood: 'embarrassed', text: 'It needs a button.' });
    L.push({ id: 'can', who: 'tailor', text: P.how === 'won' ? 'Is it the sky again?' : 'What can I do for you?', pre: 0.3 }); return L;
  },
  MEND: [
    { id: 'fix', who: 'hero', mood: 'neutral', text: 'Could you fix the scarf?', pre: 0.2 },
    { id: 'arms', who: 'tailor', text: 'Arms out, please.' },
    { id: 'only', who: 'hero', mood: 'half', text: "It's only the scarf." },
    { id: 'arms2', who: 'tailor', friends: { duelist: 'soft' }, cueWord: "Arms", text: 'Arms out, please.' },
    { id: 'num', who: 'tailor', friends: { hero: 'duck' }, text: 'Thirty-nine and a half. You carry more on the right.' },
    { id: 'sword', who: 'hero', mood: 'neutral', friends: { archer: 'tilt' }, cueWord: "sword", text: "That's the sword." },
    { id: 'there', who: 'tailor', text: "There. It won't do that again." },
    { id: 'where', who: 'mage', mood: 'surprised', text: "Where was it? I can't even see where it was!" },
    { id: 'wrote', who: 'archer', mood: 'neutral', text: 'What are you writing down?' },
    { id: 'his', who: 'tailor', friends: { healer: 'bow' }, cueWord: "numbers", text: 'His numbers.' },
    { id: 'what', who: 'archer', mood: 'worried', text: 'What for?' },
    { id: 'next', who: 'tailor', text: 'Next time.' },
  ],
  MENDB: [
    { id: 'fix', who: 'hero', mood: 'neutral', text: 'Is anything loose?', pre: 0.2 },
    { id: 'arms', who: 'tailor', text: 'Arms out, please.' },
    { id: 'only', who: 'hero', mood: 'tired', text: 'I know, I know.' },
    { id: 'num', who: 'tailor', text: "You've lost a button. The third one down." },
    { id: 'there', who: 'tailor', text: 'There.' },
    { id: 'where', who: 'hero', mood: 'surprised', text: 'I had a button missing?' },
    { id: 'his', who: 'tailor', text: 'Since the spring.' },
  ],
  SKY: [
    { id: 'did', who: 'hero', mood: 'determined', text: 'Did you cut the sky?', pre: 0.2 },
    { id: 'idid', who: 'tailor', text: "I did. It was all one piece. You can't make anything out of one piece." },
    { id: 'under', who: 'healer', mood: 'stern', text: 'There were people under it.' },
    { id: 'mid', who: 'tailor', text: 'I only took the middle.' },
    { id: 'back', who: 'hero', mood: 'determined', text: 'Put it back.' },
    { id: 'taken', who: 'tailor', friends: { mage: 'tilt' }, text: "I can't. It's been taken in." },
    { id: 'inwh', who: 'duelist', mood: 'surprised', text: 'Taken in where?' },
    { id: 'waist', who: 'tailor', text: 'At the waist.' },
    { id: 'thr', who: 'tailor', text: 'I would like that thread, though. For the collar. I have looked everywhere for that colour.', pre: 0.5 },
    { id: 'her', who: 'duelist', mood: 'worried', text: "{hero}, get her behind us. They're talking about your sister." },
    { id: 'tell', who: 'sister', friends: { hero: 'nod' }, text: "I heard. Tell them no." },
    { id: 'no', who: 'hero', mood: 'determined', text: "You heard her. Leave my sister alone." },
    { id: 'hold', who: 'tailor', text: "Then I'll need you all to stand very still.", pre: 0.4 },
  ],
  SKYB: [
    { id: 'did', who: 'hero', mood: 'determined', text: "We've come about the sky.", pre: 0.2 },
    { id: 'idid', who: 'tailor', text: 'You can have it when I have finished with it.' },
    { id: 'back', who: 'hero', mood: 'neutral', text: "When's that?" },
    { id: 'taken', who: 'tailor', text: "I don't know. I keep being interrupted." },
    { id: 'hold', who: 'tailor', text: 'Stand still, please. All of you.', pre: 0.4 },
  ],
  LEAVE: [
    { id: 'go', who: 'hero', mood: 'half', text: "We'll leave you to it.", pre: 0.2 },
    { id: 'close', who: 'tailor', text: 'Thank you. Would you close it behind you?' },
    { id: 'how', who: 'mage', mood: 'worried', text: 'How do you close it?' },
    { id: 'pull', who: 'archer', mood: 'neutral', text: 'Pull that side.' },
    { id: 'am', who: 'duelist', mood: 'neutral', text: "I am! Somebody take my end. I can't get my sleeve out." },
    { id: 'spr', who: 'mage', mood: 'surprised', friends: { duelist: 'lean' }, text: "It's come open again!" },
    { id: 'button', who: 'duelist', mood: 'neutral', text: 'Is there a button?' },
    { id: 'none', who: 'tailor', text: 'There is not.' },
    { id: 'leave', who: 'tailor', text: "Leave it. I'll do it.", pre: 0.9 },
  ],
  LEAVEB: [
    { id: 'go', who: 'hero', mood: 'half', text: 'We were just passing.', pre: 0.2 },
    { id: 'close', who: 'tailor', text: 'Would you like me to close it?' },
    { id: 'how', who: 'duelist', mood: 'embarrassed', text: 'Yes, please.' },
  ],
  CHOICES: [
    { label: 'Let them see to it', sub: 'No fight. {hero} takes 8% less damage for the rest of the run', go: 'mend' },
    { label: 'Ask about the sky', sub: 'The hardest fight in the game. The run goes on after a win or a loss', go: 'sky' },
    { label: 'Leave', sub: 'Nothing gained, nothing lost', go: 'leave' },
  ],

  start(s, then) {
    this.past = ltPast(); this.K = []; this.bookT = this.shutT = 0; this.CHOICES = this.CHOICES.filter(c => c.go !== 'book').flatMap(c => (c.go === 'leave' && this.runs().length ? [{ label: 'Read their notebook', sub: 'It is open on the table', go: 'book' }, c] : [c]));
    Crossroads.start.call(this, s, then); const here = ['hero'].concat((s.party || []).map(p => p.kind)); this.kinds = TH_ORDER.filter(k => k === 'sister' || here.includes(k)).concat('tailor');
    this.LINES = this.cast(this.past ? this.again(this.past) : this.FIRST); this.plan(); this.fx0 = Fx.list; Fx.list = [];
  },
  // ---- their notebook, open on the table once there is something in it: a close look at it from the choice, and back to the choice
  runs() { return (this.past && this.past.runs) || []; },
  bookK() { return this.bookT ? smooth(clamp((App.wall - this.bookT) / 0.65, 0, 1)) * (this.shutT ? 1 - smooth(clamp((App.wall - this.shutT) / 0.4, 0, 1)) : 1) : 0; },
  pick(i) { if (this.CHOICES[i].go !== 'book') return Crossroads.pick.call(this, i); if (App.wall - this.chooseT < 0.35) return; Sfx.play('ui'); if (typeof SOUNDS !== 'undefined' && SOUNDS.nobPage) Sfx.play('nobPage', 0.1); this.phase = 'book'; this.bookT = App.wall; this.shutT = 0; },
  key(code) { if (this.phase !== 'book') return Crossroads.key.call(this, code); if (!this.shutT && App.wall - this.bookT > 0.4 && (ACT_KEYS.has(code) || DODGE_KEYS.has(code))) { this.shutT = App.wall; Sfx.play('uiBack'); } return true; },
  keysNow() { return this.phase === 'book' ? [['SPACE', 'put it down']] : null; },
  drawUI(t) { if (this.phase === 'book' && this.shutT && App.wall - this.shutT > 0.4) { this.phase = 'choose'; this.chooseT = App.wall; this.bookT = 0; } const k = this.bookK(); if (k > 0.35) this.drawBook((k - 0.35) / 0.65); Crossroads.drawUI.call(this, t); },
  NOTES: { hero: 'Chest 39 1/2. More on the right.', mage: "Arm 22. Won't stand still.", duelist: 'Arm 26. Breathes in.', archer: "Arm 25. Won't put the bow down.", healer: 'Arm 24. Does her own stitches.' },
  drawBook(k) {
    const g = UI.g, R = this.runs(), P = this.past, W = 372, H = 206, x = 134, y = 80, z = lerp(0.07, 1, k), mid = x + W / 2, INKD = '#33222c', DIM = '#7c6660', RED = '#b01c34';
    // (it comes up off the table: out of the little one there)
    g.save(); g.globalAlpha = clamp(k * 4, 0, 1); g.imageSmoothingEnabled = false; if (k < 1) { g.translate(lerp(482, 320, k), lerp(126, 184, k)); g.scale(z, z); g.translate(-320, -184); } uiBox(x - 3, y + 5, W + 10, H + 4, 'rgba(6,3,12,0.55)'); uiBox(x - 5, y - 4, W + 10, H + 8, '#4a0e1c'); uiBox(x - 4, y - 3, W + 8, H + 6, '#8c2438'); uiBox(x - 4, y - 3, W + 8, 1, '#c84a58');
    uiBox(x + 1, y + 2, W - 2, H, '#a89880'); uiBox(x, y + 1, W, H - 1, '#cbbda4'); uiBox(x, y, W, H - 2, '#efe6d2');
    for (let i = 0; i < 10; i++) { const a = 0.26 * Math.pow(1 - i / 10, 1.6); uiBox(mid - 1 - i, y, 1, H - 2, `rgba(90,60,50,${a})`); uiBox(mid + i, y, 1, H - 2, `rgba(90,60,50,${a * 0.8})`); }
    for (let j = 0; j < 11; j++) { uiBox(x + 12, y + 31 + j * 15, W / 2 - 26, 1, '#dccfb8'); uiBox(mid + 14, y + 31 + j * 15, W / 2 - 26, 1, '#dccfb8'); }
    // the left page: everyone's numbers
    thInk('MEASUREMENTS', x + 14, y + 18, RED, 1);
    TH_BOOK.filter(q => this.kinds.includes(q)).forEach((q, i) => { thInk(KITS[q].name, x + 14, y + 43 + i * 30, INKD); thInk(this.NOTES[q], x + 14, y + 58 + i * 30, DIM); });
    // the right page: every fight so far, how much of you they went home with
    const X = mid + 16, n0 = Math.max(0, (P.won || 0) + (P.lost || 0) - R.length); thInk('PIECES TAKEN', X, y + 18, RED, 1);
    R.forEach((r, i) => { const Y = y + 43 + i * 15; thInk('Fight ' + (n0 + i + 1), X, Y, INKD); thInk(r.n ? String(r.n) : 'none', X + 70, Y, INKD); thInk(r.w ? 'won' : 'lost', X + 122, Y, DIM); if (!r.n) for (const [a, b] of [[0, 4], [1, 5], [2, 6], [3, 5], [4, 4], [5, 2], [6, 1], [7, -1], [8, -2]]) uiBox(X + 98 + a, Y - 7 + b, 2, 2, RED); });
    if (P.best) { uiBox(X, y + H - 32, W / 2 - 32, 1, RED); thInk('Best time', X, y + H - 14, INKD); thInk(Math.floor(P.best / 60) + ':' + String(P.best % 60).padStart(2, '0'), X + 122, y + H - 14, RED); }
    // the thread they keep the page with
    for (let i = 0; i < 26; i++) uiBox(Math.round(mid + 1.6 * Math.sin(i * 0.3 + App.wall * 1.4) * i / 26), y + H - 6 + i, 1, 1, i % 3 ? '#e8404c' : '#ffb0a8'); g.restore();
  },
  idx() { return -1; },          // (no gestures by who speaks first: those are the crossroads' own)
  li(id) { for (let i = this.LINES.length - 1; i >= 0; i--) if (this.LINES[i].id === id) return i; return -1; },
  St(id, d = 0) { const i = this.li(id); return i < 0 ? Infinity : this.S[i] + d; }, En(id, d = 0) { const i = this.li(id); return i < 0 ? Infinity : this.E[i] + d; },
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {}; T.turn = T.duck = T.stop = T.stance = T.run = T.b = Infinity; T.in = 0.9; T.lag = 0.55; T.mW = T.mM = T.mS = T.mB = T.out = T.tw = T.shut = Infinity; T.tug = [];
    this.wait = (i, t) => (i === 0 ? Math.max(t, this.past ? 3.4 : 2.9) : i === this.li('touch') ? Math.max(t, 4) : t); this.times(0, 0); T.choice = this.E[this.LINES.length - 1] + 0.3; this.out = this.len = Infinity;
    T.up = this.St('col', -0.75); T.dn = this.En('like', 0.1); this.sew(1.2, T.up - 0.3); if (T.dn < 1e6) this.sew(T.dn + 0.5, 1e4); else this.K.push([1e4, 'arSew', 0]);
  },
  // their hands: a list of [when, pose, how long it takes to get there]
  act(t, p, d = 0.3) { if (t < 1e6) this.K.push([t, p, d]); },
  sew(a, b) { this.SW = (this.SW || []).filter(q => q[0] < a).concat([[a, b]]); },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length, P = this.past, at = id => { for (let i = i0; i < this.LINES.length; i++) if (this.LINES[i].id === id) return i; return -9; }; this.go = go; T.b = t;
    this.LINES = this.LINES.concat(this.cast({ mend: P && P.how === 'mended' ? this.MENDB : this.MEND, sky: P && (P.won || P.lost) ? this.SKYB : this.SKY, leave: P && P.how === 'left' ? this.LEAVEB : this.LEAVE }[go]));
    this.wait = (i, u) => {
      if (go === 'mend') {          // (over to him; the arms; the tape; the needle; the book; and back)
        if (i === at('arms')) { this.sew(0, 0); T.mW = u - 0.2; return u + 1.2; } if (i === at('num')) { T.arms = this.S[at('only') > 0 ? at('only') : at('arms')] + 1.3; T.mM = Math.max(u, T.arms + 0.3); return T.mM + 1.5; }
        if (i === at('there')) { T.mS = u + 0.1; T.mE = T.mS + 2.5; T.arms1 = T.mE + 0.5; return T.mE; } if (i === at('wrote')) { T.mN = this.S[at('where')] + 0.5; return u; } if (i === at('next')) return u + 0.6;
      }
      if (go === 'leave') {
        if (i === at('how') && at('pull') > 0) { T.go = this.S[at('close')] + 1; return T.go + 3.9; } if (i === at('am')) { T.tug.push(this.S[at('pull')] + 0.7); return u + 0.5; } if (i === at('spr')) { T.tug.push(u); return u + 1.1; } if (i === at('button')) { T.tug.push(u + 0.1); return u + 0.9; }
        if (i === at('leave')) { T.sigh = u - 0.7; return u + 0.2; }
      }
      return u;
    };
    const end = this.times(i0, t); this.phase = 'branch'; this.out = end + 0.4;
    if (go === 'mend') { if (!(T.mN < 1e6)) T.mN = T.mE + 0.9; T.mB = this.out + 9; }
    if (go === 'leave') { if (!(T.go < 1e6)) { T.go = this.St('how', 0.9); T.sigh = T.go + 1; T.tw = T.go + 1.6; } else T.tw = this.St('leave', 0.9); this.sew(0, 0); T.shut = Math.max(T.tw + 3.0, T.go + 3.8); this.out = T.shut + 2.6; }
    if (go === 'sky') { const a = this.St('thr', -0.4), b = this.St('hold', -0.6), c = this.En('hold'); if (a < 1e6) { this.sew(0, a); T.up2 = a; T.dn2 = b; } this.sew(Math.min(b, c) + 0.3, 1e4); this.out = this.En('hold') + 0.2; }
    this.len = this.out + 1.0;
  },

  // ---------------------------------------------------------------- where everyone is
  open(t) {          // (how far the slit is open, 0 to 1)
    const T = this.T; let k = smooth(clamp((t - 0.25) / 0.6, 0, 1)); const last = T.in + T.lag * (this.kinds.length - 1) + 0.5; k *= lerp(1, 0.42, smooth(clamp((t - last) / 1.2, 0, 1)));
    if (this.go === 'leave') { k = lerp(k, 1, smooth(clamp((t - T.go) / 0.8, 0, 1))); for (const a of T.tug) { const u = t - a; if (u > 0 && u < 1.2) k = u < 0.55 ? lerp(1, 0.12, smooth(u / 0.55)) + 0.04 * Math.sin(u * 60) : 0.12 + 0.88 * (1 - Math.exp(-(u - 0.55) * 14) * Math.cos((u - 0.55) * 30)); } }
    return k;
  },
  pathIn(k) { const [x, y] = TH_AT.stop[k]; return [[TH_SLIT[0], 286], [lerp(TH_SLIT[0], x, 0.45), lerp(286, y, 0.7)], [x, y]]; },
  place(k, t) {
    const T = this.T; if (k === 'tailor') return this.themAt(t); const n = this.kinds.indexOf(k), [x, y] = TH_AT.stop[k], a = T.in + T.lag * n;
    if (this.go === 'leave' && t > T.go) { const m = this.kinds.length - 2 - n, b = T.go + 0.2 + 0.3 * [...this.kinds].filter(q => q !== 'tailor').sort((p, q) => TH_AT.stop[p][0] - TH_AT.stop[q][0]).indexOf(k); void m; const w = this.walk(t, b, [[x, y], [lerp(x, TH_SLIT[0], 0.5), lerp(y, 288, 0.6)], [TH_SLIT[0], 286]], 92); return Object.assign(w, { dir: t < b - 0.05 || t > T.go + 2.9 ? 1 : -1, a: w.done ? 0 : 1 }); }
    const w = this.walk(t, a, this.pathIn(k), k === 'sister' ? 78 : 70); return Object.assign(w, { dir: 1, a: t < a ? 0 : smooth(clamp((t - a) / 0.22, 0, 1)) });
  },
  themAt(t) {
    const T = this.T, [x, y] = TH_AT.them, hx = TH_AT.stop.hero[0] + 36, hy = TH_AT.stop.hero[1] - 3; let w = { x, y, on: 0, gone: 0 }, dir = -1;
    const glide = (a, x0, y0, x1, y1, v = 62) => { const D = Math.hypot(x1 - x0, y1 - y0), d = D / v + 0.3, u = clamp((t - a) / d, 0, 1), k = smooth(u); return { x: lerp(x0, x1, k), y: lerp(y0, y1, k), on: Math.min(1, 5 * Math.min(u, 1 - u)), gone: D * k }; };
    if (this.go === 'mend' && t > T.mW) { w = glide(T.mW, x, y, hx, hy); }
    if (this.go === 'leave' && t > T.tw) { w = glide(T.tw, x, y, TH_SLIT[0] + 30, 288, 150); if (t > T.shut + 1.1) { w = glide(T.shut + 1.1, TH_SLIT[0] + 30, 288, x, y, 90); dir = 1; } }
    return Object.assign(w, { dir, a: 1 });
  },
  pickPose(t) {          // (a pose of theirs by name, with nothing in their hands but what it says)
    const P = TLR_POSES, T = this.T, n = (o, f) => Object.assign({}, P[f || 'arSew'], { sm: 0, tp: 0 }, o), L = [], add = (a, p, d) => { if (a < 1e6) L.push([a, p, d]); }, sew = q => { const f = (t * 0.62 + q) % 1, u = f < 0.45 ? smooth(f / 0.45) : 1 - smooth((f - 0.45) / 0.55); return poseMix(n({}), n({}, 'arSewB'), u); };
    const LOOK = n({ nd: 1, tip: -5, rHx: 15, rHy: -40, lHx: 11, lHy: -34, lean: 1 }), STAND = n({ nd: 0, tip: 2, lean: 0, rHx: 6, rHy: -36, lHx: 4, lHy: -34, lf: 0 }, 'arR'), ASK = n({ nd: 0, tip: 4, rHx: 22, rHy: -46, lHx: 18, lHy: -40, lean: 3, lf: 1 });
    add(-9, sew(0), 0); add(T.up, LOOK, 0.5); add(T.dn, sew(0), 0.4); add(T.up2, LOOK, 0.45); add(T.dn2, sew(0), 0.4);
    if (this.go === 'mend') { add(T.mW, STAND, 0.35); add(this.St('arms', -0.1), ASK, 0.25); add(this.St('arms2', -0.1), n({ nd: 0, tip: 2, rHx: 26, rHy: -48, lHx: 21, lHy: -41, lean: 4, lf: 1 }), 0.2);
      add(T.mM, Object.assign({}, P.msB, { sm: 0, tp: 2 }), 0.3); add(T.mM + 0.8, Object.assign({}, P.msC, { sm: 0, tp: 2 }), 0.3); add(T.mM + 1.3, Object.assign({}, P.msLook, { sm: 0, tp: 2 }), 0.25); add(T.mS, null, 0.3); add(T.mE - 0.45, Object.assign({}, n({}, 'arBite'), { lean: 12 }), 0.16); add(T.mE - 0.2, n({ nd: 1 }, 'arBiteB'), 0.08); add(T.mE + 0.3, STAND, 0.4); add(T.mN, Object.assign({}, P.write, { sm: 0 }), 0.35); }
    if (this.go === 'leave') { add(T.b + 0.2, sew(0), 0.3); add(T.sigh, n({ nd: 0, drop: 3, lean: 6, tip: 20, rHx: 8, rHy: -28, lHx: -4, lHy: -28, lf: 0 }, 'arR'), 0.45); add(T.tw, STAND, 0.35); add(T.shut - 0.1, n({ nd: 2, lean: 6, tip: 12, rHx: 10, rHy: -34, lHx: 26, lHy: -14, lf: 1 }), 0.3); add(T.shut + 0.05, n({ nd: 2, lean: -1, tip: -12, rHx: 8, rHy: -34, lHx: 25, lHy: -76, lf: 1 }), 0.62); add(T.shut + 0.86, n({ nd: 0 }, 'arBiteB'), 0.1); add(T.shut + 1.1, STAND, 0.35); }
    L.sort((a, b) => a[0] - b[0]); let i = L.length - 1; while (i > 0 && t < L[i][0]) i--; const work = () => { const f = (t * 1.5) % 1, u = f < 0.4 ? smooth(f / 0.4) : 1 - smooth((f - 0.4) / 0.6); return n({ nd: 1, lean: 11, tip: 16, rHx: 22 + 5 * u, rHy: -42 - 11 * u, lHx: 24, lHy: -38 }); }, val = q => q[1] || work();
    const a = val(L[i]), d = L[i][2]; if (!i || !d || t > L[i][0] + d) return Object.assign({}, a); return poseMix(val(L[i - 1]), a, smooth(clamp((t - L[i][0]) / d, 0, 1)));
  },
  talkOf(p, k, t) {          // (whoever is speaking leans to it a little)
    for (let i = 0; i < this.LINES.length; i++) { if (this.LINES[i].who !== k || t < this.S[i] - 0.3 || t > this.E[i] + 0.4) continue; const w = this.ev(t, this.S[i] - 0.1, this.E[i] - 0.4, 0.22, 0.4), q = t - this.S[i], b = Math.max(0, Math.sin(q * 7.4)) * (q < (this.C[i][this.LINES[i].text.length - 1] || 0) ? 1 : 0); p.lean = (p.lean || 0) + 2.2 * w; p.tip = (p.tip || 0) + (1.6 * b - 1) * w; } return p;
  },
  pose(k, t) {
    const T = this.T, C = this.P[k];
    if (k === 'tailor') { const p = this.pickPose(t), s = Math.sin(t * 1.7); p.drop = (p.drop || 0) + 0.5 + 0.5 * s; p.sw = 3 * Math.sin(t * 1.1) - 9 * C.on * C.dir * (C.dir < 0 ? -1 : 1) * -1; p.sf = (p.sf || 0) + 0.12 * C.on; p.tm = Math.floor(t * 12); if (C.on > 0.05) { p.lean = (p.lean || 0) + 4 * C.on; p.go = C.on > 0.3 ? 1 : 0; p.gait = C.gone / 28; } p.wx = C.x; p.wy = C.y; p.wd = C.dir; p.got = []; p.gn = 0; return this.talkOf(p, k, t); }
    if (k === 'sister') {
      const A = SIS_POSES; let p = Object.assign({}, A.idle); if (C.on > 0.01) { const ph = (C.gone / 17) % 2, u = ph < 1 ? smooth(ph) : 1 - smooth(ph - 1); return poseMix(p, poseMix(A.runA, A.runB, u), smooth(clamp(C.on * 1.6, 0, 1))); }
      // (close in behind him, lower than she needs to be; lower again when they look at her)
      const lk = Math.max(this.ev(t, T.up - 0.1, T.dn + 1.2, 0.18, 0.8), T.up2 < 1e6 ? this.ev(t, T.up2, this.out + 2, 0.18, 0.5) : 0); return A.kneel ? poseMix(p, A.kneel, 0.16 + 0.3 * lk) : p;
    }
    const p = Crossroads.pose.call(this, k, t); if (!p) return p; this.talkOf(p, k, t); const n = this.St('wet'), s = this.St('sorry');
    if (k === 'mage') { const e = this.ev(t, n - 0.2, this.St('touch', 0.5), 0.3, 0.3); p.tip -= 7 * e; p.lean += 2 * e; const f = this.ev(t, s - 0.4, s + 1.2, 0.15, 0.5); p.fear = Math.max(p.fear || 0, 0.7 * f); }
    if (k !== 'mage') { const e = this.ev(t, this.St('sea', -1.4), this.St('touch'), 0.5, 0.6) + this.ev(t, this.St('piece', -0.3), this.En('piece'), 0.3, 0.5); p.tip -= 5 * Math.min(1, e); }
    return p;
  },
  heroAt(t) {
    const o = Crossroads.heroAt.call(this, t), T = this.T, { pz } = GC, st = this.heroStride(0, 0).st, flat = (hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 });
    // the end of his scarf held up to see; his arms out to the sides; stepping in front of her
    const a = this.ev(t, this.St('has', -0.6), this.En('has', 0.2), 0.3, 0.4), b = this.go === 'mend' ? this.ev(t, T.arms, T.arms1, 0.35, 0.4) : 0, c = Math.max(this.ev(t, this.St('col', 0.9), this.St('can', 0.3), 0.25, 0.6), this.go === 'sky' ? this.ev(t, this.St('her', 0.3), this.out + 2, 0.25, 0.5) : 0);
    if (a > 0) o.p = poseMix(o.p, flat({ f: 9, s: 6, u: 88 }, { f: 13, s: -4, u: 84 }, 0.14), a); if (c > 0) o.p = poseMix(o.p, flat({ f: -6, s: 15, u: 74 }, { f: 12, s: -8, u: 74 }, 0.06), c); if (b > 0) o.p = poseMix(o.p, flat({ f: 19, s: 9, u: 100 }, { f: -17, s: -9, u: 98 }, -0.04), b); return o;
  },
  sprite(kind, t) {
    if (kind === 'sister') {          // (on Ash's own kind of rig: stepped here every frame, as a fight does it)
      const A = ART.sister, C = this.P.sister, S = this.seats.sister = this.seats.sister || { v: { x: 0, y: 0, lift: 0, u: { id: 9, side: 'hero', kind: 'sister' } }, st: {}, m: {} }, v = S.v, p = this.pose('sister', t);
      if (S.t != null && t < S.t) v.gc = null; S.t = t; v.x = C.x; v.y = C.y; v.lift = 0; v.flip = C.dir < 0; const live = A.live(v, p, t, null, null), key = live.key; if (key !== S.key) { S.key = key; A.draw(p, S.st, { live }); S.flip = null; } if (C.dir < 0) { if (!S.flip) S.flip = sprFlip(S.st, S.m); return S.m; } return S.st;
    }
    return Crossroads.sprite.call(this, kind, t);
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, K = [], k = (at, x, y, z) => { if (at < 1e6) K.push([Math.max(0, at), { x, y, z }]); }, W = [352, 212, 1.32], ALL = [386, 226, 1.62], THEM = [474, 214, 2.2], RAILS = [196, 160, 1.75], HE = [384, 218, 2.0];
    if (this.past) { k(0, 236, 218, 1.5); k(2.2, 250, 218, 1.5); k(3.3, ...ALL); }
    else {
      k(0, 170, 226, 1.9); k(1.6, 180, 226, 1.9); k(this.St('walls', -0.2), 250, 206, 1.35); k(this.St('sea', -0.6), 250, 206, 1.35); k(this.St('sea', 0.5), ...RAILS); k(this.En('wet', -0.5), RAILS[0] + 20, RAILS[1], RAILS[2]); k(this.St('touch', 0.5), ...THEM); k(this.St('sorry', 1), ...THEM);
      k(this.St('me', 0.1), ...HE); k(this.En('has', -0.2), ...HE); k(this.St('make', 0.2), ...ALL); k(this.En('make', -0.3), ...ALL); k(this.St('tues', 0.4), 478, 142, 2.6); k(this.En('tues', 0.2), 478, 142, 2.6); k(this.St('skirt', -0.1), ...ALL); k(this.En('skirt', 0), 480, 230, 2.75); k(this.En('piece', -0.4), 480, 230, 2.75); k(T.up - 0.1, 482, 216, 2.7); k(this.En('col', -0.3), 482, 216, 2.7); k(this.St('like', 0.4), 350, 238, 2.3); k(this.En('like', 0), 350, 238, 2.3); k(this.St('can', 0.5), ...ALL);
    }
    k(T.choice - 0.95, ...ALL); k(T.choice + 0.3, ...W); if (this.go) { k(T.b, ...W); k(T.b + 0.9, ...ALL); }
    if (this.go === 'mend') { k(T.mW + 0.4, ...ALL); k(T.mM, 374, 228, 2.15); k(T.mS, 374, 228, 2.15); k(T.mS + 0.7, 372, 234, 2.5); k(T.mE, 372, 234, 2.5); k(T.mE + 0.9, 350, 230, 1.85); k(this.St('his', 0), 350, 230, 1.85); k(this.St('next', -0.4), 386, 220, 2.2); k(this.out, 386, 220, 2.35); }
    if (this.go === 'sky') { k(this.St('idid', 0), ...ALL); k(this.St('idid', 1), ...THEM); k(this.En('idid', -0.3), ...THEM); k(this.St('under', 0.6), ...ALL); k(T.up2 - 0.2, ...ALL); k(T.up2 + 0.8, 480, 214, 2.5); k(this.En('thr', -0.3), 480, 214, 2.5); k(this.St('her', 0.5), 344, 238, 2.1); k(this.En('no', 0), 344, 238, 2.1); k(this.St('hold', 0.4), ...ALL); k(this.out, 390, 224, 1.5); }
    if (this.go === 'leave') { k(T.go, ...ALL); k(T.go + 1.7, 190, 222, 1.7); k(T.sigh - 0.6, 190, 222, 1.7); k(T.sigh + 0.1, 480, 218, 2.1); k(T.tw, 480, 218, 2.1); k(T.shut - 0.5, 156, 226, 2.1); k(T.shut + 1.1, 156, 226, 2.1); k(this.out, 240, 218, 1.6); }
    let i = K.length - 1; while (i > 0 && t < K[i][0]) i--; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 1 : smooth(clamp((t - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1)); return { x: lerp(a[1].x, b[1].x, u), y: lerp(a[1].y, b[1].y, u), z: lerp(a[1].z, b[1].z, u) };
  },
  song() { const t = this.clock(), T = this.T; if (t > T.up && !(this.go === 'mend' || this.go === 'leave')) return null; return 'event'; },

  // ---------------------------------------------------------------- the slit: the pier's fog on the other side of it, white along both edges, a red end of thread at the bottom
  drawSlit(q, t) {
    const [cx, cy, h] = TH_SLIT, T = this.T, k = this.open(t); if (t < 0.12) return; const grow = smooth(clamp((t - 0.12) / 0.3, 0, 1)), done = this.go === 'leave' ? clamp((t - T.shut) / 0.72, 0, 1) : 0, top = Math.round(cy - h / 2), fade = this.go === 'leave' ? 1 - clamp((t - T.shut - 1.4) / 0.9, 0, 1) : 1;
    for (let j = 0; j < h; j++) {
      const v = j / h; if (Math.abs(v - 0.5) * 2 > grow) continue; const y = top + j, x = cx + 4 * Math.sin(v * 5 + 0.6) + 1.3 * Math.sin(v * 13 + t), up = 1 - v < done * 1.04, z = Math.pow(Math.sin(Math.PI * v), 0.75), w = up ? 0 : k * 15 * z;
      if (w > 0.7) { for (let i = -Math.round(w); i <= Math.round(w); i++) { const X = Math.round(x + i), fog = flbNoise((x + i) / 19 + t * 0.09, y / 9, 4901), pier = y > cy + 34, m = pier ? (Math.round(y * 0.7) % 4 === 0 ? 1 : 2) : clamp(Math.round(3 + 2.2 * v * -1 + 2.6 * fog + (bayer(X, y) - 0.5)), 2, 5); q.fillStyle = ['#1c2c38', '#2c4250', '#466474', '#6c8c98', '#98b2b8', '#c4d6d4'][m]; q.fillRect(X, y, 1, 1); } q.fillStyle = '#ffffff'; q.fillRect(Math.round(x - w) - 1, y, 1, 1); q.fillRect(Math.round(x + w) + 1, y, 1, 1); q.globalAlpha = 0.35; q.fillStyle = '#cfe4ff'; q.fillRect(Math.round(x - w) - 3, y, 2, 1); q.fillRect(Math.round(x + w) + 2, y, 2, 1); q.globalAlpha = 1; }
      else if (!up) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(x), y, 1, 1); } else if (j % 7 < 5) { q.globalAlpha = fade; const s = j % 7 - 2; q.fillStyle = Math.abs(s) < 2 ? '#ff4458' : '#a81c30'; q.fillRect(Math.round(x + s * 0.9), y, 1, 1); q.globalAlpha = 1; }
    }
    if (!done) for (let i = 0; i < 13; i++) { q.fillStyle = i % 5 ? '#ff4458' : '#ffb4ac'; q.fillRect(Math.round(cx + 4 * Math.sin(5.6) + 1.6 * Math.sin(i * 0.5 + t * 1.8)), top + h - 2 + i, 1, 1); }
    // two of them on the other side of it, looking in
    if (this.go === 'leave' && t > T.go + 3 && !done) {
      q.save(); q.beginPath(); for (let j = 0; j <= h; j += 2) { const v = j / h, x = cx + 4 * Math.sin(v * 5 + 0.6) + 1.3 * Math.sin(v * 13 + t), w = k * 15 * Math.pow(Math.sin(Math.PI * Math.min(1, v)), 0.75); q[j ? 'lineTo' : 'moveTo'](x - w, top + j); } for (let j = h; j >= 0; j -= 2) { const v = j / h, x = cx + 4 * Math.sin(v * 5 + 0.6) + 1.3 * Math.sin(v * 13 + t), w = k * 15 * Math.pow(Math.sin(Math.PI * Math.min(1, v)), 0.75); q.lineTo(x + w, top + j); } q.clip();
      const e = smooth(clamp((t - T.go - 3) / 0.6, 0, 1)); for (const [id, dx, dy] of [['duelist', -9, -13], ['mage', 6, -9]]) { const st = this.sp && this.sp[id]; if (!st || !st.w || !this.here(id)) continue; q.globalAlpha = 0.9 * e; q.imageSmoothingEnabled = false; q.drawImage(st.c, 0, 0, st.w, st.h, Math.round(cx + dx + st.ox), Math.round(288 + dy + 10 * (1 - e) + st.oy), st.w, st.h); } q.globalAlpha = 1; q.restore();
    }
    // hands on both sides of it, pulling
    if (this.go === 'leave') for (const a of T.tug) { const u = t - a; if (u < -0.3 || u > 0.6) continue; for (const [s, c] of [[-1, '#f0c0a0'], [1, '#e8b090']]) { const w = k * 15, y = cy - 6 + s * 8; for (let f = 0; f < 4; f++) { q.fillStyle = '#2a1820'; q.fillRect(Math.round(cx + s * w - 3), y + f * 3 - 1, 6, 4); q.fillStyle = f % 2 ? c : '#ffd8b8'; q.fillRect(Math.round(cx + s * w - 2), y + f * 3, 4, 2); } } }
  },
  // the thread from their needle to what they're sewing; the notebook shut on the table when it isn't in their hands
  drawBits(q, t) {
    const T = this.T, x = 580, y = 166; if (this.runs().length && !(this.go === 'mend' && t > T.mN)) {          // (open, a thread across it to keep the page)
      const R = (a, b, w, h, c) => { q.fillStyle = c; q.fillRect(x - 3 + a, y - 2 + b, w, h); }; R(-1, 0, 23, 8, '#1a1020'); R(0, 1, 21, 6, '#7c2030'); R(1, 0, 9, 6, '#d8ccb4'); R(11, 0, 9, 6, '#efe6d2'); R(1, 0, 9, 1, '#efe6d2'); R(10, 0, 1, 6, '#8a7060'); for (let j = 0; j < 2; j++) { R(2, 2 + j * 2, 6, 1, '#8a7868'); R(12, 2 + j * 2, 4, 1, '#8a7868'); } R(17, 2, 1, 1, '#c01c30'); R(18, 1, 1, 1, '#c01c30'); R(10, 6, 1, 4, '#ff4458');
    } else if (!(this.go === 'mend' && t > T.mN)) { q.fillStyle = '#1a1020'; q.fillRect(x - 1, y - 1, 15, 6); q.fillStyle = '#7c2030'; q.fillRect(x, y, 13, 4); q.fillStyle = '#c84a58'; q.fillRect(x, y, 13, 1); q.fillStyle = '#e8e0d0'; q.fillRect(x, y + 3, 13, 1); }
    // his scarf: one end of it with a thread hanging, till it's seen to
    const H = this.P.hero; if (H && !(this.go === 'mend' && t > T.mE) && !(this.past && this.past.mended) && (H.a == null || H.a > 0.9) && !(this.go === 'leave' && t > T.go)) { const a = this.ev(t, this.St('has', -0.6), this.En('has', 0.2), 0.3, 0.4), X = H.x - 5 + 15 * a, Y = H.y - 26 - 8 * a; for (let i = 0; i < 8; i++) { q.fillStyle = i % 3 ? '#e8404c' : '#ffb0a8'; q.fillRect(Math.round(X - i * 0.4 * (1 - a) + 1.4 * Math.sin(i * 0.7 + t * 2.4) * i / 8), Math.round(Y + i), 1, 1); } }
    if (this.go === 'mend' && t > T.mE - 0.1 && t < T.mE + 1.2) { const u = (t - T.mE + 0.1) / 1.3, X = H.x + 8, Y = H.y - 34; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 3 + 13 * easeOut(u); if (hash2(i, 3, 4903) < u) continue; q.fillStyle = i % 2 ? '#ffffff' : '#ffd0d4'; q.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r * 0.8), 1, 1); } }
  },
  sounds(t) {
    const T = this.T; this.cue('open', 0.2, 'tlrRip'); for (let i = 0; i < this.kinds.length - 1; i++) this.cue('in' + i, T.in + T.lag * i + 0.12, 'step');
    if (this.go === 'mend') { this.cue('sk', T.mW, 'tlrSkirt'); this.cue('tape', T.mM, 'tlrTape'); this.cue('tape2', T.mM + 0.8, 'tlrTape'); for (let i = 0; i < 3; i++) this.cue('st' + i, T.mS + 0.35 + i * 0.66, 'tlrThr'); this.cue('snap', T.mE - 0.2, 'tlrSnap'); this.cue('wr', T.mN + 0.4, 'tlrWrite'); this.cue('wr2', T.mN + 1.3, 'tlrWrite'); }
    if (this.go === 'leave') { T.tug.forEach((a, i) => { this.cue('tg' + i, a, 'tlrCreak'); this.cue('sp' + i, a + 0.55, 'tlrTwang'); }); this.cue('sk', T.tw, 'tlrSkirt'); this.cue('zip', T.shut, 'tlrZip'); this.cue('sn', T.shut + 0.86, 'tlrSnap'); }
    if (this.go) this.cue('fade', this.out, 'whoosh'); const f = Math.floor((t * 0.62) % 1 * 100), b = Math.floor(t * 0.62); if (t > 1.5 && f > 40 && this.sewN !== b && this.phase !== 'branch' && t < 1e4) { this.sewN = b; if (b % 2) Sfx.play('tlrThr', 0, { k: 0.9 + 0.2 * hash2(b, 1, 5), g: 0.5 }); }
  },
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T; if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); } if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    this.sounds(t); const sp = this.sp = {}; for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); if (k === 'hero') this.P.hero.a = this.place('hero', t).a; }
    const c = this.camera(t), bk = this.bookK(), SX = 640, SY = 324, f0 = Lens.focus; if (bk) { c.x = lerp(c.x, 588, bk); c.y = lerp(c.y, 178, bk); c.z = lerp(c.z, 3, bk); } c.x += 2 * Math.sin(t * 0.31); c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z); Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use('workroom'); const g = Lens.begin(); Stage.draw(g); Light.build(App.wall, []); Light.apply(g); Lens.chunky(q => { this.drawBits(q, t); this.drawSlit(q, t); });
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w && s.at.a > 0.02).sort((a, b) => a.at.y - b.at.y);
    for (const s of all) { const L = Light.at(s.at.x); g.save(); g.globalAlpha *= s.at.a; sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); g.restore(); } for (const s of all) { const L = Light.at(s.at.x); g.save(); g.globalAlpha *= s.at.a; sprDraw(g, s.st, s.at.x, s.at.y, { shade: L.shade, rimL: L.rimL, rimR: L.rimR }); g.restore(); }
    Lens.chunky(q => Fx.draw(q, t)); Stage.drawFront(g); { const A = FIELD_ANIM.workroom; g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; void A; g.restore(); g.imageSmoothingEnabled = false; } Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0; uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  end() { Fx.list = this.fx0 || []; this.SW = null; Crossroads.end.call(this); },
}));
