// mods/space.js - Squid of the Skies, ACT 3: SPACE. Registers window.SQUID_ACTS.space (contract: mods/ACTS.md).
// World 14,000 x 10,000 px, left to right: Low Earth Orbit, the Moon, Asteroid Belt, Gas Giant, Nebula, Squidonia, Black Hole.
// Debug only: ?spacedebug=leo|moon|belt|giant|neb|home|hole|fight|intro  (number keys 1-8 jump while it is set).
(window.SQUID_ACTS=window.SQUID_ACTS||{}).space=function(api){
'use strict';
const spr=api.spr,shadow=api.shadow,clamp=api.clamp,mixA=api.mixA,hash=api.hash,OL=api.OL,ss=api.ss;
const TAU=Math.PI*2,WW=14000,WH=10000;
const QS=new URLSearchParams(location.search),DBG=QS.get('spacedebug')||'';
let W=api.W,H=api.H,ctx=api.ctx,F=0,camX=0,camY=0,shake=0,CUT=null;
const cam={x:0,y:0};
const radio=(who,t)=>{if(typeof api.radio==='function')api.radio(who,t)};
const ALLY=/calamaro|elder|pilot|space force|ssf|^mom$|^dad$|squiddie|inky/i;
const talk=(who,lines)=>{lines=[].concat(lines);if(typeof api.dialog==='function')api.dialog(who,lines,ALLY.test(who));else radio(who,lines.join(' '))};
const objective=t=>{if(typeof api.objective==='function')api.objective(t)};
const pointTo=(x,y,k)=>{if(typeof api.pointTo==='function')api.pointTo(Math.round(x),Math.round(y),k)};
const toast=t=>api.toast(t);
const seen=new Set();const disc=(t,d)=>{const X=window.SPACE_MORE;if(X&&X.ren[t])t=X.ren[t];if(seen.has(t))return;seen.add(t);api.discover(t,(X&&X.note[t])||d)};
const SPM=k=>{const X=window.SPACE_MORE;if(X&&X.on&&X[k])try{X[k]()}catch(e){console.error(e)}};
const tone=(f,d,ty,v,sl,dl)=>api.tone(f,d,ty,v,sl?Math.max(30,f+sl)/f:0,dl||0),noise=(...a)=>api.noise(...a);
let lastAlert=-99;
const SFX={coin:v=>{tone(988+Math.min(v,20)*30,.05,'square',.045);tone(1480+Math.min(v,20)*40,.08,'square',.035,0,.05)},
 alert:()=>{if(F-lastAlert<70)return;lastAlert=F;tone(196,.16,'square',.07);tone(185,.28,'square',.07,0,.17);noise(.1,.05,300,.02)},
 hurt:()=>{tone(180,.22,'sawtooth',.09,-90);noise(.15,.08,500)},slap:()=>{noise(.07,.06,1800);tone(320,.06,'square',.04,240)},
 zap:()=>tone(1300,.09,'square',.035,-900),eshot:()=>tone(760,.1,'square',.03,-400),boom:()=>{noise(.45,.12,180);tone(90,.4,'sawtooth',.06,-50)},
 o2:()=>{tone(523,.08,'sine',.05,260);tone(784,.1,'sine',.04,0,.08)},heal:()=>{tone(660,.08,'triangle',.05);tone(990,.12,'triangle',.05,0,.09)},
 thrust:()=>noise(.06,.025,700),roar:()=>{tone(70,1.3,'sawtooth',.12,-25);noise(1.1,.1,140)},whale:()=>{tone(196,1.6,'sine',.05,-50);tone(247,1.2,'sine',.04,40,.9)},
 net:()=>{noise(.12,.06,900);tone(420,.12,'square',.03,-200)},blorp:()=>tone(300,.15,'sine',.05,300),shield:()=>tone(880,.15,'triangle',.06,-400)};

// ---------------- helpers ----------------
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const G=mulberry(424242),gr=(a,b)=>a+G()*(b-a),gi=(a,b)=>Math.floor(gr(a,b+1)),gp=a=>a[Math.floor(G()*a.length)];
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay=(x,y)=>(BAY[(y&3)*4+(x&3)]+.5)/16;
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,h=(a,b)=>hash(a+s*1013,b-s*7919)/4294967296,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),a=h(xi,yi),b=h(xi+1,yi),c=h(xi,yi+1),d=h(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
const fbm=(x,y,s)=>vnoise(x,y,s)*.55+vnoise(x*2.1,y*2.1,s+1)*.3+vnoise(x*4.3,y*4.3,s+2)*.15;
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const angD=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d};
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
function look(rows,pal){const c=spr(rows,pal);return{c,red:shadow(c,'#ff3040'),wht:shadow(c,'#ffffff')}}
function gen(w,h,f){const r=[];for(let y=0;y<h;y++){let s='';for(let x=0;x<w;x++)s+=f(x,y)||'.';r.push(s)}return r}
const px=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
const onS=(x,y,m)=>x-camX>-m&&x-camX<W+m&&y-camY>-m&&y-camY<H+m;
const wbc=(c,x,y,f)=>api.blit(c,x-camX-(c.width>>1),y-camY-(c.height>>1),f);
function rotd(c,x,y,a,sc=1,oy){ctx.save();ctx.translate(Math.round(x-camX),Math.round(y-camY));ctx.rotate(a);if(sc!==1)ctx.scale(sc,sc);ctx.drawImage(c,-(c.width>>1),oy==null?-(c.height>>1):oy);ctx.restore()}

// ---------------- pixel font ----------------
const GL={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247','0':'75557','1':'26227','2':'61247','3':'61216','4':'55711','5':'74616','6':'34757','7':'71122','8':'75757','9':'75716','!':'22202','.':'00002',',':'00024',':':'02020','-':'00700','+':'02720',"'":'22000','?':'61202','/':'11244','(':'24442',')':'42224','*':'05250',' ':'00000'};
const TXC=new Map();
function txt(s,col,sc=1,plain){s=String(s).toUpperCase().replace(/É/g,'E');const k=s+'|'+col+'|'+sc+'|'+(plain?1:0);let c=TXC.get(k);if(c)return c;
 c=mkC(Math.max(1,s.length*4-1)*sc+2,5*sc+2);const g=c.getContext('2d');
 for(let pass=plain?1:0;pass<2;pass++){g.fillStyle=pass?col:OL;for(let i=0;i<s.length;i++){const gl=GL[s[i]]||GL[' '];for(let r=0;r<5;r++){const b=+gl[r];for(let j=0;j<3;j++)if(b&(4>>j)){const x=(i*4+j)*sc+1,y=r*sc+1;pass?g.fillRect(x,y,sc,sc):g.fillRect(x-1,y-1,sc+2,sc+2)}}}}
 if(TXC.size>500)TXC.clear();TXC.set(k,c);return c}
const T2=(s,x,y,col,sc=1,cen)=>{const c=txt(s,col,sc);api.blit(c,cen?Math.round(x-c.width/2):x,y)};
function bubble(lines,sx,sy){if(typeof lines==='string')lines=[lines];const cs=lines.map(l=>txt(l,'#0b0a10',1,1));const w=Math.max(...cs.map(c=>c.width))+4,h=cs.length*7+3;
 const x=Math.round(sx-w/2),y=Math.round(sy-h-4);px(x-1,y-1,w+2,h+2,OL);px(x,y,w,h,'#ffffff');px(sx-2,y+h,5,1,OL);px(sx-1,y+h,3,1,'#ffffff');px(sx-1,y+h+1,3,1,OL);px(sx,y+h+1,1,1,'#ffffff');px(sx,y+h+2,1,1,OL);
 cs.forEach((c,i)=>api.blit(c,x+2,y+2+i*7))}

// ---------------- world layout ----------------
const REG=[
 {id:'leo',name:'Low Earth Orbit',x0:0,x1:2800,py:9000,bg:'#0b1638',bg2:'#1d3a78',val:1,tier:0,st:['#ffffff','#bfe6ff','#fff3a0'],d:'The edge of space! Earth curves away below, satellites whiz past and the station is open for visitors.'},
 {id:'moon',name:'The Moon',x0:2800,x1:5000,py:7500,bg:'#0a0c1e',bg2:'#1a1d3a',val:2,tier:1,st:['#ffffff','#d0d4ff'],d:'Grey dust, giant craters and an old landing site. Mind the UFOs.'},
 {id:'belt',name:'The Asteroid Belt',x0:5000,x1:7300,py:6300,bg:'#140d12',bg2:'#2e1c24',val:3,tier:2,st:['#ffffff','#ffd9a8'],d:'Tumbling rocks everywhere. Bump them gently or they hurt!'},
 {id:'giant',name:'Gas Giant Calamarus',x0:7300,x1:9400,py:5300,bg:'#1a0c0a',bg2:'#3e2012',val:4,tier:3,st:['#fff3a0','#ffb36b','#ffffff'],d:'A planet made of storms with rings of ice. You can glide along its cloud tops.'},
 {id:'neb',name:'The Squid Nebula',x0:9400,x1:11200,py:4200,bg:'#1d0838',bg2:'#46106a',val:5,tier:4,st:['#ff9be6','#9fe8ff','#ffffff'],d:'A glowing cloud where stars are born. Something big is singing out here...'},
 {id:'home',name:'Squidonia',x0:11200,x1:12500,py:3300,bg:'#04201e',bg2:'#0e4642',val:6,tier:5,st:['#9fffe0','#ffffff'],d:'The homeworld of the alien squids! It is real, and they seem very friendly.'},
 {id:'hole',name:'The Black Hole',x0:12500,x1:14000,py:2100,bg:'#05020c',bg2:'#1a0830',val:8,tier:6,st:['#c9a0ff','#ffffff'],d:'Nothing escapes a black hole. Except, maybe, a very fast squid.'}];
const regAt=x=>{for(let i=REG.length-1;i>=0;i--)if(x>=REG[i].x0)return i;return 0};
function pathY(x){for(let i=0;i<REG.length-1;i++){const a=REG[i],b=REG[i+1],ax=(a.x0+a.x1)/2,bx=(b.x0+b.x1)/2;if(x<bx||i===REG.length-2)return a.py+(b.py-a.py)*ss((x-ax)/(bx-ax))}}
const ZONES=REG.map(r=>[r.x0/WW,r.name.replace('The ','')]);
const EARTH={x:1400,y:13500,r:4000},MOON={x:3900,y:7700,r:620},DWARF={x:6150,y:6000,r:170},GIANT={x:8350,y:5300,r:640},ICEM={x:7650,y:4350,r:90},HOME={x:11850,y:3500,r:460};
const BODIES=[EARTH,MOON,DWARF,GIANT,ICEM,HOME];
const BH={x:13550,y:1650,r:60},ARENA={x:12950,y:2200},START={x:900,y:9180},STN={x:1500,y:8800},SOC={x:520,y:8330},FCBS={x:2450,y:7900};
const onMoon=(a,h)=>({x:MOON.x+Math.sin(a)*(MOON.r+h),y:MOON.y-Math.cos(a)*(MOON.r+h)});
const onHome=(a,h)=>({x:HOME.x+Math.sin(a)*(HOME.r+h),y:HOME.y-Math.cos(a)*(HOME.r+h)});
const solidAt=(x,y,m)=>BODIES.some(b=>dist(x,y,b.x,b.y)<b.r+m);
const LANDER=onMoon(-.2,0),FLAGP=onMoon(-.12,0),MBASE=onMoon(.34,0),DTOP={x:DWARF.x,y:DWARF.y-DWARF.r},CITY=onHome(0,0);
const STATIONS=[
 {x:STN.x,y:STN.y,r:170,name:'Orbital Station Kelp-1',d:'A friendly station with free water. Fly right through the docking ring!'},
 {x:MBASE.x,y:MBASE.y-30,r:110,name:'Moon Base Calamari',d:'Domes full of water (and snacks). Helmets refill here.'},
 {x:DTOP.x,y:DTOP.y-30,r:110,name:'Mining Outpost',d:'Miners on a dwarf planet. They share their water.'},
 {x:9200,y:5230,r:110,name:'Ring Station',d:'A tiny station surfing the rings of Calamarus.'},
 {x:9900,y:4550,r:90,name:'Nebula Buoy',d:'A glowing beacon pumping fresh water into the fog.'},
 {x:CITY.x,y:CITY.y-60,r:170,name:'Squidonia City',d:'Towers, domes and a whole lot of squids.'},
 {x:12450,y:2700,r:90,name:'Last Outpost',d:'The last water before the black hole. Fill up!'}];

// ---------------- save / run state ----------------
const S=api.save;if(typeof S.starCoins!=='number')S.starCoins=0;S.space=S.space||{};const SP=S.space;
SP.got=SP.got||[];SP.up=SP.up||{};SP.won=SP.won||0;SP.down=SP.down||0;SP.obj=SP.obj||0;SP.flag=SP.flag||0;
if((SP.ov|0)<2){if(SP.obj>=3)SP.obj++;SP.ov=2} // v2 chain inserted "plant the flag" as step 3
if((SP.ov|0)<3){if(SP.obj>=7)SP.obj--;SP.ov=3} // v3 chain cut the Kraken step: old 6 (Kraken) -> 6 (reunion), old 7 -> 6, old 8 -> 7
SP.reunion=SP.reunion||0;if(SP.reunion&&SP.obj<7)SP.obj=7; // reunion seen: straight to "dive into the ocean"
const gotHas=id=>(SP.got[id>>5]|0)&(1<<(id&31)),gotSet=id=>{SP.got[id>>5]=(SP.got[id>>5]|0)|(1<<(id&31))};
const UL=id=>{const u=api.save.up||{};return id==='blaster'?0:Math.min(5,id==='thrust'?u.fins|0:id==='tank'?u.ink|0:id==='magnet'?u.magnet|0:id==='shield'?u.shield|0:(SP.up&&SP.up[id])|0)};
{SP.up=SP.up||{};const u=api.save.up=api.save.up||{};if(!SP.mig1){SP.mig1=1;for(const[a,b]of[['thrust','fins'],['tank','ink'],['magnet','magnet'],['shield','shield']])u[b]=Math.max(u[b]|0,SP.up[a]|0);
 if(SP.up.blaster){let r=0;for(let i=0;i<Math.min(5,SP.up.blaster);i++)r+=Math.round(625*Math.pow(1.5,i)/10)*10;S.starCoins+=r;SP.up.blaster=0;setTimeout(()=>api.toast('Plasma Blaster retired: refunded '+r.toLocaleString()+' star coins'),1500)}}}
let DEC=null,decCD=0; // upgrade level 0..5 (old saves hold 1 = level 1, unchanged)
const O2MAX=()=>[100,170,210,250,290,330][UL('tank')],O2DRAIN=()=>[1,.9,.85,.8,.75,.7][UL('tank')],THRUSTM=()=>[1,1.35,1.45,1.55,1.65,1.8][UL('thrust')],MAGR=()=>[22,80,110,145,185,230][UL('magnet')],SHCD=()=>[0,720,600,480,360,240][UL('shield')];
const P={rgT:0,x:START.x,y:START.y,vx:0,vy:0,ang:0,hp:10,max:10,inv:0,o2:100,boost:0,thr:0,dead:0,shield:0,shT:0,cd:0,slap:0,net:0,o2T:0,reT:0,bolt:0,chg:0};

// ---------------- sprites ----------------
// astronaut suit after the reference art: round glass fishbowl helmet around the hero's own mantle + eyes, metal collar,
// white puffy suit (orange shoulder bands, chest control box, teal belt), grey backpack + hose, six suited tentacles
// (white sleeves, orange band, teal cuffs, curled tips in the squid's colour). Local frame 30x38 (+1px outline); P sits at local (15,17).
const SUITP={W:'#f4f6fa',s:'#c3cad6',o:'#ff8a2e',t:'#22b8b0',m:'#8a93a6',M:'#d8dde6',d:'#5c6678',r:'#ff3040',y:'#ffd23f',G:'#a9c2d4',g:'#8fabc2',R:'#6f8ca6',p:'#9aa3b2',P:'#c4cad4',k:'#4b5260'};
const HCX=15.5,HCY=10,HR=10.4,inGlass=(x,y)=>Math.hypot(x+.5-HCX,y+.5-HCY)<=HR;
const suitBody=spr(gen(30,38,(x,y)=>{
 if(y>=18&&y<=20&&x>=9&&x<=21&&((x+.5-15.5)/6.6)**2+((y+.5-19.5)/1.6)**2<=1)return y===18?'M':y===20?'d':'m';
 if(y>=21&&y<=28&&x>=10&&x<=20){if(y===28&&(x===10||x===20))return null;if(y===27)return 't';
  if(y>=22&&y<=24&&x>=13&&x<=17){if(y===23&&x>=14&&x<=16)return 'ryt'[x-14];return y===23?'M':'m'}
  if((x<=11||x>=19)&&y<=22)return 'o';return x>=19||y===28?'s':'W'}}),SUITP);
const glassB=spr(gen(30,38,(x,y)=>{if(!inGlass(x,y))return null;return Math.hypot(x+.5-HCX,y+.5-HCY)>HR-1.1?'R':(x+y>HCX+HCY+6?'g':'G')}),SUITP),glassW=shadow(glassB,'#ffffff');
const glassF=spr(gen(32,40,(X,Y)=>{const x=X-1,y=Y-1,k=x+','+y;
 if(['19,2','20,2','21,3','22,4','22,5','8,5','9,4'].includes(k))return 'w';if(['23,11','21,15'].includes(k))return 'b'}),{w:'#ffffff',b:'#dff2ff'},null);
const packS=spr(gen(30,38,(x,y)=>{
 if(x>=2&&x<=7&&y>=19&&y<=29){if(y===29)return x>=3&&x<=6?'k':null;return y===19||x===2?'p':y===24?'d':'P'}
 if(['6,13','5,13','4,13','3,14','2,15','2,16','2,17','2,18'].includes(x+','+y))return 'p'}),SUITP);
const TENT=[[10.5,22.5,-1.9,7],[20.5,22.5,1.9,7],[11.5,27.5,-.5,6],[14,28.5,-.15,6],[17,28.5,.15,6],[19.5,27.5,.5,6]];   // root x,y, angle from straight down (+ toward +x), sleeve length
function tentRows(k){const g=[...Array(38)].map(()=>Array(30).fill('.')),put=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<30&&y<38)g[y][x]=c};
 TENT.forEach(([x,y,a,n],i)=>{const cd=Math.sign(a),sw=Math.sin(k/4*TAU+i*1.7);a+=sw*.2;
  for(let s=0;s<n+4;s++){if(s>=n)a+=cd*(.35+.22*(s-n))*(1+sw*.25);const dx=Math.sin(a),dy=Math.cos(a);x+=dx;y+=dy;
   if(s<n){const c=s===n-1?'t':s===n-3?'o':'W';put(x,y,c);put(x+dy*cd,y-dx*cd,c==='W'&&s>2?'s':c)}else put(x,y,s===n+3?'f':'c')}});
 return g.map(r=>r.join(''))}
const SUITC=new Map();
function suitKit(hc){let K=SUITC.get(hc);if(K)return K;const d=hc.getContext('2d').getImageData(0,0,hc.width,hc.height).data,col=(x,y)=>{const o=(y*hc.width+x)*4;return '#'+[d[o],d[o+1],d[o+2]].map(v=>v.toString(16).padStart(2,'0')).join('')};
 const pal={...SUITP,c:col(6,16),f:col(12,17)};K={h:hc,t:[0,1,2,3].map(k=>spr(tentRows(k),pal))};SUITC.set(hc,K);return K}
const FPAL={y:'#fff3a0',W:'#ffffff',o:'#ffb02e',r:'#ff4d1f'};
const flames=[[".y.","yyy","oyo",".o.",".r."],[".y.","yyy","yoy","ooo",".r.",".r."],["yyy","yoy","ooo",".o.","r.r"],["..y..",".yWy.","yyWyy","yoyoy","ooooo",".oro.",".rrr.","..r..","..r.."],[".yyy.","yyWyy","yoWoy","ooooo",".ooo.",".rrr.","..r..",".r.r."]].map(r=>spr(r,FPAL));
const shieldS=spr(gen(34,34,(x,y)=>{const d=Math.hypot(x-16.5,y-16.5);return d>=15&&d<16?((x+y)%3?'c':'w'):null}),{c:'#7fe8ff',w:'#ffffff'});
const coinS=[["....y....","...yYy...","yyyYYYyyy",".yYYwYYy.","..yYYYy..",".yYy.yYy.","yy.....yy"],["..y..",".yYy.","yYwYy",".yYy.","yY.Yy"],["y","Y","w","Y","y"]];
const coinPal=[{y:'#e8a800',Y:'#ffe14a',w:'#ffffff'},{y:'#1fa8c8',Y:'#5ff7ff',w:'#ffffff'},{y:'#c02a9a',Y:'#ff7ae0',w:'#ffffff'}].map(p=>coinS.map(r=>spr(r,p)));
const iceS=spr(["..ww..",".wWWw.","wWiWWw","wWWWiw",".wWWw.","..ww.."],{w:'#9fc8e8',W:'#eaf8ff',i:'#ffffff'});
const bubS=spr(gen(11,11,(x,y)=>{const d=Math.hypot(x-5,y-5);return d>5.2?null:d>4.3?'b':(x-3)**2+(y-3)**2<2.2?'w':'B'}),{b:'#2f8fe0',B:'#8fd8ff',w:'#ffffff'});
const o2S=spr(["..mm..",".mmmm.","bbbbbb","bBBBBb","bwwwwb","bBBBBb","bBBBBb","bwwwwb","bBBBBb","bbbbbb"],{m:'#9aa6b8',b:'#1f6fd0',B:'#4fb6ff',w:'#ffffff'});
const heartS=spr([".rr.rr.","rRRrRRr","rRwRRRr","rRRRRRr",".rRRRr.","..rRr..","...r..."],{r:'#c81e3a',R:'#ff4d6d',w:'#ffffff'});
function rockFrames(seed,rad,pal,n=8){const g=mulberry(seed),ph=[g()*TAU,g()*TAU,g()*TAU],am=[.12+g()*.1,.06+g()*.08,.04],cr=[];for(let i=0;i<3+rad/8;i++)cr.push([g()*TAU,g()*rad*.6,1.5+g()*rad*.25]);
 const Sz=Math.ceil(rad*1.3)*2+1,c=(Sz-1)/2,out=[];
 for(let f=0;f<n;f++){const rot=f/n*TAU;out.push(spr(gen(Sz,Sz,(x,y)=>{const dx=x-c,dy=y-c,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx)-rot;
  if(d>rad*(1+am[0]*Math.sin(3*a+ph[0])+am[1]*Math.sin(5*a+ph[1])+am[2]*Math.sin(7*a+ph[2])))return null;
  for(const[ca,cd,crr]of cr){const e=Math.hypot(dx-Math.cos(ca+rot)*cd,dy-Math.sin(ca+rot)*cd);if(e<crr)return e<crr-1?'c':'a'}
  const l=(-dx-dy)/(rad*1.4);return l>.35?'a':l<-.3?'d':'b'}),pal))}return out}
const RPAL={a:'#b8a48c',b:'#8a7560',d:'#5b4a3c',c:'#4a3a2e'},VPAL={a:'#c9a0ff',b:'#7a4ad0',d:'#3a1f6e',c:'#2a1450'},IPAL={a:'#e0f4ff',b:'#9fc8e8',d:'#6a8fb8',c:'#5a7aa0'};
const ROCKS=[];for(let i=0;i<10;i++)ROCKS.push(rockFrames(100+i,[7,10,14,20,27][i%5],RPAL));
const VROCKS=[0,1,2].map(i=>rockFrames(300+i,[8,12,16][i],VPAL));const GROCK=rockFrames(77,5,RPAL);
// enemies
const E={};
E.drone=[0,1].map(f=>look(["......a.......",".....aaa......","..mmmmmmmmmm..",".mmggggggggmm.","mmgggeeggggmmh","mmggeRReggggmh","mmggeRReggggmh","mmgggeeggggmmh",".mmggggggggmm.","..mmmrrrrmmm..",f?"..p.......p...":"...p.....p....",f?".ppp.....ppp..":"..ppp...ppp..."],{a:'#c0c4cc',m:'#6c7686',g:'#9aa6b8',e:'#2a2f3a',R:f?'#ff3040':'#ff8a8a',h:'#d9a400',r:'#c96b2a',p:'#4b5260'}));
E.ufo=[0,1].map(f=>look(["..........cccccc..........","........cc8888888c........",".......c88ak88ka88c.......","......c888aaaaaa888c......","....mmmmmmmmmmmmmmmmmm....","..mmMMMMMMMMMMMMMMMMMMmm..","mmMM1MMM2MMM1MMM2MMM1MMMmm",".mmmmmmmmmmmmmmmmmmmmmmmm.","....dddddddddddddddddd....","......dd..........dd......"],{c:'#9fe8ff','8':'#5fb8d8',a:'#7cff6b',k:'#0b0a10',M:'#b8c2d0',m:'#7d8898',d:'#4a5262','1':f?'#ff3fae':'#ffe14a','2':f?'#ffe14a':'#ff3fae'}));
E.fighter=[0,1].map(f=>look(["pp..............","pPPp............",".pPPPpp.........","..pPPPPPgggg....",(f?"ff":"f.")+"pPPPPPPPPPPPw.",(f?"ff":"ff")+"pPPPPPPPPPPPPw",(f?"ff":"f.")+"pPPPPPPPPPPPw.","..pPPPPPgggg....",".pPPPpp.........","pPPp............","pp.............."],{p:'#6a2bd9',P:'#9b5cff',g:'#7cff6b',w:'#ffffff',f:'#ff8a2e'}));
E.golem=[0,1].map(f=>look([".......rrrrrr.........",".....rrRRRRRRrr.......","....rRRRRRRRRRRr......","....rRReeRRReeRr......","....rRRRRRRRRRRr......","..rrrRRRmmmmRRRrrr....",".rRRrrRRRRRRRRrrRRr...","rRRRRrrrrrrrrrrRRRRr..","rRRRr.rRRcRRRr.rRRRr..","rRRr..rRcccRRr..rRRr..","rRRr..rRRcRRRr..rRRr..",".rr...rRRRRRRr...rr...",f?"......rRRr.rRRr.......":".....rRRr...rRRr......",f?".....rRRRr.rRRRr......":"....rRRRr...rRRRr.....",f?".....rrrr...rrrr......":"....rrrr.....rrrr....."],{r:'#5b4636',R:'#8a6b52',e:f?'#ffb02e':'#ffe14a',m:'#2a1d14',c:'#6ff7ff'}));
E.eel=[look(["..vvvvvvvv........",".vVVVVVVVVvv......","vVVsVVVVVVVVvv....","vVVVVVVVVVVeeVv...","vVVVVVVVVVVVVVVww.","vVVVVVVVVVVVVVmmm.","vVVVVVVVVVVVVVVww.",".vVVVsVVVVVVVvv...","..vvvvvvvvvv......"],{v:'#2a0f4a',V:'#4b1f86',s:'#5ff7ff',e:'#ff3fae',w:'#ffffff',m:'#120418'})];
const eelSeg=[7,6,5,4,3].map(r=>spr(gen(r*2+1,r*2+1,(x,y)=>{const d=Math.hypot(x-r,y-r);return d<=r+.2?(d<r*.35&&r>3?'s':'V'):null}),{V:'#4b1f86',s:'#5ff7ff'}));
E.shuttle=[0,1].map(f=>look(["........kkkkkkkkkk..........","......kkKKKKKKKKKKkk........","....kkKKKKKccKKccKKKkkk.....","..kkKKKKKKKccKKccKKKKKKkk...","kkKKKKKKKKKKKKKKKKKKKKKKKKkk","kyyyyyyyyyyyyyyyyyyyyyyyyyyk","kkKKKKKKKKKKKKKKKKKKKKKKKKkk","..kkKKKKKKKKKKKKKKKKKKKKkk..","....kkkkkkkkkkkkkkkkkkkk....",f?"......ee............ee......":"......e..............e......"],{k:'#16171d',K:'#2c2e38',c:'#7fd3ff',y:'#d9a400',e:'#ff8a2e'}));
const AGP={g:'#bfefff',s:'#f1c27d',S:'#d9a46a',k:'#0b0a10',B:'#33343f',w:'#ffffff',y:'#d9a400',n:'#8a93a6',h:'#2a1d14'};
const agentRows=f=>["...gggg....","..gsssSg...","..gkkkkg...","..gsssSg...","...gggg....","..BBwBB....",f?".BBBwBBBnnn":".BBBwBBnnn.",".BBByBBBn..","..BBBBB....",f?"..BB.BB....":"..BB..BB...","..BB.BB....",".bbb.bbb..."];
E.agent=[0,1].map(f=>look(agentRows(f),{...AGP,b:'#16171d'}));
const directorS=spr(["...hhhh....","..hsssSh...","..gkkkkg...","..gsssSg...","...gggg....","..BBwBB....",".BBByBBB...",".BBByBBB...","..BBBBB....","..BB.BB....",".bbb.bbb..."],{...AGP,h:'#d8dde6',b:'#16171d'});
const dirShip=spr(["..........kkkkkkkkkk..........","......kkkkKKKKKKKKKKkkkk......","....kkKKKKKKccccccKKKKKKkk....","..kkKKKKKKKKccccccKKKKKKKKkk..","kkyyyyyyyyyyyyyyyyyyyyyyyyyykk","kKKKKKKKKKKKKKKKKKKKKKKKKKKKKk","kyyyyyyyyyyyyyyyyyyyyyyyyyyyyk","..kkKKKKKKKKKKKKKKKKKKKKKKkk..","....kkkkkkkkkkkkkkkkkkkkkk....","......eee............eee......"],{k:'#16171d',K:'#2c2e38',c:'#7fd3ff',y:'#ffd23f',e:'#ff8a2e'});
const podS=spr(["..kkkk..",".kKccKk.","kKKccKKk","kyyyyyyk","kKKKKKKk",".kkkkkk.","..e..e.."],{k:'#16171d',K:'#2c2e38',c:'#7fd3ff',y:'#ffd23f',e:'#ff8a2e'});
const netS=spr(["n.n.n.n","nwnwnwn","n.n.n.n","nwnwnwn","n.n.n.n"],{n:'#7cff6b',w:'#ffffff'});
const boltS=spr(["wPPw","PwwP","wPPw"],{w:'#ffffff',P:'#5ff7ff'}),laserS=spr(["rrrr","rwwr","rrrr"],{r:'#ff3040',w:'#ffd0d0'}),orbS=[0,1].map(f=>spr(gen(9,9,(x,y)=>{const d=Math.hypot(x-4,y-4);return d<=4.2?(d<(f?2:1.5)?'w':d<3?'p':'P'):null}),{w:'#ffffff',p:'#ff7ae0',P:'#9b2bd9'}));
// friendlies / scenery
const astroS=[0,1].map(f=>spr([f?".a.hhhh...":"...hhhh...",f?".a.hvvvh..":"..hhvvvh..",f?"..ahvVvh..":"..hvvVvh..","..hhvvhh..",f?"..wwwww...":".awwwww...",f?"..wwbbww..":".awwbbww..","..wwbbwwp.","..wwwwwwp.","...ww.ww..","...ww.ww..","..bbb.bbb."],{h:'#f4f4f4',v:'#ffcf3f',V:'#fff7c0',w:'#e8ecf2',b:'#4a7bd8',p:'#9aa6b8',a:'#e8ecf2'}));
const satS=spr(["............a............","...........ddd...........","..........ddddd..........","PpPpPpPpPm.ggg.mPpPpPpPpP","pPpPpPpPpmgGGGgmpPpPpPpPp","PpPpPpPpPmgGGGgmPpPpPpPpP","pPpPpPpPpmgGGGgmpPpPpPpPp","..........ggggg.........."],{P:'#2b5fd9',p:'#4f8cff',m:'#9aa6b8',g:'#d9a400',G:'#ffd23f',d:'#e8ecf2',a:'#ff3040'});
const scopeS=spr(["pppppp.....................pppppp","pPpPpp..sssssssssssssssss..pPpPpp","pppppp.sSSSSSSSSSSSSSSSSSd.pppppp","pPpPppmsSSSSiiiiiiiSSSSSSdmpPpPpp","pppppp.sSSSSSSSSSSSSSSSSSd.pppppp","pPpPpp..sssssssssssssssss..pPpPpp","pppppp.....................pppppp"],{s:'#3a2a5a',S:'#6a4a9a',i:'#ffe14a',d:'#1d1430',p:'#2b5fd9',P:'#4f8cff',m:'#9aa6b8'});
const cometS=spr(["..wwww..",".wWWWWw.","wWWiWWWw","wWWWWWiw","wWiWWWWw",".wWWWWw.","..wwww.."],{w:'#bfe6ff',W:'#eaf8ff',i:'#8fb8e8'});
const jellyS=[0,1].map(f=>spr([f?"....jjjjjj....":"...jjjjjjjj...","..jjJJJJJJjj..",".jJJwJJJJJJJj.","jJJwJJJJJJJJJj","jJJJJJJJJJJJJj",f?"jjjjjjjjjjjjjj":".jjjjjjjjjjjj."],{j:'#ff5fd2',J:'#ff9be6',w:'#ffffff'}));
const whaleS=spr(["..........................bbbbbbbbbb..........","......................bbbbBBBBBBBBBBbbb.......","..t................bbbBBBBBBBBBBBBBBBBBbb.....",".ttt.............bbBBBBsBBBBBBsBBBBBBBBBBb....","tttt...........bbBBBBBBBBBBBBBBBBBBBBBBBBBb...",".tttt.......bbbBBBBBBBsBBBBBBBBBBBBBBBkBBBBb..","..tttbbbbbbbBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBb.","...ttBBBBBBBBBBBBBsBBBBBBBBBBBBBBBBBBBBBBBBBBb","..tttbbbbbBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBb",".tttt.....bbbuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuub.","tttt.........buuluuluuluuluuluuluuluuuuuuuub..",".ttt..........bbuuuuuuuuuuuuuuuuuuuuuuuuubb...","..t.............bbbbbbbffbbbbbbbbbbbbbbbb.....","......................fff.....................","......................ff......................"],{b:'#1d3f8f',B:'#3a6fd8',s:'#ffe14a',k:'#0b0a10',u:'#9fd0ff',l:'#6aa0e0',t:'#2a55b8',f:'#2a55b8'});
const sqRows=[".....GG.....","....GqqG....","...GqqGGG...",".ggGqqGGGgg.",".ggGqGGGGgg.","...GGGGGG...","..GGGGGGGG..","..GwkGGwkG..","..GwkGGwkG..","..GGGmmGGG..","...gGggGg...","..gg.gg.gg..",".gg..gg..gg.",".g..g..g..g."]; // same body plan as the hero and the Squidonia locals
const sqRows2=sqRows.slice(0,10).concat(["...gGggGg...","...gg.g.gg..","..gg..gg.g..","..g..g..g..."]);
const alienSq=[sqRows,sqRows2].map(r=>spr(r,{a:'#ffe14a',q:'#a8f5dc',g:'#1f9f7a',G:'#4fe0b0',w:'#ffffff',k:'#0b0a10',m:'#ff5f8f'}));
const ELR=["....oooo....","...oOOOOo...","..oOOOOOOo..",".oOOOOOOOOo.",".oOwkOOnnOo.",".oOOOOOnknO.",".oOOOOOOnno.",".oOOOmmOOOo.","..oOOOOOOo..","..o.b.b.bo..",".o..b.b.b.o.",".o.o.bbb..o.","..o..b.b.o..","...o.....o.."],elderS=spr(ELR,{o:'#5a2b9a',O:'#9b5cff',w:'#ffffff',k:'#0b0a10',n:'#ffd23f',m:'#ff8ab8',b:'#d8c8ff'}),calS=spr(ELR,{o:'#8a2a10',O:'#ff7a3d',w:'#ffffff',k:'#0b0a10',n:'#7fe8ff',m:'#ffd23f',b:'#ffd0b0'});
const minerS=spr(["..yyyyyy......",".yYYYYYYy.....","yYYccYYYYsssn.","yYYccYYYYsSSSn","yYYYYYYYYsssn.",".yYYYYYYy.....","..k....k......"],{y:'#c99a00',Y:'#ffd23f',c:'#5fd0ff',s:'#9aa6b8',S:'#d8dde6',n:'#ffffff',k:'#4b5260'});
const duckS=spr(["....yy....","...yyyy...","...ykyyoo.","yy.yyyy...","yyyyyyyy..","yyyyyyyyy.",".yyyyyyy.."],{y:'#ffd23f',k:'#0b0a10',o:'#ff8a2e'});
const pianoS=spr(["..kkkkkkkkkkk...",".kkkkkkkkkkkkkk.","kkkkkkkkkkkkkkkk","wbwbwwbwbwbwwbwk","kkkkkkkkkkkkkkkk",".k............k.",".k............k."],{k:'#2a2a33',w:'#ffffff',b:'#0b0a10'});
const trophyS=spr(["....gggggg....","...gGGGGGGg...","..gGGwGGGGGg..","..gGkGGGGkGg..","..gGGGGGGGGg..","...gGgGGgGg...","...g.g..g.g...","....ggggggg...",".....gGGGg....","......gGg.....",".....gGGGg....","...bbbbbbbbb..","...bBBBBBBBb..","...bbbbbbbbb.."],{g:'#d9a400',G:'#ffe14a',w:'#ffffff',k:'#0b0a10',b:'#6b3e26',B:'#8a5a36'});
const chartS=spr(["pppppppppp","pbbwbbbbbp","pbbbbbwbbp","pbwbbbbbbp","pbbbbyybbp","pbbbbbbbwp","pppppppppp"],{p:'#ffd23f',b:'#1d3f8f',w:'#ffffff',y:'#ff5fd2'});
// easter-egg friends
const roadS=spr(["..........sss..............",".........shHs..............","....rrrrrsSSsrrrr..........","..rrRRRRRRwwwRRRRRrrrr.....",".rRRRRRRRRRRRRRRRRRRRRRrr..","rRRRRRRRRRRRRRRRRRRRRRRRRRr","rRRRRRRRRRRRRRRRRRRRRRRRRRl",".rrkkkrrrrrrrrrrrrrkkkrrrr.","...kgk.............kgk.....","....k...............k......"],{s:'#e8ecf2',S:'#c9ced8',h:'#9fe8ff',H:'#2a2f3a',r:'#a8102a',R:'#e0203f',w:'#9fe8ff',k:'#1d1d24',g:'#9aa6b8',l:'#fff3a0'});
const dogRows=(c,C)=>({rows:["...gggggg....","..g.kk.k.g...","..gkCCCCkg...","..gCwCCwCg...","..gCCnnCCg...","...gCCCCg....","..cccccccc.tt",".cccccccccct.",".cc.cc.cc.cc.",".k..k..k..k.."],pal:{g:'#cfefff',k:'#4a2a14',C:C,c:c,w:'#0b0a10',n:'#2a1414',t:c}});
const mkF=(rows,pal)=>spr(rows,pal);
const laikaS=mkF(dogRows('#e8d8b8','#f4ead8').rows,dogRows('#e8d8b8','#f4ead8').pal);
const belkaS=mkF(dogRows('#ffffff','#f8f8f8').rows,dogRows('#ffffff','#f8f8f8').pal),strelkaS=mkF(dogRows('#c98a4a','#e0a868').rows,dogRows('#c98a4a','#e0a868').pal);
const hamS=spr(["...gggggg...","..g.bbbb.g..","..gbffffbg..","..gbfkfkbg..","..g.ffff.g..","...gggggg...","..sssssss...",".bsssssssb..",".b.ss.ss.b..","...bb.bb...."],{g:'#cfefff',b:'#5a3a22',f:'#e8c8a0',k:'#0b0a10',s:'#e8ecf2'});
const catS=spr(["..k......k..","..kgggggg k.","..gwwkkwwg..","..gwkwwkwg..","..gwwppwwg..","...gggggg...","..wwkkwwww.t","..wwwwkkww.t",".w.w..w.w..."],{g:'#cfefff',k:'#2a2a33',w:'#f4f4f4',p:'#ff8ab8',t:'#2a2a33'});
const tortS=spr(["....gggggg.....","..ggGgGGgGgg...",".gGgGGgGGgGGg..","gggggggggggggss","..s..s..s..s.sk"],{g:'#4a7a2a',G:'#7aa84a',s:'#a8b870',k:'#0b0a10'});
const tardiS=spr(["..pppppppp..",".pPPPPPPPPp.","pPkPPPPPPPPp","pPPPPPPPPPPm",".pPPPPPPPPp.","..p.p..p.p.."],{p:'#c9a07a',P:'#e8c8a0',k:'#0b0a10',m:'#ff8ab8'});
const blorbS=[0,1].map(f=>spr([f?"..a......a...":"...a....a....",f?"...q....q....":"...q....q....","....pppppp...","...pPwwPwwp..","...pPwkPwkp..","...pPPPPPPp..","....pppppp...","..ccccccccc..",".cCCyCCyCCCc.","ccccccccccccc",f?"...y.....y...":"....y...y...."],{a:'#ffe14a',q:'#5fe0b8',p:'#7a3ad0',P:'#a86aff',w:'#ffffff',k:'#0b0a10',c:'#1f8f8a',C:'#4fe0d0',y:'#fff3a0'}));
// structures
const cyl=(w,h,pal,stripe)=>spr(gen(w,h,(x,y)=>{if((x===0||x===w-1)&&(y===0||y===h-1))return null;if(y===0||y===h-1||x%16===0)return 's';if(stripe&&x>=w*.3&&x<w*.3+3)return 'r';if(y===(h>>1)&&x%6===3&&x>2&&x<w-3)return 'w';return 'S'}),pal);
const WHITE={s:'#b8c2d0',S:'#eef1f6',r:'#d9a400',w:'#5fd0ff'},BLACK={s:'#16171d',S:'#2c2e38',r:'#d9a400',w:'#ff3040'};
const modA=cyl(70,18,WHITE,1),modB=cyl(56,16,WHITE,1),fcbMod=cyl(90,22,BLACK,1),fcbMod2=cyl(54,18,BLACK,1);
const panel=(w,h,a,b)=>spr(gen(w,h,(x,y)=>(x===0||y===0||x===w-1||y===h-1)?'f':(((x>>2)+((y/3)|0))%2?'p':'P')),{f:'#d9a400',p:a,P:b});
const panelV=panel(26,44,'#2b5fd9','#4f8cff'),panelS=panel(20,10,'#2b5fd9','#4f8cff'),fcbPanel=panel(24,40,'#3a1010','#7a1a1a');
const truss=spr(gen(12,6,(x,y)=>(y===0||y===5)?'m':((x%6===y||x%6===5-y)?'n':null)),{m:'#9aa6b8',n:'#6c7686'});
const ringHalf=side=>spr(gen(33,93,(x,y)=>{const dx=x-16,dy=y-46,e=(dx/16)**2+(dy/46)**2,i=(dx/10)**2+(dy/40)**2;if(e>1||i<1)return null;if(side<0?dx>0:dx<=0)return null;return(y>>3)%2?'r':'y'}),{r:'#eef1f6',y:'#ffd23f'});
const ringBack=ringHalf(-1),ringFront=ringHalf(1);
const dome=(r,pal)=>spr(gen(r*2+1,r+2,(x,y)=>{if(y===r+1)return 'b';const d=Math.hypot(x-r,r-y);if(d>r)return null;return(y===Math.round(r*.55)&&x%4===1)?'w':'d'}),pal);
const domeA=dome(16,{d:'#dfe6ee',w:'#5fd0ff',b:'#6c7686'}),domeB=dome(10,{d:'#dfe6ee',w:'#ffe14a',b:'#6c7686'});
const antS=spr(["..yy..","..mm..",".m..m.","..mm..",".m..m.","..mm..",".m..m.","..mm..",".m..m.","..mm..","mmmmmm"],{m:'#9aa6b8',y:'#ff3040'});
const landerS=spr(["....mmmmmmmmmm....","...mMMMMwwMMMMm...","...mMMMMwwMMMMm...","..gggggggggggggg..","..gGGGGGGGGGGGGg..","..gGGGGGGGGGGGGg..","..gggggggggggggg..",".l..l........l..l.","l....l......l....l","ff..............ff"],{m:'#9aa6b8',M:'#d8dde6',w:'#2a2f3a',g:'#c99a00',G:'#ffd23f',l:'#9aa6b8',f:'#6c7686'});
const flagS=spr(["pbbbrrrrrr","pbwbwwwwww","pbbbrrrrrr","pwwwwwwwww","prrrrrrrrr","p.........","p.........","p.........","p.........","p.........","p........."],{p:'#d8dde6',b:'#2b4fb8',w:'#ffffff',r:'#d81e3a'});
// Squid Space Force flag: teal cloth with a white squid emblem and gold fringe, 4 waving frames
const SQF=[0,1,2,3].map(f=>spr(gen(22,32,(x,y)=>{if(x<2)return y<2?'y':'p';const cx=x-2,o=Math.round(Math.sin(cx*.45-f*1.57)*1.6*cx/19),top=3+o,ly=y-top,lx=cx;
 if(ly<0||ly>13)return null;if(ly===0||ly===13||lx===19)return 'k';if(ly===12)return 'y';
 const hw=[0,0,.5,1.5,1.5,2.5,2.5][ly];if(ly>=2&&ly<=6&&Math.abs(lx-9.5)<=hw)return ly===5&&(lx===8||lx===11)?'e':'w';
 const tl={7:[7,9,10,12],8:[7,9,10,12],9:[6,9,10,13],10:[6,8,11,13]}[ly];if(tl&&tl.includes(lx))return 'w';
 return Math.sin(cx*.45-f*1.57)>.55?'D':'T'}),{p:'#d8dde6',y:'#ffd23f',k:'#0b0a10',w:'#ffffff',e:'#0b0a10',T:'#1fae8f',D:'#127a6a'}));
const dirRed=shadow(directorS,'#ff3040');
const buoyS=spr(["....lll....","...lLLLl...","....lll....",".....m.....",".....m.....","...ooooo...","..oOOOOOo..",".oOwwOwwOo.",".oOOOOOOOo.",".oOwwOwwOo.","..oOOOOOo..","...ooooo...","....m.m....","...m...m..."],{l:'#ffe14a',L:'#ffffff',m:'#9aa6b8',o:'#d94a8a',O:'#ff7ab8',w:'#5ff7ff'});
const towerS=[0,1,2,3].map(k=>{const h=[38,52,30,46][k],w=[10,12,9,14][k],pal=[{t:'#1f9f7a',T:'#4fe0b0',w:'#ffe14a',a:'#ff5f8f'},{t:'#5a2b9a',T:'#9b5cff',w:'#5ff7ff',a:'#ffe14a'},{t:'#1f6f9f',T:'#5fc0ff',w:'#ff9be6',a:'#7cff6b'},{t:'#9a2b6a',T:'#ff6ab8',w:'#fff3a0',a:'#5ff7ff'}][k];
 return spr(gen(w,h,(x,y)=>{if(y<3)return x===(w>>1)?'a':null;const hw=(w/2)*(.35+.65*Math.min(1,(y-3)/(h*.5)));if(Math.abs(x+.5-w/2)>hw)return null;return(y%5===2&&x%3===1)?'w':(x<w/2?'T':'t')}),pal)});
const shellHut=dome(12,{d:'#ff9be6',w:'#5ff7ff',b:'#9a2b6a'});
// background canvases
function cloudCanvas(w,h,cols,seed){const c=mkC(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),D=im.data,rgb=cols.map(hx);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=(x/w-.5)*2,ny=(y/h-.5)*2,fall=1-(nx*nx+ny*ny);if(fall<=0)continue;const v=fbm(x/34,y/34,seed)*fall*1.7;let q=Math.floor(v*3.2-.6+(bay(x,y)-.5)*.9);if(q<0)continue;q=Math.min(q,rgb.length-1);const o=(y*w+x)*4;D[o]=rgb[q][0];D[o+1]=rgb[q][1];D[o+2]=rgb[q][2];D[o+3]=255}
 g.putImageData(im,0,0);return c}
const CLP=[['#1a2a5a','#24407a','#3a64a8'],['#2a2440','#3a3456'],['#3a2420','#5a3428','#7a4a30'],['#4a2010','#7a3a18','#b86a2a'],['#4a1070','#8a2aa8','#ff6ad0','#ffd0f4'],['#103a5a','#2a7aa8','#7fe8ff'],['#0e4a40','#1f8a6a','#5fe0b8'],['#1a0838','#3a1070','#7a3ad0']];
const CL=CLP.map((p,i)=>cloudCanvas(220,130,p,i*7+3));
const FARC=[];{for(let i=0;i<70;i++){const x=gr(0,WW),r=regAt(x),pal=[0,1,2,3,4,4,6][r];if(r===1&&G()<.5)continue;FARC.push({x,y:pathY(x)+gr(-1400,1400),p:gr(.18,.42),c:CL[r===4&&G()<.4?5:r===6?7:pal]})}}
const NEAR=[];for(let i=0;i<14;i++)NEAR.push({x:gr(9500,11100),y:4200+gr(-900,900),c:CL[gp([4,4,5,7])]});
const ETX0=-600,ETY0=9440,ETW=2100,ETH=290;const earthTex=(()=>{const c=mkC(ETW,ETH),g=c.getContext('2d'),im=g.createImageData(ETW,ETH),D=im.data;
 for(let ty=0;ty<ETH;ty++)for(let tx=0;tx<ETW;tx++){const wx=ETX0+tx*2+1,wy=ETY0+ty*2+1,dx=wx-EARTH.x,dy=wy-EARTH.y,hh=Math.hypot(dx,dy)-EARTH.r;if(hh>70)continue;let col;
  if(hh>3){const a=1-(hh-3)/67;if(a*a*1.1<bay(tx,ty))continue;col=hh<14?'#9fe8ff':hh<35?'#4fb6ff':'#2a64d8'}else if(hh>0)col=OL;
  else{const u=Math.atan2(dx,-dy)*EARTH.r,v=-hh,land=fbm(u/260,v/70,5),cl=fbm(u/110+50,v/36,9);col=land>.56?(land>.68?'#d9c27a':'#3fae4f'):(land<.4?'#1f5fbf':'#2a7bd8');if(cl>.6)col=cl>.66?'#ffffff':'#cfe6ff';if(v<5)col=mixA(col,'#9fe8ff',.5)}
  const o=(ty*ETW+tx)*4,c3=hx(col);D[o]=c3[0];D[o+1]=c3[1];D[o+2]=c3[2];D[o+3]=255}
 g.putImageData(im,0,0);return c})();
const sunS=(()=>{const r=34;return spr(gen(r*2+9,r*2+9,(x,y)=>{const d=Math.hypot(x-r-4,y-r-4);return d<r*.7?'w':d<r*.85?'y':d<r?'o':(d<r+4&&(x+y)%2===0?'r':null)}),{w:'#fffbe0',y:'#ffe14a',o:'#ffb02e',r:'#ff6a3d'},null)})();
const galaxyS=(()=>{const n=60;return spr(gen(n,n,(x,y)=>{const dx=x-n/2,dy=(y-n/2)*1.6,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);if(d>n/2)return null;if(d<3)return 'w';const arm=Math.sin(a*2-d*.28);return arm>.55&&hash(x,y)%3?(d<12?'p':'b'):null}),{w:'#ffffff',p:'#ffc0f0',b:'#a0b8ff'},null)})();
const FAR=[{x:600,y:7400,c:sunS,p:.12},{x:5800,y:5600,c:galaxyS,p:.1},{x:9800,y:3600,c:galaxyS,p:.1},{x:12900,y:1200,c:sunS,p:.12}];

// ---------------- entities ----------------
const coins=[];let cid=0;const addCoin=(x,y,v)=>{if(solidAt(x,y,12)||y<80||y>WH-80)return;coins.push({x,y,v,id:cid++,ph:G()*TAU})};
REG.forEach(rg=>{for(let k=0;k<20;k++){const x=gr(rg.x0+100,rg.x1-100),y=pathY(x)+gr(-1200,1200),pat=gi(0,3),v=rg.val;
 if(pat===0)for(let i=0;i<6;i++)addCoin(x+i*22,y,v);else if(pat===1)for(let i=0;i<8;i++)addCoin(x+Math.cos(i/8*TAU)*34,y+Math.sin(i/8*TAU)*34,v);
 else if(pat===2)for(let i=0;i<7;i++)addCoin(x+i*20,y-Math.sin(i/6*Math.PI)*40,v);else addCoin(x,y,v*5)}});
for(let i=0;i<10;i++)addCoin(START.x+60+i*24,START.y-20-Math.sin(i/9*Math.PI)*30,1);
[[FLAGP.x,FLAGP.y-40,20],[SOC.x,SOC.y-40,10],[HOME.x,HOME.y-HOME.r-160,40],[BH.x-260,BH.y+60,60],[ICEM.x,ICEM.y-130,25]].forEach(a=>addCoin(...a));
const drops=[],parts=[],shots=[],texts=[];
const pickups=[];const addW=(x,y,ice)=>{if(!solidAt(x,y,40))pickups.push({k:'o2',x,y,t:0,ice})};REG.forEach(rg=>{for(let k=0;k<13;k++){const x=rg.x0+(k+.5)*(rg.x1-rg.x0)/13,y=pathY(x)+gr(-380,380);addW(x,y,k%3===1)}for(let k=0;k<2;k++){const x=gr(rg.x0+150,rg.x1-150),y=pathY(x)+gr(-700,700);if(!solidAt(x,y,40))pickups.push({k:'hp',x,y,t:0})}});
const rocks=[];for(let i=0;i<260;i++){const x=gr(5000,7300),y=pathY(x)+gr(-1500,1500);if(solidAt(x,y,60))continue;const s=gi(0,9);rocks.push({x,y,vx:gr(-.25,.25),vy:gr(-.2,.2),a:G()*8,sp:gr(-.06,.06),f:ROCKS[s],r:[7,10,14,20,27][s%5],x0:5000,x1:7300})}
for(let i=0;i<45;i++){const x=gr(12550,13950),y=2100+gr(-1100,1100);if(dist(x,y,BH.x,BH.y)<300||dist(x,y,ARENA.x,ARENA.y)<450)continue;const s=gi(0,2);rocks.push({x,y,vx:gr(-.2,.2),vy:gr(-.2,.2),a:G()*8,sp:gr(-.05,.05),f:VROCKS[s],r:[8,12,16][s],x0:12500,x1:14000})}
const junk=[];for(let i=0;i<110;i++)junk.push({x:gr(1950,2780),y:gr(8300,9350),a:G()*TAU,sp:gr(-.05,.05),vx:gr(-.15,.15),vy:gr(-.1,.1),k:gi(0,3)});
const junkS=[spr(["mmmm","mMMm","mmmm"],{m:'#6c7686',M:'#9aa6b8'}),spr(["pPpP","PpPp"],{p:'#2b5fd9',P:'#4f8cff'}),spr([".bb.","bBBb",".bb."],{b:'#c96b2a',B:'#e88a3a'}),GROCK[0]];
// enemies
const ET={drone:{r:8,hp:2,notice:170,lose:330,spd:1.4,dmg:1,coins:3,cause:'Bonked by a junk drone made of old satellite parts'},
 ufo:{r:13,hp:4,notice:230,lose:430,spd:1.6,dmg:1,coins:6,cause:'Abducted by a UFO. They just wanted to probe your tentacles'},
 fighter:{r:8,hp:2,notice:260,lose:480,spd:2.5,dmg:1,coins:5,cause:'Shot down by an alien fighter squadron'},
 golem:{r:15,hp:7,notice:200,lose:380,spd:.9,dmg:2,coins:10,cause:'Crushed by an asteroid golem. Rock beats squid'},
 eel:{r:9,hp:5,notice:260,lose:520,spd:2.7,dmg:2,coins:9,cause:'Swallowed by a void eel'},
 shuttle:{r:14,hp:6,notice:250,lose:450,spd:1.4,dmg:1,coins:8,cause:'Rammed by a Federal Cephalopod Bureau Space Force shuttle'},
 agent:{r:7,hp:2,notice:220,lose:420,spd:1.9,dmg:1,coins:4,cause:'Netted by a FCB agent and filed under "specimens"'}};
const EN=[];
function addEn(t,x,y,tier,ex){const d=ET[t],e={t,x,y,hx:x,hy:y,vx:0,vy:0,hp:Math.ceil(d.hp*(1+tier*.15)),tier,noticed:0,alert:0,chase:0,cd:0,hitT:0,dead:0,resp:0,lost:0,q:0,ph:G()*TAU,face:1,sh:gi(40,100),tr:[],say:null,sayT:0,...ex};e.max=e.hp;EN.push(e);return e}
function spot(ri,far){for(let k=0;k<30;k++){const rg=REG[ri],x=gr(rg.x0+150,rg.x1-150),y=pathY(x)+gr(-1000,1000);if(!solidAt(x,y,120)&&!STATIONS.some(s=>dist(x,y,s.x,s.y)<300)&&dist(x,y,START.x,START.y)>(far||600)&&dist(x,y,ARENA.x,ARENA.y)>700)return[x,y]}return[REG[ri].x0+300,REG[ri].py-600]}
function squad(t,ri,n,at){const[x,y]=at||spot(ri),lead=addEn(t,x,y,REG[ri].tier,{slot:0});lead.sq=lead;for(let i=1;i<n;i++)addEn(t,x+i*20,y+i*14,REG[ri].tier,{sq:lead,slot:i});return lead}
function fcbTeam(ri,at){const[x,y]=at||spot(ri),pod=addEn('shuttle',x,y,REG[ri].tier,{});pod.sq=pod;for(let i=0;i<2;i++)addEn('agent',x+(i?30:-30),y+30,REG[ri].tier,{pod,sq:pod})}
[[0,'drone',12],[1,'drone',4],[1,'ufo',5],[2,'golem',5],[2,'ufo',3],[2,'drone',3],[3,'ufo',4],[3,'golem',2],[4,'eel',6],[4,'ufo',2],[5,'eel',4],[6,'eel',6],[6,'golem',3]].forEach(([ri,t,n])=>{for(let i=0;i<n;i++){const[x,y]=ri===0&&t==='drone'&&i<9?[gr(2000,2750),gr(8350,9300)]:spot(ri);addEn(t,x,y,REG[ri].tier)}});
[[2,2],[3,3],[4,2],[5,2]].forEach(([ri,n])=>{for(let i=0;i<n;i++)squad('fighter',ri,3)});
fcbTeam(0,[FCBS.x-160,FCBS.y+120]);fcbTeam(0,[FCBS.x+180,FCBS.y+80]);fcbTeam(0,[FCBS.x+20,FCBS.y-180]);[1,1,2,3,4,5].forEach(ri=>fcbTeam(ri));fcbTeam(1,[LANDER.x+60,LANDER.y-260]);fcbTeam(5,[CITY.x-300,CITY.y-300]);
const SAYS=['SQUID IN ORBIT!','ENGAGE ZERO-G PROTOCOL!','HOLD STILL, SPECIMEN!','NET IT!','FOR SCIENCE!','THIS IS THE FCB!','SUBJECT IS EVASIVE!','FILE FORM 27-B!'];
// ambient
const AMB=[];
for(let i=0;i<3;i++)AMB.push({k:'astro',x:STN.x-200+i*170,y:STN.y+(i%2?-60:60),tx:STN.x-200+i*170,ty:STN.y,ph:i});
AMB.push({k:'astro',x:MBASE.x+40,y:MBASE.y-70,tx:MBASE.x,ty:MBASE.y-10,ph:3});
for(let i=0;i<7;i++)AMB.push({k:'sat',x:gr(0,2800),y:gr(8100,9350),vx:gr(.25,.6)*(G()<.5?-1:1),ph:G()*9});
for(let i=0;i<5;i++)AMB.push({k:'comet',x:gr(4500,12000),y:gr(2500,7000),vx:gr(1.6,2.6),vy:gr(-.7,-.2)});
for(let i=0;i<26;i++)AMB.push({k:'jelly',x:gr(9500,11100),y:4200+gr(-1000,1000),ph:G()*9});
AMB.push({k:'whale',x:10300,y:4300,a:0});
for(let i=0;i<14;i++){const p=onHome(gr(-.7,.7),gr(60,260));AMB.push({k:'squid',x:p.x,y:p.y,hx:p.x,hy:p.y,ph:G()*9,f:gi(0,1)})}
AMB.push({k:'elder',x:CITY.x,y:CITY.y-120,hx:CITY.x,hy:CITY.y-120,ph:0});
for(let i=0;i<8;i++){const r=rocks[gi(0,150)];if(r&&r.x<7300)AMB.push({k:'miner',x:r.x+r.r+12,y:r.y,rock:r,ph:G()*9})}
[[duckS,240,.006],[pianoS,330,-.004],[duckS,420,.003]].forEach(([c,r,w],i)=>AMB.push({k:'lost',c,r,w,a:i*2,x:BH.x,y:BH.y}));
// easter-egg friends: [sprite, x, y, title, fact]
const FRIENDS=[[roadS,1900,7700,'The space roadster','In 2018 a real cherry-red electric sports car was launched toward Mars with a spacesuit mannequin at the wheel. It is still out there, circling the Sun.'],
 [laikaS,760,8950,'Laika the space dog','In 1957 she became the first animal to orbit the Earth.'],
 [belkaS,3200,6900,'Belka and Strelka','In 1960 these two dogs spent a day in orbit and came home safely.',strelkaS],
 [hamS,4650,7200,'Ham the chimp','In 1961 Ham flew into space, pulled his levers right on cue and splashed down safely.'],
 [catS,5500,5900,'Felicette the cat','In 1963 she became the only cat to fly to space, and she came back safe.'],
 [tortS,4300,6650,'The Zond 5 tortoises','In 1968 two tortoises became the first animals to fly around the Moon and return to Earth.'],
 [tardiS,7000,6800,'Tardigrades','In 2007 these tiny water bears survived ten days in open space. Toughest animals ever.'],
 [blorbS[0],10900,3600,'The Blorbonauts','A crew of wobbly blob aliens on a tiny saucer. They collect shiny things and hum all day.']].map(([c,x,y,t,d,c2])=>({c,c2,x,y,t,d,ph:G()*9}));
// landmarks
const LM=[{x:2400,y:8800,r:450,t:'Space Junk Field',d:'Old rockets, bolts and lost gloves. Watch for junk drones!'},{x:FCBS.x,y:FCBS.y,r:260,t:'FCB Orbital Station',d:'Headquarters of the Federal Cephalopod Bureau Space Force in orbit. Very black. Very gold. Very suspicious.'},
 {x:LANDER.x,y:LANDER.y,r:150,t:'Tranquility Landing Site',d:'An old lander, a flag and footprints that will last a million years (no wind up here).'},{x:MOON.x+300,y:MOON.y+600,r:350,t:'Dark Side of the Moon',d:'It is not actually dark all the time. It just never faces Earth.'},
 {x:DWARF.x,y:DWARF.y,r:420,t:'Dwarf Planet Squeres',d:'Too small to be a planet, too big to be a rock.'},{x:GIANT.x-1000,y:GIANT.y,r:300,t:'The Rings of Calamarus',d:'Billions of chunks of ice, all racing around the planet.'},
 {x:GIANT.x+200,y:GIANT.y-500,r:500,t:'The Great Storm',d:'A storm bigger than Earth that has been spinning for centuries.'},{x:ICEM.x,y:ICEM.y,r:260,t:'Ice Moon Europuff',d:'A frozen moon. Scientists think there is an ocean under the ice... squid cousins?'},
 {x:10750,y:3700,r:350,t:'Star Nursery',d:'Baby stars glowing in the gas. They will shine for billions of years.'},{x:BH.x,y:BH.y,r:420,t:'Event Horizon',d:'Past this line not even light escapes. Keep boosting!'},{x:BH.x,y:BH.y,r:520,t:'Lost & Found Orbit',d:'A rubber duck, a piano and another duck, circling forever.'},
 {x:SOC.x,y:SOC.y,r:120,t:'Squid Space Force Satellite',d:'Disguised as an old telescope. Inside: maps, tea and a portrait of Elder Calamaro.'}];
const PORTAL=onHome(.55,22);const CHARTP0=onMoon(-.2,30),SQFP=onMoon(.1,0),FLAGH=onMoon(.1,12),PLR=48,PLANTN=60;const OBJ=[['Dock at the Squid Space Force satellite for a briefing',SOC.x,SOC.y],['Collect 30 star coins for the journey',null,null],['Get past the FCB orbital blockade',3060,7650],['Plant the Squid Space Force flag on the Moon',FLAGH.x,FLAGH.y],['Find the homeworld star chart at the old Moon landing site',CHARTP0.x,CHARTP0.y],['Reach the squid homeworld among the stars',CITY.x,CITY.y-80],['THE END - fly home to Squidonia to celebrate',CITY.x,CITY.y-80],['Dive into Squidonia\'s ocean',PORTAL.x,PORTAL.y]];
for(const o of OBJ)if(o[1]!=null)for(let k=0;k<3;k++){const a=k*2.1+.4;addW(o[1]+Math.cos(a)*160,o[2]+Math.sin(a)*120,k===2)}
let chartTaken=0,objT='',objTg=null;const CHARTP=onMoon(-.2,30);
const objText=i=>i===1?OBJ[1][0]+' ('+Math.min(30,S.starCoins)+'/30)':OBJ[i]?OBJ[i][0]:'Squidonia is home now. Dive into the portal anytime';
function objTarget(){const o=SP.obj;if(o===1){let b=null,bd=1e9;for(const c of coins){if(gotHas(c.id))continue;const d=Math.abs(c.x-P.x)+Math.abs(c.y-P.y);if(d<bd){bd=d;b=c}}return b?[b.x,b.y]:[OBJ[2][1],OBJ[2][2]]}
 if(o===4&&chartTaken){const q=window.QUESTS&&QUESTS.spaceTarget();return q||[CITY.x,CITY.y-80]}if(o>=8)return[PORTAL.x,PORTAL.y];const t=OBJ[o]||OBJ[6];return[t[1],t[2]]}
const PT={n:0,on:0};
const setObj=i=>{SP.obj=i;api.store();objT=objText(i);objective(objT);objTg=objTarget()};

// ---------------- boss ----------------
const kRows=angry=>gen(44,34,(x,y)=>{const nx=(x-21.5)/20,ny=(y-18)/16;let inb=nx*nx+ny*ny<=1||(y<5&&Math.abs(x-21.5)<(y+1)*1.6);if(!inb)return null;
 for(const ex of[13,30]){const d=Math.hypot(x-ex,y-19);if(d<4.6){if(Math.abs(x-ex)<.8&&Math.abs(y-19)<3)return 'z';return d<3.5?'Y':'y'}}
 if(angry&&y===13&&((x>=9&&x<=17&&y>=x-4-0)||(x>=26&&x<=34)))return 'z';
 if(y>=27&&Math.abs(x-21.5)<4-(y-27))return y>29?'B':'b';if(hash(x*3,y*7)%23===0)return 's';return y>24?'L':'K'});
const kPal=a=>({K:'#6b2bd9',L:'#8a5aef',s:'#ffe14a',y:a?'#ff3040':'#ff9a1f',Y:a?'#ffb0b0':'#ffe14a',z:'#0b0a10',b:'#2a0d40',B:'#ff3fae'});
const KR=[look(kRows(0),kPal(0)),look(kRows(1),kPal(1))];
const tSeg=[7,6,6,5,5,5,4,4,4,3,3,3,2,2].map(r=>spr(gen(r*2+1,r*2+1,(x,y)=>{const d=Math.hypot(x-r,y-r);return d<=r+.2?(y>r&&d<r*.5?'p':'K'):null}),{K:'#6b2bd9',p:'#ff7ae0'}));
const SEQ={1:['orbs','swipe','orbs','swipe'],2:['beam','orbs','summon','swipe','beam'],3:['dash','ring','beam','dash','swipe','summon']},DUR={orbs:70,swipe:130,beam:110,summon:60,dash:90,ring:60};

// ---------------- core actions ----------------
function burst(x,y,c,n,s=2){for(let i=0;i<n&&parts.length<700;i++){const a=Math.random()*TAU,v=Math.random()*s+.3;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:20+Math.random()*25,c:Array.isArray(c)?c[i%c.length]:c,z:Math.random()<.3?2:1})}}
const ftxt=(x,y,s,c)=>texts.push({x,y,s,c,t:60});
function hurt(n,cause,kx,ky){if(typeof api.peaceful==='function'&&api.peaceful()&&!/black hole/i.test(cause||''))return false;if(P.inv>0||P.dead||CUT)return false;if(P.shield){P.shield=0;P.shT=SHCD();P.inv=45;SFX.shield();burst(P.x,P.y,'#7fe8ff',14);return true}
 P.hp=Math.max(0,P.hp-n);api.setHP(P.hp,P.max);P.inv=70;P.hurtF=F;P.vx+=kx*3.2;P.vy+=ky*3.2;shake=6;SFX.hurt();burst(P.x,P.y,['#ff3040','#ffffff'],10);
 if(P.hp<=0){P.dead=1;api.die(cause)}return true}
function notice(e,quiet){if(e.noticed||(typeof api.peaceful==='function'&&api.peaceful()))return;e.noticed=1;e.chase=1;e.alert=60;e.lost=0;if(!quiet)SFX.alert();
 const first={drone:['Junk drones','Robots built from space junk. They bonk anything that moves.'],ufo:['UFOs','Little green pilots with tractor beams. Dodge sideways out of the beam!'],fighter:['Alien fighter squadron','They fly in threes and shoot in bursts. Boost away to lose them.'],golem:['Asteroid golems','Living rocks that throw rocks. Slow, but they hit hard.'],eel:['Void eels','Long, fast and hungry. They swim through nothing at all.'],shuttle:['FCB space shuttles','The Federal Cephalopod Bureau Space Force followed you into orbit!'],agent:['FCB agents','Black spacesuits, sunglasses, earpieces and net guns. In space.']}[e.t];disc(first[0],first[1]);
 if(e.t==='agent'||e.t==='shuttle'){e.say=SAYS[(Math.random()*SAYS.length)|0];e.sayT=130}
 if(e.sq)for(const o of EN)if(o.sq===e.sq&&o!==e&&!o.dead)notice(o,1)}
function dmgEn(e,n,kx,ky){if(e.dead)return;e.hp-=n;e.hitT=14;e.vx+=kx*3;e.vy+=ky*3;SFX.slap();burst(e.x,e.y,'#ffffff',6);if(!e.noticed)notice(e);if(e.hp<=0)killEn(e)}
function killEn(e){e.dead=1;e.resp=60*50*((typeof api.hard==='function'&&api.hard())?.5:1);e.chase=0;e.noticed=0;SFX.boom();shake=Math.max(shake,4);burst(e.x,e.y,['#ffb02e','#ff4d1f','#ffffff','#9aa6b8'],22,2.6);
 const n=ET[e.t].coins+e.tier;for(let i=0;i<Math.min(n,8);i++){const a=Math.random()*TAU;drops.push({x:e.x,y:e.y,vx:Math.cos(a)*2,vy:Math.sin(a)*2,v:Math.max(1,Math.round(n/Math.min(n,8))),l:900})}
 if(e.t==='agent'||e.t==='shuttle')radio('Agent J',gp(['Agent down! The specimen is fighting back!','We lost a unit. Somebody fill out the paperwork.','Squid is resisting arrest. Send more nets!']))}
function collect(v,x,y){S.starCoins+=v;api.store();ftxt(x,y-8,'+'+v,v>=10?'#ff7ae0':v>=5?'#5ff7ff':'#ffe14a');burst(x,y,['#ffe14a','#ffffff'],7,1.4);SFX.coin(v)}
function fireBlaster(lv,mega){let best=null,bd=300;for(const e of EN){if(e.dead)continue;const d=dist(e.x,e.y,P.x,P.y);if(d<bd){bd=d;best=e}}
const a=best?Math.atan2(best.y-P.y,best.x-P.x):P.ang-Math.PI/2;
  const mk=(aa,ox,oy)=>shots.push({x:P.x+ox,y:P.y+oy,vx:Math.cos(aa)*6+P.vx*.5,vy:Math.sin(aa)*6+P.vy*.5,l:55,p:1,dmg:2,c:boltS});
  if(mega){const c=Math.min(1,(mega-45)/45);shots.push({x:P.x,y:P.y,vx:Math.cos(a)*7.5+P.vx*.3,vy:Math.sin(a)*7.5+P.vy*.3,l:80,p:1,pierce:1,hit:[],dmg:8,big:1+c*.6,c:boltS});shake=Math.max(shake,5);tone(90,.3,'sawtooth',.08);SFX.boom();return}
  if(lv>=4){for(const d of[-.22,0,.22])mk(a+d,0,0)}else if(lv===3){const nx=-Math.sin(a)*5,ny=Math.cos(a)*5;mk(a,nx,ny);mk(a,-nx,-ny)}else mk(a,0,0);SFX.zap()}
function attack(){if(P.cd>0)return;openClam();const bl=UL('blaster');if(bl){if(bl>=5){P.chg=1;return}P.cd=[0,14,8,9,10][bl];fireBlaster(bl);return}
 P.cd=24;P.slap=14;SFX.slap();for(const e of EN)if(!e.dead&&dist(e.x,e.y,P.x,P.y)<ET[e.t].r+26){const d=dist(e.x,e.y,P.x,P.y)||1;dmgEn(e,1,(e.x-P.x)/d,(e.y-P.y)/d)}}
function resetRun(){P.shield=0;drops.length=0;shots.length=0;chartTaken=0;for(const p of pickups)p.t=0;objT='';
 for(const e of EN){if(e.dead){e.dead=0;e.hp=e.max;e.x=e.hx;e.y=e.hy}e.chase=e.noticed=0}api.store()}
function placeStart(){P.max=10+(typeof api.hpBonus==='function'?api.hpBonus()|0:0);P.x=START.x;P.y=START.y;P.vx=P.vy=0;P.ang=0;P.hp=P.max;P.o2=O2MAX();P.inv=90;P.dead=0;P.net=0;P.reT=0;P.chg=0;P.shield=UL('shield')?1:0;P.camo=0;P.camoCd=0;INKC.length=0;inkCd=0;cam.x=P.x-W/2;cam.y=P.y-H/2;api.setHP(P.hp,P.max);api.setInk(1)}

// ---------------- update ----------------
const NOIN={l:0,r:0,u:0,d:0,ink:0,act:0};let curReg=-1,banner=null,stars2=[];
// ---------------- solar wind streams ----------------
const SWH=22,SWV=7.7,SWR=[
 [[700,8750],[1300,8380],[2000,8150],[2700,7900],[3150,7380]],
 [[3450,6850],[4300,6500],[5000,6420],[5700,6580],[6400,6700],[6950,6450]],
 [[6950,6450],[7600,6250],[8500,6150],[9200,5800],[9500,5450]],
 [[9500,5450],[10300,4950],[10850,4400],[11100,3950]],
 [[11000,4150],[10300,4650],[9300,4450],[8500,4000],[8000,3750]],
 [[3300,6700],[2500,7150],[1700,7650],[1000,8000],[700,8150]]];
const SW=SWR.map(r=>{const q=[r[0],...r,r[r.length-1]],pt=[];
 for(let i=1;i<q.length-2;i++)for(let k=0;k<12;k++){const t=k/12,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);pt.push([f(q[i-1][0],q[i][0],q[i+1][0],q[i+2][0]),f(q[i-1][1],q[i][1],q[i+1][1],q[i+2][1])])}
 pt.push(r[r.length-1]);const cum=[0],tg=[];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 for(let i=0;i<pt.length;i++){const a=pt[i],b=pt[Math.min(i+1,pt.length-1)],c=pt[Math.max(i-1,0)],dx=b[0]-c[0],dy=b[1]-c[1],l=Math.hypot(dx,dy)||1;tg.push([dx/l,dy/l]);if(i)cum.push(cum[i-1]+dist(pt[i-1][0],pt[i-1][1],a[0],a[1]));x0=Math.min(x0,a[0]);x1=Math.max(x1,a[0]);y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1])}
 return{pt,tg,cum,L:cum[cum.length-1],x0:x0-60,x1:x1+60,y0:y0-60,y1:y1+60}});
function swAt(sw,s){s=clamp(s,0,sw.L);let i=0,j=sw.cum.length-1;while(j-i>1){const m=(i+j)>>1;if(sw.cum[m]<=s)i=m;else j=m}const f=(s-sw.cum[i])/((sw.cum[j]-sw.cum[i])||1),a=sw.pt[i],b=sw.pt[j],t=sw.tg[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,t[0],t[1]]}
function swRide(ix,iy,il){P.sw=0;let bd=SWH,bs=null,bi=0,bn=null;
 for(const sw of SW){if(P.x<sw.x0||P.x>sw.x1||P.y<sw.y0||P.y>sw.y1)continue;
  for(let i=0;i<sw.pt.length-1;i++){const a=sw.pt[i],b=sw.pt[i+1],ex=b[0]-a[0],ey=b[1]-a[1],t=clamp(((P.x-a[0])*ex+(P.y-a[1])*ey)/(ex*ex+ey*ey||1),0,1),qx=a[0]+ex*t,qy=a[1]+ey*t,d=Math.hypot(P.x-qx,P.y-qy);if(d<bd){bd=d;bs=sw;bi=i;bn=[qx,qy]}}}
 if(!bs){if(P.swT>0)P.swT--;return}
 const l=Math.hypot(bs.pt[bi+1][0]-bs.pt[bi][0],bs.pt[bi+1][1]-bs.pt[bi][1])||1,tx=(bs.pt[bi+1][0]-bs.pt[bi][0])/l,ty=(bs.pt[bi+1][1]-bs.pt[bi][1])/l,nx=-ty,ny=tx,perp=il?Math.abs(ix*nx+iy*ny):0,k=perp>.5?.04:.2;
 P.vx+=(tx*SWV-P.vx)*k;P.vy+=(ty*SWV-P.vy)*k;
 if(perp<=.5){const o=(P.x-bn[0])*nx+(P.y-bn[1])*ny;P.x-=nx*o*.06;P.y-=ny*o*.06}
 P.sw=1;P.swx=tx;P.swy=ty;P.swT=40;
 if(!seen.has('Solar wind streams'))toast('Surfing the solar wind!');disc('Solar wind streams','Real solar wind is a stream of charged particles flowing out from the Sun at roughly 400 km per second.');
 if(F%2===0)parts.push({x:P.x-tx*14+(Math.random()-.5)*10,y:P.y-ty*14+(Math.random()-.5)*10,vx:-tx*1.2+(Math.random()-.5)*.8,vy:-ty*1.2+(Math.random()-.5)*.8,l:22,c:Math.random()<.5?'#ffe14a':'#7fe8ff',z:2})}
function drawSW(){const pulse=.5+.5*Math.sin(F*.1);
 for(const sw of SW){if(camX>sw.x1||camX+W<sw.x0||camY>sw.y1||camY+H<sw.y0)continue;
  ctx.lineJoin='round';ctx.lineCap='round';
  for(const[w,c,a]of[[44,'#ffb02e',.07+.03*pulse],[28,'#7fe8ff',.1],[12,'#fff3a0',.14]]){ctx.strokeStyle=c;ctx.globalAlpha=a;ctx.lineWidth=w;ctx.beginPath();let on=0;for(const p of sw.pt){const x=p[0]-camX,y=p[1]-camY;if(x<-60||x>W+60||y<-60||y>H+60){on=0;continue}if(on)ctx.lineTo(x,y);else ctx.moveTo(x,y);on=1}ctx.stroke()}
  ctx.globalAlpha=1;
  const n=Math.floor(sw.L/45);
  for(let k=0;k<n;k++){const h=hash(k*13+sw.L|0,k*7+5),s=(k*45+F*(7+(h&3)*1.5))%sw.L,o=((h>>>5)%30)-15,q=swAt(sw,s),x=q[0]-q[3]*o-camX,y=q[1]+q[2]*o-camY;
   if(x<-30||x>W+30||y<-30||y>H+30)continue;const c=k&1?'#ffe14a':'#7fe8ff';
   for(let j=0;j<4;j++){const r=swAt(sw,s-j*7);ctx.globalAlpha=1-j*.22;px(r[0]-r[3]*o-camX-1,r[1]+r[2]*o-camY-1,j?2:3,j?2:3,c)}}
  ctx.globalAlpha=1;
  for(let s=(F*5)%160;s<sw.L;s+=160){const q=swAt(sw,s),x=q[0]-camX,y=q[1]-camY;if(x<-30||x>W+30||y<-30||y>H+30)continue;
   for(let j=0;j<5;j++)for(const sg of[-1,1])px(x-q[2]*j*2.4-q[3]*sg*j*2.4-1,y-q[3]*j*2.4+q[2]*sg*j*2.4-1,3,3,'#fff3a0')}}
 ctx.globalAlpha=1}
function update(){W=api.W;H=api.H;F++;
 if(CUT)updCut();
 updPlayer();updCamo();updDecoy();updInk();updPlant();updPortal();
 const tx=CUT&&CUT.k==='win'&&CUT.t<200?(CUT.bx+BH.x)/2-W/2:P.x+P.vx*18-W/2,ty=CUT&&CUT.k==='win'&&CUT.t<200?(CUT.by+BH.y)/2-H/2:P.y+P.vy*14-H/2;
 cam.x+=(tx-cam.x)*.12;cam.y+=(ty-cam.y)*.12;cam.x=clamp(cam.x,0,WW-W);cam.y=clamp(cam.y,0,WH-H);if(shake>0)shake*=.88;if(shake<.3)shake=0;
 updWorld();updPearls();updClams();danger();updEnemies();updShots();SPM('update');
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx;p.y+=p.vy;p.vx*=.97;p.vy*=.97;if(--p.l<=0)parts.splice(i,1)}
 for(let i=texts.length-1;i>=0;i--){texts[i].y-=.4;if(--texts[i].t<=0)texts.splice(i,1)}
 if(F%6===0){const ri=regAt(P.x);if(ri!==curReg&&!(CUT&&CUT.k==='intro')){curReg=ri;banner={t:200,i:ri};disc(REG[ri].name,REG[ri].d)}api.setMeter(P.x/WW,distLabel(P.x),ZONES)}
 if(F%10===0){for(const l of LM)if(!seen.has(l.t)&&dist(P.x,P.y,l.x,l.y)<l.r)disc(l.t,l.d);for(const f of FRIENDS)if(dist(P.x,P.y,f.x,f.y)<110)disc(f.t,f.d);if(P.y>9300&&P.x<3200)disc('Planet Earth','Home sweet home. Somewhere down there is the ocean where it all started.');updObj()}
 if(banner&&--banner.t<=0)banner=null}
function distLabel(x){const A=[[0,2.6],[3900,5.585],[6100,8.6],[8350,8.89],[10300,16.09],[11850,17.39],[13550,23.1]];let l=A[0][1];for(let i=0;i<A.length-1;i++)if(x>=A[i][0])l=A[i][1]+(A[i+1][1]-A[i][1])*clamp((x-A[i][0])/(A[i+1][0]-A[i][0]),0,1);
 const km=Math.pow(10,l);if(km<1e12)return Math.round(km).toLocaleString('en-US')+' km';const ly=km/9.46e12;return ly<1e6?Math.round(ly).toLocaleString('en-US')+' ly':ly<1e9?Math.round(ly/1e6).toLocaleString('en-US')+' million ly':(ly/1e9).toFixed(1)+' billion ly'}
function updObj(){if(SP.obj===7&&api.save&&((api.save.seen||[]).includes('home')||api.save.gameWon)){SP.obj=8;api.store();objT=objText(8);objective(objT)}const o=SP.obj;if(!CUT){if(o===1&&objText(1)!==objT){objT=objText(1);objective(objT)}objTg=objTarget()}
 if(o===0&&dist(P.x,P.y,SOC.x,SOC.y)<110){talk('Elder Calamaro',['Welcome to orbit, cadet of the Squid Space Force!','Your mission: plant the Squid Space Force flag on the Moon, then reach the squid homeland among the stars.','First gather 30 star coins for the trip, then slip past the FCB blockade.']);setObj(1)}
 else if(o===1&&S.starCoins>=30){talk('Elder Calamaro',['Splendid! Now get past that FCB blockade to the east.','Boost through, do not stop to chat.']);setObj(2)}
 else if(o===2&&P.x>3000){talk('Agent J','Blockade breached! The squid is heading for the Moon. All agents, pursue!');setObj(3)}
 else if(o===3&&SP.flag&&!CUT)setObj(4)
 else if(o===4&&chartTaken&&(!window.QUESTS||QUESTS.spaceStory(SP))){talk('Elder Calamaro',['The chart is complete and the cadets are safe. Well done!','Squidonia is just past the nebula. Go, little one!']);setObj(5)}
 else if(o===5&&dist(P.x,P.y,HOME.x,HOME.y)<HOME.r+350){talk('Elder of Squidonia',['A cousin from the blue planet! Welcome home.','Come to the city, the whole family has been waiting for you.']);disc('It is real!','The squid homeworld exists, just like the Squid Space Force always believed.');setObj(6)}
 else if(o===6&&!CUT&&!P.dead&&dist(P.x,P.y,CITY.x,CITY.y)<260)startReunion()}
function updPlayer(){if(P.dead)return;const inp=CUT?NOIN:api.input();let ix=(inp.r?1:0)-(inp.l?1:0),iy=(inp.d?1:0)-(inp.u?1:0);const il=Math.hypot(ix,iy);if(il){ix/=il;iy/=il}
 const th=THRUSTM();P.boost=!!(inp.ink&&P.o2>1);let bx=ix,by=iy;if(P.boost&&!il){bx=Math.sin(P.ang);by=-Math.cos(P.ang)}
 const acc=(P.boost?.2:.075)*th*(P.net>0?.3:1);P.vx+=bx*acc;P.vy+=by*acc;P.thr=il>0||P.boost;
 const sp=Math.hypot(P.vx,P.vy),cap=(P.boost?6.4:3.3)*th;if(sp>cap&&!(P.swT>0)){const k=1-(1-cap/sp)*.12;P.vx*=k;P.vy*=k}
 const dr=P.net>0?.93:P.thr?.995:.986;P.vx*=dr;P.vy*=dr;if(P.net>0)P.net--;if(!CUT)swRide(ix,iy,il);
 const bd=dist(P.x,P.y,BH.x,BH.y);if(bd<1300){const g=Math.min(.3,3000/(bd*bd));P.vx+=(BH.x-P.x)/bd*g;P.vy+=(BH.y-P.y)/bd*g;if(bd<BH.r&&!CUT){P.dead=1;burst(P.x,P.y,'#ffffff',20);api.die('Spaghettified by a black hole. Squids are not meant to be that long');return}}
 if(CUT&&CUT.k==='intro'){P.vx=0;P.vy=-Math.max(.6,3.4-CUT.t/50)}
 P.x+=P.vx;P.y+=P.vy;if(P.x<12){P.x=12;P.vx=0}if(P.x>WW-12){P.x=WW-12;P.vx=0}if(P.y<12){P.y=12;P.vy=0}if(P.y>WH-12){P.y=WH-12;P.vy=0}
 if(!(CUT&&CUT.k==='intro'))for(const b of BODIES){const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy),m=b.r+9;if(d<m){const nx=dx/d,ny=dy/d;P.x=b.x+nx*m;P.y=b.y+ny*m;const vn=P.vx*nx+P.vy*ny;if(vn<0){P.vx-=vn*nx;P.vy-=vn*ny}P.vx*=.985;P.vy*=.985;if(F%8===0)burst(P.x-nx*8,P.y-ny*8,'#c9ccd6',1,.6)}}
 const eh=dist(P.x,P.y,EARTH.x,EARTH.y)-EARTH.r;if(eh<70&&!CUT){P.reT++;if(P.reT===1)toast('Keep diving down to fly back to the sky!');burst(P.x+Math.random()*10-5,P.y+8,['#ffb02e','#ff4d1f','#fff3a0'],2,1);if(P.reT>140){P.reT=0;P.vy=-3;toast('Re-entering the atmosphere!');api.goAct('sky')}}else P.reT=0;
 if(P.thr){const ta=Math.atan2(bx,-by);P.ang+=angD(ta,P.ang)*.15}else P.ang+=angD(P.sw?Math.atan2(P.swx,-P.swy):0,P.ang)*(P.sw?.1:.02);
 const sa=Math.sin(P.ang);if(sa<-.25)P.fl=1;else if(sa>.25)P.fl=0;
 if(!CUT){P.o2-=(1+(P.boost?6:0))/60*O2DRAIN();if(P.o2<=0){P.o2=0;if(++P.o2T>=150){P.o2T=0;P.inv=0;toast('Your helmet ran dry!');hurt(1,'Your helmet ran dry. A squid out of water!',0,0)}}else P.o2T=0}
 if(P.boost&&F%5===0)SFX.thrust();if(P.thr&&F%2===0){const a=P.ang+Math.PI/2;{const s=P.fl?11:-11;parts.push({x:P.x+Math.cos(P.ang)*s-Math.sin(P.ang)*14,y:P.y+Math.sin(P.ang)*s+Math.cos(P.ang)*14,vx:Math.cos(a)*(P.boost?2:1)+P.vx*.3,vy:Math.sin(a)*(P.boost?2:1)+P.vy*.3,l:12,c:P.boost?'#ffb02e':'#ff4d1f',z:1})}}
 {const mx=10+(typeof api.hpBonus==='function'?api.hpBonus()|0:0);if(mx!==P.max){P.hp+=Math.max(0,mx-P.max);P.max=mx;api.setHP(P.hp,P.max)}const rl=typeof api.regenLv==='function'?api.regenLv()|0:0;if(!P.dead&&!CUT&&P.hp<P.max&&F-(P.hurtF||0)>180){if(++P.rgT>=Math.max(4,12-2*rl)*60){P.rgT=0;P.hp++;api.setHP(P.hp,P.max)}}else P.rgT=0}
 if(!CUT&&api.pressed('act'))attack();if(P.chg>0){if(CUT||P.dead)P.chg=0;else if(inp.act){if(P.chg<90)P.chg++;if(P.chg===45){SFX.shield();burst(P.x,P.y,'#5ff7ff',8)}}else{const c=P.chg;P.chg=0;P.cd=c>=45?36:10;fireBlaster(c>=45?4:4,c>=45?c:0)}}if(P.cd>0)P.cd--;if(P.slap>0)P.slap--;if(P.inv>0)P.inv--;
 if(UL('shield')&&!P.shield&&--P.shT<=0){P.shield=1;SFX.shield()}
 for(const st of STATIONS){const inS=dist(P.x,P.y,st.x,st.y)<st.r;if(inS){if(!st.in){st.in=1;SFX.o2();toast('Water refilled - '+st.name);disc(st.name,st.d)}P.o2=Math.min(O2MAX(),P.o2+O2MAX()*.012);if(F%90===0&&P.hp<P.max){P.hp++;api.setHP(P.hp,P.max)}}else st.in=0}
 if(typeof api.peaceful==='function'&&api.peaceful())P.o2=O2MAX();P.o2=Math.min(P.o2,O2MAX());api.setInk(P.o2/O2MAX(),'Water')}
function updWorld(){const near=(x,y,m)=>Math.abs(x-P.x)<m&&Math.abs(y-P.y)<m*.8;const pr=MAGR();
 for(const c of coins){if(gotHas(c.id)||!near(c.x,c.y,400))continue;const d=dist(c.x,c.y,P.x,P.y);if(d<pr&&!P.dead){c.x+=(P.x-c.x)*.2;c.y+=(P.y-c.y)*.2}if(d<12&&!P.dead){gotSet(c.id);collect(c.v,c.x,c.y)}}
 for(let i=drops.length-1;i>=0;i--){const c=drops[i];c.x+=c.vx;c.y+=c.vy;c.vx*=.95;c.vy*=.95;const d=dist(c.x,c.y,P.x,P.y);if(d<pr+20){c.x+=(P.x-c.x)*.15;c.y+=(P.y-c.y)*.15}if(d<12&&!P.dead){collect(c.v,c.x,c.y);drops.splice(i,1)}else if(--c.l<=0)drops.splice(i,1)}
 for(const p of pickups){if(p.t>0){p.t--;continue}if(dist(p.x,p.y,P.x,P.y)<32&&!P.dead){if(p.k==='o2'){P.o2=Math.min(O2MAX(),P.o2+O2MAX()*.45);p.t=60*40;SFX.o2();ftxt(p.x,p.y-10,'+WATER','#5fd0ff');burst(p.x,p.y,['#9fe8ff','#ffffff'],8,1.2);disc(p.ice?'Ice comet chunks':'Water bubbles',p.ice?'Melt a chunk of comet ice and your helmet fills right up.':'Floating blobs of water. Grab them to top up your helmet.')}else if(P.hp<P.max){P.hp=Math.min(P.max,P.hp+3);api.setHP(P.hp,P.max);p.t=60*60;SFX.heal();ftxt(p.x,p.y-10,'+3 HP','#ff4d6d')}}}
 if(!chartTaken&&SP.obj>=4&&dist(P.x,P.y,CHARTP.x,CHARTP.y)<40){chartTaken=1;SFX.heal();ftxt(P.x,P.y-20,'STAR CHART!','#ffe14a');disc('The Homeworld Star Chart','Left behind by an old expedition: a map with a squid drawn next to a faraway star.')}
 for(const r of rocks){if(!near(r.x,r.y,900))continue;r.x+=r.vx;r.y+=r.vy;r.a+=r.sp;if(r.x<r.x0||r.x>r.x1)r.vx=-r.vx;if(Math.abs(r.y-pathY(r.x))>1600)r.vy=-r.vy;
  const dx=P.x-r.x,dy=P.y-r.y,d=Math.hypot(dx,dy),m=r.r+7;if(d<m&&d>0&&!P.dead){const nx=dx/d,ny=dy/d,vn=(P.vx-r.vx)*nx+(P.vy-r.vy)*ny;P.x=r.x+nx*m;P.y=r.y+ny*m;if(vn<0){P.vx-=1.6*vn*nx;P.vy-=1.6*vn*ny;if(vn<-.9){hurt(1,'Smacked by a tumbling asteroid',nx*.5,ny*.5);burst(r.x+nx*r.r,r.y+ny*r.r,'#b8a48c',6)}}}}
 for(const j of junk){if(!near(j.x,j.y,700))continue;j.x+=j.vx;j.y+=j.vy;j.a+=j.sp;if(j.x<1950||j.x>2780)j.vx=-j.vx;if(j.y<8300||j.y>9350)j.vy=-j.vy;if(dist(j.x,j.y,P.x,P.y)<9)hurt(1,'Hit by flying space junk. Somebody lost a wrench',P.x-j.x>0?.6:-.6,P.y-j.y>0?.6:-.6)}
 for(const a of AMB){if(a.k==='sat'){a.x+=a.vx;if(a.x<-40)a.x=2840;if(a.x>2840)a.x=-40;if(near(a.x,a.y,150))disc('Satellites','They beam TV, weather and maps down to Earth.');continue}
  if(a.k==='comet'){a.x+=a.vx;a.y+=a.vy;if(a.x>12500){a.x=4500;a.y=gr(3000,7200)}if(near(a.x,a.y,300))disc('A comet!','A dirty snowball from the edge of the solar system, trailing a tail millions of km long.');continue}
  if(!near(a.x,a.y,900))continue;const d=dist(a.x,a.y,P.x,P.y);
  if(a.k==='jelly'){a.y=a.y+Math.sin(F*.03+a.ph)*.25;a.x+=Math.sin(F*.007+a.ph)*.2;if(d<14)hurt(1,'Zapped by a space jellyfish',(P.x-a.x)/(d||1),(P.y-a.y)/(d||1));if(d<200)disc('Space jellyfish','They glow, they drift and they zap. Admire from a distance.')}
  else if(a.k==='whale'){a.a+=.0012;const nx=10300+Math.cos(a.a)*650,ny=4300+Math.sin(a.a*2)*260;a.f=nx<a.x;a.x=nx;a.y=ny;if(d<400){disc('The Space Whale','It swims between the stars, singing songs that last for days.');if(F%400===0)SFX.whale()}}
  else if(a.k==='squid'||a.k==='elder'){const tx=d<150?P.x+(a.hx-P.x)*.6:a.hx,ty=d<150?P.y+(a.hy-P.y)*.6:a.hy;a.x+=(tx+Math.sin(F*.02+a.ph)*20-a.x)*.02;a.y+=(ty+Math.cos(F*.025+a.ph)*14-a.y)*.02;
   if(d<140){if(a.k==='squid'){disc('Friendly alien squids','Your long-lost cousins! They wave with all ten arms.');if(F%240===Math.floor(a.ph*20)){a.say=gp(['BLORP!','WELCOME!','COUSIN!','SQUEE!']);a.sayT=90;SFX.blorp()}}else{disc('The Elder of Squidonia','The oldest squid in the galaxy. Wise, wrinkly and very kind.');a.say=['WELCOME HOME,','LITTLE ONE!'];a.sayT=2}}if(a.sayT>0)a.sayT--}
  else if(a.k==='miner'){if(d<70){a.x+=(a.x-P.x)/d*1.5;a.y+=(a.y-P.y)/d*1.5}else{a.x+=(a.rock.x+a.rock.r+12-a.x)*.03;a.y+=(a.rock.y-a.y)*.03}if(F%6===0&&d>=70)burst(a.rock.x+a.rock.r,a.rock.y,'#ffe14a',1,.8);if(d<200)disc('Mining drones','Busy little robots drilling for space metals. A bit shy.')}
  else if(a.k==='lost'){a.a+=a.w;a.x=BH.x+Math.cos(a.a)*a.r;a.y=BH.y+Math.sin(a.a)*a.r*.5}}}
function updEnemies(){for(const e of EN){const d0=ET[e.t];
  if(Math.abs(e.x-P.x)>1500||Math.abs(e.y-P.y)>1100){if(e.chase){e.chase=e.noticed=0}if(e.dead&&!e.minion&&e.resp>0)e.resp--;continue}
  if(e.dead){if(e.minion)continue;if(--e.resp<=0&&dist(P.x,P.y,e.hx,e.hy)>650){e.dead=0;e.hp=e.max;e.x=e.hx;e.y=e.hy;e.vx=e.vy=0}continue}
  const TG=DEC&&dist(DEC.x,DEC.y,e.x,e.y)<650?DEC:P,dP=dist(P.x,P.y,e.x,e.y),sp=d0.spd*(1+e.tier*.09)*((typeof api.hard==='function'&&api.hard())?1.3:1),dx=TG.x-e.x,dy=TG.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
  if(e.alert>0)e.alert--;if(e.hitT>0)e.hitT--;if(e.cd>0)e.cd--;if(e.q>0)e.q--;if(e.sayT>0)e.sayT--;
  if(P.camo>0&&e.noticed&&d>d0.r+20){e.noticed=e.chase=0;e.lost=0}
  if(e.blind>0){e.blind--;e.noticed=e.chase=0;e.lost=0}
  if(api.closeCall&&(e.chase||e._nt))api.closeCall(e,dP,d0.r+9,e.chase,P.hp);
  const vis=TG===DEC||(!P.dead&&!CUT&&!(P.camo>0)&&!(e.blind>0));if(!e.noticed){if(vis&&d<d0.notice)notice(e)}else{if(!vis||d>d0.lose*(P.boost?.8:1)){e.lost+=P.boost?3:1;if(e.lost>90){e.noticed=e.chase=0;e.lost=0;e.q=60}}else e.lost=0}
  let tvx=0,tvy=0;e.beam=0;
  if(!e.chase){let hx=e.hx+Math.sin(F*.01+e.ph)*60,hy=e.hy+Math.cos(F*.008+e.ph)*40;if(e.sq&&e.sq!==e&&!e.sq.dead){hx=e.sq.x-e.slot*22;hy=e.sq.y+(e.slot%2?16:-16)}if(e.pod&&!e.pod.dead){hx=e.pod.x+(e.slot||(e===EN[EN.indexOf(e.pod)+1]?-30:30));hy=e.pod.y+34+Math.sin(F*.03+e.ph)*8}
   if(e.t==='eel'){hx=e.hx+Math.cos(F*.012+e.ph)*150;hy=e.hy+Math.sin(F*.012+e.ph)*90}tvx=clamp((hx-e.x)*.02,-sp*.6,sp*.6);tvy=clamp((hy-e.y)*.02,-sp*.6,sp*.6)}
  else if(e.t==='drone'||e.t==='golem'||e.t==='shuttle'){const back=e.cd>45;tvx=(back?-ux:ux)*sp;tvy=(back?-uy:uy)*sp;if(e.t==='shuttle'&&d<130&&!back){tvx=-uy*sp;tvy=ux*sp}
   if(e.t==='golem'&&--e.sh<=0&&d<330){e.sh=140;shots.push({x:e.x,y:e.y,vx:ux*2.6,vy:uy*2.6,l:170,dmg:2,c:GROCK[0],rot:1,cause:'Bonked by a thrown space rock'});SFX.eshot()}}
  else if(e.t==='ufo'){const tx=TG.x+Math.sin(F*.013+e.ph)*50,ty=TG.y-110;tvx=clamp((tx-e.x)*.04,-sp,sp);tvy=clamp((ty-e.y)*.04,-sp,sp);
   if(TG===P&&Math.abs(dx)<24&&dy>10&&dy<190&&!P.dead){e.beam=dy;P.vy-=.11;P.vx+=(e.x-P.x)*.004;if(d<24&&e.cd<=0){if(hurt(1,d0.cause,0,1))P.vy+=3;e.cd=120}}else if(--e.sh<=0&&d<300){e.sh=100;shots.push({x:e.x,y:e.y+6,vx:ux*3.2,vy:uy*3.2,l:150,dmg:1,c:laserS,cause:'Zapped by a UFO laser'});SFX.eshot()}}
  else if(e.t==='fighter'){const off=Math.sin(F*.022+e.slot*2)*90,tx=TG.x-uy*off,ty=TG.y+ux*off;const a=Math.atan2(ty-e.y,tx-e.x);tvx=Math.cos(a)*sp;tvy=Math.sin(a)*sp;if(e.cd>40){tvx=-tvx;tvy=-tvy}
   if(--e.sh<=0&&d<260){e.sh=80+e.slot*12;shots.push({x:e.x,y:e.y,vx:ux*3.6,vy:uy*3.6,l:120,dmg:1,c:laserS,cause:'Shot down by an alien fighter squadron'});SFX.eshot()}}
  else if(e.t==='eel'){const w=Math.sin(F*.1+e.ph)*1.2;tvx=ux*sp-uy*w;tvy=uy*sp+ux*w;if(e.cd>50){tvx=e.vx;tvy=e.vy}}
  else if(e.t==='agent'){tvx=ux*sp;tvy=uy*sp;if(d<90){tvx=-ux*sp*.5;tvy=-uy*sp*.5}if(--e.sh<=0&&d<240){e.sh=130;shots.push({x:e.x,y:e.y,vx:ux*3,vy:uy*3,l:110,dmg:1,c:netS,net:1,cause:d0.cause});SFX.net();if(Math.random()<.5){e.say=gp(SAYS);e.sayT=110}}}
  const k=e.t==='eel'||e.t==='fighter'?.08:.05;e.vx+=(tvx-e.vx)*k;e.vy+=(tvy-e.vy)*k;e.x+=e.vx;e.y+=e.vy;if(Math.abs(e.vx)>.2)e.face=e.vx>0?1:-1;
  if(e.pod&&!e.pod.dead){const pd=dist(e.x,e.y,e.pod.x,e.pod.y);if(pd>140){e.x=e.pod.x+(e.x-e.pod.x)*140/pd;e.y=e.pod.y+(e.y-e.pod.y)*140/pd}}
  for(const b of BODIES){const bx=e.x-b.x,by=e.y-b.y,bd=Math.hypot(bx,by),m=b.r+d0.r+4;if(bd<m){e.x=b.x+bx/bd*m;e.y=b.y+by/bd*m}}
  if(e.t==='eel'){e.tr.unshift(e.x,e.y);if(e.tr.length>80)e.tr.length=80}
  if(dP<d0.r+9&&!P.dead){const spd=Math.hypot(P.vx,P.vy);if(P.boost&&spd>3.6){dmgEn(e,2,ux,uy);P.vx=-P.vx*.5;P.vy=-P.vy*.5;P.inv=Math.max(P.inv,24)}else if(e.chase&&e.cd<=0&&e.t!=='ufo'){if(hurt(d0.dmg,d0.cause,ux,uy))e.cd=100}}}}
function updShots(){for(let i=shots.length-1;i>=0;i--){const s=shots[i];if(s.home&&!P.dead&&!(P.camo>0)){const a=Math.atan2(P.y-s.y,P.x-s.x);s.vx+=Math.cos(a)*.03;s.vy+=Math.sin(a)*.03}s.x+=s.vx;s.y+=s.vy;let gone=--s.l<=0;
 if(s.p){const sr=s.big?4+14*s.big:4;if(s.big&&F%2===0)burst(s.x,s.y,['#5ff7ff','#ffffff'],2,.8);for(const e of EN)if(!e.dead&&dist(e.x,e.y,s.x,s.y)<ET[e.t].r+sr&&!(s.pierce&&s.hit.includes(e))){dmgEn(e,s.dmg,s.vx/6,s.vy/6);if(s.pierce)s.hit.push(e);else{gone=1;break}}for(const r of rocks)if(!gone&&Math.abs(r.x-s.x)<40&&dist(r.x,r.y,s.x,s.y)<r.r){gone=1;burst(s.x,s.y,'#5ff7ff',4)}}
 else if(dist(s.x,s.y,P.x,P.y)<8){if(hurt(s.dmg,s.cause,s.vx*.2,s.vy*.2)&&s.net){P.net=110;disc('Netted!','FCB net guns slow you down. Mash the thrusters to wriggle free.')}gone=1}
 if(solidAt(s.x,s.y,0))gone=1;if(gone)shots.splice(i,1)}}
function updCut(){const c=CUT;c.t++;
 if(c.k==='intro'){if(c.t%3===0)burst(P.x,P.y+14,['#ffb02e','#ff4d1f','#fff3a0'],3,1.5);if(c.t===40)radio('Agent K','Specimen has left the atmosphere! All units, engage zero-g protocol!');if(c.t>=230){CUT=null;P.vy=-.5;curReg=-1;setObj(SP.obj)}}
 else if(c.k==='fcb')updFcb(c)
 else if(c.k==='reunion')updReunion(c)}
// ---------------- flag planting + FCB-mad cutscene ----------------
let plantT=0;const cutP=[];
const FCBL=[['FCB Director','WHAT. IS. THAT. ON. MY. MOON?!'],['Agent K','Sir, it appears to be a flag, sir. With a squid on it.'],['FCB Director','I can SEE the squid, Agent K! It is WAVING at me!'],
 ['Agent J','Technically the Moon is not ours, sir. I checked the paperwork.'],['FCB Director','Then FILE MORE PAPERWORK! Form 27-B: THE MOON IS OURS! Bring me that squid!'],['Agent K','...I will cancel your lunch, sir.']];
const FCB0=70,FCBG=130,FCBEND=FCB0+FCBG*FCBL.length+20;
function flushDlg(){const d=document.getElementById('dlg');if(!d)return;const vis=()=>{const s=getComputedStyle(d);return s.display!=='none'&&s.visibility!=='hidden'&&!d.hidden};
 for(let i=0;i<30&&vis();i++)d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}
function updPlant(){if(CUT||P.dead||SP.flag||SP.obj<3||dist(P.x,P.y,FLAGH.x,FLAGH.y)>PLR){plantT=0;return}
 if(api.input().act){plantT++;if(plantT%10===0)tone(440+plantT*8,.05,'square',.03)}else plantT=Math.max(0,plantT-2);if(plantT>=PLANTN)plantFlag()}
function plantFlag(){SP.flag=1;plantT=0;collect(25,P.x,P.y);SFX.heal();burst(SQFP.x,SQFP.y,['#1fae8f','#ffffff','#ffd23f'],26,2.2);ftxt(P.x,P.y-30,'FLAG PLANTED!','#5fe0b8');
 disc('Squid flag on the Moon','The first squid flag on the Moon. One small slurp for a squid, one giant leap for squidkind.');CUT={k:'fcb',t:0,slam:0,skip:0,o2:P.o2};cutP.length=0}
function updFcb(c){P.o2=c.o2;P.vx*=.8;P.vy*=.8;P.inv=Math.max(P.inv,30);const k=c.t-FCB0;
 if(k>=0&&k%FCBG===0&&k/FCBG<FCBL.length){const l=FCBL[k/FCBG];flushDlg();talk(l[0],[l[1]]);if(l[0]==='FCB Director')c.slam=24}
 if(c.slam>0&&--c.slam===10){shake=16;SFX.boom();for(let i=0;i<10;i++)cutP.push({x:W/2+(Math.random()-.5)*W*.3,y:H*.66,vx:(Math.random()-.5)*4,vy:-2-Math.random()*3,l:50,p:1})}
 if(c.t>=40&&c.t%30===0)tone(c.t%60?660:520,.12,'square',.03);
 if(c.t>=40&&c.t%(c.slam>0?3:9)===0)for(const s of[-1,1])cutP.push({x:s,y:0,vx:s*(.4+Math.random()*.5),vy:-.6-Math.random()*.6,l:45,p:0});
 for(let i=cutP.length-1;i>=0;i--){const p=cutP[i];p.x+=p.vx;p.y+=p.vy;if(p.p)p.vy+=.2;if(--p.l<=0)cutP.splice(i,1)}
 if(c.skip||c.t>=FCBEND)endFcb()}
function endFcb(){flushDlg();CUT=null;cutP.length=0;P.inv=60;shake=0;
 if(SP.obj===3){talk('Elder Calamaro',['Ha! The flag is up and the FCB is fuming.','Next: the old star chart at the Moon landing site. It shows the way to the homeland.']);setObj(4)}else toast('The squid flag flies on the Moon!')}
addEventListener('keydown',ev=>{if(CUT&&(CUT.k==='fcb'||CUT.k==='reunion')&&CUT.t>20&&(ev.key==='Enter'||ev.key==='Escape'))CUT.skip=1},true);
addEventListener('pointerdown',ev=>{if(ev.isTrusted&&CUT&&(CUT.k==='fcb'||CUT.k==='reunion')&&CUT.t>20)CUT.skip=1},true);
function bigS(c,x,y,sc,fl){ctx.save();ctx.translate(Math.round(x),Math.round(y));if(fl)ctx.scale(-1,1);ctx.drawImage(c,fl?-c.width*sc:0,0,c.width*sc,c.height*sc);ctx.restore()}
function fcbBars(k){const bh=Math.round(H*.1*k);px(0,0,W,bh,'#000000');px(0,H-bh,W,bh,'#000000');return bh}
function drawFcb(){const c=CUT,t=c.t,ox=shake?Math.round((Math.random()-.5)*shake):0,oy=shake?Math.round((Math.random()-.5)*shake):0,s=clamp(Math.floor(H/110),2,6);
 ctx.save();ctx.translate(ox,oy);px(-20,-20,W+40,H+40,'#1a1c26');for(let x=0;x<W;x+=48)px(x,0,2,H,'#262a38');px(0,H*.8,W,H*.2+20,'#22242f');
 const ww=Math.round(W*.5),wh=Math.round(H*.3),wx=Math.round(W/2-ww/2),wy=Math.round(H*.13);px(wx-6,wy-6,ww+12,wh+12,'#3a3f50');px(wx,wy,ww,wh,'#05020c');
 for(let i=0;i<60;i++)px(wx+hash(i,3)%ww,wy+hash(i,9)%wh,1,1,i%5?'#8a90a8':'#ffffff');
 const mx=wx+ww*.72,my=wy+wh*.62,mr=Math.round(wh*.32);ctx.fillStyle='#a3a7b8';ctx.beginPath();ctx.arc(mx,my,mr,0,TAU);ctx.fill();ctx.fillStyle='#d3d6e0';ctx.beginPath();ctx.arc(mx-mr*.25,my-mr*.25,mr*.55,0,TAU);ctx.fill();
 px(mx,my-mr-s*5,1,s*5,'#d8dde6');px(mx+1,my-mr-s*5,s*3,s*2,(F>>3)&1?'#1fae8f':'#127a6a');px(wx+ww/2-1,wy,2,wh,'#3a3f50');
 const dw=Math.round(W*.36),dy=Math.round(H*.58),ds=s+2,sl=c.slam>10?-ds*2:c.slam>0?ds:0,dx=W/2-11*ds/2,dyy=dy-8*ds+sl;
 bigS(directorS,dx,dyy,ds);ctx.globalAlpha=.25+.2*Math.sin(t*.3);bigS(dirRed,dx,dyy,ds);ctx.globalAlpha=1;
 for(const p of cutP)if(!p.p){const g=Math.round((45-p.l)/6)+2;ctx.globalAlpha=p.l/45;px(W/2+p.x*ds*3+p.vx*(45-p.l)*ds*.05-g,dyy+ds+p.vy*(45-p.l)*ds*.2-g,g*2,g*2,'#e8ecf2');ctx.globalAlpha=1}
 px(W/2-dw/2,dy,dw,Math.round(H*.1),'#3a281b');px(W/2-dw/2,dy,dw,s*2,'#6b4a30');px(W/2-dw/2+s*4,dy-s*3,s*8,s*3,'#e8ecf2');T2('FORM 27-B',W/2-dw/2+s*8,dy-s*3-10,'#ffd23f',1,1);
 for(const p of cutP)if(p.p)px(p.x,p.y,s*2,s*2,'#ffffff');
 const as=s+1,ay=Math.round(H*.8)-12*as;bigS(E.agent[0].c,W*.2-5*as,ay,as,0);bigS(E.agent[1].c,W*.8-6*as,ay,as,1);
 T2('AGENT K',W*.2,ay-12,'#bfc6d6',1,1);T2('AGENT J',W*.8,ay-12,'#bfc6d6',1,1);T2('THE DIRECTOR',W/2,dy+Math.round(H*.1)+6,'#ffd23f',1,1);
 const on=(t>>4)&1;px(W/2-s*3,0,s*6,s*4,on?'#ff3040':'#7a1020');if(on){ctx.globalAlpha=.16;px(-20,-20,W+40,H+40,'#ff3040');ctx.globalAlpha=1}ctx.restore();
 const bh=fcbBars(1);if(t<160)T2('MEANWHILE, ON THE FCB COMMAND SHIP...',W/2,Math.round(bh/2-12),'#ffd23f',1,1);T2('ENTER / ESC / TAP TO SKIP',W/2,Math.round(bh/2+4),'#8a90a8',1,1)}

// ---------------- draw ----------------
const ENAME={drone:'Junk drones',ufo:'UFOs',fighter:'Alien fighter squadron',golem:'Asteroid golems',eel:'Void eels',shuttle:'FCB space shuttles',agent:'FCB agents'};let SNP=null,SND=0,SNA=0;const hasF=n=>seen.has(n)||(api.save.found||[]).includes(n);
function spNpTick(){let b=null,bd=110;const chk=(n,x,y)=>{if(!hasF(n))return;const d=dist(P.x,P.y,x,y);if(d<bd){bd=d;b={n,g:null,x,y}}};
 for(const e of EN)if(!e.dead&&ENAME[e.t]){const d=dist(P.x,P.y,e.x,e.y);if(hasF(ENAME[e.t])&&d<bd){bd=d;b={n:ENAME[e.t],e}}}
 for(const l of LM)chk(l.t,l.x,l.y);for(const f of FRIENDS)chk(f.t,f.x,f.y);
 if(b&&SNP&&b.n===SNP.n&&(b.e||null)===(SNP.e||null))SND+=6;else if(b){SNP=b;SND=0}else SND=-1}
function draw(){W=api.W;H=api.H;ctx=api.ctx;ctx.imageSmoothingEnabled=false;
 camX=Math.round(cam.x+(shake?(Math.random()-.5)*shake:0));camY=Math.round(cam.y+(shake?(Math.random()-.5)*shake:0));
 if(F%6===0&&!CUT)spNpTick();if(SNP){SNA=Math.max(0,Math.min(1,SNA+(SND>=54?.1:-.08)));const x=SNP.e?SNP.e.x:SNP.x,y=SNP.e?SNP.e.y:SNP.y;if(SNA>0&&window.__plate)window.__plate(ctx,x-camX,y-camY-18,SNP.n,SNA);else if(SND<0)SNP=null}
 if(CUT&&CUT.k==='win'&&CUT.t>=200){drawCredits();return}
 if(CUT&&CUT.k==='fcb'&&CUT.t>=40){drawFcb();return}
 if(CUT&&CUT.k==='reunion'&&CUT.t>=40){drawReunion();return}
 drawBG();SPM('bg');drawGiant(-1);drawBH(-1);drawEarth();for(const b of [MOON,DWARF,ICEM])drawTex(b);drawGiant(0);drawGiant(1);drawHome();drawPortal();drawBH(1);SPM('planets');
 drawStructures(0);for(const n of NEAR)if(onS(n.x,n.y,300))api.blitS(n.c,n.x-camX-220,n.y-camY-130,2);
 SPM('world');drawSW();drawThings();drawPearls();drawClams();drawEnemies();drawInk();for(const s of shots)if(onS(s.x,s.y,20)){const c=Array.isArray(s.c)?s.c[(F>>3)&1]:s.c;s.rot?rotd(c,s.x,s.y,F*.2):s.big?rotd(c,s.x,s.y,Math.atan2(s.vy,s.vx)+Math.PI/2,s.big*4):wbc(c,s.x,s.y)}
 drawDecoy();if(!P.dead)drawPlayer();drawStructures(1);SPM('fg');
 if(!CUT&&!P.dead&&!SP.flag&&SP.obj>=3&&dist(P.x,P.y,FLAGH.x,FLAGH.y)<=PLR){const x=P.x-camX,y=P.y-camY;T2(plantT?'PLANTING...':'HOLD F TO PLANT THE FLAG',x,y-42,'#5fe0b8',1,1);
  for(let i=0;i<24;i++){const a=i/24*TAU-Math.PI/2,qx=x+Math.cos(a)*26,qy=y+Math.sin(a)*26;px(qx-2,qy-2,4,4,OL);px(qx-1,qy-1,2,2,i/24<plantT/PLANTN?'#ffe14a':'#4a5262')}}
 for(const p of parts)px(p.x-camX,p.y-camY,p.z,p.z,p.c);for(const t of texts)T2(t.s,t.x-camX,t.y-camY,t.c,1,1);
 stars(1.35,160,1,9,['#8a90a8'],0);drawHUD();if(!CUT&&!P.dead){PT.n++;drawPearlArrows();objTg=objTarget();window.__OBJM=objTg?[objTg[0],objTg[1]]:null;{let b=null,bd=1e9;for(const p of PEARLS){if(SP.pg.includes(p.i))continue;const d=(p.x-P.x)**2+(p.y-P.y)**2;if(d<bd){bd=d;b=p}}window.__OBJS=(window.QUESTS&&QUESTS.sideTarget('space'))||(b?[b.x,b.y]:null)}if(objTg){PT.on++;pointTo(objTg[0]-camX,objTg[1]-camY,SP.obj===1?'coin':'mission')}}if(CUT&&(CUT.k==='fcb'||CUT.k==='reunion'))fcbBars(clamp(CUT.t/40,0,1));if(CUT&&CUT.k==='win'&&CUT.t>150){ctx.globalAlpha=clamp((CUT.t-150)/50,0,1);px(0,0,W,H,'#ffffff');ctx.globalAlpha=1}}
function stars(p,cell,n,seed,cols,big){const ox=camX*p+seed*977,oy=camY*p+seed*331,c0=Math.floor(ox/cell),c1=Math.floor((ox+W)/cell),r0=Math.floor(oy/cell),r1=Math.floor((oy+H)/cell);
 for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++)for(let k=0;k<n;k++){const h=hash(cx*31+k*7+seed*101,cy*17-k*13+seed);const sx=cx*cell+(h%cell)-ox,sy=cy*cell+((h>>>9)%cell)-oy;if(((h>>>24)&7)===0&&Math.sin(F*.05+h)<-.2)continue;const c=cols[(h>>>20)%cols.length];
  if(big&&((h>>>27)&3)===0){px(sx-1,sy,3,1,c);px(sx,sy-1,1,3,c)}else px(sx,sy,1,1,c)}}
function drawBG(){const cx=camX+W/2;let i=regAt(cx),a=REG[i],b=a,t=0;if(i<REG.length-1&&cx>a.x1-400){b=REG[i+1];t=(cx-(a.x1-400))/800}else if(i>0&&cx<a.x0+400){b=REG[i-1];t=(a.x0+400-cx)/800}
 const c1=mixA(a.bg,b.bg,t),c2=mixA(a.bg2,b.bg2,t),nb=10,ey=clamp((camY+H-8000)/1500,0,1);for(let k=0;k<nb;k++){const y0=Math.floor(k*H/nb);px(0,y0,W,Math.ceil(H/nb)+1,mixA(c1,mixA(c2,c1,.6-ey*.6),k/(nb-1)))}
 const ccx=camX+W/2,ccy=camY+H/2;for(const f of FAR){const sx=W/2+(f.x-ccx)*f.p-f.c.width/2,sy=H/2+(f.y-ccy)*f.p-f.c.height/2;api.blit(f.c,sx,sy)}
 stars(.05,90,3,1,a.st,1);for(const c of FARC){const sx=W/2+(c.x-ccx)*c.p-110,sy=H/2+(c.y-ccy)*c.p-65;if(sx>-230&&sx<W+10&&sy>-140&&sy<H+10)api.blit(c.c,sx,sy)}
 stars(.15,110,3,2,a.st,1);stars(.35,140,2,3,['#ffffff',a.st[1]||'#ffffff'],1);
 if(F%170===0)stars2.push({x:Math.random()*W,y:Math.random()*H*.5,vx:3+Math.random()*2,vy:1.2,l:40});for(let k=stars2.length-1;k>=0;k--){const s=stars2[k];s.x+=s.vx;s.y+=s.vy;for(let j=0;j<8;j++)px(s.x-s.vx*j*.8,s.y-s.vy*j*.8,1,1,j<2?'#ffffff':j<5?'#bfe6ff':'#5a6a9a');if(--s.l<=0)stars2.splice(k,1)}}
function span(cx,cy,r,y){const dy=y-cy,q=r*r-dy*dy;if(q<=0)return null;const w=Math.sqrt(q);return[cx-w,cx+w]}
function fs(a,b,y,h,c){a=Math.max(0,Math.round(a));b=Math.min(W,Math.round(b));if(b>a){ctx.fillStyle=c;ctx.fillRect(a,y,b-a,h)}}
function discF(cx,cy,r,c,st=2){for(let y=Math.max(0,Math.floor((cy-r)/st)*st);y<Math.min(H,cy+r);y+=st){const s=span(cx,cy,r,y+st/2);if(s)fs(s[0],s[1],y,st,c)}}
function sdisc(b,cols,lx=-.6,ly=-.55,ol=2,sx,sy,rr){const cx=sx!=null?sx:b.x-camX,cy=sy!=null?sy:b.y-camY,r=rr||b.r;if(cx+r<-4||cx-r>W+4||cy+r<-4||cy-r>H+4)return;if(ol)discF(cx,cy,r+ol,OL);
 const bx=cx+lx*r*.3,by=cy+ly*r*.3,qx=cx+lx*r*.5,qy=cy+ly*r*.5;for(let y=Math.max(0,Math.floor((cy-r)/2)*2);y<Math.min(H,cy+r);y+=2){const yy=y+1,a=span(cx,cy,r,yy);if(!a)continue;fs(a[0],a[1],y,2,cols[0]);const s=span(bx,by,r*1.02,yy);if(s)fs(Math.max(a[0],s[0]),Math.min(a[1],s[1]),y,2,cols[1]);const c=span(qx,qy,r*.62,yy);if(c)fs(Math.max(a[0],c[0]),Math.min(a[1],c[1]),y,2,cols[2])}}
const CRAT=[];for(let i=0;i<26;i++){const a=G()*TAU,d=Math.sqrt(G())*(MOON.r-70);CRAT.push([MOON.x+Math.cos(a)*d,MOON.y+Math.sin(a)*d,gr(10,60)])}for(let i=0;i<7;i++){const a=G()*TAU,d=G()*(DWARF.r-30);CRAT.push([DWARF.x+Math.cos(a)*d,DWARF.y+Math.sin(a)*d,gr(6,20)])}
function drawCraters(){for(const[x,y,r]of CRAT){if(!onS(x,y,r+4))continue;discF(x-camX,y-camY,r+2,'#c3c6d2');sdisc(null,['#6d7183','#7d8193','#9a9eae'],.6,.55,0,x-camX,y-camY,r)}}
function drawEarth(){if(camY+H<ETY0||camX>ETX0+ETW*2||camX+W<ETX0)return;const sx=clamp(Math.floor((camX-ETX0)/2),0,ETW-1),sy=clamp(Math.floor((camY-ETY0)/2),0,ETH-1),sw=Math.min(ETW-sx,Math.ceil(W/2)+2),sh=Math.min(ETH-sy,Math.ceil(H/2)+2);if(sw>0&&sh>0)ctx.drawImage(earthTex,sx,sy,sw,sh,ETX0+sx*2-camX,ETY0+sy*2-camY,sw*2,sh*2)}
function ell(cx,cy,rx,ry,y){const d=(y-cy)/ry;if(d*d>=1)return null;const w=rx*Math.sqrt(1-d*d);return[cx-w,cx+w]}
function annulus(cx,cy,ri,ro,k,c,half){const ryo=ro*k,ryi=ri*k,y0=half<0?cy-ryo:cy,y1=half<0?cy:cy+ryo;for(let y=Math.max(0,Math.floor(y0/2)*2);y<Math.min(H,y1);y+=2){const o=ell(cx,cy,ro,ryo,y+1);if(!o)continue;const i=ell(cx,cy,ri,ryi,y+1);if(!i)fs(o[0],o[1],y,2,c);else{fs(o[0],i[0],y,2,c);fs(i[1],o[1],y,2,c)}}}
const GB=['#f3d9a8','#d99a5b','#b8683a','#f6e7c6','#c9824a','#e8b77a','#a85a32'],GBd=GB.map(c=>mixA(c,'#3a1c12',.45));
// painted planets: 2px cells, lit from the upper left, dithered between five shades. Built once, the first time each one comes near.
const TEX=new Map();
function planetTex(b){const n=Math.ceil(b.r),c=mkC(n,n),g=c.getContext('2d'),im=g.createImageData(n,n),D=im.data,r=b.r,cr=CRAT.filter(q=>dist(q[0],q[1],b.x,b.y)<r),SH=new Map();
 const shades=col=>{let v=SH.get(col);if(!v){v=[mixA(col,'#0a0820',.68),mixA(col,'#0a0820',.45),mixA(col,'#0a0820',.2),col,mixA(col,'#ffffff',.28)].map(hx);SH.set(col,v)}return v};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=(i+.5)*2-r,v=(j+.5)*2-r,d2=(u*u+v*v)/(r*r);if(d2>=1)continue;const nx=u/r,ny=v/r,nz=Math.sqrt(1-d2),bend=1+.35*(1-nz),U=u*bend,V=v*bend;let lt=-nx*.42-ny*.5+nz*.72,col;
  if(b===MOON){const m=fbm(U/150+20,V/150,31),f=vnoise(U/16,V/16,7);col=m>.56?'#8b90a6':m>.5?'#9ca1b4':'#b9bdcb';lt+=(f-.5)*.22;for(const[qx,qy,qr]of cr){const a=b.x+u-qx,e=b.y+v-qy,q=Math.hypot(a,e)/qr;if(q<1.14){const s=(a+e)/(qr*1.41);if(q>.86)lt+=s>0?-.18:.28;else{lt+=-.16+s*.34;col='#8b90a6'}}}}
  else if(b===DWARF){const m=fbm(U/46+5,V/34,12);col=m>.58?'#6d5746':m>.46?'#8f765e':'#b39a7d';lt+=(vnoise(U/9,V/9,3)-.5)*.3;for(const[qx,qy,qr]of cr){const a=b.x+u-qx,e=b.y+v-qy,q=Math.hypot(a,e)/qr;if(q<1.15){const s=(a+e)/(qr*1.41);lt+=q>.85?(s>0?-.2:.3):-.16+s*.35}}}
  else if(b===ICEM){const k=Math.abs(fbm(U/38+9,V/38,44)-.5),k2=Math.abs(fbm(U/24+40,V/30,45)-.5);col=k<.018?'#b8745a':k2<.014?'#6fa3cf':'#cfe8f8'}
  else if(b===HOME){const m=fbm(U/120+3,V/105,61),cl=fbm(U/85+70,V/26,66);col=cl>.62?'#d9fff2':m>.6?'#9a6cf0':m>.54?'#7443cf':m>.52?'#f2d9a0':m>.44?'#2cc3a2':'#1a9c88';if(cl>.62)lt+=.12}
  else{const w=V/r+(fbm(U/210,V/70,81)-.5)*.16+Math.sin(U/r*2.2)*.02,q=w*7+7,bi=((Math.floor(q)%7)+7)%7,st=fbm(U/150,V/7,83);col=st>.62?mixA(GB[bi],'#ffffff',.18):st<.36?mixA(GB[bi],'#5a2414',.22):GB[bi];
   const a=(u-r*.3)/96,e=(v-r*.25)/44,s=a*a+e*e;if(s<1){const sw=Math.sin(Math.atan2(e,a)*2+Math.sqrt(s)*13);col=s>.86?'#f6e7c6':sw>.35?'#ef8a5a':sw<-.45?'#a83a24':'#cf5232'}}
  let k=Math.floor(lt*4.1+.35+(bay(i,j)-.5)*.75);k=k<0?0:k>4?4:k;const t=shades(col)[k],o=(j*n+i)*4;D[o]=t[0];D[o+1]=t[1];D[o+2]=t[2];D[o+3]=255}
 g.putImageData(im,0,0);TEX.set(b,c);return c}
function drawTex(b){const cx=b.x-camX,cy=b.y-camY,r=b.r;if(cx+r<-500||cx-r>W+500||cy+r<-400||cy-r>H+400)return;const t=TEX.get(b)||planetTex(b);if(cx+r<-4||cx-r>W+4||cy+r<-4||cy-r>H+4)return;discF(cx,cy,r+2,OL);
 const x0=Math.round(cx-r),y0=Math.round(cy-r),sx=Math.max(0,Math.floor(-x0/2)),sy=Math.max(0,Math.floor(-y0/2)),sw=Math.min(t.width-sx,Math.ceil(W/2)+2),sh=Math.min(t.height-sy,Math.ceil(H/2)+2);if(sw>0&&sh>0)ctx.drawImage(t,sx,sy,sw,sh,x0+sx*2,y0+sy*2,sw*2,sh*2)}
function drawGiant(part){const cx=GIANT.x-camX,cy=GIANT.y-camY,r=GIANT.r;if(cx+r*1.95<0||cx-r*1.95>W||cy+r+10<0||cy-r-10>H)return;
 if(part!==0){for(const[a,b,c]of[[1.2,1.88,OL],[1.22,1.42,'#d8c3a0'],[1.47,1.68,'#b99a72'],[1.7,1.86,'#efe0c2']])annulus(cx,cy,r*a,r*b,.16,c,part);if(part>0)for(let i=0;i<40;i++){const a=i*.157+F*.002,rr=r*(1.25+(i*37%60)/100);if(Math.sin(a)>0)px(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.16,2,2,'#ffffff')}return}
 drawTex(GIANT)}
function drawHome(){const cx=HOME.x-camX,cy=HOME.y-camY,r=HOME.r;if(cx+r+20<0||cx-r-20>W||cy+r+20<0||cy-r-20>H)return;discF(cx,cy,r+14,'#0e3a3a');discF(cx,cy,r+8,'#1f6a64');drawTex(HOME)}
function drawBH(part){const cx=BH.x-camX,cy=BH.y-camY;if(!onS(BH.x,BH.y,420))return;const ann=[[260,330,'#4a1a7a'],[190,260,'#b33ad9'],[130,190,'#ff6a3d'],[95,130,'#ffb02e'],[70,95,'#fff3a0']];
 for(const[ri,ro,c]of ann)annulus(cx,cy,ri,ro,.22,c,part);
 if(part<0){for(let y=Math.floor((cy-BH.r-22)/2)*2;y<cy;y+=2){const o=span(cx,cy,BH.r+22,y+1),i=span(cx,cy,BH.r+10,y+1);if(!o)continue;if(!i)fs(o[0],o[1],y,2,'#ffb02e');else{fs(o[0],i[0],y,2,'#ffb02e');fs(i[1],o[1],y,2,'#ffb02e')}}discF(cx,cy,BH.r+4,OL);discF(cx,cy,BH.r,'#000000')}
 for(let i=0;i<70;i++){const a=i*.7+F*(.004+(i%5)*.002),rr=80+(i*53%250);if((Math.sin(a)>0)===(part>0))px(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.22,2,1,rr<140?'#ffffff':'#ffd0a0')}}
function surf(c,b,a,h=0){const p={x:b.x+Math.sin(a)*(b.r+h),y:b.y-Math.cos(a)*(b.r+h)};if(!onS(p.x,p.y,80))return;rotd(c,p.x,p.y,a,1,-c.height+2)}
function drawStructures(front){const blink=(F>>4)&1;
 if(!front){if(onS(STN.x,STN.y,360)){for(let x=-300;x<300;x+=12)api.blit(truss,STN.x+x-camX,STN.y-3-camY);for(const sx of[-290,290])for(const sy of[-50,8])api.blit(panelV,STN.x+sx-13-camX,STN.y+sy-camY+(sy<0?-0:0));
  api.blit(modA,STN.x-205-camX,STN.y-9-camY);api.blit(modB,STN.x+80-camX,STN.y-8-camY);api.blit(ringBack,STN.x+4-camX,STN.y-46-camY);T2('KELP-1',STN.x-190-camX,STN.y-camY-22,'#ffe14a');if(blink)px(STN.x+300-camX,STN.y-4-camY,2,2,'#ff3040')}
  if(onS(FCBS.x,FCBS.y,320)){for(let x=-220;x<220;x+=12)api.blit(truss,FCBS.x+x-camX,FCBS.y-3-camY);for(const sx of[-220,200])for(const sy of[-46,8])api.blit(fcbPanel,FCBS.x+sx-camX,FCBS.y+sy-camY);api.blit(fcbMod,FCBS.x-110-camX,FCBS.y-11-camY);api.blit(fcbMod2,FCBS.x+20-camX,FCBS.y-9-camY);api.blit(antS,FCBS.x-camX,FCBS.y-34-camY);T2('FCB',FCBS.x-90-camX,FCBS.y-30-camY,'#ffd23f',2);if(blink){px(FCBS.x-110-camX,FCBS.y-14-camY,2,2,'#ff3040');px(FCBS.x+72-camX,FCBS.y-12-camY,2,2,'#ff3040')}}
  if(onS(SOC.x,SOC.y,60))wbc(scopeS,SOC.x,SOC.y);
  surf(landerS,MOON,-.2);surf(flagS,MOON,-.12);for(let i=0;i<14;i++){const a=-.19+i*.009,p={x:MOON.x+Math.sin(a)*(MOON.r-1),y:MOON.y-Math.cos(a)*(MOON.r-1)};if(onS(p.x,p.y,4))px(p.x-camX,p.y-camY+(i%2),2,1,'#5d6275')}
  if(SP.flag)surf(SQF[(F>>3)&3],MOON,.1);else if(SP.obj>=3&&onS(SQFP.x,SQFP.y,30)){const on=(F>>4)&1;for(let i=0;i<12;i++){const a=i/12*TAU+F*.03,x=FLAGH.x-camX+Math.cos(a)*12,y=FLAGH.y-camY+Math.sin(a)*12;px(x-2,y-2,4,4,OL);px(x-1,y-1,2,2,on?'#ffe14a':'#5fe0b8')}}
  if(!chartTaken&&SP.obj>=4){const p=onMoon(-.2,30);if(onS(p.x,p.y,20))wbc(chartS,p.x,p.y+Math.sin(F*.05)*2)}
  surf(domeA,MOON,.3);surf(domeB,MOON,.36);surf(domeA,MOON,.41);surf(antS,MOON,.46);surf(domeB,DWARF,0);surf(antS,DWARF,.12);
  for(let i=0;i<12;i++)surf(i%3===2?shellHut:towerS[i%4],HOME,-.6+i*.11);
  if(onS(9200,5230,60)){api.blit(modB,9200-28-camX,5222-camY);api.blit(panelS,9200-50-camX,5225-camY);api.blit(panelS,9200+30-camX,5225-camY)}
  if(onS(9900,4550,40))wbc(buoyS,9900,4550+Math.sin(F*.04)*3);if(onS(12450,2700,60)){api.blit(modB,12450-28-camX,2692-camY);api.blit(antS,12450-camX,2668-camY)}}
 else if(onS(STN.x,STN.y,360))api.blit(ringFront,STN.x+4-camX,STN.y-46-camY)}
function drawThings(){const ci=(F>>3)%4,cf=[0,1,2,1][ci];
 for(const c of coins){if(gotHas(c.id)||!onS(c.x,c.y,10))continue;const set=coinPal[c.v>=10?2:c.v>=5?1:0][cf];wbc(set,c.x,c.y+Math.sin(F*.06+c.ph)*2)}
 for(const c of drops)if(onS(c.x,c.y,10)&&(c.l>120||(F>>2)&1))wbc(coinPal[0][cf],c.x,c.y);
 for(const p of pickups)if(!p.t&&onS(p.x,p.y,12))wbc(p.k==='o2'?(p.ice?iceS:bubS):heartS,p.x,p.y+Math.sin(F*.05+p.x)*2);
 for(const r of rocks)if(onS(r.x,r.y,r.r*1.4))wbc(r.f[((Math.floor(r.a)%8)+8)%8],r.x,r.y);
 for(const j of junk)if(onS(j.x,j.y,8))rotd(junkS[j.k],j.x,j.y,j.a);
 for(const f of FRIENDS)if(onS(f.x,f.y,60)){const y=f.y+Math.sin(F*.03+f.ph)*5;if(f.t==='The Blorbonauts'){wbc(blorbS[(F>>4)&1],f.x,y);wbc(blorbS[((F>>4)+1)&1],f.x+18,y+4)}else rotd(f.c,f.x,y,Math.sin(F*.02+f.ph)*.25);if(f.c2)rotd(f.c2,f.x+22,y+6,-Math.sin(F*.02+f.ph)*.25);if(dist(f.x,f.y,P.x,P.y)<90&&f.t!=='The space roadster')bubble(f.t==='Tardigrades'?'...':'HI!',f.x-camX,y-camY-10)}
 for(const a of AMB){if(!onS(a.x,a.y,a.k==='comet'?160:90))continue;const x=a.x,y=a.y;
  if(a.k==='astro'){const p={x:a.tx,y:a.ty};for(let i=1;i<10;i++)px(x+(p.x-x)*i/10-camX,y+(p.y-y)*i/10-camY+Math.sin(i*.6+F*.03)*3,1,1,'#d8dde6');wbc(astroS[dist(x,y,P.x,P.y)<120?(F>>4)&1:0],x,y+Math.sin(F*.03+a.ph)*4);if(dist(x,y,P.x,P.y)<120){disc('Astronauts on EVA','Space-walking humans, tethered so they do not float away. They seem happy to see you.');bubble('HI SQUID!',x-camX,y-camY-10)}}
  else if(a.k==='sat'){wbc(satS,x,y);if((F>>4)&1)px(x-camX,y-camY-5,2,2,'#ff3040')}
  else if(a.k==='comet'){const l=Math.hypot(a.vx,a.vy);for(let i=1;i<46;i++){const tx=x-a.vx/l*i*3+Math.sin(i*.7+F*.2)*i*.12,ty=y-a.vy/l*i*3+Math.cos(i*.5+F*.2)*i*.12;px(tx-camX,ty-camY,i<15?2:1,i<15?2:1,i<8?'#ffffff':i<22?'#bfe6ff':'#5f8fc8')}wbc(cometS,x,y)}
  else if(a.k==='jelly'){const s=jellyS[(F>>4)&1];wbc(s,x,y);for(let t=0;t<4;t++)for(let i=0;i<10;i++)px(x-6+t*4+Math.sin(F*.08+i*.6+t)*2-camX,y+4+i*2-camY,1,1,i<5?'#ffd1f4':'#ff9be6')}
  else if(a.k==='whale'){api.blitS(whaleS,x-48-camX,y-16-camY,2,!a.f);if(F%5===0)burst(x+(a.f?40:-40),y,'#ffe14a',1,.4)}
  else if(a.k==='squid'){wbc(alienSq[(F>>4)&1],x,y);if(a.sayT>0)bubble(a.say,x-camX,y-camY-10)}
  else if(a.k==='elder'){api.blitS(elderS,x-14-camX,y-16-camY,2);if(a.sayT>0)bubble(a.say,x-camX,y-camY-20)}
  else if(a.k==='miner'){wbc(minerS,x,y,true);if(dist(x,y,P.x,P.y)>=70){const r=a.rock;for(let i=0;i<6;i++)px(x-8-i*(x-8-r.x-r.r)/6-camX,y-camY,1,1,(F>>1)&1?'#ff3040':'#ffe14a')}}
  else if(a.k==='lost')rotd(a.c,x,y,a.a*3)}}
function drawEnemies(){for(const e of EN){if(e.dead||!onS(e.x,e.y,60))continue;const L=E[e.t][e.t==='eel'?0:(F>>3)&1],c=L.c,x=Math.round(e.x-camX-c.width/2),y=Math.round(e.y-camY-c.height/2),fl=e.t==='fighter'?e.face<0:e.face>0&&e.t!=='ufo'&&e.t!=='shuttle'?false:e.face<0;
 if(e.t==='eel')for(let i=e.tr.length-2;i>=8;i-=8){const s=eelSeg[Math.min(4,(i/16)|0)];api.blit(s,e.tr[i]-camX-(s.width>>1),e.tr[i+1]-camY-(s.height>>1))}
 if(e.pod&&!e.pod.dead){const n=8;for(let i=1;i<n;i++)px(e.x+(e.pod.x-e.x)*i/n-camX,e.y+(e.pod.y-e.y)*i/n-camY+Math.sin(i+F*.05)*2,1,1,'#ffd23f')}
 if(e.beam){for(let k=0;k<e.beam;k+=2){const w=6+k*.18;px(e.x-w/2-camX,e.y+8+k-camY,w,2,((k>>1)+(F>>2))%3?'#c8ff9a':'#7cff6b')}}
 const efl=e.t==='eel'||e.t==='fighter'?e.face<0:e.face<0&&e.t!=='ufo';
 if(e.chase)for(const[ox,oy]of[[-1,0],[1,0],[0,-1],[0,1]])api.blit(L.red,x+ox,y+oy,efl);api.blit(e.hitT&2?L.wht:c,x,y,efl);
 const mx=Math.round(e.x-camX),my=y-7;if(e.alert>0){const by=my-6-Math.round(Math.min(4,(60-e.alert)/3));px(mx-4,by-1,10,12,OL);px(mx-3,by,8,10,'#ffffff');px(mx,by+1,2,5,'#e02030');px(mx,by+7,2,2,'#e02030')}
 else if(e.chase&&(F>>3)&1){px(mx-1,my-1,4,7,OL);px(mx,my,2,3,'#ff3040');px(mx,my+4,2,1,'#ff3040')}else if(e.q>0)T2('?',mx-2,my-4,'#d9c8ff');
 if(e.sayT>0&&e.say&&e.alert<=0)bubble(e.say,mx,y-4)}}
function drawSquid(sx,sy,ang,sc,thr,boost,fl,lv=1){const K=suitKit(api.hero()[0]);ctx.save();ctx.translate(Math.round(sx),Math.round(sy));ctx.rotate(ang);ctx.scale(fl?-sc:sc,sc);const ox=-16,oy=-18;
 ctx.drawImage(packS,ox,oy);if(thr){const f=flames[boost?3+((F>>2)&1):(F>>2)%3];ctx.drawImage(f,ox+6-(f.width>>1),oy+31)}
 ctx.drawImage(K.t[(F>>(thr?2:4))&3],ox,oy);ctx.drawImage(glassB,ox,oy);ctx.drawImage(K.h,0,0,18,22,ox+8,oy-2,18,22);drawWater(ox,oy,lv,thr);ctx.drawImage(glassF,ox,oy);ctx.drawImage(suitBody,ox,oy);ctx.restore()}
function drawWater(ox,oy,lv,thr){lv=clamp(lv,0,1);if(lv<=0)return;const top=HCY-HR+1,bot=HCY+HR-1,wl=bot-(bot-top)*lv,sl=(thr?Math.sin(F*.25)*.22:Math.sin(F*.05)*.06);
 for(let x=Math.ceil(HCX-HR+1);x<HCX+HR-1;x++){const dx=x+.5-HCX,hh=Math.sqrt(Math.max(0,(HR-1.2)**2-dx*dx)),y0=Math.max(HCY-hh,Math.round(wl+dx*sl)),y1=HCY+hh;if(y1<=y0)continue;
  ctx.globalAlpha=.3;ctx.fillStyle='#8fd8ff';ctx.fillRect(ox+x,Math.round(oy+y0),1,Math.round(y1-y0));ctx.globalAlpha=.85;ctx.fillStyle='#e6f8ff';ctx.fillRect(ox+x,Math.round(oy+y0),1,1)}ctx.globalAlpha=1}
const pearlS=spr(["..gggg..",".g.ww.g.","g.wWWw.g","g.WWWW.g",".gWWWWg.","..gggg.."],{g:'#bfe6ff',w:'#ffffff',W:'#f2e8f4'});
SP.pg=SP.pg||[];const PEARLS=[];const CLAMS=[];{const G2=mulberry(9191);for(let i=0;i<14;i++){const x=400+i*(13200/13)+G2()*200,y=pathY(x)+(G2()-.5)*500;PEARLS.push({x,y})}for(const l of LM.slice(0,6))PEARLS.push({x:l.x+120,y:l.y-l.r*.4});PEARLS.splice(7);PEARLS.forEach((p,i)=>{p.i=i;p.ph=i*1.3;while(solidAt(p.x,p.y,30))p.y-=40})}
SP.clams=SP.clams||[];
{const G3=mulberry(5151);for(let i=0;i<10;i++){const x=1500+i*1080+G3()*300,sd=G3()<.5?-1:1;let y=pathY(x)+sd*(110+G3()*140),k=0;while(solidAt(x,y,40)&&k++<30)y-=40;CLAMS.push({i,x,y,rk:3+(i%2),ph:i*1.7})}}
const clamS=spr(["..kkkkkk..",".kKKKKKKk.","kKwKKKKwKk","kKKKKKKKKk","kddddddddk",".kmmWWmmk.","..mmmmmm.."].map(r=>r.replace(/k/g,'K')),{K:'#b8a0e8',w:'#ffffff',d:'#6b2bd9',m:'#ff7ae0',W:'#ffffff'});
function openClam(){for(const c of CLAMS){if(SP.clams.includes(c.i)||P.dead)continue;if(dist(c.x,c.y,P.x,P.y)>46)continue;SP.clams.push(c.i);const r=G3r();let n=20+Math.floor(r()*31);collect(n,c.x,c.y-10);burst(c.x,c.y-8,['#ffe14a','#ffffff','#ff7ae0'],14,1.8);SFX.coin(10);
 if(r()<.15&&typeof api.pearl==='function'){api.pearl(1,c.x-camX,c.y-camY);ftxt(c.x,c.y-24,'PEARL!','#ffffff')}api.store();disc('Star clams','Clams cling to space rocks and hide star coins inside. Give one a good whack.')}}
const G3r=()=>Math.random;
function updClams(){}
function drawClams(){for(const c of CLAMS){if(SP.clams.includes(c.i)||!onS(c.x,c.y,40))continue;const sx=c.x-camX,sy=c.y-camY;ctx.save();ctx.globalAlpha=.1+.05*Math.sin(F*.06+c.ph);ctx.fillStyle='#ff7ae0';ctx.beginPath();ctx.arc(sx,sy-6,22,0,TAU);ctx.fill();ctx.restore();wbc(ROCKS[c.rk][0],c.x,c.y+6);wbc(clamS,c.x,c.y-8)}}
function updPearls(){for(const p of PEARLS){if(SP.pg.includes(p.i)||P.dead)continue;const y=p.y+Math.sin(F*.04+p.ph)*5;if(dist(p.x,y,P.x,P.y)<14){SP.pg.push(p.i);api.store();const sx=p.x-camX,sy=y-camY;if(typeof api.pearl==='function')api.pearl(1,sx,sy);else{S.pearls=(S.pearls|0)+1;api.store();toast('+1 pearl')}burst(p.x,y,['#ffffff','#bfe6ff'],10,1.4);disc('Helmet pearls','Pearls wearing tiny space helmets. Even they need water out here.')}}}
function drawPearlArrows(){if(CUT||P.dead)return;const g=ctx,L=[];for(const p of PEARLS){if(SP.pg.includes(p.i))continue;const d=Math.hypot(p.x-P.x,p.y-P.y);if(d<2600&&!onS(p.x,p.y,0))L.push([d,p])}L.sort((a,b)=>a[0]-b[0]);
 for(const [d,p] of L.slice(0,3)){const a=Math.atan2(p.y-P.y,p.x-P.x),cx=W/2,cy=H/2,ex=Math.max(22,Math.min(W-22,cx+Math.cos(a)*900)),ey=Math.max(22,Math.min(H-22,cy+Math.sin(a)*900));let qx=ex-Math.cos(a)*30,qy=ey-Math.sin(a)*30;for(const z of (window.__hudZones?window.__hudZones():[]))if(qx>z[0]-10&&qx<z[2]+10&&qy>z[1]-10&&qy<z[3]+10)qy=z[3]+14;g.save();g.translate(Math.round(qx),Math.round(qy));g.rotate(a);g.globalAlpha=.85;g.fillStyle='#000';g.beginPath();g.moveTo(7,0);g.lineTo(-5,-5);g.lineTo(-5,5);g.fill();g.fillStyle='#ffffff';g.beginPath();g.moveTo(5,0);g.lineTo(-3,-3);g.lineTo(-3,3);g.fill();g.restore()}}
function drawPearls(){for(const p of PEARLS){if(SP.pg.includes(p.i))continue;const y=p.y+Math.sin(F*.04+p.ph)*5,x=p.x+Math.sin(F*.017+p.ph)*4;if(onS(x,y,10))wbc(pearlS,x,y)}}
function danger(){if(typeof api.danger!=='function')return;let v=0;if(!(P.camo>0))for(const e of EN)if(e.chase&&!e.dead){if(SP.obj===2)v=1;else if(e.t==='shuttle'||e.t==='agent')v=Math.max(v,.4)}api.danger(v)}
function missions(){const m=OBJ.map((o,i)=>({t:i===1?objText(1):o[0],state:i<SP.obj?'done':i===SP.obj?'active':'todo',side:false}));{const qm=window.QUESTS?QUESTS.missions('space'):[];m.splice(5,0,...qm.filter(x=>!x.side));m.push(...qm.filter(x=>x.side))}m.push({t:'Catch helmet pearls ('+SP.pg.length+'/'+PEARLS.length+')',state:SP.pg.length>=PEARLS.length?'done':'active',side:true});return m}
function drawPlayer(){const x=P.x-camX,y=P.y-camY;if(P.inv>0&&(P.inv>>2)&1&&P.inv<70&&!CUT){}const cm=P.camo>0;if(cm)ctx.globalAlpha=P.camo<60&&(P.camo>>2)&1?.6:.35;drawSquid(x,y,P.ang,1,P.thr,P.boost,P.fl,P.o2/O2MAX());ctx.globalAlpha=1;
 if(cm)for(let i=0;i<7;i++){const q=F>>3,sx=x+hash(i*7,q)%36-18,sy=y+hash(i*13+1,q)%40-20,c=['#ffffff','#bfe6ff','#ffe14a'][i%3];px(sx-1,sy,3,1,c);px(sx,sy-1,1,3,c)}if(P.inv>0&&(P.inv>>2)&1){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(P.ang);if(P.fl)ctx.scale(-1,1);if(cm)ctx.globalAlpha=.35;ctx.drawImage(glassW,-16,-18);ctx.restore();ctx.globalAlpha=1}
 if(P.shield&&(F>>3)%4)api.blit(shieldS,x-17,y-17);if(P.net>0)api.blit(netS,x-4,y-3);
 if(P.chg>0){const f=Math.min(1,P.chg/45),r=26-f*14;for(let i=0;i<8;i++){const a=i/8*TAU+F*.25;px(x+Math.cos(a)*r,y+Math.sin(a)*r,P.chg>=45?3:2,P.chg>=45?3:2,P.chg>=45&&(F>>2)&1?'#ffffff':'#5ff7ff')}}
 if(P.slap>0){const r=20+(14-P.slap);for(let i=0;i<10;i++){const a=i/10*TAU+P.slap*.4;px(x+Math.cos(a)*r,y+Math.sin(a)*r,2,2,i%2?'#ffffff':'#ff9be6')}}}
function drawHUD(){if(banner&&!CUT){const rg=REG[banner.i];if(banner.t>30||(banner.t>>2)&1){T2(rg.name,W/2,22,'#ffe14a',W>420?3:2,1);T2(distLabel(rg.x0+10),W/2,44,'#bfe6ff',1,1)}}
 if(P.o2<O2MAX()*.25&&!CUT&&!P.dead){if((F>>4)&1)T2('LOW WATER!',P.x-camX,P.y-camY-34,'#ff4d6d',1,1);let best=null,bd=1e9;for(const s of STATIONS){const d=dist(s.x,s.y,P.x,P.y);if(d<bd){bd=d;best=s}}
  if(best&&!onS(best.x,best.y,0)){const a=Math.atan2(best.y-P.y,best.x-P.x),ex=clamp(W/2+Math.cos(a)*400,10,W-10),ey=clamp(H/2+Math.sin(a)*400,10,H-10);px(ex-4,ey-4,9,9,OL);px(ex-3,ey-3,7,7,(F>>3)&1?'#5fd0ff':'#ffffff');T2('H2O',ex-5,ey+6,'#5fd0ff')}}
 if(CUT&&CUT.k==='intro'&&CUT.t>20){T2('ACT 3',W/2,H*.18,'#ffffff',2,1);T2('SPACE',W/2,H*.18+16,'#ffe14a',W>420?6:4,1);if(CUT.t>70)T2('YOU EARNED THE ASTRONAUT SUIT!',W/2,H*.18+56,'#bfe6ff',1,1)}}
const CRED=['SQUID OF THE SKIES','','YOU SAVED THE GALAXY!','','ACT 1 - THE OCEAN','ACT 2 - THE SKY','ACT 3 - SPACE','','STARRING','THE SQUID (YOU)','ELDER CALAMARO','THE SQUID SPACE FORCE','THE FCB DIRECTOR','A SPACE WHALE','LAIKA, BELKA AND STRELKA','HAM, FELICETTE AND THE TORTOISES','THE BLORBONAUTS','LOTS OF ALIEN SQUIDS','','THANKS FOR PLAYING!'];
function drawCredits(){const t=CUT.t-200;px(0,0,W,H,'#05020c');stars(.05,90,3,1,['#ffffff','#c9a0ff'],1);camY-=t*.3;stars(.3,120,2,4,['#9fe8ff'],0);camY+=t*.3;
 const s=clamp(Math.floor(W/45),3,10);T2('THE END',W/2,Math.round(H*.08),'#ffe14a',s,1);drawSquid(W*.15,H*.55+Math.sin(F*.06)*6,Math.sin(F*.04)*.3,3,1,0);if(SP.down)api.blitS(trophyS,Math.round(W*.85-21),Math.round(H*.5),3);
 const top=H*.08+s*5+14;ctx.save();ctx.beginPath();ctx.rect(0,top,W,H-top-16);ctx.clip();CRED.forEach((l,i)=>{const y=H-t*.45+i*12;if(y>top-10&&y<H)T2(l,W/2,Math.round(y),i===0?'#ffe14a':'#ffffff',1,1)});ctx.restore();
 T2('STAR COINS: '+S.starCoins,W/2,Math.round(top),'#5ff7ff',1,1);if(t>160&&(F>>4)&1)T2('PRESS F OR SHIFT TO KEEP EXPLORING',W/2,H-12,'#bfe6ff',1,1)}

// ---------------- hooks ----------------
window.__SPX={SW,api,P,SP,S,seen,pickups,disc,hurt,burst,ftxt,rotd,wbc,onS,T2,bubble,sdisc,discF,mulberry,hash,OL,REG,regAt,pathY,solidAt,EARTH,MOON,DWARF,GIANT,ICEM,HOME,BH,ARENA,STN,onMoon,onHome,WW,WH,TAU,get camX(){return camX},get camY(){return camY},get ctx(){return ctx},get W(){return W},get H(){return H},get F(){return F},get CUT(){return CUT},cam};
if(window.SPACE_MORE)try{window.SPACE_MORE.init(window.__SPX)}catch(e){console.error(e)}
if(typeof api.addDisc==='function'){const N=new Map(),X=window.SPACE_MORE,add=(t,d)=>{if(X&&X.ren[t])t=X.ren[t];if(t==='The Cosmic Kraken'||t==='You beat Squid of the Skies')return;if(!N.has(t))N.set(t,(X&&X.note[t])||d)};
 if(X&&X.dbg)for(const n of X.dbg.ROWS)add(n,X.note[n]);REG.forEach(r=>add(r.name,r.d));STATIONS.forEach(r=>add(r.name,r.d));LM.forEach(l=>add(l.t,l.d));FRIENDS.forEach(f=>add(f.t,f.d));
 add('Solar wind streams','Real solar wind is a stream of charged particles flowing out from the Sun at roughly 400 km per second.');add('Ice comet chunks','Melt a chunk of comet ice and your helmet fills right up.');add('Helmet pearls','Pearls wearing tiny space helmets. Even they need water out here.');N.forEach((d,t)=>api.addDisc(t,d))}
const JUMPS={leo:[900,9200],moon:[3780,6990],belt:[5650,6300],giant:[7450,5250],neb:[10250,4150],home:[11850,2930],hole:[13250,1850],boss:[12500,2300],fight:[2350,8850],win:[12500,2300]};
function jump(k){const j=JUMPS[k];if(!j)return;P.x=j[0];P.y=j[1];P.vx=P.vy=0;cam.x=clamp(P.x-W/2,0,WW-W);cam.y=clamp(P.y-H/2,0,WH-H)}
function enter(from){W=api.W;H=api.H;if(from==='respawn')resetRun();placeStart();curReg=-1;CUT=null;
 if(from==='sea'||DBG==='intro'){CUT={k:'intro',t:0};P.y=9600;P.x=900}else setObj(SP.obj);
 if(DBG){window.__space={shots,SW,solidAt,P,EN,SP,jump,CUT:()=>CUT,FRIENDS,hero:api.hero,PT:()=>PT,PORTAL,CITY,PEARLS,CLAMS,pickups,kill:()=>{P.dead=1;api.die('Debug death')},shop:shopItems};jump(DBG);if(DBG==='fight'){P.hp=3;api.setHP(3,P.max);addEn('drone',P.x+90,P.y-20,0);addEn('ufo',P.x-120,P.y-60,1)}
  addEventListener('keydown',ev=>{const k=['leo','moon','belt','giant','neb','home','hole','boss'][+ev.key-1];if(k)jump(k)})}}
function respawn(){resetRun();placeStart();CUT=null;toast('Back to orbit - you dropped a quarter of your star coins. Upgrades kept.')}
// ---------------- ink cloud (tap ink; holding still boosts) ----------------
const INKC=[];let inkCd=0;
function updInk(){const pr=api.pressed('ink');if(inkCd>0)inkCd--;
 for(let i=INKC.length-1;i>=0;i--){const b=INKC[i];b.x+=b.vx;b.y+=b.vy;b.vx*=.95;b.vy*=.95;b.r=Math.min(24,b.r+.35);if(--b.l<=0){INKC.splice(i,1);continue}
  for(const e of EN)if(!e.dead&&Math.abs(e.x-b.x)<b.r+8&&Math.abs(e.y-b.y)<b.r+8&&dist(e.x,e.y,b.x,b.y)<b.r+8){if(!(e.blind>0))e.q=0;e.blind=180;e.noticed=e.chase=0}}
 if(!pr||CUT||P.dead||inkCd>0||P.o2<O2MAX()*.08)return;inkCd=45;P.o2-=O2MAX()*.06;const bx=P.x-Math.sin(P.ang)*18,by=P.y+Math.cos(P.ang)*18,n=10+(Math.random()*7|0);
 for(let i=0;i<n;i++){const a=Math.random()*TAU,v=Math.random()*1.6+.3;INKC.push({x:bx+Math.cos(a)*6,y:by+Math.sin(a)*6,vx:Math.cos(a)*v-Math.sin(P.ang)*.8,vy:Math.sin(a)*v+Math.cos(P.ang)*.8,r:4+Math.random()*4,l:100+Math.random()*30})}tone(160,.12,'sawtooth',.03)}
function drawInk(){for(const b of INKC){if(!onS(b.x,b.y,40))continue;const x=b.x-camX,y=b.y-camY;ctx.globalAlpha=Math.min(1,b.l/40)*.85;ctx.fillStyle=OL;ctx.beginPath();ctx.arc(x,y,b.r+1.5,0,TAU);ctx.fill();ctx.fillStyle='#2a0d40';ctx.beginPath();ctx.arc(x,y,b.r,0,TAU);ctx.fill();ctx.fillStyle='#4a1a6a';ctx.beginPath();ctx.arc(x-b.r*.3,y-b.r*.3,b.r*.4,0,TAU);ctx.fill()}ctx.globalAlpha=1;
 for(const e of EN)if(e.blind>0&&!e.dead&&onS(e.x,e.y,30))T2('?',e.x-camX,e.y-camY-22+Math.sin(F*.2)*2,'#ffe14a',1,1)}
// ---------------- camouflage (C) ----------------
function updCamo(){const pr=api.pressed('camo');if(P.dead||CUT)return;
 if(P.camo>0){P.camo--;if(pr)P.camo=0;if(P.camo===0){P.camoCd=api.camoCD();tone(330,.08,'triangle',.03)}}
 else if(P.camoCd>0){if(--P.camoCd===0)toast('Camo ready')}
 else if(pr){P.camo=api.camoDur();P.camoCd=0;tone(660,.06,'triangle',.03);tone(990,.08,'triangle',.03,0,.06);toast('Camouflaged');burst(P.x,P.y,['#ffffff','#bfe6ff'],10,1.2)}}
// ---------------- decoy hologram (G) ----------------
function updDecoy(){const pr=api.pressed('ability');if(decCD>0&&--decCD===0)toast('Decoy ready');
 if(pr&&!P.dead&&!CUT){if(decCD>0)toast('Decoy recharging');else{const a=P.ang,f=Math.hypot(P.vx,P.vy)>.5?Math.atan2(P.vy,P.vx):a;DEC={x:P.x,y:P.y,vx:Math.cos(f)*2.2,vy:Math.sin(f)*2.2,ang:a,t:420};decCD=720;
  tone(990,.08,'triangle',.04);tone(660,.12,'sine',.04,0,.06);burst(P.x,P.y,['#7fe8ff','#ffffff'],12,1.4);toast('Decoy away!');
  for(const e of EN)if(!e.dead&&(e.chase||e.noticed)&&dist(e.x,e.y,P.x,P.y)<600){e.say=gp(['THERE IT IS!','After it!','Got eyes on the squid!']);e.sayT=80}
  disc('Decoy hologram','A flickering fake squid. The Space Force falls for it every single time.')}}
 if(DEC){DEC.x+=DEC.vx;DEC.y+=DEC.vy;DEC.vx*=.995;DEC.vy*=.995;if(--DEC.t<=0){burst(DEC.x,DEC.y,['#7fe8ff'],8,1);DEC=null}}}
function drawDecoy(){if(!DEC)return;const x=DEC.x-camX,y=DEC.y-camY;if(x<-40||y<-40||x>W+40||y>H+40)return;ctx.globalAlpha=(DEC.t<90&&(DEC.t>>2)&1)?.25:.55+.15*Math.sin(F*.4);drawSquid(x,y,DEC.ang,1,1,0,0,1);ctx.globalAlpha=1;if((F>>1)%7===0){ctx.fillStyle='#7fe8ff';ctx.fillRect(x-10,y-12+((F*3)%24),20,1)}}
// ---------------- ocean portal (step 8 -> Act IV) ----------------
const PORS=[0,1,2,3].map(f=>spr(gen(25,25,(x,y)=>{const dx=x-12,dy=y-12,r=Math.hypot(dx,dy);if(r>12.3)return null;if(r>11.2)return'o';if(r<2.5)return'w';const a=Math.atan2(dy,dx)+f*Math.PI/6,m=((a*3+r*.55)%TAU+TAU)%TAU;return m<1.3?(r<6?'w':'c'):m<2.6?'b':'d'}),{w:'#ffffff',c:'#7fe8ff',b:'#1f9fff',d:'#0b3a8a',o:OL}));
let portIn=0;
function updPortal(){if(SP.obj<7||CUT||P.dead){portIn=0;return}const d=dist(P.x,P.y,PORTAL.x,PORTAL.y);
 if(d<40){if(!portIn){portIn=1;if(SP.obj===7){SP.obj=8;api.store()}SFX.heal();burst(PORTAL.x,PORTAL.y,['#7fe8ff','#ffffff','#1f9fff'],24,2);api.goAct('home')}}else if(d>70)portIn=0}
function drawPortal(){if(SP.obj<7||!onS(PORTAL.x,PORTAL.y,80))return;const x=PORTAL.x-camX,y=PORTAL.y-camY,pr=30+Math.sin(F*.08)*4;
 for(let i=0;i<20;i++){const a=i/20*TAU+F*.03;px(x+Math.cos(a)*pr-1,y+Math.sin(a)*pr-1,2,2,i%2?'#7fe8ff':'#ffffff')}
 rotd(PORS[(F>>3)&3],PORTAL.x,PORTAL.y,F*.04,2);
 for(let i=0;i<4;i++){const k=(F+i*20)%80,a=i*1.7;px(x+Math.cos(a)*(40-k*.4),y+Math.sin(a)*(40-k*.4),2,2,'#bfe6ff')}
 if(dist(P.x,P.y,PORTAL.x,PORTAL.y)<220)T2('DIVE IN!',x,y-44,(F>>4)&1?'#7fe8ff':'#ffffff',1,1)}
// ---------------- squid reunion cutscene (step 7 -> 8) ----------------
const dk=h=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*.5).toString(16).padStart(2,'0')).join('');
const sqPal=(G,o)=>({a:'#ffe14a',q:mixA(G,'#ffffff',.5),g:mixA(G,'#200a30',.3),G,w:'#ffffff',k:'#0b0a10',m:'#ff5f8f',...o});
const sqPair=(pal,rows)=>[spr(rows||sqRows,pal),spr(rows?rows.slice(0,10).concat(sqRows2.slice(10)):sqRows2,pal)];
const dadRows=sqRows.map((r,i)=>i===9?'..GkkkkkkG..':r);
const FAM={mom:sqPair(sqPal('#ff7ab8',{a:'#ffffff'})),dad:sqPair(sqPal('#4f9fff'),dadRows),sis:sqPair(sqPal('#ffc93f')),bro:sqPair(sqPal('#5fe08f'))};
const CROWDC=['#ff5f5f','#ffb02e','#5fe0b8','#7fe8ff','#ff7ae0','#c0ff5f','#ffd23f','#a0a8ff','#ff9a6a','#3fbf8f','#e0e0ff','#ff4da6','#b88aff','#8affd0'];
const CROWD=CROWDC.map((c,i)=>({s:sqPair(sqPal(c)),side:i%2?1:-1,row:i<8?0:1,slot:i>>1}));
const ruHeartS=spr([".rr.rr.","rwrrrrr","rrrrrrr",".rrrrr.","..rrr..","...r..."],{r:'#ff3f7f',w:'#ffd0e0'});
const RUL=[['Mom','MY BABY! Look at you, all grown up and wearing a fishbowl!'],['Dad','Told you the kid would find us. Pay up, Elder - you owe me ten clams.'],['Squiddie','Did you bring us anything from Earth? A rock? A human?'],
 ['Elder Calamaro','The Squid Space Force always believed. Welcome home, cadet.'],['Elder of Squidonia','By the Great Ink, the lost one has returned! Light the ink-works!'],['Inky','Mom, this hug is too squishy. I cannot feel my tentacles.'],
 ['Dad','Nobody let go. This is a family knot now. We live here.'],['Mom','Now go dive into the ocean, sweetie. Grandma made kelp pie!']];
const RU0=130,RUG=130,RUEND=RU0+RUG*RUL.length+30,RP=[];
function startReunion(){CUT={k:'reunion',t:0,skip:0,o2:P.o2};RP.length=0;P.camo=0;SFX.heal();disc('Home at last','The lost squid made it home to Squidonia. Mom cried ink. Dad says he did not.')}
function updReunion(c){document.body.classList.add('cine');P.o2=c.o2;P.inv=Math.max(P.inv,30);if(c.t<40){P.x+=(CITY.x-P.x)*.08;P.y+=(CITY.y-40-P.y)*.08}P.vx=P.vy=0;const k=c.t-40;
 const j=c.t-RU0;if(j>=0&&j%RUG===0&&j/RUG<RUL.length){const l=RUL[j/RUG];flushDlg();talk(l[0],[l[1]])}
 if(k===80){tone(196,.15,'square',.04);for(let i=0;i<16;i++)RP.push({k:'d',x:W/2+(Math.random()-.5)*60,y:H*.7,vx:(Math.random()-.5)*4,vy:-Math.random()*2,l:30})}
 if(k===140){SFX.heal();shake=0}
 if(k>140&&k%7===0)RP.push({k:'h',x:W/2+(Math.random()<.5?-1:1)*W*(.06+Math.random()*.1),y:H*.5,vx:(Math.random()-.5)*.6,vy:-1-Math.random()*.8,l:90});
 if(k>150&&k%40===0)RP.push({k:'r',x:W*(.12+Math.random()*.76),y:H*.7,vx:(Math.random()-.5)*1.2,vy:-H*.014-Math.random()*3,l:200});
 for(let i=RP.length-1;i>=0;i--){const p=RP[i];p.x+=p.vx;p.y+=p.vy;if(p.k==='r'){p.vy+=.15;if(p.vy>-1){p.l=0;tone(500+Math.random()*600,.07,'triangle',.03);const cs=['#ff5f8f','#ffe14a','#5fe0b8','#9b5cff','#7fe8ff','#ffffff'],c0=cs[i%cs.length];RP.push({k:'i',x:p.x,y:p.y,vx:0,vy:0,l:24});for(let n=0;n<26;n++){const a=n/26*TAU,v=2+Math.random()*2.5;RP.push({k:'c',x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:60+Math.random()*30,c:n%3?c0:cs[(i+n)%cs.length],sp:n})}}}
  else if(p.k==='c'){p.vx*=.96;p.vy=p.vy*.96+.06}else if(p.k==='h')p.vx+=Math.sin((p.l+i)*.1)*.05;else if(p.k==='d')p.vy+=.1;if(--p.l<=0)RP.splice(i,1)}
 if(RP.length>600)RP.splice(0,RP.length-600);
 if(c.skip||c.t>=RUEND)endReunion()}
function endReunion(){document.body.classList.remove('cine');flushDlg();CUT=null;RP.length=0;shake=0;SP.reunion=1;P.x=CITY.x;P.y=CITY.y-40;P.vx=P.vy=0;P.inv=60;setObj(7);
 talk('Mom',['The ocean is just past the city. Look for the glowing swirl.','Dive in, sweetie. Everyone is waiting down there!'])}
function drawReunion(){const c=CUT,t=c.t,k=t-40,s=clamp(Math.floor(H/110),2,6),G=Math.round(H*.7),cx=W/2,ease=v=>1-Math.pow(1-clamp(v,0,1),3);
 px(0,0,W,H,'#071428');for(let i=0;i<90;i++)px(hash(i,5)%W,hash(i,11)%G,1,1,(i+(F>>4))%7?'#8a90a8':'#ffffff');ctx.fillStyle='#4f9fff';ctx.beginPath();ctx.arc(W*.86,H*.2,s*3,0,TAU);ctx.fill();
 for(let i=0;i<7;i++){const dx=cx+(i-3)*W*.16+(i%2?W*.04:0),r=(24+hash(i,4)%26)*s/2,yy=G+s*2;ctx.fillStyle='#3a1a7a';ctx.beginPath();ctx.arc(dx,yy,r+s,Math.PI,0);ctx.fill();ctx.fillStyle=i%2?'#5a2bb8':'#7a4ad8';ctx.beginPath();ctx.arc(dx,yy,r,Math.PI,0);ctx.fill();
  px(dx-s/2,yy-r-s*6,s,s*6,'#3a1a7a');px(dx-s,yy-r-s*7,s*2,s*2,(F>>4)+i&1?'#ffe14a':'#ff5f8f');for(let w=0;w<4;w++)px(dx-r*.6+w*r*.35,yy-r*.45,s,s*2,'#ffd23f')}
 px(0,G,W,H-G,'#1fae8f');px(0,G,W,s,'#5fe0b8');for(let y=G+s*6,n=0;y<H;y+=s*5,n++)for(let x=((F>>2)+n*13)%(s*16)-s*16;x<W;x+=s*16)px(x,y,s*6,s,'#127a6a');
 const bx0=cx-W*.32,bx1=cx+W*.32,by=G-s*44;px(bx0,by,s,G-by,'#6b4a30');px(bx1,by,s,G-by,'#6b4a30');for(let x=bx0;x<bx1;x+=s*6){const y=by+Math.sin((x-bx0)/(bx1-bx0)*Math.PI)*s*5;px(x,y,s*3,s*3,['#ff5f8f','#ffe14a','#5fe0b8','#9b5cff'][Math.round((x-bx0)/(s*6))%4])}
 T2('WELCOME HOME, LITTLE ONE!',cx,by-s*4-10,'#ffe14a',W>520?2:1,1);
 const sq=(set,x,sc,fl,hop)=>{const im=set[(F>>4)&1];bigS(im,x-im.width*sc/2,G-im.height*sc+s-hop,sc,fl)};
 // back crowd row + elders
 for(const m of CROWD){if(m.row)continue;const p=ease((k-60-m.slot*5)/55),tx=cx+m.side*(W*.2+m.slot*W*.055),hop=Math.abs(Math.sin((k+m.slot*7)*.3))*s*(p<1?3:1.5);if(p>0)sq(m.s,(1-p)*(cx+m.side*W*.6)+p*tx,Math.max(2,s-2),m.side>0,hop)}
 const ea=clamp((k-170)/40,0,1);if(ea>0){ctx.globalAlpha=ea;px(cx-W*.4-s*8,G-s*4,s*16,s*4,'#3a3f50');bigS(elderS,cx-W*.4-6*s,G-14*s-s*4,s,0);bigS(calS,cx+W*.4-6*s,G-14*s+s,s,1);ctx.globalAlpha=1;
  T2('ELDER OF SQUIDONIA',cx-W*.4,G-14*s-s*4-12,'#d8c8ff',1,1);T2('ELDER CALAMARO',cx+W*.4,G-14*s-12,'#ffb08a',1,1)}
 // player lands
 const hug=k>=140,bo=hug?Math.abs(Math.sin(k*.18))*s*2:0,ps=Math.max(2,s-2),pl=ease(k/80),py=-H*.2*(1-pl)+(G-17*ps)*pl-bo;drawSquid(cx,py,0,ps,k<80,0,0,1);
 // family rushes in, then wraps the hero in a tentacle hug
 const fp=ease((k-90)/45),hp=ease((k-140)/25),fam=[['mom',-1,17,12,s],['dad',1,17,12,s],['sis',-1,27,20,Math.max(2,s-1)],['bro',1,27,20,Math.max(2,s-1)]],names={mom:'MOM',dad:'DAD',sis:'SQUIDDIE',bro:'INKY'},spk=RUL[Math.floor((t-RU0)/RUG)];
 for(const[n,sd,o1,o2,sc]of fam){if(fp<=0)continue;const tx=cx+sd*s*(o1+(o2-o1)*hp),x=(1-fp)*(cx+sd*W*.6)+fp*tx,hop=hug?bo+(n==='sis'||n==='bro'?Math.abs(Math.sin(k*.22+sd))*s*2:0):Math.abs(Math.sin(k*.35))*s*3;sq(FAM[n],x,sc,sd>0,hop);
  if(n==='sis'){const bx=x-sc*2,byy=G-14*sc+s-hop+sc*1;px(bx-sc*2,byy-sc,sc*2,sc*2,'#ff3040');px(bx+sc,byy-sc,sc*2,sc*2,'#ff3040');px(bx,byy-sc/2,sc,sc,'#ffb0b0')}
  const talking=spk&&names[n]===spk[0].toUpperCase();T2(names[n],x,G-14*sc+s-hop-(n==='sis'||n==='bro'?10:13),talking?'#ffe14a':'#bfe6ff',1,1)}
 if(hug){const yc=py+ps*4;for(const[sd,col,band]of[[-1,'#ff7ab8',0],[1,'#4f9fff',ps*6]])for(let i=0;i<=16;i++){const u=i/16,x=cx+sd*s*10*(1-2*u)*hp,y=yc+band+Math.sin(u*Math.PI)*ps*4+Math.sin(k*.2+u*6)*s*.6;px(x-s,y-s,s*2+2,s*2+2,dk(col));px(x-s+1,y-s+1,s*2,s*2,col);if(i%3===1)px(x,y,Math.max(1,s/2),Math.max(1,s/2),'#ffffff')}}
 // front crowd row
 for(const m of CROWD){if(!m.row)continue;const p=ease((k-75-m.slot*5)/50),tx=cx+m.side*(W*.3+(m.slot-4)*W*.06),hop=Math.abs(Math.sin((k+m.slot*9)*.3))*s*(p<1?3:1.5);if(p>0)sq(m.s,(1-p)*(cx+m.side*W*.6)+p*tx,Math.max(2,s-1),m.side>0,hop-s*3)}
 for(const p of RP){if(p.k==='h')bigS(ruHeartS,p.x-7,p.y,Math.max(2,s-3),0);else if(p.k==='c'){ctx.globalAlpha=clamp(p.l/30,0,1);px(p.x,p.y,s,(p.sp+(F>>2))%2?s:s*2,p.c);ctx.globalAlpha=1}else if(p.k==='r')px(p.x-1,p.y,s,s*3,'#ffe14a');else if(p.k==='i'){ctx.globalAlpha=p.l/24*.6;ctx.fillStyle='#1b0f2e';ctx.beginPath();ctx.arc(p.x,p.y,(24-p.l)*s*.8+s,0,TAU);ctx.fill();ctx.globalAlpha=1}else px(p.x,p.y,s,s,'#c9ccd6')}
 const bh=fcbBars(1);T2('HOME AT LAST - SQUID CITY, SQUIDONIA',cx,Math.round(H-bh/2-10),'#ffe14a',1,1);T2('ENTER / ESC / TAP TO SKIP',cx,Math.round(H-bh/2+3),'#8a90a8',1,1)}
function shopItems(){const U=SP.up,UD={
 tank:['Big Water Tank',200,['Holds 70% more water and drains a little slower.','Tank holds 110% water, drains slower.','Tank holds 150% water, drains slower still.','Tank holds 190% water, drains 25% slower.','Tank holds 230% water, drains 30% slower.']],
 magnet:['Star Magnet',250,['Star coins zoom to you from 80 range.','Magnet range 110.','Magnet range 145.','Magnet range 185.','Magnet range 230: coins fly in from across the screen.']],
 thrust:['Turbo Thrusters',400,['35% more thrust and top speed.','45% more thrust and top speed.','55% more thrust and top speed.','65% more thrust and top speed.','80% more thrust and top speed.']],
 blaster:['Plasma Blaster',625,['F / Hit fires auto-aimed plasma bolts (2 damage) instead of a slap.','Faster fire: nearly twice the shots per second.','Double shot: two bolts at once.','Triple spread: three bolts in a fan.','Charged mega-shot: hold F / Hit to charge, release for a huge piercing blast. Tap for a triple shot.']],
 shield:['Bubble Shield',875,['Blocks one hit, recharges after 12 seconds.','Recharges in 10 seconds.','Recharges in 8 seconds.','Recharges in 6 seconds.','Recharges in 4 seconds.']]},
 it=id=>{const [name,base,fx]=UD[id],lv=UL(id),max=lv>=5,pips='<span class="pips">'+'■'.repeat(lv)+'□'.repeat(5-lv)+'</span>';
  return{id:'space_'+id,name:name+' '+pips+' <small>Level '+lv+'/5</small>',desc:max?'Maxed out! '+fx[4]:(lv?'Next, level '+(lv+1)+': ':'Level 1: ')+fx[lv],cost:Math.round(base*Math.pow(1.5,lv)/10)*10,cur:'starCoins',owned:max,
   buy(){U[id]=lv+1;api.store();if(id==='tank')P.o2=O2MAX();if(id==='shield'){P.shield=1;P.shT=0}toast(name+(lv?' upgraded to level '+(lv+1)+'!':' installed!'))}}};
 return[]}
return{enter,update,draw,respawn,shopItems,missions,mapInfo:()=>({w:WW,h:WH,x:P.x,y:P.y,places:REG.map(r=>[r.name,r.x0,r.x1,0,WH])})};
};
