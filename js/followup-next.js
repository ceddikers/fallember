'use strict';
// Who will follow up (2026-12-30). The user: "Should we have 'how followup occurs/followup condition' written on their profile? If a
// character were to trigger a followup, should it be reflected in the turn selection?", then "yeah i think that's good just make sure it's
// not so like in your face". While you aim, the faces of whoever would follow this attack stand small beside the NOW card of the turn order
// (js/main.js, drawStrip), and a fighter who has a follow-up says when on their page of the party menu (js/run.js, drawPage).
// The rules themselves are asked (fuJobs, fuQueue in js/engine.js), about copies of the enemies as they'd stand after the attack with
// every press clean (js/foresee.js walks it). Nothing in the fight is touched. Checked against real fights by tools/audit/followup-next.js.

// The attack of me's on t with this move: [{ u, p }], in the order they'd go; p: how likely, 1 when only the presses decide
function fuNext(F, me, t, m) {
  if (!me || me.side !== 'hero' || !m || m.ally || m.self || m.party || m.pouch || !t || t.side !== 'enemy' || !F.living('enemy').includes(t)) return [];
  if (!F.units.concat(F.bench || []).some(h => h.side === 'hero' && h !== me && fuAble(h))) return [];
  if (!m.sisStep) return fuNextOf(F, me, t, m, null);
  // (Ash's sister takes the turn, with Ash's STR and MAG: nobody's boons but the party's count, js/sisterstep.js)
  const st = me.st, ash = SisStep.ash(F) || me; me.st = Object.assign({}, st, { str: ash.st.str, mag: ash.st.mag });
  try { return SisStep.plain(F, me, () => fuNextOf(F, me, t, m, SS_MOVES[m.sisStep])); } finally { me.st = st; }
}
function fuNextOf(F, me, t, m, sis) {
  const id = Object.keys(MOVES).find(k => MOVES[k] === m), M = modsOf(F, me), foes = F.living('enemy'), at = foes.indexOf(t);
  // (All of Us: made for whoever is there, js/team.js)
  let all = m.blows || []; if (m.team) { const W = OFU_LINE.filter(k => OFT.crew(F)[k]); if (W.length < 3 || !W.includes('hero')) return []; all = OFT.lineups(W).find(o => o.who.length === W.length).blows; }
  const blows = all.filter(b => !b.beat && (b.str || b.mag)), kin = !sis && fightKin(me) || null; if (!blows.length) return [];
  const every = m.all && !sis || blows.some(b => b.all) || kin && kin.pierce || !sis && fuQuiver(me, M, m), hops = sis ? sis.all ? SisStep.foes(F, t) : [] : blows.filter(b => b.hop != null).map(b => foes[(at + b.hop) % foes.length]);
  // and whoever an Echo or an upgrade carries it to, for a share of it (fightResolve, upSplash)
  const arc = m.uses === 'water' && !m.all && upEchoFor(F, me, 'water') && blows.some(b => b.storm), near = M.upLine && id === 'heartseeker' && sigOther(F, t);
  const share = o => (arc ? ECHO_ARC : M.upWide && id === 'spiralWeave' ? M.upWide : M.upShower && id === 'fallingStar' ? M.upShower : M.upCurtain && id === 'lastCurtain' && o.marks > 0 ? M.upCurtain : near === o ? M.upLine : 0);
  // her real cuts on each enemy (the menu's stand-in has one), three enemies at most
  const cuts = sis ? MOVES[m.sisStep].blows.slice(0, sis.all ? Math.max(1, Math.round(MOVES[m.sisStep].blows.length / 3)) : undefined) : null;
  const hers = sis ? Object.assign({}, m, { blows: cuts.map(b => ({ input: 'press', wt: b.wt || 6, str: sis.k * (1 + SS_ALONE * SisStep.alone(F)) / cuts.length, el: 'fire' })) }) : null;
  const arcs = arc ? Object.assign({}, m, { blows: blows.filter(b => b.storm) }) : m;
  // (the Hush Owl) how surely it dodges me: it is watching me, and an ally is standing
  const owl = o => !!KITS[o.kind].stare && typeof hoWatch === 'function' && F.living('hero').length > 1, dodge = o => (owl(o) && hoWatch(F, o) === me && !m.ult && !m.pair && !(o.exposed > 0) && !fxHelpless(o) ? hoChance(F, o) : 0);
  // the enemies as they'd stand once it is over
  const after = o => {
    const direct = o === t || every || hops.includes(o), sum = direct ? foreseeDamage(F, me, o, hers || m, m.all || sis ? o : t) : foreseeDamage(F, me, o, arcs, o) * share(o), E = direct ? foreseeEnd : { marks: o.marks, gold: o.gold, broken: foreseeEnd.broken };          // (a share of the damage, but the whole of the stagger)
    const burns = b => { const s = b.inflict && (o === t || every || !b.inflict.primary) && blowStatus(b.inflict, o); return !!s && s.id === 'burn'; };
    const lit = !fxBlocked(o, 'burn') && direct && (blows.some(burns) || me.kind === 'hero' && kin || sis && sis.fx && sis.fx[0] === 'burn'), fx = Object.assign({}, o.fx);
    if (lit && !fx.burn) fx.burn = { n: 1 }; if (M.upSet && id === 'heartfire') delete fx.burn;          // (Set It Off burns it all at once)
    const hp = o.hp - sum; return Object.assign(Object.create(o), { was: o, direct, hp: Math.max(o.minHp || 0, hp), down: hp <= 0 && !(o.minHp > 0), marks: E.marks || 0, gold: E.gold || 0, broken: E.broken, fx });
  };
  const hit = foes.filter(o => (o === t || every || hops.includes(o) || !o.off && share(o)) && dodge(o) < 0.95).map(after), aim = hit.find(o => o.was === t) || t, up = hit.filter(o => !o.down && !o.off);
  if (!hit.length || !foes.some(o => { const q = hit.find(z => z.was === o); return !q || !q.down; })) return [];          // (it wins the fight)
  const partner = m.pair && typeof pairPartner === 'function' ? pairPartner(F, me, m) : null, broke = hit.filter(o => o.broken && !o.was.broken).map(o => ({ u: o, by: me }));
  const go = upGoesOn(F, me, m);
  const act = o => Object.assign({ actor: me, target: aim, move: m, id, partner, blows: [{ input: 'press', grade: 'clean' }], upHit: new Set(hit), upCrit: new Set(), upFree: go, asking: true }, o);
  const who = a => {
    const cut = broke.some(q => !q.u.down) && F.living('hero').find(h => h.mods && h.mods.upCut), L = cut && cut !== me && fuAble(cut) ? [cut] : [], J = fuJobs(F, a, broke).filter(j => !L.includes(j.u));
    return L.concat(fuQueue(F, a, broke, J).slice(0, Math.min(9, fuRoom(F, a, broke))).map(j => j.u));
  };
  const no = who(act()), w = fuTess(F), land = hit.length === 1 ? 1 - dodge(hit[0].was) : 1, done = L => L.map(([u, p]) => ({ u, p: p * land > 0.955 ? 1 : p * land })).filter(q => q.p > 0.1);
  // Tess: a critical hit calls her, and without one her own CRIT may (fuEyes)
  if (!w || !fuAble(w) || w === me || w === partner || !w.mods.fuOpen || !up.length) return done(no.map(u => [u, 1]));
  const real = sis ? cuts.length * (sis.all ? hit.length : 1) : blows.length, n = real + (typeof HERO_FIN !== 'undefined' && HERO_FIN[id] && me.kind === (HERO_FIN[id].who || 'hero') ? 1 : 0), one = F.albC >= 1 ? 0 : critChance(me, true), force = b => (b.str || 0) > (b.mag || 0);
  // what makes it a critical hit whatever the luck, asked of the enemies its blows are aimed at (fightResolve; the Ace, His Spare Whetstone, Iron Thread and Third Eye in their own files)
  const main = m.all && !sis ? [foes.reduce((b, q) => (Math.abs(q.x - me.x) < Math.abs(b.x - me.x) ? q : b))] : [t, ...hops], eyed = o => Object.keys(o.rwBy || {}).filter(k => +k !== me.id && o.rwBy[k] > (me.rwLast || 0)).length > 1;
  const sure = blows.some(b => b.sureCrit) || upSteadyFull(me) || M.steadyDraw && !me.acted || M.aceFirst && (me.aceN || 0) < M.aceFirst || M.upLoreCrit && upIsLore(me, m)
    || !sis && (me.kind === 'hero' && (me.whetN || 0) < (M.whetFirst || 0) || M.agThread && F.agClean && F.agClean.ok && F.agClean.u !== me)
    || up.some(({ was: o }) => main.includes(o) && (M.critBroken && o.broken || M.openCrit && !(o.opened && o.opened[me.kind]) || o.upOpen && o.upOpen !== me || o.softBack && blows.some(force) || blows.some(b => b.sureAt && o.marks >= b.sureAt) || M.rwThird && eyed(o) || owl(o) && hoWatch(F, o) !== me));
  let miss = sure ? 0 : 1; for (let i = 0; i < n; i++) miss *= 1 - clamp(LUCK_K * one * (1 + (me.luck || 0) + i * one), 0, 1);          // (fightCrit: each blow without one makes the next likelier)
  const crit = 1 - miss, eye = w.mods.fuEye ? clamp(LUCK_K * critChance(w, false) * w.mods.fuEye * (1 + (w.eyeLuck == null ? LUCK_START : w.eyeLuck)), 0, 1) : 0;
  const p = crit + (1 - crit) * eye, yes = who(act({ upCrit: new Set(up) })), P = new Map();
  for (const u of yes) P.set(u, p); for (const u of no) P.set(u, (P.get(u) || 0) + 1 - p);
  return done([...P]);
}

// ---- the small faces, left of the NOW card
const FuNext = {
  key: '', at: -9, L: [],
  // asked again when the aim changes, and now and then besides
  ask(F, me, t, m) {
    const now = UIA.now(), key = [F.seed, F.stats.turns, me.id, t.id, m.name, F.units.length].join(':');
    if (key !== this.key || now - this.at > 0.5 || now < this.at) { let L = []; try { L = fuNext(F, me, t, m); } catch (e) { if (!this.told) { this.told = true; console.error(e); } } this.key = key; this.at = now; this.L = L; }
    return this.L;
  },
  // x: the card's left edge, y: where the faces stand
  draw(x, y) {
    const F = App.F, me = F.turn, m = Menu.mode === 'target' && Menu.previewMove(), t = m && F.units[Menu.targetId()]; if (!m || !t || !me || me.side !== 'hero') { this.key = ''; return; }
    const L = this.ask(F, me, t, m), g = UI.g, S = 13, k = uiEase(UIA.since('strip.follow', me.id + ':' + F.stats.turns + ':' + L.map(q => q.u.id).join()), 0.18);          // (they fade in as they change)
    let r = x - 4;
    for (const { u, p } of L.slice().reverse()) {
      const pct = p < 1 ? Math.max(5, Math.round(p * 20) * 5) + '%' : '', w = pct ? uiTextW(pct) + 2 : 0, fx = r - w - S;
      g.save(); g.globalAlpha *= 0.85 * k * (p < 0.5 ? 0.7 : 1);
      if (pct) uiText(pct, r, y + 10, { color: HY.dim, edge: 'line', align: 'right' });
      uiBox(fx - 1, y - 1, S + 2, S + 2, '#0a0607');
      g.save(); g.beginPath(); g.rect(fx, y, S, S); g.clip(); uiBox(fx, y, S, S, '#1a1214'); Portraits.draw(u, fx - 4, y - 3, 20); g.restore();
      uiBox(fx, y + S, S, 1, FU_COL); g.restore();
      Tips.add(fx - 1, y - 1, S + 2 + w, S + 3, u.name, pct ? `Follow-up chance: about ${pct}` : 'Follows up if the presses are clean'); r = fx - 4;
    }
  },
};

// ---- on their page of the party menu: when they follow up. Theirs only; what calls anyone (Signal Lamp, Stopwatch) is on the piece itself
function fuWhen(kind) {
  if (!Run.s) return []; const M = Run.modsFor(kind), P = Run.mods(), st = kind === 'hero' ? Run.stats() : Run.statsOf(kind), out = [], add = s => { if (!out.includes(s)) out.push(s); };
  if (M.fuFan) add('an ally attacks an enemy that has Burn');
  if (M.fuBlade) add('an ally attacks an enemy with 3 or more Marks');
  if (M.fuRow) add("an ally's skill hits a marked enemy");
  if (M.fuOpen) add("an ally lands a critical hit" + (M.fuEye ? `, or ${Math.min(CRIT_CAP, Math.round(st.crit * M.fuEye))}% of the time without one` : ''));
  if (M.upVolley) add('an ally attacks a Studied enemy');
  if (M.fuEcho) add(`an ally hits with a skill, if ${KITS[kind].name} has an Echo`);
  if (M.fuCopy) add(`an ally attacks, if ${KITS[kind].name} has a copy`);
  if (M.fuLight) add(`${KITS[kind].name} sings to an ally and that ally attacks`);
  if (M.upCut || P.fuAll) add('an ally breaks an enemy');
  if (M.fuTopple) add(`an ally's attack leaves an enemy below ${Math.round(100 * M.fuTopple)}% HP`);
  if (M.fuNth) add(`allies have attacked ${M.fuNth} times`);
  if (M.fuGuard) add(`${KITS[kind].name} uses Brace and an ally attacks`);
  return out;
}
