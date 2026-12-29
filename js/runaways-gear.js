'use strict';
// WHAT THE OTHER FIVE RUNAWAYS LEAVE (2026-12-29; docs/plan/103-runaways.md): one material each, every time one is caught, and the charm the smith can make out of it.
// The smith doesn't know any of the five until the first of its kind has been caught, and no enemy drops a blueprint for one. Like the Quickstep Boots, one catch is all it takes.
// Each charm does what its animal does:
//   Flint Anklet      Area 2, a jerboa that strikes sparks    attacks on every enemy leave Burn
//   Turncoat Collar   Area 3, a stoat, brown and then white   one turn they hit harder, the next they're harder to hurt
//   Cuttlebone Brooch Area 4, a cuttlefish, any color         a basic attack is whatever element the enemy is weak to
//   Storm Pin         Area 5, a petrel riding the wind        the first hit after each of their turns loses a third of its strength
//   Third Eye         Area 6, a crab that watches two         they always crit an enemy that two others have hit
// Loaded after js/area6-armsfx.js and js/foes/runaways-fx.js. The rules run in Node. Names of its own start with rw or RWG.

// ---------------------------------------------------------------- what they drop
{
  const P = (id, name, rar, from, art, col) => { ITEMS[id] = { name, rar, kind: 'part', from }; DROPS_OF[from] = [id]; if (typeof IT_OWN !== 'undefined') IT_OWN[id] = [art, ...col]; };
  P('flintClaw', 'Flint Claw', 3, 'flintfoot', 'tusk', ['#37313f', '#a69db2', '#5e5568']);
  P('winterPelt', 'Winter Pelt', 3, 'winterstoat', 'hide', ['#7e8fae', '#f2f6fd', '#b4c2da']);
  P('cuttlebone', 'Cuttlebone', 3, 'huefin', 'rwBone', ['#8a7c92', '#f8f2ea', '#cfc0cc']);
  P('stormPlume', 'Storm Plume', 3, 'stormpatter', 'feather', ['#23283a', '#7886a6', '#3c4560']);
  P('clearShell', 'Clear Shell', 3, 'glasscrab', 'scale', ['#b46a28', '#ffe9bc', '#e0a45c']);
  const dc0 = dropChance; dropChance = function (kind, id) { return typeof RW_KINDS !== 'undefined' && RW_KINDS[kind] ? (RW_KINDS[kind].part === id ? 1 : 0) : dc0.apply(this, arguments); };
}

// ---------------------------------------------------------------- what the smith makes of it
Object.assign(FIGHT_MODS, {
  rwFlint: 0,         // Flint Anklet: an attack on every enemy leaves this much Burn on each one it hits
  rwCoat: 0,          // Turncoat Collar: this much more damage on a brown turn, this much less taken on a white one
  rwAnyHue: 0,        // Cuttlebone Brooch: a basic attack takes the element its target is weak to
  rwHueMore: 0,       // ...and deals this much more when it does
  rwLee: 0,           // Storm Pin: the first hit that hurts them after each of their turns does this much less
  rwThird: 0,         // Third Eye: their first hit on an enemy two others have hit since their last turn is a crit
  rwThirdMore: 0,     // ...and this much stronger
});
if (typeof MOD_KIND !== 'undefined') for (const k of ['rwFlint', 'rwAnyHue', 'rwThird']) MOD_KIND[k] = 'max';
const RWG_MADE = {
  flintAnklet: { of: 'flintfoot', name: 'Flint Anklet', slot: 'charm', rar: 3, stat: { spd: 4, crit: 4 },
    fx: { rwFlint: 1 }, text: "The wearer's attacks that hit every enemy also give each one 1 Burn.", fx5: { rwFlint: 2 }, text5: "The wearer's attacks that hit every enemy also give each one 2 Burn.",
    needs: [['flintClaw', 1], ['coalTooth', 2], ['singedPelt', 3]], embers: 180 },
  turncoat: { of: 'winterstoat', name: 'Turncoat Collar', slot: 'charm', rar: 4, stat: { str: 9, mag: 9, hp: 80 },
    fx: { rwCoat: 0.18 }, text: 'Changes color every turn. Brown: the wearer deals 18% more damage. White: they take 18% less.', fx5: { rwCoat: 0.26 }, text5: 'Changes color every turn. Brown: the wearer deals 26% more damage. White: they take 26% less.',
    needs: [['winterPelt', 1], ['coldEmber', 3], ['floatStone', 4]], embers: 300 },
  cuttleBrooch: { of: 'huefin', name: 'Cuttlebone Brooch', slot: 'charm', rar: 4, stat: { str: 13, mag: 13, crit: 3 },
    fx: { rwAnyHue: 1 }, text: "The wearer's basic attack changes to an element the enemy is weak to.", fx5: { rwAnyHue: 1, rwHueMore: 0.25 }, text5: "The wearer's basic attack changes to an element the enemy is weak to, and deals 25% more damage when it does.",
    needs: [['cuttlebone', 1], ['driftglass', 5], ['fogGlass', 3]], embers: 380 },
  stormPin: { of: 'stormpatter', name: 'Storm Pin', slot: 'charm', rar: 4, stat: { hp: 140, spd: 5 },
    fx: { rwLee: 0.35 }, text: 'The first hit the wearer takes after each of their turns deals 35% less damage.', fx5: { rwLee: 0.5 }, text5: 'The first hit the wearer takes after each of their turns deals 50% less damage.',
    needs: [['stormPlume', 1], ['starScale', 5], ['seaSilver', 2]], embers: 460 },
  thirdEye: { of: 'glasscrab', name: 'Third Eye', slot: 'charm', rar: 4, stat: { str: 16, mag: 16, cdmg: 12 },
    fx: { rwThird: 1 }, text: "If 2 allies have hit an enemy since the wearer's last turn, the wearer's first hit on it is always critical.", fx5: { rwThird: 1, rwThirdMore: 0.3 }, text5: "If 2 allies have hit an enemy since the wearer's last turn, the wearer's first hit on it is always critical and deals 30% more damage.",
    needs: [['clearShell', 1], ['greenGlass', 4], ['motherPearl', 2]], embers: 500 },
};
// has one of its kind been caught, on this run or any before it
const rwCaughtOne = kind => { const hit = S => !!(S && S[kind] && S[kind].felled); return (typeof Bank !== 'undefined' && hit(Bank.seen)) || (typeof Run !== 'undefined' && !!Run.s && hit(Run.s.seen)); };
for (const id in RWG_MADE) { Object.defineProperty(RWG_MADE[id], 'known', { enumerable: true, get() { return rwCaughtOne(this.of); } }); GEAR[id] = RWG_MADE[id]; }
{
  const pp0 = printPool; printPool = function () { return pp0.apply(this, arguments).filter(id => !RWG_MADE[id]); };
}

// ---------------------------------------------------------------- what they do
{
  const M = u => (u && u.mods) || {}, party = F => F.units.concat(F.bench || []).filter(u => u.side === 'hero'), hurts = d => !!d && !!(d.str || d.mag) && !d.beat;
  const basic = (u, id) => { const K = KITS[u.kind]; return !!K && (id === K.basic || id === K.bareBasic || (typeof kitBasic === 'function' && id === kitBasic(u))); };
  const weakTo = T => (KITS[T.kind] && KITS[T.kind].weak) || [], brown = u => !!M(u).rwCoat && u.rwCoat === 'brown';
  // the element a basic attack changes to: none if it's already one the enemy is weak to, or if there's nothing it's weak to
  const hueFor = (T, d, m) => { const W = weakTo(T), el = d.el || (m && m.el); return !W.length || W.includes(el) || fightElement(T, d, m) >= ELEMENT.weak ? null : W[0]; };
  // how many others have hit it since this one's last turn
  const others = (u, T) => { let n = 0; for (const k in T.rwBy || {}) if (+k !== u.id && T.rwBy[k] > (u.rwLast || 0)) n++; return n; };

  // ---- the coat turns as their turn starts: brown first
  const ft0 = fxTurnStart; fxTurnStart = function (F, u) {
    if (u.side === 'hero' && M(u).rwCoat && !u.down) { u.rwCoat = u.rwCoat === 'brown' ? 'white' : 'brown'; fightEmit(F, 'rwCoat', { unit: u, coat: u.rwCoat }); }
    return ft0.apply(this, arguments);
  };
  // ---- how hard they hit
  const tb0 = twBoost; twBoost = function (F, a, b, beat) {
    let k = tb0.apply(this, arguments); const u = a.actor, m = M(u); if (beat || !hurts(b.def) || u.side !== 'hero') return k;
    if (brown(u)) { k *= 1 + m.rwCoat; fightBoonOnce(F, a, u, 'rwCoat'); }
    if (b.rwHue) { k *= 1 + (m.rwHueMore || 0); fightBoonOnce(F, a, u, 'rwAnyHue'); }
    if (b.rwThird && m.rwThirdMore) k *= 1 + m.rwThirdMore;
    return k;
  };
  // ---- how hard they're hit
  const cg0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    const T = a.target, foe = dmg > 0 && a.actor.side === 'enemy' && T && T.side === 'hero', m = M(T); if (!foe) return cg0.apply(this, arguments);
    let k = 1; const lee = m.rwLee && T.rwLee; if (m.rwCoat && T.rwCoat === 'white') { k *= 1 - m.rwCoat; fightBoonOnce(F, a, T, 'rwCoat'); } if (lee) k *= 1 - m.rwLee;
    const r = cg0.call(this, F, a, b, k < 1 ? Math.max(1, Math.round(dmg * k)) : dmg, g);
    if (lee && r > 0) { T.rwLee = false; fightBoonOnce(F, a, T, 'rwLee'); fightEmit(F, 'rwLee', { unit: T, from: a.actor }); }
    return r;
  };
  const mf0 = makeFight; makeFight = function () {
    const F = mf0.apply(this, arguments), H = party(F); for (const u of H) if (M(u).rwLee) u.rwLee = true;
    F.rwEyed = H.some(u => M(u).rwThird); F.rwTick = 0; return F;
  };
  // ---- a hit lands
  const fr0 = fightResolve; fightResolve = function (F, a, b) {
    const u = a.actor, m = M(u), d = b.def, T = b.tgt || a.target; if (u.side !== 'hero' || !hurts(d) || a.counter && !F.rwEyed) return fr0.apply(this, arguments);
    const E = F.rwEyed || (m.rwFlint && a.move.all) ? F.units.filter(q => q.side === 'enemy') : null, h0 = E && E.map(q => q.hp), foe = T && T.side === 'enemy' && !T.down, veil = a.veilShot;
    const el = m.rwAnyHue && foe && !a.counter && basic(u, a.id) ? hueFor(T, d, a.move) : null; if (el) { b.def = Object.assign({}, d, { el }); b.rwHue = el; }
    const third = m.rwThird && foe && !a.counter && !(a.rwEyed || (a.rwEyed = new Set())).has(T) && others(u, T) >= 2; if (third) { b.rwThird = true; a.veilShot = true; }
    let r; try { r = fr0.apply(this, arguments); } finally { a.veilShot = veil; }          // (b.def keeps its element: the picture, the number and the Archive are told by it)
    if (third && b.dmg > 0) { a.rwEyed.add(T); if (b.crit) { fightBoonOnce(F, a, u, 'rwThird'); fightEmit(F, 'rwThird', { unit: T, from: u }); } }
    if (E) {
      const got = E.filter((q, i) => q.hp < h0[i]);
      if (F.rwEyed && !a.free) for (const q of got) (q.rwBy = q.rwBy || {})[u.id] = ++F.rwTick;
      // the anklet: once on each enemy in a move, however many times the move hits it
      if (m.rwFlint && a.move.all && !a.counter) { const S = a.rwLit || (a.rwLit = new Set()), L = got.filter(q => !q.down && !S.has(q)); for (const q of L) { S.add(q); for (let i = 0; i < m.rwFlint; i++) fightAfflict(F, q, 'burn', { by: u }); } if (L.length) { fightBoonOnce(F, a, u, 'rwFlint'); fightEmit(F, 'rwFlint', { from: u, hits: L.map(q => ({ unit: q })) }); } }
    }
    return r;
  };
  const ae0 = fightEndAction; fightEndAction = function (F) {
    const a = F.act, u = a && a.actor, out = ae0.apply(this, arguments); if (!u || u.side !== 'hero' || a.counter || a.free) return out;
    u.rwLast = F.rwTick || 0; if (M(u).rwLee) u.rwLee = true; return out;
  };
  // ---- the number shown before a move, and what auto-battle makes of it
  const more = (F, u, m, t) => {
    if (!u || u.side !== 'hero' || !t || t.side !== 'enemy' || !u.mods) return 1; let k = brown(u) ? 1 + M(u).rwCoat : 1; const id = M(u).rwAnyHue && Object.keys(MOVES).find(i => MOVES[i] === m), L = (m.blows || []).filter(hurts);
    if (id && basic(u, id) && L.length) { const el = hueFor(t, L[0], m); if (el) k *= ELEMENT.weak / fightElement(t, L[0], m) * (1 + (M(u).rwHueMore || 0)); }
    if (M(u).rwThird && L.length && others(u, t) >= 2) { const w = d => (d.str || 0) + (d.mag || 0), sum = L.reduce((s, d) => s + w(d), 0); if (sum > 0) k *= 1 + w(L[0]) / sum * ((1 + (50 + (u.st.cdmg || 0)) / 100) * (1 + (M(u).rwThirdMore || 0)) - 1); }
    return k;
  };
  if (typeof foreseeDamage === 'function') { const fd0 = foreseeDamage; foreseeDamage = function (F, me, u, m) { const d = fd0.apply(this, arguments); return d > 0 ? d * more(F, me, m, u) : d; }; }
  if (typeof autoDamage === 'function') { const ad0 = autoDamage; autoDamage = function (F, u, m, t) { const D = ad0.apply(this, arguments), k = more(F, u, m, t); if (k !== 1) D.dmg *= k; return D; }; }
  if (typeof autoValue === 'function') { const av0 = autoValue; autoValue = function (F, u, id, cmd, t) {
    const v = av0.apply(this, arguments), m = MOVES[id]; if (!m || !m.all || m.ally || !(v > 0) || v >= 4000 || !M(u).rwFlint) return v;
    return v + F.living('enemy').filter(q => !fxBlocked(q, 'burn')).length * M(u).rwFlint * fightDamage(u, t && t.side === 'enemy' ? t : u, { mag: 0.25 }, null, 1, F.K);
  }; }
  // ---- the collar's color shows with the wearer's other effects
  if (typeof giftStatuses === 'function') { const gs0 = giftStatuses; giftStatuses = function (F, u, add) { gs0.apply(this, arguments); if (u.side === 'hero' && !u.down && M(u).rwCoat && u.rwCoat) add(u.rwCoat === 'brown' ? 'rwBrown' : 'rwWhite'); }; }
  if (typeof GLOSS !== 'undefined') {
    GLOSS.rwBrown = { id: 'rwBrown', name: 'Brown Coat', icon: 'rwBrown', short: 'Deals more damage until their next turn starts. Then the collar turns white.' };
    GLOSS.rwWhite = { id: 'rwWhite', name: 'White Coat', icon: 'rwWhite', short: 'Takes less damage until their next turn starts. Then the collar turns brown.' };
  }
}

// ================================================================ what it looks like
if (typeof STATUS_ART !== 'undefined') {
  const rows = ['.bb.bb.', 'babbbab', 'bbbbbbb', '.bbbbb.', '.cbbbc.', '..cbc..', '...k...'];          // (a coat, the tip of its tail black)
  STATUS_ART.rwBrown = { pal: { a: '#f0c088', b: '#a8683c', c: '#6a3c22', k: '#14101a' }, rows }; STATUS_ART.rwWhite = { pal: { a: '#ffffff', b: '#e4ecf8', c: '#9aaccc', k: '#14101a' }, rows };
}
if (typeof View !== 'undefined' && View.on && typeof FX_KINDS !== 'undefined' && FX_KINDS.rwSparks) {
  const on0 = View.on; View.on = function (e) {
    const r = on0.apply(this, arguments), T = e.t, v = e.unit && this.of(e.unit), S = (id, o, d = 0) => { try { Sfx.play(id, Math.max(0, T + d - this.F.t), o); } catch (_) {} };
    // the coat turns: a bit of the old one comes off
    if (e.type === 'rwCoat' && v) { const w = e.coat === 'white', y = v.y - (v.art.hitY || 25) - 8; S('rwBrush', { k: w ? 1.2 : 0.85, g: 0.5 }); if (w) Fx.kind('rwFlakes', { x: v.x, y, n: 9, w: 12, h: 8, vx: -14, floorY: v.y + 1, t0: T, life: 0.9, seed: 21 }); else Fx.kind('rwFur', { x: v.x, y, n: 9, floorY: v.y + 1, t0: T, life: 0.9, seed: 22 }); }
    if (e.type === 'rwLee' && v) { const d = this.dirOf ? this.dirOf(e.unit) : 1; S('rwWing', { g: 0.8 }); Fx.kind('rwGust', { x: v.x + d * 16, y: v.y - (v.art.hitY || 25), n: 7, vx: -d * 70, up: -10, t0: T, life: 0.42, seed: 23 }); }
    if (e.type === 'rwThird' && v) { S('rwGlass', { g: 0.9 }); Fx.kind('rwLook', { x: v.x, y: v.y - (v.art.hitY || 25), t0: T, life: 0.5, seed: 24 }); }
    if (e.type === 'rwFlint') e.hits.forEach((h, i) => { const q = this.of(h.unit); if (!q) return; const t0 = T + 0.05 + i * 0.05; if (i < 3) S('rwFlint', { g: 0.7, k: 1 + i * 0.08 }, 0.05 + i * 0.05); Fx.kind('rwSparks', { x: q.x, y: q.y - 2, n: 11, dir: i % 2 ? 1 : -1, sp: 46, up: 96, floorY: q.y + 1, t0, life: 0.62, seed: 25 + i }); });
    return r;
  };
  // brown hair coming loose, each one turning over on its way down     { x, y, n, floorY }
  FX_KINDS.rwFur = (q, e, u, dt) => {
    if (dt < 0) return; const C = ['#f0c890', '#b87848', '#74442a'], sd = (e.seed || 1) + 910; for (let i = 0; i < e.n; i++) {
      const h = j => hash2(i, j, sd), L = e.life * (0.55 + 0.45 * h(1)), s = dt - 0.05 * h(2); if (s <= 0 || s > L) continue; const go = 1 - Math.exp(-s * 6), x = e.x + (h(3) - 0.5) * (12 + 30 * go) + 2.4 * Math.sin(s * 6 + i * 2), y = Math.min(e.floorY + 2 * h(4), e.y + (h(5) - 0.5) * 8 - 9 * go * h(6) + s * (14 + 14 * h(7))), a = s * 7 * (h(8) > 0.5 ? 1 : -1) + i;
      for (let j = -1; j <= 1; j++) fxPx(q, Math.round(x + Math.cos(a) * j * 1.4), Math.round(y + Math.sin(a) * j * 0.8), C[clamp(Math.floor(s / L * 2 + (j + 1) * 0.7), 0, 2)]);
    }
  };
  // the opening it saw: four short strokes of warm light closing on the spot, and what's left of them crossing it     { x, y }
  FX_KINDS.rwLook = (q, e, u, dt) => {
    if (dt < 0) return; const C = ['#fffbe8', '#ffdc84', '#e89838', '#8a4c18'], g = clamp(dt / 0.12, 0, 1), gone = clamp((dt - 0.16) / 0.3, 0, 1); for (let i = 0; i < 4; i++) {
      const a = 0.5 + i * Math.PI / 2 + 0.24 * (hash2(i, 1, e.seed || 1) - 0.5), r1 = lerp(26, 3, g * g) - 5 * gone, r0 = r1 + lerp(12, 7, g) * (1 - gone), n = Math.ceil(r0 - r1); for (let j = 0; j <= n; j++) { const r = r1 + j, k = j / Math.max(1, n), c = C[clamp(Math.floor(k * 2.4 + gone * 2), 0, 3)], X = Math.round(e.x + Math.cos(a) * r), Y = Math.round(e.y + Math.sin(a) * r * 0.82); fxPx(q, X, Y, c); if (k < 0.5 && gone < 0.4) fxPx(q, X + (Math.abs(Math.sin(a)) > 0.7 ? 1 : 0), Y + (Math.abs(Math.sin(a)) > 0.7 ? 0 : 1), C[1]); }
    }
  };
}
// ---------------------------------------------------------------- in the bags (letters: js/itemicons.js)
if (typeof IT_ART !== 'undefined') {
  Object.assign(IT_ART, {
    // a cuttlebone: long and white, a ridge down it, a point at the end
    rwBone: '......CCC../....CCwwwC./...CwwwcccC/..CwwcccccC/.CwwcDcccDC/.CwcccDcDC./CwcccDcDDC./CwccDcDDC../CcccDDDC.../.CDDDCC..../wCCCC......',
    // the anklet: a cord, and three flint claws on it
    rwAnkle: '..rrrrrrr../.rrooooorr./rroo...oorr/ro.......or/ro.......or/rro.....orr/.CrroooorC./CwCrrrrrCwC/CcD.CwC.CcD/.DD.CcD..DD/.....DD....',
    // the collar: half of it brown, half of it white, the black tip hanging down
    rwCollar: '...CCCCC.../..CbboCwwC./.CbboC.CwwC/CbboC...CwC/CbbC.....CC/CbbC.....CC/CbboC...CwC/.CbboC.CwwC/..CbboCwwC./...CCCCC.../.....dd....',
    // the brooch: the cuttlebone in a pin of silver, a different color in each corner
    rwBrooch: '...CCCCC.../..CrrwuuC../.CrrwwwuuC./CrrwwwwwuuC/CrwwwcwwwuC/CwwwcccwwwC/CgwwwcwwwoC/CggwwwwwooC/.CggwwwooC./..CggwooC../...CCCCC...',
    // the pin: a dark feather, held in a curl of silver
    rwPin: '........CC./......CCcC./.....CcDcC./....CcDccC./...CcDccC../..CcDccC.../.ssDcCC..../s.wwsC...../s.wls....../.ssss....../....s......',
    // the eye: clear shell for the lid, gold in the middle
    rwEye: '.....C...../...CCcCC.../..CcwwwcC../.CcwwyywcC./CcwwyooywcC/CcwyoBBoywC/CcwwyooywcC/.CcwwyywcC./..CcwwwcC../...CCcCC.../.....C.....',
  });
  Object.assign(IT_SPECIAL, { flintAnklet: 'rwAnkle', turncoat: 'rwCollar', cuttleBrooch: 'rwBrooch', stormPin: 'rwPin', thirdEye: 'rwEye' });
  Object.assign(IT_PAL, { flintAnklet: ['#37313f', '#a69db2', '#5e5568'], turncoat: ['#5a4a58', '#e4ecf8', '#9aaccc'], cuttleBrooch: ['#6c7488', '#e8e0ec', '#a8a0b4'], stormPin: ['#23283a', '#7886a6', '#3c4560'], thirdEye: ['#b46a28', '#ffe9bc', '#e0a45c'] });
}
