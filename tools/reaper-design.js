'use strict';
// The Moon Reaper's design sheet (plan 67). Not loaded by the game: tools/roadboss.html?design=look | poses | wheat | idle | reach
//   look    her standing and Reaping, big, beside Ash and Six-Shot      poses   a pose for every move
//   wheat   the three steps at Ash's feet                               idle    nine seconds of her standing by, as frames
//   film    a Reap and a Crescent blended pose to pose, 30 frames a second (a first look at the motion, not the moves themselves)
//   reach   text: how far any hand is from the shaft it should hold, per pose, and anything under the floor
function rdCell(g, kind, pose, x, floor, z, o = {}) {
  const A = ART[kind], p = Object.assign({}, CAST_BASE, A.poses[pose || A.rest || 'idle']), st = {}; if (o.t != null && A.idle) A.idle(p, o.t, 0); p.tw = o.tw == null ? (o.t || 0.6) : o.tw;
  A.draw(p, st, {}); g.save(); g.translate(x, floor); g.scale((o.face || -1) * (p.fl === 0 ? -1 : 1), 1); g.drawImage(st.c, 0, 0, st.w, st.h, st.ox * z, st.oy * z, st.w * z, st.h * z); g.restore();
}
function rdWheat(g, step, x, floor, z, t = 0.5) { castRamps(MRP); const st = {}; prBegin(-30, -40, 30, 8); mrpWheat({ x: 0, y: 0 }, step, MRP.R, t); sprKeep(st, false); g.drawImage(st.c, 0, 0, st.w, st.h, x + st.ox * z, floor + st.oy * z, st.w * z, st.h * z); }
function reaperDesign(which, keep) {
  const c = document.getElementById('sheet'), g = c.getContext('2d');
  const grid = (cells, cols, cw, chh, z, f) => { const rows = Math.ceil(cells.length / cols); c.width = cols * cw; c.height = rows * chh; g.imageSmoothingEnabled = false;
    cells.forEach((q, i) => { const x = i % cols * cw, y = Math.floor(i / cols) * chh; g.fillStyle = (i % cols + Math.floor(i / cols)) % 2 ? '#565262' : '#5e5a6a'; g.fillRect(x, y, cw, chh); g.fillStyle = '#443f50'; g.fillRect(x, y + chh - 8 * z, cw, 8 * z);
      g.save(); g.beginPath(); g.rect(x, y, cw, chh); g.clip(); f(q, x, y + chh - 5 * z); g.restore(); if (q.n) { g.fillStyle = '#fff'; g.font = '600 ' + (q.big || 19) + 'px sans-serif'; g.fillText(q.n, x + 12, y + 28); } }); };
  if (which === 'reach') {
    const out = []; for (const n in MRP_POSES) { const p = MRP_POSES[n], G = mrpRig(p), low = Math.max(G.Y.tip.y, G.Y.top.y, G.Y.at(-24).y, ...G.Y.B.map(q => q.y)); out.push(n + ' near ' + G.over[0].toFixed(1) + ' far ' + G.over[1].toFixed(1) + ' lowest ' + low.toFixed(0) + (G.over[0] > 1 || G.over[1] > 1 || low > 1 ? '   <<<' : '')); }
    const e = document.createElement('pre'); e.id = 'reach'; e.textContent = out.join('\n'); document.body.appendChild(e); c.width = c.height = 4; keep(c.toDataURL()); return;
  }
  if (which === 'look') { const Z = 7; grid([{ p: 'idle' }, { p: 'rCut' }], 2, 1000, 900, Z, (q, x, f) => rdCell(g, 'reaper', q.p, x + (q.p === 'idle' ? 560 : 720), f, Z)); }
  else if (which === 'film') {
    const Z = 3, ez = { in: u => u * u * u, out: u => 1 - (1 - u) ** 3, io: u => u * u * (3 - 2 * u) }, fr = [];
    const K = [['idle', 0, 14], ['rLow', 'io', 14], ['rLow', 0, 12], ['rMid', 'in', 4], ['rCut', 'out', 3], ['rCut', 0, 9], ['rEnd', 'io', 9], ['rEnd', 0, 5], ['idle', 'io', 14], ['idle', 0, 8], ['cRun', 'io', 10], ['cRun', 0, 5], ['cMid', 'in', 3], ['cLow', 'out', 3], ['cRise', 'out', 5], ['cRise', 0, 9], ['ready', 'io', 8], ['idle', 'io', 12]];
    let a = MRP_POSES.idle, worst = 0; for (const [n, e, N] of K) { const b = MRP_POSES[n]; for (let i = 1; i <= N; i++) { const k = e ? ez[e](i / N) : 1, p = poseMix(a, b, k); p.tw = fr.length / 30; p.ey = Math.round(p.ey) === 1 && k < 1 ? 0 : Math.round(p.ey); worst = Math.max(worst, ...mrpRig(p).over); fr.push(p); } a = b; }
    const e = document.createElement('pre'); e.id = 'reach'; e.textContent = fr.length + ' frames, a hand is at most ' + worst.toFixed(1) + ' px short of the shaft'; document.body.appendChild(e);
    grid(fr, 12, 460, 350, Z, (p, x, f) => { const st = {}; ART.reaper.draw(p, st, {}); g.save(); g.translate(x + 235, f); g.scale(-1, 1); g.drawImage(st.c, 0, 0, st.w, st.h, st.ox * Z, st.oy * Z, st.w * Z, st.h * Z); g.restore(); });
  }
  else if (which === 'size') { const Z = 5; grid([{}], 1, 1300, 620, Z, (q, x, f) => { rdCell(g, 'heroGC', null, 200, f, Z); rdCell(g, 'reaper', 'idle', 640, f, Z); rdCell(g, 'sixshot', null, 960, f, Z); }); }
  else if (which === 'wheat') { const Z = 6; grid([{ n: 'Seed', s: 1 }, { n: 'Sprout', s: 2 }, { n: 'Ripe', s: 3 }], 3, 440, 460, Z, (q, x, f) => { rdCell(g, 'heroGC', null, x + 220, f, Z); rdWheat(g, q.s, x + 220, f + Z, Z); }); }
  else if (which === 'idle') { const Z = 3; grid(Array.from({ length: 12 }, (_, i) => ({ t: i * 0.75 })), 6, 300, 330, Z, (q, x, f) => rdCell(g, 'reaper', 'idle', x + 175, f, Z, { t: q.t })); }
  else { const Z = 4, L = [['idle', 'Standing by'], ['ready', 'Ready'], ['parry', 'Parry'], ['hurt', 'Hurt'], ['sWind', 'Sowing Cut 1'], ['sMid', 'Sowing Cut 2'], ['sCut', 'Sowing Cut 3'], ['sBack', 'Sowing Cut, backhand'], ['bTake', 'Broadcast 1'], ['bThrow', 'Broadcast 2'], ['cRun', 'Crescent 1'], ['cLow', 'Crescent 2'], ['cRise', 'Crescent 3'], ['mWind', 'Mill Wheel 1'], ['mTop', 'Mill Wheel 2'], ['mHit', 'Mill Wheel 3'],
    ['rLow', 'Reap 1'], ['rMid', 'Reap 2'], ['rCut', 'Reap 3'], ['rEnd', 'Reap 4'], ['nRise', 'Moonrise'], ['hLeap', 'Harvest Moon 1'], ['hDown', 'Harvest Moon 2'], ['bow', 'She wins'], ['eMowA', 'Found 1'], ['eMowB', 'Found 2'], ['eLook', 'Found 3'], ['down', 'Beaten']];
    grid(L.map(([p, n]) => ({ p, n })), 4, 620, 480, Z, (q, x, f) => rdCell(g, 'reaper', q.p, x + (/^(sCut|sBack|rCut|hDown|mHit|cLow|idle|ready|down)$/.test(q.p) ? 420 : /^(sWind|cRun|rLow|hLeap|eMowB|rEnd|mWind|eLook)$/.test(q.p) ? 230 : 330), f + (q.p === 'hLeap' ? 130 : 0), Z)); }
  keep(c.toDataURL('image/png'));
}

// enough of a kit to stand her on a real stage: tools/roadboss.html?kinds=reaper&xs=330&field=hillsnight
KITS.reaper = KITS.reaper || { name: 'Selka', art: 'reaper', hp: 5000, stats: { str: 60, mag: 60, def: 16, res: 16, spd: 30, eva: 10 }, stagger: 40, moves: [] };
