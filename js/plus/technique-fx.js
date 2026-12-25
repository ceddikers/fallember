'use strict';
// Compact pose extensions for both the battle and the level-up replay.
{
  function pose(kind, name, base, changes) {
    const art = KITS[kind].art;
    for (const A of [ART[art], ART[art + 'GC']]) if (A && A.poses) {
      const P = A.poses;
      P[name] = Object.assign({}, P[base] || P[A.rest], changes);
    }
  }
  pose('hero', 'fbVault', 'reUp', { adv: 1, air: 16, crouch: 4, leanF: -0.16 });
  pose('hero', 'fbCrown', 'reApex', { adv: 1, air: 24, leanF: -0.27, twist: 0.45 });
  pose('hero', 'fbKnee', 'reSlamF', { adv: 1, crouch: 10, leanF: 0.37 });
  pose('mage', 'kfRaise', 'hbGrip', { by: -54, br: -21, glow: 1, lean: -7, air: 4 });
  pose('mage', 'kfHang', 'hbDrag', { by: -57, glow: 1, lean: -12, air: 11 });
  pose('duelist', 'hmWait', 'hfCoil', { adv: 0, drop: 3, glow: 0.5 });
  pose('duelist', 'hmCoil', 'esG', { adv: 1, drop: 7, lean: -4, glow: 1, hx: -7 });
  pose('archer', 'ssDip', 'knDraw', { drop: 8, lean: 7 });
  pose('archer', 'ssAim', 'knFull', { drop: 11, glow: 1, lean: 3, pull: 0.76 });
  pose('archer', 'ssKick', 'knLooseF', { drop: 6, lean: -8, hx: -4 });
  pose('healer', 'vsRise', 'raiseUp', { air: 4, glow: 0.6, lean: -5 });
  pose('healer', 'vsOpen', 'sanRaise', { air: 8, glow: 1, lean: -8 });
}

// All shapes use fight-space pixels. One short-lived effect per target. The
// replay calls the same drawing functions with its own clock and coordinates.
const TechniqueFx = (() => {
  const fire = ['#4f1123','#9a2223','#ff5d22','#ffbe3e','#ffffc8'];
  const stone = ['#29162b','#41283d','#ac6642','#f6b059','#fff2bd'];
  const frost = ['#180e38','#5636aa','#a260fa','#efbbff','#fffcea'];
  const leaf = ['#132e27','#0d6650','#6bc744','#d0ff83','#ffffed'];
  const moon = ['#201547','#4647ac','#7baeff','#ffdd79','#fffbd5'];
  const limit = n => clamp(n, 0, 1);
  const pt = (x,y,a,r,w=1,s=1) => [x+r*Math.cos(a),y+s*r*Math.sin(a),w];
  function arc(q,x,y,r,sy,start,delta,w,T,fade=0) {
    const p = [];
    for (let i=0;i<=20;i++) p.push(pt(x,y,start+delta*i/20,r,w*Math.sin(i*Math.PI/20),sy));
    bxStroke(q,p,T,fade,9);
  }
  function glint(q,x,y,r,T) {
    if (r<1) return;
    fxDiamond(q,x,y,Math.PI/2,r,r*0.22,T[3]);
    fxDiamond(q,x,y,0,r*0.73,r*0.16,T[4]);
    fxDiamond(q,x,y,Math.PI/2,r*0.6,1,T[4]);
  }
  function chips(q,x,y,t,T,n=12) {
    if (t<0 || t>0.59) return;
    for (let i=0;i<n;i++) {
      const a = i*2.4, v=35+80*hash2(i,4,3), d=t*v;
      const px=x+d*Math.cos(a), py=y+d*Math.sin(a)-45*t+113*t*t;
      bxShard(q,px,py,a+4*t, (1-t/0.59)*(6+8*hash2(i,1,8)),2,T,limit(2*t-0.28),i);
    }
  }
  // A phoenix opens along the rising cut, folds over the sword and dives.
  function firebreak(q,a,x,y,t) {
    const open = limit((t+0.95)/0.3), fall = limit(1+t/0.26)**2;
    const cy=y-48*open*(1-fall), wing = open*(1-limit(t/0.32));
    if (t<0.32) {
      for (const sign of [-1,1]) for (let i=0;i<6;i++) {
        const dx=sign*(58-i*5)*wing, dy=(i*8-26+fall*19)*wing;
        const path=[];
        for(let j=0;j<=8;j++) {
          const u=j/8;
          path.push([x+dx*u,cy+dy*u+Math.sin(u*Math.PI)*(7-i*1.9),wing*(1-u*u)*3]);
        }
        bxStroke(q,path,fire,limit(t*3),i);
      }
      // A short tail, swept crest and beak join the two fans of feathers.
      bxShard(q,x,cy-4,1.57,32*wing,6,fire,limit(t*3),9);
      bxShard(q,x+2,cy-3,-2.1,18*wing,4,fire,limit(t*3),2);
      bxShard(q,x,cy-6,0.12,14*wing,4,fire,limit(t*3),7);
      glint(q,x,cy,wing*10,fire);
      for (const s of [-1,1]) {
        const trail=limit((t+0.84)/0.33)*(1-limit(t*4));
        bxShard(q,x+s*8,cy,s>0 ? -0.46 : Math.PI+0.46,57*trail,3,fire,limit(t*3),4);
      }
    }
    if(t>=0) {
      for(const s of [-1,1]) bxShard(q,x,y+20,-Math.PI/2+s*0.26,78*(1-limit(t*2.6)),7,fire,limit(t*2.7),3);
      chips(q,x,y,t,fire,18);
    }
  }
  // A rotating crown of basalt, suspended over the enemy until the last key.
  function kilnfall(q,a,x,y,t) {
    const T=a.echo==='fire'?fire:stone, rise=limit((t+1.55)/0.55), drop=limit((t+0.33)/0.33)**3;
    if(t<0.09) {
      const top=y-54*rise*(1-drop);
      const rock=['#191123','#221828','#503447','#93606a',T[3]];
      arc(q,x,top,29*rise,0.23,t*3,TAU,1.7,T);
      arc(q,x,y+20,28*rise,0.22,-t*4,TAU,1.3,T);
      for(let i=0;i<5;i++){
        const u=t*2+i*TAU/5, cx=x+Math.cos(u)*26*rise, cy=top+Math.sin(u)*6;
        bxShard(q,cx,cy-9,1.57+Math.cos(u)*0.18,21*rise,6,rock,0,i);
        glint(q,cx,cy+7,4*rise,T);
      }
      bxShard(q,x,top-24,Math.PI/2,51*rise,15,rock,0,6);
      bxStroke(q,[[x-10,top-12,1],[x+4,top-6,2],[x-3,top+2,1],[x,top+24,0]],T,0,2);
      glint(q,x,top-8,7*rise,T);
    } else {
      const k=limit((t-0.09)/0.5);
      for(let i=-2;i<=2;i++) bxShard(q,x+i*9,y+23,-1.57+i*0.26,(57-9*Math.abs(i))*(1-k*k),8,T,k*k,i+6);
      arc(q,x,y+20,16+44*k,0.24,0,TAU,3*(1-k),T,k);
    }
    chips(q,x,y+6,t,T,15);
  }
  // Two opposing blades sweep one half-turn and lock into a cross.
  function halfMeasure(q,a,x,y,t) {
    const u=limit((t+0.94)/0.94), fade=limit((t-0.14)/0.38), angle=0.7+Math.PI*(1-u)**2;
    for(const s of [-1,1]){
      const start=angle+s*1.57;
      arc(q,x,y,32+12*fade,1,start,Math.PI*limit(u*3),2,frost,fade);
      for(let i=1;i<6;i++){
        const p=pt(x,y,start+Math.PI*i/6,32+12*fade);
        glint(q,p[0],p[1],(i===3?5:2)*(1-fade),frost);
      }
      const phi=0.78*s, close=limit((t+(s>0?0.66:0.16))/0.16);
      if(close) {
        const p=pt(x,y,phi+Math.PI,56), r=pt(x,y,phi,115*close-56);
        bxStroke(q,[p,[lerp(p[0],r[0],0.5),lerp(p[1],r[1],0.5),3.5],r],frost,fade,s+3);
      }
    }
    if(t>=0) { glint(q,x,y,18*(1-limit(t/0.38)),frost); chips(q,x,y,t,frost); }
  }
  // A six-leaf sight closes, then breaks at the actual release.
  function sunderShot(q,a,x,y,t) {
    const breakApart=limit(t/0.5), close=limit(-t/0.98);
    const r=14+close*26+breakApart*40;
    for(let i=0;i<6;i++){
      const angle=i*TAU/6+close*1.7+breakApart*0.85, p=pt(x,y,angle,r);
      arc(q,x,y,r,1,angle-0.46,0.92,1.6,leaf,breakApart);
      bxShard(q,p[0],p[1],angle+Math.PI*0.75-2*breakApart,18,4,leaf,breakApart,i);
      if(i%2===0) glint(q,p[0],p[1],4*(1-breakApart),leaf);
    }
    if(t>=0) {
      const k=limit(t/0.26);
      bxStroke(q,[[x-58,y+6,0],[x,y,4*(1-k)],[x+65,y-7,0]],leaf,k,3);
      chips(q,x,y,t,leaf);
    }
  }
  // A bell-shaped arch rises with the last notes. A crescent and stars settle
  // over each protected character as it closes.
  function vespers(q,a,x,y,t) {
    const open=limit(1+t/0.94), fade=limit((t-0.22)/0.63), R=32*open;
    for(const s of [-1,1]) {
      const p=[];
      for(let j=0;j<=13;j++){
        const u=j/13;
        p.push([x+s*R*(1-0.28*Math.sin(u*Math.PI))*Math.sqrt(u),y+18-62*open*(1-u),1.6+0.65*Math.cos(u*TAU)]);
      }
      bxStroke(q,p,moon,fade,2);
    }
    arc(q,x,y+18,R*1.08,0.23,Math.PI,TAU,2,moon,fade);
    const h=y+12-46*open;
    arc(q,x,h,10,1,0.24,Math.PI-0.48,3,moon,fade);
    glint(q,x,h-5,(1-fade)*6,moon);
    for(let i=0;i<8;i++){
      const u=(i*0.37+t*0.48+2)%1;
      glint(q,x+Math.sin(i*7.7+t*1.6)*25,y+18-u*61,4*open*(1-fade)*Math.sin(u*Math.PI),moon);
    }
  }

  const effects = {
    firebreak:  { paint: firebreak, lead: 0.95, col: [255,109,41], sound: 'windC' },
    kilnfall:   { paint: kilnfall, lead: 1.55, col: [255,170,79], sound: 'mgLanceHit' },
    halfMeasure:{ paint: halfMeasure, lead: 0.94, col: [174,93,255], sound: 'ting' },
    sunderShot: { paint: sunderShot, lead: 0.98, col: [124,254,142], sound: 'mgFreeze' },
    vespers:    { paint: vespers, lead: 0.94, col: [153,183,255], sound: 'bellHit' },
  };
  const interrupted = a => a.cut || a.hopBack || (a.id==='vespers' && a.blows.some(p=>p.grade==='miss' || p.grade==='wrong'));
  FX_KINDS.technique = (q,e,u,dt,t) => {
    const { a,b }=e;
    if (interrupted(a)) return;
    // Hold the sight on a late release until the arrow actually lands.
    const d=b.at == null ? Math.min(0,t-b.L) : t-b.at;
    if (d>=0 && (b.grade==='miss' || b.grade==='wrong')) return;
    effects[a.id].paint(q,a,e.x,e.y,d);
  };
  FX_KINDS.emberWard = (q,e,u) => {
    const f=limit(u*2.3), px=lerp(e.x,e.tx,f), py=lerp(e.y,e.ty,f)-44*Math.sin(Math.PI*f);
    glint(q,px,py,8*(1-u),fire);
    if(f===1) {
      const k=(u-1/2.3)*1.77;
      for(const s of [-1,1]) arc(q,px,py,22,1.2,-1.57,s*Math.PI*limit(k*4),2.5,fire,limit(k*2-1));
    }
  };
  function act(V,a,t,due) {
    const E=effects[a.id];
    if(!E || interrupted(a)) return;
    if(a.id==='halfMeasure') a.spendFx=true;
    const b=a.blows[a.blows.length-1], start=b.L-E.lead;
    if(due('technique',start)){
      const targets=a.move.party ? V.F.living('hero') : a.move.all ? V.F.living('enemy') : [a.target];
      for(const h of targets){
        const x=h.x, y=h.y-(V.artOf(h).hitY || 25);
        Fx.kind('technique',{a,b,x,y,t0:start,life:E.lead+1.15});
        V.lights.push({x,y,r:52,col:E.col,a:0.32,t0:b.L-0.16,life:0.35});
      }
    }
    if(b.at != null && b.grade!=='miss' && b.grade!=='wrong' && due('techniqueHit',b.at)) {
      Sfx.play(E.sound,0,0.6);
      const h=a.wardFor;
      if(h && h.ward){
        Fx.kind('emberWard',{...V.contactAt(a),tx:h.x,ty:h.y-25,t0:t,life:0.7});
        V.num(h,null,0,h.ward.n,'ward',t+0.3,{by:a.actor});
      }
    }
  }
  function preview(q,a,x,y,d){
    const E=effects[a.id];
    if(!E || d < -E.lead || d>0.85) return;
    q.save(); q.translate(x,y); q.scale(0.74,0.74);
    E.paint(q,a,0,0,d);
    q.restore();
  }
  return { act, preview };
})();
