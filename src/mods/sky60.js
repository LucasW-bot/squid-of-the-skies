// Act II (the skies): more to discover. Birds, weather, aircraft history, odd lost things, night-sky
// sights, rare events and a few small secrets. Hooks come from e/fixes-sky.mjs (window.SKYMORE).
// Everything is in world coordinates (y = SEA - altitude in px), culled with a wide margin, and harmless:
// the only physical effects are two gentle lifting columns (an updraft and a waterspout).
(function(){
'use strict';
// ---------------------------------------------------------------- codex rows
// The act's own discoveries, renamed to sentence case with clean notes: [name the act passes, new name, note].
const OLD=[
['Seaside Skies','Seaside skies','Salty breezes, gulls and kites over the islands. Your new wings work.'],
['Cloud Kingdom','Cloud kingdom','Floating cloud islands, a cloud castle and a rainbow you can fly under. 2 to 6 km up.'],
['Storm Front','Storm front','Black thunderheads, sideways rain and lightning that hurts. Mind the gusts. 6 to 10 km.'],
['Jet Stream','Jet stream','Rivers of wind at 300 km/h. Ride the currents and dodge the jets. 10 to 18 km.'],
['Stratosphere','Stratosphere','Thin air, ozone glow, auroras and the curve of the Earth. 18 to 50 km.'],
['Edge of Space','Edge of space','The sky turns black. Space is right there, but you need a suit to go further.'],
['Ozone Glow','Ozone glow','The ozone layer shimmers around you, soaking up the harsh sunlight.'],
['Aurora Curtain','Aurora curtain','Green and violet curtains of light ripple across the sky.'],
['Lighthouse Isle','Lighthouse isle','A candy-striped lighthouse keeps watch over the islands. The keeper waves at flying squids.'],
['Kite Festival','Kite festival','Kites of every colour dance above the island. Try not to get tangled.'],
['Butterfly Meadow','Butterfly meadow','A floating meadow drifting above the sea, full of flowers and butterflies.'],
['Cloud Castle','Cloud castle','A castle carved from cloud-stone. The gate is open, so fly through the great hall.'],
['Rainbow Bridge','Rainbow bridge','A rainbow you can fly under. Legend says the coins at its top are worth double.'],
['Crashed Hot-Air Balloon','Crashed hot-air balloon','Someone flew too close to the storm. The basket is still full of picnic snacks.'],
['Floating Temple','Floating temple','An old sky temple. Its glowing orb hums with the voices of long-gone cloud monks.'],
['Eye of the Storm','Eye of the storm','A calm, silent circle in the middle of the storm. Something shiny floats at its centre.'],
['Thunderbird Nest','Thunderbird nest','A nest the size of a house on the anvil cloud. The eggs crackle. Its owner is nearby.'],
['Lost Weather Station','Lost weather station','A research station blown up here in a storm. The wind gauge still spins very fast.'],
['Stratos Capsule','Stratos capsule','A record jump capsule hanging from a balloon 30 km up. Step out onto the ledge if you dare.'],
['Derelict Satellite','Derelict satellite','An old satellite that fell out of orbit and got stuck up here. It still beeps.'],
['Sky Pirate Fleet','Sky pirate fleet','Three patched airships flying the skull and crossbones. Their cannons are loaded.'],
['Golden Mega-Coin','Golden mega-coin','A giant sky coin worth 20 normal ones. They come back every few minutes.'],
['Jet Stream Current','Jet stream current','A river of wind. Ride it and you fly at 300 km/h.'],
['The Squidyear Blimp','Squidyear blimp','A big friendly blimp. Bouncy, too.'],
['Airliner','Airliner','Flight SQ-2000. The passengers are filming you.'],
['Angry Seagulls','Angry seagulls','They want your snacks. You are the snack.'],
['Hawks','Hawks','They circle high, then dive like missiles.'],
['Eagles','Eagles','Bigger, faster divers. Ink-dash through them to stun them.'],
['Sky Pirates','Sky pirates','Airship gunners lob cannonballs. Their decks make handy landing spots.'],
['Sky Drones','Sky drones','Hovering drones that keep their distance and shoot lasers.'],
['Living Thunderclouds','Living thunderclouds','Storm spirits charge up, then drop a bolt where you were.'],
['Fighter Jets','Fighter jets','They strafe in straight lines. Get out of their row.'],
['The Thunderbird','The thunderbird','A storm bird the size of a plane. It swoops and throws ball lightning.'],
['FCB Helicopters','FCB helicopters','Black helicopters with agents leaning out, firing sleepy darts and nets.'],
['FCB Black Jets','FCB black jets','The FCB brought jets. They know about the coins.'],
['FCB Command Ship','FCB command ship','The Federal Cephalopod Bureau flies its HQ. It launches helicopters.'],
];
// New discoveries: [name, note].
const NEW=[
// seaside skies
['Wandering albatross','Wings over 3 m wide. It can glide for hours over the sea without a single flap.'],
['Frigatebird','It stays up for weeks over the ocean and naps in flight, half its brain at a time.'],
['Pelican squadron','Pelicans skim the waves in a line, riding the air pushed up by the swell.'],
['Flying fish','They glide up to 200 m on wing-like fins to escape hunters below. Old neighbours.'],
['Gannets','Gannets dive into the sea at 85 km/h. Air sacs in their faces cushion the hit.'],
['Storm petrels','Tiny seabirds that patter on the waves as if they were walking on water.'],
['Breaching humpback','A humpback leaps out of the sea and lands with a boom. Nobody knows quite why.'],
['Tentacle wave','Something huge waves hello from the deep. The ocean has not forgotten you.'],
['Rubber duck','In 1992 a ship lost 28,000 bath toys at sea. Some floated for 15 years.'],
['Message in a bottle','Some bottles drift for over 100 years. This one is addressed to a squid.'],
['Waterspout','A spinning column of air over water. Most are weak, and this one gives you a lift.'],
['Sea fog','Fog forms when warm, damp air drifts over cold water. Sailors used foghorns.'],
['First powered flyer','The first powered flight in 1903 lasted 12 seconds and covered 37 m.'],
['Paper airplane','The longest paper airplane flight on record is about 88 m. This one is beating it.'],
['Lawn chair balloonist','Someone tied weather balloons to a garden chair and packed sandwiches.'],
['Paraglider','Paragliders climb in rising warm air called thermals, circling like hawks.'],
['Runaway kite','A kite trailing its snapped string. Somewhere a kid is still holding the spool.'],
['Giant soap bubble','The biggest soap bubble on record held about 96 cubic metres of air.'],
['Dandelion seeds','Each seed rides a tiny parachute and a ring of spinning air. Some travel 100 km.'],
['Ballooning spiders','Baby spiders let out silk and ride the wind, sometimes 4 km up.'],
['Swifts','A common swift can stay in the air for 10 months without landing.'],
['Starling murmuration','Thousands of starlings swirl as one. Each bird copies its 7 nearest neighbours.'],
['Squid-shaped cloud','A cloud shaped just like you. Seeing shapes in clouds is called pareidolia.'],
['Arctic terns','Arctic terns fly from pole to pole and back every year, about 70,000 km.'],
['Painted lady butterflies','They migrate up to 14,000 km, riding winds 500 m or more above the ground.'],
['Banner plane','A little plane towing an ad. This one says sky coins, which seems suspicious.'],
['Hot-air balloons','The first hot-air balloon passengers, in 1783, were a sheep, a duck and a rooster.'],
['Hang gliders','A hang glider pilot hangs under the wing and steers by shifting their weight.'],
['Sky lanterns','Paper lanterns lifted by a small flame. They glow like slow orange stars.'],
['Fireworks','Fireworks were invented in China more than 1,000 years ago.'],
// cloud kingdom
['Lenticular clouds','Lens-shaped clouds that sit still while the wind races through them.'],
['Virga','Rain that falls from a cloud but dries up before it reaches the ground.'],
['Glory','A ring of rainbow light around your shadow on the cloud below. Pilots see it too.'],
['Giant beanstalk','A beanstalk that grew all the way from the sea to the clouds. Mind the giant.'],
['Golden egg','A golden egg in a nest at the top of the beanstalk. Old tales mention a goose.'],
['Farmhouse in a cyclone',"In L. Frank Baum's 1900 book The Wonderful Wizard of Oz, a cyclone carries Dorothy's farmhouse, with her dog Toto, all the way to Oz."],
['Winged horse','A winged horse resting on a cloud. Old myths say it sprang from the sea.'],
['Cloud whale','A cloud the exact shape of a whale. It even spouts.'],
['Passenger airship','In the 1930s airships crossed the Atlantic with dining rooms and a piano.'],
['Wing walker','In the 1920s stunt fliers walked on the wings of biplanes at county fairs.'],
['Lost homework','A page of homework blown out of a window. The dog did not eat it after all.'],
['Runaway party balloon','A helium party balloon can rise about 10 km before it pops.'],
['Flying carpet','A patterned rug flying on its own. It seems to know where it is going.'],
['Parked broom','A broom parked on a cloud. Its owner must be nearby.'],
['Endless waterfall','A floating island that pours water forever. Nobody knows where it comes from.'],
['Pot of gold','You found the end of the rainbow. The pot is full of chocolate coins.'],
['Cloud nine','You are on cloud nine. Stay as long as you like.'],
['Tiny caped dog','A small dog in a red cape, flying with one paw forward. It looks very proud.'],
['Cloud throne','A throne of cloud in the great hall. Very comfy and a little damp.'],
['Great migration','Billions of birds migrate each year, many of them 2 to 4 km up.'],
['Green flash','Just as the sun sets, its top edge can flash green for a second.'],
// storm front
['Highest summit','The tallest mountain tops out at 8,849 m. Here it pokes through the storm.'],
['Bar-headed geese','These geese fly over the highest mountains, where the air is thin and cold.'],
['Mammatus clouds','Pouches hanging under a storm anvil, made by sinking cold, wet air.'],
['Hailstones','Hail grows as updrafts toss ice up and down. The biggest weighed nearly 1 kg.'],
['Storm updraft','Storm updrafts can top 150 km/h, strong enough to hold hail in the air.'],
['Ghost ship','A sailing ship with no crew, cruising through the storm clouds.'],
["St. Elmo's fire",'A blue glow on masts and wingtips in storms. Sailors took it as a good sign.'],
['Hurricane hunter','Weather planes fly straight into storms to measure them.'],
['Inside-out umbrella','Turned inside out at 6,000 m. It never stood a chance.'],
['Flying garden shed','Storms can lift surprising things. This shed still has the rake inside.'],
['Flying trampoline','Storms blow away backyard trampolines every year. This one bounced very high.'],
['Storm hammer','A stone hammer sunk into a thundercloud. It will not budge.'],
['Kite with a key','In 1752 a kite and a key showed that lightning is electricity. Do not try it.'],
['Cloud dragon','A long dragon swimming through the storm. Old tales say dragons bring the rain.'],
['Silver lining','Every cloud has one. This is that cloud.'],
['Red sprites','Red flashes that leap up from storm tops at night. They last a few thousandths of a second.'],
['Blue jets','Blue cones of light that shoot up from thunderstorm tops toward space.'],
// jet stream
["Rüppell's vulture",'The highest-flying bird on record was hit by a plane at 11,300 m in 1973.'],
['Contrails','Water vapour from jet engines freezes into long lines of ice crystals.'],
['Cirrus clouds','Thin wisps of ice 8 to 12 km up. Sailors called them mares\' tails.'],
['Sun dogs','Ice crystals bend sunlight into two bright spots either side of the sun.'],
['Supersonic airliner','A needle-nosed airliner that crossed the Atlantic in 3.5 hours at 18 km up.'],
['Piggyback space plane','Big jets once carried space planes on their backs between landing sites.'],
['Pizza drone','A delivery drone carrying a pizza, very lost at 12 km. The pizza is frozen solid.'],
['Reindeer sleigh','A sleigh pulled by eight reindeer, practising its route a few months early.'],
['Weather balloons','Launched twice a day from about 900 sites. They swell as they rise, then pop.'],
// stratosphere
['Spy plane','Cold War spy planes cruised above 21 km. The pilots wore pressure suits.'],
['Mother-of-pearl clouds','Nacreous clouds form 15 to 25 km up in polar winter and shine like a shell.'],
['Noctilucent clouds','Night-shining clouds about 80 km up, the highest on Earth. They glow electric blue.'],
['Airglow','The upper air glows a faint green all night, even with no moon.'],
['Elves','Huge red rings that flash 90 km up for a thousandth of a second after lightning.'],
['Station flyover','A bright dot crossing the night sky in minutes. People live up there.'],
['Line of satellites','New satellites, still bunched up after launch, crossing the sky like beads.'],
['Meteor shower','Specks of comet dust burning up 80 to 100 km above you.'],
['Rocket launch','A rocket reaches orbit in about 8 minutes. You are taking the scenic route.'],
['Balloon teddy bear','Students have sent teddy bears in tiny suits to 30 km on weather balloons.'],
['Stratosphere skydiver','In 2014 a jumper fell from 41 km and broke the sound barrier on the way down.'],
['Curve of the Earth','From 20 km up you can see the planet bend at the horizon.'],
['Moonlight','The moon is about 384,000 km away. You will get a closer look soon.'],
['Flying saucer','A silver saucer that blinks, hovers and zips away when you get close.'],
// sky stories
['Laputa',"In Jonathan Swift's Gulliver's Travels (1726), Laputa is a flying island. A giant lodestone at its centre lifts it and steers it."],
['Balloon Victoria',"In Jules Verne's 1863 novel Five Weeks in a Balloon, three travellers cross Africa from east to west in the hydrogen balloon Victoria."],
['Icarus','In Greek myth, Icarus flew on wings of feathers and wax made by his father, Daedalus. He went too close to the sun, the wax melted and he fell into the sea.'],
["Leonardo's flying machine",'Leonardo da Vinci drew flapping-wing flying machines in the late 1480s. The pilot beat the wings with arms and legs. None was built in his lifetime.'],
["Munchausen's cannonball",'The tall tales of Baron Munchausen were first printed in 1785. The famous ride on a cannonball was added to the book a year later.'],
['Flying burrito','A foil-wrapped burrito the size of a pillow, drifting on the wind. Someone ordered extra guac and paid extra for it. Now it is gone forever.'],
['Golden ring trail','Three golden rings spinning in a row, high in the sky. Something very blue and very fast blew through here.'],
['Straw hat','A battered straw hat with a red band, blown up by the wind. Whoever lost it said they were going to be king of the pirates.'],
['Friendship bracelet','A beaded friendship bracelet, caught on the breeze after a very long tour. The letter beads spell out S-Q-U-I-D.'],
['Home-run baseball','A baseball hit so hard it never came down. Somewhere a crowd is still waiting.'],
['Frisbee','A flying disc that caught a lucky gust. A dog on the beach is still staring at the sky.'],
['Lost sunglasses','Somebody looked too cool to notice the wind. Now these sunglasses are the coolest thing in the sky.'],
['Heart-shaped cloud','A cloud shaped exactly like a heart. Somebody up here is in love.'],
['Origami crane','A folded paper crane. An old tradition says that folding a thousand of them grants a wish.'],
['Winged pearls','Tiny pearls with wings. They flutter off when you get close, so sneak up on them or dash.'],
];
const NOTE={},REN={};for(const[o,n,d]of OLD){REN[o]=n;NOTE[n]=d}for(const[n,d]of NEW)NOTE[n]=d;
const ROWS=window.SQUID_ACT_DISC=window.SQUID_ACT_DISC||[];for(const[,n]of OLD)ROWS.push([n,NOTE[n],'sky']);for(const[n,d]of NEW)ROWS.push([n,d,'sky']);

// ---------------------------------------------------------------- state
let X=null,t=0;                       // act internals, own frame clock
const CYC=18000;                      // one sky day: 5 minutes. Day, dusk, night, dawn.
let clk=CYC*.08,nightOn=0,metNight=0; // clock, night flag, meteor shower tonight
let NPO=null,NPD=0,NPA=0;const ENT=[],FX=[],EV={rocket:0,mig:0,station:0,train:0,meteor:0};let MIG=[],FW=[],evCD=600;
if(/skydebug/.test(location.search))window.__ENT=ENT;
const MR=Math.random,mr=(a,b)=>a+MR()*(b-a);
const sm=x=>{x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
// night factor 0 (day) to 1 (night)
function nightF(){const p=(clk%CYC)/CYC;if(p<.58)return 0;if(p<.66)return sm((p-.58)/.08);if(p<.92)return 1;return 1-sm((p-.92)/.08)}
const isNight=()=>nightF()>.6,isDay=()=>nightF()<.05;
const hOf=y=>X.SEA-y;
const D=(n)=>{if(!X.disc.has(n))X.discover(n,NOTE[n])};
const got=n=>X.disc.has(n);
function near(x,y,r){const P=X.P,dx=P.x-x,dy=P.y-y;return dx*dx+dy*dy<r*r}

// ---------------------------------------------------------------- sprites
let S={};
function mkSprites(){const{G,spr}=X,sp=(g,pal,ol)=>spr(g.rows(),pal,ol===undefined?undefined:ol);
  const s={};
  {const g=G(46,9);g.ell(23,5,5,2.4,'w');g.poly([[19,4],[2,3],[0,4],[19,6]],'w');g.poly([[27,4],[44,3],[46,4],[27,6]],'w');g.rect(0,3,6,1,'k');g.rect(40,3,6,1,'k');g.rect(28,4,3,1,'y');s.alb=sp(g,{w:'#f4f6fa',k:'#3a3f52',y:'#ffcf6a'})}
  {const g=G(28,11);g.poly([[0,1],[8,4],[14,6],[20,4],[28,1],[21,6],[14,8],[7,6]],'k');g.ell(15,7,3,2,'r');g.rect(19,5,4,1,'g');s.frig=sp(g,{k:'#22242c',r:'#e0363c',g:'#9aa3ad'})}
  s.pel=[0,1].map(f=>{const g=G(18,9);g.ell(8,5,6,3,'b');g.rect(13,3,3,3,'b');g.rect(15,4,3,1,'y');g.rect(14,5,4,1,'o');g.poly(f?[[4,4],[12,4],[9,0]]:[[4,5],[12,5],[9,8]],'w');return sp(g,{b:'#c9b79a',w:'#8a7a62',y:'#ffcf6a',o:'#e0a040'})});
  {const g=G(9,4);g.rect(1,1,7,2,'b');g.rect(8,1,1,1,'b');g.poly([[2,1],[5,1],[4,-1]],'f');g.rect(0,0,1,4,'f');s.fish=sp(g,{b:'#5aa8e0',f:'#bfe7ff'})}
  {const g=G(13,6);g.ell(6,3,5,2,'w');g.rect(9,1,3,2,'y');g.rect(12,2,1,1,'k');g.rect(1,2,2,1,'k');s.gan=sp(g,{w:'#f4f6fa',y:'#ffe08a',k:'#3a3f52'})}
  {const g=G(7,5);g.ell(3,2,3,1.5,'k');g.rect(1,4,1,1,'k');g.rect(4,4,1,1,'k');s.pet=sp(g,{k:'#2a2d36'})}
  {const g=G(72,24);g.ell(34,12,32,9,'b');g.poly([[2,10],[0,4],[6,9],[0,18]],'b');g.map((c,x,y)=>c==='b'&&y>14?'w':c);for(let x=20;x<56;x+=3)g.rect(x,15,1,4,'g');g.poly([[44,16],[56,22],[50,15]],'w');g.ell(60,10,7,6,'b');g.rect(62,8,2,2,'k');s.whale=sp(g,{b:'#4a5568',w:'#cdd6e2',g:'#2d3542',k:'#111111'})}
  {const g=G(10,9);g.ell(4,6,4,2.5,'y');g.ell(6,3,2.5,2.5,'y');g.rect(8,3,2,1,'o');g.rect(6,2,1,1,'k');s.duck=sp(g,{y:'#ffd23f',o:'#ff8a1f',k:'#111111'})}
  {const g=G(12,5);g.rect(0,1,8,3,'g');g.rect(8,2,2,1,'g');g.rect(10,1,2,3,'c');g.rect(2,2,4,1,'p');s.bottle=sp(g,{g:'#3fae6a',c:'#9b6a3c',p:'#fff6d8'})}
  {const g=G(40,13);g.rect(2,2,36,1,'w');g.rect(2,7,36,1,'w');for(const x of[4,12,20,28,36])g.rect(x,3,1,4,'k');g.rect(14,5,10,2,'b');g.rect(17,4,4,1,'p');g.rect(0,3,2,4,'k');g.rect(38,3,2,4,'w');s.flyer=sp(g,{w:'#efe2c0',k:'#6b4320',b:'#8a5a2b',p:'#3a3f52'})}
  {const g=G(11,5);g.poly([[0,2],[11,0],[11,1],[3,3]],'w');g.poly([[0,2],[11,1],[6,4]],'s');s.paper=sp(g,{w:'#ffffff',s:'#d6dbe6'})}
  {const g=G(30,46);const cols='roygbpw';const rr=X.mul(7);for(let i=0;i<16;i++){const x=4+rr()*22,y=4+rr()*16;g.ell(x,y,3.2,3.6,cols[i%7])}for(let i=0;i<7;i++)g.line(6+i*3,20,15,32,'k');g.rect(9,33,12,2,'c');g.rect(9,35,2,6,'c');g.rect(19,35,2,6,'c');g.rect(9,38,12,2,'c');g.rect(13,28,4,5,'s');g.rect(13,26,4,2,'h');
    s.chair=sp(g,{r:'#ff4d4d',o:'#ff9a3c',y:'#ffe14a',g:'#5fd35a',b:'#4dbbff',p:'#b05cff',w:'#f4f6fa',k:'#3a3f52',c:'#3fae4a',s:'#2a4fb0',h:'#f1c27d'})}
  {const g=G(34,26);g.ell(17,6,16,6,'c');g.ell(17,8,14,4,'.');g.map((c,x)=>c==='c'&&(x>>2)%2?'d':c);for(const x of[2,10,24,32])g.line(x,7,17,21,'k');g.rect(15,20,4,3,'p');g.rect(15,23,4,2,'b');s.para=sp(g,{c:'#7a5cff',d:'#ffd23f',k:'#3a3f52',p:'#ff4d4d',b:'#2a4fb0'})}
  {const g=G(9,9);g.poly([[4.5,0],[9,4.5],[4.5,9],[0,4.5]],'a');g.line(4.5,0,4.5,9,'b');g.line(0,4.5,9,4.5,'b');s.kite=sp(g,{a:'#4dd0ff',b:'#ffffff'})}
  {const g=G(6,7);g.ell(3,2,2.5,2.5,'w');g.line(3,4,3,7,'s');s.seed=sp(g,{w:'#ffffff',s:'#d6dbe6'},'')}
  {const g=G(108,50);g.ell(46,22,24,15,'c');g.ell(30,18,12,11,'c');g.ell(60,16,14,12,'c');for(let i=0;i<6;i++)for(let k=0;k<24;k++){const x=36+i*8+Math.sin(k*.4+i)*4,y=30+k;g.ell(x,y,2.5-k*.06,1.8,'c')}g.ell(80,26,22,8,'c');g.map((c,x,y)=>c==='c'&&y>36?'b':c);g.rect(48,18,3,3,'e');g.rect(56,18,3,3,'e');
    s.sqcloud=sp(g,{c:'#ffffff',b:'#cfe4fa',e:'#9fb4d8'})}
  {const g=G(160,60);for(const[cy,rx,ry]of[[14,70,8],[30,80,9],[46,64,8]]){g.ell(80,cy,rx,ry,'a');g.ell(80,cy+3,rx-6,ry-4,'b')}g.map((c,x,y)=>c==='a'&&y%16<4?'c':c);s.lens=sp(g,{a:'#fff8fd',b:'#e3d9ff',c:'#ffffff'})}
  {const g=G(14,16);g.ell(7,4,6,4,'l');g.ell(7,4,3,2,'L');g.ell(7,12,6,4,'n');g.ell(5,10,1.5,1,'.');g.ell(4,12,2,2.5,'y');g.ell(9,11,2,2.5,'y');s.egg=sp(g,{l:'#fff27a',L:'#ffd23f',n:'#8a5a2b',y:'#ffcf3a'})}
  {const g=G(30,26);g.poly([[0,12],[15,1],[30,12]],'r');g.map((c,x,y)=>c==='r'&&(x+y)%4===0?'R':c);g.rect(21,3,3,6,'r');g.rect(4,12,22,13,'h');g.map((c,x,y)=>c==='h'&&y%3===0?'H':c);
    g.rect(5,14,11,8,'w');g.rect(5,14,11,1,'f');g.rect(7,18,5,3,'k');g.px(6,17,'k');g.rect(11,16,3,3,'k');g.px(11,15,'k');g.px(13,15,'k');g.px(14,17,'k');g.px(12,17,'e');g.rect(5,21,11,1,'f');
    g.rect(18,16,5,9,'d');g.px(21,20,'y');g.rect(3,25,24,1,'d');
    s.farm=sp(g,{r:'#6f747c',R:'#5d6168',h:'#aeb2b8',H:'#93979e',w:'#e4e9ec',f:'#6f747c',k:'#111111',e:'#ffffff',d:'#5a5f66',y:'#d8c27a'})}
  s.horse=[0,1].map(f=>{const g=G(36,28);g.ell(17,16,10,5,'w');g.poly([[24,14],[29,4],[33,6],[28,16]],'w');g.ell(31,5,4,2.5,'w');g.rect(32,4,1,1,'k');g.rect(26,3,4,1,'m');for(const x of[10,13,21,24])g.rect(x,19,2,8,'w');g.poly([[7,14],[2,22],[8,17]],'m');
    g.poly(f?[[14,12],[6,0],[20,4],[22,12]]:[[14,13],[4,20],[18,18],[22,13]],'f');return sp(g,{w:'#fbf8ff',m:'#ffd23f',k:'#111111',f:'#e8e4ff'})});
  {const g=G(96,40);g.ell(44,22,38,14,'a');g.poly([[8,20],[0,8],[4,6],[12,18]],'a');g.poly([[8,24],[0,34],[4,36],[12,26]],'a');g.ell(80,20,10,10,'a');g.map((c,x,y)=>c==='a'&&y>27?'b':c==='a'&&y<12?'c':c);g.rect(74,18,2,2,'e');for(let x=50;x<80;x+=4)g.rect(x,28,2,6,'b');
    s.cwhale=sp(g,{a:'#ffffff',b:'#cfe4fa',c:'#ffffff',e:'#7a8bb0'})}
  {const g=G(124,36);g.ell(62,13,58,12,'s');g.map((c,x,y)=>c==='s'&&x%10===0?'S':c);g.poly([[10,6],[0,0],[0,12],[8,12]],'f');g.poly([[10,20],[0,26],[0,14],[8,14]],'f');g.rect(46,25,32,8,'g');for(let x=49;x<76;x+=4)g.rect(x,28,2,2,'w');g.rect(4,12,6,2,'r');
    s.zep=sp(g,{s:'#c9ced8',S:'#9aa3ad',f:'#9aa3ad',g:'#6b7280',w:'#fff6a0',r:'#e0363c'})}
  {const g=G(30,18);g.rect(2,4,26,2,'w');g.rect(4,12,22,2,'w');g.rect(6,6,1,6,'k');g.rect(23,6,1,6,'k');g.ell(15,9,11,2.5,'r');g.rect(26,6,1,6,'p');g.rect(1,6,4,2,'r');g.rect(14,0,2,4,'b');g.rect(14,0,2,1,'s');s.biplane=sp(g,{w:'#ffe14a',r:'#e0363c',k:'#3a3f52',p:'#c9ced8',b:'#2a4fb0',s:'#f1c27d'})}
  {const g=G(10,12);g.rect(0,0,10,12,'p');for(let y=2;y<11;y+=2)g.rect(1,y,y%4?8:6,1,'l');g.rect(2,0,1,12,'m');g.text('B',6,1,'r');s.hw=sp(g,{p:'#fbfbf4',l:'#8fb0e0',m:'#ff9a9a',r:'#e0363c'})}
  {const g=G(9,22);g.ell(4.5,5,4,5,'r');g.rect(4,10,1,1,'r');g.line(4.5,11,3,21,'k');s.pballoon=sp(g,{r:'#ff3a3a',k:'#9aa3ad'})}
  {const g=G(28,8);g.rect(2,1,24,5,'r');g.rect(4,2,20,3,'y');g.map((c,x)=>c==='y'&&x%4===0?'b':c);for(let x=2;x<26;x+=3){g.px(x,6,'t');g.px(x,0,'t')}g.rect(0,2,2,3,'t');g.rect(26,2,2,3,'t');s.carpet=sp(g,{r:'#b0203a',y:'#ffd23f',b:'#2a4fb0',t:'#ffe14a'})}
  {const g=G(30,8);g.rect(0,3,20,1,'h');g.poly([[19,1],[30,0],[30,7],[19,6]],'b');g.line(19,3,30,2,'B');g.line(19,5,30,6,'B');s.broom=sp(g,{h:'#8a5a2b',b:'#d8b06a',B:'#a07a3a'})}
  {const g=G(16,8);g.ell(7,4,5,2,'b');g.rect(11,2,3,3,'b');g.rect(13,1,1,1,'b');g.rect(14,3,2,1,'b');g.rect(13,3,1,1,'k');g.poly([[3,3],[0,1],[0,6],[4,5]],'c');g.rect(2,5,1,2,'b');g.rect(10,5,1,2,'b');s.dog=sp(g,{b:'#c98a4b',k:'#111111',c:'#e0203a'})}
  {const g=G(16,22);g.rect(2,4,12,16,'c');g.rect(0,0,16,6,'c');g.rect(4,8,8,8,'C');g.rect(1,20,4,2,'c');g.rect(11,20,4,2,'c');g.rect(6,1,4,2,'g');s.throne=sp(g,{c:'#ffffff',C:'#e3d9ff',g:'#ffd23f'})}
  {const g=G(14,12);g.ell(7,7,6,5,'k');g.rect(1,3,12,2,'k');g.ell(4,3,2,1.5,'y');g.ell(7,2,2,1.5,'y');g.ell(10,3,2,1.5,'y');g.rect(5,7,4,2,'y');s.pot=sp(g,{k:'#2a2d36',y:'#ffd23f'})}
  {const g=G(200,150);g.poly([[0,150],[86,8],[100,0],[118,14],[200,150]],'r');g.map((c,x,y)=>c!=='r'?c:y<40+Math.sin(x*.3)*6?'w':y<60+Math.sin(x*.21)*8&&(x+y)%3?'w':(x*3+y)%13<3?'R':c);s.peak=sp(g,{r:'#7a7f92',R:'#5d6274',w:'#f4f6fa'})}
  s.goose=[0,1].map(f=>{const g=G(10,5);g.rect(2,2,6,1,'b');g.rect(8,1,2,1,'w');g.rect(9,1,1,1,'k');g.poly(f?[[3,2],[7,2],[4,0]]:[[3,2],[7,2],[4,5]],'g');return sp(g,{b:'#d6d0c0',w:'#ffffff',k:'#3a3f52',g:'#9a907c'})});
  {const g=G(220,72);g.ell(110,16,108,14,'a');for(let i=0;i<11;i++)g.ell(16+i*19,30+(i%2)*3,10,12+(i%3)*3,'a');g.map((c,x,y)=>c==='a'&&y>34?'b':c==='a'&&y<6?'c':c);s.mamma=sp(g,X.CP.storm)}
  {const g=G(74,60);g.poly([[0,44],[74,44],[64,58],[8,58]],'h');g.rect(20,6,2,38,'m');g.rect(46,2,2,42,'m');g.poly([[23,8],[40,14],[38,36],[23,38]],'s');g.poly([[49,4],[66,12],[64,36],[49,38]],'s');g.map((c,x,y)=>c==='s'&&(x*7+y*3)%11===0?'.':c);g.rect(64,38,10,2,'h');g.rect(10,48,4,3,'w');g.rect(30,48,4,3,'w');g.rect(50,48,4,3,'w');
    s.ghost=sp(g,{h:'#6f8a86',m:'#5b6e6b',s:'#cfe3dd',w:'#bfffe8'})}
  {const g=G(48,16);g.ell(26,8,20,4,'w');g.poly([[42,6],[48,8],[42,10]],'k');g.rect(16,3,18,2,'g');g.rect(18,9,16,2,'g');for(const x of[20,30])g.rect(x,1,1,4,'p');g.poly([[4,8],[2,1],[8,1],[10,7]],'w');g.rect(6,7,34,1,'r');s.hunter=sp(g,{w:'#e8ecf2',k:'#3a3f52',g:'#9aa3ad',p:'#2a2d36',r:'#e0363c'})}
  {const g=G(16,16);g.poly([[0,0],[4,6],[8,2],[12,6],[16,0],[13,8],[3,8]],'u');g.line(8,6,8,15,'k');g.rect(8,15,3,1,'k');s.umb=sp(g,{u:'#7a5cff',k:'#3a3f52'})}
  {const g=G(20,20);g.poly([[0,7],[10,0],[20,7]],'r');g.rect(2,7,16,13,'w');g.map((c,x,y)=>c==='w'&&x%4===0?'W':c);g.rect(8,11,5,9,'d');g.rect(12,15,1,1,'k');g.rect(3,10,4,4,'g');g.line(15,9,17,18,'k');s.shed=sp(g,{r:'#7a4f2a',w:'#b5895a',W:'#9a7046',d:'#6b4320',k:'#3a3f52',g:'#bfe7ff'})}
  {const g=G(30,12);g.ell(15,3,14,3,'b');g.ell(15,3,11,2,'k');for(const x of[4,11,19,26])g.line(x,5,x+(x<15?-1:1),11,'l');s.tramp=sp(g,{b:'#2a6fd6',k:'#1d1f26',l:'#9aa3ad'})}
  {const g=G(14,22);g.rect(0,0,14,8,'s');g.rect(0,0,14,2,'S');g.rect(6,8,3,14,'h');g.rect(6,20,3,2,'l');s.hammer=sp(g,{s:'#9aa3ad',S:'#c9ced8',h:'#8a5a2b',l:'#3a3f52'})}
  {const g=G(7,4);g.ell(1.5,1.5,1.5,1.5,'y');g.rect(3,1,4,1,'y');g.rect(5,2,1,1,'y');s.key=sp(g,{y:'#ffd23f'})}
  {const g=G(160,46);g.ell(80,28,74,14,'a');g.ell(50,20,26,16,'a');g.ell(100,16,30,16,'a');g.map((c,x,y)=>c!=='a'?c:g.get(x,y-2)==='.'?'c':y>34?'b':c);s.silver=sp(g,{a:'#5a5f80',b:'#3e4260',c:'#f4f8ff'})}
  {const g=G(36,11);g.ell(18,6,5,2.5,'b');g.poly([[14,5],[0,2],[2,7],[14,7]],'w');g.poly([[22,5],[36,2],[34,7],[22,7]],'w');g.rect(22,3,4,2,'h');g.rect(26,4,2,1,'y');g.rect(16,2,4,1,'c');s.vult=sp(g,{b:'#8a6a4a',w:'#5a3e22',h:'#d8c8b0',y:'#3a3f52',c:'#f4f6fa'})}
  s.cirrus=[0,1,2].map(i=>{const g=G(130,18),rr=X.mul(300+i);for(let k=0;k<7;k++){let x=rr()*40,y=4+rr()*10;for(let j=0;j<60+rr()*30;j++){x+=1.3;y+=Math.sin(j*.08+k)*.35;g.px(x,y,j%9<6?'a':'b')}}return sp(g,{a:'#f4f8ff',b:'#d8e6fb'},'')});
  {const g=G(66,16);g.poly([[0,8],[10,6],[54,6],[66,8],[54,10],[10,10]],'w');g.poly([[20,9],[44,9],[48,14],[16,14]],'g');g.poly([[4,7],[0,1],[6,1],[10,7]],'w');g.rect(14,7,36,1,'b');s.sst=sp(g,{w:'#f4f6fa',g:'#c9ced8',b:'#2a6fd6'})}
  {const g=G(84,34);g.rect(6,18,66,8,'w');g.ell(72,22,10,4,'w');g.poly([[0,16],[8,18],[8,26],[2,24]],'w');g.poly([[1,10],[7,10],[14,18],[6,18]],'b');g.rect(10,23,60,1,'b');g.poly([[32,25],[48,25],[40,32],[26,32]],'g');
    g.ell(46,11,20,4,'o');g.rect(26,9,16,4,'o');g.poly([[26,6],[30,6],[34,10],[26,10]],'o');g.map((c,x,y)=>c==='o'&&y>12?'k':c);g.line(38,15,38,18,'g');g.line(52,15,52,18,'g');
    s.piggy=sp(g,{w:'#f4f6fa',b:'#2a4fb0',g:'#9aa3ad',o:'#ffffff',k:'#2a2d36'})}
  s.pdrone=[0,1].map(f=>{const g=G(22,18);g.rect(f?1:0,1,f?5:7,1,'r');g.rect(f?16:15,1,f?5:7,1,'r');g.line(3,2,18,2,'p');g.rect(6,3,10,4,'m');g.line(11,7,11,9,'p');g.rect(3,9,16,3,'z');g.rect(3,9,16,1,'Z');g.text('PIZZA',4,12,'k');return sp(g,{r:'#d7dde4',p:'#4a525c',m:'#ff8a1f',z:'#f4f6fa',Z:'#e0363c',k:'#e0363c'})});
  {const g=G(22,14);g.poly([[0,2],[4,2],[6,8],[18,8],[20,4],[22,4],[20,11],[2,11]],'r');g.rect(2,12,19,1,'y');g.rect(0,13,4,1,'y');g.rect(18,12,4,1,'y');g.ell(10,5,5,4,'s');g.rect(5,8,14,1,'y');s.sleigh=sp(g,{r:'#d0202a',y:'#ffd23f',s:'#9b6a3c'})}
  s.deer=[0,1].map(f=>{const g=G(12,10);g.ell(5,5,4,2,'b');g.rect(8,2,2,3,'b');g.rect(10,3,2,1,'b');g.line(8,2,7,0,'a');g.line(9,2,10,0,'a');g.rect(11,3,1,1,'n');for(const x of[2,7])g.line(x,6,x+(f?-1:1),9,'b');return sp(g,{b:'#8a5a2b',a:'#c9a77a',n:'#e0363c'})});
  {const g=G(62,10);g.poly([[0,5],[8,3],[50,3],[62,5],[50,7],[8,7]],'k');g.rect(18,5,26,1,'k');g.poly([[20,5],[2,6],[2,7],[20,7]],'k');g.poly([[40,5],[60,6],[60,7],[40,7]],'k');g.poly([[4,4],[2,0],[6,0],[8,4]],'k');s.spy=sp(g,{k:'#1d1f26'})}
  {const g=G(16,26);g.ell(8,4,8,4,'c');g.ell(8,5,6,2,'.');g.map((c,x)=>c==='c'&&(x>>1)%2?'C':c);for(const x of[1,15])g.line(x,5,8,15,'k');g.ell(8,17,3,3,'b');g.rect(5,15,2,2,'b');g.rect(9,15,2,2,'b');g.ell(8,22,4,4,'b');g.ell(8,22,2,2.5,'s');g.rect(7,16,2,1,'k');s.ted=sp(g,{c:'#ff7a1f',C:'#f4f6fa',k:'#9aa3ad',b:'#a0703a',s:'#ffd23f'})}
  {const g=G(14,10);g.ell(7,5,3,3,'s');g.rect(0,4,14,2,'s');g.rect(5,7,1,3,'s');g.rect(8,7,1,3,'s');g.ell(7,2,2,2,'h');g.rect(6,2,2,1,'v');s.diver=sp(g,{s:'#f4f6fa',h:'#c9ced8',v:'#ffcf3a'})}
  {const g=G(32,12);g.ell(16,8,15,3.5,'s');g.ell(16,5,7,4,'d');g.ell(16,6,7,2,'s');g.map((c,x,y)=>c==='s'&&y>9?'S':c);s.saucer=sp(g,{s:'#c9ced8',S:'#8a93a0',d:'#9fe8ff'})}
  {const g=G(120,58);g.poly([[2,26],[118,26],[98,40],[60,48],[22,40]],'a');g.map((c,x,y)=>c==='a'&&y%5===0?'A':c);g.ell(60,26,58,6,'s');
    for(const[x,y,w,h]of[[12,20,96,6],[24,14,72,6],[36,8,48,6],[48,2,24,6]]){g.rect(x,y,w,h,'s');g.rect(x,y,w,1,'S');for(let i=x+3;i<x+w-3;i+=6)g.rect(i,y+2,2,3,'d')}
    for(const x of[16,30,88,102])g.ell(x,19,3,2,'g');g.rect(58,-4,4,6,'S');g.poly([[52,46],[60,38],[68,46],[60,57]],'m');g.line(60,40,57,47,'M');g.line(61,41,64,46,'M');
    s.laputa=sp(g,{a:'#8f9bb0',A:'#7a869c',s:'#e2dccb',S:'#f4efe0',d:'#6b6457',g:'#6fbf5a',m:'#33405a',M:'#8fb8ff'})}
  {const g=G(40,62);g.ell(20,20,17,20,'e');g.poly([[4,26],[36,26],[25,40],[15,40]],'e');g.map((c,x,y)=>c==='e'&&((x+y)%6===0||(x-y+60)%6===0)?'n':c);g.map((c,x,y)=>c==='e'&&x<12&&y<18?'E':c);
    for(const[a,b]of[[15,13],[18,17],[22,23],[25,27]])g.line(a,40,b,51,'n');g.rect(11,51,18,9,'c');g.map((c,x,y)=>c==='c'&&(x+y)%3===0?'C':c);g.rect(11,51,18,1,'C');
    for(const x of[14,19,24]){g.rect(x,48,3,3,'h');g.rect(x,47,3,1,'k')}
    s.victoria=sp(g,{e:'#e9d9a6',E:'#f6ecc8',n:'#8a6a3c',c:'#9b6a3c',C:'#6b4320',h:'#f1c27d',k:'#3a2a1a'})}
  s.icarus=[0,1].map(f=>{const g=G(40,30);
    if(f)g.poly([[18,15],[10,28],[20,27],[28,16]],'f');else g.poly([[18,13],[8,1],[22,3],[28,13]],'f');g.map((c,x,y)=>c==='f'&&x%3===0?'F':c);
    if(f){g.rect(18,17,9,2,'w');g.rect(14,26,2,3,'w')}else{g.rect(18,11,9,2,'w');g.rect(12,4,2,4,'w');g.rect(19,6,2,5,'w')}
    g.rect(8,14,10,3,'s');g.rect(6,15,3,2,'s');g.rect(18,13,10,5,'t');g.rect(18,17,10,1,'b');g.ell(31,14,3.5,3.5,'s');g.rect(29,10,5,2,'k');g.rect(28,11,2,3,'k');g.px(33,14,'k');
    return sp(g,{f:'#fffaf0',F:'#d9cbb0',w:'#ffd24a',s:'#e8b07a',t:'#f4f6fa',b:'#c9a23a',k:'#3a2a1a'})});
  s.leo=[0,1].map(f=>{const g=G(56,32);const m=f?y=>32-y:y=>y;const W=[[26,14],[36,14],[31,1],[20,4],[13,2],[11,7],[4,5],[6,10],[1,12],[14,12]];
    g.poly(W.map(([x,y])=>[x,m(y)]),'m');for(const[x,y]of[[31,1],[20,4],[13,2],[4,5],[1,12]])g.line(32,m(14),x,m(y),'b');
    g.poly([[18,16],[6,12],[8,16],[6,20]],'m');g.line(18,16,6,12,'b');g.line(18,16,6,20,'b');g.rect(16,16,26,3,'b');g.rect(18,19,22,1,'B');
    g.rect(22,14,14,3,'r');g.rect(16,14,7,2,'l');g.ell(39,14,2.8,2.8,'s');g.rect(37,11,4,2,'k');g.rect(41,16,4,1,'b');
    return sp(g,{m:'#e8d8b0',b:'#8a5a2b',B:'#6b4320',r:'#b0302a',l:'#4a5a8a',s:'#f1c27d',k:'#5a3a1a'})});
  {const g=G(26,26);g.ell(13,18,7.5,7.5,'i');g.ell(10,15,2.5,2.5,'I');g.px(9,14,'L');g.rect(10,7,6,6,'r');g.rect(10,12,6,1,'y');g.rect(6,13,4,4,'l');g.rect(16,13,4,4,'l');g.rect(4,16,3,3,'k');g.rect(19,16,3,3,'k');
    g.rect(16,8,5,2,'r');g.rect(20,7,2,2,'s');g.ell(13,4,2.8,2.8,'s');g.rect(10,3,2,4,'w');g.rect(9,0,9,2,'k');g.rect(11,-1,5,1,'k');g.px(15,4,'k');
    s.munch=sp(g,{i:'#3a3f52',I:'#7a8098',L:'#c9d0e6',r:'#c0303a',y:'#ffd23f',l:'#2a4fb0',k:'#1a1a1a',s:'#f1c27d',w:'#f4f6fa'})}
  s.wpearl=[0,1].map(f=>{const g=G(15,11);if(f){g.line(5,6,1,9,'f');g.line(5,7,2,9,'f');g.line(9,6,13,9,'f');g.line(9,7,12,9,'f')}else{g.line(5,5,1,1,'f');g.line(5,6,1,2,'f');g.line(4,6,0,3,'f');g.line(9,5,13,1,'f');g.line(9,6,13,2,'f');g.line(10,6,14,3,'f')}
    g.ell(7.5,6,3,3,'w');g.px(8,7,'p');g.px(9,6,'p');g.px(8,8,'p');g.px(6,5,'h');return sp(g,{w:'#f4eefa',p:'#d6cbe6',h:'#ffffff',f:'#dbe8ff'})});
  s.lantern=(()=>{const c=document.createElement('canvas');c.width=11;c.height=13;const q=c.getContext('2d');q.globalAlpha=.35;q.fillStyle='#ffb04a';q.fillRect(0,1,11,11);q.fillRect(1,0,9,13);q.globalAlpha=1;q.fillStyle='#e0602a';q.fillRect(3,2,5,7);q.fillStyle='#ff9a3c';q.fillRect(3,2,5,6);q.fillStyle='#ffe14a';q.fillRect(4,4,3,3);q.fillStyle='#ffffff';q.fillRect(5,9,1,2);return c})();
  return s}

// ---------------------------------------------------------------- world
function addCloud(x,h,w,pal,seed,flat){const r=X.cloudRows(w,seed,flat),c=X.spr(r.rows,typeof pal==='string'?X.CP[pal]:pal);const p={x,y:X.yOf(h),w,c,ox:0,oy:-r.top};X.PL.push(p);X.DECO.push(p);return p}
function deco(c,x,y){const d={x:Math.round(x),y:Math.round(y),c,ox:0,oy:0};X.DECO.push(d);return d}
// an entity: n name, x y centre, r discover radius; c sprite; upd(o) and drw(o,g,sx,sy) optional; cond() for night etc
function ent(o){o.a=o.a==null?1:o.a;o.ph=o.ph||MR()*6;ENT.push(o);return o}
const at=(h)=>X.SEA-h;

function build(){S=mkSprites();const yOf=X.yOf,SEA=X.SEA,WW=X.WW;
  // ---- seaside skies
  ent({n:'Wandering albatross',x:1500,y:at(350),r:130,c:S.alb,upd(o){const nx=1500+Math.sin(t*.0015+o.ph)*700;o.flip=nx<o.x;o.x=nx;o.y=at(350)+Math.sin(t*.004)*50}});
  ent({n:'Frigatebird',x:4300,y:at(1000),r:130,c:S.frig,upd(o){const a=t*.008;o.x=4300+Math.cos(a)*90;o.y=at(1000)+Math.sin(a)*30;o.flip=Math.sin(a)>0}});
  ent({n:'Pelican squadron',x:7000,y:SEA-30,r:150,w:130,upd(o){const nx=7000+Math.sin(t*.0012)*800;o.flip=nx<o.x;o.x=nx},drw(o,g,sx,sy){for(let k=0;k<5;k++)X.api.blit(S.pel[(t>>4)+k&1],sx-60+k*24*(o.flip?-1:1)+(o.flip?48:0),sy-4+Math.sin(t*.05+k)*2,o.flip)}});
  ent({n:'Flying fish',x:2600,y:SEA-25,r:220,w:220,drw(o,g,sx,sy){for(let k=0;k<4;k++){const u=(t+k*47)%170;if(u>60)continue;X.api.blit(S.fish,sx-100+k*55+u*2,sy+20-Math.sin(Math.PI*u/60)*30)}}});
  ent({n:'Gannets',x:9300,y:at(300),r:170,w:180,h:330,drw(o,g,sx,sy){for(let k=0;k<4;k++){const u=(t+k*80)%320,a=t*.01+k*1.6;let x=sx+Math.cos(a)*80,y=sy+Math.sin(a)*20;
    if(u>220&&u<260){const q=(u-220)/40;y=y+q*(SEA-o.y)}else if(u>=260){const q=(u-260)/60;y=y+(1-q)*(SEA-o.y)}X.api.blit(S.gan,x-6,y-3,Math.cos(a+1.57)<0)}}});
  ent({n:'Storm petrels',x:10800,y:SEA-10,r:120,w:80,drw(o,g,sx,sy){for(let k=0;k<3;k++)X.api.blit(S.pet,sx-30+k*22+Math.sin(t*.02+k)*10,sy-Math.abs(Math.sin(t*.2+k))*5)}});
  {const w=ent({n:'Breaching humpback',x:8400,y:SEA-20,r:380,w:120,h:100,b:-1,cd:0,cond:()=>w.b>10&&w.b<110,upd(o){if(o.cd>0)o.cd--;if(o.b<0&&o.cd<=0&&near(8400,SEA-60,450)){o.b=0}if(o.b>=0){o.b++;if(o.b===110||o.b===4)splashAt(8400+(o.b-55)*1.2);if(o.b>115){o.b=-1;o.cd=360}}},
    drw(o,g,sx,sy){if(o.b<0)return;const u=o.b/115,x=sx+(o.b-55)*1.2,y=sy+30-Math.sin(Math.PI*u)*70;g.save();g.translate(Math.round(x),Math.round(y));g.rotate(-.9+u*1.8);g.drawImage(S.whale,-37,-13);g.restore()}})}
  {const w=ent({n:'Tentacle wave',x:9700,y:SEA-50,r:320,w:60,h:120,e:0,cond:()=>w.e>.5,upd(o){const want=near(9700,SEA-200,380)?1:0;o.e+=(want-o.e)*.03},
    drw(o,g,sx,sy){if(o.e<.02)return;const L=Math.round(110*o.e);for(let i=0;i<L;i+=2){const q=i/110,x=sx+Math.sin(t*.04-q*3)*q*q*28+q*10,y=sy+50-i,r=Math.max(2,Math.round(9-q*6));g.fillStyle=i%8<2?'#c85a3a':'#e07a4a';g.fillRect(Math.round(x-r),Math.round(y),r*2,2);if(i%10===4&&i<L-8){g.fillStyle='#ffd0b8';g.fillRect(Math.round(x+r-1),Math.round(y),2,2)}}}})}
  ent({n:'Rubber duck',x:3500,y:SEA-6,r:70,c:S.duck,upd(o){o.y=SEA-6+Math.sin(t*.06)*1.5;o.x=3500+Math.sin(t*.002)*20}});
  ent({n:'Message in a bottle',x:11200,y:SEA-4,r:70,c:S.bottle,upd(o){o.y=SEA-4+Math.sin(t*.05)*1.5}});
  ent({n:'Waterspout',x:6400,y:at(260),r:150,w:70,h:560,drw(o,g,sx,sy){const top=sy-260,ct0=0;for(let y=0;y<520;y+=3){const q=y/520,yy=top+y;if(yy<-10||yy>X.api.H+10)continue;const w=Math.round(6+q*q*0+ (1-q)*14+Math.sin(t*.2+y*.15)*2),x=sx+Math.sin(y*.02+t*.03)*8*q;g.fillStyle=(y+t*2)%12<5?'#e8f4ff':'#9fc8e8';g.fillRect(Math.round(x-w/2),yy,w,3)}
      if(t%3===0)X.part(6400+mr(-20,20),SEA-4,mr(-1.5,1.5),mr(-2,-.5),25,'#e8f4ff',2,.06)},lift:{x:6400,w:45,h0:0,h1:540,k:.22}});
  ent({n:'Sea fog',x:9900,y:SEA-60,r:260,w:520,h:140,drw(o,g,sx,sy){g.globalAlpha=.45;g.fillStyle='#eef4fa';for(let y=-50;y<56;y+=4){const w=Math.round(250-Math.abs(y)*2+Math.sin(y*.3+t*.01)*20);g.fillRect(Math.round(sx-w+Math.sin(y*.2+t*.004)*12),sy+y,w*2,(y>>2)%2?2:4)}g.globalAlpha=1}});
  ent({n:'First powered flyer',x:2100,y:at(140),r:120,c:S.flyer,upd(o){const nx=2100+Math.sin(t*.001)*300;o.flip=nx<o.x;o.x=nx;o.y=at(140)+Math.sin(t*.05)*3}});
  ent({n:'Paper airplane',x:6800,y:at(600),r:90,c:S.paper,upd(o){const nx=6800+Math.sin(t*.003)*300;o.flip=nx<o.x;o.x=nx;o.y=at(600)+Math.sin(t*.011)*40}});
  ent({n:'Lawn chair balloonist',x:7800,y:at(1150),r:110,c:S.chair,upd(o){o.x=7800+Math.sin(t*.0008)*200;o.y=at(1150)+Math.sin(t*.006)*25}});
  ent({n:'Paraglider',x:3200,y:at(900),r:120,c:S.para,upd(o){const a=t*.006;o.x=3200+Math.cos(a)*110;o.y=at(900)+Math.sin(a)*24+Math.sin(t*.002)*40;o.flip=Math.sin(a)>0}});
  ent({n:'Runaway kite',x:10400,y:at(1250),r:100,c:S.kite,upd(o){o.x=10400+Math.sin(t*.002)*80;o.y=at(1250)+Math.sin(t*.009)*20},drw(o,g,sx,sy){for(let i=0;i<14;i++){g.fillStyle='#3a3f52';g.fillRect(Math.round(sx-i*3),Math.round(sy+6+i*2+Math.sin(t*.1+i*.6)*2),1,1)}for(let i=1;i<4;i++){g.fillStyle=['#ff4d4d','#ffd23f','#4dd0ff'][i%3];g.fillRect(Math.round(sx+Math.sin(t*.15+i)*3),Math.round(sy+6+i*4),2,2)}}});
  ent({n:'Giant soap bubble',x:1200,y:at(300),r:110,w:40,upd(o){const k=(t*.25)%600;o.y=at(100+k);o.x=1200+Math.sin(t*.01)*30;o.pop=k>580?(k-580)/20:0},
    drw(o,g,sx,sy){const r=14+o.pop*6;g.globalAlpha=1-o.pop;g.lineWidth=1;g.strokeStyle=['#ff9cc8','#9fe8ff','#fff6a0','#c7a8ff'][(t>>3)%4];g.beginPath();g.arc(sx,sy,r,0,6.29);g.stroke();g.fillStyle='#ffffff';g.fillRect(Math.round(sx-r*.5),Math.round(sy-r*.6),3,2);g.globalAlpha=1}});
  ent({n:'Dandelion seeds',x:5600,y:at(420),r:170,w:620,h:100,drw(o,g,sx,sy){for(let k=0;k<14;k++){const u=((t*.4+k*43)%600)/600;g.globalAlpha=Math.sin(Math.PI*u);X.api.blit(S.seed,sx-300+u*600,sy+Math.sin(t*.02+k)*26+(k%5)*8-16)}g.globalAlpha=1}});
  ent({n:'Ballooning spiders',x:8800,y:at(1300),r:170,w:520,h:120,drw(o,g,sx,sy){for(let k=0;k<7;k++){const u=((t*.3+k*71)%500)/500,x=sx-250+u*500,y=sy+Math.sin(t*.015+k*2)*30+(k%3)*12-12;g.globalAlpha=Math.sin(Math.PI*u);g.fillStyle='#e8ecf2';for(let i=0;i<10;i++)g.fillRect(Math.round(x-i*2-3),Math.round(y-i*3-2),1,1);g.fillStyle='#3a2a1a';g.fillRect(Math.round(x-1),Math.round(y-1),3,2)}g.globalAlpha=1}});
  ent({n:'Swifts',x:2900,y:at(1100),r:160,w:300,h:120,drw(o,g,sx,sy){g.fillStyle='#2a2d36';for(let k=0;k<7;k++){const x=Math.round(sx+Math.sin(t*.03+k*1.7)*120+Math.cos(t*.011+k)*40),y=Math.round(sy+Math.sin(t*.05+k*2.3)*40),f=(t+k*3)>>2&1;g.fillRect(x-3,y-(f?1:0),3,1);g.fillRect(x,y,1,1);g.fillRect(x+1,y-(f?1:0),3,1)}}});
  ent({n:'Starling murmuration',x:4000,y:at(700),r:230,w:360,h:200,drw(o,g,sx,sy){g.fillStyle='#2a2d36';for(let i=0;i<110;i++){const a=i*2.39+t*.006,r=40+30*Math.sin(t*.01+i*.3),x=sx+Math.cos(a)*r*1.7+Math.sin(t*.004+i*.1)*50,y=sy+Math.sin(a*1.3+t*.008)*r*.7+Math.cos(t*.003)*20;g.fillRect(Math.round(x),Math.round(y),i%3?1:2,1)}}});
  deco(S.sqcloud,11300-54,at(900)-25);ent({n:'Squid-shaped cloud',x:11300,y:at(900),r:170});
  ent({n:'Sky lanterns',late:1,x:2900,y:at(700),r:650,w:640,h:1500,cond:isNight,drw(o,g,sx,sy){const nf=nightF();if(nf<.05)return;for(let k=0;k<12;k++){const u=((t*.25+k*125)%1500)/1500,x=sx-300+k*52+Math.sin(t*.01+k)*16,y=sy+700-u*1400;if(y<-20||y>X.api.H+20)continue;g.globalAlpha=nf*Math.min(1,Math.sin(Math.PI*u)*3);X.api.blit(S.lantern,x-5,y-6)}g.globalAlpha=1}});
  {const li=X.DECO.filter(d=>d.isl)[1],lx=li?li.x+li.c.width/2:1915;ent({n:'Fireworks',late:1,x:lx,y:at(500),r:750,w:500,h:500,cond:()=>isNight()&&FW.length>0,upd(o){if(nightF()>.6&&near(lx,at(450),900)&&t%36===0){const bx=lx+mr(-200,200),by=at(mr(300,620)),col=['#ff4d4d','#ffe14a','#7fe8ff','#ff7ab8','#7dffb8'][MR()*5|0];for(let i=0;i<26&&FW.length<180;i++){const a=i/26*6.28,v=mr(1,2.2);FW.push({x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:mr(35,55),c:col})}}
    for(let i=FW.length-1;i>=0;i--){const p=FW[i];p.x+=p.vx;p.y+=p.vy;p.vx*=.97;p.vy=p.vy*.97+.03;if(--p.l<=0)FW.splice(i,1)}},drw(o,g){const cl=o._cl,ct=o._ct;for(const p of FW){g.fillStyle=p.l>12?p.c:'#ffffff';g.fillRect(Math.round(p.x-cl),Math.round(p.y-ct),p.l>40?2:1,p.l>40?2:1)}}})}
  // ---- cloud kingdom
  deco(S.lens,2500-80,at(2600)-30);ent({n:'Lenticular clouds',x:2500,y:at(2600),r:180});
  {const c=addCloud(7240,1700,140,'king',611);ent({n:'Virga',x:7310,y:at(1700)+40,r:170,w:160,h:120,drw(o,g,sx,sy){g.fillStyle='#b8c4e0';for(let i=0;i<14;i++){const L=40+(i*37)%40;for(let y=0;y<L;y+=3){if((y+t+i*5)%9<4)continue;g.globalAlpha=1-y/L;g.fillRect(Math.round(sx-60+i*9-y*.15),sy-30+y,1,2)}}g.globalAlpha=1}})}
  {const c=addCloud(3200,2000,240,'king',612,true);ent({n:'Glory',x:3320,y:at(2000)-100,r:9999,cond:()=>false,glory:{x0:3205,x1:3435,top:at(2000)}})}
  {const bx=10950;const top=addCloud(bx-80,2720,170,'king',613);deco(S.egg,bx-7,at(2720)-15);ent({n:'Golden egg',x:bx,y:at(2720)-8,r:34});
    ent({n:'Giant beanstalk',x:bx,y:at(1350),r:0,w:80,h:2800,stalk:1,drw(o,g,sx,sy,W,H){const cl=o._cl,ct=o._ct,y0=Math.max(at(2720),ct-10),y1=Math.min(SEA,ct+H+10);for(let y=Math.floor(y0/3)*3;y<y1;y+=3){const x=bx+Math.sin(y*.02)*14+Math.sin(y*.007)*26-cl;g.fillStyle=(y>>2)%5?'#3fae4a':'#2e8a3a';g.fillRect(Math.round(x-4),Math.round(y-ct),8,3);g.fillStyle='#7be36a';g.fillRect(Math.round(x-3),Math.round(y-ct),2,3);
      if(y%90===0){const d=(y/90)%2?1:-1;g.fillStyle='#5fd35a';g.fillRect(Math.round(x+d*4+(d<0?-12:0)),Math.round(y-ct-3),12,4);g.fillRect(Math.round(x+d*8+(d<0?-6:0)),Math.round(y-ct-5),6,2)}}}})}
  ent({n:'Farmhouse in a cyclone',x:8600,y:at(2350),r:170,w:190,h:300,upd(o){o.x=8600+Math.sin(t*.0007)*300;o.y=at(2350)+Math.sin(t*.008)*8},drw(o,g,sx,sy){
    const fw=y=>{const q=(y+150)/270;return 10+78*Math.pow(1-q,1.4)},fx=y=>sx+Math.sin(y*.03+t*.05)*10*(y+150)/270;
    g.globalAlpha=.88;for(let y=-150;y<120;y+=3){const w=Math.round(fw(y)),x=Math.round(fx(y));g.fillStyle=(y+300+((t*2)|0))%12<5?'#8a8f98':'#a9adb4';g.fillRect(x-w,sy+y,w*2,3);g.fillStyle='#c9ccd2';g.fillRect(Math.round(x+Math.sin(t*.09+y*.11)*w*.8)-3,sy+y,6,2)}g.globalAlpha=1;
    g.save();g.translate(Math.round(fx(-10)),sy-10);g.rotate(t*.008);g.drawImage(S.farm,-(S.farm.width>>1),-(S.farm.height>>1));g.restore();
    for(let k=0;k<7;k++){const y=-120+k*34,a=t*.07+k*2.1,w=fw(y)*.95,x=fx(y)+Math.cos(a)*w;g.fillStyle=k%2?'#7a5a3a':'#d8c27a';g.fillRect(Math.round(x),Math.round(sy+y+Math.sin(a)*4),k%2?4:3,k%2?2:1)}}});
  ent({n:'Laputa',x:1000,y:at(2500),r:190,c:S.laputa,upd(o){o.x=1000+Math.sin(t*.0009)*150;o.y=at(2500)+Math.sin(t*.01)*6},drw(o,g,sx,sy){const by=sy+26;
    for(let k=0;k<3;k++){const u=((t+k*40)%120)/120;g.globalAlpha=(1-u)*.7;g.strokeStyle='#8fb8ff';g.lineWidth=1;g.beginPath();g.ellipse(sx,by+u*40,6+u*34,2+u*8,0,0,6.29);g.stroke()}g.globalAlpha=1;
    if(t%6<2){g.fillStyle='#d8e8ff';g.fillRect(sx-1+((t*7)%5)-2,by-8,1,1)}}});
  ent({n:'Balloon Victoria',x:8900,y:at(5420),r:150,c:S.victoria,upd(o){o.x=8900+Math.sin(t*.0011)*250;o.y=at(5420)+Math.sin(t*.009)*10},drw(o,g,sx,sy){const a=Math.sin(t*.03)*.35,L=26,x0=sx,y0=sy+30;
    g.fillStyle='#6b4320';for(let i=0;i<L;i+=2)g.fillRect(Math.round(x0+Math.sin(a)*i),Math.round(y0+Math.cos(a)*i),1,2);const ax=Math.round(x0+Math.sin(a)*L),ay=Math.round(y0+Math.cos(a)*L);
    g.fillStyle='#1a1a1a';g.fillRect(ax-1,ay-1,3,7);g.fillRect(ax-4,ay+4,9,2);g.fillRect(ax-5,ay+2,2,3);g.fillRect(ax+4,ay+2,2,3);g.fillStyle='#8a90a8';g.fillRect(ax,ay,1,5);g.fillRect(ax-3,ay+4,7,1)}});
  ent({n:'Icarus',x:10600,y:at(6400),r:140,w:60,h:50,upd(o){const nx=10600+Math.sin(t*.0015)*260;o.flip=nx<o.x;o.x=nx;o.y=at(6400)+Math.sin(t*.004)*60+Math.sin(t*.05)*3;const P=X.P;
    if(Math.abs(P.x-o.x)<900&&Math.abs(P.y-o.y)<700){if(t%5===0)X.part(o.x+mr(-8,6),o.y+mr(0,4),mr(-.2,.2),mr(.2,.6),mr(40,60),'#ffd24a',2,.05);if(t%40===0)X.part(o.x+mr(-12,4),o.y,mr(-.4,.4),mr(-.2,.3),120,'#fffaf0',2,.006)}},
    drw(o,g,sx,sy){const c=S.icarus[(t>>3)&1];X.api.blit(c,sx-(c.width>>1),sy-(c.height>>1),o.flip)}});
  ent({n:"Leonardo's flying machine",x:6000,y:at(1150),r:140,w:70,h:50,upd(o){const nx=6000+Math.sin(t*.0018)*260;o.flip=nx<o.x;o.x=nx;const f=(t/10|0)&1;o.y=at(1150)+Math.sin(t*.006)*30+(f?-2:2)},
    drw(o,g,sx,sy){const c=S.leo[(t/10|0)&1];X.api.blit(c,sx-(c.width>>1),sy-(c.height>>1),o.flip)}});
  {const K='#0b0a10',up=c=>{const d=document.createElement('canvas');d.width=c.width*2;d.height=c.height*2;const g=d.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,d.width,d.height);return d},sp=(r,p)=>up(X.api.spr(r,p));
   const ball=sp(["..kkkk..",".kwwwwk.","kwrwwrwk","kwwrrwwk","kwwrrwwk","kwrwwrwk",".kwwwwk.","..kkkk.."],{k:K,w:'#f4f4f4',r:'#e02030'}),
    fris=sp(["..kkkkkk..",".kooooook.","kooyyyyook",".kooooook.","..kkkkkk.."],{k:K,o:'#ff6a1f',y:'#ffd23f'}),
    shades=sp(["kkkkk.kkkkk","kbbbkkkbbbk","kbwbk.kbwbk",".kkk...kkk."],{k:K,b:'#2a2a4a',w:'#9fd0ff'}),
    heart=sp([".kkk...kkk.","kwwwk.kwwwk","kwwwwkwwwwk","kwwwwwwwwwk",".kwwwwwwwk.","..kwwwwwk..","...kwwwk...","....kwk....",".....k....."],{k:'#d07a9a',w:'#ffe6ee'}),
    crane=sp(["k.........","kk.....k..","kpk...kpk.",".kpkkkppk.","..kppppk..","...kppk...","....kk...."],{k:K,p:'#ff8ac8'});
   const mk=(n,x,h,img,mv)=>ent({n,x,y:at(h),r:170,c:img,upd(o){mv(o,x,at(h))}});
   const rings=sp([".kkk...kkk...kkk.","kyyyk.kyyyk.kyyyk","ky.yk.ky.yk.ky.yk","kyyyk.kyyyk.kyyyk",".kkk...kkk...kkk."],{k:K,y:'#ffd23f'}),
    straw=sp(["....kkkkk....","...kyyyyyk...","...krrrrrk...","kkkkyyyyykkkk","kyyyyyyyyyyyk",".kkkkkkkkkkk."],{k:K,y:'#f2d06a',r:'#d81e2a'}),
    brace=sp([".kkkkkkk.","kpyblgrok","k.......k","kopygbrlk",".kkkkkkk."],{k:K,p:'#ff6fae',y:'#ffd23f',b:'#3fa9ff',l:'#c77dff',g:'#3fe07a',r:'#ff4060',o:'#ff9a1f'});
   const burr=sp(["..kkkkkkkkkk...",".kssssssssssk..","kssswssssswsskk","kssssssssssskgk","kswssssswssskrk","kssssssssssskyk",".kssssssssssk..","..kkkkkkkkkk..."],{k:K,s:'#c9d0d8',w:'#ffffff',g:'#5fbf3f',r:'#d81e2a',y:'#f2d06a'});
   mk('Flying burrito',4600,2400,burr,(o,x,y)=>{o.x=x+Math.sin(t*.003)*50;o.y=y+Math.sin(t*.015)*14});
   mk('Golden ring trail',5200,1900,rings,(o,x,y)=>{o.x=x;o.y=y+Math.sin(t*.03)*6});
   mk('Straw hat',10800,3000,straw,(o,x,y)=>{o.x=x+Math.sin(t*.004)*60;o.y=y+Math.sin(t*.012)*16});
   mk('Friendship bracelet',6800,4400,brace,(o,x,y)=>{o.x=x+Math.sin(t*.005)*12;o.y=y+Math.sin(t*.01)*6});
   mk('Home-run baseball',1800,900,ball,(o,x,y)=>{o.x=x+Math.sin(t*.006)*40;o.y=y+Math.sin(t*.017)*20});
   mk('Frisbee',3200,1500,fris,(o,x,y)=>{const q=Math.sin(t*.004);o.x=x+q*110;o.y=y+Math.sin(t*.008)*30});
   mk('Lost sunglasses',9500,2300,shades,(o,x,y)=>{o.x=x;o.y=y+Math.sin(t*.01)*6});
   mk('Heart-shaped cloud',2600,3600,heart,(o,x,y)=>{o.x=x+Math.sin(t*.002)*30;o.y=y});
   mk('Origami crane',8000,5000,crane,(o,x,y)=>{const q=Math.sin(t*.003);o.flip=Math.cos(t*.003)<0;o.x=x+q*200;o.y=y+Math.sin(t*.02)*8})}
  ent({n:"Munchausen's cannonball",x:4300,y:at(4750),r:150,w:60,h:60,upd(o){const u=(t%300)/300,d=u<.5?1:-1,q=u<.5?u*2:(u-.5)*2;o.flip=d<0;o.x=4300+(d>0?-420+q*840:420-q*840);o.y=at(4750)-Math.sin(Math.PI*q)*60;const P=X.P;
    if(t%3===0&&Math.abs(P.x-o.x)<900&&Math.abs(P.y-o.y)<700)X.part(o.x-d*12,o.y+6,-d*.3,mr(-.3,.1),mr(25,40),'#c9ced8',3,-.01)},
    drw(o,g,sx,sy){X.api.blit(S.munch,sx-(S.munch.width>>1),sy-(S.munch.height>>1),o.flip)}});
  {addCloud(6620,2560,160,'king',614);ent({n:'Winged horse',x:6700,y:at(2560)-16,r:130,drw(o,g,sx,sy){X.api.blit(S.horse[(t>>4)%5===0?1:0],sx-18,sy-12)}})}
  ent({n:'Cloud whale',x:9800,y:at(2100),r:170,c:S.cwhale,upd(o){const nx=9800+Math.sin(t*.0005)*500;o.flip=nx>o.x;o.x=nx;o.y=at(2100)+Math.sin(t*.01)*5},drw(o,g,sx,sy){const u=t%150;if(u<40){g.fillStyle='#ffffff';const hx=sx+(o.flip?-30:30);for(let i=0;i<5;i++)g.fillRect(Math.round(hx+(i-2)*u*.15),Math.round(sy-18-u*.6+Math.abs(i-2)*u*.1),3,3)}}});
  ent({n:'Passenger airship',x:1800,y:at(1800),r:180,c:S.zep,upd(o){const nx=1800+Math.sin(t*.0006)*600;o.flip=nx>o.x;o.x=nx;o.y=at(1800)+Math.sin(t*.005)*6}});
  ent({n:'Wing walker',x:5200,y:at(1600),r:160,w:160,h:160,drw(o,g,sx,sy){const a=t*.02;const x=sx+Math.cos(a)*70,y=sy+Math.sin(a)*45;g.save();g.translate(Math.round(x),Math.round(y));g.rotate(a+1.57);g.drawImage(S.biplane,-16,-10);g.restore();if(t%4===0)X.part(o.x+Math.cos(a-.3)*70,o.y+Math.sin(a-.3)*45,0,0,30,'#ffffff',2)}});
  ent({n:'Lost homework',x:10600,y:at(1900),r:70,c:S.hw,rot:0,upd(o){o.rot=t*.03;o.x=10600+Math.sin(t*.002)*60;o.y=at(1900)+Math.sin(t*.007)*20}});
  ent({n:'Runaway party balloon',x:3800,y:at(2300),r:80,c:S.pballoon,upd(o){const k=(t*.2)%500;o.y=at(2000+k);o.x=3800+Math.sin(t*.008)*20;o.a=k<30?k/30:k>470?(500-k)/30:1}});
  ent({n:'Flying carpet',x:7600,y:at(2800),r:100,c:S.carpet,upd(o){const nx=7600+Math.sin(t*.0015)*250;o.flip=nx<o.x;o.x=nx;o.y=at(2800)+Math.sin(t*.02)*10}});
  {addCloud(5860,2440,110,'king',615);deco(S.broom,5885,at(2440)-8);ent({n:'Parked broom',x:5900,y:at(2440)-4,r:80})}
  {const f=X.floatIsle(140,616,1),x=2840,y=at(1600);deco(f.c,x,y);X.PL.push({x:x+10,y:y+f.top,w:120});
    ent({n:'Endless waterfall',x:x+70,y:y+30,r:180,w:200,h:420,drw(o,g,sx,sy){const wx=sx+52,wy=sy-30+f.top+4;for(let y=0;y<260;y+=2){const a=1-y/260;if(wy+y<-4||wy+y>X.api.H+4)continue;g.globalAlpha=a;g.fillStyle=(y+t*3)%10<4?'#e8f6ff':'#6fc0f0';g.fillRect(Math.round(wx+y*.05),wy+y,8+(y>>5),2)}g.globalAlpha=1}})}
  ent({n:'Pot of gold',x:6010,y:at(1950)+22,r:30,c:S.pot});
  {const p=addCloud(4400,2550,120,'king',617);const g9=X.G(9,13);g9.text('9',1,1,'n');const nine=X.spr(g9.rows().map(r=>r.replace(/\./g,'.')),{n:'#ffd23f'});const scaled=document.createElement('canvas');scaled.width=nine.width*2;scaled.height=nine.height*2;const q=scaled.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(nine,0,0,scaled.width,scaled.height);
    deco(scaled,4400+60-scaled.width/2,at(2550)+8);ent({n:'Cloud nine',x:4460,y:at(2550),r:0,plat:p})}
  ent({n:'Tiny caped dog',x:3000,y:at(2200),r:80,c:S.dog,upd(o){const nx=3000+Math.sin(t*.002)*260;o.flip=nx<o.x;o.x=nx;o.y=at(2200)+Math.sin(t*.03)*6}});
  {const castleX=4140,castleY=at(2200)-118;deco(S.throne,castleX+113,castleY+104);ent({n:'Cloud throne',x:castleX+121,y:castleY+114,r:24})}
  // ---- storm front
  {deco(S.peak,6700-100,at(3968));addCloud(6560,3850,300,'storm',621);ent({n:'Highest summit',x:6700,y:at(3920),r:220})}
  ent({n:'Bar-headed geese',x:6800,y:at(4150),r:170,w:160,h:60,upd(o){const nx=6800+Math.sin(t*.0012)*600;o.flip=nx<o.x;o.x=nx},drw(o,g,sx,sy){for(let k=0;k<7;k++){const s=k===0?0:Math.ceil(k/2),side=k%2?1:-1;X.api.blit(S.goose[(t+k*4)>>3&1],sx+(o.flip?s*10:-s*10)-5,sy+s*5*side*(k?1:0)+(k?s*0:0)-2,o.flip)}}});
  deco(S.mamma,10500-110,at(4100)-20);ent({n:'Mammatus clouds',x:10500,y:at(4100)+20,r:190});
  {addCloud(7720,3520,170,'storm',622);ent({n:'Hailstones',x:7800,y:at(3400),r:170,w:140,h:320,drw(o,g,sx,sy){g.fillStyle='#ffffff';for(let k=0;k<30;k++){const u=((t*3+k*37)%300)/300;g.globalAlpha=Math.min(1,(1-u)*4);g.fillRect(Math.round(sx-60+(k*41)%120),Math.round(sy-120+u*300),2,2)}g.globalAlpha=1}})}
  ent({n:'Storm updraft',x:3800,y:at(3400),r:150,w:100,h:820,drw(o,g,sx,sy){g.fillStyle='#c9d6f0';for(let k=0;k<40;k++){const u=((t*4+k*61)%800)/800;g.globalAlpha=Math.sin(Math.PI*u)*.8;g.fillRect(Math.round(sx-40+(k*29)%80),Math.round(sy+400-u*800),1,6)}g.globalAlpha=1},lift:{x:3800,w:45,h0:3000,h1:3800,k:.2}});
  ent({n:'Ghost ship',x:8200,y:at(3900),r:180,c:S.ghost,a:.7,upd(o){o.x=8200+Math.sin(t*.0008)*300;o.y=at(3900)+Math.sin(t*.01)*6;o.a=.55+Math.sin(t*.02)*.15},drw(o,g,sx,sy){if((t>>2)%3){g.fillStyle='#7fe8ff';g.fillRect(Math.round(sx-16),Math.round(sy-31),2,2);g.fillRect(Math.round(sx+10),Math.round(sy-35),2,2)}}});
  {const gs=ENT[ENT.length-1];ent({n:"St. Elmo's fire",x:8200,y:at(3900)-30,r:42,upd(o){o.x=gs.x-3;o.y=gs.y-32}})}
  ent({n:'Hurricane hunter',x:5000,y:at(3500),r:150,c:S.hunter,upd(o){const nx=5000+Math.sin(t*.0009)*1200;o.flip=nx<o.x;o.x=nx;o.y=at(3500)+Math.sin(t*.03)*6}});
  ent({n:'Inside-out umbrella',x:4500,y:at(3700),r:80,c:S.umb,rot:0,upd(o){o.rot=Math.sin(t*.05)*1.2;o.x=4500+Math.sin(t*.004)*120;o.y=at(3700)+Math.sin(t*.013)*30}});
  ent({n:'Flying garden shed',x:9500,y:at(3100),r:100,c:S.shed,rot:0,upd(o){o.rot=t*.015;o.x=9500+Math.sin(t*.002)*90;o.y=at(3100)+Math.sin(t*.009)*25}});
  ent({n:'Flying trampoline',x:3300,y:at(4150),r:90,c:S.tramp,rot:0,upd(o){o.rot=Math.sin(t*.02)*.5;o.x=3300+Math.sin(t*.0025)*110;o.y=at(4150)+Math.sin(t*.013)*30}});
  {addCloud(10940,3600,130,'storm',624);deco(S.hammer,11000-7,at(3600)-16);ent({n:'Storm hammer',x:11000,y:at(3600)-8,r:80})}
  ent({n:'Kite with a key',x:1500,y:at(3100),r:90,c:S.kite,upd(o){o.x=1500+Math.sin(t*.003)*40;o.y=at(3100)+Math.sin(t*.011)*14;if(t%70===0)X.sparkle(o.x-12,o.y+30,'#fff6a0',4)},drw(o,g,sx,sy){g.fillStyle='#e8ecf2';for(let i=0;i<30;i++)g.fillRect(Math.round(sx-i*.8),Math.round(sy+6+i*2),1,1);X.api.blit(S.key,sx-17,sy+28)}});
  ent({n:'Cloud dragon',x:6000,y:at(3500),r:190,w:400,h:200,hist:[],upd(o){const hx=6000+Math.sin(t*.0009)*1500,hy=at(3500)+Math.sin(t*.006)*60+Math.sin(t*.017)*20;o.hist.unshift(hx,hy);if(o.hist.length>320)o.hist.length=320;o.x=hx;o.y=hy},
    drw(o,g){const cl=o._cl,ct=o._ct,h=o.hist,disc=(x,y,r,c)=>{g.fillStyle=c;g.fillRect(x-r,y-r+2,r*2,r*2-4);g.fillRect(x-r+1,y-r+1,r*2-2,r*2-2);g.fillRect(x-r+2,y-r,r*2-4,r*2)};
      for(let i=h.length-2;i>=6;i-=8){const k=i/2,r=Math.max(3,Math.round(9-k*.045)),x=Math.round(h[i]-cl),y=Math.round(h[i+1]-ct);disc(x,y,r+1,'#2a2d48');disc(x,y,r,(k/4|0)%3?'#dfe8fb':'#b8c8ea');g.fillStyle='#9fb4d8';g.fillRect(x-r+2,y+r-3,r*2-4,2);if((k/4|0)%6===2){g.fillStyle='#2a2d48';g.fillRect(x-2,y+r,1,4);g.fillRect(x+2,y+r,1,4)}g.fillStyle='#7fe8ff';g.fillRect(x-1,y-r,2,2)}
      if(h.length>20){const x=Math.round(h[0]-cl),y=Math.round(h[1]-ct),d=Math.sign(h[0]-h[20])||1;disc(x,y,9,'#2a2d48');disc(x,y,8,'#eef3ff');g.fillRect(x+d*4-(d<0?9:0),y-3,9,7);g.fillStyle='#2a2d48';g.fillRect(x+d*12-(d<0?1:0),y-3,1,7);g.fillStyle='#ffd23f';g.fillRect(x+d*3,y-4,2,2);g.fillStyle='#e0363c';g.fillRect(x+d*6-(d<0?4:0),y+2,5,1);
        g.fillStyle='#9fb4d8';for(let i=0;i<3;i++)g.fillRect(x-d*3-(d<0?0:1)-d*i*2,y-11+i,1,5);g.fillStyle='#ffffff';g.fillRect(x+d*10-(d<0?12:0),y+5+Math.round(Math.sin(t*.1)*2),12,1);g.fillRect(x+d*9-(d<0?10:0),y-5+Math.round(Math.cos(t*.1)*2),10,1)}}});
  deco(S.silver,2000-80,at(3700)-23);ent({n:'Silver lining',x:2000,y:at(3700),r:170});
  // ---- jet stream
  ent({n:"Rüppell's vulture",x:9200,y:at(4650),r:130,c:S.vult,upd(o){const a=t*.005;o.x=9200+Math.cos(a)*150;o.y=at(4650)+Math.sin(a)*30;o.flip=Math.sin(a)>0}});
  [[1200,5150,0],[3400,5600,1],[5900,5200,2],[8100,5500,0],[10300,5250,1],[2600,4800,2]].forEach(([x,h,i])=>deco(S.cirrus[i],x-65,at(h)-9));
  ent({n:'Cirrus clouds',x:1200,y:at(5150),r:0,cir:[[1200,5150],[3400,5600],[5900,5200],[8100,5500],[10300,5250],[2600,4800]]});
  {const lane=X.BANDS[2];ent({n:'Reindeer sleigh',x:5400,y:lane.y+55,r:120,w:130,every:1,upd(o){o.x+=2.6;if(o.x>WW+200)o.x=-200;o.y=lane.y+55+Math.sin(t*.02)*10},
    drw(o,g,sx,sy){X.api.blit(S.sleigh,sx-12,sy-6);g.fillStyle='#c9a77a';for(let k=0;k<4;k++){const x=sx+16+k*14,y=sy-4+Math.round(Math.sin(t*.12+k)*2);X.api.blit(S.deer[(t>>3)+k&1],x,y-4);X.api.blit(S.deer[(t>>3)+k+1&1],x+3,y-1)}g.fillRect(sx+10,sy-1,64,1);if((t>>3)%2){g.fillStyle='#ff3a3a';g.fillRect(sx+70,sy-5,2,2)}}})}
  ent({n:'Supersonic airliner',x:2000,y:at(5850),r:170,c:S.sst,every:1,upd(o){o.x+=8;if(o.x>WW+300)o.x=-300}});
  ent({n:'Piggyback space plane',x:3000,y:at(5000),r:150,c:S.piggy,every:1,upd(o){o.x-=2.2;if(o.x<-200)o.x=WW+200;o.y=at(5000)+Math.sin(t*.01)*4;o.flip=true}});
  ent({n:'Pizza drone',x:7000,y:at(4900),r:80,drw(o,g,sx,sy){X.api.blit(S.pdrone[(t>>1)&1],sx-11,sy-9+Math.sin(t*.05)*3)}});
  // ---- stratosphere
  ent({n:'Spy plane',x:8000,y:at(6100),r:150,c:S.spy,every:1,upd(o){o.x+=3;if(o.x>WW+200)o.x=-200}});
  {const c1=addCloud(3420,6300,170,'nacre',631,true),c2=addCloud(3600,6380,130,'nacre',632,true);ent({n:'Mother-of-pearl clouds',x:3540,y:at(6330),r:200})}
  ent({n:'Noctilucent clouds',late:1,x:6000,y:at(7300),r:300,w:800,h:60,cond:isNight,drw(o,g,sx,sy){const nf=nightF();if(nf<.05)return;g.globalAlpha=nf*.85;const W=X.api.W,a0=Math.max(-380,(-sx>>2)*4),a1=Math.min(380,W-sx);for(let j=0;j<4;j++){g.fillStyle=j%2?'#7fe8ff':'#bfefff';for(let x=a0;x<a1;x+=4)g.fillRect(sx+x,Math.round(sy+j*7+Math.sin(x*.04+j+t*.01)*5),3,1)}g.globalAlpha=1}});
  ent({n:'Balloon teddy bear',x:5800,y:at(7000),r:80,c:S.ted,rot:0,upd(o){const k=(t*.15)%600;o.y=at(7200-k);o.x=5800+Math.sin(t*.003)*40;o.rot=Math.sin(t*.03)*.3;o.a=k<30?k/30:k>570?(600-k)/30:1}});
  ent({n:'Stratosphere skydiver',x:4845,y:at(6600)+140,r:140,c:S.diver,upd(o){const k=t%900,top=at(6600)+128;if(k<60){o.y=top;o.a=Math.min(1,k/20)}else{const f=k-60;o.y=top+.5*.02*f*f;o.a=f>780?(840-f)/60:1}if(o.y>at(4800))o.a=0;o.x=4845+Math.sin(t*.01)*4}});
  ent({n:'Flying saucer',x:10000,y:at(5500),r:230,c:S.saucer,cond:isNight,hx:10000,hy:at(5500),zip:0,upd(o){o.hide=nightF()<.5;if(o.hide)return;if(o.zip>0){o.zip--;o.x+=(o.tx-o.x)*.15;o.y+=(o.ty-o.y)*.15}else{o.x+=(o.hx-o.x)*.01;o.y=o.y+(o.hy+Math.sin(t*.03)*8-o.y)*.05;if(near(o.x,o.y,140)){o.zip=50;o.tx=o.hx+mr(-300,300);o.ty=o.hy+mr(-120,120)}}},
    drw(o,g,sx,sy){if(o.hide)return;const cs=['#ff4d4d','#ffe14a','#7dffb8'];for(let i=0;i<3;i++){g.fillStyle=cs[(i+(t>>3))%3];g.fillRect(Math.round(sx-10+i*9),Math.round(sy+3),2,1)}}});
}
function splashAt(x){for(let i=0;i<14;i++)X.part(x+mr(-14,14),X.SEA-2,mr(-2,2),mr(-4,-1.5),mr(25,40),i%3?'#7fd0ff':'#ffffff',2,.18)}

// ---------------------------------------------------------------- winged pearls
// 8 rare small pearls with wings (indices 0-7, spread over the layers). Get within 60 px and they notice you, then flutter off
// (faster than flying, slower than a dash) and settle again. Caught ones are saved by index.
const PEARLS=[];let pCl=0,pCt=0;
function buildPearls(){const rr=X.mul(6060),LO=[150,1500,3000,4500,6000],HI=[1300,2800,4300,5800,7400];
  for(let i=0;i<8;i++){const k=i%5;let x=0,h=0;for(let n=0;n<12;n++){x=700+rr()*10000;h=LO[k]+rr()*(HI[k]-LO[k]);const y=at(h);if(!ENT.some(o=>o.r>0&&Math.abs(o.x-x)<200&&Math.abs(o.y-y)<160))break}
    PEARLS.push({i,x,y:at(h),vx:0,vy:0,al:0,fl:0,cd:0,ph:rr()*6})}
  if(/skydebug/.test(location.search))window.__sky60={PEARLS,CLAMS,caught:pCaught,get cam(){return[pCl,pCt]}}}
function pCaught(){const s=X.api.save;if(!Array.isArray(s.skyPearls))s.skyPearls=[];return s.skyPearls}
function updPearls(){const P=X.P,cs=pCaught(),WW=X.WW;
  for(const p of PEARLS){if(cs.includes(p.i))continue;const by=p.y+Math.sin(t*.06+p.ph)*3,dx=p.x-P.x,dy=by-P.y,d=Math.hypot(dx,dy);
    if(d<18&&!P.dead){cs.push(p.i);const sx=p.x-pCl,sy=by-pCt;if(typeof X.api.pearl==='function')X.api.pearl(1,sx,sy);else{const s=X.api.save;s.pearls=(s.pearls||0)+1;X.api.toast('Caught a winged pearl!');X.api.tone(1046,.15,'sine',.06)}X.api.store();
      for(let j=0;j<10;j++)X.part(p.x,by,mr(-1.5,1.5),mr(-1.5,1.5),mr(20,35),j%2?'#ffffff':'#dbe8ff',2,0);D('Winged pearls');continue}
    if(p.cd>0)p.cd--;
    if(p.fl>0){p.fl--;p.x+=p.vx;p.y+=p.vy;p.vx*=.985;p.vy*=.985;if(p.fl===0)p.cd=30}
    else if(p.al>0){if(--p.al===0){let ux=dx/(d||1),uy=dy/(d||1)-.3;const l=Math.hypot(ux,uy)||1;p.vx=ux/l*5.6;p.vy=uy/l*5.6;p.fl=40}}
    else if(d<60&&p.cd<=0&&!P.dead)p.al=8;
    p.x=Math.max(300,Math.min(WW-300,p.x));p.y=Math.max(at(7700),Math.min(at(80),p.y))}}
function drawPearls(g,cl,ct,W,H){pCl=cl;pCt=ct;const cs=pCaught();
  for(const p of PEARLS){const x=Math.round(p.x-cl),y=Math.round(p.y+Math.sin(t*.06+p.ph)*3-ct);if(x<-20||x>W+20||y<-20||y>H+20||cs.includes(p.i))continue;
    const c=S.wpearl[(p.fl>0||p.al>0)?(t>>1)&1:(t>>3)&1];X.api.blit(c,x-(c.width>>1),y-(c.height>>1),p.vx<0)}}

// ---------------------------------------------------------------- update

// ---------------------------------------------------------------- cloud clams
// ~12 clam shells resting on small cloud puffs. Slap one (F) to open it: coins, rarely a pearl. Saved, never respawn.
const CLAMS=[];let clamSpr=null;
NOTE['Cloud clams']='Clams that wandered up on little clouds. A good slap pops them open: sky coins inside, and now and then a pearl.';ROWS.push(['Cloud clams',NOTE['Cloud clams'],'sky']);
function clamOpened(){const s=X.api.save;if(!Array.isArray(s.skyClams))s.skyClams=[];return s.skyClams}
function buildClams(){const{G,spr}=X;
  const mk=open=>{const g=G(26,22);g.ell(13,17,12,4,'c');g.ell(7,18,6,3,'c');g.ell(19,18,6,3,'c');
    if(open){g.ell(13,10,10,7,'s');g.ell(13,12,6,4,'i');g.ell(13,12,2,2,'p')}else{g.ell(13,11,10,8,'s');for(let x=5;x<22;x+=4)g.line(13,15,x,6,'S')}
    g.ell(13,15,10,3,'s');g.line(5,15,21,15,'S');return spr(g.rows(),{c:'#f6fbff',s:'#f2b8c8',S:'#c98aa0',i:'#fff2f6',p:'#ffffff'})};
  clamSpr={c:mk(0),o:mk(1)};
  const rr=X.mul(6161),LO=[150,1500,3000,4500,6000],HI=[1300,2800,4300,5800,7400];
  for(let i=0;i<12;i++){const k=i%5;let x=0,h=0;for(let n=0;n<14;n++){x=700+rr()*10000;h=LO[k]+rr()*(HI[k]-LO[k]);const y=at(h);if(!ENT.some(o=>o.r>0&&Math.abs(o.x-x)<200&&Math.abs(o.y-y)<160))break}
    CLAMS.push({i,x:Math.round(x),y:at(h),ph:rr()*6})}}
function slapClams(px,py,r){const done=clamOpened();
  for(const c of CLAMS){if(done.includes(c.i))continue;if(Math.hypot(c.x-px,c.y-py)>r+14)continue;
    done.push(c.i);const sx=c.x-pCl,sy=c.y-pCt;let pearl=MR()<.15;
    if(pearl&&typeof X.api.pearl==='function')X.api.pearl(1,sx,sy);else{pearl=false;const v=15+Math.floor(MR()*26);X.api.save.skyCoins+=v;X.floatT&&X.floatT(c.x,c.y-14,'+'+v,'#ffe14a')}
    for(let j=0;j<12;j++)X.part(c.x,c.y,mr(-1.8,1.8),mr(-2.2,-.3),mr(20,35),j%2?'#ffffff':'#ffe14a',2,.04);
    X.api.tone(880,.12,'triangle',.06,.5);X.api.store();D('Cloud clams');break}}
function drawClams(g,cl,ct,W,H){const done=clamOpened();
  for(const c of CLAMS){const x=Math.round(c.x-cl),y=Math.round(c.y+Math.sin(t*.03+c.ph)*2-ct);if(x<-30||x>W+30||y<-30||y>H+30)continue;const im=done.includes(c.i)?clamSpr.o:clamSpr.c;X.api.blit(im,x-(im.width>>1),y-(im.height>>1))}}
const AMBD={bird:['Arctic terns',60],fly:['Painted lady butterflies',36],plane:['Banner plane',90],balloon:['Hot-air balloons',60],glider:['Hang gliders',60],wball:['Weather balloons',60]};
function update(){t++;clk++;const P=X.P,h=hOf(P.y),L=X.layerOf(P.y),nf=nightF();
  // night start: decide tonight's meteor shower
  if(nf>.6&&!nightOn){nightOn=1;metNight=MR()<.5}else if(nf<.3&&nightOn){nightOn=0;metNight=0}
  if(t%6===0){const P=X.P;let b=null,bd=80;for(const o of ENT){if(!(o.r>0)||!X.disc.has(o.n)||o.hide)continue;const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<bd){bd=d;b=o}}if(b&&b===NPO)NPD+=6;else if(b){NPO=b;NPD=0}else NPD=-1}
  for(const o of ENT){if(o.upd)o.upd(o);if(o.lift){const q=o.lift;if(Math.abs(P.x-q.x)<q.w&&h>q.h0&&h<q.h1&&P.vy>-4.2){P.vy-=q.k}}}
  // discoveries
  const k=t%4;
  for(let i=0;i<ENT.length;i++){const o=ENT[i];if(!o.every&&(i&3)!==k)continue;if(!o.n||got(o.n)||o.hide)continue;if(o.cond&&!o.cond())continue;
    if(o.r>0&&near(o.x,o.y,Math.max(40,o.r*.7,(o.c?Math.max(o.c.width,o.c.height):Math.max(o.w||0,o.h||0))/2+28))){if(!X.disc.has(o.n))o.hl=1;D(o.n)}
    else if(o.stalk&&Math.abs(P.x-o.x)<90&&h<2720)D(o.n);
    else if(o.plat&&P.ground===o.plat)D(o.n);
    else if(o.cir){for(const[x,hh]of o.cir)if(near(x,at(hh),170)){D(o.n);break}}}
  if(t%8===0){for(const a of X.AMB){const m=AMBD[a.k];if(!m||got(m[0]))continue;const cx=a.x+(a.k==='plane'?35:a.k==='balloon'?13:5),cy=a.y+(a.k==='balloon'?16:4);if(near(cx,cy,m[1]))D(m[0])}
    if(!got('Contrails'))for(const a of X.AMB)if(a.k==='liner'&&a.trail){let hit=0;for(let i=0;i<a.trail.length;i+=3){const p=a.trail[i];if(near(p.x,p.y,26)){hit=1;break}}if(hit){D('Contrails');break}}}
  if(h>6200)D('Curve of the Earth');
  if(nf>.6){D('Moonlight');if(h>7200)D('Airglow')}
  if(isDay()&&L===3&&sunUp())D('Sun dogs');
  // night storm-top flashes, elves high up
  if(nf>.6&&h>3500&&h<5800&&P.x>800&&P.x<11200&&t%80===0){const blue=MR()<.4;FX.push({k:blue?'jet':'sprite',x:P.x+mr(-160,160),l:blue?18:9});D(blue?'Blue jets':'Red sprites')}
  if(nf>.6&&h>6600&&t%120===0){FX.push({k:'elf',x:P.x+mr(-150,150),l:26});D('Elves')}
  for(let i=FX.length-1;i>=0;i--)if(--FX[i].l<=0)FX.splice(i,1);
  // glory on the flat cloud: daytime, flying low over it
  for(const o of ENT)if(o.glory){const q=o.glory;o.gon=isDay()&&P.x>q.x0&&P.x<q.x1&&P.y<q.top-6&&P.y>q.top-230;if(o.gon)D('Glory')}
  updPearls();
  // rare events
  events(h,L,nf)}
function sunUp(){const p=(clk%CYC)/CYC;return p<.63}
function events(h,L,nf){const P=X.P;
  if(--evCD<=0){evCD=1800;const r=MR();
    if(!EV.rocket&&h>800&&r<.25)EV.rocket=1;
    else if(!EV.mig&&L===1&&r<.55)startMig();}
  if(EV.rocket){EV.rocket++;if(EV.rocket>30)D('Rocket launch');if(EV.rocket>480)EV.rocket=0}
  if(EV.mig){EV.mig++;for(const b of MIG){b.x+=b.vx;b.y+=Math.sin((t+b.ph)*.05)*.2}if(EV.mig>30&&MIG.some(b=>Math.abs(b.x-P.x)<X.api.W/2&&Math.abs(b.y-P.y)<X.api.H/2))D('Great migration');if(EV.mig>1300){EV.mig=0;MIG=[]}}
  // night sky: a station pass and a satellite train
  if(nf>.6&&h>3000){if(!EV.station&&t%1500===0)EV.station=1;if(!EV.train&&h>5200&&t%2100===700)EV.train=1}
  if(EV.station){EV.station++;if(EV.station>20)D('Station flyover');if(EV.station>420)EV.station=0}
  if(EV.train){EV.train++;if(EV.train>20)D('Line of satellites');if(EV.train>700)EV.train=0}
  EV.meteor=metNight&&nf>.6?EV.meteor+1:0;if(EV.meteor>20)D('Meteor shower');if(EV.meteor&&t%14===0)FX.push({k:'met',x:mr(0,X.api.W),y:mr(0,X.api.H*.5),l:18});
  // green flash: the last moments of sunset, seen from low down
  const p=(clk%CYC)/CYC;if(p>.62&&p<.63&&h<2900)D('Green flash')}
function startMig(){const P=X.P,W=X.api.W;EV.mig=1;MIG=[];const d=MR()<.5?1:-1;for(let v=0;v<4;v++){const bx=P.x-d*(W/2+120+v*90),by=P.y-80+v*40;for(let k=0;k<9;k++){const s=Math.ceil(k/2),side=k%2?1:-1;MIG.push({x:bx-d*s*9,y:by+s*5*side,vx:d*2.3,ph:k*7+v*3})}}}

// ---------------------------------------------------------------- draw
function sunPos(W,H){const p=(clk%CYC)/CYC;if(p>=.63)return null;const q=p/.63;return[W*(.06+.88*q),H*(.12+.55*(1-Math.sin(Math.PI*q)))]}
function moonPos(W,H){const p=(clk%CYC)/CYC;if(p<.6||p>.96)return null;const q=(p-.6)/.36;return[W*(.08+.84*q),H*(.14+.5*(1-Math.sin(Math.PI*q)))]}
function sky(g,cl,ct,W,H){const nf=nightF(),ch=X.SEA-X.camY,hi=sm((ch-5200)/2400);
  if(nf>0){g.globalAlpha=nf*.72*(1-hi);g.fillStyle='#070b24';g.fillRect(0,0,W,H);g.globalAlpha=nf;g.fillStyle='#ffffff';for(let i=0;i<70;i++){const hh=(i*2654435761)>>>0,x=(hh%997)/997*W,y=((hh>>>10)%991)/991*H*.8;if((hh+(t>>4))%23===0)continue;g.fillRect(x|0,y|0,1,1)}g.globalAlpha=1}
  const s=sunPos(W,H);if(s&&nf<.9){const p=(clk%CYC)/CYC,flash=p>.62,storm=1-.75*sm(1-Math.abs(ch-3650)/900);g.globalAlpha=(1-nf)*storm;g.fillStyle=flash?'#ffd27a':'#fff6c8';{const ga=g.globalAlpha;for(const[r,a]of[[34,.1],[24,.14],[16,.22]]){g.globalAlpha=ga*a;g.beginPath();g.arc(s[0],s[1],r+Math.sin(clk*.02)*1,0,6.29);g.fill()}g.globalAlpha=ga}g.beginPath();g.arc(s[0],s[1],10,0,6.29);g.fill();if(flash){g.fillStyle='#5dff8a';g.fillRect(Math.round(s[0]-4),Math.round(s[1]-7),9,2)}
    if(X.layerOf(X.P.y)===3&&isDay()){g.strokeStyle='#e8f0ff';g.globalAlpha=.5;g.beginPath();g.arc(s[0],s[1],46,0,6.29);g.stroke();g.globalAlpha=1;for(const d of[-46,46]){const x=Math.round(s[0]+d),y=Math.round(s[1]),o=d<0?-1:1;g.fillStyle='#ff8a5a';g.fillRect(x-2*o-(o<0?1:0),y-4,2,9);g.fillStyle='#fff6d8';g.fillRect(x-1,y-3,3,7);g.fillStyle='#ffffff';g.fillRect(x,y-1,1,3);g.fillStyle='#8fd0ff';g.fillRect(x+2*o+(o>0?0:-1),y-3,2,7);g.globalAlpha=.5;g.fillStyle='#ffffff';g.fillRect(x+4*o+(o>0?0:-9),y,10,1);g.globalAlpha=1}}g.globalAlpha=1}
  const m=moonPos(W,H);if(m&&nf>.05){g.globalAlpha=nf;g.fillStyle='#eef2ff';g.beginPath();g.arc(m[0],m[1],7,0,6.29);g.fill();g.fillStyle='#c9d0e6';g.fillRect(Math.round(m[0]-3),Math.round(m[1]-2),3,2);g.fillRect(Math.round(m[0]+2),Math.round(m[1]+2),2,2);g.globalAlpha=1}
  if(nf>.05&&ch>6900){g.globalAlpha=nf*.6*sm((ch-6900)/400);g.fillStyle='#3dff8a';const y=Math.round(X.SEA-7700-ct);for(let x=0;x<W;x+=2)g.fillRect(x,y+Math.round(Math.sin(x*.02+t*.01)*2),2,2);g.globalAlpha=1}
  if(EV.station){const u=EV.station/420;g.globalAlpha=Math.sin(Math.PI*u);g.fillStyle='#ffffff';g.fillRect(Math.round(W*(.05+.9*u)),Math.round(H*(.25-.1*u)),2,2);g.globalAlpha=1}
  if(EV.train){const u=EV.train/700;g.fillStyle='#ffffff';for(let i=0;i<18;i++){const v=u*1.3-i*.02;if(v<0||v>1)continue;g.globalAlpha=Math.sin(Math.PI*v)*.9;g.fillRect(Math.round(W*(.95-.9*v)),Math.round(H*(.18+.2*v)),1,1)}g.globalAlpha=1}
  if(EV.meteor){for(const f of FX)if(f.k==='met'){g.globalAlpha=f.l/18;g.fillStyle='#ffffff';for(let i=0;i<10;i++)g.fillRect(Math.round(f.x-i*2-(18-f.l)*3),Math.round(f.y+i+(18-f.l)*1.5),1,1);g.globalAlpha=1}}}
function back(g,cl,ct,W,H){if(EV.rocket){const u=EV.rocket/480,x=Math.round(W*.72),y=Math.round(H+20-u*(H+120));g.fillStyle='#c9d0e6';for(let i=0;i<40;i++){const yy=y+14+i*4;if(yy>H)break;const w=2+(i>>2);g.globalAlpha=Math.max(0,.7-i/40);g.fillRect(x-w+Math.round(Math.sin(i*.7)*2),yy,w*2,4)}g.globalAlpha=1;
  g.fillStyle='#f4f6fa';g.fillRect(x-2,y-10,4,14);g.fillStyle='#e0363c';g.fillRect(x-1,y-12,2,2);g.fillStyle=(t>>1)&1?'#ffe14a':'#ff9a3c';g.fillRect(x-1,y+4,2,4+(t&3))}}
function world(g,cl,ct,W,H,late){const M=110;
  for(const o of ENT){if(o.hide||o.a<=0||!o.late!==!late)continue;o._cl=cl;o._ct=ct;
    if(o.cir||o.glory){if(o.glory&&o.gon){const P=X.P,x=Math.round(P.x-cl),y=Math.round(o.glory.top-ct+4);const cs=['#ff9a9a','#ffe08a','#9affb8','#9fd0ff','#d0a8ff'];for(let i=0;i<5;i++){g.strokeStyle=cs[i];g.beginPath();g.ellipse(x,y,9+i*2,4+i,0,0,6.29);g.stroke()}g.fillStyle='#8a90b8';g.fillRect(x-3,y-1,6,2)}continue}
    const sx=o.x-cl,sy=o.y-ct,hw=(o.w||(o.c?o.c.width:60))/2+M,hh=(o.h||(o.c?o.c.height:60))/2+M;if(!o.stalk&&(sx<-hw||sx>W+hw||sy<-hh||sy>H+hh))continue;
    if(o===NPO){NPA=Math.max(0,Math.min(1,NPA+(NPD>=54?.1:-.08)));if(NPA>0&&window.__plate)window.__plate(g,sx,sy-(o.c?o.c.height:o.h||30)/2-4,o.n,NPA);else if(NPD<0)NPO=null}
    if(o.hl){if(++o.hl>120)o.hl=0;else{window.__hlRing(g,sx,sy,o.hl,20,o.c?o.c.width:o.w||40,o.c?o.c.height:o.h||40)}}
    if(o.c){g.globalAlpha=o.a;if(o.rot){g.save();g.translate(Math.round(sx),Math.round(sy));g.rotate(o.rot);g.drawImage(o.c,-(o.c.width>>1),-(o.c.height>>1));g.restore()}else X.api.blit(o.c,Math.round(sx-o.c.width/2),Math.round(sy-o.c.height/2),o.flip);g.globalAlpha=1}
    if(o.drw)o.drw(o,g,Math.round(sx),Math.round(sy),W,H)}
  if(late)return;
  drawPearls(g,cl,ct,W,H);drawClams(g,cl,ct,W,H);
  for(const b of MIG){const x=Math.round(b.x-cl),y=Math.round(b.y-ct);if(x<-10||x>W+10||y<-10||y>H+10)continue;const f=(t+b.ph)>>3&1;g.fillStyle='#2a2d36';g.fillRect(x-3,y-f,3,1);g.fillRect(x,y,1,1);g.fillRect(x+1,y-f,3,1)}
  for(const f of FX){if(f.k==='sprite'){const x=Math.round(f.x-cl),y0=Math.round(at(4420)-ct);g.globalAlpha=f.l/9;g.fillStyle='#ff3a5a';for(let i=0;i<5;i++){const xx=x-16+i*8;g.fillRect(xx,y0-160,2,110);g.fillRect(xx-3+i%2*2,y0-50,1,30);g.fillRect(xx+3,y0-55,1,34)}g.fillStyle='#ff8aa0';g.fillRect(x-18,y0-170,38,12);g.globalAlpha=1}
    else if(f.k==='jet'){const x=Math.round(f.x-cl),y0=Math.round(at(4420)-ct);g.globalAlpha=f.l/18;g.fillStyle='#5a8aff';for(let i=0;i<130;i+=2){const w=Math.round(2+i*.12);g.fillRect(x-w,y0-i,w*2,2)}g.globalAlpha=1}
    else if(f.k==='elf'){const x=Math.round(f.x-cl),y=Math.round(at(7600)-ct),r=(26-f.l)*6;g.globalAlpha=f.l/26;g.strokeStyle='#ff5a3a';g.lineWidth=2;g.beginPath();g.ellipse(x,y,r,r*.2,0,0,6.29);g.stroke();g.lineWidth=1;g.globalAlpha=1}}}
// hidden cloud pockets: thick clouds that turn see-through once you swim inside
const HOL=[[6800,4400,'#f7f4ff','#d9d2f2'],[9500,2300,'#fff3f8','#f0cfe0']].map(([x,h,c1,c2],k)=>{const b=[];for(let i=0;i<16;i++){const a=i/16*6.283,q=.75+((i*37+k*11)%7)/20;b.push([Math.cos(a)*120*q,Math.sin(a)*70*q,46+((i*13+k)%5)*6])}b.push([0,0,90]);return{x,h,c1,c2,b,a:1,gap:k?Math.PI/2:Math.PI}});
const shellPush=(P,cx,cy,rx,ry,gap)=>{const ux=(P.x-cx)/rx,uy=(P.y-cy)/ry,r=Math.hypot(ux,uy);if(r<.72||r>1.08)return;let da=Math.atan2(uy,ux)-gap;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)<.5)return;
 const nr=r<.9?.72:1.08,k=nr/(r||1);P.x=cx+ux*k*rx;P.y=cy+uy*k*ry;const nx=ux/(r||1),ny=uy/(r||1),vn=P.vx*nx+P.vy*ny;if((nr>1&&vn<0)||(nr<1&&vn>0)){P.vx-=vn*nx*1.3;P.vy-=vn*ny*1.3}};
const carveGap=(q,rx,ry,gap,col)=>{q.save();q.fillStyle=col;q.beginPath();q.moveTo(Math.cos(gap)*rx*.55,Math.sin(gap)*ry*.55);for(let a=gap-.45;a<=gap+.451;a+=.05)q.lineTo(Math.cos(a)*rx*1.1,Math.sin(a)*ry*1.1);q.closePath();q.fill();q.restore()};

function drawHol(g,cl,ct,W,H){const P=X.P;for(const o of HOL){if(!P.dead)shellPush(P,o.x,at(o.h),135,88,o.gap);const y=at(o.h),sx=o.x-cl,sy=y-ct;const ins=((P.x-o.x)/135)**2+((P.y-y)/88)**2<1;o.a+=((ins?.14:1)-o.a)*.08;if(sx<-260||sx>W+260||sy<-200||sy>H+200)continue;
  if(!o.cv){const c=document.createElement('canvas');c.width=420;c.height=300;const q=c.getContext('2d');q.translate(210,150);q.fillStyle='#000';for(const [dx,dy,r] of o.b){q.beginPath();q.arc(dx,dy,r+4,0,6.29);q.fill()}q.fillStyle=o.c2;for(const [dx,dy,r] of o.b){q.beginPath();q.arc(dx,dy,r,0,6.29);q.fill()}q.fillStyle=o.c1;for(const [dx,dy,r] of o.b){q.beginPath();q.arc(dx-4,dy-6,r-6,0,6.29);q.fill()}carveGap(q,135,88,o.gap,'#b8aede');o.cv=c}
  g.globalAlpha=o.a;g.drawImage(o.cv,Math.round(sx-210),Math.round(sy-150));g.globalAlpha=1}}
function fore(g,cl,ct,W,H){drawHol(g,cl,ct,W,H);const nf=nightF();if(nf>0){g.globalAlpha=nf*.3;g.fillStyle='#0b1030';g.fillRect(0,0,W,H);const hz=Math.max(0,Math.round(H-180+(X.WH-H/2-X.camY)*.12));if(hz<H){g.globalAlpha=nf*.38;g.fillRect(0,hz,W,H-hz)}g.globalAlpha=1}world(g,cl,ct,W,H,1)}

// ---------------------------------------------------------------- hook object
const M=window.SKYMORE={
  ren(t0,d){if(REN[t0]){const n=REN[t0];return[n,NOTE[n]]}if(NOTE[t0])return[t0,NOTE[t0]];return[t0,d]},
  init(x){X=x;build();buildPearls();buildClams()},slap(x,y,r){slapClams(x,y,r)},
  update,sky,back,world,fore,
  // for tests
  get ENT(){return ENT},get FW(){return FW},get X(){return X},NOTE,OLD,NEW,
  setClock(p){clk=Math.round(p*CYC)},nightF,
  force(k){if(k==='rocket')EV.rocket=1;else if(k==='mig')startMig();else if(k==='meteor'){metNight=1;nightOn=1}else if(k==='station')EV.station=1;else if(k==='train')EV.train=1}};
})();
