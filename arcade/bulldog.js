// Arcade: Bulldog Samurai. Punteggio solo su questo telefono, non entra nella classifica della festa.
{
const $=id=>document.getElementById(id);
// ---------- palette
const K='#1b1428',W='#f6f3f0',FG='#d2cad8',FD='#a69cb2',PK='#f29aa6',NS='#2a2230',R1='#d8414b',R2='#9c2537',I1='#34477e',I2='#222c55',GD='#f4c64f',ST='#e3ebf3',BR='#6e3b2c',SC='#e06d7e',TG='#ff7d8f';
const HY='#f9d86a',HS='#e0a53c',SK='#ffe0c9',M1='#f59ac0',M2='#d06e9b',L1='#5fb36a',L2='#3d8a4c';

// ---------- sprite builder with automatic outline
function sprite(w,h,draw,outline=true){
  const a=new Array(w*h).fill(null);
  const s={w,h,px(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<w&&y<h)a[y*w+x]=c},
    get(x,y){x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<w&&y<h?a[y*w+x]:null},
    rect(x,y,rw,rh,c){for(let j=0;j<rh;j++)for(let i=0;i<rw;i++)s.px(x+i,y+j,c)},
    ell(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)s.px(x,y,c)}},
    line(x0,y0,x1,y1,c){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=n;i++)s.px(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c)},
    recolor(f){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=a[y*w+x];if(c){const n=f(x,y,c);if(n)a[y*w+x]=n}}}};
  draw(s);
  let o=a;
  if(outline){o=a.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!a[y*w+x]){const n=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const X=x+dx,Y=y+dy;return X>=0&&Y>=0&&X<w&&Y<h&&a[Y*w+X]});if(n)o[y*w+x]=K}}
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(o[y*w+x]){g.fillStyle=o[y*w+x];g.fillRect(x,y,1,1)}
  return c;
}
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

// ---------- bulldog samurai (28x24, feet on row 21)
function dog(o){return sprite(28,24,s=>{
  const hy=o.bob||0,tk=o.tuck||0;
  for(let i=0;i<6;i++){const x=11-i,y=5+hy+Math.round(Math.sin(o.band+i*.9)*(i/2.5))-(tk?1:0);s.px(x,y,R1);if(i<5)s.px(x,y+1,R2)}
  s.rect(8+o.lf,19-tk,3,3-tk,FD);s.rect(14-o.lf,19-tk,3,3-tk,FD);
  s.ell(11.5,15.5,7.5,5,R1);
  s.recolor((x,y,c)=>c===R1?(y>=19?I2:y>=17?I1:y===16?GD:(x<=6?R2:null)):null);
  s.px(17,12,W);s.px(16,13,W);s.px(18,13,W);
  s.px(3,12,W);s.px(3,13,W);
  if(!o.atk){s.line(2,18,12,15,BR);s.px(13,15,GD);s.px(14,14,I2);s.px(15,14,I2);s.px(14,15,GD)}
  s.rect(7+o.ln,19-tk,3,3-tk,W);s.rect(13-o.ln,19-tk,3,3-tk,W);
  if(!tk){s.px(7+o.ln,21,FG);s.px(9+o.ln,21,FG);s.px(13-o.ln,21,FG);s.px(15-o.ln,21,FG)}
  if(o.atk)s.ell(21.5,15,2.2,1.7,W);else s.ell(17.5,17,1.9,1.9,W);
  s.ell(18.5,9+hy,6.5,6,W);s.ell(22.5,12+hy,4.6,3,W);
  s.recolor((x,y,c)=>c===W&&y>=14+hy&&x>=16?FG:null);
  s.ell(14,4+hy,2.3,1.6,W);s.px(14,4+hy,PK);s.px(15,4+hy,PK);s.ell(20.5,3.2+hy,1.7,1.2,FG);
  for(let x=12;x<=25;x++)for(const y of[5+hy,6+hy]){const c=s.get(x,y);if(c===W||c===FG)s.px(x,y,y===5+hy?R1:R2)}
  s.px(19,5+hy,GD);
  s.px(17,8+hy,FG);s.px(16,9+hy,FG);s.px(21,11+hy,FG);s.px(22,12+hy,FG);s.px(13,10+hy,FG);
  s.rect(25,9+hy,2,2,NS);s.px(26,9+hy,'#6a5e78');
  for(let x=20;x<=25;x++)s.px(x,13+hy,K);s.px(24,12+hy,W);
  if(o.tongue){s.px(22,14+hy,TG);s.px(23,14+hy,TG)}
  const nearScar=!o.swap;
  if(nearScar){s.px(19,9+hy,K);s.px(20,9+hy,K);s.px(19,7+hy,SC);s.px(20,8+hy,SC);s.px(20,10+hy,SC);s.px(21,11+hy,SC)}
  else{s.rect(19,8+hy,2,2,K);s.px(19,8+hy,W);s.px(19,7+hy,FD);s.px(20,7+hy,FD)}
  if(nearScar){s.px(23,8+hy,K);s.px(23,9+hy,K)}else{s.px(23,9+hy,K);s.px(23,7+hy,SC);s.px(22,8+hy,SC)}
})}
function dogSet(swap){
  const d={};let band=0;
  d.idle=[0,1].map(b=>dog({bob:b,lf:0,ln:0,band:b*1.5,swap}));
  d.run=[[-1,0],[0,1],[1,0],[0,1]].map(([l,b],i)=>dog({bob:b,lf:-l,ln:l,band:i*1.6,swap,tongue:1}));
  d.jump=[dog({bob:0,lf:0,ln:0,band:2,tuck:1,swap})];
  d.fall=[dog({bob:0,lf:1,ln:-1,band:3.5,swap})];
  d.atk=[dog({bob:0,lf:1,ln:1,band:1,atk:1,swap})];
  return d;
}
// Eren è cieco dall'occhio destro. Guardando a destra mostra il lato destro: occhio vicino chiuso.
// Guardando a sinistra (sprite girato) mostra il lato sinistro: occhio vicino sano.
const DOG={r:dogSet(false),l:dogSet(true)};

// ---------- principessa (20x30)
function princess(cheer){return sprite(20,30,s=>{
  s.ell(10,10,7,7,HY);s.rect(3,10,14,13,HY);
  for(let x=3;x<17;x+=2)s.px(x,23,HY);
  s.recolor((x,y,c)=>c===HY&&(x<=4||x>=15||y>=21)?HS:null);
  for(let y=15;y<=28;y++){const hw=Math.round(3+(y-15)*.45);s.rect(10-hw,y,hw*2,1,M1);if(y>17){s.px(10+hw-1,y,M2);s.px(10+hw-2,y,M2)}}
  s.rect(7,19,6,1,GD);s.rect(9,14,2,1,SK);
  if(cheer){s.rect(3,6,2,7,SK);s.rect(15,6,2,7,SK);s.rect(3,12,2,2,M1);s.rect(15,12,2,2,M1)}
  else{s.rect(5,16,2,2,M1);s.rect(13,16,2,2,M1);s.rect(5,18,2,3,SK);s.rect(13,18,2,3,SK)}
  s.ell(10,9.5,4.5,4.6,SK);
  s.rect(6,5,8,2,HY);[6,7,9,12,13].forEach(x=>s.px(x,7,HY));
  s.rect(5,7,1,9,HY);s.rect(14,7,1,9,HY);
  s.px(8,9,K);s.px(8,10,K);s.px(11,9,K);s.px(11,10,K);
  s.px(7,11,PK);s.px(12,11,PK);s.px(9,12,'#c0505e');s.px(10,12,'#c0505e');
  for(let i=0;i<9;i++){const a=Math.PI*(1.12+i*.095);s.px(10+Math.cos(a)*6,8.6+Math.sin(a)*5.4,i%2?L2:L1)}
  s.px(4,9,L1);s.px(16,9,L1);
})}
const PRI=[princess(false),princess(true)];

// ---------- nemici e oggetti
function book(open){return sprite(16,14,s=>{
  const U1='#4f78d9',U2='#2f4fa0',PC='#fbf3dc';
  if(open){s.rect(2,1,12,5,U1);s.rect(4,6,10,2,'#5a1f2c');for(let x=4;x<14;x+=2){s.px(x,6,W);s.px(x+1,7,W)}s.rect(2,8,12,4,U1);s.rect(2,1,2,11,U2);s.rect(13,2,1,3,PC);s.rect(13,9,1,2,PC)}
  else{s.rect(2,3,12,4,U1);s.rect(2,7,12,1,PC);s.rect(2,8,12,4,U1);s.rect(2,3,2,9,U2)}
  const ey=open?3:4;s.px(9,ey,W);s.px(10,ey,W);s.px(11,ey,W);s.px(10,ey,K);s.px(11,ey,K);s.px(8,ey-1,I2);s.px(9,ey-1,I2);
  s.px(12,open?2:3,GD);s.px(5,12,U2);s.px(11,12,U2);
})}
const BOOK=[book(false),book(true)];
function paper(f){return sprite(14,14,s=>{
  const PW='#fdfdf8',LN='#b9c4d6',RD='#e2433f';
  if(f)s.rect(2,2,10,10,PW);else s.rect(2,1,10,12,PW);
  s.px(11,f?2:1,null);s.px(11,f?3:2,LN);s.px(10,f?2:1,LN);
  for(const y of[5,7,9])s.rect(4,y+(f?0:0),6,1,LN);
  s.px(5,4,K);s.px(8,4,K);s.px(4,3,K);s.px(9,3,K);
  s.rect(7,8,4,3,RD);s.px(8,9,PW);s.px(9,9,PW);
  if(f){s.px(1,4,PW);s.px(12,4,PW);s.px(0,3,PW);s.px(13,3,PW)}else{s.px(1,8,PW);s.px(12,8,PW);s.px(0,9,PW);s.px(13,9,PW)}
})}
const PAPER=[paper(0),paper(1)];
const BONE=sprite(11,7,s=>{const c='#e9b872';s.ell(2,2,1.8,1.8,c);s.ell(2,5,1.8,1.8,c);s.ell(8.5,2,1.8,1.8,c);s.ell(8.5,5,1.8,1.8,c);s.rect(2,2,7,3,c);s.px(3,2,'#fbe2b4');s.px(4,2,'#fbe2b4');s.recolor((x,y,c2)=>y>=5&&c2==='#e9b872'?'#c28a4a':null)});
const HEART=sprite(9,8,s=>{['011000110','111101111','111111111','111111111','011111110','001111100','000111000','000010000'].forEach((r,y)=>[...r].forEach((v,x)=>v==='1'&&s.px(x,y,R1)));s.px(1,1,'#ff9aa2');s.px(2,1,'#ff9aa2')},false);
const HEART0=sprite(9,8,s=>{['011000110','111101111','111111111','111111111','011111110','001111100','000111000','000010000'].forEach((r,y)=>[...r].forEach((v,x)=>v==='1'&&s.px(x,y,'#4a3d6b')))},false);
const SLASH=sprite(22,22,s=>{for(let y=0;y<22;y++)for(let x=0;x<22;x++){const dx=x-3,dy=y-11,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);if(Math.abs(a)<1.25&&d>=8&&d<=11)s.px(x,y,d>9.6?'#a9dcff':'#ffffff')}},false);
const LANT=[0,1].map(lit=>sprite(14,22,s=>{const S1='#9d98b3',S2='#77728f';s.rect(2,2,10,3,S1);s.rect(1,4,12,2,S2);s.rect(3,6,8,6,S1);s.rect(5,7,4,4,lit?'#ffcf5a':'#3a3354');if(lit){s.px(6,8,'#fff3c4');s.px(7,8,'#fff3c4')}s.rect(2,12,10,2,S2);s.rect(5,14,4,5,S1);s.rect(3,19,8,2,S2);s.px(7,1,S2)}));
const TORII=sprite(58,46,s=>{s.rect(1,2,56,3,'#2a1f2f');s.px(0,1,'#2a1f2f');s.px(57,1,'#2a1f2f');s.rect(4,5,50,4,R1);s.rect(4,12,50,3,R1);s.rect(10,5,4,40,R1);s.rect(44,5,4,40,R1);s.rect(9,41,6,4,'#2a1f2f');s.rect(43,41,6,4,'#2a1f2f');s.rect(27,9,4,3,R2);s.recolor((x,y,c)=>c===R1&&(x===13||x===47||y===8)?R2:null)});

// ---------- tile
function tile(ch,cx){return sprite(16,16,s=>{seed=cx*31+ch.charCodeAt(0);
  if(ch==='G'){s.rect(0,0,16,16,'#8a5a3c');for(let i=0;i<10;i++)s.px(rnd()*16,5+rnd()*11,'#6e4430');for(let i=0;i<4;i++)s.px(rnd()*16,6+rnd()*10,'#a9744f');s.rect(0,0,16,4,'#5cbf5a');s.rect(0,0,16,1,'#8be07a');for(let x=0;x<16;x++)if(rnd()<.5)s.px(x,4,'#3f9a46');for(let x=0;x<16;x+=3)s.px(x+1,-0,'#b6f29a')}
  if(ch==='#'){s.rect(0,0,16,16,'#8e8aa3');for(let y=0;y<16;y+=5){s.rect(0,y,16,1,'#5b5775');const o=(y/5)%2?4:0;for(let x=o;x<16;x+=8)s.rect(x,y,1,5,'#5b5775')}for(let y=1;y<16;y+=5)s.rect(1,y,14,1,'#b4b0c6')}
  if(ch==='='){s.rect(0,0,16,1,'#e8b479');s.rect(0,1,16,3,'#b77a45');s.rect(0,4,16,1,'#7d4a2a');s.px(5,2,'#8a5530');s.px(11,2,'#8a5530');s.px(5,3,'#8a5530');s.px(11,3,'#8a5530');for(const x of[2,13]){s.rect(x,0,1,5,'#e8d9b0');s.px(x,5,'#e8d9b0');s.px(x,6,'#c9b98e')}}
  if(ch==='^'){for(let k=0;k<4;k++){const x=k*4+1,h=6+(k%2)*2;s.rect(x,16-h,3,h,'#7fc06a');s.rect(x+2,16-h,1,h,'#4e8f45');s.px(x+1,15-h,'#7fc06a');s.px(x+1,14-h,'#d8ffc4');s.px(x,13,'#4e8f45');s.px(x+1,13,'#4e8f45')}}
  if(ch==='R'){s.rect(0,0,16,16,'#c9433f');for(let y=2;y<16;y+=4)for(let x=(y%8?0:4);x<16;x+=8){s.rect(x,y,7,1,'#922a33');s.px(x+3,y-1,'#e46a5d')}s.rect(0,14,16,2,GD);s.rect(0,15,16,1,'#b38722')}
  if(ch==='|'){s.rect(5,0,6,16,'#b8343b');s.rect(9,0,2,16,'#7f2230');s.rect(6,0,1,16,'#e2605e')}
},false)}
const TILES={};for(const ch of'G#=^R|')TILES[ch]=[0,1,2].map(v=>tile(ch,v));

// ---------- livello
const MAP=[
"............",
"............",
"...RRRRRR...",
"..RRRRRRRR..",
"...|.Q..|...",
"...======...",
"............",
".c........c.",
"===......===",
"............",
".....F......",
"....====....",
"............",
".........L.c",
"........====",
"............",
"..B.........",
".=====......",
"............",
"c.........F.",
"===.........",
"............",
"......c.....",
".....====...",
"............",
"...^^.....c.",
"...##....===",
"............",
"...B........",
"..=====.....",
"............",
"..........F.",
".......=====",
"............",
".c..........",
"=====.......",
"............",
".......c....",
"......=====.",
"............",
"..L......B..",
".=====..====",
"............",
"....c....c..",
"...======...",
"............",
".P.......c..",
"GGGGGGGGGGGG"];
const TS=16,COLS=12,ROWS=MAP.length,LW=COLS*TS,LH=ROWS*TS,VW=192;
let grid,biscuits,enemies,lanterns,start,priPos,totalB;
function parse(){
  grid=MAP.map(r=>[...r]);biscuits=[];enemies=[];lanterns=[];
  grid.forEach((row,y)=>row.forEach((c,x)=>{const X=x*TS,Y=y*TS;
    if(c==='P')start={x:X+2,y:Y+1};
    if(c==='Q')priPos={x:X-2,y:Y+TS-29};
    if(c==='c')biscuits.push({x:X+3,y:Y+5,got:false,ph:x+y});
    if(c==='B')enemies.push({k:'book',x:X+2,y:Y+TS-11,w:12,h:10,vx:22,alive:true,t:0});
    if(c==='F')enemies.push({k:'paper',x0:X+2,y0:Y+3,x:X+2,y:Y+3,w:12,h:11,alive:true,t:x*1.3});
    if(c==='L')lanterns.push({x:X+1,y:Y+TS-22+1,lit:false});
    if('PQcBFL'.includes(c))row[x]='.';}));
  totalB=biscuits.length;
}
function tileAt(cx,cy){if(cx<0||cx>=COLS)return'#';if(cy<0)return'.';if(cy>=ROWS)return'#';return grid[cy][cx]}
const solid=c=>c==='#'||c==='G';

// ---------- canvas
const scr=$('screen'),sc=scr.getContext('2d'),buf=document.createElement('canvas'),g=buf.getContext('2d');
let VH=300,dpr=1;
function resize(){const v=$('view');dpr=Math.min(3,devicePixelRatio||1);scr.width=v.clientWidth*dpr;scr.height=v.clientHeight*dpr;VH=Math.max(180,Math.round(v.clientHeight/(v.clientWidth/VW)));buf.width=VW;buf.height=VH;g.imageSmoothingEnabled=false}
const ro=new ResizeObserver(resize);ro.observe($('view'));

// ---------- sfondo
const MOUNT=sprite(192,80,s=>{for(let y=0;y<80;y++){const hw=Math.max(0,(y-8)*1.25);s.rect(120-hw,y,hw*2,1,y<22?'#f1ecfb':'#8c79b8')}s.recolor((x,y,c)=>c==='#8c79b8'&&x>120?'#7462a3':(c==='#f1ecfb'&&x>120?'#d6cdee':null));for(let x=0;x<192;x++){const h=50+Math.sin(x*.08)*6+Math.sin(x*.21)*3;for(let y=Math.round(h);y<80;y++)s.px(x,y,'#5b4b8a')}},false);
const TREES=sprite(192,60,s=>{seed=99;for(let k=0;k<7;k++){const cx=k*30+8,cy=24+rnd()*10;s.rect(cx-1,cy,3,40,'#4a2e3d');for(let i=0;i<5;i++)s.ell(cx+(rnd()-.5)*22,cy-4+(rnd()-.5)*10,7+rnd()*4,5+rnd()*3,i%2?'#f6a9c4':'#e98ab0')}s.rect(0,48,192,12,'#3d2a55')},false);
const lerp=(a,b,t)=>a+(b-a)*t;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return`rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],t))).join(',')})`};
const STARS=Array.from({length:40},(_,i)=>({x:(i*53)%192,y:(i*97)%400,p:i}));
let petals=Array.from({length:16},(_,i)=>({x:(i*37)%192,y:(i*61)%300,s:.6+(i%3)*.3}));
function drawSky(cam,t){
  const camMax=Math.max(1,LH-VH),hf=1-cam/camMax;
  const top=mix('#ff9f86','#151236',hf),bot=mix('#ffdcae','#3d2a73',hf);
  for(let y=0;y<VH;y+=6){const c=mix('#000000','#000000',0);g.fillStyle=lerpCol(top,bot,y/VH);g.fillRect(0,y,VW,6)}
  if(hf>.35){g.globalAlpha=Math.min(1,(hf-.35)/.5);for(const s of STARS){const y=(s.y+cam*.05)%VH;if(Math.sin(t*2+s.p)>-.3){g.fillStyle='#fff6d8';g.fillRect(s.x,y,1,1)}}
    g.fillStyle='#fff3c8';g.beginPath();g.arc(150,30,9,0,7);g.fill();g.fillStyle=lerpCol(top,top,0);g.beginPath();g.arc(154,27,8,0,7);g.fill();g.globalAlpha=1}
  g.drawImage(MOUNT,0,Math.round(VH-80+(camMax-cam)*.18)-20);
  g.drawImage(TREES,0,Math.round(VH-60+(camMax-cam)*.4));
}
function lerpCol(a,b,t){const p=x=>x.match(/\d+/g).map(Number),A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(lerp(v,B[i],t))).join(',')})`}

// ---------- font pixel 3x5
const FONT={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001111',':':'000010000010000','x':'000101010101000','/':'001001010100100'};
function text(str,x,y,col){g.fillStyle=col;[...str].forEach((ch,i)=>{const m=FONT[ch];if(!m)return;for(let k=0;k<15;k++)if(m[k]==='1')g.fillRect(x+i*4+k%3,y+(k/3|0),1,1)})}

// ---------- audio
let ac=null,music=true,mStep=0,mNext=0,noiseBuf=null;
function initAudio(){try{if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();noiseBuf=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state==='suspended')ac.resume()}catch(e){}}
function tone(f,d,type='square',v=.06,f2=0,when=0){if(!ac)return;const t0=when||ac.currentTime,o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);gn.gain.setValueAtTime(v,t0);gn.gain.exponentialRampToValueAtTime(.0008,t0+d);o.connect(gn).connect(ac.destination);o.start(t0);o.stop(t0+d+.02)}
function noise(d,v=.08){if(!ac)return;const s=ac.createBufferSource(),gn=ac.createGain(),fl=ac.createBiquadFilter();fl.type='highpass';fl.frequency.value=2500;s.buffer=noiseBuf;gn.gain.setValueAtTime(v,ac.currentTime);gn.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);s.connect(fl).connect(gn).connect(ac.destination);s.start();s.stop(ac.currentTime+d)}
const SFX={jump:()=>tone(330,.12,'square',.05,660),dj:()=>tone(520,.12,'square',.05,990),slash:()=>{noise(.09,.07);tone(900,.06,'triangle',.03,300)},coin:()=>{tone(988,.06,'square',.04);setTimeout(()=>tone(1319,.1,'square',.04),60)},stomp:()=>tone(220,.12,'square',.06,90),hurt:()=>tone(300,.25,'sawtooth',.06,80),lamp:()=>{tone(660,.1,'triangle',.06);setTimeout(()=>tone(880,.15,'triangle',.06),90)},win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.18,'square',.05),i*120))};
const MEL=[12,null,15,14,12,null,7,null,8,7,3,null,2,null,0,null,12,null,15,19,20,19,15,null,14,12,8,7,3,null,null,null];
const BAS=[-24,-24,-28,-28,-29,-29,-24,-24];
setInterval(()=>{if(!ac||!music||state!=='play')return;const step=60/138/2;if(mNext<ac.currentTime)mNext=ac.currentTime+.05;
  while(mNext<ac.currentTime+.15){const n=MEL[mStep%32];if(n!==null)tone(440*Math.pow(2,n/12),step*.9,'triangle',.035,0,mNext);if(mStep%4===0)tone(440*Math.pow(2,BAS[(mStep/4|0)%8]/12),step*3.5,'square',.018,0,mNext);mStep++;mNext+=step}},40);

// ---------- input
const inp={l:0,r:0,j:0,a:0},prev={j:0,a:0};
function bindBtn(id,k){const el=$(id),ids=new Set();const up=e=>{ids.delete(e.pointerId);if(!ids.size){inp[k]=0;el.classList.remove('on')}};
  el.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();ids.add(e.pointerId);try{el.setPointerCapture(e.pointerId)}catch(_){}inp[k]=1;el.classList.add('on')});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>el.addEventListener(ev,up));el.addEventListener('contextmenu',e=>e.preventDefault())}
bindBtn('bL','l');bindBtn('bR','r');bindBtn('bA','j');bindBtn('bB','a');
const KEYS={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'j',ArrowUp:'j',KeyW:'j',KeyZ:'j',KeyX:'a',KeyJ:'a',KeyK:'a'};
addEventListener('keydown',e=>{const k=KEYS[e.code];if(k&&state==='play'){e.preventDefault();inp[k]=1;initAudio()}});
addEventListener('keyup',e=>{const k=KEYS[e.code];if(k)inp[k]=0});

// ---------- stato di gioco
let state='title',P,cam=0,time=0,got=0,parts=[],shake=0,cp,rescueT=0,t=0,slashT=0;
function reset(){parse();P={x:start.x,y:start.y,w:12,h:15,vx:0,vy:0,face:1,ground:false,coy:0,buf:0,jumps:1,atk:0,cd:0,inv:0,hp:3,at:0};cp={x:start.x,y:start.y};cam=Math.max(0,LH-VH);time=0;got=0;parts=[];rescueT=0;mStep=0}
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function puff(x,y,n,col,sp=60){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*sp,vy:-Math.random()*sp,l:.5+Math.random()*.4,c:col})}
function hurt(){if(P.inv>0)return;P.hp--;P.inv=1.4;P.vy=-210;P.vx=-P.face*110;shake=.25;SFX.hurt();puff(P.x+6,P.y+6,10,R1);
  if(P.hp<=0){state='dead';setTimeout(()=>{P.x=cp.x;P.y=cp.y;P.vx=P.vy=0;P.hp=3;P.inv=2;state='play'},900)}}
function step(dt){
  t+=dt;
  if(state==='rescue'){rescueT+=dt;for(const p of parts){p.vy+=300*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);if(Math.random()<.3)parts.push({x:priPos.x+10+(Math.random()-.5)*20,y:priPos.y+10,vx:(Math.random()-.5)*20,vy:-40,l:1,c:'#ff7d9a',heart:1});
    if(rescueT>2.4&&rescueT-dt<=2.4)showWin();return}
  if(state!=='play'&&state!=='dead')return;
  if(state==='play')time+=dt;
  const jp=inp.j&&!prev.j,ap=inp.a&&!prev.a;prev.j=inp.j;prev.a=inp.a;
  if(state==='play'){
    const dir=(inp.r?1:0)-(inp.l?1:0),acc=P.ground?950:650;
    if(dir){P.vx+=dir*acc*dt;P.vx=Math.max(-92,Math.min(92,P.vx));P.face=dir}else{const f=(P.ground?1000:320)*dt;P.vx=Math.abs(P.vx)<=f?0:P.vx-Math.sign(P.vx)*f}
    P.coy=P.ground?.1:P.coy-dt;P.buf=jp?.13:P.buf-dt;
    if(P.buf>0){if(P.coy>0){P.vy=-335;P.coy=0;P.buf=0;P.jumps=1;SFX.jump();puff(P.x+6,P.y+P.h,5,'#e9e2f5',40)}else if(P.jumps>0){P.vy=-295;P.jumps=0;P.buf=0;SFX.dj();for(let i=0;i<8;i++){const a=i/8*6.28;parts.push({x:P.x+6,y:P.y+P.h,vx:Math.cos(a)*50,vy:Math.sin(a)*20,l:.35,c:'#ffffff'})}}}
    if(!inp.j&&P.vy<-140)P.vy=-140;
    if(ap&&P.cd<=0){P.atk=.2;P.cd=.3;slashT=.16;SFX.slash()}
  }
  P.vy=Math.min(430,P.vy+960*dt);P.atk-=dt;P.cd-=dt;P.inv-=dt;slashT-=dt;P.at+=dt;
  // asse X
  P.x+=P.vx*dt;
  for(let cy=Math.floor(P.y/TS);cy<=Math.floor((P.y+P.h-.01)/TS);cy++){
    if(P.vx>0&&solid(tileAt(Math.floor((P.x+P.w)/TS),cy))){P.x=Math.floor((P.x+P.w)/TS)*TS-P.w;P.vx=0}
    if(P.vx<0&&solid(tileAt(Math.floor(P.x/TS),cy))){P.x=(Math.floor(P.x/TS)+1)*TS;P.vx=0}}
  P.x=Math.max(0,Math.min(LW-P.w,P.x));
  // asse Y
  const prevB=P.y+P.h,wasG=P.ground,vyIn=P.vy;P.y+=P.vy*dt;P.ground=false;
  for(let cx=Math.floor(P.x/TS);cx<=Math.floor((P.x+P.w-.01)/TS);cx++){
    if(P.vy>=0){const cy=Math.floor((P.y+P.h)/TS),c=tileAt(cx,cy),top=cy*TS;if(solid(c)||(c==='='&&prevB<=top+.5)){P.y=top-P.h;P.vy=0;P.ground=true}}
    else{const cy=Math.floor(P.y/TS);if(solid(tileAt(cx,cy))){P.y=(cy+1)*TS;P.vy=0}}}
  if(P.ground){P.jumps=1;if(!wasG&&vyIn>220)puff(P.x+6,P.y+P.h,6,'#e9e2f5',50)}
  // spine
  for(let cx=Math.floor((P.x+2)/TS);cx<=Math.floor((P.x+P.w-2)/TS);cx++){const cy=Math.floor((P.y+P.h-3)/TS);if(tileAt(cx,cy)==='^'&&(P.y+P.h)%TS>7&&state==='play'){hurt();P.vy=-260}}
  // biscotti, lanterne
  const pb={x:P.x,y:P.y,w:P.w,h:P.h};
  for(const b of biscuits)if(!b.got&&ov(pb,{x:b.x,y:b.y,w:11,h:7})){b.got=true;got++;SFX.coin();puff(b.x+5,b.y+3,8,GD,70)}
  for(const l of lanterns)if(!l.lit&&ov(pb,{x:l.x,y:l.y,w:14,h:22})){l.lit=true;cp={x:l.x,y:l.y+6};SFX.lamp();puff(l.x+7,l.y+8,10,'#ffcf5a',50)}
  // nemici
  const hit=P.atk>.06?{x:P.face>0?P.x+P.w:P.x-18,y:P.y-3,w:18,h:P.h+4}:null;
  for(const e of enemies){if(!e.alive)continue;e.t+=dt;
    if(e.k==='book'){e.x+=e.vx*dt;const fx=e.vx>0?e.x+e.w+1:e.x-1,cy=Math.floor((e.y+e.h+2)/TS),below=tileAt(Math.floor(fx/TS),cy),wall=tileAt(Math.floor(fx/TS),Math.floor((e.y+5)/TS));if(!(solid(below)||below==='=')||solid(wall)||fx<0||fx>LW)e.vx*=-1}
    else{e.x=e.x0+Math.sin(e.t*1.1)*34;e.y=e.y0+Math.sin(e.t*2.6)*6}
    if(hit&&ov(hit,e)){e.alive=false;SFX.stomp();puff(e.x+6,e.y+5,12,e.k==='book'?'#4f78d9':'#fdfdf8',90);continue}
    if(state==='play'&&ov(pb,e)){if(P.vy>40&&P.y+P.h-e.y<8){e.alive=false;P.vy=-240;P.jumps=1;SFX.stomp();puff(e.x+6,e.y+5,12,e.k==='book'?'#4f78d9':'#fdfdf8',90)}else hurt()}}
  // salvataggio
  if(state==='play'&&ov(pb,{x:priPos.x+2,y:priPos.y,w:20,h:29})){state='rescue';rescueT=0;SFX.win();for(let i=0;i<24;i++)parts.push({x:priPos.x+12,y:priPos.y+14,vx:(Math.random()-.5)*160,vy:-Math.random()*160,l:1,c:i%2?'#c9a25a':'#7a5a32'})}
  // particelle
  for(const p of parts){p.vy+=(p.heart?-10:300)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);
  shake=Math.max(0,shake-dt);
  const target=Math.max(0,Math.min(LH-VH,P.y+P.h/2-VH*.56));cam+=(target-cam)*Math.min(1,dt*6);
}

// ---------- disegno
function draw(){
  const cy=Math.round(cam+(shake>0?(Math.random()-.5)*3:0));
  drawSky(cam,t);
  g.drawImage(TORII,122,LH-TS-46-cy);
  const r0=Math.max(0,Math.floor(cy/TS)),r1=Math.min(ROWS-1,Math.floor((cy+VH)/TS));
  for(let r=r0;r<=r1;r++)for(let c=0;c<COLS;c++){const ch=grid[r][c];if(TILES[ch]){const v=ch==='G'||ch==='='?((r*7+c*3)%3):0;
    if(ch==='G'&&r>0&&grid[r-1][c]==='G'){g.fillStyle='#8a5a3c';g.fillRect(c*TS,r*TS-cy,TS,TS)}else g.drawImage(TILES[ch][v],c*TS,r*TS-cy)}}
  for(const l of lanterns){g.drawImage(LANT[l.lit?1:0],l.x,l.y-cy);if(l.lit){g.globalAlpha=.25+.08*Math.sin(t*8);g.fillStyle='#ffcf5a';g.beginPath();g.arc(l.x+7,l.y+9-cy,11,0,7);g.fill();g.globalAlpha=1}}
  for(const b of biscuits)if(!b.got)g.drawImage(BONE,b.x,Math.round(b.y-cy+Math.sin(t*4+b.ph)*1.5));
  for(const e of enemies)if(e.alive){const img=e.k==='book'?BOOK[Math.floor(e.t*5)%2]:PAPER[Math.floor(e.t*6)%2];const x=Math.round(e.x)-2,y=Math.round(e.y)-(e.k==='book'?3:2)-cy;
    if(e.k==='book'&&e.vx<0){g.save();g.translate(x+16,y);g.scale(-1,1);g.drawImage(img,0,0);g.restore()}else g.drawImage(img,x,y)}
  // principessa e gabbia
  const px=Math.round(priPos.x)+2,py=Math.round(priPos.y)-cy;
  g.drawImage(PRI[state==='rescue'||state==='won'?1:Math.floor(t*1.5)%2===0?0:0],px,py);
  if(state!=='rescue'&&state!=='won'){g.fillStyle='#7a5a32';for(let i=0;i<6;i++)g.fillRect(px-3+i*5,py-3,2,33);g.fillStyle='#c9a25a';g.fillRect(px-4,py-4,28,3);g.fillRect(px-4,py+28,28,2);for(let i=0;i<6;i++)g.fillRect(px-3+i*5,py-3,1,33)}
  // giocatore
  if(!(P.inv>0&&Math.floor(t*18)%2)){
    const set=P.face>0?DOG.r:DOG.l;let fr;
    if(P.atk>0)fr=set.atk[0];else if(!P.ground)fr=P.vy<0?set.jump[0]:set.fall[0];else if(Math.abs(P.vx)>12)fr=set.run[Math.floor(P.at*12)%4];else fr=set.idle[Math.floor(P.at*2.2)%2];
    const x=Math.round(P.x+P.w/2),y=Math.round(P.y+P.h)-22-cy;
    if(P.face>0)g.drawImage(fr,x-15,y);else{g.save();g.translate(x+15,y);g.scale(-1,1);g.drawImage(fr,0,0);g.restore()}
    if(P.atk>0){const bx=P.face>0?x+8:x-8;g.fillStyle='#e3ebf3';g.fillRect(P.face>0?bx:bx-12,y+13,12,2);g.fillStyle='#ffffff';g.fillRect(P.face>0?bx:bx-12,y+13,12,1);g.fillStyle=GD;g.fillRect(P.face>0?bx-1:bx,y+12,1,4)}
    if(slashT>0){g.globalAlpha=Math.min(1,slashT*8);const sx=P.face>0?x+2:x-2;if(P.face>0)g.drawImage(SLASH,sx,y+3);else{g.save();g.translate(sx,y+3);g.scale(-1,1);g.drawImage(SLASH,0,0);g.restore()}g.globalAlpha=1}
  }
  for(const p of parts){g.globalAlpha=Math.min(1,p.l*2);g.fillStyle=p.c;if(p.heart){g.drawImage(HEART,Math.round(p.x)-4,Math.round(p.y)-cy-4)}else g.fillRect(Math.round(p.x),Math.round(p.y)-cy,2,2);g.globalAlpha=1}
  // petali
  g.fillStyle='#ffc2d6';for(const p of petals){p.x+=p.s*.35;p.y+=p.s*.5;if(p.y>VH)p.y=-2;if(p.x>VW)p.x=-2;g.fillRect(Math.round(p.x+Math.sin(t*2+p.s*9)*3),Math.round(p.y),2,1)}
  // HUD
  // sotto il tasto "Festa" in alto a sinistra
  g.fillStyle='rgba(14,10,28,.55)';g.fillRect(2,30,72,23);
  for(let i=0;i<3;i++)g.drawImage(i<P.hp?HEART:HEART0,5+i*11,33);
  g.drawImage(BONE,5,43);text('x'+got+'/'+totalB,18,44,'#fdf6ea');
  const m=Math.floor(time/60),s=Math.floor(time%60);g.fillStyle='rgba(14,10,28,.55)';g.fillRect(VW/2-14,2,28,10);text(m+':'+String(s).padStart(2,'0'),VW/2-9,4,'#fdf6ea');
  if(state==='dead'){g.fillStyle='rgba(216,65,75,.25)';g.fillRect(0,0,VW,VH)}
  sc.imageSmoothingEnabled=false;sc.drawImage(buf,0,0,VW,VH,0,0,scr.width,scr.height);
}
let last=performance.now(),acc=0;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120}draw();requestAnimationFrame(loop)}

// ---------- classifica
const KEY='bulldog-samurai-scores';let mem=[];
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return mem}};
const store=a=>{mem=a;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+Math.floor((s%1)*10);
function renderLb(el,hi){const a=load();el.innerHTML='';if(!a.length){const li=document.createElement('li');li.textContent='Ancora nessun tempo';el.appendChild(li);return}
  a.slice(0,10).forEach((r,i)=>{const li=document.createElement('li');if(i===hi)li.className='me';const n=document.createElement('span');n.textContent=(i+1)+'. '+r.n;const v=document.createElement('span');v.textContent=fmt(r.s);li.append(n,v);el.appendChild(li)})}
let final=0;
function showWin(){state='won';final=Math.max(0,time-got*2);$('stats').innerHTML='';[['Tempo',fmt(time)],['Biscotti',got+'/'+totalB],['Punteggio',fmt(final)]].forEach(([k,v])=>{const d=document.createElement('div');d.textContent=k+': '+v;$('stats').appendChild(d)});
  $('saveForm').classList.remove('hide');try{$('nick').value=localStorage.getItem('bs-nick')||''}catch(e){}renderLb($('lbWin'),-1);$('win').classList.remove('hide')}
$('saveForm').addEventListener('submit',e=>{e.preventDefault();const n=$('nick').value.trim().slice(0,12);if(!n)return;try{localStorage.setItem('bs-nick',n)}catch(_){}
  const a=load(),rec={n,s:final,id:Date.now()};a.push(rec);a.sort((x,y)=>x.s-y.s);store(a.slice(0,50));$('saveForm').classList.add('hide');renderLb($('lbWin'),load().findIndex(r=>r.id===rec.id))});
function startGame(){initAudio();reset();state='play';['title','win','lb'].forEach(i=>$(i).classList.add('hide'))}
$('play').onclick=startGame;$('again').onclick=startGame;
$('menu').onclick=()=>{$('win').classList.add('hide');$('title').classList.remove('hide');state='title';reset()};
$('showLb').onclick=()=>{renderLb($('lbList'),-1);$('title').classList.add('hide');$('lb').classList.remove('hide')};
$('lbBack').onclick=()=>{$('lb').classList.add('hide');$('title').classList.remove('hide')};
$('mute').onclick=()=>{music=!music;$('muteX').classList.toggle('hide',music)};
$('tDog').getContext('2d').drawImage(DOG.r.idle[0],0,0);$('tPri').getContext('2d').drawImage(PRI[0],0,0);
resize();reset();requestAnimationFrame(loop);
window.__g={get P(){return P},get state(){return state},set cam(v){cam=v},priPos:()=>priPos};
}
