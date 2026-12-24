// How often the damage numbers of two different fighters lie over each other, over every fight with two enemies or more (polish, 2026-12-23)
//   node tools/audit.js tools/audit/numclash.js "" 6 '{"secs":30}'
async (S, N, A) => { const O = [], seen = {}, L = []; App.live = true; Settings.motion = 'full'; Coach.holds = () => false; Coach.start = () => false; Object.assign(Bank.story, { metMage: true, metDuelist: true, metArcher: true, metHealer: true, cleared1: true, cleared2: true, lessons86: true });
 for (let a = 1; ACTS[a]; a++) for (const t of ['early', 'late', 'elite', 'boss']) for (const e of (ACTS[a].enc && ACTS[a].enc[t]) || (a === 1 ? ENCOUNTERS[t] || [] : [])) if (e.kinds.length > 1 && !seen[e.kinds.join()]) { seen[e.kinds.join()] = 1; L.push([a, t, e]); }
 let draw = false; const r0 = render; render = function () { if (draw) return r0.apply(this, arguments); };
 let any = 0, bad = 0, n = 0; const worst = {}, T0 = performance.now(), rects = () => View.nums.filter(e => e.at && View.F.t >= e.t0 + 0.08 && View.F.t < e.t0 + e.life - 0.16 && e.u.side === 'enemy').map(e => ({ u: e.u.id, a: e.at.left, b: e.at.right, y0: e.at.y - e.spec.n * FONTS[e.spec.font || 'M'].cap, y1: e.at.y, s: e.text }));
 for (const [a, t, e] of L.filter((x, i) => i % N === S)) { if (performance.now() - T0 > (A.wall || 70) * 1000) break; n++; AU.run({ act: (a - 1) % 3 + 1, area: Math.ceil(a / 3), party: ['mage', S % 2 ? 'archer' : 'duelist'], bench: [], boons: ['wildfireHeart'].filter(b => BOONS[b]) }); const F = AU.start(e, 'fight'), B = botMake(F, { seed: S + 3, skill: 0.95, auto: true }); let i = 0, b0 = 0; for (const u of F.units) if (u.side === 'hero') u.focus = 10; else u.hp = u.hpMax = u.hpMax * 3;
  while (i++ < (A.secs || 30) * 60 && !F.over) { AU.now += 1000 / 60; botStep(B); for (const u of F.units) if (u.side === 'hero') { u.hp = u.hpMax; u.focus = Math.max(u.focus, 4); }
   draw = View.nums.some(q => q.u.side === 'enemy') && i % 3 === 0; frame(AU.now); if (!draw) continue; const R = rects(), us = new Set(R.map(r => r.u)); if (us.size < 2) continue; any++; let hit = false;
   for (let p = 0; p < R.length; p++) for (let q = p + 1; q < R.length; q++) if (R[p].u !== R[q].u && Math.min(R[p].b, R[q].b) - Math.max(R[p].a, R[q].a) > 3 && Math.min(R[p].y1, R[q].y1) - Math.max(R[p].y0, R[q].y0) > 2) hit = true;
   if (hit) { bad++; b0++; } }
  if (b0) worst[e.kinds.join('+')] = b0; }
 O.push([S, n, 'frames with numbers over two enemies', any, 'lying over each other', bad, Object.entries(worst).sort((x, y) => y[1] - x[1]).slice(0, 5).join(' ')]); return O; }
