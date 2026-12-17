// 讓收銀 App 沒網路也打得開：第一次開啟時把頁面存進平板，之後優先用存好的版本
// 這個版本（農食小站商行版，原她取蜜版）放在 /nongshi-pos/v2/，跟舊版（菜轎x她取蜜）同一個網站，所以快取名稱用 hqm- 開頭，
// 清舊快取時也只清自己的，不會動到舊版的 nsz- 快取
const CACHE = 'hqm-v3';   // 12/16 商行版（進貨頁）
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('hqm-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// 只處理自己網站的檔案；連到 Google 試算表的請求不經過這裡
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || c.match('./index.html');
  }));
});
