'use strict';
// Three Fields on the Dealer's canvas. Only TPFields resolves actions, including both AI seats.
const TPFieldArena = (() => {
  const F = TPFields, U = TPUI, C = TPFieldCards, B = TPFeel, D = TPDeck, Gems = TPGems;
  const {cards, power, has, name} = F;
  const {CW, CH, GOOD, BAD, STILL, SLAB, SHADE, Stage, btn, tap, over, num} = U;
  const mint = '#97efc1', ice = '#9ceaff';
  const title = c => cards[c.id].name;
  const uid = c => c.key+1;
  const center = (text,x,y,color=CREAM) => uiText(text,Math.round(x),Math.round(y),{align:'center',color});
  const label = (text,x,y,color=CREAM,n=1) => {
    const T = bigText(text,n,color,{outline:INK});
    drawT(UI.g,T,Math.round(x-T.tw/2),Math.round(y-T.th/2));
  };
  const inBox = (x,y,r) => x>=r.x && x<r.x+r.w && y>=r.y && y<r.y+r.h;
  const brush = TPBrush, paint = brush.C;
  const summons=TPFieldSummons, sequence=TPFieldSequence;
  const finish=TPFieldFinish;
  const table=TPFieldTable;
  const isFight = a => a?.t==='attack' || a?.t==='shatter';
  function remaining(hp) {
    if (!hp.max) return 'DIES';
    return (hp.min===hp.max ? hp.max : hp.min+'-'+hp.max)+' HP';
  }
  // Crossed steel, with space between the two hilts at the smallest scale.
  const swords=[
    'ww..........ww','wsw........wsw','.wsw......wsw.','..wsw....wsw..',
    '...wsw..wsw...','....wswwsw....','.....wwsw.....','.....wsww.....',
    '..g.wsw.wsw.g.','..ggsw...wsgg.','...gg....gg...',
    '..h.gg..gg.h..','.g...g..g...g.','g............g'
  ];
  const enamel={w:'#fff3d2',s:'#94a6bd',g:'#ffc054',h:'#ab5526'};
  // Give the outcome the space in the oval. Numbers over the pieces show
  // individual hits, while the two plaques include healing and Farewells.
  function drawFight(L,mid,action,report,rows,held) {
    const g=UI.g, {x,y}=mid, tall=L.gapMid>=98, width=Math.min(60,Math.floor((L.pw-22)/2));
    const heading=action.t==='shatter'?'AFTER SHATTER':'AFTER ATTACK';
    const cy=held ? Math.round(L.m1-17) : Math.round(y)+(tall?5:0);
    if (tall) {
      const w=uiTextW(heading)+12;
      table.inset(Math.round(x-w/2),cy-29,w,14,'#8b6434','#231617',3);
      center(heading,x,cy-19,HOT[1]);
    }
    const panel=(side,hp)=>{
      const cx=Math.round(x+side*(width/2+6)), left=cx-width/2, top=cy-14;
      const col=side===1?'#ff9a76':mint;
      table.inset(Math.round(left),top,width,28,side===1?'#ae6345':'#408b71',side===1?'#2e141a':'#102626',4);
      center(side===1?'ENEMY':'YOURS',cx,cy-5,col);
      const unit=side===1 ? rows[1][action.j] : rows[0][action.i];
      const base=cards[unit.id].hp;
      const text=remaining(hp), color=U.fieldStat(hp.max,base,true);
      const low=U.fieldStat(hp.min,base,true);
      if (low!==color) {
        // Chain and Farewell can put the two outcomes on opposite sides
        // of the printed HP. Read each endpoint just like a card badge.
        uiTextTint(text,cx-Math.floor(uiTextW(text)/2),cy+8,{color:CREAM},[
          [/^\d+/g,low],[/\d+(?= HP)/g,color]
        ]);
      } else if (bigText(text,1,color).tw<=width-5) label(text,cx,cy+5,color);
      else center(text,cx,cy+8,color);
    };
    panel(-1,report.attacker); panel(1,report.defender);
    g.save(); g.translate(Math.round(x),cy);
    for (const [r,c] of [[12,INK],[11,'#bc8743'],[10,'#2c1915']]) {
      g.fillStyle=c; g.beginPath(); g.arc(0,0,r,0,2*Math.PI); g.fill();
    }
    swords.forEach((row,j)=>{
      for (let i=0;i<row.length;i++) if (row[i]!=='.') {
        g.fillStyle=enamel[row[i]]; g.fillRect(i-7,j-7,1,1);
      }
    });
    g.restore();
  }
  const impactName = hit => hit.slay ? 'SLAY' : hit.blocked ? 'BLOCK' :
    hit.chain!=null ? 'CHAIN' : hit.ravage ? 'RAVAGE' : !hit.counter ? 'DODGE' : '';
  const fx=TPFieldFX,death=TPFieldDeath;
  const M = {
    backOf: w => w ? 1 : TP.save.back || 1,
    ended: () => M.s.over,
    get busy() { return !!this.wind || Proto.t < this.until; },
    get mine() { return !this.watch && !this.s.turn && !this.s.over && !this.s.opening && !this.busy && !this.modal; },
    get bot() { return this.watch || !!this.s.turn; },
    get offer() { return this.mine && this.s.choice?.type==='offer' ? this.s.choice : null; },
    get actor() { return this.s.players[this.s.turn]; },
    get moves() { return this.mine && !this.s.choice ? this.legal : []; },
    get actions() {
      const q = this.sel;
      if (!q) return [];
      return this.moves.filter(a => a.i===q.i && (q.hand ? a.t==='play' :
        a.p===q.p && (this.skill ? a.t===this.skill : ['attack','hit','move'].includes(a.t))));
    },
    start(s,watch,teams,opponent='THE DEALER') {
      B.clear(); D.clear(); Gems.clear(); TPLegend.clear(); TPSmall.clear();
      Object.assign(this,{s,watch,teams,opponent,hist:[],histPin:null,histOn:null,sel:null,skill:null,
        modal:null,pickup:null,grip:null,wind:null,until:0,notice:null,focus:null,legal:[],pops:[],breaks:[],deaths:[],captures:[],
        tags:[],yo:0,turnAt:Proto.t,inspect:null,paused:false,doneAt:Infinity,aim:null,showResult:true,lastAim:null,aimAt:-10,returning:new Map(),
        arrivals:[],landing:null,sequence:null,chooser:null,paths:[],fight:null,impact:null,dawn:null});
      TP.song = 'cards-duel';
      this.L = U.layout(3,true,true,true);
      this.sync();
    },
    // TPDeck handles the physical deal. Keep the same presentation IDs through folds and transforms.
    sync(drew=[]) {
      const {players} = this.s;
      this.G = {hands:players.map(p=>p.hand.map(C.view)),decks:players.map(p=>p.deck.map(C.view)),drew};
      this.legal = F.options(this.s);
      this.fight=null;
    },
    open(indices,slots) {
      if (!F.open(this.s,indices)) return;
      this.sync();
      this.dealt=Proto.t;
      if(slots){
        // The opening controller has already seated these exact prints.
        D.seated();
        this.s.players[0].hand.forEach((c,i)=>{
          const p=slots[i];
          B.seat(uid(c),p.x,p.y,p.z);
        });
        this.until=Proto.t+(B.calm?0:.065);
      }else this.until=Proto.t+D.deal(.12)+.08;
      this.turn(slots ? 0 : .38);
      this.focus = this.s.players[0].hand[0];
      // Thinking time and pointer tracking use real seconds.
      this.next = this.until+.55*(Proto.animationRate??1);
    },
    turn(delay=0) {
      const s = this.s, w = s.turn, p = this.actor, n = p.turn;
      this.turnAt = Proto.t;
      Gems.turn(w,p.mana,n>1?p.mana-F.startMana(s,w,n-1):0,delay,F.startMana(s,1-w,s.players[1-w].turn+1));
      if (n===F.CAP) this.say('HIGH STAKES  +3 ATK for cards in play.',2);
    },
    say(text,d=2.5) {
      this.notice = {text,end:Proto.t+d*(Proto.animationRate??1)};
      document.getElementById('say').textContent = text;
    },
    clear() { this.grip = this.sel = this.skill = this.notice = this.histPin = this.fight = null; },
    rect(p,w,i) {
      const L = this.L, [x,y] = L.slot(p,w,i);
      return {x,y,w:CW*L.z,h:CH*L.z};
    },
    at(p,w,i) {
      const r = this.rect(p,w,i);
      return {x:r.x+r.w/2,y:r.y+r.h/2,s:this.L.z};
    },
    pot(p) { return {x:this.L.px(p)+this.L.pw/2, y:this.L.mid}; },
    target(a,w=0) {
      if (a.t==='hit') return this.pot(a.p);
      return this.at(a.p,a.t==='sacrifice'?w:1-w,a.j);
    },
    select(q) {
      if (!this.mine) return;
      this.focus = q.c;
      const toggle = this.sel?.c===q.c;
      this.clear();
      if (toggle) return;
      this.sel = q;
      if (q.hand && cards[q.c.id].cost>this.actor.mana) Gems.deny(cards[q.c.id].cost);
      if(this.pickup?.c!==q.c)B.say('tpLift');
    },
    // Fill the narrow gutters up to their midpoints. A release just beyond
    // a card's border can land, but never reaches through a different card.
    targetBox(p,w,i) {
      const r=this.rect(p,w,i),L=this.L;
      const pad=Stage.touch?9:6, half=(L.step-r.w)/2;
      const l=i?half:Math.min(pad,r.x-L.px(p));
      const right=i+1<this.s.pots[p].rows[w].length?half:
        Math.min(pad,L.px(p)+L.pw-r.x-r.w);
      const top=Math.max(L.py,r.y-(w?pad:4));
      return {x:r.x-l,y:top,w:r.w+l+right,h:Math.min(L.py+L.ph,r.y+r.h+pad)-top};
    },
    area(a) {
      const L=this.L,p=a.to??a.p,edge=L.gap/2;
      return {x:L.px(p)-edge,y:L.py-edge,w:L.pw+L.gap,
        h:a.t==='hit'?L.m1-4-L.py+edge:L.ph+L.gap};
    },
    destination(x,y,drag=U.Drag) {
      if(!Stage.wide)return;
      const q=this.offer;
      if(q && drag?.offer===q){
        const source=drag.from===q.source;
        const i=source?q.items.findIndex(j=>j!=null && inBox(x,y,this.targetBox(q.p,0,j))):
          inBox(x,y,this.targetBox(q.p,0,q.source))?q.items.indexOf(drag.from):-1;
        return this.legal[i];
      }
      return this.actions.find(a=>{
        // The opponent's row in a different pot can never be a drop
        // target, even for an attacker with a separate Leaf move.
        if (a.t==='move' && drag && y<this.L.m0+4)return false;
        return inBox(x,y,a.j!=null?this.targetBox(a.p,1,a.j):this.area(a));
      });
    },
    planFight() {
      const targets=this.actions.filter(isFight);
      const action=this.aim || (!U.Drag && targets.length===1 ? targets[0] : null);
      if (!isFight(action)) { this.fight=null; return; }
      if (this.fight?.action===action) return;
      const report=F.combatPreview(this.s,action);
      this.fight=report && {action,report};
    },
    // Sacrifice is still mandatory. Dragging in either direction or tapping
    // the chosen ally resolves the same option. A miss leaves the choice open.
    offerDrag(q) {
      const offer=this.offer;
      if (!offer || q.hand || q.w || q.p!==offer.p ||
          (q.i!==offer.source && !offer.items.includes(q.i)))return;
      return {
        offer,from:q.i,
        start:()=>{B.say('tpLift');B.buzz(5);},
        drop:(x,y)=>{
          if (this.offer!==offer) return;
          const a=this.destination(x,y,{offer,from:q.i});
          if(a)this.act(a);
          else B.say('tpHome');
        }
      };
    },
    gripSound(c,p=this.sel.p) {
      return {power:power(c),suit:cards[c.id].suit,pan:(p-1)*.54};
    },
    liftCard(c,p) {
      if(this.pickup?.press===U.Press && this.pickup?.c===c)return;
      this.pickup={press:U.Press,c};
      B.say('tpClashDraw',this.gripSound(c,p));
      B.buzz(Math.round(5+9*fx.heft(power(c))));
    },
    attackBounds(p) {
      const L=this.L,left=L.px(p);
      return {left,right:left+L.pw,top:L.py,bottom:L.say.y-2};
    },
    pull() {
      const grip=this.grip;
      if(!grip)return;
      const {p,i}=this.sel,a=this.aim, t=Proto.t;
      const lock=a?.t==='attack' || a?.t==='hit' ? a : null;
      if(lock!==grip.lock) {
        grip.lock=lock;grip.lockAt=t;
        if(lock && t-grip.sound>.085*(Proto.animationRate??1)){
          grip.sound=t;
          B.say('tpClashLock',this.gripSound(grip.c));B.buzz(6);
        }
      }
      fx.dragAttack(grip,this.at(p,0,i),lock && this.target(lock),Mouse,t,
        a?.t==='move',this.attackBounds(p),Proto.animationRate);
    },
    drag(q,skill=null) {
      if (!this.mine || this.s.choice) return;
      return {
        start:()=>{
          if (!this.mine) return;
          const use=skill || (this.sel?.c===q.c?this.skill:null);
          this.clear(); this.sel=q; this.skill=use; this.focus=q.c;
          if(!q.hand && !B.calm && this.actions.some(a=>a.t==='attack'||a.t==='hit')){
            this.grip=fx.grasp(q.c,this.at(q.p,0,q.i),U.Press||Mouse,Proto.t,B.of(uid(q.c)));
            this.liftCard(q.c,q.p);
          } else {B.say('tpLift');B.buzz(6);}
          if (q.hand && cards[q.c.id].cost>this.actor.mana) Gems.deny(cards[q.c.id].cost);
        },
        drop:(x,y)=>{
          const a = this.destination(x,y,true);
          // A Leaf may turn a drawn attack into a move. Start the flight
          // (or the return on a miss) from the last pose on screen.
          if (this.grip && (!a || a.t==='move')) {
            const {x,y,s,r}=this.grip.pose,key=uid(q.c);
            B.seat(key,x,y,s); B.of(key).r=r;
          }
          if (a && this.sel?.c===q.c) this.act(a);
          else {
            if(q.hand && !B.calm)B.fly(uid(q.c),{d:.145,up:5,spin:-.044,big:0,hit:0});
            if(this.grip){
              const mass=this.grip.mass;
              B.fly(uid(q.c),{d:.128+.049*mass,up:4+4*mass,big:0,hit:.022+.035*mass});
              B.say('tpClashLetGo',this.gripSound(q.c));
            }else B.say('tpHome');
            this.clear();
          }
        }
      };
    },
    hint() {
      const a = F.cpu(this.s), p = this.s.pots[a.p], c = p?.rows[0][a.i];
      const text = {
        coin:()=> 'Use +1 mana.', end:()=> 'End your turn.', fold:()=> 'Fold '+name(a.p)+'.',
        play:()=> 'Play '+title(this.actor.hand[a.i])+' in '+name(a.p)+'.',
        move:()=> 'Move '+title(c)+' to '+name(a.to)+'.',
        hit:()=> 'Hit '+name(a.p)+' with '+title(c)+'.',
        attack:()=> title(c)+' attacks '+title(p.rows[1][a.j])+'.',
        shatter:()=> 'Use Shatter on '+title(p.rows[1][a.j])+'.'
      };
      if (text[a.t]) this.say(text[a.t](),5);
    },
    step() {
      if (!Stage.wide || this.s.opening || U.Peek) return;
      for (const e of this.arrivals) summons.sound(e,Proto.t-e.t);
      if (this.wind && Proto.t>=this.wind.impact) {
        const w=this.wind; this.wind=null; this.resolve(w.a,w);
      }
      if (!this.busy && !this.modal && !this.paused && this.bot && !this.s.over &&
          Proto.t >= this.next && !this.histPin) this.act(F.cpu(this.s));
    },
    act(a) {
      if (!a || this.busy || this.modal || this.s.over) return;
      if (!this.legal.some(b=>Object.keys(b).every(k=>a[k]===b[k]))) return;
      const grip=this.grip;
      this.clear();
      // A new action takes priority over decorative afterglow from a previous play.
      this.arrivals.length=0;
      this.sequence=null;
      if (a.t==='attack' || a.t==='hit') {
        const w=this.s.turn, c=this.s.pots[a.p].rows[w][a.i];
        const from=this.at(a.p,w,a.i), to=this.target(a,w);
        const defender=a.t==='attack' && this.s.pots[a.p].rows[1-w][a.j];
        const strength=defender?F.clash(c,defender).strike:power(c);
        const wind=this.wind=fx.launch(a,c,from,to,strength,grip,Proto.t,this.bot,Proto.cur?.speeds);
        if(wind.lockAt)wind.limits=this.attackBounds(a.p);
        wind.defender=defender;
        wind.shield=!!defender?.shield;
        if(B.calm)B.say('tpThrow');
        else B.say('tpClashReady',{power:strength,suit:cards[c.id].suit,
          id:c.id,pan:(a.p-1)*.54,span:wind.span,drag:!!grip,back:wind.back,windup:wind.windup,
          lockAt:wind.lockAt,lead:wind.lead});
      } else this.resolve(a);
    },
    deliver(c,a,w,previous) {
      const moving=a.t==='move', p=a.to ?? a.p;
      const slot=previous.rows[w].length;
      const e={...summons.plan(c,moving),key:uid(c),p,w,slot};
      const speeds=Proto.cur?.speeds;
      if(speeds) {
        const rate=moving?speeds.move:e.hero?(speeds.summons[c.id]??speeds.summon):speeds.play;
        // Stretch the actual flight and landing, leaving the shared card
        // definition intact. Arrival follows the resulting landing time.
        const scale=speeds.base/rate;
        e.duration*=scale;
        e.d*=scale;
      }
      if(moving && !B.calm)B.say('tpLeafRide',Math.sign(p-a.p)*.55);
      else B.say('tpThrow');
      const light=e.suit==='leaf', heavy=e.suit==='stone';
      const delay=B.fly(uid(c),{
        d:e.duration, flip:!moving && w===1,
        path:(b,u,f,x,y,z)=>{
          if(e.hero) return summons.flight(e,b,u,f,x,y,z);
          const k=1-(1-u)**2, arc=Math.sin(Math.PI*u);
          const lift=moving?15:light?22:heavy?10:14;
          b.x=lerp(f.x,x,k)+(light?arc*(w?-6:6):0);
          b.y=lerp(f.y,y,k);
          b.h=arc*Math.min(lift,Math.max(0,b.y-CH*z/2-2));
          b.s=lerp(f.s,z,k)*(1+arc*(moving ? .08 : .16));
          b.r=f.r*(1-k)+(w?-1:1)*arc*(light ? .13 : heavy ? .035 : .075);
          b.turn=f.flip?brush.seg(u,.04,.67):1;
        },
        land:b=>summons.land(e,b)
      });
      if (delay && !B.calm && e.first) {
        e.t=Proto.t+delay;
        this.arrivals.push(e);
      }
      if(delay) this.landing={c,w,slot,until:Proto.t+delay};
      return delay;
    },
    resolve(input,wind) {
      const s = this.s, w = s.turn, t = Proto.t, before = structuredClone(s);
      // Keep the source and target for the animation before the chosen ally leaves its slot.
      const q=before.choice;
      const a=input.t==='choose' && q?.type==='offer'
        ? {t:'sacrifice',p:q.p,i:q.source,j:q.items[input.i]} : input;
      const me = before.players[w], p = before.pots[a.p], k = a.t;
      const c = k==='play' ? me.hand[a.i] : k==='choose'
        ? before.pots[q.p].rows[w].find(x=>x.key===this.chooser)
        : p?.rows[w][a.i];
      const frames=sequence.resolve(s,input);
      if (!frames) return;
      this.chooser=s.choice?c?.key:null;
      const draws = [];
      s.players.forEach((pl,i)=>{
        const old = before.players[i].deck;
        for (const x of pl.hand) if (old.some(y=>y.key===x.key)) draws.push({uid:uid(x),w:i,from:i});
      });
      this.sync(draws);
      D.catch_(true);
      const notes = s.log.slice(0,s.log.length-before.log.length).reverse();
      if (s.combat) {
        const f=s.combat, enemy=p.rows[1-w][a.j];
        const outcome=(unit,side)=>{
          const left=s.pots[a.p].rows[side].find(x=>x.key===unit.key);
          return title(unit)+(left?' has '+left.hp+' HP.':' fell.');
        };
        if (f.ravage) notes.push('Ravage added '+f.ravage+' ATK.');
        if (f.chain!=null) notes.push('Chain hit '+title(p.rows[1-w][f.chain])+'.');
        if (f.slay) notes.push('Slay restored '+f.slay+(f.pot?' pot HP.':' HP.'));
        notes.push(outcome(c,w),outcome(enemy,1-w));
      }
      if (k!=='end') {
        this.hist.unshift({c,pl:w,t:k,n:this.hist.length,tn:me.turn*2+w,t0:t,notes});
        document.getElementById('say').textContent = notes.join(' ');
        if (c) this.focus = s.pots.flatMap(q=>q.rows[w]).find(x=>x.key===c.key) || c;
      }
      let delay = 0, duration = .22;
      if (k==='end') {
        B.say('tpKnock');
        if (!s.over) this.turn(.04);
        duration = .35;
        if(!s.over && F.STAKES && this.actor.turn>=F.CAP) {
          const wave=fx.stakeWave(s,t);
          if(wave) {
            if(!B.calm)this.dawn=wave;
            B.say('tpStakes',{span:wave.span,count:wave.pins.length,quiet:B.calm});
          }
        }
      } else if (k==='coin') Gems.gain(1);
      else if (k==='fold') {
        const row=p.rows[w];
        duration=B.calm?.14:row.length?.28+.046*(row.length-1):.12;
        B.say(B.calm?'tpHome':'tpFold',row.length);
        if(!B.calm)row.forEach((x,i)=>{
          const key=uid(x), b=B.of(key);
          if(!b)return;
          const d=.046*i, T=.28, from={x:b.x,y:b.y};
          const to={x:w?this.theirX:b.x,y:w?12:this.L.hy+CH/2};
          this.paths.push({from,to,t:t+d});
          if(w){
            const count=s.players[w].hand.length,step=Math.min(10,60/Math.max(1,count-1));
            to.x=this.pileX+27+(count-row.length+i)*step;
            this.returning.set(key,t+d+T);
            // Hold the survivor in its original slot through its stagger.
            B.ghost(C.view(x),b,to.x,12,d,T,{s1:.32,spin:.21,up:12,flip:true,face:{back:1}});
          } else B.fly(key,{d:T+d,hit:0,path:(q,u,f,X,Y,z)=>{
            const a=clamp((u*(T+d)-d)/T,0,1),v=smooth(a),arc=Math.sin(a*Math.PI);
            to.x=X;to.y=Y;
            q.x=lerp(f.x,X,v)+(i-1)*arc*5;
            q.y=lerp(f.y,Y,v);q.h=17*arc;
            q.s=lerp(f.s,z,v);q.r=arc*(.108-i*.09);q.sh=6*arc;
          }});
        });
      } else if (k==='play' || k==='move') {
        const cost = me.mana-s.players[w].mana;
        if (cost) Gems.pay(cost,uid(c));
        delay=this.deliver(c,a,w,before.pots[a.to??a.p]);
      } else if (k==='attack' || k==='hit') {
        const direct=k==='hit', hit=s.combat, dodge=!direct && !hit.counter;
        const strength=hit?.strike??power(c);
        if (!B.calm) {
          // Seat first so even a double knockout dissolves at contact.
          const {x,y,s}=wind.end;
          B.seat(uid(c),x,y,s);
          B.fly(uid(c),fx.recover(wind,dodge));
          const mass=wind.mass, shock=mass*mass;
          if (!direct) {
            const row=p.rows[1-w],foe=uid(row[a.j]);
            const force=(105+502*shock)*(hit.blocked?.58:1);
            B.kick(foe,wind.vx*force,wind.vy*force,wind.vx*(1.8+4*mass));
            B.light(foe,hit.blocked?'#adf5ff':'#ffde9f');
            // A heavy blow lifts the edges of nearby prints in this pot.
            // They settle before another attack can be made.
            if (mass>.49) row.forEach((other,i)=>{
              if(i===a.j)return;
              const side=Math.sign(i-a.j),kick=shock*109/Math.abs(i-a.j);
              B.kick(uid(other),side*kick,-wind.vy*kick*.72,side*kick*.021);
            });
          }
          B.shake(.8+6.7*shock);
          B.buzz(Math.round(10+37*shock));
        }
        if(B.calm)B.say('tpCut',1);
        else {
          // Check the original target by key. A Chain victim, a later
          // Farewell or a closing row cannot replace the defender.
          const landed=!direct && !hit.blocked && frames[0].pots[a.p].rows[1-w]
            .some(unit=>unit.key===p.rows[1-w][a.j].key);
          B.say('tpClashHit',{power:strength,suit:cards[c.id].suit,pan:(a.p-1)*.54,
            id:landed?c.id:undefined,direct,dodge,blocked:!!hit?.blocked,slay:!!hit?.slay,
            shield:hit?.blocked || (c.shield && !!hit?.counter)});
        }
        duration=.36;
      } else if (k==='sacrifice' || k==='shatter') {
        if (!B.calm) B.hop(uid(c));
      }
      if(frames.length) {
        duration=sequence.stage(this,before,a,c,frames,delay,draws);
      } else {
        B.later(delay,this.changes(before,a));
        for (const d of draws) duration=Math.max(duration,D.take(d.w,d.uid,d.from,delay+.03));
      }
      duration=finish.schedule(this,before,a,duration);
      this.until=t+duration;
      // The speed option changes thinking time without retiming the card art.
      const pause=[1.7,1,.4][typeof TP!=='undefined'?TP.opt?.()?.speed:1]??1;
      this.next=this.until+(this.watch?.64:.42)*(Proto.animationRate??1)*pause;
      if(s.over)Gems.end(.2,true);
    },
    burst(q,color,n) {
      B.spray(q.x,q.y,{n,a0:-1.57,spread:5.7,v:112,w:14,s:2.6,life:.4,col:['#fff9cb',color,color]});
    },
    changes(old,a,eaten,next=this.s,slots,combat=false,scored=false,source) {
      // Compare identities, never slots. Deaths, secondary hits and draws can all reorder a row.
      const all = s=>s.pots.flatMap(p=>p.rows.flat());
      const now = new Map(all(next).map(c=>[c.key,c]));
      const jobs = [],fallen=[];
      const direct=a.t==='hit';
      // A scored action plays one impact for the group. Keep the feedback
      // for ordinary plays and reduced motion when no cast accompanies it.
      const voiced=scored || (!B.calm && combat);
      const hit=combat && (direct ? {strike:power(old.pots[a.p].rows[old.turn][a.i])} : this.s.combat);
      if (hit) {
        const w=old.turn, at=this.at(a.p,w,a.i), to=this.target(a,w);
        const extra=hit.chain!=null ? this.at(a.p,1-w,hit.chain) : null;
        const heal={x:this.pot(a.p).x,y:w?this.L.m0+11:this.L.m1-11};
        jobs.push(()=>{
          const id=old.pots[a.p].rows[w][a.i].id;
          this.impact={t:Proto.t,p:a.p,hit,from:at,to,extra,heal,id,direct,finisher:fallen.some(d=>d.w!==w && d.killer===id && death.signature(id)),
            rim:direct?{rx:this.L.pw*.43,ry:Math.min(this.L.gapMid*.34,this.L.pw*.25)}:null,
            word:direct?'':a.t==='shatter'?'SHATTER':impactName(hit)};
        });
      }
      // Stack changes at the same card together, clear of its ATK and HP badges.
      const stacks=new Map();
      const pop = (b,text,color) => {
        if (!stacks.has(b)) {
          const lines=[];
          stacks.set(b,lines);
          jobs.push(()=>{
            // The suit and card text can hit the same slot in quick succession.
            this.pops=this.pops.filter(p=>p.at.x!==b.x || p.at.y!==b.y);
            this.pops.push({at:b,lines,t:Proto.t,d:b.over?.41:b.vacating?.34:.58});
          });
        }
        stacks.get(b).push({text,color});
      };
      for (const p of old.pots) {
        const q=next.pots[p.i], mid=this.pot(p.i);
        p.rows.forEach((row,w)=>{
          const hp=q.hp[w]-p.hp[w];
          if (hp) pop({...mid,y:w?this.L.m0+14:this.L.m1-10},(hp>0?'+':'')+hp,hp>0?GOOD:BAD);
          row.forEach((c,i)=>{
            const x=now.get(c.key), id=uid(c), index=slots?.get(c.key)?.i??i;
            if (!x && a.t==='fold') return;
            const r=this.at(p.i,w,index);
            if (q.rows[w].indexOf(x)!==index) r.vacating=true;
            if (x && r.vacating) r.follow=id;
            const effect=(s,col)=>{
              pop(r,s,col);
              const recoil=col===BAD ? 136 : 58;
              jobs.push(()=>B.kick(id,0,w?-recoil:recoil,col===BAD?(w?-1:1)*1.9:0));
            };
            const attacker=hit && w===old.turn && p.i===a.p && i===a.i;
            if(x && !B.calm && hit && a.t==='attack' && !hit.blocked &&
                w!==old.turn && p.i===a.p && i===a.j && death.signature(p.rows[old.turn][a.i].id))
              // Lift damage away from the returning attacker and its counter.
              r.stroke=w?-1:1;
            // Counterdamage travels with the returning attacker. At contact,
            // offset it toward home so both sides of a trade remain legible.
            if(attacker && a.t==='attack' && !B.calm) {
              r.counter=w?-1:1;
              if(x)r.follow=id;
              else {
                const pos=B.of(id);
                if(pos){r.x=pos.x;r.y=pos.y+r.counter*34*r.s;}
              }
            }
            if (c.shield && !x?.shield && x) {
              const spent=attacker && a.t==='shatter';
              if(!spent && !B.calm)jobs.push(()=>this.breaks.push({at:r,t:Proto.t,w}));
              // A blocked clash already has its label in the centre of the pot.
              if(!spent && !(hit?.blocked && a.t==='attack' && !attacker))effect('BREAK',ice);
              else if(!spent)jobs.push(()=>B.kick(id,0,w?-58:58,0));
              if (!voiced) jobs.push(()=>B.say('tpFrost'));
            }
            if (!c.shield && x?.shield) effect('SHIELD',ice);
            // On lethal damage the rules clamp HP to zero. Show the entire
            // hit, including any excess actually dealt on this frame.
            if(!x)r.over=next.overkill?.[c.key]??0;
            const change=(x?.hp || 0)-c.hp-(r.over||0), gain=x ? power(x)-power(c) : 0;
            // Turn bonuses have a single cue and badge sweep, even with a full row.
            if(a.t==='end' && w===next.turn && gain===F.STAKES && gain>0 && !change)return;
            const paired=change>0 && gain>0 && x.max>c.max;
            if (paired) effect('+'+gain+'/+'+change,GOOD);
            else if (change && c.key!==eaten) effect((change>0?'+':'')+change,change>0?GOOD:BAD);
            if (x?.chasing && !c.chasing) pop(r,'RUSH',GOOD);
            if (!x) {
              // A hooked card has already sunk below the felt. Keep
              // only the departing legend's after-effect, never reprint it.
              const offer=c.key===eaten && this.sequence?.hooked;
              const consumed=offer && offer.key===c.key;
              if(consumed && !death.signature(c.id))return;
              const b=combat && B.of(id);
              const from=b?{x:b.x,y:b.y,s:b.s}:r;
              // Separate a dying attacker from its opponent, even if
              // both fell in the same exchange at the defender's slot.
              const dx=attacker?(r.x-from.x)*.18:4*(i-1);
              const dy=(w?-1:1)*(attacker?23:5);
              // A simultaneous trade credits the defender too. For Blade,
              // Shatter, ricochets and Arrival, use the recorded cast's
              // source slot, even if a previous hit removed that card.
              const killer=combat && a.t==='attack' && p.i===a.p
                ? old.pots[a.p].rows[1-w][attacker?a.j:a.i]?.id
                : source && source.p===p.i && source.w!==w && next.event!=='sacrifice'
                  ? source.id : undefined;
              if(!B.calm && (death.signature(killer)||death.signature(c.id)))r.finisher=w?1:-1;
              // Chain and Farewell can take a second card from this row.
              // Only move aside for cards still here when the row closes.
              const settled=this.s.pots[p.i].rows[w];
              fallen.push({...from,c,p:p.i,w,dx,dy,over:r.over,eaten:c.key===eaten,killer,
                home:attacker?this.at(p.i,w,index):null,space:row.length>1?.77:1,
                vacancy:!attacker && index<settled.length
                  ? this.at(p.i,w,slots?.get(settled.at(-1).key)?.i??settled.length) : null,
                offerDelay:consumed?.24*offer.d:undefined});
              if (B.calm && !voiced) jobs.push(()=>B.say('tpCut',0));
            } else {
              if (gain>0 && !paired) effect('+'+gain+' ATK',GOOD);
              if (!voiced && (gain>0 || change>0 || (!c.shield && x.shield))) jobs.push(()=>B.say('tpUp',1));
            }
          });
        });
      }
      return ()=>{
        jobs.forEach(f=>f());
        if(fallen.length)death.begin(this,fallen);
      };
    },
    // Legal targets, previews and pointer releases all use the same option objects.
    preview(a,plan) {
      const c=this.sel.c, p=this.s.pots[a.to ?? a.p], row=p.rows[0], foe=p.rows[1];
      if (a.t==='hit') return power(c)>=p.hp[1]?(F.wins(this.s,0)?'WIN MATCH':'TAKE POT'):'-'+power(c)+' HP';
      if (a.t==='attack' || a.t==='shatter') {
        const e=foe[a.j], strike=a.t==='shatter'?F.shatter:F.clash(c,e).strike;
        return e.shield?'BLOCK':'-'+strike;
      }
      if (a.t==='move') {
        const free=F.moveCost(this.actor,c)===0;
        const text=[free?'FREE':'1 MANA'];
        const entry=plan || F.entryPreview(c,p,0);
        if (entry && (entry.target || entry.allies.length || F.arrivalTraits.has(cards[c.id].ruleKeys[0]))) text.push('ARRIVAL');
        if (has(c,'flank') && !c.flanked && foe.some(x=>x.hp<x.max)) text.push('+1 ATK');
        if (has(c,'ferry') && !c.ferried && F.ferryTarget(row,c)) text.push('HEAL');
        if (row.some(x=>has(x,'welcome') && !x.welcomed)) text.push('+1 ATK');
        if (has(c,'veil') && !c.veiled) text.push('SHIELD');
        return text.join(' ');
      }
      if (F.arrives(c,p)) {
        const {sacrifices,damaged}=plan || F.entryPreview(c,p,0);
        if (has(c,'offer')) return !sacrifices.length?'NO ALLY':sacrifices.length===1?'SACRIFICE +'+F.offering+'/+1':'CHOOSE ALLY';
        if (has(c,'relay') && F.relayReady(this.actor,p) || has(c,'chase') && damaged) return 'GAIN RUSH';
        if (has(c,'wake') && F.wakeReady(p,0) && this.actor.deck.length) return 'DRAW 1';
        if (has(c,'escort') && row.some(x=>has(x,'guard'))) return '+1 ATK';
        if (has(c,'hunt') && damaged) return 'HUNT';
        if (has(c,'repair') && p.hp[0]<F.MAX) return '+'+Math.min(2,F.MAX-p.hp[0])+' HP';
        if (F.arrivalTraits.has(cards[c.id].ruleKeys[0])) return 'ARRIVAL';
      }
      return 'PLAY';
    },
    tag(s,x,y,col) { table.tag(s,x,y,col); },
    zone(p,plan) {
      const g=UI.g,L=this.L,x=L.px(p.i), mid=this.pot(p.i), cx=mid.x, cy=mid.y;
      const a=this.actions.find(a=>a.j==null && (a.to ?? a.p)===p.i);
      const active=a && this.aim===a;
      const lead=p.hp[0]===p.hp[1]?null:+(p.hp[1]>p.hp[0]);
      if (lead!=null || a) {
        const side=a ? +(a.t==='hit') : lead;
        const glow=g.createLinearGradient(x,side?L.py:L.py+L.ph,x,cy);
        glow.addColorStop(0,active?'rgba(255,206,98,.49)':side?'rgba(211,68,54,.21)':'rgba(255,166,66,.25)');
        glow.addColorStop(1,'rgba(0,0,0,0)');
        g.fillStyle=glow; g.fillRect(x,L.py,L.pw,L.ph);
      }
      const folded=p.owner!==null && (B.calm || finish.age(this,p)>=0);
      const fold = p.owner===null && !this.sel && this.moves.find(a=>a.t==='fold' && a.p===p.i);
      // Clear the active lane while its summon props cross the health readout.
      const showCard=this.arrivals.find(e=>e.hero && e.p===p.i && Proto.t<e.t);
      // Keep weapon silhouettes clear from the handoff to the hit.
      // Keep the travel path clear while the attacker springs back.
      let cover=this.wind?.back && this.wind.a.p===p.i ? 1 : 0;
      for(const e of this.sequence?.casts||[]) {
        if(e.from.p!==p.i || e.to.hp || e.kind==='leaf' || e.kind==='draw') continue;
        const t=Proto.t-e.t;
        cover=Math.max(cover,smooth(brush.seg(t,-.16,0))*(1-smooth(brush.seg(t,.72*e.d,e.d))));
      }
      if (showCard) {
        const q=1+(Proto.t-showCard.t)/showCard.duration;
        cover=Math.max(cover,smooth(brush.seg(q,.04,.22))-smooth(brush.seg(q,.87,1)));
      }
      g.save();
      g.globalAlpha*=1-cover;
      if (this.fight?.action.p!==p.i || (!this.grip && L.gapMid>=80)) table.health(this,p,lead,fold,folded);
      g.restore();
      const offer=this.offer;
      if (offer?.p===p.i) {
        table.prompt(L,'SACRIFICE',cx,cy,true,true);
      } else if (folded) {
        g.fillStyle='rgba(6,8,10,.4)';g.fillRect(x,L.py,L.pw,L.ph);
        finish.locked(this,p,cx,cy);
      } else if (a) {
        const area=this.area(a);
        table.destination(this,p,a,active,this.preview(a,plan));
        if(active && (a.t==='play' || a.t==='move'))this.landingPreview(p);
        tap(area.x,area.y,area.w,area.h,'to'+p.i,()=>this.act(a),{pad:0});
      } else if (this.impact?.p===p.i && this.impact.word && !this.sel && !this.wind) {
        const age=Proto.t-this.impact.t, {word}=this.impact;
        const col=word==='SLAY'||word==='DODGE'?mint:word==='RAVAGE'?HOT[1]:ice;
        g.save();
        g.globalAlpha=clamp((.66-age)*7,0,1)*(B.calm?1:smooth((age-.1)/.1));
        label(word,cx,cy+(B.calm?0:5*(1-ease(age,.15))),col);
        g.restore();
      } else if (this.fight?.action.p!==p.i && this.wind?.a.p!==p.i &&
          !(this.grip && this.sel.p===p.i) && !showCard && cover<.01) {
        table.neutral(L,p,cx,cy);
      }
    },
    landingPreview(p) {
      const L=this.L,g=UI.g,r=this.rect(p.i,0,p.rows[0].length);
      if(this.sel.hand && U.Drag)return;
      const k=B.calm?1:smooth(clamp((Proto.t-this.aimAt)/.095,0,1));
      g.save();g.globalAlpha*=k;
      g.fillStyle='#12251c';
      g.fillRect(r.x+3,r.y+3,r.w-6,r.h-6);
      g.globalAlpha*=.66;
      C.small(this.sel.c,r.x,r.y,L.z,false,{free:true});
      g.restore();
    },
    carry(key,z,c) {
      // Follow quick sweeps. Once the player pauses over a legal pot, lift
      // the print just above its slot, leaving the centre preview readable.
      let x=Mouse.x,y=Mouse.y-(Stage.touch?26:0),scale=Math.max(1.25,z);
      const a=this.aim;
      if(a?.t==='play'){
        const slot=this.at(a.p,0,this.s.pots[a.p].rows[0].length);
        const k=B.calm?1:smooth(clamp(((Proto.t-this.aimAt)/(Proto.animationRate??1)-.055)/.089,0,1));
        x=lerp(x,slot.x+clamp((x-slot.x)*.04,-3,3),k);
        y=lerp(y,slot.y-3,k);
        scale=lerp(scale,slot.s*1.055,k);
      }
      const mass=fx.heft(power(c)),dx=x-(B.of(key)?.x??x);
      const speed=(44-14*mass)/(Proto.animationRate??1);
      return B.body(key,x,y,scale,{k:speed*speed,c:1.64*speed,kr:670,cr:30,
        r:a?.t==='play'?0:clamp(.022+dx*.003,-.133,.133)});
    },
    piece(q,r,z,options={}) {
      const g=UI.g, {c,p,w,i,hand}=q, key=uid(c), x=r.x+r.w/2, y=r.y+r.h/2;
      const selected=this.sel?.c===c, drag=selected && U.Drag;
      const flying=hand && B.of(key)?.fly;
      const box=hand?r:this.targetBox(p,w,i);
      const hover=!this.wind && !flying && (options.hover ?? over(box.x,box.y,box.w,box.h));
      const offer=this.offer;
      const choosing=offer && !hand && !w && p===offer.p;
      const pick=choosing ? offer.items.indexOf(i) : -1;
      const target=pick>=0 ? this.legal[pick] : !hand && w && this.actions.find(a=>a.j===i && a.p===p);
      const fight=!hand && this.fight?.action.p===p && this.fight;
      const offered=pick>=0 && this.aim===target;
      const aimed=offered || fight && target===fight.action;
      const suit=options.plan;
      const forced=!w && suit?.sacrifices.length===1 && suit.sacrifices[0].key===c.key;
      const legal=!hand && !w && this.moves.filter(a=>a.p===p && a.i===i && a.t!=='play');
      const ready=legal?.length>0, active=!!(target && !fight || aimed || selected || hover);
      if (hover && !this.landing && !(this.busy && this.s.combat)) this.inspect=c;
      const click=()=>{
        if (target) this.act(target);
        else if (this.s.choice) return;
        else if (w || !this.mine) { this.focus=c; this.clear(); }
        else this.select(q);
      };
      if(!flying)tap(box.x,box.y,options.hitW??box.w,box.h,pick>=0?'pick'+pick:'card'+key,click,
        {pad:0,drag:offer?this.offerDrag(q):!w?this.drag(q):null});
      // Keep the top corners of a readied card below the turn instructions.
      const raise=hand && (hover || selected) && !B.calm?Math.max(0,this.L.hy-this.L.say.y-this.L.say.h-4*z):0;
      // A press settles the near edge into the felt before lifting it.
      // Use the existing body so a tap, a drag and a cancelled press all
      // start their next movement at the position the player actually saw.
      const pressed=!B.calm && !U.Drag && !w && !this.s.choice && this.mine &&
        (hand || ready) && U.Press?.h?.id==='card'+key;
      let b;
      if(pressed) {
        const age=Proto.t-U.Press.t,mass=fx.heft(power(c));
        if(age>.012 && !hand && !(selected && this.skill) &&
           legal.some(a=>a.t==='attack'||a.t==='hit'))this.liftCard(c,p);
        const lift=smooth(brush.seg(age,.018,.071+.034*mass));
        const tilt=clamp((U.Press.x-x)/(22*z),-1,1);
        const dip=3*(1-lift),up=lift*(hand?4:9)*z;
        b=B.body(key,x,y-raise+dip-up,z*(.974+.122*lift),
          {k:1280-470*mass,c:43,kr:710,cr:30,r:tilt*(.082*lift-.021)});
      } else b=drag && hand ? this.carry(key,z,c) :
        B.body(key,x,y-raise,z,hand?{k:780,c:46,kr:645,cr:39,r:hover?-.023:0}:{});
      if (this.grip?.c===c) b={...b,...this.grip.pose};
      if (this.wind?.c===c && !B.calm) b={...b,...fx.wind(this.wind,Proto.t-this.wind.t)};
      const poor=hand && !this.s.turn && cards[c.id].cost>this.s.players[0].mana;
      const raised=b.fly && this.arrivals.find(e=>e.hero && e.key===key);
      const draw=()=>{
        if (b.hide) return;
        const moving=b.fly || drag || pressed || this.wind?.c===c;
        const x0=b.x-b.s*CW/2,y0=b.y-b.s*CH/2;
        const locked=this.wind?.back && this.wind.defender===c &&
          (!this.wind.lockAt || Proto.t-this.wind.t>=this.wind.lockAt);
        if (!moving && (ready || c.shield || target || locked))
          table.outline(b,!!(target || locked),!!(aimed || locked),c.shield,pick>=0,hover);
        // Print the stationary reveal at native resolution, including the pixel badges.
        if(raised && !b.r && b.s>1.2 && b.turn===1) {
          U.card(g,C.view(c),x0,y0-b.h,{z:b.s,free:true,enlarged:true});
          return;
        }
        const flip=b.fly?.flip;
        const print=C.view(c);
        if(this.dawn && Proto.t-this.dawn.t<this.dawn.times.get(c.key))print.v-=F.STAKES;
        B.put(b,print,{free:!hand,tucked:options.tucked && !active && !b.fly,poor:poor && !active && !b.fly,sel:active && !b.fly && !target && !pressed && !(drag && this.grip),
          enlarged:b.s>1.2,back:flip?this.backOf(+!hand):null,turn:flip?b.turn:1},0,pressed?12*brush.seg(Proto.t-U.Press.t,.036,.136):drag && !this.grip?15:raise);
        // The sequence snapshot owns the block until contact, including
        // Shields granted by other cards and while aiming an attack.
        if (!hand && !b.fly && c.shield) table.barrier(b);
        if (moving || hand) return;
        if (has(c,'guard') || c.shield) table.status(b,has(c,'guard'),c.shield);
        if (pick>=0) {
          if(!this.aim || offered)this.tag(hover||offered?'DIES':'PICK',b.x,y0+CH*b.s-15,hover||offered?BAD:HOT[0]);
        }
        else if (choosing && i===offer.source) this.tag('+'+F.offering+'/+1',b.x,y0+CH*b.s-15,GOOD);
        else if (forced) this.tag('DIES',b.x,b.y,BAD);
        else if (suit?.target===c) this.tag(c.shield?'BLOCK':c.hp<=suit.damage?'DIES':'-'+suit.damage+' HP',b.x,b.y,c.shield?ice:BAD);
        else if (suit?.allies.includes(c)) this.tag('+1/+1',b.x,b.y,GOOD);
        else if (fight && w && fight.report.chain.includes(i)) {
          const uncertain=fight.report.chain.length>1;
          this.tag(uncertain?'?':c.shield?'BLOCK':'-1',b.x,b.y,uncertain?HOT[1]:c.shield?ice:BAD);
        } else if (aimed || target && !fight) {
          // Leave the pointer and the middle of the illustration clear.
          const dy=aimed && U.Drag ? (this.grip || Mouse.y>b.y-6 ? -13 : 12) : 0;
          this.tag(this.preview(target),b.x,b.y+dy*b.s,c.shield?ice:BAD);
        }
        else if (fight && selected && !drag) this.counterTag(fight,b.x,b.y);
        else if (ready && !this.sel) {
          const can=t=>legal.some(a=>a.t===t);
          const guard=has(c,'guard');
          table.readyAt(b,can('attack') || can('hit')?'attack':can('move')?'move':'use',
            c.shield && guard || b.s*CW<40 && (c.shield || guard));
        }
      };
      if (raised) this.raised={key,draw:()=>summons.print(raised,b,draw)};
      else if (!hand && this.sequence?.hooked?.key===c.key) sequence.submerge(this,g,draw);
      else if (pressed || drag || b.fly || this.wind?.c===c || hand && active) this.late.push(draw);
      else draw();
    },
    counterTag(fight,x,y) {
      const c=this.sel.c;
      if (fight.action.t==='shatter') this.tag('SPEND',x,y,ice);
      else if (!fight.report.counter) this.tag('DODGE',x,y,mint);
      else this.tag(c.shield?'BLOCK':'-'+fight.report.counter,x,y,c.shield?ice:BAD);
    },
    // Only the board, two piles and the revealed number of backs exist
    // during the opening. No actions, deck inspector or hand hit targets.
    openingTable(drawn,opponent,landed){
      const L=this.L=U.layout(3,true,true,true);
      D.N[0]=F.SIZE-drawn;D.N[1]=F.SIZE-opponent;
      this.tags=[];
      this.top(landed);
      TPLook.drawTable(L,L.ty);
      table.seats(L);
      for(const pot of this.s.pots)this.zone(pot);
      D.draw(0);
      Mouse.hits=[];U.lists.length=0;U.TIP=U.HOVER=null;
    },
    handLayout(){
      const L=this.L,n=this.s.players[0].hand.length;
      const z=Math.min(L.hz,(H-L.hy-7)/CH,Math.max(.97,L.hw/Math.max(1,n*53-9)));
      const step=Math.min(53*z,(L.hw-CW*z)/Math.max(1,n-1));
      const start=L.hx+(L.hw-CW*z-step*(n-1))/2;
      return {n,z,step,start,slots:()=>Array.from({length:n},(_,i)=>({
        x:start+i*step+CW*z/2,y:L.hy+CH*z/2,z
      }))};
    },
    hand() {
      const L=this.L, hand=D.hand(0), {n,z,step,start}=this.handLayout();
      D.draw(0);
      hand.forEach((v,i)=>{
        const c=this.s.players[0].hand.find(c=>uid(c)===v.uid);
        const x=start+i*step, hitW=i===n-1?CW*z:step;
        const r={x,y:L.hy,w:CW*z,h:CH*z};
        this.piece({c,hand:true,i:this.s.players[0].hand.indexOf(c)},r,z,
          {hover:over(x,r.y-4,hitW,r.h+6),hitW,tucked:step<48*z});
      });
    },
    top(visible){
      const L=this.L,g=UI.g, x=L.past.x-4;
      const word=this.watch?this.teams[1].toUpperCase():this.opponent;
      const T=bigText(word,1,CREAM,{outline:INK});
      blade(g,x-6,4,T.tw+26,17,6,6,steel); drawT(g,T,x+8,6);
      this.pileX=x+T.tw+35; this.theirY=14;
      D.draw(1);
      const hand=visible==null?D.hand(1):D.hand(1).slice(0,visible), st=Math.min(10,60/Math.max(1,hand.length-1));
      this.theirX=this.pileX+20;
      hand.forEach((v,i)=>{
        const px=this.pileX+20+i*st;
        if(this.returning.get(v.uid)>Proto.t)return;
        this.returning.delete(v.uid);
        B.seat(v.uid,px+7,12,.32);
        g.save(); g.translate(px,3); g.scale(14/18,14/18);
        CardFace.put(g,CardFace.back(18,24,this.backOf(1)),0,0);
        g.restore(); this.theirX=px+14;
      });
      const mw=Gems.row(1,{x1:L.tx+L.tw,y:4,h:17,small:true});
      const start=this.theirX+10, w=L.tx+L.tw-mw-start-5;
      const s=this.s, log=this.sequence ? this.sequence.view.text : s.log[0], planned=s.players[s.turn].turn;
      const text=log && uiTextW(log)<w-14 ? log : planned>=F.CAP?'HIGH STAKES  +3 ATK':this.teams[1].toUpperCase();
      if (uiTextW(text)+12<w) {
        slab(g,start,2,uiTextW(text)+12,19,5,'#1d2a22');
        uiText(text,start+7,15,{color:CREAM}); g.fillStyle=GOOD; g.fillRect(start,20,uiTextW(text)+12,1);
      }
    },
    message() {
      const c=this.sel?.c, a=this.actions, can=k=>a.some(x=>x.t===k);
      const q=this.s.choice;
      if (this.mine && q?.type==='offer')
        return 'Choose an ally to sacrifice.';
      if (this.notice?.end>Proto.t) return this.notice.text;
      if (this.s.over) return 'Match complete.';
      if (this.watch) return this.paused?'Paused':this.teams[this.s.turn]+' to act.';
      if (this.s.turn) return 'Waiting for your opponent.';
      if (this.wind) return title(this.wind.c)+' attacks.';
      if (this.busy) return this.s.combat?.slay ? 'Slay restored '+this.s.combat.slay+(this.s.combat.pot?' pot HP.':' HP.') : '';
      if (this.fight) {
        const {action,report:f}=this.fight, tags=[];
        const target=this.s.pots[action.p].rows[1][action.j];
        if (f.ravage) tags.push('Ravage +'+f.ravage+' ATK');
        if (f.slay) tags.push('Slay +'+f.slay+(f.pot?' pot HP':' HP'));
        if (f.attacker.gain) tags.push('You gain +'+f.attacker.gain+' ATK');
        if (f.defender.gain) tags.push('Enemy gains +'+f.defender.gain+' ATK');
        if (!f.defender.max && has(target,'revenge')) tags.push('Farewell hits your row');
        if (f.chain.length) tags.push(f.chain.length>1?'Chain hits one of the marked enemies.':'Chain hits the other enemy.');
        if (tags.length) return tags.join('   /   ');
        if (this.skill) return 'Spend Shield. Keep your attack.';
        if (!f.counter) return 'Dodge the counterattack.';
        if (c.shield) return 'Shield blocks the counterattack.';
        if (f.blocked) return 'Their Shield blocks your attack.';
        return 'Both cards deal damage together.';
      }
      if (this.skill==='shatter') return 'Choose a defender to hit for '+F.shatter+'.';
      if (this.sel?.hand) {
        const need=cards[c.id].cost-this.actor.mana;
        return need>0?'Need '+need+' more mana.':a.length?'Choose a pot.':'No open slots.';
      }
      if (this.aim?.t==='move')
        return F.moveCost(this.actor,c)===0?'Free move.':'Move costs 1 mana.';
      if (!this.aim && can('move') && (can('attack') || can('hit')))return 'Drag to attack or move.';
      if (can('attack')) return Stage.touch?'Drag to a defender to preview.':'Point at a defender to preview.';
      if (can('hit')) {
        const p=this.s.pots[this.sel.p];
        if (power(c)>=p.hp[1]) return F.wins(this.s,0)?'This strike wins the match.':'This strike takes the pot.';
        return 'Strike the highlighted pot.';
      }
      if (can('move')) return 'Choose a new pot.';
      if (c) return c.used?'Already attacked.':c.fresh?'Can attack next turn.':'No legal targets.';
      if (this.s.passed && !this.s.acted) return 'Pass to settle open pots by HP.';
      if (this.moves.some(a=>a.t==='attack'||a.t==='hit')) return 'Drag to attack or move.';
      if (this.moves.some(a=>a.t==='play')) return 'Drag a card to a pot.';
      if (this.moves.some(a=>a.t==='move')) return 'Move a Leaf or end your turn.';
      return this.actor.coin?'Use +1 mana or end your turn.':'End your turn.';
    },
    strip() {
      const g=UI.g, L=this.L, {x,y,w,h}=L.say, c=this.sel?.c;
      const turn=this.s.turn, my=!turn, pl=this.s.players[0];
      const word=this.watch?this.teams[0].toUpperCase():my?'YOUR TURN':'THEIR TURN';
      const T=bigText(word,1,my?HOT[0]:STILL,{outline:my?HOT[4]:INK}), lw=T.tw+22;
      slab(g,x+3,y+3,w-6,h,5,SHADE); slab(g,x,y,w-6,h,5,SLAB);
      if (my) blade(g,x,y,lw,h,5,0,steel); else slab(g,x,y,lw,h,5,'#2c2022');
      drawT(g,T,x+10,y+(h-11)/2);
      const coin=this.moves.find(a=>a.t==='coin');
      if (pl.coin) btn(x+w-64,y,62,h,'+1 MANA',{id:'coin',off:!coin,hot:!!coin,small:true,click:()=>this.act(coin)});
      const want=this.sel?.hand?cards[c.id].cost:this.actions.some(a=>a.t==='move')?F.moveCost(pl,c):0;
      const mw=Gems.row(0,{x1:x+w-(pl.coin?68:4),y,h,want,held:!!want,uid:c && uid(c)});
      const width=w-lw-mw-(pl.coin?81:16), msg=this.message();
      if (this.offer && uiTextW(msg)>width) {
        uiText('Choose an ally.',x+lw+8,y+h/2+3,{color:CREAM}); return;
      }
      const lines=uiWrapLines(msg,width);
      if (lines.length>1) {
        const tip=uiWrapLines(msg,Math.min(195,L.tw-10));
        const tw=Math.max(...tip.map(s=>uiTextW(s)))+16, th=tip.length*10+7;
        const xx=x+lw+5, yy=y-th-4;
        U.panel(xx,yy,tw,th,{hot:false}); tip.forEach((s,i)=>uiText(s,xx+8,yy+11+i*10,{color:CREAM}));
      } else uiText(msg,x+lw+8,y+h/2+3,{color:CREAM});
    },
    controls() {
      const s=this.s, {x,y,w}=this.L.side;
      const third=w/3, dy=Stage.touch?8:0, bottom=H-47-dy;
      table.inset(x+1,y,w-2,33,'#946538','#201417',5);
      finish.score(this,x,y,w);
      const high=this.actor.turn>=F.CAP;
      center(high?'HIGH STAKES   +3 ATK':'FIRST TO TWO',x+w/2,y+26,high?HOT[1]:CREAM);
      const end=this.moves.find(a=>a.t==='end');
      const done=end && !this.moves.some(a=>!['end','coin','fold'].includes(a.t));
      const main=s.over?'RESULT':this.watch?(this.paused?'RESUME':'PAUSE'):'END TURN';
      table.action(x,bottom,w,23,main,{hot:!!done || s.over,off:!s.over && !this.watch && !end,
        side:'TURN '+this.actor.turn,click:()=>{
          if (s.over) this.showResult=true;
          else if (this.watch) this.paused=!this.paused;
          else this.act(end);
        }});
      const cancel=!!this.sel;
      btn(x,bottom+27,third-1,17+dy,cancel?'CANCEL':'HINT',{id:'hint',small:true,off:!this.mine || !!s.choice,
        click:()=>cancel?this.clear():this.hint()});
      btn(x+third,bottom+27,third-1,17+dy,'RULES',{id:'rules',small:true,click:()=>{ this.modal='rules'; }});
      btn(x+2*third,bottom+27,third-1,17+dy,'QUIT',{id:'quit',small:true,click:()=>{ this.modal='leave'; }});
      const skill=this.sel && !this.sel.hand && this.moves.find(a=>a.p===this.sel.p && a.i===this.sel.i && a.t==='shatter');
      if (skill) btn(x,bottom-24,w,20,this.skill?'BACK TO ATTACK':'SHATTER',
        {id:'skill',hot:true,drag:this.drag(this.sel,skill.t),click:()=>{ this.skill=this.skill?null:skill.t; }});
      const source=this.sequence && this.sequence.view.pots.flatMap(p=>p.rows[s.turn]).find(x=>x.key===this.sequence.focus);
      const inspect=this.wind?.c || this.landing?.c || source || this.inspect || this.sel?.c || this.focus;
      const hidden=inspect && s.players[0].hand.includes(inspect) && (D.waits(uid(inspect)) || B.of(uid(inspect))?.fly?.flip);
      const c=hidden?null:inspect;
      let context='';
      if (this.sel?.c===c && c) {
        if (cards[c.id].leaf && !this.sel.hand) {
          const ally=F.leftBehind(s.pots[this.sel.p],0,c);
          if (ally) context=title(ally)+' gains Shield on departure.';
          else if (!this.actions.length && !s.players[0].mana && F.moveCost(s.players[0],c)) context='Move costs 1 mana.';
        }
        if (c.visited && cards[c.id].arrival && (this.sel.hand || cards[c.id].leaf)) {
          const fresh=s.pots.filter(p=>p.owner===null && F.arrives(c,p)).map(p=>name(p.i));
          context=fresh.length ? 'Arrival in '+fresh.join(' / ') : 'Arrival spent';
        }
        if (this.sel.hand && has(c,'wake') && !this.actor.deck.length) context='Empty deck. No draw.';
      }
      // The large card still offers its glossary. Keep the destinations clear while aiming.
      const aiming=this.actions.length || s.choice?.type==='offer';
      C.inspect(c,this.L.side,47,bottom-(skill?30:6),context,!!(this.inspect || Stage.touch && this.sel) && !this.modal && !aiming);
    },
    aimLine() {
      const q=this.sel;
      if (!U.Drag || !q || q.hand) return;
      const from=this.grip?.pose||this.at(q.p,0,q.i), a=this.aim;
      if (this.grip && a?.t!=='move')return;
      if (a?.t==='hit') {
        const end=this.pot(a.p);
        const closing=power(q.c)>=this.s.pots[a.p].hp[1];
        end.y+=closing && this.L.gapMid>=94?23:13;
        table.aim(this,from,end,false);
      } else if (a?.t==='move') {
        const entry=this.at(a.to,0,this.s.pots[a.to].rows[0].length);
        table.aim(this,from,entry,true);
      } else table.aim(this,from,isFight(a)?this.target(a):Mouse,isFight(a));
    },
    effects() {
      const g=UI.g,t=Proto.t;
      this.deaths=this.deaths.filter(d=>t-d.t<d.life);
      if(this.deaths.length) {
        g.save();
        const {tx,ty,tw,th}=this.L;
        g.beginPath();g.rect(tx,ty,tw,th);g.clip();
        for(const d of this.deaths)death.paper(d,t-d.t);
        g.restore();
      }
      B.drawBits();
      this.pops=this.pops.filter(p=>t-p.t<p.d);
      this.breaks=this.breaks.filter(e=>t-e.t<.435);
      // Follow by identity through a rebound or a change of slot.
      for (const {at,t:start} of [...this.pops,...this.breaks]) if (at.follow) {
        const b=B.of(at.follow);
        if (b && (!b.fly || at.counter)) {
          const offset=at.counter?at.counter*34*at.s*(1-brush.seg(t-start,.1,.31)):0;
          at.x=b.x; at.y=b.y-b.h+offset;
        }
      }
      if (this.raised || this.dawn || this.breaks.length || this.deaths.length || this.impact || this.pops.length || this.sequence?.casts.length) fx.pixels(()=>{
        if(this.dawn)fx.stakes(this,this.dawn,t-this.dawn.t,true);
        if (this.impact) fx.impact(this.impact,t-this.impact.t);
        if(this.deaths.length) {
          const q=UI.g,{tx,ty,tw,th}=this.L;
          q.save();q.beginPath();q.rect(tx,ty,tw,th);q.clip();
          for(const d of this.deaths)death.ashes(d,t-d.t);
          for(const d of this.deaths)if(!d.vacancy)death.farewell(d,t-d.t);
          q.restore();
        }
        sequence.paint(this,false);
        for(const e of this.breaks)fx.breakShield(e.at,t-e.t,e.w);
        if(this.raised)for(const e of this.arrivals)summons.reveal(e,this.L,t-e.t);
        for (const p of this.pops) {
          const positive=p.lines.find(l=>l.text[0]==='+' || l.text==='SHIELD');
          if (positive) fx.reward(p.at,t-p.t,positive.color===ice?paint.ice:paint.wind);
          if (!this.impact && p.at.over==null && p.lines.some(l=>l.color===BAD)) {
            for(const m of [-1,1]) fx.sparks(t-p.t,p.at.x,p.at.y,paint.fire,m,-.7,8,173);
          }
        }
      });
      for (const {at,lines,t:start,d} of this.pops) {
        const u=(t-start)/d, lift=B.calm?0:1-(1-u)**3;
        const y=at.y+(at.finisher ? at.finisher*(6+29*lift)*at.s :
          at.stroke ? at.stroke*(6+14*lift)*at.s : at.s ? (4-8*lift)*at.s : -17*lift);
        const compact=at.s<.9 || lines.length>2;
        g.save(); g.globalAlpha=clamp(3-3*u,0,1);
        lines.forEach(({text,color},i)=>{
          const cy=y+(i-(lines.length-1)/2)*(compact?10:14);
          const size=!compact && lines.length===1 && text.length<4 ? 2 : 1;
          if (at.s && bigText(text,size,color).tw>CW*at.s) center(text,at.x,cy+3,color);
          else if(at.over && color===BAD && !B.calm) {
            const kick=Math.sin(Math.PI*brush.seg(t-start,.108,.243));
            const zoom=1+kick*(.15+.03*Math.min(at.over,6));
            g.save();g.translate(at.x,cy);g.scale(zoom,zoom);
            label(text,0,0,kick>.55?'#fff4bf':'#ff884f',size);
            g.restore();
          } else label(text,at.x,cy,color,size);
        });
        g.restore();
      }
    },
    draw() {
      const L=this.L=U.layout(3,true,true,true), g=UI.g;
      this.tags=[]; this.late=[]; this.inspect=null; this.raised=null;
      if(!U.Press)this.pickup=null;
      this.aim=this.destination(Mouse.x,Mouse.y);
      if (this.impact && Proto.t-this.impact.t>=.66) this.impact=null;
      if (this.landing && Proto.t>=this.landing.until) this.landing=null;
      if (this.sequence && Proto.t>=this.until) this.sequence=null;
      this.planFight();
      this.pull();
      if (this.aim!==this.lastAim) {
        if (this.aim) {
          this.aimAt=Proto.t;
          if (!this.grip?.lock) {B.say('tpOver'); B.buzz(4);}
        }
        this.lastAim=this.aim;
      }
      this.top();
      g.save(); g.translate(0,B.dy);
      TPLook.drawTable(L,L.ty);
      table.seats(L);
      g.save(); g.beginPath(); g.rect(L.tx,L.ty,L.tw,L.th); g.clip();
      this.arrivals=this.arrivals.filter(e=>Proto.t<e.t+e.d && !(e.hero && this.sel));
      this.paths=this.paths.filter(e=>Proto.t-e.t<.35);
      if(this.dawn && Proto.t-this.dawn.t>=this.dawn.span+.27)this.dawn=null;
      const shock=this.impact && Proto.t-this.impact.t<.275;
      if(this.paths.length || this.arrivals.length || this.sequence?.casts.length ||
         shock || this.dawn || this.deaths.some(d=>d.over || d.vacancy)) fx.pixels(()=>{
        if(shock)fx.pound(this.impact,Proto.t-this.impact.t);
        for(const d of this.deaths)death.scorch(d,Proto.t-d.t);
        // Exit behind the surviving prints as they slide to fill the row.
        for(const d of this.deaths)if(d.vacancy)death.farewell(d,Proto.t-d.t);
        if(this.dawn)fx.stakes(this,this.dawn,Proto.t-this.dawn.t,false);
        for(const e of this.arrivals) summons.draw(e,L,Proto.t-e.t);
        sequence.paint(this,true);
        for(const e of this.paths) if(Proto.t>=e.t)fx.travel(e.from,e.to,Proto.t-e.t,e.leaf);
      });
      TPSmall.draw(0); TPSmall.draw(1);
      g.restore();
      if (this.aim) this.aimLine();
      for (const p of this.sequence?.view.pots || this.s.pots) {
        const entry=this.actions.find(a=>(a.t==='play' || a.t==='move') && (a.to??a.p)===p.i);
        const plan=entry && F.entryPreview(this.sel.c,p,0);
        this.zone(p,plan);
        p.rows.forEach((row,w)=>row.forEach((c,i)=>{
          const slot=this.sequence?.slots.get(c.key)?.i ?? i;
          this.piece({c,p:p.i,w,i},this.rect(p.i,w,slot),L.z,{plan});
        }));
        if(this.offer && this.offer.p!==p.i) {
          g.fillStyle='rgba(9,4,12,.46)';
          g.fillRect(L.px(p.i),L.py,L.pw,L.ph);
        } else if(!B.calm) {
          // Pull the light in to the contested pot. Open the rest of the
          // table again immediately when a Leaf is aimed at another pot.
          const lock=this.grip?.lock;
          const strength=lock ? this.grip.load : this.wind ?
            .6+.4*this.wind.load : this.impact && this.impact.word!=='SHATTER' ?
            1-brush.seg(Proto.t-this.impact.t,0,.22) : 0;
          if(strength && (lock?.p??this.wind?.a.p??this.impact?.p)!==p.i){
            g.fillStyle='rgba(8,4,12,'+strength*.31+')';
            g.fillRect(L.px(p.i),L.py,L.pw,L.ph);
          }
        }
      }
      g.restore();
      this.hand();
      sequence.shade(this,g);
      const past=TPHist.line(this);
      this.strip();
      if (past && !U.Drag) {
        if (past.c) this.inspect=past.c;
        const w=196, lines=uiWrapLines(past.notes.join(' '),w-15), h=lines.length*10+12;
        const y=clamp(this.histY-h/2,L.ty,L.ty+L.th-h);
        U.panel(L.tx+4,y,w,h,{hot:false});
        lines.forEach((s,i)=>uiText(s,L.tx+12,y+13+i*10,{color:CREAM}));
      }
      this.controls();
      if (!this.aim) this.aimLine();
      if(this.wind || this.grip) fx.pixels(()=>{
        if(this.wind)fx.rush(this.wind,Proto.t-this.wind.t);
        if(this.grip) {
          const a=this.grip.lock;
          fx.nocked(this.grip,a && this.target(a),Proto.t,
            a?.t==='attack' && this.s.pots[a.p].rows[1][a.j].shield);
        }
      });
      this.late.forEach(f=>f()); B.drawGhosts(); Gems.draw(this.raised?.key); this.effects();
      if(this.offer && U.Drag?.offer===this.offer){
        const q=this.offer,from=this.at(q.p,0,U.Drag.from);
        const to=U.Drag.from===q.source?q.items[this.aim?.i]:q.source;
        const end=this.aim?this.at(q.p,0,to):Mouse;
        from.y-=6*L.z;
        if(this.aim)end.y-=6*L.z;
        table.aim(this,from,end,false);
      }
      // Even mana streaks and loose sparks travel behind the airborne card.
      this.raised?.draw();
      finish.claims(this);
      if (this.fight) {
        const {action,report}=this.fight;
        drawFight(L,this.pot(action.p),action,report,this.s.pots[action.p].rows,this.grip);
        if (U.Drag) {
          const pos=this.grip?.pose||this.at(action.p,0,action.i);
          this.counterTag(this.fight,pos.x,pos.y+(this.grip?11*pos.s:0));
        }
      }
      this.tags.forEach(f=>f());
    }
  };
  return M;
})();
