'use strict';
// THE STRANGER, FIGHT 2: the look sheet of his seven cold swords (approved 2026-12-21). Their drawing is js/foes/coldswords.js;
// tools/coldswords.html?cold=1 makes the sheet (python tools/mkcold.py OUT.png).
// each one a kind of its own on the stage (cs + id), so the look page can stand them anywhere
{
  const base = { fl: 1, lean: 0, tip: 0, drop: 0, tm: 0 }, POSES = { idle: Object.assign({}, base), guard: Object.assign({}, base), daze: Object.assign({}, base) }; POSES.home = POSES.idle;
  for (const id of CSW_IDS) {
    KITS['cs' + id] = { name: CSW[id].name, art: 'cs' + id, hp: 300, stats: { str: 1, mag: 1, def: 1, res: 1, spd: 1 }, stagger: 9, moves: [] };
    edgArt('cs' + id, POSES, (p, st) => { prBegin(-40, -72, 40, 10); csFloor(0, 3 + id.length); CSW[id].draw(p, 0); }, { hitY: 20, rim: '#c8e4ff' });
    ART['cs' + id].tall = 50; ART['cs' + id].wide = 20; ART['cs' + id].idle = (P, t) => { P.tm = Math.floor(t * 12); };
  }
}

// ---------------------------------------------------------------- the sheet
// row 1: the seven standing cold, named. Row 2: the same, lit. Row 3: knocked down. Then two shots of the fight's stage (the wound, field woundin):
// the ring round him at the start, and the same with two lit and one down, as a move would show it
function coldSheet(keep) {
  const c = document.getElementById('game'), o = document.getElementById('sheet'), g = o.getContext('2d');
  App.canvas = c; App.ctx = c.getContext('2d'); view.s = 1; view.ox = 0; view.oy = 0; App.noHud = true;
  const shot = (list, hero, field, T = 1.2) => {
    const F = App.F = makeFight({ name: 'Foe', heroes: hero ? [{ kind: 'hero', x: hero, y: FIGHT_Y }] : [], enemies: list.map(([k, x, dy]) => ({ kind: k, x, y: FIGHT_Y + (dy || 0) })) }, { seed: 1, windows: 'normal' });
    F.units.forEach(u => { u.next = 1e9; if (u.off) { u.off = false; u.stance = null; } }); Stage.use(field); View.reset(F); Fx.clear(); View.camera = () => null; if (typeof HeroFx !== 'undefined') HeroFx.cut = () => 1; Nums.draw = () => {};
    while (F.t < T) { F.step(); App.wall = F.t; View.update(F.t); } render(F.t);
  };
  const W = 1680, z = 3, aw = W / (2 * z), ah = 78, H1 = ah * 2 * z, gap = 40, x0 = (640 - aw) / 2, fy = FIGHT_Y + 14, sx = i => x0 + 26 + 4 + (aw - 40) * (i + 0.5) / 8 + 18;
  const rows = [['cold', 'Cold: standing in the floor, rimed over'], ['lit', 'Lit: in the next move. The edge burns and sparks come off it'], ['down', 'Down: knocked over, it lies cold for two rounds']];
  const ringW = W, ringH = 640; o.width = W; o.height = 30 + rows.length * (H1 + gap + 26) + 2 * (ringH + 46) + 20;
  g.fillStyle = '#07060b'; g.fillRect(0, 0, o.width, o.height); g.imageSmoothingEnabled = false;
  let y = 30;
  rows.forEach(([st, label], r) => {
    CSW_STATE = st; shot(CSW_IDS.map((id, i) => ['cs' + id, sx(i)]), x0 + 22, Q.get('field') || 'woundin');
    g.fillStyle = '#ffe6c4'; g.font = '600 19px "Segoe UI"'; g.fillText(label, 14, y + 16); y += 26;
    g.drawImage(c, x0 * 2, (fy - ah) * 2, aw * 2, ah * 2, 0, y, W, H1);
    if (!r) { g.font = '15px "Segoe UI"'; g.textAlign = 'center'; CSW_IDS.forEach((id, i) => { const X = (sx(i) - x0) * 2 * z; g.fillStyle = '#fff2dc'; g.fillText(CSW[id].name.replace('The ', ''), X, y + H1 + 18); g.fillStyle = '#b8b0a8'; g.fillText(CSW[id].who, X, y + H1 + 34); }); g.textAlign = 'left'; }
    y += H1 + gap;
  });
  // the ring: him in the middle, the seven round him on the floor (back ones higher up the floor), Ash and Sophie across from him
  const ring = (states, label) => {
    const X = 440, R = [[-70, -8], [-42, -18], [-8, -24], [28, -18], [62, -8], [-50, 8], [50, 8]], order = ['frost', 'long', 'plain', 'hook', 'heavy', 'pair', 'thin'];
    const swords = order.map((id, i) => ['cs' + id, X + R[i][0], R[i][1], states[id] || 'cold']);
    // a state each: draw them as three groups of one state, by drawing each sword's kind with its state set while it is first drawn
    const keepDraw = {}; for (const [k, , , s] of swords) { const A = ART[k]; keepDraw[k] = A.draw; A.draw = function (p, st, d) { const was = CSW_STATE; CSW_STATE = s; keepDraw[k].call(this, p, st, d); CSW_STATE = was; }; }
    shot([['stranger', X, -2], ...swords.map(([k, x, dy]) => [k, x, dy])], 300, 'woundin');
    for (const k in keepDraw) ART[k].draw = keepDraw[k];
    const F = App.F, h = new Set(['hero', 'mage']);
    const cw = 340, sh = cw * ringH / W, bx = X - cw / 2 - 40, by = FIGHT_Y + 26 - sh;
    g.fillStyle = '#ffe6c4'; g.font = '600 19px "Segoe UI"'; g.fillText(label, 14, y + 16); y += 26;
    g.drawImage(c, bx * 2, by * 2, cw * 2, sh * 2, 0, y, W, ringH); y += ringH + 20;
  };
  ring({}, 'The fight starts: he stands among them. The plain sword (his own) is behind him, and stays in the floor until the half');
  ring({ long: 'lit', pair: 'lit', heavy: 'down', frost: 'down' }, 'A move coming: the long sword and the pair are lit (The Guard and the Dancer). Two are down');
  keep(o.toDataURL('image/png'));
}
