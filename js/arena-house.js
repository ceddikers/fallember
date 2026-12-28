'use strict';
// WHO LIVES IN THE ARENA, AND WHAT GOES UP ON HER HOUSE (docs/plan/86-arena.md section 8, 2026-12-27). Loads after js/arena-ui.js and js/cards.js.
// The armorer stands at her door and polishes what she's working on, the way the town's other keepers stand at theirs (js/keepers.js). Her portraits are the `armourer` row.
// Win a tournament and something off its last boss goes up on the front of the house, for everybody in town to see. Nothing in here touches a fight or a run.
const KEEPER_ARMORER = {
  id: 'armorer', place: 'arena', name: 'The armorer', x: 1050, face: 1, sh: 5.6, rim: '#ffcf98',
  pal: {
    1: '#2e0e0a', 2: '#64240f', 3: '#a0461e', 4: '#d8783a', 5: '#ffb46a',                                    // short copper hair
    a: '#8a4e38', s: '#c07a5a', S: '#eab088', k: '#ffd8b0', f: '#cc865f', e: '#1a0e0c', i: '#7a3418',          // skin, freckles, eyes
    q: '#1c1418', r: '#34262a', t: '#50403c', v: '#74605a',                                                    // a sleeveless shirt
    l: '#22100a', L: '#4a2a1a', h: '#74482e', H: '#a87048', B: '#120a06', y: '#d8a048', g: '#4a4452', G: '#c8c4d8',          // the apron, its belt, tools in the pocket
    u: '#141c16', w: '#28382a', W: '#465c3e', U: '#7a9466',                                                    // the green hide
    n: '#120e14', N: '#241c26', M: '#403444', o: '#0c0604', O: '#2a180e', Q: '#5e3c26',
  },
  head: {
    SE: ['................', '......4.34......', '...3.34443445...', '..3334443444544.', '.23333444334455.', '.2233334443S4445', '12223333SSSS344.', '1222233SkSSSS34.', '.12223iiSSSiiS..',
      '.1222aSeSSSeSS..', '..12saSeSSSeSS..', '..12aaSfSfSfSS..', '...1aasSSfSSSs..', '....aassSSSSs...', '.....aassSSs....', '......aaaas.....', '......aassa.....', '.....aasssa.....'],
    S: ['................', '.....4.344......', '...3344434453...', '..334443444543..', '..3344434445433.', '.23334SS4S443332', '.2233SSSSSSS332.', '.223SSkSSSSSS32.', '.12SiiSSSSiiS21.',
      '..aSSeSSSSeSSa..', '..aSSeSSSSeSSa..', '..asfSfSSfSfsa..', '...asSSSSSSsa...', '...aasSSSSsaa...', '....aassssaa....', '.....aaaaaa.....', '......assa......', '.....aassaa.....'],
    E: ['................', '......3.44......', '....3344344.....', '...3334434445...', '..233334443445..', '..2233334443SS..', '.1222333333SSSS.', '.1222233sSSSSSk.', '.122223asSSSiiS.',
      '..12223aasSSeSS.', '..1223assSSSeSSS', '...12aassSfSfSS.', '....1aassSSfSSs.', '.....aaassSSSs..', '......aaasssS...', '......aaaaa.....', '......aassa.....', '.....aasssa.....'],
  },
  torso: { SE: ['.....uWasSrq....', '..uwWUWsSSLvq...', '.uwWUWwLrrhLtq..', 'uwWUUWwhLLhLtvq.', 'uwWWUWwhhLLhLtq.', 'uwwWWwlLhHhhLtq.', '.uwuwulLhhHhLr..', '..u.qrlLLhhhLq..', '...BBBByyBBBB...',
    '...qllLLhLLhLl..', '...lLLhLgGLhLl..', '...lLLhLgGhLHl..', '..llLLhLLLhLLl..', '..lLLhLLLLhLHl..', '..lLLhLLLLhLLl..', '...llllllllll...'] },
  legs: 'stand', armW: [2.15, 1.9, 1.85, 1.5],
  ramps: {
    sleeve: ['#7a4030', '#b87a5a', '#e0a47c', '#ffd0a4'], fore: ['#7a4030', '#b87a5a', '#e0a47c', '#ffd0a4'], hand: ['#6a3a2c', '#b8765a', '#dea482', '#f0c4a0'],
    steel: ['#141622', '#3a3e54', '#7c82a4', '#e4e8ff'], gold: ['#5a3a12', '#a87428', '#e8b454', '#fff0b0'], cloth: ['#4a1812', '#8a2e20', '#c4523a', '#f0906a'], wrap: ['#6e6058', '#aa9c8c', '#dacebc', '#fff6e6'], hide: ['#141c16', '#28382a', '#465c3e', '#7a9466'],
  },
  // she rubs it, holds it up to look at it, turns it to the light, rubs some more, knocks on it twice, and looks round to see who's there
  loop: 14,
  keys: [[0, 'wipeA'], [0.35, 'wipeB'], [0.7, 'wipeA'], [1.05, 'wipeB'], [1.4, 'wipeA'], [1.75, 'wipeB'], [2.3, 'wipeB'], [2.8, 'lift'], [3.7, 'lift'], [4.0, 'turn', 'glint'], [4.6, 'turn'], [4.9, 'lift'], [5.3, 'lift'], [5.9, 'wipeA'], [6.25, 'wipeB'], [6.6, 'wipeA'],
    [6.95, 'wipeB'], [7.5, 'knockA'], [7.62, 'knockB', 'knock'], [7.8, 'knockA'], [7.92, 'knockB', 'knock'], [8.3, 'knockA'], [8.9, 'look'], [12.2, 'look'], [12.8, 'wipeA'], [13.15, 'wipeB'], [13.5, 'wipeA'], [14, 'wipeA']],
  poses: {
    wipeA:  { R: [[2.6, 6.0, 17.4], [7.4, 1.8, 21.8]], L: [[1.6, -6.0, 16.0], [6.0, -2.8, 14.8]], look: 'SE', dip: 1, prop: { pf: 8.0, ps: -0.6, pu: 19.0, pw: 1, rag: 1 } },
    wipeB:  { R: [[2.2, 6.4, 16.6], [7.8, 0.6, 17.0]], L: [[1.6, -6.0, 16.0], [6.0, -2.8, 14.8]], look: 'SE', dip: 1, prop: { pf: 8.0, ps: -0.6, pu: 19.0, pw: 1, rag: 1 } },
    lift:   { R: [[3.6, 4.6, 20.8], [9.2, 0.2, 24.2]], L: [[3.4, -4.8, 20.6], [9.6, -4.4, 24.4]], look: 'E', dip: 0, prop: { pf: 12.0, ps: -3.2, pu: 29.0, pw: 0.95, rag: 0 } },
    turn:   { R: [[3.6, 4.6, 21.0], [9.4, -0.6, 25.4]], L: [[3.4, -4.8, 20.6], [9.8, -4.2, 24.0]], look: 'E', dip: 0, prop: { pf: 12.0, ps: -3.2, pu: 29.4, pw: 0.45, rag: 0 } },
    knockA: { R: [[2.8, 5.8, 18.6], [6.0, 3.6, 23.6]], L: [[1.6, -6.0, 16.0], [6.0, -2.8, 14.8]], look: 'SE', dip: 0, prop: { pf: 8.0, ps: -0.6, pu: 19.0, pw: 1, rag: 0 } },
    knockB: { R: [[3.0, 5.2, 18.6], [7.8, 1.2, 20.6]], L: [[1.6, -6.0, 16.0], [6.0, -2.8, 14.8]], look: 'SE', dip: 1, prop: { pf: 8.0, ps: -0.6, pu: 19.0, pw: 1, rag: 0 } },
    look:   { R: [[-1.6, 7.4, 16.0], [2.0, 6.2, 13.8]], L: [[1.2, -6.8, 15.8], [4.8, -5.2, 13.8]], look: 'S', dip: 0, prop: { pf: 5.2, ps: -6.6, pu: 17.0, pw: 0.7, rag: 0 } },
  },
};
KEEPER_ARMORER.draw = {
  front(K, P, Q, at) {
    const R = K.R, h = Q(P.R[1]), e = Q(P.R[0]), sh = Q([0, K.sh, KEEP.hip + 5.6]), c = Q([P.prop.pf, P.prop.ps, P.prop.pu]), w = P.prop.pw;
    // the hide over her near shoulder, and the old bandage on that arm
    prPart(); prEll({ x: sh.x + 0.4, y: sh.y - 0.9 }, 3.7, 2.7, R.hide); prPoly([{ x: sh.x - 3.2, y: sh.y - 0.4 }, { x: sh.x + 2.8, y: sh.y - 0.6 }, { x: sh.x + 1.8, y: sh.y + 3.4 }, { x: sh.x + 0.2, y: sh.y + 2.4 }, { x: sh.x - 1.6, y: sh.y + 4.0 }], R.hide, 0.5);
    for (const u of [0.2, 0.46, 0.72]) { const x = e.x + (h.x - e.x) * u, y = e.y + (h.y - e.y) * u; prPart(); prCap({ x: x - 0.5, y: y - 0.3 }, { x: x + 0.5, y: y + 0.3 }, 1.75 - 0.4 * u, 1.75 - 0.4 * u, R.wrap); }
    // the plate: a breastplate with a gold edge, a ridge down the middle
    prPart(); prEll(c, 5.6 * w + 0.9, 7.3, R.gold); prPart(); prEll(c, 5.2 * w, 6.4, R.steel);
    prPart(); prCap({ x: c.x + 0.6 * w, y: c.y - 5 }, { x: c.x + 0.9 * w, y: c.y + 5 }, 0.55, 0.55, { ...R.steel, m: R.steel.l, l: R.steel.h });
    if (w > 0.6) for (const [a, b] of [[-0.62, -0.4], [0.72, -0.4], [-0.5, 0.62], [0.6, 0.62]]) prDot({ x: c.x + a * 5.2 * w, y: c.y + b * 6.4 }, R.gold.l);
    if (at.cue === 'glint' && at.since < 0.5) { const s = at.since < 0.12 || at.since > 0.38 ? 1 : 3; for (let i = -s; i <= s; i++) { prDot({ x: c.x + 1.6 + i, y: c.y - 5.6 }, R.steel.h); prDot({ x: c.x + 1.6, y: c.y - 5.6 + i }, R.steel.h); } }
    if (P.prop.rag > 0.5) { prPart(); prEll({ x: h.x + 0.9, y: h.y + 0.9 }, 2.5, 1.7, R.cloth); } prPart(); prEll(h, 1.55, 1.4, R.hand);
  },
  glow(K, P, Q, at) { const c = Q([P.prop.pf, P.prop.ps, P.prop.pu]); return at.cue === 'glint' && at.since < 0.5 ? [{ x: c.x + 1.6, y: c.y - 5.6, r: 9, a: 0.34 }] : []; },
};
KEEPERS.push(KEEPER_ARMORER);

// ---------------------------------------------------------------- what's on the house. x and y are street-lit.js's own (the door is at 1085, the eave at 162, the ridge at 138, the ground at 228)
const ArHouse = {
  // what she says about it the first time, when she hands you the prize (js/arena-ui.js)
  SAY: {
    stone: "That tusk is going up next to my door. What should I make you out of the rest?", fire: "I'm hanging the braid up outside. It's still warm! What should I make you?", sky: "I've always wanted a bell on the roof. What should I make you?",
    salt: "One of its lights is still on, look! That goes on my roof. What should I make you?", glass: "I'm putting this feather on the roof. You'll see it from the harbor! What should I make you?", iron: "It still breathes! I'm putting it up on the roof, facing the street. What should I make you?", light: "Look at the colors! I'm putting it in my front window. What should I make you?", last: "I needed a lamp over the door. What should I make you?",
  },
  pics: {}, ramp: q => ({ d: PK(q[0]), m: PK(q[1]), l: PK(q[2]), h: PK(q[3]), sep: PK(q[0]), rgb: hexRGB(q[1]) }),
  pic(id) { if (this.pics[id]) return this.pics[id]; const D = this.DRAW[id]; prBegin(...D.box); D.draw(this.ramp); return (this.pics[id] = sprKeep({}, true, null, '#ffd6a8')); },
  // the shape of a curve: n points along it, each with how thick it is there
  bend(P, n, r) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, f = k => u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]; o.push({ x: f(0), y: f(1), r: r(t) }); } return o; },
  DRAW: {
    // Stone: the end of one of the Old Mammoth's tusks, taller than the house. She's bolted it to the wall with an iron band
    stone: { x: 1149, y: 230, box: [-34, -126, 26, 8], draw(M) {
      const I = M(['#4a3222', '#a08058', '#dcc896', '#fff4d0']), K = M(['#2a1a12', '#5e4430', '#8a6a4a', '#b8946a']), S = M(['#121018', '#34323e', '#66647a', '#c4c0d4']), B = ArHouse.bend([[0, 0], [15, -36], [12, -88], [-24, -116]], 26, t => 7.4 * Math.pow(1 - t, 0.62) + 0.6);
      prPart(); for (let i = 0; i < B.length - 1; i++) prCap(B[i], B[i + 1], B[i].r, B[i + 1].r, I);
      for (const [a, b, d] of [[1, 8, -2.4], [5, 15, 1.6], [12, 20, -0.9]]) for (let i = a; i < b; i++) prLine({ x: B[i].x + d * B[i].r / 7, y: B[i].y }, { x: B[i + 1].x + d * B[i + 1].r / 7, y: B[i + 1].y }, K.l, true);
      prPart(); prPoly([{ x: -7.6, y: 2 }, { x: -6.4, y: -5 }, { x: -3.4, y: -2.6 }, { x: -0.6, y: -6 }, { x: 2.6, y: -3 }, { x: 6, y: -6.4 }, { x: 7.8, y: 2 }], K, 0.5);
      for (const i of [8, 16]) { const p = B[i], q = B[i + 1]; prPart(); prCap({ x: p.x - p.r - 1, y: p.y + 0.8 }, { x: q.x + q.r + 1, y: q.y + 1.4 }, 1.7, 1.7, S); prDot({ x: p.x - p.r + 1, y: p.y + 0.4 }, S.h); prDot({ x: q.x + q.r - 1, y: q.y + 1 }, S.h); }
    } },
    // Fire: the lion's braid, with its end still going
    fire: { x: 1032, y: 162, box: [-10, -6, 12, 54], draw(M) {
      const A = M(['#2a0e0a', '#6e2616', '#b84c24', '#f49248']), D = M(['#1e0a08', '#521a10', '#8e3418', '#d06c30']), G = M(['#5a3a12', '#a87428', '#e8b454', '#fff0b0']), C = M(['#0a0606', '#1c1212', '#3a2420', '#6a3a2a']);
      // one strand from the left and one from the right, each over the one before, down to where it's burnt
      prPart(); prCap({ x: 0, y: -3 }, { x: 0, y: 3 }, 2.6, 3.4, D); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, y = 6 + i * 2.9, w = 1.25 - i * 0.05, k = i > 9 ? C : i % 2 ? A : D; prPart(); prCap({ x: s * 2.9 * w, y: y - 1.6 }, { x: s * -0.7 * w, y: y + 2.6 }, 1.75 * w, 1.35 * w, k); }
      for (const y of [4, 33]) { prPart(); prCap({ x: -3.7, y }, { x: 3.7, y }, 1.35, 1.35, G); } prPart(); prPoly([{ x: -3.4, y: 40 }, { x: 3.2, y: 40 }, { x: 2.4, y: 46 }, { x: 0.8, y: 43.6 }, { x: -0.6, y: 48 }, { x: -2, y: 44 }], C, 0.5);
      for (const [x, y, c] of [[-1, 47, '#ffd27a'], [-1, 46, '#ff8a3a'], [2, 45, '#ff8a3a'], [0, 44, '#c43a18'], [2, 43, '#c43a18'], [-2, 43, '#c43a18'], [1, 41, '#8a2412']]) prDot({ x, y }, PK(c));
    } },
    // Sky: the bell from the tower on the spider's last hill, up on the ridge in a little frame
    sky: { x: 1047, y: 140, box: [-14, -32, 14, 4], draw(M) {
      const W = M(['#20120c', '#4a2e1e', '#74502f', '#a87c4c']), R = M(['#1a1624', '#3a3446', '#5c566e', '#8e88a4']);
      for (const s of [-1, 1]) { prPart(); prCap({ x: s * 9, y: 2 }, { x: s * 8, y: -22 }, 1.4, 1.2, W); } prPart(); prCap({ x: -9.6, y: -20.6 }, { x: 9.6, y: -20.6 }, 1.2, 1.2, W); prPart(); prPoly([{ x: -12.4, y: -21.6 }, { x: 0, y: -29.4 }, { x: 12.4, y: -21.6 }], R, 0.5);
    } },
    bell: { x: 1047, y: 121, box: [-9, -3, 9, 18], draw(M) {
      const G = M(['#2e1c0a', '#80561c', '#cc983e', '#ffe6a0']), K = M(['#1a1008', '#3a2610', '#6a481c', '#a8782e']); prPart(); prCap({ x: 0, y: -1 }, { x: 0, y: 2 }, 1, 1.2, K); prPart(); prEll({ x: 0, y: 13.4 }, 1.4, 1.5, K);
      prPart(); prPoly([{ x: -2.2, y: 1.6 }, { x: 2.2, y: 1.6 }, { x: 3.8, y: 5 }, { x: 4.4, y: 9 }, { x: 6.4, y: 12.4 }, { x: -6.4, y: 12.4 }, { x: -4.4, y: 9 }, { x: -3.8, y: 5 }], G, 0.9); for (let x = -5; x <= 5; x++) prDot({ x, y: 10.6 }, K.m);
    } },
    // Salt: a piece of the Last Ammonite's shell, with one of its lights still on
    salt: { x: 1113, y: 151, box: [-18, -16, 18, 16], draw(M) {
      const S = M(['#141c28', '#40566a', '#8eaab4', '#eafaf2']), T = M(['#141c28', '#355060', '#6e909c', '#c4e4de']); for (let i = 30; i >= 0; i--) { const a = 2.5 - i * 0.4, r = 10.4 * Math.exp(-(30 - i) * 0.0001) * Math.exp(-i * 0.072), q = r * 0.4; prPart(); prEll({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.95 }, q + 0.5, q, i % 2 ? S : T); }
      prPart(); prEll({ x: 0, y: 0 }, 1.3, 1.2, S); prPart(); prEll({ x: -8.6, y: 5.6 }, 2.7, 2.4, M(['#0c2a30', '#1e7a7a', '#7af0dc', '#f0fffa']));
    } },
    // Glass: one tail feather of the Black Peacock
    glass: { x: 1086, y: 140, box: [-22, -66, 26, 4], draw(M) {
      const Q = M(['#1a1622', '#4a4458', '#8e86a4', '#d8d0ec']), V = ['#14122a', '#262350', '#40408c', '#7484d8'].map(PK), N = 34, B = ArHouse.bend([[0, 0], [-7, -20], [-4, -40], [9, -52]], N, () => 0.7);
      prPart(); prNoRim(); for (let i = 7; i < N; i++) { const p = B[i], t = i / N, L = (3 + 7.4 * Math.sin(Math.PI * Math.pow(t, 1.4))) * (hash2(i, 1, 77) < 0.12 ? 0.5 : 1), n = B[Math.min(N, i + 1)], a = Math.atan2(n.y - B[i - 1].y, n.x - B[i - 1].x); for (const s of [-1, 1]) prLine(p, { x: p.x + Math.cos(a + s * 0.95) * L, y: p.y + Math.sin(a + s * 0.95) * L }, V[(i * 2 + (s > 0 ? 1 : 0)) % 3 + (s < 0 ? 1 : 0)]); }
      prPart(); for (let i = 0; i < N; i++) prCap(B[i], B[i + 1], 1.1 - 0.5 * i / N, 1.1 - 0.5 * i / N, Q); const e = B[N - 2];
      for (const [rx, ry, R] of [[7.2, 6.4, ['#5a3a12', '#a87428', '#e8b454', '#fff0b0']], [5.6, 4.8, ['#0c3a3c', '#1e8a80', '#54d8b8', '#e0fff0']], [3.4, 3, ['#1a0e3e', '#3a2080', '#7a4ad8', '#e0c0ff']]]) { prPart(); prEll(e, rx, ry, M(R)); }
    } },
    // Iron: the head of the last dragon's skin, on the end of the roof, looking down the street. There's still some breath in it: the light in its eye and between its teeth gets brighter for as long as it gets darker
    iron: { x: 1019, y: 152, box: [-34, -26, 20, 12], draw(M) {
      const K = M(['#080a16', '#1a2240', '#38487a', '#8098d0']), D = M(['#05060e', '#10152a', '#222c50', '#4a5c90']), B = M(['#3a3630', '#857c6a', '#c8bfa4', '#fff8e0']), G = M(['#0a2c78', '#1c8cf4', '#8cd4ff', '#ffffff']), S = M(['#121018', '#34323e', '#66647a', '#c4c0d4']);
      // the iron it stands on, and the skin hanging off the back of its neck
      prPart(); prCap({ x: 6, y: 10 }, { x: 5, y: -2 }, 1.8, 1.6, S); prPart(); prPoly([{ x: 4, y: -10 }, { x: 13, y: -7 }, { x: 18, y: 1 }, { x: 16, y: 10 }, { x: 12, y: 4 }, { x: 9, y: 11 }, { x: 5, y: 3 }], D, 0.6);
      // two long horns, back over its neck
      for (const [dy, k] of [[2, D], [0, K]]) { const H = ArHouse.bend([[2, -11 + dy], [8, -16 + dy], [13, -20 + dy], [18, -25 + dy * 2]], 9, t => 2.1 * (1 - t) + 0.5); prPart(); for (let i = 0; i < 9; i++) prCap(H[i], H[i + 1], H[i].r, H[i + 1].r, k === K ? B : S); }
      // the lower jaw, the light behind its teeth, and the head
      prPart(); prPoly([{ x: 4, y: -2 }, { x: -8, y: 2.6 }, { x: -20, y: 5 }, { x: -25, y: 3.6 }, { x: -18, y: 1.4 }, { x: -8, y: -1.4 }], D, 0.7); prPart(); prPoly([{ x: 0, y: -4 }, { x: -9, y: -1.6 }, { x: -21, y: 1.4 }, { x: -20, y: 3 }, { x: -9, y: 1 }, { x: 1, y: -1.4 }], G, 0.3);
      prPart(); prPoly([{ x: 6, y: -3 }, { x: 7, y: -9 }, { x: 2, y: -13 }, { x: -5, y: -12.4 }, { x: -11, y: -8.6 }, { x: -22, y: -6.6 }, { x: -29, y: -3.4 }, { x: -30, y: 0.4 }, { x: -26, y: 1.2 }, { x: -14, y: -1.6 }, { x: -4, y: -3.4 }], K, 0.9);
      for (const [x, y] of [[-24, 1], [-19, 0], [-14, -1], [-9, -2]]) { prPart(); prNoRim(); prPoly([{ x: x - 1.2, y: y - 0.6 }, { x: x + 1.2, y: y - 0.8 }, { x, y: y + 2.8 }], B, 0.5); } for (let i = 0; i < 9; i++) prDot({ x: -3 + (i % 3) * 3, y: -10 + Math.floor(i / 3) * 2.4 + (i % 2) * 0.6 }, i % 2 ? K.l : K.d);
      prLine({ x: -12, y: -7.4 }, { x: -4, y: -9.6 }, K.h, true); prDot({ x: -6, y: -8 }, G.h); prDot({ x: -5, y: -8 }, G.l); prDot({ x: -7, y: -7 }, G.m); prDot({ x: -28, y: -3 }, K.d);
    } },
    // Light: panes out of Lancet's window, put back together around the middle one, where the right-hand window was. The lamp in the room shines through them onto the street
    light: { x: 1126, y: 199, box: [-19, -19, 19, 19], draw(M) {
      const W = M(['#141018', '#383440', '#6c6878', '#b8b4c8']), LEAD = PK('#0c0a12'), C = [['#8c1430', '#e0324c', '#ff8c78', '#ffd8c4'], ['#143c98', '#2c78e8', '#78c0ff', '#dcf4ff'], ['#0c6444', '#20b070', '#80f0a8', '#e0ffe4'], ['#9c5a10', '#f0a028', '#ffd868', '#fff8d0'], ['#4a2494', '#8c50e0', '#c8a0ff', '#f0e4ff']].map(q => q.map(PK));
      prPart(); prEll({ x: 0, y: 0 }, 17.4, 17.4, W); const HA = [0, 1, 2, 4, 1, 0, 2, 4, 1, 3], HB = [3, 4, 0, 3, 1];
      for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) { const r = Math.hypot(x, y); if (r > 15.3) continue; const a = Math.atan2(y, x) / TAU + 1.05, ring = r < 3.1 ? 0 : r < 8.6 ? 1 : 2, n = [1, 5, 10][ring], u = (a * n + (ring === 1 ? 0.5 : 0)) % n, i = Math.floor(u), f = Math.abs(u - i - 0.5), edge = ring && (0.5 - f) * TAU * r / n < 0.62 || r > 14.6 || Math.abs(r - 3.1) < 0.55 || Math.abs(r - 8.6) < 0.55;
        // brightest in the middle, where the lamp is behind it; old glass, so no two spots are quite the same
        const v = 2.7 - r * 0.1 + 0.9 * (hash2(x, y, 61) - 0.5) - (f > 0.36 ? 0.5 : 0); prDot({ x, y }, edge ? LEAD : C[ring === 0 ? 3 : ring === 1 ? HB[i % 5] : HA[i % 10]][clamp(Math.floor(v), 0, 3)]); }
      for (const [x, y] of [[0, -17], [17, 0], [0, 17], [-17, 0]]) prDot({ x: x * 0.97, y: y * 0.97 }, W.h);
    } },
    // The Last: one of the four lamps, over the door. It's nearly shut, and it still lights the step
    last: { x: 1085, y: 176, box: [-14, -14, 14, 13], draw(M) {
      const I = M(['#08080e', '#1c1c26', '#3a3a4a', '#74748c']), L = M(['#9ab4e8', '#dce8ff', '#ffffff', '#ffffff']); prPart(); prCap({ x: 0, y: -13 }, { x: 0, y: -8 }, 1.3, 1.6, I);
      // an iron hood with the light coming out under it, in four strips like the legs were
      prPart(); prEll({ x: 0, y: 4.4 }, 7.6, 3.4, L); prPart(); prPoly([{ x: -3, y: -9 }, { x: 3, y: -9 }, { x: 7.4, y: -4.6 }, { x: 10.4, y: 1.4 }, { x: 10.4, y: 4 }, { x: -10.4, y: 4 }, { x: -10.4, y: 1.4 }, { x: -7.4, y: -4.6 }], I, 0.9);
      for (const x of [-8, -4, 0, 4, 8]) prDot({ x, y: 2 }, I.h); for (const x of [-4, 0, 4]) { prDot({ x, y: 5 }, I.m); prDot({ x, y: 6 }, I.m); }
    } },
  },
  has(id) { return !!(typeof Arena !== 'undefined' && Arena.here() && ArenaBook.get().won[id]); },
  up: () => -Math.round(streetG(1085)),          // the house stands on ground this much higher than street-lit.js's own numbers say
  draw(g, cam, t) {
    if (1085 - cam < -120 || 1085 - cam > AW + 120 || typeof Arena === 'undefined' || !Arena.here()) return; const T = Math.floor(t * 12) / 12, oy = this.up();
    for (const id of ['light', 'sky', 'glass', 'salt', 'iron', 'stone', 'fire', 'last']) { if (!this.has(id)) continue;
      for (const k of id === 'sky' ? ['sky', 'bell'] : [id]) { const D = this.DRAW[k], L = Street.litAt(D.x, cam), high = D.y < 160 ? 0.12 : 0, roll = k === 'bell' ? 0.13 * Math.sin(T * 1.9) * Math.max(0, Math.sin(T * 0.23)) : k === 'glass' ? 0.035 * Math.sin(T * 1.2) + 0.02 * Math.sin(T * 2.9) : k === 'fire' ? 0.025 * Math.sin(T * 1.05 + 1) : 0;
        sprDraw(g, this.pic(k), D.x - cam, D.y + oy, { shade: Math.min(0.6, L.shade * (k === 'last' ? 0.3 : k === 'light' ? 0.12 : 0.8) + high), rimL: Math.min(0.42, L.rimL), rimR: Math.min(0.42, L.rimR), roll, piv: 0.001 }); } }
  },
  glow(cam, blob) {
    if (typeof Arena === 'undefined' || !Arena.here()) return; const oy = this.up(), f = 0.85 + 0.15 * Math.sin(App.wall * 3.1) * Math.sin(App.wall * 1.7);
    if (this.has('fire')) blob(1031 - cam, 210 + oy, 11, [255, 120, 50], 0.4 * f); if (this.has('salt')) blob(1104.5 - cam, 156.5 + oy, 13, [110, 240, 220], 0.4 * f); if (this.has('iron')) { const b = 0.5 - 0.5 * Math.cos(App.wall * TAU / 7); blob(1013 - cam, 144 + oy, 5 + 4 * b, [90, 190, 255], 0.2 + 0.4 * b); blob(1005 - cam, 152 + oy, 8 + 7 * b, [60, 160, 255], 0.14 + 0.42 * b); } if (this.has('light')) { const k = 0.94 + 0.06 * Math.sin(App.wall * 2.3); blob(1126 - cam, 199 + oy, 24, [255, 214, 170], 0.3 * k); [[-20, 236, [255, 90, 110]], [-9, 240, [255, 200, 90]], [3, 237, [90, 160, 255]], [14, 241, [110, 240, 160]], [25, 237, [190, 130, 255]]].forEach(([x, y, c]) => blob(1122 + x - cam, y + oy, 13, c, 0.36 * k)); } if (this.has('last')) { blob(1085 - cam, 181 + oy, 15, [220, 232, 255], 0.6); blob(1085 - cam, 212 + oy, 44, [200, 216, 255], 0.26); }
  },
};
{
  const d0 = Keepers.draw, g0 = Keepers.glow; let heard = null;
  Keepers.draw = function (g, cam, t, behind) {
    if (behind) ArHouse.draw(g, cam, t); const r = d0.apply(this, arguments);
    if (behind && townOpen('arena') && Street.walking() && Math.abs(Walker.x - KEEPER_ARMORER.x) < 220) { const at = keeperAt(KEEPER_ARMORER, t), k = at.key + ':' + Math.floor(t / KEEPER_ARMORER.loop); if (at.cue === 'knock' && heard !== k) { heard = k; Sfx.play('arKnock'); } } return r;
  };
  Keepers.glow = function (g, cam, blob) { g0.apply(this, arguments); ArHouse.glow(cam, blob); };
}
Object.assign(SOUNDS, {
  // her knuckles on the plate
  arKnock(S, t) { S.thump(t, { f0: 320, f1: 190, dur: 0.07, gain: 0.1 }); S.noise(t, 0.05, { filter: 'bandpass', f0: 1900, f1: 1300, q: 3, gain: 0.05 }); },
});
