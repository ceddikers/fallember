'use strict';
// PAIR MOVES (v0.67.0): docs/plan/done/24-area-2.md step 3, plan 13 section 3d. A pair's third bond talk (js/bonds.js) ends
// with them working out a move together.
//
//  - It sits in the hero's Skills once learned. Both of the pair must be in the front three, standing, and free to
//    act (not asleep, stunned, frozen, silenced or confused).
//  - It takes both their turns: the partner's next turn comes a full turn later. (v0.68.0) Once a fight, no Focus.
//    (v0.78.0) It needs both their ultimate gauges full, and empties both.
//  - It plays as a scene of its own (js/pairscene.js): the pop, the pair's own area, a pose, a moment each, both together.
//  - The partner acts it out where they stand, on a pose track of their own (m.pair.keys, drawn by View.poseOf), and a
//    blow marked partner hits with the partner's stats (engine.js fightResolve).
//
// FIRESTORM, the hero and the mage. v0.67.1 (the user): "an enhanced looking static move while hero is charging and
// then after the last enemy it jumps to the sword and hero completes his charge and then goes ham". v0.68.0 (the user):
// a scene of its own, like Persona 5 Royal's Showtimes: the pop, the Stormfield, a pose, her moment, his moment, then
// both of them all out (js/pairscene.js, docs/plan/done/26-pair-scenes.md). Once a fight, no Focus.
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

// the scene's moments (seconds from the start). v0.69.0, from the user's notebook page: "starts w/ hero lifting up his
// sword to charge it with fire and the mage charges up electricity to hit the enemies. The static bounces 3 times (if
// less than 3 enemies it bounces back and forth or hits same enemy 3 times). After the final bounce, it jumps into the
// hero's sword and electrically charges it along w/ the fire that had been growing. Hero finishes charging w/ a flash
// and swings the sword to his side. Then he does an afterimage dash to the enemies and dashes through each one with a
// fire/electric slash, and then ending it with a giant sky strike where the mage rejoins and causes a giant strike of
// lightning along with the fire/electric explosion caused by the hero. Resolves w/ them going back to their spots and
// the world going back & 3rd party member reappearing." And: "i want the lightning going to the sword to be a bit more
// dramatic".
const FS = {
  pose: 4.0, lift: 5.2, her: 6.6, keys: [7.2, 7.55, 7.9], fling: 8.45, hits: [8.7, 9.35, 10.0],
  rise: 10.12, strike: 11.25, flash: 12.5, side: 12.85, passes: [13.75, 14.45, 15.15, 15.95],
  jump: 17.1, hang: 17.55, final: 18.0, slam: 18.62, finish: 20.1,
};
const FS_JUMP = FS.strike, FS_FULL = FS.strike;
const FS_CLOUD = 150;          // how far above the enemies' feet her storm hangs (art pixels)
const FS_HIGH = 185;           // (v0.70.6) how high he hangs for the sky strike: up through her clouds and above them
// (v0.70.6) the top of the cloud deck he goes up through: billows, art y at x
const fsDeckTop = x => 136 - 10 * Math.abs(Math.sin(x * 0.034 + 0.3)) - 5 * Math.abs(Math.sin(x * 0.081 + 1.7));
const fsPass = (k, extra) => Object.assign({ at: FS.passes[k], input: 'press', hop: Math.min(k, 2), wt: 6, str: 1.0, mag: 0.45, wind: -0.14, sfx: 'brBlink', fsCut: k,
  keys: [[-0.3, 'brCoil', 0.1], [-0.08, 'brDart', 0.07, 'in'], [0, 'brPassA', 0.04, 'lin'], [0.14, 'brSkidA', 0.12, 'out'], [0.42, 'brCoil', 0.2]] }, extra || {});

MOVES.firestorm = {
  name: 'Firestorm', who: 'hero', reach: 56, cost: 0, delay: 1.6, kind: 'ult', noCut: true, keyed: 'spell', charged: true, el: 'fire', hops: true,
  hint: "Call down Sophie's storm and cut through every enemy for massive damage. Enter the keys in order.",
  note: 'Enter at least half the keys to delay the target. Once per fight. Uses both turns and both full ultimate rings. Both must be in the front three.',
  dashAt: FS.passes[0] - 0.08,
  // her three keys; his catch; his four dashes; her last key; his strike from the sky
  qte: { groups: [[0, 1, 2], [3], [4, 5, 6, 7], [8], [9]] },          // (indices among the presses: autos don't count)
  // him: the sword up as it pops; set down behind the slabs; on guard for the lines and the pose; then the sword up,
  // and he holds it up, the fire growing on it, until her lightning comes down into it
  lead: [[0.14, 'ulCall', 0.12], [1.5, 'idle', 0.01], [2.0, 'ready', 0.3], [FS.pose - 0.1, 'ulCall', 0.16, 'out'], [FS.pose + 0.9, 'ready', 0.3], [FS.lift, 'ulCall', 0.4, 'out']],          // (v0.70.8) his sword up with her book at the pose
  blows: [
    // her keys: each sets a knot of static on the enemy it will strike, and charges her (and his blade)
    { at: FS.keys[0], input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', ult: 'charge', pairRune: 0, keys: [] },
    { at: FS.keys[1], input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', ult: 'charge', pairRune: 1, keys: [] },
    { at: FS.keys[2], input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', ult: 'charge', pairRune: 2, keys: [] },
    // the three bounces (her MAG: partner); hop k: the k-th enemy along (one or two enemies: back and forth)
    { at: FS.hits[0], input: 'auto', partner: true, from: 0, hop: 0, fsHit: 0, wt: 4, mag: 1.5, el: 'storm', keys: [] },
    { at: FS.hits[1], input: 'auto', partner: true, from: 1, hop: 1, fsHit: 1, wt: 4, mag: 1.5, el: 'storm', keys: [] },
    { at: FS.hits[2], input: 'auto', partner: true, from: 2, hop: 2, fsHit: 2, wt: 4, mag: 1.5, el: 'storm', keys: [] },
    // off the last one the lightning goes up into the storm and comes down into his raised sword: he presses as it
    // lands. Then the flash, and the sword swung down to his side
    { at: FS.strike, input: 'press', beat: true, wt: 0, wind: -0.2, sfx: 'flare', ult: 'charge', fsCatch: true,
      keys: [[-1.0, 'ulCall2', 0.35, 'out'], [0, 'ulCall2', 0.03, 'in'], [FS.flash - FS.strike - 0.12, 'ulCall2', 0.1],
        [FS.side - FS.strike - 0.2, 'brFlickG', 0.16], [FS.side - FS.strike, 'brFlick', 0.05, 'in'], [FS.side - FS.strike + 0.16, 'brFlickF', 0.12, 'out'], [FS.side - FS.strike + 0.45, 'brStand', 0.2]] },
    // the afterimage dash: through each enemy in turn, then back through all of them at once
    fsPass(0), fsPass(1), fsPass(2),
    fsPass(3, { hop: 0, all: true, wt: 8, str: 1.2, mag: 0.6,
      keys: [[-0.3, 'brCoil', 0.1], [-0.08, 'brDart', 0.07, 'in'], [0, 'brPassA', 0.04, 'lin'], [0.14, 'brSkidA', 0.14, 'out'], [0.5, 'brCoil', 0.25],
        [FS.jump - FS.passes[3] - 0.18, 'ulLow', 0.14], [FS.jump - FS.passes[3], 'ulUp', 0.12, 'out'], [FS.hang - FS.passes[3], 'ulHang', 0.3]] }),
    // together: her last key brings the whole storm round him where he hangs
    { at: FS.final, input: 'press', beat: true, wt: 0, wind: -0.1, sfx: 'rune', pairRune: 3, pairFinal: true, keys: [] },
    // his strike from the sky, and her giant lightning with it, on every enemy
    { at: FS.slam, input: 'press', hop: 0, all: true, wt: 18, str: 3.0, mag: 1.4, wind: -0.9, sfx: 'charge', ult: 'fall', burst: true, fsSlam: true, push: { clean: 0.3, good: 0.15 },
      keys: [[-0.3, 'ulCoil', 0.16], [0, 'ulSlam', 0.05, 'in'], [0.2, 'ulSlamF', 0.12, 'out']] },
    { at: FS.slam + 0.04, input: 'auto', partner: true, from: 11, hop: 0, all: true, wt: 14, mag: 3.2, el: 'storm', pairDrop: true, keys: [] },
  ],
  tail: [[0.75, 'settle', 0.2], [1.05, 'hop', 0.12], [1.35, 'home', 0.25]], end: 0.9,
  pair: { who: 'mage', area: 'stormfield', portAt: 1.05, bannerOut: 1.0, finish: FS.finish,
    // where they stand on the Stormfield: him in front, her just behind and to his left
    place: { actor: [274, 292], partner: [184, 280] },
    // [t, who, line, how long]: a callback to their third bond talk (js/bonds.js)
    lines: [[2.5, 'mage', 'Again?', 0.9], [3.3, 'hero', 'Again.', 0.6]],
    // the name burns in on the pose: FIRE in his fire, STORM in hers
    title: [FS.pose + 0.05, [['FIRE', 'hero'], ['STORM', 'mage']], 1.0],
    // the camera: [t, shot, zoom, ease in (0: a cut), push (zoom added each second)]
    shots: [
      [1.6, 'wide', 1.1, 0, 0.03],
      [2.4, 'pair', 2.0, 0.5, 0.04],
      [FS.pose - 0.05, 'pair', 2.4, 0.15, 0.03],
      [FS.lift - 0.05, 'actor', 2.7, 0.3, 0.05],          // he lifts the sword: the fire grows on it
      [FS.her, 'partner', 2.6, 0, 0.05],                   // her: the book open, the lightning gathering
      [FS.fling - 0.15, 'partnerWide', 1.4, 0.25],
      [FS.hits[0] - 0.08, 'e0', 2.0, 0.12], [FS.hits[1] - 0.07, 'e1', 2.0, 0.15], [FS.hits[2] - 0.07, 'e2', 2.0, 0.15],          // the camera after the bolt
      [FS.rise, 'sky', 1.15, 0.35, 0.03],                  // up into the storm
      [FS.strike - 0.2, 'actorUp', 2.5, 0, 0.06],          // cut to him looking up as it comes down
      [FS.strike + 0.35, 'actor', 1.8, 0.4, 0.02],
      [FS.flash - 0.1, 'actor', 2.6, 0.1, 0.05],
      [FS.passes[0] - 0.35, 'foes', 1.5, 0.2, 0.02],
      [FS.passes[3] - 0.15, 'wide', 1.3, 0.2],
      [FS.jump - 0.2, 'actorUp', 2.1, 0.3, 0.03, { dy: -12 }],          // (v0.70.6) up with him, through the clouds
      [FS.final - 0.1, 'partner', 2.4, 0, 0.04],           // her last key, close
      [FS.final + 0.3, 'actorUp', 2.4, 0, 0.06, { dy: -24 }],           // him over them, coiling, above the clouds
      [FS.slam - 0.1, 'foes', 1.25, 0, 0.02],
      [FS.slam + 0.8, 'wide', 1.15, 0.5],
    ],
    frames: [
      [FS.hits[0], 'speed', 0.25, { at: 'foes', col: '#e4dcff', a: 0.35 }],
      [FS.strike, 'impact', 0.035, { at: 'actor' }], [FS.strike + 0.035, 'speed', 0.6, { at: 'actor', col: '#e4dcff' }],
      [FS.flash, 'speed', 0.35, { at: 'actor', col: '#fff0d0' }],
      [FS.passes[0] - 0.05, 'speed', 0.25, { col: '#ffd890', a: 0.4 }], [FS.passes[3] - 0.05, 'speed', 0.35, { col: '#ffd890', a: 0.5 }],
      [FS.jump, 'speed', 0.4, { at: 'actor', col: '#fff0d0', a: 0.4 }],
      [FS.slam, 'impact', 0.04, { at: 'foes' }], [FS.slam + 0.04, 'speed', 0.6, { at: 'foes', col: '#fff0d0' }],
    ],
    // (v0.69.1) slow motion on the beats to be seen: the bolt into his sword, the top of his jump, the strike
    slow: [[FS.strike - 0.02, 0.5, 0.18], [FS.hang - 0.15, 0.6, 0.45], [FS.slam - 0.03, 0.45, 0.14]],
    // (v0.70.6) a camera trick (js/lens.js): the dashes happen in the dark, and only lightning shows where he is now,
    // until one long flash after the last shows every cut at once. (v0.70.7: the turning camera taken out)
    lens(q) {
      const L = {};
      const P = FS.passes, s0 = P[0] - 0.3, LF = P[3] + 0.32, s1 = LF + 0.6;
      if (q >= s0 && q < s1) {
        const env = Math.min(1, (q - s0) / 0.12);
        let fl = 0;
        for (const p of P) {
          const d = q - (p - 0.05); if (d >= 0 && d < 0.17) fl = Math.max(fl, d < 0.035 ? 1 : 1 - (d - 0.035) / 0.135);
          const d2 = q - (p + 0.21); if (d2 >= 0 && d2 < 0.05 && p !== P[3]) fl = Math.max(fl, 0.5);          // a second flicker
        }
        const dl = q - LF; if (dl >= 0) fl = Math.max(fl, dl < 0.06 ? 1.25 : Math.max(0, 1 - (dl - 0.06) / 0.5) * 0.95 + 0.05);
        // Keep the fork and the exit of each dash visible between strikes.
        const calm = Settings.motion === 'reduced';
        L.strobe = calm ? 0 : .62 * env * Math.max(0, 1 - Math.min(1, fl) - (dl >= 0 ? smooth(dl / 0.5) : 0));
        L.flash = calm ? 0 : env * Math.min(1.25, fl) * 0.52;
      }
      return L;
    },
    // (v0.69.1) cut-ins: him as the bolt fills his sword; her as she brings the storm down
    cutins: [[FS.strike + 0.12, 'hero', 0.75, { y: 40, side: 1 }], [FS.final - 0.05, 'mage', 0.7, { y: 236, side: -1 }]],
    // their paths: he stands charging until the dashes; through each enemy, back through all; up into the storm, down
    // on them all, and a hop back to his place. She steps up for the finish
    path(A) {
      const H = A.home.actor, M = A.home.partner, P = FS.passes, out = [[0, H[0], H[1], 'cut', 0, false]];
      let x = H[0], y = H[1];
      for (let k = 0; k < 3; k++) {
        const [fx, fy] = A.foe(k), right = fx > x, ex = fx + (right ? 52 : -52), sx = fx + (right ? -60 : 60);
        if (k === 0) out.push([P[0] - 0.3, x, y, 'cut', 0, false]);
        else out.push([P[k] - 0.13, sx, fy + 2, 'cut', 0, !right]);          // a blink to the near side of the next one
        out.push([P[k] + 0.06, ex, fy + 6, 'in', 0, !right], [P[k] + 0.32, ex + (right ? 12 : -12), fy + 6, 'out', 0, !right]);
        x = ex + (right ? 12 : -12); y = fy + 6;
      }
      // back through every one of them at once
      const xs = [0, 1, 2].map(k => A.foe(k)[0]), lo = Math.min(...xs), hi = Math.max(...xs), left = x > (lo + hi) / 2, ex = left ? lo - 70 : hi + 70;
      out.push([P[3] - 0.12, x, y, 'cut', 0, left], [P[3] + 0.08, ex, H[1], 'in', 0, left], [P[3] + 0.36, ex + (left ? -12 : 12), H[1], 'out', 0, left]);
      x = ex + (left ? -12 : 12);
      // up into the storm over the middle of them, hanging, then down
      const [mx, my] = A.mid();
      out.push([FS.jump, x, H[1], 'cut', 0, false], [FS.hang, mx - 14, my, 'out', FS_HIGH, false], [FS.slam - 0.14, mx - 10, my, 'lin', FS_HIGH + 10, false], [FS.slam, mx, my + 2, 'in', 0, false]);
      // and back to his place, a hop
      out.push([FS.slam + 1.0, mx, my + 2, 'cut', 0, false], [FS.slam + 1.25, (mx + H[0]) / 2, (my + H[1]) / 2, 'out', 30, false], [FS.slam + 1.5, H[0], H[1], 'in', 0, false]);
      return {
        actor: out,
        partner: [[0, M[0], M[1], 'cut'], [FS.jump - 0.3, M[0], M[1], 'cut'], [FS.jump + 0.3, M[0] + 34, M[1] + 2, 'io'], [FS.slam + 1.0, M[0] + 34, M[1] + 2, 'cut'], [FS.slam + 1.45, M[0], M[1], 'io']],
      };
    },
    // her own track, where she stands
    keys: [
      [0.2, 'gather', 0.14], [1.5, 'idle', 0.01], [2.0, 'hold', 0.3], [3.6, 'gather', 0.15], [FS.pose, 'stormUp', 0.14, 'out'], [FS.pose + 1.0, 'hold', 0.3],
      [FS.her + 0.05, 'csHold', 0.25],
      [FS.keys[0] - 0.1, 'csA', 0.08], [FS.keys[0], 'csAh', 0.05, 'in'], [FS.keys[1], 'csBh', 0.12, 'in'], [FS.keys[2], 'csCh', 0.12, 'in'],
      [FS.fling - 0.25, 'csDraw', 0.14], [FS.fling, 'csFling', 0.05, 'in'], [FS.hits[1] - 0.05, 'csFlingB', 0.06], [FS.hits[2] - 0.05, 'csFlingC', 0.06],
      [FS.rise + 0.3, 'stormUp', 0.3], [FS.strike + 0.4, 'hold', 0.3],
      [FS.jump - 0.3, 'gather', 0.2], [FS.final - 0.4, 'stormUp', 0.2], [FS.final, 'stormDown', 0.045, 'in'], [FS.final + 0.18, 'stormDownF', 0.1, 'out'],
      [FS.slam - 0.22, 'stormUp', 0.14], [FS.slam + 0.02, 'stormDown', 0.045, 'in'], [FS.slam + 0.2, 'stormDownF', 0.1, 'out'],
      [FS.slam + 1.0, 'settle', 0.16], [FS.slam + 1.5, 'idle', 0.26],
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
  if (F.pairUsed && F.pairUsed[Object.keys(MOVES).find(k => MOVES[k] === m)]) return m.name + ' was already used this fight.';
  if (!p) return name + ' must be in the front three, standing';
  const busy = PAIR_BUSY.find(id => fxHas(p, id));
  if (busy) return name + ' cannot act right now';
  // (v0.78.0) the user, asked what a pair move should cost: both fighters' ultimate gauges, full, and both empty after.
  // So it is a choice: two ultimates, or one pair move. (The test pages, without gauges, keep it free.)
  if (F.odOn) {
    const low = [u, p].filter(q => KITS[q.kind].ult && q.od < OD_MAX);
    if (low.length) return 'Needs both ultimate rings full. ' + low.map(q => KITS[q.kind].name + ': ' + Math.floor(q.od) + '%').join(', ');
  }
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
    if (c && c.pairRow) { const u = App.F.turn; if (!u) return null; const w = pairWhyNot(App.F, u, c.move); if (w) return w; const cost = App.F.costOf(c.move); return cost > u.focus ? `Needs ${cost} Focus (current: ${u.focus}). Clean presses in Attack and clean blocks earn Focus` : null; }
    return mWhy.call(this, c);
  };
}

// ---------------------------------------------------------------- the auto-battle (js/auto.js)
// Worth: what both of them deal, each blow on the enemy it lands on (hop k: the k-th along; all: every one; a partner's
// blow on the partner's stats), less the two ordinary turns it takes the place of. (v0.69.0: for every pair move)
if (typeof autoOptions === 'function') {
  const aOpts = autoOptions;
  autoOptions = function (F) {
    const out = aOpts(F), u = F.turn;
    if (!u || u.side !== 'hero') return out;
    for (const id of pairMovesOf(u.kind)) {
      const m = MOVES[id], p = pairPartner(F, u, m);
      if (!p || pairWhyNot(F, u, m) || u.focus < F.costOf(m, u)) continue;
      const L = F.living('enemy');
      for (const t of L) {
        const i0 = L.indexOf(t), got = new Map();
        for (const b of m.blows) {
          if (b.input === 'auto' && !b.partner && !b.wt) continue;
          if (b.beat && !b.wt) continue;
          const by = b.partner ? p : u, on = b.all ? L : [b.hop != null ? L[(i0 + b.hop) % L.length] : t];
          for (const e of on) got.set(e, (got.get(e) || 0) + autoDamage(F, by, Object.assign({}, m, { blows: [b], el: b.el || m.el }), e).dmg);
        }
        const basic = autoDamage(F, u, MOVES[kitBasic(u)], t).dmg, herBasic = autoDamage(F, p, MOVES[kitBasic(p)], t).dmg;          // (autoDamage gives { dmg, ... })
        let dealt = 0, all = 0;
        for (const [e, n] of got) { dealt += Math.min(e.hp, n); all += n; }
        // (v0.68.0) once a fight and free: kept for a fight worth it, where most of what it deals lands (an elite, a
        // boss, or plenty of health still on the field)
        const left = L.reduce((n, e) => n + e.hp, 0), big = L.some(e => e.hpMax >= 3 * u.hpMax);
        if (!big && left < 0.7 * all) continue;
        const ults = typeof autoUltWorth === 'function' ? autoUltWorth(F, p, t) : 0;          // (v0.78.0) her gauge, spent too
        out.push({ cmd: 'skill', move: id, target: t.id, v: dealt - herBasic - basic - ults - AUTO_FOCUS * F.costOf(m, u) * basic });
      }
    }
    out.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0));
    return out;
  };
}

// ---------------------------------------------------------------- what it looks like
// (a missed key's sparks: grey ash)
const ASH = typeof MFX !== 'undefined' ? MFX.ash : ['#1a1620', '#3a3644', '#6a6676', '#a8a4b0', '#d8d4dc'];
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
// a sword's edge in the stage's pixels, guard to tip, as it is drawn now (null: no blade to find)
function pfEdge(V, v) {
  if (!v || !v.p || !v.art.edge) return null;
  const [a, b] = v.art.edge(v.p), s = v.flip ? -1 : 1, y = v.y + (v.lift || 0);
  return { x0: v.x + a.x * s, y0: y + a.y, x1: v.x + b.x * s, y1: y + b.y };
}
// (v0.69.1) the way his blade went over a cut, from his own poses and his path through the scene (the user: "the slices
// should be different with what hero is doing"): n+1 points from time t0 to t1, each the guard and the tip pushed out
// past the real blade (reach: how far, as a share of the blade) so the slash reads bigger than the sword
function pfSwingPath(V, a, t0, tm, t1, n, reach) {
  // (half the points over the swing into the cut, t0..tm, half over the follow-through, tm..t1; all of it where he
  // stands as the blow lands, so a run or a dash into it doesn't smear it out)
  const sync = a.move.pair && a.move.pair.weighted;
  const A = sync ? ART[artOf(a.actor.kind)] : V.artOf(a.actor), K = actionKeys(a), out = [];
  if (!A.edge) return out;
  const o = (typeof PairScene !== 'undefined' && PairScene.posAt(a.actor, tm)) || { x: a.actor.x, y: a.actor.y, up: 0, flip: false };
  const sx = o.flip ? -1 : 1, h = n >> 1;
  for (let i = 0; i <= n; i++) {
    // (the swing into the cut is a frame or two of poses: blended between them, as his own smear is; the follow-through
    // by time)
    const pz = t => poseAt(K, A.poses, A.rest, V.dispTime ? V.dispTime(a, t) : t);
    const p = i > h ? pz(lerp(tm, t1, (i - h) / (n - h)))
      : sync ? pz(lerp(t0, tm, i / h)) : poseMix(pz(t0), pz(tm), 0.3 + 0.7 * i / h);
    const edge = A.edge(p), g = edge[0], e = edge[sync ? edge.length - 1 : 1];
    const by = o.y - (o.up || 0) - (!sync && p.air ? p.air * 0.8 : 0);
    const gx = o.x + g.x * sx, gy = by + g.y, tx = o.x + e.x * sx, ty = by + e.y;
    out.push({ ix: lerp(gx, tx, 0.7), iy: lerp(gy, ty, 0.7), ox: gx + (tx - gx) * reach, oy: gy + (ty - gy) * reach });
  }
  return out;
}
const PF_VIOLET = typeof blazePal === 'function' ? blazePal([[0.9, '#ffffff', 1], [0.72, '#e4dcff', 1], [0.52, '#a87cff', 1], [0.34, '#6a3ae0', 0.95], [0.2, '#3a1a8a', 0.78], [0.11, '#180a40', 0.5]]) : null;
const PF_SMOKE = typeof blazePal === 'function' ? blazePal([[0.9, '#4a3a48', 0.7], [0.66, '#352a38', 0.6], [0.44, '#241c28', 0.5], [0.26, '#140f18', 0.36]]) : null;
const PairFx = {
  act(V, a, t, due) {
    const m = a.move, p = a.partner;
    if (!m.pair || !p) return;
    if (m.pair.fx) return m.pair.fx(V, a, t, due);          // (a pair move with effects of its own: js/pairduel.js)
    const pv = V.of(p), hv = V.of(a.actor), N = fsNodes(V, a), slam = a.blows.find(b => b.def.fsSlam);
    const T0 = a.t0, END = slam ? slam.L : T0 + FS.slam, live = b => !(a.done && a.blows.indexOf(b) >= a.bi);          // (a blow the move ended before: nothing for it)
    const S = typeof PairScene !== 'undefined' ? PairScene.S : null, A = S && S.ported ? PairScene.api(S) : null;
    const es = V.F.living('enemy').filter(u => !(S && PairScene.hides(u)));
    const ex = es.length ? es.reduce((n, u) => n + u.x, 0) / es.length : a.target.x, ey = es.length ? Math.max(...es.map(u => u.y)) : a.target.y;
    // ---- the pose: the sword and the book go up together, and an arc jumps between them
    if (due('pf-pose', T0 + FS.pose)) {
      const T = T0 + FS.pose, bk = pairBookAt(V, a, T + 0.05), b = V.bladeAt(hv);
      Sfx.play('zap', T - t); Sfx.play('ignite', T - t + 0.04);
      Fx.kind('fsChain', { x0: bk.x, y0: bk.y - 3, place: () => { const b = V.bladeAt(hv); return { x1: b.x, y1: b.y - 10 }; }, t0: T + 0.03, life: 0.7, w: 2, br: 3, seed: 5 });
      Fx.kind('flare', { place: () => { const b = V.bladeAt(hv); return { x: b.x, y: b.y - 12 }; }, r: 16, ang: 90, life: 0.24, t0: T + 0.12 });
      Fx.ring({ x: bk.x, y: bk.y, t0: T + 0.03, r0: 3, r1: 18, ry: 1, life: 0.3, tones: FS_SPARK });
      Fx.ring({ x: (a.actor.x + p.x) / 2, y: Math.max(a.actor.y, p.y) + 1, t0: T + 0.06, r0: 8, r1: 80, life: 0.6, tones: [EMB[5], EMB[3], EMB[1]] });
      Fx.sparks({ place: () => { const b = V.bladeAt(hv); return { x: b.x, y: b.y - 12 }; }, dx: 0, dy: -1, n: 14, speed: 110, t0: T + 0.12, tones: [EMB[5], EMB[4], EMB[3]] });
      Fx.sparks({ x: bk.x, y: bk.y - 4, dx: 0, dy: -1, n: 12, speed: 90, t0: T + 0.05, tones: FS_SPARK });
      HeroFx.flashes.push({ t0: T + 0.04, life: 0.05, col: '#ffffff', a: 0.16 });
      V.shake = { t0: T + 0.04, amp: 1.5 };
      V.lights.push({ x: (b.x + bk.x) / 2, y: (b.y + bk.y) / 2, r: 80, col: [230, 160, 230], a: 0.35, t0: T + 0.03, life: 0.45 });
    }
    // ---- he lifts the sword: fire grows on it, embers are drawn in, a ring of fire stands up round his feet
    if (due('pf-lift', T0 + FS.lift + 0.2)) {
      const T = T0 + FS.lift + 0.2;
      Sfx.play('ignite', T - t);
      a.fsFire = Fx.kind('fsBladeFire', { v: hv, t0: T, life: END - T + 0.05, k0: 0.15, k1: 0.7, ramp: 2.2, seed: 3 });
      Fx.kind('fsDraw', { v: hv, t0: T, life: T0 + FS.strike - T, seed: 4 });
      V.lights.push({ follow: hv, r: 60, col: [255, 140, 70], a: 0.32, t0: T, life: END - T });
    }
    // ---- her charge: her book lights, motes circle it, static round her, and the storm gathers over everything
    if (due('pf-shine', T0 + FS.her)) {
      const T = T0 + FS.her;
      V.lights.push({ follow: pv, crystal: true, r: 40, col: [180, 150, 255], a: 0.34, t0: T, life: FS.fling - FS.her + 0.3 });
      Fx.kind('fsOrbit', { a, t0: T, life: FS.fling - FS.her, seed: 3 });
      Fx.kind('fsAura', { v: pv, t0: T, life: FS.fling - FS.her + 0.2, k0: 0.2, k1: 0.9, seed: 6 });
      Sfx.play('rune', T - t);
    }
    if (due('pf-sky', T0 + FS.her + 0.1)) Fx.kind('fsSky', { x: AW / 2 + 40, y: ey - FS_CLOUD, wide: 1.8, t0: T0 + FS.her + 0.1, life: END - T0 - FS.her + 0.8, peak: END, surge: T0 + FS.strike, seed: 41 });
    // the bounces: each leg from where the last one struck (her book for the first), jagged and forked
    N.forEach((nd, k) => {
      const T = nd.b.L - 0.06;
      if (!live(nd.b) || !due('pf-ch' + k, T)) return;
      const src = a.blows[nd.b.def.from], ok = fsOk(src) || !src.grade, from = k ? N[k - 1].hit : pairBookAt(V, a, T);
      Sfx.play(ok ? 'csBolt' : 'zap', T - t);
      Fx.kind('fsChain', { x0: from.x, y0: from.y, x1: nd.hit.x, y1: nd.hit.y, floor: nd.floor, t0: T, life: 0.65, w: ok ? 3 : 1, br: ok ? 6 : 1, seed: 11 + k * 17 });
      if (!k) V.lights.push({ x: from.x, y: from.y, r: 40, col: [190, 160, 255], a: 0.35, t0: T, life: 0.22 });
    });
    // ---- into the sword. Off the last one it shoots up into the storm; the clouds light, rumble, then a bolt as
    // thick as a tree comes down into his raised blade. Fire and lightning twist up it together.
    const last = N[N.length - 1];
    if (last && live(last.b) && due('pf-rise', T0 + FS.rise)) {
      const T = T0 + FS.rise;
      Sfx.play('csBolt', T - t); Sfx.play('storm', T - t + 0.3);
      const ox = hv.x + 40, oy = ey - FS_CLOUD - 6;
      Fx.kind('fsChain', { x0: last.hit.x, y0: last.hit.y, x1: last.hit.x + 30, y1: oy - 4, t0: T, life: 0.8, w: 3, br: 7, seed: 71 });
      Fx.kind('fsChain', { x0: last.hit.x + 30, y0: oy - 4, x1: ox, y1: oy, t0: T + 0.25, life: 0.7, w: 2, br: 5, seed: 73 });
      Fx.kind('fsOrb', { x: ox, y: oy, t0: T + 0.3, life: FS.strike - FS.rise - 0.3, seed: 75 });
      Fx.ring({ x: last.hit.x, y: last.hit.y, t0: T, r0: 4, r1: 30, ry: 1, life: 0.3, tones: FS_SPARK });
      V.lights.push({ x: AW / 2, y: ey - FS_CLOUD, r: 200, col: [180, 140, 255], a: 0.25, t0: T + 0.2, life: FS.strike - FS.rise });
    }
    if (due('pf-strike', T0 + FS.strike - 0.02)) {
      const T = T0 + FS.strike - 0.02, E = pfEdge(V, hv) || { x1: hv.x, y1: hv.y - 50 }, catchB = a.blows.find(b => b.def.fsCatch), good = !catchB || !catchB.grade || fsOk(catchB);
      const bx = E.x1, by = E.y1, fx = a.actor.x, fy = a.actor.y;
      Sfx.play('rvThunder', T - t); Sfx.play('csBolt', T - t); Sfx.play('ignite', T - t + 0.08);
      Fx.kind('fsMega', { x0: hv.x + 40, y0: ey - FS_CLOUD - 6, x1: bx, y1: by, t0: T, life: 0.7, w: good ? 6 : 3, seed: 201 });
      Fx.kind('stormPillar', { x: fx, fy, t0: T + 0.05, life: 0.65, k: good ? 0.8 : 0.4, seed: 17 });
      for (let i = 0; i < 3; i++) Fx.ring({ x: bx, y: by, t0: T + 0.02 + i * 0.07, r0: 4, r1: 26 + i * 22, ry: 1, life: 0.35 + i * 0.08, tones: i === 1 ? [EMB[5], EMB[3], EMB[1]] : FS_SPARK });
      Fx.ring({ x: fx, y: fy, t0: T + 0.04, r0: 8, r1: 110, life: 0.6, tones: FS_SPARK });
      Fx.ring({ x: fx, y: fy, t0: T + 0.12, r0: 6, r1: 80, life: 0.55, tones: [EMB[5], EMB[3], EMB[1]] });
      Fx.kind('crack', { x: fx, y: fy + 1, r: 44, n: 8, life: 2.2, t0: T + 0.03, cols: ['#140a30', '#2c1a5a', '#5a3ab0', '#9a7cf4', '#ffd890', '#ffffff'] });
      Fx.sparks({ x: bx, y: by, dx: 0, dy: -1, n: 40, speed: 220, t0: T + 0.03, tones: FS_SPARK });
      Fx.sparks({ x: fx, y: fy - 4, dx: 0, dy: -1, n: 26, speed: 160, t0: T + 0.05, tones: [EMB[5], EMB[4], EMB[3]] });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.06, col: '#ffffff', a: 0.3 }, { t0: T + 0.08, life: 0.4, col: '#8a5cf0', a: 0.16 });
      V.shake = { t0: T, amp: good ? 6 : 3 };
      V.lights.push({ x: bx, y: by, r: 160, col: [210, 180, 255], a: 0.6, t0: T, life: 0.5 });
      if (a.fsFire) { a.fsFire.storm = T + 0.04; a.fsFire.k0 = a.fsFire.k1 = good ? 1 : 0.75; }
      Fx.kind('fsHelix', { v: hv, t0: T + 0.05, life: END - T - 0.05, k: good ? 1 : 0.6, seed: 9 });
      Fx.kind('fsAura', { v: hv, t0: T + 0.05, life: END - T - 0.05, k0: 1, k1: 0.8, seed: 9 });
      Fx.kind('fsCrawl', { v: hv, t0: T + 0.05, life: END - T - 0.05, seed: 23 });
      V.lights.push({ follow: hv, r: 70, col: [210, 170, 255], a: 0.3, t0: T + 0.3, life: END - T - 0.3 });
    }
    // (v0.70.6) the long flash after the last dash: thunder, and everything lit at once
    if (S && S.ported && due('pf-lflash', T0 + FS.passes[3] + 0.32)) {
      const T = T0 + FS.passes[3] + 0.32;
      Sfx.play('rvThunder', T - t);
      V.lights.push({ x: A ? A.mid()[0] : ex, y: ey - 80, r: 300, col: [220, 210, 255], a: 0.5, t0: T, life: 0.5 });
    }
    // (v0.70.6) the sky strike goes up through her clouds: the deck he passes through, the still sky over it with the
    // wound huge in it; both gone as he dives back down through
    if (S && S.ported && due('pf-deck', T0 + FS.jump - 0.05)) {
      const T = T0 + FS.jump - 0.05, mid = A ? A.mid() : [ex, ey];
      Fx.kind('fsAbove', { floor: true, mx: Math.round(mid[0]), t0: T, life: FS.slam - FS.jump + 0.1, fade: T0 + FS.slam - 0.06 });
      Fx.kind('fsDeck', { t0: T, life: FS.slam - FS.jump + 0.2, fade: T0 + FS.slam - 0.02 });
    }
    if (S && S.ported && due('pf-thru', T0 + FS.jump + 0.12)) {
      const T = T0 + FS.jump + 0.12, at = PairScene.posAt(a.actor, T + 0.06) || a.actor;
      Sfx.play('windA', T - t);
      Fx.ring({ x: at.x, y: fsDeckTop(at.x) + 10, t0: T + 0.04, r0: 4, r1: 46, life: 0.5, tones: ['#c8a8d8', '#6a4a8a', '#2a1a48'] });
    }
    if (slam && live(slam) && due('pf-dive', slam.L - 0.13)) {
      const T = slam.L - 0.13, mid = A ? A.mid() : [ex, ey];
      Fx.ring({ x: mid[0], y: fsDeckTop(mid[0]) + 12, t0: T, r0: 6, r1: 90, life: 0.45, tones: ['#e8c8d8', '#7a5a9a', '#2a1a48'] });
      Fx.sparks({ x: mid[0], y: fsDeckTop(mid[0]) + 14, dx: 0, dy: 1, n: 18, speed: 120, t0: T, tones: ['#9a7ab8', '#4a3270', '#1a0e30'] });
    }
    // ---- he finishes charging with a flash, and swings the sword down to his side
    if (due('pf-flash', T0 + FS.flash)) {
      const T = T0 + FS.flash, b = V.bladeAt(hv);
      Sfx.play('flare', T - t);
      Fx.kind('flare', { x: b.x, y: b.y - 16, r: 22, ang: 45, life: 0.28, t0: T });
      Fx.ring({ x: b.x, y: b.y - 10, t0: T, r0: 3, r1: 40, ry: 1, life: 0.3, tones: [EMB[5], EMB[4], FS_STORM[2]] });
      HeroFx.flashes.push({ t0: T, life: 0.05, col: '#fff4e0', a: 0.22 });
      V.lights.push({ x: b.x, y: b.y - 16, r: 50, col: [255, 230, 210], a: 0.35, t0: T, life: 0.22 });
    }
    if (due('pf-side', T0 + FS.side)) {
      const T = T0 + FS.side, dir = V.dirOf(a.actor);
      Sfx.play('windC', T - t);
      Fx.kind('flameArc', { x: a.actor.x, y: a.actor.y - 22, r: 34, a0: 110, a1: -40, dir: -dir, w: 10, h: 26, life: 0.7, sweep: 0.08, t0: T, seed: 4 });
      Fx.ring({ x: a.actor.x, y: a.actor.y, t0: T + 0.02, r0: 10, r1: 70, life: 0.4, tones: [EMB[5], EMB[3], FS_STORM[2]] });
      for (let i = 0; i < 4; i++) Fx.kind('fsBolt', { x0: a.actor.x, y0: a.actor.y - 4, x1: a.actor.x + (i - 1.5) * 30, y1: a.actor.y + 4 + (i % 2) * 6, t0: T + 0.02 + i * 0.03, life: 0.2, w: 1, strands: 1, seed: 300 + i });
      V.shake = { t0: T, amp: 2 };
    }
    // ---- the afterimage dashes: a streak of fire and lightning along each, the cut left burning on what he went
    // through; the last goes back through all of them at once
    a.blows.filter(b => b.def.fsCut != null).forEach(b => {
      if (!live(b) || !due('pf-dash' + b.def.fsCut, b.L - 0.07) || !S || !S.ported) return;
      const k = b.def.fsCut, T = b.L - 0.07, q0 = T - T0;
      const from = PairScene.posAt(a.actor, T - 0.08) || { x: a.actor.x, y: a.actor.y }, to = PairScene.posAt(a.actor, T + 0.16) || from;
      Sfx.play('brBlink', T - t); Sfx.play('zap', T - t + 0.04);
      Fx.kind('fsDash', { x0: from.x, y0: from.y - 18, x1: to.x, y1: to.y - 18, t0: T, life: 0.5, big: k === 3, seed: 400 + k });
      Fx.kind('flare', { x: from.x, y: from.y - 20, r: 14, ang: 0, life: 0.18, t0: T });
      const hitOn = k === 3 ? es : [A ? S.foes[k % S.foes.length] : a.target];
      void hitOn; void q0;
      // (v0.69.1) the slash: the shape his blade really cut along the dash, hanging in the air until the strike
      // (his blade is held out through a dash, so each gets a crescent of its own through what he cuts: flat, down on the
      // slant, rising, and one huge flat one through all of them)
      const tgt = k === 3 ? null : (A ? S.foes[k % S.foes.length] : a.target), cx = tgt ? tgt.x : (A ? A.mid()[0] : a.target.x), cy = (tgt ? tgt.y - (V.artOf(tgt).hitY || 25) : (A ? A.mid()[1] : a.target.y) - 26);
      const SH = [[38, 200, 340, 0.35], [34, 230, 20, 0.8], [36, 120, -60, 0.9], [120, 190, 350, 0.22]][k], dirX = to.x >= from.x ? 1 : -1;
      const pts = []; for (let i = 0; i <= 20; i++) { const an = lerp(SH[1], SH[2], i / 20) * D2R, c0 = Math.cos(an) * dirX, s0 = Math.sin(an) * SH[3]; pts.push({ ox: cx + c0 * SH[0], oy: cy + s0 * SH[0], ix: cx + c0 * SH[0] * 0.8, iy: cy + s0 * SH[0] * 0.8 }); }
      Fx.kind('pfSwing', { pts, sw: k === 3 ? 0.16 : 0.1, wide: k === 3 ? 1.4 : 1, until: END, t0: T + 0.02, life: END - T + 0.1, seed: 520 + k });
    });
    // ---- the sky strike: fire off the floor as he goes up, the storm turning over him, her key, then down: her
    // giant lightning and his explosion of fire and lightning land together on all of them
    if (due('pf-jump', T0 + FS.jump)) {
      const T = T0 + FS.jump, at = PairScene.posAt && PairScene.posAt(a.actor, T) || a.actor;
      Sfx.play('windB', T - t); Sfx.play('ignite', T - t);
      Fx.dust({ x: at.x, y: at.y, dir: 1, n: 8, t0: T }); Fx.dust({ x: at.x, y: at.y, dir: -1, n: 8, t0: T });
      Fx.ring({ x: at.x, y: at.y, t0: T, r0: 6, r1: 50, life: 0.4, tones: [EMB[5], EMB[3], EMB[1]] });
      Fx.kind('fsTrail', { v: hv, t0: T, life: FS.hang - FS.jump + 0.2, seed: 12 });
    }
    if (due('pf-gather', T0 + FS.hang - 0.1)) {
      const mid = A ? A.mid() : [ex, ey];
      Fx.kind('fsSwirl', { x: mid[0] - 12, y: mid[1] - 150 - 30, t0: T0 + FS.hang - 0.1, life: FS.slam - FS.hang + 0.3, big: true, seed: 7 });
    }
    if (slam && live(slam) && due('pf-slam', slam.L - 0.02)) {
      const T = slam.L - 0.02, k = 0.45 + 0.55 * HeroFx.heat(a), mid = A ? A.mid() : [a.target.x, a.target.y], cx = mid[0], fy = mid[1];
      Sfx.play('storm', T - t); Sfx.play('ultBoom', T - t + 0.02);
      Fx.kind('fsMega', { x0: cx - 50, y0: -LPAD - 40, x1: cx, y1: fy, t0: T + 0.02, life: 0.85, w: 8, forks: 5, seed: 233 });
      Fx.kind('fsTwister', { x: cx, y: fy, H: fy + LPAD + 30, t0: T + 0.02, life: 1.5, seed: 5 });          // (plan 43: was a fire dome, cut flat along the floor, that Crossfire used too)
      for (let i = 0; i < 6; i++) Fx.kind('fsBolt', { x0: cx + (i - 2.5) * 60, y0: fy - FS_CLOUD - 20, x1: cx + (i - 2.5) * 20, y1: fy, t0: T + 0.04 + i * 0.05, life: 0.35, w: 2, strands: 2, seed: 90 + i * 7 });
      Fx.kind('crack', { x: cx, y: fy + 1, r: 70 * k, n: 10, life: 2.5, t0: T, cols: ['#140a30', '#2c1a5a', '#5a3ab0', '#9a7cf4', '#ffd890', '#ffffff'] });
      Fx.ring({ x: cx, y: fy, t0: T + 0.02, r0: 8, r1: 160, life: 0.7, tones: [FS_STORM[4], FS_STORM[2], FS_STORM[1]] });
      Fx.ring({ x: cx, y: fy, t0: T + 0.1, r0: 6, r1: 120, life: 0.6, tones: [EMB[5], EMB[3], EMB[1]] });
      Fx.ring({ x: cx, y: fy, t0: T + 0.24, r0: 6, r1: 220, life: 0.8, tones: [FS_STORM[3], FS_STORM[1], FS_STORM[0]] });
      Fx.sparks({ x: cx, y: fy - 6, dx: 0, dy: -1, n: 40, speed: 260, t0: T + 0.03, tones: FS_SPARK });
      Fx.sparks({ x: cx, y: fy - 6, dx: 0, dy: -1, n: 34, speed: 200, t0: T + 0.08, tones: [EMB[5], EMB[4], EMB[3]] });
      Fx.sparks({ x: cx, y: fy - 2, dx: 0, dy: -1, n: 24, speed: 240, t0: T + 0.04, tones: ['#6a5a70', '#3a2e40', '#1a141e'] });
      Fx.kind('fsSmoke', { x: cx, y: fy, w: 150, t0: T + 0.35, life: 1.6, seed: 8 });
      Fx.kind('embers', { x: cx - 160, y: fy + 6, w: 320, h: 160, n: 40, life: 2.2, t0: T + 0.3 });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.07, col: '#ffffff', a: 0.3 * k }, { t0: T + 0.1, life: 0.45, col: '#8a5cf0', a: 0.16 * k }, { t0: T + 0.16, life: 0.5, col: '#ff7a3a', a: 0.1 * k });
      V.shake = { t0: T, amp: 6 + 4 * k };
      V.lights.push({ x: cx, y: fy - 50, r: 200, col: [210, 170, 255], a: 0.3 * k, t0: T, life: 0.7 });
      V.lights.push({ x: cx, y: fy - 20, r: 170, col: [255, 140, 70], a: 0.4 * k, t0: T + 0.1, life: 1.4 });
      // (v0.69.2) her lightning, bigger: the cloud base lit from under, a bolt down onto each enemy, two more either
      // side, arcs racing out across the floor, the main bolt striking again, and static rising off the ground after
      const cy = fy - FS_CLOUD - 26;
      Fx.kind('fsCloudFlash', { x: cx, y: cy, W: 340, t0: T, life: 0.75, seed: 41 });
      const foes = (S && S.foes || es).filter(u => !u.down);
      foes.forEach((u, i) => { const hy = u.y - (V.artOf(u).hitY || 25); Fx.kind('fsMega', { x0: u.x + (i % 2 ? 26 : -26), y0: cy, x1: u.x, y1: hy, t0: T + 0.05 + i * 0.045, life: 0.55, w: 4, forks: 3, seed: 250 + i * 9 });
        Fx.ring({ x: u.x, y: u.y, t0: T + 0.07 + i * 0.045, r0: 3, r1: 34, ry: 0.3, life: 0.35, tones: FS_SPARK }); Fx.sparks({ x: u.x, y: hy, dx: 0, dy: -1, n: 12, speed: 160, t0: T + 0.07 + i * 0.045, tones: FS_SPARK }); });
      for (const [i, dx] of [[0, -96], [1, 104]]) Fx.kind('fsMega', { x0: cx + dx * 0.6, y0: cy, x1: cx + dx, y1: fy + 4, t0: T + 0.12 + i * 0.08, life: 0.45, w: 3, forks: 2, seed: 270 + i * 5 });
      Fx.kind('fsSpider', { x: cx, y: fy, R: 200, n: 14, t0: T + 0.03, life: 1.0, seed: 61 });
      Fx.kind('fsMega', { x0: cx - 50, y0: -LPAD - 40, x1: cx, y1: fy, t0: T + 0.34, life: 0.3, w: 5, forks: 4, seed: 233 });
      Fx.kind('fsIons', { x: cx, y: fy, w: 230, n: 46, t0: T + 0.25, life: 2.0, seed: 71 });
      HeroFx.flashes.push({ t0: T + 0.34, life: 0.05, col: '#e4dcff', a: 0.08 * k });
      for (let i = 0; i < 4; i++) V.lights.push({ x: cx + (i - 1.5) * 70, y: cy + 20, r: 110, col: [200, 180, 255], a: 0.4 * k, t0: T + i * 0.09, life: 0.12 });
      V.lights.push({ x: cx, y: fy - 30, r: 160, col: [220, 200, 255], a: 0.2 * k, t0: T + 0.34, life: 0.2 });
      Sfx.play('csBolt', T - t + 0.06); Sfx.play('csBolt', T - t + 0.34);
    }
  },
  land(V, e) {
    const a = e.act, d = e.blow.def;
    if (!a.move.pair || !a.partner) return;
    if (a.move.pair.land) return a.move.pair.land(V, e);
    const g = e.grade, hit = g === 'clean' || g === 'good', T = e.t, b = e.blow;
    if (d.pairFinal) {
      // her last key: her lightning goes up from the book to him where he hangs, and the storm comes down round him
      const at = pairBookAt(V, a, T), hv = V.of(a.actor), bl = V.bladeAt(hv);
      Fx.kind('rune', { x: at.x, y: at.y - 6, key: b.input, g, t0: T, life: 0.5, tones: FS_STORM, seed: b.i });
      if (!hit) { Fx.sparks({ x: at.x, y: at.y, dx: 0, dy: -1, n: 5, speed: 60, t0: T, tones: ASH.slice(2) }); return; }
      Sfx.play('csBolt', 0.01); Sfx.play('storm', 0.04);
      Fx.kind('fsChain', { x0: at.x, y0: at.y - 3, x1: bl.x, y1: bl.y - 6, t0: T, life: 0.55, w: 3, br: 6, seed: 137 });
      Fx.kind('fsChain', { x0: bl.x - 30, y0: bl.y - 90, x1: bl.x, y1: bl.y - 8, t0: T + 0.05, life: 0.5, w: 2, br: 4, seed: 139 });
      Fx.kind('fsChain', { x0: bl.x + 36, y0: bl.y - 80, x1: bl.x, y1: bl.y - 8, t0: T + 0.09, life: 0.45, w: 2, br: 4, seed: 141 });
      Fx.kind('flare', { x: bl.x, y: bl.y - 10, r: 30, ang: 90, life: 0.34, t0: T + 0.03 });
      Fx.ring({ x: hv.x, y: hv.y + (hv.lift || 0) - 20, t0: T + 0.03, r0: 4, r1: 50, ry: 1, life: 0.4, tones: FS_SPARK });
      Fx.ring({ x: at.x, y: at.y, t0: T, r0: 3, r1: 26, ry: 1, life: 0.3, tones: FS_SPARK });
      HeroFx.flashes.push({ t0: T + 0.02, life: 0.05, col: '#e4dcff', a: 0.18 });
      V.shake = { t0: T + 0.02, amp: 2 };
      V.lights.push({ follow: hv, r: 110, col: [200, 160, 255], a: 0.5, t0: T, life: 0.6 });
      return;
    }
    if (d.pairRune != null) {
      // a key of hers: a rune off her book, and a knot of static set on that enemy, crackling until her bolt reaches it
      const at = pairBookAt(V, a, T), nd = fsNodes(V, a)[d.pairRune];
      Fx.kind('rune', { x: at.x, y: at.y - 6, key: b.key && SPELL_KEYS.includes(b.key) ? b.key : b.input, g, t0: T, life: 0.5, tones: FS_STORM, seed: b.i });
      if (hit) { Fx.ring({ x: at.x, y: at.y - 3, t0: T, r0: 2, r1: 14 + d.pairRune * 5, ry: 1, life: 0.25, tones: FS_SPARK }); Fx.sparks({ x: at.x, y: at.y - 3, dx: 0, dy: -1, n: 6 + d.pairRune * 3, speed: 80, t0: T, tones: FS_SPARK }); }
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
      // a bounce strikes: violet sparks, a crack under it, a jolt, a flash
      const nd = fsNodes(V, a)[d.fsHit], c = V.contactAt(a), ok = fsOk(a.blows[d.from]);
      if (nd && nd.floor) Fx.kind('crack', { x: nd.floor.x, y: nd.floor.y, r: ok ? 16 : 8, n: 4, life: 0.9, t0: T - 0.03, cols: ['#140a30', '#2c1a5a', '#5a3ab0', '#9a7cf4', '#e4dcff', '#ffffff'] });
      Fx.sparks({ x: c.x, y: c.y, dx: -V.dirOf(a.actor) * 0.2, dy: -0.6, n: ok ? 18 : 4, speed: 190, t0: T, tones: ok ? FS_SPARK : ASH.slice(2) });
      Fx.ring({ x: c.x, y: c.y, t0: T, r0: 4, r1: ok ? 34 : 14, ry: 0.9, life: 0.32, tones: FS_SPARK });
      Fx.kind('flare', { x: c.x, y: c.y, r: ok ? 18 : 8, ang: 30 * d.fsHit, life: 0.2, t0: T });
      Fx.kind('crack', { x: a.target.x, y: a.target.y + 1, r: ok ? 16 : 6, n: 4, life: 0.9, t0: T, cols: ['#140a30', '#2c1a5a', '#5a3ab0', '#9a7cf4', '#e4dcff', '#ffffff'] });
      V.lights.push({ x: c.x, y: c.y, r: 50, col: [190, 160, 255], a: ok ? 0.38 : 0.08, t0: T, life: 0.18 });
      if (ok) { V.shake = { t0: T, amp: 2 }; HeroFx.flashes.push({ t0: T, life: 0.04, col: '#e4dcff', a: 0.12 }); }
      return;
    }
    if (d.fsCut != null && hit) {
      // his cuts carry the lightning: arcs thrown off where the blade went through
      const c = V.contactAt(a), dir = V.dirOf(a.actor), n = 3 + d.fsCut;
      for (let i = 0; i < n; i++) {
        const an = (hash2(d.fsCut, i, 5) - 0.5) * 2.6 + (dir > 0 ? 0 : Math.PI), r = 18 + hash2(i, d.fsCut, 6) * 26;
        Fx.kind('fsBolt', { x0: c.x, y0: c.y, x1: c.x + Math.cos(an) * r, y1: c.y + Math.sin(an) * r * 0.7, t0: T + i * 0.02, life: 0.18, w: g === 'clean' ? 2 : 1, strands: 1, seed: 140 + d.fsCut * 11 + i });
      }
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.4, n: 8 + 2 * d.fsCut, speed: 170, t0: T, tones: FS_SPARK });
      Fx.sparks({ x: c.x, y: c.y, dx: dir, dy: -0.2, n: 6, speed: 140, t0: T, tones: [EMB[5], EMB[4], EMB[3]] });
      V.lights.push({ x: c.x, y: c.y, r: 40, col: [255, 190, 150], a: 0.26, t0: T, life: 0.14 });
    }
  },
};
if (typeof HeroFx !== 'undefined') {
  const hAct = HeroFx.act, hLand = HeroFx.land;
  HeroFx.act = function (V, a, t, due, dir, strike) { hAct.call(this, V, a, t, due, dir, strike); if (a.move.pair) PairFx.act(V, a, t, due); };
  HeroFx.land = function (V, e) { hLand.call(this, V, e); if (e.act.move.pair) PairFx.land(V, e); };
}

// (v0.70.6) the still sky over her clouds, painted once per place: night blue going violet down to the cloud tops,
// stars, and the wound huge and near; nothing below the deck's top
const FS_ABOVE = {};
function fsAboveImg(mx) {
  if (FS_ABOVE[mx]) return FS_ABOVE[mx];
  const M = 8, W = AW + M * 2, H = 150 + M, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), img = g.createImageData(W, H), P = new Uint32Array(img.data.buffer);
  const put = (x, y, c) => { x = Math.round(x) + M; y = Math.round(y) + M; if (x >= 0 && y >= 0 && x < W && y < H) P[y * W + x] = c; };
  const st = [[-8, '#04050f'], [34, '#090c26'], [80, '#141640'], [114, '#262056'], [142, '#3a2c66']].map(([y, c]) => [y, hexRGB(c)]);
  const at = y => { for (let i = 1; i < st.length; i++) if (y <= st[i][0]) return [i - 1, (y - st[i - 1][0]) / (st[i][0] - st[i - 1][0])]; return [st.length - 2, 1]; };
  for (let x = -M; x < AW + M; x++) {
    const top = fsDeckTop(x) + 5;
    for (let y = -M; y < top; y++) {
      const [i, k] = at(y), c = bayer(x, y) < k ? st[i + 1][1] : st[i][1];
      put(x, y, packRGB(c[0], c[1], c[2]));
      const h = hash2(x, y, 77);
      if (y < 112 && h < 0.0035) put(x, y, PK(h < 0.0012 ? '#f4f0ff' : '#8e96d0'));
    }
  }
  if (typeof fieldWound === 'function') fieldWound({ put }, mx + 96, 44, 1.9, '#3e2a6a');
  g.putImageData(img, 0, 0);
  return (FS_ABOVE[mx] = cv);
}
// (v0.70.6) the cloud deck seen from above and through: billowed tops lit pale by the wound, violet going dark below,
// thinning out into her storm underneath
let FS_DECK = null;
function fsDeckImg() {
  if (FS_DECK) return FS_DECK;
  const M = 8, W = AW + M * 2, Y0 = 118, H = 78, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), img = g.createImageData(W, H), P = new Uint32Array(img.data.buffer);
  const C = ['#f2d4dc', '#c4a0cc', '#8e6cae', '#5e4486', '#3a2a62', '#24183e', '#160e2a'].map(PK);
  for (let x = -M; x < AW + M; x++) {
    const top = fsDeckTop(x), sl = fsDeckTop(x + 2) - fsDeckTop(x - 2);
    for (let y = Math.floor(top); y < Y0 + H; y++) {
      const d = y - top + (sl > 0 ? 1.5 : 0) + (bayer(x, y) - 0.5) * 2.2, low = (Y0 + H - y) / 22;
      if (low < 1 && bayer(x, y) > low) continue;          // thinning out underneath
      const i = d < 1.2 ? 0 : d < 3 ? 1 : d < 6.5 ? 2 : d < 13 ? 3 : d < 24 ? 4 : d < 40 ? 5 : 6;
      P[(y - Y0) * W + x + M] = C[i];
    }
  }
  g.putImageData(img, 0, 0);
  return (FS_DECK = { cv, M, Y0 });
}

if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  // (v0.70.6) the sky over the clouds (under everything else): in as he leaves the floor, out as he dives
  fsAbove(q, e, u, dt, t) {
    const k = Math.min(1, dt / 0.12) * (1 - clamp((t - e.fade) / 0.14, 0, 1));
    if (k <= 0) return;
    q.globalAlpha = Math.round(k * 4) / 4; q.drawImage(fsAboveImg(e.mx), -8, -8); q.globalAlpha = 1;
  },
  // (v0.70.6) the cloud deck (over the fighters: he goes into it and comes out above), drifting a little, wisps on top
  fsDeck(q, e, u, dt, t) {
    const k = Math.min(1, dt / 0.12) * (1 - clamp((t - e.fade) / 0.12, 0, 1));
    if (k <= 0) return;
    const D = fsDeckImg(), sx = Math.round(Math.sin(dt * 0.7) * 2);
    q.globalAlpha = Math.round(k * 4) / 4; q.drawImage(D.cv, -D.M + sx, D.Y0);
    for (let i = 0; i < 14; i++) {
      const x = ((hash2(i, 3, 9) * (AW + 80) + dt * (6 + i % 3 * 3)) % (AW + 80)) - 40, y = fsDeckTop(x) - 1 - hash2(i, 4, 9) * 5, w = 6 + hash2(i, 5, 9) * 14;
      mfxRow(q, x - w, x + w, y, '#c4a0cc'); mfxRow(q, x - w * 0.6, x + w * 0.5, y - 1, '#f2d4dc');
    }
    q.globalAlpha = 1;
  },
  // (v0.69.1) his slash, the shape his blade really swept (pfSwingPath): a crescent of fire drawn along the way in the
  // swing's own time (sw), white-hot at the cutting edge and the leading end, ember to crimson toward the inside, the
  // old end peeling away; fire streams up off it. Then (hang) a thin ember line keeps its shape in the air, flickering,
  // until e.until, when it flashes white and is gone
  pfSwing(q, e, u, dt, t) {
    const P = e.pts, n = P.length - 1; if (n < 1) return;
    const grow = clamp(dt / e.sw, 0, 1), tail = clamp((dt - e.sw * 0.6) / 0.22, 0, 1), head = grow * n;
    const hot = e.cold ? [ '#d8d4dc', '#a8a4b0', '#6a6676', '#3a3644'] : e.pal || ['#ffffff', EMB[5], EMB[4], EMB[3], '#a8241a'];          // (v0.70.0) e.pal: another colour (Dawnbreak's light)
    if (tail < 1) {
      for (let i = 0; i < head; i++) {
        const s = i / n; if (s < tail) continue;
        const A = P[i], B = P[Math.min(n, i + 1)], fade = (s - tail) / Math.max(0.01, grow - tail), steps = Math.max(2, Math.ceil(Math.hypot(B.ox - A.ox, B.oy - A.oy) * 1.5));
        for (let k = 0; k < steps; k++) {
          const m = k / steps, ox = lerp(A.ox, B.ox, m), oy = lerp(A.oy, B.oy, m), ix = lerp(A.ix, B.ix, m), iy = lerp(A.iy, B.iy, m);
          const L0 = Math.hypot(ox - ix, oy - iy) || 1, w = Math.max(1, Math.round(Math.min(L0, 13 * (e.wide || 1)) * (0.2 + 0.8 * fade)));
          for (let j = 0; j <= w; j++) {
            const c = j / L0, x = Math.round(lerp(ox, ix, c)), y = Math.round(lerp(oy, iy, c)), r = j / w;
            q.fillStyle = hot[Math.min(hot.length - 1, j === 0 && fade > 0.4 ? 0 : 1 + Math.floor(r * (hot.length - 2) + (1 - fade) * 1.2))];
            q.fillRect(x, y, 1, 1);
          }
        }
      }
      if (!e.cold && grow < 1) { const H = P[Math.min(n, Math.floor(head))]; q.fillStyle = '#ffffff'; q.fillRect(Math.round(H.ox) - 1, Math.round(H.oy) - 1, 3, 3); }
    }
    // fire off it, one body (skBlaze), while it is fresh
    if (!e.cold && !e.noFire && dt > 0.03 && dt < 0.55) {
      const xs = P.map(p => p.ox), ys = P.map(p => p.oy), x0 = Math.floor(Math.min(...xs)) - 8, y0 = Math.floor(Math.min(...ys)) - 34, W = Math.ceil(Math.max(...xs)) - x0 + 8, H = Math.ceil(Math.max(...ys)) - y0 + 6, k = 1 - clamp((dt - 0.03) / 0.52, 0, 1);
      skBlaze(q, x0, y0, W, H, (x, y) => {
        let d = 1e9; for (let i = 0; i <= n; i += 2) d = Math.min(d, Math.hypot(x - P[i].ox, y - P[i].oy));
        return d < 3 ? k * 1.1 * (1 - d / 3) : 0;
      }, { len: 10 + 16 * k, seed: e.seed, t, wind: 0.05, wisp: 0.9 });
    }
    // the cut hanging in the air until the strike that sets everything off
    if (e.until && !e.cold && dt > e.sw + 0.2) {
      const end = t >= e.until - 0.02, f = Math.floor(dt * 15);
      // (v0.70.8) solid, flickering only in colour (it was broken up, and read as sparks): every pixel along the
      // edge, and a second, inner line so the cut reads
      const outC = e.pal ? e.pal[3] : EMB[3], outB = e.pal ? e.pal[2] : EMB[4];
      for (let i = 0; i < n; i++) {
        const A = P[i], B = P[i + 1], steps = Math.max(1, Math.ceil(Math.hypot(B.ox - A.ox, B.oy - A.oy)));
        for (let k = 0; k < steps; k++) {
          const m = k / steps, ox = lerp(A.ox, B.ox, m), oy = lerp(A.oy, B.oy, m);
          q.fillStyle = end ? '#ffffff' : (f + i) % 3 ? outC : outB;
          q.fillRect(Math.round(ox), Math.round(oy), end ? 2 : 1, 1);
          if (!e.pal) {
            const ix = lerp(A.ix, B.ix, m), iy = lerp(A.iy, B.iy, m);
            q.fillStyle = end ? '#ffffff' : (f + i) % 3 ? EMB[4] : EMB[5];
            q.fillRect(Math.round(lerp(ox, ix, 0.25)), Math.round(lerp(oy, iy, 0.25)), 1, 1);
          }
        }
      }
    }
  },
  // the storm she builds: dark clouds rolling in over the enemies, lit from inside by flickers that come quicker toward
  // his plunge; it clears after
  fsSky(q, e, u, dt, t) {
    const S = FS_STORM, grow = easeOut(clamp(dt / 0.9, 0, 1)), out = clamp((t - e.peak - 0.15) / 0.5, 0, 1), k = grow * (1 - out);
    if (k <= 0) return;
    const top = e.y - 22, Wd = e.wide || 1, n = Math.round((10 + 16 * k) * Wd);
    mfxQuarter(q, 0.7 * k);
    for (let i = 0; i < n; i++) {
      const cx = e.x + (hash2(i, e.seed, 1) - 0.5) * (140 + 140 * k) * Wd + Math.sin(dt * 0.6 + i) * 6, cy = top + 4 + hash2(i, e.seed, 2) * (10 + 14 * k), r = 9 + hash2(i, e.seed, 3) * 13;
      for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y); mfxRow(q, cx - w, cx + w, cy + y * 0.55, y > r * 0.35 ? S[1] : S[0]); }
    }
    q.globalAlpha = 1;
    const rate = 3 + 9 * clamp(1 - ((e.surge && t < e.surge ? e.surge : e.peak) - t) / 3, 0, 1), f = Math.floor(dt * rate);
    if (out < 0.5 && hash2(f, 3, e.seed) < 0.55) {
      const fx = e.x + (hash2(f, 4, e.seed) - 0.5) * 200 * Wd, fy = top + 10 + hash2(f, 5, e.seed) * 16;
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
      const s = i / 60, an = arm * TAU / 4 + s * 3.2 - dt * (2 + 4 * u), r = (1 - s) * (e.big ? 120 : 70) * k + 4;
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
  // ---- v0.69.0, round two
  // fire growing on his raised blade: one body of flame wrapped round the steel and streaming off it (skBlaze), from
  // k0 to k1 over ramp seconds; once her lightning is in it (storm), a white-violet core runs up the edge
  fsBladeFire(q, e, u, dt, t) {
    const E = e.edge ? e.edge(t) : pfEdge(View, e.v); if (!E) return;          // (v0.70.7) e.edge: another blade (Crossfire's sword in the duelist's far hand)
    const k = lerp(e.k0, e.k1, clamp(dt / (e.ramp || 1), 0, 1)) * (u > 0.97 ? (1 - u) / 0.03 : 1);
    if (k <= 0.02) return;
    const r = 2.5 + 3.5 * k, pad = 14 + Math.round(10 * k), top = Math.round(14 + 46 * k);
    const x0 = Math.round(Math.min(E.x0, E.x1) - pad), x1 = Math.round(Math.max(E.x0, E.x1) + pad), y0 = Math.round(Math.min(E.y0, E.y1) - top), y1 = Math.round(Math.max(E.y0, E.y1) + 6);
    const dx = E.x1 - E.x0, dy = E.y1 - E.y0, L2 = dx * dx + dy * dy || 1;
    skBlaze(q, x0, y0, x1 - x0, y1 - y0, (x, y) => {
      const s = clamp(((x - E.x0) * dx + (y - E.y0) * dy) / L2, 0, 1), d = Math.hypot(x - (E.x0 + dx * s), y - (E.y0 + dy * s));
      return d < r ? k * 1.3 * (1 - d / r) * (0.7 + 0.5 * s) : 0;
    }, { len: 8 + 30 * k, seed: e.seed, t, wind: 0.04, wisp: 0.85 });
    if (e.storm && t >= e.storm) {
      const f = Math.floor(t * 30);
      for (let i = 0; i <= 18; i++) { const s = i / 18, j = (hash2(i, f >> 1, e.seed) - 0.5) * 1.6; q.fillStyle = i % 3 === f % 3 ? FS_STORM[4] : FS_STORM[3]; q.fillRect(Math.round(E.x0 + dx * s + j), Math.round(E.y0 + dy * s), 1, 1); }
    }
  },
  // embers drawn in toward his blade from all round as it charges, faster as it goes
  fsDraw(q, e, u, dt) {
    const E = pfEdge(View, e.v); if (!E) return;
    for (let i = 0; i < 18; i++) {
      const ph = (dt * (0.8 + 1.2 * u) + hash2(i, 1, e.seed)) % 1, an = hash2(i, 2, e.seed) * TAU, R = (1 - ph) * (40 + 30 * hash2(i, 3, e.seed));
      const s = hash2(i, 4, e.seed), bx = lerp(E.x0, E.x1, s), by = lerp(E.y0, E.y1, s);
      q.fillStyle = ph > 0.8 ? EMB[5] : ph > 0.5 ? EMB[4] : EMB[3];
      q.fillRect(Math.round(bx + Math.cos(an) * R), Math.round(by + Math.sin(an) * R * 0.7), 1, 1);
    }
  },
  // a bolt as thick as a tree: a wide glow, a heavy forked core, side strands; grows down in a blink, flickers, thins
  fsMega(q, e, u, dt) {
    const f = Math.floor(dt * 30), grow = clamp(dt / 0.05, 0, 1), s = e.seed + (f >> 1);
    if (u > 0.55 && f % 2) return;
    const w = u < 0.3 ? e.w : u < 0.6 ? Math.max(2, e.w >> 1) : 1;
    const y1 = lerp(e.y0, e.y1, grow), x1 = lerp(e.x0, e.x1, grow);
    // the glow round it: a broad soft column
    mfxQuarter(q, 0.5 * (1 - u));
    const n = Math.max(1, Math.round(Math.abs(y1 - e.y0)));
    for (let i = 0; i <= n; i += 2) { const k = i / n, x = lerp(e.x0, x1, k), hw = (e.w * 2.4 + 6) * (1 - u * 0.6); mfxRow(q, x - hw, x + hw, lerp(e.y0, y1, k), FS_STORM[2]); }
    q.globalAlpha = 1;
    if (self.CSX) {
      CSX.csBolt(q, e.x0, e.y0, x1, y1, s, w, FS_STORM, u < 0.4 ? 9 : 3, 1);
      if (u < 0.5) { CSX.csBolt(q, e.x0 - 14, e.y0, x1 - 4, y1, s + 7, 2, FS_STORM, 3, 1); CSX.csBolt(q, e.x0 + 16, e.y0, x1 + 4, y1, s + 13, 2, FS_STORM, 3, 1); }
    } else mfxBolt(q, e.x0, e.y0, x1, y1, FS_STORM, s, w);
    if (grow >= 1 && u < 0.35) { q.fillStyle = FS_STORM[4]; q.fillRect(Math.round(e.x1) - 3, Math.round(e.y1) - 3, 7, 7); }
    // (v0.69.2) forks: branches split off down its length, flickering to new shapes, gone by halfway
    if (e.forks && u < 0.5 && self.CSX) for (let i = 0; i < e.forks; i++) {
      const k = 0.25 + 0.6 * hash2(i, 1, e.seed), bx = lerp(e.x0, e.x1, k), by = lerp(e.y0, e.y1, k);
      if (by > y1) continue;
      const sd = hash2(i, 2, e.seed) < 0.5 ? -1 : 1, L = 24 + 30 * hash2(i, 3, e.seed);
      CSX.csBolt(q, bx, by, bx + sd * L, by + L * (0.6 + 0.5 * hash2(i, 4, e.seed)), s + 31 * i, u < 0.25 ? 2 : 1, FS_STORM, 2, clamp((dt - 0.03) / 0.05, 0, 1));
    }
  },
  // (v0.69.2) the cloud base lit from under as her lightning goes: a wide flat glow that strobes three times, and arcs
  // crawling sideways along it from the middle out
  fsCloudFlash(q, e, u, dt) {
    const f = Math.floor(dt * 30), on = dt < 0.06 || (dt > 0.12 && dt < 0.17) || (dt > 0.3 && dt < 0.4) || (u > 0.6 && f % 3 === 0);
    if (on) {
      mfxQuarter(q, 0.55 * (1 - u * 0.6));
      for (let y = -14; y <= 10; y++) { const k = 1 - (y / (y < 0 ? 14 : 10)) ** 2, hw = e.W / 2 * Math.sqrt(Math.max(0, k)); mfxRow(q, e.x - hw, e.x + hw, e.y + y, y > 4 ? FS_STORM[3] : FS_STORM[2]); }
      q.globalAlpha = 1;
    }
    if (u < 0.7) for (let i = 0; i < 4; i++) {
      const sd = i % 2 ? 1 : -1, L = e.W * 0.45 * Math.min(1, dt / 0.18) * (0.6 + 0.4 * hash2(i, 1, e.seed));
      if (hash2(f >> 1, i, e.seed) < 0.25) continue;
      mfxBolt(q, e.x + sd * 8 * i, e.y + 4, e.x + sd * L, e.y + 2 + (hash2(i, 2, e.seed) - 0.5) * 12, FS_STORM, e.seed + i * 7 + (f >> 1), i < 2 ? 2 : 1);
    }
  },
  // (v0.69.2) arcs racing out across the floor from where it struck, flat to the ground, crackling to new shapes
  // every other frame, the tips reaching out and then the whole web thinning and flickering away
  fsSpider(q, e, u, dt) {
    const f = Math.floor(dt * 30), reach = easeOut(Math.min(1, dt / 0.16)), w = u < 0.3 ? 2 : 1;
    if (u > 0.55 && f % 2) return;
    for (let i = 0; i < e.n; i++) {
      const an = (i + hash2(i, 1, e.seed) * 0.6) / e.n * TAU, r = e.R * (0.55 + 0.45 * hash2(i, 2, e.seed)) * reach * (1 - u * 0.25);
      if (u > 0.4 && hash2(i, f >> 1, e.seed) < u) continue;
      const tx = e.x + Math.cos(an) * r, ty = e.y + Math.sin(an) * r * 0.28;
      mfxBolt(q, e.x, e.y, tx, ty, FS_STORM, e.seed + i * 13 + (f >> 1), w);
      if (u < 0.5 && hash2(i, 3, e.seed) < 0.6) { const mx = lerp(e.x, tx, 0.6), my = lerp(e.y, ty, 0.6), a2 = an + (hash2(i, 4, e.seed) < 0.5 ? -0.6 : 0.6); mfxBolt(q, mx, my, mx + Math.cos(a2) * r * 0.35, my + Math.sin(a2) * r * 0.1, FS_STORM, e.seed + i * 17 + (f >> 1), 1); }
      if (u < 0.45) { q.fillStyle = FS_STORM[4]; q.fillRect(Math.round(tx) - 1, Math.round(ty), 3, 1); }
    }
  },
  // (v0.69.2) static left on the ground: motes drifting up, swaying, now and then a tiny arc jumping between two
  fsIons(q, e, u, dt) {
    for (let i = 0; i < e.n; i++) {
      const life = 0.6 + hash2(i, 1, e.seed) * 0.8, st = hash2(i, 2, e.seed) * (e.life - life), p = (dt - st) / life;
      if (p < 0 || p > 1) continue;
      const x = e.x + (hash2(i, 3, e.seed) - 0.5) * e.w + Math.sin(dt * 5 + i) * 3, y = e.y - 2 - p * (30 + hash2(i, 4, e.seed) * 50);
      q.fillStyle = p < 0.3 ? FS_STORM[4] : p < 0.7 ? FS_STORM[3] : FS_STORM[2]; q.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (p < 0.5 && hash2(i, Math.floor(dt * 15), e.seed) < 0.12) mfxBolt(q, x, y, x + (hash2(i, 5, e.seed) - 0.5) * 14, y + 4 + hash2(i, 6, e.seed) * 6, FS_STORM, e.seed + i, 1);
    }
  },
  // fire and lightning twisting up his blade together: two strands wound round the edge, climbing, one ember, one violet
  fsHelix(q, e, u, dt) {
    const E = pfEdge(View, e.v); if (!E) return;
    const dx = E.x1 - E.x0, dy = E.y1 - E.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, k = e.k * (u > 0.95 ? (1 - u) / 0.05 : 1);
    for (let i = 0; i <= 40; i++) {
      const s = i / 40, ph = s * 9 - dt * 14, r = (3 + 3 * k) * (1 - s * 0.3);
      for (const [o, T] of [[0, EMB], [Math.PI, FS_STORM]]) {
        const w = Math.sin(ph + o), front = Math.cos(ph + o) > 0;
        q.fillStyle = front ? T[4] : T[2];
        q.fillRect(Math.round(E.x0 + dx * s + nx * w * r), Math.round(E.y0 + dy * s + ny * w * r), front ? 2 : 1, 1);
      }
    }
  },
  // the afterimage dash: a streak of fire along the way he went, lightning strands crackling down it, burning out from
  // the tail; big: the one back through all of them
  fsDash(q, e, u, dt) {
    const f = Math.floor(dt * 30), grow = clamp(dt / 0.06, 0, 1), tail = clamp((dt - 0.08) / (e.life - 0.08), 0, 1);
    const n = Math.max(2, Math.round(Math.abs(e.x1 - e.x0))), th = (e.big ? 5 : 3) * (1 - tail);
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      if (s > grow || s < tail) continue;
      const x = lerp(e.x0, e.x1, s), y = lerp(e.y0, e.y1, s), head = 1 - (grow - s) * 2, h = Math.max(1, Math.round(th * (0.4 + 0.6 * Math.max(0, head))));
      for (let j = -h; j <= h; j++) { const c = Math.abs(j) / (h + 0.01); q.fillStyle = c < 0.3 ? EMB[5] : c < 0.65 ? EMB[4] : EMB[3]; q.fillRect(Math.round(x), Math.round(y + j), 1, 1); }
    }
    if (u < 0.6) for (let i = 0; i < (e.big ? 3 : 2); i++) {
      const a = Math.max(tail, hash2(i, f >> 1, e.seed) * grow), b = Math.min(grow, a + 0.3);
      mfxBolt(q, lerp(e.x0, e.x1, a), lerp(e.y0, e.y1, a) + (hash2(i, 3, e.seed) - 0.5) * 8, lerp(e.x0, e.x1, b), lerp(e.y0, e.y1, b) + (hash2(i, 4, f) - 0.5) * 10, FS_STORM, e.seed + f + i * 9, 1);
    }
  },
  // the cut left on what he went through: a white line on the slant, then it catches and burns along its length, arcs
  // crackling off it, and flickers out
  fsCutLine(q, e, u, dt, t) {
    const a = e.ang * D2R, cx = Math.cos(a), cy = Math.sin(a), L = e.len, f = Math.floor(dt * 30);
    if (dt < 0.1) {
      const grow = clamp(dt / 0.04, 0, 1);
      for (let i = -L / 2; i <= -L / 2 + L * grow; i++) { q.fillStyle = '#ffffff'; q.fillRect(Math.round(e.x + cx * i), Math.round(e.y + cy * i), 2, 1); q.fillStyle = EMB[4]; q.fillRect(Math.round(e.x + cx * i), Math.round(e.y + cy * i) + 1, 2, 1); }
      return;
    }
    const k = 1 - u;
    skBlaze(q, Math.round(e.x - L / 2 - 8), Math.round(e.y - Math.abs(cy) * L / 2 - 30), L + 16, Math.round(Math.abs(cy) * L + 40), (x, y) => {
      const s = clamp((x - e.x) * cx + (y - e.y) * cy, -L / 2, L / 2), d = Math.hypot(x - (e.x + cx * s), y - (e.y + cy * s));
      return d < 2.5 ? k * 1.2 * (1 - d / 2.5) * (1 - Math.abs(s) / (L / 2) * 0.6) : 0;
    }, { len: 10 + 14 * k, seed: e.seed, t, wisp: 0.9 });
    if (u < 0.7 && f % 3 !== 2) { const s0 = (hash2(f, 1, e.seed) - 0.5) * L; mfxBolt(q, e.x + cx * s0, e.y + cy * s0, e.x + cx * s0 + (hash2(f, 2, e.seed) - 0.5) * 16, e.y + cy * s0 - 4 - hash2(f, 3, e.seed) * 10, FS_STORM, e.seed + f, 1); }
  },
  // fire left behind him as he goes up: a short tail of flame off his body, embers falling from it
  fsTrail(q, e, u, dt, t) {
    const v = e.v; if (!v || !v.p) return;
    const x = v.x, y = v.y + (v.lift || 0), k = 1 - u;
    skBlaze(q, x - 14, y - 30, 28, 60, (px, py) => { const d = Math.hypot((px - x) / 6, (py - y + 14) / 14); return d < 1 ? k * (1 - d) * 1.2 : 0; }, { len: 22 * k + 6, seed: e.seed, t, wind: 0, wisp: 0.7 });
    for (let i = 0; i < 8; i++) { const ph = (dt * 2 + hash2(i, 1, e.seed)) % 1; q.fillStyle = ph < 0.3 ? EMB[4] : EMB[2]; q.fillRect(Math.round(x + (hash2(i, 2, e.seed) - 0.5) * 16), Math.round(y + ph * 40), 1, 1); }
  },
  // FIRESTORM (plan 43): his fire and her storm made into one thing. The fire climbs out of the floor into a spinning
  // column, wide at the foot, narrow at the waist, spreading again under her clouds; bright bands wind up round it,
  // and her lightning is wound round the outside, passing behind it and in front. At the end it comes away from the
  // floor and is drawn up into the cloud. One body of flame (skBlaze).
  fsTwister(q, e, u, dt, t) {
    const up = easeOut(clamp(dt / 0.24, 0, 1)), lift = easeIn(clamp((dt - 0.85) / 0.8, 0, 1)), thin = 1 - 0.45 * lift, H = e.H;
    const wAt = h => (27 + 58 * Math.pow(1 - h, 3) * (1 - 0.5 * clamp(dt / 0.7, 0, 1)) + 58 * h * h) * thin, cAt = h => e.x + Math.sin(h * 4.2 - dt * 7) * 15 * h * (1 + lift);
    const foot = 118 * easeOut(clamp(dt / 0.3, 0, 1)), fk = 1 - clamp((dt - 0.35) / 0.55, 0, 1), fh = foot * 0.2;
    // her lightning, wound round it: the half behind, then (after the fire) the half in front
    const wind = side => {
      if (dt < 0.1 || lift > 0.9) return;
      const f = Math.floor(dt * 24);
      for (let n = 0; n < 2; n++) {
        let px = null, py = 0;
        for (let h = lift; h <= up; h += 0.022) {
          const ph = h * 15 + n * Math.PI - dt * 13, front = Math.cos(ph) > -0.12, i = Math.round(h * 46);
          const x = cAt(h) + Math.sin(ph) * (wAt(h) * 1.12 + 5) + (hash2(i, f + n, e.seed) - 0.5) * 7, y = e.y - h * H + Math.cos(ph) * 4 + (hash2(i, f + n, e.seed + 3) - 0.5) * 5;
          if (px != null && front === side) {
            const L = Math.max(1, Math.ceil(Math.max(Math.abs(x - px), Math.abs(y - py))));
            for (let s = 0; s <= L; s++) {
              const X = Math.round(lerp(px, x, s / L)), Y = Math.round(lerp(py, y, s / L));
              if (side) { q.fillStyle = FS_STORM[1]; q.fillRect(X - 1, Y - 1, 3, 3); q.fillStyle = '#ffffff'; q.fillRect(X, Y, 2, 1); }
              else { q.fillStyle = FS_STORM[1]; q.fillRect(X, Y, 2, 2); q.fillStyle = FS_STORM[2]; q.fillRect(X, Y, 1, 1); }
            }
          }
          px = x; py = y;
        }
      }
    };
    wind(false);
    const W = 260, x0 = Math.round(e.x - W / 2), y0 = Math.round(e.y - H - 26), HH = H + 26 + 30;
    skBlaze(q, x0, y0, W, HH, (x, y) => {
      let v = 0;
      // the foot: fire racing out over the floor, round like the floor is
      const fd = fk > 0 ? Math.hypot((x - e.x) / (foot + 1), (y - e.y) / (fh + 1)) : 2;
      if (fd < 1 && fd > 0.3) { const sw = Math.floor((Math.atan2((y - e.y) * 5, x - e.x) + fd * 2.4 - dt * 5) * 3.2); v = fk * fd * (0.3 + 0.62 * hash2(sw, 3, e.seed)) * (1 - clamp((fd - 0.8) / 0.2, 0, 1) * 0.7); }          // arms of fire swept round, not a plate
      const h = (e.y - y) / H;
      if (h > up || h < lift * 1.02 || h < -0.03) return v;
      const rq = h * 15 + (x < cAt(h) ? 0 : 40) - dt * 12, ri = Math.floor(rq), rg = lerp(hash2(ri, 1, e.seed), hash2(ri + 1, 1, e.seed), smooth(rq - ri)), w = wAt(clamp(h, 0, 1)) * (0.74 + 0.5 * rg), d = (x - cAt(h)) / w;          // ragged down both sides
      if (d < -1 || d > 1) return v;
      // bands winding up round it, leaning across its face the way a thread does on a screw
      const b = clamp(0.5 + 0.34 * Math.sin(h * 19 - dt * 17 + Math.asin(d) * 1.5) + 0.3 * Math.sin(h * 43 - dt * 25 + Math.asin(d) * 2.6 + 1), 0, 1), end = Math.min(1, (up - h) * 9 + 0.35) * Math.min(1, (h - lift) * 8 + (lift > 0 ? 0.2 : 1));
      return Math.max(v, (0.34 + (dt < 0.4 ? 0.36 : 0.5) * b * b) * (1 - 0.5 * d * d * d * d) * end * (1 - 0.25 * lift));
    }, { len: 19, seed: e.seed, t, wind: 0, wisp: 0.7 });
    wind(true);
  },
  // his strike from the sky going off: a dome of fire thrown up from the spot, roaring out to R and up, then burning
  // down from the edges in; lightning crawling over it while it lasts
  fsBlast(q, e, u, dt, t) {
    const R = e.R * easeOut(clamp(dt / 0.28, 0, 1)), k = u < 0.2 ? 1 : 1 - (u - 0.2) / 0.8, hollow = clamp((dt - 0.2) / 0.6, 0, 0.8);
    if (k <= 0) return;
    const W = Math.round(R * 2 + 50), H = Math.round(R * 1.1 + 130), x0 = Math.round(e.x - W / 2), y0 = Math.round(e.y - H + 10);
    skBlaze(q, x0, y0, W, H, (x, y) => {
      const an = Math.atan2(e.y - y, x - e.x), rag = 0.78 + 0.32 * hash2(Math.floor(an * 7 + 20), Math.floor(dt * 8), e.seed);
      const d = Math.hypot((x - e.x) / (R * rag), (y - e.y) / (R * 0.62 * rag));
      if (d > 1 || y > e.y + 6) return 0;
      return k * 1.4 * (d > hollow ? 1 - (d - hollow) / (1 - hollow + 0.01) * 0.6 : 0.3);
    }, { len: 26 + 50 * k, seed: e.seed, t, wind: 0, wisp: 0.6 });
    const f = Math.floor(dt * 15);
    if (u < 0.6) for (let i = 0; i < 4; i++) { const an = -hash2(i, f, e.seed) * Math.PI, r = R * (0.5 + 0.4 * hash2(i, f + 1, e.seed)); mfxBolt(q, e.x, e.y - 6, e.x + Math.cos(an) * r, e.y + Math.sin(an) * r * 0.55, FS_STORM, e.seed + f * 7 + i, 1); }
  },
  // smoke rolling up off the spot as the fire dies: one dark body, lit from under by the embers
  fsSmoke(q, e, u, dt, t) {
    if (!PF_SMOKE) return;
    const k = u < 0.3 ? u / 0.3 : 1 - (u - 0.3) / 0.7, W = Math.round(e.w + 40), H = 120;
    skBlaze(q, Math.round(e.x - W / 2), Math.round(e.y - H), W, H, (x, y) => {
      const d = Math.abs(x - e.x) / (e.w / 2);
      return d < 1 && y > e.y - 14 ? k * 0.9 * (1 - d * d) : 0;
    }, { len: 50 + 40 * u, seed: e.seed, t, wind: 0.06, wisp: 0.4, pal: PF_SMOKE });
  },
  // a ball of her lightning gathering in the cloud over him before it comes down: growing, arcs lashing off it
  fsOrb(q, e, u, dt) {
    const r = 3 + 15 * easeIn(u), f = Math.floor(dt * 30);
    mfxQuarter(q, 0.5);
    for (let y = -r * 1.6; y <= r * 1.6; y++) { const w = Math.sqrt(Math.max(0, r * r * 2.56 - y * y)); mfxRow(q, e.x - w, e.x + w, e.y + y, FS_STORM[1]); }
    q.globalAlpha = 1;
    for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y); mfxRow(q, e.x - w, e.x + w, e.y + y, Math.abs(y) < r * 0.5 ? FS_STORM[4] : FS_STORM[3]); }
    for (let i = 0; i < 2 + Math.round(4 * u); i++) {
      if (hash2(i, f >> 1, e.seed) < 0.3) continue;
      const an = hash2(i, f, e.seed) * TAU, L = r + 10 + 30 * u * hash2(f, i, e.seed);
      mfxBolt(q, e.x, e.y, e.x + Math.cos(an) * L, e.y + Math.sin(an) * L * 0.6, FS_STORM, e.seed + f * 5 + i, 1);
    }
  },
});
