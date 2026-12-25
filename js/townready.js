'use strict';
// What you can make right now, shown from the street (polish, 2026-12-23). You came home with embers and materials and nothing said they were
// enough for something new: you had to go into the Forge and look down every tab. Now the best new piece you can make hangs over the
// door on a small tag with how many there are, the door's line says it, and the Forge's own list and tabs are marked.
// Only pieces nobody owns yet count, so it goes quiet once you have made them.

const TownReady = {
  at: -9, key: '', L: { forge: [], stall: [], temper: 0 },
  look() {
    const now = App.wall, key = Bank.embers + ':' + Bank.gear.length + ':' + (townOpen('stall') ? 1 : 0); if (key === this.key && now - this.at < 1 && now >= this.at) return this.L;
    this.at = now; this.key = key; const L = { forge: [], stall: [], temper: 0 }, own = new Set(Bank.gear.map(p => p.id));
    for (const id in GEAR) {
      const G = GEAR[id]; if (G.relic || G.base || !G.needs || own.has(id) || !Bank.knows(id) || (G.who && G.who !== 'hero' && !rosterOpen(G.who)) || Forge.short(G.needs, G.embers)) continue;
      L[G.slot === 'charm' && townOpen('stall') ? 'stall' : 'forge'].push(id);
    }
    for (const k of ['forge', 'stall']) L[k].sort((a, b) => GEAR[b].rar - GEAR[a].rar);
    for (const p of Bank.gear) if (p.lv < TEMPER_MAX && !GEAR[p.id].relic && Bank.wearer(p.uid)) { const C = temperCost(GEAR[p.id], p.lv); if (!Forge.short(C.needs, C.embers)) L.temper++; }
    for (const p of Bank.gear) {
      const a = nextAscension(p);
      if (a && !a.locked && Bank.embers >= a.embers && Bank.wearer(p.uid)) L.temper++;
    }
    return this.L = L;
  },
  says(id) { const L = this.look()[id]; return !L || !L.length ? '' : L.length === 1 ? 'You can make ' + gearName({ id: L[0], lv: 0 }) + ' now.' : 'You can make ' + L.length + ' new ' + (id === 'stall' ? 'charms' : 'pieces') + ' now.'; },
  tag(label, m) { const L = this.look(), n = label === 'Craft' ? (L[m] || []).length : label === 'Temper' ? L.temper : 0; return n ? n + ' READY' : ''; },
  // the tag over a door, swinging a little on its string
  hang(P, cam, i) {
    const L = this.look()[P.id]; if (!L || !L.length || !P.open) return;
    const g = UI.g, x0 = P.x - cam; if (x0 < -30 || x0 > AW + 30) return;
    const im = itemArt(L[0]), R = RARITY[GEAR[L[0]].rar], n = L.length > 1 ? 'x' + L.length : '', w = im.width + 10 + (n ? uiTextW(n) + 3 : 0), h = im.height + 8, mo = uiMotion(), t = App.wall;
    const y0 = Math.max(40, P.label - streetG(P.x) + Math.round(streetF(P.x)) + STREET.DY - 4), x = Math.round(x0 - w / 2 + (mo ? Math.sin(t * 1.7 + i) * 1.5 : 0)), y = Math.round(y0 + (mo ? Math.sin(t * 2.3 + i * 2) * 1.5 : 0));
    g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createRadialGradient(x0, y + h / 2, 2, x0, y + h / 2, 34); g.globalAlpha = 0.32 + (mo ? 0.1 * Math.sin(t * 3) : 0); G.addColorStop(0, R.col); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(x0 - 36, y + h / 2 - 36, 72, 72); g.restore();
    slab(g, x + 2, y + 2, w, h, 4, '#05040a'); slab(g, x - 1, y - 1, w + 2, h + 2, 4, R.col); slab(g, x, y, w, h, 4, '#191213');
    g.drawImage(im, x + 5, y + 4); if (n) uiText(n, x + im.width + 8, y + Math.round(h / 2) + 3, { color: CREAM, edge: 'line' });
  },
};
{
  const d0 = Street.drawHud;
  Street.drawHud = function (t) {
    const near = this.near(), over = (App.mouse && this.placeAt(...App.mouse)) || near || this.hudLast, cam = Math.round(this.cam);
    STREET_PLACES.forEach((P, i) => { if (P !== over) TownReady.hang(P, cam, i); });
    return d0.apply(this, arguments);
  };
}
