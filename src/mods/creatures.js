// creatures.js - wildlife module: colourful shallow life, glowing deep life, most animals react to the player.
(window.SQUID_MODS=window.SQUID_MODS||[]).push(function(api){
'use strict';
const SY=api.SY,WH=api.WH,WW=api.WW,FB=api.FB,Z=api.ZONES||{},OL=api.OL;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
let seed=91731;
const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+rnd()*(b-a),pk=a=>a[Math.floor(rnd()*a.length)],sgn=v=>v<0?-1:1;
const ICE_X=Z.SURF?Z.SURF[1]:(Z.ICE?Z.ICE[0]:WW);          // the surface is covered by the ice sheet beyond this x
const fy=x=>{x=clamp(Math.round(x),0,WW-1);return Math.min(FB[x],WH-24)};
const topY=x=>x>ICE_X?SY+20:SY+6;
let cx=0,cy=0,ctx=null,T=0,P={x:0,y:0};

// ---------------------------------------------------------------- sprite helpers (all built once, at load)
function F(rows,pal,gk){const c=api.spr(rows,pal),g=[];
  if(gk)for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++){const ch=rows[y][x];if(gk.indexOf(ch)>=0&&pal[ch])g.push(x+1,y+1,pal[ch])}
  return{c,g,w:c.width,h:c.height}}
const FS=(list,pal,gk)=>list.map(r=>F(r,pal,gk));
const hbOf=f=>f.h-1-(f.h>>1);                               // centre -> bottom row distance
function rot(rows,a){const h=rows.length,w=Math.max(...rows.map(r=>r.length)),ca=Math.cos(a),sa=Math.sin(a);
  const nw=Math.ceil(Math.abs(w*ca)+Math.abs(h*sa))+1,nh=Math.ceil(Math.abs(w*sa)+Math.abs(h*ca))+1,ox=(w-1)/2,oy=(h-1)/2,nx=(nw-1)/2,ny=(nh-1)/2,out=[];
  for(let y=0;y<nh;y++){let s='';for(let x=0;x<nw;x++){const dx=x-nx,dy=y-ny,sx=Math.round(dx*ca+dy*sa+ox),sy=Math.round(-dx*sa+dy*ca+oy);const r=rows[sy];s+=r&&sx>=0&&sx<r.length?r[sx]:'.'}out.push(s)}
  return out}
function ball(r,ns){const n=2*r+5,c=r+2,g=[];
  for(let y=0;y<n;y++){const row=[];for(let x=0;x<n;x++){let ch='.';if(Math.hypot(x-c,y-c)<=r+.35){ch=y>c+1?'w':'y';if(ch==='y'&&(x*7+y*13)%9===0)ch='s'}row.push(ch)}g.push(row)}
  for(let i=0;i<ns;i++){const a=i/ns*Math.PI*2+.2;for(let t=r+1;t<=r+2;t++){const x=Math.round(c+Math.cos(a)*t),y=Math.round(c+Math.sin(a)*t);if(x>=0&&y>=0&&x<n&&y<n)g[y][x]='p'}}
  const ey=c-Math.round(r*.3);g[ey][c+r-3]='e';g[ey][c+r-2]='k';g[c+1][c+r]='o';g[c][c-r-1]='t';g[c-1][c-r-2]='t';g[c+1][c-r-2]='t';
  return g.map(a=>a.join(''))}
function urchinRows(L,off){const r=3,n=2*(r+L)+1,c=r+L,g=[];
  for(let y=0;y<n;y++){const row=[];for(let x=0;x<n;x++)row.push(Math.hypot(x-c,y-c)<=r+.4?((x+y)%3===0?'h':'u'):'.');g.push(row)}
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2+off;for(let t=r+1;t<=r+L;t++){const x=Math.round(c+Math.cos(a)*t),y=Math.round(c+Math.sin(a)*t);if(g[y]&&g[y][x]==='.')g[y][x]='s'}}
  return g.slice(0,c+r+1).map(a=>a.join(''))}
const RAIN=[];for(let i=0;i<12;i++)RAIN.push(api.hsl(i*30,1,.62));
// chain pieces (outline pass then fill pass gives one continuous outlined body)
const dot=(col,n)=>api.spr(n===2?['cc','cc']:['c'],{c:col},null);
const ring1=api.shadow(api.spr(['c'],{c:'#ffffff'}),OL),ring2=api.shadow(api.spr(['cc','cc'],{c:'#ffffff'}),OL);

// ---------------------------------------------------------------- draw helpers (screen = world - cam)
let curSp=null;
function D(f,x,y,fl){let s=1;if(curSp&&curSp.tl){if(!curSp.sc)curSp.sc=Math.max(1,Math.round(curSp.tl/f.w*2)/2);s=curSp.sc}
  if(s===1){api.blit(f.c,x-cx-(f.w>>1),y-cy-(f.h>>1),fl);return}
  const w=f.w*s,h=f.h*s,sx=Math.round(x-cx-w/2),sy=Math.round(y-cy-h/2);if(sx>api.W||sy>api.H||sx+w<0||sy+h<0)return;ctx.save();ctx.translate(fl?sx+w:sx,sy);ctx.scale(fl?-s:s,s);ctx.drawImage(f.c,0,0);ctx.restore()}
function DC(f,x,y,sink){const s=Math.round(sink),h=f.h-s;if(h<=0)return;ctx.drawImage(f.c,0,0,f.w,h,Math.round(x-cx-(f.w>>1)),Math.round(y-cy-(f.h>>1))+s,f.w,h)}
function G(f,x,y,fl,col){const g=f.g;if(!g.length)return;const ox=Math.round(x-cx-(f.w>>1)),oy=Math.round(y-cy-(f.h>>1));
  for(let i=0;i<g.length;i+=3){ctx.fillStyle=col||g[i+2];ctx.fillRect(ox+(fl?f.w-1-g[i]:g[i]),oy+g[i+1],1,1)}}
function px1(x,y,col,s){ctx.fillStyle=col;ctx.fillRect(Math.round(x-cx),Math.round(y-cy),s||1,s||1)}

// ---------------------------------------------------------------- movement helpers
function free(x,y,hb){x=Math.round(x);if(x<6||x>=WW-6)return false;if(y<topY(x)+hb||y+hb>fy(x)-2)return false;return !api.S(x,y)&&!api.S(x,y+hb)&&!api.S(x,y-hb)}
function moveTo(c,hb){const nx=c.x+c.vx,ny=c.y+c.vy;
  if(free(nx,ny,hb)){c.x=nx;c.y=ny;return true}
  if(free(nx,c.y,hb)){c.x=nx;c.vy*=-.5;return true}
  if(free(c.x,ny,hb)){c.y=ny;c.vx*=-.5;return true}
  c.vx*=-.5;c.vy*=-.5;if(!free(c.x,c.y,hb))c.y-=.5;return false}
function wander(c,sp,rx,ry,acc){
  if(--c.t<=0||(Math.abs(c.tx-c.x)<4&&Math.abs(c.ty-c.y)<4)){c.tx=c.ax+rr(-rx,rx);c.ty=c.ay+rr(-ry,ry);c.t=rr(120,420)}
  const ex=c.tx-c.x,ey=c.ty-c.y,l=Math.hypot(ex,ey)||1;acc=acc||.03;
  c.vx+=(ex/l*sp-c.vx)*acc;c.vy+=(ey/l*sp*.6-c.vy)*acc;
  if(!moveTo(c,c.hb))c.t=0;if(Math.abs(c.vx)>.04)c.dir=c.vx>0?1:-1}
function flee(c,sp,acc){const l=c.d||1;acc=acc||.2;c.vx+=(c.dx/l*sp-c.vx)*acc;c.vy+=(c.dy/l*sp*.7-c.vy)*acc;moveTo(c,c.hb);if(Math.abs(c.vx)>.05)c.dir=c.vx>0?1:-1}
function cruise(c,sp){if(c.x<c.z0+30)c.dir=1;else if(c.x>c.z1-30)c.dir=-1;
  if(--c.t<=0){c.ty=rr(c.ya,c.yb);c.t=rr(200,500)}
  c.vx+=(c.dir*sp-c.vx)*.02;c.vy+=(clamp((c.ty-c.y)*.01,-.3,.3)-c.vy)*.03;
  if(!moveTo(c,c.hb)){c.dir=-c.dir;c.ty=c.y;c.vx=c.dir*.1}}
function walk(c){const nx=c.x+c.vx,k=Math.round(nx+sgn(c.vx)*4),kk=Math.round(nx),k0=Math.round(c.x);
  if(nx<c.z0||nx>c.z1||!api.isFloor(k)||!api.isFloor(kk)||FB[kk]>=WH-12||Math.abs(FB[kk]-FB[k0])>3||api.S(kk,FB[kk]-c.hb*2-1)){c.vx=-c.vx;return false}
  c.x=nx;c.y=FB[kk]-c.hb;return true}
function hop(c){ // ballistic move that lands back on the floor; returns true when landed
  const nx=c.x+c.vx,ny=c.y+c.vy;c.vy+=.06;c.vx*=.96;
  if(free(nx,c.y,c.hb)&&nx>c.z0&&nx<c.z1)c.x=nx;else c.vx=-c.vx*.3;
  const f=FB[Math.round(c.x)]-c.hb;
  if(ny>=f&&api.isFloor(Math.round(c.x))){c.y=f;return true}
  if(ny<topY(c.x)+c.hb){c.vy=Math.abs(c.vy)*.3;return false}
  if(api.S(Math.round(c.x),ny-c.hb)){c.vy=.3;return false}
  c.y=ny;if(c.y>fy(c.x)-c.hb){c.y=fy(c.x)-c.hb;return true}return false}
// position history for chain bodies
let HX=0,HY=0;
function hInit(c,n,step){c.hx=new Float32Array(n);c.hy=new Float32Array(n);c.hn=n;c.hi=0;c.hs=step;for(let i=0;i<n;i++){const j=(n-i)%n;c.hx[j]=c.x-c.dir*i*step;c.hy[j]=c.y}}
function hPush(c){if(Math.hypot(c.x-c.hx[c.hi],c.y-c.hy[c.hi])>=c.hs){c.hi=(c.hi+1)%c.hn;c.hx[c.hi]=c.x;c.hy[c.hi]=c.y}}
function hGet(c,i){i=clamp(i,0,c.hn-2);const i0=Math.floor(i),t=i-i0,a=(c.hi-i0+c.hn*4)%c.hn,b=(a-1+c.hn)%c.hn;HX=c.hx[a]+(c.hx[b]-c.hx[a])*t;HY=c.hy[a]+(c.hy[b]-c.hy[a])*t}

// ---------------------------------------------------------------- particles (sand puffs, glowing mucus)
const parts=[];
function puff(x,y,n,col,glow){for(let i=0;i<n;i++)if(parts.length<300)parts.push({x:x+rr(-4,4),y:y-rr(0,2),vx:rr(-.6,.6),vy:rr(-.8,-.15),l:rr(25,50),c:col,g:glow?1:0})}

// ================================================================= SPRITES
// ---- pufferfish
const pufPal={y:'#f4c534',s:'#8a5a22',w:'#fff6cf',e:'#ffffff',k:'#111111',t:'#e09a1c',o:'#e0622a',p:'#b07a22'};
const pufN=FS([["....yyyyy..","t..ysyyysy.","ttyyyyyyeky","ttyysyyyyyo","ttwwwwwwwy.","t..wwwwww..","....t..t..."],
               ["....yyyyy..","...ysyyysy.","t.yyyyyyeky","ttyysyyyyyo","t.wwwwwwwy.","...wwwwww..","...t..t...."]],pufPal);
const pufM=F(ball(4,8),pufPal),pufF=F(ball(7,18),pufPal);
// ---- crabs
const crabR=[["cc..e.e..cc","cc..k.k..cc",".c.......c.",".ccccccccc.","cCcCcCcCcCc","l.l.l.l.l.l"],
             ["c...e.e...c","cc..k.k..cc",".c.......c.",".ccccccccc.","cCcCcCcCcCc",".l.l.l.l.l."]];
const kingR=[["cc...e.e...cc","cc...k.k...cc",".c.s.s.s.s.c.",".ccccccccccc.","cCcCcCcCcCcCc",".ccccccccccc.","l.l.l.l.l.l.l"],
             ["c....e.e....c","cc...k.k...cc",".c.s.s.s.s.c.",".ccccccccccc.","cCcCcCcCcCcCc",".ccccccccccc.",".l.l.l.l.l.l."]];
const cp=(c,C,l,s)=>({c,C,l,k:c,e:'#111111',s:s||C});
const crabSets={
  red:FS(crabR,cp('#e8452c','#ff9a6a','#a82a1a')),blue:FS(crabR,cp('#3a7be0','#8ad0ff','#2a4a9a')),
  purple:FS(crabR,cp('#9a4ae0','#ffa0e8','#5a2a8a')),yellow:FS(crabR,cp('#ffb21c','#fff07a','#c06a10')),
  sally:FS(crabR,cp('#e8302a','#ffd23a','#3a6ad0')),ghost:FS(crabR,cp('#e6d6a8','#ffffff','#b8a678')),
  king:FS(kingR,cp('#c8381e','#ff9a6a','#8a2410','#ffd0b0')),yeti:FS(kingR,cp('#ece6d6','#ffffff','#bfb4a0','#ffffff'))};
// ---- octopus (upright A,B + jet), several colour states
const octR=[["....mmmm....","...mmsmmm...","..mmmmmsmm..","..msmmmmmm..","..mekmmekm..","...mmmmmm...","..mm.mm.mm..",".m..m..m..m.","m..m....m..m","...m....m..."],
            ["....mmmm....","...mmsmmm...","..mmmmmsmm..","..msmmmmmm..","..mekmmekm..","...mmmmmm...","...mmmmmm...","..m.m..m.m..",".m..m..m..m.","m...m..m...m"],
            ["...........mmm..","mmmm.mmmmmmmmsmm","..mmmmmmmmmekmmm","mmmm.mmmmmmmmmsm","...........mmm.."]];
const octCols=[['#a8642e','#6a3a18'],['#d8302a','#ff8a6a'],['#ff8c2a','#ffd06a'],['#8a3ab8','#e09aff'],['#f2e6d8','#c8b8a8']];
const octSets=octCols.map(([m,s])=>FS(octR,{m,s,e:'#ffffff',k:'#111111'}));
// ---- seahorse
const shR=[["..hh...",".hhhh..",".hhehnn","..hhh..","..hhhh.",".fhhhh.","..hhhh.","...hhh.","....hh.","..h.hh.","..hh.h.","...hh.."],
           ["..hh...",".hhhh..",".hhehnn","..hhh..","..hhhh.","ffhhhh.","..hhhh.","...hhh.","...hh..","...hh..","..hh...","...h..."],
           ["..hh...",".hhhh..",".hhehnn","..hhh..",".hhhh..",".hhhh..",".hhhh..",".h..h..",".hh.h..","..hh...","",""]];
const shSets=[['#ffd23a','#fff59a'],['#ff8a2a','#ffd08a'],['#ff6aa8','#ffc0dc'],['#a46aff','#dcc0ff'],['#e8402a','#ffb08a']].map(([h,f])=>FS(shR,{h,n:h,f,e:'#111111'}));
// ---- manta
const mB4="t.....bbbbWWbbbbbbbbbbcc",mB5="tttttbbbbbbbbbbbbbbbbbbk",mB6="t.....wwwwwwwwwwwwwwwwcc";
const mantaPal={b:'#2a3442',W:'#dfe8ee',w:'#e8eef2',c:'#3a4656',t:'#1a222c',k:'#dfe8ee'};
const mantaF=FS([
  ["..........bb","...........bb","............bb","..........bbbbbb.....cc.",mB4,mB5,mB6,".....................cc.","","",""],
  ["","","","..........bbbbbbb....cc.",mB4,mB5,mB6,"..........bbbbbbb....cc.","","",""],
  ["","","",".....................cc.",mB4,mB5,mB6,"..........bbbbbb.....cc.","...........bbb","............bb",".............b"]],mantaPal);
// ---- dolphin (rotated variants for leaping)
const dolR=[["..........d.........",".........dd.........","d......ddddddddd....","dd..dddddddddddddd..",".ddddddddddddddddkdd","dd..wwwwwwwwwwwwwwww","d.......ww.........."],
            ["..........d.........",".........dd.........",".......ddddddddd....","d...dddddddddddddd..","dddddddddddddddddkdd","d...wwwwwwwwwwwwwwww","........ww.........."]];
const dolPal={d:'#6a8aa8',w:'#d8e6ef',k:'#111111'},DANG=[-1.05,-.55,0,.55,1.05];
const dolF=DANG.map(a=>dolR.map(r=>F(rot(r,a),dolPal)));
// ---- walrus / sea lion
const walPal={w:'#b47e66',m:'#e0b096',t:'#fff6e0',k:'#111111',f:'#8a5a48'};
const walF=FS([["........wwww....","......wwwwwwww..","....wwwwwwwwwkw.","..wwwwwwwwwwwwmm",".wwwwwwwwwwwwmmm","wwwwwwwwwwwwwmmm","ff.fff......t.t.","............t.t."],
               ["................",".......wwwwwww..","....wwwwwwwwwkw.","..wwwwwwwwwwwwmm",".wwwwwwwwwwwwmmm","wwwwwwwwwwwwwmmm","ff.fff......t.t.","............t.t."],
               ["............ww..","...........wwkw.","........wwwwwwmm","....wwwwwwwwwmmm","..wwwwwwwwwwwmmm","wwwwwwwwwwwww.t.","ff.fff.......tt.","..............t."]],walPal);
const slPal={s:'#7a5638',b:'#a07a52',f:'#5a3c26',k:'#111111',n:'#2a1a10'};
const slF=FS([["..............ss...","ff..sssssssssssssk.",".ffsssssssssssssssn","ff..ssbbbbbbbbbbb..","........ff........."],
              ["..............ss...","f...sssssssssssssk.","fffsssssssssssssssn","f...ssbbbbbbbbbbb..",".......ff.........."]],slPal);
// ---- barracuda
const barPal={s:'#8fa2b4',b:'#4a5a6a',w:'#e8eef4',d:'#6a7a8a',t:'#6a7a8a',k:'#111111'};
const barF=FS([[".........d.......d.....","t..sssssssssssssssss....","ttssbsbsbsbsbsbsssssskss","t..wwwwwwwwwwwwwwwwwwwwww","........d......d........"],
               [".........d.......d.....","tt.sssssssssssssssss....",".tssbsbsbsbsbsbsssssskss","tt.wwwwwwwwwwwwwwwwwwwwww","........d......d........"]],barPal);
// ---- tuna
const tunaPal={d:'#203a6a',b:'#3a6ab0',w:'#c8d4e0',y:'#ffd21c',t:'#203a6a',k:'#111111'};
const tunaF=FS([[".....dd......","t..dddddddd..","ttdbdbdbdddkd","t..wwwwwwww..",".....y.y....."],[".....dd......","tt.dddddddd..",".tdbdbdbdddkd","tt.wwwwwwww..","....y.y......"]],tunaPal);
// ---- mola mola
const molaPal={m:'#9aa8b8',s:'#c8d2dc',w:'#e8eef0',c:'#8090a0',f:'#7a8898',e:'#ffffff',k:'#111111',o:'#5a6878'};
const molaBody=[".....mmmmmmm....","...mmmmmmmmmmm..","..mmmmmmmmmmmmm.",".cmmmmsmmmmmmmm.","ccmmmmmmmmmmekmm","ccmmmmmmmmmmmmmm","ccmmmmmsmmmmmmmo","ccmwwwwwwwwwwwwm",".cwwwwwwwwwwwww.","..wwwwwwwwwwww..","....wwwwwwww...."];
const molaF=FS([["......ff........",".......ff.......","........ff......",...molaBody,".......ff.......","......ff........",".....ff........."],
                ["........ff......",".......ff.......","......ff........",...molaBody,".......ff.......","........ff......",".........ff....."]],molaPal);
// ---- lionfish
const lionPal={s:'#ffb0a0',r:'#c8281e',w:'#fff2ea',p:'#f08070',t:'#e05a40',e:'#ffffff',k:'#111111'};
const lionTop=["..rwrwrwrwr...","t.rwrwrwrwrwr.","ttrwrwrwrwrekr","t.rwrwrwrwrwrr"];
const lionF=FS([["....s.s.s.....","...s.s.s.s....",...lionTop,"..pp.p.p.pp...",".p..p.p.p..p..","p...p...p...p."],
                ["....s.s.s.....","...s.s.s.s....",...lionTop,"..pp.p.p.pp...","..p.p.p.p.p...",".p..p...p..p.."],
                [".s..s.s.s..s..","..s.s.s.s.s...",...lionTop,"pppp.p.p.pppp.","p..p.p.p.p..p.","p..p..p..p..pp"]],lionPal);
// ---- parrotfish (3 colour morphs)
const parR=[["....fffff......","t.bbbbbbbbbb...","ttbgbbgbbbbekb.","ttbbbbbbbbbbbbB","ttbgbbgbbbbbbB.","t.bbbbbbbbbb...","....ff..ff....."],
            ["....fffff......","tt.bbbbbbbbb...",".tbgbbgbbbbekb.",".tbbbbbbbbbbbbB",".tbgbbgbbbbbbB.","tt.bbbbbbbbb...","....ff..ff....."]];
const parSets=[['#2ac0a0','#ff6ab0','#ffb02a','#ff6ab0'],['#3a8aff','#7aff8a','#ff8a3a','#ffd23a'],['#ff5a8a','#ffd23a','#3ad0ff','#3ad0ff']]
  .map(([b,g,f,t])=>FS(parR,{b,g,f,t,B:'#f0f0d0',e:'#111111',k:'#ffffff'}));
// ---- blue tang + butterflyfish
const tangF=FS([["...bbbbb...","y.bbkkkbbb.","yybbbbbkbek","yybbkkkbbbb","y.bbbbbbbb.","...bbbbb..."],["...bbbbb...",".ybbkkkbbb.","yybbbbbkbek","yybbkkkbbbb",".ybbbbbbbb.","...bbbbb..."]],{b:'#2a6aff',k:'#101830',y:'#ffd21c',e:'#ffffff'});
const bflyF=FS([["....yyy....","..yyyyyy...","t.ywyyykyy.","ttywwyykeyn","t.ywyyykyy.","..yyyyyy...","....yyy...."],["....yyy....","..yyyyyy...","tt.ywyykyy.",".tywwyykeyn","tt.ywyykyy.","..yyyyyy...","....yyy...."]],{y:'#ffe01c',w:'#ffffff',k:'#111111',e:'#ffffff',n:'#ffb01c',t:'#ffe01c'});
// ---- nudibranchs (tiny, very colourful)
const nudR=[["..g.g.g.h","bbbbbbbbh","bsbsbsbbb"],[".g.g.g..h","bbbbbbbbh","bsbsbsbbb"],["........h","bbbbbbbbh","bsbsbsbbb"]];
const nudSets=[['#7a2aff','#ffffff','#ff8a1c','#ff8a1c'],['#1c6aff','#ffe01c','#ff3aa0','#ffe01c'],['#ff2a6a','#ffd0e0','#ffe01c','#ffffff'],
  ['#2ad08a','#0a3a2a','#ff5a1c','#ff5a1c'],['#ffffff','#ff8a1c','#ff8a1c','#ffd21c'],['#ffd21c','#1a1a3a','#3ad0ff','#1a1a3a']].map(([b,s,g,h])=>FS(nudR,{b,s,g,h}));
// ---- sea urchins
const urSets=[['#3a1a4a','#5a2a6a','#8a5aaa'],['#c8281e','#e8483e','#ff7a5a'],['#2a6a2a','#3a8a3a','#9aff6a'],['#a02a8a','#c04aa8','#ff9ad8']]
  .map(([u,h,s])=>[F(urchinRows(3,0),{u,h,s}),F(urchinRows(3,.22),{u,h,s}),F(urchinRows(4,.11),{u,h,s})]);
// ---- starfish
const starShapes=[
  [["...s...","..sss..","sssdsss",".sssss.","..sss..",".ss.ss.","s.....s"],["....s..","..sss..","sssdsss",".sssss.","..sss..",".ss.ss.","s.....s"]],
  [["...sss...",".sssssss.","ssdsdsdss",".sssssss."],["...sss...",".sssssss.","ssdsdsdss",".sssssss."]],
  [["s...s.s...s",".s..s.s..s.","..sssssss..","sssssdsssss","..sssssss..",".s..s.s..s.","s...s.s...s"],[".s..s.s..s.","s...s.s...s","..sssssss..","sssssdsssss","..sssssss..","s...s.s...s",".s..s.s..s."]]];
const starSets=[[0,'#e8302a','#ffd0a0'],[0,'#ff8a1c','#ffe0a0'],[0,'#2a6aff','#a0d0ff'],[0,'#9a2ad0','#ffb0ff'],[1,'#ffb02a','#c84a10'],[2,'#ff6a2a','#ffd21c'],[0,'#ff4a9a','#ffe0f0']]
  .map(([k,s,d])=>FS(starShapes[k],{s,d}));
// ---- lobster
const lobR=[["............a..a.","...........a..a..","t.lllllllllllcc..","ttlslslslllllecC.","t.lllllllllllcc..","..l.l.l.l........"],
            ["............a..a.","...........a..a..","t.lllllllllllcc..","ttlslslslllllecC.","t.lllllllllllcc..","...l.l.l.l......."],
            ["............a..a.","...........a..a..","..lllllllllllcc..","..lslslslllllecC.",".tllllllllllcc...","ttt.............."]];
const lobSets=[FS(lobR,{l:'#d0502a',s:'#ffd08a',c:'#e0602a',C:'#ffd08a',e:'#111111',a:'#ffb08a',t:'#c0401a'}),
               FS(lobR,{l:'#2a5ad0',s:'#8ab0ff',c:'#3a6ae0',C:'#bfd8ff',e:'#111111',a:'#8ab0ff',t:'#1a3a9a'})];
// ---- hermit crab
const herR=[["..sss....",".sSsss...","sSsSsss..","sssSsscce","sssssclcc",".l.l.l.l."],["..sss....",".sSsss...","sSsSsss..","sssSsscce","sssssclcc","l.l.l.l.."],
            ["..sss....",".sSsss...","sSsSsss..","sssSsss..","sssssss..","........."]];
const herSets=[['#f0d0a0','#a0704a','#ff6a2a'],['#ff9ad0','#c04a8a','#ffb01c'],['#a0d8ff','#3a6ab0','#e8302a']].map(([s,S,c])=>FS(herR,{s,S,c,l:c,e:'#111111'}));
// ---- sea snake (chain) and garden eels (chain)
const snW=dot('#bcd8f0',2),snK=dot('#16161e',2),snH=dot('#bcd8f0',2),snE=dot('#111111',1);
const geCols=[['#f4f0dc','#2a2a2a'],['#ff8a2a','#ffffff']].map(([a,b])=>[dot(a,1),dot(b,1)]);
// ---- sea otter
const otF=FS([["..........hhh.","f..bbbcbbbhhhn","ffbbbbbbbbhehh","..wwwwwwwwww.."],["..........hhh.","f..bbbbcbbhhhn","ffbbbbbbbbhehh","..wwwwwwwwww.."]],{b:'#6a4a32',w:'#8a6a4a',h:'#d8c4a8',e:'#111111',n:'#111111',f:'#4a3020',c:'#e0e0f0'});
// ---- viperfish (deep, photophores)
const vipPal={d:'#1e2638',t:'#2a3448',f:'#e8f0ff',P:'#6ae0ff',E:'#bff8ff',L:'#b0ffea'};
const vipF=FS([[".L..................","..dd.........d......","t..ddddddddddddd....","ttdddddddddddddddEd.","t.dPdPdPdPdPdPdddddd","tt..dddddddddddfdfd.","....d.......d..f.f.."],
               [".L..................","..dd.........d......","tt.ddddddddddddd....",".tdddddddddddddddEd.","t.dPdPdPdPdPdPdddddd","tt..dddddddddddfdfd.","....d.......d..f.f.."],
               ["..L.................","..dd.........d......","t..ddddddddddddd.f..","ttdddddddddddddddEdd","t.dPdPdPdPdPdPdd....","tt..dddddddddddddff.","....d.......d...f..."]],vipPal,'PEL');
// ---- gulper eel
const gulPal={d:'#22202e',m:'#3a3448',o:'#5a1a2a',E:'#ff9ad0'};
const gulF=FS([["...ddddd....","..dddddddE..",".ddddddddddd","ddddmmmmmmm.",".dmmmmmmm...","","",""],
               ["...ddddd....","..dddddddE..",".ddddddddddd","dddoooooooo.","ddoooooooo..",".dooooooo...",".dmmmmmmmmmm","..mmmmmmm..."]],gulPal,'E');
const gulTail=dot('#2c2a3a',1),gulTip=dot('#ff5ad0',2);
// ---- vampire squid
const vsBody=[".rrBrrrrBrr.",".rrrrrrrrrr.","rwrrrrrrrrwr","rrwwwwwwwwrr","r.r.r..r.r.r"];
const vsPal={r:'#5a0f1e',w:'#8a1a2e',f:'#7a1626',B:'#5ad8ff',c:'#f0e0e8'};
const vsF=FS([["..f......f..",".fff....fff.","..rrrrrrrr..",".rrrrrrrrrr.",...vsBody],["............","fff......fff",".frrrrrrrrf.",".rrrrrrrrrr.",...vsBody],
              ["....rrrr....","..rcrcrcrc..",".crrrrrrrrc.","c.rrBrrBrr.c",".crrrrrrrrc.","..crrrrrrc..","c..crrrrc..c","....crrc....","..c..cc..c.."]],vsPal,'B');
// ---- dumbo octopus
const duPal={p:'#ffb0c8',E:'#ffd8e6',q:'#ff6a9a',k:'#111111'};
const duLow=["...pppppppp...","...pqppppqp...","...pppppppp...","..pp.pppp.pp..","..p..p..p..p.."];
const duF=FS([[".....pppp.....","EE.pppppppp.EE","EEEppppppppEEE",".EEppkppkppEE.",...duLow],
              [".....pppp.....","...pppppppp...","EEEppppppppEEE","EEEppkppkppEEE",...duLow],
              [".....pppp.....","...pppppppp...","...pppppppp...",".EEppkppkppEE.","EEEppppppppEEE","EE.pqppppqp.EE","...pppppppp...","..pp.pppp.pp..","..p..p..p..p.."]],duPal);
// ---- comb jelly (rainbow combs drawn in the glow pass)
const cjR=["..bbb..",".bbbbb.","bcbbbcb","bcbbbcb","bcbbbcb","bcbbbcb","bcbbbcb",".cbbbc.","..bbb..","...b..."];
const cjSets=[FS([cjR],{b:'#cfe8ff',c:'#ffffff'},'c'),FS([cjR],{b:'#ffc8d8',c:'#ffffff'},'c'),FS([cjR],{b:'#d8ffe8',c:'#ffffff'},'c')];
// ---- siphonophore
const siHead=F(["..G..",".GGG.","GgGgG",".GGG.","..g.."],{G:'#ffd6a0',g:'#ff8ad8'},'Gg');
const siFill=[dot('#ffe0b8',2),dot('#ffc8e8',2)],siGlow=['#ffb46a','#ff7ad8','#8ae8ff'];
// ---- hatchetfish
const hatF=FS([["...ssss..","t.sssssEs","ttsssssss","t.sssssss","...ssssss","...PPPPP."],["...ssss..","tt.ssssEs",".tsssssss","tt.ssssss","...ssssss","...PPPPP."]],{s:'#c8d4e8',t:'#a0b0c8',E:'#9ff0ff',P:'#5ad8ff'},'PE');
// ---- giant isopod
const isoPal={i:'#b8b0c8',I:'#8a8098',k:'#2a2a2a',l:'#8a8098',a:'#d0c8e0'};
const isoF=FS([["...iiiiiiii....",".iiIiIiIiIiii..","iiiiiiiiiiiiik.","iIiIiIiIiIiiiia",".l.l.l.l.l.l..."],["...iiiiiiii....",".iiIiIiIiIiii..","iiiiiiiiiiiiik.","iIiIiIiIiIiiiia","l.l.l.l.l.l...."],
               ["","..iiii..",".iIiIii.","iiiiiiIi","iIiiiiii",".iiIiii."]],isoPal);
// ---- sea pig
const spgF=FS([["......a.a..",".......aa..","..ppppppp..",".ppppppppp.","pppppppppkp",".l.l.l.l.l."],["......a.a..",".......aa..","..ppppppp..",".ppppppppp.","pppppppppkp","l.l.l.l.l.l"],
               [".....a...a.","......a.a..","..ppppppp..",".ppppppppp.","pppppppppkp",".l.l.l.l.l."]],{p:'#ffb8c0',a:'#ff8aa0',k:'#7a2a3a',l:'#ff9aa8'});
// ---- tripod fish
const triBody=["......ddd.......","t..dddddddddd...","ttddddddddddddEd","t..dddddddddddd."];
const triF=FS([[...triBody,"l......l..l.....","l......l...l....","l......l....l...","l......l.....l..","l......l......l."],
               [...triBody,"l......l..l.....","l.....l....l....","l.....l.....l...","l.....l......l..","l.....l.......l."],
               [...triBody,"llllll.lllll....","","","",""]],{d:'#5a5a6a',E:'#8af0d0',l:'#9a9aaa',t:'#4a4a5a'},'E');
// ---- anglerfish variants
const angSeadevil=FS([[".........LL...","........s.....","......ss......","...bbbbbb.....","..bbbbbbbbb...",".bbbbbbbbEbb..","tbbbbbbbbbbbb.","ttbbbbbbbtftf.","tbbbbbbbbbbbbf",".bbbbbbbfbfbf.","..bbbbbbbb...."],
                      ["..........LL..","........ss....","......ss......","...bbbbbb.....","..bbbbbbbbb...",".bbbbbbbbEbb..","tbbbbbbbbbbbb.","ttbbbbbbbtftf.","tbbbbbbbbbbbbf",".bbbbbbbfbfbf.","..bbbbbbbb...."],
                      [".........LL...","........s.....","......ss......","...bbbbbb.....","..bbbbbbbbb...",".bbbbbbbbEbbf.","tbbbbbbbbbbooo","ttbbbbbbbooooo","tbbbbbbbbbooo.",".bbbbbbbfbfbf.","..bbbbbbbb...."]],
  {b:'#1a1a24',t:'#26263a',s:'#4a4a5e',f:'#f0f0e0',o:'#6a1a2a',E:'#c8fff0',L:'#7affc8'},'LE');
const angFootball=FS([["..L...L...L...","...s..s..s....","....sssss.....","...bbbbbbbb...","..bbbbbbbbbb..",".bbbbbbbbbEbb.","tbbbbbbbbbbbbf","ttbbbbbbbbbftf","tbbbbbbbbbbbbb",".bbbbbbbbfbfb.","...bbbbbbbb..."],
                       [".L....L....L..","..s...s...s...","....sssss.....","...bbbbbbbb...","..bbbbbbbbbb..",".bbbbbbbbbEbb.","tbbbbbbbbbbbbf","ttbbbbbbbbbftf","tbbbbbbbbbbbbb",".bbbbbbbbfbfb.","...bbbbbbbb..."],
                       ["..L...L...L...","...s..s..s....","....sssss.....","...bbbbbbbb...","..bbbbbbbbbb..",".bbbbbbbbbEbbf","tbbbbbbbbbbooo","ttbbbbbbbboooo","tbbbbbbbbbbooo",".bbbbbbbbfbfb.","...bbbbbbbb..."]],
  {b:'#3a2a1e',t:'#4a3828',s:'#7a6a5a',f:'#f0f0e0',o:'#5a1a1a',E:'#ffe0a0',L:'#6ab8ff'},'LE');
const angWhip=FS([["................LL","...............s..","..............s...",".............s....","............s.....","...........s......","t...bbbbbbbbb.....","ttbbbbbbbbbbbEb...","t...bbbbbbbbbfbf..","......b...b......."],
                  ["...............LL.","..............s...","..............s...",".............s....","............s.....","...........s......","t...bbbbbbbbb.....",".tbbbbbbbbbbbEb...","tt..bbbbbbbbbfbf..","......b...b......."],
                  ["................LL","...............s..","..............s...",".............s....","............s.....","...........s......","t...bbbbbbbbbf....","ttbbbbbbbbbbbEoo..","t...bbbbbbbbboof..","......b...b......."]],
  {b:'#2a1e30',t:'#3a2a44',s:'#6a5a7a',f:'#f0f0e0',o:'#6a1a2a',E:'#ffc8f0',L:'#ff7ae0'},'LE');
const angSets=[angSeadevil,angFootball,angWhip];
// ---- barreleye
const beF=FS([["......GGGG..",".....G.gg.G.","t...dddggddG","ttdddddddddd","t..ddddddddm","....d..d...."],["......GGGG..",".....G...gGG","t...ddddddgg","ttdddddddddd","t..ddddddddm","....d..d...."]],
  {G:'#bfefff',g:'#4aff6a',d:'#3a3a4e',t:'#3a3a4e',m:'#5a5a6e'},'g');
// ---- firefly squid
const ffF=FS([["a.bbbbb.","aabBbbbb","a.bbbbb."],[".abbbbb.","aabBbbbb",".abbbbb."]],{a:'#2a5ad0',b:'#3a7aff',B:'#dff4ff'},'bB');
// ---- atolla jelly
const atF=FS([["...rrrrr...","..rRRRRRr..",".rrrrrrrrr.","r.r.r.r.r.r","...........",".....t.....","......t...."],["...rrrrr...","..rRRRRRr..","..rrrrrrr..","..r.r.r.r..","...r.r.r...",".....t.....","....t......"]],{r:'#a01a2a',R:'#d84a5a',t:'#c03040'});
// ---- clione (sea angel)
const clF=FS([[".hhh.","WhhhW","W.b.W","..b..",".bob.",".bob.","..b..","..b.."],[".hhh.",".hhh.","WWbWW","W.b.W","..o..",".bob.","..b..","..b.."]],{h:'#e0f4ff',W:'#bfe8ff',b:'#d0ecff',o:'#ff7a2a'},'o');

// ================================================================= SPECIES (behaviour)
const SP={};
const all=[];
function add(s,x,y,o){const c={s,x,y,ax:x,ay:y,vx:0,vy:0,dir:rnd()<.5?-1:1,ph:rr(0,6.28),t:0,st:0,cd:0,dx:0,dy:0,d:999,tx:x,ty:y,f:rr(0,10),
  z0:0,z1:WW,hb:s.hb,inf:0,hold:0,sink:0,k:0};if(o)Object.assign(c,o);all.push(c);if(s.init)s.init(c);return c}

SP.puffer={hb:hbOf(pufN[0]),m:20,upd(c){
  if(c.d<52){if(c.inf<.05)api.bubble(c.x,c.y-4,2);c.inf=Math.min(1,c.inf+.07);c.hold=110}
  else if(c.hold>0)c.hold--;else c.inf=Math.max(0,c.inf-.004);
  if(c.inf>.25){c.hb=hbOf(pufF);c.vx*=.92;c.vy=c.vy*.92+Math.sin(T*2+c.ph)*.012+(c.d<70?c.dy/(c.d||1)*.02:0);moveTo(c,c.hb)}
  else{c.hb=hbOf(pufN[0]);wander(c,.35,60,25)}
  c.f+=.08},
  drw(c){const f=c.inf>.65?pufF:c.inf>.25?pufM:pufN[(c.f|0)&1];D(f,c.x,c.y,c.dir<0)}};

SP.crab={m:16,layer:0,upd(c){const fr=c.fr;
  if(c.st===2){if(c.sink<fr[0].h-4)c.sink+=.35;else if(--c.t<=0&&c.d>80)c.st=3;return}
  if(c.st===3){c.sink-=.25;if(c.sink<=0){c.sink=0;c.st=0;c.t=60}return}
  if(c.d<55&&c.st!==1){c.st=1;c.t=rr(40,70);c.vx=(c.dx===0?(rnd()<.5?-1:1):sgn(c.dx))*rr(1.8,2.5)}
  if(c.st===1){c.f+=.5;walk(c);if(rnd()<.2)puff(c.x,c.y+c.hb,1,'#d8c08a');
    if(--c.t<=0){if(c.burrow&&rnd()<.45){c.st=2;c.t=rr(200,420);puff(c.x,c.y+c.hb,8,'#d8c08a')}else{c.st=0;c.vx=sgn(c.vx)*.25;c.t=rr(40,120)}}return}
  if(c.burrow&&rnd()<.0006){c.st=2;c.t=rr(200,500);puff(c.x,c.y+c.hb,6,'#d8c08a');return}
  if(--c.t<=0){c.t=rr(60,240);c.vx=rnd()<.35?0:(rnd()<.5?-1:1)*rr(.15,.35)}
  if(c.vx){walk(c);c.f+=.15}},
  drw(c){const f=c.fr[(c.f|0)&1];if(c.sink>0)DC(f,c.x,c.y,c.sink);else D(f,c.x,c.y,false)}};

SP.octopus={m:20,layer:0,init(c){c.col=0;c.ct=rr(200,400);c.hb=hbOf(octSets[0][0])},upd(c){
  const hbU=hbOf(octSets[0][0]),hbJ=hbOf(octSets[0][2]);
  if(c.cd>0)c.cd--;
  if(c.st===0&&c.d<55&&c.cd<=0){c.st=1;c.t=16}
  if(c.st===1){c.col=((c.t>>2)&1)?4:1;if(--c.t<=0){api.ink(c.x,c.y,12);const l=c.d||1;c.vx=c.dx/l*3.6;c.vy=Math.min(-.6,c.dy/l*3);c.dir=c.vx>=0?1:-1;c.st=2;c.hb=hbJ;c.cd=240}return}
  if(c.st===2){c.x+=0;moveTo(c,c.hb);c.vx*=.955;c.vy*=.955;if(Math.hypot(c.vx,c.vy)<.6){c.st=3;c.hb=hbU;c.col=pk([0,2,3])}c.f+=.3;return}
  if(c.st===3){c.vy=Math.min(c.vy+.03,1);c.vx*=.95;const fl=FB[Math.round(c.x)]-c.hb;if(c.y+c.vy>=fl&&api.isFloor(Math.round(c.x))){c.y=fl;c.st=0;c.vx=0}else moveTo(c,c.hb);c.f+=.06;return}
  // crawling on the floor, slowly shifting colour
  if(--c.ct<=0){c.col=(c.col+1+Math.floor(rnd()*3))%4;c.ct=rr(200,420)}
  if(--c.t<=0){c.t=rr(80,260);c.vx=rnd()<.4?0:(rnd()<.5?-1:1)*rr(.1,.22);if(c.vx)c.dir=c.vx>0?1:-1}
  if(c.vx){if(!walk(c))c.dir=-c.dir;c.f+=.05}else c.f+=.02},
  drw(c){const s=octSets[c.col];D(c.st===2?s[2]:s[(c.f|0)&1],c.x,c.y,c.st===2?c.dir<0:c.dir<0)}};

SP.seahorse={m:16,init(c){c.fr=pk(shSets);c.hb=hbOf(c.fr[0])},upd(c){
  if(c.d<45){c.st=1;c.t=70;c.ax+=sgn(c.dx)*.15}else if(c.st===1&&--c.t<=0)c.st=0;
  const by=c.ay+Math.sin(T*1.4+c.ph)*3,bx=c.ax+Math.sin(T*.3+c.ph)*6;
  if(free(bx,by,c.hb)){c.x+=(bx-c.x)*.05;c.y+=(by-c.y)*.05}else{c.ax=c.x;c.ay=c.y}
  if(c.st===0)c.dir=Math.cos(T*.3+c.ph)>0?1:-1;else c.dir=c.dx>0?-1:1;c.f+=.04},
  drw(c){D(c.st===1?c.fr[2]:c.fr[(c.f|0)&1],c.x,c.y,c.dir<0)}};

SP.manta={hb:hbOf(mantaF[0]),m:30,upd(c){
  if(c.d<60&&c.st===0){c.st=1;c.t=100;c.ty=clamp(c.y+(c.dy>0?50:-50),c.ya,c.yb);c.dir=c.dx>0?1:-1}
  if(c.st===1&&--c.t<=0)c.st=0;
  cruise(c,c.st?1.1:.5);c.f+=c.st?.16:.06},
  drw(c){const i=(c.f|0)%4;D(mantaF[i===3?1:i],c.x,c.y,c.dir<0)}};

function splashAt(x,n){for(let i=0;i<n;i++)api.splash(x+rr(-4,4),SY,rr(-1.1,1.1),rr(-2.6,-.6),rr(20,40),'#e8f6ff')}
SP.dolphin={hb:hbOf(dolF[2][0]),m:24,upd(c){
  if(c.st===1){c.x+=c.vx;c.y+=c.vy;
    if(c.y<SY){c.vy+=.12;if(!c.air){c.air=1;splashAt(c.x,8)}}
    else if(c.air===1){c.air=2;splashAt(c.x,12)}
    if(c.air===2){c.vy=Math.max(c.vy*.95,.8);if(c.y>SY+14){c.st=0;c.vx*=.6;c.vy=.3}}
    if(!c.air&&(api.S(Math.round(c.x),Math.round(c.y))||c.y>SY+60))c.st=0;
    c.dir=c.vx>0?1:-1;c.f+=.15;return}
  let tx,ty,sp;
  if(c.st===2){c.ang+=.035*c.cdir;tx=P.x+Math.cos(c.ang)*36;ty=Math.max(SY+14,P.y+Math.sin(c.ang)*20);sp=1.7;if(--c.t<=0){c.st=0;c.cd=600}}
  else if(c.lead){tx=c.lead.x+c.ox;ty=Math.max(SY+12,c.lead.y+c.oy);sp=1.3}
  else{if(--c.t<=0||Math.abs(c.tx-c.x)<12){let nx=c.x+c.dir*rr(150,400);if(nx<c.z0+20||nx>c.z1-20){c.dir=-c.dir;nx=c.x+c.dir*rr(150,400)}
      c.tx=clamp(nx,c.z0+20,c.z1-20);c.ty=rr(SY+14,Math.max(SY+15,Math.min(api.yAt(30),fy(c.tx)-24)));c.t=600}
    tx=c.tx;ty=c.ty;sp=.85}
  if(c.cd>0)c.cd--;else if(c.st===0&&c.d<60){c.st=2;c.t=240;c.ang=Math.atan2(c.dy,c.dx);c.cdir=rnd()<.5?-1:1}
  const ex=tx-c.x,ey=ty-c.y,l=Math.hypot(ex,ey)||1,v=Math.min(sp,l*.05+.15);
  c.vx+=(ex/l*v-c.vx)*.06;c.vy+=(ey/l*v-c.vy)*.06;moveTo(c,c.hb);
  if(Math.abs(c.vx)>.08)c.dir=c.vx>0?1:-1;c.f+=.08+Math.hypot(c.vx,c.vy)*.08;
  if(c.y<SY+34&&c.x<ICE_X-20&&!api.S(Math.round(c.x),SY-2)&&rnd()<0){c.st=1;c.air=0;c.vy=-rr(2.6,3.4);c.vx=(c.dir||1)*rr(1.6,2.4)}},
  frame(c){const a=c.st===1?Math.atan2(c.vy,Math.abs(c.vx)):clamp(Math.atan2(c.vy,Math.abs(c.vx)+.3),-.5,.5);let i=0,b=9;for(let k=0;k<5;k++){const e=Math.abs(DANG[k]-a);if(e<b){b=e;i=k}}return dolF[i][(c.f|0)&1]},
  drw(c){if(c.st===1&&c.y<SY+8)return;D(SP.dolphin.frame(c),c.x,c.y,c.dir<0)},
  srf(c){if(c.st===1&&c.y<SY+8)D(SP.dolphin.frame(c),c.x,c.y,c.dir<0)}};

SP.walrus={m:20,upd(c){ // resting on top of the ice sheet
  if(c.d<70){c.st=1;c.t=120}else if(c.st===1&&--c.t<=0)c.st=0;
  if(c.st===0&&--c.cd<=0){c.cd=rr(200,600);c.dir=rnd()<.5?-1:1}c.f+=.02},
  drw(){},srf(c){D(c.st===1?walF[2]:walF[(c.f|0)&1],c.x,c.y,c.dir<0)}};
SP.walrusSwim={hb:hbOf(walF[0]),m:20,upd(c){if(c.d<50)flee(c,.7,.05);else wander(c,.3,90,30);c.f+=.05},drw(c){D(walF[(c.f|0)&1],c.x,c.y,c.dir<0)}};
SP.sealion={hb:hbOf(slF[0]),m:20,upd(c){
  if(c.cd>0)c.cd--;else if(c.st===0&&c.d<60){c.st=2;c.t=200;c.ang=Math.atan2(c.dy,c.dx);c.cdir=rnd()<.5?-1:1}
  if(c.st===2){c.ang+=.06*c.cdir;const tx=P.x+Math.cos(c.ang)*30,ty=P.y+Math.sin(c.ang)*22,ex=tx-c.x,ey=ty-c.y,l=Math.hypot(ex,ey)||1;
    c.vx+=(ex/l*2-c.vx)*.08;c.vy+=(ey/l*2-c.vy)*.08;moveTo(c,c.hb);if(Math.abs(c.vx)>.1)c.dir=c.vx>0?1:-1;if(--c.t<=0){c.st=0;c.cd=400}}
  else wander(c,1.2,160,50,.05);c.f+=.12},
  drw(c){D(slF[(c.f|0)&1],c.x,c.y,c.dir<0)}};

SP.barracuda={hb:hbOf(barF[0]),m:26,upd(c){
  if(c.cd>0)c.cd--;
  if(c.st===1){moveTo(c,c.hb);c.vx*=.94;c.vy*=.94;if(Math.abs(c.vx)>.1)c.dir=c.vx>0?1:-1;c.f+=.3;if(--c.t<=0){c.st=0;c.ax=c.x;c.ay=c.y}return}
  if(c.d<42&&c.cd<=0){c.st=1;c.t=40;c.cd=180;const l=c.d||1;c.vx=c.dx/l*4.2;c.vy=c.dy/l*1.4;return}
  wander(c,.2,30,10);if(c.d<130)c.dir=c.dx>0?-1:1;c.f+=.04},
  drw(c){D(barF[(c.f|0)&1],c.x,c.y,c.dir<0)}};

SP.mola={hb:hbOf(molaF[0]),m:30,rare:'Rare sighting: a mola mola (ocean sunfish)!',upd(c){
  if(c.d<70&&c.st===0){c.st=1;c.t=140;c.dir=c.dx>0?1:-1}
  if(c.st===1&&--c.t<=0)c.st=0;cruise(c,c.st?.45:.2);c.f+=.03},
  drw(c){D(molaF[(c.f|0)&1],c.x,c.y,c.dir<0)}};

SP.lionfish={hb:hbOf(lionF[0]),m:20,upd(c){
  if(c.d<55){c.st=1;c.t=60;c.dir=c.dx>0?-1:1;c.vx+=sgn(c.dx)*.01;c.vx=clamp(c.vx,-.3,.3);c.vy*=.9;moveTo(c,c.hb)}
  else{if(c.st===1&&--c.t<=0)c.st=0;wander(c,.15,40,15)}c.f+=.05},
  drw(c){D(c.st===1?lionF[2]:lionF[(c.f|0)&1],c.x,c.y,c.dir<0)}};

function fishSpecies(frames,sp,rx,ry,fs){return{hb:hbOf((frames[0][0]||frames[0])),m:18,init(c){c.fr=Array.isArray(frames[0])?pk(frames):frames;c.hb=hbOf(c.fr[0])},upd(c){
  if(c.d<50&&c.st===0){c.st=1;c.t=55}
  if(c.st===1){flee(c,fs,.15);c.f+=.3;if(--c.t<=0){c.st=0;c.ax=clamp(c.x,c.z0,c.z1);c.ay=c.y}return}
  wander(c,sp,rx,ry);c.f+=.08},drw(c){D(c.fr[(c.f|0)&1],c.x,c.y,c.dir<0)}}}
SP.parrot=fishSpecies(parSets,.35,70,18,2.2);
SP.tang=fishSpecies(tangF,.45,60,25,2.4);
SP.bfly=fishSpecies(bflyF,.3,40,15,2);

SP.nudi={m:10,layer:0,init(c){c.fr=pk(nudSets);c.hb=hbOf(c.fr[0]);c.vx=(rnd()<.5?-1:1)*.03},upd(c){
  if(c.d<40){c.st=1;c.t=90}else if(c.st===1&&--c.t<=0)c.st=0;
  if(c.st===0){walk(c);c.dir=c.vx>0?1:-1;c.f+=.03}},
  drw(c){D(c.st===1?c.fr[2]:c.fr[(c.f|0)&1],c.x,c.y,c.dir<0)}};
SP.urchin={m:10,layer:0,init(c){c.fr=pk(urSets);c.hb=hbOf(c.fr[0])},upd(c){
  if(c.d<45){c.st=1;c.t=60}else if(c.st===1&&--c.t<=0)c.st=0;c.f+=.025},
  drw(c){D(c.st===1?c.fr[2]:c.fr[(c.f|0)&1],c.x,c.y+(c.st===1?0:0),false)}};
SP.starfish={m:10,layer:0,init(c){c.fr=pk(starSets);c.hb=hbOf(c.fr[0]);c.vx=(rnd()<.5?-1:1)*.015},upd(c){
  if(c.d<40){c.st=1;c.t=80}else if(c.st===1&&--c.t<=0)c.st=0;
  if(c.st===0)walk(c);c.f+=c.st?.2:.012},
  drw(c){D(c.fr[(c.f|0)&1],c.x,c.y,false)}};
SP.lobster={m:18,layer:0,init(c){c.fr=rnd()<.15?lobSets[1]:lobSets[0];c.hb=hbOf(c.fr[0])},upd(c){
  if(c.st===1){if(hop(c)){c.st=0;c.t=rr(60,160);c.vx=0}c.f+=.1;return}
  if(c.d<50&&c.cd<=0){c.st=1;c.cd=120;c.dir=c.dx>0?-1:1;c.vx=sgn(c.dx)*3;c.vy=-1.3;api.bubble(c.x,c.y,1);puff(c.x,c.y+c.hb,6,'#d8c08a');return}
  if(c.cd>0)c.cd--;
  if(--c.t<=0){c.t=rr(80,240);c.vx=rnd()<.4?0:(rnd()<.5?-1:1)*rr(.1,.25);if(c.vx)c.dir=c.vx>0?1:-1}
  if(c.vx){if(!walk(c))c.dir=-c.dir;c.f+=.12}},
  drw(c){D(c.st===1?c.fr[2]:c.fr[(c.f|0)&1],c.x,c.y,c.dir<0)}};
SP.hermit={m:12,layer:0,init(c){c.fr=pk(herSets);c.hb=hbOf(c.fr[0])},upd(c){
  if(c.d<50){c.st=1;c.t=120}else if(c.st===1&&--c.t<=0)c.st=0;
  if(c.st===1)return;
  if(--c.cd<=0){c.cd=rr(60,200);c.vx=rnd()<.4?0:(rnd()<.5?-1:1)*rr(.1,.2);if(c.vx)c.dir=c.vx>0?1:-1}
  if(c.vx){if(!walk(c))c.dir=-c.dir;c.f+=.12}},
  drw(c){D(c.st===1?c.fr[2]:c.fr[(c.f|0)&1],c.x,c.y,c.dir<0)}};

SP.seasnake={hb:3,m:50,init(c){hInit(c,40,1)},upd(c){
  if(c.d<50&&c.st===0){c.st=1;c.t=260;c.ty=topY(c.x)+6;c.tx=c.x+sgn(c.dx)*80}
  if(c.st===1){const ex=c.tx-c.x,ey=c.ty-c.y,l=Math.hypot(ex,ey)||1;c.vx+=(ex/l*1.4-c.vx)*.08;c.vy+=(ey/l*1.4-c.vy)*.08;if(!moveTo(c,c.hb))c.t-=4;
    if(--c.t<=0){c.st=0;c.ax=c.x;c.ty=c.ay}}
  else{wander(c,.5,80,30,.05);c.vy+=Math.sin(T*4+c.ph)*.04}
  if(Math.abs(c.vx)>.05)c.dir=c.vx>0?1:-1;hPush(c)},
  drw(c){const n=18;for(let i=n-1;i>=0;i--){hGet(c,i*1.5);ctx.drawImage(ring2,Math.round(HX-cx)-2,Math.round(HY-cy)-2)}
    for(let i=n-1;i>=0;i--){hGet(c,i*1.5);ctx.drawImage(i===0?snH:((i>>1)&1?snK:snW),Math.round(HX-cx)-1,Math.round(HY-cy)-1)}
    ctx.drawImage(snE,Math.round(c.x-cx)+(c.dir>0?0:-1),Math.round(c.y-cy)-1)}};

SP.gardeneels={m:40,layer:0,init(c){c.cols=pk(geCols);c.eels=[];const n=Math.round(rr(5,9));
  for(let i=0;i<n;i++){const x=Math.round(c.x+rr(-26,26));if(api.isFloor(x))c.eels.push({x,h:rr(4,14),hm:rr(10,17),ph:rr(0,6)})}},
  upd(c){for(const e of c.eels){const ex=e.x-P.x,ey=FB[e.x]-8-P.y;if(Math.abs(ex)<60&&Math.abs(ey)<60)e.h=Math.max(0,e.h-1.2);else e.h=Math.min(e.hm,e.h+.06)}},
  drw(c){const[a,b]=c.cols;
    for(const e of c.eels){const h=e.h|0,fb=FB[e.x];for(let j=0;j<=h;j++){const sx=e.x+Math.sin(T*1.6+e.ph+j*.25)*j*.12;ctx.drawImage(ring1,Math.round(sx-cx)-1,Math.round(fb-1-j-cy)-1)}}
    for(const e of c.eels){const h=e.h|0,fb=FB[e.x];for(let j=0;j<=h;j++){const sx=e.x+Math.sin(T*1.6+e.ph+j*.25)*j*.12;ctx.drawImage(j%3===1&&j<h-1?b:a,Math.round(sx-cx),Math.round(fb-1-j-cy))}
      if(h>2){const sx=e.x+Math.sin(T*1.6+e.ph+h*.25)*h*.12;ctx.drawImage(snE,Math.round(sx-cx)+1,Math.round(fb-1-h-cy))}}}};

SP.otter={m:16,upd(c){
  if(c.st===0){c.y=SY-1+Math.sin(T*1.3+c.ph)*.8;c.x+=Math.sin(T*.2+c.ph)*.08;if(c.d<50){c.st=1;c.vy=1;splashAt(c.x,6)}}
  else if(c.st===1){c.y+=c.vy;c.vy*=.98;if(c.y>SY+28||api.S(Math.round(c.x),Math.round(c.y)+4)){c.st=2;c.t=150}}
  else if(c.st===2){if(--c.t<=0&&c.d>40){c.y-=.6;if(c.y<=SY-1){c.st=0;splashAt(c.x,5)}}}
  c.f+=.03},
  drw(c){if(c.st)D(otF[0],c.x,c.y,c.dir<0)},srf(c){if(!c.st)D(otF[(c.f|0)&1],c.x,c.y,c.dir<0)}};

// ---------------- deep / glowing
SP.viper={hb:hbOf(vipF[0]),m:24,glow:1,upd(c){
  if(c.cd>0)c.cd--;
  if(c.st===1){const l=c.d||1;c.vx+=(-c.dx/l*2.4-c.vx)*.25;c.vy+=(-c.dy/l*1.6-c.vy)*.25;moveTo(c,c.hb);c.dir=c.vx>0?1:-1;if(--c.t<=0){c.st=2;c.t=70}return}
  if(c.st===2){flee(c,1.2,.08);if(--c.t<=0){c.st=0;c.ax=c.x;c.ay=c.y}return}
  if(c.d<55&&c.cd<=0){c.st=1;c.t=18;c.cd=200;return}
  wander(c,.25,50,30);c.f+=.04},
  frm(c){return c.st===1?vipF[2]:vipF[(c.f|0)&1]},
  drw(c){D(this.frm(c),c.x,c.y+Math.sin(T+c.ph),c.dir<0)},
  glw(c){if(Math.sin(T*2+c.ph)>-.7)G(this.frm(c),c.x,c.y+Math.sin(T+c.ph),c.dir<0)},lr:12};

SP.gulper={hb:6,m:60,glow:1,init(c){hInit(c,50,1)},upd(c){
  if(c.d<55){c.st=1;c.t=90}
  if(c.st===1){flee(c,.6,.04);if(--c.t<=0){c.st=0;c.ax=c.x;c.ay=c.y}}else wander(c,.3,90,40);
  c.vy+=Math.sin(T*2+c.ph)*.02;hPush(c)},
  tail(c,i){hGet(c,4+i*1.2);HY+=Math.sin(T*3-i*.4+c.ph)*i*.06},
  drw(c){const n=30;for(let i=0;i<n;i++){this.tail(c,i);ctx.drawImage(ring1,Math.round(HX-cx)-1,Math.round(HY-cy)-1)}
    for(let i=0;i<n;i++){this.tail(c,i);ctx.drawImage(gulTail,Math.round(HX-cx),Math.round(HY-cy))}
    D(gulF[c.st===1?1:0],c.x+c.dir*3,c.y,c.dir<0)},
  glw(c){G(gulF[c.st===1?1:0],c.x+c.dir*3,c.y,c.dir<0);if(Math.sin(T*3+c.ph)>-.3){this.tail(c,30);ctx.drawImage(gulTip,Math.round(HX-cx)-1,Math.round(HY-cy)-1)}},
  lit(c,L){this.tail(c,30);L(HX-cx,HY-cy,7,.5);L(c.x-cx,c.y-cy,10,.35)}};

SP.vampire={hb:hbOf(vsF[0]),m:20,glow:1,rare:'Rare sighting: a vampire squid!',upd(c){
  if(c.d<55&&c.st===0){c.st=1;c.t=160;for(let i=0;i<14;i++)if(parts.length<300)parts.push({x:c.x+rr(-6,6),y:c.y+rr(-6,6),vx:rr(-.4,.4),vy:rr(-.4,.4),l:rr(90,160),c:'#7ae8ff',g:1})}
  if(c.st===1){c.vx*=.95;c.vy*=.95;c.vx+=sgn(c.dx)*.01;moveTo(c,c.hb);if(--c.t<=0){c.st=0;c.ax=c.x;c.ay=c.y}}else wander(c,.2,40,30);c.f+=.05},
  frm(c){return c.st===1?vsF[2]:vsF[(c.f|0)&1]},
  drw(c){D(this.frm(c),c.x,c.y,false)},glw(c){G(this.frm(c),c.x,c.y,false)},lr:12};

SP.dumbo={hb:hbOf(duF[0]),m:20,glow:1,rare:'Rare sighting: a dumbo octopus!',upd(c){
  if(c.d<55){c.st=1;c.t=90}else if(c.st===1&&--c.t<=0){c.st=0;c.ax=c.x;c.ay=Math.min(c.y,fy(c.x)-c.hb-10)}
  if(c.st===1){c.vx+=(sgn(c.dx)*.6-c.vx)*.05;c.vy+=(-.3-c.vy)*.05;moveTo(c,c.hb)}else{wander(c,.22,60,10);c.y+=Math.sin(T*1.5+c.ph)*.12}
  c.f+=c.st?.25:.07},
  drw(c){const i=(c.f|0)%4;D(duF[i===3?1:i],c.x,c.y,c.dir<0)},lr:13,la:.45};

SP.comb={hb:6,m:16,glow:1,init(c){c.fr=pk(cjSets)},upd(c){
  if(c.d<50){c.st=1;c.t=60}else if(c.st===1&&--c.t<=0)c.st=0;
  if(c.st===1)flee(c,.4,.03);else wander(c,.12,50,40,.02);c.f+=c.st?.5:.18},
  drw(c){D(c.fr[0],c.x,c.y+Math.sin(T*.8+c.ph)*1.5,false)},
  glw(c){const f=c.fr[0],g=f.g,ox=Math.round(c.x-cx-(f.w>>1)),oy=Math.round(c.y+Math.sin(T*.8+c.ph)*1.5-cy-(f.h>>1)),o=c.f|0;
    for(let i=0;i<g.length;i+=3){ctx.fillStyle=RAIN[(o+g[i+1]+(g[i]>3?6:0))%12];ctx.fillRect(ox+g[i],oy+g[i+1],1,1)}},lr:9,la:.4};

SP.siph={hb:4,m:170,glow:1,rare:'Rare sighting: a giant glowing siphonophore!',init(c){hInit(c,140,1.5)},upd(c){
  let near=c.d<50;if(!near)for(let i=8;i<48&&!near;i+=8){hGet(c,i*2);near=Math.hypot(HX-P.x,HY-P.y)<45}
  c.k=near?Math.min(1,c.k+.06):Math.max(0,c.k-.004);
  wander(c,c.k>.5?.35:.18,140,30,.02);hPush(c)},
  seg(c,i){hGet(c,i*(2-1.2*c.k));HY+=Math.sin(T*1.1+i*.35+c.ph)*Math.min(1,i/8)*2*(1-c.k*.7)},
  drw(c){const n=48;for(let i=1;i<n;i++){this.seg(c,i);ctx.drawImage(ring2,Math.round(HX-cx)-2,Math.round(HY-cy)-2)}
    for(let i=1;i<n;i++){this.seg(c,i);ctx.drawImage(siFill[i&1],Math.round(HX-cx)-1,Math.round(HY-cy)-1)}
    D(siHead,c.x,c.y,false)},
  glw(c){G(siHead,c.x,c.y,false);const b=c.k>.3?2:1;
    for(let i=2;i<48;i++){this.seg(c,i);const on=Math.sin(T*3-i*.5+c.ph)>.2||c.k>.3;if(!on)continue;
      ctx.fillStyle=siGlow[i%3];ctx.fillRect(Math.round(HX-cx),Math.round(HY-cy),1,1);
      if(i%4===0){ctx.fillRect(Math.round(HX-cx),Math.round(HY-cy)+2,1,b+1);}}},
  lit(c,L){L(c.x-cx,c.y-cy,12,.6);for(let i=8;i<48;i+=8){this.seg(c,i);L(HX-cx,HY-cy,10,.4)}}};

SP.isopod={m:14,layer:0,glow:1,init(c){c.hb=hbOf(isoF[0]);c.vx=(rnd()<.5?-1:1)*.12},upd(c){
  if(c.d<45){c.st=1;c.t=200}else if(c.st===1&&--c.t<=0)c.st=0;
  if(c.st===0){if(!walk(c))c.dir=-c.dir;c.dir=c.vx>0?1:-1;c.f+=.1}},
  drw(c){D(c.st===1?isoF[2]:isoF[(c.f|0)&1],c.x,c.y,c.dir<0)},lr:10,la:.3};
SP.seapig={m:12,layer:0,glow:1,init(c){c.hb=hbOf(spgF[0]);c.vx=(rnd()<.5?-1:1)*.07},upd(c){
  if(c.d<45){c.st=1;c.t=90}else if(c.st===1&&--c.t<=0)c.st=0;
  if(c.st===0){if(!walk(c))c.vx=-c.vx;c.dir=c.vx>0?1:-1;c.f+=.06}else c.f+=.2},
  drw(c){D(c.st===1?spgF[((c.f|0)&1)*2]:spgF[(c.f|0)&1],c.x,c.y,c.dir<0)},lr:9,la:.3};
SP.tripod={m:16,layer:0,glow:1,init(c){c.hb=hbOf(triF[0])},upd(c){
  if(c.st===0){c.f+=.015;if(c.d<45){c.st=1;c.t=90;c.vx=sgn(c.dx)*.6;c.vy=-.4;c.dir=c.vx>0?1:-1}return}
  if(c.st===1){moveTo(c,c.hb);c.vx*=.99;if(--c.t<=0)c.st=2;return}
  if(hop(c)){c.st=0;c.vx=0;c.dir=rnd()<.5?-1:1}},
  drw(c){D(c.st?triF[2]:triF[(c.f|0)&1],c.x,c.y,c.dir<0)},glw(c){G(triF[0],c.x,c.y,c.dir<0)},lr:9,la:.3};

SP.angler={hb:6,m:24,glow:1,init(c){c.fr=c.fr||pk(angSets);c.hb=hbOf(c.fr[0])},upd(c){
  if(c.cd>0)c.cd--;
  if(c.st===1){const l=c.d||1;c.vx+=(-c.dx/l*1.3-c.vx)*.2;c.vy+=(-c.dy/l*1.3-c.vy)*.2;moveTo(c,c.hb);if(--c.t<=0){c.st=2;c.t=60}return}
  if(c.st===2){flee(c,.6,.05);if(--c.t<=0){c.st=0;c.ax=c.x;c.ay=c.y}return}
  if(c.d<30&&c.cd<=0){c.st=1;c.t=22;c.cd=150;c.dir=c.dx>0?-1:1;return}
  wander(c,.13,40,30);if(c.d<80)c.dir=c.dx>0?-1:1;c.f+=c.d<80?.2:.03},
  frm(c){return c.st===1?c.fr[2]:c.fr[(c.f|0)&1]},
  drw(c){D(this.frm(c),c.x,c.y,c.dir<0)},glw(c){if(c.d<80||Math.sin(T*1.7+c.ph)>-.85)G(this.frm(c),c.x,c.y,c.dir<0)},lr:14,la:.55};

SP.barreleye={hb:hbOf(beF[0]),m:16,glow:1,upd(c){
  if(c.d<50){c.st=1;c.t=90;c.vx+=sgn(c.dx)*.01;c.vx=clamp(c.vx,-.4,.4);moveTo(c,c.hb)}else{if(c.st===1&&--c.t<=0)c.st=0;wander(c,.15,40,20)}},
  drw(c){D(beF[c.st],c.x,c.y,c.dir<0)},glw(c){G(beF[c.st],c.x,c.y,c.dir<0)},lr:8,la:.35};

SP.atolla={hb:hbOf(atF[0]),m:16,glow:1,upd(c){
  if(c.d<50&&c.st===0){c.st=1;c.t=200}if(c.st===1&&--c.t<=0)c.st=0;
  wander(c,.1,40,40,.02);c.f+=.03},
  drw(c){D(atF[(c.f|0)&1],c.x,c.y,false)},
  glw(c){const n=c.st?12:5,r=c.st?8:6,sp=c.st?T*4:T*.6;ctx.fillStyle=c.st?'#6ae0ff':'#3a8acf';
    for(let i=0;i<n;i++){if(!c.st&&Math.sin(T*2+i+c.ph)<0)continue;const a=sp+i/n*Math.PI*2;ctx.fillRect(Math.round(c.x-cx+Math.cos(a)*r),Math.round(c.y-cy-1+Math.sin(a)*r*.45),1,1)}},
  lit(c,L){L(c.x-cx,c.y-cy,c.st?18:8,c.st?.7:.3)}};
SP.clione={hb:hbOf(clF[0]),m:10,glow:1,upd(c){if(c.d<40)flee(c,.6,.06);else wander(c,.2,30,30,.03);c.f+=.12},
  drw(c){D(clF[(c.f|0)&1],c.x,c.y,false)},glw(c){G(clF[0],c.x,c.y,false)},lr:5,la:.25};

// ---------------- schools / swarms (one object, many members)
function school(frames,o){return{hb:o.sy+4,m:o.sx+30,glow:o.glow?1:0,init(c){const n=Math.round(rr(o.n[0],o.n[1]));c.mem=[];c.vx=c.dir*o.sp;
    for(let i=0;i<n;i++){const m={ox:rr(-o.sx,o.sx),oy:rr(-o.sy,o.sy),px:0,py:0,ph:rr(0,6.3)};m.x=c.x+m.ox;m.y=c.y+m.oy;c.mem.push(m)}},
  upd(c){if(c.d<o.r+o.sx){c.vx+=sgn(c.dx)*.03;c.vx=clamp(c.vx,-o.sp*2.2,o.sp*2.2)}else c.vx+=(sgn(c.vx)*o.sp-c.vx)*.01;
    if(c.x<c.z0+20&&c.vx<0||c.x>c.z1-20&&c.vx>0)c.vx=-c.vx;
    c.vy=Math.sin(T*.3+c.ph)*.15+(c.ay-c.y)*.003;
    if(!free(c.x+c.vx*8,c.y+c.vy,6)){c.vx=-c.vx;c.vy=0}else{c.x+=c.vx;c.y+=c.vy}
    c.dir=c.vx>0?1:-1;
    for(const m of c.mem){const mx=c.x+m.ox+m.px,my=c.y+m.oy+m.py+Math.sin(T*2+m.ph)*1.5,ex=mx-P.x,ey=my-P.y,d2=ex*ex+ey*ey;
      if(d2<o.r*o.r){const d=Math.sqrt(d2)||1;m.px+=ex/d*o.push;m.py+=ey/d*o.push}
      m.px=clamp(m.px*.97,-70,70);m.py=clamp(m.py*.97,-50,50);m.x=mx;m.y=clamp(my,topY(mx)+4,fy(mx)-6);
      if(api.S(Math.round(m.x),Math.round(m.y))){m.px*=.5;m.py*=.5}}},
  drw(c){for(const m of c.mem)if(api.vis(m.x,m.y,48))D(frames[((T*o.fps+m.ph)|0)%frames.length],m.x,m.y,c.dir<0)},
  glw:o.glow?function(c){for(const m of c.mem)if(api.vis(m.x,m.y,48)){ctx.globalAlpha=c.d<o.r+o.sx?1:.6+.4*Math.sin(T*2+m.ph*3);G(frames[0],m.x,m.y,c.dir<0);ctx.globalAlpha=1}}:null,
  lit:o.glow?function(c,L){for(const m of c.mem)if(api.vis(m.x,m.y,8))L(m.x-cx,m.y-cy,o.lr,c.d<o.r+o.sx?.6:.35)}:null}}
SP.tuna=school(tunaF,{n:[12,18],sx:34,sy:14,sp:1.1,r:50,push:.9,fps:6});
for(const [k,v] of Object.entries({"manta": 64, "dolphin": 42, "walrus": 47, "walrusSwim": 47, "sealion": 37, "barracuda": 31, "mola": 42, "seasnake": 31, "otter": 29, "octopus": 25, "gulper": 25, "lobster": 16, "isopod": 14}))if(SP[k])SP[k].tl=v;
SP.hatchet=school(hatF,{n:[4,7],sx:18,sy:10,sp:.3,r:45,push:.6,fps:3,glow:1,lr:5});
SP.firefly=school(ffF,{n:[7,12],sx:26,sy:16,sp:.25,r:50,push:.8,fps:4,glow:1,lr:6});

// ================================================================= POPULATE
function pickX(zs){const L=zs.map(n=>Z[n]).filter(Boolean);if(!L.length)return null;let tot=0;for(const z of L)tot+=z[1]-z[0];let r=rnd()*tot;
  for(const z of L){const w=z[1]-z[0];if(r<w)return{x:z[0]+r,z};r-=w}return{x:L[0][0],z:L[0]}}
// mid-water spawn between depths m0..m1 (metres); band>0 keeps it within band px above the floor
function swim(s,zs,n,m0,m1,o,band){n=n>0?Math.max(1,Math.round(n*.75)):0;for(let i=0;i<n;i++)for(let k=0;k<40;k++){const p=pickX(zs);if(!p)return;
  const x=Math.round(clamp(p.x,p.z[0]+10,p.z[1]-10)),hb=s.hb||6,fl=fy(x);
  let ya=Math.max(api.yAt(m0),topY(x)+hb+2),yb=Math.min(api.yAt(m1),fl-hb-6);if(band)ya=Math.max(ya,fl-band);
  if(yb<ya)continue;const y=rr(ya,yb);if(!free(x,y,hb))continue;
  const c=add(s,x,y,Object.assign({z0:p.z[0],z1:p.z[1],ya:Math.max(api.yAt(m0),topY(x)+hb+2),yb:Math.max(ya,Math.min(api.yAt(m1),fl-hb-6))},o&&o()));c.ty=y;break}}
function floor(s,zs,n,o,mmin,mmax){n=n>0?Math.max(1,Math.round(n*(zs[0]==='REEF'?.5:.75))):0;const out=[];for(let i=0;i<n;i++)for(let k=0;k<40;k++){const p=pickX(zs);if(!p)return out;
  const x=Math.round(clamp(p.x,p.z[0]+8,p.z[1]-8));if(!api.isFloor(x)||!api.isFloor(x-6)||!api.isFloor(x+6)||FB[x]>=WH-12||Math.abs(FB[x-6]-FB[x+6])>8)continue;
  if(mmin!=null){const m=api.meters(FB[x]);if(m<mmin||m>(mmax==null?1e9:mmax))continue}
  const c=add(s,x,0,Object.assign({z0:p.z[0],z1:p.z[1]},o&&o()));c.y=FB[x]-c.hb;if(api.S(x,c.y-c.hb)){all.pop();continue}c.ax=c.x;c.ay=c.y;out.push(c);break}return out}
const crabOf=k=>()=>({fr:crabSets[k],hb:hbOf(crabSets[k][0]),burrow:k!=='king'&&k!=='yeti'});
const reefCrab=()=>crabOf(pk(['red','blue','purple','yellow','sally','ghost','red','sally']))();
const SH=['REEF','REEF2','KELP','PIRATE'],OPEN=['OPEN','GROTTO'];
const DEEP=['ABYSS','VOLCANO','TWILIGHT','CANYON','ICE_DEEP'];

// shallow reefs
swim(SP.puffer,['REEF','REEF2'],12,3,80);swim(SP.puffer,['KELP'],5,3,80);swim(SP.puffer,['PIRATE'],12,3,80);
floor(SP.crab,['REEF','REEF2'],20,reefCrab);floor(SP.crab,['KELP'],9,reefCrab);floor(SP.crab,['PIRATE'],18,reefCrab);
floor(SP.crab,['ICE'],16,crabOf('king'));floor(SP.crab,['GROTTO'],6,reefCrab,0,160);
floor(SP.octopus,['REEF','REEF2'],6);floor(SP.octopus,['PIRATE'],6);floor(SP.octopus,['GROTTO'],6,null,0,600);floor(SP.octopus,['KELP'],2);
for(const [zs,n] of [[['KELP'],16],[['REEF','REEF2'],8]])for(const c of floor(SP.seahorse,zs,n)){c.ay=c.y=c.y-rr(6,26);if(!free(c.x,c.y,c.hb))c.y=c.ay=FB[Math.round(c.x)]-c.hb-2}
swim(SP.lionfish,['REEF','REEF2'],7,5,90,null,70);swim(SP.lionfish,['PIRATE'],8,5,90,null,70);
swim(SP.parrot,['REEF','REEF2'],12,3,80,null,60);swim(SP.parrot,['PIRATE'],7,3,80,null,60);
swim(SP.tang,['REEF','REEF2'],14,3,80);swim(SP.tang,['PIRATE'],9,3,80);swim(SP.tang,['GROTTO'],8,3,70,null,80);
swim(SP.bfly,['REEF','REEF2'],14,3,80,null,70);swim(SP.bfly,['PIRATE'],9,3,80,null,70);swim(SP.bfly,['GROTTO'],8,3,70,null,80);
floor(SP.nudi,['REEF','REEF2'],26);floor(SP.nudi,['KELP'],10);floor(SP.nudi,['PIRATE'],18);floor(SP.nudi,['ICE'],8);floor(SP.nudi,['GROTTO'],8,null,0,160);
floor(SP.urchin,['REEF','REEF2'],16);floor(SP.urchin,['KELP'],14);floor(SP.urchin,['PIRATE'],12);floor(SP.urchin,['ICE'],12);floor(SP.urchin,['GROTTO'],6,null,0,200);
floor(SP.starfish,['REEF','REEF2'],18);floor(SP.starfish,['KELP'],9);floor(SP.starfish,['PIRATE'],14);floor(SP.starfish,['ICE'],16);floor(SP.starfish,['GROTTO'],6,null,0,200);floor(SP.starfish,['BEACH'],4,null,1,60);
floor(SP.lobster,['REEF','REEF2'],5);floor(SP.lobster,['KELP'],3);floor(SP.lobster,['PIRATE'],7);floor(SP.lobster,['ICE'],4);
floor(SP.hermit,['REEF','REEF2'],10);floor(SP.hermit,['PIRATE'],9);floor(SP.hermit,['BEACH'],3,null,1,60);
swim(SP.seasnake,['REEF','REEF2'],5,5,80);swim(SP.seasnake,['PIRATE'],5,5,80);
floor(SP.gardeneels,['REEF','REEF2'],4);floor(SP.gardeneels,['PIRATE'],3);
swim(SP.barracuda,['REEF','REEF2'],3,5,60);swim(SP.barracuda,['PIRATE'],5,5,60);swim(SP.barracuda,OPEN,7,5,120);
for(let i=0;i<4;i++){const p=pickX(['KELP']);if(!p)break;const x=Math.round(p.x);if(!api.S(x,SY+3)&&x<ICE_X)add(SP.otter,x,SY-1,{z0:p.z[0],z1:p.z[1]})}
// open water near spawn + surface
swim(SP.manta,OPEN,7,20,150);swim(SP.manta,['TWILIGHT','CANYON','VOLCANO','ABYSS'],5,20,150);
swim(SP.mola,OPEN,3,20,200);swim(SP.mola,['TWILIGHT','CANYON'],2,20,200);
swim(SP.tuna,OPEN,3,5,150);swim(SP.tuna,['TWILIGHT','CANYON','VOLCANO','PIRATE'],4,5,150);
function pod(zs,n){for(let k=0;k<30;k++){const p=pickX(zs);if(!p)return;const x=Math.round(p.x),y=rr(SY+14,SY+26);if(x>=ICE_X||!free(x,y,4))continue;
  const L=add(SP.dolphin,x,y,{z0:p.z[0],z1:p.z[1],t:0});for(let i=1;i<n;i++)add(SP.dolphin,x-i*14,y+rr(-6,8),{z0:p.z[0],z1:p.z[1],lead:L,ox:-12*i+rr(-4,4),oy:rr(-6,10),dir:L.dir});return}}
pod(['OPEN'],5);pod(['OPEN'],4);pod(['GROTTO'],3);pod(['REEF','REEF2','KELP'],4);pod(['PIRATE'],4);pod(['TWILIGHT'],3);pod(['CANYON'],4);
swim(SP.comb,OPEN,14,30,950);swim(SP.hatchet,['OPEN'],6,250,980);swim(SP.firefly,OPEN,5,200,700);
swim(SP.viper,['OPEN'],6,500,1000);swim(SP.barreleye,['OPEN'],3,500,900);swim(SP.vampire,['OPEN'],1,600,1000);swim(SP.atolla,['OPEN'],3,500,1000);
// ice
for(const zn of ['ICE','ICE_DEEP']){let made=0;for(let k=0;k<60&&made<(zn==='ICE'?5:3);k++){const p=pickX([zn]);if(!p)break;const x=Math.round(p.x);
  if(x<=ICE_X+10||!api.S(x,SY-2)||!api.S(x-7,SY-2)||!api.S(x+7,SY-2)||api.S(x,SY-7))continue;add(SP.walrus,x,SY-5-hbOf(walF[0]));made++}}
swim(SP.walrusSwim,['ICE'],3,20,90,null,40);swim(SP.sealion,['ICE'],9,10,150);swim(SP.sealion,['ICE_DEEP'],5,10,200);
swim(SP.clione,['ICE'],22,5,200);swim(SP.clione,['ICE_DEEP'],10,5,400);swim(SP.comb,['ICE'],8,5,150);swim(SP.comb,['ICE_DEEP'],6,5,300);
// deep mid-water (half of each kind kept within ~250 px of the floor, where the player explores)
const mid=(s,zs,n,m0,m1)=>{swim(s,zs,Math.ceil(n/2),m0,m1);swim(s,zs,Math.floor(n/2),m0,m1,null,250)};
mid(SP.viper,['TWILIGHT'],8,300,2500);mid(SP.viper,['VOLCANO','CANYON','ABYSS','ICE_DEEP'],30,400,3000);
mid(SP.hatchet,['TWILIGHT','VOLCANO','CANYON'],12,200,1600);mid(SP.firefly,['TWILIGHT','CANYON'],6,200,1000);
mid(SP.vampire,['TWILIGHT','VOLCANO','CANYON','ABYSS'],4,600,1600);
mid(SP.barreleye,['TWILIGHT','VOLCANO','CANYON'],6,500,1200);
mid(SP.comb,['TWILIGHT','VOLCANO','CANYON','ABYSS','ICE_DEEP','TRENCH_L','TRENCH_R'],40,200,4000);
mid(SP.atolla,['TWILIGHT','VOLCANO','CANYON','ABYSS','ICE_DEEP','TRENCH_L','TRENCH_R'],26,500,5000);
mid(SP.gulper,['VOLCANO','CANYON','ABYSS','ICE_DEEP','TWILIGHT'],14,500,4000);
swim(SP.siph,['VOLCANO'],1,700,3000,null,300);swim(SP.siph,['CANYON'],1,700,3000,null,300);swim(SP.siph,['ABYSS'],1,700,4000,null,300);swim(SP.siph,['TWILIGHT'],1,700,1600);
swim(SP.dumbo,['TWILIGHT','VOLCANO','CANYON','ABYSS','ICE_DEEP'],10,900,7000,null,60);
for(const k of [0,1,2]){mid(SP.angler,['ABYSS','ICE_DEEP','VOLCANO','CANYON'],8,1000,7000,()=>({fr:angSets[k]}));
  swim(SP.angler,['TRENCH_L','TRENCH_R'],5,1500,11000,()=>({fr:angSets[k]}))}
// deep floors
floor(SP.isopod,DEEP,40,null,500);floor(SP.tripod,DEEP,30,null,700);
for(let g=0;g<16;g++){const c0=floor(SP.seapig,DEEP,1,null,800)[0];if(!c0)continue;for(let i=0;i<4;i++){const x=Math.round(c0.x+rr(-30,30));if(api.isFloor(x)&&Math.abs(FB[x]-FB[Math.round(c0.x)])<20){const c=add(SP.seapig,x,0,{z0:c0.z0,z1:c0.z1});c.y=FB[x]-c.hb}}}
{const V=Z.VOLCANO,vx=V?4500:0;if(V)for(let i=0,k=0;i<12&&k<200;k++){const x=Math.round(vx+rr(-260,260));if(!api.isFloor(x)||Math.abs(FB[x-5]-FB[x+5])>8||FB[x]>=WH-12)continue;
  const c=add(SP.crab,x,0,Object.assign({z0:vx-300,z1:vx+300},crabOf('yeti')()));c.y=FB[x]-c.hb;i++}}

// ---------------- debug: ?cdebug=1 places reacting animals right next to the player (harness / testing only)
{let q=null;try{q=new URLSearchParams(location.search).get('cdebug')}catch(e){}
 if(q){const p=api.player(),z={z0:p.x-300,z1:p.x+300},fl=x=>FB[Math.round(x)];
  add(SP.puffer,p.x+24,p.y-4,z);
  for(const [dx,k] of [[18,'red'],[-22,'blue'],[34,'purple']]){const c=add(SP.crab,p.x+dx,0,Object.assign({},z,crabOf(k)()));c.y=fl(c.x)-c.hb}
  for(const [s,dx] of [[SP.octopus,-40],[SP.hermit,48],[SP.lobster,-60],[SP.urchin,62],[SP.nudi,-12],[SP.starfish,8]]){const c=add(s,p.x+dx,0,z);c.y=fl(c.x)-c.hb;c.ax=c.x;c.ay=c.y}
  const sh=add(SP.seahorse,p.x-28,fl(p.x-28)-26,z);sh.ay=sh.y;add(SP.lionfish,p.x+40,p.y+10,z);add(SP.gardeneels,p.x+90,fl(p.x+90)-3,z);
  if(q==='deep'){for(const s of [SP.vampire,SP.dumbo,SP.siph,SP.viper,SP.atolla,SP.angler])add(s,p.x+rr(-90,90),p.y+rr(-60,60),z)}}}

// layer order: floor dwellers first, swimmers on top
all.sort((a,b)=>(a.s.layer===0?0:1)-(b.s.layer===0?0:1));
const glowers=all.filter(c=>c.s.glow),surf=all.filter(c=>c.s.srf);
const seen={};
// nameplates for the less common animals (skips any kind with more than 8 in the sea)
setTimeout(()=>{if(typeof api.namePt!=='function')return;const NM={octopus:'Octopus',seahorse:'Seahorse',dolphin:'Dolphin',walrus:'Walrus',sealion:'Sea lion',barracuda:'Barracuda',mola:'Mola mola (ocean sunfish)',lionfish:'Lionfish',nudi:'Nudibranch (sea slug)',lobster:'Spiny lobster',seasnake:'Sea snake',gardeneels:'Garden eels',otter:'Sea otter',viper:'Viperfish',gulper:'Gulper eel',vampire:'Vampire squid',dumbo:'Dumbo octopus',comb:'Comb jelly',siph:'Siphonophore (a chain of tiny animals)',isopod:'Giant isopod',seapig:'Sea pig',tripod:'Tripod fish',angler:'Anglerfish',barreleye:'Barreleye fish',atolla:'Atolla jelly',clione:'Sea angel'};
 const cnt=new Map();for(const c of all)cnt.set(c.s,(cnt.get(c.s)||0)+1);
 for(const k in NM){const s=SP[k];if(!s||(cnt.get(s)||0)>(k==='atolla'?16:8))continue;for(const c of all)if(c.s===s)api.namePt({n:NM[k],free:1,h:k==='siph'?10:14,get:()=>[c.x,c.y]})}},350);

// ================================================================= HOOKS
function cam(){const k=api.cam();cx=k.x;cy=k.y;ctx=api.ctx}
const act=c=>Math.abs(c.x-P.x)<900&&Math.abs(c.y-P.y)<900;
return{
  update(){P=api.player();T=api.T;
    for(const c of all){if(!act(c))continue;c.dx=c.x-P.x;c.dy=c.y-P.y;c.d=Math.hypot(c.dx,c.dy);c.s.upd(c);
      if(c.s.rare&&!seen[c.s.rare]&&c.d<170&&api.vis(c.x,c.y,0)){seen[c.s.rare]=1;api.toast(c.s.rare)}}
    for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx;p.y+=p.vy;p.vx*=.96;p.vy=p.g?p.vy*.97:p.vy*.94+.01;if(--p.l<=0)parts.splice(i,1)}},
  draw(){cam();for(const c of all)if(api.vis(c.x,c.y,c.s.m*(c.s.sc||1))){curSp=c.s;c.s.drw(c)}curSp=null;
    for(const p of parts)if(!p.g)px1(p.x,p.y,p.c)},
  lights(L){cam();for(const c of glowers){if(!api.vis(c.x,c.y,c.s.m))continue;if(c.s.lit)c.s.lit(c,L);else L(c.x-cx,c.y-cy,c.s.lr||8,c.s.la||.5)}
    for(const p of parts)if(p.g&&api.vis(p.x,p.y,4))L(p.x-cx,p.y-cy,4,.3)},
  drawGlow(){cam();for(const c of glowers)if(c.s.glw&&api.vis(c.x,c.y,c.s.m))c.s.glw(c);
    for(const p of parts)if(p.g&&api.vis(p.x,p.y,4))px1(p.x,p.y,p.c)},
  drawSurface(){cam();for(const c of surf)if(api.vis(c.x,c.y,c.s.m*(c.s.sc||1))){curSp=c.s;c.s.srf(c)}curSp=null}};
});
