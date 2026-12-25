const CACHE="corvi-80-v29";const FILES=["./js/chronicle-edition.js","./js/chronicle-5.js","./js/chronicle-6.js","./js/chronicle-7.js","./js/chronicle-8.js","./js/chronicle-9.js","./js/chronicle-10.js","./js/chronicle-expanded-1.js","./js/chronicle-expanded-2.js","./js/chronicle-expanded-3.js","./js/chronicle-expanded-4.js","./js/chronicle-expanded-5.js","./js/chronicle-expanded-6.js","./js/chronicle-expanded-7.js","./js/chronicle-expanded-8.js","./js/chronicle-expanded-9.js","./js/chronicle-expanded-10.js","./js/chronicle-expanded-11.js","./js/chronicle-expanded-12.js","./js/chronicle-expanded-13.js","./js/chronicle-expanded-14.js","./js/chronicle-expanded-15.js","./js/chronicle-expanded-16.js","./assets/corvi-scene-12.webp","./assets/corvi-scene-19.webp","./assets/corvi-scene-30.webp","./assets/corvi-scene-73.webp","./assets/banner-act-v.webp","./assets/banner-act-vi.webp","./assets/banner-act-vii.webp","./assets/banner-act-viii.webp","./assets/banner-act-ix.webp","./assets/banner-act-x.webp","./css/night.css?v=14","./book.html","./ruins-01.html","./assets/ruins-0.png","./assets/ruins-1.png","./", "./index.html", "./manifest.webmanifest", "./js/main.js?v=13", "./js/reading.js?v=13", "./css/style.css", "./css/responsive.css", "./css/animations.css", "./assets/chronicle-04.jpg", "./assets/chronicle-15.jpg", "./assets/chronicle-10.jpg", "./assets/corvi-headache.png", "./assets/crane.svg", "./assets/corvi-happy-memory.png", "./assets/corvi-forest.svg", "./assets/corvi-reference.png", "./assets/chronicle-12.jpg", "./assets/chronicle-09.jpg", "./assets/chronicle-05.jpg", "./assets/chronicle-14.jpg", "./assets/chronicle-01.jpg", "./assets/chronicle-11.jpg", "./assets/chronicle-08.jpg", "./assets/chronicle-06.jpg", "./assets/blackwing.svg", "./assets/chronicle-13.jpg", "./assets/chronicle-16.jpg", "./assets/blackwing-echo.svg", "./assets/chronicle-07.jpg", "./assets/chronicle-02.jpg", "./assets/paper-texture.svg", "./assets/paperworld-destruction.png", "./assets/chronicle-03.jpg", "./assets/corvi-first-encounter.png", "./assets/corvi-blackwing-reference.png", "./assets/corvi-after-disappearance.png"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const requests=FILES.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'}));
  await Promise.allSettled(requests.filter(r=>!r.url.includes('/assets/')).map(r=>cache.add(r)));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  const old=keys.filter(key=>key!==CACHE&&key.startsWith('corvi-80-'));
  await Promise.all(old.map(key=>caches.delete(key)));
  await self.clients.claim();
  if(old.length){
    const base=new URL(self.registration.scope);
    const tabs=await self.clients.matchAll({type:'window'});
    Promise.allSettled(tabs.filter(tab=>{
      const u=new URL(tab.url);
      return u.origin===base.origin&&(u.pathname===base.pathname||u.pathname===base.pathname+'index.html');
    }).map(tab=>tab.navigate(tab.url)));
  }

})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const saved=await cache.match(req,{ignoreSearch:true});
    if(req.mode==='navigate'||req.destination==='script'){
      if(req.mode==='navigate'&&req.url.split('?')[0]===self.registration.scope+'book.html')event.waitUntil(Promise.allSettled(FILES.filter(f=>f.startsWith('./assets/')).map(async f=>{if(!await cache.match(f))await cache.add(f)})));
      try{
        const res=await fetch(req,{cache:'no-cache'});
        if(res.ok||!saved)return res;
      }catch{}
    }
    if(saved)return saved;
    const res=await fetch(req);
    if(res.ok&&req.destination==='image')await cache.put(req,res.clone()).catch(()=>{});
    return res;
  })());
});