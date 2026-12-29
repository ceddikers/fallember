'use strict';
// THE OTHER FIVE RUNAWAYS (2026-12-29; docs/plan/103-runaways.md). The user, asked about more road events and "one new rare runaway enemy each for Areas 2 to 6": "do both please".
// What every runaway shares (how rare it is, its three turns, its flight, the prize, the experience) is in js/foes/quickscale-moves.js, in QS_KINDS. This file is what's different about these five: their moves, their numbers, and a rule each.
// Data and engine only, it runs in Node. Their bodies: js/foes/runaways.js and one file each. What they leave and what the smith makes of it: js/runaways-gear.js. Names of its own start with rw.
//
// None of them hits anybody. They're animals, and they want to be somewhere else. Each has its own way of not being where you hit, and that's the whole fight:
//   Area 2  the FLINTFOOT     a jerboa. It hops off whatever comes at it. It can't hop off everything at once: attacks on all enemies are twice as likely to catch it
//   Area 3  the WINTERSTOAT   a stoat in its winter coat. It dances, and every turn it ends up a bit closer to you, and easier to hit
//   Area 4  the HUEFIN        a small cuttlefish. It takes on an element's color every turn, and an attack of that element always finds it
//   Area 5  the STORMPATTER   a storm petrel. Up in the wind only arrows and spells get to it. Down on the ground, wings up, it's easy to hit
//   Area 6  the GLASSCRAB     a ghost crab. One eye for each of the last two who attacked it. It never sees the third
// (a press out of time never touches any of them, and one that's asleep, stunned or frozen can't get out of the way: the same as for the Quickscale)
const RW_STEP = 34;          // how much closer the stoat gets each turn
const RW_NEAR = { clean: [0.08, 0.2, 0.42], good: [0.04, 0.1, 0.24] }, RW_LOW = { clean: 0.4, good: 0.22 }, RW_BLIND = { clean: 0.33, good: 0.18 }, RW_SEEN = { clean: 0.12, good: 0.06 };          // how often one lands: the stoat at each step, the petrel when it's down, the crab from the side it isn't looking, and from the side it is
const RW_SLIP = { clean: 0.76, good: 0.89 };
const RW_HUES = ['fire', 'frost', 'water', 'storm', 'earth', 'wind', 'light'];

// ================================================================ their turns
{
  const M = (who, name, end, lead, o) => Object.assign({ name, who, ranged: true, calm: true, delay: 1, blows: [], tail: [], end, lead }, o);
  Object.assign(MOVES, {
    // ---- the Flintfoot. Off at an angle, off again, and back: sparks wherever its feet come down
    ffHop: M('flintfoot', 'Ricochet', 2.0, [[0.14, 'crouch', 0.12, 'out'], [0.24, 'spring', 0.08, 'in'], [0.4, 'tuck', 0.14], [0.52, 'reach', 0.1], [0.58, 'crouch', 0.05, 'out'], [0.66, 'spring', 0.06, 'in'], [0.84, 'tuck', 0.14], [0.96, 'reach', 0.1], [1.02, 'crouch', 0.05, 'out'], [1.1, 'spring', 0.06, 'in'], [1.28, 'tuck', 0.14], [1.42, 'reach', 0.12], [1.5, 'crouch', 0.06, 'out'], [2.0, 'home', 0.36]]),
    ffDrum: M('flintfoot', 'Drum', 1.7, [[0.2, 'drumUp', 0.2, 'out'], [0.3, 'drumDn', 0.05, 'in'], [0.42, 'drumUp', 0.08], [0.5, 'drumDn', 0.05, 'in'], [0.6, 'drumUp', 0.07], [0.67, 'drumDn', 0.05, 'in'], [0.76, 'drumUp', 0.06], [0.82, 'drumDn', 0.05, 'in'], [0.9, 'drumUp', 0.06], [0.96, 'drumDn', 0.05, 'in'], [1.2, 'tall', 0.14, 'out'], [1.4, 'tall', 0], [1.7, 'home', 0.3]]),
    ffWash: M('flintfoot', 'Wash', 1.9, [[0.2, 'washA', 0.2], [0.34, 'washB', 0.12], [0.48, 'washA', 0.12], [0.62, 'washB', 0.12], [0.76, 'washA', 0.12], [0.9, 'washB', 0.12], [1.02, 'tall', 0.08, 'out'], [1.5, 'tall', 0], [1.9, 'home', 0.36]]),
    ffAway: M('flintfoot', 'Bound Away', 2.1, [[0.14, 'tall', 0.12, 'out'], [0.34, 'crouch', 0.14], [0.52, 'crouch2', 0.18], [0.6, 'spring', 0.06, 'in'], [0.78, 'tuck', 0.12], [0.9, 'reach', 0.1], [0.96, 'crouch', 0.05, 'out'], [1.02, 'spring', 0.05, 'in'], [1.2, 'tuck', 0.12], [2.1, 'tuck', 0]], { qsBolt: true }),
    // ---- the Winterstoat. A war dance: it makes no sense, and it's nearer when it's over
    wsDance: M('winterstoat', 'Dance', 2.0, [[0.16, 'arch', 0.14, 'out'], [0.3, 'hopU', 0.1, 'in'], [0.44, 'hopD', 0.12], [0.54, 'arch', 0.06, 'out'], [0.66, 'hopU', 0.08, 'in'], [0.82, 'twist', 0.12], [0.98, 'hopD', 0.12], [1.06, 'arch', 0.06, 'out'], [1.18, 'hopU', 0.08, 'in'], [1.36, 'hopD', 0.14], [1.46, 'low', 0.06, 'out'], [1.62, 'low', 0], [2.0, 'home', 0.36]]),
    wsTumble: M('winterstoat', 'Tumble', 1.9, [[0.16, 'low', 0.14, 'out'], [0.3, 'spring', 0.1, 'in'], [0.52, 'ball', 0.12], [0.86, 'ball', 0], [0.98, 'reach', 0.08], [1.06, 'low', 0.06, 'out'], [1.2, 'up', 0.12, 'out'], [1.54, 'up', 0], [1.9, 'home', 0.34]]),
    wsUp: M('winterstoat', 'Stand Up', 1.9, [[0.12, 'low', 0.1], [0.3, 'dash', 0.1, 'in'], [0.5, 'dash', 0], [0.58, 'low', 0.06, 'out'], [0.74, 'up', 0.12, 'out'], [1.02, 'upL', 0.06, 'out'], [1.3, 'upR', 0.06, 'out'], [1.52, 'upR', 0], [1.9, 'home', 0.34]]),
    wsAway: M('winterstoat', 'Slip Away', 2.1, [[0.14, 'up', 0.12, 'out'], [0.4, 'up', 0], [0.52, 'low', 0.1, 'in'], [0.7, 'low2', 0.16], [0.8, 'dash', 0.08, 'in'], [2.1, 'dash', 0]], { qsBolt: true }),
    // ---- the Huefin. The color starts at its head and goes over the rest of it
    hfFlush: M('huefin', 'Change Color', 1.9, [[0.2, 'flare', 0.18, 'out'], [0.7, 'flare', 0], [0.86, 'gather', 0.14], [1.1, 'drift', 0.22], [1.9, 'home', 0.5]]),
    hfJet: M('huefin', 'Jet', 2.0, [[0.24, 'swell', 0.22], [0.34, 'jet', 0.08, 'in'], [0.6, 'jet', 0], [0.76, 'flare', 0.14, 'out'], [1.1, 'drift', 0.3], [1.3, 'swell', 0.18], [1.4, 'drift', 0.1], [2.0, 'home', 0.5]]),
    hfHide: M('huefin', 'Match the Ground', 1.9, [[0.3, 'flat', 0.28], [1.1, 'flat', 0], [1.24, 'flare', 0.1, 'out'], [1.5, 'flare', 0], [1.9, 'home', 0.38]]),
    hfAway: M('huefin', 'Ink', 2.1, [[0.2, 'swell', 0.2], [0.42, 'swell2', 0.22], [0.52, 'ink', 0.08, 'in'], [0.74, 'ink', 0], [0.86, 'jet', 0.1, 'in'], [2.1, 'jet', 0]], { qsBolt: true }),
    // ---- the Stormpatter. Down it comes with its feet going, and up it goes again
    spPatter: M('stormpatter', 'Patter', 2.1, [[0.2, 'fold', 0.16, 'in'], [0.5, 'drop', 0.24], [0.66, 'patA', 0.12, 'out'], [0.98, 'patB', 0.26], [1.3, 'patA', 0.26], [1.62, 'patB', 0.26], [2.1, 'lowHome', 0.4]]),
    spClimb: M('stormpatter', 'Climb', 1.9, [[0.01, 'lowHome', 0.01], [0.16, 'patC', 0.14, 'out'], [0.26, 'beatU', 0.08], [0.4, 'beatD', 0.1, 'in'], [0.54, 'beatU', 0.12], [0.68, 'beatD', 0.1, 'in'], [0.84, 'beatU', 0.14], [0.98, 'beatD', 0.1, 'in'], [1.3, 'glide', 0.24], [1.9, 'home', 0.4]]),
    spAway: M('stormpatter', 'Out to Sea', 2.1, [[0.2, 'look', 0.18, 'out'], [0.42, 'beatU', 0.12], [0.54, 'beatD', 0.1, 'in'], [0.7, 'bank', 0.14], [2.1, 'bank', 0]], { qsBolt: true }),
    // ---- the Glasscrab. Sideways, and stop. Sideways, and stop
    gcRun: M('glasscrab', 'Sidestep', 2.0, [[0.12, 'low', 0.1], [0.2, 'run', 0.06, 'in'], [0.46, 'run', 0], [0.52, 'stop', 0.05, 'out'], [0.86, 'stop', 0], [0.94, 'run', 0.06, 'in'], [1.36, 'run', 0], [1.42, 'stop', 0.05, 'out'], [1.6, 'stop', 0], [2.0, 'home', 0.36]]),
    gcWave: M('glasscrab', 'Wave', 1.9, [[0.2, 'waveU', 0.18, 'out'], [0.42, 'waveD', 0.16], [0.62, 'waveU', 0.16, 'out'], [0.84, 'waveD', 0.16], [1.04, 'waveU', 0.16, 'out'], [1.3, 'waveU', 0], [1.9, 'home', 0.5]]),
    gcDig: M('glasscrab', 'Dig In', 2.0, [[0.16, 'digA', 0.14], [0.28, 'digB', 0.1], [0.4, 'digA', 0.1], [0.52, 'digB', 0.1], [0.64, 'digA', 0.1], [0.8, 'digB', 0.12], [1.3, 'digB', 0], [1.46, 'stop', 0.12, 'out'], [2.0, 'home', 0.44]]),
    gcAway: M('glasscrab', 'Down the Hole', 2.1, [[0.14, 'waveU', 0.12, 'out'], [0.36, 'low', 0.12], [0.46, 'run', 0.06, 'in'], [0.72, 'run', 0], [0.8, 'digA', 0.06, 'out'], [0.88, 'digB', 0.06], [0.96, 'digA', 0.06], [1.04, 'digB', 0.06], [1.12, 'digA', 0.06], [1.2, 'digB', 0.06], [1.5, 'digB', 0], [1.6, 'gone', 0.1, 'in'], [2.1, 'gone', 0]], { qsBolt: true }),
  });
}

// ================================================================ who they are
const RW_KINDS = {
  flintfoot: { name: 'Flintfoot', area: 2, part: 'flintClaw', away: 'ffAway', turns: ['ffHop', 'ffDrum', 'ffWash'] },
  winterstoat: { name: 'Winterstoat', area: 3, part: 'winterPelt', away: 'wsAway', turns: ['wsDance', 'wsTumble', 'wsUp'] },
  huefin: { name: 'Huefin', area: 4, part: 'cuttlebone', away: 'hfAway', turns: ['hfFlush', 'hfJet', 'hfHide'] },
  stormpatter: { name: 'Stormpatter', area: 5, part: 'stormPlume', away: 'spAway', turns: ['spPatter', 'spClimb'] },
  glasscrab: { name: 'Glasscrab', area: 6, part: 'clearShell', acts: [17, 18], away: 'gcAway', turns: ['gcRun', 'gcWave', 'gcDig'] },
};
const rwIs = (u, k) => !!u && (k ? u.kind === k : !!RW_KINDS[u.kind]), rwEl = (a, b) => (b.def && b.def.el) || a.move.el || '';
// the usual chance to get out of the way of one that's in time (a bit better than the Quickscale's: each of these has a way around it), and that chance with Simon's Marks on it
const rwPin = (F, u) => Math.max(0, 1 - EVA_PIN * markWorth(F, u)), rwOdds = (F, u, clean) => (clean ? RW_SLIP.clean : RW_SLIP.good) * rwPin(F, u);
const RW_ODDS = {
  flintfoot: (F, a, b, u, inTime, clean) => { const s = rwOdds(F, u, clean); return a.move.all ? Math.max(0, 1 - 2 * (1 - s)) : s; },
  winterstoat: (F, a, b, u, inTime, clean) => (1 - RW_NEAR[clean ? 'clean' : 'good'][Math.min(2, u.rwNear || 0)]) * rwPin(F, u),
  huefin: (F, a, b, u, inTime, clean) => (u.rwHue && rwEl(a, b) === u.rwHue ? 0 : rwOdds(F, u, clean)),
  stormpatter: (F, a, b, u, inTime, clean) => (u.rwUp ? (a.move.ranged ? rwOdds(F, u, clean) : 1) : (1 - RW_LOW[clean ? 'clean' : 'good']) * rwPin(F, u)),
  glasscrab: (F, a, b, u, inTime, clean) => (1 - (rwUnseen(u, a.actor) ? RW_BLIND : RW_SEEN)[clean ? 'clean' : 'good']) * rwPin(F, u),
};
// the crab: both its eyes are on somebody else
const rwUnseen = (u, h) => (u.rwEyes || []).length > 1 && !u.rwEyes.includes(h.id);
// what the party could hit with: the elements of everybody's moves, the ones standing first
function rwHueNext(F, u) {
  const L = [...F.living('hero'), ...(F.bench || []).filter(h => !h.down && h.hp > 0)], has = new Set(); for (const h of L) { const K = KITS[h.kind]; for (const id of (K && K.skills) || []) { const m = MOVES[id]; if (!m || m.ally) continue; if (RW_HUES.includes(m.el)) has.add(m.el); for (const b of m.blows || []) if (RW_HUES.includes(b.el)) has.add(b.el); } }
  const own = RW_HUES.filter(e => has.has(e) && e !== u.rwHue), any = own.length ? own : RW_HUES.filter(e => e !== u.rwHue); return any[Math.floor(F.rng() * any.length)];
}
for (const k in RW_KINDS) {
  const W = RW_KINDS[k], A = typeof LV_XP_AREA !== 'undefined' ? LV_XP_AREA[W.area] : [1, 1, 2, 4, 7, 11, 14][W.area];
  QS_KINDS[k] = { area: W.area, acts: W.acts, part: W.part, xp: 150 * A, said: 'A ' + W.name, calm: W.turns[0], status: (F, u, add) => rwStatus(F, u, add), odds: (F, a, b, u, inTime, clean) => (!inTime ? 1 : u.exposed > 0 ? 0 : RW_ODDS[k](F, a, b, u, inTime, clean)) };
  KITS[k] = { name: W.name, art: k, hp: 10, stats: { str: 1, mag: 0, def: 0, res: 0, spd: 40, eva: QS.eva }, stagger: 0, weak: [], resist: [], runaway: QS.turns, moves: [...W.turns, W.away],
    // (the petrel goes down, then up. The others start with their own thing, then whatever they like)
    ai: (F, u) => ((u.mem.qsN || 0) >= QS.turns - 1 ? W.away : k === 'stormpatter' ? (u.rwUp ? 'spPatter' : 'spClimb') : aiMix(F, u, [...W.turns, W.turns[0]])) };
  const def = o => Object.assign({ name: 'A ' + W.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: k, x: 452, y: FIGHT_Y }] }, o); FIGHTS[k] = def();
}

// ================================================================ their rules, kept while they fight
{
  const mf0 = makeFight; makeFight = function () { const F = mf0.apply(this, arguments); for (const u of F.units) if (rwIs(u)) { u.rwX = u.x; if (rwIs(u, 'stormpatter')) u.rwUp = true; if (rwIs(u, 'huefin')) u.rwHue = rwHueNext(F, u); if (rwIs(u, 'glasscrab')) u.rwEyes = []; } return F; };
  const fs0 = fightStart; fightStart = function (F, u, id, t) {
    const out = fs0.apply(this, arguments), a = F.act; if (!a || a.actor !== u || !rwIs(u)) return out;
    a.rwFrom = { near: u.rwNear || 0, up: !!u.rwUp, hue: u.rwHue || '' }; if (a.move.qsBolt) return out;
    if (rwIs(u, 'huefin')) { a.rwHue = u.rwHue = rwHueNext(F, u); } return out;
  };
  const fe0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor;
    if (u && rwIs(u) && !u.down && !a.move.qsBolt) {
      if (rwIs(u, 'winterstoat') && (u.rwNear || 0) < 2) { u.rwNear = (u.rwNear || 0) + 1; u.x -= RW_STEP; }
      if (rwIs(u, 'stormpatter')) u.rwUp = a.move === MOVES.spClimb;
      if (rwIs(u, 'glasscrab')) u.rwEyes = (u.rwEyes || []).slice(1);          // (it looks away from the one it has watched longest)
    }
    // whoever has just gone for the crab has an eye on them
    if (u && u.side === 'hero' && !a.move.ally && (a.blows || []).some(b => b.def && (b.def.str || b.def.mag) && !b.def.beat)) for (const c of F.units) if (rwIs(c, 'glasscrab') && !c.down && (a.target === c || a.move.all)) { c.rwEyes = (c.rwEyes || []).filter(i => i !== u.id).concat(u.id).slice(-2); fightEmit(F, 'rwEye', { unit: c, by: u }); }
    return fe0.apply(this, arguments);
  };
}

// ================================================================ what it says over their heads
const RW_HUE_NAME = { fire: 'Fire', frost: 'Frost', water: 'Water', storm: 'Storm', earth: 'Earth', wind: 'Wind', light: 'Light' };
const RW_HUE_COL = { fire: ['#ffe08c', '#ff7a2c', '#9c2410'], frost: ['#ffffff', '#8ce4f8', '#2a7a9c'], water: ['#d8f0ff', '#4c94f0', '#1c3c94'], storm: ['#fff8b0', '#b47cff', '#5a2cb0'], earth: ['#f0d08c', '#b07838', '#5c3818'], wind: ['#e8fff0', '#74dca4', '#247c58'], light: ['#ffffff', '#ffe69c', '#b88c30'] };
function rwStatus(F, u, add) {
  if (u.kind === 'flintfoot') add('rwHops');
  if (u.kind === 'winterstoat') add(u.rwNear ? 'rwNear' : 'rwFar', u.rwNear || 0);
  if (u.kind === 'huefin' && u.rwHue) add('rwHue_' + u.rwHue);
  if (u.kind === 'stormpatter') add(u.rwUp ? 'rwUp' : 'rwDown');
  if (u.kind === 'glasscrab') add('rwEyes', { n: (u.rwEyes || []).length });
}
if (typeof GLOSSARY !== 'undefined') {
  const L = [
    { id: 'rwHops', name: 'Hops Away', short: 'Attacks that hit every enemy are twice as likely to catch it.' },
    { id: 'rwFar', name: 'Keeps Its Distance', short: 'It moves closer every turn. The closer it is, the easier it is to hit.' },
    { id: 'rwNear', name: 'Closer', short: 'It moves closer every turn. The closer it is, the easier it is to hit. The number is how many steps it has taken.' },
    { id: 'rwUp', name: 'In the Wind', short: 'Only ranged attacks can reach it up there. It comes down on its next turn.' },
    { id: 'rwDown', name: 'On the Ground', short: 'It\'s easy to hit until its next turn.' },
    { id: 'rwEyes', name: 'Two Eyes', short: 'It watches the last two allies who attacked it. While both eyes are busy, anyone else is much more likely to hit it. It looks away from one of them each turn.' },
  ];
  for (const e of L) { e.icon = e.id; e.full = e.short; GLOSSARY.push(e); if (typeof GLOSS !== 'undefined') GLOSS[e.id] = e; }
  // (one page in the Glossary for the colors, and a note over its head for each)
  const hue = { id: 'rwHue', name: 'Its Color', icon: 'rwHue_storm', short: 'Its color is an element. Attacks of that element always hit it.', full: 'A Huefin changes color every turn. Each color is an element, and an attack of that element always hits it if you time it right.' };
  GLOSSARY.push(hue); if (typeof GLOSS !== 'undefined') { GLOSS.rwHue = hue; for (const e of RW_HUES) GLOSS['rwHue_' + e] = { id: 'rwHue_' + e, icon: 'rwHue_' + e, name: RW_HUE_NAME[e], short: 'It\'s the color of ' + RW_HUE_NAME[e] + '. ' + RW_HUE_NAME[e] + ' attacks always hit it. The color changes on its next turn.' }; }
}
function rwIcons() {
  if (typeof STATUS_ART === 'undefined' || STATUS_ART.rwHops) return; const P = { w: '#ffffff', b: '#c8d4e4', c: '#7a8aa4', d: '#3a4458', o: '#ff9a3c', y: '#ffe08c', k: '#14161f' };
  STATUS_ART.rwHops = { pal: P, rows: ['..bbb..', '.b...b.', 'b.....b', 'b.....o', 'c....ooo', 'o......', 'yo...yo'].map(r => r.slice(0, 7)) };
  STATUS_ART.rwFar = { pal: P, rows: ['.......', '....b..', '...bb..', '..bbbbb', '...bb..', '....b..', '.......'] };
  STATUS_ART.rwNear = { pal: P, rows: ['.......', '..y..y.', '.yy.yy.', 'yy.yy..', '.yy.yy.', '..y..y.', '.......'] };
  STATUS_ART.rwUp = { pal: P, rows: ['...w...', '..www..', '.w.w.w.', '...w...', '.b...b.', 'b.b.b.b', '...b...'] };
  STATUS_ART.rwDown = { pal: P, rows: ['...y...', '...y...', '.y.y.y.', '..yyy..', '...y...', '.......', 'ccccccc'] };
  STATUS_ART.rwEyes = { pal: P, rows: ['.ww.ww.', 'wwkwwkw', 'wwkwwkw', '.ww.ww.', '..b.b..', '..b.b..', '.bbbbb.'] };
  for (const e of RW_HUES) { const [a, b, c] = RW_HUE_COL[e]; STATUS_ART['rwHue_' + e] = { pal: { a, b, c, k: '#14161f' }, rows: ['..bbb..', '.babbb.', 'babbkkb', 'bbbbbbb', '.bbbbb.', 'c.c.c.c', 'c.c.c..'] }; }
}
rwIcons();
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', rwIcons);

// ================================================================ what each one is up to (js/foetells.js: one short sentence)
if (typeof FOE_TELLS !== 'undefined') Object.assign(FOE_TELLS, {
  ffHop: '{N} bounces off everything', ffDrum: '{N} drums a warning with its feet', ffWash: '{N} stops to wash its face', ffAway: '{N} is off!',
  wsDance: '{N} dances closer', wsTumble: '{N} tumbles closer', wsUp: '{N} runs up and stares at you', wsAway: '{N} has seen enough!',
  hfFlush: '{N} changes color', hfJet: '{N} shoots backward', hfHide: '{N} matches the ground', hfAway: '{N} leaves you in the ink!',
  spPatter: '{N} comes down low', spClimb: '{N} climbs back up', spAway: '{N} heads out to sea!',
  gcRun: '{N} runs sideways and stops', gcWave: '{N} waves its big claw', gcDig: '{N} digs itself in', gcAway: '{N} goes for its hole!',
});
