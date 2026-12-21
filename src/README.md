# 2D game source

Spoiler warning: these files contain every hidden discovery and easter egg.

- `dev.html`: the page, the interface and Act I (the ocean)
- `mods/`: everything else. `sky.js` and `sky60.js` are Act II, `space.js` and `space70.js` are Act III, `home.js` is Act IV, `quests.js` holds the extra missions, `extra.js` holds the Glow Garden and the Star Whales. `API.md` and `ACTS.md` explain how they plug in.
- `head.html`: the first lines of the finished page
- `build.py`: packs it all into `index.html` at the top of the repo

Edit the files here, never `index.html` directly, then run:

    python3 src/build.py
