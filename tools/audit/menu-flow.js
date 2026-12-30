// node tools/audit.js tools/audit/menu-flow.js "" 1
// Dispatch real canvas and pad events. No save, no animation loop, one disposable tab.
async (S, N, A) => {
  if (Store.canWrite || N !== 1) throw Error('Use tools/audit.js with one fresh tab');
  const report = {}, shots = [];
  const check = (ok, why) => { if (!ok) throw Error(why); };
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  const pointer = (type, x, y, button = 0) => {
    const r = App.canvas.getBoundingClientRect(), scale = window.devicePixelRatio || 1;
    App.canvas.dispatchEvent(new MouseEvent(type, { bubbles: true, button, movementX: 1,
      clientX: r.left + (x * view.s * APX + view.ox) / scale,
      clientY: r.top + (y * view.s * APX + view.oy) / scale }));
  };
  const click = (x, y) => { pointer('mousedown', x, y); pointer('mouseup', x, y); };
  const wheel = (deltaX, deltaY) => App.canvas.dispatchEvent(new WheelEvent('wheel', { deltaX, deltaY }));
  const tick = dt => { App.wall += dt; App.uiT += dt; };
  const draw = (dt = 0.02, shot) => {
    tick(dt); uiClearTargets(); uikitFrameStart();
    renderRun(); uikitFrameEnd();
    if (A.shots && shot) shots.push(AU.shot(shot, 0, 0.75));
  };
  const s = AU.run({ act: 3, lv: 35, party: ['mage', 'healer'] });
  s.map = actMap(s);
  App.live = true; Settings.motion = 'full'; tick(10);
  Coach.start = Coach.file = () => false;
  Coach.runUpdate = () => {};
  Town.open('street'); key('Tab'); tick(1);
  const forge = Town.rows().findIndex(r => r.place?.id === 'forge');
  check(forge >= 0, 'Forge missing on Tab list ' + Town.mode);
  Town.sel = forge; key('Space'); tick(1);
  check(Town.mode === 'forge', 'Forge did not open');
  Town.sel = 2; key('Space'); tick(1);
  check(Town.mode === 'break', 'Nested town page did not open');
  key('Backspace'); tick(1); key('Backspace');
  check(Town.mode === 'town' && Town.sel === forge, 'Lost position on return to town list ' + Town.mode + '/' + Town.sel);
  key('Tab'); check(Town.mode === 'street', 'Town Tab did not return to street');
  report.town = true;

  key('Escape'); Options.pick('battle');
  const off = Options.list().findIndex(r => r.label === 'Timing offset');
  Settings.offset = 0;
  const ox = Options.X + Options.W - 20, oy = Options.Y + Options.LY + off * Options.RH + 6;
  click(ox - uiTextW('< 0 ms >') + 2, oy);
  check(Settings.offset === -5, 'Left arrow increased offset');
  click(ox - 1, oy); check(Settings.offset === 0, 'Right arrow decreased offset');
  key('KeyJ'); check(Settings.offset === 5, 'Confirm key in Options');
  key('ArrowLeft');
  Controls.open = true; Controls.row = 0; const bindings = JSON.stringify(Settings.keys);
  key('Enter'); check(Controls.wait, 'Binding not armed');
  click(Controls.X + 40, Controls.Y + 40 + Controls.RH);
  check(!Controls.wait && Controls.row === 0 && bindings === JSON.stringify(Settings.keys), 'Redirected key capture');
  click(2, 2); check(!Controls.open && Options.open, 'Exit key bindings');
  key('Escape'); report.options = true;

  RunUI.open('map'); tick(1);
  check(ActArrive.on, 'Act introduction missing');
  key('KeyJ'); draw(); draw(2);
  check(RunUI.canLook(), 'Need a scrollable road');
  const nx = Run.next(), route = nx[RunUI.sel];
  check(route, 'Empty map');
  const resetCam = () => { RunUI.camY = RunUI.lookY = 0; };
  const cursor = App.canvas.style.cursor;
  for (const [dx, dy] of [[40, 0], [0, 40]]) {
    resetCam(); pointer('mousedown', 200, 180); pointer('mouseup', 200 - dx, 180 - dy);
    check(Math.abs(RunUI.camY - Math.min(mapScroll(s.map), 40)) <= 1 && !RunUI.travel &&
      !App.mapDrag && App.canvas.style.cursor === cursor, 'Quick map flick ' + [dx, dy, RunUI.camY]);
  }
  resetCam(); wheel(50, 2); check(RunUI.lookY === 30, 'Trackpad pan');
  pointer('mousedown', 200, 180); pointer('mousemove', 170, 180);
  key('Escape'); pointer('mouseup', 170, 180);
  check(!App.mapDrag && !RunUI.travel && App.canvas.style.cursor === cursor, 'Options interrupted drag');
  key('Escape'); check(!Options.open, 'Close Options');
  resetCam(); draw(1);
  Coach.play('menu'); draw();
  click(29, 63); wheel(50, 0);
  check(Coach.on && RunUI.mode === 'map' && !RunUI.travel && !RunUI.lookY, 'Input leaked through the lesson');
  draw(0.3);
  const skip = UI.keyHits.find(h => DODGE_KEYS.has(h.code));
  check(skip && HoldSkip.shown(), 'Lesson skip missing'); click(skip.x + 4, skip.y + 4);
  check(!Coach.on && !App.mapDrag && !HoldSkip.shown(), 'Lesson skip stole next input');
  draw(1, 'road');
  const card = Mouse.last.find(h => h.id === 'mapcard');
  check(card, 'Missing route card');
  const enter = Run.enter; let entered = [];
  Run.enter = n => entered.push(n);
  const cardPress = () => click(card.x + 30, card.y + 50);
  RunUI.lookY = 65; cardPress();
  check(RunUI.travel?.n === route && RunUI.lookY == null, 'Card left the camera behind');
  cardPress();
  check(!RunUI.travel && entered.length === 1 && entered[0] === route, 'Card did not hurry exactly one walk');
  Settings.motion = 'reduced'; RunUI.camKey = null; draw(1);
  const p = RunUI.stopScreen(route); click(p.x, p.y);
  check(RunUI.travel?.n === route && !RunUI.travel.walk && RunUI.walkK() === 1, 'Reduced motion walk');
  key('Space'); check(entered.length === 2, 'Stop click and key did not agree');
  Run.enter = enter; Settings.motion = 'full';
  report.road = true;

  s.boons = Object.keys(BOONS).filter(k => !BOONS[k].follow).slice(0, 12);
  key('Tab'); RunUI.openPage('boons'); draw(1); draw(1, 'boons');
  const b = RunUI.boonRows, x = b.X + 80, y = b.ys.at(-1) + 14 + Math.round(80 * b.slope);
  for (let i = 0; i < 10; i++) {
    pointer('mousemove', x + i, y); draw();
    check(RunUI.bSel === b.ys.length - 1 && RunUI.bTop === 0, 'Hover moved boon list ' + [RunUI.bSel, RunUI.bTop]);
  }
  wheel(0, 100); draw();
  check(RunUI.bTop === 1 && RunUI.bSel === b.ys.length, 'Boon wheel');
  click(x, y); check(RunUI.bSel === b.ys.length, 'Boon click');
  key('Backspace'); key('Tab');
  check(RunUI.mode === 'map' && Run.next()[RunUI.sel] === route, 'Pack changed the route');
  s.boons = []; report.boons = true;

  RunUI.open('rest'); CampSkills.open(); draw(1); draw(1, 'skills');
  const row = G2.R.find(q => q.k === 'row' && q.id && !q.col);
  check(row, 'Missing skill to drag');
  const before = JSON.stringify(Bank.arts);
  const down = () => pointer('mousedown', row.x + 8, row.y + 5);
  click(row.x + 8, row.y + 5);
  check(CampSkills.hold === row.id, 'Full skill list did not ask for a slot');
  key('Backspace');
  check(CampSkills.on && !CampSkills.hold && CampSkills.col === 0 &&
    CampSkills.sel === row.i && before === JSON.stringify(Bank.arts), 'Back left skills or changed a loadout');
  down(); check(G2.drag, 'Could not pick up skill');
  pointer('mouseup', -40, -40);
  check(!G2.drag && !CampSkills.hold && before === JSON.stringify(Bank.arts), 'Off-canvas drop');
  down(); key('KeyE'); pointer('mouseup', row.x + 8, row.y + 5);
  check(!G2.drag && !CampSkills.hold && before === JSON.stringify(Bank.arts), 'Drag crossed fighters');
  CampSkills.shut(); report.skills = true;

  let leaked = 0;
  const trap = () => { Mouse.last = [{ x: 10, y: 10, w: 40, h: 40, id: 'covered', to: () => leaked++, click: () => leaked++ }]; };
  uiStopCard('Treasure', ''); Chest.start({ gold: 5, drops: [] }); trap();
  const opens = uiWipeOpensAt();
  click(20, 20); key('Space'); wheel(0, 100); pointer('mousemove', 20, 20);
  check(!leaked && uiWipeOpensAt() < opens && Math.abs(Chest.t0 - uiWipeOpensAt() - 0.1) < 0.001,
    'Hidden actions or delayed chest');
  Chest.on = false; tick(2);
  const reps = A.reps || 100;
  for (let i = 0; i < reps; i++) {
    App.screen = 'fight';
    RunUI.reward = { title: 'Victory', gold: 3, boons: ['steady', 'changingTides', 'improvisation'], drops: [] };
    RunUI.open('reward');
    check(!Mouse.last.length && !UI.keyHits.length, 'Stale battle controls');
    trap(); tick((i % 18) / 50);
    if (i % 2) click(20, 20); else key('Space');
    key('Space'); key('ArrowDown');
    check(!leaked && !s.boons.length && RunUI.mode === 'reward' && !RunUI.sel, 'Covered reward ' + i);
    if (!i) {
      draw(0.04);
      const L = RunUI.layout(), right = L.X + L.W - 6, y = L.ys[2] + 8;
      check(L.rowAt(right, y) < 0, 'Reward clickable before sliding into place');
      click(right, y); check(!s.boons.length, 'Invisible portion selected a boon');
      draw(0.4, 'rewards');
      check(L.rowAt(right, y) === 2, 'Reward row did not arrive');
      click(right, y);
    } else { tick(0.12); key('Space'); }
    check(RunUI.mode === 'map' && s.boons.length === 1 &&
      s.boons[0] === (i ? 'steady' : 'improvisation'), 'Visible reward not accepted ' + i);
    key('Space');
    check(!RunUI.travel, 'Double confirm started another fight');
    s.boons = []; tick(1);
  }
  report.rewards = reps;

  // Pause before the first frame burns away, then resume and finish each entrance.
  App.backTo = 'town';
  for (const id of ['tuskers', 'shell']) {
    UIA.setSnap = null; App.popWas = false;
    App.fight = id; newFight(); App.last = AU.now;
    const snap = App.F.intro.snap, cues = App.F.intro.cues.length;
    const pixels = c => c.getContext('2d').getImageData(c.width / 2 - 70, c.height / 2 - 40, 140, 80).data;
    const old = pixels(snap);
    key('Escape'); AU.frames(0.2);
    check(Options.open && !App.F.t && App.F.intro.cues.length === cues, 'Paused entrance still advancing');
    check(pixels(App.canvas).some((v, i) => Math.abs(old[i] - v) > 60), 'Pause rendered under ' + id);
    if (A.shots) shots.push(AU.shot('pause-' + id, 0, 0.75));
    key('Escape'); pointer('mousedown', 320, 155);
    for (let i = 0; i < 25 && App.F.t < App.F.intro.end; i++) frame(AU.now += 120);
    pointer('mouseup', 320, 155);
    check(!App.F.intro.snap && !App.F.intro.cues.length && !App.fieldHeld, 'Stale entrance ' + id);
    if (A.shots) shots.push(AU.shot('entry-' + id, 0, 0.75));
    leavePractice();
    key('Space');
    check(Town.mode === 'yard' && App.screen === 'town', 'Practice exit ' + id);
    tick(1);
  }
  report.practice = true;

  const F = AU.start({ name: 'Flow', kinds: ['tusker'] }, 'fight');
  App.live = true; App.actHeld = false;
  introStart(F, introSnap()); pointer('mousedown', 320, 155);
  check(fastForward(F), 'Mouse hold during entrance');
  pointer('mouseup', 320, 155); check(!fastForward(F), 'Mouse speed stuck');
  const sound = Sfx.play, cues = [];
  Sfx.play = k => cues.push(k);
  const B = { units: [{ side: 'enemy', kind: 'shellbeast', id: 'boss' }] };
  introStart(B, introSnap());
  const wanted = B.intro.cues.map(c => c[1]);
  for (const t of [0, 0.08, 0.08, 0.08, 0.7, 1.8, 3, 6]) introTick(B.intro, t);
  Sfx.play = sound;
  check(String(cues) === String(wanted) && !B.intro.snap, 'Late, duplicate or missing boss cues');
  App.actHeld = true;
  let frames = 0;
  for (const dt of [0.08, 0.15, 0.2, 0.24]) for (let i = 1; i <= 12; i++) {
    let count = 0;
    const fake = { t: 0, phase: 'gap', step() {
      this.t += STEP;
      if (++count === i) { this.phase = 'act'; this.act = { blows: [{}] }; }
    } };
    App.acc = 0;
    const expected = dt * View.rate(0) + i * STEP * (1 - 1 / FF_RATE);
    advanceFightClock(fake, dt);
    check(Math.abs(fake.t + App.acc - expected) < 1e-6, 'Fast-forward ate a timing prompt ' + [dt, i, fake.t]);
    frames++;
  }
  App.actHeld = false; report.slowFrames = frames; report.cues = cues.length;
  for (const motion of ['full', 'reduced']) {
    Settings.motion = motion;
    LevelShow.start([{ kind: 'hero', to: 3, ups: { hp: 1 }, tier: 1, learned: [] }], () => {});
    if (motion === 'full') key('Space'); else LevelShow.update();
    key('Space'); check(LevelShow.phase === 'pick', 'Skipped a stat choice');
    key('Escape'); check(Options.open, 'Options unavailable at level-up');
    key('Escape'); tick(0.3); key('Space');
    check(LevelShow.phase === 'wheel', 'Stat choice did not start wheel');
    LevelShow.on = false;
  }
  report.levels = true;
  return [report, ...shots];
}
