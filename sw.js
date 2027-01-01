const V='mv-v112';
const CORE=['./','index.html','cumle.js','bosluk.js','okuma.js','takvim.js','mvlib.js','manifest.json'];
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

// Her şey önce cihazdan açılır, internet beklenmez. Yeni sürüm bu dosyadaki V değişince iner.
// V artırılmadan dosya yüklenirse diye, açılıştan bir süre sonra sayfa dosyaları sessizce yoklanır (değişmemişse indirilmez).
let checked=0;
const refresh=()=>new Promise(r=>setTimeout(r,8000)).then(()=>
  Promise.all(['index.html','cumle.js','bosluk.js','okuma.js','takvim.js','sozluk.js'].map(u=>fetch(u,{cache:'no-cache'}).then(res=>{if(!res.ok)throw 0;return [u,res]})))
).then(l=>caches.has(V).then(h=>h&&caches.open(V).then(c=>Promise.all(l.map(([u,res])=>c.put(u,res)))))).catch(()=>{});

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(r.mode==='navigate'){
    if(Date.now()-checked>6e5){checked=Date.now();e.waitUntil(refresh())}
    e.respondWith(caches.open(V).then(c=>c.match('index.html')).then(hit=>hit||fetch(r)));
    return;
  }
  if(u.origin!==self.location.origin&&!FONT_HOSTS.includes(u.hostname))return;
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{
    if(res.status===200||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp)).catch(()=>{})}
    return res;
  })));
});
