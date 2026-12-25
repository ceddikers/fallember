'use strict';
// TWO MORE STOPS FOR AREA 5 (docs/plan/82-area-5-acts-2-and-3.md, section 5.4; 2026-12-25), and two that are out: jumping off the mast, and the puffin with the letter.
//  act 14, the Raft: an empty mooring · act 15, the lighthouse: forty-one lamps on a shelf
(function () {
  if (typeof ROAD_EVENTS === 'undefined' || typeof RE === 'undefined') return;
  const all5 = s => RE.all5(s), focus = (s, k, n) => RE.next(s, k, { startFocus: n }), never = () => false;
  for (const id of ['offTheTop', 'puffinPost']) if (ROAD_EVENTS[id]) ROAD_EVENTS[id].when = never;          // (still here, never met)
  Object.assign(ROAD_EVENTS, {
    emptyMooring: {
      title: 'THE EMPTY MOORING', act: 14, when: all5,
      talk: [
        { who: 'archer', mood: 'neutral', text: 'There was a boat here.' },
        { who: 'hero', mood: 'neutral', text: 'How can you tell?' },
        { who: 'archer', mood: 'worried', text: "I tripped over the ropes. They're still tied on our side." },
        { who: 'healer', mood: 'worried', text: 'And somebody\'s still bringing them supper. Feel the plate.' },
      ],
      choices: [
        { label: 'Tie a lamp to one of the ropes', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [{ who: 'mage', mood: 'neutral', text: "Will they be able to tell which one's theirs?" }, { who: 'hero', mood: 'neutral', text: "They will if we hang it low. Come here, I'll hold you up." }, { say: 'By the time they get to the next boat, two more lamps are hanging beside it.' }], gain: 'Everyone: +1 Focus next fight' },
        { label: 'Ask whose it was', sub: 'Everyone starts the next fight with 1 less Focus. Choose a boon', boon: true, fx: s => focus(s, 'all', -1),
          after: [{ name: 'A MAN NEXT DOOR', text: 'My sister\'s lot. Four of them and a dog.' }, { who: 'healer', mood: 'neutral', text: 'How long have they been gone?' }, { name: 'A MAN NEXT DOOR', text: 'Since Monday. If you see them, tell her I\'m still putting her dinner out.' }, { say: 'He goes in and comes out again with something wrapped in a cloth. He says they might as well have it.' }], gain: 'A boon  ·  everyone: -1 Focus next fight' },
        { label: 'Coil the ropes up', sub: '+2 Tin Medal, +2 Patched Sail', fx: s => { RE.mat(s, 'tinMedal', 2); RE.mat(s, 'patchedSail', 2); },
          after: [{ who: 'hero', mood: 'worried', text: "They've been cut." }, { who: 'duelist', mood: 'neutral', text: "Give me the ends. Look, the cut's on our side." }, { who: 'archer', mood: 'worried', text: "Easy. See the man listening at the window?" }], gain: '+2 Tin Medal  ·  +2 Patched Sail' },
      ],
    },
    theShelf: {
      title: 'THE SHELF', act: 15, when: all5,
      talk: [
        { who: 'mage', mood: 'neutral', text: 'Forty-one lamps.' },
        { who: 'duelist', mood: 'neutral', text: "Somebody's been in here this morning. Look how clean they are." },
        { who: 'archer', mood: 'neutral', text: 'They\'ve got names on. "Kittiwake." "Long Sunday." "Good Old Annie."' },
        { who: 'hero', mood: 'neutral', text: 'Those are the names of boats.' },
        { who: 'healer', mood: 'worried', text: 'How\'d he get their lamps?' },
        { who: 'archer', mood: 'worried', text: "Remember the wrecks on the way in? I saw one of these names out there." },
      ],
      choices: [
        { label: 'Light them and stand them on the rocks', sub: 'Everyone loses 8% of max HP. Choose a boon', boon: true, fx: s => RE.all(s, -0.08),
          after: [{ say: 'It takes an hour. The wind puts six of them out, and Sophie goes back and lights them again.' }, { who: 'mage', mood: 'neutral', text: "Can you see them from there, Tess? All the way along?" },
          { who: 'archer', mood: 'neutral', text: "Yeah. You missed one by the door. I'll get it." }], gain: 'A boon  ·  everyone loses 8% of max HP' },
        { label: 'Take the oil', sub: '+2 Weather Glass, +2 Lens Chip', fx: s => { RE.mat(s, 'weatherGlass', 2); RE.mat(s, 'lensChip', 2); },
          after: [{ who: 'archer', mood: 'neutral', text: "He fills these every morning." }, { who: 'healer', mood: 'worried', text: 'I know. Help me leave him a note.' }], gain: '+2 Weather Glass  ·  +2 Lens Chip' },
        { label: 'Look for a name you know', sub: 'Everyone starts the next fight with 1 more Focus', fx: s => focus(s, 'all', 1),
          after: [{ say: 'Tess goes along the whole shelf with one finger.' }, { who: 'hero', mood: 'neutral', text: 'Anything?' }, { who: 'archer', mood: 'neutral', text: "No. Could you read them out for me? I keep thinking I've missed one." }, { say: 'She goes along it again.' }], gain: 'Everyone: +1 Focus next fight' },
      ],
    },
  });
})();
