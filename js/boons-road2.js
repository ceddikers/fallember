'use strict';
// Boons for the road (docs/plan/106-items-every-fight.md, section 3; 2026-12-31): Wanted Poster, One Good Turn, Blackout (id lightsOut: four enemy moves are called Lights Out), Climbing Rope.
// The rules run in node too; what they look like comes after each boon's rules. What a run remembers of them sits in plain fields on Run.s
// (s.rope, s.letGo), so it is saved and read back like the rest of the run (js/runsave.js). Wanted Poster keeps nothing: its dice come from the fight's seed.

const RD2_ICON = (id, rows) => { if (typeof BOON_ICONS === 'undefined') return; BOON_ICONS[id] = rows.map(r => r.padEnd(15, '.').slice(0, 15)); if (typeof boonIconCache !== 'undefined') delete boonIconCache[id]; };
const rd2Run = () => (typeof Run !== 'undefined' && Run.s) || null;
const rd2Has = id => { const s = rd2Run(); return !!(s && s.boons && s.boons.includes(id)); };
const rd2Calm = () => typeof uiMotion === 'function' && !uiMotion();

// ================================================================ CLIMBING ROPE
// Once an act, a stop on the next row that no road from here leads to can be picked. Run.next() gives those stops with the others, so the keys,
// the mouse and the pad all find them. s.rope = { act, from, to }: the act it was last used in, and where its line is drawn.
const ropeAct = s => s.act || 1;
function ropeStops(s) {
  if (!s || !s.map || !s.at || s.result || !s.boons || !s.boons.includes('climbingRope') || (s.rope && s.rope.act === ropeAct(s))) return [];
  const M = s.map, at = M.nodes[s.at], real = (M.edges[s.at] || []).map(id => M.nodes[id]).filter(Boolean);
  // (a meeting every road goes through, the full moon and the boss are never gone round)
  const fixed = n => n.gate || n.type === 'boss' || n.type === 'moon';
  if (!at || !real.length || real.some(fixed)) return [];
  return Object.values(M.nodes).filter(n => n.row === at.row + 1 && !real.includes(n) && !fixed(n) && (M.edges[n.id] || []).length && !s.path.includes(n.id));
}
Object.assign(BOONS, {
  climbingRope: { party: true, tier: 1, set: true, name: 'Climbing Rope',
    get text() { const s = rd2Run(), used = s && s.rope && s.rope.act === ropeAct(s) && (s.boons || []).includes('climbingRope'); return 'Once per act, travel to a stop on the next row that no path leads to.' + (used ? ' Used in this act.' : ''); },
    run: { rope: 1 } },
});
RD2_ICON('climbingRope', [
  '......sSs......', '...sSS.S.SSs...', '..sSd..S..dSs..', '..Sd...S...dS..', '..Ss...S...sS..', '...Sd.sSs.dS...', '......ncb......', '......cbB......',
  '......ncb......', '.....ncbB......', '....ncbB..ncb..', '....cbB..ncBBb.', '....ncb.ncb.cB.', '.....ccncbB.nb.', '......bBBB..cB.']);

if (typeof RunUI !== 'undefined' && typeof Run !== 'undefined') {
  const Rope = {
    C: ['#2a190c', '#7a5228', '#c08e50', '#f2d8a4'], frame: null, plain: false,
    on: n => ropeStops(Run.s).includes(n),
    // a rope from A to B: k is how much of it is out, sag how deep it hangs
    line(g, A, B, k, sag, o = {}) {
      const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), n = Math.round(L * k), C = this.C, P = [];
      for (let d = 0; d <= n; d++) { const u = d / L; P.push([Math.round(A.x + dx * u), Math.round(A.y + dy * u + Math.sin(u / Math.max(k, 0.01) * Math.PI) * sag)]); }
      g.save(); if (o.a != null) g.globalAlpha *= o.a;
      if (o.thin) { P.forEach(([x, y], i) => { if (i % 7 < 4) { g.fillStyle = C[2]; g.fillRect(x, y, 2, 1); g.fillStyle = C[1]; g.fillRect(x, y + 1, 2, 1); } }); g.restore(); return P[P.length - 1]; }
      g.fillStyle = 'rgba(6,4,6,0.8)'; for (const [x, y] of P) g.fillRect(x - 1, y - 2, 4, 6);
      // three strands wound round each other: light, middle and dark in turn along its length
      P.forEach(([x, y], i) => { const s = (i + (o.run || 0)) % 6; g.fillStyle = C[1]; g.fillRect(x, y - 1, 2, 4); g.fillStyle = s < 2 ? C[3] : s < 4 ? C[2] : C[1]; g.fillRect(x, y - 1, 2, 2); g.fillStyle = s < 2 ? C[2] : s < 4 ? C[1] : C[0]; g.fillRect(x, y + 1, 2, 1); });
      g.restore(); return P[P.length - 1];
    },
    // the hook on its end, seen from the side
    hook(g, x, y) {
      const S = ['#141820', '#66707e', '#b4bec8', '#f4f8fa'];
      const R = ['...33....', '..3221...', '.32..1...', '.2...1.33', '....13221', '22222211.', '....12331', '.2...1.22', '.32..1...', '..3221...', '...11....'];
      R.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.') return; g.fillStyle = S[0]; g.fillRect(x + i - 4, y + j - 5, 1, 2); }));
      R.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.') return; g.fillStyle = S[+c]; g.fillRect(x + i - 4, y + j - 6, 1, 1); }));
    },
    // the sign on a stop the rope can reach: the boon's own picture on the tile's lower corner
    sign(g, x, y, lit) {
      slab(g, x - 9, y - 9, 18, 18, 2, lit ? HOT[2] : '#c08e50'); slab(g, x - 8, y - 8, 16, 16, 2, '#1a1210');
      const ic = boonIcon('climbingRope'); if (ic) g.drawImage(ic, Math.round(x - ic.width / 2), Math.round(y - ic.height / 2));
    },
    // between the roads and the stops: the line used in this act, and the ones that could be thrown now
    lines(g) {
      const s = Run.s, M = s.map, U = RunUI, cx = Math.round(U.camY), XY = n => { const p = U.nodeXY(n); return { x: MAPV.x + p.x - cx, y: p.y }; }, T = U.travel;
      const R = s.rope, a = R && R.act === ropeAct(s) && M.nodes[R.from], b = a && M.nodes[R.to]; if (b && s.path.includes(R.to)) this.line(g, XY(a), XY(b), 1, 3, { a: 0.8 });
      const L = ropeStops(s), at = XY(M.nodes[s.at]), cur = T ? T.n : Run.next()[U.sel];
      for (const n of L) if (n !== cur && !T) this.line(g, at, XY(n), 1, 8, { thin: true, a: 0.75 });
      if (!L.includes(cur)) return;
      const to = XY(cur), calm = !uiMotion();
      if (!T) { this.line(g, at, to, 1, 8, { run: calm ? 0 : 6000 - Math.floor(UIA.now() * 14) % 6000 }); return; }
      // thrown: out to the stop, then pulled tight for the way over
      const q = calm ? 1 : clamp((App.wall - T.t0) / 0.17, 0, 1), tight = clamp((App.wall - T.t0 - 0.17) / 0.08, 0, 1), end = this.line(g, at, to, q, 8 * (1 - tight)); if (end) this.hook(g, end[0], end[1]);
    },
  };
  const nx0 = Run.next; Run.next = function () {
    const L = nx0.apply(this, arguments); if (Rope.plain) return L;
    const R = ropeStops(this.s); return R.length ? L.concat(R).sort((a, b) => a.c - b.c) : L;
  };
  const en0 = Run.enter; Run.enter = function (n) {
    const s = this.s; if (n && s && ropeStops(s).includes(n)) s.rope = { act: ropeAct(s), from: s.at, to: n.id };          // (set before the stop is saved, so a reload on the way in finds it used)
    return en0.apply(this, arguments);
  };
  // the map opens on a stop with a road to it, never on the rope's
  const op0 = RunUI.open; RunUI.open = function (mode) {
    if (mode !== 'map' || !ropeStops(Run.s).length) return op0.apply(this, arguments);
    const back = this.mode === 'pack' && this.mapChoice; Rope.plain = true;
    let r, real; try { r = op0.apply(this, arguments); real = Run.next(); } finally { Rope.plain = false; }
    if (this.mode === 'map') { const all = Run.next(), i = all.indexOf(back && all.includes(back) ? back : real[this.sel]); this.sel = Math.max(0, i); }
    return r;
  };
  const go0 = RunUI.go; RunUI.go = function (n) { const had = this.travel, by = Rope.on(n), r = go0.apply(this, arguments); if (by && this.travel && this.travel !== had) { Sfx.play('rpThrow'); Sfx.play('rpHook', uiMotion() ? 0.17 : 0); } return r; };
  const dm0 = RunUI.drawMapNew; RunUI.drawMapNew = function () {
    const s = Run.s; Rope.frame = s && (ropeStops(s).length || (s.rope && s.rope.act === ropeAct(s))) ? { due: true } : null;
    try { return dm0.apply(this, arguments); } finally { Rope.frame = null; }
  };
  const st0 = runStopTile; runStopTile = function (g, type, x, y, state) {
    const Q = Rope.frame; if (!Q) return st0.apply(this, arguments);
    if (Q.due) { Q.due = false; Rope.lines(g); Q.L = RunUI.travel ? [] : ropeStops(Run.s).map(n => [RunUI.stopScreen(n), n]); }
    const r = st0.apply(this, arguments), hit = Q.L.find(([p]) => p.x === x && p.y === y); if (hit) Rope.sign(g, x - 13, y + 15, state === 'chosen');
    return r;
  };
  const hud0 = RunUI.drawMapHud; RunUI.drawMapHud = function (t, cur) {
    const r = hud0.apply(this, arguments), stats = !this.travel && this.fighters().length && (this.whoHover || (this.whoT != null && UIA.now() - this.whoT < 2.5));
    if (cur && Rope.on(cur) && !stats && (!this.offNode || this.travel)) uiText('BY ROPE', 520, 42, { color: '#f2d8a4', align: 'center', track: 1, edge: 'line' });
    return r;
  };
  const fs0 = RunUI.footSay; RunUI.footSay = function (say) {
    if (this.mode === 'map' && Run.s && say && !this.offNode) { const n = this.travel ? this.travel.n : Run.next()[this.sel]; if (n && Rope.on(n)) say = this.travel ? 'On the way by rope. The Climbing Rope is now used for this act.' : 'No path leads to this stop. Uses the Climbing Rope, once per act.'; }
    return fs0.call(this, say);
  };
  if (typeof SOUNDS !== 'undefined') Object.assign(SOUNDS, {
    rpThrow(S, t) { S.swish(t, { dur: 0.2, f0: 500, fp: 2100, f1: 900, q: 1.6, gain: 0.16, peak: 0.6, pan: 0.3 }); S.scrape(t + 0.02, { dur: 0.18, f0: 1300, f1: 2100, gain: 0.05, flutter: 60 }); },
    rpHook(S, t) { S.burst(t, { dur: 0.03, f: 2600, q: 3, gain: 0.2 }); S.ring(t, { f: 1420, dur: 0.24, gain: 0.05, parts: [1, 2.4, 4.1] }); S.thump(t, { f0: 170, f1: 90, dur: 0.09, gain: 0.16 }); S.scrape(t + 0.05, { dur: 0.2, f0: 420, f1: 700, gain: 0.06, flutter: 34 }); },
  });
}

// ================================================================ ONE GOOD TURN
// Once a fight a normal enemy below LG_AT of its HP can be let go: it is beaten, but it walks off. Its kind is kept on Run.s.letGo. In a later
// fight the oldest of them steps in front of an ally an attack would knock out, takes that attack on them, and leaves again (one a fight).
Object.assign(FIGHT_MODS, { letGo: 0 }); PARTY_MODS.push('letGo');
const LG_AT = 0.2;
const lgNormal = (F, u) => { const K = KITS[u.kind] || {}; return enemyTurnTier(u) === 'normal' && u.id < F.def.heroes.length + F.def.enemies.length && !u.passive && !u.minHp && !K.yields && !K.passive && !u.slips && !K.minion && !(typeof RW_KINDS !== 'undefined' && RW_KINDS[u.kind]) && !(typeof ART !== 'undefined' && ART[artOf(u.kind)] && ART[artOf(u.kind)].ownFall); };
const lgList = F => { if (!F || !F.mods || !F.mods.letGo || F.lgGone || F.over || F.script || F.nobFake) return []; return F.units.filter(u => u.side === 'enemy' && !u.down && !u.off && !u.yielded && u.hp > 0 && u.hp < u.hpMax * LG_AT && lgNormal(F, u)); };
const lgSaves = (F, u, n, d = {}) => {          // would this hit (d: how it is set up) knock them out
  if (d.leave1) return false; if (fxHas(u, 'frozen') && (d.str || 0) > (d.mag || 0)) n = Math.round(n * FX.frozen.shatter); if (u.brace) n = Math.max(1, Math.ceil(n * BRACE_TAKE)); const left = n - (u.ward ? u.ward.n : 0);
  return left >= u.hp && u.hp > 0 && !fxHas(u, 'revive') && !(u.hp > 1 && u.hp >= u.hpMax * 0.98) && !(F.mods.lastStand && !u.stood && u.hp > 1);
};
{
  const mf = makeFight; makeFight = function (def, o) {
    const F = mf.apply(this, arguments); if (!F.mods.letGo) return F;
    const s = rd2Run(), ch = F.choose; F.lgWait = (o && o.letGo || (s && s.letGo) || []).slice();
    F.choose = c => {
      if (!c || c.cmd !== 'letGo') return ch(c); const u = F.units[c.target];
      if (F.phase !== 'menu' || F.over || !F.turn || F.turn.side !== 'hero' || !lgList(F).includes(u)) return false;
      F.inputs.push([F.t, 'letGo', u.id]); lgGo(F, u); return true;
    };
    return F;
  };
  // it goes: beaten, for the win and for what the fight gives, and nobody's turn is spent
  const lgGo = (F, u) => {
    F.lgGone = u; u.letGo = true; const s = rd2Run(); if (s && !F.sim) (s.letGo = s.letGo || []).push(u.kind);
    fightEmit(F, 'boonRise', { unit: u, from: F.turn, kind: 'lgGo', hp: u.hp }); fightBoon(F, F.turn, 'letGo');
    fightHurt(F, u, u.hp); if (!u.down) { u.hp = 0; u.down = true; u.fx = {}; u.upOn = false; }
    if (!F.over && !F.living('enemy').length) { fightOdWin(F); F.over = 'won'; F.phase = 'over'; fightEmit(F, 'over', { result: 'won' }); }
  };
  // it comes back
  const G0 = cqGuarded; cqGuarded = function (F, a, b, dmg, g) {
    dmg = G0.apply(this, arguments); const t = a.target, e = a.actor; if (!(dmg > 0) || !F.mods.letGo || !t || t.side !== 'hero' || t.down || e.side !== 'enemy') return dmg;
    const on = F.lgOn && F.lgOn.a === a && F.lgOn.t === t; if (!on && (F.lgOn || !F.lgWait || !F.lgWait.length || !lgSaves(F, t, dmg, b.def))) return dmg;
    b.sidestep = b.lgHit = true; F.lgHit = { t, e };          // (sidestep, lgHit: no Slow or status of that hit either)
    if (!on) { const kind = F.lgWait.shift(), s = rd2Run(); F.lgOn = { a, t, kind }; if (s && s.letGo && !F.sim) { const i = s.letGo.indexOf(kind); if (i >= 0) s.letGo.splice(i, 1); } fightBoon(F, t, 'letGo', F.t + 1.3); }
    fightEmit(F, 'boonRise', { unit: t, foe: e, kind: 'lgBack', who: F.lgOn.kind, more: on, last: !a.blows.slice(b.i + 1).some(q => (q.tgt || t) === t) }); return 0;
  };
  const A0 = fightAfflict; fightAfflict = function (F, u, id, o) { const B = F.lgHit; return B && u === B.t && o && o.by === B.e && FX[id] && FX[id].bad ? null : A0.apply(this, arguments); };
  const R0 = fightResolve; fightResolve = function (F, a) { const r = R0.apply(this, arguments); if (F.lgHit) { if (a.callOut === F.lgHit.t) a.callOut = null; F.lgHit = null; } return r; };
  // the auto fighter: it costs no turn, so at once, and the one with the most HP left
  if (typeof autoOptions === 'function') { const O0 = autoOptions; autoOptions = function (F) {
    const L = O0.apply(this, arguments); if (!F.mods.letGo || !F.turn || F.turn.side !== 'hero') return L; const E = lgList(F).filter(u => !(typeof wpKeep === 'function' && wpKeep(F, u))); if (!E.length) return L;
    for (const u of E) L.push({ cmd: 'letGo', target: u.id, v: 3e6 + u.hp }); return L.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0));
  }; }
}
Object.assign(BOONS, {
  oneGoodTurn: { party: true, tier: 2, set: true, name: 'One Good Turn', mod: { letGo: 1 },
    get text() { const s = rd2Run(), n = s && (s.boons || []).includes('oneGoodTurn') ? (s.letGo || []).length : -1; return 'Once per fight, a normal enemy below 20% HP can be let go (More menu). In a later fight, it takes an attack that would knock out an ally.' + (n >= 0 ? ' Ready to help: ' + n + '.' : ''); } },
});
// the ribbon it is known by, in the colours it has in a fight (LG_T)
if (typeof BOON_RAMPS !== 'undefined') { BOON_RAMPS.mint = ['#0d2c36', '#1d7f78', '#3fc3a4', '#93f0d2', '#effff8']; Object.assign(BOON_LETTER, { t: ['mint', 3], T: ['mint', 2], u: ['mint', 1], U: ['mint', 4] }); }
RD2_ICON('oneGoodTurn', [
  '...............', '.ttt.......ttt.', 'tUUTt.....tUUTt', 'tUtTTT...tUtTTT', 'tTTuTTTTTTTuTTu', 'tTTTuutUTuuTTTu', 'tTTuTTttTTTuTTu', '.uTTTuTuuuTTTu.',
  '..uuuTt.tTuuu..', '....tTu.tTu....', '...tTTu.tTTu...', '..tTTu...tTTu..', '..tTuu...uuTu..', '..uuu.....uuu..', '...............']);

// ---------------------------------------------------------------- what it looks like
if (typeof View !== 'undefined' && typeof BoonPop !== 'undefined') {
  const LG_T = ['#effff8', '#93f0d2', '#3fc3a4', '#1d7f78', '#123f4a'], LG = { tie: 0.24, turn: 0.4, run: 0.56, len: 1.25, in: 0.07, stay: 0.7, off: 1.25, far: S => 90 + ((S.v.art.wide || 0) > 100 || S.u.kind === 'sundogs' || S.u.kind === 'legion' ? 90 : 0) };          // (far: how far past the edge it is off the stage)
  const LgFx = {
    L: [],
    // the middle of its body. Always on its picture: some fliers are hit well above it
    body(v) { const st = v.st, y = View.hitY(v, v.art.hitY || 25); if (!st || !st.w) return { x: v.x, y }; const y0 = v.y + (v.lift || 0) + st.oy, H = st.h * (st.sc || 1); return { x: v.x, y: clamp(y, y0 + H * 0.3, y0 + H * 0.7) }; },
    // the picture of one of them on its own: a copy (with a sheet of its own as well: the unit goes on painting how it lies there on its sheet), with a number of its own, so what has happened to the unit itself (it is beaten) does not lay it down
    guest(V, u, from) { this.had = new Set((V.props || []).concat(typeof A6P !== 'undefined' ? A6P.L : [])); const g = Object.assign(V.mkVis(u), from ? { x: from.x, y: from.y, stanceNow: from.stanceNow } : {}, { guest: true, lg: true, tagOff: [-1, 1e9] }), st0 = g.art.state; g.art = Object.create(g.art, { state: { writable: true, value(v) { const r = st0 && st0.apply(this, arguments); LgFx.carry(View); return r; } } }); V.vis.push(g); return g; },          // (carry: once it has a pose, before anything is drawn)
    unit(kind, x, y) { try { const F = makeFight({ heroes: [{ kind: 'hero', x: 100, y: 250 }], enemies: [{ kind, x, y }] }, { seed: 3 }); return F.units[1]; } catch (e) { console.error(e); return null; } },
    go(V, e) {
      const v = V.of(e.unit), t = e.t, d = q => Math.max(0, q - V.F.t); if (!v) return; const u = Object.assign({}, e.unit, { id: 901, down: false, hp: e.hp, broken: false, brace: false, fx: {}, ink: [], skip: false }), g = this.guest(V, u, v);
      v.fallT = v.fallFromT = v.fallCueT = t - 99; v.fallFrom = v.p || null; v.fallShownT = t - 99; v.fallCue = 999; v.tagOff = [t - 1, 1e9]; v.lgGone = true;          // (the unit's own picture is gone; the copy walks)
      const S = { F: V.F, k: 'go', v: g, u, t0: t, x: v.x, y: v.y, end: t + LG.run + LG.len }; this.L.push(S);
      const c = SigFx.body(V, e.from); Fx.kind('lgSend', { x0: c.x + 8, y0: c.y - 2, v: g, t0: t, life: LG.tie + 0.14 }); Fx.kind('lgBow', { v: g, S, t0: t + LG.tie, life: LG.run + LG.len - LG.tie });
      V.num(u, v.x, V.hitY(v, v.art.hitY || 25) - 16, 'LET GO', 'heal', t + LG.tie + 0.04); Sfx.play('lgTie', d(t + 0.02)); Sfx.play('lgRun', d(t + LG.run));
    },
    back(V, e) {
      const t = e.t, h = V.of(e.unit), d = q => Math.max(0, q - V.F.t); if (!h) return; let S = this.L.find(q => q.k === 'back' && q.F === V.F && !q.gone);
      if (!S) {
        const A = ART[artOf(e.who)] || {}, x = h.x + 12 + Math.min(20, (A.wide || 24) * 0.45), y = h.u.y + 2, u = this.unit(e.who, x, y); if (!u) return;
        u.id = 900; const g = this.guest(V, u, null); g.idleT0 = t; S = { F: V.F, k: 'back', v: g, u, t0: t, x, y, hit: t, more: 0, end: 0 }; this.L.push(S);
        Fx.kind('lgBow', { v: g, S, t0: t, life: 30 }); Fx.kind('lgIn', { v: g, x0: x - 150, t0: t, life: 0.34, hitBehind: u }); V.num(e.unit, null, 0, 'SAVED BY ' + (KITS[e.who].name || '').toUpperCase(), 'heal', t + 0.12); Sfx.play('lgBack', d(t));
      }
      const T = t + (S.t0 === t ? LG.in : 0); S.hit = t; S.end = t + LG.stay + LG.off; S.last = e.last; S.v.hurtT = T; Fx.kind('lgTake', { v: S.v, t0: T - 0.02, life: 0.5, hitBehind: S.u });
      V.lights.push({ x: S.x, y: S.y - 28, r: 48, col: [150, 250, 220], a: 0.22, t0: T, life: 0.24 }); Sfx.play('thud', d(T)); if (uiMotion()) V.shake = { t0: T, amp: 5, dir: -1, len: 0.26 };
    },
    // where it is: { x, y, up, flip }
    at(S, t) {
      const calm = rd2Calm(), hop = (k, n, h) => (calm || S.v.art.floats ? 0 : Math.abs(Math.sin(Math.PI * k * n)) * h);
      if (S.k === 'go') {
        const a = t - S.t0, z = a - LG.run; if (a < LG.tie) return { x: S.x, y: S.y, up: 0, flip: false };
        if (z < 0) return { x: S.x + 5 * smooth(clamp((a - LG.turn) / 0.16, 0, 1)), y: S.y, up: calm ? 0 : 9 * Math.sin(Math.PI * clamp((a - LG.tie) / 0.24, 0, 1)), flip: a > LG.turn };
        const k = clamp(z / LG.len, 0, 1), D = AW + LG.far(S) - S.x; return { x: S.x + 5 + D * (0.45 * k + 0.55 * k * k), y: S.y, up: hop(k, Math.max(3, Math.round(D / 44)), 8), flip: true, going: 1 };
      }
      const a = t - S.t0, z = t - S.hit; if (a < LG.in) { const k = 1 - a / LG.in; return { x: S.x - 66 * k, y: S.y, up: calm ? 0 : 16 * Math.sin(Math.PI * k * 0.5), flip: true, going: 1 }; }
      const shove = -11 * Math.sin(Math.PI * Math.min(1, Math.sqrt(clamp(z / 0.42, 0, 1)))); if (z < LG.stay) return { x: S.x + shove, y: S.y, up: 0, flip: z < LG.stay - 0.1 };
      const k = clamp((z - LG.stay) / LG.off, 0, 1), D = S.x + LG.far(S); return { x: S.x - D * (0.4 * k + 0.6 * k * k), y: S.y + 9 * smooth(Math.min(1, k * 4)), up: hop(k, Math.max(3, Math.round(D / 44)), 8), flip: false, going: 1 };
    },
    // a place that came with the one let go: it gives way to the road while that one runs
    fade(S, e) {
      const f = e.fn; S.pics = (S.pics || []).concat(e); e.t1 = S.end; e.fn = (C, a, t) => { const k = smooth(clamp((t - S.t0 - LG.run) / (LG.len * 0.7), 0, 1)); if (k >= 1) return; const p = k > 0 ? a6Pad(C, 'lg') : null; f(C, a, t); if (!p) return; const g = C.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = k; g.drawImage(p, 0, 0); g.restore(); };
    },
    of(v) { return v && v.lg ? this.L.find(S => S.v === v) : null; },
    // Many of them bring things that stand on the stage by themselves (View.props, A6P.L): the Sawyers' two pines, forty swords, a second sky.
    // Here only what belongs to its body comes along, and all of it goes when it goes. bare(o, i): things of this kind that stay away, in the order they were put there
    bare: { sawyers: (o, i) => i < 2, gull: (o, i) => i < 1, fortyswords: () => true, theduel: (o, i, S) => S.k === 'back' && i === 1, cook: (o, i, S) => S.k === 'go' },
    // what a frame of one of them needs from here: these follow a place of their own, not v.x
    each: {
      swordfish: S => { if (S.k === 'back') S.u.swfIn = S.u.swfIn || { x: S.u.x, y: S.u.y }; }, struck: S => { const q = S.v.skkS; if (q && S.k === 'back') q.tr = [null, null, null]; },
      legion: S => { const q = S.v.lgnS; if (q) q.al *= clamp((S.end - View.F.t) / 0.5, 0, 1); },          // (they walk at their own pace)
      theduel: S => { const q = S.v.tdu; if (!q || !S.P) return; q.M.b.hx = S.P.x; q.M.b.f = S.P.flip ? 1 : -1; },
      sundogs: S => { const q = S.v.sdg, P = S.P; if (!q || !P || q.M[0].x == null) return; S.sd = S.sd || q.M.map(M => [M.x - P.x, M.y - P.y]); q.M.forEach((M, i) => { M.x = P.x + S.sd[i][0]; M.y = P.y + S.sd[i][1]; M.z = P.up; M.go = null; if (P.going || S.k === 'go') M.f = P.flip ? 1 : -1; }); },
    },
    carry(V) {
      for (const S of this.L) {
        if (!S.mine) { S.mine = []; S.had = this.had || new Set(); S.n = 0; } if (S.F !== V.F) continue; S.n++;
        const low = o => { try { return typeof o.y === 'function' && o.y(V.F.t) < -1000; } catch (e) { return false; } }, off = new Set(), fresh = (V.props || []).filter(o => !S.had.has(o) && (o.of ? o.of === S.v : S.n <= 6) && o.t1 >= 1e8);
        for (const o of fresh) { S.had.add(o); const i = S.mine.length; S.mine.push(o); if ((S.k === 'back' && low(o)) || (this.bare[S.u.kind] && this.bare[S.u.kind](o, i, S))) off.add(o); }
        if (off.size) V.props = V.props.filter(o => !off.has(o));
        if (S.n <= 6 && typeof A6P !== 'undefined') { const P = A6P.L.filter(e => !S.had.has(e) && e.t1 - e.t0 > 1e5); if (P.length && S.k === 'back') { A6P.L = A6P.L.filter(e => !P.includes(e)); if (S.u.kind === 'theduel' && typeof TDU_NOW !== 'undefined') TDU_NOW = null; } else for (const e of P) this.fade(S, e); }
        if (this.each[S.u.kind]) this.each[S.u.kind](S);
      }
    },
    tick(V, t) {
      if (!this.L.length) return; const F = V.F;
      this.L = this.L.filter(S => { if (S.F !== F) return false; if (S.k === 'back' && !S.last && F.act && F.lgOn && F.act === F.lgOn.a && !F.act.done) { S.end = Math.max(S.end, t + LG.off + 0.1); if (t - S.hit > LG.stay - 0.12) S.hit = t - LG.stay + 0.12; } if (t < S.end) return true; S.gone = true; V.vis = V.vis.filter(v => v !== S.v); if (S.mine && V.props) V.props = V.props.filter(o => !S.mine.includes(o)); if (S.pics && typeof A6P !== 'undefined') { A6P.L = A6P.L.filter(e => !S.pics.includes(e)); if (S.u.kind === 'theduel' && typeof TDU_NOW !== 'undefined') TDU_NOW = null; } return false; });
      for (const S of this.L) { const P = this.at(S, t); if (P.going && P.up < 1.5 && (S.dust || 0) < t - 0.12 && !rd2Calm() && !S.v.art.floats) { S.dust = t; Fx.dust({ x: P.x, y: P.y, dir: P.flip ? -1 : 1, n: 3, t0: t }); } }
    },
  };
  const ev0 = BoonPop.event; BoonPop.event = function (V, e) { if (e.type === 'boonRise' && e.kind === 'lgGo') return LgFx.go(V, e); if (e.type === 'boonRise' && e.kind === 'lgBack') return LgFx.back(V, e); return ev0.apply(this, arguments); };
  { const h0 = View.posHook, h = function (v, t) { const S = LgFx.of(v); if (S) { const P = S.P = LgFx.at(S, t); S.u.x = P.x; S.u.y = P.y; return P; } return h0 ? h0.call(this, v, t) : null; }; if (h0) for (const k in h0) h[k] = h0[k]; View.posHook = h; }
  const d0 = View.draw; View.draw = function (g, t) { LgFx.tick(this, t); return d0.apply(this, arguments); };
  const u0 = View.update; View.update = function (t) { const r = u0.apply(this, arguments); if (LgFx.L.length) LgFx.carry(this); return r; }; for (const k in u0) View.update[k] = u0[k];
  const l0 = View.enemyLands; View.enemyLands = function (e) {
    if (!e.blow || !e.blow.lgHit) return l0.apply(this, arguments); const w = e.warded, M = typeof MageFx !== 'undefined' ? MageFx : null, sh = M && M.shellHit; e.warded = 1; if (M) M.shellHit = () => {};
    try { return l0.apply(this, arguments); } finally { e.warded = w; if (M) M.shellHit = sh; if (this.warp && this.warp.t0 === e.t) this.warp.hold = Math.max(this.warp.hold, 0.16); }
  };
  // the win waits until it is off the stage
  const f0 = View.fallsLeft; View.fallsLeft = function () { const r = f0.apply(this, arguments), L = LgFx.L.filter(S => S.F === this.F); return L.length && this.F && this.F.over ? Math.max(r, Math.max(...L.map(S => S.end)) - 0.35 - (this.overSeen == null ? this.F.t : this.overSeen)) : r; };
  // ---- the ribbon
  const bow = (q, x, y, t, k, D, A, calm) => {          // the knot at x, y; k: how big; D: the way its tails stream (0: they hang), A: how far
    const w = s => (calm ? 0 : Math.sin(t * 11 - s * 3.4)), tail = (sd, len, sp) => { for (let z = 0; z < 3; z++) { const L = [], R = []; for (let i = 0; i <= 8; i++) { const s = i / 8, px = x + sd * 2.4 * k * s * (1 - A) * 2 - D * A * len * s, py = y + (1 - A) * len * 0.8 * s + A * (sp * s + 2.6 * w(s + sd) * s), W = k * (1.5 + 1.1 * s) * [1.45, 0.9, 0.3][z]; const ny = A > 0.5 ? 1 : 0.25, nx = A > 0.5 ? 0.2 : 1; L.push([px - nx * W, py - ny * W]); R.unshift([px + nx * W, py + ny * W]); } Duo.poly(q, L.concat(R), LG_T[[4, 2, 1][z]]); } };
    tail(1, 15 * k, 5); tail(-1, 12 * k, -3);
    for (const sd of [-1, 1]) for (let z = 0; z < 3; z++) { const m = [1.22, 0.92, 0.44][z] * k, c = LG_T[[4, 2, 1][z]], a = -0.28 * sd, r = (u, v) => [x + (u * Math.cos(a) * sd - v * Math.sin(a)) , y + (u * Math.sin(a) * sd + v * Math.cos(a))], o = z ? 1.4 * k : 0; Duo.poly(q, [r(o, 0), r(o + 4 * m, -4.6 * m), r(o + 8.4 * m, -4.2 * m), r(o + 9.4 * m, 0), r(o + 8 * m, 3.8 * m), r(o + 3.6 * m, 3.2 * m)], c); }
    q.fillStyle = LG_T[4]; q.fillRect(Math.round(x - 2 * k) - 1, Math.round(y - 2 * k) - 1, Math.round(4 * k) + 2, Math.round(4 * k) + 2); q.fillStyle = LG_T[1]; q.fillRect(Math.round(x - 2 * k), Math.round(y - 2 * k), Math.round(4 * k), Math.round(4 * k)); q.fillStyle = LG_T[0]; q.fillRect(Math.round(x - 2 * k), Math.round(y - 2 * k), Math.max(1, Math.round(2 * k)), Math.max(1, Math.round(k)));
  };
  // a length of ribbon along the points P. w(i): half its width there; back(i): the side of the cloth that is turned away shows
  const band = (q, P, w, back) => {
    const n = P.length - 1, N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const run = (i0, i1, a, b, col) => { const A = [], B = []; for (let i = i0; i <= i1; i++) { const W = w(i); A.push([P[i][0] + N[i][0] * a(W), P[i][1] + N[i][1] * a(W)]); B.unshift([P[i][0] + N[i][0] * b(W), P[i][1] + N[i][1] * b(W)]); } Duo.poly(q, A.concat(B), col); };
    run(0, n, W => -W - 1.1, W => W + 1.1, LG_T[4]);
    for (let i0 = 0, i = 1; i <= n; i++) if (i === n || back(i) !== back(i0)) { const up = N[(i0 + i) >> 1][1] > 0 ? -1 : 1, bk = back(i0); run(i0, i, W => -W, W => W, LG_T[bk ? 3 : 2]); run(i0, i, W => up * W * 0.85, W => up * W * (bk ? 0.45 : 0.05), LG_T[bk ? 2 : 1]); i0 = i; }
  };
  Object.assign(FX_KINDS, {
    // from whoever let it go: one length of ribbon flies over and winds round it
    lgSend(q, e, u, dt, t) {
      const c = LgFx.body(e.v), k = dt / LG.tie, P = [], N = 18; for (let i = 0; i <= N; i++) { const m = clamp(k * 1.05 - (i / N) * 0.5 * Math.min(1, k * 2), 0, 1.0), s = smooth(m), wind = clamp((m - 0.86) / 0.14, 0, 1); P.push([lerp(e.x0, c.x, s) + Math.sin(wind * 4) * 5, lerp(e.y0, c.y, s) - 26 * 4 * m * (1 - m) * 0.7 + (rd2Calm() ? 0 : 3 * Math.sin(i * 0.9 - t * 22)) * (1 - wind)]); }
      if (dt > LG.tie) return; for (let z = 0; z < 3; z++) { const L = [], R = []; P.forEach(([x, y], i) => { const W = [3.4, 2.2, 0.8][z] * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.2 + i / N * 0.8))); L.push([x, y - W]); R.unshift([x, y + W]); }); Duo.poly(q, L.concat(R), LG_T[[4, 2, 1][z]]); }
    },
    // the bow it wears: it hangs while it stands, and streams behind it on the run
    lgBow(q, e, u, dt, t) {
      const S = e.S; if (S.gone || S.F !== View.F || e.v.alpha <= 0) return; const P = LgFx.at(S, t), c = LgFx.body(e.v), pop = S.k === 'go' ? 1 + 0.55 * Math.sin(Math.PI * clamp(dt / 0.2, 0, 1)) : 1; S.str = lerp(S.str || 0, P.going ? 1 : 0, 0.18);
      const K = clamp((e.v.art.tall || 44) / 52, 0.85, 1.5); bow(q, c.x + (P.flip ? 3 : -3), c.y - 4, t, K * pop, P.flip ? 1 : -1, S.str, rd2Calm());
    },
    // it is suddenly there: the ribbon shows the way it came, and is drawn in after it
    lgIn(q, e, u, dt, t) {
      if (rd2Calm()) return; const c = LgFx.body(e.v), k = smooth(clamp((dt - 0.05) / 0.27, 0, 1)), x0 = lerp(e.x0, c.x - 8, k), N = 14, P = []; if (c.x - x0 < 12) return;
      for (let i = 0; i <= N; i++) { const s = i / N, x = lerp(x0, c.x, s); P.push([x, c.y - 4 - 22 * (1 - s) * (1 - k) + 6 * (1 - s) * Math.sin(x * 0.075 - t * 9)]); } band(q, P, i => 0.8 + 2.4 * i / N, i => Math.sin(P[i][0] * 0.075 - t * 9) < -0.35);
    },
    // the hit it takes: the bow springs open behind it, two wide loops one can see through and two tails blown back, and closes again
    lgTake(q, e, u, dt, t) {
      const c = LgFx.body(e.v), A = e.v.art, calm = rd2Calm(), g = easeOut(clamp(dt / 0.09, 0, 1)) * (1 + (calm ? 0 : 0.16 * Math.sin(Math.PI * clamp(dt / 0.2, 0, 1)))), out = smooth(clamp((dt - 0.2) / 0.28, 0, 1)), k = (calm ? 2.4 : 3.2) * clamp(Math.max((A.tall || 44) / 54, (A.wide || 24) / 34), 1, 1.5) * g * (1 - out); if (k < 0.4) return;
      const Y = c.y - 3, N = 16;
      for (const [a, L] of [[-0.62, 15], [0.42, 13]]) { const P = []; for (let i = 0; i <= 9; i++) { const s = i / 9, r = L * k * s, w = calm ? 0 : 1.5 * k * s * Math.sin(t * 20 - s * 5 + a * 4); P.push([c.x - Math.cos(a) * r - Math.sin(a) * w, Y + Math.sin(a) * r + Math.cos(a) * w]); } band(q, P, i => k * (0.45 + 0.05 * i), i => i > 3 && i < 7); }
      for (const sd of [-1, 1]) { const P = []; for (let i = 0; i <= N; i++) { const s = i / N, r = 12.5 * k * Math.pow(Math.sin(Math.PI * s), 0.75), a = -0.36 + (s - 0.5) * 1.35; P.push([c.x + sd * Math.cos(a) * r - 0.08 * r, Y + Math.sin(a) * r]); } band(q, P, i => k * (0.4 + 0.72 * Math.sin(Math.PI * i / N)), i => i > 9); }
    },
  });
  Object.assign(SOUNDS, {
    lgTie(S, t) { S.swish(t, { dur: 0.22, f0: 900, fp: 2600, f1: 1500, q: 1.1, gain: 0.16, peak: 0.6 }); S.tone(t + 0.22, 0.16, { type: 'triangle', f0: 660, f1: 660, gain: 0.12, attack: 0.01, air: 0.4 }); S.tone(t + 0.31, 0.3, { type: 'triangle', f0: 880, f1: 880, gain: 0.12, attack: 0.01, air: 0.5 }); },          // cloth drawn through, and tied: two notes up
    lgRun(S, t) { for (let i = 0; i < 6; i++) { S.thump(t + i * 0.13, { f0: 150 - i * 8, f1: 70, dur: 0.05, gain: 0.16 * (1 - i * 0.13) }); S.burst(t + i * 0.13, { dur: 0.04, f: 900, f1: 500, q: 0.8, gain: 0.06 * (1 - i * 0.13) }); } },          // quick feet, going away
    lgBack(S, t) { S.swish(t, { dur: 0.14, f0: 500, fp: 2200, f1: 700, q: 0.8, gain: 0.24, peak: 0.4 }); S.thump(t + 0.03, { f0: 170, f1: 52, dur: 0.2, gain: 0.36 }); S.tone(t + 0.1, 0.2, { type: 'triangle', f0: 880, f1: 880, gain: 0.12, attack: 0.01, air: 0.5 }); S.tone(t + 0.2, 0.4, { type: 'triangle', f0: 1320, f1: 1320, gain: 0.1, attack: 0.01, air: 0.5 }); },          // it is suddenly there, and the same two notes answer
  });
  // ---- the menu: a row under More while one can be let go, then the aim shows which. The bow sits by More and over each of them until then
  const M = Menu, ro = M.rows, cf = M.confirm, ca = M.can, wn = M.whyNot, pr = M.prompt, fo = M.foes, pd = M.previewDelay, LgMove = { name: 'Let go', letGo: true, ranged: true, cost: 0, kind: 'item', blows: [], hint: 'It leaves the fight and counts as defeated. The turn is not used.' };
  const mine = m => m.mode === 'target' && m.pick && m.pick.move === LgMove;
  M.rows = function () { const L = ro.apply(this, arguments); if (this.mode === 'more') { const n = lgList(App.F).length; if (n) L.splice(L.findIndex(r => r.id === 'swap') + 1, 0, { id: 'letGo', label: 'Let go', note: 'NO TURN USED' }); } return L; };
  M.can = function (c) { return c && c.id === 'letGo' ? lgList(App.F).length > 0 : ca.apply(this, arguments); };
  M.whyNot = function (c) { return c && c.id === 'letGo' ? null : wn.apply(this, arguments); };
  M.foes = function () { return mine(this) ? lgList(App.F).sort((a, b) => a.x - b.x || a.y - b.y) : fo.apply(this, arguments); };
  M.previewDelay = function () { return mine(this) ? undefined : pd.apply(this, arguments); };
  M.confirm = function () {
    const c = this.mode && this.mode !== 'target' && this.mode !== 'analyze' ? this.cur() : null; if (!c || c.id !== 'letGo') return cf.apply(this, arguments);
    this.flashR = this.selRect ? { r: this.selRect.slice(), t: UIA.now() } : null; if (!this.can(c)) { Sfx.play('deny'); this.denyT = UIA.now(); return; }
    this.pick = { from: 'more', move: LgMove, choice: { cmd: 'letGo' } }; this.mode = 'target'; this.tIndex = 0; Sfx.play('ui');
  };
  if (pr) M.prompt = function () {
    const c = this.mode && this.mode !== 'target' && this.mode !== 'analyze' ? this.cur() : null; if (c && c.id === 'letGo') return LgMove.hint;
    const r = pr.apply(this, arguments); return c && c.id === 'more' && this.mode === 'main' && typeof r === 'string' && lgList(App.F).length ? r.replace(/^More: /, 'More: Let go, ') : r;
  };
  const md = M.draw; M.draw = function (t) {
    const r = md.apply(this, arguments), F = App.F; if (!F || F.phase !== 'menu' || !this.mode || !F.mods.letGo) return r; const E = lgList(F); if (!E.length) return r;
    const g = UI.g, by = rd2Calm() ? 0 : Math.round(1.5 * Math.sin(t * 4)); if (this.mode === 'main') { const i = this.rows().findIndex(q => q.id === 'more'), C = i >= 0 && this.cells()[i]; if (C) bow(g, C[0] + C[2] - 13, C[1] + 5 + by * 0.5, t, 0.8, 0, 0, true); }
    for (const u of E) { const H = this.nameHits.find(q => q[0] === u); if (H) bow(g, H[1] + H[3] - 5, H[2] + 1 + by, t, 0.9, 0, 0, true); }
    return r;
  };
}

// ================================================================ WANTED POSTER
// F.wp = { u: the enemy, way, gold, done: null | true | false }, picked on the fight's first step from dice of its own, so a reload names the same
// one. Only what this party can do is asked for. The gold comes with the rest of the fight's reward.
Object.assign(FIGHT_MODS, { wanted: 0 }); PARTY_MODS.push('wanted');
// way: [the word on the little sign, the words after "Defeat it", those on the two lines of the poster]
const WP_WAY = { ult: ['ULTIMATE', 'with an ultimate', 'with', 'an ultimate'], counter: ['COUNTER', 'with a counter', 'with', 'a counter'], crit: ['CRITICAL', 'with a critical hit', 'with', 'a critical hit'], broken: ['BROKEN', 'while it is broken', 'while', 'it is broken'], follow: ['FOLLOW-UP', 'with a follow-up', 'with', 'a follow-up'], last: ['LAST', 'last of all', '', 'last of all'], first: ['FIRST', 'first of all', '', 'first of all'] };
const wpPay = n => Run.bonusGold ? Run.bonusGold(n) : Run.owns('goldTooth') ? n * 2 : n;          // (Gold Tooth doubles it)
const wpGold = area => 25 + 2 * ((area || 1) - 1);
const wpSay = W => 'Defeat it ' + WP_WAY[W.way][1] + '.';
const wpRest = (F, W) => W.rest;          // (those it stood with at the start: one that is called in later changes nothing)
const wpPick = F => {
  if (!F.mods.wanted || F.script || F.nobFake || F.drill) return null; const E = F.units.filter(u => u.side === 'enemy' && !u.down && !u.passive && !(KITS[u.kind] || {}).passive); if (E.some(u => enemyTurnTier(u) === 'boss')) return null;
  const L = E.filter(u => !u.off && !u.minHp && !(KITS[u.kind] || {}).yields && !u.slips && !(typeof RW_KINDS !== 'undefined' && RW_KINDS[u.kind])); if (!L.length) return null;
  const r = makeRng((F.seed * 31 + 0x5a17) >>> 0), u = L[Math.floor(r() * L.length)], H = F.units.filter(h => h.side === 'hero' && !h.down), P = F.mods, own = k => H.some(h => h.mods && h.mods[k]), W = [];
  if (F.odOn && H.some(h => KITS[h.kind].ult && h.od >= OD_MAX * 0.5)) W.push('ult');
  if (!P.ironWill && H.some(h => KITS[h.kind].counter || KITS[h.kind].counterMag)) W.push('counter');
  if (H.some(h => h.markMax || h.steadyMax || critChance(h, true) >= 0.4)) W.push('crit');          // (someone who can make sure of one: Marks, a full gauge, or a high chance)
  if (u.stagMax) W.push('broken');
  if (P.fuAll || FU_KEYS.concat(typeof FU_WORN !== 'undefined' ? FU_WORN : []).some(own)) W.push('follow');
  if (E.length > 1) W.push('last', 'first'); if (!W.length) return null;
  return { u, rest: E.filter(q => q !== u), way: W[Math.floor(r() * W.length)], gold: wpGold(F.def.area), done: null, can: W };
};
const wpOpen = F => (F && F.wp && F.wp.u && F.wp.done == null && !F.over ? F.wp : null);
const wpKeep = (F, u) => { const W = wpOpen(F); return !!W && (u === W.u || W.way === 'first'); };          // (One Good Turn, for the auto fighter: who is not let go)
{
  const mf = makeFight; makeFight = function () {
    const F = mf.apply(this, arguments); if (!F.mods.wanted) return F; const st = F.step;
    F.step = function () {
      const W = F.wp || (F.wp = wpPick(F) || {}); if (!W.u || W.done != null) return st.apply(this, arguments);
      W.by = null; W.was = wpRest(F, W).filter(q => q.down).length; const r = st.apply(this, arguments); wpJudge(F, W); return r;
    };
    return F;
  };
  const wpJudge = (F, W) => {
    const R = wpRest(F, W), end = (ok) => { W.done = ok; W.doneT = F.t; if (ok) fightBoon(F, null, 'wanted'); fightEmit(F, 'boonRise', { unit: W.u, kind: 'wpDone', ok }); };
    if (!W.u.down) { if (W.way === 'first' && R.some(q => q.down) || F.over) end(false); return; }
    const B = W.by || {}, ok = !W.u.letGo && !W.u.fled && { ult: B.ult, counter: B.counter, crit: B.crit, broken: W.u.fellBroken, follow: B.follow, first: !W.was, last: !R.some(q => !q.down) }[W.way]; end(!!ok);
  };
  const R0 = fightResolve; fightResolve = function (F, a) {
    const W = wpOpen(F), up = W && !W.u.down, r = R0.apply(this, arguments); if (!up || !W.u.down || W.by) return r;          // (by: a follow-up in here has it)
    let e = null; for (let i = F.events.length - 1; i >= 0 && !e; i--) if (F.events[i].type === 'land' && F.events[i].act === a) e = F.events[i]; const mine = a.actor.side === 'hero';
    W.by = { ult: mine && !!a.move.ult, crit: mine && !!(e && e.crit), counter: !mine && !!(e && e.counter > 0) }; return r;
  };
  const H0 = followHit; followHit = function (F) { const W = wpOpen(F), up = W && !W.u.down, r = H0.apply(this, arguments); if (up && W.u.down) { let e = null; for (let i = F.events.length - 1; i >= 0 && !e; i--) if (F.events[i].type === 'follow') e = F.events[i]; W.by = { follow: true, crit: !!(e && e.crit) }; } return r; };
  if (typeof Run !== 'undefined' && Run.afterFight) { const A0 = Run.afterFight; Run.afterFight = function (F) {
    const r = A0.apply(this, arguments), s = this.s, g = F && F.over === 'won' && F.wp && F.wp.done === true ? wpPay(F.wp.gold) : 0;
    if (g && s && !s.result && !F.wp.paid) { F.wp.paid = true; s.gold += g; if (typeof RunUI !== 'undefined' && RunUI.reward && (RunUI.mode === 'reward' || s.afterCut !== undefined)) RunUI.reward.gold = (RunUI.reward.gold || 0) + g; }
    return r;
  }; }
  // the auto fighter goes for it first, or leaves it for later, when that is all that is asked
  if (typeof autoOptions === 'function') { const O0 = autoOptions; autoOptions = function (F) {
    const L = O0.apply(this, arguments), W = wpOpen(F); if (!W || (W.way !== 'first' && W.way !== 'last') || !wpRest(F, W).some(q => !q.down)) return L;
    for (const o of L) if (o.target === W.u.id && o.cmd !== 'letGo') o.v *= W.way === 'first' ? 1.3 : 0.7; return L.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0));
  }; }
}
Object.assign(BOONS, {
  wantedPoster: { party: true, tier: 1, set: true, name: 'Wanted Poster', mod: { wanted: 1 },
    get text() { const s = rd2Run(), g = wpGold(s && typeof areaOf === 'function' ? areaOf(s) : 1); return 'Each normal or elite fight names one enemy and one way to defeat it. Doing so gives ' + (s ? wpPay(g) : g) + ' gold.'; } },
});
// a sheet of paper on a nail, a face on it and a red stamp
RD2_ICON('wantedPoster', [
  '......ss.......', '..NnnnSSnnnnN..', '..nnnnnnnnnnn..', '..nBBnBnBnBBn..', '..nnnnnnnnnnn..', '..ncccccccccn..', '..nccBBBBBccn..', '..ncBBBBBBBcn..',
  '..ncBbkBkbBcn..', '..nccbbbbbccn..', '..ncBBBBBBBcn..', '..nnnnnnnrrrn..', '..nBBBnnrrnrr..', '..nnnnnnnrrrN..', '...NnnnNnnN....']);

// ---------------------------------------------------------------- what it looks like
if (typeof BoonPop !== 'undefined' && typeof STATUS_ART !== 'undefined') {
  STATUS_ART.rdWanted = { pal: { k: '#3a2014', p: '#f0dcae', d: '#c8a870', r: '#d8342c', n: '#dfe6f0' }, rows: ['...n...', 'ppppppp', 'pkkkkkp', 'pppppdp', 'pkkkkpp', 'ppprrrp', 'pdpppdp'] };
  const WP = { W: 78, H: 112, X: 353, Y: 38, in: 0.45, go: 2.75, fly: 0.32, sx: 108, sy: 20 }, PAPER = ['#f6e8c2', '#e6cf9c', '#c9a86e', '#9a7446', '#5e3d24', '#2e1a12'], RED = ['#ffb09a', '#e0402e', '#a01c1c', '#5a0c14'];
  const WpFx = {
    // the poster once drawn: the sheet, the words on it, and the face of the one it names in the paper's own browns
    sheet(W) {
      if (W.pic) return W.pic; const c = document.createElement('canvas'); c.width = WP.W; c.height = WP.H; const g0 = UI.g, g = UI.g = c.getContext('2d');
      try {
        const cut = x => 2 + Math.round(3 * hash2(x >> 2, W.u.id, 5) + 1.5 * hash2(x, 3, 6));          // (torn along the bottom)
        for (let x = 0; x < WP.W; x++) { const top = hash2(x >> 3, 1, 7) > 0.6 ? 1 : 0, h = WP.H - cut(x) - top; g.fillStyle = PAPER[3]; g.fillRect(x, top, 1, h); if (x > 0 && x < WP.W - 1) { g.fillStyle = PAPER[1]; g.fillRect(x, top + 1, 1, h - 2); } }
        for (let y = 1; y < WP.H - 6; y++) for (let x = 1; x < WP.W - 1; x++) { const e = Math.min(x, WP.W - 1 - x, y, WP.H - 6 - y), n = hash2(x >> 1, y >> 1, 9); if (e < 5 && bayer(x, y) < 0.5 - e * 0.1) { g.fillStyle = PAPER[2]; g.fillRect(x, y, 1, 1); } else if (e > 6 && n > 0.9) { g.fillStyle = PAPER[0]; g.fillRect(x, y, 1, 1); } }
        g.fillStyle = PAPER[2]; g.fillRect(2, 60, WP.W - 4, 1); g.fillStyle = PAPER[0]; g.fillRect(2, 61, WP.W - 4, 1);          // (a fold)
        { const T = bigText('WANTED', 2, PAPER[5], { font: 'S' }); txt(g, 'WANTED', Math.round((WP.W - T.tw) / 2), 9, 2, PAPER[5], { font: 'S' }); }
        // the face
        const fw = 60, fh = 42, fx = (WP.W - fw) >> 1, fy = 27, q = document.createElement('canvas'); q.width = 60; q.height = 60; const Q = q.getContext('2d'); try { this.figure(W.u, Q, fw, fh); } catch (e) {}
        g.fillStyle = PAPER[4]; g.fillRect(fx - 2, fy - 2, fw + 4, fh + 4); g.fillStyle = PAPER[0]; g.fillRect(fx, fy, fw, fh); g.fillStyle = PAPER[1]; for (let y = 0; y < fh; y += 3) g.fillRect(fx, fy + y, fw, 1);
        try { const D = Q.getImageData(0, 0, 60, fh), d = D.data, on = (x, y) => x >= 0 && y >= 0 && x < fw && y < fh && d[(y * 60 + x) * 4 + 3] > 90; let lo = 255, hi = 0; const L = i => d[i] * 0.3 + d[i + 1] * 0.5 + d[i + 2] * 0.2; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 90) { const l = L(i); lo = Math.min(lo, l); hi = Math.max(hi, l); }
          for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { if (!on(x, y)) { if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) { g.fillStyle = PAPER[5]; g.fillRect(fx + x, fy + y, 1, 1); } continue; } const l = Math.pow((L((y * 60 + x) * 4) - lo) / Math.max(1, hi - lo), 0.75), k = l * 4 + (bayer(x, y) - 0.5) * 0.8; g.fillStyle = PAPER[clamp(5 - Math.round(k), 1, 5)]; g.fillRect(fx + x, fy + y, 1, 1); } } catch (e) { g.drawImage(q, 0, 0, fw, fh, fx, fy, fw, fh); }
        const nm = fightName(W.u).replace(/^THE /, ''), o = { color: PAPER[5], align: 'center' }, w = nm.toUpperCase().split(' '); let L = [w.join(' ')]; if (uiTextW(L[0]) > WP.W - 6 && w.length > 1) { let k = 1, best = 1e9; for (let i = 1; i < w.length; i++) { const m = Math.max(uiTextW(w.slice(0, i).join(' ')), uiTextW(w.slice(i).join(' '))); if (m < best) { best = m; k = i; } } L = [w.slice(0, k).join(' '), w.slice(k).join(' ')]; }
        const two = L.length > 1; L.forEach((q, i) => uiText(q, WP.W / 2, two ? 78 + i * 8 : 81, o)); uiText(('Defeat it ' + WP_WAY[W.way][2]).trim(), WP.W / 2, two ? 94 : 91, { color: PAPER[4], align: 'center' }); uiText(WP_WAY[W.way][3], WP.W / 2, two ? 102 : 100, { color: RED[2], align: 'center' });
      } finally { UI.g = g0; } return (W.pic = c);
    },
    // all of it, as it stands, made to fit; what is much bigger than the sheet is shown from its head down
    figure(u, Q, w, h) {
      const v = View.F && View.F.wp && View.F.wp.u === u ? View.of(u) : null, st = v && v.st && v.st.c && v.st.w > 8 ? v.st : Portraits.of(u), A = ART[KITS[u.kind].art], D = st.c.getContext('2d').getImageData(0, 0, st.w, st.h).data; let x0 = st.w, x1 = 0, y0 = st.h, y1 = 0; for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) if (D[(y * st.w + x) * 4 + 3] > 90) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 <= x0) return; const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = Math.max(Math.min(1, (w - 4) / bw, (h - 2) / bh), 0.5), f = A.face || { x: 0, y: -30 }, cw = Math.min(bw, (w - 2) / k), ch = Math.min(bh, (h - 1) / k), cx = clamp(f.x - st.ox - cw / 2, x0, x1 + 1 - cw), cy = clamp(f.y - st.oy - ch * 0.4, y0, y1 + 1 - ch);
      Q.imageSmoothingEnabled = k < 1; Q.imageSmoothingQuality = 'high'; Q.drawImage(st.c, cx, cy, cw, ch, Math.round((w - cw * k) / 2), Math.round(h - ch * k), Math.round(cw * k), Math.round(ch * k));
    },
    nail(g, x, y) { g.fillStyle = '#1c1420'; g.fillRect(x - 3, y - 3, 7, 7); g.fillStyle = '#8894a8'; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = '#dfe6f0'; g.fillRect(x - 2, y - 2, 3, 2); },
    // the stamp that comes down on it: a red frame at a slant, PAID in it
    stamp(g, k, a) {
      g.save(); g.translate(WP.W / 2, 51); g.rotate(-0.24); g.scale(k, k); g.globalAlpha = a; g.fillStyle = RED[2]; g.fillRect(-35, -15, 70, 30); g.fillStyle = PAPER[1]; g.fillRect(-32, -12, 64, 24); g.fillStyle = RED[1]; g.fillRect(-31, -11, 62, 22); g.fillStyle = PAPER[1]; g.fillRect(-29, -9, 58, 18);
      const T = bigText('PAID', 2, RED[1]); txt(g, 'PAID', -Math.round(T.tw / 2), -7, 2, RED[1]); g.restore();
    },
    big(W, x, y, ang, k, o = {}) { const g = UI.g; g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x + WP.W / 2 * k), Math.round(y)); g.rotate(ang); g.scale(k, k); g.globalAlpha = 0.45; g.fillStyle = '#0c060a'; g.fillRect(-WP.W / 2 + 4, 5, WP.W, WP.H - 6); g.globalAlpha = 1; g.translate(-WP.W / 2, 0); g.drawImage(this.sheet(W), 0, 0); if (o.gold) { g.fillStyle = PAPER[1]; g.fillRect(4, 83, WP.W - 8, 20); const s = '+' + o.gold, T = bigText(s, 2, PAPER[5], { font: 'S' }), x0 = Math.round((WP.W - T.tw - 14) / 2); txt(g, s, x0, 86, 2, PAPER[5], { font: 'S' }); const X = x0 + T.tw + 4; for (const [r, c] of [[5, PAPER[5]], [4, '#d89020'], [3, '#ffd050']]) for (let j = -r; j <= r; j++) { const h = Math.floor(Math.sqrt(r * r - j * j + r * 0.8)); g.fillStyle = c; g.fillRect(X + 5 - h, 93 + j, h * 2 + 1, 1); } g.fillStyle = '#fff4c0'; g.fillRect(X + 3, 91, 2, 2); g.fillStyle = '#a86410'; g.fillRect(X + 6, 92, 1, 4); } if (o.stamp) this.stamp(g, o.stamp, o.stampA == null ? 1 : o.stampA); g.restore(); this.nail(g, Math.round(x + WP.W / 2 * k), Math.round(y + 4 * k)); },
    draw(F) {
      const W = F.wp; if (!W || !W.u || App.noHud) return; const t = F.t, calm = rd2Calm(), t0 = W.showT == null ? (W.showT = Math.max(t, WP.in)) : W.showT, a = t - t0;
      if (!W.snd) { W.snd = 1; Sfx.play('wpDrop', Math.max(0, t0 - t)); }
      const fall = clamp(a / 0.2, 0, 1), swing = calm ? 0 : 0.13 * Math.exp(-Math.max(0, a - 0.2) * 5) * Math.sin(Math.max(0, a - 0.2) * 17), z = clamp((a - WP.go) / WP.fly, 0, 1);
      if (W.done == null && a >= 0 && z < 1) { const e = smooth(z), k = lerp(1, 0.2, e); this.big(W, lerp(WP.X, WP.sx, e), calm ? WP.Y : lerp(lerp(-130, WP.Y, fall * fall), WP.sy, e), swing * (1 - e), k); if (z > 0 && !W.snd2) { W.snd2 = 1; Sfx.play('wpAway'); } return; }
      if (W.done === true) {          // done: it comes back up, the stamp comes down on it, and it is gone with the gold
        if (W.payT == null) { const A = F.act; if (A && !A.done && (A.move.ult || A.move.scene || A.move.pair) && A.actor.side === 'hero' && t < W.doneT + 6) return; W.payT = Math.max(t, W.doneT + 0.35); } const b = t - W.payT; if (b < 0) return;
        const up = calm ? 1 : easeOut(clamp(b / 0.16, 0, 1)), hit = b - 0.3, out = clamp((b - 1.55) / 0.28, 0, 1); if (out >= 1) return; if (!W.snd3 && b > 0.12) { W.snd3 = 1; Sfx.play('wpPaid', Math.max(0, 0.3 - b)); }
        const jolt = calm || hit < 0 ? 0 : 0.05 * Math.exp(-hit * 12) * Math.cos(hit * 60), k = lerp(0.3, 1, up); this.big(W, lerp(WP.sx, WP.X, up), lerp(WP.sy, WP.Y, up) - 170 * out * out, jolt, k, { stamp: hit < -0.08 ? 0 : hit < 0 ? 1 + (-hit / 0.08) * 0.8 : 1, stampA: hit < 0 ? 0.75 : 1, gold: hit > 0.1 ? Run.s ? wpPay(W.gold) : W.gold : 0 });
      }
    },
    // the little sign beside the boons, for the rest of the fight. Not done: it is torn across, and the lower half drops
    small(W) {
      if (W.mini) return W.mini; const c = document.createElement('canvas'); c.width = 19; c.height = 24; const g = c.getContext('2d'); g.fillStyle = '#1c1014'; g.fillRect(0, 0, 19, 24); g.fillStyle = PAPER[1]; g.fillRect(1, 1, 17, 22); g.fillStyle = PAPER[2]; g.fillRect(17, 2, 1, 21); g.fillRect(2, 22, 16, 1);
      g.fillStyle = PAPER[5]; g.fillRect(4, 4, 11, 2); g.fillStyle = PAPER[3]; g.fillRect(4, 8, 11, 8); g.drawImage(this.sheet(W), 9, 27, 60, 42, 4, 8, 11, 8); g.fillStyle = PAPER[4]; g.fillRect(4, 18, 11, 1); g.fillRect(6, 20, 7, 1); return (W.mini = c);
    },
    sign(F, off) {
      const W = F.wp; if (!W || !W.u || W.showT == null || F.t < W.showT + WP.go + WP.fly) { if (!(W && W.u && W.done != null && W.showT != null)) return; } if (W.done === true) return;
      const x = WP.sx, y = WP.sy, g = UI.g, late = W.done === false ? F.t - W.doneT : 0; if (late > 2.4) return; if (W.done === false && !W.snd4) { W.snd4 = 1; Sfx.play('wpTear'); }
      const c = this.small(W);
      if (W.done === false) {
        const calm = rd2Calm(), k = clamp((late - 0.12) / 0.7, 0, 1), end = 1 - clamp((late - 1.8) / 0.6, 0, 1), rip = i => 11 + [0, 2, 1, 3, 1, 0, 2, 3, 1, 2, 0, 1, 3, 2, 0, 1, 2, 3, 1][i], a0 = g.globalAlpha;          // (torn along a ragged line)
        g.globalAlpha = a0 * end; for (let i = 0; i < 19; i++) { g.drawImage(c, i, 0, 1, rip(i), x - 1 + i, y - 1, 1, rip(i)); g.fillStyle = PAPER[0]; g.fillRect(x - 1 + i, y - 2 + rip(i), 1, 1); }
        if (k < 1) { g.save(); g.globalAlpha = a0 * (1 - k); g.translate(x + 8 - (calm ? 0 : 5 * k), y + 17 + (calm ? 3 : 34) * k * k + (late > 0.05 ? 1 : 0)); g.rotate(calm ? 0 : -0.5 * k); for (let i = 0; i < 19; i++) g.drawImage(c, i, rip(i), 1, 24 - rip(i), i - 9, rip(i) - 18, 1, 24 - rip(i)); g.restore(); }
        g.fillStyle = '#dfe6f0'; g.fillRect(x + 7, y - 1, 3, 2); uiText('WANTED', x + 21, y + 9, { color: '#b8a8a0', edge: 'line' }); uiText('NOT PAID', x + 21, y + 20, { color: '#b8a8a0', edge: 'line' }); g.globalAlpha = a0; return;
      }
      g.drawImage(c, x - 1, y - 1); g.fillStyle = '#dfe6f0'; g.fillRect(x + 7, y - 1, 3, 2);
      uiText('WANTED', x + 21, y + 9, { color: PAPER[1], edge: 'line' }); uiText(WP_WAY[W.way][0], x + 21, y + 20, { color: '#ff8a6a', edge: 'line' });
      Tips.add(x - 1, y + off - 2, 78, 26, 'WANTED: ' + fightName(W.u).replace(/^THE /, '').toUpperCase(), wpSay(W) + ' Reward: ' + (Run.s ? wpPay(W.gold) : W.gold) + ' gold.');
    },
  };
  const d0 = BoonPop.draw; BoonPop.draw = function () { const r = d0.apply(this, arguments), F = View.F; if (F && F.wp && F.wp.u && F === App.F) WpFx.draw(F); return r; };
  const w0 = BoonPop.row; BoonPop.row = function (off) { const r = w0.apply(this, arguments), F = App.F; if (F && F.wp && F.wp.u) WpFx.sign(F, off || 0); return r; };
  // on the enemy itself: a sheet among its effects, to point at, and to read under Analyze
  const us0 = unitStatuses; unitStatuses = function (F, u) { const L = us0.apply(this, arguments), W = wpOpen(F); if (W && W.u === u && !u.down) L.push({ id: 'rdWanted', icon: 'rdWanted', n: 0, name: 'Wanted', desc: wpSay(W) + ' Reward: ' + (Run.s ? wpPay(W.gold) : W.gold) + ' gold.' }); return L; };
  if (typeof Tips !== 'undefined') { const ta0 = Tips.add; Tips.add = function (x, y, w, h, title, body, gid, left) { return ta0.call(this, x, y, w, h, title, body, gid === 'rdWanted' ? null : gid, left); }; }
  const ev0 = BoonPop.event; BoonPop.event = function (V, e) { if (e.type === 'boonRise' && e.kind === 'wpDone') return; return ev0.apply(this, arguments); };
  // the win waits for the stamp
  const f0 = View.fallsLeft; View.fallsLeft = function () { const r = f0.apply(this, arguments), F = this.F, W = F && F.wp; return F && F.over && W && W.done === true && W.showT != null ? Math.max(r, (W.payT != null ? W.payT : W.doneT + 0.35) + 1.7 - (this.overSeen == null ? F.t : this.overSeen)) : r; };
  Object.assign(SOUNDS, {
    wpDrop(S, t) { S.swish(t, { dur: 0.2, f0: 2600, fp: 1500, f1: 700, q: 0.8, gain: 0.13, peak: 0.7 }); S.thump(t + 0.2, { f0: 240, f1: 110, dur: 0.07, gain: 0.3 }); S.burst(t + 0.2, { dur: 0.03, f: 3000, f1: 1800, q: 1.4, gain: 0.16 }); S.burst(t + 0.3, { dur: 0.12, f: 2200, f1: 1400, q: 0.6, gain: 0.05 }); },          // paper comes down, one knock of a hammer, the paper settles
    wpAway(S, t) { S.swish(t, { dur: 0.24, f0: 900, fp: 2200, f1: 1600, q: 1, gain: 0.1, peak: 0.4 }); },          // and is taken down
    wpPaid(S, t) { S.thump(t, { f0: 130, f1: 48, dur: 0.16, gain: 0.5 }); S.burst(t, { dur: 0.05, f: 1400, f1: 500, q: 0.7, gain: 0.26 }); for (let i = 0; i < 4; i++) S.ring(t + 0.14 + i * 0.055, { f: 2300 + 340 * ((i * 3) % 4), dur: 0.22, gain: 0.05 }); },          // the stamp comes down, and coins are counted out
    wpTear(S, t) { for (let i = 0; i < 6; i++) S.burst(t + i * 0.028, { dur: 0.035, f: 3400 - i * 260, f1: 2400 - i * 200, q: 1.1, gain: 0.26 }); },          // paper torn across
  });
}

// ================================================================ LIGHTS OUT (a boss boon: a gain and a cost)
Object.assign(FIGHT_MODS, { lightsOut: 0 }); PARTY_MODS.push('lightsOut');
{
  const s0 = fightStart; fightStart = function (F, actor) { const r = s0.apply(this, arguments); if (F.mods.lightsOut && actor && actor.side === 'enemy' && !F.loSaid && F.act && F.act.blows && F.act.blows.length) { F.loSaid = true; fightBoon(F, null, 'lightsOut'); } return r; };          // (named once a fight, when it first goes dark)
  const gain = 'Attacks and skills deal 35% more damage.', cost = 'The stage goes dark during enemy attacks.';
  Object.assign(BOONS, { lightsOut: { party: true, tier: 4, set: true, pact: true, name: 'Blackout', gain, cost, text: gain + ' The cost: ' + cost.charAt(0).toLowerCase() + cost.slice(1), mod: { glassMul: 1.35, lightsOut: 1 } } });
}
// a candle just put out: the wick still red, a thread of smoke
RD2_ICON('lightsOut', [
  '......s........', '.......S.......', '.......SS......', '......SS.......', '.....SS........', '......S........', '.......f.......', '.......b.......',
  '.....NnnnN.....', '.....nnnNN.....', '.....nNnNN.....', '.....nnnNN.....', '..gyyyyyyyyyg..', '...gggyyyggg...', '....bbgggbb....']);

if (typeof View !== 'undefined' && typeof Lens !== 'undefined') {
  const LO = { deep: 0.9, big: 0.55, part: 0.7, down: 0.34, up: 0.55, free: 0.2, hold: 0.25, pool: 0.22, R: 56 };          // (how dark: for an attack, and for an enemy's grand move, which has a picture of its own to show; seconds to go dark, to come back, and for a counter; to stay dark after the last hit, for a pool of light to open)
  const LoFx = {
    k: 0, F: null, t: 0, P: new Map(), shot: null, front: false, glow: false,
    // dark from the start of an enemy's attack to its last hit. A counter brings the light back at once; another enemy's turn next keeps it dark
    want(F, t) {
      const a = F.act; if (!F.mods.lightsOut || F.over) return 0; const own = b => b.move.name === 'Lights Out', big = b => b.move.ult || b.move.signature;
      if (a && !a.done && a.actor.side === 'enemy' && a.blows.length && a.bi < a.blows.length) { this.last = a; this.lastT = t; this.next = null; return own(a) ? 0 : big(a) ? LO.big : this.thin(a, t) || LO.deep; }
      const L = this.last; if (!L || L.loFree || a && a !== L) return 0; if (t - this.lastT < LO.hold) return big(L) ? LO.big : L.loThin || LO.deep;
      if (this.next == null) { let n = null; try { n = F.forecast(2)[F.act ? 1 : 0]; } catch (e) {} this.next = n && n.side === 'enemy' && t - this.lastT < 3 ? 1 : 0; } return this.next && t - this.lastT < 3 && !own(L) ? LO.deep : 0;
    },
    step(V, t) {
      const F = V.F; if (this.F !== F) { this.F = F; this.k = 0; this.P.clear(); this.last = null; this.t = t; } const dt = clamp(t - this.t, 0, 0.1), w = this.want(F, t), slow = rd2Calm() ? 1.7 : 1; this.t = t;
      if (w > this.k) { if (!this.k) Sfx.play('loOff'); this.k = Math.min(w, this.k + dt * LO.deep / (LO.down * slow)); } else this.k = Math.max(w, this.k - dt * LO.deep / ((this.last && this.last.loFree ? LO.free : LO.up) * slow));
      const a = F.act, on = new Set(); if (a && a.actor.side === 'enemy' && a.blows.length) { on.add(V.goingFor(a)); for (let i = a.bi; i < a.blows.length; i++) { const b = a.blows[i]; if (b.L - t < 0.8) on.add(b.tgt || a.target); } } else if (this.next) for (const q of this.P.keys()) on.add(q);
      for (const u of on) if (u && !this.P.has(u)) this.P.set(u, 0); for (const [u, p] of this.P) { const q = clamp(p + (on.has(u) ? dt : -dt) / LO.pool, 0, 1); if (!q && !on.has(u)) this.P.delete(u); else this.P.set(u, q); }
    },
    // an attacker that is not on its own sheet now (it is part of a bigger picture, or off the stage) has no edge to light: less dark, for the rest of that attack
    thin(a, t) {
      if (a.loThin === LO.big || t - (a.loAt == null ? -9 : a.loAt) < 0.1) return a.loThin; a.loAt = t; const v = View.of(a.actor), st = v && v.st; if (a.actor.off) return (a.loThin = LO.big); if (a.loThin || !v || !st || !st.c || !st.w) return (a.loThin = LO.part);
      const n = 24, c = this.small || (this.small = Object.assign(document.createElement('canvas'), { width: n, height: n })), q = c.getContext('2d', { willReadFrequently: true }); q.clearRect(0, 0, n, n); q.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, n, n);
      const d = q.getImageData(0, 0, n, n).data; let k = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 90) k++; return (a.loThin = k < 12 ? LO.part : 0);
    },
    // a pool of light, its edge broken into dots
    disc(rx, ry, soft) {
      const key = [rx, ry, soft].join(), C = this.discs || (this.discs = {}); if (C[key]) return C[key]; const c = document.createElement('canvas'); c.width = rx * 2; c.height = ry * 2; const g = c.getContext('2d'), I = g.createImageData(rx * 2, ry * 2);
      for (let y = 0; y < ry * 2; y++) for (let x = 0; x < rx * 2; x++) { const d = Math.hypot((x + 0.5 - rx) / rx, (y + 0.5 - ry) / ry), v = clamp((1 - d) / soft, 0, 1), n = Math.floor(v * 5 + bayer(x, y)) / 5; const i = (y * rx * 2 + x) * 4; I.data[i] = 255; I.data[i + 1] = 214; I.data[i + 2] = 150; I.data[i + 3] = Math.round(255 * clamp(n, 0, 1)); }
      g.putImageData(I, 0, 0); return (C[key] = c);
    },
    // the brightest of the attacker only: its picture multiplied by itself until nothing but edges and eyes are left, and a thin light along its outline from above (the dark ones would not be seen without it)
    bright(v) {
      const st = v.st; if (!st || !st.c || !st.w) return null; const B = v.loB || (v.loB = { c: document.createElement('canvas') }); if (B.key === v.key && B.w === st.w) return B;
      if (B.c.width !== st.w || B.c.height !== st.h) { B.c.width = st.w; B.c.height = st.h; } const q = B.c.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, st.w, st.h); q.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h);
      q.globalCompositeOperation = 'multiply'; const S = this.sq || (this.sq = document.createElement('canvas')); for (let i = 0; i < 2; i++) { if (S.width < st.w || S.height < st.h) { S.width = Math.max(S.width, st.w); S.height = Math.max(S.height, st.h); } const s = S.getContext('2d'); s.globalCompositeOperation = 'copy'; s.drawImage(B.c, 0, 0); q.drawImage(S, 0, 0, st.w, st.h, 0, 0, st.w, st.h); }
      { const R = this.rim || (this.rim = document.createElement('canvas')); if (R.width < st.w || R.height < st.h) { R.width = Math.max(R.width, st.w); R.height = Math.max(R.height, st.h); } const e = R.getContext('2d'); e.globalCompositeOperation = 'copy'; e.drawImage(st.c, 0, 0, st.w, st.h, 0, 0, st.w, st.h); e.globalCompositeOperation = 'destination-out'; e.drawImage(st.c, 0, 0, st.w, st.h, 0, 1, st.w, st.h); e.globalCompositeOperation = 'source-in'; e.fillStyle = '#aab4e8'; e.fillRect(0, 0, R.width, R.height); q.globalCompositeOperation = 'lighter'; q.drawImage(R, 0, 0, st.w, st.h, 0, 0, st.w, st.h); }
      q.globalCompositeOperation = 'source-over'; return Object.assign(B, { key: v.key, w: st.w, h: st.h, ox: st.ox, oy: st.oy, sc: st.sc });
    },
    draw(V, g, t) {
      const k = this.k; Stage.drawFront(g); this.front = true; Light.glow(g, []); this.glow = true;          // (what stands in front, and the lamps, go dark with the rest)
      Lens.chunky(q => {
        q.globalAlpha = k; q.fillStyle = '#05040d'; q.fillRect(-40, -40, AW + 80, AH + 80); q.globalCompositeOperation = 'destination-out';
        for (const [u, p] of this.P) { const v = V.of(u); if (!v) continue; const e = smooth(p), a = this.disc(LO.R, 44, 0.62), b = this.disc(74, 22, 0.8), y = v.y + Math.min(0, v.lift || 0) * 0.7; q.globalAlpha = e; q.drawImage(a, Math.round(v.x - LO.R), Math.round(y - 22 - 44)); q.globalAlpha = 0.85 * e; q.drawImage(b, Math.round(v.x - 74), Math.round(v.y - 22)); }
        q.globalCompositeOperation = 'source-over';
      });
      const a = this.F.act || this.last, v = a && a.actor.side === 'enemy' && V.of(a.actor), S = this.shot; if (!v || v.alpha <= 0 || v.u.down || v.u.off) return; const kk = k / LO.deep;
      if (S && S.st === v.st) { const B = this.bright(v); if (B) { g.save(); g.globalCompositeOperation = 'lighter'; sprDraw(g, B, S.x, S.y, Object.assign({}, S.o, { shade: 0, rimL: 0, rimR: 0, alpha: (S.o.alpha == null ? 1 : S.o.alpha) * kk })); g.restore(); } }
    },
  };
  View.loFx = LoFx;
  // its name comes up as an enemy move starts: next to the card with that move's name, never on top of it (a boss's bar pushes the card down there)
  if (typeof BoonPop !== 'undefined') { const s1 = BoonPop.spot; BoonPop.spot = function (V, u) {
    const r = s1.apply(this, arguments), p = u ? null : this.pops.find(q => q.id === 'lightsOut'); if (!p) return r; const C = FOE_CARD, d = plateClock() - C.t;
    if (!p.side && d >= 0 && d < 0.1 && Math.abs(r.x - C.x - C.w / 2) < C.w / 2 + 50 && r.y - 28 < C.y + C.h && r.y + 26 > C.y) p.side = C.x >= 110 ? { x: C.x - 48, y: C.y + 24 } : { x: r.x, y: C.y + C.h + 30 };
    return p.side || r;
  }; }
  const sd = sprDraw; sprDraw = function (g, st, x, y, o) { if (LoFx.seek === st) LoFx.shot = { st, x, y, o: o || {} }; return sd.apply(this, arguments); };
  const d0 = View.draw; View.draw = function (g, t) {
    const F = this.F, on = F && F.mods && F.mods.lightsOut; LoFx.front = LoFx.glow = false; if (on) { const a = F.act || LoFx.last, v = a && a.actor.side === 'enemy' && this.of(a.actor); LoFx.seek = v ? v.st : null; LoFx.shot = null; }
    const r = d0.apply(this, arguments); if (on) { LoFx.seek = null; LoFx.step(this, t); if (LoFx.k > 0.01) LoFx.draw(this, g, t); } return r;
  };
  const f0 = Stage.drawFront; Stage.drawFront = function () { if (LoFx.front) { LoFx.front = false; return; } return f0.apply(this, arguments); };
  const g0 = Light.glow; Light.glow = function (g, extra) { if (!LoFx.glow) return g0.apply(this, arguments); LoFx.glow = false; const L = Stage.lanterns, sun = Stage.sun; Stage.lanterns = []; Stage.sun = Object.assign({}, sun, { y: -900 }); try { return g0.call(this, g, extra); } finally { Stage.lanterns = L; Stage.sun = sun; } };
  const on0 = View.on; View.on = function (e) { const r = on0.apply(this, arguments); if (e.type === 'land' && e.counter > 0 && e.act && e.act.actor.side === 'enemy' && this.F && this.F.mods.lightsOut) e.act.loFree = true; return r; };
  Object.assign(SOUNDS, { loOff(S, t) { S.burst(t, { dur: 0.05, f: 900, f1: 500, q: 0.8, gain: 0.14 }); S.noise(t + 0.02, 0.4, { filter: 'lowpass', f0: 1300, f1: 220, gain: 0.13, attack: 0.02 }); } });          // a flame pinched out, quietly
}

// In the Arena there is no road, no gold and no normal enemy: three of the four do nothing there (js/arena-ui.js comes after this file)
if (typeof document !== 'undefined') { const idle = () => { if (typeof AR_IDLE !== 'undefined') for (const id of ['climbingRope', 'wantedPoster', 'oneGoodTurn']) AR_IDLE.add(id); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', idle); else idle(); }
