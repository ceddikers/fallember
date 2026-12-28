// Enemies you can't see properly while you choose a move (2026-12-25, "swordfish is blocked by the names"): over every fight, how much of each enemy
// lies under the party's health bars, under another enemy's name, or under its own, at the first menu. The game's own size and camera, three on the stage.
//   node tools/audit.js tools/audit/hidden.js out.json 6 '{"min":0.25}'          min: the share of it that must be covered to be listed; only: ["part of a fight's name"], shots: true for a picture of each one listed
async (S, N, A) => {
  App.live = true; Coach.holds = () => false; Coach.start = () => false; Settings.motion = 'full'; Object.assign(Bank.story, { metMage: true, metDuelist: true, metArcher: true, metHealer: true, cleared1: true, cleared2: true, cleared3: true, lessons86: true, kindle: true });
  const O = [], L = [], had = new Set(), put = (e, a, k) => { const key = e.kinds.join(); if (had.has(key)) return; had.add(key); L.push({ e, a, k }); }, min = A.min || 0.25;
  for (let a = 1; ACTS[a]; a++) for (const t of ['early', 'late', 'elite', 'boss']) for (const e of (ACTS[a].enc && ACTS[a].enc[t]) || (a === 1 ? ENCOUNTERS[t] || [] : [])) put(e, a, t === 'boss' || t === 'elite' ? t : 'fight');
  const M = L.filter(q => !A.only || A.only.some(o => q.e.name.includes(o))).filter((q, i) => i % N === S);
  let tags = [], draw = false; const s0 = slab, r0 = render; slab = function (g, x, y, w, h, l, c) { if (draw && /^rgba\((14,10,11,0\.82|40,22,18,0\.92)\)$/.test(c)) tags.push([x, y, x + w, y + h]); return s0.apply(this, arguments); }; render = function () { if (draw) return r0.apply(this, arguments); };
  const T0 = performance.now(), cut = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  for (const { e, a, k } of M) {
    if (performance.now() - T0 > (A.wall || 80) * 1000) { O.push(['ran out of time before', e.name]); break; }
    try {
      AU.run({ act: (a - 1) % 3 + 1, area: Math.ceil(a / 3), party: ['mage', 'duelist'], bench: [], boons: [] }); const F = AU.start(e, k), B = botMake(F, { seed: 5, skill: 0.9, auto: true });
      const step = () => { AU.now += 1000 / 60; if (F.phase !== 'menu' && F.t > 1) botStep(B); frame(AU.now); }; for (let i = 0; i < 1500 && !(F.phase === 'menu' && App.screen === 'fight'); i++) step();
      for (let i = 0; i < 80; i++) step(); const sum = {}; let n = 0;
      for (let i = 0; i < 24; i++) { for (let j = 0; j < 14; j++) step(); draw = true; tags = []; step(); draw = false; n++;
        const plates = F.units.filter(u => u.side === 'hero').map((u, q) => [PLATE.x, PLATE.y + q * PLATE.step, AW, PLATE.y + q * PLATE.step + PLATE.h]);
        for (const v of View.vis) { const u = v.u; if (u.side !== 'enemy' || u.down || !(v.alpha > 0)) continue; const P = Portraits.of(u); if (!P) continue; const y = v.y + (v.lift || 0), p = View.toUI(v.x - P.w * 0.36, y + P.oy), q = View.toUI(v.x + P.w * 0.36, y), box = [Math.min(p.x, q.x), p.y, Math.max(p.x, q.x), v.clipY ? Math.min(q.y, View.toUI(v.x, v.clipY).y) : q.y], ar = Math.max(1, (box[2] - box[0]) * (box[3] - box[1]));
          const R = sum[u.id] = sum[u.id] || { kind: u.kind, bars: 0, names: 0 }; R.bars += Math.min(1, plates.reduce((s, r) => s + cut(box, r), 0) / ar); R.names += Math.min(1, tags.reduce((s, r) => s + cut(box, r), 0) / ar); R.box = box.map(Math.round); R.tags = tags.map(t => t.map(Math.round)); } }
      const bad = Object.values(sum).filter(r => r.bars / n >= min || r.names / n >= min);
      for (const r of bad) O.push([a, e.name, r.kind, 'bars ' + Math.round(100 * r.bars / n) + '%', 'names ' + Math.round(100 * r.names / n) + '%', JSON.stringify(r.box), JSON.stringify(r.tags)]);
      if (bad.length && A.shots) { draw = true; O.push(AU.shot(a + '-' + e.name.replace(/\W+/g, '-'), 0.05, 0.6)); draw = false; }
    } catch (err) { O.push(['error', e.name, String(err && err.stack || err).slice(0, 200)]); }
  }
  O.push(['seen', M.length, Math.round((performance.now() - T0) / 1000) + ' s']); return O;
}
