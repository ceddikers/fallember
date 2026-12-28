'use strict';
// Mid-flight silhouettes. In this space the print covers 35 pixels on either
// side of the origin. The moving edges of the card hide the roots of each shape.
const TPFieldImpact = (() => {
  const {dot,line,oval,polygon,glint,streak}=TPFieldPixel;
  const {C,seg,h1,glow,dim}=TPBrush;
  const {sin,cos,abs,max,PI}=Math, sides=[-1,1];
  const ore=['#160f20','#352838','#71585b','#d6986b','#ffebbc'];
  const heat=['#370d19','#a62a18','#ff6720','#ffbb43','#fff5ba'];
  const moss=['#10191a','#344541','#697560','#b7c276','#fff4c0'];
  const gold=['#381622','#854022','#e49228','#ffd456','#fff9c1'];
  const lift=(u,a,b)=>easeOut(seg(u,a,b));
  const flash=(t,x,y,r,K)=>{
    if(t>=0 && t<1) glint(x,y,r*(1-t)**2,K);
  };

  // A chip leaves a moving edge with an initial impulse, then falls away.
  function chips(u,m,y,K,seed){
    for(let i=0;i<20;i++){
      const t=seg(u,.16*h1(i,seed),.34+.23*h1(i,seed+2));
      if(t<=0||t>=1)continue;
      const x=m*(37+h1(i,4)*20+(9+18*h1(i,9))*t);
      const b=y-(35+125*h1(i,3))*t*(1-t)+17*t;
      const r=(1-t*t)*(1+2*h1(i,5));
      if(r>1.6){
        polygon([[x-r,b],[x,b-r],[x+r,b-1],[x+r*.4,b+r]],K[1]);
        line(x-r,b,x,b-r,K[3]);
      } else dot(x,b,K[t<.4?4:2]);
    }
  }

  const dusk=['#100e21','#32283b','#605066','#ad8592','#ffd6ab'];
  const ivory=['#211120','#6d4645','#c5835c','#ffc994','#fff7d6'];
  const plate=(p,c,col)=>polygon(c.map(([x,y])=>p(x,y)),col);

  // Rockjaw. The initial tremor lifts four fractured rock shelves. The
  // forefeet dig through them in sequence, tearing hot seams in the felt.
  function s6(u){
    for(const m of sides){
      const impact=m<0?.40:.50,t=u-impact;
      const kick=lift(t,0,.16),settle=seg(t,.16,.41)**2;
      const hold=lift(u,0,.29)*(1-seg(u,.71,.94)**2);
      glow(m*53,10,47,heat[2],hold);
      for(let j=0;j<4;j++){
        const b=lift(u,j*.04,.25+j*.04)*hold;
        const a=(7+2*j)*kick*(1-settle),p=(x,y)=>[m*(26+j*9+x*b+a*.5),38+b*y+a*(j%2?-1:1)];
        const h=46+j*6+14*h1(j,m);
        plate(p,[[-4,-5],[2,-h],[22,-h-7],[15,-24],[20,0],[3,3]],dusk[0]);
        plate(p,[[-3,-5],[4,-h+1],[19,-h-4],[14,-23],[21,-1],[5,1]],ore[2]);
        plate(p,[[4,-h+2],[20,-h-5],[10,-h+13],[-1,-h+21]],ore[3]);
        plate(p,[[11,-h+12],[20,-h-4],[14,-25],[19,-2],[7,0]],ore[1]);
        line(...p(2,-h),...p(22,-h-7),ivory[3],2);
        line(...p(0,-5),...p(10,-h+12),heat[kick?3:1],2);
        line(...p(8,-h+18),...p(16,-h+25),ore[0],2);
        line(...p(5,-15),...p(15,-24),heat[kick?2:1]);
        if(kick) {
          line(...p(1,-5),...p(9,-h+12),heat[4]);
          glint(...p(9,-h+15),6*sin(PI*seg(t,0,.28)),heat);
        }
      }
      const strike=seg(t,-.15,0)**3;
      const up=lift(u,.04,.26),ret=seg(t,.06,.35)**2;
      const x=22+36*up-7*strike-30*ret, y=-2-29*up+49*strike+12*ret;
      const a=(i,j)=>[m*(x+i+j*.14),y+j];
      // Four wedges of horn, dark near the tendon and ivory at the tip.
      dim(up*(1-ret),()=>{
        plate(a,[[-34,-8],[-18,-26],[4,-24],[18,-19],[24,-2],[-2,1]],dusk[0]);
        for(let j=0;j<6;j++){
          const dx=-21+j*7;
          plate(a,[[dx,-13],[dx+2,-23],[dx+7,-17],[dx+8,-5]],ore[1]);
          line(...a(dx+2,-23),...a(dx+7,-17),ore[3]);
        }
        for(let i=0;i<4;i++){
          const X=5+i*10;
          const L=20-abs(i-1.5)*4;
          const p=(dx,dy)=>a(X-17+dx,dy-abs(i-1.5)*3);
          if(t>-.08&&t<.26) {
            const lead=1-seg(t,.03,.26);
            streak(...p(-1,L),...p(8*lead,L-52*lead),3*lead,heat);
          }
          plate(p,[[-5,-12],[0,-17],[7,-10],[7,0],[5,10],[-5,L+7],[-3,7],[-7,1]],ore[0]);
          plate(p,[[-5,-10],[0,-15],[6,-10],[6,1],[0,5],[-5,2]],ore[2]);
          line(...p(-4,-10),...p(-4,1),ore[3],2);
          line(...p(-2,-10),...p(3,-7),ore[1],2);
          line(...p(-2,-5),...p(4,-3),ore[1],2);
          line(...p(-4,-10),...p(0,-15),ivory[3]);
          plate(p,[[-4,2],[1,0],[6,2],[3,10],[-4,L+4],[-2,8]],ivory[2]);
          plate(p,[[-4,3],[0,2],[3,5],[-4,L+4],[-1,9]],ivory[3]);
          line(...p(-4,3),...p(0,2),ivory[4]);
          line(...p(1,3),...p(-4,L+4),ivory[4]);
          flash((t-i*.018)/.22,...p(-4,L+4),13,heat);
        }
      });
      if(t>=0) {
        chips(t,m,31,ore,m+84);
        for(let j=0;j<12;j++){
          const f=seg(t,.003*j,.22+.011*j), x=m*(32+j*4);
          streak(x,37,x+9*m*f,37-31*f*h1(j,17),2*(1-f),heat);
        }
      }
    }
  }

  // Sparring Golem. The two shoulders pull the old chains taut, then the
  // closed fists punch up through the cuffs. Stone plates recoil separately.
  function s5(u) {
    for(const m of sides){
      const t=u-(m<0?.39:.48), pull=lift(u,.03,.26), open=seg(t,-.17,0)**2;
      const kick=sin(PI*seg(t,0,.22)),fold=seg(t,.21,.43)**2;
      const k=pull*(1-fold),x=22+(30+7*open)*k,y=17-32*open+7*kick+17*fold;
      const arm=(i,j)=>[m*(x+i+.15*j),y+(j>28?28+(j-28)*.5:j)];
      if(k<=0)continue;
      glow(m*x,y,48,C.jade[2],k);
      dim(k,()=>{
        for(let j=0;j<14;j++){
          const r=j/13;
          const X=m*(29+(x-23)*r+(24-9*open)*sin(PI*r));
          const Y=-40+(y+43)*r+14*(1-open)*sin(PI*r);
          const width=j%2?3:5;
          oval(X,Y,width+1,6,C.steel[0],5);
          oval(X,Y,width,5,C.steel[2],3);
          line(X-width+1,Y-2,X-width+1,Y+2,C.steel[4]);
          dot(X,Y-5,ivory[4]);
        }
        // Wrist and moss-covered knuckles.
        plate(arm,[[-18,-7],[13,-8],[17,12],[10,24],[13,45],[-14,52],[-22,9]],moss[0]);
        plate(arm,[[-16,4],[15,5],[10,20],[10,44],[-11,50],[-19,11]],moss[1]);
        for(let i=3;i>=0;i--) {
          const p=(dx,dy)=>arm(-16+9*i+dx,dy+abs(i-1.65)*3+kick*i);
          plate(p,[[-5,3],[-5,-15],[0,-22],[7,-20],[8,-8],[5,4]],moss[0]);
          plate(p,[[-4,1],[-4,-14],[1,-21],[6,-18],[7,-9],[4,2]],moss[2]);
          plate(p,[[-4,-14],[1,-21],[6,-18],[7,-13],[1,-10]],moss[3]);
          line(...p(-4,-14),...p(1,-21),moss[4],2);
          line(...p(5,-11),...p(4,0),moss[1],2);
          for(let j=0;j<5;j++){
            const h=2+6*h1(i*5+j,m);
            line(...p(j*2-3,-14),...p(j*2-3,-14+h-kick),C.jade[j%2?1:2],2);
            dot(...p(j*2-3,-14),moss[3]);
          }
        }
        plate(arm,[[-20,-12],[-8,-12],[-2,-5],[-14,11],[-22,6]],moss[0]);
        plate(arm,[[-19,-11],[-8,-10],[-5,-6],[-14,8],[-21,5]],moss[2]);
        line(...arm(-19,-10),...arm(-9,-10),moss[4],2);
        for(const n of sides) {
          const p=(i,j)=>arm(n*(i+kick*4),j);
          plate(p,[[0,3],[18,7],[19,17],[15,31],[-2,37]],moss[0]);
          plate(p,[[1,5],[16,8],[17,17],[14,28],[1,34]],moss[n<0?2:1]);
          line(...p(1,6),...p(16,9),moss[3],2);
          line(...p(1,34),...p(14,28),moss[3],2);
          line(...p(2,19),...p(16,17),heat[t<0?1:3],2);
          line(...p(11,26),...p(15,21),moss[0]);
          line(...p(8,12),...p(14,11),moss[3]);
          dot(...p(13,13),moss[4]);
        }
        for(const [w,h,j] of [[13,17,0],[10,15,2],[8,12,4],[5,8,1],[2,5,3]])
          polygon([arm(-w,19),arm(0,19-h),arm(w,19),arm(0,19+h)],t>=0?gold[j]:moss[j]);
        if(t>=0){
          glow(...arm(0,19),27,gold[2],.73);
          flash(t/.27,...arm(0,19),17,gold);
        }
      });
      chips(t,m,-19,moss,41+m);
    }
  }

  // Millstone Man. An ochre sail mill drives a granite wheel on the
  // opposite side. A sheaf bends towards the rim and breaks into flour.
  function c4(u){
    const start=lift(u,0,.31), end=seg(u,.69,.94)**2;
    const hit=seg(u,.29,.44)**2,k=start*(1-end);
    const a=u*2.9+2.5*smooth(seg(u,.36,.85));
    for(const m of sides) {
      const x=17+(40-5*hit)*k,y=8*m+7-6*k+5*sin(PI*hit);
      const p=(i,j)=>[m*(x+i),y+j];
      glow(...p(0,0),48,gold[2],k);
      dim(k,()=>{
        for(let j=0;j<4;j++){
          const h=lift(u,j*.037,.28+.043*j)*(1-end);
          const stem=t=>[m*(33+(9+11*j)*h*t+7*sin(u*8+j)*t-14*hit*t),35-(74-j*7)*h*t];
          line(...stem(0),...stem(.56),gold[2],2);
          line(...stem(.56),...stem(1.09),gold[3]);
          for(let i=0;i<8;i++){
            const s=i%2?1:-1,[X,Y]=stem(.58+i*.06);
            const X1=X+m*(j+s*5)*h,Y1=Y-(6-s*j)*h;
            polygon([[X,Y],[X1,Y1],[X-m*s,Y-4*h]],C.straw[s>0?3:2]);
            line(X,Y,X1,Y1,C.straw[s>0?4:3]);
          }
        }
        if(m>0){
          // Four linen sails pitched around a single wooden axle.
          plate(p,[[-7,2],[6,2],[13,37],[-11,37]],ore[0]);
          plate(p,[[-6,3],[5,3],[10,36],[-9,36]],ore[3]);
          plate(p,[[0,4],[6,2],[10,36],[3,36]],ore[2]);
          plate(p,[[-12,0],[-1,-22],[11,0]],heat[1]);
          line(...p(-12,0),...p(-1,-22),heat[3],2);
          for(let j=0;j<3;j++) {
            const H=14+8*j;
            line(...p(-2,H),...p(-2,H+4),ore[0],3);line(...p(-2,H),...p(-2,H+1),gold[4]);
          }
          for(let j=0;j<4;j++){
            const b=a+j*PI/2,v=(l,h)=>p(k*(l*cos(b)-h*sin(b)),k*(l*sin(b)+h*cos(b)));
            plate(v,[[6,0],[29,0],[28,10],[8,5]],ore[0]);
            plate(v,[[7,1],[28,1],[27,9],[9,4]],ivory[3]);
            for(let i=11;i<29;i+=5)line(...v(i,1),...v(i,2+i*.23),ore[2]);
            line(...v(0,0),...v(29,0),ore[1],3);
            line(...v(0,-1),...v(29,-1),ivory[4]);
          }
          oval(...p(0,0),5,5,ore[0]);oval(...p(0,0),3,3,gold[3]);
        } else {
          for(let j=6;j>0;j--)oval(...p(j,2),21,21,C.ash[j===6?0:1]);
          for(const [r,j] of [[22,0],[21,4],[20,3],[14,1],[12,2],[6,0]])oval(...p(0,0),r,r,C.ash[j]);
          for(let j=0;j<16;j++){
            const b=a+j*PI/8;
            for(const f of [0,.085])line(...p(11*cos(b+f),11*sin(b+f)),...p(20*cos(b+f+.17),20*sin(b+f+.17)),C.ash[f?4:1]);
          }
          const hub=[0,1,2,3].map(j=>p(6*cos(a+j*PI/2),6*sin(a+j*PI/2)));
          polygon(hub,gold[2]);line(...hub[0],...hub[1],gold[4]);oval(...p(0,0),2,2,ore[0]);
        }
      });
      flash((u-.44)/.24,m*38,15,14,gold);
      for(let i=0;i<24;i++){
        const t=seg(u,.41+.18*h1(i,m),.76+.23*h1(i,7));
        if(t<=0||t>=1)continue;
        const X=m*(36+(11+32*h1(i,2))*easeOut(t)), Y=22-58*h1(i,1)*t*(1-t)+22*t*t;
        line(X,Y,X+m*5*(1-t),Y+3*sin(i+t*6),gold[t<.55?4:2],i%3===0?2:1);
      }
    }
  }
  // Glutton. Pieces of a defeated army tumble towards the incandescent
  // stomach. Armour shutters close over the last sword before the belch.
  function scrap(m,i,u){
    const t=seg(u,.05+i*.08,.36+i*.068);
    if(t<=0 || t>=1)return;
    const a=(1-t)*(i%2?-3.1:3.6)+.33*i+m*.47;
    const x=72-45*t*t,y=(i%2?-1:1)*(46-6*i)*(1-t)-11*sin(PI*t);
    const c=cos(a),s=sin(a),r=sin(PI*lift(t,0,1)*.5);
    const p=(l,h)=>[m*(x+r*(c*l-s*h)),y+r*(s*l+c*h)];
    const steel=t>.73?heat:C.steel;
    if(i===1||i===4){
      plate(p,[[-8,-9],[0,-12],[9,-9],[8,4],[0,13],[-8,4]],ore[0]);
      plate(p,[[-7,-8],[0,-11],[8,-8],[7,3],[0,11],[-7,3]],gold[2]);
      plate(p,[[-5,-7],[0,-9],[6,-7],[5,2],[0,8],[-5,2]],steel[1]);
      plate(p,[[0,-9],[6,-7],[5,2],[0,8]],steel[2]);
      line(...p(-6,-7),...p(0,-10),gold[4]);
      line(...p(-3,0),...p(4,0),gold[3],2);
      line(...p(0,-5),...p(0,4),gold[4],2);
    }else{
      plate(p,[[-4,-6],[0,-13],[4,-6],[3,8],[-3,8]],steel[0]);
      plate(p,[[-3,-5],[0,-12],[3,-5],[2,8],[-2,8]],steel[2]);
      line(...p(0,-11),...p(0,8),steel[4],2);
      line(...p(0,8),...p(0,16),ore[2],3);
      line(...p(-6,8),...p(6,8),gold[2],4);
      line(...p(-6,7),...p(6,7),gold[4]);
    }
  }
  function xGlutton(u) {
    const swallow=seg(u,.39,.55)**3,flare=sin(PI*seg(u,.55,.83));
    const heatUp=lift(u,0,.35)*(1-seg(u,.68,.93)**2);
    const r=heatUp*(67+6*flare-11*swallow);
    if(!r)return;
    const y=2+7*swallow-8*flare;
    dim(heatUp,()=>{
      // Rounded plates of armour follow the arc of the belly.
      for(const [d,j] of [[1.07,0],[1.01,1],[.96,2],[.73,3]])
        oval(0,y,r*d,48*d*heatUp,d<1?heat[j]:dusk[j]);
      for(const m of sides){
        glow(m*42,y,51,heat[2],.9*heatUp);
        for(let j=-3;j<=3;j++){
          const a=j*.31+.065*sin(16*u+j),b=swallow*8*(1-.4*flare);
          const p=(i,h)=>[m*((r+4+heatUp*i)*cos(a)-h*sin(a)),y+(47+i)*heatUp*sin(a)+h*cos(a)];
          const l=-9-b-(3-abs(j))*1.3;
          plate(p,[[2,-10],[6,6],[1,11],[l,5],[l-4,-1]],dusk[0]);
          plate(p,[[1,-8],[5,5],[0,8],[l+2,4],[l-1,0]],dusk[2]);
          plate(p,[[1,-8],[4,2],[l-1,0]],dusk[3]);
          line(...p(1,-8),...p(l-1,0),ivory[3]);
          line(...p(l,4),...p(1,10),heat[3],2);
          line(...p(3,-5),...p(4,3),ore[1],3);
          dot(...p(1,0),ivory[4]);
          line(...p(-3,-2),...p(l,1),heat[2]);
          line(...p(-2,4),...p(l+2,2),ore[1]);
        }
        for(let j=0;j<6;j++) {
          const a=5*u+j*PI/3;
          const X=m*(r*.72*cos(a)),Y=y+38*sin(a);
          if(m*X>31) {
            line(X,Y,X-4*m,Y+7,heat[3],2);
            dot(X+1,Y,heat[4]);
          }
        }
        for(let i=0;i<5;i++)scrap(m,i,u);
        if(u>.37 && u<.76) {
          const shut=seg(u,.38,.56), spread=1-seg(u,.58,.76);
          for(const n of sides) {
            const X=m*(50+5*flare),Y=y+n*(28*(1-shut)+3);
            const p=(a,b)=>[X+m*a*spread,Y+n*b*spread];
            plate(p,[[-14,3],[14,3],[13,10],[0,16],[-13,10]],dusk[0]);
            for(let i=0;i<3;i++) {
              const dx=i*9-13+(n===1?3:0);
              plate(p,[[dx,8],[dx+7,9],[dx+4,-6]],heat[3]);
              line(...p(dx+1,7),...p(dx+4,-5),heat[4]);
            }
          }
        }
        if(u>=.53) {
          for(let i=0;i<17;i++){
            const t=seg(u,.53+h1(i,m)*.09,.78+.17*h1(i,m+2));
            const X=m*(41+t*(10+30*h1(i,8))),Y=9-t*(18+44*h1(i,4));
            streak(X,Y,X-m*7,Y+14*(1-t),1.7*sin(PI*t),heat);
          }
          flash((u-.55)/.2,m*44,1,23,heat);
        }
      }
    });
  }

  // Hoard Keeper wakes. Its head lifts on the left. The hand on the right
  // tightens over one ruby as the weight of the loose gold shifts.
  function sentinel(u,k){
    const tilt=.39*(1-k)+.09*sin(7*u);
    const x=-18-39*k, y=20-29*k+6*seg(u,.65,.93);
    const p=(i,j)=>[x+i*cos(tilt)-j*sin(tilt),y+i*sin(tilt)+j*cos(tilt)];
    // Swept horns with gold cuffs.
    for(const m of sides){
      const q=(a,b)=>p(m*(10+a),b-11);
      plate(q,[[-6,-2],[0,-16],[8,-24],[13,-36],[12,-16],[4,1]],dusk[0]);
      plate(q,[[-5,-2],[1,-15],[8,-22],[12,-33],[9,-15],[3,0]],ivory[2]);
      line(...q(-4,-3),...q(3,-17),ivory[4],2);
      line(...q(3,-17),...q(11,-30),ivory[3]);
      line(...q(-3,-9),...q(6,-6),gold[2],4);
      line(...q(-3,-11),...q(6,-8),gold[4]);
    }
    plate(p,[[-19,-4],[-12,-20],[1,-27],[14,-18],[20,-5],[11,12],[10,23],[-7,24],[-12,10]],dusk[0]);
    plate(p,[[-17,-4],[-10,-19],[1,-24],[12,-18],[18,-5],[9,11],[9,21],[-6,22],[-11,9]],ivory[1]);
    for(const m of sides){
      const q=(a,b)=>p(m*a,b);
      for(let j=0;j<3;j++){
        const h=10*j-10;
        plate(q,[[8,h-3],[20-j*3,h-11],[16-j*2,h],[8-j,h+6]],ivory[m<0?3:2]);
        line(...q(8,h-3),...q(20-j*3,h-11),ivory[4]);
      }
      plate(q,[[1,0],[15,-8],[11,3],[4,6]],ore[0]);
      const open=lift(u,.38,.45)*(1-seg(u,.71,.88));
      if(open>0) {
        plate(q,[[3,1],[13,-5],[9,-4+7*open],[5,1+3*open]],gold[3]);
        line(...q(7,-1),...q(7,-1+4*open),heat[1],2);
        glow(...q(8,0),12,gold[2],open);
        flash((u-.4)/.22,...q(8,-1),10,gold);
      }
      plate(q,[[0,-22],[14,-12],[4,-5],[0,8]],ivory[m<0?3:2]);
      line(...q(2,-1),...q(16,-11),ivory[4],2);
      plate(q,[[0,1],[6,10],[8,18],[0,19]],ivory[m<0?3:2]);
      line(...q(0,2),...q(6,14),ivory[4]);
      dot(...q(4,15),ore[0]);
      line(...q(3,20),...q(5,22),ivory[3]);
    }
  }
  function coin(x,y,r,f) {
    const h=max(.6,r*abs(cos(f)));
    oval(x,y,r+1,h+1,gold[0]);
    oval(x,y,r,h,gold[2]);
    oval(x,y-1,r,h,gold[3],1);
    line(x-r*.64,y-1-h*.57,x,y-1-h,gold[4]);
  }
  function xHoard(u) {
    const liftHead=lift(u,.09,.39)*(1-seg(u,.63,.95)**2);
    const k=lift(u,0,.25)*(1-seg(u,.71,.94)**2);
    if(k<=0)return;
    dim(k,()=>{
      sentinel(u,liftHead);
      for(const m of sides){
        const t=seg(u,.43,.57);
        glow(m*51,20,49,gold[2],.92,.78);
        for(let j=0;j<5;j++){
          const n=6+j;
          for(let i=0;i<n;i++){
            const x=31+5*k*i;
            const y=37-k*(27-6*j-i*1.1)+5*t*t;
            coin(m*x,y,4,i+j*2.1);
          }
        }
        for(let i=0;i<14;i++){
          const f=seg(u,.43+h1(i,m)*.11,.77+.2*h1(i,7));
          if(f<=0||f>=1)continue;
          const x=m*(33+(10+30*h1(i,4))*sin(PI*f*.85));
          const y=25-(85+205*h1(i,8))*f*(1-f)+14*f;
          const r=(2+2*h1(i,9))*(1-seg(f,.8,1));
          if(r<.4)continue;
          coin(x,y,r,i+f*(7+10*h1(i,1)));
          if(i%4===1)flash((f-.36)/.3,x,y,8,gold);
        }
      }
      const hand=lift(u,.11,.35)*(1-seg(u,.66,.94)**2);
      const curl=seg(u,.29,.48)**2;
      const x=15+40*hand,y=-7+18*curl;
      const p=(a,b)=>[x+a,y+b];
      plate(p,[[-25,-21],[-12,-37],[9,-30],[20,0],[-18,0]],ivory[1]);
      for(let j=2;j>=0;j--){
        const h=j*-7;
        plate(p,[[-24,h-4],[-10,h-18],[13,h-13],[17,h+1]],ivory[2]);
        line(...p(-22,h-5),...p(-10,h-18),ivory[4],2);
        line(...p(-9,h-18),...p(12,h-13),ivory[3],2);
        line(...p(-8,h-16),...p(12,h-11),ivory[1]);
      }
      for(let i=0;i<4;i++){
        const q=(a,b)=>p(-17+i*11+a,b+abs(i-1.5)*2);
        plate(q,[[-6,0],[-4,-10],[2,-14],[7,-8],[5,3],[-5,18]],dusk[0]);
        plate(q,[[-5,0],[-3,-9],[2,-12],[6,-8],[4,2],[-4,16]],ivory[2]);
        plate(q,[[-4,-1],[1,-5],[3,1],[-4,16]],ivory[3]);
        line(...q(-3,-1),...q(-4,14),ivory[4],2);
        line(...q(-4,-5),...q(4,-3),ivory[1],2);
        line(...q(-4,-7),...q(0,-11),ivory[4]);
      }
      const X=54,Y=26;
      for(const [w,j,c] of [[9,0,ore],[8,1,C.red],[6,2,C.red],[4,3,C.red]])polygon([[X-w,Y],[X,Y-w],[X+w,Y],[X,Y+w]],c[j]);
      flash((u-.48)/.31,X,Y,15,C.red);
    });
  }
  return {s6,s5,c4,xGlutton,xHoard};
})();

