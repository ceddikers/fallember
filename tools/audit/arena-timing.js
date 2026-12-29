// node tools/audit.js tools/audit/arena-timing.js timing.json 3
// Use the loaded game and the Arena's own ready-made parties. The bot knows the
// scheduled hits, so this checks input and targeting, not human reaction time.
// Use '{"windows":"strict"}' or '{"windows":"generous"}' for the other presets.
async (S, N, A) => {
  if (!window.__errs) throw Error('Use disposable audit tabs');
  Store.canWrite = true;
  Bank.save = () => {};
  App.auto = false;
  const rows = [], waves = ['nobBack', 'nobWhich', 'nobKeep'];
  let job = 0;
  for (const T of ARENA) for (const [i, R] of arRounds(T).entries()) {
    if (job++ % N !== S) continue;
    AU.run({ area: T.area, act: 3, lv: T.lv, party: ['mage', 'duelist'], bench: ['archer', 'healer'] });
    const run = ArenaReady[T.id].make();
    const G = { T: T.id, round: i, seed: 5, run: run.id, s: Arena.seat(run, T, 5), arts: arCopy(run.arts) || {}, lore: [], pouch: {} };
    Arena.wear(G);
    try {
      Arena.on = { kind: 'row', T, G, i, R };
      const D = Run.dress(Arena.def(Arena.on));
      // Practice omits some variants and phase changes. Include those attacks too.
      const moves = new Map(Arena.moves(R).map(m => [m.id, m.kind]));
      for (const kind of Arena.enc(R).kinds) {
        for (const [id, m] of Object.entries(MOVES)) {
          if (m.who === kind && m.blows?.some(b => b.input === 'guard')) moves.set(id, kind);
        }
        if (kind === 'arHaru') moves.set('chyHalf', kind);
      }
      const row = { tour: T.id, round: R.id, attacks: moves.size, patterns: 0, presses: 0, first: null, gap: null, misses: 0, knockouts: 0, recoveries: 0 };
      rows.push(row);
      for (const [id, kind] of moves) {
        // Replaying a fight seed should reproduce the Hare's kick count, target
        // choice and sequence after waking, regardless of visual randomness.
        let harePlan;
        function play(count, rhythm, test) {
          const check = (ok, why) => {
            if (!ok) throw Error([T.id, R.id, id, count, rhythm, test, why].join(' '));
          };
          const def = { ...D, heroes: D.heroes.slice(0, count).map(h => ({ ...h })), bench: [] };
          if (def.arRow) arRow(def);
          const F = App.F = Arena.tough(makeFight(def, { seed: 11 + rhythm * 31, windows: A.windows || 'normal' }));
          F.intro = null;
          F.t = 2;
          F.n = Math.round(F.t / STEP);
          F.jgBeat = rhythm;
          const u = F.turn = F.units.find(q => q.kind === kind), H = F.living('hero');
          // Survive unblocked hits so every planned target stays available.
          for (const h of H) h.hp = h.hpMax = 500000;
          KITS[kind].arSet?.(F, u, id);
          fightStart(F, u, id, H[Math.floor(F.aimRng() * H.length)]);
          const a = F.act, hits = a.blows.filter(b => b.input === 'guard');
          const targets = hits.map(b => b.tgt);
          if (kind === 'arHare' && count === 3 && !rhythm) {
            const turns = id === 'harBox' ? Array.from({ length: 3 }, () => KITS[kind].ai(F, u)) : [];
            const plan = JSON.stringify([turns, hits.map(b => [b.L, b.tgt?.kind])]);
            if (harePlan) check(harePlan === plan, 'same seed changed the attack');
            harePlan = plan;
          }
          // One defense covers a whole wave. Nobody offsets its recipients by 1 ms.
          const beats = hits.filter((b, j) => !j || !b.def.crash || !hits[j - 1].def.crash || b.L - hits[j - 1].L > 0.003);
          check(beats.length && foeTell(a), 'missing attack or tell');
          const ms = t => Math.round(t * 1000);
          const first = ms(beats[0].L - a.t0);
          row.first = Math.min(row.first ?? Infinity, first);
          check(first >= 850, 'shorter opener ' + first);
          for (let j = 1; j < beats.length; j++) {
            const gap = ms(beats[j].L - beats[j - 1].L);
            row.gap = Math.min(row.gap ?? Infinity, gap);
            check(gap >= 420, 'shorter gap ' + gap);
          }
          if (test === 'ko') {
            // Spend the Fire team's Phoenix Feather so the first knockout sticks.
            for (const h of H) h.phoenixUsed = true;
            hits[0].tgt.hp = 2;
          }
          const last = beats[beats.length - 1], exact = test === 'block' || test === 'dodge';
          if (kind === 'arHaru' && (id === 'hrTaps' || id === 'hrBeats')) {
            for (const b of beats.filter(b => !b.def.hrD)) {
              check(b.def.sfx && b.def.wind === -0.3, 'missing early sound');
              check(a.move.lead.some(k => Math.abs(k[0] - k[2] + 0.3 - (b.L - a.t0)) < 1e-6 && k[2] >= 0.2), 'missing windup');
            }
          }
          let next = 0;
          for (let steps = Math.ceil((last.L - F.t + 0.4) / STEP); steps > 0 && F.act === a && !a.done; steps--) {
            const b = beats[next];
            if (b && F.t + STEP >= b.L - 1e-7) {
              if (exact || (test === 'recover' && b === last)) F.press(test === 'dodge' && !b.def.anbTap ? 'dodge' : 'act', b.L);
              next++;
            }
            F.step();
            F.events.length = 0;
          }
          check(F.act !== a || a.done, 'stalled');
          if (exact) {
            row.patterns++;
            for (const b of beats) {
              if (a.nobBrk && b.L > a.nobBrk.L) break;
              check(b.grade === 'clean', 'failed defense at ' + ms(b.L - a.t0));
              row.presses++;
            }
          } else if (test === 'recover') {
            check(beats[beats.length - 2].grade === 'miss' && last.grade === 'clean' && last.pressT === last.L, 'previous wave consumed the last block');
            row.recoveries++;
          } else if (test === 'ko') {
            check(targets[0].down && hits.slice(0, count).every((b, j) => b.struckU === targets[j]), 'first knockout stopped the wave');
            row.knockouts++;
          } else {
            // Back and Forth ends as soon as the player drops the rally.
            for (const [j, b] of hits.entries()) if (targets[j] && !b.def.anbTap && (id !== 'nigRally' || !j)) {
              check(b.struckU === targets[j], 'wrong target at hit ' + (j + 1));
            }
            row.misses++;
          }
          return hits[0].def.crash && hits.slice(0, count).every(b => b.def.crash && Math.abs(b.L - hits[0].L) < 0.003);
        }
        for (let r = 0; r < 3; r++) {
          for (const n of [1, 2, 3]) play(n, r, A.dodge ? 'dodge' : 'block');
          if (play(3, r, 'miss') && !r) play(3, r, 'ko');
        }
        if (waves.includes(id)) for (const n of [1, 2, 3]) play(n, 0, 'recover');
      }
    } finally { Arena.off(); }
  }
  return rows;
}
