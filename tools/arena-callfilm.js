// Films a move of the party's own in the real game (the Arena's called ultimates, js/arena-calls.js, or any other), as strips of the whole screen:
//   node tools/arena-lab.js tools/arena-callfilm.js --out=DIR --arg="who=healer move=daybreak foes=arGale from=0 to=8 every=0.4"
//   who     the fighter (hero, mage, duelist, archer, healer)     foes    which fight (FIGHTS[foes + 'Act'], or a fight's own name: xOne, rTusk ...)
//   skill   how well it's pressed (1; 0 never presses)            field   another place        party   who else stands there (two at most)
//   crop, scale, cols, name, hud=0, seed as in arena-film         kill=1  the last hit finishes them        set=JS once before (F, u: the fighter, e: the first enemy)
LAB.ready();
const A = {}; for (const w of (LAB.arg || '').trim().split(/\s+/)) { const i = w.indexOf('='); if (i > 0) A[w.slice(0, i)] = w.slice(i + 1); }
const N = k => (A[k] == null ? null : +A[k]), done = t => new Promise(r => setTimeout(r, t)), id = A.foes || 'arGale', def0 = FIGHTS[id + 'Act'] || FIGHTS[id], def = A.field ? Object.assign({}, def0, { field: A.field }) : def0;
for (const f of [def.field || 'yard'].concat((A.fields || '').split(',').filter(Boolean))) { if (!Stage.cache[f]) Stage.warmOne(f); for (let i = 0; i < 400 && !Stage.cache[f]; i++) await done(50); if (!Stage.cache[f]) LAB.log('not painted: ' + f); }
const who = A.who || 'hero', party = A.party ? A.party.split(',') : [who, 'mage', 'duelist'].filter((k, i, L) => k !== 'hero' && L.indexOf(k) === i).slice(0, 2);
const F = LAB.fight(def, { seed: N('seed') ?? 7, skill: N('skill') ?? 1, auto: true, hud: A.hud !== '0', party }), u = F.units.find(q => q.side === 'hero' && q.kind === who), e = F.living('enemy')[0];
{ const cv = document.createElement('canvas'); cv.width = cv.height = 24; const cq = cv.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < 80; i++) { render(F.t); cq.drawImage(App.ctx.canvas, 0, 0, 24, 24); const D = cq.getImageData(4, 12, 16, 8).data; let lo = 255, hi = 0; for (let j = 0; j < D.length; j += 4) { const y = D[j] + D[j + 1] + D[j + 2]; lo = Math.min(lo, y); hi = Math.max(hi, y); } if (hi - lo > 40) break; await done(100); } }
let n = 0, ms = 0; const r0 = render; render = function () { const a = performance.now(), r = r0.apply(this, arguments); ms += performance.now() - a; n++; return r; };
if (A.set) eval(A.set); if (A.kill) for (const q of F.living('enemy')) q.hp = 2;
u.od = typeof OD_MAX !== 'undefined' ? OD_MAX : 100; for (const k of ['focus', 'fp']) if (k in u) u[k] = 99; if (typeof ArCallKit !== 'undefined' && ArCallKit.now) ArCallKit.now(A.move); if (typeof ArCallKit !== 'undefined' && ArCallKit.ready) { for (let i = 0; i < 400 && !ArCallKit.ready(A.move); i++) await done(50); if (!ArCallKit.ready(A.move)) LAB.log('its pictures are not ready'); }
const hp0 = F.living('enemy').map(q => q.hp); F.turn = u; F.phase = 'act'; fightStart(F, u, A.move, e); const a = F.act, T0 = a.t0, f0 = T0 + (N('from') ?? 0), f1 = T0 + (N('to') ?? 6), cr = A.crop ? A.crop.split(',').map(q => +q * 2) : null, bot = A.skill !== '0';
if (f0 > F.t + 0.05) { LAB.run(f0 - 0.02, { from: F.t, every: 1 / 30, crop: [0, 0, 8, 8], stop: false, bot }); LAB.film.length = 0; ms = n = 0; }          // (everything before the first picture is drawn too: whatever eases has got to where it should be)
LAB.run(f1, { from: f0, every: N('every') ?? 0.2, crop: cr, scale: N('scale') ?? (cr ? 1 : 0.5), stop: false, bot, text: G => (G.t - T0).toFixed(2) + ' ' + (G.act ? G.act.id + ' ' + G.act.bi : G.phase) });
LAB.log(A.move, 'keys and hits', a.blows.map(b => (b.L - a.t0).toFixed(2) + ' ' + b.input + ' ' + b.grade).join(', ')); LAB.log('damage ' + F.units.filter(q => q.side === 'enemy').map((q, i) => (hp0[i] || 0) - q.hp).join(' + ')); LAB.log(LAB.film.length + ' pictures, ' + (ms / Math.max(1, n)).toFixed(1) + ' ms each');
LAB.sheet((A.name || A.move) + '.png', LAB.film, { cols: N('cols') ?? 4 });
