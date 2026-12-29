const CACHE="corvi-80-v46";const FILES=["./css/animations.css?v=46","./css/night.css?v=46","./css/winter.css?v=46","./css/black-archive.css?v=46","./css/desk.css?v=46","./css/room.css?v=46","./css/flight.css?v=46","./css/station.css?v=46","./js/main.js?v=46","./js/eclipse.js?v=46","./js/flight.js?v=46","./js/night-train.js?v=46","./js/station.js?v=46","./css/station.css","./js/station.js","./assets/midnight.webp","./js/flight.js?v=45","./css/flight.css","./js/flight.js","./js/night-train.js","./css/room.css","./js/room.js","./assets/sound-room.webp","./assets/two-cups.webp","./assets/reel-1.mp3","./assets/reel-2.mp3","./assets/reel-3.mp3","./assets/reel-4.mp3","./js/winter.js?v=41","./css/eclipse.css","./js/eclipse.js","./assets/eclipse.webp","./assets/routes.webp","./assets/cage.webp","./assets/door.webp","./css/desk.css","./js/desk.js","./css/plates.css?v=38","./css/black-archive.css?v=1","./js/black-archive.js?v=1","./css/wing-prints.css","./assets/wing-northern.webp","./assets/wing-northern.jpg","./assets/wing-outpost.webp","./assets/wing-outpost.jpg","./assets/wing-thunder.webp","./assets/wing-thunder.jpg","./assets/wing-station.webp","./assets/wing-station.jpg","./css/winter.css","./js/winter.js","./assets/garland.svg","./assets/winter-night.webp","./js/chronicle-edition.js","./js/chronicle-5.js","./js/chronicle-6.js","./js/chronicle-7.js","./js/chronicle-8.js","./js/chronicle-9.js","./js/chronicle-10.js","./js/chronicle-expanded-1.js?v=37","./js/chronicle-expanded-2.js?v=37","./js/chronicle-expanded-3.js","./js/chronicle-expanded-4.js","./js/chronicle-expanded-5.js","./js/chronicle-expanded-6.js","./js/chronicle-expanded-7.js","./js/chronicle-expanded-8.js","./js/chronicle-expanded-9.js","./js/chronicle-expanded-10.js","./js/chronicle-expanded-11.js","./js/chronicle-expanded-12.js","./js/chronicle-expanded-13.js","./js/chronicle-expanded-14.js","./js/chronicle-expanded-15.js","./js/chronicle-expanded-16.js","./assets/corvi-scene-12.webp","./assets/corvi-scene-19.webp","./assets/corvi-scene-30.webp","./assets/corvi-scene-73.webp","./css/night.css?v=30","./book.html","./ruins-01.html","./assets/ruins-0.png","./assets/ruins-1.png","./","./index.html","./manifest.webmanifest","./js/main.js?v=45","./js/reading.js?v=13","./css/style.css","./css/responsive.css","./css/animations.css","./assets/crane.svg","./assets/corvi-sheet.webp","./assets/paperworld-destruction.png","./assets/act-1.webp","./assets/act-2.webp","./assets/act-3.webp","./assets/act-4.webp","./assets/act-5.webp","./assets/act-6.webp","./assets/act-7.webp","./assets/act-8.webp","./assets/act-9.webp","./assets/act-10.webp","./assets/moon-wing.webp","./assets/case.webp","./assets/memorial-wing.webp","./assets/archive-wing.webp","./assets/rain.webp","./assets/corvi.webp","./assets/elian.webp","./assets/veir.webp","./assets/spring.webp","./assets/school.webp","./assets/city.webp","./assets/bridge.webp","./assets/letter.webp"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const requests=FILES.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'}));
  await Promise.allSettled(requests.filter(r=>!r.url.includes('/assets/')||r.url.endsWith('.mp3')||r.url.endsWith('/garland.svg')||['midnight','sound-room','two-cups','eclipse','winter-night','moon-wing','memorial-wing','corvi-sheet','archive-wing'].some(name=>r.url.endsWith('/'+name+'.webp'))||/\/assets\/wing-[a-z]+\.webp$/.test(r.url)).map(r=>cache.add(r)));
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
    const saved=await cache.match(req,{ignoreSearch:req.mode==='navigate'});
    if(req.mode==='navigate'||req.destination==='script'||req.destination==='style'){
      if(req.mode==='navigate'&&req.url.split('?')[0]===self.registration.scope+'book.html')event.waitUntil(Promise.allSettled(FILES.filter(f=>f.startsWith('./assets/')).map(async f=>{if(!await cache.match(f))await cache.add(f)})));
      try{
        const res=await fetch(req,{cache:'no-cache'});
        if(res.ok||!saved)return res;
      }catch{}
    }
    if(saved){
      const range=req.headers.get('Range');
      if(!range||!req.url.endsWith('.mp3'))return saved;
      const match=/^bytes=([0-9]+)-([0-9]*)$/.exec(range);
      if(!match)return fetch(req);
      const data=await saved.arrayBuffer(),n=data.byteLength;
      const start=Number(match[1]),end=match[2]?Math.min(n-1,Number(match[2])):n-1;
      if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
      return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+n,'Accept-Ranges':'bytes'}});
    }
    const res=await fetch(req);
    if(res.ok&&req.destination==='image')await cache.put(req,res.clone()).catch(()=>{});
    return res;
  })());
});