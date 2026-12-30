// plays every story and road scene of areas 1 to 3 start to end, presses on when it waits, draws every 0.12 s, reports errors: --arg="[only=a,b] [n=8] [name=scn]"
LAB.ready(); const A = {}; for (const w of (LAB.arg || '').trim().split(/\s+/)) { const i = w.indexOf('='); if (i > 0) A[w.slice(0, i)] = w.slice(i + 1); }
try { Store.canWrite = false; } catch (e) {}
const nap = t => new Promise(r => setTimeout(r, t)); let rows = [], w1 = 1;
const all = []; for (const id of Object.keys(ANIM_SCENES)) if (!/^(a[456]|hr|area[456])/.test(id)) all.push([id, () => ANIM_SCENES[id], 'anim']); for (const id of Object.keys(ROAD_SCENES)) all.push(['road.' + id, () => ROAD_SCENES[id](), 'road']);
const L = A.only ? all.filter(x => A.only.split(',').includes(x[0])) : all; const n = +(A.n || 6);
LAB.log('scenes ' + L.length + ': ' + L.map(x => x[0]).join(' '));
for (const [id, get, how] of L) {
  let done = false, errs = {}, w0 = 0; const err = (where, e) => { const k = where + ': ' + e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).map(s => s.trim().replace(/^at /, '').slice(0, 90)).join(' < '); errs[k] = (errs[k] || 0) + 1; };
  try {
    App.wall = 10; Run.start(77); Run.s.act = +(A.act || 2); const S = get();
    if (how === 'anim') { App.screen = 'cutscene'; Cutscene.anim = S; S.start(Run.s, Object.values(EVENTS).find(e => e.scene === id) || null, () => { done = true; }); } else { App.screen = 'run'; S.start(Run.s, () => { done = true; }); }
    const pics = []; let i = 0, last = App.wall;
    for (; i < 260 && !done; i++) { App.wall += +(A.step || 0.5); try { if (S.tick && how !== 'anim') { /* the scene's draw ticks itself */ } S.draw(App.ctx); } catch (e) { err('draw', e); if (Object.keys(errs).length > 3) break; }
      if (i % 3 === 2) { try { S.key(i % 21 === 20 ? 'ArrowDown' : 'Space'); } catch (e) { err('key', e); } }
      if (i % 4 === 3) pics.push([LAB.grab({ scale: 0.3 }), (App.wall - 10).toFixed(1)]); if (i % 60 === 59) await nap(0); }
    const step = Math.max(1, pics.length / n); for (let k = 0; k < n; k++) { const p = pics[Math.min(pics.length - 1, Math.floor(k * step))]; if (p) rows.push({ c: p[0], text: id + ' ' + p[1] }); }
    LAB.log(id + (done ? ' ended ' : ' NOT ENDED ') + (App.wall - 10).toFixed(1) + ' s, pictures ' + pics.length + (Object.keys(errs).length ? '\n   ' + Object.entries(errs).map(e => e[1] + 'x ' + e[0]).join('\n   ') : ''));
  } catch (e) { err('start', e); LAB.log(id + ' ' + Object.keys(errs).join(' | ')); }
  Cutscene.anim = null;
  if (rows.length >= n * 9) { LAB.sheet((A.name || 'scn') + (w1++) + '.jpg', rows, { cols: n }); rows = []; }
}
if (rows.length) LAB.sheet((A.name || 'scn') + 'z.jpg', rows, { cols: n });
