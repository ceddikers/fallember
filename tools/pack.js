'use strict';
// PUTS THE GAME'S FILES INTO A FEW BIG ONES FOR THE WEB (2026-12-30). The folder keeps its 1,900 separate scripts, and index.html still opens by a double-click. Online,
// asking GitHub for every one of them took long, and one "busy" answer stopped the game. So GitHub runs this on every push (.github/workflows/pages.yml) and puts the
// result online: the same files, but index.html and tools/threepots.html get their scripts in about 25 packs.
//
//   node tools/pack.js <new folder>       (to look at the result: python -m http.server --directory <new folder>)
//   node tools/pack.js <new folder> --packs-only       (a quick look whether it works: the pages and the packs, nothing else copied)
//   node tools/pack.js <new folder> --joined       (the files glued together where that is safe, see below)
//
// Without --joined the files are NOT glued together. Each stays a script of its own and runs in its old order, because the game asks all the time whether something is there yet
// (typeof X !== 'undefined'), wraps functions of earlier files, and carries on when one file fails. A pack is a list of texts; __pack runs one after the other.
//
// --joined (2026-12-31): a browser keeps a script compiled for the next visit only if it is a file, not if it is a text handed over, so with the packs above it compiles
// everything again at every visit. Here the files are glued together, in their order, wherever it makes no difference:
//   - a function declared twice: the later one would win from the start. Two such files never share a pack.
//   - `typeof X` asked before a later file brings X: a function would be there already, a const would throw. A file never shares a pack with an earlier one that asks for it.
//   - 'use strict' counts for the whole pack: a file without it stays by itself, and so does one that asks for its own address (document.currentScript).
// tools/pack-check.js then compares the page with the folder's own, name by name. GitHub does both, and if anything differs it puts the packs above online instead.
// A pack's name has its contents in it, so nobody ever gets an old copy, whatever the ?v= in index.html says.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), args = process.argv.slice(2), quick = args.includes('--packs-only'), joined = args.includes('--joined'), to0 = args.find(a => !a.startsWith('--')), out = to0 && path.resolve(to0);
const stop = text => { console.error(text); process.exit(1); };
if (!out) stop('node tools/pack.js <new folder>');
if (path.resolve(root) === out || path.resolve(root).startsWith(out + path.sep)) stop('That is the game itself. Give it a new folder.');
if (fs.existsSync(out) && fs.readdirSync(out).length) stop(out + ' is not empty.');

// ---------------------------------------------------------------- the files, as they are in git
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.posix.join(d, e.name)) : path.posix.join(d, e.name)));
let files; try { files = execFileSync('git', ['ls-files', '-z'], { cwd: root, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).toString().split('\0').filter(Boolean); } catch (e) { files = walk(''); }
files = files.filter(f => !/^\.(github|claude|git)/.test(f) && fs.existsSync(path.join(root, f)));
if (!quick) {
  for (const d of new Set(files.map(f => path.dirname(f)))) fs.mkdirSync(path.join(out, d), { recursive: true });
  for (const f of files) fs.copyFileSync(path.join(root, f), path.join(out, f));
}
const has = new Set(files), read = f => fs.readFileSync(path.join(root, f), 'utf8').replace(/^\uFEFF/, '');

// ---------------------------------------------------------------- the packs
const LOW = 2.5e6, HIGH = 6e6;          // (characters. Between the two, a file's own name says whether a pack ends after it: a file more or less changes its own pack, not all that follow)
const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 10), endsHere = f => parseInt(hash(f), 16) % 16 === 0;
const own = read('js/fieldwork.js').match(/\bSRC: \/(.+?)\/,\s/); if (!own) stop('js/fieldwork.js: which files its worker needs (SRC) was not found.');
const WORKER = new RegExp(own[1]);          // these keep their text in the page, for the worker that paints the battlefields
const again = (read('index.html').match(/<script id="again">[\s\S]*?<\/script>\r?\n/) || stop('index.html: <script id="again"> was not found.'))[0];
const RUN = `<script>
// (tools/pack.js) runs a pack's files one after the other, each as a script of its own that knows its old address
function __pack(L) {
  var at = document.currentScript;
  L.forEach(function (f) {
    var c = document.createElement('script');
    Object.defineProperty(c, 'src', { value: new URL(f[0], document.baseURI).href });
    c.text = f[1] + '\\n//# sourceURL=' + c.src;
    at.before(c);
    if (!f[2]) c.text = '';
  });
}
</script>
`;
fs.mkdirSync(path.join(out, 'js', 'packs'), { recursive: true });

// --joined: what a file declares, brings and asks for
const strict = t => /^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*(['"])use strict\1/.test(t), byItself = t => !strict(t) || /document\.currentScript/.test(t);
const declared = t => [...t.matchAll(/^(?:async )?function\*? ([\w$]+)/gm)].map(x => x[1]);
const brings = t => { const o = new Set(declared(t)); for (const x of t.matchAll(/^(?:const|let|class)\s+([\w$]+)/gm)) o.add(x[1]); for (const l of t.matchAll(/^(?:const|let) .*$/gm)) for (const x of l[0].matchAll(/[,{[]\s*([\w$]+)\s*(?==|,|\}|\])/g)) o.add(x[1]); return o; };
const asks = t => [...t.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '').matchAll(/\btypeof ([\w$]+)/g)].map(x => x[1]);

function page(name) {
  const dir = path.posix.dirname(name), up = dir === '.' ? '' : '../'.repeat(dir.split('/').length), html = read(name), TAG = /<script src="([^"]+)"><\/script>/g;
  let text = '', from = 0, L = [], size = 0, n = 0, packs = 0, total = 0, fns = new Set(), asked = new Set(); const painter = [];
  const put = s => { const to = 'js/packs/' + hash(s) + '.js'; fs.writeFileSync(path.join(out, to), s); return up + to; };
  const shut = () => {
    if (!L.length) return;
    const s = joined ? "'use strict';\n" + L.map(q => '// ' + q[0] + '\n' + q[1]).join('\n;\n') + '\n' : '__pack(' + JSON.stringify(L) + ');\n';
    text += '<script src="' + put(s) + '"></script>\n'; total += Buffer.byteLength(s); packs++; L = []; size = 0; fns = new Set(); asked = new Set();
  };
  for (let m; (m = TAG.exec(html));) {
    const between = html.slice(from, m.index); from = TAG.lastIndex;
    if (!n) text += between + (joined ? '\0' : RUN); else if (between.replace(/<!--[\s\S]*?-->/g, '').trim()) { shut(); text += between; }          // (something of its own between two files: it stays where it is)
    const f = path.posix.join(dir, m[1].replace(/[?#].*$/, '')); if (!has.has(f)) stop(name + ' wants ' + f + ', which is not in git.');
    const s = read(f); try { new vm.Script(s, { filename: f }); } catch (e) { stop(f + ' has a mistake in it: ' + e.message + '\n' + String(e.stack).split('\n').slice(0, 3).join('\n')); }
    n++;
    if (joined) {
      if (WORKER.test('/' + f)) painter.push([m[1], s]);
      if (byItself(s)) { shut(); text += m[0] + '\n'; total += Buffer.byteLength(s); packs++; continue; }          // (as in the folder)
      const b = brings(s), d = declared(s); if (d.some(x => fns.has(x)) || [...b].some(x => asked.has(x))) shut();
      d.forEach(x => fns.add(x)); asks(s).forEach(x => { if (!b.has(x)) asked.add(x); });
    }
    L.push(WORKER.test('/' + f) ? [m[1], s, 1] : [m[1], s]); size += s.length;
    if (size > HIGH || (size > LOW && endsHere(f))) shut();
  }
  shut(); text += html.slice(from);
  // (the worker that paints the battlefields wants its files one by one: it gets them in one piece, js/fieldwork.js)
  if (joined) text = text.replace('\0', () => (painter.length ? '<script>window.PACKED = ' + JSON.stringify(put('self.PAINTER = ' + JSON.stringify(painter) + ';\n')) + ';</script>\n' : '')).replace(/all = \d+/, 'all = ' + packs);
  if (!text.includes('<script id="again">')) text = text.replace(/<script/, () => again + '<script');
  fs.mkdirSync(path.join(out, dir), { recursive: true });
  fs.writeFileSync(path.join(out, name), text.replace(/data-kb="\d+"/, 'data-kb="' + Math.round(total / 1024) + '"'));
  console.log(name + ': ' + n + ' files in ' + packs + (joined ? ' joined' : '') + ' packs, ' + (total / 1048576).toFixed(1) + ' MB');
}
page('index.html');
page('tools/threepots.html');
