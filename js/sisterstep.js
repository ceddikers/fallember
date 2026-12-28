'use strict';
// HIS SISTER STEPS IN (docs/plan/71-area-4.md, section 3.1; 2026-12-24). On the far side she walks with the party, and once a fight she takes the turn
// of whoever is up: under More, beside Swap. The player picks one of her seven moves, and her presses are theirs.
//   - She isn't a sixth fighter: no gear, no boons, no levels, and nothing can hit her. She uses Ash's stats and his fire.
//   - Her moves do more the fewer of the party are standing (SS_ALONE for each one down).
//   - First Light takes Ash's ultimate with it: his ring has to be full.
//   - The auto-battle can call her too.
// How it's done: her moves were made for the spars, where she is the enemy (js/foes/sister-moves.js and the files after it). So a small fight of her own
// (S.G) runs beside the real one: her on the right, somebody standing wherever each enemy stands, seen in a mirror. The real fight has an ordinary
// move of whoever's turn it is, with its presses at the moments her blows land, so the damage, the numbers, the boons and the end of the fight are
// the game's own. Every frame: the real fight is drawn, but its fighters are kept back (S.E); then her fight is drawn over it, turned round, with
// those fighters put in at their own place in it, so her night and her lake lie behind them and her cuts in front.
// To try it: tools/film.html?fight=shoreAct&sis=1 (any fight with &sis=1); in the game, any fight of area 4.

const SS_IN = 0.86, SS_OUT = 0.7, SS_ALONE = 0.25, SS_HOME = 292, SS_KINDS = ['hero', 'duelist', 'archer'];
// what each does: k its strength on each enemy it is for (every blow together, shared out as in the spars; a normal attack of Ash's is about 3.6, his ultimate 8.6), all: on every enemy
const SS_MOVES = {
  sisThree:  { k: 9.2, hint: 'Four cuts at one enemy. Watch for the fourth. It hits hardest.', line: 'Three. Maybe four.' },
  sisElbow:  { k: 7.4, push: 0.6, hint: "An elbow, then the blade. Time both hits to delay one enemy's next turn.", line: 'Watch this one.' },
  sisUp:     { k: 7.6, fx: ['vuln', 2], hint: 'Launch one enemy, then slam it down. Time every hit to make it take 30% more damage for 2 turns.', line: "You're coming with me." },
  sisScarf:  { k: 6.6, fx: ['weak', 2], hint: "Slip her scarf over one enemy's eyes. Time the cut to make it deal 30% less damage for 2 turns.", line: "What's that behind you?" },
  sisRoof:   { k: 6, all: true, hint: 'Leap onto one enemy. The impact also hits the 2 nearest enemies.', line: 'Look up!' },
  sisCircle: { k: 5.6, all: true, fx: ['burn', 2], hint: 'Cut through up to 3 enemies. Keep the timing to Burn them for 2 turns.', line: 'Nobody move.' },
  sisLight:  { k: 13, all: true, ult: true, hint: "Spend {hero}'s full ultimate ring to hit up to 3 enemies with her strongest attack.", line: 'Can I borrow the fire?' },
};
const SS_IDS = Object.keys(SS_MOVES);
const SS_DEFS = {};          // (as the menu and the auto-battle know them; each time she comes in, the real one is made to fit: SisStep.start)
for (const id of SS_IDS) { const m = MOVES[id], D = SS_MOVES[id]; SS_DEFS[id] = MOVES['step_' + id] = { name: m.name, who: 'hero', sisStep: id, el: 'fire', ranged: true, noCut: true, all: !!D.all, delay: 1, hint: D.hint, lead: [], blows: [{ at: 1, input: 'press', wt: 10, str: D.k, el: 'fire', keys: [] }], tail: [], end: 2 }; }

const SisStep = {
  on: null, inG: false,
  // is she with them? area 4's roads (not the Yard, not a duel); &sis=1 on the film page
  here() { return !!(window.SIS_WITH || (App.runKind && Run.s && Run.s.act >= 10 && Run.s.act <= 15 && !Run.s.sisAway)); },
  // (2026-12-24) her night, her lake and her morning are painted ahead: one of them each time the doors of a screen change have met, and whatever is left at her first fight (2026-12-26: that was half a second, now about a tenth of it)
  big: [() => slMorn(), () => slMorn(true), () => dnLake(), () => dnFall(), () => dnPaneList(), ...SisNights.big], bigN: 0,
  atDoor() { const s = typeof Run !== 'undefined' && Run.s; if (!this.warm && s && s.act >= 10 && s.act <= 15 && !s.sisAway && this.bigN < this.big.length && typeof slMorn === 'function') this.big[this.bigN++](); },
  // (2026-12-26) and her run is drawn out of sight while they choose, one step of it a picture: eight in the first menu of a fight, then one as each turn opens. The browser is slow with what it hasn't run for a while, and that was all in the picture she comes in on
  ahead(F) {
    if (!F || F.phase !== 'menu' || !F.turn || F.turn.side !== 'hero' || !this.can(F)) return; const n = F.stats.turns, R = this.pre && this.pre.F === F ? this.pre : (this.pre = { F, n, i: 0, st: {}, v: { x: 0, y: 0, lift: 0, u: { id: 9, side: 'enemy', kind: 'sister' } } }); if (R.i > 7 && R.n === n) return;
    const p = poseMix(SIS_POSES.runA, SIS_POSES.runB, R.i % 8 / 7); R.n = n; R.v.x -= 8; ART.sister.draw(p, R.st, { live: ART.sister.live(R.v, p, R.i++ / 60, true, null) });
  },
  can(F) { return !!(F && this.here() && !F.sisUsed && !F.over && F.living('enemy').length); },
  ash(F) { return F.units.find(u => u.kind === 'hero' && u.side === 'hero') || null; },
  alone(F) { return F.units.concat(F.bench || []).filter(u => u.side === 'hero' && u.down).length; },
  ready(F, id) { if (!this.can(F)) return false; const h = this.ash(F); return !SS_MOVES[id].ult || (!!h && fightUltReady(F, h)); },
  // the nearest two besides the one it is for: her moves are made for three at the most
  foes(F, target) { const L = F.living('enemy').slice().sort((p, q) => Math.abs(p.x - target.x) - Math.abs(q.x - target.x) || p.x - q.x); return [target].concat(L.filter(u => u !== target)).slice(0, 3); },

  start(F, id, target) {
    const u = F.turn, D = SS_MOVES[id], E = D.all ? this.foes(F, target) : [target], h = this.ash(F), y = Math.max(...F.living('hero').map(q => q.y), FIGHT_Y) + 1;
    const G = makeFight(Object.assign({}, FIGHTS.sister, { heroes: E.map((e, i) => ({ kind: SS_KINDS[i], x: AW - Math.round(e.x), y: Math.round(e.y) })), bench: undefined, enemies: [{ kind: 'sister', x: AW - SS_HOME, y: Math.min(y + 5, FIGHT_Y + 16) }] }), { seed: (F.seed * 31 + F.n * 7 + 1) >>> 0 });
    for (const q of G.units) { q.hpMax = q.hp = 1e8; q.st.eva = 0; } G.sisStep = true; G.events.length = 0; G.arrive = null; F.sisUsed = true;
    const she = G.units.find(sisIs); G.t = SS_IN; G.n = Math.round(SS_IN / STEP); fightStart(G, she, id, G.units[0]); const a = G.act; G.t = 0; G.n = 0;
    // the real move: a press for each of her blows, on whoever it is for; what comes down on all of them at once is one press
    const sum = a.blows.reduce((n, b) => n + (b.def.str || 0), 0) || 1, M = Object.assign({}, SS_DEFS[id]), real = q => E[G.units.indexOf(q)] || E[0], mul = D.k * (D.all ? E.length : 1) * (1 + SS_ALONE * this.alone(F)) / sum;
    M.blows = a.blows.map((b, i) => { const j = b.def.same ? a.blows.findIndex(q => q.def.day === b.def.day) : -1, o = { at: b.L, input: j >= 0 ? 'auto' : 'press', wt: b.def.wt || 6, str: +((b.def.str || 0.3) * mul).toFixed(3), el: 'fire', wind: -0.2, keys: [] }; if (j >= 0) o.from = j; void i; return o; });
    const last = a.blows[a.blows.length - 1].L, own = a.move.end || 2; M.end = own + SS_OUT; M.all = false; M.hops = !!D.all;          // (each blow has its own enemy, so none of them is for all; she goes on while any stand)
    MOVES['step_' + id] = M; const S = this.on = { F, G, u, id, D, E, she, a, T0: F.t, over: own + last, map: new Map(E.map((e, i) => [e, G.units[i]])), tg: a.blows.map(b => real(b.tgt || a.target)), st: { str: h ? h.st.str : u.st.str, mag: h ? h.st.mag : u.st.mag }, said: this.alone(F) >= 2 ? "Get up. I'm not carrying all of you." : D.line, vG: null, end: null };
    if (D.ult && h) h.od = 0;
    this.plain(F, u, () => fightStart(F, u, 'step_' + id, S.tg[0])); S.act = F.act; F.act.multi = false; F.act.blows.forEach((b, i) => { b.tgt = S.tg[i]; }); F.act.first = false;
    this.swap(() => { View.reset(G); }, true); Sfx.play('sisLeap', 0.04); return true;
  },
  // (whoever's turn it was, their boons and gear have no part in it)
  plain(F, u, f) { const m = u.mods; u.mods = F.mods; try { return f(); } finally { u.mods = m; } },
  // her fight's clock, one step behind the real one's
  step() {
    const S = this.on, F = S.F, G = S.G, a = G.act;
    if (a && !a.done && !S.D.all && S.E[0].down) { a.done = true; a.endT = Math.max(a.lastL, G.t - 0.1) + a.move.end; a.tailLate = Math.max(0, G.t - a.lastL); }          // (the one it was for is down: she stops there and comes home)
    if (a) { for (let b = a.blows[a.bi], i = 0; b && !b.grade && G.t + STEP >= b.L - 1e-6 && i < 4; i++, b = a.blows[a.bi + i]) b.grade = 'miss'; G.step(); if (G.phase !== 'act') { G.phase = 'over'; G.act = null; S.end = G.t; } } else { G.n++; G.t += STEP; }
    if (S.end == null && F.act !== S.act && G.t > S.over + 1) S.end = G.t;
    if (S.end != null && G.t > S.end + SS_OUT) this.on = null;
  },
  // everything the view keeps about a fight, put aside for the length of f and hers put in its place
  swap(f, fresh) {
    const S = this.on, L = [View, Fx, HeroFx, MageFx], grab = o => { const s = {}; for (const k of Object.keys(o)) if (typeof o[k] !== 'function') s[k] = o[k]; return s; }, put = (o, s) => { for (const k of Object.keys(o)) if (typeof o[k] !== 'function' && !(k in s)) o[k] = undefined; Object.assign(o, s); };
    const was = L.map(grab), cam = { ox: Cam.ox, oy: Cam.oy, zoom: Cam.zoom }, F = App.F, ph = View.posHook, po = View.poseOf, amb = Light.amb;
    if (!fresh) L.forEach((o, i) => put(o, S.vG[i])); else { Fx.list = []; }
    App.F = S.G; this.inG = true;
    const path = (v, t) => this.path(v, t), hook = function (v, t) { return path(v, t) || (ph ? ph.call(this, v, t) : null); }; if (ph) for (const k in ph) hook[k] = ph[k]; hook.sis = true; View.posHook = hook;
    View.poseOf = function (v, t) { const r = po.call(this, v, t), p = SisStep.runs(v, t); return p ? Object.assign({}, r, { p: Object.assign({}, r.p, p), dx: 0, dy: 0, smear: null }) : r; };
    try { return f(); } finally {
      S.vG = L.map(grab); S.cam = { ox: Cam.ox, oy: Cam.oy, zoom: Cam.zoom, now: View.camNow }; L.forEach((o, i) => put(o, was[i])); App.F = F; this.inG = false; View.posHook = ph; View.poseOf = po; Light.amb = amb; Object.assign(Cam, cam);
      for (const v of S.vG[0].vis || []) if (v && v.u.side === 'hero' && !v.sisBlank) this.blank(v);
    }
  },
  // the ones standing in for the enemies: there for her to hit, never seen
  blank(v) {
    const A = v.art, c = document.createElement('canvas'); c.width = c.height = 1; v.sisBlank = true; Object.defineProperty(v, 'alpha', { configurable: true, get: () => 0, set() { /* (never seen) */ } });
    v.art = Object.create(A, { draw: { value(p, st) { Object.assign(st, { c, w: 1, h: 1, ox: 0, oy: 0 }); return st; } }, live: { value: null }, drawBack: { value: null }, drawOver: { value: null }, glowOf: { value: null }, state: { value: null } });
  },
  // in from behind the party, and back out the same way (in her own fight: from the right)
  leg(t) { const S = this.on; if (!S) return null; if (t < SS_IN) return { k: clamp(t / (SS_IN - 0.16), 0, 1), in: true, s: t }; if (S.end != null) return { k: clamp((t - S.end) / SS_OUT, 0, 1), in: false, s: t - S.end }; return null; },
  path(v, t) {
    const S = this.on; if (!S || v.u !== S.she) return null; const q = this.leg(t); if (!q) return null; const x0 = AW + 44, x1 = S.she.x, y1 = S.she.y;
    if (q.in) { const e = 1 - Math.pow(1 - q.k, 1.6); return { x: lerp(x0, x1, e), y: y1 + 3 * Math.sin(q.k * 9) * (1 - q.k), up: q.k < 1 ? 2.4 * Math.abs(Math.sin(q.s * 13)) : 0 }; }
    const e = Math.pow(q.k, 1.5); return { x: lerp(x1, x0, e), y: y1, up: 2.4 * Math.abs(Math.sin(q.s * 13)) * (q.k > 0.04 ? 1 : 0), flip: true };
  },
  runs(v, t) {
    const S = this.on; if (!S || v.u !== S.she) return null; const q = this.leg(t); if (!q) return null; const P = SIS_POSES, w = q.s / 0.13, i = Math.floor(w), f = w - i, A = i % 2 ? P.runB : P.runA, B = i % 2 ? P.runA : P.runB, run = poseMix(A, B, smooth(f));
    if (q.in) { const s = clamp((q.s - (SS_IN - 0.3)) / 0.14, 0, 1), u = clamp((q.s - (SS_IN - 0.14)) / 0.14, 0, 1); return s <= 0 ? run : poseMix(poseMix(run, P.skid || P.idle, smooth(s)), P.idle, smooth(u)); }
    return q.s < 0.1 ? poseMix(P.idle, run, smooth(q.s / 0.1)) : run;
  },
  // how much of the picture is her night (the party are left out of it: it is hers, and theirs)
  night(t) { const S = this.on, a = S && S.G.act; return a && a.move.sis === 'light' && typeof SIS_NIGHT !== 'undefined' ? clamp(SIS_NIGHT.light(a, t), 0, 1) : 0; },

  // ---- the picture
  buf(k) { let B = this['_' + k]; if (!B) { const c = document.createElement('canvas'); c.width = Lens.W; c.height = Lens.H; B = this['_' + k] = { c, g: c.getContext('2d', { alpha: k === 'E' }) }; } return B; },
  into(B, f) { const c = Lens.c, g = Lens.g; Lens.c = B.c; Lens.g = B.g; try { return f(B.g); } finally { Lens.c = c; Lens.g = g; } },
  // the real fight's fighters, kept back for her picture
  keep(V, t, draw) {
    const B = this.buf('E'), g = B.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, Lens.W, Lens.H); g.imageSmoothingEnabled = false; g.setTransform(APX, 0, 0, APX, LPAD, LPAD);
    const S = this.on, n = this.night(t - S.T0), H = n > 0.02 ? V.vis.filter(v => v && v.u.side === 'hero') : []; const was = H.map(v => Object.getOwnPropertyDescriptor(v, 'alpha')); for (const v of H) { let x = 1; Object.defineProperty(v, 'alpha', { configurable: true, enumerable: true, get: () => x * (1 - n), set(k) { x = k; } }); }
    try { return this.into(B, () => draw.call(V, g, t)); } finally { H.forEach((v, i) => { delete v.alpha; if (was[i] && 'value' in was[i]) v.alpha = was[i].value; }); }
  },
  over(g0, t) {
    const S = this.on, B = this.buf('A'), g = B.g, tg = t - S.T0, W = Lens.W, H = Lens.H, turn = (to, c) => { to.save(); to.setTransform(-1, 0, 0, 1, W, 0); to.globalAlpha = 1; to.globalCompositeOperation = 'source-over'; to.imageSmoothingEnabled = false; to.drawImage(c, 0, 0); to.restore(); };
    g.setTransform(1, 0, 0, 1, 0, 0); turn(g, Lens.c); g.imageSmoothingEnabled = false; g.setTransform(APX, 0, 0, APX, LPAD, LPAD); const E = this.buf('E').c;
    this.into(B, () => this.swap(() => {
      const row = Math.min(...S.G.units.filter(u => u.side === 'hero').map(u => u.y)) - 0.5;
      View.props = [{ F: S.G, t0: -1, t1: 1e9, y: () => row, draw: () => turn(Lens.g, E) }].concat((View.props || []).filter(p => !p.sisE)); View.props[0].sisE = true;
      HeroFx.drawBack(g, tg); View.drawSlowBack(g, tg); Lens.chunky(q => Fx.drawFloor(q, tg)); View.draw(g, tg); Lens.chunky(q => { Fx.draw(q, tg); View.drawFx(q, tg); }); Light.glow(g, View.glows(tg)); HeroFx.drawFlash(g, tg); View.drawImpact(g, tg);
    }));
    turn(g0, B.c);
  },
  // the camera is hers, turned round with the rest of it; eased into and out of the fight's own
  camera(t) {
    const S = this.on, C = S.cam, c = C && C.now; if (!c) return; const tg = t - S.T0, k = Math.min(smooth(clamp((tg - 0.15) / 0.6, 0, 1)), S.end == null ? 1 : 1 - smooth(clamp((tg - S.end + 0.1) / 0.6, 0, 1))), f = View.camNow; if (!f || k <= 0) return;
    const jx = -(C.ox + (c.x - AW / 2) * APX * C.zoom), jy = C.oy + (c.y - AH / 2) * APX * C.zoom, jz = C.zoom / c.z, n = { x: lerp(f.x, AW - c.x, k), y: lerp(f.y, c.y, k), z: lerp(f.z, c.z, k) };
    View.camNow = n; Cam.zoom = n.z * lerp(1, jz, k); Cam.ox = -(n.x - AW / 2) * APX * Cam.zoom + jx * k; Cam.oy = -(n.y - AH / 2) * APX * Cam.zoom + jy * k;
  },
  // what she says as she comes past them
  words(t) {
    const S = this.on, tg = t - S.T0, v = S.vG && (S.vG[0].vis || []).find(q => q && q.u === S.she); if (!v || tg < 0.3 || tg > 2.1 || App.noHud) return; const p = View.toUI(AW - v.x, v.y + Math.min(0, v.lift || 0) - 58);
    uiText(S.said, clamp(p.x, 70, AW - 70), Math.max(46, p.y), { color: '#ffd8a0', edge: 'line', align: 'center' });
  },
};

// ---------------------------------------------------------------- in the fight
{
  const mf = makeFight; makeFight = function () {
    const F = mf.apply(this, arguments), ch = F.choose, st = F.step;
    F.choose = c => {
      if (c.cmd !== 'sister') return ch(c); const u = F.turn, id = c.move && String(c.move).replace('step_', ''), T = F.units[c.target];
      if (F.phase !== 'menu' || F.over || !u || u.side !== 'hero' || !SS_MOVES[id] || !SisStep.ready(F, id) || !T || T.side !== 'enemy' || T.down) return false;
      F.inputs.push([F.t, 'sister', id, T.id]); return SisStep.start(F, id, T);
    };
    F.step = () => { const S = SisStep.on; if (S && S.F !== F && !F.sisStep) SisStep.on = null; if (S && S.F === F && F.act === S.act && F.act) { const a = F.act, b = a.blows[a.bi], L = F.living('enemy'); if (b) a.target = !S.tg[a.bi].down ? S.tg[a.bi] : L[0] || a.target; } st(); if (SisStep.on && SisStep.on.F === F) SisStep.step(); };
    return F;
  };
  // Ash's strength behind it, whoever's turn it is; then what the move leaves on them, if no press was missed
  const fr = fightResolve; fightResolve = function (F, a, b) {
    const S = SisStep.on; if (!S || a !== S.act) return fr.apply(this, arguments); const u = a.actor, st = u.st; u.st = Object.assign({}, st, S.st); const A = arguments; let r; try { r = SisStep.plain(F, u, () => fr.apply(this, A)); } finally { u.st = st; }
    if (F.stats.bestBy && F.stats.bestBy[1] === a.id) F.stats.bestBy[0] = 'sister';
    const D = S.D, T = b.tgt || a.target; if (!T.down && (D.all || a.bi >= a.blows.length) && a.blows.slice(0, a.bi).every(q => !q.grade || q.grade === 'clean' || q.grade === 'good')) { if (D.fx) fightAfflict(F, T, D.fx[0], { n: D.fx[1], by: SisStep.ash(F) || u }); if (D.push) fightPush(F, T, D.push); }
    return r;
  };
}
// ---------------------------------------------------------------- in the view
{
  const quiet = new Set(['hurt', 'down', 'guardClean', 'guardGood', 'guardFull']), sp = Sfx.play; Sfx.play = function (n) { if (SisStep.inG && quiet.has(n)) return; return sp.apply(this, arguments); };
  // (what the game does at a press, a last hit or a fall is the real fight's business, not hers)
  const mute = (o, ks, d) => { if (o) for (const k of ks) if (typeof o[k] === 'function') { const f = o[k]; o[k] = function () { return SisStep.inG ? d : f.apply(this, arguments); }; } };
  mute(typeof PressFeel !== 'undefined' && PressFeel, ['scan']); mute(typeof PadFeel !== 'undefined' && PadFeel, ['feel']); mute(typeof LastHit !== 'undefined' && LastHit, ['watch', 'begin', 'back']); mute(typeof LastHit !== 'undefined' && LastHit, ['rate'], 1); mute(typeof PartyFall !== 'undefined' && PartyFall, ['watch']); mute(typeof PartyFall !== 'undefined' && PartyFall, ['rate'], 1);
  mute(typeof FollowFx !== 'undefined' && FollowFx, ['tick', 'reset', 'drawParty', 'freezeBack']); mute(typeof PairCharge !== 'undefined' && PairCharge, ['tick']); mute(typeof PairScene !== 'undefined' && PairScene, ['tick']); mute(typeof FoeHits !== 'undefined' && FoeHits, ['update']); mute(typeof UltReady !== 'undefined' && UltReady, ['ribbons']);
  if (typeof lookFx === 'function') { const f = lookFx; lookFx = function () { if (!SisStep.inG) return f.apply(this, arguments); }; } if (typeof lookGlows === 'function') { const f = lookGlows; lookGlows = function () { if (!SisStep.inG) return f.apply(this, arguments); }; }
  const on = V => SisStep.on && !SisStep.inG && V.F === SisStep.on.F;
  const up = View.update; View.update = function (t) { const S = on(this) ? SisStep.on : null; if (S) SisStep.swap(() => View.update(t - S.T0)); const r = up.apply(this, arguments); if (S && SisStep.on === S) SisStep.camera(t); else if (!SisStep.on && !SisStep.inG) SisStep.ahead(this.F); return r; };
  const dr = View.draw; View.draw = function (g, t) { return on(this) ? SisStep.keep(this, t, dr) : dr.apply(this, arguments); };
  const di = View.drawImpact; View.drawImpact = function (g, t) { const r = di.apply(this, arguments); if (on(this)) SisStep.over(g, t); return r; };
  const r0 = View.rate0; View.rate0 = function (t) { const r = r0.apply(this, arguments), S = SisStep.on; if (!on(this) || !S.vG) return r; return Math.min(r, SisStep.swap(() => View.rate0(t - S.T0))); };
  const nu = View.num; View.num = function (u, x, y, text, kind, t, o) { const S = SisStep.on; if (S && !SisStep.inG && o && S.act && o.by === S.act.actor && this.F === S.F) o = Object.assign({}, o, { by: { kind: 'hero' } }); return nu.call(this, u, x, y, text, kind, t, o); };          // (her numbers are in the fire's colours)
  // the one whose turn it was stands as they were
  const ao = View.actOf; View.actOf = function (v, t) { const a = ao.apply(this, arguments); return a && a.move && a.move.sisStep ? null : a; };
  const so = View.spotOf; View.spotOf = function (a) { return a && a.move && a.move.sisStep ? null : so.apply(this, arguments); };
  // whoever she takes off the floor with her
  const lift = (v, t) => { const S = SisStep.on; if (!on(View) || v.u.side !== 'enemy') return null; const g = S.map.get(v.u), a = S.G.act; if (!g || !a || !a.move.sis || (KITS[v.u.kind].stagger || 0) > 200) return null; const h = sisUpOf(a, g, t - S.T0); return h > 0.2 ? { x: v.u.x, y: v.u.y, up: h } : null; };
  const po = View.poseOf; View.poseOf = function (v, t) { const r = po.apply(this, arguments), o = lift(v, t); if (o) r.dy = (r.dy || 0) - Math.round(o.up); return r; };
  const ui = HeroFx.drawUI; HeroFx.drawUI = function (t) { const r = ui.apply(this, arguments); if (on(View)) SisStep.words(t); return r; };
  // (her night and her lake are painted once, as the first fight with her in it is being set up, so nothing waits for them later)
  const rs = View.reset; View.reset = function (F) { const r = rs.apply(this, arguments); if (F && !F.sisStep && !SisStep.inG) { SisStep.on = null; if (!SisStep.warm && SisStep.here() && typeof slMorn === 'function') { SisStep.warm = true; for (const f of SisStep.big) f(); } } return r; };
}
// ---------------------------------------------------------------- the menu: under More, beside Swap; then her moves, shown the way the swap list is
{
  const M = Menu, ro = M.rows, cf = M.confirm, ca = M.can, hi = M.prompt, wn = M.whyNot, bk = M.back, mv = id => SS_DEFS[id];
  M.rows = function () {
    if (this.mode === 'swap' && this.sis) return SS_IDS.map(id => ({ id: 'sisMove', sis: id, label: MOVES[id].name, note: SS_MOVES[id].ult ? (SisStep.ready(App.F, id) ? "USES ULTIMATE" : 'NOT READY') : SS_MOVES[id].all ? 'UP TO 3' : '' })).concat([{ id: 'back', label: 'Back' }]);
    const L = ro.apply(this, arguments); if (this.mode === 'more' && SisStep.here()) { const i = L.findIndex(r => r.id === 'swap') + 1; L.splice(i, 0, { id: 'sister', label: nameIn('{sister}'), note: App.F.sisUsed ? 'DONE' : 'ONCE' }); } return L;
  };
  M.can = function (c) { return c.id === 'sister' ? SisStep.can(App.F) : c.id === 'sisMove' ? SisStep.ready(App.F, c.sis) : ca.apply(this, arguments); };
  M.whyNot = function (c) { if (c && c.id === 'sister') return this.can(c) ? null : '{hsis} has already stepped in this fight.'; if (c && c.id === 'sisMove') return this.can(c) ? null : "First Light needs {hero}'s ultimate to be ready."; return wn.apply(this, arguments); };
  M.confirm = function () {
    const c = this.mode === 'target' || this.mode === 'analyze' ? null : this.cur(); if (!c || (c.id !== 'sister' && c.id !== 'sisMove')) { if (c && c.id === 'swap') this.sis = false; return cf.apply(this, arguments); }
    this.flashR = this.selRect ? { r: this.selRect.slice(), t: UIA.now() } : null; if (!this.can(c)) { Sfx.play('deny'); this.denyT = UIA.now(); return; } Sfx.play('ui');
    if (c.id === 'sister') { this.sis = true; this.mode = 'swap'; this.subRow = 0; return; }
    this.pick = { from: 'swap', move: mv(c.sis), choice: { cmd: 'sister', move: c.sis } }; this.mode = 'target'; const f = this.foes(), i = f.findIndex(u => u.id === this.lastTarget); this.tIndex = Math.max(0, i);
  };
  M.back = function () { const was = this.mode, r = bk.apply(this, arguments); if (was === 'swap') this.sis = false; return r; };
  if (hi) M.prompt = function () { const c = this.mode && this.mode !== 'target' && this.mode !== 'analyze' ? this.cur() : null; if (c && c.id === 'sister') return this.whyNot(c) || 'Let {hsis} take this turn. Once per fight. She deals 25% more damage per fallen ally.'; if (c && this.mode === 'swap' && this.sis) return c.id === 'back' ? 'Back to the commands' : this.whyNot(c) || SS_MOVES[c.sis].hint; const r = hi.apply(this, arguments); return c && c.id === 'more' && this.mode === 'main' && typeof r === 'string' && SisStep.here() ? r.replace(/^More: /, 'More: {sister}, ') : r; };
}
// ---------------------------------------------------------------- the auto-battle: her best move against whoever is there, once it is worth more than what they'd do themselves
if (typeof autoOptions === 'function') {
  const ao = autoOptions; autoOptions = function (F) {
    const out = ao.apply(this, arguments), u = F.turn; if (!u || u.side !== 'hero' || !SisStep.can(F)) return out; const h = SisStep.ash(F) || u, E = F.living('enemy'), k = 1 + SS_ALONE * SisStep.alone(F);
    for (const id of SS_IDS) { if (!SisStep.ready(F, id)) continue; const D = SS_MOVES[id], m = SS_DEFS[id], one = Object.assign({}, m, { blows: [{ at: 1, input: 'press', str: D.k * k, el: 'fire' }] });
      if (D.all) { const v = SisStep.foes(F, E[0]).reduce((n, e) => n + Math.min(e.hp, autoDamage(F, h, one, e).dmg), 0); out.push({ cmd: 'sister', move: id, target: E[0].id, v: v * (D.ult ? 0.8 : 0.9) }); }
      else for (const e of E) out.push({ cmd: 'sister', move: id, target: e.id, v: Math.min(e.hp, autoDamage(F, h, one, e).dmg) * 0.9 }); }
    out.sort((a, b) => b.v - a.v || (a.target || 0) - (b.target || 0)); return out;
  };
}
if (typeof location !== 'undefined' && /[?&]sis=1/.test(location.search)) window.SIS_WITH = true;
