'use strict';
// WHAT THE JUGGLER GIVES (docs/plan/72-the-far-secret-bosses.md, 3.9; 2026-12-23). How she is met: js/square.js, js/scene-square.js.
//   Good Catch, Keep It Up, Hands Full   her boons, one to pick each time she is beaten.
//   The Long Throw                       a bow for the archer, the first time: arrows of hers stay up in the air, and come down on her next skill.
//   The Red Ball                         her keepsake: thrown round the fire at any camp (js/redball.js).
// The rules run in node too.

Object.assign(FIGHT_MODS, {
  goodCatch: 0,       // Good Catch: each clean block or dodge adds this much to that fighter's next attack, up to three of them
  keepUp: 0,          // Keep It Up: each skill of the party's in a row that hasn't been used since the count began adds this much, up to KU_TOP
  handsFull: 0,       // Hands Full: 1, a fighter's first item in a fight doesn't take their turn
  longThrow: 0,       // The Long Throw (the archer's bow): each arrow that comes down deals this much of her Loose
});
const GC_TOP = 3, KU_TOP = 0.4, LT_TOP = 5, LT_LOOSE = 3.1;          // (Loose: 3.1 STR, as js/weapons.js Thornstring counts it)
const JUGGLER_BOONS = ['goodCatch', 'keepUp', 'handsFull'];
if (typeof BOONS !== 'undefined') Object.assign(BOONS, {
  goodCatch: { party: true, tier: 2, set: true, own: 'THE JUGGLER', name: 'Good Catch', text: "The first clean block or dodge in each enemy attack makes that fighter's next attack deal 15% more damage, up to 45%.", mod: { goodCatch: 0.15 } },
  keepUp:    { party: true, tier: 2, set: true, own: 'THE JUGGLER', name: 'Keep It Up', text: 'Each different skill the party uses makes the next one deal 5% more damage, up to 40%. Using one of them again starts the count over.', mod: { keepUp: 0.05 } },
  handsFull: { party: true, tier: 2, set: true, own: 'THE JUGGLER', name: 'Hands Full', text: "Once each fight, each fighter can use an item without using up their turn.", mod: { handsFull: 1 } },
  kRedBall:  { party: true, keep: true, set: true, tier: 2, name: 'The Red Ball', text: 'At any campfire, the party can throw it round the fire. Keep it up for 50 throws and you learn a boon, once each run.', mod: {} },
});
if (typeof BOON_ICONS !== 'undefined') {
  const I = {
    // an open hand under a red ball, just caught
    goodCatch: ['.....rrrr......', '....rrwwrr.....', '...rrwwrrrr....', '...rrwrrrrr....', '...rrrrrrRR....', '....rrrrRR.....', '.....RRRR......', '.w...........w.', '.ww.ww.ww.w.ww.', '.wwwwwwwwwwwww.', '..wwwwwwwwwww..', '...wwwwwwwww...', '....nnnnnnn....', '....rrrrrrr....', '....rrrrrrr....'],
    // four balls going round, each a step on from the last
    keepUp: ['......ggg......', '.....ggwgg.....', '.....ggggg.....', '......ggg......', '.rrr.......ppp.', 'rrwrr.....ppwpp', 'rrrrr.....ppppp', '.rrr.......ppp.', '...............', '......sss......', '.....sswss.....', '.....sssss.....', '......sss......', '.y....yyy....y.', '..yyyy...yyyy..'],
    // two hands, a bottle in one of them and a ball in the other
    handsFull: ['...nn..........', '...ww.....rrr..', '..wiiw...rrwrr.', '..iiii...rrrrr.', '.iiwiii..rrrrr.', '.iiiiii...rrr..', '.iiiiii........', '..iiii.........', 'w......w.w....w', 'ww.ww.ww.ww.www', 'wwwwwwww.wwwwww', '.wwwwww...wwww.', '..nnnn....nnnn.', '..rrrr....rrrr.', '...............'],
    // the ball itself, white round its middle, worn
    kRedBall: ['.....rrrrr.....', '...rrrrrrrrr...', '..rrrwwrrrrrr..', '.rrrwwrrrrrrrr.', '.rrrwrrrrrrrRR.', 'rrrrrrrrrrrrRRR', 'wwwwwwwwwwwwwnn', 'wwwwwwwwwwwwwnn', 'wwwwwwwwwwwwnnn', 'rrrrrrrrrrrrRRR', '.rrrrrrrrrrRRR.', '.rrrrrrrrrRRRR.', '..rrrrrrRRRRR..', '...RRRRRRRRR...', '.....RRRRR.....'],
  };
  for (const id in I) { BOON_ICONS[id] = I[id].map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; }
}
if (typeof GLOSSARY !== 'undefined') for (const g of [
  { id: 'goodCatch', name: 'Good Catch', icon: 'goodCatch', short: 'The next attack deals 15% more damage for each one.', full: "Comes from the Good Catch boon. It counts the enemy attacks this fighter has blocked or dodged clean since their last attack, up to 3. One clean press per attack is enough. Each one makes their next attack deal 15% more damage." },
  { id: 'keepUp', name: 'Keep It Up', icon: 'keepUp', short: 'The next skill deals 5% more damage for each one.', full: 'Comes from the Keep It Up boon. It counts the different skills the party has used in a row. Each one makes the next skill deal 5% more damage, up to 40%. Using one of them again starts the count over. Basic attacks and items change nothing.' },
  { id: 'longThrow', name: 'Arrows in the Air', icon: 'keepUp', short: 'They come down on her next skill.', full: "Comes from the Long Throw. Each attack of hers with every press clean, except an ultimate, leaves an arrow in the air, up to 5. When she uses a skill on an enemy, they all come down on it." },
]) { GLOSSARY.push(g); if (typeof GLOSS !== 'undefined') GLOSS[g.id] = g; }
if (typeof STATUS_ART !== 'undefined') {
  STATUS_ART.goodCatch = { pal: { r: '#e8485c', w: '#f6f1e6', n: '#b89a86' }, rows: ['..rrr..', '..rwr..', '..rrr..', 'w.....w', 'ww.w.ww', '.wwwww.', '..nnn..'] };
  STATUS_ART.keepUp = { pal: { r: '#e8485c', g: '#dcbe72', p: '#a06ad0' }, rows: ['..gg...', '..gg...', 'rr...pp', 'rr...pp', '.......', '..gg...', '..gg...'] };
  STATUS_ART.longThrow = { pal: { g: '#9ad05a', w: '#f6f1e6', b: '#9a6238', r: '#e8485c' }, rows: ['...w...', '..www..', '...b...', '...b...', '...b...', '..rbr..', '..r.r..'] };
}
if (typeof giftStatuses === 'function') {
  const gs0 = giftStatuses;
  giftStatuses = function (F, u, add) {
    gs0(F, u, add); if (u.down || u.side !== 'hero') return; if (F.mods.goodCatch && u.gcN) add('goodCatch', u.gcN);
    if (F.mods.keepUp && F.kuIds && F.kuIds.length) add('keepUp', Math.min(F.kuIds.length, Math.round(KU_TOP / F.mods.keepUp))); if (u.ltN) add('longThrow', u.ltN);
  };
}

// ---------------------------------------------------------------- the rules
const jgfHits = b => !!((b.def.str || 0) + (b.def.mag || 0)), jgfSkill = m => !!(m && m.cost && !m.ult);
{
  // Good Catch: counted once for each enemy move
  const rs0 = fightResolve; fightResolve = function (F, a, b) {
    const t = b.tgt || a.target, guard = F.mods.goodCatch && a.actor && a.actor.side === 'enemy' && t && t.side === 'hero' && b.input && b.input !== 'auto' && b.grade === 'clean', out = rs0.apply(this, arguments);
    if (guard && !t.down) { const on = a.gcOn = a.gcOn || []; if (!on.includes(t) && (t.gcN || 0) < GC_TOP) { on.push(t); t.gcN = (t.gcN || 0) + 1; fightBoon(F, t, 'goodCatch'); } }
    return out;
  };
  const tb0 = twBoost; twBoost = function (F, a, b, beat) {
    let k = tb0(F, a, b, beat); const u = a.actor; if (!u || u.side !== 'hero' || beat || a.move.ally || !jgfHits(b)) return k;
    if (a.gcUp) k *= 1 + a.gcUp * F.mods.goodCatch; if (a.kuUp) k *= 1 + a.kuUp; return k;
  };
  const fs0 = fightStart; fightStart = function (F, u, id) {
    const out = fs0.apply(this, arguments), a = F.act; if (!a || a.actor !== u || u.side !== 'hero' || a.counter || !(a.move.blows || []).length) return out;
    const hits = !a.move.ally && a.move.blows.some(b => (b.str || 0) + (b.mag || 0) > 0);
    if (hits && F.mods.goodCatch && u.gcN) { a.gcUp = u.gcN; u.gcN = 0; }
    if (id === 'useItem' && F.mods.handsFull && !u.hfUsed) u.hfUsed = a.hfFree = a.free = a.hasted = true;          // Hands Full: their turn isn't over: they are up next again, and nothing on them wears off
    // Keep It Up: what is up so far helps this one, unless it is one of them
    if (F.mods.keepUp && jgfSkill(a.move)) { const I = F.kuIds = F.kuIds || []; if (I.includes(id)) { F.kuIds = [id]; } else { a.kuUp = Math.min(KU_TOP, I.length * F.mods.keepUp); if (a.kuUp && hits) fightBoonOnce(F, a, u, 'keepUp'); I.push(id); } }
    // The Long Throw: the ones up when a skill of hers begins are the ones that come down with it
    if (hits && u.ltN && jgfSkill(a.move) && !a.partner && modsOf(F, u).longThrow) a.ltDown = u.ltN;
    return out;
  };
  const ea0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor;
    if (u && u.side === 'hero' && !u.down) {
      if (a.hfFree) { u.next = F.now; fightBoon(F, u, 'handsFull'); }
      if (modsOf(F, u).longThrow && !a.counter && !a.partner && !a.move.ally && !a.move.ult && (a.move.blows || []).length && !a.item) { const P = fightPresses(a); if (P.length && P.every(q => q.grade === 'clean') && (u.ltN || 0) < LT_TOP) { u.ltN = (u.ltN || 0) + 1; fightEmit(F, 'ltUp', { unit: u, n: u.ltN }); } }
    }
    return ea0.apply(this, arguments);
  };
  // they come down just after the skill's last blow: on the one it was aimed at, or on whoever is left
  const sa0 = sigAfter; sigAfter = function (F, a, b, c) {
    sa0(F, a, b, c); if (!c.attacking || !a.ltDown || b.i !== a.blows.length - 1 || c.beat) return;
    const u = a.actor, k = modsOf(F, u).longThrow, hits = []; let n = a.ltDown; a.ltDown = 0; u.ltN = Math.max(0, (u.ltN || 0) - n);
    for (let t = a.target; n > 0; n--) { if (!t || t.down || t.side === 'hero') t = F.living('enemy').filter(e => !e.off)[0]; if (!t) break; hits.push(Object.assign({ unit: t }, sigHit(F, t, fightDamage(u, t, { str: LT_LOOSE * k }, null, 1, F.K)))); }
    if (hits.length) F.sigQ.push({ id: 'longThrow', act: a, blow: b, from: u, unit: hits[0].unit, hits });
  };
}
// the auto-battle: a skill with arrows up is worth what they will do, and one that would start the count over is worth a little less
if (typeof clbAuto === 'function') { const ca = clbAuto; clbAuto = function (F, u, id, m, t) {
  let v = ca(F, u, id, m, t); if (!jgfSkill(m) || m.ally) return v;
  if (u.ltN && modsOf(F, u).longThrow) v += u.ltN * fightDamage(u, t, { str: LT_LOOSE * modsOf(F, u).longThrow }, null, 1, F.K);
  if (F.mods.keepUp && F.kuIds && F.kuIds.length) v += autoDamage(F, u, m, t).dmg * (F.kuIds.includes(id) ? -0.5 : 1) * Math.min(KU_TOP, F.kuIds.length * F.mods.keepUp); return v;
}; }

// ---------------------------------------------------------------- THE LONG THROW: a bow made to be thrown, a ball on each end of it
if (typeof NEW_WEAPONS !== 'undefined') {
  GEAR.longThrow = NEW_WEAPONS.longThrow = { name: 'The Long Throw', slot: 'weapon', who: 'archer', rar: 4, relic: true, own: 'THE JUGGLER', stat: { str: 28, crit: 5 },
    fx: { longThrow: 0.4 }, text: "Time every press of an attack CLEAN (ultimates do not count) to leave 1 arrow in the air, up to 5. Each hits Tess's next skill target for 40% of Loose's damage.",
    fx5: { longThrow: 0.6 }, text5: "Time every press of an attack CLEAN (ultimates do not count) to leave 1 arrow in the air, up to 5. Each hits Tess's next skill target for 60% of Loose's damage.", embers: 200 };
  if (typeof IT_ART !== 'undefined') { IT_ART.longthrow = '.ccc......./cwcc.CC..../.cc.w..CC../....w...CC./....w....C./.llllllllww/....w....C./....w...CC./.oo.w..CC../oyoo.CC..../.ooo.......'; IT_SPECIAL.longThrow = 'longthrow'; }
  ITEMS.relic_longThrow = { name: 'Relic: The Long Throw', rar: 4, kind: 'relic', gear: 'longThrow' };
}
if (typeof WEAPON_LOOKS !== 'undefined') WEAPON_LOOKS.longThrow = { wood: ['#24123e', '#4c2a78', '#7c4cb4', '#b890e8'], tips: ['#6a4210', '#b8801e', '#ecb840', '#fff0a8'], grip: ['#4a0e1e', '#94203a', '#d84058', '#ff9a9c'], len: 14, bend: 3.8, flex: 2.6, jug: true, ribbon: ['#5a1020', '#a82440', '#e0485c', '#ffa0a0'] };
if (typeof lookBow === 'function') {
  const lb1 = lookBow;
  lookBow = function (G, B, R, p) {
    lb1(G, B, R, p); const L = Looks.of('archer'); if (!L || !L.jug) return;
    const T = Looks.ramp(L.tips), W = Looks.ramp(L.ribbon), C = Looks.ramp(['#8a7a78', '#c8b8ae', '#f2e6d4', '#ffffff']), n = B.n, u = B.u, g = G.handL, mid = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
    // bands round the limbs, cream and gold, as a juggling club is taped; a ball on each tip, one red and one gold
    for (const [m, tip] of [[B.midA, B.tipA], [B.midB, B.tipB]]) for (const [k, X] of [[0.2, C], [0.52, T], [0.8, C]]) { const c = mid(m, tip, k); prPart(); prEll(c, 1.3, 1.3, X); }
    prPart(); prEll(B.tipA, 2.4, 2.4, W); prDot({ x: B.tipA.x - 0.8, y: B.tipA.y - 0.9 }, W.h); prPart(); prEll(B.tipB, 2.4, 2.4, T); prDot({ x: B.tipB.x - 0.8, y: B.tipB.y - 0.9 }, T.h);
    // two ends of red ribbon off the grip, one longer
    for (const [l, d] of [[7, -1.6], [5, -3]]) { const k = { x: g.x - u.x * 1.2 + n.x * 3, y: g.y - u.y * 1.2 + n.y * 3 }; prPart(); prCap(k, { x: k.x + d, y: k.y + l }, 0.9, 0.5, W); }
  };
}

// ---------------------------------------------------------------- what is seen: her arrows, high up over the fight, each turning over slowly; and coming down
if (typeof View !== 'undefined' && typeof SigFx !== 'undefined') {
  const px = (q, x, y, c, a = 1) => { q.globalAlpha = a; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  // one arrow, its point the way ang says (degrees; 90 is straight down): a dark line round it, a white head, her red and gold feathers
  const arrow = (q, x, y, ang, a = 1, L = 15) => {
    const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), P = new Map(), put = (d, w, k) => P.set(Math.round(x + c * d - s * w) + ',' + Math.round(y + s * d + c * w), k);
    for (let i = -L; i <= -3; i += 0.7) put(i, 0, i < -L + 5 ? '#ffd45a' : '#d8a468'); for (const w of [-1, 1]) for (let i = 0; i < 6; i++) put(-L - 1 + i, w * (1 + (i < 4 ? 1 : 0)), i < 3 ? '#ff9a9c' : '#e0485c');
    for (let i = -5; i <= 1; i += 0.7) { const h = Math.max(0, Math.min(2, (1 - i) * 0.5)); for (let w = -h; w <= h; w += 0.7) put(i, w, w > 0.4 ? '#a8d878' : '#f8ffe8'); }
    q.globalAlpha = a; q.fillStyle = '#120c1a'; for (const k of P.keys()) { const [X, Y] = k.split(',').map(Number); q.fillRect(X - 1, Y, 3, 1); q.fillRect(X, Y - 1, 1, 3); } for (const [k, col] of P) { const [X, Y] = k.split(',').map(Number); q.fillStyle = col; q.fillRect(X, Y, 1, 1); } q.globalAlpha = 1;
  };
  const LT_AT = (v, i, t) => ({ x: v.u.x - 26 + i * 15 + 3 * Math.sin(t * 0.9 + i * 2.1), y: v.u.y - 92 - (i % 2) * 9 + 3 * Math.sin(t * 1.3 + i * 1.7), ang: -90 + 26 * Math.sin(t * 0.8 + i * 2.4) });
  FX_KINDS.ltSky = function (q, e, u, dt) { const v = e.v, n = v.u.down ? 0 : e.n, t = e.t0 + dt; for (let i = 0; i < n; i++) { const P = LT_AT(v, i, t), k = i === n - 1 ? smooth(clamp((t - e.up) / 0.5, 0, 1)) : 1; arrow(q, lerp(v.u.x + 17, P.x, k), lerp(v.u.y - 30, P.y, k), P.ang, 0.9); } };
  // one of them coming down: over, and then straight at them, with its streak behind it
  FX_KINDS.ltFall = function (q, e, u, dt) {
    const k = clamp(dt / e.fly, 0, 1), over = 0.34, A = { x: e.x0, y: e.y0 }; if (dt > e.fly + 0.16) return;
    if (k < over) { const z = k / over; arrow(q, A.x + (e.x1 - A.x) * 0.12 * z, A.y - 12 * Math.sin(Math.PI * z * 0.5), lerp(-90, e.ang + (e.ang < -90 ? 360 : 0), smooth(z))); return; }
    const z = Math.pow((k - over) / (1 - over), 1.7), sx = A.x + (e.x1 - A.x) * 0.12, sy = A.y - 12, x = lerp(sx, e.x1, z), y = lerp(sy, e.y1, z), L = Math.hypot(e.x1 - sx, e.y1 - sy), c = Math.cos(e.ang * D2R), s = Math.sin(e.ang * D2R), fade = 1 - clamp((dt - e.fly) / 0.16, 0, 1);
    for (let i = 14; i < Math.min(L * z, 84); i++) { const u = (i - 14) / 70, w = 2.6 * (1 - u) * fade; for (let j = -3; j <= 3; j++) { const d = Math.abs(j) / (w + 0.3); if (d > 1 || (u > 0.45 && hash2(i, j + e.seed * 9, 5) < (u - 0.45) * 1.7)) continue; px(q, x - c * i - s * j, y - s * i + c * j, d < 0.35 && u < 0.6 ? '#f8ffe0' : d < 0.7 ? '#b8e86a' : '#4c9a2e', 1 - 0.5 * u); } }
    arrow(q, x, y, e.ang, fade);
  };
  const vo0 = View.on; View.on = function (e) {
    if (e.type === 'ltUp') { const v = this.vis.find(q => q.u === e.unit); if (v) { let S = v.ltSky; if (!S || !Fx.list.includes(S)) S = v.ltSky = Fx.kind('ltSky', { v, n: 0, t0: e.t - 0.01, life: 1e7 }); S.n = e.n; S.up = e.t; Sfx.play('whoosh', 0.05); } return; }
    return vo0.apply(this, arguments);
  };
  const on0 = SigFx.on; SigFx.on = function (V, e) {
    if (e.id !== 'longThrow') return on0.apply(this, arguments);
    const v = V.vis.find(q => q.u === e.from), H = e.hits, t = e.t; if (v && v.ltSky) v.ltSky.n = Math.max(0, v.ltSky.n - H.length);
    H.forEach((h, i) => {
      const P = v ? LT_AT(v, i, t) : { x: e.from.x, y: e.from.y - 90 }, c = this.body(V, h.unit), x1 = c.x - 6 + ((i * 7) % 13), y1 = c.y - 6 + ((i * 5) % 11), t0 = t + 0.02 + i * 0.11, fly = 0.42, T = t0 + fly;
      Fx.kind('ltFall', { x0: P.x, y0: P.y, x1, y1, seed: i, ang: Math.atan2(y1 - P.y + 12, x1 - P.x - (x1 - P.x) * 0.12) / D2R, fly, t0, life: fly + 0.18 }); Fx.kind('sgBloom', { x: x1, y: y1, r: i === H.length - 1 ? 20 : 12, n: i === H.length - 1 ? 14 : 8, core: 2, tones: ['#ffffff', '#d8f0b0', '#8ad04a', '#3a7a2a'], life: 0.24, t0: T, seed: i + 3 });
      Sfx.play('twang', Math.max(0, t0 + 0.12 - V.F.t)); Sfx.play('hitGood', Math.max(0, T - V.F.t)); this.struck(V, h, T, e.from, 'good', 1);
    });
  };
}
// the menus (js/main.js, loaded after this): with Hands Full, the row of who goes next shows them still first, and the items say so
function jgfMenu() {
  if (typeof Menu === 'undefined' || Menu.jgf) return; Menu.jgf = true;
  const free = () => { const F = App.F, u = F && F.turn; return !!(u && (typeof itemFreeBy === 'function' ? itemFreeBy(F, u) : F.mods.handsFull && !u.hfUsed)); };
  const pd = Menu.previewDelay; Menu.previewDelay = function () { return this.mode === 'target' && this.pick && this.pick.choice && this.pick.choice.cmd === 'item' && free() ? 0.001 : pd.apply(this, arguments); };
  const ht = Menu.prompt; if (typeof ht === 'function') Menu.prompt = function () { const s = ht.apply(this, arguments), c = this.mode === 'items' && this.cur(); return c && c.item && typeof s === 'string' && free() ? s.replace(' No press needed. A quick move.', ' No press needed. Costs no turn.') : s; };
}
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', jgfMenu);
