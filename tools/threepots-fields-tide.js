'use strict';
// Use the card edge as the gunwale, the anchor stock or the source of the spray.
// Each side has a little underlap so the shapes stay attached during the lift.
const TPFieldTide = (() => {
  const {dot,line,oval,polygon,glint,arc,streak}=TPFieldPixel;
  const {C,dim,h1,glow,seg}=TPBrush;
  const {PI,sin,cos,round,max,min,abs}=Math, sides=[-1,1];
  const sea=['#081329','#154476','#1d94be','#6ee0dc','#eaffff'];
  const frost=['#141638','#4850ad','#788ff8','#b9e5ff','#ffffff'];
  const cream=['#321329','#952e22','#f49229','#ffdc70','#fffdea'];
  const orchid=['#240e31','#542354','#a44491','#f096c0','#fff7e2'];

  // A short arc of drops. The head and tail follow the same parabola.
  function spray(m,x,y,u,n,reach,height,seed) {
    if(u<=0 || u>=1)return;
    for(let i=0;i<n;i++) {
      const a=(u-h1(i,seed)*.2)/(.52+h1(i,seed+1)*.42);
      if(a<=0 || a>=1)continue;
      const dx=reach*(h1(i,seed+2)*1.66-.75),dy=height*(.24+.76*h1(i,seed+3));
      const at=t=>[m*(x+dx*t),y-4*dy*t*(1-t)];
      line(...at(max(0,a-.065)),...at(a),sea[2],i%4?1:2);
      dot(...at(a),sea[4]);
    }
  }

  const lift=(u,a,b)=>easeOut(seg(u,a,b));
  const timber=['#190f23','#5f2730','#a34c38','#f29849','#ffdb9b'];
  const brass=['#2e1522','#763323','#bf6920','#ffbf47','#fff6c4'];
  const navy=['#090b21','#1c1f42','#3d4e71','#85aabe','#daeeed'];
  const plate=(p,coords,col)=>polygon(coords.map(([x,y])=>p(x,y)),col);

  // The two flags are stitched to separate yards. A delayed ripple from the
  // near gun reaches each notch a few frames after its wheel rolls back.
  function standard(m,u,shot,k) {
    const K=m<0?C.red:C.sky, x=26+13*k;
    const at=(a,b)=>[m*(x+a),b];
    line(...at(0,-45*k),...at(0,9),timber[0],5);
    line(...at(0,-45*k),...at(0,9),timber[3],2);
    oval(...at(0,-45*k),3,3,brass[2]);
    dot(...at(-1,-46*k),brass[4]);
    for(let j=0;j<39*k;j++) {
      const t=j/(39*k),a=11*t-16*u;
      const snap=sin(PI*seg(shot-.22*t,0,.47));
      const top=round(-39*k+t*(10-9*snap)+sin(a)*2-6*t*t);
      const bottom=round(top+26-3*t);
      const notch=max(0,10-abs(t-.71)*41);
      const col=sin(a+.45)<-.28 ? 1 : 2;
      const X=m*(x+j);
      if(t>.72) {
        line(X,top,X,top+13-(t-.72)*48,K[col]);
        line(X,bottom-13+(t-.72)*48,X,bottom,K[col]);
      } else {
        line(X,top,X,bottom,K[col]);
        if(notch>0)line(X,top+13-notch,X,top+13+notch,brass[2]);
        const star=abs(t-.34);
        if(star<.214) {
          const height=1+9*(1-star/.214)**2;
          line(X,top+13-height,X,top+13+height,brass[3]);
          if(star<.055)line(X,top+11,X,top+15,brass[4]);
        }
      }
      dot(X,top,brass[4]);dot(X,bottom,brass[2]);
    }
  }
  function xAdmirals(u) {
    for(const m of sides) {
      const fire=m<0?.39:.52,shot=seg(u,fire,fire+.43);
      const spread=lift(u,m<0?0:.062,.31)*(1-seg(u,.73,.95)**2);
      if(!spread)continue;
      const recoil=lift(shot,0,.17)*(1-smooth(seg(shot,.24,.84)));
      const x=20+30*spread-10*recoil,y=12+4*recoil+6*(1-spread);
      const p=(a,b)=>[m*(x+a),y+b-.43*a];
      dim(spread,()=>{
        standard(m,u,shot,spread);
        // Riveted gun port and flared brass muzzle.
        plate(p,[[-30,3],[10,2],[9,24],[-31,17]],timber[0]);
        plate(p,[[-30,6],[8,4],[7,18],[-31,15]],timber[2]);
        line(...p(-31,6),...p(8,4),timber[4],2);
        for(const [d,j] of [[11,0],[9,1],[6,2],[3,3]]) {
          const h=11-d;
          plate(p,[[-25,-d-h*.56],[11,-d*.77-h*.56],[11,d*.77-h*.56],[-25,d-h*.56]],navy[j]);
        }
        for(const i of [-13,3,10]){
          line(...p(i-3,-9),...p(i+3,9),brass[0],6);
          line(...p(i-3,-9),...p(i+3,9),brass[2],4);
          line(...p(i-3,-9),...p(i,0),brass[4],2);
        }
        oval(...p(12,0),5,10,brass[1]);oval(...p(12,-1),4,9,brass[3]);
        oval(...p(13,-1),3,7,navy[0]);
        const X=m*(x+1),Y=y+17;
        for(const [r,j] of [[12,0],[11,2],[9,3],[8,1]])oval(X,Y,r,r,timber[j]);
        for(let i=0;i<8;i++) {
          const a=i*PI/4-.83*recoil+.62*spread;
          line(X,Y,X+8*cos(a),Y+8*sin(a),timber[3],2);
        }
        oval(X,Y,4,4,brass[0]);oval(X,Y,3,3,brass[2]);dot(X-1,Y-1,brass[4]);
      });
      if(!shot || shot>=1)continue;
      const blast=(1-seg(shot,.1,.61))**2;
      const ax=m*62;
      for(let j=0;j<8;j++) {
        const b=seg(shot,.05*j,1);
        if(!b)continue;
        const X=m*(61+sin(PI*b)*(7+10*h1(j,m))),Y=8-(17+20*h1(j,4))*b+7*sin(j*2+b*5);
        const r=(5+7*h1(j,2))*sin(PI*b);
        dim(.93*(1-b*b),()=>{
          oval(X,Y,r,r,C.ash[1]);oval(X,Y-2,r*.91,r*.84,C.ash[2]);
          oval(X+1,Y-4,r*.68,r*.51,b<.42?cream[3]:C.ash[3]);
        });
      }
      glow(ax,8,40,cream[2],blast);
      for(let i=-3;i<=3;i++){
        const a=-.45+i*.42,r=(i%2?13:24)*blast;
        streak(...p(12,-1),ax+m*r*cos(a),8+r*sin(a),6*blast,cream);
      }
      glint(ax,8,18*blast,cream);
      TPFieldFX.sparks(shot*.42,ax,8,cream,m,-.35,14,104,11+m);
    }
  }

  // Whitecaps rise along the outward front, curl over and tear into spray.
  function breaker(m,u,x,y,h,K) {
    if(u<=0 || u>=1)return;
    const s=sin(PI*u), a=lift(u,0,.62);
    const p=(i,j)=>[m*(x+17*a+i*s),y+j*h*s];
    plate(p,[[-29,.2],[-14,-.16],[-8,-.51],[-6,-.88],[1,-1],[8,-.89],[9,-.67],[4,-.71],[2,-.42],[15,.1]],K[0]);
    plate(p,[[-28,.15],[-9,-.42],[-7,-.8],[2,-.92],[4,-.74],[0,-.41],[10,.11]],K[1]);
    for(let j=0;j<3;j++){
      const d=j*3;
      plate(p,[[-27+d*2,.15],[-11+d,-.43],[-5+d*.6,-.83],[-8+d,-.41]],K[j+1]);
    }
    for(const [i,j,r] of [[-8,-.72,4],[-6,-.87,4],[0,-.95,5],[5,-.88,5],[8,-.75,3]]){
      oval(...p(i,j),r*s,r*s,K[3]);oval(...p(i,j-.06),r*s*.82,r*s*.75,K[4]);
    }
  }

  // Each anchor swings on an iron shackle. Once it bites, the mass hangs
  // still for a beat while the loose links oscillate and the water breaks.
  function xAnchor(u) {
    const hit=seg(u,.43,.97),rise=lift(u,0,.26),gone=seg(u,.69,.96)**2,k=rise*(1-gone);
    const bounce=sin(hit*16)*(1-hit)**3;
    for(const m of sides){
      if(k<=0)continue;
      const fall=seg(u,.18,.43)**2, angle=m*.47*(1-fall)+.23*bounce;
      const x=15+42*k+4*sin(fall*PI),y=-21+42*fall+14*gone-8*bounce;
      const p=(a,b)=>[m*(x+a*cos(angle)-b*sin(angle)),y+a*sin(angle)+b*cos(angle)];
      const rain=(u*123)%72;
      for(let j=0;j<19;j++) {
        const X=m*(35+44*h1(j,3)),Y=-45+(rain+72*h1(j,m))%72;
        streak(X,Y,X-2,Y+8,.7,sea);
      }
      const [ax,ay]=p(0,-36);
      dim(k,()=>{
        glow(m*x,y,42,sea[2],.75);
        for(let j=0;j<6;j++){
          const t=1-j/6;
          const X=ax*t+m*((1-t)*34+sin(PI*t)*(8+6*bounce));
          const Y=ay*t-51*(1-t);
          if(Y<-52||Y>ay)continue;
          const width=j%2?2:5;
          oval(X,Y,width+1,6,navy[0],4);oval(X,Y,width,5,navy[2],3);
          line(X-width+1,Y-3,X-width+1,Y+2,navy[4]);
        }
        for(const [r,i] of [[9,0],[8,2],[6,4]])oval(...p(0,-30),r,r,navy[i],i===4?1:5);
        for(const d of sides){
          const Q=(i,j)=>p(d*i,j);
          plate(Q,[[-1,-25],[4,-25],[4,5],[12,-1],[16,-9],[10,-7],[21,-23],[25,-3],[21,-6],[15,7],[0,17]],navy[0]);
          plate(Q,[[0,-24],[3,-24],[3,9],[13,1],[18,-11],[13,-10],[20,-20],[23,-6],[20,-9],[14,5],[0,14]],navy[d<0?3:2]);
          plate(Q,[[0,14],[13,4],[21,-11],[14,0],[2,9]],navy[1]);
          plate(Q,[[12,-8],[20,-21],[19,-13]],cream[3]);
          line(...Q(0,14),...Q(14,4),navy[4]);
          line(...Q(13,-9),...Q(20,-21),navy[4]);
        }
        line(...p(-15,-19),...p(15,-19),navy[0],7);
        line(...p(-14,-19),...p(14,-19),brass[2],5);
        line(...p(-14,-21),...p(14,-21),brass[4]);
        for(let i=-1;i<=1;i++)line(...p(-3,i*3-12),...p(3,i*3-10),brass[3],2);
        glint(...p(0,14),19*sin(PI*seg(hit,0,.27)),cream);
      });
      if(hit>0) {
        breaker(m,hit,44,39,36,sea);
        spray(m,54,38,hit,38,32,63,14+m);
        for(let j=0;j<3;j++) {
          const f=seg(hit,.09*j,.78+.1*j);
          arc(m*55,35+j*5,25*lift(f,0,1),5,-.2,3.4,3*(1-f),sea);
        }
      }
    }
  }
  // The Eight. A sunset flashes across the water between the eight blades.
  // Their shafts stay fixed at the rowlocks as the blades dip and feather.
  function xEight(u) {
    const dawn=lift(u,0,.35)*(1-seg(u,.64,.93)**2);
    for(const m of sides) {
      const x=m*(27+31*dawn);
      dim(dawn,()=>{
        const y=1-27*dawn;
        if(m<0){
          glow(x,y,43,cream[2],1);
          for(const [r,k] of [[18,2],[16,3],[14,4]])oval(x,y,r,r,cream[k]);
          for(let i=0;i<4;i++)line(x-15,y+5+3*i,x+15,y+5+3*i,orchid[i<2?3:2],i<2?1:2);
        } else {
          for(let i=0;i<3;i++) {
            const X=x+(i-1)*11,Y=y-8+sin(i*5)*6,w=3+i;
            const h=2+2*cos(18*u+i);
            for(const j of sides)line(X,Y,X+j*w,Y-h,cream[3]);
          }
        }
        for(let i=0;i<23;i++){
          const X=x+m*(8*sin(i*9+13*u)),Y=-8+i*2.4;
          line(X-14,Y,X+14,Y,navy[1],3);
          line(X-9,Y,X+7,Y,i%3===0?orchid[3]:navy[3]);
          if(i%2)line(X-4,Y,X+4,Y,m<0?cream[3]:sea[3]);
        }
        // Carved gunwale.
        for(const [a,j] of [[11,0],[9,2],[7,1],[5,3],[3,0]])
          line(31*m,-39*dawn,31*m,40*dawn,timber[j],2*a);
      });
      for(let i=0;i<4;i++){
        const t=u-.022*i;
        if(t<=0)continue;
        const liftOut=seg(t,.58,.77),row=smooth(seg(t,.29,.59));
        const a=(i-1.5)*.19-.55+.89*row-.4*liftOut;
        const reach=lift(t,0,.24)*(1-seg(t,.69,.91)**2);
        const root=(i-1.5)*15;
        const at=(l,h=0)=>[m*(29+l*cos(a)-h*sin(a)),root+l*sin(a)+h*cos(a)];
        const w=5.4-4.8*liftOut,tip=47*reach;
        if(tip<3)continue;
        line(...at(0),...at(tip),timber[0],6);
        line(...at(0),...at(tip),timber[2],4);
        line(...at(0,-1),...at(tip,-1),cream[4]);
        if(tip<18)continue;
        oval(...at(11),3,4,brass[1],2);
        dot(...at(11,-3),brass[4]);
        for(const [k,col] of [[1.24,orchid[0]],[1,orchid[1]]]){
          const W=w*k;
          polygon([at(tip-19*k),at(tip-13*k,-W),at(tip+2*k,-W),at(tip+2*k,W),at(tip-13*k,W)],col);
        }
        polygon([at(tip-15),at(tip-7,-w),at(tip+1),at(tip-7,w)],cream[4]);
        line(...at(tip-12,-w),...at(tip+1,-w),orchid[3]);
        line(...at(tip-12,0),...at(tip,0),orchid[3]);
        const strike=seg(t,.37,.84),[X,Y]=at(tip-5);
        glint(X,Y,8*sin(PI*seg(strike,0,.33)),cream);
        if(strike>0&&strike<1) {
          arc(X,Y,11,5,-2.9,1.1,4*sin(PI*strike),sea);
          spray(m,62,root+6,strike,12,22,23,i+2);
        }
      }
    }
  }

  function soap(x,y,r,t) {
    if(t<=0||t>=1)return;
    if(t<.76) {
      const R=r*lift(t,0,.45)*(1+.15*seg(t,.68,.76));
      glow(x,y,1.8*R,sea[2],.62);
      dim(.52,()=>oval(x,y,R,R,sea[1]));
      oval(x,y,R,R,sea[3],1);
      arc(x,y,R*.9,R*.9,.32,2.5,R*.32,orchid);
      arc(x,y,R*.92,R*.92,-.51,-2.83,R*.32,C.ice);
      glint(x-R*.52,y-R*.53,R*.47,C.ice);
    } else {
      const k=(t-.76)/.24;
      for(let j=0;j<8;j++){
        const dx=cos(j*PI/4)*r,dy=sin(j*PI/4)*r;
        line(x+dx*(1+1.2*k),y+dy*(1+1.2*k),x+dx*(1.4+.8*k),y+dy*(1.4+.8*k),sea[3]);
      }
      glint(x,y,r*1.5*(1-k),C.ice);
    }
  }

  // Laundress. The line snaps taut, lifting a pair of wet sheets over a
  // wicker tub. The striped hems whip after the pegs are already still.
  function xWash(u) {
    for(const m of sides){
      const k=lift(u,0,.23)*(1-seg(u,.67,.92)**2);
      const snap=seg(u,.095,.29),stretch=sin(PI*seg(u,.29,.51));
      const height=12-45*snap-4*stretch+40*(1-k);
      const pin=(j)=>height-8*j+7*sin(PI*j)*(1-snap);
      dim(k,()=>{
        const w=27*k, a=36;
        line(30*m,pin(0),80*m,pin(1),timber[1],4);
        line(30*m,pin(0)-1,80*m,pin(1)-1,cream[3],2);
        for(let i=0;i<w;i++) {
          let last;
          const t=i/w, bend=sin(t*8-u*12);
          for(let j=0;j<=12;j++){
            const z=j/12, h=(3+29*snap+3*bend)*k;
            const X=m*(a+i+z*z*(6+7*sin(11*u+2*z+m*.45)));
            const Y=pin((a+i-30)/50)-1+h*z+z*z*snap*(8*sin(8*u+2*t));
            const col=j===12||j===3 ? (m<0?orchid[3]:sea[3]):
              frost[bend<-.75?2:bend<.1?3:4];
            if(last)line(...last,X,Y,i===0||i+1>=w?navy[2]:col,1.55);
            last=[X,Y];
          }
        }
        for(const v of [1,w-2]) {
          const x=m*(a+v), y=pin((a+v-30)/50);
          line(x,y-4,x+m,y+5,timber[0],4);
          line(x,y-4,x+m,y+4,brass[3],2);
        }
        for(let j=0;j<9;j++) {
          const y=22+j*2, r=(35-j)*k;
          line(31*m,y,m*(31+r),y,timber[1],3);
          for(let i=j%2*3;i<r;i+=7) line(m*(31+i),y,m*(35+i),y,timber[j%2?3:2],2);
        }
        for(let j=0;j<8;j++){
          const x=m*(32+k*j*4.7),y=20+2*sin(j+u*19);
          const r=(4+4*h1(j,6))*k;
          oval(x,y,r,r,sea[2]);oval(x,y-2,r*.84,r*.84,sea[3]);
          oval(x-m*1.5,y-3,r*.64,r*.64,sea[4]);
        }
      });
      for(let i=0;i<8;i++) {
        const birth=i===0?.125+(m>0?.1:0):h1(i,7+m)*.42;
        const t=seg(u,birth,birth+(i===0?.53:.48+.17*h1(i,3)));
        const x=m*(33+lift(t,0,.36)*(i===0?27:9+31*h1(i,26+m))+sin(8*t+i)*4);
        const y=20-64*t+7*sin(i*4+m);
        soap(x,y,i===0?14:3+5*h1(i,2),t);
      }
    }
  }

  // The Two Who Stayed. One bird of fire, one of ice. Each has three
  // separately curling tail feathers. Their beaks meet over the crown.
  function xTwo(u) {
    const meet=smooth(seg(u,.43,.59)),fly=seg(u,.67,.94)**2;
    const y=24-48*lift(u,0,.42)-26*meet+46*fly;
    const x=25+34*lift(u,0,.23)-47*meet+32*fly;
    for(const m of sides){
      const K=m<0?cream:frost;
      const r=lift(u,0,.24)*(1-fly), wing=sin(u*17+.8)*(1-meet)-meet*.5;
      const p=(a,b)=>[m*(x+r*a),y+r*b];
      glow(m*x,y,37,K[2],r,1.35);
      for(let j=0;j<3;j++) {
        const pt=(t,w)=>{
          const curve=sin(t*8+u*8+j*1.46);
          return [m*(x+8+r*(t*(34-x)+sin(PI*t)*(.52*(59-x)+13)+curve*8+w)),y+8+(38-y)*t];
        };
        for(const [d,i] of [[7,1],[5,2],[3,3],[1,4]]) {
          const path=[];
          for(const side of sides)for(let k=0;k<=18;k++){
            const t=(side<0?k:18-k)/18;
            path.push(pt(t,side*d*(1-t)*(.84+.2*sin(11*t+17*u))));
          }
          polygon(path,K[i]);
        }
      }
      if(r<.04)continue;
      for(let j=4;j>=0;j--){
        const tip=p(15+j*2+14*meet,10-j*5+(15+3*j)*wing+18*meet);
        const root=p(1,4+j);
        polygon([root,p(12,j+wing*14),tip,p(9+j*2,12+wing*8)],K[1]);
        polygon([root,p(9,j+wing*10),tip],K[2]);
        line(...root,...tip,K[3],2);line(...root,...tip,K[4]);
      }
      plate(p,[[-10,-3],[-8,-8],[0,-8],[11,11],[1,17],[-6,9]],K[1]);
      plate(p,[[-9,-3],[-7,-7],[-2,-7],[6,10],[1,14],[-5,8]],K[3]);
      line(...p(-9,-2),...p(-3,8),K[4],2);
      plate(p,[[-7,-1],[-13,0],[-8,-4]],brass[3]);
      line(...p(-7,-4),...p(-4,-4),K[0],2);
      line(...p(-2,-2),...p(3,7),K[2],2);
      dot(...p(-5,-5),K[4]);
      streak(...p(-2,-5),...p(11,-11),2.4,K);
      streak(...p(-1,-4),...p(12,-6),1.9,K);
      for(let j=0;j<17;j++){
        const t=seg(u,h1(j,2)*.48,.63+h1(j,3)*.37);
        if(!t || t===1)continue;
        const X=m*(30+sin(PI*t)*45*h1(j,1)+6*t),Y=42-87*t;
        const q=sin(PI*t)*(1+h1(j,8)*4);
        if(j%6===0)glint(X,Y,q,K);
        else streak(X,Y+q,X+m*2,Y-q,q*.3,K);
      }
    }
    if(meet>.94) {
      const k=sin(PI*seg(u,.569,.87));
      glow(0,-51,29,orchid[3],k);
      for(const m of sides) {
        oval(m*3*k,-54,4*k,4*k,orchid[3]);
        polygon([[0,-46],[m*7*k,-53],[0,-53]],orchid[3]);
      }
      glint(0,-51,15*(1-seg(u,.59,.75)),cream);
    }
  }
  return {xAdmirals,xAnchor,xEight,xWash,xTwo};
})();
