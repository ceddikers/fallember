'use strict';
// node tools/quiet-combat.js [results.json] [max wait in minutes, default 15]
// Set the wait to 0 for a deliberately loaded comparison. Never stop other jobs.
const { spawn } = require('child_process');
const os = require('os'), fs = require('fs'), http = require('http'), path = require('path');
const { setTimeout: sleep } = require('timers/promises');
const root = path.resolve(__dirname, '..'), out = process.argv[2] || '', minutes = Number(process.argv[3] ?? 15);
if (!Number.isFinite(minutes) || minutes < 0) throw Error('Specify a nonnegative wait in minutes.');

function counters() {
  let idle = 0, total = 0;
  for (const { times } of os.cpus()) {
    idle += times.idle;
    total += times.user + times.nice + times.sys + times.irq + times.idle;
  }
  return { idle, total };
}
let prev = counters();
function sample() {
  const cur = counters(), total = cur.total - prev.total;
  const cpu = total > 0 ? 100 * (1 - (cur.idle - prev.idle) / total) : 100;
  prev = cur;
  return { cpu: +cpu.toFixed(1), freeGB: +(os.freemem() / 1e9).toFixed(2) };
}

async function quiet() {
  if (!minutes) { console.error('Skipping the quiet interval.'); return true; }
  const end = Date.now() + minutes * 60000;
  let good = 0, n = 0;
  console.error('Waiting for 6 seconds below 55% CPU with at least 2 GB available.');
  while (Date.now() < end) {
    await sleep(2000);
    const load = sample();
    good = load.cpu < 55 && load.freeGB >= 2 ? good + 1 : 0;
    if (n++ % 15 === 0 || good === 3) console.error('Before run', load);
    if (good === 3) return true;
  }
  console.error('Still busy. No timing results were recorded.');
  return false;
}

// The field painter needs HTTP. Only serve the local runtime for this test.
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2' };
const server = http.createServer((req, res) => {
  const name = req.url.split('?')[0].slice(1), ext = name.split('.').pop();
  if (req.method !== 'GET' || !Object.hasOwn(types, ext) ||
      (name !== 'index.html' && !/^(js|art)\/[\w./-]+$/.test(name)) || name.includes('..')) {
    res.writeHead(404).end(); return;
  }
  fs.readFile(path.join(root, name), (err, data) => {
    if (err) { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'Content-Type': types[ext], 'Cache-Control': 'no-store' }).end(data);
  });
});

async function run() {
  if (!await quiet()) { process.exitCode = 2; return; }
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const loads = [];
  prev = counters();
  const timer = setInterval(() => loads.push(sample()), 2000);
  try {
    const child = spawn(process.execPath, [path.join(__dirname, 'audit.js'), path.join(__dirname, 'audit/heavy-attacks.js'),
      out, '1', JSON.stringify({ bosses: true })], {
      env: { ...process.env, AUDIT_LOOPBACK_PORT: String(server.address().port) }, stdio: 'inherit', windowsHide: true,
    });
    const code = await new Promise((resolve, reject) => child.once('error', reject).once('exit', resolve));
    process.exitCode = code ?? 1;
  } finally {
    clearInterval(timer);
    server.close();
    if (loads.length) console.error('System load including the game', {
      averageCPU: +(loads.reduce((n, s) => n + s.cpu, 0) / loads.length).toFixed(1),
      peakCPU: Math.max(...loads.map(s => s.cpu)), minFreeGB: Math.min(...loads.map(s => s.freeGB)),
    });
  }
}

run().catch(err => { console.error(err); process.exitCode = 1; });
