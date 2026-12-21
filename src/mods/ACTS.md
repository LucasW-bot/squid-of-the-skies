# Squid of the Skies — act module API

The game has three acts. Act 1 (the ocean) is built into index.html. Acts 2 and 3 are self-contained modules that take over the same canvas when the player reaches them.

A module is a plain script (no other globals) that registers a factory:

    (window.SQUID_ACTS=window.SQUID_ACTS||{}).sky = function(api){ ...; return {enter, update, draw, respawn, shopItems}; };   // Act 2 uses key 'sky', Act 3 uses key 'space'

Hooks:
- enter(from): called when the act starts ('sea' = just bought wings / just got the suit, 'load' = page reloaded while in this act, 'respawn' after a death screen, 'test' in the harness). Reset the player to the act's start position.
- update(): fixed 60 updates/s. Read input with api.input() -> {l,r,u,d,ink,act} (held, booleans) and api.pressed('ink'|'act') (true once per key press). l/r/u/d come from WASD/arrows/finger-drag; ink = Shift/Q/Ink button; act = F/Hit button.
- draw(): draw EVERYTHING for the act (sky, world, enemies, player, particles) onto api.ctx. The view is a low-res pixel canvas: width api.W (≈300-1100, read every frame; the player can zoom), height api.H (≈190-480, read every frame). Fill the whole canvas every frame. Nearest-neighbour, no filters/blend modes, no anti-aliased text.
- respawn(): called after the death screen's Respawn button — put the player back at the act's start with full health (the act's coins/upgrades are kept).
- shopItems(): optional; return an array of {id, name, desc, cost, cur:'skyCoins'|'starCoins', owned:boolean, buy()} — the game renders them in its shop (the treasure-chest button) under an "Act" heading and calls buy() after deducting the cost.

api:
- W, H (getters), OL '#0b0a10' outline black, ctx, T (seconds).
- spr(rows, palette, outline=OL) -> canvas. rows = strings, each char a palette key, '.' transparent; palette values MUST be '#rrggbb'. It auto-shades and adds the house-style 1px black outline. EVERY character/enemy/object must be built with spr (thick black border look, same as Act 1). Build sprites once, never per frame.
- blit(c,sx,sy,flipX) / blitS(c,sx,sy,scale,flipX) draw at screen coords. shadow(c,'#rrggbb') silhouette.
- R() seeded random, rand(a,b), pick(arr), clamp, ss (smoothstep), mixA(hexA,hexB,t), hsl(h,s,l)->hex, hash(x,y)->uint.
- hero() -> array of 3 canvases: the player's squid in their chosen colour (16x22 + outline; frame 0 idle, 1 swim, 2 swim). Draw it, rotated as you like, and add your act's gear on top (wings / astronaut helmet & jetpack) drawn with spr.
- tone(freq, dur, type, vol, slide, delay) and noise(dur, vol, bandpassFreq, delay): tiny synth sound effects. Use them (pickups, flaps, enemy alerts, hits, thrusters).
- toast(text) small banner. discover(title, description) the big gold "DISCOVERED" card + chime (once per title, saved). Use it for every new area/landmark/rare thing.
- save: persistent object. Your currency lives here: save.skyCoins (Act 2) or save.starCoins (Act 3) — create it if missing; call api.store() after changing save. You may add your own keys (save.sky = {...}).
- setHP(hp, max) and setInk(fraction 0..1): update the HTML health and ink/energy bars. Player has 10 HP like Act 1 (hits flash, short invulnerability, knockback, sound).
- setMeter(fraction 0..1, label, zones) : the side meter. fraction = progress through the act's height/distance; label = e.g. "12,400 m" ; zones = [[fraction,'Name'],...] labels along the bar.
- die(causeText): shows the game's funny death screen; when the player presses Respawn the game calls your respawn().
- goAct(name): 'sea' | 'sky' | 'space' — switch act (e.g. after buying the item that unlocks the next act, play a short cutscene first, then goAct).

Design rules (match Act 1): pixel art, thick black outlines, bright colours, animated everything, parallax background layers for depth, things react to the player, a red "!" + alert sound when an enemy notices you, red outline on enemies chasing you, enemies get harder the further you progress, plenty of discoverable landmarks with discover(), collect-coin effects (+N floating text, sparkle burst, sound). Hostiles stay after attacking. The player can glide along terrain without snagging. Performance: only simulate things near the player; 60 fps.

Testing: open mods/act-harness.html?act=FILE.js&name=KEY[&coins=N][&script=r:2,ru:1,_:1] with Playwright (file:// URL; require('playwright') works, chromium.launch() needs no options; do not run playwright install). script holds keys in sequence: letters l r u d i(ink) a(act), '_' = nothing, number = seconds. Console prints TOAST/DISCOVER/DIE/GOACT lines; collect pageerror events. The harness shows a text HUD line at the top-left.

## v2 additions (December 15)
Core (dev.html) is adding these; until they land, guard every call with `typeof api.X==='function'`.
- `api.addDisc(title, text)` registers a discovery that belongs to the current act module so the shop can list it as ??? until found. Call it once at load for EVERY discovery/easter egg the act can award (then `api.discover(title,text)` when found).
- `api.danger(v)` v in 0..1 = how much the player is under attack right now (0 calm, 1 boss/chase). Call it every frame from update(); core switches that act's music to its combat variant.
- `api.pearl(n, sx, sy)` give n pearls (cosmetic currency) with the core's pearl fanfare at screen point sx,sy.
- `api.objective(text)`, `api.pointTo(screenX, screenY)` (call each frame in draw), `api.dialog(who, lines[], soc)`, `api.radio(who, text)`.
- The act object may return `missions()` -> `[{t:'text', state:'done'|'active'|'todo', side:true|false}]`; the shop shows it as that act's Mission log. Include main story steps and side missions.
- Act names: sea (ACT I), sky (ACT II), space (ACT III), home (ACT IV SQUIDONIA, hidden until space unlocks it with api.goAct('home')).
- SQUID_MODS sea modules get the same `addDisc`, `pearl`, `dialog`, `radio` on their api, and may return `missions()` too (listed under the sea's Mission log after the main goals).

## v3 (continuity across acts)
- ACTAPI now really has addDisc, pearl, danger (dev.html); act modules are built ~600 ms after page load with their own api copy (addDisc/discover credit that act; on-screen calls do nothing unless the act is current).
- `api.pointTo(sx, sy, kind)`: kind 'coin' = gold arrow (pointing at coins), anything else = red mission arrow. Only ONE arrow on screen: never draw your own extra arrows.
- Continuity powers (the user wants these in every act, same as the ocean):
  - HIT: `api.pressed('act')` (F key / Hit button) = a quick tentacle slap that stuns/knocks back nearby enemies and opens clams/crates.
  - CAMOUFLAGE: `api.pressed('camo')` (C key / camo button) toggles camouflage: lasts 6 s (360 frames), then 4 s (240 frames) cooldown; while on, the squid is drawn at ~35% alpha with a soft shimmer matching the background, enemies lose track and stop chasing/shooting (unless touching), and toast "Camouflaged" / "Camo ready". Turning it on again ends it early.
  - PEARLS: one shared `save.pearls` (cosmetic currency) in every act; give them with `api.pearl(n,sx,sy)`.

## v4 (Dec 15 evening) — being added to the core now; guard with typeof
- `api.peaceful()` → true when the player toggled Peaceful mode: nothing may hurt or kill the player EXCEPT the Kraken (ocean) and the black hole (space). Check it at the top of your hurt/damage function.
- `api.hpBonus()` → extra max HP from the ocean "tough hide" upgrade (carry it into every act: maxHP = your base + api.hpBonus()). `api.regenLv()` → ocean regen level (0..N): regenerate 1 HP every max(4, 12 - 2*lv) seconds out of combat.
- `api.pointTo(sx,sy,'side')` = BLUE arrow for side-mission targets (red = main mission, gold = coins). Main and side arrows may both show.
- Shop stays open after a purchase (the core re-renders it).
- Pearls are RARE: clams give a pearl ~15% of the time (else coins); clams never respawn (save opened ones).
