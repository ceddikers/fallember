'use strict';
// SIX-SHOT, UNDER THE STARS: his body (docs/plan/87-arena-stone-fire-sky.md 2.2). Loads after sixshot.js (his bones, his pistol and his saber are the ones he's always had), ar-draw.js, ar-sixshot-moves.js and fields-arena-stars.js.
//
// The Drifter: a hat pulled low, a scarf over half his face with a long end that flies behind him, a coat down to his boots with a short cape over the shoulders. All of it night blue, and silver along the side the moon's on. His pistol's the only brass thing.
//   STC       his sizes, colors and pixel pieces · STCP his poses · stcDraw(p, st, o) · stcCloth(p, t) what flies: the coat, the scarf
//   stcSee(v, t, p)     where he is and what he's doing: { p: the pose, x, y, up, fl: 1 facing left, al }
//   STCK      what he does in each attack, written as keys (the sky, the bullets and the smoke are in ar-sixshot-fx.js)
const STC = (() => {
  const pad = (rows, w = 24) => rows.map(r => (r + ' '.repeat(w)).slice(0, w).replace(/ /g, '.'));
  const S = { hip: 17.4, sh: 11.6, thigh: 7.6, shin: 7.8, headUp: 29,
    pal: { 1: '#05080f', 2: '#141d31', 3: '#25334e', 4: '#45597c', 5: '#8fa8c6', g: '#3c4a62', G: '#8ea2ba', Y: '#e6f0f8', h: '#07090f', H: '#141b2a', J: '#2b374d', a: '#120f16', s: '#3a2f38', S: '#6d5a5e', i: '#dff2ff', e: '#0a0a10', q: '#39445a', Q: '#6f7f96', P: '#a9b8c8', W: '#e2ebf2',
      c: '#05080f', C: '#0f1728', d: '#1e2c48', D: '#3a5078', k: '#05070d', K: '#10172a', b: '#0b0c12', B: '#23242e' },
    ramps: {
      coat: ['#070b16', '#16223c', '#2b3e62', '#5b7aa4'], coatF: ['#050810', '#0e1728', '#1a2742', '#2e4266'], cape: ['#0a1020', '#1f304e', '#3b5279', '#7492b8'], cuff: ['#0c1322', '#253656', '#425a82', '#7f9cbf'],
      scarf: ['#3a465c', '#74859c', '#aebccb', '#e6eef4'], scarfF: ['#242d40', '#4c5b72', '#7a8ba1', '#a8b7c6'], leg: ['#05070e', '#121a2c', '#22304a', '#41567a'], legF: ['#040509', '#090d17', '#111827', '#1d283c'],
      boot: ['#050508', '#101219', '#1f232f', '#3d4658'], glove: ['#0a0a10', '#1b1c26', '#30333f', '#555c6d'], skin: ['#2c222a', '#5c4a4e', '#8c7472', '#bfa79c'],
      leather: ['#0c0a0e', '#1f1b22', '#363039', '#5b545f'], brass: ['#5a3808', '#b47c1c', '#ecb840', '#fff0b0'], silver: ['#364258', '#73869f', '#b8c8d8', '#f6fbff'], iron: ['#0c0e14', '#23272f', '#454b57', '#8a94a3'], steel: ['#2a3040', '#6c7a90', '#b0c0d2', '#f4faff'],
    } };
  // his hat, the middle of its brim at column 11, row 8. The front of it hangs down over his eyes
  S.hat = pad([
    '...........11111........',
    '........1111433331......',
    '.......154433222321.....',
    '......15443322222321....',
    '......14332222222221....',
    '......1GGGGggggggg1.....',
    '.1111.1gYgggggggggg1....',
    '1554311433222222222211..',
    '15444332222222222222221.',
    '.11444333322222222222221',
    '...11113333332222222222.',
    '.......1111111122222211.',
    '...............1111111..']);
  const open = pad([
    '', '', '', '', '', '',
    '....HHJHaaaaaaaaa.......',
    '....HJHhaaaaaaaaaa......',
    '...HHJHhssieasssie......',
    '...HJHhhsssssSsss.......',
    '...HJHhqQPPPPPPPPQ......',
    '..HHJhqQPPPWWPPPPPQ.....',
    '..HJhqQPQPPPPPPPPQq.....',
    '..hh.qQPPQQPPPPQQq......',
    '.....qQQPPPQQQQQq.......',
    '......qqQPPPPQqq........']);
  const w = o => open.map((r, j) => (o[j] ? pad([o[j]])[0] : r));
  S.heads = [open, w({ 8: '...HHJHhssaaasssaa......', 9: '...HJHhhsssssSsss.......' }) /* shut */, w({ 8: '...HHJHhsaiieasaii......', 9: '...HJHhhsssssSsss.......' }) /* wide: struck */];
  S.torso = pad([
    '....qQPPPPQq....',
    '...cqQPPWPQqc...',
    '..cDdqQQPPqddc..',
    '..cDdCqqQqdddc..',
    '.cDddCkKKkCdddc.',
    '.cDddCkKKkCdddc.',
    '.cDddCkKKkCdddc.',
    '..cDdCkKKkCddc..',
    '..cDdCkKKkCddc..',
    '..cDdCkKKkCddc..',
    '...cDCkKKkCdc...',
    '...bBGBBYGBBb...',
    '...cCbBGBbGBb...',
    '..cDdCkkkBBddc..',
    '..cDdCkKkCdddc..',
    '.cDddC.kKkCdddc.'], 16);
  return S;
})();
const STC_RS = () => Object.assign({}, STC.R, { brass: STC.R.silver });          // (the saber, the buckles: silver. Only the pistol's brass)
const STCP = (() => {
  const P = {}, base = Object.assign({}, CAST_BASE, SIX_BASE, { aim: 0, kick: 0, fan: 0, two: 0, bn: 0, walk: 0, sil: 0, adv: 0 }), add = (n, o, from) => { P[n] = Object.assign({}, from ? P[from] : base, o); };
  // against the post: one heel up on it, a thumb in his belt next to the pistol, and a coin going over his knuckles
  add('idle', { ff: 4, fb: -7, fby: 8, drop: 1, lean: -3, tip: 12, rEx: -11, rEy: -20, rHx: -5, rHy: -16, hol: 1, wa: 98, lEx: 6, lEy: -19, lHx: 11.5, lHy: -23, lf: 1, cn: 1 }); add('home', {}, 'idle');
  // off it: square on, his hand open over the grip
  add('guard', { ff: 8, fb: -7, drop: 2, lean: 0, tip: 8, rEx: -12, rEy: -23, rHx: -8.5, rHy: -18, hol: 1, fgr: 1, wa: 98, lEx: 4, lEy: -19, lHx: 7, lHy: -14 }); add('ready', {}, 'guard');
  add('hurt', { ff: 4, fb: -8, drop: 2, lean: -6, tip: -18, ht: -14, hx: -1, rEx: -10, rEy: -21, rHx: -14, rHy: -24, wa: -118, gs: -0.8, lEx: 8, lEy: -24, lHx: 13, lHy: -27, face: 2, cfl: 0.5 }); add('daze', { ff: 7, fb: -8, drop: 6, lean: 5, tip: 22, rEx: -8, rEy: -19, rHx: -4, rHy: -12, wa: 74, lEx: 7, lEy: -18, lHx: 8, lHy: -11, face: 1 }); add('parry', { ff: 7, fb: -8, drop: 3, lean: -3, tip: 0, rEx: 0, rEy: -18, rHx: 8, rHy: -20, wa: -80, lEx: -2, lEy: -22, lHx: -7, lHy: -18 });
  // ---- a shot at the sky. dr: it's out; lo: back and down, everything wound up; aim: the arm goes to the star (state() turns it); kick: it throws him; ez: by his cheek, smoking; tw: round his finger, and away
  add('dr', { ff: 9, fb: -8, drop: 3, lean: 2, tip: 0, rEx: -11, rEy: -21, rHx: -3, rHy: -19, wa: 8, lEx: 3, lEy: -20, lHx: -2, lHy: -16 }); add('lo', { ff: 11, fb: -9, drop: 6, lean: 4, tip: -8, rEx: -11, rEy: -20, rHx: -15, rHy: -14, wa: 128, lEx: 6, lEy: -23, lHx: 11, lHy: -21, cfl: 0.15 });
  add('aim', { ff: 11, fb: -9, drop: 2, lean: -2, tip: -18, aim: 1, wa: -80, lEx: 1, lEy: -20, lHx: -4, lHy: -15, cfl: 0.25 }); add('kick', { ff: 10, fb: -9, drop: 5, lean: -6, tip: -20, aim: 1, kick: 1, wa: -80, lEx: 3, lEy: -22, lHx: 5, lHy: -17, cfl: 0.7 }); add('held', { ff: 10, fb: -8, drop: 2, lean: -3, tip: -12, aim: 1, kick: 0.12, smk: 1, wa: -80, lEx: 1, lEy: -20, lHx: -4, lHy: -15, cfl: 0.2 });
  add('ez', { ff: 8, fb: -7, drop: 1, lean: -1, tip: 6, rEx: -4, rEy: -20, rHx: 4, rHy: -26, wa: -84, smk: 1, lEx: 2, lEy: -19, lHx: -3, lHy: -15 }); add('tw', { ff: 8, fb: -7, drop: 1, lean: 0, tip: 10, rEx: -10, rEy: -21, rHx: -6, rHy: -18, wa: -612, lEx: 2, lEy: -19, lHx: -3, lHy: -15 }); add('in', { hol: 1, wa: -622, rHx: -7, rHy: -17, tip: 14 }, 'tw');
  // ---- two at once: over his head from one side to the other, the flat of his other hand on the hammer
  add('fA', { ff: 12, fb: -10, drop: 7, lean: 2, tip: -10, aim: 1, fan: 1, lf: 2, wa: -60, cfl: 0.3 }); add('fB', { ff: 12, fb: -10, drop: 6, lean: -6, tip: -22, aim: 1, fan: 1, kick: 0.5, lf: 2, wa: -120, cfl: 0.6 });
  // ---- along the rail: his legs come from how far he's gone (walk)
  add('str', { ff: 5, fb: -5, lean: 1, tip: 10, walk: 1, rEx: -9, rEy: -20, rHx: -5, rHy: -13, wa: 74, lEx: 5, lEy: -19, lHx: 3, lHy: -14, cfl: 0.3 }); add('strUp', { lean: -1, tip: 4, aim: 1, wa: -80 }, 'str'); add('strK', { lean: -4, tip: 0, drop: 2, aim: 1, kick: 0.9, cfl: 0.6 }, 'str'); add('hopA', { ff: 7, fb: -5, drop: 7, lean: 4, tip: 4, rEx: -10, rEy: -21, rHx: -11, rHy: -15, wa: 60, lEx: 5, lEy: -20, lHx: 9, lHy: -17 }); add('hopB', { ff: 6, fb: -2, ffy: 7, fby: 3, drop: 0, lean: 1, tip: 2, rEx: -10, rEy: -24, rHx: -14, rHy: -22, wa: 20, lEx: 8, lEy: -24, lHx: 13, lHy: -26, cfl: 0.9 });
  // ---- the fence: his heel goes back into the post
  add('kA', { ff: 5, fb: 3, fby: 9, drop: 2, lean: 3, tip: 6, rEx: -11, rEy: -21, rHx: -8, rHy: -17, hol: 1, wa: 98, lEx: 7, lEy: -21, lHx: 10, lHy: -17 }); add('kB', { ff: 4, fb: -15, fby: 13, drop: 3, lean: 9, tip: 10, rEx: -8, rEy: -21, rHx: -4, rHy: -18, hol: 1, wa: 98, lEx: 10, lEy: -20, lHx: 15, lHy: -18, cfl: 0.6 });
  add('kn', { ff: 11, fb: -10, drop: 9, lean: -2, tip: -14, aim: 1, fan: 1, lf: 2, wa: -70, cfl: 0.3 }); add('knK', { drop: 10, lean: -5, tip: -18, kick: 0.6, cfl: 0.5 }, 'kn');
  // ---- all the way round: his back to you, and over his shoulder
  add('bkA', { fl: 0, ff: 8, fb: -7, drop: 2, lean: 1, tip: 6, rEx: -9, rEy: -21, rHx: -4, rHy: -17, wa: 60, lEx: 5, lEy: -19, lHx: 2, lHy: -14 }); add('bkB', { fl: 0, ff: 11, fb: -9, drop: 4, lean: -4, tip: -16, aim: 1, wa: -60, lEx: 1, lEy: -20, lHx: -4, lHy: -15, cfl: 0.3 }); add('bkK', { drop: 6, lean: -7, tip: -18, kick: 1, cfl: 0.8 }, 'bkB'); add('bkW', { fl: 0, ff: 7, fb: -6, drop: 1, lean: 0, tip: 12, rEx: -7, rEy: -20, rHx: 1, rHy: -22, wa: -70, smk: 1, lEx: 3, lEy: -19, lHx: -2, lHy: -15 });
  // ---- the saber (his own cuts, from Close Shave)
  for (const n of ['shLow', 'shRise', 'shRiseF', 'shBack', 'shBackF', 'shLift', 'shLift2', 'shButt', 'shButtF', 'shRun', 'hbGath', 'hbAir', 'hbLand', 'hbLand2', 'shPut', 'shPut2']) if (SIX_POSES[n]) P[n] = Object.assign({}, base, SIX_POSES[n], { adv: 0, rn: 0, fl: 1, face: 0, op: 0 });
  add('flip', { ff: 8, fb: -6, drop: 1, lean: -1, tip: 4, rEx: -11, rEy: -21, rHx: -7, rHy: -17, hol: 1, wa: 98, lEx: 9, lEy: -23, lHx: 12, lHy: -29, lf: 1 }); add('flipD', { drop: 3, lean: 2, tip: 10, lEx: 8, lEy: -19, lHx: 12, lHy: -18, cn: 1, cp: 0.4 }, 'flip');
  // ---- reload: the cylinder out, up on end, six empties, and then one after another out of his belt
  add('rA', { ff: 7, fb: -6, drop: 2, lean: 1, tip: 18, rEx: -5, rEy: -20, rHx: 4, rHy: -21, wa: -48, cy: 1, lEx: 7, lEy: -19, lHx: 8, lHy: -17, lf: 1 }); add('rB', { lean: -2, tip: 8, rHy: -26, rHx: 5, wa: -96, lHy: -16 }, 'rA'); add('rC', { lHx: 7.5, lHy: -21, tip: 20 }, 'rA'); add('rD', { lHx: 0, lHy: -14, lEx: 6, lEy: -18, tip: 16, lf: 2 }, 'rA'); add('rE', { cy: 0, wa: -20, lHx: 5, lHy: -15, tip: 6, lean: 0 }, 'rA');
  add('eB2', { lHx: 1, lHy: -12, lEx: 6 }, 'rA'); add('sc', { ff: 9, fb: -9, drop: 11, lean: 9, tip: 24, rEx: 2, rEy: -17, rHx: 8, rHy: -8, hol: 1, wa: 98, lEx: 8, lEy: -16, lHx: 13, lHy: -7, lf: 1 }); add('th', { ff: 10, fb: -7, drop: 0, lean: -4, tip: -20, rEx: 1, rEy: -36, rHx: 6, rHy: -45, hol: 1, wa: 98, lEx: 9, lEy: -35, lHx: 13, lHy: -44, lf: 1, cfl: 0.6 });
  // ---- up at the moon
  add('mL', { ff: 8, fb: -7, drop: 0, lean: -3, tip: -20, rEx: -11, rEy: -21, rHx: -7, rHy: -17, hol: 1, wa: 98, lEx: 5, lEy: -19, lHx: 4, lHy: -14 }); add('mA', { ff: 12, fb: -10, drop: 3, lean: 1, tip: -14, aim: 1, wa: -30, lEx: 2, lEy: -20, lHx: -4, lHy: -16, cfl: 0.2 }); add('mK', { ff: 11, fb: -11, drop: 5, lean: -7, tip: -16, aim: 1, kick: 1, wa: -30, lEx: 4, lEy: -23, lHx: 7, lHy: -19, cfl: 0.9 });
  // ---- on the rail: what he does while six of them are still going round
  const sit = { air: 10, ff: 10.5, fb: 6.5, ffy: 8, fby: 3.5, seat: 1, drop: 0 }; add('sit', Object.assign({ lean: -1, tip: 18, rEx: -6, rEy: -19, rHx: 4, rHy: -17, wa: 20, lEx: 6, lEy: -19, lHx: 9, lHy: -16 }, sit)); add('sitUp', { lean: -2, tip: -6 }, 'sit'); add('sit2', { lean: 2, tip: 2, rEx: 3, rEy: -28, rHx: 14, rHy: -31, wa: 98, hol: 1, two: 1 }, 'sit'); add('sit2F', { lean: -4, tip: -8, rEx: 1, rEy: -30, rHx: 10, rHy: -35, two: 2, cfl: 0.6 }, 'sit2'); add('sitC', { lean: 0, tip: 10, lEx: 8, lEy: -22, lHx: 11, lHy: -27, lf: 1, hol: 1, wa: 98, rHx: 0, rHy: -14 }, 'sit');
  add('sitF', { lean: -2, tip: -16, lEx: 9, lEy: -26, lHx: 12, lHy: -36, cn: 0 }, 'sitC'); add('sitD', { lean: 4, tip: 22, rEx: -5, rEy: -19, rHx: 4, rHy: -13, lEx: 7, lEy: -18, lHx: 9, lHy: -13, cn: 0 }, 'sitC'); add('sitT', { lean: -4, tip: -24, rEx: 2, rEy: -36, rHx: 7, rHy: -46, lEx: 9, lEy: -35, lHx: 14, lHy: -44, cn: 0, cfl: 0.5 }, 'sitC');
  // ---- the last of it: one more round? There isn't one
  add('hopU', { hol: 1 }, 'hopB'); add('hopD', { hol: 1 }, 'hopA');
  add('eA', { ff: 7, fb: -7, drop: 3, lean: 0, tip: 16, rEx: -8, rEy: -20, rHx: 1, rHy: -20, wa: 30, cy: 1, lEx: 6, lEy: -18, lHx: 3, lHy: -13, lf: 1 }); add('eB', { lHx: -4, lHy: -13, lEx: 3, lEy: -18 }, 'eA'); add('eC', { ff: 7, fb: -7, drop: 3, lean: 1, tip: 20, rEx: -9, rEy: -19, rHx: -6, rHy: -12, wa: 80, lEx: 7, lEy: -20, lHx: 11, lHy: -21, lf: 1, fgr: 0 }); add('eU', { lean: -2, tip: -20, lHx: 10, lHy: -15, lEx: 7, lEy: -19 }, 'eC'); add('eD', { ff: 13, fb: 6, fby: 0, drop: 13.5, lean: -3, tip: 24, rEx: -8, rEy: -19, rHx: -2, rHy: -11, wa: 40, lEx: 6, lEy: -20, lHx: 9, lHy: -14, face: 1 }); add('eE', { drop: 14, lean: -1, tip: 38, ht: 14, hy: 1.5, rHx: 0, rHy: -9, wa: 58, lHx: 9, lHy: -11 }, 'eD');
  Object.defineProperty(P, '_blend', { value: castMover() }); return P;
})();
// ---------------------------------------------------------------- drawing him
function stcCloth(p, t) {
  const G = sixRig(p), y = G.hipY, fwd = clamp(p.lean / 6, -0.4, 1), f = p.cfl || 0, se = p.seat || 0, lo = clamp((p.drop - 9) / 5, 0, 1);
  return {
    nt: { at: { x: -4, y: y + 0.5 }, dir: 102 + 12 * fwd + 58 * f + 8 * se + 60 * lo, n: 9, seg: 2.35, droop: 0.42, K: 10, Z: 0.34, wave: 4 + 5 * f, wf: 2 + 4 * f, bend: 40, front: 6 }, ft: { at: { x: 0, y: y + 0.5 }, dir: 114 + 12 * fwd + 62 * f + 16 * se + 50 * lo, n: 9, seg: 2.3, droop: 0.42, K: 8, Z: 0.34, wave: 4 + 5 * f, wf: 1.7 + 4 * f, bend: 40, front: 6 },
    fr: { at: { x: 4.4, y: y - 1 }, dir: 88 + 16 * f - 8 * fwd, n: 6, seg: 2.9, droop: 0.1, K: 12, Z: 0.36, wave: 3 + 5 * f, wf: 1.9 + 3 * f, bend: 40, front: 14 },
    s1: { at: { x: G.sR.x + 1, y: G.sR.y - 2.4 }, dir: 186 - 10 * f, n: 11, seg: 3, droop: 0.24, K: 8, Z: 0.42, wave: 13, wf: 3.1, bend: 44, front: 2 }, s2: { at: { x: G.sR.x + 2, y: G.sR.y - 1.4 }, dir: 168 - 6 * f, n: 7, seg: 2.8, droop: 0.4, K: 9, Z: 0.42, wave: 11, wf: 3.6, bend: 44, front: 2 },
    sc: { at: { x: -3, y: y - 1 }, dir: 138 + 10 * fwd + 24 * f, n: 2, seg: 20, droop: 0, K: 14, Z: 0.3, wave: 0.6, wf: 1.5, bend: 70, front: 10 },
  };
}
function stcDraw(p, st, o = {}) {
  const ch = castRamps(STC), R = STC.R, RS = STC_RS(), G = sixRig(p), CL = o.cloth || clothRest(stcCloth(p, 0)), y0 = G.hipY, hip = { x: 0, y: y0 }, X = Math.round(G.headX); prBegin(-100, -125, 100, 16);
  { const C = CL.sc, q = C[C.length - 1]; sixScabbard(C[0], Math.atan2(q.y - C[0].y, q.x - C[0].x) / D2R, RS, !(p.sb > 0.5)); }
  prPart(); prRibbon(CL.s2, 1.3, 2.5, R.scarfF, { phase: 2 }); prPart(); prRibbon(CL.s1, 1.5, 3.1, R.scarf, { phase: 1 });
  // the coat: the back of it is one piece from his waist down to his heels, with a slit up the middle
  const low = clamp((G.drop - 9) / 5, 0, 1), tail = (P, W, w0, w1, ph) => { prPart(); prRibbon(P, lerp(w0, 2, low), lerp(w1, 2.4, low), W, { phase: ph }); }, N = CL.nt, T = CL.ft, n = N.length;
  tail(T, R.coatF, 3, 5.6, 2.1); { const a = [{ x: -4.5, y: y0 - 3 }, { x: 3.5, y: y0 - 3 }], b = T.slice(2).map(q => ({ x: q.x + 1.5, y: q.y })), c = N.slice(2).reverse(); prPart(); prPoly(a.concat(b, c), R.coatF, 0.8); }
  const hand = (h, far, spread) => { const W = R.glove; if (spread > 0.3) { prPart(); prCap(sixOff(h, -1.4, -0.4), sixOff(h, 1.6, -0.2), 1.2, 1.2, W); for (const [x, y] of [[-2, 2], [0, 2.6], [2, 2]]) { prPart(); prNoRim(); prCap(sixOff(h, x * 0.6, 0.6), sixOff(h, x * (0.7 + 0.3 * spread), y * spread), 0.6, 0.5, R.skin); } } else { prPart(); prEll(h, 1.7, 1.6, W); if (!far) prDot(sixOff(h, -0.6, -0.8), W.h); } };
  const arm = (s, e, h, far) => { const W = far ? R.coatF : R.coat, r = far ? 2.2 : 2.4, c = sixMix(e, h, 0.32), d = sixMix(e, h, 0.76); prPart(); prCap(s, e, r, r - 0.1, W); prPart(); prCap(e, c, r - 0.1, r, W); prPart(); prCap(c, d, 2.3, 3, far ? R.coat : R.cuff); };
  const farArm = () => {
    const H = G.handL; if (p.sb > 0.5) sixSabre(H, p.sba, RS, p.sbl);
    if (p.cn > 0.5) {
      const u = ((p.cp % 1) + 1) % 1, over = u < 0.72, k = over ? u / 0.72 : (u - 0.72) / 0.28; if (p.cn < 1.5 && !over) sixCoin({ x: H.x + lerp(-3, 3.4, k), y: H.y + 2 }, 0, RS); arm(G.sL, G.elL, H, true); prPart(); prCap(sixOff(H, -2, 0.2), sixOff(H, 3, -0.2), 1.3, 1.1, R.glove); for (const x of [-1, 1, 3]) prDot(sixOff(H, x, -1), R.skin.h);
      if (p.cn > 1.5) sixCoin({ x: H.x + 1, y: H.y - 2 - p.cz }, p.cp * TAU * 4, RS); else if (over) sixCoin({ x: H.x + lerp(3.6, -3, k), y: H.y - 2.6 - Math.abs(Math.sin(k * 3 * Math.PI)) * 1.6 }, k * 3 * Math.PI, RS);
    } else { arm(G.sL, G.elL, H, true); hand(H, true, 0); if (p.bn > 0.5) { prPart(); prNoRim(); prCap(sixOff(H, 0.6, -1.4), sixOff(H, 1.4, -3.4), 0.8, 0.6, R.brass); } }
  };
  if (!(p.lf > 0.5)) farArm();
  if (p.seat > 0.5) tail(N, R.coat, 3, 5.8, 0.4);          // (sat on a fence: his coat hangs down behind it, and his legs are in front)
  castLeg(G.back, R.legF, R.boot, { r: 2.1, boot: 0.1 }); castLeg(G.front, R.leg, R.boot, { r: 2.2, boot: 0.1 });
  for (const L of [G.back, G.front]) { prPart(); prCap(sixOff(sixMix(L.K, L.F, 0.16), -2, 0), sixOff(sixMix(L.K, L.F, 0.16), 2.2, -0.2), 1, 1, R.boot); prDot(sixOff(L.F, -3, 0.2), R.silver.l); prDot(sixOff(L.F, -4, -0.6), R.silver.h); prDot(sixOff(L.F, -4, 1), R.silver.m); }
  if (!(p.seat > 0.5)) { tail(N, R.coat, 3, 5.8, 0.4); tail(CL.fr, R.coat, 2.2, 3.4, 1.2); }          // (and the front of it, down over his near leg)
  const hm = sixOff(hip, SIX_HOL.x + G.lean * 0.05, SIX_HOL.y), ha = 98 - 70 * low; castTorso(STC, G, STC.torso, ch);
  const gun = () => sixGun(G.hand, p.wa, R, p.gs, p.cy, p.sink || 0), into = p.sink > 0.15 && !(p.hol > 0.5); if (into) gun(); sixHolster(hm, ha, Object.assign({}, R), p.hol > 0.5);
  // the short cape: over the far shoulder first, then his head, and the near side over his arm
  { const s = G.sL; prPart(); prPoly([sixOff(s, -3, -2.4), sixOff(s, 1.6, -2.2), sixOff(s, 4.2, 1), sixOff(s, 4.4, 5.4), sixOff(s, 2.4, 4.2), sixOff(s, 0.6, 6), sixOff(s, -3, 4)], R.coat, 0.6); }
  prPart(); prArtRot(STC.heads[clamp(Math.round(p.face || 0), 0, 2)], ch, X - 4, G.headY + 1, sixTip(p.tip), X + 8, G.headY + 16);
  const HH = sixHatAt(G, p), hat = () => { const x = Math.round(HH.c.x), y = Math.round(HH.c.y); prPart(); prArtRot(STC.hat, ch, x - 11, y - 8, HH.a, x, y); }; if (!(p.ho > 0.5)) hat();
  if (p.lf > 0.5 && p.lf < 1.5) { farArm(); if (p.ho > 0.5) hat(); }
  if (!(p.hol > 0.5) && !into) gun(); arm(G.sR, G.elR, G.hand, false);
  if (p.two > 0.5) { const h = G.hand, a = p.two > 1.5 ? -58 : -4, at = castAt(h, a); prPart(); prCap(at(0), at(1.6), 1.7, 1.5, R.glove); prPart(); prNoRim(); prCap(at(1.4, -0.5), at(6, -0.7), 0.8, 0.6, R.skin); prPart(); prNoRim(); prCap(at(1.4, 0.8), at(5.6, 0.5), 0.8, 0.6, R.skin); if (p.two < 1.5) { prPart(); prNoRim(); prCap(at(0, -1), at(0.4, -4), 0.8, 0.6, R.skin); } } else hand(G.hand, false, p.fgr);
  { const s = G.sR, b = -3 * clamp(p.cfl || 0, 0, 1.2) - 0.25 * p.lean, w = Math.round(Math.sin((o.t || 0) * 2.3)); prPart(); prPoly([sixOff(s, 3.4, -3), sixOff(s, 4.6, 0.6), sixOff(s, 3.4 + b * 0.4, 6), sixOff(s, 1.4 + b, 4.8), sixOff(s, -0.6 + b, 8 + w * 0.4), sixOff(s, -2.8 + b, 6), sixOff(s, -5.6 + b, 8), sixOff(s, -7.4 + b, 5), sixOff(s, -5.8, 0), sixOff(s, -2.4, -3.2)], R.cape, 0.7); prLine(sixOff(s, -3.2, 0), sixOff(s, -4.2 + b * 0.8, 6), R.cape.d, true); prLine(sixOff(s, 0.8, 1), sixOff(s, 0.8 + b * 0.8, 5.6), R.cape.d, true); prLine(sixOff(s, -4.6, -1.4), sixOff(s, 2.8, -2.4), R.cape.h, true); prDot(sixOff(s, 3.4, -2), R.silver.h); }
  if (p.lf > 1.5) farArm();
  sprKeep(st, true, p.sil > 0.02 ? { color: '#02040a', a: Math.round(clamp(p.sil, 0, 1) * 8) / 8 } : o.tint, '#dcebff');
}
// ---------------------------------------------------------------- where he's pointing
// A: which way (radians in his own picture: 0 ahead of him, -90 degrees straight up, -180 behind him), k how much of it his arm's there. The kick throws the pistol up and his arm back
function stcAimAt(p, A, k = 1) {
  const d = A / D2R; p.lean += k * clamp((-d - 74) * -0.05, -4, 2); p.tip += k * clamp((d + 70) * 0.09, -9, 9); const G = sixRig(p), s = G.sR, r = 14.6 - 5 * p.kick, a = A - 0.34 * p.kick, h = { x: s.x + r * Math.cos(a), y: s.y + r * Math.sin(a) }, e = { x: s.x + r * 0.5 * Math.cos(a) - 3 * Math.sin(a), y: s.y + r * 0.5 * Math.sin(a) + 3 * Math.cos(a) }, l = Math.round(p.lean), q = Math.round(p.drop) - Math.round(p.air || 0);
  p.rHx = lerp(p.rHx, h.x - l * 0.6, k); p.rHy = lerp(p.rHy, h.y - q, k); p.rEx = lerp(p.rEx, e.x - l * 0.7, k); p.rEy = lerp(p.rEy, e.y - q, k); p.wa = lerp(p.wa, d - 48 * p.kick, k); p.gs = lerp(p.gs, 1, k);
  if (p.fan > 0.01) { const at = castAt(h, d - 48 * p.kick), m = at(-1, -6 - 3 * p.kick), f = k * p.fan; p.lHx = lerp(p.lHx, m.x - l * 0.6, f); p.lHy = lerp(p.lHy, m.y - q, f); p.lEx = lerp(p.lEx, (m.x + G.sL.x) / 2 + 4 - l * 0.7, f); p.lEy = lerp(p.lEy, (m.y + G.sL.y) / 2 + 2 - q, f); }          // (the flat of his other hand, right behind the hammer)
}
// ---------------------------------------------------------------- what he does, as keys. T.p(when, pose, how long it takes to get there, ease) · T.x(when, { x y: his feet, up: off the ground, fl: 1 he's facing you, al, sil: only a dark shape, tx ty: what he points at }, how long, ease)
const STC_CH = { x: 0, y: 0, up: 0, fl: 1, al: 1, sil: 0, roll: 0, tx: 262, ty: 60 }, STC_SEAT = { x: 470, y: 240 };
const stcNew = () => { const T = { P: [], X: [] }; T.p = (...k) => (T.P.push(k), T); T.x = (...k) => (T.X.push(k), T); T.end = () => { T.P = T.P.sort((a, b) => a[0] - b[0]).map(([t, pose, d = 0.2, ease]) => ({ t, pose, in: d, ease })); T.X.sort((a, b) => a[0] - b[0]); return T; }; return T; };
const stcAt = k => ({ tx: STC_SKY[k][0], ty: STC_SKY[k][1] });
// f: when he fires, at the star k. Down and back with everything he's got, up in a tenth of a second, and it throws him
const stcUp = (T, f, k, o = {}) => T.p(f - 0.52, 'dr', 0.24).p(f - 0.24, 'lo', 0.22).p(f - 0.12, 'lo', 0).x(f - 0.13, stcAt(k), 0.01).p(f - 0.01, o.aim || 'aim', 0.11, 'in').p(f + 0.05, o.kick || 'kick', 0.06, 'out').p(f + 0.32, o.held || 'held', 0.24);
// round his finger and away, with the click on Z
const stcAway = (T, Z) => T.p(Z - 0.37, 'ez', 0).p(Z - 0.03, 'tw', 0.34, 'lin').p(Z + 0.04, 'in', 0.07).p(Z + 0.12, 'in', 0).p(Z + 0.5, 'guard', 0.32).p(Z + 1.2, 'home', 0.55);
// a star that's been kicked loose: hanging there, and then on its way down
const stcDropAt = (s, t) => { const [x, y] = STC_SKY[s.path[0]], z = s.T - STC_HOP, d = Math.max(0.6, z - 0.78), u = clamp((t - d) / (z - d), 0, 1.4), yb = 166 + 26 * hash2(s.path[0], 3, 12); return { x: x + (s.who ? clamp(s.who.x + 34 - x, -30, 30) : 0) * u * 0.7, y: y + (Math.max(yb, y + 34) - y) * u * u, u }; };
const STCK = {
  first(a, M, T) { stcUp(T, M.S[0].at, M.S[0].path[0]); T.p(1.55, 'ez', 0.4); stcAway(T, M.S[0].T + 0.04); },
  one(a, M, T) { const Z = M.T[0]; stcUp(T, M.S[0].at, M.S[0].path[0]); T.p(Math.min(1.56, Z - 0.42), 'ez', 0.3); stcAway(T, Z); },
  two(a, M, T) { const A = M.S.find(s => !s.lane), B = M.S.find(s => s.lane); T.p(0.36, 'dr', 0.22).p(0.66, 'lo', 0.24).p(0.75, 'lo', 0).x(0.74, stcAt(A.path[0]), 0.01).p(0.85, 'fA', 0.1, 'in').x(0.88, stcAt(A.path[0]), 0).x(0.95, stcAt(B.path[0]), 0.07, 'lin').p(0.95, 'fB', 0.09, 'lin').p(1.12, 'fB', 0).p(1.42, 'held', 0.26); if (M.T[1] > 2.2) T.p(1.8, 'ez', 0.3); stcAway(T, M.T[1]); },
  walk(a, M, T) {
    const X = [448, 408, 364], F = M.S.map(s => s.at), Z = M.T[2]; T.p(0.16, 'hopA', 0.14).p(0.3, 'hopB', 0.12, 'out').x(0.16, { x: 480, y: STC_Y, up: 0 }, 0.1).x(0.32, { up: 42 }, 0.16, 'out').x(0.46, { x: 466, y: ARN_FY, up: STC_RAIL }, 0.28, 'lin').p(0.52, 'str', 0.16);
    F.forEach((f, i) => { T.x(f, { x: X[i] }, i ? f - F[i - 1] : f - 0.46, 'lin').x(f - 0.17, stcAt(M.S[i].path[0]), 0.01).p(f - 0.16, 'str', 0).p(f - 0.01, 'strUp', 0.13, 'in').p(f + 0.05, 'strK', 0.06, 'out').p(f + 0.28, 'str', 0.2); });
    const J = Z - 0.45; T.p(J, 'hopA', 0.12).x(J, { x: X[2] - 4 }, 0.2, 'lin').x(J + 0.02, { x: X[2] - 4, y: ARN_FY, up: STC_RAIL, roll: 0 }, 0.01).p(J + 0.1, 'hbAir', 0.08, 'out').x(J + 0.2, { up: STC_RAIL + 44 }, 0.18, 'out').x(J + 0.42, { up: 0 }, 0.22, 'in').x(J + 0.42, { x: STC_X - 8, y: STC_Y }, 0.4, 'lin').x(J + 0.4, { roll: -360 }, 0.32, 'lin').x(J + 0.405, { roll: 0 }, 0).p(J + 0.32, 'hopB', 0.12).p(J + 0.44, 'hbLand', 0.08, 'in').x(J + 0.6, { x: STC_X }, 0.16, 'out').p(J + 0.62, 'hbLand2', 0.1).p(Z + 0.3, 'ez', 0.14); stcAway(T, Z + 0.72);
  },
  shave(a, M, T) {
    const [A, B, C] = M.T, gx = M.who[0].x, x1 = gx + 33; T.p(0.14, 'flipD', 0.13).p(0.25, 'flip', 0.08, 'in').p(0.42, 'flip', 0).p(0.62, 'hopA', 0.18).p(0.76, 'shRun', 0.14).x(0.62, { x: STC_X, y: STC_Y, sil: 0 }, 0.01).x(0.78, { sil: 1 }, 0.16).x(A - 0.09, { x: x1 + 22, y: FIGHT_Y }, A - 0.78, 'in').x(A - 0.03, { sil: 0 }, 0.12).x(A, { x: x1 }, 0.09, 'in')
      .p(A - 0.09, 'shLow', 0.16).p(A, 'shRise', 0.08, 'in').p(A + 0.13, 'shRiseF', 0.12, 'out').p(B - 0.1, 'shRiseF', 0).p(B, 'shBack', 0.08, 'in').p(B + 0.13, 'shBackF', 0.12, 'out').p(C - 0.27, 'shLift', 0.24).p(C - 0.09, 'shLift2', 0.12).p(C, 'shButt', 0.08, 'in').p(C + 0.14, 'shButtF', 0.12, 'out').p(C + 0.34, 'shButtF', 0)
      .x(C + 0.44, { x: x1, y: FIGHT_Y, up: 0 }, 0).p(C + 0.46, 'hbGath', 0.14).p(C + 0.7, 'hbAir', 0.2, 'out').x(C + 0.76, { up: 44 }, 0.3, 'out').x(C + 1.06, { up: 0 }, 0.3, 'in').x(C + 1.06, { x: STC_X - 16, y: STC_Y }, 0.6, 'lin').p(C + 1.08, 'hbLand', 0.1, 'in').x(C + 1.3, { x: STC_X }, 0.22, 'out').p(C + 1.34, 'hbLand2', 0.16).p(C + 1.6, 'shPut', 0.2).p(C + 1.66, 'shPut2', 0.04).p(C + 2.0, 'home', 0.32);
  },
  stars(a, M, T) { const S = M.S, Z = M.T[3]; T.p(0.3, 'kA', 0.24).p(0.45, 'kB', 0.08, 'in').p(0.64, 'kB', 0).p(0.88, 'kn', 0.22).x(0.75, { tx: s => stcDropAt(S[0], s).x, ty: s => stcDropAt(S[0], s).y }, 0.01); S.forEach((s, i) => { T.p(s.at - 0.02, 'kn', i ? 0.16 : 0).p(s.at + 0.05, 'knK', 0.06, 'out'); if (i < 3) T.x(s.at + 0.22, { tx: q => stcDropAt(S[i + 1], q).x, ty: q => stcDropAt(S[i + 1], q).y }, 0.16); }); T.p(S[3].at + 0.3, 'kn', 0.2); stcAway(T, Z + 0.1); },
  round(a, M, T) { const f = M.S[0].at, Z = M.T[0]; T.p(0.18, 'guard', 0.14).x(0.24, { fl: 0 }, 0.01).p(0.42, 'bkA', 0.2).p(f - 0.14, 'lo', 0.24).x(f - 0.13, stcAt(M.S[0].path[0]), 0.01).p(f - 0.01, 'bkB', 0.11, 'in').p(f + 0.05, 'bkK', 0.06, 'out').p(f + 0.36, 'bkB', 0.26).p(f + 0.9, 'bkW', 0.4).p(Z - 0.37, 'bkW', 0).p(Z - 0.03, 'tw', 0.34, 'lin').p(Z + 0.04, 'in', 0.07).p(Z + 0.4, 'in', 0).x(Z + 0.5, { fl: 1 }, 0.01).p(Z + 0.6, 'guard', 0.2).p(Z + 1.2, 'home', 0.5); },
  moon(a, M, T) { const H = STC_HALF; T.p(0.36, 'mL', 0.3).p(0.66, 'dr', 0.2).p(H.fire - 0.2, 'lo', 0.2).x(H.fire - 0.13, { tx: STC_MOONAT[0], ty: STC_MOONAT[1] }, 0.01).p(H.fire - 0.01, 'mA', 0.11, 'in').p(H.fire + 0.05, 'mK', 0.06, 'out').p(H.fire + 0.4, 'held', 0.3).p(H.over - 0.1, 'held', 0).p(H.over + 0.3, 'ez', 0.3); stcAway(T, H.over + 0.75); },
  // six out, then one after another out of his belt. After his big move: both hands in the grass, up in the air with all of it, and the moon after them off his thumb
  reload(a, M, T) { const R = STC_RE; T.p(0.26, 'rA', 0.22).p(0.52, 'rB', 0.18, 'in').p(0.86, 'rB', 0); if (!M.out) { T.p(1.2, 'rA', 0.24).p(1.55, 'rD', 0.2).p(1.95, 'rC', 0.2).p(2.35, 'rD', 0.2); return; } T.p(1.2, 'guard', 0.28).p(R.scoop, 'sc', 0.3).p(R.scoop + 0.62, 'sc', 0).p(R.up, 'th', 0.16, 'in').p(R.up + 0.36, 'th', 0).p(R.moon - 0.22, 'flipD', 0.34).p(R.moon, 'flip', 0.08, 'in').p(R.moon + 0.5, 'mL', 0.24).p(R.moon + 0.9, 'mL', 0).p(R.back - 0.2, 'rA', 0.3); },
  ult(a, M, T) {
    const U = STC_ULT, K = [4, 9, 2, 10, 6, 3]; T.p(0.32, 'dr', 0.24).p(U.up[0] - 0.12, 'lo', 0.3); U.up.forEach((f, i) => T.x(f - 0.04, { tx: STC_SKY[K[i]][0], ty: 70 }, i ? 0.12 : 0.01).p(f - 0.01, 'fA', i ? 0.09 : 0.1, 'in').p(f + 0.05, 'fB', 0.06, 'out')); T.p(2.14, 'fB', 0).p(2.36, 'hopA', 0.2).p(2.52, 'hopB', 0.12, 'out').x(2.36, { x: STC_X, y: STC_Y, up: 0 }, 0.01).x(2.56, { up: 24 }, 0.2, 'out').x(U.sit, { x: STC_SEAT.x, y: STC_SEAT.y, up: 0 }, 0.3, 'lin').p(U.sit + 0.04, 'sit', 0.16).p(3.2, 'sitC', 0.3);
    U.T.slice(0, 5).forEach((z, i) => T.p(z - 0.12, i % 2 ? 'sit' : 'sitC', 0.2).p(z + 0.06, 'sitUp', 0.14).p(z + 0.34, i % 2 ? 'sit' : 'sitC', 0.24)); T.p(U.full - 0.1, 'sitUp', 0.4).p(U.hand, 'sit2', 0.26).p(U.fall - 0.05, 'sit2', 0).p(U.fall + 0.02, 'sit2F', 0.07, 'in').p(U.T[5] + 0.2, 'sit2F', 0).p(U.T[5] + 0.7, 'sit', 0.4).p(U.T[5] + 1.9, 'sitUp', 0.5).p(U.T[5] + 2.7, 'sitUp', 0).p(U.T[5] + 3.2, 'hopB', 0.24).x(U.T[5] + 3.0, { x: STC_SEAT.x, y: STC_SEAT.y, up: 0 }, 0).x(U.T[5] + 3.14, { up: 8 }, 0.14, 'out').x(U.T[5] + 3.36, { up: 0, x: STC_X, y: STC_Y }, 0.22, 'in').p(U.T[5] + 3.4, 'hopA', 0.1, 'in').p(U.T[5] + 3.9, 'home', 0.4);
  },
};
// how he comes in: sat on the fence with a coin, and nothing up there but the moon. One up, then a few, then all the rest. star: when each of them leaves his hand
const STC_IN = { len: 5.0, one: 1.1, some: 2.0, all: 2.75, down: 3.9, star: [] }; STC_SKY.forEach((_, i) => { STC_IN.star[i] = i === 6 ? 1.1 : [3, 8, 2].includes(i) ? 2.0 + 0.05 * [3, 8, 2].indexOf(i) : 2.75 + 0.035 * i; });
const STC_INK = (() => { const I = STC_IN, T = stcNew().x(0, Object.assign({ up: 0 }, STC_SEAT), 0).p(0, 'sitC', 0).p(I.one - 0.12, 'sitC', 0.2).p(I.one, 'sitF', 0.08, 'in').p(I.one + 0.4, 'sitF', 0).p(I.some - 0.2, 'sitD', 0.24).p(I.some, 'sitF', 0.08, 'in').p(I.some + 0.25, 'sitF', 0).p(I.all - 0.2, 'sitD', 0.24).p(I.all, 'sitT', 0.12, 'in').p(I.all + 0.45, 'sitT', 0).p(I.down - 0.3, 'sitC', 0.36).p(I.down, 'sitC', 0).p(I.down + 0.16, 'hopU', 0.14).x(I.down, { up: 0 }, 0).x(I.down + 0.12, { up: 8 }, 0.12, 'out').x(I.down + 0.34, { x: STC_X, y: STC_Y, up: 0 }, 0.22, 'in').p(I.down + 0.38, 'hopD', 0.1, 'in').p(I.len - 0.1, 'home', 0.42); return T.end(); })();
// how he goes: one more round? He opens it, feels along his belt, and there isn't one. The stars go out while he looks at his hand, and he sits down against the post
const STC_FL = { len: 6.6, open: 0.8, feel: 1.2, none: 2.5, out: 2.9, sit: 4.9 };
const STC_FLK = (() => { const L = STC_FL, T = stcNew().x(0, { x: STC_X, y: STC_Y, up: 0, fl: 1, sil: 0, al: 1 }, 0).p(0.1, 'hurt', 0.08, 'out').p(0.34, 'hurt', 0).p(L.open, 'eA', 0.3).p(L.feel, 'eB', 0.24).p(L.feel + 0.34, 'eB2', 0.24).p(L.feel + 0.68, 'eB', 0.24).p(L.feel + 1.0, 'eB2', 0.2).p(L.none, 'eC', 0.34).p(L.none + 0.8, 'eC', 0).p(L.none + 1.3, 'eU', 0.5).p(L.sit - 0.55, 'eU', 0).p(L.sit, 'eD', 0.5, 'in').x(L.sit - 0.5, { x: STC_X }, 0).x(L.sit, { x: STC_X + 4 }, 0.5).p(L.sit + 0.7, 'eE', 0.6); return T.end(); })();
// ---------------------------------------------------------------- where he is
const stcFallS = (v, t) => (v.fallT == null || v.fallShownT == null || v.fallFromT !== v.fallT ? -1 : t - Math.max(v.fallT, v.fallShownT)), stcInS = (v, t) => { const F = View.F, t0 = F && F.arrive && v.u ? F.arrive[v.u.id] : null; return t0 == null ? -1 : t - t0; };
function stcOneAt(T, s, R) { const w = { s }; for (const c in STC_CH) w[c] = arAt(T.X, c, s, R[c]); w.p = Object.assign({}, T.P.length ? poseAt(T.P, STCP, 'home', s) : STCP.home); return w; }
function stcSee(v, t, p) {
  const S = v.stS || (v.stS = { w: null }); if (S.t === t || !p) return S; const F = View.F, u = v.u, a = F.act && F.act.actor === u && F.act.sf && F.act.sf.st ? F.act : null, M = a && a.sf.st, R = Object.assign({}, STC_CH, { x: v.x, y: v.y, up: -(v.lift || 0), fl: v.flip ? 1 : 0 }), f = stcFallS(v, t), i = stcInS(v, t); let src = 'rest', L = null, s = 0;
  if (f >= 0) { src = 'fall'; L = STC_FLK; s = f; } else if (F.arrive && F.arrive[u.id] != null && i < STC_IN.len) { src = 'in'; L = STC_INK; s = Math.max(0, i); } else if (a) { src = a; if (!M.tr) { const T = stcNew(); if (u.arOpen || S.src === 'open') T.p(0.1, 'rE', 0.1); if (STCK[M.id]) STCK[M.id](a, M, T); M.tr = T.end(); } L = M.tr; s = arS(v, a, t); } else if (u.arOpen && !(v.hit && t - v.hit.t0 < 0.7)) src = 'open';
  if (S.src !== src) { S.from = S.w; S.t0 = t; S.d = src === 'fall' || src === 'in' || S.src === 'in' ? 0 : L ? 0.16 : 0.36; S.src = src; } const k = S.from && S.d ? smooth(clamp((t - S.t0) / S.d, 0, 1)) : 1, w = L ? stcOneAt(L, s, R) : Object.assign({ s: 0 }, R, { p: Object.assign({}, p) });
  if (src === 'open') { const q = (t * 1.15) % 1, e = q < 0.5 ? smooth(q * 2) : 1 - smooth(q * 2 - 1); w.p = poseMix(STCP.rD, STCP.rC, e); w.p.bn = q < 0.5 ? 1 : 0; w.p.lf = e > 0.4 ? 1 : 2; }
  if (k < 1) { const g = S.from; for (const c in STC_CH) if (c !== 'fl' && c !== 'tx' && c !== 'ty') w[c] = lerp(g[c], w[c], k); w.p = poseMix(g.p, w.p, k); if (!L) w.fl = R.fl; }
  // the legs come from how far he's gone, and his arm from what he's pointing at
  if (w.p.walk > 0.02) sixWalk(w.p, Math.abs(w.x - STC_X), 15, clamp(w.p.walk, 0, 1)); if (w.p.aim > 0.01) { const G = sixRig(w.p), d = w.fl > 0.5 ? -1 : 1; let A = Math.atan2(w.ty - (w.y - w.up + G.sR.y), (w.tx - w.x) * d - G.sR.x); if (A > 1) A -= TAU; stcAimAt(w.p, A, clamp(w.p.aim, 0, 1)); }
  S.w = w; S.t = t; S.a = a; S.M = M; S.s = s; S.k = k; return S;
}
ART.arSixshot = {
  rest: 'idle', mirror: true, wonPose: 'mL', poses: STCP, face: { x: 0, y: 0, size: 70 }, hitY: 24, hitX: 5, tall: 58, mass: 1, stepSfx: 'sixStep', shoulder: p => sixRig(p).sR, draw: stcDraw, cloth: stcCloth, camTall: 270, blurK: () => 0.12,
  hurt(h) { const H = STCP[h.parry ? 'parry' : 'hurt'], o = {}; for (const c of ['ff', 'fb', 'fby', 'drop', 'lean', 'tip', 'ht', 'rEx', 'rEy', 'rHx', 'rHy', 'wa', 'gs', 'lEx', 'lEy', 'lHx', 'lHy', 'face', 'hol', 'cn', 'lf', 'cfl']) o[c] = H[c]; return o; },
  // a coin over his knuckles, and now and then a look up at the rest of them
  idle(p, t, id) { castBreath(p, t, id); p.cp = (t * 0.8) % 1; const k = (t + id) % 9, e = smooth(clamp((k - 5.4) / 0.5, 0, 1)) * (1 - smooth(clamp((k - 7.2) / 0.6, 0, 1))); p.tip -= 26 * e; p.lean -= e; },
  state(v, p, t) {
    const S = stcSee(v, t, p), w = S.w; if (!w) return; for (const c in w.p) p[c] = w.p[c]; p.sil = w.sil; p.roll = w.roll; p.piv = 26; if (S.src !== 'rest' || S.k < 1) { v.x = Math.round(w.x); v.y = Math.round(w.y); v.lift = -Math.round(w.up); v.flip = w.fl > 0.5; v.alpha *= w.al; } if (p.cn > 0.5 && p.cn < 1.5) p.cp = (t * 0.8) % 1; v.shK = clamp(1 - w.up / 90, 0.3, 1); arTag(v, t);
  },
};
