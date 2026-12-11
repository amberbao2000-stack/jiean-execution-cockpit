/* v1.5 四语全文：页面网络优先，离线回退；保留现有记录及旧版兼容文件。 */
const CACHE='jiean-cockpit-v1.5.0';
const REQUIRED=['./index.html','./slogans.html'];
const OPTIONAL=['./','./styles.css','./styles.css?v=1.3','./app.js','./app.js?v=1.3','./core.js','./content.js','./supplements.js','./supplements.js?v=1.3','./manifest.webmanifest','./icons/apple-touch-icon.png','./icons/icon-192.png','./icons/icon-512.png','./slogans-classical.pdf','./slogans-cantonese.pdf','./slogans-english.pdf','./slogans-original.pdf'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);await cache.addAll(REQUIRED);
 await Promise.allSettled(OPTIONAL.map(path=>cache.add(path)));
 await self.skipWaiting();
})()));
// 不删除旧版缓存，以免未实际加载的新文件在首次离线使用时无旧缓存可回退。
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),scope=new URL(self.registration.scope);
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 event.respondWith((async()=>{
  try{const r=await fetch(req);if(r.ok){try{await(await caches.open(CACHE)).put(req,r.clone())}catch(e){}}return r;}
  catch(e){
   const cache=await caches.open(CACHE);
   const cached=await cache.match(req)||await cache.match(req,{ignoreSearch:true})||await caches.match(req);
   if(cached)return cached;
   if(req.mode==='navigate'&&!url.pathname.endsWith('.pdf')){
    const path=url.pathname.endsWith('/slogans.html')?'./slogans.html':'./index.html';
    const page=await cache.match(path);if(page)return page;
   }
   return new Response('Offline / 尚未缓存此文件',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
  }
 })());
});
