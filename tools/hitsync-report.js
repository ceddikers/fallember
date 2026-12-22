// Reads what tools/hitsync.js measured and says which blows look off.   node tools/hitsync-report.js FILE.json [FILE2.json] [--all]
//   miss    nothing of the attack is on them as the damage lands (gap: how far off it is, then: when it does get there)
//   born    the same, but an effect of the move's own starts on that very frame (a pillar, a bolt): fine if that is the attack; look
//   early   it is already in them well before the damage (often a body standing close, or the wake of a long sweep: look)
//   dmg     the damage itself comes more than a frame and a half after the landing on a clean press
const fs = require('fs');
const GENERIC = new Set(['sparks', 'spray', 'star', 'ring', 'guardPane', 'flare', 'cut', 'burst', 'slash', 'mageBreak', 'wispFrost', 'finPillar']);
const TOUCH = 4, EARLY = 6;
// others: when the move's other blows land, in frames from this one (what they leave on the screen is not this blow)
function judge(h, others = []) {
  const n = h.s.length, k0 = h.k0, d = h.s.map((v, i) => Math.min(v, h.f[i])), ov = h.os.map((v, i) => v + h.of[i]);
  if (k0 === null || -k0 < 0 || -k0 >= n) return { v: 'unseen' };
  const z = -k0, g = Math.min(d[z], d[z + 1] ?? 99), own = h.x.filter(k => !GENERIC.has(k)), T = h.dmg ? Math.round(h.dmg * 60) : 0;
  if (g > TOUCH) {
    let q = z; while (q < n && d[q] > TOUCH) q++;
    let was = null; for (let i = z - 1; i >= 0; i--) if (d[i] <= TOUCH) { was = i - z; break; }
    // it got there a frame or two before, and burst as it landed: right
    if (was !== null && was >= -2) return { v: 'ok' };
    return { v: own.length ? 'born' : 'miss', gap: g, then: q < n ? (q - z) * 17 : null, was: was !== null ? was * 17 : null, own };
  }
  // when it struck: after the blow before it has died down (the least it overlaps, up to the landing), the frame it is
  // halfway to its fullest. early: that is well before the damage
  const prev = Math.max(-99, ...others.filter(k => k < 0)), from = Math.max(0, z + prev + 3);
  if (from < z - 4) {
    let lo = z; for (let q = z; q >= from; q--) if (ov[q] < ov[lo] - 2) lo = q;
    const top = Math.max(...ov.slice(lo, z + 4)), half = ov[lo] + (top - ov[lo]) / 2; let q = lo; while (q < n - 1 && ov[q] < half) q++;
    // (only if it holds: nothing much more comes in on the landing itself)
    if (top - ov[lo] > 20 && q <= z - 4 && T < 4) return { v: 'early', by: (q - z) * 17, pre: ov[lo], now: top, own };
  }
  return { v: 'ok' };
}
module.exports = { judge };
if (require.main === module) {
  const files = process.argv.slice(2).filter(a => !a.startsWith('--')), all = process.argv.includes('--all');
  for (const f of files) {
    const R = JSON.parse(fs.readFileSync(f)), c = {}, L = {}, by = {};
    for (const h of R.recs) if (h.L != null) (by[h.id + h.who] = by[h.id + h.who] || []).push(h);
    for (const h of R.recs) { const j = judge(h, (by[h.id + h.who] || []).filter(q => q !== h).map(q => Math.round((q.L - h.L) * 60))); c[j.v] = (c[j.v] || 0) + 1; if (h.dmg > 0.026 && h.g === 'clean') { c.dmg = (c.dmg || 0) + 1; (L.dmg = L.dmg || []).push(`${h.id} ${h.i} (${h.dmg})`); }
      if (j.v !== 'ok') (L[j.v] = L[j.v] || []).push(`${h.id}|${h.i}|${h.who}${j.gap != null ? `|gap ${j.gap}, then ${j.then}, was ${j.was}` : ''}${j.by ? `|${j.by} ms, ${j.pre}>${j.now}` : ''}${j.own && j.own.length ? '|' + j.own.slice(0, 4).join('+') : ''}`); }
    console.log(f.split(/[\\/]/).pop(), R.recs.length, 'blows', JSON.stringify(c));
    for (const k in L) console.log('\n' + k.toUpperCase(), L[k].length + '\n' + (all ? L[k] : L[k].slice(0, 400)).join('\n'));
  }
}
