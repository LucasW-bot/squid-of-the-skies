// seaside.js - Act I side missions (quest givers, teal side arrow, pearl rewards) and public-domain story easter eggs.
// Public-domain sources only: Verne (1870), Melville (1851), Stevenson (1883), Coleridge (1798), Andersen (1837).
// Cheap per frame: sprites built once, a few distance checks, everything culled with api.vis.
(window.SQUID_MODS=window.SQUID_MODS||[]).push(function(api){
'use strict';
const SY=api.SY,WH=api.WH,FB=api.FB,OL=api.OL,isFloor=api.isFloor;
const fn=k=>typeof api[k]==='function';
const sfx=(...a)=>{try{api.tone(...a)}catch(e){}};
const spr=(rows,pal)=>api.spr(rows,pal);
let ctx,W,H,cam={x:0,y:0},T=0,pl={x:0,y:0};

// ---------------- helpers: talk, rewards, placement ----------------
function talk(who,lines){lines=[].concat(lines);if(fn('dialog'))api.dialog(who,lines,false);else{api.toast(who+': '+lines[0]);if(lines.length>1)api.toast(who+': '+lines[lines.length-1])}}
function reward(pearls,shells,wx,wy){const sv=api.save;
  if(pearls){if(fn('pearl'))api.pearl(pearls,Math.round(wx-cam.x),Math.round(wy-cam.y));else{sv.pearls=(sv.pearls||0)+pearls;api.toast(`+${pearls} pearls`)}}
  if(shells){sv.shells=(sv.shells||0)+shells;api.toast(`+${shells} shells`)}
  api.store();[784,988,1175,1568].forEach((f,i)=>sfx(f,.25,'triangle',.05,0,i*.08))}
const disc=(t,d)=>{if(fn('discover'))api.discover(t,d)};
// floor x nearest the middle of [lo,hi] with real walkable seafloor
function spot(lo,hi){const mid=(lo+hi)>>1;for(let d=0;d<=(hi-lo)/2;d+=3)for(const x of [mid+d,mid-d])if(isFloor(x)&&FB[x]>SY+12)return x;return mid}
function onFloor(img,lo,hi,sink){const x=spot(lo,hi),w=img.width;let fy=1e9;for(let i=0;i<w;i++){const f=FB[x-(w>>1)+i];if(f<WH)fy=Math.min(fy,f)}if(fy>=1e9)fy=FB[x];
  return {img,x:x-(w>>1),y:fy-img.height+Math.min(sink??0,1),cx:x,cy:fy-(img.height>>1)}}
const near=(x,y,r)=>(pl.x-x)**2+(pl.y-y)**2<r*r;

// ---------------- sprites (all spr: house-style black outline) ----------------
const P_={k:'#111111',w:'#ffffff'};
const sCrabCap=spr(["....kkkkkkk.....","...kkkkwkkkk....","..kkkkkkkkkkk...","...k.ww.kk.k....","r...rwprkkrr...r","rr.rrrrrrrrrr.rr",".rrrrrrrrrrrrrr.","...rrrrrrrrrr...","..r.r.r..r.r.r..",".r..r.r..r.r..r."],{k:'#2a2433',w:'#ffffff',p:'#111111',r:'#e8402a'});
const sShelly=[0,1].map(f=>spr(["......pppp..",".....pPPPPp.",(f?"w.w.":"w..w")+"pPPpPPPp",(f?"k.k.":"k..k")+"pPPPPPPp","oooopppppppp","oooooo......",f?"o.o.o.......":".o.o.o......"],{p:'#d8708a',P:'#f4a0b8',o:'#ff8a3d',w:'#ffffff',k:'#111111'}));
const sNed=[0,1].map(f=>spr(["...............bbbbbbb........","............bbbbbbbbbbbbb.....","wwwwwwwww..bbbbbbbbbbbbbbbbb..b","..........bbkbbbbbbbbbbbbbbbbbb","...........bbbbbbbbbbbbbbbbb.."+(f?".":"b"),".............llllllllll........",f?"..............l..l............":".............l..l............."],{b:'#8fa2b8',l:'#dfe8f0',w:'#f2e6c0',k:'#111111'}));
const sMama=[0,1].map(f=>spr(["......ggggggg.......","....gGGgGGgGGg......","...gGGgGGgGGgGg..hh.","..gGGgGGgGGgGGgg.hkh",".ggggggggggggggghhhh",f?"..ff..........ff.hh.":"...ff........ff..hh.",f?".ff............ff...":"..ff..........ff...."],{G:'#3a9a5a',g:'#2a7040',h:'#8acb6a',f:'#7ab85a',k:'#111111'}));
const sBaby=[0,1].map(f=>spr(["..GGG....",".GgGgG.hk","GGGGGGGhh",f?".f...f...":"f.....f.."],{G:'#4ab86a',g:'#2a7040',h:'#9adb7a',f:'#8ac86a',k:'#111111'}));
const sMap=spr([".pppppp","ppkpppp","pppprpp","pkpppkp","ppprppp","pppppp."],{p:'#e8d6a0',k:'#8a6a3a',r:'#c8302a'});
const sChest=spr([".bbbbbbbbbb.","bBBBBBBBBBBb","bBBBByyBBBBb","yyyyyykyyyyy","bBBBByyBBBBb","bBBBBBBBBBBb","bbbbbbbbbbbb"],{b:'#6a3a1a',B:'#9a5a2a',y:'#ffd23f',k:'#111111'});
const sX=spr(["r...r",".r.r.","..r..",".r.r.","r...r"],{r:'#e02a2a'});
const sCan=spr([".ss.","ssss","rrrr","rwwr","rrrr","ssss"],{s:'#b8c0c8',r:'#d0302a',w:'#ffffff'});
const sBoot=spr(["..bbb...","..bbb...","..bbb...","..bbb...",".bbbb...","bbbbbbbb","kkkkkkkk"],{b:'#7a4a22',k:'#3a2410'});
const sConch=spr(["....pppp....","..pPPPPPpp..",".pPPpppPPPp.","pPPpPPpPPPPp","pPPPpppPPPpp",".pPPPPPPPpp.","...pppppp..."],{p:'#e88aa0',P:'#ffd0dc'});
const sPage=spr(["wwwww","wkkkw","wwwww","wkkww","wwwww","wkkkw"],{w:'#f4eedc',k:'#5a5a7a'});
const sExc=spr(["yy","yy","yy","yy","..","yy"],{y:'#ffd23f'}),sQ=spr([".yyy.","y...y","...y.","..y..",".....","..y.."],{y:'#ffd23f'});
// eggs
const organRows=(()=>{const W_=31,hs=[10,13,16,19,22,19,16,22,25,22,16,19,22,19,16,13];const r=[];
  for(let y=0;y<27;y++){let s='';for(let x=0;x<W_;x++){const pi=(x-0)>>1,top=27-8-hs[Math.min(pi,hs.length-1)];
    s+=y>=19?(y===19||y===26?'d':y===20?'D':(y>=21&&y<=23)?(x%2?'k':'w'):'D'):(x%2===0&&pi<hs.length&&y>=top+8)?(y===top+8?'k':'g'):'.'}r.push(s)}return r})();
const sOrgan=spr(organRows,{g:'#e0b040',k:'#3a2a10',d:'#4a2a18',D:'#6a3a22',w:'#f4f0e0'});
const sAlb=[0,1].map(f=>spr(["...............ww.",".....kkkkk.....wkwy",f?"..wwwwwwwwwwwwwww.y":".wwwwwwwwwwwwwwww.y","kkkkkkwwwwwwwww....",".wwwwwwwwwwwwww...."],{w:'#f4f4f0',k:'#2a2a30',y:'#f0c040'}));
const sMer=[0,1].map(f=>spr(["...hhhh.......","..hhhhhh......",".hhsssshh.....",".hskssksh.....",".hsssssshh....",".hhssmsshh....",".hh.ss..hh....","hhsccccshh....","h.sccccs.hh...","..ssssss......","...ttttt......","...tttttt.....","....ttttt.....",".....tttt.....","......tttt....",f?".......ttt.f..":".......ttt..f.",f?"........tttff.":"........tttfff",f?"..........tf..":".........tt.f."],{h:'#f0d890',s:'#f4c8a0',k:'#111111',m:'#c86070',c:'#ff8aa0',t:'#2ab0a0',f:'#7ae8d8'}));
const sRock=spr(["....gggggggg....","..gggGgggggGgg..",".ggGggggggggGgg.","gggggggGgggggggg","gggGggggggggGggg"],{g:'#6a6a7a',G:'#8a8a9a'});
const sHarp=spr(["..r..",".r.r.","..r..","..w..","..w..","..w..","..w..","..w..","..w..","..w..","..w..","..w..","..w..","..w..","..w..","..i..",".iii.","iiiii","i.i.i"],{r:'#c8b070',w:'#8a5a2a',i:'#9aa0b0'});
const sCheese=spr(["..yyyyyyyy..",".yyyhyyyyyyy","yyhyyyyyhyy.","YYYYYYYYY...","YYYYYYYYYYYY","YYYYYYYYYYYY"],{y:'#ffe060',h:'#e0b030',Y:'#f0c840'});
const sLeg=spr(["bbbbb","bkkkb","bbbbb",".www.",".www.",".www.",".www.","..ww.","..ww.","..ww.","..ww.","..ww.","..w..","..w..","..w.."],{b:'#5a3a22',k:'#c9a227',w:'#f0ead0'});
// distance digits for the teal arrow (3x5 glyphs, spr adds the outline)
const GL={'0':'###,#.#,#.#,#.#,###','1':'.#.,##.,.#.,.#.,###','2':'###,..#,###,#..,###','3':'###,..#,.##,..#,###','4':'#.#,#.#,###,..#,..#','5':'###,#..,###,..#,###','6':'###,#..,###,#.#,###','7':'###,..#,..#,.#.,.#.','8':'###,#.#,###,#.#,###','9':'###,#.#,###,..#,###','m':'.....,##.#.,#.#.#,#.#.#,#.#.#',',':'.,.,.,#,#'};
const GS={};for(const k in GL)GS[k]=spr(GL[k].split(','),{'#':'#bff8ee'});

// ---------------- world placement ----------------
const turtleMama=onFloor(sMama[0],470,700,2),turtleBaby={x:0,y:0,home:null};
{const x=spot(7440,7540);turtleBaby.home=[x,FB[x]-40];turtleBaby.x=x;turtleBaby.y=FB[x]-40}
const capn=onFloor(sCrabCap,9180,9260,2),shelly=onFloor(sShelly[0],6760,6840,2);
const ned={img:sNed[0],x:7660,y:SY+70,cx:7675,cy:SY+73};
const mp1=onFloor(sMap,9040,9080,1),mp2=onFloor(sMap,10480,10540,1),mp3=onFloor(sMap,14420,14560,1),xSpot=onFloor(sChest,9860,9920,1);
const can=onFloor(sCan,7870,7910,1),boot=onFloor(sBoot,7250,7290,1),conch=onFloor(sConch,5340,5420,1);
const pg1=onFloor(sPage,3420,3480,1),pg2=onFloor(sPage,4920,4990,1),pg3=onFloor(sPage,12480,12620,1);

// ---------------- side missions ----------------
// a step: {t text, at:[x,y] or the giver, item: placed sprite shown while the step is current, carry: sprite carried, say lines}
const M=[
 {id:'treasure',name:'X marks the spot',who:"Cap'n Pinch",g:capn,img:()=>sCrabCap,
  intro:["Arr! A squid! Just what I need. Someone with ARMS.","I tore me treasure map in three and hid the bits. For safety.","Then I forgot where. Also for safety.","One bit's past the seamount, one's in the midnight canyon, one's up in the frozen sea. Fetch 'em!"],
  steps:[{t:'Find map piece 1, east of the seamount',it:mp1,say:['Piece one! It shows... a lot of water.']},
   {t:'Find map piece 2 in the Midnight canyon',it:mp2,say:['Piece two. There is a drawing of a crab. Handsome fellow.']},
   {t:'Find map piece 3 in the Frozen sea',it:mp3,say:['Piece three! The X is in the Pirate\'s cove, east of the galleon.']},
   {t:'Dig up the treasure at the X in the Pirate\'s cove',it:xSpot,say:['A chest! Cap\'n Pinch said keep whatever is inside. He just wanted to win the argument.']}],
  done:()=>{reward(3,150,xSpot.cx,xSpot.cy);disc("Flint's treasure",EG.flint)}},
 {id:'crab',name:'A bigger shell',who:'Shelly',g:shelly,img:()=>sShelly[(T*3|0)%2],
  intro:["Psst. Squid. I have outgrown my shell. It pinches. Everywhere.","Hermit crabs move house when they grow. Real ones queue up and swap.","Bring me something roomy? I have very high standards."],
  steps:[{t:'Grab the tin can on the reef',it:can,say:['A tin can. Classy. Let\'s see what Shelly thinks.']},
   {t:'Bring the tin can to Shelly',g:1,carry:sCan,say:['It smells like sardines. I am a crab, not a sandwich.','Try again. Maybe that boot in the kelp?']},
   {t:'Grab the old boot in the kelp forest',it:boot,say:['An old boot. Roomy, at least.']},
   {t:'Bring the boot to Shelly',g:1,carry:sBoot,say:['A boot? Do I look like I have a FOOT?','Fine. There is a big conch on the twilight shelf. Nobody swims that deep. Except you.']},
   {t:'Grab the big conch on the Twilight shelf',it:conch,say:['A big pink conch. This could be the one.']},
   {t:'Bring the conch to Shelly',g:1,carry:sConch,say:['Ooh. Roomy. It even has an echo. ECHO. Echo.','Take these pearls. I found them under the sofa. I do not have a sofa.']}],
  done:()=>reward(2,40,shelly.cx,shelly.cy)},
 {id:'nemo',name:"The captain's logbook",who:'Ned the narwhal',g:ned,img:()=>sNed[(T*2|0)%2],
  intro:["Ahoy. Sailors used to think a famous submarine was a giant narwhal. Like me!","I am not a submarine. Please stop asking.","Its captain's logbook pages scattered when it sank. Find all three for me?"],
  steps:[{t:'Find a logbook page on the Abyssal plain',it:pg1,say:['A soggy page: "We dive at noon. The organ needs tuning."']},
   {t:'Find a logbook page by the Volcano rift',it:pg2,say:['Another page: "Giant squid at the window again. Very rude."']},
   {t:'Find the last page by the iron submarine in the Frozen abyss',it:pg3,say:['The last page, by the old iron submarine: "Mobilis in mobili."']},
   {t:'Bring the pages to Ned the narwhal',g:1,carry:sPage,say:['All three! Wait. Was the narwhal guess wrong all along? Huh.','Keep the pearls. I would hold them, but... no hands.']}],
  done:()=>{reward(3,0,ned.cx,ned.cy);disc("Nemo's logbook",EG.log)}},
 {id:'turtle',name:'Lost little turtle',who:'Mama Tortuga',g:turtleMama,img:()=>sMama[(T*2|0)%2],
  intro:["Oh, a squid! Have you seen my baby? Small, green, very bad at directions.","Sea turtles come back to the beach where they hatched. Mine swam to the kelp forest instead.","Please bring my little one home. I would go myself, but I am very, very slow."],
  steps:[{t:'Find the baby turtle in the Kelp forest',at:turtleBaby.home,say:['Found the baby turtle! It is following you. Lead it home to the beach.']},
   {t:'Lead the baby turtle back to Mama Tortuga at the beach',g:1,say:['My baby! You smell like kelp. Bath time.','Thank you, squid. Take these. Mind the pinchy crabs on the way back.']}],
  done:()=>reward(2,60,turtleMama.cx,turtleMama.cy)}];
const EG={flint:"In Treasure Island (1883), Captain Flint's map marks the treasure with red crosses. Real pirates very rarely buried theirs.",
  log:"Captain Nemo's motto was Mobilis in mobili: moving within the moving element. The 20,000 leagues of the title are a distance travelled, not a depth."};
if(fn('addDisc')){api.addDisc("Flint's treasure",EG.flint);api.addDisc("Nemo's logbook",EG.log)}
const sv=api.save;if(!sv.side||typeof sv.side!=='object')sv.side={};
for(const m of M)if(!sv.side[m.id])sv.side[m.id]={st:0};
const st=m=>sv.side[m.id].st,isDone=m=>st(m)>m.steps.length;
const tgtOf=(m,s)=>s.g?[m.g.cx,m.g.cy]:s.it?[s.it.cx,s.it.cy]:s.at;
let cool=0;
function questTick(){if(cool>0){cool--;return}
  for(const m of M){const k=st(m);
    if(k===0){if(near(m.g.cx,m.g.cy,34)){sv.side[m.id].st=1;sv.side.track=m.id;api.store();talk(m.who,m.intro);api.toast('Side quest: '+m.name);nextHint(m);sfx(660,.15,'triangle',.05);sfx(990,.2,'triangle',.05,0,.1);cool=30}continue}
    if(k>m.steps.length)continue;const s=m.steps[k-1],[tx,ty]=tgtOf(m,s);
    if(near(tx,ty,s.g?34:26)){sv.side[m.id].st=k+1;sv.side.track=m.id;sfx(880,.12,'square',.04);sfx(1320,.16,'square',.04,0,.06);
      if(s.say)talk(s.g?m.who:'Squid',s.say);if(k+1>m.steps.length){api.toast('Side quest done: '+m.name);m.done()}else nextHint(m);api.store();cool=30;return}}}
function nextHint(m){const s=m.steps[st(m)-1];if(!s)return;const [tx,ty]=tgtOf(m,s);api.toast(`Side: ${s.t} (${Math.round(Math.hypot(tx-pl.x,ty-pl.y)/10).toLocaleString('en-US')} m)`)}
function tracked(){let m=M.find(q=>q.id===sv.side.track&&st(q)>0&&!isDone(q));if(!m)m=M.find(q=>st(q)>0&&!isDone(q));return m}

// ---------------- easter eggs ----------------
const egOrgan=onFloor(sOrgan,888,888,3),egHarp=onFloor(sHarp,1092,1092,6),egCheese=onFloor(sCheese,3668,3668,1),egLeg=onFloor(sLeg,6160,6160,4);
const egRock=onFloor(sRock,13844,13844,2),egMer={img:sMer[0],x:egRock.x+1,y:egRock.y-sMer[0].height+6};egMer.cx=egMer.x+7;egMer.cy=egMer.y+10;
const egAlb={x:2800,y:SY,cx:2800,cy:SY};
const sRings=spr([".kkk...kkk...kkk.","kyyyk.kyyyk.kyyyk","ky.yk.ky.yk.ky.yk","kyyyk.kyyyk.kyyyk",".kkk...kkk...kkk."],{k:OL,y:'#ffd23f'});
const sFlask=spr(["..kkk..","..kwk..","..kwk..",".kwwwk.","kgggggk","kgbgggk","kggggbk",".kkkkk."],{k:OL,w:'#d8f0ff',g:'#3fe07a',b:'#c8ffd8'});
const sBrace=spr([".kkkkkkk.","kpyblgrok","k.......k","kopygbrlk",".kkkkkkk."],{k:OL,p:'#ff6fae',y:'#ffd23f',b:'#3fa9ff',l:'#c77dff',g:'#3fe07a',r:'#ff4060',o:'#ff9a1f'});
const sCube=spr(["kkkkkkkkk","kgggGgggk","kGgggggGk","kdddgdddk","kdddddDdk","kdDdddddk","kddddDddk","kkkkkkkkk"],{k:OL,g:'#5fbf3f',G:'#3f9a2a',d:'#8a5a32',D:'#5e3a1e'});
const sFlop=[0,1].map(f=>spr(f?["..kkkk..k","kkooooukk","kowoooook","kkoooook.",".kkkk...."]:["k..kkkk..","kkuooookk","kooooowok",".kooooookk","....kkkk.."].map(r=>r.padEnd(10,'.').slice(0,10)),{k:OL,o:'#ff8a3a',u:'#ffd23f',w:'#ffffff'}));
const sOrb=spr([".kkkkk.","kooooyk","korooyk","kooorok","korooook".slice(0,7),"kooooook".slice(0,7),".kkkkk."],{k:OL,o:'#ff9a1f',r:'#e02030',y:'#fff3b0'});
const sFoot=spr(["k.k.k.k.","kskskskk","kssssssk",".kssssk.",".kssssk.",".kssssk.","..kkkk.."],{k:'#3a2a1a',s:'#b89a6a'});
const egFlop=onFloor(sFlop[0],7500,7560,1),egOrb=onFloor(sOrb,9930,9990,1),egFoot=onFloor(sFoot,790,850,1);
const sBar=spr(["kk.......kk","kpk.....kpk","kpkkkkkkkpk","kpgggggggpk","kpkkkkkkkpk","kpk.....kpk","kk.......kk"],{k:OL,p:'#e8e0d0',g:'#9aa6b8'});
const sCubeP=spr(["kkkkkkk","krywgbk","kbgrwyk","kwobyrk","kgyrobk","kkkkkkk"],{k:OL,r:'#e02030',y:'#ffd23f',w:'#ffffff',g:'#3fae4a',b:'#3f6aff',o:'#ff8a1f'});
const sLoaf=spr(["..kkkkkk..",".kbbbbbbk.","kbrbbrbbbk","kbbbrbbrbk","kbbbbbbbbk",".kkkkkkkk."],{k:OL,b:'#d9a25a',r:'#a8424a'});
const sTicket=spr(["kkkkkk","kwwwwk","kwkkwk","kwwwwk","kwkkwk","kwwwwk","kkkkkk"],{k:OL,w:'#fff6dc'});
const sTablet=spr([".kkkkkk.","kssssssk","kskksksk","kssssssk","kskskkks","kssssssk","kkkkkkkk"].map(r=>r.slice(0,8)),{k:OL,s:'#a8a090'});
const sBuck=spr([".kkkk.","kbbbbk","kbtbbk","kbbbbk",".kkkk."],{k:OL,b:'#6a3a1a',t:'#d9b98a'});
const egBar=onFloor(sBar,2380,2440,1),egCubeP=onFloor(sCubeP,3180,3240,1),egLoaf=onFloor(sLoaf,8580,8640,1),egTicket=onFloor(sTicket,10560,10620,1),egTablet=onFloor(sTablet,5020,5080,1),egBuck=onFloor(sBuck,12780,12840,1);
const sTri=spr(["......kkkk......","......kwwk......","..kkkkkkkkkkkk..",".kyyyyyyyyyyyyk.","kyyyyyyyyyyyyyyk","kyyyyyyyyyyyyyyk",".kyyyyyyyyyyyyk.","..kkkkkkkkkkkk..","......kgk.......",".....kgggk......",".....kgbgk......",".....kgggk......","......kkk......."].map(r=>r.padEnd(16,'.').slice(0,16)),{k:OL,w:'#e8ecf2',y:'#f2c94a',g:'#9aa6b8',b:'#7fe8ff'});
const egTri=(()=>{let bx=1150;for(let x=1150;x<1850;x+=5)if(FB[x]<WH&&FB[x]>FB[bx])bx=x;return onFloor(sTri,bx-12,bx+12,2)})();
const sStraw=spr(["....kkkkk....","...kyyyyyk...","...krrrrrk...","kkkkyyyyykkkk","kyyyyyyyyyyyk",".kkkkkkkkkkk."],{k:OL,y:'#f2d06a',r:'#d81e2a'});
const sRamen=spr(["..k..k..k...","..k..k..k...","kkkkkkkkkkkk","kbbpwbbgbbbk","kbbwpbbbbegk",".kwwwwwwwwk.","..kwwwwwwk..","...kkkkkk..."],{k:OL,b:'#e8c27a',p:'#ff8ac8',w:'#f4f4f4',g:'#3fae4a',e:'#ffd23f'});
const sNote=spr(["kkkkkkkk","kbbbbbbk","kbwwwwbk","kbbbbbbk","kbbbbbbk","kbbbbbbk","kkkkkkkk"],{k:'#55555f',b:'#1a1a1a',w:'#e8e8e8'});
const sCheck=spr(["kkkkkkkkkk","kgbgbgbgbk","kbgbgbgbgk","kgbgbgbgbk","kkkkkkkkkk","...kgk....","...kbk...."].map(r=>r.padEnd(10,'.')),{k:OL,g:'#2a8a5a',b:'#1a1a1a'});
const sFinger=spr(["..kkk..",".kpppk.","kpwpppk","kppppk.","kpppk..","kpppk..",".kkk..."],{k:OL,p:'#8a5a7a',w:'#c9a0b8'});
const egStraw=onFloor(sStraw,2680,2740,1),egRamen=onFloor(sRamen,4680,4740,1),egNote=onFloor(sNote,8050,8100,1),egCheck=onFloor(sCheck,10070,10110,1),egFinger=onFloor(sFinger,12080,12140,1);
const egRings=onFloor(sRings,5620,5700,1),egFlask=onFloor(sFlask,4300,4360,1),egBrace=onFloor(sBrace,7960,8010,1),egCube=onFloor(sCube,11250,11320,1);
const EGGS=[
 {t:"Captain Nemo's organ",d:"In Jules Verne's 1870 novel Twenty Thousand Leagues Under the Sea, Captain Nemo plays a pipe organ aboard his submarine, the Nautilus.",o:egOrgan,r:70},
 {t:'The albatross',d:"In Coleridge's 1798 poem The Rime of the Ancient Mariner, a sailor shoots an albatross and curses his ship. Real wandering albatrosses have the widest wings of any living bird.",o:egAlb,r:70},
 {t:'The little mermaid',d:"Hans Christian Andersen wrote The Little Mermaid in 1837. In his story she trades her voice for legs. Andersen was Danish, so a cold sea suits her. Swim close and she will sing for you.",o:egMer,r:50},
 {t:"Ned Land's harpoon",d:"In Verne's novel, Ned Land is a Canadian master harpooner. At first the whole world took the Nautilus for a giant narwhal.",o:egHarp,r:40},
 {t:"Ben Gunn's cheese",d:"In Treasure Island (1883), the marooned pirate Ben Gunn spent three years alone on the island, dreaming of cheese. Mostly toasted. Go on, take a bite.",o:egCheese,r:40},
 {t:'Useless flopping fish',d:'A small orange fish flopping around and doing absolutely nothing. Legend says that if you train it long enough, it turns into a terrifying sea serpent.',o:egFlop,r:40},
 {t:'Giant footprints',d:'Enormous footprints at the top of the great wall. Something very, very tall peeked over the edge. Best not to think about it.',o:egFoot,r:44},
 {t:'Barbell of clams',d:'A barbell loaded with clam-shell plates, abandoned on the ocean floor. Whoever left it definitely skipped leg day. Squids have no legs, so they always do.',o:egBar,r:42},
 {t:'Scrambled puzzle cube',d:'A six-colour puzzle cube, badly scrambled. An octopus down here can solve it in under ten seconds. It uses all eight arms, which feels like cheating.',o:egCubeP,r:40},
 {t:'Rolled sausage bread',d:"A loaf of rolled sausage bread, somehow still warm. It is Grandma's recipe. Nobody else is allowed to make it.",o:egLoaf,r:40},
 {t:'Order ticket',d:'A soggy kitchen ticket stuck to a rock: "Table 8, two calamari, rush." The squid has decided to decline this order.',o:egTicket,r:40},
 {t:'Word stone',d:'A stone tablet about the word "squid". It first shows up in English around the 1610s, and nobody knows where it came from. Even its name is mysterious.',o:egTablet,r:40},
 {t:'Lost buckeye',d:'A shiny brown buckeye nut with a pale spot, a very long way from Ohio. Somebody here is homesick.',o:egBuck,r:38},
 {t:'The Trieste',d:'In January 1960, Jacques Piccard and Don Walsh rode this deep-sea vessel to the bottom of the Challenger Deep, almost 11 km down, the deepest point in any ocean. The trip down took nearly five hours, and they spent about 20 minutes on the bottom.',o:egTri,r:60},
 {t:'Bowl of ramen',d:'A steaming bowl of ramen with a pink swirl of fishcake on top, at the bottom of the sea. Someone said never giving up is their way of life. Also, ramen.',o:egRamen,r:40},
 {t:'Black notebook',d:'A plain black notebook. Whatever you do, do not write anyone\'s name in it.',o:egNote,r:38},
 {t:'Checkered scarf',d:'A green and black checkered scarf caught on the coral. Its owner is very kind, very polite, and very good with a sword.',o:egCheck,r:40},
 {t:'Cursed finger',d:'A dried-up, slightly purple finger. It hums with bad energy. Under no circumstances should anyone eat it.',o:egFinger,r:38},
 {t:'Abandoned beaker',d:"A chemistry set by the volcano. Seawater is about 3.5% salt, mostly sodium chloride, and the vents here smell of hydrogen sulfide, like rotten eggs. The label says 'NaCl: never forget'.",o:egFlask,r:40},
 {t:"Ahab's ivory leg",d:"In Moby-Dick (1851), Captain Ahab lost his leg to the white whale and wore one carved from a sperm whale's jawbone.",o:egLeg,r:44}];
if(fn('addDisc'))for(const e of EGGS)api.addDisc(e.t,e.d);
if(fn('namePt')){for(const e of EGGS){const o=e.o;if(o===egAlb)continue;api.namePt({n:e.t,h:o.img?o.img.height:16,get:()=>o.img?[o.x+o.img.width/2,o.y+o.img.height/2]:[o.cx,o.cy]})}api.namePt({n:'Man-faced fish',h:9,get:()=>[odd.x,odd.y]})}
const found=new Set((sv.found||[]).filter(t=>EGGS.some(e=>e.t===t)));
let organNote=0;const ORG=[262,330,392,523,392,330,294,349,440,587,440,349];
function eggTick(){for(const e of EGGS){if(found.has(e.t))continue;const o=e.o;
    if(e.t==='The albatross'?(near(o.cx,o.cy,e.r)&&pl.y<SY+60):near(o.cx,o.cy,Math.min(e.r,34))){found.add(e.t);if(fn('discover'))api.discover(e.t,e.d,o.img?o.x+o.img.width/2:o.cx,o.img?o.y+o.img.height/2:o.cy,o.img?o.img.width:0,o.img?o.img.height:0);if(e.o===egOrgan)[262,330,392,523].forEach((f,i)=>sfx(f,1.2,'triangle',.035,0,i*.05))}}
  if(near(egOrgan.cx,egOrgan.cy,160)&&++organNote%36===0)sfx(ORG[(organNote/36|0)%ORG.length],.9,'triangle',.022)}

// ---------------- runtime ----------------
// ---- interactive: ship's bell (bump to ring) and whale-rib xylophone (swim over the ribs to play)
const sBell=spr(["....kk....","...kyyk...","..kyyyyk..","..kyyyyk..",".kyyyyyyk.",".kyyyyyyk.","kyyyyyyyyk","kkkkkkkkkk","....kk....","....kk...."],{k:OL,y:'#d9a83a'});
const sPost=spr(["kkkkkkkkkkkk","kbbbbbbbbbbk","kkkkkbbkkkkk","....kbbk....","....kbbk....","....kbbk....","....kbbk....","....kbbk....","....kbbk....","....kbbk....","....kbbk....","...kbbbbk...","..kkkkkkkk.."],{k:OL,b:'#6b4320'});
const up2=c=>{const d=document.createElement('canvas');d.width=c.width*2;d.height=c.height*2;const g=d.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,d.width,d.height);return d};const sPost2=up2(sPost),sBell2=up2(sBell);
const bellPost=onFloor(sPost2,9660,9720,0),bell={x:bellPost.x+12,y:bellPost.y+6,a:0,v:0,cd:0,n:0};
const RIBN=[392,440,523,587,659,784,880],ribX=(()=>{const o=onFloor(sPost,6900,6990,0);return o.cx-42})();
const ribs=RIBN.map((f,i)=>{const x=ribX+i*14,h=18+Math.round(Math.sin(i/(RIBN.length-1)*Math.PI)*22);let fy=1e9;for(let k=0;k<6;k++)fy=Math.min(fy,FB[x+k]);return{x,h,fy,f,lit:0,cd:0}});let ribPlayed=0;
if(fn('namePt')){api.namePt({n:"Ship's bell",h:24,get:()=>[bell.x+10,bell.y+12]});api.namePt({n:'Whale-rib xylophone',h:40,get:()=>[ribX+45,ribs[3].fy-20]})}
if(fn('addDisc')){api.addDisc("Ship's bell","An old ship's bell. Sailors rang it to mark time and to warn other ships in fog. Swim into it to ring it.");api.addDisc('Whale-rib xylophone','Whale ribs worn smooth by the current. Each one rings a different note when you swim across it.')}
const cheese={bites:0,cd:0},crumbs=[];
const mer={cd:0,notes:[],q:[]};const MEL=[659,784,880,784,659,587,659];
function interUpd(){
 if(cheese.cd>0)cheese.cd--;if(cheese.bites<3&&cheese.cd<=0&&Math.abs(pl.x-egCheese.cx)<16&&Math.abs(pl.y-egCheese.cy)<14){cheese.bites++;cheese.cd=50;sfx(180,.12,'square',.06);sfx(140,.1,'square',.05,0,.08);for(let i=0;i<8;i++)crumbs.push({x:egCheese.cx+(Math.random()-.5)*10,y:egCheese.cy,vx:(Math.random()-.5)*1.4,vy:-Math.random()*1.2,l:50});try{api.toast(cheese.bites<3?'Chomp! Ben Gunn would be furious.':'You ate all of Ben Gunn\'s cheese. Somewhere, a pirate weeps.')}catch(e){}}
 for(let i=crumbs.length-1;i>=0;i--){const c=crumbs[i];c.x+=c.vx;c.y+=c.vy;c.vy+=.04;if(--c.l<=0)crumbs.splice(i,1)}
 if(mer.cd>0)mer.cd--;if(mer.cd<=0&&Math.abs(pl.x-egMer.cx)<40&&Math.abs(pl.y-egMer.cy)<34){mer.cd=600;MEL.forEach((f,i)=>{sfx(f,.5,'sine',.05,0,i*.28);mer.q.push({t:i*17})})}
 for(let i=mer.q.length-1;i>=0;i--){if(--mer.q[i].t<=0){mer.notes.push({x:egMer.cx+4,y:egMer.cy-8,l:90,ph:Math.random()*6});mer.q.splice(i,1)}}
 for(let i=mer.notes.length-1;i>=0;i--){const n=mer.notes[i];n.y-=.45;n.x+=Math.sin(T*3+n.ph)*.4;if(--n.l<=0)mer.notes.splice(i,1)}
bell.v+=-bell.a*.03;bell.v*=.97;bell.a+=bell.v;if(bell.cd>0)bell.cd--;
 const bx=bell.x+10,by=bell.y+18;if(bell.cd<=0&&Math.abs(pl.x-bx)<18&&Math.abs(pl.y-by)<20){bell.cd=40;bell.v+=(pl.x<bx?.09:-.09);[784,1175,1568].forEach((f,i)=>sfx(f,1.6-i*.4,'sine',.05-i*.012));if(++bell.n===1&&fn('discover'))api.discover("Ship's bell",null,bx,by+2,20,20)}
 for(const r of ribs){if(r.lit>0)r.lit--;if(r.cd>0)r.cd--;if(r.cd<=0&&pl.x>=r.x-2&&pl.x<=r.x+8&&pl.y>r.fy-r.h-12&&pl.y<r.fy){r.cd=25;r.lit=20;sfx(r.f,.7,'triangle',.06);sfx(r.f*2,.35,'sine',.02);if(++ribPlayed===5&&fn('discover'))api.discover('Whale-rib xylophone',null,ribX+45,ribs[3].fy-22,100,46)}}}
function interDraw(){
 for(const c of crumbs){ctx.fillStyle='#ffe060';ctx.fillRect(sx(c.x),sy(c.y),2,2)}
 for(const n of mer.notes){const x=sx(n.x),y=sy(n.y);ctx.globalAlpha=Math.min(1,n.l/30);ctx.fillStyle=OL;ctx.fillRect(x-1,y-1,5,5);ctx.fillRect(x+3,y-8,2,8);ctx.fillStyle='#ff8ac8';ctx.fillRect(x,y,3,3);ctx.fillRect(x+3,y-7,1,7);ctx.fillRect(x+4,y-7,2,1);ctx.globalAlpha=1}
if(api.vis(bell.x,bell.y,60)){put(sPost2,bellPost.x,bellPost.y);const px=sx(bell.x+10),py=sy(bell.y);ctx.save();ctx.translate(px,py);ctx.rotate(bell.a);ctx.drawImage(sBell2,-10,0);ctx.restore()}
 if(api.vis(ribX+45,ribs[0].fy,120))for(const r of ribs){const x=sx(r.x),y=sy(r.fy);ctx.fillStyle=OL;ctx.fillRect(x-1,y-r.h-1,8,r.h+1);ctx.fillStyle=r.lit?'#fff3a0':'#e8dcc0';ctx.fillRect(x,y-r.h,6,r.h);ctx.fillStyle=r.lit?'#ffd23f':'#b8a888';ctx.fillRect(x+4,y-r.h,2,r.h)}}
// ---- above the waves (reachable once you have wings)
const sBal=['#ff4060','#ffd23f','#3fa9ff','#3fe07a','#c77dff'].map(c=>spr(["..kkk..",".kcccw.","kcccccw".replace('w','k'),"kcccccc".replace(/c$/,'k'),".kccck.","..kkk..","...k...","...k...","....k..","...k..."].map(r=>r.padEnd(7,'.').slice(0,7)),{k:OL,c,w:'#ffffff'}));
const sGull=[0,1].map(f=>spr(f?["..............","kk........kk..",".kwk....kwk...","..kwwkkwwk....","...kwwwwwwkok.","....kkkkkkyk..",".........y...."]:[".kk......kk...","kwwk....kwwk..","..kwk..kwk....","...kwwwwwwkok.","....kkkkkkk...",".........y....","........yy...."],{k:OL,w:'#f4f4f4',o:'#ff9a1f',y:'#ffd23f'}));
const sFry=spr(["k","y","y","y","k"],{k:OL,y:'#ffd23f'});
const sCloudF=spr(["....kkkk......","..kkwwwwkkk...",".kwwwwwwwwwk..","kwwkwwwwkwwwk.","kwwwwwwwwwwwwk","kwwwkkkkwwwwwk",".kwwwwwwwwwwk.","..kkkkkkkkkk.."],{k:OL,w:'#ffffff'});
const bal={x:4000,y:-90,pop:[0,0,0,0,0],n:0,fx:[]},gull={x:6600,y:-70,vx:.6,fry:1,fy:0,fvy:0,cd:0},cloudF={x:9800,y:-110};
if(fn('addDisc')){api.addDisc('Lost party balloons','Five party balloons that escaped a beach party. Pop them all, you menace.');api.addDisc('Seagull with a fry','A seagull carrying a stolen french fry. Bump it and it drops its prize, then glares at you forever.');api.addDisc('Judgy little cloud','A small cloud that looks like it is judging your choices. It probably is.')}
function airUpd(){for(let i=0;i<5;i++){if(bal.pop[i])continue;const bx=bal.x+(i-2)*12,by=bal.y+Math.sin(T*2+i)*3;if(Math.abs(pl.x-bx)<9&&Math.abs(pl.y-by)<10){bal.pop[i]=1;bal.n++;sfx(900,.08,'square',.06);sfx(300,.12,'sawtooth',.03);for(let k=0;k<10;k++)bal.fx.push({x:bx,y:by,vx:(Math.random()-.5)*2.4,vy:(Math.random()-.5)*2.4,l:40,c:['#ff4060','#ffd23f','#3fa9ff','#3fe07a','#c77dff'][k%5]});if(bal.n===5&&fn('discover'))api.discover('Lost party balloons',null,bal.x,bal.y,70,30)}}
 for(let i=bal.fx.length-1;i>=0;i--){const f=bal.fx[i];f.x+=f.vx;f.y+=f.vy;f.vy+=.05;if(--f.l<=0)bal.fx.splice(i,1)}
 gull.x+=gull.vx;if(gull.x>6900||gull.x<6300)gull.vx*=-1;gull.y=-70+Math.sin(T*1.3)*10;if(gull.cd>0)gull.cd--;
 if(gull.fry&&gull.cd<=0&&Math.abs(pl.x-gull.x)<14&&Math.abs(pl.y-gull.y)<12){gull.fry=0;gull.fy=gull.y+6;gull.fvy=0;gull.fx=gull.x+4;sfx(1200,.15,'square',.05);sfx(800,.2,'square',.05,0,.1);try{api.toast('SQUAWK! The seagull drops its fry and glares at you.')}catch(e){}if(fn('discover'))api.discover('Seagull with a fry',null,gull.x,gull.y,28,14)}
 if(!gull.fry&&gull.fy<SY+20){gull.fvy+=.05;gull.fy+=gull.fvy}
 if(Math.abs(pl.x-(cloudF.x+14))<22&&Math.abs(pl.y-(cloudF.y+8))<14&&fn('discover'))api.discover('Judgy little cloud',null,cloudF.x+14,cloudF.y+8,28,16)}
function airDraw(){if(api.vis(bal.x,bal.y,80)){for(let i=0;i<5;i++){if(bal.pop[i])continue;const bx=bal.x+(i-2)*12,by=bal.y+Math.sin(T*2+i)*3;api.blit(sBal[i],sx(bx)-3,sy(by)-3)}for(const f of bal.fx){ctx.fillStyle=f.c;ctx.fillRect(sx(f.x),sy(f.y),2,2)}}
 if(api.vis(gull.x,gull.y,60)){api.blit(sGull[(T*5|0)%2],sx(gull.x)-7,sy(gull.y)-4,gull.vx<0);if(gull.fry)api.blit(sFry,sx(gull.x)+(gull.vx<0?-5:4),sy(gull.y)+2);else if(gull.fy<SY+20)api.blit(sFry,sx(gull.fx),sy(gull.fy))}
 if(api.vis(cloudF.x,cloudF.y,40))api.blit(sCloudF,sx(cloudF.x),sy(cloudF.y))}
// ---- the man-faced fish: a weird, very fast fish with a human head that runs away
const sOdd=[0,1].map(f=>spr([
 "......kkkkk.........",
 ".....kHHHHHk........",
 "....kHsssssHkkkk....",
 "...kHsWksWkssbbbkk..",
 "kk.kssssnsssbbbbbbk."+"",
 "kbkkssmmmmssbbbbbbbk",
 "kbbkksssssskbbbbbbk.",
 "kbk..kkkkkk.kbbkkk..",
 "kk...........kk....."].map(r=>f?r.replace('kk.kss','kbbkss'):r),{k:OL,H:'#3a2414',s:'#f0c39a',W:'#ffffff',n:'#d9a07a',m:'#a8424a',b:'#8fa9b8'}));
const odd={x:7700,y:SY+380,vx:0,vy:0,f:1,tire:0,flee:0,cd:0,face:1,rest:0};
function oddFree(x,y){const xi=Math.round(x);if(xi<6200||xi>9400)return false;if(y<SY+50||y>FB[xi]-30)return false;return !(api.S&&api.S(xi,Math.round(y)))}
function oddUpd(){const dx=odd.x-pl.x,dy=odd.y-pl.y,d=Math.hypot(dx,dy)||1;
 if(odd.rest>0){odd.rest--;odd.flee=0;odd.vx*=.9;odd.vy*=.9;if(odd.rest===0)odd.tire=0}
 else if(d<240&&odd.tire>=300){odd.rest=150;try{if(d<260)api.toast('The man-faced fish is out of breath!')}catch(e){}}
 else if(d<240){odd.flee=1;odd.tire++;const sp=3.9+Math.sin(T*9)*.5;odd.vx+=(dx/d*sp-odd.vx)*.35;odd.vy+=(dy/d*sp*.85-odd.vy)*.35;if(--odd.cd<=0){odd.cd=25+(Math.random()*30|0);odd.vy+=(Math.random()<.5?-1:1)*2.4;odd.vx+=(Math.random()-.5)*1.5}}
 else{odd.flee=0;if(odd.tire>0)odd.tire-=d>260?3:.5;odd.vx+=(Math.sin(T*.3)*.6-odd.vx)*.02;odd.vy+=(Math.cos(T*.23)*.3-odd.vy)*.02}
 let nx=odd.x+odd.vx,ny=odd.y+odd.vy;if(!oddFree(nx,odd.y)){odd.vx*=-.6;nx=odd.x}if(!oddFree(nx,ny)){odd.vy*=-.6;ny=odd.y}if(!oddFree(nx,ny)){odd.x=7700;odd.y=SY+380}else{odd.x=nx;odd.y=ny}
 if(Math.abs(odd.vx)>.15)odd.face=odd.vx>0?1:-1;
 if(d<13){disc('Man-faced fish','A fish with a human face. It looked deeply offended that you caught it. In real life some carp have markings that look eerily like a human face.');if(!odd.got){odd.got=1;try{api.toast('The man-faced fish says: "Do you MIND?"')}catch(e){}}odd.tire=0;odd.x+=dx/d*60}}
function oddDraw(){if(!api.vis(odd.x,odd.y,40))return;const im=sOdd[(T*(odd.flee?14:4)|0)%2];api.blit(im,sx(odd.x)-10,sy(odd.y)-5,odd.face<0)}
if(fn('addDisc'))api.addDisc('Man-faced fish','A fish with a human face. It looked deeply offended that you caught it. In real life some carp have markings that look eerily like a human face.');
function update(){T=api.T;const p=api.player();pl.x=p.x;pl.y=p.y;if(api.P&&api.P.dead)return;oddUpd();interUpd();airUpd();
  egAlb.cx=2800+Math.sin(T*.05)*120;egAlb.x=egAlb.cx;
  const tm=M[3],k=st(tm);
  if(k===2){const tx=pl.x-18,ty=pl.y+6,d=Math.hypot(tx-turtleBaby.x,ty-turtleBaby.y);if(d>500){turtleBaby.x=tx;turtleBaby.y=ty}else{turtleBaby.x+=(tx-turtleBaby.x)*.05;turtleBaby.y+=(ty-turtleBaby.y)*.05}}
  else if(k>2){turtleBaby.x=turtleMama.cx+16;turtleBaby.y=turtleMama.y+sMama[0].height-6}
  else{turtleBaby.x=turtleBaby.home[0]+Math.sin(T*.7)*14;turtleBaby.y=turtleBaby.home[1]+Math.sin(T*1.3)*4}
  questTick();eggTick()}
const sx=x=>Math.round(x-cam.x),sy=y=>Math.round(y-cam.y);
function put(img,x,y,flip){if(api.vis(x,y,img.width+40))api.blit(img,sx(x),sy(y),flip)}
function draw(){ctx=api.ctx;W=api.W;H=api.H;cam=api.cam();T=api.T;oddDraw();interDraw();airDraw();
  for(const m of M){const k=st(m);
    put(m.img(),m.g.x,m.g.y+(m.g===ned?Math.round(Math.sin(T*1.5)*3):0),m.g===ned?false:m.g===capn?(T*.5|0)%2===0:false);
    if(k>0&&k<=m.steps.length){const s=m.steps[k-1];if(s.it){const b=s.it.img===sPage||s.it.img===sMap?Math.round(Math.sin(T*3)*1.5):0;put(s.it.img,s.it.x,s.it.y+b);if(s.it===xSpot)put(sX,xSpot.cx-2,xSpot.y+sChest.height-4)}}}
  if(st(M[3])<=2||isDone(M[3]))put(sBaby[(T*4|0)%2],turtleBaby.x-4,turtleBaby.y-2,st(M[3])===2?turtleBaby.x<pl.x-4:false);
  put(sOrgan,egOrgan.x,egOrgan.y);put(sHarp,egHarp.x,egHarp.y);if(cheese.bites<3&&api.vis(egCheese.x,egCheese.y,40)){const w=Math.round(sCheese.width*(1-cheese.bites/3));ctx.drawImage(sCheese,0,0,w,sCheese.height,sx(egCheese.x),sy(egCheese.y),w,sCheese.height)}put(sLeg,egLeg.x,egLeg.y);put(sFlop[(T*6|0)%2],egFlop.x,egFlop.y-((T*6|0)%2?3:0));put(sFoot,egFoot.x,egFoot.y);put(sBar,egBar.x,egBar.y);put(sCubeP,egCubeP.x,egCubeP.y);put(sLoaf,egLoaf.x,egLoaf.y);put(sTicket,egTicket.x,egTicket.y);put(sTablet,egTablet.x,egTablet.y);put(sBuck,egBuck.x,egBuck.y);put(sTri,egTri.x,egTri.y);put(sRamen,egRamen.x,egRamen.y);put(sNote,egNote.x,egNote.y);put(sCheck,egCheck.x,egCheck.y);put(sFinger,egFinger.x,egFinger.y);put(sFlask,egFlask.x,egFlask.y);
  put(sRock,egRock.x,egRock.y);put(sMer[(T*1.5|0)%2],egMer.x,egMer.y);
  // carried item on the squid
  for(const m of M){const k=st(m);if(k>0&&k<=m.steps.length&&m.steps[k-1].carry&&!(api.P&&api.P.dead)){const c=m.steps[k-1].carry;api.blit(c,sx(pl.x)-(c.width>>1),sy(pl.y)+10)}}}
function drawSurface(){cam=api.cam();T=api.T;put(sAlb[(T*2|0)%2],egAlb.x-9,SY-sAlb[0].height+3+Math.round(Math.sin(T*2)))}
function lights(L){cam=api.cam();
  for(const m of M)if(api.vis(m.g.cx,m.g.cy))L(sx(m.g.cx),sy(m.g.cy),34,.8);
  for(const m of M){const k=st(m);if(k>0&&k<=m.steps.length){const s=m.steps[k-1];if(s.it&&api.vis(s.it.cx,s.it.cy))L(sx(s.it.cx),sy(s.it.cy),22,.85)}}
  if(api.vis(egOrgan.cx,egOrgan.cy))L(sx(egOrgan.cx),sy(egOrgan.cy),50,.7);
  for(const o of [egHarp,egCheese,egLeg,egMer])if(api.vis(o.cx,o.cy))L(sx(o.cx),sy(o.cy),24,.6);
  if(api.vis(turtleBaby.x,turtleBaby.y))L(sx(turtleBaby.x),sy(turtleBaby.y),16,.6)}
function text(s,x,y){for(const ch of s){const g=GS[ch];if(!g)continue;api.blit(g,x,y);x+=g.width-1}}
function textW(s){let w=0;for(const ch of s)if(GS[ch])w+=GS[ch].width-1;return w}
function drawGlow(){ctx=api.ctx;W=api.W;H=api.H;cam=api.cam();T=api.T;const b=Math.round(Math.sin(T*6)*2);
  for(const m of M){const k=st(m);if(!api.vis(m.g.cx,m.g.cy,20))continue;
    const ret=k>0&&k<=m.steps.length&&m.steps[k-1].g,mk=k===0?sExc:ret?sQ:null;if(mk)api.blit(mk,sx(m.g.cx)-(mk.width>>1),sy(m.g.y)-mk.height-5+b)}
  const m=tracked();window.__OBJS=null;if(!m||(api.P&&api.P.dead))return;const s=m.steps[st(m)-1],[tx,ty]=tgtOf(m,s);window.__OBJS=[tx,ty,s.t];
  const px=sx(pl.x),py=sy(pl.y),qx=sx(tx),qy=sy(ty),d=Math.hypot(tx-pl.x,ty-pl.y);
  {if(typeof api.pointTo==='function')api.pointTo(qx,qy,'side');else if(qx>8&&qx<W-8&&qy>8&&qy<H-8){ctx.fillStyle='#3fa9ff';ctx.fillRect(qx-3,qy-15+b,7,5)}}
}
function missions(){const out=[];for(const m of M){const k=st(m);
  out.push({t:`${m.name}: meet ${m.who}`,state:k>0?'done':'active',side:true});
  m.steps.forEach((s,i)=>out.push({t:`${m.name}: ${s.t}`,state:k>i+1?'done':k===i+1?'active':'todo',side:true}))}return out}
const MOD={update,draw,drawSurface,lights,drawGlow,missions};
try{window.__QPTS=M.flatMap(m=>[[m.g.cx,m.g.cy]].concat(m.steps.map(s=>tgtOf(m,s)))).filter(q=>q&&isFinite(q[0]))}catch(e){}
if(window.DBG)window.DBG.seaside={mod:MOD,odd,bell,ribs,bal,gull,cloudF,tg:()=>M.map(m=>[[m.g.cx,m.g.cy]].concat(m.steps.map(s=>tgtOf(m,s)))),eggs:EGGS.map(e=>[Math.round(e.o.cx),e.o===egAlb?SY+20:Math.round(e.o.cy),e.t,e.o.x,e.o.y,e.o.img?e.o.img.width:0,e.o.img?e.o.img.height:0])};
return MOD;
});
