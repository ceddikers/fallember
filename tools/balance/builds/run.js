'use strict';
// From the project root: node tools/balance/builds/run.js [seeds] [tabs]
// A scratch copy of the existing browser fixtures keeps their loadouts and
// story flags in sync. No game file or original audit is patched.
const path = require('node:path'), fs = require('node:fs'), os = require('node:os');
const { execFileSync } = require('node:child_process');
const base = path.resolve(__dirname, '../../..'), audit = path.join(base, 'tools/audit');
const out = path.join(base, 'docs/balance/builds');
const n = Number(process.argv[2] || 7), tabs = Number(process.argv[3] || 2);
const job = process.argv[4] || 'all';
if (![n, tabs].every(v => Number.isInteger(v) && v > 0)) throw Error('Expected positive seed and tab counts.');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hyuu-build-grid-'));
const read = f => fs.readFileSync(f, 'utf8');
const get = file => JSON.parse(read(file));
const write = (file, rows) => fs.writeFileSync(path.join(out, file), '[\n' + rows.map(o => JSON.stringify(o)).join(',\n') + '\n]\n');
fs.mkdirSync(out, { recursive: true });
function fragment(file, start, end) {
  const s = read(path.join(audit, file));
  const i = s.indexOf(start), j = s.indexOf(end, i + 1);
  if (i < 0 || j < 0) throw Error('Update fixture anchors in ' + file);
  return s.slice(i, j);
}
function run(name, src, args, workers) {
  const file = path.join(tmp, name + '.js'), data = path.join(tmp, name + '.json');
  fs.writeFileSync(file, src);
  execFileSync(process.execPath, [audit + '.js', file, data, String(workers), JSON.stringify(args)],
    { cwd: base, stdio: 'inherit', env: { ...process.env, SHOW: '0' } });
  return get(data);
}
function jobs() {
  if (['all','economy'].includes(job)) {
    const rows = process.env.BUILD_ECONOMY ? get(process.env.BUILD_ECONOMY) :
      run('economy', read(path.join(audit, 'economy-stress.js')), { n: 100 }, tabs);
    if (rows.length !== 1200) throw Error('Incomplete economy run');
    const summary = [];
    for (const demand of [2,1]) for (let area = 1; area <= 6; area++) {
      const r = rows.filter(x => x.area === area && x.demand === demand).sort((a,b) => a.seed-b.seed);
      if (r.length !== 100) throw Error('Missing economy trials');
      const data = { area, demand, n: r.length, shortAreas:r.filter(x=>x.short>0).length,
        noShop:r.filter(x=>!x.shops).length, boughtPotion:r.filter(x=>x.potions>0).length };
      for (const key of ['gold','left','shops','affordable','bought','consumed','potions','short','tempers','embers','newGear','materials','canCraft','trades','made','temper'])
        data[key] = r.reduce((v,x) => v + (key === 'made' ? Number(!!x[key]) : x[key] || 0), 0);
      summary.push(data);
    }
    write('economy.json', summary);
  }
  if (['all','roads'].includes(job)) {
    const source = read(path.join(__dirname, 'roads.js')).replace('// MAP_AND_XP',
      fragment('progression.js', 'function route(', 'const mean ='));
    const rows = run('roads', source, { n: 300 }, 1);
    if (rows.length !== 18) throw Error('Missing acts');
    write('progression.json', rows);
  }
  if (['all','fights','smoke','repeat','extra'].includes(job)) {
    // Fix the reference levels so subsequent changes in XP can be measured
    // separately from shifts in combat. The roads job measures actual arrivals.
    const levels = [3,5,6, 9,10,12, 15,16,17, 19,21,22, 24,25,27, 28,29,30];
    const source = read(path.join(__dirname, 'grid.js')).replace('// LOAD_FIXTURES',
      fragment('fights.js', 'const ALL =', '// the boons it has picked up') + 'return s; }');
    const args = { n, levels, smoke: job === 'smoke', extra: job === 'extra' };
    const rows = run('grid', source, args, tabs);
    const result = require('./summarize')(rows, n);
    if (job === 'repeat') {
      require('node:assert/strict').deepEqual(result, get(path.join(out, 'builds.json')));
      console.log('All build rows match.');
    } else if (job === 'smoke') console.table(result.filter(x => x.build === 'Reference'));
    else write(job === 'extra' ? 'extra.json' : 'builds.json', result);
  }
}
try { jobs(); } finally {
  // Only the files created by this invocation.
  for (const file of fs.readdirSync(tmp))
    if (/^(economy|roads|grid)\.(js|json)$/.test(file)) fs.unlinkSync(path.join(tmp, file));
  fs.rmdirSync(tmp);
}
