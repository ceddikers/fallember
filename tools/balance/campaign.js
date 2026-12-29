// node tools/balance/campaign.js <output> [seeds per area] [comma-list of tests] [tabs] [seed offset] [area list]
// Import the actual attrition presets and level rolls. Fail if the source moves.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { execFileSync } = require('node:child_process');
const [out, n = '2', tests = 'base', tabs = '2', seed0 = '0', areas = '1,2,3,4,5,6'] = process.argv.slice(2);
if (!out) throw Error('Supply output filename');
const read = f => fs.readFileSync(path.resolve(__dirname, f), 'utf8').replace(/\r/g, '');
const attr = read('../audit/attrition.js');
function section(a, b) {
  const start = attr.indexOf(a), end = attr.indexOf(b, start + 1);
  if (start < 0 || end < 0) throw Error('Check attrition fixture at ' + a);
  return attr.slice(start, end);
}
const src = read('road.js')
  .replace('// SETUP', () => section('  if (!window.__errs)', '  function journey('))
  .replace('// REWARD', () => section('    function reward()', '    function stop('))
  .replace('// LEVELS', () => section('        const q = Levels.award', '        if (act === last'));
const job = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hyuu-balance-')), 'road.js');
fs.writeFileSync(job, src);
try {
  execFileSync(process.execPath, [path.resolve(__dirname, '../audit.js'), job, out, tabs,
    JSON.stringify({ n:+n, seed0:+seed0, tests:tests.split(','), areas:areas.split(',').map(Number) })],
    { stdio:'inherit', env:{ ...process.env, SHOW:'0' } });
} finally {
  fs.unlinkSync(job);
  fs.rmdirSync(path.dirname(job));
}
