'use strict';
// (plan 37, 2026-12-10) Boons show when they fire: the Slay the Spire trick, a relic flashes when it works.
//  - a boon that did something pops its icon over the fighter it helped (over the party for the party's own), with a
//    soft chime; the first 3 times in a run its name shows under it, after that the icon only
//  - counters (Tenth Blade, Stone Guard...) are on their boon's icon, top left, and the icon hops as they fire
//  - the Hatchling (a keepsake) walks beside the party and spits its sparks; Third Spell's second strike; Long Song and
//    Not Yet getting fighters back up
// The engine sends { type: 'boon', unit, key } (fightBoon, engine.js): key is the mod that fired, and the boon is the
// run's own that holds it, or the piece of gear the fighter has equipped.

const BoonPop = {
  pops: [],          // { id, u, t0, named }
  due: [],          // { t0, fn }: shapes made at their own moment
  own: {},           // (outside a run: what has shown its name)
  name: id => (id.startsWith('up.') ? UPGRADES[id.slice(3)].name : id.startsWith('gear.') ? GEAR[id.slice(5)].name : BOONS[id].name),
  flash: {},         // a counter that just fired: key -> fight time
  // the run's boon holding this mod, for this fighter (or the party's)
  find(key, u) { const e = this.entry(key, u); return e ? boonId(e) : null; },
  // the same, as the run holds it: a boon given to one fighter keeps whose it is ('riposte@hero')
  entry(key, u) {
    if (key.startsWith('up') && u && typeof upOfMod === 'function') { const id = upOfMod(key, u.kind); if (id) return 'up.' + id; }          // (plan 70) a level upgrade: theirs, run or not
    if (typeof Run === 'undefined' || !Run.s || !Run.s.boons || App.runKind === 'lesson') return null;
    for (const e of Run.s.boons) {
      const id = boonId(e), B = BOONS[id], who = boonWho(e);
      if (!B || !((B.mod && key in B.mod) || (B.run && key in B.run))) continue;
      if (!u || !who || who === u.kind) return e;
    }
    // (polish, 2026-12-23) or something they have equipped: gear with the same effect used to do its work without a sign of it
    const s = Run.s, own = !u ? (PARTY_MODS.includes(key) ? [s, ...(s.party || [])].flatMap(p => p.gear || []) : null) : u.kind === 'hero' ? s.gear : ((s.party || []).find(p => p.kind === u.kind) || {}).gear;
    for (const p of own || []) { const fx = p && GEAR[p.id] && gearFx(GEAR[p.id], p.lv || 0); if (fx && key in fx) return 'gear.' + p.id; }
    return null;
  },
  on(V, e) {
    const id = this.find(e.key, e.unit); if (!id || e.key === 'coinFlip') return;          // (Six-Shot's coin says its own name as it lands: js/gunman.js)
    const S = Run.s || this.own, C = S.boonFired = S.boonFired || {}; C[id] = (C[id] || 0) + 1;
    // a boon that fires as the fight starts waits for the intro to end
    const F = V.F; let t0 = Math.max(e.at || e.t, F && F.intro ? F.intro.end + 0.2 : 0);          // (at: plan 91, a name that comes a little later than its event)
    // the same boon on the same one, close together, makes one pop
    if (this.pops.some(p => p.id === id && p.u === e.unit && Math.abs(p.t0 - t0) < 0.6)) return;
    // (plan 91) several at once, one after another: a name stays up long enough to be read before the next one takes its place
    for (const p of this.pops) if (p.u === e.unit) t0 = Math.max(t0, p.t0 + this.gap(p));
    this.pops.push({ id, u: e.unit, t0, named: C[id] <= 3 });
    if (BOON_COUNTERS.some(c => c[0] === e.key)) this.flash[e.key + (e.unit ? '@' + e.unit.kind : '')] = e.t;
    Sfx.play('uiMove', Math.max(0, t0 - F.t));
  },
  gap: p => (p.named ? 0.6 : 0.22),
  // where a pop stands: over the one it helped, or over the middle of the party
  spot(V, u) {
    if (u && V.F && typeof fuBenched === 'function' && fuBenched(V.F, u)) { const H = V.F.living('hero'), b = H.reduce((m, q) => (q.x < m.x ? q : m), H[0] || u); return View.toUI(b.x - 34, Math.min(...H.map(q => q.y)) - 90); }          // (plan 73: Tess from the bench, where she leaps in)
    const hs = u ? [u] : (V.F ? V.F.living('hero') : []);
    if (!hs.length) return { x: AW / 2, y: 140 };
    const away = v => v.react && /^f[uk]/.test(v.react.kind);          // (a follow-up: its name stays where he set off from)
    const x = hs.reduce((n, q) => n + (V.of(q) && !away(V.of(q)) ? V.of(q).x : q.x), 0) / hs.length, top = Math.min(...hs.map(q => q.y - ((ART[artOf(q.kind)] || {}).tall || 60)));
    return View.toUI(x, top - 14);
  },
  // (plan 70) a close-up hides the pops: an upgrade that still has its name to show waits for it to end
  wait(t) { const n = new Map(); for (const p of this.pops) if (p.named && p.id.startsWith('up.')) { p.t0 = Math.max(p.t0, t + 0.05 + (n.get(p.u) || 0)); n.set(p.u, p.t0 - t - 0.05 + this.gap(p)); } },
  // a line of text at (x, y) that a boon's name would cover: how far down it goes to be clear of it (main.js, View.sayLines)
  clear(x, y, hw, t) { let d = 0; for (let i = 0; i < 3; i++) for (const p of this.pops) if (p.at && p.at[3] === t && Math.abs(p.at[0] - x) < hw + 40 && y + d > p.at[1] - 1 && y + d - 9 < p.at[2]) d = p.at[2] + 10 - y; return d; },
  // the row of boons keeps its corner, and so do the count of clean presses (cleanrow.js) and the card of the first follow-up ever (followfx.js): a pop
  // that would be on top of one goes just below
  under(x, y, h) {
    const C = typeof CleanRow !== 'undefined' ? CleanRow : null, T = typeof Tutorial !== 'undefined' && Tutorial.on(), Z = typeof FollowFx !== 'undefined' && FollowFx.first, age = Z && Z.wall != null && !Z.finale ? App.wall - Z.wall : 9; if (!View.F || View.F.over) return y;
    const box = [], B = App.fightBoonHits || []; if (B.length) box.push([B[0].y, Math.max(...B.map(q => q.y)) + 23, 104]); if (C && C.n >= C.FROM && !T) { const top = 74 + (C.dy || 0); box.push([top, top + (Menu.mode ? 14 : C.n >= 10 ? 32 : 26), 104]); } if (age >= 0 && age < 1.4) box.push([77, 116, 160]);
    for (const [top, low, w] of box) if (x < w && y + h > top && y - 12 < low) y = Math.round(low + 13);
    return y;
  },
  // two names at the same spot (two fighters follow up, and the camera is close): the later one goes under the other
  below(p, x, y, half, h, t) { for (let i = 0; i < 3; i++) for (const q of this.pops) if (q !== p && q.at && q.at[3] === t && Math.abs(q.at[0] - x) < half + q.at[4] && y + h > q.at[1] && y - 12 < q.at[2]) y = this.under(x - half, q.at[2] + 13, h); return y; },
  draw(t) {
    const V = View, F = V.F; if (!F) return;
    this.pops = this.pops.filter(p => t < p.t0 + 1.4);
    for (const p of this.pops) {
      const k = t - p.t0; if (k < 0 || this.pops.some(q => q !== p && q.u === p.u && q.t0 > p.t0 && t >= q.t0)) continue;          // (the next one is up)
      const a = Math.min(uiEase(k, 0.12), 1 - clamp((k - 1.0) / 0.4, 0, 1)), at = this.spot(V, p.u), y1 = Math.max(60, Math.round(at.y - Math.min(k, 0.5) * 16)), half = p.named ? uiTextW(this.name(p.id).toUpperCase(), { track: 1 }) / 2 + 9 : 13, x = Math.round(clamp(at.x, Math.min(half, UW / 2), Math.max(UW - half, UW / 2))), h = p.named ? 26 : 14, y0 = this.under(x - half, y1, h), low = y0 + (p.dy = this.below(p, x, y0 + (p.dy || 0), half, h, t) - y0); p.ey = p.ey == null ? p.dy : p.dy + (p.ey - p.dy) * Math.exp(-Math.max(0, t - p.et) / 0.04); p.et = t; const y = y0 + Math.round(p.ey);          // (the camera comes in for a follow-up: a name at the edge was cut off, or covered another one there)
      const g = UI.g; g.save(); g.globalAlpha = a;
      const pop = k < 0.1 ? 1 + (0.1 - k) * 4 : 1; p.at = [x, low - 12, low + h, t, half];
      boonIconDraw(p.id, x - 11, y - 11 - Math.round((pop - 1) * 6), { on: k < 0.25 });
      if (p.named) { const nm = this.name(p.id).toUpperCase(), nw = uiTextW(nm, { track: 1 }) + 14; slab(UI.g, Math.round(x - nw / 2), y + 13, nw, 12, 4, 'rgba(18,13,14,0.88)'); UI.g.fillStyle = HOT[3]; UI.g.fillRect(Math.round(x - nw / 2 + 4), y + 13, nw - 4, 1); uiText(nm, x, y + 22, { color: BOONS[p.id] && BOONS[p.id].tier >= 3 ? '#ffd27a' : HY.cream, edge: 'line', align: 'center', track: 1 }); }
      g.restore();
    }
  },
  // (polish, 2026-12-23) The run's boons, top left, four to a row. The counters used to be drawn in the same corner, on top of the
  // boons' own icons, and with five boons or more the row ran over a boss's name and health. A count is on its own boon's icon now,
  // and a boon that is counting is always shown. An icon hops as its boon fires, and stays lit when the next one will set it off.
  // (gear that counts comes after the boons.)
  row(off) {
    const F = App.F, S = App.runKind && App.runKind !== 'lesson' && typeof Run !== 'undefined' && Run.s ? Run.s : null, all = S ? [...new Set(S.boons || [])] : [], cnt = {};
    App.fightBoonHits = [];
    if (!F.over && typeof fightCounters === 'function') for (const c of fightCounters(F)) {
      const e = this.entry(c.key, c.unit); if (!e) continue;
      const fk = this.flash[c.key + (c.unit ? '@' + c.unit.kind : '')], q = cnt[e], turn = !!c.unit && F.turn === c.unit, age = fk == null ? 9 : F.t - fk, hop = age >= 0 && age < 0.5 ? age : 9;
      const note = [q && q.note, c.note].filter(Boolean).join(' ');          // (left, who, note: a piece worn on the bench says whose it is and how many are left)
      if (!q || turn || (!q.turn && (c.left == null ? c.n > q.n : c.left < q.left))) cnt[e] = { n: c.n, max: c.max, left: c.left, who: c.who, note, turn, hop: Math.min(hop, q ? q.hop : 9) }; else { q.hop = Math.min(q.hop, hop); q.note = note; }
    }
    for (const e in cnt) if (!all.includes(e)) all.push(e);
    let show = all;
    if (all.length > 8) { const keep = new Set(all.filter(e => cnt[e]).slice(-7)); for (let i = all.length - 1; i >= 0 && keep.size < 7; i--) keep.add(all[i]); show = all.filter(e => keep.has(e)); }
    show.forEach((e, i) => {
      const c = cnt[e], own = !e.startsWith('gear.') && !e.startsWith('up.'), hop = c ? c.hop : 9, x = 8 + (i % 4) * 24, y = 22 + (i >> 2) * 26, by = y - (hop < 0.2 ? Math.round(4 * Math.sin(Math.PI * hop / 0.2)) : 0);
      const near = !!c && (c.left == null ? c.n === c.max - 1 : c.left <= 1);          // (the next one sets it off, or it is ready and waits for its turn)
      const n = own ? Run.owns(e) : 1, w = own ? boonWho(e) : c ? c.who : null;
      boonIconDraw(boonId(e), x, by, { on: App.fightTip === e || hop < 0.5 || near });
      if (w && KITS[w]) uiText(r2Initial(w), x + 1, by + 7, { color: typeof IT_WHO !== 'undefined' && IT_WHO[w] ? IT_WHO[w][1] : '#ffffff', edge: 'line' });
      if (c) { const s = String(c.left == null ? c.n : c.left), sw = uiTextW(s) + 4; slab(UI.g, x + 22 - sw, by + 15, sw + 2, 9, 2, '#120d0e'); uiText(s, x + 21, by + 23, { color: near ? '#ffd27a' : HY.cream, align: 'right' }); }
      else if (n > 1) uiText(boonMaxOf(e) > 1 ? BOON_ROMAN_OF(n) : 'x' + n, x + 23, by + 23, { color: HY.gold, edge: 'line', align: 'right' });
      if (own) App.fightBoonHits.push({ id: e, x, y: y + off });
      else Tips.add(x, y + off, 22, 22, this.name(e), c && c.note ? c.note : e.startsWith('gear.') ? gearText(GEAR[e.slice(5)]) : UPGRADES[e.slice(3)].text);
    });
    if (show.length < all.length) uiText('+' + (all.length - show.length), 8 + 3 * 24 + 11, 63, { color: HY.dim, edge: 'line', align: 'center' });
  },
  // what the engine sends beside the pops: an extra hit, a fighter back up
  event(V, e) {
    const t = e.t, d = q => Math.max(0, t + q - V.F.t);
    if (e.type === 'boonHit') {
      const u = e.unit, c = SigFx.body(V, u);
      if (e.kind === 'twice' && e.twin) {
        // (plan 91, Double Finish) the finisher's second hit: a thread of light across them, and the cut he left there opens
        const T = SG_VIOLET, w = 0.22, dir = u.side === 'enemy' ? 1 : -1;
        Fx.kind('upSlit', { x: c.x, y: c.y, r: 62, w: 15, dir, t0: t + w - 0.14, life: 0.74 });
        V.lights.push({ x: c.x, y: c.y, r: 64, col: [190, 150, 255], a: 0.4, t0: t + w, life: 0.35 }); V.shake = { t0: t + w, amp: 4, dir, len: 0.26 };
        SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + w, e.from, 'crit', dir);
        Sfx.play('windA', d(w - 0.14)); Sfx.play('hitClean', d(w));
      } else if (e.kind === 'twice') {
        // Third Spell: her spell strikes again, a violet ring closing on the enemy, then the blow
        Fx.ring({ x: c.x, y: c.y, t0: t, r0: 34, r1: 4, life: 0.25, tones: SG_VIOLET.slice(2) });
        Fx.ring({ x: c.x, y: c.y, t0: t + 0.25, r0: 4, r1: 30, life: 0.35, tones: ['#ffffff', SG_VIOLET[3], SG_VIOLET[2]] });
        V.lights.push({ x: c.x, y: c.y, r: 50, col: [190, 150, 255], a: 0.35, t0: t + 0.25, life: 0.4 });
        SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + 0.25, e.from, 'good', -1);
        Sfx.play('flare', d(0.25));
      } else if (e.kind === 'whelp') {
        // the Hatchling: a spark spat from beside the party at the enemy that attacks
        const w = this.whelpAt(V), T = SG_FIRE;
        Fx.kind('sgComet', { x0: w.x + 6, y0: w.y - 10, x1: c.x, y1: c.y, h: 30, tones: T.slice(1), size: 2.2, fly: 1, life: 0.3, t0: t, seed: Math.round(t * 97) & 1023, trail: 0.7 });
        Fx.ring({ x: c.x, y: c.y, t0: t + 0.3, r0: 3, r1: 18, life: 0.3, tones: [T[4], T[3], T[2]] });
        V.lights.push({ x: c.x, y: c.y, r: 36, col: [255, 160, 80], a: 0.4, t0: t + 0.3, life: 0.3 });
        SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + 0.3, null, 'tick', -1);
        this.whelpT = t; Sfx.play('ignite', d(0.02));
      } else if (e.kind === 'spread') {
        // Ember Tongue: fire jumps from the one hit to the one beside it
        const a = SigFx.body(V, e.from);
        Fx.kind('sgComet', { x0: a.x, y0: a.y, x1: c.x, y1: c.y, h: 20, tones: SG_FIRE.slice(1), size: 2, fly: 1, life: 0.25, t0: t + 0.1, seed: Math.round(t * 89) & 1023, trail: 0.7 });
        Fx.ring({ x: c.x, y: c.y, t0: t + 0.35, r0: 3, r1: 16, life: 0.3, tones: [SG_FIRE[4], SG_FIRE[3], SG_FIRE[2]] });
      } else if (e.kind === 'upPop') {
        // (plan 70, Popping Ward) her ward bursts at the one who broke it
        const a = SigFx.body(V, e.from), T = ['#0f3a4a', '#2a7a94', '#58c0dc', '#b8ecff', '#ffffff'];
        Fx.ring({ x: a.x, y: a.y, t0: t, r0: 6, r1: 34, life: 0.3, tones: [T[4], T[3], T[2]] });
        Fx.kind('sgComet', { x0: a.x, y0: a.y, x1: c.x, y1: c.y, h: 14, tones: T, size: 2.2, fly: 1, life: 0.22, t0: t + 0.05, seed: Math.round(t * 83) & 1023, trail: 0.7 });
        V.lights.push({ x: c.x, y: c.y, r: 40, col: [120, 210, 255], a: 0.4, t0: t + 0.27, life: 0.3 });
        SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + 0.27, e.from, 'good', -1);
        Sfx.play('flare', d(0.05));
      } else if (e.kind === 'upSet') {
        // (plan 70, Set It Off) all the fire on it goes up at once: sparks drawn in, then it bursts
        // (2026-12-23, the user: "yes set it off") the more Burn it used up, the bigger: a ring drawn in for each stack, then a
        // burst as wide as stacks x turns left (p: 0 to 1), with tongues of fire thrown up all round it when it was a lot
        const T = SG_FIRE, q = V.of(u), y0 = q ? q.y : u.y, k = e.stacks || 1, p = clamp((k * (e.left || 1) - 1) / 11, 0, 1), w = 0.15 + 0.05 * k, sd = Math.round(t * 71) & 1023;
        for (let i = 0; i < k; i++) Fx.ring({ x: c.x, y: c.y, t0: t + i * 0.05, r0: 34 + 9 * k, r1: 5, life: 0.2, tones: [T[4], T[3], T[2]] });
        Fx.kind('sgBloom', { x: c.x, y: c.y, r: lerp(20, 54, p), n: Math.round(lerp(12, 28, p)), core: lerp(5, 12, p), tones: T, life: lerp(0.34, 0.6, p), t0: t + w, seed: sd });
        for (let i = 0; i < 1 + Math.round(p * 2); i++) Fx.ring({ x: c.x, y: c.y, t0: t + w + i * 0.07, r0: 6, r1: lerp(40, 116, p) - i * 14, life: lerp(0.32, 0.5, p), tones: [T[5], T[3], T[2]] });
        if (p > 0.3) Fx.kind('setTongues', { x: u.x, y: y0, n: Math.round(lerp(5, 11, p)), R: lerp(18, 46, p), h: lerp(20, 62, p), t0: t + w, life: lerp(0.5, 0.8, p), seed: sd & 63 });
        Fx.kind('motes', { x: u.x, y: y0 - 6, w: lerp(16, 56, p), n: Math.round(lerp(10, 40, p)), tones: T.slice(1), t0: t + w + 0.04, life: 0.8 + 0.4 * p });
        V.lights.push({ x: c.x, y: c.y, r: lerp(60, 150, p), col: [255, 150, 60], a: lerp(0.4, 0.7, p), t0: t + w, life: lerp(0.3, 0.55, p) });
        V.shake = { t0: t + w, amp: lerp(3, 9, p), dir: 1, len: lerp(0.2, 0.4, p) }; if (p > 0.6) V.punch = { t0: t + w, amp: 0.07, x: c.x, y: c.y };
        SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + w, e.from, p > 0.6 ? 'counter' : 'taken', 1);
        Sfx.play('ignite', d(0)); Sfx.play('flare', d(w)); if (p > 0.6) Sfx.play('crack', d(w));
      } else if (e.kind === 'upSpread') {
        // (Spread the Marks) a Mark flies from the one he marked to each of the others (at: once Cut In has landed)
        const a = SigFx.body(V, e.from), t = e.t + (e.at || 0);
        Fx.kind('sgComet', { x0: a.x, y0: a.y, x1: c.x, y1: c.y, h: 22, tones: SG_VIOLET, shape: 'mark', fly: 1, life: 0.26, t0: t + 0.06, seed: (Math.round(t * 53) + u.id) & 1023 });
        Fx.ring({ x: c.x, y: c.y, t0: t + 0.32, r0: 3, r1: 16, life: 0.28, tones: [SG_VIOLET[4], SG_VIOLET[3], SG_VIOLET[2]] });
        V.num(u, null, 0, '+1 MARK', 'word', t + 0.34);
        Sfx.play('ting', d((e.at || 0) + 0.32));
      } else if (e.kind === 'upWind') V.tempo({ unit: u, kind: 'haste', n: e.n }, t + 0.06 * (1 + (u.id % 3)));          // (Wind for All)
      else if (e.kind === 'upBless') {
        // (Shared Blessing) the same light comes down on the second one
        const uv = V.of(u), T = SG_GOLD;
        if (uv) for (const back of [true, false]) Fx.kind('hWreath', { v: uv, back, floor: back, T, t0: t, life: 0.95 });
        Fx.ring({ x: u.x, y: u.y, t0: t + 0.62, r0: 5, r1: 26, life: 0.36, tones: [T[4], T[3], T[2]] });
        V.lights.push({ x: u.x, y: u.y - 26, r: 44, col: [255, 220, 140], a: 0.35, t0: t + 0.2, life: 0.5 });
        V.num(u, null, 0, 'BLESSED x' + e.n, 'word', t + 0.36);
      } else if (e.kind === 'upPassOn') {
        // (Pass It On) the Echo she passed on goes into their weapon
        const T = ['#0f3a4a', '#2a7a94', '#58c0dc', '#b8ecff', '#ffffff'];
        Fx.ring({ x: c.x, y: c.y, t0: t, r0: 30, r1: 5, life: 0.26, tones: [T[4], T[3], T[2]] });
        Fx.kind('motes', { x: u.x, y: u.y - 4, w: 14, n: 12, tones: T, t0: t + 0.1, life: 0.7 });
        V.lights.push({ x: c.x, y: c.y, r: 44, col: [120, 210, 255], a: 0.4, t0: t + 0.1, life: 0.4 });
        V.num(u, null, 0, 'STRONGER', 'word', t + 0.2); Sfx.play('flare', d(0.1));
      } else if (e.kind === 'upCover') {
        // (Cover Fire) her arrow gets to the attacker first (js/followfx.js has her loose it as the blow comes; this one is for
        // a blow it could not see coming)
        if (V.F.act && V.F.act.fuCover) return;
        const a = SigFx.body(V, e.from), fly = 0.14;
        Fx.kind('sgArrow', { x0: a.x + 6, y0: a.y, x1: c.x, y1: c.y, tones: SG_GREEN, fly: 0.5, life: fly * 2, t0: t, seed: Math.round(t * 47) & 1023 });
        Fx.kind('sgBloom', { x: c.x, y: c.y, r: 12, n: 9, core: 3, tones: SG_GREEN, life: 0.22, t0: t + fly, seed: Math.round(t * 43) & 1023 });
        Sfx.play('twang', d(0)); Sfx.play('hitGood', d(fly));
      } else if (e.kind === 'upLight') {
        // (Follow the Light) her light comes off the enemy and into the one who hit it
        const a = SigFx.body(V, e.from), T = SG_GOLD;
        Fx.kind('sgComet', { x0: a.x, y0: a.y, x1: c.x, y1: c.y, h: 26, tones: T, size: 2, fly: 1, life: 0.32, t0: t, seed: Math.round(t * 41) & 1023, trail: 0.7 });
        Fx.ring({ x: c.x, y: c.y, t0: t + 0.32, r0: 4, r1: 22, life: 0.35, tones: [T[4], T[3], T[2]] });
        V.lights.push({ x: c.x, y: c.y, r: 40, col: [255, 220, 140], a: 0.35, t0: t + 0.32, life: 0.35 });
        V.num(u, null, 0, '+' + e.heal, 'heal', t + 0.34); Sfx.play('mend', d(0.28));
      } else if (e.kind === 'upAll') {
        // (plan 91, All at Once) each of her other Echoes flies out at it and bursts in its own way, one after another (and she keeps them)
        const a = SigFx.body(V, e.from), n = e.i || 0, T = MFX[e.el] || MFX.frost, w = 0.12 + n * 0.17, hexRgb = [1, 3, 5].map(q => parseInt(T[2].slice(q, q + 2), 16)), seed = (Math.round(t * 61) + n * 37) & 1023, X = c.x + [0, -13, 12, -4][n % 4], Y = c.y - 6 + [-4, 6, -12, 10][n % 4];
        Fx.kind('echoFly', { out: true, el: MFX[e.el] ? e.el : 'frost', x0: a.x, y0: a.y - 8, x1: X, y1: Y, up: 20 + 16 * (n % 3), life: 0.26, t0: t + w, seed });
        this.due.push({ t0: t + w + 0.26, fn: () => Fx.kind('echoBurst', { el: MFX[e.el] ? e.el : 'frost', x: X, y: Y, r: e.el === 'fire' ? 27 : 38, life: 0.46, t0: t + w + 0.26, seed }) });          // (made as it bursts, so it's in front of the ice or fire her spell has left there)
        V.lights.push({ x: c.x, y: c.y, r: 48, col: hexRgb, a: 0.4, t0: t + w + 0.26, life: 0.3 });
        SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + w + 0.26, e.from, 'good', -1);
        Sfx.play('flare', d(w)); Sfx.play('hitGood', d(w + 0.26));
      } else if (e.kind === 'upGlare') {
        // (plan 91, Bright Enough to Burn) the light of her heal comes down on them as well, and burns
        const T = SG_GOLD, uv = V.of(u), w = 0.4 + 0.07 * (u.id % 3);          // (after the heal: the camera is on whoever she healed until then)
        Fx.kind('pBeam', { x: u.x, y: (uv && uv.y) || u.y, h: 150, w: 7, T, t0: t + w - 0.06, life: 0.42 });
        Fx.kind('sgBloom', { x: c.x, y: c.y, r: 24, n: 13, core: 5, tones: T, life: 0.32, t0: t + w, seed: (Math.round(t * 57) + u.id) & 1023 });
        V.lights.push({ x: c.x, y: c.y, r: 60, col: [255, 226, 150], a: 0.45, t0: t + w, life: 0.35 });
        SigFx.struck(V, { unit: u, dmg: e.dmg, killed: u.down }, t + w, e.from, 'good', -1); Sfx.play('flare', d(w));
      } else if (e.kind === 'upSome' || e.kind === 'upGot') {
        // (plan 91) Some for You: a part of what she did to it flies back to the one who needs it most. I've Got You: her light reaches them as they drop
        const a = SigFx.body(V, e.from), T = SG_GOLD, got = e.kind === 'upGot', off = got ? 0.32 : 0, fly = off + (got ? 0.28 : 0.34);          // (off: whoever was hit is back on their spot when it arrives)
        if (got) Fx.ring({ x: a.x, y: a.y, t0: t + off - 0.1, r0: 4, r1: 26, life: 0.3, tones: [T[4], T[3], T[2]] });
        for (let i = 0; i < (got ? 3 : 1); i++) Fx.kind('sgComet', { x0: a.x, y0: a.y, x1: c.x, y1: c.y, h: 22 + i * 14, tones: T, size: got ? 2.4 : 2, fly: 1, life: fly - off, t0: t + off + i * 0.04, seed: (Math.round(t * 41) + i * 91) & 1023, trail: 0.7 });
        Fx.ring({ x: c.x, y: c.y, t0: t + fly, r0: 4, r1: got ? 32 : 22, life: 0.36, tones: [T[4], T[3], T[2]] });
        Fx.kind('motes', { x: u.x, y: u.y - 4, w: 13, n: got ? 16 : 9, tones: T, t0: t + fly, life: 0.8 });
        V.lights.push({ x: c.x, y: c.y, r: got ? 58 : 40, col: [255, 220, 140], a: 0.4, t0: t + fly, life: 0.4 });
        V.num(u, null, 0, '+' + e.heal, 'heal', t + fly + 0.02); Sfx.play('mend', d(fly - 0.04));
      } else if (e.kind === 'upNotYet') {
        // Not Done Yet lights up the protected ally.
        const T = ['#6a4a10', '#d8a030', '#ffe08a', '#ffffff'];
        Fx.ring({ x: c.x, y: c.y, t0: t, r0: 4, r1: 46, life: 0.45, tones: [T[3], T[2], T[1]] });
        Fx.ring({ x: c.x, y: c.y, t0: t + 0.08, r0: 2, r1: 28, life: 0.4, tones: [T[3], T[1], T[0]] });
        V.lights.push({ x: c.x, y: c.y, r: 70, col: [255, 220, 130], a: 0.5, t0: t, life: 0.5 });
        const B = (Run.s || BoonPop.own || {}).boonFired || {}; if ((B['up.notDoneYet'] || 0) >= 3) V.num(u, null, 0, 'SURVIVED', 'word', t + 0.1);          // (while the upgrade still shows its name there, that says it)
        Sfx.play('bellHit', d(0));
      }
      return;
    }
    if (e.type === 'boonRise') {
      const u = e.unit, v = V.of(u); if (!v) return;
      const T = ['#3a1a08', '#a8701c', '#f0a830', '#ffe9a8', '#ffffff'];
      Fx.kind('pBeam', { x: u.x, y: u.y, h: 170, w: 8, T, t0: t + 0.1, life: 0.8 });
      Fx.kind('motes', { x: u.x, y: u.y - 4, w: 12, n: 14, tones: T, t0: t + 0.1, life: 0.9 });
      Fx.ring({ x: u.x, y: u.y, t0: t + 0.1, r0: 4, r1: 30, life: 0.5, tones: [T[4], T[3], T[2]] });
      v.fallT = null; v.rise = { t0: t + 0.1 };
      V.num(u, null, 0, 'RISES', 'word', t + 0.2); V.num(u, null, 0, '+' + e.heal, 'heal', t + 0.4);
      Sfx.play('bellHit', d(0.1));
    }
  },
  // ---- the Hatchling: a small whelp behind the party, from the warm egg's keepsake
  whelpOn(V) { return !!(V.F && V.F.mods && V.F.mods.whelpSpark && this.find('whelpSpark', null)); },
  whelpAt(V) {
    const hs = V.F.units.filter(q => q.side === 'hero');
    const back = hs.reduce((b, q) => (q.x < b.x ? q : b), hs[0] || { x: 200, y: FIGHT_Y });
    return { x: back.x - 48, y: (back.y || FIGHT_Y) - 2 };
  },
  drawWhelp(V, g, t) {
    if (!this.whelpOn(V)) return;
    const A = ART[artOf('whelp')]; if (!A) return;
    const st = this.wst = this.wst || {}, spit = this.whelpT != null && t - this.whelpT < 0.35;
    try { A.draw(spit ? (A.poses.attack ? 'attack' : A.rest) : A.rest, st, {}); } catch (err) { return; }
    if (!st.c) return;
    // half size, turned to face the enemies (an enemy whelp faces left); ox/oy: the sprite's corner from its feet
    const p = this.whelpAt(V), bob = Math.round(Math.sin(t * 3.2) * 1.5), s = 0.5;
    g.save(); g.imageSmoothingEnabled = false;
    g.translate(Math.round(p.x), Math.round(p.y + bob)); g.scale(-1, 1);
    g.drawImage(st.c, 0, 0, st.w, st.h, Math.round(st.ox * s), Math.round(st.oy * s), Math.round(st.w * s), Math.round(st.h * s));          // (the sheet's first frame: its colours; the rest are its shade and rims)
    g.restore();
  },
};

// ---------------------------------------------------------------- hooked into the view and the screen
(function () {
  const on = View.on, draw = View.draw, reset = View.reset;
  View.on = function (e) {
    if (e.type === 'boon') { try { BoonPop.on(this, e); } catch (err) { console.error(err); } return; }
    if (e.type === 'boonHit' || e.type === 'boonRise') { try { BoonPop.event(this, e); } catch (err) { console.error(err); } return; }
    return on.call(this, e);
  };
  View.draw = function (g, t) { BoonPop.due = BoonPop.due.filter(d => t < d.t0 || (d.fn(), false)); const r = draw.call(this, g, t); try { BoonPop.drawWhelp(this, g, t); } catch (err) {} return r; };
  View.reset = function (F) { BoonPop.pops = []; BoonPop.due = []; BoonPop.flash = {}; BoonPop.whelpT = null; return reset.call(this, F); };
  // (drawn with the damage numbers: the screen's own layer, over the stage)
  const nd = Nums.draw;
  Nums.draw = function (t, o) { const r = nd.call(this, t, o); if (App.screen === 'fight' && !(o && o.hidden)) { try { BoonPop.draw(t); } catch (err) { console.error(err); } }
    else if (App.screen === 'fight') BoonPop.wait(t);
    return r; };
})();
// (Gold Tooth) gold from the road's events doubled too
if (typeof RE !== 'undefined') { const g0 = RE.gold; RE.gold = function (s, n) { return g0.call(this, s, n > 0 && Run.runMod('goldMore') >= 1 ? n * 2 : n); }; }

// (plan 91, Double Finish) a cut opening: a white thread first (0.14 s), then a dark slit with violet lips and a gold thread along
// it, which closes again and breaks up along its own line. r: half its length. w: half its height at the middle.
if (typeof FX_KINDS !== 'undefined') Object.assign(FX_KINDS, {
  upSlit(q, e, u, dt) {
    const L = e.r, X = Math.round(e.x), Y = Math.round(e.y), m = -0.42 * (e.dir || 1), o = easeOut(clamp((dt - 0.14) / 0.06, 0, 1)), c = clamp((dt - 0.38) / 0.26, 0, 1), H = e.w * o * (1 - c * c), n = Math.round(L * easeOut(clamp(dt / 0.1, 0, 1)));
    const run = (x, y0, y1, col) => { if (y1 > y0) { q.fillStyle = col; q.fillRect(X + x, Y + Math.round(x * m) + y0, 1, y1 - y0); } };
    for (let x = -n; x <= n; x++) {
      const k = 1 - Math.abs(x) / L, h = Math.round(H * Math.pow(Math.max(0, k), 0.75));
      if (h < 1) { if (c < 1 && (dt < 0.4 || hash2(x >> 2, 7, 3) > (dt - 0.4) * 4)) run(x, 0, 1, dt < 0.2 ? '#ffffff' : '#e2ccff'); continue; }
      const lip = Math.max(1, Math.round(h * 0.3)); run(x, -h, h + 1, '#a060ff'); run(x, -h, -h + 1, '#ffffff'); run(x, h, h + 1, '#e2ccff'); run(x, -h + lip + 1, h - lip, '#1a0a34'); if (h > 4) run(x, Math.round(h * 0.15), Math.round(h * 0.15) + 1, '#ffd060');
    }
    // splinters off both ends as it closes
    if (dt > 0.2) for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, k = (dt - 0.2) * (60 + 70 * hash2(i, 3, 5)), x = s * (L * (0.5 + 0.4 * hash2(i, 9, 1)) + k), y = x * m + (hash2(i, 5, 2) - 0.5) * (10 + k * 0.6); if (u < 0.6 + 0.4 * hash2(i, 1, 8)) { q.fillStyle = i % 3 ? '#a060ff' : '#ffd060'; q.fillRect(Math.round(X + x), Math.round(Y + y), i % 3 ? 2 : 3, 1); } }
  },
});
