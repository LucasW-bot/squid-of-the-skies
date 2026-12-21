// sky.js - ACT II "the sky": winged squid flight from the sea surface to the edge of space.
(window.SQUID_ACTS=window.SQUID_ACTS||{}).sky=function(api){
'use strict';
const {spr,shadow,clamp,ss,mixA,hash}=api,OL=api.OL,RED='#ff2a2a';
const QS=new URLSearchParams(location.search),DEBUG=QS.get('skydebug')==='1';
const WW=12000,SEA=7900,WH=8060,TOPY=40,START_X=700;
const SUIT_COST=10000;
const maxHP=()=>10+(typeof api.hpBonus==='function'?(api.hpBonus()|0):0);let lastHurtFr=-9999,regenT=0;
const LB=[0,1400,2900,4400,5900,7900],ALTM=[0,2000,6000,10000,18000,50000],TV=[1,2,4,6,10];
const AREAS=[['Seaside Skies','Salty breezes, squawking gulls and kites over the islands. Your new wings work!'],['Cloud Kingdom','Floating cloud islands, fluffy castles and a rainbow you can fly under. 2-6 km up.'],['Storm Front','Black thunderheads, sideways rain and lightning that WILL hurt. Mind the gusts. 6-10 km.'],['Jet Stream','Rivers of wind at 300 km/h. Ride the currents, dodge airliners and fighter jets. 10-18 km.'],['Stratosphere','Thin air, ozone glow, auroras and the curve of the Earth. The first stars are out. 18-50 km.']];
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=mul(77123),rnd=(a,b)=>a+rr()*(b-a),yOf=h=>SEA-h,MR=Math.random,mr=(a,b)=>a+MR()*(b-a);
const layerOf=y=>{const h=SEA-y;let i=0;while(i<4&&h>=LB[i+1])i++;return i};
function altM(y){const h=clamp(SEA-y,0,7900);for(let i=0;i<5;i++)if(h<=LB[i+1])return ALTM[i]+(ALTM[i+1]-ALTM[i])*(h-LB[i])/(LB[i+1]-LB[i]);return 50000}
const altLabel=y=>{const m=altM(y);return m<10000?Math.round(m/10)*10+' m':(m/1000).toFixed(1)+' km'};
const S=()=>{const s=api.save;if(typeof s.skyCoins!=='number')s.skyCoins=0;s.sky=s.sky||{};const k=s.sky;for(const n of['wings','tank','magnet','rod','suit','feather','glide'])k[n]=k[n]||0;const u=s.up||(s.up={});
 if(!k.mig1){k.mig1=1;u.fins=Math.max(u.fins|0,[0,2,4][k.wings]|0);u.ink=Math.max(u.ink|0,[0,2,4][k.tank]|0);u.magnet=Math.max(u.magnet|0,[0,1,3][k.magnet]|0);
  if(k.feather){const FC=[1500,2700,4860,8750,15750];let r=0;for(let i=0;i<k.feather;i++)r+=FC[i];s.skyCoins+=r;k.feather=0;setTimeout(()=>api.toast('Thunder Feather retired: refunded '+r.toLocaleString()+' sky coins'),1500)}}
 k.wings=[0,0,1,1,2,2][Math.min(5,u.fins|0)];k.tank=[0,0,1,1,2,2][Math.min(5,u.ink|0)];k.magnet=[0,1,1,2,2,2][Math.min(5,u.magnet|0)];k.feather=0;return k};
const radio=(who,txt)=>{if(typeof api.radio==='function')api.radio(who,txt)};
// ---------- raster helper for procedural sprites ----------
function G(w,h){w=Math.ceil(w);h=Math.ceil(h);const g=[];for(let y=0;y<h;y++)g.push(new Array(w).fill('.'));const o={w,h,g,
  px(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<w&&y<h){if(typeof c==='function')c=c(x,y,g[y][x]);if(c)g[y][x]=c}return o},
  get(x,y){return x>=0&&y>=0&&x<w&&y<h?g[y][x]:'.'},
  rect(x,y,a,b,c){for(let j=0;j<b;j++)for(let i=0;i<a;i++)o.px(x+i,y+j,c);return o},
  ell(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x+.5-cx)/rx,b=(y+.5-cy)/ry;if(a*a+b*b<=1)o.px(x,y,c)}return o},
  poly(p,c){let y0=1e9,y1=-1e9;for(const q of p){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const yc=y+.5,xs=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]<=yc)!==(b[1]<=yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((m,n)=>m-n);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.round(xs[k]);x<Math.round(xs[k+1]);x++)o.px(x,y,c)}return o},
  line(x0,y0,x1,y1,c){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0||1;for(let i=0;i<=n;i++)o.px(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c);return o},
  map(f){for(let y=0;y<h;y++)for(let x=0;x<w;x++)g[y][x]=f(g[y][x],x,y);return o},
  text(s,x,y,c){for(const ch of s.toUpperCase()){const f=FONT[ch];if(!f){x+=2;continue}for(let j=0;j<5;j++)for(let i=0;i<f.w;i++)if(f.b[j*f.w+i]==='1')o.px(x+i,y+j,c);x+=f.w+1}return o},
  rows(){return g.map(r=>r.join(''))}};return o}
const FONT={};{const src={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'1000111011101011000110001',N:'10011101101110011001',O:'010101101101010',P:'110101110100100',Q:'010101101110011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'1000110001101011101110001',X:'101101010101101',Y:'101101010010010',Z:'111001010100111','0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001111001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001010010010','8':'111101111101111','9':'111101111001111','+':'000010111010000','-':'000000111000000','!':'11101','.':'00001',',':'00011',':':'01010','/':'001001010100100','?':'111001011000010',"'":'11000'};for(const k in src)FONT[k]={w:src[k].length/5,b:src[k]}}
const tcache=new Map();
function textC(str,col,sc=1){str=String(str).toUpperCase();const key=str+col+sc;let c=tcache.get(key);if(c)return c;if(tcache.size>400)tcache.clear();
  let w=0;for(const ch of str)w+=(FONT[ch]?FONT[ch].w:1)+1;c=document.createElement('canvas');c.width=(w+1)*sc;c.height=7*sc;const g=c.getContext('2d');
  for(const pass of[0,1]){let x=1;g.fillStyle=pass?col:OL;for(const ch of str){const f=FONT[ch];if(!f){x+=2;continue}for(let j=0;j<5;j++)for(let i=0;i<f.w;i++)if(f.b[j*f.w+i]==='1'){if(pass)g.fillRect((x+i)*sc,(1+j)*sc,sc,sc);else g.fillRect((x+i-1)*sc,j*sc,3*sc,3*sc)}x+=f.w+1}}tcache.set(key,c);return c}
function unmir(rows,x,y,str){let tw=-1;for(const ch of str.toUpperCase())tw+=FONT[ch]?FONT[ch].w+1:2;const w=rows[0].length,out=rows.map(r=>[...r].reverse());for(let j=y;j<y+5&&j<out.length;j++){const seg=out[j].slice(w-x-tw,w-x).reverse();out[j].splice(w-x-tw,tw,...seg)}return out.map(r=>r.join(''))}
const dual=(rows,pal)=>[spr(rows,pal),spr(rows,pal,RED)];
// ---------- generators ----------
function cloudRows(w,seed,flat){const r=mul(seed),h=Math.round(w*(flat?.14:.3))+10,g=G(w,h),top=Math.round(h*.4);
  g.ell(w/2,(top+h)/2,w/2-1,(h-top)/2,'a');const n=Math.max(3,Math.round(w/16));
  for(let i=0;i<n;i++){const x=6+(w-12)*(i+.5)/n+(r()-.5)*6,e=1-Math.abs(x-w/2)/(w/2),rad=(4+r()*(flat?3:13))*(.45+e*.7);g.ell(x,top+rad*.35,rad,rad*.8,'a')}
  g.map((c,x,y)=>c!=='a'?c:y>h*.74+Math.sin(x*.35)*1.5?'b':g.get(x,y-2)==='.'?'c':'a');return{rows:g.rows(),top}}
const CP={sea:{a:'#ffffff',b:'#cfe4fa',c:'#ffffff'},king:{a:'#fff8fd',b:'#e3d9ff',c:'#ffe3f3'},storm:{a:'#5a5f80',b:'#3e4260',c:'#7a80a6'},anvil:{a:'#7b83aa',b:'#5a6086',c:'#a3abd0'},jet:{a:'#eef5ff',b:'#cbdcf5',c:'#ffffff'},nacre:{a:'#ffd9f2',b:'#b9e6ff',c:'#fff5c9'},lit:{a:'#e9ecff',b:'#b7bde8',c:'#ffffff'}};
const tint=(pal,col,t)=>{const o={};for(const k in pal)o[k]=mixA(pal[k],col,t);return o};
function island(w,seed,palms,light){const r=mul(seed),h=light?110:48,g=G(w,h),b=h;g.ell(w/2,b+2,w/2-1,15,'s');g.ell(w/2,b+5,w/2-9,15,'g');
  for(let i=0;i<4;i++)g.ell(r()*w,b-3,4+r()*4,4,'r');
  const palm=(x,ht,lean)=>{let px=x,py=b-12;for(let i=0;i<ht;i++){px=x+lean*(i/ht)**2*ht*.4;py=b-12-i;g.px(px,py,i%3?'t':'T');g.px(px+1,py,'t')}
    for(const[dx,dy]of[[-9,3],[-6,-3],[0,-5],[6,-3],[9,3],[-4,5],[5,5]])for(let k=0;k<=8;k++){const t=k/8;g.px(px+dx*t,py+dy*t+t*t*3,'l');g.px(px+dx*t,py+dy*t+t*t*3+1,'l')}g.px(px,py+1,'n');g.px(px+1,py+2,'n')};
  for(let i=0;i<palms;i++)palm(w*(.3+.4*i/Math.max(1,palms-1))+r()*6,18+r()*10,r()<.5?-1:1);
  if(light){const cx=w/2;for(let y=b-14;y>b-96;y--){const hw=7-(b-14-y)/26;g.rect(cx-hw,y,hw*2,1,Math.floor((b-14-y)/9)%2?'W':'R')}g.rect(cx-6,b-106,12,10,'y');g.rect(cx-6,b-106,1,10,'k');g.rect(cx+5,b-106,1,10,'k');g.poly([[cx-8,b-106],[cx,b-114],[cx+8,b-106]],'R');g.rect(cx-8,b-97,16,2,'k')}
  return{c:spr(g.rows(),{s:'#ffe3a1',g:'#5fcf5a',r:'#9a8f86',t:'#9b6a3c',T:'#7a4f2a',l:'#3fbf4a',n:'#6b3e1e',W:'#ffffff',R:'#e0363c',y:'#fff27a',k:'#3a3f52'}),top:b-15}}
function floatIsle(w,seed,tree){const r=mul(seed),dep=Math.round(w*.45),top=10,h=dep+top+14,g=G(w,h),pts=[[1,top+2],[w-1,top+2]];
  for(let k=1;k<12;k++){const t=k/12;pts.push([w*(1-t)+(r()-.5)*6,top+2+dep*Math.sin(Math.PI*t)**.7+(r()-.5)*6])}g.poly(pts,'d');
  g.map((c,x,y)=>c==='d'&&(y+(x>>3))%7===0?'D':c);for(let i=0;i<5;i++)g.ell(w*.2+r()*w*.6,top+8+r()*dep*.4,2+r()*3,2,'r');
  for(let x=3;x<w-3;x++){g.rect(x,top,1,4,'g');if(r()<.25)g.px(x,top-1,'G');if(r()<.08)g.px(x,top-1,r()<.5?'p':'y')}
  for(let i=0;i<8;i++){const x=w*.15+r()*w*.7;let y=top+3;while(g.get(Math.round(x),y)!=='.'&&y<h)y++;g.line(x,y,x+(r()-.5)*3,y+3+r()*9,'v')}
  if(tree){const x=w*(.3+r()*.4);g.rect(x,top-14,3,14,'t');g.ell(x+1,top-18,9,7,'L');g.ell(x+1,top-20,6,4,'l')}
  return{c:spr(g.rows(),{d:'#a06a3c',D:'#865530',r:'#8d8a92',g:'#5fd35a',G:'#3fae4a',p:'#ff7ab8',y:'#ffe14a',v:'#3e9e46',t:'#7a4f2a',L:'#3fbf4a',l:'#7be36a'}),top}}
function birdRows(s,pose,o){const g=G(40*s+2,26*s+2),P=p=>p.map(([x,y])=>[x*s,y*s]);
  g.poly(P([[10,12],[0,8],[1,13],[0,18],[10,15]]),'t');g.ell(19*s,13*s,10*s,4.6*s,'b');g.ell(29*s,10*s,4.6*s,4.2*s,'h');g.poly(P([[32.5,8.5],[38,10.5],[32.5,12.5]]),'y');
  if(o.crest)g.poly(P([[26,8],[20,0],[25,5],[24,1],[30,6]]),'z');g.rect(30.5*s,8.5*s,Math.max(1,s*.9),Math.max(1,s*.9),'e');
  if(pose===0)g.poly(P([[13,11],[25,11],[20,4],[12,0],[5,1]]),'w');else if(pose===1)g.poly(P([[13,13],[25,13],[20,20],[11,25],[6,23]]),'w');else g.poly(P([[9,10],[26,10],[22,14],[7,14]]),'w');
  g.map((c,x,y)=>c==='w'&&((pose===0&&y<3*s)||(pose===1&&y>21*s))?'W':c);
  if(o.zig){const zs=pose===0?[[24,10],[19,7],[22,5],[15,2]]:pose===1?[[24,13],[18,16],[21,19],[13,23]]:[[24,11],[18,13],[12,11]];for(let i=0;i+1<zs.length;i++)g.line(zs[i][0]*s,zs[i][1]*s,zs[i+1][0]*s,zs[i+1][1]*s,'z')}
  return g.rows()}
function jetRows(o){const g=G(46,15);g.poly([[2,7],[6,5],[34,5],[44,7.5],[34,10],[6,10]],'g');g.poly([[38,6],[44,7.5],[38,9]],'n');g.ell(30,5,5,2.5,'c');g.poly([[3,5],[6,0],[10,0],[12,5]],'t');g.poly([[14,8],[26,8],[20,13],[12,13]],'w');g.rect(8,7,22,1,'r');g.rect(0,6,3,3,'k');if(o)g.text('FCB',15,5,'r');return g.rows()}
function heliRows(f){const g=G(46,24);g.rect(f?4:10,1,f?38:26,1,'R');g.line(23,2,23,5,'k');g.ell(26,12,12,7,'b');g.rect(2,9,16,3,'b');g.rect(0,5,3,8,f?'R':'k');g.ell(33,10,5,4,'c');g.rect(16,13,20,1,'y');g.rect(18,7,7,8,'D');g.line(18,20,36,20,'k');g.line(21,18,21,20,'k');g.line(33,18,33,20,'k');return g.rows()}
function balloonRows(){const g=G(26,40);g.ell(13,12,12,12,'a');g.poly([[3,17],[23,17],[16,27],[10,27]],'a');g.map((c,x)=>c==='a'&&Math.floor((x+1)/4)%2?'b':c);g.line(10,27,9,32,'k');g.line(16,27,17,32,'k');g.rect(8,32,10,6,'w');g.rect(9,30,2,2,'s');g.rect(14,30,2,2,'s');return g.rows()}
function blimpRows(w,txt){const h=Math.round(w*.32),g=G(w+4,h+14);g.ell(w/2+4,h/2,w/2,h/2,'s');g.poly([[10,h*.2],[0,0],[0,h*.45],[8,h*.5]],'f');g.poly([[10,h*.8],[0,h],[0,h*.55],[8,h*.5]],'f');g.rect(w*.15,h*.4,w*.8,7,'y');g.text(txt,w*.5-txt.length*2+4,h*.4+1,'k');g.rect(w*.45,h,w*.2,7,'s');for(let x=w*.47;x<w*.63;x+=4)g.rect(x,h+2,2,2,'c');return g.rows()}
// ---------- sprites ----------
const WROWS=["......wwwwwwwwwwwGGG","...wwwwwwwwwwwwwwwGG",".twwwwwwwwwwwwwwwwG.","ttwwfwwwfwwwfwwwww..",".ttwfwwtfwwtfwwww...","..ttftwtftwtfww.....","....t.tt.tt.tf......","........t..t........"];
const WPAL=[{w:'#ffffff',f:'#cfe0f2',t:'#6cc8ff',G:'#ffd23f'},{w:'#fffdf0',f:'#f3e2a8',t:'#ffb020',G:'#ff8a1f'},{w:'#ffffff',f:'#e8d4ff',t:'#ff4fd8',G:'#7a5cff'}];
const WANG=[55,30,5,-25,-50,12,-70];
function rotGrid(rows,px,py,deg){const w=rows[0].length,h=rows.length,R=Math.ceil(Math.hypot(Math.max(px,w-px),Math.max(py,h-py)))+1,N=R*2+1,a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),out=[];
  for(let y=0;y<N;y++){let row='';for(let x=0;x<N;x++){const dx=x-R,dy=y-R,sx=Math.round(px+dx*c+dy*s),sy=Math.round(py-dx*s+dy*c),ch=(rows[sy]||'')[sx];row+=ch&&ch!=='.'?ch:'.'}out.push(row)}return{rows:out,a:R+1}}
const WINGS=WPAL.map(p=>WANG.map(d=>{const r=rotGrid(WROWS,19,1,d);return{c:spr(r.rows,p),a:r.a}}));
const coinS=[['#f0a020','#ffd23f','#fff6b0'],['#7fa8d0','#e6f2ff','#ffffff'],['#e0508f','#ff9cc8','#ffe0f0'],['#22b07a','#7dffb8','#e0fff0'],['#7a4bff','#c7a8ff','#ffffff']].map(([c,C,y])=>{
  const fr=[4,3,1,3].map(rx=>{const g=G(9,9);g.ell(4.5,4.5,rx+.5,4.5,'c');if(rx>1){g.ell(4.5,4.5,rx-.8,3,'C');g.rect(4,3,1,3,'y')}return spr(g.rows(),{c,C,y})});
  const bg=G(15,15);bg.ell(7.5,7.5,7.5,7.5,'c').ell(7.5,7.5,5.5,5.5,'C').poly([[7.5,3],[9,6.5],[12,7],[9.5,9],[10.5,12],[7.5,10.5],[4.5,12],[5.5,9],[3,7],[6,6.5]],'y');return{fr,big:spr(bg.rows(),{c,C,y})}});
const hoopS=[0,1].map(i=>{const g=G(16,40);g.ell(8,20,8,20,'h');g.ell(8,20,4.5,16,'.');g.map((c,x)=>c==='h'&&x>9?'H':c);return spr(g.rows(),i?{h:'#9aa1b0',H:'#727a8a'}:{h:'#ffd23f',H:'#e09a10'})});
const gullFr=[dual(["..g.......g...","..gw.....wg...","...ww...ww....","....wwwwwwwk..","..wwwwwwwwwwyy",".gg..wwwww...."],{w:'#f4f6fa',g:'#5d6673',k:'#d01818',y:'#ffb42a'}),dual(["..............","....wwwwwwk...","..wwwwwwwwwwyy",".ggwww.wwww...","...ww...ww....","..gw.....wg..."],{w:'#f4f6fa',g:'#5d6673',k:'#d01818',y:'#ffb42a'})];
const BPH={b:'#8a5a2b',t:'#6b4320',h:'#c9a77a',y:'#ffcc33',e:'#111111',w:'#7a4c22',W:'#5a3616',z:'#ffe14a'},BPE=Object.assign({},BPH,{b:'#4a2e16',t:'#f2efe6',h:'#f8f6ee',w:'#3d2610',W:'#2a190b'}),BPT={b:'#2b2f6e',t:'#1d2050',h:'#3a3f8a',y:'#ffd23f',e:'#ffffff',w:'#3a2f8a',W:'#1a1450',z:'#ffe14a'};
const hawkFr=[0,1,2].map(p=>dual(birdRows(.75,p,{}),BPH)),eagleFr=[0,1,2].map(p=>dual(birdRows(1,p,{}),BPE)),tbirdFr=[0,1,2].map(p=>dual(birdRows(2.1,p,{crest:1,zig:1}),BPT));
const droneFr=[0,1].map(f=>{const g=G(20,11);g.rect(f?1:0,1,f?4:6,1,'r');g.rect(f?15:14,1,f?4:6,1,'r');g.line(2,2,17,2,'p');g.rect(5,3,10,4,'m');g.ell(10,7,2,1.6,'L');g.line(6,7,5,10,'p');g.line(14,7,15,10,'p');return dual(g.rows(),{r:'#d7dde4',p:'#4a525c',m:'#9aa3ad',L:'#ff3030'})});
const spiritFr=[0,1].map(f=>{const g=G(36,24);g.ell(18,13,16,8,'c').ell(10,9,7,6,'c').ell(22,7,8,7,'c').ell(29,12,6,5,'c');g.map((c,x,y)=>c==='c'&&y>16?'C':c);
  const e=f?'w':'e';g.rect(10,10,3,2,e).rect(22,10,3,2,e);g.line(9,8,13,9,'k');g.line(26,8,22,9,'k');g.line(14,16,22,16,'k');if(f){g.rect(15,15,6,3,'k');g.px(2,4,'y');g.px(33,5,'y');g.px(5,20,'y')}
  return dual(g.rows(),{c:'#4b4f6b',C:'#363a52',e:'#ffe14a',w:'#ffffff',k:'#111111',y:'#ffe14a'})});
const jetFr=dual(jetRows(0),{g:'#8f9aa6',n:'#3a4048',c:'#58d0ff',t:'#6d7884',w:'#7a8592',r:'#e0363c',k:'#2a2e36'}),bjetFr=dual(jetRows(1),{g:'#1d1f26',n:'#0f1014',c:'#58d0ff',t:'#2a2d36',w:'#262932',r:'#ffd23f',k:'#0f1014'});
const heliFr=[0,1].map(f=>dual(heliRows(f),{R:'#c9ced8',k:'#2a2d36',b:'#1d1f26',c:'#7fd0ff',y:'#ffd23f',D:'#3a3d48'}));
const bjetFrM=dual(unmir(jetRows(1),15,5,"FCB"),{g:'#1d1f26',n:'#0f1014',c:'#58d0ff',t:'#2a2d36',w:'#262932',r:'#ffd23f',k:'#0f1014'});
const agentS=spr(["..hh..",".hhhh.",".ssss.",".kkkk.",".ssss.","bbwwbb","bbbybb","bbbbbb"],{h:'#1a1a1a',s:'#f1c27d',k:'#0b0b0b',b:'#1d1f26',w:'#ffffff',y:'#ffd23f'});
function airshipRows(f,fcb){const g=G(100,60);g.ell(50,16,44,15,'e');if(!fcb)g.map((c,x,y)=>c==='e'&&((x>>3)+(y>>3))%2?'E':c);g.rect(8,14,88,3,fcb?'y':'r');if(fcb)g.text('FCB',41,4,'y');
  g.poly([[8,10],[0,2],[0,30],[8,22]],fcb?'y':'r');for(const x of[24,40,60,76])g.line(x,30,x+(x<50?2:-2),40,'k');
  g.poly([[14,40],[86,40],[80,54],[22,54]],'w');for(let y=44;y<54;y+=4)g.line(18,y,84,y,'W');g.rect(14,39,72,1,'W');for(const x of[28,44,60,72])g.rect(x,46,3,2,'c');
  g.rect(60,33,14,7,'w');g.rect(64,35,3,2,'c');g.line(88,44,96,40,'k');g.rect(90,34,6,4,fcb?'y':'k');g.px(92,35,'s');g.rect(f?5:7,42,f?6:2,8,'p');return g.rows()}
const AP={e:'#a0623a',E:'#c98a4b',r:'#c0392b',k:'#3a2a1a',w:'#8a5a2b',W:'#6b4320',c:'#111111',s:'#ffffff',p:'#c9ced8'},AB={e:'#22242c',y:'#ffd23f',r:'#ffd23f',k:'#111111',w:'#2a2d36',W:'#1a1c22',c:'#ff3a3a',s:'#ffffff',p:'#c9ced8'};
const shipFr=[0,1].map(f=>dual(airshipRows(f,0),AP)),fcbFr=[0,1].map(f=>dual(airshipRows(f,1),AB));
const fcbFrM=[0,1].map(f=>dual(unmir(airshipRows(f,1),41,4,"FCB"),AB));
const pirateS=spr([".rrrr..","rrrrrr.",".ssks..",".ssss..","..ss...",".wbwb..","swbwbs.",".wbwb..",".l.l..."],{r:'#d0202a',s:'#f1c27d',k:'#111111',w:'#ffffff',b:'#2a4fb0',l:'#3a2a1a'});
const ballS=spr([".kk.","kKkk","kkkk",".kk."],{k:'#3a3a44',K:'#8a8a99'}),pelS=spr(["rrrr"],{r:'#ff3a3a'}),bulS=spr(["yyyyy"],{y:'#ffe14a'}),dartS=spr(["fyyyyk"],{f:'#ff4fd8',y:'#e0e0e0',k:'#3a3a44'});
const netS=spr(["n.n.n.n","nnnnnnn","n.n.n.n","nnnnnnn","n.n.n.n"],{n:'#e8e8e8'}),orbFr=[0,1].map(f=>spr(f?[".y.","ywy",".y."]:["y.y.y",".yyy.","yywyy",".yyy.","y.y.y"],{y:'#ffe14a',w:'#ffffff'}));
const birdS=[spr(["bb...bb",".bb.bb.","...b..."],{b:'#f4f6fa'}),spr(["..bbb..",".b.b.b.","b.....b"],{b:'#f4f6fa'})];
const flyS=['#ff7ab8','#ffe14a','#7fd0ff','#ff9a3c'].map(a=>[spr(["a.a","aba","a.a"],{a,b:'#2a2a3a'}),spr([".a.","aba",".a."],{a,b:'#2a2a3a'})]);
const balloonS=[['#ff4d4d','#ffd23f'],['#4dd0ff','#ffffff'],['#9b5cff','#7dffb8']].map(([a,b])=>spr(balloonRows(),{a,b,k:'#3a2a1a',w:'#9b6a3c',s:'#f1c27d'}));
const kiteS=['#ff4d4d','#ffd23f','#4dd0ff','#ff7ab8'].map(a=>spr(["....a....","...aaa...","..aabaa..",".aaabaaa.","aaaabaaaa",".aaabaaa.","..aabaa..","...aaa...","....a...."],{a,b:'#ffffff'}));
const gliderS=spr(["....cccccccccccccc....","..ccddccddccddccddcc..",".c..................c.","..k................k..","....k............k....","......k........k......","........k....k........","..........pp..........","..........ss..........","..........bb..........","..........l.l........."],{c:'#ff7a1f',d:'#ffd23f',k:'#3a3f52',p:'#ff4d4d',s:'#f1c27d',b:'#2a4fb0',l:'#3a3f52'});
const planeFr=[0,1].map(f=>{const g=G(70,14);g.rect(0,3,36,7,'w');g.text('SKY COINS!',2,4,'r');g.line(36,6,42,6,'k');g.poly([[42,5],[60,4],[66,7],[60,10],[42,9]],'b');g.poly([[42,2],[46,2],[48,5],[43,5]],'b');g.rect(48,7,10,2,'y');g.ell(57,5,3,1.5,'c');g.rect(66,f?2:5,1,f?9:3,'p');return g.rows()});
const PLP={w:'#ffffff',r:'#e0363c',k:'#3a3f52',b:'#e0363c',y:'#ffd23f',c:'#7fd0ff',p:'#c9ced8'},planeS=planeFr.map(r=>[spr(r,PLP),spr(unmir(r,2,4,'SKY COINS!'),PLP)]);
const BLP={s:'#dfe4ea',f:'#2a4fb0',y:'#ffd23f',k:'#2a4fb0',c:'#7fd0ff'},blimpS=[spr(blimpRows(110,'SQUIDYEAR'),BLP),spr(unmir(blimpRows(110,'SQUIDYEAR'),41,15,'SQUIDYEAR'),BLP)];
const linerS=(()=>{const g=G(92,24);g.rect(6,8,74,9,'w');g.ell(80,12.5,10,4.5,'w');g.poly([[0,6],[8,8],[8,17],[3,14]],'w');g.poly([[1,0],[7,0],[16,8],[6,8]],'b');for(let x=14;x<77;x+=3)g.px(x,10,'k');g.rect(83,10,4,1,'k');g.rect(8,13,74,1,'b');g.poly([[36,15],[52,15],[44,22],[30,22]],'g');g.ell(44,19,4,2,'e');return spr(g.rows(),{w:'#f4f6fa',b:'#2a6fd6',k:'#2a3f66',g:'#9aa3ad',e:'#6d7884'})})();
const wballS=spr([".wwwww.","wwwwwww","wwwwwww","wwwwwww",".wwwww.","..www..","...k...","...k...","...k...","..ooo..","..ooo.."],{w:'#f4f6fa',k:'#3a3f52',o:'#ff9a3c'});
const satS=(()=>{const g=G(62,22);g.rect(0,8,22,7,'p');g.rect(40,8,22,7,'p');for(let x=0;x<62;x+=4)g.rect(x,8,1,7,'P');g.rect(22,11,18,1,'k');g.rect(24,4,14,14,'g');g.map((c,x,y)=>c==='g'&&(x*7+y*3)%5===0?'G':c);g.ell(31,3,6,2,'w');g.line(31,3,31,0,'k');return spr(g.rows(),{p:'#2a4fb0',P:'#7fd0ff',k:'#9aa3ad',g:'#ffc93c',G:'#d99a10',w:'#f4f6fa'})})();
const helmetS=(()=>{const g=G(26,22);g.ell(13,11,13,11,'r');g.ell(13,11,10.5,8.5,'.');g.px(7,5,'h');g.px(8,4,'h');g.px(6,6,'h');g.rect(3,19,20,3,'r');return spr(g.rows(),{r:'#f4f6fa',h:'#ffffff'})})();
// clouds: [biome][size] for mid/far parallax
const BIO=['sea','king','storm','jet','nacre'],SKYREF=['#8fd8ff','#b9b4ff','#4a4f74','#3f7fe0','#16297a'];
const bgC=BIO.map((b,i)=>[46,70,104].map((w,k)=>{const r=cloudRows(w,500+i*9+k,b==='jet'||b==='nacre');return{mid:spr(r.rows,CP[b],mixA(OL,SKYREF[i],.25)),far:spr(r.rows,tint(CP[b],SKYREF[i],.45),mixA(OL,SKYREF[i],.6)),lit:b==='storm'?spr(r.rows,CP.lit,'#8088b8'):null}}));
const farIsl=[0,1,2].map(i=>{const r=island(80+i*40,40+i,i,0);return shadow(r.c,'#4f86bf')});
// ---------- world ----------
const PL=[],LM=[],COINS=[],GROUPS=[],HOOPS=[],E=[],AMB=[],DECO=[];
function addCloud(x,h,w,pal,seed){const r=cloudRows(w,seed),c=spr(r.rows,CP[pal]);const p={x,y:yOf(h),w,c,ox:0,oy:-r.top};PL.push(p);DECO.push(p);return p}
function addSprite(c,x,y,platTop,pw){const d={x,y,c,ox:0,oy:0};DECO.push(d);if(platTop!=null)PL.push({x:x+(c.width-pw)/2,y:y+platTop,w:pw});return d}
function lm(name,desc,x,y,r){LM.push({name,desc,x,y,r:r||260})}
// sea islands
for(let i=0;i<12;i++){const x=900+i*950+rnd(-200,200),light=i===1,isl=island(light?130:rnd(90,170)|0,10+i,light?1:(1+(i%3)),light);const w=isl.c.width;
  const d=addSprite(isl.c,x,SEA+4-isl.c.height,isl.top,w*.6);d.isl=1;for(let k=0;k<3;k++)AMB.push({k:'fly',x:x+w/2,y:SEA-20,hx:x+w/2,hy:SEA-24,ph:rnd(0,6),c:(i+k)%4});
  if(i===3||i===7)for(let k=0;k<(i===3?7:2);k++)AMB.push({k:'kite',ax:x+w*.3+k*12,ay:SEA-12,len:rnd(120,300),ph:rnd(0,6),c:k%4});}
// floating sky islands: little grassy islands with rocky roots, hanging in the air
{const fi=(x,h,w,seed)=>{const isl=island(w,seed,seed%2?1:0,0),c0=isl.c,ch=Math.round(w*.45),c=document.createElement('canvas');c.width=c0.width;c.height=c0.height-8+ch;const g=c.getContext('2d'),cx=c.width/2,top=c0.height-12;
  for(let y=0;y<ch;y++){const hw=Math.max(1,(c.width/2-8)*(1-y/ch)**1.3+Math.sin(y*.7+seed)*2);g.fillStyle='#000';g.fillRect(Math.round(cx-hw-2),top+y,Math.round(hw*2+4),1);g.fillStyle=y%5<2?'#7a5232':'#8f6440';g.fillRect(Math.round(cx-hw),top+y,Math.round(hw*2),1);g.fillStyle='#5e3c22';g.fillRect(Math.round(cx+hw*.3),top+y,Math.round(hw*.7),1)}
  g.fillStyle='#000';g.fillRect(cx-1,top+ch-2,3,4);g.drawImage(c0,0,0);addSprite(c,x,yOf(h)-isl.top,isl.top,w*.6)};
 fi(8200,1150,120,21);fi(8460,1380,90,22);fi(8720,1200,140,23);fi(9000,1460,100,24);
 lm('Sky Islands','Little grassy islands floating with their roots in the air. Nobody knows what holds them up. Nobody asks.',8600,yOf(1300),320)}
lm('Lighthouse Isle','A candy-striped lighthouse keeps watch over the islands. The keeper waves at flying squids.',900+950+65,SEA-60,220);
lm('Kite Festival','Kites of every colour dance on their strings above the island. Try not to get tangled.',900+3*950+80,SEA-180,320);
// floating meadow islands (seaside upper)
for(let i=0;i<11;i++){const f=floatIsle(rnd(90,170)|0,200+i,i%2===0),x=rnd(400,WW-400),h=rnd(650,1350);addSprite(f.c,x,yOf(h),f.top,f.c.width*.85);for(let k=0;k<3;k++)AMB.push({k:'fly',x:x+f.c.width/2,y:yOf(h)-6,hx:x+f.c.width/2,hy:yOf(h)-10,ph:rnd(0,6),c:k});}
{const f=floatIsle(220,999,1),x=5200,y=yOf(1150);addSprite(f.c,x,y,f.top,190);for(let k=0;k<8;k++)AMB.push({k:'fly',x:x+110,y:y-8,hx:x+110,hy:y-14,ph:k,c:k%4});lm('Butterfly Meadow','A floating meadow drifting above the sea, full of flowers and butterflies.',x+110,y,260)}
// cloud kingdom
for(let i=0;i<42;i++)addCloud(rnd(200,WW-400),rnd(1500,2850),rnd(110,320)|0,'king',300+i);
for(let i=0;i<26;i++)addCloud(rnd(200,WW-400),rnd(2950,4250),rnd(100,260)|0,'storm',400+i);
for(let i=0;i<10;i++)addCloud(rnd(200,WW-400),rnd(4500,5800),rnd(90,180)|0,'jet',450+i);
// castle
{const g=G(240,150);g.rect(40,70,160,50,'s');for(let x=40;x<200;x+=8)g.rect(x,66,4,4,'s');g.rect(30,40,24,80,'s');g.rect(186,40,24,80,'s');g.rect(95,25,50,50,'s');
  g.poly([[26,40],[42,6],[58,40]],'r');g.poly([[182,40],[198,6],[214,40]],'r');g.poly([[90,25],[120,-6],[150,25]],'r');g.map((c,x,y)=>c==='s'&&(y%6===0||(x+(Math.floor(y/6)%2)*4)%8===0)?'S':c);
  g.rect(100,85,40,40,'.');g.ell(120,85,20,14,'.');for(const[x,y]of[[38,60],[194,60],[110,40],[126,40],[60,85],[176,85]]){g.rect(x,y,5,8,'k');g.ell(x+2.5,y,2.5,2,'k')}
  for(const x of[42,198]){g.line(x,6,x,-2,'k');g.poly([[x,-2],[x+8,1],[x,3]],'f')}
  const c=spr(g.rows(),{s:'#f3eefe',S:'#d6cdf0',r:'#ff7eb6',k:'#3b2d5c',f:'#ff4d6d'}),cl=addCloud(4100,2200,320,'king',777);addSprite(c,cl.x+40,cl.y-118,66,150);lm('Cloud Castle','A castle carved from cloud-stone. The gate is wide open, fly right through the great hall.',cl.x+160,cl.y-60,280);
  for(let k=0;k<9;k++)COINS.push(mkCoin(cl.x+110+k*12,cl.y-30,1,-1))}
// rainbow
{const R=178,g=G(360,182),cols='roygbiv';for(let y=0;y<182;y++)for(let x=0;x<360;x++){const d=Math.hypot(x+.5-180,y-181);const b=Math.floor((R-d)/5);if(b>=0&&b<7)g.g[y][x]=cols[b]}
  const c=spr(g.rows(),{r:'#ff4d4d',o:'#ff9a3c',y:'#ffe14a',g:'#5fd35a',b:'#4dbbff',i:'#5a6bff',v:'#b05cff'}),x=6000,h=1950;addSprite(c,x,yOf(h)-150);addCloud(x-60,h-40,150,'king',901);addCloud(x+270,h-40,150,'king',902);
  lm('Rainbow Bridge','A real rainbow you can fly under. Legend says the coins at its top are worth double.',x+180,yOf(h)-120,300);
  for(let k=0;k<14;k++){const a=Math.PI*(k+.5)/14;COINS.push(mkCoin(x+180-Math.cos(a)*150,yOf(h)-150+180-Math.sin(a)*150,2,-1))}}
// crashed balloon
{const g=G(130,70);g.poly([[0,62],[10,30],[40,14],[70,20],[86,36],[80,50],[60,62],[30,66]],'e');g.map((c,x,y)=>c==='e'&&((x+(y>>1))>>3)%2?'E':c);g.ell(30,40,5,4,'p');
  for(const[a,b]of[[80,50],[60,62],[86,36]])g.line(a,b,92,50,'k');g.poly([[90,46],[110,40],[116,58],[96,64]],'w');g.map((c,x,y)=>c==='w'&&(x+y)%4===0?'W':c);g.rect(118,58,5,4,'n');g.rect(104,64,5,4,'n');
  const c=spr(g.rows(),{e:'#ff4d4d',E:'#ffd23f',p:'#7fd0ff',k:'#3a2a1a',w:'#b07a3c',W:'#8a5a2b',n:'#c9a77a'}),cl=addCloud(8200,2100,240,'king',903);addSprite(c,cl.x+50,cl.y-62);lm('Crashed Hot-Air Balloon','Someone flew too close to the storm. The basket is still full of picnic snacks.',cl.x+120,cl.y-30,240)}
// floating temple
{const g=G(180,170);g.poly([[10,90],[170,90],[120,140],[95,168],[70,140]],'r');g.map((c,x,y)=>c==='r'&&y<95?'m':c==='r'&&(x+y*3)%11===0?'R':c);g.rect(20,80,140,10,'M');
  for(let i=0;i<6;i++){g.rect(28+i*24,38,10,42,'w');g.rect(32+i*24,40,1,38,'W')}g.rect(20,30,140,8,'M');g.poly([[16,30],[90,4],[164,30]],'g');g.poly([[40,27],[90,10],[140,27]],'w');g.ell(90,60,7,7,'o');g.ell(90,60,3,3,'O');
  const c=spr(g.rows(),{r:'#8d8a92',R:'#6d6a72',m:'#5fd35a',M:'#e8e4f0',w:'#fbf8ff',W:'#d6d0e6',g:'#ffd23f',o:'#5ff2ff',O:'#ffffff'}),x=10200,y=yOf(2500);addSprite(c,x,y,80,140);
  lm('Floating Temple','An ancient sky temple. Its glowing orb hums with the voices of long-gone cloud monks.',x+90,y+60,260);COINS.push(mkCoin(x+90,y+60,2,1))}
// eye of the storm
{const g=G(260,260);for(let y=0;y<260;y++)for(let x=0;x<260;x++){const dx=x-130,dy=y-130,d=Math.hypot(dx,dy);if(d>78&&d<128){const a=Math.atan2(dy,dx);g.g[y][x]=((a*3+d*.09)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)<1.6?'b':'a'}}
  const x=9000,y=yOf(3700);addSprite(spr(g.rows(),CP.storm),x,y);lm('Eye of the Storm','A calm, silent circle in the middle of the storm. Something shiny floats at its centre.',x+130,y+130,200);COINS.push(mkCoin(x+130,y+130,2,1));E.EYE={x:x+130,y:y+130}}
// thunderbird nest
{const g=G(180,64);g.ell(90,42,88,22,'t');g.ell(90,30,70,14,'.');g.map((c,x,y)=>c==='t'&&(x*3+y*5)%7<2?'T':c);g.ell(70,26,10,13,'e');g.ell(92,24,11,14,'e');g.ell(113,27,10,13,'e');g.line(66,20,72,26,'z');g.line(72,26,68,32,'z');g.line(90,16,96,24,'z');g.line(96,24,90,30,'z');
  const cl=addCloud(2600,4330,380,'anvil',904),c=spr(g.rows(),{t:'#8a5a2b',T:'#5a3616',e:'#bfe7ff',z:'#ffd23f'});addSprite(c,cl.x+100,cl.y-50,22,150);lm('Thunderbird Nest','A nest the size of a house on top of the anvil cloud. Those eggs crackle with electricity. Its owner is nearby...',cl.x+190,cl.y-30,300)}
// weather station
{const g=G(110,70);g.rect(10,48,90,5,'m');g.line(20,53,16,68,'m');g.line(90,53,94,68,'m');g.rect(20,30,30,18,'w');g.rect(26,35,6,5,'k');g.rect(38,36,6,12,'k');g.ell(75,40,12,10,'d');g.rect(63,40,24,8,'d');g.line(35,30,35,6,'k');g.rect(34,4,3,3,'r');
  g.poly([[52,30],[62,24],[62,30]],'b');g.line(95,48,95,26,'k');g.rect(96,26,10,4,'o');g.rect(99,26,2,4,'w');const c=spr(g.rows(),{m:'#9aa3ad',w:'#e8ecf2',k:'#3a3f52',d:'#ffffff',r:'#ff3030',b:'#2a4fb0',o:'#ff9a3c'}),x=7400,y=yOf(5000);addSprite(c,x,y,48,90);addCloud(x-20,5000-64,150,'jet',905);
  lm('Lost Weather Station','A research station that blew up here in a storm. The anemometer is still spinning. Very, very fast.',x+55,y+30,240)}
// stratos capsule
{const g=G(90,170);for(let y=0;y<120;y++){const w=Math.sin(Math.PI*(y/120)**.7)*40;g.rect(45-w,y,w*2,1,'e')}g.map((c,x)=>c==='e'&&x%9===0?'E':c);for(const x of[20,45,70])g.line(x,118,45,140,'k');
  g.ell(45,152,15,13,'c');g.rect(30,150,30,3,'o');g.ell(45,146,5,4,'g');g.rect(58,160,16,2,'m');const c=spr(g.rows(),{e:'#f4f6ff',E:'#d9def0',k:'#8a8fa0',c:'#e9eef5',o:'#ff7a1f',g:'#3a6fd6',m:'#9aa3ad'}),x=4800,y=yOf(6600);addSprite(c,x,y,160,40);
  PL.push({x:x+31,y:y+139,w:28});lm('Stratos Capsule','A record-breaking jump capsule hanging from a balloon 30 km up. Step out onto the ledge... if you dare.',x+45,y+140,240)}
{const x=9500,y=yOf(7400);const d=addSprite(satS,x,y);d.sat=1;lm('Derelict Satellite','An old satellite that fell out of orbit and got stuck up here. It still beeps sometimes.',x+31,y+11,200)}
// coins
function mkCoin(x,y,tier,big){return{x,y,hx:x,hy:y,t:tier,big:big>0,v:TV[tier]*(big>0?20:1),taken:0,back:0,ph:MR()*4,g:null}}
for(let L=0;L<5;L++){const h0=LB[L]+60,h1=LB[L+1]-40;
  for(let i=0;i<80;i++){const kind=rr(),x=rnd(150,WW-150),h=rnd(h0,h1),y=yOf(h),grp={n:0,got:0,done:0};let pts=[];
    if(kind<.45){const n=6+(rr()*6|0),dx=rnd(14,20),amp=rnd(0,30),ph=rnd(0,6);for(let k=0;k<n;k++)pts.push([x+k*dx,y+Math.sin(k*.6+ph)*amp])}
    else if(kind<.75){const n=10+(rr()*5|0),R=rnd(28,44);for(let k=0;k<n;k++){const a=k/n*Math.PI*2;pts.push([x+Math.cos(a)*R,y+Math.sin(a)*R])}grp.ring=1}
    else for(let k=0;k<7;k++)pts.push([x+[0,-12,12,0,-24,24,0][k],y+[-12,0,0,12,0,0,0][k]]);
    for(const[a,b]of pts){if(b>SEA-20)continue;const c=mkCoin(a,b,L,0);c.g=grp;grp.n++;COINS.push(c)}GROUPS.push(grp)}
  for(let i=0;i<6;i++)COINS.push(mkCoin(rnd(300,WW-300),yOf(rnd(h0,h1)),L,1));
  for(let i=0;i<8;i++)HOOPS.push({x:rnd(300,WW-300),y:yOf(rnd(h0+40,h1)),L,cd:0})}
for(const p of PL)if(p.w>60)for(let k=0;k<Math.min(8,p.w/24|0);k++)COINS.push(mkCoin(p.x+p.w/2+(k-Math.min(8,p.w/24|0)/2)*14,p.y-14,layerOf(p.y),0));
// jet stream bands
const BANDS0=[4650,4950,5300,5650].map((h,i)=>({y:yOf(h),h:110,v:(i%2?-1:1)*4.2,off:i===3}));
for(const b of BANDS0)for(let i=0;i<6;i++){const x=rnd(300,WW-600);if(!b.off)for(let k=0;k<10;k++)COINS.push(mkCoin(x+k*22,b.y+b.h/2,3,0))}
const BANDS=BANDS0.filter(b=>!b.off);
// enemies
const mk=(k,x,y,o)=>{const e=Object.assign({k,x,y,hx:x,hy:y,vx:0,vy:0,cd:0,alert:0,conf:0,chase:0,eng:0,noticed:0,ph:MR()*6,mode:0,mt:60,gun:60,dir:1,anim:0},o||{});E.push(e);return e};
const inL=(L,a,b)=>yOf(rnd(LB[L]+(a||80),LB[L+1]-(b||80)));
for(let i=0;i<16;i++){const x=rnd(1400,WW-300),y=yOf(rnd(150,2400));for(let k=0;k<4;k++)mk('gull',x+k*14,y,{fx:x,fy:y})}
for(let i=0;i<8;i++)mk('hawk',rnd(600,WW-300),yOf(rnd(600,2000)));for(let i=0;i<12;i++)mk('eagle',rnd(300,WW-300),yOf(rnd(1700,4000)));
for(const[x,h]of[[5200,3000],[5550,3150],[5900,2980],[2000,2500],[9800,3400]])mk('ship',x,yOf(h),{big:1});
for(let i=0;i<16;i++)mk('spirit',rnd(300,WW-300),inL(2));for(let i=0;i<8;i++)mk('drone',rnd(300,WW-300),inL(2));for(let i=0;i<10;i++)mk('drone',rnd(300,WW-300),inL(3));for(let i=0;i<6;i++)mk('drone',rnd(300,WW-300),inL(4));
for(let i=0;i<6;i++)mk('jet',rnd(1000,WW-1000),inL(3,150,150),{vx:5});for(let i=0;i<6;i++)mk('jet',rnd(1000,WW-1000),inL(4,150,300),{vx:-5});
mk('tbird',2790,yOf(4600),{big:1});mk('tbird',8000,yOf(7000),{big:1,elder:1});const CMD=mk('fcb',9000,yOf(2700),{big:1,fcb:1});
lm('Sky Pirate Fleet','Three patched airships flying the skull and crossbones. Their cannons are loaded with... more cannonballs.',5550,yOf(3050),420);
// ambient
for(let i=0;i<14;i++){const x=rnd(0,WW),y=yOf(rnd(150,2600));for(let k=0;k<5;k++)AMB.push({k:'bird',x:x+k*10,y:y+(k%2)*6,vx:1.1,vy:0,ph:k})}
for(let i=0;i<3;i++)AMB.push({k:'plane',x:rnd(0,WW),y:yOf(rnd(400,1300)),vx:i%2?-2.2:2.2});
for(let i=0;i<2;i++)AMB.push({k:'blimp',x:rnd(0,WW),y:yOf(rnd(900,1300)),vx:i?-.5:.5});
for(let i=0;i<9;i++)AMB.push({k:'balloon',x:rnd(0,WW),y:yOf(rnd(500,2600)),vx:rnd(-.3,.3),c:i%3,ph:rnd(0,6)});
for(let i=0;i<5;i++)AMB.push({k:'glider',x:rnd(0,WW),y:yOf(rnd(300,1200)),vx:rnd(.6,1)*(i%2?-1:1)});
for(const b of BANDS0){const x=rnd(0,WW);if(!b.off)AMB.push({k:'liner',x,y:b.y+30,vx:b.v*.8,trail:[]})}
for(let i=0;i<7;i++)AMB.push({k:'wball',x:rnd(0,WW),y:yOf(rnd(5900,7700)),vx:0});
// ---------- extras: story props, easter eggs, background traffic ----------
const PP={w:'#f4f6fa',f:'#c9ced8',b:'#8a9bb5',k:'#2a3f66',g:'#9aa3ad',e:'#6d7884'};
const sullyS=(()=>{const g=G(98,28);g.rect(8,8,76,9,'w');g.ell(84,12.5,10,4.5,'w');g.poly([[1,0],[8,0],[18,8],[7,8]],'f');g.rect(2,9,10,2,'f');for(let x=16;x<78;x+=3)g.px(x,10,'k');g.rect(86,10,5,1,'k');g.rect(8,14,76,1,'b');g.poly([[34,15],[54,15],[46,21],[28,21]],'g');g.ell(37,22,6,2.5,'e');g.ell(51,24,6,2.5,'e');g.rect(31,21,2,2,'k');g.rect(45,23,2,2,'k');return spr(g.rows(),PP)})();
const gooseS=[["...bb......","....bb.....","tbbbbbbbkkw"],["tbbbbbbbkkw","....bb.....","...bb......"]].map(r=>spr(r,{b:'#8a6a4a',t:'#2a2a2a',k:'#1a1a1a',w:'#ffffff'}));
const jsuitS=spr([".....hhh......","....hhhvv.....","....hhhvv.....",".....ss.......","..EE.bbbb.....","..EEbbbbbb....","..EEbbbbbbb...","..EEbbbb.ab...","..EE.bbb.ab...","..nn.bbb.ee...",".....b.b.ee...",".....b.b.nn...",".....k.k......"],{h:'#f4f6fa',v:'#3ad0ff',s:'#f1c27d',b:'#4a525c',a:'#4a525c',E:'#c9ced8',e:'#c9ced8',n:'#3a3f52',k:'#1a1a1a'});
const capeS=[["cc..............",".cccc......hhh..","..cccccc..hsss..","....ccccggggsy..","bbggggggggggggss","bbgggg.ggg......"],["................","...........hhh..","..........hsss..","....ccccggggsy..","bbggggggggggggss","bbggccccggg.....","...cccccc.......",".cccc..........."]].map(r=>spr(r,{c:'#9b5cff',g:'#5fd35a',b:'#ff9a3c',h:'#5a3616',s:'#f1c27d',y:'#ffe14a'}));
const wrightS=(()=>{const g=G(42,13);g.rect(6,1,28,1,'w');g.rect(6,8,28,1,'w');for(const x of[7,13,19,25,31])g.line(x,2,x,7,'k');g.rect(36,3,6,1,'w');g.rect(36,6,6,1,'w');g.line(34,5,36,5,'k');g.rect(0,2,2,6,'w');g.line(2,5,6,5,'k');g.rect(18,7,4,1,'p');return spr(g.rows(),{w:'#f3e8c9',k:'#7a4f2a',p:'#3a3f52'})})();
const paperS=['#ffffff','#ffd9f2','#fff5c9'].map(w=>spr(["w.......","ww......","wwwwwww.",".ffwwwwww","..ff...."],{w,f:'#cfd6e6'}));
const diverS=['#ff4d4d','#ffd23f','#4dd0ff','#5fd35a'].map(a=>spr(["a.....a",".a.h.a.","..bbb..","..bbb..",".a.b.a.","a.....a"],{a,b:a,h:'#f1c27d'}));
const pilotS=[0,1].map(f=>{const g=G(34,18);g.ell(16,10,14,3.5,'t');g.rect(10,4,12,2,'W');g.rect(10,13,12,2,'W');g.line(12,6,12,12,'k');g.line(20,6,20,12,'k');g.poly([[1,5],[5,5],[7,9],[2,9]],'t');g.ell(15,6,3,2.5,'p');g.px(16,6,'e');g.ell(8,10,2,2,'y');g.rect(31,f?4:8,1,f?12:4,'k');return spr(g.rows(),{t:'#2fd6c4',W:'#ffffff',k:'#3a3f52',p:'#ff7ab8',e:'#111111',y:'#ffd23f'})});
const scoutS=spr(["..hhhh..",".hhhhhh.",".pwkpwk.",".pppppp.","..pppp..",".p.pp.p.","p..p..p."],{h:'#2fd6c4',p:'#ff9a3c',w:'#ffffff',k:'#111111'});
const bpS=spr(["rbbbbbbbbr","rwwbwbwwbr","rbwbbbwbwr","rbbbbbbbbr"],{b:'#2a6fd6',w:'#cfe9ff',r:'#f4f6fa'});
const stnS=(()=>{const g=G(90,95);g.ell(45,30,40,30,'a');g.map((c,x)=>c==='a'&&Math.floor(x/8)%2?'b':c);g.line(12,46,26,84,'k');g.line(78,46,64,84,'k');g.line(45,60,45,70,'k');g.rect(28,70,34,20,'w');g.rect(33,75,6,5,'c');g.rect(51,75,6,5,'c');g.rect(20,90,50,4,'m');for(let x=20;x<71;x+=6)g.rect(x,86,1,4,'m');g.line(62,70,62,62,'k');g.ell(64,61,3,2,'w');g.line(28,70,28,58,'k');g.poly([[28,58],[37,61],[28,64]],'f');return spr(g.rows(),{a:'#2fd6c4',b:'#ffffff',k:'#3a3f52',w:'#e8ecf2',c:'#7fe8ff',m:'#9aa3ad',f:'#ffd23f'})})();
const suitS=(()=>{const g=G(24,27),cx=11.5,cy=8.5;for(let y=0;y<19;y++)for(let x=0;x<24;x++){const d=Math.hypot(x-cx,y-cy),a=Math.atan2(y-cy,x-cx);if(d>=8.4&&d<9.4)g.px(x,y,'r');else if(d>=7.4&&d<8.4&&a>-2.7&&a<-1.7)g.px(x,y,'h')}g.px(16,3,'h');g.px(17,4,'h');
  g.rect(2,13,2,7,'p');g.rect(2,13,2,1,'P');g.line(3,12,4,10,'m');g.rect(4,16,16,2,'m');g.rect(4,16,16,1,'M');g.rect(10,17,2,1,'o');
  g.rect(4,18,16,4,'w');g.rect(4,19,16,1,'o');g.rect(9,19,6,3,'b');g.px(10,20,'t');g.px(11,20,'t');g.px(13,20,'o');g.px(12,20,'y');
  for(const x of[4,8,14,18]){g.rect(x,22,2,2,'w');g.rect(x,24,2,1,'t')}
  return spr(g.rows(),{r:'#9fdcff',h:'#ffffff',p:'#8a93a6',P:'#c4ccd8',m:'#6c7686',M:'#b8c2d0',w:'#f4f6fa',o:'#ff7a1f',b:'#c4ccd8',t:'#2fd6c4',y:'#ffd23f'})})();
const STN={x:6600,y:yOf(6250)},SCOUT={x:4260,y:yOf(2200)-60},PILOT={x:2200,y:yOf(420),cx:2200,cy:yOf(420),a:0,f:1};
addSprite(stnS,STN.x,STN.y,90,50);lm('SSF Sky Station',"The Squid Space Force's high-altitude balloon base. Elder Calamaro's tea is always on.",STN.x+45,STN.y+60,200);
const XT={sully:{x:3400,y:yOf(1150),vx:-.9},js:{x:3600,y:yOf(1750),hx:3600,hy:yOf(1750),vx:0,vy:0,f:1},cape:{x:6800,y:yOf(2450),a:0,f:1,sayT:0},wright:{x:1800,y:yOf(650)},div:{x:7200,y:yOf(3300),a:0},pc:{x:5000,y:yOf(1350)},paper:[]};
for(let i=0;i<10;i++)XT.paper.push({ox:(i%4)*16-(i>>2)*10,oy:(i>>2)*12+(i%4)*3,c:i%3,dx:0,dy:0});
// background traffic: pre-rendered silhouettes per biome x depth
const SIL={},silB=(n,w,h,f)=>{const g=G(w,h);f(g);SIL[n]=BIO.map((b,i)=>[.42,.24].map(t=>shadow(spr(g.rows(),{a:'#000000'}),mixA(SKYREF[i],'#0b0a10',t))))};
silB('prop',16,7,g=>{g.rect(2,2,12,3,'a');g.rect(0,0,2,4,'a');g.rect(6,5,5,1,'a');g.rect(15,1,1,5,'a')});
silB('liner',33,9,g=>{g.rect(3,3,26,3,'a');g.ell(29,4.5,3,1.6,'a');g.poly([[0,0],[3,0],[7,3],[3,3]],'a');g.rect(12,6,8,1,'a');g.rect(15,7,3,1,'a')});
silB('glider',24,6,g=>{g.rect(2,4,20,1,'a');g.rect(6,3,12,1,'a');g.rect(1,1,2,3,'a');g.px(22,4,'a')});
silB('jet',12,6,g=>{g.rect(0,2,10,2,'a');g.poly([[0,0],[2,0],[3,2],[0,2]],'a');g.px(10,3,'a');g.rect(3,4,4,1,'a')});
silB('blimp',27,12,g=>{g.ell(14,4.5,12,4.5,'a');g.rect(0,1,2,7,'a');g.rect(11,9,5,2,'a')});
silB('heli',16,10,g=>{g.ell(9,5,5,3,'a');g.rect(0,4,5,1,'a');g.rect(3,0,12,1,'a');g.line(9,1,9,2,'a');g.rect(5,9,9,1,'a')});
for(const f of[0,1])silB('flock'+f,22,18,g=>{for(const[x,y]of[[18,6],[13,3],[8,0],[13,9],[8,12],[3,15]]){if(f){g.px(x,y+1,'a');g.px(x+1,y,'a');g.px(x+2,y+1,'a')}else{g.px(x,y,'a');g.px(x+1,y+1,'a');g.px(x+2,y,'a')}}});
const BGI=[];{const r=mul(4242),KB=[['flock','flock','prop','glider','heli','blimp','prop'],['flock','prop','liner','glider','heli','jets','flock'],['liner','jets','heli'],['liner','liner','jets'],['jets','liner']],SP={flock:.5,prop:1.2,glider:.5,heli:.7,blimp:.25,liner:1.6,jets:3};
  for(let i=0;i<84;i++){const h=150+r()*6300,bi=h<1400?0:h<2900?1:h<4400?2:h<5900?3:4,ks=KB[bi],k=ks[Math.floor(r()*ks.length)],d=r()<.55?1:0;BGI.push({k,d,bi,p:d?.12:.25,y:yOf(h),x:r()*2600,v:SP[k]*(r()<.5?-1:1)*(d?.5:1)*(.8+r()*.4),ph:r()*6})}}
// ---------- state ----------
const P={x:START_X,y:SEA-40,vx:0,vy:0,face:1,hp:10,inv:0,en:1,dash:0,dx:0,dy:0,boost:0,ground:null,flapCD:0,wingT:99,net:0,dead:0,trail:[],camo:0,camoCD:0,hitCD:0,hitT:0,dg:0};
const INK=[];let inkCD=0;
const PRT=[],FT=[],PR=[],BOLTS=[],STR=[],disc=new Set(),radioDone=new Set();
let camX=START_X,camY=SEA-100,shake=0,flash=0,fr=0,gust={t:0,d:1,cd:300},strikeCD=200,CUT=null,dirty=0,lastInk=-1,lastHP=-1,thinT=0,alertT=0,spawnCD=600,heroRef=null;
const comp=new Map();
const discover=(t,d)=>{const M=window.SKYMORE;if(M&&M.ren){const r=M.ren(t,d);t=r[0];d=r[1]}if(disc.has(t))return;disc.add(t);api.discover(t,d)};
{const M=window.SKYMORE;if(M&&M.init)try{M.init({api,get P(){return P},get camX(){return camX},set camX(v){camX=v},get camY(){return camY},set camY(v){camY=v},get fr(){return fr},get CUT(){return CUT},SEA,WW,WH,LB,yOf,layerOf,discover,disc,hurt,floatT,part,sparkle,G,spr,mul,cloudRows,floatIsle,CP,E,AMB,DECO,PL,BANDS,LM,COINS,mk})}catch(e){console.error(e)}}

const T=()=>api.T,diffOf=y=>1+layerOf(y)*.13;
function sfx(n){const t=api.tone,z=api.noise;({flap:()=>{z(.06,.03,900)},coin:()=>{t(1046,.06,'square',.04);t(1568,.08,'square',.035,0,.05)},big:()=>{[784,988,1175,1568].forEach((f,i)=>t(f,.1,'square',.05,0,i*.06))},
  hurt:()=>{t(160,.18,'square',.09,.5);z(.12,.07,600)},alert:()=>{if(T()-alertT<1.2)return;alertT=T();t(196,.16,'square',.07);t(185,.28,'square',.07,0,.17);z(.1,.05,300,.02)},dash:()=>{z(.18,.07,1800);t(520,.12,'sawtooth',.04,1.6)},
  splash:()=>{z(.3,.08,700)},boom:()=>{z(.35,.1,160)},zap:()=>{z(.25,.09,2600);t(90,.3,'sawtooth',.05,.3)},thunder:()=>{z(.9,.12,110,.15)},screech:()=>{t(1400,.5,'sawtooth',.06,.4)},stun:()=>{t(880,.08,'triangle',.05,.5);t(660,.1,'triangle',.05,.5,.08)},shoot:()=>{t(900,.06,'square',.03,.4)}})[n]()}
function part(x,y,vx,vy,l,c,s,g){if(PRT.length<500)PRT.push({x,y,vx,vy,l,ml:l,c,s:s||1,g:g||0})}
function sparkle(x,y,c,n){for(let i=0;i<n;i++){const a=MR()*6.28,v=mr(.6,2.4);part(x,y,Math.cos(a)*v,Math.sin(a)*v,mr(14,28),i%3?c:'#ffffff',MR()<.3?2:1)}}
function floatT(x,y,txt,col){FT.push({x,y,c:textC(txt,col||'#ffe14a'),l:55})}
function say(e,txt){if(e.sayT>0)return;e.sayC=textC(txt,'#ffe14a');e.sayT=100}
function splash(x){for(let i=0;i<22;i++)part(x+mr(-8,8),SEA-2,mr(-2,2),mr(-4.5,-1.5),mr(25,45),i%3?'#7fd0ff':'#ffffff',2,.18);sfx('splash')}
function hurt(n,fx,fy,cause){if(typeof api.peaceful==='function'&&api.peaceful())return false;if(P.dead||CUT||P.inv>0||P.dash>0)return false;if(api.shieldBlock&&api.shieldBlock()){P.inv=45;return false}lastHurtFr=fr;P.hp-=n;P.inv=70;const d=Math.hypot(P.x-fx,P.y-fy)||1;P.vx+=(P.x-fx)/d*4.5;P.vy+=(P.y-fy)/d*3.5;shake=8;flash=3;sfx('hurt');
  for(let i=0;i<6;i++)part(P.x,P.y,mr(-2,2),mr(-2,1),40,'#ffffff',2,.05);api.setHP(Math.max(0,P.hp),maxHP());if(P.hp<=0){P.dead=1;api.die(cause)}return true}
const rodDmg=n=>S().rod?Math.max(1,Math.ceil(n/2)):n;
function resetPlayer(){Object.assign(P,{x:START_X,y:SEA-40,vx:0,vy:-5,hp:maxHP(),inv:90,en:1,dash:0,boost:0,ground:null,net:0,dead:0,trail:[],camo:0,camoCD:0,hitCD:0,hitT:0});PR.length=0;STR.length=0;camX=P.x;camY=P.y;
  for(const e of E){if(e.dyn)e.gone=1;e.x=e.hx;e.y=e.hy;e.chase=e.eng=e.noticed=e.alert=0;e.cd=60}api.setHP(maxHP(),maxHP());api.setInk(1)}
function heat(){return clamp(api.save.skyCoins/SUIT_COST,0,1)}
// ---------- enemy behaviour ----------
const ET={gull:{r:8,notice:130,cause:'Pecked into calamari by an angry seagull flock.',disc:['Angry Seagulls','They want your snacks. You ARE the snack.']},
 hawk:{r:10,notice:190,cause:'A hawk mistook you for a flying snack.',disc:['Hawks','They circle high, then dive like missiles.']},
 eagle:{r:13,notice:210,cause:'Snatched by an eagle. Majestic, but deadly.',disc:['Eagles','Bigger, faster divers. Ink-dash through them to stun.']},
 ship:{r:40,notice:360,cause:'Blasted out of the sky by sky pirates. Arrr.',disc:['Sky Pirates','Airship gunners lob cannonballs. Their decks make handy landing spots.']},
 drone:{r:9,notice:220,cause:'Zapped by a rogue drone.',disc:['Sky Drones','Hovering drones that keep their distance and shoot lasers.']},
 spirit:{r:14,notice:230,cause:'A living thundercloud fried you. Crispy calamari!',disc:['Living Thunderclouds','Storm spirits charge up, then drop a bolt where you were.']},
 jet:{r:14,notice:430,cause:'Shot down by a fighter jet doing Mach 2.',disc:['Fighter Jets','They strafe in straight lines. Get out of their row.']},
 tbird:{r:28,notice:400,cause:'The giant Thunderbird had squid for dinner.',disc:['The Thunderbird','A storm-bird the size of a plane. It swoops and throws ball lightning.']},
 heli:{r:16,notice:480,cause:'Tranquilised and netted by the Federal Cephalopod Bureau.',disc:['FCB Helicopters','Black helicopters with agents leaning out, firing tranq darts and nets.']},
 bjet:{r:14,notice:460,cause:'Shot down by a FCB black jet.',disc:['FCB Black Jets','The FCB brought jets. They know about the coins.']},
 fcb:{r:60,notice:420,cause:'Caught by the FCB command ship.',disc:['FCB Command Ship','The Federal Cephalopod Bureau\'s flying HQ. It launches helicopters.']}};
const LINES={"notice": ["TARGET AIRBORNE!", "IT HAS WINGS?!", "NET IT!", "THERE IT IS!", "SQUID SPOTTED!", "SQUIDS CAN'T FLY!", "WHO GAVE IT WINGS?!", "IS IT A BIRD? NO!", "CALL THE SKY DIVISION!", "THAT'S ILLEGAL AIRSPACE!", "IT'S FLAPPING AT ME!", "DOES IT HAVE A PILOT'S LICENSE?", "EYES UP! SQUID ABOVE!", "NOT ON MY WATCH!", "I HATE HEIGHTS AND SQUIDS!"], "lost": ["LOST VISUAL!", "WHERE DID IT GO?", "IT'S IN THE CLOUDS!", "I SEE A CLOUD SHAPED LIKE IT!", "RADAR SAYS... SEAGULL?", "IT WENT THAT WAY! OR THAT WAY!", "TELL THE DIRECTOR IT WAS FOG."], "hit": ["GOT IT!", "DIRECT HIT!", "BULLSEYE!", "TAKE THAT, CALAMARI!", "PUT THAT IN MY REVIEW!", "SORRY! FEDERAL POLICY!"], "stun": ["UGH!", "MY SUNGLASSES!", "INK AT 3,000 FEET?!", "MY HELICOPTER IS PURPLE!", "I CAN'T SEE THE SKY!", "MAYDAY! MAYDAY! STICKY!", "WIPERS! TURN ON THE WIPERS!"]};
const pk=a=>a[Math.floor(MR()*a.length)];
function steer(e,tx,ty,sp,k){const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1;e.vx+=(dx/d*sp-e.vx)*k;e.vy+=(dy/d*sp-e.vy)*k}
function fire(x,y,tx,ty,sp,kind,o){const d=Math.hypot(tx-x,ty-y)||1;PR.push(Object.assign({x,y,vx:(tx-x)/d*sp,vy:(ty-y)/d*sp,kind,l:200,g:0},o));sfx('shoot')}
function touch(e,d,dmg){if(d<ET[e.k].r+7&&e.cd<=0&&hurt(dmg,e.x,e.y,ET[e.k].cause)){e.cd=80;const a=Math.atan2(e.y-P.y,e.x-P.x);e.vx=Math.cos(a)*3;e.vy=Math.sin(a)*3;if(e.agent)say(e,pk(LINES.hit))}}
const HARD=()=>typeof api.hard==='function'&&api.hard();
function updEnemy(e){const t=ET[e.k],dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,df=diffOf(e.y)*(e.dyn?1+heat()*.4:1)*(HARD()?1.3:1),now=T();
  if(e.cd>0)e.cd--;if(e.alert>0)e.alert--;if(e.sayT>0)e.sayT--;e.anim++;
  if(e.conf>0){e.conf--;e.chase=0;e.vx*=.92;e.vy*=.92;e.x+=e.vx+Math.sin(now*3+e.ph)*.4;e.y+=e.vy;return}
  const range=t.notice*(e.eng?1.7:1)*(e.agent?1+heat()*.5:1),sees=!P.dead&&!CUT&&d<range&&!(P.camo>0&&d>t.r+10);
  if(sees&&(typeof api.peaceful==='function'&&api.peaceful())){if(!e.noticed){e.noticed=1;discover(t.disc[0],t.disc[1])}e.chase=0;e.eng=0}else if(sees){if(!e.noticed){e.noticed=1;e.alert=60;sfx('alert');discover(t.disc[0],t.disc[1]);if(e.k==='tbird')sfx('screech');if(e.agent)say(e,pk(LINES.notice))}e.eng=1;e.chase=1}
  else{if(e.eng&&d>range){e.eng=0;e.noticed=0;if(e.agent)say(e,pk(LINES.lost))}e.chase=0}
  if(api.closeCall&&(e.chase||e._nt))api.closeCall(e,d,t.r+7,e.chase,P.hp);
  const ch=e.chase&&e.alert<40;
  switch(e.k){
  case'gull':if(ch){if(e.cd>0)steer(e,e.x-dx,e.y-dy,2,.06);else steer(e,P.x+Math.cos(now*3+e.ph)*12,P.y+Math.sin(now*3+e.ph)*8,2.3*df,.07);touch(e,d,1)}else steer(e,e.fx+Math.cos(now*.8+e.ph)*60,e.fy+Math.sin(now*1.6+e.ph)*14,1.2,.05);break;
  case'hawk':case'eagle':case'tbird':{const big=e.k==='tbird';
    if(!ch){steer(e,e.hx+Math.sin(now*.4+e.ph)*(big?240:120),e.hy+Math.sin(now*.8+e.ph)*(big?70:30),big?2.4:1.6,.04);e.mode=0;break}
    if(e.mode===1){e.mt--;touch(e,d,big?3:2);if(e.mt<=0||e.cd>0){e.mode=0;e.mt=mr(50,90)}}
    else if(e.mode===2){steer(e,P.x-Math.sign(dx||1)*160,P.y-120,2.5,.05);e.mt--;if(e.mt%14===0&&e.mt>20){for(let k=-1;k<=1;k++){const a=Math.atan2(dy,dx)+k*.3;PR.push({x:e.x,y:e.y,vx:Math.cos(a)*3,vy:Math.sin(a)*3,kind:'orb',l:220,g:0,home:.03})}sfx('zap')}if(e.mt<=0){e.mode=0;e.mt=60}}
    else{steer(e,P.x-Math.sign(dx||1)*(big?150:70),P.y-(big?140:110),big?3:2.4,.05);e.mt--;touch(e,d,big?3:2);
      if(e.mt<=0&&e.cd<=0){if(big&&MR()<.45){e.mode=2;e.mt=70}else{e.mode=1;e.mt=big?60:48;const sp=(e.k==='hawk'?5:e.k==='eagle'?5.6:6.6)*df;e.vx=dx/d*sp;e.vy=dy/d*sp;sfx('screech')}}}
    break}
  case'ship':case'fcb':{e.x+=e.dir*.45;if(Math.abs(e.x-e.hx)>320)e.dir=Math.sign(e.hx-e.x);e.vx=e.dir*.45;e.y=e.hy+Math.sin(now*.6+e.ph)*6;
    if(ch&&--e.gun<=0&&d<420){if(e.k==='ship'){const cx=e.x+(dx>0?20:-20),cy=e.y+6,tt=clamp(d/4,30,80),g=.06;PR.push({x:cx,y:cy,vx:(P.x+P.vx*tt*.5-cx)/tt,vy:(P.y-cy)/tt-.5*g*tt,kind:'ball',l:240,g});sfx('boom');for(let i=0;i<6;i++)part(cx,cy,mr(-1,1),mr(-1,0),30,'#e8e8e8',2);e.gun=105/df}
      else{if(E.filter(q=>q.k==='heli'&&!q.gone).length<2+heat()*3){mk('heli',e.x,e.y+30,{dyn:1,agent:1});say(e,'LAUNCH THE CHOPPERS!');radioOnce('cmd','Command Ship: Helicopters away. Bring me that squid.')}e.gun=420/df}}
    break}
  case'drone':if(ch){const want=d>130?1:d<90?-1:0;steer(e,e.x+dx*want+Math.cos(now+e.ph)*40,e.y+dy*want,2.6*df,.08);touch(e,d,1);if(--e.gun<=0&&d<280){fire(e.x,e.y,P.x,P.y,3.8,'pel');e.gun=80/df}}else steer(e,e.hx+Math.sin(now*.7+e.ph)*50,e.hy+Math.cos(now+e.ph)*20,1,.05);break;
  case'spirit':if(e.charge>0){e.vx*=.9;e.vy*=.9;if(--e.charge===0){BOLTS.push({x0:e.x,y0:e.y+8,x1:e.tx,y1:e.ty,l:10,s:MR()*1e6});sfx('zap');flash=2;if(Math.hypot(P.x-e.tx,P.y-e.ty)<26)hurt(rodDmg(2),e.tx,e.ty-30,t.cause);e.cd=110}}
    else if(ch){steer(e,P.x,P.y,1.15*df,.04);touch(e,d,1);if(d<175&&e.cd<=0){e.charge=48;e.tx=P.x+P.vx*10;e.ty=P.y+P.vy*10}}else steer(e,e.hx+Math.sin(now*.3+e.ph)*80,e.hy,.5,.03);break;
  case'jet':case'bjet':{const sp=Math.min(7.5,5.2*df);if(e.turn>0){e.turn--;e.vx+=(e.tdir*sp-e.vx)*.08}else{e.vx=Math.sign(e.vx||1)*sp;
      if(ch){e.y+=clamp(dy*.03,-1.4,1.4);const toward=Math.sign(e.vx)===Math.sign(dx);if(toward&&Math.abs(dx)<420&&Math.abs(dy)<60&&e.anim%7===0)PR.push({x:e.x+Math.sign(e.vx)*20,y:e.y+2,vx:Math.sign(e.vx)*8.5,vy:clamp(dy*.01,-.6,.6),kind:'bul',l:90,g:0});if(!toward&&Math.abs(dx)>320){e.turn=50;e.tdir=-Math.sign(e.vx)}}
      else if(Math.abs(e.x-e.hx)>1400&&Math.sign(e.x-e.hx)===Math.sign(e.vx)){e.turn=50;e.tdir=-Math.sign(e.vx)}}
    e.y+=(e.chase?0:(e.hy-e.y)*.01);touch(e,d,3);if(e.anim%3===0)part(e.x-Math.sign(e.vx)*24,e.y+2,0,0,14,e.anim%6?'#ff9a3c':'#ffe14a',2);break}
  case'heli':if(ch){const side=Math.sign(-dx)||1;steer(e,P.x+side*130,P.y-55,(2.8+heat()*1.6)*df,.05);touch(e,d,1);
      if(--e.gun<=0&&d<330){e.shots=(e.shots||0)+1;const net=e.shots%3===0;fire(e.x+(dx>0?8:-8),e.y+4,P.x+P.vx*12,P.y+P.vy*12,net?3.2:4.6,net?'net':'dart');if(net)say(e,'NET IT!');e.gun=(95-heat()*45)/df}}
    else steer(e,e.hx+Math.sin(now*.5+e.ph)*60,e.hy,1.4,.04);break}
  if(!/ship|fcb|jet/.test(e.k)){e.x+=e.vx;e.y+=e.vy}
  if(e.k==='jet'||e.k==='bjet')e.x+=e.vx;
  if(e.y>SEA-30)e.y=SEA-30;
  if(P.dash>0&&d<t.r+14&&!P.dead){if(!e.big){if(e.conf<=0){e.conf=220;e.vx=P.vx*.5;e.vy=P.vy*.5;sfx('stun');sparkle(e.x,e.y,'#d9c8ff',8);if(e.agent)say(e,pk(LINES.stun))}}else if(e.k==='tbird'&&e.conf<=0&&!e.dashed){e.dashed=1;e.conf=70}}
  if(P.dash<=0)e.dashed=0}
function radioOnce(id,txt){if(radioDone.has(id))return;radioDone.add(id);const i=txt.indexOf(':');radio(txt.slice(0,i),txt.slice(i+2))}
const MILES=[[300,'Agent K: Sir... the squid. It is FLYING.'],[2000,'Director: The squid is in our airspace. Scramble everything.'],[4000,'Agent J: It keeps collecting coins. What does a squid BUY?'],[6000,'Director: Send the black jets. No more Mr. Nice Agent.'],[8500,'Agent K: Sir, it can almost afford... a spacesuit?!']];
function dispatch(){const h=heat(),c=api.save.skyCoins;if(c<250||CUT||P.dead||(typeof api.peaceful==='function'&&api.peaceful()))return;if(--spawnCD>0)return;spawnCD=Math.max(240,720-h*480)*(HARD()?.6:1);
  const n=E.filter(e=>e.dyn&&!e.gone).length,cap=1+Math.floor(h*4)+(HARD()?2:0);if(n>=cap)return;const side=MR()<.5?-1:1,x=clamp(P.x+side*(api.W/2+90),50,WW-50);
  if(h>.45&&MR()<.4&&layerOf(P.y)>=1)mk('bjet',x,P.y-mr(20,80),{dyn:1,vx:-side*5,hx:P.x});else mk('heli',x,P.y-mr(40,90),{dyn:1,agent:1})}
// ---------- hero composite ----------
function rotCanvas(src,deg){if(!deg)return src;const N=src.width,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),s=src.getContext('2d').getImageData(0,0,N,N).data,o=g.createImageData(N,N),a=deg*Math.PI/180,co=Math.cos(a),si=Math.sin(a),m=N/2;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=x+.5-m,dy=y+.5-m,sx=Math.floor(m+dx*co+dy*si),sy=Math.floor(m-dx*si+dy*co);if(sx<0||sy<0||sx>=N||sy>=N)continue;const i=(sy*N+sx)*4,j=(y*N+x)*4;for(let k=0;k<4;k++)o.data[j+k]=s[i+k]}g.putImageData(o,0,0);return c}
function heroComp(hf,wf,tier,ang){const H=api.hero();if(H!==heroRef){heroRef=H;comp.clear()}const key=hf+'|'+wf+'|'+tier+'|'+ang;let c=comp.get(key);if(c)return c;
  const b=document.createElement('canvas');b.width=b.height=88;const g=b.getContext('2d'),hc=H[hf],hx=44-(hc.width>>1),hy=44-(hc.height>>1),w=WINGS[tier][wf];
  g.drawImage(w.c,hx+3-w.a,hy+9-w.a);g.save();g.translate(hx+hc.width-3+w.a,hy+9-w.a);g.scale(-1,1);g.drawImage(w.c,0,0);g.restore();g.drawImage(hc,hx,hy);
  c={n:rotCanvas(b,ang)};c.s=shadow(c.n,'#7fe8ff');comp.set(key,c);return c}
// ---------- update ----------
function startLaunch(){if(CUT)return;CUT={t:0};P.vx=0;P.vy=0;P.inv=999;radioOnce('suit',"Director: It's going to SPACE?! Call the space division.");api.toast('ASTRONAUT SUIT ON! Launching...')}
// ---------- continuity powers: hit (F) + camouflage (C) ----------
function inkCloud(){inkCD=45;const cx=P.x-P.face*16,cy=P.y,ps=[],n=10+Math.floor(MR()*7);for(let i=0;i<n;i++){const a=MR()*6.283,r=MR()*22;ps.push({x:Math.cos(a)*r,y:Math.sin(a)*r*.8,vx:Math.cos(a)*.18,vy:Math.sin(a)*.14,r:5+MR()*5,c:MR()<.5?'#2a1840':'#3b2a5a'})}INK.push({x:cx,y:cy,t:0,ps});api.tone(130,.35,'sawtooth',.05,-.5);api.tone(98,.4,'triangle',.05,.4,.08)}
function inkUpd(){if(inkCD>0)inkCD--;for(let i=INK.length-1;i>=0;i--){const c=INK[i];if(++c.t>120){INK.splice(i,1);continue}const R=40+c.t*.1;for(const p of c.ps){p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.vy*=.985}
  for(const e of E){if(Math.hypot(e.x-c.x,e.y-c.y)>R)continue;const boss=e.big||/tbird|fcb|ship/.test(e.k);if(boss){if(e.conf<60)e.conf=60}else{if(e.conf<180)e.conf=180;e.chase=0;e.alert=0;e.blind=1}}}}
function slap(){P.hitCD=20;P.hitT=10;api.tone(700,.07,'square',.05,-.6);api.noise(.09,.05,2400);
  for(const e of E){if(e.gone)continue;const t=ET[e.k],dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;if(d>26+t.r)continue;e.slapped=fr;
    if(e.big||/tbird|fcb|ship/.test(e.k)){if(e.k==='tbird'){e.vx+=dx/d*2;e.vy+=dy/d*2}sparkle(P.x+dx/d*14,P.y+dy/d*14,'#ffe14a',6);api.tone(140,.1,'square',.05);shake=Math.max(shake,3);if(e.agent)say(e,pk(LINES.stun));continue}
    e.conf=Math.max(e.conf,90);e.vx=dx/d*5;e.vy=dy/d*5-1;e.chase=0;e.mode=0;e.charge=0;sparkle(e.x,e.y,'#ffffff',8);sfx('stun');if(e.agent)say(e,pk(LINES.stun))}
  const M=window.SKYMORE;if(M&&M.slap)try{M.slap(P.x,P.y,34)}catch(e){console.error(e)}}
// ---------- THUNDER FEATHER (buyable sky weapon, hold F) ----------
const FE=[],FZ=[],FCHARGE=24,FPAL={g:'#ffb81f',y:'#fff1a0',c:'#4fe8ff'};let fHold=0,fFired=0,fCharge=0,fCD=0,fShots=0;
const FSPR=(()=>{const A=['..cc........','.cgggggg....','cyyyyyyyyyyc','.cgggggg....','..cc........'],B=['.cc.........','cgggggggg...','.yyyyyyyyyyc','cgggggggg...','.cc.........'],rv=r=>r.map(x=>x.split('').reverse().join(''));return{r:[spr(A,FPAL),spr(B,FPAL)],l:[spr(rv(A),FPAL),spr(rv(B),FPAL)]}})();
const featherCD=lv=>lv>=2?55:90;
function zapLine(x0,y0,x1,y1){const pts=[[x0,y0]],n=Math.max(2,Math.hypot(x1-x0,y1-y0)/9|0);for(let i=1;i<n;i++)pts.push([x0+(x1-x0)*i/n+mr(-4,4),y0+(y1-y0)*i/n+mr(-4,4)]);pts.push([x1,y1]);FZ.push({pts,l:9})}
function featherHit(e,dir,lv){const boss=e.big||/tbird|fcb|ship/.test(e.k);sparkle(e.x,e.y,'#4fe8ff',9);sfx('stun');
  if(boss){if(e.conf<40)e.conf=40;e.vx+=dir*1.5;shake=Math.max(shake,3)}else{e.conf=Math.max(e.conf,240);e.vx=dir*5;e.vy=-1;e.chase=0;e.mode=0;e.charge=0;if(e.agent)say(e,pk(LINES.stun))}}
function stormCall(){let b=null,bd=520;for(const e of E){if(e.gone)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e}}if(!b)return;
  BOLTS.push({x0:b.x+mr(-30,30),y0:b.y-api.H/2-20,x1:b.x,y1:b.y,l:12,s:MR()*1e6});flash=4;sfx('zap');sfx('thunder');featherHit(b,P.face,5);floatT(P.x,P.y-24,'STORM CALL!','#4fe8ff')}
function fireFeathers(lv){const n=lv>=3?2:1,f=P.face||1;for(let i=0;i<n;i++){const a=n===2?(i?.09:-.09):0;FE.push({x:P.x+f*14,y:P.y,vx:Math.cos(a)*f*8,vy:Math.sin(a)*8,l:70,ph:i*3,f})}
  sfx('zap');api.tone(1200,.1,'triangle',.04,-.5);sparkle(P.x+f*14,P.y,'#4fe8ff',6);fShots++;if(lv>=5&&fShots%5===0)stormCall()}
function featherUpd(){const lv=0;if(fCD>0)fCD--;
  if(lv>0){const pr=api.pressed('act'),h=api.input().act&&!P.dead&&!CUT;
    if(pr&&!fHold){fHold=1;fFired=0;fCharge=0}
    if(fHold){if(h){if(fCharge<FCHARGE)fCharge++;if(fCharge>=FCHARGE&&fCD<=0){fireFeathers(lv);fCD=featherCD(lv);fCharge=0;fFired=1}}
      else{if(!fFired&&fCharge<FCHARGE&&P.hitCD<=0&&!P.dead)slap();fHold=0;fCharge=0}}}
  else api.pressed('act')&&P.hitCD<=0&&slap();
  for(let i=FE.length-1;i>=0;i--){const f=FE[i];f.x+=f.vx;f.y+=f.vy;f.ph++;if(MR()<.5)part(f.x-f.vx,f.y+mr(-2,2),0,0,10,MR()<.5?'#4fe8ff':'#ffffff',1);let hit=null;
    if(--f.l<=0){FE.splice(i,1);continue}
    for(const e of E){if(e.gone)continue;if(Math.hypot(e.x-f.x,e.y-f.y)<ET[e.k].r+9){hit=e;break}}
    if(hit){featherHit(hit,f.f,lv);if(lv>=4){let b=null,bd=120;for(const e of E){if(e.gone||e===hit)continue;const d=Math.hypot(e.x-hit.x,e.y-hit.y);if(d<bd){bd=d;b=e}}if(b){zapLine(hit.x,hit.y,b.x,b.y);featherHit(b,Math.sign(b.x-hit.x)||1,lv)}}FE.splice(i,1)}}
  for(let i=FZ.length-1;i>=0;i--)if(--FZ[i].l<=0)FZ.splice(i,1)}
function powers(){if(P.hitCD>0)P.hitCD--;if(P.hitT>0)P.hitT--;featherUpd();
  if(api.pressed('camo')){if(P.camo>0){P.camo=0;P.camoCD=api.camoCD()}else if(P.camoCD<=0){P.camo=api.camoDur();api.toast('Camouflaged');api.tone(392,.15,'triangle',.04,.6);for(const e of E)if(e.chase&&Math.hypot(P.x-e.x,P.y-e.y)>ET[e.k].r+10)e.chase=0}}
  if(P.camo>0&&--P.camo===0)P.camoCD=api.camoCD();else if(P.camoCD>0&&--P.camoCD===0)api.toast('Camo ready');
  if(P.udCD>0&&--P.udCD===0)api.toast('Updraft ready');
  if(api.pressed('ability')&&!P.dead&&!CUT){if(P.udCD>0)api.toast('Updraft recharging');else{P.udCD=300;P.vy=-9;P.vx*=.5;P.ground=null;P.udT=28;shake=Math.max(shake,2);
   api.tone(220,.4,'sine',.05,2.2);api.noise(.5,.06,1400);for(let i=0;i<22;i++){const a=i/22*6.283;part(P.x+Math.cos(a)*10,P.y+12+Math.sin(a)*4,Math.cos(a)*2.4,-1.5-MR()*2,30,MR()<.5?'#ffffff':'#bfefff',2)}
   for(const e of E){if(e.gone)continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;if(d<110&&!(e.big||/tbird|fcb|ship/.test(e.k))){e.vx+=dx/d*5;e.vy+=dy/d*3+2;e.chase=0;e.conf=Math.max(e.conf,60)}}
   discover('Updraft','Squids can ride rising air too. Press G to burst upward and blow small chasers away.')}}
  if(P.udT>0){P.udT--;if(P.vy>-4)P.vy-=.35;if(fr%2===0)part(P.x+mr(-8,8),P.y+14,mr(-.5,.5),2,16,'#ffffff',1)}}
function setDanger(){let v=0;if(!P.dead&&!CUT&&P.camo<=0)for(const e of E){if(!e.chase||e.gone)continue;if(e.k==='fcb'||e.k==='tbird'){v=1;break}v=.4}P.dg=v;if(typeof api.danger==='function')api.danger(v)}
function update(){fr++;setDanger();const now=T(),s=S();
  if(CUT){CUT.t++;const t=CUT.t;if(t<70){P.vy*=.9;P.y+=P.vy;if(t%5===0)sparkle(P.x+mr(-12,12),P.y+mr(-12,12),'#ffffff',3)}else if(t<210){P.vy-=.22;P.y+=P.vy;shake=4;for(let i=0;i<3;i++)part(P.x+mr(-4,4),P.y+14,mr(-.6,.6),mr(2,4),24,MR()<.5?'#ff9a3c':'#ffe14a',2);if(t%10===0)api.noise(.3,.08,120)}
    if(t===70)api.tone(110,2.2,'sawtooth',.06,8);if(t===210){flash=14;api.tone(1568,.6,'square',.05)}if(t===340){CUT.done=1;api.goAct('space')}camX=P.x;camY=Math.min(camY,P.y+40);commonUpd();return}
  if(P.dead){commonUpd();return}
  const inp=api.input(),lw=s.wings,imp=3.1+.4*lw,maxV=3.1+.55*lw,acc=.17+.03*lw,netK=P.net>0?.5:1;if(P.net>0)P.net--;if(P.inv>0)P.inv--;if(P.flapCD>0)P.flapCD--;P.wingT++;
  const ax=(inp.r?1:0)-(inp.l?1:0);if(ax){P.face=ax;P.vx+=ax*acc*netK*(P.ground?1.3:1)}else P.vx*=P.ground?.82:.985;
  const cost=.3-.04*s.tank;
  const inkTap=api.pressed('ink');
  if(inkTap&&inkCD<=0&&!P.dead)inkCloud();
  if(inkTap&&P.dash<=0&&P.en>=cost){let dx=ax,dy=(inp.d?1:0)-(inp.u?1:0);if(!dx&&!dy)dx=P.face;const l=Math.hypot(dx,dy);P.dx=dx/l;P.dy=dy/l;P.dash=18;P.en-=cost;P.ground=null;sfx('dash')}
  powers();
  if(P.dash>0){P.dash--;const v=4+P.dash*.35;P.vx=P.dx*v;P.vy=P.dy*v;P.trail.push({x:P.x,y:P.y,l:12});P.boost=0}
  else{const gv=.07*(1-.15*(s.glide|0));P.vy+=gv;if(inp.u&&P.flapCD<=0){P.vy=Math.max(-5.6,Math.min(P.vy,0)-imp*netK);P.flapCD=13-lw;P.wingT=0;P.ground=null;sfx('flap')}
    const glide=!inp.u&&!inp.d&&P.vy>0&&ax&&!P.ground;if(glide){P.vy-=gv;P.vy+=(.9-P.vy)*.12;P.vx+=P.face*.03}if(inp.d)P.vy+=.14;
    const mf=inp.d?7.5:2.65*(1-.14*(s.glide|0));if(P.vy>mf)P.vy=mf;
    P.boost=inp.ink&&P.en>.01&&!inkTap?1:0;if(P.boost){P.en-=.005;P.vx+=P.face*.14;if(fr%2===0)part(P.x-P.face*8,P.y+mr(-4,6),-P.face,mr(-.3,.3),18,'#7fe8ff',2)}
    const lim=maxV*(P.boost?1.75:1);if(Math.abs(P.vx)>lim)P.vx*=.94}
  if(!P.boost&&P.dash<=0)P.en=Math.min(1,P.en+.0024*(1+.5*s.tank));
  const L=layerOf(P.y);
  if(L===2&&!inEye()){if(gust.t>0){gust.t--;P.vx+=gust.d*.11;if(fr%2===0)part(P.x-gust.d*api.W/2+mr(0,api.W),P.y+mr(-90,90),gust.d*6,0,30,'#c9d3f0',1)}else if(--gust.cd<=0){gust={t:90,d:MR()<.5?-1:1,cd:mr(240,420)};api.noise(1.2,.06,500)}}
  for(const b of BANDS){const inB=P.y>b.y&&P.y<b.y+b.h&&P.dash<=0;
    if(inB){const tv=b.v*2.8*(P.boost?1.3:1);P.vx+=(tv-P.vx)*.2;P.vy+=(b.y+b.h/2-P.y)*.004;P.vy*=.96;P.face=b.v<0?-1:1;
      if(!b.in){b.in=1;api.toast('Riding the jet stream! Wheee!');api.tone(300,.5,'sawtooth',.05,8);api.noise(.6,.07,1800)}
      discover('Jet Stream Current','A river of wind. Ride it and you fly at 300 km/h.');
      if(fr%2===0){const d=b.v<0?-1:1;part(P.x-d*(10+mr(0,30)),P.y+mr(-14,14),-d*mr(3,6),0,14,MR()<.5?'#ffffff':'#7fe8ff',1)}}
    else b.in=0}
  const py=P.y;P.x+=P.vx;P.y+=P.vy;
  // platforms (one-way tops, never snag)
  if(P.ground){const g=P.ground;if(g.ship){P.x+=g.ship.vx;}const top=g.ship?g.ship.y+g.oy:g.y;if(P.x<g.x+(g.ship?g.ship.x:0)+3||P.x>(g.ship?g.ship.x:0)+g.x+g.w-3||P.vy<0)P.ground=null;else{P.y=top-11;P.vy=0}}
  if(!P.ground&&P.vy>=0)for(const p of PL){const ox=p.ship?p.ship.x:0,top=p.ship?p.ship.y+p.oy:p.y;if(P.x<ox+p.x+3||P.x>ox+p.x+p.w-3)continue;if(py+11<=top+2+(p.ship?2:0)&&P.y+11>=top){P.y=top-11;P.vy=0;P.ground=p;break}}
  if(P.y>SEA-6&&inp.d&&!CUT){P.dnT=(P.dnT||0)+1;if(P.dnT===1)api.toast('Keep diving to drop back into the ocean!');if(P.dnT>=3){P.dnT=0;api.goAct('sea');return}}else if(P.y<SEA-260)P.dnT=0;
  if(P.y>SEA-6){P.y=SEA-6;P.vy=-Math.max(6.5,Math.abs(P.vy)*.85);splash(P.x);if(!disc.has('splash')){disc.add('splash');api.toast('Splash! The sea bounces you back up.')}}
  if(P.x<30){P.x=30;P.vx=Math.abs(P.vx)*.5}if(P.x>WW-30){P.x=WW-30;P.vx=-Math.abs(P.vx)*.5}
  if(P.y<TOPY){P.y=TOPY;P.vy=Math.max(P.vy,.5);if(s.suit)startLaunch();else if(now-thinT>8){thinT=now;api.toast('The air is too thin! You need an ASTRONAUT SUIT ('+SUIT_COST.toLocaleString()+' sky coins).')}}
  discover(AREAS[L][0],AREAS[L][1]);if(SEA-P.y>7600)discover('Edge of Space','The sky turns black. Space is right there... but you need a suit to go further.');
  if(Math.abs(SEA-P.y-6500)<60)discover('Ozone Glow','The ozone layer shimmers around you, soaking up the harsh sunlight.');if(SEA-P.y>7000)discover('Aurora Curtain','Green and violet curtains of light ripple across the sky.');
  if(fr%10===0)for(const m of LM)if(!disc.has(m.name)&&Math.hypot(P.x-m.x,P.y-m.y)<m.r)discover(m.name,m.desc);
  // coins
  const mag=s.magnet?(s.magnet===1?70:120):0;let got=0;
  for(const c of COINS){if(c.taken){if(now>=c.back){c.taken=0;c.x=c.hx;c.y=c.hy;if(c.g)c.g.got--;if(c.g&&c.g.got<=0)c.g.done=0}continue}
    const dx=P.x-c.x,dy=P.y-c.y;if(dx>200||dx<-200||dy>200||dy<-200)continue;const d2=dx*dx+dy*dy;
    if(mag&&d2<mag*mag){c.x+=dx*.12;c.y+=dy*.12}
    if(d2<(c.big?18:13)**2&&!P.dead){c.taken=1;c.back=now+(c.big?300:80);api.save.skyCoins+=c.v;dirty=1;floatT(c.x,c.y-6,'+'+c.v,c.big?'#ffffff':'#ffe14a');sparkle(c.x,c.y,coinS[c.t].fr[0]===undefined?'#ffd23f':['#ffd23f','#e6f2ff','#ff9cc8','#7dffb8','#c7a8ff'][c.t],c.big?18:7);
      if(c.big){sfx('big');discover('Golden Mega-Coin','A giant sky coin worth 20 normal ones. They respawn every few minutes.')}else if(!got)sfx('coin');got++;
      if(c.g){c.g.got++;if(c.g.ring&&!c.g.done&&c.g.got>=c.g.n){c.g.done=1;const b=c.g.n*TV[c.t];api.save.skyCoins+=b;floatT(c.x,c.y-18,'RING! +'+b,'#7fe8ff');sfx('big')}}}}
  for(const h of HOOPS){if(h.cd>now)continue;if(Math.abs(P.y-h.y)<18&&Math.sign(py===P.y?0:P.x-h.x-8)!==Math.sign(P.x-P.vx-h.x-8)&&Math.abs(P.x-h.x-8)<12){h.cd=now+45;const b=12*TV[h.L];api.save.skyCoins+=b;dirty=1;floatT(h.x+8,h.y-26,'HOOP! +'+b,'#7fe8ff');sparkle(h.x+8,h.y,'#ffd23f',16);sfx('big')}}
  for(const[c,txt]of MILES)if(api.save.skyCoins>=c)radioOnce('m'+c,txt);
  if(api.save.skyCoins>=SUIT_COST&&!s.suit&&!disc.has('afford')){disc.add('afford');api.toast('You can afford the ASTRONAUT SUIT! Open the shop.')}
  storyUpd();dispatch();
  // enemies near the player
  for(let i=E.length-1;i>=0;i--){const e=E[i];if(e.gone){E.splice(i,1);continue}if(Math.abs(e.x-P.x)<api.W+700&&Math.abs(e.y-P.y)<api.H+600)updEnemy(e);else if(e.dyn&&++e.far>300)e.gone=1}
  // projectiles
  for(let i=PR.length-1;i>=0;i--){const p=PR[i];p.vy+=p.g;if(p.home){const a=Math.atan2(P.y-p.y,P.x-p.x);p.vx+=Math.cos(a)*p.home;p.vy+=Math.sin(a)*p.home}p.x+=p.vx;p.y+=p.vy;p.l--;
    const r=p.kind==='net'?9:p.kind==='orb'||p.kind==='ball'?6:4;if(Math.hypot(P.x-p.x,P.y-p.y)<r+7){const dmg={ball:2,pel:1,bul:1,orb:rodDmg(2),dart:1,net:1}[p.kind],cause={ball:ET.ship.cause,pel:ET.drone.cause,bul:ET.jet.cause,orb:ET.tbird.cause,dart:ET.heli.cause,net:ET.heli.cause}[p.kind];
      if(hurt(dmg,p.x,p.y,cause)){if(p.kind==='net'){P.net=100;api.toast('Netted! Flaps are weaker for a moment.')}p.l=0}}
    if(p.l<=0||p.y>SEA)PR.splice(i,1)}
  // storm lightning strikes
  if((L===2||(L===1&&SEA-P.y>2600))&&!inEye()&&--strikeCD<=0){strikeCD=mr(150,300)/(1+heat()*.3);STR.push({x:P.x+P.vx*30+mr(-120,120),t:45})}
  for(let i=STR.length-1;i>=0;i--){const s2=STR[i];s2.t--;if(s2.t===0){BOLTS.push({x0:s2.x+mr(-30,30),y0:camY-api.H/2-20,x1:s2.x,y1:camY+api.H/2+40,l:12,s:MR()*1e6});flash=4;sfx('zap');sfx('thunder');if(Math.abs(P.x-s2.x)<14)hurt(rodDmg(3),s2.x,P.y-40,'Struck by lightning. Shocking, really.')}if(s2.t<-2)STR.splice(i,1)}
  // ambient blimp bump
  for(const a of AMB)if(a.k==='blimp'&&Math.abs(P.x-a.x-57)<56&&Math.abs(P.y-a.y-18)<20){const d=Math.sign(P.y-a.y-18)||-1;P.vy=d*4;api.tone(220,.12,'sine',.06,2);discover('The Squidyear Blimp','A big friendly blimp. Bouncy, too.')}
  // hud + camera
  {const rl=typeof api.regenLv==='function'?(api.regenLv()|0):0;if(!P.dead&&P.hp<maxHP()&&fr-lastHurtFr>300){if(++regenT>=Math.max(4,12-2*rl)*60){regenT=0;P.hp=Math.min(maxHP(),P.hp+1)}}else regenT=0}
  if(typeof api.peaceful==='function'&&api.peaceful())P.en=1;if(P.hp!==lastHP){lastHP=P.hp;api.setHP(Math.max(0,P.hp),maxHP())}if(Math.abs(P.en-lastInk)>.004){lastInk=P.en;api.setInk(clamp(P.en,0,1))}
  if(fr%6===0)api.setMeter(clamp((SEA-P.y)/7900,0,1),altLabel(P.y),[[0,'Sea'],[1400/7900,'Clouds'],[2900/7900,'Storm'],[4400/7900,'Jet stream'],[5900/7900,'Stratosphere']]);
  if(dirty&&fr%120===0){dirty=0;api.store()}
  {const M=window.SKYMORE;if(M&&M.update)try{M.update()}catch(e){console.error(e)}}
  camX+=(P.x+P.vx*18-camX)*.12;camY+=(P.y+P.vy*10-camY)*.14;commonUpd()}
function inEye(){return Math.hypot(P.x-E.EYE.x,P.y-E.EYE.y)<85}
function commonUpd(){const now=T(),W=api.W,H=api.H;if(!CUT){camX=clamp(camX,W/2,WW-W/2);camY=clamp(camY,H/2-40,WH-H/2)}if(shake>0)shake--;if(flash>0)flash--;
  inkUpd();for(const e of E)if(e.blind&&e.conf<=0)e.blind=0;for(let i=PRT.length-1;i>=0;i--){const p=PRT[i];p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;if(--p.l<=0)PRT.splice(i,1)}for(let i=FT.length-1;i>=0;i--){FT[i].y-=.5;if(--FT[i].l<=0)FT.splice(i,1)}
  for(let i=BOLTS.length-1;i>=0;i--)if(--BOLTS[i].l<=0)BOLTS.splice(i,1);for(const t of P.trail)t.l--;while(P.trail.length&&P.trail[0].l<=0)P.trail.shift();
  extraUpd(now);for(const a of AMB){switch(a.k){case'bird':{const d=Math.hypot(P.x-a.x,P.y-a.y);if(d<70){a.vx+=(a.x-P.x)/d*.3;a.vy+=(a.y-P.y)/d*.3}a.vx+=(1.1*Math.sign(a.vx||1)-a.vx)*.02;a.vy*=.95;a.x+=a.vx;a.y+=a.vy+Math.sin(now*2+a.ph)*.2;break}
    case'fly':{const d=Math.hypot(P.x-a.x,P.y-a.y);a.x+=(a.hx+Math.sin(now*1.3+a.ph)*24-a.x)*.03+(d<40?(a.x-P.x)/d*1.5:0);a.y+=(a.hy+Math.sin(now*2.1+a.ph*2)*10-a.y)*.03+(d<40?(a.y-P.y)/d*1.5:0);break}
    case'balloon':a.x+=a.vx;a.y+=Math.sin(now*.5+a.ph)*.1;break;case'glider':a.x+=a.vx;a.y+=.15;if(a.y>SEA-80)a.y=yOf(1300);break;
    case'wball':a.y-=.4;if(a.y<yOf(7750)){sparkle(a.x+4,a.y+3,'#ffffff',10);a.y=yOf(5950);a.x=mr(0,WW)}break;
    case'liner':a.x+=a.vx;if(fr%4===0){a.trail.push({x:a.x+(a.vx>0?0:90),y:a.y+8});if(a.trail.length>60)a.trail.shift()}if(Math.abs(P.x-a.x-45)<60&&Math.abs(P.y-a.y)<30)discover('Airliner','Flight SQ-2000. The passengers are filming you.');break;
    default:if(a.vx)a.x+=a.vx}
    if(a.x<-200)a.x+=WW+300;if(a.x>WW+100)a.x-=WW+300}}
const blit=api.blit;
// ---------- story (saved in save.skyStory; survives deaths) ----------
const ST=()=>{const s=api.save;s.skyStory=s.skyStory||{step:0};return s.skyStory};
const OBJ=['Find the Squid Space Force pilot circling over the islands','Free SSF Scout Pip from the FCB net in the Cloud Castle','Steal back the rocket blueprints from the FCB Command Ship','Deliver the blueprints to the SSF Sky Station above the jet stream','Find the rocket\'s 3 lost engine parts','Light the 3 SSF signal beacons'];
let objLast=null,nearC=null,chat=[],ptN=0,ptD=0,scoutUp=0;
function objText(){const st=ST().step,c=Math.floor(api.save.skyCoins);if(st<6)return OBJ[st]+(st>=4&&window.QUESTS?QUESTS.skyProg(st):'');if(S().suit)return'';return c>=SUIT_COST?'You can afford it! Open the treasure chest and buy the Astronaut Suit':'Earn sky coins for the astronaut suit: '+c.toLocaleString('en-US')+' / '+SUIT_COST.toLocaleString('en-US')}
function setObj(force){const t=objText();if(force||t!==objLast){objLast=t;if(api.objective)api.objective(t)}}
function tgt(){const st=ST().step;if(st===0)return PILOT;if(st===1)return SCOUT;if(st===2)return{x:CMD.x,y:CMD.y+44};if(st===3)return{x:STN.x+45,y:STN.y+80};if(st===4||st===5){const q=window.QUESTS&&QUESTS.skyTarget(st);if(q)return q}if(S().suit)return null;if(api.save.skyCoins>=SUIT_COST)return'shop';
  if(fr%30===0||!nearC||nearC.taken){let b=null,bd=1e18;for(const c of COINS){if(c.taken)continue;const d=(c.x-P.x)**2+(c.y-P.y)**2;if(d<bd&&d>900){bd=d;b=c}}nearC=b}return nearC}
const near=(t,r)=>Math.hypot(P.x-t.x,P.y-t.y)<r;
function dlg(who,lines){if(api.dialog)api.dialog(who,lines,true);else radio(who,lines.join(' '))}
function chatter(who,txt){chat.push({who,txt,at:fr+360})}
function stepDone(n,txt){api.save.skyCoins+=n;dirty=1;floatT(P.x,P.y-24,'+'+n+' '+txt,'#7fe8ff');sparkle(P.x,P.y,'#7fe8ff',24);sfx('big');ST().step++;api.store();setObj(1)}
function storyUpd(){const st=ST().step;
  if(chat.length&&fr>=chat[0].at){const c=chat.shift();radio(c.who,c.txt)}
  if(P.dead)return;
  if(st===0&&near(PILOT,48)){dlg('SSF Pilot Squidley',['Squid Space Force, pilot Squidley here! Nice wings, kid.','Elder Calamaro sent me. The FCB stole our rocket blueprints AND grabbed our scout, Pip.','Pip was last seen at the Cloud Castle, up in the Cloud Kingdom. Fly up and find them!']);stepDone(300,'SSF');chatter('Agent K','Director, the squid is talking to a biplane. Do we arrest the biplane?')}
  else if(st===1&&near(SCOUT,36)){scoutUp=1;dlg('SSF Scout Pip',['You cut the net! The FCB left me tied up in here like a birthday present.','They took our rocket blueprints to their Command Ship, out past the storm clouds.','Grab them back, then fly them up to our Sky Station. Watch out for their choppers!']);stepDone(500,'RESCUE');chatter('Agent J','Sir, the prisoner escaped. In my defence, it had eight arms.')}
  else if(st===2&&near(tgt(),32)){dlg('SSF Pilot Squidley',['You got the blueprints! The FCB are going to be FURIOUS.','Take them to the SSF Sky Station, the striped balloon high above the jet stream.']);stepDone(800,'BLUEPRINTS');chatter('Director','The blueprints are GONE? Who was guarding them?! ...Agent K. Of course.')}
  else if(st===3&&near(tgt(),70)){dlg('Elder Calamaro',['Well flown, young one. With these blueprints the Squid Space Force can reach the stars.','But the FCB dumped our rocket\'s engine parts all over the sky while they ran.','Find all three: near the Thunderbird Nest, above the Sky Pirate Fleet and up by the Stratos Capsule.']);stepDone(1000,'DELIVERED');chatter('Agent K','Sir, the squid joined a space force. Should we... also get a space force?')}
  else if((st===4||st===5)&&window.QUESTS){const r=QUESTS.skyStory(st,P);if(r)stepDone(r[0],r[1]);else if(fr%30===0)setObj()}
  setObj()}
const EGGS=[
  ['Miracle on the Hudson','In January 2009, Captain Chesley "Sully" Sullenberger glided US Airways Flight 1549 onto the Hudson River after geese knocked out both engines. All 155 people aboard survived.'],
  ['Jet-Suit Pilot','Real tech: a suit with small jet engines on the arms and back. People have been flying jet suits since 2017.'],
  ['Captain Mildly Impressive','A local sky hero. Cape: magnificent. Landings: 0 for 41. Still waiting for his first villain.'],
  ['Wright Flyer Replica','On 17 December 1903 the Wright brothers made the first powered, controlled airplane flight near Kitty Hawk, North Carolina: 12 seconds, 120 feet.'],
  ['Skydiving Team','Belly-down skydivers fall at roughly 200 km/h (about 120 mph) before they open their parachutes.'],
  ['Paper Airplane Armada','A whole squadron of paper planes. Folded by a bored FCB intern during a very long meeting.']];
function extraUpd(now){const pl=!P.dead&&!CUT;
  PILOT.a+=.011;const nx=PILOT.cx+Math.cos(PILOT.a)*150;PILOT.f=nx>PILOT.x?1:-1;PILOT.x=nx;PILOT.y=PILOT.cy+Math.sin(PILOT.a*2)*30;
  if(scoutUp>0&&scoutUp<240){scoutUp++;if(scoutUp%6===0)sparkle(SCOUT.x,SCOUT.y-scoutUp*.6,'#7fe8ff',3)}
  const s=XT.sully;s.x+=s.vx;s.y+=.06;if(s.y>yOf(750))s.y=yOf(1250);if(s.x<300)s.x=WW-300;
  const j=XT.js,jd=Math.hypot(P.x-j.x,P.y-j.y)||1;if(pl&&jd<70){j.vx+=(j.x-P.x)/jd*.35;j.vy+=(j.y-P.y)/jd*.35-.05}j.vx+=(j.hx+Math.sin(now*.4)*120-j.x)*.002;j.vy+=(j.hy+Math.sin(now*1.3)*20-j.y)*.002;j.vx*=.96;j.vy*=.96;j.x+=j.vx;j.y+=j.vy;if(Math.abs(j.vx)>.2)j.f=j.vx>0?1:-1;
  const c=XT.cape;c.a+=.006;const cx=6800+Math.cos(c.a)*280;c.f=cx>c.x?1:-1;c.x=cx;c.y=yOf(2450)+Math.sin(c.a*2)*50;if(c.sayT>0)c.sayT--;
  if(pl&&c.sayT<=0&&Math.hypot(P.x-c.x,P.y-c.y)<110){c.sayC=textC(pk(['NEVER FEAR! ...MOSTLY.','UP, UP AND... WHICH WAY IS UP?','I AM CAPTAIN MILDLY IMPRESSIVE!','CAPE: IRONED. HERO: READY-ISH.','A FLYING SQUID?! FINALLY, A SIDEKICK!']),'#ffe14a');c.sayT=200}
  if(pl&&j.sayT>0)j.sayT--;else if(pl&&jd<110){j.sayC=textC(pk(['REAL JET ENGINES! VERY LOUD!','NO CAPE NEEDED!','MIND THE EXHAUST, BUDDY!']),'#ffe14a');j.sayT=200}
  XT.wright.x+=.45;if(XT.wright.x>WW-200)XT.wright.x=300;
  const dv=XT.div;dv.y+=1.1;dv.a+=.025;if(dv.y>yOf(1500)){dv.y=yOf(3300);dv.x=mr(5000,9000)}
  const pc=XT.pc;pc.x-=.6;if(pc.x<300)pc.x=WW-300;pc.y=yOf(1350)+Math.sin(now*.5)*40;
  for(const q of XT.paper){const px=pc.x+q.ox+q.dx,py=pc.y+q.oy+q.dy,d=Math.hypot(P.x-px,P.y-py)||1;if(pl&&d<40){q.dx+=(px-P.x)/d*3;q.dy+=(py-P.y)/d*3}q.dx*=.97;q.dy*=.97}
  if(pl&&fr%10===5){for(const[i,x,y,r]of[[0,s.x+45,s.y+12,140],[1,j.x,j.y,100],[2,c.x,c.y,110],[3,XT.wright.x+21,XT.wright.y+6,110],[4,dv.x,dv.y,120],[5,pc.x+20,pc.y+10,110]])if(Math.hypot(P.x-x,P.y-y)<r)discover(EGGS[i][0],EGGS[i][1]);
    for(const a of AMB)if(a.k==='balloon'&&Math.hypot(P.x-a.x-13,P.y-a.y-15)<80){discover('Hot-Air Balloon Race','The first crewed hot-air balloon flight was in Paris in 1783, in a balloon built by the Montgolfier brothers.');break}}
  for(const a of BGI)a.x+=a.v}
function drawBG(g,W,H){const span=2600;for(const a of BGI){const sy=Math.round(H/2+(a.y-camY)*a.p);if(sy<-30||sy>H+10||SEA-camY-(H/2-sy)/a.p<100)continue;const sx=Math.round(((a.x-camX*a.p)%span+span)%span-400);if(sx>W+20)continue;const fl=a.v<0,set=SIL[a.k==='jets'?'jet':a.k==='flock'?'flock'+((Math.floor(api.T*4+a.ph))&1):a.k][a.bi][a.d];
    if(a.k==='jets'){g.fillStyle=mixA(SKYREF[a.bi],'#ffffff',a.d?.35:.6);for(const[ox,oy]of[[0,0],[-14,-6],[-14,6]]){const x=sx+(fl?-ox:ox),y=sy+oy;g.fillRect(fl?x+12:x-90,y+2,90,a.d?1:2);api.blit(set,x,y,fl)}}
    else{api.blit(set,sx,sy+(a.k==='heli'?Math.round(Math.sin(api.T*3+a.ph)):0),fl);if(a.k==='heli'&&fr&2){g.fillStyle=mixA(SKYREF[a.bi],'#0b0a10',.3);g.fillRect(sx+(fl?1:3),sy,12,1)}}}}
// towering cumulus far behind everything: three shapes per sky band, lit from the upper left, melting into the sky at the base
const TOWER=[0,1,2,3].map(bi=>[0,1,2].map(v=>{const r=mul(900+bi*17+v),w=250+v*40,h=120+v*16,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),D=im.data,P=[];
  const n=3+v;for(let i=0;i<n;i++){const cx=w*(.2+.6*(i+.5)/n)+(r()-.5)*16,tall=h*(.45+.4*r())*(1-Math.abs(i-(n-1)/2)/n*.7);for(let y=0;y<tall;y+=9){const k=y/tall,sp=(1-k*.72)*w*.17;for(let j=0;j<3;j++)P.push([cx+(r()-.5)*sp*2,h-14-y,(1-k*.5)*(13+r()*11)])}}
  const L=SKYREF[bi],pal=(bi===2?[.1,.2,.3,.42]:[.24,.42,.6,.8]).map(t=>mixA(L,'#ffffff',t)).map(q=>[1,3,5].map(i=>parseInt(q.slice(i,i+2),16))),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let bz=-1,lt=0;for(const[cx,cy,R]of P){const dx=(x-cx)/R,dy=(y-cy)/R,q=dx*dx+dy*dy;if(q>=1)continue;const z=Math.sqrt(1-q)*R+cy*.35;if(z>bz){bz=z;lt=-dx*.45-dy*.65+Math.sqrt(1-q)*.35}}
    if(bz<0)continue;const b=(B[(y&3)*4+(x&3)]+.5)/16,fade=(h-y)/42;if(fade<b)continue;let q=Math.floor((lt+.35)*3+(b-.5)*.8);q=q<0?0:q>3?3:q;const o=(y*w+x)*4;D[o]=pal[q][0];D[o+1]=pal[q][1];D[o+2]=pal[q][2];D[o+3]=255}
  g.putImageData(im,0,0);return c}));
function drawTowers(g,W,H){const p=.1,cw=300,chh=120,px=camX*p,py=camY*p;for(let j=Math.floor((py-H/2-150)/chh);j<=Math.floor((py+H/2+20)/chh);j++)for(let i=Math.floor((px-W/2-340)/cw);i<=Math.floor((px+W/2+20)/cw);i++){const h1=hash(i*13+5,j*29+3);if(h1%10>=5)continue;
  const y=j*chh+(h1>>>9)%50-py+H/2,x=i*cw+(h1>>>15)%90-px+W/2,hh=SEA-camY-(y-H/2)*.6,bi=hh<1400?0:hh<2900?1:hh<4300?2:hh<5700?3:-1;if(bi<0)continue;api.blit(TOWER[bi][(h1>>>4)%3],Math.round(x),Math.round(y))}}
function drawExtra(g,cl,ct,W,H,now){const vis=(x,y,w,h)=>x<W&&y<H&&x+w>0&&y+h>0;let x,y;
  const s=XT.sully;x=Math.round(s.x-cl);y=Math.round(s.y-ct);if(vis(x-80,y-30,200,80)){blit(sullyS,x,y,true);for(const[ex,ey]of[[47,22],[61,24]])if((fr>>2)%3===0)part(s.x+ex,s.y+ey,.3,-.1,30,'#9aa3ad',2);
    for(let k=0;k<7;k++){const gx=x-34+Math.abs(k-3)*10,gy=y-16+(k-3)*6+Math.round(Math.sin(now*3+k)*2);blit(gooseS[Math.floor(now*5+k)&1],gx,gy,true)}}
  const j=XT.js;x=Math.round(j.x-cl-7);y=Math.round(j.y-ct-7);if(vis(x,y,20,30)){for(const[nx,ny]of[[2,10],[9,12]]){g.fillStyle=fr&2?'#ffe14a':'#ff9a3c';g.fillRect(x+(j.f<0?13-nx-2:nx),y+ny+2,2,3+(fr&3));g.fillStyle='#ffffff';g.fillRect(x+(j.f<0?13-nx-2:nx),y+ny+2,2,1)}blit(jsuitS,x,y,j.f<0);if(j.sayT>0&&j.sayC)bubble(g,x+7,y-4,j.sayC)}
  const c=XT.cape;x=Math.round(c.x-cl-8);y=Math.round(c.y-ct-4);if(vis(x,y-20,30,30)){blit(capeS[Math.floor(now*6)&1],x,y,c.f<0);if(c.sayT>0&&c.sayC)bubble(g,x+8,y-4,c.sayC)}
  const w=XT.wright;x=Math.round(w.x-cl);y=Math.round(w.y-ct+Math.sin(now*1.5)*3);if(vis(x,y,50,16)){blit(wrightS,x,y);g.fillStyle='#3a3f52';const pf=fr&2?3:1;g.fillRect(x+5,y+5-pf,1,pf*2+1);g.fillRect(x+3,y+5-pf,1,pf*2+1)}
  const dv=XT.div;for(let k=0;k<4;k++){const a=dv.a+k*Math.PI/2;x=Math.round(dv.x+Math.cos(a)*12-cl-4);y=Math.round(dv.y+Math.sin(a)*5-ct-3);if(vis(x,y,8,8))blit(diverS[k],x,y)}
  const pc=XT.pc;for(const q of XT.paper){x=Math.round(pc.x+q.ox+q.dx-cl);y=Math.round(pc.y+q.oy+q.dy-ct+Math.sin(now*2+q.ox)*2);if(vis(x,y,10,6))blit(paperS[q.c],x,y,true)}
  const st=ST().step;x=Math.round(PILOT.x-cl-17);y=Math.round(PILOT.y-ct-9);if(vis(x,y,36,20))blit(pilotS[fr>>1&1],x,y,PILOT.f<0);
  if(st<=1||scoutUp<240){const yy=st<=1?0:scoutUp*.6;x=Math.round(SCOUT.x-cl-4);y=Math.round(SCOUT.y-ct-4-yy+Math.sin(now*3)*(st<=1?0:2));if(vis(x,y,10,10)){blit(scoutS,x,y);if(st<=1){blit(netS,x,y+1);if(Math.floor(now*2)%2)bubble(g,x+4,y-3,textC('HELP!','#ff4d4d'))}}}
  if(st<=2){x=Math.round(CMD.x-cl);y=Math.round(CMD.y-ct);if(vis(x-20,y,40,60)){line(x,y+10,x+Math.round(Math.sin(now*2)*3),y+40,'#3a3f52',1);blit(bpS,x-6+Math.round(Math.sin(now*2)*3),y+40);if(Math.floor(now*3)%2)sparkle(CMD.x+mr(-8,8),CMD.y+44,'#cfe9ff',1)}}
  else if(st===3)blit(bpS,Math.round(P.x-cl-5-P.face*12),Math.round(P.y-ct+8+Math.sin(now*4)*2))}
function drawPoint(cl,ct,W,H){const t=tgt();ptD++;window.__OBJM=null;if(!t)return;ptN++;
  if(t==='shop'){const c=textC('OPEN THE TREASURE CHEST AND BUY THE SUIT!',Math.floor(api.T*3)%2?'#ffe14a':'#ffffff');blit(c,Math.round(W/2-c.width/2),H-14);if(api.pointTo)api.pointTo(W/2,H-22);return}
  window.__OBJM=[t.x,t.y];if(api.pointTo)api.pointTo(t.x-cl,t.y-ct,ST().step>=6?'coin':'mission')}

// ---------- draw ----------
const SKYK=[[0,'#8fd8ff'],[700,'#74c6ff'],[1400,'#8fbfff'],[2100,'#b9b4ff'],[2900,'#6a6f96'],[3600,'#3c4064'],[4300,'#4a5f9a'],[4600,'#3f7fe0'],[5300,'#2f62c4'],[5900,'#203f96'],[6500,'#16297a'],[7100,'#0d1450'],[7900,'#03030c']];
const SKYT=[];for(let h=0;h<=8000;h+=10){let i=0;while(i<SKYK.length-2&&h>SKYK[i+1][0])i++;const a=SKYK[i],b=SKYK[i+1];SKYT.push(mixA(a[1],b[1],(h-a[0])/(b[0]-a[0])))}
const skyAt=h=>SKYT[clamp(Math.round(h/10),0,800)];
function line(x0,y0,x1,y1,c,w){const g=api.ctx,n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0||1;g.fillStyle=c;for(let i=0;i<=n;i+=w>1?1:1)g.fillRect(Math.round(x0+(x1-x0)*i/n-(w>>1)),Math.round(y0+(y1-y0)*i/n-(w>>1)),w,w)}
function bolt(b,cl,cr){const r=mul(b.s|0),pts=[[b.x0,b.y0]],n=Math.max(3,Math.abs(b.y1-b.y0)/14|0);for(let i=1;i<n;i++)pts.push([b.x0+(b.x1-b.x0)*i/n+(r()-.5)*22,b.y0+(b.y1-b.y0)*i/n]);pts.push([b.x1,b.y1]);
  for(const[c,w]of[[OL,4],['#fff6a0',2],['#ffffff',1]])for(let i=0;i+1<pts.length;i++)line(pts[i][0]-cl,pts[i][1]-cr,pts[i+1][0]-cl,pts[i+1][1]-cr,c,w)}
function bang(g,mx,my,e){if(e.alert>0){const by=my-6-Math.round(Math.min(4,(60-e.alert)/3));g.fillStyle=OL;g.fillRect(mx-4,by-1,10,12);g.fillStyle='#ffffff';g.fillRect(mx-3,by,8,10);g.fillStyle='#e02030';g.fillRect(mx,by+1,2,5);g.fillRect(mx,by+7,2,2)}
  else if(e.chase&&Math.floor(T()*6)%2){g.fillStyle=OL;g.fillRect(mx-1,my-1,4,7);g.fillStyle='#ff3040';g.fillRect(mx,my,2,3);g.fillRect(mx,my+4,2,1)}
  else if(e.conf>0){g.fillStyle='#ffe14a';for(let i=0;i<3;i++){const a=T()*5+i*2.1;g.fillRect(mx+Math.round(Math.cos(a)*6),my+4+Math.round(Math.sin(a)*2),1,1)}}}
function qmark(g,mx,my){g.fillStyle=OL;g.fillRect(mx-4,my-1,8,11);g.fillStyle='#d9c8ff';g.fillRect(mx-2,my,4,1);g.fillRect(mx+1,my+1,2,2);g.fillRect(mx,my+3,2,1);g.fillRect(mx-1,my+4,2,2);g.fillRect(mx-1,my+7,2,2)}
function bubble(g,x,y,c){const w=c.width+4,h=c.height+3;x=Math.round(x-w/2);y=Math.round(y-h-4);g.fillStyle=OL;g.fillRect(x-1,y-1,w+2,h+2);g.fillRect(x+4,y+h,4,3);g.fillStyle='#ffffff';g.fillRect(x,y,w,h);g.fillRect(x+5,y+h,2,2);g.drawImage(c,x+2,y+1)}
function draw(){const g=api.ctx,W=api.W,H=api.H,now=T(),sx=shake?Math.round(mr(-2,2)):0,sy=shake?Math.round(mr(-2,2)):0,cl=Math.round(camX-W/2)+sx,ct=Math.round(camY-H/2)+sy,ch=SEA-camY,blit=api.blit;g.imageSmoothingEnabled=false;
  for(let y=0;y<H;y+=3){g.fillStyle=skyAt(ch-(y-H/2)*.6);g.fillRect(0,y,W,3)}{const M=window.SKYMORE;if(M&&M.sky)try{M.sky(g,cl,ct,W,H)}catch(e){console.error(e)}}
  const k=ss((ch-4800)/2200);if(k>0){for(let i=0;i<160;i++){const h1=hash(i,77),x=((h1%2000)-camX*.03)%W,y=((h1>>>11)%600-camY*.03)%H;if((h1>>>3)%100<k*100){g.fillStyle=(h1+Math.floor(now*3))%11?'#ffffff':'#9fd0ff';g.fillRect((x+W)%W|0,(y+H)%H|0,1,1+((h1>>>20)%9===0))}}}
  if(ch>6700){const t=ss((ch-6700)/600);for(let x=0;x<W;x+=2){const y0=H*.15+Math.sin(x*.03+now*.6-camX*.004)*10+Math.sin(x*.011-now*.3)*18+(1-t)*-60;for(let j=0;j<34;j+=2){if((x+j+fr)%4)continue;g.fillStyle=j<14?'#b07bff':'#5dffb0';g.fillRect(x,Math.round(y0+j),2,2)}}}
  if(ch>5500){const t=ss((ch-5500)/2400),base=H-H*.42*t+20*(1-t),Rp=W*2.2;for(let x=0;x<W;x+=2){const top=Math.round(base+(x-W/2)**2/(2*Rp));g.fillStyle='#3a7fd6';g.fillRect(x,top-6,2,2);g.fillStyle='#7fc8ff';g.fillRect(x,top-4,2,2);g.fillStyle='#bfe9ff';g.fillRect(x,top-2,2,2);g.fillStyle='#1f5fbf';g.fillRect(x,top,2,H-top);
    for(let y=top+2;y<H;y+=4){const h1=hash((x+camX*.05)>>3,y>>2);if(h1%7===0){g.fillStyle='#ffffff';g.fillRect(x,y,2,3)}else if(h1%13===0){g.fillStyle='#4f9a4a';g.fillRect(x,y,2,4)}}}}
  drawTowers(g,W,H);
  const hzy=Math.round(H-180+(WH-H/2-camY)*.12);if(hzy<H){g.fillStyle='#4da6e0';g.fillRect(0,hzy,W,H-hzy);g.fillStyle='#62b6ea';g.fillRect(0,hzy,W,2);for(let i=-1;i<W/260+1;i++){const ci=Math.floor(camX*.12/260)+i,h1=hash(ci,5);if(h1%3)continue;const c=farIsl[h1%3];blit(c,ci*260-camX*.12+(h1>>>8)%120,hzy-c.height+6)}
    for(let i=0;i<30;i++){const h1=hash(i,9);if((h1+Math.floor(now*2))%5)continue;g.fillStyle='#ffffff';g.fillRect((h1%W),hzy+4+(h1>>>9)%Math.max(1,H-hzy),3,1)}}
  for(const[p,cell,seed,far]of[[.22,170,11,1],[.5,140,23,0]]){const pcx=camX*p,pcy=camY*p;for(let j=Math.floor((pcy-H/2-60)/cell);j<=Math.floor((pcy+H/2+10)/cell);j++)for(let i=Math.floor((pcx-W/2-120)/cell);i<=Math.floor((pcx+W/2+10)/cell);i++){
    const h1=hash(i+seed*31,j*7+seed),py=j*cell+(h1>>>9)%cell,hh=SEA-py/p,bi=hh<1400?0:hh<2900?1:hh<4400?2:hh<5900?3:hh<6700?4:-1;if(bi<0||hh<120)continue;if(h1%10>=[3,7,8,5,2][bi])continue;
    const v=bgC[bi][(h1>>>4)%3],c=far?(bi===2&&(h1+Math.floor(now*4))%61===0?v.lit:v.far):v.mid;blit(c,i*cell+(h1>>>13)%cell-pcx+W/2,py-pcy+H/2)}if(far)drawBG(g,W,H)}
  {const M=window.SKYMORE;if(M&&M.back)try{M.back(g,cl,ct,W,H)}catch(e){console.error(e)}}
  const oz=SEA-6500-ct;if(oz>-60&&oz<H+60)for(let y=-40;y<40;y+=2){if((y>>1)%(Math.abs(y)<16?1:2))continue;g.fillStyle=Math.abs(y)<10?'#6fe0ff':'#3fa0d8';for(let x=(y>>1)&1;x<W;x+=Math.abs(y)<10?3:6)g.fillRect(x,oz+y,1,1)}
  for(const b of BANDS){const y0=b.y-ct;if(y0>H||y0+b.h<0)continue;const dir=b.v<0?-1:1,sp=Math.abs(b.v)*60*3;g.fillStyle='rgba(180,235,255,.16)';g.fillRect(0,y0,W,b.h);g.fillStyle='#d6f4ff';g.fillRect(0,y0,W,1);g.fillRect(0,y0+b.h-1,W,1);g.fillStyle='#bfe9ff';for(let y=0;y<b.h;y+=6)for(let x=(y/6&1)*4;x<W;x+=8)g.fillRect(x,y0+y,1,1);
    for(let i=0;i<46;i++){const h1=hash(i,b.y|0),L=14+(h1>>>20)%30,x=((h1%(W+160))+now*sp*(.6+(h1>>>5)%3*.25)*dir)%(W+160),xx=(x+W+160)%(W+160)-80;g.fillStyle=i&1?'#ffffff':'#7fe8ff';g.fillRect(xx|0,y0+(h1>>>12)%b.h,L,2)}
    g.fillStyle='#ffffff';for(let i=0;i<5;i++){const h1=hash(i+77,b.y|0),x=((h1%(W+200))+now*sp*.8*dir)%(W+200),xx=((x+W+200)%(W+200)-100)|0,cy=(y0+b.h*(.2+.15*i))|0;for(let k=0;k<7;k++){const o=k*2;g.fillRect(xx-dir*o,cy-k,3,2);g.fillRect(xx-dir*o,cy+k,3,2)}}}
  const sy0=SEA-ct;if(sy0<H){g.fillStyle='#1f86d1';g.fillRect(0,sy0,W,H-sy0);g.fillStyle='#176bb0';g.fillRect(0,sy0+24,W,H);g.fillStyle='#7fd0ff';g.fillRect(0,sy0,W,2);g.fillStyle='#ffffff';for(let x=-((cl+Math.floor(now*20))%12);x<W;x+=12)g.fillRect(x,sy0+(Math.floor(x/12+now*2)%2),5,1);for(let i=0;i<20;i++){const h1=hash(i,cl>>6);g.fillRect((h1%W),sy0+6+(h1>>>9)%30,2,1)}}
  for(const d of DECO){const x=d.x+d.ox-cl,y=d.y+d.oy-ct;if(x>W||y>H||x+d.c.width<0||y+d.c.height<0)continue;blit(d.c,x,y+(d.sat?Math.sin(now)*3:0));if(d.sat&&Math.floor(now*2)%2){g.fillStyle='#ff3030';g.fillRect(x+31,y-1+Math.round(Math.sin(now)*3),2,2)}}
  for(const a of AMB){const x=a.x-cl,y=a.y-ct;if(a.k==='kite'){const kx=a.ax+Math.sin(now*.7+a.ph)*30-cl,ky=a.ay-a.len+Math.sin(now*1.3+a.ph)*8-ct;if(kx<-80||kx>W+80||a.ay-ct<-20||ky>H+20)continue;line(a.ax-cl,a.ay-ct,kx+5,ky+10,'#2b2b3a',1);blit(kiteS[a.c],kx,ky);for(let i=1;i<5;i++){g.fillStyle=['#ff4d4d','#ffd23f','#4dd0ff'][i%3];g.fillRect(Math.round(kx+5+Math.sin(now*4+i)*3),Math.round(ky+11+i*4),2,2)}continue}
    if(x<-120||x>W+40||y<-60||y>H+40)continue;
    switch(a.k){case'bird':blit(birdS[(Math.floor(now*6+a.ph))%2],x,y,a.vx<0);break;case'fly':blit(flyS[a.c][Math.floor(now*10+a.ph)%2],x,y);break;case'plane':blit(planeS[fr>>1&1][a.vx<0?1:0],x,y);break;case'blimp':blit(blimpS[a.vx<0?1:0],x,y);break;
      case'balloon':blit(balloonS[a.c],x,y);break;case'glider':blit(gliderS,x,y,a.vx<0);break;case'wball':blit(wballS,x,y);break;
      case'liner':g.fillStyle='#ffffff';for(let i=0;i<a.trail.length;i+=1)if(i%2||i>a.trail.length-20)g.fillRect(Math.round(a.trail[i].x-cl),Math.round(a.trail[i].y-ct),3,2);blit(linerS,x,y,a.vx<0);break}}
  drawExtra(g,cl,ct,W,H,now);
  {const M=window.SKYMORE;if(M&&M.world)try{M.world(g,cl,ct,W,H)}catch(e){console.error(e)}}
  for(const h of HOOPS){const x=h.x-cl,y=h.y-20-ct;if(x>-20&&x<W&&y>-50&&y<H)blit(hoopS[h.cd>now?1:0],x,y)}
  for(const c of COINS){if(c.taken)continue;const x=c.x-cl,y=c.y-ct;if(x<-16||x>W+8||y<-16||y>H+8)continue;const s=c.big?coinS[c.t].big:coinS[c.t].fr[Math.floor(now*8+c.ph)%4];blit(s,Math.round(x-s.width/2),Math.round(y-s.height/2+(c.big?Math.sin(now*3)*2:0)))}
  for(const e of E){const x=e.x-cl,y=e.y-ct;if(x<-160||x>W+160||y<-120||y>H+120)continue;const r=e.chase?1:0;let fl=(e.vx||e.dir)<0;let c,yo=0;
    switch(e.k){case'gull':c=gullFr[(e.anim>>3)&1][r];break;case'hawk':case'eagle':case'tbird':{const set=e.k==='hawk'?hawkFr:e.k==='eagle'?eagleFr:tbirdFr;c=set[e.mode===1?2:(e.anim>>(e.k==='tbird'?4:3))&1][r];if(e.k==='tbird'&&e.anim%4===0)part(e.x+mr(-30,30),e.y+mr(-10,20),0,.5,16,'#ffe14a',1);break}
      case'drone':c=droneFr[(e.anim>>1)&1][r];if(Math.floor(now*4)%2){g.fillStyle='#ff3040';g.fillRect(Math.round(x),Math.round(y-6),2,2)}break;case'spirit':c=spiritFr[e.charge>0&&e.charge%6<3?1:0][r];break;case'jet':case'bjet':c=(e.k==='jet'?jetFr:fl?bjetFrM:bjetFr)[r];if(e.k==='bjet'&&fl)fl=false;break;
      case'heli':c=heliFr[(e.anim>>1)&1][r];break;case'ship':case'fcb':c=(e.k==='ship'?shipFr:fl?fcbFrM:fcbFr)[(e.anim>>2)&1][r];yo=-20;if(e.k==='fcb'&&fl)fl=false;break}
    blit(c,Math.round(x-c.width/2),Math.round(y-c.height/2+yo),fl);
    if(e.k==='ship')for(const px of[30,56])blit(pirateS,Math.round(x-c.width/2+(fl?100-px-7:px)),Math.round(y+yo-c.height/2+30+Math.sin(now*4+px)));
    if(e.k==='fcb'){for(const px of[40,52])blit(agentS,Math.round(x-c.width/2+px),Math.round(y+yo-c.height/2+31));if(e.chase&&Math.floor(now*2)%2){g.fillStyle='#fff6a0';for(let i=0;i<40;i+=2)g.fillRect(Math.round(x+Math.sign(P.x-e.x)*i*.5),Math.round(y+10+i),1+(i>>3),1)}}
    if(e.k==='heli')blit(agentS,Math.round(x-c.width/2+(fl?24:17)),Math.round(y-c.height/2+8),fl);
    if(e.k==='spirit'&&e.charge>0){g.fillStyle=e.charge%4<2?'#ffe14a':'#ffffff';g.fillRect(Math.round(e.tx-cl-1),Math.round(e.ty-ct-1),3,3)}
    bang(g,Math.round(x),Math.round(y-c.height/2+yo-4),e);if(e.sayT>0&&e.sayC)bubble(g,x,y-c.height/2+yo-14,e.sayC)}
  for(const p of PR){const x=p.x-cl,y=p.y-ct;if(x<-10||x>W+10||y<-10||y>H+10)continue;const c=p.kind==='ball'?ballS:p.kind==='pel'?pelS:p.kind==='bul'?bulS:p.kind==='dart'?dartS:p.kind==='net'?netS:orbFr[fr>>2&1];blit(c,Math.round(x-c.width/2),Math.round(y-c.height/2),p.vx<0)}
  for(const s2 of STR)if(s2.t>0&&s2.t%6<3){g.fillStyle='#fff6a0';for(let y=0;y<H;y+=6)g.fillRect(Math.round(s2.x-cl),y,1,3)}
  for(const b of BOLTS)bolt(b,cl,ct);
  // player
  const s=S(),tier=Math.min(2,s.wings),inp=api.input();
  if(!(P.dead&&!CUT)){const wf=CUT?(fr>>2)%5:P.ground?6:P.wingT<12?[0,1,2,3,4,4,3,2,1,1,0,0][P.wingT]:P.vy>0&&(inp.l||inp.r)?5:inp.d?4:2,ang=CUT?0:(()=>{const tg=clamp(P.vx*17+(P.vy<-1?P.vx*4:0),-78,78);P.sang=(P.sang||0)+(tg-(P.sang||0))*.18;return Math.round(P.sang/6)*6})(),hf=P.wingT<12||P.dash>0?1+((fr>>3)&1):0,c=heroComp(hf,wf,tier,ang);
    const cm=P.camo>0&&!CUT;if(!cm)for(const t of P.trail)if(t.l%3===0)blit(c.s,Math.round(t.x-cl-44),Math.round(t.y-ct-44));
    if(!(P.inv>0&&!CUT&&Math.floor(P.inv/4)%2)){if(cm)g.globalAlpha=.35;blit(c.n,Math.round(P.x-cl-44),Math.round(P.y-ct-44));g.globalAlpha=1}
    if(cm){const sc=mixA(skyAt(SEA-P.y),'#ffffff',.45),hx=Math.round(P.x-cl),hy=Math.round(P.y-ct);g.fillStyle=sc;for(let i=0;i<10;i++){const a=i*.628+now*1.7,r=13+Math.sin(now*5+i*1.9)*3;if((i+(fr>>3))%3)g.fillRect(hx+Math.round(Math.cos(a)*r),hy+Math.round(Math.sin(a)*r*1.15),1+(i&1),1+(i&1))}}
    if(P.hitT>0){const p=1-P.hitT/10,hx=P.x-cl,hy=P.y-ct;for(let k=0;k<=16;k++){const q=k/16;if(q>p+.15||q<p-.55)continue;const a=-1.7+3.4*q,ca=Math.cos(a)*P.face,sa=Math.sin(a);for(const[r,col]of[[27,OL],[25,'#ffffff'],[23,'#bfe8ff']]){g.fillStyle=col;g.fillRect(Math.round(hx+ca*r)-1,Math.round(hy+sa*r)-1,col===OL?3:2,col===OL?3:2)}}}
    if(CUT)blit(suitS,Math.round(P.x-cl-12),Math.round(P.y-ct-14));if(P.net>0)blit(netS,Math.round(P.x-cl-4),Math.round(P.y-ct-6))}
  for(const f of FE)blit((f.f<0?FSPR.l:FSPR.r)[(f.ph>>2)&1],Math.round(f.x-cl-6),Math.round(f.y-ct-2));
  for(const z of FZ)for(const[c,w]of[[OL,3],['#4fe8ff',1]])for(let i=0;i+1<z.pts.length;i++)line(z.pts[i][0]-cl,z.pts[i][1]-ct,z.pts[i+1][0]-cl,z.pts[i+1][1]-ct,c,w);
  if(fHold&&S().feather>0&&!P.dead){const rr=fCharge<FCHARGE&&fCD<=0?fCharge/FCHARGE:fCD>0?1-fCD/featherCD(S().feather):1,hx=P.x-cl,hy=P.y-ct,rdy=rr>=1&&fCD<=0;g.lineWidth=4;g.strokeStyle=OL;g.beginPath();g.arc(hx,hy,24,0,6.2832);g.stroke();g.lineWidth=2;g.strokeStyle=rdy?'#ffffff':'#4fe8ff';g.beginPath();g.arc(hx,hy,24,-1.5708,-1.5708+6.2832*Math.max(.02,rr));g.stroke();g.lineWidth=1}
  for(const c of INK){const a=c.t<20?1:1-(c.t-20)/100,k=1+c.t/60;g.globalAlpha=Math.max(0,a)*.85;for(const p of c.ps){const px=c.x+p.x*k-cl,py=c.y+p.y*k-ct,r=p.r*k;g.beginPath();g.arc(px,py,r,0,6.2832);g.fillStyle=p.c;g.fill();g.lineWidth=1;g.strokeStyle='#120a1c';g.stroke()}}g.globalAlpha=1;for(const e of E)if(e.blind&&e.conf>0)qmark(g,Math.round(e.x-cl),Math.round(e.y-ct-(ET[e.k].r||10)-12));
  for(const p of PRT){g.fillStyle=p.c;g.fillRect(Math.round(p.x-cl),Math.round(p.y-ct),p.s,p.s)}for(const f of FT)blit(f.c,Math.round(f.x-cl-f.c.width/2),Math.round(f.y-ct));
  {const M=window.SKYMORE;if(M&&M.fore)try{M.fore(g,cl,ct,W,H)}catch(e){console.error(e)}}
  if(Math.abs(ch-3650)<800&&!inEye()){const n=Math.round(110*(1-Math.abs(ch-3650)/800));g.fillStyle='#9fb4d8';for(let i=0;i<n;i++){const h1=hash(i,3);const x=((h1%997)/997*(W+40)+now*90-camX*.2)%(W+40),y=((h1>>>10)%1000/1000*H+now*360)%H;g.fillRect(Math.round((x+W+40)%(W+40)-20),Math.round(y),1,5)}}
  if(flash>0){g.fillStyle=flash>2?'#ffffff':'#e8ecff';for(let y=flash>2?0:fr%2;y<H;y+=flash>2?1:2)g.fillRect(0,y,W,1)}
  drawPoint(cl,ct,W,H);if(CUT&&CUT.t>200){if(CUT.t>212){g.fillStyle='#04040e';g.fillRect(0,0,W,H);for(let i=0;i<90;i++){const h1=hash(i,1);g.fillStyle='#ffffff';g.fillRect(h1%W,(h1>>>9)%H,1,1)}}const a=textC('ACT III: SPACE','#ffffff',4),b2=textC('ASTRONAUT SUIT ACQUIRED','#7fe8ff',1);
    if(CUT.t>216){blit(a,Math.round(W/2-a.width/2),Math.round(H/2-a.height/2-6));blit(b2,Math.round(W/2-b2.width/2),Math.round(H/2+a.height/2))}}}
// ---------- module ----------
function enter(from){S();if(typeof api.save.skyCoins!=='number')api.save.skyCoins=0;resetPlayer();CUT=null;
  if(from==='sea'){P.y=SEA+20;P.vy=-9.5;splash(P.x);api.toast('You burst out of the sea! Collect '+SUIT_COST.toLocaleString()+' SKY COINS for an ASTRONAUT SUIT.');radioOnce('start','Agent K: Director, the squid left the water. It has... wings.')}
  if(DEBUG){const L=+QS.get('skylayer');if(QS.get('skylayer')){P.y=yOf((LB[L]+LB[L+1])/2);P.x=+(QS.get('skyx')||3000)}if(QS.get('skycoins'))api.save.skyCoins+=+QS.get('skycoins');camX=P.x;camY=P.y;
    window.__sky={FE,get fc(){return[fHold,fCharge,fCD,fShots]},P,E,S,hurt,COINS,heat,startLaunch,mk,ST,tgt,setObj,XT,PILOT,SCOUT,STN,CMD,AMB,get pt(){return{n:ptN,d:ptD}},get nDisc(){return DISCN},missions,BANDS}}
  setObj(1);if(from!=='respawn'&&ST().step===0&&!ST().hi){ST().hi=1;api.store();radio('SSF Pilot Squidley','Squid Space Force calling the flying squid! Meet me over the islands, I am circling in the teal biplane.')}
  discover(AREAS[0][0],AREAS[0][1])}
function respawn(){const s=S();api.save.skyCoins=0;s.wings=s.tank=s.magnet=s.rod=s.glide=0;api.store();for(const id of['m300','m2000','m4000','m6000','m8500'])radioDone.delete(id);resetPlayer();setObj(1)}
function shopItems(){const s=S(),it=[],run=' Kept when you die.';
  for(const[k,name,costs,descs]of[['glide','Glide Membrane',[1500,4500,11250],['Falling is a little slower.','Falling is much slower.','You drift down like a feather.']]])
    for(let i=0;i<costs.length&&i<=s[k];i++)it.push({id:'sky_'+k+(i+1),name:name+(i?' II':' I'),desc:descs[i]+run,cost:costs[i],cur:'skyCoins',owned:s[k]>i,buy(){s[k]=Math.max(s[k],i+1);api.store();api.toast(name+' upgraded!')}});
  it.push({id:'sky_rod',name:'Lightning Rod Hat',desc:'Lightning and ball lightning do half damage.'+run,cost:2000,cur:'skyCoins',owned:!!s.rod,buy(){s.rod=1;api.store()}});
  it.push({id:'sky_suit',name:'Astronaut Suit',desc:'Survive the edge of space. Unlocks ACT III: SPACE.',cost:(typeof api.peaceful==='function'&&api.peaceful())?0:SUIT_COST,cur:'skyCoins',owned:!!s.suit,buy(){s.suit=1;api.store();startLaunch()}});return it}
function missions(){const st=ST().step,m=OBJ.map((t,i)=>({t,state:i<st?'done':i===st?'active':'todo',side:false}));
  m.push({t:'Buy the Astronaut Suit ('+SUIT_COST.toLocaleString('en-US')+' sky coins)',state:S().suit?'done':st>=6?'active':'todo',side:false});
  const M=window.SKYMORE;if(M&&typeof M.missions==='function')try{for(const q of M.missions()||[])m.push(Object.assign({side:true},q))}catch(e){console.error(e)}return m}
let DISCN=0;
// register every sky discovery up front so the shop lists them as ??? until found
if(typeof api.addDisc==='function'){const M=window.SKYMORE,seen=new Set(),reg=(t,d)=>{if(M&&M.ren){const r=M.ren(t,d);t=r[0];d=r[1]}if(seen.has(t))return;seen.add(t);DISCN++;api.addDisc(t,d)};
  for(const a of AREAS)reg(a[0],a[1]);for(const k in ET)reg(ET[k].disc[0],ET[k].disc[1]);for(const m of LM)reg(m.name,m.desc);for(const e of EGGS)reg(e[0],e[1]);
  for(const[t,d]of[['Jet Stream Current','A river of wind. Ride it and you fly at 300 km/h.'],['Edge of Space','The sky turns black. Space is right there... but you need a suit to go further.'],['Ozone Glow','The ozone layer shimmers around you, soaking up the harsh sunlight.'],['Aurora Curtain','Green and violet curtains of light ripple across the sky.'],['Golden Mega-Coin','A giant sky coin worth 20 normal ones. They respawn every few minutes.'],['The Squidyear Blimp','A big friendly blimp. Bouncy, too.'],['Airliner','Flight SQ-2000. The passengers are filming you.'],['Hot-Air Balloon Race','The first crewed hot-air balloon flight was in Paris in 1783, in a balloon built by the Montgolfier brothers.']])reg(t,d)}
return{enter,update,draw,respawn,shopItems,missions,mapInfo:()=>({w:WW,h:WH,x:P.x,y:P.y,places:AREAS.map((a,i)=>[a[0],0,WW,yOf(LB[i+1]),yOf(LB[i])])})}};
