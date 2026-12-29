const V='mv-v100';
const CORE=['./','index.html','cumle.js','bosluk.js','mvlib.js','manifest.json'];
const OPTIONAL=['sozluk.js','icon-192.png','icon-512.png','icon-maskable-512.png','basari1.mp3','basari2.mp3','basari3.mp3','basari4.mp3'];
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>
    c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))
      .then(()=>Promise.all(OPTIONAL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{}))))
  ).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(r.mode==='navigate'){
    e.respondWith(
      fetch(r.url,{cache:'no-cache'}).then(res=>{
        if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp)).catch(()=>{})}
        return res;
      }).catch(()=>caches.match('index.html'))
    );
    return;
  }
  if(u.origin!==self.location.origin&&!FONT_HOSTS.includes(u.hostname))return;
  e.respondWith(
    caches.match(r).then(hit=>{
      const net=fetch(r).then(res=>{
        if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp)).catch(()=>{})}
        return res;
      }).catch(()=>hit);
      return hit||net;
    })
  );
});
