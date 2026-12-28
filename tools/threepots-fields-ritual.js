'use strict';
// Rites grow from the sides of the raised 70 x 90 print. Map local coordinates
// to the pixel grid before drawing, so even a swinging blade keeps its edges.
const TPFieldRitual = (() => {
  const {C,seg,h1,glow,dim}=TPBrush;
  const {dot,rect,line,oval,polygon,glint,streak,arc}=TPFieldPixel;
  const {PI,sin,cos,abs,round,sqrt,max,min}=Math;
  const sides=[-1,1],gold=C.gold;
  const dusk=['#100c22','#37275d','#9062c7','#d0b5ff','#fff6ff'];
  const ivory=['#271825','#7d554b','#e0b67d','#ffeac9','#fff9fa'];
  const pearl=['#261937','#555389','#a2abd8','#ffe7cb','#fffef4'];
  const mint=['#030d13','#093733','#108277','#74ecc5','#f2ffeb'];
  const crimson=['#24091b','#6f1028','#c8283e','#ff765a','#fff2c0'];
  const frost=['#111b42','#264987','#5288cd','#9ddcff','#f4ffff'];
  const bone=['#1d1020','#583444','#b68074','#efc29d','#fff6de'];
  const blossom=['#361630','#843453','#e27a83','#ffb8b7','#fff2df'];
  const rise=(u,a,b)=>easeOut(seg(u,a,b));
  const pulse=(u,a,b)=>sin(PI*seg(u,a,b));
  const hold=(u,a,b,c,d)=>rise(u,a,b)*(1-smooth(seg(u,c,d)));
  function axis(m,x,y,s=1,a=0) {
    const h=s*cos(a),v=s*sin(a);
    return (i,j)=>[m*(x+h*i-v*j),y+v*i+h*j];
  }
  function edge(col,w,...points) {
    for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],col,w);
  }
  function jewel(x,y,r,K) {
    if(r<.8)return;
    for(const [k,i] of [[1,0],[.83,3],[.6,1],[.37,2]]){
      const w=r*k;
      polygon([[x-w,y],[x,y-w*1.38],[x+w,y],[x,y+w*1.38]],K[i]);
    }
    line(x-r*.42,y,x,y-r*.69,K[4]);
    dot(x,y-1,K[4]);
  }

  // Two As One. Independently articulated dark and ivory wings open behind
  // the two suit relics. Both pendants arrest on the same chain snap.
  function wing(v,m,K) {
    const beat=pulse(v,.21,.48)-.55*pulse(v,.48,.73);
    for(let i=7;i>=0;i--) {
      const lag=.012*i,f=hold(v,lag,.29+lag,.64+lag,.88+lag);
      if(f<.01)continue;
      const x=31, y=-15+i*5, dx=(47-3.4*i-6*beat)*f;
      const dy=(-31+7.4*i+13*beat)*f;
      const p=(q,h)=>[m*(x+dx*q),y+dy*q+(h+7*sin(q*PI))*f];
      const tip=p(1,0);
      polygon([p(0,-10),p(.62,-7),tip,p(.91,5),p(.69,7),p(.63,5),p(.6,9),p(.3,11),p(0,10)],K[0]);
      polygon([p(0,-9),p(.59,-6),p(.96,0),p(.8,5),p(.38,7),p(0,9)],K[1]);
      polygon([p(0,-8),p(.61,-5),p(.96,0),p(.5,2),p(.42,0),p(.2,4)],K[2]);
      edge(K[3],2,p(.18,-4),p(.6,-6),tip);
      line(...p(.64,-6),...tip,K[4]);
      line(...p(.32,0),...p(.82,-1),K[3]);
      if(i%2===0)glint(...p(.78,-2),6*pulse(v,.35+i*.035,.51+i*.035),K);
    }
  }
  function xAsOne(u) {
    for(const m of sides) {
      const K=m<0?dusk:ivory, t=u-(m+1)*.034;
      glow(m*44,0,42,K[2],.88*pulse(t,0,.92),1.4);
      wing(t,m,K);
      const h=hold(t,.10,.42,.65,.91);
      if(!h)continue;
      const lock=seg(u,.34,.47)**2, bounce=pulse(u,.47,.59);
      const y=11-16*(1-lock)+4*bounce, x=29+26*h+3*bounce;
      const p=axis(m,x,y,h,(1-lock)*.43-.1*bounce);
      glow(...p(0,-3),29,K[0],h);
      // Alternate the links edge-on and face-on. Take the slack out as the
      // pendants fall, then let the chain recoil behind the metalwork.
      for(let i=0;i<=9;i++) {
        const q=i/9,X=m*(30+(x-30)*q),Y=-34+(y+5)*q+(14*(1-lock)+3*bounce)*sin(q*PI);
        oval(X,Y,3,3,gold[0]);oval(X,Y,i%2?2:1,2,gold[2],1);
        line(X-1,Y-1,X+1,Y-2,gold[4]);
      }
      if(m<0) {
        polygon([p(-5,-8),p(-5,-27),p(0,-43),p(5,-27),p(5,-8),p(0,-4)],dusk[0]);
        polygon([p(-4,-8),p(-4,-27),p(0,-41),p(1,-7)],dusk[2]);
        polygon([p(0,-7),p(0,-41),p(4,-27),p(4,-8)],pearl[3]);
        edge(pearl[4],1,p(4,-8),p(4,-27),p(0,-42),p(0,-10));
        line(...p(-2,-20),...p(-2,-10),dusk[1]);
        line(...p(0,-7),...p(0,9),gold[0],5);
        for(let i=0;i<4;i++)line(...p(-1,-4+3*i),...p(1,-5+3*i),gold[3],2);
        for(const n of sides) {
          const a=p(13*n,-13);
          edge(gold[0],5,p(0,-6),p(n*9,-9),a);
          edge(gold[2],3,p(0,-6),p(n*9,-9),a);
          edge(gold[4],1,p(0,-7),p(n*9,-10),a);
        }
        jewel(...p(0,-7),5,crimson);jewel(...p(0,10),4,gold);
        glint(...p(0,-40),11*pulse(u,.36,.62),dusk);
      } else {
        for(const n of sides){
          oval(...p(10*n,-16),6*h,7*h,gold[0],3);
          oval(...p(10*n,-16),5*h,6*h,gold[3],1);
        }
        line(...p(0,-8),...p(0,8),gold[0],6);
        line(...p(0,-8),...p(0,8),gold[2],4);
        for(const [w,c] of [[11,0],[10,1],[8,2],[4,3]]) {
          polygon([p(-w,-22),p(w,-22),p(.75*w,-11),p(0,-5),p(-.75*w,-11)],gold[c]);
          polygon([p(-w,11),p(0,3),p(w,11)],gold[c]);
        }
        oval(...p(0,-22),11*h,4*h,gold[4]);
        oval(...p(0,-22),9*h,3*h,crimson[2]);
        line(...p(-9,-17),...p(9,-17),gold[4]);
        jewel(...p(0,-13),4,crimson);jewel(...p(0,1),4,gold);
        glint(...p(-7,-24),12*pulse(u,.4,.62),gold);
      }
      glint(...p(0,-8),12*pulse(u,.45,.57),K);
      for(let i=0;i<11;i++) {
        const q=seg(t,.35+.18*h1(i,m),.76+.19*h1(i,5));
        if(!q||q>=1)continue;
        const X=m*(43+(15+20*h1(i,6))*easeOut(q)),Y=h1(i,2)*60-36+22*q*q;
        streak(X-5*m,Y+3*sin(i+q*6),X,Y,1.7*sin(PI*q),K);
      }
    }
  }

  // Saint. Resolve the phases into an illuminated face on a brass orrery.
  // Two offset dials counter-rotate, then the equators spill beads of light.
  function moon(m,x,y,r,phase) {
    r=round(r);
    if(r<1)return;
    oval(x,y,r+1,r+1,pearl[0]);
    oval(x,y,r,r,pearl[1]);
    for(let j=-r;j<=r;j++){
      const w=round(sqrt(r*r-j*j)), v=round(w*phase);
      const light=j<-.58*r||j>.7*r?pearl[3]:pearl[4];
      rect(x+(m<0?-v:-w),y+j,1+w+v,1,light);
      if(j%2===0)dot(x+m*w,y+j,pearl[2]);
    }
    if(r>=9 && phase>.42) {
      for(const [i,j,w] of [[-6,1,2],[-4,4,1],[3,-5,1],[6,-3,2],[5,4,1]])oval(x+m*i,y+j,w,w,pearl[3]);
    }
  }
  function xSaint(u) {
    const spread=hold(u,0,.32,.66,.94), turn=rise(u,.05,.5);
    const align=hold(u,.21,.5,.58,.86), flare=pulse(u,.41,.68);
    for(const m of sides) {
      const x=m*(30+26*spread),y=round(7*m*(1-turn));
      const s=hold(u,.06,.36,.7,.93);
      if(s<.01)continue;
      glow(x,y,47,gold[2],s*.94,1.23);
      const ring=(a,r)=>[x+m*r*cos(a)*s,y+r*sin(a)*s];
      oval(x,y,22*s,22*s,pearl[0]);
      oval(x,y,21*s,21*s,gold[2],1);
      oval(x,y,18*s,18*s,pearl[1],1);
      for(let i=0;i<24;i++){
        const a=i*PI/12+turn*PI/2*m;
        line(...ring(a,16+(i%3)),...ring(a,20),gold[i%3===0?4:2]);
        if(i%3===0) {
          const tooth=1+6*pulse(u,.3,.84);
          polygon([ring(a-.12,21),ring(a,21+tooth),ring(a+.12,21)],gold[2]);
          line(...ring(a,20),...ring(a,21+tooth),gold[4]);
        }
      }
      for(const n of sides) {
        const start=.4+m*n*(1-turn)*PI*.68+(n<0?PI:0);
        arc(x,y,16*s,16*s,start,start+2.36,5*s,gold);
      }
      moon(m,x,y,11*s,-.79+1.79*align);
      // The small moons slide along tilted ellipses instead of rotating
      // rigidly with the hour marks on the dial.
      for(const n of sides){
        const orbit=f=>[m*(34+33*spread*sin(f*1.4)),n*(47-23*f)];
        for(let k=1;k<=14;k++)line(...orbit((k-1)/14),...orbit(k/14),gold[k%3?2:3]);
        for(let i=0;i<3;i++){
          const k=hold(u,.05*i,.31+.052*i,.63+.04*i,.81+.065*i);
          if(k<=0)continue;
          const q=(.12+.43*i)*k, [X,Y]=orbit(q);
          moon(m*n,X,Y,(3.3+1.6*i)*k,-.67+i*.48);
          glint(X,Y,7*pulse(u,.18+.087*i,.37+.087*i),gold);
        }
      }
      glint(...ring(-PI*.25,13),11*flare,gold);
      glint(x,y+11*s,13*flare,pearl);
      for(let i=0;i<16;i++) {
        const t=seg(u,.34+.21*h1(i,m),.73+.26*h1(i,6));
        if(!t||t>=1)continue;
        const X=m*(37+h1(i,4)*39),Y=-28+17*h1(i)+64*t*t;
        rect(X,Y-9*sin(PI*t),1,9*sin(PI*t),gold[2]);
        if(i%3)dot(X,Y,gold[4]);else glint(X,Y,4*sin(PI*t),gold);
      }
    }
  }

  // A strip of cloth trailing from a moving attachment. Its two edges have
  // different lengths. The last segment splits away as the air catches it.
  function ribbon(at,width,K) {
    let a=at(0,1),b=at(0,-1);
    for(let i=1;i<=14;i++) {
      const q=i/14, r=(1-q*.77)*width;
      const c=at(q,r), d=at(q,-r);
      polygon([a,b,d,c],K[i<6||i>10?1:2]);
      line(...a,...c,K[0]);line(...b,...d,K[i<10?3:2]);
      a=c;b=d;
    }
  }
  // Nobody. Ragged fabric peels off the wrapped sword. The coat snaps
  // apart along a dark seam, revealing a green stare under the fringe.
  function xNobody(u) {
    const open=hold(u,.04,.28,.7,.92),blink=hold(u,.29,.4,.58,.695);
    for(const m of sides) {
      const t=u-.022*m;
      glow(m*52,-2,38,mint[2],open*.87,1.42);
      const h=hold(t,.01,.26,.68,.91);
      if(h<=0)continue;
      // Black, wind-blown panels leave a pair of bare slits.
      for(let j=-3;j<=3;j++) {
        const k=abs(j), a=hold(t,.017*k,.21+.04*k,.56+.04*k,.79+.04*k);
        const P=(x,y)=>[m*(31+x*a),j*9+y*a+(j>0?4:-4)*blink];
        polygon([P(0,-10),P(16,-7),P(44-4*k,-17),P(36-5*k,-4),P(45-4*k,-6),P(31-3*k,5),P(0,10)],mint[0]);
        polygon([P(0,-10),P(16,-7),P(44-4*k,-17),P(31-4*k,-9),P(0,-2)],mint[1]);
        line(...P(16,-7),...P(44-4*k,-17),mint[2]);
      }
      const p=axis(m,28+29*h,-2,h,.32+.32*(1-h));
      polygon([p(-6,29),p(-6,-29),p(1,-50),p(6,-29),p(6,29)],C.ink[0]);
      polygon([p(-5,28),p(-5,-28),p(1,-48),p(4,-27),p(4,28)],C.shade[2]);
      edge(mint[3],1,p(5,26),p(5,-28),p(1,-48),p(1,-23));
      line(...p(-5,-29),...p(1,-48),mint[2],2);
      for(let i=0;i<11;i++) {
        const f=rise(t,.03+i*.017,.21+i*.035);
        const y=-33+i*5, r=6*(1-f),offset=f*(4+5*sin(i*3+u*7));
        if(r>.06){
          polygon([p(-r,y+3),p(r,y-2),p(r,y+4),p(-r,y+9)],bone[1]);
          edge(bone[3],2,p(-r,y+4),p(r,y-1));
        }
        if(i%3===0 && f>0){
          const at=(q,z)=>p(offset*q+(i%2?-1:1)*16*q*f,y+13*q+4*sin(q*6+t*11)*q+z);
          ribbon(at,3*f,bone);
        }
      }
      if(blink>0){
        const x=m*54,y=-3;
        for(let j=-17;j<=17;j++) {
          const r=(1-(j/17)**2),Y=y-.28*j,X=x+m*j;
          rect(X,Y-12*r,1,2+22*r,mint[0]);
          rect(X,Y-8*r*blink,1,1+15*r*blink,mint[2]);
          rect(X,Y-6*r*blink,1,1+10*r*blink,mint[3]);
          if(abs(j)<14)rect(X,Y-4*r*blink,1,2*r*blink,mint[4]);
          dot(X,Y-7*r*blink,mint[4]);
          if(j%4===0&&j>0)line(X,Y-7*r*blink,X+m*4,Y-7*r*blink-4,mint[3]);
        }
        const dx=4-10*smooth(seg(u,.39,.53)), X=x+m*dx, Y=y-.28*dx;
        polygon([[X,Y-9*blink],[X+4,Y],[X,Y+8*blink],[X-4,Y]],mint[0]);
        line(X,Y-5*blink,X,Y+5*blink,mint[3]);
        glint(X-1,Y-2,8*pulse(u,.32,.49),mint);
        const g=pulse(u,.54,.7);
        streak(X,Y,m*(54+28*g),Y-7*g,2*g,mint);
      }
      // Wind catches the tips of the barley in the portrait.
      for(let i=0;i<6;i++){
        const k=hold(u,.015*i,.32+.04*i,.58+.03*i,.81+.03*i);
        const a=q=>[m*(30+6*i+k*(12+6*sin(10*t+i*.8))*q),43-k*(13+11*h1(i,m))*q];
        line(...a(0),...a(1),bone[2]);
        for(let j=0;j<6;j++) {
          const [X,Y]=a(.53+j*.09);
          line(X,Y,X+m*(j%2?-1:4)*k,Y-4*k,bone[j%2?2:3]);
        }
      }
    }
  }

  function flower(x,y,s,v) {
    if(s<.17)return;
    for(let j=0;j<5;j++) {
      const a=v+2*j*PI/5;
      const p=axis(1,x,y,s,a);
      polygon([p(0,0),p(2,-2),p(4,-2),p(5,0),p(3,2),p(1,1)],blossom[2]);
      line(...p(2,-1),...p(4,-1),blossom[j<2?4:3],2*s);
      dot(...p(5,0),blossom[4]);
    }
    oval(x,y,1.3*s,s,gold[2]);dot(x,y,gold[4]);
  }
  function branch(m,t,u) {
    const wood=['#1b0d20','#512339','#923b44','#d87560'];
    const p=axis(m,30,-37,t,-.03*sin(12*u));
    const stem=[p(-2,3),p(11,-3),p(23,0),p(38,-4),p(48,-13)];
    edge(wood[0],5,...stem);edge(wood[1],3,...stem);
    edge(wood[3],1,p(0,1),p(11,-5),p(23,-2),p(38,-6),p(48,-14));
    for(const [x,y,a,b] of [[8,-3,18,-16],[19,0,35,-11],[33,-3,47,7],[11,-2,8,9]]) {
      edge(wood[0],3,p(x,y),p(a-4,b+2),p(a,b));
      edge(wood[2],1,p(x,y),p(a-4,b+2),p(a,b));
      const f=t*rise(u,.06+.002*x,.29+.003*x);
      flower(...p(a,b),f,x);
      flower(...p(a-6,b+5),.68*f,y);
    }
    return p(24,-1);
  }
  // Stranger. The cords carry the weight of the brass caps. The shade
  // flares through its paper ribs and the tassel trails the pendulum.
  function lamp(m,u,x,y,k) {
    const lag=seg(u,.06,.79);
    const a=-.49*sin(PI*(lag*2.4-.32))*(1-lag)**.8;
    const axisPoint=axis(m,x*m,y,k,a);
    const p=(i,j)=>[axisPoint(0,j)[0]+m*i*k,axisPoint(0,j)[1]];
    const lit=rise(u,.26,.34), hot=pulse(u,.26,.48);
    const wick=p(0,36), cord=p(0,13);
    edge(gold[0],3,[x,y],cord);edge(gold[2],1,[x,y],cord);
    oval(...p(0,12),4*k,4*k,gold[2],1);
    glow(...wick,44*k,C.fire[2],lit,1.26);
    for(let j=-19;j<=19;j++) {
      const w=(16-.083*j)*sqrt(1-.77*(j/19)**2);
      const band=(j+17)%5===0;
      const top=(c,h,n=1)=>{
        if(h>.1)rect(...p(-m*h,36+j),1+2*h*k,n,c);
      };
      top(blossom[0],w+1,2);
      top(band?crimson[1]:crimson[2],w);
      top(band?C.fire[1]:C.fire[2],w*.87);
      top(band?C.fire[2]:gold[3],w*(.53+.26*hot)*lit);
      if(!band)top(gold[4],w*(.24+.19*hot)*lit);
    }
    for(const n of sides) {
      const at=j=>p(n*(10-4*(j/19)**2),36+j);
      for(let j=-18;j<=18;j+=3)line(...at(j-2),...at(j+1),gold[1]);
      const b=36+19*n;
      line(...p(-10,b),...p(10,b),blossom[0],5*k);
      line(...p(-9,b),...p(9,b),gold[2],2*k);
      line(...p(-6,b-n),...p(4,b-n),gold[4]);
    }
    const knot=p(0,61), swing=5*sin(15*u)*k;
    jewel(...knot,4*k,gold);
    for(let i=-2;i<=2;i++) {
      const q=p(i,64),r=p(i*2+swing,73-abs(i));
      line(...q,...r,crimson[i+2],2*k);
      dot(...r,gold[3]);
    }
    glint(...p(-5,42),13*hot,gold);
    // Glowing paper, with a small red plum flower painted on the belly.
    if(lit>.5)flower(...wick,1.25*k,.24);
  }
  function xStranger(u) {
    for(const m of sides) {
      const v=u-(m+1)*.064,t=hold(v,0,.27,.68,.88);
      if(!t)continue;
      const k=hold(v,.06,.30,.62,.85);
      const pivot=branch(m,t,v);
      if(k>.04)lamp(m,v,...pivot,k);
      for(let i=0;i<18;i++) {
        const b=seg(u,.36+h1(i,m)*.23,.69+h1(i,6)*.29);
        if(b<=0||b>=1)continue;
        const x=m*(39+h1(i,8)*35+6*sin(b*8+i));
        const y=-42+b*b*(46+49*h1(i,4));
        const p=axis(m,x*m,y,sin(b*PI)**.52,b*(3+i*.3));
        polygon([p(-3,0),p(0,-2),p(3,-1),p(1,2)],blossom[2]);
        line(...p(-2,0),...p(2,-1),blossom[i%2?3:4]);
      }
    }
  }

  // Scaled Lancer. Horned bone guards open like jaws around each shaft.
  // The second lance stays loaded until the first has hit its stop.
  function drake(p,open,flare) {
    const P=(n,...pts)=>polygon(pts,bone[n]);
    // Recurved horns, with the rear horn in shade.
    for(let j=1;j>=0;j--) {
      const at=(t,r)=>p(7-6*t-7*sin(t*PI)+r+j*6,-15-29*t+j*3+r*.26+3*sin(t*PI));
      for(let i=0;i<7;i++) {
        const t=i/7,q=t+1/7,w=5*(1-t),r=5*(1-q);
        P(0,at(t,-w-1),at(q,-r-1),at(q,r+1),at(t,w+1));
        P(2-j,at(t,-w),at(q,-r),at(q,r),at(t,w));
        line(...at(t,-w),...at(q,-r),bone[4-j],2-j);
        line(...at(t+.03,-w),...at(t+.03,w),bone[1]);
      }
    }
    const bite=(x,y)=>p(x,y+open*(5+.26*x));
    polygon([bite(-7,2),bite(16,3),bite(22,-4),bite(18,6),bite(6,11),bite(-8,9)],bone[0]);
    P(2,bite(-6,4),bite(16,4),bite(21,-2),bite(17,6),bite(6,10),bite(-8,8));
    edge(bone[4],1,bite(2,6),bite(17,5),bite(21,-2));
    for(let i=1;i<=4;i++){
      const x=i*4;
      P(3,bite(x-2,5),bite(x,-1),bite(x+1,4));
      P(4,p(x-2,-7),p(x+1,-7),p(x-1,i===4?3:-1));
    }
    // Bridge of the skull, cheek spike, empty orbit and a furnace eye.
    P(0,p(-16,-12),p(-10,-25),p(5,-22),p(13,-15),p(24,-8),p(20,0),p(15,-4),
      p(4,-5),p(-6,5),p(-3,-5),p(-17,-1),p(-10,-10));
    P(2,p(-14,-13),p(-9,-23),p(5,-21),p(13,-14),p(22,-8),p(20,-2),
      p(16,-5),p(3,-6),p(-5,3),p(-2,-7),p(-15,-2),p(-8,-10));
    P(3,p(-9,-22),p(4,-20),p(11,-15),p(22,-8),p(9,-10),p(0,-17));
    edge(bone[4],2,p(-10,-24),p(3,-21),p(12,-15),p(22,-9));
    edge(bone[3],2,p(-14,-3),p(-3,-12),p(7,-9),p(-4,2));
    P(0,p(-5,-17),p(2,-16),p(10,-10),p(3,-9),p(-3,-12));
    P(0,p(15,-9),p(19,-8),p(16,-7));
    line(...p(-6,-18),...p(9,-12),bone[4],2);
    line(...p(1,-14),...p(6,-11),crimson[2],2);
    dot(...p(3,-13),gold[4]);
    glint(...p(3,-13),9*flare,crimson);
  }
  function xLancer(u) {
    for(const m of sides){
      const v=u-(m+1)*.065,h=hold(v,0,.23,.62,.86);
      if(!h)continue;
      const lock=seg(v,.25,.4)**3, reach=lock*(1-smooth(seg(v,.52,.7)));
      const open=hold(v,.15,.29,.54,.72), recoil=pulse(v,.4,.57);
      const p=axis(m,28+(21-3*recoil)*h,-4+(1-h)*12,h,-.23+.48*open);
      glow(...p(5,-2),43,crimson[2],h);
      // Red scale armour with a trailing, forked tassel.
      for(let i=0;i<2;i++) {
        const cord=(a,r)=>p(-6+(25+6*i)*a,8+(21+i*8)*a+6*a*sin(8*a+16*v+i)+r);
        ribbon(cord,5-i,crimson);
      }
      for(let i=3;i>=0;i--)for(let j=0;j<3;j++) {
        const x=-12+j*9-2*i,y=5+6*i+3*recoil;
        const a=(dx,dy)=>p(x+dx,y+dy);
        polygon([a(-8,-4),a(5,-4),a(7,2),a(3,10),a(-5,6)],crimson[0]);
        polygon([a(-7,-3),a(4,-3),a(6,2),a(3,8),a(-4,5)],crimson[1]);
        polygon([a(-4,-3),a(4,-3),a(6,2),a(3,8)],crimson[2]);
        edge(crimson[3],1,a(5,-1),a(6,2),a(3,8),a(-2,5));
        dot(...a(4,5),gold[4]);
      }
      if(open>0){
        const a=(x,y)=>p(-6+10*open+reach*30+x,3+y*open);
        polygon([a(-28,-5),a(-14,-8),a(1,0),a(-14,8),a(-28,6)],C.steel[0]);
        polygon([a(-28,-4),a(-14,-7),a(0,0),a(-14,0),a(-28,5)],C.steel[2]);
        polygon([a(-24,-2),a(-14,-6),a(0,0),a(-15,-2)],C.steel[4]);
        line(...a(-14,6),...a(0,0),crimson[3],2);
        line(...a(-14,0),...a(0,0),gold[4]);
        for(let i=0;i<3;i++)line(...a(-23+3*i,-6),...a(-21+3*i,6),gold[i+1],2);
        glint(...a(0,0),8*pulse(v,.35,.51),crimson);
      }
      drake(p,open,pulse(v,.22,.41));
      for(let i=0;i<12;i++) {
        const t=seg(v,.36+.11*h1(i,1),.57+.23*h1(i,m));
        if(!t||t===1)continue;
        const Y=-21+43*h1(i,2),X=m*(43+35*rise(t,0,1));
        streak(X-m*14*(1-t),Y,X,Y+4*t,1.6*sin(PI*t),crimson);
      }
    }
  }

  // Frozen Bearer. The cape streams behind downward falling iron. The
  // edge sinks into ice and the shock runs back up the fuller as a crack.
  function greatsword(p,u) {
    const steel=C.steel;
    polygon([p(-7,-11),p(7,-11),p(6,26),p(0,40),p(-6,26)],frost[0]);
    polygon([p(-6,-10),p(5,-10),p(5,26),p(0,38),p(-5,26)],steel[2]);
    polygon([p(-4,-10),p(0,-10),p(0,36),p(-4,25)],frost[1]);
    polygon([p(4,-10),p(5,-10),p(5,26),p(0,38)],steel[4]);
    edge(frost[3],1,p(-5,-10),p(-5,25),p(0,38));
    line(...p(0,-4),...p(0,25),frost[3]);
    line(...p(0,-12),...p(0,-34),steel[0],7);
    for(let i=0;i<6;i++)
      line(...p(-2,-29+i*3),...p(2,-31+i*3),steel[i%2?1:2],2);
    for(const m of sides) {
      const q=(x,y)=>p(x*m,y);
      polygon([q(-1,-18),q(9,-16),q(18,-22),q(14,-10),q(6,-8),q(0,-2)],frost[0]);
      polygon([q(0,-17),q(10,-14),q(17,-20),q(13,-11),q(5,-9),q(0,-5)],steel[2]);
      polygon([q(3,-12),q(10,-14),q(16,-18),q(12,-13),q(4,-10)],steel[3]);
      edge(steel[4],1,q(1,-18),q(10,-15),q(17,-21));
      line(...q(3,-11),...q(11,-12),steel[1]);
    }
    jewel(...p(0,-35),5,frost);jewel(...p(0,-12),8,frost);
    const crack=rise(u,.36,.61), glowY=27-38*crack;
    if(crack>0) {
      for(let i=0;i<8;i++) {
        const a=i=>p(2*sin(i*7.7),27-38*min(crack,i/8));
        if(i/8<crack)line(...a(i),...a(i+1),frost[4],2);
      }
      glint(...p(0,glowY),12*pulse(u,.34,.72),frost);
    }
  }
  function spire(p,w,h,shine) {
    const a=(x,y)=>p(x*w,-y*h);
    const top=a(0,1),left=a(-1,.68),right=a(1,.79),base=a(0,.52);
    polygon([a(-.8,0),left,top,right,a(.8,0)],frost[0]);
    polygon([a(-.71,.03),left,base,a(0,0)],frost[2]);
    polygon([a(.69,.05),right,base,a(0,0)],frost[1]);
    polygon([left,top,base],frost[3]);polygon([base,top,right],frost[2]);
    edge(frost[4],1,left,top,base,a(0,.16));
    edge(frost[3],1,a(-.72,.02),left,base,right,a(.72,.06));
    line(...a(.12,.31),...a(.82,.47),frost[2]);
    glint(...top,7*shine,frost);
  }
  function xBearer(u) {
    for(const m of sides){
      const v=u+.012*m, d=seg(v,.07,.34)**2, strike=pulse(v,.34,.47);
      const h=hold(v,0,.18,.68,.92);
      if(!h)continue;
      const x=28+28*h, y=h*(-18+16*d-2*strike);
      const p=axis(m,x,y,h,.37*(1-d)+.08*d);
      glow(m*x,y+11,39,frost[2],h,1.39);
      const cloth=(t,z)=>p(2+26*t,-23+(14+14*d)*t+t*6*sin(8*t-u*14)+z);
      ribbon(cloth,8,crimson);
      ribbon((t,z)=>cloth(t,z+7),5,crimson);
      greatsword(p,v);
      // Stair the heights so the quillons are visible over the ice.
      for(const [i,base,height,angle] of [[0,3,26,.15],[1,9,46,.35],[2,-8,39,-.28],[3,13,24,.56],[4,-3,19,.19]]){
        const growth=hold(v,.32+.025*i,.48+.025*i,.68+.012*i,.8+.014*i);
        if(!growth)continue;
        const r=axis(m,x+base,40,growth,angle);
        spire(r,i===1?8:6,height,pulse(v,.43+.028*i,.61+.025*i));
      }
      for(let i=0;i<16;i++) {
        const t=seg(v,.33+.32*h1(i,m),.7+.28*h1(i,4));
        if(!t||t>=1)continue;
        const X=m*(36+(10+36*h1(i,1))*easeOut(t)),Y=36-(36+49*h1(i,5))*sin(PI*t*.86);
        const a=axis(1,X,Y,sin(PI*t),t*7+i);
        polygon([a(-2,0),a(0,-5),a(2,1),a(0,3)],frost[2]);
        line(...a(-2,0),...a(0,-5),frost[4]);
      }
    }
  }
  return {xAsOne,xSaint,xNobody,xStranger,xLancer,xBearer};
})();
