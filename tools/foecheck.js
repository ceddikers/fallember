// Foe check: is every enemy where it should be for the act it appears in? (read only: changes no numbers)
//   node tools/foecheck.js [N=12] [acts=1,2,3,4,5,6]        (SKILLS=0.4,0.6,0.8 to pick timing levels; MOVES=1 lists every move)
//
// Loads the whole game the way index.html does (every script in its order, js/main.js left out), so the act pools are
// the ones a run really draws from (js/foes/acts-foes.js, js/act2.js, js/area2.js and the rest change them after
// js/acts.js). Then, for each act at its usual level (lvPar, as tools/area1bal.js and tools/area2bal.js use):
//
//  1. FOES. Every kind in the act's pools (early, late, elite, boss) and the two that can drop in (the Quickscale in
//     area 1, the Hunter from act 2 on), built the way Run.fight builds them: the encounter's scale, or the act's
//     foeScale on a normal fight stop, then withParty (more HP and STR for a party), then makeFight (learned moves
//     and STR in later acts). Its HP and STR, and every move's blows through the engine's own fightDamage against
//     each party member on the stage: unblocked, and on a good block (what fightResolve lets through: half; a
//     blow that takes no press, all of it; a dodge in time, none). As a share of that member's max HP.
//     Party actions to kill it: that kind alone against the act's party, N seeds at 60% clean (the auto-battle AI),
//     counting the party's turns until it goes down. For an elite or boss: its own fight, actions to win it.
//  2. GROUPS. Every normal encounter the act draws (early and late pools, the story's and the events' fights, and
//     one with the Hunter dropped in), N seeds at each skill: won, party HP lost (share of everyone's max HP, the
//     bench too), and the fight's length in party actions and in rounds (party actions / fighters on the stage).
//
// The party: everyone who is along in that act (js/acts.js JOIN_ACT; area 2 brings all five), at the act's usual
// level (lvAvgGain), in their base gear (js/gear.js BASE_GEAR), no boons, no bonds, no Kindle, no pair moves.
// Act 1: the hero and the mage. Act 2: and the duelist. Act 3 and area 2: the hero, mage and duelist on the stage,
// the archer and healer on the bench (as tools/area2bal.js has them).
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/src="(js\/[^"?]+)/g)].map(m => m[1]).filter(f => f !== 'js/main.js');
const ctx = { console, Math, process, setTimeout: () => 0, clearTimeout() {}, performance: { now: () => 0 }, Image: class {}, addEventListener() {}, removeEventListener() {} };
ctx.window = ctx; vm.createContext(ctx);
const loadFails = [];
for (const f of files) {
  try { vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx, { filename: f }); }
  catch (e) { loadFails.push(f + ': ' + String(e.message).slice(0, 120)); }
}
if (loadFails.length) console.log('LOAD FAILED (left out):\n  ' + loadFails.join('\n  '));
ctx.N = +process.argv[2] || 12;
ctx.ACTLIST = (process.argv[3] || '1,2,3,4,5,6').split(',').map(Number);
ctx.SKILLS = (process.env.SKILLS || '0.4,0.6,0.8').split(',').map(Number);
ctx.SHOWMOVES = !!process.env.MOVES;
vm.runInContext(`
if (typeof Store !== 'undefined') Store.canWrite = false;          // (a test never touches what the player saved)
const errors = [];
const pc = v => Math.round(v * 100) + '%';
const avg = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : NaN;
const f1 = v => isNaN(v) ? '-' : v.toFixed(1);

// a party member at level LV, in base gear
const at = (kind, LV) => {
  const st = Object.assign({}, STATS0, KITS[kind].stats); let hp = KITS[kind].hp;
  for (const k of ['hp','str','mag','def','res','spd','crit']) { const g = lvAvgGain(kind, k, LV); if (k === 'hp') hp += g; else st[k] = (st[k] || 0) + g; }
  const B = (typeof BASE_GEAR !== 'undefined' && BASE_GEAR[kind]) || {};
  for (const s in B) for (const k in B[s][1]) { if (k === 'hp') hp += B[s][1][k]; else st[k] = (st[k] || 0) + B[s][1][k]; }
  return { kind, hp, hpMax: hp, stats: st };
};
const PARTY = a => a === 1 ? { on: ['mage'], bench: [] } : a === 2 ? { on: ['mage', 'duelist'], bench: [] } : { on: ['mage', 'duelist'], bench: ['archer', 'healer'] };
const LVOF = a => lvPar(actNo({ act: a }), areaOf({ act: a }));

// a fight's def, built as Run.fight builds it (stop: 'fight', 'elite' or 'boss')
function build(a, enc, stop) {
  const LV = LVOF(a), H = at('hero', LV), P = PARTY(a);
  const sc = enc.scale || (stop === 'fight' && ACTS[a] && ACTS[a].foeScale) || null;
  const foes = placeEnemies(enc.kinds).map(e => !sc ? e : Object.assign(e, { hpMax: Math.round(KITS[e.kind].hp * (sc.hp || 1)), stats: { str: Math.round(KITS[e.kind].stats.str * (sc.str || 1)) } }));
  const def0 = { name: enc.name, heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y, hp: H.hp, hpMax: H.hp, stats: H.stats }], enemies: foes };
  const def = enc.solo ? def0 : withParty(def0, P.on.map(k => at(k, LV)), P.bench.map(k => at(k, LV)));
  def.act = actNo({ act: a }); def.area = areaOf({ act: a });
  return def;
}
const fresh = (def, seed) => makeFight(def, { seed, windows: 'normal', od: true });

// one fight with the auto-battle AI: what came of it, and when each enemy fell (in party actions)
function play(def, seed, skill) {
  const F = fresh(def, seed), B = botMake(F, { seed, skill, auto: true });
  const fell = {}; let acts = 0;
  try {
    while (!F.over && F.t < 1500) {
      botStep(B); F.step();
      for (const e of F.events) if (e.type === 'turn' && e.unit && e.unit.side === 'hero') acts++;
      F.events.length = 0;
      for (const u of F.units) if (u.side === 'enemy' && u.down && fell[u.id] == null) fell[u.id] = acts;
    }
  } catch (e) { errors.push(def.name + ' seed ' + seed + ' skill ' + skill + ': ' + String(e && e.message).slice(0, 140)); return null; }
  const hs = F.units.concat(F.bench || []).filter(u => u.side === 'hero');
  const lost = 1 - hs.reduce((n, u) => n + Math.max(0, u.hp), 0) / hs.reduce((n, u) => n + u.hpMax, 0);
  const stage = (def.heroes || []).length;
  return { won: F.over === 'won', timeout: !F.over, acts, rounds: acts / stage, lost, fell, F };
}

// every blow of every move a unit can use, against each hero on the stage
function blowsOf(F, u) {
  const K = KITS[u.kind], ids = [...new Set((K.moves || []).concat(u.learn || []))].filter(id => MOVES[id]);
  const heroes = F.units.filter(q => q.side === 'hero');
  const out = [];
  for (const id of ids) {
    const m = MOVES[id], bl = Array.isArray(m.blows) ? m.blows : [];
    const rows = bl.filter(b => (b.str || 0) + (b.mag || 0) > 0);
    if (!rows.length) continue;
    const per = heroes.map(h => {
      const full = rows.map(b => { try { return fightDamage(u, h, b, m, 1, F.K); } catch (e) { return 0; } });
      const good = rows.map((b, i) => b.input === 'auto' ? full[i] : b.input === 'dodge' ? 0 : Math.ceil(full[i] * F.mods.goodBlock));
      return { kind: h.kind, hpMax: h.hpMax, full, good, big: Math.max(...full) / h.hpMax, bigGood: Math.max(...good) / h.hpMax, all: full.reduce((a, b) => a + b, 0) / h.hpMax, allGood: good.reduce((a, b) => a + b, 0) / h.hpMax };
    });
    out.push({ id, name: m.name || id, n: rows.length, spread: !!m.spread, learned: (u.learn || []).includes(id), per });
  }
  return out;
}

const NAME = k => (KITS[k].name || k).replace(/ \\(stand-in\\)/, '');
const STANDIN = k => /stand-in/.test(KITS[k].name || '');
const REPORT = { acts: {} };

for (const a of ACTLIST) {
  const A = ACTS[a], E = A.enc || ENCOUNTERS, LV = LVOF(a), P = PARTY(a);
  const label = 'Area ' + areaOf({ act: a }) + ' act ' + actNo({ act: a }) + ' (ACTS[' + a + '] ' + A.name + '), level ' + LV;
  console.log('\\n## ' + label + ' | party: hero + ' + P.on.join(' + ') + (P.bench.length ? ' (bench: ' + P.bench.join(', ') + ')' : '') + ' | foeScale ' + (A.foeScale ? 'hp x' + A.foeScale.hp + ', str x' + A.foeScale.str : 'none'));
  // ---- the encounters this act draws
  const groups = [];
  const seenG = new Set();
  const addG = (enc, tag) => { const key = enc.kinds.join(',') + '|' + JSON.stringify(enc.scale || null); if (seenG.has(key)) { const g = groups.find(q => q.key === key); if (!g.tag.includes(tag)) g.tag += '/' + tag; return; } seenG.add(key); groups.push({ enc, tag, key }); };
  for (const t of ['early', 'late']) for (const enc of E[t] || []) addG(enc, t);
  if (a === 1) { for (const st of STORY_STOPS) if (st[2] === 'fight' && st[3] && st[3].kinds) addG(st[3], 'story'); addG({ name: 'At the shrine (event)', kinds: ['duskwing', 'duskwing'] }, 'event'); }
  if (a === 2) addG({ name: 'In the mist (event)', kinds: ['duskwing', 'duskwing'] }, 'event');
  if (a === 3) addG({ name: 'At the mine door (event)', kinds: ['tusker', 'tusker'] }, 'event');
  if (a >= 2 && KITS.hunter) { const L = (E.late || [])[0]; if (L) addG({ name: L.name + ', and the Hunter', kinds: L.kinds.slice(0, 2).concat('hunter') }, 'visitor'); }
  // ---- the kinds, by the context they are met in
  const kinds = [];
  const addK = (kind, enc, stop, tag) => { const sc = enc.scale || (stop === 'fight' && A.foeScale) || null; const key = kind + '|' + JSON.stringify(sc) + '|' + (enc.solo ? 1 : 0); const k0 = kinds.find(q => q.key === key); if (k0) { if (!k0.tag.split('/').includes(tag)) k0.tag += '/' + tag; return; } kinds.push({ key, kind, enc, stop, tag }); };
  for (const t of ['early', 'late']) for (const enc of E[t] || []) for (const k of enc.kinds) addK(k, { name: NAME(k), kinds: [k] }, 'fight', t);
  for (const t of ['elite', 'boss']) for (const enc of E[t] || []) for (const k of enc.kinds) addK(k, enc, t, t);
  if (a === 1) for (const st of STORY_STOPS) if (st[2] === 'elite' && st[3] && st[3].kinds) for (const k of st[3].kinds) addK(k, st[3], 'elite', 'first-run elite');
  if (a <= 3 && KITS.quickscale) addK('quickscale', { name: 'Quickscale', kinds: ['quickscale'] }, 'fight', 'visitor');
  if (typeof RW_KINDS !== 'undefined') for (const k in RW_KINDS) if (RW_KINDS[k].area === Math.ceil(a / 3) && (!RW_KINDS[k].acts || RW_KINDS[k].acts.includes(a))) addK(k, { name: NAME(k), kinds: [k] }, 'fight', 'visitor');
  if (a >= 2 && KITS.hunter) addK('hunter', { name: 'Hunter', kinds: ['hunter'] }, 'fight', 'visitor');

  // ---- table 1
  const R = REPORT.acts[a] = { label, LV, kinds: [], groups: [] };
  console.log('\\n| Foe | where | HP | STR | biggest blow on hero (unblocked / good block) | biggest blow on anyone | biggest move (all blows) | party actions to kill at 60% |');
  console.log('|---|---|---|---|---|---|---|---|');
  for (const K of kinds) {
    const solo = K.stop === 'fight';
    const def = build(a, solo ? { name: NAME(K.kind), kinds: [K.kind] } : K.enc, K.stop);
    const F = fresh(def, 1), u = F.units.find(q => q.side === 'enemy' && q.kind === K.kind);
    const B = blowsOf(F, u);
    let big = { v: 0 }, bigAny = { v: 0 }, bigMove = { v: 0 };
    for (const mv of B) for (const p of mv.per) {
      if (p.kind === 'hero' && p.big > big.v) big = { v: p.big, g: p.bigGood, mv: mv.name };
      if (p.big > bigAny.v) bigAny = { v: p.big, g: p.bigGood, mv: mv.name, who: p.kind };
      if (p.all > bigMove.v) bigMove = { v: p.all, g: p.allGood, mv: mv.name, who: p.kind, n: mv.n };
    }
    // party actions to kill it (or, for an elite or boss, to win its fight)
    const kills = [], wins = [];
    for (let s = 1; s <= N; s++) { const r = play(def, s, 0.6); if (!r) continue; if (r.won) wins.push(r.acts); const ids = F.units.filter(q => q.side === 'enemy' && q.kind === K.kind).map(q => q.id); const t = ids.map(i => r.fell[i]).filter(v => v != null); if (t.length === ids.length) kills.push(Math.max(...t)); }
    const killTxt = solo ? f1(avg(kills)) + (kills.length < N ? ' (' + kills.length + '/' + N + ' fell)' : '') : f1(avg(wins)) + ' to win (' + wins.length + '/' + N + ' won)';
    const row = { kind: K.kind, name: NAME(K.kind) + (STANDIN(K.kind) ? ' (stand-in kit)' : ''), tag: K.tag + (K.enc.scale ? ' x' + K.enc.scale.hp + ' hp' : ''), hp: u.hpMax, str: u.st.str, big, bigAny, bigMove, kill: solo ? avg(kills) : avg(wins), killN: solo ? kills.length : wins.length, solo, learn: (u.learn || []).join(',') };
    R.kinds.push(row);
    const hits = B.length ? pc(big.v) + ' / ' + pc(big.g) + ' (' + big.mv + ') | ' + pc(bigAny.v) + ' ' + bigAny.who + ' (' + bigAny.mv + ') | ' + pc(bigMove.v) + ' ' + bigMove.who + ' (' + bigMove.mv + ', ' + bigMove.n + ' blows)' : 'no damaging moves | - | -';
    console.log('| ' + row.name + (row.learn ? ' (learned ' + row.learn + ')' : '') + ' | ' + row.tag + ' | ' + row.hp + ' | ' + row.str + ' | ' + hits + ' | ' + killTxt + ' |');
    if (SHOWMOVES) for (const mv of B) console.log('    ' + mv.name + (mv.learned ? ' [learned]' : '') + (mv.spread ? ' [whole party]' : '') + ': ' + mv.per.map(p => p.kind + ' ' + p.full.join('+') + ' of ' + p.hpMax + ' (' + pc(p.all) + ', good block ' + pc(p.allGood) + ')').join('; '));
  }
  // ---- table 2
  console.log('\\n| Group | pool | ' + SKILLS.map(s => pc(s) + ': won, HP lost, rounds (actions)').join(' | ') + ' |');
  console.log('|---|---|' + SKILLS.map(() => '---').join('|') + '|');
  for (const G of groups) {
    const def = build(a, G.enc, 'fight'), cells = [], row = { name: G.enc.name, tag: G.tag, kinds: G.enc.kinds, by: {} };
    for (const sk of SKILLS) {
      const res = [];
      for (let s = 1; s <= N; s++) { const r = play(def, s, sk); if (r) res.push(r); }
      const w = res.filter(r => r.won).length, to = res.filter(r => r.timeout).length;
      const o = { won: w, n: res.length, lost: avg(res.map(r => r.lost)), rounds: avg(res.map(r => r.rounds)), acts: avg(res.map(r => r.acts)), timeouts: to };
      row.by[sk] = o;
      cells.push(w + '/' + res.length + ', ' + pc(o.lost) + ', ' + f1(o.rounds) + ' (' + f1(o.acts) + ')' + (to ? ', ' + to + ' timed out' : ''));
    }
    R.groups.push(row);
    console.log('| ' + G.enc.name + ' | ' + G.tag + ' | ' + cells.join(' | ') + ' |');
  }
}
if (errors.length) { console.log('\\nENGINE ERRORS (' + errors.length + '):'); for (const e of errors.slice(0, 30)) console.log('  ' + e); }
globalThis.REPORT = REPORT;
`, ctx);
if (process.env.JSON) fs.writeFileSync(process.env.JSON, JSON.stringify(ctx.REPORT, null, 1));
