// Plan 107: the small pictures of places behind the Glossary's enemies. node tools/audit.js tools/journal-places.js "" 1 '{"name":"places","half":0}' (then 1 and 2);
// each prints a third of them as { out: { act or kind: picture } }, which go into js/journal-places.js.
async (S, N, A) => {
  const acts = Object.keys(ACTS).map(n => [n, ACTS[n].field]), txt = [], seen = {}; const walk = (v, d) => { if (!v || typeof v !== 'object' || d > 5) return; if (v.kinds && v.field && /^ar[A-Z]/.test(v.kinds[0]) && !seen[v.kinds[0]]) { seen[v.kinds[0]] = v.field; } for (const k in v) if (v[k] && typeof v[k] === 'object') walk(v[k], d + 1); };
  walk(ARENA, 0);
  const L = acts.filter((q, i) => i % 1 === 0).concat(Object.entries(seen)).filter((q, i) => i % 3 === A.half);
  AU.run({ act: 2, area: 2, lv: 30, party: ['mage', 'archer'] }); const F = AU.start({ name: 'G', kinds: ['golem'], calm: true }, 'fight'); F.firstTry = null; let n = 0; while (!(F.phase === 'menu') && n++ < 5000) F.step(); App.noHud = true;
  const out = {}, miss = [], C = document.createElement('canvas'), g = C.getContext('2d'); C.width = 240 * 6; C.height = 135 * Math.ceil(L.length / 6);
  for (const [i, [k, id]] of L.entries()) {
    if (!FIELDS[id]) { miss.push(k + ':' + id); continue; }
    try { Stage.field = null; Stage.use(id); for (const u of F.units) u.x = -900; AU.frames(0.05); } catch (e) { miss.push(k + ' ' + e.message); continue; }
    const big = /^\d+$/.test(k), w = big ? 320 : 240, h = big ? 180 : 135, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; const s = view.s * APX;
    q.drawImage(App.canvas, view.ox + 6 * s, view.oy + 3 * s, 628 * s, 354 * s, 0, 0, w, h); g.drawImage(c, (i % 6) * 240, Math.floor(i / 6) * 135, 240, 135); out[k] = c.toDataURL('image/webp', big ? 0.84 : 0.78);
  }
  return [{ shot: A.name, png: C.toDataURL('image/jpeg', 0.85) }, { miss, n: L.length, view: [view.s, view.ox, view.oy, App.canvas.width], out }];
}
