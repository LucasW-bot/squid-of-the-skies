// mods/quests.js - extra story missions and side quests for Act II (sky) and Act III (space).
// Sky story steps 4-5 (engine parts, signal beacons) are run from sky.js through QUESTS.skyStory/skyTarget.
// Space story extras (scan three worlds, free three cadets) run between "find the chart" and "reach the homeworld".
// Side quests: cloud sheep + pigeon post (sky), pen pals + satellite reboot (space). Hooks wrap SKYMORE / SPACE_MORE.
(function(){'use strict';
const Q=window.QUESTS={};
const mk=rows=>pal=>{const w=Math.max(...rows.map(r=>r.length)),c=document.createElement('canvas');c.width=w;c.height=rows.length;const g=c.getContext('2d');
  rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const k=pal[r[x]];if(k){g.fillStyle=k;g.fillRect(x,y,1,1)}}});return c};
const gen=(w,h,f)=>{const rows=[];for(let y=0;y<h;y++){let r='';for(let x=0;x<w;x++)r+=f(x,y)||'.';rows.push(r)}return mk(rows)};
const K='#0b0b14';
// ---------------------------------------------------------------- sprites
const GEAR=gen(13,13,(x,y)=>{const dx=x-6,dy=y-6,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),R=4.2+(Math.cos(a*8)>.2?1.7:0);if(d<1.5)return'k';if(d<2.6)return'h';if(d<R-1)return dx+dy<0?'l':'o';if(d<R+.3)return'k'})({k:K,o:'#ff9a2e',l:'#ffd08a',h:'#8a4a10'});
const BEA=mk(['..kkk..','.kkkkk.','.kgggk.','.kgggk.','.kgggk.','.kkkkk.','...k...','...k...','...k...','..kkk..']);
const BEA0=BEA({k:K,g:'#3a4a5a'}),BEA1=BEA({k:K,g:'#ffe14a'});
const SHEEP=mk(['..kkk.kkk...','.kwwwkwwwk..','kwwwwwwwwwkk','kwwwwwwwwkfk','kwwwwwwwwkfk','.kwwwwwwwkk.','..kk.k..kk..','..k..k..k...'])({k:K,w:'#ffffff',f:'#4a4a5e'});
const SHEP=mk(['....kkk.....','...kpppk....','..kkkkkkk.k.','..kwwwwwk.kb','.kwkwwkwwkb.','.kwwwwwwwkb.','..kwwwwwkkb.','.kwwwwwwwwkb','.kwwwwwwwwkb','..kkkkkkkk.b'])({k:K,w:'#ffffff',p:'#ff7aa8',b:'#8a5a2b'});
const PIG=mk(['..knnnk...','..kbbbk...','.kbbkbkk..','.kbbbbkyk.','..kbbbbk..','.kbbbbbbk.','kbbbmmbbbk','kbbbmmbbk.','.kkbbbbk..','...k..k...'])({k:K,n:'#2a3f7a',b:'#9aa3b8',y:'#ffb21f',m:'#c98a3c'});
const LET=mk(['kkkkkkkk','kwkwwkwk','kwwkkwwk','kwwwwwwk','kwwwwwwk','kkkkkkkk'])({k:K,w:'#fff6e0'});
const CADET=mk(['..kkk..','.kpppk.','kpppppk','kpkpkpk','kpppppk','.kpppk.','.kpkpk.','kp.p.pk'])({k:K,p:'#ff7aa8'});
const SAT=mk(['kkkk.....kkkk','kbbk.kkk.kbbk','kbbkkgggkkbbk','kbbk.kkk.kbbk','kkkk..k..kkkk'])({k:K,b:'#3f7fe0',g:'#c0c6d0'});
const ALIEN=mk(['....y....','....k....','..kkkkk..','.kgggggk.','kgwkgwkgk','kgggggggk','kggkkkggk','.kgggggk.','.kg.g.gk.','.k..k..k.']);
const ZIB=ALIEN({k:K,y:'#ffe14a',g:'#6ee07a',w:'#ffffff'}),GLORP=ALIEN({k:K,y:'#ff7aa8',g:'#6ab8ff',w:'#ffffff'});
const CAGE=gen(16,16,(x,y)=>{if(y<2||y>13)return'k';if(x===0||x===15||x%4===3)return'b'})({k:K,b:'#8a93a8'});
const blitC=(g,c,x,y)=>g.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height/2));
function glow(g,x,y,r,c,a){g.globalAlpha=a;g.fillStyle=c;g.beginPath();g.arc(Math.round(x),Math.round(y),r,0,6.283);g.fill();g.globalAlpha=1}
function bang(g,x,y,t){const b=Math.round(Math.sin(t*.12)*1.5);g.fillStyle=K;g.fillRect(x-2,y-11+b,5,9);g.fillRect(x-2,y-1+b,5,4);g.fillStyle='#ffd23f';g.fillRect(x-1,y-10+b,3,7);g.fillRect(x-1,y+b,3,2)}
const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const near=(P,t,r)=>t&&Math.hypot(P.x-t.x,P.y-t.y)<r;
const nearest=(P,L)=>{let b=null,bd=1e18;for(const t of L){if(!t)continue;const d=(t.x-P.x)**2+(t.y-P.y)**2;if(d<bd){bd=d;b=t}}return b};
const say=(api,who,lines)=>{if(api.dialog)api.dialog(who,lines,true);else api.toast(lines[0])};
const qs=api=>{const s=api.save;return s.qs=s.qs||{}};

// ================================================================= SKY
let SV=null,SK=null;
function skyBuild(){const lm=(n,ox,oy)=>{const l=SV.LM.find(l=>l.name===n);return l?{x:l.x+ox,y:l.y+oy}:null},y=SV.yOf;
  SK={parts:[lm('Thunderbird Nest',-40,-90),lm('Sky Pirate Fleet',0,-160),lm('Stratos Capsule',0,-100)],
    beacons:[lm('Sky Islands',0,-80),lm('Rainbow Bridge',0,-50),lm('Eye of the Storm',0,-70)],
    shep:lm('Butterfly Meadow',50,-34),post:lm('Lighthouse Isle',50,-70),
    mail:[['the Floating Temple',lm('Floating Temple',0,-50)],['the Sky Pirate Fleet',lm('Sky Pirate Fleet',140,-130)],['the Lost Weather Station',lm('Lost Weather Station',0,-50)]]};
  if(SK.shep)SK.sheep=[[650,2500],[-900,1700],[1300,1900],[-1500,2600]].map(([dx,h],i)=>({i,hx:SK.shep.x+dx,hy:y(h),x:SK.shep.x+dx,y:y(h),f:0}));else SK.sheep=[]}
const skyStep=()=>{const s=SV.api.save;return(s.skyStory||{}).step|0};
const skyCoin=(n,x,y,txt)=>{SV.api.save.skyCoins=(SV.api.save.skyCoins||0)+n;SV.api.store();SV.floatT(x,y-22,'+'+n+(txt?' '+txt:''),'#7fe8ff');SV.sparkle(x,y,'#7fe8ff',14)};
const chime=api=>{api.tone(784,.12,'triangle',.05);api.tone(1175,.18,'triangle',.05,0,.09)};
Q.skyStory=function(st,P){if(!SK||P.dead)return null;const api=SV.api,q=qs(api);
  if(st===4){q.parts=q.parts||[];SK.parts.forEach((p,i)=>{if(p&&!q.parts.includes(i)&&near(P,p,28)){q.parts.push(i);skyCoin(800,p.x,p.y,'ENGINE PART');chime(api);api.toast('Engine part '+q.parts.length+' of 3')}});
    if(q.parts.length>=3){say(api,'Elder Calamaro',['All three engine parts! The rocket purrs like a happy whale.','One more job: the rocket needs a lit path up. Light the three SSF signal beacons: at the Sky Islands, the Rainbow Bridge and the Eye of the Storm.']);return[300,'ENGINE READY']}}
  if(st===5){q.bea=q.bea||[];SK.beacons.forEach((p,i)=>{if(p&&!q.bea.includes(i)&&near(P,p,30)){q.bea.push(i);skyCoin(500,p.x,p.y,'BEACON LIT');api.tone(523,.2,'sine',.05);api.tone(1047,.4,'sine',.04,0,.1);api.toast('Beacon '+q.bea.length+' of 3 lit')}});
    if(q.bea.length>=3){say(api,'Elder Calamaro',['The beacons are blazing! Every SSF pilot can see the way to the stars now.','Last thing before launch: an astronaut suit. Open the treasure chest and buy one when you can afford it.']);return[500,'BEACONS LIT']}}
  return null};
Q.skyTarget=function(st){if(!SK)return null;const q=qs(SV.api),P=SV.P;if(st===4)return nearest(P,SK.parts.filter((p,i)=>!(q.parts||[]).includes(i)));if(st===5)return nearest(P,SK.beacons.filter((p,i)=>!(q.bea||[]).includes(i)));return null};
Q.skyProg=function(st){if(!SV)return'';const q=qs(SV.api);return st===4?' ('+(q.parts||[]).length+'/3)':st===5?' ('+(q.bea||[]).length+'/3)':''};
function skySide(){const api=SV.api,P=SV.P,q=qs(api);if(skyStep()<1||P.dead||SV.CUT)return;
  // cloud sheep
  const sh=q.sheep=q.sheep||{s:0,pen:[]};
  if(SK.shep){if(sh.s===0&&near(P,SK.shep,60)){sh.s=1;api.store();say(api,'Shepherd Nimbus',['Oh! A flying squid! Could you help an old cloud shepherd?','My four cloud sheep blew away in the last storm. They follow anyone who boops them.','Boop them and lead them back here, please. Mind the hawks!'])}
    if(sh.s===1){let lead=P;const fol=SK.sheep.filter(o=>o.f);
      for(const o of SK.sheep){if(sh.pen.includes(o.i))continue;
        if(!o.f&&near(P,o,24)){o.f=1;api.toast('Baa! A cloud sheep follows you');api.tone(330,.15,'triangle',.05,.8)}
        if(o.f){const tx=lead.x-(lead===P?(P.face||1)*22:0),ty=lead.y+(lead===P?4:0),d=Math.hypot(tx-o.x,ty-o.y);if(d>18){o.x+=(tx-o.x)*.07;o.y+=(ty-o.y)*.07}lead=o;
          if(near(o,SK.shep,90)){o.f=0;sh.pen.push(o.i);api.store();api.toast('Sheep home! ('+sh.pen.length+'/4)');api.tone(392,.2,'triangle',.05,1)}}
        else{o.x=o.hx+Math.sin(SV.fr*.01+o.i)*30;o.y=o.hy+Math.sin(SV.fr*.02+o.i*2)*8}}
      void fol;
      if(sh.pen.length>=SK.sheep.length&&SK.sheep.length){sh.s=2;api.store();skyCoin(600,P.x,P.y,'SHEPHERD');api.pearl&&api.pearl(2,P.x,P.y);say(api,'Shepherd Nimbus',['All four of them! Fluffy, Puffy, Drizzle and... Kevin.','Take these pearls. And if you ever need a nap, we have the softest field in the sky.'])}}}
  // pigeon post
  const po=q.post=q.post||{s:0,got:[]};
  if(SK.post){if(po.s===0&&near(P,SK.post,60)){po.s=1;api.store();say(api,'Postmaster Coo',['Coo! The carrier pigeons are on strike. They want more breadcrumbs.','Three letters are overdue: for the Floating Temple, the Sky Pirate Fleet and the Lost Weather Station.','You have eight arms. That is eight mailbags. Off you go!'])}
    if(po.s===1){SK.mail.forEach(([n,p],i)=>{if(p&&!po.got.includes(i)&&near(P,p,50)){po.got.push(i);api.store();skyCoin(150,p.x,p.y,'DELIVERED');chime(api);api.toast('Letter delivered to '+n)}});
      if(po.got.length>=3){po.s=2;api.store();skyCoin(400,P.x,P.y,'POSTAGE');api.pearl&&api.pearl(2,P.x,P.y);api.radio?api.radio('Postmaster Coo','Every letter delivered! The pigeons are furious. You are hired. Pearls are in the post... I mean, here.'):api.toast('Every letter delivered!')}}}}
function skySideTarget(){if(!SK||skyStep()<1)return null;const q=qs(SV.api),P=SV.P,L=[],sh=q.sheep||{s:0,pen:[]},po=q.post||{s:0,got:[]};
  if(sh.s===0)L.push(SK.shep);else if(sh.s===1){if(SK.sheep.some(o=>o.f))L.push(SK.shep);else for(const o of SK.sheep)if(!sh.pen.includes(o.i))L.push(o)}
  if(po.s===0)L.push(SK.post);else if(po.s===1)SK.mail.forEach(([,p],i)=>{if(!po.got.includes(i))L.push(p)});
  return nearest(P,L)}
function skyDraw(g,cl,ct,W,H){if(!SK)return;const q=qs(SV.api),st=skyStep(),t=SV.fr,on=(x,y)=>x>-30&&x<W+30&&y>-30&&y<H+30;
  if(st===4)SK.parts.forEach((p,i)=>{if(!p||(q.parts||[]).includes(i))return;const x=p.x-cl,y=p.y-ct+Math.sin(t*.05+i)*3;if(!on(x,y))return;glow(g,x,y,12,'#ffb21f',.25);g.save();g.translate(Math.round(x),Math.round(y));g.rotate(t*.03);g.drawImage(GEAR,-6,-6);g.restore()});
  if(st>=5)SK.beacons.forEach((p,i)=>{if(!p)return;const lit=st>5||(q.bea||[]).includes(i),x=p.x-cl,y=p.y-ct;if(!on(x,y))return;if(lit)glow(g,x,y-5,14+Math.sin(t*.1)*2,'#ffe14a',.3);blitC(g,lit?BEA1:BEA0,x,y)});
  if(st<1)return;
  const sh=q.sheep||{s:0,pen:[]};
  if(SK.shep){const x=SK.shep.x-cl,y=SK.shep.y-ct;if(on(x,y)){blitC(g,SHEP,x,y);if(sh.s===0)bang(g,x,y-10,t)}
    if(sh.s>=1)SK.sheep.forEach((o,i)=>{let x,y;if(sh.pen.includes(o.i)||sh.s===2){x=SK.shep.x-34+i*16-cl;y=SK.shep.y+10-ct+(((t>>4)+i)%3===0?-1:0)}else{x=o.x-cl;y=o.y-ct}if(on(x,y)){const fl=o.f&&SV.P.x<o.x;g.save();g.translate(Math.round(x),Math.round(y));if(fl)g.scale(-1,1);g.drawImage(SHEEP,-6,-4);g.restore()}})}
  const po=q.post||{s:0,got:[]};
  if(SK.post){const x=SK.post.x-cl,y=SK.post.y-ct;if(on(x,y)){blitC(g,PIG,x,y);if(po.s===0)bang(g,x,y-9,t)}
    if(po.s===1)SK.mail.forEach(([,p],i)=>{if(!p||po.got.includes(i))return;const x=p.x-cl,y=p.y-ct+Math.sin(t*.06+i)*2;if(on(x,y)){glow(g,x,y,9,'#ffffff',.25);blitC(g,LET,x,y)}})}
  const s=skySideTarget();window.__OBJS=s?[s.x,s.y]:null;if(s&&SV.api.pointTo&&!SV.P.dead&&!SV.CUT)SV.api.pointTo(s.x-cl,s.y-ct,'side')}
function skyMissions(){if(!SV)return[];const q=qs(SV.api),sh=q.sheep||{s:0,pen:[]},po=q.post||{s:0,got:[]},av=skyStep()>=1;
  return[{t:sh.s===0?'Meet Shepherd Nimbus at the Butterfly Meadow':'Herd the cloud sheep home ('+sh.pen.length+'/4)',state:sh.s===2?'done':av?'active':'todo',side:true},
    {t:po.s===0?'Visit Postmaster Coo at Lighthouse Isle':'Pigeon post: deliver 3 letters ('+po.got.length+'/3)',state:po.s===2?'done':av?'active':'todo',side:true}]}
{const M=window.SKYMORE;if(M){const oi=M.init,ou=M.update,of=M.fore,om=M.missions;
  M.init=function(v){if(oi)oi.call(M,v);SV=v;try{skyBuild()}catch(e){console.error(e)}};
  M.update=function(){if(ou)ou.call(M);if(SK)try{skySide()}catch(e){console.error(e)}};
  M.fore=function(g,cl,ct,W,H){if(of)of.call(M,g,cl,ct,W,H);if(SK)try{skyDraw(g,cl,ct,W,H)}catch(e){console.error(e)}};
  M.missions=function(){const a=om?om.call(M)||[]:[];return skyMissions().concat(a)}}}

// ================================================================= SPACE
let XV=null,XK=null,lastObj='';const fly=[];
function spaceBuild(){const X=XV,free=(x,y)=>{let g=0;while(X.solidAt&&X.solidAt(x,y)&&g++<60)y-=12;return{x,y}};
  XK={worlds:[['the dwarf planet',X.DWARF],['the ice moon',X.ICEM],['gas giant Calamarus',X.GIANT]],
    cages:[free(9750,4700),free(10350,3850),free(10950,4650)],
    zib:{x:X.DWARF.x,y:X.DWARF.y-X.DWARF.r-12},glorp:{x:X.ICEM.x,y:X.ICEM.y-X.ICEM.r-12},
    sats:[free(700,7650),free(2050,8350),free(2600,9050)]}}
const starCoin=(n,x,y,txt)=>{const s=XV.api.save;s.starCoins=(s.starCoins||0)+n;XV.api.store();XV.ftxt(x,y-20,'+'+n+(txt?' '+txt:''),'#ffe14a');XV.burst(x,y,['#ffe14a','#ffffff'],12,1.6)};
function spObj(t){if(t!==lastObj){lastObj=t;if(XV.api.objective)XV.api.objective(t)}}
Q.spaceStory=function(SP){if(!XK)return 1;const api=XV.api,P=XV.P;if((SP.xs|0)>=2)return 1;if(P.dead||XV.CUT)return 0;
  if(!SP.xs){if(!SP.x1i){SP.x1i=1;api.store();say(api,'Elder Calamaro',['The star chart! But look, it has faded after fifty years on the Moon.','Scan three worlds on your way to fill it back in: the dwarf planet, the ice moon and gas giant Calamarus.','Just fly close to each one. The chart does the rest.'])}
    SP.sc=SP.sc||[];XK.worlds.forEach(([n,w],i)=>{if(!SP.sc.includes(i)&&Math.hypot(P.x-w.x,P.y-w.y)<w.r+130){SP.sc.push(i);api.store();starCoin(60,P.x,P.y,'SCANNED');api.toast('Chart updated: '+n);api.tone(660,.1,'sine',.04);api.tone(990,.2,'sine',.04,0,.08)}});
    spObj('Scan 3 worlds to restore the star chart ('+SP.sc.length+'/3)');
    if(SP.sc.length>=3){SP.xs=1;api.store();say(api,'Elder Calamaro',['The chart glows again! The way home is clear.','But bad news, cadet. The Federal Cephalopod Bureau Space Force caught three of our young cadets.','They are caged in the Squid Nebula. Free them, and mind the patrols.'])}return 0}
  SP.cf=SP.cf||[];XK.cages.forEach((c,i)=>{if(!SP.cf.includes(i)&&Math.hypot(P.x-c.x,P.y-c.y)<26){SP.cf.push(i);api.store();starCoin(100,c.x,c.y,'RESCUE');fly.push({x:c.x,y:c.y,t:0});api.toast(['Cadet Squeaks is free!','Cadet Bloop is free!','Cadet Tinyink is free!'][i]);api.tone(523,.1,'triangle',.05);api.tone(784,.15,'triangle',.05,0,.08)}});
  spObj('Free the 3 SSF cadets caged in the Squid Nebula ('+SP.cf.length+'/3)');
  if(SP.cf.length>=3){SP.xs=2;api.store();say(api,'Cadet Squeaks',['You came for us! The FCB Space Force put us in a BIRDCAGE. We are squids!','We will fly back to the satellite. Squidonia is just past the nebula. Go!']);return 0}return 0};
Q.spaceTarget=function(){if(!XK)return null;const SP=XV.SP,P=XV.P;if((SP.xs|0)>=2)return null;
  const t=!SP.xs?nearest(P,XK.worlds.filter((w,i)=>!(SP.sc||[]).includes(i)).map(([,w])=>w)):nearest(P,XK.cages.filter((c,i)=>!(SP.cf||[]).includes(i)));
  return t?[t.x,t.y-(t.r?t.r+30:0)]:null};
Q.sideTarget=function(act){if(act!=='space'||!XK)return null;const q=qs(XV.api),SP=XV.SP,P=XV.P,L=[],pp=q.pen||{s:0},sa=q.sat||{got:[]};
  if(SP.obj>=1&&sa.got.length<3)XK.sats.forEach((s,i)=>{if(!sa.got.includes(i))L.push(s)});
  if(SP.obj>=3&&pp.s<3)L.push(pp.s===1?XK.glorp:XK.zib);
  const t=nearest(P,L);return t?[t.x,t.y]:null};
function spaceSide(){const api=XV.api,P=XV.P,SP=XV.SP,q=qs(api);if(P.dead||XV.CUT)return;
  const sa=q.sat=q.sat||{got:[]};if(SP.obj>=1&&sa.got.length<3){XK.sats.forEach((s,i)=>{if(!sa.got.includes(i)&&near(P,s,26)){sa.got.push(i);api.store();starCoin(40,s.x,s.y,'REBOOTED');api.tone(880,.06,'square',.03);api.tone(1320,.08,'square',.03,0,.07);api.toast('Satellite rebooted ('+sa.got.length+'/3)')}});
    if(sa.got.length>=3){starCoin(100,P.x,P.y,'GROUND CONTROL');api.pearl&&api.pearl(1,P.x,P.y);(api.radio||api.toast)('Ground Control','All satellites back online! Somewhere on Earth, a grandma can watch her cooking show again. Thank you, squid.')}}
  const pp=q.pen=q.pen||{s:0};if(SP.obj>=3){
    if(pp.s===0&&near(P,XK.zib,50)){pp.s=1;api.store();say(api,'Zib',['Hi! I am Zib. My pen pal Glorp lives on the ice moon.','Space mail takes four hundred years. You look faster than that.','Can you take my letter? It has a drawing of a rock. A really good rock.'])}
    else if(pp.s===1&&near(P,XK.glorp,50)){pp.s=2;api.store();say(api,'Glorp',['A letter from Zib! A rock! Best rock I have ever seen.','Please take my reply back. I drew you in it. You are the pink blob.'])}
    else if(pp.s===2&&near(P,XK.zib,50)){pp.s=3;api.store();starCoin(150,P.x,P.y,'PEN PALS');api.pearl&&api.pearl(1,P.x,P.y);say(api,'Zib',['Glorp wrote back! And there is a drawing of a squid. Is that... you?','You are officially the fastest mail in the galaxy. Take this pearl!'])}}}
function spaceDraw(){const X=XV,g=X.ctx,cx=X.camX,cy=X.camY,W=X.W,H=X.H,F=X.F,SP=X.SP,q=qs(X.api),on=(x,y)=>x>-30&&x<W+30&&y>-30&&y<H+30;
  if(SP.obj===4&&SP.xs===1)XK.cages.forEach((c,i)=>{const x=c.x-cx,y=c.y-cy;if(!on(x,y))return;const fr=(SP.cf||[]).includes(i);if(!fr)blitC(g,CADET,x,y+1+((F>>4)%2));blitC(g,CAGE,x,y);if(fr){g.globalAlpha=.5;blitC(g,CAGE,x,y);g.globalAlpha=1}});
  for(let i=fly.length-1;i>=0;i--){const f=fly[i];f.t++;f.x-=2.5;f.y+=Math.sin(f.t*.1)*1-1.2;const x=f.x-cx,y=f.y-cy;if(f.t>200){fly.splice(i,1);continue}if(on(x,y))blitC(g,CADET,x,y)}
  const sa=q.sat||{got:[]};if(SP.obj>=1)XK.sats.forEach((s,i)=>{const x=s.x-cx,y=s.y-cy+Math.sin(F*.02+i)*2;if(!on(x,y))return;const ok=sa.got.includes(i);blitC(g,SAT,x,y);g.fillStyle=ok?((F>>4)%2?'#7ee081':'#2f7a3a'):'#ff3b3b';g.fillRect(Math.round(x)-1,Math.round(y)-6,2,2);if(!ok&&(F>>3)%4===0){g.fillStyle='#ffffff';g.fillRect(Math.round(x)+5,Math.round(y)-8,1,1)}});
  if(SP.obj>=3){const pp=q.pen||{s:0};for(const [o,sp,want] of[[XK.zib,ZIB,pp.s===0||pp.s===2],[XK.glorp,GLORP,pp.s===1]]){const x=o.x-cx,y=o.y-cy+((F>>5)%2);if(!on(x,y))continue;blitC(g,sp,x,y);if(want)bang(g,Math.round(x),Math.round(y)-10,F)}
    if(pp.s===1||pp.s===2){const x=X.P.x-cx+10,y=X.P.y-cy-16;blitC(g,LET,x,y)}}
  const st=Q.sideTarget('space');if(st&&X.api.pointTo&&!X.P.dead&&!X.CUT&&!(SP.obj===4&&X.SP.xs!==2&&false))X.api.pointTo(st[0]-cx,st[1]-cy,'side')}
function spaceMissions(){if(!XV)return[];const SP=XV.SP,q=qs(XV.api),pp=q.pen||{s:0},sa=q.sat||{got:[]},L=[];
  if(SP.obj>=4){const xs=SP.xs|0,done=SP.obj>4||xs>=2;L.push({t:'Scan 3 worlds to restore the star chart ('+Math.min(3,(SP.sc||[]).length)+'/3)',state:done||xs>=1?'done':SP.obj===4?'active':'todo',side:false});
    L.push({t:'Free the 3 SSF cadets in the Squid Nebula ('+Math.min(3,(SP.cf||[]).length)+'/3)',state:done?'done':xs===1?'active':'todo',side:false})}
  L.push({t:'Reboot 3 dark satellites in low orbit ('+sa.got.length+'/3)',state:sa.got.length>=3?'done':SP.obj>=1?'active':'todo',side:true});
  L.push({t:pp.s===0?'Meet Zib on top of the dwarf planet':pp.s===1?'Pen pals: take Zib\'s letter to Glorp on the ice moon':pp.s===2?'Pen pals: bring Glorp\'s reply back to Zib':'Pen pals: delivered',state:pp.s>=3?'done':SP.obj>=3?'active':'todo',side:true});
  return L}
Q.missions=act=>act==='space'?spaceMissions():act==='sky'?skyMissions():[];
{const M=window.SPACE_MORE;if(M){const oi=M.init,ou=M.update,ow=M.world;
  M.init=function(v){if(oi)oi.call(M,v);XV=v;try{spaceBuild()}catch(e){console.error(e)}};
  M.update=function(){if(ou)ou.call(M);if(XK)try{spaceSide()}catch(e){console.error(e)}};
  M.world=function(){if(ow)ow.call(M);if(XK)try{spaceDraw()}catch(e){console.error(e)}}}}
})();
