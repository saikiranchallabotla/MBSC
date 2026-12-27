const pat={};function brick(){if(pat.b)return pat.b;const k=document.createElement('canvas');k.width=56;k.height=40;const g=k.getContext('2d');g.fillStyle='#e6b49e';g.fillRect(0,0,56,40);g.fillStyle='#c4593a';g.fillRect(0,0,52,16);g.fillRect(28,20,28,16);g.fillRect(0,20,24,16);g.fillStyle='#d97050';g.fillRect(0,0,52,4);g.fillRect(28,20,28,4);g.fillRect(0,20,24,4);return pat.b=c.createPattern(k,'repeat')}
function win(x,y,w,h,lit){R(x-7,y-7,w+14,h+14,'#fff',5);const p=R(x,y,w,h,lit?grad(y,y+h,'#fff0b0','#ffc860'):grad(y,y+h,'#bdeaf7','#5aa9cf'),5);clip(p,()=>{c.fillStyle='#ffffff77';c.beginPath();c.moveTo(x+w*.15,y+h);c.lineTo(x+w*.5,y);c.lineTo(x+w*.72,y);c.lineTo(x+w*.37,y+h);c.fill()});P(`M${x+w/2} ${y}V${y+h}`,null,6,'#fff')}
function plant(x,y,s,sw=0){at(x,y,s,()=>{P('M-22 0H22L16 40H-16Z','#a83c20',5);[-.9,-.45,0,.45,.9].forEach(a=>at(0,0,1,()=>P('M0 0Q-18-42 0-84 18-42 0 0Z',a%.9?'#3f9b4c':'#57b860',4),a+sw))})}
// q: absolute times list -> k(i) progress 0..1 per part. origin: bottom centre at ground
function house(k,o={}){const drop=(i,f,d=260)=>{const p=k(i);if(p<=0)return;const e=back(p);c.save();c.globalAlpha*=cl(p*4);c.translate(0,-(1-e)*d);f();c.restore()};
 const rise=(i,x,y,w,h,f)=>{const p=out(k(i));if(p<=0)return;c.save();c.beginPath();c.rect(x-10,y+h*(1-p)-10,w+20,h*p+20);c.clip();f();c.restore()};
 const paint=k(8);
 drop(0,()=>{R(-400,-46,800,46,'#c9c8c3',6);R(-400,-46,800,14,'#e4e3de',0)},-120);
 const col=(x,y,h,i)=>rise(i,x,y,34,h,()=>{R(x,y,34,h,'#c9c8c3',6);R(x+22,y+3,9,h-6,'#a3a29c')});
 const floor=(y,h,ic,iw,is)=>{[-370,-130,110,336].forEach(x=>col(x,y,h,ic));
  if(k(iw)>0)rise(iw,-336,y,672,h,()=>{c.save();c.translate(-336,y);R(0,0,672,h,brick());c.restore();[-130,110].forEach(x=>R(x,y,34,h,'#c9c8c3',5));P(`M-336 ${y}H336V${y+h}H-336Z`,null,6)});
  drop(is,()=>{R(-420,y-36,840,38,'#d6d5d0',6);R(-420,y-10,840,10,'#a3a29c');P(`M-420 ${y-36}h840v38h-840z`,null,6)})};
 floor(-326,280,1,3,2);floor(-622,260,4,6,5);
 if(k(5)>0&&paint<=0)[-360,-120,120,350].forEach(x=>P(`M${x-8} -658v-52M${x+8} -658v-46`,null,6,'#7a4a2c'));
 if(paint>0){const w=io(paint)*900;c.save();c.beginPath();c.moveTo(-450,-900);c.lineTo(-450+w+60,-900);c.lineTo(-450+w-60,20);c.lineTo(-450,20);c.clip();
  R(-372,-326,744,282,'#fff4de',6);R(-372,-622,744,262,'#fff4de',6);R(-130,-326,240,282,'#a83c20',6);R(120,-622,252,262,'#e9734b',6);
  R(-372,-622,744,26,'#00000022');R(-372,-326,744,26,'#00000022');
  R(-430,-362,860,40,'#fff',6);R(-430,-660,860,42,'#fff',6);R(-420,-720,840,62,'#fff4de',6);R(-420,-720,840,14,'#ffc21a',5);R(-400,-46,800,46,'#8e979b',6);
  c.restore()}
 drop(9,()=>{win(-320,-268,150,130,o.lit);win(180,-268,150,130,o.lit);win(170,-560,160,130,o.lit);win(-320,-560,130,150,o.lit);
  R(-62,-250,112,204,'#7a4a2c',6);R(-48,-234,84,86,'#96603a',4);R(-48,-134,84,74,'#96603a',4);C(36,-138,7,'#ffc21a',3);
  R(-130,-560,190,198,o.lit?'#ffd98a':'#8cc8df',6);P('M-35-560V-362',null,6,'#fff')},180);
 drop(10,()=>{R(-160,-452,270,12,'#2c120c');R(-160,-366,270,10,'#2c120c');for(let x=-156;x<112;x+=22)P(`M${x} -446V-362`,null,5);R(-160,-440,270,74,'#bfeaf766');
  at(255,-722,1,()=>{P('M-90 0L-70-62H80L60 0Z','#1f4f94',6);P('M-40 0L-22-62M10 0L28-62M-80-30H70',null,4,'#9cc6f2')});at(-280,-720,1,()=>{R(-46,-84,92,84,'#33302f',6,14);R(-46,-62,92,10,'#5a5654')});
  plant(-240,-42,1.1);plant(130,-42,1.1);plant(-110,-398,.7);plant(80,-398,.7);
  P('M-90 0L-120 60H110L80 0Z','#d8d4cb',6)},120)}
function jcb(t,dig){// origin ground centre
 const a=-.3+Math.sin(dig*TAU)*.26,b=-.12+Math.sin(dig*TAU+1.1)*.3;
 at(-70,-190,1,()=>{at(0,0,1,()=>{P('M-26 10L-150-250-108-272 34-6Z','#ffc21a',7);P('M-8 8L-128-262-108-272 34-6Z','#e0a200');P('M10-20L-84-150',null,14,'#8e979b');
  at(-128,-258,1,()=>{P('M-18-18L20-14-150 176-184 154Z','#ffc21a',7);C(0,0,17,INK);at(-164,164,1,()=>{P('M-10-24L56 6Q50 86-40 92L-92 64-60 48Z','#4a4f52',7);P('M-92 64l-14 18 24-6-4 20 24-10 0 18 22-14',"#c9c8c3",5);if(Math.cos(dig*TAU)<.2)P('M-6-20Q30-40 54 4Z','#7a3a1e',5)},-b)},b)},a)});
 P('M-120-190H190Q214-190 214-160V-84H-130Z','#ffc21a',7);R(-126,-110,338,26,'#e0a200',5);R(134,-176,60,50,'#e0a200',5,8);txt('MBSC',62,-146,44,{f:'Poppins',w:800,c:INK});
 P('M-110-190V-320Q-110-340-90-340H20L52-190Z','#ffc21a',7);P('M-90-206V-316H8L30-206Z','#a9e0f0',6);C(-36,-262,24,SK.b[0],5);P('M-66-266Q-64-300-36-300-8-300-6-266Z','#fff',5);R(-62,-238,52,32,'#ff7a1a',4);
 R(-170,-84,410,84,'#33302f',7,42);for(let i=0;i<6;i++)C(-126+i*64,-42,i%5?20:30,'#8e979b',5);for(let i=0;i<14;i++)R(-150+i*28,-88,12,8,INK)}
