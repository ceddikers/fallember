// Browser job assembled by run.js, incorporating tools/audit/progression.js.
async (S,N,A) => {
  if (S) return [];
  if (!window.__errs) throw Error('Use the disposable profile from tools/audit.js');
  const n = A.n, paths = [], results = [];
  Bank.save = Sfx.play = Sfx.wind = () => {};
  Math.random = makeRng(83761);
  // MAP_AND_XP
  for (let a = 1; a <= 6; a++) Bank.story['cleared' + a] = true;
  for (let act = 1; act <= 18; act++) {
    const s = AU.run({ act: (act-1)%3 + 1, area: Math.ceil(act/3), party: ['mage','duelist','archer','healer'] });
    paths[act] = Array.from({length:n}, (_,i) => route(s, 93563*i + act*71 + 5));
  }
  const all = paths.map(() => []);
  for (let i=0; i<n; i++) for (const swaps of [false,true]) {
    Bank.story.cleared6 = false;
    Bank.lv = {}; Levels.own('hero');
    for (let a=1; a<=18; a++) {
      if (a === 3) Levels.own('healer');
      const start = Levels.level('hero');
      let xp = 0, lv, boons = 0;
      for (const F of paths[a][i]) {
        if (F.type === 'boss') lv = Levels.level('hero');
        else boons++;
        xp += credit(F, swaps);
      }
      if (lv == null) throw Error('Missing boss ' + a);
      const exit = Levels.level('hero'), ally = a >= 3 ? Levels.level('healer') : null;
      if (!swaps) all[a].push({ start, lv, exit, idle: ally, xp, boons });
      else {
        const r = all[a][i];
        if (r.exit !== exit || r.xp !== xp) throw Error('Route changed');
        r.rotated = ally;
      }
    }
  }
  for (let a=1; a<=18; a++) {
    const rows = all[a], area = Math.ceil(a/3), act = (a-1)%3 + 1;
    const avg = k => rows[0][k] == null ? null : +(rows.reduce((v,r)=>v+r[k],0)/n).toFixed(2);
    const levels = rows.map(r=>r.lv).sort((x,y)=>x-y);
    const q = p => levels[Math.ceil(n*p)-1];
    results.push({area,act,n,par:lvPar(act,area),start:avg('start'),mean:avg('lv'),p10:q(.1),level:q(.5),p90:q(.9),
      exit:avg('exit'), idle:avg('idle'), rotated:avg('rotated'), xp:avg('xp'), nonBossFights:avg('boons')});
  }
  return results;
}
