'use strict';
// THE ARCHER'S NOTES (plan 27, "Lore pages"; built 2026-12-13): what she has to say about each enemy of the Ashfall
// Steppe, on its page in the Archive, once she has studied one (a clean Study). She says what she saw and what works,
// in few words (docs/plan/14-writing-style.md). The ash people's pages build up over the acts: the Ashwalker only
// fights, the Gleaner carries a lamp of embers, the Brazier Bearer takes them somewhere. "more" is added to a page
// once its event has been seen.

const ARCHER_NOTES = {
  jackal: "You never get just one. If one starts yipping the others speed up, so I go for that one first.",
  beetle: "The shell will burn you if you hit it up close. Let me shoot it, or wait until it's blown its fire out and then go in.",
  ashwalker: "It's a lot easier once the sword goes out. Any water will do it. I had a look under the hat while it was busy and I couldn't see a face.",
  gleaner: "I don't think it cares about us. It's picking up embers and putting them in that lamp on its back, and it tried to get the one in his sword.",
  smith: "Keep an eye on the iron. If it's gone white, throw water or ice on it. If it's still red that only cools it off and you've wasted the spell.",
  ashmother: "The real one has a shadow and the copies don't. She uses up a tail for each copy, so you can tell how many more she's got.",
  ashpainter: "If there's a line painted between you, you both get hurt when one of you does. Block it clean or swap somebody out.",
  kite: "It draws a line on the ground before it dives, and it only hits whoever's on the line. So get off the line.",
  ram: "It paws the ground three times before the big charge. You have to block that one clean or the horns stun you.",
  rodbearer: "The lightning goes to the rods it sticks in the ground. I kept one of the rods. I think I can do that with an arrow.",
  stormdancer: "I watch the streamers behind her. If they're blowing at us then everything she throws gets here sooner.",
  cloudeel: "Count how many loops are hanging down. More of them means it takes longer to hit, but it hits a lot harder.",
  thknight: "The thunder comes after the flash, and the gap gets shorter as he gets hurt. Don't touch him with a sword while he's kneeling.",
  hunterNest: "I tracked her for weeks and I never found where she went at night.",
  whelp: "You can see the fire in its throat before it breathes. Hit it there cleanly three times and it gets hiccups and burns itself.",
  brazier: "It carries the fire around and feeds it to the little dragons. If there's one next to it, that one's about to breathe on you.",
  cinderpicker: "If there's an ember on the floor, grab it before she does. Whatever goes in that pan comes back at us on her next turn. Block her scoop just right and it falls back out.",
  glowmaw: "Count the ribs. Every ember it eats lights one, and at three it burns all of us. Hit it with every press clean and it coughs one back up.",
  chainwarden: "Don't let that lock shut on you. If it does, wait for Yank and block it just right, and it springs open. He won't hit anyone else while he's got one of us.",
  beadcounter: "Every press you miss lights a bead. She hits you with all of them at once, so put some out: one move with every press clean takes three.",
  lamptail: "Watch the lamp, not the teeth. Lit, it's really coming. Dark, it stops short and waits for you to block too soon.",
  sweeper: "Hit the heap. Every blow on it knocks an ember out for us. If she gets five on there, she sets fire to it and bats it at us.",
  ropedman: "He ties himself to one of us. Whoever's on the rope, block him just right and he goes flat on his back. A string of clean hits cuts it.",
  glutton: "Count what's glowing in its belly. Three is enough for it to breathe fire. Every clean block makes it cough one up.",
  anchorman: "He won't go up, so don't wait for it. If he gets that chain on you, you won't either. Block Drop Anchor just right and it misses you.",
  roothanger: "Swords only do half to it up there. Let me and Sophie hit it. When it drops on us it stays on the floor for a bit, and then everybody can.",
  titheman: "He goes for whoever has the most Focus and takes a point for every block you miss. Spend it before his turn. Beat him before he throws it at us and we get it back.",
  coldblades: "Look for the sword hanging in front of one of them. It knocks away every hit of the next move on that one that isn't clean. I'd waste something small on it.",
  chaingang: "The short one swings low and the tall one swings high. When the short one goes down, get ready. The tall one hits a lot harder after that.",
  skiffman: "When the boat's up, swords only do half. If he fishes one of us into it, that one should hit him with everything. The rest of us can heal.",
  surveyor: "Whoever's standing on her cross goes up next. Hit her with a move of two presses or more, all of them clean, and it moves under her instead. She hates that.",
  diver: "Save your big moves until he's off the ground. Everything hurts him more while he's hanging off that hose. Then get ready to block, because he swings on it.",
  sleeper: "It's asleep, so hit it as hard as you can. But every press that isn't clean makes a noise, and eight noises wake it up. Then block, because it's really going to hurt.",
  onefell: "That's you, Ash. It's got the skills you've got on, so you know when every cut lands. And it gets up the first time it goes down, so save something.",
  twostayed: "They tie two of us together, the two who are closest. Whatever one gets hit with, the other feels too. Swap one out and the thread snaps.",
  snuffer: "If one of us goes down he puts that hat over them and we can't bring them back. Hit him clean, even once, and he grabs it again.",
  cantor: "Beat him first. If anyone falls while he's standing there, he rings the bell on his next turn and up they get.",
  ringwalker: "Check which side of the ring it's on. On the far side it goes for whoever's resting on the bench, and you have to block for them.",
  swordplanter: "Every sword he's got in the floor cuts you after his friends do. One move that hits all of them knocks the whole lot over.",
  quiet: "Don't listen for it. Watch the finger. It goes down just before every hit, and it always takes the same time.",
  handR: "Hurt them both about the same. If one gets a lot weaker, the other covers it. When the fist shuts on us, hit the crack in the palm with everything.",
  handL: "It's too high for swords. If it points at you, you could let it pull you up there. Look for the finger that's missing. That's where it hurts.",
  coaltoad: "Look at its throat and you'll know what's coming next. Hit it as hard as you can while its mouth is full. If you only tap it, it spits right away.",
  stiltwalker: "Swords don't reach much up there, so hit the stilts until they break. Arrows and magic get there fine. The shoe's still hot when it comes off, so watch for that.",
  hollowmail: "There's nobody in there, it's just smoke. Beat everyone else first, or the smoke gives them its armor. Water puts the smoke out.",
  cairn: "I put a stone on one of those every time I walk past. Knock the stones off before there are too many, or wait until it can hardly stand up and hit it hard.",
  strider: "It isn't after us, it's scared. Fire and big hits make it run, so either keep it quiet or make it run when there's something standing in front of it.",
  doorman: "Two of you hit the door first, with whatever's cheap. It's wide open for the third, so that's when you use the good stuff.",
  pilgrim: "Any wind at all will blow the ash off him. I'd do it early, because it gets a lot harder to hurt him and then there's the lightning.",
  tamer: "You can hear what the drake's going to do. It's one crack for a bite, two for fire, three for the tail, and she whistles for the wings.",
  drake: "He only moves when she tells him to, until the chain breaks. After that I couldn't tell you what he'll do.",
  hoard: "If you block it just right you can catch what it throws and keep it. The crown's worth the most.",
  lancer: "There's only so many vials on that belt. When they run out it has to stop and fill them, and you won't get a better chance than that.",
  blackSun: "Every sword you break is one less around his neck. Break them all and he really does fall, so hit him. If he goes down on his own and lies still, leave him alone. He's faking.",
};
// more on a page, once something has happened
const ARCHER_NOTES_MORE = { ashwalker: { when: () => Bank.story.herders, text: "The people in the eggshell drawings had that same hat on. They were walking dragons around on leads." },
  hunterNest: { when: () => (Bank.seen.hunterNest || {}).felled, text: "I'd have left her alone if I'd known about the eggs." } };

// she has studied one: kept with the story, so it is in the save
const noteKnown = kind => !!(typeof Bank !== 'undefined' && Bank.story['note.' + kind]);
function archerNote(kind) {
  if (!ARCHER_NOTES[kind] || !noteKnown(kind)) return null;
  const M = ARCHER_NOTES_MORE[kind];
  return ARCHER_NOTES[kind] + (M && M.when() ? ' ' + M.text : '');
}
{
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const T = a.target, was = T && T.studied, r = fr0(F, a, b);
    if (T && T.studied && !was && ARCHER_NOTES[T.kind] && typeof Bank !== 'undefined' && Bank.story) Bank.story['note.' + T.kind] = true;
    return r;
  };
}
