export function renderManifest({ adminPath, origin }) {
  const safeAdminPath = adminPath.replace(/[^a-zA-Z0-9_-]/g, "");
  const hostDisplay = origin.replace(/^https?:\/\//, "");
  const base = `/${safeAdminPath}`;
  return JSON.stringify(
    {
      id: `${base}/`,
      name: "多功能短網址",
      short_name: "多功能短網址",
      description: "多功能短網址與 3D 翻頁電子書分享管理系統",
      start_url: `${base}/`,
      scope: `${base}/`,
      display: "standalone",
      orientation: "portrait-primary",
      background_color: "#F6F5F1",
      theme_color: "#1E40AF",
      lang: "zh-Hant",
      icons: [
        {
          src: `${base}/icon-192.png`,
          sizes: "192x192",
          type: "image/png",
          purpose: "any"
        },
        {
          src: `${base}/icon-512.png`,
          sizes: "512x512",
          type: "image/png",
          purpose: "any"
        },
        {
          src: `${base}/icon-maskable-512.png`,
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable"
        }
      ]
    },
    null,
    2
  );
}

export function renderServiceWorker({ adminPath }) {
  const safeAdminPath = adminPath.replace(/[^a-zA-Z0-9_-]/g, "");
  const base = `/${safeAdminPath}`;
  return `const CACHE_NAME = "linkdeck-pwa-v2";
const STATIC_ASSETS = [
  "${base}/qr.js",
  "${base}/icon-192.png",
  "${base}/icon-512.png",
  "${base}/icon-maskable-512.png",
  "${base}/apple-touch-icon.png"
];

const OFFLINE_HTML = \`<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>目前離線</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#F6F5F1;color:#18181B;font-family:-apple-system,BlinkMacSystemFont,"Noto Sans TC","PingFang TC",sans-serif}
  main{max-width:380px;width:100%;background:#FFF;border:1px solid #E5E3DC;border-radius:16px;padding:32px 24px;text-align:center;box-shadow:0 8px 28px rgba(24,24,27,.06)}
  h1{margin:0 0 8px;font-size:20px}
  p{margin:0 0 20px;font-size:14px;color:#5C5B57;line-height:1.6}
  button{height:40px;padding:0 18px;border:none;border-radius:10px;background:#1E40AF;color:#FFF;font-size:14px;font-weight:600;cursor:pointer}
</style>
</head>
<body>
  <main>
    <h1>目前無法連線</h1>
    <p>管理台需要網路連線才能存取短網址與檔案，請確認網路狀態後重試。</p>
    <button type="button" onclick="location.reload()">重新載入</button>
  </main>
</body>
</html>\`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("${base}/api/")) return;

  if (STATIC_ASSETS.includes(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }))
    );
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => new Response(OFFLINE_HTML, {
        status: 503,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
      }))
    );
  }
});
`;
}
