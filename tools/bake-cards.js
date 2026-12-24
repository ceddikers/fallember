// Makes the picture files the card game loads (tools/cardpics/) from the paintings (tools/cardpaint*.js). Run it after a painting is changed:
//   node tools/bake-cards.js            every card
//   node tools/bake-cards.js b1 xSun    only these
// It serves this folder to itself, opens a few hidden Chrome windows, and has each paint its share. A painting takes a few seconds, all of them a minute or two.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const HERE = __dirname, OUT = path.join(HERE, 'cardpics'), N = 4, only = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(p => p && fs.existsSync(p));
async function open(url, k) {
  const port = 9900 + k + Math.floor(Math.random() * 80) * 5, prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bake-')), ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--remote-debugging-port=' + port, '--user-data-dir=' + prof, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  let t; for (let i = 0; i < 80 && !t; i++) { try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page'); } catch (e) {} await sleep(200); }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => (ws.onopen = r)); let id = 0; const wait = {}; ws.onmessage = m => { const d = JSON.parse(m.data); if (wait[d.id]) wait[d.id](d); };
  const cmd = (method, params = {}) => new Promise(r => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); }), run = async expression => { const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || 'the page failed'); return r.result.result.value; };
  await cmd('Page.enable'); await cmd('Page.navigate', { url }); for (let i = 0; i < 80; i++) { await sleep(200); if (await run('document.readyState === "complete" && typeof CardPaint !== "undefined"')) break; }
  return { run, close: async () => { ws.close(); ch.kill(); await sleep(700); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {} } };
}
(async () => {
  const TYPE = { '.html': 'text/html', '.js': 'text/javascript' }, srv = http.createServer((q, r) => { const f = path.join(HERE, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(HERE) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const idx = path.join(OUT, 'index.js'); let drawn = []; try { drawn = JSON.parse(fs.readFileSync(idx, 'utf8').match(/CARD_PICS = (\{.*\});/)[1]).drawn || []; } catch (e) {}          // (cards with a drawn picture, from tools/card-art.py: left alone unless asked for by name)
  const url = `http://127.0.0.1:${srv.address().port}/cardpaint.html?ids=none`, first = await open(url, 0), all = JSON.parse(await first.run('JSON.stringify(Object.keys(CardPaint.SCENES))')), todo = only.length ? only.filter(i => all.includes(i)) : all.filter(i => !drawn.includes(i)); fs.mkdirSync(OUT, { recursive: true });
   let was = { ids: [], over: [] }; try { was = JSON.parse(fs.readFileSync(idx, 'utf8').match(/CARD_PICS = (\{.*\});/)[1]); } catch (e) {} const stand = was.stand || [], ids = new Set(was.ids.filter(i => all.includes(i) || drawn.includes(i) || stand.includes(i))), over = new Set(was.over.filter(i => all.includes(i)));
  const n = Math.max(1, Math.min(4, os.cpus().length - 2, todo.length)), tabs = [first]; while (tabs.length < n) tabs.push(await open(url, tabs.length)); const t0 = Date.now();
  await Promise.all(tabs.map(async tab => { for (let id; (id = todo.shift()); ) { try {
    const r = JSON.parse(await tab.run(`(() => { const F = CardPaint.bigFine(${JSON.stringify(id)}, ${N}), S = CardPaint.littleFine(${JSON.stringify(id)}, 40, 52, ${N}); return JSON.stringify([F.art.toDataURL('image/webp', 0.9), S.toDataURL('image/webp', 0.92), F.over ? F.over.toDataURL('image/webp', 0.9) : null]); })()`));
    const save = (s, d) => fs.writeFileSync(path.join(OUT, id + s + '.webp'), Buffer.from(d.split(',')[1], 'base64')); save('', r[0]); save('-s', r[1]); ids.add(id); if (r[2]) { save('-o', r[2]); over.add(id); } else over.delete(id); console.log(id); } catch (e) { console.log(id, 'FAILED', e.message.slice(0, 200)); } } await tab.close(); }));
  fs.writeFileSync(idx, `// made by tools/bake-cards.js: which cards have a picture here (over: those with something that stands out past the card's edge)\nconst CARD_PICS = ${JSON.stringify({ v: Date.now(), dir: 'cardpics/', ids: [...ids].sort(), over: [...over].sort(), drawn: drawn.filter(i => !only.includes(i)), stand })};\n`); console.log(ids.size, 'cards kept,', Math.round((Date.now() - t0) / 1000) + ' s'); srv.close(); process.exit(0);
})();
