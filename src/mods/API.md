# Squid game module API

A module is a plain script that registers a factory:

    (window.SQUID_MODS=window.SQUID_MODS||[]).push(function(api){ ...; return {update, draw, lights, drawGlow, drawSurface}; });

Wrap all module code inside that function (no top-level globals besides the push). All hooks are optional.
The game runs at a fixed 60 updates/s. The view is a low-res pixel canvas (H=270 px tall, W≈400-560 px wide, read api.W each frame) scaled up with nearest-neighbour.

Hooks (called every frame by the game):
- update(): simulate. Only simulate things within ~900 px of the player (perf: the world is 16,000 x 6,000 px).
- draw(): draw creatures/objects in the main layer (after terrain and the game's own creatures, before the player squid). Screen coords = worldX - cam.x, worldY - cam.y.
- lights(L): called while the game builds its darkness layer; call L(screenX, screenY, radius, alpha 0..1) to cut a light hole for anything that glows.
- drawGlow(): draw after the darkness layer (for bioluminescent pixels that must stay bright).
- drawSurface(): draw surface traffic after the waterline (things floating on the surface at world y = api.SY).

api:
- W (getter), H=270, SY=26 (world y of the water surface; above it is sky), WW=16000, WH=6000, OL='#0b0a10' (outline black)
- ctx (getter) the 2D context. imageSmoothing is off. Never use filters/blend modes.
- spr(rows, palette, outline=OL) -> canvas. rows = array of strings, each char a palette key, '.' transparent; palette values MUST be '#rrggbb'. Adds auto top-highlight / bottom-shade and a 1px black outline around the shape (the house style — every creature must be built with spr so it has the thick black border).
- shadow(canvas, '#rrggbb') -> silhouette copy. blit(canvas, sx, sy, flipX) draws at screen coords (rounded; culled offscreen).
- R() seeded random 0..1, rand(a,b), pick(arr), clamp, ss (smoothstep), mixA(hexA,hexB,t), hsl(h,s,l)->hex, hash(x,y)->uint
- FB: Int32Array floor height per world x (world y of the seafloor top; > WH means no floor, a bottomless trench). S(x,y) -> 1 if solid. isFloor(x) -> true where there is walkable seafloor at FB[x].
- yAt(meters) -> world y for a real depth in metres; meters(y) -> real depth. Use these for depth-accurate placement (e.g. anglerfish 1000-4000 m).
- biomeAt(x) -> name. ZONES: world-x ranges [from,to]. The map is 16,000 px wide; spawn is in the MIDDLE (x≈7850, near the surface) above open water whose floor is at 1000 m; going left OR right the sea floor steps down deeper and deeper; both far sides end in a bottomless kraken trench.
  BEACH [0,700] shore (above water at x<450, shallow to 700) | TRENCH_L [1150,1850] bottomless hadal trench (kraken) | ABYSS [1900,3800] abyssal plain ~5000-6000 m |
  VOLCANO [3800,5300] floor ~3000 m, volcano at x 4500 | TWILIGHT [5300,6400] shelf at ~1000-1600 m | REEF [6550,7200] shallow coral reef plateau (floor ~40-70 m) |
  KELP [7200,7550] shallow kelp forest | OPEN [7600,9000] open blue water, floor 1000 m, spawn x≈7850 | GROTTO [8000,8700] huge seamount with big caves, peak near the surface ~x 8350 |
  PIRATE [9100,10100] shallow pirate's cove plateau | CANYON [10300,11500] midnight canyon floor ~2500 m | ICE_DEEP [11500,14300] deep water (~5000 m) under a surface ice sheet |
  TRENCH_R [12900,13600] second bottomless trench | ICE [14300,15960] shallow frozen sea under the ice sheet | SURF [750,11750] open surface where boats may go (no boats over the beach or the ice; the ice sheet covers the surface for x>11800).
  (Shallow = REEF, KELP, PIRATE, ICE, BEACH edge. Deep floors = ABYSS, VOLCANO, TWILIGHT, CANYON, ICE_DEEP. Mid-water near the surface is fine anywhere in SURF.)
- player() -> {x,y,vx,vy} (world centre of the squid). cam() -> {x,y} top-left of the view in world coords. T (getter) seconds since start. daylight() 0 (night) .. 1 (day).
- toast(text) shows a short banner. bubble(x,y,size1to3), splash(x,y,vx,vy,life,'#color') pixel particle, ink(x,y,n) ink puff, vis(x,y,margin) -> is world point on screen.

Testing: open mods/harness.html?mod=yourfile.js&x=WORLDX&y=WORLDY&floor=FLOORY[&still=1] with Playwright (file:// URL), wait ~1.5 s, screenshot. The harness has a flat mock floor at y=floor (default 400), a placeholder orange box as the player, and no darkness. Check the console for errors (TOAST lines are printed there).
