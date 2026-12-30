'use strict';
// (2026-12-15) Two services at the shop, after comparing with Slay the Spire and CZN (where a shop deletes a card from your deck):
//   Remove a boon: pay to take one level of a boon off its holder. Dearer each time in a run (50, then 75, 100...).
//   Swap a boon: pay to take one off and pick a new one for the same holder from three (a strong boon for a strong one).
// Both live in the shop's Supplies list, and lead through the reward screen: whose boon, then which, then back to the shop.
// Keepsakes can't be taken off. A boon that raised max HP gives that back when it goes.

const SWAP = { remove: 50, step: 25, swap: 40 };
const svcPrice = (s, k) => (k === 'remove' ? SWAP.remove + SWAP.step * (s.removed || 0) : SWAP.swap);
// what can be taken off: one entry per boon held (a levelled one once), not keepsakes
function svcHeld(s, who) {
  const seen = new Set(), out = [];
  for (const e of s.boons) { if (seen.has(e)) continue; seen.add(e); const B = boonOf(e); if (!B || B.keep || BOONS[boonId(e)] && BOONS[boonId(e)].keep) continue; if ((boonWho(e) || null) === who) out.push(e); }
  return out;
}
const svcWho = s => Run.field().concat((s.party || []).slice(PARTY_MAX).map(p => p.kind)).filter((k, i, A) => A.indexOf(k) === i).concat([null]);
// take one level of e off, giving back the max HP it gave
function svcDrop(s, e) {
  const i = s.boons.lastIndexOf(e); if (i < 0) return;
  s.boons.splice(i, 1);
  const B = boonOf(e);
  if (B && B.run && B.run.maxHp) { s.hpMax = Math.max(1, s.hpMax - B.run.maxHp); s.hp = Math.min(s.hp, s.hpMax); }
  if (B && B.run && B.run.maxHpAll) for (const p of runParty(s)) { p.grow(-B.run.maxHpAll); p.set(Math.max(1, Math.min(p.hp, p.hpMax - B.run.maxHpAll))); }
}
function svcOpen(kind) {
  const s = Run.s, p = svcPrice(s, kind);
  if (s.gold < p) return RunUI.no('Not enough gold');
  if (!s.boons.some(e => !boonOf(e).keep)) return RunUI.no('No boons to ' + kind);
  RunUI.reward = { gold: 0, boons: [], title: kind === 'remove' ? 'REMOVE A BOON' : 'SWAP A BOON', drops: [], embers: 0, svc: { kind, who: undefined, price: p }, backTo: 'shop', plain: kind === 'remove' ? 'Remove one level of a boon' : 'Trade one level for a new boon' };
  RunUI.open('reward'); RunUI.sel = 0; Sfx.play('ui');
}
function svcRows(UI) {
  const R = UI.reward, V = R.svc, s = Run.s, back = f => ({ label: 'Back', act: () => { f(); UI.sel = 0; Sfx.play('uiBack'); } });
  if (V.who === undefined) {
    return svcWho(s).map(k => { const n = svcHeld(s, k).length; return { label: k ? KITS[k].name : 'The party', face: k || undefined, tall: !k, ok: n > 0, sub: n ? `${n} boon${n > 1 ? 's' : ''}` : 'No boons',
      act: () => { if (!n) return UI.no('No boons'); V.who = k; UI.sel = 0; Sfx.play('ui'); } }; })
      .concat([{ label: 'Back to the shop', act: () => { UI.open('shop'); Sfx.play('uiBack'); } }]);
  }
  return svcHeld(s, V.who).map(e => ({ boon: e, held: true, act: () => {
    if (s.gold < V.price) return UI.no('Not enough gold');
    s.gold -= V.price; Sfx.play('coin');
    const strong = (boonOf(e).tier || 1) >= 2;
    svcDrop(s, e);
    if (V.kind === 'remove') { s.removed = (s.removed || 0) + 1; UI.open('shop'); UI.msg = { text: boonOf(e).name + ' removed', t0: App.wall }; return; }
    // the swap: three new ones for the same holder (not the one just given up)
    const out = [];
    for (let i = 0; i < 9 && out.length < 3; i++) { const n = Run.draw(V.who, strong, out.concat([e])); if (n && n !== e && !out.includes(n)) out.push(n); }
    R.svc = null; R.title = 'CHOOSE A NEW BOON'; R.boons = out; R.noSkip = true; R.plain = 'Replaces ' + boonOf(e).name; UI.sel = 0;
  } })).concat([back(() => { V.who = undefined; })]);
}
{
  const rows0 = RunUI.rows;
  RunUI.rows = function () {
    const R = this.reward;
    if (this.mode === 'reward' && R && R.svc) return svcRows(this);
    let L = rows0.call(this);
    if (this.mode === 'reward' && R && R.backTo === 'shop') {
      R.taken = e => { Run.gain(e); this.open('shop'); };
      L = L.filter(r => !(R.noSkip && r.label === 'Take nothing')).map(r => r.label === 'Take nothing' ? Object.assign({}, r, { act: () => this.open('shop') }) : r.boon && boonWho(r.boon) !== 'any' ? Object.assign({}, r, { act: () => { Run.gain(r.boon); this.open('shop'); } }) : r);
    }
    return L;
  };
  const raw0 = RunUI.rawRows;
  RunUI.rawRows = function () {
    const L = raw0.call(this);
    if (this.mode === 'shop' && Run.s && L.length) {
      const s = Run.s, i = L.findIndex(r => r.label === 'Leave'), S = [
        { label: 'Remove a boon', service: true, sub: 'Remove one level', price: svcPrice(s, 'remove'), act: () => svcOpen('remove') },
        { label: 'Swap a boon', service: true, sub: 'Trade one level for a new boon', price: svcPrice(s, 'swap'), act: () => svcOpen('swap') },
      ];
      L.splice(i < 0 ? L.length : i, 0, ...S);
    }
    return L;
  };
  const rule0 = RunUI.rule;
  RunUI.rule = function () {
    const R = this.reward;
    if (this.mode === 'reward' && R && R.svc) return R.svc.who === undefined ? `Choose whose boon to ${R.svc.kind}. Cost: ${R.svc.price} gold` : 'Pay ' + R.svc.price + ' gold to ' + R.svc.kind + ' one level';
    if (this.mode === 'reward' && R && R.noSkip) return 'Choose one boon';
    return rule0.call(this);
  };
}
