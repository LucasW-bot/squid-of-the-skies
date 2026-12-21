// mods/home.js - Squid of the Skies, ACT IV: SQUIDONIA, the squid homeworld. Registers window.SQUID_ACTS.home (contract: mods/ACTS.md).
// World 6000 x 3000 px, west to east: Calm Abyss, Bioluminescent Gardens, Squid City, Crystal Caves, Ancient Ink Temple.
// A relaxed exploration act: homeland shells, hidden pearls, 30 discoveries, a short main story, 3 side quests, festival finale.
// Debug only: ?homedebug=1 exposes window.__home (teleport / mission helpers for tests).
(window.SQUID_ACTS=window.SQUID_ACTS||{}).home=function(api){
'use strict';
const spr=api.spr,shadow=api.shadow,clamp=api.clamp,mixA=api.mixA,hash=api.hash,OL=api.OL,ss=api.ss;
const TAU=Math.PI*2,WW=7800,WH=3000,SURF=200;
const QS=new URLSearchParams(location.search),DBG=!!QS.get('homedebug');
let VW=api.W,VH=api.H,ctx=api.ctx,FR=0,camX=2700,camY=800,CUT=null,banner=null,curBio=-1,shake=0;
const tone=(f,d,ty,v,sl,dl)=>api.tone(f,d,ty,v,sl?Math.max(30,f+sl)/f:0,dl||0),noise=(...a)=>api.noise(...a),toast=t=>api.toast(t);
const talk=(who,lines)=>{lines=[].concat(lines);if(typeof api.dialog==='function')api.dialog(who,lines,true);else if(typeof api.radio==='function')api.radio(who,lines.join(' '));else toast(who+': '+lines[0])};
let objT=null;const objective=t=>{if(t===objT)return;objT=t;if(typeof api.objective==='function')api.objective(t)};
const PT={n:0,on:0};const pointTo=(x,y,k)=>{PT.on++;if(typeof api.pointTo==='function')api.pointTo(Math.round(x),Math.round(y),k)};
const pearl=(n,x,y)=>{if(typeof api.pearl==='function')api.pearl(n,Math.round(x),Math.round(y));else{api.save.pearls=(api.save.pearls||0)+n;api.store()}};
const SFX={coin:()=>{tone(1175,.05,'square',.04);tone(1568,.08,'square',.03,0,.05)},alert:()=>{tone(196,.14,'square',.06);tone(185,.22,'square',.06,0,.15)},
 hurt:()=>{tone(180,.2,'sawtooth',.08,-90);noise(.12,.07,500)},slap:()=>{noise(.07,.06,1800);tone(320,.06,'square',.04,240)},
 talk:()=>{tone(660,.06,'triangle',.04);tone(880,.08,'triangle',.04,0,.07)},chime:()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.25,'triangle',.05,0,i*.08)),
 splash:()=>noise(.35,.08,900),heal:()=>{tone(660,.08,'triangle',.05);tone(990,.12,'triangle',.05,0,.09)},boom:()=>{noise(.4,.08,300);tone(110,.3,'sine',.05,-40)}};

// ---------------- helpers ----------------
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const G=mulberry(77031),gr=(a,b)=>a+G()*(b-a),gp=a=>a[Math.floor(G()*a.length)];
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],bay=(x,y)=>(BAY[(y&3)*4+(x&3)]+.5)/16;
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const angD=(a,b)=>{let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d};
const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
function gen(w,h,f){const r=[];for(let y=0;y<h;y++){let s='';for(let x=0;x<w;x++)s+=f(x,y)||'.';r.push(s)}return r}
const circR=(r,f)=>gen(r*2+1,r*2+1,(x,y)=>{const dx=x-r,dy=y-r,d=Math.hypot(dx,dy);return d<=r+.3?f(dx,dy,d):null});
const px=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
let CX=0,CY=0;
const wb=(c,wx,wy,fl)=>api.blit(c,wx-CX,wy-CY,fl);
const wbs=(c,wx,wy,sc,fl)=>api.blitS(c,wx-CX,wy-CY,sc,fl);
const inView=(x,y,w,h)=>x+w>CX-20&&x<CX+VW+20&&y+h>CY-20&&y<CY+VH+20;

// ---------------- pixel font ----------------
const GL={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247','0':'75557','1':'26227','2':'61247','3':'61216','4':'55711','5':'74616','6':'34757','7':'71122','8':'75757','9':'75716','!':'22202','.':'00002',',':'00024',':':'02020','-':'00700','+':'02720',"'":'22000','?':'61202','/':'11244','(':'24442',')':'42224','*':'05250','=':'07070','&':'25253',' ':'00000'};
const TXC=new Map();
function txt(s,col,sc=1,plain){s=String(s).toUpperCase();const k=s+'|'+col+'|'+sc+'|'+(plain?1:0);let c=TXC.get(k);if(c)return c;
 c=mkC(Math.max(1,s.length*4-1)*sc+2,5*sc+2);const g=c.getContext('2d');
 for(let pass=plain?1:0;pass<2;pass++){g.fillStyle=pass?col:OL;for(let i=0;i<s.length;i++){const gl=GL[s[i]]||GL[' '];for(let r=0;r<5;r++){const b=+gl[r];for(let j=0;j<3;j++)if(b&(4>>j)){const x=(i*4+j)*sc+1,y=r*sc+1;pass?g.fillRect(x,y,sc,sc):g.fillRect(x-1,y-1,sc+2,sc+2)}}}}
 if(TXC.size>600)TXC.clear();TXC.set(k,c);return c}
const T2=(s,x,y,col,sc=1,cen)=>{const c=txt(s,col,sc);api.blit(c,cen?Math.round(x-c.width/2):Math.round(x),Math.round(y))};
const WRC=new Map();
function wrap(s,n=24){let L=WRC.get(s);if(L)return L;L=[];let cur='';for(const w of s.split(' ')){if((cur+' '+w).trim().length>n){if(cur)L.push(cur);cur=w}else cur=(cur+' '+w).trim()}if(cur)L.push(cur);WRC.set(s,L);return L}
function bubble(s,sx,sy){const cs=wrap(s).map(l=>txt(l,'#0b0a10',1,1));const w=Math.max(...cs.map(c=>c.width))+4,h=cs.length*7+3;
 sx=Math.round(clamp(sx,w/2+2,VW-w/2-2));sy=Math.round(Math.max(h+8,sy));const x=Math.round(sx-w/2),y=sy-h-4;
 px(x-1,y-1,w+2,h+2,OL);px(x,y,w,h,'#ffffff');px(sx-2,y+h,5,1,OL);px(sx-1,y+h,3,1,'#ffffff');px(sx-1,y+h+1,3,1,OL);px(sx,y+h+1,1,1,'#ffffff');px(sx,y+h+2,1,1,OL);
 cs.forEach((c,i)=>api.blit(c,x+2,y+2+i*7))}

// ---------------- save ----------------
let H=null;
function sync(){const s=api.save;if(typeof s.homeShells!=='number')s.homeShells=0;if(!s.home||typeof s.home!=='object')s.home={};const h=s.home;
 if(typeof h.obj!=='number')h.obj=0;if(!Array.isArray(h.stars))h.stars=[0,0,0];if(!h.side)h.side={yarn:0,drum:0,love:0};if(!Array.isArray(h.pg))h.pg=[];if(!h.up)h.up={};if(h.track===undefined)h.track=null;if(!h.ee||typeof h.ee!=='object')h.ee={};H=h;
 if(!h.mig1){h.mig1=1;const u=s.up=s.up||{};if(h.up.fins)u.fins=Math.max(u.fins|0,4);if(h.up.magnet)u.magnet=Math.max(u.magnet|0,2);if(h.up.scarf&&!h.scarfHp){h.scarfHp=1;u.hide=Math.min(5,(u.hide|0)+1)}}}
const UPL=k=>(api.save.up&&api.save.up[k])|0;
sync();
const addShells=(n,x,y)=>{api.save.homeShells+=n;api.store();ftxt(x,y-8,'+'+n,'#ffd0ea');sparkle(x,y,['#ffd0ea','#ffffff'],6)};

// ---------------- terrain ----------------
const FP=[[0,2800],[700,2880],[950,2700],[1060,1900],[1150,1100],[1300,1000],[1600,1060],[1900,980],[2100,1080],[2300,1120],[2800,1140],[3300,1130],[3600,1100],[3720,1300],[3850,1600],[4200,1660],[4500,1600],[4750,1500],[4870,1200],[5000,950],[5200,880],[5800,880],[5990,846],[6170,846],[6300,892],[6400,910],[6700,890],[7000,910],[7300,890],[7600,905],[7800,870]];
const CP=[[0,-500],[3600,-500],[3700,520],[3900,560],[4200,480],[4500,600],[4750,520],[4900,-500],[7800,-500]];
function interp(P,x){let i=0;while(i<P.length-2&&P[i+1][0]<x)i++;const a=P[i],b=P[i+1],t=clamp((x-a[0])/(b[0]-a[0]),0,1);return a[1]+(b[1]-a[1])*t*t*(3-2*t)}
const NA=WW/2+2,FA=new Float32Array(NA),CA=new Float32Array(NA),MT=new Float32Array(NA);
for(let i=0;i<NA;i++){const x=i*2,flat=1-.88*Math.max(0,Math.min(1,(x-5120)/140,(5880-x)/140));FA[i]=interp(FP,x)+(14*Math.sin(x*.013)+7*Math.sin(x*.037+1))*flat;
 let c=interp(CP,x);if(c>SURF-60)c+=18*Math.sin(x*.02)+10*Math.sin(x*.07);CA[i]=c;
 MT[i]=x>3600&&x<4900?SURF-100*Math.sin(Math.PI*clamp((x-3600)/1300,0,1))-14*Math.abs(Math.sin(x*.031))-30:SURF}
const lerpA=(A,x)=>{const f=clamp(x,0,WW)/2,i=Math.min(NA-2,f|0),t=f-i;return A[i]+(A[i+1]-A[i])*t};
const Fy=x=>lerpA(FA,x),Cy=x=>lerpA(CA,x);
const BIO=[
 {n:'The Calm Abyss',x0:0,rock:'#1c1636',lip:'#4a3c90',tint:'#0a0a38'},
 {n:'Bioluminescent Gardens',x0:1100,rock:'#1d4646',lip:'#3fe0a0',tint:'#0f7a70'},
 {n:'Squid City',x0:2150,rock:'#45305e',lip:'#ff7ab0',tint:'#4a2a90'},
 {n:'Crystal Caves',x0:3650,rock:'#2e2150',lip:'#9a7af0',tint:'#2a1458'},
 {n:'Ancient Ink Temple',x0:4850,rock:'#57463a',lip:'#e8c870',tint:'#302070'},
 {n:'Squidtopia',x0:6000,rock:'#1f4a5a',lip:'#ffd36a',tint:'#1a6a90'}];
const bioAt=x=>{for(let i=BIO.length-1;i>=0;i--)if(x>=BIO[i].x0)return i;return 0};
const ZONES=BIO.map(b=>[b.x0/WW,b.n.replace(/^The /,'')]);
const ROCK=[],ROCKD=[],ROCKL=[],LIP=[];
for(let i=0;i<NA;i++){const x=i*2;let r=BIO[0].rock,l=BIO[0].lip;
 for(let k=1;k<BIO.length;k++){const t=ss((x-(BIO[k].x0-120))/240);if(t>0){r=mixA(r,BIO[k].rock,t);l=mixA(l,BIO[k].lip,t)}}ROCK.push(r);ROCKD.push(mixA(r,'#05030c',.35));ROCKL.push(mixA(r,'#ffffff',.14));LIP.push(l)}
function darkAt(x,y){let d=ss((y-1000)/1700)*.7;if(x<1150)d=Math.max(d,ss((y-1000)/1000)*.86);if(x>3700&&x<4800&&y>Cy(x))d=Math.max(d,.5*ss(Math.min(x-3700,4800-x)/150));return d}

// ---------------- sprites ----------------
const SQT=["....ooo....","...ooooo...","..oyooood..",".ddyoooodd.","..oyooood..","..owkoowk..","..owkoowk..","..pooooop..","...ddddd..."];
const SQL=[["..dD.D.Dd..",".dD..D..Dd.",".D..D.D..D.","..y..y..y.."],["..dDDDDDd..","..dD.D.Dd..","...D.D.D...","...y.y.y..."]];
const KDT=["..ooo..",".oyooo.","doyoood",".wkowk.",".pooop.","..ddd.."],KDL=[[".dD.Dd.",".D.D.D.","..y.y.."],["..dDd..",".dD.Dd.",".y...y."]];
const sqPal=c=>({o:c,y:mixA(c,'#ffffff',.45),d:mixA(c,'#000000',.28),D:mixA(c,'#2a0a30',.55),w:'#ffffff',k:'#111111',p:'#ff8fb0'});
const SQC=new Map();
function sqS(c,kid){const k=c+(kid?'k':'');let s=SQC.get(k);if(!s){const pal=sqPal(c);s=(kid?KDL:SQL).map(t=>{const n=spr((kid?KDT:SQT).concat(t),pal);return{c:n,red:shadow(n,'#ff3040')}});SQC.set(k,s)}return s}
const COLS=['#ff5a5a','#ffb03a','#ffe14a','#7aef7a','#3ad0ff','#5a7aff','#b05aff','#ff5ad0','#f0f0ff','#40e0c0','#ff8a5a','#c0a0ff'];
const ACC={
 glasses:spr(["ggg.ggg","g.ggg.g","ggg.ggg"],{g:'#e8e8f8'}),
 knit:spr(["...w...","..rrr..",".rwrwr.","rrrrrrr"],{w:'#ffffff',r:'#d04070'}),
 chef:spr([".www.","wwwww","wwwww",".www.","wwwww"],{w:'#ffffff'}),
 board:spr(["kkkkkkkkk","..kkkkky.","..kkkkky.","........y"],{k:'#2a2a40',y:'#ffd040'}),
 party:spr(["..y..","..r..",".rbr.",".rrr.","rbrbr"],{y:'#ffe040',r:'#ff4a8a',b:'#4ad0ff'}),
 band:spr(["rrrrrrrrr"],{r:'#ff3a3a'}),
 bow:spr(["pp.pp","ppppp","pp.pp"],{p:'#ff5ab0'}),
 stache:spr(["mmm.mmm"],{m:'#4a2a10'}),
 hood:spr(["...vvvvv...","..vvvvvvv..",".vvvyvyvvv.","vvv.....vvv","vv.......vv","v.........v"],{v:'#5a2a90',y:'#ffd040'}),
 guitar:spr(["....b","...b.","..b..","yyy..","yyyy.",".yy.."],{b:'#6a4a2a',y:'#ff9a30'}),
 mic:spr(["k","g","g","g","g","g"],{k:'#202020',g:'#a0a0a0'}),
 keytar:spr(["wkwkwkw","ppppppp"],{w:'#ffffff',k:'#202020',p:'#ff40a0'}),
 sticks:spr(["b...b",".b.b."],{b:'#e0c090'}),
 apron:spr(["aaaaa","aaaaa"],{a:'#ffffff'})};
const DRUMS=spr(["yyyy....yyyy","..k......k..","..k.rrrr.k..","..krwwwwrk..","...rwwwwr...","...rwwwwr...","....rrrr...."],{y:'#ffd040',k:'#505060',r:'#d03040',w:'#f0f0f0'});
const ENV=spr(["wwwwwwwww","wrwwwwwrw","wwrwwwrww","wwwrhrwww","wwwwwwwww"],{w:'#fff8f0',r:'#d0b0a0',h:'#ff3a6a'});
const YARN=spr(circR(3,(dx,dy)=>(dx+dy+9)%3===0?'l':'r'),{r:'#e04070',l:'#ff9ac0'});
const SHELL=[spr(["..ooo..",".oyyoo.","oyoodoo","oyodooo","ooddoo.",".oooo.."],{o:'#ffb0d0',y:'#fff0f6',d:'#c05090'}),spr(["..oo..",".oyyo.","oyodo.","oyodo.",".odoo.","..oo.."],{o:'#ffb0d0',y:'#fff0f6',d:'#c05090'})];
const PEARL=spr(circR(2,(dx,dy)=>dx<0&&dy<0?'w':'p'),{w:'#ffffff',p:'#f0d8ff'});
const STAR=spr(["....y....","...yyy...","yyyywyyyy",".yyywyyy.","..yyyyy..",".yyy.yyy.","yy.....yy"],{y:'#ffd23f',w:'#fffbe0'});
const CLAM=[spr(["..cccccccc..",".cddddddddc.","cdcdcdcdcdcd","cccccccccccc",".cccccccccc."],{c:'#7a60c0',d:'#a890f0'}),spr(["cdcdcdcdcdcd",".cccccccccc.","............","............","..pppppppp..","pppppppppppp"],{c:'#7a60c0',d:'#a890f0',p:'#6a50b0'})];
const LANTERN=spr(["..k..",".rrr.","rryrr","rryrr",".rrr.","..y.."],{r:'#ff7a30',y:'#fff0a0',k:'#402010'});
const LANTERN3=spr(["..k..",".rrr.","rryrr","rryrr",".rrr.","..y.."],{r:'#2fd8c8',y:'#e0fff8',k:'#402010'}),LANTERN4=spr(["..k..",".rrr.","rryrr","rryrr",".rrr.","..y.."],{r:'#ffc21a',y:'#fffbe0',k:'#402010'}),LANTERN5=spr(["..k..",".rrr.","rryrr","rryrr",".rrr.","..y.."],{r:'#9a5aff',y:'#f0e8ff',k:'#402010'});
const LANTERN2=spr(["..k..",".rrr.","rryrr","rryrr",".rrr.","..y.."],{r:'#ff4ab0',y:'#fff0ff',k:'#402010'});
const NOTE=spr(["..ww","..ww","..w.","..w.","www.","www."],{w:'#ffffff'});
const SOCK=spr(["ww..","rr..","ww..","rr..","rrrr","wwww"],{w:'#ffffff',r:'#ff4040'});
const CHAIR=spr(["bb..........","bb..........","bb..........","bb..........","bbbbbbbbbbbb","bb........bb","b..........b",".bb......bb.","...bbbbbb..."],{b:'#8a5a2a'});
const SCARF=spr(["rrrrrrrrrrrr","rwrwrwrwrwrw","......rr....","......rw....","......rr...."],{r:'#e04070',w:'#ffffff'});
const BUBL=spr(circR(2,(dx,dy)=>dx<0&&dy<0?'w':'b'),{w:'#ffffff',b:'#9fe8ff'});
const CRAB=[["...e..e..e...","...s..s..s...","c.ppppppppp.c","ccpppppppppcc",".cpppdpdpppc.","..ppppppppp..",".l.l.l.l.l.l.","l.l.l.l.l.l.l"],["...e..e..e...","...s..s..s...","c.ppppppppp.c","ccpppppppppcc",".cpppdpdpppc.","..ppppppppp..","l.l.l.l.l.l.l",".l.l.l.l.l.l."]].map(r=>{const c=spr(r,{e:'#fff060',s:'#a050c0',p:'#9a3cc8',c:'#ff5a8a',d:'#3a0a40',l:'#6a2090'});return{c,red:shadow(c,'#ff3040'),wht:shadow(c,'#ffffff')}});
const BANG=txt('!','#ff3040',2),QM=txt('?','#ffe14a',2),XM=txt('!','#ffe14a',2);
function towerRows(w,h,door){const r=w/2,cx=(w-1)/2;return gen(w,h,(x,y)=>{if(y<r){const dx=x-cx,dy=r-y;if(dx*dx+dy*dy>r*r)return null}
 const ex=Math.min(x,w-1-x);if(door&&Math.abs(x-cx)<4&&y>h-11){const dy=y-(h-11);if(dy>2||Math.abs(x-cx)<3)return 'k'}
 if(ex>2&&y>r&&(x%7===3||x%7===4)&&y%16>=6&&y%16<=9&&!(door&&y>h-16))return 'w';if(ex<2)return 'd';if(((x+y)>>2)%5===0)return 'y';return 'o'})}
const towerS=(w,h,col,door)=>spr(towerRows(w,h,door),{o:col,d:mixA(col,'#000000',.3),y:mixA(col,'#ffffff',.3),w:'#ffe890',k:'#1a0a28'});
function shardRows(w,h){return gen(w,h,(x,y)=>{const hw=(w/2)*Math.min(1,(y+1)/(h*.45)),dx=x-(w-1)/2;if(Math.abs(dx)>hw)return null;return dx<-hw*.3?'l':dx>hw*.35?'d':'o'})}
const shardPal=c=>({o:c,l:mixA(c,'#ffffff',.55),d:mixA(c,'#000000',.3)});
const CRYC=['#6ae8ff','#c08aff','#ff8ae0','#8affc8'];
const SHARDS=[];for(const c of CRYC)for(const [w,h] of [[7,16],[9,26],[13,40]]){const r=shardRows(w,h);SHARDS.push({up:spr(r,shardPal(c)),dn:spr(r.slice().reverse(),shardPal(c)),c})}
const SING=CRYC.map(c=>({c:spr(shardRows(11,30),shardPal(c)),w:shadow(spr(shardRows(11,30),shardPal(c)),'#ffffff')}));
const MUSH=['#ff5ad0','#5ae8ff','#b0ff5a'].map(c=>spr(gen(26,24,(x,y)=>{if(y<11){const dx=(x-12.5)/13,dy=(11-y)/11;if(dx*dx+dy*dy>1)return null;return hash(x,y)%9===0?'g':y===10?'u':'o'}return x>=10&&x<=15?'s':null}),{o:c,g:'#ffffff',u:mixA(c,'#000000',.35),s:'#e8e0d0'}));
const BULB=['#3fffd0','#ff6ad8','#c8ff4a','#7ab0ff'].map(c=>spr(circR(2,(dx,dy)=>dx<0&&dy<0?'w':'o'),{o:c,w:'#ffffff'}));
const MOON1=spr(circR(18,(dx,dy)=>hash(dx+40,dy+40)%13===0||(Math.hypot(dx-6,dy+4)<4)?'c':dx+dy<-10?'l':'o'),{o:'#ffc8ec',l:'#fff0fa',c:'#e09ac8'},null);
const MOON2=spr(circR(9,(dx,dy)=>Math.hypot(dx+3,dy-2)<3?'c':dx+dy<-5?'l':'o'),{o:'#8ff0e0',l:'#e0fff8',c:'#5ac8b8'},null);
const WHALE=spr(gen(46,18,(x,y)=>{const dx=(x-18)/18,dy=(y-9)/7.5,inB=dx*dx+dy*dy<1;const tail=x>=33&&Math.abs(y-9)<(x-31)*.6&&!(x>40&&Math.abs(y-9)<2);
 if(!inB&&!tail)return null;if(inB&&x===6&&y===7)return 'k';if(inB&&y>11)return 'b';if(hash(x,y)%19===0)return 'g';return 'o'}),{o:'#4a6ac0',b:'#b0c8ff',k:'#101020',g:'#b0ffff'});
const RAY=spr(gen(26,11,(x,y)=>{if(Math.abs(x-11)/11+Math.abs(y-5)/5.5>=1)return x>21&&y===5?'d':null;return hash(x,y)%7===0?'g':'o'}),{o:'#3a4a80',g:'#7affff',d:'#2a3060'});
const GULPY=spr(gen(30,24,(x,y)=>{if(x===15&&y<5)return 's';if(y>=4&&y<=6&&Math.abs(x-18)<=1&&y!==4)return null;const d=Math.hypot(x-14,y-14);if(d>9.5)return (x===16&&y>=3&&y<5)?'s':null;
 if(Math.hypot(x-10,y-11)<2.2)return Math.hypot(x-10,y-11)<1?'k':'e';if(y>=16&&y<=17&&x>=8&&x<=21)return (x%2?'w':'m');if(y>17&&y<=18&&x>=9&&x<=20)return 'm';return d>8?'d':'o'}),{o:'#6a3a8a',d:'#4a2470',k:'#101010',e:'#ffffff',w:'#ffffff',m:'#2a0a20',s:'#8a6aa0'});
const GLAMP=spr(circR(2,()=>'l'),{l:'#fff8a0'});
const TEMPLE=spr(gen(120,84,(x,y)=>{const lv=Math.floor(y/12),hw=18+lv*6.5,dx=Math.abs(x-60);if(dx>hw)return null;
 if(dx<8&&y>62){if(y>66||dx<6)return 'k'}const di=Math.hypot(x-60,y-36);if(di<6.5||(y<36&&y>24&&dx<(y-24)*.55))return di<4.5||(y<36&&y>26&&dx<(y-26)*.4)?'i':'g';
 if(y>=48&&y<84&&(Math.abs(dx-30)<2||Math.abs(dx-44)<2))return 'c';if(y%12===0||y%12===11)return 'e';if(y%6===0||(x+(Math.floor(y/6)%2)*4)%8===0)return 'm';return 's'}),{s:'#d0b078',m:'#a08050',e:'#f0d898',k:'#140a20',i:'#2a1050',g:'#8a50ff',c:'#f0e4c0'});
const STATUE=spr(gen(24,12,(x,y)=>y<3?'e':(x>1&&x<22)?(y%4===0?'m':'s'):null),{s:'#9a9ab0',m:'#7a7a90',e:'#c0c0d8'});
const STATSQ=sqS('#a8a8c0')[0].c,INKPOT=spr([".k.","ggg","gig","ggg"],{k:'#303040',g:'#9a9ab0',i:'#2a1050'});
const FOUNT=spr(gen(26,9,(x,y)=>y<2?(x<2||x>23?'s':null):y<3?(x>0&&x<25?'s':null):(x>=1&&x<=24?(y===3?'w':'s'):null)),{s:'#8a8aa8',w:'#7ad8ff'});
const SPRING=spr(gen(30,8,(x,y)=>y<2?(x<3||x>26?'r':null):(x>=1&&x<=28?(y<4&&x>2&&x<27?'i':'r'):null)),{r:'#6a5a4a',i:'#3a1a70'});
const CRADLE=spr(gen(36,16,(x,y)=>{const d=Math.hypot((x-18)/17,(y-16)/15);if(d>1)return null;if(d<.75){if(y>6&&Math.abs(x-18)<6&&!(y<10&&(x+y)%3===0))return 'p';return null}return y%4===0?'m':'s'}),{s:'#6a6a88',m:'#4a4a68',p:'#fff0d0'});
const FLOWER=spr(["r.r",".y.","r.r",".g."],{r:'#ff6ab0',y:'#ffe040',g:'#40c060'});
const TABLET=[0,1,2].map(k=>spr(gen(14,20,(x,y)=>{if(x===0||x===13||y===0||y===19)return 'd';if(y<3&&(x<2||x>11))return null;const gx=x-2,gy=y-3;if(gx>=0&&gx<10&&gy>=0&&gy<14&&hash(gx+k*17,gy+(k+1)*31)%4===0)return 'i';return 's'}),{s:'#a08868',d:'#6a5638',i:'#6a40ff'}));
const BOARD=spr(gen(44,22,(x,y)=>x<2||x>41||y<2||y>19?'b':'g'),{b:'#8a5a2a',g:'#1f4a3a'});
const STAGE=spr(gen(90,8,(x,y)=>{if(y<1&&x%10<5)return null;return y<2?'y':(x+y)%6===0?'d':'o'}),{o:'#ff8ab0',y:'#ffd0e0',d:'#c04a80'});
const ROCKB=spr(gen(30,18,(x,y)=>{const d=Math.hypot((x-15)/15,(y-18)/18);return d<1?(hash(x,y)%11===0?'l':'o'):null}),{o:'#4a3a70',l:'#9a7af0'});
const STALLC=['#ff4a4a','#3ac0ff','#ffb02a','#7a5aff'];
const STALL=STALLC.map(c=>spr(gen(32,26,(x,y)=>{if(y<6)return ((x/4|0)%2)?'w':'r';if(y===6)return x%2?'r':null;if(y<19)return (x<2||x>29)?'b':null;if(y<21)return 'c';return (x<3||x>28)?'b':'f'}),{r:c,w:'#ffffff',b:'#7a4a2a',c:'#c08a5a',f:'#9a6a3a'}));
const STALLGOODS=[spr(["g.g.g.g","ggggggg"],{g:'#7aff9a'}),spr(["k.k.k","jjjjj"],{k:'#2a1050',j:'#c0c0ff'}),spr([".s..s..s",".ss.ss.ss"],{s:'#ffb0d0'}),spr(["tttt","tttt"],{t:'#ffe040'})];

// ---------------- world content ----------------
const fy=(x,o=0)=>Math.round(Fy(x)-o);
const START={x:2960,y:fy(2960,120)};
const PLAZA={x:2985,y:fy(2985,40)};
const HOUSE={x:2560},TEMPLE_P={x:5450,y:fy(5450,20)};
const STARS=[{x:380,y:fy(380,30),n:'the Abyss'},{x:1790,y:fy(1790,30),n:'the Gardens'},{x:4420,y:fy(4420,40),n:'the Crystal Caves'}];
const YARN_P={x:1540,y:fy(1540,10)};
const PEARLS=[{x:2000,y:SURF-38},{x:5450,y:fy(5450,186)},{x:250,y:fy(250,10)},{x:4200,y:Math.round(Cy(4200)+16)},{x:1712,y:fy(1712,6)},{x:2470,y:fy(2470,330)},{x:5975,y:fy(5975,14)},{x:820,y:fy(820,10)}];
const DISCS=[
 ['Squidonia','The squid homeworld! Two moons, a purple sky and an ocean that smells faintly of grape soda.'],
 ['Twin Moons Glim and Glum','Glim is always smiling. Glum is going through something. Squids hold hands under both of them.'],
 ['The Calm Abyss','The deepest, quietest place on Squidonia. The giants here move slowly and think very big thoughts.'],
 ['Bioluminescent Gardens','Every plant here glows when it is happy. They are always happy. It is honestly a bit much.'],
 ['Squid City','Coral towers that are grown, not built. Rent is paid in compliments.'],
 ['Crystal Caves','Caverns of singing crystal, so big the echoes get lost on the way back.'],
 ['Ancient Ink Temple','Where all squid history is written down. In ink. Obviously.'],
 ['Your Childhood Home','Your room is just how you left it, egg-shell nightlight and all. Mom kept your baby ink drawings on the fridge.'],
 ['Grandma Squidlinda','She has knitted a sweater for every squid in the city. Every sweater has ten sleeves.'],
 ['Plankton Market','Fresh plankton, ink by the jar and shells for spare change. Haggling is done by arm-wrestling. Best of ten.'],
 ['Squid School',"Today's lesson: eight arms plus two tentacles. Tomorrow: very long division."],
 ['The Ten Tentacles',"Squidonia's number one band. Their hit 'Squirt of My Heart' has topped the charts for 300 years."],
 ['The Founding Squid',"A statue of Inka the First, who invented the word 'squid' by sneezing mid-sentence."],
 ['Bubble Fountain','Toss in a shell and make a wish. Most wishes are for more shells.'],
 ['Glow Mushroom Grove','Mushrooms the size of houses. A family of shrimp lives in one and pays rent in glowing.'],
 ['Moon Whale','A gentle giant that sings to the moons every night. The moons have never answered. It stays hopeful.'],
 ['Lantern Rays','They glide through the abyss carrying light for anyone who is lost. They charge nothing. Rays have no pockets.'],
 ['Old Gulpy',"The abyss's oldest resident. A lamp on its head, a heart of gold, and a slightly worrying smile."],
 ['The Launch Cradle','A stone cradle holding a cracked comet-egg. This is where your journey to Earth began. Somebody leaves fresh flowers here.'],
 ['The Lonely Sock','A single striped sock on the floor of the abyss. Squids do not wear socks. Nobody can explain it.'],
 ['Singing Crystals','Bump a crystal and it hums a note. Bump five different ones quickly for a whole song.'],
 ['Crystal Xylophone','You played a tune on a cave! Somewhere deep in the rock, a crystal is clapping.'],
 ['Echo Rock',"Shout hello and the cave shouts back: hello... hello... Then, after a pause: 'who is this?'"],
 ['Grumpy Pinchers','Squidonian crabs. Not evil, just grumpy, for four hundred years, about a parking spot.'],
 ['Mural: The First Ink','Long ago the sea was clear and boring. Then the first squid sneezed. The ink spread, the stars noticed, and the sea has been dramatic ever since.'],
 ['Mural: The Comet Egg','Once every thousand years one egg rides a comet to a far blue world, to learn its secrets. The last one landed on Earth. That was you.'],
 ["Mural: The Returning One","'When the far-swimmer returns with salt in its fins and stories in its ink, the lights shall be lit.' No pressure."],
 ['Primordial Ink Spring','The source of all ink. A dip here refills your ink and heals your fins.'],
 ['Temple Gift Shop',"Sells 'I Visited The Ink Temple' shirts with ten sleeves. Sold out since 1200 B.S. (Before Squid)."],
 ['Slapped a Local',"You slapped a citizen with a tentacle. On Squidonia that means 'hello'. Probably."],
 ['The Festival of Lights','Lanterns from every home rise to greet the moons. For the first time in a thousand years, the Star Shells are home. So are you.'],
 ['Squid DMV','The Department of Mantle Vehicles, built just outside the city so nobody has to look at it. The line has not moved since 1100 B.S.'],
 ['Squid Post Office','A post office that floats, so letters can be sorted with all ten arms at once. Express delivery means throwing it.'],
 ['Lost and Found','A crate full of single gloves. Squids buy gloves in packs of eight and always lose exactly one.'],
 ['Squirt-1','The first squid rocket. It reached four inches above the water and the whole planet threw a party.'],
 ['Commander Splash','First squid in orbit, for eleven seconds. The fishbowl helmet was full of water. Squids need it that way.'],
 ['Megasquidon','The fossil of an ancient super-squid. Ten arms like you, each one longer than a whale. It probably still lost its gloves.'],
 ['Madame Tentacula','A fortune teller whose crystal ball is a bubble. She has had to buy a new one forty thousand times.'],
 ['The Yellow Earth God','A small yellow idol that fell from the sky long ago. It floats, it squeaks and it never blinks. Squids leave it candles, just in case.'],
 ['Message in a Bottle',"'To whoever finds this: Earth has DRY land. Squids walk on it. Send help. Or snacks.'"],
 ["The World's Largest Pearl",'It was a beach ball. Painted white. The gift shop is still selling tickets.'],
 ['Blinkfish','Tiny fish that glow when they are nervous. They are always nervous around you. It is not personal.'],
 ['Boing Jellies','Squidonian jellyfish made of something springy. Bump one and it bounces you. They think it is hilarious.'],
 ['Star Snails','Snails with star-shaped shells. Tap one and it hides and spins, and sometimes a shell falls off. They grow it back. Probably.']];
DISCS.push(['Calamari protest sign','A hand-painted sign stuck in the sand: SAY NO TO RINGS. Squidonia has strong feelings about restaurants.'],
 ['Arm day gym','Tiny dumbbells in a row of ten. Every day is arm day when you have ten arms.'],
 ['Ten-arm hug statue','A squid hugging itself with all ten arms. The plaque says: you deserve it.'],
 ['Ink refill station','Squids refill every pen on the planet for free. Nobody asked them to. They just love it.'],
 ['Beak in a jar','Found: one beak. Owner please describe it. No, it is not yours. Everyone says that.'],
 ['Squidtopia','What if squids ran everything? Free snacks, short queues and a Department of Hugs. Welcome to the future.'],
 ['Mayor Inkwell','The elected mayor of Squidtopia. Campaign promise: more hugs. Promise kept, every single day.'],
 ['Statue of Squiberty','A gift from a faraway reef. One arm holds the torch. The other nine hold snacks, a book and a library card.'],
 ['Squiraffe','Half squid, half giraffe. It eats kelp from the very top, where the good kelp is.'],
 ['Squidhenge','Nobody knows who stacked these squid-shaped stones. On the longest night they line up with the Moon. Or the snack bar. Scholars disagree.'],
 ['Squidephant','Half squid, half elephant. It never forgets. Mostly it remembers where it left its ink.'],
 ['The Leaning Tower of Squisa','The builders forgot squids have no bones. Neither does the tower. It leans over to say hello.'],
 ['Squeacock','Half squid, half peacock. It fans out a tail of eyespots and waits for applause. Clap. It will wait.'],
 ['One small squirt','In this history a squid reached the Moon first, in 1969. Its first words: one small squirt for squid. Then it asked where the water was.'],
 ['Professor Armstrong','Squidtopia\'s historian. Ten arms, ten books open at once, and a strong opinion about who invented the wheel.'],
 ['Squoodle','Half squid, half poodle. Groomed daily, wins every show, and has never once fetched anything.'],
 ['Squoala','Half squid, half koala. It hugs a kelp stalk twenty hours a day. The other four, it hugs a different one.'],
 ['Squidtopia Monorail','Runs on ink, arrives on time and every seat is a window seat. Squidtopia planned it that way.']);
const DTX=Object.fromEntries(DISCS);
if(typeof api.addDisc==='function')for(const [t,d] of DISCS)api.addDisc(t,d);
const seen=new Set();const disc=t=>{if(seen.has(t))return;seen.add(t);api.discover(t,DTX[t]||'')};

// NPCs
const NPC=[],byName={};
function npc(o){o.x0=o.x;o.y=o.y==null?fy(o.x,o.kid?10:14):o.y;o.y0=o.y;o.ph=G()*100;o.fl=o.fl||0;o.li=0;o.near=0;o.ow=0;o.vx=o.vx||0;o.acc=o.acc||[];NPC.push(o);if(o.name)byName[o.name]=o;return o}
const CIT=["Welcome home! You smell like... space?","Ten arms and I still can't open a jar.","I'm late for tentacle yoga!","Is it true Earth has DRY places? Horrifying.","Have you tried the plankton latte? It is just plankton.","My cousin has eleven arms. We don't talk about it.","Ink is a squid's way of saying no thank you.","The moons are extra shiny tonight.","I named my snail Zoom. He is not fast.","Back in my day we swam uphill. Both ways.","The crabs? Grumpy. Always grumpy.","I lost a staring contest to a clam.","Festival tonight! I'm wearing my good ink.","You went to SPACE? Was it wet?","I can hold ten coffees. I drink zero. I just like holding them."];
npc({name:'Mama Squid',x:2532,col:'#ff7a9a',acc:[[ACC.apron,3,10]],lines:["Have you eaten? You look thin. Space-thin.","I kept all your baby ink drawings. All four thousand."]});
npc({name:'Papa Squid',x:2590,col:'#5a8aff',acc:[[ACC.stache,2,9]],lines:["I told the whole market about you. Twice.","Did they have shells in space? No? Weird place."]});
npc({name:'Squirt',x:2562,kid:1,col:'#ffd04a',acc:[[ACC.bow,1,-2]],y:fy(2562,24),lines:["Race you! ...You won. Rematch tomorrow.","Did you bring me a space rock? You can owe me."]});
npc({name:'Grandma Squidlinda',x:2402,col:'#c0a0ff',acc:[[ACC.knit,2,-3],[ACC.glasses,2,6]],y:fy(2402,18),lines:["Knit one, purl one, knit... where was I?","You were such a tiny egg. Now look at you!"]});
npc({name:'Mr. Plankton',x:2726,col:'#7aef7a',acc:[[ACC.chef,3,-4]],y:fy(2726,26),lines:["Fresh plankton! Still wiggling!","Buy one, get one... also plankton."]});
npc({name:'Inkeeper Jo',x:2806,col:'#3ad0ff',acc:[[ACC.chef,3,-4]],y:fy(2806,26),lines:["Ink by the jar! Sepia, midnight and 'surprise'.","Surprise ink is just regular ink. Surprise!"]});
npc({name:'Shelly',x:2886,col:'#ffb03a',acc:[[ACC.chef,3,-4]],y:fy(2886,26),lines:["Shells for shells! Don't ask how the economy works.","Exact change only. In shells. Of shells."]});
npc({name:'Squishel',x:2662,col:'#ff5ad0',acc:[[ACC.bow,3,-2]],lines:["*nervous ink noises*","Is my ink okay? Be honest."]});
npc({name:'Professor Mantle',x:3150,col:'#c0c0ff',acc:[[ACC.board,1,-3],[ACC.glasses,2,6]],lines:["Class, say hello to our famous visitor!","Eight arms plus two tentacles. Who can count to ten?"]});
const KIDL=["Is it true you've been to SPACE?!","My homework got inked. Honest.","Can you do a loop-de-loop?","When I grow up I'll be a comet egg too!","Teacher, Squib is inking again!"];
for(let i=0;i<5;i++)npc({name:'Kid '+i,kid:1,x:3190+i*16,col:COLS[(i*3+1)%COLS.length],y:fy(3190+i*16,14+(i%2)*16),lines:[KIDL[i]],school:1});
npc({name:'Lulu',x:3440,col:'#ff5a5a',acc:[[ACC.mic,13,4]],y:fy(3440,26),lines:["This next one's called 'Squirt of My Heart'!","Thank you Squidonia, you've been great!"],band:1});
npc({name:'Riff',x:3470,col:'#40e0c0',acc:[[ACC.band,1,2],[ACC.guitar,6,10]],y:fy(3470,26),lines:["I can play ten chords at once. Ten arms!","Rock on. Rock under. Rock sideways."],band:1});
npc({name:'Neon',x:3500,col:'#b05aff',acc:[[ACC.keytar,2,12]],y:fy(3500,26),lines:["The keytar is a real instrument. Shut up.","I've been working on this solo for 80 years."],band:1});
npc({name:'Thumps',x:4470,col:'#ffe14a',acc:[[ACC.band,1,2]],lines:["Duuude. The echo in here. BOOM... boom... boom.","Sticks out, arms up!"],drummer:1});
npc({name:'Keeper Sepiana',x:5420,col:'#8a6aff',acc:[[ACC.hood,0,-3]],lines:["The ink remembers everything. Especially the embarrassing things.","Mind the murals. They were drawn with a very old tentacle."]});
npc({name:'Inkrid',x:5760,col:'#5ad0ff',acc:[[ACC.glasses,2,6]],lines:["I sweep the temple. Ten brooms at once.","Have you seen the gift shop? Don't."]});
npc({name:'Gift Shop Gus',x:5900,col:'#ff8a5a',acc:[[ACC.chef,3,-4]],y:fy(5900,26),lines:["Ten-sleeve t-shirts! Sold out since forever.","Postcards of the temple: one shell, or one compliment."]});
for(let i=0;i<16;i++){const x=Math.round(gr(2200,3600)),top=fy(x,320),bot=fy(x,40);npc({name:null,x,col:COLS[i%COLS.length],y:Math.round(gr(top,bot)),vx:(G()<.5?-1:1)*gr(.25,.6),wander:[x-gr(80,200),x+gr(80,200)],lines:[CIT[i%CIT.length]]})}
const GIVER={yarn:byName['Grandma Squidlinda'],drum:byName.Riff,love:byName.Squishel};
const SIDE={yarn:{name:'Help Grandma find her knitting yarn',steps:["Find Grandma's yarn in the Bioluminescent Gardens","Bring the yarn back to Grandma"]},
 drum:{name:"Find the Squid Band's missing drummer",steps:["Find Thumps the drummer in the Crystal Caves","Tell Riff that Thumps is back"]},
 love:{name:"Deliver Squishel's love letter",steps:["Deliver the letter to Inkrid at the Ink Temple","Bring Inkrid's reply back to Squishel"]}};
const SIDEK=['yarn','drum','love'];
const MAIN=['Swim home and meet your family','Visit the Ancient Ink Temple in the east','Find the 3 lost Star Shells','Bring the Star Shells to the city plaza','Watch the Festival of Lights'];
const DRUMKIT={x:3530,y:fy(3530,20)};

// decor
const DEC=[],GLOW=[],MID=[],KELP=[];
const dec=(c,x,base,sc=1,glow,o={})=>{{const hw=c.width*sc/2,f0=Fy(x);if(!o.free&&Math.abs(base-f0)<40&&hw>6){let m=0;for(let xx=x-hw+3;xx<=x+hw-3;xx+=4)m=Math.max(m,Fy(xx));if(m>base)base=Math.round(Math.min(m+2,base+Math.min(14,c.height*sc*.25)))}}const d=Object.assign({c,x:Math.round(x-c.width*sc/2),y:Math.round(base-c.height*sc),sc,fl:o.fl||0},o);(glow?GLOW:DEC).push(d);return d};
// city towers
const TCOL=['#ff6aa8','#40c8c0','#9a6aff','#ff9a5a','#5aa8ff','#e05ae0'];
const TW=[];for(let i=0;i<8;i++)TW.push(towerS(16+(i%3)*4,80+((i*37)%5)*22,TCOL[i%TCOL.length]));
for(const [x,k] of [[2215,0],[2300,1],[2460,4],[2650,2],[2700,6],[3080,3],[3310,5],[3380,7],[3600,1],[2380,7],[3260,2]])dec(TW[k],x,Fy(x)+4,2);
dec(towerS(30,64,'#ff8a6a',1),HOUSE.x,Fy(HOUSE.x)+4,2,0,{home:1});
dec(towerS(22,52,'#b08aff',1),2420,Fy(2420)+4,2);
dec(CHAIR,2404,Fy(2404)-2,1);
for(let i=0;i<3;i++){dec(STALL[i],2726+i*80,Fy(2726+i*80)+2,1);dec(STALLGOODS[i],2726+i*80,Fy(2726+i*80)-6,1)}
dec(STATUE,PLAZA.x,Fy(PLAZA.x)+2,2);dec(STATSQ,PLAZA.x,Fy(PLAZA.x)-22,3);dec(INKPOT,PLAZA.x+14,Fy(PLAZA.x)-56,2);
dec(FOUNT,3050,Fy(3050)+2,2);
dec(BOARD,3220,Fy(3220)-34,2,0,{board:1});
dec(STAGE,3490,Fy(3490)+2,1);dec(DRUMS,DRUMKIT.x,Fy(DRUMKIT.x)-6,1);
// gardens
for(let i=0;i<60;i++){const x=gr(1160,2140);KELP.push({x,h:gr(60,190),c:gp(['#2fd090','#1fa8a0','#5af0b0','#3a90c0']),ph:G()*6})}
for(let i=0;i<70;i++){const x=gr(1160,2140);dec(gp(BULB),x,Fy(x)-gr(4,60),1,1,{bob:G()*6})}
for(const [x,k] of [[1640,0],[1712,1],[1780,2],[1850,0],[1480,1],[2060,2]])dec(MUSH[k],x,Fy(x)+4,3);
// caves
for(let i=0;i<90;i++){const x=gr(3720,4780),s=gp(SHARDS);if(G()<.55)dec(s.up,x,Fy(x)+6,gp([1,1,2]),1);else dec(s.dn,x,Cy(x)-6+s.dn.height*1,1,1)}
for(let i=0;i<14;i++){const x=gr(3720,4780),s=SHARDS[2+3*Math.floor(G()*4)];dec(s.up,x,Fy(x)+6,3)}
const SINGERS=[3960,4060,4160,4260,4360].map((x,i)=>({x,y:fy(x,34),i,cd:0,c:SING[i%SING.length]}));
const ECHO={x:4620,y:fy(4620,10)};dec(ROCKB,ECHO.x,Fy(ECHO.x)+4,2);
// temple
dec(TEMPLE,5450,Fy(5450)+3,2);
const TABS=[{x:5230,k:0,t:'Mural: The First Ink'},{x:5300,k:1,t:'Mural: The Comet Egg'},{x:5660,k:2,t:'Mural: The Returning One'}];
for(const t of TABS){t.y=fy(t.x,20);dec(TABLET[t.k],t.x,Fy(t.x)+2,2)}
dec(STALL[3],5900,Fy(5900)+2,1);dec(STALLGOODS[3],5900,Fy(5900)-6,1);
const SPRING_P={x:5130,y:fy(5130,8)};dec(SPRING,SPRING_P.x,Fy(SPRING_P.x)+2,2);
for(let i=0;i<16;i++){const x=gr(4900,5990);dec(gp(BULB),x,Fy(x)-gr(3,20),1,1,{bob:G()*6})}
// abyss
const CRADLE_P={x:820,y:fy(820,14)};dec(CRADLE,CRADLE_P.x,Fy(CRADLE_P.x)+3,2);dec(FLOWER,CRADLE_P.x+22,Fy(CRADLE_P.x)-1,1);dec(FLOWER,CRADLE_P.x-24,Fy(CRADLE_P.x)-1,1);
const SOCK_P={x:270,y:fy(270,6)};dec(SOCK,SOCK_P.x,Fy(SOCK_P.x)+1,1);
for(let i=0;i<30;i++){const x=gr(40,1080);dec(gp(BULB),x,Fy(x)-gr(3,30),1,1,{bob:G()*6})}
// mid parallax silhouettes
const baseCol=c=>{const d=c.getContext('2d').getImageData(c.width>>1,c.height-3,1,1).data;return d[3]?'#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join(''):null};
const MIDC=['#251c56','#173c56','#2c2266','#241448','#262050'];
const TWS=TW.map(t=>shadow(t,'#2c2466')),SHS=SHARDS.map(s=>shadow(s.up,'#2a1c5a')),MUS=MUSH.map(m=>shadow(m,'#123e4c'));
for(let i=0;i<70;i++){const x=gr(0,6000),b=bioAt(x);let c=null;if(b===2)c=gp(TWS);else if(b===3)c=gp(SHS);else if(b===1)c=gp(MUS);if(c)MID.push({c,x,sc:2,base:b===2||b===3?baseCol(c):null})}
// Squidtopia skyline: domes, spires and arches far behind the finds, so the new district reads as a city
{const A='#1c4a69',B='#c9b98a',top=(k,w,h)=>gen(w,h,(x,y)=>{const m=(w-1)/2,dx=Math.abs(x-m);let on;if(k===0){const r=w/2;on=y<4?dx<1:y<4+r*.8?dx<=Math.sqrt(Math.max(0,1-((r*.8-(y-4))/(r*.8))**2))*r:true}else if(k===1)on=dx<=Math.min(m,1+(y/h)*(y/h)*m*1.6);else on=y<6?dx<=m&&(x%6<4||y>2):dx<=m-(y>h*.3&&y<h*.38?2:0);if(!on)return null;return y>12&&y<h-6&&x%5===2&&y%7<2&&dx<m-2&&((x*7+y*3)%11<6)?'w':'a'});
 for(let i=0;i<15;i++){const x=5980+i*128+gr(-26,26),k=i%3,w=[30,20,24][k]+(gr(0,8)|0),h=[46,78,60][k]+(gr(0,24)|0);MID.push({c:spr(top(k,w,h),{a:A,w:B},'#143a54'),x,sc:2,base:A})}MID.sort((a,b)=>a.c.height-b.c.height).reverse()}
// lanterns that stay after the festival
const LANT=[];for(let i=0;i<40;i++)LANT.push({x:gr(2200,3600),y:gr(SURF+60,820),ph:G()*6,c:G()<.5?LANTERN:LANTERN2});

// ---------------- alien finds & species (expansion) ----------------
const lab=(d,L)=>{d.lab=L;return d};
const RPAL={w:'#dfe4f0',r:'#e04a4a',g:'#707888',b:'#7ad8ff',k:'#2a2a40',a:'#5aa070'};
const RKR=(()=>{const w=22,h=64,cx=(w-1)/2,bw=w*.3;return gen(w,h,(x,y)=>{const dx=Math.abs(x-cx);
 if(y<h*.25){if(dx>y/(h*.25)*bw+.6)return null;return y<3?'r':hash(x,y)%17===0?'a':'w'}
 if(y>h*.84)return dx<w*.17?'g':null;if(y>h*.58&&dx>bw&&dx<bw+(y-h*.58)*.55+1)return 'r';if(dx>bw)return null;
 const wd=Math.hypot(x-cx,y-h*.4);if(wd<w*.13)return 'b';if(wd<w*.18)return 'k';if(y%14<2)return 'r';return hash(x,y)%11===0?'a':'w'})})();
const RK_LIE=spr(gen(64,22,(x,y)=>{const c=RKR[63-x][y];return c==='.'?null:c}),RPAL);
const HELMET=spr(circR(7,(dx,dy,d)=>d>6.1?'r':(dx<-1&&dy<-2&&d>4&&d<5.4)?'w':null),{r:'#c8f0ff',w:'#ffffff'});
const FOSSIL=spr(gen(92,30,(x,y)=>{const d=Math.hypot((x-66)/24,(y-15)/10);if(d<1.08&&d>.88)return 'b';if(d<.88&&((x>48&&x%6===0)||Math.abs(y-15)<1))return 'b';
 const e=Math.hypot(x-52,y-12);if(e<3.4&&e>2)return 'b';if(x<46)for(let k=0;k<4;k++){const ty=8+k*5+Math.sin(x*.22+k*1.3)*2*(1-x/46);if(Math.abs(y-ty)<.8&&(x+k)%5!==0)return 'b'}return null}),{b:'#e8dcc0'});
const TENT=spr(gen(40,36,(x,y)=>{if(Math.abs(x-19.5)>4+y*.45)return null;if(y>16&&Math.abs(x-19.5)<6)return 'k';return ((x+(y>>1))>>2)%2?'p':'y'}),{p:'#7a3ab0',y:'#ffd040',k:'#1a0a28'});
const CBALL=spr(circR(4,(dx,dy)=>dx<-1&&dy<-1?'w':'c'),{c:'#b0a0ff',w:'#ffffff'});
const POST=spr(gen(56,36,(x,y)=>{if(y<10){if(Math.abs(x-27.5)>y*2.8+1)return null;return y%3===0?'d':'r'}if(x<2||x>53||y>33)return 'f';if(y>14&&y<24&&x%13>3&&x%13<10)return 'b';if(y>26&&Math.abs(x-27.5)<5)return 'k';return 'w'}),{r:'#ff5a5a',d:'#c03a3a',f:'#4a5a8a',w:'#e8e0c8',b:'#7ad8ff',k:'#2a1a40'});
const CRATE=spr(gen(30,18,(x,y)=>x<2||x>27||y<2||y>15||x===y+6?'d':'w'),{w:'#c08a5a',d:'#7a4a2a'});
const GLOVES=['#ff5a5a','#5aa0ff','#ffd040','#7aef7a','#ff8ad0'].map(c=>spr(["g.g.g","ggggg","ggggg",".ggg."],{g:c}));
const DMVB=spr(gen(60,42,(x,y)=>{if(y<4)return 'r';if(x<2||x>57)return 'f';if(y>28&&Math.abs(x-30)<6)return 'k';if(y>10&&y<22&&x%10>2&&x%10<8)return 'b';return 'w'}),{r:'#7a7a90',f:'#5a5a70',w:'#b8b8c8',b:'#9ab8c8',k:'#202030'});
const DUCK=spr(["..yyy....","..yykyo..","..yyyyoo.",".....y...","yyyyyyy..","yyyyyyyyy",".yyyyyyy."],{y:'#ffd23a',k:'#101010',o:'#ff8a20'});
const PED=spr(gen(20,8,(x,y)=>y<2?'e':(x>1&&x<18?'s':null)),{e:'#e0e0f0',s:'#a0a0b8'});
const CANDLE=spr(["y","w","w","w"],{y:'#ffd040',w:'#f0e8d8'});
const BOTTLE=spr(["..c..",".ggg.","gwggg","gwpgg","ggggg"],{c:'#8a5a2a',g:'#5ad0a0',w:'#d0fff0',p:'#fff0d0'});
const GPEARL=spr(circR(11,(dx,dy,d)=>dx+dy<-8&&d>5&&d<8?'w':d>9?'s':'p'),{p:'#f8f0ff',w:'#ffffff',s:'#d8c8f0'});
const BBALL=spr(circR(11,(dx,dy)=>['r','w','b','y','w','g'][Math.floor((Math.atan2(dy,dx)+Math.PI)/TAU*6)%6]),{r:'#ff4a4a',w:'#ffffff',b:'#3a8aff',y:'#ffd040',g:'#5ad05a'});
const BLINK=['#7affe0','#ffe07a'].map(c=>spr(["..oo.","ooyoo","..oo."],{o:c,y:'#ffffff'}));
const JELLY=[0,1].map(f=>spr(gen(13,14,(x,y)=>{const w=f?6.5:5.5;if(y<7){const d=Math.hypot((x-6)/w,(7-y)/7);if(d>1)return null;return d<.45&&y>2?'w':'o'}if(y<8)return Math.abs(x-6)<w?'d':null;return (x-1+(f?y>>1:0))%3===0&&Math.abs(x-6)<w?'t':null}),{o:'#ff8ae8',w:'#fff0ff',d:'#c050c0',t:'#ffc0f0'}));
const SNAIL=[0,1].map(f=>spr(gen(14,9,(x,y)=>{const s=Math.hypot(x-8,y-4);if(s<4.2&&y<8)return (Math.abs(x-8)+Math.abs(y-4))%3===0?'y':'s';if(f)return null;if(y>=7&&x<13)return 'b';if(x<4&&y>2&&y<7)return 'b';if(x===1&&y<3)return 'e';return null}),{s:'#5ae8ff',y:'#ffffff',b:'#b0ff7a',e:'#202020'}));
// finds
const DMV_P={x:1955,y:fy(1955,40)};lab(dec(DMVB,DMV_P.x,Fy(DMV_P.x)+3,2),[['SQUID DMV',61,10,'#ffe14a'],['NOW SERVING: 3',61,70,'#ffffff']]);
const DMVL=["I've been in line since I was an egg.","Is this the line for the line?","My license expired while waiting. Twice.","I brought snacks. In 1100 B.S.","Hold my place? I need to molt.","Number 8,000,412. Almost there!","I think I see the front. No, it's a rock.","My grandkids will finish this line for me."];
for(let i=0;i<8;i++)npc({name:null,x:1880-i*18,col:COLS[(i*5)%COLS.length],lines:[DMVL[i]],queue:1});
npc({name:'Clerk Dawdle',x:DMV_P.x+44,y:fy(DMV_P.x+44,16),col:'#a8a8c0',acc:[[ACC.glasses,2,6]],lines:["Now serving... number three.","Next! ...Just kidding. Lunch break."]});
const POST_P={x:2850,y:fy(2850,240)};lab(dec(POST,POST_P.x,POST_P.y,2,0,{bob:1.3}),[['POST OFFICE',57,23,'#2a1a40']]);
npc({name:'Postmaster Flick',x:POST_P.x+70,y:POST_P.y-20,col:'#ff8a5a',lines:["Sort, sort, sort! Ten arms, ten letters a second!","Express delivery? I just throw it really hard."]});
const LF_P={x:2960,y:fy(2960,215)};lab(dec(CRATE,LF_P.x,LF_P.y,2,0,{bob:2.1}),[['LOST + FOUND',31,14,'#ffe14a']]);
for(let i=0;i<7;i++)dec(GLOVES[i%5],LF_P.x-22+i*7,LF_P.y-34-(i%2)*3,1,0,{bob:2.1});
const ROCKET_P={x:1265,y:fy(1265,20)};lab(dec(RK_LIE,ROCKET_P.x,Fy(ROCKET_P.x)+6,2),[['SQUIRT-1',66,-8,'#ffe14a']]);
const SPLASH_P={x:700,y:fy(700,40)};dec(STATUE,SPLASH_P.x,Fy(SPLASH_P.x)+2,2);dec(STATSQ,SPLASH_P.x,Fy(SPLASH_P.x)-22,3);dec(HELMET,SPLASH_P.x,Fy(SPLASH_P.x)-31,3);
const FOSSIL_P={x:160,y:fy(160,30)};lab(dec(FOSSIL,FOSSIL_P.x,Fy(FOSSIL_P.x)+4,2),[['MEGASQUIDON',92,-6,'#e8dcc0']]);
const TENT_P={x:1395,y:fy(1395,20)};dec(TENT,TENT_P.x,Fy(TENT_P.x)+3,2);dec(CBALL,TENT_P.x+18,Fy(TENT_P.x)-6,1,1);
const FORT=["You will find a shell. Or lose one. The kelp is unclear.","A stranger will slap you. It means hello.","Your lucky number is ten. It is always ten.","Beware of crabs. They know what you did.","You will soon eat plankton. I am never wrong about this one.","I see... a long line. Do not go to the DMV."];
npc({name:'Madame Tentacula',x:TENT_P.x-22,y:fy(TENT_P.x-22,14),col:'#b05aff',acc:[[ACC.hood,0,-3]],lines:[''],sayF:()=>FORT[(FR/300|0)%FORT.length]});
const DUCK_P={x:4100,y:fy(4100,24)};lab(dec(PED,DUCK_P.x,Fy(DUCK_P.x)+2,2),[['THE YELLOW EARTH GOD',20,-40,'#ffe14a']]);dec(DUCK,DUCK_P.x,Fy(DUCK_P.x)-14,2);
for(const k of [-24,24])dec(CANDLE,DUCK_P.x+k,Fy(DUCK_P.x)+1,2,1);
const BOTTLE_P={x:1000,y:SURF+2};
// extra squid finds
const COINS_X=[];
const SIGN_S=spr(["kkkkkkkkkkkkkkkkkk","kwwwwwwwwwwwwwwwwk","kwrrwrrwrwwrrwrrwk","kwwwwwwwwwwwwwwwwk","kwrrrwrrwrrrwrrwwk","kwwwwwwwwwwwwwwwwk","kkkkkkkkbkkkkkkkkk","........b.........","........b.........","........b.........","........b........."],{k:'#111',w:'#fff6dc',r:'#d23a3a',b:'#7a4a2a'});
const GYM_S=spr(["k..k..k..k..k..k..k..k..k..k",".kgk.kgk.kgk.kgk.kgk.kgk.kgk",".kgk.kgk.kgk.kgk.kgk.kgk.kgk","kkkkkkkkkkkkkkkkkkkkkkkkkkkk","kssssssssssssssssssssssssssk","kkkkkkkkkkkkkkkkkkkkkkkkkkkk"],{k:'#111',g:'#9aa3b5',s:'#5a4a7a'});
const HUG_S=spr(["....kkkk....","...kppppk...","..kppppppk..","..kpwkkwpk..","kkkppppppkkk","kpppppppppkk","kppkpppkppk.","kpk.kpk.kpk.","kk..kk..kk..","kkkkkkkkkkkk","kssssssssssk","kkkkkkkkkkkk"],{k:'#111',p:'#c9c3d6',w:'#fff',s:'#8a7aa8'});
const INK_S=spr(["..kkkkkk..",".kvvvvvvk.","kvvvvvvvvk","kvwvvvvvvk","kvvvvvvvvk","kkkkkkkkkk","k.k.kk.k.k","kgggggggk.","kgggggggk.","kkkkkkkkk."],{k:'#111',v:'#4a2a90',w:'#b08aff',g:'#9aa3b5'});
const JAR_S=spr(["..kkkkkk..",".kbbbbbbk.","kccccccccc","kc..oo..ck","kc.oyyo.ck","kc..oo..ck","kc......ck","kccccccccc",".kkkkkkkk."],{k:'#111',b:'#8a5a2a',c:'#bfe6ff',o:'#2a1a10',y:'#ffd23f'});
const SIGN_P={x:360,y:fy(360,30)};dec(SIGN_S,SIGN_P.x,Fy(SIGN_P.x)+2,2);
const GYM_P={x:1560,y:fy(1560,16)};dec(GYM_S,GYM_P.x,Fy(GYM_P.x)+1,2);
const HUG_P={x:3557,y:fy(3557,26)};dec(HUG_S,HUG_P.x,Fy(HUG_P.x)+1,2);
const INK_P={x:4534,y:fy(4534,24)};dec(INK_S,INK_P.x,Fy(INK_P.x)+1,3);
const JAR_P={x:5620,y:fy(5620,20)};dec(JAR_S,JAR_P.x,Fy(JAR_P.x)+1,2);
// ---- Squidtopia (x 6000-7800): squid hybrids, alternate history and the city of the future
const TOPIA={};{const K='#111',at=(x,c,sc,o)=>{const d=dec(c,x,Fy(x)+2,sc,0,o||{});return{x,y:Fy(x)-c.height*sc*.6,d}};
 const GATE=spr(gen(46,28,(x,y)=>{if(y<7)return(y===0||y===6||x===0||x===45)?'k':y===1?'l':'g';if(x<5||x>40)return(x===0||x===4||x===41||x===45||y===27)?'k':(x===1||x===42)?'l':'t';if(y===7&&(x%4===1))return'k'}),{k:K,g:'#e8b040',l:'#fff0b0',t:'#2a8aa0'});
 const LIB=spr(["..........yy....",".........yoy....","..........k.....","...k.k.k..k.....","...kkkkk..k.....","..kgggggk.k.....",".kgggggggkk.....",".kgwkggwkgk.....",".kgkkggkkgk.....",".kgggggggk......",".kgggggggk......","..kgggggk.......","..kgkgkgk.......",".kgk.k.kgk......",".kk..k..kk......","..kkkkkkk.......","..kssssssk......",".kssssssssk.....",".kssssssssk.....",".kkkkkkkkkk....."],{k:K,g:'#6fc8a8',w:'#ffffff',y:'#ffd23f',o:'#ff7a2a',s:'#b8b0a0'});
 const GIR=spr([".....k..k.......",".....o..o.......",".......kk.......","......kyyk......",".....kyyyyk.....","....kyyoyyyk....","....kyyyyyyk....","....kwkyywkk....","....kwkyywkk....",".....kyyyyk.....","......kyyk......","......kyok......","......kyyk......","......koyk......","......kyyk......","......kyok......","......kyyk......",".....kyyyyk.....","....kyyoyyyk....","...kyyyyyyyyk...","...kkykkykkyk...","...ky.ky.ky.k...","..ky..ky..ky....","..k...k...k....."],{k:K,y:'#f2c14e',o:'#a0622a',w:'#ffffff'});
 const HENGE=spr(gen(46,24,(x,y)=>{const st=[[2,10],[18,26],[35,43]];for(const[a,b]of st){if(x>=a&&x<=b&&y>=6){const top=6+Math.abs(x-(a+b)/2)*.6;if(y<top)return null;if(x===a||x===b||y===23||y<top+1)return'k';if(y===12&&(x===a+2||x===b-2))return'k';return(x+y)%7?'g':'h'}}if(y>=2&&y<=6&&x>=2&&x<=26)return(y===2||y===6||x===2||x===26)?'k':'g'}),{k:K,g:'#8a8fa8',h:'#6a6f88'});
 const ELE=spr(["......kkkkkkk.........",".....kgggggggk........","..kkkgggggggggkkk.....",".kpppkgggggggkpppk....",".kpppkgwkggwkkpppk....",".kpppkgwkggwkkpppk....","..kppkgggggggkppk.....","...kkkggggggkkk.......",".....kgggggk..........","......kgggk...........","......kgk.............","......kgk.............",".......kgk............","........kk............","....kgk.kgk.kgk.......","....kgk.kgk.kgk.......","....kk..kk..kk........"],{k:K,g:'#9aa0b0',p:'#e2a8b8',w:'#ffffff'});
 const TOW=spr(gen(22,42,(x,y)=>{const cx=8+(41-y)*.2;const dx=x-cx;if(y<3)return Math.abs(dx)<1.5?(y===0?'r':'k'):null;if(Math.abs(dx)>4.6)return null;if(Math.abs(dx)>3.7||y===41)return'k';if(y%6===3)return'k';if(y%6===5&&Math.round(dx)%2===0)return'a';return'w'}),{k:K,w:'#f2ecdc',a:'#8a7a60',r:'#ff4a6a'});
 const PEA=spr(gen(34,28,(x,y)=>{const dx=x-17,dy=y-17,d=Math.hypot(dx,dy);const bx=dx/3.6,byy=(y-15)/7,bd=bx*bx+byy*byy;if(bd<=1){if(bd>.7)return'k';if(y===13&&(x===16||x===18))return'w';return'p'}if(y>21&&y<27&&(x===14||x===17||x===20))return y===26?'k':'p';if(dy<=1&&d<16&&d>6){if(d>15)return'k';const a=Math.atan2(dy,dx);const seg=Math.round(a/(Math.PI/7));const ea=seg*Math.PI/7;const ex=17+Math.cos(ea)*12.5,ey=17+Math.sin(ea)*12.5,ed=Math.hypot(x-ex,y-ey);if(ed<1.3)return'b';if(ed<2.4)return'e';return d>10?'t':'g'}}),{k:K,p:'#4a7aff',w:'#ffffff',t:'#2fbf8f',g:'#1f8f6f',e:'#ffd23f',b:'#1a2a6a'});
 const PLQ=spr(["kkkkkkkkkkkkkkkk","kbbbbbbbbbbbbbbk","kbddddbbdddddbbk","kbbbbbbbbbbbbbbk","kbdddddbbddddbbk","kbbbbbbbbbbbbbbk","kbbbbbkkkbbbbbbk","kbbbbkpppkbbbbbk","kbbbbbkkkbbbbbbk","kkkkkkkkkkkkkkkk",".......kk.......",".......kk.......",".......kk.......","......kkkk......"],{k:K,b:'#c08a3a',d:'#7a5218',p:'#ffe0a0'});
 const POO=spr(["...kkkkkk.....","..kwwwwwwk....",".kwwwwwwwwk...",".kwwwwwwwwk...","..kpppppppk...","..kpwkpwkpk...","..kppppppk....","...kpppppk....","...kpkpkpk....","..kpk.k.kpk...",".kwwk.kwwk....",".kwwk..kwwk...","..kk....kk...."],{k:K,w:'#fff4f8',p:'#f5c6d6'});
 const KOA=spr([".kkk......kkk...","kgggk....kgggk..","kgpgkkkkkkgpgk..",".kgggggggggggk..",".kgwkgggggwkgk..",".kgwkggkkgwkgk..",".kgggggkkgggk...","..kgggggggggk...","..klkgggggklk...","..klkgggggklk...","..kkkgkgkgkkk...","...kgk.k.kgk....","...kk..k..kk...."],{k:K,g:'#a8aab8',p:'#f0b8c8',w:'#ffffff',l:'#3fbf6f'});
 const STALK=spr(gen(4,46,(x,y)=>x===0||x===3?'k':(y%9===4?'d':'l')),{k:K,l:'#3fbf6f',d:'#2a8a4a'});
 TOPIA.gate=at(6080,GATE,2);lab(TOPIA.gate.d,[['SQUIDTOPIA',46,4,'#fff3c0']]);
 TOPIA.lib=at(6270,LIB,3);TOPIA.gir=at(6450,GIR,2,{bob:1});TOPIA.henge=at(6640,HENGE,2);TOPIA.ele=at(6830,ELE,2,{bob:2});
 TOPIA.tow=at(7010,TOW,2);TOPIA.pea=at(7180,PEA,2,{bob:3});TOPIA.plq=at(7340,PLQ,2);lab(TOPIA.plq.d,[['ONE SMALL SQUIRT, 1969',16,-10,'#ffe0a0']]);
 TOPIA.poo=at(7490,POO,2,{bob:4});dec(STALK,7650,Fy(7650)+2,2);TOPIA.koa=at(7650,KOA,2,{bob:5});TOPIA.koa.d.y-=34;TOPIA.koa.y-=34;
 TOPIA.mono={x:6300,v:1.4,y:Fy(6000)-100};
 npc({name:'Mayor Inkwell',x:6180,col:'#ffd36a',acc:[[ACC.bow,4,-2]],lines:["Welcome to Squidtopia! Free snacks, short queues and zero rings.","My department of hugs has the longest queue. On purpose.","Every squid votes. Ten arms, ten votes? No. We checked."]});
 npc({name:'Professor Armstrong',x:7270,col:'#7aa8ff',acc:[[ACC.glasses,2,4]],lines:["In our history the squids reached the Moon in 1969. They brought snacks.","The wheel? Invented by squids. Then we realised we had no use for it.","Ask me about the Great Ink Pyramid. Please. Nobody ever asks."]});
 for(const x0 of[6200,6560,6920,7400])for(let k=0;k<5;k++){const cx=x0+k*14,cy=Fy(cx)-60-Math.sin(k/4*Math.PI)*16;COINS_X.push({x:cx,y:cy,t:0,b:k*1.3})}}
const GP_P={x:5822,y:fy(5822,24)};dec(PED,GP_P.x,Fy(GP_P.x)+2,2);
// tidy: props that landed on the same spot get spread apart
{const big=DEC.filter(d=>d.c.width*d.sc>30);for(let i=0;i<big.length;i++)for(let j=0;j<i;j++){const a=big[i],b=big[j];if(a.c.width===b.c.width&&a.c.height===b.c.height&&a.sc===b.sc&&Math.abs(a.x-b.x)<14){const w=a.c.width*a.sc,h=a.c.height*a.sc;a.x+=w+6;a.y=Math.round(Fy(a.x+w/2)+2-h)}}}
// species
const SCHOOLS=[1250,1500,1700,1950].map((x,i)=>({x,y:fy(x,90+i*30),hx:x,vx:0,vy:0,c:BLINK[i%2],n:7,ph:i}));
const JELLIES=[[180,1500],[420,1900],[640,1350],[900,2150],[300,2350],[760,2550]].map(([x,y],i)=>({x,y,y0:y,ph:i*1.7,cd:0}));
const SNAILS=[3780,3990,4150,4330,4520,4700].map((x,i)=>({x,hx:x,y:fy(x,4),vx:i%2?.12:-.12,hide:0,cd:0}));

// collectibles
const COINS=COINS_X;
for(let i=0;i<46;i++){const x=gr(80,5920),top=Math.max(SURF+50,Cy(x)+30),bot=Fy(x)-22;if(bot-top<40)continue;const y=bot-Math.pow(G(),2)*(bot-top)*.7,n=4+(G()*4|0),dx=gr(10,14)*(G()<.5?-1:1);
 for(let k=0;k<n;k++){const cx=x+k*dx,cy=y-Math.sin(k/(n-1)*Math.PI)*14;if(cy<Fy(cx)-10&&cy>Math.max(SURF+20,Cy(cx)+12))COINS.push({x:cx,y:cy,t:0,b:G()*6})}}
const CLAMS=[600,1380,1980,2500,3350,4120,4700,5600,5960].map(x=>({x,y:fy(x,4),open:0}));
const CRABS=[600,1420,1900,3900,4250,4650,5040].map((x,i)=>({x,hx:x,y:fy(x,5),vx:0,st:'idle',t:0,stun:0,alert:0,fl:0,i}));
// giants
const WHALE_O={x:500,y:2100,d:1,ph:0},RAYS=[0,1,2].map(i=>({cx:300+i*280,cy:2350+i*120,r:120+i*30,a:i*2,sp:.004+i*.001,x:0,y:0})),GULPY_O={x:540,y:fy(540,40)};

// ---------------- player ----------------
const P={x:START.x,y:START.y,vx:0,vy:0,ang:0,hp:10,max:10,inv:0,cd:0,slap:0,ink:1,camo:0,camoCd:0,dead:0,fl:0,under:1};
function placeStart(){P.x=START.x;P.y=START.y;P.vx=P.vy=0;P.ang=0;P.max=10+(typeof api.hpBonus==='function'?api.hpBonus()|0:0);P.hp=P.max;P.inv=90;P.dead=0;P.slap=0;P.camo=0;P.ink=1;
 camX=P.x-VW/2;camY=P.y-VH/2;api.setHP(P.hp,P.max);api.setInk(1)}
function hurt(n,kx,ky,cause){if(typeof api.peaceful==='function'&&api.peaceful())return;if(P.inv>0||P.dead||CUT)return;if(api.shieldBlock&&api.shieldBlock()){P.inv=45;return}P.hp=Math.max(0,P.hp-n);api.setHP(P.hp,P.max);P.inv=70;P.vx+=kx*3;P.vy+=ky*3;shake=5;SFX.hurt();sparkle(P.x,P.y,['#ff3040','#ffffff'],10);
 if(P.hp<=0){P.dead=1;api.die(cause)}}
function heal(n){if(P.hp<P.max){P.hp=Math.min(P.max,P.hp+n);api.setHP(P.hp,P.max);SFX.heal();ftxt(P.x,P.y-16,'+'+n+' HP','#ff6a8a')}}
function collide(){const r=7;for(let it=0;it<2;it++){
 const f=Fy(P.x);if(P.y+r>f){const d=(Fy(P.x+2)-Fy(P.x-2))/4,L=Math.hypot(d,1),nx=d/L,ny=-1/L,pen=(P.y+r-f)/L;P.x+=nx*pen;P.y+=ny*pen;const vn=P.vx*nx+P.vy*ny;if(vn<0){P.vx-=vn*nx;P.vy-=vn*ny}}
 const c=Cy(P.x);if(c>SURF-60&&P.y-r<c){const d=(Cy(P.x+2)-Cy(P.x-2))/4,L=Math.hypot(d,1),nx=-d/L,ny=1/L,pen=(c-(P.y-r))/L;P.x+=nx*pen;P.y+=ny*pen;const vn=P.vx*nx+P.vy*ny;if(vn<0){P.vx-=vn*nx;P.vy-=vn*ny}}}
 if(P.x<12){P.x=12;P.vx=Math.max(0,P.vx)}if(P.x>WW-12){P.x=WW-12;P.vx=Math.min(0,P.vx)}if(P.y<SURF-200){P.y=SURF-200;P.vy=Math.max(0,P.vy);}if(P.y<SURF+12&&api.input().u&&!CUT){P.upT=(P.upT||0)+1;if(P.upT===20)api.toast('Keep flying up to head back to space!');if(P.upT>110){P.upT=0;api.goAct('space')}}else if(P.y>SURF+40)P.upT=0}
function updPlayer(){const I=api.input();let ax=(I.r?1:0)-(I.l?1:0),ay=(I.d?1:0)-(I.u?1:0);const l=Math.hypot(ax,ay)||1;ax/=l;ay/=l;
 const under=P.y>SURF;let sp=2.5+.15*UPL('fins'),acc=.22;
 const boost=I.ink&&P.ink>.02&&(ax||ay)&&under;if(boost){sp*=1.75;acc*=1.7;P.ink=Math.max(0,P.ink-.006);if(FR%3===0)bub(P.x-P.vx*3,P.y-P.vy*3)}else P.ink=Math.min(1,P.ink+.0035);
 if(api.pressed('ink')&&under)for(let i=0;i<10;i++)part(P.x-P.vx*2,P.y-P.vy*2,gr(-1,1),gr(-1,1),gr(40,70),G()<.5?'#2a1050':'#3a2470',3);
 if(under){P.vx+=ax*acc;P.vy+=ay*acc;P.vx*=.94;P.vy*=.94;P.vy+=Math.sin(FR*.02)*.004;const s=Math.hypot(P.vx,P.vy);if(s>sp){P.vx*=sp/s;P.vy*=sp/s}}
 else{P.vy+=.2;P.vx*=.99;P.vx+=ax*.05}
 P.x+=P.vx;P.y+=P.vy;collide();
 if(under!==(P.y>SURF)){SFX.splash();for(let i=0;i<14;i++)part(P.x,SURF,gr(-2,2),gr(-3,-.5),gr(30,50),G()<.5?'#bff8ff':'#ffffff',2,.12)}
 if(P.y<SURF-14)disc('Twin Moons Glim and Glum');
 const s=Math.hypot(P.vx,P.vy);if(s>.5){P.ang+=angD(Math.atan2(P.vx,-P.vy),P.ang)*.12;P.fl=P.vx<0}else P.ang+=angD(0,P.ang)*.05;
 if(api.pressed('act'))slap();if(P.cd>0)P.cd--;if(P.slap>0)P.slap--;if(P.inv>0)P.inv--;
 if(api.pressed('camo')){if(P.camo>0){P.camo=0;P.camoCd=api.camoCD()}else if(P.camoCd<=0){P.camo=api.camoDur();toast('Camouflaged');tone(520,.3,'sine',.04,.5)}else toast('Camo is recharging')}
 if(P.camo>0){P.camo--;if(P.camo===0)P.camoCd=api.camoCD()}else if(P.camoCd>0){P.camoCd--;if(P.camoCd===0)toast('Camo ready')}
 if(typeof api.peaceful==='function'&&api.peaceful())P.ink=1;{const rl=typeof api.regenLv==='function'?api.regenLv()|0:0;if(!P.dead&&!CUT&&P.hp<P.max&&P.inv<=0){if((P.rgT=(P.rgT||0)+1)>=Math.max(4,12-2*rl)*60){P.rgT=0;P.hp++;api.setHP(P.hp,P.max)}}else P.rgT=0}api.setInk(P.ink)}
function slap(){if(P.cd>0)return;P.cd=20;P.slap=12;SFX.slap();
 for(const c of CRABS)if(dist(c.x,c.y,P.x,P.y)<40){c.stun=200;c.st='idle';c.vx=Math.sign(c.x-P.x||1)*3;sparkle(c.x,c.y,['#ffffff','#ffe14a'],8);ftxt(c.x,c.y-12,'BONK','#ffe14a')}
 for(const c of CLAMS)if(!c.open&&dist(c.x,c.y,P.x,P.y)<34){c.open=60*60;addShells(8,c.x,c.y-6);SFX.coin()}
 for(const n of NPC)if(dist(n.x,n.y,P.x,P.y)<30){n.ow=90;disc('Slapped a Local')}
 for(const s of SNAILS)if(!s.hide&&dist(s.x,s.y,P.x,P.y)<30){s.hide=120;disc('Star Snails');tone(880,.2,'triangle',.04,400);if(s.cd<=0){s.cd=600;addShells(2,s.x,s.y-6)}}
 if(!H.ee.pop&&near(GP_P,36)){H.ee.pop=1;api.store();SFX.boom();sparkle(GP_P.x,GP_P.y-14,['#ffffff','#ff4a4a','#3a8aff','#ffd040'],24);disc("The World's Largest Pearl")}}

// ---------------- particles ----------------
const PARTS=[],FTX=[];
function part(x,y,vx,vy,l,c,s=2,g=0){if(PARTS.length<500)PARTS.push({x,y,vx,vy,l,L:l,c,s,g})}
function sparkle(x,y,cols,n){for(let i=0;i<n;i++){const a=G()*TAU,v=gr(.5,2);part(x,y,Math.cos(a)*v,Math.sin(a)*v,gr(20,40),cols[i%cols.length],2)}}
function bub(x,y){if(PARTS.length<500)PARTS.push({x,y,vx:gr(-.2,.2),vy:-gr(.4,.9),l:90,L:90,c:'b',s:0,g:0})}
function ftxt(x,y,t,c){FTX.push({x,y,t,c,l:60})}

// ---------------- missions ----------------
const nStars=()=>H.stars.reduce((a,b)=>a+b,0);
function objInfo(){
 const k=H.track;if(k&&H.side[k]>0&&H.side[k]<3){const s=H.side[k],q=SIDE[k];let t=null;
  if(k==='yarn')t=s===1?YARN_P:GIVER.yarn;else if(k==='drum')t=s===1?byName.Thumps:GIVER.drum;else t=s===1?byName.Inkrid:GIVER.love;return{t:q.steps[s-1],x:t.x,y:t.y-4}}
 if(H.obj===0)return{t:MAIN[0],x:HOUSE.x,y:fy(HOUSE.x,30)};
 if(H.obj===1)return{t:MAIN[1],x:TEMPLE_P.x,y:TEMPLE_P.y};
 if(H.obj===2){let b=null,bd=1e9;H.stars.forEach((g,i)=>{if(g)return;const s=STARS[i],d=dist(s.x,s.y,P.x,P.y);if(d<bd){bd=d;b=s}});if(b)return{t:`Find the 3 lost Star Shells (${nStars()}/3)`,x:b.x,y:b.y}}
 if(H.obj===3)return{t:MAIN[3],x:PLAZA.x,y:PLAZA.y};
 if(H.obj>=5){for(const k of SIDEK)if(H.side[k]>0&&H.side[k]<3){H.track=k;return objInfo()}
  for(const k of SIDEK)if(!H.side[k]){const g=GIVER[k];return{t:'Side quest: talk to '+(g.name.split(' ')[0]==='Grandma'?'Grandma':g.name),x:g.x,y:g.y-4}}}
 return null}
let OBJ=null;
function updObj(){if(CUT||P.dead){OBJ=null;return}OBJ=objInfo();objective(OBJ?OBJ.t:'')}
function missions(){sync();const m=MAIN.map((t,i)=>({t:i===2?`Find the 3 lost Star Shells (${nStars()}/3)`:t,state:H.obj>i?'done':H.obj===i?'active':'todo',side:false}));
 for(const k of SIDEK){const s=H.side[k];m.push({t:SIDE[k].name,state:s>=3?'done':s>0?'active':'todo',side:true})}return m}
function reward(n,x,y){addShells(n,x,y);pearl(1,x-CX,y-CY);SFX.chime()}
function near(o,r=34){return dist(o.x,o.y,P.x,P.y)<r}
function triggers(){
 // main story
 if(H.obj===0&&dist(HOUSE.x,fy(HOUSE.x,30),P.x,P.y)<60){H.obj=1;api.store();disc('Your Childhood Home');SFX.chime();heal(P.max);
  talk('Mama Squid',["Look at you! All grown up and space-travelled!","I kept your room exactly the same. Even the drawing of you as an astronaut. You WERE one!"]);
  talk('Papa Squid',["I'm so proud of you, kiddo. I told everyone at the market. Twice.","Tonight is the Festival of Lights, but Keeper Sepiana at the Ink Temple says something is wrong. Swim east, past the Crystal Caves."]);
  talk('Squirt',["Did you bring me a space rock?? ...You can owe me."])}
 if(H.obj===1&&near(TEMPLE_P,60)){H.obj=2;api.store();SFX.chime();
  talk('Keeper Sepiana',["So. The Comet Egg returns. The murals said you would. They also said you would be taller.","The Festival of Lights needs the three Star Shells. Last week a grumpy crab borrowed them. Then he lost them. Then he got grumpier.","One rolled into the Abyss, one into the Gardens, one into the Crystal Caves. Find them, and the city will light up for you."])}
 if(H.obj===2)STARS.forEach((s,i)=>{if(!H.stars[i]&&near(s,22)){H.stars[i]=1;api.store();SFX.chime();sparkle(s.x,s.y,['#ffd23f','#ffffff'],20);toast(`Star Shell ${nStars()}/3 from ${s.n}`);
  if(nStars()>=3){H.obj=3;api.store();talk('Keeper Sepiana',["You found all three! Swim to the city plaza. The festival begins the moment you arrive."])}}});
 if(H.obj===3&&near(PLAZA,50))startFest();
 // side quests
 const g=GIVER;
 if(!H.side.yarn&&near(g.yarn,36)){H.side.yarn=1;H.track='yarn';api.store();SFX.talk();talk('Grandma Squidlinda',["Oh sweetie, come give Grandma a hug. All ten arms.","My yarn ball rolled off to the Bioluminescent Gardens. I was knitting you a sweater. Ten sleeves!"])}
 if(H.side.yarn===1&&near(YARN_P,24)){H.side.yarn=2;H.track='yarn';api.store();SFX.coin();toast("Found Grandma's yarn! Bring it back to her")}
 if(H.side.yarn===2&&near(g.yarn,36)){H.side.yarn=3;H.track=null;api.store();reward(40,g.yarn.x,g.yarn.y-10);talk('Grandma Squidlinda',["My yarn! You're a treasure. Here, some shells for the road, and a pearl I found in my soup."])}
 if(!H.side.drum&&near(g.drum,36)){H.side.drum=1;H.track='drum';api.store();SFX.talk();talk('Riff',["We're the Ten Tentacles. Right now we're the Nine Tentacles.","Our drummer Thumps wandered off to the Crystal Caves. Said the echo 'gets him'. Can you bring him back?"])}
 if(H.side.drum===1&&near(byName.Thumps,34)){H.side.drum=2;H.track='drum';api.store();SFX.talk();talk('Thumps',["Duuude. Listen to this echo. BOOM... boom... boom.","The festival gig? Oh no. Tell Riff I'm on my way!"]);const t=byName.Thumps;sparkle(t.x,t.y,['#ffe14a','#ffffff'],12);t.x=DRUMKIT.x;t.y=t.y0=DRUMKIT.y-8;t.x0=t.x}
 if(H.side.drum===2&&near(g.drum,40)){H.side.drum=3;H.track=null;api.store();reward(40,g.drum.x,g.drum.y-10);talk('Riff',["THUMPS IS BACK! One, two, one two three four five six seven eight nine TEN!"])}
 if(!H.side.love&&near(g.love,36)){H.side.love=1;H.track='love';api.store();SFX.talk();talk('Squishel',["Psst. Can you deliver this letter? It's for Inkrid, the temple apprentice.","Don't read it. Okay, you can read it. It just says 'you make my ink go wobbly'."])}
 if(H.side.love===1&&near(byName.Inkrid,34)){H.side.love=2;H.track='love';api.store();SFX.talk();talk('Inkrid',["A letter? From SQUISHEL?! My ink just went wobbly.","Quick, take my reply back before I lose my nerve!"])}
 if(H.side.love===2&&near(g.love,36)){H.side.love=3;H.track=null;api.store();reward(40,g.love.x,g.love.y-10);talk('Squishel',["She wrote back?! 'Meet me at the Festival of Lights'... I need to sit down. Thank you!"])}
 // pearls, landmarks, easter eggs
 PEARLS.forEach((p,i)=>{if(!H.pg.includes(i)&&near(p,14)){H.pg.push(i);api.store();pearl(1,p.x-CX,p.y-CY);sparkle(p.x,p.y,['#ffffff','#f0d8ff'],12)}});
 const L=(o,t,r=50)=>{if(!NPL.has(t))NPL.set(t,o);if(near(o,r))disc(t)};
 L({x:2402,y:fy(2402,18)},'Grandma Squidlinda',60);L({x:2806,y:fy(2806,30)},'Plankton Market',90);L({x:3220,y:fy(3220,40)},'Squid School',90);L({x:3490,y:fy(3490,30)},'The Ten Tentacles',90);
 L(PLAZA,'The Founding Squid',60);L({x:3050,y:fy(3050,20)},'Bubble Fountain',40);L({x:1750,y:fy(1750,40)},'Glow Mushroom Grove',120);L(WHALE_O,'Moon Whale',110);
 for(const r of RAYS)L(r,'Lantern Rays',70);L(GULPY_O,'Old Gulpy',80);L(CRADLE_P,'The Launch Cradle',50);L(SOCK_P,'The Lonely Sock',26);L(ECHO,'Echo Rock',60);
 for(const t of TABS)L(t,t.t,40);L(DMV_P,'Squid DMV',110);L(POST_P,'Squid Post Office',90);L(LF_P,'Lost and Found',60);L(ROCKET_P,'Squirt-1',80);L(SPLASH_P,'Commander Splash',70);
 L(TOPIA.lib,'Statue of Squiberty',70);L(TOPIA.gir,'Squiraffe',60);L(TOPIA.henge,'Squidhenge',90);L(TOPIA.ele,'Squidephant',60);L(TOPIA.tow,'The Leaning Tower of Squisa',70);L(TOPIA.pea,'Squeacock',60);L(TOPIA.plq,'One small squirt',50);L(TOPIA.poo,'Squoodle',50);L(TOPIA.koa,'Squoala',60);L(byName['Mayor Inkwell'],'Mayor Inkwell',50);L(byName['Professor Armstrong'],'Professor Armstrong',50);L({x:TOPIA.mono.x,y:TOPIA.mono.y},'Squidtopia Monorail',70);
 L(FOSSIL_P,'Megasquidon',110);L(TENT_P,'Madame Tentacula',70);L(DUCK_P,'The Yellow Earth God',70);L(BOTTLE_P,'Message in a Bottle',40);L(SIGN_P,'Calamari protest sign',60);L(GYM_P,'Arm day gym',60);L(HUG_P,'Ten-arm hug statue',60);L(INK_P,'Ink refill station',60);L(JAR_P,'Beak in a jar',50);
 for(const c of SCHOOLS)L(c,'Blinkfish',70);L({x:5900,y:fy(5900,20)},'Temple Gift Shop',50);
 if(near(SPRING_P,30)){disc('Primordial Ink Spring');P.ink=Math.min(1,P.ink+.02);if(FR%30===0)heal(1)}
 for(const s of SINGERS){if(s.cd>0)s.cd--;if(s.cd===0&&near(s,22)){s.cd=40;s.ring=FR;tone([523,659,784,988,1175][s.i],.6,'triangle',.06);sparkle(s.x,s.y,['#ffffff',CRYC[s.i%4]],8);disc('Singing Crystals');
  const rec=SINGERS.filter(q=>q.ring&&FR-q.ring<360);if(rec.length>=5&&!H.xyl){H.xyl=1;api.store();disc('Crystal Xylophone');addShells(25,s.x,s.y-10);[523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,'triangle',.05,0,.4+i*.1))}}}}
// festival finale
function startFest(){H.obj=4;api.store();CUT={k:'fest',t:0};objective('');FL.length=0;P.vx=P.vy=0;
 talk('Mama Squid',["Everyone! Our Comet Egg came home, and brought the Star Shells!"]);talk('Keeper Sepiana',["Let the Festival of Lights begin!"])}
const FL=[];
function updCut(){const c=CUT;c.t++;P.x+=(PLAZA.x-40-P.x)*.05;P.y+=(PLAZA.y-30-P.y)*.05;P.ang*=.9;P.vx=P.vy=0;
 if(c.t===150){SFX.boom();disc('The Festival of Lights');shake=8;sparkle(PLAZA.x+14,PLAZA.y-60,['#ffd23f','#ffffff','#ff8ad8'],40)}
 if(c.t===180){const m=[523,659,784,659,880,784,659,587,523,659,784,1047,988,880,784,1047];m.forEach((f,i)=>{tone(f,.28,'triangle',.05,0,i*.26);if(i%2===0)tone(f/2,.5,'sine',.04,0,i*.26)})}
 if(c.t>160&&c.t<720&&c.t%3===0)FL.push({x:gr(CX-20,CX+VW+20),y:Math.min(fy(CX+VW/2,10),CY+VH+10),vy:-gr(.4,1),ph:G()*6,c:gp([LANTERN,LANTERN2,LANTERN3,LANTERN4,LANTERN5])});
 if(c.t>190&&c.t<740&&c.t%18===0){const x=gr(CX+30,CX+VW-30),y=gr(CY+15,CY+VH*.45),P5=['#ff5ad0','#5ae8ff','#ffe14a','#7aff7a','#c08aff','#ff7a30'],col=gp(P5),col2=gp(P5),kind=(c.t/18|0)%3;noise(.22,.05,500+G()*400);
   if(kind===2){for(let i=0;i<28;i++){const a=i/28*TAU;part(x,y,Math.cos(a)*1.2,Math.sin(a)*1.2-.3,90,i%2?'#ffe14a':'#fff3b0',2,.035)}}
   else{for(let i=0;i<48;i++){const a=i/48*TAU,sp=i%2?2.2:1.3;part(x,y,Math.cos(a)*sp,Math.sin(a)*sp,55,i%4===0?'#ffffff':i%2?col:col2,2,.02)}for(let i=0;i<12;i++){const a=i/12*TAU;part(x,y,Math.cos(a)*.6,Math.sin(a)*.6,35,'#ffffff',1,.01)}}}
 if(c.t===420||c.t===620){[1047,1319,1568,2093].forEach((f,i)=>tone(f,.4,'triangle',.03,0,i*.07))}
 if(c.t>=880&&(api.pressed('act')||api.pressed('ink'))||c.t>=1300)endFest()}
function endFest(){CUT=null;H.obj=5;H.won=1;api.save.gameWon=1;api.store();toast('Free roam! Keep exploring Squidonia');P.inv=60;if(typeof api.unlocks==='function')setTimeout(()=>api.unlocks(),1200)}

// ---------------- species ----------------
function updSpecies(){
 for(const c of SCHOOLS){if(Math.abs(c.x-P.x)>900)continue;const d=dist(c.x,c.y,P.x,P.y)||1;if(d<90&&!P.dead){c.vx+=(c.x-P.x)/d*.25;c.vy+=(c.y-P.y)/d*.25}
  c.vx+=(c.hx-c.x)*.0004+Math.sin(FR*.01+c.ph)*.01;c.vy+=Math.cos(FR*.013+c.ph)*.01;c.vx*=.95;c.vy*=.95;c.x+=c.vx;c.y=clamp(c.y+c.vy,SURF+40,fy(c.x,30))}
 for(const j of JELLIES){if(j.cd>0)j.cd--;if(Math.abs(j.x-P.x)>900)continue;j.y=j.y0+Math.sin(FR*.02+j.ph)*30;
  if(!j.cd&&!P.dead&&!CUT&&dist(j.x,j.y,P.x,P.y)<15){j.cd=30;P.vy=-4.5;P.vx+=Math.sign(P.x-j.x||1)*1.5;tone(330,.25,'sine',.05,500);disc('Boing Jellies');sparkle(j.x,j.y,['#ff8ae8','#ffffff'],8)}}
 for(const s of SNAILS){if(s.cd>0)s.cd--;if(Math.abs(s.x-P.x)>900)continue;if(s.hide>0){s.hide--;continue}s.x+=s.vx;if(Math.abs(s.x-s.hx)>60)s.vx*=-1;s.y=Fy(s.x)-4}
 if(FR%9===0&&near(POST_P,500))part(POST_P.x+gr(-40,40),POST_P.y-30,gr(-1.2,1.2),-gr(.3,1),70,'e')}

// ---------------- world update ----------------
function updWorld(){
 for(let i=PARTS.length-1;i>=0;i--){const p=PARTS[i];p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;if(p.c==='b'){p.x+=Math.sin(p.l*.2)*.2;if(p.y<SURF)p.l=0}if(--p.l<=0)PARTS.splice(i,1)}
 for(let i=FTX.length-1;i>=0;i--){FTX[i].y-=.4;if(--FTX[i].l<=0)FTX.splice(i,1)}
 for(let i=FL.length-1;i>=0;i--){const l=FL[i];l.y+=l.vy;l.x+=Math.sin(FR*.03+l.ph)*.3;if(l.y<SURF-200)FL.splice(i,1)}
 if(FR%4===0&&Math.abs(P.x-3050)<400)bub(3050+gr(-3,3),fy(3050,18));
 if(FR%10===0&&Math.abs(P.x-SPRING_P.x)<300)part(SPRING_P.x+gr(-20,20),SPRING_P.y-4,0,-gr(.2,.5),60,G()<.5?'#5a2ab0':'#8a5aff',2);
 // coins
 const mag=UPL('magnet');for(const c of COINS){if(c.t>0){c.t--;continue}const d=dist(c.x,c.y,P.x,P.y);if(mag&&d<60+20*mag&&d>1){c.x+=(P.x-c.x)/d*3;c.y+=(P.y-c.y)/d*3}
  if(d<12&&!P.dead){c.t=60*90;api.save.homeShells++;if(FR%2===0)api.store();SFX.coin();ftxt(c.x,c.y-8,'+1','#ffd0ea');sparkle(c.x,c.y,['#ffd0ea','#ffffff'],5)}}
 for(const c of CLAMS)if(c.open>0)c.open--;
 updSpecies();
 // NPCs
 for(const n of NPC){if(n.ow>0)n.ow--;if(n.wander&&Math.abs(n.x-P.x)<900){n.x+=n.vx;if(n.x<n.wander[0]||n.x>n.wander[1])n.vx*=-1;n.fl=n.vx<0}
  else if(!n.wander&&!n.band&&!n.school)n.fl=P.x<n.x;
  const d=dist(n.x,n.y,P.x,P.y);if(d<46&&!n.near){n.near=1;n.li=(n.li+1)%n.lines.length}else if(d>70)n.near=0}
 // giants
 WHALE_O.x+=.45*WHALE_O.d;if(WHALE_O.x>1000||WHALE_O.x<120)WHALE_O.d*=-1;WHALE_O.y=2050+Math.sin(FR*.004)*180;if(FR%600===0&&Math.abs(P.x-WHALE_O.x)<500)tone(196,1.6,'sine',.04,-50);
 for(const r of RAYS){r.a+=r.sp;const nx=r.cx+Math.cos(r.a)*r.r*1.6,ny=r.cy+Math.sin(r.a)*r.r*.6;r.fl=nx<r.x;r.x=nx;r.y=ny}
 // crabs
 let dg=0;for(const c of CRABS){if(Math.abs(c.x-P.x)>700)continue;if(c.stun>0){c.stun--;c.x+=c.vx;c.vx*=.9}
  else{const d=dist(c.x,c.y,P.x,P.y),hid=P.camo>0&&d>14;
   if(c.st!=='chase'&&!hid&&d<90&&!CUT&&!P.dead){c.st='chase';c.alert=45;SFX.alert();disc('Grumpy Pinchers')}
   if(c.st==='chase'){if(hid||d>170||Math.abs(c.x-c.hx)>160&&Math.sign(P.x-c.x)===Math.sign(c.x-c.hx)){c.st='idle'}else{c.vx=clamp((P.x-c.x)*.05,-1,1);c.fl=c.vx>0;if(d<140)dg=Math.max(dg,.3);if(d<14)hurt(1,Math.sign(P.x-c.x)||1,-.6,'Pinched by a grumpy Squidonian crab. He says sorry. He does not mean it.')}}
   else{c.t++;c.vx=Math.sin(c.t*.01+c.i)*.4}
   c.x+=c.vx}
  c.x=clamp(c.x,c.hx-200,c.hx+200);c.y=Fy(c.x)-5;if(c.alert>0)c.alert--}
 if(typeof api.danger==='function')api.danger(CUT?0:dg)}

function update(){sync();VW=api.W;VH=api.H;FR++;
 if(CUT)updCut();else if(!P.dead)updPlayer();
 updWorld();if(!CUT&&!P.dead)triggers();updObj();
 if(FR%6===0){const b=bioAt(P.x);if(b!==curBio){curBio=b;banner={t:200,i:b};disc(BIO[b].n)}api.setMeter(P.x/WW,BIO[b].n.replace(/^The /,''),ZONES)}
 if(banner&&--banner.t<=0)banner=null;
 let tx=P.x-VW/2,ty=P.y-VH*.5;if(CUT){tx=PLAZA.x-VW/2;ty=PLAZA.y-VH*.62}
 camX+=(tx-camX)*.12;camY+=(ty-camY)*.12;camX=clamp(camX,0,WW-VW);camY=clamp(camY,SURF-170,WH-VH);if(shake>0)shake*=.85;if(shake<.3)shake=0}

// ---------------- drawing ----------------
const STARF=[];for(let i=0;i<70;i++)STARF.push({x:G()*1400,y:G()*170,b:G()*6});
const HOLE={};function hole(r){if(HOLE[r])return HOLE[r];const c=mkC(r*2,r*2),g=c.getContext('2d');g.fillStyle='#05030e';
 for(let y=0;y<r*2;y++)for(let x=0;x<r*2;x++){const d=Math.hypot(x-r+.5,y-r+.5)/r;if(d>=.98||bay(x,y)<ss((d-.35)/.63))g.fillRect(x,y,1,1)}return HOLE[r]=c}
function waterCol(y,tint){return mixA(mixA(mixA('#2a9aa8','#2a2470',ss((y-SURF)/900)),'#070520',ss((y-1300)/1400)),tint,.28)}
function drawBG(){const sy0=SURF-CY;const b=bioAt(CX+VW/2),nb=Math.min(BIO.length-1,b+1),tint=mixA(BIO[b].tint,BIO[nb].tint,b<BIO.length-1?ss((CX+VW/2-(BIO[nb].x0-200))/400):0);
 if(sy0>0){const hz=Math.min(sy0,VH);for(let y=0;y<hz;y+=4){const wy=CY+y;px(0,y,VW,4,mixA('#3a1468','#38c0b0',ss((wy-(SURF-260))/260)))}
  for(const s of STARF){const x=Math.round((s.x-CX*.05)%VW+VW)%VW,y=s.y-(CY-(SURF-170))*.4;if(y<sy0-30&&((FR+s.b*40)>>4)%7)px(x,y,1,1,(s.b>3)?'#ffffff':'#c8f0ff')}
  api.blit(MOON1,Math.round(VW*.22-CX*.03%200),Math.round(sy0-150+(CY-(SURF-170))*.25));api.blit(MOON2,Math.round(VW*.7-CX*.04%200),Math.round(sy0-120+(CY-(SURF-170))*.3))}
 const y0=Math.max(0,Math.round(sy0));for(let y=y0;y<VH;y+=4)px(0,y,VW,4,waterCol(CY+y,tint));
 // far ridge
 const fc=mixA(waterCol(CY+VH*.6,tint),'#0b0a10',.28);for(let sx=0;sx<VW;sx+=4){const wx=CX*.4+sx,yy=(900+90*Math.sin(wx*.004)+50*Math.sin(wx*.011+2)-CY)*.4+VH*.5;if(yy<VH)px(sx,Math.max(yy,y0),4,VH-Math.max(yy,y0),fc)}
 // light rays
 if(sy0>-500){ctx.globalAlpha=.06*clamp(1+sy0/500,0,1);ctx.fillStyle='#e0ffff';for(let i=0;i<6;i++){const x=((i*230-CX*.5)%(VW+300)+VW+300)%(VW+300)-150;ctx.beginPath();ctx.moveTo(x,sy0);ctx.lineTo(x+40,sy0);ctx.lineTo(x+160,sy0+420);ctx.lineTo(x+90,sy0+420);ctx.fill()}ctx.globalAlpha=1}
 // mid silhouettes
 const mcx=CX+VW/2,mcy=CY+VH/2;for(const m of MID){const w=m.c.width*m.sc,h=m.c.height*m.sc,sx=Math.round((m.x-mcx)*.65+VW/2);if(sx<-160||sx>VW+160)continue;const gy=Math.round((Fy(m.x)-mcy)*.65+VH/2)+(m.base?6:26),sy=gy-h;if(sy>VH||gy<-60&&!m.base)continue;api.blitS(m.c,sx-(w>>1),sy,m.sc);if(m.base&&gy<VH){px(sx-(w>>1),gy-4,w,VH-gy+4,mixA(m.base,'#0b0a18',.22));px(sx-(w>>1)+m.sc,gy-4,w-2*m.sc,VH-gy+4,m.base)}}
 return sy0}
function drawTerrain(){for(let sx=0;sx<VW;sx+=2){const wx=CX+sx,i=clamp(wx>>1,0,NA-1);
 const c=CA[i];if(c>SURF-60){const top=Math.round(MT[i]-CY),bot=Math.round(c-CY);if(bot>0&&top<VH){const t0=Math.max(0,top);px(sx,t0,2,bot-t0,ROCKD[i]);px(sx,Math.max(t0,bot-16),2,Math.min(16,bot-t0),ROCK[i]);px(sx,bot-3,2,3,LIP[i]);if(top>=0)px(sx,top,2,2,ROCKL[i])}}
 const f=Math.round(FA[i]-CY);if(f<VH){px(sx,f,2,VH-f,ROCK[i]);if(f+18<VH)px(sx,f+18,2,VH-f-18,ROCKD[i]);px(sx,f,2,3,LIP[i]);const h=hash(i,7);if(h%5===0)px(sx,f+6+(h>>8)%30,2,2,ROCKL[i])}}}
function drawKelp(){for(const k of KELP){if(k.x<CX-40||k.x>CX+VW+40)continue;const b=Fy(k.x);if(b-k.h>CY+VH||b<CY)continue;const n=k.h/6|0;for(let j=0;j<n;j++){const x=k.x+Math.sin(FR*.02+k.ph+j*.25)*j*.5,y=b-j*6;px(x-CX-1,y-CY-6,3,7,j%4===0?mixA(k.c,'#ffffff',.3):k.c)}}}
function drawDec(L){for(const d of L){const w=d.c.width*d.sc,h=d.c.height*d.sc;if(!inView(d.x,d.y,w,h))continue;const by=d.bob!=null?Math.round(Math.sin(FR*.03+d.bob)*2):0;if(d.sc===1)wb(d.c,d.x,d.y+by,d.fl);else wbs(d.c,d.x,d.y+by,d.sc,d.fl);
 if(d.home)T2('HOME',d.x+w/2-CX,d.y+h-42-CY,'#ffe14a',1,1);if(d.lab)for(const [t,dx,dy,c] of d.lab)T2(t,d.x+dx-CX,d.y+dy+by-CY,c,1,1);if(d.board){T2('8 ARMS',d.x+8-CX,d.y+8-CY,'#ffffff');T2('+ 2 TENTACLES',d.x+8-CX,d.y+16-CY,'#ffffff');T2('= 1 SQUID!',d.x+8-CX,d.y+24-CY,'#ffe14a')}}}
function drawNPC(n){if(!inView(n.x-12,n.y-14,24,28))return;const S=sqS(n.col,n.kid),f=(((FR+n.ph*10)/12)|0)%2,c=S[f].c,bob=Math.round(Math.sin(FR*.05+n.ph)*2);
 let x=Math.round(n.x-c.width/2-CX),y=Math.round(n.y-c.height/2-CY+bob);if(n.ow>0)x+=(FR%4<2?-1:1);api.blit(c,x,y,n.fl);
 for(const [a,dx,dy] of n.acc)api.blit(a,n.fl?x+c.width-dx-a.width:x+dx,y+dy,n.fl);
 if((H.won||(CUT&&CUT.t>200))&&!n.kid&&n.name!=='Keeper Sepiana')api.blit(ACC.party,x+(c.width>>1)-3,y-6);
 if(n.name==='Grandma Squidlinda'&&H.side.yarn===3){api.blit(YARN,x-6,y+12);if((FR>>3)%2)px(x-2,y+10,1,4,'#e0e0e0')}
 if(n.drummer&&H.side.drum>=2)api.blit(ACC.sticks,x+3,y+4+((FR>>3)%2));
 const gk=Object.keys(GIVER).find(k=>GIVER[k]===n);let mk=null;if(gk){const s=H.side[gk];if(!s)mk=QM;else if((gk==='yarn'&&s===2)||(gk==='drum'&&s===2)||(gk==='love'&&s===2))mk=XM}
 if(n.name==='Inkrid'&&H.side.love===1)mk=XM;if(n.drummer&&H.side.drum===1)mk=XM;if(mk)api.blit(mk,x+(c.width>>1)-mk.width/2,y-16+Math.round(Math.sin(FR*.1)*2))}
function drawHero(){if(P.dead)return;if(P.inv>0&&(FR>>2)%2&&!CUT)return;const hs=api.hero(),moving=Math.hypot(P.vx,P.vy)>.5,c=Array.isArray(hs)?hs[moving?1+((FR>>3)&1):0]||hs[0]:hs;
 const sx=Math.round(P.x-CX),sy=Math.round(P.y-CY);ctx.save();if(P.camo>0){ctx.globalAlpha=.35+Math.sin(FR*.3)*.06}ctx.translate(sx+(P.camo>0?Math.round(Math.sin(FR*.5)):0),sy);ctx.rotate(P.ang);
 ctx.drawImage(c,-(c.width>>1),-(c.height>>1));if(H.up.scarf)ctx.drawImage(SCARF,-(c.width>>1)+3,-(c.height>>1)+15);ctx.restore();
 if(P.slap>0){const a=P.ang-Math.PI/2+(P.fl?-1:1)*(1-P.slap/12)*2.4;for(let k=1;k<5;k++)px(sx+Math.cos(a)*k*5-1,sy+Math.sin(a)*k*5-1,3,3,k%2?'#ffffff':'#ffe14a')}
 if(H.side.yarn===2){const yx=P.x-(P.fl?-14:14),yy=P.y+10;ctx.strokeStyle='#ff9ac0';ctx.beginPath();ctx.moveTo(sx,sy+6);ctx.lineTo(Math.round(yx-CX),Math.round(yy-CY));ctx.stroke();api.blit(YARN,Math.round(yx-CX-4),Math.round(yy-CY-4))}
 if(H.side.love===1||H.side.love===2)api.blit(ENV,sx+6,sy-16)}
function drawCreatures(){
 if(inView(WHALE_O.x-70,WHALE_O.y-30,140,60))wbs(WHALE,WHALE_O.x-69,WHALE_O.y-27,3,WHALE_O.d<0);
 if(inView(GULPY_O.x-30,GULPY_O.y-30,60,60))wbs(GULPY,GULPY_O.x-30,GULPY_O.y-24+Math.round(Math.sin(FR*.03)*3),2,P.x>GULPY_O.x)}
function drawGlowLayer(){
 for(const r of RAYS)if(inView(r.x-30,r.y-15,60,30))wbs(RAY,r.x-27,r.y-12+Math.round(Math.sin(FR*.05+r.a)*2),2,r.fl);
 if(inView(GULPY_O.x-30,GULPY_O.y-40,60,30)){const by=Math.round(Math.sin(FR*.03)*3);wb(GLAMP,GULPY_O.x+(P.x>GULPY_O.x?-4:2),GULPY_O.y-28+by)}
 if(inView(WHALE_O.x-70,WHALE_O.y-30,140,60))for(let k=0;k<5;k++){const x=WHALE_O.x-50+k*20*(WHALE_O.d<0?-1:1)+(WHALE_O.d<0?10:0);if((FR>>4)%5!==k)px(x-CX,WHALE_O.y-4-CY+(k%2)*6,2,2,'#b0ffff')}
 for(const s of SINGERS){if(!inView(s.x-12,s.y-34,24,40))continue;const lit=s.ring&&FR-s.ring<24;wbs(lit?s.c.w:s.c.c,s.x-12,s.y-30,2)}
 if(H.obj===2)STARS.forEach((s,i)=>{if(H.stars[i]||!inView(s.x-10,s.y-10,20,20))return;wb(STAR,s.x-5,s.y-4+Math.round(Math.sin(FR*.06)*2));if((FR>>3)%4===0)px(s.x+4-CX,s.y-6-CY,1,1,'#ffffff')});
 for(const c of SCHOOLS){if(!inView(c.x-40,c.y-20,80,40))continue;for(let i=0;i<c.n;i++){const x=c.x+Math.cos(FR*.05+i*.9)*(8+i*3),y=c.y+Math.sin(FR*.07+i*1.3)*7;wb(c.c,x-2,y-1,c.vx<0)}}
 for(const j of JELLIES)if(inView(j.x-8,j.y-8,16,18))wb(JELLY[((FR+j.ph*30)>>4)&1],j.x-7,j.y-7);
 PEARLS.forEach((p,i)=>{if(H.pg.includes(i)||!inView(p.x-4,p.y-4,8,8))return;wb(PEARL,p.x-3,p.y-3);if((FR>>4)%3===0)px(p.x-CX,p.y-4-CY,1,1,'#ffffff')});
 if(H.side.yarn===1&&inView(YARN_P.x-4,YARN_P.y-4,8,8))wb(YARN,YARN_P.x-4,YARN_P.y-4);
 for(const c of COINS){if(c.t>0||!inView(c.x-4,c.y-4,8,8))continue;wb(SHELL[((FR+c.b*20)>>4)%2],c.x-3,c.y-3+Math.round(Math.sin(FR*.05+c.b)))}
 if(H.won)for(const l of LANT)if(inView(l.x,l.y,6,8))wb(l.c,l.x,l.y+Math.round(Math.sin(FR*.03+l.ph)*3));
 for(const l of FL){ctx.globalAlpha=.22;ctx.fillStyle=l.c===LANTERN3?'#2fd8c8':l.c===LANTERN4?'#ffc21a':l.c===LANTERN5?'#9a5aff':l.c===LANTERN2?'#ff4ab0':'#ff7a30';ctx.beginPath();ctx.arc(Math.round(l.x-CX+2),Math.round(l.y-CY+3),6,0,TAU);ctx.fill();ctx.globalAlpha=1;wb(l.c,l.x,l.y)}
 if(CUT&&CUT.k==='fest'&&CUT.t>150&&CUT.t<780){const u=Math.min(1,(CUT.t-150)/60)*Math.min(1,(780-CUT.t)/60),bx=PLAZA.x-CX+14,by=PLAZA.y-CY;
  for(let k=0;k<4;k++){const a=-Math.PI/2+Math.sin(FR*.015+k*1.6)*.9,w=.09;ctx.globalAlpha=.13*u;ctx.fillStyle=['#ff5ad0','#5ae8ff','#ffe14a','#9a5aff'][k];ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(a-w)*400,by+Math.sin(a-w)*400);ctx.lineTo(bx+Math.cos(a+w)*400,by+Math.sin(a+w)*400);ctx.fill()}
  ctx.globalAlpha=.07*u;ctx.fillStyle=`hsl(${(FR*2)%360},90%,60%)`;ctx.fillRect(0,0,VW,VH);ctx.globalAlpha=1}}
function drawCrabs(){for(const c of CRABS){if(!inView(c.x-10,c.y-10,20,20))continue;const f=c.st==='chase'||Math.abs(c.vx)>.1?((FR>>2)%2):0,s=CRAB[f],x=Math.round(c.x-7-CX),y=Math.round(c.y-6-CY)-(c.st==='chase'&&(FR>>2)%2?1:0);
 if(c.st==='chase'&&!c.stun){api.blit(s.red,x-1,y,c.fl);api.blit(s.red,x+1,y,c.fl);api.blit(s.red,x,y-1,c.fl);api.blit(s.red,x,y+1,c.fl)}
 api.blit(c.stun>0&&(FR>>3)%2?s.wht:s.c,x,y,c.fl);if(c.alert>0)api.blit(BANG,x+5,y-14);if(c.stun>0)for(let k=0;k<3;k++){const a=FR*.1+k*2.1;px(x+7+Math.cos(a)*7,y-4+Math.sin(a)*2,2,2,'#ffe14a')}}}
function drawClams(){for(const c of CLAMS){if(!inView(c.x-8,c.y-8,16,16))continue;wb(CLAM[c.open?1:0],c.x-7,c.y-6)}
 for(const s of SNAILS){if(!inView(s.x-10,s.y-8,20,16))continue;const h=s.hide>0;const sx=s.x-8,sy=s.y-5-(h?Math.round(Math.abs(Math.sin(s.hide*.2))*3):0);wb(SNAIL[h?1:0],sx,sy,s.vx>0)}
 if(inView(GP_P.x-14,GP_P.y-30,28,30))wb(H.ee.pop?BBALL:GPEARL,GP_P.x-12,Fy(GP_P.x)-42+(H.ee.pop?Math.round(-Math.abs(Math.sin(FR*.06))*4):0));
 if(inView(BOTTLE_P.x-6,BOTTLE_P.y-8,12,12))wb(BOTTLE,BOTTLE_P.x-3,BOTTLE_P.y-4+Math.round(Math.sin(FR*.05)*1.5));
 if(inView(POST_P.x-2,POST_P.y,4,400))for(const [tx,ty] of [[POST_P.x,POST_P.y],[LF_P.x,LF_P.y]])for(let y=ty+2;y<Fy(tx);y+=6)px(tx-CX+Math.round(Math.sin(FR*.02+y*.02)),y-CY,1,4,'#3a9a6a')}
function drawParts(){for(const p of PARTS){if(p.c==='b'){api.blit(BUBL,Math.round(p.x-CX-3),Math.round(p.y-CY-3));continue}if(p.c==='e'){api.blit(ENV,Math.round(p.x-CX-5),Math.round(p.y-CY-3));continue}ctx.globalAlpha=Math.min(1,p.l/(p.L*.4));px(p.x-CX,p.y-CY,p.s,p.s,p.c)}ctx.globalAlpha=1;
 for(const t of FTX)T2(t.t,t.x-CX,t.y-CY,t.c,1,1)}
function drawDark(){const dk=darkAt(P.x,P.y);if(dk<.03)return;const r=H.up.light?100:62,hc=hole(r),sx=Math.round(P.x-CX-r),sy=Math.round(P.y-CY-r);ctx.globalAlpha=dk;ctx.fillStyle='#05030e';
 ctx.fillRect(0,0,VW,Math.max(0,sy));ctx.fillRect(0,sy+2*r,VW,VH);ctx.fillRect(0,sy,Math.max(0,sx),2*r);ctx.fillRect(sx+2*r,sy,VW,2*r);ctx.drawImage(hc,sx,sy);ctx.globalAlpha=1}
function drawBand(){const b=byName.Riff;if(Math.abs(b.x-P.x)>300||CUT&&!H.won&&CUT.t<160)return;const on=H.side.drum>=3||H.won;
 if(FR%28===0){const x=b.x+gr(-40,70),y=b.y-20;part(x,y,gr(-.2,.2),-.4,70,'n')}
 if(Math.abs(b.x-P.x)<180&&FR%15===0){const seq=[392,494,587,494,440,523,659,523],k=(FR/15|0)%8;tone(seq[k],.14,'triangle',.022);if(on&&k%2===0)noise(.05,.04,150)}}
function drawNotes(){for(const p of PARTS)if(p.c==='n')api.blit(NOTE,Math.round(p.x-CX),Math.round(p.y-CY))}
function drawSurface(sy0){if(sy0<-4||sy0>VH+4)return;for(let sx=0;sx<VW;sx+=2){const y=Math.round(sy0+Math.sin((sx+CX)*.05+FR*.05)*1.5);px(sx,y,2,2,'#bff8ff');px(sx,y+2,2,1,'#5ad0d8')}}
function drawHUD(){const s=Math.floor(api.save.homeShells||0);
 if(P.camo>0)T2('CAMO '+Math.ceil(P.camo/60),6,VH-26,'#9fe8ff');
 if(banner&&!CUT){const b=BIO[banner.i];if(banner.t>30||(banner.t>>2)&1)T2(b.n,VW/2,26,'#ffe14a',VW>420?3:2,1)}}
function drawCard(){const c=CUT;if(!c||c.t<720)return;const a=clamp((c.t-720)/80,0,.88);ctx.globalAlpha=a;px(0,0,VW,VH,'#0b0620');ctx.globalAlpha=1;if(c.t<790)return;
 const sc=VW>520?4:3,cy=VH/2;T2('THE END',VW/2,cy-50,'#ffd23f',sc,1);T2('THANKS FOR PLAYING',VW/2,cy-8,'#ffffff',2,1);T2('MORE COMING SOON',VW/2,cy+12,'#7fffd4',2,1);T2('MADE BY OPUS 5.5 AND LUCAS',VW/2,cy+34,'#ffb0d0',2,1);
 for(let i=0;i<3;i++)api.blit(STAR,Math.round(VW/2-40+i*36),Math.round(cy-74+Math.sin(FR*.08+i)*3));if(c.t>=880&&(FR>>4)%2)T2('PRESS F TO KEEP EXPLORING',VW/2,cy+40,'#c0b0ff',1,1)}
const NPL=new Map();let npO=null,npD=0,npA=0;
function drawPlates(){if(!window.__plate)return;let b=null,bd=80;if(!CUT&&!P.dead)for(const [t,o] of NPL){const d=dist(o.x,o.y,P.x,P.y);if(d<bd){bd=d;b=[t,o]}}
 if(b&&npO&&npO[0]===b[0])npD++;else if(b){npO=b;npD=0;npA=0}else npD=-1;
 npA=Math.max(0,Math.min(1,npA+(b&&npD>=54?.1:-.08)));if(npO&&npA>0)window.__plate(ctx,npO[1].x-CX,npO[1].y-CY-26,npO[0],npA);else if(!b)npO=null}
function drawMono(){const m=TOPIA.mono;if(!m||CX+VW<6020||CX>7820)return;if(!CUT){m.x+=m.v;if(m.x>7700||m.x<6120)m.v=-m.v}
 const ty=m.y-CY;ctx.fillStyle='#111';ctx.fillRect(Math.max(0,6040-CX),ty+10,Math.min(VW,7760-CX)-Math.max(0,6040-CX),4);ctx.fillStyle='#c8d8e8';ctx.fillRect(Math.max(0,6040-CX),ty+11,Math.min(VW,7760-CX)-Math.max(0,6040-CX),2);
 for(let x=6100;x<=7700;x+=320){const sx=x-CX;if(sx<-10||sx>VW+10)continue;const fy0=Fy(x)-CY;ctx.fillStyle='#111';ctx.fillRect(sx-3,ty+12,6,fy0-ty-10);ctx.fillStyle='#8aa0b8';ctx.fillRect(sx-2,ty+13,4,fy0-ty-12)}
 const cx=Math.round(m.x-CX),cy=Math.round(ty-2);if(cx<-40||cx>VW+40)return;ctx.fillStyle='#111';ctx.fillRect(cx-21,cy-1,42,14);ctx.fillStyle='#eef4ff';ctx.fillRect(cx-20,cy,40,12);ctx.fillStyle='#ffd36a';ctx.fillRect(cx-20,cy+9,40,2);
 ctx.fillStyle='#2a8aa0';ctx.fillRect(cx-17,cy+2,34,5);const cols=['#ff7aa8','#ffb03a','#7ae07a','#b05aff'];for(let i=0;i<4;i++){ctx.fillStyle=cols[i];ctx.fillRect(cx-14+i*8,cy+3+((FR>>4)+i)%2,4,4)}}
function draw(){VW=api.W;VH=api.H;ctx=api.ctx;sync();const sh=shake?Math.round((G()-.5)*shake):0;CX=Math.round(camX)+sh;CY=Math.round(camY);
 const sy0=drawBG();drawDec(MID.length?[]:[]);drawKelp();drawTerrain();drawMono();drawDec(DEC);drawSurface(sy0);
 drawCreatures();drawClams();drawCrabs();for(const n of NPC)drawNPC(n);drawBand();drawHero();drawParts();
 drawDark();drawGlowLayer();drawNotes();drawPlates();
 const nb=CUT?null:NPC.reduce((b,n)=>{const d=dist(n.x,n.y,P.x,P.y);return d<46&&(!b||d<b.d)?{n,d}:b},null);
 if(nb){const n=nb.n;bubble(n.ow>0?'OW! RUDE.':n.drummer&&H.side.drum>=2?'BOOM-TSS! I am back, baby.':n.sayF?n.sayF():n.lines[n.li],n.x-CX,n.y-CY-14)}
 else if(!CUT&&near(GULPY_O,70))bubble("Oh! A visitor! Nobody comes down here except the dark. And the dark never brings snacks.",GULPY_O.x-CX,GULPY_O.y-CY-30);
 else if(!CUT&&near(ECHO,60))bubble(FR%360<240?'HELLO... hello... hello...':'...who is this?',ECHO.x-CX,ECHO.y-CY-30);
 else if(!CUT&&near(SOCK_P,30))bubble('A sock?',SOCK_P.x-CX,SOCK_P.y-CY-10);
 else if(!CUT&&near(BOTTLE_P,40))bubble('Earth has DRY land. Squids walk on it. Send help. Or snacks.',BOTTLE_P.x-CX,BOTTLE_P.y-CY-10);
 else if(!CUT&&near(GP_P,46))bubble(H.ee.pop?'...it was a beach ball.':"WORLD'S LARGEST PEARL. DO NOT SLAP.",GP_P.x-CX,Fy(GP_P.x)-CY-42);
 else if(!CUT&&near(LF_P,46))bubble('Lost: one glove. Found: four thousand single gloves.',LF_P.x-CX,LF_P.y-CY-40);
 drawHUD();drawCard();
 window.__OBJM=OBJ?[OBJ.x,OBJ.y]:null;{let st=null;for(const k of SIDEK){const s=H.side[k];if(s>0&&s<3){const t=k==='yarn'?(s===1?YARN_P:GIVER.yarn):k==='drum'?(s===1?byName.Thumps:GIVER.drum):(s===1?byName.Inkrid:GIVER.love);if(t){st=[t.x,t.y];break}}}window.__OBJS=st}if(OBJ&&!CUT&&!P.dead){PT.n++;pointTo(OBJ.x-CX,OBJ.y-CY,'mission')}}

// ---------------- hooks ----------------
function enter(from){sync();VW=api.W;VH=api.H;placeStart();curBio=-1;CUT=null;objT=null;
 if(H.obj===4)H.obj=3;
 if(from==='space'){P.y=SURF-110;P.vy=1;camY=P.y-VH/2}
 disc('Squidonia');
 if(!H.greet){H.greet=1;api.store();talk('Mama Squid',["My baby! You're HOME!","Swim down to the house, everyone is waiting. Follow the red arrow!"])}
 updObj();api.setHP(P.hp,P.max)}
function respawn(){sync();placeStart();CUT=null;toast('Back in the city. Take it easy out there')}
function shopItems(){sync();const U=H.up,it=(id,name,desc,cost)=>({id:'home_'+id,name,desc,cost,cur:'homeShells',owned:!!U[id],buy(){sync();H.up[id]=1;api.store();toast(name+'!')}});
 return[it('light','Glow Gland','A much bigger light in the Abyss and the Crystal Caves.',80),it('scarf',"Grandma's Scarf",'Hand-knitted and very cozy. Purely for looks: Grandma insists.',50)]}
if(DBG)window.__home={DEC,fy,startFest:()=>startFest(),P,PT,NPC,SNAILS,JELLIES,SCHOOLS,FINDS:{SIGN_P,GYM_P,HUG_P,INK_P,JAR_P,DMV_P,POST_P,LF_P,ROCKET_P,SPLASH_P,FOSSIL_P,TENT_P,DUCK_P,BOTTLE_P,GP_P},byName,GIVER,STARS,PEARLS,missions,shop:shopItems,get H(){return H},get OBJ(){return OBJ},get CUT(){return CUT},
 jump:(x,y)=>{P.x=x;P.y=y;P.vx=P.vy=0;camX=x-VW/2;camY=y-VH/2},target:()=>{const o=objInfo();return o&&{t:o.t,x:o.x,y:o.y}},skipCut:()=>{if(CUT)endFest()},cutT:t=>{if(CUT)CUT.t=t}};
return{fest:()=>{if(!CUT)startFest()},enter,update,draw,respawn,shopItems,missions,mapInfo:()=>({w:WW,h:WH,x:P.x,y:P.y,places:BIO.map((b,i)=>[b.n,b.x0,(BIO[i+1]||{x0:WW}).x0,0,WH])})};
};
