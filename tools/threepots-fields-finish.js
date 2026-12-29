'use strict';
// Three Fields. A captured pot has its own clock, independent of the next
// move. The score changes on contact. The results use the final owners.
const TPFieldFinish=(()=>{
  const F=TPFields, B=TPFeel, fx=TPFieldFX, U=TPUI;
  const {C,seg,glow,dim}=TPBrush;
  const {rect,line,dot,oval,polygon,arc,glint,streak}=TPFieldPixel;
  const {min,max,sin,cos,PI,round,floor,abs}=Math, sides=[-1,1];
  const gold=['#24111b','#883c1b','#d37924','#ffc35b','#fff3b5'];
  const bronze=['#130c14','#462024','#914519','#ca812b','#ffca69'];
  const jade=['#031220','#004246','#00a981','#57ffb7','#edfff2'];
  const ruby=['#210b18','#640e28','#cf282c','#ff8148','#fff3af'];
  const iron=['#10121e','#363047','#726d87','#b1aec3','#f5ecf7'];
  const navy=['#100d18','#192335','#345070','#6696b0','#a4ddeb'];
  const tail=.36, bolt=tail+.146, rest=1.08;
  const center=(str,x,y,color)=>uiText(str,round(x),round(y),{color,align:'center'});
  const ease=(t,a,b)=>smooth(seg(t,a,b));
  const fly=(t,a,b)=>1-(1-seg(t,a,b))**3;
  const bump=(t,a,b)=>sin(PI*seg(t,a,b));
  function at(delay,fn) {
    // Avoid a backlog of heavy hits if the window spent a beat in the background.
    const target=Proto.t+delay;
    B.later(delay,()=>{if(Proto.t-target<.18)fn();});
  }
  function schedule(A,old,a,duration) {
    const s=A.s, won=s.pots.filter(p=>p.owner!==null && old.pots[p.i].owner===null);
    if(!won.length && !s.over)return duration;
    const now=Proto.t, fold=a.t==='fold', rate=Proto.animationRate??1;
    // Clear the slot first when the survivors return. During a settlement
    // let each pot close in turn, but share the main sound across the row.
    const delay=B.calm?0:fold?max(.08,duration-.058):a.t==='hit'?.088:.04;
    const last=delay+(B.calm?0:max(0,won.length-1)*.145);
    // Several pots can close at exhaustion. Give the weight of the last
    // bolt to exactly one winning pot, regardless of which side it is on.
    const decisive=s.over && won.filter(p=>p.owner===s.winner).pop();
    const main=decisive || won[0];
    A.decidingPot=decisive?.i;
    for(const [i,p] of won.entries()) {
      const when=delay+(B.calm?0:i*.145), mine=p.owner===0;
      A.captures[p.i]=now+when;
      const pan=(p.i-1)*.48;
      const final=p===decisive;
      if(!B.calm && p===main)at(when,()=>B.say('tpLatch',{pan,mine,final,rate}));
      at(when+(B.calm?0:tail),()=>{
        if(p===main) {
          B.say('tpLock',{mine,pan,final,rate,quiet:B.calm});
          if(!B.calm){B.shake(final?4.9:3.8);B.buzz(final?25:20);}
        }else if(!B.calm)B.say('tpTally',pan);
      });
      if(final && !B.calm)at(when+bolt,()=>{B.shake(7.4);B.buzz(36);});
    }
    if(won.length && !B.calm) {
      const p=won[won.length-1];
      at(last+(p===decisive ? .874 : .774),()=>B.say('tpTally',p.owner===0?-.36:.36));
    }
    // The first capture's embers may finish while the next card is picked up.
    duration=max(duration,B.calm?.14:last+.59);
    if(!s.over)return duration;
    const start=max(duration,last+(B.calm?.12:decisive?1.17:won.length?1.035:.39));
    const win=s.winner===null?0:s.winner===0 || A.watch?1:-1;
    A.doneAt=now+start;
    A.finishTone=win;
    const cue=(d,key)=>at(start+d,()=>{
      if(!A.showResult || A.modal)return;
      B.say(key,{win,rate,quiet:B.calm});
      if(key==='tpVerdict' && !B.calm) {
        B.buzz(win===1?40:16);
        B.shake(win===1?6.8:2);
      }
    });
    if(!B.calm)cue(.02,'tpGather');
    cue(B.calm?0:.49,'tpVerdict');
    if(!B.calm && win===1)cue(.81,'tpLaurels');
    return duration;
  }
  function age(A,p) { return Proto.t-(A.captures[p.i]??-10); }
  function tally(A,w) {
    return A.s.pots.filter(p=>p.owner===w && (B.calm||age(A,p)>=tail)).length;
  }
  function socket(x,w,seat,i) {
    return x+(seat?w-46:41)+(seat?-10:10)*i;
  }
  function score(A,x,y,w) {
    const cx=x+w/2;
    center('POTS',cx,y+13,'#d1ad84');
    const empty=['#150e13','#1d1016','#3d2726','#563d33','#94653c'];
    for(const m of [-1,1]) {
      const a=m<0?x+10:cx+11, b=m<0?cx-11:x+w-10;
      line(a,y+17,b,y+17,'#583326');
      dot(m<0?b:a,y+17,'#dc9951');
    }
    for(const seat of [0,1]) {
      const left=!seat, q=tally(A,seat), anchor=x+(left?8:w-8);
      const K=left?gold:ruby;
      uiText((left?'YOU ':'THEM ')+q,anchor,y+13,{color:left?'#ffdc98':'#ffac91',align:left?'left':'right'});
      for(let i=0;i<2;i++) {
        gem(socket(x,w,seat,i),y+10,4,i<q?K:empty);
      }
    }
  }
  function gem(x,y,r,K) {
    const p=[[x,y-r],[x+r,y],[x,y+r],[x-r,y]];
    polygon([[x,y-r-1],[x+r+1,y],[x,y+r+1],[x-r-1,y]],'#100810');
    polygon(p,K[1]);
    polygon([p[0],p[1],[x,y],p[3]],K[3]);
    polygon([p[1],p[2],[x,y]],K[2]);
    line(x-r+1,y,x,y-r+1,K[4]);
    dot(x,y,K[4]);
  }
  function locked(A,p,cx,cy) {
    const t=age(A,p);
    if(!B.calm && t<rest)return;
    const compact=A.L.gapMid<87;
    fx.trophy(cx-(compact?21:0),cy-(compact?0:5),compact?.46:.54,!p.owner);
    const word=p.owner?'LOST':'TAKEN';
    const col=p.owner?'#ff9284':'#ffdb89';
    const T=bigText(word,1,col,{outline:INK});
    drawT(UI.g,T,round(cx+(compact?10:0)-T.tw/2),round(cy+(compact?0:11)-T.th/2));
  }
  // Both catches slide along toothed brass rails. Keep the moving stock
  // coaxial with the jaws that close around the trophy handles.
  function carriage(g,t,mine,final) {
    const travel=seg(t,.19,tail)**3, kick=bump(t,tail,.49);
    const open=ease(t,.006,.11)*(1-ease(t,.72,.92));
    if(!open)return;
    const K=mine?gold:iron,R=mine?jade:ruby;
    const x=round(63-9*ease(t,.015,.18)-30*travel+4*kick);
    for(const m of sides){
      g.save();g.scale(m,open);
      polygon([[8,-7],[57,-7],[62,-11],[68,-11],[72,-7],[72,7],[68,11],[62,11],[57,7],[8,7]],bronze[0]);
      for(const n of sides){
        line(12,n*6,59,n*6,bronze[n<0?4:2],2);
        line(12,n*4,59,n*4,bronze[1]);
        for(let j=13;j<52;j+=5)rect(j,n*5-1,2,2,bronze[2]);
      }
      rect(x+2,-4,64-x,9,K[1]);
      rect(x+2,-3,64-x,5,K[2]);
      rect(x+2,-2,64-x,2,K[4]);
      for(let a=x+7;a<62;a+=6)line(a,-3,a,3,K[0]);
      for(const [r,col] of [[9,bronze[2]],[7,bronze[4]],[6,bronze[1]],[4,bronze[0]]])
        oval(64,0,6*r/9,r,col);
      const gear=travel*PI+ease(t,.01,.22)*PI;
      line(64-3*cos(gear),-3*sin(gear),64+3*cos(gear),3*sin(gear),R[3],2);
      glint(64,-4,7*bump(t,.02,.24),gold);
      if(final)glint(64,0,13*bump(t,.49,.68),R);
      g.restore();
    }
  }
  // The last pot has a second, vertical deadbolt. It drops through the
  // collar, kicking light through the rail before the score jewel leaves.
  function deadbolt(t,mine) {
    if(t<.295 || t>=.94)return;
    const K=mine?gold:iron,R=mine?jade:ruby;
    const fall=seg(t,.39,bolt)**2.7, flash=bump(t,bolt,.674);
    const y=round(-41+24*fall+3*bump(t,bolt,.563)-2*bump(t,.563,.64));
    dim(ease(t,.295,.385)*(1-ease(t,.78,.94)),()=>{
      if(fall<1) {
        for(const m of sides)streak(6*m,y-17,5*m,y+3,2*fall,K);
      }
      polygon([[-11,y-10],[0,y-16],[11,y-10],[6,y-6],[6,y+2],[0,y+9],[-6,y+2],[-6,y-6]],K[0]);
      polygon([[-8,y-10],[0,y-14],[8,y-10],[4,y-6],[4,y+1],[0,y+6],[-4,y+1],[-4,y-6]],K[2]);
      line(-3,y-9,-3,y,K[4],2);
      line(-7,y-10,0,y-13,K[4]);
      gem(0,y-6,6,K);
      gem(0,y-6,3,R);
      for(const m of sides){
        const h=fly(t,bolt,.69);
        streak(m*8,y+6,m*(8+61*h),y+6,5*flash,K);
        glint(7*m,y+5,12*flash,K);
      }
    });
    if(t<bolt)return;
    const v=fly(t,bolt,.9);
    dim(1-v,()=>{
      oval(0,0,22+58*v,12+34*v,K[3],2);
      oval(0,0,22+53*v,11+31*v,R[4],1);
    });
    glow(0,-5,64,K[3],flash*.79,.64);
    glint(0,-10,20*flash,R);
  }
  function lock(g,x,y,t,mine,final,L) {
    const s=min(1,L.pw/144,max(.54,(L.gapMid-31)/74));
    g.save();
    g.translate(round(x),round(y)+B.dy);
    g.scale(s,s);
    carriage(g,t,mine,final);
    g.restore();
    g.save();g.translate(0,B.dy);fx.claim(x,y,t,mine,L);g.restore();
    if(final) {
      g.save();g.translate(round(x),round(y)+B.dy);
      g.scale(s,s);deadbolt(t,mine);
      g.restore();
    }
  }
  function claims(A) {
    if(B.calm || !A.captures.some(t=>Proto.t>=t && Proto.t-t<1.19))return;
    const L=A.L;
    fx.pixels(g=>{
      for(const p of A.s.pots) {
        const t=age(A,p);
        if(p.owner===null || t<0 || t>=1.19)continue;
        const {x,y}=A.pot(p.i), mine=!p.owner, K=mine?gold:ruby;
        const final=A.decidingPot===p.i;
        if(t<rest)lock(g,x,y,t,mine,final,L);
        const arrive=final?.874:.774;
        const u=seg(t,arrive-.344,arrive);
        if(u<=0)continue;
        const {x:X,y:Y,w}=L.side;
        // Another pot can lock mid-flight. Target the socket earned by
        // this capture, rather than chasing the newest score.
        const second=A.s.pots.some(q=>q.owner===p.owner && age(A,q)>t);
        const to=socket(X,w,p.owner,+second), yy=Y+10;
        if(u<1) {
          let last;
          for(let j=8;j>=0;j--){
            const a=max(0,u-j*.023), v=smooth(a);
            const sx=lerp(x,to,v),sy=lerp(y,yy,v)-48*sin(a*PI);
            if(last)line(last.x,last.y,sx,sy,K[j>4?2:4],j>4?1:2);
            last={x:sx,y:sy};
          }
          glow(last.x,last.y,21,K[2],.65);
          gem(last.x,last.y,round(4+3*sin(u*PI)),K);
          glint(last.x-2,last.y-2,6,K);
        } else {
          const h=1-seg(t,arrive,1.16);
          if(h>0){glow(to,yy,32,K[2],h*.78);glint(to,yy,h*12,K);}
        }
      }
    });
  }

  // A fan of articulated, overlapping metal feathers. The outer tips travel
  // further and settle later. The back row folds into the mount on a loss.
  function wing(g,t,K,R,win) {
    const fall=win<0?1:0;
    for(let i=5;i>=0;i--){
      const d=i*.029, spread=fly(t,.29+d,.71+d);
      if(!spread)continue;
      const lift=bump(t,.31+d,.83+d);
      const x=18+i*2,y=6+i*3;
      const tx=x+(133-14*i)*spread, ty=y+(i*6-45+fall*52)*spread-10*lift;
      const bend=tx-(tx-x)*.3, high=ty+12*spread;
      const outer=[[x,y],[bend,high-5],[tx,ty],[tx-9*spread,ty+15*spread],
        [bend,high+8],[x+12,y+12],[x,y+9]];
      polygon(outer,K[0]);
      polygon([[x+1,y],[bend,high-4],[tx-2,ty+1],[tx-11,ty+14],[bend,high+6],[x+2,y+8]],K[1]);
      polygon([[x+1,y],[bend,high-4],[tx-2,ty+1],[tx-13,ty+10],[bend,high],[x+2,y+5]],K[2]);
      line(x+2,y,bend,high-4,K[3],2);
      line(bend,high-4,tx-3,ty+1,K[4]);
      line(x+11,y+7,tx-16,ty+10,K[0]);
      const X=lerp(x,tx,.72),Y=lerp(y,ty,.72)+2;
      line(x+12,y+3,X,Y,K[3]);
      if(i%2===0)line(bend-6,high+1,bend,high-4,K[4],2);
      const tip=bump(t,.46+d,.91+d);
      if(tip>0)glint(tx-1,ty,8*tip,K);
    }
    // Beaten gold catches the last of the light along the inner vanes.
    for(let i=0;i<4;i++){
      const v=fly(t,.4+i*.029,.68+i*.04);
      if(!v)continue;
      const a=31+i*1.7,b=17+i*4,X=a+(78-14*i)*v,Y=b-(29-i*4)*v+fall*17;
      polygon([[a,b-6],[X,Y],[X-13,Y+8],[a,b+2]],K[0]);
      polygon([[a+3,b-4],[X-3,Y+1],[X-15,Y+6],[a+4,b]],K[i%2?2:1]);
      line(a+2,b-4,X-4,Y+1,K[3]);
      line(X-12,Y+4,X-3,Y+1,K[4]);
      if(i<3)dot(a+10,b-4,K[4]);
    }
    const reach=fly(t,.34,.7);
    if(!reach)return;
    // Inlaid struts hold the feathers at the shoulder.
    polygon([[13,12],[18,-9],[36,-11],[85*reach,-21],[66*reach,-2],[30,16]],K[0]);
    polygon([[15,10],[19,-7],[35,-9],[81*reach,-20],[60*reach,-3],[31,14]],K[2]);
    polygon([[22,7],[29,-6],[70*reach,-15],[57*reach,-5],[32,11]],R[1]);
    line(28,-8,80*reach,-20,K[4],2);
    line(35,9,69*reach,-11,K[3]);
    gem(35,0,7,R);
    glint(35,0,8*bump(t,.73,.98),K);
    gem(48,-6,3,K);
  }
  function crest(g,t,win,K,R) {
    const z=win>0 ? fly(t,.36,.49)+.24*bump(t,.49,.65)-.08*bump(t,.65,.78)+.026*bump(t,.78,.95)
      : fly(t,.19,.49)+.14*bump(t,.49,.73)-.04*bump(t,.73,.93);
    if(z<=0)return;
    g.save(); g.scale(z,z);
    const radii=[33,31,29,26,25,23,20,18];
    [K[0],K[3],K[1],K[0],K[3],K[1],K[0],R[0]].forEach((col,j)=>oval(0,0,radii[j],radii[j],col));
    arc(0,0,30,30,-2.65,-1.22,2,K);
    for(let i=0;i<16;i++){
      const a=PI*i/8, x=round(27*cos(a)),y=round(27*sin(a));
      if(i%2)line(x,y,x+cos(a)*2,y+sin(a)*2,K[0]);
      else gem(x,y,2,K);
    }
    // Three forged points above the central stone, with a late drop.
    const lift=(1-fly(t,.3,.49))*36;
    g.save();g.translate(0,-round(lift));
    for(const m of sides){
      g.save();g.scale(m,1);
      polygon([[-1,-16],[0,-49],[13,-32],[30,-43],[22,-14],[8,-11]],K[0]);
      polygon([[-1,-19],[0,-46],[12,-29],[27,-39],[20,-16],[8,-14]],K[3]);
      polygon([[0,-21],[0,-40],[12,-26],[24,-35],[17,-18],[8,-16]],K[1]);
      polygon([[4,-19],[12,-26],[19,-27],[16,-20]],K[2]);
      line(2,-44,12,-30,K[4]);
      line(12,-30,26,-38,K[4]);
      gem(28,-41,4,K);
      g.restore();
    }
    gem(0,-47,5,K);
    g.restore();
    gem(0,0,23,K);
    gem(0,0,19,R);
    polygon([[-9,-4],[-1,-15],[6,-6],[2,-1],[-8,2]],R[4]);
    polygon([[-6,3],[6,0],[1,13]],R[2]);
    line(0,-16,0,-1,R[3]);
    glint(-6,-7,4+11*bump(t,.48,.91),R);
    gem(0,31,6,K);
    gem(0,31,3,R);
    g.restore();
  }
  // The tails roll out first. The enamel face strikes the brass stops
  // as the inscription seats. All lettering is drawn by the game printer.
  function banner(g,t,K,R,win) {
    const u=fly(t,.28,.66), z=fly(t,.39,.65);
    if(!u)return;
    const w=158*z, r=221*u, d=9*(1-u);
    for(const m of sides){
      g.save();g.scale(m,1);
      const tip=41+bump(t,.33,.81)*12;
      polygon([[90*u,-23],[r,-16],[r-19*u,10],[r,tip],[115*u,35],[105*u,17]],K[0]);
      polygon([[92*u,-21],[r-4,-14],[r-23,10],[r-4,tip-3],[117*u,33],[107*u,17]],R[1]);
      polygon([[128*u,-15],[r-9,-10],[r-25,10],[r-7,tip-6],[129*u,27]],R[2]);
      line(129*u,-17,r-5,-13,K[3],2);
      line(135*u,31,r-4,tip-4,K[2],2);
      polygon([[112*u,31],[160*u,24],[132*u,43]],R[0]);
      if(t>.47){
        line(161*u,-12,192*u,-7,R[3]);
        line(162*u,28,192*u,31,R[1],2);
        gem(176*u,10,7,K);
        gem(176*u,10,3,win>0?ruby:iron);
      }
      g.restore();
    }
    if(!z)return;
    for(const [i,col] of [K[0],K[2],K[4],K[1],K[0],R[1]].entries()) {
      const a=w-i, b=30-i-d;
      polygon([[-a+8,-b], [a-8,-b],[a,-b+11],[a-6,b-6],[a-14,b],[-a+14,b],[-a+6,b-6],[-a,-b+11]],col);
    }
    const enamel=win>0?['#3a0719','#5d0c1e','#8a1823','#b93524']:win<0?['#130f1e','#221d2f','#392c44','#554658']:['#13171c','#1a2532','#263e51','#35556b'];
    for(let i=0;i<4;i++)rect(-w+9,12-12*i,(w-9)*2,12,enamel[i]);
    line(-w+10,-24,w-10,-24,K[3]);
    line(-w+11,23,w-11,23,R[2]);
    for(const m of sides){
      g.save();g.scale(m,1);
      polygon([[w-9,-24],[w-2,-18],[w-8,22],[w-19,24]],K[1]);
      line(w-11,-21,w-17,22,K[3],2);
      gem(w-13,0,5,K);
      g.restore();
    }
  }
  function inscription(g,word,t,win) {
    const v=fly(t,.46,.72);
    if(!v)return;
    let n=4,T;
    do{T=bigText(word,n--,win<0?'#f7d5cd':'#ffedb0',{outline:'#270f15',ow:2});}while(T.tw>260 && n);
    const k=1+.14*(1-v)-.045*bump(t,.7,.84);
    g.save();g.globalAlpha*=v;g.translate(0,round(12*(1-v)));g.scale(k,k);
    const x=round(-T.tw/2),y=round(-T.th/2);
    drawT(g,bigText(word,n+1,win<0?'#6a4252':'#a6531b',{outline:'#240a0b',ow:2}),x,y+3);
    drawT(g,T,x,y);
    g.save();g.beginPath();g.rect(x-4,-25,T.tw+8,20);g.clip();
    drawT(g,bigText(word,n+1,win<0?'#ffefdb':'#fffee7',{outline:'#270f15',ow:2}),x,y);
    g.restore();
    const stripe=seg(t,.77,1.31);
    if(stripe>0 && stripe<1){
      const X=lerp(x-40,-x+40,stripe);
      g.beginPath();g.moveTo(X-6,-23);g.lineTo(X+16,-23);g.lineTo(X+3,23);g.lineTo(X-19,23);
      g.clip();drawT(g,bigText(word,n+1,'#fffef4',{outline:'#270f15',ow:2}),x,y);
    }
    g.restore();
  }

  // The two pot seals climb in separate arcs. One catches in the bezel,
  // the other strikes it home. Recompute the start after landscape resize.
  function gather(A,t,cx,cy,z,K) {
    if(t>=.65)return;
    const winner=A.s.winner;
    if(winner===null)return;
    const pots=A.s.pots.filter(p=>p.owner===winner);
    const g=UI.g, victory=A.finishTone>0, compact=A.L.gapMid<87;
    for(const [j,p] of pots.entries()) {
      const {x,y}=A.pot(p.i);
      const X=x-(compact?21:0),Y=y-(compact?0:5);
      const lead=j===0 && pots.length>1, side=pots.length===1?0:2*j/(pots.length-1)-1;
      const u=seg(t,lead?0:.045,lead?.423:.49),fade=1-ease(t,.49,.625);
      const meet=seg(t,.423,.49)**2;
      const edge=side*(lead?22*(1-meet):0);
      const r=z*side*54;
      let prev;
      for(let i=13;i>=0;i--){
        const a=max(0,u-i*.022),s=smooth(a),bow=sin(a*PI);
        const px=lerp(X,cx+edge*z,s)+r*bow;
        const py=lerp(Y,cy,s)-bow*min(cy-19,58*z+.13*abs(X-cx));
        if(prev && fade>.12)line(prev.x,prev.y,px,py,K[i>6?2:4],max(1,(4-i/4)*fade));
        if(i%3===0 && a>0 && a<1)dot(px+i*sin(i),py+i*cos(i),K[3]);
        prev={x:px,y:py};
      }
      const {x:px,y:py}=prev;
      const size=.52+.46*sin(PI*u)+.16*u;
      const life=ease(t,0,.053)*(1-ease(t,.468,.54));
      glow(px,py,44,K[2],fade*.82);
      if(life>0) {
        g.save();g.translate(round(px),round(py));g.globalAlpha*=life;
        const turn=side*PI*2*u;
        g.rotate(.27*side*sin(PI*u));
        g.scale(size*z*(.18+.82*abs(cos(turn))),size*z);
        oval(0,2,25,25,K[0]);
        oval(0,0,24,24,K[2]);
        oval(0,0,23,23,K[4],2);
        oval(0,0,20,20,K[0]);
        oval(0,0,18,18,victory?jade[1]:ruby[1]);
        arc(0,0,23,23,turn-2,turn,3,K);
        fx.trophy(0,0,.87,!winner);
        g.restore();
      }
      glint(px-7*z,py-10*z,9*life,K);
      if(lead)glint(px,py,14*bump(t,.41,.5),K);
    }
    if(victory && t>.465){
      const h=bump(t,.465,.65);
      glint(cx,cy,44*h*z,K);
      glow(cx,cy,81*z,K[3],.97*h);
    }
  }
  // The gold leaves catch the light in sequence, in time with the last
  // little metal ticks. Their roots stay attached to the curved stem.
  function laurel(t) {
    const p=u=>[17+69*sin(1.54*u),28-82*(1-cos(1.54*u))];
    const grow=fly(t,.52,1.09);
    if(!grow)return;
    for(let j=1;j<=16;j++){
      const a=p((j-1)*grow/16),b=p(j*grow/16);
      line(...a,...b,bronze[0],5);
      line(...a,...b,bronze[3],2);
    }
    const ticks=[0,.071,.159,.211,.339,.52,.714];
    for(let i=0;i<7;i++){
      const [x,y]=p(.18+.129*i),turn=.36+1.39*i/6;
      const start=.625+i*.046,k=fly(t,start,start+.185);
      if(!k)continue;
      const flash=bump(t,.77+ticks[i],.90+ticks[i]);
      for(const side of sides){
        const angle=turn+side*.76,dx=cos(angle)*k,dy=-sin(angle)*k;
        const l=side===1?14:19;
        const P=(a,b)=>[x+a*dx-b*dy,y+a*dy+b*dx];
        const blade=[P(0,0),P(l*.42,-5),P(l*.74,-4),P(l,0),P(l*.48,4)];
        polygon(blade,bronze[0]);
        polygon([P(1,0),P(l*.45,-4),P(l*.72,-3),P(l-2,0),P(l*.5,3)],gold[2]);
        polygon([P(2,0),P(l*.45,-4),P(l*.72,-3),P(l-2,0)],gold[flash>.39?4:3]);
        line(...P(0,0),...P(l-3,0),bronze[1]);
        if(side===1)glint(...P(l-1,0),9*flash,gold);
      }
    }
  }
  // The impact scatters a ring of filings. Small outer bursts follow the
  // opening wings and fall away on their own arcs, behind the lettering.
  function fireworks(t) {
    if(t<.49 || t>=2.46)return;
    if(t<.91){
      const u=fly(t,.49,.91);
      dim(1-u,()=>{
        oval(0,0,22+193*u,17+101*u,gold[4],3);
        oval(0,0,19+170*u,16+93*u,jade[3],2);
      });
    }
    for(const m of sides){
      for(let i=0;i<2;i++){
        const k=t-(i?.996:.706)-(m>0?.092:0);
        if(k<=0 || k>=1.3)continue;
        const X=m*(i?225:164),Y=i?24:-27,K=i?jade:gold;
        const rise=fly(k,0,.172);
        if(rise<1){
          streak(m*(90+rise*42),2,X*rise+90*m*(1-rise),Y*rise,4*rise,K);
          continue;
        }
        const f=k-.172;
        glint(X,Y,18*(1-seg(f,0,.28)),K);
        for(let a=0;a<21;a++){
          const v=f/(.49+.58*hash2(i,a,4));
          if(v>=1)continue;
          const phi=a*2*PI/21+.35*i;
          const speed=90+85*hash2(i,2,a),vx=speed*cos(phi),vy=speed*sin(phi);
          const P=q=>[X+vx*q/(1+q),Y+vy*q/(1+q)+q*q*68];
          const end=P(f);
          if(v<.62)streak(...P(max(0,f-.094)),...end,2.6*(1-v),K);
          if(a%4===1)glint(...end,4*sin(PI*v),K);
          else dot(...end,K[v<.6?4:2]);
        }
      }
    }
  }
  function radiance(t,win,K) {
    const opening=fly(t,.28,.67), blast=bump(t,.44,1.29);
    glow(0,0,212,K[2],opening*.35+blast*.41,.67);
    if(!opening)return;
    for(let i=0;i<29;i++){
      const a=i*PI*2/29+.14, dx=cos(a),dy=sin(a);
      const r=opening*(54+120*hash2(1,i,82)+blast*86);
      const width=1+7*hash2(2,i,82);
      dim(.07+.18*blast,()=>polygon([[0,0],[dx*r+dy*width,dy*r*.81-dx*width],
        [dx*(r+12),dy*(r+12)*.81],[dx*r-dy*width,dy*r*.81+dx*width]],K[3]));
    }
    if(t<.45 || t>2.78)return;
    for(let i=0;i<(win>0?112:42);i++) {
      const h=k=>hash2(k,i,713), f=t-.46-h(0)*.32;
      const u=f/(.61+1.42*h(1));
      if(u<0||u>1)continue;
      const speed=162+339*h(2), angle=h(3)*PI*2;
      const r=f*speed/(1+.77*f), x=cos(angle)*r, y=sin(angle)*r*.62+f*f*118;
      const s=sin(PI*u)**.48, a=angle+f*(5+h(4)*7);
      const col=i%6===1 && win>0?jade:K;
      if(i%6===0)glint(x,y,s*6,col);
      else if(i%3===0){
        const w=cos(a)*s*4,v=sin(a)*s*4;
        polygon([[x-w,y-v],[x+v*.52,y-w*.52],[x+w,y+v],[x-v*.52,y+w*.52]],col[2]);
        line(x-w,y-v,x+w,y+v,col[3]);
      }else if(u<.28)streak(x,y,x*.85,y*.85,1.5*s,col);
      else dot(x,y,col[u<.65?4:2]);
    }
  }
  function record(A,g,t,win,K) {
    // The three sockets are a map of the board. A tied or unplayed pot
    // stays empty even if the game finished on deck exhaustion.
    const a=fly(t,.62,.87);
    if(a<=0)return;
    g.save();g.globalAlpha*=a;g.translate(0,round(8*(1-a)));
    for(const [i,col] of [K[0],K[2],K[1],'#1a1017'].entries()){
      const w=138-i,top=30+i,bot=94-i;
      polygon([[-w,top],[w,top],[w,bot-14],[w-19,bot],[-w+19,bot],[-w,bot-14]],col);
    }
    for(let s=0;s<2;s++){
      const x=s?96:-96;
      const hue=s?'#ff9882':'#ffdc97';
      if(A.watch || s && A.opponent) {
        const title=A.watch?A.teams[s].toUpperCase():A.opponent.replace(/^THE /,'');
        const lines=uiWrapLines(title,74);
        lines.slice(0,2).forEach((line,i)=>center(line,x,51+i*10-(lines.length>1?4:0),hue));
      } else center(s?'THEM':'YOU',x,51,hue);
      const T=bigText(String(F.wins(A.s,s)),2,hue,{outline:INK});
      drawT(g,T,x-round(T.tw/2),59);
    }
    for(const p of A.s.pots){
      const x=39*(p.i-1), y=58, open=p.owner===null;
      const shade=open?C.ink:p.owner?iron:gold;
      oval(x,y,14,14,'#090710');
      oval(x,y,13,13,shade[2],1);
      if(open)rect(x-4,y,9,1,shade[3]);
      else {
        const pop=bump(t,.72+p.i*.075,.95+p.i*.075);
        fx.trophy(x,y,.56+.135*pop,!p.owner);
        if(pop>0)glint(x+7,y-6,7*pop,shade);
      }
      center(F.name(p.i).toUpperCase(),x,85,open?'#927775':shade[3]);
    }
    g.restore();
  }
  function result(A,rematch,board,exit,info={}) {
    const t=B.calm?9:max(0,Proto.t-A.doneAt), win=A.finishTone, s=A.s;
    const g=UI.g, x=round(W/2),y=round(H/2),z=min(1,(H-10)/288,(W-12)/486);
    const K=win>0?gold:win<0?iron:C.bone, R=win>0?ruby:navy;
    const word=s.winner===null?'DRAW':A.watch?A.teams[s.winner].toUpperCase()+' WINS':win>0?'VICTORY':'DEFEAT';
    const reveal=ease(t,0,.44);
    g.save();g.globalAlpha*=reveal*.81;
    g.fillStyle=win<0?'#040611':'#0e060b';g.fillRect(0,0,W,H);g.restore();
    const draw=q=>{
      q.save();q.translate(x,y);q.scale(z,z);
      q.save();q.translate(0,-65);
      radiance(t,win,K);
      if(win>0) {
        fireworks(t);
        q.translate(0,round(6*bump(t,.49,.617)-3*bump(t,.617,.816)));
      }
      // Open the wings with the seal strike, then catch up to the text.
      const wingTime=win>0?t-.15*(1-seg(t,.44,1.04)):t;
      for(const m of sides) {
        q.save();q.scale(m,1);
        wing(q,wingTime,K,win>0?jade:navy,win);
        if(win>0)laurel(t);
        q.restore();
      }
      crest(q,t,win,K,win>0?jade:win<0?ruby:navy);
      q.restore();
      banner(q,t,K,R,win);
      q.restore();
      if(!B.calm)gather(A,t,x,y-65*z,z,K);
    };
    if(B.calm){TPBrush.use(g);draw(g);}else fx.pixels(draw);
    g.save();g.translate(x,y);g.scale(z,z);
    inscription(g,word,t,win);
    record(A,g,t,win,K);
    g.restore();
    if(t<.78)return;
    const btns=[['rematch',info.play||'REMATCH',rematch],['board','BOARD',board],['exit',info.back||'DECKS',exit]];
    g.save();g.globalAlpha*=fly(t,.78,.97);
    if(info.note){
      const w=Math.min(W-14,uiTextW(info.note)+24);
      g.fillStyle='#170e0bf5';g.fillRect(x-w/2,y-139*z,w,17);
      center(info.note,x,y-127*z,'#ffe7a3');
    }
    btns.forEach(([id,label,click],i)=>{
      U.btn(x+(i-1)*106-52,y+104*z,104,Stage.touch?30:26,label,{id,click,hot:i===0});
    });
    g.restore();
  }
  const Stage=U.Stage;
  return {schedule,score,claims,locked,result,age,tally};
})();
