'use strict';
// THE ONE WHO FELL (docs/plan/88-arena-salt-glass-last.md 4.3), round 3 of Salt: the rules. How it looks: ar-fell*.js, the place: js/fields-arena-street.js. The old one: js/foes/onefell-moves.js.
//
// IT'S YOU, FROM THE RUNS YOU LOST. ArenaBook keeps the three that got furthest (Arena.mourn). It has three lives on one bar and each is one of them, the best one last:
// that run's skills and its ultimate, with the gaps you press yourself, its boons on the plate, and whatever ended it. Fewer than three lost: the Arena's ready-made runs fill up.
//
// ITS RULE: block a move of its clean once, and every time it tries that one again, in any of its lives, your counter does double (u.fwnKnow). Every run has Three Cuts.
//
//   fwnChain ... fwnFurn   your own skills and ultimates (FWN_OF): never closer than FWN_NEAR on one of you, six hits at most
//   fwnFirst   First Fall       down on one knee, and up out of it swinging
//   fwnHome    Carried Home     four embers go back to it through whoever's in the way. It heals for each one that isn't blocked
//   fwnFell    Where You Fell   the name of what ended that run, and a cut for each of its hits, with that attack's own gaps
//   fwnUp      Gets Up Again    at two thirds of its health: down, and up again as somebody else
//   fwnBig     IT DOESN'T GET UP ALONE   at one third: the fire under every door climbs onto it. From here the first cut of everything comes FWN_LATE later
//   fwnAll     EVERYBODY WHO DIDN'T MAKE IT   the big one: every run you ever lost comes down the street
//
// A plan is a.sf.st = M { id, from, T: the hits, who, tall, life, g, beat ... }. Everything the drawing needs is worked out from that.
const fwnIs = u => !!u && u.kind === 'arFell';
const FWN_NEAR = 0.42, FWN_GAP = 0.45, FWN_LATE = 0.5, FWN_STOP = 2 / 3, FWN_LAST = 1 / 3, FWN_HOMEX = 460, FWN_TALLX = 494;
// your skills. at: when its first cut comes (the last bit before it is always the same). all: for everybody at once. gap: instead of the ones you press, where that would be more than six. or: what they are, for the tools that haven't got the newer skills
const FWN_OF = {
  heroChain: { id: 'fwnChain', name: 'Three Cuts', at: [1.72, 2.12, 1.92] },
  quickSlash: { id: 'fwnQuick', name: 'Quick Slash', at: [1.5, 1.9] },
  risingEmber: { id: 'fwnRise', name: 'Rising Ember', at: [1.4, 1.75] },
  heartfire: { id: 'fwnHeart', name: 'Heartfire', at: [1.62, 2.02] },
  cinderWheel: { id: 'fwnWheel', name: 'Cinder Wheel', at: [1.85, 2.2], all: true },
  searBrand: { id: 'fwnBrand', name: 'Searing Brand', at: [1.6, 1.95] },
  blazingRush: { id: 'fwnRush', name: 'Blazing Rush', at: [1.35, 1.7] },
  phoenixSpiral: { id: 'fwnSpiral', name: 'Phoenix Spiral', at: [1.6, 1.95] },
  sunbreaker: { id: 'fwnSun', name: 'Sunbreaker', at: [2.3, 2.7], all: true },
  backdraft: { id: 'fwnBack', name: 'Backdraft', at: [1.5, 1.85], or: [0.5] },
  wildfire: { id: 'fwnRelay', name: 'Wildfire Relay', at: [1.5, 1.85], row: true, or: [0.44, 0.76] },
  firebreak: { id: 'fwnBreak', name: 'Firebreak', at: [1.6, 1.95], or: [0.75] },
  lastEmber: { id: 'fwnLast', name: 'Last Ember', at: [2.92, 2.7, 3.16], ult: true },
  twinEmbers: { id: 'fwnTwin', name: 'Twin Embers', at: [2.92, 2.7, 3.16], ult: true },
  furnace: { id: 'fwnFurn', name: 'Furnace Heart', at: [2.92, 2.7, 3.16], ult: true, gap: [0.43, 0.47, 0.85, 0.45, 0.8] },
};
const FWN_FROM = {}; for (const k in FWN_OF) FWN_FROM[FWN_OF[k].id] = k;
const FWN_SKILLS = Object.keys(FWN_OF).filter(k => k !== 'heroChain' && !FWN_OF[k].ult), FWN_ULTS = Object.keys(FWN_OF).filter(k => FWN_OF[k].ult);
const FWN_BT = {
  fwnFirst: [1.75, 2.1], fwnHome: [[1.5, 1.95, 2.4, 3.05], [1.5, 1.95, 2.7, 3.15], [1.5, 2.25, 2.7, 3.15]], fwnFell: [1.6, 2.0], fwnUp: [2.0, 2.35], fwnBig: [5.9],
  fwnAll: [5.6, 6.1, 6.6, 7.3, 7.8, 8.6, 9.1, 9.7, 12.2],
};
// the gaps between your own cuts, as you press them
function fwnGaps(id) {
  const O = FWN_OF[id]; if (O && O.gap) return O.gap; const m = MOVES[id]; if (!m) return (O && O.or) || []; const L = m.blows.filter(b => !b.beat && b.input === 'press').map(b => b.at).slice(0, 6), out = []; for (let i = 1; i < L.length; i++) out.push(Math.max(FWN_NEAR, Math.round((L[i] - L[i - 1]) * 100) / 100)); return out;
}
// the times of the attack that ended a run, from a fight nobody sees: up to five of them, FWN_GAP apart at least and 1.2 at most
const FWN_ENDED = {};
function fwnEnded(by) {
  if (!by || !MOVES[by.id]) return null; if (FWN_ENDED[by.id]) return FWN_ENDED[by.id]; let T = [];
  try { if (KITS[by.kind]) { const F = makeFight({ name: '', heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: by.kind, x: 456, y: FIGHT_Y }] }, { seed: 7 }), u = F.units.find(q => q.side === 'enemy'); fightStart(F, u, by.id, F.units[0]); if (F.act) T = F.act.blows.filter(b => b.input === 'guard').map(b => b.L - F.act.t0); } } catch (e) { T = []; }
  if (!T.length) T = MOVES[by.id].blows.filter(b => b.input === 'guard').map(b => b.at); T = [...new Set(T.map(t => Math.round(t * 100) / 100))].sort((a, b) => a - b);
  const G = []; for (let i = 1; i < T.length && G.length < 4; i++) if (T[i] - T[i - 1] > 0.12) G.push(clamp(Math.round((T[i] - T[i - 1]) * 100) / 100, FWN_GAP, 1.2)); while (by.n && G.length < Math.min(4, by.n - 1)) G.push(G[G.length - 1] || 0.6);
  return (FWN_ENDED[by.id] = { name: MOVES[by.id].name, gap: G });
}
// ---------------------------------------------------------------- whose lives they are
const FWN_FILL = ['stone', 'sky', 'last', 'fire', 'glass', 'salt'];
// one of the runs, small: { say: whose it is, boons, skills: ids of FWN_OF, ult, by }
function fwnRun(R, say, mine) {
  const A = R.arts && R.arts.hero ? R.arts.hero : R.arts || {}, sk = (A.skills || []).filter(id => FWN_SKILLS.includes(id)); for (const id of ['quickSlash', 'risingEmber', 'heartfire']) if (sk.length < 2 && !sk.includes(id)) sk.push(id);
  const who = e => (typeof boonWho === 'function' ? boonWho(e) : null), B = (R.boons || []).filter(e => typeof BOONS === 'undefined' || BOONS[typeof boonId === 'function' ? boonId(e) : e]).filter(e => !who(e) || who(e) === 'hero');
  return { say, mine: !!mine, boons: [...new Set(B.map(e => (typeof boonId === 'function' ? boonId(e) : e)))].slice(0, 8), skills: sk.slice(0, 4), ult: FWN_ULTS.includes(A.ult) ? A.ult : 'lastEmber', by: R.by || { id: 'fgForm', n: 4, kind: 'bearer' } };
}
function fwnRuns(def) {
  if (def && def.fwnRuns) return def.fwnRuns; const out = []; let L = []; try { L = typeof ArenaBook !== 'undefined' ? (ArenaBook.get().lost || []).slice(0, 3) : []; } catch (e) { L = []; }
  for (const R of L) out.push(fwnRun(R, 'Your run from ' + (typeof arDay === 'function' && R.when ? arDay(R.when) : 'before') + (R.area ? ', area ' + R.area : ''), true));
  const on = def && def.arena && def.arena.R; for (const id of FWN_FILL) { if (out.length >= 3) break; if (id === on) continue; let R = null; try { R = typeof ArenaReady !== 'undefined' && ArenaReady[id] ? ArenaReady[id].make() : null; } catch (e) { R = null; } if (R) out.push(fwnRun(R, 'The ' + R.name + ' run')); }
  while (out.length < 3) out.push(fwnRun({ arts: { skills: [['quickSlash', 'risingEmber'], ['searBrand', 'blazingRush', 'heartfire'], ['cinderWheel', 'phoenixSpiral', 'sunbreaker']][out.length], ult: FWN_ULTS[out.length % FWN_ULTS.length] }, by: [{ id: 'fgForm', n: 4, kind: 'bearer' }, { id: 'blkSwords', n: 4, kind: 'blackSun' }, { id: 'kprTen', n: 4, kind: 'keeper' }][out.length] }, 'A run that ended here'));
  return out.slice(0, 3).reverse();          // (the one that got furthest comes last)
}
const fwnNowRun = u => (u.fwnRuns || [])[u.fwnLife || 0] || null;

// ---------------------------------------------------------------- how hard each hits: a share of the weakest fighter's full health (tools/arena-dmg.js). FWN_K turns it into a blow's str
const FWN_K = 1.375, FWN_PCT = { one: 0.87, few: 0.73, row: 0.57, small: 0.545, last: 0.89, up: 0.87 };
function fwnTune(a, M) {
  const n = new Set(a.blows.map(b => Math.round(b.L * 200))).size, z = Math.max(...a.blows.map(b => b.L));
  for (const b of a.blows) { const k = M.id === 'fwnAll' ? (b.L > z - 0.01 ? FWN_PCT.last : FWN_PCT.small) : M.id === 'fwnUp' || M.id === 'fwnBig' ? FWN_PCT.up : n === 1 ? FWN_PCT.one : n <= 3 ? FWN_PCT.few + (b.L > z - 0.01 ? 0.03 : 0) : FWN_PCT.row + (b.L > z - 0.01 ? 0.03 : 0); b.def.str = FWN_K * k; b.def.mag = 0; }
}
const fwnSet = (F, a, M, L) => { const u = a.actor; M.tall = !!u.fwnTall; M.life = u.fwnLife || 0; M.at = { x: u.x, y: u.y }; fwnTune({ blows: L }, M); sfkSet(F, a, [], L, { st: M, P: [[0, u.x, 0]], fl: [[0, 1]] }); };
const FWN_LT = { wt: 7, str: 1 }, FWN_HV = { wt: 13, str: 1, big: true };
// what kind of cut each of yours is: a down, b back across, c the heavy one down, q flat, r up, s down from the air, t a thrust, w right round, x a cut in passing. (The shapes, the sounds and the tall one's arms go by it)
const FWN_CUT = { fwnChain: 'abc', fwnQuick: 'q', fwnRise: 'rs', fwnHeart: 't', fwnWheel: 'wr', fwnBrand: 'ar', fwnRush: 'qbr', fwnSpiral: 'bababs', fwnSun: 's', fwnBack: 'qs', fwnRelay: 'abs', fwnBreak: 'rs', fwnLast: 'babas', fwnTwin: 'bas', fwnFurn: 'qbabqs' };
function fwnSkillPlan(F, a) {
  const u = a.actor, from = FWN_FROM[a.id], O = FWN_OF[from], g = sfkOne(a), late = u.fwnTall ? FWN_LATE : 0, t1 = jgBeat(F, a, O.at) + late, T = [t1]; for (const d of fwnGaps(from)) T.push(Math.round((T[T.length - 1] + d) * 100) / 100);
  const C = FWN_CUT[a.id], n = T.length, D = i => Object.assign({ fw: C[i] || 'a' }, i === n - 1 ? FWN_HV : FWN_LT); let L, W;
  if (O.all) { L = []; T.forEach((t, i) => L.push(...rfeAll(F, a, t, D(i)))); W = F.living('hero'); }
  else if (O.row) { const [A, B] = jgWho(F, a, 2), E = B && B !== A ? B : F.living('hero').find(h => h !== A) || A; W = [A, A, E]; if (E !== A) T[2] = Math.max(T[2], T[1] + FWN_GAP); L = T.map((t, i) => sfkB(a, t, W[i] || A, D(i))); }
  else { W = T.map(() => g); L = T.map((t, i) => sfkB(a, t, g, D(i))); }
  fwnSet(F, a, { id: a.id, from, T, who: W, g, C }, L);
}
function fwnFirstPlan(F, a) { const g = sfkOne(a), t = jgBeat(F, a, FWN_BT.fwnFirst) + (a.actor.fwnTall ? FWN_LATE : 0); fwnSet(F, a, { id: a.id, T: [t], who: [g], g, C: 'c' }, [sfkB(a, t, g, Object.assign({ fw: 'c' }, FWN_HV))]); }
// (the embers are the same in all of its lives: it's only the cuts that get longer arms)
function fwnHomePlan(F, a) { const T = jgBeat(F, a, FWN_BT.fwnHome), W = jgWho(F, a, 4); fwnSet(F, a, { id: a.id, T, who: W, g: W[0], C: 'eeee' }, T.map((t, i) => sfkB(a, t, W[i], { fw: 'e', wt: i === 3 ? 8 : 5, str: 1, el: 'fire', big: i === 3 }))); }
function fwnFellPlan(F, a) {
  const u = a.actor, R = fwnNowRun(u), E = (R && fwnEnded(R.by)) || { name: 'the last thing you saw', gap: [0.6, 0.6] }, T = [jgBeat(F, a, FWN_BT.fwnFell) + (u.fwnTall ? FWN_LATE : 0)]; for (const d of E.gap) T.push(Math.round((T[T.length - 1] + d) * 100) / 100);
  const W = jgWho(F, a, T.length), C = 'abar'.slice(0, T.length - 1) + 'c'; fwnSet(F, a, { id: a.id, T, who: W, g: W[0], C, by: E.name }, T.map((t, i) => sfkB(a, t, W[i], Object.assign({ fw: C[i] }, i === T.length - 1 ? FWN_HV : FWN_LT))));
}
function fwnUpPlan(F, a) { const u = a.actor, t = jgBeat(F, a, FWN_BT.fwnUp); u.fwnLife = 1; fightEmit(F, 'fwnLife', { unit: u, n: 1 }); fwnSet(F, a, { id: a.id, T: [t], who: F.living('hero'), g: a.target, C: 'u' }, rfeAll(F, a, t, { fw: 'u', wt: 14, str: 1, el: 'fire' })); }
function fwnBigPlan(F, a) { const u = a.actor, t = FWN_BT.fwnBig[0]; fwnSet(F, a, { id: a.id, T: [t], who: F.living('hero'), g: a.target, C: 'v' }, rfeAll(F, a, t, { fw: 'v', wt: 16, str: 1, el: 'fire' })); u.fwnTall = true; a.sf.st.tall = true; }
function fwnAllPlan(F, a) {
  const T = FWN_BT.fwnAll, n = T.length - 1, W = jgWho(F, a, n), C = 'xaqbrsxc', L = W.map((h, i) => sfkB(a, T[i], h, { fw: C[i], fwN: i, wt: 6, str: 1 })).concat(rfeAll(F, a, T[n], { fw: 'z', wt: 18, str: 1 })); fwnSet(F, a, { id: a.id, T, who: W, g: W[0], C: C + 'z' }, L);
}

// ---------------------------------------------------------------- which one next
function fwnNext(F, u) {
  const m = u.mem, R = fwnNowRun(u), life = u.fwnLife || 0; if (m.life !== life) { m.life = life; m.in = 0; m.did = {}; } m.in++; const S = m.did, say = id => { S[id] = (S[id] || 0) + 1; return sfkSay(u, id); };
  if (!m.n) return say('fwnChain'); const mine = (R ? R.skills : ['quickSlash', 'risingEmber']).map(id => FWN_OF[id].id), ult = R && FWN_OF[R.ult] ? FWN_OF[R.ult].id : 'fwnLast';
  // its own three once in every life before any comes twice; that run's ultimate once, on its fourth turn
  if (m.in >= 4 && !S[ult]) return say(ult);
  const L = mine.map(id => [id, S[id] ? 0.55 : 1.5]).concat([['fwnChain', S.fwnChain ? 0.45 : 0.9], ['fwnFirst', S.fwnFirst ? 0.35 : 1.25], ['fwnHome', S.fwnHome ? 0.35 : 1.15], ['fwnFell', S.fwnFell ? 0.35 : 1.4]]);
  const id = sfkPick(F, u, L); S[id] = (S[id] || 0) + 1; return id;
}
{
  const load = () => {
    const P = { who: 'arfell', ranged: true, holdPc: true, delay: 1, camTall: 270, lead: [], blows: RFE_B1, tail: [], end: 1.6 }, X = (name, plan, o) => Object.assign({}, P, { name, prep: (F, a) => { plan(F, a); mrtAfter(a); } }, o), R = RFE_ROW, mv = {};
    for (const k in FWN_OF) { const O = FWN_OF[k]; mv[O.id] = X(O.name, fwnSkillPlan, Object.assign({}, O.all || O.row ? R : {}, O.ult ? { end: 1.9, delay: 1.1, fwUlt: true } : {})); }
    Object.assign(MOVES, mv, {
      fwnFirst: X('First Fall', fwnFirstPlan, { end: 1.6 }), fwnHome: X('Carried Home', fwnHomePlan, Object.assign({ end: 1.5 }, R)), fwnFell: X('Where You Fell', fwnFellPlan, Object.assign({ end: 1.7 }, R)),
      fwnUp: X('Gets Up Again', fwnUpPlan, Object.assign({ end: 1.9 }, R)), fwnBig: X("IT DOESN'T GET UP ALONE", fwnBigPlan, Object.assign({ end: 2.2 }, R)), fwnAll: X("EVERYBODY WHO DIDN'T MAKE IT", fwnAllPlan, Object.assign({ end: 3.4 }, R)),
    });
    const own = ['fwnFirst', 'fwnHome', 'fwnFell'], mine = Object.keys(FWN_OF).map(k => FWN_OF[k].id);
    // (AI) which of its hits heal it: the embers nobody blocked. Never past where that life began
    const heal = (F, u) => { const top = Math.round(u.hpMax * [1, FWN_STOP, FWN_LAST][u.fwnLife || 0]), n = Math.min(Math.max(0, top - u.hp), Math.round(u.hpMax * 0.012)); if (n > 0) { u.hp += n; fightEmit(F, 'heal', { unit: u, heal: n }); } };
    arEnemy('arFell', {
      name: 'The One Who Fell', hp: 88000, str: 115, spd: 40, def: 24, res: 24, stagger: 92, weak: ['water'], resist: ['fire'], x: FWN_HOMEX, y: 0, half: 'fwnBig', halfAt: FWN_LAST, big: 'fwnAll', bigAt: 0.12, late: ['fwnBig', 'fwnAll'],
      moves: ['fwnChain'].concat(mine.slice(1), own, ['fwnUp', 'fwnBig', 'fwnAll']), drill: ['fwnChain'].concat(mine.slice(1), own, ['fwnUp', 'fwnBig', 'fwnAll']),
      say: 'It uses the party\'s own skills. Once a skill is blocked or dodged clean, counters against that skill do double damage.',
      ai: (F, u) => { if (arDue(F, u) === 'fwn') return sfkSay(u, 'fwnUp'); return fwnNext(F, u); },
      floor: (F, u) => (u.fwnLife ? null : Math.ceil(u.hpMax * FWN_STOP)),
      setHalf: (F, u, quick) => { u.fwnLife = 2; if (quick) u.fwnTall = true; if (F.units.includes(u)) u.x = FWN_TALLX; fightEmit(F, 'fwnLife', { unit: u, n: 2, quick: !!quick }); },
      set: (F, u, id) => { if (id === 'fwnBig') u.fwnTall = false; if (id === 'fwnUp') u.fwnLife = 0; },
      start: (F, u, a) => { a.fwnTwo = !!(u.fwnKnow && u.fwnKnow[a.id]); if (a.fwnTwo) fightEmit(F, 'fwnTwo', { unit: u, act: a }); },
      hit: (F, u, a, b) => { if (a.id === 'fwnHome' && arThrough(b)) heal(F, u); },
      end: (F, u, a, r) => { if (!r.all || a.id === 'fwnBig' || a.id === 'fwnAll') return; const K = u.fwnKnow || (u.fwnKnow = {}); if (!K[a.id]) { K[a.id] = true; u.fwnKn = Object.keys(K).length; fightEmit(F, 'fwnKnow', { unit: u, n: u.fwnKn, id: a.id }); } },
      // (the only thing that hurts it on its own turn is a counter)
      dmg: (F, u, a) => (a && a.actor === u && a.fwnTwo ? 2 : 1),
      stat: (F, u, add) => { if (u.fwnKn) add('fwnKnow', u.fwnKn); },
      auto: (F, u, id, m, t) => { const f = u ? Math.max(0, t.hp - arFloor(F, t)) / t.hpMax : 1; return m && m.ult && f < 0.05 ? -30 : 0; },
    });
    KITS.arFell.arCard = 'low';
    // (from its last life: the first stop is behind it by then)
    const h0 = KITS.arFell.arHalf; KITS.arFell.arHalf = (F, u) => { u.fwnLife = 1; h0(F, u); };
    arFights('arFell', 'arstreet');
    // the first stop is another one of its moments: as soon as it's there, it's its turn
    const ad0 = arDue; arDue = function (F, u) { if (fwnIs(u) && !u.down && !u.fwnLife) return u.hp <= Math.ceil(u.hpMax * FWN_STOP) ? 'fwn' : null; return ad0.apply(this, arguments); };
    const mf0 = makeFight; makeFight = function (def) { const F = mf0.apply(this, arguments); for (const u of F.units) if (fwnIs(u)) { u.fwnLife = 0; u.fwnRuns = fwnRuns(def); } return F; };
    sfkGloss([{ id: 'fwnKnow', name: 'You Know This One', icon: 'fwnKnow', short: 'How many of its moves were blocked or dodged clean. Counters against them do double damage.', full: 'The number is how many of its moves were blocked or dodged clean from start to finish. Each time it uses one of those moves again, in any of its lives, the counter does double damage.' }]);
  };
  if (typeof sfkFights === 'function') load(); else (globalThis.SFK_WAIT = globalThis.SFK_WAIT || []).push(load);
}
