// Does every move look right and do what it should? Plays every move in the game on the real engine and the real screen.
//
//   node tools/movecheck.js OUTDIR [--only=id,id] [--who=kind,kind] [--chunk=40] [--jobs=5] [--block] [--nopics] [--life] [--says] [--big] [--full] [--at=1.2,1.3]
//
// Two passes a move. The first only measures: hidden errors, poses that don't exist, places that aren't numbers, parts that jump
// in one frame, fighters out of the camera's shot, bodies that don't come home or don't settle back into their stance, effects
// left lying about, and what the move did (who it hurt, healed, gave a status). The second takes pictures as the player sees them
// (no HUD): the wind-up, just before the hit, the hit, after it, and once everyone is home. OUTDIR gets moves.json and pics/ID.jpg.
// --says: only the enemies' lines (js/foetells.js): any move without one, and any that always hits everyone whose line doesn't say so (10 s: --chunk=300 --jobs=4).
// Enemies meet three of the party and nobody blocks (--block: everyone does). --life: every enemy's way in, idle, hurt, broken and beaten instead of its moves. --big: pictures twice the size; --full: the whole screen (the others leave out the top quarter and the edges);
// --at: pictures at these seconds into the move instead. --after: at these seconds round its last hit (--hit=0: its first). --q=boost=old: anything to add to the page's address. Read it with tools/movecheck-report.js.
const tidy = require('./tidy');          // (a temp folder of its own, gone when it ends)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), url = require('url');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ROOT = path.resolve(__dirname, '..');

// the act each enemy belongs to, read from the areas' own lists: its field, its elites', its boss's
function homes() {
  const H = {}, K3 = { STAIR: 'laststair', EDGE: 'tornedge', INSIDE: 'woundin' };
  for (const f of ['acts', 'area2', 'area3']) {
    const t = fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), at = [...t.matchAll(/^\s*name: '[^']+', field: (.+?), elite: (.+?), bossField: (.+?)(?:, [a-z]\w*:|,?\s*$)/gm)];
    at.forEach((m, i) => {
      const val = q => { const l = q.match(/\? '(\w+)'/) || q.match(/'(\w+)'/); return l ? l[1] : K3[q.trim()]; }, F = { fight: val(m[1]), elite: val(m[2]), boss: val(m[3]) }, body = t.slice(m.index, at[i + 1] ? at[i + 1].index : t.length);
      let zone = 'fight'; for (const q of body.matchAll(/\b(early|late|elite|boss|secret)\s*:|kinds: \[([^\]]*)\]/g)) { if (q[1]) zone = F[q[1]] ? q[1] : 'fight'; else for (const k of q[2].matchAll(/'(\w+)'/g)) if (!H[k[1]]) H[k[1]] = F[zone]; }
    });
  }
  return H;
}
function install(ids, block, pics, lifeOf) {
  const PARTY = ['hero', 'mage', 'archer', 'duelist', 'healer'], R = [], STEP2 = 2;
  App.noHud = true;
  let errs = []; const ce = console.error; console.error = (...a) => { errs.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 2).join(' ') : String(x)).join(' ').slice(0, 260)); };
  // between pictures the view still works out where everyone is, but paints nothing
  let far = true; const tiny = document.createElement('canvas').getContext('2d'); tiny.canvas.width = tiny.canvas.height = 1;
  const ch0 = Lens.chunky, spr0 = sprDraw, sh0 = sprShadow, fs0 = floatShadow, seen = new Set();
  Lens.chunky = function (fn, op, al) { if (!far) return ch0.call(this, fn, op, al); tiny.save(); fn(tiny); tiny.restore(); };
  sprDraw = function () { if (!far) return spr0.apply(this, arguments); };
  sprShadow = function () { if (!far) return sh0.apply(this, arguments); };
  floatShadow = function () { if (!far) return fs0.apply(this, arguments); };
  const dress = () => { for (const v of View.vis) { const A = v && v.art; if (A && A.draw && !seen.has(A)) { seen.add(A); const d0 = A.draw; A.draw = function (p, st, o) { if (far && st && st.w) return; return d0.call(this, p, st, o); }; } } };
  const fresh = () => { for (const v of View.vis) if (v) { v.key = ''; if (v.gst) for (const g of v.gst) if (g) g.key = null; } };
  const setups = { nllLean: 'nellUp', nllFeath: 'nellUp', nllBell: 'nellUp', nllBoth: 'nellUp', nllMind: 'nellUp', nllHoldU: 'nellUp', nllIn: 'nellHalf', brcPillar: 'brackUp', brcBoth: 'brackUp', brcLeft: 'brackUp', brcKnees: 'brackUp', brcWhite: 'brackUp', brcSea: 'brackUp', brcTide: 'brackHalf', clFeet: 'climberFeetAct', clRound: 'climberRoundAct', clOver: 'climberOverAct', clUlt: 'climberUltAct', clBackIn: 'climberBackInAct', clBackUp: 'climberBackInAct', clRise: 'climberRise', rmpSlack: 'ropedmanTied', rmpBelay: 'ropedmanTied', ancHaul: 'anchormanUp', skfAboard: 'skiffmanUp', skfBail: 'skiffmanIn', dvrPend: 'diverUp', snfCap: 'snufferDown', ctrBack: 'cantorDown', rgwReach: 'ringwalkerFar', splPull: 'swordplanterTwo', oflNot: 'onefellLow', fpBankShot: 'fpBankShot', fpWedge: 'fpWedge', fpTickbird: 'fpTickbird', dkFinale: 'tamerLoose', awRide: 'strdWalker', ohKick: 'ouLoose', ohTrample: 'ouLoose', mrtCatch: 'maritOut', mrtLegs: 'maritOut', mrtOwn: 'maritBent', prsSplit: 'irisLit', prsFull: 'irisLit' };
  function setup(id, move, seed0) {
    let f, u, tgt;
    if (PARTY.includes(move.who)) {
      const mates = [...new Set([move.who, move.pair && move.pair.who, 'mage', 'duelist'])].filter(k => k && k !== 'hero').slice(0, 2);
      f = makeFight(withParty(move.all || move.spread ? FIGHTS.three : FIGHTS.golem, mates.map(kind => ({ kind })), []), { seed: 1 });
      u = f.units.find(q => q.kind === move.who); tgt = f.living('enemy')[0];
      for (const e of f.living('enemy')) e.hp = e.hpMax = 1000000;
      if (move.ally) { tgt = f.living('hero').find(q => q !== u) || u; for (const h of f.living('hero')) h.hp = Math.round(h.hpMax * 0.4); const fell = tgt; if (move.party) tgt = u; if (move.item === 'ash' || move.raise || JSON.stringify(move).includes('"raise"')) { fell.down = true; fell.hp = 0; } }
    } else {
      let def = FIGHTS[setups[id]] || FIGHTS[move.who + 'Act'] || FIGHTS[move.who] || { heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }], enemies: [{ kind: move.who, x: 452, y: FIGHT_Y }] };
      if (id === 'cwSwap') def = withParty(def, [{ kind: 'mage' }, { kind: 'duelist' }], [{ kind: 'archer' }]);
      const nobK = move.who === 'nobody' && ['nobody', 'nobody2', 'nobody3', 'nobody4'].find(k => KITS[k].moves.includes(id) || (k === 'nobody4' && NOB_WAY[id] && typeof N4 !== 'undefined'));
      if (nobK) def = FIGHTS[nobK];
      if (move.who === 'handL' || move.who === 'handR') def = FIGHTS.hands;
      const nest = KITS.hunterNest.moves.includes(id); if (nest) def = FIGHTS.nest;
      if (move.who === 'rival') def = FIGHTS[id === 'rv3One' ? 'rival3d' : id.startsWith('rv3') ? 'rival3' : id.startsWith('rv2') ? 'rival2' : 'rival'];
      if (def.heroes && def.heroes.length === 1) def = withParty(def, [{ kind: 'mage' }, { kind: 'archer' }], []);
      f = makeFight(def, { seed: seed0 || 1, windows: 'normal' });
      u = f.units.find(q => q.kind === (nest ? 'hunterNest' : nobK || move.who)); tgt = f.living('hero')[0];
      if (!u) throw Error('no ' + move.who + ' in its fight');
      if (id !== 'oflNot') u.hp = u.hpMax = 1000000;
      for (const h of f.units) if (h.side === 'hero') h.hp = h.hpMax = 1000000;
      if (move.who === 'stiltwalker') stiltOf(u).n = STILT_SETS.findIndex(set => set.includes(id));
      if (['cwdYank', 'cwdSlack', 'cwdRail'].includes(id)) u.cwdOn = tgt;
      if (nobK === 'nobody3' || nobK === 'nobody4') { f.nobBare = true; u.mem.metal = u.mem.metal || { k: { nobBook: 'mage', nobMay: 'duelist', nobUp: 'archer', nobHang: 'healer' }[id] || 'hero', was: null, t: 0 }; }
      if (id === 'rmPoint') u.mem.rmPointBy = tgt;
      if (['cdrScoop', 'glwGulp', 'gltSwallow'].includes(id)) { f.emf = { on: true, n: 0, L: [], rng: makeRng(2) }; emfDrop(f).land = f.t; }
      if (u.off) { u.off = false; u.stance = null; }
    }
    return { f, u, tgt };
  }
  // the place an enemy is met in the game: its act's own field (its boss's, for a boss)
  const HOME = window.MC_HOME || {};
  const homeOf = (def, F) => (def && def.field) || F.units.filter(q => q.side === 'enemy').map(q => HOME[q.kind]).find(w => w && FIELDS[w]) || fieldFor({ enemies: F.units.filter(q => q.side === 'enemy').map(q => ({ kind: q.kind })) }, null);
  const num = o => { const p = {}; for (const k in o || {}) if (typeof o[k] === 'number') p[k] = +o[k].toFixed(3); return p; };
  const main = b => b.input === 'guard' || b.def.str || b.def.mag || b.def.heal;
  let field = null;
  function play(id, move, shots) {
    const { f, u, tgt } = setup(id, move), o = { id, who: move.who };
    const fl = shots ? homeOf(f.def, f) : null;
    if (shots && fl !== field) { field = fl; Stage.use(fl); }
    if (typeof PairScene !== 'undefined') PairScene.S = null;
    App.F = f; App.wall = 0; App.overAt = null; View.reset(f); Fx.clear(); Menu.reset(); View.update(0); dress();
    const log = [], on0 = View.on; View.on = function (e) { log.push(e); return on0.call(this, e); };
    const bot = PARTY.includes(move.who) ? botMake(f, { skill: 1, seed: 1 }) : null;
    let act = null, end = null, n = 0, camOut = 0, camN = 0, k = 0; const S = {}, types = new Set(), row = [], home = {}, badK = new Set(), worst = {};
    try {
      f.turn = u; fightStart(f, u, id, tgt); act = f.act; if (!act || act.id !== id) throw Error('the move did not start');
      for (const kk of actionKeys(act)) { const v = View.of(u); if (v.art.poses && !v.art.poses[kk.pose]) badK.add(kk.pose); }
      const pressed = new Set();
      for (; n < 60 * 60; n++) {
        if (f.act === act && !act.done) {
          if (bot) botStep(bot);
          else if (block) { const b = act.blows[act.bi]; const late = b && b.def.oneCut ? 0 : 0.034; if (b && b.input === 'guard' && !b.grade && !pressed.has(b) && f.t + STEP >= b.L + late) { f.press('act', b.L + late); pressed.add(b); } }
        }
        if (f.act !== act && end === null) end = f.t;
        if (end !== null) { for (const q of f.units) q.next = q.side === 'hero' && !q.down && q === f.living('hero')[0] ? 0 : 1e9; if (f.t > end + 1.35) break; }
        f.step(); const t = f.t; App.wall = t; View.update(t);
        const snap = shots && k < shots.length && t >= shots[k] - 1e-6;
        far = !snap; if (snap) fresh();
        if (snap) { render(t); k++; row.push(pics.shot(t, act)); }
        else { tiny.save(); HeroFx.drawBack(tiny, t); View.drawSlowBack(tiny, t); Fx.drawFloor(tiny, t); View.draw(tiny, t); Fx.draw(tiny, t); View.drawFx(tiny, t); tiny.restore(); }
        far = true;
        if (shots) continue;
        for (const e of Fx.list) types.add(e.type || '?');
        for (const v of View.vis) if (v) {
          const p = num(v.p), key = v.u.id + ':' + v.u.kind;
          if (![v.x, v.y, v.lift || 0].every(isFinite) || Object.values(v.p || {}).some(q => typeof q === 'number' && !isFinite(q))) { const w = key.split(':')[1] + '.' + (['x', 'y', 'lift'].filter(c => !isFinite(v[c] || 0)).concat(Object.keys(v.p || {}).filter(c => typeof v.p[c] === 'number' && !isFinite(v.p[c])))).join('+'); const N = o.nan = o.nan || {}; if (!N[w]) N[w] = [+(t - act.t0).toFixed(2), 0]; N[w][1]++; }
          if (n === 2) home[key] = { x: v.x, y: v.y, lift: v.lift || 0, p, flip: v.flip ? 1 : 0 };
          if (n % STEP2 === 0) (S[key] = S[key] || []).push([+t.toFixed(3), v.x, v.y, v.lift || 0, p, act.blows.some(b => Math.abs(t - b.L) < 0.09) ? 1 : 0, v.alpha == null ? 1 : +v.alpha.toFixed(2), v.flip ? 1 : 0, v.react && t >= v.react.t0 ? 1 : 0]);
        }
        const av = View.of(u), c = View.camNow;
        // (plan 79) what gives it life: sudden jumps by the party, the longest stretch before its last hit with the attacker standing still, how far the camera goes, how hard it shakes
        if (end === null || f.t < end + 0.5) { const M = o.m = o.m || { snap: [], still: 0, stillAt: 0, zoom: 0, pan: 0, shake: 0, q: 0, P: {}, C: null, prev: null };
          for (const v of View.vis) if (v && v.u.side === 'hero' && !PARTY.includes(move.who)) { const h = M.P[v.u.id] = M.P[v.u.id] || [], y = v.y + (v.lift || 0); h.push([v.x, y]); if (h.length > 3) h.shift(); if (h.length === 3) { const [z, a, b] = h, d = Math.hypot(b[0] - 2 * a[0] + z[0], b[1] - 2 * a[1] + z[1]), g = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > 9 && g > 9) { const L = M.snap[M.snap.length - 1]; if (L && L[0] === v.u.kind && t - act.t0 - L[1] < 0.1) L[2] = Math.max(L[2], Math.round(g)); else M.snap.push([v.u.kind, +(t - act.t0).toFixed(2), Math.round(g), (v.react && t >= v.react.t0 && t < v.react.t0 + 0.6 ? v.react.kind : '')]); } } }
          const lastB = act.blows.length ? act.blows[act.blows.length - 1] : null; if (av && av.p) { const p = num(av.p), q = M.prev; let mv = 0; if (q) { mv = Math.abs(av.x - q.x) + Math.abs(av.y + (av.lift || 0) - q.y); for (const k in p) if (k !== 'beat' && k !== 'sway') mv += Math.abs(p[k] - (q.p[k] || 0)) * 0.5; } M.prev = { x: av.x, y: av.y + (av.lift || 0), p }; if (q && lastB && !(isFinite(lastB.L) && t > lastB.L)) { if (mv < 0.4) { M.q += 1 / 60; if (M.q > M.still) { M.still = +M.q.toFixed(2); M.stillAt = +(t - act.t0).toFixed(2); } } else M.q = 0; } }
          if (c) { const C = M.C = M.C || [c.z, c.z, c.x, c.x, c.y, c.y]; C[0] = Math.min(C[0], c.z); C[1] = Math.max(C[1], c.z); C[2] = Math.min(C[2], c.x); C[3] = Math.max(C[3], c.x); C[4] = Math.min(C[4], c.y); C[5] = Math.max(C[5], c.y); M.zoom = +(C[1] - C[0]).toFixed(3); M.pan = Math.round(Math.max(C[3] - C[2], C[5] - C[4])); }
          const sk = View.shake; if (sk && t >= sk.t0 && t - sk.t0 < 0.25) M.shake = Math.max(M.shake, +(sk.amp || 0).toFixed(1)); }
        // the one being hit, off the picture as the blow lands
        if (c && !(act.move.pair && act.move.scene)) act.blows.forEach((b, i) => { const w = b.struckU || b.tgt || act.target; if (!w || !isFinite(b.L) || t < b.L || t - b.L > 1.6 / 60 || (b.def && b.def.dud)) return; const wv = View.of(w); if (!wv) return;
          const off = Math.max(Math.abs(wv.x - c.x) - AW / 2 / c.z, Math.abs(wv.y + (wv.lift || 0) - 20 - c.y) - AH / 2 / c.z); if (off > -8 && !(o.lost || []).some(q => q[0] === i)) (o.lost = o.lost || []).push([i, +(b.L - act.t0).toFixed(2), w.kind, Math.round(off)]); });
        if (av && c && end === null && !(act.move.pair && act.move.scene)) {
          const hw = AW / 2 / c.z, hh = AH / 2 / c.z, by = av.y + (av.lift || 0) - 24, off = Math.max(Math.abs(av.x - c.x) - hw, Math.abs(by - c.y) - hh);
          camN++; if (off > -4) { camOut++; if (!worst.off || off > worst.off) { worst.off = Math.round(off); worst.t = +(t - act.t0).toFixed(2); } }
        }
      }
    } catch (e) { o.fail = (e.stack || String(e)).split('\n').slice(0, 3).join(' ').slice(0, 300); }
    far = true; View.on = on0;
    if (shots) return row;
    if (o.m) { delete o.m.P; delete o.m.C; delete o.m.prev; delete o.m.q; }
    if (act) {
      const t0 = act.t0; o.t0 = t0; o.len = end ? +(end - t0).toFixed(2) : null; if (end === null) o.stuck = 1;
      o.L = act.blows.filter(b => isFinite(b.L)).map(b => [+(b.L - t0).toFixed(3), main(b) ? 1 : 0, b.grade || '', (b.struckU || b.tgt || act.target || {}).kind || '']);
      if (badK.size) o.badPose = [...badK];
      if (camOut > 6) o.cam = { share: +(camOut / camN).toFixed(2), off: worst.off, t: worst.t };
      // parts that jump in one step with stillness on both sides
      const pop = {}, ex = {};
      for (const key in S) {
        const s = S[key]; if (s.length < 5) continue;
        const chans = Object.keys(s[0][4]).filter(c => !['beat', 'sway', 'gait', 'fly', 'drag', 'face', 'lEx', 'lEy', 'rEx', 'rEy'].includes(c)), v = View.vis.find(q => q && q.u.id + ':' + q.u.kind === key), PS = v && v.art.poses ? Object.values(v.art.poses) : [];
        for (const c of ['@x', '@y', '@lift', '@alpha', ...chans]) {
          const get = c === '@x' ? q => q[1] : c === '@y' ? q => q[2] : c === '@lift' ? q => q[3] : c === '@alpha' ? q => q[6] : q => q[4][c], vals = s.map(get).filter(q => q !== undefined);
          if (new Set(vals).size <= 3) continue;
          let rng = Math.max(...vals) - Math.min(...vals); if (c[0] !== '@') { const pv = PS.map(q => q[c]).filter(q => typeof q === 'number'); if (pv.length) rng = Math.max(rng, Math.max(...pv) - Math.min(...pv)); }
          const floor = c === '@alpha' ? 0.5 : c[0] === '@' ? 14 : 0.3 * rng;
          for (let i = 2; i < s.length - 1; i++) {
            const a0 = get(s[i - 2]), a = get(s[i - 1]), b = get(s[i]), d1 = get(s[i + 1]); if ([a0, a, b, d1].some(q => q === undefined)) continue;
            let d = Math.abs(b - a); if (c === 'turn' || c === 'pa' || c === 'roll') { d = Math.abs(((b - a) % 360 + 540) % 360 - 180); }
            if (d < floor || d < 1e-3 || Math.abs(d1 - b) > 0.2 * d || Math.abs(a - a0) > 0.2 * d || s[i][5]) continue;
            const at = key.split(':')[1] + '@' + (s[i][0] - t0).toFixed(2) + (s[i][8] ? 'r' : ''); (pop[at] = pop[at] || []).push(c + ' ' + (c[0] === '@' ? d.toFixed(c === '@alpha' ? 1 : 0) : Math.round(d / rng * 100) + '%'));
          }
          if (c === '@x') for (let i = 1; i < s.length; i++) { const d = Math.abs(get(s[i]) - get(s[i - 1])); if (d > 60) (ex[key.split(':')[1]] = ex[key.split(':')[1]] || []).push([+(s[i][0] - t0).toFixed(2), d]); }
        }
        const h = home[key], z = s[s.length - 1];
        if (h && v && !v.u.down && !v.runner) {
          const bad = []; if (Math.abs(z[1] - v.u.x) > 4) bad.push('x ' + (z[1] - v.u.x)); if (Math.abs(z[2] - v.u.y) > 4) bad.push('y ' + (z[2] - v.u.y)); if (Math.abs(z[3] - h.lift) > 3) bad.push('lift ' + (z[3] - h.lift)); if (z[6] < 0.95) bad.push('alpha ' + z[6]); if (z[7] !== h.flip) bad.push('faces the other way');
          let w = 0, wc = ''; for (const c of chans) { const pv = PS.map(q => q[c]).filter(q => typeof q === 'number'), r = pv.length ? Math.max(...pv) - Math.min(...pv) : 0; if (r > 1e-3) { const q = Math.abs((z[4][c] || 0) - (h.p[c] || 0)) / r; if (q > w && !(c === 'turn' && Math.abs((z[4][c] - h.p[c]) % 360) < 2)) { w = q; wc = c; } } }
          if (w > 0.35) bad.push('pose ' + wc + ' ' + Math.round(w * 100) + '%');
          if (bad.length) (o.home = o.home || {})[key.split(':')[1]] = bad.join(', ');
        }
      }
      if (Object.keys(pop).length) o.pop = pop; if (Object.keys(ex).length) o.leap = ex;
      const av = View.of(u), as = S[u.id + ':' + u.kind]; if (as) { let still = true; for (const q of as) if (q[1] !== as[0][1] || q[3] !== as[0][3] || Object.keys(q[4]).some(c => !['beat', 'sway'].includes(c) && Math.abs(q[4][c] - as[0][4][c]) > 0.02)) { still = false; break; } if (still) o.still = 1; for (const q of as) if (q[5] && q[6] < 0.3) o.unseen = 1; }
      o.fx = [...types]; const T = f.t; o.left = Fx.list.filter(e => (e.t0 || 0) < (end || T) && T < (e.t0 || 0) + (e.life || 0) && !['mark'].includes(e.type)).map(e => e.type + ' ' + (+(T - e.t0).toFixed(1)) + '/' + (+(e.life || 0).toFixed(1))).slice(0, 6); if (!o.left.length) delete o.left;
      const does = {}; for (const e of log) { let q = e.type; if (q === 'land') { const w = (e.blow.struckU || e.blow.tgt || act.target || {}).kind; if (e.dmg) q += ' hurts ' + w; if (e.heal) q += ' heals ' + w; for (const h of e.heals || []) q += ' heals ' + h.unit.kind; for (const h of e.splash || []) q += ' splash ' + (h.unit || h.u || {}).kind; for (const x of ['raised', 'marked', 'bled', 'exposed', 'ward', 'warded', 'sunder', 'evaded', 'reaped', 'blessed']) if (e[x] && !(Array.isArray(e[x]) && !e[x].length)) q += ' ' + x; }
        if (e.id) q += ':' + e.id; if (e.unit && e.unit.kind) q += '>' + e.unit.kind; else if (e.type === 'hit' || e.type === 'blow') q += ''; does[q] = (does[q] || 0) + 1; } o.does = does;
      o.hp = f.units.map(q => q.kind + ' ' + Math.round(q.hp - (q.side === 'enemy' || !PARTY.includes(move.who) ? 1000000 : 0)));
    }
    return o;
  }
  // what each picture is of
  function plan(o) {
    if (window.MC_AT) return window.MC_AT.map(t => t + o.t0);
    if (window.MC_AFTER) { const H = o.L.filter(b => b[1] && b[2]), z = (H.length ? H : o.L)[window.MC_HIT == null ? Math.max(0, (H.length || o.L.length) - 1) : Math.min(window.MC_HIT, (H.length || o.L.length) - 1)]; return window.MC_AFTER.map(t => t + o.t0 + (z ? z[0] : 0)); }
    const E = (o.len || 2), M = o.L.filter(b => b[1] && b[2]).map(b => b[0]), L = M.length ? M : o.L.map(b => b[0]);
    let T; if (!L.length) T = [0.15, 0.35, 0.55, 0.75, 0.95].map(k => k * E).concat(E + 1.1);
    else { const a = L[0], z = L[L.length - 1], tail = [Math.min(z + 0.32, E + 0.3), E + 1.1];
      if (L.length === 1) T = [a * 0.45, a - 0.07, a + 0.017, a + 0.13, ...tail];
      else if (L.length === 2) T = [a * 0.55, a - 0.06, a + 0.017, z + 0.017, ...tail];
      else { const pick = []; const m = Math.min(8, L.length); for (let i = 0; i < m; i++) pick.push(L[Math.round(i * (L.length - 1) / (m - 1))] + 0.017); T = [a * 0.55, a - 0.06, ...pick, ...tail]; while (T.length < 12) { let g = 0, at = 0; T.sort((p, q) => p - q); for (let i = 1; i < T.length; i++) if (T[i] - T[i - 1] > g) { g = T[i] - T[i - 1]; at = i; } T.splice(at, 0, (T[at] + T[at - 1]) / 2); } } }
    return T.map(t => Math.max(0.03, t)).sort((p, q) => p - q).map(t => t + o.t0);
  }
  const BIG = !!window.MC_BIG, TW = BIG ? 640 : 320, FULL = !!window.MC_FULL, TH = FULL ? TW * 9 / 16 : BIG ? 288 : 144, [SX, SY, SW, SH] = FULL ? [0, 0, 1280, 720] : [60, 174, 1160, 522];
  const P = pics ? { shot(t, act, label) { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(App.canvas, SX, SY, SW, SH, 0, 0, TW, TH); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, label ? 84 : 40, 12); g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.fillText((label ? label + ' ' : '') + (t - act.t0).toFixed(2), 3, 10); return c; } } : null;
  pics = P;
  // --life: one enemy's way in, its idle, being hurt, broken and beaten, each by Ash's own three cuts
  function life(kind) {
    const def0 = FIGHTS[kind + 'Act'] || FIGHTS[kind] || { enemies: [{ kind, x: 452, y: FIGHT_Y }] }, o = { id: kind, who: kind, name: 'life', L: [], says: 'way in, idle, hurt, broken, beaten' }, row = [];
    const f = makeFight(Object.assign({}, def0, { heroes: [{ kind: 'hero', x: 232, y: FIGHT_Y }] }), { seed: 1, windows: 'normal' }), u = f.units.find(q => q.side === 'enemy' && q.kind === kind);
    if (!u) return Object.assign(o, { fail: 'not in its fight' });
    const h = f.living('hero')[0]; h.hp = h.hpMax = 1000000; for (const q of f.units) if (q.side === 'enemy') q.hp = q.hpMax = 1000000;
    Stage.use(homeOf(def0, f)); field = null;
    PairScene.S = null; App.F = f; App.wall = 0; App.overAt = null; View.reset(f); Fx.clear(); Menu.reset(); View.update(0); dress();
    const bot = botMake(f, { skill: 1, seed: 1, only: { cmd: 'attack' } }), S = ARRIVE[kind], D = FALL[kind], v = View.of(u);
    let phase = 'in', t1 = 0, k = 0, last = '', cut = 0; f.arrive = {}; if (S) f.arrive[u.id] = 0.1; const lenIn = S ? S.len + 0.1 : 0.1; for (const q of f.units) q.next = 1e9; f.gapT = lenIn + 1.4;
    const want = { in: [0.2, 0.45, 0.7, 0.92].map(q => q * lenIn).concat(lenIn + 1.2), hurt: [], broken: [], down: [] }; if (!S) want.in = [0.1, 1.2]; let acts = 0; const track = [];
    const pose = () => JSON.stringify(Object.values(v.p || {}).map(q => typeof q === 'number' ? Math.round(q * 10) : 0));
    for (let n = 0; n < 60 * 70; n++) {
      const t = f.t; if (f.phase !== 'act') { for (const q of f.units) q.next = q === h ? 0 : 1e9; }
      if (phase !== 'in' && !f.over) botStep(bot);
      if (phase === 'in' && t > lenIn + 1.3) { phase = 'hurt'; t1 = t; }
      if (phase === 'hurt' && f.act && f.act.actor === h && f.act.done && !f.act.seen) { f.act.seen = 1; acts++; if (acts === 1) { if (u.stagMax) u.stag = u.stagMax * 0.999; else acts = 2; } if (acts >= 2) { u.hp = 1; phase = 'end'; } if (u.stagMax && u.broken === false && acts === 1) o.brk = 1; }
      f.step(); const T = f.t; App.wall = T; View.update(T);
      let snap = null; const a = f.act;
      if (phase === 'in') { if (want.in.length && T >= want.in[0]) { want.in.shift(); snap = S && T < lenIn ? 'way in' : 'idle'; } }
      else if (v.fallT != null && T >= v.fallT) { const f0 = v.fallFromT === v.fallT ? Math.max(v.fallT, v.fallShownT) : v.fallT, L = D ? D.len : 0.7; if (o.f0 == null || o.f0 !== f0) { if (o.f0 == null) want.down = [0.12, 0.4, 0.7, 1.02]; o.f0 = f0; } if (want.down.length && T >= f0 + want.down[0] * L) { want.down.shift(); snap = 'beaten'; } if (T > f0 + L + (D ? (D.lie == null ? 0.5 : D.lie) : 0.5) + 0.8) { o.gone = +(v.alpha == null ? 1 : v.alpha).toFixed(2); break; } }
      else if (a && a.actor === h && a.bi > cut && !a.done) { const b = a.blows[a.bi - 1]; if (T >= b.L + 0.09) { cut = a.bi; if (row.filter(q => q.w === 'hurt').length < 2 && a.bi !== 2) snap = 'hurt'; } }
      else if (!a) { cut = 0; if (u.broken && !o.bs) o.bs = T; }
      if (u.broken && !snap && row.filter(q => q.w === 'broken').length < 1 && T > (o.bt = o.bt || T) + 1.75) snap = 'broken';
      far = !snap; if (snap) fresh();
      if (snap) { render(T); const c = pics && pics.shot(T, { t0: 0 }, snap); row.push({ w: snap, c }); }
      else { tiny.save(); HeroFx.drawBack(tiny, T); View.drawSlowBack(tiny, T); Fx.drawFloor(tiny, T); View.draw(tiny, T); Fx.draw(tiny, T); View.drawFx(tiny, T); tiny.restore(); }
      far = true;
      if (Object.values(v.p || {}).some(q => typeof q === 'number' && !isFinite(q))) { const w = kind + '.' + Object.keys(v.p).filter(c => typeof v.p[c] === 'number' && !isFinite(v.p[c])).join('+'); const N = o.nan = o.nan || {}; if (!N[w]) N[w] = [+T.toFixed(2), 0]; N[w][1]++; }
      if (n % 2 === 0) track.push([+T.toFixed(3), v.x, v.y - (v.lift || 0), num(v.p), v.alpha == null ? 1 : v.alpha, a ? 1 : 0, v.react && T >= v.react.t0 ? v.react.kind : '']);
    }
    if (!S) o.noIn = 1; if (!D) o.noFall = 1; if (!row.some(q => q.w === 'beaten')) o.fail = 'never fell'; if (!row.some(q => q.w === 'broken') && u.stagMax) o.noBreak = 1;
    { const R = {}, pop = {}; for (const q of Object.values(v.art.poses || {})) for (const c in q) if (typeof q[c] === 'number') { R[c] = R[c] || [q[c], q[c]]; R[c][0] = Math.min(R[c][0], q[c]); R[c][1] = Math.max(R[c][1], q[c]); }
      for (let i = 2; i < track.length - 1; i++) for (const c of ['@x', '@y', ...Object.keys(track[i][3])]) { if (['beat', 'sway', 'gait', 'fly', 'drag', 'face', 'lEx', 'lEy', 'rEx', 'rEy'].includes(c)) continue; const g = q => c === '@x' ? q[1] : c === '@y' ? q[2] : q[3][c], [a0, a, b, d1] = [track[i - 2], track[i - 1], track[i], track[i + 1]].map(g); if ([a0, a, b, d1].some(q => q === undefined)) continue; const rng = c[0] === '@' ? 0 : R[c] ? R[c][1] - R[c][0] : 0; if (c[0] !== '@' && rng < 1e-3) continue; let d = Math.abs(b - a); if (c === 'turn' || c === 'pa' || c === 'roll') d = Math.abs(((b - a) % 360 + 540) % 360 - 180); if (d < (c[0] === '@' ? 14 : 0.3 * rng) || d < 1e-3 || Math.abs(d1 - b) > 0.2 * d || Math.abs(a - a0) > 0.2 * d) continue; const at = kind + '@' + track[i][0].toFixed(2) + (track[i][6] ? 'r:' + track[i][6] : ''); (pop[at] = pop[at] || []).push(c + ' ' + (c[0] === '@' ? d.toFixed(0) : Math.round(d / rng * 100) + '%')); }
      if (Object.keys(pop).length) o.pop = pop; }
    if (pics) { o.row = row.map(q => q.c); } return o;
  }
  if (lifeOf) for (const kind of ids) { errs = []; let o; try { o = life(kind); } catch (e) { o = { id: kind, who: kind, name: 'life', fail: (e.stack || String(e)).slice(0, 300) }; }
    if (o.row && o.row.length) { const cols = 7, rows = Math.ceil(o.row.length / cols), c = document.createElement('canvas'); c.width = 274 * cols; c.height = 18 + 123 * rows; const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#ffd98a'; g.font = 'bold 13px sans-serif'; g.fillText(`${kind} / ${KITS[kind].name || ''}${o.noIn ? ' (no way in of its own)' : ''}${o.noFall ? ' (no fall of its own)' : ''}`, 5, 13); g.imageSmoothingQuality = 'high'; o.row.forEach((q, i) => g.drawImage(q, (i % cols) * 274, 18 + Math.floor(i / cols) * 123, 274, 123)); o.pic = c.toDataURL('image/jpeg', 0.86); } delete o.row;
    if (errs.length) o.errs = [...new Set(errs)].slice(0, 5); R.push(o); }
  else for (const id of ids) {
    const move = MOVES[id]; errs = []; let o;
    if (window.MC_SAYS) {          // (--says) does its line say so when it always reaches every fighter? Ten fights each, none of them played out
      if (PARTY.includes(move.who)) continue; o = { id, who: move.who, says: FOE_TELLS[id] || null, tot: 0, all: 0 }; R.push(o); let line = null;
      for (let sd = 1; sd <= 10; sd++) try { const Q = setup(id, move, sd * 7); Q.f.step(); fightStart(Q.f, Q.u, id, Q.tgt); const A = Q.f.act, hs = Q.f.living('hero'); if (!A) continue; line = foeTell(A); if (!A.blows.length) continue; o.tot++; if (hs.every(h => A.blows.some(b => b.def && b.def.crash || (b.tgt || A.target) === h))) o.all++; } catch (e) { o.err = String(e); }
      o.line = line; o.kits = Object.keys(KITS).filter(k => !/Old$/.test(k) && [].concat(KITS[k].moves || []).includes(id)); o.wide = move.banner && line ? uiTextW(line) - (AW - 16) : 0; o.rows = line && !move.banner ? uiWrapLines(line, 330).length : 1; continue;
    }
    try { o = play(id, move, null); } catch (e) { o = { id, who: move.who, fail: (e.stack || String(e)).slice(0, 300) }; }
    o.name = move.name; o.says = (typeof FOE_TELLS !== 'undefined' && FOE_TELLS[id]) || [move.hint, move.note].filter(Boolean).join(' ') || ''; if (move.pair) o.pair = move.pair.who;
    if (P && o.L) try {
      const row = play(id, move, plan(o)); if (Array.isArray(row) && row.length) {
        const cols = BIG ? 3 : 6, rows = Math.ceil(row.length / cols), c = document.createElement('canvas'); c.width = TW * cols; c.height = 18 + TH * rows; const g = c.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, c.width, c.height);
        g.fillStyle = '#ffd98a'; g.font = 'bold 13px sans-serif'; g.fillText(`${move.who} / ${id} / ${o.name}${o.pair ? ' (with ' + o.pair + ')' : ''}: ${String(o.says).replace(/\{[Nn]\}/g, 'It').slice(0, 210)}`, 5, 13);
        row.forEach((q, i) => g.drawImage(q, (i % cols) * TW, 18 + Math.floor(i / cols) * TH)); o.pic = c.toDataURL('image/jpeg', 0.86); } } catch (e) { errs.push('pictures: ' + e.stack.slice(0, 200)); }
    if (errs.length) o.errs = [...new Set(errs)].slice(0, 5);
    R.push(o);
  }
  return R;
}

const arg = process.argv.slice(2), opt = k => (arg.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1], OUT = arg.find(a => !a.startsWith('--')) || 'movecheck';
function run(at, n) { return new Promise((ok, no) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'movecheck-')), page = path.join(dir, 'page.html'), who = opt('who'), only = opt('only');
  const src = fs.readFileSync(path.join(ROOT, 'tools/film.html'), 'utf8').replace("document.title = 'Film done';", '')
    .replace('<head>', '<head><base href="' + url.pathToFileURL(path.join(ROOT, 'tools')) + '/"><script>window.onerror=m=>document.title=m</script>')
    .replace('new URLSearchParams(location.search)', 'new URLSearchParams("fight=golem&hud=0")')
    .replace('for (const T of times) {', `const all = ${arg.includes('--life')} ? Object.keys(KITS).filter(k => !['hero', 'mage', 'archer', 'duelist', 'healer', 'puppet'].includes(k) && !/Old$/.test(k) && (${JSON.stringify(who || '')} === '' || ${JSON.stringify((who || '').split(','))}.includes(k))) : Object.keys(MOVES).filter(k => (${JSON.stringify(who || '')} === '' || ${JSON.stringify((who || '').split(','))}.includes(MOVES[k].who)) && (${JSON.stringify(only || '')} === '' || ${JSON.stringify((only || '').split(','))}.includes(k)));
      if (typeof FOE_TELLS === 'undefined') try { (0, eval)(${JSON.stringify(fs.readFileSync(path.join(ROOT, 'js/foetells.js'), 'utf8').replace('const FOE_TELLS', 'var FOE_TELLS'))}); } catch (e) { console.log(String(e)); }
      window.MC_SAYS = ${arg.includes('--says')}; window.MC_HOME = ${JSON.stringify(homes())}; window.MC_BIG = ${arg.includes('--big')}; window.MC_FULL = ${arg.includes('--full')}; window.MC_AT = ${opt('at') ? JSON.stringify(opt('at').split(',').map(Number)) : 'null'}; window.MC_AFTER = ${opt('after') ? JSON.stringify(opt('after').split(',').map(Number)) : 'null'}; window.MC_HIT = ${opt('hit') || 'null'}; const recs = (${install})(all.slice(${at}, ${at + n}), ${arg.includes('--block')}, ${!arg.includes('--nopics')}, ${arg.includes('--life')});
      const out = document.createElement('pre'); out.id = 'mc'; out.textContent = JSON.stringify({ total: all.length, recs }); document.body.appendChild(out); return;
      for (const T of times) {`);
  fs.writeFileSync(page, src);
  let so = ''; const ch = spawn(CHROME, ['--headless=new', ...tidy.flags, '--allow-file-access-from-files', '--window-size=1280,807', '--mute-audio', '--user-data-dir=' + path.join(dir, 'p'), '--virtual-time-budget=20000', '--dump-dom', url.pathToFileURL(page).href + '?' + (arg.find(a => a.startsWith('--q=')) || '').slice(4)], { stdio: ['ignore', 'pipe', 'ignore'], timeout: arg.some(a => a.startsWith('--only')) ? 45000 : 400000 });          // (now and then a headless Chrome sits there doing nothing: stopped, and tried once more)
  ch.stdout.setEncoding('utf8'); ch.stdout.on('data', d => so += d); ch.on('close', () => {
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); } catch (e) {}
    const m = /<pre id="mc">(.*?)<\/pre>/s.exec(so); if (!m) return no(Error('no result: ' + (so.match(/<title>[^<]*/) || [''])[0]));
    ok(JSON.parse(m[1].replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&'))); }); }); }
(async () => {
  const chunk = +(opt('chunk') || 40), jobs = +(opt('jobs') || (opt('only') && opt('only').split(',').length <= 40 ? 1 : 5)), parts = [], t0 = Date.now(); let next = 0, total = Infinity, bad = 0; fs.mkdirSync(path.join(OUT, 'pics'), { recursive: true });
  const save = () => fs.writeFileSync(path.join(OUT, 'moves.json'), JSON.stringify(parts.flat().filter(Boolean)));
  await Promise.all(Array.from({ length: jobs }, async () => { while (next < total) { const at = next; next += chunk; for (let k = 0; ; k++) try {
    const r = await run(at, chunk); total = Math.min(total, r.total); for (const o of r.recs) if (o.pic) { fs.writeFileSync(path.join(OUT, 'pics', o.id + '.jpg'), Buffer.from(o.pic.split(',')[1], 'base64')); o.pic = 1; }
    parts[at / chunk] = r.recs; save(); console.log(Math.min(at + chunk, total) + '/' + total, Math.round((Date.now() - t0) / 1000) + ' s'); break; } catch (e) { if (k) { bad++; console.log('chunk', at, String(e)); if (total === Infinity && bad >= Math.max(jobs, 3)) { total = 0; process.exitCode = 1; console.log('STOPPED: nothing has worked yet'); } break; } } } }));
  save(); const broke = parts.flat().filter(o => o && (o.fail || o.stuck)); for (const o of broke) console.log('BROKE:', o.id, o.fail || 'never finished');          // (an error inside a move, which ends it there)
  if (arg.includes('--says')) {
    const L = parts.flat().filter(Boolean), W = /every(one|body)|all of (you|your)|all over you|you all|each of you/i, say = (t, l) => console.log(t + ': ' + (l.length ? l.map(o => '\n  ' + o.who + ' ' + o.id + ': ' + o.says).join('') : 'none'));
    say('NO LINE', L.filter(o => !o.says && o.kits.length)); say("ALWAYS HITS EVERYONE, LINE DOESN'T SAY SO", L.filter(o => o.says && o.tot && o.all === o.tot && !W.test(o.says)));
    say('SAYS EVERYONE, NOT ALWAYS TRUE', L.filter(o => o.says && o.all < o.tot && W.test(o.says))); say('TOO LONG FOR THE SCREEN', L.filter(o => o.wide > 0 || o.rows > 2)); say("COULDN'T START", L.filter(o => o.err && !o.tot));
  }
  save(); console.log(parts.flat().filter(Boolean).length, 'moves', broke.length, 'broke', bad, 'chunks failed', Math.round((Date.now() - t0) / 1000) + ' s');
})();
