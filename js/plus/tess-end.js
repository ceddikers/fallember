'use strict';
// TESS'S FOUR LAST MOVES (2026-12-29, docs/plan/91-every-move-again-tess.md): what they do. Joyride 33, Timber 38, Long Shot 43 and Run Wild (an ultimate) 48. What's seen of the first three, and how
// she stands in them: js/plus/tess-end-ride.js, -timber.js and -long.js, on the normal stage (PtK, js/plus/party-kit.js). Run Wild is a film, with its own numbers: js/plus/tess-end-wild.js.
{
  const learn = (id, lv, m) => { MOVES[id] = Object.assign({ who: 'archer', ranged: true, noCut: true, kind: 'hold' }, m); (m.ult ? ARTS.archer.ults : ARTS.archer.skills).push(id); (LEARN.archer = LEARN.archer || {})[id] = { lv }; };
  const DRAW = [[-0.5, 'draw', 0.16], [-0.05, 'full', 0.4], [0, 'loose', 0.045, 'in'], [0.12, 'looseF', 0.1, 'out']];
  learn('joyride', 33, {
    name: 'Joyride', cost: 4, delay: 1.2, power: 0.78,
    hint: 'Shoot an arrow as big as a boat and ride it into one enemy.',
    note: 'The last shot does the most damage.',
    lead: [[0.14, 'nock', 0.12]],
    blows: [
      { at: 1.6, input: 'hold', beat: true, wt: 0, wind: -1.1, notch: 0.74, sfx: 'draw', keys: DRAW },
      { at: 2.5, input: 'auto', from: 0, wt: 8, str: 2.4, shaft: true, keys: [[0, 'looseF', 0.1]] },
      { at: 3.75, input: 'hold', wt: 7, str: 2.9, wind: -0.8, notch: 0.58, sfx: 'draw', keys: DRAW },
      { at: 5.3, input: 'hold', wt: 15, str: 5, wind: -0.9, notch: 0.68, sfx: 'draw', keys: DRAW },
    ],
    tail: [[1.3, 'home', 0.3]], end: 1.5,
  });
  learn('timber', 38, {
    name: 'Timber', cost: 5, delay: 1.35, power: 0.75, all: true,
    hint: 'Grow a giant tree under every enemy, then bring it down on them.',
    note: 'The falling tree does the most damage.',
    lead: [[0.14, 'nock', 0.12]],
    blows: [
      { at: 1.35, input: 'hold', beat: true, wt: 0, wind: -0.9, notch: 0.6, sfx: 'draw', keys: DRAW },
      { at: 2.05, input: 'auto', from: 0, all: true, wt: 6, str: 1.2, shaft: true, keys: [[0, 'looseF', 0.1]] },
      { at: 3.5, input: 'hold', all: true, wt: 7, str: 1.5, wind: -0.8, notch: 0.56, sfx: 'draw', keys: DRAW },
      { at: 5.0, input: 'hold', beat: true, wt: 0, wind: -0.9, notch: 0.7, sfx: 'draw', keys: DRAW },
      { at: 6.1, input: 'auto', from: 3, all: true, wt: 17, str: 4.4, shaft: true, keys: [[0, 'looseF', 0.1]] },
    ],
    tail: [[1.5, 'home', 0.3]], end: 1.7,
  });
  learn('longShot', 43, {
    name: 'Long Shot', cost: 5, delay: 1.35, power: 0.65,
    hint: 'Take one shot at one enemy from very far away.',
    note: 'One long press. The arrow takes a moment to get there.',
    lead: [[0.2, 'ready', 0.16]],
    blows: [
      { at: 4.3, input: 'hold', beat: true, wt: 0, wind: -2.6, notch: 0.9, sfx: 'draw', keys: DRAW },
      { at: 4.95, input: 'auto', from: 0, wt: 24, str: 14, shaft: true, keys: [[0, 'looseF', 0.1]] },
    ],
    tail: [[1.5, 'teLgL', 0.02], [1.8, 'home', 0.3]], end: 2.0,
  });
}
// the shapes on her bar: a big arrow with somebody on it, an acorn, and a glint a long way off
if (typeof PRESS_ART !== 'undefined' && typeof SHOT_LOOK !== 'undefined') {
  Object.assign(PRESS_ART, {
    boat: '......nn...../g.....cc...../ggg..nGGn..s../.nnnnnnnnnnsss/.NNNNNNNNNNSSS/GGG........S../G............',
    acorn: '....N..../...EE..../.EeEeEeE./EeEeEeEeE/EEEEEEEEE/.unnnnuU./.nnnnnuU./..nnnuU../...nuU.../....U....',
    glint: '......w....../......w....../......w....../.....www...../wwwwwwwwwwwww/.....www...../......w....../......w....../......w......',
  });
  Object.assign(SHOT_LOOK, { joyride: ['boat', 'earth', 'fly', 'stone'], timber: ['acorn', 'earth', 'down', 'leaf'], longShot: ['glint', 'light', 'stay', 'star'] });
}
