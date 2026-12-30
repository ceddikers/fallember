// Whole fights in a real browser, played by Auto with the clock run fast: for errors and speed. Open tools/playroad.html?fight=wardenAct&auto=1&lv=24&act=4 , then load this file in it:
//   document.head.append(Object.assign(document.createElement('script'), { src: 'still/fullfight.js' }))
//   FullFight.run('rivalAct saintAct kite'.split(' '))     then read FullFight.out, FullFight.now      FullFight.stop = true ends it
//   await FullFight.speed('moth', null, 'lmBuffet')        how long one picture takes, standing and in each move (middle / slowest twentieth, in ms)
// Everybody in the party is healed at half health, and the enemies are pushed to 45% after 35 seconds and to 12% after 65, so their later parts are played too.
// FullFight.tough: how many times their health everybody in the party has.  FullFight.draw: every how many frames a picture is drawn.
// FullFight.each = F => ...: called every frame, to hold something in place (the rival's third duel ends when he pushes Ash off the bridge).
const FullFight = {
  out: [], errs: [], now: '', stop: false, draw: 5, tough: 3, each: null, clock: 0,
  start() {
    if (this.on) return; this.on = true; window.requestAnimationFrame = () => 0; if (typeof Away !== 'undefined') Away.blind = () => false;          // (a hidden tab draws nothing otherwise)
    Store.canWrite = false; Error.stackTraceLimit = 30; this.clock = App.last || performance.now();
    window.addEventListener('error', e => this.errs.push(e.message)); const ce = console.error; console.error = (...a) => { this.errs.push(a.map(x => (x && x.stack ? this.short(x) : String(x))).join(' ').slice(0, 500)); ce.apply(console, a); };
    const s0 = smTrack; window.smTrack = function (K, P, base, ...r) { const k = K.find(q => !P[q.pose]); if (k) FullFight.errs.push('a pose that is not there: ' + k.pose + ' (keys ' + K.map(q => q.pose).join(',') + '; body with ' + Object.keys(P).slice(0, 5).join(',') + '; ' + (App.F.act ? App.F.act.id + ' by ' + App.F.act.actor.kind : 'no move') + ')'); return s0(K, P, base, ...r); };
    const r0 = this.r0 = render; let k = 0; window.render = t => { if (this.draw && (k++ % this.draw) === 0) r0(t); }; const ch = new MessageChannel(); this.Q = []; ch.port1.onmessage = () => { const f = this.Q.shift(); if (f) f(); }; this.nap = () => new Promise(r => { this.Q.push(r); ch.port2.postMessage(0); });
  },
  short(e) { return String(e.stack || e.message || e).replace(/https?:\/\/[^/]+\//g, '').replace(/\?v=[^:)]*/g, '').split('\n').slice(0, 7).join(' | '); },
  begin(nm) {
    const D = FIGHTS[nm]; App.auto = true; App.autoAt = App.autoFor = null; App.overAt = 0; App.hold = null; Run.s.path = []; if (typeof LevelShow !== 'undefined') LevelShow.on = null; const X = {}, d0 = Run.dress; for (const k in D) if (!/^(name|heroes|enemies|party|bench|field)$/.test(k)) X[k] = D[k];          // (what a fight says about itself: which duel, which part)
    Run.dress = function (def) { def.enemies.forEach((e, i) => { for (const k in D.enemies[i] || {}) if (!/^(kind|x|y|hp|hpMax|stats)$/.test(k)) e[k] = D.enemies[i][k]; }); return d0.call(this, Object.assign(def, X)); };
    try { Run.fight({ name: D.name, kinds: D.enemies.map(e => e.kind), field: D.field }, 'elite'); } finally { Run.dress = d0; } const F = App.F; for (const u of F.units) if (u.side === 'hero') u.hp = u.hpMax = Math.round(u.hpMax * this.tough); return F;
  },
  async run(L, max = 95) {
    this.start(); this.stop = false;
    for (const nm of L) {
      if (this.stop) break; this.now = nm; const E0 = this.errs.length, w0 = performance.now(), seen = new Set(), bad = new Set(); let F, p = 0, n = performance.now(), idle = 0;
      try { F = this.begin(nm); } catch (e) { this.out.push(nm + ' DID NOT START ' + this.short(e)); continue; }
      while (F.t < max && App.F === F && !(F.over && App.wall - App.overAt > 1.2)) {
        this.clock += 1000 / 30; try { frameBody(this.clock); } catch (e) { bad.add('t' + F.t.toFixed(1) + ' ' + (F.act ? F.act.id : '-') + ' ' + this.short(e)); if (bad.size > 5) break; } finally { uikitFrameEnd(); }
        if (this.each) this.each(F); if (F.act && F.act.actor && F.act.actor.side === 'enemy') seen.add(F.act.id); idle = F.act ? 0 : idle + 1; if (idle > 900) { bad.add('nobody did anything for 30 seconds from t' + (F.t - 30).toFixed(0)); break; }
        for (const u of F.units) if (u.side === 'hero' && u.hp > 0 && u.hp < u.hpMax * 0.5) u.hp = u.hpMax; else if (u.side === 'enemy' && F.t < 30 && u.hp > 0 && u.hp < u.hpMax * 0.55) u.hp = Math.round(u.hpMax * 0.55);
        const k = p < 1 && F.t > 35 ? 0.45 : p < 2 && F.t > 65 ? 0.12 : 0; if (k) { p++; for (const u of F.units) if (u.side === 'enemy' && u.hp > u.hpMax * k) u.hp = Math.round(u.hpMax * k); }
        if (performance.now() - n > 60) { await this.nap(); n = performance.now(); }
      }
      this.out.push(nm + ' ' + (F.over || 'going on') + ' t' + F.t.toFixed(0) + ', moves ' + [...seen].join(',') + (bad.size ? '  BROKE ' + [...bad].join(' ;; ') : '') + (this.errs.length > E0 ? '  ERRORS ' + this.errs.slice(E0, E0 + 3).join(' ;; ') : '') + ' (' + ((performance.now() - w0) / 1000).toFixed(0) + ' s)');
    }
    this.now = 'done'; return this.out;
  },
  async speed(kind, def, only) {
    this.start(); const K = KITS[kind], ids = only ? only.split(',') : [...new Set([].concat(K.pattern || [], K.moves || []).flat(3).filter(x => typeof x === 'string' && MOVES[x] && MOVES[x].blows))], ST = [], O = [];
    for (const id of ids) try {
      const D0 = FIGHTS[def] || FIGHTS[kind + 'Act'] || FIGHTS[kind], d = D0.heroes && D0.heroes.length > 1 ? D0 : withParty(D0, [{ kind: 'mage' }, { kind: 'duelist' }], []), F = App.F = makeFight(d, { seed: 3, windows: 'normal', mods: {} }); App.screen = 'fight'; const f = d.field || fieldFor(d, null); if (!Stage.cache[f] && Stage.warmOne) Stage.warmOne(f); Stage.use(f); View.reset(F); Fx.clear();
      const u = F.units.find(q => q.side === 'enemy' && q.kind === kind); for (const q of F.units) q.hp = q.hpMax = 1e6; const step = T => { while (F.t < T && !F.over) { F.step(); View.update(F.t); } }, pic = () => { const q = performance.now(); this.r0(F.t); return performance.now() - q; };
      for (let i = 0; i < 8; i++) { step(F.t + 0.05); const m = pic(); if (i > 2) ST.push(m); } F.turn = u; fightStart(F, u, id, F.living('hero')[0]); const a = F.act, T0 = a.t0, B = a.blows.map(b => b.L).filter(isFinite), end = Math.min((B.length ? Math.max(...B) : T0 + 1.5) + 0.7, T0 + 12), M = []; for (let s = T0 + 0.05; s < end; s += 0.1) { step(s); M.push(pic()); } M.sort((x, y) => x - y); O.push(id + ' ' + M[M.length >> 1].toFixed(0) + '/' + M[Math.floor(M.length * 0.95)].toFixed(0)); await this.nap();
    } catch (e) { O.push(id + ' ' + e.message); }
    ST.sort((x, y) => x - y); return kind + ' standing ' + ST[ST.length >> 1].toFixed(0) + ' | ' + O.join(', ');
  },
};
