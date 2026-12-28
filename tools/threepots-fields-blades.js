'use strict';
// Post-landing weapons. World coordinates are sampled on the logical pixel grid,
// even while a weapon rotates. The arena owns units, target selection and damage.
const TPFieldBlades=(()=>{
  const {PI,sin,cos,max,min,atan2,sign,abs}=Math;
  const {C,seg,dim,glow,h1}=TPBrush;
  const {dot,line,oval,polygon,streak,arc,glint,fork}=TPFieldPixel;
  const {sparks,scatter,cut,flare}=TPFieldFX;
  const ivory=['#130f28','#484268','#959aca','#dfebff','#fffdfd'];
  const rose=['#240c24','#891739','#e02a52','#ff93aa','#fff5d6'];
  const sides=[-1,1],hit=.65;
  const rise=(u,a,b)=>easeOut(seg(u,a,b));
  const bell=(u,a,b)=>sin(PI*seg(u,a,b));
  function axis(x,y,angle,s) {
    const c=cos(angle)*s,d=sin(angle)*s;
    return (l,h=0)=>[x+c*l-d*h,y+d*l+c*h];
  }
  function fill(p,K,...points) {
    const a=[];
    for(let j=0;j<points.length;j+=2)a.push(p(points[j],points[j+1]));
    polygon(a,K);
  }

  // The rim, the hook and the unaltered card use the same coordinate system.
  // Both seats fall down the screen. The lower seat has less room by the rail.
  const latch=.29, abyss=['#080518','#311348','#862897','#ff659a','#fff3df'];
  function dive(from,to,u,w) {
    const s=to.s, dir=sign(from.x-to.x), lip=(w?34:22)*s;
    const load=bell(u,latch,.467);
    const pull=seg(u,.368,hit)**1.5;
    const tilt=dir*(.11*load-.135*pull);
    const dx=dir*s*(2*pull+1.8*load);
    const dy=-(w?3:8)*s*load+(lip+35*s)*pull;
    return {dx,dy,tilt,lip:to.y+lip};
  }

  // Called around the normal card printer. Everything below the front edge
  // is under the felt. Don't rotate, fade or scale the illustration separately.
  function submerge(g,from,to,u,w,draw,id='xReaper') {
    if(id!=='xReaper')return offeringCard(g,id,from,to,u,w,draw);
    if(u<latch)return draw();
    if(u>=hit)return;
    const {dx,dy,tilt,lip}=dive(from,to,u,w),s=to.s;
    g.save();
    g.beginPath();
    g.rect(to.x-34*s,to.y-46*s,68*s,lip-to.y+46*s+2*s);
    g.clip();
    g.translate(to.x+dx,to.y+dy);
    g.rotate(tilt);
    g.translate(-to.x,-to.y);
    draw();
    g.restore();
  }

  function vortex(to,u,w,front) {
    if(u<.20 || u>.89)return;
    const {x,s}=to,y=to.y+(w?34:22)*s;
    const open=rise(u,.20,.37),shut=seg(u,.68,.827)**2;
    const k=open*(1-shut), a=seg(u,.31,.69), turn=3*u+6*a*a;
    const rx=31*s*k,ry=12*s*k;
    if(k>.01) {
      if(!front) {
        glow(x,y,57*s,abyss[2],.93*k);
        oval(x,y,rx+4*s,ry+3*s,abyss[0]);
        oval(x,y,rx+2*s,ry+2*s,abyss[2]);
        oval(x,y,rx,ry,'#040210');
        for(let i=0;i<4;i++){
          const b=turn+i*PI*.5;
          arc(x,y,rx,ry,b-1.8,b,3*s*k,i%2?C.violet:rose);
          arc(x,y,rx*.71,ry*.64,b-1,b+.1,s*k,abyss);
        }
      } else {
        // Repaint the black near bank and its rotating hot lip in front
        // of both the card and the weapon as they cross the waterline.
        const bank=[];
        for(let j=0;j<=32;j++){
          const b=j*PI/32;
          bank.push([x+rx*cos(b),y+ry*sin(b)]);
        }
        polygon(bank,'#050311');
        // Nested currents rotate inwards under the straight card edge.
        for(let j=0;j<4;j++){
          const v=(turn*.23+j*.25)%1, radius=1-v*.93;
          const angle=.08+v*PI*.67;
          arc(x,y,rx*radius,ry*radius,angle,min(PI,angle+1.82),2.3*s*k,j%2?C.violet:abyss);
        }
        arc(x,y,rx,ry,0,PI,4*s*k,abyss);
        arc(x,y,rx+2*s,ry+2*s,PI,.1,2*s*k,rose);
        for(let j=0;j<3;j++) {
          const b=(turn*.62+j*PI/3)%PI;
          glint(x+cos(b)*rx,y+sin(b)*ry,s*(j?4:7)*sin(b)*k,rose);
        }
        // Threads along the two edges make the downward pull visible.
        if(u>latch)for(const side of sides)for(let i=0;i<5;i++) {
          const f=(a*1.64+i/5)%1;
          const X=x+side*s*(18+8*sin(PI*f+i*.36));
          const Y=y-s*(1-f)*(17+3*i);
          const width=k*s*(1-abs(2*f-1))*bell(u,latch,.83);
          streak(X+side*s*3,Y-10*s,X,Y,width*1.7,i%2?rose:C.violet);
        }
        if(u>latch && u<hit) {
          const heat=bell(u,latch,hit);
          glow(x,y,31*s,rose[2],.67*heat);
          streak(x-25*s,y,x+26*s,y,2.3*s*heat,rose);
        }
      }
    }
    if(front && u>=hit) {
      const f=seg(u,hit,.86);
      flare(u-hit,.16,abyss,x,y,16*s);
      for(const m of sides) {
        const X=x+m*31*(1-f)*s;
        glint(X,y,6*s*(1-f),ivory);
        streak(X,y,x,y,2*s*(1-f),abyss);
      }
    }
  }

  // The handle grows up out of Reaper's frame. The staff, ruby socket, silver
  // edge and inlay share the same pivot. Only the scythe's swing is mirrored.
  function reap(from,to,u,w,s) {
    if(u>=hit)return;
    const mx=sign(to.x-from.x)||1,my=w?1:-1;
    const k=rise(u,0,.13), forged=rise(u,.035,.165);
    const swing=seg(u,.16,latch)**2;
    const pull=dive(from,to,u,w);
    const theta=1.38+.22*k-.56*swing+mx*my*pull.tilt;
    const co=cos(theta),si=sin(theta);
    const distance=abs(to.x-from.x);
    // A longer reach vaults over the middle ally before descending.
    const travel=(distance-50*s)*smooth(seg(u,.09,latch));
    // Keep the inside of the hook seated on the card throughout the fall.
    // Converge on the rim in world space so the shrinking edge stays on
    // the pixel grid. The upper seat's haft passes in front of the lip.
    const sink=seg(u,.418,hit)**1.7;
    const x=lerp(from.x+mx*travel+pull.dx,to.x,sink);
    const y=lerp(from.y+my*(13*k*(1-swing)+travel*.45*bell(u,.09,latch))+pull.dy,pull.lip,sink);
    s*=1-sink;
    const p=(l,h=0)=>[x+mx*s*(l*co+h*si),y+my*s*(l*si-h*co)];
    const h=51*k, b=(l,v)=>p(h+l*forged,v*forged);
    dim(1-seg(u,.55,hit),()=>{
      if(travel>1 && u<.40) {
        const fade=1-seg(u,latch,.40);
        streak(from.x,from.y+10*my,x,y,2.2*fade,rose);
        glint(x,y,6*fade,ivory);
      }
      // The receding edge leaves a red and silver fan behind the leading tip.
      if(swing>.025 && u<.38) {
        const n=mx*my;
        const a=mx===1?0:PI;
        const head=a+n*(theta-1.27);
        const fan=1-seg(u,latch,.38);
        arc(x,y,59*s,59*s,head+n*(.25+.83*swing)*fan,head,13*s*fan,rose);
        arc(x,y,63*s,63*s,head+n*(.1+.56*swing)*fan,head,4*s*fan,ivory);
      }
      line(...p(-8*k),...p(h+5),ivory[0],6*s);
      line(...p(-6*k),...p(h+4),ivory[1],4*s);
      line(...p(-5*k,1),...p(h+3,1),ivory[3],s);
      for(const i of [-4,1,8,13,35,41,44]){
        if(i>h-4)continue;
        line(...p(i,-2),...p(i+1,2),C.gold[2],2*s);
        dot(...p(i+1,2),C.gold[4]);
      }
      if(forged>0){
        glow(...b(-6,21),36*s,rose[2],.77);
        fill(b,ivory[0],-5,-14,5,-18,1,-8,10,1,13,17,7,29,-4,40,-19,48,-39,52,-26,44,-15,35,-9,24,-9,13,-12,6,-6,5);
        fill(b,ivory[2],-3,-12,3,-15,0,-7,8,2,11,16,5,28,-5,38,-19,47,-36,51,-19,39,-9,27,-6,14,-9,8);
        fill(b,ivory[3],5,1,9,17,3,27,-6,36,-19,45,-35,51,-17,37,-7,20);
        fill(b,ivory[4],-5,11,-3,19,-10,32,-22,43,-35,51,-17,36,-8,23);
        fill(b,rose[2],5,4,6,17,0,26,-11,37,-1,20);
        line(...b(6,11),...b(2,20),rose[3],s);
        fill(b,C.gold[1],-12,0,-2,-7,10,0,-2,7);
        fill(b,C.gold[3],-10,0,-2,-6,8,0,-2,5);
        fill(b,rose[1],-8,0,-1,-4,5,0,-1,4);
        glint(...b(-1,0),6*s,rose);
        glint(...b(-37,51),9*s*bell(u,.06,.37),ivory);
      }
    });
  }
  // Bright core returns first. The two smaller spirits take longer paths.
  function souls(from,to,u,w,K,s) {
    if(u<hit)return;
    for(let i=2;i>=0;i--){
      const t=seg(u,hit+.018*i,.948+.024*i);
      if(t<=0||t>=1)continue;
      const pos=q=>[lerp(to.x,from.x,q),lerp(to.y,from.y,q)+(w?1:-1)*(18+i*11)*s*sin(q*PI)];
      for(let j=7;j>=1;j--) {
        const q=max(0,t-j*.033);
        const r=(8-j)*s*(i?.25:.55);
        oval(...pos(q),r,r,K[j>4?1:j>2?2:3]);
      }
      glint(...pos(t),(i?4:10)*s,K);
      if(!i) {
        const [x,y]=pos(t),k=s*bell(t,0,1)**.5;
        glow(x,y,k*32,K[2],.92);
        oval(x,y,8*k,8*k,K[1]);
        oval(x,y,7*k,7*k,K[3]);
        oval(x,y,5*k,5*k,ivory[4]);
        for(const side of sides) {
          const a=side*PI*.5+t*5;
          arc(x,y,12*k,12*k,a-2.46,a,3*k,ivory);
        }
      }
    }
    flare(u-.89,.11,K,from.x,from.y,17*s);
  }
  // Other offerings are taken by their owner. Share the exact same contact
  // surface between the unmodified card printer and the two pixel layers.
  const offeringInk={xGlutton:C.fire,xDiver:C.sky,xOcto:C.coral,xAshMother:C.moon,b3:C.fire};
  function offeringPose(id,from,to,u,w) {
    const s=to.s,d=w?1:-1,m=sign(from.x-to.x)||1;
    const grip=smooth(seg(u,.21,.38)),take=seg(u,.32,hit),release=seg(u,hit,.84);
    const k=rise(u,0,.24)*(1-release**2);
    let x=to.x,y=to.y,tilt=0,edge;
    switch(id) {
      case 'xGlutton':
        y+=d*s*(11*grip+2*bell(take,0,1));
        tilt=.065*sin(24*take)*bell(take,0,1);
        edge=35+3*bell(take,0,.6)-35*take**4;
        break;
      case 'xDiver':
        x+=s*2*sin(2*PI*take);
        y+=d*s*(7*grip+7*rise(take,0,.86));
        tilt=-m*d*.11*sin(take*PI);
        edge=42*(1-take**3);
        break;
      case 'xOcto':
        x+=m*s*14*take**2;
        y+=d*s*(9*grip+5*bell(take,0,1)+6*take);
        tilt=m*d*(.12*bell(take,0,.65)-.73*take**3);
        break;
      case 'xAshMother':
        y+=s*d*(9*grip+7*take);
        edge=28*(1-take**1.8);
        break;
      case 'b3':
        edge=-34+68*take;
        break;
    }
    return {id,from,to,u,x,y,s,m,d,tilt,edge,k,take,release,K:offeringInk[id]};
  }
  function offeringCard(g,id,from,to,u,w,draw) {
    if(u>=hit)return;
    if(u<.21 || !offeringInk[id])return draw();
    const {x,y,s,d,tilt,edge}=offeringPose(id,from,to,u,w);
    g.save();
    g.translate(x,y);
    g.beginPath();
    if(id==='xGlutton')g.rect(-34*s,-edge*s,68*s,2*edge*s);
    if(id==='xDiver')g.arc(0,0,edge*s,0,2*PI);
    if(id==='xAshMother')g.rect(-edge*s,-36*s,edge*2*s,72*s);
    if(id==='b3')g.rect(-31*s,d*edge*s,62*s,d*(36-edge)*s);
    if(id==='xOcto')g.arc(0,0,(43-27*seg(u,.605,hit))*s,0,2*PI);
    g.clip();
    g.rotate(tilt);
    g.translate(-to.x,-to.y);
    draw();
    g.restore();
  }

  // A pair of plated jaws. The cutting teeth interlock, then the plates
  // recoil and expose the hot metal spat out between them.
  function devour({x,y,u,s,d,edge,k,release,K},front) {
    const gap=(edge+release*8)*s;
    if(!front) {
      glow(x,y,76*s,K[2],k);
      oval(x,y,29*k*s,(12+edge)*s,K[0]);
      for(let i=0;i<18;i++) {
        const f=seg(u,h1(i)*.34,.59);
        if(f===0||f===1)continue;
        const a=i*2.4,r=s*(60-41*f);
        streak(x+cos(a)*(r+8),y+sin(a)*(r+8),x+cos(a)*r,y+sin(a)*r,1.7*sin(f*PI)*s,K);
      }
      return;
    }
    for(const side of sides) {
      const p=(l,h)=>[x+l*k*s,y+side*(gap+h*k*s)];
      // Faceted obsidian ridges shaded by the heat of the mouth.
      fill(p,ivory[0],-30,-1,-36,7,-29,6,-32,18,-17,13,-8,19,0,15,15,19,23,13,34,16,28,8,36,4,28,-1);
      for(let j=-2;j<=2;j++) {
        const l=j*12,a=abs(j)*3;
        fill(p,ivory[1],l-6,1,l+6,1,l+4,11,l-5,16-a);
        fill(p,ivory[2],l-5,3,l-1,3,l-4,14-a);
        line(...p(l+4,9),...p(l-4,15-a),C.bone[2],s);
        line(...p(l+5,1),...p(l+4,8),K[2],s);
      }
      line(...p(-29,0),...p(29,0),K[1],6*k*s);
      line(...p(-28,0),...p(28,0),K[3],3*k*s);
      for(let j=-3;j<=3;j++) {
        const l=j*8+side*2, h=abs(j)===2?14:8+(j%2)*2;
        fill(p,K[0],l-5,1,l+5,1,l+1,-h);
        fill(p,C.bone[2],l-4,0,l+4,0,l+1,-h+2);
        fill(p,C.bone[4],l-3,0,l,0,l+1,-h+2);
        if(abs(j)===2)glint(...p(l+1,-h),8*s*bell(u,.15,.53),K);
      }
      if(side===d)for(const a of sides) {
        fill(p,C.ink[0],a*5,7,a*18,14,a*14,7);
        line(...p(a*8,8),...p(a*16,12),K[3],2*s);
        glint(...p(a*12,10),5*s*bell(u,.13,hit),K);
      }
      sparks(u-hit,x,y,K,side,.1,18,183*s,15+side);
    }
    if(u>=hit)streak(x-40*s,y,x+40*s,y,9*s*(1-release),K);
    flare(u-hit,.14,C.gold,x,y,23*s);
  }

  // Brass pressure collar, blue glass and a bubble of shrinking air. The
  // collar stays at full size for a beat as the glass snaps inwards.
  function soundings({x,y,s,u,k,take,edge,d,K},front) {
    const R=39*k*s,r=edge*s*rise(u,0,.26);
    if(!front) {
      glow(x,y,76*s,K[2],k);
      oval(x,y,R+4*s,R+4*s,C.water[0]);
      oval(x,y,R,R,k>.5?K[1]:K[0]);
      for(let i=0;i<7;i++) {
        const t=(i/7+u*1.45)%1;
        const X=x+(i%2?1:-1)*(27+7*sin(t*PI+i))*s;
        const Y=y+(t-.5)*69*s*d;
        oval(X,Y,s*(1+i%4),s*(1+i%4),K[3],1);
      }
    } else {
      const B=C.gold;
      if(k>.08) {
        for(const [delta,j,thick] of [[5,0,8],[4,2,5],[2,1,3],[1,3,1]]) {
          oval(x,y,R+delta*k*s,R+delta*k*s,B[j],thick*k*s);
        }
        for(let i=0;i<12;i++) {
          const a=i*PI/6+.5*take;
          const X=x+cos(a)*(R+2*s),Y=y+sin(a)*(R+2*s);
          oval(X,Y,2*s,2*s,B[0]);dot(X,Y-1,B[4]);
        }
      }
      if(r>0) {
        dim(.16*rise(u,0,.28),()=>oval(x,y,r,r,K[2]));
        oval(x,y,r,r,C.water[3],1);
        for(const a of [.2,3.38]) {
          arc(x,y,r,r,a-.2,a+1.03,4*k*s,K);
          glint(x+cos(a+.76)*r,y+sin(a+.76)*r,7*s*bell(u,.12,hit),C.water);
        }
        if(u>.27)for(let i=0;i<4;i++) {
          const a=i*PI/2+take*.5;
          streak(x+cos(a)*R,y+sin(a)*R,x+cos(a)*r,y+sin(a)*r,s*2,C.water);
        }
      }
      flare(u-hit,.15,K,x,y,24*s);
      for(let i=0;i<14;i++) {
        const a=i*2.4,f=seg(u,hit,.82+h1(i)*.17);
        if(!f||f===1)continue;
        const t=rise(f,0,1)*s*(24+38*h1(i,3));
        const X=x+t*cos(a),Y=y+t*sin(a)-s*f*9;
        oval(X,Y,s*(2+i%4)*(1-f),s*(2+i%4)*(1-f),K[3],1);
        dot(X,Y,K[4]);
      }
    }
  }

  // Suckers face the camera as the arms wind tight. The last turn
  // drags the whole card towards the Octopus under a splash of ink.
  const inkWash=['#08051b','#251247','#5426a3','#bd73ff','#fff0f7'];
  function embrace({x,y,s,u,k,d,take,tilt,from,K},front) {
    const reach=rise(u,.04,.41), grip=smooth(seg(u,.28,.56));
    if(!front) {
      glow(x,y,61*s,K[2],k);
      // A long arm leads from the caster to the back of the victim.
      let X=from.x,Y=from.y;
      for(let i=1;i<=22;i++){
        const a=i/22*rise(u,0,.3);
        const nx=lerp(from.x,x,a),ny=lerp(from.y,y,a)+d*s*22*sin(a*PI);
        line(X,Y,nx,ny,K[0],9*k*s);
        line(X,Y,nx,ny,K[2],6*k*s);
        line(X,Y-d*s,nx,ny-d*s,K[3],2*k*s);
        X=nx;Y=ny;
      }
    }
    if(u>.06 && k>.04)for(const side of sides) {
      const p=axis(x,y,tilt,k*s);
      // Start from opposite corners. The last few segments turn back on
      // themselves so the suckers trace a reverse curl at each tip.
      const points=[];
      for(let i=0;i<=34;i++) {
        const q=i/34*reach,t=q*4.7-.82+grip*.94;
        const r=(front?30-11*grip:39)*(1-.49*q**4);
        const X=side*(r*cos(t)+11*(front?1-grip:1));
        const Y=d*side*((front?19:35)*sin(t)+6);
        const [cx,cy]=p(X,Y);
        points.push([cx,cy,(1.5+(front?6:4)*(1-q))*k*s]);
      }
      for(const [z,offset,col] of [[1.15,0,K[0]],[.93,0,K[1]],[.76,-.18,K[2]],[.25,-.56,K[3]]]) {
        for(const [a,b,r] of points)oval(a,b+offset*r,r*z,r*z,col);
      }
      if(front)for(let i=2;i<=31;i+=4) {
        const [a,b,r]=points[i];
        oval(a,b+.3*r,.52*r,.41*r,K[4]);
        oval(a,b+.3*r,.29*r,.26*r,K[1]);
      }
    }
    if(!front||u<.49)return;
    const f=seg(u,.49,hit)**2.25;
    for(let i=0;i<19;i++) {
      const a=i*2.4,R=(12+15*h1(i))*s;
      const q=rise(u,hit,.84),r=s*(13+10*h1(i,4))*f*(1-q);
      if(r<.4)continue;
      const X=x+cos(a)*R*(.61+q*1.6),Y=y+sin(a)*R*(.68+q*1.5);
      oval(X,Y,r,r,inkWash[i%3?0:1]);
      if(i%3===0)arc(X,Y,r,r,a-.7,a+.7,2*k*s,inkWash);
    }
    for(const side of sides) {
      const a=side*PI*.5+take*3;
      arc(x,y,k*29*s,k*25*s,a-2.3*f,a,4*f*s,inkWash);
    }
    flare(u-hit,.18,inkWash,x,y,16*s);
  }

  // Two pale wolves spring out of the smoke and bite in unison. Both
  // muzzles meet the moving cut edge without stretching the card.
  function pack({x,y,s,d,u,k,edge,take,release,K},front) {
    if(!front) {
      glow(x,y,72*s,C.coral[2],k);
      for(let i=0;i<19;i++) {
        const q=(i*.12+u*1.8)%1;
        const X=x+(i%2?1:-1)*s*(21+17*q),Y=y+(q-.5)*75*d*s;
        const r=(2+8*sin(q*PI))*s*k;
        oval(X,Y,r,r,K[1]);oval(X,Y-2,r*.74,r*.68,K[2]);
      }
      return;
    }
    for(const side of sides) {
      const snout=x+side*s*(edge+9*release);
      const p=(a,b=0)=>[snout+side*k*s*a,y+k*s*(b-d*(7-9*take))];
      const hot=C.coral;
      fill(p,K[0],0,1,8,-6,10,-12,16,-11,22,-26,26,-11,35,-17,30,-4,37,-2,27,5,34,9,20,11,16,17,10,9,2,7);
      fill(p,K[2],1,1,9,-5,12,-11,17,-9,22,-23,23,-8,32,-14,26,-1,33,-1,23,6,30,8,17,9,15,15,11,6);
      fill(p,K[3],1,1,12,-9,13,-4,17,-6,17,-1,23,-3,16,3,19,6,8,3);
      fill(p,K[4],2,1,12,-8,7,0,15,1,7,3);
      fill(p,K[1],18,-8,22,-19,21,-7);
      fill(p,K[0],8,-3,17,-6,13,-1);
      line(...p(9,-3),...p(15,-5),hot[3],1.6*s);
      glint(...p(12,-4),6*s*bell(u,.1,.78),hot);
      fill(p,K[0],0,0,4,0,2,3);
      const open=7*bell(u,.17,hit);
      fill(p,K[0],3,3,12,4,17,8,6,12+open);
      fill(p,K[3],5,6+open,15,5,19,10,12,8,6,10+open);
      fill(p,K[4],4,3,7,3,5,7);
      if(take>0&&take<1) {
        streak(snout,y-33*s,snout,y+33*s,4*s*bell(u,.32,hit),hot);
        scatter(u-.32,.37,hot,snout,y,{shape:'ember',n:17,h:49,dx:side,speed:73,seed:4+side});
      }
      sparks(u-hit,x,y,hot,side,d,14,147*s,8+side);
    }
    flare(u-hit,.16,C.coral,x,y,22*s);
  }

  // Ashwalker's red paper lantern sweeps out on its bail. A travelling
  // wick consumes the card from the far end, feeding the lamp as it goes.
  function lantern({x,y,s,m,d,u,edge,take,from,K},front) {
    const f=smooth(seg(u,.02,.31))*(1-smooth(seg(u,hit,.94)));
    const X=lerp(from.x,x,f),Y=y+d*(31*f+21*sin(f*PI))*s;
    const k=s*rise(u,0,.14)*(1-seg(u,.9,1)**2);
    if(!front) {
      glow(X,Y,48*k,K[2],.87);
      glow(x,y+d*s*edge,42*s,K[2],bell(u,.32,hit));
      return;
    }
    const red=C.red,B=C.gold;
    if(u>.32&&u<hit) {
      for(let i=-12;i<=12;i++) {
        const a=x+2*i*s,b=y+edge*d*s,l=s*(4+10*h1(i,9)+5*sin(44*u+i));
        line(a,b,a+sin(32*u+i)*s,b+d*l,K[1],3*s);
        line(a,b,a,b+d*l*.7,K[2],2*s);
        line(a,b,a,b+d*l*.38,K[3],2*s);
        dot(a,b,K[4]);
      }
      for(let i=0;i<22;i++){
        const t=(take*1.8+i*.14)%1, a=x+(h1(i)-.5)*s*46*(1-t);
        const b=y+d*s*lerp(edge,31,t);
        line(a,b,a+sin(5*t+i)*2,b-3*d*s,K[i%2?2:4]);
      }
      streak(x-24*s,y+d*edge*s,x+24*s,y+d*edge*s,3*s,B);
    }
    const p=axis(X,Y,m*(.66*sin(2*PI*f)-.19*sin(take*PI)),k);
    const r=11*k;
    oval(...p(0,-15),6*k,6*k,B[1],2*s);
    line(...p(0,12),...p(1,21),red[2],2*k);
    oval(...p(1,17),2*k,2*k,B[3]);
    oval(X,Y,r+2,14*k,red[0]);
    oval(X,Y,r,13*k,red[1]);
    oval(X,Y,r-1,11*k,red[2]);
    oval(X,Y,7*k,11*k,K[2]);
    oval(X,Y,(2+take*4)*k,9*k,K[3]);
    for(const j of [-8,-4,0,4,8]) {
      line(...p(-9,j),...p(9,j),red[1],k);
      line(...p(-5,j+1),...p(4,j+1),K[3],k);
    }
    for(const a of sides) {
      line(...p(-7,a*12),...p(7,a*12),B[0],5*k);
      line(...p(-6,a*12),...p(6,a*12),B[2],3*k);
      line(...p(-5,a*12-1),...p(1,a*12-1),B[4],k);
    }
    glow(X,Y,29*k,K[2],.39+.4*take);
    flare(u-hit,.16,K,X,Y,21*s);
    scatter(u-hit,.32,K,X,Y,{shape:'ember',n:16,dy:d,spread:4,speed:112});
  }

  // What travels home depends on what took the ally. Keep the centre of
  // the receiving card clear in time for the actual stat change.
  function returnGift({id,x,y,s,u,from,d,K}) {
    if(u<hit)return;
    const glutton=id==='xGlutton',wolf=id==='xAshMother',ink=id==='xOcto';
    const B=glutton?C.gold:ink?inkWash:wolf?C.coral:K;
    flare(u-.91,.09,B,from.x,from.y,17*s);
    if(id==='b3'||u>=.94)return;
    const n=glutton?5:wolf?2:1;
    for(let i=n-1;i>=0;i--) {
      const t=seg(u,hit+i*.009,.94),a=smooth(t);
      const point=q=>[lerp(x,from.x,q),lerp(y,from.y,q)+d*(wolf&&i?-13:18+i*7)*s*sin(PI*q)];
      const [X,Y]=point(a),r=(i?4:ink?9:7)*s*bell(t,0,1)**.5;
      if(r<.3)continue;
      for(let j=7;j>0;j--) {
        const q=max(0,a-j*.043),size=r*(8-j)*.091;
        oval(...point(q),size,size,B[j>4?1:j>2?2:3]);
      }
      glow(X,Y,4*r,B[2],.82);
      if(glutton) {
        const p=axis(X,Y,i+a*7,r);
        fill(p,C.gold[0],-1,0,0,-1,1,0,0,1);
        fill(p,C.gold[2],-.85,0,0,-.8,.85,0,0,.8);
        fill(p,C.gold[4],-.85,0,0,-.8,0,.3);
      } else {
        oval(X,Y,r,r,B[1]);
        oval(X,Y-.12*r,r*.82,r*.82,ink?B[2]:B[3]);
        oval(X-.3*r,Y-.31*r,r*.4,r*.36,ivory[4]);
        if(ink||wolf)arc(X,Y,r*1.37,r*1.37,a*5,a*5+3,r*.64,ink?C.coral:ivory);
        else glint(X,Y,1.5*r,B);
      }
    }
  }
  function offeringEffect(id,from,to,u,w,front) {
    if(!offeringInk[id])return;
    const q=offeringPose(id,from,to,u,w);
    const visible=id==='b3'?min(1,rise(u,0,.1),seg(u,1,.92)):min(1,q.k*1.6);
    if(visible>0)dim(visible,()=>{
      switch(id) {
        case 'xGlutton':devour(q,front);break;
        case 'xDiver':soundings(q,front);break;
        case 'xOcto':embrace(q,front);break;
        case 'xAshMother':pack(q,front);break;
        case 'b3':lantern(q,front);break;
      }
    });
    if(front)returnGift(q);
  }
  function sacrifice(id,from,to,u,w) {
    if(u<=0||u>=1)return;
    if(id!=='xReaper')return offeringEffect(id,from,to,u,w,true);
    const s=from.s||1,K=rose;
    if(w)vortex(to,u,w,true);
    reap(from,to,u,w,s);
    if(u>=latch && u<.45) {
      const f=seg(u,latch,.45);
      flare(f,1,ivory,to.x,to.y-9*s,17*s);
      for(const m of sides)sparks(f*.37,to.x,to.y-9*s,K,m,-1,8,132*s,m+6);
    }
    if(!w)vortex(to,u,w,true);
    souls(from,{x:to.x,y:to.y+(w?34:22)*s},u,w,K,s);
  }

  // Local coordinates point into the open felt. The head, grip and streamers
  // share one socket. On contact the inner bevel passes through the target.
  const dusk=['#100c23','#35234b','#8059a3','#d2b9f7','#fff9f6'];
  function moonBlade(to,u,m,d,s) {
    const {x,y}=to, t=u-hit;
    const forge=rise(u,.035,.316),wind=smooth(seg(u,.13,.48));
    const strike=seg(u,.49,hit)**2.65, release=rise(u,.723,.895);
    const phase=1-seg(u,.74,.874);
    const here=(a,b)=>[x+s*m*a,y+s*d*b];
    // Pull the weapon back into a readable silhouette. The short hold is
    // entirely local to the scythe. Neither the table clock nor input freezes.
    function pose(pull,cut,through) {
      const tilt=-.18+.88*pull-.46*cut-.92*through;
      const px=30+18*pull-13*cut-41*through,py=21+32*pull-47*cut-22*through;
      const size=forge*(1+.22*pull-.07*through);
      const c=cos(tilt)*size,r=sin(tilt)*size;
      return (a,b=0)=>here(px+a*c-b*r,py+b*c+a*r);
    }
    const p=pose(wind,strike,release);
    const charge=bell(u,0,.68);
    if(charge>0) {
      dim(charge*.58,()=>oval(x,y,26*s,30*s,dusk[0]));
      glow(x,y,49*s,dusk[2],charge*.7);
      // A lunar rim contracts around the marked portrait, then parts.
      for(const side of sides) {
        const a=side*PI/2+.36*wind;
        dim(charge,()=>arc(x,y,(29-5*wind)*s,(32-3*wind)*s,a-1.33*forge,a+1.14*forge,(1+3*wind)*s,side===m?rose:dusk));
      }
      for(let i=0;i<9;i++){
        const a=i*2.4+u*.8;
        glint(...here(30*cos(a),29*sin(a)),charge*(i%3?2:5)*s,ivory);
      }
    }
    // Build the wake from earlier poses of the cutting edge. It sweeps
    // with the bevel instead of detaching from it when the swing stops.
    if(u>.46 && u<.93) {
      const edge=q=>[q(-56,38),q(-49,20),q(-37,9),q(-22,2),q(-6,4)];
      const head=edge(p);
      const fade=seg(u,.47,.64)*(1-seg(u,.755,.93));
      for(const [lag,col] of [[.17,rose[1]],[.11,rose[2]],[.07,rose[3]],[.03,ivory[4]]]) {
        const v=u-lag;
        const old=pose(1,seg(v,.49,hit)**2.65,rise(v,.723,.895));
        dim(fade*.78,()=>polygon(head.concat(edge(old).reverse()),col));
      }
    }
    if(forge>0 && phase>0)dim(phase,()=>{
      // Two trailing strips turn a beat after the staff.
      for(const j of [1,-1]) {
        const q=6*sin(12*u+j)+10*strike-9*release;
        fill(p,rose[j===1?1:2],4,9,17,12,26,8+q,39,13+q+j*6,30,14+q,32,18+q+j*6,24,13+q,17,18,3,13);
        line(...p(4,10),...p(17,14),rose[3],s);
      }
      line(...p(0,0),...p(0,62),dusk[0],8*s*forge);
      line(...p(0,0),...p(0,61),dusk[1],5*s*forge);
      line(...p(-2,0),...p(-2,61),ivory[2],s);
      line(...p(1,3),...p(1,60),rose[2],s);
      for(const j of [13,16,25,30,35,40,45,55,58]) {
        line(...p(-3,j-1),...p(3,j+1),C.gold[1],2*s);
        line(...p(-3,j-2),...p(2,j),C.gold[3],s);
      }
      fill(p,dusk[0],-5,59,5,59,0,72);
      fill(p,C.gold[3],-3,60,3,60,0,69);
      fill(p,rose[2],-1,61,2,61,0,66);
      glow(...p(-32,3),43*s,rose[2],.65);
      // Forged spine, recessed enamel, gold filigree and a silver cutting edge.
      fill(p,dusk[0],21,-5,10,7,-6,11,-6,6,-15,10,-13,5,-24,6,-39,14,-49,25,-57,42,-57,24,-53,12,-46,2,-35,-6,-21,-11,-9,-10,-1,-16,3,-9,10,-7,16,-12,13,-5);
      fill(p,ivory[2],17,-4,9,5,-7,6,-21,4,-35,10,-48,22,-56,38,-53,17,-46,4,-34,-5,-20,-9,-7,-8,0,-13,3,-7,11,-5);
      fill(p,dusk[1],-5,-6,-20,-8,-35,-3,-46,6,-51,16,-38,7,-23,1,-8,1);
      fill(p,rose[2],-8,-4,-24,-5,-36,0,-46,8,-32,1,-17,0);
      fill(p,ivory[3],-6,2,-22,1,-36,6,-46,12,-53,22,-56,38,-49,22,-36,10,-23,5,-9,6);
      fill(p,ivory[4],-7,4,-22,2,-38,8,-49,19,-56,38,-48,23,-37,12,-23,6,-10,6);
      line(...p(-34,-4),...p(-20,-9),ivory[4],s);
      fill(p,C.gold[2],-19,-4,-7,-8,1,-14,8,-4,17,-5,7,4,-4,13,-8,6);
      fill(p,C.gold[4],-14,-4,-6,-6,0,-10,5,-3,11,-3,4,2,-3,10,-6,4);
      fill(p,dusk[0],-10,-3,-1,-8,7,-2,-3,8);
      fill(p,rose[2],-7,-3,-1,-6,4,-2,-3,5);
      fill(p,rose[3],-7,-3,-1,-6,-3,1);
      const shine=s*bell(u,.24,.58);
      glint(...p(-2,-2),12*shine,rose);
      glint(...p(-56,39),9*shine,ivory);
      if(u>.26 && u<.49) {
        const f=seg(u,.26,.49);
        glint(...p(-8-47*f,3+31*f**3),7*s*sin(PI*f),ivory);
      }
    });
    if(t<-.04)return;
    cut(t+.014,.29,rose,x,y,99*s,38*m*d,6*s);
    shock(x,y,s,d,m,t,rose,1.38);
    if(t<0)return;
    flare(t,.13,rose,x,y,24*s);
    // Break into small, outward-moving chips. Leave the number clear.
    for(let i=0;i<17;i++){
      const age=seg(t,0,.21+.14*h1(i,2)),a=2.4*i;
      const radius=12+(25+26*h1(i,1))*rise(age,0,1);
      const [X,Y]=here(radius*cos(a),radius*sin(a)*.78);
      const j=axis(X,Y,a+6*age,s*(1-age));
      if(age<.93)fill(j,i%2?rose[3]:ivory[4],-6,0,0,-2,3,0,-2,1);
    }
    for(const side of sides)sparks(t,x,y,rose,side,d,11,159*s,side+9);
  }

  // Below the cards: the light is tied to the defender's side of the pot.
  // The moon closes over its corona as the scythe is drawn back, then the
  // two halves shear apart on the very same frame as the HP change.
  function eclipse(x,y,m,d,u,s) {
    const open=rise(u,0,.34), close=rise(u,.48,hit);
    const breakUp=rise(u,hit,.94);
    const k=open*(1-breakUp),r=(33+6*open-11*close)*s;
    const X=x+20*m*s, Y=y+d*s*(51+6*open-9*close);
    if(k<=0)return;
    glow(X,Y,112*s,rose[2],.9*k);
    dim(min(1,open*1.8)*(1-breakUp),()=>{
      for(let i=0;i<31;i++){
        const a=2.4*i+.53*u, side=sin(a);
        const reach=(1+.48*h1(i,3)+.28*sin(i+11*u))*r;
        const px=X+cos(a)*reach,py=Y+side*reach;
        streak(px,py,X+cos(a)*(r-3),Y+side*(r-3),s*(i%4?1:3),i%5?rose:dusk);
      }
      oval(X,Y,r+3,r+3,rose[1]);
      oval(X,Y,r+2,r+2,rose[2]);
      oval(X,Y,r,r,rose[3]);
      oval(X,Y,r-2,r-2,rose[4]);
      const shade=(1-open)*r*.9+3*s;
      oval(X+shade*m,Y+3*s*d,r-3,r-3,dusk[0]);
      // Light on the rims, darker terraces in the shadow.
      for(const j of sides){
        const a=j*PI*.5+u*1.55;
        arc(X,Y,r+4,r+4,a-2,a+.46,5*s,j>0?rose:ivory);
        arc(X,Y,r+11,r+4,a-.7,a+.92,1.8*s,rose);
      }
      for(let i=0;i<15;i++){
        const a=i*2.4-u*.36,radius=r*(.37+.54*h1(i,7));
        dot(X+cos(a)*radius,Y+sin(a)*radius,dusk[i%3?2:3]);
      }
    });
    for(let j=0;j<23;j++){
      const a=j*2.4+u, dist=(r+5+34*h1(j,2))*(1-.3*close)+53*breakUp;
      const X1=X+dist*cos(a),Y1=Y+dist*.86*sin(a);
      glint(X1,Y1,s*(j%4?2:5)*bell(u,.08*h1(j,3),.97),j%3?rose:ivory);
    }
    if(u>hit) {
      const t=seg(u,hit,1);
      for(const j of sides){
        const a=(j>0?0:PI)+m*d*.8;
        arc(X+j*30*s*breakUp,Y-d*m*j*16*s*breakUp,r,r,a-1.1+t,a+1.3,9*s*(1-t),rose);
      }
    }
  }

  function under(id,from,to,u,w,m,offering) {
    if(u<=0 || u>=1)return;
    const {x,y}=to,d=offering?(w?1:-1):(w?-1:1),s=to.s||1;
    const K=inks[id]||rose;
    if(!offering&&!inks[id])return;
    const a=rise(u,0,.26)*(1-seg(u,.68,1)),burst=rise(u,hit,1);
    if(id==='xReaper'&&offering)vortex(to,u,w,false);
    else if(id==='xReaper')eclipse(x,y,m,d,u,s);
    else if(offering)offeringEffect(id,from,to,u,w,false);
    else if(id==='xKnight') {
      // Gather charge between two broken arcs before the sword discharges.
      const q=seg(u,.09,hit),reach=s*(36+55*q-27*burst);
      glow(x,y+d*34*s,88*s,K[2],a);
      dim(a,()=>{
        for(const side of sides) {
          const X=x+side*s*(43-12*burst),Y=y+reach*d;
          const b=side*PI/2+u;
          arc(x,y+19*s*d,39*s,27*s,b-2.45*q,b+.17,6*s,K);
          fork(X,Y,x+side*7*s,y+6*d*s,u,K,s*(5+8*q),side+4);
          if(u>.45)fork(X,Y,x+side*47*s,y+d*29*s,u,C.storm,10*s,side+7);
          glint(X,Y,(4+6*q)*s,K);
        }
      });
    } else if(id==='xHaru'||id==='xSable') {
      // Blossom petals and torn shadows roll off the outside of the draw.
      const q=seg(u,.07,.78), bloom=id==='xHaru';
      glow(x,y+18*s*d,77*s,K[2],a);
      dim(a,()=>{
        for(let i=0;i<19;i++) {
          const angle=i*2.4+q*m*2.5, radius=26+21*h1(i,6)+burst*27;
          const X=x+cos(angle)*radius*s, Y=y+d*s*(23+radius*sin(angle)+17*burst);
          const p=axis(X,Y,angle+u*6,s*(.56+h1(i,8)*.61));
          if(bloom) {
            fill(p,rose[i%3?2:3],-5,0,1,-3,5,-2,4,0,5,2,1,3);
            line(...p(-4),...p(2),i%3?rose[3]:ivory[4]);
          } else fill(p,K[i%2?1:3],-8,1,0,-2,6,0,0,1);
        }
        const b=m*(q*4-1);
        arc(x,y+11*s*d,48*s,43*s,b-3.4*m,b,8*s,K);
      });
    } else if(id==='xSix') {
      const blast=seg(u,.63,1),r=s*(31+8*a+22*burst);
      glow(x,y,s*92,K[2],a);
      dim(a,()=>{
        for(let j=0;j<6;j++) {
          const b=j*PI/3+.64*rise(u,0,.5);
          arc(x,y,r,r,b,b+.73,5*s,K);
          const p=axis(x,y,b+.36,r/38);
          fill(p,K[3],31,0,41,-3,48,0,41,3);
          if(blast>0) {
            streak(...p(31),...p(64-13*blast),5*(1-blast)*s,C.fire);
            glint(...p(45),9*(1-blast)*s,K);
          }
        }
      });
    } else {
      const R=s*(26+7*a+22*burst);
      const cy=y+d*s*16;
      glow(x,cy,77*s,K[2],a);
      for(let i=0;i<14;i++) {
        const b=i*2.4+u*.37, c=cos(b), h=sin(b);
        const j=R*(1.1+.62*h1(i,2)-.33*seg(u,.17,hit));
        streak(x+c*j,cy+h*j,x+c*R*.66,cy+h*R*.66,a*(i%3?1:2.5),K);
      }
      for(const side of sides) {
        const b=side*PI/2+d*u*1.8;
        arc(x,cy,R,R,b-2.2*a,b,5*s*a,K);
      }
    }
  }

  // A sharp directional flash, a short hold and receding slivers. Keep the
  // centre open after the first few frames for the actual damage or BREAK.
  function shock(x,y,s,d,m,t,K,weight) {
    if(t<0||t>=.35)return;
    const r=s*weight,h=1-seg(t,.01,.175),spread=rise(t,0,.3);
    if(h>0) {
      glow(x,y,68*r,K[3],h);
      for(let i=0;i<9;i++){
        const p=axis(x,y,m*d*.72+i*PI*2/9,r);
        const reach=(i===0?59:15+h1(i,1)*26)*h;
        fill(p,K[i%2?3:4],1,4*h,reach,0,2,-5*h);
      }
    }
    for(let i=0;i<14;i++) {
      const a=2.4*i+.72*m*d, k=h1(i,1);
      const p=axis(x,y,a,r),head=13+(19+20*k)*spread;
      const tail=head-(1-spread)*(15+9*k);
      streak(...p(tail),...p(head),2.6*(1-spread)*s,K);
    }
    if(weight>=1)for(const j of sides) {
      const a=j*PI/2+.52*m*d, radius=r*(10+34*spread);
      arc(x,y,radius,radius*.8,a-1.6*(1-spread),a+.87,5*s*(1-spread),K);
    }
  }

  const inks={
    xReaper:rose, xSun:C.fire, xGrinder:C.coral, xWhaler:C.water, xSable:C.violet,
    xKnight:C.sky, xAsOne:C.gold, xDrake:C.fire, xHaru:rose, xInk:C.violet,
    xShroud:C.ice, xRival:C.red, xTailor:C.coral, xSix:C.gold,
    xTicket:C.straw,xLancer:C.red
  };
  function sword(p,s,K) {
    fill(p,C.steel[0],-23,-2,-9,-2,-11,-8,-5,-6,-4,-4,9,-4,19,0,9,4,-4,4,-5,6,-11,8,-9,2,-23,2);
    fill(p,K[2],-10,-7,-5,-4,-5,4,-10,7,-8,0);
    fill(p,C.steel[2],-5,3,-5,-3,9,-3,18,0,9,3);
    fill(p,ivory[4],-5,-3,9,-3,18,0,-5,0);
    line(...p(-20),...p(-8),K[3],2*s);
    glint(...p(-6),4*s,K);
  }
  function weapon(id,p,s,K,u,a) {
    const [x,y]=p(0);
    // A small recoil follows the snap. Keep both phases tied to the contact
    // used for HP changes and the sound of the weapon.
    const snap=seg(u,.39,hit)**3, recoil=rise(u,hit,.86);
    switch(id) {
      case 'xSun':
      case 'xGrinder': {
        const sun=id==='xSun';
        const radius=15-4*snap+6*recoil;
        const spin=u*(sun?1.1:3)+snap*(sun?.34:1.1)+recoil*.42;
        oval(x,y,(radius+1)*s,(radius+1)*s,K[0]);
        for(let i=0;i<10;i++) {
          const b=axis(x,y,.2*PI*i+spin,s);
          const r=radius+(sun?(i%2?6:12):7);
          if(sun){
            fill(b,K[1],8,-4,r,0,8,4);
            fill(b,K[3],9,-3,r-1,0,9,1);
            streak(...b(10),...b(r+snap*4),2*s,K);
          }else{
            fill(b,C.steel[0],9,-6,r,-7,r-6,4,9,6);
            fill(b,ivory[2],10,-5,r-2,-6,r-7,3,11,5);
            line(...b(r-1,-6),...b(r-6,2),ivory[4],2*s);
            if(i%2)glint(...b(r-1,-6),s*(1+5*snap),K);
          }
        }
        oval(x,y,radius*s,radius*s,K[3]);
        oval(x,y,(radius-2)*s,(radius-2)*s,sun?C.ink[0]:C.steel[1]);
        if(sun){
          const eclipse=(radius-3)*s;
          oval(x,y,eclipse,eclipse,K[2]);
          oval(x-4*s*(1-snap),y,eclipse,eclipse,K[0]);
          glint(...axis(x,y,spin*3,s)(radius),9*s,C.gold);
        }else{
          oval(x,y,7*s,7*s,K[2]);oval(x,y,4*s,4*s,C.steel[0]);
          line(...p(-3),...p(3),K[3],2*s);
        }
        glint(x,y,18*s*snap,ivory);
        break;
      }
      case 'xInk':
        for(let i=0;i<6;i++) {
          const theta=i*.59+u*5;
          arc(x,y,(16+i)*s,(11+i)*s,theta-.94,theta,(i+3)*s,C.shade);
        }
        line(...p(-23),...p(-2),C.ink[0],6*s);
        line(...p(-22,-1),...p(-1,-1),C.gold[3],s);
        fill(p,ivory[3],-4,-4,4,-7,11,-4,18,5,9,5,3,7,-4,4);
        fill(p,C.ink[1],3,-7,11,-5,18,5,6,4);
        line(...p(3,-7),...p(11,-5),K[3],s);
        line(...p(11,-5),...p(18,5),K[2],s);
        line(...p(-3,-4),...p(-3,4),C.gold[3],2*s);
        for(let i=0;i<7;i++){
          const q=p(-5-i*4,12*sin(i+u*7)),r=s*(1+i%4);
          oval(...q,r+s,r+s,K[2]);oval(...q,r,r,C.ink[0]);
        }
        break;
      case 'xWhaler': {
        // Slack links go taut as the barbs lock, kicking up spray.
        const width=4+10*rise(u,.18,.46)-6*snap;
        for(let j=0;j<5;j++) {
          const [X,Y]=p(-18-j*4,(1-snap)*4*sin(j+8*u));
          oval(X,Y,4*s,3*s,C.steel[0],2);
          oval(X,Y,3*s,(j%2?1:2)*s,C.bone[3],1);
        }
        line(...p(-18),...p(11),C.steel[0],7*s);
        line(...p(-18),...p(11),K[2],4*s);
        line(...p(-18,-1),...p(11,-1),ivory[3],s);
        for(let j=-15;j<-4;j+=4)line(...p(j,-2),...p(j+2,2),C.gold[3],2*s);
        for(const m of sides){
          fill(p,K[0],-10,width*m,1,m*5,3,m*8,22,0,-3,0);
          fill(p,K[2],-8,(width-1)*m,3,m*3,4,m*7,20,0,-2,0);
          line(...p(4,7*m),...p(21),ivory[4],2*s);
          line(...p(-9,width*m),...p(1,5*m),K[4],s);
          const spray=snap+recoil;
          for(let i=0;i<4;i++){
            const r=3*s*bell(u,.43,.87),q=p(14-i*6,(6+spray*(7+i))*m);
            oval(...q,r,r,K[3]);dot(...q,K[4]);
          }
        }
        streak(...p(-6),...p(23),3*s,C.sky);
        break;
      }
      case 'xHaru': {
        // Blossom petals spiral away from the guard as the katana clears.
        const unfurl=rise(u,.12,.46);
        for(let i=0;i<10;i++) {
          const angle=i*2.4+u*4+snap*.68;
          const radius=9+(i%3+3)*unfurl+10*snap+4*recoil;
          const b=axis(...p(-7+radius*cos(angle),radius*sin(angle)*.76),angle+u*3,s);
          fill(b,rose[1],-5,0,-1,-3,4,-2,3,0,4,2,0,3);
          fill(b,rose[3],-4,0,0,-2,4,-2,2,0,4,2,0,2);
          line(...b(-2),...b(2,-1),rose[4]);
        }
        fill(p,ivory[0],-33,-3,-16,-3,-15,-9,-11,-8,-11,-4,11,-4,27,-8,23,-1,12,2,-11,4,-12,9,-16,9,-17,3,-33,3);
        line(...p(-32),...p(-14),rose[2],4*s);
        for(let i=-31;i<-18;i+=4)line(...p(i,-2),...p(i+2,2),C.ink[1],2*s);
        line(...p(-14,-8),...p(-14,8),C.gold[3],3*s);
        fill(p,ivory[2],-12,-3,11,-3,26,-7,22,-1,11,1,-12,3);
        fill(p,ivory[4],-12,0,12,-1,26,-7,21,-1,12,1,-12,3);
        glint(...p(-12+32*rise(u,.24,.6),-1),8*s*bell(u,.16,.66),ivory);
        break;
      }
      case 'xSix': {
        // Cock six chambers on the victim and snap them shut together.
        const close=seg(u,.45,hit)**2;
        const radius=13-8*close+10*recoil;
        const turn=PI/3*(rise(u,.02,.32)+rise(u,.34,.55))-.3*recoil;
        const outer=(radius+8)*s;
        oval(x,y,outer,outer,C.ink[0]);
        oval(x,y,outer-s,outer-s,K[2],2*s);
        oval(x,y,outer-3*s,outer-3*s,K[1]);
        oval(x,y,outer-5*s,outer-5*s,C.steel[1]);
        for(let i=0;i<6;i++) {
          const b=axis(x,y,i*PI/3+turn,s),q=b(radius);
          const hot=rise(u,.12+i*.056,.22+i*.056);
          oval(...q,6*s,6*s,K[0]);
          oval(...q,5*s,5*s,K[2]);
          oval(...q,4*s,4*s,K[3]);
          oval(...q,3*s,3*s,K[1]);
          oval(...q,2*s,2*s,C.ink[0]);
          glint(...q,5*s*hot,C.fire);
          if(close>0)streak(...b(23+7*recoil),...q,3*s*close,C.fire);
        }
        glint(x,y,(4+16*close)*s,K);
        break;
      }
      case 'xSable':
        for(let m=-1;m<=1;m++){
          const j=m*(15-6*snap), l=(m?10:16)+9*snap;
          const b=axis(...p(0,j),a-.23*m,s);
          fill(b,K[0],-26,3,-15,-5,0,-6,l,2,2,0,-9,1);
          fill(b,K[2],-24,2,-14,-4,0,-5,l,2,-8,0);
          fill(b,K[4],-17,0,-2,-3,l,2,1,-1);
          glint(...b(l,2),s*(4+5*snap),K);
        }
        break;
      case 'xShroud':
        for(let i=-2;i<=2;i++){
          const q=i*8;
          streak(...p(-28,q+6*sin(u*13+i)),...p(5,q*.5),5*s,K);
        }
        oval(x,y,15*s,15*s,K[0]); oval(x,y,13*s,13*s,K[2]);oval(x,y-s,11*s,11*s,K[3]);
        for(const m of sides) {
          line(x+3*s*m,y,x+8*s*m,y-2*s,C.ink[0],5*s);
          line(x+4*s*m,y+6*s,x+4*s*m,y+(14+4*snap)*s,K[4],3*s);
          glint(x+6*s*m,y-s,7*s*bell(u,.31,.67),C.sky);
        }
        line(x,y+8*s,x,y+14*s,K[4],2*s);
        break;
      case 'xRival':
        for(const m of sides) {
          const tilt=m*(.25+.68*snap-.26*recoil);
          const b=axis(...p(-3,m*(13-10*snap)),a+tilt,1.21*s);
          sword(b,1.21*s,m>0?C.red:C.steel);
          glint(...b(18),6*s,C.gold);
        }
        break;
      case 'xTailor':
        for(const m of sides){
          const j=m*(2+15*(1-snap)+4*recoil);
          line(...p(8,24*m),...p(9+12*recoil,14*recoil*m),K[2],3*s);
          line(...p(7,24*m),...p(8+12*recoil,14*recoil*m),K[3],s);
          const loop=p(-14,m*6+.32*j);
          oval(...loop,8*s,7*s,K[0],4*s);
          oval(...loop,7*s,6*s,K[3],2*s);
          line(...loop,x,y,C.gold[2],3*s);
          fill(p,C.steel[1],-5,0,1,-m*5,24,-j,2,m*3);
          streak(...p(-4),...p(24,-j),3*s,ivory);
        }
        oval(x,y,4*s,4*s,K[0]);oval(x,y,3*s,3*s,C.gold[3]);
        glint(...p(8),9*s*snap,ivory);
        break;
      case 'xKnight': {
        // Forks gather at the pommel. On the thrust the charge discharges
        // outward along the two hooked edges of the guard.
        const charge=rise(u,.1,.46),spark=seg(u,.49,.86);
        for(const m of sides) {
          fork(...p(-31,m*(6+charge*14)),...p(-9),u,C.storm,7*s,m+5);
          if(spark>0)fork(...p(9),...p(-6,m*(12+14*recoil)),spark,K,7*s,m+8);
        }
        line(...p(-28),...p(-8),K[0],7*s);
        line(...p(-27),...p(-8),K[3],3*s);
        fill(p,K[0],-13,-8,1,-9,0,-6,17,-5,26,0,17,5,0,6,1,9,-13,8);
        for(const m of sides){
          fill(p,K[2],-10,0,-6,7*m,16,4*m,25,0);
          line(...p(-6,7*m),...p(16,4*m),K[4],s);
          fill(p,C.gold[1],-10,0,-19,15*m,-6,11*m,0,3*m);
          fill(p,C.gold[3],-10,m,-17,13*m,-6,9*m);
          line(...p(-16,12*m),...p(-6,9*m),K[4],s);
        }
        streak(...p(-8),...p(24),3*s,ivory);
        fill(p,C.gold[2],-17,0,-9,-9,-2,0,-9,9);
        fill(p,K[1],-14,0,-9,-6,-4,0,-9,6);
        glint(...p(-9+32*snap),s*(4+9*charge),K);
        break;
      }
      case 'xDrake':
        for(const m of sides) {
          const span=(11+11*rise(u,.1,.38)-12*snap+5*recoil)*m;
          fill(p,K[0],7,0,-2,span*.75,-17,span,-24,span*.88,-14,span*.58,-23,span*.51,-15,span*.24,-19,2*m);
          fill(p,K[1],6,0,-2,span*.7,-17,span,-13,span*.55,-21,span*.51,-13,span*.27,-18,2*m);
          streak(...p(-19,span*.91),...p(-2,span*.69),2*s,K);
          line(...p(-2,span*.69),...p(6),K[3],2*s);
          for(let j=1;j<4;j++)line(...p(-2,span*.63),...p(-16,j*.23*span),K[2],s);
        }
        fill(p,K[0],-14,0,-6,-3,-8,-8,7,-4,18,0,7,4,-8,8,-6,3);
        streak(...p(-19),...p(19),5*s,K);
        for(const m of sides)glint(...p(5,4*m),4*s,K);
        break;
      case 'xAsOne':
        for(const m of sides){
          const side=m>0?C.violet:C.gold;
          const span=(6+6*rise(u,0,.42)-9*snap)*m;
          for(let j=0;j<4;j++) {
            const q=span+j*3*m;
            streak(...p(-19+j,q+4*m),...p(16-j*5,q*.72),3*s,side);
          }
          const b=axis(...p(-4,span),a-.23*m,1.08*s);
          sword(b,1.08*s,side);
          glint(...b(16),6*s,side);
        }
        glint(...p(11),14*s*snap,ivory);
        break;
      case 'xTicket':
        for(const m of sides) {
          const tilt=.42*rise(u,.16,.5)-.34*snap+.52*recoil;
          const b=axis(...p((-8+8*snap-14*recoil)*m,(7-7*snap+6*recoil)*m),a+tilt*m,s);
          fill(b,K[0],-17,-9,17,-9,17,9,-17,9);
          fill(b,K[2],-16,-8,16,-8,16,-3,13,0,16,3,16,8,-16,8,-16,3,-13,0,-16,-3);
          fill(b,K[1],-12,-5,12,-5,12,5,-12,5);
          line(...b(-13,-6),...b(13,-6),K[4],s);
          line(...b(-13,6),...b(13,6),K[3],s);
          for(let j=-6;j<7;j+=2)dot(...b(7,j),K[3]);
          glint(...b(-3),7*s,K);
        }
        break;
      case 'xLancer':
        line(...p(-30),...p(1),C.steel[0],6*s);
        line(...p(-30),...p(1),C.gold[2],3*s);
        fill(p,K[0],-8,-8,-3,-7,25,0,-3,7,-8,8,-4,0);
        fill(p,C.steel[2],-6,-6,24,0,-6,6,1,0);
        streak(...p(-8),...p(25),3*s,ivory);
        for(let i=0;i<3;i++)for(const m of sides)
          streak(...p(-22+9*i+9*snap,(13-4*snap)*m),...p(-8+9*i+9*snap),3*s,K);
        break;
      default:sword(p,s,K);
    }
  }
  // Every Blade is staged on the victim. No caster coordinates enter the
  // strike, including when the two cards occupy opposite ends of a row.
  function blade(id,to,u,w,m) {
    if(u<=0||u>=1)return;
    const K=inks[id]||C.fire,s=to.s||1,d=w?-1:1;
    if(id==='xReaper')return moonBlade(to,u,m,d,s);
    const t=u-hit,ready=rise(u,0,.29),swing=seg(u,.395,hit)**2.45;
    const after=rise(u,.716,.89),sweep=swing+.65*after;
    const {x,y}=to;
    const simple=!inks[id];
    const fixed=['xSun','xGrinder','xTailor','xRival','xTicket','xShroud','xSix'].includes(id);
    const point=['xLancer','xKnight','xWhaler','xDrake','xAsOne'].includes(id);
    const k=fixed?0:point?.84:id==='xHaru'?.08:.55;
    const a=atan2(-d*sin(k),-m*cos(k));
    const tilt=fixed||point?0:m*d*(sweep-1)*.96;
    const offset=point?18*(1-sweep):fixed?0:11*(1-sweep);
    const lift=fixed?0:point?offset:16*(1-sweep);
    const size=s*ready*(simple?1.12:1.23+.12*bell(u,.13,hit));
    const p=axis(x+m*s*offset,y+d*s*lift,a+tilt,size);
    dim(min(1,u*9,(1-u)*7),()=>{
      if(u<.87)dim(1-seg(u,.69,.87),()=>{
        const charge=bell(u,0,.76);
        glow(x,y,33*s,K[2],charge*.86);
        if(!simple && id!=='xSix')for(const side of sides) {
          const angle=side*PI/2+.24*ready;
          arc(x,y,23*s,28*s,angle-ready,angle+ready,2.6*charge*s,K);
        }
        if(!fixed && !point && swing>.03) {
          const h=a+tilt;
          arc(x,y,28*s,26*s,h-m*d*1.55*swing,h,9*s,K);
        }
        weapon(id,p,size,K,u,a+tilt);
      });
      if(t<-.035)return;
      shock(x,y,s,d,m,t,K,simple?.76:1.06);
      if(id==='xSix') {
        oval(to.x,to.y,18*s,18*s,K[3],1);
        for(const m of sides) {
          line(to.x+m*13*s,to.y,to.x+m*24*s,to.y,K[4]);
          line(to.x,to.y+m*13*s,to.x,to.y+m*24*s,K[4]);
        }
      } else if(id==='xInk') {
        for(let i=0;i<12;i++){
          const r=rise(t,0,.21)*(11+19*h1(i,2))*s;
          const X=to.x+r*sin(i*5),Y=to.y+r*cos(i*5);
          oval(X,Y,5*s,5*s,K[2]);oval(X,Y,4*s,4*s,C.ink[1]);
        }
      } else {
        const cuts=id==='xSable'?3:id==='xRival'||id==='xTailor'?2:1;
        for(let i=0;i<cuts;i++){
          const skew=cuts===2?73*i:0,off=cuts===3?10*(i-1)*s:0;
          cut(t+.027,.28,K,to.x+off,to.y,62*s,m*d*(id==='xHaru'?10:48-skew),cuts===1?4:2.5);
        }
      }
      flare(t,.19,K,to.x,to.y,15*s);
      for(const side of sides)sparks(t,x,y,K,side,d,9,121*s,side+7);
    });
  }
  return {blade,sacrifice,under,submerge,latch};
})();
