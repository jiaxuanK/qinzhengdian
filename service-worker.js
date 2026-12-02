/* ============================================================
   Service Worker · 勤政殿 PWA
   策略：预缓存外壳 + cache-first 静态资源 + network-first 导航
   版本号每次改 SW 时递增，浏览器会自动更新。
   ============================================================ */
var CACHE_NAME = 'qzd-20261202-1927';   /* 12-02 加载优化：JS/CSS 回到 cache-first，URL 按内容哈希 */

/* 预缓存：首次安装就拉进缓存的核心文件 */
var PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  /* 12-02：JS/CSS 不再预缓存。它们的 URL 带内容哈希，首次在线加载即写入缓存；
     预缓存无版本号会与运行时 URL 不一致，导致同批文件下载两遍。 */
  './assets/pwa/icon-192.png',
  './assets/pwa/icon-512.png',
  './assets/icon.ico',
  './assets/scenes/hall_desk.webp',
  './assets/scenes/desk_desk.webp',
  './assets/scenes/map_desk.webp',
  /* 12-01 国势图元素图（城池/三势条标签/七雄旗帜）：离线也要精致 */
  './assets/elements/city_on.png',
  './assets/elements/city_off.png',
  './assets/elements/coin.png',
  './assets/elements/spear.png',
  './assets/elements/grain.png',
  './assets/elements/flag_qin.png',
  './assets/elements/flag_zhao.png',
  './assets/elements/flag_generic.png'
];

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      return cache.addAll(PRECACHE_URLS).catch(function(e){
        /* 有些文件可能带 ?v=N 版本号，预缓存失败不致命 */
        console.warn('[SW] precache partial fail:', e.message);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(
        keys.filter(function(k){ return k !== CACHE_NAME; })
            .map(function(k){ return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(event){
  var req = event.request;
  var url = new URL(req.url);

  /* 只处理 http(s) 请求（跳过 chrome-extension:// 等）*/
  if(url.protocol !== 'http:' && url.protocol !== 'https:' && url.protocol !== 'file:') return;

  /* HTML 入口：network-first（保证最新 index.html），失败回缓存 */
  if(req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') >= 0){
    event.respondWith(
      fetch(req).then(function(res){
        var copy = res.clone();
        caches.open(CACHE_NAME).then(function(c){ c.put(req, copy); });
        return res;
      }).catch(function(){
        return caches.match(req).then(function(r){ return r || caches.match('./index.html'); });
      })
    );
    return;
  }

  /* 12-02 改回 cache-first。根因不是 cache-first，而是 URL 不带版本：
     改了代码但 URL 不变，浏览器/旧 SW 命中旧缓存。现在 sync_web.js 按文件内容
     计算 ?v= 哈希，内容变了 URL 才变；同版本重复访问直接命中缓存，
     不再让 94 个脚本每次全量重下。 */
  var path = url.pathname || '';
  if(/\.(js|css)(\?|$)/i.test(path)){
    event.respondWith(
      caches.match(req).then(function(cached){
        if(cached) return cached;
        return fetch(req).then(function(res){
          if(res && res.status === 200){
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function(c){ c.put(req, copy); });
          }
          return res;
        }).catch(function(){ return Response.error(); });
      })
    );
    return;
  }

  /* 其它静态资源（图片等）：cache-first */
  event.respondWith(
    caches.match(req).then(function(cached){
      if(cached) return cached;
      return fetch(req).then(function(res){
        /* 只缓存成功响应 */
        if(res && res.status === 200 && res.type === 'basic'){
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function(c){ c.put(req, copy); });
        }
        return res;
      }).catch(function(){
        /* 离线时返回空图占位（不报错）*/
        if(url.pathname.match(/\.(png|jpg|jpeg|gif|ico|svg|mp4)$/i)){
          return new Response('', { status: 204 });
        }
      });
    })
  );
});

/* PWA 安装提示：拦截 beforeinstallprompt（留空，让浏览器自己处理）*/
self.addEventListener('message', function(event){
  if(event.data === 'SKIP_WAITING') self.skipWaiting();
});
