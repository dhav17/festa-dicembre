// Arcade: Torre di Libri. Punteggio solo su questo telefono, non entra nella classifica della festa.
{
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const $=id=>document.getElementById(id);
const BASE=100,TH=16,RANGE=125,TOL=3.2;
let W=0,Hc=0,S=1,dpr=1;
function resize(){dpr=Math.min(2,window.devicePixelRatio||1);W=innerWidth;Hc=innerHeight;cv.width=W*dpr;cv.height=Hc*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);S=Math.min(W/(BASE*2.5),Hc/(BASE*3.4));}
const ro=new ResizeObserver(resize);ro.observe(document.body);resize();

// ---- storage (solo su questo dispositivo, nel prototipo)
const KEY='tdl-scores';
let mem=[];
function load(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return mem}}
function store(a){mem=a;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
function bestScore(){const a=load();return a.length?a[0].s:0}
function renderLb(el,hi){const a=load();el.innerHTML='';if(!a.length){const s=document.createElement('span');s.className='empty';s.textContent='Ancora nessun punteggio';el.appendChild(s);return}
  a.slice(0,10).forEach((r,i)=>{const li=document.createElement('li');if(i===hi)li.className='me';const n=document.createElement('span');n.textContent=(i+1)+'. '+r.n;const b=document.createElement('b');b.textContent=r.s;li.append(n,b);el.appendChild(li)});}

// ---- audio
let ac=null;
function tone(f,d=.12,type='triangle',v=.18,slide=0){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,ac.currentTime+d);g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function initAudio(){try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){}}
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}

// ---- stato
let stack=[],cur=null,falling=[],rings=[],confetti=[],camY=0,score=0,combo=0,state='menu',speed=0,hue0=Math.random()*360;
const P=(x,y,z)=>[W/2+(x-z)*.866*S,Hc*.52+(x+z)*.5*S-(y-camY)*S];
function poly(pts,fill,stroke){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}}
function line(a,b,col,w=1){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke()}

function drawBook(b,alpha=1){
  const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2,y0=b.y,y1=b.y+b.h,h=b.hue;
  ctx.globalAlpha=alpha;
  if(b.desk){
    poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)],'#c99a6b');
    poly([P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1),P(x1,y0,z0)],'#a8784d');
    poly([P(x0,y1,z1),P(x1,y1,z1),P(x1,y0,z1),P(x0,y0,z1)],'#8f6440');
    ctx.globalAlpha=1;return;
  }
  const cover=`hsl(${h},62%,70%)`,dark=`hsl(${h},50%,50%)`,c=2.2;
  // lato pagine (x = x1)
  poly([P(x1,y1,z0),P(x1,y1,z1),P(x1,y0,z1),P(x1,y0,z0)],dark);
  poly([P(x1,y1-c,z0),P(x1,y1-c,z1-c),P(x1,y0+c,z1-c),P(x1,y0+c,z0)],'#f8f0e0');
  for(let k=1;k<4;k++){const yy=y0+c+(b.h-2*c)*k/4;line(P(x1,yy,z0),P(x1,yy,z1-c),'rgba(120,90,50,.18)')}
  // dorso (z = z1)
  poly([P(x0,y1,z1),P(x1,y1,z1),P(x1,y0,z1),P(x0,y0,z1)],`hsl(${h},55%,58%)`);
  const g1=x0+b.w*.14,g2=x1-b.w*.14;
  if(b.w>18){line(P(g1,y1-1,z1),P(g1,y0+1,z1),'#e8b64c',2);line(P(g2,y1-1,z1),P(g2,y0+1,z1),'#e8b64c',2)}
  // copertina
  poly([P(x0,y1,z0),P(x1,y1,z0),P(x1,y1,z1),P(x0,y1,z1)],cover);
  const i=Math.min(6,b.w*.12,b.d*.12);
  if(i>2)poly([P(x0+i,y1,z0+i),P(x1-i,y1,z0+i),P(x1-i,y1,z1-i),P(x0+i,y1,z1-i)],'rgba(255,255,255,.12)','rgba(255,255,255,.45)');
  ctx.globalAlpha=1;
}

function top(){return stack[stack.length-1]}
function spawn(){
  const t=top(),axis=stack.length%2?'x':'z';
  cur={x:t.x,z:t.z,w:t.w,d:t.d,y:t.y+t.h,h:TH,hue:(hue0+stack.length*23)%360,axis,p:-RANGE,dir:1};
  cur[axis]=t[axis]-RANGE;
}
function reset(){
  stack=[{x:0,z:0,w:BASE,d:BASE,y:-600,h:600,desk:true},{x:0,z:0,w:BASE,d:BASE,y:0,h:TH,hue:hue0}];
  falling=[];rings=[];confetti=[];score=0;combo=0;speed=105;camY=TH;spawn();
  $('score').textContent='0';$('best').textContent=bestScore()?'Record: '+bestScore():'';
}
function pop(txt){const el=$('pop');el.textContent=txt;el.classList.add('on');clearTimeout(pop.t);pop.t=setTimeout(()=>el.classList.remove('on'),650)}

function drop(){
  if(state!=='play')return;
  const t=top(),a=cur.axis,sz=a==='x'?'w':'d',delta=cur[a]-t[a],ad=Math.abs(delta),over=t[sz]-ad;
  if(over<=0){falling.push({b:cur,vy:0,a:1});cur=null;return end()}
  if(ad<=TOL){
    cur[a]=t[a];combo++;
    if(combo>=3){cur[sz]=Math.min(BASE,cur[sz]+6)}
    rings.push({b:{...cur},k:0});
    tone(523*Math.pow(2,Math.min(combo,14)/12),.18,'sine',.22);buzz(15);
    for(let n=0;n<14+combo*2;n++)confetti.push({x:W/2,y:Hc*.5,vx:(Math.random()-.5)*360,vy:-Math.random()*380-120,r:Math.random()*360,c:`hsl(${Math.random()*360},80%,65%)`,l:1});
    pop(combo>=2?'Perfetto! x'+combo:'Perfetto!');
  }else{
    combo=0;
    const piece={...cur};piece[sz]=ad;piece[a]=t[a]+delta/2+Math.sign(delta)*(over/2+ad/2);
    cur[sz]=over;cur[a]=t[a]+delta/2;
    falling.push({b:piece,vy:0,a:1});
    tone(300+Math.random()*40,.09,'triangle',.16);
  }
  stack.push(cur);score++;$('score').textContent=score;
  speed=Math.min(290,105+score*5);
  spawn();
}
function end(){
  state='over';tone(392,.5,'sawtooth',.12,.4);buzz([30,40,60]);
  setTimeout(()=>{$('final').textContent=score;$('finalNote').textContent=score===1?'libro impilato':'libri impilati';
    $('saveForm').classList.remove('hide');try{$('nick').value=localStorage.getItem('tdl-nick')||''}catch(e){}
    renderLb($('lb2'),-1);$('hud').classList.add('hide');$('over').classList.remove('hide')},900);
}

function bg(){
  const hh=(hue0+score*6)%360,g=ctx.createLinearGradient(0,0,0,Hc);
  g.addColorStop(0,`hsl(${hh},70%,86%)`);g.addColorStop(1,`hsl(${(hh+40)%360},65%,93%)`);
  ctx.fillStyle=g;ctx.fillRect(0,0,W,Hc);
  ctx.fillStyle='rgba(255,255,255,.35)';
  for(let i=0;i<7;i++){const yy=((i*173+camY*S*.3)%(Hc+80))-40,xx=(i*271)%W;ctx.beginPath();ctx.arc(xx,Hc-yy,3+i%3,0,7);ctx.fill()}
}

let last=performance.now();
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(state==='play'&&cur){cur.p+=cur.dir*speed*dt;if(cur.p>RANGE){cur.p=RANGE;cur.dir=-1}if(cur.p<-RANGE){cur.p=-RANGE;cur.dir=1}cur[cur.axis]=top()[cur.axis]+cur.p}
  const target=(state==='menu'?TH:top().y+top().h);camY+=(target-camY)*Math.min(1,dt*5);
  bg();
  const tp=top(),behind=f=>(f.b.x+f.b.z)<(tp.x+tp.z);
  for(const f of falling){f.vy+=900*dt;f.b.y-=f.vy*dt;f.a-=dt*.7}
  for(const f of falling)if(f.a>0&&behind(f))drawBook(f.b,f.a);
  for(const b of stack)if(b.y+b.h>camY-Hc/S)drawBook(b);
  if(cur&&state==='play')drawBook(cur);
  for(const f of falling)if(f.a>0&&!behind(f))drawBook(f.b,f.a);
  falling=falling.filter(f=>f.a>0);
  for(const r of rings){r.k+=dt*2.2;const e=r.k*14,b=r.b,y=b.y+b.h;ctx.globalAlpha=Math.max(0,1-r.k);
    const pts=[P(b.x-b.w/2-e,y,b.z-b.d/2-e),P(b.x+b.w/2+e,y,b.z-b.d/2-e),P(b.x+b.w/2+e,y,b.z+b.d/2+e),P(b.x-b.w/2-e,y,b.z+b.d/2+e)];
    ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.globalAlpha=1}
  rings=rings.filter(r=>r.k<1);
  for(const c of confetti){c.vy+=700*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.r+=400*dt;c.l-=dt*.8;ctx.save();ctx.globalAlpha=Math.max(0,c.l);ctx.translate(c.x,c.y);ctx.rotate(c.r*Math.PI/180);ctx.fillStyle=c.c;ctx.fillRect(-4,-2.5,8,5);ctx.restore()}
  confetti=confetti.filter(c=>c.l>0&&c.y<Hc+20);
  requestAnimationFrame(frame);
}

function start(){initAudio();reset();state='play';['menu','over','lbCard'].forEach(i=>$(i).classList.add('hide'));$('hud').classList.remove('hide')}
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='play')drop()});
addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){if(state==='play'){e.preventDefault();drop()}}});
$('play').onclick=start;$('again').onclick=start;
$('home').onclick=()=>{$('over').classList.add('hide');$('menu').classList.remove('hide');state='menu';reset()};
$('showLb').onclick=()=>{renderLb($('lb1'),-1);$('menu').classList.add('hide');$('lbCard').classList.remove('hide')};
$('lbBack').onclick=()=>{$('lbCard').classList.add('hide');$('menu').classList.remove('hide')};
$('saveForm').addEventListener('submit',e=>{e.preventDefault();const n=$('nick').value.trim().slice(0,12);if(!n)return;
  try{localStorage.setItem('tdl-nick',n)}catch(err){}
  const a=load();const rec={n,s:score,t:Date.now()};a.push(rec);a.sort((p,q)=>q.s-p.s||p.t-q.t);store(a.slice(0,50));
  $('saveForm').classList.add('hide');renderLb($('lb2'),load().findIndex(r=>r.t===rec.t))});
reset();requestAnimationFrame(frame);
}
