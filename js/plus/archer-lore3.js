'use strict';
// THE ARCHER'S LORE, ROUND FOUR: areas 3 to 6 (2026-12-30, docs/plan/105-study-moves-areas-3-to-6.md). Two enemies in each of those areas have something to teach her, and each of the eight does something none of her other moves do:
//   Deep Water      (area 3, the Diver's Pressure)               every one that lands makes the next on the same enemy hit harder
//   Sapling         (area 3, the Sword Planter's Plant)          Regen for the whole party
//   Oil and Fire    (area 4, the Oil Man's Light It)             three Burn stacks on one enemy
//   Side Door       (area 4, the Night Clerk's Which Floor?)     four hits that can't miss, and Confused
//   All I've Got    (area 5, the Clockwork's As Many As It's Got) uses all her Focus, an arrow for each
//   Prism Shot      (area 5, Iris's Split)                       every enemy, once with each of four elements
//   What Goes Up    (area 6, the Last Archer's One)              comes down when the enemy's next turn starts
//   Own Shadow      (area 6, Your Own Shadows' What You Did)     the enemy is hit with its own Strength
// Here: the numbers, the rules, the words, the icons. How they look: js/plus/tess-lore-g.js and -h.js. The monster that turns up after a Clean shot: js/plus/tess-lore-f.js.

const DEEP_MORE = 0.25, DEEP_MAX = 4;          // Deep Water: what each one adds to the next on the same enemy, and how many count
const UP_STR = 3.2, UP_TWO = 1.1;          // What Goes Up: the arrow, and the second one after a clean shot
const OWN_MAX = 2;          // Own Shadow: at most this many times her own Strength

{
  const N = (o = 0) => [[-0.7 + o, 'draw', 0.2], [-0.05, 'full', 0.55], [0, 'loose', 0.045, 'in'], [0.12, 'looseF', 0.08, 'out'], [0.4, 'settle', 0.2]], U = [[-0.7, 'drawUp', 0.2], [-0.05, 'fullUp', 0.55], [0, 'looseUp', 0.045, 'in'], [0.14, 'looseUpF', 0.08, 'out'], [0.4, 'settle', 0.2]];
  const LEAD = [[0.12, 'nock', 0.1]], TAIL = [[0.4, 'settle', 0.14], [0.64, 'idle', 0.2]], hold = (at, o, up) => Object.assign({ at, input: 'hold', wind: -0.72, sfx: 'draw', notch: 0.55, keys: up ? U : N() }, o), auto = (at, o) => Object.assign({ at, input: 'auto', from: 0, shaft: true, noEvade: true, keys: [] }, o);
  const M = (name, lore, o) => Object.assign({ name, who: 'archer', lore, ranged: true, kind: 'hold', noCut: true, lead: LEAD, tail: TAIL, end: 0.8 }, o);
  Object.assign(MOVES, {
    deepWater: M('Deep Water', 'diver', { cost: 2, delay: 1, el: 'water', dw: true, hint: 'Crush one enemy under deep water.', note: 'Time the release to make the next Deep Water on that enemy hit 25% harder, up to double.',
      blows: [hold(1.25, { wt: 4, str: 0.45, shaft: true, deep: 1 }), auto(2.45, { wt: 10, str: 1.4, deep: 2, tones: ['#eafcff', '#7fd4e6', '#2b7fa6', '#0e3a5c'] })] }),
    sapling: M('Sapling', 'swordplanter', { cost: 3, delay: 1, ally: true, party: true, sp: true, hint: 'Time the release to give the party Regen for 3 turns.', note: 'Regen heals 6% of max HP at the start of each turn.',
      blows: [hold(1.2, { wt: 0, sapl: 1, grant: { id: 'regen' } })], end: 1.9 }),
    oilFire: M('Oil and Fire', 'oilman', { cost: 2, delay: 1, el: 'fire', lo: true, hint: 'Pour oil over one enemy and light it.', note: 'Light damage. Time the release to add a Burn stack with each of the three hits.',
      blows: [hold(1.25, { wt: 3, str: 0.3, shaft: true, el: null, oil: 1, inflict: { id: 'burn', n: 3 } }), auto(2.6, { wt: 4, str: 0.4, mag: 0.2, oil: 2, inflict: { id: 'burn', n: 3 } }), auto(3.0, { wt: 7, str: 0.5, mag: 0.2, oil: 3, inflict: { id: 'burn', n: 3 } })].map(b => (b.oil > 1 ? Object.assign(b, { tones: ['#fffbe8', '#ffe08a', '#ff9a3a', '#d8481a'] }) : b)) }),
    sideDoor: M('Side Door', 'nightclerk', { cost: 3, delay: 1.1, sd: true, hint: 'Shoot one enemy through doors that open around it.', note: "Four hits that cannot be dodged. A clean shot Confuses the enemy for 2 turns, or delays it if it is immune.",
      blows: [hold(1.25, { beat: true, wt: 0, door: 1 })].concat([2.05, 2.35, 2.65, 3.25].map((at, i) => auto(at, Object.assign({ wt: i > 2 ? 9 : 3, str: i > 2 ? 1.15 : 0.5, door: i + 2 }, i > 2 ? { inflict: { id: 'confused', n: 2 }, cleanOnly: true } : null)))),
      prep: (F, a) => { const b = a.blows[4]; if (b && a.target && fxBlocked(a.target, 'confused')) b.def = Object.assign({}, b.def, { inflict: null, push: { clean: 0.3, good: 0 } }); } }),
    allIveGot: M("All I've Got", 'tickman', { cost: 2, delay: 1.3, ag: true, hint: 'Spend all Focus and shoot one arrow for each point.', note: 'Needs at least 2 Focus.',
      blows: [hold(1.9, { wt: 4, str: 1.05, shaft: true, got: 1 })].concat(Array.from({ length: 7 }, (_, i) => auto(2.12 + 0.2 * i, { wt: 4, str: 1.05, got: i + 2, noEvade: false }))),
      // what it cost her, and all she has left
      prep: (F, a) => { const u = a.actor, n = gotArrows(u, true); u.focus = 0; a.gotN = n; a.blows.length = n; } }),
    prismShot: M('Prism Shot', 'iris', { cost: 3, delay: 1.2, all: true, ps: true, hint: 'Hit all enemies with fire, frost, storm and water.', note: 'Medium damage in four hits that cannot be dodged.',
      blows: [hold(1.25, { beat: true, wt: 0, prism: 1 })].concat([['fire', '#ff8a4a'], ['frost', '#a8ecff'], ['storm', '#c8b4ff'], ['water', '#4aa8ff']].map(([el, c], i) => auto(2.1 + 0.26 * i, { wt: 3, str: 0.5, el, prism: i + 2, tones: ['#ffffff', c, c, '#40344a'] }))) }),
    whatGoesUp: M('What Goes Up', 'lastarcher', { cost: 3, delay: 1, el: 'light', wg: true, hint: "Shoot straight up. The arrow lands when the enemy's next turn starts.", note: 'Heavy damage that cannot be dodged. A clean shot brings down a second arrow.',
      blows: [hold(1.35, { beat: true, wt: 0, goesUp: 1, sky: true }, true)], end: 1.5 }),
    ownShadow: M('Own Shadow', 'shades', { cost: 3, delay: 1.2, os: true, hint: "Make an enemy's own shadow attack it.", note: "If the enemy's STR or MAG is higher than Tess's STR, its shadow hits harder, up to double.",
      blows: [hold(1.25, { wt: 4, str: 0.5, shaft: true, own: 1 }), auto(2.75, { wt: 12, str: 1.55, own: 2, tones: ['#e8e4f4', '#8a80b0', '#3c3460', '#0c0a18'] })] }),
  });
  for (const id of ['deepWater', 'sapling', 'oilFire', 'sideDoor', 'allIveGot', 'prismShot', 'whatGoesUp', 'ownShadow']) MOVES[id].prompt = MOVES.thunderhead.prompt;
}
Object.assign(LORE, {
  diver: { name: 'Diver', from: 'dvrPress', move: 'deepWater', says: 'So it gets heavier the further down you go.' },
  swordplanter: { name: 'Sword Planter', from: 'splPlant', move: 'sapling', says: "He waters swords. I'd rather plant something that grows." },
  oilman: { name: 'Oil Man', from: 'oilLit', move: 'oilFire', says: "He pours it first and lights it after. That's the whole trick." },
  nightclerk: { name: 'Night Clerk', from: 'nckFloor', move: 'sideDoor', says: 'In one door and out another. I can use that.' },
  tickman: { name: 'Clockwork', from: 'tckMany', move: 'allIveGot', says: "It never saved anything for later. Fine. Neither will I." },
  iris: { name: 'Iris', bare: true, from: 'prsSplit', move: 'prismShot', says: 'One light goes in, and look how many come out.' },
  lastarcher: { name: 'Last Archer', from: 'hlaOne', move: 'whatGoesUp', says: "You shoot it up there, and then you wait. I'm good at waiting." },
  shades: { name: 'Shadows', from: 'shwDid', move: 'ownShadow', says: 'If mine can hit me, theirs can hit them.' },
});

// ---------------------------------------------------------------- the rules
// All I've Got: how many arrows. paid: the move's own cost is already gone from her Focus
const gotArrows = (u, paid) => clamp((paid ? MOVES.allIveGot.cost : 0) + (u.focus || 0), 1, 8);
// Own Shadow: how much stronger than she is the enemy hits
const ownK = (from, to) => clamp(Math.max(to.st.str, to.st.mag) / Math.max(1, from.st.str), 1, OWN_MAX);
// What Goes Up: what comes down on u when its next turn starts. A: { by, k: how well it was shot, n: how many }
const upHits = (F, A, to) => { const M = modsOf(F, A.by), k = A.k * (to.broken ? M.breakMult : 1) * M.skillMul * (M.upLoreCrit ? 1 + (50 + (A.by.st.cdmg || 0)) / 100 : 1); return [UP_STR, UP_TWO].slice(0, A.n).map(str => fightDamage(A.by, to, { str, el: 'light', arrow: true }, MOVES.whatGoesUp, k, F.K)); };
{
  const fd0 = fightDamage;
  fightDamage = function (from, to, d, m, mul, K) {
    if (d && to && to.side === 'enemy') { if (d.deep && to.deep) mul *= 1 + DEEP_MORE * Math.min(DEEP_MAX, to.deep); if (d.own === 2 && from) mul *= ownK(from, to); }
    return fd0(from, to, d, m, mul, K);
  };
  const fr0 = fightResolve;
  fightResolve = function (F, a, b) {
    const r = fr0.apply(this, arguments), d = b.def, T = a.target; if (a.actor.side !== 'hero' || !T) return r; const inTime = b.grade === 'clean' || b.grade === 'good';
    if (d.deep === 2 && inTime && !T.down) { T.deep = Math.min(DEEP_MAX, (T.deep || 0) + 1); fightEmit(F, 'deepSet', { unit: T, n: T.deep, act: a }); }
    if (d.goesUp && !a.wentUp) { a.wentUp = true; const L = F.living('enemy').filter(u => !u.off && !u.upThere), t = T.down || T.upThere && L.length ? L[0] : T; if (t) { t.upThere = { by: a.actor, k: DMG_MULT[b.grade] || DMG_MULT.miss, n: b.grade === 'clean' ? 2 : 1 }; fightEmit(F, 'upSet', { unit: t, act: a, n: t.upThere.n }); } }
    return r;
  };
  // it comes down first of all, before anything else its turn starts with. Whoever it was meant for may be gone: then it's the nearest of the others
  const land = (F, u) => {
    const A = u.upThere; u.upThere = null; const hits = []; let n = 0; for (const x of upHits(F, A, u)) { if (u.down) break; const h = sigHit(F, u, x); hits.push({ unit: u, dmg: h.dmg, killed: h.killed }); n += h.dmg; }
    fightEmit(F, 'upLand', { unit: u, from: A.by, hits, dmg: n, n: A.n }); if (!F.over && !F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); }
  };
  TURN_STEPS.unshift((F, u) => {
    if (u.side !== 'enemy') return; for (const q of F.units) if (q.upThere && q.down) { const A = q.upThere, L = F.living('enemy').filter(o => !o.off && !o.upThere).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x) || a.id - b.id); q.upThere = null; if (L.length) { L[0].upThere = A; fightEmit(F, 'upMoved', { unit: L[0], from: q }); } }
    if (u.upThere && !u.off) land(F, u);
  });
  const tt0 = turnFxTime; turnFxTime = function (type, d) { return type === 'upLand' ? (d.n > 1 ? 2.1 : 1.75) : tt0.apply(this, arguments); };
  // what the menu and auto-battle count with: All I've Got shoots only as many as she has Focus, What Goes Up lands later
  const as = (F, u, m, f) => { if (m !== MOVES.allIveGot && m !== MOVES.whatGoesUp) return f(); const was = m.blows; m.blows = m === MOVES.allIveGot ? was.slice(0, Math.max(m.cost, gotArrows(u))) : [Object.assign({}, was[0], { beat: false, str: UP_STR + UP_TWO, el: 'light', arrow: true })]; try { return f(); } finally { m.blows = was; } };
  if (typeof foreseeBlows === 'function') { const fb0 = foreseeBlows; foreseeBlows = function (F, me, u, m) { return as(F, me, m, () => fb0.apply(this, arguments)); }; }
  if (typeof autoDamage === 'function') { const ad0 = autoDamage; autoDamage = function (F, u, m) { return as(F, u, m, () => ad0.apply(this, arguments)); }; }
  // (auto-battle: one Deep Water makes the next better; an arrow that's already up there needn't be joined by another; and all her Focus is a lot to give for a hit that something cheaper would finish)
  if (typeof autoValue === 'function') { const av0 = autoValue; autoValue = function (F, u, id, cmd, t, ctx) {
    const v = av0.apply(this, arguments), m = MOVES[id]; if (!m || !(v > 0) || !t || t.side !== 'enemy') return v; const one = () => autoDamage(F, u, m, t).dmg;
    if (id === 'deepWater' && (t.deep || 0) < DEEP_MAX && t.hp > one() * 2.5) return v + one() * DEEP_MORE * 0.8;
    if (id === 'whatGoesUp') return t.upThere ? v * 0.5 : v * 0.86; if (id === 'allIveGot') { const x = Math.max(0, u.focus - m.cost); return v - x * autoBasic(F, u, t) * 0.75; } return v;
  }; }
}

// (its damage isn't in its blows, so the card has to be told what makes it stronger)
if (typeof scaleStat === 'function') { const ss0 = scaleStat; scaleStat = function (m) { return m === MOVES.whatGoesUp ? 'STR' : ss0.apply(this, arguments); }; }

// ---------------------------------------------------------------- showing her
// Once she has studied one of these and still has its move to learn, it does that move the next time it can. (They have up to eight moves each; it could be a whole fight before the right one came round.) The other three use theirs within a turn or two as it is
const LORE_SHOW = {
  diver: (F, u) => (pulUpNow(u) || (u.hp < u.hpMax * 0.4 && !u.pulNever) ? null : (u.mem.last = 'dvrPress')),
  swordplanter: (F, u) => (splN(F) < SPL_MAX ? (u.mem.last = 'splPlant') : null),
  oilman: (F, u) => (!u.mem.n || (u.oilN || 0) >= 100 ? null : F.oilL && F.oilL.H.some(h => !h.down) ? sfkSay(u, 'oilLit') : sfkSay(u, 'oilDrip')),
  nightclerk: (F, u) => (!u.mem.twLast || (!u.nckDone && u.hp <= u.hpMax * NCK_LOW) || F.living('hero').some(h => nckKeysOn(h) >= NCK_MAX) ? null : twnDid(u, 'nckFloor')),
  tickman: (F, u) => (u.tckW > 0 && u.mem.n ? sfkSay(u, 'tckMany') : null),
};
const loreMine = id => (KITS.archer.lore || []).includes(id) || typeof Bank !== 'undefined' && ((Bank.lore || {}).archer || []).includes(id);
for (const k in LORE_SHOW) if (KITS[k]) { const ai0 = KITS[k].ai; KITS[k].ai = function (F, u) { const s = u.studied && !(F.lore || {})[k] && !loreMine(LORE[k].move) && F.living('hero').some(h => h.kind === 'archer') ? LORE_SHOW[k](F, u) : null; return s || ai0.apply(this, arguments); }; }

// ---------------------------------------------------------------- the two that stay on an enemy, as statuses: their words, their icons
if (typeof GLOSSARY !== 'undefined') for (const e of [
  { id: 'deep', name: 'Deep Water', icon: 'deep', unit: '', short: 'The next Deep Water hits this enemy harder.', full: "Each timed Deep Water makes the next one on this enemy hit 25% harder, up to double. The extra hit after a Clean shot does not get the bonus. The bonus lasts for the rest of the fight." },
  { id: 'upThere', name: 'Arrow Overhead', icon: 'upThere', unit: '', short: "Tess's arrow lands when this enemy's next turn starts.", full: "Tess shot an arrow straight up. It comes down on this enemy when the enemy's next turn starts. If that enemy falls first, it lands on another enemy. Each enemy can only have one arrow overhead, so a second shot goes to a different enemy." }]) { GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
if (typeof STATUS_ART !== 'undefined') Object.assign(STATUS_ART, {
  deep: { pal: { a: '#eafcff', b: '#7fd4e6', c: '#2b7fa6', d: '#0e3a5c' }, rows: ['...aab..', '..aabbb.', '.ab...bb', '.b....cb', '......cc', 'aabb.ccc', 'bbccccdd', 'cccddddd'] },
  upThere: { pal: { a: '#ffffff', b: '#fff0b0', c: '#ffc860', d: '#b06a2a' }, rows: ['...bb...', '...bb...', '...cc...', '...cc...', 'a..cc..a', '.bbccbb.', '..bccb..', '...dd...'] },
});
if (typeof unitStatuses === 'function') { const us0 = unitStatuses; unitStatuses = function (F, u) { const L = us0(F, u); if (u.side === 'enemy' && !u.down) for (const [id, n] of [['deep', u.deep], ['upThere', u.upThere && u.upThere.n]]) if (n) { const G = GLOSS[id]; glossMet(id); L.push({ id, icon: G.icon, n, name: G.name, desc: G.short, unit: G.unit }); } return L; }; }

// ---------------------------------------------------------------- what she shoots, on the press bar (js/ui2-fight.js)
if (typeof PRESS_ART !== 'undefined' && typeof SHOT_LOOK !== 'undefined') {
  Object.assign(PRESS_ART, {
    wave: '...iii...../..iIIIIi.../.iII..IIi../.iI....II../.II...i.I../tII.....I../tIIi....../.tIIIiii.../..ttIIIIIII/....ttttttt',
    jar: '...nnn.../....N..../...EEE.../..uuuuu../.uuyyuuU./.uyoouUU./.uoorUUU./.uorrUUU./..UUUUU../...UUU...',
    door: 'eeeeeee./eNNNNNe./eNyyyNe./eNyyyNe./eNNNNNe./eNNNyNe./eNNNNNe./eNNNNNe./EEEEEEEE',
    sheaf: '.w...w...w./.s...s...s./..s..s..s../...s.s.s.../...EEEEE.../..EeeeeeE../...EEEEE.../...n.n.n.../..gG.G.Gg../.gG..G..Gg.',
    prism: '.....w...../....wsi..../...ws.iI.../...s..iI.r./..ws...iIoy/wws....iIgg/.ws.....IiI/.sSSSSSSSIP',
    upStar: '....w..../....w..../..ywywy../...yyy.../....y..../....n..../....n..../....n..../...gGg.../...G.G...',
    shade: '...kkk..../..kkkkk.../..kpkpk.../..kkkkk.../.kkkkkkk../kkkkkkkkk./k.kkkkk.k./..kk.kk.../..k...k.../.PPPPPPPPP',
  });
  Object.assign(SHOT_LOOK, { deepWater: ['wave', 'water', 'fly', 'ring', 'wind'], sapling: ['bud', 'earth', 'stick', 'leaf'], oilFire: ['jar', 'fire', 'fly', 'lark'], sideDoor: ['door', 'ash', 'fade', 'ring'], allIveGot: ['sheaf', null, 'fly', 'star'], prismShot: ['prism', 'light', 'split', 'star'], whatGoesUp: ['upStar', 'light', 'up', 'star'], ownShadow: ['shade', 'wisp', 'stick', 'wisp'] });
}

// ---------------------------------------------------------------- what she has to say about them in the Archive, once she has studied one (js/archer-notes.js)
if (typeof ARCHER_NOTES !== 'undefined') for (const [k, v] of Object.entries({
  tickman: "Every turn it takes lets the spring down a bit. Hit it with every press clean and it runs down twice as fast. Once it stops, give it everything you've got.",
  iris: "Every color has its own moment, and it never changes. Learn two or three of them and you can block those with your eyes shut. Outside the light she hasn't got any.",
  lastarcher: "If the arrow goes straight up, it isn't over. It comes down after the next one of us has had a turn. There are nine stars up there, and every shot is one of them.",
  shades: "Yours does whatever you did last. If you brace, it braces, and we all get a rest. So think about what you want coming back at you.",
})) if (!ARCHER_NOTES[k]) ARCHER_NOTES[k] = v;
