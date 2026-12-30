// node tools/audit.js tools/audit/road-options.js "" 1
// Only enable writes inside audit.js's empty, temporary Chrome profile.
async (S, N, A) => {
  if (N !== 1 || Store.canWrite || !window.__auditRAF || Slots.any()) throw Error('Needs one disposable audit tab');
  const report = {}, shots = [], check = (q, s) => { if (!q) throw Error(s); };
  const key = (code, pad = false) => {
    for (const ev of ['keydown', 'keyup']) {
      if (pad) padSend(ev, code);
      else window.dispatchEvent(new KeyboardEvent(ev, { code, bubbles: true }));
    }
  };
  const draw = name => {
    AU.frames(0.15);
    if (A.shots) shots.push(AU.shot('options-' + name, 0, 1));
  };
  const valid = () => {
    for (const [id, , def] of KEY_ACTIONS) {
      if (id === 'fullscreen' && !Settings.keys.fullscreen) continue;
      check(keyFrom(keyOf(id)) === def, 'Unreachable ' + id + ' ' + JSON.stringify(Settings.keys));
    }
  };
  // Try every pair of default bindings and a spare key, including resets.
  let n = 0;
  for (const [id, , def] of KEY_ACTIONS) for (const k of KEY_ACTIONS.map(d => d[2]).filter(k => k !== 'FullscreenKey').concat('KeyP')) {
    Settings.keys = {};
    Controls.set(id, k); valid();
    Controls.set(id, def); valid();
    Settings.keys = { [id]: k }; Controls.repair(); valid(); n++;
  }
  Settings.keys = {};
  Controls.set('act', 'KeyQ');
  check(keyOf('q') === 'Space' && keyFrom('KeyQ') === 'Space' && keyFrom('Space') === 'KeyQ', 'Q swap');
  report.layoutPairs = n;
  Options.open = true;
  Options.pick('battle');
  Options.row = Options.list().findIndex(r => r.label === 'Calibrate timing');
  Settings.offset = -80;
  key('KeyQ');
  check(TimingTest.open, 'Remapped confirm');
  draw('test');
  const tap = (d, pad) => {
    TimingTest.first = performance.now() - d - TimingTest.period * TimingTest.samples.length;
    TimingTest.lastTap = -Infinity;
    key(pad ? 'Space' : 'KeyQ', pad);
  };
  for (const d of [25, 25, 25, 300, 25, 25, -230, 25]) tap(d, false);
  check(TimingTest.result?.offset === 25 && Settings.offset === -80, 'Median or preview');
  draw('apply');
  key('Escape');
  check(!TimingTest.open && Options.open && Settings.offset === -80, 'Cancel changed offset');
  key('Space', true);
  for (let i = 0; i < 8; i++) tap(-35, true);
  TimingTest.lastTap = -Infinity; key('Space', true);
  check(Settings.offset === -35 && App.F.hold === 0, 'Pad apply');
  Options.row = Options.list().findIndex(r => r.label === 'Calibrate timing');
  Options.click(Options.X + 26, Options.Y + Options.LY + Options.RH * Options.row + 3, 0);
  check(TimingTest.open, 'Mouse start');
  for (let i = 0; i < 8; i++) {
    TimingTest.first = performance.now() - 200 - i * 900; TimingTest.lastTap = -Infinity;
    Options.click(320, 184, 0, performance.now()); Options.click(320, 184, 0, performance.now());
    check(TimingTest.samples.length === i + 1, 'Duplicate tap');
  }
  TimingTest.lastTap = -Infinity; Options.click(200, 245, 0);
  check(Settings.offset === 150 && App.F.hold === 0.15, 'Mouse apply or clamp');
  report.calibration = 'keyboard, pad, click, double tap, cancel, outliers, both signs';
  Settings.keys = {}; Settings.offset = 0; Options.open = false;
  const s = AU.run({act: 1, area: 1, lv: 4, party: ['mage']});
  s.map = actMap(s); Bank.story.intro = true;
  let exits = 0;
  RoadPause.leave = () => { exits++; };
  Store.canWrite = true;
  try {
    Bank.save();
    RunUI.open('map'); App.live = true;
    key('Escape'); Options.pick('battle');
    Options.row = Options.list().findIndex(r => r.label === 'Stop for now');
    check(Options.row >= 0, 'Stop missing');
    draw('map');
    Slots.fail(RunSave.key()); // Transient quota error. Retrying the map must clear it.
    key('Enter');
    check(Slots.ready(), 'Map save did not recover');
    check(Confirm.open && Confirm.text.includes('map'), 'Missing map confirmation ' + RoadPause.failed);
    key('Escape'); check(!exits && Options.open, 'Cancel quit');
    key('Enter'); key('ArrowLeft'); key('Enter');
    check(exits === 1 && RunSave.read().s.seed === s.seed, 'Map save');
    Options.open = false;
    const node = Object.values(s.map.nodes).find(q => q.type === 'fight');
    RunSave.write({kind:'enter', node:node.id});
    s.at = node.id; s.hp = 1; App.screen = 'fight'; App.runKind = 'fight'; App.F.over = null;
    Options.open = true; Options.row = Options.list().findIndex(r => r.label === 'Stop for now');
    key('Enter'); check(Confirm.open && Confirm.text.includes('fight'), 'Fight warning');
    draw('fight');
    key('ArrowLeft'); key('Space');
    check(exits === 2 && RunSave.read().s.hp !== 1, 'Combat snapshot was overwritten');
    RunSave.write({ kind: 'reward', reward: { boons: [] } });
    App.screen = 'run'; RunUI.mode = 'reward'; RoadPause.ask();
    check(Confirm.text.includes('reward') && Confirm.open, 'Missing reward warning');
    key('Escape'); App.screen = 'fight';
    RunSave.clear(); RoadPause.ask();
    check(!Confirm.open && exits === 2 && RoadPause.failed, 'Missing save did not block exit');
    App.F.over = 'lost'; check(!RoadPause.available(), 'Leave after loss');
    report.pause = 'map, cancel, fight restart, missing checkpoint, loss';
  } finally { Store.canWrite = false; }
  return [report, ...shots];
}
