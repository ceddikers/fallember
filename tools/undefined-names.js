// Names the game uses that nothing defines (2026-12-24). A checking page has names of its own (B, F, V...), so a slip like that can look
// fine in a film and stop the picture in the real game. This reads every script index.html loads and lists them.
//   node --expose-internals --no-warnings tools/undefined-names.js
// "guarded" ones (asked about with typeof first, in the same file) are left out.
const fs = require('fs'), path = require('path'), acorn = require('internal/deps/acorn/acorn/dist/acorn');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => fs.existsSync(path.join(root, f)));
const G = new Set(['undefined', 'NaN', 'Infinity', 'arguments', ...Object.getOwnPropertyNames(globalThis), ...'window document navigator location localStorage sessionStorage Image Audio AudioContext webkitAudioContext OfflineAudioContext requestAnimationFrame cancelAnimationFrame innerWidth innerHeight devicePixelRatio addEventListener removeEventListener dispatchEvent alert confirm prompt Path2D ImageData OffscreenCanvas FontFace HTMLElement HTMLCanvasElement HTMLImageElement CanvasRenderingContext2D Worker FileReader MediaRecorder ResizeObserver MutationObserver IntersectionObserver getComputedStyle matchMedia history self screen top parent scrollTo open close print createImageBitmap ImageBitmap requestIdleCallback indexedDB KeyboardEvent MouseEvent PointerEvent Event CustomEvent DOMMatrix visualViewport AudioBuffer GainNode Gamepad focus module require exports importScripts postMessage OffscreenCanvasRenderingContext2D name status event'.split(' ')]);
const pats = (p, out) => { if (!p) return; if (p.type === 'Identifier') out.push(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => pats(q.value || q.argument, out)); else if (p.type === 'ArrayPattern') p.elements.forEach(q => pats(q, out)); else if (p.type === 'AssignmentPattern') pats(p.left, out); else if (p.type === 'RestElement') pats(p.argument, out); };
const kids = n => { const r = []; for (const k in n) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = n[k]; if (Array.isArray(v)) { for (const q of v) if (q && q.type) r.push(q); } else if (v && v.type) r.push(v); } return r; };
const isFn = n => /Function/.test(n.type);
// the names a function's or block's own body declares
const vars = (n, out, top) => { if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => pats(d.id, out)); if (isFn(n) && !top) return; for (const c of kids(n)) vars(c, out); };
const lets = (body, out) => { for (const s of body) { if (s.type === 'VariableDeclaration' && s.kind !== 'var') s.declarations.forEach(d => pats(d.id, out)); if ((s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration') && s.id) out.push(s.id.name); } };
const A = [];
for (const f of files) { const src = fs.readFileSync(path.join(root, f), 'utf8'); let ast; try { ast = acorn.parse(src, { ecmaVersion: 'latest', locations: false }); } catch (e) { console.log('CANNOT READ', f, e.message); continue; } const out = []; vars(ast, out, true); lets(ast.body, out); out.forEach(x => G.add(x)); for (const m of src.matchAll(/(?:globalThis|window|self)\.([A-Za-z_$][\w$]*)\s*=[^=]/g)) G.add(m[1]); A.push([f, src, ast]); }
// functions declared in a block at the top level reach the whole page too
for (const [, , ast] of A) { const walk = (n, d) => { for (const c of kids(n)) { if (c.type === 'FunctionDeclaration' && c.id) G.add(c.id.name); if (!isFn(c)) walk(c, d); } }; walk(ast); }
const bad = {};
for (const [f, src, ast] of A) {
  if (f.startsWith('js/gc/')) continue;          // (Gravecaller's own files, with parts nothing here calls)
  const guard = new Set([...src.matchAll(/typeof ([A-Za-z_$][\w$]*)/g)].map(m => m[1]));
  const go = (n, sc) => {
    if (!n) return; let S = sc; const own = names => { S = new Set(names); S.up = sc; }; const has = x => { for (let s = S; s; s = s.up) if (s.has(x)) return true; return G.has(x); };
    if (isFn(n)) { const o = []; n.params.forEach(p => pats(p, o)); if (n.id) o.push(n.id.name); if (n.body.type === 'BlockStatement') { vars(n.body, o, true); lets(n.body.body, o); } own(o); n.params.forEach(p => goPat(p, S)); if (n.body.type === 'BlockStatement') n.body.body.forEach(c => go(c, S)); else go(n.body, S); return; }
    if (n.type === 'BlockStatement' || n.type === 'StaticBlock') { const o = []; lets(n.body, o); own(o); n.body.forEach(c => go(c, S)); return; }
    if (n.type === 'SwitchStatement') { const o = []; n.cases.forEach(c => lets(c.consequent, o)); own(o); kids(n).forEach(c => go(c, S)); return; }
    if (/^For/.test(n.type)) { const o = [], d = n.init || n.left; if (d && d.type === 'VariableDeclaration') d.declarations.forEach(q => pats(q.id, o)); own(o); kids(n).forEach(c => go(c, S)); return; }
    if (n.type === 'CatchClause') { const o = []; pats(n.param, o); own(o); go(n.body, S); return; }
    if (n.type === 'ClassExpression' || n.type === 'ClassDeclaration') { own(n.id ? [n.id.name] : []); kids(n).forEach(c => c !== n.id && go(c, S)); return; }
    if (n.type === 'Identifier') { if (!has(n.name) && !guard.has(n.name)) { const line = src.slice(0, n.start).split('\n').length; (bad[n.name] = bad[n.name] || new Set()).add(f + ':' + line); } return; }
    if (n.type === 'MemberExpression') { go(n.object, S); if (n.computed) go(n.property, S); return; }
    if (n.type === 'Property' || n.type === 'MethodDefinition' || n.type === 'PropertyDefinition') { if (n.computed) go(n.key, S); go(n.value, S); return; }
    if (n.type === 'VariableDeclarator') { goPat(n.id, S); go(n.init, S); return; }
    if (n.type === 'LabeledStatement') { go(n.body, S); return; } if (n.type === 'BreakStatement' || n.type === 'ContinueStatement') return;
    if (n.type === 'UnaryExpression' && n.operator === 'typeof' && n.argument.type === 'Identifier') return;
    kids(n).forEach(c => go(c, S));
  };
  const goPat = (p, S) => { if (!p) return; if (p.type === 'AssignmentPattern') { goPat(p.left, S); go(p.right, S); } else if (p.type === 'ObjectPattern') p.properties.forEach(q => { if (q.computed) go(q.key, S); goPat(q.value || q.argument, S); }); else if (p.type === 'ArrayPattern') p.elements.forEach(q => goPat(q, S)); };
  const top = new Set(); go({ type: 'Program', body: ast.body }, top);
}
const L = Object.keys(bad).sort(); for (const k of L) console.log(k.padEnd(18), [...bad[k]].slice(0, 6).join('  ') + (bad[k].size > 6 ? '  +' + (bad[k].size - 6) : ''));
console.log(L.length ? L.length + ' names nothing defines' : 'every name is defined', '(' + A.length + ' files)');
