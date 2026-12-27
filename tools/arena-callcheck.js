// A called ultimate (js/arena-calls.js) against many different enemies: is everything drawn without an error, how much does it do next to the ultimate they already have, and is everybody back in their place when it's over?
// node tools/arena-lab.js tools/arena-callcheck.js --timeout=110 --arg="who=healer move=callPeacock vs=daybreak foes=band,arGale,arMammoth skill=1 calm=0"
//   every   seconds between two pictures (0.08)    skill  how well the keys are pressed    calm=1  with reduced motion
const A = {}; for (const w of (LAB.arg || '').trim().split(/\s+/)) { const i = w.indexOf('='); if (i > 0) A[w.slice(0, i)] = w.slice(i + 1); }
const done = t => new Promise(r => setTimeout(r, t)), who = A.who || 'hero', skill = +(A.skill || 1), every = +(A.every || 0.08); if (A.calm === '1') Settings.motion = 'reduced';
if (typeof ArCallKit !== 'undefined') ArCallKit.now(A.move); const errs = new Map(), say = m => { const s = String(m).slice(0, 220); errs.set(s, (errs.get(s) || 0) + 1); }, w0 = console.warn; console.warn = (...a) => { if (!/title-camp|LBEACH|HTMLImage/.test(a.join(' '))) say('warn ' + a.join(' ')); return w0.apply(console, a); };
for (const id of (A.foes || 'arGale').split(',')) {
  const def0 = FIGHTS[id + 'Act'] || FIGHTS[id]; if (!def0) { LAB.log(id, 'no such fight'); continue; } const f = def0.field || 'yard'; if (!Stage.cache[f]) Stage.warmOne(f); for (let i = 0; i < 300 && !Stage.cache[f]; i++) await done(50);
  const party = [who, 'mage', 'duelist'].filter((k, i, L) => k !== 'hero' && L.indexOf(k) === i).slice(0, 2), out = [];
  for (const [move, draw] of [[A.move, true]].concat(A.vs ? [[A.vs, false]] : [])) {
    const F = LAB.fight(def0, { seed: 7, skill, auto: true, hud: true, party }), u = F.units.find(q => q.side === 'hero' && q.kind === who), E = F.living('enemy').slice(), hp = E.map(q => q.hp), at = E.map(q => [q.x, q.y]); for (const q of E) { q.hpMax = q.hp = 999999; }
    u.od = typeof OD_MAX !== 'undefined' ? OD_MAX : 100; F.turn = u; F.phase = 'act'; let n = 0, ms = 0, bad = 0; try { fightStart(F, u, move, E[0]); const a = F.act, T0 = a.t0; let next = T0; 
      while (F.act === a && F.t < T0 + 26) { LAB.run(F.t + 1 / 60, { stop: false }); if (draw && F.t >= next) { next += every; const p = performance.now(); try { render(F.t); } catch (e) { bad++; say(id + ' ' + (F.t - T0).toFixed(2) + ' ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | ')); } ms += performance.now() - p; n++; } }
      out.push(move + ' ' + (F.t - T0).toFixed(1) + ' s, ' + a.blows.filter(b => b.input !== 'auto').map(b => (b.grade || '-')[0]).join('') + ', damage ' + E.map(q => Math.round(999999 - q.hp)).join('+') + (n ? ', ' + n + ' pictures ' + (ms / n).toFixed(0) + ' ms' : '') + (bad ? ', ' + bad + ' BAD' : ''));
      if (draw) { const off = E.filter((q, i) => { const v = View.of(q); return v && Math.abs((v.x ?? q.x) - at[i][0]) > 6; }).length; if (off) out.push(off + ' not back in place'); }
    } catch (e) { say(id + ' ' + move + ' ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | ')); }
  }
  LAB.log(id, out.join('   '));
}
for (const [m, n] of errs) LAB.log('ERROR x' + n, m); LAB.log('errors ' + errs.size);
