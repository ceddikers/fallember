'use strict';
// What hits you has a sound of its own (polish, 2026-12-23). About a hundred enemy blows had only the hit sound every blow in the game shares:
// a boar's tusks, a kick and a whole wing came down on the party with the same smack. Each now lands with what it is made of, right on
// the contact (no wind-up in it: those are the moves' own), a little higher or lower from hit to hit, and on a blocked one too.
Object.assign(SOUNDS, {
  fhHorn(S, t, k = 1) { S.thump(t, { f0: 150 * k, f1: 44, dur: 0.24, gain: 0.32 }); S.burst(t, { dur: 0.05, f: 620 * k, q: 2.2, gain: 0.2 }); S.debris(t + 0.03, 3, 0.12, 900, 1900, 0.03); },
  fhTalon(S, t, k = 1) { [0, 0.028, 0.055].forEach((d, i) => S.burst(t + d, { dur: 0.05, f: (3400 - i * 500) * k, f1: 1500 * k, q: 1.6, gain: 0.12 - i * 0.025 })); S.thump(t, { f0: 210 * k, f1: 90, dur: 0.08, gain: 0.14 }); },
  fhBeak(S, t, k = 1) { S.burst(t, { dur: 0.025, f: 2300 * k, q: 4, gain: 0.24 }); S.burst(t + 0.03, { dur: 0.04, f: 1300 * k, q: 3, gain: 0.12 }); S.thump(t, { f0: 260 * k, f1: 110, dur: 0.07, gain: 0.2 }); },
  fhWing(S, t, k = 1) { S.noise(t, 0.2, { filter: 'lowpass', f0: 1100 * k, f1: 150, gain: 0.2, attack: 0.004 }); S.thump(t, { f0: 120 * k, f1: 50, dur: 0.16, gain: 0.22 }); S.debris(t + 0.04, 3, 0.16, 2600, 4200, 0.014); },
  fhGust(S, t, k = 1) { S.swish(t, { dur: 0.24, f0: 2600 * k, fp: 1500 * k, f1: 500, q: 0.8, gain: 0.13, peak: 0.12 }); S.thump(t, { f0: 95 * k, f1: 45, dur: 0.14, gain: 0.16 }); },
  fhShell(S, t, k = 1) { S.burst(t, { dur: 0.04, f: 980 * k, q: 3.4, gain: 0.24 }); S.debris(t + 0.01, 5, 0.12, 1300, 2700, 0.045); S.thump(t, { f0: 170 * k, f1: 70, dur: 0.12, gain: 0.22 }); },
  fhKick(S, t, k = 1) { S.thump(t, { f0: 190 * k, f1: 62, dur: 0.14, gain: 0.34 }); S.burst(t, { dur: 0.045, f: 1250 * k, q: 1.2, gain: 0.15 }); S.debris(t + 0.02, 2, 0.08, 1500, 2600, 0.025); },
  fhClub(S, t, k = 1) { S.thump(t, { f0: 105 * k, f1: 32, dur: 0.38, gain: 0.42 }); S.burst(t, { dur: 0.12, f: 460 * k, f1: 120, type: 'lowpass', gain: 0.3 }); S.debris(t + 0.03, 6, 0.26, 700, 2000, 0.05); },
  fhWood(S, t, k = 1) { S.burst(t, { dur: 0.035, f: 760 * k, q: 5, gain: 0.3 }); S.burst(t + 0.012, { dur: 0.05, f: 410 * k, q: 4, gain: 0.16 }); S.thump(t, { f0: 180 * k, f1: 80, dur: 0.09, gain: 0.16 }); },
  fhIron(S, t, k = 1) { S.ring(t, { f: 720 * k, dur: 0.34, gain: 0.06, parts: [1, 1.47, 2.39, 3.1] }); S.burst(t, { dur: 0.03, f: 3000 * k, q: 1.4, gain: 0.16 }); S.thump(t, { f0: 140 * k, f1: 56, dur: 0.16, gain: 0.26 }); },
  fhChain(S, t, k = 1) { for (let i = 0; i < 5; i++) S.ring(t + i * 0.022, { f: (1500 + 260 * ((i * 3) % 5)) * k, dur: 0.09, gain: 0.03, parts: [1, 1.62] }); S.burst(t, { dur: 0.05, f: 2100 * k, q: 1.1, gain: 0.16 }); S.thump(t, { f0: 150 * k, f1: 62, dur: 0.12, gain: 0.2 }); },
  fhBlade(S, t, k = 1) { S.burst(t, { dur: 0.045, f: 5200 * k, f1: 2600, type: 'highpass', gain: 0.13 }); S.ring(t, { f: 1980 * k, dur: 0.2, gain: 0.026, parts: [1, 1.5, 2.8] }); S.thump(t, { f0: 200 * k, f1: 84, dur: 0.08, gain: 0.16 }); },
  fhBurn(S, t, k = 1) { S.noise(t, 0.34, { filter: 'bandpass', f0: 900 * k, f1: 2400, q: 0.7, gain: 0.15, attack: 0.006 }); S.thump(t, { f0: 110 * k, f1: 40, dur: 0.24, gain: 0.28 }); S.debris(t + 0.05, 5, 0.3, 2400, 4600, 0.018); },
  fhStone(S, t, k = 1) { S.thump(t, { f0: 120 * k, f1: 38, dur: 0.26, gain: 0.34 }); S.burst(t, { dur: 0.06, f: 1500 * k, f1: 500, q: 0.9, gain: 0.2 }); S.debris(t + 0.02, 8, 0.32, 1000, 3000, 0.045); },
  fhWater(S, t, k = 1) { S.noise(t, 0.28, { filter: 'bandpass', f0: 1900 * k, f1: 500, q: 0.8, gain: 0.17, attack: 0.004 }); S.thump(t, { f0: 130 * k, f1: 48, dur: 0.18, gain: 0.24 }); [0.04, 0.09, 0.15].forEach((d, i) => S.pluck(t + d, { f: (700 + 260 * i) * k, gain: 0.018, dur: 0.06 })); },
  fhBolt(S, t, k = 1) { S.burst(t, { dur: 0.03, f: 6000, type: 'highpass', gain: 0.2 }); [0.02, 0.05, 0.07, 0.11].forEach(d => S.burst(t + d, { dur: 0.02, f: 3600 * k, q: 2, gain: 0.09 })); S.thump(t, { f0: 130 * k, f1: 40, dur: 0.2, gain: 0.28 }); },
});
// each move, all its hits or one by one ('' for a hit that has enough of its own)
const FOE_HIT_SND = {
  gore: 'fhHorn', frenzy: 'fhHorn', tkRip: 'fhHorn', tkRampage: ['fhHorn', 'fhClub'], tkTrample: 'fhKick', tkFeint: 'fhHorn', tkDirt: 'fhStone', tkUproot: 'fhStone', charge: 'fhHorn',
  rake: 'fhTalon', dive: 'fhBeak', flurry: 'fhTalon', dwSnap: 'fhBeak', dwGale: 'fhGust', mcWhip: 'fhShell', mcFlurry: 'fhShell', mcLash: 'fhShell', mcRush: 'fhShell', mcSpit: 'fhWater', mcDrop: 'fhStone',
  lmBuffet: 'fhWing', msKicks: 'fhKick', msGust: 'fhGust', ogSweep: 'fhClub', sqFling: 'fhStone', qxSplit: ['', '', 'fhStone'], ajWheel: 'fhKick', ajKick: 'fhKick', ajDouble: 'fhKick', toadBelch: 'fhBurn', ebBrand: 'fhBurn',
  ewFan: ['fhWing', 'fhWing', ''], gltSecond: 'fhClub', svyFault: ['fhStone', 'fhStone', ''], dvrPress: ['', 'fhWater', 'fhWater'], cgnHeave: 'fhChain', dcTurn: ['', '', 'fhWood'],
};
const FoeHits = {
  update(V, t) {
    const a = V.F && V.F.act; if (!a || a.actor.side !== 'enemy' || !a.blows.length) return; const M = FOE_HIT_SND[a.id]; if (!M) return; const on = a.fhOn = a.fhOn || new Set();
    for (const b of a.blows) { const id = typeof M === 'string' ? M : M[Math.min(b.i, M.length - 1)]; if (!id || on.has(b.i) || t + 0.06 < b.L) continue; on.add(b.i); if (t - b.L < 0.2) Sfx.play(id, Math.max(0, b.L - t), 0.93 + 0.14 * hash2(b.i, a.actor.id, Math.floor(a.t0 * 10) % 97)); }
  },
};
{ const up0 = View.update; View.update = function (t) { const r = up0.apply(this, arguments); FoeHits.update(this, t); return r; }; }
