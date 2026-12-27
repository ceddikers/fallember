// Plays every sound of an Arena fight once, on its own, and measures it. Runs in the lab:
//   node tools/arena-lab.js tools/arena-sounds.js --add=js/foes/ar-draw.js,… --arg="pre=mm,mu,ar"
// Prints one line each: how loud its loudest moment is, how loud it is over its loudest 0.2 s, how long it lasts. A sound that breaks, or that nobody can hear, or that's
// louder than the loudest old ones, gets a mark. (A few old ones first, to compare with.)
const A = {}; for (const w of (LAB.arg || '').trim().split(/\s+/)) { const i = w.indexOf('='); if (i > 0) A[w.slice(0, i)] = w.slice(i + 1); }
const pre = (A.pre || 'mm,mu').split(','), old = ['down', 'fhClub', 'fhIron', 'sdStomp', 'cannon'].filter(n => SOUNDS[n]), names = old.concat(Object.keys(SOUNDS).filter(n => pre.some(p => n.startsWith(p) && /[A-Z]/.test(n[p.length] || '')) && !old.includes(n)));
const keep = { ac: Sfx.ac, out: Sfx.out, buf: Sfx.buf, air: Sfx.air }, rate = 22050, out = [];
for (const n of names) {
  const ac = new OfflineAudioContext(1, rate * 6, rate); let err = '';
  try { Sfx.attach(ac); Sfx.emit(n, 0.05, undefined); } catch (e) { err = String(e.message || e); }
  const b = await ac.startRendering(), d = b.getChannelData(0); let pk = 0, last = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > pk) pk = v; if (v > 0.004) last = i; } let best = 0; const w = Math.round(rate * 0.2); for (let i = 0; i < d.length - w; i += w >> 1) { let s = 0; for (let j = i; j < i + w; j++) s += d[j] * d[j]; best = Math.max(best, Math.sqrt(s / w)); }
  out.push([n, pk, best, last / rate - 0.05, err]);
}
Object.assign(Sfx, keep); // (of the game's 4,300 sounds, half are under 0.023 loud, one in ten is over 0.084, one in a hundred over 0.19, and the loudest is 0.29)
for (const [n, pk, r, len, err] of out) LAB.log(n.padEnd(14), 'peak', pk.toFixed(2), 'loud', r.toFixed(3), 'lasts', len.toFixed(2), err ? 'BROKEN ' + err : pk < 0.012 ? '<-- nobody hears that' : r > 0.22 || pk > 0.85 ? '<-- too loud' : old.includes(n) ? '(old)' : '');
LAB.log(out.filter(q => q[4]).length + ' broken of ' + out.length);
