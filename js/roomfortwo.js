'use strict';
// THE CLIMBER, on the road (docs/plan/72-the-far-secret-bosses.md, sections 2.7 to 2.10, step 7; 2026-12-23): ROOM FOR TWO. An optional boss.
// How they are met: js/scene-room.js. The fight: js/foes/climber*.js. What they give, and what they get: js/climber-gifts.js, js/climber-cards.js.
// The place: js/fields-seafloor.js, on the dry sea floor: area 4's first act (js/area4.js), at their full strength. (Until 2026-12-24 they were in
// area 3's first act, on a piece of it that had come down across the stair, at 0.66 of their health and 0.72 of their strength.)
//   CLIMBERS' RULE   the fight, on the sand by the boat.
//   SHARE THE SOUP   no fight. Everyone heals ROOM_HEAL of their max HP, and the ? stops on this map are turned over. What's said about one is true.
//   WALK ON          free. They're at the next stop ahead of you, with the camp up again. The fight can be had there too.
// The number on the boat: ROOM_FIRST the first time you meet, and one more for every run of yours since.
// Bank.story.climber = { how: 'won' | 'lost' | 'soup' | 'walked', won, lost, soup, walked, at, cards, lent }
//   at: how many runs had been ended when they first met; cards: the ones you've picked for them, kept for good (ten at most);
//   lent: the boon of yours they borrowed after winning, for their next fight only: { id, name, k }.
// Their voice: friendly, an old hand at this, full of advice nobody asked for. Thanks people. They/them.

const ROOM_ACT = 10, ROOM_CHANCE = 0.6, ROOM_SCALE = { hp: 1, str: 1 }, ROOM_HEAL = 0.2, ROOM_FIRST = 412, ROOM_CARDS = 10;
const roomPast = () => (typeof Bank !== 'undefined' && Bank.story && Bank.story.climber) || null;
const roomNumber = () => { const P = roomPast(); return ROOM_FIRST + Math.max(0, (Bank.runs || 0) - (P && P.at != null ? P.at : Bank.runs || 0)); };
function roomKeep(how, o) {
  const P = roomPast() || {}, add = k => (P[k] || 0) + (how === k ? 1 : 0); Bank.story.climber = Object.assign({ at: Bank.runs || 0, cards: [] }, P, { how, won: add('won'), lost: add('lost'), soup: add('soup'), walked: add('walked') }, how === 'won' || how === 'lost' ? { lent: null } : {}, o || {});
}
// a card for good (js/climber-cards.js). Two of theirs are about the picking itself, and aren't among them
const roomLeft = () => { const P = roomPast() || {}, H = P.cards || []; return CL_CARD_IDS.filter(id => id !== 'earlyStart' && id !== 'roomToGrow' && !H.includes(id)); };
function roomCard(id) { const P = roomPast(); if (!P || (P.cards || []).includes(id)) return; P.cards = (P.cards || []).concat(id).slice(0, ROOM_CARDS); Bank.save(); }
function roomDeal(s) { const r = makeRng((s.seed * 811 + (s.n || 0) * 13 + ((roomPast() || {}).won || 0) * 7 + 5) >>> 0), L = roomLeft(), out = []; while (out.length < 3 && L.length) out.push(L.splice(Math.floor(r() * L.length), 1)[0]); return out; }
// one of yours, to see what it's like: never a keepsake
function roomBorrow(s) { const r = makeRng((s.seed * 577 + (s.n || 0) * 41 + 9) >>> 0), L = [...new Set(s.boons)].filter(e => { const B = boonOf(e); return B && !B.keep && !(BOONS[boonId(e)] || {}).keep && B.name; }); if (!L.length) return null; const e = L[Math.floor(r() * L.length)]; return { id: boonId(e), name: boonOf(e).name, k: clLentKind(e), who: boonWho(e) || null }; }
const roomFar = s => { const n = s.map && s.at && s.map.nodes[s.at]; return !!n && n.row >= 3; };
function roomSpoils(s) {
  const first = !(Bank.story && Bank.story.strap), got = { heartstone: first ? 1 : 2 }; Run.stow(got, 0); roomKeep('won'); s.roomStrap = first; if (first) Bank.story.strap = true;
  const R = RunUI.reward; if (R) { R.title = 'THE CLIMBER DEFEATED'; R.drops = (R.drops || []).concat(itemList(got)); const left = CLIMBER_BOONS.filter(id => !Run.owns(id)); if (left.length) R.boons = left; const C = (roomPast().cards || []).length < ROOM_CARDS ? roomDeal(s) : []; if (C.length) R.clCards = C; }
}
const roomThem = 'THE CLIMBER';
const roomFight = field => ({ name: 'The Climber', kinds: ['climber'], kind: 'elite', field, scale: ROOM_SCALE });
// the fight is dressed with what they've been given, and what they borrowed
if (typeof Run !== 'undefined') { const dr = Run.dress; Run.dress = function (def) { const P = roomPast(); if (P && (def.enemies || []).some(e => e.kind === 'climber')) { if ((P.cards || []).length) def.clHas = P.cards.slice(); if (P.lent) def.clLent = Object.assign({}, P.lent); } return dr.apply(this, arguments); }; }
// they were on their feet with the pack on as the scene ended: the fight takes it from there, and not from the apple
if (typeof ARRIVE !== 'undefined' && ARRIVE.climber) {
  const A0 = ARRIVE.climber, A1 = { len: 1.5, there: true, star: true, keys: [[0, 'idle', 0], [0.3, 'idle', 0], [0.5, 'stBk', 0.16, 'in'], [0.85, 'stBk', 0], [1.5, 'idle', 0.4]], cues: [[0.46, (V, v, t) => { Sfx.play('clPackHit', 0); Sfx.play('clRattle', 0.02, { n: 12 }); V.shake = { t0: t, amp: 2, len: 0.18 }; }]] };
  Object.defineProperty(ARRIVE, 'climber', { configurable: true, enumerable: true, get: () => { const s = typeof Run !== 'undefined' && Run.s; return s && s.roadAfter && s.roadAfter.id === 'climber' ? A1 : A0; }, set() { /* (fixed) */ } });
}

ROAD_SCENES.room = () => RoomTwo;
{
  const won = {
    fx: roomSpoils,
    get after() {
      const P = roomPast() || {}, s = Run.s, n = P.won || 0, L = [], on = !!(s && s.roomOn);          // (on: it was fought further on, with the camp and the soup all in the pack)
      if (n < 2) {
        L.push({ who: 'archer', mood: 'surprised', text: 'Did that thing just carry them off?' }, { friends: { hero: 'soft' }, cueWord: "waved", who: 'mage', mood: 'half', text: 'They waved!' }, { who: 'duelist', mood: 'neutral', text: on ? "There's a note on the ground here." : "There's a note under the lid." },
          { name: 'THE NOTE', text: "If you're reading this, well done! Take a boon. That's the rule. And pick me a card for next time, I can never decide." }, { who: 'mage', mood: 'surprised', text: 'They wrote it before we started?' }, { who: 'archer', mood: 'neutral', text: "There's another one here. 'Sorry about that. Have some soup.'" }, on ? { who: 'duelist', mood: 'embarrassed', text: 'They packed the soup.' } : { who: 'hero', mood: 'half', text: 'So they left one for each.' });
        if (s && s.roomStrap) L.push({ who: 'healer', mood: 'neutral', text: on ? "And this was underneath. It's a strap." : "And this was round the handle. It's a strap." }, { name: 'THE NOTE', text: "PS. That one's spare." });
      } else if ((P.cards || []).length >= ROOM_CARDS) L.push({ who: 'duelist', mood: 'half', text: 'What does it say this time?' }, { name: 'THE NOTE', text: 'Well done! No more cards, please. I had to take the kettle out.' });
      else L.push({ who: 'duelist', mood: 'half', text: 'What does it say this time?' }, { name: 'THE NOTE', text: ['Well done! I really thought I had it. Pick me another card. A good one.', 'Well done again! Take your boon. Same as before with the cards.', "Well done! I've stopped writing the other note."][Math.min(2, n - 2)] });
      L.push({ say: on ? 'You put the note in your bag.' : n < 2 ? 'The soup is still warm. You put the lid back on when you leave.' : 'You put the lid back on when you leave.' }); return L;
    }, gain: s => (s.roomStrap ? 'The Spare Strap: one of you can now wear a second charm (in Gear, at home)  ·  +1 Heartstone' : '+2 Heartstones'),
  };
  const lost = {
    fx: s => { roomKeep('lost', { lent: roomBorrow(s) }); },
    get after() {
      const P = roomPast() || {}, B = P.lent, L = [{ name: roomThem, text: Run.s && Run.s.roomOn ? "Is everyone all right? Sit down, sit down. I'll get the pot back out." : "Is everyone all right? Sit down, sit down. There's soup." }, { who: 'healer', mood: 'tired', text: "Could somebody check my arm? I can't tell if I'm still holding on to anything." }, { name: roomThem, text: "That's the pack. It comes back." }];
      if (B) L.push({ name: roomThem, text: `Can I borrow ${B.name}? You keep yours. I just want to see how it goes.` }, { who: 'archer', mood: 'surprised', text: "You're asking?" }, { name: roomThem, text: "Well, it's yours." });
      else L.push({ name: roomThem, text: "And I'll borrow... you haven't got any boons." }, { who: 'hero', mood: 'half', text: 'No.' }, { name: roomThem, text: "How did you get this far without any? That's amazing!" });
      L.push({ say: 'It is very good soup. Nobody talks until it is gone.' }); return L;
    }, gain: 'Nothing gained. Everyone is left badly hurt',
  };
  ROAD_EVENTS.climber = {
    title: 'ROOM FOR TWO', act: ROOM_ACT, scene: 'room',
    when: s => RE.all5(s) && roomFar(s) && makeRng((s.seed * 6607 + 41) >>> 0)() < ROOM_CHANCE,
    talk: [],
    choices: [
      { label: "Climbers' rule", go: 'fight', fight: roomFight('seafloor'), won, lost },
      { label: 'Share the soup', go: 'soup', fx: s => { const n = RoomTwo.seenN || 0; RE.reveal(s); s.roomSeen = n; RE.all(s, ROOM_HEAL); roomKeep('soup'); }, after: [], gain: s => `Everyone heals ${Math.round(ROOM_HEAL * 100)}% of max HP` + (s.roomSeen ? `  ·  ${s.roomSeen} ? stop${s.roomSeen > 1 ? 's' : ''} marked on the map` : '') },
      { label: 'Walk on', go: 'pass2', fx: () => roomKeep('walked'), after: [], gain: 'Nothing gained, nothing lost' },
      { label: "Climbers' rule, further on", go: 'fight2', get fight() { return roomFight(typeof actField === 'function' && Run.s ? actField(Run.s) : 'laststair'); }, won, lost },
    ],
  };
}
if (typeof DEST_EXTRA !== 'undefined') { DEST_EXTRA[ROOM_ACT] = DEST_EXTRA[ROOM_ACT] || []; if (!DEST_EXTRA[ROOM_ACT].includes('climber')) DEST_EXTRA[ROOM_ACT].push('climber'); }
if (typeof ROAD_GIVES !== 'undefined') { ROAD_GIVES.climber = ['heartstone']; ROAD_BOSS.climber = true; }

// ---------------------------------------------------------------- on the map, once they have been fought (js/secretbosses.js)
var SECRET_JOIN = SECRET_JOIN || [];
SECRET_JOIN.push(() => {
  SECRET.climber = { kind: 'climber', acts: [ROOM_ACT], row: 3, name: 'THE CLIMBER', tag: 'CLIMBER', col: '#8cec4c', them: true };
  // the pack: a bedroll on top, a buckled flap, a pot off one side, and the plant
  SEC_DRAW.climber = P => {
    P.box(4, 7, 12, 12, '#16101c'); P.box(5, 8, 10, 10, '#8a5c34'); P.box(5, 8, 5, 10, '#bc8a54'); P.box(4, 7, 12, 5, '#74482a'); P.box(4, 7, 12, 1, '#d8a468'); P.box(6, 11, 2, 4, '#2c1a12'); P.box(12, 11, 2, 4, '#2c1a12'); P.box(6, 14, 2, 1, '#ffeca8'); P.box(12, 14, 2, 1, '#ffeca8');
    P.box(3, 3, 14, 4, '#16101c'); P.box(3, 4, 13, 3, '#8c2c38'); P.box(3, 4, 13, 1, '#f0988c'); P.disc(16, 5, 2, '#c8505a'); P.px(16, 5, '#4c1420'); P.box(7, 4, 1, 3, '#4a3020'); P.box(12, 4, 1, 3, '#4a3020');
    P.line(10, 3, 10, 1, '#3ca048', 1); P.line(9, 2, 7, 0, '#84dc64', 2); P.line(11, 2, 13, 0, '#84dc64', 2); P.px(10, 0, '#d0ffa0'); P.disc(2.5, 14, 2.6, '#16101c'); P.disc(2.5, 14, 1.9, '#5a606e'); P.px(2, 13, '#ffffff'); P.line(17, 9, 18, 17, '#7a4a28', 1); P.line(16, 9, 19, 8, '#ccd6ea', 1);
  };
});
