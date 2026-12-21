// surface.js - busy surface life: recurring named boats, surfers, seaplane, gulls and a diving pelican.
// Owns all moving surface traffic. Everything lives in world coords on the waterline (world y = api.SY).
(window.SQUID_MODS=window.SQUID_MODS||[]).push(function(api){
'use strict';
const SY=api.SY,R=api.R,rand=api.rand,spr=api.spr;
const QS=new URLSearchParams(location.search);
const DEBUG=QS.get('surfdebug')==='1';      // debug only: fast spawns + window.__surf inspector
const DEBUG_NIGHT=QS.get('surfnight')==='1'; // debug only: force night lamps
const MAX=7,FAR=700,LIT='#ffe27a',SK='#f1c27d',SK2='#c68642';
const Z=()=>api.ZONES;
const surfZ=()=>Z().SURF;                                   // boats only here
const breakZ=()=>{const b=Z().BEACH,s=Z().SURF;return[Math.max(b[0],b[1]-250),s[0]]}; // surf break: shallows off the beach
const look=(list,pal,lit)=>list.map(rows=>{const d=spr(rows,pal);return{d,n:lit?spr(rows,Object.assign({},pal,lit)):d}});
function stamp(rows,parts){const g=rows.map(r=>r.split(''));for(const[pr,x,y,map]of parts)pr.forEach((r,j)=>{for(let i=0;i<r.length;i++){const ch=r[i];if(ch==='.')continue;while(g.length<=y+j)g.push([]);const row=g[y+j];while(row.length<=x+i)row.push('.');row[x+i]=(map&&map[ch])||ch}});return g.map(r=>r.join(''))}
const UP=['s.s','sHs','.s.','.X.','l.l'],DOWN=['...','.H.','.s.','sXs','.l.'];

// ---------------- sprites ----------------
const jski=['.......hh.......','.......hs.......','......bbb.......','......bb.s......','..jjjjbbjjj.....','.jjjjjjjjjjjjj..','JJJJJJJJJJJJJJJw','.JJJJJJJJJJJJJ..'];
const jski2=jski.slice();jski2[3]='......bbs.......';
const jenny=jski.slice();jenny[0]='........hh......';jenny[1]='......hhhs......';
const jenny2=jenny.slice();jenny2[1]='.....hhhhs......';
const gil=['r.......CCC........m........','.r......hhs.....aaaaaaaa....','..r.....bbb.....awwawwwa....','...rrrrsbbb.....aaaaaaaa....','........bbb.....aaaaaaaa....','...WWWWWWWWWWWWWWWWWWWWWWWWW','...WWWWWWWWWWWWWWWWWWWWWWWW.','....RRRRRRRRRRRRRRRRRRRRRR..'];
const gil2=gil.slice();gil2[0]='r.......CCCs.......m........';gil2[1]='.r......hhss....aaaaaaaa....';gil2[2]='..r.....bbbs....awwawwwa....';
const kHull=['yyyyyyyyyyyyyyyy','.yyyyyyyyyyyyyy.'];
const kimL=['.......hh.......','..p....hs....p..','...p..bbbb..p...','....pppbbppp....',...kHull];
const kimA=['.......hh....p..','.......hs...p...','......bbbbpp....','..ppppbbbb......',...kHull];
const kimB=['..p....hh.......','...p...hs.......','....ppbbbb......','......bbbbpppp..',...kHull];
const patA=['......hh......','......hs......','.....pbb......','....p.bb......','...p..ll......','..p...l.l.....','pwwwwwwwwwwwww'];
const patB=['......hh.p....','......hs.p....','......bbsp....','......bb.p....','......ll.p....','......l.lpp...','.wwwwwwwwwwwww'];
const spdA=['.........................','....hh...kk..dd..w.......','....hs...ks..ds.ww.......','...BBBBBBBBBBBBBBBBBB....','..BBBBBBBBBBBBBBBBBBBBBB.','WWWWWWWWWWWWWWWWWWWWWWWWW','.WWWWWWWWWWWWWWWWWWWWWWW.','..NNNNNNNNNNNNNNNNNNNNN..'];
const spdB=spdA.slice();spdB[0]='......s....s.............';spdB[1]='....hhs..kks.dd..w.......';
const spdPal=(B,N)=>({B,N,W:'#f4f4f4',w:'#a8dadc',h:'#6b3e26',k:'#222222',d:'#f5d061',s:SK});
const sailA=['.........ffm..........','..........fm..........','..........Sm..........','.........SSmJ.........','........SSSmJJ........','.......SSSSmJJJ.......','......rrrrrmJJJJ......','.....SSSSSSmJJJJJ.....','....SSSSSSSmJJJJJJ....','...SSSSSSSSmJJJJJJJ...','...........m..........','...hh......m..........','...hs......m..........','HHHHHHHHHHHHHHHHHHHHHH','.HHHoHHHHoHHHHoHHHHHH.','..nnnnnnnnnnnnnnnnnn..'];
const sailB=sailA.slice();sailB[0]='..........fm..........';sailB[1]='.........ffm..........';
const pontBase=['..'+'cd'.repeat(11)+'c'+'.'.repeat(11),'..p.....................p...........','..p.....................p...........','..p.....................p.......hh..','..p.....................p..kk...hs..','..p.....................p..kk...bb..','R'.repeat(35)+'.','Ry'.repeat(17)+'R.','.'+'T'.repeat(33)+'..'];
const dancers=f=>stamp(pontBase,[0,1,2,3].map(i=>[(i+f)%2?UP:DOWN,4+i*5,1,{H:'aeio'[i],X:'1234'[i]}]));
const raftBase=[...Array(6).fill('......m.............'),'LlLlLlLlLlLlLlLlLlLl','.LlLlLlLlLlLlLlLlLl.'];
const raft=f=>stamp(raftBase,[[f?['ww.','www']:['www','ww.'],7,0],[f?DOWN:UP,10,1,{l:'s'}],[['.J.','.s.','.g.','YYs'],14,2],[['q'],18,5]]);
const rowA=['........hh..........','........sh..........','.......sbb.....Q....','...oooo.bb.....m....','..oWWWWWWWWWWWWWW...','OO..WWWWWWWWWWWW....','.....WWWWWWWWWW.....'];
const rowB=['O.......hh..........','.Oo.....sh..........','...ooo.sbb.....Q....','........bb.....m....','...WWWWWWWWWWWWWW...','....WWWWWWWWWWWW....','.....WWWWWWWWWW.....'];
const banana=['.................yg.','................yy..','.yyyyyyyyyyyyyyyy...','yyyyyyyyyyyyyyyyy...','.YYYYYYYYYYYYYYY....'];
const patrol=['..............LmN.............','...............m..............','..........GGGGGGGGGG..........','..........GwwGwwGwwG....h.....','..........GGGGGGGGGGG...v.....','WWWWWWWWWWWWWWWWWWWWWWWWWOOBW.','WWWWWWWWWWWWWWWWWWWWWWWWOOBWWW','.WWWWWWWWWWWWWWWWWWWWWWOOBWWW.','..KKKKKKKKKKKKKKKKKKKKKKKKKK..'];
const planeA=['t.........WWWWWWWWWW......','tt.............q..........','ttFFFFFFFFFFFFFgggFFFF...p','.tFFrrrrrrrrrrrrrrrrrFFFNp','...FFFFFFFFFFFFFFFFFFFFN.p','.......s........s.........','....OOOOOOOOOOOOOOOOOO....'];
const planeB=planeA.map((r,i)=>r.slice(0,25)+(i===1||i===3||i===5?'p':'.'));
function grid(w,h){return Array.from({length:h},()=>Array(w).fill('.'))}
function cargoRows(){const w=120,g=grid(w,22),set=(c,r,ch)=>{if(c>=0&&c<w&&r>=0&&r<22)g[r][c]=ch};
  for(let r=14;r<22;r++){const k=r-14,l=k<5?0:k-4,rt=w-1-k*2;for(let c=l;c<=rt;c++)set(c,r,r===14?'D':r>=19?'r':'K')}
  for(let r=3;r<14;r++)for(let c=3;c<=17;c++)set(c,r,(r===5||r===8||r===11)&&c>3&&c<17&&c%2?'w':'S');
  for(let c=1;c<=19;c++)set(c,3,'S');for(let r=0;r<3;r++)for(let c=8;c<=12;c++)set(c,r,r===0?'k':'F');
  for(let i=0,c0=22;c0+6<=106;i++,c0+=7){const t=1+api.hash(i,7)%3;for(let j=0;j<t;j++){const col='123456'[api.hash(i,j)%6];for(let r=11-3*j;r<=13-3*j;r++)for(let c=c0;c<c0+6;c++)set(c,r,col)}}
  for(let r=6;r<14;r++)set(110,r,'m');return g.map(r=>r.join(''))}
function cruiseRows(){const w=170,g=grid(w,24),set=(c,r,ch)=>{if(c>=0&&c<w&&r>=0&&r<24)g[r][c]=ch};
  for(let r=13;r<24;r++){const k=r-13,l=k<6?0:(k-5)*2,rt=w-1-k*2;for(let c=l;c<=rt;c++)set(c,r,r>=21?'n':r===19?'b':(r===15||r===17)&&c%4===2&&c>4&&c<rt-4?'o':'H')}
  const deck=(r0,r1,a,b,win)=>{for(let r=r0;r<=r1;r++)for(let c=a;c<=b-(r1-r)*0;c++)set(c,r,r===win&&c%2&&c>a&&c<b?'w':'S')};
  deck(9,12,8,156,10);deck(5,8,16,146,6);deck(2,4,30,128,3);
  for(let c=20;c<140;c+=16)for(let i=0;i<5;i++)set(c+i,12,'L');
  for(let c=121;c<=127;c++)set(c,3,'G');for(let r=0;r<2;r++)for(let c=58;c<=68;c++)set(c,r,r===0?'b':'F');
  set(136,0,'m');set(136,1,'m');return g.map(r=>r.join(''))}
const chuteRows=[7,11,13,15,15].map(w=>{const p=(15-w)/2;let s='.'.repeat(p);for(let c=p;c<p+w;c++)s+='abc'[c%3];return s});
const gullS=look([['g.....g','.w...w.','..www..'],['..www..','.w...w.','g.....g']],{w:'#ffffff',g:'#8d99ae'});
const pelPal={w:'#e8e4da',g:'#8d99ae',h:'#fff8e8',e:'#111111',b:'#f4a261',p:'#e76f51'};
const pel={fly:look([['....ww.........','.....ww..hh....','gwwwwwwwwhe....','.wwwwwwwwwhbbbb','..........ppp..'],['...............','.........hh....','gwwwwwwwwhe....','.wwwwwwwwwhbbbb','.....ww...ppp..','......ww.......']],pelPal),
  dive:look([['ww.....','.wwh...','..wwe..','...whb.','....bb.','.....bp','......b']],pelPal)[0],
  sit:look([['........he.....','........hbbbbb.','.........ppp...','.........h.....','..wwwwwwwh.....','gwwwwwwwww.....','.wwwwwwww......']],pelPal)[0]};
const notes=['#ff4f9a','#ffd23f','#06d6a0'].map(n=>spr(['..n','..n','nnn','nn.'],{n}));
const rider=['#222222','#f5d061','#c1440e','#6b3e26'].map(h=>spr(['h','s','v'],{h,s:SK,v:'#ff7f11'}));
const flyer=spr(['h','s','v','l'],{h:'#3b2a1a',s:SK,v:'#ff7f11',l:'#1d3557'});
const surfLooks=[['#f5d061','#ff9f1c',SK],['#222222','#e63946',SK2],['#c1440e','#4ecdc4',SK],['#6b3e26','#ffd23f',SK2]].map(([h,B,s])=>{const p={h,B,s,b:'#222831',l:'#1d3557'};return{
  stand:look([['...hh...','...hs...','.ssbbss.','...bb...','...ll...','..l..l..','BBBBBBBB'],['...hh.s.','...hs.s.','..sbbs..','...bb...','...ll...','..l..l..','BBBBBBBB']],p),
  pad:look([['........','..llbbbh','BBBBBBBB','....s...'],['....s...','..llbbbh','BBBBBBBB','........']],p),
  sit:look([['...hh...','...hs...','...bb...','BBBBBBBB','...ll...']],p)[0]}});

// ---------------- cast ----------------
const K=(o)=>Object.assign({kind:'boat',fps:2,dip:3,ba:1,bf:3,wake:1,z:2,v:[.4,.5]},o);
const CAST=[
  K({name:'Jet ski Jerry',f:look([jski,jski2],{j:'#f2f2f2',J:'#d62839',b:'#ffd23f',h:'#222222',s:SK,w:'#ffffff'}),v:[2,2.6],wake:2,hop:1,bf:5,lamps:[[15,6]]}),
  K({name:'Jet ski Jenny',f:look([jenny,jenny2],{j:'#ffd23f',J:'#1e6fd9',b:'#ff70a6',h:'#8a4b1f',s:SK,w:'#ffffff'}),fps:4,v:[2.3,2.9],wake:2,hop:1,bf:5,lamps:[[15,6]]}),
  K({name:'Captain Gil',f:look([gil,gil2],{r:'#6b4226',C:'#f4f4f4',h:'#9a9a9a',s:SK,b:'#1d3557',a:'#e9e4d4',w:'#6fb3d9',W:'#f4f4f4',R:'#c0392b',m:'#555b66'},{w:LIT}),seq:[0,0,0,0,1,0,1,0],v:[.3,.4],lamps:[[19,0]],extra:fishLine}),
  K({name:'Kayak Kim',f:look([kimL,kimA,kimB],{y:'#ff9f1c',b:'#2a9d8f',p:'#5c4033',h:'#3b2a1a',s:SK2}),seq:[1,0,2,0],fps:4,v:[.5,.6],lamps:[[7,0]]}),
  K({name:'Paddleboard Pat',f:look([patA,patB],{h:'#f5d061',s:SK,b:'#ff70a6',l:'#2b2d42',p:'#5c4033',w:'#4ecdc4'}),v:[.35,.45],dip:2,lamps:[[7,0]]}),
  K({name:'The speedboat crew',f:look([spdA,spdB],spdPal('#1d3557','#457b9d')),seq:[0,0,1,0,1,0,0,0],fps:2.5,v:[1.4,1.8],wake:2,bf:4,lamps:[[23,4]]}),
  K({name:'Sailor Sal',f:look([sailA,sailB],{f:'#e63946',m:'#6b4226',S:'#fffaf0',J:'#f1e3c2',r:'#e63946',h:'#c1440e',s:SK,H:'#264653',o:'#a8dadc',n:'#e9c46a'},{o:LIT}),fps:3,v:[.4,.6],z:1,bf:2,lamps:[[11,0]]}),
  K({name:'The party pontoon',f:look([dancers(0),dancers(1)],{c:'#ff4f9a',d:'#ffd23f',p:'#d0d0d8',R:'#3a86ff',y:'#ffffff',T:'#b8bcc8',k:'#222222',h:'#3b2a1a',s:SK,b:'#ffffff',a:'#f5d061',e:'#222222',i:'#b5442c',o:'#6b3e26',1:'#06d6a0',2:'#ff70a6',3:'#ffd23f',4:'#8338ec',l:'#2b2d42'}),fps:3,v:[.3,.4],bf:2,extra:partyLights,upd:partyNotes}),
  K({name:'The castaways',f:look([raft(0),raft(1)],{m:'#8b5a2b',L:'#a0522d',l:'#6b3e26',w:'#efe6cf',H:'#3b2a1a',X:'#d9c9a3',J:'#9a9a9a',Y:'#7d8597',g:'#e8e8e8',s:SK2,q:'#5c4033'}),fps:4,v:[.12,.18],dip:2,wake:0,bf:1.5,lamps:[[6,0]]}),
  K({name:'Rowboat Rosie',f:look([rowA,rowB],{h:'#c1440e',s:SK,b:'#2a9d8f',o:'#d9b382',O:'#d9b382',W:'#a0522d',Q:'#ffd23f',m:'#5c4033'},{Q:'#fff3b0'}),fps:1.5,v:[.35,.45],lamps:[[15,2]],surge:1}),
  K({name:'The banana boat gang',kind:'tow',f:look([spdA,spdB],spdPal('#d62839','#ffd23f')),seq:[0,1],fps:2,v:[1.2,1.5],wake:2,bf:4,lamps:[[23,4]],tow:spr(banana,{y:'#ffe066',Y:'#e0b000',g:'#5a7d2a'}),rope:16,pre:drawBanana}),
  K({name:'Parasail Paula',kind:'tow',f:look([spdA],spdPal('#2a9d8f','#e9c46a')),v:[1,1.2],wake:2,bf:4,lamps:[[23,4]],tow:spr(chuteRows,{a:'#e63946',b:'#ffd23f',c:'#2a9d8f'}),rope:34,air:1,pre:drawChute}),
  K({name:'The cargo ship',f:look([cargoRows()],{K:'#24364b',r:'#8e2c23',D:'#e9e4d4',S:'#f1f1ea',w:'#2b4c6f',F:'#e76f51',k:'#222222',m:'#555b66',1:'#c0392b',2:'#1e6fd9',3:'#2a9d8f',4:'#e9c46a',5:'#8d99ae',6:'#f4a261'},{w:LIT}),v:[.25,.32],dip:4,ba:.6,bf:1,z:0,lamps:[[110,5],[1,13,'#ff5050']]}),
  K({name:'The cruise ship',f:look([cruiseRows()],{H:'#f7f7f2',S:'#ffffff',b:'#1e6fd9',n:'#1d3557',o:'#2b4c6f',w:'#2b4c6f',L:'#ff7f11',G:'#22313f',F:'#ffffff',m:'#555b66'},{o:LIT,w:LIT}),v:[.2,.26],dip:4,ba:.6,bf:.8,z:0,lamps:[[136,0]]}),
  K({name:'The harbor patrol',f:look([patrol],{L:'#ff2a2a',N:'#2a6bff',m:'#555b66',G:'#d8dde3',w:'#2b4c6f',h:'#3b2a1a',v:'#ff7f11',W:'#f4f4f4',O:'#e8581c',B:'#1e6fd9',K:'#3a3f4b'},{w:LIT}),v:[.9,1.2],wake:2,bf:3.5,extra:lightBar}),
  K({name:'The seaplane',kind:'plane',f:look([planeA,planeB],{t:'#e63946',W:'#ffd23f',q:'#555b66',F:'#f4f4f4',g:'#a8dadc',r:'#e63946',N:'#555b66',p:'#9aa0a6',s:'#555b66',O:'#c0392b'},{g:LIT}),fps:20,v:[1.5,1.5],dip:2,z:3,lamps:[[10,0,'#ff3030'],[19,0,'#30ff60']],upd:planeUpd}),
  {name:'Percy the pelican',kind:'pelican',z:3,w:15,v:[1,1.2],upd:pelUpd,draw:pelDraw},
  {kind:'gulls',z:3,w:50,v:[.5,.8],upd:gullUpd,draw:gullDraw},
  {kind:'gulls',z:3,w:50,v:[.5,.8],upd:gullUpd,draw:gullDraw},
];
for(const k of CAST)k.w=k.f?k.f[0].d.width:k.w;
const SURFK={name:'The surf crew',kind:'surf',z:2,upd:surfUpd,draw:surfDraw};

// ---------------- state ----------------
let objs=[],bag=[],timer=DEBUG?.5:rand(1,3),crowns=[],notesP=[];const seen={};
let ctx,cam,night,Tn;
const ext=o=>o.k.kind==='surf'?breakZ():o.k.kind==='tow'?[Math.min(o.x,o.tx),Math.max(o.x+o.w,o.tx+o.k.tow.width)]:o.k.kind==='gulls'?[o.x-45,o.x+8]:[o.x,o.x+o.w];
function announce(k){if(!k.name)return;if(seen[k.name]&&api.player().y-SY<150)api.toast(`${k.name} is back!`);seen[k.name]=1}
function burst(x,n){crowns.push({x,t:0});for(let i=0;i<n;i++)api.splash(x+rand(-3,3),SY-1,rand(-1.2,1.2),rand(-2.4,-.6),rand(18,34),'#ffffff');for(let i=0;i<3;i++)api.bubble(x+rand(-4,4),SY+rand(3,8),1+(R()<.3))}
function spawn(k){const c=api.cam(),W=api.W,[a,b]=surfZ();
  for(const dir of R()<.5?[1,-1]:[-1,1]){const x=dir>0?c.x-k.w-10:c.x+W+10;
    if((k.kind==='boat'||k.kind==='tow')&&(x<a+2||x+k.w>b-2))continue;
    const o={k,x,dir,v:rand(k.v[0],k.v[1]),ph:R()*6.28,t:0,hy:0,hv:0,w:k.w};
    if(k.kind==='tow')o.tx=towTarget(o);
    if(k.kind==='plane'){const ok=x>a+2&&x+k.w<b-2;o.mode=ok&&R()<.4?'water':'approach';o.alt=o.mode==='water'?0:24;o.timer=rand(240,420);if(o.mode==='water')o.v=.45}
    if(k.kind==='pelican'){o.y=SY-rand(18,22);o.base=o.y;o.st='fly';o.timer=rand(60,200)}
    if(k.kind==='gulls'){o.y=SY-rand(14,22);o.m=Array.from({length:3+Math.floor(rand(0,4))},(_,i)=>({dx:-i*rand(7,11),dy:rand(-4,4),ph:R()*6}))}
    objs.push(o);announce(k);return true}
  return false}
function spawnNext(){for(let i=0;i<CAST.length;i++){if(!bag.length)bag=CAST.slice().sort(()=>R()-.5);const k=bag.pop();if(k.name&&objs.some(o=>o.k===k))continue;if(spawn(k))return}}

// ---------------- behaviours ----------------
function cruise(o){const[a,b]=surfZ();let nx=o.x+o.dir*o.v*(o.k.surge?.5+Math.max(0,Math.sin(api.T*1.5*Math.PI*2/1.5+o.ph))*1.2:1);
  if(nx<a+2||nx+o.w>b-2){o.dir=-o.dir;nx=api.clamp(o.x,a+2,b-2-o.w)}o.x=nx}
function towTarget(o){return o.dir>0?o.x-o.k.rope-o.k.tow.width:o.x+o.w+o.k.rope}
function wake(o){const k=o.k;if(!api.vis(o.x+o.w/2,SY,80)||o.hy>0||o.alt>0)return;const st=o.dir>0?o.x:o.x+o.w,bow=o.dir>0?o.x+o.w:o.x;
  if(k.wake===2){if(R()<.5)api.splash(st,SY-1,-o.dir*o.v*.3+rand(-.3,.3),rand(-1,-.2),18,'#ffffff');if(R()<.3)api.splash(bow,SY-1,o.dir*rand(.2,.8),rand(-1.5,-.5),14,'#ffffff')}
  else if(k.wake===1&&R()<.1)api.splash(R()<.5?st:bow,SY-1,rand(-.3,.3),rand(-.8,-.2),14,'#ffffff');
  if(R()<.03)api.bubble(o.x+rand(2,o.w-2),SY+rand(3,6),R()<.2?2:1)}
function hop(o){if(o.hy<=0&&o.hv===0&&R()<.006)o.hv=1.7;if(o.hv!==0){o.hy+=o.hv;o.hv-=.13;if(o.hy<=0){o.hy=0;o.hv=0;burst(o.x+o.w/2,8)}}}
function partyNotes(o){cruise(o);if(R()<.04)notesP.push({x:o.x+rand(4,24),y:SY-14,ph:R()*6,l:90,s:api.pick(notes)})}
function planeUpd(o){const[a,b]=surfZ(),room=d=>{const l=o.dir>0?o.x:o.x-d,r=o.dir>0?o.x+o.w+d:o.x+o.w;return l>a+2&&r<b-2};o.x+=o.dir*o.v;
  if(o.mode==='approach'){if(room(220)){o.alt-=.18;if(o.alt<=0){o.alt=0;o.mode='water';burst(o.x+o.w/2,14)}}}
  else if(o.mode==='water'){o.v+=(.45-o.v)*.02;if(--o.timer<=0||!room(220))o.mode='takeoff'}
  else{o.v+=(2.1-o.v)*.02;if(o.v>1.3||(o.alt===0&&!room(4)))o.alt+=.2;else if(R()<.6)api.splash(o.dir>0?o.x:o.x+o.w,SY-1,-o.dir*rand(.5,1.5),rand(-1.6,-.4),20,'#ffffff');if(o.alt>70)o.dead=1}}
function pelUpd(o){const[ba,bb]=[breakZ()[0]+20,Z().SURF[1]];
  if(o.st==='fly'){o.x+=o.dir*o.v;o.y=o.base+Math.sin(api.T*2+o.ph)*1.5;if(--o.timer<=0&&o.x>ba&&o.x<bb){o.st='dive';o.vy=.4}}
  else if(o.st==='dive'){o.x+=o.dir*.7;o.vy+=.12;o.y+=o.vy;if(o.y>=SY-6){o.y=SY-6;burst(o.x+4,16);o.st='sit';o.timer=rand(120,200)}}
  else if(o.st==='sit'){o.x+=o.dir*.1;if(--o.timer<=0){o.st='rise';o.vy=-.9}}
  else{o.x+=o.dir*o.v;o.y+=o.vy;o.vy=Math.min(-.2,o.vy+.01);if(o.y<=o.base){o.st='fly';o.timer=rand(200,420)}}}
function gullUpd(o){o.x+=o.dir*o.v}
function surfUpd(o){const[a,b]=breakZ();for(const m of o.m){
  if(m.st==='pad'){m.x+=.35;if(m.x>b-50){m.st='sit';m.t=rand(60,220)}}
  else if(m.st==='sit'){if(--m.t<=0){m.st='ride';m.v=rand(.8,1.2);m.wh=0}}
  else{m.x-=m.v;m.wh=Math.min(4,m.wh+.08);if(R()<.3)api.splash(m.x+8,SY-1-m.wh,rand(.2,1),rand(-1.2,-.3),16,'#ffffff');if(m.x<a+20){m.st='pad';m.wh=0;burst(m.x+4,6)}}
  m.x=api.clamp(m.x,a,b-9)}}
function mkSurf(){const[a,b]=breakZ(),n=3+(R()<.5);return{k:SURFK,x:a,w:b-a,dir:1,ph:0,t:0,m:Array.from({length:n},(_,i)=>{const st=api.pick(['pad','sit','ride']);return{x:a+20+(b-a-40)*(i+R()*.6)/n,st,t:rand(30,200),v:1,wh:st==='ride'?3:0,look:surfLooks[i%4]}})}}

// ---------------- drawing helpers ----------------
const sxp=(c,sx,col,flip)=>flip?Math.round(sx)+c.width-2-col:Math.round(sx)+col+1;
const syp=(sy,row)=>Math.round(sy)+row+1;
function px(x,y,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),1,1)}
function glow(x,y,c){x=Math.round(x);y=Math.round(y);ctx.fillStyle=c;ctx.globalAlpha=.18;ctx.fillRect(x-2,y-2,5,5);ctx.globalAlpha=.45;ctx.fillRect(x-1,y-1,3,3);ctx.globalAlpha=1;ctx.fillStyle='#fffbe6';ctx.fillRect(x,y,1,1)}
function rope(x0,y0,x1,y1,sag,c){const n=Math.max(1,Math.ceil(Math.abs(x1-x0)));ctx.fillStyle=c;for(let i=0;i<=n;i++){const t=i/n;ctx.fillRect(Math.round(x0+(x1-x0)*t),Math.round(y0+(y1-y0)*t+sag*4*t*(1-t)),1,1)}}
function foam(o){if(o.hy>0||o.alt>0)return;const wy=SY-cam.y,st=o.dir>0?o.x:o.x+o.w,bow=o.dir>0?o.x+o.w:o.x;
  px(bow-cam.x+o.dir,wy-1+(Math.floor(Tn*8+o.ph)&1),'#ffffff');px(bow-cam.x+o.dir*2,wy,'#ffffff');
  const L=Math.min(70,o.v*28)|0;ctx.fillStyle='#ffffff';
  for(let i=1;i<L;i++){const wx=Math.round(st-o.dir*i),h=api.hash(wx,Math.floor(Tn*10));if(h%100<75*(1-i/L))ctx.fillRect(wx-cam.x,wy-((h>>8)&1),1,1)}}
function drawVessel(o){const k=o.k,n=k.seq?k.seq[Math.floor(Tn*k.fps+o.ph)%k.seq.length]:Math.floor(Tn*k.fps+o.ph)%k.f.length,c=night?k.f[n].n:k.f[n].d,flip=o.dir<0;
  const bob=(o.alt>0?0:Math.round(Math.sin(Tn*k.bf+o.ph)*k.ba));
  const sx=o.x-cam.x,sy=SY+k.dip-c.height+1-cam.y+bob-Math.round(o.hy+(o.alt||0));
  if(k.pre)k.pre(o,sx,sy,c,flip);api.blit(c,sx,sy,flip);foam(o);
  if(night&&k.lamps)for(const l of k.lamps)glow(sxp(c,sx,l[0],flip),syp(sy,l[1]),l[2]||LIT);
  if(k.extra)k.extra(o,sx,sy,c,flip)}
function fishLine(o,sx,sy,c,flip){const x=sxp(c,sx,0,flip),y0=syp(sy,0),wy=SY-cam.y;
  for(let y=y0+1;y<wy+30;y++)px(x+Math.sin(y*.2+Tn)*.6,y,y<wy?'#dfe6ee':'#b9d9ec');
  px(x+Math.sin(Tn)*.6,wy-1,'#e63946');px(x+Math.sin(Tn)*.6,wy,'#ffffff');px(x+1,wy+30,'#cfcfcf')}
function partyLights(o,sx,sy,c,flip){const cols=['#ff4f9a','#ffd23f','#06d6a0','#3a86ff'];
  for(let i=0;i<7;i++){const col=cols[(i+Math.floor(Tn*4))%4],x=sxp(c,sx,4+i*3,flip),y=syp(sy,1);if(night)glow(x,y,col);else px(x,y,col)}}
function lightBar(o,sx,sy,c,flip){const on=Math.floor(Tn*4)%2;for(const[col,clr]of[[14,on?'#ff3030':'#5a1010'],[16,on?'#10205a':'#3070ff']]){const x=sxp(c,sx,col,flip),y=syp(sy,0);if(night&&(clr==='#ff3030'||clr==='#3070ff'))glow(x,y,clr);else px(x,y,clr)}}
function drawBanana(o,sx,sy){const b=o.k.tow,flip=o.dir<0,bx=o.tx-cam.x,by=SY+3-b.height+1-cam.y+Math.round(Math.sin(Tn*4+o.ph));
  const stern=o.dir>0?o.x-cam.x:o.x+o.w-cam.x,bow=o.dir>0?bx+b.width:bx;rope(stern,SY-3-cam.y,bow,by+3,2,'#e9c46a');
  api.blit(b,bx,by,flip);for(let i=0;i<3;i++){const cx=flip?b.width-1-(4+i*4):4+i*4;api.blit(rider[(i+o.k.name.length)%4],bx+cx-1,by-1-Math.max(0,Math.round(Math.sin(Tn*7+i*2)*2)))}
  if(R()<.3&&api.vis(o.tx,SY,40))api.splash(o.dir>0?o.tx:o.tx+b.width,SY-1,-o.dir*rand(.2,.8),rand(-1,-.3),14,'#ffffff')}
function drawChute(o,sx,sy){const ch=o.k.tow,cx=o.tx-cam.x+Math.sin(Tn*.9+o.ph)*2,cy=SY-26-cam.y+Math.round(Math.sin(Tn*1.3+o.ph));
  const hx=cx+ch.width/2,hy=cy+ch.height+5,stern=o.dir>0?o.x-cam.x:o.x+o.w-cam.x;
  rope(stern,SY-4-cam.y,hx,hy+2,3,'#dfe6ee');rope(cx+1,cy+ch.height-1,hx,hy,0,'#dfe6ee');rope(cx+ch.width-2,cy+ch.height-1,hx,hy,0,'#dfe6ee');
  api.blit(ch,cx,cy);api.blit(flyer,hx-1,hy-1)}
function pelDraw(o){const s=o.st==='dive'?pel.dive:o.st==='sit'?pel.sit:pel.fly[o.st==='rise'?Math.floor(Tn*10)%2:Math.floor(Tn*3+o.ph)%2];
  const c=night?s.n:s.d,y=o.st==='sit'?SY+3-c.height+1+Math.round(Math.sin(Tn*2+o.ph)):o.y;api.blit(c,o.x-cam.x,y-cam.y,o.dir<0)}
function gullDraw(o){for(const g of o.m){const s=gullS[Math.floor(Tn*6+g.ph)%2].d;api.blit(s,o.x+o.dir*g.dx-cam.x,o.y+g.dy+Math.sin(Tn*1.3+g.ph)*2-cam.y,o.dir<0)}}
function surfDraw(o){const wc=api.mixA('#123a5c','#4fb0de',night?0:api.daylight());
  for(const m of o.m){const L=m.look,flip=m.st!=='pad';let fr,row,lift=0;
    if(m.st==='ride'){fr=L.stand[Math.floor(Tn*2+m.x*.01)%2];row=6;lift=Math.round(m.wh);
      const cx=Math.round(m.x+4);for(let dx=-6;dx<=14;dx++){const h=Math.round(m.wh*Math.max(0,dx<0?1+dx/3:1-dx/14));if(h<=0)continue;const x=cx+dx-cam.x;
        ctx.fillStyle=wc;ctx.fillRect(x,SY-h-cam.y,1,h);px(x,SY-h-cam.y,(dx<2||api.hash(cx+dx,Math.floor(Tn*8))%3)?'#ffffff':wc)}}
    else if(m.st==='pad'){fr=L.pad[Math.floor(Tn*3+m.x)%2];row=2}else{fr=L.sit;row=3}
    const c=fr.d,bob=m.st==='ride'?0:Math.round(Math.sin(Tn*2+m.x)*.8);api.blit(c,m.x-cam.x,SY-lift-row-1-cam.y+bob,flip)}}

// ---------------- hooks ----------------
if(DEBUG)window.__surf={list:()=>objs.map(o=>({name:o.k.name||o.k.kind,kind:o.k.kind,ext:ext(o),alt:o.alt||0,surf:o.m&&o.k.kind==='surf'?o.m.map(m=>m.x):null}))};
return{
  update(){const c=api.cam(),W=api.W;Tn=api.T;
    if(c.y<220){const bz=breakZ();if(!objs.some(o=>o.k===SURFK)&&c.x<bz[1]+40&&c.x+W>bz[0]-40&&objs.length<MAX){objs.push(mkSurf());announce(SURFK)}
      if((timer-=1/60)<=0){timer=DEBUG?rand(.5,1):rand(3,8);if(objs.length<MAX)spawnNext()}}
    for(const o of objs){const k=o.k;o.t++;
      if(k.kind==='boat'||k.kind==='tow'){(k.upd||cruise)(o);if(k.hop)hop(o);wake(o);
        if(k.kind==='tow'){const[a,b]=surfZ();o.tx+=(towTarget(o)-o.tx)*.04;if(!k.air)o.tx=api.clamp(o.tx,a+2,b-2-k.tow.width)}}
      else{k.upd(o);if(k.kind==='plane')wake(o)}}
    objs=objs.filter(o=>{if(o.dead)return false;const[a,b]=ext(o);return b>c.x-FAR&&a<c.x+W+FAR});
    for(const n of notesP){n.y-=.25;n.l--}notesP=notesP.filter(n=>n.l>0);
    for(const s of crowns)s.t++;crowns=crowns.filter(s=>s.t<20)},
  drawSurface(){ctx=api.ctx;cam=api.cam();Tn=api.T;night=DEBUG_NIGHT||api.daylight()<.3;if(SY-cam.y<-40)return;
    objs.sort((a,b)=>a.k.z-b.k.z);for(const o of objs)(o.k.draw||drawVessel)(o);
    for(const n of notesP)api.blit(n.s,n.x+Math.sin(Tn*3+n.ph)*1.5-cam.x,n.y-cam.y);
    for(const s of crowns){const t=s.t/20,h=Math.sin(t*Math.PI)*4;for(let i=-3;i<=3;i++)px(s.x+i*(1+t*2)-cam.x,SY-1-h*(1-Math.abs(i)/4)-cam.y,'#ffffff')}}
};
});
