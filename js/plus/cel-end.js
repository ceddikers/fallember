'use strict';
// CELESTIA'S FOUR LAST MOVES (2026-12-29, docs/plan/91-every-move-again-celestia.md): what they do. Hold On Tight 33, Open the Door 38, Lighthouse 43 and As Loud as I Can (an ultimate) 48. What's seen of
// the first three: js/plus/cel-end-star.js, -door.js and -light.js, on the normal stage (PtK, js/plus/party-kit.js). The ultimate is a film, with its own numbers: js/plus/cel-end-organ.js.
{
  const learn = (id, lv, m) => { MOVES[id] = Object.assign({ who: 'healer', ranged: true, noCut: true, kind: 'song' }, m); (m.ult ? ARTS.healer.ults : ARTS.healer.skills).push(id); (LEARN.healer = LEARN.healer || {})[id] = { lv }; };
  const note = (at, o) => Object.assign({ at, input: 'press', answer: true, wind: -0.04, keys: [[-0.04, 'tollUp', 0.04], [0, 'toll', 0.03, 'in']] }, o);
  learn('holdOnTight', 33, {
    name: 'Hold On Tight', cost: 3, delay: 1.15, power: 0.78,
    hint: 'Swing from a star and kick one enemy three times, then land on it.',
    note: 'All 3 notes Clean add one more hit and 2 turns of Confusion. Bosses are immune.',
    // the rest is two swings of the star more, so that it comes back to her in time
    song: { start: 0.62, rest: 1.24, pats: [[0, 0.6, 1.2], [0, 0.66, 1.32]], notes: [[74, 79, 83], [79, 83, 86]] },
    lead: [[0.14, 'ready', 0.12]],
    blows: [note(3.06, { wt: 5, mag: 0.9 }), note(3.66, { wt: 5, mag: 1.0 }), note(4.26, { wt: 6, mag: 1.1 }), { at: 5.08, input: 'auto', wt: 14, mag: 2.9, body: true, cleanOnly: true, inflict: { id: 'confused', n: 2, primary: true }, keys: [[0, 'settle', 0.1]] }],
    tail: [[0.8, 'settle', 0.2], [1.0, 'idle', 0.24]], end: 1.0,
  });
  learn('openTheDoor', 38, {
    name: 'Open the Door', cost: 5, delay: 1.35, power: 0.8, all: true,
    hint: 'Knock on a door and let out a river of light. Hits all enemies twice and restores some HP to the party.',
    note: 'Resonance adds to the healing.',
    song: { start: 1.5, rest: 0.62, pats: [[0, 0.28, 0.56], [0, 0.5, 0.75], [0, 0.25, 0.75]], notes: [[50, 50, 50], [50, 50, 55], [55, 50, 50]] },
    lead: [[0.14, 'ready', 0.12]],
    blows: [note(2.87, { beat: true, wt: 0 }), note(3.12, { beat: true, wt: 0 }), note(3.62, { beat: true, wt: 0 }),
      { at: 4.5, input: 'auto', all: true, wt: 11, mag: 2.3, body: true, keys: [[0, 'settle', 0.1]] }, { at: 4.6, input: 'auto', wt: 0, healParty: 0.55, body: true, keys: [[0, 'settle', 0.1]] }, { at: 4.98, input: 'auto', all: true, wt: 10, mag: 1.8, body: true, keys: [[0, 'settle', 0.1]] }],
    tail: [[0.9, 'settle', 0.2], [1.1, 'idle', 0.24]], end: 1.1,
  });
  learn('lighthouse', 43, {
    name: 'Lighthouse', cost: 5, delay: 1.3, power: 0.8,
    hint: 'Raise a lighthouse, sweep one enemy with its light three times, then stop the light on them.',
    note: 'The light does the most damage once it stops.',
    // (the light goes round once between two notes, and once while she takes hold of the wheel)
    song: { start: 1.3, rest: 0.8, pats: [[0, 0.7, 1.4], [0, 0.8, 1.6]], notes: [[62, 62, 69], [64, 64, 71]] },
    lead: [[0.14, 'ready', 0.12]],
    blows: [note(3.5, { wt: 5, mag: 1.0 }), note(4.2, { wt: 5, mag: 1.1 }), note(4.9, { wt: 6, mag: 1.2 }), { at: 5.85, input: 'auto', wt: 20, mag: 5.2, body: true, keys: [[0, 'settle', 0.1]] }],
    tail: [[1.1, 'settle', 0.2], [1.4, 'idle', 0.24]], end: 1.4,
  });
}
// the shapes on her strip: a star on a thread, a door, a lighthouse
if (typeof PRESS_ART !== 'undefined' && typeof SONG_LOOK !== 'undefined') {
  Object.assign(PRESS_ART, { hangStar: '....s..../....s..../....y..../...yyy.../yyyywyyyy/.yywwwyo./..ywwwo../..yyyoo../.yyo.oyo./.o.....o.',
    door: '...nnn.../.nnNNNnn./.nNNNNNn./nNNNyNNNn/nNNNyNNNn/nNNNyNNNn/nNNNyNNNn/nNNNyNNNn/nNNNyNNNn/yyyyyyyyy',
    house: '...ooo.../y.yywyy.y/.yyywyyy./...SSS.../...ccc.../...rrr.../..cccc.../..rrrrr../..ccccc../.SSSSSSS.' });
  Object.assign(SONG_LOOK, { holdOnTight: ['hangStar', 'streak'], openTheDoor: ['door', 'glow'], lighthouse: ['house', 'ray'] });
}
