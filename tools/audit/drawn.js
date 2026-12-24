// Every enemy, elite and boss fought with the page drawn (polish, 2026-12-23): any error in a frame, with who and which move. The other checks play
// fights without drawing them, so a status with no picture could stop the screen and nothing said so.
//   node tools/audit.js tools/audit/drawn.js "" 6 '{"part":0,"of":2,"secs":45}'
// args: part/of: which slice of the list; secs: fight seconds each; only: names to keep
async (S, N, A) => {
  const O = [], errs = {}; App.live = true; Coach.holds = () => false; Coach.start = () => false; Settings.motion = 'full'; Levels.award = () => []; Object.assign(Bank.story, { metMage: true, metDuelist: true, metArcher: true, metHealer: true, cleared1: true, cleared2: true, cleared3: true, lessons86: true, kindle: true });
  const L = [], had = new Set(), put = (enc, act, kind) => { const key = enc.kinds.join(); if (had.has(key)) return; had.add(key); L.push({ enc, act, kind }); };
  for (const r of YardBoss.ROAD) put({ name: r.name, kinds: r.kinds }, r.act, 'boss');
  for (let a = 1; ACTS[a]; a++) for (const type of ['boss', 'elite', 'early', 'late']) for (const e of (ACTS[a].enc && ACTS[a].enc[type]) || (a === 1 ? ENCOUNTERS[type] || [] : [])) put(e, a, type === 'boss' || type === 'elite' ? type : 'fight');
  let M = L.filter((e, i) => i % (A.of || 1) === (A.part || 0)); if (A.only) M = L.filter(e => A.only.some(o => e.enc.name.includes(o))); M = M.filter((e, i) => i % N === S);
  const ce = console.error; let now = ''; const note = m => { const k = now + ' · ' + String(m).slice(0, 170); errs[k] = (errs[k] || 0) + 1; }; console.error = (...a) => { note(a.map(x => (x && x.stack) || x).join(' ').replace(/\s+/g, ' ')); };
  let fr = 0; const r0 = render, every = A.every || 12; render = function () { if (fr++ % every < 2) return r0.apply(this, arguments); };          // (drawing is the slow part: two frames in a row out of every twelve. In a row, because cloth and the like are kept for a 30th of a second, and what is wrong between two of them only shows on the second)
  const P = [['mage', 'duelist'], ['archer', 'healer'], ['mage', 'healer'], ['duelist', 'archer']]; let done = 0; const T0 = performance.now();
  for (const [i, e] of M.entries()) {
    if (performance.now() - T0 > (A.wall || 105) * 1000) break;
    try {
      AU.run({ act: (e.act - 1) % 3 + 1, area: Math.ceil(e.act / 3), party: P[i % 4], bench: [], boons: ['gambit'] }); const F = AU.start(e.enc, e.kind), B = botMake(F, { seed: i + 1, skill: 0.55, auto: true }), ids = new Set(), t1 = A.secs || 45; let n = 0;
      for (const u of F.units) if (u.side === 'hero') u.od = 50;
      while (F.t < t1 && !F.over && n++ < t1 * 120) {
        for (const u of F.units) { if (u.side === 'hero' && u.hp < u.hpMax * 0.3) u.hp = u.hpMax; else if (u.side === 'enemy' && !u.down && u.hp < u.hpMax * 0.12 && F.t < t1 * 0.8) u.hp = Math.round(u.hpMax * 0.3); if (u.thdLit !== undefined && F.t > 20) u.thdLit = 5; }
        AU.now += 1000 / 60; now = e.enc.name + ' · ' + (F.act ? F.act.actor.kind + ' ' + F.act.id : '-'); if (F.act && F.act.actor.side === 'enemy') ids.add(F.act.id); try { botStep(B); frame(AU.now); } catch (x) { note((x.stack || x).replace(/\s+/g, ' ')); if ((errs.n = (errs.n || 0) + 1) > 400) break; }
      }
      done++;
    } catch (x) { now = e.enc.name + ' · start'; note((x.stack || x).replace(/\s+/g, ' ')); }
  }
  console.error = ce; delete errs.n; O.push(['fights drawn', done, 'of', M.length]); for (const k in errs) O.push([errs[k], k]); return O;
}
