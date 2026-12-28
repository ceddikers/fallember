'use strict';
// COMPANY (area 6 act 1's rule: docs/plan/78 section 3.2, docs/plan/83 section 3, docs/plan/85; 2026-12-25). Data and engine only (tools/check.js loads it in Node); drawn in js/foes/alongside.js.
// Every name starts with al.
//
// Everybody they've met has seen the light and rowed after them. Two boats are alongside in every fight. Once a fight, on anyone's turn, the party can call one of them over. It costs nothing and
// it isn't anybody's turn: whoever was choosing gets the menu back afterwards. Whoever came has gone home for the next two fights, so it goes round.
//   AL.x = { name, text (what it does, said to the player), short, T (seconds it takes), when (who can come), plan(F, by) }
//     plan gives { S, L }: S is what the picture needs to know (who's hit), L what happens and when: [[seconds in, () => ...], ...]
// On in fights with def.company = [ids]: ACTS[16] says so (alPick chooses the two), or a page with ?company=id,id. def.companyAll: they all come by themselves, once each, one every AL_ALL turns of the party's (Hester).
// F.al = { on, two: [ids], used: id or null, all: [ids left], n: turns the party's had }

const AL_AWAY = 2, AL_ALL = 4, alFelled = (...k) => typeof felled === 'function' && felled(...k);
const alFoes = F => F.living('enemy').filter(e => !e.off), alBig = F => alFoes(F).slice().sort((a, b) => b.hpMax - a.hpMax || a.id - b.id)[0];
const alPow = F => F.living('hero').concat((F.bench || []).filter(h => !h.down)).sort((a, b) => b.st.str - a.st.str || a.id - b.id)[0];
// a hit from somebody who isn't in the fight. str: how hard, against what the party's strongest would do
function alHit(F, e, str, o = {}) {
  if (!e || e.down) return; const by = alPow(F), dmg = Math.max(1, Math.round(fightDamage(by, e, o.mag ? { mag: str, wt: 7 } : { str, wt: 7 }, { kind: o.mag ? 'cast' : 'attack' }, 1, F.K))); fightHurt(F, e, dmg); F.stats.dealt += dmg;
  if (!e.down && e.stagMax && !e.broken) e.stag = Math.min(e.stagMax * 0.98, e.stag + (o.stag == null ? 10 : o.stag)); fightEmit(F, 'alHit', { unit: e, dmg, big: !!o.big, how: o.how || '' }); if (e.down) { fightEmit(F, 'fell', { unit: e }); if (!F.living('enemy').length) turnFell(F, e); }
}
const AL = {
  admirals: { name: 'The Two Admirals', short: 'BROADSIDES', text: 'Fire at the 2 enemies with the most HP. If only one remains, it takes both broadsides', T: 4.5, when: () => true, plan(F) {
    const L = alFoes(F).slice().sort((a, b) => b.hp - a.hp), A = L[0], B = L[1] || A; return { S: { tg: [A, B] }, L: [[1.62, () => alHit(F, A, 2.6, { how: 'guns' })], [2.0, () => alHit(F, A.down ? alBig(F) : A, 2.6, { how: 'guns', big: true })], [2.72, () => alHit(F, B.down ? alBig(F) : B, 2.6, { how: 'guns' })], [3.1, () => alHit(F, B.down ? alBig(F) : B, 2.6, { how: 'guns', big: true })]] }; } },
  pilot: { name: 'The Pilot', short: 'A SAFE LIGHT', text: 'Her lantern shields the ally lowest on HP from damage and bad effects for 2 turns', T: 3.3, when: () => true, plan(F) {
    const u = F.living('hero').slice().sort((a, b) => a.hp / a.hpMax - b.hp / b.hpMax || a.id - b.id)[0]; return { S: { u }, L: [[1.62, () => { if (u.down) return; u.alSafe = 2; fightEmit(F, 'alSafe', { unit: u }); }]] }; } },
  whale: { name: 'The Whaler', short: 'THE WHALE', text: "Hit all enemies and add a third to each stagger bar, up to 98%", T: 4.6, when: () => true, plan(F) {
    return { S: {}, L: [[2.75, () => { for (const e of alFoes(F)) { alHit(F, e, 2, { stag: 0, how: 'whale', big: true }); if (!e.down && e.stagMax && !e.broken) e.stag = Math.min(e.stagMax * 0.98, e.stag + e.stagMax / 3); } fightEmit(F, 'alStag', { units: alFoes(F) }); }]] }; } },
  keeper: { name: 'The Keeper', short: 'IN THEIR EYES', text: 'Blind all enemies for 2 turns. Even a GOOD block stops all damage', T: 3.6, when: () => true, plan(F, by) {
    return { S: {}, L: [[1.7, () => { for (const e of alFoes(F)) fightAfflict(F, e, 'blind', { by, n: 2 }); }]] }; } },
  nell: { name: 'Nell', short: 'TOO HEAVY', text: "Nell strikes all enemies and pushes them back up to 75% of a turn", T: 3.7, when: () => alFelled('nell'), plan(F) {
    return { S: {}, L: [[1.6, () => { for (const e of alFoes(F)) { alHit(F, e, 1.7, { stag: 4, how: 'nell' }); if (!e.down) { const r = fightPush(F, e, 0.75); fightEmit(F, 'alPush', { unit: e, n: r.n }); } } }]] }; } },
  brack: { name: 'Brack', short: 'RAIN, GOING UP', text: "Rain rises off the deck. Clear bad effects and restore 25% of each ally's max HP, even on the bench", T: 4.0, when: () => alFelled('brack'), plan(F) {
    return { S: {}, L: [[1.75, () => { for (const h of F.living('hero')) { fightCleanse(h); const n = Math.min(h.hpMax - h.hp, Math.ceil(h.hpMax / 4)); if (n > 0) { h.hp += n; fightEmit(F, 'heal', { unit: h, heal: n }); } } for (const h of F.bench || []) if (!h.down) { h.hp = Math.min(h.hpMax, h.hp + Math.ceil(h.hpMax / 4)); h.fx = {}; } fightEmit(F, 'alClean', {}); }]] }; } },
  odile: { name: 'Odile', short: 'ON A STRING', text: 'Make the enemy with the highest max HP strike itself twice and miss its next turn', T: 3.9, when: () => alFelled('odile'), plan(F, by) {
    const e = alBig(F); return { S: { e }, L: [[1.72, () => alHit(F, e, 2.8, { how: 'string' })], [2.34, () => { alHit(F, e, 3.8, { how: 'string', big: true }); if (!e.down) fightAfflict(F, e, 'stun', { by }); }]] }; } },
  otto: { name: 'Otto', short: 'FROM BEHIND', text: 'Strike the enemy with the highest max HP from behind. It takes 30% more damage for 3 turns', T: 3.9, when: () => alFelled('otto'), plan(F, by) {
    const e = alBig(F); return { S: { e }, L: [[2.12, () => { alHit(F, e, 7.5, { how: 'otto', big: true }); if (!e.down) fightAfflict(F, e, 'vuln', { by }); }]] }; } },
};
for (const id in AL) AL[id].id = id;
// who can come at all, and which two are alongside this time. away: { id: how many more fights they're gone for } (on the run, Run.s.al)
const alCan = () => Object.keys(AL).filter(id => AL[id].when());
function alPick(away, rng) { const L = alCan(), home = L.filter(id => !(away && away[id] > 0)), P = (home.length >= 2 ? home : L).slice(), out = []; while (out.length < 2 && P.length) out.push(P.splice(Math.floor(rng() * P.length), 1)[0]); return out; }

const alOn = F => !!(F && F.al && F.al.on), alReady = F => !!(alOn(F) && !F.al.used && F.al.two.length && F.phase === 'menu' && F.turn && F.turn.side === 'hero' && !F.over && !F.script);
function alCome(F, id, back) {
  const K = AL[id], P = K.plan(F, back || alPow(F)); F.phase = 'gap'; F.gapT = F.t + K.T; F.alBack = back || null; F.alQ = P.L.map(q => [F.t + q[0], q[1]]).sort((a, b) => a[0] - b[0]); F.stats.company = (F.stats.company || 0) + 1; fightEmit(F, 'alCome', { id, S: P.S, T: K.T }); return true;
}
function alCall(F, id) { if (!alReady(F) || !F.al.two.includes(id)) return false; const u = F.turn; F.al.used = id; F.inputs.push([F.t, 'company', id]); return alCome(F, id, u); }
{
  const mf0 = makeFight; makeFight = function (def, o) { const F = mf0.apply(this, arguments), L = (def.company || []).filter(id => AL[id]); F.al = { on: L.length > 0, two: L.slice(0, 2), used: null, all: def.companyAll ? L.slice() : [], n: 0 }; if (def.companyAll) F.al.two = []; return F; };
  // what happens while they're here happens when it's its time
  const fu0 = fightUpdate; fightUpdate = function (F) { if (F.alQ) while (F.alQ && F.alQ.length && F.t >= F.alQ[0][0]) F.alQ.shift()[1](); return fu0.apply(this, arguments); };
  // the menu goes back to whoever called them. In Hester's fight they come without being called
  const tf0 = fightTurnFx; fightTurnFx = function (F) {
    if (alOn(F) && !F.over) { const u = F.alBack; F.alBack = null; if (u && !u.down && F.units.includes(u) && F.living('enemy').length) { F.turn = u; F.phase = 'menu'; return true; } if (F.al.all.length && F.al.due) { F.al.due = false; return alCome(F, F.al.all.shift(), null); } }
    return tf0.apply(this, arguments);
  };
  const nt0 = fightNextTurn; fightNextTurn = function (F) { const r = nt0.apply(this, arguments); if (alOn(F)) { const u = F.turn; if (u && u.side === 'hero' && F.phase === 'menu') { F.al.n++; if (F.al.all.length && F.al.n % (F.al.all.length > 4 ? AL_ALL : AL_ALL + 2) === 0) F.al.due = true; } } return r; };
  // the Pilot's lantern: nothing gets through while it's there
  const fh0 = fightHurt; fightHurt = function (F, u, dmg) { if (u.alSafe && dmg > 0 && u.side === 'hero') { fightEmit(F, 'alStop', { unit: u }); return; } return fh0.apply(this, arguments); };
  const fa0 = fightAfflict; fightAfflict = function (F, u, id) { if (u.alSafe && u.side === 'hero' && FX[id] && FX[id].bad) return null; return fa0.apply(this, arguments); };
  const ea0 = fightEndAction; fightEndAction = function (F) { const a = F.act, u = a && a.actor, r = ea0.apply(this, arguments); if (u && u.alSafe && u.side === 'hero' && !a.free && !a.comeIn) { u.alSafe--; if (u.alSafe <= 0) { u.alSafe = 0; fightEmit(F, 'alSafeEnd', { unit: u }); } } return r; };
}
// which one a bot (or Auto-battle) would call now, or null: whoever's needed
function alWant(F) {
  if (!alReady(F)) return null; const H = F.living('hero'), low = Math.min(...H.map(h => h.hp / h.hpMax)), all = H.reduce((s, h) => s + h.hp / h.hpMax, 0) / (H.length || 1), bad = H.some(h => Object.keys(h.fx || {}).some(k => FX[k] && FX[k].bad)), two = F.al.two, has = id => two.includes(id);
  if (has('brack') && (all < 0.62 || low < 0.36 || (bad && all < 0.8))) return 'brack'; if (has('pilot') && low < 0.34) return 'pilot'; if (F.al.n < 3) return null; for (const id of ['otto', 'odile', 'admirals', 'whale', 'nell', 'keeper']) if (has(id)) return id; return F.al.n > 7 ? two[0] : null;
}
if (typeof autoChoose === 'function') { const ac0 = autoChoose; autoChoose = function (F) { const id = alWant(F); if (id && alCall(F, id)) return { cmd: 'company' }; return ac0.apply(this, arguments); }; }
if (typeof botChoose === 'function') { const bc0 = botChoose; botChoose = function (B) { const id = B.o && B.o.only ? null : alWant(B.F); if (id && alCall(B.F, id)) return true; return bc0.apply(this, arguments); }; }
