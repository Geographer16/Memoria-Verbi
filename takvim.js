/* Sınav takvimi: geri sayım, başvuru durumu, aylık takvim. Tarihler 2027 ÖSYM sınav takvimindendir (son kontrol 1 Ocak 2027). */
(()=>{
// k: tür, b: başvuru [ilk, son], g: geç başvuru günü, s: sınav, r: sonuç, e: elektronik
const X=[
{id:'y1',k:'y',n:'YÖKDİL/1',b:['2027-01-12','2027-01-20'],g:'2027-01-28',s:'2027-02-28',r:'2027-03-26'},
{id:'d1',k:'d',n:'YDS/1',b:['2027-02-03','2027-02-11'],g:'2027-02-18',s:'2027-03-28',r:'2027-04-21'},
{id:'y2',k:'y',n:'YÖKDİL/2',b:['2027-06-08','2027-06-16'],g:'2027-06-23',s:'2027-07-25',r:'2027-08-13'},
{id:'d2',k:'d',n:'YDS/2',b:['2027-10-05','2027-10-13'],g:'2027-10-20',s:'2027-11-21',r:'2027-12-10'},
{id:'e1',k:'d',e:1,n:'e-YDS 2027/1',b:['2027-01-04','2027-01-07'],s:'2027-01-16'},
{id:'e2',k:'d',e:1,n:'e-YDS 2027/2',b:['2027-01-20','2027-01-28'],s:'2027-02-06'},
{id:'e4',k:'d',e:1,n:'e-YDS 2027/4',b:['2027-04-07','2027-04-14'],s:'2027-04-24'},
{id:'ey3',k:'y',e:1,n:'e-YÖKDİL 2027/3 · Fen',b:['2027-05-04','2027-05-27'],s:'2027-06-05'},
{id:'e6',k:'d',e:1,n:'e-YDS 2027/6',b:['2027-06-09','2027-06-17'],s:'2027-06-26'},
{id:'e9',k:'d',e:1,n:'e-YDS 2027/9',b:['2027-08-04','2027-08-12'],s:'2027-08-21'},
{id:'e10',k:'d',e:1,n:'e-YDS 2027/10',b:['2027-09-08','2027-09-16'],s:'2027-09-25'},
{id:'e11',k:'d',e:1,n:'e-YDS 2027/11',b:['2027-09-29','2027-10-07'],s:'2027-10-16'},
{id:'e12',k:'d',e:1,n:'e-YDS 2027/12',b:['2027-12-01','2027-12-09'],s:'2027-12-18'}
];
const AIS='https://ais.osym.gov.tr/',KEY='mv-takvim';
const AY=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'],GUN=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
// Gün hesabı UTC gün numarasıyla yapılır; yaz saati ya da saat farkı sonucu etkilemez
const dn=s=>{const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5};
const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5};
const iso=n=>new Date(n*864e5).toISOString().slice(0,10);
const fmt=(s,w)=>{const d=new Date(dn(s)*864e5);return d.getUTCDate()+' '+AY[d.getUTCMonth()]+(w?' '+GUN[d.getUTCDay()]:'')};
const range=b=>{const a=new Date(dn(b[0])*864e5),z=new Date(dn(b[1])*864e5);return a.getUTCMonth()===z.getUTCMonth()?`${a.getUTCDate()}-${z.getUTCDate()} ${AY[z.getUTCMonth()]}`:`${fmt(b[0])} - ${fmt(b[1])}`};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// d: başvuru kararı (1 yaptım, 2 bu dönemi geç), l: 'yapacağım' denen gün (ertesi gün yine sorulur)
let st={d:{},l:{},e:0},ym=null,day=null;
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o==='object'){if(o.d&&typeof o.d==='object')st.d=o.d;if(o.l&&typeof o.l==='object')st.l=o.l;st.e=o.e?1:0}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const shown=()=>X.filter(x=>!x.e||st.e);
// Sıradaki YÖKDİL ve YDS; geçilen dönem atlanır, hepsi geçildiyse yine en yakınlar gösterilir
const ups=()=>{const f=sk=>['y','d'].map(k=>X.find(x=>!x.e&&x.k===k&&dn(x.s)>=today()&&(sk||st.d[x.id]!==2))).filter(Boolean),a=f(0);return a.length?a:f(1)};
// Başvuru durumu: [metin, sınıf, önem]; önem büyükse ana sayfada o satır gösterilir
function status(x){
  const t=today(),a=dn(x.b[0]),z=dn(x.b[1]),g=x.g?dn(x.g):null,s=dn(x.s);
  if(st.d[x.id]===2)return ['Bu dönemi geçtin','mut',0];
  if(t>s){const r=x.r?dn(x.r):s;return r>t?[`Sonuç ${r-t===1?'yarın':r-t+' gün sonra'} (${fmt(x.r)})`,'ok',1]:['Sonuç günü '+(r===t?'bugün':'geçti'),r===t?'ok':'mut',r===t?5:0]}
  if(t===s)return ['Sınav bugün, başarılar!','hot',9];
  if(st.d[x.id])return ['✓ Başvurun tamam','ok',1];
  if(t<a)return [`Başvuru ${a-t===1?'yarın açılıyor':a-t+' gün sonra açılıyor'} (${range(x.b)})`,'mut',a-t<=3?4:2];
  if(t<=z)return [z===t?'Başvuru için BUGÜN son gün':`Başvuru açık · son ${z-t+1} gün (${fmt(x.b[1])} son)`,z-t<=2?'hot':'warn',z-t<=2?8:7];
  if(g&&t<g)return [`Normal başvuru kapandı · geç başvuru ${g-t===1?'yarın':g-t+' gün sonra'} (${fmt(x.g)})`,'hot',6];
  if(g&&t===g)return ['BUGÜN geç başvuru günü, son şans','hot',8];
  return ['Başvurular kapandı','mut',0];
}
const left=n=>n===0?'Bugün':n===1?'Yarın':n+'';
const weeks=n=>{const w=Math.floor(n/7),d=n%7;return n<7?'':`${w} hafta${d?' '+d+' gün':''}`};

const css=document.createElement('style');
css.textContent=`#pg-takvim{position:fixed;inset:0;z-index:1000;overflow:auto;background:var(--bg);padding:calc(22px + env(safe-area-inset-top,0px)) max(16px,calc(50% - 360px)) 60px;--y:#b794ff;--d:#6cc7ff}
#pg-takvim[hidden]{display:none}
#tkHome{--y:#b794ff;--d:#6cc7ff;position:relative;flex:none;margin:0 0 0 auto;min-height:36px;padding:0 12px;border-radius:99px;font:600 12.5px/1 var(--ui);white-space:nowrap;cursor:pointer;color:var(--text);background:color-mix(in srgb,var(--c) 13%,transparent);border:1px solid color-mix(in srgb,var(--c) 38%,transparent)}
#tkHome.y{--c:var(--y)}#tkHome.d{--c:var(--d)}#tkHome[hidden]{display:none}
#tkHome b{color:var(--c);font-weight:800}
#tkHome::after{content:'';position:absolute;inset:-5px 0}
#tkHome i{position:absolute;top:-2px;right:3px;width:9px;height:9px;border-radius:50%;border:2px solid var(--bg);box-sizing:content-box}
@media(max-width:480px){#tkHome{padding:0 12px;font-size:10.5px;line-height:1.3;letter-spacing:.02em;text-align:center}#tkHome b{display:block;font-size:13px;letter-spacing:0}#tkHome i{top:-3px;right:0}}
@media(max-width:345px){#tkHome{padding:0 8px;font-size:10px}#tkHome b{font-size:11.5px}#tkHome i{top:-5px;right:-3px}}
#pg-basvur .bsv{margin:auto}.bsv{text-align:center;outline:0}.bsv.y{--c:#b794ff}.bsv.d{--c:#6cc7ff}
.bsv .bk{display:inline-block;font:700 12.5px var(--ui);color:var(--c);border:1px solid color-mix(in srgb,var(--c) 45%,transparent);border-radius:99px;padding:5px 12px}
.bsv h2{font:700 23px var(--disp);margin:12px 0 6px}.bsv p{margin:0 0 16px;font-size:14px;line-height:1.55;color:var(--mute)}
.bsv button{display:block;width:100%;min-height:50px;margin:0 0 9px;padding:9px 14px;border-radius:13px;border:1px solid var(--line);background:var(--panel2);color:var(--text);font:700 15px var(--ui);cursor:pointer}
.bsv button small{display:block;font-weight:500;font-size:12px;color:var(--mute);margin-top:2px}
.bsv button.pr{background:linear-gradient(135deg,#b794ff,#ff7ab6);color:#140f24;border:0}
.bsv a{display:inline-block;padding:10px;color:#d5c2ff;font:600 13.5px var(--ui)}
.bsv button:focus-visible,.bsv a:focus-visible{outline:2px solid var(--a1);outline-offset:2px}
#tkHome:focus-visible,.tk button:focus-visible,.tk a:focus-visible{outline:2px solid var(--a1);outline-offset:2px}
.tkt{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.tkc{border-radius:13px;padding:11px 13px;background:linear-gradient(150deg,color-mix(in srgb,var(--c) 26%,transparent),color-mix(in srgb,var(--c) 7%,transparent));border:1px solid color-mix(in srgb,var(--c) 40%,transparent)}
.tkc.y{--c:var(--y)}.tkc.d{--c:var(--d)}
.tkc .n{font-size:12.5px;font-weight:700;color:var(--c)}.tkc .b{font:700 32px/1.1 var(--disp);margin:3px 0 1px}.tkc .b small{font:600 14px var(--ui);color:var(--mute);margin-left:5px}.tkc .s{font-size:12.5px;color:var(--mute)}
.tkl{display:flex;justify-content:space-between;gap:10px;font-size:13px;line-height:1.4;margin-top:10px;padding:0 3px}
.tk-ok{color:var(--ok)}.tk-warn{color:var(--warn)}.tk-hot{color:#ff8d9e;font-weight:700}.tk-mut{color:var(--mute)}
.tk .tkc{padding:15px 16px}.tk .tkc .b{font-size:44px}
.tk h2{font:700 19px var(--disp);margin:26px 0 10px}
.tk .cal{border:1px solid var(--line);background:var(--panel);border-radius:18px;padding:12px;margin-top:16px}
.tk .ch{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.tk .ch b{font:700 19px var(--disp)}.tk .ch button{width:44px;height:44px;padding:0;font-size:18px}
.tk .ch button:disabled{opacity:.3;cursor:default}
.tk .g7{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}
.tk .g7>span{text-align:center;font-size:11.5px;color:var(--mute);padding:4px 0}
.tk .tg small{display:block;color:var(--mute);font-weight:400;margin-top:3px}
.tk .g7>button{position:relative;margin:0;width:auto;line-height:1.2;border:1px solid transparent;background:transparent;border-radius:11px;padding:0;min-height:48px;font:600 15px var(--ui);color:var(--text);overflow:hidden}
.tk .g7>button.past{color:#77738f}
.tk .g7>button.ap{background:color-mix(in srgb,var(--c) 20%,transparent)}
.tk .g7>button.ap2{background:linear-gradient(135deg,color-mix(in srgb,var(--y) 24%,transparent) 50%,color-mix(in srgb,var(--d) 24%,transparent) 50%)}
.tk .g7>button.late{border:2px dashed var(--warn)}
.tk .g7>button.ex{background:var(--c);color:#120f22;font-weight:800;box-shadow:0 4px 16px color-mix(in srgb,var(--c) 45%,transparent)}
.tk .g7>button.re{border:2px solid var(--ok)}
.tk .g7>button.td::before{content:'';position:absolute;inset:4px;border-radius:8px;border:2px solid var(--text)}
.tk .g7>button.on{outline:2px solid var(--a2);outline-offset:-1px}
.tk .g7 .dot{position:absolute;left:50%;bottom:5px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:#77738f}.tk .g7 .dot.full{background:var(--ok)}
.tk .cy{--c:var(--y)}.tk .cd{--c:var(--d)}
.tk .lg{display:flex;flex-wrap:wrap;gap:7px 14px;font-size:12px;color:var(--mute);margin-top:12px}.tk .lg span{display:flex;align-items:center;gap:6px}.tk .lg i{width:14px;height:14px;border-radius:5px;flex:none}
.tk .dd{margin-top:12px;padding-top:12px;border-top:1px solid var(--line);font-size:14.5px;line-height:1.55}.tk .dd b{display:block;margin-bottom:2px}
.tk .xc{border:1px solid var(--line);border-left:4px solid var(--c);background:var(--panel);border-radius:14px;padding:14px 15px;margin-bottom:10px}
.tk .xc .hd{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.tk .xc .hd b{font-size:17px}.tk .xc .hd span{color:var(--c);font-weight:700;white-space:nowrap}
.tk .xc .st{margin:4px 0 10px;font-size:14px;line-height:1.4}
.tk .xc dl{display:grid;grid-template-columns:auto 1fr;gap:5px 14px;margin:0 0 12px;font-size:14px}.tk .xc dt{color:var(--mute)}.tk .xc dd{margin:0}.tk .xc .dn{opacity:.5;text-decoration:line-through}
.tk .ac{display:flex;flex-wrap:wrap;gap:8px}.tk .ac button,.tk .ac a{font:600 13.5px var(--ui);color:var(--text);background:var(--panel2);border:1px solid var(--line);border-radius:11px;padding:11px 13px;text-decoration:none;cursor:pointer}
.tk .ac button.on{border-color:var(--ok);color:var(--ok)}.tk .ac a.go{background:linear-gradient(135deg,#b794ff,#ff7ab6);color:#140f24;border:0}
.tk .ft{color:var(--mute);font-size:12.5px;line-height:1.55;margin-top:18px}.tk .ft a{color:#d5c2ff}`;
document.head.append(css);
const page=document.createElement('div');page.id='pg-takvim';page.className='bq tk';page.hidden=true;document.body.append(page);

const tile=x=>{const n=dn(x.s)-today();return `<div class="tkc ${x.k}"><div class="n">${esc(x.n)}</div><div class="b">${left(n)}${n>1?'<small>gün</small>':''}</div><div class="s">${fmt(x.s,1)}</div></div>`};
const home=document.createElement('button');home.id='tkHome';home.type='button';
// En acil başvuru ya da sonuç haberi; ana sayfada renkli nokta, takvim sayfasında satır olarak görünür
const urgent=()=>X.filter(x=>!x.e).map(x=>({x,s:status(x)})).filter(o=>o.s[2]>=4&&o.s[2]<9).sort((a,b)=>b.s[2]-a.s[2])[0];
// Ana sayfa: başlık ile seri arasında yalnız en yakın sınav
function drawHome(){
  const x=ups().sort((a,b)=>dn(a.s)-dn(b.s))[0];home.hidden=!x;if(!x)return;
  const n=dn(x.s)-today(),u=urgent();
  home.className=x.k;home.innerHTML=`${esc(x.n.split('/')[0])} <b>${left(n)}${n>1?' gün':''}</b>${u?`<i style="background:var(--${u.s[1]==='hot'?'bad':u.s[1]==='ok'?'ok':'warn'})"></i>`:''}`;
  home.setAttribute('aria-label',`Sınav takvimi. ${x.n}: ${n>1?n+' gün kaldı':left(n).toLowerCase()}${u?`. ${u.x.n}: ${u.s[0]}`:''}`);
}
// Bir günün olayları
function evs(n){
  const o=[];shown().forEach(x=>{
    if(n>=dn(x.b[0])&&n<=dn(x.b[1]))o.push({x,t:'b',l:n===dn(x.b[0])?'başvurular açılıyor':n===dn(x.b[1])?'başvuru için son gün':'başvurular açık'});
    if(x.g&&n===dn(x.g))o.push({x,t:'g',l:'geç başvuru günü'});
    if(n===dn(x.s))o.push({x,t:'s',l:x.e?'sınav ve sonuç günü':'SINAV GÜNÜ'});
    if(x.r&&n===dn(x.r))o.push({x,t:'r',l:'sonuçların açıklanması planlanıyor'});
  });return o;
}
const solved=n=>typeof DY!=='undefined'&&DY.days?DY.days[iso(n)]||0:0;
function calendar(){
  const t=today();if(!ym){const d=new Date();ym=[Math.max(2027,d.getFullYear()),d.getFullYear()<2027?0:d.getMonth()]}
  const [y,m]=ym,f=Date.UTC(y,m,1)/864e5,len=new Date(Date.UTC(y,m+1,0)).getUTCDate(),pad=(new Date(f*864e5).getUTCDay()+6)%7;
  let c='';for(let i=0;i<pad;i++)c+='<span></span>';
  for(let i=0;i<len;i++){
    const n=f+i,E=evs(n),ex=E.find(e=>e.t==='s'),ap=E.filter(e=>e.t==='b'),q=solved(n),cl=[];
    if(n<t)cl.push('past');if(n===t)cl.push('td');if(n===day)cl.push('on');
    if(ex)cl.push('ex','c'+ex.x.k);
    else if(ap.length)cl.push(new Set(ap.map(a=>a.x.k)).size>1?'ap2':'ap','c'+ap[0].x.k);
    if(E.some(e=>e.t==='g'))cl.push('late');if(E.some(e=>e.t==='r'))cl.push('re');
    c+=`<button data-n="${n}" class="${cl.join(' ')}" aria-label="${esc(fmt(iso(n),1)+(E.length?': '+E.map(e=>e.x.n+' '+e.l).join(', '):'')+(q?`, ${q} soru çözdün`:''))}">${i+1}${q?`<i class="dot${typeof DY!=='undefined'&&q>=DY.goal?' full':''}"></i>`:''}</button>`;
  }
  const sE=day==null?[]:evs(day),q=day==null?0:solved(day),df=day==null?0:day-t;
  const det=day==null?'<span class="tk-mut">Ayrıntı için bir güne dokun.</span>':`<b>${fmt(iso(day),1)}${df?` · ${df>0?df+' gün sonra':-df+' gün önce'}`:' · bugün'}</b>${sE.map(e=>`<div><span style="color:var(--${e.x.k})">●</span> ${esc(e.x.n)}: ${esc(e.l)}</div>`).join('')}${q?`<div>🎯 ${q} soru çözdün${q>=DY.goal?', hedefi tamamladın':''}</div>`:''}${!sE.length&&!q?'<span class="tk-mut">Bu gün için kayıt yok.</span>':''}`;
  return `<div class="cal"><div class="ch"><button data-m="-1" aria-label="Önceki ay">‹</button><b>${AY[m]} ${y}</b><button data-m="1" aria-label="Sonraki ay"${y===2027&&m===11||y>2027?' disabled':''}>›</button></div>
  <div class="g7">${['Pt','Sa','Ça','Pe','Cu','Ct','Pz'].map(d=>`<span>${d}</span>`).join('')}${c}</div>
  <div class="dd" aria-live="polite">${det}</div>
  <div class="lg"><span><i style="background:var(--y)"></i>YÖKDİL sınavı</span><span><i style="background:var(--d)"></i>YDS sınavı</span><span><i style="background:color-mix(in srgb,var(--y) 30%,transparent)"></i>Başvuru dönemi (açık ton)</span><span><i style="border:2px dashed var(--warn)"></i>Geç başvuru</span><span><i style="border:2px solid var(--ok)"></i>Sonuç</span><span><i style="background:var(--ok);width:7px;height:7px;border-radius:50%"></i>Günlük hedef tamam</span></div></div>`;
}
function card(x){
  const t=today(),s=status(x),n=dn(x.s)-t,dc=v=>dn(v)<t?' class="dn"':'',op=t>=dn(x.b[0])&&t<=dn(x.b[1])||x.g&&t===dn(x.g);
  return `<div class="xc c${x.k}"><div class="hd"><b>${esc(x.n)}</b><span>${n>1?n+' gün':n>=0?left(n):'Bitti'}</span></div><div class="st tk-${s[1]}">${esc(s[0])}</div>
  <dl><dt>Başvuru</dt><dd${dc(x.b[1])}>${range(x.b)}</dd>${x.g?`<dt>Geç başvuru</dt><dd${dc(x.g)}>${fmt(x.g,1)}</dd>`:''}<dt>Sınav</dt><dd${dc(x.s)}>${fmt(x.s,1)}</dd><dt>Sonuç</dt><dd${dc(x.r||x.s)}>${x.r?fmt(x.r,1):'Sınav günü'}</dd></dl>
  ${n>=0?`<div class="ac">${op&&!st.d[x.id]?`<a class="go" href="${AIS}" target="_blank" rel="noopener">Başvuru yap (AİS) ↗</a>`:''}${st.d[x.id]===2?`<button data-done="${x.id}">↺ Geri al, başvuracağım</button>`:t>=dn(x.b[0])||st.d[x.id]?`<button data-done="${x.id}" class="${st.d[x.id]?'on':''}" aria-pressed="${!!st.d[x.id]}">${st.d[x.id]?'✓ Başvurdum':'Başvurumu yaptım'}</button>`:''}<button data-ics="${x.id}">📅 Telefon takvimine ekle</button></div>`:''}</div>`;
}
function draw(){
  const L=ups(),t=today(),V=shown().slice().sort((a,b)=>dn(a.s)-dn(b.s)),up=V.filter(x=>dn(x.r||x.s)>=t),old=V.filter(x=>!up.includes(x));
  page.innerHTML=`<div class="r"><button data-a="back">← Geri</button></div><h1>Sınav Takvimi</h1>
  ${L.length?`<div class="tkt" style="margin-top:14px">${L.map(x=>{const n=dn(x.s)-t;return tile(x).replace('</div></div>',`${n>=7?'<br>'+weeks(n):''}</div></div>`)}).join('')}</div>`:'<p class="sub">2027 sınavları tamamlandı. Yeni takvim açıklanınca tarihler güncellenecek.</p>'}
  ${(u=>u?`<div class="tkl"><span class="tk-${u.s[1]}">${esc(u.x.n)}: ${esc(u.s[0])}</span></div>`:'')(urgent())}
  ${calendar()}
  <h2>Sınavlar ve başvurular</h2>
  <label class="tg" style="border:0;padding:0 0 14px"><span>Elektronik sınavları da göster<small>İngilizce e-YDS oturumları ve e-YÖKDİL Fen. Takvimde ve listede görünür.</small></span><input type="checkbox" role="switch" data-e ${st.e?'checked':''}><i></i></label>
  ${up.map(card).join('')}${old.length?`<h2>Geçenler</h2>${old.map(card).join('')}`:''}
  <p class="ft">Tarihler 2027 ÖSYM sınav takvimine göredir, son kontrol 1 Ocak 2027. ÖSYM tarihleri değiştirebilir; başvurudan önce <a href="https://www.osym.gov.tr/" target="_blank" rel="noopener">osym.gov.tr</a> üzerinden doğrula. Sonuç günleri planlanan tarihlerdir.</p>`;
}
// Telefon takvimi dosyası: bütün günler tüm gün etkinliği, hatırlatmalar 10.00'da
function ics(x){
  const z=s=>s.replace(/-/g,''),al=(tr,t)=>`BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${t}\r\nTRIGGER:${tr}\r\nEND:VALARM\r\n`;
  const ev=(k,d,t,A)=>`BEGIN:VEVENT\r\nUID:${x.id}-${k}-2027@memoria-verbi\r\nDTSTAMP:20270101T000000Z\r\nDTSTART;VALUE=DATE:${z(d)}\r\nDTEND;VALUE=DATE:${z(iso(dn(d)+1))}\r\nSUMMARY:${t}\r\nTRANSP:TRANSPARENT\r\n${k==='b'||k==='l'||k==='g'?`URL:${AIS}\r\n`:''}${A.map(a=>al(a,t)).join('')}END:VEVENT\r\n`;
  const on='PT10H',pre='-PT14H';
  return 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Memoria Verbi//Sinav Takvimi//TR\r\nCALSCALE:GREGORIAN\r\n'
    +ev('b',x.b[0],x.n+' başvurusu açılıyor',[on])+ev('l',x.b[1],x.n+' başvurusu son gün',[pre,on])+(x.g?ev('g',x.g,x.n+' geç başvuru günü',[on]):'')
    +ev('s',x.s,x.n+' SINAVI',['-P7D',pre])+(x.r?ev('r',x.r,x.n+' sonuç günü (planlanan)',[on]):'')+'END:VCALENDAR\r\n';
}
function addIcs(id){
  const x=X.find(v=>v.id===id),u=URL.createObjectURL(new Blob([ics(x)],{type:'text/calendar;charset=utf-8'})),a=document.createElement('a');
  a.href=u;a.download=x.n.replace(/[^\wÖİÜöıü-]+/g,'-')+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3e4);
  if(typeof toast==='function')toast('İnen dosyayı aç, takvimine eklensin');
}
const keep=()=>{const y=page.scrollTop;draw();page.scrollTop=y};
page.addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let b;
  if(q('[data-a=back]'))history.back();
  else if(b=q('[data-m]')){let [y,m]=ym;m+=+b.dataset.m;if(m<0){m=11;y--}if(m>11){m=0;y++}ym=[y,m];day=null;const s=b.dataset.m;keep();page.querySelector(`[data-m="${s}"]`)?.focus({preventScroll:true})}
  else if(b=q('[data-n]')){const n=+b.dataset.n;day=day===n?null:n;keep();page.querySelector(`[data-n="${n}"]`)?.focus({preventScroll:true})}
  else if(b=q('[data-done]')){const i=b.dataset.done;if(st.d[i]){delete st.d[i];delete st.l[i]}else st.d[i]=1;save();keep();drawHome()}
  else if(b=q('[data-ics]'))addIcs(b.dataset.ics);
});
page.addEventListener('change',e=>{if(e.target.matches('[data-e]')){st.e=e.target.checked?1:0;save();keep();page.querySelector('[data-e]').focus({preventScroll:true})}});
window.addEventListener('keydown',e=>{if(page.hidden)return;e.stopPropagation();if(e.key==='Escape')history.back()},true);
let overflow='';
function panel(on){
  if(on===!page.hidden)return;
  if(on){overflow=document.body.style.overflow;document.body.style.overflow='hidden';document.activeElement?.blur();ym=null;day=null;draw()}
  else document.body.style.overflow=overflow;
  page.hidden=!on;if(on)page.scrollTo(0,0);
}
if(!window.navOpen)window.addEventListener('popstate',e=>panel(!!e.state?.takvim));
home.onclick=()=>{if(window.navOpen)navOpen('takvim',()=>panel(false));else history.pushState({takvim:1},'');panel(true)};
document.querySelector('#pg-kelime .mvbhead').before(home);
drawHome();

// ---- Açılış sorusu: başvuru dönemindeyken "başvurdun mu?" ----
const box=document.createElement('div');box.id='pg-basvur';box.className='pmodal';box.hidden=true;document.body.append(box);
const main=document.getElementById('pg-kelime');
let cur=null,shut='',ov='';
const open=x=>{const t=today();return t>=dn(x.b[0])&&t<=dn(x.b[1])||x.g&&t===dn(x.g)};
const due=()=>X.find(x=>!x.e&&open(x)&&!st.d[x.id]&&st.l[x.id]!==iso(today())&&shut!==x.id+today());
function hideAsk(){if(box.hidden)return;box.hidden=true;main.inert=false;document.body.style.overflow=ov;cur=null}
function closeAsk(){hideAsk();if(window.navDrop)navDrop('basvur')}
function ask(){
  // Yalnız ana sayfada ve başka pencere yokken sorulur, çalışmayı bölmez
  if(document.hidden||!box.hidden||['pg-bosluk','pg-cumle','pg-okuma','pg-takvim'].some(i=>{const p=document.getElementById(i);return p&&!p.hidden})||document.getElementById('mtx')||main.hidden||typeof S!=='undefined'&&S.mode!=='list'||typeof modalOpen==='function'&&modalOpen())return;
  const x=cur=due();if(!x)return;
  const t=today(),z=dn(x.b[1]),late=x.g&&t===dn(x.g),again=late?'Bugün son gün, unutma':t===z?(x.g?`Geç başvuru gününde (${fmt(x.g)}) yine sorarım`:'Bugün son gün, unutma'):'Yarın yine sorarım';
  box.innerHTML=`<div class="psheet sm bsv ${x.k}" role="dialog" aria-modal="true" aria-labelledby="bsvT" tabindex="-1"><div class="bk">${esc(x.n)}</div><h2 id="bsvT">Başvurunu yaptın mı?</h2>
  <p><span class="tk-${late||z-t<=2?'hot':'warn'}">${late?'Bugün geç başvuru günü, son şans.':z===t?'Başvuru için bugün son gün.':`Başvuru ${fmt(x.b[1])} günü bitiyor, son ${z-t+1} gün.`}</span><br>Sınav: ${fmt(x.s,1)}</p>
  <button data-v="1" class="pr">✓ Yaptım</button><button data-v="0">Yapacağım<small>${again}</small></button><button data-v="2">Yapmayacağım<small>Bu dönemi geç, sıradaki sınavı göster</small></button>
  <a href="${AIS}" target="_blank" rel="noopener">Başvuru sayfasını aç (AİS) ↗</a></div>`;
  ov=document.body.style.overflow;document.body.style.overflow='hidden';main.inert=true;box.hidden=false;
  // Geri tuşuyla kapatılırsa bu açılışta bir daha sorulmaz
  if(window.navOpen)navOpen('basvur',()=>{if(cur)shut=cur.id+today();hideAsk()});
  box.firstChild.focus({preventScroll:true});
}
box.addEventListener('click',e=>{
  if(e.target===box){shut=cur.id+today();closeAsk();return}
  const b=e.target.closest('[data-v]');if(!b||!cur)return;
  const v=+b.dataset.v,x=cur;if(v){st.d[x.id]=v;delete st.l[x.id]}else st.l[x.id]=iso(today());
  save();closeAsk();drawHome();
  if(typeof toast==='function')toast(v===1?'Harika, bir daha sormam':v===2?x.n+' geçildi. Takvimden geri alabilirsin':b.querySelector('small').textContent);
});
window.addEventListener('keydown',e=>{if(box.hidden)return;e.stopPropagation();if(e.key==='Escape'){shut=cur.id+today();closeAsk()}},true);
ask();
// Uygulama açık kalıp gün değişirse sayaç yenilenir
let last=today();
const roll=()=>{if(today()===last)return;last=today();drawHome();if(!page.hidden)keep()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){roll();ask()}});setInterval(roll,6e4);
window.mvTakvim={data:()=>st.d,merge(d){if(!d||typeof d!=='object')return;X.forEach(x=>{const v=d[x.id];if(v&&st.d[x.id]!==1)st.d[x.id]=v===2?2:1});save();drawHome();if(!page.hidden)keep()},_t:{X,ics,status,dn}};
})();
