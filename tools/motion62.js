'use strict';
// (plan 62, step 2) The measuring page: tools/motion62.html. Every move of every fighter is played from its own keys with a
// fixed anchor (where it stands is not moved: the art's own picture, as the study's numbers are), sampled every 0.01 s:
// the leading point and the body (tools/lead62.js). Checks 1 to 5 of plan 62 are worked out from those samples and the
// move's keys, one row a move, in window.M62.csv (tools/motion62-run.js writes it to docs/anim-pass/motion-62.csv).
//   ?who=hero,duelist   only those kits (default: everyone)       &kit=61  the game as it was before plan 62
//   &move=heartfire     only that move                            &dump=1  the samples too (window.M62.samples)
window.removeEventListener('load', boot);
Store.canWrite = false;
(() => {
  const Q = new URLSearchParams(location.search), DT = 0.01;
  const M62 = window.M62 = { rows: [], samples: {}, done: false, errs: [], csv: '' };
  window.addEventListener('error', e => M62.errs.push(String(e.message) + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  const PARTY = ['hero', 'mage', 'duelist', 'archer', 'healer'];
  const roleOf = (k, K) => PARTY.includes(k) ? 'player' : /Old$/.test(k) ? 'retired' : K.boss ? 'boss' : K.elite ? 'elite' : K.passive ? 'passive' : k === 'puppet' || k === 'post' ? 'test' : 'common';
  const movesOf = (k, K) => {
    const L = [K.basic, ...(K.skills || []), K.ult, K.brace, ...[].concat(K.moves || [])];
    if (PARTY.includes(k)) for (const id in MOVES) if (MOVES[id].who === k) L.push(id);          // (moves learned later sit only in MOVES)
    return [...new Set(L.filter(id => typeof id === 'string' && MOVES[id]))];
  };
  // the plan's "left as they are": snaps and moves whose stillness or poses are the point
  const LEFT = { lastEmber: 'left as is (Last Ember)', twinEmbers: 'left as is (Twin Embers)' };
  const SNAP = (who, pose) => who === 'archer' && /oose|rel|shot/i.test(pose || '');          // Tess's releases stay a snap (plan 60)
  const want = Q.get('who') ? Q.get('who').split(',') : null, only = Q.get('move');
  const d2 = (a, b) => (a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0);
  const TRAVEL = ['adv', 'air', 'dx', 'dy', 'hov', 'up', 'fly'];

  function trackOf(m, partner, fin) {
    const a = { move: m, t0: 0, actor: { kind: '?' }, blows: m.blows.map((def, i) => ({ def, i, L: def.at })), done: true, cut: false };
    a.bi = a.blows.length; a.lastL = a.blows.length ? Math.max(...a.blows.map(b => b.L)) : 0;
    // (the hero's finishing hit, plan 57: every press clean puts one more blow on the end, with its own way home)
    if (fin) { const D = fin, last = a.blows[a.blows.length - 1], L = last.L + finGap(D, last); a.blows.push({ def: D.def, i: a.blows.length, L }); a.bi++; a.lastL = L; a.fin = { D }; }
    // (the way home waits out the freeze on the last hit, as the engine does (fightResolve's tailLate): pressed good, or clean
    // for a finisher, which also holds the follow-through CLEAN_STAND longer)
    const T = fin ? fin.tail || m.tail : m.tail, lb = a.blows[a.blows.length - 1];
    if (!m.ownClock && T && T.length && lb && typeof freezeOf === 'function') {
      const g = fin ? 'clean' : 'good';
      a.tailLate = Math.max(0, freezeOf(g, blowWeight(lb.def)) - (T[0][0] - T[0][2])) + (fin && typeof CLEAN_STAND !== 'undefined' ? CLEAN_STAND : 0);
    }
    if (partner) {
      const K = m.pair.keys.map(k => ({ t: k[0], pose: k[1], in: k[2], ease: k[3], land: false }));
      for (const k of K) if (m.blows.some(b => b.partner && Math.abs(b.at - k.t) < 1e-6) && k.ease === 'in') k.land = true;
      K.move = m; if (m.pair.partnerBlend) K.partnerBlend = m.pair.partnerBlend;
      return { K, L: m.blows.filter(b => b.partner).map(b => b.at), lastL: a.lastL };
    }
    const K = actionKeys(a);
    // (a blow the body strikes: its own keys land on it. The fire leaping by itself, a beat in a scene, has none)
    // (step 7: an enemy's blows are all ones the party guards, so for an enemy a guard blow is its own hit)
    const own = b => !b.def.partner && (!PARTY.includes(m.who) || b.def.input !== 'guard') && (b.def.keys || []).some(k => k[0] === 0);
    return { K, L: a.blows.filter(own).map(b => b.L), lastL: a.lastL };
  }

  function measure(kind, art, id, partner, fin) {
    const A = ART[art], m = MOVES[id], tr = trackOf(m, partner, fin), K = tr.K;
    // (only hits the body plays: a key lands on them. A blow with no pose of its own, the fire leaping by itself, a beat in a
    // scene the body isn't in, is not measured as a hit)
    const Ls = [...new Set(tr.L.map(x => +x.toFixed(3)))].filter(L => { const i = K.findIndex(k => Math.abs(k.t - L) < 1e-6); return i >= 0 && (!i || K[i - 1].pose !== K[i].pose); }).sort((a, b) => a - b);
    const lastKey = K.length ? Math.max(...K.map(k => k.t)) : 0;
    const end = Math.max(lastKey, tr.lastL) + 0.3, t0 = Math.min(0, ...K.map(k => k.t - (k.in || 0))) - 0.1;
    const S = [];
    for (let t = t0; t <= end + 1e-9; t += DT) {
      const p = poseAt(K, A.poses, A.rest, t), o = Lead62.at(A, art, p), tv = {};
      for (const c of TRAVEL) if (typeof p[c] === 'number') tv[c] = p[c];
      S.push({ t: +t.toFixed(3), lead: o.lead, body: o.body, top: o.top, src: o.src, tv });
    }
    const at = t => S[Math.max(0, Math.min(S.length - 1, Math.round((t - t0) / DT)))];
    const moved = (a, b) => TRAVEL.some(c => Math.abs((b.tv[c] || 0) - (a.tv[c] || 0)) > (c === 'adv' ? 0.03 : 1.5));
    // ---- 1. the wait shows something: the longest stretch in the 1.2 s before each hit (after the one before) where the leading
    // point stays within 2 units and the body within 1, and nothing travels
    let still = 0, stillAt = null;
    Ls.forEach((L, j) => {
      const lo = Math.max(j ? Ls[j - 1] + 0.15 : t0, L - 1.2), hi = L - 0.05, W = S.filter(s => s.t >= lo && s.t <= hi);
      for (let i = 0; i < W.length; i++) {
        let k = i;
        while (k + 1 < W.length && d2(W[k + 1].lead, W[i].lead) <= 2 && d2(W[k + 1].body, W[i].body) <= 1 && !moved(W[i], W[k + 1])) k++;
        const len = W[k].t - W[i].t;
        if (len > still + 1e-9) { still = len; stillAt = [W[i].t, W[k].t, L]; }
        i = k;
      }
    });
    // ---- 2. long wait, short release: the key landing on each hit, how long it takes, and any held gap before it
    const rel = [], gaps = [];
    for (const L of Ls) {
      const i = K.findIndex(k => Math.abs(k.t - L) < 1e-6);
      if (i < 0) { rel.push(null); gaps.push(null); continue; }
      const k = K[i], st = j => Math.max(K[j].t - (K[j].in || 0), j ? K[j - 1].t : -Infinity);
      // (step 7) a strike in two keys, the speeding-up one ('in') and an even one carrying it on to the hit ('lin'), is one
      // release: read from where the first sets off
      let j = i;
      while (j > 0 && K[j].ease === 'lin' && (K[j - 1].ease === 'in' || K[j - 1].ease === 'lin') && K[j - 1].t >= st(j) - 1e-6 && L - st(j - 1) <= 0.25 + 1e-6 && !Ls.some(x => Math.abs(K[j - 1].t - x) < 1e-6)) j--;          // (never back past another hit)
      const s = st(j), prevT = j ? K[j - 1].t : -Infinity;
      rel.push({ r: +(L - s).toFixed(3), snap: SNAP(m.who, k.pose) });
      gaps.push(j && prevT < s ? +(s - prevT).toFixed(3) : 0);
    }
    // ---- 3. travel left after the hit: how far the leading point goes on in the 0.15 s after it
    const carry = Ls.map(L => { const c = at(L); let mx = 0; for (const s of S) if (s.t > L && s.t <= L + 0.15) mx = Math.max(mx, d2(s.lead, c.lead)); return +mx.toFixed(1); });
    // ---- 4 (the part for one move): a jump or a reversal of the leading point near a hit
    let jumps = 0, revs = 0;
    for (const L of Ls) {
      const W = S.filter(s => s.t >= L - 0.2 && s.t <= L + 0.15);
      // (a jump is a spike: one step far longer than the steps either side of it, not just speed: a fast cut's point
      // really does cover 15 to 20 units in 0.01 s. A reversal is the point turning back on itself while moving fast)
      const st = i => { const a = W[i - 1] && W[i - 1].lead, b = W[i] && W[i].lead; return a && b ? Math.hypot(b.x - a.x, b.y - a.y) : 0; };
      for (let i = 2; i < W.length; i++) {
        const a = W[i - 2].lead, b = W[i - 1].lead, c = W[i].lead; if (!a || !b || !c) continue;
        const v1 = { x: b.x - a.x, y: b.y - a.y }, v2 = { x: c.x - b.x, y: c.y - b.y }, n1 = Math.hypot(v1.x, v1.y), n2 = Math.hypot(v2.x, v2.y);
        if (n2 > 24 && n2 > 2.5 * Math.max(n1, i + 1 < W.length ? st(i + 1) : 0)) jumps++;
        if (n1 > 3 && n2 > 3 && (v1.x * v2.x + v1.y * v2.y) / (n1 * n2) < -0.5) revs++;
      }
    }
    // the path into the first hit, for comparing moves of one fighter (relative to the point at the hit)
    const L1 = Ls[0], path = L1 == null ? null : S.filter(s => s.t >= L1 - 0.15 && s.t <= L1 + 0.1).map(s => s.lead && at(L1).lead ? { x: s.lead.x - at(L1).lead.x, y: s.lead.y - at(L1).lead.y } : null);
    // ---- 5. the ending has a bottom: after the last hit, how far the hips (tools/lead62.js: the art's own, or the middle of
    // its shape) go below both where they were on the hit and where they end
    let bottom = null;
    if (Ls.length) {
      const Lz = Ls[Ls.length - 1], c = at(Lz), e = S[S.length - 1], W = S.filter(s => s.t > Lz && s.top != null);
      if (c.top != null && e.top != null && W.length) { const low = Math.max(...W.map(s => s.top)); bottom = +(low - Math.max(c.top, e.top)).toFixed(1); }
    }
    if (Q.get('dump')) M62.samples[art + ':' + id + (partner ? ':partner' : fin ? ':finisher' : '')] = S;
    return { Ls, still: +still.toFixed(2), stillAt, rel, gaps, carry, jumps, revs, path, bottom, src: S.find(s => s.src) ? S.find(s => s.lead).src : '', end: +end.toFixed(2) };
  }

  // (step 7) &leadcheck=1: for every art that names its own leading point, does it sit on what is drawn? For each of its poses,
  // the distance from the point to the nearest drawn pixel (and from its mirror image, in case the rig faces the other way)
  if (Q.get('leadcheck')) {
    const lines = [];
    for (const art in LEAD62_ARTS) {
      if (!LEAD62_ARTS[art].lead) continue;
      const A = ART[art]; if (!A || !A.poses || !A.rest) { lines.push(art + ': no art'); continue; }
      const ds = [], dm = []; let errs = 0;
      for (const pn in A.poses) {
        if (pn[0] === '_') continue;
        const p = Object.assign({}, A.poses[A.rest] || {}, A.poses[pn]);
        let L; try { L = LEAD62_ARTS[art].lead(A, p); } catch (e) { errs++; continue; }
        const st = {}; try { A.draw(Object.assign({}, p), st, {}); } catch (e) { errs++; continue; }
        if (!L || !st.c) { errs++; continue; }
        const sc = st.sc || 1, d = st.c.getContext('2d').getImageData(0, 0, st.w, st.h).data;
        const near = (x, y) => { let b = 99; for (let j = 0; j < st.h; j++) for (let i = 0; i < st.w; i++) if (d[(j * st.w + i) * 4 + 3] >= 128) { const q = Math.hypot((st.ox + i + 0.5) * sc - x, (st.oy + j + 0.5) * sc - y); if (q < b) b = q; } return b; };
        ds.push(near(L.x, L.y)); dm.push(near(-L.x, L.y));
      }
      const med = a => (a.length ? a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(1) : '-');
      lines.push(`${art}: poses ${ds.length}, errors ${errs}, median gap ${med(ds)} (mirrored ${med(dm)}), worst ${ds.length ? Math.max(...ds).toFixed(1) : '-'}`);
    }
    M62.csv = lines.join('\n') + '\n'; M62.done = true; document.title = 'Motion done';
    const pre = document.createElement('pre'); pre.id = 'sum'; pre.textContent = 'lead check: ' + lines.length; document.body.appendChild(pre);
    return;
  }

  // (step 10) &react=1: the party's reactions (View.reactAt, as the fight plays them), their fall when knocked out and their
  // rise, sampled 60 times a second with the slide (dx, dy, dz) left out: the pose alone. Per reaction: the longest stretch
  // the pose holds still (r1, a body frozen while it slides reads as a doll: under 0.15 s), the biggest one-frame jump of the
  // leading point or hips after the first frame that is a spike, far longer than the steps either side of it (r2, under 6), how far it gets below both where it starts and where it ends
  // (r3, the give: 1.5 or more, for the ones that take a blow or land), and how far it moves in its last frame (r4, under
  // 1: it eases home). Written to window.M62.csv (motion62-run.js out=).
  if (Q.get('react')) {
    const KINDS = (Q.get('kinds') || 'guard,braced,dodge,hurt,flinch63,thrown63,riposte,fall,rise').split(','), H = 1 / 60;
    const give = new Set(['braced', 'dodge', 'hurt', 'flinch63', 'thrown63', 'fall', 'rise']);
    const rows = [['who', 'art', 'react', 'life', 'r1_still_s', 'r1', 'r2_jump', 'r2', 'r3_give', 'r3', 'r4_last', 'r4', 'fails'].join(',')];
    const f = [0, 0, 0, 0]; let n = 0;
    for (const k of PARTY) {
      if (want && !want.includes(k)) continue;
      const an = artOf(k), A = ART[an]; if (!A || !A.poses) continue;
      for (const kind of KINDS) {
        let life, at;
        const v = { art: A, u: { kind: k, side: 'hero' }, react: { kind, t0: 0, w: 0.6, hold: 0.1, dir: 1, dist: 30 } };
        if (kind === 'fall' || kind === 'rise') {
          const R = typeof PFALL62 !== 'undefined' && ANIM62 ? PFALL62[kind === 'fall' ? 'fall' : 'rise'](A) : null;
          if (R) { life = R.life; at = t => R.at(t); }
          else if (kind === 'fall') { life = 0.4; const D = A.poses[A.poses.kneel ? 'kneel' : 'down'] || A.poses[A.rest], R0 = A.poses[A.rest]; at = t => poseMix(R0, D, smooth(t / 0.4)); }
          else { life = 0.2; const D = A.poses[A.poses.kneel ? 'kneel' : 'down'] || A.poses[A.rest], R0 = A.poses[A.rest]; at = t => poseMix(D, R0, smooth(t / 0.2)); }
        } else {
          const R = View.reactOf(v, kind); if (!R) continue;
          life = R.life; at = t => View.reactAt(v, t).p;
        }
        const S = [];
        for (let t = 0; t <= life + 1e-9; t += H) { const o = Lead62.at(A, an, Object.assign({}, A.poses[A.rest], at(t))); S.push({ t, lead: o.lead, body: o.body, top: o.top }); }
        let still = 0;
        for (let i = 1; i < S.length - 1; i++) { let j = i; while (j + 1 < S.length - 1 && d2(S[j + 1].lead, S[i].lead) <= 1 && d2(S[j + 1].body, S[i].body) <= 0.7) j++; still = Math.max(still, S[j].t - S[i].t); i = j; }
        // (a jump is a spike, as check 4's: one step far longer than the steps either side of it; a blade moving fast is not one)
        const stp = i => (i >= 1 && i < S.length ? Math.max(d2(S[i].lead, S[i - 1].lead), 2 * d2(S[i].body, S[i - 1].body)) : 0);
        let jump = 0; for (let i = 2; i < S.length; i++) { const x = stp(i); if (x > 2.5 * Math.max(stp(i - 1), stp(i + 1))) jump = Math.max(jump, x); }
        const tops = S.filter(s => s.top != null), low = tops.length ? Math.max(...tops.slice(1).map(s => s.top)) : null;
        const gv = low == null ? null : +(low - Math.max(tops[0].top, tops[tops.length - 1].top)).toFixed(1);
        const last = S.length > 1 ? d2(S[S.length - 1].lead, S[S.length - 2].lead) : 0;
        const c = [still >= 0.15, jump >= 6, give.has(kind) && kind !== 'fall' && (gv == null || gv < 1.5), last >= 1];
        c.forEach((x, i) => { if (x) f[i]++; }); n++;
        rows.push([k, an, kind, life.toFixed(2), still.toFixed(2), c[0] ? 'FAIL' : 'ok', jump.toFixed(1), c[1] ? 'FAIL' : 'ok', gv, !give.has(kind) || kind === 'fall' ? 'n/a' : c[2] ? 'FAIL' : 'ok', last.toFixed(1), c[3] ? 'FAIL' : 'ok', c.map((x, i) => (x ? i + 1 : '')).filter(Boolean).join(' ')].join(','));
      }
    }
    M62.csv = rows.join('\n') + '\n'; M62.done = true; document.title = 'Motion done';
    const pre = document.createElement('pre'); pre.id = 'sum'; pre.textContent = `${n} tracks measured; fails by check: ${f.map((x, i) => (i + 1) + ': ' + x).join(', ')}; errors 0`; document.body.appendChild(pre);
    return;
  }

  const out = [], paths = {};
  const kits = Object.keys(KITS).filter(k => (!want || want.includes(k)));
  const seen = new Set();
  for (const k of kits) {
    const Kt = KITS[k], role = roleOf(k, Kt);
    if (role === 'retired' || role === 'test') continue;
    let art; try { art = artOf(k); } catch (e) { continue; }
    if (!ART[art] || !ART[art].poses) continue;
    for (const id of movesOf(k, Kt)) {
      if (only && id !== only) continue;
      const m = MOVES[id], tracks = [[false, art]];
      if (m.pair && !m.pair.foe && Array.isArray(m.pair.keys) && m.who === k) { try { tracks.push([true, artOf(m.pair.who)]); } catch (e) {} }
      if (k === 'hero' && typeof HERO_FIN !== 'undefined' && HERO_FIN[id]) tracks.push([false, art, HERO_FIN[id]]);
      for (const [partner, ar, fin] of tracks) {
        const tag = id + (partner ? '/partner' : fin ? '/finisher' : '');
        const key = ar + '|' + tag; if (seen.has(key)) continue; seen.add(key);
        const who = partner ? m.pair.who : k;
        let r;
        try { r = measure(who, ar, id, partner, fin); } catch (e) { out.push({ who, art: ar, id: tag, name: m.name, role, err: String(e.message || e).slice(0, 120) }); continue; }
        (paths[ar] = paths[ar] || []).push({ id: tag, path: r.path });
        out.push(Object.assign({ who, art: ar, id: tag, name: m.name, role }, r));
      }
    }
  }
  // ---- 4. its own path: two moves of one fighter whose leading point travels the same way into their first hit
  const same = {};
  for (const ar in paths) {
    const L = paths[ar].filter(q => q.path && q.path.every(Boolean));
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      if (L[i].id.split('/')[0] === L[j].id.split('/')[0]) continue;          // (a move and its own finisher open the same way)
      const a = L[i].path, b = L[j].path, n = Math.min(a.length, b.length); if (n < 10) continue;
      let s = 0, span = 0; for (let q = 0; q < n; q++) { s += Math.hypot(a[q].x - b[q].x, a[q].y - b[q].y); span = Math.max(span, Math.hypot(a[q].x, a[q].y)); }
      if (span > 6 && s / n < 3) { (same[ar + '|' + L[i].id] = same[ar + '|' + L[i].id] || []).push(L[j].id); (same[ar + '|' + L[j].id] = same[ar + '|' + L[j].id] || []).push(L[i].id); }
    }
  }
  const csvq = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const head = ['who', 'art', 'move', 'name', 'role', 'lead', 'hits_s', 'c1_still_s', 'c1', 'c2_release_s', 'c2_gap_s', 'c2', 'c3_carry', 'c3', 'c4_same_path_as', 'c4_jumps', 'c4_reversals', 'c4', 'c5_bottom', 'c5', 'fails', 'note'];
  const rows = [head.join(',')];
  for (const r of out) {
    const base = r.id.split('/')[0], note = LEFT[base] || (r.err ? 'error: ' + r.err : '');
    if (r.err) { rows.push([r.who, r.art, r.id, r.name, r.role, '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 'error', note].map(csvq).join(',')); continue; }
    const c1 = r.still >= 0.3 ? 'FAIL' : 'ok';
    const relBad = r.rel.some(x => x && !x.snap && (x.r < 0.1 - 1e-6 || x.r > 0.18 + 1e-6)), gapBad = r.gaps.some(g => g > 0.03);
    const c2 = !r.Ls.length ? 'n/a' : relBad || gapBad ? 'FAIL' : 'ok';
    const c3 = !r.Ls.length || (MOVES[base] && MOVES[base].item) ? 'n/a' : r.carry.some(c => c < 2) ? 'FAIL' : 'ok';          // (an item's throw: check 6, the hand and the bottle)
    const sameAs = same[r.art + '|' + r.id] || [], c4 = !r.Ls.length ? 'n/a' : sameAs.length || r.jumps || r.revs ? 'FAIL' : 'ok';
    const c5 = r.bottom == null ? 'n/a' : r.bottom < 1.5 ? 'FAIL' : 'ok';
    const fails = [c1, c2, c3, c4, c5].map((c, i) => (c === 'FAIL' ? i + 1 : '')).filter(Boolean).join(' ');
    r.fails = fails; r.checks = [c1, c2, c3, c4, c5];
    rows.push([r.who, r.art, r.id, r.name, r.role, r.src, r.Ls.join(' '), r.still, c1, r.rel.map(x => (x ? x.r + (x.snap ? 'snap' : '') : '-')).join(' '), r.gaps.map(g => (g == null ? '-' : g)).join(' '), c2,
      r.carry.join(' '), c3, sameAs.join(' '), r.jumps, r.revs, c4, r.bottom, c5, fails,
      [note, c1 === 'FAIL' && r.stillAt ? 'still ' + r.stillAt[0].toFixed(2) + '-' + r.stillAt[1].toFixed(2) + ' s' : ''].filter(Boolean).join('; ')].map(csvq).join(','));          // (where the still wait is)
  }
  M62.rows = out; M62.csv = rows.join('\n') + '\n'; M62.done = true;
  document.title = 'Motion done';
  const pre = document.createElement('pre'); pre.id = 'sum'; pre.style.cssText = 'color:#ddd;font:12px monospace;position:absolute;top:0;left:0;background:#000;margin:0';
  const n = out.length, f = [0, 0, 0, 0, 0]; for (const r of out) if (r.checks) r.checks.forEach((c, i) => { if (c === 'FAIL') f[i]++; });
  pre.textContent = `${n} tracks measured; fails by check: ${f.map((x, i) => (i + 1) + ': ' + x).join(', ')}; errors ${out.filter(r => r.err).length}`;
  document.body.appendChild(pre);
})();
