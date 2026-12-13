'use strict';
// Draws the fusion's hands (js/foes/asone-cel.js) without a browser, to look at while drawing:
//   node tools/celpic.js OUT.rgba '[{"k":0},{"k":1}]'   (640x360 each, one under the other; raw RGBA)
const fs = require('fs'), path = require('path');
const pre = `const TAU = Math.PI * 2, D2R = Math.PI / 180, lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hash2 = (x, y, z = 0) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };`;
const paint = new Function(pre + fs.readFileSync(path.join(__dirname, '../js/foes/asone-cel.js'), 'utf8') + `; return S => { const I = asoInk(640, 360), t0 = Date.now(); asoHandsInk(I, S); console.log(Date.now() - t0, 'ms'); return I.px; };`)();
fs.writeFileSync(process.argv[2], Buffer.concat(JSON.parse(process.argv[3]).map(S => Buffer.from(paint(S).buffer))));
