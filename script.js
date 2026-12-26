const $=i=>document.getElementById(i);
$('c').innerHTML=[130,180,230].map(x=>`<rect x="${x-8}" y="72" width="16" height="70" rx="5" fill="#c0262c"/><path class="flame" d="M${x} 28c22 27 13 43 0 43s-22-16 0-43" fill="#ffc21c"/><path class="smoke" d="M${x} 68q-14-14 0-27t0-27" stroke="#eee" stroke-width="4" fill="none"/>`).join('');
let done=false,stream,ctx;
function blowOut(){if(done)return;done=true;
 if(stream)stream.getTracks().forEach(t=>t.stop());if(ctx)ctx.close();
 $('cake').classList.add('out');$('blow').textContent='Yay!';$('hint').textContent='Make a wish…';
 setTimeout(()=>{$('land').classList.add('gone');scrollTo(0,0)},2600)}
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
// one continuous garland: up the left side, across the top, down the right side
function drawVine(){seed=11;const w=vine.clientWidth,h=vine.clientHeight,u=Math.min(w,h,900)/400,m=22*u,c=70*u;
 vine.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const d=`M${m} ${h*.7}C0 ${h*.48} ${m*2} ${h*.28} ${m} ${c}Q${m} ${m} ${c} ${m}C${w*.35} 0 ${w*.65} ${m*2} ${w-c} ${m}Q${w-m} ${m} ${w-m} ${c}C${w-m*2} ${h*.28} ${w} ${h*.48} ${w-m} ${h*.72}`;
 vine.innerHTML=`<path d="${d}" fill="none" stroke="#5f7f55" stroke-width="${4*u}" stroke-linecap="round"/>`;
 const path=vine.firstChild,len=path.getTotalLength(),at=s=>path.getPointAtLength(Math.max(0,Math.min(len,s)));
 const angle=s=>{const a=at(s-2),b=at(s+2);return Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI};
 // leaves grow from the stem, alternating sides
 let lv='',fl='';
 for(let s=0,i=0;s<len;s+=15*u,i++){const p=at(s);
  lv+=leaf(p.x,p.y,angle(s)+(i%2?48:-48),rnd(24,34)*u,greens[i%2])}
 // flowers sit on the stem, biggest at the top right
 for(let s=14*u;s<len-8*u;){const p=at(s),near=Math.exp(-Math.hypot(w-p.x,p.y)/(170*u)),r=(13+30*near)*u;
  for(let i=0;i<3;i++)lv+=leaf(p.x,p.y,angle(s)+i*120+rnd(20,70),r*rnd(1.35,1.6),greens[i%3]);
  fl+=flower(p.x,p.y,r);s+=r*1.9+8*u}
 vine.innerHTML+=lv+fl}
drawVine();addEventListener('resize',drawVine);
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
 <g fill="#2b3f9e" font-family="'Cedarville Cursive',cursive"><text x="14" y="28" font-size="13"${name.length>14?' textLength="125" lengthAdjust="spacingAndGlyphs"':''}>${from}</text>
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