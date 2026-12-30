'use strict';

// In the first two acts, show the result of a choice on the gauges and cards already in use.
const FirstFeedback = {
  active(F) {
    return !!(F && !F.over && !F.drill && App.runKind && App.runKind !== 'lesson' &&
      typeof Run !== 'undefined' && Run.s && (Run.s.act === 1 || Run.s.act === 2));
  },
  // Keep the low point across several clean hits and blocks. Only the next decision
  // by this fighter gets a glint, even if they leave the Focus unspent.
  focus(F, u, seen) {
    const choosing = F.phase === 'menu' && F.turn === u && !!Menu.mode;
    if ((seen.choosing && !choosing) || u.focus < seen.n) delete seen.fromGain;
    if (u.focus > seen.n && seen.fromGain == null) seen.fromGain = seen.n;
    seen.choosing = choosing;
  },
  ready(F, u, row) {
    const seen = FocusSeen[u.id];
    if (!seen || seen.F !== F || seen.fromGain == null || !seen.choosing) return false;
    const gained = m => {
      const cost = m && m.cost && F.costOf(m);
      return cost > seen.fromGain && cost <= u.focus;
    };
    if (Menu.mode === 'skills') return gained(row.move);
    return Menu.mode === 'main' && row.id === 'skills' && Menu.skills().some(id =>
      gained(MOVES[id]) && Menu.can({ id, move: MOVES[id] }));
  },
  // An encounter can change elements mid-fight. The archive tells us which ones the
  // player has discovered, the current phase tells us what a hit will do right now.
  affinity(F, u, el) {
    if (!(u.studied && u.upWeakAll) && !Bank.affOf(u.kind, el, F)) return null;
    const k = fightElement(u, { el }, null);
    return k > 1 ? 'weak' : k < 1 ? 'resist' : 'normal';
  },
  // Only promise a lower tide while fire can actually lower it.
  plate(u, m) {
    if (u.kind === 'shellbeast') {
      if (m === MOVES.frostLance) return u.mem.tide === 0 && u.plates > 1 ? 'Low tide cracks 1 more' : 'Cracks plates';
      if (!u.mem.held && u.mem.tide > 0 && typeof SB2_FIRE !== 'undefined' &&
          [...SB2_FIRE].some(id => MOVES[id] === m)) return 'Lowers tide on hit';
    }
    return fxSpell(m) ? 'Magic ignores Plate' : '';
  },
  captive(F, u) {
    return u.kind === 'fbcoffin' && !u.down && u.mem.who != null && F.units.find(h => h.id === u.mem.who);
  },
  // A coffin is over an ally, away from the other targets. Name it on the
  // Bearer's card so the player can find it without changing their selection.
  rescue(F, u) {
    if (u.kind !== 'bearer') return '';
    const c = F.units.find(q => q.kind === 'fbcoffin' && !q.down && q.mem.who != null);
    return c ? 'ICE COFFIN   ' + this.when(F, c, '') : '';
  },
  when(F, u, normal) {
    const h = this.captive(F, u);
    if (h) return 'Free ' + (h.kind === 'hero' ? KITS.hero.name : h.name);
    if (u.broken && u.skip) return u.skip > 1 ? 'skips ' + u.skip + ' turns' : 'skips a turn';
    return normal;
  },
  broken(F) {
    return 'BROKEN +' + Math.round((modsOf(F, F.turn).breakMult - 1) * 100) + '%';
  },
  // Show the EVA stat, not a hit probability. A clean physical hit has its own modifier.
  marks(F, u) {
    const base = (u.st.eva || 0) + fightStanceEva(u);
    if (!base || !u.marks || u.exposed > 0 || u.broken) return '';
    const eva = fightEva(F, u);
    return u.marks + (u.marks === 1 ? ' MARK' : ' MARKS') + '   EVA ' + base + '% > ' +
      (eva ? Math.round(eva * 10) / 10 + '%' : '0%   PINNED');
  },
  // The forecast includes lost turns. Shade those portraits only. The same enemy's
  // later portraits still represent real attacks, even while the enemy is reeling.
  skipped(F, list, i) {
    const u = list[i];
    if (!u.broken || !u.skip) return false;
    // A counter can break an enemy while its current attack is still on screen.
    const first = F.act && F.act.actor === u && list[0] === u ? 1 : 0;
    if (i < first) return false;
    let left = Number(u.skip);
    for (let j = first; j < i; j++) if (list[j] === u) left--;
    return left > 0;
  },
  strip(x, y, s, lean, skipped, next) {
    // Inside the portrait's existing clip. The returning fighter gets the same
    // colour as NOW, once a target has been chosen.
    if (skipped) {
      uiBox(x, y, s + lean, s, 'rgba(10,6,7,0.64)');
      for (let j = 0; j < s; j++) {
        const xx = x + Math.round((s + lean) * (1 - j / s));
        uiBox(xx - 2, y + j, 5, 1, '#0a0607');
        uiBox(xx - 1, y + j, 2, 1, HY.gold);
      }
    } else if (next) {
      uiBox(x, y, s + lean, 2, next);
      uiBox(x, y + s - 2, s + lean, 2, next);
    }
  },
};
