// staged follow-ups, filmed as a strip. window.film(o, times, crop)
(() => {
  window.__e = []; addEventListener('error', e => __e.push(e.message)); const ce = console.error; console.error = (...a) => { __e.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' ') : String(x)).join(' ')); ce(...a); };
  Store.canWrite = false; for (const k in COACH) Bank.story['taught.' + k] = true; Object.assign(Bank.story, { metMage: true, metDuelist: true, metArcher: true, metHealer: true, cleared1: true, intro: true });
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#000;display:none;image-rendering:pixelated'; document.body.appendChild(cv);
  window.hideFilm = () => { cv.style.display = 'none'; };
  const M = id => Object.assign({}, (BOONS[id] && BOONS[id].mod) || UPGRADES[id].mod);
  window.stage = o => {
    Coach.start = () => false; const at = k => { const u = { kind: k }; return u; };
    const L = (o.on || ['hero', 'duelist', 'healer']).slice(1).map(at), d = withParty(FIGHTS[o.foes || 'pack'], L, (o.bench || []).map(at));
    App.runKind = null; App.fight = o.foes || 'pack'; const P = {}; for (const id of o.party || []) for (const k in M(id)) { if (P[k] === undefined) P[k] = FIGHT_MODS[k]; modAdd(P, k, M(id)[k]); }
    beginFight(d, o.seed || 3, P); const F = App.F; for (const u of F.units.concat(F.bench)) if (u.side === 'hero') { for (const id of (o.own || {})[u.kind] || []) for (const k in M(id)) modAdd(u.mods, k, M(id)[k]); u.st.crit = ((o.crit || {})[u.kind]) || 0; u.hp = u.hpMax; } else { u.hp = u.hpMax = o.hp || 9000; }
    F.odOn = true; return F;
  };
  const real = (F, B, dt) => { App.wall += dt; App.acc += dt * View.rate(F.t + App.acc); while (App.acc >= STEP) { if (B) botStep(B); F.step(); App.acc -= STEP; } const t = F.t + App.acc; View.update(t); return t; };
  // o.who acts with o.cmd (function of F); o.prep(F). times: seconds after the first follow-up's event. crop: [x, y, w, h] in the 640 x 360 picture
  window.film = (o, times, crop = [0, 60, 640, 360], cols = 4, scale = 1) => {
    App.hold = true; const F = stage(o), B = botMake(F, { seed: 5, skill: 1 }), u = F.units.find(q => q.kind === (o.who || 'hero')), E = F.units.filter(q => q.side === 'enemy'), T00 = performance.now(), lim = T00 + 25000; let g = 0, last = 0, acted = false, T = null, evs = [];
    if (F.intro) { while (F.t < F.intro.end + 0.1 && g++ < 5000) F.step(); View.update(F.t); }
    const seen = View.on; View.on = function (e) { if (e.type === 'follow') { evs.push(e.id + (e.crit ? '!' : '') + ' ' + e.dmg + '@' + e.at.toFixed(2)); if (T == null && !o.trig) T = App.wall; } if (o.trig && T == null && o.trig(e)) T = App.wall; return seen.call(this, e); };
    for (const q of F.units) q.next = q === u ? F.now : F.now + 50;
    while (!acted && performance.now() < lim) { if (F.phase === 'menu') { if (F.turn === u) { u.focus = 8; if (o.prep) o.prep(F, E, u); acted = F.choose(o.cmd ? o.cmd(F, E, u) : { cmd: 'attack', target: E[0].id }) !== false; if (!acted) return 'refused'; if (o.hold) for (const q of F.units) if (q !== u) q.next = F.now + 80; break; } F.choose({ cmd: 'brace' }); } botStep(B); F.step(); if (F.t - last > 0.05) { last = F.t; View.update(F.t); } }
    if (o.fromStart) T = App.wall;
    const N = times.length, S = App.ctx.canvas, k = S.width / 640, W = Math.round(crop[2] * scale), H = Math.round(crop[3] * scale); cols = Math.min(cols, N); cv.width = W * cols; cv.height = H * Math.ceil(N / cols); const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; let i = 0, worst = 0, nf = 0; const neg = times.filter(q => q < 0).length, buf = []; const put = (src, whole) => { const X = (i % cols) * W, Y = Math.floor(i / cols) * H; if (whole) c.drawImage(src, X, Y); else c.drawImage(src, crop[0] * k, crop[1] * k, crop[2] * k, crop[3] * k, X, Y, W, H); c.fillStyle = '#fff'; c.font = '10px monospace'; c.fillText(times[i].toFixed(2), X + 3, Y + 10); i++; };
    while (i < N && performance.now() < lim) {
      if (o.tick) o.tick(F, E, u); if (F.over && !App.overAt) App.overAt = App.wall; const w0 = performance.now(), t = real(F, B, 1 / 60); render(t); nf++; worst = Math.max(worst, performance.now() - w0); if (T == null && o.fromDone && F.act && F.act.done) T = App.wall; if (neg && T == null) { const b = document.createElement('canvas'); b.width = W; b.height = H; const x = b.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(S, crop[0] * k, crop[1] * k, crop[2] * k, crop[3] * k, 0, 0, W, H); buf.push([App.wall, b]); if (buf.length > 90) buf.shift(); }
      if (T != null && i < neg) while (i < neg) { const w = T + times[i]; put(buf.reduce((a, b) => (Math.abs(b[0] - w) < Math.abs(a[0] - w) ? b : a))[1], true); }
      if (T == null) { if (F.phase === 'gap' && F.lastAct && F.lastAct.actor === u && !evs.length && !o.trig && F.t > F.gapT + 1) return 'no follow-up'; continue; }
      while (i < N && App.wall - T >= times[i] - 1e-6) put(S);
    }
    View.on = seen; cv.style.display = 'block'; const s = Math.min(innerWidth / cv.width, innerHeight / cv.height); cv.style.width = Math.floor(cv.width * s) + 'px'; return JSON.stringify({ evs, over: F.over, errors: __e.slice(-4), ms: Math.round(performance.now() - T00), slow: Math.round(worst), frames: nf, size: [cv.width, cv.height] });
  };
})();
'ready';
