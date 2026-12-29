'use strict';
// Films the clips the level-up screen shows for the endgame moves: js/clips/<move>.js, one a move, loaded when somebody learns it (js/moveclips.js).
//   node tools/moveclips.js                all of them (about a minute)
//   node tools/moveclips.js brilliant ...  only these. Do it again whenever a move's look or timing changes
//   LOOK=<folder>                          a picture of each sheet there too, to look at
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'js', 'clips');
// who, and which seconds of it: [from, to, [middle x, middle y, width] in the 1280 x 720 picture]. Its best four or five seconds, never the end of the story's last joke
const CLIPS = {
  furnace: ['hero', [[6.3, 7.3], [9.9, 10.9], [14.4, 16.9]]], runawayBlade: ['hero', [[0.7, 4.9]]], ashfall: ['hero', [[0.9, 2.4], [3.5, 5.9]]], splitSecond: ['hero', [[2.6, 5.3], [6.3, 7.1]]], everyEmber: ['hero', [[4.2, 5.9], [9.6, 10.6], [12.2, 14.4]]],
  tripleAxel: ['duelist', [[0.8, 4.9]]], blackIce: ['duelist', [[1.5, 5.6, [640, 345, 1040]]]], partyOfOne: ['duelist', [[1.5, 5.5]], { marks: 5 }], brilliant: ['duelist', [[1.5, 3.7, [740, 320, 800]], [13.2, 14.5, [740, 316, 860]], [16.4, 17.5, [760, 316, 860]]]],
  joyride: ['archer', [[1.6, 6.0]]], timber: ['archer', [[1.5, 2.6], [5.0, 6.9], [7.4, 8.4]]], longShot: ['archer', [[0.5, 1.7, [560, 350, 900]], [4.3, 7.3, [660, 350, 1100]]]], runWild: ['archer', [[7.0, 8.2, [660, 330, 1040]], [11.6, 12.7, [640, 330, 1060]], [14.45, 15.1, [660, 330, 1060]], [15.7, 17.4, [660, 330, 1060]]]],
  thinIce: ['mage', [[1.2, 2.5, [660, 350, 1040]], [4.2, 5.5, [700, 350, 1040]], [6.1, 7.5, [700, 330, 1040]]]], cloudNine: ['mage', [[2.2, 6.9, [660, 330, 1140]]]], closedBook: ['mage', [[2.3, 5.4, [690, 350, 1100]], [5.8, 6.8, [690, 350, 1100]]]], smallWorld: ['mage', [[6.3, 7.3], [10.9, 14.3, [680, 340, 1000]]]],
  holdOnTight: ['healer', [[2.9, 6.0, [680, 372, 960]], [6.4, 7.2, [680, 372, 960]]]], openTheDoor: ['healer', [[3.4, 7.0, [650, 366, 1080]]]], lighthouse: ['healer', [[1.2, 2.4, [640, 350, 1140]], [5.6, 6.9, [640, 350, 1140]], [7.7, 9.0, [640, 350, 1140]]]], asLoud: ['healer', [[5.6, 7.3], [11.3, 12.4], [16.2, 17.4]], { q: 0.3 }],
};
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CLIPS), tmp = path.join(os.tmpdir(), 'moveclips-' + process.pid + '.json');
for (const id of ids) if (!CLIPS[id]) { console.error('not in the list: ' + id); process.exit(1); }
const jobs = ids.map(id => ({ id, who: CLIPS[id][0], segs: CLIPS[id][1], ...(CLIPS[id][2] || {}) }));
const r = spawnSync(process.execPath, [path.join(__dirname, 'audit.js'), path.join(__dirname, 'audit', 'moveclips.js'), tmp, String(Math.min(2, jobs.length)), JSON.stringify({ jobs, fps: 12, W: 360, H: 189, q: 0.5 })], { cwd: ROOT, env: { ...process.env, SHOW: '0' }, encoding: 'utf8' });
if (!fs.existsSync(tmp)) { console.error(r.stdout, r.stderr); process.exit(1); }
const rows = JSON.parse(fs.readFileSync(tmp, 'utf8')); fs.rmSync(tmp); fs.mkdirSync(OUT, { recursive: true }); let bad = 0;
for (const q of rows) {
  if (q.bad || q.n !== q.tot) { bad++; console.error(q.id + ': ' + (q.bad || q.n + ' of ' + q.tot + ' pictures')); if (q.bad) continue; }
  fs.writeFileSync(path.join(OUT, q.id + '.js'), `MoveClips.got(${JSON.stringify(q.id)}, ${JSON.stringify({ n: q.n, parts: q.parts, cols: q.cols, w: q.W, h: q.H, fps: q.fps })}, ${JSON.stringify(q.img)});\n`);
  if (process.env.LOOK) fs.writeFileSync(path.join(process.env.LOOK, 'clip_' + q.id + '.webp'), Buffer.from(q.img.split(',')[1], 'base64'));
  console.log(q.id.padEnd(14) + q.n + ' pictures, ' + Math.round(q.img.length / 1024) + ' KB');
}
if (/page errors|tab \d+:/.test(r.stderr || '')) { console.error(r.stderr.trim()); bad++; }
process.exit(bad ? 1 : 0);
