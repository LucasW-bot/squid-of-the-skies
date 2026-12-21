// mods/extra.js - two set pieces for the emptiest places: the Glow Garden (deep ocean, under the ice) and the Star Whales (upper sky).
(function(){'use strict';
const NOTES=[196,220,261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880,1046.5];
// ================================================================= OCEAN: the Glow Garden
(window.SQUID_MODS=window.SQUID_MODS||[]).push(function(api){
  const FB=api.FB,OL=api.OL,S=api.save,COL=['#5ff7ff','#ff8ae0','#ffe27a','#8affc0','#b89aff'];
  const bulb=(b,h)=>api.spr(["...bbb...","..bhhbb..",".bhhbbbb.",".bhbbbbb.",".bbbbbbb.",".bbbbbbb.","..bbbbb..","...bbb...","....b...."],{b,h});
  const OFF=bulb('#3a3f6e','#565c94'),ON=COL.map(c=>bulb(c,'#ffffff')),leaf=api.spr(["lll....",".llll..","..lllll"],{l:'#2f6f78'});
  const G=[];for(let i=0;i<13;i++){const x=12215+i*45;if(!api.isFloor(x))continue;G.push({x,h:34+((i*37)%5)*9+(i%2?12:0),i:G.length,c:i%5,lit:0,pop:0,ph:i*1.3})}
  if(!G.length)return{};
  const X0=G[0].x-40,X1=G[G.length-1].x+40;let show=0,cool=0,n=0;
  api.addDisc('The Glow Garden','A field of sleeping lantern plants at the bottom of the frozen sea. Touch one and it wakes up singing.');
  api.addDisc('Garden in full bloom','You woke every lantern at once. For a minute, the darkest place in the ocean was the brightest.');
  const tip=g=>{const sw=Math.sin(api.T*.9+g.ph)*3;return[g.x+sw,FB[g.x]-g.h]};
  return{
    update(){const p=api.player();if(p.x<X0-600||p.x>X1+600)return;const near=p.x>X0&&p.x<X1&&p.y>FB[G[6].x]-190;if(near)api.discover('The Glow Garden',null);
      if(cool>0)cool--;if(show>0){show--;if(show%7===0){const g=G[n++%G.length];g.pop=14;api.tone(NOTES[(n*3)%NOTES.length],.3,'triangle',.03);const[a,b]=tip(g);for(let k=0;k<5;k++)api.splash(a,b,(Math.random()-.5)*2.4,-Math.random()*2,34,COL[(g.c+k)%5])}}
      let lit=0;for(const g of G){if(g.pop>0)g.pop--;const[a,b]=tip(g);if(g.lit>0){g.lit--;lit++;if((g.i*11+Math.floor(api.T*60))%70===0)api.bubble(a,b-6,1)}
        if(p.y>b-14&&p.y<FB[g.x]+4&&Math.abs(p.x-a)<15){if(g.lit<=0){g.pop=16;api.tone(NOTES[g.i%NOTES.length],.55,'triangle',.06);api.tone(NOTES[g.i%NOTES.length]*2,.4,'sine',.025,0,.05);for(let k=0;k<8;k++){const q=k/8*6.283;api.splash(a,b,Math.cos(q)*1.3,Math.sin(q)*1.3,26,COL[g.c])}}g.lit=2700}}
      if(lit===G.length&&!show&&!cool){show=420;cool=3600;n=0;const first=api.discover('Garden in full bloom',null);S.shells+=first?300:60;if(first)api.pearl(3,p.x,p.y-20);api.store();api.toast(first?'The whole garden is awake! +300 shells':'The garden blooms again. +60 shells')}},
    draw(){const cam=api.cam(),ctx=api.ctx;if(cam.x>X1+40||cam.x+api.W<X0-40)return;for(const g of G){const fy=FB[g.x],[tx,ty]=tip(g),on=g.lit>0,bx=g.x-cam.x,by=fy-cam.y;if(by<-10||ty-cam.y>api.H+20)continue;
        const st=(c,w,o)=>{ctx.fillStyle=c;for(let k=0;k<=g.h;k+=2){const u=k/g.h;ctx.fillRect(Math.round(bx+(tx-g.x)*u*u)-o,Math.round(by-k)-1,w,3)}};st(OL,4,2);st(on?'#4fb0a0':'#2c5a66',2,1);
        api.blit(leaf,Math.round(bx),Math.round(by-g.h*.35),false);api.blit(leaf,Math.round(bx)-8,Math.round(by-g.h*.55),true);
        if(!on)api.blit(OFF,Math.round(tx-cam.x-5),Math.round(ty-cam.y-8))}},
    lights(L){const cam=api.cam();if(cam.x>X1+120||cam.x+api.W<X0-120)return;for(const g of G){const[a,b]=tip(g);L(a-cam.x,b-cam.y,g.lit>0?64+g.pop*2:20,g.lit>0?.92:.55)}},
    drawGlow(){const cam=api.cam(),ctx=api.ctx;if(cam.x>X1+40||cam.x+api.W<X0-40)return;for(const g of G){if(g.lit<=0)continue;const[a,b]=tip(g),x=Math.round(a-cam.x),y=Math.round(b-cam.y),r=11+Math.sin(api.T*2+g.ph)+g.pop*.6;if(y<-30||y>api.H+30)continue;
        ctx.fillStyle=COL[g.c];for(const[q,al]of[[r+7,.1],[r,.16]]){ctx.globalAlpha=al*Math.min(1,g.lit/200);ctx.beginPath();ctx.arc(x,y-3,q,0,7);ctx.fill()}ctx.globalAlpha=1;api.blit(ON[g.c],x-5,y-8-(g.pop>8?1:0))}}
  }});
// ================================================================= SKY: the Star Whales
let V=null,W3=[],bond=0,song=0,note=0,flips=[];const HGT=6050;
const whaleArt=(tail,tone)=>{const w=112,h=44,rows=[];for(let y=0;y<h;y++){let r='';for(let x=0;x<w;x++){let c='.';const u=(x-64)/46,ty=22-(x<30?(30-x)*.16*tail:0),v=(y-ty)/(16*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(u),x<64?1.7:3.2)))+.001);
  if(Math.abs(u)<1&&Math.abs(v)<1){c=v>.34+Math.max(0,84-x)*.0125&&x>34?((y%3===0)?'g':'b'):v<-.45?'t':'m';if((x*31+y*57)%97<3&&v<.4)c='s'}
  if(x<22){const d=(22-x)/22,ff=ty+(-d*13)*(1+tail*.25),fd=ty+d*9;if((y>ff-3&&y<ff+3.5)||(y>fd-3&&y<fd+3))if(x>3)c='m';if(x>13&&Math.abs(y-ty)<4)c='m'}
  {const fx=x-70,fy=y-31;if(fx>-16&&fx<4&&fy>0&&fy<12&&fx>-fy*1.5-3&&fx<-fy*1.1+6)c='t'}
  if(x===97&&y===22)c='s';if((x===96||x===98)&&y===22)c='k';if(x>98&&x<108&&y===Math.round(27-(x-98)*.2)&&c!=='.')c='k';r+=c}rows.push(r)}
  return V.api.spr(rows,{m:tone,t:V.api.mixA(tone,'#0a1040',.35),b:'#a9c4ff',g:'#7f9be6',s:'#ffffff',k:'#0b0a18'})};
function init(){const y=V.yOf(HGT);W3=[['#3f56b8',2,0,0],['#4f49b0',2,-190,-66],['#5a78d8',1,-60,64]].map(([c,sc,ox,oy],i)=>({fr:[-1,0,1,0].map(t=>whaleArt(t,c)),sc,ox,oy,i,x:0,y,ph:i*2.1}));W3.x=2600;W3.y=y;W3.v=.55;V.api.addDisc('Star whales','Whales so old they swim above the weather. The stars got stuck to them a long time ago and nobody has the heart to wash them off.');V.api.addDisc('Whale song','You flew with the star whales until they taught you the whole song. It goes: ooooooo.')}
function update(){const P=V.P,api=V.api;W3.x+=W3.v;if(W3.x>V.WW-700||W3.x<700)W3.v*=-1;const f=Math.sign(W3.v);let near=null;
  for(const w of W3){w.x=W3.x+w.ox*f;w.y=W3.y+w.oy+Math.sin(V.fr*.008+w.ph)*16;if(!P.dead&&!V.CUT&&Math.abs(P.x-w.x)<62*w.sc+26&&Math.abs(P.y-w.y)<26*w.sc+26)near=w}
  if(near){V.discover('Star whales');if(++song%46===0){const k=[0,2,4,7,4,2,5,3][note++%8];api.tone(NOTES[k]/2,.9,'sine',.07,.06);api.tone(NOTES[k],.7,'triangle',.02,0,.1);const v=8;api.save.skyCoins+=v;V.floatT(P.x,P.y-24,'+'+v,'#bfe0ff');flips.push({x:near.x+f*40*near.sc,y:near.y-12*near.sc,l:50});
      if(++bond===16){api.save.skyCoins+=400;V.sparkle(P.x,P.y,'#bfe0ff',24);const got=V.discover('Whale song');if(got!==false&&!((api.save.qs=api.save.qs||{}).whale)){api.save.qs.whale=1;api.pearl(2,P.x,P.y)}V.floatT(P.x,P.y-36,'+400 WHALE SONG','#ffe14a')}if(bond>=60)bond=17;api.store()}}
  else song=0;
  for(let i=flips.length-1;i>=0;i--){const q=flips[i];q.y-=.6;q.x+=f*.4;if(--q.l<=0)flips.splice(i,1)}}
function draw(g,cl,ct,W,H){const f=W3.v<0;for(const w of W3){const c=w.fr[Math.floor(V.fr/16+w.i)&3],x=w.x-cl,y=w.y-ct,ww=c.width*w.sc,hh=c.height*w.sc;if(x+ww/2<0||x-ww/2>W||y+hh/2<0||y-hh/2>H)continue;V.api.blitS(c,x-ww/2,y-hh/2,w.sc,f);
    g.fillStyle='#ffffff';for(let k=0;k<4;k++)if(((V.fr>>4)+k*3+w.i)%5===0){const a=(k*37+w.i*13)%70-30,b=(k*17)%12-9,sx=Math.round(x+a*w.sc*.8*(f?-1:1)),sy=Math.round(y+b*w.sc);g.fillRect(sx-2,sy,5,1);g.fillRect(sx,sy-2,1,5)}}
  for(const q of flips){const x=Math.round(q.x-cl+Math.sin(q.l*.15)*4),y=Math.round(q.y-ct);g.globalAlpha=Math.min(1,q.l/20);g.fillStyle='#0b0a18';g.fillRect(x-3,y-6,6,9);g.fillStyle='#bfe0ff';g.fillRect(x+1,y-5,1,6);g.fillRect(x-2,y,3,2);g.fillRect(x+1,y-5,2,1)}g.globalAlpha=1}
const M=window.SKYMORE;if(M){const oi=M.init,ou=M.update,ow=M.world;const safe=(fn,...a)=>{if(V&&W3.length)try{fn(...a)}catch(e){console.error(e)}};
  M.init=function(v){if(oi)oi.call(M,v);V=v;try{init()}catch(e){console.error(e)}};
  M.update=function(...a){if(ou)ou.apply(M,a);safe(update)};
  M.world=function(g,cl,ct,W,H){safe(draw,g,cl,ct,W,H);if(ow)ow.call(M,g,cl,ct,W,H)}}
window.__extra={get whales(){return W3},get bond(){return bond}};
})();
