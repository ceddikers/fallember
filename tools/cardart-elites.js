'use strict';
// THE GREAT FIGHTS, PAINTED (2026-12-21). One picture for each of the 34 specials won from fights. Each is drawn from the foe's own
// design (its sprite file and look notes in js/foes): its colours, its build, the one thing nobody else has, and it is doing what its fight is about.
// Loaded after cardart.js (it uses CardKit and CardKit2). The Dealer's own card is in cardart.js.
{
  const K = CardKit, T = CardKit2, { rgb, hash, poly, path, disc, join, cut } = K, both = T.both;
  // a shader: a ramp dark to light, lit from one side, a rim of its lightest colour and an edge of its darkest
  const sh = (ramp, o = {}) => T.sh(Object.assign({ ramp, base: 0.74, side: 'l', depth: 10, fall: 0.55, tex: 0.06, rim: [ramp[ramp.length - 1]], out: ramp[0] }, o));
  const F = (P, m, ramp, o) => K.fill(P, m, sh(ramp, o)), L = (P, pts, col, r0 = 0.6, r1) => T.flat(P, path(pts, r0, r1 == null ? r0 : r1), col);
  const D = (P, x, y, r, col) => T.flat(P, disc(x, y, r), col);
  const beads = (P, pts, col, every = 3) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < n; s += every) P.set(Math.round(a[0] + (b[0] - a[0]) * s / n), Math.round(a[1] + (b[1] - a[1]) * s / n), rgb(col)); } };
  const HOT = ['#fff8ec', '#ffe6ae', '#ffc062', '#ff7a2a', '#c8401c'];

  // ---------------------------------------------------------------- ROPED MAN (Stone 3, Block)
  // Design: a thin climber wound in his own rope, amber goggles, a red scarf, ice axes; one rope goes up out of sight. Doing: hanging on a frozen
  // face in the wind, one axe in the ice, the rope from above taut, and a second rope running out of the frame toward you: he is tied on.
  CARDART.xRoped = () => {
    const P = K.pic(), COAT = ['#08080c', '#1e2c38', '#344c5c', '#5c8090', '#8cb0c0'], SCARF = ['#3a0c08', '#8c2418', '#dc4c2c', '#ff8a5a'], ROPE = ['#3a240a', '#8c6028', '#cc9c4c', '#f0cc84'], SKIN = ['#3c2824', '#7a5e54', '#b49484', '#e0c4b0'], ICE = ['#0a1820', '#16303e', '#2a5468', '#84b8d8', '#c4e8f8'];
    T.scene(P, { sky: ['#05070c', '#0c1626', '#16263a', '#24405a', '#3c6480', '#6a98b4'], hy: 94, sun: [24, 18, 9], sunC: ['#eef8ff', '#a8c8dc'], glow: 0.34, reach: 60, pow: 1.2, span: 0.7, vig: 0.7 });
    T.specks(P, 50, ['#c4e8f8', '#84b8d8', '#3c6480'], 11, 0, 0, 80, 94);
    F(P, poly([[86, 0], [124, 0], [124, 94], [78, 94], [82, 74], [76, 54], [82, 32], [80, 12]]), ICE, { depth: 16, fall: 0.5, tex: 0.3, ts: [3, 2] });
    for (const c of [[[90, 10], [96, 24], [94, 40]], [[100, 50], [108, 64]], [[88, 70], [98, 84], [96, 94]]]) L(P, c, ICE[1], 0.5);
    // the rope from above, and the one to you
    const up = [[68, 0], [64, 18], [58, 40]], you = [[48, 56], [30, 64], [12, 70], [0, 72]];
    L(P, up, ROPE[1], 1.1); beads(P, up, ROPE[3], 3); L(P, you, ROPE[1], 1); beads(P, you, ROPE[3], 3);
    // pack, legs, body
    F(P, poly([[40, 38], [48, 36], [50, 56], [42, 58], [38, 48]]), ['#0c0806', '#2a1e14', '#4a3624', '#6e5434'], { depth: 6 });
    F(P, path([[56, 60], [68, 68], [79, 70]], 3.2, 2.4), COAT, { base: 0.5, side: 'u' }); D(P, 80, 70, 2.6, '#0c0c10');
    F(P, path([[52, 60], [58, 76], [74, 86]], 3.4, 2.6), COAT, { side: 'u' }); D(P, 75, 86, 2.8, '#0c0c10');
    F(P, poly([[44, 38], [60, 35], [63, 50], [58, 62], [47, 62], [43, 50]]), COAT, { side: 'r', depth: 8 });
    for (let i = 0; i < 5; i++) { L(P, [[44, 42 + i * 4], [62, 39 + i * 4]], ROPE[1], 0.9); L(P, [[45, 41.5 + i * 4], [61, 38.5 + i * 4]], ROPE[2], 0.45); }
    // the arm on the rope, the arm with the axe in the ice
    F(P, path([[56, 38], [60, 28], [62, 20]], 2.4, 2), COAT, { side: 'r' }); D(P, 62, 19, 2, SKIN[2]);
    F(P, path([[60, 44], [70, 44], [77, 38]], 2.4, 2), COAT, { side: 'u' }); D(P, 77, 38, 2, SKIN[2]);
    L(P, [[77, 44], [79, 28]], '#3a3a44', 0.8); T.flat(P, poly([[76, 28], [86, 30], [82, 32], [78, 31]]), '#9aa6b4');
    // head, cap, goggles that catch the light; the scarf thrown back by the wind
    F(P, path([[50, 37], [40, 33], [28, 37], [14, 31]], 3, 0.8), SCARF, { side: 'u', depth: 4 });
    F(P, disc(53, 30, 5.2), SKIN, { side: 'r', depth: 6 });
    F(P, poly([[47, 30], [48, 23], [54, 21], [59, 24], [59, 29]]), COAT, { side: 'u', depth: 4 });
    T.glow(P, 54, 30, 7, '#ffd870', 0.6); D(P, 51.5, 30.5, 1.7, '#e08020'); D(P, 56, 30.5, 1.7, '#e08020'); T.put(P, [[51, 30], [55, 30]], '#ffe8a8'); L(P, [[53, 30], [54.5, 30]], '#1a1a20', 0.4);
    return P.done();
  };

  // ---------------------------------------------------------------- SKIFF MAN (Leaf 3, Carry)
  // Design: a ferryman in a black punt that floats above the floor, a reed hat so wide his face is only shadow and two orange glints, a grey beard,
  // a pole far longer than he is, a lamp on the bow. Doing: poling through the dark with the boat riding high on nothing.
  CARDART.xSkiff = () => {
    const P = K.pic(), HAT = ['#1a1206', '#6c5428', '#a48844', '#dcc47c', '#f4e2a8'], COAT = ['#060c0e', '#20424a', '#3c6c74', '#6a9aa0'], PUNT = ['#050608', '#16181f', '#2c3038', '#606876'], BEARD = ['#3a4248', '#a8b4bc', '#e4ecf0'];
    T.scene(P, { sky: ['#020608', '#04101a', '#081e2e', '#0e3246', '#1a4e64', '#3a7a8c'], hy: 80, sun: [96, 20, 11], sunC: ['#e4f4e8', '#a8d0bc'], glow: 0.3, reach: 70, ground: ['#020406', '#061016', '#0c2028'], gbase: 0.8 });
    for (let i = 0; i < 26; i++) { const y = 80 + (i % 7) * 2, x = (hash(i, 4, 3) * 124) | 0; L(P, [[x, y], [x + 6 + (i % 4) * 3, y]], '#1a4e64', 0.4); }
    // its shadow on the floor far below, then the punt in the air
    T.flat(P, poly([[30, 86], [100, 86], [94, 90], [36, 90]]), '#02060a');
    T.glow(P, 28, 54, 18, '#ffc060', 0.8);
    // the pole, behind him then in front of the hull
    L(P, [[100, 2], [70, 60]], '#3e220e', 1.1); L(P, [[99.5, 2], [69.5, 60]], '#90602c', 0.4);
    // body, beard, hat
    F(P, poly([[70, 34], [86, 34], [90, 66], [66, 66]]), COAT, { side: 'r', depth: 8, tex: 0.1, ts: [1, 3] });
    F(P, path([[72, 42], [64, 46], [66, 52]], 2.4, 2), COAT, { side: 'u' }); F(P, path([[86, 42], [92, 36], [94, 30]], 2.4, 2), COAT, { side: 'u' });
    F(P, poly([[73, 33], [83, 33], [81, 44], [78, 48], [75, 44]]), BEARD, { side: 'r', depth: 4, tex: 0.2, ts: [1, 3] });
    F(P, poly([[78, 12], [102, 32], [54, 32]]), HAT, { side: 'u', depth: 10, tex: 0.25, ts: [3, 1] });
    for (let i = 0; i < 6; i++) L(P, [[78, 13], [57 + i * 8.6, 32]], HAT[1], 0.35);
    T.flat(P, poly([[66, 32], [90, 32], [86, 35], [70, 35]]), '#06080a');
    T.put(P, [[74, 33], [81, 33]], '#ffc060'); T.put(P, [[75, 33], [82, 33]], '#e07020');
    // the pole again, in front, down past the hull into the dark
    L(P, [[70, 60], [56, 88]], '#3e220e', 1.1); L(P, [[69.5, 60], [55.5, 88]], '#90602c', 0.4); D(P, 66, 52, 2, '#b49484'); D(P, 94, 30, 2, '#b49484');
    F(P, poly([[16, 62], [104, 64], [98, 74], [26, 74]]), PUNT, { side: 'u', depth: 8, fall: 0.6 });
    L(P, [[18, 62.5], [103, 64.5]], '#8a94a4', 0.45);
    // the lamp on the bow
    L(P, [[22, 62], [24, 50], [28, 50]], '#2c3038', 0.6); D(P, 28, 54, 3, '#e07020'); D(P, 28, 54, 1.8, '#ffc060'); P.set(28, 53, rgb('#fff2cc'));
    T.specks(P, 10, ['#ffc060', '#e07020'], 6, 10, 40, 46, 70);
    return P.done();
  };

  // ---------------------------------------------------------------- SLEEPER (Stone 3, +3 when they wake it)
  // Design: a brown hare the size of a cart, real hare build, long black-tipped ears laid flat along its back, big hind feet. Doing: asleep in the
  // moonlight, curled, and one ear has just come up: someone made a sound.
  CARDART.xSleeper = () => {
    const P = K.pic(), FUR = ['#1a1210', '#4c362a', '#6c503c', '#8e6e52', '#b09070', '#cfb698'], LITE = ['#6c503c', '#b09070', '#cfb698', '#ece0cc'], EAR = ['#1a1210', '#7c443a', '#a8685a', '#c88c78'];
    T.scene(P, { sky: ['#030308', '#08081a', '#10102a', '#1c1c40', '#30305e', '#50508a'], hy: 70, sun: [98, 18, 10], sunC: ['#f4eee4', '#c8c4d8'], glow: 0.32, reach: 60, ground: ['#04060a', '#0a1018', '#141c28', '#202c3c'], gbase: 0.7 });
    for (let x = 0; x < 124; x += 3) { const h = 2 + (hash(x, 1, 5) * 6 | 0); L(P, [[x, 72], [x + 1, 72 - h]], '#141c28', 0.4); }
    // hind foot, body, chest, head
    F(P, path([[90, 82], [104, 86], [116, 86]], 4, 3), FUR, { side: 'u', depth: 6 });
    F(P, join(disc(76, 62, 22), disc(54, 66, 18)), FUR, { side: 'u', base: 0.8, depth: 18, fall: 0.6, tex: 0.12, ts: [2, 1] });
    F(P, poly([[40, 76], [70, 82], [96, 80], [90, 86], [44, 86]]), LITE, { side: 'u', depth: 5 });
    F(P, join(disc(30, 66, 11), poly([[20, 70], [12, 76], [24, 78]])), FUR, { side: 'u', base: 0.82, depth: 10 });
    F(P, disc(16, 72, 4), LITE, { side: 'u', depth: 3 }); D(P, 12.5, 72, 1, '#3c2820');
    L(P, [[26, 63], [31, 64]], '#1a1210', 0.5); // the eye, shut
    // one ear flat along the back, one standing
    F(P, path([[36, 58], [56, 46], [80, 42]], 3.4, 2.2), EAR, { side: 'u', depth: 3 }); L(P, [[72, 43], [81, 42]], '#1a1210', 1.6);
    F(P, path([[32, 57], [36, 40], [44, 24]], 3.2, 2), EAR, { side: 'r', depth: 3 }); L(P, [[41, 30], [44.5, 23]], '#1a1210', 1.6); L(P, [[34, 52], [38, 38]], '#c88c78', 0.6);
    T.glow(P, 44, 22, 10, '#c8c4d8', 0.5);
    for (const [x, y, r] of [[52, 20, 3], [58, 14, 4.5]]) for (let a = -60; a <= 60; a += 6) P.set(Math.round(x + Math.cos(a * Math.PI / 180) * r), Math.round(y + Math.sin(a * Math.PI / 180) * r), rgb('#8c8cb0'));
    return P.done();
  };

  // ---------------------------------------------------------------- THE EMBER SMITH (Blade 2, Whet Edge)
  // Design: towering and dark, a leather hood and a scarf over the mouth, two fire-lit eyes, an iron stove on his back with a bent smoking chimney,
  // a long sledge whose head goes grey, then red, then white. Doing: the hammer up, the iron at white heat, the only light in the picture.
  CARDART.xGrinder = () => {
    const P = K.pic(), HOOD = ['#0c0a0a', '#302724', '#4a3d36', '#6a5a50'], APRON = ['#140c08', '#40291a', '#5e4028', '#8a6040'], IRON = ['#0a0a0e', '#363642', '#5e5e6c', '#8a8a98'];
    T.scene(P, { sky: ['#060404', '#120a08', '#24120c', '#3a1a0e', '#5a2a12', '#8a4418'], hy: 94, sun: [24, 20, 0], glow: 0.5, reach: 50, pow: 1.4, vig: 0.66 });
    // the chimney and its smoke, the stove
    for (let i = 0; i < 7; i++) T.glow(P, 98 + i * 2 + Math.sin(i) * 3, 14 - i * 3, 7 - i * 0.4, '#2a2220', 0.9);
    F(P, path([[92, 40], [96, 24], [104, 18], [106, 6]], 3, 2.6), IRON, { side: 'r' });
    F(P, poly([[76, 34], [108, 36], [110, 76], [80, 78]]), IRON, { side: 'r', depth: 10, tex: 0.12 });
    T.flat(P, poly([[90, 52], [102, 52], [102, 64], [90, 64]]), '#da481a'); T.flat(P, poly([[92, 54], [100, 54], [100, 62], [92, 62]]), '#ffd070'); T.glow(P, 96, 58, 16, '#f47a1c', 0.8);
    // body: shoulders, apron and bib
    F(P, poly([[22, 94], [30, 52], [48, 40], [76, 40], [92, 54], [100, 94]]), HOOD, { side: 'l', depth: 16, tex: 0.1 });
    F(P, poly([[42, 94], [46, 58], [76, 58], [80, 94]]), APRON, { side: 'l', depth: 10, tex: 0.14, ts: [1, 2] });
    F(P, poly([[50, 58], [72, 58], [70, 70], [52, 70]]), IRON, { side: 'u', depth: 5 });
    // hood, scarf, the two eyes
    F(P, join(disc(61, 30, 13), poly([[48, 40], [74, 40], [70, 48], [52, 48]])), HOOD, { side: 'l', depth: 10 });
    T.flat(P, poly([[52, 30], [70, 30], [68, 42], [54, 42]]), '#0a0606');
    F(P, poly([[51, 36], [71, 36], [72, 46], [50, 46]]), ['#1a0c08', '#5a2a1a', '#7e3c24', '#a05a34'], { side: 'u', depth: 4, tex: 0.2, ts: [2, 1] });
    T.glow(P, 57, 32, 4, '#ff7a2a', 0.9); T.glow(P, 65, 32, 4, '#ff7a2a', 0.9); T.put(P, [[56, 32], [57, 32], [64, 32], [65, 32]], '#ffd070');
    // the arms and the sledge, raised; its head at white heat
    F(P, path([[36, 54], [30, 40], [34, 30]], 5, 4), HOOD, { side: 'u' }); F(P, path([[84, 52], [64, 44], [42, 32]], 5, 4), HOOD, { side: 'u' });
    L(P, [[42, 32], [22, 18]], '#3e220e', 1.3); L(P, [[42, 31.5], [22, 17.5]], '#90602c', 0.45);
    T.glow(P, 18, 14, 26, '#ffae48', 0.95);
    F(P, poly([[8, 12], [20, 4], [28, 16], [16, 24]]), ['#ffae48', '#ffe6ae', '#fff8ec', '#ffffff'], { side: 'u', depth: 6, fall: 0.4, rim: null, out: '#ffae48' });
    D(P, 34, 30, 2.6, '#7a5e54'); D(P, 42, 32, 2.6, '#7a5e54');
    T.specks(P, 30, HOT, 21, 0, 0, 50, 40);
    return P.done();
  };

  // ---------------------------------------------------------------- SURVEYOR (Leaf 3)
  // Design: a slim, straight mapmaker in a navy coat with brass buttons, round gold glasses, short dark hair, a red-and-white banded staff taller
  // than she is, a plumb bob on a line. Doing: sighting along the staff at dusk; the chalk cross she has drawn is the brightest thing on the ground.
  CARDART.xSurveyor = () => {
    const P = K.pic(), COAT = ['#0a0c18', '#1a2140', '#30406c', '#5c74a8', '#8ca4d0'], SKIN = ['#5a4038', '#b08c7c', '#e4c8b4', '#f8e4d4'], HAIR = ['#120c10', '#2c2028', '#5c4450'];
    T.scene(P, { sky: ['#120d0e', '#2a180c', '#6a3a14', '#a8641c', '#e09a34', '#ffc062'], hy: 70, sun: [104, 64, 11], glow: 0.5, reach: 80, ground: ['#0a0604', '#1a1008', '#2a1c0e', '#4a3016'], gbase: 0.7, lane: ['#ffc062', '#a8641c', '#4a3016'] });
    // the chalk cross
    T.glow(P, 92, 84, 10, '#ffffff', 0.5); L(P, [[86, 80], [98, 88]], '#eceaf0', 0.9); L(P, [[98, 80], [86, 88]], '#eceaf0', 0.9);
    // her, straight as the staff
    F(P, poly([[38, 92], [40, 50], [44, 40], [56, 40], [60, 50], [62, 92]]), COAT, { side: 'r', depth: 9, tex: 0.04 });
    L(P, [[50, 42], [50, 92]], '#0a0c18', 0.5); for (let y = 46; y < 80; y += 7) P.set(51, y, rgb('#dca83c'));
    F(P, path([[56, 46], [64, 52], [70, 50]], 2.4, 2), COAT, { side: 'u' }); D(P, 70, 50, 2, SKIN[2]);
    F(P, path([[44, 46], [36, 56], [32, 60]], 2.4, 2), COAT, { side: 'u' }); D(P, 32, 61, 2, SKIN[2]);
    L(P, [[32, 62], [32, 76]], '#cc8c30', 0.35); F(P, poly([[30, 76], [34, 76], [32, 82]]), ['#3a2208', '#8c5418', '#cc8c30', '#ffe49c'], { side: 'r', depth: 2 });
    F(P, disc(50, 33, 6), SKIN, { side: 'r', depth: 6 });
    F(P, poly([[43, 33], [44, 26], [50, 24], [57, 27], [57, 31], [52, 29], [46, 30], [45, 36]]), HAIR, { side: 'u', depth: 4 });
    for (const x of [48.5, 53.5]) { for (let a = 0; a < 360; a += 30) P.set(Math.round(x + Math.cos(a * Math.PI / 180) * 1.8), Math.round(33.5 + Math.sin(a * Math.PI / 180) * 1.8), rgb('#dca83c')); P.set(Math.round(x), 33, rgb('#fff2cc')); }
    // the staff, banded, with the sun behind it
    for (let y = 4; y < 92; y++) { const b = Math.floor((y - 4) / 8) % 2; P.set(71, y, rgb(b ? '#e85038' : '#ffffff')); P.set(72, y, rgb(b ? '#a82420' : '#eceaf0')); }
    T.flat(P, poly([[70, 90], [74, 90], [73, 94], [71, 94]]), '#cc8c30');
    return P.done();
  };

  // ---------------------------------------------------------------- SWEEPER (Blade 3, Sweep)
  // Design: a tiny old woman bent double, red headscarf, teal shawl, grey apron, spectacles, a twig broom twice her height, a heap of embers behind
  // her. Doing: the heap is full; she has lit her broom and is swinging it over.
  CARDART.xSweeper = () => {
    const P = K.pic(), SH = ['#0c1a1e', '#24505a', '#3c8088', '#84c0c0'], SC = ['#3a0a10', '#94202c', '#d83c40', '#ff8a7a'], AP = ['#2a2626', '#847c7c', '#b4aca4', '#d8d0c8'], DR = ['#140c14', '#3c2838', '#604458'], TW = ['#2a1a08', '#6c4820', '#a87c3c', '#e0bc78'];
    T.scene(P, { sky: ['#0a0808', '#1c1414', '#3a2422', '#5e3a30', '#8a5a44', '#c08a68'], hy: 80, sun: [96, 74, 0], glow: 0.5, reach: 60, ground: ['#060404', '#140c0a', '#2a1a14'], gbase: 0.6 });
    // the heap, every ember in it alight
    F(P, poly([[64, 82], [80, 58], [96, 52], [112, 60], [124, 76], [124, 84]]), ['#1c0604', '#5a180c', '#9a3412', '#e0662a', '#ffc062'], { side: 'u', base: 0.9, depth: 18, fall: 0.8, tex: 0.5, ts: [2, 2], rim: ['#ffc062'] });
    T.glow(P, 96, 66, 30, '#ff7a2a', 0.7); T.specks(P, 30, HOT, 4, 64, 50, 124, 84);
    // her: legs, dress, apron, the shawl over a back bent double
    T.flat(P, path([[36, 84], [35, 90]], 1.2, 1.2), '#2a1a14'); T.flat(P, path([[42, 84], [43, 90]], 1.2, 1.2), '#2a1a14');
    F(P, poly([[30, 86], [32, 70], [46, 68], [50, 86]]), DR, { side: 'r', depth: 6 });
    F(P, poly([[38, 86], [40, 72], [50, 70], [52, 86]]), AP, { side: 'r', depth: 4 });
    F(P, poly([[28, 72], [30, 62], [42, 56], [52, 60], [54, 70]]), SH, { side: 'u', depth: 6, tex: 0.12 });
    F(P, disc(54, 64, 4.6), ['#4a2a1c', '#8c6044', '#c89870', '#ecc0a0'], { side: 'r', depth: 5 });
    F(P, poly([[50, 62], [53, 58], [59, 60], [59, 64], [55, 62]]), SC, { side: 'u', depth: 3 });
    T.put(P, [[56, 65], [58, 65]], '#dcdce4');
    // the broom over her head, the head of it on fire
    F(P, path([[50, 68], [46, 46], [52, 24], [66, 10]], 1.4, 1.1), TW, { side: 'u', depth: 2 });
    D(P, 50, 66, 2, '#c89870'); D(P, 47, 54, 2, '#c89870');
    T.glow(P, 76, 10, 22, '#ff7a2a', 0.95);
    for (let i = 0; i < 9; i++) L(P, [[66, 10], [78 + i * 1.6, 2 + i * 2.2]], i % 2 ? '#ffe8a8' : '#ffc062', 0.7, 0.4);
    T.specks(P, 16, HOT, 8, 60, 0, 110, 30);
    return P.done();
  };

  // ---------------------------------------------------------------- DRAKE (Leaf 5)
  // Design: a half-grown dragon, lean, long neck, long legs, small wings, a club tail, an iron muzzle and collar, near-black hide, a furnace that glows
  // through its ribs. Doing: the chain has just snapped. It is loose, low to the ground, the broken end still swinging from its collar.
  CARDART.xDrake = () => {
    const P = K.pic(), HIDE = ['#08080c', '#19181f', '#2a2832', '#3a3643', '#544e5e', '#7a7488'], IRON = ['#0c0c10', '#3a3a44', '#6a6a7c', '#9a9aac'], BONE = ['#4a3e2e', '#a8967a', '#dccdae'];
    T.scene(P, { sky: ['#080204', '#1c040a', '#3a0a12', '#681420', '#a02a30', '#e06a50'], hy: 78, sun: [30, 76, 0], glow: 0.4, reach: 80, ground: ['#040102', '#100406', '#20080a'], gbase: 0.6 });
    // far wing, tail, far legs
    F(P, poly([[66, 40], [80, 22], [96, 18], [90, 34]]), HIDE, { base: 0.45, depth: 6 });
    F(P, path([[96, 52], [108, 58], [116, 66]], 4, 2.4), HIDE, { side: 'u' }); F(P, disc(118, 67, 4.4), HIDE, { side: 'u', depth: 4 });
    F(P, path([[88, 60], [94, 72], [92, 82]], 3, 2.4), HIDE, { base: 0.45 }); F(P, path([[58, 60], [52, 72], [54, 82]], 3, 2.4), HIDE, { base: 0.45 });
    // body; the furnace in the ribs
    F(P, join(disc(76, 52, 13), disc(62, 52, 11)), HIDE, { side: 'u', depth: 12, tex: 0.08 });
    T.glow(P, 70, 54, 16, '#ff7420', 0.8);
    for (let i = 0; i < 4; i++) L(P, [[62 + i * 5, 46], [64 + i * 5, 60]], i % 2 ? '#e8601c' : '#ff9a38', 0.8);
    T.put(P, [[66, 52], [71, 53], [76, 52]], '#ffd070');
    // near legs
    F(P, path([[84, 58], [88, 72], [84, 84]], 3.2, 2.6), HIDE, { side: 'r' }); F(P, path([[56, 58], [46, 70], [42, 84]], 3.2, 2.6), HIDE, { side: 'r' });
    // neck, head, horns, muzzle, collar
    F(P, path([[56, 50], [44, 42], [34, 44]], 5, 4), HIDE, { side: 'u', depth: 5 });
    F(P, poly([[36, 38], [26, 40], [14, 46], [16, 52], [30, 52], [38, 48]]), HIDE, { side: 'u', depth: 6 });
    F(P, path([[34, 40], [40, 32], [46, 30]], 1.8, 0.6), BONE, { side: 'u', depth: 2 }); F(P, path([[30, 40], [32, 32], [36, 28]], 1.4, 0.5), BONE, { side: 'u', depth: 2 });
    for (const x of [18, 22, 26]) L(P, [[x, 44], [x, 52]], IRON[2], 0.6); L(P, [[15, 48], [30, 48]], IRON[1], 0.6);
    T.glow(P, 29, 43, 5, '#ffc24a', 0.9); T.put(P, [[29, 43], [30, 43]], '#ffc24a');
    F(P, path([[44, 38], [48, 48]], 2.4, 2.4), IRON, { side: 'r', depth: 2 });
    // the broken chain, swinging
    const ch = [[47, 48], [40, 60], [34, 68], [26, 72]];
    for (let i = 0; i < 4; i++) { const [x, y] = ch[i]; for (let a = 0; a < 360; a += 40) P.set(Math.round(x + Math.cos(a * Math.PI / 180) * 2.2), Math.round(y + Math.sin(a * Math.PI / 180) * 1.6), rgb(IRON[3])); }
    T.specks(P, 18, ['#ffd070', '#ff9a38', '#e8601c'], 9, 40, 20, 110, 78);
    return P.done();
  };

  // ---------------------------------------------------------------- BROOD TAMER (Cup 2)
  // Design: a dragon's skull worn as a hood, its teeth framing her face, a dark red mane falling from the back, scale and leather, a whip of tail
  // bones that burns. Doing: the crack: the whip coming over in a ring of fire, her face lit by it from above.
  CARDART.xTamer = () => {
    const P = K.pic(), SK = ['#2a2218', '#74644e', '#b0a084', '#e2d6bc', '#fff4dc'], HAIR = ['#120404', '#260c0c', '#471613', '#7a2c20'], SKIN = ['#3c2018', '#8c5a44', '#c08a68', '#e4b090'], SC = ['#100a0c', '#33282e', '#665058', '#8a7078'];
    T.scene(P, { sky: ['#040806', '#08120c', '#0e2014', '#16301e', '#22482c', '#3c7048'], hy: 94, sun: [62, 10, 0], glow: 0.3, reach: 60 });
    // the whip in a ring of fire overhead
    const ring = []; for (let a = 200; a <= 520; a += 8) ring.push([62 + Math.cos(a * Math.PI / 180) * 50, 34 + Math.sin(a * Math.PI / 180) * 26]);
    T.glow(P, 62, 10, 40, '#ff7a2a', 0.6); L(P, ring, '#e8540c', 1.6); L(P, ring, '#ffa030', 0.8); beads(P, ring, '#fff0b8', 5);
    // mane, shoulders
    F(P, poly([[44, 40], [36, 70], [30, 94], [94, 94], [88, 70], [80, 40]]), HAIR, { side: 'u', depth: 10, tex: 0.25, ts: [1, 3] });
    F(P, poly([[32, 94], [40, 68], [62, 62], [84, 68], [92, 94]]), SC, { side: 'u', depth: 8, tex: 0.3, ts: [3, 2] });
    for (let i = 0; i < 6; i++) L(P, [[44 + i * 7, 70], [42 + i * 7, 92]], '#5e4030', 0.5);
    // face, then the skull over it
    F(P, poly([[52, 42], [72, 42], [70, 58], [62, 64], [54, 58]]), SKIN, { side: 'u', depth: 8, base: 0.82 });
    T.put(P, [[56, 50], [57, 50], [66, 50], [67, 50]], '#1a0c08'); T.put(P, [[56, 50], [66, 50]], '#ffb060');
    F(P, poly([[38, 44], [42, 28], [52, 18], [72, 18], [82, 28], [86, 44], [76, 44], [70, 38], [54, 38], [48, 44]]), SK, { side: 'u', depth: 8, tex: 0.14 });
    D(P, 50, 30, 3, '#120a06'); D(P, 74, 30, 3, '#120a06'); T.glow(P, 50, 30, 4, '#ff7a2a', 0.5); T.glow(P, 74, 30, 4, '#ff7a2a', 0.5);
    for (let i = 0; i < 6; i++) T.flat(P, poly([[50 + i * 4, 38], [53 + i * 4, 38], [51.5 + i * 4, 43 - (i % 2)]]), SK[4]);
    F(P, path([[46, 22], [36, 10], [30, 6]], 2.2, 0.6), SK, { side: 'u', depth: 2 }); F(P, path([[78, 22], [88, 10], [94, 6]], 2.2, 0.6), SK, { side: 'u', depth: 2 });
    return P.done();
  };

  // ---------------------------------------------------------------- THUNDER KNIGHT (Blade 4)
  // Design: big and heavy, full plate gone to rust and scored with branching lightning marks, an iron spike up off the helm, a torn navy banner on a
  // broken pole, a sword as wide as a hand, white-blue light in the visor slit that runs into the seams. Doing: the flash has come; the bolt is in
  // his spike; the thunder is still on its way.
  CARDART.xKnight = () => {
    const P = K.pic(), PL = ['#08090e', '#181d28', '#3f4a5b', '#6a7786', '#9aa6b2'], RU = ['#2a1408', '#4d2613', '#74401f', '#a0622f'], BN = ['#0a0e1c', '#1b2340', '#2c385c', '#465680'], BL = ['#3a4248', '#7d8c98', '#c2ced2', '#f2f8f8'];
    T.scene(P, { sky: ['#05070c', '#0c1220', '#182236', '#2a3a54', '#46607c', '#7a98b0'], hy: 94, sun: [62, 0, 0], glow: 0.36, reach: 70, band: 0.04 });
    // the bolt, into the spike
    const bolt = [[70, 0], [62, 6], [68, 10], [60, 16]]; T.glow(P, 60, 14, 22, '#8cc8ff', 0.9); L(P, bolt, '#8cc8ff', 1.6); L(P, bolt, '#ffffff', 0.6);
    // the banner behind, torn
    L(P, [[92, 14], [84, 70]], '#553f2d', 0.9);
    F(P, poly([[92, 16], [118, 22], [112, 30], [120, 38], [106, 44], [110, 52], [88, 46]]), BN, { side: 'u', depth: 8, tex: 0.16 });
    // the body: pauldrons, breastplate, the rust
    F(P, poly([[26, 94], [30, 50], [42, 38], [80, 38], [92, 50], [96, 94]]), PL, { side: 'l', depth: 14, tex: 0.1 });
    for (let i = 0; i < 90; i++) { const x = 30 + (hash(i, 1, 4) * 64 | 0), y = 42 + (hash(i, 2, 4) * 50 | 0); if (hash(x, y, 2) < 0.6) P.set(x, y, rgb(RU[1 + (i % 3)])); }
    F(P, disc(34, 50, 10), PL, { side: 'u', depth: 8 }); F(P, disc(88, 50, 10), PL, { side: 'u', depth: 8 });
    // the burn marks, branching like fern
    for (const [sx, sy, dx] of [[44, 56, 1], [76, 62, -1], [60, 74, 1]]) { let x = sx, y = sy; for (let k = 0; k < 6; k++) { const nx = x + dx * (2 + (k % 2)), ny = y + 3; L(P, [[x, y], [nx, ny]], '#030305', 0.4); L(P, [[x + dx * 1, y + 1], [x + dx * 4, y - 1]], '#030305', 0.3); x = nx; y = ny; } }
    // the helm with its spike, the slit lit
    F(P, poly([[48, 40], [48, 22], [56, 16], [66, 16], [74, 22], [74, 40]]), PL, { side: 'l', depth: 8 });
    L(P, [[61, 16], [61, 8]], PL[3], 0.8);
    T.flat(P, poly([[51, 27], [71, 27], [71, 29], [51, 29]]), '#c8ecff'); T.glow(P, 61, 28, 12, '#8cc8ff', 0.8);
    for (const s of [[[52, 40], [44, 60]], [[70, 40], [80, 58]], [[61, 40], [61, 70]]]) L(P, s, '#5a8cbc', 0.35);
    // the sword, planted
    F(P, poly([[56, 64], [66, 64], [65, 94], [57, 94]]), BL, { side: 'r', depth: 4 }); T.flat(P, poly([[50, 60], [72, 60], [72, 64], [50, 64]]), PL[2]); L(P, [[61, 52], [61, 60]], '#553f2d', 1.3);
    return P.done();
  };

  // ---------------------------------------------------------------- TWO WHO STAYED (Stone 3)
  // Design: a couple made of fire, dancing, foreheads close, turning slowly: him gold in a coat, her pale blue in a skirt with long hair, feet of
  // flame, gold sparks where their hands meet. Doing: the last dance, in the dark, one hand held high between them.
  CARDART.xTwo = () => {
    const P = K.pic(), HE = ['#3a1404', '#8c3008', '#dc7418', '#ffd468', '#fffce4'], SHE = ['#101c40', '#2c4488', '#5c90dc', '#c8ecff', '#ffffff'];
    T.scene(P, { sky: ['#020206', '#06060e', '#0c0c1a', '#14142a', '#1e1e3c', '#2c2c56'], hy: 94, sun: [62, 30, 0], glow: 0.2, reach: 60 });
    T.glow(P, 44, 52, 34, '#dc7418', 0.6); T.glow(P, 80, 52, 34, '#5c90dc', 0.6);
    // the raised hands, and the sparks there
    F(P, path([[50, 38], [58, 22], [62, 16]], 2.2, 1.6), HE, { side: 'r', depth: 3 }); F(P, path([[74, 38], [66, 22], [62, 16]], 2, 1.4), SHE, { side: 'l', depth: 3 });
    T.glow(P, 62, 15, 12, '#ffd468', 0.95); T.specks(P, 22, ['#ffd468', '#fffce4', '#ffb83c'], 3, 48, 2, 78, 30);
    // him: coat, head bowed to her
    F(P, poly([[34, 86], [36, 54], [42, 38], [56, 36], [58, 54], [56, 86]]), HE, { side: 'r', depth: 9, tex: 0.12, ts: [1, 3] });
    F(P, disc(54, 30, 6), HE, { side: 'r', depth: 6, base: 0.9 });
    F(P, path([[52, 25], [44, 24], [38, 30]], 2.6, 1), HE, { side: 'u', depth: 3 });
    // her: long hair, the skirt flared by the turn
    F(P, path([[72, 26], [82, 32], [90, 48]], 3.4, 1), SHE, { side: 'u', depth: 3 });
    F(P, poly([[64, 54], [66, 40], [80, 38], [82, 54]]), SHE, { side: 'l', depth: 6 });
    F(P, poly([[60, 86], [64, 54], [82, 54], [98, 80], [92, 86]]), SHE, { side: 'l', depth: 10, tex: 0.12, ts: [1, 3] });
    F(P, disc(70, 31, 5.6), SHE, { side: 'l', depth: 6, base: 0.9 });
    // their other arms round each other
    F(P, path([[56, 50], [66, 52]], 2, 2), HE, { side: 'u', depth: 2 });
    // feet of flame
    for (const [x, c] of [[40, '#ffb83c'], [50, '#ffb83c'], [70, '#98c0f0'], [84, '#98c0f0']]) { T.glow(P, x, 88, 8, c, 0.9); L(P, [[x - 2, 92], [x, 84], [x + 2, 92]], c, 1, 0.4); }
    return P.done();
  };
  // ==== batch 2: the area bosses ====
  const ring = (P, cx, cy, rx, ry, col, step = 4, a0 = 0, a1 = 360) => { for (let a = a0; a <= a1; a += step) P.set(Math.round(cx + Math.cos(a * Math.PI / 180) * rx), Math.round(cy + Math.sin(a * Math.PI / 180) * ry), rgb(col)); };

  // ---------------------------------------------------------------- FROZEN BEARER (Stone 5, frozen)
  // Design: a knight in black plate twice a man's height, a great helm with a swept fin, ice crusted on the pauldrons, a tattered cape frozen stiff
  // with icicles off every edge, a dark two-handed sword longer than he is; two cold slits set wide in the visor. Doing: standing in the ice that
  // holds him, sword grounded, the only light the cold in his eyes.
  CARDART.xBearer = () => {
    const P = K.pic(), IR = ['#06080c', '#161e28', '#2c3a48', '#516678', '#8aa0b4', '#d0e0ec'], ICE = ['#16303e', '#2a5468', '#4c869c', '#86b8e0', '#dcf2ff'], TAB = ['#200a0c', '#561c1e', '#742a26', '#9a4038'], BLD = ['#08080c', '#15151c', '#33333f', '#6a6a7e'];
    T.scene(P, { sky: ['#050a10', '#0c1a26', '#18303e', '#2c4e60', '#4c7e90', '#8cc0cc'], hy: 74, sun: [62, 20, 0], glow: 0.36, reach: 60, ground: ['#0a1820', '#16303e', '#2a5468', '#4c869c'], gbase: 0.75 });
    // the cape behind him, frozen in points
    F(P, poly([[28, 80], [34, 36], [90, 36], [96, 80], [90, 74], [84, 84], [76, 76], [68, 86], [58, 76], [50, 86], [42, 76], [36, 84]]), ['#04060a', '#0e1620', '#1c2a38', '#33485c'], { side: 'u', depth: 12, tex: 0.1 });
    for (const x of [36, 50, 68, 84]) F(P, poly([[x - 2, 80], [x + 2, 80], [x, 90]]), ICE, { side: 'l', depth: 2 });
    // body, tabard
    F(P, poly([[40, 94], [42, 50], [48, 38], [76, 38], [82, 50], [84, 94]]), IR, { side: 'l', depth: 12, tex: 0.06 });
    F(P, poly([[52, 54], [72, 54], [70, 94], [54, 94]]), TAB, { side: 'l', depth: 6, tex: 0.16, ts: [1, 3] });
    // pauldrons, crusted
    for (const [x, s] of [[40, 1], [84, -1]]) { F(P, poly([[x - 10 * s, 50], [x - 8 * s, 38], [x + 6 * s, 34], [x + 12 * s, 42], [x + 8 * s, 52]]), IR, { side: 'u', depth: 6 }); F(P, poly([[x - 9 * s, 40], [x + 6 * s, 34], [x + 11 * s, 40], [x + 2 * s, 42]]), ICE, { side: 'u', depth: 3, tex: 0.3 }); for (let i = 0; i < 4; i++) L(P, [[x - 8 * s + i * 5 * s, 50], [x - 8 * s + i * 5 * s, 54 + (i % 2) * 2]], '#86b8e0', 0.5); }
    // great helm and fin; the two slits
    F(P, poly([[52, 40], [52, 18], [58, 12], [70, 12], [74, 18], [74, 40]]), IR, { side: 'l', depth: 8 });
    F(P, poly([[60, 12], [64, 2], [86, 6], [72, 14]]), IR, { side: 'u', depth: 4 });
    T.flat(P, poly([[54, 24], [60, 24], [60, 26], [54, 26]]), '#cdeeff'); T.flat(P, poly([[66, 24], [72, 24], [72, 26], [66, 26]]), '#cdeeff');
    T.glow(P, 57, 25, 9, '#5ab4ff', 0.8); T.glow(P, 69, 25, 9, '#5ab4ff', 0.8);
    // the sword, grounded in front, frost in the blade
    F(P, poly([[60, 52], [66, 52], [66, 90], [63, 94], [60, 90]]), BLD, { side: 'r', depth: 3 }); L(P, [[63, 56], [63, 88]], '#86b8e0', 0.4);
    T.flat(P, poly([[50, 48], [76, 48], [76, 52], [50, 52]]), IR[3]); L(P, [[63, 38], [63, 48]], IR[2], 1.4);
    // the ice rising round his legs
    F(P, poly([[24, 94], [30, 76], [40, 70], [52, 78], [64, 72], [78, 78], [90, 70], [100, 80], [104, 94]]), ICE, { side: 'u', depth: 10, fall: 0.5, tex: 0.2, base: 0.82 });
    T.specks(P, 40, ['#dcf2ff', '#86b8e0'], 13);
    return P.done();
  };

  // ---------------------------------------------------------------- BLACK SUN (Blade 4)
  // Design: a great serpent reared over everything, near-black, blades of horn down its back, two clawed arms, fire only where it is cracked; behind
  // its head a ring of fire whose rays are the swords of the dead. Doing: The Sun Comes Down: the ring at full blaze behind the black head.
  CARDART.xSun = () => {
    const P = K.pic(), ST = ['#08080c', '#15161d', '#2c2f3a', '#50566a', '#8a92a6', '#cdd4e0'], FI = ['#5a1404', '#b8340a', '#ee6a14', '#ffa63a', '#ffdc7c'];
    T.scene(P, { sky: ['#080204', '#1c040a', '#3a0a12', '#681420', '#a02a30', '#e06a50'], hy: 94, sun: [62, 34, 0], glow: 0.55, reach: 70 });
    // the ring of fire, and the swords that are its rays
    T.glow(P, 62, 34, 44, '#ee6a14', 0.9);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 - Math.PI / 2, x0 = 62 + Math.cos(a) * 24, y0 = 34 + Math.sin(a) * 24, x1 = 62 + Math.cos(a) * 44, y1 = 34 + Math.sin(a) * 44;
      F(P, path([[x0, y0], [x1, y1]], 1.8, 0.6), ['#2c2f3a', '#8a92a6', '#cdd4e0', '#ffffff'], { side: 'u', depth: 2, rim: null, out: '#15161d' }); T.flat(P, path([[x0 - Math.sin(a) * 4, y0 + Math.cos(a) * 4], [x0 + Math.sin(a) * 4, y0 - Math.cos(a) * 4]], 0.8, 0.8), '#a88a68'); }
    for (const [r, c] of [[26, FI[1]], [25, FI[2]], [24, FI[3]], [23, FI[4]], [22, FI[3]]]) ring(P, 62, 34, r, r, c, 2);
    // the coils, down out of the frame
    F(P, path([[62, 94], [70, 80], [60, 66], [62, 52]], 11, 8), ST, { side: 'l', depth: 10, tex: 0.08 });
    for (let i = 0; i < 5; i++) L(P, [[54 + (i % 2) * 14, 92 - i * 8], [60 + (i % 2) * 4, 88 - i * 8]], FI[2], 0.5);
    for (let i = 0; i < 4; i++) F(P, poly([[70 + i, 86 - i * 9], [78 + i, 80 - i * 9], [72 + i, 82 - i * 9]]), ST, { side: 'u', depth: 2 });
    // two clawed arms
    for (const s of [-1, 1]) { F(P, path([[62 + s * 6, 60], [62 + s * 18, 66], [62 + s * 24, 58]], 2.6, 1.8), ST, { side: 'u' }); for (let k = 0; k < 3; k++) L(P, [[62 + s * 24, 58], [62 + s * (26 + k), 52 + k * 2]], '#a88a68', 0.5); }
    // the head: a black wedge, the mouth a crack of fire
    F(P, poly([[62, 52], [50, 40], [52, 26], [62, 20], [72, 26], [74, 40]]), ST, { side: 'u', depth: 10, fall: 0.6 });
    F(P, poly([[52, 28], [44, 16], [54, 24]]), ST, { side: 'u', depth: 2 }); F(P, poly([[72, 28], [80, 16], [70, 24]]), ST, { side: 'u', depth: 2 });
    L(P, [[54, 40], [62, 46], [70, 40]], FI[3], 0.8); T.glow(P, 62, 43, 8, FI[2], 0.7);
    T.put(P, [[56, 32], [57, 32], [67, 32], [68, 32]], FI[4]);
    T.specks(P, 24, FI.slice(2), 17, 0, 40, 124, 94);
    return P.done();
  };

  // ---------------------------------------------------------------- GIANT'S HANDS (Stone 4, covers)
  // Design: two colossal hands of old armour, helmets for knuckles, swords for claws, every plate from a different army, embers between the plates;
  // the far hand hazed by distance, its little finger a stump. Doing: the near hand comes up from the floor and closes over the small lit thing it
  // keeps; the far one hangs in the sky behind.
  CARDART.xHands = () => {
    const P = K.pic(), IRN = ['#0c0e14', '#2b2e3c', '#4a5060', '#6a7184', '#a8b0bc', '#e6ecf0'], RED = ['#2a0c10', '#6a2428', '#a84044', '#d4706a'], BLU = ['#0e1624', '#2c3e5c', '#50698e', '#88a4c4'], BRZ = ['#3a2a10', '#7a6430', '#c6ac68', '#f0dca0'], HZ = ['#2a1a1a', '#3e2a2a', '#5a3c36', '#7a5446'];
    T.scene(P, { sky: ['#120d0e', '#2a1410', '#4a2014', '#7a3a1a', '#b05a24', '#e09034'], hy: 84, sun: [30, 70, 14], sunC: ['#ffe09a', '#ffc062'], glow: 0.4, reach: 70, ground: ['#0a0604', '#1a0e08', '#2a1a0e'], gbase: 0.7 });
    // the far hand, hanging from the sky, hazed
    F(P, poly([[66, 0], [104, 0], [108, 16], [98, 28], [76, 28], [68, 16]]), HZ, { side: 'u', depth: 8, rim: null });
    for (const [x, l] of [[74, 14], [83, 20], [92, 18], [101, 6]]) F(P, path([[x, 26], [x - 1, 26 + l]], 2.6, 2), HZ, { side: 'l', depth: 2, rim: null });
    // the thing it keeps, lit
    T.glow(P, 44, 54, 16, '#ffd880', 0.9); D(P, 44, 54, 3, '#ffd880'); D(P, 44, 54, 1.5, '#fff8e0');
    // the near hand: the palm of plates, the fingers of helmets and swords curling over the light
    const plates = [[IRN, [[16, 94], [18, 70], [40, 64], [64, 70], [66, 94]]], [RED, [[22, 92], [24, 76], [40, 72], [44, 92]]], [BLU, [[44, 92], [44, 74], [60, 76], [60, 92]]]];
    for (const [r, pts] of plates) F(P, poly(pts), r, { side: 'u', depth: 8, tex: 0.12 });
    for (let i = 0; i < 5; i++) T.put(P, [[24 + i * 8, 72 + (i % 2)], [26 + i * 8, 86]], '#a8b0bc');
    L(P, [[42, 74], [42, 92]], '#f07c24', 0.6); L(P, [[24, 76], [60, 76]], '#f07c24', 0.4); T.glow(P, 42, 82, 10, '#f07c24', 0.6);
    const fing = [[[22, 70], [14, 54], [18, 38]], [[32, 66], [30, 46], [36, 32]], [[46, 66], [50, 46], [56, 36]], [[58, 70], [66, 54], [64, 44]]];
    fing.forEach((f, i) => { const R = [IRN, BRZ, RED, BLU][i]; F(P, path([f[0], f[1]], 4.2, 3.6), IRN, { side: 'l', depth: 4, tex: 0.1 }); F(P, path([f[1], f[2]], 3.4, 2.8), IRN, { side: 'l', depth: 3, tex: 0.1 });
      for (const [a, b] of [[f[0], f[1]], [f[1], f[2]]]) L(P, [[(a[0] + b[0]) / 2 - 3, (a[1] + b[1]) / 2], [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2]], '#f07c24', 0.35);
      F(P, join(disc(f[1][0], f[1][1] - 1, 4.4), poly([[f[1][0] - 4.4, f[1][1] - 1], [f[1][0] + 4.4, f[1][1] - 1], [f[1][0] + 4, f[1][1] + 3], [f[1][0] - 4, f[1][1] + 3]])), R, { side: 'u', depth: 4 }); L(P, [[f[1][0] - 3, f[1][1]], [f[1][0] + 3, f[1][1]]], '#0c0e14', 0.5); T.put(P, [[f[1][0] - 2, f[1][1]], [f[1][0] + 1, f[1][1]]], '#ffd880');
      const [tx, ty] = f[2], dx = (44 - tx) * 0.3, dy = (54 - ty) * 0.3; F(P, path([[tx, ty], [tx + dx * 1.6, ty + dy * 1.6]], 1.8, 0.3), ['#48515b', '#b4bec2', '#e6ecf0'], { side: 'u', depth: 1 }); });
    F(P, path([[64, 80], [78, 70], [80, 58]], 4.6, 3.6), IRN, { side: 'u', depth: 4 }); F(P, disc(78, 70, 4.2), BRZ, { side: 'u', depth: 3 }); // the thumb
    T.specks(P, 18, ['#ffd880', '#f07c24'], 7, 10, 30, 80, 94);
    return P.done();
  };

  // ---------------------------------------------------------------- HUNTER (Leaf 4, Charge)
  // Design: the mother Duskwing, a huge wyvern hanging heavy in a storm: deep chest, thick short neck, two swept horns (the far one snapped) and a
  // crown of spikes, torn holed wings with pale scars, a long tail with a three-bladed barb; a scar across a dead pale eye, the other eye gold;
  // violet lightning crawling over her. Doing: Out of the Storm: dropping straight at you, wings wide.
  CARDART.xHunter = () => {
    const P = K.pic(), HD = ['#06080e', '#131724', '#2a3246', '#46506a', '#66728e', '#9aa4c0'], WG = ['#05070c', '#151a26', '#232a3a', '#3a4258'], HN = ['#2a282e', '#56535c', '#8a868e', '#b4aeb4'];
    T.scene(P, { sky: ['#05070c', '#0c1220', '#182236', '#2a3a54', '#46607c', '#7a98b0'], hy: 94, sun: [62, 40, 0], glow: 0.3, reach: 60, band: 0.05 });
    for (const b of [[[10, 0], [18, 14], [12, 20], [22, 34]], [[112, 6], [104, 18], [110, 22], [100, 36]]]) { T.glow(P, b[3][0], b[3][1], 8, '#a89cff', 0.6); L(P, b, '#a89cff', 0.9, 0.4); L(P, b, '#ffffff', 0.3); }
    // wings, torn, spread across the frame
    for (const s of [-1, 1]) { const X = x => 62 + s * x;
      F(P, poly([[X(10), 36], [X(30), 12], [X(52), 4], [X(62), 10], [X(56), 24], [X(60), 36], [X(48), 34], [X(44), 46], [X(30), 40], [X(20), 50]]), WG, { side: 'u', depth: 10, tex: 0.1 });
      for (const [a, b] of [[[X(12), 34], [X(52), 6]], [[X(14), 38], [X(56), 26]], [[X(16), 42], [X(44), 44]]]) L(P, [a, b], HD[4], 0.6);
      D(P, X(40), 22, 2.4, '#7a98b0'); D(P, X(34), 34, 1.6, '#46607c'); L(P, [[X(24), 26], [X(30), 30]], '#6e5a64', 0.5); }
    // tail and barb, down behind
    F(P, path([[62, 60], [74, 76], [70, 90]], 3.4, 1.6), HD, { side: 'r', depth: 3 }); for (const d of [-5, 0, 5]) T.flat(P, poly([[70, 88], [70 + d, 94], [71 + d * 0.4, 90]]), HN[2]);
    // body: deep chest, short neck
    F(P, join(disc(62, 50, 13), disc(62, 60, 9)), HD, { side: 'u', depth: 12, tex: 0.08 });
    for (let i = 0; i < 4; i++) L(P, [[56, 48 + i * 4], [68, 48 + i * 4]], HD[3], 0.4);
    // legs, claws out
    for (const s of [-1, 1]) { F(P, join(disc(62 + s * 9, 60, 5), path([[62 + s * 9, 62], [62 + s * 12, 70]], 3.6, 3)), HD, { side: 'u', depth: 4 }); for (let k = -1; k <= 1; k++) L(P, [[62 + s * 12, 70], [62 + s * 12 + k * 2.4, 75]], HN[3], 0.7); }
    // head with horns and crown; the scar, the dead eye, the gold eye
    F(P, poly([[54, 38], [52, 28], [56, 20], [68, 20], [72, 28], [70, 38], [62, 44]]), HD, { side: 'u', depth: 8 });
    F(P, path([[56, 24], [44, 16], [38, 6]], 2.6, 0.8), HN, { side: 'u', depth: 2 }); F(P, path([[68, 24], [76, 18]], 2.6, 1.6), HN, { side: 'u', depth: 2 });
    for (const x of [58, 61, 64, 67]) F(P, poly([[x - 1.2, 21], [x + 1.2, 21], [x, 14 + Math.abs(x - 62.5) * 0.6]]), HN, { side: 'u', depth: 1 });
    T.flat(P, poly([[57, 38], [67, 38], [64, 44], [60, 44]]), '#a8681a'); L(P, [[58, 40], [66, 40]], '#e0a030', 0.4);
    L(P, [[54, 26], [61, 34]], '#6e5a64', 0.6); T.put(P, [[57, 30], [58, 30]], '#9aa4aa');
    T.glow(P, 67, 30, 6, '#ffc83a', 0.9); T.put(P, [[66, 30], [67, 30]], '#ffc83a'); P.set(67, 29, rgb('#fff2cc'));
    return P.done();
  };

  // ---------------------------------------------------------------- STRANGER (Stone 5, keeps)
  // Design: a tall old man who glides, feet never showing; long grey hair, a short grey beard, a kind lined face; near-black robes, a heavy mantle,
  // a white stole with little bells; a tall crooked staff with a paper lantern on its hook; three paper lamps in the dark above him. Doing: the
  // lantern held up in the abbey dark, keeping what it keeps.
  CARDART.xStranger = () => {
    const P = K.pic(), RB = ['#060608', '#121218', '#24242c', '#4a4a56', '#6e6e7c'], ST = ['#4a4a54', '#8a8a96', '#b8b8c2', '#e8e8ee'], SK = ['#4a2e24', '#b0846c', '#dcb496', '#f0d0b4'], HR = ['#3a3a44', '#7e7e8a', '#b4b4c0', '#dcdce4'];
    T.scene(P, { sky: ['#030304', '#08080c', '#101014', '#1a1a22', '#262630', '#363644'], hy: 94, sun: [76, 22, 0], glow: 0.4, reach: 50 });
    for (const [x, y, d] of [[22, 12, 1], [40, 6, 2], [104, 10, 3]]) { L(P, [[x, 0], [x, y - 4]], '#24242c', 0.3); T.glow(P, x, y, 9, '#f0d27a', 0.75); F(P, poly([[x - 3, y - 4], [x + 3, y - 4], [x + 3.5, y + 3], [x - 3.5, y + 3]]), ['#7a5a2a', '#c8a050', '#f0d27a', '#fff6d8'], { side: 'l', depth: 3, rim: null }); }
    // robe and mantle, no feet: the hem goes into the dark
    F(P, poly([[34, 94], [38, 56], [44, 40], [70, 40], [76, 56], [80, 94]]), RB, { side: 'r', depth: 14, tex: 0.06, ts: [1, 4] });
    F(P, poly([[40, 58], [42, 42], [56, 36], [72, 42], [74, 58], [58, 62]]), RB, { side: 'u', depth: 8, base: 0.82 });
    F(P, poly([[54, 46], [60, 46], [62, 94], [52, 94]]), ST, { side: 'r', depth: 3 });
    for (const y of [92]) { D(P, 54, y, 1.2, '#f0d27a'); D(P, 60, y, 1.2, '#f0d27a'); }
    // hair down his back, head, beard
    F(P, poly([[50, 20], [64, 20], [68, 30], [70, 50], [64, 48], [62, 32], [52, 32], [50, 48], [44, 50], [46, 30]]), HR, { side: 'l', depth: 5, tex: 0.2, ts: [1, 3] });
    F(P, join(disc(57, 27, 5.4), poly([[52, 27], [62, 27], [60, 34], [54, 34]])), SK, { side: 'r', depth: 6, base: 0.8 });
    F(P, poly([[51, 25], [53, 20], [61, 20], [63, 25], [60, 22], [54, 22]]), HR, { side: 'u', depth: 2 });
    F(P, poly([[53, 31], [61, 31], [60, 36], [57, 38], [54, 36]]), HR, { side: 'r', depth: 2, tex: 0.2, ts: [1, 2] });
    L(P, [[55, 30.5], [59, 30.5]], '#4a2e24', 0.35);
    T.put(P, [[54, 26], [59, 26]], '#f0d27a'); L(P, [[53, 24.5], [55, 24]], '#7e7e8a', 0.35); L(P, [[58, 24], [60, 24.5]], '#7e7e8a', 0.35);
    // the arm up, the staff, the lantern on its hook
    F(P, path([[70, 46], [78, 38], [80, 30]], 2.6, 2.2), RB, { side: 'u', depth: 3 }); D(P, 80, 30, 2, SK[2]);
    L(P, [[82, 94], [80, 30], [80, 14], [86, 10], [90, 14]], '#3a2a1a', 0.8); L(P, [[81.5, 94], [79.5, 30]], '#6a4e30', 0.3);
    L(P, [[90, 14], [90, 18]], '#24242c', 0.3); T.glow(P, 90, 24, 18, '#f0d27a', 0.95);
    F(P, poly([[86, 18], [94, 18], [95, 30], [85, 30]]), ['#a07830', '#e0bc60', '#f0d27a', '#fff6d8'], { side: 'l', depth: 4, rim: null });
    for (const y of [22, 26]) L(P, [[85.5, y], [94.5, y]], '#a07830', 0.3);
    return P.done();
  };

  // ---------------------------------------------------------------- KEYSTONE (Stone 4, Pack), the Shell Beast's card
  // Design: a heavy beast hauled over the sea wall: low and wide on four sprawled legs, a great hooked head carried low, a clubbed tail, four black
  // shell plates lapped like roof tiles, wet dark flesh with weed on it, sea-green light in every seam. Doing: The Sea Goes Out: it heaves itself
  // over the wall, plates flared, the light in the seams up.
  CARDART.xMason = () => {
    const P = K.pic(), SH = ['#06070a', '#14151d', '#2e313d', '#575c6c', '#8f97aa', '#c8ccd8'], FL = ['#04100e', '#0a2c26', '#17604f', '#2a8a70'], BK = ['#2a2418', '#74664f', '#bca97e', '#e4d8b4'];
    T.scene(P, { sky: ['#020608', '#04101a', '#081e2e', '#0e3246', '#1a4e64', '#3a7a8c'], hy: 60, sun: [96, 20, 12], sunC: ['#e4f4ec', '#b0d4c8'], glow: 0.3, reach: 60, ground: ['#030608', '#081218', '#0e1e28'], gbase: 0.7 });
    for (let i = 0; i < 20; i++) { const y = 60 + (i % 5) * 2, x = (hash(i, 7, 2) * 124) | 0; L(P, [[x, y], [x + 8, y]], '#1a4e64', 0.35); }
    // the wall it comes over
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) F(P, poly([[c * 15 - (r % 2) * 7, 78 + r * 6], [c * 15 + 14 - (r % 2) * 7, 78 + r * 6], [c * 15 + 14 - (r % 2) * 7, 83 + r * 6], [c * 15 - (r % 2) * 7, 83 + r * 6]]), ['#0c0c10', '#1c1c24', '#34343e', '#55555f'], { side: 'u', depth: 3, tex: 0.2 });
    // tail, legs, flesh
    F(P, path([[96, 66], [110, 70], [118, 62]], 4, 3), FL, { side: 'u', depth: 3 }); F(P, disc(119, 60, 5), SH, { side: 'u', depth: 4 });
    for (const [x0, x1] of [[34, 26], [52, 50], [78, 84], [94, 102]]) F(P, path([[x0, 66], [x1, 78]], 4, 3.4), FL, { side: 'r', depth: 3 });
    F(P, poly([[24, 64], [40, 52], [96, 52], [104, 66], [96, 72], [30, 72]]), FL, { side: 'u', depth: 8, tex: 0.12 });
    // four plates, flared, and the green in the seams
    T.glow(P, 64, 52, 40, '#3af0c0', 0.5);
    [[34, 48], [50, 40], [68, 38], [86, 44]].forEach(([x, y], i) => { L(P, [[x - 9, y + 12], [x + 11, y + 12]], '#3af0c0', 0.8);
      F(P, poly([[x - 12, y + 14], [x - 8, y], [x + 4, y - 6], [x + 14, y + 2], [x + 12, y + 14]]), SH, { side: 'u', depth: 8, tex: 0.06 }); L(P, [[x - 8, y + 1], [x + 4, y - 5]], '#8f97aa', 0.4); });
    // head, low and hooked, the beak
    F(P, poly([[30, 56], [16, 52], [6, 58], [8, 66], [18, 70], [30, 66]]), SH, { side: 'u', depth: 6 });
    F(P, poly([[8, 60], [0, 64], [2, 72], [8, 68], [12, 66]]), BK, { side: 'u', depth: 3 });
    T.glow(P, 18, 57, 5, '#3af0c0', 0.9); T.put(P, [[17, 57], [18, 57]], '#d8fff2');
    for (const x of [40, 62, 84]) L(P, [[x, 72], [x + 2, 80], [x - 1, 86]], '#243f37', 0.8);
    T.specks(P, 16, ['#3af0c0', '#d8fff2'], 31, 10, 20, 110, 70);
    return P.done();
  };

  // ---------------------------------------------------------------- DRAKE (Leaf 5), drawn again
  // Design: the Hound: lean, long-necked, near-black, small wings, a club tail, an iron muzzle and collar, the furnace behind its ribs. Doing: the
  // chain has just snapped; it drops into a crouch to spring, wings half up, the broken chain still flying from its collar. Side on and low, with
  // heavy haunches and a long low head, so it reads as a dragon.
  CARDART.xDrake = () => {
    const P = K.pic(), HIDE = ['#06060a', '#19181f', '#2a2832', '#3a3643', '#544e5e', '#857e94'], FAR = ['#040406', '#0e0d12', '#19181f', '#2a2832'], IRON = ['#0c0c10', '#3a3a44', '#6a6a7c', '#9a9aac', '#cacadc'], BONE = ['#4a3e2e', '#a8967a', '#dccdae', '#f4ead4'], FIRE = ['#ffd070', '#ff9a38', '#e8601c'];
    T.scene(P, { sky: ['#080204', '#1c040a', '#3a0a12', '#681420', '#a02a30', '#e06a50'], hy: 76, sun: [60, 76, 0], glow: 0.4, reach: 70, ground: ['#040102', '#120408', '#26080c', '#3e1010'], gbase: 0.6 });
    T.glow(P, 66, 74, 36, '#ff7420', 0.6);
    // far wing, raised; the tail sweeping up behind
    F(P, poly([[72, 44], [80, 12], [98, 4], [106, 16], [96, 30], [90, 44]]), FAR, { side: 'u', depth: 8 });
    F(P, path([[92, 56], [106, 54], [116, 44], [118, 34]], 4, 2), HIDE, { side: 'u', depth: 3 }); F(P, disc(118, 32, 4.4), HIDE, { side: 'u', depth: 4 }); for (const a of [-1, 1]) L(P, [[118, 32], [118 + a * 4, 28]], BONE[2], 0.6);
    // far legs
    F(P, join(disc(90, 60, 6), path([[90, 62], [98, 70], [96, 76]], 3, 2.4)), FAR, { side: 'u', depth: 4 });
    F(P, path([[58, 58], [50, 68], [50, 76]], 3, 2.4), FAR, { side: 'u', depth: 3 });
    // body: chest and haunch, low; the furnace showing through the ribs
    F(P, join(disc(66, 54, 11), disc(86, 56, 10), poly([[66, 44], [86, 46], [88, 66], [64, 64]])), HIDE, { side: 'u', depth: 12, tex: 0.06 });
    T.glow(P, 68, 56, 13, '#ff7420', 0.8);
    for (let i = 0; i < 4; i++) L(P, [[60 + i * 4.5, 50], [62 + i * 4.5, 63]], i % 2 ? FIRE[1] : FIRE[2], 0.7); T.put(P, [[63, 56], [67, 57], [72, 56]], FIRE[0]);
    // near hind leg, bent to spring; near foreleg
    F(P, join(disc(86, 60, 8), path([[86, 64], [94, 70], [90, 76]], 3.8, 3)), HIDE, { side: 'u', depth: 6 }); for (let k = 0; k < 3; k++) L(P, [[90, 76], [86 + k * 2, 78]], BONE[2], 0.6);
    F(P, path([[62, 58], [54, 68], [56, 76]], 4.2, 3.2), HIDE, { side: 'u', depth: 4 }); for (let k = 0; k < 3; k++) L(P, [[56, 76], [51 + k * 2, 78]], BONE[2], 0.6);
    // near wing, half up
    F(P, poly([[66, 46], [60, 18], [72, 8], [84, 16], [82, 30], [78, 44]]), HIDE, { side: 'u', depth: 8, base: 0.7 });
    for (const t of [[72, 8], [84, 16], [82, 30]]) L(P, [[66, 44], t], HIDE[4], 0.5);
    // the neck low and forward, the long head, horns swept back
    F(P, path([[62, 48], [50, 44], [40, 46], [32, 50]], 6, 4.6), HIDE, { side: 'u', depth: 5 });
    F(P, poly([[38, 44], [26, 44], [12, 48], [6, 52], [10, 56], [30, 58], [38, 54]]), HIDE, { side: 'u', depth: 7 });
    F(P, path([[32, 45], [42, 38], [52, 36]], 2.2, 0.6), BONE, { side: 'u', depth: 2 }); F(P, path([[28, 45], [36, 36], [44, 32]], 1.8, 0.5), BONE, { side: 'u', depth: 2 });
    L(P, [[8, 54], [28, 55]], '#06060a', 0.5);
    // the iron muzzle and collar
    for (const x of [12, 17, 22]) L(P, [[x, 47], [x, 57]], IRON[2], 0.7); L(P, [[8, 52], [24, 52]], IRON[1], 0.5);
    T.glow(P, 30, 48, 6, '#ffc24a', 0.9); T.put(P, [[29, 48], [30, 48]], '#ffc24a'); P.set(30, 47, rgb('#fff2cc'));
    F(P, path([[46, 38], [50, 52]], 2.4, 2.4), IRON, { side: 'r', depth: 2 });
    // the snapped chain, still flying
    [[48, 54], [44, 60], [38, 64], [32, 66], [26, 70]].forEach(([x, y], i) => ring(P, x, y, 2.4, 1.8, i % 2 ? IRON[3] : IRON[4], 30));
    T.specks(P, 20, FIRE, 9, 20, 30, 110, 76);
    return P.done();
  };
  // ==== batch 3: the ones off the road ====
  // a head with a face: skin, the hair over it as a cap and two side locks, eyes as two dark pixels (or lit)
  const head = (P, x, y, r, SKIN, HAIR, o = {}) => {
    if (o.back) F(P, poly(o.back), HAIR, { side: 'l', depth: 5, tex: 0.2, ts: [1, 3] });
    F(P, join(disc(x, y, r), poly([[x - r * 0.9, y], [x + r * 0.9, y], [x + r * 0.5, y + r * 1.3], [x - r * 0.5, y + r * 1.3]])), SKIN, { side: o.side || 'r', depth: r, base: 0.8 });
    if (HAIR) F(P, poly(o.cap || [[x - r - 1, y + 1], [x - r, y - r * 0.7], [x, y - r - 1.2], [x + r, y - r * 0.7], [x + r + 1, y + 1], [x + r * 0.4, y - r * 0.4], [x - r * 0.4, y - r * 0.3]]), HAIR, { side: 'u', depth: 3, tex: 0.15 });
    if (o.eyes !== false) T.put(P, [[x - r * 0.45 | 0, y + 1 | 0], [x + r * 0.35 | 0, y + 1 | 0]], o.eyes || '#120d0e');
  };

  // ---------------------------------------------------------------- INK MASTER (Blade 3, the seal)
  // Design: a travelling painter, a straw hat with ties, a lock of hair over her brow, ink on her cheek, a dark navy jacket with a tail, paper
  // scrolls, a brush taller than she is, a vermilion seal block at her hip. Doing: one great stroke across the page becomes a tiger as it leaves the
  // brush; the red seal is already down in the corner. The page itself is the sky.
  CARDART.xInk = () => {
    const P = K.pic(), JK = ['#05070c', '#0a0e18', '#25304a', '#3e4e70', '#647aa0'], SK = ['#4a2e20', '#9a6446', '#d09a6e', '#ecc09a'], HR = ['#06080e', '#141826', '#2a3248', '#435070'], ST = ['#3a2a10', '#7a5a24', '#b88e44', '#e0c070'], INK = '#0a0a0e';
    T.scene(P, { sky: ['#6a6050', '#a89a80', '#c8bca0', '#ddd2b8', '#ece2ca', '#f6eedc'], hy: 94, sun: [70, 40, 0], glow: 0.2, reach: 60, vig: 0.8 });
    for (let i = 0; i < 40; i++) { const x = hash(i, 1, 6) * 124 | 0, y = hash(i, 2, 6) * 94 | 0; P.set(x, y, rgb('#c8bca0')); }
    // the stroke, wet and heavy, and the tiger at its end
    F(P, path([[30, 74], [52, 58], [76, 52], [96, 40]], 5, 2.4), ['#000000', '#0a0a0e', '#1a1a22', '#2e2e3a'], { side: 'u', depth: 4, rim: null, out: INK });
    T.flat(P, poly([[90, 44], [100, 30], [112, 24], [122, 28], [118, 36], [108, 40], [100, 48]]), INK);
    T.flat(P, poly([[108, 26], [110, 20], [114, 24]]), INK); T.flat(P, poly([[116, 26], [120, 20], [121, 27]]), INK);
    T.flat(P, poly([[112, 34], [124, 36], [118, 40]]), INK); P.set(114, 29, rgb('#e8503a')); P.set(115, 29, rgb('#ece2ca'));
    for (const [x, y] of [[96, 46], [100, 42], [104, 38]]) L(P, [[x, y], [x + 4, y + 6]], '#ece2ca', 0.4);
    for (const [x, y, r] of [[88, 60, 1.6], [82, 66, 1], [104, 54, 1.2], [94, 30, 0.8]]) D(P, x, y, r, INK);
    // her: jacket, the tail of it, arm out along the brush
    F(P, poly([[16, 94], [18, 62], [24, 54], [38, 54], [42, 64], [44, 94]]), JK, { side: 'r', depth: 9, tex: 0.06 });
    F(P, poly([[40, 76], [52, 92], [42, 94]]), JK, { side: 'u', depth: 3 });
    F(P, path([[36, 58], [44, 66], [30, 74]], 2.6, 2.2), JK, { side: 'u', depth: 3 }); D(P, 30, 74, 2, SK[2]);
    L(P, [[30, 74], [12, 88]], '#3e220e', 0.8); T.flat(P, poly([[28, 72], [34, 72], [36, 78], [30, 78]]), '#ece2ca');
    // scrolls at her back, the seal at her hip
    F(P, path([[14, 58], [12, 80]], 2.6, 2.6), ['#6a5a40', '#a89a80', '#ece2ca', '#fff8e8'], { side: 'l', depth: 2 });
    T.flat(P, poly([[38, 70], [44, 70], [44, 76], [38, 76]]), '#e8503a'); T.flat(P, poly([[39, 71], [43, 71], [43, 72], [39, 72]]), '#ff8a6a');
    // head under the straw hat, the lock, the ink on her cheek
    head(P, 31, 46, 5, SK, HR);
    L(P, [[29, 42], [27, 48]], HR[2], 0.6); L(P, [[34, 48], [36, 49]], INK, 0.4);
    F(P, poly([[16, 42], [31, 32], [46, 42], [40, 43], [22, 43]]), ST, { side: 'u', depth: 4, tex: 0.25, ts: [3, 1] });
    L(P, [[24, 43], [22, 54]], ST[2], 0.35); L(P, [[38, 43], [40, 54]], ST[2], 0.35);
    // the seal, already down on the page
    T.flat(P, poly([[100, 76], [114, 76], [114, 90], [100, 90]]), '#c83a28'); T.flat(P, poly([[102, 78], [112, 78], [112, 88], [102, 88]]), '#e8503a');
    L(P, [[104, 80], [110, 80], [110, 86]], '#ece2ca', 0.45); L(P, [[104, 83], [107, 86]], '#ece2ca', 0.45);
    return P.done();
  };

  // ---------------------------------------------------------------- SABLE (Blade 4, Swoop)
  // Design: a slim swordswoman, ash-white hair in four long locks over her far eye, pale grey skin, a long black high-collared coat edged in white,
  // two straight black blades with white edges; one eye that glows white; black and white only, with violet. Doing: the Stopped Second: time has
  // stopped and her three cuts hang in the air around her, white, waiting to land.
  CARDART.xSable = () => {
    const P = K.pic(), CT = ['#020204', '#050508', '#1e1e28', '#32323e', '#4a4a5a'], HR = ['#6a6a7a', '#cacad8', '#e6e6f2', '#fafaff'], SK = ['#4a4856', '#8a8896', '#a8a6b2', '#dedce6'];
    T.scene(P, { sky: ['#04020a', '#0a0618', '#160e2e', '#281a4c', '#44307a', '#7050b0'], hy: 94, sun: [62, 40, 0], glow: 0.3, reach: 60 });
    for (const [x, y] of [[20, 20], [104, 64], [96, 12]]) { T.glow(P, x, y, 8, '#b08aff', 0.7); D(P, x, y, 2, '#b08aff'); P.set(x - 1, y - 1, rgb('#e6dcff')); }
    // the three cuts, hanging
    for (const c of [[[6, 30], [58, 14]], [[70, 70], [120, 40]], [[14, 84], [52, 62]]]) { T.glow(P, (c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2, 14, '#e6dcff', 0.5); L(P, c, '#e6dcff', 1, 0.3); L(P, c, '#ffffff', 0.4); }
    // coat to the ground, the white edging
    F(P, poly([[44, 94], [48, 56], [54, 40], [70, 40], [76, 56], [82, 94]]), CT, { side: 'r', depth: 10 });
    L(P, [[62, 42], [62, 94]], '#e6e6f2', 0.4); L(P, [[48, 92], [82, 92]], '#e6e6f2', 0.4); T.flat(P, poly([[56, 56], [68, 56], [68, 58], [56, 58]]), '#e6e6f2');
    // the blades: one low behind, one up across her
    F(P, path([[50, 60], [24, 74]], 1.4, 1), ['#020204', '#1e1e28', '#32323e'], { side: 'u', depth: 1, rim: ['#ffffff'] }); D(P, 50, 60, 2, '#e6e6f2');
    F(P, path([[74, 56], [100, 22]], 1.4, 1), ['#020204', '#1e1e28', '#32323e'], { side: 'u', depth: 1, rim: ['#ffffff'] }); D(P, 74, 56, 2, '#e6e6f2');
    // the collar, the face, the hair in locks over the far eye
    F(P, poly([[56, 17], [67, 17], [69, 30], [73, 46], [68, 42], [66, 32], [57, 32], [55, 42], [51, 46], [54, 30]]), HR, { side: 'l', depth: 3, tex: 0.25, ts: [1, 4], out: '#4a4a5a' });
    F(P, poly([[54, 40], [56, 30], [68, 30], [70, 40]]), CT, { side: 'u', depth: 3 }); L(P, [[55, 31], [69, 31]], '#e6e6f2', 0.35);
    head(P, 61, 25, 4.6, ['#141218', '#2a2834', '#4a4856', '#6a6876'], null, { eyes: false, side: 'l' });
    F(P, poly([[56, 23], [57, 18], [62, 16], [67, 18], [68, 23], [66, 21], [62, 20], [58, 21]]), HR, { side: 'u', depth: 2, out: '#4a4a5a' });
    F(P, poly([[62, 19], [67, 19], [68, 34], [63, 31]]), HR, { side: 'r', depth: 2, out: '#4a4a5a' });
    L(P, [[58, 30], [60, 30]], '#2a2834', 0.3);
    T.glow(P, 59, 25, 5, '#ffffff', 0.9); P.set(58, 25, rgb('#ffffff')); P.set(59, 25, rgb('#ffffff'));
    return P.done();
  };

  // ---------------------------------------------------------------- SIX-SHOT (Blade 2, six cuts)
  // Design: a showman: a wide hat with a brass-buckled band and a feather, a moustache, a long dark coat held open on its wine-red lining, a lace
  // shirt, a pistol and a sabre, a coin over his knuckles. Doing: High Noon: the coin flipped up has become the sun, and he has it in his sights.
  CARDART.xSix = () => {
    const P = K.pic(), CT = ['#030205', '#08060b', '#261d2c', '#42344a', '#62506a'], LN = ['#2a0810', '#5c1020', '#9c2834', '#c84a50'], SK = ['#4a2a1a', '#94603e', '#cc9464', '#eab88a'], BR = ['#6a4a14', '#e0ac40', '#ffe69c'];
    T.scene(P, { sky: ['#1a0e04', '#3a2208', '#6a440e', '#a8741c', '#e0b040', '#fff2b0'], hy: 82, sun: [92, 22, 15], sunC: ['#fff8d8', '#ffe69c'], glow: 0.6, reach: 80, ground: ['#1a1008', '#2a1c0e', '#4a3016'], gbase: 0.7 });
    ring(P, 92, 22, 15, 15, '#e0ac40', 3); ring(P, 92, 22, 12, 12, '#e0ac40', 6);
    // the coat open on its lining
    F(P, poly([[16, 94], [22, 58], [32, 50], [48, 50], [56, 60], [58, 94]]), CT, { side: 'l', depth: 10 });
    F(P, poly([[30, 94], [34, 62], [44, 62], [48, 94]]), LN, { side: 'r', depth: 5 }); F(P, poly([[34, 62], [44, 62], [42, 82], [36, 82]]), ['#8a7e68', '#d8ccb0', '#f4ecd8'], { side: 'u', depth: 3, tex: 0.3 });
    L(P, [[18, 84], [8, 94]], '#8a8a96', 0.8); D(P, 20, 82, 1.6, BR[1]);
    // the arm up, the pistol on the sun
    F(P, path([[46, 56], [60, 46], [72, 36]], 3, 2.4), CT, { side: 'u', depth: 3 }); D(P, 72, 36, 2.2, SK[2]);
    T.flat(P, poly([[72, 33], [82, 28], [83, 30], [74, 36]]), '#14161e'); L(P, [[73, 34], [81, 29.5]], '#5a5a6a', 0.35); T.flat(P, poly([[72, 35], [75, 34], [74, 40], [71, 39]]), '#3e220e');
    T.glow(P, 84, 28, 6, '#fff8d8', 0.9);
    // head under the hat: the moustache, the band, the feather
    head(P, 38, 42, 5.4, SK, null, { eyes: '#4a7a4c' });
    T.flat(P, poly([[34, 45], [42, 45], [44, 47], [38, 46], [32, 47]]), '#4a2212');
    F(P, poly([[22, 37], [54, 37], [50, 40], [26, 40]]), CT, { side: 'u', depth: 2 }); F(P, poly([[30, 37], [32, 28], [44, 26], [46, 37]]), CT, { side: 'u', depth: 4 });
    T.flat(P, poly([[31, 34], [46, 34], [46, 36], [31, 36]]), BR[1]); T.flat(P, poly([[37, 34], [40, 34], [40, 36], [37, 36]]), BR[2]);
    F(P, path([[44, 34], [52, 24], [56, 16]], 1.6, 0.4), ['#5c1020', '#9c2834', '#e06a60'], { side: 'u', depth: 1 });
    // the six shells, falling
    for (let i = 0; i < 6; i++) { const x = 64 + i * 8, y = 60 + (i % 3) * 8; T.flat(P, poly([[x, y], [x + 2, y - 1], [x + 3, y + 3], [x + 1, y + 4]]), BR[1]); P.set(x + 1, y, rgb(BR[2])); }
    return P.done();
  };

  // ---------------------------------------------------------------- SHROUDED MAN (Blade 4, the sword shuts)
  // Design: tall and still, a torn violet cloak with its collar buckled over his mouth, long black hair with a blue sheen, a steel hand, a sword of
  // five dark pieces with light in the gaps held backhand; one rose eye; later one wing of night sky. Doing: Night Falls: the wing is open, full
  // of stars, and the five pieces of the sword hang apart with light between them.
  CARDART.xShroud = () => {
    const P = K.pic(), CL = ['#120a18', '#2b1d38', '#40304e', '#56406a', '#7a609a'], CT = ['#06070c', '#0e0f19', '#1b1d2e', '#2c3048'], HR = ['#0e1020', '#2b3154', '#4a5480', '#7f8dc0'], SL = ['#1a2034', '#3a4464', '#8f9cc0', '#d0d8f0'];
    T.scene(P, { sky: ['#030308', '#07071a', '#0e0c28', '#1c1748', '#2c2460', '#553178'], hy: 94, sun: [62, 40, 0], glow: 0.2, reach: 60 });
    // the wing of night, stars in it
    F(P, poly([[64, 40], [84, 8], [112, 2], [124, 14], [120, 34], [110, 52], [96, 62], [80, 60]]), ['#06041a', '#1c1748', '#2c2460', '#553178'], { side: 'l', depth: 16, rim: ['#8a70c0'], out: '#06041a' });
    for (let i = 0; i < 26; i++) { const x = 72 + hash(i, 1, 9) * 50 | 0, y = 4 + hash(i, 2, 9) * 56 | 0; if (x > 66 + (y < 30 ? 0 : (y - 30))) P.set(x, y, rgb(i % 5 ? '#c8c0ff' : '#fff6e2')); }
    for (const t of [[84, 8], [112, 2], [120, 34], [96, 62]]) L(P, [[66, 42], t], '#3a2e60', 0.4);
    // the cloak, torn at the hem
    F(P, poly([[30, 94], [34, 54], [44, 38], [70, 38], [78, 54], [84, 94], [76, 86], [70, 94], [62, 86], [54, 94], [46, 86], [38, 94]]), CL, { side: 'l', depth: 12, tex: 0.12, ts: [1, 3] });
    F(P, poly([[46, 60], [66, 60], [64, 94], [48, 94]]), CT, { side: 'r', depth: 5 });
    // the hair down his back, the collar over his mouth, the one eye
    F(P, poly([[48, 22], [62, 18], [68, 28], [66, 54], [58, 48], [50, 54], [46, 34]]), HR, { side: 'l', depth: 5, tex: 0.2, ts: [1, 4] });
    head(P, 56, 26, 4.8, ['#4a3e48', '#8a7a86', '#b8a8b4', '#dccce0'], null, { eyes: false });
    F(P, poly([[50, 28], [62, 28], [62, 38], [50, 38]]), CL, { side: 'u', depth: 3 }); T.flat(P, poly([[55, 30], [57, 30], [57, 33], [55, 33]]), '#8f9cc0');
    F(P, poly([[50, 18], [62, 16], [64, 22], [56, 22], [52, 27], [49, 24]]), HR, { side: 'u', depth: 2 });
    T.glow(P, 58, 26, 5, '#f58aa0', 0.9); P.set(58, 26, rgb('#f58aa0')); P.set(59, 26, rgb('#ffd0dc'));
    // the steel hand, and the five pieces held apart, light between
    D(P, 40, 62, 2.6, SL[2]);
    for (let i = 0; i < 5; i++) { const x0 = 40 - i * 6, y0 = 66 + i * 5; T.glow(P, x0 - 3, y0 + 2.5, 4, '#fff6e2', 0.6); F(P, path([[x0, y0], [x0 - 4.4, y0 + 3.6]], 1.6, 1.4), SL, { side: 'u', depth: 1 }); }
    return P.done();
  };

  // ---------------------------------------------------------------- COLLECTOR (Stone 4, a suit of each)
  // Design: a huge quiet old soldier in armour from nine armies, a grey beard in one long braid with bronze rings, one eye shut, a torn cloak, and
  // on his back a rack of nine weapons fanned out like a tail, each with a long coloured tassel. Doing: standing still while the whole fan of
  // weapons stands up behind him.
  CARDART.xCollector = () => {
    const P = K.pic(), ST = ['#1c1c24', '#3a3a44', '#62626c', '#9a9aa4', '#dedee4'], SK = ['#4a2818', '#9c603e', '#c88a5e', '#e8b088'], BZ = ['#3a240c', '#a06c30', '#e4b468', '#fff0c0'], CL = ['#120a0a', '#2a1a18', '#4a2e28', '#6a4436'];
    T.scene(P, { sky: ['#0a0808', '#1c1414', '#3a2422', '#5e3a30', '#8a5a44', '#c08a68'], hy: 94, sun: [62, 34, 26], sunC: ['#a8641c', '#8a5a44'], glow: 0.5, reach: 60 });
    // the fan of nine
    const W = ['axe', 'fork', 'halberd', 'hammer', 'spear', 'staff', 'whip', 'sword', 'hooks'], TS = ['#e84034', '#3c7ce0', '#f0c83c'];
    W.forEach((w, i) => { const a = Math.PI * (1.05 + i * 0.1), x1 = 62 + Math.cos(a) * 54, y1 = 58 + Math.sin(a) * 54;
      L(P, [[62, 58], [x1, y1]], '#5e3e26', 0.8);
      if (w === 'axe' || w === 'halberd') T.flat(P, poly([[x1, y1], [x1 + Math.cos(a + 1.6) * 6, y1 + Math.sin(a + 1.6) * 6], [x1 - Math.cos(a) * 6, y1 - Math.sin(a) * 6]]), '#9a9aa4');
      else if (w === 'hammer') D(P, x1, y1, 3, '#424a56');
      else if (w === 'fork' || w === 'hooks') for (const d of [-0.12, 0.12]) L(P, [[x1 - Math.cos(a) * 4, y1 - Math.sin(a) * 4], [x1 + Math.cos(a + d) * 3, y1 + Math.sin(a + d) * 3]], '#b8c0cc', 0.4);
      else if (w !== 'staff' && w !== 'whip') T.flat(P, path([[x1 - Math.cos(a) * 6, y1 - Math.sin(a) * 6], [x1 + Math.cos(a) * 2, y1 + Math.sin(a) * 2]], 1.2, 0.2), '#dedee4');
      const tx = x1 - Math.cos(a) * 8, ty = y1 - Math.sin(a) * 8; L(P, [[tx, ty], [tx + 2, ty + 10]], TS[i % 3], 0.6, 0.3); });
    // the cloak and the armour of nine armies
    F(P, poly([[22, 94], [28, 56], [42, 42], [82, 42], [96, 56], [102, 94]]), CL, { side: 'l', depth: 12, tex: 0.14, ts: [1, 3] });
    F(P, poly([[38, 94], [40, 58], [50, 48], [74, 48], [84, 58], [86, 94]]), ST, { side: 'l', depth: 10, tex: 0.08 });
    T.flat(P, poly([[42, 64], [60, 64], [60, 80], [42, 80]]), '#7a2a1e'); T.flat(P, poly([[64, 60], [82, 60], [82, 74], [64, 74]]), '#2c3e5c');
    for (const [x, y] of [[44, 66], [58, 66], [66, 62], [80, 62]]) P.set(x, y, rgb(BZ[2]));
    F(P, disc(42, 52, 8), BZ, { side: 'u', depth: 5 }); F(P, disc(82, 52, 8), ST, { side: 'u', depth: 5 });
    // head: the helm, one eye shut, the braid with its rings
    head(P, 62, 34, 6.6, SK, null, { eyes: false });
    F(P, poly([[54, 32], [55, 24], [62, 21], [69, 24], [70, 32], [62, 29]]), ST, { side: 'u', depth: 3 });
    L(P, [[57, 35], [60, 35]], '#4a2818', 0.4); T.put(P, [[65, 35], [66, 35]], '#7c8ca4');
    F(P, poly([[56, 38], [68, 38], [66, 42], [58, 42]]), ST, { side: 'u', depth: 2 });
    F(P, path([[62, 40], [62, 54], [60, 70]], 2.6, 1.4), ST, { side: 'r', depth: 2, tex: 0.3, ts: [1, 2] });
    for (const y of [50, 60]) L(P, [[59.5, y], [64, y]], BZ[2], 0.6);
    return P.done();
  };

  // ---------------------------------------------------------------- SAINT (Cup 2, every pot)
  // Design: tall and slim, a long split black coat lined in wine, a band over her eyes, white hair tied high falling to her calves; she stands inside
  // a crescent moonblade as tall as she is and never lifts it. Doing: the band is off and the full moon is rising behind the crescent.
  CARDART.xSaint = () => {
    const P = K.pic(), CT = ['#05060e', '#0d1022', '#1c2244', '#30386a'], WN = ['#240818', '#4a1230', '#8e2f4c', '#b04a66'], HR = ['#8a7e7a', '#dccfc8', '#f0e8e0', '#fffaf2'], SK = ['#8a7470', '#c4aea8', '#ecd9d2', '#fff4ee'], MN = ['#a8987a', '#eddcc4', '#fffbea', '#ffffff'];
    T.scene(P, { sky: ['#020206', '#06081a', '#0c1030', '#182048', '#28306a', '#40488a'], hy: 94, sun: [62, 44, 30], sunC: ['#f8eedc', '#e0d4bc'], glow: 0.6, reach: 70 });
    // the crescent she stands in
    const cres = cut(disc(62, 50, 38), disc(74, 44, 34));
    T.glow(P, 40, 60, 30, '#fffbea', 0.5); K.fill(P, cres, sh(MN, { side: 'r', depth: 6, fall: 0.4, rim: ['#ffffff'], out: '#a8987a' }));
    // hair falling to her calves behind her
    F(P, poly([[58, 22], [66, 22], [70, 50], [68, 84], [62, 88], [58, 70], [56, 40]]), HR, { side: 'l', depth: 5, tex: 0.2, ts: [1, 4] });
    // coat, split on the wine
    F(P, poly([[50, 94], [52, 50], [56, 36], [68, 36], [72, 50], [76, 94]]), CT, { side: 'r', depth: 8 });
    F(P, poly([[60, 60], [66, 60], [70, 94], [58, 94]]), WN, { side: 'l', depth: 4 });
    L(P, [[56, 40], [52, 56], [56, 64]], CT[2], 2); D(P, 56, 64, 1.8, SK[2]); L(P, [[68, 40], [72, 56], [68, 64]], CT[2], 2); D(P, 68, 64, 1.8, SK[2]);
    // face, the band, the tie on top
    head(P, 62, 28, 4.8, SK, HR, { eyes: false });
    T.flat(P, poly([[56, 27], [68, 27], [68, 30], [56, 30]]), '#e0b46c'); L(P, [[56, 28.5], [68, 28.5]], '#fff0c0', 0.3);
    F(P, path([[62, 22], [64, 14], [70, 10]], 2, 1), HR, { side: 'u', depth: 2 });
    T.specks(P, 30, ['#fffbea', '#e0d4bc', '#ffffff'], 5);
    return P.done();
  };

  // ---------------------------------------------------------------- NOBODY (Leaf 4, Miser, it's mine)
  // Design: a smaller traveller who slouches, a long dark coat with the collar up over his mouth, dark hair over one eye, both hands in his pockets,
  // something long wrapped in old cloth on his back; the eye half asleep, that opens teal just before the real kick. Doing: nothing at all, and the
  // eye has just opened.
  CARDART.xNobody = () => {
    const P = K.pic(), CT = ['#06060a', '#15151f', '#272836', '#3e4052', '#5c6078'], HR = ['#14162a', '#31344a', '#5a6080', '#8088a8'], SK = ['#4a3028', '#a8786a', '#dcae94', '#f4d0bc'], WR = ['#3a342c', '#746a5e', '#a09482', '#c8bda8'];
    T.scene(P, { sky: ['#020607', '#041012', '#081e20', '#0e3232', '#1a5450', '#3a8c80'], hy: 80, sun: [96, 74, 10], sunC: ['#cfeee4', '#8ccab8'], glow: 0.3, reach: 70, ground: ['#020406', '#06100e', '#0a1a18'], gbase: 0.7 });
    // the wrapped thing on his back, across
    F(P, path([[36, 30], [86, 70]], 3.6, 3), WR, { side: 'u', depth: 3, tex: 0.25, ts: [2, 1] });
    for (let i = 0; i < 6; i++) L(P, [[40 + i * 8, 31 + i * 6.4], [43 + i * 8, 36 + i * 6.4]], WR[0], 0.4);
    // the coat, the slouch, hands in pockets
    F(P, poly([[44, 94], [44, 62], [48, 44], [58, 38], [72, 40], [78, 56], [80, 94]]), CT, { side: 'r', depth: 10, tex: 0.05 });
    L(P, [[50, 54], [48, 66], [52, 70]], CT[3], 1.4); L(P, [[74, 54], [76, 66], [72, 70]], CT[3], 1.4);
    T.flat(P, poly([[48, 70], [54, 70], [53, 73], [49, 73]]), CT[0]); T.flat(P, poly([[70, 70], [76, 70], [75, 73], [71, 73]]), CT[0]);
    // the collar up, the head tipped, the hair over one eye
    head(P, 62, 30, 5.2, SK, HR, { eyes: false, cap: [[55, 32], [56, 24], [62, 22], [69, 24], [70, 28], [66, 27], [62, 34], [60, 28], [57, 30]] });
    F(P, poly([[54, 30], [58, 36], [70, 36], [72, 30], [70, 42], [56, 42]]), CT, { side: 'u', depth: 3 });
    T.glow(P, 66, 31, 6, '#58e8b4', 0.9); P.set(66, 31, rgb('#58e8b4')); P.set(67, 31, rgb('#f0fff8'));
    T.specks(P, 8, ['#58e8b4'], 4, 50, 20, 80, 40);
    return P.done();
  };

  // ---------------------------------------------------------------- TWO AS ONE (Cup 2, also cuts)
  // Design: one person split down the middle, his half and hers: his the violet cloak, the steel hand, the rose eye; hers the dark coat, the bare
  // hand, the white hair, the gold band; her crescent in front and his wing behind close round them into a full moon.
  CARDART.xAsOne = () => {
    const P = K.pic(), CL = ['#120a18', '#2b1d38', '#40304e', '#56406a'], CT = ['#05060e', '#0d1022', '#1c2244', '#30386a'], HRd = ['#0e1020', '#2b3154', '#4a5480'], HRw = ['#8a7e7a', '#dccfc8', '#f0e8e0', '#fffaf2'], MN = ['#a8987a', '#eddcc4', '#fffbea', '#ffffff'];
    T.scene(P, { sky: ['#020206', '#05050b', '#0c0c1a', '#1f2238', '#2c3048', '#434d7a'], hy: 94, sun: [62, 44, 0], glow: 0.3, reach: 60 });
    // the full moon they make: wing on his side, crescent on hers
    T.glow(P, 62, 44, 46, '#ffe4b4', 0.5);
    K.fill(P, both(disc(62, 44, 40), poly([[0, 0], [62, 0], [62, 94], [0, 94]])), sh(['#06041a', '#1c1748', '#2c2460', '#553178'], { side: 'r', depth: 16, rim: ['#8a70c0'], out: '#06041a' }));
    for (let i = 0; i < 18; i++) { const x = 24 + hash(i, 1, 4) * 36 | 0, y = 8 + hash(i, 2, 4) * 72 | 0; if (Math.hypot(x - 62, y - 44) < 38) P.set(x, y, rgb('#fff3de')); }
    K.fill(P, cut(both(disc(62, 44, 40), poly([[62, 0], [124, 0], [124, 94], [62, 94]])), disc(62, 44, 32)), sh(MN, { side: 'l', depth: 5, rim: ['#ffffff'], out: '#a8987a' }));
    // the body, split
    F(P, poly([[42, 94], [46, 54], [52, 40], [62, 38], [62, 94]]), CL, { side: 'l', depth: 8 });
    F(P, poly([[62, 94], [62, 38], [72, 40], [78, 54], [82, 94]]), CT, { side: 'r', depth: 8 });
    L(P, [[62, 38], [62, 94]], '#fff3de', 0.3);
    D(P, 46, 62, 2.4, '#8f9cc0'); D(P, 78, 62, 2, '#ecd9d2');
    // the head, split: his hair and rose eye, her white hair and gold band
    F(P, poly([[54, 22], [62, 20], [62, 44], [52, 42]]), HRd, { side: 'l', depth: 3, tex: 0.2, ts: [1, 3] });
    F(P, poly([[62, 20], [70, 22], [74, 50], [62, 46]]), HRw, { side: 'r', depth: 3, tex: 0.2, ts: [1, 3] });
    F(P, both(disc(62, 28, 5.2), poly([[0, 0], [62, 0], [62, 94], [0, 94]])), ['#4a3e48', '#8a7a86', '#b8a8b4', '#dccce0'], { side: 'l', depth: 4 });
    F(P, both(disc(62, 28, 5.2), poly([[62, 0], [124, 0], [124, 94], [62, 94]])), ['#8a7470', '#c4aea8', '#ecd9d2', '#fff4ee'], { side: 'r', depth: 4 });
    F(P, poly([[56, 30], [62, 30], [62, 36], [56, 36]]), CL, { side: 'u', depth: 2 });
    T.glow(P, 59, 27, 4, '#f58aa0', 0.9); P.set(59, 27, rgb('#f58aa0'));
    T.flat(P, poly([[62, 26], [68, 26], [68, 28], [62, 28]]), '#e0b46c');
    return P.done();
  };
  // ==== batch 4: the rest of the elites ====

  // ---------------------------------------------------------------- ASH MOTHER (Cup 4, the copies take the cuts)
  // Design: a jackal the size of a horse, long and low, a long wedge head with a pale ash mask, the near ear torn half away, ember eyes, a ruff of
  // ash, three long plumes of ash for tails lit at the tips; her copies are plain grey ash, eyes dark, coming apart at the back. Doing: Three of Her:
  // she stands in front, and the two copies she has shed stand up behind her.
  CARDART.xAshMother = () => {
    const P = K.pic(), HD = ['#040405', '#16151b', '#26242e', '#363240', '#4e4858'], MK = ['#5a5448', '#8a8270', '#b6ad9c', '#dcd4c0', '#f4eee0'], CP = ['#0c0b0c', '#1c1a1c', '#2c2a2c', '#3e3c3e', '#5a585a'];
    T.scene(P, { sky: ['#0a0808', '#1c1414', '#3a2422', '#5e3a30', '#8a5a44', '#c08a68'], hy: 78, sun: [30, 80, 0], glow: 0.4, reach: 60, ground: ['#060404', '#140c0a', '#2a1a14'], gbase: 0.6 });
    // one hound: body, legs, head facing left; the plumes; ext = 'real' gets the mask, the eyes, the torn ear, the lit tips
    const hound = (ox, oy, k, R, real) => { const X = x => ox + x * k, Y = y => oy + y * k;
      for (let i = 0; i < (real ? 3 : 1); i++) { F(P, path([[X(34), Y(-4)], [X(46), Y(-14 + i * 6)], [X(58), Y(-26 + i * 9)]], 3 * k, 1 * k), real ? MK : CP, { side: 'u', depth: 3, tex: 0.3 }); if (real) T.glow(P, X(58), Y(-26 + i * 9), 4 * k, '#ff9a38', 0.9); }
      for (const [x0, x1] of [[2, -2], [8, 10], [26, 22], [32, 36]]) F(P, path([[X(x0), Y(4)], [X(x1), Y(18)]], 2 * k, 1.4 * k), R, { side: 'r', depth: 2 });
      F(P, join(disc(X(8), Y(0), 7 * k), disc(X(28), Y(0), 6.4 * k), poly([[X(8), Y(-7)], [X(28), Y(-6)], [X(28), Y(6)], [X(8), Y(7)]])), R, { side: 'u', depth: 8 * k, tex: real ? 0.06 : 0.3 });
      F(P, poly([[X(4), Y(-8)], [X(10), Y(-12)], [X(18), Y(-8)], [X(10), Y(-4)]]), real ? MK : CP, { side: 'u', depth: 3, tex: 0.4 });
      F(P, poly([[X(4), Y(-6)], [X(-6), Y(-10)], [X(-18), Y(-4)], [X(-16), Y(-1)], [X(-4), Y(0)]]), R, { side: 'u', depth: 4 });
      if (real) F(P, poly([[X(-2), Y(-8)], [X(-16), Y(-4)], [X(-14), Y(-2)], [X(-2), Y(-3)]]), MK, { side: 'u', depth: 3 });
      F(P, poly([[X(0), Y(-8)], [X(2), Y(real ? -14 : -18)], [X(4), Y(-8)]]), R, { side: 'r', depth: 2 }); F(P, poly([[X(-4), Y(-8)], [X(-3), Y(-18)], [X(-1), Y(-8)]]), R, { side: 'r', depth: 2 });
      if (real) { T.glow(P, X(-5), Y(-6), 4, '#ff6a1c', 0.9); T.put(P, [[Math.round(X(-6)), Math.round(Y(-6))], [Math.round(X(-5)), Math.round(Y(-6))]], '#ffd070'); } else T.put(P, [[Math.round(X(-6)), Math.round(Y(-6))]], '#0c0b0c'); };
    hound(76, 34, 0.7, CP, false); hound(98, 46, 0.7, CP, false);
    T.flat(P, poly([[18, 80], [70, 80], [64, 84], [22, 84]]), '#060404');
    hound(32, 60, 1, HD, true);
    T.specks(P, 30, ['#b6ad9c', '#dcd4c0', '#ff9a38'], 7, 0, 0, 124, 80);
    return P.done();
  };

  // ---------------------------------------------------------------- ASH PAINTER (Blade 2, the painted line)
  // Design: one of the ash people, very tall and thin, a square mask of fired clay, a frame on his back with a crossbar and three painted cloths (a
  // bird, a horse, a bull), a brush as long as a spear with a smouldering head, a pot of embers at his hip, a dark robe. Doing: drawing the line of
  // fire that joins two of you, right across the sky.
  CARDART.xPainter = () => {
    const P = K.pic(), RB = ['#050406', '#09080b', '#17141a', '#2a252d', '#3e3640'], CY = ['#3e2a22', '#7c563f', '#b58c6c', '#e2c4a2'], CLO = ['#2a1c10', '#47321f', '#9a7850', '#c4a478'], FI = ['#d8480c', '#ff8a24', '#ffc860', '#fff2c0'];
    T.scene(P, { sky: ['#0a0808', '#1c1414', '#3a2422', '#5e3a30', '#8a5a44', '#c08a68'], hy: 84, sun: [62, 84, 0], glow: 0.3, reach: 60, ground: ['#060404', '#140c0a', '#2a1a14'], gbase: 0.6 });
    // the line, wet fire, from one mark to the other
    const line = [[8, 60], [24, 34], [46, 20], [64, 22]]; T.glow(P, 34, 30, 26, '#ff8a24', 0.5); L(P, line, FI[0], 2.2, 1.2); L(P, line, FI[1], 1.2, 0.7); L(P, line, FI[3], 0.4);
    for (const [x, y] of [[8, 60]]) { T.glow(P, x, y, 7, '#ffc860', 0.9); D(P, x, y, 2, FI[3]); }
    // the frame on his back, the three cloths
    L(P, [[76, 12], [112, 12]], '#3e2a1a', 0.8); L(P, [[94, 12], [94, 60]], '#3e2a1a', 0.8);
    [[78, 'bird'], [90, 'horse'], [102, 'bull']].forEach(([x, w]) => { F(P, poly([[x, 13], [x + 9, 13], [x + 10, 34], [x + 6, 31], [x + 4, 36], [x - 1, 32]]), CLO, { side: 'u', depth: 4, tex: 0.2 });
      const c = FI[1]; if (w === 'bird') L(P, [[x + 2, 22], [x + 4.5, 20], [x + 7, 22]], c, 0.5); else if (w === 'horse') { L(P, [[x + 2, 24], [x + 7, 24], [x + 8, 20]], c, 0.6); L(P, [[x + 3, 24], [x + 3, 27]], c, 0.4); L(P, [[x + 6, 24], [x + 6, 27]], c, 0.4); } else { D(P, x + 4.5, 24, 2.4, c); L(P, [[x + 2.5, 21], [x + 1.5, 19]], c, 0.4); L(P, [[x + 6.5, 21], [x + 7.5, 19]], c, 0.4); } });
    // the robe, tall and thin, the pot of embers
    F(P, poly([[76, 94], [80, 40], [86, 30], [102, 30], [106, 40], [108, 94]]), RB, { side: 'r', depth: 9, tex: 0.08, ts: [1, 4] });
    F(P, disc(104, 72, 5), ['#1a100c', '#3e2a22', '#5a3e30', '#7c563f'], { side: 'u', depth: 4 }); T.glow(P, 104, 68, 6, '#ff8a24', 0.8); T.put(P, [[102, 68], [105, 67]], FI[2]);
    // the arm out along the brush, the brush's burning head where the line begins
    F(P, path([[84, 38], [74, 34], [68, 28]], 2.4, 2), RB, { side: 'u', depth: 2 }); D(P, 68, 28, 2, CY[2]);
    L(P, [[80, 40], [64, 22]], '#3e220e', 0.8); T.glow(P, 64, 22, 8, '#ff8a24', 0.9); D(P, 64, 22, 2.4, FI[1]); P.set(64, 21, rgb(FI[3]));
    // the square clay mask
    F(P, poly([[88, 14], [100, 14], [100, 30], [88, 30]]), CY, { side: 'r', depth: 5, tex: 0.12 });
    T.flat(P, poly([[90, 20], [93, 20], [93, 21], [90, 21]]), '#1a0c08'); T.flat(P, poly([[95, 20], [98, 20], [98, 21], [95, 21]]), '#1a0c08'); L(P, [[92, 26], [96, 26]], '#3e2a22', 0.35);
    T.specks(P, 20, ['#c08a68', '#ff8a24'], 3, 0, 0, 124, 84);
    return P.done();
  };

  // ---------------------------------------------------------------- STORM DANCER (Leaf 3, turns the wind)
  // Design: a slim dancer of the storm rites: a kite folded on her back like swept wings, a high bun with a long pin, a fitted high-collared jacket,
  // wide trousers gathered over little bells, ribbons from the wrists, two steel war fans as wide as her arms with white-blue edges. Doing: the kite
  // open, in the air, the fans spread, the wind turning round her.
  CARDART.xDancer = () => {
    const P = K.pic(), SJ = ['#05060a', '#0e1018', '#1e2230', '#2e3448', '#46557c'], KT = ['#0c1018', '#1c2232', '#2e3850', '#46557c'], SK = ['#2a1e1e', '#3a2a2c', '#7c5c52', '#a88070'], FS = ['#1a2030', '#3a4258', '#6e7c98', '#a8c8ff'];
    T.scene(P, { sky: ['#05070c', '#0c1220', '#182236', '#2a3a54', '#46607c', '#7a98b0'], hy: 94, sun: [62, 40, 0], glow: 0.3, reach: 60, band: 0.06 });
    for (let i = 0; i < 5; i++) { const y = 14 + i * 16; L(P, [[0, y + 6], [30, y], [60, y + 4], [94, y - 2], [124, y + 2]], '#2a3a54', 0.4); }
    // the kite, open into wings
    for (const s of [-1, 1]) { const X = x => 62 + s * x; F(P, poly([[X(4), 34], [X(46), 10], [X(56), 16], [X(40), 30], [X(48), 38], [X(12), 46]]), KT, { side: 'u', depth: 8, rim: ['#7484ac'] }); L(P, [[X(4), 36], [X(56), 16]], '#7484ac', 0.4); L(P, [[X(4), 38], [X(48), 38]], '#46557c', 0.4); }
    // the bolt that pulls a fan back along its wire
    L(P, [[30, 62], [46, 56], [54, 58]], '#5a96e0', 0.5);
    // body: jacket, sash, wide trousers kicked out, bells
    F(P, poly([[54, 40], [70, 40], [72, 58], [52, 58]]), SJ, { side: 'r', depth: 6 }); T.flat(P, poly([[52, 56], [72, 56], [72, 60], [52, 60]]), '#46557c');
    F(P, poly([[52, 58], [62, 58], [54, 76], [40, 84], [38, 78]]), SJ, { side: 'u', depth: 5 }); F(P, poly([[62, 58], [72, 58], [80, 72], [86, 86], [76, 84]]), SJ, { side: 'u', depth: 5 });
    for (const [x, y] of [[39, 82], [84, 86]]) { D(P, x, y, 1.4, '#e0b46c'); }
    // arms out, the two fans open as half-moons with bright edges
    for (const [s, fx, fy] of [[-1, 30, 50], [1, 94, 48]]) { F(P, path([[62 + s * 8, 44], [fx - s * 4, fy]], 2, 1.6), SJ, { side: 'u', depth: 2 });
      const fan = both(disc(fx, fy, 14), poly(s < 0 ? [[fx, fy], [fx - 14, fy - 14], [fx - 14, fy + 10]] : [[fx, fy], [fx + 14, fy - 14], [fx + 14, fy + 10]]));
      K.fill(P, fan, sh(FS, { side: s < 0 ? 'l' : 'r', depth: 4, rim: ['#ffffff', '#e8f2ff'], out: '#1a2030' })); for (let k = 0; k < 4; k++) L(P, [[fx, fy], [fx + s * 12, fy - 10 + k * 6]], '#2e3448', 0.3);
      T.glow(P, fx + s * 8, fy - 2, 10, '#a8c8ff', 0.5); L(P, [[62 + s * 10, 46], [62 + s * 20, 60], [62 + s * 16, 70]], '#7484ac', 0.4); }
    // head: the high collar, the bun and its pin
    head(P, 62, 33, 4.6, SK, ['#05050a', '#151626', '#343850'], { eyes: '#e8f2ff' });
    D(P, 62, 25, 3, '#151626'); L(P, [[56, 26], [70, 23]], '#e0b46c', 0.4);
    T.flat(P, poly([[57, 37], [67, 37], [66, 41], [58, 41]]), '#2e3448');
    return P.done();
  };

  // ---------------------------------------------------------------- DIVER (Stone 3, +2 into a losing pot)
  // Design: a riveted iron barrel of a diving suit tipped forward, a domed helmet with lit amber windows, brass bands and valves, lead boots, big
  // pincer claws, a hose as thick as an arm rising out of the picture. Doing: lifted, hanging off his own taut hose, swinging through on the pass.
  CARDART.xDiver = () => {
    const P = K.pic(), PL = ['#05060a', '#0a0c12', '#262c3a', '#4c566c', '#98a6c0'], BR = ['#3a2208', '#8c5418', '#cc8c30', '#ffe49c'], LD = ['#1a1c24', '#50566a', '#9aa2b8'];
    T.scene(P, { sky: ['#020608', '#04101a', '#081e2e', '#0e3246', '#1a4e64', '#3a7a8c'], hy: 94, sun: [62, 0, 0], glow: 0.34, reach: 60 });
    // the arc of the swing, and drops thrown off it
    for (let a = 200; a <= 340; a += 3) { const x = 62 + Math.cos(a * Math.PI / 180) * 60, y = -10 - Math.sin(a * Math.PI / 180) * 70; if ((a / 3 | 0) % 3) P.set(Math.round(x), Math.round(y), rgb('#1a4e64')); }
    for (const [x, y] of [[20, 70], [26, 78], [14, 62], [106, 66]]) D(P, x, y, 1, '#5aa4dc');
    // the hose, taut, out of the top of the frame
    F(P, path([[88, 0], [72, 30]], 3, 3), LD, { side: 'r', depth: 3 }); for (let i = 0; i < 6; i++) L(P, [[87 - i * 2.6, 3 + i * 5], [90 - i * 2.6, 4 + i * 5]], LD[0], 0.4);
    // the suit, tipped, swinging
    F(P, poly([[44, 44], [76, 34], [90, 64], [58, 80]]), PL, { side: 'u', depth: 14, tex: 0.05 });
    for (const [a, b] of [[[48, 52], [80, 42]], [[54, 66], [86, 56]]]) { L(P, [a, b], BR[1], 1); L(P, [a, b], BR[2], 0.4); }
    for (let i = 0; i < 6; i++) P.set(50 + i * 6, 49 - i * 2, rgb('#a4a8ba'));
    // claws, boots
    F(P, path([[48, 60], [34, 66], [26, 60]], 3, 2.4), PL, { side: 'u', depth: 3 }); for (const d of [-3, 3]) F(P, poly([[26, 60], [18, 60 + d], [22, 62 + d * 0.4]]), PL, { side: 'u', depth: 2 });
    F(P, path([[66, 78], [62, 88]], 4, 4), LD, { side: 'u', depth: 3 }); F(P, path([[80, 72], [84, 84]], 4, 4), LD, { side: 'u', depth: 3 });
    // the dome and its lit windows
    F(P, disc(66, 32, 11), BR, { side: 'u', depth: 8 }); F(P, disc(66, 32, 8.4), PL, { side: 'u', depth: 6 });
    for (const [x, y, r] of [[62, 32, 3.2], [71, 29, 2], [69, 37, 2]]) { T.glow(P, x, y, r + 5, '#ffc450', 0.8); D(P, x, y, r, '#e06818'); D(P, x - 0.4, y - 0.4, r - 1, '#ffc450'); P.set(Math.round(x - 1), Math.round(y - 1), rgb('#fff6d0')); }
    T.specks(P, 14, ['#3a7a8c', '#5aa4dc'], 21, 0, 0, 124, 94);
    return P.done();
  };

  // ---------------------------------------------------------------- CLOUD EEL (Leaf 4, Gust)
  // Design: far longer than the screen, hanging from the cloud line: a long hooked jaw on a long neck, whiskers, a frill of thin rays down its back,
  // loops of body behind. Doing: the charge runs its length: the light has reached the head, and its ribs show through the skin all the way down.
  CARDART.xEel = () => {
    const P = K.pic(), BK = ['#060a12', '#0e1624', '#24354c', '#3d5670', '#86aabf'], BL = ['#1a2230', '#3a4a5c', '#8fa6b2'];
    T.scene(P, { sky: ['#05070c', '#0c1220', '#182236', '#2a3a54', '#46607c', '#7a98b0'], hy: 94, sun: [40, 60, 0], glow: 0.3, reach: 60 });
    // the cloud line it hangs from
    for (let x = -6; x < 130; x += 11) F(P, disc(x, 6 + (x * 7 % 5), 11), ['#0c1220', '#182236', '#2a3a54', '#46607c'], { side: 'd', depth: 8, rim: null, out: null });
    // the body: down from the cloud, a loop, down to the head
    const body = [[104, 12], [110, 34], [96, 52], [74, 46], [76, 28], [62, 22], [46, 34], [38, 54], [30, 66]];
    F(P, path(body, 5.6, 4.4), BK, { side: 'u', depth: 5, tex: 0.06 });
    for (let i = 0; i + 1 < body.length; i++) { const [a, b] = [body[i], body[i + 1]]; for (let t = 0.2; t < 1; t += 0.3) { const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; T.glow(P, x, y, 4, '#3f92e6', 0.5); P.set(Math.round(x), Math.round(y), rgb(i > 4 ? '#d6f4ff' : '#8ad2ff')); } }
    for (let i = 1; i < body.length - 1; i += 1) { const [x, y] = body[i]; L(P, [[x, y - 5], [x + 2, y - 10]], '#3a6f80', 0.4); }
    // the head: long muzzle, the hooked lower jaw open, whiskers
    F(P, poly([[34, 62], [22, 66], [10, 74], [8, 78], [24, 76], [34, 70]]), BK, { side: 'u', depth: 4 });
    F(P, poly([[30, 70], [18, 80], [8, 84], [6, 80], [12, 82], [24, 74]]), BL, { side: 'u', depth: 3 });
    for (let x = 12; x < 28; x += 3) T.flat(P, poly([[x, 76], [x + 1.4, 76], [x + 0.7, 79]]), '#e4f0f2');
    T.flat(P, poly([[10, 78], [28, 74], [24, 76], [12, 81]]), '#1e1230');
    L(P, [[20, 68], [8, 60], [2, 62]], '#86aabf', 0.3); L(P, [[22, 70], [12, 66], [4, 70]], '#86aabf', 0.3);
    T.glow(P, 26, 66, 5, '#8ad2ff', 0.9); T.put(P, [[26, 66], [27, 66]], '#d6f4ff');
    T.glow(P, 16, 80, 12, '#3f92e6', 0.6);
    return P.done();
  };

  // ---------------------------------------------------------------- GLUTTON (Cup 4, Glean)
  // Design: an old hound grown as big as a cart that can no longer stand and drags itself by its front paws; a belly worn so thin that a fire, and
  // every ember it has swallowed, shows through it, crossed by veins; a crest of quills, a big jaw and a long tongue, pale claws. Doing: Second
  // Helping: mouth wide for the embers coming down into it, the belly lighting the boards.
  CARDART.xGlutton = () => {
    const P = K.pic(), HD = ['#040306', '#08070b', '#1a1620', '#2c2532', '#4a4054', '#6c6072'], BF = ['#3a120a', '#a83408', '#f07818', '#ffc450', '#fff2b8'], CW = ['#6a5c4a', '#a89880', '#e0d4bc'];
    T.scene(P, { sky: ['#060404', '#140a08', '#24120c', '#3a1a0e', '#5a2a12', '#8a4418'], hy: 76, sun: [62, 80, 0], glow: 0.5, reach: 70, ground: ['#0a0604', '#1a0e08', '#2a1a0e', '#4a2a14'], gbase: 0.7 });
    T.glow(P, 70, 70, 46, '#f07818', 0.7);
    // the belly, sprawled, and what shows through it
    F(P, join(disc(74, 66, 24), poly([[48, 62], [100, 56], [112, 80], [44, 84]])), HD, { side: 'u', depth: 10, tex: 0.08 });
    K.fill(P, disc(76, 72, 16), sh(BF, { side: 'd', base: 0.95, depth: 14, fall: 0.6, rim: ['#5c1e0c'], out: '#3a120a' }));
    for (const v of [[[62, 66], [72, 74], [70, 84]], [[88, 64], [82, 74], [90, 82]], [[76, 58], [78, 70]]]) L(P, v, '#5c1e0c', 0.35);
    for (let i = 0; i < 9; i++) { const x = 66 + hash(i, 1, 3) * 22, y = 64 + hash(i, 2, 3) * 16; D(P, x, y, 1.2, '#fff2b8'); }
    // quills along the back
    for (let i = 0; i < 12; i++) { const x = 56 + i * 4.4, y = 48 + Math.abs(i - 5) * 1.2; F(P, path([[x, y], [x + 3, y - 10 + (i % 2) * 3]], 1.2, 0.3), CW, { side: 'u', depth: 1 }); }
    // front paws dragging, claws in the boards
    for (const x of [30, 52]) { F(P, path([[x + 14, 66], [x + 2, 78], [x, 84]], 4.4, 3.6), HD, { side: 'u', depth: 4 }); for (let k = 0; k < 3; k++) L(P, [[x - 1 + k * 2.4, 84], [x - 3 + k * 2.4, 88]], CW[2], 0.6); }
    // the head, jaw wide up at the falling embers, the tongue out
    F(P, poly([[46, 56], [30, 40], [18, 42], [10, 54], [24, 60], [40, 64]]), HD, { side: 'u', depth: 6 });
    F(P, poly([[22, 44], [10, 30], [4, 34], [14, 48]]), HD, { side: 'u', depth: 4 });
    T.flat(P, poly([[12, 34], [24, 44], [14, 52], [8, 44]]), '#b04828'); T.glow(P, 14, 42, 8, '#ffa860', 0.6);
    for (const [x, y] of [[13, 36], [16, 39], [19, 42], [10, 46], [12, 49]]) T.flat(P, poly([[x, y], [x + 1.4, y], [x + 0.7, y + 2]]), '#f0e8d4');
    F(P, path([[14, 50], [10, 60], [16, 70], [12, 78]], 2.2, 1.6), ['#5a1408', '#a83018', '#f07030', '#ffa860'], { side: 'u', depth: 2 });
    T.glow(P, 28, 46, 4, '#ffc450', 0.9); P.set(28, 46, rgb('#ffc450'));
    for (const [x, y] of [[8, 14], [12, 22], [6, 6]]) { T.glow(P, x, y, 5, '#f07818', 0.8); D(P, x, y, 1.6, '#ffc450'); }
    return P.done();
  };

  // ---------------------------------------------------------------- HOARD KEEPER (Stone 4, Guard)
  // Design: a low, heavy, dragon-blooded digger under a shell of coins, burnt crust and dead men's swords fused into one lump; a narrow, long, flat
  // horned skull with gold leaf burnt into its brow, one long gold slit eye, digger's claws, melted gold in its throat. Doing: Coin Toss: it heaves
  // a fistful of the hoard up into the air; some of it is treasure, some of it is blades.
  CARDART.xHoard = () => {
    const P = K.pic(), HD = ['#0c0908', '#1a1311', '#2c201a', '#423128', '#6a5444', '#a98a70'], CR = ['#140e0c', '#281d18', '#3e2e22', '#5f4632'], GD = ['#3a2408', '#664211', '#9d6c1d', '#d8a43a', '#ffe596'], SW = ['#20242a', '#48515b', '#b4bec2', '#e8f0f2'];
    T.scene(P, { sky: ['#0a0603', '#1c1006', '#3a220a', '#5e3a10', '#8a5a1a', '#c08a30'], hy: 80, sun: [40, 30, 0], glow: 0.4, reach: 60, ground: ['#0a0604', '#1a1006', '#3a2a0e'], gbase: 0.7 });
    // swords fused into the shell, standing out of it
    for (const [x, y, a] of [[58, 34, -0.5], [72, 28, -0.2], [86, 30, 0.2], [100, 38, 0.5], [110, 48, 0.8]]) { const x1 = x + Math.sin(a) * 16, y1 = y - Math.cos(a) * 16; F(P, path([[x, y], [x1, y1]], 1.6, 0.4), SW, { side: 'u', depth: 1 }); L(P, [[x - Math.cos(a) * 3, y - Math.sin(a) * 3], [x + Math.cos(a) * 3, y + Math.sin(a) * 3]], '#664211', 0.6); }
    // the shell of coins and crust
    F(P, join(disc(84, 54, 24), poly([[56, 60], [112, 56], [120, 78], [52, 80]])), CR, { side: 'u', depth: 12, tex: 0.2 });
    for (let i = 0; i < 70; i++) { const x = 60 + hash(i, 1, 8) * 58, y = 34 + hash(i, 2, 8) * 40; if (Math.hypot(x - 84, y - 54) < 23) { D(P, x, y, 1.6, GD[2 + (i % 3)]); P.set(Math.round(x - 0.5), Math.round(y - 0.5), rgb(GD[4])); } }
    // legs, claws
    F(P, path([[60, 70], [48, 80], [44, 86]], 4, 3.4), HD, { side: 'u', depth: 4 }); for (let k = 0; k < 4; k++) L(P, [[44, 86], [38 + k * 2.4, 90]], '#f0e2c4', 0.6);
    F(P, path([[104, 74], [108, 86]], 4.4, 4), HD, { side: 'u', depth: 3 });
    // the long flat horned head, the gold in the brow, the gold slit eye, the melt in its throat
    F(P, poly([[64, 60], [40, 56], [16, 62], [10, 66], [22, 70], [52, 70]]), HD, { side: 'u', depth: 5 });
    F(P, path([[46, 57], [58, 48], [66, 46]], 2, 0.6), ['#4a3a2a', '#8d7258', '#cbb08a', '#f0e2c4'], { side: 'u', depth: 2 });
    T.flat(P, poly([[22, 61], [44, 58], [42, 60], [24, 63]]), GD[3]);
    T.glow(P, 34, 62, 5, '#ffe596', 0.8); L(P, [[31, 62.5], [37, 62]], '#ffe596', 0.4);
    T.glow(P, 18, 68, 6, '#ffb13c', 0.9); T.flat(P, poly([[12, 67], [24, 67], [20, 70], [14, 70]]), '#e8741a'); P.set(16, 68, rgb('#fffbe0'));
    // the toss: coins and one blade up in the air
    T.glow(P, 26, 20, 18, '#d8a43a', 0.4);
    for (const [x, y] of [[18, 12], [30, 8], [24, 26], [38, 18], [14, 30], [34, 32]]) { D(P, x, y, 2, GD[3]); P.set(x - 1, y - 1, rgb(GD[4])); }
    F(P, path([[40, 6], [50, 14]], 1.4, 0.3), SW, { side: 'u', depth: 1 });
    return P.done();
  };

  // ---------------------------------------------------------------- SCALED LANCER (Blade 4, the second cut)
  // Design: a lithe ash-person knight, armour of shed dragon scales in overlapping rows over a burnt coat, big spiked three-scale pauldrons, a helm
  // made from a young dragon's skull with horns swept back, a long plain clay mask with one crack under it, a red-brown mane, a long black lance
  // with a hollow leaf-shaped head, three glass vials of dragon's breath on the belt. Doing: the Jump: coming down out of the sky lance first.
  CARDART.xLancer = () => {
    const P = K.pic(), SC = ['#200c08', '#481d18', '#743626', '#9c5034', '#dc9a66'], CT = ['#0c0b0e', '#1b191e', '#2a272c', '#3d373d'], CY = ['#4a3226', '#8a6248', '#b89474', '#e0c6a4'], BN = ['#3a2c22', '#6c5446', '#a8927a', '#dcc8a4'], MN = ['#3a1008', '#6a2416', '#9a4422', '#c96c34'];
    T.scene(P, { sky: ['#120d0e', '#2a180c', '#6a3a14', '#a8641c', '#e09a34', '#ffc062'], hy: 84, sun: [104, 20, 14], glow: 0.5, reach: 80, ground: ['#0a0604', '#1a1008', '#2a1c0e'], gbase: 0.7 });
    for (let i = 0; i < 6; i++) L(P, [[96 + i * 4, 0], [70 + i * 4, 40]], '#e09a34', 0.3);
    // legs trailing up behind, the body along the line of the dive
    F(P, path([[84, 30], [98, 16], [110, 10]], 3, 2.4), CT, { side: 'u', depth: 2 }); F(P, path([[80, 36], [100, 28], [114, 26]], 3, 2.4), CT, { side: 'u', depth: 2 });
    F(P, poly([[58, 46], [76, 24], [88, 32], [70, 54]]), CT, { side: 'u', depth: 6 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const x = 66 + c * 4.4 + r * 3.4, y = 44 - c * 4.8 + r * 3; F(P, poly([[x - 2.4, y], [x + 2.4, y], [x, y + 3]]), SC, { side: 'u', depth: 2 }); }
    for (const [x, y] of [[62, 38], [74, 46]]) for (let k = 0; k < 3; k++) F(P, poly([[x - 4 + k * 3, y], [x - 2 + k * 3, y - 6 - k], [x + k * 3, y]]), SC, { side: 'u', depth: 2 });
    for (const [x, y] of [[72, 52], [76, 50], [80, 47]]) { T.glow(P, x, y, 4, '#ff9028', 0.9); D(P, x, y, 1.4, '#ffd266'); }
    // the mane, streaming back over him from the helm
    F(P, poly([[54, 42], [68, 22], [86, 8], [96, 6], [80, 20], [92, 16], [66, 36]]), MN, { side: 'u', depth: 4, tex: 0.3 });
    // the head, leading: skull helm with horns swept back, the clay mask with its crack
    F(P, disc(54, 46, 6), BN, { side: 'u', depth: 4 });
    F(P, path([[56, 42], [66, 32], [74, 28]], 1.8, 0.5), BN, { side: 'u', depth: 2 }); F(P, path([[52, 42], [58, 30], [64, 24]], 1.8, 0.5), BN, { side: 'u', depth: 2 });
    F(P, poly([[46, 46], [54, 44], [54, 56], [48, 56]]), CY, { side: 'l', depth: 3 }); L(P, [[50, 46], [51, 50], [49, 53]], '#4a3226', 0.3); T.put(P, [[48, 49], [51, 49]], '#ffd266');
    // both hands on the lance, driving it down at you
    F(P, path([[66, 40], [52, 52], [44, 58]], 2.4, 2), CT, { side: 'u', depth: 2 }); D(P, 44, 58, 2, CY[2]);
    L(P, [[84, 22], [20, 76]], '#0c0b0e', 1.1); L(P, [[83.5, 21.5], [19.5, 75.5]], '#3a3a44', 0.35); L(P, [[40, 60], [36, 64]], BN[3], 1);
    F(P, poly([[22, 74], [16, 76], [6, 88], [12, 86], [26, 78]]), ['#20242a', '#48515b', '#b4bec2', '#e8f0f2'], { side: 'u', depth: 2 });
    T.glow(P, 10, 86, 8, '#ff9028', 0.6);
    return P.done();
  };

  // ---------------------------------------------------------------- ONE WHO FELL (Leaf 3, the echo)
  // Design: the hero's own echo, his build and his first sword, turned to face you, made of pale white-blue fire with flame licking off it; only
  // the sword and the scarf, now pure fire, are still red. Doing: Not Yet: it should have fallen, and it is getting back up.
  CARDART.xFell = () => {
    const P = K.pic(), PB = ['#101a4c', '#2c50a4', '#5c94e0', '#9ccef8', '#dcf4ff', '#ffffff'], RD = ['#601008', '#b02018', '#f05020', '#ff9c38', '#ffe08c'];
    T.scene(P, { sky: ['#020206', '#05061a', '#0a0c2a', '#101a4c', '#1c2a6a', '#2c3e8a'], hy: 80, sun: [62, 80, 0], glow: 0.5, reach: 70, ground: ['#02030a', '#060a1c', '#0c1430'], gbase: 0.7 });
    T.glow(P, 62, 52, 40, '#5c94e0', 0.7);
    // one knee down, the other foot planted, rising
    F(P, path([[56, 64], [48, 72], [50, 80]], 3.2, 2.6), PB, { side: 'u', depth: 3, base: 0.85 });
    F(P, path([[66, 64], [76, 68], [74, 80]], 3.2, 2.6), PB, { side: 'u', depth: 3, base: 0.85 });
    F(P, poly([[52, 66], [54, 44], [60, 38], [68, 38], [72, 46], [70, 66]]), PB, { side: 'u', depth: 7, base: 0.9, tex: 0.12 });
    // flame off every edge
    for (let i = 0; i < 16; i++) { const x = 50 + hash(i, 1, 2) * 24, y = 36 + hash(i, 2, 2) * 40; L(P, [[x, y], [x + (hash(i, 3, 2) - 0.5) * 4, y - 5 - hash(i, 4, 2) * 5]], i % 3 ? '#9ccef8' : '#dcf4ff', 0.6, 0.2); }
    // the arm down to the sword, its point in the ground: what holds it up
    F(P, path([[56, 44], [46, 54], [42, 60]], 2.6, 2.2), PB, { side: 'u', depth: 2, base: 0.85 });
    F(P, poly([[40, 58], [44, 58], [40, 84], [38, 84]]), RD, { side: 'r', depth: 2 }); T.flat(P, poly([[36, 57], [48, 57], [48, 59], [36, 59]]), RD[2]); T.glow(P, 42, 70, 10, '#f05020', 0.6);
    F(P, path([[68, 44], [74, 54], [72, 62]], 2.6, 2.2), PB, { side: 'u', depth: 2, base: 0.85 });
    // head lifting, the scarf of fire trailing
    F(P, disc(63, 31, 6), PB, { side: 'u', depth: 5, base: 0.95 }); T.put(P, [[61, 31], [65, 31]], '#ffffff');
    F(P, path([[62, 38], [74, 34], [88, 38], [100, 30], [110, 34]], 2.8, 0.6), RD, { side: 'u', depth: 2 }); T.glow(P, 90, 36, 12, '#f05020', 0.5);
    // embers flying back to it from everywhere
    for (const [x, y] of [[12, 20], [20, 60], [108, 64], [104, 12], [30, 10]]) { L(P, [[x, y], [x + (62 - x) * 0.12, y + (50 - y) * 0.12]], '#9ccef8', 0.3); D(P, x, y, 1.2, '#dcf4ff'); }
    return P.done();
  };

  // ---------------------------------------------------------------- ASH PILGRIM (Cup 2, Beacon)
  // Design: one of the ash people grown huge, burnt wraps to the knees, a deep hood, the lower face wrapped, two ember eyes, a rope belt with a
  // knot for every day walked, torn strips blowing back, a broad notched slab of black iron for a sword with a glowing crack down it, carried across
  // the back of his neck with both wrists hooked over it like a yoke, in a cloud of his own ash. Doing: walking toward you, the crack lit.
  CARDART.xPilgrim = () => {
    const P = K.pic(), WR = ['#0d0a09', '#241c18', '#3b3029', '#62523f', '#8a7253'], IR = ['#050506', '#22222b', '#4d4d5a', '#8a8794'], RP = ['#4a3722', '#8a6a40', '#b8945e'], CK = ['#c8400c', '#ff8a24', '#ffd070', '#fff6d8'];
    T.scene(P, { sky: ['#0a0808', '#1c1414', '#3a2422', '#5e3a30', '#8a5a44', '#c08a68'], hy: 84, sun: [62, 84, 0], glow: 0.3, reach: 60, ground: ['#060404', '#140c0a', '#2a1a14'], gbase: 0.6 });
    for (let i = 0; i < 10; i++) T.glow(P, 10 + hash(i, 1, 4) * 104, 20 + hash(i, 2, 4) * 50, 10, '#5e3a30', 0.6);
    // the strips blowing back, the body in wraps
    for (const [y, l] of [[50, 20], [58, 26], [66, 16]]) F(P, path([[80, y], [80 + l, y - 4], [84 + l, y + 2]], 1.6, 0.6), WR, { side: 'u', depth: 1 });
    F(P, poly([[36, 94], [38, 54], [44, 40], [80, 40], [86, 54], [88, 94]]), WR, { side: 'l', depth: 12, tex: 0.18, ts: [3, 1] });
    for (let y = 50; y < 94; y += 6) L(P, [[38, y], [86, y + 2]], '#584734', 0.4);
    L(P, [[40, 72], [84, 72]], RP[1], 1); for (let i = 0; i < 6; i++) { D(P, 44 + i * 2, 74 + i * 1.5, 1, RP[2]); }
    // the slab across his neck, the crack lit, the wrists over it
    F(P, poly([[4, 34], [120, 28], [120, 40], [4, 46]]), IR, { side: 'u', depth: 6, tex: 0.06 });
    for (const x of [20, 38, 104]) T.flat(P, poly([[x, 33 - x * 0.05], [x + 3, 33 - x * 0.05], [x + 1.5, 36 - x * 0.05]]), '#0c0a10');
    const crack = [[8, 40], [30, 38], [44, 41], [62, 37], [82, 39], [100, 35], [116, 36]]; T.glow(P, 62, 38, 30, '#ff8a24', 0.4); L(P, crack, CK[0], 0.9); L(P, crack, CK[2], 0.4);
    F(P, path([[44, 50], [30, 44], [24, 34]], 4, 3.4), WR, { side: 'u', depth: 3 }); F(P, path([[80, 50], [94, 44], [100, 34]], 4, 3.4), WR, { side: 'u', depth: 3 });
    // the hood, deep; the wrapped face; two eyes
    F(P, poly([[46, 34], [48, 16], [62, 8], [76, 16], [78, 34]]), WR, { side: 'u', depth: 8, tex: 0.12 });
    T.flat(P, poly([[52, 18], [72, 18], [72, 32], [52, 32]]), '#060404');
    F(P, poly([[52, 26], [72, 26], [72, 34], [52, 34]]), WR, { side: 'u', depth: 2, tex: 0.3, ts: [3, 1] });
    for (const x of [57, 67]) { T.glow(P, x, 22, 4, '#ff8a24', 0.9); P.set(x, 22, rgb('#ffe08a')); P.set(x + 1, 22, rgb('#ff8a24')); }
    T.specks(P, 60, ['#8a5a44', '#c08a68', '#3b3029'], 8);
    return P.done();
  };
}
