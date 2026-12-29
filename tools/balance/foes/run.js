// Run from the project root with Node 24 and Chrome. No game source is written.
'use strict';
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { spawnSync } = require('node:child_process');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
const profile = process.argv[2] || 'main', shards = process.argv[3] || '3';
const base = { gifts:true, seed0:1363, areas:[1,2,3,4,5,6], stages:['early','late','elite','boss','opt','arena','event','hunt','spar'] };
const profiles = {
  pilot: { skills:[.65], n:1, checks:true },
  main: { skills:[.65], n:6, ns:{elite:12,boss:32,opt:24,arena:6}, checks:true },
  sweep: { skills:[.40,.85,1], n:2, ns:{elite:4,boss:12,opt:8,arena:3} },
  // Keep optional fixtures while assigning row IDs, without playing them.
  focus: { skills:[.40,.85,1], n:6, stages:['boss','duel','opt'], ns:{opt:0}, finalCheck:true, cache:true },
  juggler: { skills:[.65], n:24, only:'The Juggler', diagnoseJuggler:true },
  replay: { skills:[.65], n:2, only:['Bearer','Whaler','Black Sun','Rival','Nobody','Glassblower','The Gate','Dealer','Stranger'] },
};
if (!profiles[profile]) throw Error('Use pilot, main, sweep, focus, juggler or replay');
const options = {...base, ...profiles[profile], ...JSON.parse(process.argv[4] || '{}')};
const out = process.argv[5] || path.join(os.tmpdir(), 'hyuu-foes-' + profile + '.json');
// Use upstream party, equipment, boons and encounter variants verbatim. Fail
// loudly if a future edit changes the setup boundary.
const fights = read('../../audit/fights.js'), boundary = fights.indexOf('  const want = ROWS.filter(');
if (boundary < 0 || !fights.includes('function party(act,')) throw Error('Recheck fights.js setup');
const checks = options.checks ? ['phase-priority','enemy-defenses','stun-guard','bearer-delay','enemy-buffs','party-effects'] : [];
if (options.finalCheck) checks.push('final-phase');
const parts = checks.map(k => JSON.stringify(k) + ': (\n' + read('../../audit/' + k + '.js').trim().replace(/;$/, '') + '\n)');
if (profile === 'focus') {
  parts.push('"stockJuggler": (\n' + fights.trim().replace(/;$/, '') + '\n)');
}
const job = fights.slice(0, boundary) + '\nconst checks = {' + parts.join(',\n') + '};\nreturn await (' + read('record.js') + '\n)();\n}';
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'hyuu-foes-')), file = path.join(scratch, 'job.js');
try {
  fs.writeFileSync(file, job);
  const run = spawnSync(process.execPath, [path.join(here,'../../audit.js'),file,out,shards,JSON.stringify(options)],
    { stdio:'inherit', env:{...process.env,SHOW:'0'} });
  if (run.status !== 0) throw run.error || Error('Headless audit failed');
  const rows = JSON.parse(fs.readFileSync(out, 'utf8')), failures = rows.filter(x => x.error || x.timeout);
  console.log(profile, out, rows.length, 'rows,', failures.length, 'errors or timeouts', failures.slice(0,5));
  if (failures.length) process.exitCode = 1;
} finally {
  fs.unlinkSync(file);
  fs.rmdirSync(scratch);
}
