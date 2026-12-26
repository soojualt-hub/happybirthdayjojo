const $=i=>document.getElementById(i);
$('c').innerHTML=[130,180,230].map(x=>`<rect x="${x-8}" y="72" width="16" height="70" rx="5" fill="#c0262c"/><path class="flame" d="M${x} 28c22 27 13 43 0 43s-22-16 0-43" fill="#ffc21c"/><path class="smoke" d="M${x} 68q-14-14 0-27t0-27" stroke="#eee" stroke-width="4" fill="none"/>`).join('');
let done=false,stream,ctx;
function blowOut(){if(done)return;done=true;
 if(stream)stream.getTracks().forEach(t=>t.stop());if(ctx)ctx.close();
 $('cake').classList.add('out');$('blow').textContent='Yay!';$('hint').textContent='Make a wish…';
 setTimeout(()=>{$('land').classList.add('gone');document.querySelector('section').classList.add('pop');scrollTo(0,0)},2600)}
$('cake').onclick=blowOut;
$('cake').onkeydown=e=>{if(e.key==='Enter'||e.key===' ')blowOut()};
$('x').onclick=()=>$('ask').hidden=true;
$('yes').onclick=async()=>{$('ask').hidden=true;
 try{ctx=new (window.AudioContext||window.webkitAudioContext)();
  ctx.resume(); // must start during the tap, or iPhones keep it silent
  stream=await navigator.mediaDevices.getUserMedia({audio:{noiseSuppression:false,echoCancellation:false,autoGainControl:false}});
  if(done){stream.getTracks().forEach(t=>t.stop());return}
  await ctx.resume();const a=ctx.createAnalyser();a.fftSize=2048;ctx.createMediaStreamSource(stream).connect(a);
  const d=new Float32Array(a.fftSize);let floor=1,held=0,start=0,last=0;
  $('hint').textContent='Getting the mic ready…';
  requestAnimationFrame(function listen(now){if(done)return;a.getFloatTimeDomainData(d);
   const v=Math.sqrt(d.reduce((s,y)=>s+y*y,0)/d.length);
   start=start||now;const dt=Math.min(now-(last||now),50);last=now;
   if(now-start<600){floor=Math.min(floor,v)} // learn how quiet the room is
   else{const need=Math.max(.035,Math.min(floor,.04)*3);
    held=Math.max(0,held+(v>need?dt:-dt/2));
    const level=Math.min(10,Math.round(v/need*7));
    $('hint').textContent='Blow now! '+'●'.repeat(level)+'○'.repeat(10-level);
    $('c').style.opacity=1-Math.min(.5,held/400);
    if(held>200){$('c').style.opacity=1;blowOut();return}}
   requestAnimationFrame(listen)});
 }catch(e){$('hint').textContent='Mic is blocked here. Allow it in your browser, or tap the cake.'}};
// fade each page in and out with scrolling
const pages=document.querySelectorAll('main>section');
function fade(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 pages.forEach(p=>{const r=p.getBoundingClientRect(),seen=Math.min(r.bottom,innerHeight)-Math.max(r.top,0);
  p.style.opacity=Math.max(0,Math.min(1,(seen/Math.min(r.height,innerHeight)-.1)*1.3))})}
addEventListener('scroll',fade,{passive:true});addEventListener('resize',fade);fade();
// random glowing stars behind the portrait, one per grid cell so they spread out
for(let i=0;i<35;i++){const s=document.createElement('span');s.className='star';s.textContent='★';s.setAttribute('aria-hidden','true');
 s.style.cssText=`left:${(i%5+Math.random())*19}%;top:${(Math.floor(i/5)+Math.random())*13.5}%;font-size:${.6+Math.random()*1.4}rem;animation-duration:${1+Math.random()*2}s;animation-delay:-${Math.random()*3}s`;
 document.querySelector('section').prepend(s)}
// watercolor-style sunflower vine, heaviest at the top right
let seed=7;const rnd=(a,b)=>a+(seed=seed*16807%2147483647)/2147483647*(b-a);
const grad=(id,a,b,c)=>`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" r="100"><stop offset=".3" stop-color="${a}"/><stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${grad('pb','#b9610a','#e8920f','#f7c23a')}${grad('pf','#e07c0c','#fbbd1c','#ffe25c')}</defs></svg>`);
// flowers are drawn at radius 100, then scaled
const petals=(n,r,fill,off)=>Array.from({length:n},(_,i)=>{const l=r*rnd(.86,1.08),w=r*rnd(.12,.16),b=rnd(-7,7);
 return `<path transform="rotate(${i*360/n+off+rnd(-4,4)})" d="M0-20C${-w*1.5} ${-l*.5} ${-w+b} ${-l*.85} ${b} ${-l}C${w+b} ${-l*.85} ${w*1.5} ${-l*.5} 0-20" fill="url(#${fill})" stroke="#c87a0a" stroke-width="1.2"/>`}).join('');
const flower=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/100}) rotate(${rnd(0,360)})">${petals(18,100,'pb',10)}${petals(19,88,'pf',0)}<circle r="40" fill="#8a4a16"/><circle r="30" fill="none" stroke="#5a2c0c" stroke-width="13" stroke-dasharray="3 5"/><circle r="17" fill="#6b350f"/></g>`;
const leaf=(x,y,a,l,c)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${l/100})"><path d="M0 0C20-34 62-34 100 0C62 34 20 34 0 0" fill="${c}" opacity=".93"/><path d="M4 0H90M28 0L48-17M52 0L70-13M28 0L48 17M52 0L70 13" stroke="#3f6b60" stroke-width="2" fill="none" opacity=".6"/></g>`;
const greens=['#6f9c7e','#87ab8d','#6d94a3','#94b4bd','#54836b'];
const vine=document.querySelector('.vine');
// realistic sunflowers: each design is built once (radius 100), then reused
const real=(()=>{const r=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
 const shade=(id,stops)=>`<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0">${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 let defs=shade('r0',['#8a4300','#d98200','#f2ab05'])+shade('r1',['#b85c00','#f7a800','#ffd21f'])+shade('r2',['#c96a00','#ffbc08','#ffe14a'])
  +`<radialGradient id="rd"><stop offset="0" stop-color="#3b3208"/><stop offset=".55" stop-color="#2a1404"/><stop offset=".85" stop-color="#6b3208"/><stop offset="1" stop-color="#2d1403"/></radialGradient><radialGradient id="rs"><stop offset=".55" stop-color="#3a1500" stop-opacity=".75"/><stop offset="1" stop-color="#3a1500" stop-opacity="0"/></radialGradient>`;
 // one ring of uneven, creased petals
 const ring=(n,len,wid,fill,off)=>{let o='';for(let i=0;i<n;i++){const l=len*r(.86,1.08),w=wid*r(.8,1.2),b=r(-9,9);
   o+=`<g transform="rotate(${i*360/n+off+r(-5,5)})"><path d="M-6-30C${-w} ${-l*.45} ${-w*.85+b/2} ${-l*.8} ${b} ${-l}C${w*.7+b/2} ${-l*.83} ${w} ${-l*.5} 6-30Z" fill="url(#${fill})" stroke="#b56a00" stroke-width=".6"/><path d="M0-36Q${b*.2-3} ${-l*.62} ${b*.85} ${-l*.91}" fill="none" stroke="#b86500" stroke-width="1.3" opacity=".55"/><path d="M4-40Q${w*.55} ${-l*.6} ${b+1} ${-l*.88}" fill="none" stroke="#fff0a0" stroke-width="1" opacity=".5"/></g>`}
  return o};
 // seeds in the same spiral a real sunflower grows
 const seeds=()=>{let o='';for(let i=1;i<300;i++){const d=2.45*Math.sqrt(i),a=i*2.39996,x=(d*Math.cos(a)).toFixed(1),y=(d*Math.sin(a)).toFixed(1),out=d/42.5;
   const c=out<.35?pick(['#5c5414','#453b0c','#2e2606']):out<.72?pick(['#4a2306','#2b1303','#5d2d08']):out<.9?pick(['#d98a0b','#b96a06','#8a4a0a']):pick(['#4e2304','#2f1502']);
   o+=`<circle cx="${x}" cy="${y}" r="${(1.2+out*1.3).toFixed(1)}" fill="${c}"/>`}
  return o};
 for(let v=0;v<3;v++){const bracts=ring(17,108,13,'rg',v*9);
  defs+=`<g id="bloom${v}">${bracts}${ring(21,101,15,'r0',v*7)}${ring(19,95,16,'r1',9+v*11)}${ring(17,79,14,'r2',v*5)}<circle r="56" fill="url(#rs)"/><circle r="43" fill="url(#rd)"/>${seeds()}</g>`}
 defs+=shade('rg',['#2f5a22','#5d8c34','#86ad4a']);
 document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`);
 // tilt squashes the head a little, so the flowers don't all face straight ahead
 return(x,y,rad,v=0,lean=0,tilt=1)=>`<g transform="translate(${x} ${y}) rotate(${lean}) scale(${rad/100} ${rad*tilt/100})"><use href="#bloom${v%3}"/></g>`})();
// L-shaped sunflower vine: down the right side and along the bottom
const heart='M0 0C-4-20 8-40 26-38L30-46L40-36L54-40L58-28L74-28L74-16L100 0L74 16L74 28L58 28L54 40L40 36L30 46L26 38C8 40-4 20 0 0Z';
const vineLeaf=(x,y,a,l,c)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${l/100})"><path d="M-22 0H4" stroke="#6f9440" stroke-width="5" fill="none"/><path d="${heart}" fill="${c}"/><path d="M2 0H88M22 0L46-26M22 0L46 26M44 0L66-20M44 0L66 20" stroke="#b9d58f" stroke-width="2" fill="none" opacity=".7"/></g>`;
const leafGreens=['#3f7a35','#5b9a3f','#73ad4a','#346b33'];
function drawVine(){seed=11;const w=vine.clientWidth,h=vine.clientHeight,u=Math.min(w,h,800)/400;
 vine.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const line=(d,t)=>`<path d="${d}" fill="none" stroke="#739a45" stroke-width="${t*u}" stroke-linecap="round"/>`;
 // a thin curl; side is 1 or -1, a is the direction it grows
 const curl=(x,y,a,k,side)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${k*u} ${k*u*side})" d="M0 0C22-2 34-30 52-26S64-6 52-4S42-18 52-17" fill="none" stroke="#739a45" stroke-width="${1.3/k}" stroke-linecap="round"/>`;
 const x=w-34*u,y=h-34*u;
 const right=`M${x+6*u} ${-10*u}C${x-22*u} ${h*.2} ${x+26*u} ${h*.32} ${x} ${h*.5}S${x-26*u} ${h*.78} ${x-8*u} ${h+10*u}`;
 const bottom=`M${x-8*u} ${y}C${w*.7} ${y+24*u} ${w*.55} ${y-24*u} ${w*.4} ${y}S${w*.14} ${y+22*u} ${-10*u} ${y-10*u}`;
 const top=`M${x} ${40*u}C${x-50*u} ${-6*u} ${w*.6} ${36*u} ${w*.42} ${8*u}`;
 vine.innerHTML=line(right,4.5)+line(bottom,2.6)+line(top,2);
 const [pr,pb,pt]=vine.querySelectorAll('path');
 let stems=line(`M${x-12*u} ${-10*u}C${x+24*u} ${h*.22} ${x-22*u} ${h*.4} ${x+10*u} ${h*.58}S${x+4*u} ${h*.85} ${x-20*u} ${h+10*u}`,2.2)
  +line(`M${x-16*u} ${y-6*u}C${w*.66} ${y-22*u} ${w*.52} ${y+22*u} ${w*.34} ${y-4*u}S${w*.12} ${y-26*u} ${w*.04} ${y}`,1.4),lv='',tw='';
 const along=(path,gap,size)=>{const len=path.getTotalLength();
  for(let s=gap*u/2,i=0;s<len;s+=gap*u,i++){const p=path.getPointAtLength(s),q=path.getPointAtLength(Math.min(len,s+3)),
    a=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI,side=i%2?1:-1;
   lv+=vineLeaf(p.x+rnd(-4,4)*u,p.y+rnd(-4,4)*u,a+side*rnd(55,105),size*rnd(.75,1.15)*u,leafGreens[Math.floor(rnd(0,4))]);
   if(i%2)tw+=curl(p.x,p.y,a-side*rnd(50,100),rnd(.6,1),-side)}};
 along(pr,27,40);along(pb,31,29);along(pt,34,24);
 // [x, y, flower radius]: clustered down the right side and in the corner
 const blooms=[[x-12*u,h*.13,42*u],[x-22*u,h*.13+60*u,35*u],[x-30*u,h*.57,39*u],[x-70*u,y-52*u,36*u],[x-12*u,y-6*u,31*u]];
 let fl='';
 blooms.forEach(([bx,by,r],n)=>{for(let i=0;i<3;i++)lv+=vineLeaf(bx,by,i*120+rnd(-30,70),r*rnd(1.35,1.7),leafGreens[Math.floor(rnd(0,4))]);
  fl+=real(bx,by,r*1.08,n,[-25,35,-40,12,50][n],[.9,.82,.78,.95,.86][n])});
 vine.innerHTML+=stems+tw+lv+fl}
drawVine();addEventListener('resize',drawVine);
// sunflowers falling on the second page
for(let i=0;i<12;i++){const k=rnd(20,44);
 vine.insertAdjacentHTML('beforebegin',`<svg class="fall" viewBox="-110 -110 220 220" aria-hidden="true" style="left:${(i%6+rnd(0,.8))*16}%;width:${k}px;animation-duration:${rnd(7,13)}s;animation-delay:-${rnd(0,13)}s">${real(0,0,100,i)}</svg>`)}
// sunflowers falling behind the cake
for(let i=0;i<16;i++){const s=rnd(24,58);
 $('land').insertAdjacentHTML('afterbegin',`<svg class="fall" viewBox="-110 -110 220 220" aria-hidden="true" style="left:${(i%8+rnd(0,.8))*12.5}%;width:${s}px;animation-duration:${rnd(6,12)}s;animation-delay:-${rnd(0,12)}s">${flower(0,0,100)}</svg>`)}// ---- letters page: falling envelopes ----
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const letters=typeof LETTERS==='undefined'?[]:LETTERS;
// cream card with a navy ribbon border and bow, sender's name at the bottom
function envelope(name){const n=String(name).toUpperCase(),fit=n.length>18?' textLength="230" lengthAdjust="spacingAndGlyphs"':'';
 return `<svg viewBox="0 0 320 230" aria-hidden="true"><rect width="320" height="230" fill="#fdfcf8"/>
 <g fill="none" stroke="#1b2a66" stroke-linecap="round" stroke-linejoin="round">
 <path stroke-width="4" d="M160 34C118 36 90 27 38 32Q16 31 17 55C21 98 13 137 19 184Q18 208 44 204C100 199 134 211 182 205S250 202 282 205Q306 206 302 181C298 137 307 98 301 52Q302 29 278 33C232 37 204 29 160 34"/>
 <path stroke-width="3.5" d="M160 34C143 14 122 16 126 28S148 37 160 34C174 13 197 15 194 28S172 38 160 34M159 36Q157 55 141 65M162 36Q164 54 178 66"/></g>
 <circle cx="160" cy="34" r="4.5" fill="#1b2a66"/>
 <text x="160" y="182" text-anchor="middle" fill="#1b2a66" font-family="'EB Garamond',serif" font-size="18" letter-spacing="2"${fit}>${esc(n)}</text></svg>`}
const drops=$('drops');
const random=(a,b)=>a+Math.random()*(b-a);
// a shuffled "deck": every item comes out once, in random order, before any repeats
function deck(items){let pile=[];return()=>{
 if(!pile.length){pile=items.slice();
  for(let i=pile.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pile[i],pile[j]]=[pile[j],pile[i]]}}
 return pile.pop()}}
const nextLetter=deck(letters);
let nextLane,lanes,size;
// one envelope falling once; when it lands, a new one takes its place
function drop(start=0){const l=nextLetter(),b=document.createElement('button'),time=random(9,14);
 b.className='env';b.setAttribute('aria-label','Open letter from '+l.from);b.innerHTML=envelope(l.from);
 b.style.cssText=`left:${(nextLane()+random(.4,.6))*100/lanes}%;width:${size*random(.85,1)}px;animation-duration:${time}s;animation-delay:-${start*time}s;--spin:${Math.random()<.5?-360:360}deg`;
 b.onclick=()=>unlocked?openLetter(l,b):askPin(l,b);
 b.onanimationend=()=>{b.remove();drop()};
 drops.append(b)}
function dropMail(){drops.innerHTML='';if(!letters.length)return;
 const w=innerWidth;lanes=Math.max(2,Math.min(5,Math.floor(w/200)));size=Math.min(190,w/lanes-14);
 nextLane=deck([...Array(lanes).keys()]);
 // without motion, show each letter only once
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){letters.forEach(()=>drop());return}
 const count=lanes*2;
 for(let i=0;i<count;i++)drop((i+Math.random())/count)}
// open a letter: background fades to black, then the letter fades in
const reader=$('reader');let opener,closing;
function postage(name){const from=esc(name);
 return `<rect width="260" height="150" fill="#f4efdf"/>
 <rect x="204" y="12" width="44" height="52" fill="#2f4f8f" stroke="#fff" stroke-width="4" stroke-dasharray="4 3"/>
 <g transform="translate(226 38) scale(.17)">${flower(0,0,100)}</g>
 <g fill="none" stroke="#333" stroke-width="1.5" opacity=".65"><circle cx="170" cy="36" r="24"/><path d="M188 26q12-6 24 0t24 0t20 0M190 36q12-6 24 0t24 0t18 0M188 46q12-6 24 0t24 0t20 0"/></g>
 <g fill="#333" opacity=".8" font-family="Quicksand,sans-serif" font-weight="700" font-size="9" text-anchor="middle"><text x="170" y="34">HAPPY</text><text x="170" y="45">18TH</text></g>
 <g fill="#2b3f9e" font-family="'Dancing Script',cursive"><text x="14" y="28" font-size="13"${name.length>14?' textLength="125" lengthAdjust="spacingAndGlyphs"':''}>${from}</text>
 <text x="70" y="96" font-size="24">To JoJo</text><text x="88" y="125" font-size="17">Birthday Girl</text></g>`}
function openLetter(l,from){clearTimeout(closing);opener=from;
 $('body').textContent=l.message;$('who').textContent=l.from;
 reader.querySelector('.post').innerHTML=postage(String(l.from));
 reader.hidden=false;reader.scrollTop=0;document.body.classList.add('reading');
 reader.offsetWidth; // lets the fade start from the beginning
 reader.classList.add('show');$('shut').focus({preventScroll:true})}
function closeLetter(){reader.classList.remove('show');document.body.classList.remove('reading');
 closing=setTimeout(()=>{reader.hidden=true;if(opener)opener.focus({preventScroll:true})},500)}
$('shut').onclick=closeLetter;
reader.onclick=e=>{if(e.target===reader)closeLetter()};
// passcode: asked once, then every letter on this device stays unlocked
const PIN='031107';
let unlocked=false,typed='',wanted;
try{unlocked=localStorage.getItem('jojo-unlocked')==='yes'}catch(e){}
document.body.insertAdjacentHTML('beforeend',`<div id="lock" role="dialog" aria-modal="true" aria-label="Enter passcode" hidden><div class="pad">
<p id="msg" aria-live="polite">Enter Passcode</p><div id="dots">${'<i></i>'.repeat(PIN.length)}</div>
<div id="keys">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')}<button class="txt" data-k="cancel">Cancel</button><button data-k="0">0</button><button class="txt" data-k="del">Delete</button></div></div></div>`);
const lock=$('lock'),dots=$('dots');
const showDots=()=>[...dots.children].forEach((d,i)=>d.className=i<typed.length?'on':'');
function askPin(l,b){wanted=[l,b];typed='';showDots();$('msg').textContent='Enter Passcode';
 lock.hidden=false;document.body.classList.add('reading');lock.querySelector('[data-k="1"]').focus({preventScroll:true})}
function closePin(){lock.hidden=true;document.body.classList.remove('reading')}
function press(k){
 if(k==='cancel'){closePin();return}
 if(k==='del')typed=typed.slice(0,-1);
 else if(typed.length<PIN.length){typed+=k;$('msg').textContent='Enter Passcode'}
 showDots();
 if(typed.length<PIN.length)return;
 if(typed===PIN){unlocked=true;try{localStorage.setItem('jojo-unlocked','yes')}catch(e){}
  closePin();openLetter(...wanted)}
 else{typed='';$('msg').textContent='Wrong passcode, try again';
  dots.classList.remove('no');dots.offsetWidth;dots.classList.add('no');showDots()}}
$('keys').onclick=e=>{const k=e.target.dataset.k;if(k)press(k)};
addEventListener('keydown',e=>{if(lock.hidden)return;
 if(/^[0-9]$/.test(e.key))press(e.key);
 else if(e.key==='Backspace')press('del');
 else if(e.key==='Escape')press('cancel')});
addEventListener('keydown',e=>{if(reader.hidden)return;
 if(e.key==='Escape')closeLetter();
 if(e.key==='Tab'){e.preventDefault();$('shut').focus()}});
dropMail();
let mailWidth=innerWidth; // phones fire resize while scrolling, so only redo on a width change
addEventListener('resize',()=>{if(innerWidth!==mailWidth){mailWidth=innerWidth;dropMail()}});
// if frame.png is in the folder, use it on the second page instead of the drawn vine
const frameArt=new Image();
frameArt.onload=()=>{vine.parentNode.classList.add('framed');
 vine.insertAdjacentHTML('afterend','<div class="frame" aria-hidden="true"><i></i><i></i></div>')};
frameArt.src='frame.png';