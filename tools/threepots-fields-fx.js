'use strict';
// Three Fields. Render effects at a separate resolution from the printed cards.
const TPFieldFX = (() => {
  const {round, sin, min, max, atan2, PI} = Math;
  const {C, seg} = TPBrush;
  const ink={blade:C.fire,stone:C.steel,cup:C.gold,leaf:C.wind};
  let sheet;

  // One art pixel per table unit, composited below or above the printed cards.
  // Keep the card printer, labels and counters at full display resolution.
  function pixels(paint) {
    if (TPFeel.calm) return;
    const g=UI.g;
    if (!sheet) sheet=document.createElement('canvas');
    if (sheet.width!==W || sheet.height!==H) { sheet.width=W; sheet.height=H; }
    const q=sheet.getContext('2d');
    q.clearRect(0,0,W,H);
    q.save();
    q.imageSmoothingEnabled=false;
    UI.g=q;
    TPBrush.use(q);
    try { paint(q); }
    finally { q.restore(); UI.g=g; TPBrush.use(g); }
    g.drawImage(sheet,0,0);
  }

  // Short-lived contact marks use seconds. Every fragment is derived from its
  // index, so skipping a frame cannot change a later play or consume game RNG.
  const {dot,rect,line,oval,polygon,glint,arc,streak,fork}=TPFieldPixel;
  const {cos,floor,abs,sqrt}=Math;
  function scatter(t,d,K,x,y,o={}) {
    if(t<0 || t>=d)return;
    const {n=10,seed=5,dx=0,dy=-1,spread=1.8,speed=116,grav=144,shape='chip'}=o;
    const base=atan2(dy,dx);
    for(let i=0;i<n;i++){
      const rand=j=>hash2(seed,i,j);
      const f=t-rand(0)*(o.stagger??.035),u=f/(d*(.62+.38*rand(1)));
      if(u<0 || u>=1)continue;
      const a=base+spread*(rand(2)-.5),dist=speed*(.44+rand(3)*.95)*f/(1+1.3*f);
      const X=x+(rand(4)-.5)*(o.w||0)+cos(a)*dist, Y=y+(rand(5)-.5)*(o.h||0)+sin(a)*dist+grav*f*f*.5;
      const col=K[u<.27?4:u<.57?3:u<.84?2:1];
      if(shape==='ember'||shape==='mote'||shape==='glint') {
        if(u<.77 && i%4===0 && shape!=='ember')glint(X,Y,4*(1-u),K);
        else { dot(X,Y,col); if(u<.42)dot(X,Y+1,K[2]); }
      } else {
        const angle=i+f*(o.spin||8),w=(shape==='chip'?2:3)*(1-u*u);
        const vx=w*cos(angle),vy=w*sin(angle);
        const tip=shape==='leaf'||shape==='petal'?1.6:1;
        polygon([[X+vx*tip,Y+vy*tip],[X+vy*.7,Y-vx*.7],[X-vx,Y-vy],[X-vy*.5,Y+vx*.5]],K[2]);
        line(X-vx,Y-vy,X+vx,Y+vy,col);
      }
    }
  }
  function sparks(t,x,y,K,dx,dy,n,speed,seed=7) {
    if(t<0 || t>=.38)return;
    const heading=atan2(dy,dx);
    for(let i=0;i<n;i++) {
      const age=t-.016*hash2(i,1,seed),u=age/(.14+.24*hash2(i,2,seed));
      if(u<0||u>=1)continue;
      const a=heading+2.04*(hash2(i,3,seed)-.5),v=speed*(.46+.7*hash2(i,4,seed));
      const r=age*v/(1+1.7*age),tail=max(0,r-v*.043*(1-u)**2);
      const x1=x+cos(a)*r,y1=y+sin(a)*r+105*age*age;
      line(x+cos(a)*tail,y+sin(a)*tail+105*age*age,x1,y1,K[u<.45?3:2]);
      dot(x1,y1,K[u<.45?4:3]);
      if(i%3===0 && u<.28)dot(x1-1,y1,K[4]);
    }
  }
  function dust(t,x,y,dir) {
    if(t<0 || t>=.37)return;
    const u=t/.37;
    for(let i=0;i<7;i++) {
      const X=x-dir*(i+easeOut(u)*(6+hash2(i,5)*16)),Y=y-u*(3+11*hash2(i,2));
      const r=(2+i%4)*sqrt(1-u);
      oval(X,Y,r,r*.78,C.ash[1]);
      oval(X,Y-1,r,r*.55,C.ash[2]);
      if(u<.57)line(X-r*.45,Y-r*.55,X+r*.3,Y-r*.55,C.ash[3]);
    }
  }

  function pulse(t,d,K,x,y,r,scale=.44,start=6,w=4) {
    if(t<0 || t>=d)return;
    const u=t/d,a=lerp(start,r,easeOut(u));
    TPBrush.dim(min(1,(1-u)*2.2),()=>{
      for(let i=0;i<6;i++){
        const b=i*PI/3+u*.45;
        arc(x,y,a,a*scale,b,b+PI/3*(1-u**3),w*(1-u),K);
      }
    });
  }
  function gather(t,d,K,x,y,r,n,ry=.75) {
    if(t<0 || t>=d)return;
    const u=t/d;
    for(let i=0;i<n;i++){
      const k=seg(u,hash2(i,2)*.33,1),a=i*2.4+1.34*k;
      const len=r*(.58+.42*hash2(i,5))*(1-k*k);
      if(k===0)continue;
      const X=x+cos(a)*len,Y=y+ry*sin(a)*len;
      line(X,Y,x+cos(a-.12)*(len+6*k),y+sin(a-.12)*ry*(len+6*k),K[2]);
      if(i%5)dot(X,Y,K[4]); else glint(X,Y,3*sin(k*PI),K);
    }
  }
  function fracture(t,d,K,x,y,r,n=12) {
    if(t<0||t>=d)return;
    const u=t/d;
    for(let i=0;i<n;i++){
      const a=i*TAU/n,dist=r*(.42+.57*hash2(i,6));
      const X=x+cos(a)*dist,Y=y+sin(a)*dist;
      if(u<.18) {
        if(i%2===0)line(x,y,X,Y,K[4]);
        line(X,Y,x+cos(a+TAU/n)*r*.83,y+sin(a+TAU/n)*r*.83,K[3],2);
      } else {
        const f=(u-.18)/.82,b=a+f*(i%2?-4:5);
        const xx=X+cos(a)*f*23,yy=Y+sin(a)*f*21+14*f*f;
        const l=(4+hash2(i,1)*8)*(1-f);
        const dx=l*cos(b),dy=l*sin(b);
        polygon([[xx+dx,yy+dy],[xx-dy*.54,yy+dx*.54],[xx-dx,yy-dy]],K[2]);
        line(xx+dx,yy+dy,xx-dy*.54,yy+dx*.54,K[4]);
      }
    }
  }
  function flare(t,d,K,x,y,r) {
    if(t>=0 && t<d)glint(x,y,r*(1-(t/d)**1.3),K);
  }
  function cut(t,d,K,x,y,length,angle,w=2,hang=0) {
    if(t<0 || t>=d)return;
    const a=angle*PI/180,vx=cos(a)*length/2,vy=sin(a)*length/2;
    const k=easeOut(t/.04),l=smooth((t-d*.48)/(d*.52));
    const width=t<hang?.75:w*(1-seg(t,hang,d)**2);
    streak(x+vx*(2*l-1),y+vy*(2*l-1),x+vx*(2*k-1),y+vy*(2*k-1),width,K);
  }
  function split(t,K,x,y,r) {
    if(t<0||t>=.35)return;
    const u=t/.35,f=easeOut(u*4)*(1-.3*u);
    TPBrush.dim(1-u*u,()=>{
      for(let i=0;i<7;i++){
        const a=i*2.4,dx=cos(a)*r*f,dy=sin(a)*r*f*.57;
        const l=x+dx*.5+3*sin(i*7),h=y+dy*.47;
        line(x,y,l,h,K[2],2);line(l,h,x+dx,y+dy,K[3]);
      }
    });
  }

  // The shell is drawn over the card as a separate object. Swap the print
  // only once, when the halves part, with the wing membranes on the felt.
  function hatch(pos,u,behind) {
    const {x,y,s}=pos,K=C.fire,bronze=C.gold;
    const grow=easeOut(seg(u,0,.26)), crack=seg(u,.24,.61);
    const open=easeOut(seg(u,.605,.78)), clear=seg(u,.79,1);
    const q=UI.g;
    q.save();q.translate(round(x),round(y));q.scale(s,s);
    if(behind) {
      TPBrush.glow(0,0,64,K[2],grow*(1-clear));
      for(const m of [-1,1]) {
        const h=easeOut(seg(u,.47,.74))*(1-clear**2);
        if(h<=0)continue;
        const P=(a,b)=>[m*(14+h*a),12+h*b];
        const wrist=P(17,-44),hook=P(39,-39),edge=P(33,-32);
        polygon([P(0,0),wrist,hook,edge,P(38,0),P(26,-10),P(20,5),P(12,-1),P(4,12)],K[0]);
        for(const [j,a,b] of [[0,34,-7],[1,20,1],[2,6,8]]) {
          polygon([wrist,P(a+1,b),P(a-12,b-6)],K[1]);
          polygon([wrist,P(a,b),P(a-6,b-5)],K[2]);
          line(...wrist,...P(a,b),K[3],2);
        }
        line(...wrist,...hook,K[3],3);line(...wrist,...hook,K[4]);
        line(...P(0,1),...wrist,bronze[1],5);line(...P(0,1),...wrist,bronze[4],2);
        streak(...P(11,-29),...P(19,-50),3,bronze);
        sparks((u-.6)*.73,m*22,9,K,m,-1,13,146,10+m);
      }
    } else {
      TPBrush.dim(grow*(1-clear),()=>{
        for(const m of [-1,1]) {
          const drop=5*open*open, offset=open*(19+12*clear);
          const scale=['#180c1b','#4b1624','#9c2a19','#e95a16','#ffb235','#fff4b2'];
          for(let j=-28;j<=26;j++) {
            const r=(22+j*.16)*sqrt(1-((j+1)/28)**2)*grow;
            const seam=(2*sin(floor(j/5)*3)+2*sin(j*.51))*(1-abs(j)/29);
            const X=m*offset, Y=j+drop;
            // Offset alternate rows of scales. The ribs catch a travelling
            // reflection before the crack breaks through the enamel.
            const row=floor((j+28)/7), band=(j+28)%7;
            for(let i=Math.ceil(m*seam);i<=r;i++) {
              const across=m*i, k=across/max(1,r);
              const q=abs(((across+35+row*5)%10)-5);
              const rim=band+floor(q*.66),lit=(k+.34)**2+((j+8)/29)**2;
              let n=lit<.16?4:lit<.55?3:lit<1?2:1;
              if(r-i<1.6)n=0;
              else if(r-i<2.6)n=j<14?3:1;
              else if(rim===6)n=max(1,n-2);
              else if(rim===5 && k<.55)n=min(5,n+1);
              else if(abs(j+.51*across+23-68*u)<1.5 && lit<.62)n=min(5,n+1);
              dot(X+across,Y,scale[n]);
            }
            if(j+28<crack*55) {
              line(X+seam,Y,X+seam+m*2,Y,K[3]);
              dot(X+seam,Y,K[4]);
              if(j%9===0)line(X+seam,Y,X+m*r*.73,Y-6,K[3]);
            }
          }
        }
        if(open>0)glint(0,2,29*(1-open),bronze);
        else if(u>.13 && u<.54)glint(-8,-15,6*sin(PI*seg(u,.13,.54)),bronze);
      });
      if(u>.65)for(const m of [-1,1])
        scatter((u-.65)*.73,.25,K,m*18,4,{n:12,dx:m,dy:-1,speed:178,seed:72+m});
    }
    q.restore();
  }

  // A Slay ember tears free at the wound, cools to jade, then seats
  // exactly in the recipient's ruby or the pot HP counter at .38 s.
  function returnLife(from,to,t) {
    const u=seg(t,.08,.38),dx=to.x-from.x,dy=to.y-from.y;
    const arcSide=dx>0?-1:1, bend=min(39,18+abs(dy)*.1);
    const point=f=>{
      const k=f*f*(2-f);
      return [lerp(from.x,to.x,k)+arcSide*bend*sin(f*PI),
        lerp(from.y,to.y,k)-sin(PI*f)*12];
    };
    if(u>0 && u<1) {
      const K=u<.28?C.fire:u<.48?C.gold:C.wind;
      for(let j=9;j>0;j--) {
        const a=max(0,u-j*.037),b=max(0,u-(j-1)*.037);
        if(b>0)streak(...point(a),...point(b),5-j*.48,a<.36?C.fire:K);
      }
      const [x,y]=point(u),size=.75+.28*sin(PI*u);
      TPBrush.glow(x,y,22,K[2],.87);
      const d=point(max(0,u-.024)),angle=atan2(y-d[1],x-d[0]);
      const p=(i,j)=>[x+size*(cos(angle)*i-sin(angle)*j),y+size*(sin(angle)*i+cos(angle)*j)];
      for(const i of [-1,1]){
        polygon([p(6,0),p(3,6*i),p(-3,7*i),p(-12,3*i),p(-18,5*i),p(-13,0)],K[1]);
        polygon([p(5,0),p(2,5*i),p(-4,4*i),p(-10,2*i),p(-14,0)],K[3]);
        line(...p(-5,i),...p(2,i),K[4],2);
        const [X,Y]=point(max(0,u-.12));
        dot(X+i*6,Y+sin(u*16)*6,K[4]);
      }
    }
    const k=seg(t,.38,.56);
    if(k>0 && k<1){
      const x=to.x,y=to.y, r=5+13*easeOut(k),K=C.wind;
      oval(x,y,r,r,K[2],2*(1-k));
      glint(x-6,y-5,9*(1-k),K);
      for(const m of [-1,1]){
        const X=x+m*r*.8,Y=y-14*k;
        line(X-3,Y,X+3,Y,K[3],2);line(X,Y-3,X,Y+3,K[4],2);
      }
    }
  }

  // Eight rigid panes share an edge until the shield buckles. Each spins
  // out from its own spoke rather than spraying from the centre of the card.
  function breakShield(pos,t,w) {
    if(t<0||t>=.435)return;
    const K=C.ice,dir=w?-1:1,s=pos.s||1,u=seg(t,.079,.43);
    const hit=sin(PI*seg(t,0,.085)), x=pos.x, y=pos.y+dir*hit*4*s;
    const rim=[[0,-22],[19,-14],[17,5],[11,15],[0,23],[-11,15],[-17,5],[-19,-14]];
    const boss=[2,-4+hit*6];
    TPBrush.dim(1-seg(u,.59,1),()=>{
      for(let i=0;i<8;i++){
        const A=rim[i],B=rim[(i+1)%8],cx=(A[0]+B[0]+boss[0])/3,cy=(A[1]+B[1]+boss[1])/3;
        const spin=(i%2?-1:1)*u*(2+i*.39),c=cos(spin),sn=sin(spin);
        const X=x+s*cx*(1+3.8*u),Y=y+s*(cy*(1+2.9*u)+u*dir*8+18*u*u);
        const p=([a,b])=>{
          const dx=(a-cx)*(1+.2*hit),dy=(b-cy)*(1-.34*hit);
          return [X+s*(1-u*u)*(c*dx-sn*dy),Y+s*(1-u*u)*(sn*dx+c*dy)];
        };
        polygon([p(A),p(B),p(boss)],K[i%2?1:2]);
        line(...p(A),...p(B),K[3],3*s*(1-u));
        line(...p(A),...p(boss),K[hit>.4||u>.08?4:3]);
        line(...p(A),...p(B),K[4]);
      }
      if(!u)glint(x,y,5+hit*9,K);
    });
    if(t>.075){
      scatter(t-.075,.34,K,x,y,{n:13,speed:159,spread:6,grav:190,seed:30});
      flare(t-.075,.13,K,x,y,16*s);
    }
  }

  // One travelling charge, ordered by occupied slots. The clock also
  // drives the printed ATK values, so a dropped frame cannot lose a bonus.
  function stakeWave(s,t) {
    const w=s.turn, pins=[];
    for(const p of s.pots) if(p.owner===null) {
      p.rows[w].forEach((c,i)=>{
        if(c.boost>=TPFields.STAKES)pins.push({key:c.key,p:p.i,i});
      });
    }
    if(!pins.length)return null;
    const span=.058+.023*(pins.length-1), times=new Map();
    pins.forEach((pin,j)=>times.set(pin.key,.058+.023*j));
    return {t,w,pins,span,times};
  }
  function stakes(A,wave,t,front) {
    const {pins,times,w,span}=wave,K=C.gold;
    const points=pins.map(({key,p,i})=>{
      const {x,y,s}=A.at(p,w,i);
      return {x:x-16*s,y:y-23*s,s,at:times.get(key)};
    });
    // A bright runner crosses the occupied rail. Empty pots never light up.
    const first=points[0],last=points[points.length-1],z=first.s;
    const head=time=>{
      let a={x:first.x-25*z,at:0};
      for(const b of points){
        if(time<=b.at)return lerp(a.x,b.x,seg(time,a.at,b.at));
        a=b;
      }
      return last.x+45*z*seg(time,span,span+.055);
    };
    if(!front && t<span+.14){
      const x=head(t),y=first.y+10*z;
      TPBrush.dim(1-seg(t,span+.04,span+.14),()=>{
        for(let i=0;i<3;i++){
          const offset=(i-1)*3*z;
          streak(head(t-.092+i*.019),y+offset,x-i*5*z,y+offset,(i===1?6:2)*z,K);
        }
        TPBrush.glow(x,y,54*z,K[2],.75);
      });
    }
    for(const pin of points) {
      const age=t-pin.at,{x,y,s}=pin;
      if(age<-.045 || age>=.268)continue;
      const fall=seg(age,.024,.268), k=sin(PI*seg(age,-.045,.212));
      if(!front){
        TPBrush.glow(x+14*s,y+17*s,51*s,K[2],.83*k);
        if(age<=0)continue;
        for(const side of [-1,1]){
          const X=x+(16+side*22)*s;
          const Y=y+50*s*(1-(1-seg(age,0,.185))**2);
          streak(X,y,X,Y,4.6*s*(1-fall),K);
          glint(X,Y,6*s*k,K);
        }
      }else{
        const r=(9+5*fall)*s;
        TPBrush.dim(1-fall,()=>{
          for(const m of [-1,1]){
            const X=x+m*r;
            // A pair of gold jaws catches the badge without painting over the digits.
            line(X,y-4*s,X,y+4*s,K[1],3*s);
            line(X,y-4*s,X,y+4*s,K[4],s);
            for(const n of [-1,1])
              line(X,y+n*4*s,X-m*5*s,y+n*9*s,K[3],2*s);
          }
          glint(x+7*s,y-6*s,7*s*k,K);
          if(age>=0){
            const v=1-(1-seg(age,0,.18))**3;
            for(let j=0;j<2;j++) {
              const X=x+s*(10+v*9+j*6);
              for(const m of [-1,1])line(X,y+4*m*s,X+4*s,y,K[j?3:4],2*s);
            }
          }
        });
      }
    }
  }

  // All three ways of attacking (drag, tap and the dealer) finish on the
  // same contact pose. The grip is visual only. It never changes an action.
  // ATK sets the feel of the pickup. On release, use the actual strike,
  // including bonuses such as Ravage. Keep very large buffs manageable.
  const heft = power => {
    const a=max(0,power-1);
    return min(1,1.45*a/(a+5));
  };
  const hold = power => .036+.091*heft(power);
  const weapons={...TPFieldAttackBlades,...TPFieldAttackHouse,...TPFieldAttackTide};
  const palette = c => weapons[c.id]?.[0] || ink[TPFields.cards[c.id].suit];
  const rest = from => ({...from,r:0,h:0,q:0,sh:0});
  function grasp(c,from,p,t,body) {
    const mass=heft(TPFields.power(c)),pose=rest(from);
    if(body)Object.assign(pose,{x:body.x,y:body.y-body.h,s:body.s,r:body.r,sh:body.sh||0});
    return {c,mass,from,x:p.x,y:p.y,t:p.t??t,last:t,pose,vx:0,vy:0,spin:0,
      load:0,back:0,lock:null,sound:-1};
  }
  // A board card is held by the spot where it was picked up. Its centre
  // follows the pointer until the print would cross a brass divider. When
  // the top edge reaches a defender, leave their face and HP badge exposed.
  function dragAttack(grip,from,to,mouse,t,moving,limits,rate=1) {
    grip.limits=limits;
    const {left,right,top,bottom}=limits;
    const z=from.s, dx=mouse.x-grip.x, dy=mouse.y-grip.y;
    // The drag follows the finger in real time. On release the match
    // clock takes over for the windup and the strike.
    const dt=clamp((t-grip.last)/rate,0,.06),mass=grip.mass,age=(t-grip.t)/rate;
    grip.last=t;
    grip.back=moving?0:max(grip.back,seg(dy/z,2,37));
    const stretch=moving?0:to?1:max(grip.back,.65*seg(-dy/z,0,112));
    grip.load=lerp(grip.load,stretch,1-Math.exp(-34*dt));
    const b=grip.pose,raise=seg(age,.016,.11+.055*mass);
    const lift=smooth(raise)+.17*sin(PI*seg(age,.075,.207+.067*mass));
    const x=from.x+dx, y=from.y+dy;
    const targetX=to?lerp(x,to.x,to.s?.71:.54):x;
    const targetY=to?to.y+z*(to.s?37:43)+clamp(.12*(mouse.y-to.y),-3,3):
      y-z*(lift*8+5*sin(raise*PI));
    // A damped spring gives the card momentum. Integrate in small steps
    // so a low frame rate or a touch flick cannot throw it past the rail.
    const speed=54-24*mass, drag=1.56*speed;
    const tilt=clamp((grip.x-from.x)/z,-22,22)*.002;
    for(let rem=dt;rem>0;rem-=1/180){
      const step=min(rem,1/180);
      grip.vx+=((targetX-b.x)*speed*speed-drag*grip.vx)*step;
      grip.vy+=((targetY-b.y)*speed*speed-drag*grip.vy)*step;
      b.x+=grip.vx*step;b.y+=grip.vy*step;
      const lean=clamp(grip.vx*.00032+tilt-.026*grip.load,-.22,.22);
      grip.spin+=((lean-b.r)*790-grip.spin*31)*step;
      b.r+=step*grip.spin;
    }
    const size=z*(1+lift*(.122+.052*mass+.022*grip.load));
    b.s=lerp(b.s,size,1-Math.exp(-49*dt));
    const radius=b.s*(24+28*abs(b.r));
    const X=clamp(b.x,left+radius,right-radius);
    const Y=clamp(b.y,top+32*b.s,bottom-b.s*(29+22*abs(b.r)));
    if(X!==b.x)grip.vx=0;
    if(Y!==b.y)grip.vy=0;
    b.x=X;b.y=Y;b.sh=lift*(14+mass*7+grip.load*3);
  }
  function launch(a,c,from,to,power,grip,t,bot=false,speeds) {
    const mass=heft(power), dx=to.x-from.x, dy=to.y-from.y;
    const d=Math.hypot(dx,dy)||1, vx=dx/d, vy=dy/d, z=from.s;
    const load=grip?.load||0, start=grip?{...grip.pose}:rest(from);
    const gap=(a.t==='hit'?6:25-10*mass)*z;
    const end={x:to.x-vx*gap,y:to.y-vy*gap,s:(1.09-.068*mass)*z,r:0,h:0,q:0,sh:0};
    const w={a,c,from,to,t,power,mass,load,start,end,vx,vy,back:0};
    if((grip || bot) && a.t==='attack' && !TPFeel.calm) {
      // A quick flick still reaches its target. A bot has to pick up the
      // card and show its choice before it can make the same release.
      const y=to.y-(bot?Math.sign(vy):vy)*37*z;
      const distance=Math.hypot(start.x-to.x,start.y-y)/z;
      w.lead=bot ? .252+.041*mass : .083*seg(distance,12,115);
      if(bot)w.lockAt=w.lead-.115;
      w.mark=w.lead ? {...start,x:to.x,y,s:1.15*z,r:.03,sh:16} : start;
      w.back=w.lead+.145+.047*mass;
      w.windup=w.back+.032+.019*mass;
      w.travel=.127-.012*mass;
      // Recoil most of the way towards the source slot. A diagonal
      // attack follows its own lane even when it was aimed off-centre.
      const reach=.67+.20*mass, bank=abs(vx)>.08?-Math.sign(vx):a.i===2?-1:1;
      w.peak={x:lerp(w.mark.x,from.x,reach),y:lerp(w.mark.y,from.y,reach),
        s:z*(1.24+.116*mass),r:bank*(.114+.06*mass),sh:23+7*mass};
      w.limits=grip?.limits;
    } else {
      // Taps and undefended pots use a shorter windup.
      const carried=grip?seg(Math.hypot(start.x-from.x,start.y-from.y)/d,0,.60):0;
      w.windup=lerp(.097+.094*mass,.048+.052*mass,carried);
      w.travel=lerp(.121+.011*mass,.088-.011*mass,carried);
      const pull=z*(10+mass*7+carried*(2+17*mass));
      w.peak={x:start.x-pull*vx*(1-.45*carried),y:start.y-vy*pull,
        s:z*(1.176+.137*mass),r:lerp(-vx*.16-vy*.068,start.r,load*.64),sh:17+12*mass};
    }
    // Give the target and backswing their full beat, then drive in fast.
    if(speeds)w.travel*=speeds.base/speeds.strike;
    w.span=TPFeel.calm?.04:w.windup+w.travel;
    w.impact=t+w.span;
    return w;
  }
  function between(a,b,u) {
    return {x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),s:lerp(a.s,b.s,u),
      r:lerp(a.r,b.r,u),sh:lerp(a.sh,b.sh,u),h:0,q:0};
  }
  function wind(w,t) {
    const {start,mark,peak,end,windup,travel,vx,vy}=w;
    const f=seg(t,windup,windup+travel);
    let b;
    if(f>0) {
      // Release from the top of the bound. Accelerate right through contact.
      const u=f**(1.58+.79*w.mass),bend=sin(u*PI)*6*vx;
      b=between(peak,end,u);
      b.x-=vy*bend;b.y+=vx*bend;
    } else if(!w.back) {
      b=between(start,peak,1-(1-seg(t,0,windup))**3);
    } else if(w.lockAt && t<w.lead) {
      // Rise at the source, bank into the approach and brake above the
      // defender. Leave three frames at 60 Hz for the choice to register.
      const lift=smooth(seg(t,0,.092+.027*w.mass));
      const u=smooth(seg(t,.044,w.lead-.055)), arc=sin(PI*u);
      b=between(start,mark,u);
      b.s=w.from.s*(1+.15*lift+.049*arc);
      b.sh=16*lift+4*arc;
      b.r+=arc*(.14*vx+.044*Math.sign(vy));
      b.x-=arc*peak.r*33;
      b.y-=vy*lift*(1-u)*6*w.from.s;
    } else if(t<w.lead) {
      b=between(start,mark,smooth(seg(t,0,w.lead)));
    } else {
      const k=seg(t,w.lead,w.back), catchUp=seg(t,w.back,windup);
      const arc=sin(PI*k),spring=sin(PI*catchUp);
      b=between(mark,peak,1-(1-k)**2.22);
      b.x+=arc*peak.r*43;
      b.y-=vy*spring*3.5*w.from.s;
      b.r+=arc*peak.r*.55;
      b.s+=w.from.s*(.064*arc+.029*spring);
    }
    // Give each stroke a little weight before release without changing
    // the chosen target, contact time or recovery. Keep both endpoints
    // exact, including when a flick starts already above the defender.
    if(t>(w.lead||0) && t<w.span) {
      const pull=seg(t,w.lead||0,windup), k=sin(PI*pull*.5)*(1-f*f);
      const bank=backswing[w.c.id];
      if(bank) {
        b.x-=vy*bank*k*w.from.s;
        b.r-=vy*bank*k*.013;
      }
    }
    if(w.limits && t>0 && t<w.span) {
      const {left,right,top,bottom}=w.limits;
      const pad=b.s*(24+28*abs(b.r));
      b.x=clamp(b.x,left+pad,right-pad);
      b.y=clamp(b.y,top+32*b.s,bottom-(29+22*abs(b.r))*b.s);
    }
    return b;
  }

  // The front edge digs into the target, then springs off it. The hit
  // pause belongs only to this print, so the impact sparks keep travelling.
  function recover(w,dodge) {
    const {vx,vy,mass}=w, stop=hold(w.power), d=stop+.204+.024*mass;
    const side=w.a.i===2?-1:1;
    return {d,hit:.019+.04*mass,path:(b,u,f,x,y,z)=>{
      const k=seg(u*d,stop,d), arc=sin(k*PI), q=1-(1-k)**2.65;
      const slip=(dodge?24*side:vy*6)*arc, over=(2+5*mass)*sin(PI*seg(k,.6,1));
      b.x=lerp(f.x,x,q)+slip-vx*over;
      b.y=lerp(f.y,y,q)-vy*over;
      b.s=lerp(f.s,z,q)+(.056+.089*mass)*z*arc;
      b.h=arc*(4+6*mass);b.sh=arc*10;b.r=(dodge?-side*.22:-vy*.095)*arc;
    }};
  }

  // Pixel-edged vanes fold out of the two rails as the player pulls.
  // The card itself always uses the original, unmodified print.
  function rails(c,b,k,t,dir) {
    if(k<.035)return;
    const K=palette(c),s=b.s, suit=TPFields.cards[c.id].suit;
    const cs=cos(b.r),sn=sin(b.r);
    for(const m of [-1,1]) {
      const P=(u,v)=>{
        const x=m*(21+u*k)*s,y=dir*v*s;
        return [b.x+cs*x-sn*y,b.y+sn*x+cs*y];
      };
      const wing=suit==='stone'?[[0,22],[6,17],[8,7],[5,-14],[2,-23],[0,-18]]:
        suit==='leaf'?[[0,19],[8,11],[11,-6],[5,-17],[6,-4],[0,-13]]:
        suit==='cup'?[[0,19],[6,11],[4,4],[8,-7],[0,-22]]:
        [[0,22],[8,8],[6,10],[4,-5],[1,-22]];
      const a=wing.map(p=>P(...p));
      TPBrush.glow(...P(1,5),22*s,K[2],.65*k);
      polygon(a,K[0]);
      polygon([P(0,19),P(5,10),P(3,-4),P(0,-16)],K[2]);
      line(...a[0],...a[1],K[3],2);
      line(...a[1],...a[2],K[3]);
      line(...P(0,18),...P(4,9),K[4]);
      line(...P(1,13),...P(1,-18),K[3]);
      glint(...P(5,10),(4+sin(t*9))*k,K);
      for(let j=0;j<5;j++) {
        const u=(t*1.42+j*.2)%1, y=-27+u*46;
        const x=4+hash2(m,j)*13*(1-u);
        const r=sin(u*PI)*k;
        streak(...P(x+2,y-r*8),...P(x,y),1.6*r,K);
      }
    }
  }
  function nocked(grip,to,t,shield) {
    const {c,pose,load,lockAt,from,mass}=grip;
    // A few flecks stay at the seat as the card separates from the felt.
    const u=seg(t-grip.t,.03,.19+.08*mass);
    if(u>0 && u<1) {
      const K=palette(c);
      for(const side of [-1,1]){
        for(let j=0;j<3;j++) {
          const x=from.x+side*(21+u*(6+mass*5+j*3))*from.s;
          const y=from.y+from.s*(14-j*12-11*sin(PI*u));
          streak(x-3*side,y+5*sin(PI*u),x,y,1.5*sin(PI*u),K);
        }
      }
    }
    rails(c,pose,load,t,-1);
    if(to?.s)markTarget(to,shield,1-seg(t-lockAt,0,.14));
  }
  function markTarget(to,shield,k) {
    const K=shield?C.ice:C.fire,h=to.s;
    // Two jaws close on the defender's sides, clear of both stat badges.
    for(const m of [-1,1]){
      const x=to.x+m*(22*h+1+8*k*k), y=to.y;
      const p=(i,j)=>[x+i*m,y+j];
      polygon([p(-4,0),p(8,-8),p(6,0),p(8,8)],K[0]);
      polygon([p(-2,0),p(6,-6),p(4,0),p(6,6)],K[2]);
      line(...p(-2,0),...p(6,-6),K[4],2);
      glint(x,y,7*k,K);
    }
  }
  function rush(w,age) {
    const b=wind(w,age), K=palette(w.c), {vx,vy,windup,travel}=w;
    const f=seg(age,windup,windup+travel);
    // When turns get crowded, draw the eye to the *next* launch only
    // once the AI has actually chosen its attacker.
    if(w.lockAt && age<w.lockAt){
      const u=seg(age,0,w.lockAt);
      for(const m of [-1,1]){
        const dy=Math.sign(vy),x=w.from.x+m*w.from.s*(21+6*u);
        const y=w.from.y+dy*23*w.from.s;
        streak(x,y-dy*27*u,x,y+dy*10*u,3*(1-u),K);
        glint(x,y,9*sin(PI*u),C.gold);
      }
    }
    if(w.back && f<.75){
      // The target stays marked even if the pointer moves on to another
      // card. Keep the draw-back trails shorter than the attacking streaks.
      if(!w.lockAt || age>=w.lockAt)
        markTarget(w.to,w.shield,w.lockAt?1-seg(age,w.lockAt,w.lead):0);
      if(age>w.lead && age<windup) {
        const u=seg(age,w.lead,w.back),tail=wind(w,max(w.lead,age-.046));
        const flash=sin(PI*seg(age,w.back-.037,windup));
        for(const m of [-1,1]){
          const x=b.x+m*22*b.s,y=b.y+Math.sign(vy)*12*b.s;
          if(u<1)streak(tail.x+m*20*tail.s,tail.y+Math.sign(vy)*16*tail.s,x,y,2.2*sin(PI*u),K);
          glint(x,y,flash*(5+5*w.mass),K);
        }
      }
    }
    const weapon=weapons[w.c.id];
    if(weapon) {
      const u=seg(age,w.lead||0,windup);
      const fade=seg(u,0,.25)*(1-seg(f,.57,1));
      if(fade)stroke(weapon,1,b,-Math.sign(vy),u,f,fade);
    } else rails(w.c,b,lerp(w.load,1,seg(age,0,windup))*(1-f*f),age,-Math.sign(vy));
    if(f<=0)return;
    const z=b.s;
    const tail=wind(w,max(windup,age-travel*.54));
    TPBrush.dim((weapon?.22:.42)*sin(PI*f),()=>{
      const point=(p,k)=>[p.x-vy*k,p.y+vx*k];
      polygon([point(tail,-11*z),point(tail,11*z),point(b,25*z),point(b,-25*z)],K[2]);
      line(...point(tail,0),...point(b,0),K[4],4);
    });
    for(const m of [-1,1]){
      const side=m*19*z;
      for(let i=0;i<(weapon?2:4);i++){
        const start=wind(w,max(windup,age-travel*(.29+i*.09)));
        const a=side+m*(i*5), d=i*7;
        streak(start.x-vy*a-vx*d,start.y+vx*a-vy*d,b.x-vy*side,b.y+vx*side,
          (6-i*1.4)*sin(PI*f*.75),K);
      }
      glint(b.x-vy*side+vx*20,b.y+vx*side+vy*20,6*sin(PI*f),K);
    }
  }
  // Keep straight thrusts on the line. Hooks, throws and sweeping
  // weapons lean away from their release side during the wind-up.
  const backswing={
    xReaper:-7,xHaru:6,xSix:-3,xSable:4,xStranger:5,xGlass:-3,
    xTailor:4,xTicket:-4,xClerk:5,xHost:-2,xJuggler:5,xHoard:-4,
    xAdmirals:3,xAnchor:-6,xWash:6,xTwo:-3,s6:-4,s5:4,c4:6
  };
  // Both halves of an attack use the same print-relative pixel grid.
  // Mirror the vertical axis at the dealer's seat, never the card art.
  function stroke(weapon,phase,{x,y,s=1},dir,u,flight,fade) {
    const K=weapon[0];
    const ink=TPFieldPixel.local(x,y,s,K,dir);
    TPBrush.dim(fade,()=>weapon[phase]({...ink,u,flight,fade}));
  }
  // Broad blows send a pressure wave along the felt, behind all the
  // printed cards. The bright centre belongs to the weapon and the hit.
  function pound(e,t) {
    if(t<0 || t>=.275 || e.word==='SHATTER')return;
    if(e.rim){
      const k=t/.275,{x,y}=e.to,{rx,ry}=e.rim,dir=Math.sign(y-e.from.y);
      const flex=sin(k*PI*3)*(1-k)**2, g=C.gold;
      TPBrush.dim(1-k*k,()=>{
        for(const m of [-1,1]){
          const a=PI*(m-1)/2;
          arc(x,y+3*dir*flex,rx+4*flex,ry-5*flex,a-1.5,a+1.5,3*(1-k),g);
          glint(x+m*(rx+4*flex),y,7*(1-k),g);
          const u=seg(k,.11,.92);
          for(let i=0;i<3;i++){
            const px=x+m*(rx-7-4*i+8*u),py=y-(5+4*i)*sin(PI*u);
            oval(px,py,3*(1-u),1.5*(1-u),g[2]);dot(px,py-1,g[4]);
          }
        }
      });
    }
    const force=seg(heft(e.hit.strike),.32,.99);
    if(!force)return;
    const {x,y,s=1}=e.to,dir=Math.sign(y-e.from.y);
    const K=e.hit.blocked?C.ice:weapons[e.id]?.[0]||ink[TPFields.cards[e.id].suit];
    const u=t/.275,f=1-(1-u)**3,R=s*(21+(23+39*force)*f);
    TPBrush.dim(force*(1-u*u),()=>{
      TPBrush.glow(x,y,R*1.6,K[2],.75*(1-u),.74);
      for(const m of [-1,1]){
        const angle=m===1?0:PI;
        arc(x,y,R,R*.68,angle-1.22+.52*u,angle+1.22-.52*u,6*(1-u)**2,K);
        for(let i=0;i<7;i++){
          const a=i*.36-1.08, dx=m*cos(a),dy=sin(a);
          const r=R*(.76+.44*hash2(i,m,33));
          const X=x+dx*r,Y=y+dy*r*.66-dir*8*sin(u*PI);
          const w=(3+hash2(i,m)*3)*(1-u);
          polygon([[X-w,Y],[X,Y-w*.7],[X+w,Y],[X-w*.4,Y+w]],C.ash[1]);
          line(X-w,Y,X,Y-w*.7,i%3?C.ash[3]:K[3]);
        }
      }
    });
  }
  function impact(e,t) {
    if(t<0 || t>=.57) return;
    const {from,to,hit,extra}=e, {x,y}=to;
    const suit=TPFields.cards[e.id].suit, weapon=weapons[e.id];
    const signature=weapon && !e.direct && !hit.blocked && !e.finisher;
    const s=to.s||1, dir=Math.sign(y-from.y);
    const K=hit.blocked||e.word==='SHATTER'?C.ice:weapon?.[0]||ink[suit];
    const f=t-min(max(0,t-.035),hold(hit.strike)*.65);
    const a=atan2(y-from.y,x-from.x)*180/PI;
    const power=min(11,hit.strike), force=heft(power), r=(19+force*19)*s;
    if(e.word==='SHATTER')return; // The spear has its own contact and splinters.
    // Keep the centre clear for the weapon mark. A travelling break in the
    // outer rim and thrown splinters carry the direction of the collision.
    if(t<.091) {
      // Carry the launch streaks through the first few frames of contact.
      const u=t/.091, dx=x-from.x, dy=y-from.y,L=Math.hypot(dx,dy)||1;
      for(const m of [-1,1]){
        const X=x-18*m*s*dy/L,Y=y+18*m*s*dx/L;
        const length=(1-u)*(.25+.41*force);
        streak(X-dx*length,Y-dy*length,X,Y,(2+4*force)*(1-u),K);
      }
    }
    const span=signature?.135:.23;
    if(!e.direct && t<span) {
      const u=t/span, len=(signature?12+12*force:13+30*force)*s;
      const angle=a*PI/180, ring=1-(1-u)**3;
      const r0=(17+ring*(26+force*12))*s;
      for(const side of [-1,1]) {
        const b=angle+side*1.36;
        arc(x,y,r0,r0*.77,b-side*1.13,b+side*(.82-u*.54),(2+3.5*force)*(1-u)**2,K);
        for(let j=0;j<4;j++){
          const alpha=angle+side*(.59+j*.41+.11*hash2(side,j));
          const n=len*(.6+.7*hash2(j,side));
          const reach=r*.65+n*ring, l=n*(1-u)**2;
          const X=x+cos(alpha)*reach,Y=y+sin(alpha)*reach;
          streak(X-cos(alpha)*l,Y-sin(alpha)*l,X,Y,(4-j*.61)*(1-u),K);
        }
      }
    }
    if (hit.blocked) {
      // The visible barrier is drawn with the other Shield losses.
      pulse(f,.27,K,x,y,r+7,1,10);
    } else if(e.direct) {
      split(f,K,x,y,r+9);
      for(const m of [-1,1]) {
        const X=x+m*(19+34*easeOut(f/.27));
        glint(X,y,14*(1-seg(f,.13,.26)),C.gold);
        flare(f,.18,K,X,y,11);
        dust(f,x+m*16,y+8,-m);
      }
      pulse(f,.28,K,x,y,r+26,.42,9,5);
    } else if(e.finisher) {
      // Keep the collision rim. The lethal print owns the centre from
      // here, without a second weapon striking through its silhouette.
    } else if(weapon) {
      const u=seg(t,0,.275);
      if(u<1)stroke(weapon,2,to,-dir,u,1,1-seg(u,.62,1));
    } else if(suit==='stone') {
      split(f,K,x,y,r+7);
      pulse(f,.29,K,x,y,r+9,.56,6,5);
      for(const m of [-1,1]) dust(f,x+m*16,y+14,-m);
    } else {
      if(f<.21)arc(x+dir*r*.7,y,r,r,1.25+3.2*(f/.21)**2,1.25+3.76*easeOut((f+.016)/.084),7,K);
      cut(f,.16,K,x,y,2*r,a+31,2.3);
    }
    if(hit.ravage && !hit.blocked && !e.finisher && !signature) {
      for(let j=-1;j<=1;j++)cut(f+.006-.024*(j+1),.22,C.red,x+j*7,y,2.35*r,-dir*46,2.6);
    }
    if(signature) {
      // Preserve the first frame of impact, then let the weapon read.
      if(t<.09)flare(t,.09,K,x,y,15*s);
    } else if(f<.16 && !e.finisher) {
      TPBrush.glow(x,y,r*1.76,K[2],(1-f/.16)*.83);
      flare(f,.16,K,x,y,r*.83);
    }
    for(const m of [-1,1]) sparks(f,x,y,K,m,dir*.68,e.finisher||signature?4:6+power,218+16*power,m+8);
    if(!hit.counter && !e.direct)for(const m of [-1,1]) {
      const u=seg(t,.038,.314);
      if(u>0 && u<1) {
        const X=lerp(x,from.x,smooth(u))+m*(16+17*sin(PI*u)), Y=lerp(y,from.y,smooth(u));
        streak(X-m*7,Y+dir*32,X,Y,3*sin(PI*u),C.wind);
      }
    }
    if(extra) {
      const k=seg(t,.045,.115);
      fork(x,y,lerp(x,extra.x,k),lerp(y,extra.y,k),(t-.045)/.23,C.storm,6);
      flare(t-.115,.16,C.storm,extra.x,extra.y,19);
      sparks(t-.115,extra.x,extra.y,C.storm,Math.sign(extra.x-x),dir,9,210);
    }
    if(hit.slay)returnLife(to,hit.pot?e.heal:{x:from.x+14*from.s,y:from.y-22*from.s},t);
  }

  function reward(pos,t,K) {
    const {x,y}=pos, s=pos.s||.68;
    pulse(t,.32,K,x,y+17*s,30*s,.36,3);
    for(const m of [-1,1]) {
      scatter(t,.44,K,x+m*19*s,y+18*s,{dx:0,dy:-1,spread:.48,grav:0,
        n:8,w:12,speed:137,shape:'mote',seed:17+m});
      flare(t-.04,.23,K,x+m*22*s,y+(18-51*easeOut(t/.31))*s,9);
    }
  }
  // Both the award and its permanent score seal use this 35px enamel pot.
  // The first thirteen rows form a separate lid until the lock slams home.
  const potStamp=[
    '...............00000...............',
    '..............0576550..............',
    '.............076ddc530.............',
    '.............06edcb430.............',
    '.............025cba320.............',
    '.............013444210.............',
    '..........025677665544320..........',
    '.........04765543533355230.........',
    '........0467356764453524340........',
    '.......036753667544535223540.......',
    '......00234443433233222111000......',
    '......04776566666655544433550......',
    '......03555444443333322222330......',
    '.00000.000000000000000000000.00000.',
    '05776530035555555555444432004666530',
    '06211355045555550704433233055111240',
    '050..026555544507650333224450...030',
    '030...04667555076651033334430...020',
    '020..05766553075bc651023332130..010',
    '.020.054abaa065ddca4310bbaaa20.010.',
    '.0365056bcd056dedccb4310cbba204310.',
    '..025055bcc045edcbbc3210bbba20120..',
    '...01044bcb035bcbbba3210bbba2000...',
    '.....0355ba20345bca43202bbb430.....',
    '.....0446655302554432022224310.....',
    '......03677654023321033322320......',
    '.......036766540132033322310.......',
    '........0256655401033222330........',
    '.........02455443033223320.........',
    '..........011223333221110..........',
    '...........0356655443200...........',
    '..........047766655543320..........',
    '.........05766543444443320.........',
    '.........01222333332221110.........',
    '.........00000000000000000.........'
  ];
  const potMetal=[
    '100f1a 212132 414052 616475 8a8ea3 b8c5d6 e3eeff ffffff 301125 7a1229 db2b38 ff8570 fff7d2',
    '140b15 371423 783020 ad5122 db802b ffbd45 ffed89 ffffdc 072228 075545 09a774 5cf8ab ecffdc'
  ];
  const pots=[];
  function potArt(won) {
    const i=+won;
    if(pots[i])return pots[i];
    const sheet=document.createElement('canvas'),palette=potMetal[i].split(' ');
    sheet.width=sheet.height=35;
    const g=sheet.getContext('2d');
    potStamp.forEach((row,y)=>{
      for(let x=0;x<row.length;x++) {
        if(row[x]==='.')continue;
        g.fillStyle='#'+palette['01234567abcde'.indexOf(row[x])];
        g.fillRect(x,y,1,1);
      }
    });
    return pots[i]=sheet;
  }
  function trophy(x,y,scale,won,lift=0) {
    const q=UI.g,art=potArt(won),w=round(35*scale);
    if(w<=0)return;
    const X=round(x-w/2),Y=round(y-w/2);
    q.save();q.imageSmoothingEnabled=false;
    if(lift>0) {
      const lid=round(13*scale);
      q.drawImage(art,0,13,35,22,X,Y+lid,w,w-lid);
      q.drawImage(art,0,0,35,13,X,Y-round(lift),w,lid);
    } else q.drawImage(art,X,Y,w,w);
    q.restore();
  }

  // The two sliding catches hit the handles together. Three layered
  // vanes on each hinge fold out on recoil and retract into the socket.
  function catchPlate(m,t,K,A) {
    const wind=smooth(seg(t,.015,.18)),snap=seg(t,.19,.36)**3;
    const recoil=sin(PI*seg(t,.36,.49)),release=smooth(seg(t,.78,1.04));
    const open=easeOut(seg(t,.36,.54))*(1-release);
    const x=63-9*wind-30*snap+4*recoil-24*release;
    const P=(dx,dy)=>[m*(x+dx),dy];
    if(t<.36) {
      const end=m*(x-4);
      for(const n of [-1,1]) {
        line(m*7,n*3,end,n*3,K[0],3);
        line(m*7,n*3,end,n*3,K[n===1?2:3]);
        for(let u=11;u<x-8;u+=4)line(m*u,n*4,m*(u+1),n*5,K[2]);
      }
      glint(m*lerp(7,x-5,wind),0,6*sin(PI*wind),K);
    }
    for(const n of [1,-1]) {
      const Q=(a,b)=>P(a,n*b);
      // Swallowtail silk unfurls under the gold leaves.
      if(open>0) {
        if(n===1) {
          const length=24*open, curl=2.4*sin(18*t);
          const silk=(u,v)=>Q(1+length*u,3+(v+curl*u)*open);
          polygon([silk(-.1,0),silk(.6,3),silk(.74,14),silk(1,21),
            silk(.63,20),silk(.47,26),silk(.14,17)],A[0]);
          polygon([silk(0,3),silk(.54,4),silk(.68,15),silk(.84,20),
            silk(.57,18),silk(.47,23),silk(.22,16)],A[2]);
          line(...silk(.24,14),...silk(.48,23),A[3]);
          line(...silk(.55,9),...silk(.66,15),A[1],2);
        }
        for(let i=0;i<3;i++) {
          const k=easeOut(seg(t,.36+.03*i,.55+.03*i))*(1-release);
          if(!k)continue;
          const h=(13+6*i)*k, w=(41-9*i)*k;
          const a=Q(1,0),b=Q(w*.64,h*.27),c=Q(w,h),d=Q(w*.52,h*.72),e=Q(2,6);
          polygon([a,b,c,d,e],K[0]);
          line(...a,...b,K[2],4*k);
          line(...b,...c,K[2],3*k);
          line(...a,...Q(w*.64,h*.27-1),K[3]);
          line(...b,...c,K[4]);
          line(...d,...e,A[2]);
        }
      }
      // Sliding bolts and a dark recessed tooth.
      polygon([Q(-11,1),Q(-3,1),Q(3,7),Q(-5,8),Q(-9,5)],K[0]);
      line(...Q(-9,2),...Q(0,2),K[2],2);
      line(...Q(-8,4),...Q(-2,6),K[3]);
    }
    for(const [r,p] of [[9,K[0]],[8,K[2]],[6,K[3]],[5,K[0]],[4,A[2]],[2,A[3]]])
      polygon([P(-r,0),P(0,-r-2),P(r,0),P(0,r+2)],p);
    line(...P(-7,0),...P(0,-9),K[4]);
    glint(...P(0,-1),13*recoil,K);
  }
  // Coins spin on their thin edges at the top of their arcs.
  function payout(t,m,K) {
    for(let i=0;i<6;i++) {
      const u=seg(t,.365+.018*i,.79+.031*i);
      if(!u||u===1)continue;
      const x=m*(10+(53-5*i)*easeOut(u)),h=14+20*hash2(i,m,7);
      const y=-3+22*u*u-4*h*u*(1-u);
      const r=(i%2?2:3)*(1-seg(u,.82,1)),w=max(.6,r*abs(cos(13*u+i)));
      oval(x,y,w+1,r+1,K[0]);
      oval(x,y,w,r,K[2]);
      line(x-w*.6,y-r*.67,x+w*.54,y-r*.67,K[4]);
      if(w>1.7)line(x-1,y-1,x-1,y+1,K[3]);
      glint(x,y-1,6*sin(PI*seg(u,.32,.46)),K);
    }
  }
  function claim(x,y,t,won,L) {
    if(t<0 || t>=1.08)return;
    const q=UI.g,K=won?C.gold:C.steel,A=won?C.jade:C.red;
    const s=min(1,L.pw/144,max(.54,(L.gapMid-31)/74));
    const appear=smooth(seg(t,.03,.17)),shrink=smooth(seg(t,.9,1.08));
    const reveal=appear*(1-shrink),crash=sin(PI*seg(t,.36,.48));
    q.save();q.translate(round(x),round(y));q.scale(s,s);
    TPBrush.dim(reveal,()=>{
      TPBrush.body(0,0,68,'#0e0814',.88,.51);
      TPBrush.glow(0,1,60,A[2],.42,.48);
      gather(t,.28,K,0,0,66,18,.46);
      const burst=seg(t,.36,.63);
      if(burst>0 && burst<1) {
        // Needle-like rays burst radially from behind the two catches.
        for(let i=0;i<26;i++) {
          const a=(i+.25)*PI/13,rx=66*cos(a),ry=34*sin(a);
          const d=.65+.33*hash2(i,7),f=burst**2*d;
          streak(rx*d,ry*d,rx*f,ry*f,3.7*(1-burst),i%4?K:A);
        }
        pulse(t-.36,.27,K,0,2,67,.45,16,4);
      }
      for(const m of [-1,1]){
        catchPlate(m,t,K,A);
        sparks(t-.36,m*17,0,K,m,-.18,12,134,m+7);
      }
      TPBrush.glow(0,1,39,K[3],.32+.65*crash,.9);
      if(t>.16)oval(0,17+8*(1-easeOut(seg(t,.16,.29))),14,2,K[0]);
    });
    q.restore();
    if(t<.16)return;
    const rise=easeOut(seg(t,.16,.29)),shut=seg(t,.255,.36)**3;
    const gently=sin(PI*seg(t,.41,.54));
    const size=lerp(s*(.44+.56*rise+.07*crash),.54,shrink);
    const Y=y+lerp(s*(10*(1-rise)+2*crash-2*gently),-5,shrink);
    TPBrush.dim(rise,()=>trophy(x,Y,size,won,14*s*(1-shut)));
    q.save();q.translate(round(x),round(y));q.scale(s,s);
    TPBrush.dim(1-shrink,()=>{
      for(const m of [-1,1])payout(t,m,K);
      glint(0,-4,19*crash,K);
      glint(-7,-9,10*sin(PI*seg(t,.46,.61)),K);
      glint(-2,2,10*sin(PI*seg(t,.58,.76)),A);
      glint(3,-15,7*sin(PI*seg(t,.72,.84)),K);
    });
    q.restore();
  }

  function travel(from,to,t,leaf) {
    const q=UI.g, length=Math.hypot(to.x-from.x,to.y-from.y), k=easeOut(t/.26);
    q.save();
    q.translate(round(from.x),round(from.y));
    q.rotate(atan2(to.y-from.y,to.x-from.x));
    for(const m of [-1,1]) {
      const x=k*length, y=m*(14+9*sin(PI*k));
      cut(t,.29,leaf?C.wind:C.gold,x*.65,y,x*.77,0,1.35);
      if(leaf) scatter(t,.43,C.wind,x*.7,y,{dx:-1,dy:0,n:6,w:32,speed:86,
        spin:11,shape:'leaf',grav:0,seed:15+m});
    }
    q.restore();
  }
  return {pixels,pulse,cut,flare,gather,scatter,fracture,sparks,dust,hatch,stakeWave,stakes,breakShield,heft,grasp,dragAttack,nocked,launch,wind,rush,recover,pound,impact,reward,claim,trophy,travel};
})();
