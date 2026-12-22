'use strict';
// PLAN 69, step 1: Ash's older sister, three looks. She is drawn on Ash's own skeleton (js/hero-gc.js), so she moves in the same
// school he does, with her own maps, colours, coat and hair. Not part of the game.
//   siA  The Wrap: the user's talk sheet (docs/look/portraits/sibling-sister-talk2.webp), hair to her jaw, the scarf worn as a wrap, the long coat
//   siB  The Long Tail: the same clothes, hair tied high, the end of it burning
//   siC  The Coat: hair loose down her back, the coat thrown over her shoulders with the arms empty; no scarf (Ash has it)
const SI_FIRE = ['#3a0f16', '#8a2a1c', '#e2662a', '#ffb04c', '#ffe6a4', '#fffbe8'];          // first light: red at the root, gold, nearly white
const siPal = o => { const P = Object.assign({}, GCH.pal, {
  soul: ['#c2501e', '#ffb04c', '#fff0c4'], edgeGlow: '#ffc27a', noSkirt: false, chars: null, R: null,
  coat: ['#07050a', '#17111c', '#281e30', '#443450', '#7a6484'], lining: ['#5a0e1a', '#a81c2c'], scarfEnds: [[1.9, 1.05, 1.7], [-1.3, 1.25, 1.9]],
}, o); delete P.chars; delete P.R; return P; };
const SI_TORSO = {
  SE: ['..kKJJJJKKk...', '.kKJJJJJJKKk..', 'kKJJKJJJKJJKk.', 'kKKJJKKJJKKJk.', '.kkKKkkKKkkGk.', '..qrkryrrgGq..', '..pqrtrlrGyq..', '...pqrrrlgGq..', '...lLLLLLyyL..', '..qrrtrrrrGq..', '..qrtrrrrrGq..', '.qrtvrrrrrGtq.', 'qrtvrrrg.gGrq.', '.gGGGgg...gGg.', '..............', '..............'],
  E: ['...kKJJJKk....', '..kKJJJJJKk...', '..KJJKJJKJKk..', '..kKKJJKKJKk..', '...kkKKkkKkG..', '...qrtvyrGy...', '...pqrtrlgG...', '....pqrrrGy...', '....lLLLLy....', '...qrtrrrGq...', '..qrtrrrrgG...', '..qrtvrrrGq...', '..gGGgg.gGg...', '..............', '..............', '..............'],
};
const SI_TORSO_BARE = {
  SE: ['...qGgsSsgG...', '..qrGgsSgGrq..', '.qrrtGgsGrrrq.', '.qrtvrGgGrtrq.', '.qrrtrrGyrrrq.', '..qrtryrrgGq..', '..pqrtrlrGyq..', '...pqrrrlgGq..', '...lLLLLLyyL..', '..kKJJKKJJKk..', '..qrkKkrrrGq..', '.qrtvrrrrrGtq.', 'qrtvrrrg.gGrq.', '.gGGGgg...gGg.', '..............', '..............'],
  E: ['....qGgsSg....', '...qrGgsGrq...', '...qrrGgGrq...', '..qrtvrGyrq...', '..qrtvlrrgG...', '...qrtvyrGy...', '...pqrtrlgG...', '....pqrrrGy...', '....lLLLLy....', '...kKJJKJKk...', '..qrkKkrrgG...', '..qrtvrrrGq...', '..gGGgg.gGg...', '..............', '..............', '..............'],
};
const SI_HEAD = {
  // hair to her jaw, swept back, flicking out in points at the nape, one long lock in front
  A: {
    SE: ['.....4...4......', '..4..44.454.....', '...344554554.4..', '4.3445555455544.', '.34455555555554.', '2345554455554553', '.234455544555443', '3344455444544532', '.233444433454432', '2.23344332444.42', '.2233334aS4432S.', '2.12333aS3S11SS.', '.1223323as3SSeS.', '2.122332as3SiS..', '.1.12221asSSSa..', '..1.1221aasSSa..', '...1.11..asSa...', '..1..1...aas....'],
    E: ['....4...4.......', '.4..44.44.......', '..34455455.4....', '4.345555455544..', '.344555555555...', '23455544555554..', '.2344555445554..', '33445554445543..', '.2334444445542..', '2.233444334S4...', '.22334322aS4S...', '2.123332aS1SS...', '.1223323asSSeS..', '2.122332asSiSS..', '.1.12221asSSS...', '..1.1221aaSSa...', '...1.11..asSa...', '..1..1...aas....'],
  },
  // hair pulled up and back into a high tail, the brow clear but for the lock
  B: {
    SE: ['................', '......4..4......', '.kJ.444454454...', '.KJ44555545554..', '.k34555555555544', '.23455555545554.', '..23455544555543', '..1234554445443.', '..1233444434432.', '...122334443S3..', '...1122.3S4SSS..', '..1.1..asS4S11..', '......1as3SSSeS.', '.......as3SSiS..', '.......asSSSSa..', '.......aasSSa...', '.........asSa...', '.........aas....'],
    E: ['................', '....4..4........', 'kJ.44454454.....', 'KJ4455554554....', 'k345555555554...', '.2345555545554..', '..234555445553..', '..12345544454...', '..1233444344S...', '...12233443SS...', '...1122.aS4S1...', '..1.1..aasS4SS..', '......1asSSSeS..', '........asSiSS..', '........asSSS...', '........aaSSa...', '.........asSa...', '.........aas....'],
  },
  // loose; the length below is drawn as strands
  C: {
    SE: ['.......4..4.....', '....4445544.....', '...44555554554..', '..3455555545554.', '.34555545555554.', '.234555554555454', '2344555445554543', '2344554445544543', '1234454444454432', '1233444334444.32', '12334433aS4432..', '1223443aaS3S1SS.', '1123443as3SSSeS.', '.123343as3SSiS..', '1123343asSSSSa..', '.1223322aasSSa..', '.11223...asSa...', '1.112....aas....'],
    E: ['.....4..4.......', '...4445544......', '..445555545.....', '.34555555555....', '.34555455455 4..'.replace(' ', '5'), '.23455544555554.', '2344555445554...', '2344554444554...', '123445444455....', '1233444433S4....', '12334433aS4S....', '1223443aaSS1S...', '1123443asSSSeS..', '.123343asSSiSS..', '1123343asSSSS...', '.1223322aaSSa...', '.11223...asSa...', '1.112....aas....'],
  },
};
const siMaps = (h, bare) => Object.assign({}, HERO_GC_MAPS, { head: Object.assign({}, HERO_GC_MAPS.head, SI_HEAD[h], { tag: 'si' + h }), torso: Object.assign({}, HERO_GC_MAPS.torso, bare ? SI_TORSO_BARE : SI_TORSO) });
// how solid she is: 1 only fire, 2 herself from the belt up, 3 all of her
const siRgb = SI_FIRE.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
function siSolid(st, k, tick) {
  const c = st.c, w = c.width, h = c.height, out = document.createElement('canvas'); out.width = w; out.height = h + 0;
  const g = c.getContext('2d'), I = g.getImageData(0, 0, w, h), D = I.data, S = D.slice(), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : S[(y * w + x) * 4 + 3]);
  const feet = -st.oy, q = out.getContext('2d'), O = q.createImageData(w, h), P = O.data;
  const n = (x, y) => { const v = Math.sin(x * 0.55 + tick * 0.5 + Math.sin(y * 0.4 + tick * 0.7)) + Math.sin(x * 0.23 - y * 0.31 + tick * 0.4); return v * 0.25 + 0.5; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, up = feet - y;          // (up: how high above her feet)
    const line = k === 1 ? 99 : k === 2 ? 13 + n(x, 0) * 7 : 2 + n(x, 0) * 3, fire = up < line;
    if (!fire) { if (S[i + 3]) for (let j = 0; j < 4; j++) P[i + j] = S[i + j]; continue; }
    // the fire keeps her shape, sways a little more toward the feet, and thins out into wisps at the very bottom
    const sway = Math.round((n(y * 0.9, 3) - 0.5) * (k === 1 ? 2.2 : 3) * clamp((line - up) / 14, 0, 1)), a = at(x + sway, y); if (!a) continue;
    const s = (y * w + clamp(x + sway, 0, w - 1)) * 4, L = (S[s] * 0.35 + S[s + 1] * 0.45 + S[s + 2] * 0.2) / 255;
    let rim = 9; for (let r = 1; r <= 3 && rim === 9; r++) if (!at(x + sway - r, y) || !at(x + sway + r, y) || !at(x + sway, y - r)) rim = r;
    if (up < 7 && n(x * 1.7, y * 2.2) > 0.32 + up * 0.09) continue;
    let v = 1.1 + L * 3.4 + (rim === 1 ? 1.5 : rim === 2 ? 0.8 : 0) + (n(x, y) - 0.5) * 1.2; if (k > 1) v += clamp((up - line + 5) / 5, 0, 1) * 0.6;
    if (k === 1 && L < 0.12 && up > 22 && up < 34 && rim > 1) v = 0;          // (her eyes still read)
    const b = siRgb[clamp(Math.round(v), 0, 5)]; P[i] = b[0]; P[i + 1] = b[1]; P[i + 2] = b[2]; P[i + 3] = 255;
  }
  q.putImageData(O, 0, 0);
  // embers coming off her, always upward
  const m = k === 1 ? 16 : k === 2 ? 11 : 6;
  for (let i = 0; i < m; i++) { const life = (tick * 0.09 + hash2(i, 3, 7)) % 1, x = w / 2 + (hash2(i, 5, 7) - 0.5) * 34 + Math.sin(life * 6 + i) * 2, y = feet - 4 - life * (28 + hash2(i, 9, 7) * 34); q.fillStyle = SI_FIRE[life < 0.35 ? 4 : life < 0.7 ? 3 : 2]; if (y > 0) q.fillRect(Math.round(x), Math.round(y), 1, 1); }
  st.c = out;
}
// the hair that hangs, in strands that trail like her scarf. o: x, y where it leaves her head; S: each strand [start x, start y, back, down, width]; burn: where along it the fire starts
function siHair(st, J, o) {
  const A = st.at, hair = GCH_R(['#4e4462', '#a59cbe', '#cfc7e0', '#f4f0fa']), far = GCH_R(['#2e2638', '#7e7298', '#a49bbd', '#d2cae2']), F = GCH_R(['#8a2a1c', '#e2662a', '#ffb04c', '#ffe6a4']), F2 = GCH_R(['#c2501e', '#ffb04c', '#ffe6a4', '#fffbe8']);
  const n = 8, sway = i => { const m = J.scarf.length - 1, q = J.scarf[Math.min(m, Math.round(i * m))], z = J.scarf[0]; return clamp((q.x - z.x) * GC.ART_S * 0.25, -9, 3) * i; };
  o.S.forEach(([sx, sy, bk, dn, w], k) => {
    const P = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push({ x: A.hx + 8 + sx - bk * Math.sin(u * 1.45) + sway(u) * 0.6 + Math.sin(u * 5 + k * 2) * 0.7 * u, y: A.hy + sy + dn * Math.pow(u, 1.45) - (o.lift || 0) * Math.sin(Math.min(1, u * 2.2) * Math.PI) }); }
    const W = P.map((q, i) => Math.max(0.45, w * (0.7 + 0.6 * Math.sin(Math.min(1, i / n * 1.6) * Math.PI * 0.5)) * (1 - Math.pow(i / n, 2.2)))), R = k % 2 ? far : hair, c = o.burn ? Math.round(o.burn * n) : n;
    prPart(); prChain(P.slice(0, c + 1), W.slice(0, c + 1), R, 0.8);
    if (o.burn) { prPart(); prChain(P.slice(c), W.slice(c).map(v => v + 0.35), k % 2 ? F : F2, 0.8); }
  });
}
// a long coat thrown over her shoulders with the arms empty: its near front edge and one hanging sleeve
function siCoat(st, J, pals) {
  const A = st.at, x = A.cx, y = A.cy, R = pals.R, sw = clamp((J.scarf[J.scarf.length - 1].x - J.scarf[0].x) * GC.ART_S * 0.25, -8, 2), feet = 0;
  prPart(); prPoly([{ x: x + 1, y: y - 8 }, { x: x - 5, y: y - 7.5 }, { x: x - 8.5 + sw * 0.3, y: y + 1 }, { x: x - 12 + sw, y: feet - 4 }, { x: x - 9 + sw, y: feet - 6 }, { x: x - 6.5 + sw * 0.8, y: feet - 3 }, { x: x - 3.5 + sw * 0.5, y: feet - 5.5 }, { x: x - 1.5 + sw * 0.4, y: feet - 4 }, { x: x - 2, y: y + 1 }], R.coat, 0.6);
  const g = PK('#e0b256'), g2 = PK('#8e6226');
  prLine({ x: x + 1, y: y - 8 }, { x: x - 2, y: y + 1 }, g, true); prLine({ x: x - 2, y: y + 1 }, { x: x - 1.5 + sw * 0.4, y: feet - 4 }, g, true); prLine({ x: x - 12 + sw, y: feet - 4.6 }, { x: x - 9 + sw, y: feet - 6.4 }, g2, true); prLine({ x: x - 6.5 + sw * 0.8, y: feet - 3.6 }, { x: x - 3.5 + sw * 0.5, y: feet - 6 }, g2, true);
  prPart(); prCap({ x: x - 4.5, y: y - 5.5 }, { x: x - 6.5 + sw * 0.4, y: y + 3 }, 1.9, 1.6, R.sleeve); prCap({ x: x - 6.5 + sw * 0.4, y: y + 3 }, { x: x - 7.5 + sw * 0.7, y: y + 8 }, 1.6, 1.7, R.sleeve); prLine({ x: x - 9.4 + sw * 0.7, y: y + 8 }, { x: x - 5.8 + sw * 0.7, y: y + 8.6 }, g, true);
}
const GCH_R = a => { const f = h => PK(h); return { d: f(a[0]), m: f(a[1]), l: f(a[2]), h: f(a[3]), sep: f(a[0]), rgb: hexRGB(a[1]) }; };
// standing: tall, the sword up on her shoulder, weight on the back leg. He crouches; she never has to
const SI_IDLE = gcFlat(GC.PP.guard, { lunge: 0, rest: 1, stOn: 0, face: 1, fl: 1 });
// acting: a cut that goes up, off the front foot, everything behind it
const SI_ACT = gcFlat(ashPose([7, 15, -4], [15, -9, 0, 5], [33, 9, 98], [-0.1, 0.82], -0.62, [-11, -14, 70]), { adv: 0, fl: 1 });
function siLook(k, h, bare, pal, hair, solid) {
  const mk = (id, rest, sol) => { const pals = siPal(Object.assign({ maps: siMaps(h, bare) }, pal));
    ART[id] = Object.assign(Object.create(ART.heroGC), { rest: 'idle', poses: Object.assign({}, GCH.poses, { idle: rest, home: rest, ready: rest }), mirror: true, idle() {}, live: null,
      draw(p, st, o = {}) { const J = gcSolve(p), t = App.wall || 0; GC.hunterFrame(st, J, pals, gcFrameInfo(p, J, t, p.stOn > 0.5, {}), { rim: '#ffe0b0', post: () => { if (bare) siCoat(st, J, pals); if (hair) siHair(st, J, hair); } }); if (sol) siSolid(st, sol, Math.floor(t * 10) + 3); } });
    KITS[id] = { name: 'Ash\'s sister', art: id, hp: 5000, stats: { str: 60, mag: 60, def: 16, res: 16, spd: 30, eva: 10 }, stagger: 40, moves: [] }; };
  mk(k, SI_IDLE, solid); mk(k + 's', SI_ACT, solid);
  for (const s of [1, 2, 3]) { mk(k + s, SI_IDLE, s); mk(k + s + 's', SI_ACT, s); }
}
siLook('siA', 'A', false, {}, null);
siLook('siB', 'B', false, {}, { burn: 0.62, lift: 2.5, S: [[-7, 3, 13, 25, 1.7], [-7, 4, 9, 27, 1.8], [-7, 3.5, 16, 19, 1.3], [-6.5, 4.5, 12, 30, 1.5]] });
siLook('siC', 'C', true, { scarfEnds: [], coat: ['#0b0812', '#241a30', '#3a2c4a', '#5a4872', '#8e78a4'] }, { S: [[-5, 11, 5, 13, 1.9], [-3, 13, 2, 11, 1.6], [-6, 9, 8, 11, 1.5]] });
