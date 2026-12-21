(window.SQUID_MODS=window.SQUID_MODS||[]).push(function(api){
'use strict';
// World pack: richer scenery for every zone. Kelps of four kinds, corals in many shapes, sizes and colours,
// seagrass that parts, anemones and worms that hide, glowing sea pens, mangroves at the beach, deep floor life
// (glass sponges, sea lilies, brittle stars, bacterial mats, mussel beds, bones), a far more complex volcano rift
// (layered cones with magma veins, extra chimneys with smoke, pillow lava, glowing cracks, ash) and layered far
// backgrounds (deep ridges with spires and arches, distant volcanoes, shallow kelp and coral silhouettes).
// Scenery only: nothing here hurts, nothing adds HUD. Own seeded rng, so world and creature sequences never shift.
const SY=api.SY,WW=api.WW,WH=api.WH,OL=api.OL,FB=api.FB,S=api.S,isFloor=api.isFloor,meters=api.meters,yAt=api.yAt,mixA=api.mixA,hsl=api.hsl,hash=api.hash,clamp=api.clamp,ss=api.ss,shadow=api.shadow;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const wR=rng(30303),wr=(a,b)=>a+wR()*(b-a),wpk=a=>a[Math.floor(wR()*a.length)];
let ctx=api.ctx,W=api.W,H=api.H,camX=0,camY=0,T=0,oy=0;
const sync=()=>{ctx=api.ctx;W=api.W;H=api.H;const c=api.cam();camX=c.x;camY=c.y;T=api.T;oy=-camY};
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const fl=x=>FB[x<0?0:x>=WW?WW-1:x|0];
const lo=(a,x)=>{let l=0,h=a.length;while(l<h){const m=(l+h)>>1;if(a[m].x<x)l=m+1;else h=m}return l};

// ---------- e794 layout facts (copied constants; the main script keeps them private) ----------
const VOLCS=[{x:4500,t:2250,r:300},{x:5060,t:2430,r:250},{x:11000,t:2150,r:290},{x:2280,t:3520,r:230}];
const LAKES=[[4790,4850],[5220,5340],[10700,10810],[11220,11380],[2470,2540]];
const SMOKERS=[3950,4100,5280,5400,10560,10640,11480,2140,2420];
const inLake=x=>LAKES.some(([a,b])=>x>=a-4&&x<b+4);
const coneTop=x=>Math.min(...VOLCS.map(v=>v.t+Math.abs(x-v.x)*1.3));
// places to keep clear: [x0,x1,bigOnly]. Clams, chests and the shop stay fully readable; wrecks and ruins only lose big plants.
const RES=[[0,212,0],[8395,8450,0]];
// clam spots (e794 and the current fix pass); clams draw over plants anyway, this just keeps a little space around them
for(const x of [6707,6970,7188,7366,9191,9434,9813,9976,7818,8932,5569,14527,3245,4162,4893,6048,7056,7734,9856,12554,2200,4700,6300,9300,12600])RES.push([x-6,x+26,0]);
for(const x of [9540,9600,6930,7360,6220,7740,2650])RES.push([x-6,x+14,0]);
for(const [a,b] of LAKES)RES.push([a-8,b+8,0]);for(const x of SMOKERS)RES.push([x-7,x+9,0]);
for(const [a,b] of [[5625,6090],[5735,5925],[6175,6430],[6895,6945],[7325,7365],[7695,7735],[9480,9700],[2595,2790],[3245,3590]])RES.push([a,b,1]);
const blocked=(x,w,big)=>{for(const r of RES)if((big||!r[2])&&x+w+2>r[0]&&x-2<r[1])return true;return false};

// ---------- sprite maker (holes inside a shape stay see-through) ----------
const MC=new Map(),Mx=(a,b,t)=>{const k=a+b+t;let v=MC.get(k);if(!v){v=mixA(a,b,t);MC.set(k,v)}return v};
function wSpr(rows,pal){const h=rows.length,w=Math.max(...rows.map(r=>r.length)),W2=w+2,H2=h+2;
  const at=(x,y)=>{const r=rows[y];return r&&x>=0&&x<r.length&&pal[r[x]]?r[x]:null};
  const ext=new Uint8Array(W2*H2),st=[0];ext[0]=1;
  while(st.length){const i=st.pop(),x=i%W2,y=(i/W2)|0;for(let d=0;d<4;d++){const nx=x+(d===0?1:d===1?-1:0),ny=y+(d===2?1:d===3?-1:0);if(nx<0||ny<0||nx>=W2||ny>=H2)continue;const j=ny*W2+nx;if(ext[j]||at(nx-1,ny-1))continue;ext[j]=1;st.push(j)}}
  const c=mkC(W2,H2),g=c.getContext('2d');
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=at(x,y);if(!ch)continue;let col=pal[ch];
    if(!at(x,y-1))col=Mx(col,'#ffffff',.22);else if(!at(x,y+1))col=Mx(col,'#000000',.3);g.fillStyle=col;g.fillRect(x+1,y+1,1,1)}
  g.fillStyle=OL;for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++)if(!at(x,y)&&ext[(y+1)*W2+x+1]&&(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)))g.fillRect(x+1,y+1,1,1);
  c.cx=c.width>>1;return c}
const crop=(c,t,b)=>{const o=mkC(c.width,c.height-t-b);o.getContext('2d').drawImage(c,0,-t);o.cx=c.cx;return o};
const grid=(w,h)=>{const g=[];for(let y=0;y<h;y++)g.push(new Array(w).fill('.'));return g};
const rows=g=>g.map(r=>r.join(''));
const put=(g,x,y,ch)=>{x=Math.round(x);y=Math.round(y);if(y>=0&&y<g.length&&x>=0&&x<g[0].length)g[y][x]=ch};
const line=(g,x0,y0,x1,y1,ch,t=1)=>{const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)*1.5));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let k=0;k<t;k++)put(g,x+k,y,ch)}};
// glow points: pixel positions of given chars (outline offset 1)
function gp(rw,chs){const o=[];rw.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(chs.includes(r[x]))o.push(x+1,y+1)});return o}
function glowPts(pts,sx,sy,col,a){if(a<=0)return;ctx.globalAlpha=a>1?1:a;ctx.fillStyle=col;sx=Math.round(sx);sy=Math.round(sy);for(let i=0;i<pts.length;i+=2)ctx.fillRect(sx+pts[i],sy+pts[i+1],1,1);ctx.globalAlpha=1}

// colours: many hues for corals, sponges and anemones
const HS={pink:[330,.75],purple:[278,.62],orange:[22,.85],yellow:[48,.85],teal:[172,.62],blue:[208,.72],red:[356,.72],green:[118,.5],magenta:[305,.68],lime:[78,.62],tan:[34,.4],brown:[16,.38],mustard:[42,.68],grey:[210,.08],azure:[195,.78],rose:[345,.5]};
const PC={};
const pal=n=>PC[n]||(PC[n]=(([h,s])=>({a:hsl(h,s,.58),b:hsl(h,s*.9,.4),c:hsl(h,Math.min(1,s+.1),.74),d:hsl(h,s*.55,.9),e:hsl(h,s*.35,.8),k:hsl(h,s*.5,.18),t:hsl(h,s,.66)}))(HS[n]));
const SC=new Map(),cached=(key,mk)=>{let c=SC.get(key);if(!c){c=mk();SC.set(key,c)}return c};
const q3=v=>Math.max(3,Math.round(v));

// ---------- shape generators (grids of palette letters) ----------
function gBrain(w){const h=Math.max(3,Math.round(w*.55)),g=grid(w,h),cx=(w-1)/2,sd=wr(0,9),sd2=wr(0,9);
  for(let y=0;y<h;y++){const t=(h-y)/h,hw=(w/2)*Math.sqrt(Math.max(0,1-t*t*.9));for(let x=0;x<w;x++){if(Math.abs(x-cx)>hw)continue;
    const v=Math.sin(x*1.05+2.1*Math.sin(y*.8+sd)+sd2),gr=w>6&&Math.abs(v)<.32;g[y][x]=y===h-1||gr?'b':v>.75?'c':'a'}}
  return g}
function gBranch(w,h,thick,spread,depth,joint){const g=grid(w,h);
  const br=(x,y,a,len,d)=>{const x1=x+Math.cos(a)*len,y1=y-Math.sin(a)*len;line(g,x,y,x1,y1,'a',d>=depth-1?thick:1);
    if(d<=0||len<2.2){put(g,x1,y1,'d');if(thick>1){put(g,x1+1,y1,'d');put(g,x1-1,y1,'d')}return}
    const n=wR()<.3?3:2;for(let k=0;k<n;k++)br(x1,y1,a+(k-(n-1)/2)*spread+wr(-.2,.2),len*wr(.62,.8),d-1)};
  br(w/2-.5,h-1,Math.PI/2+wr(-.12,.12),h*.36,depth);
  if(joint)for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y][x]==='a'&&y%3===0)g[y][x]='c';
  return g}
function gTable(w){const h=Math.max(6,Math.round(w*.42)),g=grid(w,h),cx=Math.floor(w/2);
  for(let y=3;y<h;y++){const sw=y>h-3?4:2;for(let k=0;k<sw;k++)put(g,cx-(sw>>1)+k,y,'b')}
  for(let x=0;x<w;x++){const e=Math.min(x,w-1-x);if(e>=2&&wR()<.35)g[0][x]='d';if(e>=1)g[1][x]=x%3===1?'d':'c';g[2][x]='a';if(e>=1)g[3][x]='b'}
  if(w>22){const w2=Math.round(w*.4),x0=Math.round(wr(2,w-w2-2));for(let x=x0;x<x0+w2;x++){g[4][x]='a';g[5][x]='b'}put(g,x0+(w2>>1),6,'b')}
  return g}
function gPillar(w,h){const g=grid(w,h),n=Math.max(1,Math.round(w/5)),cw=3;
  for(let i=0;i<n;i++){const x0=n===1?((w-cw)>>1):Math.round(1+i*(w-2-cw)/(n-1)),top=Math.round(h*(1-wr(.5,1)));
    for(let y=top;y<h;y++)for(let k=0;k<cw;k++)g[y][x0+k]=y===top&&k!==1?'.':(y+k)%3===0?'c':'a';
    for(let y=top+1;y<h-1;y++){if(wR()<.45)put(g,x0-1,y,'d');if(wR()<.45)put(g,x0+cw,y,'d')}put(g,x0+1,top-1,'d')}
  return g}
function gMush(w){const g=grid(w,3);for(let x=2;x<w-2;x++)g[0][x]='c';for(let x=0;x<w;x++)g[1][x]=x%2?'b':'a';for(let x=1;x<w-1;x++)g[2][x]='b';return g}
function gFire(w,h){const g=grid(w,h),n=Math.max(1,Math.round(w/5));
  for(let i=0;i<n;i++){const cxi=n===1?w/2:2+i*(w-4)/(n-1),top=Math.round(h*(1-wr(.55,1)));
    for(let y=top;y<h;y++){const bw=1+Math.round(1.4+Math.sin(y*.7+i)*.8+(y-top)/(h-top+1));for(let x=Math.round(cxi-bw/2);x<=Math.round(cxi+bw/2);x++)put(g,x,y,y<top+2?'d':(x+y)%4===0?'c':'a')}}
  return g}
function gFan(w,h){const g=grid(w,h),cx=(w-1)/2,base=h-1,fh=h-1,mv=wr(.26,.36);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=x-cx,dy=base-y,r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
    if(r<4.2){if(Math.abs(dx)<1)g[y][x]='b';continue}if(a<.3||a>Math.PI-.3)continue;
    const rm=Math.min(fh*(.8+.2*Math.sin(a)),(w/2-.3)/Math.max(.05,Math.abs(Math.cos(a))));if(r>rm)continue;
    const main=Math.abs(a-Math.round(a/mv)*mv)*r<.55;g[y][x]=r>rm-1.1||main?'b':(r%4<1||(a*r)%4.2<1)?'a':'.'}
  return g}
function gWhip(w,h){const g=grid(w,h),n=Math.max(2,Math.round(w/3));
  for(let i=0;i<n;i++){const x0=w/2+wr(-1,1),a=Math.PI/2+(i/(n-1)-.5)*.7+wr(-.1,.1),len=h*wr(.6,1),bend=wr(-.25,.25);let x=x0,y=h-1;
    for(let k=0;k<len;k++){const aa=a+bend*k/len;x+=Math.cos(aa);y-=Math.sin(aa);put(g,x,y,k>len-3?'d':'a')}}
  return g}
function gSoft(w,h){const g=grid(w,h);
  const blob=(bx,by,r)=>{for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)if(x*x+y*y<=r*r+.5)put(g,bx+x,by+y,(x*3+y)%4===0?'d':'a')};
  const br=(x,y,a,len,d)=>{const x1=x+Math.cos(a)*len,y1=y-Math.sin(a)*len;line(g,x,y,x1,y1,'e',d>1?2:1);
    if(d<=0){blob(x1,y1,wr(1.3,2.6));return}for(const s of [-1,1])br(x1,y1,a+s*wr(.35,.75),len*.72,d-1);if(wR()<.5)blob(x1,y1,1.2)};
  br(w/2-.5,h-1,Math.PI/2,h*.34,h>14?3:2);return g}
function gTubes(w,h){const g=grid(w,h),n=Math.max(2,Math.round(w/4));
  for(let i=0;i<n;i++){const tw=wR()<.5?3:4,x0=Math.round(wr(0,w-tw)),top=Math.round(h*(1-wr(.45,1)));
    for(let y=top;y<h;y++)for(let k=0;k<tw;k++){const inner=k>0&&k<tw-1;g[y][x0+k]=y===top?(inner?'k':'a'):y===top+1&&inner?'k':(y+k*2)%5===0?'c':'a'}}
  return g}
function gBarrel(w){const h=Math.round(w*.85),g=grid(w,h);
  for(let y=0;y<h;y++){const t=y/(h-1),hw=(w/2)*(1-.3*t)-(y===0?1:0);for(let x=0;x<w;x++){const d=Math.abs(x-(w-1)/2);if(d>hw)continue;
    let ch=y<=1&&d<hw-1.5?'k':Math.round(x-(w-1)/2)%3===0?'b':'a';if(y%4===2&&ch==='a'&&wR()<.35)ch='c';g[y][x]=ch}}
  return g}
function gVase(w,h){const g=grid(w,h);for(let y=0;y<h;y++){const t=1-y/(h-1),hw=Math.max(1,(w/2)*(.25+.75*Math.pow(t,.7)));
  for(let x=0;x<w;x++){const d=Math.abs(x-(w-1)/2);if(d>hw)continue;g[y][x]=y<=1&&d<hw-1.2?'k':d>hw-1.2?'b':(y%3===0?'c':'a')}}return g}
function gLettuce(w,h){const g=grid(w,h);
  const el=(cx,cy,rx,ry)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry,r=dx*dx+dy*dy+.18*Math.sin(x*1.9+y*1.3);if(r<1)g[y][x]=(x*3+y*2)%7===0?'c':'a'}};
  el(w/2,h*.75,w*.3,h*.3);for(let i=0;i<3;i++)el(wr(w*.25,w*.75),wr(h*.25,h*.6),wr(w*.2,w*.45),wr(h*.25,h*.45));return g}
function gCups(w,h){const g=grid(w,h),n=Math.max(2,Math.round(w/3));
  for(let i=0;i<n;i++){const x=Math.round(wr(2,w-3)),top=Math.round(wr(1,h*.55));for(let y=top+1;y<h;y++)g[y][x]='e';
    for(let k=-1;k<=1;k++)put(g,x+k,top,k?'a':'c');if(wR()<.5){put(g,x-2,top,'a');put(g,x+2,top,'a')}}
  return g}
function gBubbles(w,h){const g=grid(w,h);for(let i=0;i<Math.max(3,Math.round(w*h/14));i++){const r=wr(1,2.4),bx=wr(r,w-r-1),by=wr(Math.max(r,h*.35),h-r-1);
  for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)if(x*x+y*y<=r*r+.3)put(g,bx+x,by+y,x<0&&y<0&&x*x+y*y<=1.5?'d':'a')}return g}
function gRockweed(h){const w=Math.round(h*.8),g=grid(w,h);
  const br=(x,y,a,len,d)=>{const x1=x+Math.cos(a)*len,y1=y-Math.sin(a)*len;line(g,x,y,x1,y1,'b',d>=2?2:1);
    if(d<3&&wR()<.7){put(g,(x+x1)/2-1,(y+y1)/2,'g');put(g,(x+x1)/2+1,(y+y1)/2,'g')}if(d<=0)return;for(const s of [-1,1])br(x1,y1,a+s*wr(.22,.5),len*.74,d-1)};
  br(w/2,h-1,Math.PI/2,h*.36,3);return g}

// ---------- kelps: tiled stems drawn in bands that sway ----------
function tile(rw,p){const P=rw.length,c=wSpr(rw.concat(rw,rw),p);return crop(c,1+P,c.height-(1+2*P))}
const KP=[{s:'#4a2e14',b:'#8a5a2a',g:'#d0a040',r:'#3a2410',c:'#b98a4a',G:'#f0d080'},{s:'#3e3e16',b:'#7a7a2a',g:'#b8b44a',r:'#2e2e10',c:'#a0a04a',G:'#e6e08a'},
  {s:'#5e420e',b:'#c38c26',g:'#f0c860',r:'#4a3210',c:'#e0b050',G:'#fff0a0'},{s:'#4e1a16',b:'#9a3a2a',g:'#d8784a',r:'#3a1410',c:'#c0604a',G:'#ffb090'},
  {s:'#2e4216',b:'#587a2a',g:'#a0b840',r:'#24320e',c:'#80a040',G:'#d8f080'},{s:'#5a3010',b:'#b0661a',g:'#e8a040',r:'#40220c',c:'#d08a3a',G:'#ffd890'}];
const KR={
  giant:{hold:["....rsr....","..rrrrrrr..",".rr.r.r.rr."],tile:[".....s...bb",".....s..bbb",".....s.bbb.",".....sbbb..",".....sgg...",".....sgg...","bb...s.....","bbb..s.....",".bbb.s.....","..bbbs.....","...ggs.....","...ggs....."],
    cap:["..b.....b..",".bb..b..bb.","..bb.b.bb..","...bbbbb...","....bsb....",".....s.....",".....s....."],col:5},
  bull:{hold:[".rssr.","rrrrrr","r.rr.r"],tile:[".sc.",".sc.",".sc."],
    cap:["...ggg...........","..gGGgg..........","..gGgggbbbbbbbb..","...gggbbbbbbbbbbb","...sc.bbbb.bbbbb.","...sc.bbb...bbb..","...sc..bb....bb..","...sc...b.....b..","...sc............"],col:3},
  boa:{hold:["..rssr...",".rr.r.rr."],tile:[".bbssbb..","...ss....","..bssb...",".bbssbb..","...ss.g..","..bss.b.."],
    cap:["...s.....","...ss....","..bss....","...ssb...",".bbssbb..","...ss...."],col:3},
  sugar:{hold:["...rsr...","..r.r.r.."],stem:["....s....","....s....","....s...."],base:["..bbbbb..","..bbbbb..","...bbb...","...bbb...","....b....","....s...."],
    tile:[".bbbbbbb.","..bbbcbbb","..bbbbbbb",".bbbcbbb.","bbbbbbb..","bbcbbbb.."],
    cap:["....b....","...bb....","..bbbb...",".bbbbbb..",".bbbbbbb.",".bbbbbbb."],col:4}};
const KM={};
for(const k in KR){const d=KR[k];KM[k]=KP.map(p=>{const fix=c=>{c.cx=d.col+1;return c};
  return{hold:fix(crop(wSpr(d.hold,p),1,0)),tile:fix(tile(d.tile,p)),stem:d.stem?fix(tile(d.stem,p)):null,base:d.base?fix(crop(wSpr(d.base,p),1,1)):null,cap:fix(crop(wSpr(d.cap,p),0,1))}})}
function stack(parts,x,yb,ph,amp,sp){let i=0;const tt=T*sp+ph,big=amp?(.25/amp-1)/.045:1e9;
  for(let q=0;q<parts.length;q++){const p=parts[q],c=p[0],len=p[1],P=c.height,cw=c.width,cx=c.cx;
    for(let j=0;j<len;){let h=Math.min(i<big?6:3,len-j);if(p[2])h=Math.min(h,P-(j%P));const y=yb-i-h,i0=i,sy=p[2]?P-(j%P)-h:P-j-h;i+=h;j+=h;if(y>H)continue;if(y<-10)return;
      const off=amp?Math.round(Math.sin(tt+i0*.045)*i0*amp):0;ctx.drawImage(c,0,sy,cw,h,x-cx+off,y,cw,h)}}}

// ---------- reactive life: frame sets (anemones, feather dusters, sea pens, Christmas tree worms) ----------
function gAnem(bw,bh,L,n,r,sw){const w=bw+2*L+2,h=bh+L+2,g=grid(w,h),cx=(w-1)/2,top=h-bh;
  for(let y=top;y<h;y++){const hw=bw/2-(y===h-1?1:0);for(let x=0;x<w;x++)if(Math.abs(x-cx)<=hw)g[y][x]=(Math.round(x-cx)%2===0&&y>top)?'b':'a'}
  for(let x=0;x<w;x++)if(Math.abs(x-cx)<=bw/2-1)g[top][x]='c';
  if(r<=0){for(let x=0;x<w;x++){if(Math.abs(x-cx)<=bw/2-1)g[top-1][x]='a';if(Math.abs(x-cx)<=bw/2-2)g[top-2][x]='c'}return g}
  for(let i=0;i<n;i++){const f=i/(n-1)-.5,a=Math.PI/2-f*2.1,len=Math.max(1,Math.round(L*r*(.75+.25*Math.cos(i*2.3)))),x0=cx+f*(bw-1);
    for(let k=1;k<=len;k++){const bb=a+sw*.07*k;put(g,x0+Math.cos(bb)*k,top-Math.sin(bb)*k,k===len?'d':'t')}}
  return g}
function anemSet(bw,bh,L,n,p){const f=[];for(const r of [0,.34,.67,1])for(const sw of [-1,0,1])f.push(wSpr(rows(gAnem(bw,bh,L,n,r,sw)),p));return f}
function gDuster(th,R,r,sw){const w=2*R+4,h=th+R+1,g=grid(w,h),cx=R+1,top=h-th;
  for(let y=top;y<h;y++){g[y][cx]='k';g[y][cx+1]='k'}
  if(r>0)for(let i=0;i<9;i++){const a=Math.PI*(.1+.8*i/8)+sw*.15,len=Math.round(R*r);for(let k=1;k<=len;k++)put(g,cx+.5+Math.cos(a)*k,top-Math.sin(a)*k,k===len?'d':k%2?'a':'c')}
  else{g[top][cx]='c';g[top][cx+1]='c'}
  return g}
function gPen(h,sw,r){const w=9,g=grid(w,h),hh=Math.round(h*r);
  for(let y=h-hh;y<h;y++){const t=(y-(h-hh))/hh,x=4+Math.round(sw*(1-t)*1.4);if(t>.8){g[y][x]='k';continue}g[y][x]='a';
    const lw=Math.round(1+2.2*Math.sin(Math.min(1,t/.8)*Math.PI));if(y%2===0)for(let k=1;k<=lw;k++){put(g,x-k,y,k===lw?'d':'b');put(g,x+k,y,k===lw?'d':'b')}}
  return g}
const wormR=[".a...a.","aba.aba",".a...a.","aba.aba","aaa.aaa"];
const ANEM={beadlet:[{a:'#a01c2c',b:'#7a1020',c:'#e8506a',t:'#e0405a',d:'#ff9ab0'},{a:'#5a7a2a',b:'#3e5a1a',c:'#9ac850',t:'#8ac040',d:'#d8f090'},{a:'#8a4a1a',b:'#6a3410',c:'#e09050',t:'#d07a3a',d:'#ffc890'}],
  green:[{a:'#2f6a4a',b:'#1f4a34',c:'#6fe0a0',t:'#4fd88a',d:'#c8ffe0'},{a:'#2a5a6a',b:'#1a3e4a',c:'#7fe8d8',t:'#3fd0c0',d:'#d0fff8'}],
  snake:[{a:'#6a7a5a',b:'#4a5a3a',c:'#b0d090',t:'#9ad08a',d:'#d050d8'},{a:'#7a6a8a',b:'#5a4a6a',c:'#c0b0e0',t:'#b8a0e8',d:'#ff6fd0'},{a:'#8a7a50',b:'#6a5a34',c:'#e0d090',t:'#e8d9a0',d:'#ff5fa0'}],
  plumose:[{a:'#e9e4d8',b:'#c9c0b0',c:'#ffffff',t:'#f4f0ea',d:'#ffffff'},{a:'#e0843a',b:'#b0602a',c:'#ffc080',t:'#ffb36b',d:'#ffe0c0'}]};
const anemSets={};for(const sp in ANEM)anemSets[sp]=ANEM[sp].map((p,i)=>sp==='plumose'?anemSet(6,7,5,11,p):anemSet(i%2?7:6,4,sp==='snake'?7:5,9,p));
const dusterSets=[['#8a1a3a','#ffffff','#ff9ab0'],['#6a2a9a','#e0c0ff','#ffffff'],['#e0701a','#fff0d0','#ffffff'],['#e8c020','#7a3a10','#fff6c0'],['#1a6a9a','#ffffff','#9fe8ff']].map(([a,c,d])=>{
  const p={a,c,d,k:'#b8a68a'},f=[];for(const [r,sw] of [[1,-1],[1,1],[.5,0],[0,0]])f.push(wSpr(rows(gDuster(8,5,r,sw)),p));return f});
const penSets=[['#ff8a3a','#c95a1a','#fff0a0'],['#ff6fae','#c0407a','#ffe0f0'],['#f4ecd8','#c8bca0','#c8fff0'],['#b07ad6','#7a4aa8','#f0d8ff']].map(([a,b,d])=>{
  const p={a,b,d,k:'#8a6a4a'},f=[];for(const [sw,r] of [[-1,1],[0,1],[1,1],[0,.55]])f.push(wSpr(rows(gPen(21,sw,r)),p));return f});
const worms=['#2f8ae8','#ffd23f','#ff7a1f','#ff3b5c','#ffffff','#b07aff','#4fe08a'].map(a=>wSpr(wormR,{a,b:Mx(a,'#000000',.35)}));

// ---------- shallow placement ----------
const LS=[[],[],[]];
function fit(x,w,big,thin){const x1=x+w-1,m=x+(w>>1);if(x<4||x1>=WW-40||!isFloor(m)||fl(m)<SY+6)return 0;if(blocked(x,w,big))return 0;if(thin)return FB[m]+1;
  if(!isFloor(x)||!isFloor(x1))return 0;const a=FB[x],b=FB[x1],c=FB[m];if(Math.abs(a-b)>3+w*.45)return 0;return Math.max(a,b,c)}
function add(x,s,amp,sp2,thin){const w=s.width,h=s.height,big=w>16||h>18,by=fit(x,w,big,thin);if(!by)return null;
  const it={x,w,h,by,s,t:amp?1:0,amp,spd:sp2||1.3,ph:wR()*6.28,r:1,cd:0};if(amp)it.parts=[[s,h,0]];LS[h>=20||w>=24?0:1].push(it);return it}
function addF(x,f,t,thin){const s=f[f.length-1],w=s.width,h=s.height,by=fit(x,w,w>16,thin);if(!by)return null;const it={x,w,h,by,f,t,ph:wR()*6.28,r:1,cd:0};LS[2].push(it);return it}
const sz=(a,b)=>q3(wr(a,b));
// room above the floor before the surface or the ice
const room=x=>{let y=FB[x]-2;while(y>SY+12&&!S(x,y))y-=2;return FB[x]-y-6};
const MK={
  brain:(x,a,b,cols)=>{const w=sz(a,b),c=wpk(cols);add(x,cached('br'+w+c,()=>wSpr(rows(gBrain(w)),pal(c))))},
  stag:(x,a,b,cols)=>{const h=sz(a,b),c=wpk(cols),w=Math.round(h*1.1);add(x,cached('st'+h+c,()=>wSpr(rows(gBranch(w,h,1,.5,4)),pal(c))),0,0,1)},
  elk:(x,a,b,cols)=>{const h=sz(a,b),c=wpk(cols),w=Math.round(h*1.5);add(x,cached('el'+h+c,()=>wSpr(rows(gBranch(w,h,2,.85,3)),pal(c))))},
  table:(x,a,b,cols)=>{const w=sz(a,b),c=wpk(cols);add(x,cached('tb'+w+c,()=>wSpr(rows(gTable(w)),pal(c))),0,0,1)},
  pillar:(x,a,b,cols)=>{const h=sz(a,b),c=wpk(cols),w=Math.round(Math.max(5,h*.6));add(x,cached('pl'+h+c,()=>wSpr(rows(gPillar(w,h)),pal(c))))},
  mush:(x,cols)=>{const w=sz(5,11),c=wpk(cols);add(x,cached('mu'+w+c,()=>wSpr(rows(gMush(w)),pal(c))))},
  fire:(x,a,b)=>{const h=sz(a,b),c=wpk(['mustard','mustard','orange','yellow']),w=Math.round(Math.max(4,h*.8));add(x,cached('fi'+h+c,()=>wSpr(rows(gFire(w,h)),Object.assign({},pal(c),{d:'#fffbe8'}))))},
  fan:(x,a,b,cols)=>{const w=sz(a,b),c=wpk(cols),h=Math.round(w*wr(.7,.9));add(x,cached('fa'+w+c+h,()=>wSpr(rows(gFan(w,h)),pal(c))),.012,1,1)},
  whip:(x,a,b,cols)=>{const h=sz(a,b),c=wpk(cols),w=Math.round(Math.max(5,h*.4));add(x,cached('wh'+h+c,()=>wSpr(rows(gWhip(w,h)),pal(c))),.04,1.5,1)},
  soft:(x,a,b,cols)=>{const h=sz(a,b),c=wpk(cols),w=Math.round(h*.9);add(x,cached('so'+h+c,()=>wSpr(rows(gSoft(w,h)),pal(c))),.012,1.2,1)},
  tubes:(x,a,b,cols)=>{const h=sz(a,b),c=wpk(cols),w=Math.round(Math.max(6,h*.75));add(x,cached('tu'+h+c,()=>wSpr(rows(gTubes(w,h)),pal(c))))},
  barrel:(x,a,b,cols)=>{const w=sz(a,b),c=wpk(cols);add(x,cached('ba'+w+c,()=>wSpr(rows(gBarrel(w)),pal(c))))},
  vase:(x,a,b,cols)=>{const h=sz(a,b),c=wpk(cols),w=Math.round(Math.max(5,h*.6));add(x,cached('va'+h+c,()=>wSpr(rows(gVase(w,h)),pal(c))))},
  lettuce:x=>{const w=sz(6,15),h=sz(5,11),c=wpk(['lime','green','lime']);add(x,cached('le'+w+h+c,()=>wSpr(rows(gLettuce(w,h)),pal(c))),.05,1.6)},
  coralline:x=>{const h=sz(5,12),c=wpk(['rose','pink','red','magenta']);add(x,cached('co'+h+c,()=>wSpr(rows(gBranch(h,h,1,.55,3,1)),pal(c))),.03,1.4,1)},
  cups:x=>{const w=sz(5,10),h=sz(5,9);add(x,cached('cu'+w+h,()=>wSpr(rows(gCups(w,h)),{a:'#9fe08a',c:'#e0ffd0',e:'#c8e8b0'})))},
  bubbles:x=>{const w=sz(5,12),h=sz(4,8),c=wR()<.5;add(x,cached('bu'+w+h+c,()=>wSpr(rows(gBubbles(w,h)),c?{a:'#3fae6a',d:'#e8fff0'}:{a:'#2f9a8a',d:'#e0fffa'})))},
  rockweed:x=>{const h=sz(9,19),p=wpk(KP);add(x,cached('rw'+h+p.b,()=>wSpr(rows(gRockweed(h)),p)),.06,1.5,1)},
  anem:(x,sp)=>addF(x,wpk(anemSets[sp]),'anem'),
  duster:x=>addF(x,wpk(dusterSets),'duster',1),
  pen:x=>addF(x,wpk(penSets),'pen',1),
  xmas:x=>{const w=sz(9,15),c=wpk(['tan','grey','brown','purple']);const s=cached('xh'+w+c,()=>wSpr(rows(gBrain(w)),pal(c)));const it=add(x,s);if(!it)return;
    it.t=2;const L=LS[it.h>=20||it.w>=24?0:1];L.splice(L.indexOf(it),1);LS[2].push(it);it.ws=[];const n=w>12?3:2;for(let k=0;k<n;k++)it.ws.push([Math.round(1+(k+.5)*(w-8)/n),wpk(worms)])},
  kelp:(x,type,hh)=>{if(!isFloor(x))return;const avail=room(x);if(avail<26)return;const m=KM[type][Math.floor(wR()*KP.length)];
    let h=Math.min(avail,Math.round(hh));const parts=[[m.hold,m.hold.height,0]];
    if(type==='sugar'){const st=3*Math.round(wr(2,4));const bl=Math.max(9,h-st-m.cap.height-m.hold.height-m.base.height);parts.push([m.stem,st,1],[m.base,m.base.height,0],[m.tile,bl,1],[m.cap,m.cap.height,0])}
    else parts.push([m.tile,Math.max(6,h-m.hold.height-m.cap.height),1],[m.cap,m.cap.height,0]);
    const tot=parts.reduce((a,p)=>a+p[1],0);if(tot>avail+2)return;const by=fit(x-6,12,false,1);if(!by)return;
    LS[0].push({x:x-6,w:12,h:tot,by,cxw:x,parts,t:1,kelp:1,amp:type==='sugar'?.07:type==='boa'?.06:.05,spd:type==='bull'?.9:1.1,ph:wR()*6.28,r:1,cd:0})}
};
const CL={reefA:['pink','purple','orange','yellow','teal','blue','red','green','magenta','lime'],brain:['pink','green','tan','orange','yellow','teal','purple','blue','brown'],
  stag:['purple','blue','yellow','pink','orange','tan','teal'],table:['blue','purple','teal','green','pink','tan'],pillar:['tan','yellow','orange','green','lime'],fan:['purple','orange','yellow','red','pink','magenta'],
  whip:['red','orange','yellow','purple','magenta'],soft:['pink','red','purple','orange','yellow','magenta','rose'],tube:['purple','yellow','orange','blue','pink','red','lime','azure'],barrel:['brown','orange','rose','tan'],vase:['pink','azure','purple','yellow','magenta']};
const nItems=()=>LS[0].length+LS[1].length+LS[2].length;
function run(x0,x1,s0,s1,table,cond){const tot=table.reduce((a,t)=>a+t[0],0);
  for(let x=x0;x<x1;x+=wr(s0,s1)){let k=Math.round(x);if(cond&&!cond(k))continue;let r=wR()*tot,fn=null;for(const t of table){r-=t[0];if(r<=0){fn=t[1];break}}if(!fn)continue;
    for(let a=0;a<3;a++){const n=nItems();fn(k);if(nItems()>n)break;k+=5}}}
const mAt=x=>meters(fl(x));
// beach shallows: rockweed, sea lettuce, little algae and beadlet anemones
run(214,745,9,19,[[4,MK.rockweed],[1.6,MK.lettuce],[1.4,MK.coralline],[1.4,x=>MK.anem(x,'beadlet')],[.9,MK.cups],[.8,MK.bubbles],[.7,x=>MK.brain(x,5,11,CL.brain)],[.6,x=>MK.mush(x,CL.reefA)],[.5,MK.duster]]);
// slopes: whips and fans in the sunlight, glowing sea pens in the twilight zone
const slope=(x0,x1)=>{run(x0,x1,12,30,[[3,MK.pen],[1,x=>MK.whip(x,10,24,CL.whip)]],x=>mAt(x)>=200&&mAt(x)<1000);
  run(x0,x1,14,30,[[2,x=>MK.whip(x,10,24,CL.whip)],[1.2,x=>MK.fan(x,10,22,CL.fan)],[1,x=>MK.tubes(x,7,16,CL.tube)],[1,MK.coralline]],x=>mAt(x)<200)};
slope(745,1000);slope(6080,6470);slope(7550,9120);slope(10140,10520);slope(14280,14470);
// coral reef: big coral heads of every shape and size behind the small reef decorations
// coral heads: clusters of big corals every so often
// Composed heads: one tall coral at the back, one wide one beside it, a few small ones in front, all in one colour family,
// then open sand before the next head. (It used to plant a wide coral every 6-12 px, which read as a solid wall.)
{const FAM=[['pink','magenta','purple'],['orange','yellow','red'],['teal','blue','green'],['purple','blue','pink'],['yellow','lime','teal'],['red','pink','orange']];let fi=0;
 const head=(x,big)=>{const f=FAM[fi++%FAM.length],s=wr(-1,1)<0?-1:1,z=big?1:.7,at=(d,fn)=>fn(Math.round(x+d*s)),q=(a,b)=>[Math.round(a*z),Math.round(b*z)];
  at(-4,k=>wpk([k=>MK.fan(k,...q(28,42),f),k=>MK.pillar(k,...q(26,40),f),k=>MK.elk(k,...q(24,34),f)])(k));
  at(20,k=>wpk([k=>MK.brain(k,...q(24,38),f),k=>MK.table(k,...q(28,42),f)])(k));
  at(-24,k=>wpk([k=>MK.tubes(k,...q(12,22),f),k=>MK.stag(k,...q(16,26),f),k=>MK.vase(k,...q(14,24),f)])(k));
  at(40,k=>wpk([k=>MK.soft(k,...q(12,20),f),k=>MK.mush(k,f),k=>MK.barrel(k,...q(12,20),f)])(k));if(big)at(6,k=>wpk([MK.duster,k=>MK.anem(k,'snake'),MK.coralline])(k))};
 for(let x=6500;x<7190;x+=wr(118,150))head(x,1);for(const x of[7712,7850,7985])head(x,0);
 run(6560,7190,70,120,[[1,x=>MK.whip(x,14,28,CL.whip)],[1,MK.bubbles],[1,MK.xmas],[.8,MK.coralline]])}
// kelp forest: giant, bull, feather boa and sugar kelp in six colours, with an understory
run(7190,7570,14,28,[[3,x=>MK.kelp(x,'giant',wr(120,400))],[2.5,x=>MK.kelp(x,'bull',400)],[2,x=>MK.kelp(x,'boa',wr(50,150))],[1.6,x=>MK.kelp(x,'sugar',wr(26,66))],[.8,MK.rockweed]]);
run(7190,7570,30,60,[[2,MK.coralline],[2,MK.lettuce],[1.6,x=>MK.anem(x,'green')],[1,MK.duster],[1.5,MK.rockweed],[.6,x=>MK.tubes(x,6,12,CL.tube)]]);
// pirate's cove
run(9120,10140,11,26,[[2,x=>MK.fan(x,10,28,CL.fan)],[2,x=>MK.whip(x,10,26,CL.whip)],[1.5,x=>MK.tubes(x,7,18,CL.tube)],[1.2,x=>MK.barrel(x,8,24,CL.barrel)],[1,x=>MK.vase(x,8,18,CL.vase)],[1.5,MK.coralline],
  [1,x=>MK.brain(x,6,16,CL.brain)],[1,x=>MK.soft(x,9,18,CL.soft)],[1,x=>MK.kelp(x,'giant',wr(80,220))],[.8,x=>MK.kelp(x,'boa',wr(50,110))],[.6,x=>MK.kelp(x,'bull',400)],[.7,MK.xmas],[.6,x=>MK.anem(x,'snake')],[.5,MK.duster]],x=>mAt(x)<200);
// frozen sea: cold kelps and fluffy anemones under the ice
run(14450,14565,10,22,[[2.5,x=>MK.kelp(x,'sugar',wr(26,70))],[1.2,x=>MK.kelp(x,'bull',400)],[1.6,x=>MK.anem(x,'plumose')],[1.2,MK.coralline],[.6,MK.rockweed]]);
for(const L of LS)L.sort((a,b)=>a.x-b.x);

// seagrass meadows: blades part as the squid swims through
const MEAD=[];let GX,GH,GP,GC,GL;{const xs=[],hs=[],ps=[],cs=[];
  const meadow=(x0,w)=>{const m={x0,x1:x0+w,i0:xs.length};for(let x=x0;x<x0+w;x+=wr(1.6,3.2)){const k=Math.round(x);if(!isFloor(k)||FB[k]>700||FB[k]<SY+8||blocked(k,2,false))continue;const e=Math.min(k-x0,x0+w-k)/w;
    xs.push(k);hs.push(Math.round(wr(5,10)+e*wr(6,14)));ps.push(wr(0,6.28));cs.push(Math.floor(wR()*5))}m.i1=xs.length;if(m.i1>m.i0)MEAD.push(m)};
  for(const [a,b,n] of [[300,720,5],[6480,7180,2],[9360,10080,4],[8250,8460,1]])for(let i=0;i<n;i++)meadow(Math.round(wr(a,b-50)),Math.round(wr(30,90)));
  MEAD.sort((a,b)=>a.x0-b.x0);GX=Int32Array.from(xs);GH=Uint8Array.from(hs);GP=Float32Array.from(ps);GC=Uint8Array.from(cs);GL=new Float32Array(xs.length)}
const GCOL=['#4fa83a','#6cc24a','#3d8f3a','#8fcf4a','#2f7a3a'];

// red mangroves at the water's edge: stilt roots in the shallows, leaves above the water
const MANG=(()=>{const x0=206,x1=300;let fy=0;for(let x=x0;x<x1;x++)fy=Math.max(fy,FB[x]);const w=x1-x0,h=fy+3,g=grid(w,h);
  for(const [tx,s] of [[228,1],[262,1.12]]){const lx=tx-x0,ct=Math.round(SY-17*s);
    for(let y=ct;y<SY+3;y++){g[y][lx]='t';g[y][lx+1]='T'}
    for(let k=0;k<8;k++){const ys=Math.round(SY-7+k),d=Math.round((k%2?1:-1)*(4+k*1.6)*s+wr(-1.5,1.5)),xe=Math.max(0,Math.min(w-1,lx+d)),ye=FB[xe+x0]+1,cxp=lx+d*.55,cyp=ys-5;
      const n=Math.ceil(Math.hypot(xe-lx,ye-ys)*2.2)+6;for(let i=0;i<=n;i++){const t=i/n,x=(1-t)*(1-t)*lx+2*(1-t)*t*cxp+t*t*xe,y=(1-t)*(1-t)*ys+2*(1-t)*t*cyp+t*t*ye;put(g,x,y,i%9===4?'T':'t')}}
    const rx=Math.round(13*s),ry=5,cy=ct-4;for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const q=(x/rx)**2+(y/ry)**2+.25*Math.sin(x*1.3+y*2.1);if(q<1)put(g,lx+x,cy+y,(x*5+y*3)%7===0?'L':y>ry*.4?'d':'l')}
    for(let k=0;k<5;k++){const px=lx+Math.round(wr(-rx+3,rx-3));for(let y=cy+ry-1;y<cy+ry+3;y++)put(g,px,y,'p')}}
  const c=wSpr(rows(g),{t:'#6a4a32',T:'#8a6a4a',l:'#2f7a3a',L:'#5fbf5a',d:'#1f5a2a',p:'#8fbf3a'});c.wx=x0-1;c.wy=-1;return c})();

// far background, shallow water: distant kelp and coral silhouettes in many tints
const FAR=[[],[]];{
  const tints=['#6a7a2a','#8a5a2a','#b08a2a','#8a3a3a','#3a7a4a','#c06080','#8a5ab0','#d0803a','#c0b040','#3aa0a0','#4a7ad0','#b04a5a'];
  const kelpS=[50,70,90,120,150,190].map(h=>{const g=grid(9,h);for(let y=0;y<h;y++){g[y][4]='a';if(y%8<3&&y>3){const s=(y>>3)%2?1:-1;for(let k=1;k<4;k++)put(g,4+s*k,y-k+1,'a')}}return wSpr(rows(g),{a:'#ffffff'})});
  const corS=[];for(let i=0;i<10;i++){const w=Math.round(wr(16,42));corS.push(wSpr(rows(i%3===0?gBrain(w):i%3===1?gBranch(w,Math.round(w*.7),2,.6,3):gFan(Math.round(w*.6),Math.round(w*.6))),{a:'#ffffff',b:'#ffffff',c:'#ffffff',d:'#ffffff'}))}
  const tc=new Map(),tint=(s,c)=>{let m=tc.get(s);if(!m){m={};tc.set(s,m)}return m[c]||(m[c]=(()=>{const o=shadow(s,Mx(c,'#123f6a',.35));o.cx=s.cx;return o})())};
  for(const [li,f] of [[0,.45],[1,.7]]){const arr=FAR[li];for(let u=0;u<WW*f+1200;u+=wr(10,34)){const wx=Math.round(clamp(u/f,0,WW-1));if(FB[wx]>900||FB[wx]<SY+10)continue;
    const kf=(wx>=7150&&wx<7620)||(wx>=9150&&wx<10150),cold=wx>14280,reef=(wx>=6440&&wx<7150)||(wx>=8150&&wx<8550)||wx<760;let s;
    if(kf)s=wR()<.75?wpk(kelpS):wpk(corS);else if(reef)s=wR()<.75?wpk(corS):wpk(kelpS.slice(0,3));else if(cold)s=wR()<.7?wpk(kelpS.slice(0,4)):null;else s=wR()<.4?wpk(corS):null;
    if(!s)continue;const tall=s.height>40;arr.push({x:u,s:tint(s,tall?wpk(tints.slice(0,5)):wpk(tints)),wx,sink:Math.round(wr(4,tall?24:12)),ph:wr(0,6.28),tall})}}}

// ---------- deep floor life ----------
const glassA=wSpr([".gGg.","gGgGg","GgGgG","gGgGg","GgGgG","gGgGg","GgGgG","gGgGg",".gGg.",".GgG.","..g..",".ggg."],{g:'#eaf6ff',G:'#a8cce4'});
const glassB=wSpr(["gGg","GgG","gGg","GgG","gGg",".g.","ggg"],{g:'#eaf6ff',G:'#a8cce4'});
const glassC=wSpr(["g.G.g..","gGgGg.g",".gGgGgG",".GgGgG.","..gGg..","..GgG..","...g...","..ggg.."],{g:'#dff2ff',G:'#9cc4e0'});
const bones=wSpr(["b...b.b.b.b.b..bbb.",".b.b.b.b.b.b.bbbbkb","bbbbbbbbbbbbbbbbbbb",".b.b.b.b.b.b.bbbbb.","b...b.b.b.b.b..bb.."],{b:'#ece4cc',k:'#222222'});
const vert=wSpr(["..bbb..",".bBbBb.","bbbbbbb",".bBbBb.","..bbb.."],{b:'#e8dec4',B:'#b8ac90'});
const rib=wSpr(["b.......b","b.......b",".b.....b.","..b...b..","...bbb..."],{b:'#ddd4b8'});
const matR=["..mmMmm.....",".rrRrrrmM...","rrRrrrrRrrr.","rrrrRrrrrRrr","rRrrrrRrrrrr"],mat=wSpr(matR,{r:'#3a3e4a',R:'#555b6a',m:'#e8fff8',M:'#8ff0ff'});
const mat2R=["mMm..mmMm.","rrrmrrrrrr","rRrrrRrrRr","rrrRrrrrrr"],mat2=wSpr(mat2R,{r:'#3e3a3a',R:'#5a5250',m:'#ffd27a',M:'#ff9a4a'});
const musR=[".mM.mmM..Mm.","mMMmMMmmMMMm","mmMwmMMmwMmm"],mus=wSpr(musR,{m:'#2a3a62',M:'#4a6aa8',w:'#f0e8d0'});
const musR2=["..mM.Mm..","mMMmMMmMm","mmMwmMMmw"],mus2=wSpr(musR2,{m:'#2a3a62',M:'#4a6aa8',w:'#f0e8d0'});
const pilR=["...dddd.....","..dDDDDd....",".dDdddDd.ddd.",".dddddddddDdd","dDDdddddDDddd","ddddlddddlddd"],pil=wSpr(pilR,{d:'#2c1e22',D:'#4c3234',l:'#ff6a1f'});
const pil2R=["..ddd..ddd..",".dDDDddDDDd.","dDdddldddDdd","ddddddddddld"],pil2=wSpr(pil2R,{d:'#2c1e22',D:'#4c3234',l:'#ff6a1f'});
const pil3R=[".....ddd.....","...ddDDDd....","..dDdddDDd...",".dDddlddddd..","dDddddddDDdd.","dddlddddddlddd"],pil3=wSpr(pil3R,{d:'#2c1e22',D:'#4c3234',l:'#ff6a1f'});
const LILYC=['#ffd24a','#ff7ab8','#b47aff','#ff9a4a','#f4f0e0','#6af0c8'];
const lily=LILYC.map(a=>[wSpr(["a.a.a.a.a",".a.a.a.a.","a.aaaaa.a",".aa.c.aa.","...ccc..."],{a,c:Mx(a,'#000000',.35)}),wSpr([".a.a.a.a.","a.a.a.a.a",".aaaaaaa.","..a.c.a..","...ccc..."],{a,c:Mx(a,'#000000',.35)})]);
const BRITC=['#ff8a4a','#ffd24a','#c88aff','#ff6a8a','#8ae0ff','#f0e0c8'];
const DD=[];
const volcAt=x=>VOLCS.some(v=>Math.abs(x-v.x)<v.r+70)||(x>10420&&x<11500);
const flat=(k,w,t)=>isFloor(k)&&isFloor(k+w)&&Math.abs(FB[k+w]-FB[k])<t;
for(let x=745;x<14300;x+=wr(12,30)){const k=Math.round(x);if(!flat(k,8,15)||FB[k]>=WH)continue;const m=meters(FB[k]);if(m<900)continue;if(blocked(k,12,false))continue;const q=wR();
  if(volcAt(k)){if(FB[k]>=coneTop(k)-1&&q<.55)continue;
    if(q<.4){const t=wR();DD.push(t<.4?{x:k,s:pil,g:gp(pilR,'l'),gc:'#ff8a2a'}:t<.75?{x:k,s:pil2,g:gp(pil2R,'l'),gc:'#ff8a2a'}:{x:k,s:pil3,g:gp(pil3R,'l'),gc:'#ff8a2a'})}
    else if(q<.58)DD.push({x:k,s:wR()<.6?mus:mus2});else if(q<.74)DD.push({x:k,s:mat2,g:gp(mat2R.slice(0,1),'mM'),gc:'#ffd27a'});else if(q<.84)DD.push({x:k,t:3,c:wpk(BRITC),p:wr(0,6)});continue}
  if(q<.16)DD.push({x:k,t:1,h:Math.round(wr(10,28)),v:Math.floor(wr(0,LILYC.length)),p:wr(0,6)});
  else if(q<.3)DD.push({x:k,t:3,c:wpk(BRITC),p:wr(0,6)});
  else if(q<.44)DD.push({x:k,s:wpk([glassA,glassB,glassC,glassA])});
  else if(q<.53)DD.push({x:k,s:mat,g:gp(matR,'mM'),gc:'#bffcff'});
  else if(q<.58)DD.push({x:k,s:wpk([bones,vert,rib,vert])});
  else if(q<.64&&m>1500)DD.push({x:k,s:mat2,g:gp(mat2R.slice(0,1),'mM'),gc:'#ffd27a'})}
for(const d of DD){let y=0;const w=d.s?d.s.width-2:6;for(let i=0;i<=w;i+=2)y=Math.max(y,fl(d.x+i));d.y=y}
for(const sx of SMOKERS)for(const d of [-13,11]){const k=sx+d+Math.round(wr(-2,2));if(isFloor(k)&&!inLake(k)){const s=wR()<.5?mus:mus2;let y=0;for(let i=0;i<s.width;i+=2)y=Math.max(y,fl(k+i));DD.push({x:k,s,y})}}
DD.sort((a,b)=>a.x-b.x);

// ---------- volcano rift: layered cones, magma veins, chimneys, cracks ----------
function chim(h,w){const rw=[];for(let y=0;y<h;y++){const ww=y<2?w-2:y>h-4?w+2:w-(wR()<.3?1:0);const l=Math.floor((w+2-ww)/2)+(y>1&&y<h-4&&wR()<.25?(wR()<.5?-1:1):0);let s='.'.repeat(Math.max(0,l));
    for(let i=0;i<ww;i++){const q=wR();s+=y<2?'k':y>h-3&&q<.25?'g':q<.16?'y':q<.3?'r':q<.62?'c':'C'}rw.push(s)}
  return{c:wSpr(rw,{k:'#141014',c:'#3e3438',C:'#5e5052',y:'#e8c048',r:'#b85a30',g:'#ff7a2a'}),g:gp(rw,'gk'),w:w+4,h:h+2}}
const CHIM=[];
for(const x0 of [4150,4205,4262,4650,4700,4930,5150,5470,5520,10470,10760,10880,11130,11170,11440,2050,2120,2200,2360,2610]){let x=Math.round(x0+wr(-6,6)),ok=0;
  for(let k=0;k<12&&!ok;k++){x+=k%2?k*5:-k*5;const w=8;ok=flat(x,w,12)&&!inLake(x)&&!inLake(x+w)&&!SMOKERS.some(s=>Math.abs(s-x)<16)&&!CHIM.some(c=>Math.abs(c.x-x)<14)&&fl(x)<coneTop(x)-2}
  if(!ok)continue;const h=Math.round(wr(22,50)),w=Math.round(wr(5,8)),ch=chim(h,w);let by=0;for(let i=1;i<=w+2;i++)by=Math.max(by,FB[x+i]);
  CHIM.push({x,by:by+1,h:ch.h,w:ch.w,c:ch.c,g:ch.g,mx:x+ch.w/2,my:by+1-ch.h+1,t:wr(0,3)});RES.push([x-4,x+ch.w+4,0])}
CHIM.sort((a,b)=>a.x-b.x);
const SMOKE=[];for(let i=0;i<220;i++)SMOKE.push({l:0,m:1,x:0,y:0,vx:0,vy:0,r:1});let smI=0;
// magma cracks wandering along the floor of each volcano
const CRACKS=[];for(const v of VOLCS)for(let k=0;k<(v.x===4500?9:6);k++){const side=k%2?1:-1;let x=v.x+side*Math.round(wr(30,v.r-30)),d=1;const pts=[];const len=Math.round(wr(30,100));
  for(let i=0;i<len;i++){x+=side;if(inLake(x))break;if(wR()<.25)d=clamp(d+(wR()<.5?-1:1),0,3);pts.push(x,d)}if(pts.length>8)CRACKS.push({x0:Math.min(pts[0],pts[pts.length-2]),x1:Math.max(pts[0],pts[pts.length-2]),pts})}
// cone rock: strata texture (under the darkness) and magma veins (glowing over it)
const CONES=VOLCS.map(v=>{const R=v.r+20,x0=v.x-R,w=R*2,y0=v.t-4;let ym=0;for(let x=x0;x<x0+w;x++)ym=Math.max(ym,Math.min(fl(x),WH-60));const h=Math.min(560,ym-y0+150);
  const a=mkC(w,h),b=mkC(w,h),ga=a.getContext('2d'),gb=b.getContext('2d'),ia=ga.createImageData(w,h),ib=gb.createImageData(w,h),A=ia.data,B=ib.data;
  const pt=(D,x,y,r,g,bl,al)=>{if(x<0||y<0||x>=w||y>=h)return;const i=(y*w+x)*4;D[i]=r;D[i+1]=g;D[i+2]=bl;D[i+3]=al};
  const inR=(x,y)=>{const wx=x+x0;return wx>=0&&wx<WW&&y+y0>=FB[wx]+2};const fade=wx=>clamp(1-(Math.abs(wx-v.x)-(v.r-70))/80,0,1);
  for(let x=0;x<w;x++){const wx=x+x0,f=fade(wx);if(f<=0)continue;for(let y=0;y<h;y++){if(!inR(x,y))continue;const dv=y+y0-FB[wx],fd=f*clamp(1-(dv-90)/60,0,1);if(fd<=0)break;const hh=hash(wx,y+y0);
    if(Math.sin(dv*.31+Math.sin(wx*.05)*2+(hh%7)*.08)>.88)pt(A,x,y,62,36,40,Math.round(210*fd));else if(hh%61===0)pt(A,x,y,86,50,52,Math.round(220*fd));else if(hh%173===0)pt(A,x,y,124,40,24,Math.round(210*fd))}}
  const nv=v.x===4500?11:7;for(let k=0;k<nv;k++){let x=v.x-x0+Math.round(wr(-8,8)),y=Math.round(wr(12,36));const dr=wr(-.7,.7),len=Math.round(wr(100,Math.min(380,h-40)));
    for(let i=0;i<len;i++){y++;x+=Math.round(dr+wr(-1,1));if(!inR(x,y)){x+=x+x0<v.x?1:-1;continue}const f=fade(x+x0),hot=1-i/len;if(y>=h)break;
      pt(B,x,y,255,Math.round(110+120*hot),Math.round(40*hot),Math.round(255*f*(.45+.55*hot)));pt(B,x+1,y,255,90,20,Math.round(120*f*hot));pt(A,x-1,y,120,30,16,Math.round(200*f));pt(A,x+2,y,120,30,16,Math.round(200*f));
      if(wR()<.02){let bx=x,by=y;const bd=wR()<.5?-1:1;for(let j=0;j<40;j++){by++;bx+=bd*(wR()<.6?1:0);if(!inR(bx,by)||by>=h)break;pt(B,bx,by,255,80,20,Math.round(200*f*hot))}}}}
  ga.putImageData(ia,0,0);gb.putImageData(ib,0,0);return{v,x0,y0,w,h,tex:a,glow:b}});

// ---------- far background, deep water ----------
const SF=new Float32Array(Math.ceil(WW/8));for(let i=0;i<SF.length;i++){let s=0,n=0;for(let k=-600;k<=600;k+=24){const x=clamp(i*8+k,0,WW-1);s+=Math.min(FB[x],4300);n++}SF[i]=s/n}
const TINTS=[[740,'#1c3a5a','#4a88b0'],[1900,'#2c2c72','#6a6ad8'],[3800,'#3a2030','#a05a5a'],[5300,'#1c5470','#4aa0c8'],[6450,'#1c5470','#4aa0c8'],[7550,'#1c5470','#4aa0c8'],[9100,'#2a3a66','#5a7ac8'],[10200,'#36306e','#8a72d0'],[11500,'#1c4c6a','#48a8c0'],[14300,'#1c4c6a','#48a8c0']];
function tintAt(x){let i=0;while(i<TINTS.length-1&&TINTS[i+1][0]<x)i++;const a=TINTS[i],b=TINTS[Math.min(i+1,TINTS.length-1)];const t=a===b?0:ss((x-b[0]+500)/500);return[mixA(a[1],b[1],t),mixA(a[2],b[2],t)]}
const deepF=()=>ss((meters(camY+H/2)-110)/260);
const volcF=()=>{const mx=camX+W/2,my=camY+H/2;let f=0;for(const v of VOLCS){if(Math.abs(my-v.t)>1100)continue;f=Math.max(f,ss(1-(Math.abs(mx-v.x)-v.r-40)/300))}return f};
const TOPS=new Int16Array(1200);
function ridge(f,fy,off,amp,col,rim,seed,spire,mx,my,dark){let any=false;const n=Math.ceil(W/2)+1;
  for(let j=0;j<n;j++){const x=j*2,wx=mx+(x-W/2)/f,i=clamp(wx/8|0,0,SF.length-1),q=mx*f+x-W/2;
    let h=.45+.24*Math.sin(q/37+seed)+.17*Math.sin(q/13.7+seed*2)+.08*Math.sin(q/5.3+seed*3);
    if(spire){const s=Math.sin(q/17+seed*5)*Math.sin(q/7.1+seed);if(s>.82)h+=(s-.82)*6}
    const top=clamp(Math.round(H/2+(SF[i]-my)*fy+off-amp*h),-2,H+2);TOPS[j]=top;if(top<H)any=true}
  if(!any)return;
  for(let pass=0;pass<2;pass++){ctx.fillStyle=pass?col:rim;ctx.beginPath();ctx.moveTo(0,H+2);for(let j=0;j<n;j++){const t=TOPS[j]+pass;ctx.lineTo(j*2,t);ctx.lineTo(j*2+2,t)}ctx.lineTo(W,H+2);ctx.closePath();ctx.fill()}
  if(dark){const ga=ctx.globalAlpha;ctx.fillStyle=dark;for(let j=0;j<n;j++){const top=TOPS[j];if(top>=H)continue;const x=j*2,q=mx*f+x-W/2,hq=hash(Math.round(q/2),7);
      if(hq%5===0)ctx.fillRect(x+(hq&1),top+3+hq%9,1,5+hq%13);if(hq%7===1)ctx.fillRect(x,top+14+hq%40,2,1)}
    ctx.fillStyle=rim;ctx.globalAlpha=ga*.6;for(let j=0;j<n;j++){const top=TOPS[j];if(top>=H)continue;const hq=hash(Math.round((mx*f+j*2-W/2)/2),7);if(hq%11===2)ctx.fillRect(j*2,top+9+hq%30,2,1)}ctx.globalAlpha=ga}}
function arches(f,fy,off,col,rim,mx,my){const base0=mx*f-W/2;for(let k=Math.floor(base0/520)-1;k<=Math.floor((base0+W)/520)+1;k++){if(hash(k,78)%3===0)continue;
    const aw=44+hash(k,79)%36,ah=46+hash(k,80)%40,ax=Math.round(k*520+hash(k,77)%260-base0);if(ax>W||ax+aw<0)continue;
    const wx=mx+(ax+aw/2-W/2)/f,base=Math.round(H/2+(SF[clamp(wx/8|0,0,SF.length-1)]-my)*fy+off);if(base-ah>H)continue;
    for(let c=0;c<aw;c++){const u=(c-aw/2)/(aw/2),top=Math.round(base-ah+u*u*10+Math.sin(c*.7+k)*1.5),leg=Math.abs(u)>.68,hole=leg?base:Math.round(base-ah*.62*Math.sqrt(Math.max(0,1-(u/.68)*(u/.68))));
      ctx.fillStyle=col;ctx.fillRect(ax+c,top,1,(leg?base+40:hole)-top);ctx.fillStyle=rim;ctx.fillRect(ax+c,top,1,1);if(!leg)ctx.fillRect(ax+c,hole-1,1,1)}}}
const FARCONES=[[3740,90,150],[4800,110,170],[5260,70,120],[10560,80,140],[11460,100,160],[1980,70,120],[2720,60,110]];
function cones(mx,my,vf,df){for(const [wx,ht,wd] of FARCONES){const sx=W/2+(wx-mx)*.29,i=clamp(wx/8|0,0,SF.length-1),base=H/2+(SF[i]-my)*.12-14,top=base-ht;if(sx+wd<0||sx-wd>W||top>H)continue;
    ctx.globalAlpha=df*vf;ctx.fillStyle='#3a1012';ctx.beginPath();ctx.moveTo(sx-wd,H+wd);ctx.lineTo(sx-8,top);ctx.lineTo(sx+8,top);ctx.lineTo(sx+wd,H+wd);ctx.fill();
    ctx.fillStyle='#ff6a1f';for(let k=0;k<3;k++){const lx=sx-6+k*6;for(let j=0;j<ht*.7;j+=2){const a=.8-j/ht;if(a<=0)break;ctx.globalAlpha=df*vf*a;ctx.fillRect(Math.round(lx+(k-1)*j*.35+Math.sin(j*.3+k)*1.5),Math.round(top+j),1,2)}}
    ctx.globalAlpha=df*vf*(.7+.3*Math.sin(T*3+wx));ctx.fillStyle='#ffd23f';ctx.fillRect(Math.round(sx-6),Math.round(top),12,2);
    ctx.fillStyle='#1a0c10';for(let p=0;p<10;p++){const t=(T*.06+p/10)%1,r=3+t*14;ctx.globalAlpha=df*vf*(1-t)*.7;ctx.fillRect(Math.round(sx-r/2+Math.sin(t*6+p)*4+t*20),Math.round(top-4-t*90),Math.round(r),Math.round(r*.8))}}}
// shafts of light falling past the drop-offs: [x, direction]
const EDGES=[[745,1],[6460,-1],[7560,1],[10150,1],[14300,-1]];

// ---------- hooks ----------
function drawBack(){sync();const sky=SY+oy,dl=api.daylight();
  // shallow far layers
  if(camY<1200){for(let li=0;li<2;li++){const arr=FAR[li];ctx.globalAlpha=li?.42:.28;const f=li?.7:.45;
      for(let i=lo(arr,camX*f-60);i<arr.length;i++){const q=arr[i];const sx=Math.round(q.x-camX*f);if(sx>W+20)break;const yb=FB[Math.max(0,Math.min(FB.length-1,Math.round(sx+camX)))]+q.sink+oy;const top=yb-q.s.height;if(top>H||yb<sky)continue;
        if(q.tall&&li){const c=q.s;for(let j=0;j<c.height;j+=12){const hh=Math.min(12,c.height-j),y=yb-j-hh;if(y<sky)break;if(y>H)continue;ctx.drawImage(c,0,c.height-j-hh,c.width,hh,sx-c.cx+Math.round(Math.sin(T*.9+q.ph+j*.03)*j*.035),y,c.width,hh)}}
        else ctx.drawImage(q.s,sx-q.s.cx,top)}}
    ctx.globalAlpha=1}
  // light shafts past the drop-offs
  if(camY<1300&&dl>0){ctx.fillStyle='#bfe6ff';for(const [ex,d] of EDGES){if(Math.abs(ex-(camX+W/2))>W/2+500)continue;for(let i=0;i<5;i++){const bx=Math.round(ex+d*i*60-camX+Math.sin(T*.3+i)*6);ctx.globalAlpha=.04*dl*(1-camY/1300);ctx.beginPath();ctx.moveTo(bx,sky);ctx.lineTo(bx+d*16,sky);ctx.lineTo(bx+d*150,sky+700);ctx.lineTo(bx+d*110,sky+700);ctx.fill()}}ctx.globalAlpha=1}
  const df=deepF();if(df<=.01)return;const mx=camX+W/2,my=camY+H/2,vf=volcF();
  ctx.globalAlpha=df;
  // the deep red glow behind the volcanoes
  if(vf>0)for(const v of VOLCS){const x=v.x-camX,y=v.t+oy+80;if(x<-400||x>W+400||y<-500||y>H+500)continue;const g=ctx.createRadialGradient(x,y,10,x,y,300);g.addColorStop(0,'rgba(255,80,30,.5)');g.addColorStop(.35,'rgba(170,30,20,.32)');g.addColorStop(1,'rgba(60,0,10,0)');ctx.globalAlpha=df*vf;ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  ctx.globalAlpha=df;
  // far ridge, distant volcanoes, mid ridge with spires and arches
  const rc=tintAt(mx),c1=mixA(mixA('#0f2142',rc[0],.35),'#2a0a0e',vf),c2=mixA(mixA('#183462',rc[0],.6),'#4a1414',vf),c3=mixA(rc[0],'#5e1e16',vf),r3=mixA(rc[1],'#ff6a2a',vf);
  ridge(.09,.05,30,150,c1,mixA(c1,'#ffffff',.06),7.7,false,mx,my);
  if(vf>0)cones(mx,my,vf,df);
  ctx.globalAlpha=df;ridge(.18,.12,-14,120,c2,mixA(c2,'#9ac0ff',.18),1.3,false,mx,my);
  ridge(.36,.24,26,95,c3,r3,4.1,true,mx,my,mixA(c3,'#000000',.3));
  arches(.36,.24,30,c3,r3,mx,my);
  // marine snow, back layer
  ctx.fillStyle=vf>.4?'#a89890':'#b8cce0';for(let i=0;i<60;i++){const sx=((hash(i,51)%1000)/1000*(W+20)-camX*.6+Math.sin(T*.5+i)*3)%(W+20),x=sx<0?sx+W+20:sx,sy=((hash(i,52)%1000)/1000*(H+20)+T*(4+i%5)-camY*.6)%(H+20),y=sy<0?sy+H+20:sy;
    ctx.globalAlpha=df*(.25+.2*(i%3));ctx.fillRect(Math.round(x)-10,Math.round(y)-10,1,1)}
  ctx.globalAlpha=1}

function drawItem(it){const x=it.x-camX;
  if(it.t===0){ctx.drawImage(it.s,x,it.by-it.h+2+oy);return}
  if(it.t===1){stack(it.parts,it.kelp?it.cxw-camX:x+it.s.cx,it.by+2+oy,it.ph,it.amp,it.spd);return}
  if(it.t===2){const y=it.by-it.h+2+oy;ctx.drawImage(it.s,x,y);const n=it.ws.length;for(let k=0;k<n;k++){if(it.r>.25+k*.22){const w=it.ws[k];ctx.drawImage(w[1],x+w[0],y-4+(it.r<.9?1:0))}else{ctx.fillStyle=OL;ctx.fillRect(x+it.ws[k][0]+2,y+1,1,1);ctx.fillRect(x+it.ws[k][0]+6,y+1,1,1)}}return}
  const f=it.f,r=it.r;let s;
  if(it.t==='anem')s=f[(r>.83?3:r>.5?2:r>.17?1:0)*3+(r>.17?Math.round(Math.sin(T*1.4+it.ph)*1.2)+1:1)];
  else if(it.t==='duster')s=f[r>.8?(Math.sin(T*1.2+it.ph)>0?0:1):r>.3?2:3];
  else s=f[r>.6?Math.round(Math.sin(T*.8+it.ph)*1.2)+1:3];
  ctx.drawImage(s,x,it.by-s.height+2+oy)}
function drawFloor(){sync();
  // mangroves
  if(camX<320){const c=MANG,x=c.wx-camX;if(x<W&&x+c.width>0&&c.wy+oy<H)ctx.drawImage(c,x,c.wy+oy)}
  // cone strata under the darkness
  for(const c of CONES){const x=c.x0-camX,y=c.y0+oy;if(x<W&&x+c.w>0&&y<H&&y+c.h>0)ctx.drawImage(c.tex,x,y)}
  // shallow plants
  for(let li=0;li<3;li++){const L=LS[li];
    for(let i=lo(L,camX-80);i<L.length;i++){const it=L[i];if(it.x>camX+W+20)break;if(it.by-it.h-12>camY+H||it.by<camY-6)continue;drawItem(it)}
    if(li===1&&camY<800)for(const m of MEAD){if(m.x1<camX-10||m.x0>camX+W+10)continue;for(let i=m.i0;i<m.i1;i++){const bx=GX[i]-camX;if(bx<-12||bx>W+12)continue;const fy=FB[GX[i]]+oy;if(fy<-20||fy>H+20)continue;
      const h=GH[i],tip=GL[i]+Math.sin(T*1.7+GP[i])*h*.13;ctx.fillStyle=GCOL[GC[i]];for(let j=2;j<h;j+=2){const t=j/h;ctx.fillRect(Math.round(bx+tip*t*t),fy-j-1,1,2)}ctx.fillStyle=OL;ctx.fillRect(bx,fy-1,1,2)}}}
  // deep floor life
  for(let i=lo(DD,camX-30);i<DD.length;i++){const d=DD[i];if(d.x>camX+W+10)break;const fy=d.y+oy;if(fy<-40||fy>H+30)continue;const sx=d.x-camX;
    if(d.s)ctx.drawImage(d.s,sx,fy-d.s.height+2);
    else if(d.t===1){const sw=Math.round(Math.sin(T*.9+d.p)*2);ctx.fillStyle=OL;ctx.fillRect(sx,fy-d.h,3,d.h+1);ctx.fillStyle='#c8b89a';for(let j=0;j<d.h;j++)ctx.fillRect(sx+1+Math.round(sw*j/d.h),fy-j,1,1);ctx.fillStyle='#e8dcc0';for(let j=2;j<d.h;j+=3)ctx.fillRect(sx+1+Math.round(sw*j/d.h),fy-j,1,1);ctx.drawImage(lily[d.v][Math.sin(T*1.3+d.p)>.6?1:0],sx-3+sw,fy-d.h-6)}
    else{ctx.fillStyle=d.c;const y=fy-1;ctx.fillRect(sx-1,y-1,3,2);for(let a=0;a<5;a++){const an=a*1.2566+d.p;for(let j=2;j<7;j++){const w=Math.sin(T*2+d.p+a+j*.5)*.3;ctx.fillRect(Math.round(sx+Math.cos(an+w)*j),Math.round(y+Math.sin(an+w)*j*.45),1,1)}}}}
  // chimneys and their smoke
  for(let i=lo(CHIM,camX-30);i<CHIM.length;i++){const s=CHIM[i];if(s.x>camX+W+10)break;const sy=s.by-s.h+oy;if(sy>H+10||sy+s.h<-10)continue;ctx.drawImage(s.c,s.x-camX,sy)}
  for(const q of SMOKE){if(q.l<=0)continue;const x=Math.round(q.x-camX),y=Math.round(q.y+oy);if(x<-12||x>W+12||y<-12||y>H+12)continue;const age=1-q.l/q.m,r=Math.round(q.r);
    ctx.globalAlpha=Math.min(1,q.l/40)*(.85-age*.3);ctx.fillStyle=age<.08?'#7a4a32':age<.3?'#2e2830':'#1c1a22';const r2=Math.max(1,Math.round(r*.6));ctx.fillRect(x-r,y-r2,r*2+1,r2*2);ctx.fillRect(x-r2,y-r,r2*2+1,r*2)}
  ctx.globalAlpha=1}

function update(){const c=api.cam();camX=c.x;camY=c.y;W=api.W;H=api.H;const p=api.player(),cx=p.x,cy=p.y,dead=api.P.dead;const x0=camX-60,x1=camX+W+60;
  const L=LS[2];for(let i=lo(L,x0);i<L.length;i++){const it=L[i];if(it.x>x1)break;const mx=it.x+it.w/2,my=it.by-it.h/2,near=!dead&&Math.abs(mx-cx)<it.w/2+14&&Math.abs(my-cy)<it.h/2+14;
    if(it.cd>0)it.cd--;if(near){it.r=Math.max(0,it.r-.2);it.cd=Math.max(it.cd,40)}else if(it.cd===0)it.r=Math.min(1,it.r+.015)}
  if(camY<800)for(const m of MEAD){if(m.x1<x0||m.x0>x1)continue;for(let i=m.i0;i<m.i1;i++){const dx=GX[i]-cx,h=GH[i],fy=FB[GX[i]];let tg=0;
    if(!dead&&Math.abs(dx)<14&&cy>fy-h-10&&cy<fy+6)tg=(dx<0?-1:1)*(14-Math.abs(dx))*.55;GL[i]+=(tg-GL[i])*.12}}
  // chimney smoke, only near the camera
  const mx=camX+W/2,my=camY+H/2;let any=false;
  for(let i=lo(CHIM,mx-520);i<CHIM.length;i++){const s=CHIM[i];if(s.x>mx+520)break;if(Math.abs(s.my-my)>420)continue;any=true;
    if((s.t-=1)<0){s.t=3+Math.floor(wR()*2);const q=SMOKE[smI];smI=(smI+1)%SMOKE.length;q.x=s.mx+wr(-1,1);q.y=s.my-1;q.vx=wr(-.12,.12);q.vy=wr(-1,-.7);q.l=Math.round(wr(100,160));q.r=1.2;q.m=q.l}}
  if(any||SMOKE[(smI+SMOKE.length-1)%SMOKE.length].l>0)for(const q of SMOKE){if(q.l<=0)continue;q.l--;q.x+=q.vx+Math.sin(q.l*.07+q.y*.02)*.12;q.y+=q.vy;q.vy*=.993;q.vx+=.0015;q.r+=.06}}

function lights(L){sync();
  for(const c of CONES){const x=c.v.x-camX,y=c.v.t+oy;if(x<-c.w/2-60||x>W+c.w/2+60||y>H+40||y+c.h<-40)continue;L(x-c.v.r*.35,y+c.v.r*.5,70,.35);L(x+c.v.r*.35,y+c.v.r*.5,70,.35)}
  let n=0;for(let i=lo(CHIM,camX-20);i<CHIM.length&&n<6;i++){const s=CHIM[i];if(s.x>camX+W+20)break;const y=s.my+oy;if(y<-20||y>H+20)continue;L(s.mx-camX,y,18,.55);n++}
  if(camY>300){n=0;const A=LS[2];for(let i=lo(A,camX-20);i<A.length&&n<6;i++){const it=A[i];if(it.x>camX+W+20)break;if(it.t==='pen'&&it.by>camY&&it.by-it.h<camY+H){L(it.x-camX+5,it.by-it.h/2+oy,11,(.25+.15*Math.sin(T*1.8+it.ph))*(.4+.6*it.r));n++}}}}

function drawGlow(){sync();const df=deepF();
  // distant glow specks in open water
  if(df>.01){for(let i=0;i<40;i++){const sx=((hash(i,61)%1000)/1000*(W+60)-camX*.12)%(W+60),x=(sx<0?sx+W+60:sx)-30,sy=((hash(i,62)%1000)/1000*(H+40)-camY*.12)%(H+40),y=(sy<0?sy+H+40:sy)-20;
      if(S(x+camX,y+camY))continue;ctx.globalAlpha=df*(.25+.25*Math.sin(T*(.7+i%4*.3)+i));ctx.fillStyle=['#6ff0ff','#8affc0','#7a9aff','#ff8ad8','#c8f8ff'][i%5];ctx.fillRect(Math.round(x),Math.round(y),1,1)}ctx.globalAlpha=1}
  // glowing floor life: bacterial mats and pillow lava seams
  for(let i=lo(DD,camX-20);i<DD.length;i++){const d=DD[i];if(d.x>camX+W+20)break;if(!d.g)continue;const fy=d.y+oy;if(fy<-20||fy>H+20)continue;glowPts(d.g,d.x-camX,fy-d.s.height+2,d.gc,.45+.3*Math.sin(T*1.7+d.x))}
  // sea pens
  if(camY>300){const L=LS[2];for(let i=lo(L,camX-10);i<L.length;i++){const it=L[i];if(it.x>camX+W)break;if(it.t!=='pen'||it.by<camY||it.by-it.h>camY+H)continue;
    const a=.35+.35*Math.sin(T*1.8+it.ph);if(a<.05)continue;ctx.globalAlpha=a*it.r;ctx.fillStyle='#8affd0';const x=it.x-camX+4,y=it.by-it.h+oy+4;for(let k=0;k<5;k++)ctx.fillRect(x+((k*5)%3)-1,y+k*2,1,1);ctx.globalAlpha=1}}
  const vf=volcF();
  if(vf>0){
    // magma veins in the cones
    for(const c of CONES){const x=c.x0-camX,y=c.y0+oy;if(x<W&&x+c.w>0&&y<H&&y+c.h>0){ctx.globalAlpha=.65+.35*Math.sin(T*1.6+c.v.x);ctx.drawImage(c.glow,x,y);ctx.globalAlpha=1}}
    // magma cracks
    for(let k=0;k<CRACKS.length;k++){const cr=CRACKS[k];if(cr.x1<camX||cr.x0>camX+W)continue;const pts=cr.pts;for(let i=0;i<pts.length;i+=2){const wx=pts[i],sx=wx-camX;if(sx<0||sx>=W)continue;const y=FB[wx]+pts[i+1]+oy;if(y<-2||y>H+2)continue;const w=Math.sin(T*2.5-i*.08+k);ctx.fillStyle=w>.6?'#fff0a0':w>-.2?'#ffb02e':'#ff4a1a';ctx.fillRect(sx,y,1,1);if(w>.3){ctx.globalAlpha=.35;ctx.fillStyle='#ff7a2a';ctx.fillRect(sx,y-1,1,1);ctx.globalAlpha=1}}}
    // glowing seams at the chimney bases and a heat shimmer above them
    for(let i=lo(CHIM,camX-20);i<CHIM.length;i++){const s=CHIM[i];if(s.x>camX+W+20)break;const sx=s.x-camX,sy=s.by-s.h+oy;if(sy>H||sy+s.h<-30)continue;glowPts(s.g,sx,sy,'#ff8a2a',.6+.4*Math.sin(T*3+s.x));
      ctx.globalAlpha=.3;ctx.fillStyle='#ffe0c0';const x=s.mx-camX;for(let k=0;k<5;k++)ctx.fillRect(Math.round(x+Math.sin(T*7+k*1.9)*(2+k)),Math.round(sy-3-k*4),1,2);ctx.globalAlpha=1}
    // falling ash and drifting sparks
    for(let i=0;i<40;i++){const sx=((hash(i,81)%1000)/1000*(W+30)-camX*1.1+Math.sin(T*.8+i*2)*6)%(W+30),x=(sx<0?sx+W+30:sx)-15,sy=((hash(i,82)%1000)/1000*(H+30)+T*(6+i%5*2)-camY*1.1)%(H+30),y=(sy<0?sy+H+30:sy)-15;
      const em=i%6===0;ctx.globalAlpha=vf*(em?.6+.4*Math.sin(T*8+i):.5);ctx.fillStyle=em?(Math.sin(T*6+i)>0?'#ffb02e':'#ff5a1a'):'#8a7e84';ctx.fillRect(Math.round(x),Math.round(y),1,1)}ctx.globalAlpha=1}
  // marine snow, near layer
  if(df>.01){for(let i=0;i<16;i++){const sx=((hash(i,71)%1000)/1000*(W+40)-camX*1.35+Math.sin(T*.6+i)*5)%(W+40),x=(sx<0?sx+W+40:sx)-20,sy=((hash(i,72)%1000)/1000*(H+40)+T*(9+i%4*3)-camY*1.35)%(H+40),y=(sy<0?sy+H+40:sy)-20;
      ctx.globalAlpha=df*.4;ctx.fillStyle='#d8e4f0';ctx.fillRect(Math.round(x),Math.round(y),2,2);ctx.globalAlpha=df*.18;ctx.fillRect(Math.round(x),Math.round(y)-2,1,2)}ctx.globalAlpha=1}}

if(typeof window!=='undefined')window.__world={LS,DD,CHIM,CONES,MEAD,FAR,CRACKS};
return{update,drawBack,drawFloor,lights,drawGlow};
});
