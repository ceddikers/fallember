# puts the follow-up equipment into a copy of the game: python patch.py <game folder> <followup-gear.js>
import sys,io,re
g,src=sys.argv[1:3]
def rd(p): return io.open(p,encoding='utf8',newline='').read()
def wr(p,s): io.open(p,'w',encoding='utf8',newline='').write(s)
def sw(s,pairs):
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
    return s
p=g+'/js/engine.js'; s=rd(p)
if 'fuGearRow' not in s:
    s=sw(s,[
    ["crit = (P.fuSure && t.broken) || fightCrit(F, u, true);","crit = o.sure || (P.fuSure && t.broken) || fightCrit(F, u, true);"],
    ["  fightEmit(F, 'follow', e);\n  fuAfter(F, u, t, r, crit);","  fightEmit(F, 'follow', e);\n  if (!o.quiet) fuAfter(F, u, t, r, crit);          // (quiet: more of the same follow-up, on another enemy)"],
    ["  let at = 0, n = 0;\n  const s = L && F.living('hero')","  let at = fuGuarded(F, a, L), n = at ? 1 : 0;          // (Sentry's Coat, js/followup-gear.js)\n  const s = L && F.living('hero')"],
    ["const C = FOLLOW.cutIn, end = (cut.length - 1) * C.link,","const C = FOLLOW.cutIn, c0 = at, end = c0 + (cut.length - 1) * C.link,"],
    ["    at = fuCutTime(path.length, F.fuFirst);","    at = c0 + fuCutTime(path.length, F.fuFirst);"],
    ["followHit(F, 'cutIn', s, t, d, i * C.link, {","followHit(F, 'cutIn', s, t, d, c0 + i * C.link, {"],
    ["    path.forEach((t, i) => {\n      followHit(F, 'cutIn',","    let down = false; path.forEach((t, i) => {\n      down = followHit(F, 'cutIn',"],
    ["upCutMark(F, s, t, i * C.link, end)) });","upCutMark(F, s, t, i * C.link, end)) }).killed || down;"],
    ["    fightBoon(F, s, 'upCut'); n++;","    fightBoon(F, s, 'upCut'); n++; at += fuGearChain(F, { u: s }, down, at, 1);"],
    ["upCutMark(F, s, t, i * C.link, end)","upCutMark(F, s, t, c0 + i * C.link, end)"],
    ["if (!i) repeat('cutIn', s, t, d, 0);","if (!i) repeat('cutIn', s, t, d, c0);"],
    ["  function repeat(id, u, t, d, start) {\n    if (!F.fuFirst) return;\n    F.fuFirst = false;\n    if (t.down || t.off) return;\n    followHit(F, id, u, t, d, start + FU_TWICE_GAP, { mul: mul(u), more: () => ({ again: true }) });\n    fightBoon(F, u, 'fuTwice');\n  }","  function repeat(id, u, t, d, start, sure) {\n    if (!F.fuFirst) return null;\n    F.fuFirst = false;\n    if (t.down || t.off) return null;\n    const r = followHit(F, id, u, t, d, start + FU_TWICE_GAP, { mul: mul(u), sure, more: () => ({ again: true }) });\n    fightBoon(F, u, 'fuTwice');\n    return r;\n  }"],
    ["const o = a && a.upHit && [...a.upHit].find(q => !q.down && !q.off); if (!o || j.key !== 'fuAll' && !(j.key === 'fuEcho' || j.key === 'fuLight')) continue; t = o; }","if (!(t = fuGearAim(F, a, j))) continue; }          // (js/followup-gear.js)"],
    ["    followHit(F, j.id, j.u, t, j.d, at, { mul: mul(j.u) });\n    if (j.fan","    fuGearSet(j, t); let dead = followHit(F, j.id, j.u, t, j.d, at, { mul: mul(j.u), sure: j.sure, more: j.row && (() => ({ pierce: j.row.filter(q => !q.down && !q.off) })) }).killed; fuGearDone(j, t); dead = fuGearRow(F, j, t, at, mul(j.u)) || dead;\n    if (j.fan"],
    ["if (F.fuFirst) { repeat(j.id, j.u, t, j.d, at); at += FU_TWICE_GAP; }","if (F.fuFirst) { if (j.key === 'fuRow' && j.again) at += FU_TWICE_GAP; const r = repeat(j.id, j.u, t, j.d, at, j.sure); dead = !!r && r.killed || dead; at += FU_TWICE_GAP; }"],
    ["  let at = fuCutTime(n, F.fuFirst), first = !!F.fuFirst && !n;\n","  let at = fuCutTime(n, F.fuFirst), first = !!F.fuFirst && !n; if (n && fuGearLate({ u: s })) return null;\n"],
    ["    at += FOLLOW[j.id].len + (first ? FU_TWICE_GAP : 0); first = false;","    if (fuGearLate(j, first)) return null;\n    at += FOLLOW[j.id].len + (first ? FU_TWICE_GAP : 0); first = false;"],
    ["at += FU_TWICE_GAP; }\n    at += C.len; n++;","at += FU_TWICE_GAP; }\n    at += C.len + fuGearChain(F, j, dead, at, mul(j.u)); n++;"],
    ["  if (P.fuMul > 1 && n) upFirst(F, 'fuMul');\n}","  if (P.fuMul > 1 && n) upFirst(F, 'fuMul');\n  fuGearCount(F, a);\n}"],
    ["else if (go === 'upDouble') u.upDoubled = (u.upDoubled || 0) + 1;","else if (go === 'upDouble') u.upDoubled = (u.upDoubled || 0) + 1; else if (go === 'fuWatch') { u.watchReady = false; u.watchUsed = (u.watchUsed || 0) + 1; }"],
    ["    if (M.fuLight && u.side === 'hero') {\n","    if (M.fuCall && u.side === 'hero') fuGearCall(F, a, b, c, u, m, M);\n    if (M.fuLight && u.side === 'hero') {\n"],
    ["  fuAll: 0,           // Everyone In: an enemy breaks, and everyone else on the field follows up on it\n","  fuAll: 0,           // Everyone In: an enemy breaks, and everyone else on the field follows up on it\n  // equipment that follows up (js/followup-gear.js)\n  fuNth: 0, fuTopple: 0, fuCopy: 0, fuCopyKeep: 0, fuCall: 0, fuCallCrit: 0, fuGuard: 0, fuGuardWeak: 0, fuWatch: 0, fuWatchMax: 0, fuRow: 0, fuRowTwice: 0,\n"],
    ])
    # the check tools load the engine without that file: plain stand-ins, which js/followup-gear.js replaces
    s=s.rstrip()+'''
// (js/followup-gear.js replaces these; the check tools load the engine without that file)
function fuGearAim(F, a, j) { return ['fuAll', 'fuEcho', 'fuLight'].includes(j.key) && a && a.upHit && [...a.upHit].find(q => !q.down && !q.off) || null; }
function fuGearSet() {}
function fuGearDone() {}
function fuGearRow() { return false; }
function fuGearLate() { return false; }
function fuGearChain() { return 0; }
function fuGearCount() {}
function fuGearCall() {}
function fuGuarded() { return 0; }
'''
    wr(p,s)
p=g+'/index.html'; s=rd(p); tag='<script src="js/followfx.js?v=team1-firstfollow1"></script>'
if 'followup-gear.js' not in s: wr(p,sw(s,[[tag,tag+'\n<script src="js/followup-gear.js"></script>']]))
wr(g+'/js/followup-gear.js',rd(src)); print('patched')
