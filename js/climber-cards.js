'use strict';
// Two screens that come of meeting the Climber (plan 72, 2.8 and 2.9; 2026-12-23; the rules: js/climber-gifts.js):
//   PICK A CARD FOR THEM   after each win against them, before the spoils: one of three for their pack. It stays on it for good, so each fight with
//                          them is harder than the last. Ten at most (RunUI.reward.clCards = the three).
//   Climbers' Rule         the boon: on the reward screen after an elite or a boss there is a row for giving up one boon and picking one of three
//                          (RunUI.reward.trade). It uses the shop's own swap screens (js/boonswap.js), for nothing, and comes back to the reward.
{
  const picking = UI2 => UI2.mode === 'reward' && UI2.reward && UI2.reward.clCards && UI2.reward.clCards.length ? UI2.reward.clCards : null, W = 146, H = 134, GAP = 12, Y = 92, X = (i, n) => Math.round(AW / 2 - (n * W + (n - 1) * GAP) / 2) + i * (W + GAP);
  const inRow = (n, x, y) => { for (let i = 0; i < n; i++) if (x >= X(i, n) && x < X(i, n) + W && y >= Y - 4 && y < Y + H + 4) return i; return -1; };
  // ---------------------------------------------------------------- the rows
  const rows0 = RunUI.rows; RunUI.rows = function () {
    const C = picking(this), R = this.reward;
    if (C) return C.map(id => ({ label: CL_CARDS[id].name, card: id, act: () => { if (this.clGot) return; this.clGot = { id, t: App.wall }; roomCard(id); Sfx.play('clRattle', 0.12, { n: 9 }); Sfx.play('clPackHit', 0.1); } }));
    let L = rows0.call(this); if (this.mode !== 'reward' || !R) return L;
    if (R.backTo === 'keep' && !R.svc) {          // (the swap for Climbers' Rule: the three new ones. Picked, it's back to the reward it came from)
      const back = () => { this.reward = R.keep; this.open('reward'); }; R.taken = e => { Run.gain(e); back(); };
      L = L.filter(r => r.label !== 'Take nothing').map(r => (r.boon && boonWho(r.boon) !== 'any' ? Object.assign({}, r, { act: () => { Run.gain(r.boon); back(); } }) : r)); return L.length ? L : [{ label: 'Go on', act: back }];
    }
    if (R.trade && !R.svc && !R.whoFor && !R.copyFor && Run.s && svcWho(Run.s).some(k => svcHeld(Run.s, k).length)) { const i = L.findIndex(r => r.label === 'Take nothing'); L = L.slice(); L.splice(i < 0 ? L.length : i, 0, { label: "Climbers' Rule: trade a boon", sub: 'Give one up and pick a new one. You still get your pick from these', act: () => { R.trade = false; const keep = R; this.reward = { gold: 0, boons: [], title: "CLIMBERS' RULE", drops: [], embers: 0, svc: { kind: 'swap', who: undefined, price: 0 }, backTo: 'keep', keep, plain: 'Give one up, then pick a new one' }; this.open('reward'); this.sel = 0; } }); }
    return L;
  };
  const sv0 = svcRows; svcRows = function (UI2) {
    const R = UI2.reward, L = sv0(UI2); return R.backTo !== 'keep' ? L : L.map(r => (r.label === 'Back to the shop' ? { label: 'Back', act: () => { R.keep.trade = true; UI2.reward = R.keep; UI2.open('reward'); Sfx.play('uiBack'); } } : r));
  };
  const rule0 = RunUI.rule; RunUI.rule = function () { const R = this.reward; if (this.mode === 'reward' && R && R.backTo === 'keep' && R.svc) return R.svc.who === undefined ? 'Pick whose boon to give up' : 'Pick the boon to give up'; return rule0.call(this); };
  // who gets the row: whoever holds the boon, once for each elite and boss
  const af0 = Run.afterFight; Run.afterFight = function (F, kind) { const out = af0.apply(this, arguments), R = RunUI.reward; if (F.over === 'won' && this.s && this.owns('climbRule') && (kind === 'elite' || kind === 'boss') && R && !R.traded) { R.trade = true; R.traded = true; } return out; };

  // ---------------------------------------------------------------- the card screen
  const draw0 = RunUI.draw; RunUI.draw = function (t) {
    const C = picking(this); if (!C) return draw0.apply(this, arguments);
    const g = UI.g, open = UIA.since('run.screen', this.n), G = this.clGot, gt = G ? App.wall - G.t : 0, age = UIA.since('run.sel', this.n + ':' + this.sel); this.icons = []; this.whoRows = []; r2Ground('PICK ONE', open, { wordX: 230, wordY: 70 }); r2Title('PICK A CARD FOR THEM', open);
    const P = roomPast() || {}, had = (P.cards || []).filter(id => CL_CARDS[id] && (!G || id !== G.id)), n = had.length + 1;
    { const k = uiEase(open - 0.15, 0.25); g.save(); g.globalAlpha = k; uiText('It stays on the Climber\'s pack. They will have it in every fight from now on.', AW / 2, 76, { color: HY.body, edge: 'line', align: 'center' }); g.restore(); }
    C.forEach((id, i, A) => {
      const s = clamp((open - 0.12 - i * 0.09) / 0.26, 0, 1); if (s <= 0) return; const on = i === this.sel && s >= 1, x = X(i, A.length), y0 = Y + Math.round((1 - back(s, 0.24)) * 150); g.save();
      if (G && G.id !== id) g.globalAlpha = 1 - clamp(gt / 0.25, 0, 1); if (G && G.id === id) { const k = clamp((gt - 0.25) / 0.45, 0, 1); g.globalAlpha = 1 - clamp((k - 0.8) / 0.2, 0, 1); g.translate(Math.round((AW / 2 - x - W / 2) * smooth(k)), Math.round(118 * k * k)); }
      if (g.globalAlpha > 0.01) clCardDraw(g, id, x, y0, W, H, on, age, i + 1); g.restore();
    });
    // what's on it already
    const y = 262, L = G && gt > 0.7 ? had.concat(G.id) : had, k = uiEase(open - 0.4, 0.25), w = L.length * 22; g.save(); g.globalAlpha = k; uiText(L.length ? `On their pack: ${L.length} of 10` : 'Nothing on their pack yet', AW / 2, y, { color: HY.dim, edge: 'line', align: 'center' });
    L.forEach((id, i) => { const nw = G && G.id === id, pop = nw ? Math.round(5 * Math.sin(Math.PI * clamp((gt - 0.7) / 0.25, 0, 1))) : 0, x = Math.round(AW / 2 - w / 2 + i * 22); boonIconDraw('cl.' + id, x + 2, y + 8 - pop, { on: nw }); if (typeof Tips !== 'undefined') Tips.add(x, y + 6, 20, 20, CL_CARDS[id].name, CL_CARDS[id].text, null); }); g.restore(); void n;
    r2Keys([['ARROWS', 'choose'], ['SPACE', 'pick']], AW - 10, AH - 8);
    if (G && gt > 1.5) { this.clGot = null; this.reward.clCards = null; this.open('reward'); }
  };
  const hov0 = RunUI.hover; RunUI.hover = function (x, y) { const C = picking(this); if (!C) return hov0.apply(this, arguments); const i = inRow(C.length, x, y); if (i >= 0 && i !== this.sel && !this.clGot) { this.sel = i; Sfx.play('uiMove'); } };
  const clk0 = RunUI.click; RunUI.click = function (x, y, b) { const C = picking(this); if (!C) return clk0.apply(this, arguments); if (b === 2 || this.clGot || App.wall - this.t0 < 0.4) return; const i = inRow(C.length, x, y); if (i >= 0) { this.sel = i; Sfx.play('ui'); this.rows()[i].act(); } };
}
