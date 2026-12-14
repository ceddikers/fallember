"""Builds js/gc/hunter.js: Gravecaller's hunter (its rig, hand-drawn maps, drawing code and attack
poses) sealed inside one function, so none of its names clash with this game's.

    python tools/gcbundle.py

The user's own game, used with their permission (2026-12-04: "just steal how gravecaller does it").
Gravecaller's files are read from the folder next to this one and are never changed. Run this again
to pick up changes made there. The few things Gravecaller's other files provide (maths helpers, the
floor tilt, the facings) are defined at the top of the bundle; the drawing primitives (prBegin,
prCap, sprKeep and the rest) are this game's own js/pix.js, which shares Gravecaller's.
"""
import os, re, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
GC = os.path.normpath(os.path.join(HERE, '..', '..', 'solo leveling type game', 'js'))
OUT = os.environ.get('GC_OUT') or os.path.normpath(os.path.join(HERE, '..', 'js', 'gc', 'hunter.js'))
FILES = ['pixel/hunter-art.js', 'rig/biped.js', 'pixel/hunter.js', 'anim/player-poses.js', 'pixel/beasts.js', 'pixel/sculpt.js']

PRELUDE = r"""
// ---- what Gravecaller's other files provide (core/util.js, space/ground.js, pixel/pix.js, pixel/lens.js)
const chase = (cur, target, k, dt) => cur + (target - cur) * (1 - Math.exp(-k * dt));
function angDiff(a, b) { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
const turnToward = (cur, target, maxStep) => cur + clamp(angDiff(cur, target), -maxStep, maxStep);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const smooth = t => t * t * (3 - 2 * t);
const easeIn = t => t * t;
function segDist(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1;
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l2, 0, 1);
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}
const ART_S = 1.05 / 2, TILT = 0.62, DIR_ANG = Math.PI / 4;
function dir8(ang, prev) {
  const t = ((ang / (Math.PI / 4)) % 8 + 8) % 8, n = Math.round(t) % 8;
  if (prev === undefined || prev === n) return n;
  let d = Math.abs(t - prev); d = Math.min(d, 8 - d);
  return d < 0.64 ? prev : n;
}
const VIEW8 = [['E', false], ['SE', false], ['S', false], ['SE', true], ['E', true], ['NE', true], ['N', false], ['NE', false]];
// (no gear sets here: the plain coat only)
const sheathLen = () => 1;
// (hyuugame v0.20.1) Out of a fight the sword is sheathed (the user: "can the hero's idle/standing not have the
// sword just looking like a wing? it can honestly be sheathed while hes still or moving not in combat").
// hunterFrame's f.sheathed sets SHEATHED: no blade in his hand, no swing up onto the shoulder, and a scabbard
// at his left hip, the hilt forward of his belt and the tip trailing behind and down. Gravecaller's
// gearSheath hooks (before the legs and after the torso) draw it behind him or in front, by which side of him
// the left hip is on.
let SHEATHED = false;
const SHEATH = { at: [1.6, -4.6, -0.6], tilt: 0.66, len: 20, hilt: 6.5 };
const gearSheath = (P, AB, under) => {
  if (!SHEATHED || SHEATHED === 'down') return;          // (v0.24.1) 'down': the sword set aside (the campfire, js/camp.js)
  if ((AB.near(0, -1) < 0) !== under) return;
  const R = P.R, [f0, s0, u0] = SHEATH.at, cs = Math.cos(SHEATH.tilt), sn = Math.sin(SHEATH.tilt);
  const M = AB.at(f0, s0, u0), T = AB.at(f0 - cs * SHEATH.len, s0, u0 - sn * SHEATH.len), Pm = AB.at(f0 + cs * SHEATH.hilt, s0, u0 + sn * SHEATH.hilt);
  const dx = T.x - M.x, dy = T.y - M.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const at = (d, w = 0) => ({ x: M.x + ux * d - uy * w, y: M.y + uy * d + ux * w });
  // the scabbard: black like his coat with a line of its gold trim, a little wider at the mouth, with a steel chape
  // at the tip and a band at the throat
  prPart();
  const half = [[0, 1.7], [0.5, 1.5], [0.92, 1.2], [1, 0.6]];
  prPoly([...half.map(([k, w]) => at(L * k, w)), ...half.map(([k, w]) => at(L * k, -w)).reverse()], R.coat, 0);
  const lit = -uy * PLX + ux * PLY > 0 ? 1 : -1;
  prLine(at(1.2, lit * 1.1), at(L * 0.9, lit * 0.7), PK(P.trim[0]), true);
  prPart();
  prPoly([at(L * 0.86, 1.4), at(L, 0.7), at(L + 0.6, 0), at(L, -0.7), at(L * 0.86, -1.4)], R.guard, 0);
  prPart(); prCap(at(0.4, -1.9), at(0.4, 1.9), 0.7, 0.7, R.guard);
  // the hilt out of its mouth: the guard, the wrapped grip, the pommel, and the ember in the guard
  const hx = Pm.x - M.x, hy = Pm.y - M.y, HL = Math.hypot(hx, hy) || 1;
  const ht = (d, w = 0) => ({ x: M.x + hx / HL * d - hy / HL * w, y: M.y + hy / HL * d + hx / HL * w });
  prPart(); prCap(ht(1.2), ht(HL), 0.8, 0.8, R.grip);
  prPart(); prCap(ht(-0.6, -2.8), ht(-0.6, 2.8), 0.8, 0.8, R.guard);
  prDot(ht(HL), R.guard.h);
  prDot(ht(-0.6), PK(P.soul[1]));
};
// for the sculptor (pixel/beasts.js, pixel/sculpt.js)
const packRamp = r => r.map(h => packRGB(...hexRGB(h)));
const SHADE = {
  body: ['#05030f', '#0c0826', '#171142', '#2a2270', '#4a42a8', '#8a84e8', '#e4e4ff'],
  veil: ['#080318', '#160936', '#2b145e', '#4a2a94', '#7850d0', '#b490ff', '#f2e6ff'],
  iron: ['#03030b', '#090c24', '#121942', '#22316c', '#4460ac', '#8ab0f0', '#f0faff'],
  bone: ['#140a38', '#2e1c70', '#5a3ebc', '#9478f4', '#d8ccff', '#ffffff'],
  fire: ['#4a20c0', '#8a5cff', '#c8acff', '#f8f0ff'],
};
"""

# Small changes to Gravecaller's code, each found by its exact text.
PATCHES = [
    # hunterFrame keeps where the blade and the sword shoulder are, and can stop there (opts.geom)
    ('pixel/hunter.js',
     "  let blade = null;\n",
     "  let blade = null;\n"
     "  { const H = Q(gl), T = Q(add(gl, bd)), L = Math.hypot(T.x - H.x, T.y - H.y) || 1, u = { x: (T.x - H.x) / L, y: (T.y - H.y) / L }, B = Math.max(1.5, L - 1.8);\n"
     "    st.edge = [{ x: H.x + u.x * (1.8 + B * 0.2), y: H.y + u.y * (1.8 + B * 0.2) }, { x: H.x + u.x * (1.8 + B * 1.02), y: H.y + u.y * (1.8 + B * 1.02) }];\n"
     "    st.shoulder = Q(shoulder(1)); st.handAt = H; }\n"
     "  if (opts.geom) return st;\n"),
    # Another character drawn with the hunter's code (P, the palette, says what is its own):
    # P.maps: its own hand-drawn head, torso and legs; P.noPad: no pauldron; P.noSkirt: no coat tails;
    # P.scarfEnds: the scarf's two ends [side, length, width]; P.bareHands: no gauntlet;
    # P.noChain: no chain at the pommel
    ('pixel/hunter.js',
     "  if (f.stance !== 'run') return { rows: HUNTER_LEGS[f.stance][v], flip, chars: ch.open, up: 0 };",
     "  if (f.stance !== 'run') return { rows: (f.legs || HUNTER_LEGS)[f.stance][v], flip, chars: ch.open, up: 0 };"),
    # (plan 42) the run's legs from P.maps.legs too (the hero's strapped boots)
    ('pixel/hunter.js',
     "  const g = f.back ? 7 - f.gait : f.gait, side = v === 'S' || v === 'N';\n  if (side) return { rows: HUNTER_LEGS.run[v][g % 4],",
     "  const g = f.back ? 7 - f.gait : f.gait, side = v === 'S' || v === 'N', RUN = (f.legs || HUNTER_LEGS).run;\n  if (side) return { rows: RUN[v][g % 4],"),
    ('pixel/hunter.js',
     "  return { rows: HUNTER_LEGS.run[v][q % 4], flip, chars: q >= 4 ? ch.swap : ch.open,",
     "  return { rows: RUN[v][q % 4], flip, chars: q >= 4 ? ch.swap : ch.open,"),
    ('pixel/hunter.js',
     "  for (let i = 1; i <= 5; i++) prDot(",
     "  if (!P.noChain) for (let i = 1; i <= 5; i++) prDot("),
    ('pixel/hunter.js',
     "  const legs = sp ? null : hunterLegs(f, ch),",
     "  f.legs = P.maps && P.maps.legs;\n  const legs = sp ? null : hunterLegs(f, ch),"),
    ('pixel/hunter.js',
     "  const skirt = () => {\n",
     "  const skirt = () => {\n    if (P.noSkirt) return;\n"),
    ('pixel/hunter.js',
     "        if (sd > 0) {\n          prCap(at(E, H, 0.35), at(E, H, 0.85), 1.6, 1.4, R.bracer);",
     "        if (sd > 0 || P.bareHands) {\n          prCap(at(E, H, 0.35), at(E, H, 0.85), 1.6, 1.4, R.bracer);"),
    ('pixel/hunter.js',
     "  const pauldron = () => {\n",
     "  const pauldron = () => {\n    if (P.noPad) return;\n"),
    ('pixel/hunter.js',
     "  const helm = P.armour === 'helm', headArt = hunterHead(hv, hf, st.neck.roll, st.neck.nod, helm ? HELM_HEAD : HUNTER_HEAD);",
     "  const helm = P.armour === 'helm', headArt = hunterHead(hv, hf, st.neck.roll, st.neck.nod, helm ? HELM_HEAD : (P.maps && P.maps.head) || HUNTER_HEAD);"),
    ('pixel/hunter.js',
     "  const cache = hunterHead.kept = hunterHead.kept || {}, key = view + flip + roll + '/' + nod + (maps === HUNTER_HEAD ? '' : 'helm');",
     "  const cache = hunterHead.kept = hunterHead.kept || {}, key = view + flip + roll + '/' + nod + (maps === HUNTER_HEAD ? '' : maps === HELM_HEAD ? 'helm' : maps.tag || 'own');"),
    ('pixel/hunter.js',
     "    (P.armour ? IRON_TORSO : HUNTER_TORSO)[tv].forEach((row, r) => {",
     "    (P.armour ? IRON_TORSO : (P.maps && P.maps.torso) || HUNTER_TORSO)[tv].forEach((row, r) => {"),
    ('pixel/hunter.js',
     "    for (const [side, len, w] of [[1.7, 0.7, 0.95], [-1.1, 1.02, 1.2]]) {",
     "    for (const [side, len, w] of P.scarfEnds || [[1.7, 0.7, 0.95], [-1.1, 1.02, 1.2]]) {"),
    ('pixel/hunter.js',
     "  if (arms.L.near) {\n    st.glow.push(",
     "  if (arms.L.near && !P.bareHands) {\n    st.glow.push("),
    # this game draws its own effects (the swing's smear) into the frame before it is kept
    ('pixel/hunter.js',
     "  if (P.armour) gearEdge(P);\n  return sprKeep(st, true, opts.tint, opts.rim);\n",
     "  if (P.armour) gearEdge(P);\n  if (opts.post) opts.post(st);\n  return sprKeep(st, true, opts.tint, opts.rim);\n"),
    # (hyuugame v0.20.1) f.sheathed: the sword in its scabbard (gearSheath, in the prelude), not in his hand
    ('pixel/hunter.js',
     "function hunterFrame(st, J, P, f, opts) {\n",
     "function hunterFrame(st, J, P, f, opts) {\n  SHEATHED = f.sheathed || false;\n"),
    ('pixel/hunter.js',
     "  const hand = {}, arms = {}, rest = f.stance === 'stand' ? f.rest : 0;",
     "  const hand = {}, arms = {}, rest = f.stance === 'stand' && !f.sheathed ? f.rest : 0;"),
    ('pixel/hunter.js',
     "  const weapon = () => { const a0 = PR.cur,",
     "  const weapon = () => { if (SHEATHED) return; const a0 = PR.cur,"),
    # (hyuugame v0.42.0) P.swordX: a weapon's own parts drawn over the blade (js/weapons.js lookSwordX)
    ('pixel/hunter.js',
     "  return [at(q(0.2)), at(q(0.95))];\n",
     "  if (P.swordX) P.swordX(H, T, P, hot);\n  return [at(q(0.2)), at(q(0.95))];\n"),
]

EXPORTS = ['Biped', 'hunterSword', 'basePose', 'clonePose', 'mixPose', 'BODY', 'hunterFrame', 'hunterChars', 'HUN', 'NOD', 'SWING_HEAD',
           'HUNTER_PAL', 'pz', 'stn', 'PP', 'AP', 'ST_READY', 'ART_S', 'TILT', 'DIR_ANG', 'dir8',
           'HUNTER_HEAD', 'HUNTER_TORSO', 'HUNTER_LEGS',
           'M', 'MO', 'kitColors', 'scBegin', 'scMass', 'scFlush', 'SC', 'furStrand', 'BEAST_PAL', 'beastHead', 'packRamp']


def main():
    parts = [PRELUDE]
    for f in FILES:
        src = open(os.path.join(GC, f), encoding='utf-8').read()
        for pf, old, new in PATCHES:
            if pf == f:
                if src.count(old) != 1:
                    raise SystemExit(f'patch not found once in {f}: {old[:40]!r}')
                src = src.replace(old, new)
        src = re.sub(r"^'use strict';\n", '', src)
        parts.append(f'\n// ======== Gravecaller js/{f}\n' + src)
    body = '\n'.join(parts)
    head = ("'use strict';\n// GENERATED by tools/gcbundle.py on " + datetime.date.today().isoformat() +
            " from Gravecaller (the user's own game, ../solo leveling type game/js). Don't edit: change\n"
            "// Gravecaller or the patches in tools/gcbundle.py, and run it again.\n")
    out = head + 'const GC = (() => {\n' + body + '\nreturn { ' + ', '.join(EXPORTS) + ' };\n})();\n'
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf-8', newline='\n').write(out)
    print(OUT, len(out.splitlines()), 'lines')


if __name__ == '__main__':
    main()
