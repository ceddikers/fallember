'use strict';
// THE DUNE'S HAND (area 6 act 2, elite; docs/plan/84-area-6-designs.md and 85-area-6-build.md). What she is hooked into, loaded last. Names of its own start with dnh.
if (typeof FOE_WORD !== 'undefined') Object.assign(FOE_WORD, { duneshand: 'She' });
if (typeof sfkHook === 'function') {
  const bite = (V, o, R, a, n, life) => o.put('dnhBite', { R, a, n, life: life || 0.5 });
  sfkHook('duneshand', { elite: true, tones: ['#0b0510', '#2a0f1e', '#8c2f1e', '#fba63e', '#fff8d8'], drops: ['greenGlass', 'oldBunting', 'motherPearl', 'beachAmber'],
    note: "Her arm stays out there for a while after she uses it. Hit her on two turns before it comes back, and it comes back smaller. Leave her alone and it grows.",
    tells: { dnhReach: '{N} reaches along the ground', dnhUp: '{N} grows spikes under you', dnhPull: '{N} drags {T} closer', dnhFist: '{N} makes a fist', dnhFin: '{N} picks up the hill' },
    shapes: { dnhReach: (V, o) => bite(V, o, o.i ? 52 : 40, o.i ? 180 : -80, o.i ? 46 : 32), dnhUp: (V, o) => bite(V, o, 40, -90, 26, 0.42), dnhPull: (V, o) => bite(V, o, o.i ? 62 : 42, o.i ? -90 : 0, o.i ? 52 : 34), dnhFist: (V, o) => bite(V, o, 70, -90, 58, 0.6), dnhFin: (V, o) => { const d = o.b && o.b.def; return bite(V, o, d && d.dnhAll ? 64 : 50, -90 + ((d && d.dnhH || 0) - 1.5) * 24, d && d.dnhAll ? 48 : 38, 0.56); } },
    snd: {}, hits: { dnhReach: 2, dnhUp: 3, dnhPull: 2, dnhFin: 5 }, rhythm: { dnhReach: 3, dnhUp: 3, dnhPull: 3, dnhFist: 3, dnhFin: 3 } });
}
if (typeof ART !== 'undefined' && ART.duneshand) {
  // which way each one sends you
  ART.duneshand.hitWay = (a, b) => { const d = b.def || {}; if (d.dnhR != null) return d.dnhR ? { x: -1, y: 0.2 } : { x: -0.3, y: -1 }; if (d.dnhU != null) return { x: -0.1, y: -1 }; if (d.dnhP != null) return d.dnhP ? { x: -0.2, y: 1 } : { x: 1, y: 0 }; if (d.dnhF || d.dnhAll) return { x: -0.4, y: 1 }; if (d.dnhH != null) return [{ x: -0.8, y: 0.6 }, { x: 0, y: 1 }, { x: 0.3, y: 1 }, { x: 0.8, y: 0.6 }][d.dnhH]; return null; };
  ART.duneshand.blurK = (v, t) => { const F = View.F, a = F && F.act, t0 = F && F.arrive && F.arrive[v.u.id], on = a && a.actor === v.u ? (a.sf && a.sf.fin ? 0 : 0.12) : t0 != null && t < t0 + 3.4 ? 0.1 : 1, d = clamp(t - (v.sfBt ?? t), 0, 0.1); v.sfBt = t; v.sfBl = (v.sfBl ?? 1) + clamp(on - (v.sfBl ?? 1), -d * 3, d * 1.6); return v.sfBl; };
}
// the arm knows when she's been hit
{ const fe0 = fightEmit; fightEmit = function (F, type, o) { if (o && o.to && o.to.kind === 'duneshand' && typeof o.dmg === 'number' && o.dmg > 0) o.to.dnhHurtT = F.t; return fe0.apply(this, arguments); }; }
if (typeof clbIcons === 'function') clbIcons(A => {
  // a hand of spikes, and an empty shoulder
  A.dnhArm = { pal: { k: '#0b0510', d: '#2a0f1e', r: '#8c2f1e', o: '#fba63e', w: '#ffdc8c' }, rows: ['..k..k..k...', '..ko.ko.ko..', 'k.kr.kr.kr..', 'ko.kr.krkr.k', '.krkrkrkr.ko', '.kdkrkrkrkr.', '..kddddddr..', '..kdkdkdko..', '...kddddr...', '...kdkdo....', '....kddo....', '....kdk.....'] };
  A.dnhAway = { pal: { k: '#0b0510', s: '#a87468', S: '#dcb094', r: '#861a26', R: '#bc3a36', o: '#fba63e' }, rows: ['............', '....ssSS....', '...sSSSSr...', '..sSSSSrRr..', '.kksSSrRRr..', 'kk.ksrRRRr..', '.o..krRRrr..', 'k...krRRRr..', '..o.krRRrr..', '.k..krRRRr..', 'k.k.rrRRRrr.', '..k.rRRRRRr.'] };
});
