'use strict';
// THE SMALL HOURS IN THE STORY (docs/plan/82, section 6; 2026-12-25). The scenes of area 5's acts 2 and 3 that are about them, on the same stage as js/area5-story.js. Loads after it.
//   act 2   hrDark (a bell, and every lamp in the town goes out) · hrMeet (six of them, on flat water, talking about her) · hrTwo (before Brack) · hrCast (after him: the town comes undone)
//   act 3   a5Rocks, its first half again (a light that moves) · hrSize (before Nell) · hrTurn (after her: one turn, and the first sight of Hester)
// The older versions (a5Hats, a5Cast, a5Size, a5Turn) are still in js/area5-story.js: hrCast, hrSize and hrTurn stand on them.
// Who they are and what they want: docs/plan/82, section 1. How lines are written: DIALOGUE.md.

const HRS_WHO = { odile: 'ONE O\'CLOCK', brack: 'TWO O\'CLOCK', otto: 'THREE O\'CLOCK', nell: 'FOUR O\'CLOCK', gunnar: 'FIVE O\'CLOCK', hester: 'SIX O\'CLOCK', atdoor: 'SOMEBODY ON THE STAIRS' };
// which of them you've already beaten
const hrsBeat = k => { const S = (typeof Bank !== 'undefined' && Bank.story) || {}; return k === 'brack' ? !!S['cut.hrCast'] : k === 'nell' ? !!S['cut.hrTurn'] : !!(S[k] && S[k].won); };
if (typeof A5_LINES !== 'undefined') Object.assign(A5_LINES, {
  // ---------------------------------------------------------------- supper, and a bell
  hrDark: a5Write((add, h, one) => {
    const e = one('duelist', 'mage', 'archer', 'healer') || 'hero', t = one('archer', 'healer', 'mage', 'duelist') || 'hero';
    add('more', 'raft3', 'x', 'There\'s plenty more. It\'s all fish, but there\'s plenty.');
    add('his', 'sister', 'happy', "Can I have yours?", { friends: { [e]: 'look' },cueWord:'yours' });
    add('eat', e, 'neutral', 'I\'m eating it.');
    add('slow', 'sister', 'teasing', 'You\'re eating it really slowly.', { friends: { [e]: 'duck' }, cueWord: "slowly", hold: 0.5 });
    // (a bell, a long way off, once)
    add('what', 'sister', 'surprised', 'What was that?', { pre: 2.6 });
    add('lamps', 'raft1', 'x', 'LAMPS!', { friends: { archer: 'recoil' }, pre: 0.7, hold: 0.3 });
    // (and they go out, from the far end of the town to this one)
    add('many', 'raft1', 'x', 'How many was it?', { pre: 6.2 });
    add('one', 'raft3', 'x', hrsBeat('odile') ? "One. That's odd. I thought the woman from the theater was asleep." : "Just one. That's the woman from the theater. She doesn't usually come this far.");
    add('up', t, 'worried', 'Why\'d you put the lamps out?', { pre: 0.4 });
    add('dots', 'raft3', 'x', "They follow the light. Oh, love, you're still lit up.", { friends: { hero: 'lean' }, cueWord: "lit", pre: 0.5, hold: 0.8 });
    add('sorry', 'sister', 'worried', 'Sorry. I don\'t know how to stop it.', { friends: { healer: 'bow' }, cueWord: "stop", pre: 1.6, hold: 0.8 });
    add('here', 'hero', 'worried', 'Here. Try my coat.', { pre: 1.0 });
    add('bet', 'sister', 'worried', 'Is that better?', { pre: 1.8, hold: 0.8 });
    add('no', 'raft3', 'x', 'It\'s coming through the buttonholes.', { friends: { mage: 'look' }, cueWord: "buttonholes", pre: 0.8, hold: 1.6 });
    const friend = one('mage','archer','healer','duelist') || 'raft3';
    add('away','sister','quiet',"Maybe I should go and sit over there.");
    add('stay',friend,friend==='raft3' ? 'x':'worried',({mage:"No, stay there. {hero}, scoot over.",archer:"Stay put. {hero}, give us a bit of room.",healer:"You stay there, love. We'll come to you.",duelist:"Stay there. I've got a coat too.",raft3:"Stay where you are, love. Bunch up a bit. That's it."})[friend]);
    add('now','sister','neutral',"Can you still see me?",{pre:1.25});
    add('hidden',friend==='raft3' ? 'raft1':'raft3','x',friend==='raft3' ? "Can't see a thing past you two." : "All I can see is a lot of backs.",{friends:{hero:'breath',mage:'soft'},hold:0.8});
  }),
  // ---------------------------------------------------------------- the six of them
  hrMeet: a5Write((add) => {
    const od = !hrsBeat('odile'), br = !hrsBeat('brack'), ot = !hrsBeat('otto'), nl = !hrsBeat('nell');
    if (od && br) { add('late', 'odile', 'x', 'You\'re dripping all over my shoes, Brack.'); add('drip', 'brack', 'x', 'We\'re standing in the sea.', { pre: 0.5 }); }
    const guest = ot ? 'otto' : nl ? 'nell' : br ? 'brack' : od ? 'odile' : null;
    if (guest && (!od || !ot)) {
      add('where', guest, 'x', !od && !ot ? 'Where are Odile and Otto?' : !od ? "Isn't Odile coming?" : "Where's Otto?");
      add('asl', 'hester', 'x', !od && !ot ? "They're asleep. Both of them." : !od ? "She's asleep." : "He's asleep.", { pre: 0.6 });
      add('slp', nl ? 'nell' : guest, 'x', 'After nine years? How?', { pre: 0.9, hold: 0.8 });
    }
    add('she', 'hester', 'x', 'A girl died on the mountain and got her body back. She\'s over there on a boat, having seconds.', { pre: 0.8 });
    if (od) add('how', 'odile', 'x', 'Well, I died too. Where\'s my supper?');
    else if (guest) add('how', guest, 'x', ot ? 'Forgive me, but how did she get her body back?' : 'How did she get back?');
    add('sword', 'hester', 'x', "Her brother carried her in his sword. He's here with her. What's to stop him taking one of us home?");
    if (ot) add('warm', 'otto', 'x', 'I went under their boat to make sure. You can feel the warmth of her feet through the boards.', { hold: 0.6 });
    if (nl) add('wrm', 'nell', 'x', ot ? "My cat used to sleep on my feet. I wonder who she's sleeping on now." : "If I got home, I could see my cat.", { pre: 0.6, hold: 0.8 });
    // (a long way out, somebody's hitting the sea)
    if (od) { add('must', 'odile', 'x', 'Gunnar, please. Some of us are trying to listen.', { pre: 1.6 }); add('yes', 'hester', 'x', 'Let him be, Odile. That\'s where his boy went under.', { pre: 0.5 }); }
    if (br) add('ask', 'brack', 'x', 'How many will fit in that sword?', { pre: 0.5 });
    if (nl) add('dont', 'nell', 'x', br ? "There's only room for one, isn't there?" : "What if he can't take all of us?", { pre: 0.4 });
    if (br) add('take', 'brack', 'x', "If there's only room for one, I'll take her place.", { pre: 1.0, hold: 0.9 });
    if (nl && br) { add('small', 'nell', 'x', "What happens to her if you do that?"); add('soyou', 'brack', 'x', "I don't know.", { pre: 0.4 }); }
    add('first', 'hester', 'x', guest ? "Let's ask her, shall we? Who'd like to go?" : "Come along, Gunnar. Let's ask her.", { pre: 1.0 });
    add('thirst', br ? 'brack' : guest || 'hester', 'x', br ? "I will. I want a drink of water." : guest ? 'You go ahead.' : "I'll do the talking.", { pre: 1.2, hold: 1.4 });
  }),
  // ---------------------------------------------------------------- before Brack
  hrTwo: a5Write((add, h, one) => {
    const o = one('archer', 'healer', 'mage', 'duelist') || 'sister';
    add('below', 'admiralred', 'x', 'Boy! Tell him she goes BELOW! Under the bunks, with the hatch shut!');
    add('b1', 'cabinboy', 'x', 'He says put her under the beds.');
    add('mast', 'admiralblue', 'x', 'Tell HIM she goes up the MAST! Where we can see what\'s coming!');
    add('b2', 'cabinboy', 'x', 'He says put her up the mast.');
    add('me', 'sister', 'determined', 'Tell them both I can hear them.', { friends: { hero: 'soft' } });
    add('b3', 'cabinboy', 'x', 'She says... Oh, you can tell them yourself. I\'m tired.', { friends: { healer: 'bow' }, cueWord: "tired" });
    add('want', 'hero', 'neutral', 'How do you know when it\'s safe to put the lamps back on?');
    add('b4', 'cabinboy', 'x', 'I wait till the footsteps stop. Then I count to a hundred. Twice.', { friends: { archer: 'look' }, cueWord: "Twice" });
    add('cant', 'sister', 'worried', 'What if they stop right here?', { pre: 0.6 });
    add('b5', 'cabinboy', 'x', 'I was sort of hoping you\'d know what to do.', { pre: 0.7, hold: 0.8 });
    // (it strikes. Once)
    add('c1', 'cabinboy', 'x', 'One.', { pre: 1.9, hold: 0.3 });
    // (twice)
    add('c2', 'cabinboy', 'x', '...Two.', { pre: 1.5, hold: 0.5 });
    add('boy', 'admiralred', 'x', 'Boy. Get behind me.', { friends: { mage: 'recoil' }, cueWord: "behind", pre: 1.4 });
    add('us', 'admiralblue', 'x', 'Behind us.', { pre: 0.4, hold: 0.6 });
    add('white', o, 'surprised', 'That\'s salt. The whole canal\'s turned white.', { friends: { hero: 'lean' }, cueWord: "white", pre: 1.8 });
    add('walk', 'hero', 'determined', 'There\'s a man walking straight toward us.', { pre: 1.4, hold: 1.0 });
    add('water', 'brack', 'x', 'Please. Has anybody got a drink of water?', { pre: 0.6 });
    add('cup', 'cabinboy', 'x', 'Here. You can have mine.');
    add('careful', 'brack', 'x', "Don't come any closer. Just tip a little out.", { friends: { hero: 'lean' } });
    add('salt', 'cabinboy', 'x', "It turned to salt. Look, even in the cup!", { pre: 1.2, friends: { mage: 'recoil' } });
    add('throat', 'brack', 'x', "It's like that in my mouth. I want to go home.", { hold: 0.65 });
    add('bring', 'brack', 'x', 'Let me in that sword. You did it for her.');
    add('cantdo', 'hero', 'worried', "I don't know how. I didn't even know she was in there.");
    add('hand', 'brack', 'x', 'Give it here, then.');
    add('away', 'sister', 'worried', "{hero}, don't let him touch it!", { friends: { hero: 'recoil' }, cueWord: 'touch' });
  }),
  // ---------------------------------------------------------------- after him
  hrCast: a5Write((add, h, one) => {
    add('dead', 'cabinboy', 'x', 'Is he going to get up again?');
    add('slp', one('healer', 'archer', 'mage', 'duelist') || 'hero', 'neutral', 'He\'s asleep. Listen, he\'s snoring.', { friends: { hero: 'breath' }, cueWord: "snoring", hold: 0.6 });
    add('where', 'admiralred', 'x', 'How many more are coming?');
    add('idk', 'sister', 'worried', 'I heard two bells. Does that mean there\'s another one?', { pre: 0.5 });
    add('twl', 'cabinboy', 'x', 'There\'s six of them. It rings for the hour they died. He\'s the one who died at two.', { friends: { healer: 'recoil' }, pre: 0.7, hold: 0.8 });
    add('find', 'admiralblue', 'x', 'Then cut us loose. They can find one town in the dark. Let them try finding a thousand boats.', { friends: { archer: 'look' }, cueWord: "thousand", pre: 1.0 });
    add('boy', 'admiralred', 'x', 'Boy, tell him...', { pre: 0.7 });
    add('end', 'admiralred', 'x', '...You there. In the blue. Would you take that end?', { pre: 1.1 });
    add('got', 'admiralblue', 'x', 'I\'ve got it.', { pre: 0.8 });
    add('bed', 'cabinboy', 'x', 'Can I go to bed?', { pre: 0.8, friends: { hero: 'soft', healer: 'soft' }, cueWord: "bed" });
    add('yes', 'admiralred', 'x', 'Yes.');
    add('yes2', 'admiralblue', 'x', 'Yes.');
    add('one', one('archer', 'duelist', 'mage', 'healer') || 'sister', 'neutral', 'That last rope\'s ours. Go on, untie it.', { pre: 1.8 });
    // (the last rope: one press; then the whole town comes undone, seen from above)
    add('look', 'sister', 'surprised', 'Look, they\'re all casting off!', { friends: { duelist: 'lean' }, cueWord: "casting", pre: 5.4 });
    add('see', 'raft1', 'x', 'You get that lighthouse lit! We\'ll see it from anywhere!', { pre: 2.2, hold: 2.6 });
  }),
  // ---------------------------------------------------------------- act 3: there's a light
  a5Rocks: a5Write((add, h, one) => {
    const t = one('archer', 'mage', 'healer', 'duelist') || 'sister', m = ['mage','healer','duelist'].find(k => h(k) && k !== t) || 'hero';
    add('see', t, 'surprised', 'There! There it is! There\'s a light!', { friends: { hero: 'look' } });
    add('for', 'hero', 'shout', 'Where?');
    add('light', t, 'determined', 'Dead ahead! The yellow one!');
    add('isnt', m, 'worried', 'I thought it went out!');
    add('lit', 'sister', 'happy', 'Maybe somebody\'s home!');
    add('gap', 'rival', 'shout', 'It\'s MOVING!', { friends: { mage: 'recoil' }, cueWord: 'MOVING', pre: 0.9 });
    add('wht', 'hero', 'shout', 'What?', { pre: 0.2 });
    add('way', 'rival', 'shout', 'I\'ve been staring at that thing for an hour so I won\'t be sick! It MOVES! Lighthouses don\'t MOVE!', { friends: { healer: 'lean' }, cueWord: "sick", pre: 0.2 });
    add('oh', 'hero', 'surprised', 'Then where\'s the tower?', { friends: { archer: 'look' }, cueWord: "tower", pre: 0.5 });
  }),
  // ---------------------------------------------------------------- before Nell
  hrSize: a5Write((add, h, one) => {
    const a = one('healer', 'archer', 'mage', 'duelist') || 'hero';
    add('goes', 'sister', 'neutral', "Is this where the lamp went?");
    add('did', 'keeper', 'neutral', 'Right in the middle. Mind the glass.');
    add('fits', 'sister', 'happy', 'It\'s my size!', { friends: { mage: 'soft' }, pre: 2.0 });
    add('pose', one('duelist', 'mage') || 'hero', h('mage') && !h('duelist') ? 'happy' : 'smirk', h('duelist') ? 'Chin up. Give the boats something to look at.' : h('mage') ? "Hold your arms out. I want to see what happens." : 'Go on, give us a wave.');
    add('like', 'sister', 'teasing', 'Like this?', { friends: { duelist: 'nod' }, pre: 0.3 });
    add('again', one('mage', 'duelist', 'healer') || 'hero', h('mage') ? 'happy' : h('duelist') ? 'laughing' : h('healer') ? 'smile' : 'half', 'Do it again! The other arm!', { pre: 2.6 });
    add('bright', a, 'neutral', 'You can see all the way down to the rocks.', { pre: 2.6, hold: 1.2 });
    add('eleven', 'keeper', 'surprised', 'All those boats out there... They can see you!', { friends: { hero: 'look' }, cueWord: "boats", pre: 1.4 });
    add('would', 'keeper', 'neutral', 'Would you stay up there tonight? Just till I get them in?', { friends: { hero: 'look', archer: 'tilt' }, cueWord: "tonight", pre: 0.5 });
    add('ok', 'sister', 'happy', 'Sure. Wake me up if I start to nod off.', { friends: { hero: 'bow' }, cueWord: "Wake", pre: 0.5 });
    add('no', 'hero', 'determined', 'And tomorrow night?', { pre: 0.2 });
    add('stand', 'sister', 'determined', '{hero}, I can manage one night.');
    add('no2', 'hero', 'determined', 'I know you can. I\'m asking him.', { friends: { healer: 'look' }, cueWord: "him" });
    add('hurt', 'keeper', 'sad', 'They\'d have to get back, too. I\'d stay up with you.');
    add('come', 'hero', 'determined', 'She wants to go across too. Who\'s going to light the way for her?', { friends: { mage: 'bow' }, cueWord: "her", pre: 0.3 });
    add('sorry', 'keeper', 'sad', 'Oh. I never asked you, did I? I\'m sorry, love.', { friends: { hero: 'breath' }, cueWord: "sorry", pre: 0.6 });
    // (it strikes four)
    add('four', a, 'worried', 'Four bells. Someone\'s here.', { friends: { hero: 'look', archer: 'lean' }, cueWord: "bells", pre: 4.4 });
    add('lock', 'keeper', 'surprised', 'I locked that door.', { pre: 0.5 });
    add('stair', 'atdoor', 'x', 'Sorry. There are a lot of stairs.', { pre: 1.8, hold: 0.9 });
    add('please', 'atdoor', 'x', "Could I borrow your brother? I need him to take me home.", { friends: { mage: 'recoil' }, cueWord: "brother" });
    add('offer', 'sister', 'happy', "You can come with us. There's room.");
    add('room', 'atdoor', 'x', "Oh. I meant in his sword. The way he carried you.", { friends: { hero: 'recoil' }, cueWord: 'sword' });
    add('tried', 'sister', 'worried', "I tried to get back in. When the boat went down.", { pre: 0.75, friends: { hero: 'look' } });
    add('when', 'hero', 'worried', typeof Bank !== 'undefined' && Bank.story?.['cut.a5Ashore'] ? 'Is that what happened to your hands?' : 'You did?',{pre:0.4});
    add('cold', 'sister', 'quiet', "I held on with both hands. It was just a sword.", { pre: 0.6, hold: 1.05 });
    add('pull','hero','worried',"I thought you were trying to pull me out.");
    add('too','sister','quiet',"I was doing that too.",{pre:0.5,hold:0.8,friends:{hero:'bow'}});
    add('turn', 'atdoor', 'x', "Please, let me try. I want to go home.",{pre:1.2,hold:0.5});
    add('step', 'hero', 'worried', "Look what it did to her hands. Please, stay where you are.", { friends: { healer: 'look' }, cueWord: "stay" });
    add('sorry2', 'atdoor', 'x', "Then put the sword down. I'll do it myself.", { friends: { duelist: 'recoil' }, cueWord: "sword", pre: 0.5, hold: 0.8 });
  }),
  // ---------------------------------------------------------------- after her
  hrTurn: a5Write((add, h, one) => {
    const c = one('healer', 'archer', 'mage', 'duelist') || 'hero', m = one('mage', 'duelist', 'healer', 'archer') || 'hero', t = one('archer', 'mage', 'duelist') || 'hero';
    add('bed', 'keeper', 'neutral', 'She\'s asleep in my bed. The cat\'s got most of the pillow.');
    add('wall', 'sister', 'worried', 'Sorry about your wall.', { pre: 0.5 });
    add('air', 'keeper', 'laugh', 'It\'s rather nice. I\'d forgotten what it smells like out there.', { friends: { hero: 'soft' }, cueWord: "smells", pre: 0.6, hold: 0.8 });
    add('watch', 'sister', 'determined', 'I can show them the way once, can\'t I? Give it a turn.', { pre: 1.0 });
    // (one press, and the light goes round once)
    add('beach', t, 'surprised', 'That\'s a beach.', { pre: 12.6, hold: 0.8 });
    add('there', m, 'surprised', 'There\'s somebody out ahead of us. In that little boat, look!', { pre: 1.0 });
    add('row', t, 'neutral', 'He\'s holding a lamp over his head.', { friends: { healer: 'look' }, cueWord: "lamp", pre: 1.6 });
    add('him', c, 'sad', h('healer') ? "I know how heavy that is. He used to let me carry it." : "That's him. That's the man from the Abbey.", { friends: { mage: 'bow' }, pre: 1.0, hold: 1.8 });
    // (the last thing it goes over, right out at the edge)
    add('her', 'rival', 'neutral', 'Who\'s that?', { pre: 2.6 });
    add('eyes', t, 'worried', 'She\'s looking right into the light. Did she just nod at us?', { friends: { mage: 'look' }, cueWord: "nod", pre: 2.4, hold: 2.4 });
    a5LeaveTower(add,h,one);
  }),
});

if (typeof A5S !== 'undefined' && A5S.Base && typeof A5_SCENES !== 'undefined' && A5_SCENES.a5Turn && typeof document !== 'undefined') {
  const Base = A5S.Base, { px } = A4S, on01 = (t, a, d) => smooth(clamp((t - a) / Math.max(0.01, d), 0, 1)), G = typeof HRS_G !== 'undefined' ? HRS_G : ['#2c1c0c', '#6c4418', '#b07c2c', '#e8b858', '#ffe8a8', '#fffcec'];
  { const N = castTags({ odile: 'ODILE', brack: 'BRACK', otto: 'OTTO', nell: 'NELL', gunnar: 'GUNNAR', hester: 'HESTER', atdoor: HRS_WHO.atdoor }); for (const k in N) if (k in HRS_WHO) Object.defineProperty(Base.NAMES, k, { value: N[k], enumerable: true, configurable: true, writable: true }); } Object.assign(Base.RIGHT, { odile: true, brack: false, otto: true, nell: false, gunnar: true, hester: true, atdoor: true });
  // a scene that stands on another one: everything it doesn't say itself is the other's
  const on = (id, from, o) => { const P = from ? A5_SCENES[from] : Base; A5_SCENES[id] = ANIM_SCENES[id] = Object.defineProperties(Object.create(P), Object.getOwnPropertyDescriptors(Object.assign({ ID: id }, o)));
    A4S.illustrate(ANIM_SCENES[id]);
    return ANIM_SCENES[id];
  };
  // the hour, struck: n of them, a second apart, starting at t
  const bells = (n, t, o = {}) => Array.from({ length: n }, (_, i) => ['hb' + i, t + i * (o.gap || 0.9), 'hrsBell']);

  // ================================================================ every lamp in the town
  on('hrDark', null, {
    noBlade:true, stowRapier:true,
    FIELD: 'raftmarket', OTHERS: ['sister', 'raft1', 'raft2', 'raft3', 'raft4'], FROM: 'stand', FIRST: 2.8, FOCUS: 330, Z: 1.6, TAIL: 1.6,
    AT: { hero: [236, 304], sister: [282, 306], mage: [204, 280], duelist: [330, 310], archer: [170, 300], healer: [252, 276], raft1: [452, 300], raft2: [410, 276], raft3: [366, 278], raft4: [496, 286] },
    TM() { const l = this.eAt('lamps', 0.1); return { bell: this.sAt('what', -2.3), wide: l, dark: l + 4.6 }; },
    fieldAt(t) { return t >= this.TM().dark ? 'raftdark' : 'raftmarket'; },
    // (they've moved when the picture comes back: all of them away from her, and nobody meant to)
    ways() { const d = this.TM().dark, n = d + 0.01, w = {}, P = { hero: [170, 292], sister: [120, 280], mage: [250, 270], duelist: [282, 296], archer: [226, 304], healer: [206, 264], raft3: [348, 282], raft1: [424, 298], raft2: [404, 270], raft4: [476, 282] }; for (const k in P) w[k] = [[d, ...this.AT[k]], [n, ...P[k]]]; const c = this.sAt('here', -0.8); w.hero.push([c, 170, 292], [c + 0.8, 142, 288]);
      if (this.li('stay') >= 0) {
        const a = this.sAt('stay',0.45);
        w.hero.push([a,142,288],[a+0.7,138,296]);
        if (this.LINES[this.li('stay')].who==='raft3') w.raft3.push([a,...P.raft3],[a+1.7,155,271]);
        const at = {mage:[146,269],archer:[164,287],duelist:[193,280],healer:[170,257]};
        for (const k of Object.keys(at)) if (this.here(k)) {
          const start = a + (this.LINES[this.li('stay')].who === k ? 0 : 0.45);
          w[k].push([start,...P[k]],[start+1.35,...at[k]]);
        }
      }
      return w;
    },
    face(k, t) { const T = this.TM(); return /^raft/.test(k) ? (t > T.bell && t < T.wide ? 1 : -1) : k === 'sister' ? 1 : t > T.dark ? (t > this.sAt('sorry', 0.4) ? -1 : 1) : ['mage', 'archer', 'healer', 'hero'].includes(k) ? 1 : t > T.bell ? 1 : -1; },
    acts() { const T = this.TM(); return { sister: [[0, 'idle', 0], [this.sAt('bet', -1.1), 'braced', 0.4], [this.sAt('bet', 0.3), 'idle', 0.4]], raft1: [[0, 'idle', 0], [T.bell + 0.3, 'up', 0.3], [T.dark, 'down', 0]], raft2: [[0, 'idle', 0], [T.dark, 'down', 0]], raft3: [[0, 'idle', 0], [T.dark, 'down', 0], [this.sAt('dots', -0.2), 'idle', 0.6]], raft4: [[0, 'idle', 0], [T.bell + 0.5, 'up', 0.3], [T.dark, 'down', 0]] }; },
    shots() { const T = this.TM(); return [[0, 330, 200, 1.2], [2.6, 320, 236, 1.6], [this.sAt('his', -0.2), 296, 240, 1.75], [T.bell - 0.1, 310, 240, 1.75], [T.bell + 1.2, 340, 232, 1.5], [T.wide, 372, 232, 1.7], [T.dark - 0.02, 372, 232, 1.7], [T.dark, 380, 230, 1.7], [this.sAt('up', -0.3), 320, 230, 1.6], [this.eAt('dots'), 300, 230, 1.6], [this.sAt('sorry', -0.9), 180, 226, 1.7], [this.sAt('here', -0.6), 140, 236, 2.0], [this.sAt('no', -0.4), 250, 226, 1.4], [this.sAt('stay',-0.35),190,232,1.65],[this.sAt('now'),170,233,1.85],[this.eAt('hidden'),215,235,1.55],[this.len, 320, 190, 1.0]]; },
    // the table, and what's on it. One lamp in the middle, and the hand that goes over it
    under(q, t) { const T = this.TM(); if (t >= T.dark) return; const y = 292; for (let i = 0; i < 230; i++) { const x = 216 + i, c = Math.min(i, 229 - i) < 2; px(q, x, y - 12, 1, 5, c ? '#2c1810' : i % 34 === 0 ? '#5c3820' : '#a87040'); px(q, x, y - 12, 1, 1, '#e0a868'); px(q, x, y - 7, 1, 2, '#4c2c1c'); } for (const x of [224, 436]) { px(q, x, y - 5, 4, 14, '#4c2c1c'); } for (let i = 0; i < 6; i++) { const x = 236 + i * 38 - (i > 2 ? 0 : 6); px(q, x - 6, y - 15, 13, 4, '#38507c'); px(q, x - 5, y - 16, 11, 1, '#d8c090'); px(q, x - 6, y - 15, 13, 1, '#88b0dc'); for (let j = 0; j < 3; j++) { const u = (t * 0.5 + j / 3 + i * 0.2) % 1; q.globalAlpha = 0.3 * (1 - u) * (t < T.bell + 1 ? 1 : 0.5); px(q, x + 2 * Math.sin(u * 6 + i), y - 18 - 16 * u, 2, 2, '#fff4e0'); } q.globalAlpha = 1; } },
    over(q, t) {
      const T = this.TM(); if (t < T.dark) { const x = 347, y = 278, h = on01(t, T.bell + 1.7, 0.2), lit = 1 - h; px(q, x - 4, y - 11, 9, 11, '#1c1210'); px(q, x - 3, y - 10, 7, 9, lit > 0.4 ? '#ffd070' : '#302420'); if (lit > 0.4) px(q, x - 1, y - 8, 3, 5, '#ffffff'); px(q, x - 3, y - 13, 7, 2, '#8c6840'); if (h > 0) { const r = this.P.raft3; px(q, x - 6, y - 14 - 6 * (1 - h), 13, 5, '#d8a080'); px(q, x - 6, y - 14 - 6 * (1 - h), 13, 1, '#f4c8a4'); void r; } return; }
      // his coat round her, and it comes out through the buttonholes
      const C = this.P.sister, k = on01(t, this.sAt('bet', -1.0), 0.4); if (!C || k <= 0) return; const X = C.x, Y = C.y - (C.lift || 0), top = Y - 25 + 6 * (1 - k), cw = j => (j < 4 ? 3.4 + j * 0.95 : 7 + Math.pow((j - 4) / 18, 1.4) * 4.6); for (let j = 0; j < 22; j++) { const w = cw(j), sw = j > 8 ? 0.8 * Math.sin(t * 2.2 + j * 0.3) * (j - 8) / 14 : 0; px(q, X - w - 1 + sw, top + j, w * 2 + 2, 1, '#0c0610'); px(q, X - w + sw, top + j, w * 2, 1, '#7c1c28'); px(q, X - w + sw, top + j, w * 0.5, 1, '#b43038'); px(q, X + w * 0.55 + sw, top + j, w * 0.45, 1, '#50121e'); if (j > 6 && (j + 2) % 5 < 3) px(q, X - w * 0.3 + sw, top + j, 1, 1, '#50121e'); } px(q, X - 5, top - 1, 11, 2, '#0c0610'); px(q, X - 4, top - 1, 9, 2, '#d84844'); px(q, X - 12, top + 22, 25, 1, '#0c0610');
      const f = 0.85 + 0.15 * Math.sin(t * 5); for (let i = 0; i < 5; i++) { px(q, X + 1, top + 4 + i * 4, 2, 2, '#fffbe0'); q.globalAlpha = 0.5 * k * f; for (let j = 1; j < 26 - 22 * on01(t,this.sAt('stay',0.6),1.1); j++) { q.globalAlpha = 0.34 * k * f * (1 - j / 26); px(q, X + 2 + j, top + 4 + i * 4 + (i - 2) * j * 0.13, 1, 1 + j * 0.12, '#ffe8a8'); } q.globalAlpha = 1; } q.globalAlpha = 0.8 * k; px(q, X - 10, top + 23, 21, 1, '#fff0c0'); q.globalAlpha = 1;
    },
    glows(t) { if (!(t >= this.TM().dark)) return []; const C = this.P.sister || { x: 120, y: 280 }, k = 1 - 0.5 * on01(t, this.sAt('bet', -1.0), 0.4) + 0.12 * Math.sin(t * 5); return [{ x: C.x, y: C.y - 26, r: 210, soft: 70, col: [255, 216, 150], a: 0.7 * k * on01(t, this.TM().dark, 0.7) }]; },
    // the whole town, from the water: it comes along the line of lights as fast as somebody can run
    wide(t) {
      const T = this.TM(); if (t < T.wide || t >= T.dark) return null; const s = t - T.wide, D = T.dark - T.wide;
      const f = (q, w) => {
        A5V.calm(q, w); A5V.city(q, w, 0.86); const u = clamp((s - 0.5) / 3.1, 0, 1), X = lerp(660, -40, Math.pow(u, 0.86)); q.save(); q.beginPath(); for (let i = 0; i < 40; i++) { const x = X + 26 * hash2(i, 1, 8101) - 8, y = i * 10 - 20; q.rect(x, y, AW + 60 - x, 10); } q.clip(); A5V.calm(q, w); q.restore();
        // what's left where it's been: roofs and masts, black
        const hz = A5V.HZ; for (let i = 0; i < 150; i++) { const h = j => hash2(i, j, 8103), x = 640 * (i / 150) + 6 * h(1), d = h(2); if (x < X + 16) continue; const W = 7 + 30 * d * d, y = hz + 3 + 74 * d * d, H = 5 + 22 * d; q.fillStyle = d > 0.6 ? '#02040a' : '#04070f'; q.fillRect(Math.round(x - W / 2), Math.round(y - H * 0.5), Math.round(W), Math.round(H * 0.5)); q.fillRect(Math.round(x), Math.round(y - H * 2.1), 1 + Math.round(d), Math.round(H * 1.8)); q.fillRect(Math.round(x - W * 0.24), Math.round(y - H * 0.9), Math.round(W * 0.4), Math.round(H * 0.5)); }
        // the last sparks of each as it goes
        for (let i = 0; i < 34; i++) { const h = j => hash2(i, j, 8105), k = ((w * 1.4 + h(1)) % 1); q.globalAlpha = 0.7 * (1 - k); px(q, X + 10 + 60 * k, hz + 6 + 90 * h(2) * h(2) - 18 * k, 1, 1, '#ff9c50'); } q.globalAlpha = clamp((s - D + 0.7) / 0.6, 0, 1); px(q, -20, -20, AW + 40, AH + 40, '#02040a'); q.globalAlpha = 1;
      }; f.deaf = s < 3.6; f.z = 1 + 0.06 * s / D; f.x = 320 - 20 * s; f.y = 176; return f;
    },
    darkAt(t) { const T = this.TM(); return t < T.dark ? 0 : clamp(1 - (t - T.dark) / 0.9, 0, 1); },
    cuesOf() { const T = this.TM(); return [['bl', 0.8, 'btBell'], ['hb0', T.bell, 'hrsBell'], ['ou', T.wide + 0.5, 'hrsOut'], ['ou2', T.wide + 1.4, 'hrsOut'], ['ou3', T.wide + 2.3, 'hrsOut'], ['w', T.dark + 0.6, 'a5Lap'], ['w2', this.sAt('dots'), 'a5Lap'], ['w3', this.eAt('no', -0.8), 'a5Lap']]; },
  });

  // ================================================================ six of them, on flat water
  // where each of them stands: their place on a clock that's lying on the sea. What each does with himself is one still pose of their own fight
  const RING = { cx: 290, cy: 210, rx: 224, ry: 54, off: { 2: [-34, 0], 3: [34, -2], 4: [-14, 6] } }, ringAt = h => { const a = (-90 + 30 * h) * D2R; const o = RING.off[h] || [0, 0]; return [RING.cx + Math.cos(a) * RING.rx + o[0], RING.cy + Math.sin(a) * RING.ry + o[1]]; };
  const SIX = { odile: 1, brack: 2, otto: 3, nell: 4, gunnar: 5, hester: 6 };
  // two of them nobody's drawn yet (area 6): all you see is how they stand
  const shape = { hester(q, x, y, t) { const w = Math.sin(t * 0.7) * 1.2; for (let j = 0; j < 58; j++) { const v = j / 58, W = j < 9 ? 4.2 * Math.sqrt(1 - Math.pow((j - 4.6) / 5, 2)) || 1 : j < 14 ? 2.6 : 5.2 + 5.4 * Math.pow((v - 0.24) / 0.76, 1.5); px(q, x - W + w * v, y - 58 + j, W * 2, 1, '#070b18'); } for (let j = 0; j < 40; j++) px(q, x + 4 + 3 * Math.sin(j * 0.1 + t * 0.9) + j * 0.1, y - 54 + j, 3 - j * 0.04, 1, '#070b18'); }, gunnar(q, x, y, t, k) { const u = Math.max(0, Math.sin(k)); for (let j = 0; j < 34; j++) { const v = j / 34, W = j < 7 ? 3.6 : j < 20 ? 9 - 2 * v : 4.6; px(q, x - W, y - 34 + j, W * 2, 1, '#070b18'); } for (let j = 0; j < 15; j++) px(q, x + 6 + j * 0.7, y - 25 - (u * 13 - 5) * j / 15, 4, 4, '#070b18'); } };
  // The meeting paints Hester itself, and Nell speaks from the stairs before
  // we see her. Neither is in the stage's sprite list. The writers above
  // already select the party and omit the Hours who are asleep.
  const voices = lines => lines.map(nameLine);
  on('hrMeet', null, {
    cast: voices,
    NAMES: castTags(HRS_WHO), FIELD: 'opensea', OTHERS: ['odile', 'brack', 'otto', 'nell'], FROM: 'stand', FIRST: 4.6, FOCUS: 330, Z: 1, TAIL: 3.4, AT: { hero: [-90, 300], sister: [-90, 300], mage: [-90, 300], duelist: [-90, 300], archer: [-90, 300], healer: [-90, 300] },
    there(k) { return !hrsBeat(k); }, posed: { odile: ['idle'], brack: ['idle'], otto: ['idle'], nell: ['idle'] },
    place(k, t) { if (!SIX[k]) return { x: -90, y: 300, dir: 1, on: 0, gone: 0, a: 0 }; const [x, y] = ringAt(SIX[k]), go = this.goes(k); const s = t - go; return { x: x + (s > 0 ? 26 * s : 0), y, dir: k === 'hester' ? 1 : x > RING.cx ? -1 : 1, on: s > 0 ? 1 : 0, gone: s > 0 ? 26 * s : 0 }; },
    goes(k) { return this.LINES[this.LINES.length - 1].who === k && k === 'brack' ? this.eAt('thirst', -1.0) : Infinity; },
    // one of them, as a shape against the sky, with only the gold on them showing
    dark(k, q, x, y, t) {
      const tmp = this.tmpC = this.tmpC || document.createElement('canvas'), W = 260, H = 260; if (tmp.width !== W) { tmp.width = W; tmp.height = H; } const g = tmp.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); let h = 58;
      if (shape[k]) { shape[k](g, 130, 200, t, this.punch(t)); h = k === 'gunnar' ? 34 : 58; } else { const st = this.sprite(k, t); if (!st) return; sprDraw(g, st, 130, 200, { flip: (this.P[k] || {}).dir > 0 !== (ART[k].faces === 1) && false }); h = Math.min(70, st.h || 50); }
      g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.86; g.fillStyle = '#070b18'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      // on the water, upside down, and broken up; then the edge of them in starlight; then them
      q.save(); q.globalAlpha = 0.5; for (let j = 0; j < h; j += 2) q.drawImage(tmp, 0, 200 - j - 2, W, 2, Math.round(x - 130 + Math.sin(j * 0.5 + t * 2) * (0.6 + j * 0.02)), Math.round(y + j * 0.8), W, 2); q.restore(); const rim = this.rimC = this.rimC || document.createElement('canvas'); if (rim.width !== W) { rim.width = W; rim.height = H; } const e = rim.getContext('2d'); e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, W, H); e.drawImage(tmp, 0, 0); e.globalCompositeOperation = 'source-in'; e.fillStyle = '#a8d0f0'; e.fillRect(0, 0, W, H); for (const [i, j, a] of [[-1, 0, 0.9], [0, -1, 0.9], [1, 0, 0.35]]) { q.globalAlpha = a; q.drawImage(rim, Math.round(x - 130) + i, Math.round(y - 200) + j); } q.globalAlpha = 1; q.drawImage(tmp, Math.round(x - 130), Math.round(y - 200));
      const m = [x + { odile: -3, brack: 4, otto: 1, nell: -5, gunnar: 5, hester: 2 }[k], y - { odile: 34, brack: 32, otto: 30, nell: 5, gunnar: 18, hester: 47 }[k]], tw = 0.7 + 0.3 * Math.sin(t * 1.9 + SIX[k] * 2); for (let i = -2; i < 6; i++) px(q, m[0] + i * 0.5, m[1] - i, 1, 1, G[i > 3 ? 5 : 4]); q.globalAlpha = tw * 0.8; px(q, m[0] - 3, m[1], 7, 1, G[4]); px(q, m[0], m[1] - 3, 1, 7, G[4]); q.globalAlpha = 1; if (typeof kprSoft === 'function') kprSoft(q, m[0], m[1], 17, [255, 214, 130], 0.5 * tw);
    },
    punch(t) { return ((t * 0.62) % 1) * Math.PI * 2; },
    wide(t) {
      const f = (q, w) => {
        A5V.calm(q, w, { sway: 0 }); const k = on01(t, 0.8, 2.4), a0 = q.globalAlpha, hz = A5V.HZ; for (let j = 0; j < 92; j++) { const v = 1 - j / 92; q.globalAlpha = 0.62 * Math.pow(v, 1.5); q.fillStyle = v > 0.8 ? '#7cb4d8' : v > 0.5 ? '#4c84b8' : '#34609c'; q.fillRect(-20, hz - j, AW + 40, 1); if (j < 60) { q.globalAlpha *= 0.62; q.fillRect(-20, hz + j, AW + 40, 1); } } q.globalAlpha = a0;
        // the clock, lying on the sea: a thin gold line, twelve marks, and nobody at seven to twelve
        for (let i = 0; i < 240 * k; i++) { const A = -Math.PI / 2 + i / 240 * TAU, x = RING.cx + Math.cos(A) * RING.rx * 1.1, y = RING.cy + Math.sin(A) * RING.ry * 1.1 + 0.8 * Math.sin(i * 0.5 + w * 1.4); q.globalAlpha = 0.34 + 0.2 * Math.sin(i * 0.9 + w); px(q, x, y, 2, 1, G[3]); } for (let h = 1; h <= 12; h++) { if (h / 12 > k) continue; const A = (-90 + 30 * h) * D2R, n = h % 3 ? 5 : 10; for (let j = 0; j < n; j++) { const r = 1.03 - j * 0.012; q.globalAlpha = 0.8; px(q, RING.cx + Math.cos(A) * RING.rx * r, RING.cy + Math.sin(A) * RING.ry * r, 2, 1, G[4]); } } q.globalAlpha = 1;
        // the hand: it goes slowly round to whoever's talking
        const L = this.LINES; let from = 0, to = 0, at = -9; for (let i = 0; i < L.length; i++) if (this.S[i] - 0.3 < t && SIX[L[i].who]) { if (SIX[L[i].who] !== to) { from = to; to = SIX[L[i].who]; at = this.S[i] - 0.3; } } const hh = lerp(from, to, on01(t, at, 0.8)), A = (-90 + 30 * hh) * D2R; if (k >= 1) for (let j = 12; j < 100; j++) { const r = j / 118; q.globalAlpha = 0.75; px(q, RING.cx + Math.cos(A) * RING.rx * r, RING.cy + Math.sin(A) * RING.ry * r, j > 80 ? 1 : 2, 1, G[j > 88 ? 5 : 4]); } q.globalAlpha = 1;
        for (const id of Object.keys(SIX).filter(x => this.there(x)).sort((p, r) => ringAt(SIX[p])[1] - ringAt(SIX[r])[1])) { let C = this.place(id, t); if (id === 'gunnar') C = { x: 590, y: 178 }; q.globalAlpha = 1; q.save(); if (id === 'gunnar') { q.translate(C.x, C.y); q.scale(0.6, 0.6); q.translate(-C.x, -C.y); } this.dark(id, q, C.x, C.y, t); q.restore();
          if (id === 'gunnar') { const u = (t * 0.62 + 0.62) % 1; if (u < 0.5) for (let i = 0; i < 26; i++) { const H = j => hash2(i, j, 8111), z = u / 0.5, X = C.x + 14 + (H(1) - 0.5) * 40 * z, Y = C.y - (60 + 70 * H(2)) * z + 130 * z * z; if (Y < C.y + 3) px(q, X, Y, 1 + (H(3) > 0.6 ? 1 : 0), 1, '#a8c8e0'); } } }
      }; const e = this.eAt('thirst', -1.2); f.z = 1.04 + 0.16 * on01(t, 4, Math.max(8, e - 4)); f.x = 330 + 30 * on01(t, e, 3); f.y = 182; return f;
    },
    sprite(kind, t) { if (!this.seats[kind]) this.seats[kind] = { v: { x: 0, y: 0, lift: 0, art: ART[kind], u: { id: 0, kind, side: 'enemy', mem: {} } }, st: {}, m: {} }; return Base.sprite.call(this, kind, t); },
    cuesOf() { const L = [['w', 0.6, 'a5Lap'], ['w1', 7, 'a5Lap'], ['tk', 1.0, 'hrsTick'], ['tk1', 2.0, 'hrsTick'], ['tk2', 3.0, 'hrsTick']]; for (let i = 0; i < 30; i++) L.push(['gu' + i, 0.24 + i / 0.62, 'a5Far']); L.push(['st', this.eAt('thirst', -0.9), 'hrsTick']); return L.filter(c => SOUNDS[c[2]]); },
  });
  if (typeof SOUNDS !== 'undefined') SOUNDS.a5Far = SOUNDS.a5Far || ((S, t, o = {}) => { const g = 0.3 * (o.g || 1); S.thump(t, { f0: 90, f1: 34, dur: 0.4, gain: 0.5 * g }); S.noise(t + 0.03, 0.9, { filter: 'lowpass', f0: 900, f1: 160, gain: 0.22 * g, attack: 0.02, air: 1 }); });

  // ================================================================ before Brack
  on('hrTwo', 'a5Hats', {
    cast: voices,
    FIRST: 3.4, TAIL: 0.5, WAIT: {}, TM() { return { one: this.sAt('c1', -1.7), two: this.sAt('c2', -1.3), dark: this.eAt('c2', 0.35), salt: this.sAt('white', -1.6) }; },
    AT: { hero: [286, 292], sister: [250, 276], mage: [214, 306], duelist: [184, 268], archer: [232, 262], healer: [160, 298], rival: [140, 272], admiralred: [70, 266], admiralblue: [566, 270], cabinboy: [352, 290] },
    fieldAt(t) { return t >= this.TM().dark ? 'raftdark' : 'raftcanal'; },
    ways() { const T = this.TM(), d = T.dark, n = d + 0.01, w = {}, P = { hero: [190, 288], sister: [106, 274], mage: [138, 304], duelist: [170, 262], archer: [140, 257], healer: [70, 296], rival: [214, 268], admiralred: [262, 300], admiralblue: [286, 280], cabinboy: [214, 304] }; for (const k in P) w[k] = [[d, ...this.AT[k]], [n, ...P[k]]]; const c = this.sAt('boy', -0.6); const a = this.sAt('cup'), b = this.sAt('salt'); w.cabinboy.push([c, 214, 304], [c + 0.9, 172, 302], [a,172,302], [a+1.7,244,306], [b,244,306], [b+0.55,232,306]); w.hero.push([this.sAt('bring'),190,288],[this.sAt('bring',2.6),336,287]); return w; },
    face(k, t) { const d = this.TM().dark; if (t > d) return k === 'cabinboy' && t < this.sAt('us', 0.6) && t > this.sAt('boy', -0.6) ? -1 : 1; return k === 'admiralred' ? 1 : k === 'admiralblue' ? -1 : k === 'cabinboy' ? (t > this.sAt('mast', -0.2) && t < this.sAt('b2') ? 1 : t > this.TM().one - 0.1 ? 1 : -1) : null; },
    acts() { const T = this.TM(), sh = L => [[0, 'idle', 0]].concat(L.flatMap(id => [[this.sAt(id, -0.05), 'shout', 0.2], [this.eAt(id, -0.3), 'idle', 0.4]])); return { admiralred: sh(['below']).concat([[T.dark, 'idle', 0], [this.sAt('boy', -0.2), 'haul', 0.4]]), admiralblue: sh(['mast']).concat([[T.dark, 'idle', 0], [this.sAt('us', -0.3), 'haul', 0.4]]), cabinboy: [[0, 'idle', 0]].concat(['b1', 'b2', 'b3', 'b4', 'b5', 'c1', 'c2'].flatMap(id => [[this.sAt(id), 'talk', 0.25], [this.eAt(id), 'idle', 0.4]])), sister: [[0, 'idle', 0], [T.salt, 'braced', 0.4]], rival: [[0, 'idle', 0], [T.dark + 0.8, 'settle', 0.5]] }; },
    shots() { const T = this.TM(), R = [120, 214, 1.7], B = [520, 214, 1.7], M = [320, 236, 1.8], at = (id, P) => [this.sAt(id, -0.15), ...P]; return [[0, 320, 160, 1.0], [3.2, 320, 180, 1.1], at('below', R), at('b1', M), at('mast', B), at('b2', M), at('me', [262, 230, 1.9]), at('b3', [330, 240, 2.1]), at('want', [310, 236, 1.9]), at('b4', [340, 240, 2.1]), at('cant', [256, 230, 2.1]), at('b5', [350, 242, 2.3]), [T.one, 330, 200, 1.3], [T.two, 330, 190, 1.2], [T.dark - 0.02, 340, 220, 1.7], [T.dark, 250, 206, 1.35], [this.sAt('boy', -0.2), 220, 232, 1.9], [this.eAt('us', 0.2), 250, 220, 1.6], [T.salt, 420, 190, 1.3], [this.sAt('walk', -0.4), 440, 180, 1.5], [this.sAt('water'), 397, 189, 1.4], at('cup', [276,213,1.32]), at('salt', [252,227,1.6]), at('throat', [338,203,1.29]), [this.len,306,205,1.25]]; },
    camera(t) {
      const T = this.TM();
      if (t < T.one) return A5_SCENES.a5Hats.camera.call(this, t);
      // Let the last whip play into the wide shot. Cut on the blackout,
      // then give the boy and the salt bank separate, unhurried shots.
      const K = this.CAM.filter(q => t < T.dark ? q[0] < T.dark : q[0] >= T.dark);
      if (t < T.dark) {
        const i = K.findIndex(q => q[0] === T.one);
        K[i] = [T.one + 0.85, ...K[i].slice(1)];
        K[i - 1] = [T.one, ...K[i - 1].slice(1)];
      }
      const c = this.camTrack(K.map(([at, x, y, z]) => [at, { x, y, z }]), t);
      c.y = Math.min(c.y, 360 - 181 / c.z);
      return c;
    },
    darkAt(t) { const d = this.TM().dark; return t < d - 0.7 ? 0 : t < d ? clamp((t - d + 0.7) / 0.6, 0, 1) * 0.96 : 0.96 * clamp(1 - (t - d) / 0.8, 0, 1); },
    glows(t) { const T = this.TM(); if (!(t >= T.dark)) return []; const C = this.P.sister || { x: 96, y: 276 }; return [{ x: C.x, y: C.y - 26, r: 230, soft: 80, col: [255, 216, 150], a: 0.62 * on01(t, T.dark, 0.7) + 0.05 * Math.sin(t * 5) }]; },
    over(q,t) {
      const boy = this.P.cabinboy, start = this.sAt('cup'), end = this.eAt('salt');
      if (!boy || t < start || t > end + 0.4) return;
      const age = t - this.sAt('salt', -1.1);
      q.save(); q.globalAlpha = on01(t,start,0.35)*(1-on01(t,end,0.4));
      q.translate(Math.round(boy.x+10),Math.round(boy.y-23)); q.rotate(this.ev(age,0,0.8,0.3,0.55)*1.2);
      px(q,-4,-4,8,8,'#4a3032'); px(q,-3,-3,6,6,'#d1a86b'); px(q,-4,-4,8,2,age<0.6?'#94d7ff':'#fffdee'); q.restore();
      for(let i=0;i<19;i++){
        const v = age-i*0.045;
        if(v>0 && v<0.42) px(q, boy.x+15+13*v, boy.y-25+135*v*v,2,2,v<0.16?'#91c8e2':'#ffffff');
      }
    },
    // the canal goes white from the far end, towards them, and something black is coming up the middle of it
    under(q, t) {
      const T = this.TM(), s = t - T.salt; if (s < 0) return; const k = clamp(s / 3.0, 0, 1), W = ['#5c7ca8', '#a8c4e0', '#e4f0fa', '#ffffff'], X0 = 430; for (let y = 159; y < 207; y++) { const v = (y - 159) / 48, w = (50 + 640 * k) * (0.35 + 0.65 * v) * k; for (let x = Math.max(-20, X0 - w); x < Math.min(AW + 20, X0 + w); x += 3) { const e = clamp((w - Math.abs(x - X0)) / (20 + 50 * v), 0, 1), n = flbNoise((x + 400) / 11, y / 2.4, 8121); if (n > 0.22 + 0.8 * e) continue; const c = clamp(Math.floor(n * 3 + 0.5 + (hash2(Math.round(x / 3), y, 8123) > 0.93 ? 1 : 0) + v * 0.6), 0, 3); px(q, x, y, 3, 1, W[c]); } }
      for (let i = 0; i < 60; i++) { const h = j => hash2(i, j, 8125), z = (t * 0.6 + h(1)) % 1, X = X0 + (h(2) - 0.5) * 900 * k; q.globalAlpha = 0.9 * (1 - z) * k; px(q, X, 162 + 42 * h(3) - 16 * z, 1, 1, '#ffffff'); } q.globalAlpha = 1;
      const w = t - this.sAt('walk', -1.8); if (w > 0) { const p = clamp(w / 5.4, 0, 1), y = 166 + 36 * p, H = 15 + 32 * p, x = X0 + 10 - 10 * p + 1.5 * Math.sin(w * 3), st = Math.abs(Math.sin(w * 3)) * (0.5 + p); void H; void st; const z = 0.26 + 0.56 * p, bob = Math.abs(Math.sin(w * 3)) * 1.5 * z, sil = this.sil(t); if (sil) { q.save(); q.imageSmoothingEnabled = false; q.globalAlpha = 0.45; q.translate(Math.round(x), Math.round(y)); q.scale(z, -z * 0.5); q.drawImage(sil, -130, -200); q.restore(); q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x), Math.round(y - bob)); q.scale(z, z); q.drawImage(sil, -130, -200); q.restore(); } px(q, x + 1, y - 34 * z - bob, 1 + p, 1 + p, G[5]); }
    },
    sil(t) { if (!ART.brack) return null; const c = this.silC = this.silC || document.createElement('canvas'), u = Math.floor(t * 12); if (c.u === u) return c; c.u = u; c.width = 260; c.height = 260; const g = c.getContext('2d'); if (!this.seats.brack) this.seats.brack = { v: { x: 0, y: 0, lift: 0, art: ART.brack, u: { id: 0, kind: 'brack', side: 'enemy', mem: {} } }, st: {}, m: {} }; this.P.brack = this.P.brack || { x: 0, y: 0, dir: -1, on: 1, gone: 0 }; this.P.brack.gone = 26 * t; let st = null; try { st = Base.sprite.call(this, 'brack', t); } catch (e) { void e; } if (!st) return null; sprDraw(g, st, 130, 200, {}); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.93; g.fillStyle = '#04060e'; g.fillRect(0, 0, 260, 260); return c; },
    song() { return 'event'; }, cuesOf() { const T = this.TM(); return [['b', 1, 'btBell'], ['hb0', T.one, 'hrsBell'], ['hb1', T.two, 'hrsBell'], ['ou', T.dark - 0.7, 'hrsOut'], ['sa', T.salt, 'hvCreak'], ['sa2', T.salt + 1.2, 'hvCreak'], ['tk', this.sAt('walk', -1.0), 'hrsTick'], ['tk1', this.sAt('walk', 0.1), 'hrsTick'], ['tk2', this.sAt('walk', 1.1), 'hrsTick']].concat(['below', 'mast'].map(id => [id, this.sAt(id, -0.15), 'a5Whip'])); },
  });

  // ================================================================ after him
  on('hrCast', 'a5Cast', {
    FIRST: 2.2, acts() { const K = A5_SCENES.a5Cast.acts.call(this); K.cabinboy = [[0, 'idle', 0], [this.sAt('dead'), 'talk', 0.3], [this.eAt('dead'), 'idle', 0.4]].concat(K.cabinboy.slice(1)); K.admiralblue = [[0, 'idle', 0], [this.sAt('find'), 'talk', 0.3], [this.eAt('find'), 'idle', 0.4]].concat(K.admiralblue.slice(1)); return K; },
    shots() { return [[0, 330, 180, 1.1], [2.0, 390, 244, 1.9], [this.sAt('slp', -0.2), 330, 236, 1.6], [this.sAt('where', -0.2), 300, 232, 1.7], [this.sAt('idk', -0.2), 230, 232, 1.8], [this.sAt('find', -0.3), 440, 234, 1.8]].concat(A5_SCENES.a5Cast.shots.call(this).slice(2)); },
    face(k, t) { return k === 'cabinboy' && t < this.sAt('where') ? 1 : k === 'admiralred' && t < this.sAt('find') ? -1 : A5_SCENES.a5Cast.face.call(this, k, t); },
  });

  // ================================================================ act 3: a yellow light, dead ahead, and it moves
  Object.assign(A5_SCENES.a5Rocks, {
    WAIT: {}, hands: { light: ['archer', { rEx: 8, rEy: -28, rHx: 18, rHy: -31 }] }, wrongAt(t) { const c = this.crashAt(); return [452 + 40 * Math.sin(t * 0.33) + 26 * on01(t, this.sAt('gap', -1.2), 1.4) - 34 * on01(t, this.sAt('way', 0.8), 2.4), 138 + 3 * Math.sin(t * 1.3), t > c - 0.5 ? 0 : on01(t, 0.6, 1.2)]; },
    shots() { const c = this.crashAt(); return [[0, 320, 150, 1.0], [3.0, 380, 176, 1.35], [this.sAt('for', -0.2), 150, 200, 1.6], [this.sAt('light', -0.2), 440, 164, 1.45], [this.sAt('isnt', -0.2), 350, 200, 1.6], [this.sAt('gap', -0.5), 420, 190, 1.9], [this.sAt('wht', -0.1), 150, 200, 1.7], [this.sAt('way', -0.1), 430, 176, 1.6], [this.sAt('oh', -0.3), 420, 140, 1.15], [c - 0.1, 440, 130, 1.3], [c + 0.1, 420, 170, 1.05]]; },
  });
  { const S = A5_SCENES.a5Rocks, sea0 = S.sea; S.sea = function (q, t, w0) {
    const r = sea0.call(this, q, t, w0), [x, y, k] = this.wrongAt(t); if (k > 0) { const f = 0.8 + 0.2 * Math.sin(t * 7); if (typeof kprSoft === 'function') { kprSoft(q, x, y, 60, [255, 200, 90], 0.5 * k * f); kprSoft(q, x, y, 16, [255, 236, 170], 0.9 * k); } A5V.lamp(q, x, y, 22, 0.9 * k); px(q, x - 2, y - 2, 4, 4, '#fff4c0'); for (let j = 0; j < 44; j += 2) { q.globalAlpha = 0.5 * k * (1 - j / 44); px(q, x - 3 + 3 * Math.sin(j * 0.6 + t * 4), y + 16 + j, 6 + j * 0.1, 1, '#ffc050'); } q.globalAlpha = 1; } return r; }; }

  // ================================================================ before Nell
  on('hrSize', 'a5Size', {
    cast: voices,
    TAIL: 0.9, TM() { return { on: this.sAt('fits', -0.9), rise: Infinity, bell: this.sAt('four', -4.0), dn: this.sAt('sorry', -0.7) }; },
    ways() { const W = A5_SCENES.a5Size.ways.call(this), T = this.TM(); W.keeper = [[this.sAt('eleven', -0.6), 440, 260], [this.sAt('eleven', 0.8), 402, 252], [this.sAt('lock', -0.8), 402, 252], [this.sAt('lock', 0.6), 356, 246]]; W.sister.push([T.dn, 320, 195], [T.dn + 0.5, 268, 250]); W.hero.push([this.sAt('stair', -1.0), 296, 248], [this.sAt('stair', 0.1), 326, 254]); W.sister.push([this.sAt('offer',-0.3),268,250],[this.sAt('offer',0.6),296,238]); return W; },
    place(k, t) { const T = this.TM(), C = this.where(k, t); if (k === 'sister') { if (t < T.dn) return A5_SCENES.a5Size.place.call(this, k, t); C.lift = 14 * (1 - on01(t, T.dn, 0.5)) + 16 * Math.sin(Math.PI * clamp((t - T.dn) / 0.5, 0, 1)); } return C; },
    face(k, t) { const T = this.TM(); if (k === 'hero' && t >= this.sAt('tried',0.45) && t < this.sAt('turn',0.1)) return -1; return t > T.bell + 0.4 ? 1 : k === 'keeper' ? -1 : k === 'sister' && t > T.dn ? 1 : A5_SCENES.a5Size.face.call(this, k, t); },
    touch(p,k,t) {
      if (k === 'sister') this.clasp(p,this.ev(t,this.sAt('tried',-0.6),this.eAt('too'),0.75,0.6));
    },
    lit(t) { const T = this.TM(); return t > T.dn ? Math.max(0, 0.4 - (t - T.dn)) : A5_SCENES.a5Size.lit.call(this, t); },
    acts() { const K = A5_SCENES.a5Size.acts.call(this), T = this.TM(); K.sister.push([T.dn, 'hopA', 0.12], [T.dn + 0.5, 'land', 0.08], [T.dn + 0.8, 'idle', 0.4], [this.sAt('stair', 0.2), 'braced', 0.4], [this.sAt('offer', -0.7), 'idle', 0.42]); K.keeper = [[0, 'idle', 0], [this.sAt('eleven', -0.4), 'capOff', 0.5], [this.eAt('sorry', 0.2), 'idle', 0.5]]; K.rival = [[0, 'idle', 0], [this.sAt('stair', -0.6), 'settle', 0.4]]; return K; },
    shots() { const T = this.TM(); return [[0, 320, 120, 1.0], [3.4, 300, 200, 1.4], [T.on, 320, 170, 1.7], [this.sAt('pose', -0.2), 270, 210, 1.55], [this.sAt('like'), 320, 164, 1.75], [this.sAt('again', 0.8), 320, 160, 1.6], [this.sAt('again', 2.4), 320, 130, 1.15], [this.eAt('bright'), 310, 170, 1.3], [this.sAt('eleven', -0.6), 390, 214, 1.8], [this.sAt('ok', -0.2), 320, 176, 2.1], [this.sAt('no', -0.05), 296, 210, 2.1], [this.sAt('stand', -0.1), 316, 180, 1.9], [this.sAt('hurt', -0.1), 390, 214, 1.8], [this.sAt('come', -0.05), 300, 210, 2.2], [this.sAt('sorry', -0.2), 380, 214, 1.9], [T.bell - 0.1, 372, 212, 1.8], [T.bell + 0.6, 320, 180, 1.2], [this.sAt('four', -0.4), 300, 206, 1.6], [this.sAt('lock', 0.4), 380, 208, 1.8], [this.sAt('stair', -1.0), 460, 206, 1.5], [this.sAt('offer'), 348, 198, 1.52], [this.sAt('tried'), 302, 197, 1.9], [this.eAt('too'), 304, 197, 1.88], [this.sAt('turn',0.55), 375, 195, 1.45], [this.len, 391, 192, 1.5]]; },
    darkAt(t) { const T = this.TM(); return 0.34 * on01(t, T.bell, 2.6); },
    cuesOf() { const T = this.TM(); return A5_SCENES.a5Size.cuesOf.call(this).concat(bells(4, T.bell), [['dw', this.sAt('stair', -0.8), 'edgHeavy'], ['dw2', this.sAt('stair', -0.2), 'edgHeavy']]); },
  });

  // ================================================================ after her: once round. The wall's still got a hole in it, and nothing's quite straight
  const BENT = -0.9 * D2R;
  on('hrTurn', 'a5Turn', {
    sprite(kind, t) { if (kind !== 'hester') return A5_SCENES.a5Turn.sprite.call(this, kind, t); const H = this.herS = this.herS || { v: { x: 0, y: 0, lift: 0, art: ART.hester, u: { id: 0, kind, side: 'enemy', mem: {} } }, st: {}, m: {} }; if (!ART.hester) return null; const seats = this.seats, P = this.P; this.P = Object.assign({}, P, { hester: { x: 352, y: 196, dir: -1, on: 0, gone: 0 } }); this.seats = Object.assign({}, seats, { hester: H }); this.posed = Object.assign({}, this.posed, { hester: ['idle'] }); try { return Base.sprite.call(this, kind, t); } finally { this.seats = seats; this.P = P; } },
    TM() { const T = A5_SCENES.a5Turn.TM.call(this); T.her = this.sAt('her', -1.5); return T; },
    roll(t) { const T = this.TM(); return t < T.sea && !(t >= T.sweep && t < T.stop) ? BENT : 0; },
    under(q, t) { if (t < this.TM().sea && typeof nllHoleAt === 'function') nllHoleAt(q, t, 1); A5_SCENES.a5Turn.under.call(this, q, t); },
    shots() { const L = A5_SCENES.a5Turn.shots.call(this); L.splice(1, 1, [2.4, 360, 196, 1.5], [this.sAt('wall', -0.3), 330, 200, 1.5], [this.sAt('air', -0.2), 420, 196, 1.6], [this.sAt('watch', -0.6), 310, 190, 1.5]); return L; },
    wide(t) {
      const T = this.TM(); if (t < T.her || t >= T.stop) return A5_SCENES.a5Turn.wide.call(this, t); const s = t - T.her, L = T.stop - T.her, C = [352, 196];
      const f = (q, w) => {
        A5V.calm(q, w, { sway: 0 }); const g0 = q.globalAlpha; q.fillStyle = '#03060f'; q.globalAlpha = 0.5; q.fillRect(-20, -20, AW + 40, AH + 40); q.globalAlpha = g0;
        // the beam comes over her, stays a moment, and goes
        const b = on01(s, 0.2, 1.3) * (1 - on01(s, L - 1.5, 1.1)), X = lerp(120, C[0], on01(s, 0.2, 1.6)) + 260 * on01(s, L - 1.6, 1.5); const hz = A5V.HZ; for (let y = 40; y < 262; y++) { const sea = y > hz, v = sea ? (y - hz) / (262 - hz) : (hz - y) / 160, W = sea ? 34 + 190 * v : 30 + 20 * v, e = 3 + (sea ? 26 * v : 8); if (!sea) { q.globalAlpha = 0.13 * b * (1 - v); px(q, X - W, y, W * 2, 1, '#bfe4f4'); continue; } q.globalAlpha = 0.9 * b; px(q, X - W, y, W * 2, 1, v < 0.12 ? '#58c4d0' : v < 0.5 ? '#2c9cb0' : '#1c7c98'); for (let i = 0; i < 9; i++) { const n = hash2(i, y, 8137); if (n < 0.5) { px(q, X - W - e * hash2(i, y, 8139), y, 2, 1, '#1c7c98'); px(q, X + W + e * hash2(i, y, 8141), y, 2, 1, '#1c7c98'); } } const n = flbNoise(y / 3.4, w * 0.8, 8143); for (let i = 0; i < 7; i++) { const x0 = X - W + W * 2 * ((hash2(i, y >> 1, 8145) + 0.04 * Math.sin(w * 1.6 + i + y * 0.3)) % 1), L = (5 + 22 * v) * hash2(i, y, 8147); if (hash2(i, y >> 1, 8149) > 0.34 + 0.4 * n) continue; px(q, x0, y, L, 1, i % 3 ? '#7ce4e0' : '#e4fffa'); } } q.globalAlpha = 1; { const h0 = hz; q.globalAlpha = 0.7 * b; px(q, X - 34, h0, 68, 1, '#e4fffa'); q.globalAlpha = 1; }
        // Hester, standing on the sea as if it was a floor: the same woman you fight (js/foes/hester.js), small and a long way off
        const nod = on01(t, this.eAt('eyes', -1.9), 0.35) * (1 - on01(t, this.eAt('eyes', -1.1), 0.5)), [x, y] = C, li = 0.25 + 0.75 * b, col = (d, l) => (li > 0.7 ? l : li > 0.4 ? d : '#0a1022');
        for (let j = 0; j < 40; j++) { q.globalAlpha = 0.34; px(q, x - 4 - j * 0.08 + Math.sin(j * 0.6 + w * 2) * (0.6 + j * 0.05), y + 1 + j * 0.8, 9 + j * 0.16, 1, j % 5 < 2 ? col('#5c6480', '#c8c8d8') : '#0a1022'); } q.globalAlpha = 1;
        const st = this.sprite('hester', t); if (st) { const c = this.herC = this.herC || document.createElement('canvas'); if (c.width !== 220) { c.width = 220; c.height = 220; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 220, 220); sprDraw(g, st, 110, 180, {}); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.78 * (1 - li); g.fillStyle = '#070d20'; g.fillRect(0, 0, 220, 220); const K = 0.42; q.save(); q.imageSmoothingEnabled = false; q.drawImage(c, x - 110 * K, y - (180 - 2 * nod) * K, 220 * K, 220 * K); q.restore(); }
        for (let i = 1; i < 3; i++) { const u = (w * 0.22 + i / 2) % 1; q.globalAlpha = 0.35 * (1 - u); for (let A = 0; A < 40; A++) { const a = A / 40 * TAU; px(q, x + Math.cos(a) * 34 * u, y + 1 + Math.sin(a) * 7 * u, 2, 1, '#c8d8ec'); } } q.globalAlpha = 1;
      }; f.deaf = false; f.z = 1.5 + 0.9 * on01(s, 0.4, 3.4); f.x = C[0]; f.y = 176; return f;
    },
    darkAt(t) { const T = this.TM(); return t > T.her - 0.35 && t < T.her + 0.35 ? 1 - Math.abs(t - T.her) / 0.35 : 0; },
    cuesOf() { const L = A5_SCENES.a5Turn.cuesOf.call(this), T = this.TM(); L.push(['hm', T.her + 0.2, 'a5Buoy']); return L; },
  });
}

// ================================================================ when they play
if (typeof Run !== 'undefined' && typeof ACTS !== 'undefined' && ACTS[14] && typeof A5_SCENES !== 'undefined' && A5_SCENES.hrTwo) for (const [n, a, b, k] of [[14, 'hrTwo', 'hrCast', /^brack/], [15, 'hrSize', 'hrTurn', /^nell/]]) for (const E of ACTS[n].enc.boss) if (k.test(E.kinds[0])) { E.beforeCut = a; E.afterCut = b; }
