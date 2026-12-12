'use strict';
// The keepers (v0.12.0, docs/plan/done/04 section 8): the people who keep the town's places. The user: "draw
// them and i'll approve". They are drawn the way the hero is (the sprite library's rule: "Side
// characters too ... build them with the same rasteriser, ramps and outline as the hero"):
//  - a hand-drawn head (16 x 18) and torso (16 wide, the belt on row 8) in palette letters, for the
//    view they stand in (SE, the way the hero stands at ease) and the views they glance to (S, E);
//  - the hero's standing legs (Gravecaller's maps), or a robe or skirt drawn the same way;
//  - arms, hands and what they hold drawn in code round them, with the same pixel shapes (pix.js);
//  - kept as a sprite with a coloured outline and rim light, and lit by the street like him.
// Each is drawn facing SE and mirrored to face SW. They stand at their doors and are busy there: each has
// a small story that loops (the smith works the anvil, the scholar reads and looks up...). Their bodies
// move as one: hips, chest, shoulders and head change in the same frame, at ten pictures a second.
// They are only there while their place is open (townOpen in items.js). Nothing here touches a fight.

const KEEP = { hip: 15, chest: 8, SC: 0.70711, TILT: 0.62 };

// ---------------------------------------------------------------- the smith (the Forge)
// A big man of the forge: a bald head with his goggles pushed up on it (their lenses catch the fire), a
// full dark beard, a charcoal shirt with the sleeves rolled to the elbow, a heavy leather apron with iron
// rivets, and a long sledge he rests on his shoulder between heats. His one warm block is the apron;
// the glow is the forge's, caught in his goggles, and the iron on the anvil.
const KEEPER_SMITH = {
  id: 'smith', place: 'forge', name: 'The smith', x: 869, dAt: -37, face: -1, sh: 5.8, bar: [17, -16],
  pal: {
    1: '#16121a', 2: '#2a2228', 3: '#463a3e', 4: '#6e605e', 5: '#a49088',
    b: '#140e10', c: '#2c1e1e', d: '#4c3630', D: '#7a5c4e',
    a: '#6a3a2c', s: '#a8684a', S: '#d4946e', k: '#f0c09a', e: '#140a0e', i: '#a0563a',
    w: '#3a2216', m: '#4a4452', x: '#16121a', X: '#ff9a4a',
    p: '#0a080c', q: '#16121a', r: '#241e28', t: '#3a323e', v: '#5e5664',
    l: '#1e0e08', L: '#3c2012', h: '#5e341c', H: '#9a5e34',
    g: '#3a3442', G: '#d0c8d8', B: '#120a06', y: '#c89040',
    n: '#0e0c12', N: '#1c1822', M: '#34303e', o: '#0a0606', O: '#1e1412', Q: '#4a3832',
  },
  head: {
    SE: [
      '................',
      '................',
      '.......aass.....',
      '.....akkSSSs....',
      '....askkSSSSs...',
      '...assSSSSSSSs..',
      '...awwwwwmmmmmms',
      '...aswwwmxXmmxXm',
      '...asssssmmmsmm.',
      '...aasssSSSSSSs.',
      '...aaasbSeSSSeS.',
      '....aabbSiSSSiS.',
      '.....abbSSSSSSs.',
      '......bbcSSSSDs.',
      '......bccbDddDcb',
      '.......bcdcccdcb',
      '........bccdccb.',
      '.........bbcbb..',
    ],
    S: [
      '................',
      '................',
      '......aassa.....',
      '....aassSkSsa...',
      '...asssSSkSSsa..',
      '..assssSSSSSSsa.',
      '..awwmmmwwmmmwa.',
      '..asmxXmssmxXma.',
      '..asmmmmssmmmms.',
      '..aasSSSSSSSSsa.',
      '..absSeSSSSeSsba',
      '..abbSiSSSSiSbba',
      '...bbsSSSSSSsbb.',
      '...bcdDsSSsDdcb.',
      '...bcddDddDddcb.',
      '....bccddddccb..',
      '.....bccddccb...',
      '......bbbbbb....',
    ],
    E: [
      '................',
      '................',
      '........aass....',
      '......aassSkSs..',
      '.....asssSSkSSs.',
      '....assssSSSSSSs',
      '....awwwwwwwmmmm',
      '....aswwwwwwmxXm',
      '....asssssssmmm.',
      '....aasssSSSSSSs',
      '....aaassbSSSeSS',
      '.....aaabbSSSiSs',
      '......aabbSSSSSS',
      '.......bbbcSSDs.',
      '.......bcccbdDcb',
      '........bcdccdcb',
      '.........bccdcb.',
      '..........bbbb..',
    ],
  },
  torso: {
    SE: [
      '.....qrsSsrq....',
      '...qrtvsSSvtq...',
      '..qrtvtlsSltvq..',
      '.qrtvtrlLlLrtvq.',
      '.qrtvrlLLLLLlrq.',
      'qrtvrrlLhHhLLlq.',
      'qrtrrrlLhhHhLl..',
      '.qrrrrlGLhhLGl..',
      '..BBBBlBBByBBl..',
      '...qrlLhLLLhLl..',
      '...qrlLhLLLhLl..',
      '...qlLLhLLLhLLl.',
      '....lLLhLLLhLLl.',
      '....lLLhLLLhLLl.',
      '....lLLhLLLhLHl.',
      '.....lllllllll..',
    ],
  },
  legs: 'stand',
  // arms: [sd, sleeve to the elbow, then a bare forearm]
  ramps: {
    sleeve: ['#16121a', '#241e28', '#3a323e', '#5e5664'],
    fore: ['#7a4434', '#a86a50', '#d09474', '#e8b490'],
    hand: ['#6a3a2c', '#b8765a', '#dea482', '#f0c4a0'],
    haft: ['#2a1a12', '#4a3020', '#6e4a30', '#9a6c44'],
    iron: ['#121018', '#2a2834', '#5a5868', '#b8b4c8'],
    hot: ['#a8281a', '#ff7a2a', '#ffd27a', '#fff6dc'],
  },
};

// ---------------------------------------------------------------- the stories

// A loop of key poses: [seconds into the loop, pose]. Between keys the body eases along one smooth curve.
// A pose: R and L are the hands' elbow and hand points in the chest's frame [forward, right, up]; look
// is the head's view ('SE', 'S' or 'E'); dip lowers the whole upper body (a bend); prop is the held
// thing's own numbers.
const SMITH_POSES = {
  // the sledge on his near shoulder, the other hand on his hip
  rest:   { R: [[1.2, 6.6, 16.4], [3.4, 5.2, 20.4]], L: [[-1.4, -6.4, 15.8], [1.6, -5.2, 13.6]], look: 'SE', dip: 0, prop: { ang: 2.4, up: 0, behind: 0 } },
  // lifted high behind him, both hands on the haft
  lift:   { R: [[-0.6, 5.8, 22.4], [-1.8, 2.6, 26.4]], L: [[-0.4, -4.2, 22.0], [-1.6, 0.4, 25.6]], look: 'SE', dip: -1, prop: { ang: 2.1, up: 1, behind: 1 } },
  // the blow: down onto the anvil before him
  strike: { R: [[4.4, 4.6, 20.4], [7.4, 1.6, 22.4]], L: [[3.8, -3.2, 21.8], [6.4, 0.4, 23.2]], look: 'SE', dip: 1, prop: { ang: -0.14, up: 1, behind: 0 } },
  // a wipe of the brow with his forearm
  wipe:   { R: [[1.2, 6.6, 16.4], [3.4, 5.2, 20.4]], L: [[3.6, -3.4, 22.6], [2.6, 1.6, 27.6]], look: 'S', dip: 0, prop: { ang: 2.4, up: 0, behind: 0 } },
  look:   { R: [[1.2, 6.6, 16.4], [3.4, 5.2, 20.4]], L: [[-1.4, -6.4, 15.8], [1.6, -5.2, 13.6]], look: 'S', dip: 0, prop: { ang: 2.4, up: 0, behind: 0 } },
};
KEEPER_SMITH.loop = 9.6;
KEEPER_SMITH.keys = [[0, 'rest'], [2.2, 'rest'], [2.6, 'lift'], [2.8, 'lift'], [2.92, 'strike', 'hit'], [3.3, 'strike'], [3.6, 'lift'], [3.8, 'lift'], [3.92, 'strike', 'hit'], [4.3, 'strike'],
  [4.6, 'lift'], [4.8, 'lift'], [4.92, 'strike', 'hit'], [5.5, 'strike'], [6.0, 'rest'], [6.8, 'rest'], [7.1, 'wipe'], [7.8, 'wipe'], [8.1, 'look'], [9.2, 'look'], [9.6, 'rest']];
KEEPER_SMITH.poses = SMITH_POSES;

// ---------------------------------------------------------------- the gatekeeper (the Gate)
// A tall woman of the watch: a wide-brimmed iron kettle hat that throws her face into shadow, a long
// auburn braid down her back, a mail mantle over the town's colours (the Gate's teal, with one stripe
// of gold), a long charcoal cloak, and a halberd taller than she is, its butt planted by her boot.
const KEEPER_GATE = {
  id: 'gatekeeper', place: 'gate', name: 'The gatekeeper', x: 1458, face: -1, sh: 4.8,
  pal: {
    1: '#1e0a0a', 2: '#3e1410', 3: '#62261a', 4: '#8a3e26',
    m: '#16141c', M: '#3a3846', K: '#9a98ac', z: '#0e0c12', Z: '#5a5868',
    a: '#5a3428', s: '#9a6450', S: '#c88a6c', e: '#100a0e', i: '#6a8a7a',
    j: '#2a2832', J: '#6a6878',
    f: '#123a46', F: '#2a6478', y: '#d9b25c',
    p: '#0a080c', q: '#16121a', r: '#241e28', t: '#3a323e', v: '#5e5664', B: '#160c08',
    n: '#100e14', N: '#1e1a24', o: '#0a0808', O: '#201a1c', Q: '#4a4044',
  },
  head: {
    SE: [
      '................',
      '.......mmm......',
      '.....mmMMMm.....',
      '....mMKKMMMm....',
      '...mMKMMMMMMm...',
      '..zmMMMMMMMMmz..',
      'zZZZZZZZZZZZZZZz',
      '.zzzzzzzzzzzzzz.',
      '...321aaasaaa...',
      '...321aasSSSS...',
      '...32.aaseSSeS..',
      '...32.aasiSSiS..',
      '...32..aasSSSs..',
      '...43...asSSs...',
      '...32....aSa....',
      '...4jjjjjjjjj...',
      '...3jJjJjJjJjJ..',
      '....jjjjjjjjj...',
    ],
    S: [
      '................',
      '.......mm.......',
      '.....mmMMmm.....',
      '....mMKKMMMm....',
      '...mMKMMMMMMm...',
      '..zmMMMMMMMMmz..',
      'zZZZZZZZZZZZZZZz',
      '.zzzzzzzzzzzzzz.',
      '....1aaaaaaa1...',
      '...21asSSSSsa1..',
      '...2aSeSSSeSa...',
      '...2aSiSSSiSa...',
      '...3.asSSSSsa...',
      '...4..asSSsa....',
      '...3...aSSa.....',
      '...4jjjjjjjjj...',
      '....jJjJjJjJj...',
      '.....jjjjjjj....',
    ],
    E: [
      '................',
      '........mmm.....',
      '......mmMMMm....',
      '.....mMKKMMMm...',
      '....mMKMMMMMMm..',
      '...zmMMMMMMMMmz.',
      '.zZZZZZZZZZZZZZZ',
      '..zzzzzzzzzzzzzz',
      '...3221aaaasaa..',
      '...321aaasSSSS..',
      '...32.aaasSSeS..',
      '...32.aaasSSiSs.',
      '...32..aaasSSSs.',
      '...43...aasSSs..',
      '...32....aaSa...',
      '...4.jjjjjjjj...',
      '...3.jJjJjJjJj..',
      '......jjjjjjj...',
    ],
  },
  torso: {
    SE: [
      '.....jJjJjJ.....',
      '...jJjJjJjJjj...',
      '..jJjJjfFjJjJj..',
      '.jJjJjfFFfjJjJj.',
      '.jjJjfFyFFfjJj..',
      '..qrtfFyFFfrq...',
      '..qrtfFyFFfrq...',
      '..qrtfFyFFfrq...',
      '..BBBBByBBBBB...',
      '...qrfFyFFfq....',
      '...qrfFyFFfq....',
      '...qfFFyFFFfq...',
      '...qfFFyFFFfq...',
      '....fFFyFFFf....',
      '....fFFyFFFf....',
      '....ffffffff....',
    ],
  },
  legs: 'stand',
  ramps: {
    sleeve: ['#16141c', '#2a2832', '#4a4856', '#7a788a'],
    fore: ['#1a100c', '#3a241a', '#5a3a28', '#8a5e40'],
    hand: ['#1a100c', '#3a241a', '#5a3a28', '#8a5e40'],
    cloak: ['#0a0a0e', '#16161c', '#24242c', '#3a3a46'],
    haft: ['#1e140e', '#3a281c', '#5a4030', '#8a6648'],
    steel: ['#24242e', '#62627a', '#a4a4bc', '#f4f4ff'],
    flag: ['#0c2a34', '#1d4a5c', '#2a6478', '#d9b25c'],
  },
  loop: 11,
  keys: [[0, 'stand'], [3.2, 'stand'], [3.6, 'look'], [5.6, 'look'], [6.0, 'stand'], [7.6, 'stand'], [7.9, 'lift'], [8.1, 'lift'], [8.25, 'stand', 'tap'], [11, 'stand']],
  poses: {
    stand: { R: [[0.6, 6.6, 15.4], [1.2, 7.4, 17.6]], L: [[-1.2, -6.0, 15.6], [2.0, -4.0, 14.6]], look: 'SE', dip: 0, prop: { up: 0 } },
    look:  { R: [[0.6, 6.6, 15.4], [1.2, 7.4, 17.6]], L: [[-1.2, -6.0, 15.6], [2.0, -4.0, 14.6]], look: 'E', dip: 0, prop: { up: 0 } },
    lift:  { R: [[0.8, 6.6, 16.6], [1.2, 7.4, 20.0]], L: [[-1.2, -6.0, 15.6], [2.0, -4.0, 14.6]], look: 'SE', dip: 0, prop: { up: 2 } },
  },
};
KEEPER_GATE.draw = {
  // the cloak hangs behind her from the shoulders, wider at the hem
  back(K, P, Q) {
    prPart();
    prPoly([Q([0, 5.2, 21]), Q([-2.6, 7.4, 1.5]), Q([-3.6, 2, 0.5]), Q([-3.6, -4, 0.8]), Q([-2.6, -7.6, 2]), Q([0, -5.2, 21]), Q([-1.6, 0, 22])], K.R.cloak, 0.5);
  },
  // the halberd: the shaft by her near boot, up past her head; an axe blade, a spike and a hook at the top
  front(K, P, Q) {
    const R = K.R, h = P.R[1], up = P.prop.up, b = Q([h[0], h[1], up]), top = Q([h[0], h[1], 57 + up]);
    prPart(); prCap(b, top, 0.75, 0.75, R.haft);
    prPart();
    // (a crescent: narrow at the shaft, its cutting edge long and bright)
    prPoly([{ x: top.x + 0.6, y: top.y + 2.6 }, { x: top.x + 4, y: top.y + 0.6 }, { x: top.x + 6.4, y: top.y - 1.4 }, { x: top.x + 5.4, y: top.y + 4 }, { x: top.x + 6.4, y: top.y + 9.4 }, { x: top.x + 4, y: top.y + 7.4 }, { x: top.x + 0.6, y: top.y + 5.8 }], R.steel, 0);
    prLine({ x: top.x + 6, y: top.y - 0.8 }, { x: top.x + 5.2, y: top.y + 4 }, R.steel.h, true); prLine({ x: top.x + 5.2, y: top.y + 4 }, { x: top.x + 6, y: top.y + 8.8 }, R.steel.h, true);
    prLine({ x: top.x + 1.4, y: top.y + 3.2 }, { x: top.x + 1.4, y: top.y + 5.2 }, R.steel.d, true);
    prPart(); prPoly([{ x: top.x - 0.4, y: top.y + 1 }, { x: top.x + 0.5, y: top.y - 8 }, { x: top.x + 1.3, y: top.y + 1 }], R.steel, 0);
    prPart(); prPoly([{ x: top.x - 0.4, y: top.y + 3 }, { x: top.x - 4, y: top.y + 1.4 }, { x: top.x - 3, y: top.y + 3.2 }, { x: top.x - 0.4, y: top.y + 5 }], R.steel, 0);
    // the pennon of the Gate under the head
    prPart(); prPoly([{ x: top.x - 0.4, y: top.y + 9 }, { x: top.x - 7, y: top.y + 10.4 }, { x: top.x - 5.6, y: top.y + 12 }, { x: top.x - 7.6, y: top.y + 13.6 }, { x: top.x - 0.4, y: top.y + 13.4 }], R.flag, 0.3);
    prPart(); prEll(Q(h), 1.35, 1.25, R.hand);
  },
};

// ---------------------------------------------------------------- the sparring master (the Yard)
// An old fighter, lean as a rope: white hair in a topknot, a long drooping moustache, a scar through his
// near brow, a sleeveless dark jacket crossed over the chest, a wide ochre sash, wrapped wrists, wide
// trousers, and a long wooden practice sword he leans on with both hands.
const KEEPER_MASTER = {
  id: 'master', place: 'yard', name: 'The sparring master', x: 170, face: -1, sh: 4.4,
  pal: {
    1: '#5a5660', 2: '#8a8692', 3: '#bcb8c4', 4: '#e8e6ee', 5: '#ffffff', w: '#2a2230',
    a: '#5e3628', s: '#9a6248', S: '#c48a68', e: '#120a0e', i: '#7a6a52', x: '#3a1e1a',
    p: '#0a0c0c', q: '#141a1a', r: '#202828', t: '#34403e', v: '#56625e',
    f: '#6a4a1a', F: '#b07c2a', y: '#e0b050', B: '#3a2810',
    o: '#0c0a0a', O: '#221c1a', Q: '#463c38',
  },
  head: {
    SE: [
      '.......w........',
      '......343.......',
      '.....23443......',
      '......w2w.......',
      '.....223332.....',
      '....12334443....',
      '...123344544S...',
      '...12233344aSS..',
      '...1123aaSSSSs..',
      '...112axs34S34..',
      '....12assexSeS..',
      '....11aasiSSiS..',
      '.....1aasSSSSSs.',
      '......aas3443S..',
      '......aa34ss43..',
      '.......a3.ss.3..',
      '.........aSa.3..',
      '..........a..2..',
    ],
    S: [
      '.......w........',
      '......343.......',
      '.....23443......',
      '......w2w.......',
      '.....223332.....',
      '....12344443....',
      '...1234454443...',
      '...123aSSSa321..',
      '...12aSSSSSa21..',
      '...1a34SSS43a1..',
      '....asxeSSeSa...',
      '....asSiSSiSa...',
      '....aasSSSSsa...',
      '.....a344443a...',
      '....34aasSsa43..',
      '....3..aSSa..3..',
      '....3...aa...3..',
      '....2........2..',
    ],
    E: [
      '........w.......',
      '.......343......',
      '......23443.....',
      '.......w2w......',
      '......223332....',
      '.....12334443...',
      '....123344544S..',
      '....122333344aS.',
      '....11233aaSSSS.',
      '....1123axs34SS.',
      '.....12aassSSeS.',
      '.....11aaasSSiS.',
      '......1aaasSSSSs',
      '.......aaas3443.',
      '.......aaa34ss4.',
      '........a3..ss3.',
      '..........aSa.3.',
      '...........a..2.',
    ],
  },
  torso: {
    SE: [
      '.....qrSSrq.....',
      '....qrtSsStq....',
      '...qrtvqSsvrq...',
      '...qrtvrqStrq...',
      '..qrtvtrrqSrq...',
      '..qrtvrrrrqrq...',
      '...qrtrrrrrq....',
      '...fFFFFFFFFf...',
      '...fFyFFFFFFf...',
      '...ffFFFFFFFf...',
      '...qrtfFrrrq....',
      '...qrtfFfrrrq...',
      '..qrtrrfFrrrq...',
      '..qrtrrrfrrrq...',
      '..qrrrrrrrrrq...',
      '...qqqqqqqqq....',
    ],
  },
  legs: { SE: [
    '...qrtrrrrrrq...',
    '...qrtrrrrrrq...',
    '..qrtrrrrrrrrq..',
    '..qrtrrrtrrrrq..',
    '..qrtrrrtrrrrq..',
    '.qrtrrrrtrrrrrq.',
    '.qrtrrrrqtrrrrq.',
    '.qrtrrrrqtrrrrq.',
    '.qrtrrrq.qtrrrq.',
    'qrtrrrrq.qtrrrrq',
    'qrtrrrrq.qtrrrrq',
    'qqqqqqqq.qqqqqqq',
    '..oOOQo...oOOQo.',
    '..oOOOQo..oOOOQo',
    '..oooooo..oooooo',
  ] },
  ramps: {
    sleeve: ['#5e3628', '#8a5440', '#b47a5c', '#d49a78'],
    fore: ['#3a3236', '#7a6e70', '#b0a4a4', '#d8d0cc'],
    hand: ['#5e3628', '#9a6248', '#c48a68', '#e0a884'],
    wood: ['#4a2e1a', '#8a6034', '#c4925a', '#e8c088'],
  },
  armW: [1.6, 1.4, 1.5, 1.3],
  loop: 12,
  keys: [[0, 'lean'], [4.2, 'lean'], [4.8, 'shoulder'], [5.6, 'shoulder'], [6.0, 'stroke'], [7.6, 'stroke'], [8.0, 'shoulder'], [8.8, 'shoulder'], [9.5, 'lean'], [12, 'lean']],
  poses: {
    // both hands on the pommel, the point planted before him
    lean:     { R: [[2.6, 5.2, 15.6], [5.2, 1.4, 18.6]], L: [[2.4, -4.6, 16.4], [5.4, 0.2, 19.6]], look: 'SE', dip: 0, prop: { ang: -1.62, len: 19 } },
    // up on his shoulder
    shoulder: { R: [[1.4, 6.2, 15.6], [3.6, 5.0, 19.6]], L: [[-1.0, -5.8, 15.4], [1.6, -4.4, 13.4]], look: 'SE', dip: 0, prop: { ang: 2.3, len: 19 } },
    // and his free hand strokes his moustache
    stroke:   { R: [[1.4, 6.2, 15.6], [3.6, 5.0, 19.6]], L: [[3.4, -3.4, 18.4], [5.0, 0.8, 24.2]], look: 'S', dip: 0, prop: { ang: 2.3, len: 19 } },
  },
};
KEEPER_MASTER.draw = {
  front(K, P, Q) {
    const R = K.R, h = Q(P.R[1]), a = P.prop.ang, L = P.prop.len;
    const tip = { x: h.x + Math.cos(a) * L, y: h.y - Math.sin(a) * L }, butt = { x: h.x - Math.cos(a) * 2.6, y: h.y + Math.sin(a) * 2.6 };
    prPart(); prCap(butt, tip, 1, 0.8, R.wood);
    // a wrapped grip and a small round guard
    prPart(); prCap(butt, { x: h.x + Math.cos(a) * 3, y: h.y - Math.sin(a) * 3 }, 1.1, 1.1, R.fore);
    prPart(); prEll({ x: h.x + Math.cos(a) * 3.6, y: h.y - Math.sin(a) * 3.6 }, 1.6, 1.6, R.wood);
    prPart(); prEll(h, 1.3, 1.2, R.hand);
    if (Math.abs(P.L[1][1]) < 1.5 && P.L[1][2] < 21) { prPart(); prEll(Q(P.L[1]), 1.3, 1.2, R.hand); }
  },
};

// ---------------------------------------------------------------- the scholar (the Archive)
// A slight figure in a long ink-violet robe, the hood down in folds round the neck, grey hair to the
// shoulders, round spectacles that catch the light, and a heavy open book held up to read, a gold
// ribbon hanging from it. The pale pages are the bright thing about the scholar.
const KEEPER_SCHOLAR = {
  id: 'scholar', place: 'archive', name: 'The scholar', x: 322, face: -1, sh: 4.2,
  pal: {
    1: '#3a3440', 2: '#5e5866', 3: '#8a8492', 4: '#b8b2c0', 5: '#e0dce8',
    a: '#5a3a34', s: '#a07462', S: '#cc9c84', e: '#140c12', i: '#5a4a6a', x: '#4a3e52', X: '#d8d0e4',
    p: '#0c0812', q: '#170f20', r: '#231830', t: '#352448', v: '#56406e', h: '#2a1c3a', H: '#6a5288',
    y: '#d8a848', B: '#120c16',
  },
  head: {
    SE: [
      '................',
      '................',
      '.......2333.....',
      '.....12334432...',
      '....1233444543..',
      '...123344454443.',
      '...1233444554443',
      '..12233aSSSSS44.',
      '..1223aasSSSSS4.',
      '..122aaxXxSxXx..',
      '..122aaxexSxex..',
      '..1221aaxxSSxx..',
      '..1221.asSSSSs..',
      '..122..aasSSs...',
      '..12....aasa....',
      '..1.............',
      '................',
      '................',
    ],
    SEr: [
      '................',
      '................',
      '.......2333.....',
      '.....12334432...',
      '....1233444543..',
      '...123344454443.',
      '...1233444554443',
      '..12233aSSSSS44.',
      '..1223aasSSSSS4.',
      '..122aaxXxSxXx..',
      '..122aaxxxSxxx..',
      '..1221aaxexSxe..',
      '..1221.asSSSSs..',
      '..122..aasSSs...',
      '..12....aasa....',
      '..1.............',
      '................',
      '................',
    ],
    S: [
      '................',
      '................',
      '......23332.....',
      '....123444321...',
      '...12344554421..',
      '..1234455544421.',
      '..1234445444321.',
      '..122aSSSSSSa21.',
      '..12aasSSSSsa21.',
      '..12axXxSSxXxa1.',
      '..12axexSSxexa1.',
      '..12aaxxSSxxaa1.',
      '..12.asSSSSsa21.',
      '..12..asSSsa.21.',
      '..1....aSSa...1.',
      '................',
      '................',
      '................',
    ],
  },
  torso: {
    SE: [
      '....hHHvHHh.....',
      '..hHvHhHvHHh....',
      '.hHvhrrtrhvHh...',
      '.hvhqrtvtrqhHh..',
      '..qrtvtrrrtrq...',
      '..qrtvrrrtrrq...',
      '..qrtrrrrtrrq...',
      '..qrtrrrrtrq....',
      '..qrBByBBBBq....',
      '..qrtrryrtrq....',
      '..qrtrrytrrq....',
      '.qrtrrrrtrrrq...',
      '.qrtrrrrtrrrq...',
      '.qrtrrrrrtrrrq..',
      '.qrtrrrrrtrrrq..',
      '.qrtrrrrrtrrrq..',
    ],
  },
  legs: { SE: [
    '.qrtrrrrrtrrrq..',
    '.qrtrrrrrtrrrq..',
    '.qrtrrrrrtrrrrq.',
    '.qrtrrrrrrtrrrq.',
    'qrtrrrrrrrtrrrq.',
    'qrtrrrrrrrtrrrrq',
    'qrtrrrrrrrrtrrrq',
    'qrtrrrrrrrrtrrrq',
    'qrtrrrrrrrrtrrrq',
    'qrtrrrrrrrrtrrrq',
    'qrtrrrrrrrrrtrrq',
    'qrtrrrrrrrrrtrrq',
    'qrtrrqrrrrqrtrrq',
    'qqqqqqqqqqqqqqqq',
    '..pp......pp....',
  ] },
  ramps: {
    sleeve: ['#170f20', '#231830', '#352448', '#56406e'],
    fore: ['#170f20', '#231830', '#352448', '#56406e'],
    hand: ['#5a3a34', '#a07462', '#cc9c84', '#e4b89c'],
    cover: ['#2a0e10', '#5a1c1e', '#7e2e28', '#a84a36'],
    page: ['#8a7a64', '#c8b898', '#e8dcc0', '#fff6e4'],
    ribbon: ['#7a5418', '#b88a2a', '#d8a848', '#f4d27a'],
  },
  armW: [2.0, 2.4, 2.3, 1.6],
  loop: 13,
  keys: [[0, 'read'], [3.4, 'read'], [3.7, 'turnA'], [4.1, 'turnB'], [4.4, 'read'], [7.2, 'read'], [7.6, 'up'], [9.4, 'up'], [9.8, 'specs'], [10.4, 'specs'], [10.8, 'up'], [11.6, 'up'], [12.2, 'read'], [13, 'read']],
  poses: {
    read:  { R: [[1.6, 5.0, 14.6], [4.4, 2.4, 17.6]], L: [[1.4, -4.8, 14.8], [4.4, -1.8, 17.8]], look: 'SEr', dip: 0, prop: { turn: 0 } },
    turnA: { R: [[1.6, 5.0, 14.6], [4.4, 2.4, 17.6]], L: [[2.0, -4.2, 15.8], [4.6, 0.6, 19.8]], look: 'SEr', dip: 0, prop: { turn: 0.5 } },
    turnB: { R: [[1.6, 5.0, 14.6], [4.4, 2.4, 17.6]], L: [[1.4, -4.8, 14.8], [4.4, -1.8, 17.8]], look: 'SEr', dip: 0, prop: { turn: 1 } },
    up:    { R: [[1.6, 5.0, 14.2], [4.2, 2.4, 16.4]], L: [[1.4, -4.8, 14.4], [4.2, -1.8, 16.6]], look: 'S', dip: 0, prop: { turn: 0 } },
    specs: { R: [[1.6, 5.0, 14.2], [4.2, 2.4, 16.4]], L: [[3.0, -2.8, 20.4], [4.4, 0.6, 25.6]], look: 'S', dip: 0, prop: { turn: 0 } },
  },
};
KEEPER_SCHOLAR.draw = {
  // the open book between the hands: two pale pages in a shallow V, the cover's edge under them, a gold
  // ribbon hanging; turning a page lifts one over the spine
  front(K, P, Q) {
    const R = K.R, a = Q(P.R[1]), b = Q(P.L[1]), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 0.6 };
    const W = 5.2, H = 3.4;
    prPart(); prPoly([{ x: m.x - W - 0.6, y: m.y - 0.6 }, { x: m.x, y: m.y + 1.2 }, { x: m.x + W + 0.6, y: m.y - 0.6 }, { x: m.x + W + 0.6, y: m.y + H + 0.8 }, { x: m.x, y: m.y + H + 2.4 }, { x: m.x - W - 0.6, y: m.y + H + 0.8 }], R.cover, 0.3);
    prPart(); prPoly([{ x: m.x - W, y: m.y - 1 }, { x: m.x, y: m.y + 0.6 }, { x: m.x, y: m.y + H + 0.8 }, { x: m.x - W, y: m.y + H - 0.6 }], R.page, 0.2);
    prPart(); prPoly([{ x: m.x + 0.4, y: m.y + 0.6 }, { x: m.x + W, y: m.y - 1 }, { x: m.x + W, y: m.y + H - 0.6 }, { x: m.x + 0.4, y: m.y + H + 0.8 }], R.page, 0.2);
    for (const k of [0.9, 1.9, 2.8]) { prLine({ x: m.x - W + 1, y: m.y - 0.6 + k }, { x: m.x - 1, y: m.y + 0.6 + k }, R.page.d, true); prLine({ x: m.x + 1.4, y: m.y + 0.6 + k }, { x: m.x + W - 1, y: m.y - 0.6 + k }, R.page.d, true); }
    // a page in the air: its free edge swings from the right over to the left
    const tr = P.prop.turn;
    if (tr > 0.05 && tr < 0.95) { const ex = m.x + Math.cos(tr * Math.PI) * W, ey = m.y - Math.sin(tr * Math.PI) * 4; prPart(); prPoly([{ x: m.x, y: m.y + 0.4 }, { x: ex, y: ey - 1 }, { x: ex, y: ey + H - 1 }, { x: m.x, y: m.y + H + 0.6 }], R.page, 0.1); }
    prPart(); prLine({ x: m.x, y: m.y + H + 1.6 }, { x: m.x + 0.4, y: m.y + H + 5.6 }, R.ribbon.l); prDot({ x: m.x + 0.6, y: m.y + H + 6 }, R.ribbon.m);
    prPart(); prEll(a, 1.2, 1.1, R.hand); if (P.L[1][2] < 21) { prPart(); prEll(b, 1.2, 1.1, R.hand); }
  },
};

// ---------------------------------------------------------------- the charm-maker (the stall)
// A woman of the road: long black hair in a hundred thin braids strung with beads, a plum headscarf
// knotted with its ends hanging, a shawl edged with gold coins, bangles, a long dark-teal skirt with an
// embroidered hem. She holds a charm up to the light on its cord, turns it, and offers it to whoever
// passes; its stone is the bright thing about her.
const KEEPER_CHARM = {
  id: 'charm', place: 'stall', name: 'The charm-maker', x: 1273, face: -1, sh: 4.2,
  pal: {
    1: '#08060c', 2: '#16121e', 3: '#2a2434', 4: '#463e52', 5: '#6e6680',
    k: '#3a0e2a', K: '#6a1e4a', J: '#9a3a6a',
    a: '#5a3428', s: '#9a6a50', S: '#c48c6a', e: '#0c080c', i: '#7a5a2a',
    y: '#e0b050', Y: '#fff0b0', x: '#2a8a8a', X: '#c84a3a',
    p: '#1a0a16', q: '#2e1226', r: '#4a1e3a', t: '#6a2e52', v: '#8a4a6a', g: '#7a5a1a', G: '#e0b050',
    f: '#0a1a1c', F: '#12302e', h: '#1e4a44', H: '#3a7a68', B: '#1a0e0a',
  },
  head: {
    SE: [
      '................',
      '......kkKK......',
      '....kkKKJKKk....',
      '...kKKJJKKKKk...',
      '..kKKKKKKKKKKk..',
      '..kKkkkkkkkkKkK.',
      '.k2112asSSSSS.kJ',
      '.k21x2asSSSSSs.K',
      '..21213aseSSeS..',
      '..2x212asiSSiS..',
      '..21212asSSSSs..',
      '..2y2.21asSSs...',
      '..21x.21.aSs....',
      '..21..21.asa....',
      '..2y..2x.asa....',
      '..21..21.asa....',
      '...x..2y........',
      '..........k.....',
    ],
    S: [
      '................',
      '......kkKK......',
      '....kkKKJKKk....',
      '...kKKJJKKKKk...',
      '..kKKKKKKKKKKk..',
      '..kKkkkkkkkkKk..',
      '..k2aaSSSSaa2k..',
      '..21asSSSSsa12..',
      '..2xaSeSSeSax2..',
      '..21aSiSSiSa12..',
      '..2x.asSSsa.x2..',
      '..21..aSSa..12..',
      '..2y..asSa..y2..',
      '..21..asSa..12..',
      '..2x..asSa..x2..',
      '..21........12..',
      '...y........y...',
      '................',
    ],
  },
  torso: {
    SE: [
      '.....qrSsSrq....',
      '...qrtvSSSvtq...',
      '..qrtvtrsrtvtq..',
      '.qrtvtrrrrrtvtq.',
      '.GgGgGgrrrrtrq..',
      '..qrtvrrrrGgGg..',
      '...qrtrrrrrq....',
      '...pqrrrrrrq....',
      '...BBByBBBBB....',
      '...fFhFFFhFf....',
      '...fFhFFFhFFf...',
      '..fFhFFFFhFFf...',
      '..fFhFFFFhFFFf..',
      '..fFhFFFFFhFFf..',
      '.fFhFFFFFFhFFf..',
      '.fFhFFFFFFhFFFf.',
    ],
  },
  legs: { SE: [
    '.fFhFFFFFFhFFFf.',
    '.fFhFFFFFFhFFFf.',
    'fFhFFFFFFFhFFFf.',
    'fFhFFFFFFFFhFFf.',
    'fFhFFFFFFFFhFFFf',
    'fFhFFFFFFFFhFFFf',
    'fFhFFFFFFFFhFFFf',
    'fFhFFFFFFFFFhFFf',
    'fFhFFFFFFFFFhFFf',
    'fHyHHyHHyHHyHHyf',
    'fhHhhHhhHhhHhhHf',
    'ffffffffffffffff',
    '..ss......ss....',
    '..ss......sa....',
    '................',
  ] },
  ramps: {
    sleeve: ['#2e1226', '#4a1e3a', '#6a2e52', '#8a4a6a'],
    fore: ['#4a2a22', '#8a5a44', '#b07a5c', '#d09a78'],
    hand: ['#4a2a22', '#8a5a44', '#b07a5c', '#d09a78'],
    gold: ['#7a5a1a', '#b88a2a', '#e0b050', '#fff0b0'],
    cord: ['#2a1a10', '#4a3020', '#6a4a30', '#8a6a48'],
  },
  armW: [1.7, 1.5, 1.4, 1.2],
  loop: 10,
  keys: [[0, 'hold'], [1.6, 'hold'], [1.8, 'turn', 'glint'], [2.4, 'turn'], [2.7, 'hold'], [3.6, 'hold'], [4.0, 'low'], [5.0, 'low'], [5.4, 'offer'], [7.6, 'offer'], [8.0, 'low'], [9.2, 'low'], [10, 'hold']],
  poses: {
    hold:  { R: [[3.0, 5.6, 22.0], [7.0, 1.6, 27.4]], L: [[-1.0, -5.6, 15.4], [1.6, -4.2, 13.4]], look: 'SE', dip: 0, prop: { stone: 0, sway: 0 } },
    turn:  { R: [[3.0, 5.6, 22.4], [7.2, 1.4, 28.0]], L: [[-1.0, -5.6, 15.4], [1.6, -4.2, 13.4]], look: 'SE', dip: 0, prop: { stone: 0, sway: 1 } },
    low:   { R: [[1.6, 5.6, 15.4], [4.2, 4.4, 16.4]], L: [[-1.0, -5.6, 15.4], [1.6, -4.2, 13.4]], look: 'S', dip: 0, prop: { stone: 1, sway: 0 } },
    offer: { R: [[3.6, 5.0, 17.6], [7.6, 3.4, 19.6]], L: [[-1.0, -5.6, 15.4], [1.6, -4.2, 13.4]], look: 'S', dip: 0, prop: { stone: 1, sway: 0.5 } },
  },
};
KEEPER_CHARM.draw = {
  // bangles on her near wrist, the cord from her fingers and the stone at its end
  front(K, P, Q, at) {
    const R = K.R, h = Q(P.R[1]), e = Q(P.R[0]), sw = Math.sin(P.prop.sway * Math.PI) * 1.2;
    prPart(); prCap({ x: e.x + (h.x - e.x) * 0.72, y: e.y + (h.y - e.y) * 0.72 - 0.6 }, { x: e.x + (h.x - e.x) * 0.72, y: e.y + (h.y - e.y) * 0.72 + 0.6 }, 1.5, 1.5, R.gold);
    const st = { x: h.x + sw, y: h.y + 4.6 };
    prPart(); prLine({ x: h.x, y: h.y + 1 }, { x: st.x, y: st.y - 1.4 }, R.cord.l);
    const stone = P.prop.stone < 0.5 ? ['#1e6a6a', '#2a9a8a', '#8ae0d0', '#e8fff8'] : ['#7a1e1a', '#c84a3a', '#ff9a7a', '#fff0e0'];
    const SR = K.stoneR = K.stoneR || {}, key = stone[1];
    SR[key] = SR[key] || { d: PK(stone[0]), m: PK(stone[1]), l: PK(stone[2]), h: PK(stone[3]), sep: PK(stone[0]), rgb: hexRGB(stone[1]) };
    prPart(); prPoly([{ x: st.x, y: st.y - 1.8 }, { x: st.x + 1.6, y: st.y }, { x: st.x, y: st.y + 2.2 }, { x: st.x - 1.6, y: st.y }], SR[key], 0.6);
    if (at.cue === 'glint' && at.since < 0.3) { prDot({ x: st.x - 0.4, y: st.y - 0.6 }, SR[key].h); prDot({ x: st.x + 0.6, y: st.y - 2.6 }, SR[key].h); }
    prPart(); prEll(h, 1.15, 1.05, R.hand);
  },
  glow(K, P, Q, at) { return at.cue === 'glint' && at.since < 0.3 ? [{ x: Q(P.R[1]).x, y: Q(P.R[1]).y + 4.6, r: 6, a: 0.3 }] : []; },
};

const KEEPERS = [KEEPER_SMITH, KEEPER_GATE, KEEPER_MASTER, KEEPER_SCHOLAR, KEEPER_CHARM];

// ---------------------------------------------------------------- drawing

// the letters' colours, packed; and the ramps of the parts drawn in code
function keeperChars(K) {
  if (K.chars) return K.chars;
  const c = {};
  for (const k in K.pal) c[k] = PK(K.pal[k]);
  const dim = h => rgbHex(mixRGB(hexRGB(h), [22, 12, 24], 0.42));
  // the far leg sits in shadow (the hero's legs' letters)
  if (K.pal.n) { c[6] = PK(K.pal.n); c[7] = PK(dim(K.pal.M)); c[8] = PK(K.pal.o); c[9] = PK(dim(K.pal.Q)); }
  K.R = {};
  for (const k in K.ramps) { const [d, m, l, h] = K.ramps[k]; K.R[k] = { d: PK(d), m: PK(m), l: PK(l), h: PK(h), sep: PK(d), rgb: hexRGB(m) }; }
  return (K.chars = c);
}

// where the story is at time t: { A, B, k (0..1 between them), cue (a moment that just happened) }
function keeperAt(K, t) {
  const u = ((t % K.loop) + K.loop) % K.loop, ks = K.keys;
  let i = 0;
  while (i < ks.length - 1 && ks[i + 1][0] <= u) i++;
  const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)], span = Math.max(1e-3, b[0] - a[0]);
  return { A: K.poses[a[1]], B: K.poses[b[1]], k: clamp((u - a[0]) / span, 0, 1), key: i, cue: a[2] || null, since: u - a[0] };
}
const keepLerp = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);

// One frame of a keeper into K.st (kept until the frame changes). t: seconds.
function keeperFrame(K, t) {
  t = Math.floor(t * 12) / 12;            // (twelve pictures a second)
  const ch = keeperChars(K), R = K.R, at = keeperAt(K, t), e = at.k * at.k * (3 - 2 * at.k);
  const breath = Math.floor(t * 10) % 32 < 16 ? 0 : 1;
  const P = { R: [keepLerp(at.A.R[0], at.B.R[0], e), keepLerp(at.A.R[1], at.B.R[1], e)], L: [keepLerp(at.A.L[0], at.B.L[0], e), keepLerp(at.A.L[1], at.B.L[1], e)],
    look: e < 0.5 ? at.A.look : at.B.look, dip: Math.round(at.A.dip + (at.B.dip - at.A.dip) * e), prop: {} };
  for (const k in at.A.prop) P.prop[k] = at.A.prop[k] + (at.B.prop[k] - at.A.prop[k]) * e;
  // (whole pixels, all at once: the frame only changes when one of them does)
  const r = v => Math.round(v * 2) / 2, key = [P.look, P.dip, breath, ...P.R.flat().map(r), ...P.L.flat().map(r), ...Object.values(P.prop).map(v => Math.round(v * 20)), at.cue && at.since < 0.12 ? 1 : 0].join();
  const st = K.st = K.st || {};
  if (st.key === key) return st;
  st.key = key;
  const H = KEEP.hip, C = KEEP.SC, TILT = KEEP.TILT, lift = -P.dip - breath;
  // a point in the chest's frame (forward, right, up) on the screen, facing SE
  const Q = ([fw, sd, u]) => ({ x: C * fw - C * sd, y: (C * fw + C * sd) * TILT - u - lift });
  prBegin(-48, -72, 48, 24);
  const arm = (pts, sd, near) => {
    const s0 = [0, sd * K.sh, H + 5.6], [el, ha] = pts, A = Q(s0), E = Q(el), Hd = Q(ha), mid = { x: E.x + (Hd.x - E.x) * 0.3, y: E.y + (Hd.y - E.y) * 0.3 };
    const [w0, w1, w2, w3] = K.armW || [2, 1.7, 1.7, 1.45];
    prPart(); prCap(A, E, w0, w1, R.sleeve); prEll({ x: A.x, y: A.y - 0.4 }, w0 + 0.4, w0, R.sleeve);
    prPart(); prCap(E, Hd, w2, w3, R.fore);
    prPart(); prEll(Hd, 1.35, 1.25, R.hand);
    return { near };
  };
  const draw = K.draw || {};
  // (facing SE the left arm is the far one)
  const sides = [['L', -1], ['R', 1]];
  // far arm and what is behind the body, then the legs, the body and the head, then the near arm
  const raised = P.prop.behind > 0.5;
  if (draw.back) draw.back(K, P, Q, at);
  arm(P[sides[0][0]], sides[0][1], false);
  if (raised) { arm(P[sides[1][0]], sides[1][1], true); if (draw.front) draw.front(K, P, Q, at); }
  prPart();
  const legs = K.legs === 'stand' ? GC.HUNTER_LEGS.stand.SE : K.legs.SE;
  prArt(legs, ch, -legs[0].length / 2, -15);
  const T = K.torso.SE;
  T.forEach((row, j) => { prPart(); prArt([row], ch, -row.length / 2, -(H + KEEP.chest) + j - (j < 8 ? lift : j < 9 ? Math.min(0, -lift) : 0)); });
  prPart();
  const hv = K.head[P.look] || K.head.SE;
  prArt(hv, ch, -8 + (P.look === 'E' ? 1 : P.look === 'S' ? -1 : 0), -(H + 24) - lift);
  if (draw.mid) draw.mid(K, P, Q, at);
  if (!raised) { arm(P[sides[1][0]], sides[1][1], true); if (draw.front) draw.front(K, P, Q, at); }
  st.glow = draw.glow ? draw.glow(K, P, Q, at) : [];
  // facing SW: the whole picture mirrored about the feet
  if (K.face < 0) keeperMirror();
  return sprKeep(st, true, null, K.rim || '#ffd6a8');
}

// mirror what has been rasterised so far about x = 0
function keeperMirror() {
  const { SW, col, id, w, h, ox } = PR;
  for (let y = 0; y < h; y++) {
    const o = y * SW;
    for (let i = 0; i < w; i++) {
      const j = -1 - (i + ox) - ox;          // the column of -x - 1
      if (j <= i || j < 0 || j >= w) continue;
      const a = col[o + i], b = id[o + i];
      col[o + i] = col[o + j]; id[o + i] = id[o + j]; col[o + j] = a; id[o + j] = b;
    }
  }
}

// ---------------------------------------------------------------- the smith's sledge and the iron on the anvil

KEEPER_SMITH.draw = {
  // the sledge: a long haft from his hands, the head at its end. ang: its angle (radians, in the
  // screen's plane as he faces it: 0 points ahead of him, pi/2 straight up)
  front(K, P, Q) {
    const R = K.R, h = Q(P.R[1]), a = P.prop.ang, len = 17;
    const tip = { x: h.x + Math.cos(a) * len * 0.92, y: h.y - Math.sin(a) * len };
    const butt = { x: h.x - Math.cos(a) * 3.5, y: h.y + Math.sin(a) * 3.5 };
    prPart(); prCap(butt, tip, 0.9, 0.9, R.haft);
    // the head: a block across the haft's end
    const ux = Math.cos(a), uy = -Math.sin(a), px = -uy, py = ux, hc = { x: tip.x + ux * 1.2, y: tip.y + uy * 1.2 };
    prPart();
    prPoly([{ x: hc.x + px * 4.2 - ux * 2.2, y: hc.y + py * 4.2 - uy * 2.2 }, { x: hc.x + px * 4.2 + ux * 2.4, y: hc.y + py * 4.2 + uy * 2.4 },
      { x: hc.x - px * 3.6 + ux * 2.4, y: hc.y - py * 3.6 + uy * 2.4 }, { x: hc.x - px * 3.6 - ux * 2.2, y: hc.y - py * 3.6 - uy * 2.2 }], R.iron, 0.6);
    prDot({ x: hc.x + px * 3.6 - ux * 1.6, y: hc.y + py * 3.6 - uy * 1.6 }, R.iron.h);
    // the hands on the haft go over it
    prPart(); prEll(h, 1.35, 1.25, R.hand);
    if (P.prop.up > 0.5) { prPart(); prEll(Q(P.L[1]), 1.35, 1.25, R.hand); }
  },
  // the bar of iron he is working lies on the anvil, hot; it flares as the sledge lands
  glow(K, P, Q, at) {
    return at.cue === 'hit' && at.since < 0.12 ? [{ x: 16, y: -16, r: 14, a: 0.35 }] : [];
  },
};

// ---------------------------------------------------------------- on the street

const Keepers = {
  // the keepers standing in the street now, with where: { K, x, d }
  here() {
    const out = [];
    for (const K of KEEPERS) if (townOpen(K.place)) out.push({ K, x: K.x, d: K.dAt !== undefined ? K.dAt : streetF(K.x) + STREET_DEPTH.back + 4 });
    return out;
  },
  // he walks round them, as round the well
  block(W) {
    for (const { x, d } of this.here()) {
      const ex = (W.x - x) / 9, ed = (W.d - d) / 5, e = Math.hypot(ex, ed);
      if (e < 1) { if (e < 0.01) W.d = d + 5; else { W.x = x + ex / e * 9; W.d = d + ed / e * 5; } }
    }
  },
  draw(g, cam, t, behind) {
    for (const { K, x, d } of this.here()) {
      if ((d < Walker.d) !== behind) continue;
      keeperFrame(K, t);
      // the ring of the sledge on the anvil, heard when he is near and walking the street
      const at = keeperAt(K, t);
      if (at.cue === 'hit' && K.heard !== at.key + ':' + Math.floor(t / K.loop)) { K.heard = at.key + ':' + Math.floor(t / K.loop); if (Street.walking() && Math.abs(Walker.x - x) < 260) Sfx.play('anvil'); }
      const sx = Math.round(x) - cam, sy = Math.round(STREET.Y + d - streetG(x)), L = Street.litAt(x, cam);
      sprShadow(g, K.st, sx, sy, L.sx, L.sy, L.sh);
      sprDraw(g, K.st, sx, sy, { shade: L.shade, rimL: Math.min(0.42, L.rimL), rimR: Math.min(0.42, L.rimR) });
      if (K.bar) { const hot = at.cue === 'hit' && at.since < 0.12, bx = sx + K.face * K.bar[0], by = sy + K.bar[1]; g.fillStyle = hot ? '#fff6dc' : '#ff9a3a'; g.fillRect(bx - 3, by, 6, 1); g.fillStyle = hot ? '#ffd27a' : '#c8502a'; g.fillRect(bx - 3, by + 1, 6, 1); }
    }
  },
  // the soft light of what glows (the hot iron as the sledge lands)
  glow(g, cam, blob) {
    for (const { K, x, d } of this.here()) {
      if (!K.st || !K.st.glow) continue;
      for (const l of K.st.glow) blob(x - cam + (K.face < 0 ? -l.x : l.x), STREET.Y + d - streetG(x) + l.y, l.r, [255, 170, 90], l.a);
    }
  },
};
