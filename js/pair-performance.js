'use strict';
// Presentation only. Cues use the same clocks as the authored choreography.
// A beat names the giver (0 = actor, 1 = partner), the instant of contact
// and the kind of response. An exchange ends at the receiver, a strike at
// the target. Keep all of this on the scene so a KO can't leak into the next act.
if (typeof PairScene !== 'undefined' && typeof View !== 'undefined' &&
    (typeof ANIM62 === 'undefined' || ANIM62)) (() => {
  const pairs = new Map();
  function score(id, colors, pitch, pose, exchanges, accents, finish) {
    const move = MOVES[id];
    if (!move || !move.pair) return;
    const cues = [[pose, 0, 'join'], ...exchanges.map(([at, who]) => [at, who, 'pass']),
      ...accents.map(([at, who]) => [at, who, 'strike']), [finish, 0, 'end']];
    const impacts = (move.pair.frames || []).filter(f => f[1] === 'impact');
    for (const [at, who, type] of cues) {
      if ((type === 'end' || type === 'pass') && !impacts.some(f => Math.abs(f[0] - at) < .1))
        impacts.push([at, 'impact', .045, { at: type === 'pass' ? (who ? 'actor' : 'partner') : 'foes' }]);
    }
    pairs.set(move.pair, { id, colors, pitch, pose, cues, impacts, finish });
  }

  score('firestorm', ['#ff6938','#9580ff'], 246, FS.pose,
    [[FS.strike,1],[FS.final,1]], FS.passes.map(at => [at,0]), FS.slam);
  score('crossfire', ['#ff8438','#c68aff'], 315, CF.pose,
    [[CF.catch,0],[CF.grab,1]], [[CF.bare,1],[CF.coup,1]], CF.slam);
  score('sunfall', ['#ffac36','#afff85'], 420, SU.pose,
    [[SU.launch,1],[SU.light,0]], [[SU.split,0],[SU.land,0],[SU.bird,1]], SU.boom);
  score('dawnbreak', ['#ff6e43','#ffe796'], 372, DB.pose,
    DB.infuse.map(at => [at,1]), [[DB.cutT,0], ...DB.pum.slice(0,-1).map(at => [at,0])], DB.pum[3]);
  score('arrowstep', ['#bf81ff','#a8ff5a'], 464, AS.pose,
    AS.step.map(at => [at + AS.meet,1]), [[AS.all,0],[AS.leap,0]], AS.drill + .1);
  score('rimeSpiral', ['#70eaff','#b18aff'], 540, RS.pose,
    [[RS.ramp,0],[RS.fuse,0]], [[RS.shat,1],[RS.dash,1]], RS.crum);
  score('nightHunt', ['#8cffad','#ffe491'], 330, NH.pose,
    [[NH.buff,1],[NH.surge,1]], [[NH.loose,0],[NH.pop,1],[NH.pillar,1]], NH.dawn);
  score('thunderline', ['#88baff','#8affed'], 268, TL.pose,
    [[TL.call,0],[TL.bolt,0]], [...TL.hits.map(at => [at,1]),[TL.lash,1]], TL.pop);
  score('greatBell', ['#b895ff','#ffcb53'], 182, GB.pose,
    GB.ring.map(at => [at,1]), [[GB.slam,1],[GB.drive,0], ...GB.echo.map(at => [at,1])], GB.shatter);
  score('tideHymn', ['#62dfff','#ffeabd'], 222, TH.pose,
    [[TH.note,1],[TH.pour,1],[TH.sing,1]], [[TH.flash,1],[TH.geyser,0]], TH.crash);

  const calm = () => Settings.motion === 'reduced';
  const unit = x => clamp(x, 0, 1);
  const pulse = (d, span) => smooth(unit(1 - Math.abs(d) / span));
  const playing = S => S && S.ported && S.a.partner && pairs.get(S.P);
  // Start moving behind the breaking glass. Both paths end on the authored
  // dialogue marks. A short skid or compression carries through the landing.
  // [time of contact, approach x, drop, arc, travel pose, brake pose]
  const entrances = {
    firestorm:  [[2.07,-65,107,0,'ulCoil','ulSlamF'],[2.27,-77,38,9,'stormUp','stormDown']],
    crossfire:  [[2.19,-168,0,5,'brDart','brSkidA'],[2.06,139,14,66,'hop','bow']],
    sunfall:    [[2.29,-112,24,83,'ulHang','ulLow'],[2.04,-66,0,5,'drawUp','fullUp']],
    dawnbreak:  [[2.16,-102,0,0,'dash','guard'],[2.32,-28,90,0,'raise','toll']],
    arrowstep:  [[2.28,-140,5,72,'hop','thLo'],[2.05,-59,0,3,'draw','full']],
    rimeSpiral: [[2.06,-57,14,5,'flLift','flPoint'],[2.34,158,0,0,'dash','upG']],
    nightHunt:  [[2.27,-53,113,0,'fullLo','kneel'],[2.02,44,0,4,'tollUp','toll']],
    thunderline:[[2.26,-114,69,5,'boltDraw','boltA'],[2.09,65,76,27,'fullLo','looseLoF']],
    greatBell:  [[2.29,-165,0,3,'dash','salute'],[2.01,-32,49,0,'tollUp','toll']],
    tideHymn:   [[2.08,-93,0,34,'rtRideA','rtLand'],[2.29,95,0,42,'raiseUp','raise']],
  };
  const place = PairScene.posAt;
  function approach(u, t, S, m) {
    const [land, dx, high, arc] = entrances[m.id][+(u === S.a.partner)];
    const k = unit((t-1.59)/(land-1.59)), brake = unit((t-land)/.22);
    const slide = Math.sign(dx)*Math.min(12,Math.abs(dx)*.09);
    return { x: Math.round(u.x+dx*(1-k)*(1-.35*k)-slide*Math.sin(Math.PI*brake)),
      y:u.y, up:Math.round(high*(1-k*k)+4*arc*k*(1-k)), flip:false };
  }
  PairScene.posAt = function(u,t) {
    const S = this.S, m = playing(S);
    if (m && !calm() && t-S.t0 < 2.56 && (u===S.a.actor || u===S.a.partner))
      return approach(u,t-S.t0,S,m);
    return place.call(this,u,t);
  };
  const point = (V, u, h) => {
    const v = V.of(u);
    return v && { x: v.x, y: v.y + (v.lift || 0) - h };
  };

  // The one lending power plants first. The receiver dips AFTER contact,
  // then pushes up through the hips. Leave a clean frame either side of
  // contact for the original weapon grips, thrusts and catches.
  const poseOf = View.poseOf;
  View.poseOf = function (v, t) {
    const result = poseOf.call(this, v, t), S = PairScene.S, m = playing(S);
    if (!m) {
      // Each correct key has a physical answer from its owner, with a
      // smaller counter-motion from the other. Both release on the fifth.
      const a = this.F?.act, pc = a?.pc;
      if (!pc || t >= a.t0 || !a.partner || !pairs.has(a.move.pair) ||
          (v.u !== a.actor && v.u !== a.partner)) return result;
      const side = +(v.u === a.partner);
      let dip = 0, push = 0;
      for (let i = 0; i < pc.i; i++) {
        const d = t - pc.at[i];
        if (d < 0 || d > .39) continue;
        const active = i % 2 === side || i === pc.keys.length - 1;
        const press = pulse(d - .072, .072), rebound = pulse(d - .21, .17);
        dip += active ? press - .48 * rebound : .46 * rebound;
        push += active ? .92 * rebound - .38 * press : -.32 * rebound;
      }
      return brace(v, result, dip, push);
    }
    if (v.u !== S.a.actor && v.u !== S.a.partner) return result;
    const q = t - S.t0, side = +(v.u === S.a.partner);
    if (q < 2.68 && !calm()) {
      const [land,,,,air,brake] = entrances[m.id][side], d = q-land;
      const P = v.art.poses;
      const p = poseMix(P[air],P[brake],smooth(unit((d+.14)/.19)));
      result.p = poseMix(p,result.p,smooth(unit((d-.05)/.28)));
      return brace(v,result,pulse(d-.06,.09),0);
    }
    if (q >= PairScene.finAt(S) - S.t0) return result;
    let down = 0, reach = 0;
    for (const [at, who, type] of m.cues) {
      const d = q - at;
      if (d < -.55 || d > .49) continue;
      if (type === 'strike' && who !== side) continue;
      const catchIt = type === 'pass' && who !== side;
      const load = pulse(d + (catchIt ? .11 : .23), catchIt ? .095 : .21);
      const give = pulse(d - (catchIt ? .13 : .1), catchIt ? .117 : .09);
      const rise = pulse(d - .31, .16);
      const weight = type === 'end' ? 1.25 : type === 'strike' ? .6 : 1;
      down += weight * ((catchIt ? -.45 : .92) * load + (catchIt ? 1.25 : .74) * give - .34 * rise);
      reach += weight * ((catchIt ? .38 : -.88) * load + (catchIt ? -.75 : .95) * give);
    }
    return brace(v, result, down, reach);
  };
  function brace(v, result, down, reach) {
    if (!down && !reach) return result;
    const p = result.p = { ...result.p };
    const add = (k, d) => { if (Number.isFinite(p[k])) p[k] += d; };
    const d = clamp(down,-.6,1.35), r = clamp(reach,-1,1);
    if (v.u.kind === 'hero') {
      add('sth',-4*d); add('leanF',3*r); add('sRu',1.5*d);
      if (Number.isFinite(p.crouch)) p.crouch = clamp(p.crouch + 7*d,0,26);
      for (const k of ['hR','hL']) { add(k+'f', 3*r); add(k+'u',-5*d); }
    } else {
      add('drop', 2.8*d); add('lean', 1.8*r);
      if (v.u.kind === 'mage') add('tip', 3*r);
      if (v.u.kind === 'healer') add('tip', 5*r);
      for (const arm of ['l','r']) {
        add(arm+'Ex', r); add(arm+'Ey', d);
        add(arm+'Hx', 1.65*r); add(arm+'Hy', 1.5*d);
      }
    }
    return result;
  }

  // A short intake, body, then a smaller, different material sound. No
  // long audio scheduled ahead: interrupted scenes have no orphan hits.
  if (typeof SOUNDS !== 'undefined') {
    SOUNDS.pairDraw = (s,t) => s.swell(t,.26,{ f0:240, f1:2600, q:1.6, gain:.084 });
    SOUNDS.pairTake = (s,t,f) => {
      s.swish(t,{dur:.085, f0:2900, fp:4100, f1:580, gain:.045});
      s.ring(t+.018,{ f:f*2.2, parts:[1,2.1,3.23], dur:.24, gain:.035, air:.5 });
    };
    SOUNDS.pairBreak = (s,t,f) => {
      s.thump(t,{f0:137, f1:36, dur:.31, gain:.33});
      s.burst(t,{f:1100, q:.7, gain:.093, dur:.12});
      s.ring(t+.073,{f, parts:[1,2.08,3.28], dur:.66, gain:.065, air:.43});
      s.thump(t+.13,{f0:84, f1:40, dur:.24, gain:.14});
    };
    SOUNDS.pairSeal = (s,t,f) => {
      s.thump(t,{f0:126,f1:58,dur:.15,gain:.19});
      s.ring(t+.026,{f:f*2.6,parts:[1,2.63],dur:.43,gain:.045});
    };
  }
  const tick = PairScene.tick;
  PairScene.tick = function (V,t) {
    tick.call(this,V,t);
    const S = this.S, m = playing(S);
    if (!m) return;
    const q = t-S.t0, last = S.heardAt ?? q-.03;
    S.heardAt = q;
    const cue = (at,name) => {
      if (last < at && q >= at && q-at < .12) Sfx.play(name,0,m.pitch);
    };
    if (t < this.finAt(S)) {
      if (!calm()) for (const [land] of entrances[m.id]) cue(land,'pairTake');
      for (const [at,,kind] of m.cues) {
        if (kind === 'strike') continue;
        if (kind === 'end' || kind === 'join') cue(at-.29,'pairDraw');
        cue(at,kind === 'end' ? 'pairBreak' : 'pairTake');
      }
    } else cue(this.finAt(S)-S.t0+.23,'pairSeal');
  };

  // Ease out of the close-up to make room BEFORE the authored kick. No
  // extra shakes, rotation or reframing on a split lens.
  const camera = PairScene.camera;
  PairScene.camera = function(t,V) {
    const c = camera.call(this,t,V), S = this.S, m = playing(S);
    if (!m || !c || calm() || t >= this.finAt(S) || Lens.fx?.split) return c;
    const q = t-S.t0;
    if (q < 2.9) {
      const a=S.a.actor, b=S.a.partner, k=smooth(unit((q-1.6)/.66))*(1-smooth(unit((q-2.4)/.5)));
      const up=Math.max(approach(a,q,S,m).up,approach(b,q,S,m).up);
      c.x=lerp(c.x,(a.x+b.x)/2+8,k);
      c.y=lerp(c.y,(a.y+b.y)/2-35-up*.48,k);
      c.z=lerp(c.z,2.02-up*.005,k);
    }
    // Keep the highest copies in the shot until they all dive.
    if(m.id==='arrowstep' && q>AS.fan && q<AS.all+.09) {
      const k=smooth(unit((q-AS.fan)/.38))*(1-smooth(unit((q-AS.all+.12)/.21)));
      c.y-=24*k; c.x=lerp(c.x,461,k); c.z=lerp(c.z,1.18,k);
    }
    // On the wide ice, the two are a field apart until the return jump.
    // Follow the skid, then tighten as he skates back beside her.
    if(m.id==='rimeSpiral' && q>=RS.dash+.03 && q<RS.home+.78) {
      const k=smooth(unit((q-RS.dash-.03)/.41))*(1-smooth(unit((q-RS.home-.29)/.49)));
      const a=this.posAt(S.a.actor,t), b=this.posAt(S.a.partner,t);
      const z=Math.min(2,500/(Math.abs(a.x-b.x)+76));
      c.x=lerp(c.x,(a.x+b.x)/2,k); c.y=lerp(c.y,(a.y+b.y-a.up-b.up)/2-30,k);
      c.z=lerp(c.z,z,k);
    }
    const gather = pulse(q-m.pose+.3,.29);
    const spread = pulse(q-m.finish+.18,.18);
    const settle = pulse(q-m.finish-.35,.32);
    c.z = Math.max(1,c.z*(1+.055*gather-.09*spread-.042*settle));
    return c;
  };

  // Native stage coordinates. The two strands run in opposite directions
  // on the opening beat, then follow the handoff at its actual location.
  function star(g,x,y,r,col) {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x-r,y); g.lineTo(x-r*.16,y-r*.18);
    g.lineTo(x,y-r*.78); g.lineTo(x+r*.16,y-r*.18);
    g.lineTo(x+r,y); g.lineTo(x+r*.16,y+r*.18);
    g.lineTo(x,y+r*.78); g.lineTo(x-r*.16,y+r*.18);
    g.closePath(); g.fill();
  }
  function trace(g,points,width,color) {
    g.beginPath(); g.lineWidth = width; g.strokeStyle = color;
    for (const [x,y] of points) g.lineTo(x,y);
    g.stroke();
  }
  function strand(g,A,B,d,turn,color) {
    const u = unit(1+d/.48), behind = unit((d+.27)/.48);
    const f = k => {
      const bend = Math.sin(Math.PI*k), swing = Math.sin(TAU*k);
      return [lerp(A.x,B.x,k)+swing*8,lerp(A.y,B.y,k)-bend*(24+turn*17)-swing*turn*15];
    };
    const trail = [];
    for (let i=0;i<=16;i++) trail.push(f(lerp(behind,u,i/16)));
    g.globalAlpha = .22; trace(g,trail,5,color);
    g.globalAlpha = .85; trace(g,trail,1.6,color);
    g.globalAlpha = .95; trace(g,trail.slice(8),.8,'#fff5ce');
    const [x,y] = f(u), size = 5+6*pulse(d,.12);
    star(g,x,y,size,color); star(g,x,y,size*.55,'#ffffff');
  }
  // Stage effects follow the *actual* path, even in a one-enemy fight.
  // Draw beneath the actors so weapons, faces and the contact stay legible.
  function sweep(g, points, color, strength=1, width=1) {
    g.globalAlpha=.18*strength; trace(g,points,width+5,color);
    g.globalAlpha=.85*strength; trace(g,points,width,color);
    g.globalAlpha=.95*strength; trace(g,points.slice(-5),.75,'#fff9db');
  }
  function ring(g,x,y,r,h,color,a) {
    g.globalAlpha=a; g.strokeStyle=color; g.lineWidth=1.25;
    g.beginPath(); g.ellipse(x,y,r,h,0,0,TAU); g.stroke();
  }
  function flight(g,m,S,q) {
    for (let i=0;i<2;i++) {
      const u=i?S.a.partner:S.a.actor, [land,dx]=entrances[m.id][i], d=q-land;
      const color=m.colors[i], k=unit(d/.54);
      if (d<.2) {
        const path=[];
        for (let j=0;j<=15;j++) {
          const p=approach(u,q-(15-j)*.014,S,m);
          path.push([p.x,p.y-p.up-18+8*Math.sin(j*.2)]);
        }
        sweep(g,path,color,unit(1-d/.2),2);
      }
      if (d<0 || k>=1) continue;
      const r=easeOut(k);
      ring(g,u.x,u.y,48*r,9*r,color,1-k);
      for (let j=0;j<20;j++) {
        const x=u.x+(hash2(j,i,7)-.5)*92*r+Math.sign(dx)*18*r;
        const y=u.y-(8+hash2(j,i,3)*24)*4*k*(1-k);
        g.globalAlpha=1-k;
        star(g,x,y,1+(j%4)*(1-k),j%3?color:'#fff4cb');
      }
    }
  }
  // Each move builds a shape over several beats, then spends it.
  function flourish(g,m,S,q) {
    const A=PairScene.api(S), [mx,my]=A.mid(), [c,b]=m.colors;
    const pos=(side,t)=>PairScene.posAt(side?S.a.partner:S.a.actor,S.t0+t);
    const arc=(x,y,x1,y1,h,k,col,alpha,w=1)=>{
      const pts=[];
      for(let j=0;j<=18;j++) {
        const t=k*j/18;
        pts.push([lerp(x,x1,t),lerp(y,y1,t)-4*h*t*(1-t)]);
      }
      sweep(g,pts,col,alpha,w);
    };
    switch(m.id) {
      case 'firestorm':
        // The charge he caught leaves a fork of the storm in every cut.
        FS.passes.forEach((at,i)=>{
          const d=q-at;
          if(d<-.1 || d>.55) return;
          const [x,y]=A.foe(i===3?0:i), k=unit((d+.1)/.14);
          for(const s of [-1,1]) {
            const pts=[];
            for(let j=0;j<=16;j++) {
              const t=j/16*k;
              pts.push([x+s*(1-t)*67+13*(hash2(j,i,19)-.5),y-22-(1-t)*186]);
            }
            sweep(g,pts,s<0?b:c,unit(1-d/.55)**2,1.8);
          }
        });
        break;
      case 'crossfire':
        // Simon leaves an open cut. Ash closes it from the other side.
        CF.tag.forEach((at,i)=>{
          const d=q-at-.04;
          if(d<0 || d>.85) return;
          const [x,y]=A.foe(i), h=i%2?-46:46, t=d-CF.tagGap+.04;
          for(const side of [-1,1]){
            const f=side===1?d:t;
            if(f<0) continue;
            const r=easeOut(unit(f/.12)), spread=1+unit(t/.4)*.6;
            const a=1-unit(t/.4);
            arc(x+side*70*spread,y-22-h*spread,x-side*70*spread,y-22+h*spread,0,r,side===1?b:c,a,2);
          }
        });
        break;
      case 'sunfall': {
        // The firebird first opens its wings behind the drawn bow.
        if(q<SU.light || q>SU.go+.08) break;
        const d=q-SU.light, k=easeOut(unit(d/.7)), fold=smooth(unit((q-SU.last)/.37));
        const a=pos(1,q), x=a.x+10+fold*90, y=a.y-23-a.up;
        for(const side of [-1,1]) for(let i=0;i<9;i++) {
          const span=k*(1-fold)*(1-i*.073), lift=86+16*Math.sin(4*d)-i*10;
          arc(x,y,x+side*128*span,y-lift*k,26*span,unit(d*3-i*.1),i%3?c:'#ffe890',.86*(1-fold),2.4);
        }
        break;
      }
      case 'dawnbreak':
        // With every infusion a larger corolla opens behind the sword.
        DB.cut.forEach((at,i)=>{
          const d=q-at;
          if(d<-.5 || d>.65) return;
          const p=pos(0,at), r=(36+i*12)*smooth(unit((d+.5)/.5))*(1+unit(d)*.95);
          for(let j=0;j<8;j++) {
            g.save(); g.translate(p.x,p.y-24); g.rotate(j*TAU/8+d*.84);
            const a=1-unit(d/.62);
            sweep(g,[[0,-10],[-r*.19,-r*.6],[0,-r],[r*.19,-r*.6],[0,-10]],j%2?b:'#ff9aae',.76*a);
            g.restore();
          }
        });
        break;
      case 'arrowstep':
        // One continuous constellation under the twelve copies. Pull
        // all its points down to the cut together as the bow releases.
        if(q<AS.blink[0] || q>AS.all+.16) break;
        for(let j=0;j<12;j++) {
          const d=q-AS.blink[j], k=smooth(unit((q-AS.all+.04)/.12));
          if(d<0) break;
          const x=lerp(AS_FAN_X(j),mx,k), y=lerp(my-AS_FAN_UP[j],my-20,k);
          if(j) arc(lerp(AS_FAN_X(j-1),mx,k),lerp(my-AS_FAN_UP[j-1],my-20,k),x,y,0,unit(d/AS.gap),c,.72*(1-k));
          g.globalAlpha=1-k; star(g,x,y,4+6*pulse(d,.12),b);
        }
        break;
      case 'rimeSpiral': {
        // Frost grows downwards underneath the section he just skated.
        if(q<RS.run || q>RS.shat+.55) break;
        const spiral=rsSpiral(A);
        for(let j=0;j<45;j++){
          const s=j/15, d=q-RS.run-s*RS.lap;
          if(d<0) break;
          const p=rsAt(spiral,s), k=unit((q-RS.shat)/.55);
          const x=p.x+(p.x-mx)*k*.55, y=p.sy+130*k*k, h=easeOut(unit(d/.23))*(10+28*hash2(j,1,14));
          sweep(g,[[x-6,y],[x+1,y+h],[x+5,y]],j%3?c:b,(1-k)*(p.front ? .78 : .34));
        }
        break;
      }
      case 'nightHunt':
        // Lantern irises close on each snipe, then break into four pieces.
        NH.snipe.forEach((at,i)=>{
          const d=q-at;
          if(d<-.27 || d>.29) return;
          const [x,y]=A.foe(i), k=unit(d/.29), r=29+54*(1-unit(1+d/.27))**2+36*k;
          g.save(); g.translate(x,y-23); g.rotate(.65*d); g.globalAlpha=1-k;
          for(let j=0;j<4;j++){
            g.rotate(TAU/4);
            g.strokeStyle=j%2?c:b; g.lineWidth=1.5; g.beginPath(); g.arc(0,0,r,.12,1.45); g.stroke();
            trace(g,[[r-6,0],[r+7,0]],1,b); star(g,r,0,3,b);
          }
          g.restore();
        });
        break;
      case 'thunderline':
        // Each blink stores an electric double. They lunge in again when
        // Sophie snaps the book shut, on the same three paths in reverse.
        TL.hits.forEach((at,i)=>{
          if(q<at+.08 || q>TL.snap+.17) return;
          const p=pos(1,at), [x,y]=A.foe(i), k=smooth(unit((q-TL.snap+.16)/.21));
          const v=View.of(S.a.partner), st=(S.stormCopies ||= [ {},{},{} ])[i];
          if(!st.c) {
            const pose=v.art.poses[['tlSwB','tlFlipLoose','tlLowB'][i]];
            v.art.draw(pose,st,{tint:{color:b,a:.84}});
            st.roll=pose.roll || 0;
          }
          const px=lerp(p.x,x,k), py=lerp(p.y-p.up,y,k);
          g.globalAlpha=(.32+.14*Math.sin(19*q+i))*(1-k);
          g.save(); g.translate(px,py); if(p.flip)g.scale(-1,1);
          if(st.roll) { g.translate(0,-20); g.rotate(st.roll*D2R); g.translate(0,20); }
          g.drawImage(st.c,0,0,st.w,st.h,st.ox,st.oy,st.w,st.h); g.restore();
        });
        break;
      case 'greatBell': {
        // Six ringing cuts leave six faults in the bell. They meet at
        // the crown when he drives the point in.
        if(q<GB.cuts[0] || q>GB.shatter+.19) break;
        const P=gbBellAt(A);
        GB.cuts.forEach((at,i)=>{
          if(q<at) return;
          const pts=[], k=unit((q-at)/.22), close=unit((q-GB.last)/.72);
          for(let j=0;j<=12;j++){
            const f=1-j/12*k*(.61+.39*close);
            pts.push([P.cx+((i-2.5)*.16*P.w*gbProfile(f)+(hash2(j,i,9)-.5)*10)*Math.min(1,f*6),P.G-P.h*(1-f)]);
          }
          const alpha=1-unit((q-GB.shatter)/.19);
          g.globalCompositeOperation='source-over'; g.globalAlpha=.88*alpha;
          trace(g,pts,3,'#341755');
          g.globalCompositeOperation='lighter'; sweep(g,pts,c,alpha,1);
        });
        break;
      }
      case 'tideHymn':
        // A school of lantern fish breaches with each sung lash.
        TH.notes.forEach((at,i)=>{
          for(let j=0;j<6;j++){
            const k=(q-at+.24-j*.045)/.68;
            if(k<0 || k>1) continue;
            const h=54+34*hash2(i,j,9), x=mx-125+232*k, y=my-4*h*k*(1-k);
            g.save(); g.translate(x,y); g.rotate(Math.atan2(4*h*(2*k-1),232));
            g.globalAlpha=.94*Math.sin(k*Math.PI);
            const tail=4*Math.sin(q*19+j);
            trace(g,[[-12,tail],[-5,0],[1,-3],[7,0],[1,3],[-5,0],[-11,tail-4]],1.4,j%2?b:c);
            star(g,3,0,2,'#fff9d5'); g.restore();
          }
        });
    }
  }
  const draw = View.draw;
  View.draw = function(g,t) {
    const S=PairScene.S, m=playing(S);
    if(m && !calm() && t<PairScene.finAt(S)) {
      const q=t-S.t0;
      g.save(); g.globalCompositeOperation='lighter';
      if(q<2.9) flight(g,m,S,q);
      else if(q>4.25 && m.id!=='greatBell' && m.id!=='nightHunt') flourish(g,m,S,q);
      g.restore();
    }
    draw.call(this,g,t);
  };
  const drawFx = View.drawFx;
  View.drawFx = function (g,t) {
    drawFx.call(this,g,t);
    const S = PairScene.S, m = playing(S);
    if (!m || t >= PairScene.finAt(S)) return;
    const q = t-S.t0;
    if(!calm() && (m.id==='greatBell' || m.id==='nightHunt')) {
      g.save(); g.globalCompositeOperation='lighter';
      flourish(g,m,S,q); g.restore();
    }
    for (const [at,who,type] of m.cues) {
      const d = q-at;
      if (type === 'end' || d < -.48 || d > .52) continue;
      const a = point(this, S.a.actor,28), b = point(this, S.a.partner,29);
      if (!a || !b) continue;
      const [giver,receiver] = who ? [b,a] : [a,b];
      g.save(); g.globalCompositeOperation = 'lighter';
      if (type !== 'strike' && !calm() && d < .2 && Math.hypot(a.x-b.x,a.y-b.y)<330) {
        strand(g,giver,receiver,d,1,m.colors[who]);
        if (type === 'join') strand(g,receiver,giver,d,-1,m.colors[1-who]);
      }
      const target = type === 'strike' ? giver : receiver;
      if (d >= 0) {
        const k = d/.52, r = 7 + 32*easeOut(k);
        g.globalAlpha = (calm() ? .2 : .65)*(1-k)**2;
        for (let j=0; j<8; j++) {
          const an = j*TAU/8 + k*.86;
          star(g,target.x+r*Math.cos(an),target.y+r*Math.sin(an)*.75,3.4*(1-k)+1,m.colors[j%2]);
        }
      }
      g.restore();
    }
  };

  // A unique afterimage for each big contact. All are drawn on the
  // game's 640-wide pixel canvas. Their expanding centres stay hollow
  // so the original sword, arrow or spell remains visible.
  const emblems = {
    firestorm(g,r,k,line) {
      for (let i=0;i<2;i++) {
        const pts=[];
        for (let j=0;j<=18;j++) {
          const a = Math.PI*(i+j/14+k*.53);
          pts.push([r*Math.cos(a)*(.3+j/20),r*(Math.sin(a)*.19-j/15+.49)]);
        }
        line(pts,i);
      }
      line([[4,-r*1.5],[-r*.17,-r*.52],[6,-r*.61],[-3,-r*.15]],1);
    },
    crossfire(g,r,k,line) {
      for (const s of [-1,1]) {
        line([[-1.6*r,s*.88*r],[1.6*r,-s*.88*r]],+(s>0),3);
        line([[-r,s*.64*r],[-.55*r,s*.39*r]],+(s<0));
      }
    },
    sunfall(g,r,k,line) {
      for (const s of [-1,1]) for (let i=0;i<5;i++) {
        const x = s*r*(1.4-i*.16), y = r*(-1+i*.25-k*.29);
        line([[s*r*.12,-i*2],[x*.64,y*.47],[x,y],[x*.61,y*.47+9]],i%2,2);
      }
    },
    dawnbreak(g,r,k,line) {
      for (let i=0;i<10;i++) {
        g.rotate(TAU/10);
        line([[0,-r*.32],[-.14*r,-r*.64],[0,-r],[.14*r,-r*.64],[0,-r*.32]],i%2);
      }
      line([[-r*1.5,0],[r*1.5,0]],1,2);
    },
    arrowstep(g,r,k,line) {
      for (let i=-3;i<=3;i++) {
        const y = i*r*.25, x = r*(1.32-Math.abs(i)*.18);
        line([[-r,y*.25],[x,y],[x-17,y-6],[x,y],[x-17,y+6]],Math.abs(i)%2);
      }
    },
    rimeSpiral(g,r,k,line) {
      g.rotate(k*.66);
      for (let i=0;i<6;i++) {
        g.rotate(TAU/6);
        line([[0,-.23*r],[0,-r],[-.12*r,-.7*r],[0,-.56*r],[.12*r,-.7*r],[0,-r]],0);
        line([[0,-r*.9],[r*.36,-r*.86],[r*.66,-r*.46]],1);
      }
    },
    nightHunt(g,r,k,line) {
      for (let j=0;j<2;j++) {
        const crescent=[];
        for (let i=0;i<=32;i++) {
          const a = TAU*i/32;
          crescent.push([Math.sin(a)*r,Math.cos(a)*r*(j && i>8 && i<24 ? .57 : 1)]);
        }
        line(crescent,j,2);
      }
      line([[0,-r*1.44],[0,-r*.61]],1); line([[-r*1.4,0],[-r*.63,0]],0);
    },
    thunderline(g,r,k,line) {
      for (let i=-2;i<=2;i++) {
        const x = i*r*.53;
        line([[x-24,-r*1.5],[x+5,-r*.78],[x-15,-r*.68],[x+7,-r*.25],[x-6,-r*.17],[x+18,r*.43]],Math.abs(i)%2,2.5);
      }
    },
    greatBell(g,r,k,line) {
      for (let j=0;j<4;j++) {
        const ring=[];
        for (let i=0;i<=36;i++) {
          const a = TAU*i/36, size=r*(.45+j*.29);
          ring.push([Math.cos(a)*size,Math.sin(a)*size*.39+(j-2)*10]);
        }
        line(ring,j%2,2);
      }
    },
    tideHymn(g,r,k,line) {
      for (const s of [-1,1]) for (let j=0;j<3;j++) {
        const curl=[];
        for (let i=0;i<=24;i++) {
          const a = i*.23, size = r*(1-i/28)*(.9-j*.18);
          curl.push([s*(r*.72-size*Math.cos(a)),size*Math.sin(a)+r*(.22-j*.24)]);
        }
        line(curl,j%2);
      }
    },
  };

  function impact(g,m,x,y,d,strong) {
    const span = strong ? .61 : .39, k = unit(d/span);
    g.save(); g.translate(x,y);
    const r = (strong ? 133 : 76)*(.15+.85*easeOut(k));
    const alpha = (strong ? .94 : .66)*(1-k*k);
    g.globalCompositeOperation = 'lighter';
    const line = (pts,i,w=1.5) => {
      g.globalAlpha = alpha*.23; trace(g,pts,w+5,m.colors[i]);
      g.globalAlpha = alpha; trace(g,pts,w,m.colors[i]);
      if (k<.27) { g.globalAlpha = alpha*.8; trace(g,pts,.8,'#fffada'); }
    };
    g.save(); emblems[m.id](g,r,k,line); g.restore();
    if (k < .39) {
      g.globalAlpha = .85*(1-k/.39);
      star(g,0,0,r*1.8,'#fff3c4');
    }
    for (let i=0;i<(strong?38:19);i++) {
      const a = i*2.4, dist = r*(.63+hash2(i,5,73)*1.48);
      const x = Math.cos(a)*dist, y = Math.sin(a)*dist*.77;
      g.globalAlpha = alpha;
      trace(g,[[x,y+k*k*47],[x*(1.23-.2*k),y*(1.23-.2*k)+k*k*47]],i%4===0?2:1,m.colors[i%2]);
    }
    g.restore();
  }
  const drawFrame = PairScene.drawFrame;
  PairScene.drawFrame = function(t,V,f) {
    // Keep the existing speed lines. Replace the full-screen white/black
    // flash only for these ten moves, including in reduced motion.
    if (f[1] === 'impact' && playing(this.S)) return;
    drawFrame.call(this,t,V,f);
  };
  // An exchange of looks, timed to the existing two opening lines. Keep
  // their bodies in the centre and the dialogue anchored to the speaker.
  const looks = {
    firestorm: ['happy','half'], crossfire:['sly','deadpan'],
    sunfall:['cocky','surprised'], dawnbreak:['smile','smirk'],
    arrowstep:['grin','smirk'], rimeSpiral:['determined','sly'],
    nightHunt:['determined','surprised'], thunderline:['cocky','determined'],
    greatBell:['stern','bow'], tideHymn:['smile','giggle'],
  };
  function exchange(g,S,m,q) {
    if(q<2.28 || q>4.09 || typeof TalkBust==='undefined' || calm()) return;
    for(let i=0;i<2;i++){
      const [at,who]=S.P.lines[i], u=S.a.actor.kind===who?S.a.actor:S.a.partner;
      const side=u.x===Math.min(S.a.actor.x,S.a.partner.x)?-1:1;
      const d=q-at, inK=easeOut(unit((d+.19)/.23)), out=smooth(unit((q-3.83)/.23));
      if(inK<=0 || out>=1) continue;
      const face=TalkBust.get(who,q<S.P.lines[1][0]-.04 && i?'neutral':looks[m.id][i]);
      if(!face) continue;
      const color=m.colors[+(u===S.a.partner)], alpha=(i?1:1-.33*smooth(unit((q-3.27)/.2)));
      g.save(); g.translate(side<0?0:AW,0); g.scale(-side,1);
      g.translate(Math.round(-173*(1-inK+out)),0);
      g.globalAlpha=alpha;
      const shape=[[0,83],[151,61],[113,272],[0,296]];
      g.beginPath(); for(const p of shape) g.lineTo(...p); g.closePath();
      const grad=g.createLinearGradient(18,75,128,259);
      grad.addColorStop(0,'#100c1b'); grad.addColorStop(1,color);
      g.fillStyle=grad; g.fill(); g.clip();
      for(let j=0;j<16;j++){
        const y=80+j*14;
        trace(g,[[0,y],[160,y-48]],1+j%3,'#ffffff27');
      }
      const lean=6*pulse(d-.11,.19);
      g.drawImage(face,-46+lean,56-5*inK,215,284);
      trace(g,shape,5,color); trace(g,shape,1.5,'#fff8dd');
      g.restore();
    }
  }
  const drawUI = PairScene.drawUI;
  PairScene.drawUI = function(t,V) {
    const S = this.S, m = playing(S);
    if (m && t < this.finAt(S)) {
      const q = t-S.t0, g = UI.g;
      exchange(g,S,m,q);
      for (const [at,,,o] of m.impacts) {
        const d = q-at, strong = Math.abs(at-m.finish)<.11;
        if (d < (strong ? -.25 : -.1) || d > (strong ? .61 : .39)) continue;
        const where = m.id==='rimeSpiral' && strong ? 'actor' : o?.at;
        const u = where === 'actor' ? S.a.actor : where === 'partner' ? S.a.partner : null;
        const actors = u ? [u] : S.foes;
        let x=0,y=0,n=0;
        for (const z of actors) {
          const p = point(V,z,24);
          if (p) { x+=p.x; y+=p.y; n++; }
        }
        if (!n) continue;
        const p = V.toUI(x/n,y/n);
        const cx = clamp(p.x,18,AW-18), cy = clamp(p.y,40,AH-40);
        if (calm()) {
          if (d>=0) {
            g.save(); g.globalAlpha=.64*(1-unit(d/.3));
            star(g,cx,cy,23,m.colors[0]); star(g,cx,cy,13,m.colors[1]); g.restore();
          }
          continue;
        }
        if (d < 0) {
          const k = unit(1+d/(strong ? .25 : .1));
          g.save(); g.globalAlpha = k*(strong ? .42 : .2); uiBox(0,0,AW,AH,'#08051b');
          if (strong) {
            g.globalAlpha = k*.8;
            for (let i=0;i<18;i++) {
              const a=i*TAU/18, r=30+(1-k)*(136+90*hash2(i,1,71));
              trace(g,[[cx+Math.cos(a)*r,cy+Math.sin(a)*r],[cx+Math.cos(a)*(r+25),cy+Math.sin(a)*(r+25)]],1,m.colors[i%2]);
            }
          }
          g.restore();
        } else impact(g,m,cx,cy,d,strong);
      }
    }
    drawUI.call(this,t,V);
  };

  // The two halves of the original strip rush together on its diagonal.
  // The actual damage punches in once, after the faces lock.
  const card = PairScene.drawCard;
  PairScene.drawCard = function(c,S) {
    const m = playing(S), a = S.a;
    const key = m && 'pair.' + a.move.name.toLowerCase().replace(/ /g,'-');
    if (!m || !PicArt.has(key) || calm()) return card.call(this,c,S);
    const g = UI.g, size = PicArt.size(key), y = 90, h = size.h, mid = AW/2;
    const shut = (1-unit(c/.205))**3, exit = smooth(unit((c-PS_CARD+.18)/.18));
    const lock = pulse(c-.22,.14);
    g.save();
    g.globalAlpha = .72*smooth(unit(c/.17))*(1-exit);
    uiBox(0,0,AW,AH,'#060415');
    g.globalAlpha = 1;
    for (let i=0;i<2;i++) {
      const side = i ? 1 : -1, shift = Math.round(side*(mid+60)*(shut+exit));
      g.save(); g.translate(shift,0);
      g.beginPath(); g.moveTo(mid+18,y); g.lineTo(mid-18,y+h);
      g.lineTo(mid+side*AW,y+h); g.lineTo(mid+side*AW,y);
      g.closePath(); g.clip();
      uiBox(0,y,AW,h,'#090616');
      uiPic(key,mid-size.w/2,y);
      g.restore();
      const edge = i ? y+h : y-2;
      uiBox(shift,edge,AW,2,m.colors[i]);
      g.save(); g.globalAlpha = .8*(1-exit);
      const sx = lerp(mid,mid+side*AW*.56,easeOut(unit((c-.17)/.55)));
      star(g,sx,edge,11,'#fff4d0');
      for (let j=0;j<15;j++) {
        const u = unit((c-.16-hash2(j,i,22)*.18)/1.14);
        if (u<=0 || u>=1) continue;
        g.globalAlpha = (1-u)*(1-exit);
        const x = mid+side*easeOut(u)*(75+hash2(j,i,13)*320);
        star(g,x,edge+side*(6+u*hash2(j,i,16)*71),2+j%4,m.colors[i]);
      }
      g.restore();
    }
    if (lock>0) {
      g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=lock;
      trace(g,[[mid+18,y],[mid-18,y+h]],2,'#ffefbd');
      star(g,mid,y+h/2,33*lock,'#fff3bf'); g.restore();
    }
    const reveal = easeOut(unit((c-.14)/.22)), base = y+h+30;
    g.globalAlpha = reveal*(1-exit);
    uiText(a.move.name.toUpperCase(),mid,base+Math.round(10*(1-reveal)),{font:'M',n:2,align:'center',edge:'line',color:'#fff4ce',track:3});
    const U = HeroFx.ult, dmg = U && U.a===a ? U.dmg : 0;
    if (dmg>0 && c>.23) {
      const k = easeOut(unit((c-.23)/.15)), width = 105+45*k;
      g.globalAlpha = k*(1-exit);
      for (let i=0;i<2;i++) {
        const dir = i ? 1 : -1;
        uiBox(mid+(i?95:-width),base+27,width-95,1,m.colors[i]);
        star(g,mid+dir*width,base+27,5,m.colors[i]);
      }
      uiText(dmg.toLocaleString('en-US')+' DAMAGE',mid,base+32-Math.round(9*(1-k)),{font:'M',n:1,align:'center',edge:'line',color:'#ffcd70',track:2});
    }
    g.restore();
  };
})();
