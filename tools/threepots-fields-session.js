'use strict';
// A Fields sitting uses the host's existing save and campfire contract.
// Standalone play keeps its separate list of opponents beaten.
const TPFieldSession=(()=>{
  const unlocks=typeof module!=='undefined' && module.exports
    ? require('./threepots-fields-unlocks') : TPFieldUnlocks;
  function create(TP) {
    const {host,save}=TP, fire=host?.at==='fire';
    let round=null, set=null, next=false, note='', prizes=[], cup=null;
    const seated=()=>TP.FOES.filter(f=>host.here.includes(f.id)).map(f=>f.id);
    const cupReady=()=>host?.at==='town' && !!save.won?.dealer && seated().length>=3;
    const bracket=()=>cup?.rounds.at(-1);
    const cupFoe=()=>cup ? bracket()[bracket().indexOf('you')^1] : null;
    function cupStart() {
      if (!cupReady() || round || host.gone) return null;
      const seats=seated(), saved=save.cup, last=Array.isArray(saved?.rounds) && saved.rounds.at(-1);
      if (saved && !saved.done && !saved.out && Array.isArray(last) && [2,4,8].includes(last.length)
          && last.includes('you') && new Set(last).size===last.length) {
        if (last.some(id=>id!=='you' && !seats.includes(id))) return null;
        cup=saved;
      } else {
        const field=seats.length===7?seats:TP.parts.shuffle(seats).slice(0,3);
        cup=save.cup={rounds:[TP.parts.shuffle(['you',...field])],out:false,done:false,won:[]};
        TP.parts.keep();
      }
      return cupFoe();
    }
    const available=id=>TP.DEFS[id] && !save.coll.includes(id) && !host.owed.some(q=>q[0]===id);
    function award(id) {
      save.coll.push(id);
      (save.fresh ||= {})[id]=1;
      prizes.push(id);
    }
    function cupResult(win) {
      // Only the player's pairing plays a game. Draw the other winners
      // from their pairs and keep the original round-by-round save format.
      cup.out=!win;
      do {
        const row=bracket(), advance=[];
        for (let i=0;i<row.length;i+=2) {
          const pair=row.slice(i,i+2);
          const player=pair.indexOf('you');
          advance.push(pair[player<0 ? +(Math.random()<.5) : win ? player : 1-player]);
        }
        cup.rounds.push(advance);
        cup.done=advance.length===1;
      } while (cup.out && !cup.done);
      if (win) {
        const pool=[...new Set(host.met)].filter(id=>available(id) && TP.DEFS[id].sig &&
          !TP.DEFS[id].only && !TP.DEFS[id].shop && unlocks.allowed(id,undefined,{host,save}));
        for (let i=0;i<(cup.done?3:1) && pool.length;i++) {
          const id=TP.parts.prizeFrom(pool);
          pool.splice(pool.indexOf(id),1);
          award(id);
          (cup.won ||= []).push(id);
        }
        if (cup.done) {
          save.cups=(save.cups||0)+1;
          // This is the player's exclusive reveal, never an opponent card.
          if (available('xRival')) award('xRival');
        }
      }
      note=!win?'Cup ended':cup.done?'Ember Cup champion':'Round won';
      if (prizes.length) note+=' · '+prizes.length+' new card'+(prizes.length===1?'':'s');
      if (cup.done) cup=null;
    }

    function begin(foeId,watch=false,series=1) {
      const foe=TP.FOES.find(f=>f.id===foeId);
      if (round || !foe || host?.gone || (cup && (watch || foeId!==cupFoe()))) return false;
      if (host) {
        if (host.at==='town') {
          if (!host.here.includes(foeId)) return false;
        } else if (!(fire || host.at==='road') || foeId!=='dealer') return false;
      }
      if (fire) {
        // Only a continuation may use a spent fire. Keep the original
        // stakes even if the next hand is opened with a different button.
        if (next ? watch : host.sat) return false;
        if (!next) set=watch ? null : {need:series>1?2:1,wins:[0,0],sat:false};
      }
      round={foe,watch,dealt:false};
      // A campfire presents every card together on return to the run.
      if (!next) prizes=[];
      next=false;
      note='';
      return true;
    }
    function dealt() {
      if (!round) return false;
      if (set && !set.sat) {
        if (host.sat) return false;
        host.sit();
        set.sat=true;
      }
      round.dealt=true;
      return true;
    }
    function cancel() {
      // Between rounds (or before locking the hand) the saved Cup can
      // resume. Quitting a game in progress forfeits the tournament.
      if (cup && round?.dealt) {
        cupResult(false);
        TP.parts.keep();
      }
      round=set=cup=null;
      next=false;
      note='';
    }
    function record(foe,winner) {
      const {id,prize}=foe;
      save.games=(save.games||0)+1;
      if (winner===null) return;
      // Check before crediting this game. The seventh win can itself be
      // against the Dealer, but only a subsequent town rematch pays All In.
      const rematch=!cup && host.at==='town' && id==='dealer' && !save.won?.boss &&
        TP.FOES.every(f=>save.won?.[f.id]>0);
      const tally=winner===0 ? (save.won ||= {}) : (save.lost ||= {});
      tally[id]=(tally[id]||0)+1;
      if (winner!==0) return;
      const before=prizes.length;
      // A win against the Judge need not mean Black Sun has been met.
      // Leave cards already earned on the road to the tpFound handover.
      if (available(prize) && unlocks.allowed(prize,id,{host,save})) award(prize);
      if (rematch) {
        save.won.boss=1;
        if (available('xAllIn')) award('xAllIn');
      }
      if (prizes.length>before) note='New card · '+TP.DEFS[prizes.at(-1)].name;
    }
    function finish(winner) {
      if (!round?.dealt || ![0,1,null].includes(winner)) return false;
      const {foe,watch}=round;
      round=null; // Multiple result frames or a second exit must never pay twice.
      if (watch) return false;
      if (!host) {
        if (winner===0) unlocks.recordWin(foe.id);
        return true;
      }
      record(foe,winner);
      if (cup) cupResult(winner===0);
      const result=winner===0?'win':winner===1?'lose':'draw';
      if (set) {
        if (winner!==null) set.wins[winner]++;
        next=!set.wins.includes(set.need);
        if (!next) {
          host.res=result;
          if (winner===0) {
            const gold=set.need===2?host.pay.three:host.pay.one;
            host.paid(gold);
            note+=(note?' · ':'')+'+'+gold+' gold';
          }
        }
      } else if (!host.res || winner===0) host.res=result;
      TP.parts.keep();
      return true;
    }
    return {begin,dealt,finish,cancel,cupReady,cupStart,
      get cupFoe(){return cupFoe();},
      get cupRound(){return cup?({8:'CUP QUARTERFINAL',4:'CUP SEMIFINAL',2:'CUP FINAL'})[bracket().length]:'';},
      get prizes(){return prizes.slice();},
      get next(){return next;},
      get score(){return set?.need===2?set.wins.join('-'):'';},
      get note(){return note;}
    };
  }
  return {create};
})();
if (typeof module!=='undefined' && module.exports) module.exports=TPFieldSession;
