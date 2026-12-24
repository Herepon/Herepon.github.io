// เก็บไฟล์เกมไว้ในเครื่องเพื่อเล่นโหมดบิน เปลี่ยนเลขเวอร์ชันทุกครั้งที่แก้ไฟล์เกม
const PREFIX = 'himmapan-', CACHE = PREFIX + 'v1';
const FILES = ['./', 'index.html', 'style.css', 'core.js', 'art.js', 'stages.js', 'audio.js', 'main.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', ...['mitr-thai-500', 'mitr-latin-500', 'mitr-thai-600', 'mitr-latin-600', 'pattaya-thai-400', 'pattaya-latin-400'].map(f => f + '-normal.woff2')];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('index.html')) || fetch(e.request))); });
