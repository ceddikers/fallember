'use strict';
// PAIR MOVES (v0.67.0): docs/plan/24-area-2.md step 3, plan 13 section 3d. A pair's third bond talk (js/bonds.js) ends
// with them working out a move together.
//
//  - It sits in the hero's Skills once learned. Both of the pair must be in the front three, standing, and free to
//    act (not asleep, stunned, frozen, silenced or confused).
//  - It takes both their turns: the hero pays its Focus, and the partner's next turn comes a full turn later.
//  - It plays as a cutscene, like an ultimate: the bars, the name ("PAIR MOVE"), and both their cut-ins.
//  - The partner acts it out where they stand, on a pose track of their own (m.pair.keys, drawn by View.poseOf), and a
//    blow marked partner hits with the partner's stats (engine.js fightResolve).
//
// FIRESTORM, the hero and the mage: "his fire through her storm". Her three keys build a storm over the field. Her
// bolt comes down onto his raised blade and it catches: fire with lightning running through it. Three cuts, a press
// each, and the leap and slam, the same as his Last Ember. Then she brings the whole storm down on the spot where he
// cut, and his fire goes up inside it.

const PAIR_MOVES = { 'hero+mage': 'firestorm' };
// (who the move's partner is, from its owner's side: owner kind -> [move ids])
const pairLearned = () => (typeof Bank !== 'undefined' && Bank.story.bonds && Bank.story.bonds.moves) || [];
const pairMovesOf = kind => Object.keys(PAIR_MOVES).filter(k => k.split('+')[0] === kind && pairLearned().includes(k)).map(k => PAIR_MOVES[k]);

MOVES.firestorm = {
  name: 'Firestorm', who: 'hero', reach: 56, cost: 4, delay: 1.6, kind: 'ult', noCut: true, keyed: true, charged: true, el: 'fire',
  hint: 'With the mage. Her three keys build a storm and charge his blade. Then press each cut key as its square closes.',
  note: 'Takes the mage\'s turn too. Both must be in the front three.',
  dashAt: 2.68,
  // her keys come up by him together; a second after, his four cut keys
  qte: { groups: [[0, 1, 2], [3, 4, 5, 6]] },
  lead: [[0.14, 'ulCall', 0.12]],
  blows: [
    // her keys: each builds the storm and charges his blade (fightUltCharge: the cuts land harder for each in time)
    { at: 0.95, input: 'q', beat: true, wt: 0, wind: -0.1, sfx: 'rune', ult: 'charge', pairRune: 0,
      keys: [[-0.05, 'ulCall', 0.04], [0, 'ulCall', 0.02, 'in']] },
    { at: 1.2, input: 'a', beat: true, wt: 0, wind: -0.1, sfx: 'rune', ult: 'charge', pairRune: 1,
      keys: [[0, 'ulCall', 0.02, 'in']] },
    { at: 1.45, input: 'w', beat: true, wt: 0, wind: -0.1, sfx: 'rune', ult: 'charge', pairRune: 2,
      keys: [[0, 'ulCall', 0.02, 'in'], [0.3, 'ulCall2', 0.2]] },
    // his cuts, through the storm
    { at: 3.1, input: 'press', wt: 5, str: 1.1, mag: 0.5, wind: -0.16, sfx: 'windA', ult: 'cut',
      keys: [[-0.48, 'ready', 0.1], [-0.26, 'dash', 0.16, 'out'], [-0.16, 'flG', 0.07], [0, 'fl1', 0.045, 'in'], [0.09, 'fl1h', 0.05, 'out']],
      slash: { a0: 150, a1: -40, r: 42, w: 8 } },
    { at: 3.4, input: 'press', wt: 5, str: 1.1, mag: 0.5, wind: -0.1, sfx: 'windB', ult: 'cut',
      keys: [[0, 'fl2', 0.045, 'in'], [0.09, 'fl2h', 0.05, 'out']],
      slash: { a0: -150, a1: 70, r: 42, w: 8 } },
    { at: 3.7, input: 'press', wt: 5, str: 1.1, mag: 0.5, wind: -0.1, sfx: 'windA', ult: 'cut',
      keys: [[0, 'fl3', 0.045, 'in'], [0.09, 'fl3h', 0.05, 'out']],
      slash: { a0: 120, a1: -70, r: 44, w: 9 } },
    { at: 4.4, input: 'press', wt: 16, str: 3.0, mag: 1.2, wind: -1.05, sfx: 'charge', ult: 'fall', burst: true,
      keys: [[-0.4, 'ulLow', 0.06], [-0.26, 'ulHang', 0.12], [-0.05, 'ulCoil', 0.2], [0, 'ulSlam', 0.05, 'in'], [0.18, 'ulSlamF', 0.1, 'out']] },
    // her storm comes down where he cut (her MAG: partner)
    { at: 5.0, input: 'auto', partner: true, wt: 14, mag: 4.4, el: 'storm', pairDrop: true, push: { clean: 0.3, good: 0.15 }, keys: [] },
  ],
  tail: [[0.55, 'settle', 0.18], [0.86, 'home', 0.24]], end: 0.9,
  // the mage, where she stands: the book up for her keys, the bolt thrown down onto his blade, then the storm brought down
  pair: { who: 'mage', keys: [
    [0.2, 'gather', 0.14], [0.55, 'hold', 0.3],
    [0.85, 'trA', 0.09], [0.95, 'trAh', 0.04, 'in'], [1.2, 'trBh', 0.04, 'in'], [1.45, 'trAh', 0.04, 'in'],
    [1.62, 'stormUp', 0.1], [1.76, 'stormDown', 0.045, 'in'], [1.95, 'stormDownF', 0.1, 'out'], [2.4, 'hold', 0.25],
    [4.66, 'stormUp', 0.12], [4.96, 'stormDown', 0.045, 'in'], [5.14, 'stormDownF', 0.1, 'out'],
    [5.6, 'settle', 0.16], [5.95, 'idle', 0.26],
  ] },
};
// when her bolt reaches his blade: as his charge peaks (HeroFx.fullAt), so his fire bursts up as it lands
const FS_BOLT = 1.76;
const FS_CLOUD = 118;          // how far above the enemy's feet her storm hangs (art pixels)

// ---------------------------------------------------------------- who, and whether they can
const PAIR_BUSY = ['sleep', 'stun', 'frozen', 'silence', 'confused'];
function pairPartner(F, u, m) {
  return F.units.find(q => q.side === 'hero' && q !== u && q.kind === m.pair.who && !q.down && !q.off) || null;
}
// why the pair move can't be used now (null: it can)
function pairWhyNot(F, u, m) {
  const p = pairPartner(F, u, m), name = KITS[m.pair.who].name;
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
// Worth: what both of them deal (his cuts on his stats, her storm on hers), less the Focus, less the turn she gives up
// (her own basic attack on the same enemy).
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
        const hers = autoDamage(F, p, { blows: m.blows.filter(b => b.partner), el: 'storm' }, t);
        const basic = autoDamage(F, u, MOVES[kitBasic(u)], t), herBasic = autoDamage(F, p, MOVES[kitBasic(p)], t);
        const dealt = Math.min(t.hp, mine + hers);
        out.push({ cmd: 'skill', move: id, target: t.id, v: dealt - herBasic - AUTO_FOCUS * F.costOf(m, u) * basic });
      }
    }
    out.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0));
    return out;
  };
}

// ---------------------------------------------------------------- what it looks like
const FS_STORM = ['#140a30', '#4a2c9a', '#9a7cf4', '#e4dcff', '#ffffff'];
// her book, where she stands, at time t (on her own track)
function pairBookAt(V, a, t) {
  const p = a.partner, v = V.of(p), A = v.art;
  if (!a.pairK) a.pairK = a.move.pair.keys.map(k => ({ t: a.t0 + k[0], pose: k[1], in: k[2], ease: k[3] }));
  const c = A.crystal ? A.crystal(poseAt(a.pairK, A.poses, A.rest, t)) : { x: 8, y: -30 };
  return { x: p.x + c.x, y: p.y + c.y };
}
const PairFx = {
  act(V, a, t, due) {
    const m = a.move, p = a.partner;
    if (!m.pair || !p) return;
    const pv = V.of(p), hv = V.of(a.actor), drop = a.blows.find(b => b.def.pairDrop), tgt = a.target;
    // her book lights as she starts, and the storm rolls in over the field with her first key
    if (due('pf-shine', a.t0 + 0.2)) V.lights.push({ follow: pv, crystal: true, r: 30, col: [180, 150, 255], a: 0.26, t0: a.t0 + 0.2, life: (drop ? drop.L : a.t0 + 5) - a.t0 });
    if (due('pf-sky', a.t0 + 0.8)) Fx.kind('fsSky', { x: tgt.x, y: tgt.y - FS_CLOUD, t0: a.t0 + 0.8, life: (drop ? drop.L - a.t0 : 5) - 0.8 + 0.7, peak: drop ? drop.L : a.t0 + 5, seed: 41 });
    // her bolt, down from the storm through her book onto his raised blade; it catches
    if (due('pf-bolt', a.t0 + FS_BOLT - 0.06)) {
      const T = a.t0 + FS_BOLT - 0.06, b = V.bladeAt(hv), bk = pairBookAt(V, a, T), H = HeroFx.heat(a);
      Sfx.play('zap', T - t); Sfx.play('ignite', T - t + 0.06);
      Fx.kind('fsBolt', { x0: bk.x, y0: bk.y - 4, x1: b.x, y1: b.y - 10, t0: T, life: 0.45, w: 2, strands: 3, seed: 7 });
      Fx.kind('fsBolt', { x0: tgt.x - 40, y0: tgt.y - FS_CLOUD, x1: b.x, y1: b.y - 12, t0: T + 0.03, life: 0.32, w: 2, strands: 2, seed: 19 });
      Fx.kind('flare', { x: b.x, y: b.y - 12, r: 16, ang: 90, life: 0.22, t0: T + 0.02 });
      Fx.ring({ x: b.x, y: b.y - 12, t0: T + 0.02, r0: 3, r1: 26, ry: 1, life: 0.3, tones: [FS_STORM[4], FS_STORM[3], FS_STORM[2]] });
      V.lights.push({ x: bk.x, y: bk.y, r: 30, col: [190, 160, 255], a: 0.35, t0: T, life: 0.25 });
      Fx.sparks({ x: b.x, y: b.y - 10, dx: 0, dy: -1, n: 10 + Math.round(8 * H), speed: 120, t0: T + 0.06, tones: [FS_STORM[4], FS_STORM[3], FS_STORM[2]] });
      V.lights.push({ follow: hv, r: 50 + 30 * H, col: [190, 160, 255], a: 0.3, t0: T, life: 0.3 });
      V.lights.push({ follow: hv, r: 36, col: [210, 170, 255], a: 0.12 + 0.12 * H, t0: T + 0.2, life: (drop ? drop.L : T + 3) - T - 0.2 });
    }
    // the blade stays charged: little arcs crawl along it until the slam
    const fall = a.blows.find(b => b.def.ult === 'fall');
    if (due('pf-crawl', a.t0 + FS_BOLT + 0.1)) Fx.kind('fsCrawl', { v: hv, t0: a.t0 + FS_BOLT + 0.1, life: (fall ? fall.L : a.t0 + 4.4) - a.t0 - FS_BOLT - 0.05, seed: 23 });
    // the storm comes down: a pillar of lightning, and his fire goes up inside it
    if (drop && due('pf-drop', drop.L - 0.04)) {
      const T = drop.L - 0.04, k = 0.4 + 0.6 * HeroFx.heat(a), fy = tgt.y;
      Sfx.play('storm', T - t);
      Fx.kind('stormPillar', { x: tgt.x, fy, t0: T, life: 0.8, k, seed: 13 });
      if (FX_KINDS.cbPyre) { Fx.kind('cbPyre', { x: tgt.x, y: fy, t0: T + 0.05, life: 0.9, dir: V.dirOf(a.actor), seed: 5 }); Fx.kind('cbPyre', { x: tgt.x + 14, y: fy + 2, t0: T + 0.16, life: 0.7, dir: -V.dirOf(a.actor), seed: 9 }); }
      Fx.ring({ x: tgt.x, y: fy, t0: T + 0.02, r0: 8, r1: 70 + 30 * k, life: 0.5, tones: [FS_STORM[4], FS_STORM[2], FS_STORM[1]] });
      Fx.ring({ x: tgt.x, y: fy, t0: T + 0.1, r0: 6, r1: 50 + 20 * k, life: 0.45, tones: [EMB[5], EMB[3], EMB[1]] });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#ffffff', a: 0.35 * k }, { t0: T + 0.05, life: 0.3, col: '#8a5cf0', a: 0.18 * k });
      V.shake = { t0: T, amp: 2 + 3 * k };
      V.lights.push({ x: tgt.x, y: fy - 40, r: 70 + 40 * k, col: [200, 160, 255], a: 0.4 * k, t0: T, life: 0.5 });
      V.lights.push({ x: tgt.x, y: fy - 20, r: 50, col: [255, 140, 70], a: 0.3 * k, t0: T + 0.1, life: 0.6 });
    }
  },
  // a key of hers: a rune thrown up off her book, and the storm answers with a flicker
  land(V, e) {
    const a = e.act, d = e.blow.def;
    if (!a.move.pair || !a.partner || d.pairRune == null) return;
    const g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, at = pairBookAt(V, a, T), b = e.blow;
    Fx.kind('rune', { x: at.x, y: at.y - 6, key: b.key && SPELL_KEYS.includes(b.key) ? b.key : b.input, g, t0: T, life: 0.5, tones: FS_STORM, seed: b.i });
    if (hit) {
      V.lights.push({ x: at.x, y: at.y - 4, r: g === 'clean' ? 30 : 20, col: [180, 150, 255], a: g === 'clean' ? 0.3 : 0.16, t0: T, life: 0.14 });
      Fx.kind('fsBolt', { x0: a.target.x + (d.pairRune - 1) * 34, y0: a.target.y - FS_CLOUD + 6, x1: a.target.x + (d.pairRune - 1) * 40 + 8, y1: a.target.y + 1, t0: T + 0.04, life: 0.2, w: g === 'clean' ? 2 : 1, strands: 1, seed: 31 + d.pairRune * 5 });
      Sfx.play('zap', 0.04);
    }
  },
};
if (typeof HeroFx !== 'undefined') {
  const hAct = HeroFx.act, hLand = HeroFx.land;
  HeroFx.act = function (V, a, t, due, dir, strike) { hAct.call(this, V, a, t, due, dir, strike); if (a.move.pair) PairFx.act(V, a, t, due); };
  HeroFx.land = function (V, e) { hLand.call(this, V, e); if (e.act.move.pair) PairFx.land(V, e); };
}

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // the storm she builds: dark clouds rolling in over the top of the field, thickest over the enemy, lit from inside by
  // flickers that come quicker as it nears the drop; it clears after
  fsSky(q, e, u, dt, t) {
    const S = FS_STORM, grow = easeOut(clamp(dt / 0.9, 0, 1)), out = clamp((t - e.peak - 0.15) / 0.5, 0, 1), k = grow * (1 - out);
    if (k <= 0) return;
    const top = e.y - 22, n = Math.round(10 + 16 * k);
    mfxQuarter(q, 0.7 * k);
    for (let i = 0; i < n; i++) {
      const cx = e.x + (hash2(i, e.seed, 1) - 0.5) * (120 + 120 * k) + Math.sin(dt * 0.6 + i) * 6, cy = top + 4 + hash2(i, e.seed, 2) * (10 + 14 * k), r = 9 + hash2(i, e.seed, 3) * 13;
      for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y); mfxRow(q, cx - w, cx + w, cy + y * 0.55, y > r * 0.35 ? S[1] : S[0]); }
    }
    q.globalAlpha = 1;
    // flickers inside the clouds: quicker toward the drop
    const rate = 3 + 9 * clamp(1 - (e.peak - t) / 3, 0, 1), f = Math.floor(dt * rate);
    if (out < 0.5 && hash2(f, 3, e.seed) < 0.55) {
      const fx = e.x + (hash2(f, 4, e.seed) - 0.5) * 180, fy = top + 10 + hash2(f, 5, e.seed) * 16;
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
  // arcs crawling along his blade while it holds her storm
  fsCrawl(q, e, u, dt) {
    const v = e.v; if (!v || !v.p) return;
    const b = View.bladeAt(v), f = Math.floor(dt * 15);
    if (hash2(f, 1, e.seed) < 0.3) return;
    const ox = (hash2(f, 2, e.seed) - 0.5) * 8, oy = -4 - hash2(f, 3, e.seed) * 16;
    mfxBolt(q, b.x + ox, b.y + oy, b.x + ox + (hash2(f, 4, e.seed) - 0.5) * 14, b.y + oy - 6 - hash2(f, 5, e.seed) * 8, FS_STORM, e.seed + f, 1);
  },
});
