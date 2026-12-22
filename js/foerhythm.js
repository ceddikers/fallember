'use strict';
// An enemy's own rhythm (polish, 2026-12-23).
const FOE_RHYTHM = {};
function foeRhythm(F, a) {
  const B = a.blows, T = typeof window !== 'undefined' && window.RHYTHM_TEST; if (B.length < 2) return;
  if (T) { for (let i = T.i; i < B.length; i++) B[i].L += T.d; return; }
}
