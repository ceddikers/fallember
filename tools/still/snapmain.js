// Built into a snapshot (node --snapshot-blob snap.blob --build-snapshot snapmain.js): the game's scripts, all but the re-*.js, already loaded
const fs = require('fs'), path = require('path'), vm = require('vm'), v8 = require('v8'), DIR = process.env.SNAPDIR, ROOT = process.env.SNAPROOT, MODS = {};
function req(n) { if (!n.startsWith('.') && !path.isAbsolute(n)) return require(n); const f = path.isAbsolute(n) ? n : path.join(DIR, n); if (MODS[f]) return MODS[f].exports; const m = MODS[f] = { exports: {} }; vm.runInThisContext('(function(module,exports,require,__dirname,__filename){' + fs.readFileSync(f, 'utf8') + '\n})', { filename: f })(m, m.exports, req, path.dirname(f), f); return m.exports; }
process.env.NLAB_SNAP = '1'; const E = req('./nenv.js'), html = fs.readFileSync(ROOT + '/index.html', 'utf8'), list = [...new Set([...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m => m[1].split('?')[0]))], first = list.findIndex(p => /foes\/re-/.test(p) && !/re-kit/.test(p)), done = list.slice(+process.env.SNAPFROM || 0, +process.env.SNAPN >= 0 && process.env.SNAPN ? +process.env.SNAPN : first), ST = {};
for (const p of done) { ST[p] = fs.statSync(ROOT + '/' + p).mtimeMs; E.runFile(path.join(ROOT, p), p); }
if (process.env.SNAPERR) process._rawDebug([...E.ERR].join('\n'));
if (process.env.SNAPMETA) { ST._env = {}; for (const f of ['nodecanvas.js', 'nenv.js', 'snapmain.js']) ST._env[f] = fs.statSync(path.join(DIR, f)).mtimeMs; fs.writeFileSync(process.env.SNAPMETA, JSON.stringify(ST)); }
globalThis.SNAP = { done, ST, E, req };
v8.startupSnapshot.setDeserializeMainFunction(() => { delete process.env.NLAB_SNAP; E.wake(); req(path.resolve(process.argv[1].startsWith('--') ? '' : process.argv[1])); });
