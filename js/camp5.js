'use strict';
// AREA 5'S CAMPS (2026-12-24; docs/plan/76-area-5.md, 7.4): on the deck of the boat, in the market on the Raft, and on the lighthouse stairs. The places are the
// fields' own pictures, as in area 4 (js/camp4.js, which does all the work); here is what is only there: an iron pan under the fire (nobody lights one on bare
// planks), the drawing of all of them once it has been made (a5Trade, js/area5-story.js), pinned up at every camp after that, and the rival, who is
// with them now, and stands. And what they talk about in each place.

if (typeof CAMP4 !== 'undefined') Object.assign(CAMP4, {
  13: { field: 'opensea', worn: [120, 84, 60], dx: -6, dy: -8, night: ['#8088b0', '#a8a8c4', '#c8b8c0'], lamps: [], fog: [], pan: true },
  14: { field: 'raftmarket', worn: [130, 92, 66], dx: 0, dy: 4, night: ['#8c84a8', '#a89cb4', '#c0b0b8'], lamps: [], fog: [], pan: true },
  15: { field: 'towerstair', worn: [120, 100, 84], dx: 0, dy: -6, night: ['#6c749c', '#8c90ac', '#b8b4c0'], lamps: [], fog: [], pan: true },
});
const Camp5 = {
  RIVAL: { x: 206, y: 229, dir: -1 }, PIN: { x: 387, y: 146 },
  on() { return typeof Camp4 !== 'undefined' && Camp4.act() >= 13; },
  rival() { return this.on() && !(Run.s && Run.s.rivalAway) && !!(ART.rival || ART.rivalGC); },
  // the drawing at a quarter of its size, a pin in each top corner, on a board stood up behind the fire
  paper() {
    const K = (Bank.story.a5Draw || []).slice(), id = K.join(); if (!K.length || typeof A5V === 'undefined') return null; if (this.pic && this.id === id) return this.pic;
    const D = A5V.drawing(K), w = 38, h = Math.round(w * D.height / D.width), c = document.createElement('canvas'); c.width = w + 6; c.height = 62; const g = c.getContext('2d'), R = (x, y, W, H, C) => { g.fillStyle = C; g.fillRect(x, y, W, H); };
    R(5, 8, 3, 54, '#2c1a14'); R(w - 2, 8, 3, 54, '#2c1a14'); R(5, 8, 1, 54, '#6c4630'); R(w - 2, 8, 1, 54, '#6c4630'); R(0, 2, w + 6, h + 6, '#3a241a'); R(0, 2, w + 6, 1, '#8c6040'); for (let y = 6; y < h + 6; y += 6) R(0, y, w + 6, 1, '#2a1812');
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(D, 3, 5, w, h); R(4, 5, 2, 2, '#d8a040'); R(w, 5, 2, 2, '#d8a040'); this.id = id; return (this.pic = c);
  },
  // under the fire, and what has been put up: painted into the picture of the place
  things(g, M) {
    const F = CAMP.fire, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(M + Math.round(x), M + Math.round(y), w, h); };
    for (let j = 0; j < 7; j++) { const w = Math.round(27 * Math.sqrt(1 - Math.pow((j - 2) / 6, 2) * 0.55)); R(F.x - w, F.y + 3 + j, w * 2, 1, j === 0 ? '#7c6c70' : j < 3 ? '#2a2226' : '#1a1418'); } for (let x = -25; x < 26; x += 1) if (hash2(x, 3, 7401) > 0.62) R(F.x + x, F.y + 4, 1, 1, '#c06030');
    for (const x of [-22, 0, 20]) { R(F.x + x, F.y + 9, 3, 7, '#1a1418'); R(F.x + x, F.y + 9, 1, 7, '#4a4046'); }
    const P = this.paper(); if (P) { g.globalAlpha = 0.4; R(this.PIN.x + 2, this.PIN.y + 61, 42, 3, '#04040a'); g.globalAlpha = 1; g.drawImage(P, M + this.PIN.x, M + this.PIN.y); }
  },
};
if (typeof Camp4 !== 'undefined' && typeof Camp !== 'undefined' && !Camp4.five) {
  Camp4.five = true;
  const bg0 = Camp4.bg; Camp4.bg = function (n) {
    if (n < 13) return bg0.call(this, n); const id = n + ':' + (Bank.story.a5Draw || []).length; if (this.pic[id]) return this.pic[id]; delete this.pic[n]; const c = bg0.call(this, n); delete this.pic[n]; Camp5.things(c.getContext('2d'), CAMP.M); return (this.pic[id] = c);
  };
  // the rival, on his feet by the rail with his back half to them; he looks round when somebody talks to him
  Camp.SEATS.rival = { x: 206, y: 229, dir: -1 };
  const sp0 = Camp.sprite; Camp.sprite = function (kind, t) {
    if (kind !== 'rival') return sp0.apply(this, arguments);
    const A = ART.rival || ART.rivalGC, S = this.seats.rival = this.seats.rival || { v: { x: 206, y: 229, lift: 0, u: { id: 10, side: 'enemy', kind: 'rival' } }, st: {}, m: {} }, talk = typeof CampTalk !== 'undefined' && CampTalk.on, me = typeof CampTalk !== 'undefined' ? CampTalk.attention('rival') : 0, turn = this.rivalTurn = clamp((this.rivalTurn || 0) + (talk ? 0.06 : -0.03), 0, 1);
    const p = Object.assign({}, A.poses.idle || A.poses[A.rest]); if (p.dip != null) p.dip += 0.5 * Math.sin(t * 1.3); if (p.tip != null) p.tip -= 2 * me;
    const acting = this.play?.seats.rival, right = acting ? acting.dir > 0 : turn > 0.5;
    if (acting) this.play.pose(kind, p);
    const key = Object.values(p).map(n => Math.round(n * 3)).join() + right + (acting ? 'talk' : '') + (t * 6 | 0);
    if (S.key !== key) { S.key = key; const cl = A.cloth ? clothRest(A.cloth(p, t)) : null; A.draw(p, S.st, { cloth: cl, noBlade: !!acting }); if (!right) sprFlip(S.st, S.m); }
    if (!acting) this.SEATS.rival.dir = right ? 1 : -1;
    return right ? S.st : S.m;
  };
  const r0 = Camp.render; Camp.render = function (g, t) {
    if (!Camp5.rival()) return r0.apply(this, arguments); const s = Run.s, P = s.party; s.party = (P || []).concat({ kind: 'rival', guest: true }); try { return r0.apply(this, arguments); } finally { s.party = P; }
  }; Camp.render.four = true;
  // what is alive in the place: the sea past the rail, the lamps, the light that isn't there
  const ov0 = Camp4.over; Camp4.over = function (g, t) { const n = this.act(); if (n < 13) return ov0.apply(this, arguments); ov0.apply(this, arguments); };
}

// ================================================================= WHAT THEY TALK ABOUT THERE (js/camp4.js: how a talk is picked)
if (typeof CAMP4_TALKS !== 'undefined') Object.assign(CAMP4_TALKS, {
  13: [
    { id: 'redraw', road: ['bookOver', 2], need: ['mage', 'duelist'], lines: [
      ['hero', 'neutral', "No, the other way round. You had me up the tree and him underneath it."],
      ['mage', 'happy', "Oh, you're right! What was he saying?"],
      ['duelist', 'smirk', "I believe I was offering to catch you."],
      ['hero', 'deadpan', "You said if I broke a leg I was walking home on the other one.", { mage: 'laugh' }],
      ['duelist', 'flustered', "That's a terrible thing to say. Was I smiling?", { mage: 'soft' }],
      ['mage', 'neutral', "You were halfway up the tree after him.", { duelist: 'sweat' }],
      ['duelist', 'neutral', "Well, make sure that part goes in."],
    ] },
    { id: 'turn', need: [], lines: [
      ['sister', 'neutral', "Your turn."],
      ['rival', 'neutral', "I had a turn."],
      ['sister', 'neutral', "You held the wheel for about a minute. Come on, I'll stand with you."],
      ['rival', 'neutral', "You know that thing he does when I get sick? Pats me on the back?"],
      ['sister', 'neutral', "You want me to do that?"],
      ['rival', 'neutral', "No. I want you to keep him over there.", { hero: 'look' }],
      ['hero', 'deadpan', "I can hear you."],
      ['rival', 'neutral', "Good. Stay there."],
    ] },
    { id: 'rocks', need: ['duelist', 'archer'], lines: [
      ['duelist', 'flustered', "Tess, can I ask you something without everybody knowing?"],
      ['archer', 'neutral', "Probably. They all went to bed."],
      ['duelist', 'neutral', "When you go to sleep, do you still feel the boat going up and down?", { archer: 'tilt' }],
      ['archer', 'neutral', "Simon, we're still on it."],
      ['duelist', 'flustered', "I mean, when we get off. Will it still feel like this?"],
      ['archer','neutral',"It takes a day or two. Come up here. It's easier if you can see the horizon.",{duelist:'breath'}],
      ['duelist','neutral',"How did you find that out?"],
      ['archer','neutral',"Where do you think I was all last night?"],
      ['duelist','worried',"Why didn't you wake me?"],
      ['archer','grin',"Didn't want everybody knowing.",{duelist:'soft'}],
    ] },
    { id: 'label', need: ['mage', 'duelist'], lines: [
      ['mage', 'neutral', 'This one says "Wednesday. Do not open early."'],
      ['duelist', 'neutral', 'What day is it?'],
      ['mage', 'neutral', 'Monday.'],
      ['duelist', 'neutral', "Practically Tuesday. Here, I'll just lift the corner...", { mage: 'shake' }],
      ['mage', 'surprised', 'Simon! It says do not open.'],
      ['duelist', 'sly', 'It says do not open early. Smell that?'],
      ['mage', 'neutral', '...What kind of pie do you think it is?', { duelist: 'laugh' }],
      ['duelist', 'neutral', 'Give it here. I can tell by the crust.'] ] },
    { id: 'green', need: ['healer'], lines: [
      ['healer', 'neutral', "You haven't eaten anything since yesterday."],
      ['rival', 'neutral', "I'm not hungry."],
      ['healer', 'neutral', 'I have some ginger. It helps, if you get seasick.'],
      ['rival', 'neutral', "I don't get seasick."],
      ['sister', 'surprised', "You're green!"],
      ['rival', 'neutral', "It's the light out here."],
      ['hero', 'deadpan', 'What light?'],
      ['rival', 'neutral', '...Give me the ginger.', { healer: 'nod' }] ] },
    { id: 'chart', need: ['mage', 'archer'], lines: [
      ['mage', 'neutral', "What's this bit of your map, Tess? Where it stops."],
      ['archer', 'neutral', "Haven't been there yet."],
      ['mage', 'happy', 'The old ones always have a monster there.'],
      ['archer', 'neutral', "They drew it because they didn't go and look."],
      ['mage', 'neutral', 'Can I put one in anyway? A little one?'],
      ['archer', 'neutral', '...In pencil.', { mage: 'notice' }],
      ['mage','happy',"He's going to have a hat!",{archer:'shake'}],
      ['archer','neutral',"Hang on. Give us the pencil a second."],
      ['mage','worried',"I can rub it out."],
      ['archer','grin',"Leave him. I'm doing the little ones.",{mage:'laugh'}] ] },
  ],
  14: [
    { id: 'cake', road: ['bestMan', 2], need: ['archer'], lines: [
      ['archer', 'neutral', "I went and asked. There were two pieces left."],
      ['rival', 'neutral', "You went all the way back for cake?"],
      ['archer', 'neutral', "You asked for some."],
      ['rival', 'neutral', "I only asked so you'd stop asking me about the speech."],
      ['archer', 'neutral', "I know. That's why I went by myself."],
      ['rival', 'neutral', "...Did they like it?", { archer: 'soft' }],
      ['archer', 'grin', "She asked me to give you the bigger piece."],
    ] },
    { id: 'place', need: [], lines: [
      ['sister', 'neutral', "I saved you a seat. Here, between us."],
      ['rival', 'neutral', "I said I wasn't hungry."],
      ['hero', 'half', "Fine. Sit down and tell us about the man with the hat."],
      ['rival', 'neutral', "Who told you about him?"],
      ['sister', 'neutral', "You did. You got as far as him taking his hat off and then the soup came."],
      ['rival', 'neutral', "...Right. Well, it turns out he had another one under there.", { hero: 'laugh' }],
    ] },
    { id: 'dance', need: ['healer', 'archer'], lines: [
      ['healer', 'smile', "Would you take a turn with me? I love this one."],
      ['archer', 'neutral', "It's a bit crowded."],
      ['healer', 'smile', "We could stay over here. Nobody's looking."],
      ['archer','neutral',"Fine. I'll lead. I only know the man's part."],
      ['healer','amused',"That's the only part I know, too.",{archer:'laugh'}],
      ['archer','grin',"Same as last time, then. Try to miss my toes. Give me your hand.",{healer:'nod'}],
    ] },
    { id: 'goose', need: ['archer'], lines: [
      ['archer', 'neutral', "There's a wedding on that side of us. And there's another wedding on that side."],
      ['hero', 'neutral', 'You could sleep in the tent.'],
      ['archer', 'neutral', "There's a goose in the tent.", { hero: 'look' }],
      ['hero', 'neutral', '...Whose goose?'],
      ['archer', 'neutral', 'I asked. It bit me.'],
      ['sister', 'happy', 'I want to see it!', { archer: 'recoil' }],
      ['archer', 'worried', 'Wait! Don\'t lift the flap!'] ] },
    { id: 'half', need: ['mage', 'duelist'], lines: [
      ['duelist', 'neutral', 'Look at this. I swapped my second-best gloves for it.', { mage: 'lean' }],
      ['mage', 'neutral', 'What does it do?'],
      ['duelist', 'flustered', 'I was hoping you would tell me.'],
      ['mage', 'neutral', "It's got a handle. That's a good start."],
      ['rival', 'neutral', "It's half of something."],
      ['duelist', 'neutral', 'Which half?'],
      ['rival', 'neutral', 'The half they were getting rid of.', { duelist: 'duck' }] ] },
    { id: 'tie', need: ['healer'], lines: [
      ['sister', 'quiet', "You could just live here, couldn't you? If you had a boat. You'd tie it on the end."],
      ['healer', 'smile', 'We do have a boat.'],
      ['sister', 'surprised', 'We do have a boat!'],
      ['healer', 'neutral', 'Would you like to stay?'],
      ['sister', 'quiet', '...No. I like that they asked, though.', { healer: 'nod' }],
      ['healer', 'smile', 'The noodle lady asked me too. I told her how many of us there were.'],
      ['sister', 'neutral', 'What did she say?'],
      ['healer', 'amused', 'She started counting bowls.'] ] },
  ],
  15: [
    { id: 'core', road: ['theSteps', 1], need: ['healer'], lines: [
      ['healer', 'neutral', "Did you see what he did with our apple?"],
      ['sister', 'neutral', "I saw him put the seeds in his pocket.", { healer: 'look' }],
      ['healer', 'surprised', "He kept them? I thought he'd thrown them out."],
      ['sister', 'neutral', "He used to plant them under our window. Didn't you?"],
      ['hero', 'neutral', "Nothing ever came up."],
      ['healer', 'smile', "I've got room for two trees outside my kitchen. Want to try there?", { hero: 'nod' }],
      ['hero', 'half', "Yeah. Here, you take three seeds and I'll take three."],
    ] },
    { id: 'landing', need: [], lines: [
      ['sister', 'neutral', "You went past me twice on those stairs."],
      ['hero', 'worried', "I went back for you. How did you get up here before me?"],
      ['sister', 'neutral', "You were looking down over the rail. I went round the other side."],
      ['hero', 'sad', "I lost sight of you. I thought you'd gone over the rail."],
      ['sister', 'neutral', "Oh. I thought we were playing.", { hero: 'bow' }],
      ['hero', 'sad', "...I know. Give me a minute."],
      ['sister', 'neutral', "I'll sit here with you.", { hero: 'breath' }],
    ] },
    { id: 'buttons', need: ['mage'], lines: [
      ['rival', 'neutral', "What are you doing up?"],
      ['mage', 'neutral', "I'm trying to draw the boats before they put the lights out. You're in the way a little."],
      ['rival', 'neutral', "Sorry."],
      ['mage', 'neutral', "No, stay there. Just move your head. There."],
      ['rival', 'neutral', "How long do I have to hold still?", { mage: 'tilt' }],
      ['mage', 'giggle', "Depends. Do you want your nose to come out right?"],
      ['rival', 'neutral', "...Take your time."],
    ] },
    { id: 'count', need: ['duelist', 'archer'], lines: [
      ['duelist', 'bored', 'How many is that so far?'],
      ['archer', 'neutral', 'Two hundred and six.'],
      ['duelist', 'neutral', 'And how many are left?'],
      ['archer', 'neutral', 'Two hundred and seven.', { duelist: 'bow' }],
      ['duelist', 'bored', 'You could have lied to me, Tess.'],
      ['archer', 'neutral', "You'd have counted."],
      ['hero', 'neutral', "Feet up, everybody. He's coming back with the mop.", { archer: 'look' }] ] },
    { id: 'sleeve', need: ['healer'], lines: [
      ['healer', 'neutral', 'Your sleeve is torn.'],
      ['rival', 'neutral', "It's been like that for a year."],
      ['healer', 'neutral', 'I know. Hold still a minute, will you?'],
      ['rival', 'neutral', "It's fine."],
      ['sister', 'teasing', "She'll only do it when you're asleep. She did all my hems."],
      ['rival', 'neutral', '...'],
      ['rival', 'neutral', 'Got any thread left? There\'s a hole in the other one too.', { healer: 'soft' }] ] },
    { id: 'window', need: ['mage'], lines: [
      ['mage', 'happy', 'Come here! You can see the boats from this window!'],
      ['sister', 'happy', "Which one's ours?"],
      ['mage', 'sad', "Ours is all over the rocks."],
      ['sister', 'quiet', "Oh, yeah. Which one's the goose's, then?", { mage: 'look' }],
      ['mage', 'neutral', "There, look. The one that's going round and round."],
      ['sister', 'laugh', "Aw. They're all chasing it.", { mage: 'soft' }] ] },
  ],
});
if (typeof CampTalk !== 'undefined') { CampTalk.NAMES.rival = CampTalk.NAMES.rival || 'RIVAL'; }
