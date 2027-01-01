/* Cất sẵn trang và ảnh trong máy để mở nhanh, mất mạng vẫn chơi được.
   Có mạng thì luôn lấy bản mới, mạng chậm quá 2,5 giây mới dùng bản đã cất.
   Thêm trò mới thì thêm đường dẫn vào đây. Bỏ hẳn một tệp thì đổi KHO để dọn bản cũ. */
const KHO = 'sanh-1', CHO = 2500;
const TRANG = ['/', '/casino/', '/sam/', '/poker/', '/bacay/', '/tala/', '/caro/', '/temple/', '/quyt/', '/tau/', '/quan/', '/ngua/', '/vanphong/', '/jewelblocks/', '/flappybird/', '/bxh.js', '/chat.js', '/tet.js', '/manifest.webmanifest'];
const TINH = ['/font/vt323-latin.woff2', '/font/vt323-vietnamese.woff2', '/font/vt323-latin-ext.woff2', '/icon-180.png', '/icon-192.png', '/icon-512.png',
  '/anh/casino.webp', '/anh/sam.webp', '/anh/poker.webp', '/anh/bacay.webp', '/anh/tala.webp', '/anh/caro.webp', '/anh/temple-2.webp', '/anh/quyt.webp', '/anh/tau.webp', '/anh/quan.webp', '/anh/ngua.webp', '/anh/vanphong.webp', '/anh/jewelblocks.webp', '/anh/flappybird.webp'];

addEventListener('install', e => {
  skipWaiting();
  // thiếu một tệp cũng không sao, lần mở sau sẽ cất tiếp
  e.waitUntil(caches.open(KHO).then(c => Promise.allSettled([...TRANG, ...TINH].map(u => c.add(new Request(u, { cache: 'no-cache' }))))));
});
addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sanh-') && k !== KHO) await caches.delete(k);
  await clients.claim();
})()));

addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  let key = u.pathname.replace(/index\.html$/, ''); // bỏ phần ?p=MÃ của link mời
  if (e.request.mode === 'navigate' && !key.endsWith('/') && !navigator.onLine) key += '/';
  const page = TRANG.includes(key);
  if (!page && !TINH.includes(key)) return; // thứ khác trên trang thì để yên
  let stored; // cất chạy riêng, không bắt người chơi chờ
  const fresh = fetch(e.request).then(r => {
    if (r.ok && !r.redirected) { const copy = r.clone(); stored = caches.open(KHO).then(c => c.put(key, copy)); }
    return r;
  });
  e.waitUntil(fresh.then(() => stored).catch(() => {}));
  e.respondWith((async () => {
    const old = await (await caches.open(KHO)).match(key);
    if (!old) return fresh;
    if (!page) return old;
    return Promise.race([fresh.catch(() => old), new Promise(r => setTimeout(r, CHO, old))]);
  })());
});
