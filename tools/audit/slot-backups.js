// node tools/audit.js tools/audit/slot-backups.js "" 1
// Exercise the real controls in a disposable Chrome profile. File I/O stays in memory.
async (S, N, A) => {
  if (Store.canWrite || N !== 1 || !window.__auditRAF) throw Error('Use tools/audit.js with one fresh tab');
  const check = (v, message) => { if (!v) throw Error(message); };
  const key = code => { padSend('keydown', code); padSend('keyup', code); };
  const type = code => { for (const event of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(event, { code, bubbles: true })); };
  const pointer = code => {
    const box = UI.keyHits.find(k => k.code === code);
    check(box, 'Missing hit for ' + code);
    const rect = App.canvas.getBoundingClientRect(), scale = window.devicePixelRatio || 1;
    for (const type of ['mousedown', 'mouseup']) App.canvas.dispatchEvent(new MouseEvent(type, { bubbles: true, button: 0,
      clientX: rect.left + ((box.x + box.w / 2) * APX * view.s + view.ox) / scale,
      clientY: rect.top + ((box.y + box.h / 2) * APX * view.s + view.oy) / scale }));
  };
  const shots = [], draw = name => {
    App.wall += 1; App.uiT += 1; uiClearTargets(); uikitFrameStart(); renderRun(); uikitFrameEnd();
    if (name) shots.push(AU.shot(name, 0, 0.75));
    for (const h of UI.keyHits) check(h.x >= 0 && h.x + h.w <= AW, 'Key outside menu ' + h.code);
  };
  Store.canWrite = true;
  try {
    Title.seen = true; Title.settle(); Settings.motion = 'reduced'; App.live = true;
    check(Title.rows().some(r => r.label === 'IMPORT SAVE'), 'Fresh import missing');
    Bank.story.intro = true; Bank.story.cleared5 = true; Bank.story.metMage = true;
    Bank.story.heroName = { n: 'Frederick' }; Bank.embers = 10600; Bank.runs = 125; Bank.lv.hero = { lv: 45, xp: 0, gain: {} }; Bank.save();
    ArenaBook.put(d => { d.won.stone = 2; });
    Title.refreshSlots(); Title.pick('load'); draw('files');
    // Only the native file chooser and Downloads folder are substituted. Exercise
    // the game's actual blob, JSON, file reader, preview and storage operations.
    let downloads = 0, imports = 0, file, reading, download;
    HTMLAnchorElement.prototype.click = function () {
      downloads++; check(this.download.endsWith('.json'), 'Wrong file name');
      download = fetch(this.href).then(r => r.blob()).then(blob => { file = new File([blob], this.download); });
    };
    HTMLInputElement.prototype.click = function () {
      imports++; check(this.type === 'file', 'Missing picker');
      const files = new DataTransfer();
      files.items.add(file); this.files = files.files; reading = this.onchange();
    };
    pointer('KeyQ'); check(downloads === 1, 'Export click');
    await download;
    pointer('KeyE'); await reading; check(imports === 1 && Title.restore, 'Import click'); draw('preview');
    pointer('ShiftLeft'); check(!Title.restore, 'Import cancellation');
    Settings.keys = { q: 'KeyI', e: 'KeyU' }; App.padUsed = false; draw('remapped');
    type('KeyI'); await download; type('KeyU'); await reading;
    check(downloads === 2 && imports === 2 && Title.restore, 'Remapped file keys'); key('ShiftLeft');
    App.padUsed = true; draw('pad'); key(PadFeel.code(4)); await download; key(PadFeel.code(5)); await reading;
    check(downloads === 3 && imports === 3, 'Controller file keys'); key('ShiftLeft');
    key('ArrowDown'); draw('empty'); key('Space'); await reading; draw('empty-preview'); key('Space');
    check(Slots.read(2)?.embers === 10600 && ArenaBook.read(2).won.stone === 2, 'Restore into another slot');
    check(Title.mode === 'load' && !Title.restore && Slots.cur() === 1, 'Unexpected active slot change');
    const restored = Title.saves[1].name;
    Bank.story = {intro:true}; App.area=1; App.runKind=null;
    Ember.start = done => done(); RunUI.open = () => {};
    Run.start(55);
    const transfer = at => {
      check(RunSave.write(at), 'Checkpoint failed');
      try { SlotBackup.decode(SlotBackup.encode(1)); }
      catch (e) { throw Error('Act ' + Run.s.act + ' ' + at.kind + ' ' + e.stack); }
    };
    transfer({kind:'map'});
    transfer({kind:'enter',node:'0,2'});
    transfer({kind:'reward',reward:{title:'VICTORY',boons:Run.pick(false)}});
    for (let n=1; n<=6; n++) Bank.story['cleared'+n]=true;
    Bank.story.metMage=true; baseGearGive();
    Run.start(27);
    const s = Run.s;
    for (let act=1; act<=18; act++) {
      s.act=act; App.area=areaOf(s);
      for (let i=0; i<3; i++) { s.map=actMap(s); transfer({kind:'map'}); }
    }
    Arena.keep(s);
    ArenaBook.put(d=>{d.pendingPrize={id:'stone',n:2,name:'Run',gifts:[]};});
    transfer({kind:'map'});
    return [...shots, { downloads, imports, restored, maps:54 }];
  } finally { Store.canWrite = false; }
}
