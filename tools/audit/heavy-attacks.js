// node tools/audit.js tools/audit/heavy-attacks.js "" 1
// Uses real animation callbacks for the clock. Count only frames the game drew.
// Repeat the first move to expose first-use stalls. Optional JSON parameters
// include ids (the three tested moves) and enemies (e.g. ["tusker"]).
// For campaign fights use {"cases":[{"act":17,"id":"cinderWheel"},
// {"act":17,"actor":"gatethorn","id":"ygtThree"}]}. Each starts a fresh fight.
// {"bosses":true} brackets a boss pass with cold and repeat three-Tusker hits.
// firstHitMs measures frame work. afterHitGapMs is the time from the impact
// callback to the next drawn frame, including browser scheduling.
async (S, N, A) => {
  if (N !== 1 || Store.canWrite) throw Error('Use tools/audit.js with one fresh tab');
  const next = () => new Promise(window.__auditRAF);
  // boot() assigns the canvas on load. Keep startup outside the timed attacks.
  for (let i = 0; !App.ctx && i < 180; i++) await next();
  if (!App.ctx) throw Error('Game canvas unavailable after load. ' + __errs.join(' | '));
  Math.random = makeRng(9932);
  Coach.start = Coach.holds = () => false;
  App.wall = App.uiT = 0; App.live = true; App.blurred = false;
  Settings.motion = 'full';
  const stats = samples => {
    samples.sort((a, b) => a - b);
    const pct = p => +samples[Math.ceil(p * samples.length) - 1].toFixed(1);
    return { median: pct(0.5), p95: pct(0.95), max: pct(1) };
  };
  const rows = [];
  const cases = A.cases || (A.bosses ? [
    { id: 'cinderWheel' }, { act: 17, id: 'cinderWheel' },
    { act: 17, actor: 'gatethorn', id: 'ygtThree' },
    { act: 8, actor: 'handR', id: 'hndDrum' },
    { act: 8, actor: 'handR', id: 'hndHammer' },
    { act: 13, actor: 'whaler', id: 'whlBlow' },
    { act: 18, id: 'cinderWheel' }, { id: 'cinderWheel' },
  ] : (A.ids || ['cinderWheel', 'stormLattice', 'arrowRain', 'cinderWheel']).map(id => ({ id })));
  if (cases.some(c => c.act)) {
    Cutscene.play = (id, then) => then?.();
    if (Cutscene.playAnim) Cutscene.playAnim = (id, events, then) => then?.(0);
    Ember.start = then => then?.();
  }
  for (const { id, act: road, actor } of cases) {
    if (!MOVES[id]) throw Error('Unknown attack ' + id);
    const kind = MOVES[id].who || 'hero', party = kind === 'archer' ? ['mage', 'archer'] : ['mage', 'healer'];
    AU.run({ act: road || 1, lv: 40, party });
    const enc = road ? ACTS[road].enc.boss[0] : { name: 'Heavy', kinds: A.enemies || ['tusker', 'tusker', 'tusker'] };
    const F = AU.start(enc, road ? 'boss' : 'fight');
    F.intro = F.firstTry = null; F.phase = 'menu';
    const u = F.turn = F.living('hero').find(u => u.kind === (actor ? 'hero' : kind));
    if (!u || App.screen !== 'fight') throw Error('Fight unavailable for ' + id);
    u.focus = FOCUS_MAX; u.od = OD_MAX;
    if (!road) for (const e of F.living('enemy')) e.hp = e.hpMax = 1e6;
    App.live = true; Menu.reset(); Menu.update(); Menu.setRow(0); App.last = AU.now;
    // Let the previous screen clear the GPU queue and the fight settle before timing.
    // Feed Pace the actual refresh interval during the lead-in too. A synthetic
    // 60 Hz here makes it misidentify a 120 Hz screen for the first attack.
    let prev = await next();
    for (let i = 0; i < 45; i++) {
      const now = await next();
      frame(AU.now += now - prev); prev = now;
    }
    const began = await next();
    const attacker = actor ? F.living('enemy').find(e => e.kind === actor) : u;
    if (!attacker) throw Error('Missing attacker ' + actor);
    F.turn = attacker;
    fightStart(F, attacker, id, actor ? u : F.living('enemy')[0]);
    const B = botMake(F, { seed: 7, skill: 1, auto: true });
    const act = F.act, work = [], gaps = [];
    if (!act) throw new Error('Could not start ' + id);
    let stamp = began, picture = began, firstHitMs = null, hitFrame = -1;
    for (let i = 0; F.act === act && i < 1800; i++) {
      const now = await next(), before = Pace.drew;
      AU.now += now - stamp; stamp = now;
      botStep(B);
      const first = act.bi === 0, start = performance.now();
      frame(AU.now);
      if (Pace.drew === before) continue;
      work.push(performance.now() - start);
      if (first && act.bi > 0) {
        hitFrame = work.length - 1;
        firstHitMs = +work[hitFrame].toFixed(1);
      }
      gaps.push(now - picture);
      picture = now;
    }
    if (!gaps.length || F.act === act) throw new Error('Incomplete attack ' + id);
    const afterHitGapMs = hitFrame >= 0 && hitFrame + 1 < gaps.length ? +gaps[hitFrame + 1].toFixed(1) : null;
    rows.push({ id, boss: road && enc.name, actor: attacker.kind, frames: gaps.length, fps: +(1000 * gaps.length / (picture - began)).toFixed(1),
      firstHitMs, afterHitGapMs, workMs: stats(work), gapMs: stats(gaps), overBudget: work.filter(t => t > 1000 / 60).length,
      gapsOver18: gaps.filter(t => t > 18).length,
      longGaps: gaps.filter(t => t > 33.5).length, webgl: !!Lens.gl });
  }
  return rows;
}
