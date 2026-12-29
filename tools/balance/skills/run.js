'use strict';
// node tools/balance/skills/run.js [--skills-only | --warrior-only | --crew-only | --checks-only]
// The reports are independent. Set CHROME for an alternate Chrome path.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const here = __dirname, audit = path.resolve(here, '../../audit.js');
const out = path.resolve(here, '../../../docs/balance/skills');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hyuu-skill-'));
fs.mkdirSync(out, {recursive: true});
function job(file, options = {}, shards = process.env.SHARDS || '2') {
  const report = path.join(tmp, path.basename(file) + '.json');
  execFileSync(process.execPath, [audit, file, report, shards, JSON.stringify(options)],
    {env: {...process.env, SHOW: '0'}, stdio: 'inherit'});
  return JSON.parse(fs.readFileSync(report, 'utf8'));
}
try {
  const only = process.argv.slice(2).find(a => a.endsWith('-only'));
  if (only && !['--skills-only','--warrior-only','--crew-only','--checks-only'].includes(only)) throw Error(only);
  if (!only || only === '--checks-only') {
    const script = path.join(tmp, 'existing-checks.js');
    const source = id => fs.readFileSync(path.resolve(here, '../../audit/' + id + '.js'), 'utf8');
    fs.writeFileSync(script, 'async S => { const steady = ' + source('steady') +
      '\n; const chains = ' + source('skill-chains') +
      '\n; return [{ steady: (await steady(S)).length, chains: (await chains(S)).length }]; }');
    console.log('Existing checks', job(script, {}, '1')[0]);
  }
  if (!only || only === '--skills-only') {
    const data = process.env.SKILL_RAW
      ? JSON.parse(fs.readFileSync(process.env.SKILL_RAW, 'utf8'))
      : job(path.join(here, 'probe.js'));
    require('./tables').skills(data, out);
  }
  if (!only || only === '--warrior-only') {
    const build = fs.readFileSync(path.resolve(here, '../../audit/build-stress.js'), 'utf8');
    const driver = fs.readFileSync(path.join(here, 'warrior.js'), 'utf8');
    const script = path.join(tmp, 'warrior-job.js');
    fs.writeFileSync(script, 'async (S,N,A)=>{const build = ' + build + '\n; const paired = ' + driver +
      '\n; return paired(S,N,A,build); }');
    const data = job(script, {n: +(process.env.PAIRS || 24)});
    data.sort((x,y) => x.act - y.act || x.skill - y.skill || x.seed - y.seed);
    fs.writeFileSync(path.join(out, 'warrior.json'), JSON.stringify(data) + '\n');
    console.log(data.length + ' same-build pairs');
  }
  if (!only || only === '--crew-only') {
    const data = job(path.join(here, 'crew.js'));
    data.sort((x,y) => x.id.localeCompare(y.id) || x.level - y.level || x.targets - y.targets ||
      x.size - y.size || x.crew.localeCompare(y.crew));
    fs.writeFileSync(path.join(out, 'crew.json'), JSON.stringify(data, null, 1) + '\n');
    console.log(data.length + ' team and pair comparisons');
  }
} finally {
  fs.rmSync(tmp, {recursive: true, force: true});
}
