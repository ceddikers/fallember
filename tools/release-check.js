'use strict';
// node tools/release-check.js            checks local files and lists untracked dependencies
// node tools/release-check.js --staged   checks the exact index that would be committed
// node tools/release-check.js HEAD       checks a release commit without switching branches
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..'), target = process.argv[2];
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
const staged = target === '--staged';
const ref = target && !staged ? git('rev-parse', '--verify', '--end-of-options', target + '^{commit}').trim() : '';
const files = new Set((ref ? git('ls-tree', '-r', '--name-only', '-z', ref) : git('ls-files', '-z')).split('\0'));
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const index = target ? git('show', ref + ':index.html') : read('index.html');
const scripts = Array.from(index.matchAll(/<script\s+[^>]*?src=["']([^"'?#]+)[^"']*["']/gi), m => m[1]);
const missing = [], pending = [], errors = [], used = new Set();
if (!scripts.length) errors.push('No scripts in index.html');
for (const file of scripts) {
  if (used.has(file)) errors.push('Repeated script ' + file);
  used.add(file);
  if (!/^js\/[\w./-]+\.js$/.test(file) || file.split('/').includes('..')) {
    errors.push('Unexpected script URL ' + file);
    continue;
  }
  if (target) {
    if (!files.has(file)) missing.push(file);
    continue;
  }
  if (!fs.existsSync(path.join(root, file))) { missing.push(file); continue; }
  if (!files.has(file)) pending.push(file);
  try { new vm.Script(read(file), { filename: file }); }
  catch (e) { errors.push(file + ' ' + e.message); }
}
console.log((target || 'Working copy') + ' · ' + scripts.length + ' script URLs');
if (pending.length) console.warn(pending.length + ' local scripts still need staging before release\n' + pending.join('\n'));
if (missing.length) console.error(missing.length + ' missing scripts\n' + missing.join('\n'));
if (errors.length) console.error(errors.join('\n'));
if (missing.length || errors.length) process.exitCode = 1;
else console.log(target ? 'All referenced scripts are included.' : 'All referenced scripts exist and compile.');
