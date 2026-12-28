'use strict';
// (2026-12-24) AREA 4'S CAMPS. The rests of area 4 used to show the woods below the wound, with the wound in the sky,
// though they have already gone up through it. Now each act has its own: under the hull of the wreck on the dry sea,
// in the street in front of the hotel, and out on the pier in the fog. The places are the fields' own pictures
// (js/fields-shore.js, js/fields-town.js, js/fields-pier.js); their tent, logs, bedrolls and books are the camp's
// (Camp.things, js/camp-lit.js), and the fire, the light and the way everybody sits are js/camp.js.
//   And his sister sits with them, behind the fire, on his bedroll. She has things to say
// at Talk, and so has everybody else about where they are now.

const CAMP4 = {
  // night: how dark it is there at the top, at the foot of the sky and on the ground (the pictures are painted to be fought in front of)
  // field, how far it is moved to put the best of it behind them, and the lights in it that go on shining: [x, y, size, colour, how strong]
  10: { field: 'shore', worn: [150, 132, 100], dx: 62, dy: 26, night: ['#4a6a74', '#7c9a94', '#ffffff'], lamps: [[388, 196, 60, [255, 236, 160], 0.2]], fog: [[150, 214, 150, 0.1], [330, 208, 190, 0.09]] },
  11: { field: 'harbourtown', worn: [110, 100, 110], dx: 84, dy: 7, night: ['#4c4a78', '#77709a', '#e8e0ff'], lamps: [[299, 145, 26, [255, 216, 140], 0.5], [160, 186, 70, [255, 190, 120], 0.3], [210, 186, 60, [255, 190, 120], 0.26], [336, 235, 24, [255, 214, 150], 0.3]], fog: [] },
  12: { field: 'longpier', worn: [130, 104, 82], dx: 66, dy: 5, night: ['#56647e', '#75849c', '#ffffff'], lamps: [[302, 122, 84, [255, 236, 190], 0.34], [430, 126, 60, [255, 236, 190], 0.12]], fog: [[190, 196, 200, 0.16], [360, 204, 230, 0.15], [260, 262, 260, 0.06]] },
};
const Camp4 = {
  pic: {},
  // The intermission after the raft is still aboard. The wreck happens
  // at the first map stop, so neither the stairs nor their talks exist yet.
  placeAct(s) { return s.act===15 && s.actCamp ? 13 : s.act; },
  act() {
    const s = typeof Run !== 'undefined' && Run.s, n = s && this.placeAct(s);
    return CAMP4[n] && FIELDS[CAMP4[n].field] ? n : 0;
  },
  sister() { return typeof SisStep !== 'undefined' && this.act() > 0 && !(Run.s && Run.s.sisAway) && !!ART.sister; },
  // the place with their things in it
  bg(n) {
    if (this.pic[n]) return this.pic[n];
    const A = CAMP4[n], M = CAMP.M, C = document.createElement('canvas'); C.width = AW + M * 2; C.height = AH + M * 2; const g = C.getContext('2d'); g.imageSmoothingEnabled = false;
    if (!Stage.cache[A.field]) Stage.warmOne(A.field);
    const F = Stage.cache[A.field].bg; g.drawImage(F, -Stage.M + M + A.dx, -Stage.M + M + A.dy);
    // (past the edge of the picture: its last column again, dark; nothing of it is in the shot)
    if (A.dy > 0) g.drawImage(F, 0, 0, F.width, 1, -Stage.M + M + A.dx, 0, F.width, Math.max(0, A.dy - Stage.M + M));
    g.globalCompositeOperation = 'multiply'; const N = g.createLinearGradient(0, M + 110, 0, M + 260); A.night.forEach((c, i) => N.addColorStop([0, 0.6, 1][i], c)); g.fillStyle = N; g.fillRect(0, 0, C.width, C.height);
    // (worn pale where they sit, so the fire has something to light)
    g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.5; g.save(); g.imageSmoothingEnabled = true; g.drawImage(Light.grad(A.worn), M + 320 - 150, M + 246 - 52, 300, 104); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // what their things throw on the ground, then the things
    g.globalAlpha = 0.34; g.fillStyle = '#04060c';
    for (const [x, y, w, h] of [[226, 226, 48, 3], [286, 248, 36, 2], [358, 247, 32, 2], [228, 248, 34, 2], [290, 226, 24, 2], [336, 226, 26, 2], [362, 225, 18, 2], [382, 248, 26, 2]]) for (let j = 0; j < h; j++) g.fillRect(M + x - j * 2, M + y + j, w + j * 2, 1);
    g.globalAlpha = 1; g.drawImage(Camp.things, 0, 0);
    return (this.pic[n] = C);
  },
  // the lights of the place, and fog going by where there is some
  over(g, t) {
    const A = CAMP4[this.act()]; if (!A) return; g.save(); g.imageSmoothingEnabled = true;
    if (A.fog.length) { g.globalCompositeOperation = 'source-over'; A.fog.forEach(([x, y, r, a], i) => { for (let k = 0; k < 3; k++) { const X = ((x + k * 190 + t * (2.2 + i * 1.3)) % 620) - 40, w = r * (0.8 + 0.2 * Math.sin(t * 0.3 + k * 2 + i)); g.globalAlpha = a * (0.7 + 0.3 * Math.sin(t * 0.23 + k * 1.7 + i * 2)); g.drawImage(Light.grad([150, 170, 196]), X - w, y - 15, w * 2, 30); } }); }
    g.globalCompositeOperation = 'lighter'; A.lamps.forEach(([x, y, r, c, a], i) => { g.globalAlpha = a * (0.94 + 0.06 * Math.sin(t * (1.3 + i * 0.4) + i * 2)); g.drawImage(Light.grad(c), x - r, y - r, r * 2, r * 2); });
    g.restore();
  },
};

if (typeof Camp !== 'undefined' && !Camp.render.four) {
  // she sits on his bedroll behind the fire, her legs out and leaning back on her hands
  Camp.SEATS.sister = { x: 306, y: 219, dir: 1, up: 13 };
  sisPose('c4Sit', [[-6, 3, -4], [16, 12, 1, 2], [-12, 13, 20], [-2.9, -0.12], 0.1, [-9, -12, 20]], { adv: 0, face: 0.8 });
  sisPose('c4Look', [[-6, 3.2, -9], [16, 12, 3, 1], [-12, 13, 20], [-2.9, -0.12], 0.1, [-10, -12, 20]], { adv: 0, face: 1 });
  sisPose('c4Lean', [[-5, 3, 5], [15, 11, 2, 3], [-12, 13, 20], [-2.9, -0.12], 0.1, [-2, -11, 28]], { adv: 0, face: 0.9 });
  // the Red Ball (js/redball.js): a hand up for it (she keeps hold of the sword with the other), and high to throw
  sisPose('c4Ball', [[-5, 3.4, 4], [16, 12, 1, 2], [-12, 13, 20], [-2.9, -0.12], -0.5, [34, 12, 62]], { adv: 0, face: 1 });
  sisPose('c4Toss', [[-4, 3.6, 9], [16, 12, 1, 2], [-12, 13, 20], [-2.9, -0.12], -0.7, [38, 12, 80]], { adv: 0, face: 1 });
  const ball = (p, t) => {
    const R = RedBall, P = ART.sister.poses, me = R.to === 'sister' && R.thrown, have = R.from === 'sister' && !R.thrown, l = R.last.sister, w = me ? smooth(clamp((t - R.T - 0.1) / 0.2, 0, 1)) : have ? 1 : l ? 1 - smooth(clamp((t - l - 0.2) / 0.3, 0, 1)) : 0, th = l ? Math.min(smooth(clamp((t - l + 0.05) / 0.05, 0, 1)), 1 - smooth(clamp((t - l - 0.1) / 0.2, 0, 1))) : 0;
    if (w > 0) p = poseMix(p, P.c4Ball, w); return th > 0 ? poseMix(p, P.c4Toss, th) : p;
  };
  const POSE = (t) => {          // looks into the fire, up at the sky, leans in; and up when it is her turn to talk
    const P = ART.sister.poses, T = t % 16, k = (a, b) => smooth(clamp((T - a) / 0.5, 0, 1)) * (1 - smooth(clamp((T - b) / 0.6, 0, 1))), talk = typeof CampTalk !== 'undefined' ? CampTalk.attention('sister') : 0;
    let p = P.c4Sit; const u = lerp(k(5.2, 8.4), 0.45, talk), l = (1 - talk) * 0.6 * k(11, 13.6); if (u > 0) p = poseMix(p, P.c4Look, u); if (l > 0) p = poseMix(p, P.c4Lean, l); p = Object.assign({}, p);
    if (typeof RestScene !== 'undefined' && RestScene.on) p = Object.assign({}, poseMix(p, P.c4Lean, clamp(1.4 * (Camp.low || 0), 0, 1)));
    if (typeof RedBall !== 'undefined' && RedBall.on) p = Object.assign({}, ball(p, t));
    return p;
  };
  const sp0 = Camp.sprite;
  Camp.sprite = function (kind, t) {
    if (kind !== 'sister') return sp0.call(this, kind, t);
    const A = ART.sister, S = this.seats.sister = this.seats.sister || { v: { x: 306, y: 219, lift: 0, u: { id: 9, side: 'hero', kind: 'sister' } }, st: {}, m: {} }, v = S.v, p = POSE(t); if (S.t != null && (t < S.t || t > S.t + 1)) v.gc = null; S.t = t; S.p = p;
    if (this.play?.seats.sister) this.play.pose(kind, p);
    const live = A.live(v, p, t, null, null), key = live.key + (this.play?.seats.sister ? '|talk' : '');
    if (key !== S.key) { S.key = key; A.draw(p, S.st, { live, noBlade: !!this.play?.seats.sister }); S.flip = null; }
    if (this.play?.seats.sister?.dir < 0) { if (!S.flip) S.flip = sprFlip(S.st, S.m); return S.m; }
    return S.st;
  };
  // (she is right behind the flames, and white all over: less of the fire on her, or she burns out to pink)
  const cs0 = campSprite; campSprite = function (g, st, x, y, I) { const Q = Camp.SEATS.sister; return cs0(g, st, x, y, Camp.away && x === Q.x && y === Q.y ? I * 0.55 : I); };
  const r0 = Camp.render, s0 = Camp.drawStars;
  Camp.drawStars = function (q, t) { if (!this.away) s0.call(this, q, t); };
  Camp.render = function (g, t) {
    const n = Camp4.act(); if (!n) return r0.call(this, g, t);
    if (!this.bg) this.build();
    const bg = this.bg, s = Run.s, P = s.party; this.bg = Camp4.bg(n); this.away = n; if (Camp4.sister()) s.party = (P || []).concat({ kind: 'sister', guest: true });
    try { r0.call(this, g, t); Camp4.over(g, t); } finally { this.bg = bg; this.away = 0; s.party = P; }
  };
  Camp.render.four = true;
}

// ================================================================= WHAT THEY TALK ABOUT THERE
// Everybody used to say one thing each at Talk, about the first mountain. Here Talk is one short conversation, about where
// they are now. Five per act, two that fit anywhere, and follow-ups to road choices. The ones never heard come first (Bank.story.c4Heard).
// need: who has to be at the fire (Ash and his sister always are). Lines: [who, mood, what they say]
const CAMP4_TALKS = {
  10: [
    { id: 'lunch', road: ['gullLunch', 1], need: ['archer'], lines: [
      ['hero', 'neutral', "Here. I saved you the end with the cheese."],
      ['archer', 'neutral', "You don't have to pay me back for lunch."],
      ['hero', 'half', "I know. You like the burnt bits."],
      ['archer', 'surprised', "How'd you know that?"],
      ['sister', 'neutral', "He watches what everybody leaves. He used to swap plates with me halfway through.", { hero: 'duck' }],
      ['archer', 'neutral', "I thought he liked the burnt bits."],
      ['sister', 'neutral', "He hates them.", { archer: 'look' }],
    ] },
    { id: 'prints', need: [], lines: [
      ['sister', 'neutral', "Stop a second. Look behind us."],
      ['hero', 'worried', "Is somebody coming?"],
      ['sister', 'neutral', "No. Look next to yours. That's me.", { hero: 'bow' }],
      ['hero', 'neutral', "Oh."],
      ['sister', 'neutral', "I tried walking right in your steps but your legs got too long."],
      ['hero', 'half', "Try again. I'll go slower."],
      ['sister', 'neutral', "No, I like it like that. You can tell there's two of us.", { hero: 'breath' }],
    ] },
    { id: 'proper', need: ['mage'], lines: [
      ['sister', 'neutral', "Sophie? You never told me how that story ended."],
      ['mage', 'surprised', "What story?"],
      ['sister', 'neutral', "The one about the girl who stole a horse. You were telling it to him and he fell asleep.", { mage: 'look' }],
      ['mage', 'neutral', "Oh! I thought nobody was listening."],
      ['sister', 'neutral', "I was. Did she get home?"],
      ['mage', 'happy', "Here, sit by me. You've missed a whole wedding."],
      ['sister','surprised',"She married him?"],
      ['mage','giggle',"No! Give me a chance to tell it!"],
    ] },
    { id: 'tree', need: ['duelist', 'archer'], lines: [
      ['duelist','surprised',"Hang on. When you say you could hear us, do you mean the whole time?"],
      ['sister', 'happy', 'All of it!'],
      ['duelist', 'flustered', '...Even when I was practising?', { archer: 'tilt' }],
      ['sister', 'teasing', '"Good people! Dry your eyes! It is I!"', { duelist: 'sweat', archer: 'notice' }],
      ['archer','grin',"Who on earth was he talking to?"],
      ['sister','teasing',"A tree. A different one every morning.",{archer:'laugh'}],
      ['duelist','flustered',"It's a warm-up! I need somewhere to look."],
      ['archer','neutral',"I'll listen, if you like."],
      ['duelist','surprised',"You'd get up that early?"],
      ['archer','grin',"Simon, you wake me up anyway.",{duelist:'sweat'}] ] },
    { id: 'sleep', need: ['healer'], lines: [
      ['sister', 'worried', "How do you go to sleep? I've forgotten how you do it."],
      ['healer', 'smile', 'You lie down and shut your eyes.'],
      ['sister', 'determined', 'Okay.'],
      ['sister', 'worried', "It's not working."],
      ['healer', 'amused', 'You have to stop talking as well.'],
      ['sister', 'quiet', '...'],
      ['sister', 'neutral', 'How long for?', { healer: 'laugh' }] ] },
    { id: 'lamp', need: ['archer'], lines: [
      ['archer', 'neutral', "There's somebody out there with a lamp.", { hero: 'look' }],
      ['hero', 'neutral', 'Coming this way?'],
      ['archer', 'neutral', "No. They walk up the sand, and then they turn round and walk back. That's four times now."],
      ['hero','neutral',"Maybe they dropped something."],
      ['archer','neutral',"Maybe. I'll stay up."],
      ['hero','worried',"Wake me in an hour. I'll take over."],
      ['archer','neutral',"All right."],
      ['hero','neutral',"Tess."],
      ['archer','grin',"I will. Go to sleep.",{hero:'soft'}] ] },
  ],
  11: [
    { id: 'waltz', road: ['danceClass', 0], need: ['duelist'], lines: [
      ['sister', 'neutral', "Simon? Will you count for me again?"],
      ['duelist', 'neutral', "Of course. Who are you dancing with?"],
      ['sister', 'neutral', "Him.", { hero: 'notice' }],
      ['hero', 'deadpan', "I was going to bed."],
      ['sister', 'neutral', "Just once around. I'll show you where your feet go."],
      ['duelist', 'smirk', "She can lead. She's very good.", { hero: 'breath' }],
      ['hero', 'half', "...All right. Can we do it over here where there's a bit more room?"],
    ] },
    { id: 'windowseat', need: [], lines: [
      ['sister', 'neutral', "I could get used to having a whole bed again."],
      ['hero', 'half', "You'll still end up in mine. You used to kick me right up against the wall."],
      ['sister', 'teasing', "You made me sleep on the side by the window!"],
      ['hero', 'neutral', "You wanted to watch the rain."],
      ['sister', 'quiet', "I did. But my feet were freezing and you were warm.", { hero: 'soft' }],
      ['hero', 'half', "Cold again? Come here, then. Boots off."],
    ] },
    { id: 'ribbon', need: ['duelist', 'archer'], lines: [
      ['duelist', 'neutral', "Do you think she'd like this one? The blue?"],
      ['archer', 'grin', "It's for her? I thought it was for you."],
      ['duelist', 'neutral', "She was looking at them all the way down the street."],
      ['archer', 'neutral', "She wanted the green one. It's the same colour as the door at home.", { duelist: 'look' }],
      ['duelist', 'surprised', "How do you know that?"],
      ['archer', 'grin', "I asked her, Simon. I'll put in half. Come on, we'll go get it together.", { duelist: 'nod' }],
    ] },
    { id: 'beds', need: ['duelist', 'archer', 'healer'], lines: [
      ['duelist', 'bored', "There must be a hundred empty beds in this street. Why are we in a tent?"],
      ['archer', 'neutral', 'They all have somebody\'s name on the door.'],
      ['duelist', 'neutral', 'So? For one night I could be a Margaret.', { archer: 'tilt' }],
      ['archer', 'grin', 'Go on, then.'],
      ['duelist', 'neutral', '...'],
      ['duelist', 'flustered', "I'm fine here, actually."],
      ['healer', 'amused', 'Then move over.', { duelist: 'duck' }] ] },
    { id: 'low', need: ['healer'], lines: [
      ['healer', 'neutral', 'You used to sing along with me? The low part?'],
      ['sister', 'happy', 'Yeah! Nobody could hear me in there, so I did it as loud as I wanted.'],
      ['healer', 'smile', "Do it now. I'll start you off."],
      ['sister', 'surprised', 'What, out loud?'],
      ['healer', 'smile', 'Well, I want to hear you this time.'],
      ['sister', 'worried', "...What if I'm really bad?", { healer: 'soft' }],
      ['healer', 'smile', "Then it's a good job the street's empty."],
      ['sister', 'quiet', "Okay. But don't look at me."] ] },
    { id: 'knock', need: ['mage'], lines: [
      ['mage', 'neutral', 'I knocked on one of the doors.'],
      ['hero', 'surprised', 'Why?'],
      ['mage', 'flustered', 'It felt rude not to!', { hero: 'laugh' }],
      ['hero', 'neutral', 'Did anybody answer?'],
      ['mage', 'sad', "No. But there was a kettle on. It'd nearly boiled dry.", { hero: 'bow' }],
      ['hero','worried',"You went in?"],
      ['mage','worried',"Just to take it off the heat. Was that okay?"],
      ['hero','neutral',"Yeah. I'd have done the same."],
      ['mage','worried',"I keep thinking I left the door open."],
      ['hero','neutral',"Come on. We'll go check."],
      ['mage','surprised',"You don't even know which one."],
      ['hero','half',"Well, you're coming with me, aren't you?",{mage:'soft'}] ] },
  ],
  12: [
    { id: 'fare', need: [], lines: [
      ['hero', 'neutral', "How much have you got in your pocket?"],
      ['sister', 'neutral', "Two buttons. Why?"],
      ['hero', 'worried', "I keep thinking we ought to have money for the boat."],
      ['sister', 'neutral', "I thought you were going to argue with whoever's in charge until they let us on."],
      ['hero', 'worried', "What if it doesn't work?"],
      ['sister', 'neutral', "Well. How much do you think we can get for two buttons?", { hero: 'soft' }],
    ] },
    { id: 'coatSketch', need: ['mage'], lines: [
      ['mage', 'neutral', "If I draw you from here, is that all right?"],
      ['sister', 'neutral', "Can he be in it too?"],
      ['mage', 'neutral', "He's asleep."],
      ['sister', 'neutral', "I know. That's how I want him."],
      ['mage', 'neutral', "Why?"],
      ['sister', 'neutral', "Look at his hand. He's still hanging on to my coat.", { mage: 'lean' }],
      ['mage','happy',"I'll do his hand first, in case he moves."],
      ['sister','quiet',"Can I watch? I never get his hair right."],
      ['mage','giggle',"I used to get it all wrong too. See that bit sticking up? Start there."],
    ] },
    { id: 'pier', need: ['mage', 'archer'], lines: [
      ['mage', 'neutral', "I need a name for this page. Where are we, exactly?"],
      ['hero', 'neutral', 'The pier.'],
      ['mage', 'neutral', 'The pier of what, though?'],
      ['hero', 'neutral', 'Does it have to be of something?'],
      ['mage', 'surprised', "They're always of something!"],
      ['archer', 'neutral', "Write that it's cold.", { mage: 'look' }],
      ['mage', 'happy', '...The Cold Pier. Oh, I like that.'] ] },
    { id: 'please', need: ['duelist', 'healer'], lines: [
      ['duelist', 'neutral', "So this Harbour Master. What are you going to say to her?"],
      ['hero', 'neutral', "I'll ask her to help us talk him into letting go."],
      ['duelist', 'neutral', 'And when she says no?'],
      ['hero', 'neutral', "I'll ask her again."],
      ['duelist', 'surprised', "And the third time?"],
      ['hero', 'neutral', 'I could say please.', { duelist: 'shake' }],
      ['healer', 'amused', 'I would start with please.'] ] },
    { id: 'cloak', need: ['archer'], lines: [
      ['archer', 'worried', "You're shaking."],
      ['sister', 'surprised', 'Am I? Oh! I am! I thought it was the pier.', { archer: 'lean' }],
      ['archer', 'neutral', 'Here.'],
      ['sister', 'worried', "That's your cloak, though."],
      ['archer', 'neutral', "I've got another one."],
      ['sister', 'neutral', 'Where?', { archer: 'duck' }],
      ['archer', 'worried', '...Somewhere. Put it on.'] ] },
  ],
  0: [
    { id: 'endpiece', need: [], lines: [
      ['sister', 'neutral', "Are you going to eat that?"],
      ['hero', 'neutral', "I was saving it for you. You always liked the heel."],
      ['sister', 'neutral', "I liked it because you'd scrape the burnt bit off for me.", { hero: 'bow' }],
      ['hero', 'neutral', "Give it back then."],
      ['sister', 'neutral', "You're going to get crumbs in your bed."],
      ['hero', 'smirk', "I'm doing it over yours."],
    ] },
    { id: 'snore', need: [], lines: [
      ['sister', 'teasing', 'Your snoring got worse, you know.'],
      ['hero', 'deadpan', "I don't snore."],
      ['sister', 'determined', 'I was on your back for years! You snore.', { hero: 'sweat' }],
      ['hero', 'neutral', '...Is it loud?'],
      ['sister', 'quiet', "I can't sleep without it now. So hurry up and lie down.", { hero: 'soft' }] ] },
  ],
};
if (typeof CampTalk !== 'undefined' && !CampTalk.talk.four) {
  CampTalk.NAMES.sister = CampTalk.NAMES.sister || 'HIS SISTER';
  Camp4.next = function (s) {          // the talk this fire gets: a new one, or one not heard for the longest
    const B = Bank.story, H = Object.values(B.c4Heard || {});
    const L = CAMP4_TALKS[Camp4.placeAct(s)].concat(CAMP4_TALKS[0]).filter(T =>
      campRoadMatch(s, T) && T.need.every(k => CampTalk.here(s, k)) &&
      !(s.rivalAway && T.lines.some(([who]) => who === 'rival')));
    return L.find(T => !H.includes(T.id)) || L.slice().sort((a, b) => H.lastIndexOf(a.id) - H.lastIndexOf(b.id))[0];
  };
  const tk0 = CampTalk.talk, ct0 = CampTalk.canTalk;
  CampTalk.canTalk = function (s) { return Camp4.act() && Camp4.sister() ? s.talked !== (s.actCamp ? 'camp' + s.act : s.at) : ct0.call(this, s); };
  CampTalk.talk = function () {
    const s = Run.s, T = Camp4.act() && Camp4.sister() ? Camp4.next(s) : null; if (!T) return tk0.call(this);
    s.talked = s.actCamp ? 'camp' + s.act : s.at; const B = Bank.story; B.c4Heard = Object.values(B.c4Heard || {}).filter(i => i !== T.id).concat(T.id); Bank.save();
    this.say(T.lines.map(([who, mood, text, friends]) => ({ who, mood: mood || 'neutral', text, friends })), null, T.id);
  };
  CampTalk.talk.four = true;
}
// ---------------------------------------------------------------- HER NAME, for a save that met her before she had one (2026-12-28; js/names.js). A new save hears it on the bottom of the sea
// (js/area4-story.js a4Up); this one hears it at the first fire she's at. The line with `named` on it is where her tag changes.
const WREN_TALK = has => {
  const k = ['mage', 'archer', 'healer', 'duelist'].find(has), S = (mood, text, o) => Object.assign({ who: 'sister', mood, text }, o), H = (mood, text, o) => Object.assign({ who: 'hero', mood, text }, o);
  if (!k) return [H('deadpan', "Wren. You're hogging the fire.", { named: true }), S('laugh', "I'm cold! I forgot about cold!"), H('half', 'Move over, then.')];
  const ask = { mage: ['flustered', "I drew you, and I went to write your name under it, and... I don't know it.", 'He just says "my sister."'], archer: ['neutral', 'This is a bit late, but what do we call you?', 'He just says "my sister."'], healer: ['neutral', "I should've asked this ages ago. What's your name?", 'He always says "my sister."'], duelist: ['flustered', "This is embarrassing. What's your name?", 'He only ever says "my sister."'] }[k];
  return [{ who: k, mood: ask[0], text: ask[1] }, S('surprised', "He didn't tell you?", { friends: { hero: 'look' } }), { who: k, mood: 'neutral', text: ask[2] }, S('surprised', "{hero}! I've got a name!", { friends: { hero: 'duck' }, cueWord: 'name' }), H('deadpan', "I know you've got a name."), S('teasing', 'So tell them!'), H('smirk', 'This is Wren. She turned our goat pink.', { named: true }), S('laugh', 'That was an accident!')]
    .concat(k === 'mage' ? [{ who: 'mage', mood: 'happy', text: 'With a W?' }, S('happy', 'Yeah! Draw the goat, too!')] : []);
};
if (typeof CampTalk !== 'undefined' && !CampTalk.arrive.wren) {
  if (typeof CAMP_PLAYS !== 'undefined') {
    for (const k of ['mage', 'archer', 'healer', 'duelist']) CAMP_PLAYS['wren_' + k] = { cast: [k, 'sister', 'hero'], actions: [[1, k, 'lean'], [2, 'sister', 'face', k], [4, 'sister', 'face', 'hero'], [4, 'hero', 'duck'], [5, 'hero', 'rub'], [6, 'sister', 'lean'], [7, 'hero', 'face', k], [8, 'sister', 'startle']].concat(k === 'mage' ? [[9, 'mage', 'lean'], [10, 'sister', 'face', 'mage'], [10, 'sister', 'nod']] : []) };
    CAMP_PLAYS.wren_none = { cast: ['hero', 'sister'], actions: [[1, 'hero', 'face', 'sister'], [2, 'sister', 'face', 'hero'], [2, 'sister', 'startle'], [3, 'hero', 'lean']] };
  }
  const ar0 = CampTalk.arrive;
  CampTalk.arrive = function (s) {
    ar0.apply(this, arguments);
    if (this.on || Bank.story.campActWren || !Camp4.act() || !Camp4.sister()) return;
    const has = k => this.here(s, k); this.say(WREN_TALK(has), 'Wren', 'wren_' + (['mage', 'archer', 'healer', 'duelist'].find(has) || 'none'));
  };
  CampTalk.arrive.wren = true;
}
