// mods/70-space-more.js - Act III (space): more to find.
// About 70 new discoveries spread over the whole act: real probes, moons and stars, funny drifting objects,
// nods to the ocean act, orbital night over Earth, rare events and three small flying challenges.
// It also gives the act's existing discoveries sentence-case names and clean notes.
// Hooks in through e/fixes-space.mjs: the act calls window.SPACE_MORE.init(view) when it is created, then
// update() every frame and bg() / planets() / world() at three depths while drawing. All world coordinates.
(function(){
'use strict';
const ACT='space';
// ---------------------------------------------------------------- codex: names and notes
// old discover name -> sentence-case name (saved finds under an old name are moved over on act start)
const REN={'Low Earth Orbit':'Low Earth orbit','The Asteroid Belt':'The asteroid belt','Gas Giant Calamarus':'Gas giant Calamarus','The Black Hole':'The black hole',
 'Orbital Station Kelp-1':'Orbital station Kelp-1','Moon Base Calamari':'Moon base Calamari','Mining Outpost':'Mining outpost','Ring Station':'Ring station','Nebula Buoy':'Nebula buoy','Last Outpost':'Last outpost',
 'Space Junk Field':'Space junk field','FCB Orbital Station':'FCB orbital station','Tranquility Landing Site':'Tranquility landing site','Dark Side of the Moon':'Far side of the Moon',
 'Dwarf Planet Squeres':'Dwarf planet Squeres','The Rings of Calamarus':'The rings of Calamarus','The Great Storm':'The great storm','Ice Moon Europuff':'Ice moon Europuff',
 'Star Nursery':'Star nursery','Event Horizon':'Event horizon','Lost & Found Orbit':'Lost and found orbit','Squid Space Force Satellite':'Squid Space Force satellite',
 'It is real!':'It is real','The Homeworld Star Chart':'The homeworld star chart','A comet!':'A comet','The Space Whale':'The space whale','The Elder of Squidonia':'The elder of Squidonia',
 'Netted!':'Netted','The FCB Director':'The FCB director','You beat Squid of the Skies!':'You beat Squid of the Skies'};
const NOTE={},ROWS=[];const row=(n,d)=>{NOTE[n]=d;ROWS.push(n)};
// the act's own discoveries
[['Low Earth orbit','The edge of space. Earth curves away below, satellites whiz past and the station takes visitors.'],
 ['The Moon','Grey dust, giant craters and an old landing site. Watch out for UFOs.'],
 ['The asteroid belt','Tumbling rocks everywhere. Bump them gently or they hurt.'],
 ['Gas giant Calamarus','A planet made of storms, with rings of ice. You can glide along its cloud tops.'],
 ['The Squid Nebula','A glowing cloud where stars are born. Something big is singing out here.'],
 ['Squidonia','The homeworld of the alien squids. It is real, and they seem very friendly.'],
 ['The black hole','Nothing escapes a black hole. Except, maybe, a very fast squid.'],
 ['Orbital station Kelp-1','A friendly station with free water. Fly right through the docking ring.'],
 ['Moon base Calamari','Domes full of water, and snacks. Helmets refill here.'],
 ['Mining outpost','Miners on a dwarf planet. They share their water.'],
 ['Ring station','A tiny station surfing the rings of Calamarus.'],
 ['Nebula buoy','A glowing beacon pumping fresh water into the fog.'],
 ['Squidonia City','Towers, domes and a whole lot of squids.'],
 ['Last outpost','The last water before the black hole. Fill up.'],
 ['Junk drones','Robots built from space junk. They bonk anything that moves.'],
 ['UFOs','Little green pilots with tractor beams. Dodge sideways out of the beam.'],
 ['Alien fighter squadron','They fly in threes and shoot in bursts. Boost away to lose them.'],
 ['Asteroid golems','Living rocks that throw rocks. Slow, but they hit hard.'],
 ['Void eels','Long, fast and hungry. They swim through nothing at all.'],
 ['FCB space shuttles','The Federal Cephalopod Bureau Space Force followed you into orbit.'],
 ['FCB agents','Black spacesuits, sunglasses, earpieces and net guns. In space.'],
 ['The Cosmic Kraken','A kraken as big as a moon, living by a black hole. Slaps, boosted rams and blasters all hurt it.'],
 ['Space junk field','Old rockets, bolts and lost gloves. Watch for junk drones.'],
 ['FCB orbital station','The Federal Cephalopod Bureau Space Force in orbit. Very black, very gold, very suspicious.'],
 ['Tranquility landing site','An old lander, a flag and footprints that will last a million years. No wind blows them away.'],
 ['Far side of the Moon','It is not dark all the time. It just never faces Earth.'],
 ['Dwarf planet Squeres','Too small to be a planet, too big to be a rock.'],
 ['The rings of Calamarus','Billions of chunks of ice, all racing around the planet.'],
 ['The great storm','A storm bigger than Earth that has been spinning for centuries.'],
 ['Ice moon Europuff','A frozen moon. There may be an ocean under the ice. Squid cousins, maybe.'],
 ['Star nursery','Baby stars glowing in the gas. They will shine for billions of years.'],
 ['Event horizon','Past this line not even light escapes. Keep boosting.'],
 ['Lost and found orbit','A rubber duck, a piano and another duck, circling forever.'],
 ['Squid Space Force satellite','Disguised as an old telescope. Inside: maps, tea and a portrait of Elder Calamaro.'],
 ['The space roadster','In 2018 a cherry-red electric car was launched toward Mars, a dummy at the wheel. It still circles the Sun.'],
 ['Laika the space dog','In 1957 she became the first animal to orbit the Earth.'],
 ['Belka and Strelka','In 1960 these two dogs spent a day in orbit and came home safely.'],
 ['Ham the chimp','In 1961 he flew into space, pulled his levers on cue and splashed down safely.'],
 ['Felicette the cat','In 1963 she became the only cat to fly to space, and she came back safe.'],
 ['The Zond 5 tortoises','In 1968 two tortoises became the first animals to fly around the Moon and come home.'],
 ['Tardigrades','In 2007 these tiny water bears survived ten days in open space. The toughest animals known.'],
 ['The Blorbonauts','A crew of wobbly blob aliens on a tiny saucer. They collect shiny things and hum all day.'],
 ['Planet Earth','Home. Somewhere down there is the ocean where it all started.'],
 ['It is real','The squid homeworld exists, just as the Squid Space Force always believed.'],
 ['Water bubbles','Floating blobs of water. Grab them to top up your helmet.'],['Ice comet chunks','Melt a chunk of comet ice and your helmet fills right up.'],['Helmet pearls','Pearls wearing tiny space helmets. Even they need water out here.'],
 ['The homeworld star chart','Left by an old expedition: a map with a squid drawn next to a faraway star.'],
 ['Satellites','They beam TV, weather and maps down to Earth.'],
 ['A comet','A dirty snowball from the edge of the solar system, trailing a tail millions of km long.'],
 ['Space jellyfish','They glow, they drift and they zap. Admire them from a distance.'],
 ['The space whale','It swims between the stars, singing songs that last for days.'],
 ['Friendly alien squids','Your long-lost cousins. They wave with all ten arms.'],
 ['The elder of Squidonia','The oldest squid in the galaxy. Wise, wrinkly and very kind.'],
 ['Mining drones','Busy little robots drilling for space metals. A bit shy.'],
 ['Netted','FCB net guns slow you down. Mash the thrusters to wriggle free.'],
 ['The FCB director','Boss of the Federal Cephalopod Bureau, now with a Space Force. Chased you across three acts, and is still filing the paperwork. Awkward.'],
 ['You beat Squid of the Skies','The Cosmic Kraken is gone, the FCB gave up and the homeworld is safe. A whole galaxy is left to explore.'],
 ['Astronauts on EVA','Spacewalking humans, tethered so they do not float away. They seem happy to see you.']].forEach(([n,d])=>row(n,d));

// ---------------------------------------------------------------- new things: [name, note, where, options]
// where: [x,y] world point, or {moon|dwarf|home: surface angle, h: height}, or null (custom condition)
const DEF=[
 // low Earth orbit
 ['Space telescope','It orbits above the air, so the stars do not twinkle. One famous one has flown since 1990.',[330,8640],{s:'tele',wob:.08}],
 ['Navigation satellite','About 30 of them circle 20,000 km up. Your phone listens to four at once to find you.',[2120,7600],{s:'navsat',wob:.1}],
 ['First satellite','In 1957 a shiny ball with four long antennas beeped its way around Earth for three weeks.',[170,8870],{s:'firstsat',wob:.15}],
 ['Lost tool bag','In 2008 a tool bag slipped away on a spacewalk. People on the ground watched it with binoculars.',[1820,8420],{s:'toolbag',spin:.01}],
 ['Lost glove','In 1965 the first American spacewalker lost a spare glove. It circled Earth for a month.',[660,9230],{s:'glove',spin:-.012}],
 ['Orange star orb','A glowing orange orb with little red stars inside, drifting through space. Supposedly there are six more scattered around, and finding them all grants a wish.',[3300,8200],{s:'starorb',wob:.2,r:120}],
 ['Perfectly cubic dirt','A block of dirt, perfectly square on every side, with grass on top, floating in space. Someone was clearly building something very, very tall.',[8700,4500],{s:'dirtcube',spin:.008,r:120}],
 ['Floating guitar','In 2013 an astronaut recorded a whole music video with a guitar on the space station. This one is still waiting for its encore.',[9800,3950],{s:'guitar',wob:.2,r:120}],
 ['Snow globe','A snow globe with a tiny Earth inside. Shake it and it snows on everyone.',[6200,5850],{s:'globe',wob:.15,r:120}],
 ['Red sports car in orbit','In 2018 a rocket company test-launched a cherry-red electric sports car into orbit around the Sun, with a dummy in a spacesuit at the wheel. Its stereo was looping a famous 1969 song about an astronaut drifting off into space. It is still out there.',[5600,7200],{s:'roadster',wob:.12,r:130}],
 ['Landing rocket booster','A rocket booster flying itself back down to land upright, so it can be used again. People thought it was impossible until 2015.',[2400,8900],{s:'booster',bob:4,r:130}],
 ['Astronaut ice cream','Freeze-dried ice cream, sold in museum gift shops. It crumbles and never melts. Perfect for space.',[1800,8650],{s:'icecream',wob:.25,r:110}],
 ['Space snowman','A snowman built on an ice moon. Its carrot nose is frozen solid.',[7900,4650],{s:'snowman',wob:.12,r:120}],
 ['Sign at the edge','A wooden sign, hammered into absolutely nothing. It says GO BACK. You did not, so here you are.',[180,180],{s:'sign',wob:.05,r:110}],
 ['Lost sock','Every sock that goes missing in a dryer ends up here eventually. This one is still a little damp.',[13820,180],{s:'sock',spin:.01,r:110}],
 ['Cosmic extension cord','An extension cord plugged into nothing, running off into the dark. Whatever you do, do not unplug the universe.',[150,9600],{s:'plug',wob:.1,r:110}],
 ['Vending machine','A vending machine floating alone at the end of space. Sold out of everything. Still took your coin.',[13820,9820],{s:'vend',wob:.05,r:110}],
 ['Rubber chicken','A rubber chicken drifting in deep space. It squeaks when you bump it, which sound cannot do in a vacuum. Do not ask questions.',[7000,9880],{s:'chick',spin:.02,r:110}],
 ['Birthday cake','A floating birthday cake with one candle. Somebody out here is turning a billion today.',[11000,3800],{s:'cake',wob:.15,r:120}],
 ['Orbiting toaster','Nobody knows how it got up here. The toast comes out frozen.',[2620,8170],{s:'toaster',wob:.2}],
 ['Stray pizza','In 2001 a pizza was delivered to a space station. This one missed the docking port.',[900,8470],{s:'pizza',spin:.015}],
 ['Crew capsule','A crew capsule creeping toward the station at walking pace. Docking takes hours.',[1110,8800],{s:'capsule',bob:2}],
 ['Blue phone box','A blue police-style phone box, tumbling slowly. The lamp on top still blinks.',[2720,8560],{s:'phone',wob:.35}],
 ['Bottle from the sea','A message in a bottle, all the way from the ocean. It says: wish you were here.',[420,9250],{s:'bottle',spin:.008}],
 ['Kite in orbit','Its string snapped somewhere over the skies, and it just kept climbing.',[1650,8230],{s:'kite',wob:.15,k:'kite'}],
 ['Satellite train','New batches of small satellites fly in a neat line, like a string of pearls, before they spread out.',null,{k:'train'}],
 ['City lights','On the night side, cities glow like gold spiderwebs. Look down during orbital night.',null,{k:'night'}],
 ['Aurora from above','From orbit, auroras are green curtains glowing about 100 km up, below the station.',null,{k:'aurora'}],
 ['Orbital sunrise','In low orbit the Sun rises every 90 minutes. Crews see 16 sunrises a day.',null,{k:'rise'}],
 ['Meteors from above','Seen from orbit, meteors burn up below you, as quick streaks in the air.',null,{k:'met'}],
 // the Moon
 ['Moon buggy','Three electric buggies were driven on the Moon in the 1970s. All three are still parked there.',{moon:-.29,h:0},{s:'buggy'}],
 ['Laser mirror','Mirrors left on the Moon bounce lasers back to Earth. They show it drifts 3.8 cm away a year.',{moon:-.04,h:0},{s:'mirror'}],
 ['Moon golf balls','In 1971 an astronaut hit two golf balls on the Moon. Nobody went to fetch them.',{moon:.06,h:0},{s:'golf'}],
 ['Moon rabbit','Many cultures see a rabbit in the dark patches of the Moon. This one is pounding rice cakes.',{moon:-.55,h:0},{s:'rabbit'}],
 ['Lava tube pit','Pits on the Moon open into old lava tubes. Future bases might shelter inside them.',{moon:.6,h:-3},{s:'pit'}],
 ['Earthrise','In 1968 a crew circling the Moon photographed Earth rising over the grey horizon.',null,{k:'earthrise'}],
 ['Cow over the Moon','Just as the old nursery rhyme promised. It looks very pleased with itself.',[3900,6880],{s:'cow',k:'cow'}],
 ['Wheel of cheese','The Moon is rock, not cheese. Someone brought a wheel up anyway, just in case.',[4650,6950],{s:'cheese',spin:.006}],
 ['Gold mirror telescope','Its mirror is 18 gold hexagons, shaded by a sunshield the size of a tennis court.',[4700,6450],{s:'goldscope',bob:3}],
 ['Orbiting teapot','A thinker once said nobody could disprove a teapot orbiting the Sun. Here it is.',[5080,6880],{s:'teapot',wob:.2}],
 ['Full lunar orbit','You flew all the way around the Moon. The first crew to orbit it, in 1968, went round ten times.',null,{k:'orbit'}],
 ['Solar flare','A sudden blast from the Sun. Crews shelter in the best-shielded part of their station until it passes.',null,{k:'flare'}],
 // the asteroid belt
 ['Sample return probe','Probes have touched asteroids and flown their dust back to Earth in small capsules.',[5420,6080],{s:'samprobe',wob:.08}],
 ['Lost wrench','So this is the wrench from the junk field. It is still spinning.',[5260,6620],{s:'wrench',spin:.03}],
 ['Duck-shaped comet','One real comet is shaped like a rubber duck, about 4 km long.',[5620,5480],{s:'duckcomet',k:'jets'}],
 ['Comet lander','In 2014 a small lander bounced across a comet after its harpoons failed to fire.',[5640,5462],{s:'lander',r:70,noDraw:1}],
 ['Asteroid with a moon','Even small asteroids can have moons. The first one was found in 1993.',[6620,5650],{s:'astbig',k:'astmoon'}],
 ['Garden gnome','Someone planted a garden gnome on a dwarf planet. It guards a very small garden.',{dwarf:-.55,h:0},{s:'gnome'}],
 ['Asteroid nudge probe','In 2022 a probe crashed into a small asteroid on purpose, and changed its orbit.',[6420,6950],{s:'astsmall',k:'nudge'}],
 ['Cardboard rocket','A cardboard box with paper fins and drawn-on dials. Imagination got it this far.',[6920,5880],{s:'cardboard',wob:.12}],
 ['Solar sail','A huge thin sail pushed by sunlight alone. The first one flew in 2010.',[7180,5980],{s:'sail',wob:.05}],
 ['The red planet','The red planet, seen from the belt. Its dust storms can cover the whole world.',null,{k:'mars'}],
 // the gas giant
 ['Atmosphere probe','In 1995 a probe parachuted into a gas giant and radioed for about an hour before the heat won.',[8800,4760],{s:'chute',bob:4}],
 ['Diamond rain','Deep inside giant planets, the crush may turn carbon into diamonds that rain down.',[8130,4600],{k:'rain',r:150}],
 ['Polar hexagon','One real gas giant has a six-sided storm at its north pole, wider than two Earths.',[8350,4690],{k:'hex',r:220}],
 ['Volcano moon','One moon of the biggest planet has over 400 active volcanoes.',[8920,4300],{s:'iomoon',k:'plume'}],
 ['Geyser moon','A small icy moon sprays water into space from cracks near its south pole.',[9150,6100],{s:'icemoon',k:'geyser'}],
 ['Pool float ring','Someone tried to give the planet one more ring.',[7620,5640],{s:'float',wob:.12}],
 ['Black slab','A smooth black slab, perfectly still. It hums one low note as you pass.',[9300,4700],{s:'slab'}],
 ['Gravity assist','Probes swing past planets to steal speed. You did it by boosting low over the cloud tops.',null,{k:'assist'}],
 // the nebula
 ['Dust pillars','Towers of gas and dust light-years high, with new stars hatching at their tips.',[10480,4950],{s:'pillars',r:260,k:'big',sc:2}],
 ['Planetary nebula','A dying star puffing off its outer layers in a glowing ring. Nothing to do with planets.',[9720,3480],{s:'pneb',r:180,k:'big',sc:2}],
 ['Dark nebula','A cloud of dust so thick it hides the stars behind it. Some look like a horse head.',[11000,4620],{s:'dneb',r:200,k:'big',sc:2}],
 ['Rogue planet','A planet with no star, drifting alone in the dark. There may be billions of them.',[10950,5080],{s:'rogue',r:150}],
 ['Interstellar visitor','In 2017 a long tumbling rock from another star zipped through our solar system.',null,{s:'cigar',k:'visitor'}],
 ['Glowing sword','A glowing laser sword stuck in a floating rock. It hums when you get close.',[10050,3980],{s:'swordrock',k:'sword'}],
 ['Deep space probe','Launched in 1977, it is now the farthest human-made object, over 24 billion km away.',[9520,3820],{s:'farprobe',wob:.04}],
 ['Golden record','A golden disc of sounds and pictures from Earth, sent toward the stars in 1977.',[9610,3745],{s:'record',spin:.02,r:90}],
 ['Supernova','A giant star exploding. For a few weeks it can outshine its whole galaxy.',null,{k:'nova'}],
 ['Space whale pod','A whole family of space whales on the move, the calves in the middle.',null,{k:'pod'}],
 // Squidonia
 ['Squid school','Little squids learning to count to ten, one number for each arm.',{home:-.3,h:0},{s:'school'}],
 ['Glow market','Stalls of glowing snacks. Everything costs one shiny pebble.',{home:.33,h:0},{s:'stall'}],
 ['Ink fountain','A fountain of glowing ink in the town square. It smells like home.',{home:.16,h:0},{s:'fount',k:'ink'}],
 ['Pet giant clam','A giant clam from a faraway ocean. The squids keep it as a pet and sing to it.',{home:-.72,h:0},{s:'clam'}],
 ['Squid hero statue','A statue of a squid from the blue planet. It looks a lot like you.',{home:.72,h:0},{s:'statue'}],
 ['Double sunset','Squidonia circles two suns. Real planets with two suns have been found too.',null,{k:'suns'}],
 ['Star galleon','An old wooden sailing ship, its sails full of starlight. Nobody is at the wheel.',[12150,2620],{s:'galleon',k:'galleon'}],
 ['Space kelp','Kelp, out in space. Some squid must have brought a cutting from home.',[11560,4180],{k:'kelp'}],
 ['Crab in a helmet','A crab in a tiny space helmet. It walked sideways all the way here.',[12360,3720],{s:'crab',bob:3}],
 // the black hole
 ['Black hole jets','Some black holes blast jets of hot gas from their poles at nearly the speed of light.',null,{k:'jets2'}],
 ['Pulsar','A dead star 20 km wide, spinning hundreds of times a second and flashing like a lighthouse.',[13280,700],{s:'pulsar',k:'pulsar'}],
 ['Slow clock','Near a black hole, time runs slow. This clock has shown the same minute for ages.',[13860,1250],{s:'clock',k:'clock'}],
 ['Lone sock','A single sock orbiting the black hole. So that is where they all go.',[13180,1060],{s:'sock',spin:.02}],
 ['Space ripples','When black holes merge, space itself ripples. Detectors on Earth first felt it in 2015.',[13900,2620],{k:'ripple',r:150}],
 ['Sleeper pod','A pod with someone fast asleep inside. A note on it says: wake me when we arrive.',[12680,3000],{s:'sleeper',bob:3}],
 ['Photon sphere','So close to the black hole that light itself can orbit. Brave, or very lucky.',null,{k:'photon'}]];
for(const[n,d]of DEF)row(n,d);
const L=window.SQUID_ACT_DISC=window.SQUID_ACT_DISC||[];for(const n of ROWS)L.push([n,NOTE[n],ACT]);

// ---------------------------------------------------------------- sprites (built when the act starts)
let X=null,api=null,SPR={};
const gen=(w,h,f)=>{const r=[];for(let y=0;y<h;y++){let s='';for(let x=0;x<w;x++)s+=f(x,y)||'.';r.push(s)}return r};
const ball=(r,pal,sp)=>gen(r*2+1,r*2+1,(x,y)=>{const dx=x-r,dy=y-r,d=Math.hypot(dx,dy);if(d>r+.2)return null;if(sp&&sp(x,y,d))return sp(x,y,d);const l=(-dx-dy)/(r*1.5);return l>.35?'a':l<-.35?'c':'b'});
function build(){const S=(rows,pal)=>api.spr(rows,pal),H=(a,b)=>X.hash(a,b);
 SPR.tele=S(["..pPpPpPpPpPpPpPp........","..m.......m..............","ssssssssssssssssssss.....","sSSSSSSSSSSSSSSSSSSSdo...","sSSwSSSSSSSSSSSSSSSSdoo..","sSSSSSSSSSSSSSSSSSSSdo...","ssssssssssssssssssss.....","..m.......m..............","..pPpPpPpPpPpPpPp........"],{p:'#2b5fd9',P:'#4f8cff',m:'#9aa6b8',s:'#9aa6b8',S:'#e8ecf2',w:'#ffffff',d:'#6c7686',o:'#3a3f4a'});
 SPR.navsat=S(["..........a..........","PpPpPpP..sss..PpPpPpP","pPpPpPpmsSSSsmpPpPpPp","PpPpPpPmsSySsmPpPpPpP","pPpPpPpmsSSSsmpPpPpPp","PpPpPpP..sss..PpPpPpP",".........kwk.........","..........k.........."],{P:'#3a2b8a',p:'#6a5ad8',m:'#9aa6b8',s:'#9aa6b8',S:'#e8ecf2',y:'#ffd23f',a:'#ff3040',k:'#4b5260',w:'#ffffff'});
 SPR.firstsat=S(gen(24,13,(x,y)=>{const d=Math.hypot(x-19,y-4.5);if(d<4.3)return d<2&&x<19?'a':(x+y>23?'c':'b');for(const k of[.12,.3,.5,.72])if(x<16&&Math.round(4.5+(16-x)*k*.55)===y&&(k<.6||x>3))return 'n';return null}),{a:'#ffffff',b:'#d8dde6',c:'#8a93a6',n:'#c4ccd8'});
 SPR.sign=S(["kkkkkkkkkkkkk","kwwwwwwwwwwwk","kwkwkkwkwkkwk","kwwwwwwwwwwwk","kwkkwkwkkwkwk","kwwwwwwwwwwwk","kkkkkkbkkkkkk","......b......","......b......","......b......"],{k:'#4a2a12',w:'#c8924a',b:'#6b3e1c'});
 SPR.sock=S(["...kkkk","...kwwk","...krrk","...kwwk","...krrk","kkkkwwk","kwwwwwk","kwwwwk.","kkkkk.."],{k:'#1a1a22',w:'#f2f2f2',r:'#e03a4a'});
 SPR.plug=S(["k.k.......","kkkk......","kggkk.....","kggggkkkkk",".kkkggggg.",".....kkkkk"],{k:'#111',g:'#f4c430'});
 SPR.vend=S(["kkkkkkkkk","krrrrrrrk","kwbwbwkdk","kwbwbwkdk","kwbwbwkkk","kwwwwwkdk","kkkkkkkkk","krrrrrrrk","kkkkkkkkk"],{k:'#111',r:'#d8263a',w:'#9fd8ff',b:'#ffd23f',d:'#444'});
 SPR.chick=S(["..rr......","..kkk.....",".kyyyk....","kyykyykkk.","kyyyyyyyyk",".kyyyyyyk.","..kkkkkk..","...o..o...","...o..o..."],{k:'#111',y:'#fff4a0',r:'#ff3b30',o:'#ff9a1f'});
 SPR.toolbag=S(["..kk.kk..",".k..k..k.","wwwwwwwww","wWWWWWWWw","wWWkkkWWw","wWWWWWWWw","wWWWWWWWw","wwwwwwwww"],{k:'#4b5260',w:'#c4ccd8',W:'#ffffff'});
 SPR.glove=S([".w.w.w.",".w.w.ww","ww.w.ww","wwwwwww","wwwwwww",".wwwww.",".wwwww.",".bbbbb.",".bbbbb."],{w:'#f4f4f4',b:'#4a7bd8'});
 SPR.toaster=S(["..t.....t...","..tt....tt..","mmmmmmmmmmmm","mMkkMMMMkkMm","mMMMMMMMMMMm","mMMMMMMMMMMm","mMMMMMMMMMrm","mmmmmmmmmmmm",".k........k."],{t:'#c98a4a',m:'#9aa6b8',M:'#e8ecf2',k:'#2a2f3a',r:'#ff3040'});
 const UP2=c=>{const d=document.createElement('canvas');d.width=c.width*2;d.height=c.height*2;const g=d.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,d.width,d.height);return d};
 SPR.roadster=UP2(S([".......kkkk.......","......kwswk.......","....kkkwwwkkk.....","..kkrrrkwkrrrrkk..",".krrrrrrrrrrrrrrk.","krrwrrrrrrrrrrwrrk","kkkkkkkkkkkkkkkkkk",".kgk........kgk...","..k..........k...."],{k:'#0b0a10',r:'#d81e2a',w:'#f4f4f4',s:'#2a2a33',g:'#8a90a8'}));
 SPR.booster=UP2(S(["..kk..",".kwwk.","kwwwwk","kwkkwk","kwwwwk","kwwwwk","kwwwwk","kwkkwk","kwwwwk","kkwwkk","k.kk.k","..oy..","..yo..","...o.."],{k:'#0b0a10',w:'#e8ecf2',o:'#ff8a1f',y:'#ffd23f'}));
 SPR.starorb=UP2(S([".kkkkk.","kooooyk","korooyk","kooorok","korooook".slice(0,7),"kooooook".slice(0,7),".kkkkk."],{k:'#0b0a10',o:'#ff9a1f',r:'#e02030',y:'#fff3b0'}));
 SPR.dirtcube=UP2(S(["kkkkkkkkk","kgggGgggk","kGgggggGk","kdddgdddk","kdddddDdk","kdDdddddk","kddddDddk","kkkkkkkkk"],{k:'#0b0a10',g:'#5fbf3f',G:'#3f9a2a',d:'#8a5a32',D:'#5e3a1e'}));
 SPR.guitar=UP2(S(["......kk",".....kbk","....kbk.","...kbk..",".kkkk...","kooook..","kowkok..","kooook..",".kkkk..."],{k:'#0b0a10',b:'#6a3a1a',o:'#e08a3a',w:'#2a1a0a'}));
 SPR.globe=UP2(S(["..kkkk..",".kwbgwk.","kwbggbwk","kwgbbgwk",".kwbbwk.","..kkkk..",".krrrrk.","kkkkkkkk"],{k:'#0b0a10',w:'#e8f4ff',b:'#3f6aff',g:'#3fae4a',r:'#a8424a'}));
 SPR.icecream=UP2(S(["kkkkkkkk","kppppppk","kwwwwwwk","kbbbbbbk","kkkkkkkk"],{k:'#0b0a10',p:'#ff8ac8',w:'#fff6dc',b:'#6a3a1a'}));
 SPR.snowman=UP2(S(["..kkk..",".kwwwk.",".kwkwo.",".kwwwk.","kwwwwwk","kwwkwwk","kwwwwwk",".kkkkk."],{k:'#0b0a10',w:'#f4f8ff',o:'#ff8a1f'}));
 SPR.cake=UP2(S(["....y....","....r....","..kkkkk..",".kpwpwpk.","kwwwwwwwk","kpppppppk","kkkkkkkkk"],{k:'#0b0a10',y:'#ffd23f',r:'#ff4060',p:'#ff8ac8',w:'#fff6dc'}));
 SPR.pizza=S(gen(15,15,(x,y)=>{const d=Math.hypot(x-7,y-7);if(d>7.2)return null;if(d>5.8)return 'c';const h=H(x*13,y*7);return((x-4)**2+(y-5)**2<2.5||(x-9)**2+(y-4)**2<2.5||(x-6)**2+(y-10)**2<2.5||(x-10)**2+(y-9)**2<2.5)?'r':h%9===0?'g':'y'}),{c:'#c98a4a',y:'#ffd23f',r:'#d8402a',g:'#4fae4f'});
 SPR.capsule=S(["ww............","wWww..........","wWWWww........","wWWWWWww......","kWWWbWWWww....","kWWWbWWWWWwwe.","kWWWbWWWWWwwe.","kWWWbWWWww....","wWWWWWww......","wWWWww........","wWww..........","ww............"],{w:'#c4ccd8',W:'#eef1f6',k:'#2a2f3a',b:'#2b5fd9',e:'#9aa6b8'});
 const ph=on=>S(["....yy....","...kkkk...","bbbbbbbbbb","bkwkwkwkkb","bbbbbbbbbb","bBBBbbBBBb","bBwBbbBwBb","bBBBbbBBBb","bbbbbbbbbb","bBBBbbBBBb","bBBBbbBBBb","bbbbbbbbbb","bBBBbbBBBb","bBBBbbBBBb","bbbbbbbbbb","bBBBbbBBBb","bbbbbbbbbb"],{y:on?'#fff3a0':'#5a6a9a',k:'#16171d',w:'#ffffff',b:'#123a8a',B:'#1f56b8'});
 SPR.phone=[ph(1),ph(0)];
 SPR.bottle=S(["..cc..","..gg..","..gg..",".gGGg.","gGwwGg","gGwwGg","gGwwGg","gGwwGg","gGGGGg","gGGGGg",".gggg."],{c:'#c98a4a',g:'#2a8a5a',G:'#5fc88a',w:'#f4ead8'});
 SPR.kite=S(["....r....","...rRr...","..rRRRr..",".rRRyRRr.","rrrryrrrr",".bBByBBb.","..bBBBb..","...bBb...","....b...."],{r:'#d8402a',R:'#ff6a4a',y:'#ffe14a',b:'#2b5fd9',B:'#4f8cff'});
 SPR.buggy=S(["............a......","............a......","....yyyy...ddd.....","...ssssssssssssss..","..sSSSSSSSSSSSSSSs.","..s.kk.......kk.s..",".kkkKKk.....kKKkk..","..kkkk.......kkkk.."],{a:'#9aa6b8',y:'#ffd23f',d:'#d8dde6',s:'#9aa6b8',S:'#d8dde6',k:'#3a3f4a',K:'#6c7686'});
 SPR.mirror=S(["mmmmmmmmmm","mGgGgGgGgm","mgGgGgGgGm","mmmmmmmmmm",".l......l.",".l......l.","l........l"],{m:'#9aa6b8',G:'#bfe6ff',g:'#5f8fc8',l:'#6c7686'});
 SPR.golf=S(["........m.",".......m..","......m...",".....m....","ww..mm..ww","ww......ww"],{w:'#ffffff',m:'#9aa6b8'});
 SPR.rabbit=S(["..w.w.........","..w.w.........","..wwww....mm..",".wwkwww..m....",".wwwwwwpm.....","..wwww.m......",".wwwwwwm......","wwwwwwww......",".wwwwww.bbbbb.","..w..w..bBBBb.",".........bbb.."],{w:'#f4f4f4',k:'#0b0a10',p:'#ff8ab8',m:'#8a5a36',b:'#6c7686',B:'#9aa6b8'});
 SPR.pit=S(["....kkkkkkkkkkkkkk....","..kkKKKKKKKKKKKKKKkk..","kkKKKKKKKKKKKKKKKKKKkk","..kkKKKKKKKKKKKKKKkk..","....kkkkkkkkkkkkkk...."],{k:'#3a3d4a',K:'#14151c'});
 SPR.cow=S(["............hh..","...........kkkk.","wwkkwwwwkkwwkwkk","wwkkwwwwkkwwwwpp","wwwwwwkkwwwwwk..","wwwwwwkkwwwww...",".wwwwwwwwwww....","kw..kw...kw..kw.","k....k...k....k."],{w:'#f4f4f4',k:'#2a2a33',h:'#e8d8b8',p:'#ff8ab8'});
 SPR.cheese=S(["....yyyyyy....","..yYYYYYYYYy..",".yYYoYYYYoYYy.","yYYYYYYYYY....","yYYoYYYYY.....","yYYYYYYYYY....","yYYYYYYoYYYYy.",".yYYYYYYYYYy..","..yyyyyyyyyy.."],{y:'#e8a800',Y:'#ffe14a',o:'#c98a00'});
 SPR.goldscope=S(["......ggggggg........","....ggGGgGGggg.......","...gGGgGGgGGgGg......","...gGgGGgGGgGGg......","...gGGgGGgGGgGg......","....ggGGgGGggg.......","......ggggggg........",".........m...........","..ssssssssssssssss...",".sSSSSSSSSSSSSSSSSs..","sSSSSSSSSSSSSSSSSSSs.",".sSSSSSSSSSSSSSSSSs..","..ssssssssssssssss..."],{g:'#c99a00',G:'#ffd23f',m:'#9aa6b8',s:'#7a4ad0',S:'#c9a0ff'});
 SPR.teapot=S(["......bb.......","....wwwwww.....","...wWWWWWWw....","ww.wWbWWbWw..ww","w.wWWWWWWWWw.w.","w.wWWWWWWWWwww.","wwwWWbWWbWWw...","...wWWWWWWw....","....wwwwww....."],{w:'#5fa8d8',W:'#bfe6ff',b:'#2b5fd9'});
 SPR.samprobe=S(["PPPP..gggg..PPPP","pPpPmmgGGgmmpPpP","PPPP..gGGg..PPPP","......gggg......",".......m........","........m.......",".........mm.....","..........w....."],{P:'#2b5fd9',p:'#4f8cff',m:'#9aa6b8',g:'#c99a00',G:'#ffd23f',w:'#ffffff'});
 SPR.wrench=S(["m.m.........","mMmmmmmmmmmm","mMMMMMMMMMMm","mMmmmmmmmmmm","m.m........."],{m:'#6c7686',M:'#c4ccd8'});
 const rock=(r,seed,pal)=>S(gen(r*2+3,r*2+3,(x,y)=>{const dx=x-r-1,dy=y-r-1,a=Math.atan2(dy,dx),d=Math.hypot(dx,dy),rr=r*(1+.12*Math.sin(3*a+seed)+.07*Math.sin(5*a+seed*2));if(d>rr)return null;if(H(x+seed*31,y*3)%17===0)return 'c';const l=(-dx-dy)/(r*1.4);return l>.35?'a':l<-.3?'c':'b'}),pal);
 const RP={a:'#b8a48c',b:'#8a7560',c:'#5b4a3c'};
 SPR.astbig=rock(16,2,RP);SPR.astmini=rock(4,5,RP);SPR.astsmall=rock(8,7,RP);
 SPR.duckcomet=S(gen(40,30,(x,y)=>{const b=((x-14)/14)**2+((y-19)/10)**2,h=((x-29)/9)**2+((y-9)/8)**2;if(b>1&&h>1)return null;const l=(-(x-20)-(y-15))/30;return H(x*7,y*5)%13===0?'c':l>.25?'a':l<-.3?'c':'b'}),{a:'#a8a8b0',b:'#6c6c78',c:'#3a3a44'});
 SPR.lander=S([".ss.","sSSs","l..l"],{s:'#9aa6b8',S:'#e8ecf2',l:'#6c7686'});
 SPR.gnome=S(["...r....","...rr...","..rRr...","..rRRr..",".rrrrrr.",".fkffkf.",".fffpff.",".wwwwww.","..wwww..",".bbbbbb.",".bBBBBb.",".kk..kk."],{r:'#c81e3a',R:'#ff4d6d',f:'#f1c27d',k:'#2a2a33',p:'#ff8ab8',w:'#f4f4f4',b:'#2b5fd9',B:'#4f8cff'});
 SPR.probe=S(["pPp.ggg.pPp","pPpmgGgmpPp","pPp.ggg.pPp"],{p:'#2b5fd9',P:'#4f8cff',m:'#9aa6b8',g:'#c99a00',G:'#ffd23f'});
 SPR.cardboard=S(["....cc....","...cCCc...","..cCCCCc..","..cccccc..","..cCCCCc..","..cCbbCc..","..cCbbCc..","..cCCCCc..","..cCrCCc..","..cCCCCc..",".fcCCCCcf.","ffccccccff","f........f"],{c:'#8a5a36',C:'#c98a4a',b:'#2b5fd9',r:'#d8402a',f:'#a87040'});
 SPR.sail=S(gen(33,33,(x,y)=>{const d=Math.abs(x-16)+Math.abs(y-16);if(d>16)return null;if(d<2)return 'g';if(x===16||y===16)return 'm';return(x+y)%4===0?'a':'b'}),{a:'#ffffff',b:'#c9d6e8',m:'#9aa6b8',g:'#ffd23f'});
 SPR.mars=S(ball(22,null,(x,y,d)=>y<5&&d<21?'w':null),{a:'#ff9a5f',b:'#d8602a',c:'#8a3a1a',w:'#ffffff'});
 SPR.chute=S(["..oooooooo..",".oOoOoOoOoo.","oOoOoOoOoOoo","l..........l",".l........l.","..l......l..","...l....l...","....kkkk....","...kmmmmk...","...kmmmmk...","....kkkk...."],{o:'#ffffff',O:'#ff8a2e',l:'#c4ccd8',k:'#6c7686',m:'#ffd23f'});
 SPR.iomoon=S(ball(13,null,(x,y)=>H(x*5,y*11)%7===0?'d':null),{a:'#fff3a0',b:'#ffd23f',c:'#c99a00',d:'#8a4a1a'});
 SPR.icemoon=S(ball(10,null,(x,y)=>(x+y*2)%9===0?'d':null),{a:'#ffffff',b:'#d8ecff',c:'#9fc8e8',d:'#6a8fb8'});
 SPR.float=S(gen(32,15,(x,y)=>{const e=((x-15.5)/15.5)**2+((y-7)/7)**2,i=((x-15.5)/8)**2+((y-7)/3)**2;if(e>1||i<1)return null;const a=Math.atan2((y-7)*2,x-15.5);return(Math.floor((a+4)*2.2)%2)?'r':'w'}),{r:'#ff3040',w:'#ffffff'});
 SPR.slab=S(gen(7,22,(x,y)=>x===0||y===0?'K':'k'),{k:'#0b0a10',K:'#3a3a48'});
 SPR.pillars=S(gen(72,112,(x,y)=>{for(const[c,w,top,ln]of[[18,9,8,.09],[40,7,34,.05],[59,6,56,.12]]){if(y<top-4)continue;const cc=c+(y-top)*ln,ww=w*(.6+.4*(y-top)/(112-top))+Math.sin(y*.23+c)*1.4+Math.sin(y*.61+c*2)*.8;
   if(y<top+4){const r=w*.75+1;if(Math.hypot(x-cc,(y-top)*1.3)>r)continue;return y<top&&x>cc-1?'y':'e'}
   if(Math.abs(x-cc)<ww){const dx=x-cc;if(dx>ww-1.6)return 'e';if(H(x*3,y*7)%29===0)return 's';return dx>ww*.35?'b':dx<-ww*.4?'k':'d'}}return null}),{b:'#7a3a3a',d:'#4a2030',k:'#2a1020',e:'#ff9a7a',y:'#fff3a0',s:'#ffffff'});
 SPR.pneb=S(gen(45,35,(x,y)=>{const e=Math.hypot((x-22)/22,(y-17)/17);if(e<.12)return 'w';if(e>1)return null;if(e>.62)return H(x,y)%3?'r':null;if(e>.42)return 'c';return H(x*7,y)%4===0?'C':null}),{w:'#ffffff',r:'#ff5f8f',c:'#5ff7ff',C:'#2a8aa8'});
 const HH=["..........kkk.....","........kkkkkk....","......kkkkkkkkk...",".....kkkkkkkkkkk..","....kkkkkkkkkkkk..","...kkkkkkkkkkkkk..","..kkkkkk.kkkkkkk..",".kkkkk....kkkkkkk.","kkkkk.....kkkkkkk.","kkkk......kkkkkkkk",".kk.......kkkkkkkk","..........kkkkkkkk",".........kkkkkkkkk","........kkkkkkkkkk","......kkkkkkkkkkkk","...kkkkkkkkkkkkkkk","kkkkkkkkkkkkkkkkkk"];
 SPR.dneb=S(gen(64,46,(x,y)=>{const hr=HH[y-22],hc=hr&&hr[x-24];if(hc==='k')return 'k';const e=((x-32)/32)**2+((y-26)/20)**2;if(e>1)return null;const n=(H(x*3,y*5)%100)/100;
  if(y>38&&e<.9)return 'k';if(e<.35)return n<.85?'p':'q';if(e<.65)return n<.55?'q':n<.8?'p':null;return n<.35?'r':null}),{k:'#140818',p:'#ff6ad0',q:'#b03aa8',r:'#5a1a6a'});
 SPR.rogue=S(ball(22,null,(x,y,d)=>d>21?'r':null),{a:'#3a2a58',b:'#24183a',c:'#140c22',r:'#7a5ab8'});
 SPR.cigar=S(["....rrrrrrrrrr......","..rrRRRRRRRRRRrrr...","rrRRRRdRRRRRRRRRRrr.","..rrRRRRRRRdRRRrr...","....rrrrrrrrrrr....."],{r:'#8a3a1a',R:'#c86a3a',d:'#5a2a12'});
 SPR.swordrock=S(["......gg........","......mm........","......mm........","...bbbbbbbbbb....",".bbBBBBBBBBBBbb..","bBBBBBBBcBBBBBBb.",".bBBBcBBBBBBBBb..","...bbbbbbbbbbb..."],{g:'#9aa6b8',m:'#4b5260',b:'#5b4a3c',B:'#8a7560',c:'#3a2a20'});
 SPR.farprobe=S(["......wwww.................","....wwWWWWww...............","...wWWWWWWWWw..............","..wWWWWkWWWWWw.............","..wWWWkkkWWWWwmmmmmmmmmmmmm","..wWWWWkWWWWWw.....g.......","...wWWWWWWWWw.....ggg......","....wwWWWWww.....gGGGg.....","......wwww........ggg......"],{w:'#c4ccd8',W:'#f4f4f4',k:'#6c7686',m:'#9aa6b8',g:'#c99a00',G:'#ffd23f'});
 SPR.record=S(ball(5,null,(x,y,d)=>d<1.5?'k':null),{a:'#fff3a0',b:'#ffd23f',c:'#c99a00',k:'#3a2a10'});
 SPR.whale=S(["............bbbbbbbbb.......","..t.......bbBBBBBBBBBbb.....",".tt....bbbBBBBBBBBBkBBBb....","ttt.bbbBBBBBBBBBBBBBBBBBb...",".tttBBBBBBBBBBBBBBBBBBBBBb..","ttt.bbbuuuuuuuuuuuuuuuuub...",".tt....bbbuuuuuuuuuuuuub....","..t.......bbbbbbbbbbbb......"],{b:'#1d3f8f',B:'#3a6fd8',k:'#0b0a10',u:'#9fd0ff',t:'#2a55b8'});
 SPR.calf=S(["......bbbbb....",".t..bbBBBBBb...","tt.bBBBBBkBBb..",".tbBBBBBBBBBBb.","tt.buuuuuuuub..",".t...bbbbbbb..."],{b:'#1d3f8f',B:'#5a8fe8',k:'#0b0a10',u:'#bfe6ff',t:'#2a55b8'});
 const tsq=c=>S([".g.","gGg","gwg","gGg","g.g"],{g:c,G:mixL(c),w:'#ffffff'});
 SPR.school=S(["bbbbbbbbbbbbbb","bkkkkkkkkkkkkb","bkwkkwkwkkwkkb","bkkwkkkwkwkkkb","bkkkkkkkkkkkkb","bbbbbbbbbbbbbb","..b........b..","..b........b..","..b........b.."],{b:'#8a5a36',k:'#1f4a3a',w:'#ffffff'});
 SPR.tsq=['#4fe0b0','#ff9be6','#ffe14a','#9fe8ff'].map(tsq);
 SPR.stall=S(["rwrwrwrwrwrwrwrwrw","rwrwrwrwrwrwrwrwrw",".m..............m.",".m...y..c..p....m.",".mbbbbbbbbbbbbbbm.",".mbBBBBBBBBBBBBbm.",".mbBBBBBBBBBBBBbm.",".mbbbbbbbbbbbbbbm."],{r:'#ff5f8f',w:'#ffffff',m:'#9aa6b8',y:'#ffe14a',c:'#5ff7ff',p:'#ff7ae0',b:'#5a2b9a',B:'#9b5cff'});
 SPR.fount=S([".......pp.......",".......pp.......","......pPPp......",".......pp.......","ssssssssssssssss","sSiiiiiiiiiiiiSs",".sSSSSSSSSSSSSs.","..ssssssssssss.."],{p:'#9aa6b8',P:'#d8dde6',s:'#6c7686',S:'#c4ccd8',i:'#5a2bb8'});
 SPR.clam=S(["....pppppppppp....","..ppPPpPPpPPpPpp..",".pPPpPPpPPpPPpPPp.","pPPpPPpPPpPPpPPpPp","kkkkkkkkwwkkkkkkkk","pPPpPPpPPpPPpPPpPp",".pPPpPPpPPpPPpPPp.","..pppppppppppppp.."],{p:'#5a8fb8',P:'#9fd0ff',k:'#2a1430',w:'#ffffff'});
 SPR.statue=S([".....ss.....","....sSSs....","...sSSSSs...","..sSSSSSSs..","..sSkSSkSs..","..sSSSSSSs..","..sSSSSSSs..","...sSSSSs...","..s.s..s.s..",".s..s..s..s.",".s.s....s.s.","pppppppppppp","pPPPPPPPPPPp","pPPPPPPPPPPp","pppppppppppp"],{s:'#8a93a6',S:'#c4ccd8',k:'#4b5260',p:'#6c7686',P:'#9aa6b8'});
 SPR.galleon=S([".......r.........r......",".......m.........m......","....wwwwwww...wwwwwww...","....wWWWWWw...wWWWWWw...","....wWWWWWw...wWWWWWw...","....wwwwwww...wwwwwww...",".......m.........m......","...wwwwwwww..wwwwwwwww..","...wWWWWWWw..wWWWWWWWw..","...wwwwwwww..wwwwwwwww..",".......m.........m......","bbbbbbbbbbbbbbbbbbbbbbbb",".bBByBByBByBByBByBByBBb.","..bBBBBBBBBBBBBBBBBBBb..","...bbbbbbbbbbbbbbbbbb..."],{r:'#ff3040',m:'#6b3e26',w:'#d8c8a0',W:'#fff3d8',b:'#6b3e26',B:'#8a5a36',y:'#ffe14a'});
 SPR.crab=S(["....gggggg....","...g......g...","..g..rrrr..g..","..g.rkRRkr.g..","..g.rRRRRr.g..","...gggggggg...","r.rrrRRRRrrr.r","rr..r.rr.r..rr",".r.r..r..r.r.."],{g:'#bfe6ff',r:'#c8402a',R:'#ff6a4a',k:'#0b0a10'});
 SPR.pulsar=S(ball(3,null,()=>'a'),{a:'#ffffff'});
 SPR.clock=S(ball(7,null,(x,y,d)=>d>6.2?'r':(d>5.4&&(x===7||y===7))?'k':'w'),{r:'#c99a00',w:'#ffffff',k:'#2a2a33'});
 SPR.sock=S(["wwwww...","rrrrr...","wwwww...","rrrrr...","wwwww...","rrrrr...","wwwwww..","rrrrrrrr",".wwwwwww","..rrrrr."],{w:'#f4f4f4',r:'#ff5f8f'});
 SPR.sleeper=S(["....ssssssssssss....","..ssSSSSSSSSSSSSss..",".sSSScccccccccSSSSs.","sSSScfkfcccccccSSSSs","sSSScfffbbbbbbcSSSSs",".sSSScccccccccSSSSs.","..ssSSSSSSSSSSSSss..","....ssssssssssss...."],{s:'#9aa6b8',S:'#e8ecf2',c:'#7fd3ff',f:'#f1c27d',k:'#2a2a33',b:'#ff7ab8'});
 SPR.earth=S(ball(14,null,(x,y)=>{const h=H(x*9,y*5)%10;return h<3?'g':h===9?'w':null}),{a:'#7fc8ff',b:'#2a7bd8',c:'#1f4f9f',g:'#3fae4f',w:'#ffffff'});
 SPR.sunA=S(ball(12,null,(x,y,d)=>d<7?'w':null),{a:'#ffe14a',b:'#ffb02e',c:'#ff6a3d',w:'#fffbe0'});
 SPR.sunB=S(ball(7,null,(x,y,d)=>d<4?'w':null),{a:'#dff4ff',b:'#9fd0ff',c:'#5f8fd8',w:'#ffffff'});
}
function mixL(c){const n=parseInt(c.slice(1),16),f=v=>Math.min(255,v+60);return '#'+[f(n>>16),f((n>>8)&255),f(n&255)].map(v=>v.toString(16).padStart(2,'0')).join('')}

// ---------------------------------------------------------------- state
let NPO=null,NPD=0,NPA=0;const IT=[];let t=0,tOff=0,ctx,cx=0,cy=0,W=320,H=200,F=0,P;
const EV={met:0,flare:0,nova:0,pod:0,podX:0},MET=[],LIGHTS=[];
const LUN={a:null,sum:0};
const ey=x=>X.EARTH.y-Math.sqrt(Math.max(0,X.EARTH.r*X.EARTH.r-(x-X.EARTH.x)**2));
const near=(x,y,r)=>Math.abs(P.x-x)<r&&Math.abs(P.y-y)<r&&Math.hypot(P.x-x,P.y-y)<r;
const orbit=()=>{const o=(t+tOff)%5400;return o};  // 90 s orbit: day, night from 3000, sunrise 5100..5400
const nightF=()=>{const o=orbit();return o<3000?0:o<3300?(o-3000)/300:o<4800?1:o<5100?(5100-o)/300:0};
const inLEO=()=>P.x<2900&&P.y>7300;

function init(view){X=view;api=X.api;build();IT.length=0;for(const k in byN)delete byN[k];
 // move finds saved under an old name to the new name
 const fd=X.api.save.found;if(Array.isArray(fd))for(const o in REN){const i=fd.indexOf(o);if(i>=0){if(fd.includes(REN[o]))fd.splice(i,1);else fd[i]=REN[o]}}
 const G=X.mulberry(707);
 for(const[n,,w,o]of DEF){const it={n,r:o.r||110,ph:G()*6.3,...o,s:o.s?SPR[o.s]:null};
  if(Array.isArray(w)){it.x=w[0];it.y=w[1]}
  else if(w){const b=w.moon!=null?X.MOON:w.dwarf!=null?X.DWARF:X.HOME,a=w.moon!=null?w.moon:w.dwarf!=null?w.dwarf:w.home;it.body=b;it.ang=a;it.x=b.x+Math.sin(a)*(b.r+(w.h||0));it.y=b.y-Math.cos(a)*(b.r+(w.h||0));
   it.dx=b.x+Math.sin(a)*(b.r+20);it.dy=b.y-Math.cos(a)*(b.r+20)}
  else{it.x=it.y=null}
  IT.push(it)}
 LIGHTS.length=0;for(let i=0;i<260;i++){const x=-560+G()*4100,d=3+G()*G()*60,cl=G()<.5;LIGHTS.push([x,d,G()<.15?'#ffffff':G()<.5?'#ffd27a':'#ffb35a',G()*9])}
 // a little cluster for big cities
 for(let k=0;k<8;k++){const x0=-400+G()*3800;for(let i=0;i<10;i++)LIGHTS.push([x0+G()*40-20,3+G()*14,'#fff3a0',G()*9])}
 for(const l of LIGHTS)l[4]=ey(l[0])+l[1];
 S_.on=1}
const S_={on:0};
const byN={};const get=n=>byN[n]||(byN[n]=IT.find(i=>i.n===n));

// ---------------------------------------------------------------- update
function update(){if(!X)return;P=X.P;F=X.F;t++;
 // events
 if(!EV.met&&(t+700)%4800===0)EV.met=900;if(EV.met>0)EV.met--;
 if(!EV.flare&&(t+2400)%7200===0)EV.flare=260;if(EV.flare>0)EV.flare--;
 if(!EV.nova&&(t+1100)%8400===0)EV.nova=1500;if(EV.nova>0)EV.nova--;
 if(!EV.pod&&(t+3100)%6600===0){EV.pod=1;EV.podX=9200}if(EV.pod){EV.podX+=1.25;if(EV.podX>11500)EV.pod=0}
 // moving things
 const tr=get('Satellite train');tr.x=((t*1.3)%3400)-300;tr.y=8040+Math.sin(t*.004)*30;
 const cow=get('Cow over the Moon'),ca=Math.sin(t*.006)*.5;cow.x=X.MOON.x+Math.sin(ca)*(X.MOON.r+170+Math.cos(ca*3.1)*60);cow.y=X.MOON.y-Math.cos(ca)*(X.MOON.r+170+Math.cos(ca*3.1)*60);cow.ca=ca;
 const iv=get('Interstellar visitor');iv.x=9350+((t*.9)%2000);iv.y=3950+Math.sin(t*.002)*180;
 const gal=get('Star galleon');gal.x=12150+Math.sin(t*.0015)*220;gal.y=2620+Math.sin(t*.01)*6;gal.f=Math.cos(t*.0015)<0;
 // meteors (only spawned where they can be seen)
 if(EV.met>0&&cx<3300&&cy+H>8900&&t%5===0&&MET.length<40){const x=cx-60+Math.random()*(W+120);MET.push({x,y:ey(x)-18-Math.random()*40,vx:-1.6-Math.random()*1.4,vy:1+Math.random()*.6,l:26})}
 for(let i=MET.length-1;i>=0;i--){const m=MET[i];m.x+=m.vx;m.y+=m.vy;if(--m.l<=0)MET.splice(i,1)}
 // lunar orbit challenge: add up the angle swept around the Moon while close to it
 const M=X.MOON,dm=Math.hypot(P.x-M.x,P.y-M.y);
 if(dm<M.r+520&&!P.dead){const a=Math.atan2(P.y-M.y,P.x-M.x);if(LUN.a!=null){let d=a-LUN.a;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;LUN.sum+=d}LUN.a=a}else{LUN.a=null;LUN.sum=0}
 if(t%6===0){let b=null,bd=90;for(const it of IT){if(it.x==null||it.body||it.k==='big'||it.noDraw||!X.seen.has(it.n))continue;const d=Math.hypot(it.x-P.x,it.y-P.y);if(d<bd){bd=d;b=it}}if(b&&b===NPO)NPD+=6;else if(b){NPO=b;NPD=0}else NPD=-1}
 if(t%10)return;
 if(P.dead)return;
 const disc=X.disc;
 for(const it of IT){if(X.seen.has(it.n))continue;let ok=false;
  switch(it.k){
   case 'train':ok=near(it.x+90,it.y,170);break;
   case 'night':ok=inLEO()&&nightF()>.6&&P.y>ey(P.x)-180;break;
   case 'aurora':ok=inLEO()&&nightF()>.6&&P.x<1500&&P.y>ey(P.x)-200;break;
   case 'rise':{const o=orbit();ok=inLEO()&&o>5150&&P.y>ey(P.x)-180;break}
   case 'met':ok=EV.met>0&&inLEO()&&P.y>ey(P.x)-200&&MET.length>0;break;
   case 'earthrise':ok=dm<M.r+300&&P.y<M.y-M.r*.72&&Math.abs(P.x-(M.x-120))<460;break;
   case 'orbit':ok=Math.abs(LUN.sum)>=Math.PI*2;break;
   case 'flare':ok=EV.flare>0&&EV.flare<230&&P.x<9400;break;
   case 'mars':ok=P.x>5000&&P.x<6300;break;
   case 'assist':{const g=X.GIANT;ok=Math.hypot(P.x-g.x,P.y-g.y)<g.r+110&&Math.hypot(P.vx,P.vy)>4.9;break}
   case 'visitor':ok=near(it.x,it.y,140);break;
   case 'nova':ok=EV.nova>0&&EV.nova<1300&&P.x>9400&&P.x<12500;break;
   case 'pod':ok=EV.pod&&Math.abs(P.x-EV.podX)<320&&Math.abs(P.y-3700)<330;break;
   case 'suns':{const h=X.HOME;ok=Math.hypot(P.x-h.x,P.y-h.y)<h.r+160&&P.y<h.y;break}
   case 'jets2':{const b=X.BH,dy=Math.abs(P.y-b.y);ok=Math.abs(P.x-b.x)<150&&dy>330&&dy<1000;break}
   case 'photon':{const b=X.BH;ok=Math.hypot(P.x-b.x,P.y-b.y)<b.r+55;break}
   default:ok=it.body?near(it.dx,it.dy,it.r):near(it.x,it.y,Math.max(44,it.r*.7,(it.s?Math.max(it.s.width||0,it.s.height||0):0)/2+28))}
  if(ok){if(it.x!=null&&it.k!=='big'&&!it.body&&it.s)it.hl=1;disc(it.n,NOTE[it.n]);if(it.n==='Red sports car in orbit'&&typeof api.radio==='function')setTimeout(()=>api.radio('Mission control','Mission control to the driver of the red convertible. You left your headlights on. Also, you are in space. Over.'),2500)}}}

// ---------------------------------------------------------------- draw helpers
const vis=(x,y,m)=>x-cx>-m&&x-cx<W+m&&y-cy>-m&&y-cy<H+m;
const px=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x-cx),Math.round(y-cy),w,h)};
const blitC=(c,x,y,flip)=>api.blit(c,Math.round(x-cx-(c.width>>1)),Math.round(y-cy-(c.height>>1)),flip);
const frame=s=>Array.isArray(s)?s[(F>>4)%s.length]:s;
// hollow asteroids: solid-looking rocks that go see-through once you fly inside
const shellPush=(P,cx,cy,rx,ry,gap)=>{const ux=(P.x-cx)/rx,uy=(P.y-cy)/ry,r=Math.hypot(ux,uy);if(r<.72||r>1.08)return;let da=Math.atan2(uy,ux)-gap;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<.5)return;
 const nr=r<.9?.72:1.08,k=nr/(r||1);P.x=cx+ux*k*rx;P.y=cy+uy*k*ry;const nx=ux/(r||1),ny=uy/(r||1),vn=P.vx*nx+P.vy*ny;if((nr>1&&vn<0)||(nr<1&&vn>0)){P.vx-=vn*nx*1.3;P.vy-=vn*ny*1.3}};
const carveGap=(q,rx,ry,gap,col)=>{q.save();q.fillStyle=col;q.beginPath();q.moveTo(Math.cos(gap)*rx*.55,Math.sin(gap)*ry*.55);for(let a=gap-.45;a<=gap+.451;a+=.05)q.lineTo(Math.cos(a)*rx*1.1,Math.sin(a)*ry*1.1);q.closePath();q.fill();q.restore()};
const HR=[[9800,3950,1,Math.PI],[11000,3800,2,-Math.PI/2]].map(([x,y,k,gap])=>({x,y,k,gap,a:1}));
function drawRocks(){for(const o of HR){if(!P.dead)shellPush(P,o.x,o.y,128,94,o.gap);const ins=((P.x-o.x)/118)**2+((P.y-o.y)/86)**2<1;o.a+=((ins?.15:1)-o.a)*.08;const sx=o.x-cx,sy=o.y-cy;if(sx<-200||sx>W+200||sy<-160||sy>H+160)continue;
  if(!o.cv){const c=document.createElement('canvas');c.width=300;c.height=220;const q=c.getContext('2d');q.translate(150,110);const pts=[];for(let i=0;i<22;i++){const a=i/22*6.283,r=1+((i*29+o.k*7)%9-4)/40;pts.push([Math.cos(a)*128*r,Math.sin(a)*94*r])}
   const poly=(sc,f)=>{q.fillStyle=f;q.beginPath();pts.forEach(([x,y],i)=>i?q.lineTo(x*sc,y*sc):q.moveTo(x*sc,y*sc));q.fill()};poly(1.04,'#000');poly(1,'#6b6478');q.save();q.translate(-8,-8);poly(.88,'#8a8399');q.restore();
   for(let i=0;i<7;i++){const a=i*2.4+o.k,r=30+(i*23%50),x=Math.cos(a)*r,y=Math.sin(a)*r*.7,cr=8+(i*5%12);q.fillStyle='#000';q.beginPath();q.arc(x,y,cr+3,0,6.29);q.fill();q.fillStyle='#4e485a';q.beginPath();q.arc(x,y,cr,0,6.29);q.fill();q.fillStyle='#a49db3';q.fillRect(x-cr*.6,y-cr*.7,cr*.5,2)}carveGap(q,128,94,o.gap,'#1a1626');o.cv=c}
  ctx.globalAlpha=o.a;ctx.drawImage(o.cv,Math.round(sx-150),Math.round(sy-110));ctx.globalAlpha=1}}
function setView(){ctx=X.ctx;cx=X.camX;cy=X.camY;W=X.W;H=X.H;F=X.F;P=X.P}
// parallax point: world (wx,wy) seen at depth p, returned as screen coords
const par=(wx,wy,p)=>[W/2+(wx-(cx+W/2))*p,H/2+(wy-(cy+H/2))*p];

// far background, behind planets
function bg(){if(!X)return;setView();
 // the red planet from the belt
 {const[sx,sy]=par(5950,4650,.09),c=SPR.mars;if(sx>-60&&sx<W+60&&sy>-60&&sy<H+60)api.blit(c,sx-(c.width>>1),sy-(c.height>>1))}
 // Earth seen from the Moon, rising over its limb
 {const[sx,sy]=par(3760,6980,.55),c=SPR.earth;if(sx>-40&&sx<W+40&&sy>-40&&sy<H+40)api.blit(c,sx-(c.width>>1),sy-(c.height>>1))}
 // two suns over Squidonia
 {const[sx,sy]=par(11850,2600,.2);if(sx>-60&&sx<W+60&&sy>-60&&sy<H+60){api.blit(SPR.sunA,sx-40,sy-12);api.blit(SPR.sunB,sx+12,sy-26)}}
 // a supernova flaring in the nebula sky
 if(EV.nova>0){const[sx,sy]=par(10650,2700,.12);if(sx>-80&&sx<W+80&&sy>-80&&sy<H+80){const k=EV.nova,g=k>1300?(1500-k)/200:k/1300,r=2+g*16;
  ctx.globalAlpha=.25*g;ctx.fillStyle='#fff3a0';ctx.beginPath();ctx.arc(Math.round(sx),Math.round(sy),r*2.2,0,6.29);ctx.fill();ctx.globalAlpha=.6*g;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(Math.round(sx),Math.round(sy),r,0,6.29);ctx.fill();ctx.globalAlpha=1;
  for(let i=0;i<4;i++){const a=i*Math.PI/2;for(let j=r;j<r*2.6;j+=2)ctx.fillRect(Math.round(sx+Math.cos(a)*j),Math.round(sy+Math.sin(a)*j),1,1)}}}}

// after the planets, behind structures and things
function planets(){if(!X)return;setView();
 // orbital night over Earth: tint, then city lights and auroras, then the sunrise glow
 const nf=nightF(),lf=Math.max(0,Math.min(1,(3300-(cx+W/2))/600));
 if(nf>0&&lf>0&&cy+H>7600){ctx.globalAlpha=.42*nf*lf;ctx.fillStyle='#020616';ctx.fillRect(0,0,W,H);ctx.globalAlpha=.62*nf*lf;for(let x=Math.floor(cx/6)*6;x<cx+W;x+=6){const y=Math.round(ey(x)-6-cy);if(y<H)ctx.fillRect(Math.round(x-cx),Math.max(0,y),6,H-Math.max(0,y))}ctx.globalAlpha=1;
  if(nf>.3)for(const[x,d,c,p,ly]of LIGHTS){if(x<cx-4||x>cx+W+4)continue;const y=ly;if(y<cy||y>cy+H)continue;if(((F>>3)+p*7|0)%23===0)continue;px(x,y,d<8?2:1,1,c)}
  if(nf>.3&&cx<1700){ctx.globalAlpha=.7;for(let x=Math.floor(Math.max(cx,-600)/2)*2;x<Math.min(cx+W,1700);x+=2){if(((x>>1)+(F>>3))%9===0)continue;const h=15+9*Math.sin(x*.031+F*.021)+6*Math.sin(x*.093-F*.013);if(h<5)continue;
   const y0=Math.round(ey(x)-26-h-cy),X0=Math.round(x-cx);if(y0>H||y0+h<0)continue;const a=Math.round(h*.25),b=Math.round(h*.7);
   ctx.fillStyle='#b06aff';ctx.fillRect(X0,y0,2,a);ctx.fillStyle='#5fffa0';ctx.fillRect(X0,y0+a,2,b-a);ctx.fillStyle='#2fbf70';ctx.fillRect(X0,y0+b,2,Math.round(h)-b)}ctx.globalAlpha=1}}
 {const o=orbit();if(o>5000&&lf>0&&cy+H>8900){const g=o<5200?(o-5000)/200:(5400-o)/200;for(let x=Math.floor(cx/2)*2;x<cx+W;x+=2){const y=ey(x);if(y<cy-10||y>cy+H+10)continue;px(x,y-4,2,2,g>.5?'#ffe14a':'#ffb02e');if(g>.4)px(x,y-7,2,2,'#ff8a3d');if(g>.75)px(x,y-10,2,1,'#ffd0a0')}}}
 // solar flare: a warm pulse washing over the inner system
 if(EV.flare>0&&cx<9400){const k=EV.flare,g=Math.min(1,(260-k)/20,k/60);ctx.globalAlpha=.22*g*(.7+.3*Math.sin(F*.3));ctx.fillStyle='#ffd27a';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
  for(let i=0;i<18;i++){const y=(i*53+F*3)%H,x=((F*9+i*97)%(W+80))-40;ctx.fillStyle='#fff3a0';ctx.fillRect(x,y,8,1)}}
 // meteors burning up below the station
 for(const m of MET)for(let j=0;j<6;j++)px(m.x-m.vx*j*1.5,m.y-m.vy*j*1.5,1,1,j<1?'#ffffff':j<3?'#ffe14a':'#ff8a3d');
 // the six-sided storm on the giant's north pole
 const g=X.GIANT;if(vis(g.x,g.y-g.r+60,130)){const hx=g.x,hy=g.y-g.r+58,R=64;for(let i=0;i<6;i++){const a0=i*Math.PI/3+F*.0015,a1=a0+Math.PI/3,x0=hx+Math.cos(a0)*R,y0=hy+Math.sin(a0)*R*.32,x1=hx+Math.cos(a1)*R,y1=hy+Math.sin(a1)*R*.32;
  for(let s=0;s<=1;s+=.05)px(x0+(x1-x0)*s,y0+(y1-y0)*s,2,1,'#fff3d8')}px(hx-3,hy-1,6,2,'#c9824a')}
 // big nebula shapes (behind the near clouds)
 for(const it of IT)if(it.k==='big'&&vis(it.x,it.y,110+it.s.width*it.sc/2))api.blitS(it.s,Math.round(it.x-cx-it.s.width*it.sc/2),Math.round(it.y-cy-it.s.height*it.sc/2),it.sc);
 // black hole jets
 const b=X.BH;if(vis(b.x,b.y,1100)&&Math.abs(b.x-cx-W/2)<W/2+60)for(const s of[-1,1])for(let j=90;j<1000;j+=3){const y=b.y+s*j;if(y<cy-4||y>cy+H+4)continue;const w=2+j*.012,wig=Math.sin(j*.05-F*.15*s)*w*.5;
   px(b.x+wig-w/2,y,Math.max(1,w),3,j<300?'#ffffff':j<600?'#c9a0ff':'#7a4ad0');if((j+F)%9===0)px(b.x+wig+(Math.random()-.5)*w*3,y,1,1,'#ff9be6')}}

// world pass: behind coins, enemies and the player
function world(){if(!X)return;setView();
 for(const it of IT){if(it.x==null||it.noDraw||it.k==='big')continue;const c=it.s?frame(it.s):null,m=110+(c?Math.max(c.width,c.height):60);if(!vis(it.x,it.y,m))continue;
  const x=it.x,y=it.y+(it.bob?Math.sin(F*.03+it.ph)*it.bob:0);
  if(it===NPO){NPA=Math.max(0,Math.min(1,NPA+(NPD>=54?.1:-.08)));if(NPA>0&&window.__plate)window.__plate(ctx,x-cx,y-cy-(c?c.height:24)/2-4,it.n,NPA);else if(NPD<0)NPO=null}
  switch(it.k){
   case 'kite':{const a=Math.sin(F*.02+it.ph)*it.wob;X.rotd(c,x,y,a);for(let i=1;i<16;i++)px(x+Math.sin(i*.7+F*.08)*3,y+5+i*2,1,1,i%3?'#ffe14a':'#ff5f8f');continue}
   case 'train':{for(let i=0;i<14;i++){const tx=x+i*13,ty=y+Math.sin(i*.4)*2;if(tx<cx-4||tx>cx+W+4)continue;px(tx,ty,2,1,'#ffffff');px(tx-3,ty,2,1,'#5a6a9a')}continue}
   case 'cow':X.rotd(c,x,y,it.ca*.9);continue;
   case 'jets':{blitC(c,x,y);const s=get('Comet lander');blitC(SPR.lander,s.x,s.y+Math.sin(F*.02)*1);for(let i=0;i<10;i++){const k=(F*.5+i*9)%40;px(x+8+k*.4,y-10-k,1,1,i%2?'#ffffff':'#bfe6ff')}continue}
   case 'astmoon':{blitC(c,x,y);const a=F*.012+it.ph,mx=x+Math.cos(a)*34,my=y+Math.sin(a)*14;if(Math.sin(a)<0)blitC(SPR.astmini,mx,my);else blitC(SPR.astmini,mx,my);continue}
   case 'nudge':{blitC(c,x,y);const k=(F+it.ph*99|0)%420;if(k<300){const p=k/300;blitC(SPR.probe,x-220+p*210,y-80+p*76)}else if(k<330){const r=(k-300)*1.2;for(let i=0;i<12;i++){const a=i/12*6.28;px(x-8+Math.cos(a)*r,y-4+Math.sin(a)*r,2,2,i%2?'#ffffff':'#ffe14a')}}
    else for(let i=0;i<8;i++)px(x-8-((k-330)*.3)*(1+i*.2),y-4-((k-330)*.2)*(i%3),1,1,'#b8a48c');continue}
   case 'rain':{for(let i=0;i<16;i++){const k=(F*.6+i*13)%120,sx=x-60+((i*37)%120);px(sx,y-40+k,1,1,(F+i)%7<2?'#ffffff':'#bfe6ff');if((F+i*5)%20<3)px(sx-1,y-40+k,3,1,'#ffffff')}continue}
   case 'hex':continue;
   case 'plume':{blitC(c,x,y);for(let i=0;i<14;i++){const k=(F*.4+i*7)%44,a=-1.57+Math.sin(i*1.7)*.5,r=k;px(x+Math.cos(a)*r*.5+Math.sin(i)*3,y-12-r+k*k*.015,1,1,k<15?'#fff3a0':'#ffb02e')}continue}
   case 'geyser':{blitC(c,x,y);for(let i=0;i<14;i++){const k=(F*.5+i*7)%46;px(x+Math.sin(i*2.3)*k*.18,y+10+k,1,1,k<20?'#ffffff':'#9fe8ff')}continue}
   case 'visitor':X.rotd(c,x,y,F*.01);continue;
   case 'sword':{blitC(c,x,y);const bx=x-2,by=y-10,fl=(F>>2)&1;for(let j=0;j<26;j++){px(bx,by-j,2,1,'#ffffff');px(bx-1,by-j,1,1,fl?'#5ff7ff':'#9ff7ff');px(bx+2,by-j,1,1,fl?'#5ff7ff':'#9ff7ff')}continue}
   case 'galleon':blitC(c,x,y,it.f);continue;
   case 'kelp':{for(let s=0;s<4;s++)for(let j=0;j<46-s*7;j+=2){const kx=x-18+s*12+Math.sin(j*.12+F*.03+s)*4*(j/40);px(kx,y+24-j,2,2,j%6<2?'#7cd85a':'#3a9a3a');if(j%8===0)px(kx+2,y+24-j,2,1,'#a8e870')}continue}
   case 'ink':{X.rotd(c,x,y,it.ang,1,-c.height+2);const nx=Math.sin(it.ang),ny=-Math.cos(it.ang);for(let i=0;i<12;i++){const k=(F*.5+i*6)%36,h=c.height+2+k-k*k*.03,sd=Math.sin(i*2.1)*k*.25;px(x+nx*h+(-ny)*sd,y+ny*h+nx*sd,2,2,i%3?'#7a3ad0':'#ff7ae0')}continue}
   case 'pulsar':{blitC(c,x,y);const a=F*.12;for(const s of[0,Math.PI])for(let j=5;j<60;j+=2)px(x+Math.cos(a+s)*j,y+Math.sin(a+s)*j,j<20?2:1,j<20?2:1,j<30?'#ffffff':'#9fe8ff');continue}
   case 'clock':{blitC(c,x,y);const a=t*.00004-1.2;for(let j=0;j<6;j++)px(x+Math.cos(a)*j,y+Math.sin(a)*j,1,1,'#2a2a33');for(let j=0;j<4;j++)px(x+Math.cos(-1.9)*j,y+Math.sin(-1.9)*j,1,1,'#c81e3a');continue}
   case 'ripple':{for(let k=0;k<3;k++){const r=((F*.4+k*27)%80)+4;for(let i=0;i<28;i++){const a=i/28*6.28;px(x+Math.cos(a)*r,y+Math.sin(a)*r*.55,1,1,r<40?'#c9a0ff':'#6a4ab8')}}for(const s of[-1,1]){const a=F*.05;blitC(SPR.pulsar,x+Math.cos(a)*6*s,y+Math.sin(a)*3*s)}continue}
  }
  if(it.body){X.rotd(c,x,y,it.ang,1,-c.height+2);if(it.s===SPR.school){const nx=Math.sin(it.ang),ny=-Math.cos(it.ang);for(let i=0;i<4;i++){const d=14+i*8,hh=4+Math.abs(Math.sin(F*.08+i))*3;blitC(SPR.tsq[i],x+(-ny)*d+nx*hh,y+nx*d+ny*hh)}}continue}
  if(it.hl){if(++it.hl>120)it.hl=0;else{const m=it.spin?Math.max(c.width,c.height):0;window.__hlRing(ctx,x-cx,y-cy,it.hl,20,m||c.width,m||c.height)}}
  if(it.spin)X.rotd(c,x,y,F*it.spin+it.ph);else if(it.wob)X.rotd(c,x,y,Math.sin(F*.02+it.ph)*it.wob);else blitC(c,x,y)}
 drawRocks();
 // the whale family, during their migration
 if(EV.pod)for(let i=0;i<4;i++){const x=EV.podX-i*70-(i===2?20:0),y=3700+Math.sin(EV.podX*.01+i)*24+(i%2?40:-10);if(!vis(x,y,140))continue;const c=i===1||i===3?SPR.calf:SPR.whale;api.blitS(c,Math.round(x-cx-c.width),Math.round(y-cy-c.height),2,true)}}

const dbg={IT,force(k){if(k==='night'){tOff=(3600-t%5400+5400)%5400}else if(k==='rise'){tOff=(5250-t%5400+5400)%5400}else if(k==='day'){tOff=(500-t%5400+5400)%5400}else if(k==='met')EV.met=900;else if(k==='flare')EV.flare=200;else if(k==='nova')EV.nova=1200;else if(k==='pod'){EV.pod=1;EV.podX=9500}},
 spots(){return IT.filter(i=>i.x!=null).map(i=>({n:i.n,k:i.k,x:i.body?i.dx:i.x,y:i.body?i.dy:i.y}))},get EV(){return EV},get LUN(){return LUN},get t(){return t},IT,ROWS,NOTE,REN,orbit,nightF};
window.SPACE_MORE={ren:REN,note:NOTE,get on(){return S_.on},init,update,bg,planets,world,dbg};
})();
