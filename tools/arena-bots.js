// Bots play an Arena boss through, in the real game with no pictures, and it says how each fight went. Runs in the lab:
//   node tools/arena-lab.js tools/arena-bots.js --add=… --arg="kind=arShaft skills=1,0.8,0.6 seeds=5,6"
//   skills   how well they press (1 is every press clean)     seeds   one fight for each
//   party    mage,duelist (who comes along)                   one=1   a hero on their own as well
//   long=1   every attack it used, in order                   max     seconds a fight may take (500)
LAB.ready();
const A = {}; for (const w of (LAB.arg || '').trim().split(/\s+/)) { const i = w.indexOf('='); if (i > 0) A[w.slice(0, i)] = w.slice(i + 1); }
const L = (k, d) => (A[k] || d).split(',').filter(Boolean), kinds = L('kind', '');
const play = (name, skill, seed) => {
  const def = FIGHTS[name]; if (!def) { LAB.log('no fight ' + name); return; }
  const F0 = LAB.fight(def, { seed, skill, auto: true, hud: false, party: A.party ? A.party.split(',') : undefined }), F = App.F || F0, fe = fightEmit, B = F.units.filter(q => q.side === 'enemy' && !q.thing), H = F.units.filter(q => q.side === 'hero');
  const seen = [], ev = [], took = new Map(H.map(h => [h, 0])); let last = null, big = [0, ''], half = null, after = 0, bar = H.map(h => h.hp), low = 1;
  fightEmit = function (G, type, o) { if (G === F) { if (/^(arOpen|arShut|arHalf)$/.test(type)) ev.push(type.slice(2).toLowerCase() + '@' + F.t.toFixed(0) + (o && o.why ? '(' + o.why + ')' : '')); if (type === 'arHalf') half = seen.length; } return fe.apply(this, arguments); };
  try { LAB.run(+(A.max || 500), { each: G => { const a = G.act; if (a && a.actor.side === 'enemy' && a !== last) { last = a; seen.push(a.id); } H.forEach((h, i) => { const d = bar[i] - h.hp; if (d > 0) { took.set(h, took.get(h) + d); if (d / h.hpMax > big[0]) big = [d / h.hpMax, (a ? a.id : '-') + ' on ' + h.kind]; } bar[i] = h.hp; low = Math.min(low, h.hp / h.hpMax); }); }, bot: true, blind: true }); } finally { fightEmit = fe; }
  const n = {}; for (const s of seen) n[s] = (n[s] || 0) + 1;
  LAB.log(`${name} ${skill} (seed ${seed}): ${F.over || 'still going'} after ${F.t.toFixed(0)} s. It has ${B.map(b => Math.max(0, Math.round(b.hp)) + ' of ' + b.hpMax).join(' and ')}. Took ${H.map(h => h.kind + ' ' + (100 * took.get(h) / h.hpMax).toFixed(0) + '%' + (h.down ? ' (down)' : '')).join(', ')}. Hardest hit ${(100 * big[0]).toFixed(0)}% ${big[1]}. ${seen.length} turns, ${half == null ? 'no half' : (seen.length - half) + ' after the half'}`);
  LAB.log('   ' + (A.long ? seen.join(' ') : Object.entries(n).map(([k, c]) => k + ' ' + c).join(', ')) + ' | ' + ev.join(' '));
};
for (const k of kinds) { for (const s of L('skills', '1,0.8,0.6')) for (const z of L('seeds', '5')) play(k + 'Act', +s, +z); if (A.one) play(k + 'One', 1, 5); }
