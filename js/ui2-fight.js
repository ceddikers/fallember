'use strict';
// (plan 40) the new interface is on: main.js asks this before drawing a part the new one replaces
var UI2 = true;
// Plan 40: the new interface for the fight screens (docs/ui-kit.md). Built on js/uikit.js.

// ---------------------------------------------------------------- press cues (the timing rule: drawing only)
// Every cue here is drawn at times its caller decides (qteDraw, the party's own key layers, the blow ring). Nothing
// here keeps a clock. Where a cue lights for "now", that is the judge's own clean window (pressWin, engine.js).

// is t inside the clean window of blow b? (for the cue's flash)
function cueNow(a, b, t) { const F = App.F; if (!F || !b || b.grade) return false; return Math.abs(b.L - t) <= pressWin(F, a, b).clean; }

// the letter a key shows
function cueLetter(k) {
  if (!k) return '';
  if (SPELL_KEYS.includes(k)) return typeof keyLabel === 'function' ? keyLabel(k) : k.toUpperCase();
  return typeof keyLabel === 'function' ? keyLabel(k === 'hold' || k === 'guard' || k === 'release' ? 'act' : k) : k.toUpperCase();
}

// A key: a tilted coal slab, its letter large. o: { letter, grade, now, next, pd (time since pressed), deck }
function cueKey(x, y, S, o) {
  const g = UI.g, w = S + 3, h = S, lean = 4, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  const gr = o.grade, ok = gr === 'clean' || gr === 'good';
  const face = gr ? (gr === 'clean' ? HOT[1] : ok ? CREAM : '#3a3236') : o.pd < 0.06 ? '#ffffff' : o.now ? CREAM : o.deck ? '#141011' : COAL[0];
  slab(g, x0 + 2, y0 + 2, w, h, lean, HOT[4]);
  slab(g, x0 - 1, y0 - 1, w + 2, h + 2, lean, gr || o.now ? INK : o.next ? CREAM : '#5a4a46');
  slab(g, x0, y0, w, h, lean, face);
  if (!gr && !o.now) { g.fillStyle = o.next ? HOT[3] : '#2a1c1a'; g.fillRect(x0 + 1, y0 + h - 2, w - 2, 2); }
  const L = cueLetter(o.letter), dark = gr || o.now || o.pd < 0.06;
  if (L) {
    if (L.length === 1) txt(g, L, x + 2, y0 + Math.round((h - 10) / 2) - 1, 1, dark ? INK : o.deck ? '#8a7a70' : CREAM, { align: 'center', outline: dark ? null : INK });
    else small(g, L, x + 2, y0 + Math.round(h / 2) + 3, { color: dark ? INK : CREAM, align: 'center' });
  }
  // judged out of time: a red cross over it; in time: a white cut slash runs across as it lands
  if (gr && !ok) for (let k = 2; k < h - 2; k++) { g.fillStyle = '#c02a30'; g.fillRect(x0 + 2 + k, y0 + k, 1, 1); g.fillRect(x0 + w - 3 - k + 2, y0 + k, 1, 1); }
  if (gr && ok && o.pd < 0.2) { const e = o.pd / 0.2; g.fillStyle = '#ffffff'; for (let i = -6; i < w + 6; i++) { if ((i + 6) / (w + 12) > e * 1.6) break; g.fillRect(x0 + i, Math.round(y0 + h - (i + 6) * (h / (w + 12)) - 1), 2, 1); } }
}

// the two blades closing on a key: off = how far each still is from the key's edge (0 at its moment)
function cueBlades(x, y, S, off, o) {
  const g = UI.g, w = S + 3, h = S + 6, x0 = Math.round(x - w / 2), y0 = Math.round(y - S / 2) - 3;
  const col = o.now ? HOT[0] : o.next ? HOT[2] : o.deck ? '#4a2416' : HOT[3];
  const L = x0 - 2 - off - 4, Rr = x0 + w + 2 + off;
  for (const bx of [L, Rr]) { slab(g, bx - 1, y0 - 1, 6, h + 2, 4, INK); slab(g, bx, y0, 4, h, 4, col); }
  if (o.next && !o.deck) { g.fillStyle = HOT[0]; g.fillRect(L + 3, y0 + 1, 1, h - 2); g.fillRect(Rr + 1, y0 + 1, 1, h - 2); }
}

// a press answered at once: sparks thrown off the key in the grade's colour (a clean one throws more and further)
function cueBurst(x, y, S, pd, grade) {
  const g = UI.g, e = pd / 0.24, cl = grade === 'clean', ok = cl || grade === 'good';
  if (!ok) return;
  g.save(); g.globalAlpha = 1 - e;
  const n = cl ? 10 : 6, r = S / 2 + 3 + e * (cl ? 20 : 12);
  for (let k = 0; k < n; k++) { const an = k * Math.PI * 2 / n + 0.3, s = e > 0.5 ? 1 : 2; g.fillStyle = k % 2 ? HOT[0] : HOT[1]; g.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * 0.8), s, s); }
  g.restore();
}

// how a key was judged, beside it: big lettering on a hot slash streak, out quickly
function cueWord(word, x, y, grade, age) {
  const g = UI.g, cl = grade === 'clean', ok = cl || grade === 'good', k = ease(age, 0.08);
  g.save(); g.globalAlpha = age > 0.22 ? Math.max(0, 1 - (age - 0.22) / 0.08) : 1;
  const T = bigText(word, 1, ok ? (cl ? HOT[0] : CREAM) : '#9a8a86', { outline: ok ? HOT[4] : INK });
  if (ok) { g.fillStyle = cl ? HOT[2] : HOT[3]; for (let i = 0; i < T.tw + 10; i++) g.fillRect(Math.round(x - 5 + i - (1 - k) * 12), Math.round(y + T.th - 1 - i * 0.08), 1, 2); }
  drawT(g, T, x - (1 - k) * 12, y);
  g.restore();
}

// The ring on a plain blow (main.js): an ember mark on the point of contact, and four hot corners closing on it over
// the old ring's size r (null: not closing yet). It flashes cream inside the judge's clean window.
function cueRing(x, y, r, input, now) {
  const g = UI.g, X = Math.round(x), Y = Math.round(y);
  const col = input === 'dodge' ? '#ff6a5a' : input === 'hold' ? HOT[2] : HOT[1];
  // the mark: a small diamond, ink-edged so it reads on any field
  const dm = (s, c) => { g.fillStyle = c; for (let j = -s; j <= s; j++) { const w = s - Math.abs(j); g.fillRect(X - w, Y + j, w * 2 + 1, 1); } };
  dm(5, INK); dm(4, now ? CREAM : HOT[3]); dm(2, now ? '#ffffff' : col);
  if (r === null) return;
  const d = Math.round(r * 0.72), L = Math.max(3, Math.round(4 + r * 0.08));
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const cx = X + sx * d, cy = Y + sy * d;
    g.fillStyle = INK; g.fillRect(cx - (sx > 0 ? L : 0) - 1, cy - 1, L + 2, 4); g.fillRect(cx - 1, cy - (sy > 0 ? L : 0) - 1, 4, L + 2);
    g.fillStyle = now ? CREAM : col; g.fillRect(cx - (sx > 0 ? L - 1 : 0), cy, L, 2); g.fillRect(cx, cy - (sy > 0 ? L - 1 : 0), 2, L);
  }
}
// a press on the ring answered at once: sparks off the mark (clean: more, further), or a grey shake out of time
function cueRingHit(x, y, d, grade) {
  const g = UI.g, k = d / 0.22, cl = grade === 'clean', ok = cl || grade === 'good';
  g.save(); g.globalAlpha = 1 - k;
  if (ok) { const n = cl ? 10 : 6, r = 7 + k * (cl ? 24 : 14); for (let j = 0; j < n; j++) { const an = j * Math.PI * 2 / n + 0.39; g.fillStyle = j % 2 ? '#ffffff' : HOT[1]; g.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r), 2, 2); } }
  else { const sx = Math.round(x + (Math.floor(d * 40) % 2 ? 2 : -2) * (1 - k)); g.fillStyle = '#8a7a76'; g.fillRect(sx - 4, Math.round(y) - 4, 9, 1); g.fillRect(sx - 4, Math.round(y) + 4, 9, 1); }
  g.restore();
}

// ---------------------------------------------------------------- panels
// a panel: a coal slab leaning like the rest, a near-black shadow, a hot hairline along its top
function kitPanel(x, y, w, h, o = {}) {
  const g = UI.g, lean = o.lean === undefined ? 8 : o.lean;
  slab(g, x + 4, y + 4, w, h, lean, 'rgba(5,4,10,0.85)');
  slab(g, x, y, w, h, lean, o.fill || 'rgba(14,10,11,0.94)');
  g.fillStyle = o.edge || HOT[3]; g.fillRect(Math.round(x + lean), Math.round(y), Math.round(w - 2), 1);
  g.fillStyle = o.edge || HOT[3]; g.fillRect(Math.round(x + lean * (1 - 6 / h)) + 4, Math.round(y) + 6, 2, Math.max(2, Math.round(h) - 12));
}

// ---------------------------------------------------------------- the party's plates (top right)
// One plate a fighter, stacked down the right of the sky: face with the ultimate's ring, name and effects, health,
// Kindle, Focus and their own gauge. The one choosing is heated steel and pushed out. Everything the old panel showed is
// here, with its hover notes. PLATE is also what the lessons point at (coach.js, coachRect).
const PLATE = { x: AW - 214, y: 42, w: 206, h: 25, step: 27 };
function plateAt(i) { return { x: PLATE.x + i * 4, y: PLATE.y + i * PLATE.step, w: PLATE.w, h: PLATE.h }; }
function plateGaugeX(p) { return p.x + 36 + FOCUS_MAX * 8 + 6; }

// A fighter's own gauge (Heat, Echoes, Steady, Resonance, Marks) from (gx, y), with its hover note: on their plate and by
// the menu (menuFocus).
function ownGauge(F, u, gx, y, t, off) {
  const gy = y + 3;
  if (u.heatMax) heatPips(u, gx, y, 9, t);
  if (u.echoMax) echoPips(u, gx, gy, 9, t);
  if (u.steadyMax) for (let q = 0; q < u.steadyMax; q++) gaugeDiamond(gx + q * 9, gy, q < u.steady ? PFX.archer : null, u.steady >= u.steadyMax && Math.floor(t * 6) % 3 === 0);
  if (u.chimeMax) for (let q = 0; q < u.chimeMax; q++) gaugeDiamond(gx + q * 9, gy, q < u.chime ? PFX.healer : null, u.chime >= u.chimeMax && Math.floor(t * 6) % 3 === 0);
  const gt = (n, max, id, left) => Tips.add(gx - 4, y - 2 + off, max * 9, 10, GLOSS[id].name + ' ' + n + '/' + max, GLOSS[id].short, id, left);
  if (u.heatMax) gt(Math.floor((u.heat || 0) / 2), u.heatMax / 2, 'heat', burnChance(u) ? Math.round(burnChance(u) * 100) + '% Burn chance a hit' : '');
  if (u.echoMax) gt((u.echoes || []).length, u.echoMax, 'echoes');
  if (u.steadyMax) gt(u.steady || 0, u.steadyMax, 'steady');
  if (u.chimeMax) gt(u.chime || 0, u.chimeMax, 'resonance');
  if (u.markMax) {
    const mt = F.living('enemy').reduce((b, e) => (e.marks || 0) > (b ? b.marks || 0 : 0) ? e : b, null), mk = mt ? mt.marks : 0, gd = mt ? Math.min(mk, mt.gold || 0) : 0;
    for (let q = 0; q < u.markMax; q++) gaugeDiamond(gx + q * 9, gy, q < mk ? (q < gd ? GOLD_TONES : PFX.duelist) : null, mk >= u.markMax && Math.floor(t * 6) % 3 === 0);
    Tips.add(gx - 4, y - 1 + off, u.markMax * 9, 9, mt ? marksTitle(mt) : 'Marks', mt ? marksNote(F, mt) : 'None laid yet.', 'marks');
  }
}
// (2026-12-13, the user: "on the skill menu, maybe you could have a little ui that shows your focus closer to that side of
// the screen? its a bit looking left right consistently") The chooser's Focus on a small slab from (x, y), beside their name over
// the list, and the healer's Resonance after it, since her moves are paid in it. As on the plate, what the chosen move spends blinks; what it is short of is a flat red one.
// need, res: the Focus and the Resonance it costs. Returns where the slab ends.
function menuFocus(F, u, x, y, t, need, res) {
  const g = UI.g, n = u.chimeMax || 0, w = 12 + FOCUS_MAX * 8 + (n ? 8 + n * 9 : 0) + 6, blink = Math.floor(t * 5) % 2, cost = Math.min(need, u.focus), short = need > u.focus;
  slab(g, x + 2, y + 2, w, 13, 5, 'rgba(5,4,10,0.85)'); slab(g, x, y, w, 13, 5, 'rgba(14,10,11,0.92)');
  g.fillStyle = HOT[3]; g.fillRect(x, y + 12, w - 5, 1);
  for (let q = 0; q < FOCUS_MAX; q++) {
    const have = q < u.focus, spend = have && !short && q >= u.focus - cost;
    focusPip(x + 9 + q * 8, y + 3, have ? (spend ? (blink ? '#fff6dc' : '#ff9a4a') : '#ffd27a') : null);
    if (!have && short && q < need) for (const [i, j] of EMBER) uiPx(x + 10 + q * 8 + i, y + 3 + j, blink ? '#c8283a' : '#7a1a24');          // (flat, no bright tip: not one they have)
  }
  Tips.add(x + 6, y, FOCUS_MAX * 8, 13, 'Focus ' + u.focus + '/' + FOCUS_MAX, GLOSS.focus ? GLOSS.focus.short : 'Skills spend it.', 'focus');
  if (n) {
    const gx = x + 9 + FOCUS_MAX * 8 + 8;
    ownGauge(F, u, gx, y + 3, t, 0);
    if (res && res <= u.chime && blink) for (let q = u.chime - res; q < u.chime; q++) gaugeDiamond(gx + q * 9, y + 6, PFX.healer, true);
  }
  return x + w;
}

drawParty = function (t, off) {
  const F = App.F, hs = F.units.filter(q => q.side === 'hero'), g = UI.g, AIM = View.aimOf(F), aimed = AIM && !(View.slowK(t) > 0) ? AIM.units : [];
  const inK = uiEase(UIA.since('fight', F) - 0.3, 0.18), blink = Math.floor(t * 5) % 2, cost = Menu.previewCost();
  const sc = View.sceneHide ? View.sceneHide(F, t) : 0; if (sc > 0) off = 0;          // (a scene has the screen: out to the right, not down across it)
  g.save(); g.translate(Math.round(Math.max(1 - inK, sc) * 240), off || 0);
  hs.forEach((u, i) => {
    const P = plateAt(i), mine = F.turn === u && F.phase === 'menu', k = mine ? uiBack(UIA.since('plate.' + u.id, mine, UIA.now()), 0.24) : 0;
    const x = Math.round(P.x - k * 10), y = P.y, w = P.w, h = P.h, v = View.of(u), name = u.kind === 'hero' ? 'HERO' : u.name.toUpperCase();
    slab(g, x + 3, y + 3, w, h, 8, 'rgba(5,4,10,0.85)');
    if (mine) blade(g, x, y, w, h, 8, 0, steel); else slab(g, x, y, w, h, 8, 'rgba(14,10,11,0.92)');
    if (aimed.includes(u)) slab(g, x - 7, y + 3, 4, h - 6, 3, blink ? '#ff5a4a' : '#c8283a');          // an enemy goes for them
    // the face, and the ultimate's ring round it (FFX's gauge)
    const fx = x + 10, fy = y + 2;
    if (F.odOn && KITS[u.kind].ult && !u.down) {
      const ring = clamp((u.od || 0) / OD_MAX, 0, 1), full = ring >= 1, hot = full && Math.floor(t * 6) % 2 === 0;
      for (let q = 0; q < 40; q++) { const f = q / 40, an = -Math.PI / 2 + f * Math.PI * 2; g.fillStyle = f <= ring ? (hot ? '#ffffff' : full ? HOT[0] : HOT[2]) : '#2a1e1c'; g.fillRect(Math.round(fx + 10 + Math.cos(an) * 12), Math.round(fy + 10 + Math.sin(an) * 12), 2, 2); }
      Tips.add(fx - 3, fy - 3, 26, 26, 'ULTIMATE ' + (full ? 'READY' : Math.floor(u.od) + '%'), OD_MODES[u.odMode].name + ': ' + OD_MODES[u.odMode].short, 'ultimate');
    }
    g.fillStyle = '#05040a'; g.fillRect(fx, fy, 20, 20);
    const fc = pic(`face.${u.kind}.${faceState(u)}.20`, 1) || pic(`face.${u.kind}.normal.20`, 1);
    if (fc) { g.save(); if (u.down) g.globalAlpha = 0.4; g.drawImage(fc, fx, fy); g.restore(); }
    // name; effects after it; health on the right
    const low = !u.down && u.hp < u.hpMax * 0.25, pulse = low && Math.floor(t * 3) % 2 === 0;
    const nw = uiText(name, x + 36, y + 9, { color: u.down ? HY.faint : pulse ? '#ff5a4a' : mine ? HOT[0] : low ? '#ff9a8a' : CREAM, track: 1 });
    if (u.down) uiText('DOWN', x + 42 + (nw || uiTextW(name, { track: 1 })), y + 9, { color: '#e8503a' });
    else statusRow(F, u, x + 42 + (nw || uiTextW(name, { track: 1 })), y + 6, off || 0, 58);
    uiText(u.hp + ' / ' + u.hpMax, x + w - 12, y + 9, { color: u.down ? HY.faint : u.hp / u.hpMax < 0.3 ? '#ff8a6e' : HOT[0], align: 'right' });
    uiBar(x + 36, y + 12, w - 50, 3, u.hp / u.hpMax, low ? '#ff6a5a' : HY.hp, v ? v.hpLag / u.hpMax : u.hp / u.hpMax);
    lowHpPulse(u, x + 36, y + 12, w - 50, 3, t);
    // Kindle: a thin line under their health in their colour
    if (F.kindle && !u.down && KINDLE[u.kind]) {
      const T = KINDLE[u.kind].tones, kk = clamp((u.kin || 0) / KINDLE_MAX, 0, 1), hot = u.kindled || kk >= 1, KW = w - 50;
      uiBox(x + 36, y + 16, KW, 1, '#2a2030'); if (kk > 0) uiBox(x + 36, y + 16, Math.round(KW * kk), 1, hot && Math.floor(t * 6) % 2 ? T[0] : T[2]);
      Tips.add(x + 36, y + 14 + (off || 0), KW, 4, u.kindled ? 'Kindled: ' + u.kindled + ' turns left' : 'Kindle ' + Math.floor(kk * 100) + '%', 'Fills as they get hurt, block clean, or see an ally fall. Full: their moves get stronger for three turns.');
    }
    // Focus (what the chosen move would spend blinks), then their own gauge
    for (let q = 0; q < FOCUS_MAX; q++) {
      const have = q < u.focus, spend = mine && have && q >= u.focus - cost;
      focusPip(x + 36 + q * 8, y + 18, have ? (spend ? (blink ? '#fff6dc' : '#ff9a4a') : '#ffd27a') : null);
      focusPop(u, q, x + 36 + q * 8, y + 18);
    }
    ownGauge(F, u, plateGaugeX({ x }), y + 18, t, off || 0);
    if (u.brace) uiText('BRACED', x + w - 12, y + 23, { color: HOT[1], align: 'right' });
  });
  g.restore();
};

// the party's plates went up to the top right, so nothing at the bottom left lifts the menu any more
Menu.lift = function () { return 0; };

// ---------------------------------------------------------------- the command menu
// The concept's list: a column of leaning blades at the bottom left, the chosen one long, heated steel with its name big;
// the rest coal with a hot stripe. Same rows, keys and mouse as before (Menu.rows / confirm / back); only the look and
// where each row sits changed. Up / Down (and Left / Right) walk the list.
const MENU2 = {
  at(mode, n) {
    const main = mode === 'main', step = main ? 19 : 18, at = { x: 12, step, stag: main ? 6 : 4, slope: main ? -0.08 : -0.06, side: 1, n: 1, n2: 2, minW: main ? 112 : 170 };
    Object.assign(at, { punch: 8, pad: 36, selTag: main });          // (2026-12-12) a shorter blade: it ran over the fighters
    const extra = Math.max(0, 12 * at.n2 + 6 - 14 - (step - 14) + 6);
    at.extra = extra; at.y = AH - 64 - ((n - 1) * step + Math.max(extra + 14, 27));
    return at;
  },
  // (2026-12-12) how far right a blade between y0 and y1 may reach before it covers one of the party, where the menu's
  // own camera puts them (View.menuCam); AW when no one is in its way
  clear(y0, y1) {
    const c = View.menuCam, F = App.F; if (!c || !F) return AW;
    let lim = AW;
    for (const u of F.units) {
      if (u.side !== 'hero' || (F.bench || []).includes(u)) continue;
      const v = View.of(u); if (!v) continue;
      const x = (v.u.x - c.x) * c.z + AW / 2, y = (v.u.y - c.y) * c.z + AH / 2;
      if (y1 > y - 46 && y0 < y + 2) lim = Math.min(lim, x - 14);
    }
    return lim;
  },
  // the chosen row's letters: big when the whole blade clears the party, else the list's own size
  size(at, m, i) {
    const y = at.y + i * at.step - 3, right = at.x + i * at.stag + at.punch + bigText(m.k, 2, INK, {}).tw + at.pad + 10 + (at.selTag && m.tag ? uiTextW(m.tag) + 14 : 0);
    return right <= this.clear(y - 12, y + 22) ? 2 : 1;
  },
  // the key that picks row i straight away: its number, or on a pad the main list's four spare buttons
  num(mode, r, i) {
    if (r.id === 'back' || i > 8) return '';
    if (!App.padUsed) return String(i + 1);
    return mode === 'main' ? { skills: PAD_NAME.KeyQ, items: PAD_NAME.KeyW, more: PAD_NAME.KeyE, ult: PAD_NAME.KeyR }[r.id] || '' : '';
  },
  // a row of Menu.rows() in the kit's words: k (its name), tag (the right-hand note), dim (can't be chosen now)
  row(r) {
    const F = App.F, u = F.turn, ok = Menu.can(r), rc = r.move ? F.costOf(r.move) : 0;
    let tag = r.note || '';
    if (r.ult) tag = F.odOn && u ? (ok ? 'READY' : Math.floor(u.od) + '%') : rc + ' FOCUS';
    else if (r.move && typeof cqLocked === 'function' && cqLocked(u, r.id)) tag = 'TAKEN';          // (plan 45) the Collector has it
    else if (rc) tag = ok ? rc + ' FOCUS' : 'NEED ' + rc;
    else if (r.move && r.move.resCost) tag = ok ? r.move.resCost + ' RESONANCE' : 'NEED ' + r.move.resCost;
    if (r.from && !r.locked) tag = LORE[r.from].name.toUpperCase() + (tag ? '   ' + tag : '');
    if (r.move && r.move.markBuild && u && u.bare) tag = 'UNMASKED';
    return { k: (r.ult ? 'Ultimate' : r.label).toUpperCase(), tag, dim: !ok, ult: r.ult, ok };
  },
  // where each row is once it has settled (the mouse and the lessons' pointers use these): [x, y, w, h] before the lean
  rects(mode, rows, sel) {
    const at = this.at(mode, rows.length), tagW = m => (m.tag ? uiTextW(m.tag) + 14 : 0);
    return rows.map((r, i) => {
      const m = this.row(r), x = at.x + i * at.stag, y = at.y + i * at.step + (i > sel ? this.gap(at, rows, sel) : 0) - (i < sel ? 3 : 0);
      if (i !== sel) return [x, y, Math.max(at.minW, bigText(m.k, 1, CREAM, {}).tw + 34 + tagW(m)), 14];
      const n2 = this.size(at, m, i);
      return [x + at.punch, y - 3, Math.max(at.minSel || at.minW, bigText(m.k, n2, INK, {}).tw + at.pad + (at.selTag ? tagW(m) : 0)), 12 * n2 + 6];
    });
  },
  // how far the rows under the chosen one step down for its blade (as cmdList does)
  gap(at, rows, sel) { return rows[sel] ? Math.max(0, 12 * this.size(at, this.row(rows[sel]), sel) + 6 - 14 - (at.step - 14) + 6) : at.extra; },
  lean(mode, rows, x) { return Math.round((x - 12) * this.at(mode, rows.length).slope); },
};
Menu.cells = function () {
  const rows = this.rows(), sel = this.curRow(), R = MENU2.rects(this.mode, rows, sel);
  return R.map(([x, y, w, h]) => [x, y + MENU2.lean(this.mode, rows, x + w / 2), w, h]);          // (for the lessons' spotlight: placed with the lean at its middle)
};
Menu.box = function () {
  const C = this.cells(), x = Math.min(...C.map(c => c[0])), y = Math.min(...C.map(c => c[1])), r = Math.max(...C.map(c => c[0] + c[2])), b = Math.max(...C.map(c => c[1] + c[3]));
  return { x, y, w: r - x, h: b - y, n: C.length };
};
Menu.cellOf = function (id) { const i = this.rows().findIndex(r => r.id === id); return i < 0 ? null : this.cells()[i]; };
Menu.rowAt = function (x, y) {
  const rows = this.rows(), R = MENU2.rects(this.mode, rows, this.curRow()), yy = y - MENU2.lean(this.mode, rows, x);
  return R.findIndex(([rx, ry, rw, rh]) => x >= rx - 4 && x < rx + rw + 4 && yy >= ry - 2 && yy < ry + rh + 2);
};
{
  const key0 = Menu.key;
  // (2026-12-12, the user, from Persona's commands: one press each) the row with that number, picked at once
  const pick = (M, i) => {
    const R = M.rows(), r = R[i]; if (!r || r.id === 'back') return false;
    const f = { main: 'row', skills: 'skillRow', lore: 'loreRow', items: 'itemRow', more: 'moreRow', swap: 'subRow', swapOut: 'subRow' }[M.mode];
    if (!f) return false;
    M[f] = i; M.selRect = M.cells()[i]; M.confirm(); return true;
  };
  Menu.key = function (code) {
    const d = /^(?:Digit|Numpad)([1-9])$/.exec(code);
    if (d) { pick(this, d[1] - 1); return true; }
    const pad = App.padUsed && this.mode === 'main' && { KeyQ: 'skills', KeyW: 'items', KeyE: 'more', KeyR: 'ult' }[code];
    if (pad) { const i = this.rows().findIndex(r => r.id === pad); if (i >= 0) pick(this, i); return true; }
    if (this.mode === 'main') {
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowLeft' || code === 'KeyA') { this.move(-1); return true; }
      if (code === 'ArrowDown' || code === 'KeyS' || code === 'ArrowRight' || code === 'KeyD') { this.move(1); return true; }
    }
    return key0.call(this, code);
  };
}
{
  const draw0 = Menu.draw;
  Menu.draw = function (t) {
    if (this.mode === 'analyze') return draw0.call(this, t);
    const w = UIA.now(), open = UIA.since('menu.mode', this.mode, w), g = UI.g, F = App.F, u = this.hero();
    MENU2.sparks(w);
    if (this.mode === 'target') {
      // what is being aimed, on a blade where the list was; the enemy's card top left
      const m = this.pick.move, k = back(open, 0.24), word = m.name.toUpperCase(), ly = AH - 100, n = 12 + bigText(word, 2, HOT[0], { outline: HOT[4] }).tw + 50 <= MENU2.clear(ly, ly + 30) ? 2 : 1, T = bigText(word, n, HOT[0], { outline: HOT[4] });
      const bx = 12 - Math.round((1 - k) * 120), bw = T.tw + 50;
      slab(g, bx + 4, ly + 4, bw, 30, 10, '#05040a'); blade(g, bx, ly, bw, 30, 10, 10, steel);
      popWord(g, word, bx + 22, ly + (n > 1 ? 5 : 10), n, open, HOT[0], null, { outline: HOT[4] });
      uiText(m.self ? 'HERSELF' : m.party ? 'THE WHOLE PARTY' : m.all ? 'EVERY ENEMY' : m.ally ? 'CHOOSE WHO' : 'CHOOSE A TARGET', bx + 14, ly - 5, { color: HOT[1], track: 1 });
      const tu = F.units.find(q => q.id === this.targetId());
      if (tu) { g.save(); g.translate(-(AW - 196) + 6, 0); this.drawTarget(tu, m, t); g.restore(); MENU2.corners(tu, w); }
      return;
    }
    const rows = this.rows(), sel = this.sel(), K = rows.map((r, i) => Object.assign(MENU2.row(r), { num: MENU2.num(this.mode, r, i) })), at = MENU2.at(this.mode, rows.length);
    if (K[sel]) at.n2 = MENU2.size(at, K[sel], sel);
    const ps = UIA.since('menu.sel', this.mode + ':' + sel, w), deny = uiDeny(w - (this.denyT === undefined ? -9 : this.denyT));
    // the fighter's name over the list, in their hot colour
    if (u) txt(g, u.kind === 'hero' ? 'HERO' : u.name.toUpperCase(), 14 + deny, at.y - 27, 1, HOT[1], { outline: INK, shear: -0.08 });
    // their Focus beside it, so the menu can be read without looking across to their plate
    const lw = this.mode === 'lore' ? 84 + uiTextW('LORE  ·  ' + this.lore().length + ' learned') + 10 : 14 + bigText(u ? (u.kind === 'hero' ? 'HERO' : u.name.toUpperCase()) : '', 1, HOT[1], { outline: INK, shear: -0.08 }).tw + 8, pm = rows[sel] && rows[sel].move;
    const fx = u ? menuFocus(F, u, lw + deny, at.y - 27, t, pm && pm.cost ? F.costOf(pm) : 0, (pm && pm.resCost) || 0) : 0;
    // what the chosen one costs, after it: its blade keeps clear of the party, so the note isn't on it (left out where it would
    // run over one of them: the card says it too)
    if (u && this.mode !== 'main' && this.mode !== 'lore' && K[sel] && K[sel].tag && fx + 8 + uiTextW(K[sel].tag) <= MENU2.clear(at.y - 27, at.y - 14) + 6) uiText(K[sel].tag, fx + 8, at.y - 17, { color: K[sel].dim ? '#ff8a7a' : HY.gold, edge: 'line' });
    if (this.mode === 'lore') uiText('LORE  ·  ' + this.lore().length + ' learned', 14 + (u ? 70 : 0), at.y - 14, { color: '#b8f08a' });
    const tip = cmdList(K, at, sel, UIK.t - ps, open);
    if (tip && deny) { /* the refused buzz moves the whole list a little */ }
    // the chosen row's card: what it does, just above the list
    const sr = rows[sel], C = this.cells()[sel];
    if (sr && open > 0.1) this.drawCard(sr.move, 12, at.y - 31, 300, keyWords(this.prompt()));
    if (C) this.selRect = C;
    // hover notes on the tags that need one
    if (C && sr && sr.move && !sr.ult) { const sc = speedClass(sr.move.delay); Tips.add(C[0], C[1], C[2], C[3], sr.label.toUpperCase(), 'Speed: ' + sc.name + '. ' + (sr.move.hint || ''), 'speed'); }
  };
}
MENU2.sparks = function () {
  const w = UIK.t;
  // (one step a frame for the whole game: the town's TK.sparks keeps the same clock, Sparks._t)
  if (Sparks._t === undefined || w < Sparks._t) Sparks._t = w;
  const dt = Math.min(0.1, w - Sparks._t); if (dt > 0) { Sparks.step(dt); Sparks._t = w; }
  Sparks.draw(UI.g);
};
// four hot corners closing in round the aimed one, as in the concept
MENU2.corners = function (u, w) {
  const v = View.of(u); if (!v) return;
  const g = UI.g, p = View.toUI(v.x, v.y), hd = v.tag ? View.toUI(v.tag.x, v.tag.y + 14) : View.toUI(v.x, v.y - 48), kk = back(UIA.since('menu.aim', u.id, w), 0.24);
  const top = Math.min(p.y - 24, hd.y + 4), bot = p.y + 5, half = Math.round(clamp((bot - top) * 0.42, 16, 56)), off = Math.round((1 - kk) * 26 + Math.sin(w * 6));
  const L = p.x - half - off, R = p.x + half + off, T = top - off, B = bot + off;
  const corner = (x, y, dx, dy) => {
    for (const [c, s] of [[INK, 4], [HOT[1], 2]]) { const o = (s - 2) / 2; g.fillStyle = c; g.fillRect(Math.min(x, x + dx * 11) - o, y - o - (dy < 0 ? 1 : 0), 12 + o * 2, s); g.fillRect(x - o - (dx < 0 ? 1 : 0), Math.min(y, y + dy * 11) - o, s, 12 + o * 2); }
    g.fillStyle = HOT[0]; g.fillRect(x - (dx < 0 ? 1 : 0), y - (dy < 0 ? 1 : 0), 2, 2);
  };
  corner(L, T, 1, 1); corner(R, T, -1, 1); corner(L, B, 1, -1); corner(R, B, -1, -1);
};

// ---------------------------------------------------------------- the cue log (tools/cuecheck.js)
// &cuelog=1 on a page: every cue drawn is written down with the judge's own landing time and window, so a check can
// prove the new look keeps the old times (the blades meet the key at the landing, the flash is the clean window).
if (typeof location !== 'undefined' && /[?&]cuelog=1/.test(location.search)) {
  window.CUELOG = [];
  let last = null;
  const now0 = cueNow, bl0 = cueBlades, ring0 = cueRing;
  cueNow = function (a, b, t) { const r = now0(a, b, t); last = b ? { t, L: b.L == null ? null : b.L, d: b.L == null ? null : b.L - t, win: pressWin(App.F, a, b).clean, judge: b.L == null ? null : fightGrade(App.F, b.L - t, pressK(App.F, a, b)), now: r, graded: !!b.grade, mv: a.id, input: b.input } : null; return r; };
  cueBlades = function (x, y, S, off, o) { if (last) CUELOG.push(Object.assign({ kind: 'blades', off, flash: !!(o && o.now) }, last)); return bl0(x, y, S, off, o); };
  cueRing = function (x, y, r, input, now) { if (last) CUELOG.push(Object.assign({ kind: 'ring', r, flash: !!now }, last)); return ring0(x, y, r, input, now); };
}

// the party's own key caps (the duelist's Q and Coup string, the healer's answer): the same tilted coal keys as every cue
if (typeof PartyFx !== 'undefined') PartyFx.keyCap = function (x, y, k, how) {
  cueKey(x, y, 15, { letter: k, now: how === 'now', next: how === 'next', grade: how === 'done' ? 'clean' : how === 'bad' || how === 'lost' ? 'miss' : null, pd: 1 });
};

// ---------------------------------------------------------------- the calmer camera while choosing (plan 40, rule 4)
// The game's camera closes in on whoever chooses, which felt squeezed. While the menu is open (and only then: the fight's
// clock stands still in that phase) it eases to a wider shot of everyone at 1.18x instead; when a move plays, the game's
// own camera has it again. Blended by wall time, so nothing moves on the fight clock.
{
  const cam0 = View.camera;
  let fw = 0, wl = null;
  View.camera = function (t) {
    const c = cam0.call(this, t), F = this.F, now = UIA.now(), dt = wl == null ? 0 : clamp(now - wl, 0, 0.1); wl = now;
    const want = F && F.phase === 'menu' && !F.over && Settings.motion !== 'reduced' ? 1 : 0;
    fw += (want - fw) * Math.min(1, dt * 5);
    if (fw < 0.002 || !F) return c;
    const us = F.units.filter(u => (u.side === 'hero' || u.hp > 0) && !(F.bench || []).includes(u)).map(u => this.of(u)).filter(Boolean);
    if (!us.length) return c;
    const x0 = Math.min(...us.map(v => v.x)), x1 = Math.max(...us.map(v => v.x)), y1 = Math.max(...us.map(v => v.y));
    // (2026-12-12) the party stands further right, clear of the command list, as far as the enemies on the right edge
    // allow; when the enemies reach far across, it stands a little further back instead
    const hx = Math.min(...us.filter(v => v.u.side === 'hero').map(v => v.x)), far = x1 + 46, z = clamp(386 / Math.max(1, far - hx), 1.02, 1.12);
    const g = c || { x: AW / 2, y: AH / 2, z: 1 }, M = (Stage.M || 8) - 2, hw = AW / 2 / z, hh = AH / 2 / z;
    const mid = (x0 + x1) / 2 - 62, aim = Math.max(Math.min(mid, hx + 58), Math.min(mid, far - (AW / 2 - 4) / z));
    const cx = clamp(aim, hw - M, AW - hw + M), cy = clamp(y1 - 118, hh - M, AH - hh + M);          // (left of their middle: the fighters stand clear of the list)
    this.menuCam = { x: cx, y: cy, z };
    return { x: g.x + (cx - g.x) * fw, y: g.y + (cy - g.y) * fw, z: g.z + (z - g.z) * fw };
  };
}

// ---------------------------------------------------------------- the shared pieces, in the new look
// Every older screen (Options, Confirm, Controls, the glossary, tips, cards, the town's and run's older panels) is built
// from uiPanel, uiSlab and uiRow. They keep their sizes and arguments, so every click area and lesson pointer stays put;
// only the look changes to the kit's: leaning coal slabs with a shadow and a hot hairline, the chosen row heated steel.
{
  const lean0 = (h, o) => (o && o.lean !== undefined ? Math.min(o.lean, 14) : Math.min(12, Math.max(4, Math.round(h * 0.3))));
  uiSlab = function (x, y, W, H, o = {}) {
    const g = UI.g, lean = lean0(H, o);
    slab(g, x + 3, y + 3, W, H, lean, 'rgba(5,4,10,0.7)');
    slab(g, x, y, W, H, lean, o.fill || 'rgba(16,11,12,0.93)');
    g.fillStyle = o.edge ? o.edge[1] : o.hot === 'dull' ? HOT[3] : HOT[2]; g.fillRect(Math.round(x + lean), Math.round(y), Math.round(W - 2), 1);
  };
  uiPanel = function (x, y, W, H, title, o = {}) {
    const g = UI.g, lean = Math.min(18, Math.round(H * 0.06));
    slab(g, x + 5, y + 5, W, H, lean, 'rgba(5,4,10,0.8)');
    slab(g, x, y, W, H, lean, 'rgba(16,11,12,0.95)');
    g.fillStyle = o.edge ? o.edge[1] : HOT[2]; g.fillRect(Math.round(x + lean), Math.round(y), Math.round(W - 2), 1);
    g.fillStyle = o.edge ? o.edge[2] : HOT[4]; g.fillRect(Math.round(x + lean), Math.round(y) + 1, Math.round(W - 2), 1);
    // the hot stripe down the leading edge
    for (let j = 6; j < H - 6; j++) { g.fillStyle = j % 3 ? HOT[3] : HOT[4]; g.fillRect(Math.round(x + lean * (1 - j / H)) + 4, Math.round(y) + j, 2, 1); }
    if (!title) return;
    const big = o.big === undefined ? H >= 250 : o.big, c = Math.round(x + W / 2), n = big ? 3 : 2, T = bigText(title, n, CREAM, { outline: INK });
    // the title: struck in big letters on a steel blade across the top
    const bw = T.tw + 40, bx = c - bw / 2, by = y - (big ? 8 : 6), bh = T.th + 8;
    slab(g, bx + 4, by + 4, bw, bh, 8, '#05040a'); blade(g, bx, by, bw, bh, 8, 0, steel);
    drawT(g, T, Math.round(c - T.tw / 2) + 3, by + 3);
  };
  uiRow = function (x, y, w, h, on, t = 0, o = {}) {
    const g = UI.g, lean = Math.max(4, Math.round(h * 0.3));
    if (!on) {
      slab(g, x, y, w, h, lean, o.dim ? 'rgba(18,13,14,0.55)' : 'rgba(25,18,19,0.86)');
      g.fillStyle = o.dim ? '#3a2a26' : HOT[3]; g.fillRect(Math.round(x + lean * 0.5) + 3, Math.round(y) + 3, 2, Math.max(1, Math.round(h) - 6));
      return;
    }
    slab(g, x + 3, y + 3, w, h, lean, '#05040a');
    blade(g, x, y, w, h, lean, 0, steel);
    // the quench running along the hot edge
    const qx = x + ((t * 220) % (w + 60)) - 30;
    g.fillStyle = HOT[0]; g.fillRect(Math.round(Math.max(x + 2, qx)), Math.round(y + h) - 1, Math.max(0, Math.round(Math.min(16, x + w - 4 - qx))), 1);
    // (no sword trail under it: in a tight list it ran over the row below)
    const sw = o.sweep === undefined ? 1 : o.sweep;
    if (sw > 0) { g.fillStyle = HOT[1]; g.fillRect(Math.round(x + 4), Math.round(y + h), Math.round((w - 8) * sw), 1); }
  };
}

// ---------------------------------------------------------------- words (plan 40, stage 5)
// the speaker's name on a small steel blade over the talk box
globalThis.uiNameTag = function (s, x, y) {          // (globalThis: never throws, even beside an old cached ui.js)
  const g = UI.g, w = uiTextW(s, { track: 1 });
  slab(g, x - 6, y - 7, w + 22, 13, 5, '#05040a'); blade(g, x - 9, y - 10, w + 22, 13, 5, 0, steel);
  return uiText(s, x, y, { color: HOT[0], track: 1 });
};
// the portrait: a shadow under it and a heated edge, as the kit's pictures have
{
  const port0 = uiPortrait;
  uiPortrait = function (who, mood, x, y, size, o = {}) {
    const s = size === 32 ? 32 : 64;
    if (PORTRAIT_LAYOUT[who]) { const g = UI.g; slab(g, Math.round(x) + 3, Math.round(y) + 3, s, s, 0, 'rgba(5,4,10,0.8)'); }
    port0(who, mood, x, y, size, o);
  };
}

// (plan 41) each fighter's command list in their own colours (js/ui2-gear.js THEMES); the timing cues keep one look
{
  const draw1 = Menu.draw;
  Menu.draw = function (t) {
    const u = App.F && this.hero ? this.hero() : null;
    return u && typeof withTheme === 'function' ? withTheme(u.kind, () => draw1.call(this, t)) : draw1.call(this, t);
  };
}
