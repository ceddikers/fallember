'use strict';
// The five Nobody weapons, Black Glove and Hand Mirror already have their
// own stage effects. For the rest, draw on combat events, never in the clock
// that judges inputs. No additional animation locks or gameplay RNG.
if (typeof View !== 'undefined' && typeof FX_KINDS !== 'undefined') {
  const cues = {
    emberBreak: 'emberfall', starBreak: 'starCanticle', lastGold: 'lastLight',
    dawnShare: 'dawnpiercer', markBurn: 'coalNeedle', kindleBurn: 'hollowbrand',
    atlas: 'ashAtlas', healRegen: 'hearthLantern', dawnGuard: 'daybreakMail',
    watchBell: 'shipsBell', swapHat: 'captainsHat', firstWatch: 'firstWatch',
  };
  const on = View.on;
  View.on = function (e) {
    const result = on.apply(this, arguments);
    if (!uiMotion()) return result;
    const show = (id, u, phase = false) => {
      if (!u || !id) return;
      const t0 = Math.max(e.t, this.F?.intro?.end || 0);
      if (Fx.list.some(f => f.type === 'mythic' && f.id === id && f.unit === u && Math.abs(t0 - f.t0) < 0.45)) return;
      // Offset simultaneous armor and weapon effects instead of stacking
      // them over the same shoulder. Place after the intro and camera move.
      const side = Fx.list.some(f => f.type === 'mythic' && f.unit === u && Math.abs(t0 - f.t0) < 0.3) ? 1 : -1;
      Fx.list.push({ type: 'mythic', id, phase, unit: u, t0, life: 0.64, front: true,
        place: () => {
          const v = this.of(u) || u;
          return { x: Math.round(v.x + side * 23), y: Math.round(v.y - 30) };
        } });
    };
    const u = e.unit, M = u && u.mods;
    if (e.type === 'boon' && M) {
      show(cues[e.key], u);
      if (e.key === 'glowMore' && M.dayGlow) show('daystar', u);
      if (e.key === 'ultHeal' && M.harbour) show('harbourCoat', u);
      if (e.key === 'startWard' && M.dawnGuard) show('daybreakMail', u);
      if (e.key === 'freeSkill') {
        if (M.atlas) show('ashAtlas', u, true);
        if (M.morningGift) show('morningStar', u);
      }
    } else if (e.type === 'a5Brolly') show('theBrolly', u, e.open);
    else if (e.type === 'a5Chequer') show('chequerCoat', u, e.white);
    else if (e.type === 'a5Shrunk') show('tweezers', u);
    else if (e.type === 'land' && e.act.id === 'bowShot' && e.act.actor.mods?.secondMark && e.blow.i === 2 && e.dmg > 0) show('pinionBow', e.act.actor);
    return result;
  };

  FX_KINDS.mythic = (q, e, t) => {
    const ink = '#291932', sun = '#ffcb56', hot = '#fa6043', pearl = '#fff5c9',
      ice = '#a3f8ff', blue = '#528cfd', mint = '#5ee0b1', lilac = '#ce9bff';
    const k = 1 - (1 - Math.min(1, t * 2.3)) ** 3, pulse = Math.sin(t * Math.PI), tau = Math.PI * 2;
    const box = (x, y, w, h, c) => {
      q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    const line = (x, y, X, Y, c, width = 1) => {
      const n = Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y))) || 1;
      for (let i = 0; i <= n; i++) box(x + (X - x) * i / n, y + (Y - y) * i / n, width, width, c);
    };
    const star = (x, y, r, c) => {
      r = Math.round(r);
      box(x - r, y, 2 * r + 1, 1, c); box(x, y - r, 1, 2 * r + 1, c);
      if (r > 2) box(x - 1, y - 1, 3, 3, pearl);
    };
    const arc = (r, c, start = 0, end = tau, h = r) => {
      for (let a = start; a <= end; a += 0.065) box(Math.cos(a) * r, Math.sin(a) * h, 1, 1, c);
    };
    const rays = (r, n, c, turn) => {
      for (let i = 0; i < n; i++) {
        const a = turn + i * tau / n, x = Math.cos(a), y = Math.sin(a);
        line(x * r, y * r, x * (r + 4), y * (r + 4), c);
      }
    };
    q.save();
    q.translate(e.x, e.y - Math.round(5 * k));
    q.globalAlpha *= Math.min(1, t * 12, (1 - t) * 4);
    switch (e.id) {
      case 'emberfall': // A blade drops through a broken ring.
        arc(8 + k * 4, hot, 0.2, 2.8); arc(8 + k * 4, sun, 3.4, 6);
        q.translate(0, Math.round(17 * (k - 1)));
        box(-2,-6,5,14,hot); box(-1,-6,2,16,pearl); box(-6,-7,13,2,sun); box(0,-12,2,5,sun);
        break;
      case 'starCanticle': // A constellation traces itself across the page.
        for (const [x,y] of [[-11,0],[-4,7],[3,-8],[10,2]]) {
          line(0,0,x*k,y*k,blue); star(x*k,y*k,2,ice);
        }
        star(0,0,5*pulse,lilac); break;
      case 'lastLight':
        for (const s of [-1,1]) {
          line(0,-11,7*s*k,0,sun,2); line(7*s*k,0,0,11,sun,2);
        }
        star(0,0,5*pulse,pearl); break;
      case 'dawnpiercer':
        for (const s of [-1,1]) for (let i=0;i<4;i++)
          line(s*2,i*2,s*(15-i*2)*k,i*3-9, i%2 ? sun : pearl,2);
        line(0,-10,0,10,ice,2); star(0,-8,3,sun); break;
      case 'daystar':
        rays(8,10,sun,t); arc(6,pearl);
        for (const x of [-1,1]) star(x*11*k,7,3,mint);
        star(0,0,4,pearl); break;
      case 'hollowbrand':
        for (let i=-2;i<=2;i++) {
          const y = -5 - Math.sin(12*t+i*2)*4 + Math.abs(i);
          line(3*i,6,4*i,y,hot,3); line(3*i,5,3*i,y+4,sun,2);
        }
        box(-1,-6,3,14,ink); box(-4,4,9,2,pearl); break;
      case 'ashAtlas':
        for (const s of [-1,1]) {
          const w = 10*(e.phase ? k : 1-k*0.8);
          for (let i=1;i<=w;i++) box(i*s,-5-i*0.3,1,12,i%3 ? lilac : pearl);
          line(0,8,s*w,5,blue,2);
        }
        star(0,-4-8*k,3,sun); break;
      case 'coalNeedle':
        line(-9,10,9,-10,pearl,2);
        for (let i=0;i<3;i++) {
          const a = i*tau/3 + 2*t;
          star(9*Math.cos(a),9*Math.sin(a),3,i===1?hot:sun);
        }
        break;
      case 'pinionBow':
        for (let i=-1;i<=1;i++) {
          const x = k*15-8-Math.abs(i)*4, y = i*6;
          line(x-12,y,x,y,ice); line(x-3,y-3,x,y,pearl); line(x-3,y+3,x,y,pearl);
          line(x-12,y,x-15,y+2,mint);
        }
        break;
      case 'hearthLantern':
        arc(4,pearl,Math.PI,tau,10); box(-6,-6,13,13,ink); box(-4,-5,9,10,sun);
        box(-1,-3,3,7,pearl); box(-6,6,13,2,hot);
        for (const s of [-1,1]) star(s*10,-10*k,3,mint); break;
      case 'daybreakMail':
        for (const s of [-1,1]) {
          line(s*9,-7,s*8,4,ice,2); line(s*8,4,0,11,blue,2); line(s*9,-7,0,-10,ice,2);
        }
        star(0,4-6*k,5,sun); break;
      case 'harbourCoat':
        for (let j=0;j<3;j++) for (let i=-13;i<=13;i++)
          box(i,7-j*5+Math.sin(i*0.35+t*8)*2,1,2,[blue,mint,ice][j]);
        star(0,-9,3,pearl); break;
      case 'firstWatch':
        arc(10,sun); rays(11,4,pearl,0);
        line(0,0,0,-7,ice,2); line(0,0,7*Math.sin(4*k),-7*Math.cos(4*k),pearl,2); break;
      case 'theBrolly': {
        const w = e.phase ? 3+8*k : 11-8*k;
        line(0,-6,0,9,sun,2); line(0,9,-4,7,sun,2);
        for (let i=-w;i<=w;i++) box(i,-8+5*(i/w)**2,1,7-4*(i/w)**2,Math.abs(i)<w/3 ? pearl : hot);
        break;
      }
      case 'tweezers':
        for (const s of [-1,1]) {
          line(-9,-10,s*(8-6*k),6,ice,2); line(s*(8-6*k),6,s*2,9,pearl);
        }
        star(0,9,4-3*k,lilac); break;
      case 'chequerCoat':
        for (let x=-1;x<=1;x++) for (let y=-1;y<=1;y++) {
          const c = ((x+y)%2===0) === e.phase ? pearl : ink;
          box(x*6-3,y*6-3+(1-k)*x*8,6,6,sun); box(x*6-3,y*6-3+(1-k)*x*8,5,5,c);
        }
        break;
      case 'morningStar':
        rays(5+4*k,8,pearl,t); star(0,0,9*pulse,sun); break;
      case 'shipsBell': {
        arc(11*k,ice,0,tau,5*k);
        const x = Math.sin(13*t)*3;
        for (let i=0;i<10;i++) box(x-3-i*i/25,i-6,7+2*i*i/25,1,sun);
        box(x-8,4,17,2,pearl); box(-x-1,6,3,3,sun); break;
      }
      case 'captainsHat':
        for (const s of [-1,1]) {
          const x = s*(13*k-4);
          line(-s*10,s*4,x,s*4,ice,2);
          line(x,s*4,x-s*4,s*8,sun,2); line(x,s*4,x-s*4,0,sun,2);
        }
        break;
    }
    q.restore();
  };
}
