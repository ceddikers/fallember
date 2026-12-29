'use strict';
// The open lane runs away from the slot. Reflect the course horizontally,
// but keep sails, waterlines and gravity upright for both seats.
const TPFieldTide=(()=>{
  const {dot,line,oval,polygon,glint,arc,streak}=TPFieldPixel;
  const {C,dim,h1,glow,seg}=TPBrush;
  const {PI,sin,cos,max,min,abs}=Math;
  const sea=['#081329','#154476','#1d94be','#6ee0dc','#eaffff'];
  const frost=['#141638','#4850ad','#788ff8','#b9e5ff','#ffffff'];
  const cream=['#321329','#952e22','#f49229','#ffdc70','#fffdea'];
  const orchid=['#240e31','#542354','#a44491','#f096c0','#fff7e2'];
  const timber=['#190f23','#5f2730','#a34c38','#f29849','#ffdb9b'];
  const brass=['#2e1522','#763323','#bf6920','#ffbf47','#fff6c4'];
  const navy=['#090b21','#1c1f42','#3d4e71','#85aabe','#daeeed'];
  const flat=(u,a,b)=>smooth(seg(u,a,b));
  const pop=(u,a,b)=>1-(1-seg(u,a,b))**3;
  const rig=(x,y,m=1,z=1,angle=0)=>{
    const c=cos(angle)*z,s=sin(angle)*z;
    return (i,j)=>[x+m*(i*c-j*s),y+j*c+i*s];
  };
  const plate=(p,color,...coords)=>polygon(coords.map(([x,y])=>p(x,y)),color);
  const bar=(p,a,b,x,y,color,w=1)=>line(...p(a,b),...p(x,y),color,w);

  // The different planes of the water catch and lose the light in sequence.
  function surface(x,y,r,u,K=sea){
    for(let i=0;i<27;i++){
      const depth=h1(i,9),t=(h1(i,4)+1.5*u)%1;
      const X=x+(h1(i,2)*2-1)*r+4*sin(15*u+i),Y=y+18*depth;
      const w=(4+12*h1(i,3))*sin(t*PI);
      line(X-w,Y,X+w,Y,K[1],3);
      line(X-w,Y-1,X+w*(1-depth),Y-1,K[i%4?2:3]);
      if(i%5===0)dot(X,Y-1,K[4]);
    }
  }
  function spray(x,y,t,n,reach,height,seed){
    if(t<=0||t>=1)return;
    for(let i=0;i<n;i++){
      const a=(t-h1(i,seed)*.14)/(.48+h1(i,seed+1)*.38);
      if(a<=0||a>=1)continue;
      const dx=reach*(h1(i,seed+2)*1.66-.68),dy=height*(.18+.82*h1(i,seed+3));
      const at=v=>[x+dx*v,y-4*dy*v*(1-v)];
      line(...at(max(0,a-.055)),...at(a),sea[2],i%4?1:2);
      dot(...at(a),sea[4]);
    }
  }

  // Two Admirals. The stern comes about first. Each bank of guns rolls
  // the hull back and a strip of fire reflects beneath its own broadside.
  function xAdmirals(u,{side:m,dir}){
    const run=flat(u,0,.9),rise=pop(u,0,.31),out=flat(u,.73,1);
    const fire=[.39,.52].map(t=>seg(u,t,t+.38));
    const roll=fire.reduce((v,t)=>v+sin(t*PI*2)*(1-t)**2,0);
    const water=dir*82+22;
    const x=m*(89-35*run-8*roll),y=water-14+sin(16*u)*3+3*roll;
    const z=.53+.47*rise-.25*out;
    const p=rig(x,y,m,z,-.09+.07*sin(14*u)+.14*roll);
    surface(m*61,water-4,49,u);
    // Rigging and the pennants of two rival fleets flying on a shared hull.
    for(const [a,h,w,K] of [[-18,47,19,C.red],[11,64,24,C.sky]]){
      bar(p,a,-h,-37,0,navy[2]);bar(p,a,-h,42,-7,navy[2]);
      bar(p,a,1,a,-h,timber[0],4);bar(p,a,1,a,-h,timber[3],2);
      oval(...p(a,-h),2,2,brass[3]);
      for(let j=0;j<21;j++){
        const top=-h+1+2*sin(j*.33+u*22)+j*.13;
        bar(p,a-j,top,a-j,top+8-j*.26,K[j%8<3?3:2]);
      }
      for(const [top,len,half] of [[-h+12,14,w*.52],[-h+29,h-37,w*.73]]){
        const bend=(i,j)=>p(a+i+(.19*j+3*sin(PI*j/len))*(1+.28*cos(u*20)),top+j+.01*i*i);
        plate(bend,navy[0],[-half,0],[half,0],[half+1,len/2],[half-1,len],[-half-2,len],[-half+2,len/2]);
        for(let j=1;j<len;j++){
          const k=j/len,bulge=sin(k*PI);
          bar(bend,-half+2*bulge,j,half-1,j,K[1]);
          bar(bend,-half+3*bulge,j,half-4,j,K[2]);
          bar(bend,-half+3*bulge,j,-half+6,j,K[3]);
        }
        bar(bend,-half-2,0,half+2,0,brass[3],2);
        bar(bend,-half,len,half,len,brass[2]);
        glint(...bend(1,len*.52),min(7,len*.38)*z,cream);
      }
    }
    bar(p,27,0,53,-15,timber[1],4);bar(p,27,-1,53,-16,brass[3]);
    plate(p,timber[0],[-43,-13],[-20,-12],[-18,-4],[26,-4],[46,-11],[32,13],[17,18],[-33,16]);
    plate(p,timber[2],[-40,-11],[-22,-10],[-18,-2],[26,-2],[41,-7],[31,11],[-32,12]);
    plate(p,timber[1],[-38,5],[35,4],[27,14],[-31,14]);
    bar(p,-39,-4,40,-5,brass[3],2);
    bar(p,-35,10,31,9,timber[3]);
    for(let i=0;i<4;i++)bar(p,-38+4*i,-9,-38+4*i,-6,cream[3],2);
    for(let i=0;i<6;i++){
      const a=-29+11*i;
      bar(p,a-2,2,a+2,2,navy[0],6);
      bar(p,a-2,-1,a+2,-1,brass[2]);
      oval(...p(a+2,3),2,2,navy[3]);oval(...p(a+3,3),1,1,navy[0]);
    }
    for(let i=0;i<13;i++){
      const t=(i/13+u*1.26)%1;
      const [X,Y]=p(43-94*t,8+7*sin(t*PI)+2*sin(23*t));
      oval(X,Y,3+5*t,2,sea[2]);line(X-4,Y-1,X+3,Y-1,sea[4]);
    }
    for(const [j,t] of fire.entries()){
      if(!t||t>=1)continue;
      const a=j?-19:16,[X,Y]=p(a,3);
      const burst=1-seg(t,.04,.42)**2;
      glow(X,Y,40,cream[2],burst);
      for(let i=0;i<5;i++){
        const X1=X+m*(i-2)*7;
        streak(X1,Y,X1+m*(7+3*i)*burst,Y+(7+12*(i%2))*burst,5*burst,cream);
        line(X1-4,water+7+i*2,X1+6,water+7+i*2,cream[burst>.57?3:2],2*burst);
      }
      glint(X,Y,15*burst,cream);
      for(let i=0;i<8;i++){
        const v=seg(t,i*.034,1),r=(6+6*h1(i,j))*sin(PI*v);
        const xx=X+m*((i-3)*5+15*v),yy=Y+9*sin(v*PI)-32*v*v+6*sin(i+v*3);
        dim(1-v,()=>{
          oval(xx,yy,r,r,navy[1]);oval(xx,yy-2,r*.93,r*.8,navy[2]);
          oval(xx,yy-5,r*.67,r*.5,v<.41?cream[3]:navy[3]);
        });
      }
    }
    spray(m*23,water+4,seg(u,.42,.94),19,52*m,31,4);
  }

  // Anchor Man. The shank swings on a taut chain. On contact the shank
  // stops, but the links keep travelling and fold down in a travelling wave.
  function xAnchor(u,{side:m,dir}){
    const swing=flat(u,0,.43),drop=seg(u,.2,.43)**2,hit=seg(u,.43,.95);
    const bounce=sin(hit*15)*(1-hit)**3,sink=flat(u,.67,.94);
    const water=dir*76+30;
    const x=m*(98-44*swing+4*bounce-13*sink),y=water-18-46*(1-drop)-10*bounce+34*sink;
    const angle=-.57+1.54*(1-swing)+.22*bounce;
    const p=rig(x,y,m,1.37+.18*swing,angle);
    surface(m*57,water-3,52,u);
    const [a,b]=p(0,-36);
    const chain=t=>[a+(m*119-a)*t-11*m*sin(PI*t)*bounce,
      b+(water-126-b)*t+sin(PI*t)*(13+11*sin(t*9-hit*12))*hit];
    for(let i=0;i<9;i++){
      const t=i/9, [X,Y]=chain(t),[xx,yy]=chain(t+1/9);
      line(X,Y,xx,yy,navy[0],7);line(X,Y,xx,yy,navy[2],4);
      const w=i%2?2:5;
      oval(X,Y,w+1,7,navy[0],4);oval(X,Y,w,6,navy[3],2);
      line(X-w,Y-3,X-w+1,Y+1,navy[4]);
    }
    glow(x,y,66,sea[2],.67);
    const [X,Y]=p(0,-32);
    for(const [r,col,t] of [[15,0,9],[13,2,6],[11,4,1]])oval(X,Y,r,r,navy[col],t);
    for(const d of [-1,1]){
      const q=(i,j)=>p(d*i,j);
      plate(q,navy[0],[-1,-25],[5,-25],[5,5],[12,-1],[16,-9],[10,-7],[21,-23],[26,-3],[21,-6],[15,7],[0,17]);
      plate(q,navy[d<0?3:2],[0,-24],[3,-24],[3,9],[13,1],[18,-11],[13,-10],[20,-20],[23,-6],[20,-9],[14,5],[0,14]);
      plate(q,navy[1],[0,14],[13,4],[21,-11],[14,0],[2,9]);
      plate(q,cream[3],[12,-8],[20,-21],[19,-13]);
      bar(q,0,14,14,4,navy[4],2);bar(q,13,-9,20,-21,navy[4],2);
    }
    bar(p,-16,-19,16,-19,navy[0],10);
    bar(p,-15,-19,15,-19,brass[2],7);bar(p,-15,-21,15,-21,brass[4],2);
    for(let i=-1;i<=1;i++)bar(p,-3,i*3-11,3,i*3-9,brass[3],3);
    if(!hit)return;
    glint(...p(0,13),25*sin(PI*seg(hit,0,.3)),cream);
    // A single curling breaker crosses the flukes and carries the spray away.
    const k=sin(PI*hit),front=pop(hit,0,.8);
    const q=(i,j)=>[m*(48+51*front+i*k),water+j*k];
    plate(q,sea[0],[-65,7],[-29,-10],[-17,-32],[-12,-45],[1,-54],[14,-49],[19,-35],[8,-38],[4,-25],[22,2]);
    plate(q,sea[1],[-62,5],[-20,-23],[-10,-45],[2,-51],[14,-41],[2,-36],[0,-23],[14,2]);
    for(let i=0;i<3;i++)plate(q,sea[i+1],[-62+9*i,6],[-23+6*i,-19],[-9+5*i,-43],[-16+5*i,-16]);
    for(const [i,j,r] of [[-16,-32,6],[-10,-45,7],[0,-51,8],[11,-46,7],[17,-38,5]]){
      oval(...q(i,j),r*k,r*k,sea[3]);oval(...q(i,j-2),r*.79*k,r*.7*k,sea[4]);
    }
    spray(m*62,water,hit,54,m*74,84,14);
    for(let j=0;j<3;j++){
      const v=seg(hit,.08*j,1);
      arc(m*59,water+4*j,57*pop(v,0,1),9,-.11,3.4,5*(1-v),sea);
    }
  }

  // The Eight. A long shell comes out of the sunset. The oars pass
  // through the rowlocks as the crew leans and the wake widens astern.
  function xEight(u,{side:m,dir}){
    const horizon=dir*85-16,sky=m*74;
    const sun=horizon-17+15*flat(u,.3,.88);
    glow(sky,sun,51,cream[2],.96);
    for(const [r,i] of [[23,2],[21,3],[18,4]])oval(sky,sun,r,r,cream[i]);
    for(let i=0;i<6;i++)line(sky-19,sun+4+3*i,sky+19,sun+4+3*i,orchid[i<3?3:2],i<2?1:2);
    for(let j=0;j<3;j++){
      const X=m*(17+24*u+9*j),Y=sun-10+5*sin(j*5+3*u);
      for(const d of [-1,1])line(X,Y,X+d*(4+j),Y-2-3*cos(14*u+j),navy[0],2);
    }
    const shore=rig(m*59,horizon,m);
    plate(shore,orchid[0],[-56,2],[-39,-6],[-27,-16],[-12,-6],[1,-3],[37,-4],[56,-12],[62,2]);
    for(let j=0;j<33;j++){
      const w=53-6*h1(j,8),y=horizon+j*2,X=m*(61+4*sin(13*u+j));
      line(X-w,y,X+w,y,j<10?orchid[1]:navy[1],2);
      const a=12+7*sin(j*6+u*20);
      line(sky-a,y,sky+a,y,j%3?orchid[3]:cream[3]);
      for(let i=0;i<3;i++){
        const x=X+((j*37+i*23+u*41)%77)-43;
        line(x,y,x+8,y,j%3?navy[2]:orchid[2]);
      }
    }
    const push=flat(u,.37,.58),glide=flat(u,.1,.85);
    const x=m*(86-23*glide-17*push),y=horizon+10+glide*17;
    const z=.61+.4*glide,p=rig(x,y,m,z,-.16);
    for(let i=0;i<7;i++){
      const v=(i*.14+u*2)%1;
      const [A,B]=p(22+74*v,4+v*21),[X,Y]=p(-53+81*v,7+v*17);
      streak(A,B,X,Y,2*(1-v),sea);
    }
    plate(p,timber[0],[-61,-8],[-46,-3],[42,-3],[54,-7],[44,7],[-44,7]);
    plate(p,timber[2],[-60,-7],[-46,-1],[42,-1],[53,-5],[44,5],[-44,5]);
    bar(p,-47,-2,43,-2,brass[3],2);
    bar(p,-44,5,42,5,orchid[3],2);
    for(let i=0;i<8;i++){
      const t=u-i*.006,drive=flat(t,.33,.59),lift=flat(t,.59,.72);
      const a=i*11-39,lean=-6+12*drive-7*lift,reach=-12+24*drive-18*lift;
      const K=i===0?cream:orchid;
      bar(p,a,-5,a+lean,-14,navy[0],6);
      bar(p,a,-6,a+lean,-13,K[2],4);
      oval(...p(a+lean,-17),3*z,3*z,cream[0]);bar(p,a+lean-3,-19,a+lean+3,-19,K[3],2);
      bar(p,a+lean,-13,a-reach*.39,-7,cream[4],2);
      bar(p,a-reach*.39,-7,a+reach,17-9*lift,timber[0],3);
      bar(p,a-reach*.39,-7,a+reach,17-9*lift,brass[3]);
      const tip=a+reach,low=17-9*lift;
      bar(p,a+reach*.72,low-6,tip,low,orchid[1],5);
      bar(p,a+reach*.72,low-6,tip,low,cream[4],2);
      const [X,Y]=p(tip,low);
      const splash=seg(t,.38,.68);
      if(splash>0&&splash<1){
        arc(X,Y,8,4,-.6,3.2,3*sin(PI*splash),sea);
        spray(X,Y,splash,4,m*14,15,i+8);
      }
    }
    glint(...p(-51,0),11*sin(PI*seg(u,.4,.8)),cream);
  }

  function soap(x,y,r,t){
    if(t<=0||t>=1)return;
    if(t<.76){
      const R=r*pop(t,0,.43)*(1+.15*seg(t,.68,.76));
      glow(x,y,1.55*R,sea[2],.59);
      dim(.42,()=>oval(x,y,R,R,sea[1]));
      oval(x,y,R,R,sea[3],1);
      arc(x,y,R*.95,R*.95,.32,2.5,R*.21,orchid);
      arc(x,y,R*.97,R*.97,-.51,-2.83,R*.19,C.ice);
      glint(x-R*.59,y-R*.53,R*.36,C.ice);
    }else{
      const k=(t-.76)/.24;
      for(let j=0;j<13;j++){
        const a=j*PI*2/13,d=r*(1+.32*k);
        streak(x+d*cos(a),y+d*sin(a),x+(d+9)*cos(a),y+(d+9)*sin(a),2*(1-k),j%3?sea:orchid);
      }
      glint(x,y,r*.67*(1-k),C.ice);
    }
  }

  // Laundress. A sheet winds up out of a wicker washtub. Its striped
  // edge switches from the far to the near side with each turn.
  function xWash(u,{x,y,s,side:m,dir}){
    const X=m*73,Y=dir*76+49,spin=u*15;
    const top=90*pop(u,0,.3)*(1-flat(u,.67,1));
    const p=rig(X,Y,m,.85+.15*pop(u,0,.2),.08*sin(spin));
    oval(X,Y,34,11,timber[0]);oval(X,Y,31,9,sea[2]);
    for(let i=0;i<9;i++){
      const w=32-i;
      bar(p,-w,2*i,w,2*i,timber[1],3);
      for(let a=-w+(i%2)*4;a<w;a+=8)bar(p,a,i*2,min(a+5,w),i*2,timber[i%2?3:2],2);
    }
    for(let i=0;i<14;i++){
      const [a,b]=p(-29+i*4.4,2*sin(22*u+i)-4),r=4+3*sin(19*u+i*.7);
      oval(a,b,r,r,sea[2]);oval(a,b-2,r*.83,r*.78,sea[4]);
    }
    for(let i=0;i<10;i++){
      const t=(i*.1+u*1.72)%1;
      arc(X,Y-4-t*top,22+17*t,6+4*t,spin+i,spin+i+4.7,6*sin(PI*t),sea);
    }
    for(let i=0;i<18;i++){
      const t=seg(u,.04+h1(i,1)*.45,.68+h1(i,3)*.31);
      const a=i+spin*(1-.5*t);
      soap(X+m*(24+22*t)*sin(a),Y-96*t+9*cos(a),4+6*h1(i,4),t);
    }
    // Lay out the back folds first. The white silk wraps the foam.
    const cloth=(i,j)=>{
      const t=i/56,a=t*11-spin;
      return [X+m*(13+21*t+j)*cos(a),Y-7-t*top+8*sin(a)-j*.47];
    };
    for(const near of [false,true])for(let i=0;i<56;i++){
      const v=sin(i/56*11-spin);
      if((v>=0)!==near)continue;
      const w=5+i/7;
      for(const [a,b,col] of [[-w,w,navy[1]],[1-w,w-1,near?frost[v>.45?4:3]:frost[2]],[2-w,4-w,orchid[3]]]){
        polygon([cloth(i,a),cloth(i+1,a),cloth(i+1,b),cloth(i,b)],col);
      }
      line(...cloth(i,w),...cloth(i+1,w),frost[4]);
    }
    for(const [i,t] of [.29,.53].entries()){
      const [a,b]=cloth(45-i*19,5);
      glint(a,b,14*sin(PI*seg(u,t,t+.18)),i?orchid:frost);
    }
    soap(x,y,40*s,seg(u,.06,.81));
  }

  // The Two Who Stayed. The trailing bird follows the first bird's climb,
  // banks underneath it and draws even. Their paths close into a heart.
  function xTwo(u,{side:m,dir}){
    const X=m*58,Y=dir*90;
    const path=(t,j)=>{
      const a=seg(t-.072*j,0,.59-.072*j),v=a*PI*1.6;
      const meet=flat(t,.32,.59),dive=flat(t,.69,.96);
      const sx=61+44*cos(v+PI)-21*j*sin(v);
      const sy=dir*(57+44*sin(v*.59))+j*21;
      const x=m*sx+(X+m*(j?12:-12)-m*sx)*meet;
      return [x*(1-dive), (sy+(Y-sy)*meet)*(1-dive),v];
    };
    for(const j of [1,0]){
      const K=j?frost:cream;
      for(let i=0;i<3;i++){
        const tail=t=>{
          const [x,y]=path(u-t*.39,j);
          return [x+m*sin(t*PI)*(i-1)*9,y+sin(t*8+u*8+i)*7*t];
        };
        for(let k=16;k>=1;k--){
          const t=k/16,a=tail(t),b=tail(t-1/16);
          line(...a,...b,K[1],7-6*t);line(...a,...b,K[2],5-4*t);
          line(...a,...b,K[i?3:4],2);
          if(k%4===0)glint(a[0],a[1]+sin(i+k+u*8)*9,3,K);
        }
      }
    }
    const order=u<.4?[0,1]:[1,0];
    for(const j of order){
      const [x,y,v]=path(u,j),meet=flat(u,.37,.59);
      const z=pop(u,.07*j,.16+.07*j)*(1-flat(u,.73,.94))*(.8+.19*cos(v+3*j)+.16*meet);
      if(z<.03)continue;
      const K=j?frost:cream,wing=sin(18*u-1.3*j)*(1-meet)-meet;
      const p=rig(x,y,j?-m:m,z,.43*cos(v)*(1-meet)+flat(u,.67,.9)*(-dir));
      glow(x,y,31*z,K[2],1);
      for(let k=5;k>=0;k--){
        const a=-13-k*3,b=wing*(12+k*3)+k*3-12;
        plate(p,K[1],[2,2],[-10,-7],[a,b],[a+6,b+10],[-9,10]);
        plate(p,K[2],[0,2],[-10,-5],[a,b],[a+9,b+8]);
        bar(p,-3,1,a,b,K[3],2);bar(p,-8,-2,a,b,K[4]);
      }
      plate(p,K[0],[10,-4],[8,-9],[0,-8],[-12,4],[-19,17],[-3,13],[7,5]);
      plate(p,K[2],[9,-4],[7,-7],[0,-6],[-9,5],[-16,14],[-2,11],[6,5]);
      plate(p,K[3],[8,-2],[2,-3],[-6,11],[3,8]);
      plate(p,brass[3],[8,-2],[14,0],[8,-5]);
      bar(p,4,-4,7,-4,K[0],2);dot(...p(6,-5),K[4]);
      streak(...p(2,-6),...p(-11,-14),3,K);
      streak(...p(0,-6),...p(-15,-8),2,K);
      glint(...p(-5,6),10*sin(PI*seg(u,.4,.59)),K);
    }
    const k=sin(PI*seg(u,.57,.88));
    if(k>0){
      const p=rig(X,Y-8,m,k);
      glow(X,Y,29,orchid[3],k);
      plate(p,orchid[1],[0,-5],[5,-9],[11,-6],[10,0],[0,11],[-10,0],[-11,-6],[-5,-9]);
      plate(p,orchid[3],[0,-3],[5,-7],[9,-5],[8,0],[0,8],[-8,0],[-9,-5],[-5,-7]);
      glint(X,Y-7,17*(1-seg(u,.59,.73)),cream);
    }
  }
  return {xAdmirals,xAnchor,xEight,xWash,xTwo};
})();
