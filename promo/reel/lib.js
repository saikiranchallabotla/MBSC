const W=1080,H=1920,INK='#2c120c',TAU=Math.PI*2;
const cv=document.getElementById('c'),c=cv.getContext('2d');
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),pr=(t,a,d)=>cl((t-a)/d);
const io=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,3);
const back=x=>x<=0?0:x>=1?1:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const lerp=(a,b,k)=>a+(b-a)*k;
function at(x,y,s,f,r=0,sy=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);f();c.restore()}
function P(d,fill,lw=0,st=INK){const p=typeof d==='string'?new Path2D(d):d;if(fill){c.fillStyle=fill;c.fill(p)}if(lw){c.strokeStyle=st;c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.stroke(p)}return p}
function R(x,y,w,h,fill,lw=0,r=0,st=INK){const p=new Path2D();r?p.roundRect(x,y,w,h,r):p.rect(x,y,w,h);return P(p,fill,lw,st)}
function C(x,y,r,fill,lw=0,ry=r,st=INK){const p=new Path2D();p.ellipse(x,y,r,ry,0,0,TAU);return P(p,fill,lw,st)}
function clip(d,f){c.save();c.clip(typeof d==='string'?new Path2D(d):d);f();c.restore()}
function grad(y0,y1,...s){const g=c.createLinearGradient(0,y0,0,y1);s.forEach((k,i)=>g.addColorStop(i/(s.length-1),k));return g}
function limb(pts,w,col,o=6){const p=new Path2D();p.moveTo(...pts[0]);if(pts.length==3)p.quadraticCurveTo(...pts[1],...pts[2]);else p.lineTo(...pts[1]);c.lineCap=c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=w+o*2;c.stroke(p);c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
function txt(s,x,y,size,o={}){s=tr(s);if(isTe(s)){size*=.88;y+=size*.13;o={...o,f:'Tel',w:800,ls:0}}c.save();c.translate(x,y);c.rotate(o.r||0);const k=o.s??1;c.scale(k,k);c.font=`${o.w||400} ${size}px ${o.f||'Bangers'}`;c.textAlign=o.a||'center';c.textBaseline='middle';c.lineJoin='round';if(o.ls)c.letterSpacing=o.ls+'px';
 if(o.max){const m=c.measureText(s).width;if(m>o.max)c.scale(o.max/m,o.max/m)}
 if(o.o2){c.strokeStyle=o.o2;c.lineWidth=(o.ow||16)+18;c.strokeText(s,0,0)}
 if(o.o){c.strokeStyle=o.o;c.lineWidth=o.ow||16;c.strokeText(s,0,0)}c.fillStyle=o.c||'#fff';c.fillText(s,0,0);c.restore()}
// pop-in title
function title(s,y,size,t,t0,o={}){const k=back(pr(t,t0,.32));if(k<=0)return;txt(s,W/2,y,size,{max:930,ls:3,o:INK,ow:22,o2:'#fff',c:'#ffc21a',r:-.035,s:k,...o})}
function sub(lines,y,t,t0){lines.forEach((s,i)=>{s=tr(s);const k=out(pr(t,t0+i*.18,.35));if(k<=0)return;c.save();c.globalAlpha=k;c.font=isTe(s)?'800 46px Tel':'700 46px Poppins';const w=Math.min(960,c.measureText(s).width+64),yy=y+i*84;c.translate((1-k)*-120,0);R(W/2-w/2,yy-38,w,76,'#fffffff2',5,14);txt(s,W/2,yy+3,46,{f:'Poppins',w:700,c:INK,max:900});c.restore()})}
function step(n,s,t,t0){const k=out(pr(t,t0,.35));if(k<=0)return;c.save();c.translate((1-k)*-700,0);P('M60 236H560L528 322H60Z','#a83c20',7);txt(tr(n)+'  '+tr(s),92,281,54,{a:'left',ls:2,c:'#fff',max:isTe(tr(s))?390:420});c.restore()}
function speed(cx,cy,t,col,n=90,inner=420){const s=Math.floor(t*15);c.fillStyle=col;for(let i=0;i<n;i++){const a=(i+rnd(i+s*7))/n*TAU,r=inner*(.85+rnd(i*3+s)*.8),w=.006+rnd(i+s*3)*.016;c.beginPath();c.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);c.lineTo(cx+Math.cos(a-w)*2300,cy+Math.sin(a-w)*2300);c.lineTo(cx+Math.cos(a+w)*2300,cy+Math.sin(a+w)*2300);c.fill()}}
function star(x,y,r,col='#fff',rot=0){at(x,y,r,()=>P('M0-1Q.12-.12 1 0 .12.12 0 1-.12.12-1 0-.12-.12 0-1Z',col),rot)}
function cloud(x,y,s,a=1){at(x,y,s,()=>{c.globalAlpha*=a;const q='M-250 60Q-290-10-210-30-200-110-110-100-70-190 30-160 110-190 140-100 220-110 225-30 290-10 250 60Z';P(q,'#fff');clip(q,()=>{c.fillStyle='#b9dcef';c.beginPath();c.ellipse(20,95,330,75,0,0,TAU);c.fill();c.fillStyle='#ffffff';[-160,-40,90,190].forEach((u,i)=>{c.beginPath();c.arc(u,10-(i%2)*18,52,0,TAU);c.fill()})})})}
function sky(t,a='#2f86d6',b='#8fd3f2',d='#f3fbff',cy=0){c.fillStyle=grad(0,1500,a,b,d);c.fillRect(0,0,W,H);cloud(230+t*9,820+cy,1.15,.95);cloud(900-t*7,960+cy,1.3);cloud(560+t*5,1130+cy,1.5,.9)}
function city(y,col){c.fillStyle=col;for(let i=0;i<13;i++){const h=110+rnd(i+4)*230;c.fillRect(i*88-20,y-h,74,h)}c.fillStyle='#ffffff55';for(let i=0;i<13;i++)for(let j=0;j<3;j++)for(let k=0;k<2;k++)c.fillRect(i*88-6+k*28,y-95+j*30,14,16)}
function logo(x,y,s){at(x,y,s,()=>{R(0,0,34,34,'#a83c20');P('M6 28V8l11 9 11-9v20h-6V19l-5 4-5-4v9z','#fff')})}
/* ---------- anime characters: head is ~200 wide, origin at face centre ---------- */
const SK={a:['#f0b48c','#d18a63'],b:['#e5a57b','#bf7a54'],k:['#f3bd97','#d5926b']};
function eye(sx,o){const op=o.blink?0.06:(o.eo??1);c.save();c.translate(sx*47,20);c.scale(sx,1);
 if(o.happy){P('M-30 8Q0-34 30 6',null,9);P('M26 0L38-6',null,6);c.restore();return}
 if(op<.1){P('M-28 6Q0 20 30 4',null,8);c.restore();return}
 c.save();c.scale(1,op);const e='M-27 0Q-22-36 6-36 32-34 30 2 26 33 2 34-22 32-27 0Z';P(e,'#fff');
 clip(e,()=>{const lx=(o.lx||0)*sx,ly=o.ly||0;c.save();c.translate(lx,ly);C(2,2,22,INK,0,31);const g=c.createLinearGradient(0,-26,0,32);g.addColorStop(0,'#3a1a10');g.addColorStop(.55,o.iris||'#8a4a22');g.addColorStop(1,o.iris2||'#f0a24a');C(2,2,19,g,0,28);C(2,0,9,'#1d0a06',0,14);C(-6*sx+2,-13,8,'#fff',0,10);C(10*sx+0,15,4.500,'#fff');c.restore();c.fillStyle='#5a2a2044';c.fillRect(-40,-40,80,14)});
 P('M-30 0Q-24-40 8-40 36-38 34-4',null,o.f?10:8);if(o.f)P('M32-16L44-24M33-6L45-10',null,6);P('M-10 35Q6 38 20 30',null,3.500);c.restore();c.restore()}
function brow(sx,o){c.save();c.translate(sx*47,-34+(o.by||0));c.scale(sx,1);const a=o.ang||0;P(`M-26 ${8*a}Q4 -12 32 ${-10*a}`,null,o.f?7:11,o.hair||INK);c.restore()}
function mouth(m){if(m=='smile')P('M-22 78Q0 96 22 78',null,6);
 else if(m=='grin'){const q='M-34 70Q0 78 34 70 28 108 0 108-28 108-34 70Z';P(q,'#8a2620');clip(q,()=>{R(-40,66,80,15,'#fff');C(0,110,20,'#e8705f',0,14)});P(q,null,5.500)}
 else if(m=='open'){const q='M-20 74Q0 66 20 74 22 104 0 106-22 104-20 74Z';P(q,'#8a2620');clip(q,()=>C(0,106,14,'#e8705f'));P(q,null,5.500)}
 else if(m=='wavy')P('M-26 86Q-18 74-9 86T9 86 26 84',null,6);
 else P('M-14 84L14 82',null,6)}
function head(o){const s=SK[o.skin||'a'],h=o.hair||'#2a1a1c',h2=o.hair2||'#5b3a3a';
 if(o.f){if(!o.hb)hairB(o)}
 else P('M-104-30Q-122 40-96 74L96 74Q122 40 104-30Z',h,6);
 if(0){const sw=0;P(`M-112-40Q-150 120-128 250Q-60 280 0 262 60 280 ${128+sw} 250 150 120 112-40Z`,h,6)}
 // ears
 [-1,1].forEach(k=>{C(k*97,26,17,s[0],6,26);C(k*97,28,7,s[1],0,13);if(o.f)C(k*100,60,7,'#ffc21a',4)});
 const f='M-96-60Q-100 20-84 58Q-60 104 0 128 60 104 84 58 100 20 96-60Q0-130-96-60Z';P(f,s[0]);
 clip(f,()=>{c.fillStyle=s[1];c.globalAlpha*=.75;c.beginPath();c.moveTo(-110,-90);c.lineTo(110,-90);c.lineTo(110,-32);c.lineTo(60,-18);c.lineTo(20,-34);c.lineTo(-20,-14);c.lineTo(-60,-32);c.lineTo(-110,-8);c.fill();c.beginPath();c.moveTo(110,-20);c.quadraticCurveTo(72,60,20,140);c.lineTo(120,140);c.fill()});P(f,null,6);
 c.save();c.globalAlpha*=.5;C(-60,62,19,'#f0705a',0,9);C(60,62,19,'#f0705a',0,9);c.restore();
 eye(-1,o);eye(1,o);P('M2 50L-5 60 3 62',null,4,'#8a4a30');mouth(o.m);
 if(o.f)C(0,-28,6,'#a81f20');
 if(o.stub)P('',null);
 // fringe
 if(o.helmet){P('M-102-48L-98 26Q-86 0-80-34L-58 4-44-40-20-6-6-44 22-4 36-42 58 6 74-36Q88 0 98 26L102-48Z',h,6);
  P('M-60-40L-54-16M30-40L26-20',null,4,h2)}
 else if(o.f){P('M-106 40Q-126-100-30-136 60-154 100-80 122-20 106 40 92 0 80-34 30-44 4-96-20-40-78-26-94 0-106 40Z',h,6);P('M-76-78Q-40-116 4-120M36-116Q66-106 82-76',null,9,h2);P('M4-96Q8-120 2-138',null,4)}
 else{P('M-106 26L-126-34-108-46-128-96-92-94-84-142-46-122-14-164 16-128 62-152 72-110 116-112 106-64 128-36 106 24 88-30 66 2 46-46 22-2 0-46-26 0-44-44-66 0-84-30Z',h,6);P('M-80-84L-58-106M-30-104L-6-126M40-108L58-120',null,8,h2)}
 brow(-1,o);brow(1,o);
 if(o.helmet){const q='M-116-46Q-124-176 0-182 124-176 116-46Q0-84-116-46Z';P(q,'#ffc21a');clip(q,()=>{c.fillStyle='#e0a200';c.beginPath();c.moveTo(40,-190);c.quadraticCurveTo(84,-110,74,-40);c.lineTo(140,-30);c.lineTo(140,-190);c.fill();P('M-84-84Q-86-136-44-156',null,13,'#fff3bd')});P(q,null,7);
  P('M-22-180Q0-192 22-180L20-74Q0-78-20-74Z','#ffd55e',6);P('M-134-34Q-130-60-108-62 0-98 108-62 130-60 134-34 0-76-134-34Z','#ffc21a',7);logo(-19,-140,1.12)}
 if(o.sweat){[[-118,-40],[122,-70]].forEach(([x,y],i)=>at(x,y+(o.sweat*30+i*12)%36,1,()=>P('M0-24Q18 4 0 14-18 4 0-24Z','#9fe0ff',4)))}
}
// bust: neck at 0,120 ; shoulders ~ y190 ; body to y 560
function hairB(o){const sw=o.sway||0;P(`M-112-40Q-150 120-128 250Q-60 280 0 262 60 280 ${128+sw} 250 150 120 112-40Z`,o.hair,6)}
function body(o){const s=SK[o.skin||'a'];if(o.hb)hairB(o);P('M-34 90V176H34V90Z',s[1],6);
 const b=o.f?'M-34 160Q-120 176-138 236L-122 600H122L138 236Q120 176 34 160 0 206-34 160Z':'M-38 156Q-150 172-172 240L-150 600H150L172 240Q150 172 38 156 0 190-38 156Z';
 P(b,o.shirt);clip(b,()=>{c.fillStyle='#00000026';c.beginPath();c.moveTo(70,140);c.quadraticCurveTo(50,400,80,620);c.lineTo(220,620);c.lineTo(220,140);c.fill();
  if(o.vest){c.fillStyle='#ff7a1a';c.fillRect(-190,140,120,480);c.fillRect(70,140,120,480);c.fillStyle='#dd5d0a';c.fillRect(120,140,80,480);c.fillStyle='#fff3a0';c.fillRect(-190,330,120,34);c.fillRect(70,330,120,34);c.fillRect(-128,140,26,480);c.fillRect(100,140,26,480);P('M-70 140V620M70 140V620',null,6)}
  if(o.f&&o.dup){c.fillStyle=o.dup;c.beginPath();c.moveTo(-150,170);c.lineTo(-70,150);c.quadraticCurveTo(30,330,150,470);c.lineTo(150,600);c.quadraticCurveTo(-40,420,-150,170);c.fill();P('M-70 160Q30 330 150 470M-150 190Q-40 420 150 600',null,5)}});
 P(b,null,7);if(!o.f)P('M-38 158L-14 214 0 190 14 214 38 158',o.shirt,6)}
function fist(x,y,s,skin='a',r=0){at(x,y,s,()=>{R(-34,-32,68,64,SK[skin][0],6,22);P('M-14-30V-4M6-30V-4M24-26V-6',null,4);P('M-34 6Q-6-4 4 12 0 28-26 24',SK[skin][0],5)},r)}
function thumb(x,y,s,skin,r=0){at(x,y,s,()=>{limb([[-20,-6],[-22,-66]],30,SK[skin][0],6);R(-42,-22,84,84,SK[skin][0],6,24);for(let i=0;i<4;i++)R(-8,-20+i*20,54,22,SK[skin][0],5,11)},r)}
function hand(x,y,s,skin='a',r=0){at(x,y,s,()=>{for(let i=0;i<4;i++)limb([[-24+i*16,-10],[-32+i*21,-58+Math.abs(i-1.4)*9]],13,SK[skin][0],4);limb([[24,8],[48,-14]],14,SK[skin][0],4);R(-32,-22,62,56,SK[skin][0],0,20);P('M-32 0Q-32 34 0 34 30 34 30 6',null,5)},r)}
const ENG={skin:'b',helmet:1,shirt:'#2a5fa8',vest:1,iris:'#7a3f1c',iris2:'#ffb04a',hair:'#1f1a26',hair2:'#4d4468'};
const LADY={f:1,hb:1,skin:'a',shirt:'#17867a',dup:'#ffc21a',hair:'#26151a',hair2:'#6b3f4a',iris:'#6a3820',iris2:'#e59a5a'};
const DAD={skin:'b',shirt:'#f2ead8',hair:'#1e1719',hair2:'#54424a',iris:'#5a3420',iris2:'#cf8a4a'};
const KID={skin:'k',shirt:'#e8573a',hair:'#3a1f16',hair2:'#7d4a34',iris:'#7a4320',iris2:'#ffb86a'};
