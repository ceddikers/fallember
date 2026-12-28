'use strict';
// The table decides which cards interact. Every stroke is made in slot space,
// with the short edge facing the open felt used for the suit's emblem.
const TPFieldSuits=(()=>{
  const {C,dim,glow,seg,out}=TPBrush;
  const {dot,rect,line,polygon,oval,glint,streak,arc,fork}=TPFieldPixel;
  const {sparks,flare,scatter}=TPFieldFX;
  const {abs,PI,cos,sin,min,max}=Math, sides=[-1,1],hit=.65;
  const same=(a,b)=>a.x===b.x&&a.y===b.y;
  const tint={
    xDealer:C.red,xSaint:C.moon,xAsOne:C.violet,xSkiff:C.water,xTwo:C.fire,
    xJuggler:C.violet,xClimber:C.sky,xHost:C.gold,xKeeper:C.jade,xGlass:C.water,
    xRod:C.storm,xGlutton:C.fire,xEight:C.coral,xWash:C.sky,c4:C.straw,
    xHunter:C.straw,xNobody:C.jade,xDrummer:C.storm,xOutrider:C.fire,xPilot:C.sky,
    xWeather:C.ice,xAllIn:C.gold,xLodger:C.coral,xDrake:C.fire,
    xMason:C.straw,xBearer:C.ice,xHands:C.bone,xStranger:C.fire,xCollector:C.gold,
    xMagistrate:C.red,xClerk:C.gold,xHarbour:C.sky,xAdmirals:C.coral,xKnight:C.storm,
    xAnchor:C.water,xModel:C.jade,xHoard:C.gold,s5:C.jade,s6:C.fire
  };
  function coin(x,y,s,a) {
    const r=(.7+3.4*abs(cos(a)))*s;
    oval(x,y,r+1,5*s,C.gold[0]);oval(x,y,r,4*s,C.gold[3]);
    if(r>2)oval(x,y,r-1,3*s,C.gold[1],1);
    dot(x-1,y-2,C.gold[4]);
  }
  function kite(x,y,r,K) {
    polygon([[x-r,y],[x,y-1.4*r],[x+r,y],[x,y+r*1.4]],K[1]);
    polygon([[x-r,y],[x,y-1.4*r],[x,y+r*1.4]],K[3]);
    line(x,y-r,x,y,K[4]);
  }
  // Rotate the geometry before stamping the bands. Every edge stays on the
  // same grid as the chips and suits, even through the mallet's fastest swing.
  function axis(x,y,s,a,face=1) {
    const c=cos(a)*s,b=sin(a)*s;
    return (l,h)=>[x+face*(c*l-b*h),y+b*l+c*h];
  }
  const fill=(p,col,...pts)=>polygon(pts.map(a=>p(...a)),col);
  const swell=(u,a,b)=>sin(PI*seg(u,a,b));
  const brass=['#220e0b','#793215','#dc802b','#ffcc55','#fff5c7'];
  const ring=.33, seat=.37;
  function bell(x,y,s,a,K,clapper) {
    if(s<.1)return;
    const hinge=axis(x,y-13*s,s,a),p=(l,h)=>hinge(l,h+13),T=brass;
    oval(...p(0,-13),4*s,4*s,T[0],2*s);
    oval(...p(0,-13),3*s,3*s,T[3],s);
    line(...p(-2,-15),...p(0,-16),T[4]);
    fill(p,T[0],[-14,11],[-14,7],[-11,4],[-9,-5],[-6,-9],[0,-11],
      [6,-9],[9,-5],[11,4],[14,7],[14,11],[6,13],[-6,13]);
    fill(p,T[1],[-12,8],[-9,4],[-8,-5],[-4,-9],[4,-9],[8,-5],[9,4],[12,8]);
    fill(p,T[2],[-11,7],[-9,3],[-7,-5],[-4,-9],[2,-9],[5,-4],[6,4],[9,7]);
    fill(p,T[3],[-9,6],[-6,-5],[-3,-8],[0,-8],[-3,-3],[-4,6]);
    line(...p(-6,-3),...p(-7,3),T[4],1.6*s);
    for(const j of [-5,5,9]) {
      const r=j<0?8:j===5?10:13;
      line(...p(-r,j),...p(r,j),T[0],3*s);
      line(...p(-r,j),...p(r,j),T[3],1.7*s);
      line(...p(1,j),...p(r-2,j),T[2],1.7*s);
      line(...p(-r+2,j),...p(-r+6,j),T[4],1.7*s);
    }
    line(...p(-9,11),...p(9,11),T[1]);
    oval(...p(clapper,13),3.4*s,3.4*s,T[0]);
    oval(...p(clapper,13),2.5*s,2.5*s,T[2]);
    line(...p(clapper-1,12),...p(clapper+1,12),T[4]);
    kite(...p(0,0),4*s,T);
    kite(...p(0,0),3*s,K);
  }

  // The head rests on the brass for a beat before both recoil. The lever
  // swings about the end of the handle, towards the centre of the table.
  function mallet(x,y,s,u,m,K) {
    if(u>=.68||s<.08)return;
    const back=out(seg(u,.385,.62));
    const a=.02+.41*out(seg(u,0,.16))-1.22*seg(u,.16,ring)**2+1.33*back;
    const px=x+29*s*m,py=y+16*s,p=axis(px,py,s,a,m),T=brass;
    if(u>.16&&u<.36) {
      const end=a-PI/2,start=.44-PI/2;
      arc(px,py,19*s,19*s,m<0?PI-start:start,m<0?PI-end:end,7*s,T);
    }
    dim(1-seg(u,.44,.68),()=>{
      line(...p(0,0),...p(0,-18),T[0],5*s);
      line(...p(0,-1),...p(0,-18),T[2],2.5*s);
      for(let j=0;j<3;j++)line(...p(-2,-j*4),...p(2,-j*4-1),T[3],1.4*s);
      fill(p,C.ink[0],[-7,-22],[-5,-24],[6,-24],[8,-21],[8,-15],[6,-13],[-7,-13]);
      line(...p(-5,-18),...p(5,-18),K[1],7*s);
      line(...p(-5,-20),...p(5,-20),K[3],2*s);
      for(const j of [-5,5]) {
        line(...p(j,-22),...p(j,-14),T[2],3*s);
        line(...p(j,-22),...p(j,-20),T[4],2*s);
      }
      kite(...p(0,-18),2.6*s,brass);
    });
  }

  function peal(id,x,y,s,u,d,K) {
    const m=x<W*.38?1:-1;
    const up=out(seg(u,0,.215)),drop=seg(u,.73,.99)**2;
    const swing=seg(u,.385,1),a=m*.42*sin(PI*swing*3)*(1-swing)**1.4;
    const r=s*(.5+.5*up-.44*drop);
    y-=d*s*(13*(1-up)+10*drop);
    glow(x,y,42*r,brass[2],.82);
    for(const dir of sides) {
      const f=seg(u,ring,.84),b=dir<0?PI:0;
      if(f>0&&f<1)for(let j=0;j<2;j++) {
        const l=(13+out(f)*(26-j*10))*r;
        arc(x,y,l,l*.84,b-.86,b+.86,5*r*(1-f),j?K:brass);
      }
      // Echoes around the same point of suspension, never on the portrait.
      const X=x+dir*(18+10*out(f))*r,Y=y+d*9*r*sin(PI*f);
      const h=(dir<0?PI:0)+u*3.5;
      if(id==='xDealer')for(let j=0;j<3;j++){
        const v=seg(u,ring+j*.05,1);
        if(v>0)coin(x+dir*r*(12+out(v)*(14+j*4)),y+r*(6-(18+j*4)*sin(PI*v)+v*5),r,10*v+j);
      }
      if(id==='xHost'&&f>0)bell(X,Y,r*.52*out(min(1,f*4)),dir*.55*sin(PI*f*2),C.gold,0);
      if(id==='xSaint') {
        arc(x,y,30*r,20*r,h,h+2.5,5*r,C.gold);
        for(let j=0;j<3;j++)streak(x+dir*10*r,y+j*3*r,X+dir*(9-j*3)*r,Y-(13-j*6)*r,3*r,K);
      }
      if(id==='xJuggler')for(let j=0;j<3;j++){
        const q=j*2.094+u*8,T=[C.fire,C.sky,K][j];
        const xx=X+6*r*cos(q),yy=y+13*r*sin(q);
        oval(xx,yy,4*r,4*r,T[0]);oval(xx,yy,3*r,3*r,T[2]);dot(xx-1,yy-1,T[4]);
      }
      if(id==='xAsOne'||id==='xTwo')for(let j=0;j<4;j++) {
        const t=dir<0?K:id==='xAsOne'?C.gold:C.ice;
        streak(x+dir*8*r,y+j*3*r,X-dir*j*4*r,y+d*(13-j*6)*r,3*r,t);
      }
      if(id==='xClimber')for(let j=0;j<3;j++) {
        const k=(u+j/3)%1;
        for(const n of sides)line(X+n*5*r,y+15*r-27*k*r,X,y+10*r-27*k*r,K[3],2*r);
      }
      if(id==='xKeeper'||id==='xGlass'||id==='xWash') {
        oval(X,Y,7*r,7*r,K[3],1); glint(X-4*r,Y-4*r,5*r,K);
        if(id==='xKeeper')streak(X,Y,X+dir*14*r,Y+sin(7*u)*12*r,2*r,K);
      }
      if(id==='xSkiff'||id==='xEight')arc(x,y,28*r,13*r,PI/2,PI/2+dir*1.37,6*r,K);
      if(id==='xRod')fork(x,y,X,Y,u,C.violet,6,dir+2);
    }
    bell(x,y,r,a,K,-m*6*sin(PI*swing*4)*(1-swing));
    mallet(x,y,r,u,m,K);
    const sx=x+m*11*r,sy=y+5*r;
    sparks(u-ring,sx,sy,brass,m,-1,10,118*r);
    flare(u-ring,.17,brass,sx,sy,12*r);
  }

  function cup(id,from,to,u,w) {
    if(u<=0||u>=1)return;
    const d=w?1:-1,s=to.s||1,K=tint[id]||C.gold;
    const x=from.x,y=from.y+d*49*s,targetY=to.y+d*27*s;
    const self=same(from,to);
    dim(min(1,u*9,(1-u)*7),()=>{
      // The far beat takes a higher path. All pulses touch the gold edge
      // together, including the short path back to the bell's own card.
      const dx=to.x-x,h=s*(self?0:abs(dx)>64*s?20:8);
      const at=q=>[x+dx*q,y+(targetY-y)*q*q+d*h*sin(PI*q)];
      const head=seg(u,ring,hit),tail=seg(u,.52,.76);
      if(head>tail) {
        // Stamp each colour across the entire curve before its highlight.
        const path=Array.from({length:16},(_,i)=>at(tail+(head-tail)*i/15));
        for(let i=0;i<15;i++)line(...path[i],...path[i+1],K[2],(.6+i*.26)*s);
        for(let i=5;i<15;i++)line(...path[i],...path[i+1],brass[4],(.6+i*.10)*s);
        glint(...at(head),7*s,C.gold);
      }
      if(self)peal(id,x,y,s,u,d,K);
      for(const m of sides){
        const k=out(seg(u,hit,.97));
        if(k>0) {
          const xx=to.x+m*22*s,yy=targetY-d*k*54*s;
          line(to.x,targetY,xx,targetY,brass[3],2*s);
          streak(xx,targetY,xx,yy,2.5*s,K); glint(xx,yy,7*s,K);
          scatter(u-hit,.33,K,xx,targetY,{dx:m*.2,dy:-d,n:6,grav:0,speed:158*s,shape:'glint',spread:.6,seed:15+m});
        }
      }
      flare(u-hit,.23,brass,to.x,targetY,12*s);
    });
  }

  // A pair of mortised side stones slides shut first. A separate keystone
  // locks into the socket, and takes the entire force on a Blade deflection.
  function buttress(x,y,s,m,d,K,t) {
    const p=(l,h)=>[x+l*m*s,y+h*d*s],T=C.stone;
    fill(p,T[0],[2,-6],[16,-9],[22,-5],[22,5],[16,10],[5,10]);
    fill(p,T[1],[4,-5],[16,-7],[20,-4],[20,4],[15,8],[6,8]);
    fill(p,T[2],[4,-5],[16,-7],[20,-4],[16,0],[5,0]);
    fill(p,T[3],[4,-5],[16,-7],[14,-4],[5,-2]);
    fill(p,T[2],[16,0],[20,-4],[20,4],[16,7]);
    line(...p(6,6),...p(14,6),K[2],3*s);
    line(...p(14,6),...p(18,3),K[2],3*s);
    line(...p(6,6),...p(14,6),K[4]);
    line(...p(14,6),...p(18,3),K[4]);
    line(...p(11,-3),...p(13,2),T[1],2*s);
    line(...p(11,-3),...p(10,-1),T[0]);
    if(t>0)glint(...p(18-12*t,4),4*s*sin(PI*t),K);
  }
  function keystone(x,y,s,d,K,lit) {
    const p=(l,h)=>[x+l*s,y+h*d*s],T=C.steel;
    fill(p,T[0],[-10,-7],[0,-13],[10,-7],[8,9],[0,16],[-8,9]);
    fill(p,T[1],[-8,-6],[0,-10],[8,-6],[6,8],[0,13],[-6,8]);
    fill(p,K[2],[-8,-6],[0,-10],[8,-6],[0,-3]);
    fill(p,T[2],[-8,-5],[-3,-1],[0,12],[-6,7]);
    fill(p,T[3],[-8,-6],[-5,-3],[-6,6]);
    for(const m of sides) {
      line(...p(m*7,7),...p(0,13),K[3],2*s);
      line(...p(0,13),...p(m*5,9),K[4]);
      line(...p(m*8,-6),...p(0,-10),T[m<0?4:3]);
    }
    kite(x,y,6.6*s,T);
    kite(x,y,5*s,K);
    if(lit>0)glow(x,y,16*s,K[3],lit);
  }
  function deflect(x,y,s,d,u,K) {
    if(u<=.16||u>=.98)return;
    const m=x<W*.38?1:-1;
    const strike=seg(u,.24,hit)**2,skip=out(seg(u,.705,.98));
    const tipX=x+m*s*(19*(1-strike)-22*skip),tipY=y+d*s*(27*(1-strike)+26*skip);
    const a=1.05-.32*strike+1.46*skip;
    const p=(l,h)=>[tipX+m*s*(l*cos(a)-h*sin(a)),tipY+d*s*(l*sin(a)+h*cos(a))];
    const T=C.steel;
    dim(min(1,seg(u,.16,.3),1-skip**2),()=>{
      if(strike>0&&strike<1)streak(...p(0,0),...p(32,0),7*s,C.fire);
      fill(p,T[0],[0,0],[7,-4],[25,-4],[25,4],[7,4]);
      fill(p,T[2],[0,0],[8,-3],[24,-3],[24,0]);
      fill(p,T[3],[0,0],[24,0],[24,3],[8,3]);
      line(...p(0,0),...p(8,2),T[4]);line(...p(8,2),...p(24,2),T[4]);
      line(...p(10,-1),...p(24,-1),C.fire[2]);
      line(...p(25,0),...p(34,0),T[0],5*s);
      line(...p(25,0),...p(34,0),C.red[2],2*s);
      for(const j of sides){
        line(...p(23,j*7),...p(26,0),T[0],5*s);
        line(...p(23,j*7),...p(26,0),C.gold[2],3*s);
        line(...p(23,j*7),...p(26,0),C.gold[3]);
      }
      kite(...p(26,0),3*s,C.red);
    });
    if(skip>0)streak(x,y,tipX,tipY,2.5*s*(1-skip),K);
    sparks(u-hit,x,y,C.fire,-m,d,14,174*s);
    flare(u-hit,.19,K,x,y,17*s);
  }
  function stone(id,from,to,u,w) {
    if(u<=0||u>=1)return;
    const s=to.s||1,d=w?1:-1,K=tint[id]||C.steel,guard=!same(from,to);
    const f=out(seg(u,.02,seat)),t=seg(u,seat,hit);
    const lock=guard?.50:hit,drop=seg(u,.16,lock)**1.8;
    const x=to.x,y=to.y+d*s*(35-4*swell(u,hit,.79)+2*swell(u,.79,1));
    dim(min(1,u*9,(1-u)*6),()=>{
      glow(x,y,38*s,K[2],.66*f,.68);
      for(const m of sides){
        const travel=(1-f)*s;
        buttress(x+m*11*travel,y-10*d*travel,s,m,d,K,t);
        scatter(u-seat,.27,C.stone,x+m*6*s,y,{dx:m,dy:d,n:6,grav:92,speed:87*s,seed:13+m});
        const X=x+m*19*s,Y=y+d*9*s*f;
        if(id==='xBearer'||id==='xHands'||id==='s6')for(let j=0;j<3;j++) {
          const l=(j+1)*s*5*f;
          streak(X-j*m*5*s,y,X-j*m*4*s,Y+d*l,id==='xHands'?4*s:2.6*s,K);
        }
        if(id==='xMason'||id==='xModel'||id==='xMagistrate') {
          const n=id==='xMason'?3:id==='xModel'?2:1;
          for(let j=0;j<n;j++)kite(X-m*j*9*s,Y+d*(j+2)*s,4*s*f,K);
          if(id==='xMagistrate')line(x,y,X,Y,K[3],2*s);
        }
        if(id==='xCollector'||id==='xHoard')coin(X,Y+d*6*s,s,11*u);
        if(id==='xKnight')fork(X,y-d*14*s,X+m*5*s,Y+d*10*s,u,K,5,m+3);
        if(id==='xStranger'){
          rect(X-4*s,Y-6*s,8*s,12*s,K[2]);rect(X-2*s,Y-5*s,4*s,10*s,K[4]);
          line(X-5*s,Y-6*s,X+5*s,Y-6*s,C.gold[2],2*s);
          line(X-5*s,Y+6*s,X+5*s,Y+6*s,C.gold[2],2*s);
        }
        if(id==='xAnchor'||id==='xHarbour'){
          const a=d>0?0:PI;
          arc(x,y,24*s,16*s,a+.12,a+3,5*s,K);
          streak(X,Y,X+m*6*s,y-d*3*s,4*s,C.gold);
        }
        if(id==='xAdmirals') {
          line(X,y,X,Y+d*16*s,C.gold[3],2*s);
          polygon([[X,Y+d*15*s],[X+m*13*s,Y+d*12*s],[X,Y+d*6*s]],m>0?C.sky[2]:C.red[2]);
        }
        if(id==='xClerk')for(let j=0;j<5;j++) {
          const a=.33*j+u;
          streak(x+m*23*s*cos(a),y+d*20*s*sin(a),x+m*19*s*cos(a),y+d*16*s*sin(a),1.5*s,K);
        }
        if(id==='xNobody')streak(x+m*7*s,Y,X,Y+d*5*s,3*s,K);
        if(id==='xTwo')arc(x,y,23*s,16*s,m*PI/2+u*3,m*PI/2+u*3+2.4,5*s,m<0?K:C.ice);
        sparks(u-hit,x,y,K,m,d,guard?10:5,98*s,m+3);
      }
      const coreY=y+22*d*s*(1-drop);
      dim(seg(u,.1,.26),()=>keystone(x,coreY,s,d,K,swell(u,lock-.11,lock+.25)));
      if(guard)deflect(x,y+d*s*13,s,d,u,K);
      flare(u-hit,.23,K,x,y,guard?8*s:12*s);
    });
  }

  // A folded leaf has two faces, a curved spine and a pointed tip. Reverse
  // its spine with travel so the vanes always trail the moving card.
  function vane(x,y,s,a,m,K) {
    if(s<.05)return;
    const p=axis(x,y,s,a,m);
    fill(p,K[0],[-10,1],[-6,-4],[1,-5],[11,-2],[5,3],[-3,5]);
    fill(p,K[2],[-9,1],[-4,-3],[1,-4],[10,-2],[0,0]);
    fill(p,K[1],[-8,1],[9,-2],[5,2],[-3,4]);
    line(...p(-12,2),...p(-1,0),K[3]);
    line(...p(-1,0),...p(9,-2),K[4]);
    line(...p(2,0),...p(-1,3),K[2]);
    line(...p(-6,-2),...p(0,-4),K[3]);
  }
  function signature(id,x,y,s,a,m,d,u,j,K) {
    if(id==='xAllIn')coin(x,y,s,a);
    else if(id==='xLodger')kite(x,y,5*s,K);
    else if(id==='xDrummer')fork(x,y,x+m*17*s,y+d*14*s,u,K,4,j);
    else if(id==='xHunter') {
      line(x-10*m*s,y,x+9*m*s,y,C.straw[3]);
      for(const n of sides)line(x+4*m*s,y+n*3*s,x+9*m*s,y,C.straw[4],2*s);
    } else if(id==='xNobody')streak(x-14*m*s,y+d*3*s,x+7*m*s,y,3*s,C.jade);
    else if(id==='xPilot')streak(x-m*12*s,y,x+m*9*s,y+d*7*s,3*s,C.sky);
    else if(id==='xSkiff')oval(x,y,5*s,3*s,C.sky[3],1);
    else if(id==='xWeather')glint(x,y,6*s,K);
    else if(id==='xOutrider'||id==='xDrake') {
      glow(x,y,14*s,C.fire[2],.82);
      sparks(u-j*.056,x,y,C.fire,-m,-1,5,98*s,j);
    } else vane(x,y,s*.53,a,m,K);
  }
  // One large folded leaf carries the glow from the wake into the
  // landing, then from the Ferry's lamp to the actual recipient's HP.
  function beacon(x,y,s,a,m,u) {
    const K=C.wind;
    glow(x,y,19*s,K[2],.85);
    vane(x,y,s,a,m,K);
    const p=axis(x,y,s,a,m);
    line(...p(-9,1),...p(8,-2),C.gold[4]);
    glint(...p(7,-4),s*(3+2*sin(PI*u)),C.gold);
  }
  function passenger(from,to,u,w){
    const s=to.s||1,m=Math.sign(to.x-from.x)||1,K=C.wind,d=w?1:-1;
    const point=f=>[lerp(from.x-9*s,to.x+14*s,f),
      lerp(from.y+12*s*d,to.y-22*s,f)+d*sin(f*PI)*26*s];
    const p=seg(u,.08,hit);
    for(let j=9;j>0;j--){
      const a=seg(u-.032*j,.08,hit),b=seg(u-.032*(j-1),.08,hit);
      if(a<b)streak(...point(a),...point(b),s*(4-j*.4),K);
    }
    if(p<1)beacon(...point(p),s*(1-.38*p)*out(seg(u,0,.12)),.68*cos(PI*p)*d*m,m,p);
    else {
      const [x,y]=point(1),v=seg(u,hit,1);
      dim(1-v*v,()=>{
        oval(x,y,(6+11*v)*s,(6+11*v)*s,K[3],1);
        glint(x-6*s,y-6*s,9*(1-v),K);
        for(const n of sides){
          const X=x+n*s*(11+6*v),Y=y+5-16*v;
          line(X-2,Y,X+2,Y,K[3],2);line(X,Y-2,X,Y+2,K[4],2);
        }
      });
    }
  }
  function leaf(id,from,to,u,w,uid) {
    if(u<=0||u>=1)return;
    const s=to.s||1,K=tint[id]||C.wind,d=w?1:-1,m=Math.sign(to.x-from.x);
    // Sample the flight the printer will use, including release off-centre
    // after dragging. The gust starts in the vacated slot in both cases.
    const b=TPFeel.body(uid,to.x,to.y,s);
    const x=b.x,y=b.y-b.h-TPFeel.dy;
    const lift=sin(PI*u),tail=seg(u,.35,1)**1.4;
    dim(min(1,u*9,(1-u)*7),()=>{
      glow(x,y,49*b.s,K[2],.76*lift);
      // Peel off from the back edge and bank back in at the destination.
      const sign=m||1;
      const path=f=>{
        const q=seg(f,0,.92);
        return [lerp(from.x,x,q)-sign*18*s*sin(PI*q),lerp(from.y,y,q)+d*s*(12+47*sin(q*PI))];
      };
      for(let j=6;j>0;j--){
        const f=u-j*.038;
        if(f>0){
          streak(...path(f),...path(f+.038),s*(4-j*.52),C.wind);
          if(j%2===0)vane(...path(f),s*(.62-j*.057),f*6,sign,C.wind);
        }
      }
      beacon(...path(u),s*(.72+.45*lift),d*sign*.88*cos(u*PI),sign,u);
      for(const n of sides) {
        const T=id==='xWeather'&&n>0?C.gold:K;
        const pt=q=>{
          const curl=sin(PI*q);
          const h=d*(24+20*curl)+n*(7+6*cos(PI*q*3+2*u));
          return [lerp(from.x,x,q),lerp(from.y,y,q)+s*h];
        };
        // Two tapered currents run over the open felt, clear of the row.
        const steps=24,points=[],widths=[];
        for(let i=0;i<=steps;i++){
          const f=i/steps;
          points.push(pt(tail+(1-tail)*f));
          widths.push(s*(.45+4*sin(f*PI*.84)));
        }
        for(const j of [1,2,4])for(let i=j===4?4:1;i<=steps;i++){
          const width=widths[i];
          line(...points[i-1],...points[i],T[j],j===1?width+1:j===4?width*.36:width);
        }
        for(let j=0;j<4;j++){
          const v=(u*1.2+j*.25+(n<0?.1:0))%1;
          const [X,Y]=pt(tail+(1-tail)*v),k=sin(PI*v);
          if(k>.12)signature(id,X,Y+6*n*s*k,s*k,u*9+j,m,n,u,j,T);
        }
        const edge=x-m*19*b.s,Y=y+n*19*b.s;
        for(let j=0;j<3;j++){
          const f=lift*(1-j*.20),tip=edge-m*b.s*(7+9*f),ty=Y+n*(12-j*12)*b.s*lift;
          vane(tip,ty,1.68*b.s*f,n*(j*.43-.48)*lift,m,T);
        }
        if(u>.58) {
          const k=out(seg(u,.58,1)),a=(n+1)*PI/2+k*3.2;
          arc(to.x,to.y+d*24*s,(18+16*k)*s,(5+10*k)*s,a-2.5*k,a,5*s*(1-k),T);
        }
        scatter(u-.65,.35,T,to.x+n*21*s,to.y+d*21*s,{n:6,shape:'leaf',dx:n,dy:d,speed:78*s,grav:62,seed:7+n});
      }
    });
  }
  return {cup,stone,leaf,passenger};
})();
