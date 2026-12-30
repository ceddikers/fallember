'use strict';
// THE TOLL's scene (plan 44 section 4.6; plan 45 step 26): area 2 act 3's road event, played on the Ember Hills. Built on the
// Painter's scene (js/scene-painter.js), which is built on the crossroads (js/crossroads.js).
//
//   - the party walks in from the left. The road goes through a narrow cut in the rock, and a man is sitting in it with his
//     eyes shut, nine weapons on a rack behind him. There is a heap of other people's weapons by the road: one more for
//     every time the party has lost to him. One of his eyes opens;
//   - the choice comes up (js/collect.js: what each one does);
//   - SHOW HIM: he asks them to choose. Eight weapons are laid out; the party picks three, and he uses them in that order.
//     Pointing at one shows how he fights with it and the boon it can win. One they have beaten has a cloth tied round it.
//     Then he shuts his eyes again, and the fight opens on that (ARRIVE.collector).
//   - PAY THE TOLL: he takes a spare piece, and they walk past him.
//   - ASK ABOUT THE WOODEN SWORD: he tells them, and they are back at the choice. Once ever.
//   - met before: he remembers how it went (collPast).
const TLP = {
  stop: { archer: [346, 289], mage: [320, 295], duelist: [298, 286], hero: [274, 293], healer: [250, 288] },
  seat: [452, 285], pile: [574, 284], rockL: 352, rockR: 530,
};
const TL_ORDER = ['archer', 'mage', 'duelist', 'hero', 'healer'];
const tlName = w => CQ_PICKS[w].name.toLowerCase();

// ---------------------------------------------------------------- the eight, as they are offered
const CQ_PICKS = {
  1: { name: 'Halberd', word: 'cqHalberd' },
  2: { name: 'Meteor Hammer', word: 'cqHammer' },
  3: { name: 'Shield and Spear', word: 'cqShield' },
  5: { name: 'Hooked Blades', word: 'cqHooks' },
  6: { name: 'War Fork', word: 'cqFork' },
  7: { name: 'Iron Staff', word: 'cqStaff' },
  8: { name: 'Long Axe', word: 'cqAxe' },
  9: { name: 'Chain Whip', word: 'cqWhip' },
};

// ---------------------------------------------------------------- his poses sitting down (ARRIVE.collector's seat)
{
  const Z = { w: 0, wh: 0, rg: 1, sit: 1, drop: 20, ff: 6, fb: -6, rHx: -16, rHy: -32, lHx: 17, lHy: -32 }, A = (n, o) => cqPoseAdd(n, Object.assign({}, Z, o));
  A('tRest', { tip: 2, lean: 0, face: 0 });
  A('tOpen', { tip: 4, lean: 2, lHx: 27, lHy: -43, face: 0 });                       // one open hand held out to them
  A('tBoth', { tip: -2, lean: -1, rHx: -2, rHy: -44, lHx: 25, lHy: -46, face: 0 });      // both hands open
  A('tLean', { tip: 8, lean: 7, lHx: 14, lHy: -34, rHx: -10, rHy: -34, face: 5 });       // leaning in to hear it: the brow up
  A('tBack', { tip: -6, lean: -3, rHx: -20, rHy: -50, lHx: 16, lHy: -33, face: 2 });      // a hand back on the rack behind him
  A('tLow', { tip: 18, lean: 5, lHx: 24, lHy: -36, face: 4 });                          // looking at what he has been given
  A('tNod', { tip: 24, lean: 6, rHx: -10, rHy: -34, lHx: 13, lHy: -34, face: 3 });       // a bow from where he sits
  A('tGlad', { tip: -2, lean: 1, lHx: 20, lHy: -38, face: 2 });
}

const Toll = Object.assign(Object.create(Painter), {
  NAMES: castTags({ collector: 'THE COLLECTOR' }),
  FIRST: [
    { id: 'see', who: 'mage', mood: 'neutral', text: "There's a man sitting in the middle of the road." },
    { who: 'archer', mood: 'neutral', text: "There's no way round him. It's rock on both sides." },
    { id: 'know', who: 'duelist', mood: 'surprised', text: "I know that sword. See the gold cup? I used to practise with the man who owned it." },
    { id: 'hi', who: 'collector', friends: { duelist: 'bow' }, text: "He had a lovely lunge. Good evening. I'm afraid there's a toll on this road." },
    { who: 'healer', mood: 'neutral', text: 'How much?' },
    { id: 'ask', who: 'collector', text: "I'd like you to show me a move I haven't seen before. You can use any weapon you like." },
    { id: 'what', who: 'hero', mood: 'neutral', text: 'What happened to the people who left those?' },
    { id: 'them', who: 'collector', friends: { healer: 'look' }, text: 'They lost, and then they walked home. I asked if I could keep the swords, and they said yes.' },
    { who: 'duelist', mood: 'neutral', text: "And if we don't want to fight?" },
    { id: 'last', who: 'collector', text: "Then I'd take one piece of gear you aren't using. I look after everything I'm given." },
  ],
  AGAIN: {
    won: [
      { id: 'see', who: 'archer', mood: 'neutral', text: "He's still sitting there." },
      { id: 'hi', who: 'collector', text: 'Good evening. I was hoping it would be you.' },
      { who: 'mage', mood: 'happy', text: 'Did you work out how we did it?' },
      { id: 'ask', who: 'collector', text: "No, and I've tried it every morning. I'd like to see it again, if you have time." },
      { id: 'last', who: 'collector', text: "Or there's the toll, if you're in a hurry." },
    ],
    lost: [
      { id: 'see', who: 'mage', mood: 'worried', text: "It's the man with all the weapons." },
      { id: 'hi', who: 'collector', text: 'Good evening. Has everybody healed up?' },
      { who: 'healer', mood: 'stern', text: 'Yes, and it took me two days.' },
      { id: 'ask', who: 'collector', text: () => { const P = Toll.past || {}, m = P.token && MOVES[P.token]; return m ? `I'm sorry about that. I've been practising ${m.name} since you left, and my feet are still wrong. I'd like to see yours again.` : "I'm sorry about that. I've been thinking about how you move since you left, and I'd like to see it again."; } },
      { who: 'duelist', mood: 'determined', text: "You'll get a good look at it this time." },
      { id: 'last', who: 'collector', text: "I hope so. The toll is still there, if you'd rather do that." },
    ],
    paid: [
      { id: 'see', who: 'mage', mood: 'neutral', text: "It's the man who took our gear." },
      { id: 'hi', who: 'collector', text: "Good evening. It's all safe, and I've oiled the straps." },
      { who: 'hero', mood: 'neutral', text: 'Can we have it back?' },
      { id: 'ask', who: 'collector', text: "Of course. Beat me and I'll give it all back. I would love to see what you've learnt." },
      { id: 'last', who: 'collector', text: 'Or I could look after another piece for you.' },
    ],
    free: [
      { id: 'see', who: 'archer', mood: 'neutral', text: "He's still sitting there." },
      { id: 'hi', who: 'collector', text: 'Good evening. You had nothing to spare the last time.' },
      { who: 'healer', mood: 'smile', text: 'You let us by anyway. Thank you for that.' },
      { id: 'ask', who: 'collector', text: "You're welcome. I'd still much rather see how you fight." },
      { id: 'last', who: 'collector', text: "It's up to you, though. I won't stop you either way." },
    ],
  },
  SHOW: [
    { id: 'ok', who: 'hero', mood: 'determined', text: "All right, we'll show you.", pre: 0.3 },
    { id: 'eight', who: 'collector', friends: { duelist: 'lean', archer: 'tilt' }, cueWord: "carry", text: "Good. I can carry three weapons into the ring. Pick any three of the eight and I'll use them in that order." },
  ],
  SHOWN: [
    { id: 'first', who: 'collector', text: () => `The ${tlName(collPicks(Run.s)[0])} first, then. Would you all stand back a little? It takes me a moment to get up.` },
  ],
  PAY: [
    { id: 'ok', who: 'hero', mood: 'neutral', text: "We'll pay. You can have this.", pre: 0.3 },
    { id: 'take', who: 'collector', text: () => `Thank you. I'll keep your ${Toll.piece} somewhere dry.` },
    { who: 'mage', mood: 'worried', text: 'Will we get it back?' },
    { id: 'bye', who: 'collector', text: 'Yes, as soon as you beat me. I hope you come and try.' },
    { id: 'wait', who: 'collector', text: "Wait, do you want to see the rest of the collection? I've got the spoons just here." },
    { id: 'spoons', who: 'mage', mood: 'surprised', text: 'You collect spoons too?' },
    { id: 'come', who: 'hero', mood: 'embarrassed', text: "Sophie, you've got that look. We haven't got time to see every spoon." },
    { id: 'forty', who: 'collector', text: "There's only forty of them! It won't take long!" },
  ],
  FREE: [
    { id: 'ok', who: 'hero', mood: 'neutral', text: "We'll pay. We don't have much with us, though.", pre: 0.3 },
    { id: 'take', who: 'collector', text: "No, you're using all of that. I can't take something you still need." },
    { who: 'mage', mood: 'surprised', text: 'So what do we owe you?' },
    { id: 'bye', who: 'collector', friends: { healer: 'breath' }, text: 'Nothing. Go on past, and mind the loose stones.' },
    { id: 'wait', who: 'collector', text: "Unless you've time to stay and look at the rest of my collection? I've just sorted the spoons." },
    { id: 'spoons', who: 'mage', mood: 'surprised', text: 'You collect spoons too?' },
    { id: 'come', who: 'hero', mood: 'embarrassed', text: "If you let him start we'll be here all night. Come on, Sophie." },
    { id: 'forty', who: 'collector', text: "There's only forty of them! It won't take long!" },
  ],
  WOOD: [
    { id: 'why', who: 'mage', mood: 'neutral', text: "What's the wooden one for? It's the only one without a tassel.", pre: 0.2 },
    { id: 'rail', who: 'collector', text: 'That was my first sword. My teacher cut it out of a fence rail when I was six.' },
    { who: 'duelist', mood: 'neutral', text: "Did your teacher give you the tassels too?" },
    { id: 'won', who: 'collector', friends: { mage: 'soft' }, text: "No, each one came from somebody I beat. The wooden sword was a gift, so I left it bare." },
    { who: 'hero', mood: 'neutral', text: 'Do you still fight with it?' },
    { id: 'foot', who: 'collector', text: "Yes, when I've run out of the others. It's the one I know best. If you ever see it, watch my front foot." },
  ],
  // ---------------------------------------------------------------- starting
  start(s, then) {
    const here = ['hero'].concat((s.party || []).map(p => p.kind));
    this.kinds = TL_ORDER.filter(k => here.includes(k)).concat('collector');
    this.here = k => this.kinds.includes(k);
    this.then = then; this.sel = 0; this.go = null; this.picked = null; this.cues = {};
    this.seats = {}; this.P = {}; this.bowl = null; this.heroDrawn = false; this.out = Infinity;
    this.got = []; this.row = 0; s.tollPicks = null; this.leaves = [];
    this.past = this.pastFix !== undefined ? this.pastFix : collPast();
    { const p = collSpare(); this.piece = p ? GEAR[p.id].name : null; }
    this.LINES = this.cast(this.past && this.AGAIN[this.past.how] ? this.AGAIN[this.past.how] : this.FIRST);
    this.plan();
    this.phase = 'intro'; this.t0 = App.wall;
  },
  cast(L) { return Crossroads.cast.call(this, L).map(l => (typeof l.text === 'function' ? Object.assign({}, l, { text: l.text() }) : l)); },

  // ---------------------------------------------------------------- the clock
  plan() {
    this.S = []; this.E = []; this.C = []; const T = this.T = {};
    T.walk = 0.5; T.arrive = T.walk + 130 / XR.V + 0.4; T.b = Infinity;
    const iH = this.li('hi');
    this.wait = (i, t) => {
      if (i === 0) return Math.max(t, 1.5);
      if (i === iH) { T.eye = Math.max(t, T.arrive - 0.3); return T.eye + 0.9; }          // (an eye opens before he says a word)
      return t;
    };
    this.times(0, 0);
    T.choice = this.E[this.LINES.length - 1] + 0.2; T.ask = T.choice;
    this.out = Infinity; this.len = Infinity;
    this.himKeys();
  },
  branch(go) {
    const t = this.clock(), T = this.T, i0 = this.LINES.length;
    const L = go === 'fight' ? this.SHOW : go === 'wood' ? this.WOOD : this.piece ? this.PAY : this.FREE;
    // (a second question uses the same words for its lines: only the newest counts)
    this.LINES.forEach(l => { if (L.some(n => n.id && n.id === l.id)) l.id = null; });
    this.LINES = this.LINES.concat(this.cast(L)); this.go = go; T.b = t;
    this.wait = (i, u) => (go === 'pay' && this.LINES[i].id === 'wait' ? u + 0.5 : u);          // (they are already walking past him)
    const end = this.times(i0, t);
    if (go === 'fight') { T.pick = end + 0.1; this.out = this.len = Infinity; }
    else if (go === 'wood') { T.back = end + 0.1; this.out = this.len = Infinity; if (typeof Bank !== 'undefined') { collKeep({ asked: true }); Bank.save(); } }
    else { T.go = this.En('bye') - 0.5; T.on = this.En('come') - 0.5; T.turn = T.go + 4.6; this.out = Math.max(end, T.go + 2.6); this.len = this.out + 1.0; }
    this.phase = 'branch'; this.himKeys();
  },
  // the three are chosen: what he says about it, and his eyes shut again
  chosen() {
    const t = this.clock(), i0 = this.LINES.length, T = this.T;
    if (Run.s) Run.s.tollPicks = this.got.slice();
    this.LINES = this.LINES.concat(this.cast(this.SHOWN)); const end = this.times(i0, t + 0.45); T.said = t; T.shut = end - 0.4;
    this.out = end + 0.9; this.len = this.out + 1.0; this.phase = 'branch'; this.himKeys(); Sfx.play('cqPlates');
  },

  // ---------------------------------------------------------------- him: one list of key poses for the whole scene
  himKeys() {
    const T = this.T, K = [], key = (t, pose, d, ease) => { if (t < 1e6) K.push({ t, pose, in: Math.max(0.01, d), ease }); };
    key(0, 'aSit', 0.01); key(T.eye, 'aSit', 0.01); key(T.eye + 0.24, 'aEye', 0.24); key(T.eye + 0.8, 'aEye', 0.01);
    const say = { hi: 'tOpen', ask: 'tLean', them: 'tBack', last: 'tBoth', eight: 'tBack', first: 'tGlad', take: this.go === 'pay' && this.piece ? 'tLow' : 'tBoth', bye: 'tGlad', wait: 'tOpen', forty: 'tBoth', rail: 'tBack', won: 'tOpen', foot: 'tLean' };
    let cur = 'aEye', freeAt = T.eye + 0.82;
    this.LINES.forEach((l, i) => {
      if (l.who !== 'collector' || !say[l.id]) return;
      const a = Math.max(this.S[i] - 0.1, freeAt), b = this.E[i] - 0.3, p = say[l.id]; if (b < a + 0.7) return;
      key(a, cur, 0.01); key(a + 0.4, p, 0.4); key(b, p, 0.01); cur = 'tRest'; key(b + 0.5, cur, 0.5); freeAt = b + 0.52;
    });
    if (T.shut) { for (let i = K.length - 1; i >= 0; i--) if (K[i].t > T.shut - 0.02) K.splice(i, 1); key(T.shut - 0.01, K[K.length - 1].pose, 0.01); key(T.shut + 0.6, 'aSit', 0.6); }
    this.HK = K.sort((a, b) => a.t - b.t);
  },
  himPose(t) {
    const q = cqQ(t), T = this.T, p = Object.assign({}, poseAt(this.HK, CQ_POSES, 'aSit', q));
    // (one thing or another, never half way: his face changes at the middle of the move)
    { const K = this.HK; let i = K.length - 1; while (i > 0 && K[i].t - K[i].in * 0.5 > q) i--; p.face = CQ_POSES[K[i].pose].face; }
    for (const c of ['sit', 'w', 'wh', 'rg']) p[c] = Math.round(p[c]);
    p.sho += Math.floor(q * 10) % 18 < 9 ? 0 : 1;
    const N = this.lineAt(t); if (N && N.L.who === 'collector' && N.n < N.L.text.length && Math.floor(q * 7) % 2) p.tip += 2.5;
    // a nod to them as they go by
    if (this.go === 'pay') { const k = this.ev(t, T.go + 0.6, T.go + 1.6, 0.5, 0.5); if (k > 0) { p.tip += 16 * k; p.lean += 4 * k; if (k > 0.6) p.face = 3; } }
    // when they are past him he turns on his seat to look after them. The rack stays where it stands (drawRack)
    if (this.go === 'pay' && q > T.turn - 0.2) { const k = this.ev(q, T.turn - 0.2, T.turn, 0.2, 0.25); p.nrk = 1; p.yw = 0.9 * k; p.tip += 5 * k; }
    return p;
  },

  // ---------------------------------------------------------------- where they are
  pathIn(k) { const [x, y] = TLP.stop[k]; return [[x - 130, y + 3], [x - 62, y - 2], [x, y]]; },
  place(k, t) {
    const T = this.T, off = { archer: 0.25, mage: 0.19, duelist: 0.12, hero: 0.06, healer: 0 }[k] || 0;
    if (k === 'collector') return { x: TLP.seat[0], y: TLP.seat[1], dir: this.go === 'pay' && t >= T.turn ? 1 : -1, gone: 0, on: 0 };
    const w = this.walk(t, T.walk - off, this.pathIn(k), XR.V), [x, y] = TLP.stop[k];
    if (!w.done || !this.go || this.go === 'wood') return Object.assign(w, { dir: 1 });
    if (this.go === 'fight' && T.said) {
      // ("stand back a little")
      const d = { archer: [-58, -4], mage: [-64, 4], duelist: [-8, 8], hero: [12, 1], healer: [-40, -2] }[k];
      return Object.assign(this.walk(t, this.word('first', 'stand') + 0.2 + off, [[x, y], [x + d[0], y + d[1]]], XR.V * 1.2), { dir: 1 });
    }
    if (this.go === 'pay') {
      // the hero takes it over to him; then they all go past in front, one behind the other, and on through the cut
      const gap = TLP.stop.archer[0] - x, c = [396, 296];
      // (they stop just past him while Sophie asks about the spoons, and go on when the hero has said his piece)
      const row = this.piece ? ['hero', 'archer', 'mage', 'duelist', 'healer'] : TL_ORDER, i = row.indexOf(k), X = [614, 588, 560, 534, 502][i], Y = [306, 309, 305, 308, 304][i];
      if (t >= T.on - 0.1) return Object.assign(this.walk(t, T.on + 0.2 * i, [[X, Y], [X + 50, 306], [X + 170, 300]], 32), { dir: 1 });
      if (k === 'hero' && this.piece) { const h = this.walk(t, this.St('ok') + 0.2, [[x, y], [330, 304], c], 46); if (t < T.go + 0.4) return Object.assign(h, { dir: 1 }); return Object.assign(this.walk(t, T.go + 0.4, [c, [430, 307], [510, 308], [X, Y]], 31), { dir: this.ev(t, this.St('come') - 0.1, T.on - 0.4, 0.01) > 0.5 ? -1 : 1 }); }
      return Object.assign(this.walk(t, T.go + gap / 60, [[x, y], [x + 50, 306], [490, 308], [X, Y]], 31), { dir: k === 'mage' && t > this.St('spoons') - 0.35 ? -1 : 1 });
    }
    return Object.assign(w, { dir: 1 });
  },

  // ---------------------------------------------------------------- the acting
  pose(k, t) {
    const C = this.P[k]; if (k === 'collector') return this.himPose(t);
    const breath = id => (Math.floor((Math.floor(t * 10) / 10 + id * 2.3) * 10) % 30 < 15 ? 0 : 1);
    const arm = this.go === 'fight' && this.T.said ? this.up(t, this.T.said + { archer: 2.6, mage: 3.0, duelist: 2.2, healer: 3.2 }[k], 0.5) * (1 - C.on) : 0;
    // the duelist goes down on his heels to look at the heap, and back up when he is spoken to
    const look = k === 'duelist' ? this.ev(t, this.St('know') - 0.2, this.St('hi') - 0.2, 0.5, 0.5) : 0;
    let p;
    if (k === 'mage') {
      p = Object.assign({}, MAGE_POSES.idle);
      if (C.on > 0.01) { const ph = C.gone / 3.3; p.drop += C.on * (0.3 + 0.9 * Math.abs(Math.cos(ph))); p.lean += C.on; p.tip += 2 * C.on; }
      p.drop += breath(3);
      return poseMix(p, MAGE_POSES.ready, arm);
    }
    if (k === 'archer') p = poseMix(castPose(ARCH_POSES.idle), castPose(ARCH_POSES.ready), arm);
    else if (k === 'duelist') p = poseMix(Object.assign(castPose(DUEL_POSES.idle), { wk: 0 }), Object.assign(castPose(DUEL_POSES.ready), { wk: 0 }), arm);
    else if (k === 'healer') p = poseMix(castPose(HEAL_POSES.idle), castPose(HEAL_POSES.ready), arm);
    if (!p) return null;
    this.castWalk(p, C.gone, C.on);
    p.drop += (C.on > 0.1 ? 0 : breath({ duelist: 2, archer: 1, healer: 4 }[k] || 0)) + 2 * look; p.lean += 3 * look; p.tip += 8 * look;
    return p;
  },
  heroAt(t) {
    const H = this.HERO, { pz } = GC, C = this.place('hero', t), T = this.T, SIDE_L = { f: 2, s: -8, u: 70 };
    const flat = (st, hR, hL, lean) => gcFlat(pz({ st, crouch: 0, leanF: lean, twist: 0, hR, hL, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 1 }), S = this.heroStride(C.gone, C.on);
    // the piece held out to him, until he has it
    const give = this.go === 'pay' && this.piece ? this.ev(t, this.St('ok') + 2.2, this.St('take') + 0.5, 0.5, 0.5) : 0;
    let p = flat(S.st, H.side, SIDE_L, 0.04 + 0.06 * C.on); if (give > 0) p = poseMix(p, flat(S.st, H.side, { f: 9, s: -3, u: 78 }, 0.1), give);
    const sw = Math.sin(TAU * S.ph); p.hRf += 2 * C.on * sw; p.hLf -= 2 * C.on * sw * (1 - give);
    const arm = this.go === 'fight' && T.said ? this.up(t, T.said + 2.4, 0.45) * (1 - C.on) : 0;
    if (arm) p = poseMix(p, GCH.poses.idle, arm);
    p.sth += 2.4 * (1 - arm);
    if (C.on < 0.02) { p.stOn = 0; p.lunge = arm > 0.4 ? 1 : 0; }
    this.heroDrawn = this.go === 'fight' && T.said && t > T.said + 2.6;
    return { x: C.x, y: C.y, ang: C.dir < 0 ? Math.PI : 0, p, walking: C.on > 0.05, ladle: null, glance: false };
  },
  sprite(kind, t) {
    if (kind === 'collector' && !this.seats.collector) this.seats.collector = { v: { x: 0, y: 0, lift: 0, art: ART.collector, flip: true, u: { id: 0, side: 'enemy', mem: {}, lost: 0 } }, st: {}, m: {} };
    return Crossroads.sprite.call(this, kind, t);
  },

  // ---------------------------------------------------------------- the camera
  camera(t) {
    const T = this.T, lead = this.P.archer ? this.P.archer.x : 200, keys = [], K = (at, x, y, z) => { if (at < 1e6) keys.push([at, { x, y, z }]); };
    const wide = [384, 228, 1.5], him = [432, 226, 2.05], talk = [388, 232, 1.75], menu = [400, 180, 1.4];
    K(1.6, 330, 222, 1.35);
    const iK = this.li('know'); if (iK >= 0) { K(this.S[iK] - 0.2, ...wide); K(this.S[iK] + 1.1, 560, 246, 2.3); K(this.E[iK] - 0.1, 560, 246, 2.3); }
    K(T.eye - 0.5, ...(iK >= 0 ? [520, 240, 2.1] : wide)); K(T.eye + 0.5, 446, 218, 2.5);
    const iH = this.li('hi'); K(this.E[iH] - 0.1, 444, 220, 2.45); K(this.E[iH] + 1, ...talk);
    for (const id of ['ask', 'them']) { const i = this.li(id); if (i >= 0) { K(this.S[i] - 0.1, ...talk); K(this.S[i] + 1, ...him); K(this.E[i] - 0.1, ...him); K(this.E[i] + 0.9, ...talk); } }
    K(T.choice - 0.95, ...talk); K(T.choice + 0.3, ...menu);
    if (this.go === 'wood' || T.back) { const b = T.wb || T.b; K(b, ...menu); K(b + 1, ...talk); const i = this.li('rail'); K(this.S[i] - 0.1, ...talk); K(this.S[i] + 1.1, 470, 196, 2.5); K(this.E[i], 470, 196, 2.5); K(this.E[i] + 1, ...talk); const f = this.li('foot'); K(this.S[f], ...talk); K(this.S[f] + 1, ...him); K(T.back - 0.95, ...him); K(T.back + 0.3, ...menu); }
    if (this.go === 'fight') { K(T.b, ...menu); K(T.b + 1, ...talk); K(this.St('eight') + 0.1, ...talk); K(this.St('eight') + 1.2, 440, 214, 2.1); if (T.said) { K(T.said, 440, 214, 2.1); K(this.St('first') + 1, ...talk); K(T.shut - 0.2, ...talk); K(T.shut + 1.2, 440, 222, 2.3); } }
    if (this.go === 'pay') { K(T.b, ...menu); K(T.b + 1.2, 400, 234, 1.95); K(this.St('take'), 400, 234, 1.95); K(this.St('take') + 1, 430, 232, 2.2); K(T.go - 0.2, 430, 232, 2.2); K(T.go + 2, 470, 222, 1.6); }
    keys.sort((a, b) => a[0] - b[0]);
    this.easePans(keys);
    const F0 = { x: lead + 110, y: 212, z: 1.25 };
    let i = keys.length - 1; while (i > 0 && t < keys[i][0]) i--;
    if (t < keys[0][0]) return F0;
    if (i === 0) { const k = smooth((t - keys[0][0]) / Math.max(0.01, keys[1][0] - keys[0][0])), b = keys[1][1]; return { x: lerp(F0.x, b.x, k), y: lerp(F0.y, b.y, k), z: lerp(F0.z, b.z, k) }; }
    const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], k = b === a ? 1 : smooth((t - a[0]) / Math.max(0.01, b[0] - a[0]));
    return { x: lerp(a[1].x, b[1].x, k), y: lerp(a[1].y, b[1].y, k), z: lerp(a[1].z, b[1].z, k) };
  },
  song() { return this.go === 'fight' && this.T.shut && this.clock() > this.T.shut && SONGS['boss-collector'] ? 'boss-collector' : 'event'; },

  // ---------------------------------------------------------------- one frame
  draw(ctx) {
    const t = this.t = this.clock(), T = this.T;
    if (this.phase === 'intro' && t >= T.choice) { this.phase = 'choose'; this.chooseT = App.wall; Sfx.play('uiMove'); }
    if (this.phase === 'branch' && this.go === 'wood' && t >= T.back) { this.phase = 'choose'; this.go = null; T.wb = T.b; this.sel = 0; this.chooseT = App.wall; Sfx.play('uiMove'); }
    if (this.phase === 'branch' && this.go === 'fight' && !T.said && t >= T.pick) { this.phase = 'pick'; this.pickT = App.wall; this.sel = 0; this.row = 0; Sfx.play('cqPlates'); }
    if (this.phase === 'branch' && t >= this.len) { this.end(); return; }
    this.cue('eye', T.eye - 0.1, 'cqTick'); this.cue('rat', T.eye + 1.1, 'cqRattle');
    if (this.go === 'fight' && T.said) { this.cue('draw', T.said + 2.5, 'rvSwish'); this.cue('shut', T.shut + 0.1, 'cqCloth'); }
    if (this.go === 'pay') this.cue('take', this.St('take') + 0.5, 'cqCloth');
    if (this.go) this.cue('fade', this.out, 'whoosh');
    const c = this.camera(t), SX = 640, SY = 324, f0 = Lens.focus;
    c.z = Math.max(c.z, 1); c.x = clamp(c.x, AW / 2 / c.z, AW - AW / 2 / c.z); c.y = clamp(c.y, SY / APX / c.z, AH - (AH - SY / APX) / c.z);
    Cam.zoom = c.z; Cam.ox = SX - VW / 2 - (c.x * APX - VW / 2) * c.z; Cam.oy = SY - VH / 2 - (c.y * APX - VH / 2) * c.z;
    Stage.use('hills');
    const sp = {};
    for (const k of this.kinds) { if (k !== 'hero') this.P[k] = this.place(k, t); sp[k] = this.sprite(k, t); }
    const g = Lens.begin();
    Stage.draw(g); Light.build(App.wall, []); Light.apply(g);
    const all = this.kinds.map(k => ({ k, at: this.P[k], st: sp[k] })).filter(s => s.st && s.st.w).sort((a, b) => a.at.y - b.at.y);
    Lens.chunky(q => this.drawCut(q, t));
    for (const s of all) { const L = Light.at(s.at.x); sprShadow(g, s.st, s.at.x, s.at.y, L.sx, L.sy, L.sh); }
    for (const s of all) { const L = Light.at(s.at.x); if (s.k === 'collector' && (this.seats.collector.p || {}).nrk) nnRack(g, this.rackSt = this.rackSt || {}, s.at.x + 26, s.at.y, -1, CQ_ALL); sprDraw(g, s.st, s.at.x, s.at.y, { shade: L.shade, rimL: L.rimL, rimR: L.rimR }); }
    Lens.chunky(q => this.drawGift(q, t));
    Stage.drawFront(g);
    Lens.end(ctx, { tilt: 0.85 }); Lens.focus = f0;
    uiBegin(); this.drawUI(t); uiEnd(ctx);
  },
  // the rock on either side of the road, and the heap
  drawCut(q, t) {
    const R = tollRocks(), n = TOLL_HEAP + Math.min(8, (this.past && this.past.lost) || 0), H = tollHeap(n);
    q.drawImage(R.l.c, 0, 0, R.l.w, R.l.h, TLP.rockL + R.l.ox, 277 + R.l.oy, R.l.w, R.l.h); q.drawImage(R.r.c, 0, 0, R.r.w, R.r.h, TLP.rockR + R.r.ox, 277 + R.r.oy, R.r.w, R.r.h);
    q.globalAlpha = 0.42; q.fillStyle = '#080306'; q.fillRect(TLP.rockL - 6, 276, 84, 3); q.fillRect(TLP.rockR - 8, 276, 130, 3); q.fillRect(TLP.pile[0] - 26, TLP.pile[1] - 1, 54, 3); q.globalAlpha = 1;
    q.drawImage(H.c, 0, 0, H.w, H.h, TLP.pile[0] + H.ox, TLP.pile[1] + H.oy, H.w, H.h);
    // the light going along the gold cup, now and then
    const u = (t % 4.2) / 0.5; if (u < 1) { const [x, y] = [TLP.pile[0] - 9, TLP.pile[1] - 22], r = Math.round(4 * Math.sin(Math.PI * u)); q.fillStyle = '#fff6d0'; q.fillRect(x - r, y, 2 * r + 1, 1); q.fillRect(x, y - r, 1, 2 * r + 1); }
  },
  // what they give him: in the hero's hand, then in his
  drawGift(q, t) {
    if (this.go !== 'pay' || !this.piece) return;
    const T = this.T, a = this.St('ok') + 1.6, b = this.St('take') + 0.2, e = T.go - 0.1; if (t < a || t > e + 0.5) return;
    const H = this.P.hero, S = this.seats.collector, h = S && S.p ? cqAt({ x: TLP.seat[0], y: TLP.seat[1], flip: true }, cqRig(S.p).handL) : { x: 424, y: 250 }, k = smooth((t - b) / 0.45), x = Math.round(lerp(H.x + 13, h.x, k)), y = Math.round(lerp(H.y - 21, h.y - 3, k));
    q.globalAlpha = Math.min(1, (t - a) / 0.25) * (1 - clamp((t - e) / 0.4, 0, 1));
    // a thing wrapped in cloth, tied with a cord
    for (const [i, j, w, hh, c] of [[-5, -4, 11, 8, '#1c0e10'], [-4, -3, 9, 6, '#8a6a4c'], [-4, -3, 9, 1, '#c8a47a'], [-4, 2, 9, 1, '#4c3424'], [-1, -4, 2, 8, '#3a1a1c'], [-4, -1, 9, 1, '#5c2a2a'], [-2, -6, 2, 2, '#b4483a'], [1, -6, 2, 2, '#b4483a']]) { q.fillStyle = c; q.fillRect(x + i, y + j, w, hh); }
    q.globalAlpha = 1;
  },

  // ---------------------------------------------------------------- the eight laid out
  cardsXY() { return COLLECT_EIGHT.map((w, i) => ({ w, x: 22 + i * 75, y: 66, W: 70, H: 132 })); },
  goXY() { return { x: 226, y: 298, w: 188, h: 24 }; },
  drawUI(t) {
    Crossroads.drawUI.call(this, t);
    const a = this.phase === 'pick' ? uiEase(App.wall - this.pickT, 0.3) : this.T.said ? 1 - smooth((t - this.T.said) / 0.3) : 0; if (a <= 0.01) return;
    const g = UI.g, full = this.got.length === 3, beat = (this.past && this.past.beat) || [], age = App.wall - this.pickT, cur = COLLECT_EIGHT[this.sel];
    g.save(); g.globalAlpha = a * 0.62; uiBox(0, XR.BAR, AW, AH - 2 * XR.BAR, '#080408'); g.globalAlpha = a;
    uiText('PICK THREE OF HIS WEAPONS', AW / 2, 42, { font: 'M', color: CREAM, align: 'center', edge: 'line' });
    uiText('He uses them in the order you pick', AW / 2, 55, { color: HY.dim, align: 'center', edge: 'line' });
    this.cardsXY().forEach((r, i) => {
      const n = this.got.indexOf(r.w), on = this.row === 0 && i === this.sel, k = uiEase(age - i * 0.04, 0.25), C = CQ_PICK_COL[CQ_SLOT[r.w].C], y = r.y + Math.round((1 - k) * 30) - (n >= 0 ? 5 : 0), art = tollCard(r.w, beat.includes(r.w));
      g.save(); g.globalAlpha = a * k * (full && n < 0 && !on ? 0.55 : 1);
      uiBox(r.x - 1, y - 1, r.W + 2, r.H + 2, on ? HY.gold : n >= 0 ? C[1] : '#0a0607'); uiBox(r.x, y, r.W, r.H, on ? '#33201c' : '#1d1415'); uiBox(r.x, y, r.W, 1, on ? '#6a4030' : '#33221f');
      { const q = g.createRadialGradient(r.x + r.W / 2, y + 54, 4, r.x + r.W / 2, y + 54, 62); q.addColorStop(0, C[2]); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha *= on || n >= 0 ? 0.34 : 0.14; g.fillStyle = q; g.fillRect(r.x, y, r.W, r.H); g.globalAlpha = a * k; }
      g.drawImage(art.c, 0, 0, art.w, art.h, Math.round(r.x + r.W / 2 - art.w / 2), Math.round(y + 59 - art.h / 2), art.w, art.h);
      uiBox(r.x, y + r.H - 18, r.W, 18, '#0e0909'); uiBox(r.x, y + r.H - 19, r.W, 2, C[1]);
      const nm = CQ_PICKS[r.w].name; uiText(nm === 'Shield and Spear' ? 'Shield, Spear' : nm, r.x + r.W / 2, y + r.H - 6, { color: on ? HY.gold : CREAM, align: 'center' });
      if (n >= 0) { uiBox(r.x + 3, y + 3, 14, 14, '#0a0607'); uiBox(r.x + 4, y + 4, 12, 12, C[1]); uiText('' + (n + 1), r.x + 10, y + 13, { color: '#ffffff', align: 'center', edge: 'line' }); }
      g.restore();
    });
    // how he fights with it, and what it can win
    r2Panel(g, 40, 206, 560, 82, { lean: 12 });
    const id = COLLECT_BOON[cur], B = BOONS[id], own = Run.s && Run.owns(id);
    uiText(CQ_PICKS[cur].name.toUpperCase(), 62, 222, { color: CQ_PICK_COL[CQ_SLOT[cur].C][2], track: 1 }); if (beat.includes(cur)) uiText("You've beaten this one", 578, 222, { color: HY.dim, align: 'right' });
    { const G = typeof GLOSS !== 'undefined' && GLOSS[CQ_PICKS[cur].word]; uiText(G ? G.short : '', 62, 236, { color: CREAM }); }          // (the same line as the glossary and his status icon)
    boonIconDraw(id, 62, 247, {}); uiText(own ? B.name + '  (you have it)' : 'Win: ' + B.name, 90, 255, { color: HY.gold });
    uiWrapLines(B.text, 480, { color: HY.cream }).slice(0, 2).forEach((s, i) => uiText(s, 90, 267 + i * 12, { color: HY.cream }));
    const r = this.goXY(), on = this.row === 1;
    if (full) { if (on) r2Blade(g, r.x, r.y, r.w, r.h, age, { lean: 8, tip: 8 }); else r2Slab(g, r.x, r.y, r.w, r.h, { lean: 8 }); uiText('Show him', r.x + r.w / 2, r.y + 16, { font: 'M', color: on ? HOT[0] : CREAM, align: 'center' }); }
    else uiText(`${this.got.length} of 3 picked`, AW / 2, 314, { color: CREAM, align: 'center', edge: 'line' });
    g.restore();
  },
  toggle(w) {
    const i = this.got.indexOf(w);
    if (i >= 0) { this.got.splice(i, 1); Sfx.play('uiBack'); } else if (this.got.length >= 3) { Sfx.play('deny'); return; } else { this.got.push(w); Sfx.play('cqTick'); if (this.got.length === 3) this.row = 1; }
  },
  drawChoice() {
    const C = this.CHOICES, k = uiEase(App.wall - this.chooseT, 0.3), g = UI.g;
    this.rowsXY().forEach((r, i) => {
      const c = C[i], on = i === this.sel, dx = Math.round((1 - uiEase(App.wall - this.chooseT - i * 0.07, 0.25)) * 80);
      g.save(); g.globalAlpha = k;
      if (on) r2Blade(g, r.x + dx - 2, r.y - 1, r.w + 4, r.h + 2, App.wall - this.chooseT, { lean: 10, tip: 10 }); else r2Slab(g, r.x + dx, r.y, r.w, r.h, { lean: 10 });
      uiText(c.label, r.x + dx + 22, r.y + 14, { color: on ? HOT[0] : CREAM, font: 'M' }); uiText(c.sub, r.x + dx + 22, r.y + 27, { color: on ? HY.gold : HY.dim });
      g.restore();
    });
  },

  // ---------------------------------------------------------------- keys and the mouse
  keysNow() { return this.phase === 'pick' ? (this.row ? [['UP', 'change one'], ['SPACE', 'start the fight']] : [['ARROWS', 'choose'], ['SPACE', 'pick'], ['SHIFT', 'take one back']]) : null; },
  key(code) {
    const T = this.T;
    if (this.phase === 'pick') {
      const L = code === 'ArrowLeft' || code === 'KeyA', R = code === 'ArrowRight' || code === 'KeyD', U = code === 'ArrowUp' || code === 'KeyW', D = code === 'ArrowDown' || code === 'KeyS';
      if (L || R) { this.row = 0; this.sel = (this.sel + (L ? 7 : 1)) % 8; Sfx.play('uiMove'); }
      else if (D) { if (this.got.length === 3 && !this.row) { this.row = 1; Sfx.play('uiMove'); } }
      else if (U) { if (this.row) { this.row = 0; Sfx.play('uiMove'); } }
      else if (DODGE_KEYS.has(code)) { if (this.got.length) { this.got.pop(); this.row = 0; Sfx.play('uiBack'); } }
      else if (ACT_KEYS.has(code) && App.wall - this.pickT > 0.35) { if (this.row) this.chosen(); else this.toggle(COLLECT_EIGHT[this.sel]); }
      return true;
    }
    // (on the way to the eight, or back to the choice, the scene has no end yet: a skip goes there, not past it)
    const stop = this.phase === 'branch' ? (this.go === 'fight' && !T.said ? T.pick : this.go === 'wood' ? T.back : null) : null;
    if (stop != null && DODGE_KEYS.has(code)) { Sfx.play('uiBack'); this.t0 = App.wall - stop; return true; }
    if (stop != null && ACT_KEYS.has(code)) return this.readAhead(this.clock(), stop);
    return Crossroads.key.call(this, code);
  },
  hover(x, y) {
    if (this.phase !== 'pick') { Crossroads.hover.call(this, x, y); return; }
    const i = this.cardsXY().findIndex(r => x >= r.x && x < r.x + r.W && y >= r.y - 5 && y < r.y + r.H), r = this.goXY(), b = this.got.length === 3 && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
    if (b) { if (!this.row) { this.row = 1; Sfx.play('uiMove'); } } else if (i >= 0 && (i !== this.sel || this.row)) { this.sel = i; this.row = 0; Sfx.play('uiMove'); }
  },
  click(x, y, button) {
    if (this.phase !== 'pick') { Crossroads.click.call(this, x, y, button); return; }
    if (button === 2) { this.key('ShiftLeft'); return; }
    if (App.wall - this.pickT < 0.35) return;
    const i = this.cardsXY().findIndex(r => x >= r.x && x < r.x + r.W && y >= r.y - 5 && y < r.y + r.H), r = this.goXY();
    if (i >= 0) { this.sel = i; this.row = 0; this.toggle(COLLECT_EIGHT[i]); } else if (this.got.length === 3 && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) this.chosen();
  },
});
// (worked out each time it is asked for: what he would take, and whether they have asked about the sword before)
Object.defineProperty(Toll, 'CHOICES', { configurable: true, get() {
  const P = collPast(), L = [
    { label: 'Show him', sub: 'A hard fight with three weapons you pick. The run goes on after a win or a loss', go: 'fight' },
    { label: 'Pay the toll', sub: Toll.piece ? `He takes your ${Toll.piece}. You get it back when you beat him` : "You have no spare gear, so he'll let you by for nothing", go: 'pay' },
  ];
  if (!(P && P.asked) && !Toll.askedFix) L.push({ label: 'Ask about the wooden sword', sub: 'It costs nothing to ask', go: 'wood' });
  return L;
} });

// ---------------------------------------------------------------- its pictures
// his tassels' colours, dark to light, as the cards use them
const CQ_PICK_COL = { red: ['#5a0f1c', '#c03040', '#ff9a8a'], blue: ['#101c4a', '#2c4ca0', '#8ab0ff'], yellow: ['#5a3a0c', '#c89028', '#ffe08a'], green: ['#12402c', '#2f8a5c', '#8ae0b0'], orange: ['#5a2408', '#c8641c', '#ffb070'], white: ['#4a4654', '#a8a4b4', '#ffffff'], violet: ['#2c1450', '#6a3cb0', '#c8a0ff'], teal: ['#0c3a40', '#1c8a94', '#80e4e8'] };
const TOLL_ART = {}, TOLL_HEAP = 9;
// one weapon stood up for its card. tied: a strip of white cloth round it, for one they have beaten
function tollCard(w, tied) {
  const key = w + (tied ? 't' : ''); if (TOLL_ART[key]) return TOLL_ART[key];
  castRamps(CQ); const R = CQ.R, st = {}, lean = { 1: -84, 2: -84, 3: -74, 5: -84, 6: -86, 7: -78, 8: -84, 9: -86 }[w], at = castAt({ x: 0, y: 0 }, lean), S = CQ_SLOT[w], C = R[S.C], c0 = at(S.L * 0.42 + S.b * 0.5);
  prBegin(-60, -100, 60, 40);
  if (w === 2) { prPart(); prCap(at(0), at(30), 1.2, 1.2, R.shaft); CQ_HEAD.hammer(at, S.L, R); } else cqWeapon(w, at, R, 1);
  if (w === 5) { const b = castAt({ x: 13, y: 2 }, -80); cqWeapon(5, b, R, 1); }          // (a pair of them)
  if (w === 3) cqShield({ x: -8, y: 6 }, -90, 1, R);
  const a = cqTie(w, at), T = [0, 1, 2, 3, 4].map(i => ({ x: a.x + 2.2 * Math.sin(i * 0.8), y: a.y + i * 4 })); cqTassel(a, T, C, w);
  if (tied) { const W = Looks.ramp(['#6a6068', '#a8a0a4', '#e0dcd8', '#ffffff']); prPart(); for (const k of [-1.6, 0, 1.6]) prCap(cqOff(c0, -2.6, k), cqOff(c0, 2.6, k - 0.6), 1, 1, W); prPart(); prCap(cqOff(c0, 2, 1), cqOff(c0, 8, 7), 1.2, 0.7, W); prPart(); prCap(cqOff(c0, 1, 1.5), cqOff(c0, 4, 10), 1.1, 0.6, W); }
  sprKeep(st, true, null, '#ffd8b0');
  return (TOLL_ART[key] = st);
}
// the rock on each side of the cut: slabs on slabs, dark, with the sky's red along their tops
function tollRocks() {
  if (TOLL_ART.rocks) return TOLL_ART.rocks;
  const A = Looks.ramp(['#12070a', '#26131a', '#43232a', '#7a3a34']), B = Looks.ramp(['#1a0b0e', '#341a20', '#5a2e30', '#a04c3c']), D = Looks.ramp(['#0c0508', '#1a0c12', '#2c161c', '#4a2226']);
  const P = (L, R, seed, ang) => { prPart(); prPoly(L.map(([x, y]) => ({ x, y })), R, 0.7); prStrokes(R, ang, { len: 13, wid: 1.4, seed, clump: 0.35 }); };
  const l = {}, r = {};
  prBegin(-14, -130, 90, 8);
  P([[-8, 2], [-4, -34], [6, -66], [22, -94], [42, -108], [58, -92], [66, -58], [70, 2]], D, 1, 1.4);
  P([[2, -52], [14, -82], [36, -102], [46, -84], [34, -60], [16, -46]], A, 2, 1.1); P([[38, -62], [48, -88], [58, -86], [64, -56], [62, -38], [46, -40]], B, 3, 1.5);
  P([[-8, 2], [-5, -32], [10, -46], [30, -56], [42, -36], [38, 2]], B, 4, 1.3); P([[34, 2], [38, -34], [56, -40], [67, -30], [72, 2]], A, 5, 1.5);
  sprKeep(l, true, null, '#ff9a5a');
  prBegin(-14, -176, 124, 8);
  P([[-6, 2], [-2, -60], [6, -104], [22, -138], [50, -156], [82, -146], [118, -160], [118, 2]], D, 6, 1.5);
  P([[2, -70], [10, -108], [26, -134], [44, -124], [40, -88], [22, -64]], B, 7, 1.4); P([[44, -86], [50, -126], [60, -150], [88, -142], [92, -104], [70, -78]], A, 8, 1.2); P([[86, -80], [94, -138], [118, -154], [118, -76]], B, 9, 1.5);
  P([[-7, 2], [-3, -48], [14, -66], [40, -72], [52, -40], [48, 2]], A, 10, 1.4); P([[44, 2], [50, -50], [74, -74], [98, -62], [104, 2]], B, 11, 1.3); P([[98, 2], [100, -48], [118, -60], [118, 2]], A, 12, 1.5);
  sprKeep(r, true, null, '#ff9a5a');
  return (TOLL_ART.rocks = { l, r });
}
// the heap: n weapons that belonged to other people, stuck in the dirt and leaning on each other. The last ones are the party's
// lost fights: each has a strip of pale cloth on it
function tollHeap(n) {
  const key = 'heap' + n; if (TOLL_ART[key]) return TOLL_ART[key];
  const st = {}, S = Looks.ramp(['#1e1a26', '#4a4858', '#8a889a', '#d8d8e4']), U = Looks.ramp(['#2a1410', '#5a2c1c', '#8a4a2c', '#c07848']), G = Looks.ramp(['#4a2c0c', '#a8741c', '#ecb83c', '#fff0b0']), W = Looks.ramp(['#1c0e0a', '#4a2616', '#7a4628', '#b4784a']), E = Looks.ramp(['#14080a', '#2c1616', '#4a2822', '#6e3c2e']), Cl = Looks.ramp(['#6a6068', '#a8a0a4', '#e0dcd8', '#ffffff']);
  prBegin(-44, -62, 46, 8);
  prPart(); prPoly([{ x: -30, y: 3 }, { x: -22, y: -5 }, { x: -6, y: -10 }, { x: 10, y: -9 }, { x: 24, y: -5 }, { x: 33, y: 3 }], E, 0.8);
  // [x, y (where it goes in), angle up, length, kind]
  const X = [[-18, -4, -112, 30, 'spear'], [14, -6, -64, 34, 'spear'], [-9, -6, -96, 17, 'cup'], [2, -8, -80, 20, 'sword'], [20, -3, -48, 16, 'sword'], [-24, -1, -138, 15, 'rust'], [8, -6, -106, 15, 'axe'], [-3, -4, -124, 17, 'rust'], [26, 0, -24, 14, 'sword'],
    [-12, -2, -74, 18, 'sword'], [17, -2, -92, 16, 'rust'], [-28, 2, -160, 14, 'sword'], [5, -3, -58, 18, 'sword'], [-20, 0, -86, 15, 'rust'], [29, 2, -70, 15, 'sword'], [-6, 0, -108, 16, 'sword'], [11, 0, -84, 15, 'rust']];
  X.slice(0, n).forEach(([x, y, a, L, k], i) => {
    // (a blade goes in point first, so what shows at the top is its hilt)
    const at = castAt({ x, y }, a), R = k === 'rust' ? U : S; prPart();
    if (k === 'spear') { prCap(at(0), at(L), 1, 1, W); prPart(); prPoly([at(L - 1, -2), at(L + 8), at(L - 1, 2)], S, 0.6); }
    else if (k === 'axe') { prCap(at(0), at(L + 4), 1, 1, W); prPart(); prPoly([at(L, 0), at(L - 3, -7), at(L + 5, -7.5), at(L + 4, 0)], S, 0.7); }
    else { prCap(at(0), at(L), 1.5, 1.6, R); prLine(at(1), at(L - 1), R.h, true); prPart(); if (k === 'cup') { prEll(at(L), 3.6, 3, G); prDot(at(L, -1), G.h); } else prCap(at(L, -3.6), at(L, 3.6), 0.9, 0.9, k === 'rust' ? U : G); prPart(); prCap(at(L + 1), at(L + 6), 1.1, 1.1, W); prDot(at(L + 7), G.l); }
    if (i >= TOLL_HEAP) { const c = at(L - 5); prPart(); prCap(cqOff(c, -2, 0), cqOff(c, 2, 0), 1.2, 1.2, Cl); prPart(); prCap(c, cqOff(c, -4, 6), 1, 0.6, Cl); }
  });
  for (const [x, w] of [[-16, 7], [0, 9], [17, 8]]) { prPart(); prEll({ x, y: 1 }, w, 3.4, E, 0.7); }
  sprKeep(st, true, null, '#ffb078');
  return (TOLL_ART[key] = st);
}
