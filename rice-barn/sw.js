// เก็บไฟล์เกมทั้งหมดไว้ในเครื่อง เปลี่ยนเลขเวอร์ชันทุกครั้งที่แก้ไฟล์เกม
const PREFIX = 'yungkhao-', CACHE = PREFIX + 'v2';
const FILES = ['./', 'index.html', 'core.js', 'art.js', 'main.js', 'three.js', 'chars.webp', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png',
  'mitr-thai-400-normal.woff2', 'mitr-thai-600-normal.woff2', 'mitr-latin-400-normal.woff2', 'mitr-latin-600-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request)));
});
