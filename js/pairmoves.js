'use strict';
// PAIR MOVES (v0.67.0): docs/plan/24-area-2.md step 3, plan 13 section 3d. A pair's third bond talk (js/bonds.js) ends
// with them working out a move together.
//
//  - It sits in the hero's Skills once learned. Both of the pair must be in the front three, standing, and free to
//    act (not asleep, stunned, frozen, silenced or confused).
//  - It takes both their turns: the partner's next turn comes a full turn later. (v0.68.0) Once a fight, no Focus.
//  - It plays as a scene of its own (js/pairscene.js): the pop, the pair's own area, a pose, a moment each, both together.
//  - The partner acts it out where they stand, on a pose track of their own (m.pair.keys, drawn by View.poseOf), and a
//    blow marked partner hits with the partner's stats (engine.js fightResolve).
//
// FIRESTORM, the hero and the mage. v0.67.1 (the user): "an enhanced looking static move while hero is charging and
// then after the last enemy it jumps to the sword and hero completes his charge and then goes ham". v0.68.0 (the user):
// a scene of its own, like Persona 5 Royal's Showtimes: the pop, the Stormfield, a pose, her moment, his moment, then
// both of them all out (js/pairscene.js, docs/plan/26-pair-scenes.md). Once a fight, no Focus.
//   the pose      "Again?" "Again." He raises his blade, she raises her book; an arc jumps between them; FIRE STORM
//   her moment    her keys Q A W set a knot of static on each enemy; her chain runs from her book through them all and
//                 off the last onto his blade, which completes his charge (he has stood charging all along)
//   his moment    charged, fire and lightning; a lightning step in, two cuts, a whirl, a rising cut that takes him up
//   together      he hangs over the target; her key E brings the whole storm down into his blade; his last key, the
//                 plunge, and her storm comes down with him

const PAIR_MOVES = { 'hero+mage': 'firestorm' };
// (who the move's partner is, from its owner's side: owner kind -> [move ids])
const pairLearned = () => (typeof Bank !== 'undefined' && Bank.story.bonds && Bank.story.bonds.moves) || [];
const pairMovesOf = kind => Object.keys(PAIR_MOVES).filter(k => k.split('+')[0] === kind && pairLearned().includes(k)).map(k => PAIR_MOVES[k]);

// the scene's moments (seconds from the start)
const FS = { pose: 3.15, her: 4.0, jump: 6.4, full: 6.45, hang: 8.8, final: 9.0, slam: 9.7 };
const FS_JUMP = FS.jump, FS_FULL = FS.full;
const FS_CLOUD = 118;          // how far above the enemies' feet her storm hangs (art pixels)

MOVES.firestorm = {
  name: 'Firestorm', who: 'hero', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: true, charged: true, el: 'fire', hops: true,
  hint: 'With the mage. Her keys set her lightning on every enemy, and it runs into his sword. Then his cuts, then both together. Press each key as its square closes.',
  note: "Once a fight. Takes the mage's turn too. Both must be in the front three.",
  dashAt: 6.99,
  // her three keys; his four cuts; her last key; his plunge
  qte: { groups: [[0, 1, 2], [6, 7, 8, 9], [10], [11]] },
  // him: the sword up as it pops; set down behind the slabs; on guard; the sword up again for the pose (his charge
  // runs from the start until her chain reaches him)
  lead: [[0.14, 'ulCall', 0.12], [1.5, 'idle', 0.01], [1.95, 'ready', 0.3], [3.0, 'ulCall', 0.14, 'out']],
  blows: [
    // her keys: each sets a knot of static on the next enemy along and charges his blade (fightUltCharge)
    { at: 4.9, input: 'q', beat: true, wt: 0, wind: -0.1, sfx: 'rune', ult: 'charge', pairRune: 0, keys: [] },
    { at: 5.15, input: 'a', beat: true, wt: 0, wind: -0.1, sfx: 'rune', ult: 'charge', pairRune: 1, keys: [] },
    { at: 5.4, input: 'w', beat: true, wt: 0, wind: -0.1, sfx: 'rune', ult: 'charge', pairRune: 2,
      keys: [[FS_FULL - 5.4 - 0.01, 'ulCall2', 0.16]] },
    // her chain runs by itself (her MAG: partner); hop k lands on the k-th enemy along (engine.js)
    { at: 5.9, input: 'auto', partner: true, from: 0, hop: 0, fsHit: 0, wt: 4, mag: 1.5, el: 'storm', keys: [] },
    { at: 6.05, input: 'auto', partner: true, from: 1, hop: 1, fsHit: 1, wt: 4, mag: 1.5, el: 'storm', keys: [] },
    { at: 6.2, input: 'auto', partner: true, from: 2, hop: 2, fsHit: 2, wt: 4, mag: 1.5, el: 'storm', keys: [] },
    // his moment: a lightning step in, two cuts, a whirl, a rising cut. hop 0 on each: the one first aimed at, or,
    // once it is down, the next enemy standing (m.hops: the move goes on while any enemy stands)
    { at: 7.25, input: 'press', hop: 0, wt: 5, str: 1.05, mag: 0.5, wind: -0.16, sfx: 'windA', ult: 'cut', fsCut: 0,
      keys: [[-0.26, 'dash', 0.12, 'out'], [-0.13, 'gatherA', 0.06], [0, 'cutA', 0.045, 'in'], [0.1, 'followA', 0.05, 'out']],
      slash: { a0: 128, a1: -52, r: 44, w: 9 } },
    { at: 7.5, input: 'press', hop: 0, wt: 5, str: 1.05, mag: 0.5, wind: -0.1, sfx: 'windB', ult: 'cut', fsCut: 1,
      keys: [[-0.12, 'gatherB', 0.06], [0, 'cutB', 0.045, 'in'], [0.1, 'followB', 0.05, 'out']],
      slash: { a0: -160, a1: 92, r: 46, w: 10 } },
    { at: 7.8, input: 'press', hop: 0, wt: 6, str: 1.05, mag: 0.5, wind: -0.12, sfx: 'windA', ult: 'cut', fsCut: 2,
      keys: [[-0.16, 'cwLow', 0.08], [0, 'cwCut', 0.045, 'in'], [0.11, 'cwCutF', 0.06, 'out']],
      slash: { a0: -172, a1: 20, r: 50, w: 11 } },
    { at: 8.12, input: 'press', hop: 0, wt: 7, str: 1.05, mag: 0.5, wind: -0.14, sfx: 'windB', ult: 'cut', fsCut: 3,
      keys: [[-0.18, 'reLow', 0.08], [0, 'reRise', 0.045, 'in'], [0.13, 'reUp', 0.1, 'out'], [0.38, 'ulUp', 0.2, 'out'], [FS.hang - 8.12, 'ulHang', 0.25]],
      slash: { a0: -150, a1: 80, r: 46, w: 11 } },
    // together: her last key brings the whole storm down into his blade, up in the air
    { at: FS.final, input: 'e', beat: true, wt: 0, wind: -0.1, sfx: 'rune', pairRune: 3, pairFinal: true, keys: [] },
    // his plunge, and her storm with it
    { at: FS.slam, input: 'press', hop: 0, wt: 18, str: 3.4, mag: 1.5, wind: -1.05, sfx: 'charge', ult: 'fall', burst: true, fsSlam: true, push: { clean: 0.3, good: 0.15 },
      keys: [[-0.05, 'ulCoil', 0.2], [0, 'ulSlam', 0.05, 'in'], [0.18, 'ulSlamF', 0.1, 'out']] },
    { at: FS.slam + 0.04, input: 'auto', partner: true, from: 10, hop: 0, wt: 14, mag: 3.6, el: 'storm', pairDrop: true, keys: [] },
  ],
  tail: [[0.6, 'settle', 0.18], [1.0, 'home', 0.3]], end: 0.9,
  pair: { who: 'mage', area: 'stormfield', portAt: 1.05, bannerOut: 1.0, finish: 10.1,
    // where they stand on the Stormfield: him in front, her just behind and to his left
    place: { actor: [274, 292], partner: [184, 280] },
    // [t, who, line, how long]: a callback to their third bond talk (js/bonds.js)
    lines: [[2.2, 'mage', 'Again?', 0.8], [2.85, 'hero', 'Again.', 0.55]],
    // the name burns in on the pose: FIRE in his fire, STORM in hers
    title: [FS.pose + 0.05, [['FIRE', 'hero'], ['STORM', 'mage']], 0.85],
    // the camera: [t, shot, zoom, ease in (0: a cut), push (zoom added each second)]
    shots: [
      [1.45, 'wide', 1.1, 0, 0.04],          // the area first, wide
      [2.0, 'pair', 2.0, 0, 0.05],
      [FS.pose, 'pair', 2.3, 0.12, 0.04],
      [FS.her, 'partner', 2.5, 0, 0.05],
      [4.35, 'partnerWide', 1.35, 0.2],
      [6.5, 'actor', 2.4, 0, 0.06],
      [6.98, 'strike', 1.7, 0.22],
      [8.3, 'air', 1.3, 0, 0.02],
    ],
    // her own track, where she stands
    keys: [
      [0.2, 'gather', 0.14], [1.5, 'idle', 0.01], [1.95, 'hold', 0.3], [2.6, 'gather', 0.15], [3.0, 'stormUp', 0.14, 'out'],
      [FS.her + 0.05, 'csHold', 0.22],
      [4.8, 'csA', 0.08], [4.9, 'csAh', 0.05, 'in'], [5.15, 'csBh', 0.12, 'in'], [5.4, 'csCh', 0.12, 'in'],
      [5.62, 'csDraw', 0.12], [5.85, 'csFling', 0.05, 'in'], [6.0, 'csFlingB', 0.06], [6.15, 'csFlingC', 0.06],
      [6.7, 'hold', 0.3],
      [8.45, 'stormUp', 0.2], [FS.final, 'stormDown', 0.045, 'in'], [FS.final + 0.18, 'stormDownF', 0.1, 'out'],
      [9.5, 'stormUp', 0.14], [FS.slam + 0.02, 'stormDown', 0.045, 'in'], [FS.slam + 0.2, 'stormDownF', 0.1, 'out'],
      [10.7, 'settle', 0.16], [11.1, 'idle', 0.26],
    ] },
};

// ---------------------------------------------------------------- who, and whether they can
const PAIR_BUSY = ['sleep', 'stun', 'frozen', 'silence', 'confused'];
function pairPartner(F, u, m) {
  return F.units.find(q => q.side === 'hero' && q !== u && q.kind === m.pair.who && !q.down && !q.off) || null;
}
// why the pair move can't be used now (null: it can)
function pairWhyNot(F, u, m) {
  const p = pairPartner(F, u, m), name = KITS[m.pair.who].name;
  if (F.pairUsed && F.pairUsed[Object.keys(MOVES).find(k => MOVES[k] === m)]) return 'Used this fight. A pair move is once a fight';
  if (!p) return name + ' must be in the front three, standing';
  const busy = PAIR_BUSY.find(id => fxHas(p, id));
  if (busy) return name + ' can\'t act right now';
  return null;
}
function pairOk(F, u, m) { return !!m.pair && pairMovesOf(u.kind).includes(Object.keys(MOVES).find(k => MOVES[k] === m)) && !pairWhyNot(F, u, m); }

// ---------------------------------------------------------------- the menu: in Skills, before Lore and Back
if (typeof Menu !== 'undefined') {
  const mRows = Menu.rows, mCan = Menu.can, mWhy = Menu.whyNot;
  Menu.rows = function () {
    const R = mRows.call(this);
    if (this.mode !== 'skills') return R;
    const P = pairMovesOf(this.hero().kind).map(id => ({ id, label: MOVES[id].name, move: MOVES[id], pairRow: true }));
    if (!P.length) return R;
    const at = R.findIndex(r => r.id === 'lore' || r.id === 'back');
    return R.slice(0, at).concat(P, R.slice(at));
  };
  Menu.can = function (c) {
    if (c && c.pairRow) { const u = App.F.turn; return !!u && !pairWhyNot(App.F, u, c.move) && App.F.costOf(c.move) <= u.focus; }
    return mCan.call(this, c);
  };
  Menu.whyNot = function (c) {
    if (c && c.pairRow) { const u = App.F.turn; if (!u) return null; const w = pairWhyNot(App.F, u, c.move); if (w) return w; const cost = App.F.costOf(c.move); return cost > u.focus ? `Needs ${cost} Focus (you have ${u.focus}). Clean presses and clean blocks earn it` : null; }
    return mWhy.call(this, c);
  };
}

// ---------------------------------------------------------------- the auto-battle (js/auto.js)
// Worth: what both of them deal (his cuts on his stats, her chain on hers, spread as it hops), less the two ordinary
// turns it takes the place of.
if (typeof autoOptions === 'function') {
  const aOpts = autoOptions;
  autoOptions = function (F) {
    const out = aOpts(F), u = F.turn;
    if (!u || u.side !== 'hero') return out;
    for (const id of pairMovesOf(u.kind)) {
      const m = MOVES[id], p = pairPartner(F, u, m);
      if (!p || pairWhyNot(F, u, m) || u.focus < F.costOf(m, u)) continue;
      for (const t of F.living('enemy')) {
        const mine = autoDamage(F, u, Object.assign({}, m, { blows: m.blows.filter(b => !b.partner) }), t);
        // her chain: each link on the enemy it hops to (one enemy: all on it)
        const L = F.living('enemy'), i0 = L.indexOf(t), got = new Map();
        for (const b of m.blows.filter(b => b.partner)) { const e = L[(i0 + (b.hop || 0)) % L.length]; got.set(e, (got.get(e) || 0) + autoDamage(F, p, { blows: [b], el: 'storm' }, e)); }
        const basic = autoDamage(F, u, MOVES[kitBasic(u)], t), herBasic = autoDamage(F, p, MOVES[kitBasic(p)], t);
        let dealt = Math.min(t.hp, mine + (got.get(t) || 0));
        for (const [e, n] of got) if (e !== t) dealt += Math.min(e.hp, n);
        // (v0.68.0) once a fight and free: kept for a fight worth it, where most of what it deals lands (an elite, a
        // boss, or plenty of health still on the field), and worth less than two ordinary turns' damage otherwise
        const left = L.reduce((n, e) => n + e.hp, 0), big = L.some(e => e.hpMax >= 3 * u.hpMax);
        if (!big && left < 0.7 * (mine + [...got.values()].reduce((n, x) => n + x, 0))) continue;
        out.push({ cmd: 'skill', move: id, target: t.id, v: dealt - herBasic - basic - AUTO_FOCUS * F.costOf(m, u) * basic });
      }
    }
    out.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0));
    return out;
  };
}

// ---------------------------------------------------------------- what it looks like
const FS_STORM = ['#140a30', '#4a2c9a', '#9a7cf4', '#e4dcff', '#ffffff'];
const FS_SPARK = [FS_STORM[4], FS_STORM[3], FS_STORM[2]];
// her book, where she stands, at time t (on her own track)
function pairBookAt(V, a, t) {
  const p = a.partner, v = V.of(p), A = v.art;
  if (!a.pairK) a.pairK = a.move.pair.keys.map(k => ({ t: a.t0 + k[0], pose: k[1], in: k[2], ease: k[3] }));
  const c = A.crystal ? A.crystal(poseAt(a.pairK, A.poses, A.rest, t)) : { x: 8, y: -30 };
  return { x: p.x + c.x, y: p.y + c.y };
}
// where her chain goes, worked out once as the engine will: hop k lands on the k-th enemy standing after the one aimed
// at. Striking the one it struck just before (one or two enemies), it bounces off the floor beside it first.
function fsNodes(V, a) {
  if (a.fsN) return a.fsN;
  const L = V.F.living('enemy'), first = a.hop0 || a.target, i0 = Math.max(0, L.indexOf(first)), n = L.length, out = [];
  let prev = null;
  a.blows.filter(b => b.def.fsHit != null).forEach((b, k) => {
    const u = n ? L[(i0 + b.def.hop) % n] : first, A = V.artOf(u), hit = { x: u.x - (A.hitX || 5), y: u.y - (A.hitY || 25) };
    const floor = prev === u ? { x: Math.round(u.x + [-44, -30, -56][k % 3]), y: u.y + 2 } : null;
    out.push({ u, hit, floor, b });
    prev = u;
  });
  return (a.fsN = out);
}
const fsOk = b => b && (b.grade === 'clean' || b.grade === 'good');
const PairFx = {
  act(V, a, t, due) {
    const m = a.move, p = a.partner;
    if (!m.pair || !p) return;
    const pv = V.of(p), hv = V.of(a.actor), N = fsNodes(V, a), slam = a.blows.find(b => b.def.fsSlam);
    const JUMP = a.t0 + FS.jump, END = slam ? slam.L : a.t0 + FS.slam, live = b => !(a.done && a.blows.indexOf(b) >= a.bi);          // (a blow the move ended before: nothing for it)
    const es = V.F.living('enemy').filter(u => typeof PairScene === 'undefined' || !PairScene.hides(u));
    const ex = es.length ? es.reduce((n, u) => n + u.x, 0) / es.length : a.target.x, ey = es.length ? Math.min(...es.map(u => u.y)) : a.target.y;
    // ---- the pose: the sword and the book go up together, and an arc jumps between them; his blade catches
    if (due('pf-pose', a.t0 + FS.pose)) {
      const T = a.t0 + FS.pose, bk = pairBookAt(V, a, T + 0.05), b = V.bladeAt(hv);
      Sfx.play('zap', T - t); Sfx.play('ignite', T - t + 0.04);
      Fx.kind('fsChain', { x0: bk.x, y0: bk.y - 3, x1: b.x, y1: b.y - 10, t0: T + 0.03, life: 0.55, w: 2, br: 3, seed: 5 });
      Fx.kind('flare', { x: b.x, y: b.y - 12, r: 16, ang: 90, life: 0.24, t0: T + 0.05 });
      Fx.ring({ x: bk.x, y: bk.y, t0: T + 0.03, r0: 3, r1: 18, ry: 1, life: 0.3, tones: FS_SPARK });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.06, r0: 8, r1: 64, life: 0.5, tones: [EMB[5], EMB[3], EMB[1]] });
      Fx.sparks({ x: b.x, y: b.y - 12, dx: 0, dy: -1, n: 12, speed: 110, t0: T + 0.05, tones: [EMB[5], EMB[4], EMB[3]] });
      Fx.sparks({ x: bk.x, y: bk.y - 4, dx: 0, dy: -1, n: 10, speed: 90, t0: T + 0.05, tones: FS_SPARK });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#ffffff', a: 0.16 });
      V.shake = { t0: T + 0.04, amp: 1.5 };
      V.lights.push({ x: (b.x + bk.x) / 2, y: (b.y + bk.y) / 2, r: 70, col: [230, 160, 230], a: 0.35, t0: T + 0.03, life: 0.4 });
      Fx.kind('fsAura', { v: hv, t0: T + 0.1, life: FS.her - FS.pose + 0.2, k0: 0.5, k1: 0.2, seed: 2 });
    }
    // ---- her moment: her book lights, motes circle it; the storm gathers over the enemies and stays until the plunge
    if (due('pf-shine', a.t0 + FS.her)) {
      V.lights.push({ follow: pv, crystal: true, r: 34, col: [180, 150, 255], a: 0.3, t0: a.t0 + FS.her, life: JUMP - a.t0 - FS.her });
      Fx.kind('fsOrbit', { a, t0: a.t0 + FS.her, life: 1.85, seed: 3 });
      Sfx.play('rune', a.t0 + FS.her - t);
    }
    if (due('pf-sky', a.t0 + FS.her + 0.1)) Fx.kind('fsSky', { x: ex, y: ey - FS_CLOUD, t0: a.t0 + FS.her + 0.1, life: END - a.t0 - FS.her - 0.1 + 0.7, peak: END, seed: 41 });
    // while he waits, charging, static gathers on him too
    if (due('pf-static', a.t0 + FS.her)) Fx.kind('fsAura', { v: hv, t0: a.t0 + FS.her, life: FS.jump - FS.her, k0: 0.15, k1: 0.6, seed: 3 });
    // the chain: each leg from where the last one struck (her book for the first), jagged and forked, white at the core
    N.forEach((nd, k) => {
      const T = nd.b.L - 0.05;
      if (!live(nd.b) || !due('pf-ch' + k, T)) return;
      const src = a.blows[nd.b.def.from], ok = fsOk(src) || !src.grade, from = k ? N[k - 1].hit : pairBookAt(V, a, T);
      Sfx.play(ok ? 'csBolt' : 'zap', T - t);
      Fx.kind('fsChain', { x0: from.x, y0: from.y, x1: nd.hit.x, y1: nd.hit.y, floor: nd.floor, t0: T, life: 0.5 + (2 - k) * 0.1, w: ok ? 3 : 1, br: ok ? 5 : 1, seed: 11 + k * 17 });
      if (!k) V.lights.push({ x: from.x, y: from.y, r: 34, col: [190, 160, 255], a: 0.35, t0: T, life: 0.2 });
    });
    // off the last one, onto his raised blade: his charge completes, fire and lightning together
    if (N.length && live(N[N.length - 1].b) && due('pf-jump', JUMP - 0.04)) {
      const T = JUMP - 0.04, last = N[N.length - 1], b = V.bladeAt(hv), H = HeroFx.heat(a);
      Sfx.play('csBolt', T - t); Sfx.play('ignite', T - t + 0.05);
      Fx.kind('fsChain', { x0: last.hit.x, y0: last.hit.y, x1: b.x, y1: b.y - 10, t0: T, life: 0.5, w: 3, br: 6, seed: 77 });
      Fx.kind('flare', { x: b.x, y: b.y - 12, r: 20 + 8 * H, ang: 90, life: 0.3, t0: T + 0.03 });
      Fx.ring({ x: b.x, y: b.y - 12, t0: T + 0.03, r0: 3, r1: 30, ry: 1, life: 0.32, tones: FS_SPARK });
      Fx.ring({ x: a.actor.x, y: a.actor.y, t0: T + 0.06, r0: 6, r1: 44 + 20 * H, life: 0.5, tones: FS_SPARK });
      Fx.sparks({ x: b.x, y: b.y - 10, dx: 0, dy: -1, n: 14 + Math.round(10 * H), speed: 150, t0: T + 0.04, tones: FS_SPARK });
      HeroFx.flashes.push({ t0: T + 0.03, life: 0.05, col: '#ffffff', a: 0.14 }, { t0: T + 0.08, life: 0.22, col: '#8a5cf0', a: 0.1 });
      V.lights.push({ follow: hv, r: 70 + 30 * H, col: [190, 160, 255], a: 0.4, t0: T, life: 0.35 });
      V.lights.push({ follow: hv, r: 40, col: [210, 170, 255], a: 0.14 + 0.12 * H, t0: T + 0.3, life: END - T - 0.3 });
    }
    // from then until the plunge he is charged: arcs crawling up the blade and jumping off him
    if (due('pf-crawl', JUMP + 0.08)) {
      Fx.kind('fsCrawl', { v: hv, t0: JUMP + 0.08, life: END - JUMP - 0.08, seed: 23 });
      Fx.kind('fsAura', { v: hv, t0: JUMP + 0.08, life: END - JUMP - 0.08, k0: 0.7, k1: 1, seed: 9 });
    }
    // ---- his moment: held a beat, charged, then the lightning step in
    if (due('pf-glint', a.t0 + FS.full + 0.32)) {
      const T = a.t0 + FS.full + 0.32, b = V.bladeAt(hv);
      Sfx.play('flare', T - t);
      Fx.kind('flare', { x: b.x, y: b.y - 22, r: 10, ang: 45, life: 0.2, t0: T });
      V.lights.push({ x: b.x, y: b.y - 22, r: 26, col: [255, 230, 220], a: 0.3, t0: T, life: 0.18 });
    }
    const c0 = a.blows.find(b => b.def.fsCut === 0);
    if (c0 && due('pf-step', c0.L - 0.26)) {
      const T = c0.L - 0.26, st = V.strikeAt(a), y = a.actor.y - 18;
      Sfx.play('zap', T - t);
      Fx.kind('fsBolt', { x0: a.actor.x, y0: y, x1: st.x, y1: st.y - 18, t0: T + 0.04, life: 0.3, w: 2, strands: 2, seed: 61 });
      Fx.kind('fsBolt', { x0: a.actor.x, y0: a.actor.y - 2, x1: st.x, y1: st.y - 2, t0: T + 0.06, life: 0.22, w: 1, strands: 1, seed: 67 });
      Fx.sparks({ x: a.actor.x, y: a.actor.y - 4, dx: -V.dirOf(a.actor), dy: -0.3, n: 8, speed: 90, t0: T, tones: FS_SPARK });
      V.lights.push({ x: (a.actor.x + st.x) / 2, y: y, r: 50, col: [190, 160, 255], a: 0.25, t0: T + 0.04, life: 0.2 });
    }
    // the one he was cutting goes down and he goes on at the next: a lightning step across to it
    if (c0 && t > c0.L - 0.3) {
      const st = V.strikeAt(a);
      if (a.fsSt && Math.hypot(st.x - a.fsSt.x, st.y - a.fsSt.y) > 4) {
        Sfx.play('zap', 0);
        Fx.kind('fsBolt', { x0: a.fsSt.x, y0: a.fsSt.y - 18, x1: st.x, y1: st.y - 18, t0: t, life: 0.24, w: 2, strands: 2, seed: 71 + Math.floor(t * 10) });
        Fx.sparks({ x: st.x, y: st.y - 12, dx: 0, dy: -1, n: 8, speed: 100, t0: t, tones: FS_SPARK });
        V.lights.push({ x: st.x, y: st.y - 18, r: 40, col: [190, 160, 255], a: 0.25, t0: t, life: 0.18 });
      }
      a.fsSt = st;
    }
    // ---- together: the storm turns over him as he hangs, before her key
    if (due('pf-gather', a.t0 + FS.hang - 0.2)) Fx.kind('fsSwirl', { x: a.target.x, y: ey - FS_CLOUD + 8, t0: a.t0 + FS.hang - 0.2, life: FS.slam - FS.hang + 0.3, seed: 7 });
    // the plunge lands: the lightning he held and her whole storm come down on the spot, and his fire goes up inside it
    if (slam && live(slam) && due('pf-slam', slam.L - 0.02)) {
      const T = slam.L - 0.02, k = 0.4 + 0.6 * HeroFx.heat(a), tgt = a.target, fy = tgt.y;
      Sfx.play('storm', T - t);
      Fx.kind('stormPillar', { x: tgt.x, fy, t0: T, life: 0.95, k, seed: 13 });
      for (let i = 0; i < 6; i++) Fx.kind('fsBolt', { x0: tgt.x + (i - 2.5) * 46, y0: ey - FS_CLOUD + 4, x1: tgt.x + (i - 2.5) * 14, y1: fy, t0: T + 0.02 + i * 0.04, life: 0.32, w: 2, strands: 2, seed: 90 + i * 7 });
      if (FX_KINDS.cbPyre) { Fx.kind('cbPyre', { x: tgt.x, y: fy, t0: T + 0.05, life: 0.9, dir: V.dirOf(a.actor), seed: 5 }); Fx.kind('cbPyre', { x: tgt.x + 14, y: fy + 2, t0: T + 0.16, life: 0.7, dir: -V.dirOf(a.actor), seed: 9 }); Fx.kind('cbPyre', { x: tgt.x - 16, y: fy + 1, t0: T + 0.24, life: 0.6, dir: V.dirOf(a.actor), seed: 12 }); }
      Fx.kind('crack', { x: tgt.x, y: fy + 1, r: 34 * k, n: 7, life: 1.4, t0: T, cols: ['#140a30', '#2c1a5a', '#5a3ab0', '#9a7cf4', '#e4dcff', '#ffffff'] });
      Fx.ring({ x: tgt.x, y: fy, t0: T + 0.02, r0: 8, r1: 90 + 30 * k, life: 0.6, tones: [FS_STORM[4], FS_STORM[2], FS_STORM[1]] });
      Fx.ring({ x: tgt.x, y: fy, t0: T + 0.1, r0: 6, r1: 62 + 20 * k, life: 0.5, tones: [EMB[5], EMB[3], EMB[1]] });
      Fx.ring({ x: tgt.x, y: fy, t0: T + 0.22, r0: 6, r1: 120, life: 0.6, tones: [FS_STORM[3], FS_STORM[1], FS_STORM[0]] });
      Fx.sparks({ x: tgt.x, y: fy - 6, dx: 0, dy: -1, n: 28, speed: 230, t0: T + 0.03, tones: FS_SPARK });
      Fx.sparks({ x: tgt.x, y: fy - 6, dx: 0, dy: -1, n: 20, speed: 180, t0: T + 0.08, tones: [EMB[5], EMB[4], EMB[3]] });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.04, col: '#ffffff', a: 0.12 * k }, { t0: T + 0.06, life: 0.34, col: '#8a5cf0', a: 0.12 * k });
      V.shake = { t0: T, amp: 3.5 + 3 * k };
      V.lights.push({ x: tgt.x, y: fy - 40, r: 90 + 40 * k, col: [200, 160, 255], a: 0.45 * k, t0: T, life: 0.6 });
      V.lights.push({ x: tgt.x, y: fy - 20, r: 60, col: [255, 140, 70], a: 0.34 * k, t0: T + 0.1, life: 0.7 });
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def;
    if (!a.move.pair || !a.partner) return;
    const g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    if (d.pairFinal) {
      // her last key: the whole storm comes down into his blade where he hangs
      const at = pairBookAt(V, a, T), hv = V.of(a.actor), bl = V.bladeAt(hv), es = V.F.living('enemy'), ey = es.length ? Math.min(...es.map(u => u.y)) : a.target.y;
      Fx.kind('rune', { x: at.x, y: at.y - 6, key: b.input, g, t0: T, life: 0.5, tones: FS_STORM, seed: b.i });
      if (!hit) { Fx.sparks({ x: bl.x, y: bl.y, dx: 0, dy: 1, n: 5, speed: 60, t0: T, tones: ASH.slice(2) }); return; }
      Sfx.play('csBolt', 0.01); Sfx.play('storm', 0.04);
      Fx.kind('fsChain', { x0: bl.x - 8, y0: ey - FS_CLOUD + 2, x1: bl.x, y1: bl.y - 8, t0: T + 0.02, life: 0.6, w: 3, br: 7, seed: 133 });
      Fx.kind('fsChain', { x0: at.x, y0: at.y - 3, x1: bl.x, y1: bl.y - 6, t0: T, life: 0.4, w: 2, br: 3, seed: 137 });
      Fx.kind('flare', { x: bl.x, y: bl.y - 10, r: 26, ang: 90, life: 0.32, t0: T + 0.03 });
      Fx.ring({ x: hv.x, y: hv.y + (hv.lift || 0) - 20, t0: T + 0.03, r0: 4, r1: 40, ry: 1, life: 0.4, tones: FS_SPARK });
      Fx.sparks({ x: bl.x, y: bl.y - 8, dx: 0, dy: 1, n: 18, speed: 160, t0: T + 0.04, tones: FS_SPARK });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#e4dcff', a: 0.18 });
      V.shake = { t0: T + 0.02, amp: 2 };
      V.lights.push({ follow: hv, r: 90, col: [200, 160, 255], a: 0.45, t0: T, life: 0.5 });
      return;
    }
    if (d.pairRune != null) {
      // a key of hers: a rune off her book, and a knot of static set on that enemy, crackling until her chain reaches it
      const at = pairBookAt(V, a, T), nd = fsNodes(V, a)[d.pairRune];
      Fx.kind('rune', { x: at.x, y: at.y - 6, key: b.key && SPELL_KEYS.includes(b.key) ? b.key : b.input, g, t0: T, life: 0.5, tones: FS_STORM, seed: b.i });
      if (!nd) return;
      const to = nd.floor || nd.hit;
      if (hit) {
        Sfx.play('csLock', 0.01);
        Fx.kind('fsBolt', { x0: to.x + (d.pairRune - 1) * 20, y0: to.y - 90, x1: to.x, y1: to.y, t0: T, life: 0.14, w: g === 'clean' ? 2 : 1, strands: 1, seed: 31 + d.pairRune * 5 });
        Fx.kind('fsKnot', { x: to.x, y: to.y, t0: T + 0.04, life: Math.max(0.1, nd.b.L - T - 0.06), big: g === 'clean', i: d.pairRune });
        Fx.ring({ x: to.x, y: to.y, t0: T + 0.04, r0: 3, r1: 16, ry: 0.8, life: 0.24, tones: FS_SPARK });
        V.lights.push({ x: to.x, y: to.y, r: 26, col: [190, 160, 255], a: g === 'clean' ? 0.28 : 0.15, t0: T, life: 0.18 });
      } else Fx.sparks({ x: to.x, y: to.y, dx: 0, dy: 1, n: 4, speed: 50, t0: T, tones: ASH.slice(2) });
      return;
    }
    if (d.fsHit != null) {
      // a link of the chain strikes: violet sparks, a crack under it, a jolt
      const nd = fsNodes(V, a)[d.fsHit], c = V.contactAt(a), ok = fsOk(a.blows[d.from]);
      if (nd && nd.floor) Fx.kind('crack', { x: nd.floor.x, y: nd.floor.y, r: ok ? 14 : 8, n: 4, life: 0.8, t0: T - 0.03, cols: ['#140a30', '#2c1a5a', '#5a3ab0', '#9a7cf4', '#e4dcff', '#ffffff'] });
      Fx.sparks({ x: c.x, y: c.y, dx: -V.dirOf(a.actor) * 0.2, dy: -0.6, n: ok ? 12 : 3, speed: 170, t0: T, tones: ok ? FS_SPARK : ASH.slice(2) });
      Fx.ring({ x: c.x, y: c.y, t0: T, r0: 4, r1: ok ? 26 : 12, ry: 0.9, life: 0.3, tones: FS_SPARK });
      Fx.kind('crack', { x: a.target.x, y: a.target.y + 1, r: ok ? 12 : 6, n: 3, life: 0.7, t0: T, cols: ['#140a30', '#2c1a5a', '#5a3ab0', '#9a7cf4', '#e4dcff', '#ffffff'] });
      V.lights.push({ x: c.x, y: c.y, r: 40, col: [190, 160, 255], a: ok ? 0.3 : 0.08, t0: T, life: 0.16 });
      if (ok) { V.shake = { t0: T, amp: 1.5 }; HeroFx.flashes.push({ t0: T, life: 0.04, col: '#e4dcff', a: 0.1 }); }
      return;
    }
    if (d.fsCut != null && hit) {
      // his cuts carry the lightning: arcs thrown off where the blade went through, more on each
      const c = V.contactAt(a), dir = V.dirOf(a.actor), n = 2 + d.fsCut;
      for (let i = 0; i < n; i++) {
        const an = (hash2(d.fsCut, i, 5) - 0.5) * 2.6 + (dir > 0 ? 0 : Math.PI), r = 18 + hash2(i, d.fsCut, 6) * 22;
        Fx.kind('fsBolt', { x0: c.x, y0: c.y, x1: c.x + Math.cos(an) * r, y1: c.y + Math.sin(an) * r * 0.7, t0: T + i * 0.02, life: 0.16, w: g === 'clean' ? 2 : 1, strands: 1, seed: 140 + d.fsCut * 11 + i });
      }
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.4, n: 6 + 2 * d.fsCut, speed: 150, t0: T, tones: FS_SPARK });
      V.lights.push({ x: c.x, y: c.y, r: 34, col: [200, 170, 255], a: 0.22, t0: T, life: 0.12 });
    }
  },
};
if (typeof HeroFx !== 'undefined') {
  const hAct = HeroFx.act, hLand = HeroFx.land;
  HeroFx.act = function (V, a, t, due, dir, strike) { hAct.call(this, V, a, t, due, dir, strike); if (a.move.pair) PairFx.act(V, a, t, due); };
  HeroFx.land = function (V, e) { hLand.call(this, V, e); if (e.act.move.pair) PairFx.land(V, e); };
}

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // the storm she builds: dark clouds rolling in over the enemies, lit from inside by flickers that come quicker toward
  // his plunge; it clears after
  fsSky(q, e, u, dt, t) {
    const S = FS_STORM, grow = easeOut(clamp(dt / 0.9, 0, 1)), out = clamp((t - e.peak - 0.15) / 0.5, 0, 1), k = grow * (1 - out);
    if (k <= 0) return;
    const top = e.y - 22, n = Math.round(10 + 16 * k);
    mfxQuarter(q, 0.7 * k);
    for (let i = 0; i < n; i++) {
      const cx = e.x + (hash2(i, e.seed, 1) - 0.5) * (140 + 140 * k) + Math.sin(dt * 0.6 + i) * 6, cy = top + 4 + hash2(i, e.seed, 2) * (10 + 14 * k), r = 9 + hash2(i, e.seed, 3) * 13;
      for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y); mfxRow(q, cx - w, cx + w, cy + y * 0.55, y > r * 0.35 ? S[1] : S[0]); }
    }
    q.globalAlpha = 1;
    const rate = 3 + 9 * clamp(1 - (e.peak - t) / 3, 0, 1), f = Math.floor(dt * rate);
    if (out < 0.5 && hash2(f, 3, e.seed) < 0.55) {
      const fx = e.x + (hash2(f, 4, e.seed) - 0.5) * 200, fy = top + 10 + hash2(f, 5, e.seed) * 16;
      mfxQuarter(q, 0.5 * k);
      for (let y = -6; y <= 6; y++) { const w = Math.sqrt(36 - y * y) * 2.2; mfxRow(q, fx - w, fx + w, fy + y * 0.5, S[2]); }
      q.globalAlpha = 1;
      if (hash2(f, 6, e.seed) < 0.35) mfxBolt(q, fx, fy, fx + (hash2(f, 7, e.seed) - 0.5) * 30, fy + 10 + hash2(f, 8, e.seed) * 14, S, e.seed + f, 1);
    }
  },
  // a bolt between two points, jagged, white at the core; it flickers and is gone
  fsBolt(q, e, u, dt) {
    const f = Math.floor(dt * 30);
    if (u > 0.5 && f % 2) return;
    mfxBolt(q, e.x0, e.y0, e.x1, e.y1, FS_STORM, e.seed + (f >> 1), e.w || 1);
    for (let s = 1; s < (e.strands || 1); s++) if (u < 0.6) mfxBolt(q, e.x0 + (hash2(s, 1, e.seed) - 0.5) * 6, e.y0, e.x1 + (hash2(f, s, e.seed) - 0.5) * 6, e.y1, FS_STORM, e.seed + 50 * s + (f >> 1), 1);
  },
  // a link of her chain (her Chain Spark's lightning, heavier): it shoots out along its path in 0.05 s, then holds,
  // crackling to a new shape every other frame, thinning and flickering out; a floor bounce goes down and back up
  fsChain(q, e, u, dt) {
    if (!self.CSX) { mfxBolt(q, e.x0, e.y0, e.x1, e.y1, FS_STORM, e.seed, 2); return; }
    const f = Math.floor(dt * 30), grow = clamp(dt / 0.05, 0, 1), w = u < 0.35 ? e.w : u < 0.7 ? Math.min(2, e.w) : 1;
    if (u > 0.6 && f % 2) return;
    const s = e.seed + (f >> 1), br = u < 0.5 ? e.br : 1;
    if (e.floor) {
      const g1 = clamp(grow * 2, 0, 1), g2 = clamp(grow * 2 - 1, 0, 1);
      CSX.csBolt(q, e.x0, e.y0, e.floor.x, e.floor.y, s, w, FS_STORM, br, g1);
      if (g2 > 0) CSX.csBolt(q, e.floor.x, e.floor.y, e.x1, e.y1, s + 5, w, FS_STORM, br, g2);
    } else CSX.csBolt(q, e.x0, e.y0, e.x1, e.y1, s, w, FS_STORM, br, grow);
    if (u < 0.3) { const c = e.floor || { x: e.x1, y: e.y1 }; q.fillStyle = FS_STORM[4]; q.fillRect(Math.round(c.x) - 1, Math.round(c.y) - 1, 3, 3); }
  },
  // a knot of static where her chain will strike, set by her key: a bright heart with arcs jumping round it
  fsKnot(q, e, u, dt, t) {
    if (self.CSX) CSX.csKnot(q, e.x, e.y, t, e.i + 3, FS_STORM);
    if (e.big && Math.floor(dt * 15) % 3 === 0) { q.fillStyle = FS_STORM[3]; q.fillRect(Math.round(e.x) - 4, Math.round(e.y), 9, 1); q.fillRect(Math.round(e.x), Math.round(e.y) - 4, 1, 9); }
  },
  // motes circling her book as she opens it for her moment: violet points on a tilted ring, tightening and quickening
  fsOrbit(q, e, u, dt) {
    const a = e.a; if (!a || !a.partner || !View.of(a.partner).p) return;
    const at = pairBookAt(View, a, e.t0 + dt), n = 8, r = 14 - 6 * u, sp = 4 + 6 * u;
    for (let i = 0; i < n; i++) {
      const an = dt * sp + i / n * TAU, x = at.x + Math.cos(an) * r, y = at.y - 3 + Math.sin(an) * r * 0.4;
      q.fillStyle = Math.sin(an) > 0 ? FS_STORM[4] : FS_STORM[2]; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (i % 2 === 0) { q.fillStyle = FS_STORM[2]; q.fillRect(Math.round(at.x + Math.cos(an - 0.3) * r), Math.round(at.y - 3 + Math.sin(an - 0.3) * r * 0.4), 1, 1); }
    }
  },
  // the storm turning over him as he hangs: arms of cloud wheeling in toward a bright eye, faster toward the plunge
  fsSwirl(q, e, u, dt) {
    const S = FS_STORM, k = Math.min(1, dt / 0.3) * (u > 0.9 ? (1 - u) / 0.1 : 1);
    for (let arm = 0; arm < 4; arm++) for (let i = 0; i < 60; i++) {
      const s = i / 60, an = arm * TAU / 4 + s * 3.2 - dt * (2 + 4 * u), r = (1 - s) * 70 * k + 4;
      const x = e.x + Math.cos(an) * r, y = e.y + Math.sin(an) * r * 0.28;
      q.fillStyle = s > 0.8 ? S[4] : s > 0.5 ? S[3] : S[2]; q.fillRect(Math.round(x), Math.round(y), s > 0.6 ? 2 : 1, 1);
    }
    if (Math.floor(dt * 15) % 2) { q.fillStyle = S[4]; q.fillRect(Math.round(e.x) - 2, Math.round(e.y) - 1, 5, 3); }
  },
  // arcs crawling along his blade while it holds her storm
  fsCrawl(q, e, u, dt) {
    const v = e.v; if (!v || !v.p) return;
    const b = View.bladeAt(v), f = Math.floor(dt * 15);
    for (let j = 0; j < 2; j++) {
      if (hash2(f, 1 + j, e.seed) < 0.3) continue;
      const ox = (hash2(f, 2 + j, e.seed) - 0.5) * 8, oy = -4 - hash2(f, 3 + j, e.seed) * 16;
      mfxBolt(q, b.x + ox, b.y + oy, b.x + ox + (hash2(f, 4 + j, e.seed) - 0.5) * 16, b.y + oy - 6 - hash2(f, 5 + j, e.seed) * 10, FS_STORM, e.seed + f + j * 9, 1);
    }
  },
  // static round him: little arcs jumping off his body and up from the floor at his feet, from k0 to k1 as it goes
  fsAura(q, e, u, dt) {
    const v = e.v; if (!v || !v.p) return;
    const k = lerp(e.k0, e.k1, u), f = Math.floor(dt * 15), n = Math.round(1 + 4 * k), x = v.x, y = v.y + (v.lift || 0);
    for (let i = 0; i < n; i++) {
      if (hash2(f, i, e.seed) > 0.35 + 0.5 * k) continue;
      const a0 = hash2(f, i + 7, e.seed) * TAU, r0 = 6 + hash2(i, f, e.seed) * 6, x0 = x + Math.cos(a0) * r0, y0 = y - 16 + Math.sin(a0) * 14;
      const len = 6 + 10 * k * hash2(i, f + 3, e.seed), a1 = a0 + (hash2(i, f, 4) - 0.5);
      mfxBolt(q, x0, y0, x0 + Math.cos(a1) * len, y0 + Math.sin(a1) * len, FS_STORM, e.seed + f * 13 + i, 1);
    }
    if (k > 0.5 && hash2(f, 99, e.seed) < 0.4) { const fx = x + (hash2(f, 98, e.seed) - 0.5) * 20; mfxBolt(q, fx, y + 1, fx + (hash2(f, 97, e.seed) - 0.5) * 6, y - 8 - 8 * k, FS_STORM, e.seed + f, 1); }
  },
});
