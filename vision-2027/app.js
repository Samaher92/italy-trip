{
const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';');
const num=n=>Number(n).toLocaleString('ar-EG',{useGrouping:false});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const MC=['#a9d4dd','#b9dfae','#c9e58c','#ffe27a','#ffcf6b','#ffb95e','#ffa85c','#ffb37a','#f5c08f','#e8caa0','#cfd3b0','#b3d2d0'];
const AK=Object.keys(AREAS), uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const END=new Date(2027,11,31), daysLeft=()=>{const d=new Date();return Math.max(0,Math.round((END-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5))};

/* ---------- store: one document per thing; what is not yet written shows at once ---------- */
const base=new Map(), pend=new Map(), busy=new Set(); let db=null, assets=null, downloads=null, mode='wait';
const get=k=>pend.has(k)?pend.get(k):base.get(k)||null;
const list=c=>[...new Set([...base.keys(),...pend.keys()])].filter(k=>k.startsWith(c+'/')&&get(k)).map(k=>({...get(k),id:k.slice(c.length+1)}));
function put(k,v){ pend.set(k,v); paint(); flush(k); }
async function flush(k,tries=0){
  if(mode==='none'){ const v=pend.get(k); pend.delete(k); v?base.set(k,v):base.delete(k); return; }
  if(!db||busy.has(k)) return; busy.add(k);
  let bad=false;
  try{ while(pend.has(k)){ const v=pend.get(k); await (v?db.doc(k).set(v):db.doc(k).delete()); if(pend.get(k)===v){ v?base.set(k,v):base.delete(k); pend.delete(k); } } }
  catch(e){ bad=true; }
  busy.delete(k);
  if(bad){ if(tries<4){ if(!tries) say('ما انحفظ آخر تعديل، قاعدة أجرّب مرة ثانية'); setTimeout(()=>flush(k,tries+1),4000*(tries+1)); } else say('ما قدرت أحفظ آخر تعديل. تأكدي من النت وعدّليه مرة ثانية.'); }
}
async function connect(){
  const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
  use('assets').then(a=>assets=a); use('downloads').then(d=>{downloads=d;$('wall-b').hidden=!d});
  db=await use('db');
  if(!db){ mode='none'; [...pend.keys()].forEach(k=>flush(k)); say('الحفظ مو شغال بهالعرض، أي شي تكتبينه هنا بيروح لا سكّرتي الصفحة'); return; }
  mode='db';
  for(const c of ['items','wins','meta']) db.collection(c).onSnapshot(s=>{ for(const k of [...base.keys()]) if(k.startsWith(c+'/')) base.delete(k); s.docs.forEach(d=>base.set(c+'/'+d.id,d.data())); paint(); },()=>say('انقطع الاتصال بالحفظ. حدّثي الصفحة.'));
  [...pend.keys()].forEach(k=>flush(k));
}
let tt; function say(m,act,fn,ms=6000){ const t=$('toast'), b=t.lastElementChild; (document.querySelector('dialog[open]')||document.body).append(t); t.firstElementChild.textContent=m; b.hidden=!act; b.textContent=act||''; b.onclick=()=>{t.hidden=true;fn()}; t.hidden=false; clearTimeout(tt); tt=setTimeout(()=>t.hidden=true,ms); }

/* ---------- derived ---------- */
const items=()=>list('items').sort((a,b)=>(a.o??0)-(b.o??0)), dreams=()=>list('items').filter(d=>d.kind==='dream').sort((a,b)=>a.at-b.at);
const frac=d=>d.done?1:d.steps?.length?d.steps.filter(s=>s.d).length/d.steps.length:0;
const grow=d=>d.done?1:.2+.62*frac(d);
const strip=({id,...r})=>r, save=d=>put('items/'+d.id,strip(d));
const nextO=()=>Math.max(0,...items().map(i=>i.o??0))+1;
const src=d=>d.img?(d.img.startsWith('blob:')?d.img:'/_blob/'+encodeURIComponent(d.img)):'';
function remove(d){ const keep=strip(d); put('items/'+d.id,null); let back=false; say('انحذفت','تراجع',()=>{back=true;put('items/'+d.id,keep)},7000); if(d.img) setTimeout(()=>{ if(!back&&!get('items/'+d.id)) assets?.delete(d.img).catch(()=>{}); },8000); }

/* ---------- hero ---------- */
const cv=$('sky'), cx=cv.getContext('2d'), off=document.createElement('canvas'); let W=0,H=0,D=1,bgKey='',manual=null,wind=0,windT=0,rainAt=-99,seen=true,T=0,parts=[];
const shown=new Map(); // id -> animated growth
const realH=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60}, hour=()=>manual??realH();
function size(){ const r=cv.getBoundingClientRect(); if(!r.width) return; W=r.width; H=r.height; D=Math.min(devicePixelRatio||1,2); cv.width=off.width=W*D; cv.height=off.height=H*D; bgKey=''; spots(); if(calm) frame(0); }
function frame(now){
  T=now/1000; const h=clamp(hour(),0,24), k=h.toFixed(1)+W+H;
  if(k!==bgKey){ bgKey=k; const o=off.getContext('2d'); o.setTransform(D,0,0,D,0,0); backdrop(o,W,H,h); document.documentElement.style.setProperty('--meadow',meadowColor(h)); }
  cx.setTransform(1,0,0,1,0,0); cx.drawImage(off,0,0); cx.setTransform(D,0,0,D,0,0);
  wind+=(windT-wind)*.06; windT*=.96;
  const a=T-rainAt, wet=calm?0:clamp(Math.min(a*1.5,(6-a)),0,1), bow=clamp(Math.min((a-4)/2,(15-a)/3),0,1);
  living(cx,W,H,h,T,{dreams:dreams().map(d=>{ const g=grow(d); let v=shown.get(d.id)??(calm?g:0); v+=(g-v)*(calm?1:.035); shown.set(d.id,v); return {area:d.area,g:v}; }),wins:list('wins').length,wind,wet,bow});
  parts=parts.filter(p=>(p.l-=.012)>0); for(const p of parts){ p.x+=p.vx+wind; p.y+=p.vy; p.vy+=.05; p.a+=.07; cx.save(); cx.translate(p.x,p.y); cx.rotate(p.a); cx.globalAlpha=Math.min(1,p.l*2); cx.fillStyle=p.c; cx.beginPath(); cx.ellipse(0,0,p.r,p.r*.5,0,0,TAU); cx.fill(); cx.restore(); }
}
function loop(n){ if(seen&&W) frame(n); requestAnimationFrame(loop); }
function burst(x,y,cols,n=22){ if(calm) return; for(let i=0;i<n;i++){ const a=Math.random()*TAU, v=1+Math.random()*3; parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,a,l:1,r:4+Math.random()*5,c:cols[i%cols.length]}); } }
function spots(){ const ds=dreams(); $('spots').className=ds.length<=(W>700?7:3)?'few':''; $('spots').innerHTML=ds.map((d,i)=>{ const s=spot(i,W,H,ds.length); return `<button type="button" data-id="${esc(d.id)}" aria-label="${esc(d.title)}" style="left:${s.x}px;top:${s.y}px;width:${Math.max(44,s.h*.42)}px;height:${Math.max(60,s.h*(.35+.65*grow(d))+s.h*.2)}px"><span>${esc(d.title)}</span></button>`; }).join(''); }
function clock(){ const h=hour()%24, H12=Math.floor(h)%12||12, m=Math.floor(h%1*60); $('clock').textContent=`${num(H12)}:${m<10?'٠':''}${num(m)} ${h<12?'ص':'م'}`; if(manual===null) $('hour').value=h; $('nowb').hidden=manual===null; }
$('hero').addEventListener('pointermove',e=>{ windT=clamp(windT+e.movementX*.012,-1,1); });
cv.addEventListener('click',e=>{ const r=cv.getBoundingClientRect(); const y=e.clientY-r.top, k=AK[Math.floor(Math.random()*AK.length)]; burst(e.clientX-r.left,y,AREAS[k].c.slice(0,2),14); windT=.5*(Math.random()>.5?1:-1); });
$('spots').onclick=e=>{ const b=e.target.closest('button'); if(b) openDream(get('items/'+b.dataset.id)&&{...get('items/'+b.dataset.id),id:b.dataset.id}); };
$('hour').oninput=e=>{ manual=+e.target.value; clock(); if(calm) frame(0); };
$('nowb').onclick=()=>{ manual=null; clock(); if(calm) frame(0); };
let why=0;
$('rain').onclick=()=>{ rainAt=T; rainSound(); $('hero').scrollIntoView({behavior:calm?'auto':'smooth'}); const w=dreams().filter(d=>d.why&&!d.done); if(w.length){ const d=w[why++%w.length]; setTimeout(()=>say(`${d.title}: ${d.why}`,'افتحيه',()=>openDream(d),9000),calm?0:2500); } };
let ac; function rainSound(){ try{ ac??=new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); const n=ac.sampleRate*6, b=ac.createBuffer(1,n,ac.sampleRate), d=b.getChannelData(0); let l=0; for(let i=0;i<n;i++){ l=l*.6+(Math.random()*2-1)*.4; d[i]=l; } const s=ac.createBufferSource(), g=ac.createGain(), t=ac.currentTime; s.buffer=b; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.09,t+1); g.gain.setValueAtTime(.09,t+4); g.gain.linearRampToValueAtTime(0,t+6); s.connect(g).connect(ac.destination); s.start(); }catch{} }
function chime(){ try{ ac??=new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); [523,659,784,1047].forEach((f,i)=>{ const o=ac.createOscillator(), g=ac.createGain(), t=ac.currentTime+i*.11; o.frequency.value=f; g.gain.setValueAtTime(.08,t); g.gain.exponentialRampToValueAtTime(.0005,t+.9); o.connect(g).connect(ac.destination); o.start(t); o.stop(t+1); }); }catch{} }
$('wall-b').onclick=async()=>{
  const c=document.createElement('canvas'), x=c.getContext('2d'), w=390, h=844; c.width=w*3; c.height=h*3; x.scale(3,3);
  backdrop(x,w,h,hour()); living(x,w,h,hour(),T,{dreams:dreams().map(d=>({area:d.area,g:grow(d)})),wins:list('wins').length,wind:0,wet:0,bow:0});
  const word=get('meta/year')?.word; x.fillStyle='#fff'; x.textAlign='center'; x.direction='rtl'; x.font='54px Rakkas,serif'; x.fillText(word||'٢٠٢٧',w/2,h*.27,w-50); if(word){ x.font='30px Rakkas,serif'; x.fillText('٢٠٢٧',w/2,h*.315); }
  c.toBlob(async b=>{ try{ await downloads.save({filename:'rawdah-2027.png',data:b}); say('الخلفية جاهزة'); }catch{ say('ما نزلت الخلفية. جرّبي مرة ثانية.'); } },'image/png');
};

/* ---------- seeds ---------- */
function mini(c,area,g=1){ const r=c.getBoundingClientRect(), w=c.clientWidth||r.width, h=c.clientHeight||r.height; if(!w) return; c.width=w*2; c.height=h*2; const x=c.getContext('2d'); x.scale(2,2); x.fillStyle=AREAS[area].bg; x.fillRect(0,0,w,h); const s=Math.min(h*.78,w); if(g>.8){ flower(x,area,w*.5-s*.38,h+6,s*.72,g,-6); flower(x,area,w*.5+s*.4,h+8,s*.64,g,8); } flower(x,area,w*.5,h+4,s*1.0,g,3); }
$('packs').innerHTML=AK.map(k=>`<button type="button" class="pack" data-a="${k}"><i></i><canvas></canvas><b>${AREAS[k].n}</b><small>${AREAS[k].f}</small></button>`).join('');
const drawPacks=()=>document.querySelectorAll('.pack').forEach(p=>mini(p.querySelector('canvas'),p.dataset.a));
$('packs').onclick=e=>{ const p=e.target.closest('.pack'); if(p) openDream(null,{area:p.dataset.a}); };

/* ---------- board ---------- */
const cards=new Map(), WC=['#4b3a8c','#d92b23','#1f6f78','#2b6636','#b0346a']; let drag=null, order=[];
const tilt=id=>{ let n=0; for(const ch of id) n=(n*31+ch.charCodeAt(0))%997; return (n%50)/10-2.5; };
function wall(){
  const w=$('wall'), it=items();
  if(!it.length){ cards.clear(); w.style.height=''; if(!w.querySelector('.none')) w.innerHTML='<div class="none"><button type="button" data-n="p"><b>صورة</b>مكان أو شي تتمنينه</button><button type="button" data-n="d"><b>حلم</b>يطلع له زهرة بالروضة</button><button type="button" data-n="w"><b>كلمة</b>تبين تشوفينها كل يوم</button></div>'; return; }
  w.querySelector('.none')?.remove();
  if(drag) return;
  const live=new Set(it.map(i=>i.id)); for(const [id,c] of cards) if(!live.has(id)){ c.el.remove(); cards.delete(id); }
  for(const d of it){
    let c=cards.get(d.id); if(!c){ const el=document.createElement('button'); el.type='button'; el.dataset.id=d.id; w.append(el); cards.set(d.id,c={el,sig:''}); }
    const {o,...vis}=d, sig=JSON.stringify(vis); if(sig===c.sig) continue; c.sig=sig; c.el.className='card '+d.kind;
    if(d.kind==='word'){ c.el.textContent=d.title; c.el.style.background=WC[Math.abs(Math.round(tilt(d.id)*10))%5]; }
    else if(d.kind==='pic'){ c.el.innerHTML=`<img alt="صورة من لوحتك" draggable="false" src="${esc(src(d))}">`; }
    else { c.el.innerHTML=(d.img?`<img alt="" draggable="false" src="${esc(src(d))}">`:'<canvas></canvas>')+`<b>${esc(d.title)}</b>${d.steps?.length?`<span class="bar"><i style="width:${frac(d)*100}%"></i></span>`:''}<small>${AREAS[d.area]?.n||''}${d.month?'، '+MON[d.month-1]:''}</small>${d.done?'<span class="stamp">تحقق</span>':''}`; c.draw=1; }
  }
  order=it.map(i=>i.id); place();
  for(const d of it){ const c=cards.get(d.id); if(c.draw){ c.draw=0; const k=c.el.querySelector('canvas'); if(k) mini(k,AREAS[d.area]?d.area:'fun',Math.max(.45,grow(d))); } }
}
function place(){ const w=$('wall'), tw=w.clientWidth; if(!tw||!order.length) return; const n=Math.max(2,Math.min(5,Math.floor(tw/215))), gap=tw<600?14:24, cw=(tw-gap*(n-1))/n, hs=Array(n).fill(8);
  for(const id of order) cards.get(id).el.style.width=cw+'px';
  for(const id of order){ const c=cards.get(id), i=hs.indexOf(Math.min(...hs)); c.x=tw-cw-i*(cw+gap); c.y=hs[i]; c.h=c.el.offsetHeight; c.w=cw; hs[i]+=c.h+gap; if(drag?.id!==id) c.el.style.transform=`translate(${c.x}px,${c.y}px) rotate(${tilt(id)}deg)`; }
  w.style.height=Math.max(...hs)+'px'; }
let hold=null, skip=false;
const lift=()=>{ const {id,x,y}=hold, c=cards.get(id); if(!c){hold=null;return;} drag={id,dx:x-c.x,dy:y-c.y}; c.el.classList.add('drag'); move(x,y); };
function move(x,y){ const c=cards.get(drag.id), px=x-drag.dx, py=y-drag.dy; c.el.style.transform=`translate(${px}px,${py}px) rotate(3deg) scale(1.04)`; const mx=px+c.w/2, my=py+c.h/2, over=order.find(id=>{ if(id===drag.id) return false; const q=cards.get(id); return mx>q.x&&mx<q.x+q.w&&my>q.y&&my<q.y+q.h; }); if(over!==drag.over){ drag.over=over; if(over){ const a=order.indexOf(drag.id), b=order.indexOf(over); order.splice(a,1); order.splice(b,0,drag.id); place(); } } }
const at=e=>{ const r=$('wall').getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; };
$('wall').addEventListener('pointerdown',e=>{ const b=e.target.closest('.card'); skip=false; if(!b||e.button) return; const [x,y]=at(e); hold={id:b.dataset.id,x,y,t:e.pointerType,timer:e.pointerType==='mouse'?0:setTimeout(()=>{ if(hold) lift(); },330)}; });
addEventListener('pointermove',e=>{ if(!hold) return; const [x,y]=at(e); if(drag) return move(x,y); if(Math.hypot(x-hold.x,y-hold.y)>7){ if(hold.t==='mouse') lift(); else { clearTimeout(hold.timer); hold=null; } } });
$('wall').addEventListener('touchmove',e=>{ if(drag) e.preventDefault(); },{passive:false});
$('wall').addEventListener('contextmenu',e=>{ if(hold||drag) e.preventDefault(); });
function drop(){ clearTimeout(hold?.timer); hold=null; if(!drag) return; const id=drag.id; cards.get(id)?.el.classList.remove('drag'); drag=null; skip=true; setTimeout(()=>skip=false,60); shift(id); }
function shift(id){ const i=order.indexOf(id), O=k=>get('items/'+k)?.o??0, a=i?O(order[i-1]):null, b=i<order.length-1?O(order[i+1]):null, d=get('items/'+id); if(!d) return paint(); const o=a===null?(b===null?d.o:b-1):b===null?a+1:(a+b)/2; if(o!==d.o&&!(d.o>(a??-1/0)&&d.o<(b??1/0))) put('items/'+id,{...d,o}); else paint(); }
addEventListener('pointerup',drop); addEventListener('pointercancel',drop);
$('wall').addEventListener('click',e=>{ if(skip) return; const n=e.target.closest('[data-n]')?.dataset.n; if(n) return ({p:pickPic,d:()=>openDream(),w:()=>askWord('new')})[n](); const b=e.target.closest('.card'), d=b&&get('items/'+b.dataset.id); if(!d) return; const q={...d,id:b.dataset.id}; d.kind==='dream'?openDream(q):d.kind==='word'?askWord('edit',q):openPic(q); });
$('wall').addEventListener('keydown',e=>{ const b=e.target.closest('.card'); if(!b||!e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key)) return; e.preventDefault(); const i=order.indexOf(b.dataset.id), j=i+(e.key==='ArrowLeft'?1:-1); if(j<0||j>=order.length) return; order.splice(i,1); order.splice(j,0,b.dataset.id); shift(b.dataset.id); });
$('addp').onclick=()=>pickPic(); $('addw').onclick=()=>askWord('new'); $('addd').onclick=$('new').onclick=()=>openDream();

/* ---------- photos ---------- */
let onPic=null; function pickPic(){ onPic=id=>put('items/'+uid(),{kind:'pic',img:id,o:nextO(),at:Date.now()}); $('file').click(); }
$('file').onchange=async e=>{ const f=e.target.files[0], cb=onPic; e.target.value=''; if(!f) return; say('قاعدة أرفع الصورة…',null,null,60000);
  try{ const u=URL.createObjectURL(f), im=new Image(); im.src=u; await im.decode(); const s=Math.min(1,1400/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=im.naturalWidth*s; c.height=im.naturalHeight*s; c.getContext('2d').drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u); const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));
    let id; if(assets) id=(await assets.upload(b)).id; else if(mode==='none') id=URL.createObjectURL(b); else throw 0;
    $('toast').hidden=true; cb(id); }
  catch(x){ say('ما قدرت أرفع هالصورة. جرّبي صورة JPG أو PNG.'); } };
let pic; function openPic(d){ pic=d; $('pimg').src=src(d); $('pd').showModal(); } $('pdel').onclick=()=>{ $('pd').close(); remove(pic); };

/* ---------- dream sheet: existing dreams save as they change ---------- */
let cur=null, isNew=false;
$('d-month').innerHTML='<option value="0">ما حددت</option>'+MON.map((m,i)=>`<option value="${i+1}">${m}</option>`).join('');
$('d-area').innerHTML=AK.map(k=>`<button type="button" data-a="${k}">${AREAS[k].n}</button>`).join('');
function openDream(d,pre={}){ isNew=!d||!!d.fresh; cur=d?structuredClone(d):{id:uid(),kind:'dream',title:'',area:'travel',why:'',month:0,steps:[],img:'',...pre}; fill(); if(!$('dd').open) $('dd').showModal(); if(isNew&&matchMedia('(hover:hover)').matches) $('d-title').focus(); }
function fill(){ $('dt').textContent=isNew?'حلم جديد':'زهرتك'; $('d-title').value=cur.title; $('d-why').value=cur.why||''; $('d-month').value=cur.month||0; area(); stepsUI(); picUI(); $('dex').hidden=isNew; $('dsave').textContent=isNew?'ازرعيه':'تم'; $('ddone').textContent=cur.done?'رجّعيه ينمو':'تحقق!'; }
function area(){ [...$('d-area').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===cur.area)); $('sug').hidden=!isNew; $('sug').innerHTML=AREAS[cur.area].s.map(s=>`<button type="button">${s}</button>`).join(''); }
function stepsUI(f=-1){ $('steps').innerHTML=cur.steps.map((s,i)=>`<div class="step" data-i="${i}"><input type="checkbox" id="sc${i}" aria-label="خلصت الخطوة" ${s.d?'checked':''}><input type="text" id="st${i}" maxlength="120" aria-label="الخطوة" value="${esc(s.t)}" placeholder="أصغر خطوة تقدرين عليها"><button type="button" class="x" aria-label="احذفي الخطوة">×</button></div>`).join(''); if(f>=0) $('st'+f)?.focus(); }
function picUI(){ $('dimg').innerHTML=cur.img?`<img alt="صورة الحلم" src="${esc(src(cur))}">`:''; $('dnop').hidden=!cur.img; }
const auto=()=>{ if(!isNew&&cur&&cur.title.trim()) save({...cur,title:cur.title.trim()}); };
$('d-title').oninput=e=>cur.title=e.target.value; $('d-why').oninput=e=>cur.why=e.target.value;
$('d-month').onchange=e=>{ cur.month=+e.target.value; auto(); }; $('d-title').onchange=$('d-why').onchange=auto;
$('d-area').onclick=e=>{ if(e.target.dataset.a){ cur.area=e.target.dataset.a; area(); auto(); } };
$('sug').onclick=e=>{ if(e.target.matches('button')){ cur.title=$('d-title').value=e.target.textContent; } };
$('addstep').onclick=()=>{ cur.steps.push({t:'',d:false}); stepsUI(cur.steps.length-1); };
$('steps').addEventListener('input',e=>{ const i=e.target.closest('.step').dataset.i; if(e.target.type==='text') cur.steps[i].t=e.target.value; });
$('steps').addEventListener('change',e=>{ const i=e.target.closest('.step').dataset.i; if(e.target.type==='checkbox'){ cur.steps[i].d=e.target.checked; if(e.target.checked) chime(); } auto(); });
$('steps').addEventListener('click',e=>{ if(e.target.matches('.x')){ cur.steps.splice(e.target.closest('.step').dataset.i,1); stepsUI(); auto(); } });
$('steps').addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.type==='text'){ e.preventDefault(); auto(); $('addstep').click(); } });
$('dpic').onclick=()=>{ const me=cur; onPic=id=>{ me.img=id; if(cur===me){ picUI(); auto(); } }; $('file').click(); }; $('dnop').onclick=()=>{ cur.img=''; picUI(); auto(); };
$('df').onsubmit=e=>{ e.preventDefault(); if(!cur.title.trim()){ say('اكتبي الحلم أول'); $('d-title').focus(); return; } cur.steps=cur.steps.filter(s=>s.t.trim()); cur.title=cur.title.trim(); const fresh=isNew, d=cur; if(fresh) save({...d,o:nextO(),at:Date.now()}); else auto(); $('dd').close(); if(fresh){ celebrate(d); say('انزرع! افتحيه وعلّمي خطواته عشان يكبر.'); } };
function celebrate(d){ $('hero').scrollIntoView({behavior:calm?'auto':'smooth'}); chime(); const ds=dreams(), i=ds.findIndex(x=>x.id===d.id), s=spot(Math.max(0,i),W,H,ds.length); setTimeout(()=>burst(s.x,s.y-s.h*.7,AREAS[d.area].c,36),700); }
$('ddone').onclick=()=>{ cur.done=!cur.done; auto(); const d=cur; $('dd').close(); if(d.done){ celebrate(d); say(`مبروك! ${d.title} أزهر.`); } };
$('ddel').onclick=()=>{ const d=cur; $('dd').close(); remove({...d,...get('items/'+d.id)}); };
$('dx').onclick=()=>$('dd').close(); $('dd').addEventListener('close',()=>{ if(!isNew&&get('items/'+cur.id)&&JSON.stringify(strip(cur))!==JSON.stringify(get('items/'+cur.id))){ cur.steps=cur.steps.filter(s=>s.t.trim()); auto(); } cur=null; paint(); });

/* ---------- words ---------- */
let wm=null; function askWord(m,d){ wm={m,d}; $('wdt').textContent=m==='year'?'كلمة سنتك':'كلمة للوحتك'; $('wi').value=m==='year'?get('meta/year')?.word||'':d?.title||''; $('ws').innerHTML=(m==='year'?['سكينة','جرأة','وفرة','خفة','اتزان','انطلاق']:['أستاهل','خطوة خطوة','الحمد لله','قدّها','على مهلي']).map(s=>`<button type="button">${s}</button>`).join(''); $('wdel').hidden=m==='new'||(m==='year'&&!get('meta/year')?.word); $('wd').showModal(); }
$('ws').onclick=e=>{ if(e.target.matches('button')) $('wi').value=e.target.textContent; };
$('wdf').onsubmit=e=>{ e.preventDefault(); const t=$('wi').value.trim(); if(!t) return $('wi').focus(); $('wd').close(); if(wm.m==='year') put('meta/year',{word:t}); else if(wm.d) save({...wm.d,title:t}); else put('items/'+uid(),{kind:'word',title:t,o:nextO(),at:Date.now()}); };
$('wdel').onclick=()=>{ $('wd').close(); wm.m==='year'?put('meta/year',null):remove(wm.d); }; $('wdx').onclick=()=>$('wd').close(); $('word').onclick=()=>askWord('year');

/* ---------- months, wins, letter ---------- */
function months(){ const ds=dreams(), n=new Date(), cm=n.getFullYear()<2027?-1:n.getFullYear()>2027?12:n.getMonth(); $('months').innerHTML=MON.map((m,i)=>`<div class="mon ${i===cm?'now':i<cm?'past':''}" style="--c:${MC[i]}"><header><h3>${m}</h3><button type="button" class="add" data-m="${i+1}" aria-label="حلم جديد بشهر ${m}">+</button></header>${ds.filter(d=>d.month===i+1).map(d=>`<button type="button" class="chip ${d.done?'ok':''}" data-id="${esc(d.id)}">${esc(d.title)}${d.done?' (تحقق)':''}</button>`).join('')}</div>`).join(''); }
$('months').onclick=e=>{ const {m,id}=e.target.dataset; if(m) openDream(null,{month:+m}); else if(id) openDream({...get('items/'+id),id}); };
let all=false; function wins(){ const w=list('wins').sort((a,b)=>b.at-a.at); $('wn').textContent=!w.length?'':w.length===1?'فراشة وحدة':w.length===2?'فراشتين':num(w.length)+(w.length<11?' فراشات':' فراشة'); $('more').hidden=w.length<=9; $('more').textContent=all?'اختصري':'شوفي الكل'; $('wl').innerHTML=(all?w:w.slice(0,9)).map(x=>{ const c=WINGS[x.c%6]||WINGS[0], d=new Date(x.at); return `<li><svg viewBox="-20 -16 40 32" aria-hidden="true"><g fill="${c[0]}"><ellipse cx="9" cy="-5" rx="9" ry="7" transform="rotate(-30 9 -5)"/><ellipse cx="-9" cy="-5" rx="9" ry="7" transform="rotate(30 -9 -5)"/></g><g fill="${c[1]}"><ellipse cx="7" cy="6" rx="6" ry="5"/><ellipse cx="-7" cy="6" rx="6" ry="5"/></g><ellipse rx="1.6" ry="9" fill="#1d2416"/></svg><div>${esc(x.text)}<small>${num(d.getDate())} ${MON[d.getMonth()]}</small></div><button type="button" class="x" data-id="${esc(x.id)}" aria-label="احذفيها">×</button></li>`; }).join(''); }
$('more').onclick=()=>{ all=!all; wins(); };
$('wf').onsubmit=e=>{ e.preventDefault(); const t=$('wt').value.trim(); if(!t) return $('wt').focus(); put('wins/'+uid(),{text:t,at:Date.now(),c:list('wins').length%6}); $('wt').value=''; chime(); say('طارت فراشتك','شوفيها',()=>$('hero').scrollIntoView({behavior:calm?'auto':'smooth'})); };
$('wl').onclick=e=>{ const id=e.target.dataset.id; if(!id) return; const o=get('wins/'+id); put('wins/'+id,null); say('انحذفت','تراجع',()=>put('wins/'+id,o)); };
function letter(){ const l=get('meta/letter'), t=daysLeft(); $('lf').hidden=!!l?.sealed; $('sealed').hidden=!l?.sealed||!t; $('open').hidden=!l?.sealed||!!t; $('open').textContent=l?.sealed&&!t?l.text:''; $('ltxt').textContent=`تنفتح بعد ${num(t)} يوم`; if(l&&!l.sealed&&!$('lt').value&&document.activeElement!==$('lt')) $('lt').value=l.text; }
$('lf').onsubmit=e=>{ e.preventDefault(); const t=$('lt').value.trim(); if(!t) return $('lt').focus(); put('meta/letter',{text:t,sealed:true,at:Date.now()}); $('lt').value=''; try{localStorage.removeItem('r27l')}catch{} chime(); };
$('unseal').onclick=()=>{ const l=get('meta/letter'); $('lt').value=l.text; put('meta/letter',{...l,sealed:false}); };
$('lt').oninput=()=>{ try{localStorage.setItem('r27l',$('lt').value)}catch{} };
try{ $('lt').value=localStorage.getItem('r27l')||''; }catch{}

/* ---------- paint ---------- */
let q=0; function paint(){ if(q) return; q=requestAnimationFrame(()=>{ q=0; spots(); wall(); months(); wins(); letter(); const w=get('meta/year')?.word; $('word').textContent=w||'اختاري كلمة سنتك'; $('word').className=w?'set':''; if(calm) frame(0); }); }
function tick(){ const n=daysLeft(); $('left').textContent=n?`باقي ${num(n)} يوم على آخر السنة`:'وصلنا آخر السنة'; clock(); if(calm) frame(0); }
const ro=new ResizeObserver(()=>size()); ro.observe(cv);
let pw=0; const ro2=new ResizeObserver(()=>{ const w=$('wall').clientWidth; if(w!==pw){ pw=w; drawPacks(); for(const c of cards.values()) c.sig=''; paint(); } }); ro2.observe($('wall'));
const io=new IntersectionObserver(e=>seen=e[0].isIntersecting); io.observe(cv);
size(); tick(); paint(); setInterval(tick,20000); if(!calm) requestAnimationFrame(loop);
document.fonts?.ready.then(()=>{ drawPacks(); paint(); });
const hot=window.claude?.hot; hot?.snapshot?.(()=>({d:$('dd').open?cur:null,n:isNew,w:$('wt').value,l:$('lt').value}));
const boot=s=>{ if(s.w) $('wt').value=s.w; if(s.l) $('lt').value=s.l; if(s.d) openDream({...s.d,fresh:s.n}); };
hot?.ready?hot.ready(boot):boot(hot?.data??{});
connect();
}
