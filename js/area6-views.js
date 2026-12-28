'use strict';
// Five older faces, with the coat, scarf and field glasses doing most of
// the work of recognition. All coordinates are in the dunetop field.
function a6BenchPortrait(scene,q,t) {
  const {px}=A4S, box=(x,y,w,h,c)=>px(q,x,y,w,h,c);
  const dark='#201e30', shoe='#433142', skin='#edab76', shadow='#a85949', gold='#ffd083';
  const cloth=[
    ['#211e3c','#493968','#786195','#cb9ba3'],
    ['#1c2a32','#334d48','#51765b','#a7ae68'],
    ['#252440','#3b4070','#63679d','#e4b27c'],
    ['#472a3b','#8d4751','#bc6b61','#f5bb83'],
    ['#302433','#483440','#6e4b4b','#ad8165']
  ];
  const names=['oldSimon','oldTess','oldCel','oldSophie','oldAsh'];
  const n=scene.lineAt(t), talk=n?.L.who;
  const up=(id,d=0,dt=0.7)=>scene.up(t,scene.sAt(id,d),dt);
  const beat=(id,to)=>scene.ev(t,scene.sAt(id),scene.eAt(to),0.38,0.5);
  const lean=up('page')-up('again'), closer=up('there',-1.12,0.91);
  const laugh=beat('egg','egg'), turning=beat('page','here');
  const line=(x,y,X,Y,w,c)=>{
    const steps=Math.max(1,Math.ceil(Math.hypot(X-x,Y-y)));
    for(let j=0;j<=steps;j++)box(lerp(x,X,j/steps),lerp(y,Y,j/steps),w,w,c);
  };
  // Tip of the coat under Tess, twitching when Simon tries to pull it free.
  box(49,222,19,5,cloth[0][0]);box(53,222,12,3,cloth[0][2]);
  line(54,224,56+2*Math.sin(7*t)*beat('boot','coat'),232,3,cloth[0][1]);
  for(const [i,name] of names.entries()){
    const [ink,mid,lit,trim]=cloth[i], p=scene.P[name];
    const speaking=talk===name, breath=Math.sin(t*2.15+i*1.49);
    const height=[0,1,-2,3,0][i], tan=i===1?'#be7b53':skin;
    const turns=[up('post')-up('early'),-beat('early','light'),-2*beat('breakfast','count'),lean,-lean];
    const dx=turns[i]+(speaking?0.55:0)*(i<3?1:-1);
    const laughY=laugh*Math.sin(12*t+i);
    const Y=height+(i===4?1.7*lean:0)-0.5*breath+0.76*laughY;
    const x=p.x,y=p.y;
    q.save();q.translate(Math.round(x),Math.round(y));
    // Boots, knees, the two sides of the coat.
    for(const d of [-1,1]){
      const swing=i===3?1.5*Math.sin(t*2.6):i===1&&d<0?2*beat('coat','wind'):0;
      line(3*d-2,-9,4*d-2+swing,3,5,ink);
      line(3*d,-7,4*d+swing,3,2,mid);
      box(4*d-3+swing,4,7,4,dark);
      box(4*d-2+swing,4,5,2,shoe);
      box(4*d-1+swing,4,3,1,trim);
    }
    for(let j=0;j<19-height;j++){
      const w=Math.round(Math.min(7,4+j*1.35)-(j>6&&j<13?1:0));
      const cx=Math.round(dx*(1-j/19)),yy=-25+height+j;
      box(cx-w,yy,w*2+1,1,ink);box(cx-w+1,yy,2*w-2,1,mid);
      box(cx+1,yy,w-1,1,lit);box(cx+1,yy,1,1,j%4===2?gold:ink);
      if(j>12)box(cx-w+1,yy,w+1,1,j===16?trim:ink);
    }
    // The lantern stays dark. Tess uses her bow for a walking stick.
    if(i===2){
      box(-7,-17,14,3,'#ba854e');box(-7,-18,14,2,'#e5bd88');
      for(let j=-6;j<=6;j+=3)box(j,-15,1,2,gold);
      box(-7,-8,8,12,ink);box(-6,-6,6,8,'#70647a');box(-5,-6,1,7,'#c39571');
      box(-7,-7,8,1,gold);box(-7,2,8,1,trim);
    }else if(i===1){
      for(let j=0;j<32;j++){
        box(6+3*Math.sin(j/10),j-24,2,1,j%6?shoe:gold);
        box(6,j-24,1,1,'#d4b582');
      }
      for(const a of [-4,1]){box(a,-17,4,7,dark);box(a+1,-16,2,4,'#84908b');box(a,-11,4,1,gold);}
    }else if(i===0){
      box(-7,-17,2,25,shoe);box(-8,-18,6,2,gold);box(-7,-16,2,2,'#a06545');
      line(-5,-22,3,-13,1,trim);
    }else if(i===4){
      const blow=1.6*Math.sin(t*2.2);
      line(4,-24,12,-17+blow,5,'#922e3a');line(8,-21,15,-16+blow,2,'#db5545');
      for(let j=0;j<3;j++)box(12+j*2,-16+blow,1,2,gold);
    }
    const wave=i===0?beat('why','why')+beat('light','moon'):i===1?beat('early','early'):0;
    for(const d of [-1,1]){
      const reach=i===4 ? closer*(1-up('again')) : i===2 ? beat('breakfast','count') : 0;
      const hx=d>0?2+7*wave:-5-4*reach, hy=-13-7*wave*(d>0)+(i===3?2*turning:0);
      line(5*d-1,-22+height,7*d-2,-15,4,ink);
      line(7*d-2,-15,hx,hy,4,mid);
      line(7*d,-15,hx,hy,1,lit);
      box(hx,hy,3,3,shadow);box(hx,hy,3,2,tan);
    }
    const turn=talk?Math.sign(names.indexOf(talk)-i):0;
    const face=speaking||!turn?(i===2&&t<scene.sAt('again')||i>2?-1:1):turn;
    q.save();q.translate(Math.round(dx),Math.round(Y));
    const grey=['#d7cede','#b7b6ab','#d6c8bf','#e0c2ad','#e4dade'][i];
    const deep=['#82759b','#79787e','#9a878d','#aa7979','#87788e'][i];
    if(i===2||i===3){
      box(-7,-34,14,12,deep);
      box(-7,-33,3,10,grey);box(4,-34,3,12,grey);
      box(-5,-39,8,6,deep);box(-4,-39,6,4,grey);
      if(i===3){box(-6,-36,5,3,'#cd6953');box(-4,-38,2,6,gold);}
    }
    for(let j=0;j<14;j++){
      const w=[3,5,6,7,7,7,7,7,6,6,6,5,4,2][j];
      box(-w,j-37,2*w,1,dark);box(-w+1,j-37,2*w-2,1,j<7?deep:shadow);
      if(j>3&&j<13)box(-w+2+face,j-37,2*w-4,1,tan);
      if(j<5){box(-w+1,j-37,w*2-2,1,grey);box(0,j-37,w,1,'#fff1cd');}
    }
    for(let j=-5;j<=5;j+=2){
      const len=1+Math.abs(j*3+i)%4;
      if(i===4||i===1)line(j,-34,j-2,-36-len,2,grey);
      if(i===4||i===3||Math.abs(j)>=4)box(j,-34,2,len,grey);
    }
    const blink=(t+i*0.47)%3.7<0.13||laugh>0.75;
    for(const a of [-3,2]){
      const X=a+face;
      if(i===3){
        box(X-2,-31,5,5,shoe);box(X-1,-30,3,3,'#ffdda6');box(X-1,-30,1,1,'#fffadc');
      }else{box(X-1,-31,3,1,deep);box(X-2,-27,2,1,shadow);}
      box(X,-29,blink?2:1,blink?1:2,dark);
    }
    if(i===0){
      for(let j=0;j<6;j++)box(-4+j*0.6,-26+j,9-j*1.4,1,j<3?grey:deep);
      box(-5,-25,3,2,grey);
    }
    box(face-1,-26,3,speaking&&n.n<n.L.text.length&&Math.sin(18*t)>0?2:1,shoe);
    if(i===4){
      box(-7,-24,14,4,'#912739');box(-6,-24,13,2,'#d95344');
      for(let j=-5;j<6;j+=4)box(j,-23,1,2,'#f0b875');
    }
    q.restore();
    if(i===3){
      const show=up('proof')-up('again'), y=-9-6*show;
      box(-7,y,16,6,'#7a4836');
      for(const d of [-1,1]){
        const x=d<0?-6:2;
        box(x,y-1,6,6,'#ffe4ae');
        for(let j=0;j<3;j++)box(x+1,y+j*2,3+j%2,1,'#b07856');
      }
      const page=Math.sin(Math.PI*((t*1.12)%1))*turning;
      if(page>0.1)line(1,y,1+6*Math.cos(Math.PI*((t*1.12)%1)),y-7*page,2,'#fff8d6');
      box(7+closer,y+3,3,2,tan);
    }
    q.restore();
  }
}
// The window from the mountain, seen twice at the last fire. Keep the same
// valley for both looks. Only the light, clouds and the flight home move.
function a6Window(scene, t) {
  const from = scene.sAt('remember', -0.3), back = scene.sAt('home', -0.3);
  const first = scene.ev(t, from, scene.sAt('turn', -0.6), 0.65, 0.6);
  const second = scene.ev(t, back, scene.sAt('miss', -0.65), 0.7, 0.65);
  const fade = Math.max(first, second);
  if (!(fade > 0)) return;
  const { px } = A4S, make = () => {
    const c = document.createElement('canvas');
    c.width = AW; c.height = AH; return c;
  };
  const still = scene.mem.valley ||= make(), frame = scene.mem.memory ||= make();
  const q = frame.getContext('2d');
  if (!scene.mem.painted) {
    const b = still.getContext('2d'), sky = b.createLinearGradient(0, 0, 0, 240);
    sky.addColorStop(0,'#0c1029'); sky.addColorStop(0.5,'#484575'); sky.addColorStop(1,'#ee926f');
    b.fillStyle = sky; b.fillRect(0, 0, AW, AH);
    for (let i=0; i<155; i++) px(b, i*113%637, i*i*41%135, 1+i%2, 1, i%5 ? '#807fa9' : '#ffedcd');
    const ridge = (x,i) => 82 + 42*i + 50*Math.sin(x/172) + 12*Math.sin(x/38+i*5) +
      8*Math.sin(x/14+i) + 3*Math.sin(x/3.1);
    for (let i=0;i<4;i++) for (let x=0;x<AW;x+=2) {
      const y=ridge(x,i);
      px(b,x,y,2,AH-y,['#58527d','#3b3c65','#292b50','#181d36'][i]);
      if (i===0) px(b,x,y,2,2+4*Math.sin(x/11), '#9188aa');
    }
    // The lane runs behind the garden gate and up the hill.
    for(let j=0;j<170;j++) px(b,302+Math.sin(j/19)*j*0.4,190+j,6+j*0.18,1,'#45405c');
    function house(x,y,w,home) {
      const h=Math.round(w*0.54);
      px(b,x-w/2,y-h,w,h,home?'#67516a':'#403751');
      px(b,x-w/2,y-h,w*0.24,h,'#332c49');
      px(b,x+w/4,y-h*1.8,w/9,h,'#211f38');
      for(let j=0;j<h;j++) {
        px(b,x-j,y-2*h+j,2*j+1,1,'#27223c');
        px(b,x-j,y-2*h+j,Math.max(2,j*0.6),1,'#705276');
      }
      if (!home && x%3) px(b,x,y-h+2,2,3,x%2?'#c58a75':'#ffeaaa');
    }
    for(let i=0;i<48;i++) {
      const x=18+i*83%612,y=174+i*51%73;
      if(Math.abs(x-324)>79)house(x,y,7+(i*13%16),false);
    }
    house(326,223,48,true);
    for(let x=258;x<=388;x+=7) if(x<294||x>313)px(b,x,226,3,9,'#100f24');
    for(const x of [292,312])px(b,x,222,4,15,'#15142c');
    for(let i=0;i<75;i++){
      const x=i*171%645, y=246+Math.sin(x/69)*8+Math.cos(x/13)*7;
      const h=12+Math.abs(x-310)*0.32;
      for(let j=0;j<h;j+=2){
        const r=1+j*0.19+(j%14)*0.32;
        px(b,x-r,y-h+j,r*2,3,i%3?'#0e1024':'#191932');
      }
    }
    scene.mem.painted = true;
  }
  q.drawImage(still,0,0);
  const age=t-(second ? scene.sAt('again') : scene.sAt('signal'));
  // Cover the pane three separate times. The second time we see the
  // answering ember come down into the yard, a little short of the door.
  const shut = age>=0 && age<1.95 ? Math.min(1,2*Math.sin(Math.PI*age/0.65)**4) : 0;
  const glow = (x,y,r,a) => {
    const grad=q.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,'#ffcf76'); grad.addColorStop(1,'rgba(255,121,29,0)');
    q.save(); q.globalAlpha=a; q.fillStyle=grad; q.fillRect(x-r,y-r,2*r,2*r); q.restore();
  };
  glow(328,205,46,0.72*(1-shut));
  px(q,322,198,12,14,'#33253e');
  for (const x of [323,329]) px(q,x,199,4,11,shut>0.65?'#5a4457':'#fff2a1');
  if (second) {
    const u=scene.up(t,scene.sAt('aim',-0.25),1.8);
    if(u>0)for(let i=22;i>=0;i--){
      const v=u-i/160;
      if (v<=0) continue;
      const x=125+178*v+34*Math.sin(v*3.14),y=30+201*v*v;
      if(i===0)glow(x,y,25,0.95);
      px(q,x,y,i<3?3:1,i<4?4:2,i<3?'#fffdd2':i<12?'#ffbd4b':'#d66740');
    }
  }
  for(let i=0;i<4;i++){
    const x=(i*193+t*3)%800-100;
    q.save(); q.globalAlpha=0.055;
    for(let j=0;j<5;j++)px(q,x-50+j*6,149+i*19+j*2,174-j*11,2,'#cebae8');
    q.restore();
  }
  const g=UI.g, z=1+0.13*scene.up(t,second ? back : from,6);
  g.save(); g.globalAlpha=fade; g.imageSmoothingEnabled=false;
  g.drawImage(frame, Math.round(326*(1-z)), Math.round(208*(1-z)), Math.round(AW*z), Math.round(AH*z));
  g.restore();
}
