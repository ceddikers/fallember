// How hard each attack of an Arena boss hits somebody who never presses, with the party and the run its tournament is meant for (docs/plan/86-arena.md section 5: from full health one missed block never kills, whoever it's for: at most 92%. A single hit for the turn 84 to 90, each of two or three 68 to 78, each of a quick row 54 to 62, the last hit of a big move 88 to 90).
//   node tools/arena-lab.js tools/arena-dmg.js --boot --pre=tools/arena-save.js --arg="T=stone round=3"          round: 1 to 5 · moves=a,b only those · lv=8 · str= mag= other numbers for it · each=1 every hit, in % of the weakest fighter's health
const A = {}; for (const w of (LAB.arg || '').trim().split(/\s+/)) { const i = w.indexOf('='); if (i > 0) A[w.slice(0, i)] = w.slice(i + 1); }
const { T, R: run } = labTour(A.T || 'stone', +A.lv || 0), n = +(A.round || 1) - 1, s = Arena.seat(run, T, 5), G = { T: T.id, round: n, seed: 5, run: run.id, name: 'x', s, arts: arCopy(run.arts) || {}, lore: [], odPick: null, pouch: {}, when: 0, xp: 0 };
Arena.wear(G); const Rd = arRounds(T)[n]; Arena.on = { kind: 'row', T, G, i: n, R: Rd }; if (A.str) { const K0 = KITS[Arena.def(Arena.on).enemies[0].kind]; K0.stats.str = +A.str; K0.stats.mag = +(A.mag || A.str); } const D = Run.dress(Arena.def(Arena.on)), make = (sd, who) => { const F = Arena.tough(makeFight(D, { seed: sd, windows: 'normal', mods: Run.mods() })); return F; };
const F0 = make(1), kinds = [...new Set(F0.units.filter(u => u.side === 'enemy').map(u => u.kind))]; LAB.log(`${T.id} ${n + 1}: ${kinds.join(' and ')} against ` + F0.units.filter(u => u.side === 'hero').map(h => `${h.kind} ${h.hpMax}`).join(', ') + ` (level ${Levels.level('hero')})`);
let bad = 0; for (const k of kinds) for (const id of (A.moves ? A.moves.split(',') : KITS[k].moves)) {
  if (!MOVES[id]) continue; const top = {}, all = {}, blow = {}, per = []; let beats = 0;
  for (let sd = 1; sd <= 3; sd++) for (let w = 0; w < 3; w++) {
    const F = make(sd * 7 + w), u = F.units.find(q => q.kind === k), H = F.living('hero'), K = KITS[k], fh = fightHurt, sum = {}; if (K.arSet) K.arSet(F, u, id); for (const h of H) h.hp = 1e7; F.jgBeat = sd - 1;
    fightHurt = function (G2, t) { const h0 = t.hp, r = fh.apply(this, arguments); if (G2 === F && t.side === 'hero') { const d = (h0 - t.hp) / t.hpMax; if (d > 0) { const b = F.act && F.act.bi; if (d > (top[t.kind] || 0)) { top[t.kind] = d; blow[t.kind] = b + 1; } sum[t.kind] = (sum[t.kind] || 0) + d; if (F.act) { const W = Math.min(...F.units.filter(q => q.side === 'hero').map(q => q.hpMax)); per[F.act.bi] = Math.max(per[F.act.bi] || 0, d * t.hpMax / W); } } t.down = false; t.hp = 1e7; } return r; };
    try { F.turn = u; fightStart(F, u, id, H[w % H.length]); const a = F.act; let i = 0; while (F.act === a && i++ < 60 * 40) { F.step(); F.events.length = 0; } beats = Math.max(beats, (a.blows || []).filter(b => b.input === 'guard').length); } catch (e) { LAB.log(id + ' broke: ' + (e.stack || e).slice(0, 300)); } finally { fightHurt = fh; }
    for (const q in sum) all[q] = Math.max(all[q] || 0, sum[q]);
  }
  const worst = Math.max(0, ...Object.values(top)); if (worst > 0.92) bad++; if (!beats) continue;
  if (A.each) { LAB.log(`  ${id.padEnd(12)} ` + Array.from(per, d => d == null ? '-' : (100 * d).toFixed(0)).join(' ') + (worst > 0.92 ? '   <-- over 92%' : '')); continue; }
  LAB.log(`  ${id.padEnd(12)} ${beats} hits. Hardest: ${Object.entries(top).map(([q, d]) => `${q} ${(100 * d).toFixed(0)}% (hit ${blow[q]})`).join(', ')}. The whole of it: ${Object.entries(all).map(([q, d]) => `${q} ${(100 * d).toFixed(0)}%`).join(', ')}${worst > 0.92 ? '   <-- over 92%: ' + (worst / 0.89).toFixed(2) + ' times too much' : ''}`);
}
LAB.log(bad ? bad + ' attacks hit too hard' : 'none over 92%');
