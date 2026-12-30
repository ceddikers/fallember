'use strict';
// What a stop on the road gives or takes, felt (polish, 2026-12-23). Health, gold and embers in the panel on the left used to slide to
// their new numbers without a sound while the player was reading something else, and in a coin flip they gave the answer away before
// the talk got to it. Now:
//  - SideFX: every change in the panel jumps out of its number ("+40", "-60") with a few coins, sparks or a light over the bar. It
//    covers every screen with the panel: shops, wells, rests, events. After a road event's choice the old numbers stay until its talk is over.
//  - RoadGain: at the end of a road event each thing gained or lost lands as its own chip, one after another, with its picture. The
//    materials it gave are named.

const SideFX = {
  last: null, seen: -9, key: '', pops: [], held: null,
  snap(s) { const hp = { hero: s.hp }; for (const p of s.party || []) hp[p.kind] = p.hp; return { gold: s.gold, embers: s.embers || 0, hp, pack: s.pack }; },
  put(s, v) { s.gold = v.gold; s.pack = v.pack; s.embers = v.embers; s.hp = v.hp.hero; for (const p of s.party || []) if (v.hp[p.kind] !== undefined) p.hp = v.hp[p.kind]; },
  // the numbers as they were before the choice, kept on show until its talk is over
  hold(v) { this.held = v; },
  holding() { if (this.held && !(typeof RoadEv !== 'undefined' && RoadEv.E && RoadEv.phase === 'talk' && RunUI.mode === 'event')) this.held = null; return this.held; },
  watch(s, v) {
    const w = App.wall, key = s.seed + ':' + s.n + ':' + (s.at || '');
    if (this.key !== key || w - this.seen > 0.6 || !App.live) { this.pops = []; this.last = null; this.key = key; }
    this.seen = w; const a = this.last; this.last = v; if (!a || !uiMotion() || (typeof RestScene !== 'undefined' && RestScene.on)) return;          // (a rest counts its own healing up beside each bar: js/restscene.js)
    const add = (what, d, i = 0) => { if (d) this.pops.push({ what, d, t0: w + i * 0.05, s: Math.random() * 9 }); };
    const gold = v.gold - a.gold, emb = v.embers - a.embers; add('gold', gold); add('embers', emb);
    let up = false; this.kinds(s).forEach((k, i) => { const d = Math.round((v.hp[k] || 0) - (a.hp[k] === undefined ? v.hp[k] : a.hp[k])); add(k, d, i); if (d > 0) up = true; });
    if (gold > 0) for (let i = 0; i < Math.min(5, 1 + Math.floor(gold / 20)); i++) Sfx.play('coin', i * 0.07);
    this.up = up;
  },
  kinds: s => ['hero'].concat((s.party || []).map(p => p.kind)),
  draw(s) {
    const g = UI.g, w = App.wall, K = RunUI.fighters ? RunUI.fighters() : this.kinds(s), yG = 79 + K.length * 24 + 12; this.pops = this.pops.filter(p => w - p.t0 < 1.5);
    for (const p of this.pops) {
      const t = w - p.t0; if (t < 0) continue; const good = p.d > 0, i = K.indexOf(p.what), txtW = (good ? '+' : '-') + Math.abs(p.d), a = t < 1.05 ? 1 : clamp(1 - (t - 1.05) / 0.45, 0, 1), rise = Math.round(uiEase(t, 0.45) * 9), kick = t < 0.12 ? Math.round((1 - t / 0.12) * 3) : 0;
      let x, y, col;
      if (p.what === 'gold') { x = 76; y = yG; col = good ? '#ffd27a' : '#ff8a7a'; } else if (p.what === 'embers') { x = 162; y = yG; col = good ? '#ffa45a' : '#ff8a7a'; } else { if (i < 0) continue; x = 178; y = 79 + i * 24 + 16; col = good ? '#a8f59a' : '#ff8a7a'; }
      g.save(); g.globalAlpha *= a;
      if (i >= 0) {          // a light runs along the bar, green for healing and red for harm
        const q = clamp(t / 0.4, 0, 1); if (q < 1) { g.save(); g.globalAlpha *= 0.75 * (1 - q); g.fillStyle = good ? '#d8ffd0' : '#ff7a6a'; g.fillRect(39, y - 4, 125, 5); g.fillStyle = '#ffffff'; g.fillRect(39 + Math.round(q * 118), y - 5, 7, 7); g.restore(); }
        const W = uiTextW(txtW) + 8; g.fillStyle = 'rgba(10,6,7,0.82)'; g.fillRect(x - 4, y - 8 - rise + 5, W, 11); g.fillStyle = col; g.fillRect(x - 4, y - 8 - rise + 5, 1, 11);
        uiText(txtW, x + kick, y + 6 - rise, { color: t < 0.1 ? '#ffffff' : col, edge: '#0a0605' });
      } else {
        const W = uiTextW(txtW) + 8; g.fillStyle = 'rgba(10,6,7,0.88)'; g.fillRect(x - W + 4, y - 19 - rise + 5, W, 11);
        uiText(txtW, x, y - 5 - rise - kick, { color: t < 0.1 ? '#ffffff' : col, edge: '#0a0605', align: 'right' });
        if (good) for (let j = 0; j < 7; j++) {          // coins or sparks thrown up from the number
          const b = (hash2(j, Math.floor(p.s * 100), 3) - 0.5) * 2, v = 46 + 34 * hash2(j, Math.floor(p.s * 100), 5), tt = t - j * 0.02; if (tt < 0 || tt > 0.7) continue; const px = x - 8 + b * 44 * tt, py = y - 2 - v * tt + 150 * tt * tt;
          g.fillStyle = '#3a1a14'; g.fillRect(Math.round(px) - 1, Math.round(py) - 1, 4, 4); g.fillStyle = p.what === 'gold' ? (Math.floor(tt * 18 + j) % 2 ? '#fff2cc' : '#ffc062') : (Math.floor(tt * 18 + j) % 2 ? '#fff2cc' : '#ff7a2a'); g.fillRect(Math.round(px), Math.round(py), 2, 2);
        }
      }
      g.restore();
    }
  },
};
{
  const ds = RunUI.drawSide;
  RunUI.drawSide = function (t) {
    const s = Run.s; if (!s) return ds.apply(this, arguments);
    const now = SideFX.snap(s), held = SideFX.holding(); if (held) SideFX.put(s, held);
    let r; try { SideFX.watch(s, held || now); r = ds.apply(this, arguments); SideFX.draw(s); } finally { if (held) SideFX.put(s, now); }
    return r;
  };
}

// ---------------------------------------------------------------- what a road event gave
const RoadGain = {
  // everything in the pack and the bottle pouch, to see what a choice added
  bag(s) { const o = Object.assign({}, s.pack); for (const k in Bank.pouch || {}) o[k] = (o[k] || 0) + Bank.pouch[k]; return o; },
  diff(a, b) { return Object.keys(b).filter(k => (ITEMS[k] || POUCH[k]) && b[k] > (a[k] || 0)).map(k => [k, b[k] - (a[k] || 0)]).sort((x, y) => this.rar(y[0]) - this.rar(x[0])); },
  rar: id => (ITEMS[id] ? ITEMS[id].rar || 1 : POUCH[id].rare ? 2 : 1),
  name: id => (ITEMS[id] || POUCH[id]).name.replace(/^(Relic|Blueprint): /, ''),
  // the gain line cut into its parts, then the things themselves; a part that only names a thing shown as itself is left out
  chips(O) {
    if (O.chips) return O.chips;
    const items = O.items || [], names = items.map(q => this.name(q[0]).toLowerCase());
    const parts = String(nameIn(O.gain || '')).split(/\s+·\s+/).filter(Boolean).filter(p => { const l = p.toLowerCase(); return !(items.length && /^\+\d+ materials?\b/.test(l)) && !names.some(n => l === n || l.startsWith(n + ',') || new RegExp('^\\+\\d+ ' + n.replace(/[^a-z0-9 ]/g, '.') + 's?$').test(l)); });
    const L = parts.map(text => ({ text, bad: /(^|\s)-\d|\bno focus\b|\bless\b/i.test(text) })).sort((a, b) => a.bad - b.bad), it = items.map(([id, n]) => ({ id, text: POUCH[id] ? '+' + n + ' ' + this.name(id) + ' each fight' : this.name(id) + (n > 1 ? '  x' + n : ''), rar: this.rar(id) }));
    // a bottle there was no room for: said, not claimed as gained
    for (const c of L) { const m = /^\+\d+ (.+?)s?$/.exec(c.text), b = m && POUCH_ORDER.find(k => POUCH[k].name.toLowerCase() === m[1].toLowerCase()); if (b) { c.text = POUCH[b].name + ': no room (' + pouchMax() + ' is the most)'; c.bad = true; } }
    return (O.chips = L.filter(c => !c.bad).concat(it, L.filter(c => c.bad)));
  },
  draw(O, open) {
    const L = this.chips(O), g = UI.g, w = UIA.now(), F = 'M', MAX = 418, cx = 406;
    if (!L.length) { const k = r2In(open, 0.25); g.save(); g.globalAlpha *= k; r2Panel(g, cx - 62, 128, 118, 22, { lean: 6 }); uiText('Nothing gained.', cx, 142, { color: HY.dim, align: 'center' }); g.restore(); return; }
    for (const c of L) c.w = Math.min(MAX, uiTextW(c.text, { font: F }) + 26 + (c.id ? 20 : 0));
    const rows = [[]]; let x = 0; for (const c of L) { if (x && x + c.w > MAX) { rows.push([]); x = 0; } rows[rows.length - 1].push(c); x += c.w + 8; }
    let i = 0; const H = 27, y0 = 156 - rows.length * H;
    rows.forEach((R, r) => {
      let cxx = Math.round(cx - (R.reduce((a, c) => a + c.w + 8, -8)) / 2);
      for (const c of R) {
        const at = 0.12 + i * 0.16, a = open - at, X = cxx, Y = y0 + r * H; cxx += c.w + 8; i++; if (a < 0) continue;
        if (!c.on) { c.on = true; if (open < 6) Sfx.play(c.bad ? 'uiBack' : c.id ? (c.rar >= 3 ? 'flare' : 'uiMove') : 'coin'); }
        const k = uiMotion() ? clamp(a / 0.14, 0, 1) : 1, dy = Math.round((1 - k) * -9 + (a > 0.14 && a < 0.26 && uiMotion() ? Math.sin((a - 0.14) / 0.12 * Math.PI) * 2 : 0)), col = c.bad ? '#ff9a8a' : c.id ? RARITY[c.rar].col : HY.gold;
        g.save(); g.globalAlpha *= k; if (c.id && c.rar >= 3) { g.save(); g.globalAlpha *= 0.3 + 0.2 * Math.sin(w * 4); g.fillStyle = col; g.fillRect(X + 2, Y + dy - 2, c.w - 4, 26); g.restore(); }
        r2Panel(g, X, Y + dy, c.w, 22, { lean: 6, edge: c.bad ? '#8a3028' : c.id ? col : HOT[2] });
        if (c.id && ITEMS[c.id]) { g.drawImage(itemArt(c.id, true), X + 9, Y + dy + 4); r2Tip(c.id, X + 9, Y + dy + 4, c.w - 14); }
        else if (c.id) { bottleIcon(X + 13, Y + dy + 6, POUCH[c.id].tones); r2Note(X + 4, Y + dy, c.w - 8, 22, POUCH[c.id].name.toUpperCase(), POUCH[c.id].hint); }
        uiText(c.text, X + (c.id ? 30 : 14), Y + dy + 15, { color: a < 0.1 && uiMotion() ? '#ffffff' : col, font: F });
        if (a < 0.16 && uiMotion()) { g.globalAlpha *= 0.6 * (1 - a / 0.16); g.fillStyle = '#ffffff'; g.fillRect(X + 4, Y + dy, c.w - 8, 22); }
        g.restore();
      }
    });
  },
};
// what an item is, when the mouse is on it (drawn last, over everything)
function r2Tip(id, x, y, w) { const m = App.mouse; if (m && m[0] >= x && m[0] < x + w && m[1] >= y - 2 && m[1] < y + 18) RoadGain.tip = { id, x, y: y + 22 }; }
{
  const st = RoadEv.settle, af = RoadEv.afterFight, dr = RunUI.draw;
  RoadEv.settle = function () { const s = Run.s, a = RoadGain.bag(s), v = SideFX.snap(s), r = (v.pack = Object.assign({}, s.pack), st.apply(this, arguments)); if (this.out) this.out.items = RoadGain.diff(a, RoadGain.bag(s)); if (this.phase === 'talk') SideFX.hold(v); return r; };
  RoadEv.afterFight = function (s) { const a = RoadGain.bag(s), r = af.apply(this, arguments); if (r && this.out) this.out.items = RoadGain.diff(a, RoadGain.bag(s)); return r; };
  RunUI.draw = function () { RoadGain.tip = null; const r = dr.apply(this, arguments); if (RoadGain.tip && Run.s && RunUI.mode === 'event') r2ItemTip(RoadGain.tip.id, RoadGain.tip.x, RoadGain.tip.y); return r; };
}
