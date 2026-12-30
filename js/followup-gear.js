// Equipment for follow-ups (docs/plan/73-follow-ups.md): seven pieces. js/engine.js calls fuGuarded, fuGearRow, fuGearChain,
// fuGearCount and fuGearCall; the rest wraps the engine as the other equipment files do. A piece's own follow-up plays that
// fighter's usual one (FU_OWN), so js/followfx.js needs nothing new for whoever is on the field.
Object.assign(MOD_KIND, { fuTopple: 'max', fuCopy: 'max', fuCopyKeep: 'max', fuCall: 'max', fuCallCrit: 'max', fuGuard: 'max', fuGuardWeak: 'max', fuWatchMax: 'max', fuRow: 'max', fuRowTwice: 'max' });
MOD_COUNTS.add('fuNth'); MOD_COUNTS.add('fuWatch');
// How hard: a share of that fighter's own follow-up (FU_OWN), or for copy and row, of MAG and STR. hold: copies the book has room for
const FU_GEAR = { topple: 1.5, copy: 1.2, hold: 4, guard: 1.5, call: 1.2, row: 2, nth: 0.8, watch: 1, both: 0.5, link: 0.34 };
const fuUp = o => !!o && !o.down && !o.off;
const fuAllClean = a => finClean(a);          // (js/engine.js: a move whose keys all come first counts too)
function fuOwn(F, q, t, k) { const O = FU_OWN[q.kind], v = O[2] * k; return q.kind === 'mage' ? { mag: v, el: fuDef(F, q, t, 'fuEcho', 1).el } : q.kind === 'healer' ? { mag: v } : q.kind === 'hero' ? { str: v, el: 'fire' } : { str: v }; }
// (Signal Lamp) who answers the call first (js/plus/followup-gear-fx.js hangs the lamp over them)
const fuCallNext = (x, y) => fuWaited(x, y) || y.next - x.next || x.id - y.id;
// Whose follow-up goes to another enemy that the attack hit, when its own is down; the others stay with the one that called them
const FU_ANY = ['fuAll', 'fuEcho', 'fuLight', 'fuCopy', 'fuCall', 'fuNth', 'fuGuard', 'fuWatch'];
{
  const J0 = fuJobs;
  fuJobs = function (F, a, broke) {
    const J = J0.apply(this, arguments); if (!a || a.comeIn || a.counter || a.move.team) return J;
    const field = F.living('hero'), can = q => fuAble(q) && q !== a.actor && q !== a.partner, of = q => J.find(j => j.u === q), wears = (h, k) => h.mods && h.mods[k];
    // Why this fighter follows this attack. The first reason decides the hit, and each other one adds half of its damage. What
    // comes of it is worked out as the hit lands (fuGearAim, fuGearSet), because its target can be down by then.
    // why: { key, d: what it hits with on that enemy, ok: whether it goes for that enemy, sure, party, done }
    const say = (h, w, o = {}) => {
      let j = of(h); if (!j) { J.push(j = Object.assign({ id: FU_OWN[h.kind][0], u: h, t: any, d: null, key: w.key, party: w.party, why: [] }, o)); }
      if (!j.why) { const d = j.d; j.why = [{ key: j.key, party: j.party, d: () => d }]; }
      j.why.push(w); return j;
    };
    const own = (h, k) => o => fuOwn(F, h, o, k);
    // (Sentry's Coat) the attacker broke in its own attack, and Everyone In sends the wearer: that hit counts for the coat too
    if (a.actor.side !== 'hero') { for (const h of field) if (wears(h, 'fuGuard') && h.brace && !h.braceFell && of(h)) say(h, { key: 'fuGuard', d: own(h, FU_GEAR.guard), ok: o => o === a.actor, done: o => fuGuardWeak(F, h, o) }); return J; }
    if (!a.upHit) return J;
    const hit = f => (a.upHit.has(a.target) && fuUp(a.target) && f(a.target) ? a.target : [...a.upHit].find(o => fuUp(o) && f(o)) || null), any = hit(() => true); if (!any) return J;
    let q;
    // (Skewer) every marked enemy the skill hit, in one dash. Second Blade and Everyone In are the same follow-up
    if (a.move.cost > 0 && !a.move.ult && (q = field.find(h => wears(h, 'fuRow') && can(h)))) {
      const had = of(q), first = had && had.key === 'fuAll' ? had.t : a.target, L = [...a.upHit].filter(o => fuUp(o) && o.marks > 0).sort((x, y) => (y === first) - (x === first));
      if (L.length) { if (had && had.key === 'fuAll' && L[0] !== first) L.unshift(first); const j = say(q, { key: 'fuRow', d: () => ({ str: FU_GEAR.row }) }); j.why.unshift(j.why.pop()); Object.assign(j, { id: 'secondBlade', key: 'fuRow', party: false, t: L[0], row: L.slice(1), again: L.length === 1 && q.mods.fuRowTwice }); }
    }
    // (Copybook) a copy: of an element this enemy is weak to if she has one. Loose Magic goes first, and the copy keeps
    if ((q = field.find(h => wears(h, 'fuCopy') && can(h) && !of(h))) && q.fuCopies && q.fuCopies.length) {
      const E = q.fuCopies, x = (o, el) => fightElement(o, { el }, null), pick = o => E.find(el => x(o, el) > 1) || E.find(el => x(o, el) >= 1) || E[0]; let el;
      say(q, { key: 'fuCopy', d: o => ({ mag: FU_GEAR.copy, el: el = pick(o) }), done: o => { if (!q.mods.fuCopyKeep || !(x(o, el) > 1)) E.splice(E.indexOf(el), 1); } }, { id: 'looseMagic' });
    }
    // (Stopwatch) the attack that didn't end the turn: everyone else
    if (a.upFree === 'fuWatch') for (const h of field) if (can(h)) say(h, { key: 'fuWatch', d: own(h, FU_GEAR.watch), party: true });
    // (Sentry's Coat) they are bracing: every ally attack
    for (const h of field) if (wears(h, 'fuGuard') && h.brace && !h.braceFell && can(h)) say(h, { key: 'fuGuard', d: own(h, FU_GEAR.guard) });
    // (Warm-Up Jacket) every so many ally attacks, from the bench too
    for (const h of field.concat(F.bench || [])) if (wears(h, 'fuNth') && can(h) && (h.fuCount || 0) + (fuAllClean(a) ? 2 : 1) >= h.mods.fuNth) say(h, { key: 'fuNth', d: own(h, FU_GEAR.nth), done() { h.fuPaid = true; } });
    // (Signal Lamp) she has sung: whoever isn't attacking and isn't her, the one who has waited longest. With room for one more, one with nothing to do yet
    const S = F.fuCalling; if (S && a.actor !== S.by) { const all = fuRoom(F, a, broke) > J.length, h = field.filter(o => o !== S.by && can(o)).sort((x, y) => (all ? !!of(x) - !!of(y) : 0) || fuCallNext(x, y))[0]; if (h) say(h, { key: 'fuCall', d: own(h, FU_GEAR.call), sure: S.sure, done() { F.fuCalling = null; } }); }
    // (Dominoes) one the attack left nearly down. Whoever is on their way for a reason that any enemy will do for goes to that one;
    // what a boon calls them to (Burn, Marks, a crit, a break) comes first
    for (const h of field) if (wears(h, 'fuTopple') && can(h)) {
      const low = o => o.hp < o.hpMax * h.mods.fuTopple, t = hit(low); if (!t) continue;
      const j = say(h, { key: 'fuTopple', d: own(h, FU_GEAR.topple), ok: low }, { t }); if (low(j.t)) continue;
      if (j.key === 'fuRow') { const o = j.row.find(low); if (o) { j.row[j.row.indexOf(o)] = j.t; j.t = o; } } else if (FU_ANY.includes(j.key) && j.key !== 'fuAll') j.t = t;
    }
    return J;
  };
}
// The target of this one is down already: who else the attack hit that it goes to, or null. When its first reason has nobody
// left, the next one takes over
function fuGearAim(F, a, j) {
  const L = a && a.upHit ? [...a.upHit].filter(fuUp) : [], W = j.why || [j]; if (!L.length) return null;
  const low = W.find(w => w.key === 'fuTopple');
  for (;;) {
    let t = null; if (j.key === 'fuRow') { t = j.row.find(fuUp) || null; if (t) j.row = j.row.filter(q => q !== t); }
    else if (j.key === 'fuTopple') t = L.find(low.ok) || null; else if (FU_ANY.includes(j.key)) t = low && L.find(low.ok) || L[0];
    if (t || W.length < 2) return t;
    W.shift(); j.key = W[0].key; j.party = W[0].party; j.fan = false; j.lit = null;
  }
}
// It lands on this one: what it hits with, from every reason that holds for this enemy
function fuGearSet(j, t) {
  if (!j.why) return;
  const W = j.now = j.why.filter((w, i) => !i || !w.ok || w.ok(t)), d = Object.assign({}, W[0].d(t));
  for (const w of W.slice(1)) { const m = w.d(t); for (const k of ['str', 'mag']) if (m[k]) d[k] = (d[k] || 0) + m[k] * FU_GEAR.both; }
  j.d = d; j.sure = W.some(w => w.sure);
}
function fuGearDone(j, t) { if (j.now) for (const w of j.now) if (w.done) w.done(t); }
// (js/engine.js, fuShotAt) this one can take longer than usual, so when Tess's shot after it goes is not known yet: she draws for it then
function fuGearLate(j, twice) { return !!(j.u.mods && j.u.mods.fuTopple || twice && j.again); }
const fuGuardWeak = (F, h, o) => { if (h.mods.fuGuardWeak && fuUp(o)) fightAfflict(F, o, 'weak', { n: 1, by: h }); };
// (Sentry's Coat) an enemy has attacked while they Brace. One of them, as after any move. Before Double Up is ready, and never doubled. Returns how long it takes
function fuGuarded(F, a, broke) {
  let at = 0; if (!a || a.actor.side !== 'enemy' || !(a.blows || []).some(b => b.def && (b.def.str || b.def.mag))) return 0;
  // (it broke in its own attack: whoever Cut In or Everyone In sends goes once, for that)
  const cut = broke && F.living('hero').find(q => q.mods && q.mods.upCut), busy = broke && broke.length ? fuJobs(F, a, broke).map(j => j.u).concat(cut && fuAble(cut) && broke.some(q => q.by !== cut && !q.u.down) ? [cut] : []) : [];
  let room = fuRoom(F, a, broke);
  for (const h of F.living('hero').sort((x, y) => (x.backAt || 0) - (y.backAt || 0))) if (room > 0 && fuUp(a.actor) && h.brace && !h.braceFell && h.mods && h.mods.fuGuard && fuAble(h)) {
    if (busy.includes(h)) { if (h === cut && broke.some(q => q.u === a.actor)) fuGuardWeak(F, h, a.actor); continue; }
    room--; followHit(F, FU_OWN[h.kind][0], h, a.actor, fuOwn(F, h, a.actor, FU_GEAR.guard), at, { back: true }); h.backAt = F.fuBacks = (F.fuBacks || 0) + 1; fightBoon(F, h, 'fuGuard');
    fuGuardWeak(F, h, a.actor);
    at += FOLLOW[FU_OWN[h.kind][0]].len;
  }
  return at;
}
// (Skewer) the others in the row, at the same moment; at its best, a lone enemy twice. One follow-up, however many it hits
function fuGearRow(F, j, t, at) {
  if (j.key !== 'fuRow') return false;
  const d = { str: j.d.str / 2 }, o2 = k => ({ quiet: true, sure: j.sure, more: () => ({ [k]: true }) }); let killed = false;
  for (const o of j.row) if (fuUp(o)) killed = followHit(F, j.id, j.u, o, d, at, o2('row')).killed || killed;
  if (j.again && fuUp(t)) killed = followHit(F, j.id, j.u, t, d, at + FU_TWICE_GAP, o2('again')).killed || killed;
  return killed;
}
// (Dominoes) each knockout by a follow-up of theirs, whatever called it, sends them on to the next one that is nearly down.
// Returns how long that takes
function fuGearChain(F, j, killed, at) {
  const T = j.u.mods && j.u.mods.fuTopple; let more = 0;
  while (T && killed && more < 6 * FU_GEAR.link) {
    const o = F.living('enemy').filter(e => fuUp(e) && e.hp < e.hpMax * T).sort((x, y) => x.hp - y.hp)[0]; if (!o) break;
    more += FU_GEAR.link; killed = followHit(F, FU_OWN[j.u.kind][0], j.u, o, fuOwn(F, j.u, o, FU_GEAR.topple), at + more, { sure: j.sure }).killed;
  }
  return more;
}
// (Warm-Up Jacket) an ally attack more; what is left over when it has gone counts toward the next
function fuGearCount(F, a) {
  if (!a || a.comeIn || a.counter || a.move.team || a.actor.side !== 'hero' || !a.upHit || !a.upHit.size) return;
  for (const h of F.units.concat(F.bench || [])) if (h.side === 'hero' && h.mods && h.mods.fuNth && !h.down && h !== a.actor && h !== a.partner) {
    h.fuCount = (h.fuCount || 0) + (fuAllClean(a) ? 2 : 1) - (h.fuPaid ? h.mods.fuNth : 0); h.fuPaid = false; h.fuCount = clamp(h.fuCount, 0, h.mods.fuNth);
  }
}
// (Signal Lamp) she has sung. It waits for the next ally attack, whether she stays on the field or not
const FU_WORN = ['fuTopple', 'fuCopy', 'fuGuard', 'fuCall', 'fuRow', 'fuNth', 'fuWatch'];          // (the pieces that give a follow-up)
function fuGearCall(F, a, b, c, u, m) { if (m.song && b.i === a.blows.length - 1) F.fuCalling = { by: u, sure: !!modsOf(F, u).fuCallCrit }; }
{
  // (Copybook) a skill she casts leaves copies of its element
  const B0 = upBegin; upBegin = function (F, a, u, m) {
    const n = modsOf(F, u).fuCopy, el = m.kind === 'cast' && m.cost > 0 && !m.ult && !m.pair && (m.echo || m.el);
    if (n && el) { const E = u.fuCopies = u.fuCopies || []; for (let i = 0; i < n; i++) E.push(el); while (E.length > FU_GEAR.hold) E.shift(); }
    return B0.apply(this, arguments);
  };
  // (Stopwatch) ready as the fight starts; then any of the party's follow-ups winds it up again
  const A0 = fuAfter; fuAfter = function (F) {
    const r = A0.apply(this, arguments);
    for (const h of F.units.concat(F.bench || [])) if (h.side === 'hero' && !h.down && h.mods && h.mods.fuWatch && h.watchUsed && !h.watchReady && h.watchUsed <= h.mods.fuWatchMax && (h.watchN = (h.watchN || 0) + 1) >= h.mods.fuWatch) { h.watchN = 0; h.watchReady = true; fightBoon(F, h, 'fuWatch'); }
    return r;
  };
  const G0 = upGoesOn; upGoesOn = function (F, u, m) { const g = G0.apply(this, arguments); return g || !u || u.side !== 'hero' || !m || m.ult || m.pair || !(u.mods && u.mods.fuWatch) || !(u.watchReady || !u.watchUsed) || m !== MOVES[kitBasic(u)] ? g : 'fuWatch'; };
  // the auto fighter: what the coat adds to Brace
  if (typeof autoOptions === 'function') { const O0 = autoOptions; autoOptions = function (F) {
    const L = O0.apply(this, arguments), u = F.turn, b = u && u.side === 'hero' && u.mods && u.mods.fuGuard && L.find(o => o.cmd === 'brace');
    if (b) { const L2 = F.forecast(12, MOVES.brace ? F.delayOf(MOVES.brace, u) : 1), foe = F.living('enemy')[0]; let n = 0;
      // (they take turns: the more of the others can follow up, or hit back, the less often it is this one)
      const o2 = F.units.concat(F.bench || []).filter(h => h !== u && fuAble(h) && h.mods && (fuBenched(F, h) ? h.mods.fuNth || h === fuTess(F) : FU_KEYS.concat(FU_WORN).some(k => h.mods[k]))).length, ally = Math.min(1, (F.mods.fuPile || 1) / (1 + o2 / 2)), back = 1 / (1 + F.living('hero').filter(h => h !== u && h.brace && !h.braceFell && h.mods && h.mods.fuGuard).length);
      for (let i = 1; i < L2.length && L2[i] !== u; i++) n += (L2[i].side === 'enemy' ? back : ally) * fightDamage(u, L2[i].side === 'enemy' ? L2[i] : foe, fuOwn(F, u, foe, FU_GEAR.guard), null, (F.mods.fuMore || 0) + (F.mods.fuMul || 1), F.K); b.v = Math.max(0, b.v) + n; const basic = L.filter(o => o.cmd === 'attack').sort((x, y) => y.v - x.v)[0]; if (basic && u.focus < 2 && n > basic.v * 0.5) b.v = Math.max(b.v, basic.v + 1); L.sort((x, y) => y.v - x.v); }
    return L;
  }; }
  // a piece that follows up opens the boosting boons, as a boon does
  if (typeof fuOpenIn === 'function') { const S = FU_WORN, F0 = fuOpenIn; fuOpenIn = function (s) {
    if (F0.apply(this, arguments)) return true; if (!s || !(s.party || []).length) return false;
    return [s.gear].concat(s.party.map(p => p.gear)).some(L => (L || []).some(p => { const fx = p && GEAR[p.id] && gearFx(GEAR[p.id], p.lv) || {}; return S.some(k => fx[k]); }));
  }; }
}
Object.assign(GEAR, {
  warmupJacket: { name: 'Warm-Up Jacket', slot: 'armor', rar: 3, stat: { hp: 140, def: 11, res: 12, spd: 2 }, fx: { fuNth: 4 }, fx5: { fuNth: 3 }, text: 'After every 4 attacks by allies, the wearer follows up, even from the bench. An attack with every press CLEAN counts as 2.', text5: 'After every 3 attacks by allies, the wearer follows up, even from the bench. An attack with every press CLEAN counts as 2.', needs: [['chargedWool', 5], ['kiteSkin', 2]], embers: 200 },
  dominoes: { name: 'Dominoes', slot: 'charm', rar: 3, stat: { str: 7, mag: 7, crit: 3 }, fx: { fuTopple: 0.3 }, fx5: { fuTopple: 0.45 }, text: "When an ally's attack leaves an enemy below 30% HP, the wearer follows up on it. Each knockout sends them on to the next enemy below 30% HP.", text5: "When an ally's attack leaves an enemy below 45% HP, the wearer follows up on it. Each knockout sends them on to the next enemy below 45% HP.", needs: [['milkFang', 3], ['coalTooth', 2]], embers: 180 },
  copybook: { name: 'Copybook', slot: 'weapon', who: 'mage', rar: 4, stat: { mag: 33, res: 6 }, fx: { fuCopy: 2 }, fx5: { fuCopy: 2, fuCopyKeep: 1 }, text: 'Each skill Sophie casts puts 2 copies of its element in the book, up to 4. After an ally attacks, she can use 1 to follow up.', text5: "Each skill Sophie casts puts 2 copies of its element in the book, up to 4. After an ally attacks, she can use 1 to follow up. A copy that hits a weakness is not used up.", needs: [['floatStone', 5], ['coldEmber', 4], ['skyPiece', 1]], embers: 320 },
  signalLamp: { name: 'Signal Lamp', slot: 'weapon', who: 'healer', rar: 4, stat: { mag: 36, hp: 70, spd: 2 }, fx: { fuCall: 1 }, fx5: { fuCall: 1, fuCallCrit: 1 }, text: 'After Celestia sings, another ally can follow up on one ally attack.', text5: 'After Celestia sings, another ally can follow up on one ally attack. That follow-up is always a critical hit.', needs: [['lampOil', 5], ['brassButton', 4], ['fogGlass', 3]], embers: 420 },
  sentryCoat: { name: "Sentry's Coat", slot: 'armor', rar: 4, stat: { hp: 240, def: 24, res: 18 }, fx: { fuGuard: 1 }, fx5: { fuGuard: 1, fuGuardWeak: 1 }, text: 'After the wearer uses Brace, they can follow up on any ally attack and hit back after enemy attacks until their next turn.', text5: 'After the wearer uses Brace, they can follow up on any ally attack and hit back after enemy attacks until their next turn. Each enemy they hit back gets Weak for 1 turn.', needs: [['brassButton', 5], ['lampOil', 4], ['saltIron', 3]], embers: 400 },
  stopwatch: { name: 'Stopwatch', slot: 'charm', rar: 5, stat: { str: 20, mag: 20, spd: 6 }, fx: { fuWatch: 4, fuWatchMax: 2 }, fx5: { fuWatch: 3, fuWatchMax: 3 }, text: "The wearer's first basic attack each fight does not end their turn, and all other active allies follow up on it. It recharges after 4 follow-ups by the party, up to 2 times.", text5: "The wearer's first basic attack each fight does not end their turn, and all other active allies follow up on it. It recharges after 3 follow-ups by the party, up to 3 times.", needs: [['clockSpring', 5], ['lampBrass', 2], ['lensChip', 4], ['heartstone', 1]], embers: 1150 },
  skewer: { name: 'Skewer', slot: 'weapon', who: 'duelist', rar: 4, stat: { str: 48, crit: 6, spd: 2 }, fx: { fuRow: 1 }, fx5: { fuRow: 1, fuRowTwice: 1 }, text: "After an ally's skill, Simon follows up on every marked enemy it hit. The first takes full damage, the others half.", text5: "After an ally's skill, Simon follows up on every marked enemy it hit. The first takes full damage, the others half. If only one was marked, he hits it again for half.", needs: [['netCork', 5], ['lightningGlass', 3], ['beachAmber', 1]], embers: 560 },
});
// ---------------------------------------------------------------- where their blueprints drop: each in its own area
if (typeof ITEMS !== 'undefined') {
  for (const id of ['warmupJacket', 'dominoes', 'copybook', 'signalLamp', 'sentryCoat', 'stopwatch', 'skewer']) ITEMS['bp_' + id] = { name: 'Blueprint: ' + GEAR[id].name, rar: GEAR[id].rar, kind: 'print', gear: id };
  if (typeof ASH_PRINTS !== 'undefined') ASH_PRINTS.push('warmupJacket', 'dominoes');
  if (typeof FAR_PRINTS !== 'undefined') FAR_PRINTS.push('copybook');
  if (typeof A4_PRINTS !== 'undefined') A4_PRINTS.push('signalLamp', 'sentryCoat');
  if (typeof A5_PRINTS !== 'undefined') A5_PRINTS.push('stopwatch');
  if (typeof A6_PRINTS !== 'undefined') A6_PRINTS.push('skewer');
}
// ---------------------------------------------------------------- how they look
if (typeof IT_ART !== 'undefined') {
  Object.assign(IT_ART, {
    fgJacket: '...CCUCC.../..CUwUcUC../.CwcUcUccC./CwUcccccUcC/CcUCwycCUcC/CcUCwccCUcC/CcUCwycCUcC/CcUCwccCUDC/CUUCcycCUUC/.CCCcccCCC./...CUUUC...',
    fgDomino: 'CCCCC....../CwwwC....../CwDwC.CCCCC/CwwwC.CDwwC/CCCCC.CwwwC/CDwwC.CwwDC/CwwwC.CCCCC/CwwDC.CwwwC/CCCCC.CwDwC/......CwwwC/......CCCCC',
    fgCopy: '.wwww.wwww./cwwwwDwwwwc/cwUUwDwUUwc/cwwwwDwwwwc/cwUUwDwUUwc/cwwwwDwwwwc/cwUwwDwUwwc/clwwwDwwwlc/ccllwDwllcc/..cccDccc../....ccc....',
    fgSignal: '.....o...../....o.o..../...ccccc.../..CCCCCCC../...oyyyo.../...yDDDy.../...ywwwy.../...yDDDy.../...oyyyo.../..CCCCCCC../..ccccccc..',
    fgCoat: '...CuCcC.../..CuCCCcC../.CuccCcccC./CucDccDccDC/CccDccyDcDC/CcCDcccDCDC/CcCDccyD.o./CDCbbbb.ooo/.CCccDc.ywy/..CccDc.ywy/..CDDCC.ooo',
    fgStop: '....ooo..../.....o...o./...CCCCCo../..CwwdwwC../.CwwwrwwlC./CwwwwrwwwlC/CdwwwrwwldC/CwwwwwrwllC/.CwwwwwrlC./..CwldllC../...CCCCC...',
    fgSkewer: '..........w/.........wc/........wc./.......wcC./......ww.../.....wwc.../....wcC..../...wc....../..boC....../.bbo......./bb.........',
  });
  Object.assign(IT_SPECIAL, { warmupJacket: 'fgJacket', dominoes: 'fgDomino', copybook: 'fgCopy', signalLamp: 'fgSignal', sentryCoat: 'fgCoat', stopwatch: 'fgStop', skewer: 'fgSkewer' });
  Object.assign(IT_PAL, { warmupJacket: ['#7a5444', '#f0dcb4', '#c49a74'], dominoes: ['#565272', '#ece4d8', '#1e1a30'], copybook: ['#141828', '#3a4670', '#7c8cc4'], signalLamp: ['#5e3a10', '#c08a2c', '#8a5418'], sentryCoat: ['#141a36', '#3a5698', '#25386a'], stopwatch: ['#b07c24', '#ffffff', '#8a5c18'], skewer: ['#3c94a0', '#aef4e6', '#2a6a78'] });
}
if (typeof WEAPON_LOOKS !== 'undefined') {
  const BR = ['#4a2e0c', '#9a6a20', '#dca844', '#ffeaa8'];
  Object.assign(WEAPON_LOOKS, {
    // the Copybook: a school exercise book, black cover flecked with white, a red cloth back, a paper label, a blue carbon sheet sticking out
    copybook: { cover: ['#0e1220', '#28324e', '#4a5a88', '#a4b4e4'], trim: ['#5a0e1a', '#b42c3a', '#ec6e5c', '#ffd0b4'], corners: 'none', emblem: 'none', crystal: ['#1c3ca0', '#4c80f4', '#acd0ff', '#ffffff'], page: ['#8c90a8', '#d4d8e6', '#fdf8e8', '#ffffff'], shape: 'rect', x: ['fgLabel', 'fgCarbon'], glow: '#7aa8ff' },
    // the Signal Lamp: a ship's lamp, a brass drum with slats across the light that snap open when she sings
    signalLamp: { wood: ['#1c1210', '#4a3024', '#7a5238', '#b88a5c'], brass: BR, lamp: ['#b86a08', '#ffc030', '#fff0a0', '#ffffff'], cage: 'fgShutter', crook: 'hook', bells: 0, glow: '#ffe07a' },
    // the Skewer: one long spike of glass that lightning made in the sand, a cork to hold it by, a bead of amber
    skewer: { len: 33, w: 0.8, blade: 'needle', guard: 'none', steel: ['#1c5a64', '#5cbcc0', '#c0fcf0', '#ffffff'], guardC: ['#5a3818', '#a8743c', '#e0ac68', '#ffe4b0'], core: ['#8a4408', '#f09018', '#ffd460', '#fff8d0'], x: ['fgSpike'], glow: '#a8fff0' },
  });
  if (typeof lookBookX === 'function') { const bx = lookBookX; lookBookX = function (at, R, L, w, h, lit, open) {
    bx(at, R, L, w, h, lit, open); const X = L.x || []; if (!X.includes('fgLabel')) return; const C = R.crystal, Cv = R.cover, P = R.page, T = R.gold;
    if (!open) {
      for (const [a, b] of [[-1.4, 2.4], [0.4, 1.6], [2.0, 2.6], [1.0, -3.0], [-1.0, -2.8]]) prDot(at(a, b), Cv.l);
      prPart(); prPoly([at(-1.4, -2.0), at(2.0, -2.0), at(2.0, 0.6), at(-1.4, 0.6)], P, 0.2); prLine(at(-0.8, -1.0), at(1.4, -1.0), C.m, true); prLine(at(-0.8, 0), at(0.8, 0), C.m, true);
      prLine(at(-w + 0.2, -h + 0.2), at(-w + 0.2, h - 0.2), T.m, true); prDot(at(-w + 0.2, -h + 0.6), T.l);
    }
    const e = w - 0.4; prPart(); prPoly([at(e - 2.2, h - 0.6), at(e + 1.2, h - 1.4), at(e + 1.8, h + 2.2), at(e - 1.4, h + 2.6)], C, 0.4); prDot(at(e + 1.2, h + 1.6), C.h); prDot(at(e - 0.4, h + 1.8), C.l);          // the carbon sheet
  }; }
  if (typeof lookLantern === 'function') { const ll = lookLantern; lookLantern = function (G, R, p) {
    ll(G, R, p); const L = Looks.of('healer'); if (!L || L.cage !== 'fgShutter') return;
    const B = Looks.ramp(L.brass), lit = Looks.ramp(L.lamp), g = clamp(p.glow, 0, 1), LR = g > 0.25 ? lit : R.dim, q = G.lamp, P = (x, y) => ({ x: q.x + x, y: q.y + y });
    prPart(); prCap(P(-1.2, -4.6), P(1.2, -4.6), 0.6, 0.6, B, 0.6);                                                       // the handle
    prPart(); prPoly([P(-3.2, -3.2), P(3.2, -3.2), P(3.8, -1.6), P(3.8, 2.2), P(3.2, 3.6), P(-3.2, 3.6), P(-3.8, 2.2), P(-3.8, -1.6)], B, 0.6);          // the drum
    prPart(); prPoly([P(-2.6, -2.2), P(2.6, -2.2), P(2.6, 2.6), P(-2.6, 2.6)], LR, 0.2);
    for (const y of g > 0.6 ? [0.2] : [-1.4, 0.2, 1.8]) { prLine(P(-2.4, y), P(2.4, y), g > 0.6 ? B.l : B.m, true); }       // the slats: shut, or thrown open
    if (g > 0.6) { prDot(P(-1, -1.2), lit.h); prDot(P(0, -1.2), lit.h); prDot(P(1, 1.4), lit.h); }
    prDot(P(-3, -2.6), B.h); prDot(P(-3.4, -1.2), B.h);
    prPart(); prCap(P(-2.4, 4.2), P(2.4, 4.2), 0.6, 0.6, B, 0.6);
  }; }
  if (typeof lookRapier === 'function') { const lr = lookRapier; lookRapier = function (at, L) {
    if (!(L.x || []).includes('fgSpike')) return lr(at, L);
    const S = Looks.ramp(L.steel), K = Looks.ramp(L.guardC), A = Looks.ramp(L.core), n = L.len, off = k => (k % 6 < 3 ? 0.55 : -0.55) * (1 - k / n), P = []; for (let k = 2; k <= n; k += 3) P.push(at(k, off(k)));
    // little branches where the lightning split, then the spike itself
    for (const [k, s, r] of [[9, 1, 2.6], [15, -1, 2.2], [21, 1, 1.5]]) { prPart(); prCap(at(k, off(k)), at(k + 2.6, off(k) + s * r), 0.6, 0.2, S, 0.6); prDot(at(k + 2.2, off(k) + s * r * 0.8), S.h); }
    prPart(); prChain(P, P.map((_, i) => 1.35 - i * 0.1), S, 0.5); for (let k = 5; k < n - 2; k += 4) prDot(at(k, off(k) - 0.3), S.h); prDot(at(n, 0), S.h); prDot(at(n - 1, 0), S.h);
    prPart(); prCap(at(0.4), at(-4.4), 1.5, 1.2, K, 0.6); prDot(at(-1.2, 0.6), K.d); prDot(at(-3, -0.4), K.d); prDot(at(-2, -0.6), K.h);          // the cork
    prPart(); prEll(at(1.4), 1.5, 1.7, A, 0.5); prDot(at(1.7, -0.5), A.h);          // the amber
  }; }
}
