'use strict';
// SIX-SHOT, a road boss (docs/plan/44-three-road-bosses.md, part three): a gunman with six rounds and a long coat, met at
// the fence line on the steppe (area 2 act 1). His look was picked by the user on 2026-12-12: C, the Showman
// (docs/look/foes/road-bosses/six-shot-looks.png). "Six-Shot" is the plan's stand-in name.
// His body, idle, entrance and fall: js/foes/sixshot.js. His moves' poses and effects, and the cylinder the player sees:
// js/foes/sixshot-fx.js.
//
// HIS RULE, SIX CHAMBERS (plan 44, 3.3; step 9). u.cyl is the cylinder: r, the six rounds in the order they were put in
// (null: none); s, the chamber he starts from; i, how many have been fired; tot, how many all fight (the drawing turns by
// it). He fires them in order, so what is coming is always on show. When they run out he reloads, which is his whole turn:
// u.cyl.open, until his next one. Then he takes more damage and more stagger (CYL_HURT, CYL_STAG in js/engine.js), and:
//   - dazed before his next turn, he fumbles: only SX_FUMBLE of the new rounds stay in;
//   - hurt for less than SX_NEED of his health, his next turn opens with a sabre move for free.
// From half health there is a Blank in every load; from a quarter he spins the cylinder before he shuts it, and where it
// starts isn't shown until the first round goes off (hid).
//
// ROUNDS (the ids in u.cyl.r): lead, bank, smoke, big, blank.
//   lead   one fast shot. Three ways of firing it, one for each place in a string: side-on, off the hip, off a heel turn
//   bank   a coin goes up over somebody; he shoots the coin, and the shot drops off it onto them a beat later
//   big    both hands, his weight behind it. Vulnerable, unless it is blocked perfectly or dodged
//   smoke  (sxSmoke) into the floor at his feet; he is gone in the cloud, and Close Shave comes out of it at once
//   blank  (sxBlank) he runs up and puts the pistol on somebody. It clicks. Half a beat later the sabre
// MOVES that use no round:
//   sxShave  Close Shave   out of the smoke, low: a rising cut (1.4), a turn and a backhand (2.0), the pistol's butt (2.75)
//   sxTail   Coat Tail     he plants himself with his back to them and throws the coat out wide; the sabre comes round from
//                          behind it, high (1.95), and round again, low (2.62). The coat always follows the blade
//   sxCoins  Two for One   (takes a Bank) two coins; one shot off the first, off the second, onto somebody; the second coin
//                          lands on somebody else's head
const SX_NEED = 0.05, SX_FUMBLE = 3, SX_FIRST = ['lead', 'bank', 'lead', 'big', 'smoke', 'bank'];
const SX_LOAD = { at: 1.2, gap: 0.2 };          // (s into the reload that the first round goes in, and between one and the next)
const sxAt = (C, k) => C.r[(C.s + k) % 6], sxLeft = C => C.r.filter(Boolean).length - C.i;
// A cylinder's worth: no two neighbours the same (round the back too, for the spin), at most two Big and one Smoke, at
// least one round to fear and one coin; from half health one Blank, never first
function sxRounds(F, u, first) {
  const C = u.cyl || { tot: 0 }, low = u.hp <= u.hpMax / 2, spin = u.hp <= u.hpMax / 4;
  let r = SX_FIRST.slice();
  if (!first) for (let n = 0; n < 200; n++) {
    r = Array.from({ length: 6 }, () => { const k = F.rng(); return k < 0.36 ? 'lead' : k < 0.64 ? 'bank' : k < 0.84 ? 'big' : 'smoke'; });
    if (low) r[1 + Math.floor(F.rng() * 5)] = 'blank';
    const c = k => r.filter(q => q === k).length;
    if (r.every((q, i) => q !== r[(i + 1) % 6]) && c('big') <= 2 && c('big') && c('smoke') <= 1 && c('bank') && c('lead')) break;
  }
  return { r, s: spin && !first ? Math.floor(F.rng() * 6) : 0, hid: spin && !first, i: 0, tot: C.tot || 0, open: false, hurt: 0, need: Math.round(u.hpMax * SX_NEED), loadT: null, fum: null };
}
const sxBlow = (def, i, L, tgt) => ({ def, i, L, input: 'guard', grade: null, pressT: null, d: null, dmg: 0, at: null, open: 0, holdT: null, tgt });
const sxBig = F => F.living('hero').slice().sort((a, b) => b.hp - a.hp || a.id - b.id)[0] || null;

// ---------------------------------------------------------------- the shots
// Each round: its keys from the moment its turn in the string begins, when the hammer falls, when it lands, and when the
// next may begin. keys past the landing are what he does with the kick of it.
const SX_SHOTS = {
  lead: [
    { fire: 0.9, hit: 0.97, len: 1.2, keys: [[0.2, 'ldSide', 0.2, 'out'], [0.46, 'ldUp', 0.22], [0.66, 'ldUp2', 0.18], [0.78, 'ldAim', 0.12, 'in'], [0.9, 'ldAim2', 0.12], [0.95, 'ldKick', 0.05, 'out'], [1.16, 'ldBack', 0.19]] },
    { fire: 0.82, hit: 0.89, len: 1.14, keys: [[0.2, 'lhLow', 0.2, 'out'], [0.5, 'lhCock', 0.24], [0.72, 'lhCock2', 0.2], [0.82, 'lhFire', 0.08, 'in'], [0.87, 'lhKick', 0.05, 'out'], [1.1, 'lhBack', 0.2]] },
    { fire: 1.02, hit: 1.09, len: 1.32, spin: 0.1, keys: [[0.14, 'spA', 0.14, 'in'], [0.17, 'spB', 0.03], [0.32, 'spC', 0.15, 'lin'], [0.35, 'spD', 0.03], [0.54, 'ldUp2', 0.19, 'out'], [0.76, 'ldUp2', 0.1], [0.88, 'ldAim', 0.12, 'in'], [1.02, 'ldAim2', 0.14], [1.07, 'ldKick', 0.05, 'out'], [1.28, 'ldBack', 0.19]] },
  ],
  bank: [{ toss: 0.46, fire: 1.2, hit: 1.62, len: 1.86, keys: [[0.28, 'bkCoin', 0.28], [0.4, 'bkDip', 0.12], [0.5, 'bkFlick', 0.1, 'out'], [0.82, 'bkAim', 0.28], [1.2, 'bkAim2', 0.3], [1.25, 'bkKick', 0.05, 'out'], [1.58, 'bkWatch', 0.3]] }],
  big: [{ fire: 1.36, hit: 1.43, len: 2.0, keys: [[0.3, 'bgDraw', 0.3], [0.44, 'bgDraw2', 0.12], [0.74, 'bgLean', 0.26, 'out'], [1.36, 'bgHold', 0.6], [1.41, 'bgKick', 0.05, 'out'], [1.6, 'bgSkid', 0.19, 'out'], [1.78, 'bgSet', 0.18]] }],
};
const SX_DEF = {
  lead: { input: 'guard', wt: 6, str: 1.0, wind: -0.34, sfx: 'sixCock', body: true, keys: [], round: 'lead' },
  bank: { input: 'guard', wt: 7, str: 1.15, wind: -0.42, sfx: 'sixWhine', body: true, keys: [], round: 'bank' },
  big: { input: 'guard', wt: 13, str: 1.9, wind: -0.5, sfx: 'sixCock2', body: true, keys: [], round: 'big', shock: true, inflict: { id: 'vuln', n: 2 } },
};
// The next n rounds, one after another (a.shots: { round, k, at, fire, hit, v, tgt, b }), each with somebody of its own: the
// first the one he chose, a Big whoever has the most health, the rest anyone standing
function sxFirePlan(F, a) {
  const u = a.actor, C = u.cyl, hs = F.living('hero'), n = a.move.n; let s = a.t0 + 0.12; a.shots = []; a.blows = []; a.callKeys = [];
  for (let j = 0; j < n; j++) {
    const r0 = sxAt(C, C.i + j), round = SX_SHOTS[r0] ? r0 : 'lead', V = SX_SHOTS[round], v = j % V.length, S = V[v], tgt = round === 'big' ? (j ? sxBig(F) : a.target) : j ? hs[Math.floor(F.aimRng() * hs.length)] : a.target, end = j === n - 1, rest = round === 'bank' ? sxRest(u, sxCoinN(u), tgt) : null;
    const b = sxBlow(SX_DEF[round], j, s + S.hit, tgt); a.blows.push(b);
    a.shots.push({ round, j, at: s, toss: S.toss && s + S.toss, spin: S.spin && s + S.spin, fire: s + S.fire, hit: s + S.hit, b, rest, get tgt() { return this.b.tgt; } });
    for (const k of S.keys) if (!end || k[0] <= S.hit + 0.2) a.callKeys.push([s + k[0], k[1], k[2], k[3]]);
    s += S.len;
  }
  a.target = a.blows[0].tgt; sxSpend(u, n);
}
function sxSpend(u, n) { const C = u.cyl; C.i = Math.min(6, C.i + n); C.tot += n; }
const sxAim = (F, u) => (u.cyl && sxAt(u.cyl, u.cyl.i) === 'big' ? sxBig(F) : null);
const sxFire = (n, name) => ({ name, who: 'sixshot', ranged: true, reach: 0, delay: 0.9 + 0.12 * n, stay: true, n, plan: sxFirePlan, aimAt: sxAim, lead: [],
  blows: [Object.assign({}, SX_DEF.lead, { at: 1, keys: [[0, 'sxEase', 0.1]] })], tail: [[0.46, 'sxEase', 0.26], [0.62, 'sxEase2', 0.16], [1.0, 'home', 0.36, 'out']], end: 1.05 });

// Two for One: the shot goes coin to coin to somebody, and the second coin comes down on somebody else (or the same one)
function sxCoinsPlan(F, a) {
  const hs = F.living('hero').filter(h => h !== a.target), other = hs.length ? hs[Math.floor(F.aimRng() * hs.length)] : a.target, B = a.blows;
  B[0].tgt = a.target; B[1].tgt = other; a.shots = [{ round: 'bank', j: 0, at: a.t0, fire: a.t0 + 1.36, hit: B[0].L, b: B[0], rest: sxRest(a.actor, sxCoinN(a.actor), a.target), get tgt() { return this.b.tgt; } }];
  sxSpend(a.actor, 1);
}
const SX_GOHOME = [[0.5, 'hbGath', 0.24], [0.6, 'hbGath', 0.06], [0.82, 'hbAir', 0.22, 'lin'], [1.04, 'hbLand', 0.22, 'lin'], [1.16, 'hbLand2', 0.12, 'out'], [1.42, 'shPut', 0.24], [1.5, 'shPut2', 0.08], [1.86, 'home', 0.34, 'out']];
Object.assign(MOVES, {
  sxOne: sxFire(1, 'One Shot'), sxTwo: sxFire(2, 'Two Shots'), sxThree: sxFire(3, 'Three Shots'),
  sxSmoke: {
    name: 'Smoke', who: 'sixshot', ranged: true, reach: 0, delay: 0.001, stay: true, stance: 'sxCloud', fireAt: 0.84, blows: [],
    lead: [[0.28, 'smUp', 0.28, 'out'], [0.6, 'smDown', 0.26], [0.84, 'smDown2', 0.2], [0.89, 'smKick', 0.05, 'out'], [1.2, 'smHat', 0.28], [1.42, 'smHat', 0.1], [1.7, 'sxCloud', 0.28]],
    tail: [], end: 1.7,
  },
  sxBlank: {
    name: 'One Shot', who: 'sixshot', reach: 37, delay: 1.1, prep: (F, a) => { sxSpend(a.actor, 1); a.clickT = a.t0 + a.move.clickAt; }, clickAt: 1.5,
    lead: [[0.26, 'blSet', 0.24], [0.4, 'blRun0', 0.14, 'in'], [1.0, 'blRun1', 0.6, 'lin'], [1.18, 'blPoke', 0.18, 'out'], [1.46, 'blPoke2', 0.24], [1.52, 'blClick', 0.04], [1.66, 'blClick2', 0.14]],
    blows: [{ at: 1.96, input: 'guard', wt: 9, str: 1.35, wind: -0.22, sfx: 'sixDraw', body: true, cut: true, keys: [[-0.14, 'blGrip', 0.14], [0, 'blCut', 0.1, 'in'], [0.1, 'blCutF', 0.1, 'out']] }],
    tail: SX_GOHOME, end: 1.9,
  },
  sxShave: {
    name: 'Close Shave', who: 'sixshot', reach: 33, delay: 1.1,
    lead: [[0.34, 'shCoil', 0.32], [0.78, 'shCoil2', 0.4], [0.92, 'shGo', 0.14, 'in'], [1.16, 'shRun', 0.24, 'lin']],
    blows: [
      { at: 1.4, input: 'guard', wt: 7, str: 0.8, wind: -0.2, sfx: 'sixBlade', body: true, cut: true, keys: [[-0.11, 'shLow', 0.13, 'out'], [0, 'shRise', 0.08, 'in'], [0.1, 'shRiseF', 0.1, 'out']] },
      { at: 2.02, input: 'guard', wt: 7, str: 0.85, wind: -0.2, sfx: 'sixBlade', body: true, cut: true, keys: [[-0.32, 'shT0', 0.13], [-0.29, 'shT1', 0.03], [-0.14, 'shT2', 0.15, 'lin'], [-0.11, 'shT3', 0.03], [0, 'shBack', 0.11, 'lin'], [0.1, 'shBackF', 0.1, 'out']] },
      { at: 2.78, input: 'guard', wt: 10, str: 1.15, wind: -0.24, sfx: 'sixButt', body: true, butt: true, keys: [[-0.38, 'shLift', 0.21, 'out'], [-0.12, 'shLift2', 0.24], [0, 'shButt', 0.1, 'in'], [0.1, 'shButtF', 0.1, 'out']] },
    ],
    tail: SX_GOHOME, end: 1.9,
  },
  sxTail: {
    name: 'Coat Tail', who: 'sixshot', reach: 35, delay: 1.1,
    lead: [[0.26, 'blSet', 0.24], [0.38, 'ctRun0', 0.12, 'in'], [0.92, 'ctRun1', 0.54, 'lin'], [1.06, 'ctA', 0.14, 'out'], [1.09, 'ctB', 0.03], [1.36, 'ctHide', 0.27, 'out'], [1.74, 'ctHide2', 0.36]],
    blows: [
      { at: 1.98, input: 'guard', wt: 8, str: 1.0, wind: -0.22, sfx: 'sixBlade', body: true, cut: true, keys: [[-0.14, 'ctC', 0.1, 'in'], [-0.11, 'ctD', 0.03], [0, 'ctCut', 0.11, 'lin'], [0.1, 'ctCutF', 0.1, 'out']] },
      { at: 2.7, input: 'guard', wt: 9, str: 1.15, wind: -0.22, sfx: 'sixBlade', body: true, cut: true, keys: [[-0.4, 'ctE', 0.15], [-0.37, 'ctG', 0.03], [-0.16, 'ctI', 0.2], [-0.13, 'ctJ', 0.03], [-0.06, 'ctLowM', 0.07, 'lin'], [0, 'ctLow', 0.06, 'lin'], [0.12, 'ctLowF', 0.12, 'out']] },
    ],
    tail: SX_GOHOME, end: 1.9,
  },
  sxCoins: {
    name: 'Two for One', who: 'sixshot', ranged: true, reach: 0, delay: 1.1, stay: true, prep: sxCoinsPlan, plan: () => {}, tossAt: 0.46, pings: [1.42, 1.62],
    lead: [[0.28, 'bkCoin', 0.28], [0.4, 'bkDip', 0.12], [0.5, 'bkFlick', 0.1, 'out'], [0.84, 'bkAim', 0.3], [1.36, 'bkAim2', 0.44], [1.41, 'bkKick', 0.05, 'out'], [1.74, 'bkWatch', 0.3]],
    blows: [
      { at: 1.98, input: 'guard', wt: 8, str: 1.25, wind: -0.36, sfx: 'sixWhine', body: true, keys: [[0, 'bkWatch', 0.1]] },
      { at: 2.82, input: 'guard', wt: 3, str: 0.4, wind: -0.5, sfx: 'sixCoinFall', body: true, coin: true, keys: [[-0.3, 'bkNod', 0.3], [0, 'bkNod', 0.1]] },
    ],
    tail: [[0.4, 'sxEase', 0.3], [0.56, 'sxEase2', 0.16], [0.95, 'home', 0.36, 'out']], end: 1.0,
  },
  sxReload: {
    name: 'Reload', who: 'sixshot', ranged: true, reach: 0, delay: 1.6, calm: true, bare: true, prep: (F, a) => { a.actor.cyl.loadT = a.t0; }, stay: true, stance: 'sxLoad', blows: [],
    lead: [[0.28, 'rlDown', 0.28], [0.46, 'rlOpen', 0.14, 'out'], [0.68, 'rlTip', 0.18], [0.78, 'rlTip2', 0.08], [0.88, 'rlTip', 0.08], [1.08, 'rlBelt', 0.18]].concat(...[0, 1, 2, 3, 4, 5].map(j => {
      const t = SX_LOAD.at + SX_LOAD.gap * j; return j < 5 ? [[t, 'rlIn', 0.1], [t + 0.1, 'rlBelt', 0.1]] : [[t, 'rlIn', 0.1]]; })).concat([[2.5, 'sxLoad', 0.28]]),
    tail: [], end: 2.5,
  },
});

// What he does (the rounds decide most of it): finish what Smoke began, or take the free cut an unhurt reload earns him; then
// the next rounds. Straight, Bank and Big go together, up to three at a time; Smoke and Blank are turns of their own.
// With one or two left he may keep them and come in behind his coat instead (never twice running).
const SX_STRING = ['lead', 'bank', 'big'];
function sixAi(F, u) {
  const C = u.cyl, M = u.mem, go = id => { M.last = id; return id; };
  if (C.open) { C.open = false; C.shutT = F.t; if (C.hurt < C.need) M.free = true; fightEmit(F, 'cylShut', { unit: u, free: !!M.free }); }
  if (u.stance === 'sxCloud') { u.stance = null; return go('sxShave'); }
  u.stance = null;
  if (M.free) { M.free = false; return go(F.rng() < 0.5 ? 'sxShave' : 'sxTail'); }
  const left = sxLeft(C), next = left > 0 ? sxAt(C, C.i) : null;
  // (step 11) at half health Fan the Hammer, at a quarter High Noon, once each: both take a full cylinder, so he may throw
  // away what is left and load again first
  const big = !M.fanned && u.hp <= u.hpMax / 2 ? 'sxFan' : !M.nooned && u.hp <= u.hpMax / 4 ? 'sxNoon' : null;
  if (big && left === 6) { C.hid = false; M[big === 'sxFan' ? 'fanned' : 'nooned'] = true; return go(big); }
  if (!next || big) {
    const t = u.cyl = sxRounds(F, u); t.open = true; t.loadT = F.t + 9; t.spent = C.i;
    if (big) { t.r = big === 'sxFan' ? Array(6).fill('lead') : ['big'].concat(Array(5).fill('lead')); t.s = 0; t.hid = false; }          // (a load of one kind: something is coming)
    return go(u.took && u.took.id ? 'sxDrink' : 'sxReload');
  }
  const coins = (u.coins || []).length, meet = ['sxTail', 'sxShave', 'sxBlank', 'sxPinch'].includes(M.last);
  if (coins > 1 && (next === 'lead' || next === 'bank') && F.rng() < 0.6 + 0.1 * coins) { C.hid = false; return go('sxChange'); }
  if (!u.took && !meet && F.n - (M.pinched == null ? -9 : M.pinched) > 18 && F.rng() < 0.3 && sxLoot(F, F.living('hero')[0])) { M.pinched = F.n; return go('sxPinch'); }
  if (left <= 2 && M.last !== 'sxTail' && M.last !== 'sxShave' && F.rng() < 0.45) return go('sxTail');
  C.hid = false;          // (the first one off after a spin: where he is in it shows again)
  if (next === 'smoke') { sxSpend(u, 1); return go('sxSmoke'); }
  if (next === 'blank') return go('sxBlank');
  if (next === 'lead' && M.trick !== 'sxBow' && F.rng() < 0.32) return go(M.trick = 'sxBow');
  if (next === 'big' && M.trick !== 'sxJam' && F.rng() < 0.4) return go(M.trick = 'sxJam');
  if (next === 'bank' && F.living('hero').length > 1 && F.rng() < 0.45) return go('sxCoins');
  let run = 1; while (run < 3 && run < left && SX_STRING.includes(sxAt(C, C.i + run))) run++;
  const k = F.rng(), n = run === 1 ? 1 : run === 2 ? (k < 0.35 ? 1 : 2) : k < 0.2 ? 1 : k < 0.65 ? 2 : 3;
  return go(['sxOne', 'sxTwo', 'sxThree'][n - 1]);
}
KITS.sixshot = { name: 'Six-Shot', art: 'sixshot', bossy: true, rounds: sxRounds,
  // (step 14: node tools/area2bal.js 120 six-shot; tools/humanrun.html?fight=sixshot&lv=10&party=mage,duelist&bench=archer,healer)
  hp: 10500, stats: { str: 50, mag: 14, def: 18, res: 18, spd: 40, eva: 0 }, stagger: 50, weak: [], resist: [],
  moves: ['sxOne', 'sxTwo', 'sxThree', 'sxSmoke', 'sxBlank', 'sxShave', 'sxTail', 'sxCoins', 'sxReload'], ai: sixAi,
  // dazed with the cylinder open: he fumbles, and half the rounds are on the floor
  onBroken(F, u) {
    const C = u.cyl; u.mem.free = false; if (!C || !C.open) return;
    C.open = false; C.fum = F.t; C.s = 0; C.hid = false; C.r = C.r.map((q, i) => (i < SX_FUMBLE ? q : null));
    fightEmit(F, 'cylFumble', { unit: u });
  } };
FIGHTS.sixshot = { name: 'Six-Shot', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: 'sixshot', x: 452, y: FIGHT_Y }] };
FIGHTS.sixshotAct = withParty(FIGHTS.sixshot, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }, { kind: 'healer' }]);
