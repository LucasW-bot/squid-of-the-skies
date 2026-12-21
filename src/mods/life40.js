// 40-life.js - more real sea species (many kinds, only a few of each) and hidden secrets for Squid of the Skies.
// Sizes follow the e794 scale (length px ~ 25 * metres^0.6; the squid is about 0.8 m). All animals here are harmless.
// Secrets are original homages (tropes, real history, public-domain stories). Placement uses private seeded rngs only.
(window.SQUID_MODS=window.SQUID_MODS||[]).push(function(api){
'use strict';
const SY=api.SY,WW=api.WW,WH=api.WH,FB=api.FB,Z=api.ZONES||{},OL=api.OL,hash=api.hash,mixA=api.mixA,S=api.S,isFloor=api.isFloor,yAt=api.yAt,meters=api.meters;
const spr=(rows,pal,ol)=>{const c=ol===undefined?api.spr(rows,pal):api.spr(rows,pal,ol);c._r=rows;c._p=pal;return c};  // keeps the rows so a sprite can be rebuilt smaller
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const faR=rng(4040),U=rng(4141),egR=rng(1313);            // load placement, runtime wobble, secret sprites
const lr=(a,b)=>a+faR()*(b-a),rr=(a,b)=>a+U()*(b-a),egr=(a,b)=>a+egR()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const fb=x=>FB[x<0?0:x>=WW?WW-1:x|0];
const tlOf=m=>Math.max(7,Math.round(25*Math.pow(m,.6)));      // true length in px for a length in metres
let ctx=null,cx=0,cy=0,T=0,W=420,H=270,P={x:0,y:0};
const ICE0=11800,SMOKERS=[3950,4100,5280,5400,10560,10640,11480,2140,2420];
// ---- sprite code ported from the earlier packs (fauna.js, deep.js, eggs.js)
function faG(w,h){const g=[];for(let y=0;y<h;y++)g.push(new Array(w).fill('.'));g.w=w;g.h=h;g.tp=new Array(w).fill(-1);g.bt=new Array(w).fill(-1);return g}
function faP(g,x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<g.w&&y<g.h)g[y][x]=c}
function faPoly(g,pts,c){let y0=1e9,y1=-1e9;for(const p of pts){if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}
  for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const yc=y+.5,xs=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
    xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.round(xs[k]);x<Math.max(Math.round(xs[k+1]),Math.round(xs[k])+1);x++)faP(g,x,y,c)}}
function faEl(g,cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)faP(g,x,y,c)}}
function faLn(g,x0,y0,x1,y1,c){const n=Math.max(1,Math.round(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)faP(g,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c)}
function faBody(g,x0,x1,cy,ht,hb,m,a,b,c){for(let x=x0;x<=x1;x++){const t=(x-x0)/(x1-x0),f=t<m?a+(1-a)*Math.sin(Math.PI/2*t/m):Math.pow(Math.max(0,1-((t-m)/(1-m))**2),b);
  const y0=Math.round(cy-ht*f),y1=Math.round(cy+hb*f);for(let y=y0;y<=y1;y++)faP(g,x,y,c);g.tp[x]=y0;g.bt[x]=y1}}
function faRe(g,f){for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){const c=g[y][x];if(c==='.')continue;const n=f(x,y,c);if(n)g[y][x]=n}}
function faShade(g,from,frac,to){for(let x=0;x<g.w;x++){if(g.tp[x]<0)continue;const lim=g.tp[x]+(g.bt[x]-g.tp[x])*frac;for(let y=Math.ceil(lim);y<=g.bt[x];y++)if(g[y]&&g[y][x]===from)g[y][x]=to}}
const faTop=(g,x)=>g.tp[x|0],faBot=(g,x)=>g.bt[x|0];
const faS=(g,pal)=>{const rows=g.map(r=>r.join(''));const c=spr(rows,pal);c._r=rows;c._p=pal;return c};
const faH=(x,y,n)=>hash(x*7+3,y*13+n)%100;

const faIdol=spr(["ww.........",".www.......","...ww......","....kwy....","...kkwyyk..","k.kkwyykww.","kkkkwyykwwo","k.kkwyykww.","...kkwyyk..","....kwy...."],{w:'#f4f4ee',k:'#1a1a1a',y:'#ffd23f',o:'#ff8a3d'});
const faYTang=spr(["...yyy....","..yyyyy...","y.yyyyyy..","yywyyyykyy","y.yyyyyyy.","..yyyyyy..","...yyy...."],{y:'#ffe43a',w:'#ffffff',k:'#111111'});
const faMandarin=spr(["...ob...","o.bobok.","oobobobb","o.obobo.","...o.o.."],{b:'#2a6aff',o:'#ff8a1a',k:'#111111'});
const faTrigger=spr(["......k........",".....kkk.......","k...kkyyyy.....","kk.kkyykyyyk...","kkkkkkyyyyykkk.","kkkkkkkkkkkekko","kk.kwkkwkkkkkk.","k...kwwkkwwkk..",".....wwkkww....","......kkk......"],{k:'#1c2340',y:'#ffd23f',w:'#ffffff',e:'#ffffff',o:'#ff8a3d'});
const faBox=spr(["...yyyyyyyy..","..yykyyykyyy.","y.yyyyykyyyey","yyykyyyyyykyy","y.yyyykyyyyyo","..ykyyyyykyy.","...yyyyyyyy.."],{y:'#ffd21f',k:'#1a1a1a',e:'#ffffff',o:'#ff8a3d'});
const faWrasse=spr(["b.bbbbb.","kkkkkkkk","b.wwwww."],{b:'#3a8aff',k:'#141a2a',w:'#f0f6ff'});
const faGaribaldi=spr(["...oooooo...","..oooooooo..","o.ooooookoo.","oooooooooooo","o.oooooooooo","..oooooooo..","....oo.oo..."],{o:'#ff7a12',k:'#111111'});
const faChar=spr(["...gggggggg......","g.ggwggwgggggg...","gggwggwggggggkgg.","g.ooooooooooooooo","...oo.ooo.ooo...."],{g:'#5a7a4a',w:'#e8f0d0',o:'#ff6a3a',k:'#111111'});
const faCookie=spr(["..ddddddddddddd..","d.dddddddddddddkd","ddkkkkdddddddddd.","d.lllllllllllll..","....l..l........"],{d:'#6a5a4a',k:'#2a2018',l:'#9ae8ff'});
const faLizard=spr(["....gggggggg........","g.ggggdggggggdgggg..","ggggdggggdgggggggkgg","g.wwwwwwwwwwwwwwwmmm","....w.......ww......"],{g:'#6a6a58',d:'#3a3a30',w:'#c8c4b0',k:'#ffe066',m:'#f4f0e0'});
const faAmph=spr(["......aaaa..e","...aaAaAaaaak","..aAaAaAaAaa.",".aAaAaAaAaa..","aa.l.l.l.l...","a..l.l.l..l.."],{a:'#f2d8d0',A:'#d8aca4',l:'#e8c4bc',k:'#111111',e:'#e8c4bc'});
const faPyro=spr([".p.p.p.p.p.p.p.p.p.","ppPpPpPpPpPpPpPpPpp","pPpPpPpPpPpPpPpPppo","ppPpPpPpPpPpPpPpPpp",".p.p.p.p.p.p.p.p.p."],{p:'#e88aa8',P:'#ffc4d8',o:'#3a1a2a'});
const faCShrimp=spr(["a.......","a....aa.",".rwrwrrk","r.r.r.r."],{a:'#ffffff',r:'#e8302a',w:'#ffffff',k:'#111111'});
const faMantis=[spr(["..g.ggb..","oggrgggbk","o.y.y.yr."],{g:'#2fc46a',b:'#2a6aff',r:'#ff3a5a',o:'#ff8a1a',y:'#ffd23f',k:'#111111'}),spr(["..g.ggbr.","oggrgggbk","o.y.y.y..",".......r."],{g:'#2fc46a',b:'#2a6aff',r:'#ff3a5a',o:'#ff8a1a',y:'#ffd23f',k:'#111111'})];
function faFin(g,fx,rx,ax,ay,up=1,c='b'){const yb=x=>up?g.tp[x]+1:g.bt[x]-1;faPoly(g,[[fx,yb(fx)],[ax,ay],[rx,yb(rx)]],c)}
const faSpots=(g,from,to,n,k)=>faRe(g,(x,y,c)=>c===from&&faH(x,y,k)<n?to:0);
const faPorc=(()=>{const g=faG(17,12);faPoly(g,[[3,6],[0,3],[0,9],[3,7]],'t');faEl(g,9,6,7,4.3,'t');
  for(let a=0;a<6.28;a+=.45){if(Math.cos(a)>.75)continue;faP(g,9+Math.cos(a)*8.3,6+Math.sin(a)*5.4,'s')}
  faRe(g,(x,y,c)=>c==='t'&&y>=8&&x>3?'w':0);faSpots(g,'t','d',16,1);faEl(g,13,4.5,1.4,1.4,'e');faP(g,13,4,'k');faP(g,16,6,'k');
  return faS(g,{t:'#c8a86a',d:'#5a4a2a',w:'#f4ecd8',s:'#e8d8b0',e:'#ffffff',k:'#111111'})})();
const faFrogs=[['#ffcf3a','#d89a1a','#ff8a8a'],['#ff7ab0','#c84a80','#ffe0f0'],['#ff8a2a','#b85a1a','#ffe08a']].map(([b,d,l])=>{const g=faG(13,11);faEl(g,6,5.5,5.6,4.6,'b');
  faPoly(g,[[4,9],[2,10],[7,10]],'b');faPoly(g,[[9,8],[8,10],[11,10]],'b');faPoly(g,[[1,4],[0,2],[0,7]],'b');faLn(g,10,0,9,1,'d');faP(g,11,0,'l');
  faSpots(g,'b','d',22,2);faLn(g,9,3,12,4,'k');faP(g,9,5,'k');return faS(g,{b,d,l,k:'#111111'})});
const faStone=(()=>{const g=faG(14,6);faEl(g,7,3.6,7,2.6,'s');faEl(g,3,2,1.6,1.4,'s');faEl(g,8,1.5,2,1.3,'s');faEl(g,12,2.5,1.5,1.3,'s');
  faSpots(g,'s','d',26,3);faSpots(g,'s','o',14,4);faP(g,10,1,'k');faP(g,12,1,'k');faLn(g,12,3,13,2,'k');
  return faS(g,{s:'#7a6a5a',d:'#4a3e34',o:'#b87a4a',k:'#111111'})})();
const faFlounder=(()=>{const g=faG(16,4);faEl(g,7.5,2.2,7.6,1.9,'t');faP(g,12,0,'e');faP(g,14,1,'e');faSpots(g,'t','r',16,5);faSpots(g,'t','d',12,6);
  return faS(g,{t:'#dcc08a',r:'#6aa8e8',d:'#b89a62',e:'#2a2a2a'})})();
function faEdge(g,from,to){const e=[];for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++)if(g[y][x]===from&&[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>!g[y+b]||!g[y+b][x+a]||g[y+b][x+a]==='.'))e.push([x,y]);for(const [x,y] of e)g[y][x]=to}
const faDancer=[0,1].map(f=>{const g=faG(15,9);faEl(g,7,4.5,6.5,2.4,'r');
  if(!f){faPoly(g,[[1,4],[2,1],[5,0],[9,2],[12,0],[14,4]],'r');faPoly(g,[[1,5],[3,8],[6,7],[9,9],[12,7],[14,5]],'r')}else{faPoly(g,[[1,4],[3,1],[6,2],[9,0],[13,2],[14,4]],'r');faPoly(g,[[1,5],[2,8],[6,9],[9,7],[12,8],[14,5]],'r')}
  faEdge(g,'r','w');faP(g,13,4,'o');faP(g,1,4,'o');faP(g,12,3,'k');return faS(g,{r:'#e8203a',w:'#ffe0e8',o:'#ff9a4a',k:'#5a0a14'})});
const faGrouperC=(()=>{const g=faG(30,15),cy=7;faEl(g,3.5,cy,3.5,5.2,'f');faBody(g,5,29,cy,6,5.5,.45,.5,.55,'b');
  faPoly(g,[[9,faTop(g,9)+1],[11,1],[16,0],[21,.5],[24,faTop(g,24)+1]],'f');faPoly(g,[[8,faBot(g,8)-1],[10,14],[14,13],[15,faBot(g,15)-1]],'f');
  faShade(g,'b',.68,'s');faRe(g,(x,y,c)=>c==='b'&&(faH(x,y,1)<22||((x+y*2)%9<2&&faH(x,y,2)<60))?'d':0);faEl(g,19,cy+2.5,3,1.8,'f');
  faLn(g,23,cy+2,29,cy+1,'k');faLn(g,24,cy+3,29,cy+2,'l');faP(g,25,cy-2,'e');
  return faS(g,{b:'#9a8a52',d:'#5e5030',s:'#e0d29a',f:'#6e6038',k:'#2a2014',l:'#c8b47a',e:'#111111'})})();
const faSheep=(()=>{const g=faG(28,12),cy=6;faPoly(g,[[5,cy-1],[0,cy-4],[1,cy],[0,cy+4],[5,cy+1]],'r');faBody(g,4,27,cy,5,4.5,.55,.35,.5,'r');faEl(g,23,cy-3,3,2.2,'r');
  faPoly(g,[[7,faTop(g,7)],[9,1],[18,1],[21,faTop(g,21)]],'r');faPoly(g,[[8,faBot(g,8)],[10,11],[14,11],[15,faBot(g,15)]],'r');
  faRe(g,(x,y,c)=>x>=20||x<=7?'k':0);faRe(g,(x,y,c)=>x>=21&&y>=cy+1?'w':0);faP(g,24,cy-2,'e');faP(g,27,cy+1,'t');
  return faS(g,{r:'#e8506a',k:'#1e1a22',w:'#f4f4f4',e:'#ff3a3a',t:'#ffffff'})})();
const faLeo=(()=>{const g=faG(40,10),cy=4;faPoly(g,[[9,cy-1],[0,cy-3],[1,cy-1],[4,cy+1],[2,cy+3],[9,cy+2]],'b');faBody(g,6,39,cy,2.6,2.4,.42,.3,.9,'b');
  faFin(g,27,23,21,0);faFin(g,15,12,11,1);faFin(g,31,28,25,9,0);faShade(g,'b',.6,'s');faRe(g,(x,y,c)=>c==='b'&&y<=cy&&x%6<2&&x>3?'d':0);faSpots(g,'b','d',14,4);faP(g,35,cy-1,'k');
  return faS(g,{b:'#9a9488',d:'#3a3630',s:'#e8e2d8',k:'#111111'})})();
const faWSharkC=[0,1].map(op=>{const g=faG(90,23),cy=12;faPoly(g,[[14,cy-2],[3,0],[0,0],[8,cy],[2,cy+8],[5,cy+8],[14,cy+3]],'b');faBody(g,10,89,cy,7,6,.6,.22,.3,'b');
  faFin(g,57,48,46,0);faFin(g,28,23,22,faTop(g,23)-3);faPoly(g,[[66,faBot(g,66)-1],[54,22],[58,22],[70,faBot(g,70)-1]],'b');faShade(g,'b',.62,'s');
  faRe(g,(x,y,c)=>c==='b'&&x>18&&x<80&&(y===cy-2||y===cy-4)?'r':0);
  faRe(g,(x,y,c)=>(c==='b'||c==='r')?(y%2===0&&(x+(y%4?2:0))%4===0?'w':(x%8===5&&y<cy+2?'v':0)):0);
  for(let i=0;i<5;i++)faLn(g,72+i*2,cy-3,72+i*2,cy+3,'g');
  if(op)faPoly(g,[[89,cy-1],[83,cy+1],[89,cy+4]],'m');else faLn(g,84,cy+1,89,cy+1,'k');faP(g,85,cy-2,'k');
  return faS(g,{b:'#3a5878',r:'#4a6a8c',v:'#6a88a8',w:'#e8f0f6',s:'#dfe6ec',g:'#2a3a50',m:'#8a2a3a',k:'#111111'})});
const faBaskC=(()=>{const g=faG(68,21),cy=11;faPoly(g,[[12,cy-1],[2,0],[0,1],[7,cy+1],[2,cy+8],[5,cy+8],[12,cy+3]],'b');faBody(g,9,67,cy,6,5.5,.55,.2,1.3,'b');
  faFin(g,44,35,34,0);faFin(g,22,18,17,faTop(g,18)-2);faPoly(g,[[46,faBot(g,46)-1],[38,20],[42,20],[50,faBot(g,50)-1]],'b');faShade(g,'b',.7,'s');faSpots(g,'b','d',12,5);
  for(let i=0;i<5;i++){const x=Math.round(44+i*2.4);faLn(g,x,faTop(g,x)+1,x,faBot(g,x)-1,'g')}
  faPoly(g,[[66,cy-1],[56,cy-2],[54,cy+4],[63,cy+6]],'m');faRe(g,(x,y,c)=>c==='m'&&x%2===0&&x<62?'r':0);faP(g,63,cy-3,'k');
  return faS(g,{b:'#5e5a5a',d:'#4a4646',s:'#a8a29e',g:'#2e2a2a',m:'#3a1a20',r:'#e8dcd0',k:'#111111'})})();
const faTiger=(()=>{const g=faG(82,20),cy=9;faPoly(g,[[18,cy-2],[3,0],[0,0],[10,cy],[5,cy+7],[9,cy+7],[18,cy+2]],'b');faBody(g,14,81,cy,6,5,.5,.14,.6,'b');
  faFin(g,57,47,45,0);faFin(g,28,24,22,faTop(g,24)-3);faFin(g,63,56,50,19,0);faFin(g,34,30,28,faBot(g,30)+3,0);faFin(g,25,22,20,faBot(g,22)+3,0);faShade(g,'b',.62,'s');
  faRe(g,(x,y,c)=>c==='b'&&x>8&&x<70&&(x+(y>>1))%7<2?'d':0);for(let i=0;i<5;i++)faLn(g,64+i*2,cy-2,64+i*2,cy+2,'g');faP(g,75,cy-2,'k');faLn(g,72,cy+3,78,cy+3,'g');
  return faS(g,{b:'#7d8a8c',d:'#4a5254',s:'#ecebe4',g:'#3a4244',k:'#111111'})})();
const faWhitetip=(()=>{const g=faG(66,22),cy=8;faPoly(g,[[15,cy-2],[3,0],[0,0],[8,cy],[4,cy+7],[7,cy+7],[15,cy+2]],'b');faBody(g,12,65,cy,5,4,.5,.14,.7,'b');
  faPoly(g,[[44,faTop(g,44)+1],[40,0],[35,0],[33,1],[34,faTop(g,34)+1]],'b');faPoly(g,[[49,faBot(g,49)-1],[32,21],[28,21],[41,faBot(g,41)-1]],'b');
  faShade(g,'b',.6,'s');faRe(g,(x,y,c)=>c==='b'&&(y<=1||y>=19||(x<3&&(y<3||y>cy+4)))?'w':0);for(let i=0;i<5;i++)faLn(g,52+i*2,cy-2,52+i*2,cy+2,'g');faP(g,60,cy-1,'k');
  return faS(g,{b:'#8a8270',s:'#ece8de',w:'#ffffff',g:'#4a4438',k:'#111111'})})();
const faThresher=(()=>{const g=faG(90,20),cy=11;faPoly(g,[[44,cy-3],[30,cy-5],[16,cy-7],[6,cy-9],[0,cy-11],[1,cy-9],[8,cy-7],[18,cy-5],[30,cy-3],[44,cy+1]],'b');
  faPoly(g,[[44,cy],[38,cy+4],[41,cy+4],[47,cy+2]],'b');faBody(g,40,89,cy,6,5,.5,.18,.8,'b');faFin(g,70,64,62,faTop(g,64)-6);faFin(g,73,68,60,19,0);faFin(g,50,47,46,faTop(g,47)-2);
  faShade(g,'b',.6,'s');for(let i=0;i<3;i++)faLn(g,74+i*2,cy-2,74+i*2,cy+2,"g");faP(g,82,cy-2,'w');faP(g,83,cy-2,'k');faP(g,82,cy-1,'k');faP(g,83,cy-1,'k');
  return faS(g,{b:'#7c6aa4',s:'#eeeaf4',g:'#433a62',w:'#ffffff',k:'#111111'})})();
const faSleeper=(()=>{const g=faG(88,18),cy=8;faPoly(g,[[10,cy-2],[0,cy-5],[1,cy-2],[4,cy+1],[1,cy+4],[10,cy+2]],'b');faBody(g,6,87,cy,6,6,.5,.3,.7,'b');
  faFin(g,48,44,43,faTop(g,44)-2);faFin(g,30,26,25,faTop(g,26)-2);faFin(g,72,68,63,faBot(g,68)+4,0);faShade(g,'b',.75,'s');faSpots(g,'b','d',10,6);
  for(let i=0;i<5;i++)faLn(g,73+i,cy-1,73+i,cy+2,'g');faP(g,82,cy-2,'e');return faS(g,{b:'#3e3a3c',d:'#2a2628',s:'#5a5456',g:'#1e1a1c',e:'#8af0d8'})})();
const faMarlin=(()=>{const g=faG(81,22),cy=12;faPoly(g,[[11,cy-1],[2,1],[0,1],[6,cy],[0,cy+9],[2,cy+9],[11,cy+1]],'d');faBody(g,9,68,cy,5.5,5,.45,.1,1.2,'b');faLn(g,66,cy-1,80,cy-1,'d');
  faPoly(g,[[60,faTop(g,60)+1],[54,1],[50,2],[48,faTop(g,48)-2],[20,faTop(g,20)-1],[18,faTop(g,18)+1]],'d');faFin(g,58,55,47,faBot(g,55)+5,0,'d');faFin(g,30,26,23,faBot(g,26)+4,0,'d');
  faShade(g,'b',.5,'s');faRe(g,(x,y,c)=>(c==='b'||c==='s')&&x>14&&x<56&&x%6===0&&y<cy+3?'v':0);faP(g,63,cy-1,'k');
  return faS(g,{b:'#1f3f8a',d:'#16306a',s:'#d8e4f0',v:'#7ab8ff',k:'#111111'})})();
const faSail=[1,0].map(up=>{const g=faG(66,24),cy=15;faPoly(g,[[10,cy-1],[2,cy-9],[0,cy-9],[5,cy],[0,cy+8],[2,cy+8],[10,cy+1]],'d');faBody(g,8,56,cy,4,3.6,.45,.1,1.2,'b');faLn(g,55,cy-1,65,cy-1,'d');
  if(up)faPoly(g,[[50,faTop(g,50)+1],[46,0],[38,0],[28,2],[20,6],[16,faTop(g,16)]],'S');else faPoly(g,[[50,faTop(g,50)+1],[44,faTop(g,44)-3],[16,faTop(g,16)-1],[16,faTop(g,16)+1]],'S');
  faRe(g,(x,y,c)=>c==='S'&&(x+y)%4===0?'k':0);faLn(g,46,faBot(g,46)+1,38,faBot(g,46)+5,'d');faShade(g,'b',.5,'s');faRe(g,(x,y,c)=>(c==='b'||c==='s')&&x%5===0&&x>12&&x<50&&y<=cy+1?'v':0);faP(g,51,cy-1,'k');
  return faS(g,{b:'#2a5aa8',d:'#1a3a7a',S:'#2a3a9a',s:'#e0e8f0',v:'#8ac8ff',k:'#111111'})});
const faMahi=(()=>{const g=faG(34,12),cy=6;faPoly(g,[[6,cy-1],[1,0],[0,0],[3,cy],[0,11],[1,11],[6,cy+1]],'f');faBody(g,4,33,cy,5,4,.7,.18,.15,'b');
  faPoly(g,[[30,faTop(g,30)+1],[28,0],[8,faTop(g,8)-1],[7,faTop(g,7)+1]],'f');faPoly(g,[[18,faBot(g,18)],[16,11],[7,faBot(g,7)+1],[7,faBot(g,7)]],'f');
  faShade(g,'b',.4,'y');faShade(g,'y',.82,'l');faSpots(g,'y','p',18,7);faP(g,30,cy-1,'k');return faS(g,{b:'#2aa85a',f:'#1f7ab8',y:'#ffd23f',l:'#fff4a0',p:'#3a7aff',k:'#111111'})})();
const faLeather=[0,1].map(fr=>{const g=faG(49,14),cy=6;faBody(g,2,40,cy,5,3,.7,.05,.6,'b');faEl(g,43,cy,4,3,'b');
  if(fr)faPoly(g,[[34,cy+1],[16,13],[20,13],[37,cy+2]],'b');else faPoly(g,[[34,cy],[18,1],[21,0],[37,cy]],'b');faPoly(g,[[8,cy+2],[3,cy+5],[7,cy+5],[11,cy+2]],'b');
  faRe(g,(x,y,c)=>c==='b'&&(y===cy-2||y===cy-4)&&x<38?'r':0);faSpots(g,'b','w',12,8);faP(g,45,cy-1,'k');faP(g,43,cy-3,'p');
  return faS(g,{b:'#2a2e36',r:'#4a5260',w:'#c8d0dc',k:'#111111',p:'#f0a0b0'})});
const faCoela=(()=>{const g=faG(49,16),cy=7;faPoly(g,[[9,cy-1],[2,cy-6],[0,cy-5],[3,cy],[0,cy+5],[2,cy+6],[9,cy+1]],'b');faBody(g,6,48,cy,5.5,5,.5,.35,.55,'b');
  faLn(g,34,cy+3,31,cy+6,'b');faEl(g,30,cy+7,2.5,1.5,'b');faEl(g,22,faBot(g,22)+1,2.5,1.5,'b');faEl(g,13,faTop(g,13)-1.5,2.5,1.8,'b');faEl(g,13,faBot(g,13)+1.5,2.5,1.8,'b');faFin(g,28,24,23,faTop(g,24)-3);
  faShade(g,'b',.72,'s');faSpots(g,'b','w',9,9);faSpots(g,'s','w',9,9);faP(g,43,cy-1,'e');return faS(g,{b:'#2e4a7a',s:'#3e5e92',w:'#dce8f4',e:'#d8f0ff'})})();
const faChim=(()=>{const g=faG(29,11),cy=5;faLn(g,0,cy+1,8,cy+1,'b');faBody(g,6,28,cy,3.6,3.2,.72,.1,.55,'b');faPoly(g,[[22,cy+1],[14,10],[18,10],[24,cy+2]],'f');
  faLn(g,21,faTop(g,21),19,0,'f');faPoly(g,[[18,faTop(g,18)],[17,faTop(g,17)-1],[8,faTop(g,8)-1],[8,faTop(g,8)]],'f');faShade(g,'b',.6,'s');faSpots(g,'b','w',16,10);faEl(g,25,cy-1,1.2,1.1,'e');
  return faS(g,{b:'#9a8a7a',f:'#7a6a5e',s:'#d8d0c8',w:'#f0ece6',e:'#5af0a0'})})();
const faBowC=(()=>{const g=faG(108,30),cy=14;faPoly(g,[[14,cy-1],[2,cy-7],[0,cy-6],[5,cy],[0,cy+6],[2,cy+7],[14,cy+2]],'b');faBody(g,10,107,cy,11,10,.5,.15,.55,'b');
  faEl(g,72,faTop(g,72),3,1.5,'b');faPoly(g,[[72,faBot(g,72)-2],[62,cy+14],[67,cy+14],[76,faBot(g,76)-2]],'b');
  for(let x=74;x<=106;x++){const y=Math.round(cy+3-7*Math.sin(Math.PI*(x-74)/36));faP(g,x,y,'k');for(let yy=y+1;yy<=faBot(g,x);yy++)if(x>84&&yy>cy+3)faP(g,x,yy,faH(x,yy,17)<22?'k':'w')}
  faRe(g,(x,y,c)=>c==='b'&&x>=13&&x<=19&&y>cy-3?(faH(x,y,18)<30?'s':'w'):0);faP(g,77,cy+4,'e');
  return faS(g,{b:'#1c1e26',k:'#050505',w:'#e8e8e8',s:'#8a8e98',e:'#3a3e48'})})();
const faOcto=[0,1].map(fr=>{const g=faG(66,26);faEl(g,14,8,11,7,'r');faEl(g,24,12,5,4,'r');
  for(let i=0;i<8;i++){const L=26+i*3;for(let j=0;j<L;j++){const x=27+j*(.95+i*.02),y=12+i*1.4+Math.sin(j*.22+i*1.3+fr*1.6)*(1+j*.07)+j*(i-3)*.05,r=Math.max(.6,2.1-j/L*1.7);faEl(g,x,y,r,r,'r')}}
  faSpots(g,'r','R',14,14);faSpots(g,'r','w',6,15);faP(g,25,10,'y');faP(g,26,10,'k');return faS(g,{r:'#c43a2a',R:'#8a2418',w:'#f0b0a0',k:'#111111',y:'#ffd23f'})});
const faWolf=(()=>{const g=faG(49,8),cy=4;faBody(g,0,48,cy,3.2,3,.8,0,.4,'b');for(let x=2;x<40;x++)faP(g,x,faTop(g,x)-1,'f');faSpots(g,'b','d',20,16);faLn(g,44,cy+1,48,cy+1,'l');faP(g,44,cy-1,'k');
  return faS(g,{b:'#8a8a86',d:'#3a3a38',f:'#6a6a66',l:'#c8c0b0',k:'#111111'})})();
const faDen=(()=>{const g=faG(24,11);faEl(g,12,8,12,6,'r');faEl(g,6,5,5,4,'r');faEl(g,18,6,5,4,'q');faSpots(g,'r','q',20,19);faEl(g,15,7,3,2.6,'h');return faS(g,{r:'#5a6270',q:'#7a8290',h:'#0a0c10'})})();
const faSnow=[0,1].map(fr=>{const g=faG(28,10);for(const s of[-1,1])for(let i=0;i<4;i++){const bx=14+s*3,kx=14+s*(8+i*1.5),ky=2+i*.8+(fr&&i%2?1:0),fx=14+s*(11+i*.7)+(fr?s:0);faLn(g,bx,5,kx,ky,'l');faLn(g,kx,ky,fx,9,'l')}
  faEl(g,14,4.5,5,3,'r');faEl(g,19,6,1.5,1,'l');faP(g,16,2,'k');faP(g,12,2,'k');return faS(g,{r:'#d0703a',l:'#e8a868',k:'#111111'})});
const faCod=(()=>{const g=faG(26,9),cy=4;faPoly(g,[[5,cy-1],[0,cy-4],[0,cy+4],[5,cy+1]],'b');faBody(g,3,25,cy,3.5,3.2,.55,.3,.6,'b');faFin(g,20,16,16,faTop(g,16)-2);faFin(g,14,10,10,faTop(g,10)-2);faFin(g,9,6,5,faTop(g,6)-1);
  faFin(g,15,11,11,faBot(g,11)+2,0);faFin(g,9,6,5,faBot(g,6)+1,0);faP(g,23,faBot(g,23)+1,'b');faSpots(g,'b','d',20,16);faShade(g,'b',.65,'s');faRe(g,(x,y,c)=>(c==='b'||c==='d'||c==='s')&&y===cy&&x>4&&x<22?'w':0);faP(g,23,cy-1,'k');
  return faS(g,{b:'#8a8a4e',d:'#5a5a30',s:'#e8e4c8',w:'#f4f0d8',k:'#111111'})})();
const faMane=[0,1].map(fr=>{const g=faG(40,13);faEl(g,20,11,fr?19.5:18,fr?7.5:9.5,'b');for(let y=11;y<13;y++)g[y].fill('.');faEl(g,20,11,fr?13:12,fr?4.5:6,'l');for(let y=11;y<13;y++)g[y].fill('.');
  for(let x=2;x<39;x+=4)faEl(g,x,10.5,2,1.4,'m');for(let x=14;x<=26;x++)if(x%2)faP(g,x,11,'o'),faP(g,x+(x%4?1:-1),12,'o');return faS(g,{b:'#d8602a',l:'#ff9a50',m:'#a83a1a',o:'#ffd0a0'})});
function dpGP(rows,chs){const o=[];rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(chs.includes(r[x]))o.push(x+1,y+1)});return o}
const dpDragR=["kk........kkkkkkkk........","kkk...kkkkkkkkkkkkkkkk....",".kkkkkkkkpkkpkkpkkkkkkkeR.","kkk..kkpkkpkkpkkpkkkkkkkkk","kk.......KKKKKKKKKKKKKKww.","..............KKKKKKK....."];
const dpDrag=spr(dpDragR,{k:'#3a2a5e',K:'#5a3f86',p:'#7ab8ff',e:'#ff4a5a',R:'#ffb0b0',w:'#eeeeee'});
const dpFangR=["....ddddd.......","..ddddddddd.....","d.dddddddddddd..","ddddddddddddkdd.","ddddddddddddddd.","dddddddddddw.w.w","dd.ddddddddwmmmw","d..dddddddmmmmm.","....dddddddw.w.w","......dddddd...."];
const dpFang=spr(dpFangR,{d:'#8a3e3a',m:'#3a0a14',w:'#fffbe8',k:'#ffe066'});
const dpSwalR=["......dddd......","d...ddddddddkd..","dd.dddddddddddw.",".dddddddsssdddd.","dd...sssSSSSs...","d...sssSffSSs...",".....sSSfffSs...","......sSSSSs....",".......ssss....."];
const dpSwal=spr(dpSwalR,{d:'#4a3a6a',s:'#f6dcec',S:'#e0b0cc',f:'#ff9a4a',k:'#ffffff',w:'#ffffff'});
const dpFrillH=spr(["...bbbbbbbbb...",".gGbbbbbbbbbbk.","gGgbbbbbbbbbbbb","GgGbbbbbbbwwww.",".gGBBBBBBBBBB..","..g............"],{g:'#ff6a8a',G:'#c03a5a',b:'#7a6248',B:'#b49a74',w:'#fffbe8',k:'#b8ff5a'});
const dpGobR=["..........d......................",".........ddd.....................","d.......ddddd....................","dd..pppppppppppppppppppppp.......",".dppppppppppppppppppppppppkpppppp",".dppppppppppppppppppppppppppppppp",".ddPPPPPPPPPPPPPPPPPPPPPPPPP.....","dd....P.......P.......PPPP......."];
const dpGobJ=dpGobR.slice(0,6).concat([".ddPPPPPPPPPPPPPPPPPPPPPPPPPPPw..","dd....P.......P......PPwPwPwPw...","......................PPPPPPw...."]);
const dpGobPal={p:'#f2a2ac',P:'#ffd6da',d:'#d6788a',k:'#2a2a2a',w:'#ffffff'};
const dpGob=[spr(dpGobR,dpGobPal),spr(dpGobJ,dpGobPal)];
const dpBigfinR=["f....f","ffmmff",".fmmf.","..mm..","..mm..",".mkkm.","..mm.."];
const dpBigfin=spr(dpBigfinR,{f:'#ffb898',m:'#e8806a',k:'#111111'});
const dpCombR=["..rrrr..",".rRRRRr.","rRbbbbRr","rRbbbbRr","rRbbbbRr","rRbbbbRr",".rRbbRr.","..rrrr.."];
const dpComb=spr(dpCombR,{r:'#d0203a',R:'#ff5a78',b:'#6a0a20'});
const dpGreenR=["..............dd............................",".............ddd............................","d...........dddd............................","dd....gggggggggggggggggggggggggggg...........",".dggggggmgggggggggmggggggggmggggggggg........","..dggggggggggmggggggggggmggggggggggggkyg.....","..dgggmgggggggggggggmgggggggggggggggggggg....",".ddGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG....","dd...GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG.....","d.........d..........d......................"];
const dpGreen=spr(dpGreenR,{g:'#66727e',G:'#8c96a0',m:'#4e5864',d:'#4e5864',k:'#111111',y:'#f0e070'});
const dpSnail=spr(["..sss.",".sSsSs","sSsSsS","fFfFfk"],{s:'#6a4630',S:'#b07848',f:'#a8a8be',F:'#5a5a70',k:'#111111'});
const dpGlassA=spr([".gGg.","gGgGg","GgGgG","gGgGg","GgGgG","gGgGg","GgGgG","gGgGg",".gGg.",".GgG.","..g..",".ggg."],{g:'#eaf6ff',G:'#a8cce4'});
const dpGlassB=spr(["gGg","GgG","gGg","GgG","gGg",".g.","ggg"],{g:'#eaf6ff',G:'#a8cce4'});
const dpMusR=[".mM.mmM..Mm.","mMMmMMmmMMMm","mmMwmMMmwMmm"];
const dpMus=spr(dpMusR,{m:'#2a3a62',M:'#4a6aa8',w:'#f0e8d0'});
const dpLilyCols=['#ffd24a','#ff7ab8','#b47aff','#ff9a4a','#f4f0e0','#6af0c8'];
const dpLily=dpLilyCols.map(a=>[spr(["a.a.a.a.a",".a.a.a.a.","a.aaaaa.a",".aa.c.aa.","...ccc..."],{a,c:mixA(a,'#000000',.35)}),spr([".a.a.a.a.","a.a.a.a.a",".aaaaaaa.","..a.c.a..","...ccc..."],{a,c:mixA(a,'#000000',.35)})]);
const dpBrittleCols=['#ff8a4a','#ffd24a','#c88aff','#ff6a8a','#8ae0ff','#f0e0c8'];
const egGrid=(w,h)=>{const g=[];for(let y=0;y<h;y++)g.push(new Array(w).fill('.'));return g};
const egPut=(g,x,y,c)=>{x=Math.round(x);y=Math.round(y);if(y>=0&&y<g.length&&x>=0&&x<g[0].length)g[y][x]=c};
const egRect=(g,x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)egPut(g,x+i,y+j,c)};
const egEll=(g,cx,cy,rx,ry,c,y0=-1e9,y1=1e9)=>{for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++){if(y<y0||y>y1)continue;for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<=1)egPut(g,x,y,c)}}};
const egShear=(g,k,cx)=>{const w=g[0].length,h=g.length,m=Math.ceil(Math.abs(k)*w/2)+1,o=egGrid(w,h+m*2);
  for(let x=0;x<w;x++){const d=Math.round(k*(x-cx));for(let y=0;y<h;y++)if(g[y][x]!=='.')o[y+m+d][x]=g[y][x]}return{g:o,m}};
const egS=(g,pal)=>spr(g.map(r=>r.join('')),pal);
const egSau=(()=>{const g=egGrid(66,22);egEll(g,33,9,11,8,'g',0,11);egRect(g,27,3,2,1,'G');egRect(g,26,4,1,3,'G');egRect(g,30,2,3,1,'G');
  egEll(g,33,14,32,4.2,'m');egEll(g,33,17,20,3.5,'u',16,22);for(let x=0;x<66;x++)if(g[14][x]!=='.')g[14][x]='M';
  const L=[];for(let x=6;x<62;x+=7){egPut(g,x,14,'l');L.push(x)}
  for(const [x,y] of [[50,12],[51,12],[52,13],[49,13],[55,15],[56,15],[44,16],[40,11],[41,10]])egPut(g,x,y,'k');
  const s=egShear(g,.16,33);
  return{c:egS(s.g,{g:'#8fe8ff',G:'#effdff',m:'#c4ccd8',M:'#8a96a8',u:'#626c7c',l:'#2e333c',k:'#3a3a44'}),L:L.map(x=>[x+1,14+s.m+Math.round(.16*(x-33))+1]),rim:14+s.m+1,dome:8+s.m+1}})();
const egSub=(()=>{const cy=19,g=egGrid(127,32),top=x=>Math.ceil(cy-9.5*Math.sqrt(Math.max(0,1-((x-62)/58)**2)));
  egEll(g,62,cy,58,9.5,'i');for(let x=118;x<127;x++){const h=Math.max(0,3-(x-118)*.38);egRect(g,x,Math.round(cy-h),1,Math.round(h*2)+1,'i')}
  for(let x=96;x<118;x+=4){const t=top(x);egPut(g,x,t-1,'i');egPut(g,x+1,t-1,'i');egPut(g,x+1,t-2,'i')}
  for(let x=0;x<127;x++)for(let y=0;y<32;y++){if(g[y][x]!=='i')continue;if(x%14===0)g[y][x]='p';else if((y===cy-4||y===cy+5)&&x%4===2)g[y][x]='r'}
  egRect(g,36,8,50,2,'d');egRect(g,36,5,50,1,'d');for(let x=37;x<86;x+=6)egRect(g,x,5,1,3,'d');egRect(g,48,2,12,6,'d');egRect(g,50,0,8,2,'d');for(const x of [50,53,56])egRect(g,x,4,2,2,'g');
  egEll(g,92,cy,6.5,6.5,'b');egEll(g,92,cy,5,5,'g');egRect(g,92,cy-5,1,11,'b');egRect(g,87,cy,11,1,'b');egPut(g,89,cy-3,'G');egPut(g,90,cy-3,'G');egPut(g,89,cy-2,'G');
  egRect(g,5,cy-9,4,5,'i');egRect(g,5,cy+5,4,5,'i');egRect(g,1,cy-5,2,11,'b');egRect(g,0,cy-1,1,3,'b');
  for(let i=0;i<46;i++){const x=Math.round(egr(10,112)),y=Math.round(egr(cy-6,cy+8));if(g[y][x]==='i')g[y][x]=egR()<.6?'R':'w'}
  const s=egShear(g,-.05,63);
  return{c:egS(s.g,{i:'#71879a',p:'#52646f',r:'#c0d2de',d:'#55646f',g:'#6fd6e6',G:'#e8fdff',b:'#d6a92c',R:'#a0582c',w:'#e8e0cc'}),wx:93,wy:cy+s.m+Math.round(-.05*(92-63))+1,bot:cy+10+s.m+1}})();
const egCity=(()=>{const g=egGrid(150,96),C=[];
  egRect(g,0,56,150,10,'s');egRect(g,6,52,138,4,'s');egRect(g,12,49,126,3,'s');for(let x=0;x<150;x++){egPut(g,x,56,'S');if(x>=6&&x<144)egPut(g,x,52,'S')}
  egRect(g,0,66,150,30,'s');for(let y=66;y<96;y++)for(let x=0;x<150;x++)if(y%6===0||(x+(Math.floor(y/6)%2)*7)%14===0)g[y][x]='S';
  for(const [x,br] of [[18,0],[36,0],[54,0],[72,22],[90,0],[108,30],[126,14]]){const t=18+br;egRect(g,x,t,8,49-t,'s');for(let y=t;y<49;y++){egPut(g,x+2,y,'S');egPut(g,x+5,y,'S')}
    if(!br){egRect(g,x-1,16,10,2,'s');egRect(g,x-1,47,10,2,'S')}else{egPut(g,x,t-1,'s');egPut(g,x+3,t-2,'s');egPut(g,x+4,t-1,'s');egPut(g,x+7,t-1,'s')}}
  egRect(g,15,12,52,4,'s');for(let y=0;y<12;y++){const hw=Math.round((y+1)*2.2);egRect(g,41-hw,y,hw*2,1,'s')}
  egRect(g,88,13,22,3,'s');egRect(g,98,44,40,4,'s');
  const c=(x,y)=>{egPut(g,x,y,'c');C.push([x+1,y+1])};
  for(let x=18;x<64;x+=5){c(x,13);c(x+1,14);c(x+2,13)}
  for(const [x,y] of [[39,4],[39,5],[39,6],[41,3],[41,4],[41,5],[41,6],[43,4],[43,5],[43,6],[40,7],[41,7],[42,7],[41,8],[41,9],[41,10]])c(x,y);
  for(let x=102;x<134;x+=6){c(x,45);c(x+1,46);c(x+2,45)}
  for(let x=24;x<130;x+=11){c(x,53);c(x+1,54)}
  for(const x of [20,56,92])for(let y=24;y<44;y+=6)c(x+4,y);
  for(let i=0;i<26;i++){const x=Math.round(egr(2,148)),y=Math.round(egr(46,55));if(g[y][x]==='s'&&(y===0||g[y-1][x]==='.'))g[y][x]=egR()<.5?'o':'y'}
  for(let i=0;i<14;i++){const x=Math.round(egr(14,70)),y=Math.round(egr(11,16));if(g[y][x]==='s')g[y][x]='o'}
  return{c:egS(g,{s:'#b9ab8e',S:'#857860',c:'#3fe8d8',o:'#ff7a9a',y:'#ffd23f'}),C}})();
const egSta=(()=>{const g=egGrid(122,30);
  egRect(g,30,14,60,14,'w');for(let x=33;x<90;x+=6)egRect(g,x,14,1,14,'W');egRect(g,26,16,4,10,'W');egRect(g,90,17,6,8,'m');egRect(g,96,18,2,6,'W');
  egRect(g,52,14,12,14,'y');for(let x=53;x<64;x+=3)egRect(g,x,15,1,12,'Y');egRect(g,36,20,10,2,'r');egRect(g,70,20,12,2,'r');
  egRect(g,14,20,12,2,'m');egRect(g,0,15,24,12,'f');egRect(g,1,16,22,10,'b');for(let y=18;y<26;y+=3)egRect(g,1,y,22,1,'B');for(let x=6;x<23;x+=5)egRect(g,x,16,1,10,'B');
  egRect(g,98,19,4,2,'m');for(let i=0;i<22;i++){if(i===10||i===11)continue;const x=100+i,y0=Math.round(14-i*.6);egRect(g,x,y0,1,10,i%5===0||i===21?'f':'b');if(i%5!==0)egPut(g,x,y0+3,'B'),egPut(g,x,y0+6,'B')}
  for(let i=0;i<30;i++){const x=Math.round(egr(30,90)),y=Math.round(egr(14,18));if(g[y][x]==='w'||g[y][x]==='W')g[y][x]=egR()<.5?'a':'R'}
  return egS(g,{w:'#dfe3e8',W:'#9aa3ad',m:'#7d8690',y:'#e0b23a',Y:'#b8861a',r:'#d64040',f:'#7d8690',b:'#2c4fb0',B:'#8fb0ff',a:'#4f8a4a',R:'#a0582c'})})();
const egPno=(()=>{const g=egGrid(46,26);
  for(let i=0;i<34;i++){const x=8+i,y=Math.round(9-i*.25);egPut(g,x,y,'k');egPut(g,x,y-1,'k')}for(let y=2;y<10;y++)egPut(g,34,y,'h');
  egRect(g,4,10,40,7,'k');egRect(g,5,11,38,1,'h');egPut(g,43,16,'.');egPut(g,43,15,'.');egPut(g,42,16,'.');
  egRect(g,0,10,6,3,'w');for(let x=1;x<6;x+=2)egPut(g,x,10,'K');
  for(const x of [6,24,40]){egRect(g,x,17,2,7,'k');egRect(g,x,24,2,1,'y')}egRect(g,15,17,1,5,'k');egRect(g,18,17,1,5,'k');egRect(g,14,22,6,1,'y');
  for(const [x,y] of [[30,15],[31,15],[12,16],[39,13],[22,6]])egPut(g,x,y,'p');
  return egS(g,{k:'#1e1b26',h:'#4c4860',w:'#f4efe2',K:'#1e1b26',y:'#d6a92c',p:'#f08aa8'})})();
const egBth=(()=>{const g=egGrid(14,31);egRect(g,1,1,12,27,'r');egRect(g,2,0,10,1,'r');egRect(g,1,3,12,2,'w');for(let x=3;x<11;x+=2)egPut(g,x,3,'k');
  for(let r=0;r<4;r++)for(let c=0;c<3;c++)egRect(g,3+c*3,7+r*5,2,4,'g');egRect(g,6,13,2,1,'k');egPut(g,6,14,'k');egPut(g,11,17,'y');egRect(g,0,28,14,3,'R');
  return egS(g,{r:'#d62828',R:'#8a1414',w:'#f4f0e6',k:'#2a2a2a',g:'#9fd6ec',y:'#d6a92c'})})();
const egHelm=(()=>{const g=egGrid(19,18);egEll(g,9,8,8,8,'y',0,14);egEll(g,9,8,4.2,4.2,'Y');egEll(g,9,8,3,3,'g');egRect(g,8,5,1,7,'Y');egRect(g,10,5,1,7,'Y');egPut(g,7,6,'G');
  egEll(g,2,8,1.8,2,'Y');egPut(g,2,8,'g');egEll(g,9,0,2,1,'Y');egRect(g,0,14,19,4,'c');for(const x of [2,6,12,16])egPut(g,x,15,'w');for(let i=0;i<5;i++)egPut(g,Math.round(egr(4,15)),Math.round(egr(1,13)),'v');
  return egS(g,{y:'#d6a92c',Y:'#8a6a1a',g:'#5fb8c8',G:'#e0fbff',c:'#c8703a',w:'#f4e8c0',v:'#4f9a6a'})})();
const egBoot=spr(["..llll.....","..lyll.....","..llll.....","..lllll....",".llllllll..","yyllllllll.","LLLLLLLLLLL","LLLLLLLLLLL"],{l:'#5a3a22',y:'#d6a92c',L:'#6a7078'});
const egGear=(()=>{const g=egGrid(22,15);egEll(g,11,9,10.5,5.5,'G');egRect(g,3,12,16,3,'G');
  const gear=(cx,cy,r,n)=>{egEll(g,cx,cy,r+.4,r+.4,'b');egEll(g,cx,cy,r-1.2,r-1.2,'G');for(let i=0;i<n;i++){const t=i/n*Math.PI*2;egPut(g,cx+Math.cos(t)*(r+1.3),cy+Math.sin(t)*(r+1.3),'b')}
    for(let i=0;i<4;i++){const t=i/4*Math.PI*2+.4;for(let k=1;k<r-1;k++)egPut(g,cx+Math.cos(t)*k,cy+Math.sin(t)*k,'b')}egPut(g,cx,cy,'k')};
  gear(8,7,5,12);gear(16,9,3,8);for(const [x,y] of [[3,10],[12,3],[19,12],[6,13],[13,13]])egPut(g,x,y,'v');
  return egS(g,{G:'#3f6a52',g:'#8fd4b0',b:'#d2a24a',k:'#3a2a12',v:'#7fd0a8'})})();
const egLns=(()=>{const g=egGrid(20,26);egRect(g,2,0,16,2,'y');egRect(g,4,2,12,1,'Y');for(let y=3;y<21;y++)egRect(g,1,y,18,1,y%3===0?'G':'g');
  egEll(g,9.5,11.5,3,3,'w');egRect(g,0,3,1,18,'y');egRect(g,19,3,1,18,'y');egRect(g,2,21,16,2,'y');egRect(g,6,23,8,3,'Y');
  return egS(g,{y:'#d6a92c',Y:'#9a7418',g:'#cdf2ff',G:'#7fc6e0',w:'#fffbe0'})})();
const egCap=(()=>{const g=egGrid(20,15);for(let y=0;y<10;y++){const hw=Math.round(2+y*.85);egRect(g,10-hw,y,hw*2,1,'h')}egRect(g,8,0,4,1,'H');
  for(const x of [5,10,15])egRect(g,x,3+Math.abs(x-10)*.2,1,6,'H');egRect(g,7,3,2,2,'w');egRect(g,11,3,2,2,'w');egRect(g,1,9,18,2,'o');egRect(g,1,11,18,2,'s');egRect(g,3,13,14,1,'s');
  return egS(g,{h:'#c9ced6',H:'#8b929c',w:'#24324e',o:'#ff8a2a',s:'#7a4a2e'})})();
const egGlv=spr(["...w.w.w..","..wwwwwww.","w.wwwwwww.","wwwwwwwww.",".wwwwwwww.","..wwwwww..","..cccccc..","..rrrrrr.."],{w:'#f4f4f0',c:'#3f6fd0',r:'#aab4c0'});
const egToys=[spr(["...yy..","..yyky.","..yyyoo","y.yyy..","yyyyyy.",".yyyy.."],{y:'#f6d04a',o:'#ff8a1f',k:'#111111'}),
  spr(["..TTT...",".TtTtT.h","TTTTTTThk",".h...h..."],{T:'#3f8ad0',t:'#8fc4f0',h:'#5aa0e0',k:'#111111'}),
  spr([".g.g..","gkgkg.","gggggg",".gwwg.","g....g"],{g:'#5fc85a',k:'#111111',w:'#d8f4c0'}),
  spr(["..bbb..",".bbbkb.","bbbbbbw","BB.b.b."],{b:'#c0583a',B:'#7a3a22',k:'#111111',w:'#ffffff'})];
const egCShk=spr(["........d...........",".......dd...........","d.....dddd..........","dd.gggggggggggg.....",".dgggggggggggggkgg..","dd.bbbbbbbbbbbbbbbb.","d.....b.....b......."],{d:'#5a6a7a',g:'#7a8a9a',b:'#dfe6ee',k:'#111111'});
const egPale=(()=>{const g=egGrid(84,24);egRect(g,52,4,26,14,'w');egEll(g,77,10.5,5,6.5,'w');
  for(let x=10;x<52;x++){const t=(52-x)/42,a=Math.round(4+t*7),b=Math.round(18-t*6);egRect(g,x,a,1,b-a,'w')}
  for(let i=0;i<11;i++){egRect(g,10-i,Math.round(11-i*.6),1,2,'w');egRect(g,10-i,Math.round(12+i*.6),1,2,'w')}
  egRect(g,56,18,20,2,'W');for(let x=30;x<48;x+=4)egPut(g,x,Math.round(4+(52-x)/42*7)-1,'w');egPut(g,60,12,'k');
  for(let i=0;i<60;i++){const x=Math.round(egr(14,78)),y=Math.round(egr(5,17));if(g[y][x]==='w')g[y][x]=egR()<.7?'W':'S'}
  for(let i=0;i<5;i++){const x=Math.round(egr(54,74)),y=Math.round(egr(6,12));for(let k=0;k<4;k++)if(g[y+k]&&g[y+k][x+k]==='w')g[y+k][x+k]='S'}
  return egS(g,{w:'#f2eee4',W:'#d2cbbc',S:'#a8a090',k:'#2a2a2a'})})();
const egHump=(()=>{const g=egGrid(15,8);egEll(g,7,8,7,7.5,'s',0,8);egEll(g,7,8,4,4,'.',0,8);egPut(g,7,0,'f');egPut(g,5,1,'f');egPut(g,9,1,'f');return egS(g,{s:'#2f6a4a',f:'#e0603a'})})();
const egHead=spr([".......ffsss...","......f.sssssse.","......ssssssssss",".....sss...sss..","....sss.........","...sss..........","..sss...........","..sss...........",".sss............",".sss............"],{s:'#2f6a4a',f:'#e0603a',e:'#ffe066'});
const egFont={H:['101','101','111','101','101'],E:['111','100','110','100','111'],L:['100','100','100','100','111'],O:['111','101','101','101','111']};
const egWord=[];'HELLO'.split('').forEach((ch,i)=>egFont[ch].forEach((r,y)=>{for(let x=0;x<3;x++)if(r[x]==='1')egWord.push([i*12+x*3-28,y*3-7])}));
const egPkS=new Float32Array(egWord.length*2);

// ================================================================= SPECIES
// rebuild a sprite at a smaller size from its character rows (outline and shading are redrawn, so it stays crisp)
function shrink(c,k){if(!c._r||k>=.97)return c;const R=c._r,h=R.length,w=Math.max(...R.map(r=>r.length)),nw=Math.max(3,Math.round(w*k)),nh=Math.max(2,Math.round(h*k)),o=[];
  for(let y=0;y<nh;y++){let s='';const sy=Math.min(h-1,Math.floor((y+.5)/k));for(let x=0;x<nw;x++){const sx=Math.min(w-1,Math.floor((x+.5)/k));s+=R[sy][sx]||'.'}o.push(s)}return spr(o,c._p)}
const KS={};
// def: frames face right. m = real length in metres. The sprite is shrunk or scaled up (quarter steps) to the e794 size.
function def(id,name,m,frames,o){frames=Array.isArray(frames)?frames:[frames];const tl=o&&o.tl||tlOf(m),w0=frames[0].width;let sc=1;
  if(!(o&&o.noScale)){if(w0>tl*1.15)frames=frames.map(f=>shrink(f,(tl-2)/(w0-2)));else if(w0<tl*.85)sc=Math.max(1,Math.round(tl/w0*4)/4)}
  const K=Object.assign({id,name,m,fr:frames,sc,sp:.3,ac:.04,an:0,fq:4,sway:0},o);K.w=frames[0].width;K.h=frames[0].height;K.pw=K.w*sc;K.ph=K.h*sc;
  K.hw=K.bw?K.bw/2:K.pw/2;K.hh=K.bh?K.bh/2:K.ph/2;K.px=Math.round(o&&o.tlShow||K.pw);KS[id]=K;return K}
const E=[];
function add(K,x,y,o){const c=Object.assign({K,x,y,vx:0,vy:0,dir:faR()<.5?-1:1,fl:false,ph:lr(0,6.28),t:Math.floor(lr(0,200)),ty:y,st:0,cd:0,f:0,d:999,dx:0,dy:0,lo:0,hi:WW},o);c.fl=c.dir<0;E.push(c);if(K.init)K.init(c);return c}
const zr=n=>Z[n]&&[Z[n][0],Math.min(Z[n][1],WW-40)];
function pickZ(zs){const L=zs.map(zr).filter(Boolean);let tot=0;for(const z of L)tot+=z[1]-z[0];let r=faR()*tot;for(const z of L){const w=z[1]-z[0];if(r<w)return z;r-=w}return L[0]}
const clear=(x,y,hw,hh)=>!S(x,y)&&!S(x-hw,y)&&!S(x+hw,y)&&!S(x,y-hh)&&!S(x,y+hh)&&!S(x-hw,y-hh)&&!S(x+hw,y+hh);
// swimmers between depths m0..m1 (metres); rel=[a,b] keeps them a..b px above the floor instead
function place(K,zs,n,m0,m1,o){o=o||{};for(let i=0;i<n;i++)for(let k=0;k<80;k++){const z=pickZ(zs);if(!z)return;const x=Math.round(lr(z[0]+K.hw+10,z[1]-K.hw-10)),fl=Math.min(fb(x-K.hw),fb(x),fb(x+K.hw));
  let ya=Math.max(yAt(m0),SY+K.hh+8),yb=Math.min(yAt(m1),fl-K.hh-6);if(o.rel){ya=Math.max(ya,fl-K.hh-o.rel[1]);yb=Math.min(yb,fl-K.hh-o.rel[0])}
  if(yb<ya)continue;const y=Math.round(lr(ya,yb));if(!clear(x,y,K.hw,K.hh))continue;
  const home=o.home||0;add(K,x,y,{lo:home?Math.max(z[0],x-home):z[0]+K.hw,hi:home?Math.min(z[1],x+home):z[1]-K.hw,ya:Math.max(yAt(m0),SY+K.hh+8),yb:yAt(m1),rel:o.rel,mem:o.mem&&o.mem()});break}}
function placeFloor(K,zs,n,mmin,mmax,o){o=o||{};K.floor=1;const out=[],hw=Math.ceil(K.hw);for(let i=0;i<n;i++)for(let k=0;k<80;k++){const z=pickZ(zs);if(!z)return out;const x=Math.round(lr(z[0]+hw+6,z[1]-hw-6));
  if(!isFloor(x)||!isFloor(x-hw)||!isFloor(x+hw)||Math.abs(fb(x-hw)-fb(x+hw))>Math.max(4,hw*.6))continue;const m=meters(FB[x]);if(m<(mmin||0)||m>(mmax||1e9))continue;
  if(S(x,FB[x]-K.ph-2))continue;out.push(add(K,x,FB[x]-K.hh+(K.sink||0),{lo:o.home?x-o.home:z[0]+K.hw,hi:o.home?x+o.home:z[1]-K.hw}));break}return out}

// ---------------- behaviour
function retarget(c){const K=c.K;c.t=Math.floor(rr(120,K.big?620:360));if(c.rel)c.ty=fb(c.x)-K.hh-rr(c.rel[0],c.rel[1]);else c.ty=rr(c.ya,Math.min(c.yb,fb(c.x)-K.hh-6));if(U()<(K.big?.12:.25))c.dir=-c.dir}
function settle(c){const K=c.K,hw=K.hw,hh=K.hh,bot=Math.min(fb(c.x-hw),fb(c.x),fb(c.x+hw))-hh-3;if(c.y>bot){c.y=bot;if(c.ty>bot)c.ty=bot}
  const top=SY+hh+5;if(c.y<top)c.y=top;
  if(c.x>ICE0-hw-20)for(let k=0;k<6&&(S(c.x,c.y-hh)||S(c.x-hw,c.y-hh)||S(c.x+hw,c.y-hh));k++){c.y+=2;if(c.ty<c.y+8)c.ty=c.y+8}}
function swim(c,mul){const K=c.K,hw=K.hw,hh=K.hh;if(--c.t<0)retarget(c);let sp=K.sp*(mul||1);
  if(K.shy&&c.d<K.shy){c.dir=c.dx>0?1:-1;sp*=2.4}
  if(c.x<c.lo)c.dir=1;else if(c.x>c.hi)c.dir=-1;
  const ax=c.x+c.dir*(hw+4);if(S(ax,c.y)||S(ax,c.y-hh*.7)||S(ax,c.y+hh*.7)){c.dir=-c.dir;c.ty=c.y-16;c.vx*=.5}
  c.vx+=(c.dir*sp-c.vx)*K.ac;const nx=c.x+c.vx;if(!S(nx+(c.vx<0?-hw:hw),c.y))c.x=nx;else c.vx=0;
  c.y+=clamp((c.ty-c.y)*.02,-.5,.5)+Math.sin(T*1.3+c.ph)*.04;settle(c);if(Math.abs(c.vx)>.02)c.fl=c.vx<0}
function crawl(c){const K=c.K;
  if(K.flee&&c.d<34&&!(c.st>0)){c.st=K.flee;c.dir=c.dx>0?1:-1}
  if(c.st>0){c.st--;const nx=c.x+c.dir*1.5,k=Math.round(nx+c.dir*K.hw);if(nx>c.lo&&nx<c.hi&&isFloor(k)&&Math.abs(fb(k)-fb(c.x))<6)c.x=nx;c.f+=.3}
  else if(K.ws){const nx=c.x+c.dir*K.ws,k=Math.round(nx+c.dir*K.hw);if(nx<c.lo||nx>c.hi||!isFloor(k)||Math.abs(fb(k)-fb(c.x))>Math.max(3,K.hh)||U()<.002)c.dir=-c.dir;else c.x=nx;c.f+=K.ws*.4}
  c.fl=c.dir<0;c.y=fb(c.x)-K.hh+(K.sink||0)-(c.st>0&&K.hop?Math.abs(Math.sin(c.st*.25))*3:0)}
const frameOf=c=>{const K=c.K,n=K.fr.length;if(n<2)return K.fr[0];if(K.fi)return K.fr[K.fi(c)];if(K.an)return K.fr[((T*K.an+c.ph)|0)%n];return K.fr[(c.f|0)%n]};
// draw a sprite centred on world x,y at scale sc; the rear 40% sways in slices when sway>0
function blitS(img,x,y,flip,sc,sway,ph){const w=img.width*sc,h=img.height*sc,sx=Math.round(x-cx-w/2),sy=Math.round(y-cy-h/2);if(sx>W||sy>H+4||sx+w<0||sy+h<-4)return;
  if(sc===1&&!sway){api.blit(img,sx,sy,flip);return}
  ctx.save();ctx.translate(flip?sx+w:sx,sy);ctx.scale(flip?-sc:sc,sc);
  if(!sway||img.width<20)ctx.drawImage(img,0,0);
  else{const iw=img.width,ih=img.height,tw=Math.floor(iw*.4),cw=Math.ceil(tw/4);ctx.drawImage(img,tw,0,iw-tw,ih,tw,0,iw-tw,ih);
    for(let i=0;i<4;i++){const x0=i*cw,ww=Math.min(cw,tw-x0);if(ww<=0)break;ctx.drawImage(img,x0,0,ww,ih,x0,Math.round(Math.sin(ph-i*.8)*sway*(4-i)/4),ww,ih)}}
  ctx.restore()}
function drawK(c){const K=c.K,img=frameOf(c);
  if(c.mem){for(const m of c.mem)blitS(img,c.x+(c.fl?-m.dx:m.dx),c.y+m.dy+Math.sin(T*2+m.p),c.fl,K.sc,K.sway,T*K.fq+m.p);return}
  blitS(img,c.x,c.y,c.fl,K.sc,K.sway,T*K.fq+c.ph)}
const L1=(x,y,col,a)=>{ctx.globalAlpha=a;ctx.fillStyle=col;ctx.fillRect(Math.round(x-cx),Math.round(y-cy),1,1)};
function lnW(x0,y0,x1,y1){const n=Math.max(1,Math.round(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)ctx.fillRect(Math.round(x0+(x1-x0)*i/n-cx),Math.round(y0+(y1-y0)*i/n-cy),1,1)}
const school=(n,K,sx,sy)=>()=>{const a=[];for(let j=0;j<n;j++)a.push({dx:Math.round((j-(n-1)/2)*K.pw*.8+lr(-3,3)),dy:Math.round(lr(-sy,sy)),p:lr(0,6)});return a};

// ---------------- reef (coral reef, pirate's cove)
const RF=['REEF','REEF2','PIRATE'];
place(def('idol','Moorish idol',.22,faIdol,{sp:.3,shy:24}),RF,3,2,80,{rel:[8,60]});
place(def('ytang','Yellow tang',.2,faYTang,{sp:.35,shy:26}),RF,3,2,80,{rel:[8,60]});
place(def('mandarin','Mandarinfish',.07,faMandarin,{sp:.12,shy:18}),['REEF','REEF2'],2,2,80,{rel:[1,6],home:50});
place(def('trigger','Clown triggerfish',.5,faTrigger,{sp:.3,shy:24}),RF,2,2,80,{rel:[8,50]});
place(def('boxfish','Yellow boxfish',.45,faBox,{sp:.2}),RF,2,2,80,{rel:[6,40]});
place(def('wrasse','Cleaner wrasse',.12,faWrasse,{sp:.45,shy:20}),RF,3,2,80,{rel:[6,30]});
place(def('porc','Porcupinefish',.5,faPorc,{sp:.2}),RF,2,2,80,{rel:[8,60]});
place(def('dancer','Spanish dancer',.4,faDancer,{sp:.18,an:2.5}),['REEF','REEF2'],2,2,80,{rel:[8,40]});
place(def('grouper','Goliath grouper',2.5,faGrouperC,{sp:.16,ac:.01,sway:1,big:1}),['PIRATE'],1,5,80,{rel:[4,24],home:220});
place(KS.grouper,['REEF','REEF2'],1,5,80,{rel:[4,24],home:220});
placeFloor(def('frog','Frogfish',.2,faFrogs,{fi:c=>c.v,init:c=>{c.v=Math.floor(lr(0,3))}}),RF,3,0,200);
placeFloor(def('stone','Stonefish',.35,faStone,{sink:1}),RF,2,0,200);
placeFloor(def('flounder','Peacock flounder',.45,faFlounder,{sink:1,flee:70,hop:1}),RF,2,0,200);
placeFloor(def('mantis','Peacock mantis shrimp',.15,faMantis,{ws:.08,an:1.5}),RF,3,0,200);
placeFloor(def('cshrimp','Cleaner shrimp',.06,faCShrimp,{ws:.05}),['REEF','REEF2'],2,0,200);
// ---------------- kelp forest
place(def('garibaldi','Garibaldi',.3,faGaribaldi,{sp:.3}),['KELP'],3,2,80,{rel:[6,50],home:50});
place(def('sheep','California sheephead',.9,faSheep,{sp:.3,sway:1}),['KELP'],2,2,80,{rel:[6,60]});
place(def('leo','Leopard shark',1.5,faLeo,{sp:.4,sway:1,ac:.02}),['KELP','REEF','REEF2'],2,2,80,{rel:[3,16]});
// ---------------- open ocean giants and blue-water fish (spawn side, canyon, twilight)
const RARE={wsh:'The biggest fish in the sea. It only eats plankton.',bask:'The second biggest fish. Swims with its huge mouth wide open.',marlin:'Can swim faster than 80 km/h and slashes at fish with its bill.',
  leather:'The biggest turtle alive. It dives over 1,000 m to eat jellyfish.',oar:'The longest bony fish, up to 8 m. Probably the source of many sea serpent stories.',coela:'Thought to have died out with the dinosaurs, until one was caught in 1938.',
  gob:'Its jaws shoot forward to snatch prey. Pink because its blood shows through.',bigfin:'Rarely seen. Its arms bend at the elbows and trail down for metres.',bow:'Can live over 200 years. Breaks sea ice with its head.',
  green:'May live 400 years, the longest of any animal with a backbone. Moves very slowly.',gpo:'The biggest octopus. It can squeeze through any gap bigger than its beak.',frill:'A living fossil with 300 tiny trident teeth.'};
place(def('wsh','Whale shark',12,faWSharkC,{sp:.28,ac:.004,sway:2,fq:2.2,big:1,rare:RARE.wsh,fi:c=>Math.sin(T*.5+c.ph)>.55?1:0}),['OPEN'],1,10,120);
place(KS.wsh,['CANYON'],1,10,150);
place(def('bask','Basking shark',8,faBaskC,{sp:.3,ac:.004,sway:2,fq:2,big:1,rare:RARE.bask}),['TWILIGHT','VOLCANO'],1,10,120);
place(def('mahi','Mahi-mahi',1.5,faMahi,{sp:.9,sway:1,fq:8}),['OPEN','PIRATE','CANYON'],3,3,40);
place(def('marlin','Blue marlin',5,faMarlin,{sp:1,ac:.02,sway:1,fq:6,big:1,rare:RARE.marlin}),['OPEN','CANYON'],1,10,150);
place(def('sail','Sailfish',3.4,faSail,{sp:1,ac:.03,sway:1,fq:6,big:1,fi:c=>(c.d<110||Math.sin(T*.25+c.ph)>.6)?0:1}),['OPEN','TWILIGHT'],2,10,150);
place(def('tiger','Tiger shark',4,faTiger,{sp:.5,ac:.012,sway:1,fq:4,big:1}),['CANYON','VOLCANO'],1,20,300);
place(def('whitetip','Oceanic whitetip',3,faWhitetip,{sp:.5,ac:.012,sway:1,fq:4,big:1}),['OPEN','CANYON'],1,10,150);
place(def('thresher','Thresher shark',6,faThresher,{sp:.55,ac:.012,sway:2,fq:4,big:1}),['TWILIGHT','ABYSS'],1,40,400);
place(def('leather','Leatherback turtle',2.2,faLeather,{sp:.35,ac:.01,an:1.2,big:1,rare:RARE.leather}),['OPEN','ABYSS','VOLCANO'],2,5,200);
place(def('pyro','Pyrosome',1,faPyro,{sp:.04,ac:.01,glow:1,lt:[16,.55]}),['OPEN','TWILIGHT','CANYON'],4,200,800);
// ---------------- deep slopes and twilight
place(def('coela','Coelacanth',2,faCoela,{sp:.15,ac:.01,sway:1,big:1,rare:RARE.coela}),['TWILIGHT'],2,150,700,{rel:[6,40],home:160});
place(def('sleeper','Pacific sleeper shark',6,faSleeper,{sp:.25,ac:.006,sway:1,fq:2,big:1,glow:1}),['ICE_DEEP','CANYON'],2,800,2000);
place(def('chim','Chimaera',1,faChim,{sp:.25,glow:1}),['TWILIGHT','CANYON'],3,300,2600,{rel:[4,24]});
placeFloor(def('lizard','Deep-sea lizardfish',.5,faLizard,{sink:1}),['TWILIGHT','CANYON','ABYSS'],3,500,4000);
place(def('cookie','Cookiecutter shark',.5,faCookie,{sp:.35,ac:.02,glow:1,lt:[9,.35]}),['OPEN','TWILIGHT'],3,250,1000);
// ---------------- frozen seas
place(def('cod','Atlantic cod',1,faCod,{sp:.45,ac:.02,bw:60,bh:20}),['ICE_DEEP','ICE'],2,20,300,{mem:null});
place(def('char','Arctic char',.6,faChar,{sp:.5,ac:.03,bw:50,bh:18}),['ICE_DEEP'],1,20,250);
for(const c of E)if(c.K.id==='cod'||c.K.id==='char')c.mem=school(4,c.K,0,8)();
placeFloor(def('snow','Snow crab',.3,faSnow,{ws:.15,an:2}),['ICE_DEEP'],3,0,6000);
place(def('bow','Bowhead whale',16,faBowC,{sp:.22,ac:.003,sway:2,fq:1.6,big:1,rare:RARE.bow}),['ICE_DEEP'],1,30,300);
place(def('green','Greenland shark',5,dpGreen,{sp:.17,ac:.006,sway:1,fq:2,big:1,rare:RARE.green}),['ICE_DEEP'],2,40,1500);
place(def('amph','Supergiant amphipod',.34,faAmph,{sp:.3,ac:.05,an:3}),['TRENCH_L','TRENCH_R'],3,6000,10500);
// ---------------- deep sea weirdos
place(def('drag','Black dragonfish',.4,dpDrag,{sp:.25,glow:1,lt:[12,.45],gp:dpGP(dpDragR,'pe')}),['TWILIGHT','VOLCANO','CANYON','ABYSS'],4,250,2000);
place(def('fang','Fangtooth',.16,dpFang,{sp:.3}),['VOLCANO','CANYON','ABYSS','ICE_DEEP'],3,500,2000);
place(def('swal','Black swallower',.25,dpSwal,{sp:.22}),['TWILIGHT','CANYON','ABYSS'],2,700,2750);
place(def('bcomb','Bloody-belly comb jelly',.15,dpComb,{sp:.06,ac:.01,glow:1}),['TWILIGHT','CANYON'],2,300,1200);
place(def('gob','Goblin shark',3.5,dpGob,{sp:.3,ac:.02,big:1,rare:RARE.gob,fi:c=>c.st>4&&c.st<20?1:0}),['TWILIGHT','CANYON'],1,270,960);
// procedural ones (oarfish, frilled shark, snipe eel, bigfin squid, lion's mane, giant Pacific octopus)
const OAR=def('oar','Giant oarfish',8,[dpBigfin],{noScale:1,bw:10,bh:88,tlShow:87,sp:.12,big:1,rare:RARE.oar});
place(OAR,['OPEN','TWILIGHT','CANYON'],2,200,1000);
const FRILL=def('frill','Frilled shark',1.8,[dpFrillH],{noScale:1,bw:36,bh:8,tlShow:36,sp:.28,rare:RARE.frill});place(FRILL,['TWILIGHT','CANYON'],2,500,1000);
const SNIPE=def('snipe','Slender snipe eel',1.3,[dpBigfin],{noScale:1,bw:30,bh:6,tlShow:30,sp:.3});place(SNIPE,['TWILIGHT','CANYON','ABYSS'],2,300,2000);
const BIGFIN=def('bigfin','Bigfin squid',7,dpBigfin,{noScale:1,bw:16,bh:12,tlShow:80,sp:.05,big:1,rare:RARE.bigfin});place(BIGFIN,['ABYSS','ICE_DEEP'],1,2200,6000,{rel:[60,110]});
const MANE=def('mane',"Lion's mane jellyfish",2,faMane,{noScale:1,bw:40,bh:13,tlShow:40,sp:.05,ac:.01});place(MANE,['ICE_DEEP','ICE'],2,20,400);
const GPO=def('gpo','Giant Pacific octopus',4,faOcto,{bh:20,sp:0,big:1,rare:RARE.gpo,an:1.5});{let bx=0,bd=1e9;const z=zr('KELP');if(z)for(let x=z[0]+40;x<z[1]-40;x+=4){const d=Math.abs(fb(x-29)-fb(x+29));if(isFloor(x)&&d<bd){bd=d;bx=x}}if(bx)add(GPO,bx,FB[bx]-GPO.hh+4,{lo:z[0]+30,hi:z[1]-30})}
// ---------------- deep floors and vents
placeFloor(def('spider','Giant sea spider',.7,[spr(["l......l......l",".l....l.l....l.","..l..l...l..l..","...lrrrrrrrl...","..l.l.....l.l..",".l...l...l...l.","l.....l.l.....l"],{l:'#ff8a5a',r:'#e8503a'}),
  spr(["...............","l.....l.l.....l",".l..l.....l..l.","..llrrrrrrrll..","..l..l...l..l..",".l....l.l....l.","l.....l.l.....l"],{l:'#ff8a5a',r:'#e8503a'})],{ws:.12,an:2}),['ABYSS','ICE_DEEP','ICE'],3,300,6000);
placeFloor(def('lily','Sea lily',.6,dpLily[0],{fi:c=>((T*.8+c.ph)|0)%2}),['ABYSS','CANYON'],3,1000,6000);
for(const c of E)if(c.K.id==='lily'){c.v=Math.floor(lr(0,dpLily.length));c.hs=Math.round(lr(8,20))}
placeFloor(def('glass','Glass sponge',.5,dpGlassA,{}),['ABYSS','ICE_DEEP','TWILIGHT'],3,800,6000);
const BRITTLE=def('brittle','Brittle star',.3,[spr(["..a...a..","...a.a...","aa..c..aa","..aacaa..","....a....","...a.a...","..a...a.."],{a:'#ff8a4a',c:'#c85a2a'}),
  spr([".a.....a.","..a...a..","a.a.c.a.a","..aacaa..","....a....","..a...a..",".a.....a."],{a:'#ff8a4a',c:'#c85a2a'})],{an:.7});placeFloor(BRITTLE,['ABYSS','CANYON','ICE_DEEP'],3,500,6000);
// vents: Pompeii worms on the black smokers, scaly-foot snails and vent shrimp at their feet
const POMP=def('pomp','Pompeii worm',.1,[spr(["r.r.r","rrrrr",".ttt.",".tTt.",".ttt.",".tTt.",".ttt."],{r:'#ff4a5a',t:'#e0d6c4',T:'#b8ac98'}),spr(["....r",".rrr.",".ttt.",".tTt.",".ttt.",".tTt.",".ttt."],{r:'#ff4a5a',t:'#e0d6c4',T:'#b8ac98'})],{noScale:1});
const SNAIL=def('snail','Scaly-foot snail',.045,dpSnail,{ws:.015});
const VSHRIMP=def('vshrimp','Vent shrimp',.05,[spr(["..sssk.","ssgssss",".s.s.s."],{s:'#ffd8cc',g:'#9ff4ff',k:'#111111'})],{noScale:1});
for(const [i,x0] of SMOKERS.entries()){let x=x0+(i%2?7:-7);if(!isFloor(x)||i%2)continue;add(POMP,x,FB[x]-3,{});
  if(i%3===0){const xs=x0+(i%2?-12:12);if(isFloor(xs))add(SNAIL,xs,FB[xs]-2,{lo:xs-20,hi:xs+20})}
  if(i%4===0)add(VSHRIMP,x0,FB[x0]-12,{x0,mem:[...Array(6)].map((_,j)=>({a:lr(0,6.3),r:lr(5,16),h:lr(2,22),w:lr(.4,1)*(j%2?1:-1)}))})}
const WOLF=def('wolf','Wolf eel',2,faWolf,{noScale:1});
for(const c of placeFloor(def('den','Rocky den',1,faDen,{noScale:1,sink:3}),['KELP'],2,0,600))add(WOLF,c.x,c.y,{o:0,den:c});
for(const c of E)if(c.K.id==='den'){const i=E.indexOf(c);E.splice(i,1);E.unshift(c)}   // dens draw behind the wolf eels

// ---------------- signature behaviour and drawing for the stars
// oarfish: hangs head up and ripples its whole silver body, red crest on top (c.y is the middle of the body)
OAR.u=c=>{if(--c.t<0){c.t=Math.floor(rr(200,500));c.ty=rr(c.ya,Math.min(c.yb,fb(c.x)-60));if(U()<.5)c.dir=-c.dir}
  if(c.x<c.lo)c.dir=1;else if(c.x>c.hi)c.dir=-1;const ax=c.x+c.dir*8;
  if(S(ax,c.y-44)||S(ax,c.y)||S(ax,c.y+44)){c.dir=-c.dir;c.ty=c.y-30}else c.x+=c.dir*.12;
  c.y+=clamp((c.ty-c.y)*.004,-.3,.3)+Math.sin(T*.7+c.ph)*.06;const f=Math.min(fb(c.x-6),fb(c.x+6))-50;if(c.y>f)c.y=f;if(c.y<SY+52)c.y=SY+52;
  for(let k=0;k<4&&c.x>ICE0-20&&S(c.x,c.y-46);k++)c.y+=2};
OAR.dr=c=>{const x0=c.x-cx,y0=c.y-44-cy;if(x0<-20||x0>W+20||y0>H||y0+96<0)return;
  for(let pass=0;pass<2;pass++)for(let i=0;i<88;i++){const x=Math.round(x0+Math.sin(i*.11-T*2.2+c.ph)*(1.5+i*.05)),y=Math.round(y0+i),w=i<4?4:i>78?2:3;
    if(pass===0){ctx.fillStyle=OL;ctx.fillRect(x-2,y-1,w+3,3)}else{ctx.fillStyle='#e4ecf4';ctx.fillRect(x,y,w,1);ctx.fillStyle='#a8b8cc';ctx.fillRect(x+w-1,y,1,1);if(i%5===2){ctx.fillStyle=(i>>2)%3===0?'#7aa0d8':'#c8d8e8';ctx.fillRect(x+1,y,1,1)}ctx.fillStyle='#ff3b4a';ctx.fillRect(x-1,y,1,1)}}
  ctx.fillStyle='#ff3b4a';for(let r=0;r<5;r++){const a=-1.9+r*.35+Math.sin(T*3+r)*.12;for(let j=2;j<9+r%2*3;j++)ctx.fillRect(Math.round(x0+1+Math.cos(a)*j),Math.round(y0+Math.sin(a)*j),1,1)}
  ctx.fillStyle='#111111';ctx.fillRect(Math.round(x0+Math.sin(-T*2.2+c.ph)*1.5)+1,Math.round(y0+2),1,1)};
// frilled shark: eel-like body behind a frilly head
FRILL.dr=c=>{const d=c.fl?-1:1,x0=c.x+d*18-cx,y0=c.y-cy;if(x0<-50||x0>W+50||y0<-20||y0>H+20)return;
  for(let pass=0;pass<2;pass++)for(let i=5;i<36;i++){const x=Math.round(x0-d*i),y=Math.round(y0-2+Math.sin(i*.2-T*2.5+c.ph)*2*(i/36+.2)),w=i<16?5:i<27?4:i<33?3:2;
    if(pass===0){ctx.fillStyle=OL;ctx.fillRect(x-1,y-1,3,w+2)}else{ctx.fillStyle='#7a6248';ctx.fillRect(x,y,1,w);ctx.fillStyle='#b49a74';ctx.fillRect(x,y+w-1,1,1);if(i===32){ctx.fillStyle='#7a6248';ctx.fillRect(x,y-3,1,3);ctx.fillRect(x,y+w,1,3)}}}
  api.blit(dpFrillH,x0+(d>0?-5:5-dpFrillH.width),y0-4,d<0)};
// slender snipe eel: a ribbon with a bird-like beak
SNIPE.dr=c=>{const d=c.fl?-1:1,x0=c.x+d*15-cx,y0=c.y-cy;if(x0<-40||x0>W+40||y0<-12||y0>H+12)return;
  for(let pass=0;pass<2;pass++)for(let i=0;i<30;i++){const x=Math.round(x0-d*i),y=Math.round(y0+Math.sin(i*.25-T*3.2+c.ph)*(.5+i*.06)),w=i<18?2:1;
    if(pass===0){ctx.fillStyle=OL;ctx.fillRect(x,y-1,1,w+2)}else{ctx.fillStyle=i<18?'#c08a4a':'#8a5a3a';ctx.fillRect(x,y,1,w);if(i%5===0&&i<24){ctx.fillStyle='#ffd08a';ctx.fillRect(x,y,1,1)}}}
  const hx=Math.round(x0),hy=Math.round(y0);ctx.fillStyle='#e0b070';for(let j=1;j<7;j++){ctx.fillRect(hx+d*j,hy-Math.round(j*.35),1,1);ctx.fillRect(hx+d*j,hy+1+Math.round(j*.35),1,1)}ctx.fillStyle='#111111';ctx.fillRect(hx,hy,1,1)};
// bigfin squid: hovers with long elbowed arms trailing down to the mud
BIGFIN.u=c=>{if(c.hy===undefined)c.hy=c.y;const nx=c.x+c.dir*.05;if(nx<c.lo||nx>c.hi||S(nx+c.dir*14,c.y)||S(nx+c.dir*14,c.y+40))c.dir=-c.dir;else c.x=nx;c.y=c.hy+Math.sin(T*.3+c.ph*3)*6;const f=fb(c.x)-24;if(c.y>f)c.y=c.hy=f};
BIGFIN.dr=c=>{const x0=Math.round(c.x-cx),y0=Math.round(c.y-cy),fl=fb(c.x)-cy-1;if(x0<-40||x0>W+40||y0>H||fl<-10)return;api.blit(dpBigfin,x0-4,y0-8);
  ctx.globalAlpha=.85;ctx.fillStyle='#f4d0c0';for(let j=0;j<10;j++){const hx=(j-4.5)*1.7,ex=c.x+Math.round(hx*2.6),ey=c.y+3;lnW(c.x+Math.round(hx*.4),c.y,ex,ey);const len=46+((j*13)%22);
    for(let k=1;k<len;k+=2){const y=ey+k;if(y-cy>fl)break;ctx.fillRect(Math.round(ex-cx+Math.sin(T*.8+j*1.3+k*.06)*k*.05),Math.round(y-cy),1,2)}}ctx.globalAlpha=1};
// lion's mane jellyfish: harmless here, long tentacles drift behind the bell
MANE.u=c=>{c.x+=c.dir*.05;if(c.x<c.lo||c.x>c.hi||S(c.x+c.dir*22,c.y))c.dir=-c.dir;if(c.by===undefined)c.by=c.y;c.y=c.by+Math.sin(T*.3+c.ph)*10;settle(c)};
MANE.dr=c=>{const x0=c.x-20-cx,y0=c.y-6-cy;if(x0<-30||x0>W+10||y0>H||y0+90<0)return;ctx.globalAlpha=.75;
  for(let i=0;i<8;i++){const tx=x0+5+i*4.3;ctx.fillStyle=i%2?'#f0a060':'#ffd0a0';for(let j=0;j<70-(i%3)*14;j+=3)ctx.fillRect(Math.round(tx+Math.sin(T*1.1+j*.07+i*.9+c.ph)*j*.08),Math.round(y0+12+j),1,2)}
  ctx.globalAlpha=1;api.blit(MANE.fr[Math.sin(T*1.6+c.ph)>0?0:1],x0,y0)};
// giant Pacific octopus: creeps over the rocks and jets off in a cloud of ink when the squid comes close
GPO.u=c=>{if(c.cd>0)c.cd--;const K=c.K;
  if(c.st>0){c.st--;c.x+=c.vx;c.y+=c.vy;c.vx*=.97;c.vy+=.03;if(S(c.x,c.y+K.hh)||S(c.x+Math.sign(c.vx)*K.hw,c.y))c.vx=-c.vx*.3;settle(c);if(c.st===0)c.vx=0;return}
  if(c.d<50&&c.cd<=0){c.st=50;c.cd=420;const d=c.dx>0?1:-1;c.vx=d*2.2;c.vy=-1.3;c.fl=d<0;api.ink(c.x,c.y,14);return}
  const tgt=fb(c.x)-K.hh+4;if(c.y<tgt-1)c.y=Math.min(tgt,c.y+.6);else{c.y=tgt;const nx=c.x+c.dir*.1;if(nx<c.lo||nx>c.hi||!isFloor(Math.round(nx+c.dir*K.hw))||U()<.003)c.dir=-c.dir;else c.x=nx;c.fl=c.dir<0}};
// Pompeii worms poke their red gill plumes out of tubes on the smokers and pull them in when the squid is near
POMP.fi=c=>c.d<40?1:0;
VSHRIMP.u=c=>{};VSHRIMP.dr=c=>{const s=VSHRIMP.fr[0];for(const q of c.mem){const x=c.x0+Math.cos(T*q.w+q.a)*q.r,y=FB[c.x0]-q.h-Math.sin(T*q.w*.7+q.a)*2;api.blit(s,Math.round(x-cx-3),Math.round(y-cy-2),Math.sin(T*q.w+q.a)*q.w>0)}};
// wolf eel: peeks out of its den and slides back in when the squid comes close
WOLF.u=c=>{const near=c.d<50;c.o+=near?(0-c.o)*.2:(1-c.o)*.01};
WOLF.dr=c=>{const v=Math.round(22*c.o),s=faWolf,dx=c.den.x-cx-faDen.width/2+15,dy=c.den.y-cy-faDen.height/2+3;if(v>0&&dx>-60&&dx<W+20&&dy>-20&&dy<H+20)ctx.drawImage(s,s.width-v,0,v,s.height,Math.round(dx),Math.round(dy),v,s.height)};
// sea lily: a stalk with a waving crown
KS.lily.dr=c=>{const h=c.hs,x0=Math.round(c.x-cx),fy=Math.round(fb(c.x)-cy);if(x0<-10||x0>W+10||fy<-30||fy-h>H)return;const sw=Math.round(Math.sin(T*.9+c.ph)*2);
  ctx.fillStyle=OL;ctx.fillRect(x0-1,fy-h,3,h+1);ctx.fillStyle='#c8b89a';for(let j=0;j<h;j++)ctx.fillRect(x0+Math.round(sw*j/h),fy-j,1,1);
  const fr=dpLily[c.v][((T*.8+c.ph)|0)%2];api.blit(fr,x0+sw-(fr.width>>1),fy-h-fr.height+2)};
// glow passes
const GLOW={
  pyro(c){const x=c.x-cx,y=c.y-cy;for(let i=0;i<9;i++){ctx.globalAlpha=clamp(.45+.55*Math.sin(T*3-i*.7+c.ph),0,1);ctx.fillStyle=i%2?'#a8fff0':'#ffe0f0';ctx.fillRect(Math.round(c.fl?x+7-i*2:x-8+i*2),Math.round(y-1+(i%2)*2),1,1)}},
  cookie(c){ctx.globalAlpha=.55+.3*Math.sin(T*2+c.ph);ctx.fillStyle='#9af0ff';ctx.fillRect(Math.round(c.x-cx-6),Math.round(c.y-cy+2),12,1)},
  drag(c){const K=c.K,f=K.fr[0],sx=Math.round(c.x-cx-f.width/2),sy=Math.round(c.y-cy-f.height/2),gp=K.gp;ctx.globalAlpha=.75;ctx.fillStyle='#9ad0ff';for(let i=0;i<gp.length;i+=2)ctx.fillRect(sx+(c.fl?f.width-1-gp[i]:gp[i]),sy+gp[i+1],1,1)},
  bcomb(c){const sx=Math.round(c.x-cx-5),sy=Math.round(c.y-cy-5);for(let r=0;r<6;r++){ctx.globalAlpha=.85;ctx.fillStyle=api.hsl((T*240+r*40+c.ph*50)%360,1,.65);ctx.fillRect(sx+1,sy+2+r,1,1);ctx.fillRect(sx+8,sy+2+((r+3)%6),1,1)}},
  sleeper(c){ctx.globalAlpha=.8;ctx.fillStyle='#8af0d8';const K=c.K;ctx.fillRect(Math.round(c.x-cx+(c.fl?-1:1)*(K.pw/2-6)),Math.round(c.y-cy-1),1,1)},
  chim(c){ctx.globalAlpha=.8;ctx.fillStyle='#5af0a0';const K=c.K;ctx.fillRect(Math.round(c.x-cx+(c.fl?-1:1)*(K.pw/2-4)),Math.round(c.y-cy-1),1,1)}};

// ================================================================= SECRETS
// new sprites (the ported ones come from eggs.js above)
const sp_=(rows,pal)=>api.spr(rows,pal);
const eSword=sp_(["kssRsssk","sKssssKs","kssssssk"],{s:'#b8c0c8',K:'#2a2a30',R:'#e03030',k:'#4a4a52'});
const eBomb=sp_(["ff..............","fff.bbbbbbbbbb..",".ffbbybbbbbbbbbb.","..bbbybbbbbbbbbbbn",".ffbbybbbbbbbbbb.","fff.bbbbbbbbbb..","ff.............."],{b:'#5a6a4a',y:'#e0c040',f:'#4a5a3a',n:'#3a4430'});
const eCar=sp_(["....dd..........dd..........","...d..d........d..d.........","..d....d......d....d........","........ssssssss............","......sswwwssswwwss.........","..ssssssssssssssssssss......",".sssssssssssssssssssssss....","sLsssggggssssssggggsssssr...","ssssgkkkgssssssgkkkgsssss...","....gkkkg......gkkkg........"],{s:'#c0c4c8',d:'#d8dce0',w:'#3a4a5a',g:'#2a2a2a',k:'#666666',L:'#ffe08a',r:'#d03030'});
const eMask=sp_(["..wwwww..",".wwkwkww.","wwwwwwwww","wkkwwwkkw","wkkwwwkkw","wwwwrwwww",".wkwrwkw.",".wwkwkww.","..wkwkw..","...www..."],{w:'#f0ece0',k:'#2a2a2a',r:'#c03030'});
const eIdol=sp_(["..yyy..",".yYyYy.",".yyyyy.","..yYy..",".yyyyy.","yy.y.yy","..yyy..",".yy.yy.","sssssss","sSsSsSs"],{y:'#ffd23f',Y:'#a07010',s:'#8a7a6a',S:'#5a4a3a'});
const eHat=sp_(["...hhhhh...","...hhhhh...","...bbbbb...","hhhhhhhhhhh"],{h:'#7a5a3a',b:'#3a2a1a'});
const eWhip=sp_([".llll.....","l....l....","l....llllll",".llll....."],{l:'#5a3a1a'});
const eRing=sp_([".y.",".y.","yYy","y.y","yyy"],{y:'#ffd23f',Y:'#fff6a0'});
const eBall=sp_(["..wwwww..",".wwwwwww.","wwrwwwrww","wwwwwwwww","wwwwrwwww","wrwwwwwrw","wwrrrrrww",".wwwwwww.","..wwwww.."],{w:'#f4f0e4',r:'#c83a2a'});
const eToy=sp_(["....ooo....","o..owwoooo.","oo.owwoooko","ooooowwooom","oo.owwoooo.","o..owwooo..","....oo....."],{o:'#ff7a1f',w:'#ffffff',k:'#111111',m:'#c04040'});
const eRedSub=(()=>{const g=egGrid(60,18);egEll(g,30,12,29,5,'g');egRect(g,22,3,12,6,'g');egRect(g,27,0,1,3,'k');egRect(g,30,1,1,2,'k');
  for(const [x,y] of [[27,4],[26,5],[27,5],[28,5],[27,6],[26,7],[28,7]])egPut(g,x,y,'r');egRect(g,40,10,3,1,'w');egPut(g,42,11,'w');egPut(g,41,12,'w');egPut(g,41,13,'w');
  egRect(g,0,11,3,3,'k');egRect(g,1,9,2,7,'k');for(let x=0;x<60;x++){if(g[15][x]!=='.')g[15][x]='G';if(g[16][x]!=='.')g[16][x]='G'}
  return egS(g,{g:'#5a646e',G:'#3a424a',k:'#2a2e34',r:'#d02a2a',w:'#e8e8e0'})})();
const eBottle=sp_(["..gggggggg..","ggGyyyyyGgcc","ggGyyyyyGgcc","..gggggggg.."],{g:'#4a8a5a',G:'#8ad0a0',y:'#ffd23f',c:'#8a6a3a'});
const eBot=[0,1].map(f=>sp_(["..ee.ee...","..eE.eE...","...kkk....","bbbbbbbb..","bBbbbbBb..","bbyyyybb..","bbbbbbbb..",f?"TtTtTtTt..":"tTtTtTtT..",".tttttt..."],{e:'#c8c8c8',E:'#3a3a3a',k:'#6a6a6a',b:'#c8902a',B:'#8a5a1a',y:'#ffd23f',t:'#4a4a4a',T:'#7a7a7a'}));
const eCube=sp_(["ccc","cCc","ccc"],{c:'#8a7a6a',C:'#6a5a4a'});
const eAlien=sp_(["..bbb..",".bbbbb.","bkbbbkb","bbbbbbb",".bbbb..","..bb...",".bbbbb.","b.bb...","..bb...",".b..b.."],{b:'#8a6a4a',k:'#111111'});
const eMech=spr(faTiger._r,{b:'#7a8a94',d:'#5a6a74',s:'#c8ccd0',g:'#3a4244',k:'#111111'});const eMechS=shrink(eMech,.55);
const eCRT=sp_(["cccccccccccccc","cssssssssssssc","csbbbbbbbbbbsc","csbbbbbbbbbbsc","csbbbbbbbbbbsc","csbbbbbbbbbbsc","csbbbbbbbbbbsc","csbbbbbbbbbbsc","cssssssssssssc","cccccccccccccc","....cccccc....","...cccccccc..."],{c:'#cfc6a8',s:'#8a8270',b:'#0a140a'});
const eFighter=(()=>{const g=egGrid(32,12);egEll(g,15,6,14,2.6,'g');for(let i=0;i<7;i++){egRect(g,8+i,6-i*.0,1,1,'g');egRect(g,10-i,1+i*.6,4,1,'g');egRect(g,10-i,10-i*.6,4,1,'g')}
  egRect(g,6,5,18,1,'o');egEll(g,22,5,3,1.4,'c');egRect(g,0,4,2,5,'k');egPut(g,29,6,'k');const s=egShear(g,.32,16);return egS(s.g,{g:'#a8acb4',o:'#e07a2a',c:'#2a3a5a',k:'#3a3a40'})})();
const ePlates=(()=>{const g=egGrid(90,22);egEll(g,45,20,44,6,'s',0,21);for(let i=0;i<9;i++){const x=12+i*8,h=5+Math.round(Math.sin(i/8*Math.PI)*8);for(let k=0;k<h;k++)egRect(g,x-Math.round((h-k)/2.2),15-k,Math.max(1,Math.round((h-k)/1.1)),1,'s')}
  return egS(g,{s:'#0b1c30'})})();
const eMedal=sp_(["..yyy..",".yYyYy.","yykykyy","yyyyyyy","yykkkyy",".yYyYy.","..yyy.."],{y:'#ffd23f',Y:'#c89a1a',k:'#5a3a10'});
const eTooth=sp_(["tttttttt","tTTTTTTt",".tTTTTt.",".tTTTTt.","..tTTt..","..tTTt..","...tt..."],{t:'#5a5048',T:'#9a8a74'});
const eLair=(()=>{const g=egGrid(56,26);egEll(g,28,24,26,16,'m',0,23);egRect(g,2,22,52,4,'M');for(let x=8;x<48;x+=6)egRect(g,x,15,3,2,'w');egEll(g,40,18,3.5,3.5,'t');egRect(g,39,17,3,1,'k');
  egRect(g,25,19,6,5,'d');egRect(g,17,2,1,7,'M');egRect(g,17,2,4,1,'M');egPut(g,30,6,'r');egRect(g,30,7,1,2,'M');return egS(g,{m:'#4a525c',M:'#2e343c',w:'#ffd86a',t:'#3a8ab0',k:'#1a2a3a',d:'#1a1e24',r:'#ff3030'})})();
const eBoat=sp_(["........m.............","........m.............","......bbbb............","bbbbbbbbbbbbbbbbbbbb..",".bbbbbbbbbbbbbbbbbb...","..bbbbbbbbbbbbbbbb...."],{m:'#0a1626',b:'#0a1626'},null);
const eGhost=sp_(["..........s.........","......sssss.sssss...","......sssss.sssss...","....s.sssss.sssss...","....s..sss...sss....","...sss.sssss.sssss..","...sss..s.....s.....","h......h......h....h","hhhhhhhhhhhhhhhhhhhh",".hhhhhhhhhhhhhhhhhh.","..hhhhhhhhhhhhhhhh.."],{s:'#a8ffd4',h:'#a8ffd4'},null);
const eShark=api.shadow(faWhitetip,'#071a30');
const eGearT=api.shadow(egGear,'#ffe28a');

// ---------------- placement helpers
// spots the base game already uses (clams, chests, wrecks, ruins, the shop): secrets keep clear of them so nothing hides them
const AVOID=[[540,215],[3266,3709],[4175,2612],[4878,2560],[6071,1586],[6960,262],[7315,321],[7771,1463],[8929,1458],[9532,282],[9892,302],[11409,2437],[12574,3734],[13731,3847],[8406,495],[8589,833]].map(([x])=>[x-34,x+34])
  .concat([[9540,281],[9600,263],[6930,255],[7360,337],[6220,1237],[7740,1462],[2650,3801],[8303,525],[8082,933],[8614,923]].map(([x])=>[x-8,x+20]),
  [[6890,6950],[7320,7370],[7690,7740],[9440,9720],[6230,6330],[2480,2760],[3100,3600],[5630,6080],[5760,5880],[8380,8450]]);
const blocked=(x,w)=>AVOID.some(([a,b])=>x<b&&x+w>a);
const flatAt=(lo,hi,w,tol)=>{let best=Math.round(lo),bd=1e9;for(let x=Math.round(lo);x<=hi;x+=2){if(blocked(x,w))continue;let mn=1e9,mx=-1e9,ok=1;for(let i=0;i<=w;i+=2){const k=x+i;if(!isFloor(k)){ok=0;break}const f=FB[k];if(f<mn)mn=f;if(f>mx)mx=f}
  if(!ok)continue;if(mx-mn<=tol)return x;if(mx-mn<bd){bd=mx-mn;best=x}}return best};
const maxFB=(x,w)=>{let m=0;for(let i=0;i<=w;i++)m=Math.max(m,fb(x+i));return m};
const minFB=(x,w)=>{let m=1e9;for(let i=0;i<=w;i++)m=Math.min(m,fb(x+i));return m};
const SEC=[];
// a secret on the floor: img sits on the deepest floor point under it, sunk by `sink` px. layer 'back' draws it before the terrain (half buried).
function onFloor(id,name,note,img,lo,hi,o){o=o||{};const w=img.width,x=flatAt(lo,hi,w,o.tol||6),y=(o.layer==='back'?Math.round((minFB(x,w)+maxFB(x,w))/2):minFB(x,w))-img.height+(o.layer==='back'?(o.sink||2):Math.min(o.sink??0,1));
  const s=Object.assign({id,name,note,img,x,y,r:o.r||40,layer:o.layer||'floor'},o);s.tx=s.tx??x+w/2;s.ty=s.ty??y+img.height/2;SEC.push(s);return s}
const cc=(img,cx)=>{const l=Math.round(cx-img.width/2);return[l,l]};
if(/dbg/.test(location.search))window.__SEC=SEC;
function free(id,name,note,o){const s=Object.assign({id,name,note,r:0},o);SEC.push(s);return s}

// ---------------- the secrets (name, short true or funny note). Ported from eggs.js, then new ones.
const sDuck=free('ducks','Rubber duck fleet','In 1992 a ship lost 28,800 bath toys in the Pacific. They washed up around the world for years.',{x:2224,v:.1,m:[...Array(14)].map((_,i)=>({dx:Math.round(lr(-60,60)),k:i%5===2?1:i%5===4?2:i%7===3?3:0,p:lr(0,6.3)}))});
const sShadow=free('shadow','Circling shadow','A tiny boat and a very big shadow. Nobody on that boat is going to like this.',{wx:9800,a:0,see:0});
const sWord=free('word','Message of light','Some plankton glow blue when the water moves. Real ones cannot spell. These ones are showing off.',{on:0,done:0,wait:0,t:0});
const sHelm=onFloor('helmet','Diving helmet and boot','Old hard hat divers wore brass helmets and lead boots. One boot weighed as much as a bowling ball.',egHelm,...cc(egHelm,7860),{sink:3});
const sGear=onFloor('gears','Bronze gear machine','Divers found a lump of bronze gears in a Greek wreck in 1901. It was a 2,000 year old machine for tracking the sky.',egGear,...cc(egGear,3008),{sink:3});
const sCab=free('cable','Cable muncher','Sharks really have bitten undersea internet cables. Maybe the electric hum smells like dinner.',{a:7400,b:7900,sx:7640,r:40});
const sSerp=free('serpent','Sea serpent','Old sea maps were full of sea serpents. Many sightings were probably oarfish.',{on:0,cd:60*75,x:0,ax:0,v:1,t:0,see:0});
const sGhost=free('ghost','Ghost ship','Sailors told of a ghost ship doomed to sail forever. Bad luck to see it. Good thing you are a squid.',{on:0,cd:60*40,x:0,ax:0,v:1,t:0,see:0});
const sPale=free('pale','The pale whale','A white sperm whale, like the one in Moby-Dick from 1851. Real white ones are very rare.',{on:0,cd:60*90,x:0,y:0,ax:0,ay:0,v:1,see:0});
const sISub=onFloor('ironsub','Iron submarine','Riveted plates and a big round window, straight out of a Jules Verne novel from 1870.',egSub.c,...cc(egSub.c,11440),{tol:10,layer:'back',sink:egSub.c.height-egSub.bot+6,r:95});
const sPiano=onFloor('piano','Sunken grand piano','It must have rolled off a very fancy ship. The tuning is off, but the fish do not mind. Swim over the keys.',egPno,...cc(egPno,11208),{tol:8,sink:2,cd:0,notes:[]});
const sBooth=onFloor('booth','Red phone booth','It rings now and then. Nobody down here has ever picked up.',egBth,...cc(egBth,2052),{tol:5,ring:0,t:0});
const sEye=free('eye','Eye in the trench','Giant squid have eyes as big as dinner plates. This one is bigger.',{o:0,t:0});
const sBloop=free('bloop','The Bloop','In 1997 microphones picked up a huge low sound in the Pacific. It was most likely ice cracking. Most likely.',{on:0,cd:60*100,x:0,y:0,t:0});
const sSta=onFloor('station','Spacecraft graveyard','Old spacecraft are steered down into the most remote patch of ocean. Hundreds rest on the seafloor there.',egSta,...cc(egSta,10956),{tol:12,layer:'back',sink:8,r:85});
const sSau=onFloor('saucer','Crashed saucer','Parked very badly. Little glowing footprints lead off into the dark.',egSau.c,...cc(egSau.c,10720),{tol:10,layer:'back',sink:egSau.c.height-egSau.rim+4,r:80});
const sCity=onFloor('city','Sunken city','Plato wrote about Atlantis, a city that sank in a single day. Nobody has found it. Until now, maybe.',egCity.c,...cc(egCity.c,2308),{tol:14,layer:'back',sink:30,r:100});
const sCap=free('capsule','Space capsule','Astronauts used to splash down in the sea and wait for a ship. This one is still waiting.',{x:11392,r:44});
const sGlove=free('glove','Astronaut glove','In 1965 an astronaut lost a spare glove on a spacewalk. This one took the long way down.',{x:1296,y:130});
const sLens=onFloor('lens','Lighthouse lens','Lighthouse lenses are rings of glass prisms. The biggest could throw light 30 km out to sea.',egLns,...cc(egLns,12884),{tol:10,sink:2,r:36});
// new homages and funny finds
const sSword=onFloor('sword','Energy sword','Someone lost their laser sword. It still hums. Please do not wave it near the squid.',eSword,...cc(eSword,1864),{tol:3,sink:1,r:40});
const sBomb=onFloor('bomb','Old warhead','A bomb from a long ago war. Divers still find these. Swim around it very, very gently.',eBomb,...cc(eBomb,8124),{tol:4,sink:3});
const sCar=onFloor('car','Time car','Two burning tyre tracks lead here and stop. Someone was in a big hurry to get to another year.',eCar,...cc(eCar,14300),{tol:4,sink:4,r:45});
const sMask=onFloor('mask','Hockey mask','An old hockey mask. Every time you look away it seems a little closer.',eMask,...cc(eMask,11820),{tol:3,sink:1,x0:0});
const sIdol=onFloor('idol','Golden idol','A battered hat, a coiled whip and a little golden idol. Swapping it for a bag of sand is a bad idea.',eIdol,...cc(eIdol,7600),{tol:4,sink:1});
const sRing=onFloor('ring','Ring on a chain','A plain gold ring on a chain, right next to a pool of lava. It feels like it wants to be thrown in.',eRing,...cc(eRing,5192),{tol:3,sink:1,r:34});
const sBall=free('ball','Volleyball friend','A volleyball with a face painted on in red. It has clearly been someone\'s only friend for a long time.',{x:5784,r:40});
const sToy=onFloor('toy','Lost toy clownfish','A child\'s stuffed clownfish. Somewhere a parent is searching the whole ocean for it.',eToy,...cc(eToy,960),{tol:3,sink:1,r:34});
const sRSub=free('redsub','Silent submarine','A grey submarine running silent with a red star on its tower. Real cold war subs played hide and seek for decades.',{x:5112,y:700,v:.15,r:70});
const sBottle=onFloor('bottle','Golden ticket','A bottle with a shiny golden ticket inside. The factory tour it promises was years ago.',eBottle,...cc(eBottle,3396),{tol:3,sink:1,r:34});
const sBot=onFloor('robot','Tidy robot','A little trash cube robot, still tidying the seafloor one cube at a time. Nobody told it to stop.',eBot[0],...cc(eBot[0],14556),{tol:6,sink:1,r:44,lo:14540,hi:14580,v:.2,cubes:[],t:200});
const sAlien=free('alien','Lost visitor','A small lost visitor with a glowing finger. It keeps pointing up at the sky. It just wants to go home.',{r:36});
const sMech=onFloor('mech','Mechanical shark','A giant mechanical shark from an old film set. The jaw is broken, which is a relief for everyone.',eMechS,...cc(eMechS,12812),{tol:8,sink:3,r:50});
const sCRT=free('screen','Green rain screen','An old computer, still on, raining green symbols. Maybe the ocean is a simulation. Try not to think about it.',{r:40});
const sFighter=onFloor('fighter','Crashed starfighter','A little starfighter, nose first in the mud. Wherever it was going, it missed by a whole galaxy.',eFighter,...cc(eFighter,8528),{tol:40,layer:'back',sink:6,r:60});
const sPlates=free('plates','Giant back plates','Huge spiky back plates slid past in the gloom. Probably just a very big fish. Probably.',{on:0,cd:60*120,x:0,y:0,ax:0,ay:0,v:1,see:0});
const sMedal=onFloor('medal','Cursed medallion','A gold medallion with a skull on it. Pirates who took one could never rest. Best leave it.',eMedal,...cc(eMedal,4284),{tol:3,sink:1,r:34});
{const PK=window.__POCKETS||[];[[sIdol,0],[sMedal,1]].forEach(([q,i])=>{const k=PK[i];if(!q||!k)return;q.x=k.cx-(q.img.width>>1);q.y=k.fy-q.img.height+1;q.tx=q.x+q.img.width/2;q.ty=q.y+q.img.height/2;q.layer='floor'})}
const sTooth=onFloor('tooth','Megalodon tooth','A fossil tooth as big as your hand, from a shark three times longer than a great white. Long extinct. Probably.',eTooth,...cc(eTooth,8292),{tol:4,sink:3,r:34});
const sLair=onFloor('lair','Secret lair','A secret lair by the volcano, with a shark tank and one big red button. Someone has very big plans.',eLair,...cc(eLair,3862),{tol:14,sink:6,r:70});
// derived spots
sHelm.boot={x:sHelm.x+23,y:maxFB(sHelm.x+23,11)-egBoot.height+2};
sIdol.hat={x:sIdol.x-14,y:maxFB(sIdol.x-14,11)-eHat.height+1};sIdol.whip={x:sIdol.x+10,y:maxFB(sIdol.x+10,10)-eWhip.height+1};
{const y=Math.round(yAt(7600));let x=1100;while(x<1400&&S(x,y))x++;sEye.x=x+10;sEye.y=y;sEye.r=120;sEye.tx=sEye.x;sEye.ty=y}
sSau.prints=[];for(let x=sSau.x+70;x<sSau.x+200;x+=6)if(isFloor(x))sSau.prints.push(x);
{const ax=4684-(eAlien.width>>1);sAlien.x=ax;sAlien.y=fb(ax)-eAlien.height+1;sAlien.tx=ax+4;sAlien.ty=sAlien.y+5}
{let y=980;const x=4048;y=2780;while(y<3200&&!S(x,y))y++;sCRT.x=x-7;sCRT.y=y-eCRT.height+1;sCRT.tx=x;sCRT.ty=y-6;sCRT.cols=[...Array(5)].map(()=>lr(0,6))}
const midW=(o,Y)=>{o.y=Math.round(Y-o.img.height/2);o.ty=Y;o.tx=o.x+(o.img.width>>1)};midW(sToy,76);midW(sBottle,1406);
sMask.x0=sMask.x;sCab.sx=(()=>{let x=6408;while(x<6600&&!isFloor(x))x++;return x})();sCab.a=sCab.sx-240;sCab.b=sCab.sx+240;
sAlien.tx=sAlien.x+4;
const found=new Set();
function findS(s){if(s.done)return;s.done=1;const n='Secret: '+s.name;found.add(n);api.discover(n,s.note,s.tx,s.ty,s.img?s.img.width:0,s.img?s.img.height:0)}

// ---------------- more homages: built only from generic objects and tropes
const ePScarf=sp_(["......c.c.............","......ccc..c..........",".....rgrgrgccc........","....rg.c..rgr.........","....gr.c...gr.........","....rg.c...rg.........","....gr.c...gr.........","....ff.c...ff.........",".......c..............","......ccc...www.wwwwwt"],
  {c:'#ff7a8a',r:'#a8202a',g:'#e8b830',f:'#ffe08a',w:'#7a5230',t:'#c8a070'});
const ePHelm=sp_(["....rrrrrr....","..rrRrrrrrrr..",".rrRrrrrrrrrr.",".rrggggggggrr.","rrgggggggggggr","rrgwwwggwwwggr","rrgggggggggggr","rrggggggggggrr",".rrgggggggrrr.",".rrrggggggrrr.","..rrrggggrrr..","...rrrrrrrr..."],
  {r:'#b8202a',R:'#ff6a5a',g:'#e8b830',w:'#e8fbff'});
const ePSlip=sp_(["...........b..","..........bwb.","..bbbbb..bbbb.",".bwbbbbbbbbbb.","bbbbbbbbbbbbh.","..........h...","....ssssssh...","..ssssssssssss","ssSssssSsssSss"],{b:'#bfefff',w:'#ffffff',h:'#8fd8f8',s:'#6a6a78',S:'#4a4a58'});
const ePHorse=[0,1].map(f=>sp_(["...................mm...","..................mhhh..",f?"........hhhhhhhhhhhhkhn.":"........hhhhhhhhhhhhehn.",".......hhhhhhhhhhhhhhhh.","......thhhhhhhhhhhh.....",".....tt.l..l...l..l.....","..pppppwpppppppwpppppp..",".pppppppppppppppppppppp.","..pppwpppppppppppwppp..."],
  {m:'#3a2418',h:'#8a5a3a',e:'#2a1a10',k:'#8a5a3a',n:'#5a3a2a',t:'#3a2418',l:'#6a4228',p:'#ff8ab0',w:'#ffe0ea'}));
const ePCrown=sp_(["y..y..y.............","yy.yy.yy.......ll...","yryybyyry....lllll..","yyyyyyyyy..llllllllll","YYYYYYYYY...lllllll..","..............lll....",".............lllll..."],{y:'#ffd23f',Y:'#c89a1a',r:'#e0203a',b:'#3a8aff',l:'#c8902a'});
const ePBear=sp_([".www....www.","wwpw....wpww","wwwwwwwwwwww","wwwwwwwwwwww","ww........ww","ww........ww","ww........ww","www......www","ww.w....w.ww"],{w:'#f6f6f8',p:'#d8d0dc'});
const ePCoon=sp_(["g....g...","gg..gg...","ggggggg..","kwkgkwk..","gggnggg..",".ggggg...","ggggggg.t","gggggggtk","ggggggg.t"],{g:'#8a8a92',k:'#1a1a1e',w:'#ffffff',n:'#2a2a2a',t:'#6a6a72'});
const ePJay=sp_(["..b...","..bb..",".bbbb.","obkbw.",".bbbb.","..wwbb","..w..b"],{b:'#3a7ae0',k:'#111111',w:'#f0f0f0',o:'#2a2a2a'});
const ePTowel=sp_(["rwrwrwrwrwrwrwrwrwrwrwrw","rwrwrwrwrwrwrwrwrwrwrwrw"],{r:'#e0403a',w:'#f4f0e4'});
const ePSnack=sp_([".ccc.","yyyyy","ggggg","yyyyy"],{c:'#e8c070',y:'#d8a050',g:'#6ac04a'});
const ePGum=(()=>{const g=egGrid(24,22);egEll(g,12,22,11.5,14,'p',0,21);egRect(g,0,21,24,1,'P');for(const [x,y] of [[6,12],[15,10],[19,16],[9,17],[13,15],[4,18],[17,20]])egPut(g,x,y,'s');
  for(let y=0;y<5;y++)egRect(g,7-y,3+y,10+y*2,1,y===4?'i':'r');egRect(g,8,8,8,3,'w');egRect(g,11,9,2,2,'d');egPut(g,9,9,'n');egPut(g,14,9,'n');egPut(g,12,1,'c');egPut(g,12,2,'c');
  return egS(g,{p:'#ff8ac8',P:'#e85aa0',s:'#ffffff',r:'#8a4a2a',i:'#ffffff',w:'#f0c890',d:'#8a4a2a',n:'#6ae0ff',c:'#ff3a6a'})})();
const sPScarf=onFloor('scarf','Striped scarf and wand','A red and gold striped scarf caught on the coral, next to a wooden wand snapped in two. Someone is going to be late for class.',ePScarf,...cc(ePScarf,10328),{tol:3,sink:1,r:36});
const sPHelm=onFloor('ironhelm','Red and gold helmet','A shiny red and gold metal helmet, half buried in the mud. Its owner probably flew off without it.',ePHelm,...cc(ePHelm,12040),{tol:4,layer:'back',sink:4,r:40});
const sPSlip=onFloor('slipper','Glass slipper','One glass slipper on a rock, left at midnight. It is exactly one size too small for a squid.',ePSlip,...cc(ePSlip,11620),{tol:4,sink:2,r:36});
const sPCrown=onFloor('crown','Crown and oil lamp','A jewelled crown and a dented oil lamp. Rub it if you like. Three wishes are not guaranteed.',ePCrown,...cc(ePCrown,4500),{tol:3,sink:1,r:36});
const sPBear=onFloor('bearhat','Bear-eared hat','A white hat with two little bear ears. Whoever wore it was off on some kind of adventure.',ePBear,...cc(ePBear,1080),{tol:3,sink:1,r:34});
const sPGum=onFloor('gumdrop','Candy house','A giant pink gumdrop with a tiny candy roof on top. Somebody lives in there. Probably somebody sweet.',ePGum,...cc(ePGum,12332),{tol:6,sink:2,r:44});
midW(sPBear,2946);
const sPHorse=free('horse','Gloomy horse','A horse on a pool float, drifting and staring at nothing. It does not want to talk about it.',{x:5144,see:0});
const sPPic=free('picnic','Beach picnic','A raccoon and a blue jay sharing snacks on a beach towel. They look like they skipped work for this.',{see:0});
{let best=20,bd=1e9;for(let x=20;x<180;x++){let mn=1e9,mx=-1e9;for(let i=0;i<24;i++){mn=Math.min(mn,FB[x+i]);mx=Math.max(mx,FB[x+i])}if(mx<SY-2&&mx-mn<bd){bd=mx-mn;best=x}}sPPic.x=best;sPPic.y=Math.max(...Array.from({length:24},(_,i)=>FB[best+i]))-2}
function popUpdate(){const h=sPHorse;h.x=5144+Math.sin(T*.04)*140;if(!h.done)watch(h,vis(h.x+12,SY,-10)&&P.y<SY+200);
  const p=sPPic;if(!p.done){const dx=P.x-(p.x+12),dy=P.y-p.y;watch(p,vis(p.x+12,p.y,0)&&dx*dx+dy*dy<160*160)}}
function popFront(){const p=sPPic;if(vis(p.x+12,p.y,40)){bl(ePTowel,p.x,p.y);bl(ePSnack,p.x+10,p.y-3);bl(ePCoon,p.x+2,p.y-8+(Math.sin(T*2)>.95?-1:0));bl(ePJay,p.x+17,p.y-6+(Math.sin(T*3.1)>.8?-1:0),true)}}
function popSurface(){const h=sPHorse;if(vis(h.x+12,SY,40))bl(ePHorse[Math.sin(T*.7)>.92?1:0],h.x,SY-7+Math.round(Math.sin(T*1.2)),Math.cos(T*.04)<0)}

// ================================================================= SECRET RUNTIME
const ICEX=Z.SURF?Z.SURF[1]:11750,VX=7850;
const vis=(x,y,m)=>api.vis(x,y,m);
const bl=(img,x,y,fl)=>api.blit(img,Math.round(x-cx),Math.round(y-cy),fl);
const nightK=()=>1-api.daylight();
const tone=(...a)=>{try{api.tone(...a)}catch(e){}};
const noteC=['#ffd23f','#7ff8ff','#ff7ad0','#9bff7a'];
for(const s of [sDuck,sShadow,sWord,sSerp,sGhost,sPale,sBloop,sPlates])s.tx=undefined;
sCab.tx=sCab.sx+6;sCab.ty=FB[sCab.sx]-8;sCap.tx=sCap.x+10;sCap.ty=SY;sBall.tx=sBall.x;sBall.ty=SY;
sRSub.tx=sRSub.x;sRSub.ty=sRSub.y;sGlove.tx=sGlove.x;sGlove.ty=sGlove.y;sGlove.r=26;
sBot.layer='none';sBot.y=fb(sBot.x+5)-eBot[0].height+1;sBot.tx=sBot.x;sBot.ty=sBot.y;
sPiano.notes=[...Array(8)].map(()=>({l:0,x:0,y:0,c:0}));
sMask.sh=0;
let sf=0;
// one place for every "seen on screen for a while" find
function watch(s,on){if(s.done)return;if(on){if(++s.see>90)findS(s)}else s.see=Math.max(0,(s.see|0)-1)}
function secUpdate(){sf++;const n=nightK(),inW=P.y>SY,m=meters(P.y),skyOn=SY-cy>12;
  if(sf%6===0)for(const s of SEC){if(s.done||s.tx===undefined||!s.r)continue;const dx=P.x-s.tx,dy=P.y-s.ty;if(dx*dx+dy*dy<s.r*s.r)findS(s)}
  // ducks drift over the drop-off
  sDuck.x+=sDuck.v;if(sDuck.x>2304)sDuck.v=-.1;if(sDuck.x<2144)sDuck.v=.1;
  if(!sDuck.done&&Math.abs(P.x-sDuck.x)<90&&P.y<SY+60)findS(sDuck);
  // glove and ball drift, the silent sub cruises its patrol
  sGlove.x=1296+Math.sin(T*.13)*40;sGlove.y=130+Math.sin(T*.21)*30;sGlove.tx=sGlove.x+5;sGlove.ty=sGlove.y+4;
  sBall.x=5784+Math.sin(T*.05)*120;sBall.tx=sBall.x;
  sRSub.x+=sRSub.v;if(sRSub.x>5262)sRSub.v=-.15;if(sRSub.x<4962)sRSub.v=.15;sRSub.tx=sRSub.x+30;sRSub.ty=sRSub.y+9;
  // tidy robot rolls back and forth and leaves little cubes
  {const b=sBot,nx=b.x+b.v;if(nx<b.lo||nx>b.hi||!isFloor(Math.round(nx+(b.v>0?9:0))))b.v=-b.v;else b.x=nx;b.y=fb(b.x+5)-eBot[0].height+1;b.tx=b.x+5;b.ty=b.y+5;
    if(--b.t<=0){b.t=Math.round(rr(500,900));if(b.cubes.length>=5)b.cubes.shift();b.cubes.push(Math.round(b.x+(b.v>0?-4:11)))}}
  // the mask creeps closer whenever it is off screen
  if(!vis(sMask.x+4,sMask.y+5,30)&&Math.abs(P.x-sMask.x)<500&&sf%120===0){const d=Math.sign(P.x-sMask.x),nx=sMask.x+d*6;if(Math.abs(nx-sMask.x0)<60&&isFloor(nx)&&isFloor(nx+9)){sMask.x=nx;sMask.y=maxFB(nx,9)-eMask.height+1;sMask.tx=nx+4;sMask.ty=sMask.y+5}}
  // piano keys play when the squid swims over them
  {const p=sPiano;if(p.cd>0)p.cd--;
    if(p.cd===0&&P.x>p.x-4&&P.x<p.x+egPno.width+4&&P.y>p.y-6&&P.y<p.y+egPno.height){p.cd=80;const b=P.x<p.x+16?1:P.x<p.x+32?1.26:1.5;
      [261.6,329.6,392,523.3].forEach((f,i)=>tone(f*b,1.1,'triangle',.03,0,i*.05));
      for(let i=0;i<3;i++){const o=p.notes.find(o=>o.l<=0);if(o){o.l=90;o.x=p.x+6+i*10;o.y=p.y+4;o.c=(sf+i)%4}}findS(p)}
    for(const o of p.notes)if(o.l>0){o.l--;o.y-=.35;o.x+=Math.sin(o.l*.15)*.3}}
  // the phone booth rings now and then
  {const b=sBooth;if(++b.t>=420){b.t=0;b.ring=90}if(b.ring>0){b.ring--;if(b.ring%30===29&&Math.abs(P.x-b.x)<220&&Math.abs(P.y-b.y)<160){tone(1250,.06,'square',.018);tone(1000,.06,'square',.018,0,.08);tone(1250,.06,'square',.018,0,.16)}}
    b.sh=b.ring>0&&b.ring%30>10?(b.ring&2?1:-1):0}
  // the eye opens when the squid comes close
  {const e=sEye,dx=P.x-e.x,dy=P.y-e.y,nr=dx*dx+dy*dy<120*120;if(nr)e.t=200;else if(e.t>0)e.t--;const tg=e.t>0?1:0;e.o+=(tg-e.o)*(tg?.03:.012);if(e.o<.004)e.o=0;
    if(tg&&!e.snd){e.snd=1;tone(70,1.4,'sawtooth',.02,.6)}if(!tg&&e.o<.05)e.snd=0;if(e.o>.9)findS(e)}
  // circling shadow under the little boat, far in the background near the reef
  sShadow.a+=.004;if(shadowOn(n)){const [bx,,sx,sy]=shadowPos();watch(sShadow,bx>10&&bx<W-10&&sy>0&&sy<H-20)}
  // the pale whale passes through the twilight now and then
  {const w=sPale;if(!w.on){if(inW&&m>120&&m<3500&&Math.abs(P.x-VX)>700&&P.x>2400&&P.x<ICEX&&--w.cd<=0){w.on=1;w.v=U()<.5?-1:1;w.x=w.v>0?-90:W+10;w.y=rr(24,H-70);w.ax=cx;w.ay=cy;w.see=0}}
    else{w.x+=w.v*.32;const [sx,sy]=paleP();if(sx<-200||sx>W+200||sy<-120||sy>H+120){w.on=0;w.cd=60*60*4+Math.round(rr(0,60*60*3))}else watch(w,sx>-30&&sx<W-50&&sy>-10&&sy<H-10)}}
  // a sea serpent humps along the horizon
  {const s=sSerp;if(!s.on){if(skyOn&&P.x>2400&&P.x<ICEX-300&&--s.cd<=0){s.on=1;s.v=U()<.5?-1:1;s.x=s.v>0?-80:W+80;s.ax=cx;s.t=0;s.see=0}}
    else{s.t++;s.x+=s.v*.28;const sx=s.x-(cx-s.ax)*.3;if(sx<-160||sx>W+160||s.t>60*40){s.on=0;s.cd=60*60*3+Math.round(rr(0,60*60*2))}else watch(s,skyOn&&sx>0&&sx<W)}}
  // a ghost ship on dark nights
  {const g=sGhost;if(!g.on){if(n>.6&&skyOn&&P.x>460&&P.x<ICEX&&--g.cd<=0){g.on=1;g.v=U()<.5?-1:1;g.x=rr(40,W-70);g.ax=cx;g.t=0;g.see=0}}
    else{g.t++;g.x+=g.v*.12;const sx=g.x-(cx-g.ax)*.25;if(g.t>60*30||sx<-80||sx>W+80){g.on=0;g.cd=60*60*3+Math.round(rr(0,60*60*2))}else watch(g,skyOn&&sx>-10&&sx<W-20)}}
  // huge spiky back plates slide past in the deep gloom
  {const p=sPlates;if(!p.on){if(inW&&m>300&&m<2500&&P.x<ICEX&&--p.cd<=0){p.on=1;p.v=U()<.5?-1:1;p.x=p.v>0?-100:W+10;p.y=rr(30,H-60);p.ax=cx;p.ay=cy;p.see=0}}
    else{p.x+=p.v*.4;const sx=p.x-(cx-p.ax)*.3,sy=p.y-(cy-p.ay)*.3;if(sx<-220||sx>W+220||sy<-120||sy>H+120){p.on=0;p.cd=60*60*5+Math.round(rr(0,60*60*3))}else watch(p,sx>-40&&sx<W-50&&sy>-10&&sy<H-10)}}
  // the Bloop: a huge low sound in the deep
  {const b=sBloop;if(!b.on){if(inW&&m>2500&&--b.cd<=0){b.on=1;b.t=0;const d=U()<.5?-1:1;b.x=P.x+d*rr(90,150);b.y=P.y+rr(-50,50);tone(52,2.6,'sine',.12,.5);tone(38,2.2,'triangle',.08,.6,.15)}}
    else{b.t++;if(b.t===50)findS(b);if(b.t>260){b.on=0;b.cd=60*60*4+Math.round(rr(0,60*60*3))}}}
  // message of light in the shallows, once a night
  {const k=sWord;if(n<.2){k.done2=0;k.wait=0}
    if(!k.on){if(!k.done2&&n>.6&&inW&&P.y<yAt(120)&&P.x>460&&P.x<7600){if(++k.wait>120){const d=P.vx<0?-1:1;let x=P.x+d*70,y=clamp(P.y-24,SY+20,yAt(120));
        if(S(x,y+12)||S(x-30,y+12)||S(x+30,y+12)){x=P.x;y=clamp(P.y-30,SY+18,P.y)}k.on=1;k.done2=1;k.t=0;k.x=x;k.y=y;for(let i=0;i<egPkS.length;i++)egPkS[i]=(U()*2-1)*(i%2?26:56)}}}
    else{k.t++;if(k.t===220&&vis(k.x,k.y,0))findS(k);if(k.t>760)k.on=0}}
}
const shadowOn=n=>(n>.35||Math.floor(T/60)%7===3)&&cy<260;
const shadowPos=()=>{const sky=SY-cy,bx=W/2+(sShadow.wx-(cx+W/2))*.5;return[bx,sky,bx+Math.cos(sShadow.a)*36-54,sky+56+Math.sin(sShadow.a)*9]};
const paleP=()=>[sPale.x-(cx-sPale.ax)*.3,sPale.y-(cy-sPale.ay)*.3];
function secDraw(layer){for(const s of SEC)if(s.img&&s.layer===layer&&vis(s.x+s.img.width/2,s.y+s.img.height/2,Math.max(s.img.width,s.img.height)/2+40))api.blit(s.img,Math.round(s.x-cx+(s.sh||0)),Math.round(s.y-cy))}
// far background, before the terrain
function secBack(){const n=nightK(),sky=SY-cy;
  if(shadowOn(n)){const [bx,,sx,sy]=shadowPos();if(bx>-80&&bx<W+80){ctx.globalAlpha=Math.sin(sShadow.a)>0?.5:.36;api.blit(eShark,Math.round(sx),Math.round(sy),Math.sin(sShadow.a)>0);
      ctx.globalAlpha=.75;const by=sky-eBoat.height+4+Math.round(Math.sin(T*1.7));api.blit(eBoat,Math.round(bx-12),by);if(n>.4){ctx.fillStyle='#ffd23f';ctx.fillRect(Math.round(bx-4),by+3,1,1)}ctx.globalAlpha=1}}
  if(sPale.on){const [sx,sy]=paleP();ctx.globalAlpha=.68;api.blit(egPale,Math.round(sx),Math.round(sy+Math.sin(T*.6)*2),sPale.v<0);ctx.globalAlpha=1}
  if(sPlates.on){const sx=sPlates.x-(cx-sPlates.ax)*.3,sy=sPlates.y-(cy-sPlates.ay)*.3+Math.sin(T*.5)*3;ctx.globalAlpha=.55;api.blit(ePlates,Math.round(sx),Math.round(sy),sPlates.v<0);ctx.globalAlpha=1}
  if(sSerp.on&&sky>0){const s=sSerp,sx=s.x-(cx-s.ax)*.3,k=clamp(Math.min(1,s.t/120,(60*40-s.t)/120),0,1);ctx.globalAlpha=.85*k;
    for(let i=0;i<4;i++){const hx=Math.round(sx-s.v*(18+i*17)),v=Math.round(clamp(5+3.5*Math.sin(T*1.8-i*.9),0,egHump.height));if(v>0&&hx>-20&&hx<W+20)ctx.drawImage(egHump,0,0,egHump.width,v,hx-7,sky-v+1,egHump.width,v)}
    api.blit(egHead,Math.round(sx-(s.v<0?egHead.width-4:4)),Math.round(sky-egHead.height+2+Math.sin(T*1.8+.9)*1.5),s.v<0);ctx.globalAlpha=1}
  if(sGhost.on&&sky>0){const g=sGhost,sx=Math.round(g.x-(cx-g.ax)*.25),k=clamp(Math.min(g.t/150,(60*30-g.t)/150),0,1),f=.38+.14*Math.sin(T*7)*Math.sin(T*2.3);
    ctx.globalAlpha=k*.18;api.blit(eGhost,sx-1,sky-eGhost.height+3);api.blit(eGhost,sx+1,sky-eGhost.height+3);ctx.globalAlpha=k*f;api.blit(eGhost,sx,sky-eGhost.height+3+Math.round(Math.sin(T)),g.v<0);ctx.globalAlpha=1}
  secDraw('back')}
// after the terrain
function secFloor(){
  {const a=Math.max(sCab.a,cx-1)|0,b=Math.min(sCab.b,cx+W+1)|0;if(b>a)for(let pass=0;pass<2;pass++)for(let x=a;x<b;x++){const y=FB[x]-cy-3,y2=FB[x+1]-cy-3,t=Math.min(y,y2),h=Math.abs(y-y2)+2;if(t>H+4||t+h<-4)continue;
    if(pass===0){ctx.fillStyle=OL;ctx.fillRect(x-cx,t-1,1,h+2)}else{ctx.fillStyle=x%40<3?'#e8c838':x%40===3?'#a8b0bc':'#56606e';ctx.fillRect(x-cx,t,1,h)}}}
  secDraw('floor');
  if(vis(sHelm.x,sHelm.y,60))bl(egBoot,sHelm.boot.x,sHelm.boot.y);
  if(vis(sIdol.x,sIdol.y,60)){bl(eHat,sIdol.hat.x,sIdol.hat.y);bl(eWhip,sIdol.whip.x,sIdol.whip.y)}
  if(vis(sBot.x,sBot.y,40)){for(const x of sBot.cubes)bl(eCube,x,fb(x+1)-2);bl(eBot[(sf>>3)&1],sBot.x,sBot.y,sBot.v<0)}
  if(vis(sCRT.x,sCRT.y,40))bl(eCRT,sCRT.x,sCRT.y);
  if(vis(sAlien.x,sAlien.y,30))bl(eAlien,sAlien.x,sAlien.y)}
// in front, with the animals
function secFront(){
  if(vis(sGlove.x,sGlove.y,20)){ctx.save();ctx.translate(Math.round(sGlove.x-cx)+5,Math.round(sGlove.y-cy)+5);ctx.rotate(Math.sin(T*.5)*.5);ctx.drawImage(egGlv,-5,-5);ctx.restore()}
  {const x=sCab.sx,y=FB[x]-2;if(vis(x,y,40)){const b=Math.sin(T*9)>.3?1:0;ctx.save();ctx.translate(Math.round(x-cx+Math.sin(T*1.3)*2),Math.round(y-cy)-1-b);ctx.rotate(.42+Math.sin(T*9)*.04);ctx.drawImage(egCShk,-egCShk.width+1,-5);ctx.restore()}}
  {const e=sEye;if(vis(e.x,e.y,40)){const x=Math.round(e.x-cx),y=Math.round(e.y-cy);ctx.fillStyle='#21121f';ctx.beginPath();ctx.ellipse(x,y,22,12,0,0,7);ctx.fill();ctx.fillStyle='#2e1a2c';ctx.beginPath();ctx.ellipse(x,y-2,18,8,0,0,7);ctx.fill();
    if(e.o<.05){ctx.fillStyle='#120a10';ctx.fillRect(x-14,y,28,1)}}}
  {const x=sGear.x+8,y=sGear.y-6;if(vis(x,y,20)){ctx.globalAlpha=.35+.15*Math.sin(T*2);ctx.fillStyle='#ffe28a';for(let i=0;i<12;i++){const a=T*.6+i/12*Math.PI*2;ctx.fillRect(Math.round(x-cx+Math.cos(a)*7),Math.round(y-cy+Math.sin(a)*7),1,1)}ctx.globalAlpha=1}}
  for(const o of sPiano.notes)if(o.l>0&&vis(o.x,o.y,8)){const x=Math.round(o.x-cx),y=Math.round(o.y-cy);ctx.globalAlpha=Math.min(1,o.l/30);ctx.fillStyle=noteC[o.c];ctx.fillRect(x+2,y,1,5);ctx.fillRect(x,y+4,3,2);ctx.fillRect(x+3,y,2,1);ctx.globalAlpha=1}
  if(sBooth.sh&&vis(sBooth.x,sBooth.y,20)){const x=Math.round(sBooth.x-cx),y=Math.round(sBooth.y-cy);ctx.fillStyle='#ffffff';ctx.fillRect(x-4,y+2,2,1);ctx.fillRect(x-5,y+5,2,1);ctx.fillRect(x+16,y+2,2,1);ctx.fillRect(x+17,y+5,2,1)}
  if(vis(sRSub.x+30,sRSub.y,70))bl(eRedSub,sRSub.x,sRSub.y+Math.sin(T*.4)*2,sRSub.v<0)}
// floating on the surface
function secSurface(){
  if(sDuck.x+90>cx&&sDuck.x-90<cx+W&&cy<60)for(const d of sDuck.m){const s=egToys[d.k];bl(s,sDuck.x+d.dx,SY-s.height+3+Math.round(Math.sin(T*2+d.p)),sDuck.v<0)}
  if(vis(sCap.x+40,SY,90)){const x=sCap.x,y=SY-11+Math.round(Math.sin(T*1.3)*1.2);
    for(let i=0;i<3;i++){const px=Math.round(x+24+i*19-cx),py=Math.round(SY-1-cy+Math.sin(T*1.5+i));for(let k=0;k<16;k+=2){ctx.fillStyle=OL;ctx.fillRect(px+k,py-1,2,4);ctx.fillStyle=(k>>1)%2?'#f4f4f0':'#ff7a2a';ctx.fillRect(px+k,py,2,2)}}
    ctx.fillStyle='#d8d8d0';for(let i=0;i<3;i++)ctx.fillRect(Math.round(x+19-cx),Math.round(y+6+i-cy),5+i*19,1);bl(egCap,x,y)}
  if(vis(sBall.x,SY,20))bl(eBall,sBall.x-4,SY-6+Math.round(Math.sin(T*1.7)))}
function secLights(L){
  const sau=sSau,sub=sISub;if(vis(sau.x+33,sau.y,80))L(sau.x+33-cx,sau.y+egSau.rim-6-cy,46,.55);
  if(vis(sub.x+63,sub.y,90)){L(sub.x+egSub.wx-cx,sub.y+egSub.wy-cy,30,.7);L(sub.x+50-cx,sub.y+egSub.wy-cy,60,.4)}
  if(vis(sCity.x+75,sCity.y,120))L(sCity.x+75-cx,sCity.y+30-cy,70,.35);
  if(vis(sLens.x,sLens.y,50))L(sLens.x+10-cx,sLens.y+12-cy,44,.85);
  if(sEye.o>.05&&vis(sEye.x,sEye.y,40))L(sEye.x-cx,sEye.y-cy,34,.5*sEye.o);
  if(sBooth.ring>0&&vis(sBooth.x,sBooth.y,30))L(sBooth.x+7-cx,sBooth.y+14-cy,22,.4);
  if(vis(sSword.x,sSword.y,40))L(sSword.x+15-cx,sSword.y+1-cy,22,.6);
  if(vis(sCRT.x,sCRT.y,40))L(sCRT.x+7-cx,sCRT.y+5-cy,24,.5);
  if(vis(sLair.x,sLair.y,60))L(sLair.x+40-cx,sLair.y+18-cy,26,.45);
  if(vis(sAlien.x,sAlien.y,30))L(sAlien.tx-cx,sAlien.ty-cy,10,.5);
  if(vis(sCap.x,SY,40))L(sCap.x+10-cx,SY-12-cy,12,.5);
  for(const s of DIM)if(vis(s.tx,s.ty,60))L(s.tx-cx,s.ty-cy,s.img.width*.6+14,.3)}
const DIM=[sSta,sFighter,sPHelm,sPBear,sPiano,sRing,sTooth,sISub];
function secGlow(){
  {const s=sSau;if(vis(s.x+33,s.y,140)){const x=Math.round(s.x-cx),y=Math.round(s.y-cy),cols=['#ff4a4a','#ffd23f','#4aff7a','#4ac8ff','#ff6ae0'],k=Math.floor(T*5);
    ctx.globalAlpha=.22+.08*Math.sin(T*3);ctx.fillStyle='#bff8ff';ctx.beginPath();ctx.ellipse(x+34,y+egSau.dome,10,6,.16,0,7);ctx.fill();ctx.globalAlpha=1;
    egSau.L.forEach(([lx,ly],i)=>{if((i+k)%3===0)return;ctx.fillStyle=cols[(i+k)%5];ctx.fillRect(x+lx,y+ly,2,1)});
    ctx.fillStyle='#7dff9a';ctx.globalAlpha=.45+.25*Math.sin(T*2);s.prints.forEach((px,i)=>{const sx=px-cx;if(sx<-2||sx>W)return;ctx.fillRect(Math.round(sx)+(i%2)*2,Math.round(FB[px]-cy)-1-(i%2),2,1)});ctx.globalAlpha=1}}
  {const s=sISub;if(vis(s.x+egSub.wx,s.y,40)){ctx.globalAlpha=.35+.2*Math.sin(T*1.4);ctx.fillStyle='#bff8ff';ctx.fillRect(Math.round(s.x+egSub.wx-cx)-2,Math.round(s.y+egSub.wy-cy)-2,4,4);ctx.globalAlpha=1}}
  {const s=sCity;if(vis(s.x+75,s.y+30,110)){const x=Math.round(s.x-cx),y=Math.round(s.y-cy);ctx.fillStyle='#5ff8e8';egCity.C.forEach(([px,py],i)=>{ctx.globalAlpha=.35+.45*Math.max(0,Math.sin(T*1.5-i*.21));ctx.fillRect(x+px,y+py,1,1)});ctx.globalAlpha=1}}
  {const s=sLens;if(vis(s.x,s.y,140)){const x=s.x+10-cx,y=s.y+12-cy,c=Math.cos(T*.9),len=130*Math.abs(c),d=c>0?1:-1;
    ctx.globalAlpha=.16*Math.abs(c);ctx.fillStyle='#fff6c0';ctx.beginPath();ctx.moveTo(x,y-2);ctx.lineTo(x+d*len,y-14);ctx.lineTo(x+d*len,y+12);ctx.lineTo(x,y+2);ctx.fill();
    ctx.globalAlpha=.6+.4*Math.abs(c);ctx.fillStyle='#fffbe0';ctx.fillRect(Math.round(x)-1,Math.round(y)-1,3,3);ctx.globalAlpha=1}}
  {const e=sEye;if(e.o>.02&&vis(e.x,e.y,40)){const x=e.x-cx,y=e.y-cy,o=e.o,px=Math.round(clamp((P.x-e.x)/50,-1,1)*5),py=Math.round(clamp((P.y-e.y)/50,-1,1)*1.5);
    ctx.save();ctx.beginPath();ctx.ellipse(x,y,14,7*o+.01,0,0,7);ctx.clip();ctx.fillStyle='#e8dc9a';ctx.fillRect(x-14,y-8,28,16);
    ctx.fillStyle='#ff8a10';ctx.beginPath();ctx.arc(x+px,y+py,6.5,0,7);ctx.fill();ctx.fillStyle='#ffc83a';ctx.beginPath();ctx.arc(x+px,y+py,4,0,7);ctx.fill();
    ctx.fillStyle='#140808';ctx.fillRect(Math.round(x+px)-1,Math.round(y+py)-6,2,12);ctx.fillStyle='#ffffff';ctx.fillRect(Math.round(x+px)+2,Math.round(y+py)-3,1,1);ctx.restore();
    ctx.strokeStyle='#120a10';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(x,y,14,7*o+.5,0,0,7);ctx.stroke()}}
  if(vis(sCap.x,SY,40)&&Math.floor(T*2)%2){ctx.fillStyle='#ff3b3b';ctx.fillRect(Math.round(sCap.x+10-cx),Math.round(SY-12+Math.sin(T*1.3)*1.2-cy),2,1)}
  if(sBloop.on){const b=sBloop,x=b.x-cx,y=b.y-cy;ctx.strokeStyle='#9fd8ff';ctx.lineWidth=1;for(let i=0;i<3;i++){const r=(b.t-i*28)*1.5;if(r<=0)continue;ctx.globalAlpha=Math.max(0,.55*(1-b.t/260));ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke()}ctx.globalAlpha=1}
  {const k=sWord;if(k.on){const t=k.t,f=t<200?api.ss(t/200):t<520?1:1-api.ss((t-520)/240),a=t<60?t/60:t>520?Math.max(0,1-(t-520)/240):1,x0=k.x-cx,y0=k.y-cy;
    if(x0>-90&&x0<W+90&&y0>-60&&y0<H+60){ctx.fillStyle='#7ff8ff';for(let i=0;i<egWord.length;i++){const [tx,ty]=egWord[i],sx=egPkS[i*2],sy=egPkS[i*2+1];
      ctx.globalAlpha=a*(.7+.3*Math.sin(T*6+i));const s=f>.85?2:1;ctx.fillRect(Math.round(x0+sx+(tx-sx)*f),Math.round(y0+sy+(ty-sy)*f+Math.sin(T*2+i*.3)*(1-f)*3),s,s)}ctx.globalAlpha=1}}}
  // energy sword blade, humming
  {const s=sSword;if(vis(s.x,s.y,40)){const x=Math.round(s.x-cx)+eSword.width,y=Math.round(s.y-cy)+1;ctx.globalAlpha=.85+.15*Math.sin(T*23);ctx.fillStyle='#7aff9a';ctx.fillRect(x,y-1,14,3);ctx.fillStyle='#eaffee';ctx.fillRect(x,y,14,1);ctx.globalAlpha=1}}
  // green rain on the old screen
  {const s=sCRT;if(vis(s.x,s.y,40)){const x=Math.round(s.x-cx)+2,y=Math.round(s.y-cy)+2;for(let c=0;c<5;c++){const h=Math.floor(T*6+s.cols[c]*10)%9;for(let j=0;j<6;j++){const r=(h-j+9)%9;if(r>5)continue;ctx.fillStyle=r===0?'#d8ffd8':r<3?'#3aff5a':'#1a8a2a';ctx.fillRect(x+c*2,y+j,1,1)}}}}
  // lair button, ring glint, alien finger
  if(vis(sLair.x,sLair.y,60)&&Math.floor(T*1.5)%2){ctx.fillStyle='#ff3030';ctx.fillRect(Math.round(sLair.x+30-cx),Math.round(sLair.y+6-cy),1,1)}
  if(vis(sRing.x,sRing.y,20)&&Math.sin(T*1.3)>.9){ctx.fillStyle='#fffbe0';ctx.fillRect(Math.round(sRing.x+1-cx),Math.round(sRing.y+2-cy),1,1)}
  if(vis(sAlien.x,sAlien.y,30)){ctx.globalAlpha=.6+.4*Math.sin(T*3);ctx.fillStyle='#ffb04a';ctx.fillRect(Math.round(sAlien.x-cx),Math.round(sAlien.y-cy)+6,1,1);ctx.globalAlpha=1}
}

// ================================================================= NIGHT LIFE (comes out after dark, fades in and out, harmless)
const nR=rng(5151),nl=(a,b)=>a+nR()*(b-a);
const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
const nLant=spr(["..sss..","tssssek","..ssss."],{s:'#9aa8c0',t:'#6a7890',e:'#e8f8ff',k:'#111111'});
const nJel=[spr(["..ggggg..",".gwwwwwg.","gwwwwwwwg","G.G.G.G.G",".t.t.t.t.","t.t.t.t.t",".t...t..."],{g:'#bfe8ff',w:'#e8f8ff',G:'#7aff9a',t:'#a8d8f0'}),
  spr(["...ggg...","..gwwwg..",".gwwwwwg.","G.G.G.G.G",".t.t.t.t.",".t.t.t.t.","t...t...t"],{g:'#bfe8ff',w:'#e8f8ff',G:'#7aff9a',t:'#a8d8f0'})];
const hsR=["ff....................","fmmmmmmmmmmmmm........",".mmmmmmmmmmmmmmeaaaaaa","fmmmmmmmmmmmmmmmaaaaaaa","ff..............aaaa..."];
const nHum=[spr(hsR,{f:'#a82a24',m:'#c8382e',e:'#ffe08a',a:'#b83028'}),spr(hsR,{f:'#d8c0b8',m:'#f0dcd4',e:'#ffe08a',a:'#e8cfc6'})];
const ocR=[["...mmmm...","..mmsmmm..",".mmmmmmsm.",".msmmmmmm.",".mekmmekm.","..mmmmmm..",".m.mm.mm.m","m..m..m..m"],["...mmmm...","..mmsmmm..",".mmmmmmsm.",".msmmmmmm.",".mekmmekm.","..mmmmmm..","..mmmmmm..",".m.m..m.m."]];
const nOct=ocR.map(r=>spr(r,{m:'#5ac8c0',s:'#d0fff0',e:'#ffffff',k:'#111111'}));
const NE=[];
const openCol=(x,y0,y1)=>{for(let y=y0;y<=y1;y+=12)if(S(x,y)||S(x-20,y)||S(x+20,y))return false;return true};
function nPlace(kind,zs,n,m0,m1,mn0,mn1,o){for(let i=0;i<n;i++)for(let k=0;k<60;k++){const z=pickZ(zs);if(!z)return;const x=Math.round(nl(z[0]+60,z[1]-60)),dy=Math.round(yAt(nl(m0,m1))),ny=Math.round(yAt(nl(mn0,mn1)));
  if(dy>fb(x)-30||!openCol(x,ny,dy))continue;NE.push(Object.assign({kind,x,ax:x,y:dy,dy,ny,a:0,ph:nl(0,6.3),dir:nR()<.5?-1:1,vx:0,st:0},o&&o()));break}}
const memb=(n,sx,sy)=>()=>({mem:[...Array(n)].map(()=>({dx:nl(-sx,sx),dy:nl(-sy,sy),p:nl(0,6.3)}))});
nPlace('lant',['OPEN','TWILIGHT','CANYON'],4,450,750,30,120,memb(9,22,10));
nPlace('jel',['OPEN','PIRATE','TWILIGHT'],3,300,450,12,60,memb(3,16,10));
nPlace('hum',['OPEN','CANYON'],2,400,600,40,120,memb(4,30,12));
// reef hunters: moray eels and reef octopuses on the reef floor
function nFloor(kind,zs,n){for(let i=0;i<n;i++)for(let k=0;k<60;k++){const z=pickZ(zs);if(!z)return;const x=Math.round(nl(z[0]+40,z[1]-40));if(!isFloor(x)||!isFloor(x-12)||!isFloor(x+12)||meters(FB[x])>120)continue;
  NE.push({kind,x,ax:x,y:FB[x]-4,a:0,ph:nl(0,6.3),dir:nR()<.5?-1:1,vx:0,st:0,f:0});break}}
nFloor('moray',['REEF','REEF2','PIRATE'],3);nFloor('oct',['REEF','REEF2','KELP'],2);
setTimeout(()=>{if(typeof api.namePt!=='function')return;const NN={lant:'Lanternfish school',jel:'Crystal jellies',hum:'Humboldt squid pack',moray:'Moray eel',oct:'Reef octopus'};for(const c of NE)if(NN[c.kind])api.namePt({n:NN[c.kind],free:1,h:14,get:()=>c.a>.4?[c.x,c.y]:null})},350);
let nN=0;
function nightUpdate(){const n=1-api.daylight();nN=n;const up=smooth((n-.3)/.5),ta=n>.5?1:0;
  for(const c of NE){if(Math.abs(c.ax-P.x)>1400)continue;const on=vis(c.x,c.y,90);
    if(on)c.a+=clamp(ta-c.a,-.005,.005);else c.a=ta;          // fade on screen, switch only off screen
    if(c.a<=0&&!on)continue;
    if(c.kind==='moray'||c.kind==='oct'){const sp=c.kind==='moray'?.25:.08,nx=c.x+c.dir*sp,k=Math.round(nx+c.dir*12);
      if(Math.abs(nx-c.ax)>140||!isFloor(k)||Math.abs(fb(k)-fb(c.x))>6||U()<.002)c.dir=-c.dir;else c.x=nx;
      const dx=c.x-P.x,dy=c.y-P.y;if(c.kind==='oct'&&dx*dx+dy*dy<40*40)c.dir=dx>0?1:-1;
      c.y+=((fb(c.x)-(c.kind==='moray'?6:5))-c.y)*.2;c.f+=c.kind==='moray'?.2:.05;continue}
    const ty=c.dy+(c.ny-c.dy)*up;c.y+=clamp(ty-c.y,-.25,.25);
    c.x=c.ax+Math.sin(T*.05+c.ph)*120;const top=SY+18;if(c.y<top)c.y=top;
    if(c.kind==='hum'&&--c.st<=0)c.st=Math.round(rr(20,90))}}
function moray(c){const d=c.dir,x0=c.x-cx,y0=c.y-cy;for(let pass=0;pass<2;pass++)for(let i=0;i<36;i++){const x=Math.round(x0-d*i),y=Math.round(y0+Math.sin(i*.22-T*3+c.ph)*1.6*(i/36+.3)),w=i<30?3:2;
    if(pass===0){ctx.fillStyle=OL;ctx.fillRect(x,y-1,1,w+2)}else{ctx.fillStyle='#e6d49a';ctx.fillRect(x,y,1,w);ctx.fillStyle='#3a2c1a';if((i+((T*0)|0))%3===0)ctx.fillRect(x,y,1,1);if(i%3===1)ctx.fillRect(x,y+2,1,1)}}
  const hx=Math.round(x0),hy=Math.round(y0);ctx.fillStyle=OL;ctx.fillRect(hx+d*1-1,hy-1,3,5);ctx.fillStyle='#e6d49a';ctx.fillRect(hx+d,hy,1,3);ctx.fillStyle='#111111';ctx.fillRect(hx,hy,1,1);
  if(Math.sin(T*2+c.ph)>.3){ctx.fillStyle='#7a2a2a';ctx.fillRect(hx+d*2,hy+1,1,1)}}
function nightDraw(){for(const c of NE){if(c.a<=.01||!vis(c.x,c.y,c.kind==='hum'?90:70))continue;ctx.globalAlpha=c.a;
    if(c.kind==='moray')moray(c);
    else if(c.kind==='oct')api.blit(nOct[(c.f|0)&1],Math.round(c.x-cx-5),Math.round(c.y-cy-5),c.dir<0);
    else if(c.kind==='lant'){for(const m of c.mem)api.blit(nLant,Math.round(c.x+m.dx+Math.sin(T*.7+m.p)*3-cx-4),Math.round(c.y+m.dy+Math.sin(T*1.3+m.p)-cy-2),Math.cos(T*.05+c.ph)<0)}
    else if(c.kind==='jel'){for(const m of c.mem)api.blit(nJel[Math.sin(T*2+m.p)>0?0:1],Math.round(c.x+m.dx-cx-5),Math.round(c.y+m.dy+Math.sin(T*.8+m.p)*3-cy-4))}
    else if(c.kind==='hum'){const fl=Math.cos(T*.05+c.ph)<0;for(const m of c.mem){const img=nHum[(Math.sin(T*5+m.p+c.st)>.4)?1:0],x=c.x+m.dx-cx,y=c.y+m.dy+Math.sin(T+m.p)*2-cy;
      ctx.save();ctx.translate(Math.round(fl?x+17:x-17),Math.round(y-5));ctx.scale(fl?-1.5:1.5,1.5);ctx.drawImage(img,0,0);ctx.restore()}}}
  ctx.globalAlpha=1}
function nightGlow(){for(const c of NE){if(c.a<=.05)continue;
  if(c.kind==='lant'&&vis(c.x,c.y,40)){ctx.fillStyle='#8ae8ff';for(const m of c.mem){ctx.globalAlpha=c.a*(.5+.5*Math.sin(T*4+m.p));ctx.fillRect(Math.round(c.x+m.dx+Math.sin(T*.7+m.p)*3-cx-1),Math.round(c.y+m.dy+Math.sin(T*1.3+m.p)-cy+1),2,1)}}
  else if(c.kind==='jel'&&vis(c.x,c.y,40)){ctx.fillStyle='#7aff9a';for(const m of c.mem){ctx.globalAlpha=c.a*(.6+.4*Math.sin(T*3+m.p));const x=Math.round(c.x+m.dx-cx-5),y=Math.round(c.y+m.dy+Math.sin(T*.8+m.p)*3-cy-4);for(let i=0;i<5;i++)ctx.fillRect(x+1+i*2,y+4,1,1)}}}
  ctx.globalAlpha=1}
function nightLights(L){for(const c of NE){if(c.a<=.05||!vis(c.x,c.y,40))continue;if(c.kind==='lant')L(c.x-cx,c.y-cy,26,.3*c.a);else if(c.kind==='jel')for(const m of c.mem)L(c.x+m.dx-cx,c.y+m.dy-cy,9,.4*c.a)}}

// ================================================================= MIGRATION EVENTS (one at a time, every few minutes, harmless)
const eR=rng(6161),el=(a,b)=>a+eR()*(b-a);
const eDol=[0,1].map(f=>spr(["..........d.........",".........dd.........",(f?"d":".")+"......ddddddddd....",(f?"dd":"d.")+"..dddddddddddddd..",".dddddyyyyddddddkdd",(f?"dd":"d.")+"..wwwwwwwwwwwwwwww","........ww.........."],{d:'#3a4a5e',y:'#d8c070',w:'#e8eef2',k:'#111111'}));
const eShk=[0,1].map(f=>spr([".........b.............","........bb.............",(f?"b":".")+".......bbbb............",(f?"bb":"b.")+".bbbbbbbbbbbbbbbb.....",".bbbbbbbbbbbbbbbbbbkbb.",(f?"bb":"b.")+".wwwwwwwwwwwwwwwwwww...","......w....w..........."],{b:'#8a7a62',w:'#d8d0c0',k:'#111111'}));
const eGan=[spr(["k........k","wk......kw",".wwwyywww.","...wwwww..."],{w:'#f4f4f0',k:'#2a2a2a',y:'#f0d070'}),spr(["....yy....","...wwwww..","kwwwwwwwwk","..........."],{w:'#f4f4f0',k:'#2a2a2a',y:'#f0d070'}),spr(["y","w","w","w","k"],{w:'#f4f4f0',k:'#2a2a2a',y:'#f0d070'})];
const eMoon=[spr(["...wwwww...","..wwpwpww..",".wwpwwwpww.","wwwwwwwwwww","t.t.t.t.t.t",".t.t.t.t.t."],{w:'#e8f0ff',p:'#ff9ad8',t:'#c8d8f0'}),
  spr(["....www....","...wpwpw...","..wpwwwpw..",".wwwwwwwww.",".t.t.t.t.t.","t.t.t.t.t.t"],{w:'#e8f0ff',p:'#ff9ad8',t:'#c8d8f0'})];
let evCd=60*Math.round(el(90,150)),evN=0,EV=null;
function evStart(kind){const d=eR()<.5?-1:1,x=d<0?cx+W+180:cx-180,fl=fb(P.x),y=clamp(P.y+el(-30,30),SY+34,Math.min(yAt(200),fl-70));
  EV={kind,t:0,dur:60*Math.round(el(40,60)),x,y,v:-d*.35,a:1,mem:[],pred:[]};
  if(kind==='sardine'){for(let i=0;i<72;i++)EV.mem.push({a:el(0,6.3),r:el(3,24),q:el(.5,1),w:el(.02,.05)*(i%2?1:-1),px:0,py:0});
    for(let i=0;i<2;i++)EV.pred.push({k:'dol',x:x-d*(70+i*30),y:y+el(-30,30),ang:el(0,6.3),dir:1});EV.pred.push({k:'shk',x:x-d*140,y:y+40,dir:1,ang:0});
    for(let i=0;i<3;i++)EV.pred.push({k:'gan',x:x+el(-60,60),y:SY-el(40,70),st:0,t:Math.round(el(60,400)),vx:0,vy:0,dir:1});
    api.toast('A sardine run is passing through')}
  else{for(let i=0;i<26;i++)EV.mem.push({dx:el(-90,90),dy:el(-40,40),p:el(0,6.3)});api.toast('A bloom of moon jellies is drifting by')}}
function evUpdate(){
  if(!EV){if(--evCd>0)return;const m=meters(P.y),fl=fb(P.x);
    if(P.y>SY+10&&m<250&&P.x>800&&P.x<ICEX-300&&fl>P.y+90&&!S(P.x-160,P.y)&&!S(P.x+160,P.y)&&!S(P.x,P.y-40)){evStart(evN++%2?'bloom':'sardine');evCd=60*Math.round(el(180,300))}else evCd=600;return}
  const e=EV;e.t++;
  const linger=e.t<e.dur*.75,tvx=linger?clamp((P.x-e.x)*.004,-.6,.6)+e.v*.5:Math.sign(e.v)*.7;e.vx=(e.vx||e.v)+(tvx-(e.vx||e.v))*.01;e.x+=e.vx;
  const fl=Math.min(fb(e.x-40),fb(e.x),fb(e.x+40));let ty=clamp(linger?P.y:e.y,SY+34,fl-60);if(S(e.x,ty)||S(e.x+Math.sign(e.vx)*60,ty))ty=e.y-20;e.y+=clamp(ty-e.y,-.3,.3);if(e.y<SY+30)e.y=SY+30;
  const off=!vis(e.x,e.y,160);if(e.t>e.dur&&off){EV=null;return}if(e.t>e.dur+60*30){e.a-=.01;if(e.a<=0){EV=null;return}}
  if(e.kind==='sardine'){for(const m of e.mem){m.a+=m.w;const fx=e.x+Math.cos(m.a)*m.r*1.5,fy=e.y+Math.sin(m.a)*m.r*.7,dx=fx+m.px-P.x,dy=fy+m.py-P.y,d2=dx*dx+dy*dy;
      if(d2<34*34){const d=Math.sqrt(d2)||1;m.px+=dx/d*1.2;m.py+=dy/d*1.2}m.px*=.95;m.py*=.95}
    for(const p of e.pred){if(p.k==='dol'||p.k==='shk'){p.ang+=p.k==='dol'?.02:.008;const r=p.k==='dol'?60:95,tx=e.x+Math.cos(p.ang)*r,ty2=clamp(e.y+Math.sin(p.ang)*r*.4,SY+16,fb(tx)-20),ox=p.x;
        p.x+=(tx-p.x)*.03;p.y+=(ty2-p.y)*.03;if(Math.abs(p.x-ox)>.05)p.dir=p.x>ox?1:-1}
      else{if(p.st===0){p.x+=(e.x+Math.sin(T*.4+p.t)*80-p.x)*.02;p.y=SY-55+Math.sin(T*1.3+p.t)*6;if(--p.t<=0&&e.y<SY+120){p.st=1;p.vy=1;p.vx=(e.x-p.x)*.01}}
        else if(p.st===1){p.vy+=.12;p.x+=p.vx;p.y+=p.vy;if(p.y>SY&&!p.sp){p.sp=1;for(let i=0;i<6;i++)api.splash(p.x+el(-3,3),SY,el(-1,1),el(-2.4,-.6),el(20,40),'#e8f6ff')}if(p.y>Math.min(e.y,SY+60)){p.st=2;p.vy=-1}}
        else{p.vy-=.05;p.y+=p.vy;p.vy=Math.max(p.vy,-1.6);if(p.y<SY-55){p.st=0;p.sp=0;p.t=Math.round(el(200,500))}}}}}
  else for(const m of e.mem){const fx=e.x+m.dx,fy=e.y+m.dy,dx=fx-P.x,dy=fy-P.y;if(dx*dx+dy*dy<20*20){m.dx+=Math.sign(dx)*.4;m.dy+=Math.sign(dy)*.2}}}
function evDraw(){const e=EV;if(!e||!vis(e.x,e.y,220))return;ctx.globalAlpha=e.a;
  if(e.kind==='sardine'){for(const p of e.pred)if(p.k!=='gan'&&vis(p.x,p.y,50)){const img=(p.k==='dol'?eDol:eShk)[((T*3)|0)&1];ctx.save();ctx.translate(Math.round(p.dir<0?p.x-cx+img.width:p.x-cx-img.width),Math.round(p.y-cy-img.height));ctx.scale(p.dir<0?-2:2,2);ctx.drawImage(img,0,0);ctx.restore()}
    for(const m of e.mem){const x=Math.round(e.x+Math.cos(m.a)*m.r*1.5+m.px-cx),y=Math.round(e.y+Math.sin(m.a)*m.r*.7+m.py-cy),d=Math.sin(m.a)*m.w>0?1:-1,fl=Math.cos(m.a*3+T)>.6;
      ctx.fillStyle=fl?'#f4fbff':'#8aa4c0';ctx.fillRect(d>0?x-4:x,y,5,2);ctx.fillStyle='#3a5a80';ctx.fillRect(d>0?x-5:x+5,y,1,1);ctx.fillRect(d>0?x-5:x+5,y+1,1,1)}
    for(const p of e.pred)if(p.k==='gan'&&p.y>SY)api.blit(eGan[2],Math.round(p.x-cx),Math.round(p.y-cy-4))}
  else for(const m of e.mem){const x=e.x+m.dx-cx,y=Math.max(SY+10,e.y+m.dy+Math.sin(T*.6+m.p)*4)-cy;if(x<-20||x>W+20||y<-20||y>H+20)continue;ctx.globalAlpha=e.a*.85;api.blit(eMoon[Math.sin(T*1.5+m.p)>0?0:1],Math.round(x-6),Math.round(y-4))}
  ctx.globalAlpha=1}
function evSurface(){const e=EV;if(!e||e.kind!=='sardine')return;for(const p of e.pred)if(p.k==='gan'&&p.y<=SY&&vis(p.x,p.y,30))api.blit(p.st===1?eGan[2]:eGan[(T*4+p.t)&1?0:1],Math.round(p.x-cx-5),Math.round(p.y-cy-2),p.vx<0)}
function evGlow(){const e=EV;if(!e||e.kind!=='bloom'||nN<.4)return;ctx.fillStyle='#bff0ff';for(const m of e.mem){const x=Math.round(e.x+m.dx-cx),y=Math.round(e.y+m.dy+Math.sin(T*.6+m.p)*4-cy);if(x<-10||x>W+10||y<-10||y>H+10)continue;ctx.globalAlpha=e.a*nN*(.4+.3*Math.sin(T*2+m.p));ctx.fillRect(x-4,y-1,9,1)}ctx.globalAlpha=1}
function evLights(L){const e=EV;if(!e||e.kind!=='bloom'||nN<.4||!vis(e.x,e.y,120))return;for(let i=0;i<e.mem.length;i+=3){const m=e.mem[i];L(e.x+m.dx-cx,e.y+m.dy-cy,14,.3*nN*e.a)}}

// ================================================================= SPECIES RUNTIME
POMP.u=()=>{};SNAIL.floor=1;OAR.cm=130;BIGFIN.cm=150;MANE.cm=110;
KS.gob.u=c=>{if(c.cd>0)c.cd--;if(c.st>0)c.st--;else if(c.d<70&&c.cd<=0){c.st=24;c.cd=360}swim(c)};
const EF=E.filter(c=>c.K.floor||c.K===POMP||c.K===VSHRIMP||c.K===WOLF),ES=E.filter(c=>!EF.includes(c));
for(const K of Object.values(KS))if(!K.cm)K.cm=Math.max(K.pw,K.ph)+40;
setTimeout(()=>{if(typeof api.namePt!=='function')return;{const cnt={};for(const c of E)cnt[c.K.id]=(cnt[c.K.id]||0)+1;for(const c of E)if(!c.mem&&!c.K.rare&&cnt[c.K.id]<=4)api.namePt({n:c.K.name,free:1,h:12,get:()=>[c.x,c.y]})}for(const sc of SEC)if(sc.tx===undefined&&sc.x!==undefined&&sc.y!==undefined)api.namePt({n:'Secret: '+sc.name,h:20,get:()=>sc.on===0?null:[sc.x,sc.y]});for(const sc of SEC)if(sc.tx!==undefined&&sc.img)api.namePt({n:'Secret: '+sc.name,h:sc.img.height,get:()=>[sc.tx,sc.ty]});for(const c of E)if(c.K.rare)api.namePt({n:c.K.name,h:c.K.ph||12,get:()=>[c.x,c.y]})},0);
function updK(c){const K=c.K;c.dx=c.x-P.x;c.dy=c.y-P.y;c.d=Math.hypot(c.dx,c.dy);
  if(K.u)K.u(c);else if(K.floor)crawl(c);else{swim(c);c.f+=.05+Math.abs(c.vx)*.08}
  if(K.rare&&!K.seen&&c.d<170&&api.vis(c.x,c.y,0)){K.seen=1;api.discover(K.name,K.rare)}}
const near=(c,mx,my)=>Math.abs(c.x-P.x)<mx&&Math.abs(c.y-P.y)<my;
function drawC(c){const K=c.K;if(!api.vis(c.x,c.y,K.cm))return;if(K.dr)K.dr(c);else drawK(c)}

// ================================================================= HOOKS
window.SQUID_LIFE={E,SEC,KS,NE,ev:{get EV(){return EV},start:k=>evStart(k),set cd(v){evCd=v}}};
function cam(){const k=api.cam();cx=k.x;cy=k.y;ctx=api.ctx;W=api.W;H=api.H}
return{
  update(){P=api.player();T=api.T;cam();
    for(const c of E)if(near(c,1100,900))updK(c);
    secUpdate();popUpdate();nightUpdate();evUpdate()},
  drawBack(){cam();secBack()},
  drawFloor(){cam();secFloor()},
  draw(){cam();for(const c of EF)drawC(c);for(const c of ES)drawC(c);ctx.globalAlpha=1;nightDraw();evDraw();secFront();popFront()},
  lights(L){cam();for(const c of E){const K=c.K;if(!K.glow&&!K.lt)continue;if(!api.vis(c.x,c.y,40))continue;const l=K.lt||[8,.3];L(c.x-cx,c.y-cy,l[0],l[1])}secLights(L);nightLights(L);evLights(L)},
  drawGlow(){cam();for(const c of E){const g=GLOW[c.K.id];if(g&&api.vis(c.x,c.y,40))g(c)}ctx.globalAlpha=1;secGlow();nightGlow();evGlow()},
  drawSurface(){cam();secSurface();popSurface();evSurface()}};
});
