/* one world: every page is a shape of light over the same water, and the story is a journey through it */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const app=$('#app'),bar=$('#bar'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches,touch=matchMedia('(hover: none)').matches,phone=()=>innerWidth<=760||innerHeight>innerWidth;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const ico=(d,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const LG=['M205 -14C330 120 470 300 530 556','M505 -14C380 120 240 300 168 556','M80 270V12C200 110 300 205 350 300L438 542H262L350 300C400 205 520 85 650 -10'];
const LOGO=`<svg class="lg" viewBox="50 -15 620 585" aria-hidden="true">${LG.map(d=>`<path d="${d}"/>`).join('')}</svg>`;
const I={tel:'<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',me:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.6-4 3.4-6 7-6s6.4 2 7 6"/>',back:'<path d="M9 6l6 6-6 6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',ex:'<path d="M5 4.5 19 19.5M19 4.5 5 19.5"/>'};
bar.innerHTML=`<a id="back" class="ic" aria-label="رجوع">${ico(I.back)}</a><a id="mark" href="#home" aria-label="الرئيسية">${LOGO}</a><button id="me" class="ic" aria-label="خدماتي" aria-expanded="false" aria-controls="menu">${ico(I.me)}</button><nav id="menu" aria-label="خدماتي" inert><a href="${PORTAL}" target="_blank" rel="noopener">${ico(I.me)}خدماتي</a><a href="#contact">${ico(I.tel)}تواصل</a></nav>`;
/* one button; its two choices open under it and close by themselves */
const menu=on=>{const b=$('#me'),m=$('#menu');if(m.inert==!on)return;b.setAttribute('aria-expanded',on);m.inert=!on;m.classList.toggle('on',on)};
$('#me').onclick=()=>menu($('#menu').inert);$('#menu').onclick=e=>{const a=e.target.closest('a');if(!a)return;menu(false);if(a.hash==location.hash)$('#me').focus()};
addEventListener('pointerdown',e=>{if(!e.target.closest('#me,#menu'))menu(false)});addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#menu').inert){menu(false);$('#me').focus()}});addEventListener('scroll',()=>menu(false),{passive:true});
$('#menu').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.relatedTarget.closest('#me,#menu'))menu(false)});
const callBtn=`<a class="btn" href="tel:${SET.dial||TEL}">${ico(I.tel)}<bdi dir="ltr">${TEL}</bdi></a>`,link=(t,u)=>`<a class="btn" href="${u}" target="_blank" rel="noopener">${t}</a>`;
const progHref=id=>'#'+(id=='award'?'award':'p-'+id),needHref=n=>'#'+(n[2].length>1?'need-'+n[0]:'p-'+n[2][0]);
const markOf=p=>p.m?`<span class="mk" style="-webkit-mask-image:url(${asset(`marks/m-${p.m}.png`)});mask-image:url(${asset(`marks/m-${p.m}.png`)})"></span>`:ico(p.i,34);

/* ---------- the world ---------- */
const W=makeWorld($('#sky'),{phone:phone(),calm}),S=W?W.S:{};let dead=!W;const flat=()=>{dead=true;document.body.classList.add('flat')};if(dead)flat();
/* every shape: what to load, how it stands, and the box that must stay in view */
const SHAPES={
 house:{mesh:1,rest:.10,c:[-.4,1.95,0],w:13.4,pw:9.0,h:5.9,dir:[-.40,.085,1],f:36},
 palm:{mesh:1,rest:.12,c:[.25,2.75,0],w:4.6,h:6.1,dir:[.1,-.10,1],f:40},
 star:{mesh:1,rest:.10,turn:.11,c:[0,2.84,0],w:5.0,h:5.6,dir:[.2,.03,1],f:36},
 lanterns:{mesh:1,rest:.12,turn:.035,c:[0,2.95,0],w:6.4,h:6.7,dir:[0,.17,1],f:44},
 well:{mesh:1,rest:.10,fog:.022,c:[0,5,0],w:5,h:4,dir:[.5,.5,1],f:50},
 dunes:{mesh:1,high:1,rest:.10,fog:.026,c:[0,5,0],w:9,h:5,dir:[0,.2,1],f:50},
 old:{photo:11,rest:.32,c:[0,3.1,.6],w:9.4,pw:7.0,h:6.6,dir:[-.10,-.03,1],f:36},
 mosque:{photo:14,rest:.32,c:[-.2,2.4,1],w:11.4,pw:7.2,h:5.4,dir:[.10,-.03,1],f:38},
 swani:{photo:9.4,rest:.32,c:[0,3.0,.6],w:8,pw:6.4,h:6.8,dir:[-.08,-.04,1],f:36},
 logo:{glyph:x=>{x.save();x.translate(450,300);x.scale(.86,.86);x.translate(-360,-277);x.lineWidth=13;LG.forEach(d=>x.stroke(new Path2D(d)));x.restore()},w:3.6,h:3.7,y:2.75,dir:[.08,-.02,1]},
 book:{mesh:1,rest:.25,c:[0,2.15,0],w:4.7,h:3.6,dir:[.12,.05,1],f:36},
 pair:{mesh:1,rest:.10,c:[0,2.0,0],w:4.9,pw:4.5,h:4.6,dir:[.06,.05,1],f:36},
 door:{mesh:1,rest:.10,c:[0,2.4,0],w:4.9,h:5.6,dir:[.30,.05,1],f:36}
};
/* three marks are cut out of a block; in light, the writing itself must shine */
const LIT=['khebrah','islah','familyHome'],NSHAPE={study:'book',marriage:'pair',help:'door',together:'lanterns'},PSHAPE=p=>p=='science'?'book':'p-'+p;
for(const p in PROGRAMS)if(PROGRAMS[p].m&&p!='award')SHAPES['p-'+p]={w:3.3,h:4.5,y:2.75,dir:[.12,-.03,1],glyph:async(x,w,h)=>{const i=await pic(asset(`marks/${LIT.includes(PROGRAMS[p].m)?'l':'m'}-${PROGRAMS[p].m}.png`)),k=h*.96/i.height;x.drawImage(i,(w-i.width*k)/2,h*.02,i.width*k,h*.96)}};
const pic=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;fetch(u).then(r=>r.blob()).then(b=>i.src=URL.createObjectURL(b)).catch(no)});
const loads={};
let busy=0;
const need=k=>loads[k]||=(async()=>{if(!W)throw 0;busy++;const s=SHAPES[k];if(s.mesh)await W.loadMesh(k);else if(s.photo)await W.loadPhoto(k,{w:s.photo});else{  const cv=document.createElement('canvas'),w=900,h=600;cv.width=w;cv.height=h;const x=cv.getContext('2d');x.strokeStyle=x.fillStyle='#fff';x.lineCap=x.lineJoin='round';await s.glyph(x,w,h);
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#FFDDA6');g.addColorStop(.55,'#FFB24E');g.addColorStop(1,'#D8722A');x.globalCompositeOperation='source-in';x.fillStyle=g;x.fillRect(0,0,w,h);
  /* its size in the world comes from how much of the sheet it fills */
  const D=x.getImageData(0,0,w,h).data;let n=0,x0=w,x1=0,y0=h,y1=0;for(let i=0;i<w*h;i++)if(D[i*4+3]>110){n++;const a=i%w,b=i/w|0;x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
  const u=Math.min(s.w/(x1-x0),s.h/(y1-y0));s.c=[0,s.y,0];W.glyph(k,(c)=>c.drawImage(cv,w/2-(x0+x1)/2,h/2-(y0+y1)/2),{w:w*u,y:s.y,W:w,H:h,d:.22,o:{rest:1,gain:cl(n*u*u/3.2,.10,1)*(phone()?.62:.24)}})}})().catch(e=>{delete loads[k];throw e}).finally(()=>{if(W)busy--;lull=performance.now()+900});let lull=0;
const slot=k=>{const s=SHAPES[k];return{key:k,cloud:k,mesh:s.mesh?k:null,photo:s.photo?k:null,rest:s.rest,turn:calm?0:s.turn,fog:s.fog,high:s.high}};
/* a camera that keeps the shape's box inside a part of the screen: fw and fh of it, moved aside by s */
let yaw=0,yawv=0;
function fit(k,{fw=.6,fh=.6,s=[0,0],yaw:y0=0,near=1,...o}={}){const q=SHAPES[k],as=innerWidth/innerHeight,f=q.f||36,t=2*Math.tan(f*Math.PI/360),w=phone()&&q.pw||q.w,d=Math.max(q.h/t/fh,w/t/as/fw)*near,a=y0+yaw,D=V3.norm(q.dir),c=Math.cos(a),n=Math.sin(a),C=q.c||[0,q.y||2.6,0];
 return{e:[C[0]+(D[0]*c+D[2]*n)*d,Math.max(.35,C[1]+D[1]*d),C[2]+(-D[0]*n+D[2]*c)*d],c:C,f,s,o:.55,...o}}
/* page changes: the present shape lets go, its light gathers into the next */
let next=null,moving=false,ticket=0;
function to(k){if(dead)return;const me=++ticket;need(k).then(()=>{if(me!=ticket)return;if(S.C){next=k;return}start(k)}).catch(()=>{if(!S.A&&me==ticket)setTimeout(()=>cur&&me==ticket&&need(k).then(()=>to(k)).catch(flat),2500)})}
function start(k){next=null;dirty();if(!S.A||calm){S.A=slot(k);S.B=S.C=null;S.m1=S.m2=0;return}if(!S.B&&S.A.key==k)return;S.C=slot(k);S.m2=0}
const land=()=>{S.A=S.C;S.B=S.C=null;S.m1=S.m2=0;if(next)start(next)};

/* ---------- the story ---------- */
const ROADP=[[1.91,1.23,12],[3.13,1.31,8],[2.92,1.6,4],[1.01,1.69,0],[-1.16,1.94,-4],[-2.11,1.93,-8],[-1.89,2.09,-12],[-1.71,2.08,-16],[-2.03,1.93,-20],[-1.89,2.43,-24],[-.35,2.03,-28],[1.39,1.62,-31]].map(p=>[p[0]-1.39,p[1]+3.33,p[2]+31]);
const BEAC=[[.42,1.89,-1],[-1.93,2.05,-6.5],[-1.89,2.09,-12],[-1.8,1.98,-17.5],[1.39,1.62,-31]].map(p=>[p[0]-1.39,p[1]+3.33,p[2]+31]);
const along=z=>{for(let i=0;i<ROADP.length-1;i++){const a=ROADP[i],b=ROADP[i+1];if(z>=b[2]||i==ROADP.length-2){const t=cl((a[2]-z)/(a[2]-b[2]));return V3.mix(a,b,t*t*(3-2*t)*.5+t*.5)}}};
const B={veil:.86,side:[0,-1,.10,.42]};
/* shape, length of the stay (in screens), camera */
const BEATS=[
 ['dunes',2.4,k=>{const z=mix(45,9.5,k),p=along(z),q=along(z-8);return{e:[p[0]+.9*(1-k),p[1]+mix(1.5,2.1,ss(.6,1,k)),z],c:[mix(q[0],0,ss(.75,1,k)),q[1]+mix(.75,.4,k),z-8],f:phone()?62:50,s:[0,mix(.02,.1,k)],o:.4,water:0,...B,veil:.6}}],
 ['well',1.3,k=>{const a=ss(0,.42,k),d=ss(.30,1,k),r=mix(4.6,.42,a),an=mix(1.15,1.9,k);return{e:[Math.cos(an)*r,mix(mix(7.6,7.4,a),2.3,d),Math.sin(an)*r],c:[-Math.cos(an)*.62*a*(1-d*.2),mix(5.0,mix(3.3,.75,ss(.35,1,k)),a),-Math.sin(an)*.62*a*(1-d*.2)],f:mix(phone()?58:46,66,d),s:[0,mix(.06,.10,a)],o:.4,water:1,tint:1,...B,veil:mix(.7,.86,d)}}],
 ['house',.75,k=>fit('house',{fw:phone()?1:.72,fh:.62,s:[0,.10],yaw:mix(.62,.05,k),near:mix(1.0,.86,k),...B})],
 ['old',.5,k=>fit('old',{fw:phone()?1:.9,fh:.64,s:[0,.09],yaw:mix(.14,-.12,k),near:mix(1.05,.92,k),lean:.05,...B})],
 ['mosque',.6,k=>fit('mosque',{fw:phone()?1:.9,fh:.74,s:[0,.09],yaw:mix(-.16,.14,k),near:mix(1.05,.9,k),lean:.05,...B})],
 ['swani',.55,k=>fit('swani',{fw:phone()?1:.9,fh:.74,s:[0,.09],yaw:mix(.14,-.10,k),near:mix(1.05,.92,k),lean:.05,...B})],
 ['palm',.75,k=>fit('palm',{fw:phone()?1:.6,fh:phone()?.56:.60,s:[0,phone()?.13:.15],yaw:mix(-.25,.15,k),near:mix(1.05,.96,k),...B,veil:.95,side:[0,-1,.04,.34]})],
 ['lanterns',.35,k=>fit('lanterns',{fw:phone()?1.15:.8,fh:.56,s:[0,phone()?.17:.19],yaw:.2*k,...B,veil:1,side:[0,-1,.02,.25]})]];
const TR=.62,STARTS=[];{let y=0;for(const b of BEATS){STARTS.push(y);y+=b[1]+TR}BEATS.total=y-TR}
let sy=0,story=null,dropAt=0;
function beatAt(y){let i=BEATS.length-1;while(i&&y<STARTS[i])i--;const h=BEATS[i][1],l=y-STARTS[i];return{i,k:cl(l/h),m:i<BEATS.length-1?cl((l-h)/TR):0}}
const camAt=y=>{const{i,k,m}=beatAt(y),a=BEATS[i][2](k);if(!m)return a;const b=BEATS[i+1][2](0),t=ss(0,1,m),L=(p,q)=>p+(q-p)*t;return{e:V3.mix(a.e,b.e,t),c:V3.mix(a.c,b.c,t),f:L(a.f,b.f),s:[L(a.s[0],b.s[0]),L(a.s[1],b.s[1])],o:.5,water:L(a.water??1,b.water??1),mir:L(a.mir??1,b.mir??1),tint:L(a.tint??0,b.tint??0),veil:L(a.veil,b.veil),side:B.side,lean:.06}};
const CAPS=[[0,.0,.13,'t0','<h1 class="big">حكايتنا</h1><small>في القرن الثاني عشر الهجري</small><i class="hint"></i>'],
 [1,.0,1,'',`<b class="big">${SIGNS[0][0]}</b><p>${SIGNS[0][2]}</p>`],[2,0,4,'',`<b class="big">${SIGNS[1][0]}</b><p>${SIGNS[1][2]}</p>`],[4,0,1,'',`<b class="big">${SIGNS[2][0]}</b><p>${SIGNS[2][2]}</p>`],[5,0,1,'',`<b class="big">${SIGNS[3][0]}</b><p>${SIGNS[3][2]}</p>`],
 [6,0,1,'',`<small>${ADVICE[0]}</small><b class="big long3">${ADVICE.slice(1).map(t=>`<i>${t}</i>`).join(' ')}</b>`],[7,0,9,'',`<h2>${CLOSE}</h2><div class="btns"><a class="btn" href="#programs">البرامج</a><button class="btn q" id="full">اقرأ الحكاية</button></div>`]];
/* where on the journey each line shows, in screens from its start */
const span=(b,a,z)=>[STARTS[b]+BEATS[b][1]*a-(b?.18:9),z==4?STARTS[3]+BEATS[3][1]+.12:z==9?99:STARTS[b]+BEATS[b][1]*z+.12];
const unit=()=>{const l=$('.long');return l?l.offsetHeight/(BEATS.total+1):innerHeight};
function storyStep(dt){const y=scrollY/unit(),cap=2.4*dt+Math.abs(y-sy)*(1-Math.exp(-dt*5));sy=calm?y:sy+Math.sign(y-sy)*Math.min(Math.abs(y-sy),cap);sy=cl(sy,0,BEATS.total);
 const ready=k=>dead||W.clouds[k];/* never travel past what has arrived */{const b=beatAt(sy).i;if(b<BEATS.length-1&&ready(BEATS[b][0])&&!ready(BEATS[b+1][0]))sy=Math.min(sy,STARTS[b]+BEATS[b][1])}
 let{i,m}=beatAt(sy);
 if(!dead&&!S.C&&S.A){const a=BEATS[i][0],b=BEATS[i+1]&&ready(BEATS[i+1][0])?BEATS[i+1][0]:null;if(ready(a)){if(S.A.key!=a)S.A=S.B&&S.B.key==a?S.B:slot(a);if(m&&b){if(!S.B||S.B.key!=b)S.B=slot(b);S.m1=m}else{S.m1=0;if(S.B&&S.B.key!=b)S.B=null}}}
 story.caps.forEach((c,j)=>{const[a,z]=story.spans[j],o=calm?+(sy>=a&&sy<=z):ss(a-.14,a+.12,sy)*(1-ss(z-.12,z+.14,sy));if(c._o==o)return;c._o=o;c.style.opacity=o;c.style.visibility=o>.01||j==story.caps.length-1?'visible':'hidden';c.classList.toggle('off',o<.6);c.style.transform=`translateY(${(sy<(a+z)/2?1:-1)*(1-o)*22}px)`});
 const on=1-ss(STARTS[1]-TR,STARTS[1]-TR*.72,sy);story.stops.forEach((s,j)=>{const p=!dead&&on>0?W.project(V3.add(BEAC[j],[0,.95,0])):null,q=p&&W.project(BEAC[j]),d=p?p[2]:0,o=p?on*ss(1.6,3.2,d)*(1-ss(7.6,10.5,d))*ss(.13,.18,sy/BEATS[0][1]):0;s.style.opacity=o;if(o>0){s.style.setProperty('--h',Math.max(0,q[1]-p[1])+'px');const e=s.firstChild.offsetWidth/2+14,x=cl(p[0],e,innerWidth-e);s.firstChild.style.transform=`translateX(${x-p[0]}px)`;s.style.transform=`translate(${p[0]}px,${p[1]}px)`}})}
const reach=el=>el.addEventListener('focusin',e=>{if(e.target.closest('.btns')&&BEATS.total-sy>.3)scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})});

/* ---------- pages ---------- */
/* beside the text on a computer, above it on a phone. up: how much of a phone's height the words take */
const aside=(k,o={})=>()=>{const up=share,top=66/innerHeight,av=1-up-top;return phone()?fit(k,{fw:.92,fh:av*.92,s:[0,up+av/2-.5],mir:SHAPES[k].mesh?.6:.22,veil:1,side:[0,-1,.5-up-.14,.5-up+.01],...o}):fit(k,{fw:.44,fh:.72,s:[-.21,.02],veil:.75,side:[1,0,-.02,.42],...o})};
const over=(k,o={})=>()=>fit(k,{fw:phone()?1.1:.7,fh:phone()?.50:.56,s:[0,phone()?.16:.15],veil:.95,side:[0,-1,.06,.34],...o});
let view=null,cyc=0,hold=false;
let share=.5;const measure=()=>{const c=$('.side .col',app);if(c)share=cl((innerHeight-c.offsetTop+14)/innerHeight,.3,.74)};addEventListener('resize',()=>{measure();dirty()});
const V={
 home(){let i=0,at=0;const S0=['house','palm','star','lanterns'];
  app.innerHTML=`<section class="page home"><h1 class="nm">${LOGO}<span>عائلة الراجحي</span></h1><nav aria-label="الأقسام">${HOME.map(([k,t])=>`<a href="#${k}">${t}</a>`).join('')}</nav></section>`;
  const L=$$('nav a',app),show=n=>{i=n;at=0;L.forEach((a,j)=>a.classList.toggle('on',i==j));to(S0[i])};
  L.forEach((a,j)=>{a.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse'){hold=true;if(i!=j||!lit)show(j)}});a.addEventListener('pointerleave',()=>{hold=false;at=0});a.addEventListener('focus',()=>{if(a.matches(':focus-visible')){hold=true;show(j)}});a.addEventListener('blur',()=>hold=false)});
  let lit=false;hold=false;const intro=W&&!S.A&&!calm;if(intro){L[0].classList.add('on');need('logo').then(()=>{if(cur=='home'&&!S.A)start('logo')}).catch(()=>{});Promise.all([need('house'),new Promise(r=>setTimeout(r,2300))]).then(()=>{if(cur=='home'&&!lit){lit=true;show(0)}}).catch(()=>{lit=true;to('house')})}else{lit=true;show(0)}
  view={get key(){return S.A&&S.A.key=='logo'&&!S.C?'logo':S0[i]},cam(){const k=S0[i],t=S.t;if(S.A&&S.A.key=='logo'&&!S.C)return fit('logo',{fw:.5,fh:.36,s:[0,.03]});return fit(k,{fw:phone()?1.0:.62,fh:phone()?.50:k=='house'||k=='palm'?.57:k=='star'?.60:.56,s:[0,phone()?.02:.03],yaw:Math.sin(t*.07)*.16,veil:.97,side:[0,-1,.12,.42]})},
   tick(dt){if(dead||!lit||hold||calm||S.C||document.hidden)return;at+=dt;if(at>6.5&&W.clouds[S0[(i+1)%4]])show((i+1)%4)}};
 },
 story(){
  app.innerHTML=`<section class="long" style="height:${(BEATS.total+1)*100}vh"><div class="pin">${ROAD.map(r=>`<b class="stop"><span>${r}</span></b>`).join('')}${CAPS.map(c=>`<div class="cap ${c[3]}">${c[4]}</div>`).join('')}</div></section>`;
  story={caps:$$('.cap',app),stops:$$('.stop',app),spans:CAPS.map(c=>span(c[0],c[1],c[2]))};reach(app.firstChild);$('#full').onclick=e=>reader(e.currentTarget);
  view={cam:()=>camAt(sy),tick(dt){storyStep(dt);/* water drops falling in the well */const b=beatAt(sy);if(!dead&&!calm&&b.i==1&&b.k>.35&&S.t>dropAt){dropAt=S.t+1.1;W.ring((Math.sin(S.t*7)*.3),(Math.cos(S.t*5)*.3),.35)}},story:1};
 },
 programs(){app.innerHTML=`<section class="page side"><div class="col in"><h1>ماذا تحتاج؟</h1><nav class="six">${NEEDS.map(n=>`<a href="${needHref(n)}">${ico(n[3],28)}<b style="font-weight:300">${n[1]}</b></a>`).join('')}</nav></div></section>`;to('palm');view={key:'palm',cam:aside('palm',{yaw:.1})}},
 need(k){const n=NEEDS.find(x=>x[0]==k);app.innerHTML=`<section class="page side"><div class="col in"><h1>${n[1]}</h1><nav class="two">${n[2].map(id=>`<a href="${progHref(id)}">${markOf(PROGRAMS[id])}<b style="font-weight:300">${PROGRAMS[id].n}</b></a>`).join('')}</nav></div></section>`;to(NSHAPE[k]);view={key:NSHAPE[k],cam:aside(NSHAPE[k])}},
 p(id){const p=PROGRAMS[id];app.innerHTML=`<section class="page side"><div class="col in"><h1>${p.n}</h1><p>${p.s}</p><ul>${p.l.map(x=>`<li>${x}</li>`).join('')}</ul>${p.b?link(...p.b):callBtn}</div></section>`;to(PSHAPE(id));view={key:PSHAPE(id),cam:aside(PSHAPE(id))}},
 award(){app.innerHTML=`<section class="page side"><div class="col in"><h1>جائزة الراجحي</h1><div class="five" role="group" aria-label="فروع الجائزة">${AWARD.map(([t])=>`<button aria-pressed="false">${t}</button>`).join('')}</div><div class="go-b"></div></div></section>`;
  const L=$$('.five button');let now=-1,ang=0,go=0,pulse=0;const pick=i=>{if(i!=now&&now>=0){go+=(i-now)*1.2566;pulse=1}now=i;L.forEach((l,j)=>{l.classList.toggle('on',i==j);l.setAttribute('aria-pressed',i==j)});$('.go-b').innerHTML=AWARD[i][1]?link('ترشّح',AWARD[i][1]):callBtn;dirty()};L.forEach((l,i)=>l.onclick=()=>pick(i));pick(0);
  to('star');view={key:'star',cam:aside('star'),tick(dt){ang+=(go-ang)*(calm?1:1-Math.exp(-dt*2.2));pulse*=Math.exp(-dt*1.7);for(const s of[S.A,S.C])if(s&&s.key=='star'){s.ang=ang;s.pulse=calm?0:pulse}}}},
 gatherings(){app.innerHTML=`<section class="page under"><div class="col in"><h1>نلتقي</h1>${link('الصور',FLICKR)}</div></section>`;to('lanterns');view={key:'lanterns',cam:over('lanterns')}},
 contact(){app.innerHTML=`<section class="page side"><div class="col in"><h1>نسعد بكم</h1>${callBtn}<div class="rowi"><a class="ic" href="mailto:${MAIL}" aria-label="${MAIL}">${ico(I.mail)}</a><a class="ic" href="${X}" target="_blank" rel="noopener" aria-label="إكس">${ico(I.ex)}</a></div><p class="ad">${ADDRESS}${PRIVACY?`<br><a href="${PRIVACY}" target="_blank" rel="noopener">سياسة الخصوصية</a>`:''}</p></div></section>`;to('logo');view={key:'logo',cam:aside('logo')}}
};
/* moving between pages: back returns to the same place */
const UP={need:'programs',p:'programs'},at={};let trail=[],cur='',fresh=false;history.scrollRestoration='manual';
addEventListener('scroll',()=>{if(cur){at[cur]=scrollY;if(cur=='story')try{sessionStorage.setItem('story',scrollY)}catch{}}dirty()},{passive:true});
function show(){
 let h=location.hash.slice(1)||'home';const ok=s=>{const[a,...r]=s.split('-'),k=r.join('-');return Object.hasOwn(V,a)&&(a=='need'?NEEDS.some(n=>n[0]==k&&n[2].length>1):a=='p'?Object.hasOwn(PROGRAMS,k)&&!!PROGRAMS[k].s:!k)};if(!ok(h))h='home';if(h==cur)return;
 const[name,...r]=h.split('-');cur='';document.body.classList.toggle('play',name=='home'&&!trail.length&&!calm&&!!W);document.body.dataset.v=name;bar.classList.remove('up');yaw=yawv=0;closeRead&&closeRead();menu(false);
 cur=h;if(fresh){trail=[];fresh=false}const first=!trail.length,i=trail.indexOf(h),back=i>=0;if(back)trail.length=i;trail.push(h);let top=back?at[h]||0:0;if(first&&name=='story')try{top=+sessionStorage.getItem('story')||0}catch{}V[name](r.join('-'));measure();scrollTo({top,behavior:'instant'});
 if(name=='story'){sy=cl(scrollY/unit(),0,BEATS.total);storyStep(0);const b=beatAt(sy),k=BEATS[b.m>.5?b.i+1:b.i][0];to(k);/* the rest of the way, nearest first */if(!dead)(async()=>{for(const q of[...BEATS.slice(b.i),...BEATS.slice(0,b.i)])await need(q[0]).catch(()=>{})})()}
 $('#back').href='#'+(trail[trail.length-2]||UP[name]||'home');
 if(trail.length>1){const t=$('h1',app);if(t){t.tabIndex=-1;t.focus({preventScroll:true})}}dirty();
}
/* a page opened directly: back goes up to its parent, in place, so the browser's own back never circles */
$('#back').onclick=e=>{e.preventDefault();if(trail.length>1)history.back();else{fresh=true;location.replace($('#back').getAttribute('href'))}};
addEventListener('hashchange',show);
/* the family's own text, opened over the world; browser back closes it */
let closeRead=null,rest=0;
function reader(from){
 const v=document.createElement('div');v.className='read';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','حكايتنا');
 v.innerHTML=`<button class="ic" aria-label="إغلاق">${ico(I.x)}</button><article tabindex="0"><h2>حكايتنا</h2>${FULL.map(t=>`<p>${t}</p>`).join('')}</article>`;
 const x=$('button',v),art=$('article',v),kill=()=>{closeRead=null;v.remove();document.documentElement.classList.remove('still');removeEventListener('keydown',key);removeEventListener('popstate',pop)},pop=()=>{kill();from.isConnected&&from.focus({preventScroll:true})},
  key=e=>{if(e.key=='Escape')history.back();if(e.key=='Tab'){e.preventDefault();(document.activeElement==x?art:x).focus()}};
 closeRead=kill;rest=performance.now()+900;history.pushState({read:1},'');x.onclick=()=>history.back();addEventListener('keydown',key);addEventListener('popstate',pop);document.documentElement.classList.add('still');document.body.append(v);art.focus({preventScroll:true});v.scrollTop=0}
/* the bar steps back while reading on */
{let last=0;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-last)>6){bar.classList.toggle('up',y>last&&y>80);last=y}},{passive:true})}

/* ---------- touch: the view leans to the pointer, turns when dragged, and the water answers a tap ---------- */
let d_=null;if(W){let d=null;
 addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){S.pt_=[e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2];S.ptr[0]=S.pt_[0];S.ptr[1]=S.pt_[1];S.ptr[2]=1}if(d){const x=e.clientX-d.x;d.x=e.clientX;d.m+=Math.abs(x);if(d.m>6&&!(view&&view.story)){yawv=-x*.0052;yaw+=yawv}}},{passive:true});
 addEventListener('pointerdown',e=>{if(e.target.closest('a,button,article'))return;d_=d={x:e.clientX,m:0}});
 const end=e=>{if(d&&d.m<=6&&e.type=='pointerup')W.drop(e.clientX/innerWidth,e.clientY/innerHeight,.6);d_=d=null;if(e.pointerType!='mouse')S.ptr[2]=0};addEventListener('pointerup',end);addEventListener('pointercancel',end);document.addEventListener('pointerleave',()=>S.ptr[2]=0)}

/* ---------- time ---------- */
let awake=0;const dirty=()=>awake=performance.now()+400;
/* the view: held where it is until the shape it belongs to has come, and until the last one has begun to go */
let aim=null;
function look(){
 const w=view.cam();if(!w)return aim;const h=$('#sky').clientHeight||innerHeight,q=innerHeight/h,k=view.story?null:view.key,here=s=>s&&(k?s.key==k:BEATS[beatAt(sy).i][0]==s.key);
 const v=w.side&&w.side[1]==-1?{veil:w.veil,side:[0,-1,(.5+w.side[2])*q-.5,(.5+w.side[3])*q-.5]}:{veil:w.veil,side:w.side};
 const ok=!S.A||here(S.C)&&S.m2>.30||!S.C&&(here(S.A)||here(S.B));
 if(ok||!aim){const f=2*Math.atan(Math.tan(w.f*Math.PI/360)/q)*180/Math.PI;aim={lean:.06,...w,...v,f,s:[w.s[0],w.s[1]*q+(1-q)/2]}}else aim={...aim,...v,s:[w.s[0],w.s[1]*q+(1-q)/2]};return aim}
function step(dt){
 if(view.tick)view.tick(dt);if(dead)return;
 if(S.C){S.m2+=dt/(next?1.1:2.9);if(S.m2>=1)land()}
 if(!d_)yaw*=Math.exp(-dt*.35);if(!d_){yaw+=yawv*dt*20;yawv*=Math.exp(-dt*3)}
 const p=S.pt_||[0,0];S.pt=S.pt.map((v,i)=>v+(p[i]-v)*(1-Math.exp(-dt*2.5)));S.fade=Math.min(1,S.fade+dt/1.4);S.lag=calm?1e3:view.story?7:S.C?1.8:2.4;const l=look();S.want=()=>l}
let lastT=0,slow=0,seen=0,ups=0;
function loop(t){requestAnimationFrame(loop);if(calm&&t>awake&&(dead||S.fade>=1))return;const raw=t-lastT,dt=lastT?Math.min(.05,raw/1000):.016;lastT=t;if(!view)return;step(dt);if(dead||closeRead&&t>rest)return;W.frame(dt);
 /* a slower device gets a lighter picture, in small steps, and a sharper one again when it can. Thirty frames a second is fine: phones do that to save power */
 if(busy||t<lull||raw>200){seen=slow=0;return}seen++;slow+=raw;if(seen>=50){const a=slow/seen,low=phone()?.95:.7;if(a>40&&W.scale>low)W.setScale(Math.max(.85,low/W.scale));else if(a<19&&W.scale<W.best&&ups<3){ups++;W.setScale(1.15)}seen=slow=0}}
/* the phone may take the graphics back: show the still picture, then start again once */
if(W){const c=$('#sky');c.addEventListener('webglcontextlost',e=>{e.preventDefault();flat()});c.addEventListener('webglcontextrestored',()=>{try{const n=+sessionStorage.getItem('again')||0;if(n>2)return;sessionStorage.setItem('again',n+1)}catch{return}location.reload()})}
requestAnimationFrame(loop);show();
if(W){
 /* the other shapes arrive quietly once the first has */
 need('house').then(async()=>{await new Promise(r=>setTimeout(r,3500));for(const k of['palm','star','lanterns','logo','dunes','well'])await need(k).catch(()=>{})}).catch(()=>{});
 document.fonts&&document.fonts.ready.then(dirty)}
