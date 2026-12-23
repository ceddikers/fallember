'use strict';
// Who you beat (polish, 2026-12-23). VICTORY said the same for a boss as for two jackals. When a boss or an elite is beaten its face is struck onto the
// banner beside the word, with its name and FIRST WIN the first time, or how many times it has been beaten; across from it, how long
// the fight took, and whether that is your fastest against it. The times are kept in the save (story.fast), from runs only.

// the same enemy in another form (an older look, half of a pair) is one; the Stranger of area 1 and of area 3 share a name and are two
const sameFoe = k => k.replace(/(Old|Half)$/, '').replace(/^nobody\d$/, 'nobody');
// as the Archive and the wall at the Hearth count them: one page for each name, but the two Strangers have one each, told apart by where they are met
const samePage = (a, b) => KITS[a].name === KITS[b].name && (a === 'strangerII') === (b === 'strangerII');
const foeLabel = k => KITS[k].name + (k === 'strangerII' ? ', area 3' : k === 'stranger' && Bank.seen.strangerII && Bank.seen.strangerII.met ? ', area 1' : '');
// how much of an enemy it is: 3 an optional boss, 2 a boss, 1 an elite. The Rival ends two acts (stop: what kind of stop this fight is), and nothing said so
const foeRank = (k, stop = 'boss') => (typeof ROAD_BOSS !== 'undefined' && ROAD_BOSS[sameFoe(k)] ? 3 : KITS[k].boss || (k === 'rival' && stop === 'boss') ? 2 : ELITE_KIND[k] ? 1 : 0);

const yardKey = q => sameFoe(q.enc.kinds[0]) + ':' + q.act;
const WinPlaque = {
  F: null, P: null,
  make(F) {
    this.F = F; this.P = null; this.hit = false; const E = F.units.filter(u => u.side === 'enemy' && u.kind && KITS[u.kind]), rank = u => foeRank(u.kind, App.yardKind || App.runKind || '');
    const u = E.slice().sort((a, b) => rank(b) - rank(a))[0]; if (!u || !rank(u) || F.qsAwayEnd || F.nobFake) return;
    const k = u.kind, name = KITS[k].name, run = !!Run.s && !!App.runKind && App.runKind !== 'lesson' && !(typeof YardBoss !== 'undefined' && YardBoss.on), secs = Math.max(1, Math.round(F.t));
    // (this win is only written down as the fight is left: those before it, at home and in this run, and this one)
    const id = sameFoe(k), count = S => Object.keys(S || {}).filter(q => KITS[q] && sameFoe(q) === id).reduce((s, q) => s + (S[q].felled || 0), 0), n = run ? count(Bank.seen) + count(Run.s.seen) + 1 : 0;
    // (2026-12-23) a rematch in the Yard keeps a time of its own: the party as it is now, no boons, so it is a different race
    const Y = typeof YardBoss !== 'undefined' && YardBoss.on; let best = 0;
    if (Y && Bank.story) { const T = Bank.story.yardFast = Bank.story.yardFast || {}, y = yardKey(Y); best = T[y] || 0; if (!best || secs < best) { T[y] = secs; Bank.save(); } }
    if (run && Bank.story) { const T = Bank.story.fast = Bank.story.fast || {}; best = T[id] || 0; if (!best || secs < best) { T[id] = secs; Bank.save(); } }
    const tries = run && Bank.story && Bank.story.tries && Bank.story.tries[id] || 0; this.P = { k, name, tries, n, secs, best, fast: (run || !!Y) && best > 0 && secs < best, yard: !!Y, rank: rank(u), first: n === 1 && !best };
  },
  clock: s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'),
  draw(F, age) {
    if (this.F !== F) this.make(F); const P = this.P; if (!P) return; const g = UI.g, q = age - 0.32; if (q <= 0) return;
    const col = P.rank === 3 ? '#ffc04a' : P.rank === 2 ? HY.hot[2] : '#a08a92', S = 36, x = 22, y = 97, still = !uiMotion(), k = still ? 1 : clamp(q / 0.13, 0, 1), sc = 1 + 1.1 * (1 - easeIn(k)), shake = !still && q > 0.13 && q < 0.3 ? Math.round(Math.sin(q * 90) * 2 * (1 - (q - 0.13) / 0.17)) : 0;
    if (k >= 1 && !this.hit) { this.hit = true; Sfx.play('winSeal', 0, P.first ? 1 : 0); }
    // the face, struck on like a seal
    g.save(); g.globalAlpha *= k; g.translate(x + S / 2 + shake, y + S / 2); g.scale(sc, sc); g.rotate(-0.05); g.translate(-S / 2, -S / 2);
    g.fillStyle = '#0a0709'; g.fillRect(-3, -3, S + 6, S + 6); g.fillStyle = col; g.fillRect(-2, -2, S + 4, S + 4); g.fillStyle = q > 0.13 && q < 0.2 ? '#fff2cc' : '#3a2a34'; g.fillRect(0, 0, S, S);
    g.save(); g.beginPath(); g.rect(0, 0, S, S); g.clip(); Portraits.draw({ kind: P.k, side: 'enemy', hp: 1, hpMax: 1, st: {} }, 0, 0, S); g.restore(); g.restore();
    // sparks off its edges as it lands
    if (!still && q > 0.13 && q < 0.6) { const d = q - 0.13; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + hash2(i, 1, 77), v = 60 + 70 * hash2(i, 2, 77), r = 20 + v * d * (1 - d * 0.8); g.globalAlpha = 1 - d / 0.47; g.fillStyle = i % 3 ? col : '#ffffff'; g.fillRect(Math.round(x + S / 2 + Math.cos(a) * r), Math.round(y + S / 2 + Math.sin(a) * r * 0.8 + 60 * d * d), 2, 1); } g.globalAlpha = 1; }
    const t = clamp((q - 0.16) / 0.16, 0, 1), tx = x + S + 10; if (t <= 0) return;
    g.save(); g.globalAlpha *= t; const slide = still ? 0 : Math.round((1 - easeOut(t)) * -10);
    uiText(P.name, tx + slide, y + 13, { font: 'M', color: HY.cream, edge: 'line' });
    if (P.first) uiText('FIRST WIN' + (P.tries ? '  ·  TRY ' + (P.tries + 1) : ''), tx + slide, y + 28, { color: '#ffe08c', track: 1, edge: 'line' }); else if (P.n > 1) uiText('Beaten ' + P.n + ' times', tx + slide, y + 28, { color: '#c8b8b0', edge: 'line' });
    uiText(this.clock(P.secs), AW - 22 - slide, y + 13, { font: 'M', color: HY.cream, edge: 'line', align: 'right' });
    if (P.fast) uiText(P.yard ? 'NEW YARD RECORD' : 'YOUR FASTEST', AW - 22 - slide, y + 28, { color: '#ffe08c', track: 1, edge: 'line', align: 'right' }); else if (P.best) uiText('Fastest ' + this.clock(P.best), AW - 22 - slide, y + 28, { color: '#c8b8b0', edge: 'line', align: 'right' });
    g.restore();
  },
};
Object.assign(SOUNDS, { winSeal(S, t, first) { S.thump(t, { f0: 170, f1: 60, dur: 0.22, gain: 0.26 }); S.burst(t, { dur: 0.05, f: 1700, q: 1.4, gain: 0.16 }); if (first) [0, 4, 7, 12].forEach((n, i) => S.pluck(t + 0.05 + i * 0.05, { f: sfxNote(659, n), gain: 0.05, dur: 0.7 })); } });
