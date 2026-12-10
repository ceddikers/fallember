#!/bin/sh
# Films every move in js/vfxgen-moves.js (or the ones named) with the VFX generator: a GIF and a contact sheet each, into
# docs/look/moves33/. Needs a server on the game folder: HYU_ORIGIN=http://localhost:8773 sh tools/vfxfilm.sh [id ...]
cd "$(dirname "$0")/.."
IDS="$*"
[ -z "$IDS" ] && IDS=$(node -e "global.window=global;eval(require('fs').readFileSync('js/vfxgen-moves.js','utf8').replace('const VG_MOVES','global.VG_MOVES'));console.log(Object.keys(VG_MOVES).join(' '))")
for m in $IDS; do
  TO=$(node -e "global.window=global;eval(require('fs').readFileSync('js/vfxgen-moves.js','utf8').replace('const VG_MOVES','global.VG_MOVES'));const s=VG_MOVES['$m'];console.log((Math.max(...s.beats.map(b=>b.at+(b.dur||0)))+1.6).toFixed(2))")
  CROP="40,110,1200,540"
  python tools/mkgif.py "docs/look/moves33/$m.gif" "page=vfxgen&move=$m&from=0.2&to=$TO&crop=$CROP" 0.6 | tail -1
  python tools/mkgif.py "docs/look/moves33/$m-sheet.png" "page=vfxgen&move=$m&from=0.3&to=$TO&every=0.12&crop=$CROP" 0.4 6 | tail -1
done
