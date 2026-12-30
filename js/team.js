'use strict';
// ALL OF US: THE TEAM MOVE (2026-12-27, docs/plan/89-pair-moves-storm.md). The user: "design a full-on TEAM move that is super awesome and takes inspiration
// from team moves from Naruto Storm games like akatsuki, hokages, team 7, madara obito". And (2026-12-28): "less like tagging out and the others waiting, and more
// like everyone doing their own thing/little partners with each other". Everybody who has joined gets up from round the campfire and goes in together, and when the
// enemies still get up every one of them puts something in the fire. What gets up out of it is a knight as tall as the sky, wearing something from each of them (js/team-knight.js), and it swings once.
//   Who:   Ash's turn, three of them standing in front, all three rings full, once a fight. Whoever is on the bench joins in.
//   Built: for the party you've got. OFT.clock() lays the film out for them: whoever hasn't joined has no part in it, and the knight goes without theirs.
// The places: js/team-sets.js. The fight: js/team-fight.js. The knight on its feet and its blow: js/team-end.js. The frame it plays in: js/pairkit.js.

const OFU_PART = { hero: 'sword', duelist: 'armor', archer: 'wings', mage: 'cloak', healer: 'lantern' };
const OFU_LINE = ['archer', 'duelist', 'hero', 'mage', 'healer'];          // left to right, stood in a row
const OFU_SEAT = { archer: [160, 282, false], hero: [204, 302, false], healer: [282, 271, true], mage: [303, 303, true], duelist: [343, 285, true] };
const OFU_GUARD = { archer: [147, 197, 0], duelist: [180, 198, 0], hero: [217, 199, 0], mage: [256, 187, 1], healer: [289, 173, 1] };          // where each stands on the crosspiece of its sword

const OFT = {
  // ---------------------------------------------------------------- who, and whether they can
  crew(F) { const L = F.units.concat(F.bench || []).filter(u => u.side === 'hero' && OFU_PART[u.kind] && !u.down && !u.off && u.hp > 0 && !u.guest), out = {}; for (const u of L) if (!out[u.kind]) out[u.kind] = u; return out; },
  front(F) { return F.units.filter(u => u.side === 'hero' && OFU_PART[u.kind] && !u.down && !u.off); },
  knows() { if (window.TEAM_ON) return true; const b = typeof Bank !== 'undefined' && Bank.story && Bank.story.bonds; return !!(b && (b.moves || []).length >= 2); },
  here(F) { const u = F && F.turn; return !!(u && u.kind === 'hero' && u.side === 'hero' && this.knows() && !F.teamUsed && this.front(F).length >= 3 && !(F.def && F.def.duel) && !F.sisStep); },
  why(F) {
    const busy = this.front(F).find(q => q !== F.turn && typeof PAIR_BUSY !== 'undefined' && PAIR_BUSY.find(id => fxHas(q, id))); if (busy) return KITS[busy.kind].name + ' cannot act right now';
    if (F.odOn) { const low = this.front(F).filter(q => KITS[q.kind].ult && q.od < OD_MAX); if (low.length) return 'Needs all three ultimate rings full. ' + low.map(q => KITS[q.kind].name + ': ' + Math.floor(q.od) + '%').join(', '); } return null;
  },
  ready(F) { return this.here(F) && !F.over && F.living('enemy').length > 0 && !this.why(F); },
  // Each extra fighter adds blows. Scale the set so a fourth fighter still adds damage at comparable stats.
  power(n, foes) { return ({ 3: 1.89, 4: 1.69 }[n] || 1.53) * (foes >= 3 ? 0.58 : foes === 2 ? 0.74 : 1); },
  // A new fighter can take over earlier hits as well as add their own. Compare all
  // legal lineups obtainable by omitting lower-level fighters, including trios inside a quintet.
  // Only the choreography is constant. Never cache damage, fighters or target state.
  patterns: new Map(),
  lineups(W) {
    const key = W.join();
    if (!this.patterns.has(key)) {
      const options = [];
      for (let mask = 1; mask < (1 << W.length); mask++) {
        const who = W.filter((_, i) => mask & (1 << i));
        if (who.length >= 3 && who.includes('hero')) options.push({ who, blows: this.blows(who) });
      }
      this.patterns.set(key, options);
    }
    const options = this.patterns.get(key);
    if (W.length === 3 || typeof Levels === 'undefined') return options;
    // Keep every highest-level fighter. Equal-level casts therefore keep exactly their old damage.
    const top = Math.max(...W.map(k => Levels.level(k))), keep = W.filter(k => Levels.level(k) === top);
    return options.filter(p => keep.every(k => p.who.includes(k)));
  },
  // Each smaller team uses the same timing, hit bonuses, crits and spread rolls in
  // order. Its own hops, elements, armor, rounding and Break timing determine its total.
  floor(F, a, W, target) {
    const options = this.lineups(W).filter(p => p.who.length < W.length);
    if (!options.length) return null;
    const foes = F.living('enemy').map(e => ({ ...e, st: { ...e.st }, fx: { ...e.fx } }));
    const M = modsOf(F, a.actor);
    const hits = [], rolls = [], paid = new Map(), best = new Map();
    function compare({ who, blows }) {
      const move = { ...a.move, power: OFT.power(who.length, foes.length) };
      const enemies = foes.map(e => ({ ...e, total: 0 }));
      let draw = 0;
      function land(e, b, hit, primary) {
        const k = ultimateStack(F, move, e, hit.boost * (hit.crit ? critMul(a.actor) : primary ? M.nonCritMul : 1)
          * (e.broken ? M.breakMult : 1));
        const spread = rolls[draw++] ?? 1;
        const mult = primary ? k * hit.timing * upOn(F, a.actor, e) : k * upOn(F, a.actor, e) * hit.timing;
        e.total += fightDirectDamage(a.team[b.by], e, b, move, mult * spread, F.K);
        if (!e.broken && e.stagMax) {
          const weight = hit.grade === 'clean' ? b.wt : hit.grade === 'good' ? b.wt * STAG_GOOD : 0;
          e.stag += weight * (fightElement(e, b, move) > 1 ? 2 : 1) * cylOpen(e, CYL_STAG)
            * (primary ? fightAloftStag(e, b) : 1) * M.stagMul * STAG_TAKE;
          if (e.stag >= e.stagMax) e.broken = true;
        }
      }
      let standing = enemies;
      for (const [i, b] of blows.entries()) {
        const start = Math.max(0, standing.findIndex(e => e.id === target.id));
        const hit = hits[i], main = standing[(start + (b.hop || 0)) % standing.length];
        land(main, b, hit, true);
        if (b.all) for (const e of standing) if (e !== main) land(e, b, hit, false);
        if (standing.some(e => e.total >= e.hp && !e.minHp)) standing = standing.filter(e => e.total < e.hp || e.minHp);
        if (!standing.length) break;
      }
      for (const e of enemies) best.set(e.id, Math.max(best.get(e.id) || 0, e.total));
    }
    return {
      rolls,
      record(b, boost, timing, crit, spread) {
        hits.push({ boost, timing, crit, grade: b.grade });
        rolls.push(spread);
        if (b.i === a.blows.length - 1) options.forEach(compare);
      },
      // Pay only a shortfall on the existing final slash, before enemy-specific
      // defenses. No extra hit, stagger, charge, extra turn or change to the film.
      credit(to, amount) {
        const prior = paid.get(to.id) || 0;
        paid.set(to.id, prior + amount);
        return Math.max(amount, (best.get(to.id) || 0) - prior);
      },
    };
  },
  start(F, target) {
    const u = F.turn, front = this.front(F), crew = this.crew(F), W = OFU_LINE.filter(k => crew[k]); this.build(W).power = this.power(W.length, F.living('enemy').length); F.teamUsed = true; if (F.odOn) for (const q of front) q.od = 0;
    fightStart(F, u, 'allOfUs', target); const a = F.act; if (!a) return true; a.team = crew; a.teamU = [u, ...front.filter(q => q !== u)]; for (const q of front) if (q !== u) q.next = Math.max(q.next, F.now) + 100 / q.spd;          // (it's everybody's turn)
    if (W.length > 3) a.teamFloor = this.floor(F, a, W, target);
    Knight.drop(); Knight.plan(a.move.scene.plan); this.pics(W); return true;
  },

  half(k) { return 'half.' + k + '.' + { archer: 2, duelist: 3, hero: 2, mage: 2, healer: 0 }[k]; },
  pics(W) { for (const k of W) { PicArt.get('cutin.' + k); PicArt.get(this.half(k)); } },

  // ---------------------------------------------------------------- the film's clock, for these people (W, in the order they stand)
  INK: 0.1,
  clock(W) {
    const h = k => W.includes(k), C = {}, up = ['archer', 'mage', 'duelist', 'healer', 'hero'].filter(h), L = [[0, 'camp']]; let t; const seg = (n, d) => { C[n] = t; L.push([t, n]); t += d; };
    C.open = 0.95; C.stand = 1.7; C.st = {}; up.forEach((k, i) => { C.st[k] = C.stand + i * 0.17; }); t = C.stand + up.length * 0.17 + 0.42; seg('wall', 1.05); C.wallE = t;
    for (const [s, d] of OFF.parts(W)) seg(s, d); OFF.marks(C, W); seg('both', OFB.len(W)); OFB.marks(C, W);
    seg('give', 1.35); seg('hand', 1.05); seg('climb', 1.02); seg('dress', OFK.LEN.dress);
    C.land = { hero: 0.17 }; ['duelist', 'mage', 'archer', 'healer'].filter(h).forEach((k, i) => { C.land[k] = [0.11, 0.21, 0.15, 0.25][i]; }); C.light = 0.64; seg('grasp', C.light + 0.56);
    seg('tall', OFK.LEN.tall); seg('hero', OFE.LEN.hero); seg('look', OFE.LEN.look); seg('swing', OFE.LEN.swing); C.down = C.swing + OFE.DOWN; C.blow = C.down + 0.1; C.inkN = W.length; seg('road', OFRD.LEN); seg('ink', this.INK * W.length); seg('over', OFE.LEN.over); C.line = C.over + 0.62; C.cut = C.over + 1.44; seg('sit', 2.9); C.fin = t; C.segs = L; return C;
  },
  seg(C, T) { const L = C.segs; let i = 0; while (i < L.length - 1 && L[i + 1][0] <= T) i++; return L[i][1]; },
  // the knight's pictures, in the order they're wanted
  plan(W, C) {
    const h = k => W.includes(k), no = {}, L = []; for (const k in OFU_PART) if (!h(k)) no[OFU_PART[k]] = true;
    const add = (name, n, shot, i, o = {}, skip = {}) => L.push([name + ':' + n, shot, i, Object.assign({}, o, { skip: Object.assign({}, no, skip) })]);
    for (let i = 0; i < 11; i++) add('hand', i, 'hand', i, { ph: (i * 0.09) % 1 }); for (let i = 0; i < 9; i++) add('climb', i, 'climb', i, { ph: (i * 0.12) % 1 });
    OFK.plan(add, W);
    for (let i = 0; i < 4; i++) add('grasp', i, 'grasp', i, { ph: i / 4, cold: { sword: 1 } }); [0.8, 0.6, 0.4, 0.2, 0, 0, 0, 0].forEach((v, i) => add('grasp', 4 + i, 'grasp', 3, { ph: (i % 4) / 4, cold: { sword: v } }));
    for (let i = 0; i < 4; i++) add('tall', i, 'tall', 0, { ph: i / 4 }); for (let i = 0; i < 8; i++) add('hero', i, 'hero', i, { ph: (i % 4) / 4 }); for (let i = 0; i < 8; i++) add('look', i, 'look', i, { ph: (i % 4) / 4 }); for (let i = 0; i < 15; i++) add('swing', i, 'swing', i, { ph: (i % 4) / 4, fine: 1 });
    if (h('mage')) add('mantle', 8, 'mantle', 8); const all = { body: true, armor: true, cloak: true, lantern: true, sword: true, wings: true }; for (const k of W) add('ink', k, k === 'mage' ? 'mantle' : 'grasp', k === 'mage' ? 8 : 3, { hid: Object.fromEntries(Object.keys(all).filter(p => !no[p] && p !== OFU_PART[k]).map(p => [p, 1])) }, Object.assign({}, all, { [OFU_PART[k]]: false })); for (const j of L) for (const p in j[3].skip) if (!j[3].skip[p]) delete j[3].skip[p];
    for (let i = 0; i < 4; i++) add('over', i, 'over', i, { ph: i / 4 }, { sword: true }); for (let i = 0; i < 4; i++) add('sit', i, 'sit', 0, { ph: i / 4 });
    const off = ['sword', 'wings', 'cloak', 'armor', 'lantern'].filter(p => !no[p]), cold = {}; let n = 4; for (const p of off) { cold[p] = 1; add('sit', n++, 'sit', 0, { cold: Object.assign({}, cold), lamp: cold.lantern ? 0 : 1 }); } add('sit', n++, 'sit', 0, { cold: Object.assign({}, cold, { all: 0.6 }), lamp: 0 }); add('sit', n++, 'sit', 0, { cold: Object.assign({}, cold, { all: 1 }), lamp: 0 }); C.cold0 = 4; C.coldN = n - 4;
    for (let i = 1; i <= 13; i++) add('gone', i, 'sit', 0, { cold: { all: 1 }, lamp: 0, gone: 0.05 + 0.82 * i / 13 }); return L;
  },
  // the move itself, laid out for whoever is here
  // The target card needs the same blows without changing the live move or building the film.
  blows(W, C = this.clock(W)) {
    const h = k => W.includes(k);
    const B = [], by = (k, at, o) => B.push(Object.assign({ at, input: 'auto', wt: 6, keys: [], by: k, noEvade: true }, k === 'hero' ? {} : { partner: true }, o)), all = { hop: 0, all: true };
    [C.push, C.push + 0.14, C.push + 0.28, C.bite].forEach((t, i) => by(C.by, t, Object.assign({ hop: i, wt: i < 3 ? 7 : 9 }, C.by === 'mage' ? { mag: 0.6, el: 'storm' } : { str: 0.7 })));
    C.pass.forEach((t, i) => by('hero', t, Object.assign({ str: 0.4, mag: 0.1, el: 'fire', wt: 7 + i }, all)));
    if (h('duelist')) { C.rain.slice(0, 3).forEach((t, i) => by(h('archer') ? 'archer' : 'duelist', t, { hop: i, str: 0.5, wt: 5 })); by('duelist', C.rain[3], Object.assign({ str: 0.35, wt: 7 }, all)); C.cuts.forEach(t => by('duelist', t, Object.assign({ str: 0.36, wt: 6 }, all))); }
    if (h('archer')) C.shot.slice(1).forEach((t, i) => by('archer', t + 0.07, { hop: i + 1, str: 0.5, wt: 5 }));
    if (h('mage')) C.bolts.forEach((t, i) => by('mage', t, Object.assign({ mag: [0.4, 0.45, 0.7][i], el: 'storm', wt: 7 }, all)));
    if (h('healer')) { C.cross.forEach((t, i) => { const L = W.filter(k => k !== 'healer'), k = L[i % L.length]; by(k, t, Object.assign(k === 'mage' ? { mag: 0.16, el: 'storm' } : { str: 0.16 }, { wt: 4 }, all)); }); [[C.clang, 0.6, 8], [C.fill, 0.7, 10], [C.fill + 0.24, 0.2, 4]].forEach(([t, m, w]) => by('healer', t, Object.assign({ mag: m, wt: w }, all))); }
    by('hero', C.hit, Object.assign({ str: 0.55, mag: 0.2, el: 'fire', wt: 10 }, all)); if (h('duelist')) by('duelist', C.hit + STEP, Object.assign({ str: 0.4, wt: 8 }, all)); by('hero', C.hit2, Object.assign({ str: 0.55, mag: 0.2, el: 'fire', wt: 12 }, all)); W.filter(k => k !== 'hero' && k !== 'duelist').forEach((k, i) => by(k, C.hit2 + (i + 1) * STEP, Object.assign(k === 'archer' ? { str: 0.25 } : { mag: 0.25 }, { wt: 7 }, all))); W.forEach((k, i) => by(k, C.allHit + i * STEP, Object.assign(k === 'mage' || k === 'healer' ? { mag: 0.4 } : { str: 0.4 }, { wt: 10 }, all)));
    by('hero', C.bCut, Object.assign({ str: 0.6, mag: 0.2, el: 'fire', wt: 10 }, all)); if (h('duelist')) { C.bJab.forEach((t, i) => by('duelist', t, { hop: i, str: 0.6, wt: 5 })); by('duelist', C.bShut, Object.assign({ str: 0.5, wt: 8 }, all)); } if (C.bSlash) by('hero', C.bSlash, { hop: 0, str: 0.4, mag: 0.1, el: 'fire', wt: 6 }); if (h('archer')) { by('archer', C.bSw, { hop: 1, str: 0.6, wt: 7 }); by('archer', C.bLand + 0.06, Object.assign({ str: 0.5, wt: 5 }, all)); }
    if (h('mage')) for (let t = C.bSw + Math.PI / OFB.W, i = 0; t < C.bRide[0]; t += TAU / OFB.W, i++) by('mage', t, Object.assign({ mag: 0.34, el: 'storm', wt: 6 }, all));
    by('hero', C.bWhirl + 0.12, Object.assign({ str: 0.4, mag: 0.1, el: 'fire', wt: 8 }, all)); by('hero', C.bRise, Object.assign({ str: 0.7, mag: 0.3, el: 'fire', wt: 12 }, all)); by('hero', C.bDrag, Object.assign({ str: 0.5, mag: 0.2, el: 'fire', wt: 11 }, all)); by('hero', C.bPass, Object.assign({ str: 0.5, mag: 0.2, el: 'fire', wt: 10 }, all)); if (h('mage')) by('mage', C.bPass + 0.22, Object.assign({ mag: 0.4, el: 'storm', wt: 7 }, all));
    for (const t of C.bTwo) for (const k of ['archer', 'duelist']) if (h(k)) by(k, t + (k === 'archer' ? 0.04 : 0), Object.assign({ str: 0.3, wt: 6 }, all)); W.forEach((k, i) => by(k, C.bHit + i * STEP, Object.assign(k === 'mage' || k === 'healer' ? { mag: 0.7 } : { str: 0.7 }, { wt: 13 }, all)));
    by('hero', C.blow, Object.assign({ str: 1.4, mag: 0.5, el: 'fire', wt: 14 }, all)); by('hero', C.cut, Object.assign({ str: 3.6, mag: 1.3, el: 'fire', wt: 20, push: { clean: 0.4, good: 0.2 } }, all));
    return B.sort((a, b) => a.at - b.at);
  },
  build(W) {
    const m = MOVES.allOfUs, key = W.join(); if (this.key === key && !this.fresh) return m; this.key = key; this.fresh = false; const C = this.clock(W), P = Object.assign({}, m.scene, { C, W, finish: C.fin, plan: null }); P.plan = this.plan(W, C);
    m.blows = this.blows(W, C); P.segs = C.segs;
     P.title = null; P.bladeOff = [[0, C.st.hero], [C.sit, 999]]; P.slow = [[C.road + OFRD.JUMP + 0.2, 0.16, 0.45], [C.dress + OFK.CLASH - 0.03, 0.08, 0.5], [C.dress + 2.66, 0.14, 0.6], [C.fly[0] + OFF.SKIP + 0.06, 0.12, 0.5], [C.peak[0] + 0.78, 0.16, 0.5], [C.pass[1] - 0.04, 0.07, 0.5], [C.hit2 - 0.03, 0.1, 0.45], [C.allHit - 0.1, 0.1, 0.45], [C.bRise - 0.05, 0.08, 0.5], [C.bTake - 0.03, 0.09, 0.5], [C.bPass - 0.05, 0.08, 0.5], [C.bHit - 0.1, 0.1, 0.4], [C.blow - 0.05, 0.08, 0.5], [C.cut + 0.02, 0.16, 0.5], [C.ride, C.bHit - C.ride, 1.02]]; P.shots = OFS.shots(C, W); P.kit = OFS.kit(C, W); psTimes(P); m.scene = P; m.team = { who: W, kit: P.kit }; return m;
  },
};

// ---------------------------------------------------------------- the move
MOVES.allOfUs = {
  name: 'All of Us', who: 'hero', team: { who: OFU_LINE }, reach: 58, cost: 0, delay: 1.6, kind: 'ult', ult: 'team', noCut: true, keyed: 'spell', charged: true, el: 'fire', hops: true, ranged: true,
  hint: 'Everyone in the party joins in, even from the bench. Hits all enemies for massive damage. Enter the keys in order.',
  note: 'The last hit delays the target. Once per fight. Uses the turns of the whole front line and all three full ultimate rings.',
  lead: [[0.1, 'ready', 0.1]], tail: [[0.3, 'ready', 0.2], [0.9, 'idle', 0.25]], end: 0.9, blows: [],
  scene: { team: true, area: 'hillsnight', portAt: 0.3, bannerOut: 0, place: { actor: [204, 302] }, frames: [], lines: [], cutins: [], keys: [[0, 'idle', 0.01]], pcKeys: 6 },
};

// ---------------------------------------------------------------- the film
const ofuKn = (q, shot, n, x, y, k = 1) => { for (let j = Math.max(0, Math.floor(n)); j >= 0; j--) if (Knight.draw(q, shot + ':' + j, x, y, k)) return true; return false; };
const ofuStep = (d, L) => { let i = 0; while (i < L.length - 1 && L[i + 1] <= d) i++; return i; };
const OFU_ROCKY = ['#0a0608', '#1c1216', '#38262a', '#5c4240', '#927064'], OFU_COALS = ['#14080a', '#341418', '#642018', '#a03c1c', '#e0782c', '#ffb04c', '#ffe0a0'], OFU_HOT = ['#3a0c10', '#8a2014', '#e0561c', '#ffa040', '#ffe0a0'];

const OFS = {
  // ---------------------------------------------------------------- everyone's way through it. The fight itself is js/team-fight.js
  setup(S, api, J) { const C = S.P.C; OFF.setup(S, J, C, S.P.W); OFB.setup(S, J, C, S.P.W); DuoFoe.act(S, 0, C.look, 'free'); return this.paths(C, S.P.W, S.mem); },
  paths(C, W, M) {
    const P = {}, h = k => W.includes(k), name = k => (k === 'hero' ? 'actor' : k), cut = (k, T, x, y, up = 0, f = false) => P[name(k)].push([T, x, y, 'cut', up, f]), go = (k, T, x, y, e = 'lin', up = 0, f = false) => P[name(k)].push([T, x, y, e, up, f]);
    const n = W.length; for (const k of W) { const s = OFU_SEAT[k], w = OFF.WAIT[k]; P[name(k)] = [[0, s[0], s[1], 'lin', 0, s[2]]]; go(k, C.st[k] + 0.2, s[0], s[1], 'lin', 0, false); cut(k, C.wall, 320 + (W.indexOf(k) - (n - 1) / 2) * (n > 4 ? 66 : 78), k === 'hero' ? 298 : 293); cut(k, C.wallE, w[0], w[1], 0, w[2]); }
    OFF.paths(P, C, W, M); OFB.paths(P, C, W, M);
    const G = { archer: [158, 283, 0], hero: [212, 303, 0], healer: [192, 269, 0], mage: [303, 303, 1], duelist: [342, 286, 1] }; for (const k of W) cut(k, C.give, G[k][0], G[k][1], 0, !!G[k][2]);
    OFK.paths(P, C, W); OFRD.paths(P, C, W); for (const k of W) { const t = C.grasp + C.land[k], g = OFU_GUARD[k], f = !!g[2]; cut(k, C.grasp, g[0] + (g[0] - 210) * 0.5, g[1] - 96, 0, f); go(k, t, g[0], g[1], 'fall', 0, f); }
    for (const k of W) cut(k, C.sit, ...OFU_SEAT[k].slice(0, 2), 0, OFU_SEAT[k][2]); for (const w in P) P[w].sort((a, b) => a[0] - b[0]); return P;
  },
  acting(C, W) {
    const P = {}, h = k => W.includes(k), wall = { archer: 'full', duelist: 'salute', hero: 'ulCall', mage: 'wishHold', healer: 'raise' }, give = { archer: 'full', duelist: 'gl', hero: 'brandLow', mage: 'release', healer: 'send' };
    for (const k of W) P[k === 'hero' ? 'actor' : k] = [[0, 'ofuSit', 0.01], [C.st[k], 'kneel', 0.07], [C.st[k] + 0.12, 'ready', 0.14], [C.wall, wall[k], 0.01], ...(k === 'hero' ? [] : [[C.wallE, 'ready', 0.01]]), [C.give, 'ready', 0.01], [C.give + 0.14 + 0.05 * W.indexOf(k), give[k], 0.1], [C.sit, 'ofuSit', 0.01]]; OFF.poses(P, C, W); OFB.poses(P, C, W);
    OFK.poses(P, C, W); OFRD.poses(P, C, W); if (h('archer')) P.archer.push([C.give + 0.46, 'loose', 0.03]);
    P.actor.push([C.grasp, 'ulHang', 0.01], [C.grasp + C.land.hero - 0.02, 'kneel', 0.05], [C.grasp + C.light - 0.22, 'ulCall', 0.1], [C.grasp + C.light - 0.05, 'ulSlam', 0.05, 'in']);
    { const fall = { archer: 'hdSpring', duelist: 'axL', mage: 'mnUp', healer: 'dz' }, hold = { archer: 'full', duelist: 'gl', mage: 'stormUp', healer: 'raise' }; for (const k of W) if (k !== 'hero') P[k].push([C.grasp, fall[k], 0.01], [C.grasp + C.land[k] - 0.01, 'kneel', 0.04], [C.grasp + C.land[k] + 0.1, hold[k], 0.12]); }
    for (const w in P) P[w].sort((a, b) => a[0] - b[0]); return P;
  },

  // ---------------------------------------------------------------- the camera
  shots(C, W) {
    const M = new Proxy({}, { get: (_, k) => ((PairScene.S && PairScene.S.mem) || {})[k] }), L = [[0, () => [252, 262], 1.95, 0, 0], [C.open, () => [252, 262], 1.95, 0, -0.06], [C.stand, () => [254, 254], 1.62, 0.7, -0.05], [C.wall, () => [320, 246], 1.8, 0, 0.12]]; OFF.shots(L, C, W, M); OFB.shots(L, C, W, M);
    L.push([C.give, () => [258, 246], 1.6, 0, 0.02], [C.give + 0.86, () => [250, 266], 2.1, 0.12, 0.1], [C.hand, () => [320, 180], 1.02, 0, 0], [C.grasp, () => [222, 158], 1.7, 0, 0.05], [C.grasp + C.light - 0.01, () => [262, 172], 1.16, 0.1, -0.04]); OFK.shots(L, C); OFRD.shots(L, C);
    L.push([C.hero, () => [320, 206], 2.4, 0, -0.1], [C.hero + 0.3, () => [320, 180], 1.01, 0.24, 0.03], [C.look, () => [300, 190], 1.1, 0, 0.02], [C.look + 1.02, () => [286, 200], 1.32, 0.5, 0.03], [C.swing, () => [186, 226], 2.3, 0, -0.06], [C.swing + 0.5, () => [214, 214], 1.7, 0.4, -0.05], [C.swing + 0.95, () => [320, 180], 1.01, 0.5, 0], [C.over, () => [262, 224], 1.9, 0, -0.05], [C.line + 0.02, () => [394, 186], 1.9, 0.26, 0.03], [C.cut + 0.2, () => [320, 180], 1.01, 0.42, 0.004]);
    L.push([C.sit, () => [250, 204], 1.24, 0, -0.02], [C.fin - 0.1, () => [250, 186], 1.24, 0.5, 0]); return L.sort((a, b) => a[0] - b[0]);
  },
  // ---------------------------------------------------------------- what is seen of it
  hides(C, W) {
    const open = new Set(['dress', 'road', 'grasp', 'camp', 'wall', 'ride', 'moon', 'tree', 'pole', 'ash', 'all', 'give', 'sit']);
    return (w, T) => { const g = OFT.seg(C, T); if (OFF.set(T, C)) return OFF.hides(w, T, C); if (typeof w === 'number') return !(g === 'camp' ? T > C.stand + 0.35 : T >= C.wallE && T < C.give + 0.86); return !open.has(g); };
  },
  fire(C, W, T) {
    const o = { k: 0.96 + 0.05 * Math.sin(T * 7), R: OFU_R.fire, mix: null }; if (T < C.wall) { for (const k of W) { const d = T - C.st[k]; if (d >= 0) { const f = Math.exp(-d * 5); if (f > 0.05) o.k = Math.max(o.k, 1 + 1.5 * f); if (d < 0.17) o.R = OFU_R[k]; } } return o; }
    if (T >= C.all && T < C.give) { o.k = 1 + 0.5 * ofuK(T, C.allHit, C.give); return o; }
    if (T >= C.give && T < C.hand) { const d = T - C.give; o.k = 1.5; if (d > 0.36) o.k = 1.5 + 3 * smooth(clamp((d - 0.42) / 0.5, 0, 1)); if (d > 0.93) o.k *= 1 - smooth(clamp((d - 0.93) / 0.19, 0, 1)); return o; } return o;
  },
  kit(C, W) {
    const h = k => W.includes(k), hill = new Set(['camp', 'ride', 'moon', 'tree', 'pole', 'ash', 'all', 'give', 'sit']), fight = new Set(['ride', 'moon', 'tree', 'pole', 'ash', 'all']), kinds = W.map(k => (k === 'hero' ? 'actor' : k)), snd = [], shakes = [], lights = []; const s = (t, n, o) => snd.push([t, n, o]), k = (t, a, l) => shakes.push([t, a, l]);
    W.forEach((w, i) => { s(0.03 + i * 0.075, i % 2 ? 'windB' : 'windA'); s(0.1 + i * 0.075, 'guardClean'); s(C.st[w], 'ofuUp', { i }); }); s(C.wall, 'flare'); s(C.wall + 0.03, 'gRumble'); k(C.wall, 3, 0.3); for (const g of ['ride', 'moon', 'tree', 'pole', 'ash']) if (C[g] != null) s(C[g], 'windA');
    OFF.noise(C, W, s, k, lights); OFB.noise(C, W, s, k, lights);
    s(C.give + 0.14, 'ofuGive', { n: W.length }); s(C.give + 0.98, 'ofuGulp'); k(C.give + 1.1, 3, 0.5); s(C.give + 1.1, 'gRumble'); s(C.hand, 'ofuBurst'); k(C.hand, 9, 0.5); s(C.hand + 0.78, 'gPound'); k(C.hand + 0.78, 10, 0.45); s(C.climb, 'ofuRise', { d: 1.4 }); k(C.climb, 3, 1);
    OFK.noise(C, W, s, k); OFRD.noise(C, W, s, k); s(C.grasp + 0.08, 'gPound'); k(C.grasp + 0.12, 3, 0.2); for (const w of W) { s(C.grasp + C.land[w], 'dash'); k(C.grasp + C.land[w], 1.5, 0.08); } s(C.grasp + C.light, 'flCatch'); s(C.grasp + C.light + 0.02, 'ignite'); s(C.grasp + C.light + 0.08, 'flBurst'); k(C.grasp + C.light, 6, 0.4);
    s(C.tall, 'ofuStand'); s(C.hero + 0.02, 'fgHeart'); s(C.hero + 0.32, 'ofuBars'); s(C.hero + 0.34, 'ofuWings'); k(C.hero + 0.38, 12, 0.6); s(C.hero + 1.1, 'gWind'); s(C.look + 0.1, 'gRumble'); s(C.look + 0.4, 'ofuRise', { d: 1.2 }); s(C.look + 1.12, 'fgHeart'); s(C.look + 1.14, 'csLock'); s(C.look + 1.6, 'fgHeart');
    s(C.swing + 0.05, 'ofuWind'); s(C.swing + 0.42, 'ofuBraid', { n: W.length }); s(C.swing + 0.95, 'gWind'); s(C.swing + 1.58, 'ofuSet'); k(C.swing + 1.58, 6, 0.3); s(C.swing + 2.15, 'ofuWind'); s(C.swing + 2.3, 'gRumble'); k(C.swing + 2.25, 2, 0.45); s(C.down - 0.03, 'ofuSwing'); s(C.blow, 'ultBoom'); s(C.blow + 0.02, 'ofuBurst'); k(C.blow, 15, 0.6); W.forEach((w, i) => s(C.ink + i * OFT.INK, 'csLock'));
    s(C.over + 0.27, 'gPound'); k(C.over + 0.27, 5, 0.25); s(C.line, 'ofuLine'); k(C.line, 3, 0.14); s(C.cut, 'ofuSplit'); k(C.cut, 15, 0.9); s(C.cut + OFD.FAR, 'ultBoom'); s(C.cut + OFD.FAR + 0.04, 'ofuWings'); k(C.cut + OFD.FAR, 8, 0.8); s(C.cut + OFD.GO, 'ofuBurst'); s(C.cut + 1.1, 'gRumble'); s(C.cut + OFD.SEA0, 'ofuSea', { d: OFD.SEA1 - OFD.SEA0 + 0.5 }); k(C.cut + OFD.SEA1 - 0.1, 3, 0.4); s(C.cut + 3.1, 'gWind'); s(C.sit + 0.25, 'ofuOut', { n: 5 }); s(C.sit + 1.4, 'sbHiss');
    const wcol = {}; for (const w of W) wcol[w === 'hero' ? 'actor' : w] = OFU_R[w][4]; const near = S => Math.max(...S.J.L.map(L => L.y)) + 3, on = (T, f) => { if (fight.has(OFT.seg(C, T)) && !OFF.set(T, C)) f(); };
    return {
      setup: (S, api, J) => OFS.setup(S, api, J), poses: OFS.acting(C, W), hides: OFS.hides(C, W), sets: [[-1, 999]], snd, shakes, lights,
      turns: (() => { const t = OFF.turns(C, W); OFB.turns(t, C, W); OFK.turns(t, C, W); OFRD.turns(t, C); return t; })(),
      prep: [() => Duo.mkNoise(), () => OFS.dim(), ofuSkyPic, ofuHillPic, () => OFW.farT, () => OFB.backPic(), OFB.rideSky, OFF.moon, () => OFW.sea(null, 's0.00'), () => OFF.shaftPic(C.by), ...(h('mage') ? [0, 1, 2].flatMap(i => [() => OFF.boltPic(i, 0), () => OFF.boltPic(i, 1)]) : []), OFF.runFar, OFF.runLand, ...[0, 1, 2].flatMap(i => [() => OFF.pine(i), () => OFF.pine(i, 1)]), ofuLowPic, ofuTallSky, ofuBankPic, () => { ofuBelt(); ofuBelt(1); }, () => ofuBelt(2), () => ofuBelt(3), () => OFF.tufts(), () => OFE.plain(), () => OFRD.deck(), () => OFRD.earth(), () => OFRD.bank(), () => OFD.shape(), () => OFD.dark(), () => OFD.day(), () => OFD.night(), () => OFD.sheet(-1), () => OFD.sheet(1), () => { OFD.dusk(); OFD.sun(); }, () => { OFD.eve(document.createElement('canvas').getContext('2d'), 0, 0); }, () => OFE.hillEve()],
      stops: [[C.push, 0.05], [C.dive, 0.06], ...C.pass.map(t => [t + 0.01, 0.045]), h('mage') && [C.bolts[2] + 0.06, 0.07], h('healer') && [C.clang, 0.08], [C.hit, 0.06], [C.hit2, 0.09], [C.heave, 0.06], [C.allHit, 0.1], [C.bFoe, 0.04], [C.bCut, 0.06], [C.bRise, 0.08], [C.bHit, 0.12], [C.blow, 0.12], [C.dress + OFK.CLASH + 0.02, 0.05], [C.dress + OFK.CHEST + 0.02, 0.06], h('healer') && [C.dress + OFK.LAMP + 0.02, 0.1], ...OFRD.HIT.map((t, i) => [C.road + t + 0.02, 0.045 + 0.01 * i]), [C.cut, 0.08]].filter(Boolean),
      ink: [[C.bHit + STEP, { at: S => [S.mem.ex, S.mem.gy - 24], tones: ['#ffe8c0', '#1a0408', '#ff7a3a'], n: 11, art(q, i, S) { OFB.ink(q, S, C, W); } }]],
      sil: [...kinds.map(w => [C.wall, C.wallE, w, '#08030a', wcol[w], 2]), ...kinds.map(w => [C.grasp + C.light + 0.03, C.tall, w, '#0a0308', '#ffb050', 1]), ...(h('mage') ? C.bolts.map((t, i) => [t, t + [0.08, 0.08, 0.15][i], 'foes', '#061030', '#4c9cec', 1]) : []), ...(h('healer') ? [[C.fill - 0.02, C.hit2, 'foes', '#1c0a08', '#ffb848', 1]] : []), [C.give, C.hand, 'foes', '#0a0814', '#e0702c', 1]],
      trails: [...C.pass.map(t => [t - 0.16, t + 0.12, 'actor', BX_FIRE, 0.1]), [C.hit - 0.1, C.hit + 0.14, 'actor', BX_FIRE, 0.09], [C.hit2 - 0.08, C.hit2 + 0.14, 'actor', BX_FIRE, 0.09], [C.heave - 0.05, C.heave + 0.12, 'actor', BX_FIRE, 0.08]],
      ghosts: h('duelist') ? [[C.dive - 0.2, C.dive, 'duelist'], ...C.cuts.map(t => [t - 0.1, t + 0.1, 'duelist']), [C.hit - 0.06, C.hit + 0.12, 'duelist'], [C.heave - 0.18, C.heave + 0.08, 'duelist'], [C.bIce, C.bShut + 0.1, 'duelist'], [C.bHit - 0.1, C.bHit + 0.12, 'duelist']] : [],
      lit(T, x) {
        const g = OFT.seg(C, T); if (g === 'camp' || g === 'give') { const f = OFS.fire(C, W, T).k, d = Math.abs((x || 250) - 250), v = Math.exp(-d / 170) * Math.min(1.25, 0.5 + 0.5 * f); return { shade: clamp(0.78 - 0.62 * v, 0.04, 0.8), rimL: x > 250 ? Math.min(1, v) : 0, rimR: x <= 250 ? Math.min(1, v) : 0 }; }
        if (g === 'wall') return { shade: 1, rimL: 0, rimR: 0 }; if (g === 'sit') return { shade: 0.16, rimL: 0.7, rimR: 0.7 }; if (g === 'both') return { shade: T > C.bLit ? 0 : 0.08, rimL: 0.4, rimR: 0.8 }; if (hill.has(g)) return { shade: 0.1, rimL: 0.6, rimR: 0.4 }; return { shade: 0.1, rimL: 0.4, rimR: 0.7 };
      },
      back(q, T, S) { const g = OFT.seg(C, T), z = OFF.set(T, C), f = z ? null : OFS[g + 'Back']; if (z === 'both') { OFB.back(q, T, S, C, W); return; } if (z) { OFF[z + 'Back'](q, T, S, C, W); return; } if (f) f.call(OFS, q, T, S, C, W); else OFS.hill(q, T, S, C, W, g); },
      floor(q, T, S) { const g = OFT.seg(C, T); if (g === 'both') OFB.floor(q, T, S, C, W); else if (hill.has(g) && !OFF.set(T, C)) OFS.ground(q, T, S, C, W, g); },
      mid: [...OFB.mids(C, W),
        { y: (T, S) => S.mem.TY - 1, draw(q, T, S) { const g = OFT.seg(C, T); if (g === 'give' || g === 'sit') { OFF.tree(q, T, S, C, W, false); return; } on(T, () => { OFF.rooted(q, T, S, C, W, false); const a = OFF.arrow(T, S, C, W); if (a && a.a) OFF.drawArrow(q, T, S, C, W); OFF.road(q, T, S, C, W, false); OFF.tree(q, T, S, C, W, false); OFF.head(q, T, S, C, W); OFF.road(q, T, S, C, W, true); OFF.wakes(q, T, S, C, W, false); OFF.weave(q, T, S, C, W, false); OFF.cage(q, T, S, C, W, false); }); } },
        { y: (T, S) => S.mem.TY + 3, draw(q, T, S) { on(T, () => { OFF.rain(q, T, S, C, W, false); OFF.liftBack(q, T, S, C, W); if (T < C.moon) OFF.wake(q, T, C); }); const z = OFF.set(T, C); if (z && z !== 'both') OFF[z + 'Mid'](q, T, S, C, W); } },
        { y: () => 293, draw(q, T, S) { const g = OFT.seg(C, T); if (!hill.has(g) || OFF.set(T, C)) return; const f = OFS.fire(C, W, T); if (g === 'give' && T > C.give + 1.11) { ofuCamp(q, T, 0, { lit: 0.95 + 0.2 * Math.sin(T * 9) }); return; } ofuCamp(q, T, f.k, { R: f.R, mix: f.mix, name: f.mix ? 'M' : '' }); } },
        { y: () => 293.2, draw(q, T) { if (OFT.seg(C, T) === 'give') OFS.gift(q, T, C, W, 1); } },
        { y: () => 293.5, draw(q, T, S) { on(T, () => { const a = OFF.arrow(T, S, C, W); if (a && !a.a) OFF.drawArrow(q, T, S, C, W); }); } },
        { y: () => 289, draw(q, T, S) { if (OFT.seg(C, T) === 'give') OFS.lines(q, T, S, C, W); } },
        { y: (T, S) => near(S), draw(q, T, S) { on(T, () => { OFF.tree(q, T, S, C, W, true); OFF.rain(q, T, S, C, W, true); OFF.wakes(q, T, S, C, W, true); OFF.weave(q, T, S, C, W, true); OFF.cage(q, T, S, C, W, true); OFF.pour(q, T, S, C, W); }); } },
      ],
      front(q, T, S) { const g = OFT.seg(C, T), z = OFF.set(T, C), f = OFS[g + 'Front']; if (z === 'both') OFB.front(q, T, S, C, W); else if (z) OFF[z + 'Front'](q, T, S, C, W); else if (fight.has(g)) OFS.fightFront(q, T, S, C, W); else if (f) f.call(OFS, q, T, S, C, W); },
      over(q, T, S) { const g = OFT.seg(C, T), f = OFS[g + 'Over']; if (fight.has(g)) OFF.flash(q, T, S, C, W); if (f) f.call(OFS, q, T, S, C, W); },
      tick(S, T, V) { if (V.lights.length > 40) V.lights.length = 40; OFS.ahead(S, T, C, W); },
      glow(T) { const g = OFT.seg(C, T); if (g === 'camp' || g === 'give' || g === 'sit') { const f = OFS.fire(C, W, T).k; return [[250, 270, 60 + 40 * f, [255, 150, 70], 0.12 + 0.05 * f]]; } return []; },
    };
  },

  // ---------------------------------------------------------------- the hill
  hill(q, T, S, C, W, g) { if (g === 'sit') { OFD.eve(q, T, T - C.sit); this.sitting(q, T, S, C); q.drawImage(OFE.hillEve(), -8, -8); ofuGlow(q, 0.35, null); return; } ofuPut(q, ofuSkyPic()); ofuTwinkle(q, T, 200); ofuPut(q, ofuHillPic()); const f = this.fire(C, W, T), low = g === 'give' && T > C.give + 0.93 ? 0.34 + 0.05 * Math.sin(T * 9) : 0; ofuGlow(q, Math.max(low, Math.min(2.4, f.k)), f.R === OFU_R.fire ? null : f.R); },          // (low: what the embers still give when the fire has gone in)
  ground(q, T, S, C, W, g) {
    if (g === 'camp' && T < C.st.hero) ofuStuck(q, 184, 303); if (T >= C.wallE && T < C.give) OFF.furrows(q, T, S, C, W);
    if (T >= C.hit2 && T < C.hand) { const a = T < C.allHit ? 0.8 * Math.exp(-(T - C.hit2) * 0.9) : 1; Duo.pool(q, S.mem.gx, 298, T < C.allHit ? 120 : 210, ['#3a1418', '#742a1c', '#b85424', '#f8a048'], a, 0.2); }
    if (T >= C.allHit && T < C.give) { const d = T - C.allHit; Duo.rupture(q, S.mem.ax + 20, 303, 150, easeOut(clamp(d / 0.1, 0, 1)), OFU_ROCKY, 9, { n: 28, hot: 0.7 * Math.exp(-d * 1.1), fire: OFU_COALS }); }
    const vis = v => !PairScene.hides(v.u); for (const v of View.vis) if (vis(v)) { const o = PairScene.posAt(v.u, View.F.t); if (!o) continue; if (o.up < 100 && o.up > -2) ofuShade(q, o.x, o.y, o.up, v.u.side === 'enemy' ? 1.3 : 1); }
    if (g === 'give' && T > C.give + 1.07) { const d = T - C.give - 1.07, n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.9 * hash2(i, 2, 3501), L = (30 + 90 * hash2(i, 1, 3501)) * Math.min(1, d * 7), p = Duo.jag(250, 292, 250 + Math.cos(a) * L, 292 + Math.sin(a) * L * 0.3, i + 5, 0.22), m = p.length - 1; for (const [w, c] of [[4.4, '#0c0608'], [2.9, '#9a2c14'], [1.5, '#ff9c3c']]) for (let j = 1; j <= m; j++) { const A = p[j - 1], B = p[j], u = w * (1 - (j - 1) / m) + 0.4, v = w * (1 - j / m) + 0.4; Duo.poly(q, [[A[0], A[1] - u * 0.6], [B[0], B[1] - v * 0.6], [B[0], B[1] + v * 0.6], [A[0], A[1] + u * 0.6]], c); } } }
  },
  campFront(q, T) { ofuEmbers(q, T, 250, 286, 14, 1); },
  fightFront(q, T, S, C, W) {
    OFF.prow(q, T, S, C, W); OFF.shoved(q, T, S, C, W); OFF.rooted(q, T, S, C, W, true); if (T >= C.tree && T < C.ash) { OFF.shots2(q, T, S, C); OFF.swept(q, T, S, C); OFF.swung(q, T, S, C, W); OFF.through(q, T, S, C); OFF.arcs(q, T, S, C, W); }
    if (W.includes('healer')) { const d = T - C.clang, K = S.mem.cage; if (d >= 0 && d < 0.5) OFF.clang(q, K.x, K.top + 8, d, OFF.GOLD); } if (T >= C.ash) { OFF.ash(q, T, S, C, W); OFF.crossing(q, T, S, C, W); } if (T >= C.all) { OFF.shoveIt(q, T, S, C, W); OFF.slam(q, T, S, C, W); }
  },
  lines(q, T, S, C, W) {
    // each of them gives the fire what they're made of. It goes in, and up round it (gift), and that's what comes back round the sword later on
    const d = T - C.give; if (d > 1.04) return; this.gift(q, T, C, W, 0); W.forEach((k, i) => { const o = Duo.at(S, k === 'hero' ? 'actor' : k, T), f = o.x > 250 ? -1 : 1, a = k === 'archer', t0 = a ? 0.46 : 0.12 + i * 0.045, u1 = (a ? x => x : easeOut)(clamp((d - t0) / (a ? 0.1 : 0.26), 0, 1)), u0 = smooth(clamp((d - 0.82) / 0.14, 0, 1)); if (u1 - u0 < 0.05) return; const x0 = o.x + f * 11, y0 = o.y - (a ? 24 : 9), P = []; for (let j = 0; j <= 14; j++) { const u = lerp(u0, u1, j / 14), b = Math.sin(u * Math.PI); P.push([lerp(x0, 250 - f * 3, u), lerp(y0, 285, u) + (a ? -3 : 5) * b + (a ? 1.4 : 2.4) * Math.sin(u * 8 - T * 10 + i * 2) * b, 5.4 * Math.min(1, 0.35 + j / 8)]); } OFM.strand(q, 'ofmGv' + k, T, k, P, { seed: i, len: 13, step: 6, leaf: 7, head: u1 < 1 ? 0.62 : 0 }); });
  },
  // the five of them going up round the campfire. part: 0 behind it, 1 in front of it
  gift(q, T, C, W, part) { const d = T - C.give - 0.44, H = Math.min(150 * easeOut(clamp(d / 0.4, 0, 1)), 38 * this.fire(C, W, T).k) * (1 - smooth(clamp((d - 0.49) / 0.17, 0, 1))); if (d > 0 && H > 8) OFE.braid(q, T, 250, 289, W, H, 24 + 5 * clamp(d * 3, 0, 1), 1.9, part);
  },
  giveFront(q, T, S, C, W) {
    const d = T - C.give; if (d < 1) ofuEmbers(q, T, 250, 270, 30, 2.4, W); if (d > 0.98 && d < 1.2) { const u = (d - 0.98) / 0.22, r = 80 * (1 - easeOut(u)); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + hash2(i, 3, 3503) + d * 5, R = r * (0.6 + 0.6 * hash2(i, 1, 3503)), l = R * 0.45, c = Math.cos(a), s = Math.sin(a) * 0.4; if (R < 5) continue; for (let j = 0; j < l; j += 1) Duo.rect(q, 250 + c * (R + j), 284 + s * (R + j) - r * 0.3 * (1 - j / l * 0.4), j < l * 0.35 ? 2 : 1, j < l * 0.35 ? 2 : 1, OFU_R.fire[j < l * 0.3 ? 6 : j < l * 0.65 ? 5 : 3]); } }
  },
  giveOver(q, T, S, C) { const d = T - C.give - 0.98; if (d > 0) { q.globalAlpha = Math.ceil(smooth(clamp(d / 0.19, 0, 1)) * 6) / 6; ofuPut(q, this.dim()); q.globalAlpha = 1; } },
  // the night closing in when the fire has gone: least of it round the embers, so they still have some of that light on them
  dim: () => ofuStill('dim', g => { const L = [44, 74, 102, 128, 152, 172].map(a => Duo.hex('#030208', a)); Duo.raster(g, -8, -8, AW + 16, AH + 16, (x, y) => L[clamp(Math.floor((Math.hypot((x - 250) / 150, (y - 280) / 74) - 0.3) * 4.4 + (bayer(x, y) - 0.5)), 0, 5)]); }),

  // ---------------------------------------------------------------- stood in front of the wall of flame
  wallBack(q, T, S, C) { const k = easeOut(clamp((T - C.wall) / 0.2, 0.12, 1)); Duo.rect(q, -9, -9, AW + 18, AH + 18, '#0a0308'); ofuWall(q, T, k, 298); Duo.rect(q, -9, 296, AW + 18, 80, '#0a0308'); for (let i = 0; i < 60; i++) { const x = hash2(i, 1, 3505) * 660 - 10, w = 12 + 40 * hash2(i, 2, 3505), y = 297 + 26 * hash2(i, 3, 3505) ** 2, f = hash2(i, Math.floor(T * 9), 3507); if (f > 0.3) Duo.rect(q, x, y, w * (0.5 + f * 0.5), 1, y < 301 ? '#e8641e' : y < 308 ? '#8a2414' : '#421010'); } },
  wallFront(q, T, S, C, W) { ofuSparks(q, T * 1.4, 46, 3509, { speed: 110 }); void W; },

  // ---------------------------------------------------------------- what gets up
  tiny(q, S, W, L, sc = 0.5) { W.forEach((k, i) => { const u = k === 'hero' ? S.a.actor : S.mateU[S.mates.indexOf(k)], v = View.of(u), p = L[i % L.length]; if (v) Duo.figure(q, v, p[2] || 'ready', p[0], p[1], sc, '#07060e', OFU_R[k][4], !!p[3], p[4] || 1); }); },
  handBack(q, T, S, C, W) {
    const d = T - C.hand, n = ofuStep(d, [0, 0.04, 0.08, 0.13, 0.3, 0.46, 0.64, 0.69, 0.735, 0.78, 0.9]), pan = Math.round(-74 * smooth(clamp((d - 0.6) / 0.18, 0, 1))), slam = d > 0.78; ofuPut(q, ofuSkyPic(), 0, pan * 0.1); const Y = ofuLowY(330) + pan, hx = 110 + [12, 12, 12, 12, 12, 14, 34, 38, 14, 0, 0][n], hy = 10 + pan; ofuPut(q, ofuLowPic(), 0, pan); Duo.rect(q, -9, 358 + pan, AW + 18, 100, '#060810'); q.save(); q.translate(0, pan); ofuLowGlow(q, T, 330, 210, clamp(1.1 - d * 0.35, 0.3, 1)); q.restore();
    Duo.rupture(q, 334, Y + 14, 70, easeOut(clamp(d / 0.12, 0, 1)), OFU_ROCKY, 21, { n: 20, hot: 0.55, fire: OFU_COALS });
    // it comes up out of the hole: nothing of it is seen lower than the near edge of that, and the ground it broke lies along there
    if (n < 8) { OFK.clip(q, g => { g.moveTo(-9, -60); g.lineTo(AW + 9, -60); g.lineTo(AW + 9, Y + 8); for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; g.lineTo(334 + Math.cos(a) * 66, Y + 13 + Math.sin(a) * 15); } g.lineTo(-9, Y + 8); g.closePath(); }); ofuKn(q, 'hand', n, hx, hy); q.restore(); }
    for (let i = 0; i < 13; i++) { const h = j => hash2(i, j, 3521), a = (8 + 164 * (i + h(1)) / 13) * D2R, z = (4 + 8 * h(2)) * Math.min(1, d / 0.1); Duo.chunk(q, 334 + Math.cos(a) * (66 + 6 * h(3)), Y + 14 + Math.sin(a) * 17, z, i * 1.7, OFU_ROCKY, i + 40); } this.tiny(q, S, W, [[92, ofuLowY(92) + pan + 3, 'kneel'], [128, ofuLowY(128) + pan + 4, 'ready'], [160, ofuLowY(160) + pan + 5, 'ready'], [522, ofuLowY(522) + pan + 4, 'ready', true, -1], [486, ofuLowY(486) + pan + 5, 'kneel', true, -1]]);
    if (n >= 8) { if (slam) Duo.rupture(q, 272, Y + 72, 104, easeOut(clamp((d - 0.78) / 0.09, 0, 1)), OFU_ROCKY, 23, { n: 22, hot: 0.4, fire: OFU_COALS }); this.forearm(q, S, 330, Y + 16, n === 8 ? 292 : 262, n === 8 ? Y - 18 : Y + 14, 50); if (n === 8) { OFK.clip(q, g => { g.rect(-9, -60, AW + 18, 640); g.rect(hx + 164, hy + 319, 77, 60); g.clip('evenodd'); }); ofuKn(q, 'hand', n, hx, hy); q.restore(); } else { ofuKn(q, 'hand', n, hx, hy); for (const [x, y, r] of [[222, 338, 12], [234, 330, 10], [237, 346, 9]]) Duo.chunk(q, hx + x, hy + y, r, x * 0.3, OFU_ROCKY, r); } } Duo.debris(q, 334, Y + 10, d, OFU_ROCKY, { n: 30, spread: 260, h: 210, size: 11, seed: 6, g: 760 }); if (slam) Duo.debris(q, 272, Y + 72, d - 0.78, OFU_ROCKY, { n: 24, spread: 240, h: 90, size: 9, seed: 8, g: 620 }); ofuSparks(q, T * 1.8, 50, 3511, { speed: 150 });
  },
  // the arm behind the hand once that is down in front of the hole: the same arm, laid from (x0, y0) in the dark of it to the wrist at (x1, y1), w thick
  forearm(q, S, x0, y0, x1, y1, w) {
    const M = S.mem, e = Knight.get('hand:5'); if (!M.arm && e && e.c) { const c = M.arm = document.createElement('canvas'), g = c.getContext('2d'); c.width = 62; c.height = 100; g.drawImage(e.c, e.x - 172, e.y - 138); for (let y = 58; y < 100; y++) for (let x = 0; x < 62; x++) if (bayer(x, y) < (y - 58) / 36) g.clearRect(x, y, 1, 1); }
    if (!M.arm) return; const L = Math.hypot(x1 - x0, y1 - y0) + 14; q.save(); q.imageSmoothingEnabled = false; q.translate(Math.round(x0), Math.round(y0)); q.rotate(Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2); q.drawImage(M.arm, -w / 2, -L, w, L + 8); q.restore();
  },
  climbBack(q, T, S, C, W) {
    const d = T - C.climb, n = ofuStep(d, [-1, 0, 0.06, 0.13, 0.23, 0.33, 0.43, 0.53, 0.65]); ofuPut(q, ofuSkyPic(), 0, 10 * d); ofuPut(q, ofuLowPic()); ofuLowGlow(q, T, 320, 300, 1); this.tiny(q, S, W, [[40, ofuLowY(40) + 1, 'ready'], [70, ofuLowY(70) + 2, 'ready'], [598, ofuLowY(598) + 2, 'ready', true, -1], [570, ofuLowY(570) + 1, 'ready', true, -1], [540, ofuLowY(540), 'kneel', true, -1]], 0.42);
    Duo.rupture(q, 320, 304, 128, 1, OFU_ROCKY, 27, { n: 26, hot: 0.42, fire: OFU_COALS }); ofuKn(q, 'climb', n, -8, 2);
    // the campfire is still going in there: up out of the hollow of its chest, over the breastbone
    { const H = Knight.at('climb', n); if (H && H.heart) { const x = H.heart[0] - 8, y = H.heart[1] + 33, k = smooth(clamp((d - 0.2) / 0.3, 0, 1)), L = [[-44, 15, 6, 0.55], [-31, 27, 9, 0.8], [-17, 41, 12, 0.95], [-3, 58, 14, 1], [12, 47, 13, 1], [26, 35, 11, 0.9], [41, 18, 7, 0.6]].map(([dx, h, r, z], i) => [x + dx, y - Math.abs(dx) * 0.22, r * k, x + dx * 0.8 + 5 * Math.sin(T * 5 + i * 2), y - Math.abs(dx) * 0.22 - h * k * (0.8 + 0.3 * Math.sin(T * 9 + i * 1.7)), r * 0.42 * k, z]); if (k > 0.05) Duo.cel(q, 'ofuCh', T, 24, x - 70, y - 92, 140, 112, null, { paint: (g, t) => Duo.blaze(g, L, x - 70, y - 92, 140, 112, 26, t, 29, {}) }); } } for (let i = 0; i < 15; i++) { const a = (18 + 144 * (i + 0.5) / 15) * D2R, r = 124 + 14 * hash2(i, 1, 3513); if (Math.abs(Math.cos(a)) > 0.86) continue; Duo.chunk(q, 320 + Math.cos(a) * r, 301 + Math.sin(a) * r * 0.24, 8 + 9 * hash2(i, 2, 3513), i, OFU_ROCKY, i + 60); } Duo.debris(q, 320, 304, d - 0.3, OFU_ROCKY, { n: 20, spread: 220, h: 60, size: 7, seed: 12 }); ofuSparks(q, T * 1.6, 60, 3515, { speed: 120 });
  },
  graspBack(q, T, S, C) {
    const L = C.light, d = T - C.grasp, f = Math.floor(T * 12), n = d < L ? ofuStep(d, [0, 0.05, 0.1, 0.15]) : d < L + 0.2 ? 4 + Math.min(4, Math.floor((d - L) / 0.04)) : 8 + f % 4; ofuBank(q, T, -7 + 8 * d, 0, 0.1); if (!Knight.draw(q, 'grasp:' + n, -8, 15)) ofuKn(q, 'grasp', n, -8, 15);
    if (d > L) { const e = d - L, u = easeOut(clamp(e / 0.24, 0, 1)), w = 0.6 + 0.4 * u; Duo.cel(q, 'ofuGr', T, 24, 70, 0, 250, 204, null, { paint: (g, t) => Duo.blaze(g, [[181, 193, 5 * w, lerp(181, 143, u), lerp(193, 0, u), 9 * w, 1], [268, 184, 5 * w, lerp(268, 230, u), lerp(184, 0, u), 9 * w, 1], [224, 190, 13, lerp(224, 192, u * 0.5), lerp(190, 0, u * 0.5), 5, 0.95]], 70, 0, 250, 204, 46, t, 9, {}) }); }
  },
  graspFront(q, T, S, C) { const d = T - C.grasp - C.light; if (d > 0) for (let i = 0; i < 26; i++) { const a = -Math.PI * hash2(i, 1, 3523), v = 90 + 200 * hash2(i, 2, 3523), k = 1 - Math.exp(-d * 5); if (d > 0.25 + 0.4 * hash2(i, 3, 3523)) continue; Duo.rect(q, 226 + Math.cos(a) * v * k * 0.8, 190 + Math.sin(a) * v * k * 0.6 + 160 * d * d, i % 3 ? 2 : 3, i % 3 ? 2 : 3, OFU_R.fire[d < 0.12 ? 6 : 4 + (i & 1)]); } },
  sitting(q, T, S, C) { const d = T - C.sit, x = -78, y = 12, c0 = 0.35, cs = 0.15, n = C.coldN, g0 = c0 + cs * n + 0.12; if (d < c0) ofuKn(q, 'sit', Math.floor(T * 8) % 4, x, y); else if (d < g0) ofuKn(q, 'sit', C.cold0 + Math.min(n - 1, Math.floor((d - c0) / cs)), x, y); else { const i = Math.floor((d - g0) / 0.09); if (i < 13) ofuKn(q, 'gone', Math.max(1, i + 1), x, y); } if (d > g0 - 0.1) { const e = d - g0 + 0.1; for (let i = 0; i < 70; i++) { const t = e - 0.9 * hash2(i, 4, 3535); if (t < 0) continue; const X = 250 + (hash2(i, 1, 3535) - 0.5) * 210 + 12 * Math.sin(T * 1.7 + i) + 26 * t * t * 0.6, Y0 = 90 + 140 * hash2(i, 2, 3535), Y1 = Y0 - 46 * t - 14 * t * t; if (Y1 < 30) continue; const c = t < 0.4 ? 5 : t < 1 ? 4 : 3; if (t > 1.6 && (i + Math.floor(T * 8)) % 3 === 0) continue; Duo.rect(q, X, Y1, i % 4 ? 1 : 2, i % 4 ? 1 : 2, OFU_R.fire[c]); } } },
  sitFront(q, T) { ofuEmbers(q, T, 250, 286, 10, 1); },
};
const h2 = (W, k) => W.includes(k);

// ---------------------------------------------------------------- over the picture: the way in, the way out, the end card
Object.assign(OFT, {
  ui(t, S) {
    const P = S.P, q = t - S.t0, W = P.W, fin = PairScene.finAt(S); if (q >= 0 && q < 1.5) this.eyes(q, W); if (S.ported) this.title(q, P.C, W); if (t >= fin && t < fin + PS_CARD + PS_CLOSE) this.card(t - fin, S); if (S.fin != null || t >= fin) this.shut(t - PairScene.backAt(S), W);
  },
  rows(i, n) { const y0 = 42 + Math.round(276 * i / n), y1 = 42 + Math.round(276 * (i + 1) / n); return [y0, y1]; },
  // everyone's eyes, one strip each, slammed in from both sides until they fill the frame; then each shoots on out the other side
  eyes(q, W) {
    const n = W.length, g = UI.g, calm = !uiMotion(); W.forEach((k, i) => {
      const ti = 0.03 + i * 0.075, to = 0.96 + i * 0.035, a = clamp((q - ti) / 0.1, 0, 1), b = clamp((q - to) / 0.2, 0, 1); if (a <= 0 || b >= 1) return; const sd = i % 2 ? 1 : -1, dx = calm ? 0 : Math.round(sd * (1 - easeOut(a)) * 700 - sd * easeIn(b) * 700), [y0, y1] = this.rows(i, n), h = y1 - y0, R = OFU_R[k], pic = 'cutin.' + k, s = PicArt.size(pic), py = y0 + Math.round((h - s.h) / 2);
      for (let j = 0; j < h; j++) uiBox(dx - 30 + Math.round((h - j) * 0.5), y0 + j, AW + 60, 1, j < 2 || j >= h - 2 ? R[4] : j < 4 || j >= h - 4 ? R[1] : R[0]); for (let j = 0; j < 9; j++) { const yy = y0 + 5 + Math.floor(hash2(j, i, 3541) * (h - 10)), L = 40 + 150 * hash2(j, i + 9, 3541), xx = ((hash2(j, i + 5, 3541) * 900 - sd * q * 1100) % 900 + 900) % 900 - 160; uiBox(Math.round(xx) + dx, yy, Math.round(L), 1, j % 3 ? R[3] : R[5]); }
      g.save(); g.beginPath(); g.rect(0, y0 + 4, AW, h - 8); g.clip(); const px = dx + Math.round(-sd * (q - ti) * 14); uiPic(pic, px, py); uiPic(pic, px + sd * s.w, py); g.restore(); const f = q - ti - 0.08; if (f > 0 && f < 0.06) { g.save(); g.globalAlpha = 0.75; uiBox(0, y0, AW, h, '#ffffff'); g.restore(); }
    });
  },
  // the name over the wall of flame, a letter in each of their colours
  title(q, C, W) {
    const d = q - C.wall - 0.1, end = C.wallE - C.wall - 0.1; if (d < 0 || d > end) return; const words = ['ALL', 'OF', 'US'], n = 5, w = words.map(s => bigText(s, n, '#ffffff').tw), gp = 26, X = AW / 2 - (w[0] + w[1] + w[2] + gp * 2) / 2, g = UI.g; let x = X;
    words.forEach((s, i) => { const e = d - i * 0.09; if (e > 0) { const k = uiMotion() ? (e < 0.08 ? 1.7 - 0.7 * easeIn(e / 0.08) : 1) : 1, y = 54; g.save(); g.translate(x + w[i] / 2, y); g.scale(k, k); g.translate(-(x + w[i] / 2), -y); txt(g, s, x + 3, y + 3, n, '#2a0608'); txt(g, s, x, y, n, e < 0.12 ? '#ffffff' : '#fff0c8', { outline: '#1a0408' }); g.restore(); } x += w[i] + gp; });
  },
  card(c, S) {
    const W = S.P.W, n = W.length, g = UI.g, a = S.a, U = HeroFx.ult, dmg = U && U.a === a ? U.dmg : 0, pw = Math.min(124, Math.floor(600 / n)), ph = 114, y0 = 47, x0 = Math.round(AW / 2 - pw * n / 2), lean = 22;
    W.forEach((k, i) => {
      const u = clamp((c - i * 0.05) / 0.14, 0, 1); if (u <= 0) return; const sd = i % 2 ? 1 : -1, dy = uiMotion() ? Math.round(sd * (1 - easeOut(u)) * 330) : 0, R = OFU_R[k], X = x0 + i * pw, row = j => X + Math.round((1 - j / ph) * lean - lean / 2); for (let j = 0; j < ph; j++) { const x = row(j), y = y0 + j + dy; if (y < 42 || y > 317) continue; uiBox(x, y, pw - 3, 1, j < 2 || j >= ph - 2 ? R[5] : R[1]); if (j >= 2 && j < ph - 2) { uiBox(x, y, 2, 1, R[4]); uiBox(x + pw - 5, y, 2, 1, R[4]); const s = ((j + i * 5) % 17); if (s < 5) uiBox(x + 2, y, pw - 7, 1, R[2]); } }
      const pic = this.half(k), s = PicArt.size(pic); g.save(); g.beginPath(); g.moveTo(row(2) + 2, y0 + 2 + dy); g.lineTo(row(2) + pw - 5, y0 + 2 + dy); g.lineTo(row(ph - 2) + pw - 5, y0 + ph - 2 + dy); g.lineTo(row(ph - 2) + 2, y0 + ph - 2 + dy); g.closePath(); g.clip(); uiPic(pic, X + Math.round((pw - s.w) / 2), y0 + ph - 2 - s.h + dy); g.restore(); if (c - i * 0.05 > 0.13 && c - i * 0.05 < 0.19) { g.save(); g.globalAlpha = 0.6; for (let j = 0; j < ph; j++) uiBox(row(j), y0 + j, pw - 3, 1, '#ffffff'); g.restore(); }
    });
    const nk = clamp((c - 0.3) / 0.12, 0, 1); if (nk > 0) { g.save(); g.globalAlpha = nk; uiText(a.move.name.toUpperCase(), AW / 2, 174, { font: 'M', n: 2, color: '#fff0c8', edge: 'line', align: 'center', track: 3 }); if (dmg > 0) uiText(dmg.toLocaleString('en-US') + ' DAMAGE', AW / 2, 193, { font: 'M', n: 1, color: '#ffc062', edge: 'line', align: 'center', track: 2 }); g.restore(); }
  },
  // the way back: their colours shut over it from both sides, and open again on the fight
  shut(c, W) { const n = W.length, tot = PS_CLOSE + PS_COVER; if (c < 0 || c > tot + 0.3) return; W.forEach((k, i) => { const a = clamp((c - i * 0.03) / (PS_CLOSE - 0.14), 0, 1), b = clamp((c - tot - i * 0.02) / 0.2, 0, 1), sd = i % 2 ? 1 : -1, y0 = Math.round(AH * i / n), y1 = Math.round(AH * (i + 1) / n), dx = Math.round(sd * (1 - easeOut(a)) * 710 - sd * easeIn(b) * 710), R = OFU_R[k]; if (a <= 0 || b >= 1) return; for (let j = y0; j < y1; j++) uiBox(dx - 30 + Math.round((y1 - j) * 0.4), j, AW + 60, 1, j < y0 + 2 || j >= y1 - 2 ? R[4] : (j - y0) % 9 < 2 ? R[2] : R[1]); }); },
});

// ---------------------------------------------------------------- sounds
if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
  ofuUp(S, t, o) { const f = [196, 247, 294, 370, 440][(o && o.i) || 0]; S.tone(t, 0.6, { f0: f, f1: f, gain: 0.13, attack: 0.01 }); S.tone(t, 0.5, { f0: f * 2, f1: f * 2, gain: 0.05, attack: 0.01 }); S.noise(t, 0.3, { filter: 'bandpass', f0: 500, f1: 1900, q: 0.9, gain: 0.26, attack: 0.02 }); S.thump(t, { f0: 150, f1: 60, dur: 0.16, gain: 0.4 }); },
  ofuGive(S, t, o) { const n = (o && o.n) || 5; for (let i = 0; i < n; i++) { const f = [294, 370, 440, 587, 740][i]; S.tone(t + i * 0.05, 0.62 - i * 0.05, { f0: f, f1: f * 1.02, gain: 0.08, attack: 0.05 }); } S.noise(t, 0.62, { filter: 'bandpass', f0: 260, f1: 3600, q: 0.9, gain: 0.34, attack: 0.5 }); },
  ofuGulp(S, t) { S.noise(t, 0.16, { filter: 'lowpass', f0: 3800, f1: 120, q: 1, gain: 0.5, attack: 0.005 }); S.tone(t, 0.2, { f0: 300, f1: 40, gain: 0.34, attack: 0.005 }); },
  ofuBurst(S, t) { S.thump(t, { f0: 120, f1: 24, dur: 1.1, gain: 1 }); S.noise(t, 1.0, { filter: 'lowpass', f0: 4200, f1: 120, q: 0.8, gain: 0.62, attack: 0.004 }); S.thump(t + 0.1, { f0: 80, f1: 30, dur: 0.6, gain: 0.6 }); },
  ofuRise(S, t, o) { const d = (o && o.d) || 1.4; S.noise(t, d, { filter: 'lowpass', f0: 130, f1: 420, q: 1.2, gain: 0.5, attack: d * 0.5 }); [73.4, 110, 146.8].forEach((f, i) => S.tone(t + i * 0.08, d, { f0: f * 0.94, f1: f, gain: 0.13, attack: d * 0.4 })); },
  ofuWings(S, t) { S.swish(t, { dur: 0.5, f0: 260, fp: 1500, f1: 300, gain: 0.7, peak: 0.35 }); S.thump(t + 0.12, { f0: 90, f1: 34, dur: 0.4, gain: 0.6 }); S.noise(t + 0.1, 0.5, { filter: 'highpass', f0: 2600, f1: 5200, q: 0.7, gain: 0.14, attack: 0.04 }); },
  ofuStand(S, t) { [146.8, 220, 293.7, 440, 587.3].forEach((f, i) => { S.tone(t + i * 0.12, 1.9 - i * 0.12, { f0: f, f1: f, gain: 0.1, attack: 0.3 }); S.tone(t + i * 0.12, 1.9 - i * 0.12, { f0: f * 1.004, f1: f * 1.004, gain: 0.07, attack: 0.3 }); }); S.noise(t, 1.2, { filter: 'bandpass', f0: 200, f1: 900, q: 0.8, gain: 0.2, attack: 0.7 }); S.ring(t + 0.98, { f: 1760, dur: 1.4, gain: 0.1, parts: [1, 1.5, 2.76] }); },
  ofuWind(S, t) { S.noise(t, 0.36, { filter: 'bandpass', f0: 180, f1: 700, q: 1.1, gain: 0.42, attack: 0.3 }); S.tone(t, 0.34, { f0: 60, f1: 120, gain: 0.3, attack: 0.28 }); },
  ofuSwing(S, t) { S.swish(t, { dur: 0.36, f0: 300, fp: 2600, f1: 160, gain: 0.95, peak: 0.3 }); S.noise(t, 0.5, { filter: 'lowpass', f0: 1800, f1: 140, q: 0.8, gain: 0.5, attack: 0.05 }); },
  ofuLine(S, t) { S.swish(t, { dur: 0.3, f0: 1200, fp: 7600, f1: 3000, gain: 0.4, peak: 0.6 }); S.ring(t + 0.12, { f: 1318, dur: 0.9, gain: 0.1, parts: [1, 2.01, 3.02] }); },
  ofuSplit(S, t) { S.thump(t, { f0: 130, f1: 20, dur: 1.9, gain: 1 }); S.thump(t + 0.16, { f0: 70, f1: 22, dur: 1.4, gain: 0.8 }); S.noise(t, 2.0, { filter: 'lowpass', f0: 6200, f1: 110, q: 0.7, gain: 0.72, attack: 0.004 }); S.noise(t + 0.1, 1.7, { filter: 'bandpass', f0: 700, f1: 240, q: 0.7, gain: 0.4, attack: 0.1 }); [146.8, 220, 293.7, 440].forEach(f => S.tone(t + 0.02, 1.6, { f0: f, f1: f, gain: 0.09, attack: 0.02 })); },
  ofuOut(S, t, o) { const n = (o && o.n) || 5; for (let i = 0; i < n; i++) { const f = [587, 494, 440, 370, 294][i]; S.tone(t + i * 0.15, 0.5, { f0: f, f1: f, gain: 0.06, attack: 0.01 }); S.noise(t + i * 0.15, 0.14, { filter: 'bandpass', f0: 1500, f1: 500, q: 1.1, gain: 0.08, attack: 0.01 }); } },
});

// ---------------------------------------------------------------- in the fight
{
  const mf = makeFight; makeFight = function (def) {
    const F = mf.apply(this, arguments), ch = F.choose; if (!F.def) F.def = def;
    F.choose = c => { if (c.cmd !== 'team') return ch(c); const T = F.units[c.target]; if (F.phase !== 'menu' || !OFT.ready(F) || !T || T.side !== 'enemy' || T.down) return false; F.inputs.push([F.t, 'team', '', T.id]); return OFT.start(F, T); }; return F;
  };
  // each hit lands with the strength of the one whose hit it is
  const fr = fightResolve; fightResolve = function (F, a, b) { const u = a && a.team && b && b.def.partner && a.team[b.def.by]; if (!u) return fr.apply(this, arguments); const p = a.partner; a.partner = u; try { return fr.apply(this, arguments); } finally { a.partner = p; } };
  if (typeof autoOptions === 'function') {
    const ao = autoOptions; autoOptions = function (F) {
      const out = ao.apply(this, arguments); if (!OFT.ready(F)) return out;
      const crew = OFT.crew(F), W = OFU_LINE.filter(k => crew[k]), m = OFT.build(W), E = F.living('enemy');
      const options = OFT.lineups(W), hit = (e, i) => Math.max(...options.map(({ who, blows }) => {
        let n = 0;
        for (const b of blows) if (b.all || (b.hop || 0) % E.length === i) n += autoDamage(F, crew[b.by] || F.turn, Object.assign({}, m, { blows: [b], power: 1 }), e).dmg;
        return n * OFT.power(who.length, E.length);
      }));
      const v = E.reduce((s, e, i) => s + Math.min(e.hp, hit(e, i)), 0); out.push({ cmd: 'team', target: E[0].id, v: v * 0.55 }); out.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0)); return out;          // (it costs three ultimates and three turns)
    };
  }
}
// ---------------------------------------------------------------- in the scene
{
  const on = S => !!(S && S.P && S.P.team), P0 = PairScene.port, B0 = PairScene.back, U0 = PairScene.drawUI;
  const SIT = {
    hero: () => gcFlat(GC.pz({ st: GC.stn(7, -1, 0.8, 0, [7, -3], [8, 3]), crouch: 0, leanF: 0.22, twist: 0, hR: { f: 11, s: 2, u: 63 }, hL: { f: 11, s: -2, u: 62 }, bYaw: 0, bPitch: 0 }), { face: 1, lunge: 0 }),
    mage: () => Object.assign({}, MAGE_BASE, { sit: 1, rEx: -3, rEy: -13, rHx: 2, rHy: -12, lEx: 5, lEy: -15, lHx: 9, lHy: -15, bx: 6, by: -14, bo: 1, br: -30, bf: 0, drop: 0, lean: 1, tip: 10, look: 0, glow: 0.35, palm: 0, sb: 0 }),
    duelist: () => castPose({ drop: 11, ff: 9, fb: 4, lean: -1, rEx: -5, rEy: -18, rHx: -3, rHy: -12.5, wa: -182, lEx: 2, lEy: -20, lHx: 4, lHy: -20, wk: 0 }), archer: () => castPose({ drop: 11, ff: 11, fb: 7, lean: -1, lEx: 3, lEy: -25, lHx: 6, lHy: -26, wa: -6, pull: 0, wk: 0, rEx: -3, rEy: -23, rHx: 5, rHy: -21, glow: 0 }),
    healer: () => Object.assign({}, castPose(HEAL_POSES.idle), { drop: 8, rHy: -24, rEy: -21, rEx: 4, lHy: -18, lEy: -22, lHx: 5, ff: 4, glow: 0.4, lean: 0, tip: 0 }),
  };
  PairScene.port = function (V) {
    const S = this.S, a = S && S.a; if (!on(S)) return P0.apply(this, arguments); const crew = a.team || (a.team = OFT.crew(V.F)), M = S.P.W.filter(k => k !== 'hero' && crew[k]); S.mates = M; S.mateU = M.map(k => crew[k]); const was = S.mateU.map(u => ({ x: u.x, y: u.y, bareAt: u.bareAt, maskAt: u.maskAt }));
    for (const u of S.mateU) if (!V.vis.some(v => v.u === u)) { const v = V.mkVis(u); v.guest = true; v.ofu = true; V.vis.push(v); } for (const v of V.vis) if (SIT[v.u.kind] && v.u.side === 'hero' && !v.art.poses.ofuSit) { try { v.art.poses.ofuSit = SIT[v.u.kind](); } catch (e) { v.art.poses.ofuSit = Object.assign({}, v.art.poses.kneel); } }
    for (const v of V.vis) { const P = v.art.poses; if (v.u.kind === 'archer' && v.u.side === 'hero' && P.hdOpen && !P.ofuOpen) for (const [a, b] of [['ofuUp', 'hdSpring'], ['ofuOpen', 'hdOpen'], ['ofuFull', 'hdFull'], ['ofuLoose', 'hdLoose']]) P[a] = Object.assign({}, P[b], { jy: 0, roll: 0 }); }          // (without the jump and the turn those have in them: OFF.paths and OFF.turns have her do both)
    for (const u of S.mateU) { u.x = 200; u.y = 290; } P0.apply(this, arguments); S.mateU.forEach((u, i) => { S.hidden.delete(u); S.saved.set(u, was[i]); });
  };
  PairScene.back = function (V) { const S = this.S, r = B0.apply(this, arguments); if (on(S)) { V.vis = V.vis.filter(v => !v.ofu); Knight.drop(); } return r; };
  PairScene.drawUI = function (t, V) { const S = this.S; if (!on(S)) return U0.apply(this, arguments); OFT.ui(t, S); PairCharge.drawUI(t, V); };
  // (the banner, the cut-in and the fire he calls up with an ultimate stay out of it: it has its own way in)
  for (const n of ['drawBanner', 'drawCutIn', 'drawCutin', 'drawFace']) { const f = HeroFx[n]; if (typeof f === 'function') HeroFx[n] = function () { const U = this.ult; if (U && U.a && U.a.move && U.a.move.team) return; return f.apply(this, arguments); }; }
  // (the knight pushes the black bars open: how far they're in, OFE.bars)
  const du = HeroFx.drawUI; HeroFx.drawUI = function (t) { const S = PairScene.S; if (!on(S) || !S.ported || Duo.calm()) return du.apply(this, arguments); const k = OFE.bars(S.P.C, t - S.t0); if (k >= 1) return du.apply(this, arguments); const own = Object.prototype.hasOwnProperty.call(this, 'cut'), c = this.cut; this.cut = u => c.call(this, u) * k; try { const T = t - S.t0, C = S.P.C, r = du.apply(this, arguments); if (k < 0.7 && this.ult && (T >= C.blow && T < C.ink || T >= C.cut)) this.drawTally(this.ult, t, AH - 30); return r; } finally { if (own) this.cut = c; else delete this.cut; } };          // (with the bars open, what it did still comes up as the two great blows land)
  const ha = HeroFx.act; HeroFx.act = function (V, a) { if (!a.move.team) return ha.apply(this, arguments); if (!this.ult || this.ult.a !== a) this.ult = { a, t0: a.t0, hits: 0, dmg: 0, said: [], tally: ultTally, mage: false, own: null }; };
  // the places are painted while the keys are being pressed, one every few frames
  const up = View.update; View.update = function (t) { const r = up.apply(this, arguments), a = this.F && this.F.act; if (a && a.move.team && a.pc && t < a.t0) { const L = a.move.scene.kit.prep; a.duoPrep = a.duoPrep || 0; a.duoN = (a.duoN || 0) + 1; if (a.duoN % 4 === 0 && a.duoPrep < L.length) L[a.duoPrep++](); } return r; };
  const cut = View.spotOf; if (cut) View.spotOf = function (a) { return a && a.move && a.move.team ? null : cut.apply(this, arguments); };
  const rs = View.reset; View.reset = function (F) { const r = rs.apply(this, arguments); Knight.drop(); return r; };
}
// ---------------------------------------------------------------- the badge that says a pair move is ready says this one first
if (typeof PairScene !== 'undefined' && PairScene.drawBadge) {
  const bd = PairScene.drawBadge; PairScene.drawBadge = function (t) {
    const F = App.F; if (!F || F.over || F.phase !== 'menu' || App.noHud || !OFT.ready(F)) { this.teamT = null; return bd.apply(this, arguments); } if (this.teamT == null || t < this.teamT) this.teamT = t; this.badgeT = null;
    const W = OFU_LINE.filter(k => OFT.crew(F)[k]), q = t - this.teamT, k = easeOut(Math.min(1, q / 0.16)), text = 'TEAM MOVE READY: ' + MOVES.allOfUs.name.toUpperCase(), fw = 16 * W.length + 6, w = uiTextW(text) + fw + 20, x = Math.round(AW - w - 8 + (1 - k) * (w + 20)), y = 56, hot = q < 0.2 || Math.floor(t * 2) % 2 === 0;
    for (let j = 0; j < 22; j++) uiBox(x + Math.round((21 - j) * 0.4), y + j, w, 1, j < 1 || j > 20 ? (hot ? '#ffd890' : '#ff9a3a') : '#0a060e'); W.forEach((c, i) => uiPic('face.' + c + '.ready.20', x + 6 + i * 16, y + 1));
    uiText(text, x + fw + 10, y + 11, { color: hot ? '#fff0b8' : '#ffc062', edge: 'line' }); uiText('under Ultimate', x + fw + 10, y + 19, { color: HY.faint }); if (q < 0.1) { const g = UI.g; g.save(); g.globalAlpha = 0.6 * (1 - q / 0.1); uiBox(x, y, w, 22, '#ffffff'); g.restore(); }
  };
}
// ---------------------------------------------------------------- the menu: under his ultimate, once they could
if (typeof Menu !== 'undefined') {
  const M = Menu, ro = M.rows, cf = M.confirm, ca = M.can, hi = M.prompt, wy = M.whyNot, mine = c => c && c.id === 'team';
  M.rows = function () { const L = ro.apply(this, arguments); if ((!this.mode || this.mode === 'main') && OFT.here(App.F)) { let i = L.findIndex(r => r.id === 'both'); if (i < 0) i = L.findIndex(r => r.id === 'ult'); if (i >= 0) L.splice(i + 1, 0, { id: 'team', label: 'All of Us', move: MOVES.allOfUs, team: true, note: OFT.ready(App.F) ? 'READY' : App.F.odOn ? OFT.front(App.F).filter(q => q.od >= OD_MAX).length + '/3 READY' : '', col: 0, line: L[i].line + 1, span: 2 }); } return L; };
  M.can = function (c) { return mine(c) ? OFT.ready(App.F) : ca.apply(this, arguments); }; if (wy) M.whyNot = function (c) { return mine(c) ? OFT.why(App.F) : wy.apply(this, arguments); };
  M.confirm = function () { const c = this.mode === 'target' || this.mode === 'analyze' ? null : this.cur(); if (!mine(c)) return cf.apply(this, arguments); this.flashR = this.selRect ? { r: this.selRect.slice(), t: UIA.now() } : null; if (!this.can(c)) { Sfx.play('deny'); this.denyT = UIA.now(); return; } Sfx.play('ui'); this.pick = { from: 'main', move: MOVES.allOfUs, choice: { cmd: 'team' } }; this.mode = 'target'; const f = this.foes(), i = f.findIndex(u => u.id === this.lastTarget); this.tIndex = Math.max(0, i); };
  if (hi) M.prompt = function () { const c = this.mode && this.mode !== 'target' && this.mode !== 'analyze' ? this.cur() : null; return mine(c) ? OFT.why(App.F) || MOVES.allOfUs.hint : hi.apply(this, arguments); };
}
if (typeof location !== 'undefined' && /[?&]team=1/.test(location.search)) window.TEAM_ON = true;