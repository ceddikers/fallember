'use strict';
// Keeps the temp folder clean (2026-12-24: 71 GB had piled up in it, nearly all from browsers the tools had started). Every tool that starts a
// browser or needs a throwaway folder loads this before anything else; tools/tidy.py is the same for the Python ones:
//
//   const tidy = require('./tidy');
//   spawn(CHROME, ['--headless=new', ...tidy.flags, ...
//
// From then on os.tmpdir() is a folder of this tool's own, and so is the temp folder of everything it starts (Chrome leaves half-finished downloads
// there when it is stopped). It goes when the tool ends. A tool that is killed can't do that: the next one to start clears up after it.
//   tidy.keep: the real temp folder, for pictures somebody will want to look at afterwards.
//   tidy.flags: Chrome fetches nothing for itself (its parts and its models were about 90 MB a run).
const fs = require('fs'), os = require('os'), path = require('path');
const keep = process.env.HYUU_TEMP || os.tmpdir(), all = path.join(keep, 'hyuugame-tools'), mine = path.join(all, process.pid + '-' + Date.now().toString(36));          // (HYUU_TEMP: one tool started by another)
const nap = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const remove = (dir, tries) => { for (let i = 0; ; i++) try { fs.rmSync(dir, { recursive: true, force: true }); return; } catch (e) { if (i >= tries) return; nap(250); } };          // (a browser holds on to its files for a moment after it is stopped)
const runs = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code !== 'ESRCH'; } };

fs.mkdirSync(mine, { recursive: true });
for (const d of fs.readdirSync(all)) {
  if (/^\d+-/.test(d) && !runs(parseInt(d, 10))) remove(path.join(all, d), 0);
  // the flower girl's and the hair project's picture tools keep a few browser folders for speed: they go after an hour unused (moved first, so that only one tool clears it, and never one in use)
  else if (d.startsWith('warm-')) try { if (Date.now() - fs.statSync(path.join(all, d)).mtimeMs > 36e5) fs.renameSync(path.join(all, d), path.join(mine, d)); } catch (e) {}
}
process.env.HYUU_TEMP = keep; process.env.TEMP = process.env.TMP = mine;
process.on('exit', () => remove(mine, 20));
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) process.on(s, () => process.exit(130));

module.exports = { keep, flags: ['--disable-component-update', '--disable-features=OptimizationHints'] };
