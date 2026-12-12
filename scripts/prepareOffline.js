// Production only: cache the app shell and lazy chunks using the existing MSW worker.
// One worker controls the page; a second worker at the same scope would conflict.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]);
}
const worker = 'dist/mockServiceWorker.js';
const original = readFileSync(worker, 'utf8');
const assets = files('dist').filter(file => file !== worker).map(file => '/' + file.replace(/^dist[\\/]/, '').replaceAll('\\', '/'));
const prefix = `
const TRIP_CACHE = 'trip-shell-${Date.now()}';
const TRIP_ASSETS = ${JSON.stringify(assets)};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(TRIP_CACHE).then(cache => cache.addAll(TRIP_ASSETS)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('trip-shell-') && key !== TRIP_CACHE).map(key => caches.delete(key)))));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  if (event.request.mode !== 'navigate' && !TRIP_ASSETS.includes(url.pathname)) return;
  event.stopImmediatePropagation();
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(TRIP_CACHE);
    return (await cache.match(event.request.mode === 'navigate' ? '/index.html' : url.pathname)) || Response.error();
  }));
});
`;
writeFileSync(worker, prefix + '\n' + original);
console.log('Offline shell prepared:', assets.length, 'files');
