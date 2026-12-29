'use strict';
// THE FOLLOW-UP EQUIPMENT, what's seen of it (2026-12-29). The rules are in js/followup-gear.js, the moves in js/plus/followup.js and js/followfx.js. This adds:
//   from the bench (Warm-Up Jacket)   Simon, Sophie and Celestia come in from the side for their follow-up and are gone again. (Tess has her own leap, FollowFx.leapIn)
//   one after another (Dominoes)      whoever goes on to the next enemy sets off from where they are, not from home
//   the copies (Copybook)             little pages at Sophie's back, in the colors of what's written on them. The one she uses turns into the spell
//   the call (Signal Lamp)            a small brass lamp over whoever will answer
//   Dominoes                          a notch on every enemy's bar, and an icon on whoever is under it
// and an icon to point at for each.
if (typeof document !== 'undefined' && typeof FollowFx !== 'undefined' && typeof fuGearSet === 'function') (function followUpGear() {
  const s01 = u => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); }, wears = (u, k) => (u && u.side === 'hero' && u.mods && u.mods[k]) || 0, nameOf = u => u.name || KITS[u.kind].name;
  const safe = f => { try { return f(); } catch (err) { console.error(err); return undefined; } };

  // ---------------------------------------------------------------- where they set off from
  // a body for somebody on the bench, for as long as their follow-up takes. home: where the move thinks they stand
  const IN = { mage: 0.17, healer: 0.17 }, guests = [];
  const of0 = View.of; View.of = function (u) { const v = of0.apply(this, arguments); if (v || !guests.length) return v; const g = guests.find(q => q.w === u && this.vis.includes(q.v)); return g ? g.v : v; };
  function enter(V, w, t0) {
    const H = V.F.living('hero'), dir = V.dirOf(w), back = H.reduce((b, q) => ((q.x - b.x) * dir < 0 ? q : b), H[0] || w), Y = Math.min(...H.map(q => q.y)) + 20, off = dir > 0 ? -44 : AW + 44, walks = w.kind in IN;
    // (the two who cast jump up to 110 forward from where they stand: that puts them right behind the party)
    const u = Object.create(w, { x: { value: walks ? back.x - dir * 144 : off, writable: true }, y: { value: Y, writable: true } }), v = V.mkVis(u);
    v.guest = true; v.x = off; V.vis.push(v); const g = { w, v, dir, out: walks ? Math.max(0, (u.x - off) * dir) : 0, t0 }; guests.push(g);
    if (walks && typeof Fx !== 'undefined') { const T = mfxTones(w.kind === 'mage' ? 'wisp' : 'light'); for (let i = 0; i < 5; i++) Fx.kind('motes', { x: lerp(off, back.x - dir * 34, (i + 1) / 5), y: Y - 14, w: 14, n: 4, tones: T, t0: t0 + 0.03 * i, life: 0.55 }); Fx.dust({ x: back.x - dir * 40, y: Y, dir: -dir, n: 4, t0: t0 + 0.06 }); Sfx.play('whoosh', Math.max(0, t0 - V.F.t)); }
    return g;
  }
  const leave = V => { for (let i = guests.length - 1; i >= 0; i--) { const g = guests[i]; if (g.v.react && V.vis.includes(g.v)) continue; V.vis = V.vis.filter(v => v !== g.v); guests.splice(i, 1); } };
  const ra = View.reactAt; View.reactAt = function (v, t) {
    const r = ra.apply(this, arguments), R = v.react; if (!r || !R) return r;
    if (R.fgFrom) { const q = t - R.t0, k = R.kind === 'fkBlade' ? (q < 0.1 ? 1 : 0) : 1 - s01(q / 0.16); r.dx += Math.round(R.fgFrom.x * k); r.dy += Math.round(R.fgFrom.y * k); r.dz += Math.round(R.fgFrom.z * k); }
    const g = v.guest && guests.length ? guests.find(q => q.v === v) : null;
    if (g && g.out) { const q = t - R.t0, L = this.reactOf(v, R.kind).life, a = clamp(q / IN[g.w.kind], 0, 1); r.dx -= Math.round(g.dir * g.out * ((R.fgFrom ? 0 : (1 - a) * (1 - a)) + s01((q - L * 0.6) / (L * 0.36)))); }
    return r;
  };
  for (const id of ['cutIn', 'fanFlames', 'secondBlade', 'looseMagic', 'answerLight', 'draw']) {
    const f0 = FollowFx[id]; FollowFx[id] = function (V, e, t0) {
      const w = id === 'draw' ? e : e.from, body = id === 'draw' || !e.again && !e.row;
      let v = V.of(w); if (!v && id !== 'draw' && body && w.kind !== 'archer' && fuBenched(V.F, w)) { enter(V, w, t0); v = V.of(w); }
      const old = v && v.react, st = body && old && /^f[uk]/.test(old.kind) && !(id === 'draw' && fuBenched(V.F, w)) ? safe(() => V.reactAt(v, V.F.t)) : null;
      if (st && id !== 'draw') e.over = { x: st.dx, y: st.dy - st.dz };
      if (id === 'looseMagic' && !e.again) { const p = used(w, e.el, t0); if (p) e.page = p; }
      const r = f0.apply(this, arguments);
      if (st && v.react && v.react !== old) v.react.fgFrom = { x: st.dx, y: st.dy, z: st.dz };
      return r;
    };
  }
  const tick0 = FollowFx.tick; FollowFx.tick = function (V) { const r = tick0.apply(this, arguments); leave(V); return r; };
  const rs0 = FollowFx.reset; FollowFx.reset = function () { guests.length = 0; return rs0.apply(this, arguments); };

  // ---------------------------------------------------------------- the copies: up to four pages at her back
  const BOOK = new WeakMap(), GONE = 0.3;
  function pages(u, t) {
    const E = u.fuCopies || [], B = BOOK.get(u) || { L: [], out: [] }, L = []; let i = 0;
    for (const el of E) { let j = i; while (j < B.L.length && B.L[j].el !== el) j++; if (j < B.L.length) { L.push(B.L[j]); i = j + 1; } else L.push({ el, t0: t }); }
    for (const p of B.L) if (!L.includes(p)) B.out.push(Object.assign(p, { end: t }));
    B.L = L; B.out = B.out.filter(p => t - p.end < GONE && t >= p.end); BOOK.set(u, B); return B;
  }
  // the page she uses: where it was as she went for it
  function used(u, el, t0) { const B = BOOK.get(u), p = B && (B.out.find(q => q.el === el && q.x != null && !q.cast) || (wears(u, 'fuCopyKeep') ? B.L.find(q => q.el === el && q.x != null) : null)); if (!p || !wears(u, 'fuCopy')) return null; p.cast = t0; return { x: p.x, y: p.y }; }
  const PAPER = ['#8c90a8', '#d4d8e6', '#fdf8e8'], INK = { frost: '.i./iii/.i.', storm: '..i/iii/i..', water: '.i./iii/iii', earth: 'iii/iii/iii', wind: 'iii/.../iii', fire: '.i./.ii/iii', light: 'i.i/.i./i.i' };
  function page(q, x, y, el, k, tilt) {
    const T = mfxTones(el), X = Math.round(x), Y = Math.round(y), w = Math.max(1, Math.round(7 * k)), R = (INK[el] || INK.light).split('/'), px = (a, b, c) => fxPx(q, X + a, Y + b, c);
    for (let j = -1; j <= 9; j++) for (let i = -1; i <= w; i++) { const s = Math.round(tilt * (j - 4) * 0.25), edge = j < 0 || j > 8 || i < 0 || i >= w; if (edge && (j < 0 || j > 8) && (i < 0 || i >= w)) continue; px(i - (w >> 1) + s, j - 4, edge ? '#1a1626' : i === w - 1 ? PAPER[0] : j === 8 ? PAPER[1] : PAPER[2]); }
    if (w > 5) { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (R[j][i] === 'i') px(i - 1 + Math.round(tilt * (j - 2) * 0.25), j - 2, T[1]); px(-2 + Math.round(tilt * 0.5), 2, T[2]); px(-1 + Math.round(tilt * 0.5), 2, T[2]); px(0 + Math.round(tilt * 0.5), 2, T[2]); }
  }
  // how much of it shows: it goes with the rest of the interface in an ultimate or a pair move, and with a fighter who isn't in the picture
  const shown = (V, t) => 1 - clamp(Math.max(HeroFx.cut ? HeroFx.cut(t) : 0, V.sceneHide ? V.sceneHide(V.F, t) : 0), 0, 1), seen = (v, k) => k * (v.alpha == null ? 1 : clamp(v.alpha, 0, 1));
  function book(V, q, t, vis) {
    for (const u of V.F.units) {
      if (!wears(u, 'fuCopy') || u.down || u.off) continue; const v = V.of(u); if (!v || !v.p) continue; q.globalAlpha = seen(v, vis);
      const B = pages(u, t), n = B.L.length, dir = V.dirOf(u) || 1;
      B.L.forEach((p, i) => { const a = (i - (n - 1) / 2) * 0.46, k = clamp((t - p.t0) / 0.22, 0, 1), up = easeOut(k); p.x = v.x - dir * (Math.cos(a) * 31 * (0.4 + 0.6 * up)); p.y = v.y + (v.lift || 0) - 24 + Math.sin(a) * 33 + Math.sin(t * 2.2 + i * 1.3) * 1.4; page(q, p.x, p.y, p.el, up, Math.sin(t * 1.7 + i * 2) * 0.8 - dir * a); });
      for (const p of B.out) if (p.x != null) { const k = (t - p.end) / GONE; for (let i = 0; i < 6; i++) { const h = hash2(i, 3, 17), r = 3 + 9 * k; if (h > k) fxPx(q, Math.round(p.x + Math.cos(i * 1.05) * r), Math.round(p.y + Math.sin(i * 1.05) * r), mfxTones(p.el)[2 + i % 3]); } }
    }
  }

  // ---------------------------------------------------------------- the call: who will answer it, as js/followup-gear.js picks them
  function answers(F) {
    const S = F && F.fuCalling; if (!S || F.over) return null; const L = F.living('hero').filter(o => o !== S.by && fuAble(o)), a = F.act && F.act.actor.side === 'hero' ? F.act.actor : F.turn && F.turn.side === 'hero' ? F.turn : null;
    const by = a && a !== S.by ? a : L.slice().sort((x, y) => x.next - y.next || x.id - y.id)[0]; return L.filter(o => o !== by && !(F.act && F.act.partner === o)).sort((x, y) => y.next - x.next || x.id - y.id)[0] || null;
  }
  const LAMP = ['...h...', '..h.h..', '..bbb..', '.bBBBb.', '.byyyb.', '.bywyb.', '.byyyb.', '.bBBBb.', '..bbb..'], LC = { h: '#9a6a20', b: '#5e3a10', B: '#dca844', y: '#ffc030', w: '#ffffff' };
  let lampOn = null;
  function lamp(V, q, t, vis) {
    const u = answers(V.F); if (!u) { lampOn = null; return; } if (!lampOn || lampOn.u !== u) lampOn = { u, t0: t };
    const v = V.of(u); if (!v || !v.p) return; const al = seen(v, vis); if (al < 0.04) return; q.globalAlpha = al; const k = easeOut(clamp((t - lampOn.t0) / 0.25, 0, 1)), sw = Math.sin(t * 2.6) * 1.2, X = Math.round(v.x + 1 + sw), Y = Math.round(v.y + (v.lift || 0) - (v.art.tall || 46) - 7 - (u.fuLit ? 11 : 0) - 6 * (1 - k)), on = Math.floor(t * 2.4) % 3 !== 0;          // (it blinks: that's what a signal lamp does)
    LAMP.forEach((row, j) => { for (let i = 0; i < 7; i++) { const c = row[i]; if (c === '.') continue; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (!LAMP[j + b] || (LAMP[j + b][i + a] || '.') === '.') fxPx(q, X - 3 + i + a, Y - 4 + j + b, '#0c0810'); } });
    LAMP.forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] !== '.') fxPx(q, X - 3 + i, Y - 4 + j, !on && (row[i] === 'y' || row[i] === 'w') ? '#8a5418' : LC[row[i]]); });
    if (on) { for (const [a, b] of [[-6, 0], [6, 0], [-5, -4], [5, -4]]) fxPx(q, X + a, Y + 1 + b, '#ffe08a'); if (al > 0.5 && t >= (lampOn.lit || 0)) { lampOn.lit = t + 0.14; V.lights.push({ x: X, y: Y, r: 26, col: [255, 210, 110], a: 0.2, t0: t, life: 0.2 }); } }
  }
  // (after everything else on this layer: a move of the party's clears it first, js/plus/party-kit.js)
  const df0 = View.drawFx; View.drawFx = function (q, t) { const r = df0.apply(this, arguments); if (!this.F) return r; const vis = shown(this, t); q.save(); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; safe(() => book(this, q, t, vis)); safe(() => lamp(this, q, t, vis)); q.restore(); return r; };

  // ---------------------------------------------------------------- Dominoes on the enemies' bars
  const alone = F => F.units.concat(F.bench || []).filter(h => h.side === 'hero').length < 2;          // (a duel: nobody to follow up on, so nothing about it is shown)
  const least = F => (F && !F.over && !alone(F) ? F.living('hero').reduce((m, h) => Math.max(m, wears(h, 'fuTopple')), 0) : 0);
  window.fuNotch = function (F, u, x, y, W, H) {
    const T = least(F); if (!T || u.down) return; const X = Math.round(x) + Math.round((W - H - 2) * T), Y = Math.round(y), low = u.hp < u.hpMax * T;
    uiBox(X - 1, Y - 2, 3, H + 4, '#0a0607'); uiBox(X, Y - 1, 1, H + 2, low ? '#ffffff' : '#ece4d8');
  };

  // ---------------------------------------------------------------- what's on them, as icons to point at
  const P = { k: '#1a1626', w: '#ffffff', l: '#d4dcea', s: '#8e9ab4', d: '#4e5870', y: '#ffe08c', o: '#e0a038', b: '#a8683a', B: '#5a3420', c: '#c49a74', C: '#f0dcb4', u: '#7cc0ee', U: '#2f58a8', r: '#e8584c', t: '#ece4d8', T: '#a8a0b8' };
  const S = (id, rows) => { STATUS_ART[id] = { pal: P, rows: rows.split('/') }; };
  S('fgWarm', '.bb.bb./bccwccb/bccwccb/b.cwc.b/..cwc../..cwc../..bbb..'); S('fgWatch', '...o.../..ooo../.owwwo./owwkwwo/owwkkwo/.owwwo./..ooo..');
  S('fgCopies', '......./wwwUwww/wwwUwww/wwwUwww/wwwUwww/UUUUUUU/...U...'); S('fgCalled', '..o.o../.ooooo./.oyyyo./.oywyo./.oyyyo./.ooooo./..bBb..');
  S('fgGuard', '.uUUUu./uUUyUUu/uUUyUUu/uUyyyUu/.uUyUu./.uUUUu./...u...'); S('fgLow', 'tttt.../tkt.r../ttt..r./ttkt.r./tttt.rr/.....r./.......');
  if (typeof Tips !== 'undefined') { const ta0 = Tips.add; Tips.add = function (x, y, w, h, title, body, gid, left) { return ta0.call(this, x, y, w, h, title, body, gid && /^fg[A-Z]/.test(gid) && !GLOSS[gid] ? null : gid, left); }; }          // (they have no page in the Glossary)
  const EL = Object.fromEntries((typeof ARCHIVE_ELS !== 'undefined' ? ARCHIVE_ELS : []).map(q => [q[0], q[1]])), many = (n, one, more) => n + ' ' + (n > 1 ? more : one);
  const us0 = unitStatuses; unitStatuses = function (F, u) {
    const L = us0.apply(this, arguments); if (!F || !F.units || !u || u.down) return L; const add = (id, name, n, desc) => L.push({ id, icon: id, n, name, desc });
    const one = alone(F); if (u.side === 'enemy') { const W = one ? [] : F.living('hero').filter(h => wears(h, 'fuTopple') && u.hp < u.hpMax * h.mods.fuTopple); if (W.length) add('fgLow', 'Dominoes', 0, `Below ${Math.round(100 * least(F))}% HP. When an ally's attack hits this enemy, ${W.map(nameOf).join(' and ')} will follow up.`); return L; }
    if (u.side !== 'hero' || !u.mods) return L;
    if (answers(F) === u) add('fgCalled', 'Signal Lamp', 0, `${nameOf(u)} follows up on the next ally attack.`);
    if (wears(u, 'fuNth') && F.units.includes(u) && !one) { const n = Math.max(1, u.mods.fuNth - (u.fuCount || 0)); add('fgWarm', 'Warm-Up Jacket', n, `${nameOf(u)} follows up ${n > 1 ? `after ${n} more ally attacks` : 'on the next ally attack'}.${n > 1 ? ' An attack with every press CLEAN counts as 2.' : ''}`); }
    if (wears(u, 'fuWatch')) { const used2 = u.watchUsed || 0; if (u.watchReady || !used2) add('fgWatch', 'Stopwatch', 0, `The next basic attack doesn't end ${nameOf(u)}'s turn${one ? '' : ', and all other active allies follow up on it'}.`); else if (!one && used2 <= u.mods.fuWatchMax) { const n = Math.max(1, u.mods.fuWatch - (u.watchN || 0)); add('fgWatch', 'Stopwatch', n, `Ready again after ${many(n, 'more follow-up', 'more follow-ups')} by the party.`); } }
    if (wears(u, 'fuCopy') && u.fuCopies && u.fuCopies.length) { const c = {}; for (const el of u.fuCopies) c[el] = (c[el] || 0) + 1; add('fgCopies', 'Copybook', u.fuCopies.length, `Copies: ${Object.keys(c).map(el => (EL[el] || el) + (c[el] > 1 ? ' x' + c[el] : '')).join(', ')}. After each ally attack, ${nameOf(u)} uses 1 to follow up.`); }
    if (wears(u, 'fuGuard') && u.brace && !u.braceFell) add('fgGuard', "Sentry's Coat", 0, `Until ${nameOf(u)}'s next turn: ${one ? '' : 'follows up on every ally attack, and '}hits back after every enemy attack.`);
    return L;
  };
  // on the bench there's no panel to put it on: with the other counts, top left
  const fc0 = fightCounters; fightCounters = function (F) { const L = fc0.apply(this, arguments); for (const h of F.bench || []) if (wears(h, 'fuNth') && !h.down && !alone(F)) { const left = Math.max(1, h.mods.fuNth - (h.fuCount || 0)); L.push({ key: 'fuNth', unit: h, n: h.fuCount || 0, max: h.mods.fuNth, left, who: h.kind, note: `${nameOf(h)} follows up from the bench ${left > 1 ? `after ${left} more ally attacks` : 'on the next ally attack'}.` }); } return L; };
  FollowFx.gear = { guests, answers, pages, least };
})();
