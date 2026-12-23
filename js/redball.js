'use strict';
// THE RED BALL (plan 72, 3.9; 2026-12-23): the Juggler's keepsake. At any campfire the party can throw it round the fire (a tile beside the others,
// js/stophub.js). One press as it gets to each of them, whoever it is; it goes round in a ring at first, and after a while to anyone. It gets quicker all
// the time. One missed and it's over. The best there has been is painted on the ball: Bank.story.redBall = { best }. RB_BOON in a row, and they learn a boon,
// once each run.
const RB_ORDER = ['hero', 'archer', 'healer', 'mage', 'duelist'], RB_WIN = 0.15, RB_BOON = 50, RB_ROUND = 12;
const rbBest = () => (Bank.story.redBall && Bank.story.redBall.best) || 0;
const rbFly = n => Math.max(0.46, 1.02 - 0.0125 * n);          // (how long the nth throw is in the air)
const RedBall = {
  on: false,
  has() { return typeof Run !== 'undefined' && !!Run.s && Run.owns('kRedBall') && (Run.s.party || []).length > 0; },
  // where a pair of hands is, round the fire
  hand(k) { const S = Camp.SEATS[k]; return { x: S.x + S.dir * 9, y: S.y - (S.up || 27) }; },
  start() {
    const s = Run.s; this.on = true; CampTalk.on = true; CampTalk.kind = 'ball'; this.ring = RB_ORDER.filter(k => Camp.seatOf(k)); if (typeof Camp4 !== 'undefined' && Camp4.act() && Camp4.sister()) this.ring.splice(1, 0, 'sister');          // (area 4: his sister plays too, js/camp4.js)
    this.r = makeRng(((s.seed || 1) * 733 + (s.n || 0) * 17 + (s.balls = (s.balls || 0) + 1) * 101) >>> 0);
    const t = App.wall; this.t0 = t; this.n = 0; this.over = null; this.from = 'hero'; this.got = {}; this.last = {}; this.best = rbBest(); this.T = t + 0.9; this.aim('hero', t + 0.9); Sfx.play('ui');
  },
  // the next throw: from whoever has it, at T
  aim(k, T) {
    const R = this.ring, i = R.indexOf(k); let to = R[(i + 1) % R.length]; if (this.n >= RB_ROUND && R.length > 2) { const L = R.filter(q => q !== k && q !== this.before); to = L[Math.floor(this.r() * L.length)] || to; }
    this.before = k; this.from = k; this.to = to; this.T = T; this.L = T + rbFly(this.n) * (this.n > 24 ? [0.86, 1, 1.16][Math.floor(this.r() * 3)] : 1); this.thrown = false; this.early = false;
  },
  press() {
    const t = App.wall; if (this.over || !this.thrown || this.early) return; const d = this.L - t; if (d > 0.4) return; if (d > RB_WIN) { this.early = true; return; }          // (hands shut on nothing: it goes through them)
    this.n++; this.got[this.to] = t; Sfx.play('jgCatch'); this.at = t; if (this.n === RB_BOON) Sfx.play('jgTada', 0, { soft: 1 }); this.aim(this.to, Math.max(t, this.L) + Math.max(0.16, 0.3 - 0.003 * this.n));
  },
  tick(t) {
    if (this.over) { if (t > this.over + 2.2) this.end(); return; } if (!this.thrown && t >= this.T) { this.thrown = true; this.last[this.from] = this.T; Sfx.play('jgThrow'); }
    if (this.thrown && t > this.L + (this.early ? 0 : RB_WIN)) { this.over = t; Sfx.play('jgBonk'); this.keep(); }
  },
  keep() {
    if (this.n > rbBest()) { Bank.story.redBall = { best: this.n }; if (Bank.save) Bank.save(); }
    if (this.n >= RB_BOON && !Run.s.ballBoon) { const o = Run.offer(1, false); if (o.length) { Run.s.ballBoon = true; Run.gain(o[0]); this.won = o[0]; } }
  },
  stop() { if (!this.over) { this.over = App.wall - 1.6; this.keep(); } },
  end() {
    this.on = false; CampTalk.on = false; CampTalk.kind = null; const w = this.won; this.won = null; RunUI.t0 = App.wall;
    RunUI.msg = { text: w ? `${this.n} in a row! Learned ` + boonNameOf(w, Run.owns(w)) : this.n > this.best && this.n ? `${this.n} in a row. That's your best` : `${this.n} in a row`, t0: App.wall };
  },
  // the ball: thrown up out of one pair of hands and down into the next, held a moment in between; missed, it bounces off them and rolls away
  draw(q, t) {
    this.tick(t); if (!this.on) return; const A = this.hand(this.from), B = this.hand(this.to), sz = (x, y, a) => jgShow(q, 'ball', x, y, a, {}); let p;
    if (this.over && t >= this.over) { const u = (t - this.over) / 1.2, S = Camp.SEATS[this.to], fy = S.y + 3, h = clamp(u / 0.25, 0, 1), r = clamp((u - 0.25) / 0.75, 0, 1), b = r < 0.4 ? 9 * 4 * (r / 0.4) * (1 - r / 0.4) : 0; sz(B.x - S.dir * 9 * h - S.dir * 26 * (1 - (1 - r) * (1 - r)), lerp(B.y, fy - 4, h * h) - b, -300 * u * S.dir); q.globalAlpha = 1; return; }
    if (!this.thrown || t < this.T) { const w = clamp((this.T - t) / 0.12, 0, 1); p = { x: A.x, y: A.y + 3 * w, a: 0 }; } else { const T = this.L - this.T, at = z => ({ x: lerp(A.x, B.x, z), y: lerp(A.y, B.y, z) - 150 * T * T * z * (1 - z) - 26 * 4 * z * (1 - z) }), u = (t - this.T) / T; p = Object.assign(at(Math.min(u, 1.15)), { a: 540 * u }); for (let i = 1; i < 6; i++) { const z = at(Math.max(0, Math.min(u, 1.15) - i * 0.035)); jgPx(q, z.x, z.y, i < 3 ? '#ff8c94' : '#a82440', 0.6 - i * 0.1); } }
    sz(p.x, p.y, p.a); q.globalAlpha = 1;
  },
  // hands up for it, in as it lands, out as it goes: over each of them as they sit
  pose(k, p, t) {
    const up = (a, b, r1, r2) => Math.min(smooth(clamp((t - a) / r1, 0, 1)), 1 - smooth(clamp((t - b) / r2, 0, 1))), me = this.to === k && this.thrown, have = this.from === k && !this.thrown, w = me ? smooth(clamp((t - this.T - 0.1) / 0.2, 0, 1)) : have ? 1 : this.last[k] ? 1 - smooth(clamp((t - this.last[k] - 0.15) / 0.25, 0, 1)) : 0; if (w <= 0) return p;
    const g = this.got[k] ? up(this.got[k], this.got[k] + 0.1, 0.04, 0.1) : 0, th = this.last[k] ? up(this.last[k] - 0.05, this.last[k] + 0.08, 0.05, 0.16) : 0, f = 9 - 2 * g + 3 * th, y = 26 - 3 * g + 6 * th;
    if (k === 'hero') { const m = (a, b) => lerp(a, b, w); p.hRf = m(p.hRf, 17 - 4 * g + 5 * th); p.hLf = m(p.hLf, 17 - 4 * g + 5 * th); p.hRs = m(p.hRs, 4); p.hLs = m(p.hLs, -4); p.hRu = m(p.hRu, 80 - 7 * g + 14 * th); p.hLu = m(p.hLu, 80 - 7 * g + 14 * th); return p; }
    const m = (a, b) => lerp(a, b, w); p.lHx = m(p.lHx, f); p.lHy = m(p.lHy, -y - 1); p.lEx = m(p.lEx, 5); p.lEy = m(p.lEy, -y + 5); if (k !== 'healer') { p.rHx = m(p.rHx, f - 1); p.rHy = m(p.rHy, -y + 1); p.rEx = m(p.rEx, 1); p.rEy = m(p.rEy, -y + 6); } if (k === 'mage') { p.bo = 0; p.tip = m(p.tip, -4); p.look = 1; } else p.tip = m(p.tip || 0, -5); return p;
  },
  drawUI(t) {
    const g = UI.g, n = this.n, pop = this.at ? Math.max(0, 1 - (t - this.at) / 0.25) : 0, k = smooth((t - this.t0) / 0.3); g.save(); g.globalAlpha = k; sqCount(g, 20, 16, n, 'in a row', this.best, pop); g.restore();
    if (!Run.s.ballBoon) uiText(n < RB_BOON ? `${RB_BOON} in a row teaches you a boon` : 'You learn a boon when it drops', 26, 72, { color: n < RB_BOON ? HY.dim : HY.gold, edge: 'line' }); r2Keys([['SPACE', 'catch'], ['SHIFT', 'stop']], AW - 10, AH - 8);
  },
};
if (typeof RunUI !== 'undefined' && typeof Camp !== 'undefined' && typeof CampTalk !== 'undefined') {
  const raw0 = RunUI.rawRows; RunUI.rawRows = function () {
    const L = raw0.call(this); if (this.mode !== 'rest' || !L.length || !RedBall.has()) return L; const i = L.findIndex(r => r.label === 'Go home');
    L.splice(i < 0 ? L.length : i, 0, { label: 'Red Ball', sub: 'Throw it round the fire', act: () => RedBall.start() }); return L;
  };
  const sec0 = hubSec; hubSec = function (mode, r) { return r.label === 'Red Ball' ? 'redball' : sec0(mode, r); };
  HUB_NAMES.redball = 'Red Ball';
  // the ball, white round its middle, over three short lines of where it has just been
  HUB_ICONS.redball = P => { P.ell(18, 17, 10, 10, ['#ff8c94', '#d83c58', '#8a1c38']); for (let x = 9; x < 28; x++) { const y = 17 + Math.round(2.2 * Math.sin((x - 18) / 5)); P.rect(x, y, 1, 4, x > 24 ? '#cbb8aa' : '#fbf2e2'); } P.ell(14, 11, 2.4, 1.6, ['#ffffff', '#ffe0d8', '#ff8c94']); P.line(3, 25, 7, 21, '#ff8c94'); P.line(6, 29, 10, 26, '#d83c58'); P.line(2, 19, 5, 17, '#d83c58'); };
  const tw0 = RunUI.tileWords; RunUI.tileWords = function (T) { if (T.id !== 'redball') return tw0.call(this, T); const b = rbBest(); return [{ text: b ? `Throw it round the fire. There's a ${b} painted on it` : 'Throw it round the fire. Free' }, { text: Run.s.ballBoon ? 'You learned a boon from it this run' : `${RB_BOON} in a row teaches you a boon`, col: HY.dim }]; };
  const key0 = CampTalk.key; CampTalk.key = function (code) { if (!RedBall.on) return key0.apply(this, arguments); if (ACT_KEYS.has(code)) RedBall.press(); else if (code === 'Backspace' || DODGE_KEYS.has(code)) RedBall.stop(); return true; };
  const click0 = CampTalk.click; CampTalk.click = function (x, y, b) { if (!RedBall.on) return click0 ? click0.apply(this, arguments) : false; if (b === 2) RedBall.stop(); else RedBall.press(); return true; };
  const hov0 = CampTalk.hover; CampTalk.hover = function () { if (!RedBall.on && hov0) return hov0.apply(this, arguments); };
  const pose0 = Camp.pose; Camp.pose = function (k, t) { const p = pose0.apply(this, arguments); return p && RedBall.on ? RedBall.pose(k, p, t) : p; };
  const ren0 = Camp.render; Camp.render = function (g, t) { ren0.apply(this, arguments); if (RedBall.on) Lens.chunky(q => RedBall.draw(q, t)); };
  const draw0 = RunUI.draw; RunUI.draw = function (t) { if (RedBall.on) { RedBall.drawUI(App.wall); return; } return draw0.apply(this, arguments); };
}
