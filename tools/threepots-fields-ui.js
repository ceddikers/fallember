'use strict';
// Same canvas, pointer handling, music and menus as the Dealer's other tables.
const TPFieldsUI = (() => {
  const F=TPFields, A=TPFieldArena, U=TPUI, C=TPFieldCards;
  const {btn,tap,panel,over,Stage,STILL}=U,{cards}=F;
  const ids=Object.keys(cards).filter(id=>!TP.DEFS[id]?.from)
    .sort((a,b)=>cards[a].cost-cards[b].cost || cards[a].name.localeCompare(cards[b].name));
  const text=(s,x,y,color=CREAM)=>uiText(s,x,y,{align:'center',color});
  const title=(s,x,y,n=2)=>{
    const T=bigText(s,n,HOT[0],{outline:INK,ow:2});
    drawT(UI.g,T,x-T.tw/2,y);
  };
  const button=(id,word,x,y,w,h,click,opts={})=>btn(x,y,w,h,word,{id,click,...opts});
  let selected='Crossroads',view,seats,builder,opening;
  function lobby() {
    builder?.close();builder=null;opening=null;
    A.modal=null;view='ready';TP.song='cards';U.Pointer.off();
    TPFeel.clear();TPGems.clear();TPDeck.clear();C.tooltip(null);
    seats.show();selected=seats.state().mine;
  }
  function opponents(){
    view='opponents';U.Pointer.off();C.tooltip(null);
  }
  function start(choice,watch=false) {
    const {foe,mine,seat,deck}=choice;
    const first=seat==='Random'?+(Math.random()<.5):+(seat==='Opponent');
    const theirs=F.rosters[foe.deck]||F.featured[foe.deck];
    selected=mine;
    U.Pointer.off();C.tooltip(null);
    CardFace.fetch([...deck,...theirs,'l5x']);
    A.start(F.newGame(deck,theirs,first),watch,[mine,foe.deck],foe.name);
    view='game';
    if(watch)A.open(F.redraw(A.s.players[0]));
    else opening=TPFieldOpening.begin(A,choice,{button,feltBox,giltHeading,lobby});
  }
  function editor(name,original,save) {
    view='edit';
    builder=TPFieldBuilder.open({ids,name,original,feltBox,giltHeading,veil,lobby,save});
  }
  // A shallow walnut lip, brass fittings and a recessed patch of table felt.
  // The bevels are in the same logical pixels as the card frames.
  function feltBox(x,y,w,h) {
    const g=UI.g, {rect,oval,line}=TPFieldPixel;
    x=Math.round(x); y=Math.round(y); w=Math.round(w); h=Math.round(h);
    g.save(); g.translate(x,y);
    const frame=(d,col)=>{
      const r=Math.max(2,7-d);
      rect(d+r,d,w-2*(d+r),h-2*d,col);
      rect(d,d+r,w-2*d,h-2*(d+r),col);
      rect(d+2,d+2,w-2*d-4,h-2*d-4,col);
    };
    g.save(); g.translate(2,5); frame(0,'#09060b'); g.restore();
    const wood=g.createLinearGradient(0,0,0,h);
    wood.addColorStop(0,'#85422a');wood.addColorStop(.05,'#452222');
    wood.addColorStop(.55,'#2a1418');wood.addColorStop(1,'#552a20');
    frame(0,'#120b10'); frame(1,'#996734'); frame(2,wood);
    rect(8,1,w-16,1,'#f7cb79');rect(8,3,w-16,1,'#a25735');
    frame(6,'#a77036'); frame(7,'#150d0e');
    const felt=g.createRadialGradient(w*.5,h*.49,0,w*.5,h*.49,w*.54);
    felt.addColorStop(0,'#225a40');felt.addColorStop(.58,'#133627');felt.addColorStop(1,'#08191a');
    frame(9,felt);
    const shade=g.createLinearGradient(0,8,0,h-8);
    shade.addColorStop(0,'rgba(3,7,10,.72)');shade.addColorStop(.42,'rgba(4,7,9,.04)');
    shade.addColorStop(1,'rgba(10,7,13,.68)');
    rect(9,9,w-18,h-18,shade);
    for(let i=11;i<h-10;i+=3)rect(10,i,w-20,1,'rgba(8,12,10,.07)');
    for(const sx of [1,-1])for(const sy of [1,-1]){
      g.save();g.translate(sx>0?0:w,sy>0?0:h);g.scale(sx,sy);
      rect(3,4,14,5,'#41211c');rect(4,3,5,14,'#41211c');
      rect(4,3,12,4,'#d39344');rect(3,4,4,12,'#ad682d');
      line(16,4,4,16,'#592d1e',3);line(15,4,4,15,'#d69747',2);
      line(5,3,15,3,'#ffda8b');line(3,5,3,15,'#f7b960');
      oval(8,8,5,5,'#bc7932');oval(8,8,3,3,'#472017');
      oval(8,8,2,2,'#cf8834');rect(7,7,2,1,'#ffecb0');g.restore();
    }
    g.restore();
  }
  function giltHeading(word,cx,y,space,n=2) {
    const T=bigText(word,n,HOT[0],{outline:INK,ow:2});
    if(T.tw>space-18&&n>1)return giltHeading(word,cx,y,space,n-1);
    const {line,polygon,dot}=TPFieldPixel, mid=Math.round(y+T.th/2);
    for(const s of [-1,1]){
      const x=Math.round(cx+s*(T.tw/2+11)),end=Math.round(cx+s*(space/2-8));
      if((end-x)*s<8)continue;
      line(x,mid+1,end,mid+1,'#0a110e');line(x,mid,end,mid,'#b48547');
      polygon([[x-4,mid],[x,mid-4],[x+4,mid],[x,mid+4]],'#9b582d');
      polygon([[x-3,mid],[x,mid-3],[x+3,mid]],'#ffc771');
      dot(x,mid,'#ffebba');dot(end+s*3,mid,'#d7a054');
    }
    drawT(UI.g,T,Math.round(cx-T.tw/2),Math.round(y));
  }
  function veil() {
    Mouse.hits=[]; U.lists.length=0; U.HOVER=null;
    UI.g.fillStyle='rgba(7,4,8,.67)'; UI.g.fillRect(0,0,W,H);
  }
  function rules() {
    const cx=W/2, y=H/2-135;
    panel(cx-264,y,524,270,{hot:false});
    title('THREE FIELDS',cx,y+10);
    const columns=[
      [['TAKE TWO POTS','Each side has 10 HP and three slots per pot. Clear its defenders, then hit the pot. Take it at 0 HP.'],
       ['PLAY','Start with five cards. Redraw up to two. Arrival triggers on first entry to each pot, even after a fold. Sacrifice an ally if able.'],
       ['SUITS','Both icons count. On first entry, Blade deals 2 to the eligible enemy with the most HP. Cup gives all allies here +1/+1. Stone blocks Blade. Leaf can move.'],
       ['MANA','Draw and refill each turn. First player skips the first draw. Second gets a coin and starts at 2, 3, then 3 mana. Maximum 7.']],
      [['ATTACK','Attack once per turn, starting next turn. Rush can attack cards immediately. Both deal damage together. Damage never lowers Attack.'],
       ['MOVE AND FOLD','Drag a Leaf to move. First move each turn is free, then 1 mana. Crossing triggers on every move. Fold to concede a pot and return survivors to hand.'],
       ['HIGH STAKES','From turn 7, cards already in play gain +3 Attack on your turn. When both reach turn 7 with empty decks, two passes settle open pots by HP.']]
    ];
    columns.forEach((col,i)=>{
      const x=cx-247+253*i;
      let yy=y+47;
      for (const [head,body] of col) {
        uiText(head,x,yy,{color:HOT[1]});
        yy=uiWrap(body,x,yy+12,235,{color:CREAM},10)+10;
      }
    });
    button('close','BACK',cx-57,y+236,114,24,()=>{A.modal=null;},{hot:true});
  }
  // Small enamel counters in the choice tray. These marks belong to the
  // action itself, so card suits remain exclusive to the printed cards.
  function counter(kind,x,y,hot) {
    const {rect,line,polygon,oval}=TPFieldPixel;
    const g=UI.g, bright=hot?'#ffeb9c':'#e2ac60',mint='#82edbf';
    g.save(); g.translate(Math.round(x),Math.round(y));
    oval(0,0,12,12,'#0b070c');oval(0,0,11,11,bright);
    oval(0,0,10,10,hot?'#13483c':'#172029');
    if(kind==='barrier'){
      polygon([[-6,-5],[0,-7],[6,-5],[5,3],[0,7],[-5,3]],'#b6eaff');
      polygon([[-4,-4],[0,-5],[4,-4],[3,2],[0,5],[-3,2]],'#3378b4');
      line(0,-4,0,4,'#8bc5fa');
    }else if(kind==='rally'){
      line(-4,-6,-4,6,bright,2);
      polygon([[-3,-5],[7,-4],[3,-1],[6,1],[-3,2]],'#fa674a');
    }else if(kind==='scout'){
      rect(-6,-4,8,11,bright);rect(-3,-6,9,12,'#23131b');
      rect(-2,-5,7,10,'#f8dfad');rect(0,-2,3,4,'#ac5125');
    }else if(kind==='spark'){
      polygon([[0,-7],[5,-7],[1,-1],[5,-1],[-4,8],[-1,1],[-5,1]],'#ffe18b');
    }else if(kind==='training'){
      polygon([[-6,0],[0,-6],[6,0],[6,3],[0,-2],[-6,3]],bright);
      line(-4,6,0,2,mint,2);line(0,2,4,6,mint,2);
    }else if(kind==='mortar'){
      rect(-6,-5,12,4,bright);rect(-6,0,5,4,'#bc805a');rect(0,0,6,4,'#e6ae73');
    }else if(kind==='bandage'){
      rect(-2,-6,5,13,mint);rect(-6,-2,13,5,mint);
    }else{
      polygon([[0,-3],[3,-6],[6,-5],[7,-1],[0,7],[-7,-1],[-6,-5],[-3,-6]],'#ff615d');
      rect(-5,-4,3,2,'#ffd5af');
    }
    g.restore();
  }
  // Let someone take a draw choice straight to their hand. Pulling it
  // back up or releasing outside the table leaves the choices intact.
  function inHand(d,x,y){
    return x>=0 && x<W && y>=A.L.hy-8 && y<H && y-d.y>31;
  }
  function takeChoice(q,i){
    return {
      deal:q,i,
      start(){
        this.y=U.Press.y;C.tooltip(null);TPFeel.say('tpAlbumLift');
      },
      drop(x,y){
        if(A.s.choice===q && A.mine && Stage.wide && inHand(this,x,y))A.act({t:'choose',i});
      }
    };
  }
  function choice(q) {
    const cx=Math.floor(W/2),cy=Math.floor(H/2),deal=q.type==='deal',items=q.items;
    const tactic=q.type==='discover',step=tactic?58:41;
    const w=deal?538:tactic?446:366,h=deal?Math.min(308,H-8):86+items.length*step;
    const top=cy-Math.floor(h/2);
    const hd={deal:'DRAW A CARD',discover:'CHOOSE A TACTIC',bridge:'MOVE POT HP'}[q.type];
    feltBox(cx-w/2,top,w,h);
    giltHeading(hd,cx,top+(deal?12:16),w-42);
    if(!deal)text('From the '+F.name(q.p).toLowerCase()+' pot',cx,top+50,HOT[1]);
    const pick=i=>A.act({t:'choose',i});
    if (deal) {
      let hover;
      const taking=U.Drag?.deal===q?U.Drag:null;
      const g=UI.g;
      // Allow 43px above the card for a legendary crest and 9px below.
      const y=cy-64;
      items.forEach((id,i)=>{
        const x=cx+(i-(items.length-1)/2)*166, hit=[x-76,y-6,152,202];
        if (over(...hit)) {
          hover={id,x};
          TPFieldPixel.rect(x-74,y-4,148,200,'#f9c76c');
          TPFieldPixel.rect(x-72,y-2,144,196,'#69351a');
        }
        g.save();
        if(taking)g.globalAlpha*=taking.i===i ? .17 : .53;
        C.big({id},x-68,y);g.restore();
        tap(...hit,'pick'+i,()=>pick(i),{pad:0,drag:takeChoice(q,i)});
      });
      C.tooltip(hover,hover?.x-68,y);
      if(taking){
        const {hx,hy,hw}=A.L,ready=inHand(taking,Mouse.x,Mouse.y);
        const {rect,line}=TPFieldPixel,col=ready?'#a9ffca':'#ffd279';
        rect(hx,hy,hw,H-hy,ready?'#18432dc9':'#0a0a10ac');
        line(hx,hy,hx+hw,hy,col,2);
        for(const x of [hx+7,hx+hw-7])line(x,hy,x,hy+8,col,2);
        const z=Math.min(1.95,(H-hy+17)/56);
        const x=clamp(Mouse.x,25*z,W-25*z),Y=clamp(Mouse.y-(Stage.touch?37:20),33*z,H-32*z);
        g.save();g.translate(x,Y);
        if(!TPFeel.calm)g.rotate(ready?0:-.052);
        C.small({id:items[taking.i]},-22*z,-28*z,z,false,{enlarged:true,sel:ready});
        g.restore();
      }
    } else items.forEach((v,i)=>{
      const y=top+65+i*step,x=cx-w/2+24,bw=w-48,bh=step-8;
      const label=tactic?v.toUpperCase():v?v.n+' HP TO '+F.name(v.to).toUpperCase():'KEEP HP';
      const on=over(x,y,bw,bh);
      button('pick'+i,label,x,y,bw,bh,()=>pick(i),{sub:tactic?F.tactics[v]:null});
      if(tactic||v)counter(tactic?v:'hp',x+30,y+bh/2,on);
      if(on)TPHist.arrow(x+bw-19,y+bh/2,5,HOT[1]);
    });
  }
  function dialog() {
    const s=A.s, m=A.modal, cx=W/2, cy=H/2;
    if (m==='rules') { veil(); rules(); return; }
    if (view!=='game') return;
    // Sacrifice targets are the actual allies on the felt.
    if (!m && s.choice && s.choice.type!=='offer' && !A.bot && !A.busy) { veil(); choice(s.choice); return; }
    if(!m && s.over && A.showResult) {
      Mouse.hits=[]; U.lists.length=0; U.HOVER=null;
      if(Proto.t>=A.doneAt)TPFieldFinish.result(A,()=>start(seats.state(),A.watch),()=>{A.showResult=false;},lobby);
      return;
    }
    if(!m)return;
    veil();
    const fold=m.t==='fold';
    feltBox(cx-198,cy-77,396,154);
    if(fold)TPFieldFX.trophy(cx,cy-77,.85,false);
    giltHeading(fold?'FOLD '+F.name(m.p).toUpperCase()+'?':'LEAVE MATCH?',cx,cy-47,337);
    text(fold?'Survivors return to hand. Your opponent takes this pot.':'This match will end.',cx,cy-4,HOT[1]);
    button('cancel','CANCEL',cx-124,cy+16,121,30,()=>{A.modal=null;});
    button('yes',fold?'FOLD':'LEAVE',cx+3,cy+16,121,30,()=>{
      A.modal=null;
      if (fold) A.act(m); else lobby();
    },{red:true});
  }
  function exit() { Proto.go('tpTitle',null,'cut'); }
  function rotate() {
    title('THREE POTS',W/2,H/2-47,1);
    text('Turn your device sideways to play.',W/2,H/2-17);
    if (screen.orientation?.lock) button('wide','LANDSCAPE',W/2-70,H/2+4,140,26,async()=>{
      try {
        if (!document.fullscreenElement && document.fullscreenEnabled) await document.documentElement.requestFullscreen();
        await screen.orientation.lock('landscape');
      } catch { A.say('Allow auto-rotate, then turn sideways.'); }
    },{hot:true});
    if (A.notice?.end>Proto.t) text(A.notice.text,W/2,H/2+52,HOT[1]);
    if (view!=='edit' && (view!=='game'||A.s.opening||A.s.over))
      button('exit','BACK',W/2-40,H/2+70,80,22,()=>view==='opponents'?exit():view==='ready'?opponents():lobby());
  }
  const screenUI={
    get deckView(){ return view==='game'?A:null; },
    enter() {
      C.load();
      const shelf=TPFieldSeats.library(ids);
      if(!shelf.lists[selected])selected='Crossroads';
      seats=TPFieldSeats.open({shelf,selected,editor,exit,rules:()=>{A.modal='rules';},
        start,button,feltBox,giltHeading});
      lobby();opponents();
    },
    key(code) {
      if (U.Drag || U.Press?.moved) {
        if (code==='Escape') U.Pointer.off();
        return;
      }
      if (code==='KeyM') return TP.flipMusic();
      if (A.modal) { if (code==='Escape') A.modal=null; return; }
      if (!Stage.wide)return;
      if (view==='opponents'||view==='ready') {
        seats.key(code,view==='ready',lobby,opponents);
      } else if (view==='edit') {
        builder.key(code);
      } else if (code==='Escape') {
        if (A.histPin) A.histPin=null;
        else if (A.sel) A.clear();
        else if (A.s.opening && opening.locked) return;
        else if (A.s.over || A.s.opening) lobby();
        else A.modal='leave';
      } else if (A.s.opening) {
        opening.key(code);
      } else if (code==='ArrowDown' || code==='ArrowUp') TPHist.step(A,code==='ArrowDown'?1:-1);
      else if (code==='Space' && A.watch) A.paused=!A.paused;
      else if (code==='Enter' && A.mine && !A.sel) A.act(A.moves.find(a=>a.t==='end'));
    },
    step(){
      if(view!=='game')return;
      if(A.s.opening){
        if(Stage.wide && !U.Peek)opening.step();
      }else A.step();
    },
    draw(){
      U.TIP=U.HOVER=null;
      backdrop(-1,'',Proto.age,60,{foot:false});
      if (!Stage.wide) return rotate();
      TPFeel.frame();
      if(view==='opponents')seats.choose(lobby);
      else if(view==='edit')builder.draw();
      if(view==='ready')seats.ready(opponents);
      else if(view==='game'){
        if(A.s.opening)opening.draw();
        else A.draw();
      }
      dialog();
    }
  };
  // Treat every interruption like letting go away from the table. Never
  // convert a lost touch, a resize or the end of a cancelled pull to a tap.
  function interrupt(){
    if(Proto.cur===screenUI && U.Press)U.Pointer.off();
  }
  window.addEventListener('blur',interrupt);
  window.addEventListener('resize',interrupt);
  window.addEventListener('lostpointercapture',e=>{
    if(e.pointerId===U.Press?.id)interrupt();
  });
  window.addEventListener('contextmenu',e=>{
    if(Proto.cur!==screenUI || !U.Drag || Stage.touch)return;
    e.preventDefault();e.stopPropagation();U.Pointer.off();
  },true);
  Proto.add('tpFields',screenUI);
  const show=()=>Proto.go('tpFields',null,'cut');
  if (new URLSearchParams(location.search).has('fields')) window.addEventListener('load',show);
  return {show};
})();
