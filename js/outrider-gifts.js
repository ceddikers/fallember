'use strict';
// WHAT THE OUTRIDER GIVES (docs/plan/56-three-more-secret-bosses.md, section 3.7, step 12). Her road event: js/flats.js.
//   Spur, Back in the Saddle, Running Start   her boons, one to pick each time she is beaten.
//   Her Whistle      a keepsake: once a fight, anyone can spend their turn to call her horse through the enemies (More, Whistle).
//   The Long Sabre   Simon's relic sword, the first time she is beaten. A second Heartstone after that.
// (The plan called the second boon Second Wind. There is already a boon of that name, so it is Back in the Saddle.)

// ---------------------------------------------------------------- the Long Sabre, its shape
// Slim and very long, no guard at all, the grip wound in her blue cord with two long ends flying. (The user's pick of three, 2026-12-20:
// "Slim, no guard".)
if (typeof WEAPON_LOOKS !== 'undefined') {
  const STEEL = ['#1c2438', '#5a6a88', '#b4c4dc', '#ffffff'], BLUE = ['#123a5c', '#2a6a9c', '#58a0d2', '#b4dcf8'], BRASS = ['#4a2e0c', '#9a6a20', '#dca844', '#ffeaa8'];
  WEAPON_LOOKS.longSabre = { ouSab: true, len: 33, bow: 3.2, half: [[0, 1.1], [0.1, 1.25], [0.7, 1.2], [0.9, 0.9], [1, 0.2]], steel: STEEL, guardC: BRASS, cord: BLUE, w: 1.2 };
}
if (typeof lookRapier === 'function') {
  const ouRapier0 = lookRapier;
  lookRapier = function (at, L) {
    if (!L.ouSab) return ouRapier0(at, L);
    const S = Looks.ramp(L.steel), G = Looks.ramp(L.guardC), C = Looks.ramp(L.cord), n = 14;
    // the blade: bowed out to one side, its point back on the line of his arm (so every thrust still ends where it did)
    const half = u => { const H = L.half; let i = 0; while (i < H.length - 2 && u > H[i + 1][0]) i++; return lerp(H[i][1], H[i + 1][1], clamp((u - H[i][0]) / (H[i + 1][0] - H[i][0]), 0, 1)); };
    const mid = u => at(1.5 + (L.len - 1.5) * u, L.bow * Math.sin(Math.PI * Math.pow(u, 1.15))), P = []; for (let i = 0; i <= n; i++) P.push(mid(i / n));
    prPart(); prChain(P, P.map((_, i) => half(i / n)), S, 0.6);
    for (let i = 1; i < n; i++) prLine(P[i], P[i + 1], i > n - 4 ? S.h : S.l, true);
    prDot(P[n - 1], S.h); prDot(P[6], S.h);
    prPart(); prEll(at(1.2), 1.2, 1.2, G, 0.6); prPart(); prCap(at(-2), at(-4, -1.4), 1.2, 0.7, G, 0.6); prDot(at(-3.8, -1.6), G.h);
    // her blue cord: round the grip, and the ends of it
    prPart(); prCap(at(-1.8), at(0.4), 0.9, 0.9, C); prDot(at(-1.2), C.d); prDot(at(0), C.h);
    const pm = at(-3), long = 8.5;
    prPart(); prChain([pm, { x: pm.x - 1.2, y: pm.y + long * 0.45 }, { x: pm.x - 0.6, y: pm.y + long }], [0.8, 0.7, 0.5], C);
    prPart(); prChain([pm, { x: pm.x + 1, y: pm.y + long * 0.4 }, { x: pm.x + 1.8, y: pm.y + long * 0.8 }], [0.7, 0.6, 0.5], C); prDot({ x: pm.x - 0.6, y: pm.y + long }, C.h); prDot({ x: pm.x + 1.8, y: pm.y + long * 0.8 }, C.h);
  };
}
// the sword itself: the first hit of each attack (fx sabreFirst, below)
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.longSabre = NEW_WEAPONS.longSabre = { name: 'The Long Sabre', slot: 'weapon', who: 'duelist', rar: 4, relic: true, own: 'THE OUTRIDER', stat: { str: 28, spd: 3 },
    fx: { sabreFirst: 0.4 }, text: "The first hit of each of Simon's attacks deals 40% more damage.",
    fx5: { sabreFirst: 0.6 }, text5: "The first hit of each of Simon's attacks deals 60% more damage.", embers: 200 };
  // its picture in the bags: long, bent, a blue cord off the grip
  if (typeof IT_ART !== 'undefined') { IT_ART.longsabre = '...........w/..........wl/.........wls/.........wl./........wls./.......wls../......wls.../....wwls..../.yowls....../.boo......../Bu.uu......./U..U........'; IT_SPECIAL.longSabre = 'longsabre'; }
  ITEMS.relic_longSabre = { name: 'Relic: The Long Sabre', rar: 4, kind: 'relic', gear: 'longSabre' };
}

// ---------------------------------------------------------------- her boons, and the whistle
Object.assign(FIGHT_MODS, {
  spur: 0,            // Spur: each turn a fighter takes makes them this much faster, up to SPUR_MAX times; losing HP clears it
  saddle: 0,          // Back in the Saddle: once a fight each, falling under this share of their HP brings a fighter's next turn at once
  runStart: 0,        // Running Start: the first attack of a fighter who has just been swapped in deals this much more
  whistle: 0,         // Her Whistle: 1, the party can call her horse once a fight
  sabreFirst: 0,      // The Long Sabre: the first hit of each of his attacks deals this much more
});
const SPUR_MAX = 3, SADDLE_HEAL = 0.35, WHISTLE_PUSH = 0.5;
Object.assign(BOONS, {
  spur:     { party: true, tier: 2, set: true, own: 'THE OUTRIDER', name: 'Spur', text: 'Each turn a fighter takes makes them 8% faster, up to 24%. They lose it when they lose HP.', mod: { spur: 0.08 } },
  saddle:   { party: true, tier: 2, set: true, own: 'THE OUTRIDER', name: 'Back in the Saddle', text: 'The first time each fighter drops below 40% HP in a fight, they heal 35% and get their next turn right away.', mod: { saddle: 0.4 } },
  runStart: { party: true, tier: 2, set: true, own: 'THE OUTRIDER', name: 'Running Start', text: "A fighter who has just swapped in deals 50% more damage with their first attack.", mod: { runStart: 0.5 } },
  kWhistle: { party: true, keep: true, set: true, tier: 2, name: 'Her Whistle', text: "Once each fight, anyone can use their turn to whistle (under More). Her horse runs over every enemy and pushes their turns back.", mod: { whistle: 1 } },
});
const OUTRIDER_BOONS = ['spur', 'saddle', 'runStart'];
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // a spur: the band that goes round the heel, and the little wheel on its neck
    spur: ['...............', '.gggggg........', '.gggggggg......', '.......ggg.....', '........ggg.s..', '.........gg.s..', '.........ggsss.', '.........ssswsss', '.........ggsss.', '.........gg.s..', '........ggg.s..', '.......ggg.....', '.gggggggg......', '.gggggg........', '...............'],
    // a saddle from the side, its stirrup hanging
    saddle: ['...........bb..', '..b.......bbbb.', '.bbb.....bbbbb.', '.bbbbbbbbbbbbb.', '..ccccccccccb..', '..bbbbbbbbbbb..', '...BBBBBBBBB...', '....bbbbbbb....', '....bbcccbb....', '....bbbbbbb....', '.....bbbbb.....', '.......B.......', '......sss......', '.....s...s.....', '.....sssss.....'],
    // a boot coming down at a run, the air streaming off the back of it
    runStart: ['.......bbbbb...', '.......ccccc...', '.iii...bbbbb...', '.......bbbbb...', '.......bbbbb...', '.......bbbbb...', 'iiii...bbbbbb..', '.......bbbbbbbb', '.......bbbbbbbb', '.......bbbbbbbb', '.iii...BBBBBBBB', '.......BBB..BBB'],
    // a bone whistle on her blue cord
    kWhistle: ['..IIII.........', '.II..II........', '.I....I........', '.I....II.......', '.II...nnn......', '..II.nnnnn.....', '...IInnNnnn....', '......nnnnnn...', '.......nnNnnn..', '........nnnnnn.', '.........nnnnnn', '..........nnnn.', '...........nn..', '...............', '...............'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
// beside a fighter's name (main.js unitStatuses asks)
function giftStatuses(F, u, add) {
  if (u.side !== 'hero' || u.down) return;
  if (u.spurN) add('spur', u.spurN);
  if (u.runUp) add('runStart');
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'spur', name: 'Spur', icon: 'spur', short: '8% faster for each one. Lost when they lose HP.', full: 'Comes from the Spur boon. Each turn a fighter takes makes them 8% faster, up to 24%. Losing HP takes it all away.' },
  { id: 'runStart', name: 'Running Start', icon: 'runStart', short: 'Their first attack deals 50% more damage.', full: 'Comes from the Running Start boon. A fighter who has just swapped in deals 50% more damage with their first attack.' },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof STATUS_ART !== 'undefined') Object.assign(STATUS_ART, {
  spur: { pal: { g: '#eeb642', G: '#c27c26', w: '#f6f1e6', s: '#b8b8c6' }, rows: ['ggg....', '..gg.s.', '...gsss', '...Gwss', '...Gsss', '..GG.s.', 'GGG....'] },
  runStart: { pal: { i: '#9cd4ff', b: '#c8884a', B: '#7c4a26', c: '#f0c888' }, rows: ['...ccc.', 'ii.bbb.', '...bbb.', 'ii.bbb.', '...bbbb', 'ii.bbbb', '...BBBB'] },
});

// ---------------------------------------------------------------- the rules
{
  const giftBoost = (F, a, b, beat) => {
    const u = a.actor; if (!u || u.side !== 'hero' || beat || a.move.ally || !((b.def.str || 0) + (b.def.mag || 0))) return 1;
    let k = 1 + (a.runUp || 0);
    const M = modsOf(F, u); if (M.sabreFirst && !b.def.partner) { if (a.sabreAt == null) { a.sabreAt = b.i; if (a.id !== kitBasic(u)) fightBoonOnce(F, a, u, 'sabreFirst'); } if (a.sabreAt === b.i) k *= 1 + M.sabreFirst; }
    return k;
  };
  const tb0 = twBoost; twBoost = function (F, a, b, beat) { return tb0(F, a, b, beat) * giftBoost(F, a, b, beat); };

  const faster = (u, n) => { if (u.spurSpd == null) u.spurSpd = u.spd; u.spurN = n; return u.spurSpd; };
  const tr0 = turnReady; turnReady = function (F) {
    tr0(F);
    // (a hit can land in the middle of their own move, which sets their next turn as it ends, so it is put right here)
    for (const h of F.units) if (h.saddleUp) { h.saddleUp = false; if (!h.down && h.side === 'hero') { h.next = Math.min(h.next, F.now - 1e-6); const n = Math.min(h.hpMax - h.hp, Math.round(h.hpMax * SADDLE_HEAL)); h.hp += n; fightEmit(F, 'fxTick', { unit: h, id: 'regen', heal: n }); } }
  };
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const n0 = F.stats.turns, out = nt0.apply(this, arguments), u = F.turn;          // (a turn that goes on isn't another turn)
    if (F.stats.turns !== n0 && u && u.side === 'hero' && !u.down && F.mods.spur && (u.spurN || 0) < SPUR_MAX) { const n = (u.spurN || 0) + 1; u.spd = Math.round(faster(u, n) * (1 + F.mods.spur * n)); if (n === SPUR_MAX) fightBoon(F, u, 'spur'); }
    return out;
  };
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) {
    const was = u.hp, out = fh0.apply(this, arguments);
    if (u.side !== 'hero' || u.hp >= was) return out;
    if (u.spurN) { u.spurN = 0; u.spd = u.spurSpd; }
    const line = u.hpMax * (F.mods.saddle || 0);
    if (line && !u.saddled && !u.down && u.hp > 0 && was >= line && u.hp < line) { u.saddled = u.saddleUp = true; u.next = Math.min(u.next, F.now); fightBoon(F, u, 'saddle'); }
    return out;
  };
  const em0 = fightEmit; fightEmit = function (F, type, data) {
    if (type === 'swap' && data && F.mods && F.mods.runStart) { data.out.runUp = 0; data.inn.runUp = F.mods.runStart; }
    return em0(F, type, data);
  };
  const fs0 = fightStart; fightStart = function (F, u, id) {
    const out = fs0.apply(this, arguments), a = F.act;
    if (a && a.actor === u && u.runUp && !a.move.ally && (a.move.blows || []).length) { a.runUp = u.runUp; u.runUp = 0; fightBoon(F, u, 'runStart'); }
    return out;
  };
}

// auto-battle with Running Start: whoever has the turn hands it to the fittest on the bench
if (typeof autoSwap === 'function') {
  const as0 = autoSwap; autoSwap = function (F) {
    const u = F.turn; if (as0(F)) return true; if (!F.mods.runStart || !u || u.side !== 'hero' || u.kind === 'hero' || u.runUp) return false;
    const fit = (F.bench || []).filter(b => !b.down && b.hp > b.hpMax * 0.4).sort((a, b) => b.hp / b.hpMax - a.hp / a.hpMax)[0]; return fit ? F.swap(u, fit) : false;
  };
}

// ---------------------------------------------------------------- the whistle
// One blow on every enemy, no press, as strong for whoever whistles (it goes by their better stat). It lands at OU_CALL.hit as the
// horse reaches the first of them; the rest are struck as it gets to them (View.splashLands, below).
const OU_CALL = { blow: 0.34, hit: 1.5, v: 430 };
for (const [id, stat] of [['whistle', 'str'], ['whistleM', 'mag']]) MOVES[id] = {
  name: 'Whistle', who: 'hero', ranged: true, all: true, noCut: true, delay: 1, whistle: true, hint: "Call the Outrider's horse to trample all enemies and delay their turns. No timing needed. Once per fight.", prompt: () => '',
  lead: [[0.16, 'whstW', 0.16], [0.3, 'whst', 0.1], [0.95, 'whst', 0], [1.15, 'idle', 0.2]],
  blows: [{ at: OU_CALL.hit, input: 'auto', wt: 12, [stat]: 2.2, pushAll: WHISTLE_PUSH, keys: [] }], tail: [], end: 2.3,
};
const whistleMove = u => ((u.st.mag || 0) > (u.st.str || 0) ? 'whistleM' : 'whistle');
const whistleOk = F => !!(F && F.mods.whistle && !F.whistled);
{
  const mf0 = makeFight; makeFight = function () {
    const F = mf0.apply(this, arguments), ch0 = F.choose;
    F.choose = c => {
      if (c.cmd !== 'whistle') return ch0(c);
      const u = F.turn; if (F.phase !== 'menu' || F.over || !u || u.side !== 'hero' || !whistleOk(F)) return false;
      const E = F.living('enemy'); if (!E.length) return false;
      F.whistled = true; F.inputs.push([F.t, 'whistle']);
      fightStart(F, u, whistleMove(u), E.reduce((b, q) => (q.x < b.x ? q : b))); fightBoon(F, u, 'whistle');
      if (typeof View !== 'undefined' && View.F === F && typeof whistleRide === 'function') whistleRide(View, F.act);
      return true;
    };
    return F;
  };
}
// Auto-battle: what it deals, and the turns it wins back, against everything else they could do
if (typeof autoOptions === 'function') {
  const ao0 = autoOptions; autoOptions = function (F) {
    const out = ao0(F), u = F.turn, E = F.living('enemy'); if (!u || !E.length || !whistleOk(F)) return out;
    const m = MOVES[whistleMove(u)], left = E.reduce((n, e) => n + e.hp, 0), est = E.reduce((n, e) => n + Math.min(e.hp, autoDamage(F, u, m, e).dmg), 0);
    if (left > est) { out.push({ cmd: 'whistle', target: E[0].id, v: est + E.reduce((n, e) => n + autoHit(F, e, u) * WHISTLE_PUSH * pushRes(e), 0) }); out.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0)); }
    return out;
  };
}
// two fingers up to the mouth
if (typeof ART !== 'undefined' && ART.heroGC && ART.heroGC.poses && ART.heroGC.poses.toss) for (const [k, H] of [['mage', { rEx: 6, rEy: -17, rHx: 3, rHy: -24 }], ['duelist', { lEx: 12, lEy: -22, lHx: 9, lHy: -29 }], ['archer', { rEx: 12, rEy: -22, rHx: 9, rHy: -29 }], ['healer', { lEx: 13, lEy: -22, lHx: 9, lHy: -29 }]]) {
  const P = ART[k] && ART[k].poses; if (!P || !P.tossF) continue;
  P.whst = Object.assign({}, P.tossF, H, { lean: -1 }); P.whstW = Object.assign({}, P.tossF, { lean: 1 });
}

// her horse on its own, flat out, from behind the party and off the far side
function whistleRide(V, a) {
  const F = V.F, t0 = a.t0, E = F.living('enemy'), H = F.living('hero'), y1 = Math.round(a.target.y) - 2, y0 = Math.min(y1, Math.min(...H.map(h => h.y)) - 12), hx = Math.max(...H.map(h => h.x)) + 4, hit = t0 + OU_CALL.hit, x = t => a.target.x - 30 + (t - hit) * OU_CALL.v, st = {}, v = { x: 0, y: y0, lift: 0, u: { id: 0, side: 'hero', kind: 'whistleHorse' } };
  const lane = t => Math.round(lerp(y0, y1, smooth(clamp((x(t) - hx) / Math.max(40, a.target.x - 40 - hx), 0, 1))));          // (behind the party, then down onto the line of the enemies)
  let blown = false, neigh = false;
  (V.props || (V.props = [])).push({ F, t0, t1: t0 + 4, y: lane, draw: (q, t) => {
    if (!blown && t >= t0 + OU_CALL.blow) { blown = true; Sfx.play('ouWhist', Math.max(0, t0 + OU_CALL.blow - t)); }
    if (!neigh && t >= t0 + OU_CALL.blow + 0.45) { neigh = true; Sfx.play('ouNeigh'); }
    const X = x(t), y = lane(t); if (X < -90 || X > AW + 90) return;
    const p = Object.assign({}, OU_POSES.oGo || OU_POSES.ride, { rn: 0, sl: 2, wd: 1, tn: 1, fl: 0 }); v.x = X; v.y = y; v.p = p; ouRide(v, p, 'gallop', X + 300, 1);
    const C = ART.outhorse.cloth(p, t); if (C.tail) C.tail.dir += 7 * Math.sin(t * 11);
    ART.outhorse.draw(p, st, { cloth: clothRest(C) }); const A = Light.at(X); sprDraw(q, st, X, y, { shade: A.shade, rimL: A.rimL, rimR: A.rimR });
  } });
  V.shake = { t0: hit, amp: 4, dir: 1, len: 0.24 };
}
if (typeof View !== 'undefined') {
  // the camera: in on whoever whistles, then back out for the horse to cross the whole field
  const sp0 = View.spotOf; View.spotOf = function (a) {
    if (!a || !a.move.whistle) return sp0.call(this, a);
    const v = this.of(a.actor); return !v || this.F.t > a.t0 + OU_CALL.blow + 0.36 || Settings.motion === 'reduced' ? null : { x: v.x + 46, z: CAM.z + 0.45 };
  };
  const sl0 = View.splashLands; View.splashLands = function (e) {
    if (!e.act.move.whistle) return sl0.call(this, e);
    for (const s of e.splash || []) sl0.call(this, Object.assign({}, e, { t: e.t + Math.max(0, (s.unit.x - e.act.target.x) / OU_CALL.v), splash: [s], heals: [] }));
  };
}
