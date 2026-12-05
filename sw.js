/* 香盤表 Kouban — Service Worker
 *
 * アプリを更新したら、下の APP_VERSION を必ず書き換えてください。
 * ここが変わらないと、GitHub にアップしても古いキャッシュが使われ続けます。
 */
const APP_VERSION = "1.5.0";
const CACHE = "kouban-" + APP_VERSION;

const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png"
];

/* インストール時：必要なファイルを先に保存しておく（オフライン起動用） */
self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(PRECACHE))
      .catch(() => {})   // 1つ失敗しても導入自体は止めない
  );
});

/* 有効化時：Kouban の古いバージョンのキャッシュだけを捨てる
 *   （同じドメインの KAKOI など、他アプリのキャッシュには触らない） */
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("kouban-") && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

/* 取得時
 *   ページ本体（ナビゲーション）… ネットワーク優先。オフラインならキャッシュ。
 *     → 更新したHTMLが確実に届く。
 *   それ以外（アイコン等）     … キャッシュ優先。裏で取得して次回に備える。
 */
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   // 外部リクエストは素通し

  if (req.mode === "navigate"){
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const c = await caches.open(CACHE);
        c.put("./index.html", fresh.clone());
        return fresh;
      } catch(err){
        const c = await caches.open(CACHE);
        return (await c.match("./index.html")) || (await c.match("./")) || Response.error();
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req);
    if (hit) return hit;
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.status === 200) c.put(req, fresh.clone());
      return fresh;
    } catch(err){
      return Response.error();
    }
  })());
});

/* ページから「今すぐ更新」と言われたら、待機をやめて新しい版に入れ替わる */
self.addEventListener("message", e => {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});
