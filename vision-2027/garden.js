// Draws the meadow: sky by the hour, escarpment, hills, wildflowers, butterflies, rain.
const AREAS = {
  health: {n:'الصحة', f:'أقحوان', bg:'#3f8f4b', c:['#ffffff','#dfe6ee','#f7c325'], s:['أمشي كل يوم','أنام بدري','أجرب رياضة جديدة','أطبخ أكل صحي']},
  travel: {n:'السفر', f:'شقائق النعمان', bg:'#ffd3c2', c:['#e8352b','#b01c1a','#22160f'], s:['مدينة ما قد زرتها','رحلة مع صديقاتي','كشتة بالبر','أسافر لحالي']},
  work: {n:'الشغل', f:'خزامى', bg:'#e2d8fa', c:['#8a63d2','#6340ad','#b797f0'], s:['أتعلم مهارة تفرق بشغلي','أنجز مشروع أفتخر فيه','أقدّم عرض بثقة','أوازن بين الشغل وراحتي']},
  money: {n:'المال', f:'حوذان', bg:'#2f7f86', c:['#ffd21f','#eda800','#c67600'], s:['صندوق طوارئ','أدخر لشي أبيه','أبدأ أستثمر','أقلل مشترياتي العشوائية']},
  love: {n:'الأهل والأحباب', f:'ورد طايفي', bg:'#ffe3ea', c:['#ee5d8f','#c93a6f','#ffa3c0'], s:['وقت ثابت مع أهلي','أرجع أتواصل مع ناس أحبهم','ليلة أسبوعية بدون جوال','صداقات جديدة']},
  learn: {n:'التعلّم', f:'سوسن', bg:'#fff0a8', c:['#3767d6','#22469f','#ffd93b'], s:['أقرأ ١٢ كتاب','لغة جديدة','دورة أخلّصها للآخر','أتعلم آلة أو حرفة']},
  soul: {n:'الروح', f:'ياسمين', bg:'#4b3a8c', c:['#fffaf0','#e9dff0','#f4c95d'], s:['ورد يومي من القرآن','أكتب يومياتي','وقت هدوء كل صباح','أتعلم أقول لا']},
  fun: {n:'المتعة والإبداع', f:'قرنفل', bg:'#bfe6e3', c:['#ff7a2f','#dc5412','#ffb27a'], s:['أرسم','أصوّر','ستايل جديد لغرفتي','شي أول مرة أجربه']}
};
const TAU = Math.PI*2;
const rng = s => () => (s = (s*16807)%2147483647)/2147483647;
const hex = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16));
const mix = (a,b,t) => { const x=hex(a), y=hex(b); return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

function petals(c,n,r,w,len,color,off=0){ c.fillStyle=color; for(let i=0;i<n;i++){ c.save(); c.rotate(off+i*TAU/n); c.beginPath(); c.ellipse(0,-r,w,len,0,0,TAU); c.fill(); c.restore(); } }
function dot(c,x,y,r,f){ c.fillStyle=f; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); }
const HEADS = {
  health(c,r,[a,b,d]){ petals(c,13,r*.6,r*.17,r*.44,b,.2); petals(c,13,r*.56,r*.15,r*.42,a); dot(c,0,0,r*.32,'#d99a10'); dot(c,-r*.05,-r*.05,r*.26,d); },
  travel(c,r,[a,b,d]){ for(const [x,y,k] of [[0,-.4,b],[0,.36,b],[-.42,0,a],[.42,0,a]]){ c.fillStyle=k; c.beginPath(); c.ellipse(x*r,y*r,r*.62,r*.56,0,0,TAU); c.fill(); } dot(c,0,0,r*.27,d); petals(c,10,r*.37,r*.03,r*.07,d); dot(c,0,0,r*.11,'#7d9a4a'); },
  money(c,r,[a,b,d]){ petals(c,5,r*.5,r*.38,r*.5,b,.1); petals(c,5,r*.45,r*.33,r*.44,a); petals(c,10,r*.24,r*.03,r*.12,d); dot(c,0,0,r*.15,d); },
  work(c,r,[a,b,d]){ for(let i=0;i<9;i++){ const y=r*(1.1-i*.36), w=r*(.5-i*.04); for(const s of [-1,1]){ c.fillStyle=s<0?a:b; c.beginPath(); c.ellipse(s*w*.6,y,w*.55,r*.2,s*-.5,0,TAU); c.fill(); } c.fillStyle=d; c.beginPath(); c.ellipse(0,y-r*.07,w*.34,r*.17,0,0,TAU); c.fill(); } },
  love(c,r,[a,b,d]){ petals(c,6,r*.5,r*.46,r*.45,b); petals(c,5,r*.34,r*.42,r*.4,a,.5); petals(c,4,r*.2,r*.32,r*.28,d,.2); petals(c,3,r*.1,r*.2,r*.18,a,.9); c.strokeStyle=b; c.lineWidth=r*.07; c.beginPath(); for(let i=0;i<22;i++){ const q=i*.5, z=r*.015*i; c.lineTo(Math.cos(q)*z,Math.sin(q)*z); } c.stroke(); },
  learn(c,r,[a,b,d]){ petals(c,3,r*.55,r*.3,r*.55,a); petals(c,3,r*.55,r*.36,r*.52,b,Math.PI); petals(c,3,r*.5,r*.08,r*.3,d,Math.PI); dot(c,0,0,r*.15,a); },
  soul(c,r,[a,b,d]){ for(const [x,y,s] of [[-.55,.25,.5],[.58,.2,.5],[0,-.6,.5],[0,.15,.62]]){ c.save(); c.translate(x*r,y*r); petals(c,5,r*s*.55,r*s*.25,r*s*.5,b,.15+x); petals(c,5,r*s*.52,r*s*.2,r*s*.46,a,x); dot(c,0,0,r*s*.17,d); c.restore(); } },
  fun(c,r,[a,b,d]){ [[16,.62,.17,b],[13,.48,.16,a],[10,.32,.14,d],[7,.18,.12,a]].forEach(([n,q,w,k],j)=>petals(c,n,r*q,r*w,r*.34,k,j*.3)); }
};
// g: growth 0..1, lean: horizontal tip offset
function flower(c,area,x,y,h,g,lean,L=1){
  const A=AREAS[area]||AREAS.fun, H=h*(.35+.65*g), tx=x+lean, ty=y-H, green=L<.99?mix('#4f9a3c','#0d2a3a',(1-L)*.7):'#4f9a3c', dark=L<.99?mix('#2f7030','#0b1f33',(1-L)*.7):'#2f7030';
  c.save(); c.lineCap='round';
  c.strokeStyle=dark; c.lineWidth=Math.max(1.5,h*.032); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x,y-H*.55,tx,ty); c.stroke();
  for(const [t,s] of [[.18,1],[.34,-1],[.5,1]]){ if(g<.3&&t>.4) continue; const lx=x+lean*t*t, ly=y-H*t, l=h*.2*(.5+g*.6)*(1-t*.4); c.fillStyle=s>0?green:dark; c.beginPath(); c.moveTo(lx,ly); c.quadraticCurveTo(lx+s*l*.5,ly-l*.9,lx+s*l*1.2,ly-l*.55); c.quadraticCurveTo(lx+s*l*.6,ly+l*.05,lx,ly); c.fill(); }
  c.translate(tx,ty); c.rotate(lean/h*.8);
  const b=clamp((g-.2)/.8,0,1), r=h*.24;
  if(b<.15){ c.fillStyle=green; c.beginPath(); c.ellipse(0,-r*.15,r*.24,r*.36,0,0,TAU); c.fill(); c.fillStyle=A.c[0]; c.beginPath(); c.ellipse(0,-r*.42,r*.11,r*.16,0,0,TAU); c.fill(); }
  else { c.globalAlpha=1; HEADS[area in HEADS?area:'fun'](c,r*(.35+.65*b),L<.99?A.c.map(k=>mix(k,'#1a2358',(1-L)*.42)):A.c); }
  c.restore();
}
function butterfly(c,x,y,s,flap,col,ang){ c.save(); c.translate(x,y); c.rotate(ang); for(const k of [-1,1]){ c.save(); c.scale(k*(.25+.75*Math.abs(flap)),1); c.fillStyle=col[0]; c.beginPath(); c.ellipse(s*.55,-s*.35,s*.55,s*.42,-.6,0,TAU); c.fill(); c.fillStyle=col[1]; c.beginPath(); c.ellipse(s*.42,s*.3,s*.38,s*.32,.6,0,TAU); c.fill(); dot(c,s*.66,-s*.42,s*.12,'#fffdf7'); c.restore(); } c.fillStyle='#1d2416'; c.beginPath(); c.ellipse(0,0,s*.09,s*.55,0,0,TAU); c.fill(); c.restore(); }
const WINGS=[['#ffd93b','#f08a1d'],['#ff8fb1','#d92b23'],['#9fd8f5','#3767d6'],['#fffdf7','#f4b6c8'],['#ffae6b','#e8352b'],['#c9b2ff','#8a63d2']];

const SKY=[[0,'#070b2e','#111b4c','#2a3674',.25],[4.7,'#0d1440','#2c2c69','#70497f',.32],[6.4,'#2b529b','#d98aa0','#ffc98a',.75],[8,'#1a70b4','#62b3da','#d5eff0',1],[15.8,'#1a70b4','#62b3da','#e2f0e4',1],[17.2,'#2d5299','#e88f6c','#ffd591',.82],[18.5,'#1e2160','#7f437f','#ea7a5c',.5],[20,'#0a0f38','#151f55','#303b7c',.28],[24,'#070b2e','#111b4c','#2a3674',.25]];
function skyAt(h){ let i=1; while(SKY[i][0]<h) i++; const a=SKY[i-1],b=SKY[i],t=(h-a[0])/(b[0]-a[0]); return {c:[1,2,3].map(k=>mix(a[k],b[k],t)),L:a[4]+(b[4]-a[4])*t}; }
const moonAge = () => ((((Date.now()-Date.UTC(2000,0,6,18,14))/864e5)/29.530588)%1+1)%1;
const shade = (k,L) => mix(k,'#0c1442',(1-L)*.78);
const meadowColor = h => shade('#2b6636',skyAt(h).L);

function backdrop(c,W,H,h){
  const {c:[a,b,d],L}=skyAt(h), R=rng(77), g=c.createLinearGradient(0,0,0,H*.66);
  g.addColorStop(0,a); g.addColorStop(.6,b); g.addColorStop(1,d); c.fillStyle=g; c.fillRect(0,0,W,H);
  if(L<.6) for(let i=0;i<170;i++){ c.globalAlpha=(.6-L)*2.4*(.3+R()*.7); dot(c,R()*W,R()*H*.55,R()*1.3+.4,'#fff'); } c.globalAlpha=1;
  // sun & moon share one arc
  const day=h>5.7&&h<18.3, p=day?(h-5.7)/12.6:((h+24-18.3)%24)/11.4, mx=W*(.9-.8*p), my=H*(.56-.17*Math.sin(p*Math.PI)), r=clamp(W*.045,24,44);
  if(day){ for(const [k,o] of [[2.1,.14],[1.5,.25]]){ c.globalAlpha=o; dot(c,mx,my,r*k,'#fff3c4'); } c.globalAlpha=1; dot(c,mx,my,r,L>.95?'#fff6d2':'#ffe2a0'); }
  else { const m=moonAge(), k=Math.cos(m*TAU), s=m<.5?1:-1; c.globalAlpha=.16; dot(c,mx,my,r,'#fff'); c.globalAlpha=1; c.fillStyle='#fff8e0'; c.beginPath(); c.arc(mx,my,r,-Math.PI/2,Math.PI/2,s<0); c.ellipse(mx,my,Math.abs(k)*r,r,0,Math.PI/2,-Math.PI/2,(k>0)===(s>0)); c.fill(); }
  const poly=(pts,f)=>{ c.fillStyle=f; c.beginPath(); c.moveTo(0,H); pts.forEach(q=>c.lineTo(q[0]*W,q[1]*H)); c.lineTo(W,H); c.fill(); };
  // Tuwaiq-like escarpment: flat tops, steep faces, a lit and a shadowed side
  const far=mix(shade('#c98a6b',L),d,.5), mid=shade('#b9693f',L);
  poly([[0,.5],[.1,.495],[.14,.55],[.24,.56],[.27,.515],[.45,.51],[.49,.57],[.62,.575],[.66,.5],[.86,.49],[.9,.54],[1,.545]],far);
  poly([[0,.56],[.06,.53],[.2,.525],[.235,.575],[.27,.61],[.5,.625],[.68,.61],[.72,.565],[.755,.535],[1,.53]],mid);
  c.fillStyle=shade('#8f4a2c',L); for(const [x,y,w] of [[.205,.53,.03],[.15,.545,.018],[.09,.545,.02],[.735,.56,.024],[.82,.55,.018],[.91,.55,.022]]){ c.beginPath(); c.moveTo(x*W,y*H); c.lineTo((x+w)*W,(y+.1)*H); c.lineTo((x-w*.5)*W,(y+.1)*H); c.fill(); }
  c.strokeStyle=shade('#e39a68',L); c.lineWidth=2; c.beginPath(); c.moveTo(.06*W,.531*H); c.lineTo(.2*W,.526*H); c.moveTo(.755*W,.536*H); c.lineTo(W,.531*H); c.stroke();
  const hill=(y,amp,f,ph,k)=>{ const G=c.createLinearGradient(0,y*H-amp*H,0,H); G.addColorStop(0,shade(f[0],L)); G.addColorStop(1,shade(f[1],L)); c.fillStyle=G; c.beginPath(); c.moveTo(0,H); for(let x=0;x<=W+8;x+=8) c.lineTo(x,H*(y+amp*Math.sin(x/W*k+ph))); c.lineTo(W,H); c.fill(); };
  const scatter=(n,y0,y1,s)=>{ const q=Object.keys(AREAS); for(let i=0;i<n;i++){ const k=q[Math.floor(R()*q.length)], x=R()*W, t=R(), y=H*(y0+(y1-y0)*t), z=s*(.6+t*.7); if(i%3) { dot(c,x,y,z*.34,shade(AREAS[k].c[0],Math.max(L,.5))); dot(c,x,y,z*.13,shade(AREAS[k].c[2],L)); } else flower(c,k,x,y,z*3.4,.9,(R()-.5)*z,L); } };
  hill(.625,.014,['#e0a868','#c98b4e'],1,7); hill(.66,.018,['#8db65a','#5e9a48'],2.4,6);
  const dens=W/1000; scatter(150*dens+30,.67,.74,6);
  hill(.75,.02,['#6aa64c','#3f8540'],.4,5); scatter(95*dens+22,.77,.87,10);
  hill(.885,.014,['#3f8540','#2b6636'],3,6); scatter(40*dens+10,.9,.97,13);
}
function clouds(c,W,H,t,L,wet){ const q=[[.12,.42,.9],[.55,.45,.6],[.84,.4,.75]]; if(wet>0) q.push([.33,.41,1.15],[.7,.42,1.2]); for(const [x,y,s] of q){ const u=clamp(W*.055,26,62)*s, cx=((x+t*.0028/s)%1.3-.15)*W, cy=y*H; c.globalAlpha=(L>.6?.85:.3)*(s>1.1?wet:1); c.fillStyle=mix(mix('#ffffff','#38447e',(1-L)*.8),'#7389a5',wet*.55); c.beginPath(); for(const [a,b,r] of [[-1.1,.12,.5],[-.35,-.22,.72],[.5,-.05,.6],[1.15,.18,.42]]){ c.moveTo(cx+a*u+r*u,cy+b*u); c.arc(cx+a*u,cy+b*u,r*u,0,TAU); } c.rect(cx-u*1.1,cy+u*.15,u*2.25,u*.46); c.fill(); } c.globalAlpha=1; }
// where the nth dream stands
function spot(i,W,H,n){ const d=i%3, x=n===1?.5:n===2?[.34,.66][i]:.09+.82*((.5+i*.6180339)%1); return {x:x*W,y:H*[.8,.865,.935][d],h:clamp(H*.3,130,215)*[.82,.93,1.04][d]*(n>10?.82:1),d}; }
// everything that moves. s:{dreams:[{area,g}],wins,wind,wet,bow}
function living(c,W,H,h,t,s){
  const {L}=skyAt(h);
  if(s.bow>0&&L>.6){ c.lineWidth=7; ['#e8352b','#ff9a3c','#ffe14a','#62b85a','#4b8fe0','#8a63d2'].forEach((k,i)=>{ c.globalAlpha=s.bow*.42; c.strokeStyle=k; c.beginPath(); c.arc(W*.5,H*.68,Math.min(W*.46,H*.5)-i*7,Math.PI*1.03,TAU*.985); c.stroke(); }); c.globalAlpha=1; }
  clouds(c,W,H,t,L,s.wet);
  const n=s.dreams.length;
  s.dreams.map((d,i)=>({...d,i,...spot(i,W,H,n)})).sort((a,b)=>a.y-b.y).forEach(d=>{ c.globalAlpha=.22; c.fillStyle='#0b1f12'; c.beginPath(); c.ellipse(d.x+8,d.y+2,d.h*.17,d.h*.035,0,0,TAU); c.fill(); c.globalAlpha=1; flower(c,d.area,d.x,d.y,d.h,d.g,Math.sin(t*1.3+d.i*1.7)*d.h*.04+s.wind*d.h*.28,L); });
  const R=rng(9), N=Math.round(W/9); c.lineCap='round'; for(let i=0;i<N;i++){ const x=R()*W, l=14+R()*24, w=Math.sin(t*1.6+x*.02)*4+s.wind*20; c.strokeStyle=shade(i%2?'#4f9a3c':'#2f7030',L); c.lineWidth=2.4; c.beginPath(); c.moveTo(x,H+2); c.quadraticCurveTo(x,H-l*.6,x+w+R()*8-4,H-l); c.stroke(); }
  for(let i=0;i<Math.min(s.wins,40);i++){ const q=i*2.399, a=t*(.16+(i%5)*.025)+q*3, x=W*(.5+.44*Math.sin(a+q)), y=H*(.62+.17*Math.sin(a*1.7+q*2)), v=Math.cos(a+q); if(L<.45){ c.globalAlpha=.22; dot(c,x,y,11,'#ffe98a'); c.globalAlpha=.6+.4*Math.sin(t*3+q); dot(c,x,y,3,'#fff3b0'); c.globalAlpha=1; } else butterfly(c,x,y,11+(i%3)*2,Math.sin(t*11+q),WINGS[i%6],v*.45); }
  if(s.wet>0){ c.strokeStyle=L>.6?'#eaf6ff':'#9fb6e6'; c.globalAlpha=.55*s.wet; c.lineWidth=1.5; c.beginPath(); const Q=rng(5); for(let i=0;i<W/6;i++){ const v=1.1+Q()*.5, y=((Q()+t*v)%1)*H, x=(Q()*1.1-.05)*W+y*.04; c.moveTo(x,y); c.lineTo(x-1.5,y-17); } c.stroke(); c.globalAlpha=1; }
}
