// node tools/audit.js tools/audit/pair-performance.js "" 1
// Exercise the real renderer, including charge, early exits and restoration.
async (shard, total) => {
  const rows = [];
  Bank.story.bonds = { ...Bank.story.bonds, moves: Object.keys(PAIR_MOVES) };
  Bank.story.beatShell = true;
  for (const [i, [key, id]] of Object.entries(PAIR_MOVES).entries()) {
    if (i % total !== shard) continue;
    const [who, partner] = key.split('+');
    const party = [who, partner].filter(k => k !== 'hero');
    if (party.length === 1) party.push(ROSTER.find(k => !party.includes(k)));
    for (const short of [false, true]) {
      Settings.motion = short ? 'reduced' : 'full';
      AU.run({ area: 2, act: 1, party, lv: 9 });
      const F = AU.start({ name:'Training', kinds:Array(short ? 1 : 3).fill('tusker'), calm:true }, 'fight');
      F.firstTry = null;
      const check = (ok, why) => { if (!ok) throw Error(id + ' @ ' + F.t.toFixed(2) + ' ' + why); };
      for (const u of F.units) {
        if (u.side === 'enemy') { u.hp = u.hpMax = short ? 1 : 100000; u.st = {...u.st, eva:0}; }
        u.next = u.kind === who ? .01 : 100;
        u.od = OD_MAX; u.focus = 10;
      }
      View.reset(F); Fx.clear();
      let a, field, entered, returned, charged = 0, shown = 0, next = 0, poses;
      const foe = F.units.find(u => u.side === 'enemy'), travel = [0,0];
      for (let j=0; j<7000; j++) {
        if (!a && F.phase === 'menu') {
          check(F.choose({cmd:'skill', move:id, target:foe.id}), 'choose');
          a = F.act;
          check(a && a.pc && a.partner.kind === partner, 'charge');
          check(a.actor.od < OD_MAX && a.partner.od < OD_MAX, 'gauge cost');
          field = Stage.field;
          poses = F.units.map(u => [u.x,u.y]);
        }
        if (a && !a.pc.done && F.t >= a.pc.t0 + .14 + charged*.33 && charged < (short ? 2 : a.pc.keys.length)) {
          F.press(a.pc.keys[charged++],F.t);
        }
        F.step(); App.wall = App.uiT = F.t; View.update(F.t);
        if (!a) continue;
        const s = PairScene.S;
        if (s?.ported) {
          entered = true;
          const q = F.t - a.t0;
          if (q > 1.7 && q < 2.65) [a.actor,a.partner].forEach((u,i) => {
            const p = PairScene.posAt(u,F.t);
            const distance = p ? Math.hypot(p.x-u.x, p.y-u.y-p.up) : 0;
            travel[i] = Math.max(travel[i],distance);
            if (q > 2.57 || short) check(distance < 2, 'arrival missed mark');
          });
        }
        if (s?.returned) { returned = true; break; }
        if (F.t >= next) {
          render(F.t);
          for (const v of View.vis) check(Number.isFinite(v.x+v.y+(v.lift || 0)), 'coordinates');
          check(Number.isFinite(Cam.zoom), 'lens');
          shown++;
          next = F.t + (!a.pc.done ? .16 : short ? .56 : F.t-a.t0 < 4.2 ? .08 : .28);
        }
        if (F.act !== a) break;
      }
      check(entered && returned, 'arena did not return');
      if (!short) check(travel.every(d => d>12), 'missing entrance');
      check(!!PairScene.S.heardAt, 'performance never ran');
      check(field === Stage.field, 'stage not restored');
      check(F.units.every((u,k) => u.x === poses[k][0] && u.y === poses[k][1]), 'formation');
      check(a.pc.i === (short ? 2 : a.pc.keys.length), 'key count');
      check(foe.hp < foe.hpMax, 'damage');
      rows.push([id, Settings.motion, a.pc.i, shown, a.bi, a.blows.length]);
    }
  }
  return rows;
}
