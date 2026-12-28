'use strict';
// The table paints casts twice. The felt takes the light and shadows while
// the foreground carries the object all the way to the real stat or deck.
const TPFieldCasts = (() => {
  const {C,dim,glow,seg,out}=TPBrush;
  const {dot,rect,line,polygon,oval,glint,streak,arc}=TPFieldPixel;
  const {sparks,flare,fracture,scatter,gather}=TPFieldFX;
  const {PI,sin,cos,abs,min,max,hypot,atan2,ceil}=Math;
  const release=.18, contact=.65;
  const frost=['#08172b','#174069','#389acf','#88edff','#f3ffff'];
  const life=['#052420','#0b6151','#17bd85','#86ffb7','#faffdb'];
  const sides=[-1,1];
  const progress=u=>seg(u,release,contact);

  // Bow into the open felt. A self cast sweeps up one edge and back in.
  function path(kind,from,to,w) {
    const dx=to.x-from.x, dy=to.y-from.y, d=hypot(dx,dy);
    const dir=w?1:-1, s=from.s||1;
    if(d<1)return p=>[from.x-(16*(1-p)+15*sin(PI*p))*s,from.y+dir*(24*sin(PI*p)-12*(1-p))*s];
    const shot=kind==='damage'||kind==='shatter';
    const bow=kind==='bridge'?31:kind==='draw'?min(61,d*.27):min(32,d*.34);
    return p=>[from.x+dx*p,from.y+dy*p+(shot?0:dir*bow*4*p*(1-p))];
  }

  function thread(at,u,K) {
    const head=progress(u), tail=progress(u-.21);
    if(head<=tail)return;
    let [x,y]=at(tail);
    for(let i=1;i<=12;i++) {
      const q=i/12,[X,Y]=at(tail+q*(head-tail));
      if(i>3)line(x,y,X,Y,K[1],3);
      line(x,y,X,Y,K[i<4?2:i<8?3:4],i>8?2:1);
      if(i%3===0)dot(x+3*sin(i),y+4*cos(i),K[3]);
      x=X;y=Y;
    }
  }

  // Coordinates are rotated before rasterization so feathers and folded
  // corners keep their pixel edges even at the steepest bank.
  function local(x,y,angle,r) {
    const c=cos(angle)*r,s=sin(angle)*r;
    return (a,b=0)=>[x+a*c-b*s,y+b*c+a*s];
  }
  function wings(at,spread,lift,K) {
    if(spread<.06)return;
    for(const m of sides)for(let j=2;j>=0;j--){
      const L=8+(16-4*j)*spread, H=-lift*(1-j*.18)+3*j;
      const p=(a,b)=>at(m*a,b);
      const tip=p(L,H),heel=p(L-3*spread,H+4),root=p(6,3*j-2);
      polygon([root,p(L*.69,H*.46-2),tip,heel,p(8,j*3+4)],K[0]);
      polygon([root,p(L*.64,H*.45-1),tip,p(L-4*spread,H+3),p(8,j*3+2)],K[3-j%2]);
      line(...p(9,j*3),...tip,K[4]);
    }
  }

  // This envelope and the three fan backs are fixed motifs. No card identity
  // or deck information is sampled, even when the dealer draws.
  function letter(at,u,x,y,K) {
    const p=progress(u), t=u-contact, f=out(seg(t,0,.35));
    const [X,Y]=at(p), k=out(seg(u,0,release))*(1-seg(t,.01,.16)**2);
    if(k>.04) {
      glow(X,Y,30,K[2],.92*k);
      const q=local(X,Y,-.36*sin(p*PI),k*(1+.17*sin(PI*p)));
      wings(q,out(seg(u,.04,.22))*(1-seg(p,.8,1)),5+8*sin(u*18),C.bone);
      for(let j=0;j<3;j++) {
        const a=10-j,b=7-j;
        polygon([q(-a,-b),q(a,-b),q(a,b),q(-a,b)],C.bone[[0,3,2][j]]);
      }
      polygon([q(-8,5),q(0,-1),q(8,5)],C.bone[3]);
      const tip=q(0,2-13*f);
      polygon([q(-8,-5),q(8,-5),tip],C.bone[4]);
      for(const m of sides)line(...q(m*8,-5),...tip,K[1]);
      oval(...tip,3*k,3*k,C.red[1]);oval(...tip,2*k,2*k,C.red[2]);
      dot(...q(-1,1-13*f),C.red[4]);
    }
    if(t<0)return;
    for(const m of sides) {
      const a=m*PI/2+.8*f;
      arc(x,y,9+18*f,6+9*f,a,a+2.65,4*(1-f),K);
      scatter(t,.34,C.bone,x+m*6,y,{dx:m,n:6,shape:'petal',seed:14+m,speed:102});
    }
    flare(t,.19,K,x,y,14);
  }
  function discover(at,u,K) {
    const [X,Y]=at(progress(u)), f=out(seg(u,.34,contact)), t=u-contact;
    const k=out(seg(u,0,.21))*(1-seg(t,.16,.35)**2);
    glow(X,Y,42,K[2],.67*k);
    for(const m of [-1,1,0]) {
      const A=m===0?K:m===1?C.violet:C.coral;
      const q=local(X+m*18*f,Y+(m?3:-4)*f-.75*sin(u*10),m*.46*f-.6*(1-f),k);
      if(t>=0)streak(...q(0,-6),...q(0,-13-14*out(t/.35)),2*(1-t/.35),A);
      for(let j=0;j<3;j++) {
        const a=8-j,b=12-j;
        polygon([q(-a,-b),q(a,-b),q(a,b),q(-a,b)],A[[0,3,1][j]]);
      }
      polygon([q(-5,0),q(0,-8),q(5,0),q(0,8)],A[0]);
      for(const n of sides) {
        line(...q(0,7*n),...q(4*n,0),A[3]);
        line(...q(4*n,0),...q(0,-7*n),A[2]);
        dot(...q(-5*n,8*n),A[4]);
      }
      glint(...q(0,0),k*(3+3*f),A);
      flare(t,.23,A,...q(6,-9),10);
    }
  }

  function heart(x,y,r,K) {
    if(r<.15)return;
    glow(x,y,22*r,K[2],.76);
    for(let i=0;i<3;i++) {
      const l=(8-i)*r, h=l*.56;
      const col=K[i===2?3:i];
      for(const m of sides)oval(x+m*l*.47,y-h*.66,h,h,col);
      polygon([[x-l,y-h*.43],[x+l,y-h*.43],[x,y+l]],col);
    }
    line(x-4*r,y-3*r,x-2*r,y-4*r,K[4],2);
  }

  // Stones rise in order and settle just ahead of the heart. The joint
  // between each pair follows the arch, even on a right-to-left transfer.
  function bridge(at,u,choice,x,y) {
    const walk=choice?p=>[x+54*(p-.5),y+5-12*p*(1-p)*4]:at;
    const n=choice?7:max(5,ceil(abs(walk(1)[0]-walk(0)[0])/11));
    for(let i=0;i<n;i++) {
      const p=(i+.5)/n, dt=u-(choice?abs(p-.5)*-.43+.43:p*.47);
      const h=out(seg(dt,0,.18))*(1-seg(dt,choice?.42:.27,choice?.57:.53)**2);
      if(h<=0)continue;
      const [a,b]=walk(i/n),[c,d]=walk((i+1)/n);
      const j=9+16*(1-h),depth=i%4===0||i===n-1?11:6;
      const P=(l,r)=>[a+(c-a)*l,b+(d-b)*l+j+r];
      dim(min(1,h*3),()=>{
        polygon([P(0,0),P(1,0),P(1,depth),P(0,depth)],C.stone[0]);
        polygon([P(.11,1),P(.94,1),P(.86,depth-1),P(.15,depth-1)],C.stone[2]);
        line(...P(0,0),...P(1,0),C.gold[2],2);
        line(...P(.08,-1),...P(.86,-1),C.gold[4]);
        line(...P(.14,2),...P(.14,depth-2),C.stone[3]);
        if(depth>6)dot(...P(.5,5),C.gold[4]);
        flare(dt-.18,.19,C.gold,...P(.5,0),6);
      });
    }
    const [a,b]=at(progress(u));
    heart(a,b,1.1*out(seg(u,0,.16))*(1-seg(u,choice?.8:.65,choice?1:.79)),life);
    flare(u-contact,.24,life,x,y,13);
  }

  // The same two plates lock around the recipient or fly apart from the
  // caster when an existing Shield is spent.
  function plates(x,y,k,gap,K) {
    if(k<.06)return;
    for(const m of sides) {
      const p=(a,b)=>[x+m*(gap+a*k),y+b*k];
      polygon([p(0,-12),p(12,-7),p(10,5),p(0,14)],K[0]);
      polygon([p(0,-11),p(11,-6),p(9,5),p(0,12)],K[3]);
      polygon([p(0,-9),p(9,-5),p(7,4),p(0,10)],K[m<0?1:2]);
      polygon([p(0,-8),p(8,-5),p(0,3)],K[m<0?2:1]);
      line(...p(0,-11),...p(10,-6),K[4]);
      line(...p(0,-8),...p(0,11),K[4]);
      line(...p(8,5),...p(1,11),K[4]);
    }
    if(gap<1.2)glint(x,y-2*k,6*k,K);
  }
  function pennant(x,y,k,u,K) {
    if(k<.05)return;
    const wave=sin(13*u), q=local(x,y,-.12*wave,k);
    const drop=out(seg(u,.07,.38));
    wings(q,out(seg(u,.24,.59)),6+wave*4,K);
    for(let j=0;j<3;j++) {
      const w=10-j,f=11-j;
      const p=(a,b)=>q(a,-10+(b+10)*drop);
      const notch=p(2*wave,5-j);
      polygon([q(-w,-10),q(w,-10),p(w+wave,f),notch,p(-w+wave,f)],j===2?C.red[1]:K[j*3]);
    }
    line(...q(-13,-11),...q(13,-11),K[1],3);
    line(...q(-13,-12),...q(13,-12),K[4]);
    for(const m of sides) {
      oval(...q(m*13,-11),2*k,2*k,K[2]);
      if(drop>.7)for(const dy of [0,5])line(...q(6*m,dy-2),...q(0,dy-6),K[3],2);
    }
  }
  function blossom(x,y,s,m,u) {
    const stem=out(seg(u,.44,.83)), bud=out(seg(u,.59,.84));
    if(!stem)return;
    const p=f=>[x+m*(18+5*sin(f*PI))*s,y+(19-35*f)*s];
    for(let j=0;j<8;j++) {
      const a=j/8,b=min(stem,a+.125);
      if(a>=b)break;
      line(...p(a),...p(b),life[1],3);
      line(...p(a),...p(b),life[3]);
      if(j%3===1) {
        const [X,Y]=p(a),w=m*(j===4?-1:1)*out(seg(stem-a,0,.15))*s;
        polygon([[X,Y],[X+2*w,Y-6*s],[X+8*w,Y-9*s],[X+6*w,Y-3*s]],life[1]);
        line(X,Y,X+8*w,Y-9*s,life[3]);
      }
    }
    const [X,Y]=p(stem);
    if(bud>.07) {
      for(let i=0;i<5;i++) {
        const a=i*2*PI/5+m*bud*.54;
        oval(X+4*bud*cos(a),Y+4*bud*sin(a),2*bud,2*bud,life[4]);
      }
      oval(X,Y,2*bud,2*bud,C.gold[2]);
    }
    glint(X,Y,6*sin(PI*bud),life);
  }

  function aid(kind,id,at,u,to) {
    const t=u-contact, p=progress(u), s=to.s||1;
    const [x,y]=at(p), k=out(seg(u,0,release))*(1-seg(t,0,.16)**2);
    const shield=kind==='shield', buff=kind==='buff';
    const K=shield?(id==='xGlass'?C.water:frost):buff?(id==='xRod'?C.violet:C.gold):life;
    thread(at,u,K);
    glow(x,y,25,K[2],k*.8);
    if(shield) {
      const gap=sin(PI*seg(u,.21,contact))*7;
      plates(x,y,k,gap,K);
      if(id==='xGlass')fracture(u,.27,life,...at(0),12,7);
    } else if(buff) {
      pennant(x,y-6*sin(PI*p),k,u,K);
    } else {
      heart(x,y,k*(1+.18*sin(18*u)),life);
      if(t<0)for(const m of sides) {
        const h=out(seg(u,.1,.48));
        arc(x,y+1,12*k,11*k,PI/2,PI/2+m*(.01+2.28*h),4*k,life);
      }
    }
    const grow=out(seg(u,.5,.89));
    for(const m of sides) {
      const X=to.x+m*20*s, Y=to.y+(17-33*grow)*s;
      if(!shield&&!buff&&to.s)blossom(to.x,to.y,s,m,u);
      if(t<0)continue;
      if(shield) {
        const end=to.y+(18-34*out(t/.35))*s;
        line(X,to.y+18*s,X,end,K[2],3);
        line(X-m,to.y+18*s,X-m,end,K[4]);
        line(X,end,X-m*7*grow,end-5*grow,K[3],2);
      } else if(buff) {
        streak(X,to.y+20*s,X,Y,3*(1-t/.35),K);
        for(const n of sides)line(X,Y-4,X+5*n,Y+1,K[3],2);
      } else {
        const r=4*(1-t*1.9);
        line(X-r,Y,X+r,Y,K[3],3);line(X,Y-r,X,Y+r,K[4],2);
      }
      flare(t,.17,K,X,Y,7);
    }
  }

  // The two faces of a spent Shield split, fold about one axis and
  // form the barbs of a single lance. The tip reaches the enemy at .65.
  function shatter(at,u,from,to) {
    const s=from.s||1,angle=atan2(to.y-from.y,to.x-from.x);
    const K=frost,[sx,sy]=at(0);
    const open=seg(u,.105,.27), fold=seg(u,.235,.407);
    const travel=v=>seg(v,.304,contact)**1.72;
    if(u<.29) {
      plates(sx,sy,1.45*s*out(seg(u,0,.1))*(1-open*open),s*11*open,K);
      if(u>.085)glint(sx,sy,14*s*(1-open),K);
    }
    if(u<.13)return;
    const [x,y]=at(travel(u)),head=local(x,y,angle,s);
    if(u<contact) {
      const k=out(seg(u,.13,.30)), len=20+19*fold;
      glow(x,y,32*s,K[2],k);
      if(u>.304) {
        const [X,Y]=at(travel(u-.097));
        streak(X,Y,x,y,6*s,K);
        for(const m of sides)streak(...head(-53,m*8),...head(-8,m*4),1.5*s,K);
      }
      // Counter-rotating halves close to make a light central ridge.
      for(const m of sides){
        const turn=-m*(1-fold)*1.31;
        const part=local(...head(7*(1-fold),m*(1-fold)*17),angle+turn,s*k);
        const tip=part(0,0),a=part(-len*.57,m*8),b=part(-len,m*4),base=part(-len*.73,0);
        polygon([tip,a,b,base],K[0]);
        polygon([tip,part(-len*.57,m*6),b,base],K[m>0?2:3]);
        line(...tip,...a,K[4],2);
        line(...a,...b,K[2],2);
        line(...base,...part(-len*.57,m*5),K[4]);
        if(fold>.3)glint(...a,5*sin(fold*PI),K);
      }
      if(fold>0)streak(...head(-47*fold,0),...head(0,0),3*s,K);
    }else{
      const f=u-contact;
      // A second, shorter fan exits the far side. Incoming fragments
      // point along the cast even for a shot across the full row.
      for(const m of sides) {
        const q=local(x,y,angle+m*.46,s);
        for(let j=0;j<4;j++){
          const r=out(seg(f,0,.34))*(34+6*j);
          const a=local(...q(r*.46,m*(j-1)*6),angle+m*(j-1)*.43,s*(1-f/.35));
          polygon([a(13,0),a(-9,-3),a(-4,4)],K[2]);
          line(...a(13,0),...a(-9,-3),K[4],2);
        }
      }
      fracture(f,.35,K,x,y,17*s,14);
      flare(f,.23,K,x,y,23*s);
    }
  }

  // A cast can follow a Blade on the same card. A threaded needle, a
  // shell, a solar flare and a volley of broken glass use different releases.
  function bolt(kind,id,at,u,from,to) {
    const sun=id==='xSun', cannon=id==='xAdmirals'||id==='xCaptain';
    const dart=id==='xTailor'||id==='xHunter'||id==='xWhaler';
    const K=sun?C.red:id==='xTailor'?C.coral:id==='xWhaler'?C.sky:
      id==='xHunter'?C.wind:id==='xPainter'?C.violet:C.fire;
    const p=progress(u), t=u-contact, [x,y]=at(p);
    const a=atan2(to.y-from.y,to.x-from.x), s=sin(a);
    const head=local(x,y,a,1), [sx,sy]=at(0);
    gather(u,.18,K,sx,sy,24,8);
    if(cannon||id==='xSix'||id==='xRocket') {
      for(const m of sides)sparks(u-release,sx,sy,K,m,-s,6,93,41+m);
    }
    flare(u-release,.19,K,sx,sy,14);
    if(u<release)return;
    const tail=progress(u-.17),[bx,by]=at(tail);
    if(tail<1)streak(bx,by,x,y,dart?1.2:2.4,K);
    if(t<0) {
      glow(x,y,sun?32:20,K[2],.87);
      if(sun||cannon) {
        const r=sun?9:7;
        if(cannon)for(let i=0;i<7;i++) {
          const R=(7-i)*.68;
          oval(...head(-8-i*3,3*sin(i*2+18*u)),R,R,C.ash[i%2+1]);
        }
        oval(x,y,r+1,r+1,K[2]);oval(x,y,r,r,K[3]);oval(x,y,r-1,r-1,C.ink[0]);
        if(sun)for(let i=0;i<8;i++) {
          const b=i*PI/4+u*5;
          streak(x+cos(b)*9,y+sin(b)*9,x+cos(b+.29)*18,y+sin(b+.29)*18,2,C.fire);
        }
        else {
          oval(x-1,y-1,4,4,C.steel[1]);
          line(x-4,y-2,x-1,y-4,C.steel[3],2);
        }
      } else if(id==='xSix') {
        polygon([head(7),head(4,3),head(-7,3),head(-7,-3),head(4,-3)],C.gold[1]);
        line(...head(-6,-1),...head(4,-1),C.gold[4],2);
        line(...head(-4,2),...head(-4,-2),C.gold[3],2);
        for(const m of sides)line(...head(-7,5*m),...head(-24,7*m),C.fire[3]);
      } else if(dart) {
        const L=id==='xTailor'?24:16;
        streak(...head(-L),...head(9),2,C.steel);
        if(id==='xTailor') {
          oval(...head(-L),3,3,C.steel[3],1);
          for(let i=0;i<10;i++)line(...head(-L-i*3,3*sin(i)),...head(-L-3-i*3,3*sin(i+1)),K[2]);
        } else for(const m of sides)streak(...head(-3,m*6),...head(9),2,C.steel);
      } else if(id==='xPainter') {
        for(let j=3;j>=0;j--) {
          const r=7-j, q=head(-j*6,j*2*cos(j+13*u));
          const A=[C.violet,C.sky,C.coral,C.gold][j];
          oval(...q,r,r,A[0]);oval(...q,r-1,r-1,A[2]);dot(q[0]-1,q[1]-2,A[4]);
        }
      } else if(id==='xBarber'||id==='xGrinder') {
        for(let i=0;i<7;i++){
          const b=i*2*PI/7+u*13;
          const q=local(x,y,b,1);
          polygon([q(6,-4),q(12,3),q(4,1)],C.steel[2]);
          line(...q(6,-4),...q(12,3),C.steel[4]);
        }
        oval(x,y,7,7,C.steel[1]);oval(x,y,4,4,K[3]);oval(x,y,2,2,K[0]);
      } else {
        streak(...head(-22),...head(6),5,K);
        for(const m of sides)streak(...head(-13,7*m),...head(8),2,K);
        glint(x,y,7,K);
      }
      return;
    }
    flare(t,.19,K,x,y,cannon?19:14);
    if(sun||cannon) {
      scatter(t,.34,K,x,y,{n:16,spread:6,speed:126,shape:'ember'});
      for(const m of sides) {
        const a=m*PI/2;
        arc(x,y,10+21*out(t/.35),8+16*out(t/.35),a,a+2.9,5*(1-t/.35),K);
      }
    } else if(id==='xPainter') {
      for(const m of sides)scatter(t,.35,m>0?C.coral:C.sky,x,y,{dx:m,dy:s,n:12,speed:132,seed:17+m});
    } else for(const m of sides)sparks(t,x,y,K,m,s*.33,8,138,9+m);
  }

  function under(kind,id,from,to,u) {
    const ward=kind==='shield'||kind==='shatter';
    const K=ward?frost:kind==='damage'?C.fire:kind==='buff'||kind==='discover'||kind==='draw'?C.gold:life;
    const p=progress(u), s=to.s||1;
    const f=out(seg(u,.39,contact))*(1-seg(u,.72,1)**2);
    glow(from.x,from.y,47*(from.s||1),K[2],(1-p)*.73);
    if(!f||!to.s||kind==='draw')return;
    glow(to.x,to.y,51*s,K[2],f);
    if(kind==='shield') {
      const A=id==='xGlass'?C.water:K;
      for(const m of sides)for(let i=0;i<3;i++){
        const k=out(seg(f,.18*i,1));
        const q=local(to.x+16*m*s,to.y+(i-1)*12*s,m*(i-1)*.25,s*k);
        polygon([q(0,-10),q(12*m,-16),q(8*m,7),q(0,12)],A[1]);
        line(...q(12*m,-16),...q(8*m,7),A[3],2);
        line(...q(0,3),...q(12*m,-16),A[4]);
      }
    } else if(kind==='heal'||kind==='buff') {
      for(const m of sides) {
        const x=to.x+21*m*s;
        scatter(u-.48,.49,K,x,to.y+15*s,{n:10,w:11,speed:120,spread:.49,
          seed:m+29,shape:kind==='heal'?'petal':'mote',grav:0});
      }
    }
  }

  function draw(kind,id,from,to,u,w,behind=false) {
    if(u<=0 || u>=1)return;
    dim(min(1,u*14,(1-u)*9),()=>{
      if(behind)return under(kind,id,from,to,u);
      const at=path(kind,from,to,w);
      if(kind==='shatter')return shatter(at,u,from,to);
      if(kind==='damage')return bolt(kind,id,at,u,from,to);
      if(kind==='bridge'||kind==='bridgeChoice')return bridge(at,u,kind==='bridgeChoice',to.x,to.y);
      if(kind==='draw'||kind==='discover') {
        const K=id==='xWash'?C.water:id==='xInk'?C.violet:C.gold;
        thread(at,u,K);
        if(kind==='draw')letter(at,u,to.x,to.y,K);
        else discover(at,u,K);
      } else aid(kind,id,at,u,to);
    });
  }
  return {draw};
})();
