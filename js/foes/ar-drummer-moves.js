'use strict';
// THE STORM DRUMMER (docs/plan/87-arena-stone-fire-sky.md 3.4, Sky, round 4): moves, rule and mind (data and engine only). The place: js/fields-arena-drums.js. Him: ar-drummer.js, the drums and the thunder: ar-drummer-fx.js, tells and sounds: ar-drummer-hooks.js. Names start with drm.
//
// Five drums as big as houses, standing in the clouds at five different distances, and a man running along the top of them.
//
// THE RULE: THE FLASH SHOWS YOU WHO. THE THUNDER IS WHAT HITS YOU, and the farther away the drum, the longer it takes (DRM_DT). Those five never change.
//  - on his first turn he plays the far one at nobody, so there's one you can count along with;
//  - a drum he's just hit goes on ringing till his next turn (him.drmR), and you can aim at it instead of him. Whatever you do to it counts as done to him, but it comes back as thunder: DRM_MUL times as much, and later the farther away it is. The two nearest get to him right after your attack, the next two as the next turn starts, the far one as his own does;
//  - one drum a round, and swords only reach the two nearest;
//  - his second half: the drums roll on to new places, and now he plays the far one first (drmFar): the second flash's thunder gets to you before the first one's.
//
//   drmFirst  Listen               the far one, at nobody
//   drmDown   Downbeat             one drum, once
//   drmNear   Near and Far         the nearest and the farthest
//   drmFive   All Five             he runs across every one of them
//   drmGuard  On Your Guard        down among you, on your sword
//   drmRoll   Rolling Drum         one of them kicked loose, and him on top of it
//   drmTurn   THE STORM TURNS ROUND   the half · drmFar The Far One First (second half) · drmCount his big move · drmUnder The One Under You (after it)
//
// a.sf.st says what the pictures need: { id, Q: [{ k: which drum, 0 the nearest (-1: the one under you), at: the flash, T: the thunder, who, spot }], T, who }. Its clock is the attack's own (arS)
const DRM_DT = [0.6, 0.9, 1.2, 1.5, 1.8], DRM_MUL = [1.2, 1.3, 1.45, 1.6, 1.8], DRM_REACH = 2, DRM_X = 452;
// where the five places are: [x, y of the cloud it stands on, how big round]. (The painter needs them too: js/fields-arena-drums.js has the same ones as DRUM_AT)
const DRM_AT = [[560, 306, 56], [400, 231, 36], [328, 196, 25], [282, 176, 17], [246, 162, 12]];
const DRM_BT = {
  drmDown: [1.0, 1.35, 1.6], drmNear: [[1.0, 1.3], [1.35, 1.6], [1.0, 1.75]], drmFive: [[1.0, 1.2, 1.4, 1.6, 1.8], [1.0, 1.2, 1.4, 1.95, 2.15], [1.3, 1.5, 1.9, 2.1, 2.3]],
  drmGuard: [[1.0, 1.45, 2.1], [1.0, 1.45, 2.45], [1.35, 1.8, 2.45]], drmRoll: [[1.5, 2.0, 2.5], [1.5, 2.0, 2.85], [1.85, 2.35, 2.85]],
  drmFar: [[4, 1.0, 0, 1.6], [4, 1.0, 1, 1.4], [3, 1.0, 0, 1.35], [4, 1.35, 0, 1.95]], drmUnder: [1.7, 2.1],
};
// what the first turn and the half do. at: the flash, spot: where on the empty cloud it comes down
const DRM_ONE = { at: 1.5, spot: [352, 300], end: 4.3 }, DRM_HALF = { call: 0.5, roll: 0.95, still: 3.5, at: [4.3, 4.9], spot: [[352, 306], [376, 272]], end: 7.1 };
// COUNT THE SECONDS. sit: he sits down on the middle one · dark · faint: the flash at the edge of the world, rum: when you hear it · then the flashes, and which drum · rise: he gets up and goes to the near one · up: off it, into the sky · top: as high as he gets
const DRM_ULT = { sit: 0.95, dark: 1.2, faint: 1.7, rum: 5.2, at: [5.8, 8.5, 9.0, 11.3, 11.8, 13.3], k: [4, 3, 3, 1, 1, 0], rise: 12.75, up: 13.45, top: 14.95, T: 15.6, end: 3.4 };
const drmIs = u => !!u && u.kind === 'arDrummer', drmHim = F => F && F.units.find(drmIs), drmSkins = F => F.units.filter(u => u.kind === 'arDrum').sort((p, q) => p.drmK - q.drmK);
// ---------------------------------------------------------------- the moves
const drmSet = (F, a, L, Q, st, o) => { const u = a.actor; L = L.filter(Boolean); sfkSet(F, a, [[0.4, 'idle', 0.3]], L, Object.assign({ P: [[0, u.x, 0]], fl: [[0, 1]], home: { at: 0.2, dur: 0.3 }, st: Object.assign({ Q: Q || [], T: L.map(b => b.L - a.t0), who: L.map(b => b.tgt) }, st) }, o)); };
const drmQ = (k, at, who, o) => Object.assign({ k, at, T: at + DRM_DT[k], who }, o), drmHit = (a, q, i, o) => sfkB(a, q.T, q.who, Object.assign({ wt: 10, str: 1, ranged: true, el: 'storm', drQ: i }, o));
function drmDownPlan(F, a) {
  const m = a.actor.mem, L = [0, 1, 2, 3, 4].filter(k => k !== m.drK), k = F.drmTry ?? L[Math.floor(F.rng() * L.length)]; m.drK = k; const Q = [drmQ(k, jgBeat(F, a, DRM_BT.drmDown), sfkOne(a))]; drmSet(F, a, [drmHit(a, Q[0], 0, { wt: 14, str: 1.22, big: true })], Q, { id: 'down' });
}
// two different ones of you if there are two
const drmTwo = (F, a) => { const W = jgWho(F, a, 2); if (W[1] === W[0]) { const o = arLine(F).filter(h => h !== W[0]); if (o.length) W[1] = o[Math.floor(F.rng() * o.length)]; } return W; };
function drmNearPlan(F, a) { const t = jgBeat(F, a, DRM_BT.drmNear), W = drmTwo(F, a), Q = [drmQ(0, t[0], W[0]), drmQ(4, t[1], W[1])]; drmSet(F, a, Q.map((q, i) => drmHit(a, q, i, { wt: 11, str: 1, big: true })), Q, { id: 'near' }); }
function drmFivePlan(F, a) { const t = jgBeat(F, a, DRM_BT.drmFive), W = jgWho(F, a, 5), Q = t.map((x, i) => drmQ(i, x, W[i])); drmSet(F, a, Q.map((q, i) => drmHit(a, q, i, { wt: 7, str: 0.78 })), Q, { id: 'five' }); }
function drmGuardPlan(F, a) { const T = jgBeat(F, a, DRM_BT.drmGuard), g = sfkOne(a); drmSet(F, a, T.map((t, i) => sfkB(a, t, g, { wt: i > 1 ? 12 : 8, str: i > 1 ? 1.06 : 0.98, big: i > 1, el: 'storm', drG: i })), [], { id: 'guard' }); }
function drmRollPlan(F, a) { const T = jgBeat(F, a, DRM_BT.drmRoll); drmSet(F, a, arEach(F, a, T, true, i => ({ wt: 10, str: 1, big: true, drR: i })), [], { id: 'roll' }); }
// the far one's struck first, and the near one's gets there first
function drmFarPlan(F, a) { const [k0, t0, k1, t1] = jgBeat(F, a, DRM_BT.drmFar), W = drmTwo(F, a), Q = [drmQ(k1, t1, W[0]), drmQ(k0, t0, W[1])]; drmSet(F, a, Q.map((q, i) => drmHit(a, q, i, { wt: 11, str: 1, big: true })), Q, { id: 'far' }); }
function drmUnderPlan(F, a) { const T = jgBeat(F, a, DRM_BT.drmUnder); drmSet(F, a, rfeAll(F, a, T, { wt: 14, str: 1.2, big: true, el: 'storm', drU: true }), [{ k: -1, at: T, T, who: null }], { id: 'under' }); }
function drmCountPlan(F, a) {
  const C = DRM_ULT, W = jgWho(F, a, 6); for (const [i, j] of [[1, 2], [3, 4]]) if (W[i] === W[j]) { const o = arLine(F).filter(h => h !== W[i]); if (o.length) W[j] = o[Math.floor(F.rng() * o.length)]; }
  const Q = C.k.map((k, i) => drmQ(k, C.at[i], W[i])); drmSet(F, a, Q.map((q, i) => drmHit(a, q, i, { wt: 9, str: 0.76 })).concat(rfeAll(F, a, C.T, { wt: 18, str: 1.24, big: true, el: 'storm', drZ: true })), Q.concat({ k: -1, at: C.T, T: C.T, who: null }), { id: 'count' });
}
const drmBare = (name, end, id, Q) => ({ name, who: 'arDrummer', ranged: true, delay: 0.9, bare: true, noCounter: true, camTall: 270, prep: (F, a) => { const u = a.actor; a.sf = { P: [[0, u.x, 0]], fl: [[0, 1]], K: [], home: { at: 0.2, dur: 0.3 }, st: { id, T: [], who: [], Q } }; }, lead: [], blows: [], tail: [], end });
const drmM = (name, plan, o) => Object.assign({ name, who: 'arDrummer', ranged: true, delay: 0.9, camTall: 270, prep: (F, a) => { plan(F, a); mrtAfter(a); }, lead: [], blows: RFE_B1, tail: [], end: 1.4 }, o);
// ---------------------------------------------------------------- the drums as something you can aim at
// Each is a unit of its own that never has a turn. It's only there (not down) while it rings, and `off`, so nothing that hits everybody hits it. What it's made of is his: his marks, his statuses, his health
const DRM_HIS = ['marks', 'fx', 'bleed', 'slow', 'haste', 'exposed', 'plates', 'broken', 'arOpen', 'hpMax', 'markMax', 'brace', 'ward'];
function drmTie(d, h) {
  for (const k of DRM_HIS) Object.defineProperty(d, k, { configurable: true, enumerable: false, get: () => h[k], set: v => { if (k !== 'broken' && k !== 'hpMax') h[k] = v; } });
  Object.defineProperty(d, 'hp', { configurable: true, enumerable: true, get: () => h.hp, set: () => {} }); d.st = h.st; d.stag = 0; d.stagMax = 1e9; d.passive = d.off = true; d.next = 1e9; d.down = true; d.drmOf = h.id; d.drmB = 0;
}
const drmQuiet = F => { for (const d of drmSkins(F)) d.down = true; };
// the ones that go on ringing after an attack
function drmRing(F, u, L) { const R = [...new Set(L)].filter(k => k >= 0).sort(); u.drmR = R; u.drmDone = false; for (const d of drmSkins(F)) { d.down = u.down || !R.includes(d.drmK); d.stag = 0; } if (R.length) fightEmit(F, 'drmRing', { unit: u, ks: R }); }
// can whoever's up hit this one with this
const drmFar_ = m => arNear(m), drmAble = (F, m, d) => { const h = drmHim(F); return !!h && !h.down && !h.drmDone && !d.down && !!m && !m.ally && !m.all && !m.hops && !m.party && !(m.blows || []).some(b => b.all) && m.spread !== 'row' && (!drmFar_(m) || d.drmK < DRM_REACH); };
// what's been put into it comes back at him. n: how much
function drmLand(F, q) {
  const u = drmHim(F); if (!u || u.down || F.over) return; const dmg = Math.max(1, Math.round(q.n * DRM_MUL[q.k])), hp0 = u.hp; fightHurt(F, u, dmg); F.stats.dealt += Math.max(0, hp0 - u.hp); if (u.stagMax && !u.broken && !u.down) u.stag = Math.min(u.stagMax - 1, u.stag + q.s * DRM_MUL[q.k]);
  fightEmit(F, 'drmHit', { unit: u, k: q.k, dmg, from: q.from }); if (u.down) { drmQuiet(F); arFell(F, u); }
}
// ---------------------------------------------------------------- his mind
function drmNext(F, u) {
  const m = u.mem, h = !!u.arHalf; if (!h && !m.drMet) { m.drMet = true; return sfkSay(u, 'drmFirst'); } if (h && !m.drNew) { m.drNew = true; return sfkSay(u, 'drmFar'); }
  return sfkPick(F, u, [['drmDown', 3], ['drmNear', h ? 1.4 : 3], ['drmFive', 2.8], ['drmGuard', 2.5], ['drmRoll', 2.4], ['drmFar', h ? 3.2 : 0], ['drmUnder', u.drmBare ? 2 : 0]]);
}
{
  const load = () => {
    Object.assign(MOVES, {
      drmFirst: drmBare('Listen', DRM_ONE.end, 'first', [{ k: 4, at: DRM_ONE.at, T: DRM_ONE.at + DRM_DT[4], who: null, spot: DRM_ONE.spot }]), drmTurn: drmBare('THE STORM TURNS ROUND', DRM_HALF.end, 'turn', [4, 0].map((k, i) => ({ k, at: DRM_HALF.at[i], T: DRM_HALF.at[i] + DRM_DT[k], who: null, spot: DRM_HALF.spot[i] }))),
      drmDown: drmM('Downbeat', drmDownPlan), drmNear: drmM('Near and Far', drmNearPlan, RFE_ROW), drmFive: drmM('All Five', drmFivePlan, RFE_ROW), drmGuard: drmM('On Your Guard', drmGuardPlan, { end: 1.75 }), drmRoll: drmM('Rolling Drum', drmRollPlan, { spread: 'row', end: 1.9 }),
      drmFar: drmM('The Far One First', drmFarPlan, RFE_ROW), drmUnder: drmM('The One Under You', drmUnderPlan, { spread: 'row', end: 1.6 }), drmCount: drmM('COUNT THE SECONDS', drmCountPlan, Object.assign({}, RFE_ROW, { delay: 1.2, end: DRM_ULT.end })),
    });
    arEnemy('arDrummer', {
      name: 'The Storm Drummer', hp: 96000, str: 97, spd: 40, pace: [1, 1, 1.85, 2.8], def: 22, res: 22, stagger: 96, weak: ['earth'], resist: ['storm'], x: DRM_X, half: 'drmTurn', big: 'drmCount', late: ['drmFar', 'drmUnder', 'drmCount'],
      moves: ['drmDown', 'drmNear', 'drmFive', 'drmGuard', 'drmRoll', 'drmFar', 'drmUnder', 'drmCount'], drill: ['drmDown', 'drmNear', 'drmFive', 'drmGuard', 'drmRoll', 'drmFar', 'drmUnder', 'drmCount'],
      say: 'The flash shows the target. The thunder is the hit, and it takes longer from a drum farther away. A drum he just hit keeps ringing. Attack that drum to send its thunder back at him.',
      ai: drmNext, set: (F, u, id) => { u.mem.drMet = true; if (id === 'drmUnder') u.drmBare = true; },
      start: (F, u) => { u.drmR = []; u.drmDone = false; drmQuiet(F); },
      end: (F, u, a) => { const M = a.sf && a.sf.st; if (a.id === 'drmCount') { u.drmBare = true; fightEmit(F, 'drmBare', { unit: u }); } if (M && /^drm/.test(a.id)) drmRing(F, u, M.Q.map(q => q.k)); },
      stat: (F, u, add) => { if ((u.drmR || []).length && !u.drmDone) add('drmRing', u.drmR.length); },
    });
    KITS.arDrummer.arCard = 'low';
    KITS.arDrum = { name: 'A ringing drum', art: 'arDrum', thing: true, hp: 1e6, stats: Object.assign({}, KITS.arDrummer.stats), stagger: 0, passive: true, noScale: true, weak: KITS.arDrummer.weak, resist: KITS.arDrummer.resist, immune: KITS.arDrummer.immune.slice(), pulNo: true, trNo: true, hvNo: true, moves: [], ai: () => null };
    const mf0 = makeFight; makeFight = function (def, o) {
      let d = def; if ((def.enemies || []).some(e => e.kind === 'arDrummer') && !def.enemies.some(e => e.kind === 'arDrum')) d = Object.assign({}, def, { enemies: def.enemies.concat(DRM_AT.map(p => ({ kind: 'arDrum', x: p[0], y: p[1] }))) });
      const F = mf0.call(this, d, o), h = drmHim(F); if (!h) return F; F.drmTry = def.drmTry; let k = 0; for (const u of F.units) if (u.kind === 'arDrum') { u.drmK = k++; drmTie(u, h); } h.drmR = [];
      const ch0 = F.choose; F.choose = c => { const t = c && F.units[c.target]; if (t && t.kind === 'arDrum') { const u = F.turn, m = MOVES[c.cmd === 'attack' ? kitBasic(u) : c.cmd === 'ult' ? KITS[u.kind].ult : c.move]; if (!drmAble(F, m, t)) return false; } return ch0(c); };
      return F;
    };
    const fh0 = fightHurt; fightHurt = function (F, u, dmg) { if (u.kind === 'arDrum') { if (dmg > 0) u.drmB += dmg; return; } const r = fh0.apply(this, arguments); if (drmIs(u) && u.down) drmQuiet(F); return r; };
    const fs0 = fightStart; fightStart = function (F, u, id, t) { const r = fs0.apply(this, arguments), a = F.act; if (a && t && t.kind === 'arDrum' && u.side === 'hero') { const h = drmHim(F); a.drmD = t; t.drmB = 0; t.stag = 0; h.drmDone = true; } return r; };
    // the attack on it is over: off it goes, or it waits for the turn it comes with
    const fu0 = fightUpdate; fightUpdate = function (F) {
      const r = fu0.apply(this, arguments), a = F.act; if (a && a.drmD && a.done && !a.drmOff && !F.over) {
        const d = a.drmD, h = drmHim(F), q = { k: d.drmK, n: d.drmB, s: d.stag, from: a.actor }; a.drmOff = true; for (const x of drmSkins(F)) if (x !== d) x.down = true;
        if (q.n > 0 && h && !h.down) { fightEmit(F, 'drmStruck', { unit: h, k: q.k, from: a.actor }); if (q.k < 2) { const T = F.t + DRM_DT[q.k]; a.endT = Math.max(a.endT || 0, T + 0.45); fightEmit(F, 'drmBack', { unit: h, k: q.k, t0: F.t, T }); se5Due(F, T, () => drmLand(F, q)); } else F.drmQ = q; }
      } return r;
    };
    const fe0 = fightEndAction; fightEndAction = function (F) { const a = F.act, d = a && a.drmD, r = fe0.apply(this, arguments); if (d) { d.down = true; d.drmB = 0; if (typeof Menu !== 'undefined' && drmHim(F)) Menu.lastTarget = drmHim(F).id; } return r; };
    // it gets there: a moment of its own as a turn starts
    TURN_STEPS.push((F, u) => { const q = F.drmQ, h = q && drmHim(F); if (!q || (q.k > 3 && u !== h)) return; F.drmQ = null; if (!h || h.down) return; const T = F.t + 0.85; F.fxHold = 1.35; fightEmit(F, 'drmBack', { unit: h, k: q.k, t0: F.t, T, late: true }); se5Due(F, T, () => drmLand(F, q)); });
    // auto-battle: the same attack on a drum is worth what it does more
    if (typeof autoOptions === 'function') { const ao0 = autoOptions; autoOptions = function (F) { const L = ao0.apply(this, arguments), h = drmHim(F); if (!h || h.down || h.drmDone || !(h.drmR || []).length) return L; const D = drmSkins(F).filter(d => !d.down), add = []; for (const o of L) { if (o.target !== h.id || !(o.v > 0)) continue; const m = MOVES[o.move || (o.cmd === 'attack' ? kitBasic(F.turn) : o.cmd === 'ult' ? KITS[F.turn.kind].ult : '')]; for (const d of D) if (drmAble(F, m, d)) add.push(Object.assign({}, o, { target: d.id, v: o.v * DRM_MUL[d.drmK] })); } return add.length ? L.concat(add).sort((p, q) => q.v - p.v) : L; }; }
    if (typeof dropsFor === 'function') { const df0 = dropsFor; dropsFor = function (r, units, ...rest) { return df0(r, units.filter(u => u.kind !== 'arDrum'), ...rest); }; }
    if (typeof Menu !== 'undefined') { const fo0 = Menu.foes; Menu.foes = function () { const L = fo0.apply(this, arguments), F = App.F, h = F && drmHim(F); if (!h || h.down || this.mode !== 'target' || !this.pick || !this.pick.move || this.pick.move.ally) return L; const D = drmSkins(F).filter(d => drmAble(F, this.pick.move, d)); return D.length ? L.concat(D).sort((p, q) => p.x - q.x || p.y - q.y) : L; }; }
    arFights('arDrummer', 'ardrums'); FIGHTS.arDrummerFar = Object.assign({}, FIGHTS.arDrummerAct, { drmTry: 4 });
    sfkGloss([{ id: 'drmRing', name: 'Still Ringing', icon: 'drmRing', short: 'Attack a ringing drum to send its thunder back at him.', full: 'The drums he just hit keep ringing until his next turn. An attack aimed at a ringing drum comes back at him as thunder. The nearest drum does 20% more damage and the farthest 80% more, but thunder from a farther drum takes longer. Only one drum can be used each round. Swords only reach the two nearest drums.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
