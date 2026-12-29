'use strict';
// Three Fields. Small details on the table use the same logical pixels as
// card frames. Keep them off the printed faces and out of the rules model.
const TPFieldTable=(()=>{
  const U=TPUI, F=TPFields;
  const {round,min,max,sin,PI,abs,hypot}=Math;
  const {rect,dot,line,polygon}=TPFieldPixel;
  const sides=[-1,1], ink='#110b12', ivory='#fff1ce';
  const metal=['#412117','#906039','#db9f50','#ffdb8b','#fff3c0'];
  const green=['#0a2823','#255941','#51b585','#a6f2b7','#e6ffe4'];
  const red=['#390e1b','#76212b','#df6050','#ff9a6c','#ffe5bc'];
  const frost=['#131e34','#324666','#54acce','#a5e9ff','#f5ffff'];
  const cold=['#211a1a','#62504a','#b1a293','#d8c9ab',ivory];
  const violet=['#25182d','#623877','#bf68bf','#f393eb','#ffe7f2'];
  const mid=(s,x,y,c)=>uiText(s,round(x),round(y),{align:'center',color:c});
  function type(word,x,y,color=ivory) {
    const T=bigText(word,1,color,{outline:ink});
    drawT(UI.g,T,round(x-T.tw/2),round(y-T.th/2));
  }

  // Flat steps on the two ends keep even an 11px badge legible.
  function bevel(x,y,w,h,k,col){
    rect(x,y+k,w,h-2*k,col);
    for(let j=0;j<k;j++){
      rect(x+k-j,y+j,w-2*(k-j),1,col);
      rect(x+k-j,y+h-j-1,w-2*(k-j),1,col);
    }
  }
  function inset(x,y,w,h,rim,fill,cut=3) {
    bevel(x,y+1,w,h,cut,'#07070b96');
    bevel(x,y,w,h,cut,ink);
    bevel(x+1,y+1,w-2,h-2,cut-1,rim);
    bevel(x+2,y+2,w-4,h-4,max(0,cut-2),fill);
  }
  function stud(x,y,K=metal,r=3){
    for(let j=-r;j<=r;j++){
      const s=r-abs(j);
      rect(x-s,y+j,2*s+1,1,ink);
      if(s)rect(x-s+1,y+j,2*s-1,1,K[j<0?3:j>0?1:2]);
    }
    dot(x-1,y-1,K[4]);
  }
  function fillet(x,y,r,width,K) {
    if(width-r<8)return;
    for(const m of sides){
      rect(x+(m<0?-width:r),y,width-r,1,K[1]);
      rect(x+(m<0?-width:r),y-1,width-r,1,K[2]);
      stud(x+m*(width+2),y-1,K);
    }
  }

  // A copper bowl of stakes, with an open mouth and a ridge of chips.
  // The closed, jeweled trophy only appears when the pot has been won.
  const pot=[
    '.........kkk.........',
    '.....kk.kwwyk.kk.....',
    '....kywkgygkgkwwk....',
    '...kyyggkwykwygggk...',
    '.kkkkkkkkkkkkkkkkkkk.',
    'kwgywwwyyyygggggygygk',
    'kgkgyggggooooooogkgok',
    'kykkbbbbbbbbbbbbbkkgk',
    'kgykywwyygggggookgyok',
    '.kkkywygggogggookkkk.',
    '....kgyggoboggook....',
    '....kgygbgygbgobk....',
    '.....kgggobogobk.....',
    '......kogggoobk......',
    '.......kkbbkkk.......',
    '......kgyyyggbk......',
    '......kkkkkkkkk......'
  ];
  const potInk={k:'#211614',b:'#60311a',o:'#a8591e',g:'#df8b2e',y:'#ffca60',w:'#fff1ba'};
  // A low-contrast impression of the dealer's three pots woven into
  // the vacant slots. The same small stamp is shared by all 18 seats.
  let weave;
  function seats(L) {
    if(!weave) {
      weave=document.createElement('canvas');
      weave.width=25;weave.height=34;
      const g=weave.getContext('2d');
      for(const dy of [1,0]){
        g.fillStyle=dy?'#c3db8b20':'#06140e66';
        for(const [x,y] of [[12,10],[8,17],[16,17]]) {
          g.fillRect(x-2,y+dy,5,1);
          g.fillRect(x-1,y+1+dy,3,1);
          g.fillRect(x-2,y+2+dy,5,3);
          g.fillRect(x-1,y+5+dy,3,1);
        }
        for(const m of sides)for(const n of sides){
          for(let i=0;i<=10;i++)g.fillRect(12+i*m,16+dy+n*(14-round(i*1.3)),1,1);
        }
      }
    }
    const g=UI.g;
    for(let p=0;p<3;p++)for(let w=0;w<2;w++)for(let i=0;i<3;i++){
      const [x,y]=L.slot(p,w,i);
      g.drawImage(weave,round(x+U.CW*L.z/2)-12,round(y+U.CH*L.z/2)-16);
    }
  }
  let casting;
  function bowl(x,y){
    if(!casting) {
      casting=document.createElement('canvas');
      casting.width=21;casting.height=17;
      const q=casting.getContext('2d');
      pot.forEach((row,j)=>{for(let i=0;i<row.length;i++){
        if(row[i]==='.')continue;
        q.fillStyle=potInk[row[i]];q.fillRect(i,j,1,1);
      }});
    }
    const g=UI.g;
    g.save();g.imageSmoothingEnabled=false;
    g.drawImage(casting,round(x)-10,round(y)-8);
    // The house pile is part of the casting. Fit the chosen chips over
    // that ridge without crowding the HP plates or the pot name.
    if(TPFeel.SETS[TP.save.chips]) {
      g.translate(round(x),round(y)-5);g.scale(.75,.55);
      TPFeel.chipAt(-5,0,0);TPFeel.chipAt(5,0,2);TPFeel.chipAt(0,-3,1);
    }
    g.restore();
  }
  function neutral(L,p,cx,cy) {
    const x=round(cx),y=round(cy),word=F.name(p.i).toUpperCase();
    const w=bigText(word,1,ivory).tw;
    const tall=L.gapMid>=95;
    if(tall) {
      const radius=min(39,round(L.pw*.3));
      fillet(x,y-6,13,radius,metal);
      bowl(x,y-6);
      type(word,x,y+11);
    }else{
      bowl(x-round(w/2)-4,y);
      type(word,x+13,y);
    }
  }

  // Ten discrete enamel notches under the number. The fifth gap makes
  // the two halves easy to count even when playing on a narrow screen.
  function plaque(p,seat,x,y,w,lead) {
    const hp=p.hp[seat], hot=hp<=3, K=seat?red:green;
    const accent=hot?red[3]:lead?metal[3]:'#dbc99e';
    inset(x,y,w,18,lead?'#ca9452':'#655044',hot?'#30151a':'#20171b');
    rect(x+4,y+2,w-8,1,lead?'#73452c':'#463033');
    rect(x+3,y+3,1,9,K[2]);
    uiText(seat?'THEM':'YOU',x+8,y+11,{color:accent});
    U.num(UI.g,hp,x+w-18,y+2,1,U.fieldStat(hp,F.MAX,true),{align:'right'});
    uiText('HP',x+w-16,y+11,{color:hot?red[3]:'#d2bfac'});
    const span=(w-11)/F.MAX;
    for(let i=0;i<F.MAX;i++) {
      const left=round(i*span),right=round((i+1)*span);
      const X=x+5+left+(i>=F.MAX/2?1:0), size=right-left-1;
      rect(X,y+14,size,2,i<hp?K[1]:'#110c11');
      rect(X,y+14,size,1,i<hp?K[3]:'#4a3734');
    }
  }
  function health(A,p,lead,fold,locked) {
    const {L}=A, x=round(A.pot(p.i).x),small=L.pw<124, top=round(L.m0)+4;
    const width=small?62:68, y=round(L.m1)-23, gap=small?1:3, button=small?38:41;
    const left=x-round((width+(fold?gap+button:0))/2);
    const ahead=w=>locked?p.owner===w:lead===w;
    plaque(p,1,x-42,top,84,ahead(1));
    plaque(p,0,left,y,width,ahead(0));
    if(!fold)return;
    const bx=left+width+gap, on=U.over(bx,y,button,18);
    const drop=on && U.Press && !U.Press.moved?1:0;
    inset(bx,y+drop,button,18,on?red[3]:'#796045',on?'#68212a':'#2c191a');
    mid('FOLD',bx+button/2,y+12+drop,on?ivory:'#efb498');
    U.tap(bx,y,button,18,'fold'+p.i,()=>{A.modal=fold;},{pad:1,press:true});
  }

  function tag(word,x,y,col) {
    const w=uiTextW(word)+10;
    x=round(x); y=round(y);
    const danger=col===U.BAD || word==='DIES';
    const bg=danger?'#39121b':col===U.GOOD?'#0c2f25':'#22191e';
    const tint=danger?'#ad4a38':col===U.GOOD?'#3b9164':'#a67347';
    inset(x-round(w/2),y-7,w,14,tint,bg);
    mid(word,x,y+3,col);
  }

  function prompt(L,word,x,y,hot,danger=false) {
    const K=danger?red:metal;
    const large=bigText(word,1,ivory).tw<=L.pw-19;
    const inkWidth=large?bigText(word,1,ivory).tw:uiTextW(word);
    const lines=inkWidth>L.pw-14 && !large?uiWrapLines(word,L.pw-13):null;
    const w=min(L.pw-4,inkWidth+19), left=round(x-w/2);
    x=round(x);y=round(y);
    inset(left,y-10,w,20,hot?K[3]:K[1],danger?'#45121e':hot?'#4b2b16':'#221619',5);
    rect(left+6,y-8,w-12,1,hot?K[2]:K[0]);
    rect(left+6,y+7,w-12,1,K[1]);
    const color=hot?ivory:danger?red[3]:metal[3];
    if(large)type(word,x,y,color);
    else if(lines)lines.forEach((s,i)=>mid(s,x,y-1+i*9,color));
    else mid(word,x,y+3,color);
    if(w+17<L.pw)for(const m of sides)stud(x+m*(w/2+1),y,K,4);
  }

  function brackets(x,y,w,h,c,d,reach) {
    for(const m of sides)for(const n of sides){
      const X=round(x+(m>0?w:0)+m*reach),Y=round(y+(n>0?h:0)+n*reach);
      rect(m<0?X:X-8,n<0?Y:Y-2,8,2,c);
      rect(m<0?X:X-2,n<0?Y:Y-8,2,8,c);
      rect(m<0?X+2:X-4,n<0?Y+2:Y-4,2,2,d);
    }
  }
  function destination(A,p,a,active,word) {
    const L=A.L, x=round(L.px(p.i)+L.pw/2), y=round(L.mid), hit=a.t==='hit';
    const step=active && !TPFeel.calm?1-TPBrush.seg(Proto.t-A.aimAt,0,.148):0;
    const K=a.t==='move'?green:metal;
    if(!hit) {
      const box=A.rect(p.i,0,p.rows[0].length);
      const X=round(box.x),Y=round(box.y),w=round(box.w),h=round(box.h);
      bevel(X+1,Y+1,w-2,h-2,4,active?'#9561278a':'#6f592a57');
      const dx=X+round(w/2),dy=Y+round(h/2);
      if(active){
        const g=UI.g;
        const halo=g.createRadialGradient(dx,dy,1,dx,dy,w*.56);
        halo.addColorStop(0,'#ffdc897f');halo.addColorStop(1,'#ffc35c00');
        bevel(X+2,Y+2,w-4,h-4,3,halo);
        for(const m of sides)for(const n of sides) {
          const r=round((w-14)/2);
          dot(dx+m*r,dy+6*n,K[3]);dot(dx+m*r,dy+9*n,K[3]);
        }
      }
      const col=active?K[4]:K[2];
      brackets(X+1,Y+1,w-2,h-2,col,K[2],3*step);
      stud(dx,dy,K,active?8:6);
      if(active) {
        rect(dx-4,dy,9,1,ivory);rect(dx,dy-4,1,9,ivory);
        dot(dx,dy,'white');
      }
    }
    const closing=hit && L.gapMid>=94 && (word==='TAKE POT' || word==='WIN MATCH');
    if(closing)bowl(x,y-11);
    prompt(L,word,x,y+(closing?10:0),active,word==='NO ALLY');
  }

  // The readied edge faces the player. One unobtrusive badge replaces
  // a strip of text across the illustration. Both wards have their own socket.
  function readyAt(b,kind,raised) {
    const x=round(b.x),y=round(b.y+U.CH*b.s/2)-(raised?14:4);
    const K=kind==='use'?violet:green;
    inset(x-8,y-6,17,13,K[2],K[0],4);
    if(kind==='attack'){
      for(const m of sides){
        line(x-4*m,y-4,x+3*m,y+3,K[4],1);
        line(x-4*m,y-3,x+1*m,y+2,K[3]);
        rect(x-4*m-(m===-1?1:0),y-4,2,2,ivory);
        line(x+m,y+3,x+3*m,y+1,metal[3]);
        dot(x+4*m,y+4,metal[4]);
      }
    }else if(kind==='move'){
      for(const X of [x-4,x+1]){
        line(X,y-3,X+3,y,K[4],2);line(X+3,y,X,y+3,K[3],2);
      }
    }else stud(x,y,K,5);
  }
  function ward(x,y,magic){
    const K=magic?frost:metal;
    for(const [i,c] of [ink,K[3],K[0],K[1]].entries()){
      const w=6-i,h=6-i;
      polygon([[x-w,y-h],[x+w+1,y-h],[x+w,y+1],[x,y+h],[x-w,y+1]],c);
    }
    if(magic) {
      rect(x-2,y-2,5,1,K[4]);rect(x,y-4,1,6,K[4]);
      dot(x+4,y-6,K[4]);
    }else {
      rect(x,y-4,1,7,K[3]);rect(x-2,y-3,2,3,K[2]);
    }
  }
  // The ice rim follows the same eight panes that break on impact. Leave
  // the portrait open and tuck the shoulders below the two stat badges.
  function barrier(b) {
    const g=UI.g,s=b.s,shoulder=s<.9?-9:-12;
    const local=b.r||b.h||b.q;
    const x=local?0:round(b.x),y=local?0:round(b.y);
    if(local) {
      g.save();
      g.translate(b.x,b.y-(b.h||0));
      if(b.r)g.rotate(b.r);
      if(b.q)g.scale(1-b.q*.7,1+b.q);
    }
    const rim=[[0,-22],[18,shoulder],[17,5],[11,14],[0,21],[-11,14],[-17,5],[-18,shoulder]];
    const ring=k=>rim.map(([dx,dy])=>[x+round(k*s*dx),y+round(k*s*dy)]);
    const outer=ring(1),inner=ring(.8);
    for(let i=0;i<8;i++) {
      const j=(i+1)%8;
      polygon([outer[i],outer[j],inner[j],inner[i]],i%2?'#33cbff6b':'#8de6ff52');
      line(...outer[i],...outer[j],'#0a345f',3);
    }
    for(let i=0;i<8;i++) {
      const j=(i+1)%8;
      line(...outer[i],...outer[j],i===0||i===7?frost[4]:frost[3]);
      dot(...inner[i],frost[3]);
    }
    // A single glint travels along the glass. No motion in calm mode.
    if(!TPFeel.calm) {
      const phase=(Proto.t*2.4)%8,i=Math.floor(phase),u=phase-i;
      const a=outer[i],z=outer[(i+1)%8];
      const X=round(a[0]+(z[0]-a[0])*u),Y=round(a[1]+(z[1]-a[1])*u);
      rect(X-2,Y,5,1,frost[4]);rect(X,Y-2,1,5,frost[4]);
    }
    if(local)g.restore();
  }
  function status(b,guard,shield) {
    const X=round(b.x-U.CW*b.s/2)+5,Y=round(b.y+U.CH*b.s/2)-5;
    if(guard)ward(X,Y,false);
    if(shield) {
      const stack=guard && U.CW*b.s<39;
      ward(X+(guard && !stack?11:0),Y-(stack?10:0),true);
    }
  }
  function outline(b,bright,aimed,shield,offering,hover) {
    const g=UI.g,w=round(U.CW*b.s),h=round(U.CH*b.s);
    const x=round(b.x-w/2),y=round(b.y-h/2);
    const K=offering?red:bright?metal:shield?frost:green;
    const strong=aimed || offering || bright && hover;
    const c=strong?K[3]:K[2];
    g.save();
    g.shadowBlur=strong?10:6;g.shadowColor=c;
    bevel(x-1,y-1,w+2,h+2,5,c);
    g.restore();
    if(strong)brackets(x-1,y-1,w+2,h+2,K[4],K[2],0);
  }
  // Interleave links along a bowed line. Its head stops at the card rim
  // so the printed HP and predicted damage stay uncovered.
  function aim(A,from,to,attack) {
    const g=UI.g,dx=to.x-from.x,dy=to.y-from.y, distance=hypot(dx,dy);
    if(distance<13)return;
    const vx=dx/distance,vy=dy/distance;
    const reach=attack?min((U.CW*A.L.z/2)/max(.001,abs(vx)),(U.CH*A.L.z/2)/max(.001,abs(vy)))+2:2;
    const length=distance-reach;
    if(length<10)return;
    const bend=min(24,length*.125)*(from.x<W*.46?1:-1);
    const K=!A.aim?cold:A.aim.t==='move'?green:metal;
    const point=u=>{
      const bias=sin(u*PI)*bend;
      return [round(from.x+vx*length*u-vy*bias),round(from.y+vy*length*u+vx*bias)];
    };
    const n=max(3,round(length/8)), steps=[];
    for(let j=0;j<=n;j++)steps.push(point(j/n));
    for(let i=1;i<steps.length;i++)line(...steps[i-1],...steps[i],ink,4);
    for(let i=1;i<steps.length;i++)line(...steps[i-1],...steps[i],K[2],2);
    const run=TPFeel.calm?0:Proto.t*2.7%1;
    for(let i=1;i<n;i++)stud(...point((i+run)/n),K,2);
    const [x,y]=steps[n], [a,b]=steps[n-1];
    g.save();g.translate(x,y);g.rotate(Math.atan2(y-b,x-a));
    polygon([[2,0],[-12,-8],[-9,0],[-12,8]],ink);
    polygon([[0,0],[-10,-6],[-7,0],[-10,6]],K[2]);
    polygon([[0,0],[-10,-6],[-7,0]],K[4]);
    g.restore();
  }
  // Two inlaid panels, with a fixed seam so a change in the turn number
  // never moves the action. Pressing sinks only the face into the mount.
  function action(x,y,w,h,word,{off,hot,side,click}) {
    const over=!off && U.over(x,y,w,h);
    const lit=over || hot && !off;
    const down=over && U.Press && !U.Press.moved?2:0;
    const K=off?['#181217','#261d21','#413132','#66504a','#937969']:lit?green:metal;
    const t=round(y)+down, split=round(x+w)-49, cx=round((x+split)/2);
    const g=UI.g;
    if(!off)U.tap(x,y,w,h,'end',click,{press:true});
    x=round(x);w=round(w);
    bevel(x+1,y+3,w-2,h,5,ink);
    const face=g.createLinearGradient(x,t,x,t+h);
    face.addColorStop(0,off?'#372c2c':lit?'#387254':'#70472a');
    face.addColorStop(.47,off?'#2b2024':lit?'#214630':'#4e2e20');
    face.addColorStop(.5,off?'#20181b':lit?'#193d30':'#352021');
    face.addColorStop(1,off?'#20181b':lit?'#0a221f':'#1f131a');
    inset(x,t,w,h,K[2],face,5);
    rect(x+5,t+1,w-10,1,K[3]);
    rect(x+6,t+2,w-12,1,K[1]);
    rect(x+5,t+h-3,w-10,1,K[1]);
    inset(split,t+3,x+w-split-3,h-6,K[1],lit?'#0a211b':'#1b1016',3);
    mid(side,(split+x+w-3)/2,t+14,K[4]);
    type(word,cx+4,t+12,off?K[4]:ivory);
    for(const X of [x+7,x+11]){
      line(X,t+8,X+3,t+11,K[3],2);
      line(X+3,t+11,X,t+14,K[2],2);
    }
  }
  return {seats,health,neutral,tag,prompt,destination,readyAt,barrier,status,outline,aim,inset,action};
})();
