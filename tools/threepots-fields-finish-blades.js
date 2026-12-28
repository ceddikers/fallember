'use strict';
// The mark is attached to the defeated print. Measure in local card units
// and only round at the final pixel so it tracks recoil on either seat.
const TPFieldFinishBlades=(()=>{
  const {C,seg,glow,dim}=TPBrush;
  const {line,streak,glint,oval,polygon,arc,fork}=TPFieldPixel;
  const {sin,cos,PI,abs,min,max}=Math, two=[-1,1],out=t=>1-(1-t)**3;
  function ink({x,y,s},angle=0) {
    const a=s*cos(angle),b=s*sin(angle);
    const p=(i,j)=>[x+a*i-b*j,y+a*j+b*i];
    return {
      p, poly:(K,...points)=>polygon(points.map(q=>p(...q)),K),
      bar:(i,j,m,n,K,w=1)=>line(...p(i,j),...p(m,n),K,w*s),
      ray:(i,j,m,n,w,K)=>streak(...p(i,j),...p(m,n),s*w,K),
      star:(i,j,r,K)=>glint(...p(i,j),s*r,K)
    };
  }

  // A bright cutting lip, a darker belly and a silver spine. The same
  // function traces the actual join between the two pieces of card.
  function sweep({d,x,y,s,K,dir},start,end,width,offset=0) {
    if(end<=start || width<.1)return;
    const rim=[],back=[];
    for(let i=0;i<=22;i++){
      const [a,b]=d.edge(start+(end-start)*i/22);
      const X=x+a*s,Y=y+(b+offset)*s;
      rim.push([X,Y]);
      back.push([X,Y-dir*s*width*sin(PI*i/22)**.78]);
    }
    polygon(rim.concat(back.slice().reverse()),K[0]);
    for(const [c,r] of [[2,.58],[3,.29],[4,.05]])
      for(let i=1;i<=22;i++)
        line(...rim[i-1],...rim[i],K[c],1+width*r*s*sin(PI*i/23));
    for(let i=1;i<=22;i++)line(...back[i-1],...back[i],C.moon[3]);
    glint(...rim[22],s*(4+width*.59),K);
  }

  function xReaper(z) {
    const {x,y,K,s,over,u,hit:h,fade,dir}=z;
    const v=out(seg(u,.12,.93)), q=seg(h,.04,.59);
    if(over && u>.25){
      // The blood moon grows in the gap, is eclipsed, then pinches shut.
      const r=s*(4+15*out(seg(u+h,.55,1.38)))*fade, X=x+dir*r*(1.97-2.05*out(h));
      glow(x,y,r*2.5,K[2],.95);
      oval(x,y,r,r,K[1]);oval(x,y,r*.93,r*.93,K[2]);
      for(let j=-2;j<3;j++)line(x-r*.74,y+j*r*.29,x+r*.72,y+j*r*.29,K[1]);
      oval(X,y-.09*r,r*.97,r*.97,'#10091c');
      oval(x,y,r,r,C.moon[4],1);
      if(h>.02)for(const m of two){
        const a=PI*m/2+dir*(h*4.2-.7), R=r+s*17*sin(h*PI);
        arc(x,y,R,R*.81,a-1.54,a+1.35,s*6*fade,m<0?C.moon:K);
      }
    }
    const L=over?42:34;
    sweep(z,-L+2*L*q*q,-L+2*L*v,(over?11:6)*(1-q));
    if(!over && h>0)arc(x,y,s*(16+17*out(h)),s*(11+14*h),.5+h*4,4.3+h*4,s*6*(1-h),C.moon);
  }

  function xHaru(z) {
    const {x,y,s,K,over,u,hit:h,dir}=z;
    const l=over?46:36;
    const a=seg(u,.44,.81),k=seg(h,0,.48);
    const {star}=ink(z);
    if(u<.72)star(-24,12*dir,9*sin(PI*seg(u,0,.72)),K);
    sweep(z,-l+2*l*k*k,-l+2*l*a,(over?4:2)*(1-k));
    // The wake of the draw fans out into a five-petalled crest.
    if(over && h>0){
      for(let j=0;j<5;j++){
        const f=sin(PI*h)**.65, b=ink({...z,s:s*f},j*PI*.4+dir*(.8-h));
        b.poly('#872538',[0,0],[-10,-14],[-7,-23],[0,-20],[6,-23],[10,-14]);
        b.poly('#ff889a',[0,0],[-9,-14],[-6,-21],[0,-17],[6,-21],[8,-14]);
        b.ray(0,0,0,-16,3,K);
      }
      star(0,0,8*sin(h*PI),C.gold);
    }
    for(let i=0;i<(over?18:8);i++){
      const f=seg(u+h,.59+(i%5)*.079,2);
      if(f<=0)continue;
      const r=(over?49:34)*out(f),a=i*2.4+.9*f;
      const b=ink({x:x+s*r*cos(a),y:y+s*(r*.7*sin(a)+13*f*f),s:s*(.65+.46*sin(a+f*9))},a+f*4);
      b.poly(i%2?'#ff8b9a':'#ffcdd2',[-4,0],[0,-2],[3,-1],[2,0],[3,2],[-1,2]);
      b.bar(-3,0,0,-1,K[4]);
    }
  }

  function xKnight(z) {
    const {x,y,s,K,over,u,hit:h,dir}=z;
    const j=dir*(35*(1-u*u)+13*sin(h*PI));
    if(h<.55){
      const b=ink({x,y:y-j*s,s:s*(1-seg(h,.28,.55))});
      b.bar(0,-19,0,2,C.steel[0],6);b.bar(-1,-19,-1,0,C.gold[3],2);
      b.poly(K[0],[-16,-7],[16,-7],[19,1],[15,8],[-15,8],[-19,1]);
      b.poly(K[1],[-15,-5],[15,-5],[17,1],[13,5],[-13,5],[-17,1]);
      for(const m of two){
        b.bar(12*m,-5,12*m,5,C.gold[2],3);b.bar(13*m,-5,13*m,4,C.gold[4]);
        b.bar(4*m,4,11*m,4,K[3],2);
      }
      b.poly(K[4],[1,-8],[-5,1],[0,1],[-2,8],[6,-2],[1,-2]);
    }
    if(h<=0)return;
    const R=s*(over?53:34)*out(h);
    for(const m of two){
      fork(x,y,x+m*R,y+dir*5*s,h,K,8,m);
      if(over){
        const f=seg(h,.16,.93);
        if(f>0){
          const X=x+m*33*s;
          fork(X+m*11*s,y-dir*48*s,X,y,f,K,10,3*m);
          glint(X,y,s*12*(1-f),K);
          arc(X,y,16*s*f,8*s*f,0,2*PI,5*s*(1-f),K);
        }
      }
    }
    streak(x,y-dir*s*46,x,y,s*7*(1-h)**3,K);
  }

  function xSix(z) {
    const {x,y,s,K,over,u,hit:h}=z;
    const r=s*(15+5*(1-u)+12*h),spin=out(u)*PI/3+h*.41;
    if(h<.54){
      const c=1-seg(h,.21,.54);
      oval(x,y,r,r,C.gold[0],6*s*c);
      oval(x,y,r,r,C.gold[3],2*s*c);
      oval(x,y,r*.65,r*.65,C.gold[2],s*c);
      for(let i=0;i<6;i++){
        const a=i*PI/3+spin, X=x+r*.82*cos(a),Y=y+r*.82*sin(a);
        oval(X,Y,4*s*c,4*s*c,C.gold[2]);
        oval(X,Y,3*s*c,3*s*c,i<6*u?K[0]:K[4]);
      }
    }
    for(let i=0;i<(over?6:1);i++) {
      const f=seg(u+h,.86+i*.087,1.38+i*.087);
      if(!f || f>=1)continue;
      const a=i*PI/3-PI/2, R=over?16*s:0;
      const X=x+R*cos(a),Y=y+R*sin(a), r=s*(10+6*sin(PI*f))*(1-f);
      oval(X,Y,r*.58,r*.58,K[0]);oval(X,Y,r*.61,r*.61,C.gold[4],s);
      for(let j=0;j<5;j++){
        const a2=1.257*j+i*.5;
        streak(X,Y,X+cos(a2)*r*1.6,Y+sin(a2)*r*1.6,3*s*(1-f),K);
      }
      glint(X,Y,r*.78,K);
      // Spent brass spins out of the chamber.
      const b=ink({x:X+cos(a)*26*s*out(f),y:Y+s*(sin(a)*23*out(f)+9*f*f),s},f*7+a);
      b.bar(-3,0,3,0,C.gold[0],5);b.bar(-3,0,3,0,C.gold[2],3);
      b.bar(-3,-1,3,-1,C.gold[4]);b.bar(-3,-2,-3,2,C.gold[3]);
    }
  }

  function xSable(z) {
    const {s,x,y,K,u,hit:h,dir,over}=z;
    for(const m of over?[1,-1]:[1]){
      const t=seg(u+h,m===1?.15:1.09,m===1?1.39:1.88);
      if(!t || t>=1)continue;
      const q=out(seg(t,0,.58)),w=1-seg(t,.47,1),L=over?40:33;
      const b=ink(z,dir*m*.574);
      for(let j=-1;j<=1;j++){
        const a=j*9, from=L*(1-2*w),to=L*(2*q-1)-abs(j)*6;
        b.poly(K[0],[from,a],[(to+from)/2,a-5*w],[to,a],[(to+from)/2,a+6*w]);
        b.ray(from,a,to,a,3*w,K);b.star(to,a,5*w,K);
      }
    }
    if(h>.19){
      const f=sin(PI*seg(h,.19,.94)),r=s*f;
      for(const m of two){
        const b=ink({x:x+m*10*r,y:y-r*3,s:r},-m*.25);
        b.poly(K[0],[-10,-1],[0,-5],[11,-1],[6,4],[-3,4]);
        b.poly(K[3],[-8,-1],[2,-2],[9,-1],[2,2]);
        b.bar(0,-3,0,2,K[0],2);
        b.star(2,-1,3,K);
      }
    }
  }

  // Arched feathers lift as the central beam contracts to a point.
  function xSaint(z) {
    const {x,y,s,K,u,over,hit:h}=z;
    const f=out(u),b=ink(z),r=s*(19*f+14*h);
    glow(x,y,2*r,K[3],.75);
    if(over && h>0)for(const m of two)for(let i=4;i>=0;i--){
      const a=seg(h,i*.045,.52+i*.045),L=out(a)*m;
      const w=ink(z,m*(.61-a*.89));
      w.poly(K[1],[4*m,9],[(27-i*4)*L,-7+i*5],[(52-i*4)*L,-21+i*8],[(35-i*4)*L,-5+i*6],[4*m,14]);
      w.poly(K[3],[5*m,10],[(27-i*4)*L,-5+i*5],[(49-i*4)*L,-18+i*8],[(34-i*4)*L,-4+i*6]);
      w.bar(6*m,11,(35-i*3)*L,-8+i*6,K[4]);
    }
    oval(x,y,r,r,K[2],2*s);
    oval(x,y,r*.83,r*.83,K[4],s);
    for(let j=0;j<12;j++){
      const a=j*PI/6+(1-f)*.42;
      const R=r+(j%3?5:12)*s;
      streak(x+r*.9*cos(a),y+r*.9*sin(a),x+R*cos(a),y+R*sin(a),2*s*f,K);
    }
    const v=f*(1-h);
    b.ray(0,-42,0,37,7*v,K);b.ray(-20,-6,20,-6,3*v,K);b.star(0,-6,v*13,K);
  }

  function xStranger(z) {
    const {x,y,s,K,dir,over,u,hit:h}=z;
    const a=sin((u+h)*4)*.53, rise=over?31:20;
    const b=ink({...z,y:y+s*(24*(1-u)**2-h*rise)},a);
    // The only light on the road swings in. The draught takes the leaves.
    b.bar(0,-21,0,-12,K[2],2);
    b.poly(K[0],[-9,-10],[0,-15],[9,-10],[6,12],[-6,12]);
    b.poly(K[2],[-7,-8],[7,-8],[4,8],[-4,8]);
    b.poly(K[4],[-4,-6],[5,-6],[2,7],[-2,7]);
    b.bar(-8,-9,8,-9,K[3],2);b.bar(-6,10,6,10,K[3],2);
    glow(...b.p(0,0),s*(24+9*h),C.gold[2],.88);
    b.star(1,1,8*sin(PI*u*.57),K);
    if(over && h>0)for(const m of two){
      const a=PI*m/2+dir*h*4;
      arc(x,y,s*(28+18*h),s*19,a-1.9,a+.77,s*4*(1-h),K);
    }
    for(let j=0;j<(over?24:9);j++){
      const q=seg(u+h,.78+(j%6)*.073,1.96);
      if(q<=0)continue;
      const a=j*2.4+dir*q*3,R=(over?52:32)*out(q);
      const p=ink({x:x+s*R*cos(a),y:y+s*(R*.57*sin(a)-q*15),s:s*(.67+.36*sin(a*4))},a+1+q);
      const L=j%2?C.fire:K;
      p.poly(L[2],[-6,0],[-1,-3],[4,-2],[6,1],[-1,3]);
      p.poly(L[3],[-6,0],[-1,-2],[5,0]);p.bar(-6,0,2,0,L[4]);
    }
  }

  function xNobody(z) {
    const {x,y,s,K,u,over,hit:h,fade}=z;
    const p=seg(u+h,.21,1.44),r=(over?21:15)*s*out(p)*fade;
    // A slit of negative space blinks open and pulls both halves inside.
    const Y=y-14*s*h;
    oval(x,Y,r,1.57*r,K[2]);oval(x,Y,.91*r,r*1.55,'#061011');
    for(const m of two){
      const a=PI*m*.5+h*3.8;
      arc(x,Y,r*1.15,r*1.65,a-1.7,a+1.39,4*s,K);
      if(over && h>0)for(let j=0;j<3;j++){
        const X=x+m*s*(14+j*9)*sin(PI*h), y1=y+s*(17*cos(j*3+h*7)-20*h);
        streak(X,y1,x,Y,3*s*fade,K);
        glint(X,y1,5*s*fade,K);
      }
    }
    if(p<.4)return;
    const b=ink({x,y:Y,s:r/18},sin(p*PI)*.3);
    b.poly(K[3],[-11,-8],[-6,-13],[6,-12],[12,-8],[8,7],[0,14],[-8,7]);
    b.poly(K[1],[0,-10],[10,-8],[6,6],[0,13],[2,2]);
    for(const m of two){
      b.poly(K[0],[2*m,1],[9*m,-5],[7*m,1],[3*m,3]);
      if(over)b.star(5*m,-1,3,K);
    }
    b.bar(-2,7,2,7,K[0]);
  }

  function xLancer(z) {
    const {x,y,s,K,u,over,hit:h,dir}=z;
    const draw=seg(u,.16,1),travel=62*draw+28*out(h)-32;
    // The two barbs open like fins at full penetration. The long central
    // ridge follows the slanted cut from the attacker's own side.
    const b=ink(z,dir>0?.273:PI-.273);
    const tip=-travel,tail=45-96*h*h;
    if(tip<tail && h<.76){
      b.bar(0,tail,0,tip+14,C.steel[0],5);
      b.bar(-1,tail,-1,tip+14,K[3],2);
      for(const m of two){
        const w=m*(6+(over?12:3)*sin(h*PI));
        b.poly(C.steel[0],[0,tip],[w,tip+25],[0,tip+19]);
        b.poly(m<0?C.steel[4]:C.steel[2],[0,tip+2],[.82*w,tip+22],[0,tip+17]);
        b.bar(0,tip+17,w,tip+24,K[2],2);
      }
      b.star(0,tip+3,8,K);
    }
    if(h>0)for(const m of two)for(let i=0;i<(over?6:2);i++){
      const f=seg(h,i*.051,.93);
      if(!f)continue;
      const X=x+m*s*(10+34*f)*(.72+.28*cos(i*2)),Y=y+dir*s*(7*i-9-32*f+17*f*f);
      const q=ink({x:X,y:Y,s:s*(1-f*.55)},m*(.4+f*3+i));
      q.poly(K[0],[-5,-4],[5,-4],[4,2],[0,6],[-4,2]);
      q.poly(K[2],[-4,-3],[4,-3],[3,1],[0,4],[-3,1]);
      q.bar(-4,-2,0,3,C.gold[3]);q.bar(0,3,3,0,C.gold[4]);
    }
  }

  function xBearer(z) {
    const {x,y,s,K,u,over,hit:h,dir}=z;
    // Trap the print in staggered facets, then break the seal outwards.
    for(let j=-2;j<=2;j++){
      const f=out(seg(u,.12*abs(j),.97));
      if(!f)continue;
      const w=1-seg(h,.08,.61),r=over?19:9;
      const b=ink({x:x+s*j*(9+out(h)*r),y:y+dir*s*(26-23*f-h*r),s:s*w},dir*j*(.07+.6*h));
      const l=(over?39:30)-abs(j)*7,tip=-l*f;
      if(w>0){
        b.poly(K[1],[0,tip],[-6,tip+16],[-4,20],[2,26],[6,15],[6,tip+15]);
        b.poly(K[2],[0,tip],[-4,tip+16],[-3,18],[2,24],[0,tip+17]);
        b.poly(K[3],[0,tip],[0,tip+17],[5,tip+16]);
        b.bar(-5,tip+16,0,tip,K[4]);b.bar(0,tip+18,1,13,K[3]);
      }
    }
    if(h>0){
      const r=(over?43:24)*out(h);
      for(let j=0;j<6;j++){
        const b=ink(z,PI*j/3+h*.65);
        b.bar(0,0,0,r,K[1],4);b.bar(0,0,0,r,K[4],2);
        if(over)for(const m of two)for(const h of [.52,.74])
          b.bar(0,r*h,m*r*.21,r*(h+.17),K[3],2);
        b.star(0,r,(over?7:4)*(1-h),K);
      }
    }
  }
  return {xReaper,xHaru,xKnight,xSix,xSable,xSaint,xStranger,xNobody,xLancer,xBearer};
})();
