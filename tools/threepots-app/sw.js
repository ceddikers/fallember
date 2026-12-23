'use strict';
// Made by tools/threepots-app/build.js. The game's files are kept on the phone, so it opens at once and plays with no signal. Every build has its own store. The page is asked for
// fresh first, so a new version is seen the next time it is opened; everything else has its version in its address and never changes.
const V = '__V__', CORE = __CORE__, REST = __REST__, NAME = 'three-pots-' + V;
const some = async (c, L) => { const Q = L.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (Q.length) { const u = Q.shift(); try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); } } catch (e) {} } })); };
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(async c => { const old = await caches.keys(); for (const u of CORE.concat(REST)) for (const k of old) if (k !== NAME && u !== './' && k.startsWith('three-pots-')) { const r = await (await caches.open(k)).match(u); if (r) { await c.put(u, r); break; } } for (const u of CORE) if (u === './' || !(await c.match(u))) { const r = await fetch(u, u === './' ? { cache: 'reload' } : {}); if (!r.ok) throw new Error(u); await c.put(u, r); } }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('three-pots-') && k !== NAME) await caches.delete(k); await self.clients.claim(); })()));
// (the pictures and songs not met yet come in quietly once the game is up)
self.addEventListener('message', e => { if (e.data === 'rest') e.waitUntil(caches.open(NAME).then(c => some(c, REST))); });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin) return;
  if (q.mode === 'navigate') { e.respondWith(fetch(q).then(r => { if (r.ok) { const k = r.clone(); caches.open(NAME).then(c => c.put('./', k)); } return r; }).catch(async () => (await caches.match('./')) || Response.error())); return; }
  e.respondWith(caches.open(NAME).then(async c => { const hit = await c.match(q); if (hit) return hit; const r = await fetch(q); if (r.ok && r.status === 200) c.put(q, r.clone()); return r; }));
});
