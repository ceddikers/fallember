'use strict';
// Slot transfers from the title. Settings and the selected slot stay on this device.
// The public file has three data fields only. Storage keys always come from the chosen destination.
const SlotBackup = {
  limit: 16 * 1024 * 1024,
  encode(n) {
    const [, run, arena] = Slots.keys(n);
    return JSON.stringify({
      format: 'Fallember', version: 1, saved: Date.now(), town: Slots.read(n),
      run: JSON.parse(localStorage.getItem(run) || 'null'), arena: JSON.parse(localStorage.getItem(arena) || 'null'),
    });
  },
  // Treat an imported file like any other untrusted input. Parse and check all parts,
  // including the second copy of town that Continue restores, before offering a replacement.
  decode(text) {
    const check = valid => { if (!valid) throw Error('Invalid Fallember save'); };
    const obj = x => x && typeof x === 'object' && !Array.isArray(x);
    const count = n => Number.isSafeInteger(n) && n >= 0;
    const list = (x, f) => Array.isArray(x) && x.every(f);
    const known = (table, k) => typeof k === 'string' && Object.hasOwn(table, k);
    const party = k => ROSTER.includes(k);
    const gear = p => obj(p) && known(GEAR, p.id) && count(p.lv);
    const boons = l => list(l, b => typeof b === 'string' && known(BOONS, boonId(b)));
    check(typeof text === 'string' && text.length <= this.limit);
    const file = JSON.parse(text, (k, v) => {
      check(k !== '__proto__' && k !== 'constructor' && k !== 'prototype');
      if (typeof v === 'number') check(Number.isFinite(v));
      return v;
    });
    check(obj(file) && file.format === 'Fallember' && file.version === 1 && count(file.saved));
    function town(t) {
      check(obj(t) && obj(t.story) && obj(t.items) && obj(t.lv) && obj(t.seen));
      check(count(t.runs) && count(t.wins) && count(t.embers) && list(t.gear, gear));
      check(!t.story.heroName || (typeof t.story.heroName.n === 'string' && t.story.heroName.n.length <= 32));
      check(t.party == null || list(t.party, party));
      if (t.uid != null) {
        const ids = new Set(t.gear.map(p => p.uid));
        check(count(t.uid) && ids.size === t.gear.length && t.gear.every(p => count(p.uid) && p.uid > 0 && p.uid < t.uid));
      }
      for (const l of Object.values(t.lv)) check(obj(l) && count(l.lv) && l.lv > 0);
      for (const c of Object.values(t.items)) check(count(c));
      for (const k of ['pouch', 'arts', 'aff', 'lore', 'prints', 'told']) check(t[k] == null || obj(t[k]));
    }
    function team(s) {
      check(obj(s) && list(s.gear, gear) && boons(s.boons) && count(s.hpMax) && s.hpMax > 0);
      check(list(s.party, p => obj(p) && party(p.kind) && list(p.gear, gear) && count(p.hpMax)));
      check(s.spareGear == null || list(s.spareGear, gear));
    }
    const { run, arena } = file;
    town(file.town);
    if (run !== null) {
      check(obj(run) && obj(run.s) && obj(run.at));
      town(run.bank); team(run.s);
      const { s, at } = run, m = s.map;
      check(count(s.act) && ACTS[s.act] && count(s.r) && obj(s.pack) && count(s.hp));
      check(obj(m) && obj(m.nodes) && obj(m.edges) && Object.keys(m.nodes).length && list(s.path, k => known(m.nodes, k)));
      for (const [id, node] of Object.entries(m.nodes)) {
        check(obj(node) && node.id === id && count(node.row) && Number.isFinite(node.c) && typeof node.type === 'string');
        if (node.enc) check(list(node.enc.kinds, k => known(KITS, k)));
      }
      for (const [id, next] of Object.entries(m.edges)) check(known(m.nodes, id) && list(next, k => known(m.nodes, k)));
      check(['map', 'enter', 'reward', 'ending'].includes(at.kind));
      if (at.kind === 'enter') check(known(m.nodes, at.node));
      if (at.kind === 'reward') check(obj(at.reward) && boons(at.reward.boons));
      if (at.kind === 'ending') check(s.result === 'won' && at.after);
      if (at.after) check(known(CUTSCENES, at.after));
    }
    if (arena !== null) {
      check(obj(arena) && arena.v === 1 && count(arena.uid) && Array.isArray(arena.runs) && Array.isArray(arena.lost));
      for (const k of ['won', 'reached', 'gifts', 'called', 'told']) check(obj(arena[k]));
      for (const r of arena.runs) { team(r); check(typeof r.id === 'string' && count(r.area)); }
      if (arena.going) {
        const g = arena.going;
        check(arT(g.T) && count(g.round) && obj(g.pouch) && obj(g.arts)); team(g.s);
      }
      const p = arena.pendingPrize;
      if (p) check(arT(p.id) && count(p.n) && p.n === arena.won[p.id] && list(p.gifts, id => ArenaGifts.of(p.id).includes(id)));
    }
    const info = Slots.describe(file.town);
    if (run) info.where = run.at.kind === 'ending' ? 'Area ' + run.area + ' cleared' : 'On the road · ' + actLabel(run.s);
    return { info, saved: new Date(file.saved).toLocaleDateString(), arena: !!arena, values: {
      town: JSON.stringify(file.town), run: run && JSON.stringify(run), arena: arena && JSON.stringify(arena),
    } };
  },
  download(title) {
    if (!title.saves[title.slot - 1]) return title.no('This slot is empty.');
    try {
      const text = this.encode(title.slot);
      const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
      const link = document.createElement('a');
      link.download = 'Fallember-slot-' + title.slot + '-' + new Date().toISOString().slice(0, 10) + '.json';
      link.href = url; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      title.msg = { text: 'Backup sent to downloads.', t0: App.wall }; Sfx.play('ui');
    } catch (e) { title.no('Could not export this slot.'); }
  },
  choose(title) {
    const n = title.slot, panel = title.panel;
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files[0]; if (!file) return;
      try {
        if (file.size > this.limit) throw Error('Too large');
        const preview = this.decode(await file.text());
        if (title.panel !== panel || title.mode !== 'load' || title.slot !== n || title.leaving || title.fileChanged(n)) return;
        title.arm = null; title.restore = preview; Sfx.play('ui');
      } catch (e) { title.no('Invalid or incompatible Fallember backup.'); }
    };
    input.click();
  },
  confirm(title) {
    const n = title.slot, preview = title.restore;
    if (!preview || title.fileChanged(n)) return;
    if (!Slots.replace(n, preview.values, title.fileStates[n - 1])) {
      title.restore = null;
      return title.no('Could not import. Check storage and try again.');
    }
    Sfx.play('ui');
    title.restore = null;
    if (n === Slots.cur()) return Slots.reload();
    title.refreshSlots(); title.panel.saves = title.saves;
    title.msg = { text: 'Backup restored to slot ' + n + '.', t0: App.wall };
  },
  preview(g, title) {
    const { info, saved, arena } = title.restore, n = title.slot, old = title.saves[n - 1], center = 444;
    g.save(); g.translate(0, 26);
    TitleSlots.frame(g, center - 165, 64, 330, 222, true);
    const line = (str, y, color, font) => uiText(str, center, y, { align: 'center', color, font });
    line('IMPORT TO SLOT ' + n, 88, HY.gold, 'M');
    TitleSlots.rule(g, center - 118, 100, 236, '#c9894e');
    line(info.name + '   ·   Level ' + info.hero, 120, HY.cream, 'M');
    info.party.forEach((k, i) => uiPortrait(k, 'neutral', center - 18 * info.party.length + 36 * i, 129, 32));
    line(info.where, 177, HY.cream);
    line('Exported ' + saved + (arena ? '   ·   Includes Arena' : ''), 193, HY.body);
    TitleSlots.rule(g, center - 118, 207, 236, '#c9894e');
    line(old ? 'Replace ' + old.name + ', level ' + old.hero + '?' : 'Restore to this empty slot?', 233, old ? '#ffad85' : HY.gold, 'M');
    line(old ? 'This erases the current save in slot ' + n + '.' : 'Other slots stay the same.', 254, HY.cream);
    g.restore();
    if (TK.live()) uiKeys([['SPACE', old ? 'Replace save' : 'Restore save'], ['SHIFT', 'Cancel']], AW / 2, 340);
  },
};
