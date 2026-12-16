// The animation pass's coverage ledger (plan 59), built from the game's own data, run with Node from the game's folder:
//   node tools/animledger.js            writes docs/anim-pass/audit.csv (one row per fighter) and actions.csv (one row per move)
//   node tools/animledger.js --sum      prints the counts only
// It loads the same files as tools/check.js, so KITS and MOVES are the real roster. What it can tell from data:
// who uses each move, its landing times and length, how many pose keys carry it, whether a swing smear or
// slash is drawn, and how many effect files name it. What it can't tell is how a move looks: the status
// column starts at "mapped" and only a filmed, judged move becomes "verified" (by hand, in status.csv).
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..'), J = (...p) => path.join(root, ...p);
const ctx = { console, Math };
vm.createContext(ctx);
const MOVEFILES = ['core', 'engine', 'moves', 'shellbeast-moves', ...fs.readdirSync(J('js', 'foes')).filter(n => n.endsWith('-moves.js')).map(n => 'foes/' + n.slice(0, -3)), 'party-moves', 'arts', 'items', 'gear', 'weapons', 'levels', 'plus/hero', 'plus/mage', 'plus/duelist', 'plus/archer', 'plus/archer-lore', 'plus/healer', 'lessons', 'glossary', 'auto', 'foetells'];
for (const f of MOVEFILES) vm.runInContext(fs.readFileSync(J('js', f + '.js'), 'utf8').replace(/^const /gm, 'var ').replace(/^let /gm, 'var '), ctx);
vm.runInContext('globalThis.__K = KITS; globalThis.__M = MOVES;', ctx);
const KITS = ctx.__K, MOVES = ctx.__M;

// the drawing side: every script that isn't move data
const draw = [];
for (const dir of ['js', 'js/foes', 'js/plus']) for (const n of fs.readdirSync(J(dir))) {
  if (!n.endsWith('.js')) continue;
  const rel = dir + '/' + n;
  if (MOVEFILES.some(f => 'js/' + f + '.js' === rel) && !rel.startsWith('js/plus/')) continue;          // (js/plus holds moves and their drawing together)
  draw.push({ rel, src: fs.readFileSync(J(dir, n), 'utf8') });
}
const refsOf = id => { const re = new RegExp("['\"`.]" + id.replace(/[$]/g, '\\$') + "\\b", 'g'); return draw.filter(d => re.test(d.src)).map(d => d.rel); };

const ownFx = (k, K) => [K.art + '-fx', K.art + '2-fx', k + '-fx', k + '2-fx'].map(n => 'js/foes/' + n + '.js').filter((p, i, L) => L.indexOf(p) === i && fs.existsSync(J(p)));
const PARTY = ['hero', 'mage', 'duelist', 'archer', 'healer'];
const roleOf = (k, K) => PARTY.includes(k) ? 'player' : /Old$/.test(k) ? 'retired' : K.boss ? 'boss' : K.elite ? 'elite' : K.passive ? 'passive' : k === 'puppet' || k === 'post' ? 'test' : 'common';
const movesOf = K => [K.basic, ...(K.skills || []), K.ult, K.brace, ...[].concat(K.moves || [])].filter(id => typeof id === 'string' && MOVES[id]);

// who uses each move (several kits can share one, and party moves earned later sit only in MOVES with who)
const users = {};
for (const k in KITS) for (const id of movesOf(KITS[k])) (users[id] = users[id] || new Set()).add(k);
for (const id in MOVES) if (!users[id]) { const w = MOVES[id].who; (users[id] = new Set()).add(w ? (Object.keys(KITS).find(k => KITS[k].art === w) || w) : '?'); }

const csv = v => { const s = v === undefined || v === null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const row = a => a.map(csv).join(',');

const actions = [];
for (const id in MOVES) {
  const m = MOVES[id], B = m.blows || [];
  const at = B.map(b => b.at).filter(x => typeof x === 'number');
  const last = at.length ? Math.max(...at) : 0, ms = Math.round(1000 * (last + (m.end || 0)));
  const poses = (m.lead || []).length + B.reduce((n, b) => n + (b.keys || []).length, 0) + (m.tail || []).length;
  const leadPoses = (m.lead || []).length + (B[0] && B[0].keys ? B[0].keys.filter(k => k[0] < 0).length : 0);
  const smear = B.filter(b => !b.body && b.slash !== false).length, body = B.filter(b => b.body).length;
  const R = refsOf(id), fxFiles = R.filter(r => /fx|view|skillfx|partyfx|magefx|pair|payoff|herofin|sigfx|echofx|vfxgen|-big|-sun|-clash|-last|-epic|-halo|-sky/.test(r));
  for (const u of users[id]) {
    const K = KITS[u] || {}, role = roleOf(u, K), own = ownFx(u, K), flags = [];
    if (!m.ranged && !m.ally && B.length && leadPoses < 2) flags.push('one-pose wind-up?');
    if (B.length && !R.length && !own.length) flags.push('no effects found by name (check by eye)');
    actions.push({ unit_id: u, role, action: id, name: typeof m.name === 'string' ? m.name : '', blows: B.length, landings_ms: at.map(x => Math.round(x * 1000)).join(';'), active_ms: ms, poses, smear, body, ranged: m.ranged ? 'yes' : '', kind: m.kind || (m.ult ? 'ult' : ''), el: m.el || '', fx_files: [...new Set([...fxFiles, ...own])].join(';'), refs: R.length, flags: flags.join('; ') });
  }
}
actions.sort((a, b) => (a.unit_id < b.unit_id ? -1 : a.unit_id > b.unit_id ? 1 : a.action < b.action ? -1 : 1));

// hand-kept verdicts: unit_id,action,status,evidence,notes (status: pilot, implemented, verified, exception, blocked, intentionally_static)
const ST = {};
const stPath = J('docs', 'anim-pass', 'status.csv');
if (fs.existsSync(stPath)) for (const line of fs.readFileSync(stPath, 'utf8').split(/\r?\n/).slice(1)) { if (!line.trim()) continue; const [u, act, status, evidence, ...notes] = line.split(','); ST[u + '/' + act] = { status, evidence, notes: notes.join(',') }; }

const audit = [];
for (const k in KITS) {
  const K = KITS[k], role = roleOf(k, K), A = actions.filter(a => a.unit_id === k);
  const fxFile = ownFx(k, K);
  const unitSt = ST[k + '/*'];
  const verified = A.filter(a => (ST[k + '/' + a.action] || {}).status === 'verified').length;
  audit.push({ unit_id: k, name: typeof K.name === 'string' ? K.name : k, role, art: K.art || '', action_count: A.length, applicable_count: role === 'retired' || role === 'test' ? 0 : A.length, verified_count: verified,
    fx_file: fxFile.join(';'), flagged: A.filter(a => a.flags).length,
    status: unitSt ? unitSt.status : role === 'retired' ? 'intentionally_static' : role === 'passive' && !A.length ? 'intentionally_static' : 'mapped',
    exception: role === 'retired' ? 'old kit kept for tools, not in the game' : role === 'test' ? 'test dummy' : '', evidence: unitSt ? unitSt.evidence : '' });
}

for (const a of actions) { const s = ST[a.unit_id + '/' + a.action]; a.status = s ? s.status : a.role === 'retired' || a.role === 'test' ? 'intentionally_static' : 'mapped'; a.evidence = s ? s.evidence : ''; a.notes = s ? s.notes : ''; }

const live = actions.filter(a => a.role !== 'retired' && a.role !== 'test');
const sum = [
  'fighters: ' + audit.length + ' (' + ['player', 'boss', 'elite', 'common', 'passive', 'retired', 'test'].map(r => r + ' ' + audit.filter(u => u.role === r).length).join(', ') + ')',
  'moves in MOVES: ' + Object.keys(MOVES).length + '; fighter x move rows: ' + actions.length + '; in play: ' + live.length,
  'verified: ' + live.filter(a => a.status === 'verified').length + ' / ' + live.length + ' moves, ' + audit.filter(u => u.applicable_count && u.verified_count === u.applicable_count).length + ' / ' + audit.filter(u => u.applicable_count).length + ' fighters',
  'by status: ' + [...new Set(live.map(a => a.status))].map(s => s + ' ' + live.filter(a => a.status === s).length).join(', '),
  'flagged for a look: ' + live.filter(a => a.flags).length + ' (' + ['one-pose wind-up?', 'no effects found by name (check by eye)'].map(f => f + ' ' + live.filter(a => a.flags.includes(f)).length).join(', ') + ')',
];
if (process.argv.includes('--sum')) { console.log(sum.join('\n')); process.exit(0); }

fs.mkdirSync(J('docs', 'anim-pass'), { recursive: true });
const AC = ['unit_id', 'role', 'action', 'name', 'blows', 'landings_ms', 'active_ms', 'poses', 'smear', 'body', 'ranged', 'kind', 'el', 'fx_files', 'refs', 'flags', 'status', 'evidence', 'notes'];
fs.writeFileSync(J('docs', 'anim-pass', 'actions.csv'), [AC.join(','), ...actions.map(a => row(AC.map(c => a[c])))].join('\n') + '\n');
const UC = ['unit_id', 'name', 'role', 'art', 'action_count', 'applicable_count', 'verified_count', 'fx_file', 'flagged', 'status', 'exception', 'evidence'];
fs.writeFileSync(J('docs', 'anim-pass', 'audit.csv'), [UC.join(','), ...audit.map(u => row(UC.map(c => u[c])))].join('\n') + '\n');
console.log(sum.join('\n'));
console.log('wrote docs/anim-pass/audit.csv and actions.csv');
