#!/bin/sh
# (plan 31) what the Shell Beast does in a film: tools/sblog.sh "fight=sb2ebb&wait=all&to=16"
U="$(python -c "import pathlib;print(pathlib.Path('.').resolve().as_uri())")/tools/film.html?$1&from=0&every=1&sblog=1&dump=1&cols=1&scale=0.1"
D="$(mktemp -d)"; trap 'rm -rf "$D" 2>/dev/null || { sleep 1; rm -rf "$D"; }' EXIT          # (gone when it ends, as in tools/tidy.js)
TMP="$D" TEMP="$D" "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-component-update --disable-features=OptimizationHints --allow-file-access-from-files --disk-cache-size=1 --user-data-dir="$D" --virtual-time-budget=60000 --dump-dom "$U" 2>/dev/null | python -c "
import re,sys;d=sys.stdin.read()
for m in re.finditer(r'<pre id=\"(err|sblog)\"[^>]*>(.*?)</pre>',d,re.S): print(m.group(1), m.group(2)[:4000])"
