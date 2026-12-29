'use strict';
// Three Pots now has one playable ruleset. The old collection, table settings
// and campaign saves stay in TP. All deck and game routes lead to Fields.
(() => {
  const U=TPUI,{save:SAVE,host:HOST}=TP,{shuffle,keep}=TP.parts;
  const {Stage,tap,over,panel,head,foot,menu,upDown,lines,verb,SHADE,SLAB,STILL,CW,CH,BW,BH}=U;
  const G0=()=>UI.g, KEY=code=>()=>Proto.key(code);
  const gained=id=>{(SAVE.fresh=SAVE.fresh||{})[id]=1;};
  const start=()=>{U.TIP=null;U.HOVER=null;};
  const Title={
    sel:0,selT:-9,fan:null,
    ROWS(){
      const rows=[], fire=HOST?.at==='fire',road=HOST?.at==='road';
      if(fire) {
        if(!HOST.sat)rows.push(
          {id:'one',k:'QUICK GAME',say:'Beat the Dealer for '+HOST.pay.one+' gold.',art:'xDealer',hot:true},
          {id:'three',k:'BEST OF 3',say:'Win two games for '+HOST.pay.three+' gold.',art:'c2'});
      } else rows.push({id:'play',k:road?'PLAY THE DEALER':'PLAY',
        say:road&&!SAVE.won.dealer?'Win his card. Losing costs nothing.':'Take two pots to win.',hot:true,art:road?'xDealer':'b2'});
      if(HOST?.at==='town' && TPFieldSession.create(TP).cupReady())
        rows.push({id:'emberCup',k:'THE EMBER CUP',art:'c3',say:SAVE.cup&&!SAVE.cup.done?
          'Continue your tournament.':'Win the bracket to earn new cards.'});
      if(!fire||!HOST.sat)rows.push({id:'edit',k:'YOUR DECK',say:'Build a deck of 20 different cards.',art:'b1',
        tag:TPFieldUnlocks.collection().length+' CARDS'});
      if(!HOST || (HOST.at==='town'&&HOST.shop&&SAVE.won.dealer))
        rows.push({id:'tpShop',k:HOST?"THE DEALER'S SHOP":'CLOTHS AND CHIPS',art:'cLamp',
          say:HOST?'Buy cards and table styles with embers.':'Choose how your table looks.'});
      rows.push({id:'rules',k:'HOW TO PLAY',say:fire&&HOST.sat?'You played at this campfire.':'Learn the rules of Three Fields.',art:'s3'});
      return rows;
    },
    enter(){
      this.selT=Proto.t; this.sel=0;
      this.fan=shuffle(['b1','s4','l4','c3','b2','c4']).slice(0,3);
      CardFace.fetch(this.fan.concat(this.ROWS().map(r=>r.art)));
    },
    go(i){
      const r=this.ROWS()[i];
      if(!r)return;
      snd('ok');
      if(r.id==='tpShop')return Proto.go('tpShop',null,'cut');
      Proto.go('tpFields',{series:r.id==='three'?3:1,edit:r.id==='edit',rules:r.id==='rules',cup:r.id==='emberCup'},'cut');
    },
    key(code){
      if(code==='Escape'&&HOST)HOST.leave();
      else if(code==='KeyM')TP.flipMusic();
      else if(code==='KeyO')options('tpTitle');
      else if(!upDown(this,this.ROWS().length,code)&&(code==='Enter'||code==='Space'))this.go(this.sel);
    },
    draw() {
      start(); const g = G0(), wide = Stage.wide, t = Proto.t; backdrop(1, wide ? '' : 'THREE FIELDS', Proto.age, 190, { wordN: 7 });
      // three of your cards, fanned out, breathing a little
      const lw = wide ? Math.min(330, Math.round(W * 0.52)) : W - 14, k = back(Proto.age - 0.1, 0.45), room = W - lw - 30, under = 40 + 6 * 58, tall = !wide && H - 34 - under > 90;
      if ((wide && room > 150) || tall) { TPLook.glow(wide ? lw + 14 + room / 2 : W / 2, wide ? H / 2 : under + (H - 34 - under) / 2, wide ? 190 : 150); const cx = wide ? lw + 14 + room / 2 - BW / 2 : (W - BW) / 2, cy = wide ? Math.max(26, H / 2 - BH / 2 - 4) : under + Math.max(16, (H - 34 - under - BH) / 2), dx = wide ? Math.min(56, (room - BW - 74) / 2) : Math.min(90, (W - BW) / 2 - 2);
        this.fan.forEach((id, i) => { const a = (i - 1) * 0.17 * k + Math.sin(t * 0.6 + i) * 0.008; TPFieldCards.big({ id }, cx + (i - 1) * dx * k, cy + Math.abs(i - 1) * 12 + (1 - k) * 200 + Math.sin(t * 0.9 + i * 2) * 2, { still: true, rot: a }); }); }
      const y0 = head('THREE FIELDS'), y1 = foot(wide ? 'Take two pots to win.' : '', [{ k: 'OPTIONS', id: 'options', click: () => options('tpTitle') }].concat(HOST ? [{ k: HOST.BACK, id: 'out', click: KEY('Escape') }] : []));
      this.sel = Math.min(this.sel, this.ROWS().length - 1); menu(this.ROWS(), 8, y0 + 4, lw, y1 - y0 - 10, this, i => this.go(i));
    },
  };

  // ---------------------------------------------------------------- the options: how loud, how fast they play, and which keys there are
  const options = from => { Options.from = from; snd('ok'); Proto.go('tpOptions', null, 'cut'); };
  const Options = {
    from: 'tpTitle', sel: 0, selT: -9,
    ROWS: [{ id: 'sound', k: 'SOUND', say: 'Cards, chips and hits.' }, { id: 'music', k: 'MUSIC', say: 'The song at the table.' }, { id: 'speed', k: 'SPEED', say: 'How fast the others play.', of: ['SLOW', 'NORMAL', 'FAST'] }],
    KEYS: [['DRAG', 'Play, attack or move a Leaf.'], ['CLICK', 'Select a card, then its target.'], ['ENTER', 'End your turn.'], ['UP  DOWN', 'Look back at each move.'], ['SPACE', 'Pause or resume while watching.'], ['M', 'Music on or off.'], ['ESC', 'Go back.']],
    HANDS: [['DRAG', 'Play, attack or move a Leaf.'], ['TAP', 'Select a card, then its target.'], ['HOLD', 'Read a card.']],
    // (on its own page, for phones: tools/threepots-app)
    hands() { return window.TP_APP && TP_APP.canInstall() ? this.HANDS.concat([['HOME SCREEN', TP_APP.how()]]) : this.HANDS; },
    enter() { this.selT = Proto.t; },
    val(r) { const O = TP.opt(); return r.id === 'music' && !O.on ? 0 : O[r.id]; },
    set(r, v) { const O = TP.opt(), max = r.of ? r.of.length - 1 : 10; v = clamp(v, 0, max); if (v === this.val(r)) { if (r.of) return; snd('deny'); return; } O[r.id] = v; if (r.id === 'music') O.on = v > 0; keep(); if (r.id === 'sound') { level(); TPFeel.say('tpLand', 0.6); TPFeel.say('tpChip', 2); } else snd('uiMove'); },
    key(code) { if (code === 'Escape' || code === 'Enter' || code === 'Space' || code === 'KeyO') Proto.go(this.from, null, 'wipe'); else if (code === 'KeyM') TP.flipMusic(); else if (!upDown(this, 3, code) && (code === 'ArrowLeft' || code === 'ArrowRight')) { const r = this.ROWS[this.sel]; this.set(r, this.val(r) + (code === 'ArrowLeft' ? -1 : 1)); } },
    draw() {
      start(); const g = G0(), wide = Stage.wide, t = Proto.t; backdrop(1, 'OPTIONS', Proto.age, 260, { wordN: 7 }); const y0 = head('OPTIONS'), y1 = foot(wide ? 'These are kept for next time.' : '', [{ k: 'BACK', hot: true, click: KEY('Escape') }]), rw = wide ? Math.min(330, W * 0.55) : W - 14, rh = wide ? Math.min(62, (y1 - y0 - 16) / 3) : 66;
      this.ROWS.forEach((r, i) => {
        const k = back(Proto.age - 0.06 - i * 0.04, 0.3), on = i === this.sel, x = Math.round(8 + (wide ? i * 3 : 0) - (1 - k) * 240), y = Math.round(y0 + 6 + i * rh), h = rh - 7, v = this.val(r); tap(x, y, rw, h, 'opt' + i, () => { this.sel = i; this.selT = t; }, { pad: 0, to: () => { if (this.sel !== i) { this.sel = i; this.selT = Proto.t; snd('uiMove'); } } });
        slab(g, x + 4, y + 4, rw, h, 8, SHADE); if (on) blade(g, x, y, rw, h, 8, 0, steel); else { slab(g, x, y, rw, h, 8, SLAB); g.fillStyle = HOT[3]; g.fillRect(x + 8, y + 5, 2, h - 10); }
        const T = bigText(r.k, 2, on ? HOT[0] : STILL, { outline: on ? HOT[4] : COAL[0] }); drawT(g, T, x + 18, y + 4); uiText(r.say, x + 18, y + h - 8, { color: on ? CREAM : HY.dim });
        // the sound of it: ten steps, with less and more at the ends. The speed: three words
        if (r.of) { const word = r.of.map(s => uiTextW(s) + 16), all = word.reduce((a, b) => a + b, 0); let bx = x + rw - all - 6; const by = wide || T.tw + all < rw - 40 ? y + 8 : y + 24; r.of.forEach((s, j) => { const w = word[j], O = v === j, ov = over(bx, by, w, 16); slab(g, bx, by, w - 4, 16, 4, O ? HOT[3] : ov ? '#3a2a26' : INK); if (O) { g.fillStyle = HOT[1]; g.fillRect(bx, by + 15, w - 4, 1); } uiText(s, bx + (w - 4) / 2 + 1, by + 11, { color: O ? HOT[0] : STILL, align: 'center' }); tap(bx, by, w - 2, 16, 'speed' + j, () => { this.sel = i; this.set(r, j); }, { pad: 3 }); bx += w; }); }
        else { const st = 11, pw = st * 10, px = x + rw - pw - 32, py = y + 8; for (const m of [-1, 1]) { const ex = m < 0 ? px - 22 : px + pw + 3, ov = over(ex, py - 2, 18, 20); slab(g, ex, py, 15, 16, 4, ov ? HOT[3] : INK); g.fillStyle = ov ? HOT[0] : STILL; g.fillRect(ex + 7, py + 7, 7, 2); if (m > 0) g.fillRect(ex + 9.5, py + 4.5, 2, 7); tap(ex, py, 18, 16, 'v' + i + m, () => { this.sel = i; this.set(r, this.val(r) + m); }, { pad: 4 }); }
          for (let j = 0; j < 10; j++) { const h2 = 6 + j, lit = j < v; g.fillStyle = INK; g.fillRect(px + j * st - 1, py + 16 - h2 - 1, 9, h2 + 2); g.fillStyle = lit ? (j > 7 ? HOT[1] : HOT[2]) : '#3a2a26'; g.fillRect(px + j * st, py + 16 - h2, 7, h2); if (lit) { g.fillStyle = HOT[0]; g.fillRect(px + j * st, py + 16 - h2, 7, 1); } tap(px + j * st - 2, py - 2, st, 20, 'v' + i + 'p' + j, () => { this.sel = i; this.set(r, j + 1); }, { pad: 0 }); } uiText(v ? String(v) : 'OFF', x + rw - 8, y + h - 8, { color: v ? HOT[1] : HY.dim, align: 'right' }); }
      });
      const L = Stage.touch ? this.hands() : this.KEYS, x = wide ? rw + 36 : 8, y = wide ? y0 + 6 : y0 + 14 + rh * 3, w = W - x - 14, capW = Math.max(...L.map(q => uiTextW(q[0]))) + 14; let yy = y + 26; const hh = 26 + L.reduce((n, q) => n + Math.max(1, lines(q[1], w - capW - 34)) * 10 + 7, 0) + 6; panel(x, y, w, hh, { hot: false }); uiText(Stage.touch ? 'WITH YOUR FINGER' : 'MOUSE AND KEYS', x + 14, y + 15, { color: HOT[1] });
      for (const [key, does] of L) { slab(g, x + 12, yy, capW - 2, 12, 3, INK); g.fillStyle = HOT[3]; g.fillRect(x + 12, yy + 12, capW - 2, 1); uiText(key, x + 11 + capW / 2 + 0.5, yy + 9, { color: CREAM, align: 'center' }); const e = uiWrap(does, x + 20 + capW, yy + 9, w - capW - 34, { color: STILL }, 10); yy = e - 9 + 7; }
    },
  };
  // the sound's own level (the song's is set where it is played, below)
  const level = () => { if (Sfx.out) Sfx.out.gain.value = TP.loud(TP.opt().sound); };

  // ---------------------------------------------------------------- inside the game: a card from a fight you won, given to you
  // One comes down the way the rival's does after the cup. A lot of them (you beat half the road before you ever sat down with the Dealer) are dealt out in rows, and any can be read there.
  // (one card, coming down. S.landed: whether it has yet. why: what it is for. say: how to go on)
  const landing = (S, id, s, why, say) => {
    const g = G0(), cx = W / 2, calm = TPFeel.calm, LAND = 0.36, z = Math.min(1.5, Math.floor((H - 80) / BH * 4) / 4, (W - 20) / BW), cy = (H - 34) / 2 + 8, k = calm ? 1 : clamp(s / LAND, 0, 1), jolt = calm ? 0 : s > LAND ? Math.max(0, 1 - (s - LAND) / 0.3) : 0, fx = L => { if (calm || s < LAND) return; g.save(); g.translate(cx, cy); g.scale(2.6, 2.6); g.translate(-cx, -cy); TPLegend.scene(id, cx, cy, s - LAND, L); g.restore(); };
    if (s >= LAND && !S.landed) { S.landed = 1; snd('dlTable'); TPLegend.show(id); TPFeel.buzz(40); } fx(0);
    if (s > 0) { g.save(); g.globalAlpha = Math.min(1, k * 2); const e = k * k, zz = z * (1 + (1 - e) * 1.1 + jolt * 0.06); g.translate(cx + Math.sin(s * 70) * jolt * 4, cy - (1 - e) * 150); g.rotate((1 - e) * -0.35); g.scale(zz, zz); TPFieldCards.big({ id }, -BW / 2, -BH / 2, { still: true }); g.restore(); } fx(1);
    if (s > LAND + 0.1) { const d=TPFields.cards[id], what=d.cost>=5?'A LEGENDARY CARD':d.suits.length>1?'A TWO-SUIT CARD':'A NEW CARD'; uiText(why ? `${what}, ${why}` : what, cx, H - 23, { color: HOT[0], align: 'center' }); } if (s > 0.9) uiText(say, cx, H - 11, { color: HY.dim, align: 'center' });
  };
  const Found = {
    L: [], one: false, landed: 0, then: 'out',
    enter(a) {
      this.L=(a?.prizes||[]).map(id=>[id,null]);
      // Match prizes are already in the save. Campaign back pay is separate.
      if(HOST.at==='cards'||SAVE.won.dealer)for(const [id,who] of HOST.owed.splice(0)){
        if(!TPFields.cards[id]||SAVE.coll.includes(id))continue;
        SAVE.coll.push(id); gained(id); this.L.push([id,who]);
      }
      this.one=this.L.length===1; this.landed=0; this.then=a?.then||'out'; this.resume=a?.resume;
      CardFace.fetch(this.L.map(q=>q[0]));
      if(this.L.length)keep();else this.on();
    },
    on() { if (this.then === 'out') HOST.leave(); else Proto.go(this.then, this.resume, 'wipe'); },
    // (a press before it has all landed lands it; the next one goes on)
    key(code) { if (!/^(Enter|Space|Escape)$/.test(code)) return; const end = this.one ? 0.9 : 0.5 + this.L.length * this.gap(); if (Proto.age < end) { Proto.openT = Proto.t - end; return; } snd('ok'); this.on(); },
    gap() { return Math.min(0.09, 1.6 / this.L.length); },
    draw() {
      start(); const g = G0(), s = Proto.age - 0.15, cx = W / 2, calm = TPFeel.calm; g.fillStyle = '#0b0708'; g.fillRect(0, 0, W, H); const gl = g.createRadialGradient(cx, H * 0.46, 10, cx, H * 0.46, Math.max(W, H) * 0.6); gl.addColorStop(0, '#5a2410'); gl.addColorStop(1, 'rgba(11,7,8,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); if (!this.L.length) return;
      const say = `${verb()} anywhere to go on.`; tap(0, 0, W, H, 'found', KEY('Enter'), { pad: 0 });
      if (this.one) {
        const [id, who] = this.L[0]; landing(this,id,s,who?'FOR BEATING '+who.toUpperCase():'FOR YOUR DECK',say); return;
      }
      const T = bigText('CARDS YOU HAVE EARNED', Stage.wide ? 2 : 1, CREAM, { outline: INK, ow: 2, shear: -0.06 }), ty = Math.round(8 + T.th + T.tw * 0.06 + 12), room = H - ty - 32, n = this.L.length, per = Math.min(n, Math.max(4, Math.min(10, Math.floor((W - 24) / (CW + 12))))), rows = Math.ceil(n / per), z = Math.min(1.5, room / (rows * (CH + 10)), (W - 24) / (per * (CW + 12))), sx = (CW + 12) * z, sy = (CH + 10) * z, y0 = Math.round(ty + 10 + (room - rows * sy) / 2); drawT(g, T, Math.round(cx - T.tw / 2), 8); uiText('These cards are now in your collection.', cx, ty, { color: HOT[1], align: 'center' });
      let preview; this.L.forEach(([id], i) => { const t0 = 0.2 + i * this.gap(), u = calm ? 1 : back(s - t0, 0.26), r = Math.floor(i / per), m = r === rows - 1 ? n - r * per : per; if (s < t0) return; if (i >= this.landed) { this.landed = i + 1; snd('dlLay'); } const x = cx - m * sx / 2 + (i - r * per) * sx + 6 * z, y = y0 + r * sy + (1 - u) * 60; TPFieldCards.small({id},x,y,z,false); if(over(x,y,CW*z,CH*z)) preview=id; });
      uiText(say, cx, H - 11, { color: HY.dim, align: 'center' }); if(preview && Stage.wide) TPFieldCards.big({id:preview},Mouse.x>cx?14:W-BW-16,(H-BH)/2);
    },
  };

  Proto.add('tpTitle',Title); Proto.add('tpFound',Found); Proto.add('tpOptions',Options);
  Object.assign(TP,{ui:U,landing,gained});

  // ================================================================ start
  if (typeof Store !== 'undefined') Store.canWrite = false;
  window.addEventListener('load', () => {
    const c = App.canvas = document.getElementById('game'); App.ctx = c.getContext('2d'); view.s = 1; view.ox = 0; view.oy = 0; App.noHud = true; App.live = true; Proto.canvas = c; U.fit(); U.prime();
    let again = 0; const refit = () => { cancelAnimationFrame(again); again = requestAnimationFrame(U.fit); }; addEventListener('resize', refit); addEventListener('orientationchange', refit);
    addEventListener('keydown', e => { try { Sfx.start(); } catch (x) {} if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (/^(Arrow|Space|Enter|Escape|Tab|Key|Digit|Backspace)/.test(e.code)) e.preventDefault(); if (U.Peek) { U.Peek = null; return; } Proto.key(e.code); });
    const P = U.Pointer; c.addEventListener('pointerdown', e => P.down(e)); c.addEventListener('pointermove', e => P.move(e)); c.addEventListener('pointerup', e => P.up(e)); c.addEventListener('pointercancel', () => P.off()); c.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !U.Press) P.off(); });
    c.addEventListener('wheel', e => { P.wheel(e); e.preventDefault(); }, { passive: false }); c.addEventListener('contextmenu', e => { e.preventDefault(); if (e.pointerType === 'touch' || Stage.touch || U.Drag || Proto.trans) return; if (U.HOVER && !U.Peek) { U.Peek = { c: Object.assign({}, U.HOVER), t: Proto.t, stay: true, bare: true }; snd('uiMove'); } else Proto.key('Escape'); });          // (on a card: its picture alone. Anywhere else: back)
    // the card held up, over any screen
    const draw = Proto.draw; const present0 = uiEnd; uiEnd = () => { present0(); U.aside(); if (U.Peek) U.peek(); };
    // The parent controls campaign entry. A query string must never bypass
    // a reward handover, a used campfire or the road's Dealer.
    const first=HOST?.at==='fire'?'tpTitle':'tpFields';
    if(HOST?.at==='cards')Proto.swap('tpFound');
    else if(HOST && SAVE.won.dealer && HOST.owed.length)Proto.swap('tpFound',{then:first});
    else Proto.swap(first);
    // (keys pressed on a gamepad reach the game's page, which passes them on)
    if (HOST) { try { Sfx.start(); } catch (x) {} addEventListener('message', e => { if (e.source !== window.parent || !e.data || !e.data.key) return; const k = e.data.key; if (U.Peek) U.Peek = null; else Proto.key(k); }); }
    let last = performance.now(); SCORE.packs = '../music/packs/'; SCORE.level = 0.4;          // (about the game's own level, js/music.js: at full level the song was squashed flat and the cards couldn't be heard over it)
    const tune = () => { const ac = Sfx.ac; if (!ac) return; if (tune.ac !== ac) { tune.ac = ac; tune.out = ac.createGain(); tune.out.connect(ac.destination); level(); } tune.out.gain.value = 0.9 * TP.loud(TP.opt().music) * (HOST && HOST.gone ? Math.max(0, 1 - (performance.now() - HOST.gone) / 280) : 1); Score.want(TP.music && !Score.failed && SONGS[TP.song] ? TP.song : null, ac, tune.out); Score.update(); };
    // the song waits while the page is hidden, and goes on from the same note (no frames run then, so its notes would all come at once on the way back)
    document.addEventListener('visibilitychange', () => { const ac = Sfx.ac; if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); } });
    // (in the game the page behind it waits until this has drawn, and so do the clocks here: nothing is dealt before you can see it)
    let early = 0, warm = 0; const waits = now => { if (!HOST || warm < 0) return false; warm = warm || now; const L = Proto.name === 'tpFound' ? Found.L.map(q => q[0]) : [], ok = L.every(id => CardFace.lit(id)); if (now - warm < 120 || (!ok && now - warm < 2500)) return true; warm = -1; HOST.ready(); return false; };
    const loop = now => { const dt = waits(now) ? 0 : Math.min(0.05, (now - last) / 1000); last = now; P.step(dt); U.lists.length = 0; Proto.step(dt); draw.call(Proto); if (early >= 0) early = typeof TPLegend !== 'undefined' && TPLegend.warm(UI.g, early) ? early + 1 : -1; { const h = U.Drag ? null : hitAt(Mouse.x, Mouse.y); if (U.Drag) c.style.cursor = 'grabbing'; else if (h && h.drag) c.style.cursor = 'grab'; } try { tune(); } catch (e) { console.warn('music', e); TP.opt().on = false; } requestAnimationFrame(loop); };
    requestAnimationFrame(loop); c.focus();
  });
})();
