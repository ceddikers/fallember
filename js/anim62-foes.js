'use strict';
// (plan 62, step 7 onward: docs/plan/62-the-wait-and-the-finish.md) Shared tools for putting the enemies through the seven
// checks. The reworks themselves are in js/anim62-foes-a.js, -b.js and -c.js (one group of foes each). Everything is behind
// ANIM62 (js/fx.js); ?kit=61 shows the game as plan 61 left it. Hit times, guard windows, hit counts, damage, targets and
// the moves' own plans are never changed: only the poses, and when a key that is not a hit sets off.
//
// Enemy moves are pose keys like the party's: MOVES[id].lead (times from the move's start), blows[i].keys (times from that
// blow's hit; the key at 0 lands on it), tail / cutTail (times from the last hit). The poses are ART[art].poses, shared by
// recolours and the sculpted versions; a new pose always gets a new name (..62), so nothing else that plays the old one
// changes. Measured with node tools/motion62-run.js who=<kit> (the leading points are in tools/lead62.js).
const F62 = (() => {
  const on = typeof ANIM62 !== 'undefined' && ANIM62;
  const warn = (...a) => console.warn('anim62-foes: not found', ...a);
  const near = (a, b) => Math.abs(a - b) < 2e-3;
  const cp = K => K.map(k => k.slice());
  // every hit as it was before any rework (checked on load: see the end)
  const before = {};
  if (on) for (const id in MOVES) { const m = MOVES[id]; if (m && Array.isArray(m.blows)) before[id] = m.blows.map(b => b.at).join(','); }

  const F = {
    on, warn, near, cp,
    // a new pose name on art's poses: a copy of from (filled from the art's rest pose, so every channel is there), each
    // channel in d added to it, and each one in set put to that value. Returns the pose.
    pose(art, name, from, d = {}, set = {}) {
      const A = ART[art], P = A && A.poses;
      if (!P || !P[from]) { warn('pose', art, from); return null; }
      const q = Object.assign({}, P[A.rest || 'idle'] || {}, P[from]);
      for (const c in d) { if (typeof q[c] !== 'number') { warn('channel', art, from, c); continue; } q[c] += d[c]; }
      Object.assign(q, set);
      P[name] = q;
      return q;
    },
    // the keys of one part of a move: 'lead', 'tail', 'cutTail', or a number (the blow whose hit is at that time). f gets an
    // own copy and returns the keys to keep (shared arrays are never edited in place)
    edit(id, part, f) {
      const m = MOVES[id]; if (!m) return warn('move', id);
      if (typeof part === 'number') {
        const bs = m.blows.filter(b => near(b.at, part) && b.keys);
        if (!bs.length) return warn(id, 'blow', part);
        for (const b of bs) b.keys = f(cp(b.keys));
        return;
      }
      if (!Array.isArray(m[part])) return warn(id, part);
      m[part] = f(cp(m[part]));
    },
    // every blow of a move, in turn (f(keys, blow) returns the keys)
    eachBlow(id, f) { const m = MOVES[id]; if (!m) return warn('move', id); m.blows.forEach(b => { if (b.keys) b.keys = f(cp(b.keys), b); }); },
    // one key, found by its time and pose, changed: [t, pose, in, ease] (null keeps what it had; ease '' drops it)
    key(K, t, pose, nt, nin, nease) {
      const k = K.find(k => near(k[0], t) && k[1] === pose);
      if (!k) { warn('key', t, pose); return K; }
      if (nt != null) k[0] = +nt.toFixed(4);
      if (nin != null) k[2] = +(+nin).toFixed(4);
      if (nease !== undefined && nease !== null) { if (nease) k[3] = nease; else k.length = 3; }
      return K;
    },
    // a key put in (kept in time order)
    add(K, t, pose, inT, ease) { const k = [+t.toFixed(4), pose, inT]; if (ease) k.push(ease); K.push(k); K.sort((a, b) => a[0] - b[0]); return K; },
    swap(K, from, to) { for (const k of K) if (k[1] === from) k[1] = to; return K; },
    // the release into every 'in' key is at least r long, and the key before it (if it arrived early and then held) now
    // arrives as the release begins, setting off when it did (at most cap long). A key's time is never moved past a hit.
    fill(K, r = 0.12, cap = 0.6) {
      for (let i = 1; i < K.length; i++) {
        const k = K[i], p = K[i - 1];
        if (k[3] !== 'in') continue;
        k[2] = Math.max(k[2], r);
        const d = k[0] - k[2] - p[0];
        if (d > 1e-4 && p[3] !== 'in' && p[0] < k[0]) { p[0] = +(p[0] + d).toFixed(4); p[2] = +Math.min(p[2] + d, cap).toFixed(4); }
      }
      return K;
    },
  };
  // the guard: once every page script has run, any hit that moved is an error (the reworks change poses only)
  if (on && typeof window !== 'undefined') window.addEventListener('load', () => {
    const bad = [];
    for (const id in before) { const m = MOVES[id]; if (m && m.restaged) continue;          // (plan 89: a pair move staged again on js/pairkit.js, its hits moved on purpose)
      const now = m && Array.isArray(m.blows) ? m.blows.map(b => b.at).join(',') : ''; if (now !== before[id]) bad.push(id + ': ' + before[id] + ' -> ' + now); }
    if (bad.length) { console.error('anim62-foes: a hit moved in ' + bad.join('; ')); throw new Error('anim62-foes: a hit moved in ' + bad.join('; ')); }          // (thrown too, so tools/motion62-run.js lists it)
  });
  return F;
})();
