// Films one attack of an Arena boss in the real game, as strips of the whole screen (or a piece of it, bigger). Runs in the lab:
//   node tools/arena-lab.js tools/arena-film.js --add=js/fields-arena-kit.js,… --out=DIR --arg="kind=arMammoth move=mmStep beat=1 from=0 to=3.6 every=0.12"
//   beat      which of its rhythms (left out: whatever comes)      who     which fighter it's for (0, 1, 2; 1)
//   skill     the bot that blocks (1; 0 never presses)             half=1  in its second half
//   crop      x,y,w,h in stage px (left out: all of it)            scale   how big (0.5 for the whole screen, 1 for a piece)
//   arrive=1 its entrance · fall=1 it goes down (nothing else happens)
//   cols (4) · name (its file) · hud=0 · party=mage,duelist · wait=1.5 (what it does by itself: no move given)
LAB.ready();
const A = {}; for (const w of (LAB.arg || '').trim().split(/\s+/)) { const i = w.indexOf('='); if (i > 0) A[w.slice(0, i)] = w.slice(i + 1); }
const def = FIGHTS[A.fight || A.kind + 'Act'], N = k => (A[k] == null ? null : +A[k]), done = t => new Promise(r => setTimeout(r, t));
for (const f of [def.field].concat((A.fields || '').split(',').filter(Boolean))) { if (!Stage.cache[f]) Stage.warmOne(f); for (let i = 0; i < 400 && !Stage.cache[f]; i++) await done(50); if (!Stage.cache[f]) LAB.log('not painted: ' + f); }
const F = LAB.fight(def, { seed: N('seed') ?? 7, skill: N('skill') ?? 1, auto: true, hud: A.hud !== '0', arrive: !!A.arrive, party: A.party ? A.party.split(',') : undefined }), u = F.units.find(q => q.side === 'enemy' && (!A.kind || q.kind === A.kind));
if (N('beat') != null) F.jgBeat = N('beat'); if (A.half) { u.arHalf = true; const K = AR_KIT[u.kind] || {}; if (K.setHalf) K.setHalf(F, u, true); }
const W = {}; for (const f of (A.time || '').split(',').filter(Boolean)) { const g = eval(f); W[f] = [0, 0]; const w = function () { const a = performance.now(), r = g.apply(this, arguments); W[f][0] += performance.now() - a; W[f][1]++; return r; }; eval(f + ' = w'); }
// (several of these at once, and the browser drops its canvases for a moment: wait till there's a picture)
{ const cv = document.createElement('canvas'); cv.width = cv.height = 24; const cq = cv.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < 80; i++) { View.update && 0; render(F.t); cq.drawImage(App.ctx.canvas, 0, 0, 24, 24); const D = cq.getImageData(4, 12, 16, 8).data; let lo = 255, hi = 0; for (let j = 0; j < D.length; j += 4) { const y = D[j] + D[j + 1] + D[j + 2]; lo = Math.min(lo, y); hi = Math.max(hi, y); } if (hi - lo > 40) break; await done(100); if (i === 79) LAB.log('still blank'); } }
let n = 0, ms = 0; const r0 = render; render = function () { const a = performance.now(), r = r0.apply(this, arguments); ms += performance.now() - a; n++; return r; };
if (A.set) eval(A.set); if (A.fall) { u.arHalf = u.arBig = true; if (A.gap) u.mmGap = true; LAB.run(F.t + 0.6, { stop: false, bot: false }); fightHurt(F, u, 1e7); if (!u.down) LAB.log('still standing, hp ' + u.hp); } let a = null; if (A.move) { F.turn = u; for (const m of (A.after || '').split(',').filter(Boolean)) u.mem[m] = true; fightStart(F, u, A.move, F.living('hero')[Math.min(N('who') ?? 1, F.living('hero').length - 1)]); a = F.act; }
const T0 = a ? a.t0 : F.t, f0 = T0 + (N('from') ?? 0), f1 = T0 + (N('to') ?? 3), cr = A.crop ? A.crop.split(',').map(q => +q * 2) : null;
if (f0 > F.t + 0.05) { LAB.run(Math.max(F.t, f0 - 0.3), { stop: false, bot: A.bot !== '0' && !A.fall }); LAB.run(f0 - 0.02, { from: F.t, every: 1 / 30, crop: [0, 0, 8, 8], stop: false, bot: A.bot !== '0' && !A.fall }); LAB.film.length = 0; ms = n = 0; }          // (draws the bit before the first picture too: whatever eases has got to where it should be)
LAB.run(f1, { from: f0, every: N('every') ?? 0.12, crop: cr, scale: N('scale') ?? (cr ? 1 : 0.5), stop: false, bot: A.bot !== '0' && !A.fall, text: G => (G.t - T0).toFixed(2) + ' ' + (G.act ? G.act.id + ' ' + G.act.bi : G.phase) });
if (a) LAB.log(A.move, 'hits', a.blows.map(b => (b.L - a.t0).toFixed(2) + ' ' + (b.tgt && b.tgt.kind) + ' ' + b.grade).join(', ')); LAB.log(LAB.film.length + ' pictures, ' + (ms / Math.max(1, n)).toFixed(1) + ' ms each. ' + Object.entries(W).map(([k, q]) => k + ' ' + (q[0] / Math.max(1, q[1])).toFixed(1) + ' ms').join(', '));
LAB.sheet((A.name || A.move || 'idle') + '.png', LAB.film, { cols: N('cols') ?? 4 });
