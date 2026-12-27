const DUR=35;
const blink=t=>{const u=t%2.6;return u>2.45};
function phone(x,y,s,name,t,t0,i){const k=back(pr(t,t0,.28));if(k<=0)return;at(x,y+Math.sin(t*5+i)*7,k*s,()=>{P('M-168-58Q-168-84-142-84H142Q168-84 168-58V34Q168 60 142 60H20L-14 100-20 60H-142Q-168 60-168 34Z','#fff',7);c.save();c.translate(-112,-12);c.rotate(Math.sin(t*38+i)*.16);R(-20,-36,40,72,INK,0,9);R(-14,-27,28,48,['#ffc21a','#7fd0ea','#ff8a5c'][i%3]);c.restore();txt(name,34,-10,54,{c:INK,max:220,ls:1})},Math.sin(t*20+i*2)*.02)}
function s1(t){ // stress
 c.fillStyle=grad(0,H,'#3b3560','#6d5a8c','#a98aa8');c.fillRect(0,0,W,H);
 c.save();c.globalAlpha=.16;c.fillStyle='#fff';for(let y=0;y<34;y++)for(let x=0;x<20;x++){c.beginPath();c.arc(x*58+(y%2)*29,y*58,4+y*.42,0,TAU);c.fill()}c.restore();
 for(let i=0;i<9;i++)P(`M${i*130+20} 0V${260+rnd(i)*280}`,null,5,'#2a254a');
 const sh=Math.sin(t*34)*(t>1.2?5:0);
 at(540+sh,1170,1.7,()=>{body(LADY);head({...LADY,m:t>1.9?'open':'wavy',ang:-1.1,by:-6,sweat:t,lx:Math.sin(t*5)*7,ly:-4,eo:.92,blink:blink(t+.6)});fist(-92,142,.95,'a',-.3);fist(92,142,.95,'a',.3)},Math.sin(t*3)*.02);
 title('BUILDING A HOUSE?',250,128,t,.1,{c:'#fff',o:INK,o2:'#a83c20'});
 [['MASON?',215,520,.9],['PLUMBER?',850,560,1.2],['PAINTER?',205,790,1.5],['WELDER?',880,840,1.8],['JCB?',190,1060,2.05],['WIRING?',890,1110,2.3]].forEach(([n,x,y,t0],i)=>phone(x,y,1.02,n,t,t0,i));
 title('SO MANY CALLS!',1600,140,t,2.5,{c:'#ffc21a',r:.03})}
function s2(t){ // hero reveal
 c.fillStyle=grad(0,H,'#ff8a1f','#ffc21a','#ff6a1a');c.fillRect(0,0,W,H);speed(540,980,t,'#fff',100,520);speed(540,980,t+3,'#a83c20',34,640);
 const z=1.95+(1-out(pr(t,0,.3)))*1.6+t*.05;
 at(540,1080,z,()=>{body(ENG);head({...ENG,m:'grin',ang:1,blink:t<.25});});
 const k=back(pr(t,.45,.3));if(k>0){at(905,1330,2.1*k,()=>{limb([[0,60],[50,260]],62,'#2a5fa8');R(-40,54,80,34,'#fff3a0',5,8);thumb(0,-10,1.05,'b',.06)})}
 const g=pr(t,.5,.5);if(g>0&&g<1)star(655,1090,130*Math.sin(g*Math.PI),'#fff',g*2);
 title('ONE TEAM.',300,190,t,.15,{c:'#fff',o:INK,o2:'#a83c20'});title('WHOLE HOUSE!',500,170,t,.6,{})}
function insert(o,t,x=880,y=1330,s=.92,m='smile'){at(x,y+Math.sin(t*4)*5,s,()=>{body(ENG);head({...ENG,m:Math.sin(t*16)>0&&t>.5&&t<2.6?'open':m,ang:.35,blink:blink(t),...o})},Math.sin(t*2)*.02)}
function s3(t){ // plan
 c.fillStyle='#174a8c';c.fillRect(0,0,W,H);c.strokeStyle='#ffffff20';c.lineWidth=2;for(let i=0;i<34;i++){c.beginPath();c.moveTo(0,i*60);c.lineTo(W,i*60);if(i<19){c.moveTo(i*60,0);c.lineTo(i*60,H)}c.stroke()}
 step('STEP 1','PLAN',t,.05);title('DRAW FIRST!',440,150,t,.2);
 const ln=(d,L,a,dur,w=9,col='#fff')=>{const k=pr(t,a,dur);if(k<=0)return;c.setLineDash([L*io(k),9999]);P(d,null,w,col);c.setLineDash([])};
 at(480,1100,1.02,()=>{const p=back(pr(t,.1,.4));c.scale(p,p);R(-400,-330,800,640,'#1f5dab',7,8,'#fff');
  ln('M-330-260H330V240H-330Z',2320,.3,.9,13);ln('M-40-260V-40M-40 60V240',480,.8,.6,11);ln('M-330 20H-130M-60 20H330',620,1,.6,11);
  ln('M-130 20A70 70 0 0 1-60-50V20',190,1.4,.4,5,'#9fe0ff');ln('M-40-40H40A80 80 0 0 1-40 40',300,1.5,.4,5,'#9fe0ff');
  ln('M-330-292H330M-330-304V-280M330-304V-280',720,1.7,.4,4,'#ffc21a');
  [['BEDROOM',-185,-110],['HALL',150,-110],['KITCHEN',-185,140],['BATH',150,140]].forEach(([n,x,y],i)=>{const k=back(pr(t,1.7+i*.14,.25));if(k>0)txt(n,x,y,52,{s:k,ls:2,c:'#ffc21a'})});
 });
 const px=Math.min(1,t/1.8);if(t<2)at(480+Math.sin(t*5)*300,1080+Math.cos(t*4)*220,1.3,()=>{P('M0 0L18-44 40-34Z','#f0c090',5);P('M18-44L98-226 124-214 40-34Z','#ffc21a',6);P('M98-226l8-20 27 12-9 20z','#e8705f',5)});
 insert({},t,900,1480,.95);
 sub(['A change on paper costs','much less than on site'],560,t,1.0)}
function s4(t){ // dig
 sky(t,'#2f86d6','#a8def5','#fff3d6',-60);city(1300,'#a9cfe0');
 c.fillStyle='#b9502f';c.fillRect(0,1290,W,640);c.fillStyle='#d06a44';c.fillRect(0,1290,W,16);
 // cut section
 c.fillStyle='#8f3019';c.fillRect(0,1420,W,500);c.fillStyle='#6f2412';c.fillRect(0,1580,W,400);for(let i=0;i<46;i++){const x=rnd(i)*W,y=1430+rnd(i+50)*440;C(x,y,6+rnd(i+9)*13,i%2?'#c2593a88':'#e0a28066',0,5+rnd(i)*7)}
 const d=io(pr(t,.2,2.2));P(`M40 1290L${70} ${1290+190*d}H${450}L480 1290Z`,'#4d170a');P(`M40 1290L70 ${1290+190*d}H450L480 1290`,null,7);
 const f=back(pr(t,2.3,.4));if(f>0)[150,370].forEach(x=>{c.save();c.beginPath();c.rect(0,1100,W,380);c.clip();at(x,1480,1,()=>{R(-68,-44,136,44,'#d6d5d0',6);R(-24,-230,48,190,'#c9c8c3',6);[-12,0,12].forEach(u=>P(`M${u}-232v-44`,null,6,'#7a4a2c'))},0,f);c.restore()});
 at(735,1294,1.08,()=>jcb(t,Math.min(t*.62,1.25)));insert({},t,880,1640,.82);
 if(t<2.3)for(let i=0;i<16;i++){const u=(t*1.1+rnd(i))%1;C(330+(rnd(i+7)-.5)*300,1290-u*230*rnd(i+3)+u*u*150,9+rnd(i)*13,i%2?'#8f3019':'#c2593a',4)}
 step('STEP 2','GROUND',t,.05);title('STRONG BASE!',440,150,t,.2);sub(['Test the soil before','you lay the foundation'],560,t,.9)}
const T5=[.0,.35,.85,1.25,1.85,2.3,2.7,2.3,3.9,4.75,5.15];
function s5(t){ // rise
 sky(t);city(1440,'#b4d8e6');c.fillStyle='#a83c20';c.fillRect(0,1430,W,500);c.fillStyle='#c2593a';c.fillRect(0,1430,W,14);c.fillStyle='#8f3019';c.fillRect(0,1560,W,400);
 const sh=T5.some(x=>t>x+.2&&t<x+.32)?Math.sin(t*90)*7:0;
 at(540,1440+sh,1.12,()=>{const k=i=>pr(t,T5[i],i==8?.8:.4);house(k)});
 T5.forEach((x,i)=>{const u=pr(t,x+.18,.6);if(u>0&&u<1&&i!=8)for(let j=0;j<8;j++){const a=j/8*TAU;c.save();c.globalAlpha=(1-u)*.6;const y=[1430,1300,1070,1300,960,730,960,900,0,1200,900][i];C(540+Math.cos(a)*(360+u*170),y+Math.sin(a)*50,(1-u)*26+4,'#fff');c.restore()}});
 // watering the slab (curing)
 if(t>2.7&&t<3.9)for(let i=0;i<34;i++){const u=(t*1.6+rnd(i))%1;C(130+u*(200+rnd(i+3)*560),720-u*180*rnd(i)-60*Math.sin(u*Math.PI)+u*u*90,8,'#7fd0ff',3)}
 insert({},t,900,1600,.8,'grin');
 step('STEP 3','BUILD',t,.05);
 if(t<3)title('FLOOR BY FLOOR!',440,140,t,.2);else title('LOOKING GOOD!',440,145,t,3.9);
 if(t<3.8)sub(['Water new concrete daily','so it grows strong'],560,t,1.6)}
function s6(t){ // wires then interior
 const fin=pr(t,3,.55);
 const room=()=>{c.fillStyle='#fbe9cd';c.fillRect(0,0,W,1400);c.fillStyle='#17867a';c.fillRect(0,640,W,760);for(let i=0;i<14;i++){c.fillStyle='#0f6c62';c.fillRect(i*80,640,5,760)}
  c.fillStyle='#c98f5a';c.fillRect(0,1400,W,520);for(let i=0;i<8;i++)P(`M${540+(i-4)*150} 1400L${540+(i-4)*420} 1920`,null,4,'#a56f40');R(0,1384,W,20,'#fff',4);
  const l=pr(t,3.5,.15);c.save();c.globalAlpha=.55*l;c.fillStyle=grad(760,1400,'#fff2b0','#fff2b000');c.beginPath();c.moveTo(470,800);c.lineTo(610,800);c.lineTo(900,1500);c.lineTo(180,1500);c.fill();c.restore();
  P('M540 640V750',null,8);P('M450 815Q450 745 540 745 630 745 630 815Z','#ffc21a',7);C(540,820,24,l?'#fffbe0':'#ddd',5);
  win(70,790,230,300,1);R(740,850,290,180,INK,6,8);R(752,862,266,156,'#5aa9cf');logo(845,898,2.5);
  at(480,1500,1,()=>{const k=back(pr(t,3.25,.4));c.scale(k,k);R(-330,-240,660,200,'#e9734b',8,40);R(-380,-150,90,170,'#d15a34',8,34);R(290,-150,90,170,'#d15a34',8,34);R(-296,-110,292,96,'#f28a63',7,22);R(4,-110,292,96,'#f28a63',7,22);R(-300,-16,600,40,'#d15a34',7,12);R(-230,-196,110,104,'#ffc21a',6,20);R(140,-196,110,104,'#fff4de',6,20)});
  const k=back(pr(t,3.45,.4));if(k>0)plant(960,1470,2.4*k,Math.sin(t*2)*.05);
  for(let i=0;i<12;i++){const u=(t*.8+rnd(i))%1;star(90+rnd(i+5)*900,700+rnd(i+9)*750,30*Math.sin(u*Math.PI),'#fff',u)}};
 const wall=()=>{c.save();c.scale(1.6,1.6);c.fillStyle=brick();c.fillRect(0,0,W,H);c.restore();c.fillStyle='#2c120c55';c.fillRect(0,0,W,H);
  const L=(d,n,a,col,hi)=>{const k=pr(t,a,1.3);if(k<=0)return;c.setLineDash([n*k,9999]);P(d,null,40,INK);P(d,null,28,col);P(d,null,7,hi);c.setLineDash([]);if(k>=.99){c.setLineDash([26,150]);c.lineDashOffset=-t*420;P(d,null,11,'#fff');c.setLineDash([]);c.lineDashOffset=0}};
  L('M-20 860H300V1130',610,.3,'#ffc21a','#fff0a8');L('M300 860H560V1010',420,.7,'#ffc21a','#fff0a8');L('M1100 780H820V1330H620',1050,.4,'#1f8fd6','#a9e4ff');L('M820 1090H960V1500',560,.9,'#1f8fd6','#a9e4ff');
  const b=pr(t,1.65,.15);if(b>0){c.save();c.globalAlpha=.55;C(560,1100,150+Math.sin(t*20)*8,'#fff2a0');c.restore()}
  R(530,1000,60,44,'#4a4f52',6,8);C(560,1096,56,b?'#fff6c0':'#cfd6d8',7);P('M544 1100l10-22 12 22 10-22',null,5);
  R(238,1120,124,150,'#fff',7,14);R(276,1158,48,74,b?'#8fe0a0':'#d9dde0',5,8);
  at(620,1330,1,()=>{R(-60,-26,90,52,'#c9d2d6',7,10);R(-60,0,40,56,'#c9d2d6',7,8);R(-52,-60,34,34,'#a83c20',6,6);if(t>1.7)for(let i=0;i<4;i++){const u=(t*2+i/4)%1;C(-40,64+u*190,10,'#7fd0ff',4,16)}})
  insert({},t,870,1560,.9,'grin')};
 if(fin<1)wall();if(fin>0){const x=-300+fin*1700;clip(`M-10-10H${x+160}L${x-160} 1930H-10Z`,room);if(fin<1)P(`M${x+160}-10L${x-160} 1930`,null,34,'#fff')}
 if(t<3){step('STEP 4','WIRES + PIPES',t,.05);title('HIDE THEM INSIDE!',440,140,t,.2);sub(['Finish wiring and pipes','before the plaster'],560,t,.8)}
 else{step('STEP 5','INTERIORS',t,3.15);title('READY TO LIVE!',440,150,t,3.4,{o:INK})}}
function s7(t){ // family
 c.fillStyle=grad(0,1500,'#3d3f8f','#e8668a','#ffb45a');c.fillRect(0,0,W,H);
 c.save();c.globalAlpha=.8;C(540,1080,300,'#ffe9a0');c.restore();c.save();c.globalAlpha=.75;cloud(130+t*10,1270,1.3);cloud(960-t*8,1270,1.4);c.restore();
 for(let i=0;i<26;i++)star(rnd(i)*W,rnd(i+20)*600+60,9+9*Math.sin(t*4+i),'#fff');
 c.fillStyle='#4a8a4a';c.fillRect(0,1340,W,600);c.fillStyle='#64a858';c.fillRect(0,1340,W,18);
 at(540,1350,1.02+t*.012,()=>house(()=>1,{lit:1}));
 const hop=i=>-Math.abs(Math.sin(t*5+i*.8))*20,e=i=>out(pr(t,.15+i*.12,.45));
 at(215,1530+hop(0)+(1-e(0))*600,1.02,()=>{body(DAD);head({...DAD,m:'grin',happy:t>1.6,ang:0,by:-6})},.03);
 at(850,1545+hop(1)+(1-e(1))*600,1.0,()=>{body(LADY);head({...LADY,m:'grin',happy:1,by:-8,sway:Math.sin(t*3)*8})},-.03);
 at(535,1700+hop(2)*2+(1-e(2))*600,.84,()=>{limb([[-120,230],[-190,90],[-170,-60]],54,KID.shirt);limb([[120,230],[190,90],[170,-60]],54,KID.shirt);hand(-170,-110,1.1,'k',-.2);at(170,-110,1,()=>hand(0,0,1.1,'k'),.2,1);body(KID);head({...KID,m:'grin',ang:0,by:-10,blink:blink(t)})});
 for(let i=0;i<40;i++){const u=(t*.28+rnd(i))%1;at(rnd(i+3)*W+Math.sin(t*2+i)*50,u*2000-60,1,()=>P('M0-16Q16 0 0 16-16 0 0-16Z',['#ffc21a','#ff9ab5','#fff','#ff8a3c'][i%4]),t*3+i)}
 title('WELCOME HOME!',300,165,t,.25,{c:'#fff',o:INK,o2:'#a83c20'})}
function s8(t){ // end card
 c.fillStyle='#ffc21a';c.fillRect(0,0,W,H);speed(540,860,t*.35,'#ffd35a',60,430);
 c.fillStyle='#a83c20';c.fillRect(0,1510,W,420);P('M-20 1512H1100',null,8);
 const k=back(pr(t,.05,.4));at(540,400,k,()=>{R(-128,-128,256,256,INK,0,10);logo(-119,-119,7)});
 title('MBSC',650,230,t,.25,{r:0,c:INK,o:'#fff',ow:20,o2:'#ffc21a'});const a=out(pr(t,.45,.4));c.save();c.globalAlpha=a;txt('CONSTRUCTIONS',540,800,82,{f:'Poppins',w:800,c:INK,ls:6,max:900});txt('One contractor for your whole house',540,888,45,{f:'Poppins',w:700,c:'#7d2814',max:920});c.restore();
 ['PLAN','DIG','BUILD','WIRE','INTERIORS'].forEach((s,i)=>{const k=back(pr(t,.8+i*.13,.3));if(k<=0)return;const y=i<3?1005:1105,w=[190,170,210,190,310][i];at([326,530,744,373,647][i],y,k,()=>{R(-w/2,-40,w,80,'#fff',6,14);txt(s,0,3,50,{c:INK,ls:2,max:w-30})})});
 const b=back(pr(t,1.6,.35))*(1+Math.max(0,Math.sin(t*TAU))*.025);if(t>1.6)at(540,1262,b,()=>{R(-440,-62,880,124,INK,0,24);txt('mbscconstructions.com',0,4,62,{f:'Poppins',w:800,c:'#fff',max:800})});
 const d=out(pr(t,1.95,.4));c.save();c.globalAlpha=d;txt('Banjara Hills, Hyderabad',540,1390,46,{f:'Poppins',w:700,c:INK});c.restore();
 at(540,1720+(1-out(pr(t,.3,.5)))*500,.95,()=>{body(ENG);head({...ENG,m:'grin',ang:.2,happy:t>2.6&&t<3.6,blink:blink(t)});limb([[158,270],[250,210],[225,70]],58,'#2a5fa8');at(222,10,1,()=>hand(0,0,1.15,'b'),Math.sin(t*8)*.25)})}
const SC=[[0,s1],[4,s2],[6,s3],[10,s4],[14,s5],[20,s6],[26,s7],[30,s8]];
function render(t){c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;let i=SC.length-1;while(t<SC[i][0])i--;const u=t-SC[i][0];c.save();SC[i][1](u);c.restore();
 // swipe over each cut
 SC.slice(1).forEach(([b],j)=>{const k=(t-b+.2)/.4;if(k<=0||k>=1)return;if(j==0){c.fillStyle=`rgba(255,255,255,${1-Math.abs(k-.5)*2})`;c.fillRect(0,0,W,H);return}
  const x=lerp(-1800,1700,k);[['#a83c20',-90],['#fff',-30],['#ffc21a',60]].forEach(([col,o])=>P(`M${x+o-200}-10H${x+o+1500}L${x+o+1200} 1930H${x+o-500}Z`,col))});}
