'use strict';
// A separate shot for each goodbye. Individual shots remain directly
// playable in the scene viewer. The campaign plays them in order.
if (typeof A6S !== 'undefined' && A6S) {
  const {add,Base,px,lamp,apple}=A6S;
  add('a6Cuff','dunelast','sister rival strangerlast',{
    cuesOf(){
      const a=this.sAt('blue',-0.75);
      return [['hum',a,'a5HumA'],['echo',a+0.5,'a5HumA'],['answer',a+0.9,'a5HumB'],['lamp',a+1.4,'a5HumB']];
    },
    AT:{strangerlast:[422,273],healer:[340,283],sister:[376,232],archer:[291,222]},
    approach:['blue',-0.4,3.1,369,279],
    follow:{mage:[['hand',-0.6,0.65,390,286]],hero:[['hand',-0.6,0.65,390,273]]},
    turn(k,t){if(k==='strangerlast')return t<this.sAt('sea')?1:-1; if(t<this.sAt('cough'))return 1;},
    poses:{strangerlast:[[0,'inE'],['dear','tpU',0,1.2],['sea','si',-0.35,0.7],['me','tpB'],['back','si']]},
    moves:{healer:[['blue',0,1,357,280],['pocket',-0.4,1.05,387,279]],
      hero:[['me',0.3,1.5,316,259],['key',-0.65,1.4,390,240]],sister:[['sea',0,1.8,322,213]]},
    act(p,k,t){
      if(k!==this.LINES[this.li('hand')].who)return;
      const u=this.ev(t,this.sAt('hand',-0.4),this.eAt('hand'),0.4,0.6);
      if(u)Object.assign(p,poseMix(p,{...p,lEx:8,lEy:-24,lHx:19,lHy:-30,lean:3},u));
    },
    heroDo(p,S,t){
      const take=this.ev(t,this.sAt('take',-0.55),this.eAt('take'),0.6,0.55);
      return poseMix(p,this.heroFlat(S.st,{f:15,s:3,u:43},this.SIDE_L,0.07),take);
    },
    frames:[[0,435,200,1.32],['blue',469,213,1.56],['cough',405,220,1.82],['give',426,201,1.65],['sea',342,179,1.12],['me',398,213,1.72],['back',352,211,1.38]],
    over(q,t){
      const give=this.sAt('sea',-0.55), u=this.up(t,this.sAt('dear',-0.6),give-this.sAt('dear',-0.6)), slide=this.up(t,give,1.1);
      if(slide===1){
        if(t>=this.sAt('take',-0.55)&&t<this.eAt('take')){
          const a=this.up(t,this.sAt('take',-0.55),0.7),h=this.heroHand();
          if(h){
            const x=lerp(409,h.x,a),y=lerp(244,h.y,a);
            px(q,x-2,y,5,5,'#ffe49c');px(q,x,y+4,2,6,'#cf8d33');px(q,x-2,y+8,3,2,'#ffe49c');
          }
        }
        if(t>=this.sAt('hand') && t<=this.eAt('hand')){
          const a=this.up(t,this.sAt('hand'),0.75);
          px(q,401+a*5,248+2*a,5,5,'#3a5274');px(q,402+a*5,248+2*a,3,3,'#e5e5de');
        }
        return;
      }
      const x=499-55*u+200*slide,y=232-32*u;
      q.save();q.globalAlpha=1-slide;
      // An empty buttonhole on a frayed blue cuff.
      for(let j=0;j<230;j++) {
        const w=Math.min(20,9+j*0.1), cy=y+4+0.48*j;
        px(q,x+11+j,cy-w/2,2,w,j%25<4?'#364582':'#455eab');
        px(q,x+11+j,cy-w/2,2,2,'#8aacde');
        px(q,x+11+j,cy+w/2-2,2,2,'#273a71');
      }
      px(q,x+11,y,6,11,'#779de2');px(q,x+13,y+2,2,3,'#1f315e');px(q,x-5,y+2,17,5,'#ecb686');
      if(t<give){
        px(q,x-5,y-14,11,16,'#623e25');px(q,x-4,y-12,9,12,'#ffbd55');px(q,x-2,y-11,5,10,'#fffddd');
        px(q,x-7,y-15,15,2,'#d99b4c');lamp(q,x,y-5,22,t);
      }
      q.restore();
    }
  });
  add('a6Apple','dunetop','sister',{
    cuesOf(){return [['core',this.eAt('good',8.42),'step']];},
    MEMBERS:[], FIRST:2.1, TAIL:10.8, AT:{hero:[267,270],sister:[334,273]},
    moves:{sister:[[0,0.2,1.4,293,270],['thanks',1.6,3.5,444,224]]},
    // Her hands use the same rig as Ash. Reach for the knot, then the apple.
    poses:{sister:[[0,'idle'],['scarf','up'],['steer','idle'],['here','up'],['thanks','idle']]},
    hands:{scarf:['sister',{hLf:24,hLs:-4,hLu:80,hRf:23,hRs:3,hRu:76,stt:5},-0.2,2.4],
      here:['sister',{hLf:20,hLs:-4,hLu:58,hRf:16,hRs:3,hRu:58}]},
    turn(k,t){
      if(k!=='sister')return 1;
      return t>this.eAt('good') || this.whereX(k,t).walking && t>this.sAt('thanks') ? 1:-1;
    },
    frames:[[0,297,211,1.69],['knot',281,214,2.01],['here',282,211,1.87],['thanks',288,209,1.82],['call',348,184,1.18],['good',364,192,1.2]],
    place(k,t){
      const p=this.where(k,t),u=this.up(t,this.eAt('good'),1.6);
      if(k==='sister'){p.x+=46*u;p.y-=13*u;p.a=1-u;}
      return p;
    },
    heroDo(p,S,t){
      const give=this.ev(t,this.sAt('here',-0.25),this.eAt('here'),0.48,0.65);
      return give ? poseMix(p,this.heroFlat(S.st,{f:9,s:1,u:42},{f:16,s:-4,u:28},0.06),give) : p;
    },
    over(q,t){
      const a=this.sAt('here'), end=this.eAt('good'), age=t-end, rise=this.up(age,0.1,3.6);
      if(t>=a && t<end){
        const p=this.P.sister, hand=this.up(t,a,0.8), bite=this.ev(t,this.eAt('thanks',0.35),this.sAt('call'),0.45,0.55);
        const from=this.heroHand()||{x:276,y:244};
        apple(q,lerp(from.x,p.x+p.dir*8,hand),lerp(from.y,p.y-19-11*bite,hand));
      }
      if(age<=0)return;
      q.save();
      q.globalAlpha=rise*0.38; q.fillStyle='#ffb754';q.fillRect(0,0,640,360);
      q.globalAlpha=rise;lamp(q,464,174-57*rise,142,t);
      for(let j=-15;j<=15;j++){const r=Math.sqrt(225-j*j);px(q,464-r,174-57*rise+j,r*2,1,'#fffbdc');}
      q.restore();
      const u=clamp((age-6.9)/1.52,0,1);
      if(u>0) apple(q,492-207*u,193+77*u-330*u*(1-u)-Math.max(0,6*Math.sin((age-8.42)*12))*this.ev(age,8.42,8.59,0.01,0.15),true);
    },
  });
  add('a6Path','dunenoon','hester gateyew',{
    AT:{hester:[372,266],gateyew:[110,262],duelist:[115,219],healer:[131,294],archer:[150,231],mage:[209,289]},
    moves:{hester:[['see',0.32,2.85,528,238]],hero:[['key',-0.7,1.46,246,273]],
      gateyew:[['key',-1.5,2,178,270],['keep',-0.7,2.25,44,258]]},
    ways(){
      const out=this.paths(), friend=this.LINES[this.li('mine')]?.who;
      if(friend){
        const [x,y]=this.AT[friend], start=this.sAt('mine',-0.75);
        out[friend]=[[start,x,y],[start+1.2,219,286],[this.sAt('keep',-0.7),219,286],[this.sAt('keep',0.45),213,274]];
      }
      return out;
    },
    frames:[[0,332,192,1.31],['see',350,203,1.49],['key',223,206,1.33],['core',226,210,1.69],['keep',241,219,1.85]],
    turn(k,t){
      if(k==='gateyew')return t>=this.sAt('keep',-0.7)?-1:1;
      if(k==='hero')return t>=this.sAt('key',-0.7) && t<this.sAt('keep',-0.6)?-1:1;
      if(t>this.sAt('mine',0.5) && t<this.sAt('keep',-0.5) && k===this.LINES[this.li('mine')]?.who)return -1;          // (takes it out of Ash's hand and turns round to Yew with it)
      if(t>=this.sAt('keep'))return 1;
    },
    heroDo(p,S,t){
      const u=this.ev(t,this.sAt('give',-0.2),this.eAt(this.any('keyback','core')),0.45,0.65);
      return poseMix(p,this.heroFlat(S.st,{f:17,s:3,u:54},this.SIDE_L,0.06),u);
    },
    over(q,t){
      if(t<this.sAt('give'))return;
      const hand=this.heroHand(),take=this.up(t,this.sAt(this.any('mine','keyback'),0.45),0.65);
      if(hand && t<this.eAt('core',0.15))apple(q,hand.x+(this.heroLeft(t)?-5:5),hand.y-1,true);
      if(take>0 && t<this.sAt('keep',-0.7)){
        // the key: held out in front of whoever has it, then Yew takes it
        const by=this.li('keyback')>=0?null:this.P[this.LINES[this.li('mine')]?.who],over=this.up(t,this.sAt(this.any('mine','keyback'),1.6),0.45);
        const x=lerp(by?by.x-15:235-31*take,183,over),y=lerp(by?by.y-21:260,255,over);
        if(over<0.97 && (!by || t>this.sAt('mine',0.62))){ px(q,x,y,5,5,'#7a4a1c');px(q,x+1,y+1,3,3,'#ffe49c');px(q,x+2,y+5,1,6,'#cf8d33');px(q,x+3,y+7,2,1,'#ffe49c');px(q,x+3,y+9,2,1,'#ffe49c'); }
      }
    }
  });
  add('a6Light','lightrock','strangerlast keeper harbourmaster',{
    cuesOf(){return [['light',this.sAt('wait',-0.6),'a5HumLong'],['turn',this.sAt('twice',-0.45),'a5Buoy']];},
    AT:{keeper:[384,266],strangerlast:[444,265],harbourmaster:[330,289]},
    poses:{keeper:[[0,'capOff'],['way','show'],['polish','idle']],strangerlast:[[0,'si'],['polish','tpB']]},
    moves:{strangerlast:[['polish',0,3,587,227]],keeper:[['bag',-1,0.9,359,272]]},
    frames:[[0,357,189,1.18],['way',405,208,1.5],['wait',320,176,1.01],['bag',338,208,1.48]],
    over(q,t){
      const u=t-this.sAt('wait',-0.6);if(u<0)return;
      const a=Math.sin(u*1.6);
      q.save();q.globalAlpha=0.16+0.14*Math.cos(u*1.6);
      q.fillStyle='#ffe4a0';q.beginPath();q.moveTo(470,115);q.lineTo(470+730*a,240);q.lineTo(470+680*a,300);q.fill();
      q.restore();lamp(q,470,115,48,t);
    }
  });
  add('a6Jump','pierface','rival',{
    cuesOf(){return [['jump',this.eAt('hold',0.16),'hfFall'],['light',this.sAt('up'),'cwGlint'],['shut',this.eAt('up',2.8),'wdLight']];},
    FIRST:2.4,TAIL:4.65,
    AT:{hero:[315,265],rival:[383,270],healer:[207,279],mage:[267,272],duelist:[167,245],archer:[222,227]},
    ways(){
      const tracks={rival:[['hand',0.1,0.95,341,267]]};
      let x=315;
      for(const k of ['mage','healer','archer','duelist']){
        if(!this.here(k))continue;
        x-=26;
        tracks[k]=[[k==='mage'?'ash':'hand',k==='mage'?-0.55:0,k==='mage'?1:2.2,x,267]];
      }
      return this.paths(tracks);
    },
    turn(k,t){
      if(k==='rival')return -1;
      if(k==='hero')return t>=this.sAt(this.any('ash','hold')) && t<this.eAt('hold',1.6)?-1:1;
      if(t>=this.sAt('hand'))return 1;
    },
    act(p,k,t){
      const first=k==='mage'?this.any('ash','hold'):k==='rival'?'hand':'hold';
      // Nobody lets go on the way down.
      const u=this.up(t,this.sAt(first,0.2),0.65);
      if(!u)return;
      const o={...p,lHx:15,lHy:-23,lEx:9,lEy:-22};
      if(k!=='rival')Object.assign(o,{rHx:-13,rHy:-23,rEx:-8,rEy:-21});
      Object.assign(p,poseMix(p,o,u));
    },
    heroDo(p,S,t){
      const a=this.up(t,this.sAt('hand',0.2),0.65), holds={f:-14,s:-3,u:48};
      const b=this.ev(t,this.sAt('up',-0.7),this.sAt('up',0.7),0.5,0.68);
      p=poseMix(p,this.heroFlat(S.st,{f:18,s:1,u:54},holds,0.03),a);
      return poseMix(p,this.heroFlat(S.st,{f:16,s:1,u:76},holds,0.08),b);
    },
    frames:[[0,322,186,1.1],['wait',303,212,1.48],['hold',311,203,1.54],['up',320,205,1.1]],
    drop(t,i){
      const age=t-this.eAt('hold',0.15)-0.04*i;
      const u=clamp(age/1.35,0,1);
      return -62*u-26*Math.sin(Math.PI*u)+192*this.up(t,this.eAt('up',0.22),1.48);
    },
    place(k,t){ const p=this.where(k,t); p.lift=-this.drop(t,this.kinds.indexOf(k)); return p; },
    heroAt(t){const p=Base.heroAt.call(this,t);p.y+=this.drop(t,0);return p;},
    // Their shadows go with the ground.
    stageReaction(t,all){
      const ground=1-this.up(t,this.eAt('hold',0.15),0.85);
      for(const s of all)s.sh=ground;
      return Base.stageReaction.call(this,t,all);
    },
    under(q,t){
      const age=t-this.eAt('hold',0.15), plunge=this.up(age,0,0.85);
      A4S.brace(q,this.mem.hand ||= {},1-plunge);
      if(age<=0)return;
      q.save();
      const night=q.createLinearGradient(0,0,0,355);
      night.addColorStop(0,'#645070');night.addColorStop(0.48,'#252448');night.addColorStop(1,'#100e23');
      q.globalAlpha=plunge;q.fillStyle=night;q.fillRect(0,0,640,360);
      const gap=(1-this.up(age,0.5,1.2))*225;
      if(gap>1){
        const y=198-129*plunge;
        px(q,320-gap,y-1,gap*2,3,'#ed894a');
        px(q,320-gap,y,gap*2,1,'#fffadd');
      }
      q.restore();
    },
    over(q,t){
      const age=t-this.eAt('hold',0.15);if(age<0)return;
      const shut=this.up(t,this.eAt('up',1.2),2.0);
      q.save(); q.fillStyle='#181131';q.globalAlpha=0.14*this.up(age,0,1);q.fillRect(0,0,640,360);q.globalAlpha=1-shut;
      for(let i=0;i<106;i++){
        const x=(i*133.4+Math.sin(age*2+i)*12)%640,y=353-((age*(56+i%58)+i*32)%360);
        px(q,x,y,2,4,i%2?'#ff9444':'#fff7b6');
      }
      // One turns aside for the rival. A smaller one hesitates at the
      // same height as his friend's hand. Give him time to notice it.
      const circle=this.up(age,0.5,1.85), a=Math.PI*2*circle;
      if(age<3.8){
        const x=341+24*Math.cos(a), y=175+12*Math.sin(a)+153*(1-this.up(age,0,0.5))-200*this.up(age,2.35,1.4);
        lamp(q,x,y,17,t);px(q,x-1,y-1,3,3,'#fffacc');
      }
      const little=this.up(t,this.sAt('up',0.15),1.6);
      const y=175+165*(1-this.up(age,1.55,1.1))-202*little;
      const blink=age>2.4&&age<4.35 ? 1-Math.sin(Math.PI*(age-2.4)/0.65)**4 : 1;
      lamp(q,331,y,7+16*blink,t);px(q,329,y-2,4,4,blink<0.4?'#d17648':'#fff7ca');
      q.fillStyle='#1b1126';q.globalAlpha=shut;q.fillRect(0,0,640,360);
      q.restore();
    }
  });
  add('a6Home','yard','master rival',{
    // Simon catches him on the left. Keep the portraits off their walk home.
    RIGHT:{master:true,duelist:true,rival:true,archer:true},
    cuesOf(){return Array.from({length:this.kinds.length+1},(_,i)=>['plate'+i,this.eAt('yeah',0.24*i),'hstChink']);},
    AT:{master:[396,273],rival:[123,271],mage:[205,281],healer:[149,225],archer:[260,232]},
    moves:{healer:[['off',0.45,2.1,230,232]],master:[['spot',-2.45,2.35,532,264]],mage:[['spot',-2,1.9,374,288]],hero:[['eat',-0.9,1.7,352,276],['spot',-2.1,2.1,412,291]],
      rival:[['go',0,1.25,64,265],['stay',0.2,1.8,148,264]],duelist:[['where',-0.5,1.25,95,266],['stay',0,1.45,193,242]]},
    frames:[[0,263,190,1.18],['road',293,198,1.5],['look',264,183,1.6],['home',252,185,1.71],['meal',210,195,1.38],['go',180,206,1.3],['where',133,208,1.49],['needle',117,215,1.61],['stay',211,213,1.53],['eat',361,219,1.64],['yeah',368,222,1.93],['spot',410,229,1.54],['tree',396,222,1.84],['staytoo',396,221,1.93]],
    turn(k,t) {
      if(k==='archer' && t>=this.sAt('home',0.2))return -1;
      if(k==='rival' && t>this.sAt('where'))return 1;
      if(k==='duelist' && t>=this.sAt('go') && t<this.sAt('eat'))return -1;
      if(this.here('mage') && t>this.sAt('spot') && (k==='hero'||k==='mage'))return k==='hero'?-1:1;
    },
    hands:{look:['archer',{tip:-10}],home:['healer',{lHx:19,lHy:-30,lEx:11,lEy:-22,lean:3}],sleeve:['duelist',{lHx:18,lHy:-24,lEx:11,lEy:-27,tip:6}],
      needle:[['duelist',{lHx:18,lHy:-24,lEx:11,lEy:-27}],['rival',{lHx:13,lHy:-29,lEx:9,lEy:-22}]]},
    sprite(k,t){
      if(k!=='master')return Base.sprite.call(this,k,t);
      const p=SceneA.masterPose([[0,'lean'],[this.sAt('eat'),'open',0.4],[this.eAt('yeah'),'lean',0.65]],t);
      const m=this.where(k,t),face=t>this.sAt('spot',-2.5)?1:-1;
      if(this.mem.master)this.mem.master.face=face;
      const step=m.on*Math.sin(Math.PI*m.gone/17);
      return SceneA.masterSprite.call(this,{...p,dip:p.dip-2*Math.abs(step),
        prop:{...p.prop,ang:p.prop.ang+0.08*step}},t,'E',face);
    },
    pose(k,t){return k==='master'?{}:Base.pose.call(this,k,t);},
    over(q,t){
      if(t>=this.sAt('needle') && t<this.eAt('food')){
        const u=this.up(t,this.sAt('needle'),0.62),x=69+10*u,y=249-12*u;
        for(let i=0;i<8;i++)px(q,x+i*0.45,y-i,1,1,i<2?'#c3cdde':'#fff6c8');
        px(q,x+4,y-7,3,1,'#e69367');px(q,x+6,y-6,1,5,'#bb5940');
      }
      for(const x of [434,500]){
        px(q,x,268,5,15,'#41232b');px(q,x,268,2,14,'#9f6042');
      }
      px(q,428,263,82,8,'#4a2932');px(q,428,263,82,5,'#a86047');px(q,428,267,82,1,'#edaa70');
      const u=t-this.eAt('yeah');if(u<=0)return;
      const n=this.kinds.length; // One more than the number who made it back.
      for(let i=0;i<=n;i++){
        const a=u-0.24*i;if(a<0)continue;
        const d=i===n?this.ev(a,0.55,1.36,0.44,0.55):0;
        px(q,432+i*10,264-6*d,9,2,'#fff5dc');px(q,433+i*10,266-6*d,7,1,'#a7b0bc');
      }
      if(t>this.sAt('spot',0.4))apple(q,424,292,true);
    }
  });
  add('a6Check','harbourtown','keeper harbourmaster',{
    cuesOf(){return [['piece',1,'a5Tick']];},
    MEMBERS:[],TAIL:3.0,AT:{keeper:[350,265],harbourmaster:[279,275],hero:[-150,270]},
    poses:{keeper:[[0,'sit'],['oh','sitL']],harbourmaster:[[0,'flLook'],['check','flTell'],['oh','flLook']]},
    frames:[[0,320,205,1.35],['check',316,218,1.8]],
    over(q,t){
      for(let i=0;i<8;i++)for(let j=0;j<8;j++)px(q,295+i*5,255+j*2,5,2,(i+j)%2?'#6e4540':'#ffcf8a');
      for(let i=0;i<6;i++)px(q,299+i*6,253+i%2*8+(i===2?6*this.up(t,0.75,0.6):0),3,6,i%2?'#29182b':'#fff4c8');
      lamp(q,325,242,20+12*Math.sin(t*1.2),t);
    }
  });
  // This is the bench already painted into the dunes. The younger company
  // never enter the shot. The empty place on the right stays in frame.
  add('a6Bench','dunetop','oldSimon oldTess oldCel oldSophie oldAsh',{
    MEMBERS:[], FIRST:3, TAIL:4.5, FOCUS:92,
    AT:{hero:[-150,250],oldSimon:[47,232],oldTess:[65,232],oldCel:[83,232],oldSophie:[101,232],oldAsh:[122,232]},
    // The bench is uphill of the usual dialogue line. Let the lens follow
    // the seated group instead of keeping the bottom of the path visible.
    camera(t){return Base.camera.call(this,t);},
    sprite(k,t){if(k==='hero')this.P.hero=this.where(k,t);return null;},
    moves:{oldAsh:[['there',-1.12,0.91,116,232]]},
    frames:[[0,154,196,2.15],['coat',106,219,3.02],['post',98,220,3.34],['count',97,220,3.34],
      ['proof',97,220,3.35],['page',109,219,3.6],['here',111,219,3.91],['yes',111,219,3.91],
      ['again',98,220,3.35],['before',98,220,3.35]],
    over(q,t){a6BenchPortrait(this,q,t);}
  });
  // Keep each illustrated entry in the comparison player independently selectable.
  const play=Cutscene.play;
  Cutscene.play=function(id,then){
    const list=['a6Cuff','a6Apple','a6Path','a6Light','a6Jump','a6Home','a6Check'];
    let i=list.indexOf(id);
    if(i<0 || this.pictures || (i>0 && !(typeof RunSave!=='undefined' && RunSave.endingRun)))return play.apply(this,arguments);
    const next=()=>i<list.length?play.call(this,list[i++],next):then?.();
    return next();
  };
}
