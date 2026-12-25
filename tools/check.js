// The fight engine's checks, run with Node from the game's folder:  node tools/check.js [fights per row]
//
//  1. every move's data against the rules in moves.js;
//  2. the numbers (at the middle of the spread): how many clean chains each enemy takes, what each skill does next to a chain, and what
//     share of the hero's health each enemy blow takes;
//  3. crits: the share of blows that crit against the hero's CRIT, and the longest run without one;
//  4. bot fights at three levels of skill: won, length, and that every press was judged as the bot meant;
//  5. replays: the same seed and presses give the same fight;
//  6. drops: how often each grade of item falls, plainly and with the bonuses for playing well;
//  7. gear (v0.9.0): every recipe and effect against the data it names, what each piece gives and costs,
//     and bot fights in four sets of gear, to show what crafting does to a fight;
//  8. Ash's deleted first drawing: nothing in js/ or tools/ may name it again (he is ART.heroGC, js/hero-gc.js).
// It loads core.js, engine.js, moves.js, items.js, gear.js and glossary.js (v0.31.2: so a typo there fails here): none of them touches the page.
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..'), N = +process.argv[2] || 60;
// (2026-12-23) The parts run side by side, one process each, and print in the old order: the same checks in a third of the time.
// CHECK_PART=fights runs one on its own (data, fights, gear, auto, party, lessons, catch).
const PARTS = { data: 1, fights: 3, gear: 2, auto: 3, party: 2, lessons: 2, catch: 1 }, [PART, SHARD] = (process.env.CHECK_PART || '').split(':');          // (part: how many processes share its rows)
if (!PART) {
  const { spawn } = require('child_process'), jobs = [];
  for (const p in PARTS) for (let k = 0; k < PARTS[p]; k++) jobs.push({ p, k });
  // the long ones first, eight at a time at most
  const LONG = ['auto', 'fights', 'gear', 'party', 'lessons', 'data', 'catch'], queue = jobs.slice().sort((a, b) => LONG.indexOf(a.p) - LONG.indexOf(b.p));
  const run = J => new Promise(ok => { let o = ''; const c = spawn(process.execPath, [__filename, String(N)], { env: Object.assign({}, process.env, { CHECK_PART: J.p + ':' + J.k }) });
    c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', code => { J.o = o.replace(/\s+$/, '').split('\n'); J.code = code; ok(); }); });
  const lane = async () => { while (queue.length) await run(queue.shift()); };
  Promise.all(Array.from({ length: 8 }, lane)).then(() => {
    let bad = 0;
    for (const p in PARTS) { const S = jobs.filter(J => J.p === p), L = Math.max(...S.map(J => J.o.length));
      for (const J of S) if (J.code) { process.exitCode = 1; console.log('PART ' + p + ':' + J.k + ' FAILED (' + J.code + ')\n' + J.o.join('\n')); }
      for (let i = 0; i < L; i++) { const r = S.map(J => J.o[i]).filter(x => x != null && x !== '@skip'), b = r.length && /^@bad (\d+)/.exec(r[0]); if (b) { for (const x of r) bad += +x.slice(5); } else if (r.length) console.log(r[0]); } }
    console.log('\npresses judged differently from what the bot meant: ' + bad); if (bad) process.exitCode = 1; });
  return;
}
if (PART === 'catch') { console.log('\nSecret boss, the last hit:'); process.exit(require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'catchcheck.js')], { stdio: 'inherit' }).status ? 1 : 0); }
const ctx = { console, Math };
vm.createContext(ctx);
for (const f of ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(path.join(root, 'js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'armory', 'levels', 'upgrades', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'foetells']) vm.runInContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
// (2026-12-19) Ash's old drawing was deleted: stop at once if anything asks for it
{ const OLD = /\bART\.hero\b|\bART\[['"]hero['"]\]|\bHERO_POSES\b|\bheroRig\b|\bheroLook\b|\bart: *['"]hero['"]/, hits = [];
  const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(js|html)$/.test(e.name) && p !== __filename) fs.readFileSync(p, 'utf8').split('\n').forEach((l, i) => { if (OLD.test(l)) hits.push(path.relative(root, p) + ':' + (i + 1)); }); } };
  walk(path.join(root, 'js')); walk(path.join(root, 'tools'));
  if (hits.length) { console.log("ASH'S OLD DRAWING is named again (use ART.heroGC): " + hits.join(', ')); process.exit(1); } }
// (2026-12-24) from area 4 on a body's lines are in its own files (tells: {...}, or Object.assign(FOE_TELLS, {...})), which need the page to run: only the names are read here
ctx.HOOK_TELLS = {}; for (const f of fs.readdirSync(path.join(root, 'js', 'foes'))) { const s = fs.readFileSync(path.join(root, 'js', 'foes', f), 'utf8'); for (const m of s.matchAll(/tells: \{|FOE_TELLS, \{/g)) { let d = 1, i = m.index + m[0].length, q = null; const a = i; for (; d && i < s.length; i++) { const c = s[i]; if (q) { if (c === '\\') i++; else if (c === q) q = null; } else if (c === "'" || c === '"' || c === '`') q = c; else if (c === '{') d++; else if (c === '}') d--; } for (const k of s.slice(a, i).matchAll(/([A-Za-z_$][\w$]*): *(?=['"`{(a-zA-Z])/g)) ctx.HOOK_TELLS[k[1]] = 1; } }
ctx.N = N; ctx.PART = PART; ctx.SHARD = +SHARD || 0; ctx.SHARDS = PARTS[PART];
vm.runInContext(`
var out = [], part = 'data', kept = [];          // part: whose turn it is; only the asked part's loops run and only its lines are kept
const on = p => { if (part === PART) kept.push(...out); out.length = 0; part = p; N = p === PART ? ALLN : 0; row = 0; }, ALLN = N; on('data');
var row = 0; const notMine = () => { const no = row++ % SHARDS !== SHARD; if (no) out.push('@skip'); return no; };
for (const id in MOVES) { const b = checkMove(id); if (b.length) out.push('MOVE ' + id + ': ' + b.join('; ')); }
out.push('moves checked: ' + Object.keys(MOVES).length);
// (2026-12-10) every move an enemy uses has its line of words (js/foetells.js); old kits (...Old) are left out
{ const PARTY = ['hero', 'mage', 'duelist', 'archer', 'healer'], miss = new Set(), extra = [];
  for (const k in KITS) if (!PARTY.includes(k) && !/Old$/.test(k) && k !== 'puppet') for (const id of [].concat(KITS[k].moves || [])) if (typeof id === 'string' && MOVES[id] && !FOE_TELLS[id]) miss.add(id);
  if (typeof FOE_LEARN !== 'undefined') for (const k in FOE_LEARN) for (const act in FOE_LEARN[k]) for (const id of FOE_LEARN[k][act].moves || []) if (!FOE_TELLS[id]) miss.add(id);          // (2026-12-23: the ones it learns later were never looked at)
  if (typeof FP_IDS !== 'undefined') for (const id of FP_IDS) if (!FOE_TELLS[id]) miss.add(id);
  for (const id in FOE_TELLS) if (!MOVES[id]) extra.push(id);
  for (const id in HOOK_TELLS) miss.delete(id);
  if (miss.size) out.push('FOE TELLS missing: ' + [...miss].join(', '));
  if (extra.length) out.push('FOE TELLS for no move: ' + extra.join(', ')); }

// ---- the numbers
const unit = kind => ({ kind, st: Object.assign({}, STATS0, KITS[kind].stats), hp: KITS[kind].hp });
const H = unit('hero'), pct = v => Math.round(v * 100) + '%';
const total = (id, foe, t) => MOVES[id].blows.reduce((n, b) => n + fightDamage(H, foe, b, MOVES[id], t), 0);
const scale = id => MOVES[id].blows.filter(b => !b.beat || b.str || b.mag).map(b => (b.str ? pct(b.str) + ' STR' : '') + (b.mag ? ' + ' + pct(b.mag) + ' MAG' : '')).join(', ');
out.push('', 'HERO  HP ' + H.hp + '  ' + Object.entries(H.st).map(e => e[0].toUpperCase() + ' ' + e[1]).join('  '));
for (const id of [KITS.hero.basic, ...KITS.hero.skills, KITS.hero.ult]) out.push('  ' + MOVES[id].name + ': ' + scale(id) + '  ·  delay ' + (MOVES[id].delay || 1) + '  ·  ' + (MOVES[id].cost || 0) + ' Focus');
for (const kind of ['tusker', 'duskwing', 'golem']) {
  const E = unit(kind), K = KITS[kind], chain = total(K ? 'heroChain' : '', E, 1.5);
  out.push('', K.name.toUpperCase() + '  HP ' + E.hp + '  STR ' + E.st.str + '  DEF ' + E.st.def + '  RES ' + E.st.res + (E.st.plate ? '  PLATE ' + E.st.plate : '') + '  SPD ' + E.st.spd + '  stagger ' + K.stagger);
  out.push('  a clean chain ' + chain + ' (good ' + total('heroChain', E, 1) + '): ' + (E.hp / chain).toFixed(1) + ' clean chains to fell it, ' + (K.stagger / 18 / 1).toFixed(1) + ' to break it');
  out.push('  clean, against a clean chain: ' + KITS.hero.skills.concat(KITS.hero.ult).map(id => MOVES[id].name + ' ' + total(id, E, 1.5) + ' (x' + (total(id, E, 1.5) / chain).toFixed(2) + ')').join(', '));
  const counter = fightDamage(H, E, { str: KITS.hero.counter }, null, CRIT_BASE);
  out.push('  a counter ' + counter + ' (x' + (counter / chain).toFixed(2) + ' of a chain)');
  if (E.st.plate) { const B = Object.assign({}, E, { broken: true }); out.push('  Plate ' + E.st.plate + ' off the physical half of each blow. Without it (as when broken, before the break bonus): chain ' + MOVES.heroChain.blows.reduce((n, b) => n + fightDamage(H, B, b, MOVES.heroChain, 1.5), 0) + ', Quick Slash ' + fightDamage(H, B, MOVES.quickSlash.blows[0], MOVES.quickSlash, 1.5) + ', Heartfire ' + fightDamage(H, B, MOVES.heartfire.blows[0], MOVES.heartfire, 1.5)); }
  out.push('  it hits: ' + K.moves.map(id => MOVES[id].name + ' ' + MOVES[id].blows.map(b => { const d = fightDamage(E, H, b, MOVES[id], 1); return d + ' (' + pct(d / H.hp) + ')'; }).join(' + ')).join(',  '));
}

// ---- crits: plain share and dry spells, from the engine's own roll
out.push('', 'CRITS (200000 blows each, half of them clean)');
for (const crit of [5, 15, 30, 45]) {
  const F = { critRng: makeRng(7) }, u = { st: { crit }, luck: LUCK_START };
  let hits = 0, dry = 0, worst = 0, pairs = 0, last = false, want = 0;
  for (let i = 0; i < 200000; i++) {
    const clean = i % 2 === 0, c = fightCrit(F, u, clean);
    want += critChance(u, clean);
    if (c) { hits++; if (last) pairs++; worst = Math.max(worst, dry); dry = 0; } else dry++;
    last = c;
  }
  out.push('  CRIT ' + crit + '%: wanted ' + (want / 2000).toFixed(1) + '%, got ' + (hits / 2000).toFixed(1) + '%, longest run without one ' + worst + ', back to back ' + (pairs / hits * 100).toFixed(1) + '%');
}

// ---- bot fights
on('fights');
out.push('', 'BOT FIGHTS (' + N + ' each)');
let bad = 0;
for (const fight of ['golem', 'tuskers', 'pack', 'shellDuo']) for (const skill of [0.3, 0.6, 0.9]) {          // (shellDuo: the shell beast against the hero and the mage)
  if (notMine()) continue;
  let won = 0, mm = 0, T = 0, hp = 0, turns = 0, skills = 0, crits = 0, blows = 0, list = [];
  for (let s = 1; s <= N; s++) {
    const r = botRun(FIGHTS[fight], { seed: s, skill, windows: 'normal' });
    mm += r.mismatch; if (r.mismatch && list.length < 3) list.push(r.list[0]);
    if (r.F.over === 'won') { won++; hp += r.F.units[0].hp; }
    T += r.F.t; turns += r.F.stats.turns; crits += r.F.stats.crits; blows += r.F.stats.clean + r.F.stats.good;
    for (const i of r.F.inputs) if (i[1] === 'choose' && MOVES[i[2]].cost) skills++;
  }
  bad += mm;
  out.push('  ' + fight + ' at ' + pct(skill) + ' clean: won ' + won + '/' + N + ', ' + (T / N).toFixed(1) + ' s, health left ' + Math.round(hp / Math.max(1, won)) + ', turns ' + (turns / N).toFixed(1) + ', skills ' + (skills / N).toFixed(1) + ', crits ' + (crits / N).toFixed(1) + ', judged differently ' + mm + (list.length ? ' ' + JSON.stringify(list) : ''));
}
// ---- drops: 100000 kills of each
on('data');
out.push('', 'DROPS (share of kills that give at least one; 100000 kills each)');
for (const [label, kind, node, o, untouched] of [['Tusker', 'tusker', 'fight', {}, false], ['Tusker, felled while broken', 'tusker', 'fight', { fellBroken: true }, false], ['Tusker, 2 counters', 'tusker', 'fight', { countered: 2 }, false], ['Tusker, untouched fight', 'tusker', 'fight', {}, true],
  ['Golem (elite)', 'golem', 'elite', {}, false], ['Golem, broken and untouched', 'golem', 'elite', { fellBroken: true }, true], ['Boss', 'golem', 'boss', {}, false]]) {
  const r = makeRng(11), n = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, M = 100000;
  let embers = 0, items = 0, prints = 0, relics = 0;
  for (let i = 0; i < M; i++) { const D = dropsFor(r, [Object.assign({ kind }, o)], node, untouched), seen = {}; embers += D.embers; for (const [id, c] of D.items) { if (ITEMS[id].kind === 'print') prints++; else if (ITEMS[id].kind === 'relic') relics++; else { items += c; seen[ITEMS[id].rar] = 1; } } for (const k in seen) n[k]++; }
  out.push('  ' + label + ': ' + [1, 2, 3, 4, 5].map(k => RARITY[k].name.toLowerCase() + ' ' + (n[k] / M * 100).toFixed(n[k] / M < 0.1 ? 1 : 0) + '%').join(', ') + '  ·  ' + (items / M).toFixed(2) + ' items, ' + (embers / M).toFixed(1) + ' embers  ·  a blueprint ' + (prints / M * 100).toFixed(1) + '%, a relic ' + (relics / M * 100).toFixed(1) + '% (with none found yet)');
}

// ---- gear
out.push('', 'GEAR (' + Object.keys(GEAR).length + ' pieces: ' + Object.keys(GEAR).filter(id => GEAR[id].known).length + ' known from the start, ' + Object.keys(GEAR).filter(id => !GEAR[id].known && !GEAR[id].relic).length + ' blueprints to find, ' + Object.keys(GEAR).filter(id => GEAR[id].relic).length + ' relics)');
var gearBad = 0;
for (const id in GEAR) {
  const G = GEAR[id], bad = [];
  if (!SLOTS.includes(G.slot)) bad.push('slot');
  if (!RARITY[G.rar]) bad.push('rarity');
  for (const [m] of G.needs || []) if (!ITEMS[m]) bad.push('needs ' + m);
  if (!G.relic && !G.base && !(G.needs && G.needs.length)) bad.push('no recipe');
  for (const fx of [G.fx, G.fx5]) for (const k in fx || {}) if (!(k in FIGHT_MODS)) bad.push('effect ' + k);
  if (!!G.fx !== !!G.text || !!G.fx5 !== !!G.text5) bad.push('effect without words');
  if (G.rar > 1 && !G.fx) bad.push('no effect');
  for (const k in G.stat) if (!STAT_NAME[k]) bad.push('stat ' + k);
  if (G.rar === 5 || (G.needs || []).some(e => ITEMS[e[0]] && ITEMS[e[0]].rar > G.rar)) { if ((G.needs || []).some(e => ITEMS[e[0]].rar > G.rar)) bad.push('a material rarer than the piece'); }
  if (bad.length) { gearBad++; out.push('  BAD ' + id + ': ' + bad.join('; ')); }
  const line = lv => Object.entries(gearStat(G, lv)).map(e => statText(e[0], e[1])).join(', ');
  let mats = 0, emb = 0;
  for (let lv = 0; lv < TEMPER_MAX; lv++) { const C = temperCost(G, lv); emb += C.embers; for (const e of C.needs) mats += e[1]; }
  out.push('  ' + RARITY[G.rar].name + ' ' + SLOT_NAME[G.slot].toLowerCase() + '  ' + G.name + ':  ' + line(0) + '  |  +5: ' + line(5) + '  |  ' + (G.relic ? 'relic' : G.base ? 'base gear' : G.needs.map(e => e[1] + ' ' + ITEMS[e[0]].name).join(', ') + ', ' + G.embers + ' embers') + '  |  to +5: ' + (mats ? mats + ' more, ' : '') + emb + ' embers');
}
out.push('  recipes and effects that name something missing: ' + gearBad);
// (v0.41.0) every weapon has a look, ten or more for each fighter; every move learned exists and is in its fighter's arts
{
  const kinds = ['hero', 'mage', 'duelist', 'archer', 'healer'], n = {};
  for (const id in GEAR) if (GEAR[id].slot === 'weapon') { const k = GEAR[id].who || 'hero'; n[k] = (n[k] || 0) + 1; if (!WEAPON_LOOKS[id]) out.push('LOOK ' + id + ': no look'); }
  for (const k of kinds) if ((n[k] || 0) < 10) out.push('WEAPONS ' + k + ': only ' + (n[k] || 0));
  for (const k in LEARN) for (const id in LEARN[k]) if (!MOVES[id] || !ARTS[k] || !ARTS[k].skills.concat(ARTS[k].ults).includes(id)) out.push('LEARN ' + k + ' ' + id + ': not a move of theirs');
  for (const k of kinds) { const s = (ARTS[k] ? ARTS[k].skills : KITS[k].skills).filter(id => !LEARN[k] || !LEARN[k][id]); if (s.length < 1) out.push('LEARN ' + k + ': starts with no skill'); }
  let need = 0; for (let l = 1; l < LV_MAX; l++) need += lvNeed(l);
  out.push('  weapons: ' + kinds.map(k => k + ' ' + n[k]).join(', ') + '  ·  levels: ' + LV_MAX + ', ' + need + ' experience in all (a run is about ' + (6 * LV_XP.normal * 2 + LV_XP.elite + LV_XP.boss) + ')');
}
on('gear');
const SETS = [['no gear', []], ['common set', [['hideEdge', 0], ['boarhideCoat', 0], ['tuskToken', 0]]], ['rare set', [['tuskblade', 0], ['bastionCoat', 0], ['duskCharm', 0]]],
  ['epic set at +5', [['runebreaker', 5], ['runeboundMail', 5], ['emberLocket', 5]]], ['the best, at +5', [['emberfall', 5], ['mirrorMail', 5], ['gamblersDie', 5]]]];
out.push('', 'BOT FIGHTS IN GEAR (the golem, ' + N + ' each: won, seconds, health left of the maximum)');
for (const [label, set] of SETS) {
  if (notMine()) continue;
  const Hw = heroWith(set.map(e => ({ id: e[0], lv: e[1] }))), def = Object.assign({}, FIGHTS.golem, { heroes: [Object.assign({}, FIGHTS.golem.heroes[0], { hpMax: Hw.hp, stats: Hw.st })] });
  const cells = [];
  for (const skill of [0.3, 0.6, 0.9]) {
    let won = 0, T = 0, hp = 0, mm = 0;
    for (let s = 1; s <= N; s++) { const r = botRun(def, { seed: s, skill, windows: 'normal', mods: Hw.mods }); mm += r.mismatch; if (r.F.over === 'won') { won++; hp += r.F.units[0].hp; } T += r.F.t; }
    bad += mm;
    cells.push(pct(skill) + ': ' + won + '/' + N + ', ' + (T / N).toFixed(1) + ' s, ' + Math.round(hp / Math.max(1, won)) + '/' + Hw.hp);
  }
  out.push('  ' + label + ' (HP ' + Hw.hp + ', STR ' + Hw.st.str + ', DEF ' + Hw.st.def + ', SPD ' + Hw.st.spd + ', CRIT ' + Hw.st.crit + '%):  ' + cells.join('   '));
}

// ---- auto-battle (v0.33.0): the AI must value every move of every kit (a number, never NaN) and win with the whole
// party at middling timing. When a move is added it must be taught to js/auto.js (memory: auto-battle-ai).
on('auto');
out.push('', 'AUTO-BATTLE (the whole party, ' + Math.min(N, 12) + ' each at 60% timing: won, seconds)');
{
  let nan = 0;
  const orig = autoOptions, NA = Math.min(N, 12);
  for (const fight of ['golem', 'pack', 'shell']) {
    if (notMine()) continue;
    const def = withParty(FIGHTS[fight], ['mage', 'duelist', 'archer', 'healer'].map(kind => ({ kind })));
    let won = 0, T = 0;
    for (let s = 1; s <= NA; s++) {
      const F = makeFight(def, { seed: s, windows: 'normal' }), B = botMake(F, { seed: s, skill: 0.6, auto: true });
      while (!F.over && F.t < 900) {
        if (F.phase === 'menu' && F.turn.side === 'hero') for (const o of orig(F)) if (!isFinite(o.v)) nan++;
        botStep(B); F.step(); F.events.length = 0;
      }
      if (F.over === 'won') won++; T += F.t;
    }
    if (won < NA) bad++;
    out.push('  ' + fight + ': ' + won + '/' + NA + ', ' + (T / NA).toFixed(0) + ' s');
  }
  if (nan) { bad++; out.push('AUTO: ' + nan + ' choices valued as not a number'); }
}

on('data');
// ---- trading up (v0.11.0): three of a part for one of its monster's next grade, never into the rarest
out.push('', 'TRADING UP: ' + TRADE_N + ' for 1');
for (const id in ITEMS) {
  const to = tradeOf(id);
  if (!to) continue;
  const A = ITEMS[id], Z = ITEMS[to];
  if (!Z || Z.rar !== A.rar + 1 || Z.from !== A.from || Z.rar >= 4) out.push('TRADE ' + id + ': a bad trade into ' + to);
  out.push('  ' + A.name + ' > ' + Z.name + ' (' + RARITY[A.rar].name + ' > ' + RARITY[Z.rar].name + ')');
}
for (const id in ITEMS) if (ITEMS[id].kind !== 'part' && tradeOf(id)) out.push('TRADE ' + id + ': only parts trade up');

// ---- the party (v0.13.0): the mage's numbers, and bot fights with the two of them
const Mg = unit('mage');
out.push('', 'MAGE  HP ' + Mg.hp + '  ' + Object.entries(Mg.st).map(e => e[0].toUpperCase() + ' ' + e[1]).join('  '));
for (const id of [KITS.mage.basic, ...KITS.mage.skills, KITS.mage.ult]) { const m = MOVES[id]; out.push('  ' + m.name + (m.seq ? ' (' + m.seq.split('').join('-') + ')' : '') + ': ' + m.blows.filter(b => !b.beat).map(blowScale).join(', ') + (m.all ? '  ·  every enemy' : '') + (m.el ? '  ·  ' + m.el : '') + '  ·  delay ' + (m.delay || 1) + '  ·  ' + (m.cost || 0) + ' Focus'); }
const mtotal = (id, foe, t) => MOVES[id].blows.reduce((n, b) => n + (b.beat || b.heal || b.ward || b.quicken ? 0 : fightDamage(Mg, foe, b, MOVES[id], t)), 0);
for (const kind of ['tusker', 'duskwing', 'golem']) {
  const E = unit(kind), K = KITS[kind], chain = total('heroChain', E, 1.5);
  out.push('  on a ' + K.name + (K.weak ? ' (weak ' + K.weak.join(', ') + ')' : '') + (K.resist ? ' (resists ' + K.resist.join(', ') + ')' : '') + ': ' + ['wispBolts', 'frostLance', 'stormLattice'].map(id => MOVES[id].name + ' ' + mtotal(id, E, 1.5) + ' (x' + (mtotal(id, E, 1.5) / chain).toFixed(2) + ' of his chain)').join(', '));
  out.push('    it hits her: ' + K.moves.map(id => MOVES[id].name + ' ' + MOVES[id].blows.map(b => { const d = fightDamage(E, Mg, b, MOVES[id], 1); return d + ' (' + pct(d / Mg.hp) + ')'; }).join(' + ')).join(',  '));
}
out.push('  Tidemend, every key clean: ' + Math.round(1.8 * Mg.st.mag * DMG_K) + ' (' + pct(1.8 * Mg.st.mag * DMG_K / H.hp) + ' of his health)');
on('party');
out.push('', 'PARTY BOT FIGHTS (the hero and the mage; enemies x' + PARTY_HP + ' health, x' + PARTY_STR + ' strength; ' + N + ' each)');
for (const fight of ['golem', 'tuskers', 'pack']) for (const skill of [0.3, 0.6, 0.9]) for (const blind of [false]) {
  if (notMine()) continue;
  let won = 0, mm = 0, T = 0, hp = [0, 0], turns = 0, spells = 0, heals = 0, list = [];
  const def = withParty(FIGHTS[fight], [{ kind: 'mage' }]);
  for (let s = 1; s <= N; s++) {
    const r = botRun(def, { seed: s, skill, windows: 'normal', blind });
    mm += r.mismatch; if (r.mismatch && list.length < 3) list.push(r.list[0]);
    if (r.F.over === 'won') { won++; hp[0] += r.F.units[0].hp; hp[1] += r.F.units[1].hp; }
    T += r.F.t; turns += r.F.stats.turns;
    for (const i of r.F.inputs) if (i[1] === 'choose' && MOVES[i[2]].kind === 'cast') { spells++; if (MOVES[i[2]].heal || MOVES[i[2]].ally) heals++; }
  }
  bad += mm;
  out.push('  ' + fight + ' at ' + pct(skill) + (blind ? ' blind' : '') + ': won ' + won + '/' + N + ', ' + (T / N).toFixed(1) + ' s, health left ' + Math.round(hp[0] / Math.max(1, won)) + ' + ' + Math.round(hp[1] / Math.max(1, won)) + ', turns ' + (turns / N).toFixed(1) + ', spells ' + (spells / N).toFixed(1) + ' (mends ' + (heals / N).toFixed(1) + '), judged differently ' + mm + (list.length ? ' ' + JSON.stringify(list) : ''));
}
const dp = s => botRun(withParty(FIGHTS.pack, [{ kind: 'mage' }]), { seed: s, skill: 0.6 }).F.digest;
out.push('party replay digests equal: ' + (dp(5) === dp(5)) + ', differ by seed: ' + (dp(5) !== dp(6)));

const d = s => botRun(FIGHTS.pack, { seed: s, skill: 0.6 }).F.digest;
out.push('', 'replay digests equal: ' + (d(5) === d(5)) + ', differ by seed: ' + (d(5) !== d(6)));

// ---- the master's lessons (v0.20.0, js/lessons.js; v0.20.1 in courses): the bot plays each course through,
// reading each line at once. Per lesson: passed (P) or let go after three tries (G), and the tries it took.
on('lessons');
out.push('', 'LESSONS (bot, each line read at once)');
for (const c of LESSON_COURSES) for (const skill of [0.3, 0.6, 0.9]) {
  if (notMine()) continue;
  const pass = c.lessons.map(() => [0, 0, 0]);
  let ended = 0, T = 0, clean = 0;
  for (let s = 1; s <= N; s++) {
    const F = makeFight(lessonFight(c), { seed: s }), L = F.script = makeLessons(F, c), B = botMake(F, { seed: s, skill });
    while (!F.over && F.t < 900 && L.phase !== 'end') {
      if (L.phase === 'say' && F.phase === 'gap') L.ack();
      botStep(B); F.step();
      for (const e of F.events) L.judge(e);
      F.events.length = 0;
      L.tick();
    }
    if (L.phase === 'end') ended++;
    if (L.clean) clean++;
    T += F.t;
    L.log.forEach(r => { pass[r.i][r.letGo ? 1 : 0]++; pass[r.i][2] += r.tries; });
  }
  out.push('  ' + c.id + ' at ' + pct(skill) + ': ended ' + ended + '/' + N + ', rewarded ' + clean + ', ' + (T / N).toFixed(0) + ' s  ·  ' + c.lessons.map((id, k) => id + ' P' + pass[k][0] + ' G' + pass[k][1] + ' tries ' + (pass[k][2] / N).toFixed(1)).join(', '));
}
out.push('@bad ' + bad); on('end');
`, ctx);
console.log(ctx.kept.join('\n'));
