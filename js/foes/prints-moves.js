'use strict';
// ACT 2's RULE, FOOTPRINTS (area 6): docs/plan/78 section 3.3, docs/plan/85. Data and engine only: this runs in Node (tools/check.js); drawn in js/foes/prints.js. Names start with ftp.
//
// The sand remembers who's gone for whom. Go for the same one again and you're in your own footprints: your next turn comes 8% sooner, then 16%, then 24%, and that's the most.
// Go for somebody else and it's a new line. Enemies leave them too. Block the last hit of theirs clean and it's scuffed out. Every so often there's a gust, and the sand's smooth again.
// Moves that hit everybody, moves on your own side and free hits don't count and don't change a line.
// On in fights with def.prints (ACTS[17]), or on a page with ?prints=1.
//   u.ftp = { to: whose id, k: how many times over again (0 the first time) }     ftpK(F, u, v): what going for v now would make it, 0 to 3 (5 with Well-Trodden, mods.trod)
//   ftpWipe(F, u): its line's gone.   F.ftp = { on, n: party turns so far, gust: how many till the next gust }
//   events: 'ftpSoon' { unit, k, n (how much sooner) }, 'ftpWipe' { unit, how: 'block' | 'fell' | 'new' }, 'ftpGust' {}

const FTP = { step: 0.08, max: 3, rounds: 4 };
const ftpOn = F => !!(F && F.ftp && F.ftp.on), ftpMax = (F, u) => FTP.max + (u.side === 'hero' ? modsOf(F, u).trod || 0 : 0), ftpHeld = (F, u, v) => { let k = u.ftp && u.ftp.to === v.id ? u.ftp.k : -1; if (u.side === 'hero' && modsOf(F, u).inSteps) for (const q of F.units) if (q !== u && q.side === 'hero' && !q.down && q.ftp && q.ftp.to === v.id) k = Math.max(k, q.ftp.k); return k; },          // (how far the line to v has got: their own, or with In Your Footsteps an ally's: js/area6-boons.js)
  ftpK = (F, u, v) => { const k = ftpOn(F) && u && v ? ftpHeld(F, u, v) : -1; return k < 0 ? 0 : Math.min(ftpMax(F, u), k + 1); };
const ftpSooner = (F, u, v) => FTP.step * ftpK(F, u, v);
// who an action goes for, if it's one of the other side and nobody else
function ftpAim(a) { const m = a && a.move; if (!m || !a.target || a.free || a.comeIn || m.all || m.ally || m.party || m.spread === 'row' || m.spread === 'sweep') return null; const S = new Set((a.blows || []).map(b => b.struckU || b.tgt).filter(Boolean)); if (S.size > 1) return null; const v = S.size ? [...S][0] : a.target; return v && v.side !== a.actor.side ? v : null; }
function ftpWipe(F, u, how) { if (!u || !u.ftp) return false; u.ftp = null; fightEmit(F, 'ftpWipe', { unit: u, how: how || 'block' }); return true; }
const ftpGustIn = F => FTP.rounds * Math.max(1, F.units.filter(u => u.side === 'hero' && !u.down).length);
{
  const mf0 = makeFight; makeFight = function (def, o) {
    const F = mf0.apply(this, arguments); F.ftp = { on: !!def.prints, n: 0, gust: 0 }; if (!def.prints) return F; F.ftp.gust = ftpGustIn(F);
    // the turn order knows, while they're on their way
    const fc0 = F.forecast; F.forecast = function (n, delay, ...rest) { const a = F.act; if (delay === undefined && a && a.actor && !a.free) { const v = ftpAim(a), k = v ? ftpSooner(F, a.actor, v) : 0; if (k) return fc0.call(this, n, fightDelay(F, a) * (1 - k), ...rest); } return fc0.call(this, n, delay, ...rest); };
    return F;
  };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, on = ftpOn(F) && u && !a.free, v = on ? ftpAim(a) : null, r = ea0.apply(this, arguments); if (!v || u.down || F.over) return r;
    const P = (a.blows || []).filter(b => b.grade && !(b.def && b.def.beat)), last = P[P.length - 1];
    if (u.side === 'enemy' && last && last.grade === 'clean') { ftpWipe(F, u, 'block'); return r; }
    const k = ftpK(F, u, v), n = FTP.step * k; if (k > 0 && modsOf(F, u).inSteps && !(u.ftp && u.ftp.to === v.id && u.ftp.k + 1 >= k)) fightBoon(F, u, 'inSteps'); if (u.ftp && u.ftp.to !== v.id) ftpWipe(F, u, 'new'); u.ftp = v.down ? null : { to: v.id, k };
    if (k > 0 && u.next > F.now) { u.next = F.now + (u.next - F.now) * (1 - n); fightEmit(F, 'ftpSoon', { unit: u, k, n }); } return r;
  };
  // the gust, after every fourth round of the party's
  const nt0 = fightNextTurn; fightNextTurn = function (F) {
    const r = nt0.apply(this, arguments); if (!ftpOn(F) || F.over) return r; const u = F.turn; if (u && u.side === 'hero' && F.phase === 'menu') { F.ftp.n++; if (--F.ftp.gust < 0) { F.ftp.gust = ftpGustIn(F); let any = false; for (const q of F.units.concat(F.bench || [])) if (q.ftp) { q.ftp = null; any = true; } fightEmit(F, 'ftpGust', { any }); } } return r;
  };
}
// Auto-battle would rather finish what it started
if (typeof autoValue === 'function') { const av0 = autoValue; autoValue = function (F, u, id, cmd, t) { const r = av0.apply(this, arguments), m = MOVES[id]; return typeof r === 'number' && r > 0 && ftpOn(F) && t && t.side === 'enemy' && m && !m.all && !m.ally ? r * (1 + 0.5 * ftpSooner(F, u, t)) : r; }; }
if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('prints')) { const mf0 = makeFight; makeFight = function (def, o) { return mf0.call(this, Object.assign({}, def, { prints: true }), o); }; }
