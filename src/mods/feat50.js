// 50-features.js - squid powers (camouflage, glow), whale falls, surface storms, light hazards from above.
// Everything is cheap per frame: parametric motion, small particle pools, own seeded RNG (never the shared R).
(function(){
const SH={api:null,lastSea:0,camo:null,glow:null};
// Capture-phase window listener: runs before the main script's bubble listener, so C (camouflage) and G (glow)
// are taken in the sea act. Everywhere else (shop open, other acts, dead) the key falls through to the game.
addEventListener('keydown',e=>{
  if(e.code!=='KeyC'&&e.code!=='KeyG')return;if(!SH.api||e.metaKey||e.ctrlKey||e.altKey)return;
  const shop=document.getElementById('shop');if(shop&&!shop.hidden)return;
  if(Date.now()-SH.lastSea>400||SH.api.P.dead)return;
  e.stopImmediatePropagation();e.stopPropagation();e.preventDefault();if(e.repeat)return;
  (e.code==='KeyC'?SH.camo:SH.glow)()},true);

(window.SQUID_MODS=window.SQUID_MODS||[]).push(function(api){
SH.api=api;
const {SY,WW,FB,clamp,mixA,hash,OL}=api,Z=api.ZONES,P=api.P;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rr=rng(5050),rnd=(a,b)=>a+rr()*(b-a);
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const SURF0=Math.max(800,Z.SURF[0]+40),SURF1=Z.SURF[1]-60;      // open sea surface (beach and ice sheet excluded)
let fr=0,ctx,W,H,camX,camY,oy,T,pcx=0,pcy=0;
const begin=()=>{ctx=api.ctx;W=api.W;H=api.H;const c=api.cam();camX=c.x;camY=c.y;oy=-camY;T=api.T;
  pcx=Math.round(P.x+P.w/2-camX);pcy=Math.round(P.y+P.h/2)+oy};
const sfx=(...a)=>{try{api.tone(...a)}catch(e){}},nfx=(...a)=>{try{api.noise(...a)}catch(e){}};

// ======================= 1. squid powers =======================
const CAMO_MAX_=()=>360+90*((SH.api.save&&SH.api.save.up&&SH.api.save.up.camo)|0),CAMO_CD_=()=>Math.max(100,240-35*((SH.api.save&&SH.api.save.up&&SH.api.save.up.camo)|0));
let camoOn=false,camoT=0,camoLv=0,camoCd=0,glowOn=false,glowLv=0,lastHp=P.hp;
P.camo=0;P.glow=0;
const denied=()=>sfx(180,.08,'square',.03);
function endCamo(){if(!camoOn)return;camoOn=false;camoCd=CAMO_CD_();P.camo=0;sfx(300,.2,'sine',.03,1.6)}
function toggleCamo(){if(window.__ACT&&window.__ACT()!=='sea'){if(window.__actCamo)window.__actCamo();return}if(camoOn){endCamo();return}
  if(P.dead||camoCd>0||P.inkM<25||P.y+P.h/2<=SY){denied();return}
  camoOn=true;camoT=CAMO_MAX_();P.camo=camoT;P.inkM-=12;glowOn=false;sfx(520,.3,'sine',.04,.5)}
function toggleGlow(){if(window.__ACT&&window.__ACT()!=='sea'){if(window.__actAbility)window.__actAbility();return}if(!glowOn&&P.inkM<5){denied();return}glowOn=!glowOn;if(glowOn)endCamo();sfx(glowOn?660:520,.25,'triangle',.04,glowOn?1.6:.6)}
SH.camo=toggleCamo;SH.glow=toggleGlow;
// touch: two small round buttons next to Hit / Ink (the .pad.r container only shows on touch screens)
const btns={};
try{const bF=document.getElementById('bF'),par=bF&&(bF.parentNode||bF.parentElement);
  if(par&&par.appendChild)for(const [id,lab,aria,fn] of [['bCamo','Camo','Camouflage',toggleCamo],['bGlow','Glow','Glow',toggleGlow]]){
    const b=document.createElement('button');if(!b||!b.addEventListener)continue;b.id=id;b.className='alt';b.textContent=lab;b.setAttribute('aria-label',aria);
    b.style.cssText='width:44px;height:44px;border-radius:50%;font-size:12px;padding:0;align-self:center';
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();fn()});par.appendChild(b);btns[id]=b}}catch(e){}
try{const k=document.querySelector&&document.querySelector('.keys');if(k&&typeof k.textContent==='string'&&k.textContent&&!/G glow/.test(k.textContent))
  k.textContent=k.textContent.replace('C or the chest','E or the chest')+' · C camouflage · G glow'}catch(e){}
const setBtn=(b,on)=>{if(b&&b._on!==on){b._on=on;try{b.classList.toggle('on',on)}catch(e){}}};

// squid silhouette masks (same rows as the hero sprite; canvas 18x30 like the hatted hero, body 6 px down)
const sqTop=[".......oo.......","......oooo......",".....oyoood.....","....ddyooood....","...dddyoooddd...","..dddoyooooddd..",".dddooyoooooddd.","..ddooyooooodd..","....ooyooooo....","....ooyooooo....","....oyoooood....","....oyoooood....","....owkoowkd....","....owkoowkd....","....ooooooodd...",".....dDDDDDd...."];
const sqTent=[["...dDDdDDdDDd...","..dD..dDDd..Dd..",".dD..dD..Dd..Dd.",".Dy..Dy..yD..yD.","..Dy.Dy..yD.yD..","...yy.y..y.yy..."],["....dDDDDDDd....","....dD.DD.Dd....","....D..DD..D....","...dD..DD..Dd...","...Dy..yD..yD...","....y...y...y..."],["...dDDdDDdDDd...","...dD.dDDd.Dd...","..dD..D..D..Dd..","..Dy..Dy.yD..yD.","...y...y..y..y..","................"]];
const masks=[],edges=[];
for(const t of sqTent){const rows=sqTop.concat(t),on=(x,y)=>y>=0&&y<rows.length&&x>=0&&x<16&&rows[y][x]!=='.';
  const m=mkC(18,30),mg=m.getContext('2d'),e=mkC(18,30),eg=e.getContext('2d');mg.fillStyle='#fff';eg.fillStyle='#d8f6ff';
  for(let y=-1;y<=rows.length;y++)for(let x=-1;x<=16;x++){const self=on(x,y),nb=on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1);
    if(self||nb)mg.fillRect(x+1,y+7,1,1);if(!self&&nb&&(x+y)%2===0)eg.fillRect(x+1,y+7,1,1)}
  masks.push(m);edges.push(e)}
const hatMask=masks.map(m=>{const c=mkC(18,30),g=c.getContext('2d');g.drawImage(m,0,0);g.fillStyle='#fff';g.fillRect(2,0,14,9);return c});
const snap=mkC(48,48),snapG=snap.getContext('2d'),cut=mkC(48,48),cutG=cut.getContext('2d');let snapOK=false;
const heroFrame=()=>{const k=api.keys||{},mv=k.u||k.l||k.r||k.d;return mv||P.dash?(Math.floor(P.anim)%2?1:2):(Math.floor(P.anim)%2?0:2)};
function takeSnap(){snapOK=false;if(camoLv<.02||P.dead)return;const src=ctx.canvas||document.getElementById('c');if(!src)return;
  const sx=pcx-24,sy=pcy-26,x0=Math.max(0,sx),y0=Math.max(0,sy),x1=Math.min(W,sx+48),y1=Math.min(H,sy+48);if(x1<=x0||y1<=y0)return;
  snapG.clearRect(0,0,48,48);snapG.drawImage(src,x0,y0,x1-x0,y1-y0,x0-sx,y0-sy,x1-x0,y1-y0);snapOK=true}
function drawCamo(){if(!snapOK)return;const fi=heroFrame(),rot=clamp(P.vx*.3,-.6,.6),sq=P.whack>10?.85:1,hat=api.save&&api.save.hat&&api.save.hat!=='None';
  cutG.setTransform(1,0,0,1,0,0);cutG.globalCompositeOperation='source-over';cutG.clearRect(0,0,48,48);
  cutG.translate(24,26);cutG.rotate(rot);cutG.scale(1/sq,sq);cutG.drawImage((hat?hatMask:masks)[fi],-9,-18);cutG.setTransform(1,0,0,1,0,0);
  cutG.globalCompositeOperation='source-in';cutG.drawImage(snap,0,0);cutG.globalCompositeOperation='source-over';
  ctx.globalAlpha=camoLv*.84;ctx.drawImage(cut,pcx-24,pcy-26);
  ctx.globalAlpha=camoLv*(.2+.12*Math.sin(T*5));ctx.save();ctx.translate(pcx,pcy);ctx.rotate(rot);ctx.scale(1/sq,sq);ctx.drawImage(edges[fi],-9,-18);ctx.restore();ctx.globalAlpha=1}
function drawRing(){if(!camoOn)return;const f=camoT/CAMO_MAX_(),n=12,lit=Math.ceil(f*n),rx=pcx+13,ry=pcy-15,col=f<.25?'#ffb36b':'#7fe3c9';
  for(let i=0;i<n;i++){const a=-Math.PI/2+i/n*Math.PI*2,x=Math.round(rx+Math.cos(a)*5),y=Math.round(ry+Math.sin(a)*5);
    if(i<lit){ctx.fillStyle=col;ctx.fillRect(x,y,2,2)}else{ctx.globalAlpha=.45;ctx.fillStyle='#0b0a10';ctx.fillRect(x,y,2,2);ctx.globalAlpha=1}}}
const SPOTS=[[-5,-9],[5,-9],[-6,-4],[6,-4],[-5,1],[5,1],[0,-13],[-3,6],[3,6],[-6,10],[0,11],[6,10]];
function drawGlowSpots(){if(glowLv<.02||P.dead)return;const rot=clamp(P.vx*.3,-.6,.6),c=Math.cos(rot),s=Math.sin(rot);
  const d=clamp((api.meters(P.y+P.h/2)-30)/2200,0,1),r=(50+90*d)*(.6+.4*glowLv),rg=ctx.createRadialGradient(pcx,pcy,0,pcx,pcy,r);
  rg.addColorStop(0,'rgba(127,243,255,.22)');rg.addColorStop(.35,'rgba(90,190,255,.08)');rg.addColorStop(1,'rgba(60,140,255,0)');
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=glowLv*(.75+.25*d);ctx.fillStyle=rg;ctx.fillRect(pcx-r,pcy-r,r*2,r*2);ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=.1*glowLv;ctx.fillStyle='#7ff3ff';ctx.beginPath();ctx.arc(pcx,pcy,15,0,7);ctx.fill();
  for(let i=0;i<SPOTS.length;i++){const [lx,ly]=SPOTS[i],x=Math.round(pcx+lx*c-ly*s),y=Math.round(pcy+lx*s+ly*c),tw=.5+.5*Math.sin(T*4+i*1.7);
    ctx.globalAlpha=glowLv*(.35+.4*tw);ctx.fillStyle=i%3?'#7ff3ff':'#8fb8ff';ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3);
    ctx.globalAlpha=glowLv*(.6+.4*tw);ctx.fillStyle='#ffffff';ctx.fillRect(x,y,1,1)}
  ctx.globalAlpha=1}

// ======================= 2. whale falls =======================
const whaleRows=["..............................BBBB......","......................BBBBBBBBBBBBBBB...",".................BBBBBBBBBBBBBBBBBBBBBB.","B.........BBBBBBBBBBBBBBBBBBBBBBBBBBBBBB","BB.....BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB","BBB..BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBkBBBB",".BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB","..BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBmmmmm","BBB.BBBbgbgbgbgbgbgbgbgbgbgbgbgbgbgbgbbB","BB...bbbgbgbgbgbgbgbgbgbgbgbgbgbgbgbbbb.","B.....bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb..","........bbbbbbbbbbbbbbbbbbBBBbbbbbbbb...","..........bbbbbbbbbbbbbbbBBBB.bbbb......","...........................BB..........."];
// belly up, with a few raw wounds
const carcRows=whaleRows.slice().reverse().map((r,y)=>[...r].map((ch,x)=>{if(ch==='.'||ch==='k'||ch==='m')return ch;const h=hash(x+7,y+3)%23;
  return (x>8&&x<34&&((x-15)**2/9+(y-5)**2<3||(x-26)**2/6+(y-9)**2<2))?(h%3?'r':'w'):ch}).join(''));
const carc=api.spr(carcRows,{B:'#6f7a88',b:'#d6cabd',g:'#c4a39a',k:'#222222',m:'#4a505c',r:'#a8463e',w:'#e09a92'});
// skeleton on the same 40x14 grid: spine low, ribs arching up, skull and jaw at the head end
const skel=(()=>{const g=[...Array(14)].map(()=>Array(40).fill('.'));const p=(x,y,c='b')=>{if(x>=0&&x<40&&y>=0&&y<14)g[y][x]=c};
  for(let x=3;x<31;x++){p(x,11);if(x%3===0){p(x,12,'c');p(x,10,'c')}}p(0,11);p(1,11,'c');
  [[12,4],[15,6],[18,7],[21,7],[24,6],[27,4]].forEach(([x,h])=>{for(let i=1;i<=h;i++)p(x+(i>h-2?1:0),10-i)});
  ['....bbbb','...bbbbbbb','...bb.bbbbb','..bbbbbbbbb','....bbbbb'].forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='b')p(29+i,8+j)});
  for(let x=30;x<40;x++)p(x,x<32?7:6);for(let i=0;i<4;i++)p(29-i,8-i);p(25,3);p(24,4);
  return api.spr(g.map(r=>r.join('')),{b:'#ece4cc',c:'#cfc4a4'})})();
// ragged flesh left on the bones (stage 2): a chunk at the head and a torn band along the spine
const fleshRows=carcRows.map((r,y)=>[...r].map((ch,x)=>{if(ch==='.'||ch==='k'||ch==='m')return'.';const n=Math.sin(x*.55+y*.9)+Math.sin(x*.21-y*.6)*.8;
  const keep=(x>28&&n>-.6)||(y>=8&&x>4&&x<24&&n>.2)||(x<5&&n>0);return keep?(hash(x,y)%3?'f':'F'):'.'}).join(''));
const flesh=api.spr(fleshRows,{f:'#8f4f4a',F:'#b8706a'});
const sleeper=api.spr(["..........d...............","........ddd...............","d......dddd...............","dd..ggggggggggggggggggg...",".dgggggggggggggggggggggkg.","..dbbbbbbbbbbbbbbbbbbbbbb.",".dd.....b......b.........."],{g:'#4b4a52',d:'#38373e',b:'#6a6872',k:'#9ad8c0'});
const crabS=[api.spr([".c...c.","ccccccc","c.c.c.c"],{c:'#d8644a'}),api.spr(["c.....c","ccccccc",".c.c.c."],{c:'#d8644a'})];
const snailS=api.spr([".ss","sSs"],{s:'#c9b48a',S:'#8a6a4a'});
const WSC=3,WFW=carc.width*WSC,WFH=carc.height*WSC;   // ~126 x 48 px on screen
const AVOID=[[2240,2320],[4270,4730],[4830,5290],[10770,11230],[2430,2580],[4750,4890],[5180,5380],[10660,10850],[11180,11420],
  [3920,3980],[4070,4130],[5250,5430],[10530,10670],[11450,11510],[2110,2170],[2390,2450],[3700,3930],[12150,12380],
  [2580,2810],[3230,3600],[5700,6090],[5720,5930],[6170,6440],[1100,1900]];
const SPOTSWF={};
for(const [zn,z] of [['TWILIGHT',Z.TWILIGHT],['ABYSS',Z.ABYSS],['CANYON',Z.CANYON]]){const L=[];
  for(let x=z[0]+10;x+WFW<z[1];x+=10){if(AVOID.some(([a,b])=>x+WFW>a&&x<b))continue;let mn=1e9,mx=-1e9,ok=true;
    for(let i=0;i<=WFW;i+=4){const f=FB[x+i];if(!api.isFloor(x+i)){ok=false;break}mn=Math.min(mn,f);mx=Math.max(mx,f)}
    if(!ok||mx-mn>50)continue;for(const dx of [10,WFW/2|0,WFW-10])for(let y=SY+30;y<FB[x+dx]-30;y+=24)if(api.S(x+dx,y)){ok=false;break}
    if(ok)L.push(x)}
  if(L.length)SPOTSWF[zn]=L}
const falls=[];let nextFall=60*35;
function spawnFall(at){const zs=Object.keys(SPOTSWF);if(!zs.length)return null;const cx=P.x+P.w/2;
  let zn=zs[0],bd=1e9;for(const k of zs){const z=Z[k],d=Math.abs(cx-(z[0]+z[1])/2);if(d<bd){bd=d;zn=k}}
  const L=SPOTSWF[zn].filter(x=>!falls.some(f=>Math.abs(f.x-x)<WFW+40));if(!L.length)return null;
  const x=at??L[Math.floor(rr()*L.length)],gx=x+(WFW>>1);let s=0;for(let i=0;i<=WFW;i+=6)s+=FB[x+i];
  const f={x,cx:gx,gy:Math.round(s/(WFW/6+1))+4,tilt:Math.atan2(FB[x+WFW-4]-FB[x+4],WFW-8),y:SY+40,vy:.2,st:'sink',t:0,sd:rr()*99,zone:zn};
  if(falls.length>=2){const i=falls.findIndex(o=>!api.vis(o.cx,o.gy,200));if(i<0)return null;falls.splice(i,1)}
  falls.push(f);return f}
const WF_S1=60*100,WF_S2=60*220;   // fresh carcass, then bones with worms, then a clean skeleton that stays
const stageOf=f=>f.st==='sink'?0:f.t<WF_S1?1:f.t<WF_S2?2:3;
function updateFalls(){if(--nextFall<=0){nextFall=spawnFall()?60*rnd(240,330):60*20}
  const cx=P.x+P.w/2,cy=P.y+P.h/2;
  for(const f of falls){if(f.st==='sink'){f.vy=Math.min(.7,f.vy+.0008);f.y+=f.vy;if(f.y>=f.gy){f.y=f.gy;f.st='floor';
        if(api.vis(f.cx,f.gy,120))for(let i=0;i<26;i++){const a=rr()*Math.PI;api.splash(f.cx+rnd(-WFW/2,WFW/2),f.gy-2,Math.cos(a)*rnd(.3,1.2),-Math.sin(a)*rnd(.2,.9),rnd(40,80),'#8a8578')}}}
    else f.t++;
    if(!f.seen&&Math.abs(cx-f.cx)<WFW/2+170&&Math.abs(cy-(f.y-20))<190){f.seen=1;api.discover('Whale fall','A dead whale can feed deep-sea life for decades: hagfish and sharks first, then crabs and bone worms, then bacteria.')}}}
function drawFall(f){const st=stageOf(f),sx=f.cx-camX,sy=f.y+oy;if(sx<-WFW-140||sx>W+WFW+140||sy<-90||sy>H+90)return;
  const t=T+f.sd,tilt=f.st==='sink'?Math.sin(t*.4)*.12:f.tilt;
  // sleeper sharks circle the fresh carcass (behind on the far side of the loop)
  const sharks=pass=>{if(st!==1)return;for(let i=0;i<2;i++){const a=t*.18+i*Math.PI,far=Math.sin(a)<0;if(far!==(pass===0))continue;
      const x=sx+Math.cos(a)*(WFW*.75),y=sy-30-i*14+Math.sin(a)*10,fl=-Math.sin(a)<0;ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(fl?-2:2,2);ctx.drawImage(sleeper,-13,-4);ctx.restore()}};
  sharks(0);
  ctx.save();ctx.translate(Math.round(sx),Math.round(sy));ctx.rotate(tilt);
  if(st<=1)ctx.drawImage(carc,-WFW/2,-WFH+6,WFW,WFH);else{if(st===2)ctx.drawImage(flesh,-WFW/2,-WFH+6,WFW,WFH);ctx.drawImage(skel,-WFW/2,-WFH+6,WFW,WFH)}
  if(st===2)for(let i=0;i<22;i++){const rib=i%3===0,bx=rib?-WFW/2+(12+3*(hash(i,7)%6))*WSC+1:-WFW/2+(4+hash(i,7)%26)*WSC,by=rib?-WFH+6+(10-hash(i,9)%4)*WSC:-WFH+6+11*WSC-1,sw=Math.sin(t*2+i)>0?1:0;
    ctx.fillStyle=OL;ctx.fillRect(bx-1,by-4,4,5);ctx.fillStyle='#e8243a';ctx.fillRect(bx,by-3,2,3);ctx.fillStyle='#ff9aa8';ctx.fillRect(bx-sw+1,by-4,2,1)}
  if(st===3){for(let i=0;i<30;i++){const bx=-WFW/2+hash(i,21)%WFW,w=3+hash(i,22)%9;ctx.fillStyle=i%3?'#f2eedc':i%2?'#ffc94a':'#ff9e3a';ctx.fillRect(bx,3-(hash(i,23)%3),w,2)}}
  ctx.restore();
  // hagfish swarm (fresh) and a few left on the bones
  const nh=st===1?14:st===2?4:0;
  for(let i=0;i<nh;i++){const a=t*(i%2?.7:-.55)+i*2.1,rx=WFW*(.25+.2*((i*37)%5)/5),hx=sx+Math.cos(a)*rx,hy=sy-16+Math.sin(a*1.3+i)*14,dir=Math.cos(a+1.57)*(i%2?1:-1)>0?1:-1;
    for(let pass=0;pass<2;pass++)for(let k=0;k<11;k++){const px=Math.round(hx-dir*k),py=Math.round(hy+Math.sin(t*7+k*.6+i)*1.5);if(pass===0){ctx.fillStyle=OL;ctx.fillRect(px-1,py-1,3,4)}else{ctx.fillStyle=k<2?'#f0c4bc':'#d49a94';ctx.fillRect(px,py,1,2)}}}
  if(st>=2){for(let i=0;i<(st===2?5:3);i++){const x=sx-WFW*.45+((hash(i,41)%100)/100)*WFW*.9+Math.sin(t*.25+i)*12;ctx.drawImage(crabS[Math.floor(t*3+i)%2],Math.round(x),Math.round(sy+1-3))}
    for(let i=0;i<(st===2?7:4);i++){const x=sx-WFW*.4+((hash(i,51)%100)/100)*WFW*.8+Math.sin(t*.05+i)*4;ctx.drawImage(snailS,Math.round(x),Math.round(sy-6-(hash(i,52)%10)))}}
  sharks(1);
  // gas bubbles while it sinks
  if(f.st==='sink'){ctx.fillStyle='#cfefff';for(let i=0;i<6;i++){const k=(t*30+i*17)%60;ctx.fillRect(Math.round(sx-20+hash(i,61)%40),Math.round(sy-WFH-k),1,1)}}}
function fallLights(L){for(const f of falls){const st=stageOf(f),sx=f.cx-camX,sy=f.y+oy;if(sx<-WFW-120||sx>W+WFW+120||sy<-120||sy>H+120)continue;
  L(sx,sy-18,st===3?95:80,st===3?.55:.38);if(st===3)for(let i=0;i<30;i+=3){const bx=-WFW/2+hash(i,21)%WFW;L(sx+bx*Math.cos(f.tilt),sy+bx*Math.sin(f.tilt)+2,20,.6)}}}
function fallGlow(){for(const f of falls){if(stageOf(f)!==3)continue;const sx=f.cx-camX,sy=f.y+oy;if(sx<-WFW||sx>W+WFW||sy<-60||sy>H+60)continue;
  ctx.save();ctx.translate(Math.round(sx),Math.round(sy));ctx.rotate(f.tilt);
  for(let i=0;i<30;i++){if(i%3===0)continue;const bx=-WFW/2+hash(i,21)%WFW,w=3+hash(i,22)%9;ctx.globalAlpha=.35+.25*Math.sin(T*1.5+i);ctx.fillStyle=i%2?'#ffc94a':'#f2eedc';ctx.fillRect(bx,3-(hash(i,23)%3),w,2)}
  ctx.restore();ctx.globalAlpha=1}}

// ======================= 3. storms =======================
const STORM_DUR=60*62,RAMP=60*8;
let stormT=0,nextStorm=60*110,stormK=0,wind=1,flash=0,nextBolt=0,bolt=null,crew=null;
const stir=[];
const fishS=api.spr([".ww....","bbbbbbk","..ww..."],{b:'#4f7fb8',w:'#cfe6ff',k:'#111111'});
const dolS=api.spr([".........dd......","........ddd......","d...dddddddddd...","ddddddddddddddkd.","d...gggggggggggdd","..........g......"],{d:'#6f86a0',g:'#c9d6e2',k:'#111111'});
const gullS=api.spr([".....w..",".....wwy","wgwwwww.",".wwwww.."],{w:'#f4f4f4',g:'#9aa4ae',y:'#ffb02e'});
function startStorm(){stormT=STORM_DUR;wind=rr()<.5?-1:1;nextBolt=60*rnd(6,10);crew=null}
const openSea=x=>x>SURF0&&x<SURF1&&FB[x|0]>SY+20;
function makeCrew(){const c=camX+W/2,side=rr()<.5?-1:1;if(!openSea(c))return null;
  const birds=[];for(let i=0;i<4;i++){const x=c+side*rnd(30,W/2-20);if(openSea(x))birds.push({x,p:rr()*6,y:0})}
  return{x:c,fish:[0,1,2].map(i=>({x:c-side*(W/2+40+i*40),dir:side,ph:rr()*90})),dol:{x:c+side*(W/2+60),dir:-side,ph:0},birds}}
function updateStorm(){
  if(stormT>0){stormT--;stormK=Math.min(1,(STORM_DUR-stormT)/RAMP,stormT/RAMP);if(!stormT){nextStorm=60*rnd(150,240);crew=null;bolt=null}}
  else{stormK=0;if(--nextStorm<=0)startStorm()}
  if(flash>0)flash=Math.max(0,flash-.06);
  if(stormK<=0)return;
  const surfNear=camY<SY+60;
  if(stormK>.7&&--nextBolt<=0){nextBolt=60*rnd(5,11);flash=1;const bx=camX+rnd(W*.1,W*.9);const pts=[[bx,-10]];let x=bx;for(let y=-10;y<SY;y+=4){x+=rnd(-3,3);pts.push([x,y])}bolt={pts,l:14};
    const near=clamp(1-api.meters(P.y+P.h/2)/250,0,1);if(near>0){const d=rnd(.4,1.6);nfx(1.6,.05*near,110,d);sfx(48,1.4,'sine',.06*near,.6,d)}}
  if(bolt&&--bolt.l<=0)bolt=null;
  // stirred shallows: sand off a shallow floor, bubbles under the chop, a sideways push near the top
  if(camY<SY+260&&stir.length<140)for(let i=0;i<3;i++){if(rr()>stormK*.8)continue;const x=camX+rr()*W;
    if(rr()<.5){const fy=FB[x|0];if(fy-SY<320&&fy>SY+10&&fy+oy<H+10)stir.push({x,y:fy-rr()*28,vx:wind*rnd(.2,.8),vy:rnd(-.25,.05),l:rnd(60,140),s:1})}
    else if(openSea(x))stir.push({x,y:SY+rnd(4,60),vx:wind*rnd(.1,.4),vy:-rnd(.2,.5),l:rnd(50,110),s:0})}
  for(let i=stir.length-1;i>=0;i--){const s=stir[i];s.x+=s.vx;s.y+=s.vy;if(--s.l<=0||s.y<SY+1||api.S(s.x,s.y))stir.splice(i,1)}
  const cy=P.y+P.h/2;if(!P.dead&&cy>SY&&cy<SY+80)P.vx+=wind*.022*stormK*(1-(cy-SY)/80);
  // storm-only animals ride the waves near the camera
  if(surfNear&&stormK>.5&&(!crew||Math.abs(crew.x-camX-W/2)>900))crew=makeCrew();
  if(crew){for(const f of crew.fish){f.x+=f.dir*2.3;f.ph++;if(Math.abs(f.x-camX-W/2)>W/2+200){f.x=camX+W/2-f.dir*(W/2+30);f.ph=rr()*40}}
    crew.dol.x+=crew.dol.dir*1.6;crew.dol.ph+=1;if(Math.abs(crew.dol.x-camX-W/2)>W/2+260){crew.dol.dir*=-1}
    for(const b of crew.birds){b.p+=.05;if(stormK<.4)b.y-=.6}}}
function drawStormBack(){if(stormK<=0)return;const sky=SY+oy;
  if(sky>0){ctx.fillStyle=`rgba(28,32,44,${.55*stormK})`;ctx.fillRect(0,0,W,sky);
    ctx.globalAlpha=.85*stormK;for(let i=0;i<Math.ceil(W/26)+2;i++){const x=Math.round(((i*26-camX*.2+fr*.15*wind)%(W+52)+W+52)%(W+52))-26,h=hash(i,77),y=oy+1+h%4,w=26+h%14;
      ctx.fillStyle='#262a36';ctx.fillRect(x,y,w,5);ctx.fillRect(x+4,y+5,w-10,2);ctx.fillStyle='#363b4a';ctx.fillRect(x+3,y-2,w-8,2)}ctx.globalAlpha=1}
  const top=Math.max(0,sky);if(top<H){ctx.fillStyle=`rgba(4,10,24,${.22*stormK})`;ctx.fillRect(0,top,W,H-top)}}
function drawStir(){if(!stir.length)return;for(const s of stir){const x=Math.round(s.x-camX),y=Math.round(s.y+oy);if(x<0||x>=W||y<0||y>=H)continue;ctx.fillStyle=s.s?'#b8a676':'#cfefff';ctx.fillRect(x,y,1,1)}}
function drawStormSurface(){if(stormK<=0)return;const sky=SY+oy,dl=api.daylight();
  // chop: bigger waves and whitecaps on top of the normal surface line
  const A=3.4*stormK,wc=mixA('#2a5a80','#4f97c6',dl);
  for(let x=0;x<W;x++){const wx=x+camX;if(!openSea(wx))continue;const c=A*(.55+.45*Math.sin(wx/37+T*.7))*(Math.sin(wx/11-T*2.6*wind)*.6+Math.sin(wx/5.3+T*3.9)*.4);if(c<=.4)continue;
    const h=Math.round(c);ctx.fillStyle=wc;ctx.fillRect(x,sky-h,1,h);if(c>A*.5){ctx.fillStyle='#e8f6ff';ctx.fillRect(x,sky-h,1,1)}}
  if(sky>0){// rain and rain rings
    const n=Math.round(110*stormK*W/420);ctx.fillStyle='#b9c8dc';ctx.globalAlpha=.55;
    for(let i=0;i<n;i++){const h=hash(i,5),x=((h%W)+fr*1.6*wind+((h>>8)%40))%W,y=((h>>4)%(sky+20)+fr*(6+(h>>12)%3))%(sky+20)-10;const xx=(Math.round(x)+W)%W;ctx.fillRect(xx,Math.round(y),1,3);ctx.fillRect(xx+(wind>0?-1:1),Math.round(y)-2,1,2)}
    ctx.globalAlpha=1;const m=Math.round(18*stormK);
    for(let i=0;i<m;i++){const per=26,k=(fr+i*7)%per,cyc=Math.floor((fr+i*7)/per),x=hash(i,cyc)%W,wx=x+camX;if(!openSea(wx))continue;const r=k/per*5;ctx.globalAlpha=.7*(1-k/per);ctx.fillStyle='#e8f6ff';
      ctx.fillRect(Math.round(x-r),sky,1,1);ctx.fillRect(Math.round(x+r),sky,1,1);ctx.fillRect(Math.round(x-r/2),sky-1,1,1);ctx.fillRect(Math.round(x+r/2),sky-1,1,1)}ctx.globalAlpha=1;
    if(bolt&&flash>.25){ctx.fillStyle='#ffffff';for(let i=1;i<bolt.pts.length;i++){const [x0,y0]=bolt.pts[i-1],[x1,y1]=bolt.pts[i];const ax=Math.round(x0-camX),ay=Math.round(y0+oy),bx=Math.round(x1-camX),by=Math.round(y1+oy);
      if(ay>sky)break;for(let s=0;s<=4;s++)ctx.fillRect(Math.round(ax+(bx-ax)*s/4),Math.round(ay+(by-ay)*s/4),1,1)}}}
  if(crew){const a=Math.min(1,stormK*2);ctx.globalAlpha=a;
    for(const b of crew.birds){const x=Math.round(b.x-camX),bob=Math.round(Math.sin(b.p+b.x*.05)*1.3*stormK);if(x<-10||x>W+10)continue;ctx.drawImage(gullS,x,sky-5+bob+Math.round(b.y))}
    for(const f of crew.fish){const k=f.ph%90;if(k>42)continue;const u=k/42,x=Math.round(f.x-camX),y=Math.round(sky-2-Math.sin(u*Math.PI)*12);if(x<-10||x>W+10)continue;
      ctx.save();ctx.translate(x,y);if(f.dir<0)ctx.scale(-1,1);ctx.drawImage(fishS,-4,-2);ctx.restore();if(k===41)api.splash(f.x,SY-1,0,-.8,14)}
    const d=crew.dol;for(let i=0;i<3;i++){const ph=(d.ph+i*28)%150,jump=ph<46,u=ph/46,x=Math.round(d.x-camX-d.dir*i*26);if(x<-30||x>W+30)continue;
      const y=jump?Math.round(sky+2-Math.sin(u*Math.PI)*15):sky+8+Math.round(Math.sin(d.ph*.05+i)*2),ang=jump?(u-.5)*1.4:0;
      ctx.save();ctx.translate(x,y);ctx.scale(d.dir<0?-1.3:1.3,1.3);ctx.rotate(ang);ctx.drawImage(dolS,-9,-3);ctx.restore();if(jump&&Math.abs(ph-45)<.5)api.splash(d.x-d.dir*i*26,SY-1,0,-1,16)}
    ctx.globalAlpha=1}}
function drawStormFlash(){if(flash<=0)return;const sf=clamp(1-camY/320,0,1);if(sf<=0)return;const f=flash>.55?flash:flash*(Math.sin(fr*1.3)>0?1:.4);
  ctx.fillStyle=`rgba(225,235,255,${.32*f*sf})`;ctx.fillRect(0,0,W,H)}

// ======================= 4. hazards from above (hooks and small nets) =======================
const boatS=api.spr(["......hhhh............","......hwwh............","......hhhh............","bbbbbbbbbbbbbbbbbbbbbb",".BBBBBBBBBBBBBBBBBBBB.","..BBBBBBBBBBBBBBBBBB.."],{b:'#e8e2cc',B:'#c0392b',h:'#5c4033',w:'#bfe9ff'});
const trawlS=api.spr(["...........................m................","...........................m................","..........................mmm...............","...........hhhhhhh.........m................","...........hwwwwwh.........m................","...........hhhhhhh........mmm...............","....aa.....hhhhhhhh........m................","....aa.....hhhhhhhh........m................","tttttttttttttttttttttttttttttttttttttttttttt",".rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr.","..RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR..","...RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR..."],{t:'#d9d4cc',r:'#2f6b8a',R:'#1d4a63',h:'#e8e2cc',w:'#7fd3ff',m:'#6b6b6b',a:'#c9a227'});
const NW=36,NH=24;let hz=null,nextHz=60*30,netHint=false,snag=0,netT=0,wig=0,prevCode=0,heldNet=null;
const SAFE=[[7400,8860]];                                     // spawn and the shell shop
function hzOK(x){return x>SURF0+60&&x<SURF1-60&&!SAFE.some(([a,b])=>x>a&&x<b)&&FB[x|0]-SY>160}
function spawnHz(){const cx=P.x+P.w/2,cy=P.y+P.h/2;if(P.dead||cy<=SY||api.meters(cy)>90||!hzOK(cx))return false;
  const net=rr()<.4,dir=rr()<.5?1:-1;
  if(net){const nd=clamp(cy+rnd(-10,30),SY+40,Math.min(FB[cx|0]-40,api.yAt(80)));if(nd<SY+40)return false;
    hz={k:'net',dir,x:dir>0?camX-80:camX+W+80,v:dir*.45,ny:SY+8,nd,t:0}}
  else{const tx=clamp(cx+(rr()<.5?-1:1)*rnd(30,110),camX+30,camX+W-30);if(!hzOK(tx))return false;
    const hd=clamp(cy+rnd(-20,30),SY+30,Math.min(FB[tx|0]-30,api.yAt(90)));hz={k:'hook',dir,x:dir>0?camX-40:camX+W+40,tx,hy:SY-10,hd,ph:'come',t:0}}
  return true}
const tipX=h=>h.x+(h.dir>0?22:0)+h.dir*6;           // rod tip just past the bow
function updateHz(){const cx=P.x+P.w/2,cy=P.y+P.h/2;
  if(!hz){if(--nextHz<=0){nextHz=spawnHz()?60*rnd(25,45):60*4}}
  else if(hz.k==='hook'){const h=hz;h.t++;
    if(h.ph==='come'){const goal=h.tx-(h.dir>0?28:-6);h.x+=Math.sign(goal-h.x)*Math.min(1.1,Math.abs(goal-h.x));if(Math.abs(goal-h.x)<.5){h.ph='lower';h.hy=SY-10}}
    else if(h.ph==='lower'){h.hy+=.45;if(h.hy>=h.hd){h.ph='hold';h.t=0}}
    else if(h.ph==='hold'){if(h.t>60*8)h.ph='reel'}
    else if(h.ph==='reel'){h.hy-=h.used?2:.9;if(h.hy<=SY-10){h.hy=SY-10;h.ph='go'}}
    else{h.x+=h.dir*1.2;if(Math.abs(h.x-camX-W/2)>W/2+80)hz=null}
    if(hz&&(h.ph==='lower'||h.ph==='hold')){const hx=tipX(h),hy=h.hy+Math.sin(T*2)*2;
      if(!h.used&&!P.dead&&!P.inv&&Math.hypot(hx-cx,hy+3-cy)<7){const hp=P.hp;api.hurt(1,hx,hy,'Snagged on a fishing hook');if(P.hp<hp){h.used=1;snag=60;h.sx=hx;h.sy=hy;endCamo()}}}
    if(hz&&Math.abs(h.x-cx)>900&&!api.vis(h.x,SY,60))hz=null}
  else{const n=hz;n.t++;n.x+=n.v;if(n.t<60*4)n.ny=Math.min(n.nd,n.ny+.5);else if(n.ny<n.nd)n.ny+=.5;
    const nx=n.x+(n.dir>0?-NW-30:44+30);n.nx=nx;
    if(!n.torn&&!netT&&!P.dead&&cx>nx&&cx<nx+NW&&cy>n.ny&&cy<n.ny+NH){netT=150;wig=0;prevCode=0;heldNet=n;endCamo();sfx(220,.25,'triangle',.04,.7);
      if(!netHint){netHint=true;api.toast('Caught in a net. Wiggle or ink to break free')}}
    if((n.dir>0&&n.x>camX+W+120)||(n.dir<0&&n.x<camX-160)||Math.abs(n.x-cx)>1200)hz=null}
  if(snag>0){snag--;P.vx*=.3;P.vy*=.3;const tx=hz&&hz.k==='hook'?tipX(hz):cx,ty=hz&&hz.k==='hook'?hz.hy+4:cy;const nx=P.x+(tx-cx)*.2,ny=P.y+(ty-cy)*.2;if(!api.S(nx+P.w/2,ny+P.h/2))P.x=nx,P.y=ny}
  if(netT>0){netT--;const k=api.keys||{},code=(k.l?1:0)|(k.r?2:0)|(k.u?4:0)|(k.d?8:0);if(code&&code!==prevCode)wig++;prevCode=code;
    P.vx*=.72;P.vy*=.72;if(heldNet&&!api.S(cx+heldNet.v,cy))P.x+=heldNet.v*.9;
    if(wig>=6||P.dash>0||netT<=0||P.dead){netT=0;if(heldNet){heldNet.torn=1;for(let i=0;i<10;i++)api.splash(cx,cy,rnd(-1,1),rnd(-1,1),20,'#c9c19a')}heldNet=null;sfx(440,.12,'square',.03,1.5)}}}
function drawHzWater(){if(!hz)return;
  if(hz.k==='hook'&&(hz.ph==='lower'||hz.ph==='hold'||hz.ph==='reel')){const x=Math.round(tipX(hz)-camX),y1=Math.round(hz.hy+Math.sin(T*2)*2+oy),y0=SY-12+oy;if(x<-4||x>W+4)return;
    ctx.fillStyle='#e8eef4';ctx.globalAlpha=.75;for(let y=Math.max(y0,-1);y<y1&&y<H;y+=1)ctx.fillRect(x,y,1,1);ctx.globalAlpha=1;
    if(y1>-6&&y1<H+6){ctx.fillStyle=OL;ctx.fillRect(x-2,y1,5,6);ctx.fillStyle='#c9d0d8';ctx.fillRect(x,y1,1,5);ctx.fillRect(x-1,y1+4,3,1);ctx.fillRect(x-1,y1+2,1,2);ctx.fillStyle='#ff6f91';ctx.fillRect(x+1,y1+1,1,2);
      if(Math.sin(T*6)>.7){ctx.fillStyle='#ffffff';ctx.fillRect(x+2,y1-1,1,1)}}}
  if(hz.k==='net'&&hz.nx!=null){const n=hz,x=Math.round(n.nx-camX),y=Math.round(n.ny+oy),sternX=Math.round(n.x-camX+(n.dir>0?2:42));if(x>W+10||x+NW<-10||y>H+10)return;
    ctx.fillStyle='#8a8370';for(const ax of [x,x+NW]){const steps=24;for(let i=0;i<=steps;i++)ctx.fillRect(Math.round(sternX+(ax-sternX)*i/steps),Math.round(SY+oy+(y-SY-oy)*i/steps),1,1)}
    ctx.globalAlpha=.85;ctx.fillStyle='#c9c19a';
    for(let j=0;j<=NH;j+=4){const sag=Math.round(Math.sin(T*1.5+j*.3)*1.5);for(let i=0;i<=NW;i+=1)if(!(n.torn&&i>12&&i<22&&j>6&&j<18))ctx.fillRect(x+i,y+j+sag,1,1)}
    for(let i=0;i<=NW;i+=4){const sag=Math.round(Math.sin(T*1.5+i*.2)*1.5);for(let j=0;j<=NH;j+=1)if(!(n.torn&&i>12&&i<22&&j>6&&j<18))ctx.fillRect(x+i,y+j+sag,1,1)}
    ctx.globalAlpha=1;ctx.fillStyle='#ff9e3a';for(let i=0;i<=NW;i+=6)ctx.fillRect(x+i-1,y-1,3,2);ctx.fillStyle='#5a6070';for(let i=2;i<NW;i+=8)ctx.fillRect(x+i,y+NH+1,2,2)}}
function drawHzSurface(){if(!hz)return;const sky=SY+oy,bob=Math.round(Math.sin(T*2.2)*.8);
  if(hz.k==='hook'){const x=Math.round(hz.x-camX);if(x<-30||x>W+30)return;ctx.save();ctx.translate(x,sky-6+bob);if(hz.dir<0){ctx.translate(boatS.width,0);ctx.scale(-1,1)}ctx.drawImage(boatS,0,0);ctx.restore();
    const tx=Math.round(tipX(hz)-camX),bx=Math.round(hz.x-camX+(hz.dir>0?14:10));ctx.fillStyle='#5c4033';for(let i=0;i<=6;i++)ctx.fillRect(Math.round(bx+(tx-bx)*i/6),sky-7-i+bob,1,1);
    ctx.fillStyle='#ffd23f';ctx.fillRect(x+(hz.dir>0?8:12),sky-8+bob,2,2)}
  else{const x=Math.round(hz.x-camX);if(x<-50||x>W+50)return;ctx.save();ctx.translate(x,sky-9+bob);if(hz.dir<0){ctx.translate(trawlS.width,0);ctx.scale(-1,1)}ctx.drawImage(trawlS,0,0);ctx.restore()}}

// ======================= module hooks =======================
return{
  update(){fr++;SH.lastSea=Date.now();{const c=api.cam();camX=c.x;camY=c.y;oy=-camY;W=api.W;H=api.H;T=api.T}
    // powers
    const cy=P.y+P.h/2;
    if(camoOn){camoT--;P.inkM=Math.max(0,P.inkM-.3*(1-.17*((api.save.up&&api.save.up.camo)|0)));P.camo=Math.max(1,camoT);if(camoT<=0||P.inkM<=0||P.dead||P.hp<lastHp||cy<=SY)endCamo()}else{P.camo=0;if(camoCd>0)camoCd--}
    camoLv+=((camoOn?1:0)-camoLv)*.12;if(camoLv<.01)camoLv=0;
    if(glowOn){P.inkM=Math.max(0,P.inkM-.14);if(P.inkM<=0||P.dead)glowOn=false}
    glowLv+=((glowOn?1:0)-glowLv)*.08;if(glowLv<.01)glowLv=0;P.glow=glowOn?Math.max(.01,glowLv):glowLv>.05?glowLv:0;
    lastHp=P.hp;setBtn(btns.bCamo,camoOn);setBtn(btns.bGlow,glowOn);
    updateFalls();updateStorm();updateHz()},
  drawBack(){begin();drawStormBack()},
  draw(){begin();for(const f of falls)drawFall(f);drawStir();drawHzWater();takeSnap()},
  lights(L){begin();fallLights(L);
    if(glowLv>.01&&!P.dead){const d=clamp((api.meters(P.y+P.h/2)-30)/2200,0,1),r=(60+120*d)*(.6+.4*glowLv);L(pcx,pcy,r,.85*glowLv);L(pcx,pcy,r*.45,.9*glowLv)}
    if(hz&&hz.k==='hook'&&hz.ph!=='come'&&hz.ph!=='go')L(tipX(hz)-camX,hz.hy+oy+3,10,.5)},
  drawGlow(){begin();fallGlow();drawCamo();drawGlowSpots();drawRing();drawStormFlash()},
  drawSurface(){begin();drawStormSurface();drawHzSurface()},
  _dbg:{storm:()=>{startStorm()},whale:x=>spawnFall(x),falls,spots:SPOTSWF,age:(n)=>{for(const f of falls){if(f.st==='sink'){f.y=f.gy;f.st='floor'}f.t+=n}},
    hook:()=>{nextHz=0;hz=null;return updateHz(),hz},net:()=>{hz=null;nextHz=0;for(let i=0;i<20&&!(hz&&hz.k==='net');i++){hz=null;nextHz=0;updateHz()}return hz},
    get hz(){return hz},set hz(v){hz=v},get state(){return{camoOn,camoT,camoLv,camoCd,glowOn,glowLv,stormK,stormT,flash,snag,netT,crew:!!crew,falls:falls.length}},camo:toggleCamo,glow:toggleGlow,
    get stormT(){return stormT},set stormT(v){stormT=v}}};
});
})();
