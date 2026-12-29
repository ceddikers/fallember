'use strict';
// Three Fields Dealer. The engine supplies public positions and disposable action
// branches. Nothing in this search may sample a real hand, deck order or game roll.
function createTPFieldDealer(F, {visible,branch,settle,forecast,previousForecast,scoutValue=1.35,discoverValue=3.2,exactMana=true}) {
  const {cards,options,has,canRush,power,clash,arrives,moveCost,CAP,ROW,STAKES}=F;
  const END={t:'end'};
  const ready=c=>!c.fresh && !c.used;
  const mobile=c=>cards[c.id].leaf;
  const bonus=(s,w)=>s.players[w].turn+1>=CAP?STAKES:0;

  // Estimate how hard the next attack will be. Breaking a Shield, killing its
  // owner and hitting the pot need separate actions. Shatter preserves the swing.
  // Keep at most the three best travelers, including ones on a closed field.
  function incoming(s,p,w,extra) {
    const row=p.rows[1-w], guard=p.rows[w];
    let first=0, second=0, third=0, cuts=0;
    for (const q of s.pots) for (const c of q.rows[1-w]) {
      if (q!==p) {
        if (!mobile(c) || row.length>=ROW) continue;
        if (has(c,'strike')) cuts++;
        if (arrives(c,p) && cards[c.id].suits.includes('blade')) {
          if (previousForecast) {
            if (guard.some(d=>!cards[d.id].suits.includes('stone'))) cuts+=2;
          } else {
            const cut=F.suitTargets(c,p,1-w);
            if (cut?.target) cuts+=cut.damage;
          }
        }
      }
      if (c.shield && !c.shattered && has(c,'breakShield')) cuts+=F.shatter;
      const n=c.atk+extra;
      if (n>first) {third=second;second=first;first=n;}
      else if (n>second) {third=second;second=n;}
      else if (n>third) third=n;
    }
    if (!guard.length) return first+second+third;
    if (!first) return 0;
    // This cheap estimate is only for sorting. The reply search below resolves
    // exact targets, slots, combat, movement costs and death effects.
    let hits=0, hp=0;
    for (const c of guard) {hits+=1+Number(c.shield);hp+=c.hp;}
    if (cuts && hits===1 && cuts>=hp) return first+second+third;
    if (cuts && hits>1) hits--;
    if (hits===1) {
      const need=Math.max(1,hp-cuts);
      if (third>=need) return first+second;
      if (second>=need) return first+third;
      if (first>=need) return second+third;
      if (second+third>=need) return first;
    }
    return hits<=2 && second && second+third+cuts>=hp ? first : 0;
  }

  // A position is worth what it would leave behind if we stopped here.
  // Separately rank the unused resources for continuing a line this turn.
  function evaluate(s,w) {
    const pl=s.players[w], enemy=s.players[1-w], extra=bonus(s,1-w);
    let own=0, foe=0, danger=0, plan=0, risk=0;
    let value=(pl.hand.length-enemy.hand.length)*2.25+(pl.coin?1.1:0);
    for (const p of s.pots) {
      const row=p.rows[w], other=p.rows[1-w];
      if (p.owner!==null) {
        if (p.owner===w) own++; else foe++;
        for (const c of row) if (mobile(c)) {
          value+=(c.hp+c.atk)*.87+(c.shield?2.7:0);
          if (ready(c)) plan+=power(c)*.45;
        }
        for (const c of other) if (mobile(c)) value-=(c.hp+c.atk)*.98+(c.shield?3:0);
        continue;
      }
      const hp=p.hp[w], target=p.hp[1-w];
      value+=(hp-target)*1.42+(target<=3?2:0)-(hp<=3?2:0);
      let strike=0, clear=Infinity, force=0;
      for (const c of row) {
        // Permanent strength and a living body matter more than unused attack
        // at dusk. Never carry the current turn's +3 into the next defense.
        value+=c.hp*.82+c.atk*1.26+(c.shield?3.2:0)+(has(c,'guard')?.36:0)
          +(mobile(c)?1:0)+(c.hp>=3?.38:0)+(pl.turn>=CAP-1?1.55:0);
        force+=c.atk;
        if (c.used || (c.fresh && !canRush(c))) continue;
        plan+=power(c)*.5;
        if (!c.fresh) strike+=power(c);
        if (other.length===1 && !other[0].shield && clash(c,other[0]).strike>=other[0].hp)
          clear=Math.min(clear,c.fresh?0:power(c));
      }
      for (const c of other) {
        value-=c.hp*.86+c.atk*1.38+(c.shield?3.5:0)+(has(c,'guard')?.45:0)
          +(mobile(c)?1.25:0)+(extra?2.5:0);
      }
      if (row.length && !other.length) value+=1.4+Math.min(force,target)*.3;
      if (other.length) strike=Math.max(0,strike-clear);
      if (strike) plan+=Math.min(strike,target)*.65+(strike>=target?19:0);
      const through=incoming(s,p,w,extra);
      if (through) {
        risk+=Math.min(through,hp)*1.45;
        if (through>=hp) danger++;
      }
    }
    value+=(own-foe)*58;
    // Several lanes may share the same Leaf attacker. Verify the actual loss
    // before vetoing what could otherwise be the best defense.
    risk+=danger*18+(danger+foe>=2?55:0);
    plan+=Math.min(pl.mana,pl.hand.length*3)*1.38;
    return {value:value-risk,plan,risk,danger,own,foe};
  }

  // A small public-board reply search, never hypothetical cards from a hidden
  // hand. Start on a fresh isolated dawn so ready flags and High Stakes are real.
  function losesNext(s,w) {
    let n=0;
    function reply(q,depth) {
      if (q.over) return q.winner!==w;
      if (!depth || n>=60) return false;
      const side=1-w, actions=[];
      for (const a of options(q)) {
        if (a.t==='end' || a.t==='fold' || a.t==='play') continue;
        const p=q.pots[a.p], c=p?.rows[side][a.i];
        if (a.t==='hit' && power(c)>=p.hp[w] && F.wins(q,side)) return true;
        let priority=0;
        if (a.t==='hit') priority=power(c)>=p.hp[w]?100:35+power(c);
        if (a.t==='attack' || a.t==='shatter') {
          const d=p.rows[w][a.j];
          priority=a.t==='shatter'?48:(!d.shield && clash(c,d).strike>=d.hp?42:21)-power(c)*.6;
        }
        if (a.t==='move') {
          const dest=q.pots[a.to];
          priority=(!dest.rows[w].length && !c.used?50+power(c)-dest.hp[w]:12)
            +(arrives(c,dest)||has(c,'strike')?10:0);
        }
        if (a.t==='coin' && q.players[side].mana) continue;
        actions.push({a,priority});
      }
      actions.sort((a,b)=>b.priority-a.priority);
      for (const {a} of actions) {
        if (++n>60) break;
        // Never treat one fortunate bounce or a manufactured Discover offer
        // as a forced loss. Check each possible public combat outcome.
        const count=outcomes(q,a,side);
        let forced=true;
        for (let i=0;i<count;i++) {
          const after=branch(q,a,(i+.5)/count);
          if (after.choice?.type==='discover' || after.choice?.type==='deal') after.choice=null;
          if (!reply(after,depth-1)) {forced=false;break;}
        }
        if (forced) return true;
      }
      return false;
    }
    return reply(forecast(s),6);
  }

  // Shared actions in different orders often arrive at the same board. Only
  // merge within a single expansion depth. The live match is never cached here.
  function signature(s,w) {
    const pl=s.players[w];
    let key=pl.mana+8*pl.playedPots+64*pl.coin+128*pl.freeMove;
    const put=x=>{key=Math.imul(key^x,16777619);};
    for (const c of pl.hand) {
      put((c.key??-10)+64*(c.visited||0));
      if (c.played) put(c.hp+64*c.atk+4096*c.shield+8192*c.used+16384*c.moved);
    }
    for (const p of s.pots) {
      put((p.owner??2)*256+p.hp[0]*16+p.hp[1]+1024*(p.losses||0));
      for (const row of p.rows) {
        put(row.length);
        for (const c of row) {
          put(c.key+64*c.hp+4096*c.atk+131072*c.boost);
          put(c.visited+8*c.moved+32*c.used+64*c.fresh+128*c.shield+256*!!c.chasing
            +512*!!c.covered+1024*!!c.welcomed+2048*!!c.evaded+4096*!!c.shattered);
        }
      }
    }
    return key;
  }

  // Evaluate die rolls on the public board. A random kill is a chance, not a
  // guaranteed line. The next real decision always uses the actual roll.
  function outcomes(s,a,w) {
    if (a.t==='attack') return has(s.pots[a.p].rows[w][a.i],'chain')?
      Math.max(1,s.pots[a.p].rows[1-w].length-1):1;
    if (a.t!=='play' && a.t!=='move') return 1;
    const c=a.t==='play'?s.players[w].hand[a.i]:s.pots[a.p].rows[w][a.i];
    const p=s.pots[a.to??a.p];
    if (!arrives(c,p)) return 1;
    if (has(c,'lucky')) return 2;
    if (p.rows[1-w].length>1 && (has(c,'hunt') || has(c,'volley')))
      return Math.max(1,F.entryPreview(c,p,w)?.randomTargets??p.rows[1-w].length);
    return 1;
  }

  // A lost pot can be the first step of a win. Give forcing lines a separate
  // budget so the beam's material ranking cannot prune that first step.
  function finish(start,w) {
    let nodes=0;
    const tried=new Set(), enemy=1-w;
    function solve(s,depth) {
      if (depth===0 || ++nodes>120) return;
      const pl=s.players[w], mana=pl.mana+Number(pl.coin), targets=[];
      let travelers=0, boost=0;
      for (const p of s.pots) for (const c of p.rows[w]) {
        if (mobile(c) && c.moved<(has(c,'double')?2:1)) {
          if (ready(c)) travelers+=power(c)+1;
          if (cards[c.id].suits.includes('cup')) boost++;
        }
        if (p.owner===null && !F.wins(s,enemy) && cards[c.id].cost<=mana &&
            (cards[c.id].suits.includes('cup') || has(c,'inspire'))) boost++;
      }
      for (const c of pl.hand) if (c.id && cards[c.id].cost<=mana &&
          (cards[c.id].suits.includes('cup') || has(c,'inspire'))) boost++;
      for (const p of s.pots) if (p.owner===null) {
        let damage=travelers;
        for (const c of p.rows[w]) if (ready(c)) damage+=power(c);
        if (damage && damage+boost*ROW>=p.hp[enemy]) targets.push(p.i);
      }
      if (!targets.length) return;
      if (!s.choice) {
        const key=signature(s,w);
        if (tried.has(key)) return;
        tried.add(key);
      }
      const relay=pl.hand.some(c=>c.id && has(c,'relay') && cards[c.id].cost<mana);
      const list=[];
      for (const a of options(s)) {
        const p=s.pots[a.p], c=p?.rows[w][a.i];
        let rank;
        if (a.t==='hit') {
          if (power(c)>=p.hp[enemy]) return a;
          if (!targets.includes(a.p)) continue;
          rank=90;
        } else if (a.t==='attack' || a.t==='shatter') {
          if (!targets.includes(a.p)) continue;
          const e=p.rows[enemy][a.j];
          rank=a.t==='shatter'?80:(c.fresh?70:40)+(clash(c,e).strike>=e.hp?5:0)-power(c);
        } else if (a.t==='play') {
          const card=pl.hand[a.i], d=cards[card.id];
          if (!targets.includes(a.p) && !relay && !d.leaf) continue;
          if (d.traits.includes('discover') || d.traits.includes('deal')) continue;
          const cut=d.suits.includes('blade') &&
            (previousForecast?p.rows[enemy].length:F.suitTargets(card,p,w)?.target);
          rank=(has(card,'relay') && F.relayReady(pl,p)?79:cut?61:canRush(card)?57:
            !targets.includes(a.p) && relay?50:d.suits.includes('cup')?48:21)-d.cost;
        } else if (a.t==='move') {
          if (!targets.includes(a.to) && !targets.includes(a.p)) continue;
          if (arrives(c,s.pots[a.to]) && (has(c,'discover') || has(c,'deal'))) continue;
          rank=targets.includes(a.to)?(has(c,'strike')?75:58):16;
        } else if (a.t==='fold') {
          if (F.wins(s,enemy) || !p.rows[w].some(x=>cards[x.id].cost<=mana)) continue;
          rank=targets.includes(a.p)?3:26;
        } else if (a.t==='coin') rank=82;
        else if (a.t==='choose') rank=60;
        else continue;
        if (outcomes(s,a,w)>1) continue;
        list.push({a,rank});
      }
      list.sort((a,b)=>b.rank-a.rank);
      for (const {a} of list) {
        if (nodes>=120) break;
        const child=branch(s,a);
        if (!child.over && solve(child,depth-1)) return a;
      }
    }
    return solve(start,8);
  }

  // Only after taking Scout does the player see the two candidates. Judge
  // them against next turn's mana, the current hand and public threats.
  function scout(s) {
    const w=s.turn,pl=s.players[w];
    const mana=exactMana?Math.min(CAP,F.startMana(s,w,pl.turn+1)+Number(pl.coin)):
      Math.min(CAP,pl.turn+1)+Number(pl.coin);
    const enemies=s.pots.some(p=>p.owner===null&&p.rows[1-w].length);
    const value=id=>{
      const d=cards[id],has=k=>d.traits.includes(k);
      return .16*(d.attack+d.hp)+.55*(d.cost<=mana)-.9*Math.max(0,d.cost-mana)
        +.55*d.leaf+.65*has('shield')+.7*(has('discover')||has('deal')||has('draw'))
        +.65*(enemies&&(has('rush')||has('hunt')||has('volley')||has('strike')))
        +.4*(pl.hand.length>1&&d.cost<=mana/2);
    };
    const [a,b]=s.choice.items;
    return {t:'choose',i:+(value(b)>value(a))};
  }
  return function cpu(state,rng=Math.random) {
    if (state.over || state.opening) return;
    if (state.choice?.type==='scout') return scout(state);
    const start=visible(state), w=start.turn, pl=start.players[w];
    const base=evaluate(start,w);
    let pass=base.value;
    if (!start.choice && start.passed && !start.acted) {
      const settled={...start,pots:start.pots.map(p=>({...p}))};
      settle(settled);
      if (settled.winner===w) return END;
      pass=settled.winner===null?0:-9999;
    }
    let best=start.choice?null:{s:start,first:END,score:pass,info:base};
    const finals=best?[best]:[];
    let frontier=[{s:start,tax:0,uncertain:false}], examined=0;
    const budget=base.own || base.foe ? 300:190;
    const width=base.own || base.foe ? 7:5;
    for (let depth=0;depth<8 && frontier.length;depth++) {
      const next=[], seen=new Set();
      let recycle=null;
      for (const parent of frontier) {
        const s=parent.s, actor=s.players[w];
        for (const a of options(s)) {
          if (a.t==='end') continue;
          const p=s.pots[a.p], own=p?.rows[w];
          if (a.t==='fold') {
            // No automatic bonus for conceding. It must actually buy something
            // in the continuation, and never hand over a second pot.
            if (base.foe || !own.length || !own.some(c=>cards[c.id].cost<=actor.mana+Number(actor.coin))) continue;
            if (F.wins(s,1-w)) continue;
          }
          if (a.t==='coin' && !actor.hand.some(c=>c.id && cards[c.id].cost<=actor.mana+1)
              && !s.pots.some(q=>q.rows[w].some(mobile))) continue;
          const first=parent.first||a;
          const count=outcomes(s,a,w);
          let child=branch(s,a,.5/count);
          examined++;
          if (child.over) {
            if (child.winner===w) {
              if (!parent.uncertain) return first;
              // A finish after one sample is only a possibility. Retain the
              // previous assessment instead of assigning a certain win.
              const score=parent.score+18;
              if (!best || score>best.score) best={...parent,score};
            }
            continue;
          }
          let tax=parent.tax+.025;
          if (a.t==='move') tax+=.32+moveCost(actor,own[a.i])*.18;
          if (a.t==='fold') tax+=2;
          if (a.t==='hit') tax-=.45;
          if (a.t==='attack' && child.pots[a.p].rows[1-w].length<p.rows[1-w].length) tax-=.55;
          if (a.t==='choose' && s.choice.type==='deal') {
            const d=cards[s.choice.items[a.i]];
            if (d) tax-=.16*(d.attack+d.hp)+(d.cost<=actor.mana?.55:0);
          }
          // Future top-three and Discover offers are hidden. Credit access to
          // the resource, then keep planning with the known cards only.
          let uncertain=parent.uncertain || count>1;
          if (child.choice?.type==='deal' || child.choice?.type==='discover') {
            if (child.choice.type==='deal') {
              child.players[w].hand.push(child.players[w].deck.pop());
              tax-=.55;
            } else tax-=discoverValue;
            child.choice=null;
          } else if (child.choice?.type==='scout') {
            // A reorder is valuable but adds no material this turn.
            tax-=scoutValue;
            child.players[w].scouted=null;
            child.choice=null;
          }
          if (depth && !child.choice) {
            const id=signature(child,w);
            if (seen.has(id)) continue;
            seen.add(id);
          }
          const info=evaluate(child,w);
          if (count>1) {
            let sum=info.value;
            for (let i=1;i<count;i++) sum+=evaluate(branch(s,a,(i+.5)/count),w).value;
            tax+=info.value-sum/count;
          }
          const choice=child.choice;
          // Never evaluate an unpaid sacrifice as a possible end to the turn.
          const score=info.value-tax;
          const node={s:child,first,tax,uncertain,info,score,rank:score+info.plan};
          if (choice?.type==='offer') node.rank-=2;
          if (!choice && a.t!=='coin' && a.t!=='fold') {
            if (!best || score>best.score) best=node;
            finals.push(node);
          }
          if (a.t==='fold' && (!recycle || node.rank>recycle.rank)) recycle=node;
          if (a.t==='coin') node.rank+=2;
          // Resolve a pending choice even when we're almost out of depth.
          if (choice) node.rank+=1;
          if (depth===0) node.rank+=rng()*.03;
          next.push(node);
        }
        if (examined>=budget) break;
      }
      if (examined>=budget) break;
      next.sort((a,b)=>b.rank-a.rank);
      frontier=next.slice(0,width);
      if (recycle && !frontier.includes(recycle)) frontier.push(recycle);
    }
    // Ordinary wins come first. Search for a sacrifice or long combination
    // only when the broad plan failed to find a guaranteed finish.
    if (base.own) {
      const win=finish(start,w);
      if (win) return win;
    }
    // Check plausible final boards against the opponent's actual on-board
    // replies. A real loss in one overrides material or an apparent pot race.
    if (best && !best.s.over && (base.foe || base.danger || best.info.danger)) {
      const attackers=start.pots.reduce((n,p)=>n+p.rows[1-w].filter(c=>p.owner===null || mobile(c)).length,0);
      if (attackers>=(base.foe?1:2)) {
        if (best.uncertain) finals.push(best);
        finals.sort((a,b)=>b.score-a.score);
        const tried=new Set();
        for (const node of finals) {
          const k=signature(node.s,w);
          if (tried.has(k)) continue;
          if (!losesNext(node.s,w)) return node.first;
          tried.add(k);
          if (tried.size>=6) break;
        }
      }
    }
    return best?.first || options(start)[0];
  };
}
if (typeof module!=='undefined' && module.exports) module.exports=createTPFieldDealer;
