const V='mv-v37';
const CORE=['./','index.html','cumle.js','manifest.json','icon-192.png','icon-512.png'];
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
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
        if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp))}
        return res;
      }).catch(()=>caches.match('index.html'))
    );
    return;
  }
  if(u.origin!==self.location.origin&&!FONT_HOSTS.includes(u.hostname))return;
  e.respondWith(
    caches.match(r).then(hit=>{
      const net=fetch(r).then(res=>{
        if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
        return res;
      }).catch(()=>hit);
      return hit||net;
    })
  );
});
