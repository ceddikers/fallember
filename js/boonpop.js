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
    const s = Run.s, own = !u ? null : u.kind === 'hero' ? s.gear : ((s.party || []).find(p => p.kind === u.kind) || {}).gear;
    for (const p of own || []) { const fx = p && GEAR[p.id] && gearFx(GEAR[p.id], p.lv || 0); if (fx && key in fx) return 'gear.' + p.id; }
    return null;
  },
  on(V, e) {
    const id = this.find(e.key, e.unit); if (!id || e.key === 'coinFlip') return;          // (Six-Shot's coin says its own name as it lands: js/gunman.js)
    const S = Run.s || this.own, C = S.boonFired = S.boonFired || {}; C[id] = (C[id] || 0) + 1;
    // a boon that fires as the fight starts waits for the intro to end
    const F = V.F, t0 = Math.max(e.t, F && F.intro ? F.intro.end + 0.2 : 0);
    // the same boon on the same one, close together, makes one pop
    if (this.pops.some(p => p.id === id && p.u === e.unit && Math.abs(p.t0 - t0) < 0.6)) return;
    const stack = this.pops.filter(p => p.u === e.unit && p.t0 > t0 - 0.9).length;
    this.pops.push({ id, u: e.unit, t0: t0 + stack * 0.22, named: C[id] <= 3 });
    if (BOON_COUNTERS.some(c => c[0] === e.key)) this.flash[e.key + (e.unit ? '@' + e.unit.kind : '')] = e.t;
    Sfx.play('uiMove', Math.max(0, t0 + stack * 0.22 - F.t));
  },
  // where a pop stands: over the one it helped, or over the middle of the party
  spot(V, u) {
    const hs = u ? [u] : (V.F ? V.F.living('hero') : []);
    if (!hs.length) return { x: AW / 2, y: 140 };
    const x = hs.reduce((n, q) => n + (V.of(q) ? V.of(q).x : q.x), 0) / hs.length, top = Math.min(...hs.map(q => q.y - ((ART[artOf(q.kind)] || {}).tall || 60)));
    return View.toUI(x, top - 14);
  },
  // (plan 70) a close-up hides the pops: an upgrade that still has its name to show waits for it to end
  wait(t) { let n = 0; for (const p of this.pops) if (p.named && p.id.startsWith('up.')) p.t0 = Math.max(p.t0, t + 0.05 + n++ * 0.22); },
  // a line of text at (x, y) that a boon's name would cover: how far down it goes to be clear of it (main.js, View.sayLines)
  clear(x, y, hw, t) { let d = 0; for (const p of this.pops) if (p.at && p.at[3] === t && Math.abs(p.at[0] - x) < hw + 40 && y + d > p.at[1] - 1 && y + d - 9 < p.at[2]) d = p.at[2] + 10 - y; return d; },
  draw(t) {
    const V = View, F = V.F; if (!F) return;
    this.pops = this.pops.filter(p => t < p.t0 + 1.4);
    for (const p of this.pops) {
      const k = t - p.t0; if (k < 0) continue;
      const a = Math.min(uiEase(k, 0.12), 1 - clamp((k - 1.0) / 0.4, 0, 1)), at = this.spot(V, p.u), x = Math.round(at.x), y = Math.round(at.y - Math.min(k, 0.5) * 16);
      const g = UI.g; g.save(); g.globalAlpha = a;
      const pop = k < 0.1 ? 1 + (0.1 - k) * 4 : 1; p.at = [x, y - 12, y + (p.named ? 26 : 14), t];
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
      if (!q || turn || (!q.turn && c.n > q.n)) cnt[e] = { n: c.n, max: c.max, turn, hop: Math.min(hop, q ? q.hop : 9) }; else q.hop = Math.min(q.hop, hop);
    }
    for (const e in cnt) if (!all.includes(e)) all.push(e);
    let show = all;
    if (all.length > 8) { const keep = new Set(all.filter(e => cnt[e]).slice(-7)); for (let i = all.length - 1; i >= 0 && keep.size < 7; i--) keep.add(all[i]); show = all.filter(e => keep.has(e)); }
    show.forEach((e, i) => {
      const c = cnt[e], own = !e.startsWith('gear.') && !e.startsWith('up.'), hop = c ? c.hop : 9, x = 8 + (i % 4) * 24, y = 22 + (i >> 2) * 26, by = y - (hop < 0.2 ? Math.round(4 * Math.sin(Math.PI * hop / 0.2)) : 0);
      const n = own ? Run.owns(e) : 1, w = own ? boonWho(e) : null;
      boonIconDraw(boonId(e), x, by, { on: App.fightTip === e || hop < 0.5 || (c && c.n === c.max - 1) });
      if (w && KITS[w]) uiText(r2Initial(w), x + 1, by + 7, { color: typeof IT_WHO !== 'undefined' && IT_WHO[w] ? IT_WHO[w][1] : '#ffffff', edge: 'line' });
      if (c) { const s = String(c.n), sw = uiTextW(s) + 4; slab(UI.g, x + 22 - sw, by + 15, sw + 2, 9, 2, '#120d0e'); uiText(s, x + 21, by + 23, { color: c.n === c.max - 1 ? '#ffd27a' : HY.cream, align: 'right' }); }
      else if (n > 1) uiText(boonMaxOf(e) > 1 ? BOON_ROMAN_OF(n) : 'x' + n, x + 23, by + 23, { color: HY.gold, edge: 'line', align: 'right' });
      if (own) App.fightBoonHits.push({ id: e, x, y: y + off });
      else Tips.add(x, y + off, 22, 22, this.name(e), e.startsWith('gear.') ? gearText(GEAR[e.slice(5)]) : UPGRADES[e.slice(3)].text);
    });
    if (show.length < all.length) uiText('+' + (all.length - show.length), 8 + 3 * 24 + 11, 63, { color: HY.dim, edge: 'line', align: 'center' });
  },
  // what the engine sends beside the pops: an extra hit, a fighter back up
  event(V, e) {
    const t = e.t, d = q => Math.max(0, t + q - V.F.t);
    if (e.type === 'boonHit') {
      const u = e.unit, c = SigFx.body(V, u);
      if (e.kind === 'twice') {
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
      } else if (e.kind === 'upMask' || e.kind === 'upNotYet') {
        // (plan 70, Second Mask, Not Done Yet) still up, at 1 HP: a hard flash and a ring in their own colour
        const T = e.kind === 'upMask' ? ['#5a1420', '#c03048', '#ff7a8a', '#ffffff'] : ['#6a4a10', '#d8a030', '#ffe08a', '#ffffff'];
        Fx.ring({ x: c.x, y: c.y, t0: t, r0: 4, r1: 46, life: 0.45, tones: [T[3], T[2], T[1]] });
        Fx.ring({ x: c.x, y: c.y, t0: t + 0.08, r0: 2, r1: 28, life: 0.4, tones: [T[3], T[1], T[0]] });
        V.lights.push({ x: c.x, y: c.y, r: 70, col: e.kind === 'upMask' ? [255, 110, 130] : [255, 220, 130], a: 0.5, t0: t, life: 0.5 });
        const B = (Run.s || BoonPop.own || {}).boonFired || {}; if ((B[e.kind === 'upMask' ? 'up.secondMask' : 'up.notDoneYet'] || 0) >= 3) V.num(u, null, 0, 'STILL UP', 'word', t + 0.1);          // (while the upgrade still shows its name there, that says it)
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
  View.draw = function (g, t) { const r = draw.call(this, g, t); try { BoonPop.drawWhelp(this, g, t); } catch (err) {} return r; };
  View.reset = function (F) { BoonPop.pops = []; BoonPop.flash = {}; BoonPop.whelpT = null; return reset.call(this, F); };
  // (drawn with the damage numbers: the screen's own layer, over the stage)
  const nd = Nums.draw;
  Nums.draw = function (t, o) { const r = nd.call(this, t, o); if (App.screen === 'fight' && !(o && o.hidden)) { try { BoonPop.draw(t); } catch (err) { console.error(err); } }
    else if (App.screen === 'fight') BoonPop.wait(t);
    return r; };
})();
// (Gold Tooth) gold from the road's events doubled too
if (typeof RE !== 'undefined') { const g0 = RE.gold; RE.gold = function (s, n) { return g0.call(this, s, n > 0 && Run.runMod('goldMore') >= 1 ? n * 2 : n); }; }
